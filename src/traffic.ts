/**
 * The other trains: a handful run by the automatic driver on the lines round the player, put on the track out of
 * the way and taken off again once far behind. None runs on the player's own track. No signals or timetable: each
 * only stops for what is in front.
 */
import * as THREE from './engine';
import type { Edge, Point, Spot, Track } from './track';
import { Train } from './train';

const COUNT = 4;
const NEAR = 250, FAR = 1800, GONE = 2500; // metres from the player: where trains appear, and where they are dropped
const APART = 300; // between a new train and any other
const LOOK = 200; // how far ahead a driver looks for a train
const ONCOMING = 1; // trains kept coming the other way, on the track back, within MET of the player
const MET = 1500;
const LONG_EVERY = 150; // seconds at least between one Shinkansen put on the track and the next
const WHOLE = 150000; // metres: the longest run, all of which has to be kept clear

export class Traffic {
  readonly group = new THREE.Group();
  readonly trains: { train: Train; stood: number }[] = [];
  private starts: { edge: Edge; s: number; p: Point }[] = [];
  private since = 0;
  private first = true;
  private clock = 0;
  private nextLong = 0; // when another Shinkansen may be put on
  private own = new Set<Edge>(); // the track the player runs on
  private back = new Map<Edge, 1 | -1>(); // the track that goes the other way, and which way along it

  constructor(private track: Track) {
    for (const edge of track.edges)
      if (edge.main && edge.name && edge.length >= 40) this.starts.push({ edge, s: edge.length / 2, p: track.point(edge, edge.length / 2, { x: 0, y: 0, z: 0 }) });
  }

  /** Take every train off, for a new place. */
  clear() {
    while (this.trains.length) this.remove(0);
    this.first = true;
    this.nextLong = 0;
  }

  /**
   * Keep the other trains off the way the player runs, ahead of the place and behind it. `home` is where the way back
   * sets out: trains are sent along that one, to be met coming the other way.
   */
  keepOff(place: Spot, home: Spot | null) {
    this.own.clear();
    for (const dir of [1, -1] as const) for (const [edge] of this.way({ ...place, dir }, WHOLE)) this.own.add(edge);
    this.back = home ? this.way(home, WHOLE) : new Map();
    for (const edge of this.own) this.back.delete(edge);
    for (let i = this.trains.length - 1; i >= 0; i--) if (this.meets(this.trains[i].train.spot)) this.remove(i);
  }

  /** The track run over going the straight way from a place. */
  private way(from: Spot, metres: number) {
    const spot = { ...from }, edges = new Map<Edge, 1 | -1>([[spot.edge, spot.dir]]);
    for (let gone = 0; gone < metres && this.track.advance(spot, 5); gone += 5) edges.set(spot.edge, spot.dir);
    return edges;
  }

  /** Whether a train here is on the player's track, or will run on to it. */
  private meets(spot: Spot) {
    const back: Spot = { ...spot, dir: spot.dir === 1 ? -1 : 1 };
    return [...this.way(spot, GONE), ...this.way(back, 200)].some(([edge]) => this.own.has(edge));
  }

  update(dt: number, player: Train) {
    for (const t of this.trains) t.train.update(dt);
    this.clock += dt;
    if ((this.since += dt) < 0.25 && !this.first) return;
    const past = this.since;
    this.since = 0;
    const at = (t: Train) => t.along(t.length / 2, { x: 0, y: 0, z: 0 });
    const here = at(player);
    for (let i = this.trains.length - 1; i >= 0; i--) {
      const t = this.trains[i], p = at(t.train), far = Math.hypot(p.x - here.x, p.z - here.z);
      t.stood = t.train.speed < 0.1 ? t.stood + past : 0;
      // long standing means two trains waiting for each other: clear one away where it will not be missed much
      if (far > GONE || (t.stood > 40 && far > 300)) this.remove(i);
    }
    // where every train is, every few metres
    const body = [player, ...this.trains.map((t) => t.train)].map((train) => {
      const points: Point[] = [];
      for (let d = 0; d <= train.length; d += 5) points.push(train.along(d, { x: 0, y: 0, z: 0 }));
      return { train, points };
    });
    for (const { train } of this.trains) train.room = this.room(train, body);
    for (let tries = 0; this.trains.length < COUNT && tries < (this.first ? 600 : 20); tries++) this.add(body);
    // and some coming the other way, out in front of the player
    const coming = () => this.trains.filter((t) => this.back.has(t.train.spot.edge) && Math.hypot(at(t.train).x - here.x, at(t.train).z - here.z) < MET).length;
    const ahead = player.along(0, { x: 0, y: 0, z: 0 });
    const starts = this.starts.filter((s) => this.back.has(s.edge) && (s.p.x - here.x) * (ahead.x - here.x) + (s.p.z - here.z) * (ahead.z - here.z) > 0);
    for (let tries = 0; starts.length && coming() < ONCOMING && this.trains.length < COUNT + ONCOMING && tries < 20; tries++) this.add(body, starts);
    this.first = false;
  }

  private remove(i: number) {
    const [{ train }] = this.trains.splice(i, 1);
    this.group.remove(train.group);
    train.dispose();
  }

  /**
   * The train going past a listener, if one is near: how near (0 to 1), how fast the two go by each other (m/s), and
   * whether it is a Shinkansen. `player` is the train the listener rides.
   */
  passing(at: Point, player: Train): { level: number; speed: number; long: boolean } | null {
    const velocity = (t: Train) => {
      const a = t.along(0, { x: 0, y: 0, z: 0 }), b = t.along(8, { x: 0, y: 0, z: 0 });
      const d = Math.hypot(a.x - b.x, a.z - b.z) || 1;
      return [((a.x - b.x) / d) * t.speed, ((a.z - b.z) / d) * t.speed];
    };
    const [vx, vz] = velocity(player), q = { x: 0, y: 0, z: 0 };
    let best: { level: number; speed: number; long: boolean } | null = null;
    for (const { train } of this.trains) {
      let near = Infinity;
      for (let d = 0; d <= train.length; d += 5) {
        train.along(d, q);
        if (Math.abs(q.y - at.y) < 6) near = Math.min(near, Math.hypot(q.x - at.x, q.z - at.z));
      }
      const level = Math.min(1, (16 - near) / 10);
      if (level <= 0 || (best && level <= best.level)) continue;
      const [ox, oz] = velocity(train), speed = Math.hypot(vx - ox, vz - oz);
      // two running together make no rush of passing
      if (speed > 4) best = { level, speed, long: train.shinkansen };
    }
    return best;
  }

  /** Metres of clear track ahead of a train, going the straight way. */
  private room(train: Train, body: { train: Train; points: Point[] }[]) {
    const spot = { ...train.spot }, p = { x: 0, y: 0, z: 0 };
    // a fast train has to look as far as it needs to stop
    const look = Math.max(LOOK, train.speed ** 2 / 1.2 + 60);
    for (let d = 5; d <= look; d += 5) {
      const open = this.track.advance(spot, 5);
      this.track.point(spot.edge, spot.s, p);
      for (const other of body)
        if (other.train !== train && other.points.some((q) => Math.abs(q.y - p.y) < 2.5 && Math.hypot(q.x - p.x, q.z - p.z) < 3)) return d;
      if (!open) break;
    }
    return Infinity;
  }

  private add(body: { train: Train; points: Point[] }[], starts = this.starts) {
    const here = body[0].points[0];
    const start = starts[Math.floor(Math.random() * starts.length)];
    const d = Math.hypot(start.p.x - here.x, start.p.z - here.z);
    // the first ones may be close, as nobody has looked yet
    if (d > FAR || d < (this.first ? 40 : NEAR)) return;
    if (body.some((b) => b.points.some((q) => Math.hypot(q.x - start.p.x, q.z - start.p.z) < (b === body[0] || !this.first ? APART : 150)))) return;
    const spot: Spot = { edge: start.edge, s: start.s, dir: this.back.get(start.edge) ?? this.keepLeft(start.edge, start.s) };
    if (this.meets(spot)) return;
    // they close so fast that they are met far too often unless held back: one at a time, and not soon after the last
    if (start.edge.shinkansen && (this.clock < this.nextLong || this.trains.some((t) => t.train.shinkansen))) return;
    // there must be track for the whole train behind its front
    if (!this.track.advance({ ...spot, dir: spot.dir === 1 ? -1 : 1 }, start.edge.tram ? 20 : start.edge.shinkansen ? 420 : 170)) return;
    const train = new Train(this.track, spot);
    train.auto = true;
    train.speed = 12;
    if (start.edge.shinkansen) train.cruise = 160 / 3.6;
    if (start.edge.shinkansen) this.nextLong = this.clock + LONG_EVERY;
    this.trains.push({ train, stood: 0 });
    this.group.add(train.group);
    const points: Point[] = [];
    for (let back = 0; back <= train.length; back += 5) points.push(train.along(back, { x: 0, y: 0, z: 0 }));
    body.push({ train, points });
  }

  /** The direction along an edge that has the neighbouring track on the right, as trains here keep left. */
  private keepLeft(edge: Edge, s: number): 1 | -1 {
    const p = this.track.point(edge, s, { x: 0, y: 0, z: 0 });
    const q = this.track.point(edge, Math.min(edge.length, s + 5), { x: 0, y: 0, z: 0 });
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
    let best = 9, right = 0;
    for (const o of this.track.edges) {
      if (o === edge || !o.main) continue;
      for (let k = 0; k < o.x.length; k++) {
        const ox = o.x[k] - p.x, oz = o.z[k] - p.z, along = (ox * dx + oz * dz) / d, across = (oz * dx - ox * dz) / d;
        if (Math.abs(along) < 4 && Math.abs(across) > 2 && Math.abs(across) < best && Math.abs(o.y[k] - p.y) < 2) (best = Math.abs(across)), (right = Math.sign(across));
      }
    }
    return right < 0 ? -1 : right > 0 ? 1 : Math.random() < 0.5 ? 1 : -1;
  }
}
