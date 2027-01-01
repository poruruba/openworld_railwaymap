/**
 * The edit page: a plan of the map on which stretches of track and road are given their height by hand, and
 * buildings are taken away. A stretch runs between cuts put on a line, or points where it divides. The track is worked out again after each change, so the colours show the result.
 */
import { loadArea } from './world';
import { loadEdits, localRoad, roadRaise, toGlobal, toLocal, type Edits, type RailEdit, type RailKind, type RoadEdit, type RoadKind } from './edits';
import { Preview } from './preview';
import { Track, type Edge } from './track';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const NEAR = 0.35; // pixels a metre from which buildings and roads are drawn

/** A section of one line that has been picked. */
type Sel = { x: number; z: number; edge: Edge; length: number };
type Picked =
  | { rail: Sel; more?: Sel[] }
  | { road: { line: [number, number][]; length: number } };

const REACH = 1500; // the furthest a stretch runs each way from where it was clicked, without a cut

async function main() {
  const { area, network } = await loadArea();
  const edits: Edits = await loadEdits();
  let track = new Track(network, area, edits.rail);
  const canvas = $<HTMLCanvasElement>('map');
  const [hx, hz] = location.hash.slice(1).split(',').map(Number);
  const view = { x: hx || 0, z: hz || 0, scale: location.hash ? 1.5 : 0.08 };
  let mode: 'height' | 'cut' | 'remove' = 'height', picked: Picked | null = null, dirty = false, asked = false;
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
  const roadEdits = () => edits.road.map((e) => localRoad(area, e));
  const cutsOn = (road: boolean) => edits.cuts.filter((c) => c.road === road).map((c) => toLocal(area, c.at));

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
            // raised by hand stands out from what the map has raised already
            g.strokeStyle = up <= 0.8 ? '#3d4452' : roadRaise(raise, ax, az, bx - ax, bz - az, 0) > 0.8 ? '#e05fa0' : '#8a6a3d';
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
      for (const [e, k] of stretches()) g.fillRect(X(e.x[k]) - 2, Y(e.z[k]) - 2, 4, 4);
    } else if (picked) {
      g.strokeStyle = '#3df0ff';
      g.lineWidth = 3;
      g.beginPath();
      for (const [x, z] of picked.road.line) g.lineTo(X(x), Y(z));
      g.stroke();
    }

    g.fillStyle = '#3df0ff';
    g.strokeStyle = '#10141c';
    g.lineWidth = 2;
    for (const c of edits.cuts) {
      const [x, z] = toLocal(area, c.at);
      g.beginPath();
      g.arc(X(x), Y(z), 5, 0, Math.PI * 2);
      g.fill();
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
  /** Every section picked: the first, and those added to it with Shift. */
  const chosen = (): Sel[] => (picked && 'rail' in picked ? [picked.rail, ...(picked.more ?? [])] : []);
  const stretches = () => chosen().flatMap((sel) => track.stretch(area, railEdit('ground', sel)));
  const railEdit = (k: RailKind, { x, z, edge, length }: Sel): RailEdit => {
    return { at: toGlobal(area, x, z), name: edge.name, level: edge.level, length, wide: $<HTMLInputElement>('wide').checked, kind: k };
  };
  const NAMES: Record<string, string> = { ground: '地上', viaduct: '高架', tunnel: 'トンネル', raised: '高架' };
  /** The height chosen for a viaduct, or nothing for the usual one. */
  const chosenHeight = (kind: string) => (kind === 'viaduct' || kind === 'raised' ? Number($<HTMLSelectElement>('height').value) || undefined : undefined);
  /** Put an edit in the place of an earlier one of the very same stretch. */
  const set = <T extends RailEdit | RoadEdit>(into: T[], made: T) => {
    const same = into.findIndex((e) => e.length === made.length && Math.abs(e.at[0] - made.at[0]) < 1e-5 && Math.abs(e.at[1] - made.at[1]) < 1e-5);
    if (same >= 0) into.splice(same, 1);
    into.push(made);
  };
  /** Whether an edit covers part of what is picked (more than the end it shares with its neighbour). */
  const covering = () => {
    if (!picked) return null;
    if ('rail' in picked) {
      const here = new Set(stretches().map(([e, k]) => `${e.id},${k}`));
      return {
        rail: (e: RailEdit) => track.stretch(area, e).filter(([edge, k]) => here.has(`${edge.id},${k}`)).length > 2,
        road: () => false,
      };
    }
    // places every few metres along the picked road, and the way it runs there
    const places: [number, number, number, number][] = [];
    for (let i = 1; i < picked.road.line.length; i++) {
      const [ax, az] = picked.road.line[i - 1], [bx, bz] = picked.road.line[i], d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 5);
      for (let k = 0; k < n; k++) places.push([ax + ((bx - ax) * (k + 0.5)) / n, az + ((bz - az) * (k + 0.5)) / n, (bx - ax) / d, (bz - az) / d]);
    }
    return {
      rail: () => false,
      // an edit is this road's where their lines run together: a road crossing over or under only meets it
      road: (e: RoadEdit) => {
        const { line } = localRoad(area, e), reach = e.wide || !e.path ? 7 : 1.5;
        const on = places.filter(([x, z, ux, uz]) => line.slice(1).some(([bx, bz], i) => {
          const [ax, az] = line[i], len = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / len, tz = (bz - az) / len, t = (x - ax) * tx + (z - az) * tz;
          return t >= 0 && t <= len && Math.abs((x - ax) * tz - (z - az) * tx) <= reach && Math.abs(ux * tx + uz * tz) > 0.8;
        }));
        return on.length > 2;
      },
    };
  };
  const list = () => {
    const only = covering();
    const items: { text: string; at: [number, number]; drop: () => void; shown: boolean }[] = [
      ...edits.rail.map((e: RailEdit, i) => ({ shown: !only || only.rail(e), text: `線路 ${e.name || '(名前なし)'} ${e.length}m → ${NAMES[e.kind]}${e.height ? ` ${e.height}m` : ''}`, at: e.at, drop: () => void edits.rail.splice(i, 1) })),
      ...edits.road.map((e: RoadEdit, i) => ({ shown: !only || only.road(e), text: `道路 ${e.length}m → ${NAMES[e.kind]}${e.height ? ` ${e.height}m` : ''}`, at: e.at, drop: () => void edits.road.splice(i, 1) })),
      ...edits.removed.map((at, i) => ({ shown: !only, text: '建物を消す', at, drop: () => void edits.removed.splice(i, 1) })),
    ];
    // the file holds what was set on every map: show what belongs to the one loaded
    const here = items.filter((item) => area.covers(...toLocal(area, item.at))), away = items.length - here.length;
    const shown = here.filter((item) => item.shown);
    $('listTitle').textContent = !only ? `指定した内容（この地図）${away ? `　ほかに ${away} 件` : ''}` : shown.length ? 'この区間の指定' : 'この区間の指定はありません';
    $('list').replaceChildren(...shown.map((item) => {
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
    if (picked) {
      // remember what was picked, for the 3D view
      marked = 'rail' in picked ? { rail: true, line: stretches().map(([e, k]) => [e.x[k], e.z[k]]) } : { rail: false, line: picked.road.line };
    }
    const before = JSON.stringify(edits), rail = JSON.stringify(edits.rail), cuts = JSON.stringify(edits.cuts);
    apply();
    if (cuts !== JSON.stringify(edits.cuts)) picked = null;
    history.push(before);
    after(rail !== JSON.stringify(edits.rail));
  };
  const after = (railChanged: boolean) => {
    dirty = true;
    $<HTMLButtonElement>('save').disabled = false;
    $<HTMLButtonElement>('undo').disabled = !history.length;
    show();
    if (!railChanged) return redraw();
    $('status').textContent = '計算中…';
    setTimeout(() => {
      track = new Track(network, area, edits.rail);
      bounds = boxes();
      kind = kinds();
      // the same stretch of the new track
      for (const sel of chosen()) sel.edge = track.edges[sel.edge.id];
      show();
      $('status').textContent = '';
      redraw();
    }, 30);
  };

  const show = () => {
    list();
    $('choose').hidden = !picked;
    $('hint').textContent = mode === 'remove' ? '建物をクリックすると消えます。もう一度クリックすると戻ります。' : mode === 'cut' ? '線路か道路をクリックすると区切りが入ります。区切りをもう一度クリックすると消えます。' : picked ? '水色の部分の高さを選んでください。Shift を押しながらクリックすると、区間を足したり外したりできます。' : '線路か道路をクリックしてください。区切りから区切り（または分岐）までが選ばれます。Shift を押しながらクリックすると、区間を足したり外したりできます。';
    if (!picked) return;
    const rail = 'rail' in picked;
    const many = chosen().length;
    $('what').textContent = 'road' in picked ? `道路　約${picked.road.length}m` : many > 1 ? `線路 ${many}区間　合わせて約${chosen().reduce((sum, c) => sum + c.length, 0)}m` : `線路 ${picked.rail.edge.name || '(名前なし)'}　約${picked.rail.length}m`;
    $('railKinds').hidden = $('wideBox').hidden = !rail;
    $('roadKinds').hidden = $('wideRoadBox').hidden = rail;
    // the usual height is not the same for track and road
    $('usual').textContent = rail ? '標準（約7m）' : '標準（6m以上）';
  };

  /** A line with the points left out that lie within half a metre of what joins those kept. */
  const thin = (line: [number, number][]): [number, number][] => {
    if (line.length < 3) return line;
    const [ax, az] = line[0], [bx, bz] = line[line.length - 1], d = Math.hypot(bx - ax, bz - az) || 1;
    let far = 0, at = 0;
    for (let i = 1; i < line.length - 1; i++) {
      const off = Math.abs((line[i][0] - ax) * (bz - az) - (line[i][1] - az) * (bx - ax)) / d;
      if (off > far) (far = off), (at = i);
    }
    return far <= 0.5 ? [line[0], line[line.length - 1]] : [...thin(line.slice(0, at + 1)), ...thin(line.slice(at)).slice(1)];
  };

  // ---------------- the mouse
  let clicks = 0;
  /** The track whose line passes nearest: by the line, as the points of the track beside it may be nearer than its own. */
  const railAt = (x: number, z: number, reach: number) => {
    let best: { edge: Edge; k: number; d: number } | null = null;
    for (const edge of track.edges)
      for (let k = 0; k + 1 < edge.x.length; k++) {
        const ax = edge.x[k], az = edge.z[k], dx = edge.x[k + 1] - ax, dz = edge.z[k + 1] - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < (best?.d ?? reach)) best = { edge, k: t < 0.5 ? k : k + 1, d };
      }
    return best;
  };
  const pick = async (x: number, z: number, add = false) => {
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
    const reach = Math.max(6, 8 / view.scale);
    if (mode === 'cut') {
      const had = edits.cuts.findIndex((c) => {
        const [cx, cz] = toLocal(area, c.at);
        return Math.hypot(cx - x, cz - z) < 6 / view.scale; // on the dot itself, so that another can be put close by
      });
      if (had >= 0) return change(() => void edits.cuts.splice(had, 1));
    }
    const rail = railAt(x, z, reach);
    let road: { d: number; x: number; z: number; a: string; b: string } | null = null;
    if (view.scale >= NEAR)
      for (const t of visibleTiles())
        for (const [, , ...p] of t.roads)
          for (let i = 0; i + 5 < p.length; i += 3) {
            const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[i + 3] / 10 - ax, bz = p[i + 4] / 10 - az, len = Math.hypot(bx, bz);
            if (!len) continue;
            const f = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (len * len))), px = ax + bx * f, pz = az + bz * f, d = Math.hypot(px - x, pz - z);
            if (d < reach && (!road || d < road.d)) road = { d, x: px, z: pz, a: `${p[i]},${p[i + 1]}`, b: `${p[i + 3]},${p[i + 4]}` };
          }
    const onRail = !!rail && (!road || rail.d <= road.d + 1);
    $('status').textContent = '';
    if (mode === 'cut') {
      if (onRail) return change(() => void edits.cuts.push({ at: toGlobal(area, rail!.edge.x[rail!.k], rail!.edge.z[rail!.k]), road: false }));
      if (road) return change(() => void edits.cuts.push({ at: toGlobal(area, road!.x, road!.z), road: true }));
      return;
    }
    // with Shift, another section of track joins what is picked, or one already there leaves it
    if (add && picked && 'rail' in picked) {
      clicks++;
      if (!rail) return;
      const all = chosen(), had = all.findIndex((sel) => track.stretch(area, railEdit('ground', sel)).some(([e, k]) => e.id === rail.edge.id && k === rail.k));
      if (had >= 0) all.splice(had, 1);
      else {
        const s = track.section(rail.edge, rail.k, cutsOn(false), REACH);
        all.push({ x: s.x, z: s.z, edge: s.edge, length: s.length });
      }
      picked = all.length ? { rail: all[0], more: all.slice(1) } : null;
      show();
      return redraw();
    }
    const asking = ++clicks;
    if (onRail) {
      const s = track.section(rail!.edge, rail!.k, cutsOn(false), REACH);
      picked = { rail: { x: s.x, z: s.z, edge: s.edge, length: s.length } };
    } else if (road) {
      const found = await roadSection(road);
      if (asking !== clicks || mode !== 'height') return; // something else was clicked while the roads came
      picked = { road: found };
    } else picked = null;
    show();
    redraw();
  };

  /** The road from the clicked piece, each way as far as a cut, a junction or its end. */
  const roadSection = async ({ x, z, a, b }: { x: number; z: number; a: string; b: string }) => {
    const [tx0, ty0] = area.tileAt(x - REACH, z - REACH), [tx1, ty1] = area.tileAt(x + REACH, z + REACH);
    const wanted: Promise<number[][]>[] = [];
    for (let tx = tx0; tx <= tx1; tx++) for (let ty = ty0; ty <= ty1; ty++) wanted.push(area.tile('roads', tx, ty));
    // which points each point of a road leads to
    const links = new Map<string, Set<string>>();
    const link = (from: string, to: string) => (links.get(from) ?? links.set(from, new Set()).get(from)!).add(to);
    for (const list of await Promise.all(wanted))
      for (const [, , ...p] of list)
        for (let i = 0; i + 5 < p.length; i += 3) {
          const from = `${p[i]},${p[i + 1]}`, to = `${p[i + 3]},${p[i + 4]}`;
          if (from !== to) link(from, to), link(to, from);
        }
    const place = (key: string) => key.split(',').map((v) => Number(v) / 10) as [number, number];
    const cuts = cutsOn(true);
    const way = (from: string, to: string) => {
      const out: [number, number][] = [];
      let last: [number, number] = [x, z], gone = 0;
      for (let prev = from, here = to; ; ) {
        const q = place(here), bx = q[0] - last[0], bz = q[1] - last[1], len = Math.hypot(bx, bz);
        // a cut lying on this piece ends the way there
        const cut = len ? cuts.find(([cx, cz]) => {
          const t = ((cx - last[0]) * bx + (cz - last[1]) * bz) / (len * len);
          return t > 0.002 && t <= 1.002 && Math.abs((cz - last[1]) * bx - (cx - last[0]) * bz) / len < 8;
        }) : undefined;
        if (cut) return { out: [...out, cut], gone: gone + Math.hypot(cut[0] - last[0], cut[1] - last[1]) };
        out.push(q);
        gone += len;
        last = q;
        const on = links.get(here)!;
        if (on.size !== 2 || gone >= REACH || here === from) return { out, gone };
        const next = [...on].find((k) => k !== prev)!;
        (prev = here), (here = next);
      }
    };
    const one = way(b, a), two = way(a, b);
    return { line: [...one.out.reverse(), [x, z] as [number, number], ...two.out], length: Math.round(one.gone + two.gone) };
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
    if (e.button === 0 && moved < 5) void pick(view.x + (e.offsetX - canvas.clientWidth / 2) / view.scale, view.z + (e.offsetY - canvas.clientHeight / 2) / view.scale, e.shiftKey);
  });
  canvas.addEventListener('wheel', (e) => {
    const dx = e.offsetX - canvas.clientWidth / 2, dz = e.offsetY - canvas.clientHeight / 2, before = view.scale;
    view.scale = Math.max(0.04, Math.min(8, view.scale * Math.exp(-e.deltaY * 0.0012)));
    view.x += dx / before - dx / view.scale;
    view.z += dz / before - dz / view.scale;
    redraw();
  }, { passive: true });
  window.addEventListener('resize', redraw);

  // ---------------- the look in three dimensions
  const preview = new Preview();
  /** The last stretch picked: it stays marked in the 3D view after its height has been set. */
  let marked: { line: [number, number][]; rail: boolean } | null = null;
  const look = () => {
    if (picked && 'rail' in picked) marked = { rail: true, line: stretches().map(([e, k]) => [e.x[k], e.z[k]]) };
    else if (picked) marked = { rail: false, line: picked.road.line };
    let { x, z } = view;
    // where the marked stretch is in sight, look at its middle
    const box = inView(), mid = marked?.line.length ? marked.line[marked.line.length >> 1] : null;
    if (mid && mid[0] > box.x0 && mid[0] < box.x1 && mid[1] > box.z0 && mid[1] < box.z1) [x, z] = mid;
    const marks: [number, number, number][] = [], raise = roadEdits();
    let last: [number, number] | null = null;
    for (const [i, [mx, mz]] of (marked?.line ?? []).entries()) {
      if (last && Math.hypot(mx - last[0], mz - last[1]) < 12) continue;
      last = [mx, mz];
      const on = marked!.rail ? track.nearest(mx, mz, 3) : null;
      const y = on ? on.edge.y[on.k] : area.height(mx, mz) + roadRaise(raise, mx, mz, marked!.line[Math.min(i + 1, marked!.line.length - 1)][0] - marked!.line[Math.max(i - 1, 0)][0], marked!.line[Math.min(i + 1, marked!.line.length - 1)][1] - marked!.line[Math.max(i - 1, 0)][1], 0);
      marks.push([mx, y + 8, mz]);
    }
    void preview.show({ area, track, edits, x, z, marks });
  };
  $('look').onclick = look;

  // ---------------- buttons
  const setMode = (m: typeof mode) => {
    mode = m;
    picked = null;
    $('modeHeight').classList.toggle('on', m === 'height');
    $('modeCut').classList.toggle('on', m === 'cut');
    $('modeRemove').classList.toggle('on', m === 'remove');
    show();
    redraw();
  };
  $('modeHeight').onclick = () => setMode('height');
  $('modeCut').onclick = () => setMode('cut');
  $('modeRemove').onclick = () => setMode('remove');
  $('wide').onchange = () => (list(), redraw());
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-rail]'))
    button.onclick = () => {
      // all of them at once, to be undone at once
      const made = chosen().map((sel) => railEdit(button.dataset.rail as RailKind, sel));
      change(() => made.forEach((edit) => set(edits.rail, { ...edit, height: chosenHeight(edit.kind) })));
    };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-road]'))
    button.onclick = () => {
      const { line, length } = (picked as { road: { line: [number, number][]; length: number } }).road;
      const bends = thin(line);
      const [first, last] = [bends[0], bends[bends.length - 1]], d = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1;
      const mid = line[line.length >> 1];
      const made: RoadEdit = {
        at: toGlobal(area, mid[0], mid[1]),
        dir: [+((last[0] - first[0]) / d).toFixed(4), +((last[1] - first[1]) / d).toFixed(4)],
        length,
        kind: button.dataset.road as RoadKind,
        path: bends.map(([x, z]) => toGlobal(area, x, z)),
        wide: $<HTMLInputElement>('wideRoad').checked,
      };
      made.height = chosenHeight(made.kind);
      change(() => set(edits.road, made));
    };
  $('undo').onclick = () => {
    const before = history.pop();
    if (!before) return;
    const rail = JSON.stringify(edits.rail), cuts = JSON.stringify(edits.cuts);
    Object.assign(edits, JSON.parse(before));
    if (cuts !== JSON.stringify(edits.cuts)) picked = null;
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
  (window as any).__editor = { view, area, edits, redraw, get track() { return track; } };
}

main().catch((err) => ($('status').textContent = String(err.message ?? err)));
