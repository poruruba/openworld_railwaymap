/**
 * The other trains: a handful run by the automatic driver on the lines round the player, put on the track out of
 * the way and taken off again once far behind. None runs on the player's own track. No signals or timetable: each
 * only stops for what is in front. While the player is on single track none of these are put on single track:
 * instead one waits at the next station or signal box, on the other track, and sets off when the player has stopped
 * beside it.
 */
import * as THREE from './engine';
import { type Edge, type Point, type Spot, type Track } from './track';
import { Train } from './train';

const COUNT = 4;
const NEAR = 250, FAR = 1800, GONE = 2500; // metres from the player: where trains appear, and where they are dropped
const APART = 300; // between a new train and any other
const LOOK = 200; // how far ahead a driver looks for a train
const ONCOMING = 1; // trains kept coming the other way, on the track back, within MET of the player
const MET = 1500;
const LONG_EVERY = 150; // seconds at least between one Shinkansen put on the track and the next
const WHOLE = 150000; // metres: the longest run, all of which has to be kept clear
const AWAIT = 800; // metres short of a station at which the train to be met there is put on
const BESIDE = 12; // metres: track this near alongside makes a line more than single

export class Traffic {
  readonly group = new THREE.Group();
  readonly trains: { train: Train; stood: number }[] = [];
  /** The train waiting to be met on a mountain railway: it is one of `trains`, outside their rules. */
  private meet: { train: Train; station: string; at: Point; gone: number | null; clear: number; shared: boolean } | null = null;
  private met = ''; // the station of the last meeting
  private alone = false; // the player is on single track
  private single = new Map<Edge, boolean>();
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
    this.met = '';
  }

  /**
   * Keep the other trains off the way the player runs, ahead of the place and behind it. `home` is where the way back
   * sets out: trains are sent along that one, to be met coming the other way.
   */
  keepOff(place: Spot, home: Spot | null) {
    this.own.clear();
    for (const dir of [1, -1] as const) for (const [edge] of this.way({ ...place, dir }, WHOLE)) this.own.add(edge);
    // most of the way about the place tells whether the line is single
    const about = [1, -1].flatMap((dir) => [...this.way({ ...place, dir: dir as 1 | -1 }, 1500).keys()]);
    this.alone = about.filter((e) => this.isSingle(e)).length * 2 > about.length;
    this.back = home ? this.way(home, WHOLE) : new Map();
    for (const edge of this.own) this.back.delete(edge);
    for (let i = this.trains.length - 1; i >= 0; i--) if (this.trains[i].train !== this.meet?.train && this.meets(this.trains[i].train.spot)) this.remove(i);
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
      if (t.train === this.meet?.train) continue;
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
    for (const { train } of this.trains) train.room = train === this.meet?.train ? Infinity : this.room(train, body);
    this.meeting(past, player);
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
    if (train === this.meet?.train) this.meet = null;
    this.group.remove(train.group);
    train.dispose();
  }

  /** Put a train on to be met, send it off when the player has come to stand beside it, and take it away later. */
  private meeting(past: number, player: Train) {
    const here = player.along(player.length / 2, { x: 0, y: 0, z: 0 });
    const m = this.meet;
    if (m) {
      const far = Math.hypot(m.at.x - here.x, m.at.z - here.z);
      if (m.gone === null) {
        if (player.speed < 0.1 && far < 30) {
          m.gone = 0;
          m.train.depart(2);
          // turning back here, the player leaves over the switches the other is leaving by
          m.shared = player.atSwitchback;
        } else if (far > 1500) this.take(m.train);
      } else {
        m.gone += past;
        // so it waits until the other's tail is clear of them, and goes a few seconds after
        if (m.shared && player.auto && player.speed === 0 && far < 30 && m.train.covered < m.clear) player.linger(3);
        const p = m.train.along(0, { x: 0, y: 0, z: 0 }), apart = Math.hypot(p.x - here.x, p.z - here.z);
        if (apart > 500 || (m.gone > 20 && apart > 150)) this.take(m.train);
      }
      return;
    }
    if (player.shinkansen || player.spot.edge.tram) return;
    const next = this.track.nextStop(player.middle, AWAIT, player.calledAt);
    // not where it would appear before the player's eyes
    if (next && next.distance > 120 && next.name !== this.met) this.await(player, next.name, next.distance);
  }

  private take(train: Train) {
    this.remove(this.trains.findIndex((t) => t.train === train));
  }

  /** A train on the other track of the station ahead, facing the way the player is coming from. */
  private await(player: Train, name: string, distance: number) {
    // the player's way there, and the track it will stand on
    const half = player.length / 2;
    const spot = { ...player.spot }, passed: { edge: Edge; p: Point; gone: number }[] = [];
    let stop: { edge: Edge; s: number } | null = null, reached = 0;
    for (; reached < distance + 60 && !stop; reached += 5) {
      const q = spot.edge.stops.find((o) => o.name === name);
      if (q) stop = { edge: spot.edge, s: q.s };
      else {
        passed.push({ edge: spot.edge, p: this.track.point(spot.edge, spot.s, { x: 0, y: 0, z: 0 }), gone: reached });
        if (!this.track.advance(spot, 5)) break;
      }
    }
    if (!stop) return;
    const at = this.track.point(stop.edge, stop.s, { x: 0, y: 0, z: 0 });
    // where the player's train will be standing, and the line it comes by, clear of the station's switches
    const berth = [...passed.filter((o) => reached - o.gone <= half + 2).map((o) => o.p), ...this.along({ ...stop, dir: spot.dir }, half + 2)];
    const line = new Set(passed.filter((o) => reached - o.gone > 60).map((o) => o.edge));
    // only single track has its trains wait for each other
    const before = [...line];
    if (before.filter((e) => this.isSingle(e)).length * 2 <= before.length) return;
    for (const edge of this.track.edges)
      for (const q of edge.stops) {
        if (q.name !== name || edge === stop.edge || line.has(edge)) continue;
        const p = this.track.point(edge, q.s, { x: 0, y: 0, z: 0 }), side = Math.hypot(p.x - at.x, p.z - at.z);
        if (side < 2 || side > 15 || Math.abs(p.y - at.y) > 3) continue;
        for (const dir of [1, -1] as const)
          for (const via of this.routes({ edge, s: q.s, dir }, line)) {
            const front: Spot = { edge, s: q.s, dir, via };
            this.track.advance(front, half); // its middle at the mark
            // it must get away without running into the player's train, as it could at a terminus
            if (this.along(front, 150).some((a) => berth.some((b) => Math.abs(a.y - b.y) < 3 && Math.hypot(a.x - b.x, a.z - b.z) < 2))) continue;
            const train = new Train(this.track, front, player.cars.length);
            train.auto = true;
            train.hold(name, Infinity);
            this.trains.push({ train, stood: 0 });
            this.group.add(train.group);
            this.meet = { train, station: name, at: p, gone: null, clear: this.lastSwitch(front, 150) + train.length, shared: false };
            this.meet.clear += train.covered;
            this.met = name;
            return;
          }
      }
  }

  /** Metres from a spot to the last switch on the way on, looking no further than `reach`. */
  private lastSwitch(from: Spot, reach: number) {
    const spot = { ...from };
    let last = 0;
    for (let d = 1; d <= reach; d++) {
      const { edge, dir } = spot;
      if (!this.track.advance(spot, 1)) break;
      // one that divides the way here, or one where another way joins it
      if (spot.edge !== edge && (this.track.branches({ edge, s: 0, dir }).length > 1 ||
        this.track.branches({ edge: spot.edge, s: 0, dir: spot.dir === 1 ? -1 : 1 }).length > 1)) last = d;
    }
    return last;
  }

  /** Whether no other track runs alongside a piece of track, at its middle. */
  private isSingle(edge: Edge) {
    let known = this.single.get(edge);
    if (known !== undefined) return known;
    const s = edge.length / 2, p = this.track.point(edge, s, { x: 0, y: 0, z: 0 });
    const q = this.track.point(edge, Math.min(edge.length, s + 5), { x: 0, y: 0, z: 0 });
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1;
    known = !this.track.edges.some((o) => o !== edge && o.x.some((x, k) => {
      const ox = x - p.x, oz = o.z[k] - p.z, along = (ox * dx + oz * dz) / d, across = Math.abs((oz * dx - ox * dz) / d);
      return Math.abs(along) < 4 && across > 2 && across < BESIDE && Math.abs(o.y[k] - p.y) < 2;
    }));
    this.single.set(edge, known);
    return known;
  }

  /** The ways from a spot on to the line, through whatever switches lie between: the edges of each. */
  private routes(from: Spot, line: Set<Edge>) {
    const found: Set<number>[] = [], ids = [...line].map((e) => e.id);
    const walk = (at: Spot, path: number[], gone: number) => {
      if (line.has(at.edge)) return void found.push(new Set([...path, ...ids]));
      if (gone > 400 || path.length > 40 || found.length > 7) return;
      for (const c of this.track.branches(at)) if (!path.includes(c.spot.edge.id)) walk(c.spot, [...path, c.spot.edge.id], gone + c.spot.edge.length);
    };
    walk(from, [], 0);
    return found;
  }

  /** Points every two metres along the way on from a spot. */
  private along(from: Spot, metres: number) {
    const spot = { ...from }, points: Point[] = [];
    for (let d = 0; d <= metres; d += 2) {
      points.push(this.track.point(spot.edge, spot.s, { x: 0, y: 0, z: 0 }));
      if (!this.track.advance(spot, 2)) break;
    }
    return points;
  }

  /** Whether the way on from a spot comes to the player's approach, and the branch to stay off to get there. */
  private leadsTo(from: Spot, approach: Set<Edge>): { back?: number } | null {
    const at = { ...from };
    let back: number | undefined;
    for (let gone = 0, hops = 0; gone < 600 && hops < 100; hops++) {
      if (approach.has(at.edge)) return { back };
      const all = this.track.branches(at);
      if (!all.length) break;
      const theirs = all.find((c) => approach.has(c.spot.edge));
      if (theirs && all.length > 1) back ??= all.find((c) => c !== theirs)!.spot.edge.id;
      gone += at.edge.length;
      Object.assign(at, theirs?.spot ?? this.track.choose(at));
    }
    return null;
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
    if (this.meets(spot) || (this.alone && this.isSingle(start.edge))) return;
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
