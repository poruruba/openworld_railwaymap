/**
 * The map page: all of Japan. A click on a square of the grid fetches its lines and stations. A station on a
 * downloaded cell can be run from at once; with two or more chosen (start, destination, then places to go by), the
 * cells along the way that are missing are downloaded.
 */
import { CLAT, CLON, cellKey, chosenStart, currentStart, listCells, runFrom } from './cells';
import { CAR_COUNTS, LONG_COUNTS, LONG_SPEEDS, TRAIN_COLORS, TRAIN_SPEEDS, byShinkansen, longCars, longSpeed, setTrainCars, setTrainColor, setTrainSpeed, trainCars, trainColor, trainSpeed } from './color';
import { along, cellsAlong, findRoute, preferred, stationsAlong, type Route } from './route';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
/** A grid square, in degrees: 10 x 10 cells, about 20 km each way. The same numbers are in tools/fetch_area.py. */
const DLAT = CLAT * 10, DLON = CLON * 10;
const GRID_FROM = 9; // the zoom at which squares can be picked
const MAX_CELLS = 150;
const BUNDLED = '198_635'; // the square whose lines and stations come with the app
const MAX_CHOSEN = 8;
const TILE = 'https://cyberjapandata.gsi.go.jp/xyz/pale';

interface Station { name: string; lat: number; lon: number }
interface Cell { lines: number[][]; names?: string[]; stations: [string, number, number][] }
interface Job { running: boolean; log: string[]; error?: boolean }

// Web Mercator, as fractions of the whole world
const worldX = (lon: number) => (lon + 180) / 360;
const worldY = (lat: number) => (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
const lonOf = (x: number) => x * 360 - 180;
const latOf = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
const km = (a: Station, b: { lat: number; lon: number }) => Math.hypot((a.lat - b.lat) * 110.92, (a.lon - b.lon) * 111.32 * Math.cos((a.lat * Math.PI) / 180));

async function main() {
  const canvas = $<HTMLCanvasElement>('map');
  let have = await listCells();
  const here = currentStart();
  const view = { x: worldX(here.lon), y: worldY(here.lat), zoom: 11 };
  const cells = new Map<string, Cell>();
  let chosen: Station[] = [], server = false, busy = false, asked = false;
  let fetching = '', since = 0; // the big square being fetched, if it is one, and when this download began
  let route: Route | null = null, wanted: string[] = [], lacking: string[] = [];

  // ---------------- what has been fetched
  const loadCells = async () => {
    const keys: string[] = await fetch('overview/index.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
    await Promise.all([...new Set([BUNDLED, ...keys])].filter((k) => !cells.has(k)).map(async (k) => {
      const cell = await fetch(`overview/${k}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (cell) cells.set(k, cell);
    }));
    redraw();
  };
  const job = async (): Promise<Job | null> => {
    try {
      const r = await fetch('api/maps', { cache: 'no-store' });
      // a server without this answers with a page, or not at all
      return r.ok && r.headers.get('content-type')?.startsWith('application/json') ? await r.json() : null;
    } catch {
      return null;
    }
  };
  /** What the banner says: how far the download has got and how long it has taken. */
  const progress = (line: string) => {
    $('step').textContent = `${line}　（${Math.round((Date.now() - since) / 1000)} 秒経過）`;
  };
  const watch = async () => {
    busy = true;
    since ||= Date.now();
    panel();
    for (;;) {
      const j = await job();
      if (j) {
        $('log').textContent = j.log.join('\n');
        progress(j.log[j.log.length - 1] ?? '');
      }
      if (j && !j.running) {
        have = await listCells();
        await loadCells();
        plan();
        busy = false;
        (fetching = ''), (since = 0);
        panel();
        redraw();
        if (!j.error) $('log').textContent = '';
        return;
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
  };
  /** Whether something can be downloaded here; if not, say why to the one who has just tried. */
  const canDownload = () => {
    if (!server) alert('ダウンロードは、npm run dev で開いているときだけできます。');
    return server;
  };
  const ask = async (body: object) => {
    if (busy) return;
    busy = true;
    fetching = (body as { cell?: string }).cell ?? '';
    since = Date.now();
    progress('始めています…');
    panel();
    redraw();
    const r = await fetch('api/maps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (r?.status !== 202) {
      busy = false;
      (fetching = ''), (since = 0);
      panel();
      redraw();
      $('log').textContent = r?.status === 409 ? '他のダウンロードが進行中です。' : '始められませんでした。';
      return;
    }
    $('log').textContent = '始めています…';
    await watch();
  };

  /**
   * For two or more chosen stations (start, those to go by, destination): the overview squares between them still to be fetched and, once all are here,
   * the way by rail and the cells along it that are not downloaded yet.
   */
  const plan = () => {
    route = null;
    wanted = [];
    lacking = [];
    if (chosen.length < 2) return;
    const lats = chosen.map((c) => c.lat), lons = chosen.map((c) => c.lon);
    for (let i = Math.floor(Math.min(...lats) / DLAT); i <= Math.floor(Math.max(...lats) / DLAT); i++)
      for (let j = Math.floor(Math.min(...lons) / DLON); j <= Math.floor(Math.max(...lons) / DLON); j++)
        if (!cells.get(`${i}_${j}`)?.names) lacking.push(`${i}_${j}`);
    // one leg after another, through each station in turn
    const whole: Route = { path: [], km: 0, names: [] };
    // along the Shinkansen if asked, leaving it only where there is no other way
    const weight = byShinkansen.get() ? (name: string) => (name.includes('新幹線') ? 1 : 20) : preferred(cells.values(), chosen.map((s) => [s.lat, s.lon]));
    for (let n = 1; n < chosen.length; n++) {
      const a = chosen[n - 1], b = chosen[n], leg = findRoute(cells.values(), [a.lat, a.lon], [b.lat, b.lon], weight);
      if (!leg) return;
      whole.path.push(...leg.path);
      whole.km += leg.km;
      whole.names = [...new Set([...whole.names, ...leg.names])];
    }
    route = whole;
    wanted = cellsAlong(route.path).filter((k) => !have.has(k));
  };
  const ready = () => chosen.length > 0 && have.has(cellKey(chosen[0].lat, chosen[0].lon));

  /** The downloaded cells a run from what is chosen would use: along the way, or else round the station. */
  const inUse = () => {
    if (route) return cellsAlong(route.path).filter((k) => have.has(k));
    if (chosen.length !== 1) return [];
    // as far as the game loads round a start (src/world.ts)
    const a = chosen[0];
    return [...have].filter((k) => {
      const [i, j] = k.split('_').map(Number), lat = (i + 0.5) * CLAT, lon = (j + 0.5) * CLON;
      return Math.abs(lat - a.lat) * 110920 <= 7000 && Math.abs(lon - a.lon) * 111320 * Math.cos((a.lat * Math.PI) / 180) <= 7000;
    });
  };

  // ---------------- the panel
  const panel = () => {
    const full = chosen.length >= 2, need = wanted.length;
    $('hint').textContent = view.zoom < GRID_FROM ? '拡大すると、マス目が出ます。'
      : !chosen.length ? '駅をクリックしてください。線路がない所は、マス目をクリックすると取得します。'
        : full ? '続けて駅をクリックすると、そこが行き先になり、前の駅は経由駅になります。選んだ駅をもう一度クリックすると外れます。' : ready() ? 'ここから走れます。行き先の駅も選べます。' : '行き先の駅をクリックしてください。';
    let text = chosen.map((s) => s.name).join(' → ');
    if (full && route) text += `\n${route.names.join('、') || '線路'}　約${route.km.toFixed(1)}km\n${need ? `線路沿いの未取得 ${need} マス` : '取得済み'}`;
    else if (full) text += lacking.length ? `\n間の線路が未取得です（大きいマス ${lacking.length} 個）。間のマス目をクリックして取得してください。` : '\n線路でつながる経路が見つかりません。間の大きいマスを増やしてください。';
    if (need > MAX_CELLS) text += `\n離れすぎです。${MAX_CELLS}マスまでになるように選んでください。`;
    $('pair').textContent = text;
    $('get').hidden = !need || need > MAX_CELLS;
    $<HTMLButtonElement>('get').disabled = busy;
    $('run').hidden = !ready() || (full && (!route || need > 0));
    // also there beside the button to resume, to put that aside and choose afresh
    $('clear').hidden = !chosen.length && $('resume').hidden;
    const old = server ? inUse() : [];
    $('again').hidden = !old.length || old.length > MAX_CELLS;
    $('again').textContent = `地図を取り直す（${old.length} マス）`;
    $<HTMLButtonElement>('again').disabled = busy;
    $('busy').hidden = !busy;
  };

  // ---------------- drawing
  const size = () => 256 * 2 ** view.zoom; // the world, in pixels
  const X = (lon: number) => (worldX(lon) - view.x) * size() + canvas.clientWidth / 2;
  const Y = (lat: number) => (worldY(lat) - view.y) * size() + canvas.clientHeight / 2;
  const tiles = new Map<string, HTMLImageElement>();
  const redraw = () => {
    if (asked) return;
    asked = true;
    requestAnimationFrame(draw);
  };
  const draw = () => {
    asked = false;
    const ratio = window.devicePixelRatio, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) (canvas.width = Math.round(w * ratio)), (canvas.height = Math.round(h * ratio));
    const g = canvas.getContext('2d')!;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#cfd6de';
    g.fillRect(0, 0, w, h);

    const z = Math.max(5, Math.min(18, Math.round(view.zoom))), n = 2 ** z, px = size() / n;
    for (let tx = Math.floor((view.x - w / 2 / size()) * n); tx <= (view.x + w / 2 / size()) * n; tx++)
      for (let ty = Math.floor((view.y - h / 2 / size()) * n); ty <= (view.y + h / 2 / size()) * n; ty++) {
        const key = `${z}/${tx}/${ty}`;
        let image = tiles.get(key);
        if (!image) {
          image = new Image();
          image.onload = redraw;
          image.src = `${TILE}/${key}.png`;
          tiles.set(key, image);
        }
        if (image.complete && image.naturalWidth) g.drawImage(image, (tx / n - view.x) * size() + w / 2, (ty / n - view.y) * size() + h / 2, px + 0.5, px + 0.5);
      }

    const box = (lat0: number, lon0: number, lat1: number, lon1: number) => [X(lon0), Y(lat1), X(lon1) - X(lon0), Y(lat0) - Y(lat1)] as const;
    if (view.zoom >= GRID_FROM) {
      g.lineWidth = 1;
      const west = lonOf(view.x - w / 2 / size()), east = lonOf(view.x + w / 2 / size());
      const north = latOf(view.y - h / 2 / size()), south = latOf(view.y + h / 2 / size());
      for (let i = Math.floor(south / DLAT); i <= north / DLAT; i++)
        for (let j = Math.floor(west / DLON); j <= east / DLON; j++) {
          const r = box(i * DLAT, j * DLON, (i + 1) * DLAT, (j + 1) * DLON);
          g.strokeStyle = 'rgba(40, 70, 130, 0.5)';
          g.strokeRect(...r);
          if (cells.has(`${i}_${j}`)) {
            g.fillStyle = 'rgba(64, 110, 235, 0.2)';
            g.fillRect(...r);
          }
        }
    }
    if (fetching) {
      const [i, j] = fetching.split('_').map(Number);
      const r = box(i * DLAT, j * DLON, (i + 1) * DLAT, (j + 1) * DLON);
      g.fillStyle = 'rgba(245, 150, 20, 0.25)';
      g.fillRect(...r);
      g.strokeStyle = '#d97706';
      g.lineWidth = 5;
      g.strokeRect(...r);
    }
    // the cells already downloaded
    g.fillStyle = 'rgba(245, 150, 20, 0.45)';
    for (const key of have) {
      const [i, j] = key.split('_').map(Number);
      const [bx, by, bw, bh] = box(i * CLAT, j * CLON, (i + 1) * CLAT, (j + 1) * CLON);
      if (bx < w && by < h && bx + bw > 0 && by + bh > 0) g.fillRect(bx, by, Math.max(1, bw + 0.5), Math.max(1, bh + 0.5));
    }

    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#b02a37';
    g.lineWidth = view.zoom < 11 ? 1 : 2;
    g.beginPath();
    for (const cell of cells.values())
      for (const p of cell.lines)
        for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i + 1]), Y(p[i]));
    g.stroke();

    if (view.zoom >= 10) {
      g.font = "12px 'Yu Gothic UI', Meiryo, sans-serif";
      g.textBaseline = 'middle';
      const taken: number[][] = [];
      for (const cell of cells.values())
        for (const [name, lat, lon] of cell.stations) {
          const x = X(lon), y = Y(lat);
          if (x < -50 || y < -10 || x > w || y > h + 10) continue;
          // filled: downloaded, with the 500 m around it that a route would ask for. Hollow: something is missing
          const ready = cellsAlong([[lat, lon], [lat, lon]]).every((k) => have.has(k));
          g.fillStyle = ready ? '#0b8f4d' : '#fff';
          g.strokeStyle = ready ? '#fff' : '#1b2a4a';
          g.lineWidth = 2;
          g.beginPath();
          g.arc(x, y, ready ? 5.5 : 3.5, 0, 7);
          g.fill();
          g.stroke();
          if (view.zoom < 12) continue;
          const r = [x + 6, y - 8, x + 6 + g.measureText(name).width, y + 8];
          if (taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) continue;
          taken.push(r);
          g.strokeStyle = '#fff';
          g.lineWidth = 3;
          g.strokeText(name, r[0], y);
          g.fillStyle = '#1b2a4a';
          g.fillText(name, r[0], y);
        }
    }
    chosen.forEach((s, i) => {
      const x = X(s.lon), y = Y(s.lat);
      const last = i > 0 && i === chosen.length - 1;
      g.fillStyle = !i ? '#1864ab' : last ? '#c2255c' : '#7048e8';
      g.beginPath();
      g.arc(x, y, 8, 0, 7);
      g.fill();
      g.font = "bold 14px 'Yu Gothic UI', Meiryo, sans-serif";
      g.fillText(`${!i ? '始め' : last ? '行き先' : '経由'}: ${s.name}`, x + 11, y - 10);
    });
    if (route) {
      g.strokeStyle = '#c2255c';
      g.lineWidth = 2;
      g.setLineDash([6, 4]);
      for (const key of wanted) {
        const [i, j] = key.split('_').map(Number);
        g.strokeRect(...box(i * CLAT, j * CLON, (i + 1) * CLAT, (j + 1) * CLON));
      }
      g.setLineDash([]);
      g.lineWidth = 4;
      g.beginPath();
      route.path.forEach(([lat, lon], n) => g[n ? 'lineTo' : 'moveTo'](X(lon), Y(lat)));
      g.stroke();
    }
  };

  // ---------------- the mouse
  const pick = (px: number, py: number) => {
    if (view.zoom < GRID_FROM) return;
    let best: Station | null = null, near = 12;
    if (view.zoom >= 10)
      for (const cell of cells.values())
        for (const [name, lat, lon] of cell.stations) {
          const d = Math.hypot(X(lon) - px, Y(lat) - py);
          if (d < near) (near = d), (best = { name, lat, lon });
        }
    if (best) {
      // one already chosen comes off (the same name next door is the same station). Stations are passed in the order
      // they are clicked: the last is the destination, those between places to go by
      const had = chosen.findIndex((c) => c.name === best!.name && km(c, best!) <= 3);
      if (had >= 0) chosen.splice(had, 1);
      else if (chosen.length < MAX_CHOSEN) chosen.push(best);
      plan();
    } else {
      const lat = latOf(view.y + (py - canvas.clientHeight / 2) / size()), lon = lonOf(view.x + (px - canvas.clientWidth / 2) / size());
      const key = `${Math.floor(lat / DLAT)}_${Math.floor(lon / DLON)}`;
      if (!cells.get(key)?.names && !busy && canDownload() && confirm('このマス（約20km四方）の駅名と路線をダウンロードしますか？')) void ask({ cell: key });
    }
    panel();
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
    view.x -= e.movementX / size();
    view.y -= e.movementY / size();
    redraw();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (e.button === 0 && moved < 5) pick(e.offsetX, e.offsetY);
  });
  canvas.addEventListener('wheel', (e) => {
    const dx = e.offsetX - canvas.clientWidth / 2, dy = e.offsetY - canvas.clientHeight / 2, before = size();
    view.zoom = Math.max(5, Math.min(17, view.zoom - e.deltaY * 0.002));
    view.x += dx / before - dx / size();
    view.y += dy / before - dy / size();
    panel();
    redraw();
  }, { passive: true });
  window.addEventListener('resize', redraw);

  // the colour of the train one drives
  for (const [name, color] of TRAIN_COLORS) {
    const button = document.createElement('button');
    button.title = name;
    button.setAttribute('aria-label', name);
    button.style.background = `#${color.toString(16).padStart(6, '0')}`;
    button.classList.toggle('on', color === trainColor());
    button.onclick = () => {
      setTrainColor(color);
      for (const other of $('colors').children) other.classList.toggle('on', other === button);
    };
    $('colors').append(button);
  }
  // and how long it is
  const cars = $<HTMLSelectElement>('cars');
  for (const count of CAR_COUNTS) cars.add(new Option(`${count}両`, String(count)));
  cars.value = String(trainCars());
  cars.onchange = () => setTrainCars(Number(cars.value));
  // and how fast the automatic driver takes it
  const speed = $<HTMLSelectElement>('speed');
  for (const kmh of TRAIN_SPEEDS) speed.add(new Option(`${kmh} km/h`, String(kmh)));
  speed.value = String(trainSpeed());
  speed.onchange = () => setTrainSpeed(Number(speed.value));
  // the Shinkansen has its own
  const fill = (id: string, among: number[], kept: typeof longCars, unit: string) => {
    const list = $<HTMLSelectElement>(id);
    for (const v of among) list.add(new Option(`${v}${unit}`, String(v)));
    list.value = String(kept.get());
    list.onchange = () => kept.set(Number(list.value));
  };
  fill('longcars', LONG_COUNTS, longCars, '両');
  fill('longspeed', LONG_SPEEDS, longSpeed, ' km/h');
  const by = $<HTMLInputElement>('shinkansen');
  by.checked = !!byShinkansen.get();
  by.onchange = () => {
    byShinkansen.set(Number(by.checked));
    plan();
    panel();
    redraw();
  };

  // the last run again, if there was one and its map is still here
  const last = chosenStart();
  if (last && have.has(cellKey(last.lat, last.lon))) {
    // what was driven; for a run not yet noted, as far as the line of the chosen route tells
    const kind = last.kind ?? (last.line ? (last.line.includes('新幹線') ? '新幹線' : /登山|箱根鉄道|ケーブル/.test(last.line) ? '登山鉄道' : '電車') : '');
    $('resume').textContent = `再開（${kind ? `${kind}: ` : ''}${last.name}${last.toward ? ` → ${last.toward}` : ''}）`;
    $('resume').hidden = false;
    $('resume').onclick = () => (location.href = 'play.html');
  }
  $('clear').onclick = () => {
    $('resume').hidden = true; // what was run is still kept: it is offered again when the page is opened again
    chosen = [];
    plan();
    panel();
    redraw();
  };
  $('get').onclick = () => {
    if (canDownload()) void ask({ cells: wanted });
  };
  $('again').onclick = () => {
    const old = inUse();
    if (canDownload() && confirm(`ダウンロード済みの ${old.length} マスを、最新の地図で取り直します。数分かかることがあります。よろしいですか？`)) void ask({ cells: old, refresh: true });
  };
  $('run').onclick = () => {
    const a = chosen[0], b = chosen.length > 1 ? chosen[chosen.length - 1] : undefined;
    // with a destination, only the stations of that section are offered in the game
    const near = b && route ? stationsAlong(route.path, [...cells.values()].flatMap((c) => c.stations)) : [];
    const stops = b && route ? [...new Set([a.name, ...near, ...chosen.slice(1, -1).map((c) => c.name).filter((n) => !near.includes(n)), b.name])] : undefined;
    runFrom({ name: a.name, lat: a.lat, lon: a.lon, toward: b?.name, aim: route ? along(route.path, 2000) : undefined, line: (byShinkansen.get() && route?.names.find((n) => n.includes('新幹線'))) || route?.names[0], stops, way: b && route ? cellsAlong(route.path) : undefined });
  };

  panel();
  redraw();
  const running = await job();
  server = !!running;
  await loadCells();
  panel();
  (window as any).__maps = { view, cells, redraw, screen: (lat: number, lon: number) => [X(lon), Y(lat)] };
  if (running?.running) await watch();
}

main();
