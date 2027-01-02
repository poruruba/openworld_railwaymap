/**
 * The railway as a graph: every edge is sampled every few metres and given heights (with ramps no steeper than
 * GRADE between the ground, the viaducts and the tunnels), and trains walk from edge to edge.
 */
import type { Area, Network } from './area';
import { toLocal, type RailEdit } from './edits';
import { round } from './round';

export const STEP = 5;
const GRADE = 0.033;
const LONG_GRADE = 0.02; // the Shinkansen climbs more gently
// and a mountain railway far more steeply: held to the others' grade it would stand high above the valley it climbs
const MOUNTAIN_GRADE = 0.12;
/** The names of the mountain railways: add others here. */
export const MOUNTAIN = /登山|箱根鉄道|ケーブル/;
const STOREY = 7; // a viaduct above the ground
// The map's layers say what is above what, not how high: the crossings keep the order, so each further layer adds little.
const HIGHER = 2.5;
const CLEAR = 11.2; // the most a road or water underneath can ask for: one deck and the room over it
const DEPTH = 9; // and of tunnel below it
const MOUTH = 200; // metres out from a tunnel mouth within which the lowest ground is taken for its height
const APART = 6.5; // between the rails of two tracks crossing
const LONG = 150; // a bridge this long (in one run) carries a viaduct; a shorter one only spans what it must
const SHORT = 60; // a tunnel shorter than this is only something laid over the track
// So is a longer one, up to this, if it is only one layer down and no other railway runs over it: a station
// or a road built across the line, not a line that dives.
const COVERED = 600;
const [BRIDGE, TUNNEL, EMBANKMENT, CUTTING, IS_VIADUCT, TRAM, STREET, LIGHT] = [1, 2, 4, 8, 16, 32, 64, 128];

/** How far a platform reaches each way from a calling point: room for the six cars trains have. */
export const PLATFORM_HALF = 61;
const SHINKANSEN_HALF = 201; // sixteen cars of 25 m
const MOUNTAIN_HALF = 14; // two cars of 12.5 m
export const platformHalf = (e: Edge) => (e.tram ? (e.light ? 13 : 6.5) : e.shinkansen ? SHINKANSEN_HALF : MOUNTAIN.test(e.name) ? MOUNTAIN_HALF : PLATFORM_HALF);
export interface Edge {
  id: number;
  /** On a bridge or a viaduct, as the map has it. */
  bridge: boolean;
  a: number;
  b: number;
  level: number;
  main: boolean;
  tram: boolean;
  /** Light rail: run as a tramway is, with two cars. */
  light: boolean;
  /** Standard gauge, long platforms and its own trains. */
  shinkansen: boolean;
  /** Laid in the road: no ballast, rails level with the surface. */
  street: boolean;
  name: string;
  /** x, y, z of each sample; y is the rail head. */
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  /** Distance along to each sample. */
  s: Float32Array;
  length: number;
  stops: { s: number; name: string }[];
  /**
   * The platforms along this edge, by the place of their middle measured along it: that may be before its start or past
   * its end, where the platform of a calling point on a neighbouring edge carries on over this one.
   */
  bays: { s: number; name: string }[];
}

/** A place on the track, facing one way: `s` metres from node a, moving towards b when dir is 1. */
/** `back`: the edge a train came in by before it turned back at a switchback, not to be taken again. */
/** `via`: edges to keep to where the track forks, the route a train has been given. */
export interface Spot { edge: Edge; s: number; dir: 1 | -1; back?: number; via?: Set<number> }
export interface Point { x: number; y: number; z: number }

export class Track {
  readonly edges: Edge[] = [];
  private at: number[][] = []; // edges at each node
  /** Where to turn off the running line for a station whose platforms are beside it: by edge and direction. */
  private loops = new Map<string, Spot>();

  constructor(net: Network, area: Area, edits: RailEdit[] = []) {
    const lines = round(net.edges);
    for (const [i, e] of net.edges.entries()) {
      const p = lines[i], run = [0];
      for (let k = 2; k < p.length; k += 2) run.push(run[run.length - 1] + Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]));
      const length = run[run.length - 1], n = Math.max(2, Math.ceil(length / STEP) + 1);
      const x = new Float32Array(n), y = new Float32Array(n), z = new Float32Array(n), s = new Float32Array(n);
      for (let k = 0, j = 0; k < n; k++) {
        const d = (length * k) / (n - 1);
        while (j < run.length - 2 && run[j + 1] < d) j++;
        const t = (d - run[j]) / (run[j + 1] - run[j] || 1);
        s[k] = d;
        x[k] = p[j * 2] + (p[j * 2 + 2] - p[j * 2]) * t;
        z[k] = p[j * 2 + 1] + (p[j * 2 + 3] - p[j * 2 + 1]) * t;
      }
      const edge = { id: i, bridge: !!(e.f & (BRIDGE | IS_VIADUCT)), a: e.a, b: e.b, level: e.l, main: e.k === 1, tram: !!(e.f & TRAM) || (!!(e.f & LIGHT) && !MOUNTAIN.test(e.n)), light: !!(e.f & LIGHT), street: !!(e.f & STREET), shinkansen: e.n.includes('新幹線'), name: e.n, x, y, z, s, length, stops: [], bays: [] };
      this.edges.push(edge);
      (this.at[e.a] ??= []).push(i);
      (this.at[e.b] ??= []).push(i);
    }
    this.ease();
    this.stations(net);
    this.turnIns();
    this.stubs();
    this.platforms();
    this.spread();
    this.heights(area, net, edits);
  }

  /**
   * The map's points wander a little either side of the true line, which shows at speed. Each sample of a Shinkansen
   * line is drawn towards the middle of its neighbours, over and over. Points and ends of the line stay put.
   */
  private ease() {
    const lines = this.edges.filter((e) => e.shinkansen);
    // one point for each node and each inner sample
    const x: number[] = [], z: number[] = [], beside: number[][] = [], at = new Map<number, number>();
    const add = (px: number, pz: number) => (beside.push([]), z.push(pz), x.push(px) - 1);
    const ids = lines.map((e) => {
      const node = (n: number, k: number) => at.get(n) ?? (at.set(n, add(e.x[k], e.z[k])), x.length - 1);
      return Array.from(e.x, (_v, k) => (k === 0 ? node(e.a, k) : k === e.x.length - 1 ? node(e.b, k) : add(e.x[k], e.z[k])));
    });
    for (const id of ids)
      for (let k = 1; k < id.length; k++) beside[id[k - 1]].push(id[k]), beside[id[k]].push(id[k - 1]);
    // all at once, a little each round: how far this many rounds reach is what limits how far the line moves (under a
    // metre on a curve of 500 m radius)
    let px = Float64Array.from(x), pz = Float64Array.from(z), nx = px.slice(), nz = pz.slice();
    for (let round = 0; round < 60; round++) {
      for (let v = 0; v < x.length; v++) {
        if (beside[v].length !== 2) continue;
        const [a, b] = beside[v];
        nx[v] = px[v] / 2 + (px[a] + px[b]) / 4;
        nz[v] = pz[v] / 2 + (pz[a] + pz[b]) / 4;
      }
      [px, nx] = [nx, px];
      [pz, nz] = [nz, pz];
    }
    lines.forEach((e, i) => {
      for (let k = 0; k < e.x.length; k++) {
        (e.x[k] = px[ids[i][k]]), (e.z[k] = pz[ids[i][k]]);
        if (k) e.s[k] = e.s[k - 1] + Math.hypot(e.x[k] - e.x[k - 1], e.z[k] - e.z[k - 1]);
      }
      e.length = e.s[e.s.length - 1];
    });
  }

  /**
   * Heights are solved for, not guessed piece by piece. Every sample has a height it would like (the ground, or so
   * many storeys up or down) and bounds it has to keep: clear of what it passes over, under what it tunnels below.
   * The bounds are carried along the track at the steepest grade, and the liked heights are smoothed between them.
   */
  private heights(area: Area, net: Network, edits: RailEdit[]) {
    // one value for each node and each inner sample, linked along the track
    const id: Int32Array[] = [];
    let count = 0;
    const nodeId = new Map<number, number>();
    const node = (n: number) => nodeId.get(n) ?? (nodeId.set(n, count), count++);
    for (const e of this.edges) {
      const ids = new Int32Array(e.x.length);
      ids[0] = node(e.a);
      for (let k = 1; k < ids.length - 1; k++) ids[k] = count++;
      ids[ids.length - 1] = node(e.b);
      id.push(ids);
    }
    const from: number[] = [], to: number[] = [], len: number[] = [], grade: number[] = [];
    this.edges.forEach((e, i) => {
      for (let k = 1; k < e.x.length; k++) from.push(id[i][k - 1]), to.push(id[i][k]), len.push(e.s[k] - e.s[k - 1]), grade.push(e.shinkansen ? LONG_GRADE : e.tram || MOUNTAIN.test(e.name) ? MOUNTAIN_GRADE : GRADE);
    });

    // how long the bridge or tunnel is that each piece of one is part of
    const flags = (i: number) => net.edges[i].f;
    const runs = (flag: number) => {
      const length = new Float32Array(this.edges.length);
      for (let i = 0; i < this.edges.length; i++) {
        if (!(flags(i) & flag) || length[i]) continue;
        const run = [i];
        let total = 0;
        length[i] = 1;
        for (let q = 0; q < run.length; q++) {
          const e = this.edges[run[q]];
          total += e.length;
          for (const n of [e.a, e.b])
            for (const j of this.at[n])
              if (flags(j) & flag && !length[j] && (flag === TUNNEL || this.edges[j].level === e.level)) (length[j] = 1), run.push(j);
        }
        for (const j of run) length[j] = total;
      }
      return length;
    };
    const bridgeRun = runs(BRIDGE), tunnelRun = runs(TUNNEL);
    // the tunnels that do go under: two layers or more down, or with other track above, anywhere along the run
    const under = new Set(net.over.map((o) => o[2])), dives = new Set<number>();
    const queue = this.edges.map((_e, i) => i).filter((i) => flags(i) & TUNNEL && (this.edges[i].level < -1 || under.has(i)));
    for (const i of queue) dives.add(i);
    for (const i of queue)
      for (const n of [this.edges[i].a, this.edges[i].b])
        for (const j of this.at[n]) if (flags(j) & TUNNEL && !dives.has(j)) dives.add(j), queue.push(j);

    // A tunnel through a hill is wanted on the straight line from mouth to mouth, not at a depth under the hill: that
    // would set it high up inside the mountain, and drag the track outside up with it. A mouth is taken to be at the
    // lowest ground along the track within MOUTH metres outside it, as the survey there is often up the hillside
    const through = new Map<number, (s: number) => number>(), done = new Set<number>();
    for (let first = 0; first < this.edges.length; first++) {
      if (!(flags(first) & TUNNEL) || dives.has(first) || done.has(first)) continue;
      const run = [first], mouths = new Set<number>();
      done.add(first);
      for (let q = 0; q < run.length; q++)
        for (const n of [this.edges[run[q]].a, this.edges[run[q]].b])
          for (const j of this.at[n]) {
            if (!(flags(j) & TUNNEL)) mouths.add(n);
            else if (!done.has(j)) done.add(j), run.push(j);
          }
      if (mouths.size < 2) continue; // it goes on out of the map
      const ways = [...mouths].map((mouth) => {
        let low = 1e9;
        const out: [number, number, number][] = [[mouth, 0, -1]];
        for (let q = 0; q < out.length; q++) {
          const [n, gone, came] = out[q];
          for (const j of this.at[n]) {
            if (j === came || flags(j) & (TUNNEL | BRIDGE)) continue;
            const e = this.edges[j], forth = e.a === n;
            for (let k = 0; k < e.x.length; k++)
              if (gone + (forth ? e.s[k] : e.length - e.s[k]) <= MOUTH) low = Math.min(low, area.height(e.x[k], e.z[k]));
            if (gone + e.length < MOUTH) out.push([forth ? e.b : e.a, gone + e.length, j]);
          }
        }
        // how far each junction of the tunnel is from this mouth
        const far = new Map<number, number>([[mouth, 0]]);
        for (let changed = true; changed; ) {
          changed = false;
          for (const j of run) {
            const e = this.edges[j];
            for (const [u, v] of [[e.a, e.b], [e.b, e.a]])
              if (far.has(u) && far.get(u)! + e.length < (far.get(v) ?? 1e9) - 0.01) far.set(v, far.get(u)! + e.length), (changed = true);
          }
        }
        return { far, height: low < 1e9 ? low : area.height(this.edges[first].x[0], this.edges[first].z[0]) };
      });
      for (const j of run) {
        const e = this.edges[j];
        through.set(j, (s) => {
          let sum = 0, weights = 0;
          for (const { far, height } of ways) {
            const w = 1 / Math.max(1, Math.min(far.get(e.a)! + s, far.get(e.b)! + e.length - s));
            (sum += height * w), (weights += w);
          }
          return sum / weights;
        });
      }
    }

    const ground = new Float32Array(count), like = new Float32Array(count), pull = new Float32Array(count);
    const lo = new Float32Array(count).fill(-1e9), hi = new Float32Array(count).fill(1e9);
    const seen = new Uint8Array(count);
    this.edges.forEach((e, i) => {
      const f = flags(i), viaduct = f & IS_VIADUCT || (f & BRIDGE && bridgeRun[i] >= LONG) || (f & EMBANKMENT && e.level > 0);
      // below the others but not mapped as a tunnel: open to the sky, in a cutting
      const covered = f & TUNNEL && (tunnelRun[i] < SHORT || (tunnelRun[i] < COVERED && !dives.has(i))), tunnel = f & TUNNEL && !covered, sunk = !(f & TUNNEL) && e.level < 0;
      for (let k = 0; k < e.x.length; k++) {
        const v = id[i][k];
        // on a bank the survey is read at its crest, in a cutting at its floor: the mapped line is often a little off
        let g = area.height(e.x[k], e.z[k]);
        if (f & (EMBANKMENT | CUTTING) || sunk) {
          const a = Math.max(0, k - 1), b = Math.min(e.x.length - 1, k + 1), d = Math.hypot(e.x[b] - e.x[a], e.z[b] - e.z[a]) || 1;
          for (const off of [-10, -5, 5, 10]) {
            const h = area.height(e.x[k] + ((e.z[b] - e.z[a]) / d) * off, e.z[k] - ((e.x[b] - e.x[a]) / d) * off);
            g = f & EMBANKMENT ? Math.max(g, h) : Math.min(g, h);
          }
        }
        let want = g, weight = 0.06;
        const line = tunnel ? through.get(i) : undefined;
        if (tunnel) (want = line ? Math.min(line(e.s[k]), g - DEPTH) : g - DEPTH - 3 * Math.max(0, -e.level - 1)), (weight = 0.1), (hi[v] = Math.min(hi[v], g - DEPTH + 1));
        else if (covered) weight = 0; // holds the line of what is on both sides of it
        else if (sunk) weight = 0.1; // the survey already has the floor of the cutting
        else if (viaduct) (want = g + STOREY + HIGHER * Math.min(2, Math.max(0, e.level - 1))), (weight = 0.1);
        else if (f & BRIDGE) weight = 0; // a short bridge holds the line of what is on both sides of it
        else if (f & TRAM) weight = 0.3; // trams follow the lie of the land more closely
        // where pieces meet, the one on the ground has the say
        if (e.shinkansen) weight *= 0.4; // it does not follow the lie of the land so closely
        if (!seen[v] || e.level === 0) (ground[v] = g), (like[v] = want), (pull[v] = weight), (seen[v] = 1);
      }
      for (const [s, h] of net.edges[i].lo ?? []) {
        // a span of the deck each side of what is crossed
        for (let k = 0; k < e.x.length; k++)
          if (Math.abs(e.s[k] - s) < 8) lo[id[i][k]] = Math.max(lo[id[i][k]], area.height(e.x[k], e.z[k]) + Math.min(h, CLEAR));
      }
    });

    // what was set by hand stands, whatever the map and the crossings say
    const forced = new Uint8Array(count);
    // Set to the ground, it is also a ceiling: the track beside it ramps down to it, instead of holding it up
    const cap = new Float32Array(count).fill(1e9);
    for (const edit of edits) {
      const taken = this.stretch(area, edit);
      const heights = edit.kind === 'ground' ? taken.map(([e, k]) => area.height(e.x[k], e.z[k])) : [];
      for (const [e, k] of taken) {
        const v = id[e.id][k], g = area.height(e.x[k], e.z[k]);
        // the highest ground close by, so that the track does not dive into a stream or a road cut on the way
        cap[v] = edit.kind !== 'ground' ? 1e9 : 1 + taken.reduce((top, [o, j], n) => (Math.hypot(o.x[j] - e.x[k], o.z[j] - e.z[k]) < 40 ? Math.max(top, heights[n]) : top), g);
        like[v] = edit.kind === 'ground' ? g : edit.kind === 'viaduct' ? g + (edit.height ?? STOREY) : g - DEPTH;
        pull[v] = 0.6;
        lo[v] = -1e9;
        hi[v] = cap[v];
        forced[v] = 1;
      }
    }

    const spread = (limit: Float32Array, sign: 1 | -1) => {
      for (let changed = true, round = 0; changed && round < 300; round++) {
        changed = false;
        const pass = (a: number, b: number, d: number, steep: number) => {
          const v = limit[a] + sign * steep * d;
          if (sign > 0 ? v < limit[b] - 0.01 : v > limit[b] + 0.01) (limit[b] = v), (changed = true);
        };
        for (let k = 0; k < from.length; k++) pass(from[k], to[k], len[k], grade[k]);
        for (let k = from.length - 1; k >= 0; k--) pass(to[k], from[k], len[k], grade[k]);
      }
      return limit;
    };

    // platforms are level: the samples each side of a calling point share their height
    const platforms: number[][] = [];
    this.edges.forEach((e, i) => {
      for (const q of e.bays) platforms.push(Array.from(id[i]).filter((_v, k) => Math.abs(e.s[k] - q.s) < (e.tram ? 15 : e.shinkansen ? 230 : MOUNTAIN.test(e.name) ? 40 : 100)));
    });
    const sample = (i: number, s: number) => id[i][Math.round((Math.max(0, Math.min(this.edges[i].length, s)) / this.edges[i].length) * (id[i].length - 1))];

    // the tracks of one line at a station: the calling points of one name, on one layer, side by side
    const halts = new Map<string, { i: number; s: number; x: number; z: number }[][]>();
    this.edges.forEach((e, i) => {
      if (flags(i) & TUNNEL) return;
      for (const q of e.stops) {
        const p = this.point(e, q.s, { x: 0, y: 0, z: 0 }), here = { i, s: q.s, x: p.x, z: p.z }, key = `${q.name}|${MOUNTAIN.test(e.name) ? '' : e.name}|${e.level}`;
        const groups = halts.get(key) ?? halts.set(key, []).get(key)!;
        const group = groups.find((g) => g.some((o) => Math.hypot(o.x - here.x, o.z - here.z) < 40));
        if (group) group.push(here);
        else groups.push([here]);
      }
    });

    // On a mountain railway the tracks of a station meet half way instead, as one long platform does: they are at
    // different heights on the slope, and raising the lower ones to the highest, pass after pass, lifts the whole
    // station off the ground.
    for (const [key, groups] of halts) {
      if (key.split('|')[1]) continue;
      for (const group of groups)
        platforms.push(group.flatMap((q) => Array.from(id[q.i]).filter((_v, k) => Math.abs(this.edges[q.i].s[k] - q.s) < 40)));
      halts.delete(key);
    }

    // How strongly each link holds its two ends together: by distance, or an equal step of height from sample to sample
    // shows as a kink where the map has two points close together
    const tie = len.map((d) => 5 / Math.max(0.5, d));
    let y = like.slice(), next = new Float32Array(count);
    const weight = new Float32Array(count);
    for (let pass = 0; pass < 3; pass++) {
      const floor = spread(lo.slice(), -1), ceil = spread(hi.slice(), 1);
      const clamp = (v: number, h: number) => (forced[v] ? Math.min(cap[v], h) : floor[v] > ceil[v] ? (floor[v] + ceil[v]) / 2 : Math.max(floor[v], Math.min(ceil[v], h)));
      for (let round = 0, rounds = pass ? 200 : 340; round < rounds; round++) {
        // towards the end the liked heights let go, and what is left is rounding the track off
        const settling = round >= rounds - 60;
        for (let v = 0; v < count; v++) (next[v] = settling ? y[v] : like[v] * pull[v]), (weight[v] = settling ? 1 : pull[v]);
        for (let k = 0; k < from.length; k++) {
          next[from[k]] += y[to[k]] * tie[k], (weight[from[k]] += tie[k]);
          next[to[k]] += y[from[k]] * tie[k], (weight[to[k]] += tie[k]);
        }
        for (let v = 0; v < count; v++) next[v] = clamp(v, next[v] / (weight[v] || 1));
        [y, next] = [next, y];
        if (round % 20 === 19 && !settling)
          for (const p of platforms) {
            let mean = 0;
            for (const v of p) mean += y[v] / p.length;
            for (const v of p) y[v] = clamp(v, mean);
          }
        if (round === rounds - 60) {
          // nowhere steeper than GRADE: the gentlest track that is nowhere higher. A railway cuts through a rise in the
          // ground rather than climbs over it, and one high point must not float the line for a kilometre round
          const below = spread(y.slice(), 1);
          for (let v = 0; v < count; v++) y[v] = clamp(v, below[v]);
        }
      }
      // two tracks crossing: where they are still too close, the upper goes up, or the lower down if it is in a tunnel
      for (const [a, sa, b, sb] of net.over) {
        const u = sample(a, sa), d = sample(b, sb);
        if (y[u] - y[d] >= APART - 0.3) continue;
        if (this.edges[b].level < 0) hi[d] = Math.min(hi[d], y[u] - APART);
        else lo[u] = Math.max(lo[u], y[d] + APART);
      }
      // and the tracks side by side at a station stand level: the lower ones come up to the highest
      for (const group of [...halts.values()].flat()) {
        const at = group.map((q) => y[sample(q.i, q.s)]), top = Math.max(...at), step = top - Math.min(...at);
        if (step < 0.3 || step > 5.5) continue; // more than that is one floor above another
        for (const q of group)
          for (let k = 0; k < id[q.i].length; k++) if (Math.abs(this.edges[q.i].s[k] - q.s) < platformHalf(this.edges[q.i])) lo[id[q.i][k]] = Math.max(lo[id[q.i][k]], top);
      }
    }
    // and the Shinkansen's humps and dips are drawn out further, within the same bounds; its platforms stay level
    const floor = spread(lo.slice(), -1), ceil = spread(hi.slice(), 1), level = new Set(platforms.flat());
    const near = new Map<number, number[]>();
    for (let k = 0; k < from.length; k++)
      if (grade[k] === LONG_GRADE) {
        (near.get(from[k]) ?? near.set(from[k], []).get(from[k])!).push(to[k]);
        (near.get(to[k]) ?? near.set(to[k], []).get(to[k])!).push(from[k]);
      }
    for (let round = 0; round < 600; round++)
      for (const [v, n] of near) {
        if (n.length !== 2 || forced[v] || level.has(v) || floor[v] > ceil[v]) continue;
        y[v] = Math.max(floor[v], Math.min(ceil[v], (y[n[0]] + y[n[1]]) / 2));
      }
    // The rails stand on their bed, but where they run in a street lie just clear of the road's surface: from one to the other they ease, over
    // some thirty metres, as a step at every change shakes the track
    const lift = new Float32Array(count).fill(0.35);
    this.edges.forEach((e, i) => e.street && id[i].forEach((v) => (lift[v] = 0.25)));
    for (let changed = true; changed; ) {
      changed = false;
      for (let k = 0; k < from.length; k++)
        for (const [u, v] of [[from[k], to[k]], [to[k], from[k]]])
          if (lift[u] + 0.01 * len[k] < lift[v] - 0.001) (lift[v] = lift[u] + 0.01 * len[k]), (changed = true);
    }
    this.edges.forEach((e, i) => {
      for (let k = 0; k < e.x.length; k++) e.y[k] = y[id[i][k]] + lift[id[i][k]];
    });
  }

  /** The sample of this line nearest a place, within `reach` metres. */
  nearest(x: number, z: number, reach: number, like?: { name: string; level: number }): { edge: Edge; k: number; d: number } | null {
    let best: { edge: Edge; k: number; d: number } | null = null, score = Infinity;
    for (const e of this.edges)
      for (let k = 0; k < e.x.length; k++) {
        const d = Math.hypot(e.x[k] - x, e.z[k] - z);
        if (d > reach) continue;
        // among lines lying over one another, the one that was meant
        const s = d + (like && (e.name !== like.name || e.level !== like.level) ? 3 : 0);
        if (s < score) (score = s), (best = { edge: e, k, d });
      }
    return best;
  }

  /**
   * The stretch of line about sample k that is set as one: each way as far as a cut, a set of points or the end of the
   * line, and no further than `reach`. Given by its middle and its length, as a rail edit holds it.
   */
  section(edge: Edge, k: number, cuts: [number, number][], reach = 1500) {
    const way = (dir: 1 | -1) => {
      const out: { x: number; z: number; edge: Edge; gone: number }[] = [];
      for (let e = edge, i = k, d = dir, gone = 0; gone < reach; ) {
        if (e.x[i + d] === undefined) {
          const node = d === 1 ? e.b : e.a, next = this.at[node].find((j) => this.edges[j] !== e);
          if (this.at[node].length !== 2 || next === undefined) break;
          e = this.edges[next];
          (d = e.a === node ? 1 : -1), (i = d === 1 ? 0 : e.x.length - 1);
          continue;
        }
        const ax = e.x[i], az = e.z[i], bx = e.x[i + d] - ax, bz = e.z[i + d] - az, len = Math.hypot(bx, bz) || 1;
        i += d;
        gone += len;
        out.push({ x: e.x[i], z: e.z[i], edge: e, gone });
        // a cut reaches across the tracks running side by side
        const stop = cuts.some(([cx, cz]) => {
          const t = ((cx - ax) * bx + (cz - az) * bz) / (len * len);
          return t > 0.01 && t <= 1.01 && Math.abs((cz - az) * bx - (cx - ax) * bz) / len < 20;
        });
        if (stop || (e === edge && i === k)) break;
      }
      return out;
    };
    const back = way(-1).reverse(), ahead = way(1), before = back.length ? back[0].gone : 0, after = ahead.length ? ahead[ahead.length - 1].gone : 0;
    const all = [
      ...back.map((p) => ({ ...p, gone: before - p.gone })),
      { x: edge.x[k], z: edge.z[k], edge, gone: before },
      ...ahead.map((p) => ({ ...p, gone: before + p.gone })),
    ];
    const half = (before + after) / 2, mid = all.reduce((a, b) => (Math.abs(b.gone - half) < Math.abs(a.gone - half) ? b : a));
    return { x: mid.x, z: mid.z, edge: mid.edge, length: Math.ceil(2 * Math.max(mid.gone, before + after - mid.gone)) };
  }

  /** The samples a rail edit covers. */
  stretch(area: Area, edit: RailEdit): [Edge, number][] {
    const [x, z] = toLocal(area, edit.at), from = this.nearest(x, z, 8, edit);
    if (!from) return [];
    const found = new Map<Edge, Set<number>>();
    const take = (e: Edge, k: number) => (found.get(e) ?? found.set(e, new Set()).get(e)!).add(k);
    const best = new Map<string, number>();
    // walk both ways from the place, on through the points as far as the length reaches
    const walk = (edge: Edge, s: number, dir: 1 | -1, left: number) => {
      const key = `${edge.id},${dir}`;
      if ((best.get(key) ?? -1) >= left) return;
      best.set(key, left);
      for (let k = 0; k < edge.x.length; k++) {
        const d = (edge.s[k] - s) * dir;
        if (d >= -0.1 && d <= left) take(edge, k);
      }
      const rest = left - (dir === 1 ? edge.length - s : s);
      if (rest > 0) for (const next of this.branches({ edge, s, dir })) walk(next.spot.edge, next.spot.s, next.spot.dir, rest);
    };
    const s = from.edge.s[from.k];
    walk(from.edge, s, 1, edit.length / 2);
    walk(from.edge, s, -1, edit.length / 2);
    if (edit.wide) {
      // and whatever runs alongside what has been taken
      const along: [number, number, number, number][] = [];
      for (const [e, ks] of found)
        for (const k of ks) {
          const a = Math.max(0, k - 1), b = Math.min(e.x.length - 1, k + 1), d = Math.hypot(e.x[b] - e.x[a], e.z[b] - e.z[a]) || 1;
          along.push([e.x[k], e.z[k], (e.x[b] - e.x[a]) / d, (e.z[b] - e.z[a]) / d]);
        }
      const box = along.reduce((r, [px, pz]) => [Math.min(r[0], px), Math.min(r[1], pz), Math.max(r[2], px), Math.max(r[3], pz)], [1e9, 1e9, -1e9, -1e9]);
      for (const e of this.edges)
        for (let k = 0; k < e.x.length; k++) {
          if (e.x[k] < box[0] - 20 || e.x[k] > box[2] + 20 || e.z[k] < box[1] - 20 || e.z[k] > box[3] + 20) continue;
          if (along.some(([px, pz, dx, dz]) => Math.abs((e.x[k] - px) * dx + (e.z[k] - pz) * dz) < 3 && Math.abs((e.z[k] - pz) * dx - (e.x[k] - px) * dz) < 20)) take(e, k);
        }
    }
    return [...found].flatMap(([e, ks]) => [...ks].map((k): [Edge, number] => [e, k]));
  }

  /**
   * Stations get a calling point on each running track that passes them. A stop position mapped on a side track, as at
   * a station where expresses pass, is kept there.
   */
  private stations(net: Network) {
    const grid = new Map<string, [Edge, number][]>(), key = (x: number, z: number) => `${Math.floor(x / 50)},${Math.floor(z / 50)}`;
    for (const e of this.edges)
      for (let k = 0; k < e.x.length; k++) {
        const c = key(e.x[k], e.z[k]);
        (grid.get(c) ?? grid.set(c, []).get(c)!).push([e, k]);
      }
    for (const st of net.stations) {
      // the stop positions mapped on the track, or failing those the station's own point
      const exact = st.p.some((p) => p[2]);
      for (const [x, z] of st.p.filter((p) => !!p[2] === exact)) {
        const reach = exact ? 3 : 45, best = new Map<Edge, [number, number]>(), side = new Map<Edge, [number, number]>();
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++)
            for (const [e, k] of grid.get(key(x + i * 50, z + j * 50)) ?? []) {
              const d = Math.hypot(e.x[k] - x, e.z[k] - z);
              if ((e.shinkansen || (e.tram && !e.light)) && !exact) continue; // a tram stop is mapped on its track: a point beside it is something else's
              const to = e.main ? best : side;
              if (d < reach && d < (to.get(e)?.[0] ?? Infinity)) to.set(e, [d, e.s[k]]);
            }
        for (const [e, [, s]] of best.size || !exact ? best : side) if (!e.stops.some((q) => q.name === st.n)) e.stops.push({ s, name: st.n });
      }
      if (exact) this.longPlatforms(st);
    }
  }

  /**
   * Some Shinkansen stations have no stop position mapped, only their own point (the lines beside them have theirs).
   * The platforms are then on the loops off the running line, which tells such a station from one the Shinkansen only
   * runs past: give those loops the calling point.
   */
  private longPlatforms(st: Network['stations'][number]) {
    if (this.edges.some((e) => e.shinkansen && e.stops.some((q) => q.name === st.n))) return;
    for (const [x, z, calling] of st.p) {
      if (calling) continue;
      for (const e of this.edges) {
        if (!e.shinkansen || e.main || e.stops.some((q) => q.name === st.n)) continue;
        let near = 15, at = -1;
        for (let k = 0; k < e.x.length; k++) {
          const d = Math.hypot(e.x[k] - x, e.z[k] - z);
          if (d < near) (near = d), (at = e.s[k]);
        }
        if (at >= 0) e.stops.push({ s: at, name: st.n });
      }
    }
  }

  /**
   * Where expresses pass, a station may have its platforms only on loops off the running line. Trains here call at
   * every station: note the way round each such loop, so that they take it unless told otherwise.
   */
  private turnIns() {
    const REACH = 800;
    /** The shortest way from a spot on a side track on to a running line: the side pieces passed, then the line. */
    const out = (start: Spot): Spot[] | null => {
      const open = [{ way: [start], gone: start.dir === 1 ? start.edge.length - start.s : start.s }], seen = new Set<Edge>([start.edge]);
      while (open.length) {
        open.sort((a, b) => a.gone - b.gone);
        const { way, gone } = open.shift()!;
        const all = this.branches(way[way.length - 1]), line = all.find((c) => c.spot.edge.main);
        if (line) return [...way, line.spot];
        for (const { spot } of all) {
          if (seen.has(spot.edge) || gone > REACH) continue;
          seen.add(spot.edge);
          open.push({ way: [...way, spot], gone: gone + spot.edge.length });
        }
      }
      return null;
    };
    /** The same piece run the other way, from where it is come on to. */
    const turned = (x: Spot): Spot => ({ edge: x.edge, s: x.dir === 1 ? x.edge.length : 0, dir: x.dir === 1 ? -1 : 1 });
    const ways: Spot[][] = [];
    for (const e of this.edges) {
      if (e.main) continue;
      for (const q of e.stops)
        for (const dir of [1, -1] as const) {
          // coming in travelling `dir`: the way back to the points behind, and the way on to where the loop comes back
          const behind = out({ edge: e, s: q.s, dir: dir === 1 ? -1 : 1 }), ahead = out({ edge: e, s: q.s, dir });
          if (!behind || !ahead) continue;
          const way = [...behind.reverse().map(turned), ...ahead.slice(1)];
          // nothing to turn off for if the line itself has a calling point of this station
          const along: Spot = { ...way[0] };
          let served = false;
          for (let gone = 0; gone < REACH && !served && this.advance(along, 10); gone += 10)
            served = along.edge.main && along.edge.stops.some((o) => o.name === q.name);
          if (!served) ways.push(way);
        }
    }
    for (const way of ways)
      for (let i = 0; i + 1 < way.length; i++) {
        const key = `${way[i].edge.id}:${way[i].dir}`, next = way[i + 1];
        if (!this.loops.has(key)) this.loops.set(key, { edge: next.edge, s: next.dir === 1 ? 0 : next.edge.length, dir: next.dir });
      }
  }

  /**
   * On a mountain railway the straight way may be a short dead end beside the running track, as at a terminus or a
   * passing loop. Where it runs out without calling anywhere and another way does not, take the other.
   */
  private stubs() {
    const REACH = 300;
    const fate = (start: Spot) => {
      const at = { ...start };
      for (let gone = 0, hops = 0; gone < REACH && hops < 50; hops++) {
        if (at.edge.stops.length) return 'calls';
        gone += at.edge.length;
        const next = this.choose(at);
        if (!next) return 'ends';
        Object.assign(at, next);
      }
      return 'goes on';
    };
    for (const edge of this.edges) {
      if (!MOUNTAIN.test(edge.name)) continue;
      for (const dir of [1, -1] as const) {
        const here: Spot = { edge, s: dir === 1 ? edge.length : 0, dir }, key = `${edge.id}:${dir}`;
        const all = this.branches(here);
        if (all.length < 2 || this.loops.has(key) || fate(this.choose(here)!) !== 'ends') continue;
        const other = all.find((c) => fate(c.spot) === 'calls') ?? all.find((c) => fate(c.spot) === 'goes on');
        if (other) this.loops.set(key, other.spot);
      }
    }
  }

  /**
   * A platform runs on each side of a calling point, however the track there is cut into pieces (the map often cuts it
   * right at the station): follow the track both ways and give the pieces reached their share of it.
   */
  private platforms() {
    for (const e of this.edges) for (const q of e.stops) e.bays.push({ s: q.s, name: q.name });
    for (const e of this.edges)
      for (const q of e.stops)
        for (const dir of [1, -1] as const) {
          const reach = platformHalf(e), spot: Spot = { edge: e, s: q.s, dir };
          for (let gone = 2; gone <= reach && this.advance(spot, 2); gone += 2) {
            if (!spot.edge.bays.some((b) => b.name === q.name)) spot.edge.bays.push({ s: spot.s - spot.dir * gone, name: q.name });
          }
        }
  }

  /**
   * The map may have the two tracks of a station closer than a train is wide, and trains standing side by side would
   * run through each other: draw such a pair apart, easing back to where the map has them towards the switches.
   */
  private spread() {
    const APART = 3.2, LEVEL = 20, FADE = 45; // metres: wanted between centres; held for this far from the mark, gone by this
    type Dot = { x: number; z: number; r: number; key: string };
    const at = (x: number, z: number) => `${x.toFixed(2)},${z.toFixed(2)}`;
    // the track each side of a calling point: its line every two metres, each dot with the sample nearest it
    const way = (edge: Edge, s: number) => {
      const sides = ([1, -1] as const).map((dir) => {
        const spot: Spot = { edge, s, dir }, dots: Dot[] = [];
        for (let r = 0; r <= FADE; r += 2) {
          const q = this.point(spot.edge, spot.s, { x: 0, y: 0, z: 0 }), e = spot.edge;
          const k = Math.round((spot.s / e.length) * (e.x.length - 1));
          dots.push({ x: q.x, z: q.z, r, key: at(e.x[k], e.z[k]) });
          if (!this.advance(spot, 2)) break;
        }
        return dots;
      });
      return [...sides[1].reverse(), ...sides[0].slice(1)];
    };
    /** The nearest place on a line to a point. */
    const nearest = (x: number, z: number, line: Dot[]) => {
      let best = { x: 0, z: 0, d: Infinity };
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1], dx = b.x - a.x, dz = b.z - a.z;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
        if (d < best.d) best = { x: px, z: pz, d };
      }
      return best;
    };
    const stations = new Map<string, { edge: Edge; s: number; p: Point }[]>();
    for (const edge of this.edges)
      for (const q of edge.stops) {
        const here = { edge, s: q.s, p: this.point(edge, q.s, { x: 0, y: 0, z: 0 }) };
        (stations.get(q.name) ?? stations.set(q.name, []).get(q.name)!).push(here);
      }
    // how far each sample is to move; the most asked of it, where a station has several marks along its tracks
    const moves = new Map<string, { x: number; z: number }>();
    for (const marks of stations.values())
      for (const a of marks)
        for (const b of marks) {
          if (a === b || Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) > 12) continue;
          const mine = way(a.edge, a.s), other = way(b.edge, b.s);
          const gaps = mine.filter((o) => o.r <= 16).map((o) => nearest(o.x, o.z, other).d);
          const gap = Math.min(...gaps);
          // one track, or far enough apart already
          if (!(gap > 1.2 && gap < 3.1)) continue;
          for (const o of mine) {
            const q = nearest(o.x, o.z, other);
            if (q.d < 0.05 || q.d > APART + 2) continue;
            const fade = Math.max(0, Math.min(1, (FADE - o.r) / (FADE - LEVEL))), join = Math.min(1, q.d / gap);
            const by = ((APART - gap) / 2) * fade * (join * join * (3 - 2 * join));
            const move = { x: ((o.x - q.x) / q.d) * by, z: ((o.z - q.z) / q.d) * by }, had = moves.get(o.key);
            if (!had || Math.hypot(move.x, move.z) > Math.hypot(had.x, had.z)) moves.set(o.key, move);
          }
        }
    for (const e of this.edges)
      for (let k = 0; k < e.x.length; k++) {
        const move = moves.get(at(e.x[k], e.z[k]));
        if (move) (e.x[k] += move.x), (e.z[k] += move.z);
      }
  }

  /** Position at `s` metres along an edge. */
  point(e: Edge, s: number, out: Point): Point {
    const f = Math.max(0, Math.min(1, s / e.length)) * (e.x.length - 1), i = Math.min(e.x.length - 2, Math.floor(f)), t = f - i;
    out.x = e.x[i] + (e.x[i + 1] - e.x[i]) * t;
    out.y = e.y[i] + (e.y[i + 1] - e.y[i]) * t;
    out.z = e.z[i] + (e.z[i + 1] - e.z[i]) * t;
    return out;
  }

  /** The unit heading (x, z) at an end of an edge, pointing out of the edge when `out`. */
  private heading(e: Edge, atB: boolean): [number, number] {
    const n = e.x.length, i = atB ? n - 1 : 0, j = atB ? Math.max(0, n - 4) : Math.min(n - 1, 3);
    const dx = e.x[i] - e.x[j], dz = e.z[i] - e.z[j], d = Math.hypot(dx, dz) || 1;
    return [dx / d, dz / d];
  }

  /** The ways on from the end a walker is heading for, straightest first; `turn` > 0 is to the right. */
  branches({ edge, dir }: Spot) {
    const atB = dir === 1, node = atB ? edge.b : edge.a, [hx, hz] = this.heading(edge, atB);
    const out: { spot: Spot; turn: number; bend: number }[] = [];
    for (const i of this.at[node] ?? []) {
      const o = this.edges[i];
      if (o === edge) continue;
      for (const fromA of [true, false]) {
        if ((fromA ? o.a : o.b) !== node) continue;
        const [ox, oz] = this.heading(o, !fromA), dx = -ox, dz = -oz;
        const bend = Math.acos(Math.max(-1, Math.min(1, hx * dx + hz * dz)));
        if (bend < 0.75) out.push({ spot: { edge: o, s: fromA ? 0 : o.length, dir: fromA ? 1 : -1 }, turn: hx * dz - hz * dx, bend });
      }
    }
    return out.sort((a, b) => a.bend - b.bend);
  }

  /** The way a train takes: straight on, running lines before sidings, or the side asked for. */
  choose(spot: Spot, steer = 0): Spot | null {
    const given = !steer && spot.via && this.branches(spot).find((c) => spot.via!.has(c.spot.edge.id));
    if (given) return { ...given.spot };
    const turnIn = !steer && this.loops.get(`${spot.edge.id}:${spot.dir}`);
    if (turnIn) return { ...turnIn };
    let all = this.branches(spot);
    if (!all.length) return null;
    if (all.length > 1) all = all.filter((c) => c.spot.edge.id !== spot.back);
    if (steer) return [...all].sort((a, b) => (b.turn - a.turn) * steer)[0].spot;
    return (all.find((c) => c.spot.edge.main && c.bend < 0.3) ?? all[0]).spot;
  }

  /** Metres from a spot to where its track runs out, or null if that is farther than `reach`. */
  deadEnd(spot: Spot, reach: number): number | null {
    const at = { ...spot };
    for (let gone = 0, hops = 0; hops < 100; hops++) {
      gone += at.dir === 1 ? at.edge.length - at.s : at.s;
      if (gone > reach) break;
      const next = this.choose(at);
      if (!next) return gone;
      Object.assign(at, next);
    }
    return null;
  }

  /** Move a spot forward; returns false at the end of the track. */
  advance(spot: Spot, d: number, steer = 0): boolean {
    for (;;) {
      const left = spot.dir === 1 ? spot.edge.length - spot.s : spot.s;
      if (d <= left) {
        spot.s += spot.dir * d;
        return true;
      }
      const next = this.choose(spot, steer);
      if (!next) {
        spot.s = spot.dir === 1 ? spot.edge.length : 0;
        return false;
      }
      d -= left;
      Object.assign(spot, next);
    }
  }

  /** The next calling point ahead within `reach` metres, going the straight way. */
  nextStop(spot: Spot, reach = 6000, skip = ''): { name: string; distance: number } | null {
    const at = { ...spot };
    for (let gone = 0, hops = 0; gone < reach && hops < 3000; hops++) {
      let best: { name: string; distance: number } | null = null;
      for (const q of at.edge.stops) {
        const d = (q.s - at.s) * at.dir;
        if (d >= -8 && q.name !== skip && (!best || d < best.distance - gone)) best = { name: q.name, distance: gone + d };
      }
      if (best) return best;
      gone += at.dir === 1 ? at.edge.length - at.s : at.s;
      const next = this.choose(at);
      if (!next) break;
      Object.assign(at, next);
    }
    return null;
  }
}
