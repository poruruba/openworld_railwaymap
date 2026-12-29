/**
 * The way by rail between two stations, over the lines of the map page's squares, and the cells along it.
 */
import { CLAT, CLON } from './cells';

/** The lines of one overview square: [lat, lon, lat, lon, ...] each, and each line's name. */
export interface Lines { lines: number[][]; names?: string[] }
export interface Route {
  /** [lat, lon] from the first station to the second */
  path: [number, number][];
  km: number;
  /** the names of the lines run over, in order, each once */
  names: string[];
}

const NEAR = 300; // metres from a station's mark to its track
const CHANGE = 400; // metres a change of line counts for, so that the way keeps to one where lines run side by side
const BESIDE = 500; // cells this close to the way are wanted
const AT = 25; // metres from a station's mark within which a line is taken to have its platforms there
const BY = 15; // and no farther than this beyond the nearest line
const PASSING = 1.3; // how much longer a line that stops at fewer of the chosen stations counts as being

const dist = (a: [number, number], b: [number, number]) =>
  Math.hypot((a[0] - b[0]) * 110920, (a[1] - b[1]) * 111320 * Math.cos((a[0] * Math.PI) / 180));

/** How far a place is from the piece of line from a to b, in metres. */
function offPiece(p: [number, number], a: [number, number], b: [number, number]) {
  const mlon = 111320 * Math.cos((p[0] * Math.PI) / 180);
  const ax = (a[1] - p[1]) * mlon, az = (a[0] - p[0]) * 110920, bx = (b[1] - a[1]) * mlon, bz = (b[0] - a[0]) * 110920;
  const f = Math.max(0, Math.min(1, -(ax * bx + az * bz) / (bx * bx + bz * bz || 1)));
  return Math.hypot(ax + bx * f, az + bz * f);
}

/**
 * The names of the lines whose platforms a station's mark stands at. The mark is put at the platforms, so a line that
 * only runs past them is farther off than the ones that stop.
 */
function linesAt(squares: Lines[], place: [number, number]) {
  const off = new Map<string, number>();
  for (const square of squares)
    square.lines.forEach((line, n) => {
      const name = square.names?.[n];
      if (!name) return;
      for (let i = 2; i < line.length; i += 2) {
        const d = offPiece(place, [line[i - 2], line[i - 1]], [line[i], line[i + 1]]);
        if (d < (off.get(name) ?? AT)) off.set(name, d);
      }
    });
  const nearest = Math.min(...off.values());
  return [...off].filter(([, d]) => d <= nearest + BY).map(([name]) => name);
}

/**
 * What each line's length is multiplied by when looking for the way through the chosen stations: the lines that stop at
 * most of them count as they are, so that a way is not taken past a chosen station on a line running alongside.
 */
export function preferred(squares: Iterable<Lines>, stations: [number, number][]) {
  const all = [...squares], stopping = new Map<string, number>();
  for (const place of stations) for (const name of linesAt(all, place)) stopping.set(name, (stopping.get(name) ?? 0) + 1);
  const most = Math.max(0, ...stopping.values());
  return (name: string) => ((stopping.get(name) ?? 0) === most ? 1 : PASSING);
}

export function findRoute(squares: Iterable<Lines>, from: [number, number], to: [number, number], weight: (name: string) => number = () => 1): Route | null {
  const points: [number, number][] = [], index = new Map<string, number>(), links: [number, number, string][][] = [];
  const point = (lat: number, lon: number) => {
    const key = `${lat},${lon}`;
    let v = index.get(key);
    if (v === undefined) {
      index.set(key, (v = points.push([lat, lon]) - 1));
      links.push([]);
    }
    return v;
  };
  for (const square of squares)
    square.lines.forEach((line, n) => {
      const name = square.names?.[n] ?? '';
      for (let i = 2; i < line.length; i += 2) {
        const a = point(line[i - 2], line[i - 1]), b = point(line[i], line[i + 1]), d = dist(points[a], points[b]);
        links[a].push([b, d, name]);
        links[b].push([a, d, name]);
      }
    });

  const cost = new Float64Array(points.length).fill(Infinity), back = new Int32Array(points.length).fill(-1), via: string[] = [];
  const queue: [number, number][] = [];
  const push = (key: number, v: number) => {
    let i = queue.push([key, v]) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (queue[up][0] <= queue[i][0]) break;
      [queue[up], queue[i]] = [queue[i], queue[up]];
      i = up;
    }
  };
  const pop = () => {
    const top = queue[0], last = queue.pop()!;
    if (queue.length) {
      queue[0] = last;
      for (let i = 0; ; ) {
        let c = i * 2 + 1;
        if (c >= queue.length) break;
        if (c + 1 < queue.length && queue[c + 1][0] < queue[c][0]) c++;
        if (queue[i][0] <= queue[c][0]) break;
        [queue[i], queue[c]] = [queue[c], queue[i]];
        i = c;
      }
    }
    return top;
  };
  points.forEach((p, v) => {
    const d = dist(p, from);
    if (d < NEAR) push((cost[v] = d * 3), v);
  });
  let end = -1, best = Infinity;
  while (queue.length) {
    const [c, v] = pop();
    if (c >= best) break;
    if (c > cost[v]) continue;
    const off = dist(points[v], to);
    if (off < NEAR && c + off * 3 < best) (best = c + off * 3), (end = v);
    for (const [u, d, name] of links[v]) {
      const next = c + d * weight(name) + (via[v] !== undefined && via[v] !== name ? CHANGE : 0);
      if (next < cost[u]) {
        cost[u] = next;
        back[u] = v;
        via[u] = name;
        push(next, u);
      }
    }
  }
  if (end < 0) return null;
  const path: [number, number][] = [], names: string[] = [];
  let km = 0;
  for (let v = end; v >= 0; v = back[v]) {
    if (path.length) km += dist(path[path.length - 1], points[v]) / 1000;
    path.push(points[v]);
    if (via[v] && names[names.length - 1] !== via[v]) names.push(via[v]);
  }
  return { path: path.reverse(), km, names: [...new Set(names.reverse())] };
}

/** The cells the way runs through or passes within 500 m of. */
export function cellsAlong(path: [number, number][]) {
  const out = new Set<string>();
  for (let n = 1; n < path.length; n++) {
    const a = path[n - 1], b = path[n], steps = Math.ceil(dist(a, b) / 100) || 1;
    for (let s = 0; s <= steps; s++) {
      const lat = a[0] + ((b[0] - a[0]) * s) / steps, lon = a[1] + ((b[1] - a[1]) * s) / steps;
      const dlat = BESIDE / 110920, dlon = BESIDE / (111320 * Math.cos((lat * Math.PI) / 180));
      for (let i = Math.floor((lat - dlat) / CLAT); i <= Math.floor((lat + dlat) / CLAT); i++)
        for (let j = Math.floor((lon - dlon) / CLON); j <= Math.floor((lon + dlon) / CLON); j++) out.add(`${i}_${j}`);
    }
  }
  return [...out];
}

/** The place this many metres along the way (or its end). */
export function along(path: [number, number][], metres: number): [number, number] {
  for (let n = 1; n < path.length; n++) {
    const d = dist(path[n - 1], path[n]);
    if (metres <= d) return path[n];
    metres -= d;
  }
  return path[path.length - 1];
}

const BY_THE_WAY = 200; // metres from the way within which a station is one of its stations

/** The names of the stations the way goes by, in order. */
export function stationsAlong(path: [number, number][], stations: [string, number, number][]) {
  const found = new Map<string, number>(), mlon = 111320 * Math.cos((path[0][0] * Math.PI) / 180);
  for (const [name, lat, lon] of stations) {
    let gone = 0;
    for (let n = 1; n < path.length; n++) {
      const ax = (path[n - 1][1] - lon) * mlon, az = (path[n - 1][0] - lat) * 110920;
      const bx = (path[n][1] - path[n - 1][1]) * mlon, bz = (path[n][0] - path[n - 1][0]) * 110920, d = Math.hypot(bx, bz);
      const f = d ? Math.max(0, Math.min(1, -(ax * bx + az * bz) / (d * d))) : 0;
      if (Math.hypot(ax + bx * f, az + bz * f) < BY_THE_WAY) {
        found.set(name, Math.min(found.get(name) ?? Infinity, gone + d * f));
        break;
      }
      gone += d;
    }
  }
  return [...found].sort((a, b) => a[1] - b[1]).map(([name]) => name);
}
