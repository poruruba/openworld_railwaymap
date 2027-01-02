/**
 * Cars on the roads round the train. Each follows the road graph, keeping left and to one-way streets, choosing at
 * every junction. It slows for bends, queues behind the car in front, and waits for a train on a level crossing.
 * There are no signals. The driving is after that of CITY MAP (poruruba/openworld_citymap), without its physics.
 */
import * as THREE from './engine';
import { mergeGeometries } from './engine';
import type { Point } from './track';

/** The roads as points, raised `up` metres off the ground, and where one can drive from each. */
export interface RoadNet {
  x: number[];
  z: number[];
  up: number[];
  next: { to: number; width: number; rank: number; oneway: boolean }[][];
}
type Link = RoadNet['next'][number][number];

const NEAR = 500, GONE = 650, UNSEEN = 220; // metres from the train: where cars are, are dropped, and appear later on
const SPACING = 45; // metres of road to a car
const CRUISE = [8, 9, 11, 13, 17]; // m/s by rank of road
const CELL = 100;
// residential streets (rank 0) are only for the look of the town: no cars on them, and they make no room for more
const driven = (link: Link) => link.rank > 0;

interface Car {
  kind: number;
  slot: number;
  /** the point left, the one driven to, and the one after */
  a: number;
  b: number;
  c: number | null;
  link: Link; // a to b
  then: Link | null; // b to c
  side: number; // which lane, 0..1
  s: number; // metres along from a to b
  speed: number;
  pace: number; // this driver's share of the usual speed
  blocked: number;
  ignore: number;
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  slope: number;
}

/** Kinds of car: how often, size, and the boxes each is made of [width, height, length, y, z]. */
type Box = [number, number, number, number, number];
const KINDS: { share: number; max: number; length: number; paint: Box[]; glass: Box[]; dark: Box[]; colors: number[] }[] = [
  { // saloon
    share: 0.45, max: 90, length: 4.5,
    paint: [[1.76, 0.55, 4.5, 0.66, 0], [1.6, 0.07, 1.7, 1.48, -0.3]],
    glass: [[1.64, 0.52, 2.3, 1.19, -0.3]],
    dark: [[1.8, 0.62, 0.66, 0.31, 1.4], [1.8, 0.62, 0.66, 0.31, -1.4], [1.7, 0.24, 4.3, 0.42, 0]],
    colors: [0xf2f3f4, 0xf2f3f4, 0x1c1d20, 0xb7bcc2, 0x6d737b, 0x8e1b20, 0x1f3f73],
  },
  { // tall wagon
    share: 0.33, max: 70, length: 3.5,
    paint: [[1.48, 0.8, 3.4, 0.82, 0], [1.48, 0.1, 2.5, 1.79, -0.4]],
    glass: [[1.44, 0.52, 2.45, 1.48, -0.4]],
    dark: [[1.52, 0.56, 0.6, 0.28, 1.1], [1.52, 0.56, 0.6, 0.28, -1.1], [1.4, 0.22, 3.2, 0.4, 0]],
    colors: [0xf2f3f4, 0xb7bcc2, 0xe7d9b8, 0x9fc4d8, 0xd9a0ae, 0x1c1d20, 0x5d7f57],
  },
  { // truck: the cab is painted, the box behind it white
    share: 0.16, max: 40, length: 6.2,
    paint: [[2.1, 1.7, 1.5, 1.45, 2.3]],
    glass: [[2.12, 0.6, 0.9, 1.85, 2.62]],
    dark: [[2.2, 0.8, 0.8, 0.4, 2.2], [2.2, 0.8, 0.8, 0.4, -1.8], [1.9, 0.25, 6, 0.75, 0]],
    colors: [0xf2f3f4, 0x2f6fb5, 0x3d8b5a, 0xd8862b],
  },
  { // bus
    share: 0.06, max: 16, length: 10.5,
    paint: [[2.45, 1.0, 10.5, 1.05, 0], [2.45, 0.35, 10.5, 2.75, 0]],
    glass: [[2.42, 1.03, 10.4, 2.06, 0]],
    dark: [[2.5, 0.95, 0.95, 0.48, 3.4], [2.5, 0.95, 0.95, 0.48, -3.4]],
    colors: [0xe9e4d4, 0x3c8f67, 0xc8473d, 0x3f6fae],
  },
];
const TRUCK = 2;
const CARGO: Box = [2.2, 2.1, 4.1, 1.95, -0.95];

const merged = (boxes: Box[]) => mergeGeometries(boxes.map(([w, h, l, y, z]) => new THREE.BoxGeometry(w, h, l).toNonIndexed().translate(0, y, z)));

export class RoadCars {
  readonly group = new THREE.Group();
  readonly cars: Car[] = [];
  private free: number[][] = KINDS.map((k) => Array.from({ length: k.max }, (_v, i) => k.max - 1 - i));
  private meshes: THREE.InstancedMesh[][] = []; // by kind, one for each material
  private cells = new Map<string, number[]>(); // road points by 100 m square
  private head = new THREE.MeshStandardMaterial({ color: 0xfdf6d8, emissive: 0xfff2c0, emissiveIntensity: 0 });
  private tail = new THREE.MeshStandardMaterial({ color: 0x8a1210, emissive: 0xff2a20, emissiveIntensity: 0 });
  private dummy = new THREE.Object3D();
  private none = new THREE.Matrix4().makeScale(0, 0, 0); // what an unused place is drawn with
  private since = 1e9;
  private first = true;
  private wanted = 0;
  private points: number[] = []; // road points round the train

  constructor(
    private net: RoadNet,
    /** The height of the road surface at a place on it, heading (dx, dz). */
    private heightAt: (x: number, z: number, dx: number, dz: number, up: number, rank: number) => number,
  ) {
    net.next.forEach((links, v) => {
      if (!links.some(driven)) return;
      const key = `${Math.floor(net.x[v] / CELL)},${Math.floor(net.z[v] / CELL)}`;
      (this.cells.get(key) ?? this.cells.set(key, []).get(key)!).push(v);
    });
    const glass = new THREE.MeshStandardMaterial({ color: 0x1d2a38, roughness: 0.15, metalness: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.8 });
    const white = new THREE.MeshStandardMaterial({ color: 0xdfe2e4, roughness: 0.6 });
    const color = new THREE.Color();
    KINDS.forEach((kind, n) => {
      const paint = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.3 });
      const half = kind.length / 2, width = kind.paint[0][0], y = kind.paint[0][3];
      const lamps = (z: number) => mergeGeometries([-1, 1].map((s) => new THREE.BoxGeometry(0.34, 0.16, 0.06).toNonIndexed().translate(s * (width / 2 - 0.3), y, z)));
      const parts: [THREE.BufferGeometry, THREE.Material][] = [
        [merged(kind.paint), paint], [merged(kind.glass), glass], [merged(kind.dark), dark],
        [lamps(n === TRUCK ? 3.06 : half), this.head], [lamps(-half - 0.01), this.tail],
      ];
      if (n === TRUCK) parts.push([merged([CARGO]), white]);
      this.meshes.push(parts.map(([g, m], i) => {
        const mesh = new THREE.InstancedMesh(g, m, kind.max);
        mesh.castShadow = i === 0 || i === 5;
        mesh.receiveShadow = true;
        for (let slot = 0; slot < kind.max; slot++) {
          mesh.setMatrixAt(slot, this.none);
          if (i === 0) mesh.setColorAt(slot, color.set(kind.colors[Math.floor(Math.random() * kind.colors.length)]));
        }
        this.group.add(mesh);
        return mesh;
      }));
    });
  }

  /** Take every car off, for a new place. */
  clear() {
    while (this.cars.length) this.remove(this.cars.length - 1);
    this.first = true;
    this.since = 1e9;
  }

  private draw(car: Car) {
    this.dummy.position.set(car.x, car.y, car.z);
    this.dummy.rotation.set(-Math.atan(car.slope), Math.atan2(car.dx, car.dz), 0, 'YXZ');
    this.dummy.updateMatrix();
    for (const mesh of this.meshes[car.kind]) mesh.setMatrixAt(car.slot, this.dummy.matrix);
  }

  private remove(i: number) {
    const [car] = this.cars.splice(i, 1);
    for (const mesh of this.meshes[car.kind]) mesh.setMatrixAt(car.slot, this.none);
    this.free[car.kind].push(car.slot);
  }

  private length(a: number, b: number) {
    return Math.hypot(this.net.x[b] - this.net.x[a], this.net.z[b] - this.net.z[a]);
  }

  /** The way on from b, having come from a: mostly straight ahead, never straight back. */
  private choose(a: number, b: number): Link | null {
    const { x, z, next } = this.net, hx = x[b] - x[a], hz = z[b] - z[a], h = Math.hypot(hx, hz) || 1;
    let best: Link | null = null, score = Infinity;
    for (const link of next[b]) {
      if (link.to === a || !driven(link)) continue;
      const dx = x[link.to] - x[b], dz = z[link.to] - z[b], d = Math.hypot(dx, dz) || 1;
      const turn = Math.acos(Math.max(-1, Math.min(1, (hx * dx + hz * dz) / (h * d))));
      if (turn > 2.6) continue;
      const s = turn + Math.random() * 1.6;
      if (s < score) (best = link), (score = s);
    }
    return best;
  }

  /** The place at point v of a lane `left` metres to the left of the road's middle, coming from p and going on to q. */
  private corner(p: number | null, v: number, q: number | null, left: number): [number, number] {
    const { x, z } = this.net;
    // to the left of a heading (dx, dz), with x east and z south, is (dz, -dx)
    const normal = (a: number, b: number) => {
      const dx = x[b] - x[a], dz = z[b] - z[a], d = Math.hypot(dx, dz) || 1;
      return [dz / d, -dx / d];
    };
    const m = p === null ? null : normal(p, v), n = q === null ? null : normal(v, q);
    const u = m ?? n!, w = n ?? m!;
    const k = left / Math.max(0.9, 1 + u[0] * w[0] + u[1] * w[1]);
    return [x[v] + (u[0] + w[0]) * k, z[v] + (u[1] + w[1]) * k];
  }

  private lane(link: Link, side: number) {
    if (link.oneway) return link.width < 8 ? 0 : (side < 0.5 ? -1 : 1) * (link.width / 4);
    return link.width >= 12 ? link.width * (side < 0.5 ? 0.13 : 0.36) : link.width / 4;
  }

  /** Put the car where its place along the road says. */
  private locate(car: Car) {
    const left = this.lane(car.link, car.side);
    const [ax, az] = this.corner(null, car.a, car.b, left), [bx, bz] = this.corner(car.a, car.b, car.c, left);
    const length = this.length(car.a, car.b) || 1, t = car.s / length;
    car.x = ax + (bx - ax) * t;
    car.z = az + (bz - az) * t;
    const { x, z, up } = this.net, rx = (x[car.b] - x[car.a]) / length, rz = (z[car.b] - z[car.a]) / length;
    const ya = this.heightAt(x[car.a], z[car.a], rx, rz, up[car.a], car.link.rank);
    const yb = this.heightAt(x[car.b], z[car.b], rx, rz, up[car.b], car.link.rank);
    car.y = ya + (yb - ya) * t;
    car.slope = (yb - ya) / length;
    // face along the lane, turning over to the next stretch near the end of this one
    let dx = bx - ax, dz = bz - az;
    const d = Math.hypot(dx, dz) || 1;
    (dx /= d), (dz /= d);
    const turn = Math.min(1, Math.max(0, 1 - (length - car.s) / 6)) * 0.5;
    if (car.c !== null && turn > 0) {
      const ex = x[car.c] - x[car.b], ez = z[car.c] - z[car.b], e = Math.hypot(ex, ez) || 1;
      dx += (ex / e - dx) * turn;
      dz += (ez / e - dz) * turn;
    }
    const n = Math.hypot(dx, dz) || 1;
    car.dx += (dx / n - car.dx) * 0.3;
    car.dz += (dz / n - car.dz) * 0.3;
    const m = Math.hypot(car.dx, car.dz) || 1;
    (car.dx /= m), (car.dz /= m);
  }

  private add(focus: Point) {
    const { x, z, next } = this.net;
    let r = Math.random(), kind = 0;
    while (kind < KINDS.length - 1 && r >= KINDS[kind].share) r -= KINDS[kind++].share;
    if (!this.free[kind].length) return;
    const a = this.points[Math.floor(Math.random() * this.points.length)];
    const ways = next[a].filter(driven), link = ways[Math.floor(Math.random() * ways.length)];
    if (KINDS[kind].length > 10 && link.width < 7) return; // no buses down the narrow ones
    const d = Math.hypot(x[a] - focus.x, z[a] - focus.z);
    // the first ones may be close, as nobody has looked yet
    if (d < (this.first ? 0 : UNSEEN) || d > NEAR) return;
    if (this.cars.some((c) => Math.hypot(c.x - x[a], c.z - z[a]) < 16)) return;
    const then = this.choose(a, link.to), length = this.length(a, link.to) || 1;
    const car: Car = {
      kind, slot: this.free[kind].pop()!, a, b: link.to, c: then?.to ?? null, link, then, side: Math.random(), s: 0,
      speed: CRUISE[link.rank] * 0.7, pace: 0.85 + Math.random() * 0.3, blocked: 0, ignore: 0,
      x: 0, y: 0, z: 0, dx: (x[link.to] - x[a]) / length, dz: (z[link.to] - z[a]) / length, slope: 0,
    };
    this.locate(car);
    this.cars.push(car);
    this.draw(car);
  }

  /** The speed a car may be doing now, for what is ahead of it. */
  private allowed(car: Car, trains: Point[]) {
    let target = CRUISE[car.link.rank] * car.pace;
    const toEnd = this.length(car.a, car.b) - car.s;
    // slow enough to take the bend at the end of this stretch
    if (car.c !== null) {
      const { x, z } = this.net;
      const ex = x[car.c] - x[car.b], ez = z[car.c] - z[car.b], e = Math.hypot(ex, ez) || 1;
      const bend = Math.acos(Math.max(-1, Math.min(1, (car.dx * ex + car.dz * ez) / e)));
      if (bend > 0.35) target = Math.min(target, (bend > 1 ? 4 : bend > 0.6 ? 6 : 9) + Math.max(0, toEnd - 4) * 0.4);
    }
    const half = KINDS[car.kind].length / 2, reach = half + 5 + car.speed * 1.2;
    // a train across the road: stop short of it, but get out of the way if already on the crossing
    for (const p of trains) {
      if (Math.abs(p.y - car.y) > 2.5) continue;
      const rx = p.x - car.x, rz = p.z - car.z, ahead = rx * car.dx + rz * car.dz;
      if (ahead > half + 1.5 && ahead < reach + 8 && Math.abs(rx * car.dz - rz * car.dx) < 2.8) return 0;
    }
    if (car.ignore > 0) return Math.min(target, 3.5);
    const junction = toEnd < 16 && this.net.next[car.b].filter(driven).length > 2;
    for (const o of this.cars) {
      if (o === car) continue;
      const rx = o.x - car.x, rz = o.z - car.z;
      if (Math.abs(rx) > 40 || Math.abs(rz) > 40 || Math.abs(o.y - car.y) > 2.5) continue;
      const ahead = rx * car.dx + rz * car.dz, across = Math.abs(rx * car.dz - rz * car.dx), same = o.dx * car.dx + o.dz * car.dz;
      const room = ahead - half - KINDS[o.kind].length / 2;
      if (ahead > 0 && across < 1.8 && same > -0.3 && room < reach - half) target = Math.min(target, Math.max(0, (room - 2) * 0.8));
      // at a junction, give way to one crossing that is nearer to it
      else if (junction && o.b === car.b && Math.abs(same) < 0.7 && o.speed > 1.5 && toEnd > 5 && this.length(o.a, o.b) - o.s < Math.min(toEnd, 14)) target = 0;
    }
    return target;
  }

  /** `focus` is where the player is, `trains` are places along every train that moves. */
  update(dt: number, focus: Point, trains: Point[], night: number) {
    this.head.emissiveIntensity = night * 2;
    this.tail.emissiveIntensity = 0.25 + night * 1.5;
    if ((this.since += dt) > 1) {
      this.since = 0;
      // the road points round the train, and how many cars they have room for
      this.points = [];
      let metres = 0;
      for (let i = Math.floor((focus.x - NEAR) / CELL); i <= Math.floor((focus.x + NEAR) / CELL); i++)
        for (let j = Math.floor((focus.z - NEAR) / CELL); j <= Math.floor((focus.z + NEAR) / CELL); j++)
          for (const v of this.cells.get(`${i},${j}`) ?? []) {
            if (Math.hypot(this.net.x[v] - focus.x, this.net.z[v] - focus.z) > NEAR) continue;
            this.points.push(v);
            for (const link of this.net.next[v]) if (driven(link)) metres += this.length(v, link.to) * (link.oneway ? 1 : 0.5);
          }
      this.wanted = Math.min(180, Math.round(metres / SPACING));
    }
    if (this.points.length) {
      for (let tries = 0; this.cars.length < this.wanted && tries < (this.first ? 1500 : 4); tries++) this.add(focus);
      this.first = false;
    }

    for (let i = this.cars.length - 1; i >= 0; i--) {
      const car = this.cars[i];
      if (Math.hypot(car.x - focus.x, car.z - focus.z) > GONE) {
        this.remove(i);
        continue;
      }
      const target = this.allowed(car, trains);
      car.speed = target > car.speed ? Math.min(target, car.speed + 2.5 * dt) : Math.max(target, car.speed - 9 * dt);
      if (car.ignore > 0) car.ignore -= dt;
      // stuck for long (cars waiting for one another): edge through
      if (car.speed < 0.2 && car.ignore <= 0) {
        if ((car.blocked += dt) > 6) (car.blocked = 0), (car.ignore = 3);
      } else car.blocked = 0;
      car.s += car.speed * dt;
      let gone = false;
      for (let length = this.length(car.a, car.b); car.s >= length; length = this.length(car.a, car.b)) {
        if (!car.then) {
          gone = true; // the road ends here, or leaves what was downloaded
          break;
        }
        car.s -= length;
        (car.a = car.b), (car.b = car.then.to), (car.link = car.then);
        car.then = this.choose(car.a, car.b);
        car.c = car.then?.to ?? null;
      }
      if (gone) this.remove(i);
      else {
        this.locate(car);
        this.draw(car);
      }
    }
  }
}
