/**
 * The edit page: a plan of the map on which stretches of track and road are given their height by hand, and
 * buildings are taken away. The track is worked out again after each change, so the colours show the result.
 */
import { loadArea } from './world';
import { loadEdits, roadRaise, toGlobal, toLocal, type Edits, type RailEdit, type RailKind, type RoadEdit, type RoadKind } from './edits';
import { Track, type Edge } from './track';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const NEAR = 0.35; // pixels a metre from which buildings and roads are drawn

type Picked =
  | { rail: { x: number; z: number; edge: Edge } }
  | { road: { x: number; z: number; dir: [number, number] } };

async function main() {
  const { area, network } = await loadArea();
  const edits: Edits = await loadEdits();
  let track = new Track(network, area, edits.rail);
  const canvas = $<HTMLCanvasElement>('map');
  const [hx, hz] = location.hash.slice(1).split(',').map(Number);
  const view = { x: hx || 0, z: hz || 0, scale: location.hash ? 1.5 : 0.08 };
  let mode: 'height' | 'remove' = 'height', picked: Picked | null = null, dirty = false, asked = false;
  const history: string[] = [];

  // ---------------- what each tile holds, fetched as it comes into view
  const tiles = new Map<string, { houses: number[][]; roads: number[][] } | null>();
  const tile = (tx: number, ty: number) => {
    const key = `${tx}_${ty}`;
    if (!tiles.has(key)) {
      tiles.set(key, null);
      void Promise.all([area.tile('buildings', tx, ty), area.tile('roads', tx, ty)]).then(([houses, roads]) => {
        tiles.set(key, { houses: Array.isArray(houses) ? houses : [], roads: Array.isArray(roads) ? roads : [] });
        redraw();
      });
    }
    return tiles.get(key);
  };
  const inView = () => {
    const w = canvas.clientWidth / 2 / view.scale, h = canvas.clientHeight / 2 / view.scale;
    return { x0: view.x - w, x1: view.x + w, z0: view.z - h, z1: view.z + h };
  };
  const visibleTiles = () => {
    const b = inView(), [tx0, ty0] = area.tileAt(b.x0, b.z0), [tx1, ty1] = area.tileAt(b.x1, b.z1);
    const out: { houses: number[][]; roads: number[][] }[] = [];
    for (let tx = tx0; tx <= tx1; tx++)
      for (let ty = ty0; ty <= ty1; ty++) {
        const t = tile(tx, ty);
        if (t) out.push(t);
      }
    return out;
  };
  const middle = (b: number[]) => {
    let x = 0, z = 0;
    const n = (b.length - 1) / 2;
    for (let i = 1; i < b.length; i += 2) (x += b[i] / 10 / n), (z += b[i + 1] / 10 / n);
    return [x, z];
  };
  const removedAt = (x: number, z: number) => edits.removed.findIndex((p) => {
    const [px, pz] = toLocal(area, p);
    return Math.hypot(px - x, pz - z) < 1;
  });
  const roadEdits = () => edits.road.map((e) => {
    const [x, z] = toLocal(area, e.at);
    return { x, z, e };
  });

  // ---------------- drawing
  const X = (x: number) => (x - view.x) * view.scale + canvas.clientWidth / 2;
  const Y = (z: number) => (z - view.z) * view.scale + canvas.clientHeight / 2;
  const redraw = () => {
    if (asked) return;
    asked = true;
    requestAnimationFrame(draw);
  };
  const boxes = () => track.edges.map((e) => [Math.min(...e.x), Math.min(...e.z), Math.max(...e.x), Math.max(...e.z)]);
  let bounds = boxes();
  // 0 on the ground, 1 raised, 2 in tunnel
  const kinds = () => track.edges.map((e) => Uint8Array.from(e.x, (_v, k) => {
    const clear = e.y[k] - area.height(e.x[k], e.z[k]);
    return clear < -6 ? 2 : clear > 1.6 ? 1 : 0;
  }));
  let kind = kinds();

  const draw = () => {
    asked = false;
    const ratio = window.devicePixelRatio, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) (canvas.width = Math.round(w * ratio)), (canvas.height = Math.round(h * ratio));
    const g = canvas.getContext('2d')!;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#10141c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#19202d';
    g.fillRect(X(-area.half), Y(-area.half), area.half * 2 * view.scale, area.half * 2 * view.scale);
    g.lineCap = g.lineJoin = 'round';

    if (view.scale >= NEAR) {
      const near = visibleTiles(), raise = roadEdits();
      for (const t of near)
        for (const [width, , ...p] of t.roads) {
          for (let i = 0; i + 5 < p.length; i += 3) {
            const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[i + 3] / 10, bz = p[i + 4] / 10;
            const up = roadRaise(raise, ax, az, bx - ax, bz - az, p[i + 2] / 10);
            g.strokeStyle = up > 0.8 ? '#8a6a3d' : '#3d4452';
            g.lineWidth = Math.max(1, (width / 10) * view.scale);
            g.beginPath();
            g.moveTo(X(ax), Y(az));
            g.lineTo(X(bx), Y(bz));
            g.stroke();
          }
        }
      for (const t of near)
        for (const b of t.houses) {
          const [cx, cz] = middle(b), gone = removedAt(cx, cz) >= 0;
          g.beginPath();
          for (let i = 1; i < b.length; i += 2) g.lineTo(X(b[i] / 10), Y(b[i + 1] / 10));
          g.closePath();
          if (gone) {
            g.strokeStyle = '#ff6b6b';
            g.lineWidth = 1;
            g.setLineDash([4, 3]);
            g.stroke();
            g.setLineDash([]);
          } else {
            g.fillStyle = 'rgba(140, 126, 196, 0.45)';
            g.fill();
          }
        }
    }

    const b = inView(), step = view.scale < 0.2 ? 6 : view.scale < 0.8 ? 2 : 1;
    const colors = ['#e6e9ee', '#ffab3d', '#b47cff'];
    g.lineWidth = Math.max(1.2, Math.min(4, view.scale * 1.6));
    for (let c = 0; c < 3; c++) {
      g.strokeStyle = colors[c];
      g.beginPath();
      for (const [i, e] of track.edges.entries()) {
        const box = bounds[i];
        if (box[2] < b.x0 || box[0] > b.x1 || box[3] < b.z0 || box[1] > b.z1) continue;
        for (let k = 0; k < e.x.length - 1; k += step) {
          if (kind[i][k] !== c) continue;
          const j = Math.min(e.x.length - 1, k + step);
          g.moveTo(X(e.x[k]), Y(e.z[k]));
          g.lineTo(X(e.x[j]), Y(e.z[j]));
        }
      }
      g.stroke();
    }

    // what is picked, as far as the chosen length reaches
    if (picked && 'rail' in picked) {
      g.fillStyle = '#3df0ff';
      for (const [e, k] of track.stretch(area, railEdit('ground'))) g.fillRect(X(e.x[k]) - 2, Y(e.z[k]) - 2, 4, 4);
    } else if (picked) {
      const { x, z, dir } = picked.road, half = Number($<HTMLSelectElement>('length').value) / 2;
      g.strokeStyle = '#3df0ff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X(x - dir[0] * half), Y(z - dir[1] * half));
      g.lineTo(X(x + dir[0] * half), Y(z + dir[1] * half));
      g.stroke();
    }

    g.font = "13px 'Yu Gothic UI', Meiryo, sans-serif";
    g.textBaseline = 'middle';
    const taken: number[][] = [], named = new Set<string>();
    for (const e of track.edges)
      for (const q of e.stops) {
        if (named.has(q.name)) continue;
        const p = track.point(e, q.s, { x: 0, y: 0, z: 0 }), x = X(p.x) + 6, y = Y(p.z);
        if (x < 0 || y < 0 || x > w || y > h) continue;
        const box = [x, y - 8, x + g.measureText(q.name).width, y + 8];
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
        taken.push(box);
        named.add(q.name);
        g.fillStyle = '#9fd0ff';
        g.fillText(q.name, x, y);
      }
  };

  // ---------------- changes
  const railEdit = (k: RailKind): RailEdit => {
    const { x, z, edge } = (picked as { rail: { x: number; z: number; edge: Edge } }).rail;
    return { at: toGlobal(area, x, z), name: edge.name, level: edge.level, length: Number($<HTMLSelectElement>('length').value), wide: $<HTMLInputElement>('wide').checked, kind: k };
  };
  const NAMES: Record<string, string> = { ground: '地上', viaduct: '高架', tunnel: 'トンネル', raised: '高架' };
  const list = () => {
    const items: { text: string; at: [number, number]; drop: () => void }[] = [
      ...edits.rail.map((e: RailEdit, i) => ({ text: `線路 ${e.name || '(名前なし)'} ${e.length}m → ${NAMES[e.kind]}`, at: e.at, drop: () => void edits.rail.splice(i, 1) })),
      ...edits.road.map((e: RoadEdit, i) => ({ text: `道路 ${e.length}m → ${NAMES[e.kind]}`, at: e.at, drop: () => void edits.road.splice(i, 1) })),
      ...edits.removed.map((at, i) => ({ text: '建物を消す', at, drop: () => void edits.removed.splice(i, 1) })),
    ];
    $('list').replaceChildren(...items.map((item) => {
      const li = document.createElement('li'), text = document.createElement('span'), x = document.createElement('button');
      text.textContent = item.text;
      x.textContent = '×';
      // a click on the line shows the place; the cross takes the change back
      text.onclick = () => {
        [view.x, view.z] = toLocal(area, item.at);
        view.scale = Math.max(view.scale, 1.5);
        redraw();
      };
      x.onclick = () => change(item.drop);
      li.append(text, x);
      return li;
    }));
  };
  /** Make a change, keeping what was there to go back to. */
  const change = (apply: () => void) => {
    const before = JSON.stringify(edits), rail = JSON.stringify(edits.rail);
    apply();
    history.push(before);
    after(rail !== JSON.stringify(edits.rail));
  };
  const after = (railChanged: boolean) => {
    dirty = true;
    $<HTMLButtonElement>('save').disabled = false;
    $<HTMLButtonElement>('undo').disabled = !history.length;
    list();
    if (!railChanged) return redraw();
    $('status').textContent = '計算中…';
    setTimeout(() => {
      track = new Track(network, area, edits.rail);
      bounds = boxes();
      kind = kinds();
      picked = null;
      show();
      $('status').textContent = '';
      redraw();
    }, 30);
  };

  const show = () => {
    $('choose').hidden = !picked;
    $('hint').textContent = mode === 'remove' ? '建物をクリックすると消えます。もう一度クリックすると戻ります。' : picked ? '水色の部分の高さを選んでください。' : '線路か道路をクリックしてください。';
    if (!picked) return;
    const rail = 'rail' in picked;
    $('what').textContent = 'rail' in picked ? `線路 ${picked.rail.edge.name || '(名前なし)'}` : '道路';
    $('railKinds').hidden = $('wideBox').hidden = !rail;
    $('roadKinds').hidden = rail;
  };

  // ---------------- the mouse
  const pick = (x: number, z: number) => {
    if (mode === 'remove') {
      if (view.scale < NEAR) return void ($('status').textContent = '拡大してから建物をクリックしてください。');
      for (const t of visibleTiles())
        for (const b of t.houses) {
          let inside = false;
          for (let i = 1, j = b.length - 2; i < b.length; j = i, i += 2) {
            const [ax, az, bx, bz] = [b[i] / 10, b[i + 1] / 10, b[j] / 10, b[j + 1] / 10];
            if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
          }
          if (!inside) continue;
          const [cx, cz] = middle(b), had = removedAt(cx, cz);
          return change(() => (had >= 0 ? void edits.removed.splice(had, 1) : void edits.removed.push(toGlobal(area, cx, cz))));
        }
      return;
    }
    const reach = Math.max(6, 8 / view.scale), rail = track.nearest(x, z, reach);
    let road: { d: number; x: number; z: number; dir: [number, number] } | null = null;
    if (view.scale >= NEAR)
      for (const t of visibleTiles())
        for (const [, , ...p] of t.roads)
          for (let i = 0; i + 5 < p.length; i += 3) {
            const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[i + 3] / 10 - ax, bz = p[i + 4] / 10 - az, len = Math.hypot(bx, bz);
            if (!len) continue;
            const f = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (len * len))), px = ax + bx * f, pz = az + bz * f, d = Math.hypot(px - x, pz - z);
            if (d < reach && (!road || d < road.d)) road = { d, x: px, z: pz, dir: [+(bx / len).toFixed(4), +(bz / len).toFixed(4)] };
          }
    if (rail && (!road || rail.d <= road.d + 1)) picked = { rail: { x: rail.edge.x[rail.k], z: rail.edge.z[rail.k], edge: rail.edge } };
    else picked = road ? { road } : null;
    $('status').textContent = '';
    show();
    redraw();
  };
  let moved = 0;
  canvas.addEventListener('pointerdown', (e) => {
    moved = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!(e.buttons & 1)) return;
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    view.x -= e.movementX / view.scale;
    view.z -= e.movementY / view.scale;
    redraw();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (e.button === 0 && moved < 5) pick(view.x + (e.offsetX - canvas.clientWidth / 2) / view.scale, view.z + (e.offsetY - canvas.clientHeight / 2) / view.scale);
  });
  canvas.addEventListener('wheel', (e) => {
    const dx = e.offsetX - canvas.clientWidth / 2, dz = e.offsetY - canvas.clientHeight / 2, before = view.scale;
    view.scale = Math.max(0.04, Math.min(8, view.scale * Math.exp(-e.deltaY * 0.0012)));
    view.x += dx / before - dx / view.scale;
    view.z += dz / before - dz / view.scale;
    redraw();
  }, { passive: true });
  window.addEventListener('resize', redraw);

  // ---------------- buttons
  const setMode = (m: typeof mode) => {
    mode = m;
    picked = null;
    $('modeHeight').classList.toggle('on', m === 'height');
    $('modeRemove').classList.toggle('on', m === 'remove');
    show();
    redraw();
  };
  $('modeHeight').onclick = () => setMode('height');
  $('modeRemove').onclick = () => setMode('remove');
  $('length').onchange = $('wide').onchange = redraw;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-rail]'))
    button.onclick = () => {
      const made = railEdit(button.dataset.rail as RailKind);
      change(() => void edits.rail.push(made));
    };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-road]'))
    button.onclick = () => {
      const { x, z, dir } = (picked as { road: { x: number; z: number; dir: [number, number] } }).road;
      const made: RoadEdit = { at: toGlobal(area, x, z), dir, length: Number($<HTMLSelectElement>('length').value), kind: button.dataset.road as RoadKind };
      change(() => void edits.road.push(made));
    };
  $('undo').onclick = () => {
    const before = history.pop();
    if (!before) return;
    const rail = JSON.stringify(edits.rail);
    Object.assign(edits, JSON.parse(before));
    after(rail !== JSON.stringify(edits.rail));
  };
  $('save').onclick = async () => {
    const r = await fetch('api/edits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edits) }).catch(() => null);
    if (r?.status === 204) {
      dirty = false;
      $<HTMLButtonElement>('save').disabled = true;
      $('status').textContent = '保存しました。';
    } else $('status').textContent = '保存できませんでした。npm run dev で開いているか確認してください。';
  };
  $('back').onclick = () => (location.href = 'play.html');
  window.addEventListener('beforeunload', (e) => dirty && e.preventDefault());

  $('status').textContent = '';
  list();
  redraw();
  (window as any).__editor = { view, edits, redraw, get track() { return track; } };
}

main().catch((err) => ($('status').textContent = String(err.message ?? err)));
