/**
 * Trains stabled in depots and yards. The map does not say which tracks those are, so they are told by their lie:
 * tracks off the running lines and well clear of them, that no train comes to by keeping straight on, clear of any
 * platform, with at least two more like them side by side. The trains stand there only to be looked at.
 */
import * as THREE from './engine';
import { mergeGeometries } from './engine';
import type { Area } from './area';
import type { Edge, Spot, Track } from './track';
import { lineColor, Train } from './train';

const CAR = 20; // metres a car takes up
const MOST = 6; // cars in a stabled train
const SHORTEST = 50; // a track shorter than this holds none
const SHOWN = 1200, DROPPED = 1500; // metres from the eye

interface Place { spot: Spot; cars: number; color: number; x: number; z: number; made: THREE.Group | null }

/** A run of side track from one set of points to the next. */
interface Run { pieces: { edge: Edge; dir: 1 | -1 }[]; length: number; samples: { x: number; z: number; tx: number; tz: number; at: number }[] }

export class Depot {
  readonly group = new THREE.Group();
  private places: Place[] = [];
  private since = 1;

  constructor(private track: Track, area: Area) {
    const used = this.used(), clear = this.clearOfLines();
    // a run that trains pass along is no place to leave one
    const runs = this.runs(area).filter((r) => !r.pieces.some((q) => used.has(q.edge)));
    // every sample of side track, by 40 m square, to see what runs alongside
    const grid = new Map<string, { run: Run; x: number; z: number; tx: number; tz: number }[]>();
    for (const run of runs)
      for (const p of run.samples) {
        const key = `${Math.floor(p.x / 40)},${Math.floor(p.z / 40)}`;
        (grid.get(key) ?? grid.set(key, []).get(key)!).push({ run, ...p });
      }
    const beside = (run: Run, p: Run['samples'][number]) => {
      const found = new Set<Run>();
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const o of grid.get(`${Math.floor(p.x / 40) + i},${Math.floor(p.z / 40) + j}`) ?? []) {
            const dx = o.x - p.x, dz = o.z - p.z, along = dx * p.tx + dz * p.tz, across = Math.abs(dz * p.tx - dx * p.tz);
            if (o.run !== run && Math.abs(along) < 6 && across > 2 && across < 25 && Math.abs(o.tx * p.tx + o.tz * p.tz) > 0.95) found.add(o.run);
          }
      return found.size;
    };
    // the running lines, for the colour of the line a yard belongs to
    const lines = track.edges.filter((e) => e.main && e.name && !e.tram && !e.shinkansen);
    const colorAt = (x: number, z: number) => {
      let best = Infinity, name = '';
      for (const e of lines)
        for (let k = 0; k < e.x.length; k += 8) {
          const d = (e.x[k] - x) ** 2 + (e.z[k] - z) ** 2;
          if (d < best) (best = d), (name = e.name);
        }
      return lineColor(name);
    };
    const stood: { x: number; z: number }[] = [];
    for (const run of runs) {
      if (run.length < SHORTEST) continue;
      const middle = run.samples.reduce((a, b) => (Math.abs(b.at - run.length / 2) < Math.abs(a.at - run.length / 2) ? b : a));
      if (beside(run, middle) < 2) continue;
      // one train to a track, in the middle of it, and about half the tracks left empty
      const cars = Math.min(MOST, Math.floor((run.length - 8) / CAR)), front = (run.length + cars * CAR) / 2;
      const spot = this.spotAt(run, front);
      if (!spot) continue;
      const p = track.point(spot.edge, spot.s, { x: 0, y: 0, z: 0 });
      if (Math.abs(Math.round(p.x * 7 + p.z * 13)) % 2 === 0) continue;
      // the whole of it has to stand clear of the running lines
      if (run.samples.some((o) => o.at > front - cars * CAR - 4 && o.at < front + 4 && !clear(o))) continue;
      if (stood.some((o) => Math.hypot(o.x - middle.x, o.z - middle.z) < 3.5)) continue;
      stood.push(middle);
      this.places.push({ spot, cars, color: colorAt(middle.x, middle.z), x: middle.x, z: middle.z, made: null });
    }
  }

  get count() {
    return this.places.length;
  }

  /** The track off the running lines that trains run over, keeping straight on from them. */
  private used() {
    const used = new Set<Edge>();
    for (const first of this.track.edges) {
      if (!first.main) continue;
      for (const dir of [1, -1] as const) {
        const spot: Spot = { edge: first, s: dir === 1 ? first.length : 0, dir };
        for (let gone = 0; gone < 3000 && this.track.advance(spot, 5); gone += 5) {
          if (spot.edge.main && spot.edge !== first) break;
          used.add(spot.edge);
        }
      }
    }
    return used;
  }

  /** A test for a place beside the running lines: true where none comes within 6 m of it. */
  private clearOfLines() {
    const grid = new Map<string, [number, number][]>();
    for (const e of this.track.edges)
      if (e.main)
        for (let k = 0; k < e.x.length; k++) {
          const key = `${Math.floor(e.x[k] / 10)},${Math.floor(e.z[k] / 10)}`;
          (grid.get(key) ?? grid.set(key, []).get(key)!).push([e.x[k], e.z[k]]);
        }
    return ({ x, z }: { x: number; z: number }) => {
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          if (grid.get(`${Math.floor(x / 10) + i},${Math.floor(z / 10) + j}`)?.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 6)) return false;
      return true;
    };
  }

  /** Side track, away from platforms and not underground, joined up from points to points. */
  private runs(area: Area): Run[] {
    const at = new Map<number, Edge[]>();
    for (const e of this.track.edges) for (const n of [e.a, e.b]) (at.get(n) ?? at.set(n, []).get(n)!).push(e);
    const usable = (e: Edge) => {
      const k = e.x.length >> 1;
      return !e.main && !e.tram && !e.shinkansen && !e.stops.length && !e.bays.length && e.y[k] - area.height(e.x[k], e.z[k]) > -4;
    };
    /** The piece that carries on beyond a node, where there is no choice of ways. */
    const next = (edge: Edge, node: number) => {
      const here = at.get(node)!;
      const other = here.length === 2 ? here.find((e) => e !== edge) : undefined;
      return other && usable(other) ? other : null;
    };
    const taken = new Set<Edge>(), runs: Run[] = [];
    for (const first of this.track.edges) {
      if (!usable(first) || taken.has(first)) continue;
      // back to one end of the run, then forward collecting it
      let edge = first, node = first.a;
      for (const seen = new Set<Edge>([first]); ; ) {
        const on = next(edge, node);
        if (!on || seen.has(on)) break;
        seen.add(on);
        (node = on.a === node ? on.b : on.a), (edge = on);
      }
      const run: Run = { pieces: [], length: 0, samples: [] };
      for (let e: Edge | null = edge, from = node; e && !taken.has(e); ) {
        taken.add(e);
        const dir: 1 | -1 = e.a === from ? 1 : -1, n = e.x.length;
        run.pieces.push({ edge: e, dir });
        for (let i = 0; i < n; i++) {
          const k = dir === 1 ? i : n - 1 - i, a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), d = Math.hypot(e.x[b] - e.x[a], e.z[b] - e.z[a]) || 1;
          run.samples.push({ x: e.x[k], z: e.z[k], tx: (e.x[b] - e.x[a]) / d, tz: (e.z[b] - e.z[a]) / d, at: run.length + (dir === 1 ? e.s[k] : e.length - e.s[k]) });
        }
        run.length += e.length;
        const to = dir === 1 ? e.b : e.a;
        (e = next(e, to)), (from = to);
      }
      runs.push(run);
    }
    return runs;
  }

  /** The spot `along` metres into a run, facing on along it. */
  private spotAt(run: Run, along: number): Spot | null {
    for (const { edge, dir } of run.pieces) {
      if (along <= edge.length) return { edge, s: dir === 1 ? along : edge.length - along, dir };
      along -= edge.length;
    }
    return null;
  }

  /** A stabled train as a few meshes: its cars never move, so their parts are drawn together. */
  private make(place: Place) {
    const train = new Train(this.track, place.spot, place.cars, place.color);
    const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
    for (const car of train.cars) {
      car.updateMatrix();
      for (const child of car.children) {
        const mesh = child as THREE.Mesh;
        mesh.updateMatrix();
        const g = mesh.geometry.clone().applyMatrix4(mesh.matrix).applyMatrix4(car.matrix);
        const m = mesh.material as THREE.Material;
        (parts.get(m) ?? parts.set(m, []).get(m)!).push(g);
      }
    }
    const group = new THREE.Group();
    for (const [material, list] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list), material);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      for (const g of list) g.dispose();
    }
    return group;
  }

  /** Make the trains that have come near enough to be seen, a few at a time, and drop those left far behind. */
  update(dt: number, focus: { x: number; z: number }) {
    if ((this.since += dt) < 0.2) return;
    this.since = 0;
    let made = 0;
    for (const place of this.places) {
      const d = Math.hypot(place.x - focus.x, place.z - focus.z);
      if (!place.made && d < SHOWN && made < 6) {
        place.made = this.make(place);
        this.group.add(place.made);
        made++;
      } else if (place.made && d > DROPPED) this.drop(place);
    }
  }

  private drop(place: Place) {
    if (!place.made) return;
    this.group.remove(place.made);
    for (const child of place.made.children) (child as THREE.Mesh).geometry.dispose();
    place.made = null;
  }

  dispose() {
    for (const place of this.places) this.drop(place);
  }
}
