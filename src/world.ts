/**
 * Puts the cells around the start together into one map: track split where it joins, what it crosses, roads with
 * their bridges, ground and buildings. Heights are decided over the whole of it, so cells meet without a step.
 */
import { Area, type Network } from './area';
import { CLAT, CLON, currentStart, listCells } from './cells';
import type { RoadNet } from './roadcars';

/** Cells with their middle this far from the start, east-west and north-south, are loaded: about 15 km across. */
const REACH = 7000;
const M_LAT = 110920;
const BRIDGE = 1, TUNNEL = 2, TRAM = 32, STREET = 64;
const OVER_ROAD = 5.2, OVER_WATER = 3.5; // how far above the ground a track has to be to pass over these
const RAMP = 0.06; // the steepest a road climbs onto its bridges
const OVER_RAIL = 6.5; // a road bridge is at least this far above the ground the track under it lies on
const DEM = 200; // elevation intervals along a cell side
const GROUND = 10; // spacing of the elevation grid put together

interface Way { id: number; p: number[] }
interface CellData {
  rail: (Way & { l: number; f: number; k: number; name: string; n: number[] })[];
  stations: [string, number, number, number][];
  cross: (Way & { l: number; w: number; s: number })[];
  /** o: one-way along the points (1) or against them (-1). */
  roads: (Way & { w: number; r: number; u: number; n: number[]; o?: number })[];
}

/** Polylines [x, z, x, z, ...] found by the 100 m squares their segments touch. */
class Grid {
  private cells = new Map<string, number[]>();

  private keys(p: number[]) {
    const out = new Set<string>();
    for (let i = 0; i + 3 < p.length; i += 2)
      for (let x = Math.floor(Math.min(p[i], p[i + 2]) / 100); x <= Math.floor(Math.max(p[i], p[i + 2]) / 100); x++)
        for (let z = Math.floor(Math.min(p[i + 1], p[i + 3]) / 100); z <= Math.floor(Math.max(p[i + 1], p[i + 3]) / 100); z++) out.add(`${x}_${z}`);
    return out;
  }
  add(p: number[], item: number) {
    for (const k of this.keys(p)) {
      const list = this.cells.get(k);
      if (list) list.push(item);
      else this.cells.set(k, [item]);
    }
  }
  near(p: number[]) {
    const out = new Set<number>();
    for (const k of this.keys(p)) for (const i of this.cells.get(k) ?? []) out.add(i);
    return out;
  }
}

/** Where polyline a crosses polyline b, as distances along each. */
function crossings(a: number[], b: number[]) {
  const out: [number, number][] = [];
  let runA = 0;
  for (let i = 0; i + 3 < a.length; i += 2) {
    const ax = a[i], az = a[i + 1], ex = a[i + 2] - ax, ez = a[i + 3] - az, length = Math.hypot(ex, ez);
    let runB = 0;
    for (let j = 0; j + 3 < b.length; j += 2) {
      const bx = b[j], bz = b[j + 1], fx = b[j + 2] - bx, fz = b[j + 3] - bz, det = ex * fz - ez * fx;
      if (det) {
        const t = ((bx - ax) * fz - (bz - az) * fx) / det, u = ((bx - ax) * ez - (bz - az) * ex) / det;
        if (t > 0 && t < 1 && u > 0 && u < 1) out.push([runA + t * length, runB + u * Math.hypot(fx, fz)]);
      }
      runB += Math.hypot(fx, fz);
    }
    runA += length;
  }
  return out;
}

/** Smallest first. */
class Queue {
  private a: [number, number][] = [];
  get size() {
    return this.a.length;
  }
  push(key: number, v: number) {
    const a = this.a;
    let i = a.push([key, v]) - 1;
    for (; i > 0; ) {
      const up = (i - 1) >> 1;
      if (a[up][0] <= a[i][0]) break;
      [a[up], a[i]] = [a[i], a[up]];
      i = up;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop()!;
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        let c = i * 2 + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[i][0] <= a[c][0]) break;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
      }
    }
    return top;
  }
}

const round1 = (v: number) => Math.round(v * 10) / 10;

export async function loadArea(): Promise<{ area: Area; network: Network; roadNet: RoadNet }> {
  const start = currentStart(), { lat, lon } = start;
  const mlon = 111320 * Math.cos((lat * Math.PI) / 180);
  const x = (o: number) => (o - lon) * mlon, z = (a: number) => (lat - a) * M_LAT;

  const cells = [...(await listCells())].map((key) => {
    const [i, j] = key.split('_').map(Number);
    return { key, i, j, cx: x((j + 0.5) * CLON), cz: z((i + 0.5) * CLAT) };
  }).filter((c) => (Math.abs(c.cx) <= REACH && Math.abs(c.cz) <= REACH) || start.way?.includes(c.key));
  if (!cells.length) throw new Error('この場所の地図がありません。「地図」でダウンロードしてください。');
  const have = new Map(cells.map((c) => [c.key, c]));
  const half = Math.ceil((Math.max(1500, ...cells.map((c) => Math.max(Math.abs(c.cx) + (CLON * mlon) / 2, Math.abs(c.cz) + (CLAT * M_LAT) / 2)))) / GROUND) * GROUND;
  const inside = (px: number, pz: number) => Math.abs(px) <= half && Math.abs(pz) <= half;

  const get = async (name: string) => {
    const r = await fetch(`cells/${name}`);
    if (!r.ok) throw new Error(`cells/${name} がありません。`);
    return r;
  };
  const loaded = await Promise.all(cells.map(async (c) => ({
    c,
    data: (await (await get(`${c.key}.json`)).json()) as CellData,
    dem: new Int16Array(await (await get(`${c.key}.dem`)).arrayBuffer()),
  })));

  // ---------------- the ground: where no cell is loaded, as at the edge of the nearest one
  const n = Math.round((2 * half) / GROUND) + 1, grid = new Int16Array(n * n);
  // by number, not by the "i_j" name: making a string for every point of the ground is slow
  const dems = new Map(loaded.map((l) => [l.c.i * 100000 + l.c.j, l.dem]));
  // Looking through every cell for the nearest, point by point, takes too long on a long way. So for each square of
  // BLOCK points a side, keep only the cells that can be the nearest to some point in it.
  const BLOCK = 50, blocks = Math.ceil(n / BLOCK), reach = BLOCK * GROUND * Math.SQRT1_2; // from its middle to a corner
  const nearest: (typeof cells)[] = [];
  const candidates = (row: number, col: number) => {
    const r = Math.floor(row / BLOCK), q = Math.floor(col / BLOCK);
    let list = nearest[r * blocks + q];
    if (!list) {
      const mx = -half + (q + 0.5) * BLOCK * GROUND, mz = -half + (r + 0.5) * BLOCK * GROUND;
      const far = cells.map((c) => Math.hypot(c.cx - mx, c.cz - mz)), limit = far.reduce((a, b) => Math.min(a, b)) + 2 * reach;
      list = nearest[r * blocks + q] = cells.filter((_c, i) => far[i] <= limit);
    }
    return list;
  };
  for (let row = 0; row < n; row++) {
    const pz = -half + row * GROUND, pa = lat - pz / M_LAT;
    for (let col = 0; col < n; col++) {
      const px = -half + col * GROUND, po = lon + px / mlon;
      let a = pa, o = po, i = Math.floor(a / CLAT), j = Math.floor(o / CLON), dem = dems.get(i * 100000 + j);
      if (!dem) {
        let best = cells[0], far = 1e12;
        for (const c of candidates(row, col)) {
          const d = (c.cx - px) ** 2 + (c.cz - pz) ** 2;
          if (d < far) (far = d), (best = c);
        }
        (i = best.i), (j = best.j), (dem = dems.get(best.i * 100000 + best.j)!);
        a = Math.max(i * CLAT, Math.min((i + 1) * CLAT, a));
        o = Math.max(j * CLON, Math.min((j + 1) * CLON, o));
      }
      const u = Math.max(0, Math.min(DEM - 1e-6, (o / CLON - j) * DEM)), v = Math.max(0, Math.min(DEM - 1e-6, (a / CLAT - i) * DEM));
      const k = Math.floor(u), l = Math.floor(v), fu = u - k, fv = v - l, at = l * (DEM + 1) + k;
      grid[row * n + col] = Math.round((dem[at] * (1 - fu) + dem[at + 1] * fu) * (1 - fv) + (dem[at + DEM + 1] * (1 - fu) + dem[at + DEM + 2] * fu) * fv);
    }
  }
  const aim = start.aim ? { x: x(start.aim[1]), z: z(start.aim[0]) } : undefined;
  const area = new Area(lat, lon, half, GROUND, n, grid, start.name, start.toward, aim, start.line);

  area.covers = (px, pz) => dems.has(Math.floor((lat - pz / M_LAT) / CLAT) * 100000 + Math.floor((lon + px / mlon) / CLON));

  // ---------------- a way that runs through several cells is in each of them: take it once
  const once = <T extends Way>(pick: (d: CellData) => T[]) => [...new Map(loaded.flatMap((l) => pick(l.data).map((w) => [w.id, w] as const))).values()];
  const local = (p: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < p.length; i += 2) out.push(x(p[i + 1]), z(p[i]));
    return out;
  };

  // ---------------- track, split at junctions
  const rails = once((d) => d.rail), use = new Map<number, number>();
  for (const way of rails) for (const [i, id] of way.n.entries()) use.set(id, (use.get(id) ?? 0) + (i === 0 || i === way.n.length - 1 ? 1 : 2));
  const nodes: [number, number][] = [], index = new Map<number, number>(), edges: Network['edges'] = [];
  for (const way of rails) {
    const p = local(way.p);
    const node = (i: number) => {
      let v = index.get(way.n[i]);
      if (v === undefined) index.set(way.n[i], (v = nodes.push([round1(p[i * 2]), round1(p[i * 2 + 1])]) - 1));
      return v;
    };
    let from = 0;
    for (let i = 1; i < way.n.length; i++) {
      if (use.get(way.n[i])! <= 1 && i < way.n.length - 1) continue;
      const run = p.slice(from * 2, i * 2 + 2);
      let any = false;
      for (let k = 0; k < run.length; k += 2) any ||= inside(run[k], run[k + 1]);
      if (any) edges.push({ a: node(from), b: node(i), l: way.l, f: way.f, k: way.k, n: way.name, p: run.map(round1) });
      from = i;
    }
  }

  // ---------------- what the track passes over: other track, roads and water
  const shares = (road: number[], track: number[]) => {
    for (let i = 0; i < road.length; i += 2)
      for (let j = 0; j < track.length; j += 2)
        if (Math.abs(road[i] - track[j]) < 0.3 && Math.abs(road[i + 1] - track[j + 1]) < 0.3) return true;
    return false;
  };
  const rail = new Grid();
  edges.forEach((e, i) => rail.add(e.p, i));
  const over: Network['over'] = [];
  edges.forEach((e, i) => {
    for (const j of rail.near(e.p)) if (e.l > edges[j].l) for (const [sa, sb] of crossings(e.p, edges[j].p)) over.push([i, round1(sa), j, round1(sb)]);
  });
  const streets: number[][] = [];
  for (const other of once((d) => d.cross)) {
    const p = local(other.p);
    if (other.s) streets.push(p);
    for (const i of rail.near(p)) {
      const e = edges[i];
      // only a track clearly above: a road in an underpass goes down by itself, and level crossings are level
      if (other.l < 0 || e.l <= other.l) continue;
      // a road that has a point in common with the track crosses it on the level, whatever layer the track was given
      if (shares(p, e.p)) continue;
      const h = other.w ? OVER_WATER : OVER_ROAD + 6 * other.l;
      for (const [sa] of crossings(e.p, p)) (e.lo ??= []).push([round1(sa), round1(h)]);
    }
  }
  // tram track in the middle of a road: most of it has a main road close by and alongside
  const road = new Grid();
  streets.forEach((p, i) => road.add(p, i));
  for (const e of edges) {
    if (!(e.f & TRAM) || e.f & (BRIDGE | TUNNEL)) continue;
    const near = [...road.near(e.p)].map((i) => streets[i]), p = e.p;
    let close = 0, total = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], length = Math.hypot(dx, dz), steps = Math.floor(length / 4) + 1;
      for (let k = 0; k < steps; k++) {
        const px = p[i] + dx * ((k + 0.5) / steps), pz = p[i + 1] + dz * ((k + 0.5) / steps);
        total++;
        if (near.some((q) => {
          for (let j = 0; j + 3 < q.length; j += 2) {
            const bx = q[j + 2] - q[j], bz = q[j + 3] - q[j + 1], d = Math.hypot(bx, bz);
            if (!d || !length || Math.abs(dx * bx + dz * bz) < 0.9 * d * length) continue;
            const u = Math.max(0, Math.min(1, ((px - q[j]) * bx + (pz - q[j + 1]) * bz) / (d * d)));
            if (Math.hypot(q[j] + bx * u - px, q[j + 1] + bz * u - pz) < 5) return true;
          }
          return false;
        })) close++;
      }
    }
    if (total && close > 0.6 * total) e.f |= STREET;
  }

  const stations = new Map<string, [number, number, number][]>();
  for (const { data } of loaded)
    for (const [name, a, o, calling] of data.stations) {
      if (!stations.has(name)) stations.set(name, []);
      stations.get(name)!.push([round1(x(o)), round1(z(a)), calling]);
    }
  const network: Network = { nodes, edges, over, stations: [...stations].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([name, p]) => ({ n: name, p })) };

  // ---------------- roads and buildings, sorted into tiles
  const { tiles: roadTiles, net: roadNet } = roads(area, once((d) => d.roads), local, edges.filter((e) => e.l <= 0 && !(e.f & TUNNEL)).map((e) => e.p));
  const houses = new Map<string, Promise<number[][]>>();
  const cellHouses = (key: string) => {
    let list = houses.get(key);
    if (!list) houses.set(key, (list = fetch(`cells/${key}.bld.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])));
    return list;
  };
  area.tile = async (kind, tx, ty) => {
    if (kind === 'roads') return (roadTiles.get(`${tx}_${ty}`) ?? []).map((r) => r.slice());
    // a building lies in the tile of its first corner; the tile may reach over up to four cells
    const b = area.tileBounds(tx, ty), west = lon + b.x0 / mlon, east = lon + b.x1 / mlon, north = lat - b.z0 / M_LAT, south = lat - b.z1 / M_LAT;
    const out: number[][] = [];
    for (let i = Math.floor(south / CLAT); i <= Math.floor(north / CLAT); i++)
      for (let j = Math.floor(west / CLON); j <= Math.floor(east / CLON); j++) {
        if (!have.has(`${i}_${j}`)) continue;
        for (const [h, ...p] of await cellHouses(`${i}_${j}`)) {
          const a = i * CLAT + p[0] / 1e6, o = j * CLON + p[1] / 1e6;
          if (o < west || o >= east || a < south || a >= north) continue;
          const house = [h];
          for (let k = 0; k < p.length; k += 2) house.push(Math.round(x(j * CLON + p[k + 1] / 1e6) * 10), Math.round(z(i * CLAT + p[k] / 1e6) * 10));
          out.push(house);
        }
      }
    return out;
  };
  return { area, network, roadNet };
}

/**
 * Road pieces every few metres with how far each point is raised: bridges climb from the ground at RAMP.
 * By tile: [width dm, class, x dm, z dm, raised dm, ...] each. And the same roads joined up, for the cars.
 */
function roads(area: Area, ways: CellData['roads'], local: (p: number[]) => number[], rails: number[][]) {
  const points: { x: number; z: number; up: number }[] = [], links: [number, number][][] = [], at = new Map<number, number>();
  const raised = new Set<number>(); // points that belong to a bridge
  const add = (px: number, pz: number, up: number) => {
    links.push([]);
    return points.push({ x: px, z: pz, up }) - 1;
  };
  const lines = ways.map((way) => {
    const p = local(way.p), line: number[] = [];
    way.n.forEach((id, i) => {
      let v = at.get(id);
      if (v === undefined) at.set(id, (v = add(p[i * 2], p[i * 2 + 1], way.u)));
      points[v].up = Math.min(points[v].up, way.u); // where a bridge meets the road it is on the ground
      if (line.length) {
        const u = points[line[line.length - 1]], px = p[i * 2], pz = p[i * 2 + 1], steps = Math.max(1, Math.ceil(Math.hypot(px - u.x, pz - u.z) / 8));
        for (let k = 1; k < steps; k++) line.push(add(u.x + ((px - u.x) * k) / steps, u.z + ((pz - u.z) * k) / steps, way.u));
      }
      line.push(v);
    });
    if (way.u) for (const v of line) raised.add(v);
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], d = Math.hypot(points[a].x - points[b].x, points[a].z - points[b].z);
      links[a].push([b, d]);
      links[b].push([a, d]);
    }
    return { width: way.w, rank: way.r, oneway: way.o ?? 0, line };
  });
  const queue = new Queue();
  points.forEach((p, v) => queue.push(p.up, v));
  while (queue.size) {
    const [h, v] = queue.pop();
    if (h > points[v].up) continue;
    for (const [u, d] of links[v])
      if (h + RAMP * d < points[u].up) queue.push((points[u].up = h + RAMP * d), u);
  }
  // a bridge over track must clear the trains, however short it is; the road climbs to it from both sides
  const beside = new Grid();
  rails.forEach((p, i) => beside.add(p, i));
  const need = new Map<number, number>();
  for (const { line } of lines)
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1], b = line[k];
      if (!raised.has(a) || !raised.has(b)) continue;
      const piece = [points[a].x, points[a].z, points[b].x, points[b].z], length = Math.hypot(piece[2] - piece[0], piece[3] - piece[1]) || 1;
      for (const i of beside.near(piece))
        for (const [s] of crossings(piece, rails[i])) {
          const t = s / length;
          const top = area.height(piece[0] + (piece[2] - piece[0]) * t, piece[1] + (piece[3] - piece[1]) * t) + OVER_RAIL;
          for (const v of [a, b]) need.set(v, Math.max(need.get(v) ?? -1e9, top));
        }
    }
  for (const [v, h] of need) queue.push(-h, v);
  while (queue.size) {
    const [key, v] = queue.pop(), h = -key;
    if (h < need.get(v)!) continue;
    for (const [u, d] of links[v]) {
      const low = h - RAMP * d;
      if (low > (need.get(u) ?? area.height(points[u].x, points[u].z) + points[u].up)) {
        need.set(u, low);
        queue.push(-low, u);
      }
    }
  }
  for (const [v, h] of need) points[v].up = Math.max(points[v].up, h - area.height(points[v].x, points[v].z));

  const tiles = new Map<string, number[][]>();
  const put = (tile: string, width: number, rank: number, run: number[]) => {
    const list = tiles.get(tile);
    const piece = [Math.round(width * 10), rank, ...run];
    if (list) list.push(piece);
    else tiles.set(tile, [piece]);
  };
  for (const { width, rank, line } of lines) {
    let run: number[] = [], here: string | null = null;
    for (const v of line) {
      const p = points[v], tile = area.tileAt(p.x, p.z).join('_');
      run.push(Math.round(p.x * 10), Math.round(p.z * 10), Math.round(p.up * 10));
      if (here !== null && tile !== here) {
        // the piece that crosses over ends the run in the old tile
        put(here, width, rank, run);
        run = run.slice(-3);
      }
      here = tile;
    }
    if (run.length > 3 && here !== null) put(here, width, rank, run);
  }
  const net: RoadNet = { x: points.map((p) => p.x), z: points.map((p) => p.z), up: points.map((p) => p.up), next: points.map(() => []) };
  for (const { width, rank, oneway, line } of lines)
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1], b = line[k];
      if (a === b) continue;
      if (oneway >= 0) net.next[a].push({ to: b, width, rank, oneway: !!oneway });
      if (oneway <= 0) net.next[b].push({ to: a, width, rank, oneway: !!oneway });
    }
  return { tiles, net };
}
