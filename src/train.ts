/**
 * A train: its front walks the track and leaves a trail behind, along which the cars are placed. Driven by notches
 * (power and brake), by hand or by the automatic driver that calls at every station.
 */
import * as THREE from './engine';
import { mergeGeometries } from './engine';
import { MOUNTAIN, type Point, type Spot, type Track } from './track';

const CAR = 19.6, GAP = 0.4;
export const POWER = 5, BRAKE = 8; // notches
/** How the automatic driver comes into a station: slowing at this rate, from this far out held to it, never under a creep. */
const SLOWING = 0.6, APPROACH = 40, CREEP = 0.14;
const SWITCHBACK = 60; // metres: a track ending this near ahead of a mountain train is where it turns back
const LIMIT = 200 / 3.6;
// trams and mountain trains have the same small car, shorter, narrower and lower than a train's, and are as slow
export const SMALL_CAR = 12.5, SMALL_SPEED = 45; // metres, km/h
const SMALL_WIDE = 2.2 / 2.95, SMALL_TALL = 0.9;
export const MOUNTAIN_CARS = 2;
const LONG_CAR = 24.6, LONG_LIMIT = 285 / 3.6, LONG_SLOWING = 0.7, NOSE = 10; // the Shinkansen

/** The colour of a line, going by its name. */
export function lineColor(name: string) {
  const table: [string, number][] = [['新幹線', 0x1d5fc4], ['山手', 0x9acd32], ['中央', 0xf15a22], ['京浜東北', 0x00b2e5], ['総武', 0xffd400], ['埼京', 0x00ac84], ['東海道', 0xf68b1e], ['常磐', 0x00b261], ['京葉', 0xc9242f], ['横須賀', 0x0067c0], ['東急', 0xda0442], ['京急', 0xe5171f], ['小田急', 0x0d82c7], ['西武', 0x36a9e1], ['東武', 0x0f6cc3], ['京王', 0xdd0077], ['荒川', 0xe86a92], ['世田谷', 0x3aa66b]];
  return table.find(([k]) => name.includes(k))?.[1] ?? 0x4a7fb5;
}

interface Crumb { p: Point; spot: Spot; d: number }

function carGeometry() {
  const box = (w: number, h: number, l: number, y: number, z = 0) => new THREE.BoxGeometry(w, h, l).translate(0, y, z);
  const body = mergeGeometries([box(2.95, 2.5, CAR, 2.35), box(2.6, 0.3, CAR - 0.6, 3.75)]);
  const glass: THREE.BufferGeometry[] = [];
  for (let z = -CAR / 2 + 2.6; z < CAR / 2 - 2; z += 2.4) glass.push(box(3.0, 0.95, 1.7, 2.65, z));
  const under = mergeGeometries([box(2.5, 0.7, 3, 0.75, -6.5), box(2.5, 0.7, 3, 0.75, 6.5), box(2.2, 0.55, 6, 0.85)]);
  return { body, glass: mergeGeometries(glass), under, stripe: box(3.0, 0.32, CAR + 0.02, 1.85), face: box(2.7, 1.2, 0.1, 2.85) };
}
const parts = carGeometry();
const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced3, roughness: 0.35, metalness: 0.7 });
const glass = new THREE.MeshStandardMaterial({ color: 0x1d2a38, roughness: 0.15, metalness: 0.6, emissive: 0xfff1c9, emissiveIntensity: 0 });
const dark = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.8 });

/**
 * The pointed end of a Shinkansen car, facing +z from z = 0: rounded cross-sections drawn together and down to a tip.
 * The faces where the driver looks out are a part of their own.
 */
function noseGeometry() {
  // half a cross-section, from under the floor up and over to the middle of the roof: [x, y]
  const half: [number, number][] = [[1.2, 0.75], [1.66, 1.15], [1.68, 2.9], [1.45, 3.55], [0.8, 3.95], [0, 4.05]];
  const around: [number, number][] = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number])];
  const STEPS = 12;
  const at = (i: number, j: number) => {
    const t = i / STEPS, [x, y] = around[j];
    // the width holds on longer than the height, which falls away to a low snout
    const wide = Math.sqrt(Math.max(0, 1 - t ** 2.6)) * 0.88 + 0.12, tall = (1 - t) ** 0.85 * 0.85 + 0.15;
    return [x * wide, y > 1.15 ? 1.15 + (y - 1.15) * tall : y + (1.15 - y) * t * 0.6, t * NOSE];
  };
  const skin: number[] = [], screen: number[] = [];
  for (let i = 0; i < STEPS; i++)
    for (let j = 0; j + 1 < around.length; j++) {
      const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j + 1), d = at(i + 1, j);
      const window = i >= 4 && i <= 6 && j >= 3 && j <= 6;
      (window ? screen : skin).push(...a, ...d, ...c, ...a, ...c, ...b);
    }
  // close the tip
  for (let j = 1; j + 1 < around.length; j++) skin.push(...at(STEPS, 0), ...at(STEPS, j + 1), ...at(STEPS, j));
  const make = (p: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    g.computeVertexNormals();
    return g;
  };
  return { skin: make(skin), screen: make(screen) };
}

/** A Shinkansen car: a middle one the full length, an end one cut short for its nose (towards +z). */
function longGeometry(end: boolean) {
  const from = -LONG_CAR / 2, to = LONG_CAR / 2 - (end ? NOSE : 0), length = to - from, mid = (from + to) / 2;
  const box = (w: number, h: number, l: number, y: number, z = mid) => new THREE.BoxGeometry(w, h, l).translate(0, y, z);
  const body = mergeGeometries([box(3.34, 2.05, length, 2.15), box(3.1, 0.5, length, 3.4), box(2.2, 0.35, length, 3.82)]);
  const glass: THREE.BufferGeometry[] = [];
  for (let z = from + 1.6; z < to - 1; z += 1.5) glass.push(box(3.37, 0.55, 0.8, 2.55, z));
  const under = mergeGeometries([box(2.7, 0.75, 3.6, 0.72, from + 3.6), box(2.7, 0.75, 3.6, 0.72, LONG_CAR / 2 - (end ? 7 : 3.6)), box(3.0, 0.5, length, 1.0)]);
  const stripe = mergeGeometries([box(3.38, 0.22, length, 1.95), box(3.38, 0.08, length, 1.68)]);
  return { body, glass: mergeGeometries(glass), under, stripe };
}
const nose = noseGeometry();
const longMiddle = longGeometry(false), longEnd = longGeometry(true);
const white = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.3, metalness: 0.25, side: THREE.DoubleSide });
export const setTrainLights = (night: number) => (glass.emissiveIntensity = night * 0.7);

export class Train {
  readonly group = new THREE.Group();
  readonly cars: THREE.Group[] = [];
  private trail: Crumb[] = [];
  private head: Spot;
  private travelled = 0;
  /** Metres per second. */
  speed = 0;
  /** Power when positive (up to POWER), brake when negative (down to -BRAKE). */
  notch = -1;
  auto = false;
  /** The speed the automatic driver runs at where nothing holds it back, m/s. */
  cruise = 75 / 3.6;
  /** Metres of clear track ahead, as far as the automatic driver knows. */
  room = Infinity;
  private stripe: THREE.MeshStandardMaterial;
  /** -1 take the left branch, 1 the right, 0 straight on. */
  steer = 0;
  private wait = 0;
  /** The speed the automatic driver holds for the last metres up to a mark, in place of what the notch would give. */
  private approach: number | null = null;
  private served = '';
  private turned = false;
  private before = ''; // the station called at before the one served
  private run: number[] = []; // the edges the front has lately come along
  readonly length: number;
  name: string;
  private car: number; // the length of one
  private limit: number;

  private slowing = SLOWING;
  readonly shinkansen: boolean;
  readonly mountain: boolean;

  constructor(private track: Track, start: Spot, count = start.edge.tram ? (start.edge.light ? 2 : 1) : start.edge.shinkansen ? 16 : MOUNTAIN.test(start.edge.name) ? MOUNTAIN_CARS : 6, color?: number) {
    const long = (this.shinkansen = start.edge.shinkansen);
    const mountain = (this.mountain = !start.edge.tram && !long && MOUNTAIN.test(start.edge.name));
    const small = start.edge.tram || mountain;
    this.car = small ? SMALL_CAR : long ? LONG_CAR : CAR;
    this.limit = small ? SMALL_SPEED / 3.6 : long ? LONG_LIMIT : LIMIT;
    if (mountain) this.cruise = this.limit;
    if (long) (this.slowing = LONG_SLOWING), (this.cruise = LONG_LIMIT);
    this.head = { ...start };
    this.name = start.edge.name;
    this.length = count * (this.car + GAP);
    const stripe = (this.stripe = new THREE.MeshStandardMaterial({ color: color ?? lineColor(this.name), roughness: 0.5 }));
    for (let i = 0; i < count; i++) {
      const car = new THREE.Group();
      this.cars.push(car);
      this.group.add(car);
      if (long) {
        const first = i === 0, last = i === count - 1, p = first || last ? longEnd : longMiddle;
        const shapes: [THREE.BufferGeometry, THREE.Material, number][] = [[p.body, white, 0], [p.glass, glass, 0], [p.under, dark, 0], [p.stripe, stripe, 0]];
        if (first || last) shapes.push([nose.skin, white, LONG_CAR / 2 - NOSE], [nose.screen, glass, LONG_CAR / 2 - NOSE]);
        for (const [g, m, z] of shapes) {
          const mesh = new THREE.Mesh(g, m);
          mesh.castShadow = true;
          // the last car looks the other way
          if (last && !first) mesh.rotation.y = Math.PI;
          mesh.position.z = last && !first ? -z : z;
          car.add(mesh);
        }
        continue;
      }
      for (const [g, m] of [[parts.body, steel], [parts.glass, glass], [parts.under, dark], [parts.stripe, stripe]] as const) {
        const mesh = new THREE.Mesh(g, m);
        mesh.castShadow = true;
        mesh.scale.z = this.car / CAR;
        if (small) (mesh.scale.x = SMALL_WIDE), (mesh.scale.y = SMALL_TALL);
        car.add(mesh);
      }
      for (const end of [-1, 1]) {
        if (!(i === 0 && end === 1) && !(i === count - 1 && end === -1)) continue;
        const face = new THREE.Mesh(parts.face, dark);
        face.position.z = (end * this.car) / 2;
        if (small) (face.scale.x = SMALL_WIDE), (face.scale.y = SMALL_TALL);
        car.add(face);
      }
    }
    // lay the trail backwards from the front
    const back: Spot = { ...start, dir: start.dir === 1 ? -1 : 1 };
    const crumbs: Crumb[] = [];
    for (let d = 0; d <= this.length + 6; d += 3) {
      crumbs.push({ p: track.point(back.edge, back.s, { x: 0, y: 0, z: 0 }), spot: { edge: back.edge, s: back.s, dir: back.dir === 1 ? -1 : 1 }, d: -d });
      if (!track.advance(back, 3)) break;
    }
    this.trail = crumbs.reverse();
    this.place();
  }

  /** Free what belongs to this train alone. */
  dispose() {
    this.stripe.dispose();
  }

  /** The front of the train. */
  get spot(): Spot {
    return this.head;
  }

  /** Where the middle of the train is on the track: stations are measured from here, as the middle calls at the mark. */
  get middle(): Spot {
    const d = this.travelled - this.length / 2;
    return this.trail.find((c) => c.d >= d)?.spot ?? this.head;
  }

  /** Point `behind` metres back from the front. */
  along(behind: number, out: Point): Point {
    const t = this.trail, d = this.travelled - behind;
    let lo = 0, hi = t.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (t[m].d <= d) lo = m;
      else hi = m;
    }
    const a = t[lo], b = t[hi], k = b.d === a.d ? 0 : (d - a.d) / (b.d - a.d);
    out.x = a.p.x + (b.p.x - a.p.x) * k;
    out.y = a.p.y + (b.p.y - a.p.y) * k;
    out.z = a.p.z + (b.p.z - a.p.z) * k;
    return out;
  }

  /** The station the automatic driver is about to leave, once it has stood there a while; else nothing. */
  get leaving() {
    return this.auto && this.wait > 0 && this.wait < 3 ? this.served : '';
  }

  /** Stand a while at a station that has been called at already: this train has come round to go back from it. */
  hold(station: string, seconds: number) {
    this.served = station;
    this.wait = seconds;
    this.turned = true;
  }

  /** Metres run so far. */
  get covered() {
    return this.travelled;
  }

  /** Whether the way on from here is back again, at the end of the track. */
  get atSwitchback() {
    return this.mountain && this.track.deadEnd(this.head, SWITCHBACK) !== null;
  }

  /** The station last called at by the automatic driver. */
  get calledAt() {
    return this.served;
  }

  /** Start after this long. */
  depart(seconds: number) {
    this.wait = seconds;
  }

  /** Stand at least this much longer. */
  linger(seconds: number) {
    this.wait = Math.max(this.wait, seconds);
  }

  /** The station a train that has turned round is standing at or has just left, so that it is not shown as the next. */
  get leftBehind() {
    return this.turned ? this.served : '';
  }

  /** Drive from the other end. Only while standing. */
  reverse() {
    if (this.speed > 0.1) return false;
    // a mountain railway climbs by switchbacks: from the end of the track it goes on by the other way, not back
    const switchback = this.mountain && this.track.deadEnd(this.head, SWITCHBACK) !== null;
    const tail = this.trail.find((c) => c.d >= this.travelled - this.length) ?? this.trail[0];
    // the same crumbs read the other way: the old tail is the new front
    this.trail = this.trail.filter((c) => c.d >= tail.d).reverse()
      .map((c) => ({ p: c.p, spot: { ...c.spot, dir: c.spot.dir === 1 ? -1 : 1 }, d: -c.d }));
    this.head = { ...this.trail[this.trail.length - 1].spot };
    this.travelled = -tail.d;
    this.served = '';
    if (switchback) {
      const back = this.cameBy(this.head);
      if (back !== undefined) for (const s of [this.head, ...this.trail.map((c) => c.spot)]) s.back = back;
    }
    this.place();
    return true;
  }

  /** The edge the train came in by, at the first fork ahead of a spot that has it among its ways. */
  private cameBy(from: Spot) {
    let at = { ...from };
    for (let hops = 0; hops < 40; hops++) {
      const all = this.track.branches(at);
      if (!all.length) break;
      const came = all.find((c) => this.run.includes(c.spot.edge.id));
      if (came && all.length > 1) return came.spot.edge.id;
      at = (came ?? all[0]).spot;
    }
    return undefined;
  }

  /**
   * Whether going back from where the train stands leads on: its tail has to be clear of the switch, or it would only
   * run back down the way it came.
   */
  private turnsHere() {
    if (this.track.deadEnd(this.head, SWITCHBACK) === null) return false;
    const tail = this.trail.find((c) => c.d >= this.travelled - this.length) ?? this.trail[0];
    const at: Spot = { ...tail.spot, dir: tail.spot.dir === 1 ? -1 : 1 }, back = this.cameBy(at);
    if (back === undefined) return false;
    const next = this.track.nextStop({ ...at, back }, 5000, this.served);
    return !!next && next.name !== this.before;
  }

  /** The automatic driver: keep to a sensible speed and stop with the front at each station's mark. */
  private drive(dt: number) {
    this.approach = null;
    if (this.wait > 0) {
      this.wait -= dt;
      this.notch = -4;
      // at a switchback the track stops just past the platform: go back from where the train stands, not further in
      if (this.wait <= 0 && this.mountain && this.speed === 0 && this.turnsHere()) {
        const from = this.served;
        if (this.reverse()) (this.served = from), (this.turned = true);
      }
      return;
    }
    // far enough to begin slowing from the fastest it runs
    const next = this.track.nextStop(this.middle, Math.max(1500, this.cruise ** 2 / (2 * this.slowing) + 500), this.served);
    const ahead = next ? next.distance : Infinity;
    // short of a train in front by twenty metres
    const allowed = Math.min(this.cruise, this.limit, Math.sqrt(2 * this.slowing * Math.max(0, Math.min(ahead, this.room - 20))));
    this.notch = this.speed > allowed + 0.3 ? -Math.min(BRAKE, 2 + Math.round((this.speed - allowed) * 2)) : this.speed < allowed - 1.5 ? 4 : 0;
    if (this.room <= 20) this.notch = -BRAKE;
    if (next && ahead < APPROACH && this.room > 20) {
      // down evenly to the mark, creeping the last of the way, so that it comes to rest without a jolt
      const held = Math.max(CREEP, Math.sqrt(2 * this.slowing * Math.max(0, ahead)));
      this.approach = this.speed > held ? Math.max(held, this.speed - 1.5 * dt) : Math.min(held, this.speed + 0.5 * dt);
      this.notch = -2;
    }
    if (next && ahead < 0.02 && this.speed <= CREEP * 2) {
      this.approach = null;
      this.speed = 0;
      this.before = this.served;
      this.served = next.name;
      this.turned = false;
      this.wait = 8;
    }
    // ease up to the end of the track, where a switchback turns the train round
    const end = this.mountain ? this.track.deadEnd(this.head, APPROACH) : null;
    if (end !== null && (!next || ahead > end)) {
      const held = Math.max(CREEP, Math.sqrt(2 * this.slowing * end));
      this.approach = this.speed > held ? Math.max(held, this.speed - 1.5 * dt) : Math.min(held, this.speed + 0.5 * dt);
      this.notch = -2;
    }
  }

  update(dt: number) {
    if (this.auto) this.drive(dt);
    else this.approach = null;
    const push = this.notch > 0 ? (this.notch / POWER) * 0.85 * Math.max(0.25, 1 - (this.speed / this.limit) ** 2) : 0;
    const brake = this.notch < 0 ? (-this.notch / BRAKE) * 1.25 : 0;
    this.speed = this.approach ?? Math.max(0, Math.min(this.limit, this.speed + (push - brake - (this.speed > 0 ? 0.015 : 0)) * dt));
    let step = this.speed * dt;
    while (step > 0) {
      const d = Math.min(step, 3);
      step -= d;
      const open = this.track.advance(this.head, d, this.steer);
      if (this.run[this.run.length - 1] !== this.head.edge.id && this.run.push(this.head.edge.id) > 40) this.run.shift();
      this.travelled += d;
      this.trail.push({ p: this.track.point(this.head.edge, this.head.s, { x: 0, y: 0, z: 0 }), spot: { ...this.head }, d: this.travelled });
      if (!open) {
        this.speed = 0;
        if (this.auto) {
          // a terminus can leave no room to come right up to the mark: where the track ends by it, that is the arrival
          const here = this.mountain ? this.track.nextStop(this.middle, 8, this.served) : null;
          const from = this.served;
          if (here && here.distance < 8) (this.served = here.name), (this.wait = 8), (this.turned = false);
          else if (this.reverse() && this.mountain) (this.wait = 5), (this.served = from);
        }
        break;
      }
    }
    if (this.head.edge.name) this.name = this.head.edge.name;
    // forget the trail well behind the tail
    if (this.trail.length > 40 && this.trail[20].d < this.travelled - this.length - 30) this.trail.splice(0, 20);
    this.place();
  }

  private place() {
    const a = { x: 0, y: 0, z: 0 }, b = { x: 0, y: 0, z: 0 };
    this.cars.forEach((car, i) => {
      const front = i * (this.car + GAP);
      this.along(front + 2.5, a);
      this.along(front + this.car - 2.5, b);
      const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, flat = Math.hypot(dx, dz) || 1;
      car.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      car.rotation.order = 'YXZ';
      car.rotation.set(-Math.atan2(dy, flat), Math.atan2(dx, dz), 0);
    });
  }
}
