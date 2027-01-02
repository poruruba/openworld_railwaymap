/**
 * The land round the camera, one map tile (about 500 m) at a time: terrain under the aerial photo, the track on it,
 * the platforms and the buildings beside it. Tiles are built as they come near and thrown away again.
 */
import * as THREE from './engine';
import { mergeGeometries } from './engine';
import type { Area } from './area';
import { localRoad, noEdits, roadRaise, toLocal, type Edits } from './edits';
import { MOUNTAIN, platformHalf, type Edge, type Track } from './track';
import { canvasTexture, type Materials } from './textures';
import { lineColor } from './train';

const NEAR = 700, FAR = 2200; // metres: sharp photo and buildings within NEAR (buildings a bit beyond), ground out to FAR
const GRID = 48; // terrain squares along a tile
const PHOTO = 'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto';
const GAUGE = 1.067, STANDARD_GAUGE = 1.435;

interface Sample { e: Edge; k: number }
interface Tile {
  tx: number;
  ty: number;
  group: THREE.Group;
  disposables: { dispose(): void }[];
  sharp: boolean;
  city: THREE.Group | null;
  dead: boolean;
}

const photo = (url: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => done(img);
    img.onerror = () => done(null); // out to sea there is no tile
    img.src = url;
  });

/** Quads between two lines of points, u across and v along. */
function ribbon(a: number[], b: number[], v: number[], keep?: (i: number) => boolean) {
  const pos: number[] = [], uv: number[] = [];
  for (let i = 0; i + 1 < v.length; i++) {
    if (keep && !keep(i)) continue;
    const p = i * 3, q = p + 3;
    for (const [line, o] of [[a, p], [b, p], [b, q], [a, p], [b, q], [a, q]] as const) pos.push(line[o], line[o + 1], line[o + 2]);
    uv.push(0, v[i], 1, v[i], 1, v[i + 1], 0, v[i], 1, v[i + 1], 0, v[i + 1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** How far from the middle of the track the edge of a platform is. */
const PLATFORM_EDGE = 1.8;
export class Scenery {
  readonly group = new THREE.Group();
  private tiles = new Map<string, Tile>();
  private samples = new Map<string, Sample[]>(); // track samples by tile, and a 20 m grid for the neighbourhood
  private near = new Map<string, Sample[]>();
  private sincePlan = 1e9;
  private queue: (() => void)[] = [];
  buildings = 0;
  private signs = new Map<string, THREE.Material>(); // one picture for each station and line colour

  private removed: [number, number][];
  private roadEdits: ReturnType<typeof localRoad>[];
  private halts: { x: number; z: number }[]; // where trains call

  constructor(private area: Area, private track: Track, private mat: Materials, edits: Edits = noEdits()) {
    this.removed = edits.removed.map((p) => toLocal(area, p));
    this.roadEdits = edits.road.map((e) => localRoad(area, e));
    this.halts = track.edges.flatMap((e) => e.stops.map((q) => track.point(e, q.s, { x: 0, y: 0, z: 0 })));
    for (const e of track.edges)
      for (let k = 0; k < e.x.length; k++) {
        const [tx, ty] = area.tileAt(e.x[k], e.z[k]);
        this.push(this.samples, `${tx}_${ty}`, { e, k });
        this.push(this.near, `${Math.floor(e.x[k] / 20)},${Math.floor(e.z[k] / 20)}`, { e, k });
      }
  }

  private push(map: Map<string, Sample[]>, key: string, v: Sample) {
    const list = map.get(key);
    if (list) list.push(v);
    else map.set(key, [v]);
  }

  /** Track samples within `r` metres of (x, z). */
  private around(x: number, z: number, r: number, each: (s: Sample, d: number) => void) {
    for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++)
      for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++)
        for (const s of this.near.get(`${i},${j}`) ?? []) {
          const d = Math.hypot(s.e.x[s.k] - x, s.e.z[s.k] - z);
          if (d <= r) each(s, d);
        }
  }

  /** The ground as drawn: cut down wherever it would cover track that is not in a tunnel. */
  ground(x: number, z: number) {
    let h = this.area.height(x, z);
    this.around(x, z, 16, ({ e, k }, d) => {
      const bed = e.y[k] - (e.street ? 0.12 : 0.6);
      if (this.area.height(e.x[k], e.z[k]) - bed > 7) return; // deep enough to stay covered
      h = Math.min(h, bed + Math.max(0, d - 11) * 0.8);
    });
    return h;
  }

  /** How far off the nearest other track at the same height is on one side (1 or -1 along the normal), or 0 for none. */
  private beside(e: Edge, k: number, [nx, nz]: number[], side: number) {
    let near = 0;
    this.around(e.x[k], e.z[k], 7.5, (o) => {
      if (o.e === e || Math.abs(o.e.y[o.k] - e.y[k]) > 1.2) return;
      const dx = o.e.x[o.k] - e.x[k], dz = o.e.z[o.k] - e.z[k], across = (dx * nx + dz * nz) * side;
      if (across > 0.3 && across < 7 && Math.abs(dz * nx - dx * nz) <= 2.6 && (!near || across < near)) near = across;
    });
    return near;
  }

  /**
   * On which side of a piece of track its platform goes and how wide it is there, or null for none: on the left where it
   * can, as trains here keep left, narrowed to stay clear of the trains on a neighbouring track.
   */
  private platformAt(e: Edge, k: number) {
    // any of the piece to the next sample within a platform's reach (a tram stop is cut to its length where it is drawn)
    if (k + 1 >= e.x.length || !e.bays.some((q) => (e.tram ? e.s[k + 1] > q.s - platformHalf(e) && e.s[k] < q.s + platformHalf(e) : Math.abs(e.s[k] - q.s) <= platformHalf(e)))) return null;
    let best: { side: number; width: number } | null = null;
    for (const side of [1, -1]) {
      const room = this.room(e, k, side);
      // a tram stop is one size: it is there or it is not. A train reaches 1.5 m to each side of its track
      const width = e.tram ? (room >= 4.3 ? 1.6 : 0) : Math.min(2.8, room - 1.6 - PLATFORM_EDGE);
      if (width >= (e.tram ? 1.6 : 0.8) && (!best || width > best.width)) best = { side, width };
    }
    // the end of a dead-end track runs alongside nothing, so the room does not tell of it: none on top of one
    return best && MOUNTAIN.test(e.name) && this.covers(e, k, best) ? null : best;
  }

  /** Whether a platform on this piece would lie over another track. */
  private covers(e: Edge, k: number, { side, width }: { side: number; width: number }) {
    const dx = e.x[k + 1] - e.x[k], dz = e.z[k + 1] - e.z[k], d = Math.hypot(dx, dz) || 1, off = PLATFORM_EDGE + width / 2;
    let hit = false;
    // beside a running track its neighbour is 3 m off or more; where a track just stops, its buffers need room too
    this.around(e.x[k] + dx / 2 + (dz / d) * side * off, e.z[k] + dz / 2 - (dx / d) * side * off, width / 2 + 3.5, (o, far) => {
      if (o.e === e || Math.abs(o.e.y[o.k] - e.y[k]) >= 3) return;
      const end = o.k === 0 || o.k === o.e.x.length - 1;
      if (far < width / 2 + 1.2 || (end && !this.track.branches({ edge: o.e, s: o.k === 0 ? 0 : o.e.length, dir: o.k === 0 ? -1 : 1 }).length)) hit = true;
    });
    return hit;
  }

  /**
   * Whether a roof `half` metres each way from (x, z) would stand in another track: beside it, or on a viaduct a little
   * above, which the platform below does not have to keep clear of but its roof does.
   */
  private roofHits(e: Edge, k: number, x: number, z: number, half: number) {
    let hit = false;
    this.around(x, z, half + 8, ({ e: o, k: j }) => {
      if (hit || o === e || j + 1 >= o.x.length) return;
      const dy = o.y[j] - e.y[k];
      if (dy < -2 || dy > 9) return;
      const ax = o.x[j], az = o.z[j], dx = o.x[j + 1] - ax, dz = o.z[j + 1] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      // a train reaches 1.5 m to each side of its track
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < half + 1.4) hit = true;
    });
    return hit;
  }

  /** How far to one side of a piece of track the nearest other track at about its height comes (up to 8 m). */
  private room(e: Edge, k: number, side: number) {
    const dx = e.x[k + 1] - e.x[k], dz = e.z[k + 1] - e.z[k], d = Math.hypot(dx, dz) || 1;
    const ax = dx / d, az = dz / d, nx = az * side, nz = -ax * side, mx = e.x[k] + dx / 2, mz = e.z[k] + dz / 2;
    let room = 8;
    this.around(mx, mz, 30, ({ e: o, k: j }) => {
      if (o === e || j + 1 >= o.x.length || Math.abs(o.y[j] - e.y[k]) >= 3) return;
      // the part of the other piece that runs alongside this one, as distances along and across
      const [p, q] = [j, j + 1].map((i) => [(o.x[i] - mx) * ax + (o.z[i] - mz) * az, (o.x[i] - mx) * nx + (o.z[i] - mz) * nz]);
      const span = q[0] - p[0];
      let from = 0, to = 1;
      if (Math.abs(span) > 1e-6) {
        const u = (-d / 2 - p[0]) / span, v = (d / 2 - p[0]) / span;
        from = Math.max(0, Math.min(u, v));
        to = Math.min(1, Math.max(u, v));
      } else if (Math.abs(p[0]) > d / 2) return;
      if (from > to) return;
      const l0 = p[1] + (q[1] - p[1]) * from, l1 = p[1] + (q[1] - p[1]) * to;
      // under 0.35 m all along, it is this track carrying on, or one on the far side
      if (Math.max(l0, l1) > 0.35) room = Math.min(room, Math.max(0, Math.min(l0, l1)));
    });
    return room;
  }

  /** Whether a wall on one side would stand where trains on another track run: one joining or parting at another height. */
  private inTheWay(e: Edge, k: number, [nx, nz]: number[], side: number) {
    let hit = false;
    this.around(e.x[k], e.z[k], 5, (o) => {
      const dy = o.e.y[o.k] - e.y[k];
      if (o.e === e || dy < -5 || dy > 0.6) return;
      const dx = o.e.x[o.k] - e.x[k], dz = o.e.z[o.k] - e.z[k], across = (dx * nx + dz * nz) * side;
      if (across > 0.5 && across < 4.1 && Math.abs(dz * nx - dx * nz) <= 2.6) hit = true;
    });
    return hit;
  }

  /**
   * How far out on one side a wall across the line at a sample may reach, up to `reach`, without standing where a train
   * on another track runs: the wall's foot and top are `from` and `to` metres above this rail.
   */
  private clearTo(e: Edge, k: number, [nx, nz]: number[], side: number, reach: number, from: number, to: number) {
    let out = reach;
    this.around(e.x[k], e.z[k], reach + 6, ({ e: o, k: j }) => {
      const dy = o.y[j] - e.y[k];
      if (o === e || dy + 4.3 < from || dy + 0.3 > to) return;
      const dx = o.x[j] - e.x[k], dz = o.z[j] - e.z[k], across = (dx * nx + dz * nz) * side;
      if (across > 0.5 && Math.abs(dz * nx - dx * nz) <= 3) out = Math.min(out, across - 1.9);
    });
    return out;
  }

  /** Whether a pier at a sample would stand on a track running underneath. */
  private overTrack(e: Edge, k: number) {
    let hit = false;
    const x = e.x[k], z = e.z[k];
    this.around(x, z, 8, ({ e: o, k: j }) => {
      if (o === e || j + 1 >= o.x.length || o.y[j] > e.y[k] - 1.5) return;
      // how near the piece of track from this sample to the next comes
      const ax = o.x[j], az = o.z[j], bx = o.x[j + 1] - ax, bz = o.z[j + 1] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)));
      if (Math.hypot(ax + bx * t - x, az + bz * t - z) < 2.8) hit = true;
    });
    return hit;
  }

  /** Whether pieces of the town are still waiting to be built. */
  get busy() {
    return this.queue.length > 0;
  }

  /** Let go of everything that was built. */
  dispose() {
    for (const [key, t] of this.tiles) this.drop(key, t);
    this.queue = [];
  }

  update(dt: number, camera: THREE.Vector3) {
    this.sincePlan += dt;
    // one piece of building work a frame, so that nothing stutters
    this.queue.shift()?.();
    if (this.sincePlan < 0.5) return;
    this.sincePlan = 0;
    const [cx, cy] = this.area.tileAt(camera.x, camera.z), want = new Map<string, { tx: number; ty: number; d: number }>();
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const b = this.area.tileBounds(cx + i, cy + j);
        const d = Math.hypot(Math.max(b.x0 - camera.x, 0, camera.x - b.x1), Math.max(b.z0 - camera.z, 0, camera.z - b.z1));
        if (d < FAR && Math.abs(b.x0) < this.area.half && Math.abs(b.z0) < this.area.half) want.set(`${cx + i}_${cy + j}`, { tx: cx + i, ty: cy + j, d });
      }
    for (const [key, t] of this.tiles) if (!want.has(key)) this.drop(key, t);
    for (const [key, { tx, ty, d }] of [...want].sort((a, b) => a[1].d - b[1].d)) {
      let t = this.tiles.get(key);
      if (!t) {
        t = { tx, ty, group: new THREE.Group(), disposables: [], sharp: false, city: null, dead: false };
        this.tiles.set(key, t);
        this.group.add(t.group);
        const made = t;
        this.queue.push(() => !made.dead && this.land(made));
      }
      if (d < NEAR && !t.sharp) {
        t.sharp = true;
        const made = t;
        this.queue.push(() => !made.dead && this.city(made));
      }
    }
  }

  private drop(key: string, t: Tile) {
    t.dead = true;
    this.group.remove(t.group);
    for (const d of t.disposables) d.dispose();
    this.tiles.delete(key);
  }

  private mesh(t: Tile, g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = t.group, shadow = false) {
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    mesh.castShadow = shadow;
    to.add(mesh);
    t.disposables.push(g);
    return mesh;
  }

  /**
   * The terrain's squares are much wider than a tunnel mouth: between ground dug down to the track and ground left
   * above it they make a slope through the space the train needs. Those triangles are cut into small ones, and the
   * small ones in the way are left out.
   */
  private opened(pos: Float32Array, uv: Float32Array, idx: Uint32Array) {
    const P = Array.from(pos), U = Array.from(uv), I: number[] = [];
    const CUT = 8;
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
      const mix = (from: Float32Array, size: number, u: number, v: number) =>
        Array.from({ length: size }, (_v, m) => from[a * size + m] * (1 - u - v) + from[b * size + m] * u + from[c * size + m] * v);
      const mid = mix(pos, 3, 1 / 3, 1 / 3);
      // the track near this triangle
      const near: Sample[] = [];
      this.around(mid[0], mid[2], 16, (o) => near.push(o));
      const low = Math.min(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1]), high = Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1]);
      const at = near.filter(({ e, k }) => high > e.y[k] - 0.5 && low < e.y[k] + 5.5);
      const blocks = (x: number, y: number, z: number) => at.some(({ e, k }) => {
        if (k + 1 >= e.x.length) return false;
        const ax = e.x[k], az = e.z[k], bx = e.x[k + 1] - ax, bz = e.z[k + 1] - az;
        const f = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)));
        const rail = e.y[k] + (e.y[k + 1] - e.y[k]) * f;
        return y > rail - 0.05 && y < rail + 5.2 && Math.hypot(ax + bx * f - x, az + bz * f - z) < 2.5;
      });
      const small: number[][][] = [];
      let hit = false;
      if (at.length)
        for (let i = 0; i < CUT; i++)
          for (let j = 0; i + j < CUT; j++) {
            const corners = [[[i, j], [i + 1, j], [i, j + 1]], ...(i + j < CUT - 1 ? [[[i + 1, j], [i + 1, j + 1], [i, j + 1]]] : [])];
            for (const tri of corners) {
              const uvs = tri.map(([u, v]) => [u / CUT, v / CUT]);
              const [x, y, z] = mix(pos, 3, (uvs[0][0] + uvs[1][0] + uvs[2][0]) / 3, (uvs[0][1] + uvs[1][1] + uvs[2][1]) / 3);
              if (blocks(x, y, z)) hit = true;
              else small.push(uvs);
            }
          }
      if (!hit) {
        I.push(a, b, c);
        continue;
      }
      for (const tri of small)
        for (const [u, v] of tri) {
          I.push(P.length / 3);
          P.push(...mix(pos, 3, u, v));
          U.push(...mix(uv, 2, u, v));
        }
    }
    return { pos: new Float32Array(P), uv: new Float32Array(U), idx: new Uint32Array(I) };
  }

  /** Below the drawn ground at a place: under the lowest corner of the square of the ground mesh it lies in. */
  private footing(x: number, z: number) {
    const [tx, ty] = this.area.tileAt(x, z), b = this.area.tileBounds(tx, ty), w = (b.x1 - b.x0) / GRID, d = (b.z1 - b.z0) / GRID;
    // one answer for each square of the mesh, asked for again and again: kept
    const square = `${tx},${ty},${Math.floor((x - b.x0) / w)},${Math.floor((z - b.z0) / d)}`, known = this.feet.get(square);
    if (known !== undefined) return known;
    const x0 = b.x0 + Math.floor((x - b.x0) / w) * w, z0 = b.z0 + Math.floor((z - b.z0) / d) * d;
    const low = Math.min(this.ground(x0, z0), this.ground(x0 + w, z0), this.ground(x0, z0 + d), this.ground(x0 + w, z0 + d)) - 0.5;
    this.feet.set(square, low);
    return low;
  }
  private feet = new Map<string, number>();

  /**
   * How low a wall from a to b may reach, of a building that stands from `base` up: over a tunnel, and wherever track
   * runs underneath, only to the roof over the trains.
   */
  private overRoof(ax: number, az: number, bx: number, bz: number, base: number) {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    let low = -Infinity;
    this.around((ax + bx) / 2, (az + bz) / 2, Math.sqrt(l2) / 2 + 3.5, ({ e, k }) => {
      // neither drawn as a tunnel here nor passing under the building
      if (e.y[k] - this.area.height(e.x[k], e.z[k]) >= -6 && e.y[k] + 4.5 > base) return;
      const u = Math.max(0, Math.min(1, ((e.x[k] - ax) * dx + (e.z[k] - az) * dz) / l2));
      if (Math.hypot(ax + dx * u - e.x[k], az + dz * u - e.z[k]) < 3.5) low = Math.max(low, e.y[k] + 5);
    });
    return low;
  }

  /** Terrain and track. */
  private land(t: Tile) {
    const b = this.area.tileBounds(t.tx, t.ty), n = GRID + 1;
    const pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = new Uint32Array(GRID * GRID * 6);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = b.x0 + ((b.x1 - b.x0) * i) / GRID, z = b.z0 + ((b.z1 - b.z0) * j) / GRID, o = j * n + i;
        pos.set([x, this.ground(x, z), z], o * 3);
        uv.set([i / GRID, 1 - j / GRID], o * 2);
      }
    for (let j = 0, k = 0; j < GRID; j++)
      for (let i = 0; i < GRID; i++) {
        const a = j * n + i, c = a + n;
        idx.set([a, c, a + 1, a + 1, c, c + 1], k);
        k += 6;
      }
    const open = this.opened(pos, uv, idx);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(open.pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(open.uv, 2));
    g.setIndex(new THREE.BufferAttribute(open.idx, 1));
    g.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({ color: 0x8a8f80, roughness: 1 });
    this.mesh(t, g, material);
    t.disposables.push(material);
    this.drape(t, material, false);
    this.rails(t);
  }

  /** Put the aerial photo on a tile: its own picture from afar, sixteen sharper ones pieced together close by. */
  private async drape(t: Tile, material: THREE.MeshStandardMaterial, sharp: boolean) {
    const zoom = sharp ? 18 : 16, n = 2 ** (zoom - 16);
    const pictures = await Promise.all(Array.from({ length: n * n }, (_v, k) => photo(`${PHOTO}/${zoom}/${t.tx * n + (k % n)}/${t.ty * n + Math.floor(k / n)}.jpg`)));
    if (t.dead || pictures.every((p) => !p)) return;
    const c = document.createElement('canvas');
    c.width = c.height = 256 * n;
    const g = c.getContext('2d')!;
    g.fillStyle = '#5c7385';
    g.fillRect(0, 0, c.width, c.height);
    pictures.forEach((p, k) => p && g.drawImage(p, (k % n) * 256, Math.floor(k / n) * 256));
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    t.disposables.push(map);
    // the material is made anew: the renderer keeps what it first saw of one
    const fresh = new THREE.MeshStandardMaterial({ map, roughness: 1 });
    t.disposables.push(fresh);
    (t.group.children[0] as THREE.Mesh).material = fresh;
  }

  private rails(t: Tile) {
    // runs of consecutive samples of each edge that fall on this tile, joined to the sample after
    const runs = new Map<Edge, number[]>();
    for (const { e, k } of this.samples.get(`${t.tx}_${t.ty}`) ?? []) (runs.get(e) ?? runs.set(e, []).get(e)!).push(k);
    const bed: THREE.BufferGeometry[] = [], steel: THREE.BufferGeometry[] = [], deck: THREE.BufferGeometry[] = [];
    const tunnelWall: THREE.BufferGeometry[] = [], tunnelRoof: THREE.BufferGeometry[] = [], tunnelFloor: THREE.BufferGeometry[] = [];
    const darkWall: THREE.BufferGeometry[] = [], darkRoof: THREE.BufferGeometry[] = [], darkFloor: THREE.BufferGeometry[] = [], darkBed: THREE.BufferGeometry[] = [];
    const longBed: THREE.BufferGeometry[] = [], darkLongBed: THREE.BufferGeometry[] = [], gravel: THREE.BufferGeometry[] = [];
    const piers: { e: Edge; k: number; turn: number; stone: boolean }[] = [];
    for (const [e, ks] of runs) {
      for (let from = 0; from < ks.length; ) {
        let to = from;
        while (to + 1 < ks.length && ks[to + 1] === ks[to] + 1) to++;
        const first = ks[from], last = Math.min(e.x.length - 1, ks[to] + 1);
        from = to + 1;
        if (last <= first) continue;
        const ids = Array.from({ length: last - first + 1 }, (_v, i) => first + i);
        const normal = ids.map((k) => {
          const a = Math.max(0, k - 1), c = Math.min(e.x.length - 1, k + 1), d = Math.hypot(e.x[c] - e.x[a], e.z[c] - e.z[a]) || 1;
          return [(e.z[c] - e.z[a]) / d, -(e.x[c] - e.x[a]) / d];
        });
        const side = (off: number, dy: number) => ids.flatMap((k, i) => [e.x[k] + normal[i][0] * off, e.y[k] + dy, e.z[k] + normal[i][1] * off]);
        const v = ids.map((k) => e.s[k] / 2.4);
        const clear = ids.map((k) => e.y[k] - this.area.height(e.x[k], e.z[k]));
        const under = (i: number) => clear[i] < -6 && clear[i + 1] < -6;
        // in a tunnel and away from any station: the light is low there
        const far = ids.map((k) => this.halts.every((h) => Math.hypot(h.x - e.x[k], h.z - e.z[k]) > 160));
        const lit = (i: number) => under(i) && !far[i], dark = (i: number) => under(i) && far[i];
        // on a mountain line and a tramway the sides are the ballast, no wider than the bed
        const mountain = MOUNTAIN.test(e.name) || e.tram, ballasted = mountain && !e.bridge, verge = mountain ? 1.75 : e.shinkansen ? 2.3 : 2;
        // what is concrete elsewhere is the colour of ballast on a mountain line, away from its bridges
        const skin = mountain && !e.bridge ? gravel : deck;
        if (!e.street) {
          (e.shinkansen ? longBed : bed).push(ribbon(side(1.7, -0.3), side(-1.7, -0.3), v, (i) => !dark(i)));
          (e.shinkansen ? darkLongBed : darkBed).push(ribbon(side(1.7, -0.3), side(-1.7, -0.3), v, dark));
        }
        for (const s of [-1, 1]) {
          const c = (s * (e.shinkansen ? STANDARD_GAUGE : GAUGE)) / 2;
          steel.push(ribbon(side(c + 0.035, 0), side(c - 0.035, 0), v), ribbon(side(c + 0.035, 0), side(c + 0.06, -0.16), v), ribbon(side(c - 0.035, 0), side(c - 0.06, -0.16), v));
        }
        const raised = (i: number) => clear[i] > 1.6 || clear[i + 1] > 1.6;
        // where another track runs a little lower close by, the shoulder and the deck go down under its ballast, or they
        // would lie over it. Its height is taken along the line from sample to sample, as the samples are far apart
        const drop = ids.map((k) => {
          let low = e.y[k];
          this.around(e.x[k], e.z[k], 12, ({ e: o, k: j }) => {
            if (o === e || j + 1 >= o.x.length) return;
            const ax = o.x[j], az = o.z[j], dx = o.x[j + 1] - ax, dz = o.z[j + 1] - az;
            const f = Math.max(0, Math.min(1, ((e.x[k] - ax) * dx + (e.z[k] - az) * dz) / (dx * dx + dz * dz || 1)));
            const y = o.y[j] + (o.y[j + 1] - o.y[j]) * f;
            if (y < low && e.y[k] - y < 2.5 && Math.hypot(ax + dx * f - e.x[k], az + dz * f - e.z[k]) < 5) low = y;
          });
          return e.y[k] - low;
        });
        // and no two neighbouring samples far apart in it, so that the piece between them is low enough as well
        const sunk = drop.map((d, i) => Math.max(d, drop[i - 1] ?? 0, drop[i + 1] ?? 0));
        // track a little off the ground, too low for piers: walls close what would be seen under it
        // A mountain line is cut into its slope and stands out from it by turns: it has the shoulder all the way
        const above = mountain ? -6 : 0.8;
        const low = (i: number) => (clear[i] > above || clear[i + 1] > above) && clear[i] <= 2.4 && clear[i + 1] <= 2.4;
        if (!e.street && ids.some((_k, i) => i + 1 < ids.length && low(i))) {
          for (const s of [1, -1]) {
            const next = ids.map((k, i) => this.beside(e, k, normal[i], s));
            // out to the edge, or half way to a track alongside
            const off = ids.map((_k, i) => s * (next[i] ? next[i] / 2 + 0.05 : verge));
            const line = (y: (k: number, x: number, z: number, i: number) => number) => ids.flatMap((k, i) => {
              const x = e.x[k] + normal[i][0] * off[i], z = e.z[k] + normal[i][1] * off[i];
              return [x, y(k, x, z, i), z];
            });
            // the shoulder, level with the underside of the ballast
            (mountain ? gravel : deck).push(ribbon(ids.flatMap((k, i) => [e.x[k], e.y[k] - 0.38 - sunk[i], e.z[k]]), line((k, _x, _z, i) => e.y[k] - 0.38 - sunk[i]), v, (i) => low(i) && !raised(i)));
            // and the wall, from the shoulder, or from under the deck where there is one
            const from = line((k) => e.y[k] - (e.y[k] - this.area.height(e.x[k], e.z[k]) > 1.6 ? 1.6 : 0.34));
            const to = line((k, x, z) => Math.min(e.y[k] - 1.6, this.footing(x, z)));
            (mountain ? gravel : deck).push(ribbon(from, to, v, (i) => low(i) && !(next[i] && next[i + 1]) && !this.inTheWay(e, ids[i], normal[i], s) && !this.inTheWay(e, ids[i + 1], normal[i + 1], s)));
          }
        }
        if (ids.some((_k, i) => clear[i] > 1.6)) {
          // tracks side by side share one deck: it is widened to meet the neighbour's, and walled only on the outside
          const next = [1, -1].map((s) => ids.map((k, i) => this.beside(e, k, normal[i], s)));
          const edgeOf = (j: number, s: number, dy: number) => ids.flatMap((k, i) => {
            const off = s * Math.max(verge, next[j][i] / 2 + 0.05);
            return [e.x[k] + normal[i][0] * off, e.y[k] + dy - sunk[i], e.z[k] + normal[i][1] * off];
          });
          for (const dy of [-0.45, -1.6]) skin.push(ribbon(edgeOf(0, 1, dy), edgeOf(1, -1, dy), v, raised));
          [1, -1].forEach((s, j) => skin.push(ribbon(side(s * verge, e.shinkansen ? 0.6 : mountain ? -0.3 : 0.3), side(s * verge, -1.6), v, (i) => raised(i) && !(next[j][i] && next[j][i + 1]) && !this.inTheWay(e, ids[i], normal[i], s) && !this.inTheWay(e, ids[i + 1], normal[i + 1], s))));
          ids.forEach((k, i) => {
            if (k % 5 !== 0 || clear[i] <= 2.4 || this.overTrack(e, k)) return;
            piers.push({ e, k, turn: Math.atan2(normal[i][0], normal[i][1]) + Math.PI / 2, stone: skin === gravel });
          });
        }
        if (ids.some((_k, i) => clear[i] < -6)) {
          const along = ids.map((k) => e.s[k] / 12);
          tunnelRoof.push(ribbon(side(2.6, 4.9), side(-2.6, 4.9), along, lit));
          tunnelFloor.push(ribbon(side(2.6, -0.42), side(-2.6, -0.42), along, lit));
          darkRoof.push(ribbon(side(2.6, 4.9), side(-2.6, 4.9), along, dark));
          darkFloor.push(ribbon(side(2.6, -0.42), side(-2.6, -0.42), along, dark));
          for (const s of [-1, 1]) {
            const wall = (i: number) => under(i) && !this.inTheWay(e, ids[i], normal[i], s);
            tunnelWall.push(ribbon(side(s * 2.6, -0.42), side(s * 2.6, 4.9), along, (i) => wall(i) && !far[i]));
            darkWall.push(ribbon(side(s * 2.6, -0.42), side(s * 2.6, 4.9), along, (i) => wall(i) && far[i]));
          }
        }
        // the face round each mouth, which hides the ragged edge of the opened ground
        const covered = (k: number) => k >= 0 && k + 1 < e.x.length &&
          e.y[k] - this.area.height(e.x[k], e.z[k]) < -6 && e.y[k + 1] - this.area.height(e.x[k + 1], e.z[k + 1]) < -6;
        ids.forEach((k, i) => {
          if (i + 1 >= ids.length || k === 0 || covered(k) === covered(k - 1)) return;
          const quad = (x0: number, x1: number, y0: number, y1: number) => {
            const at = (off: number, dy: number) => [e.x[k] + normal[i][0] * off, e.y[k] + dy, e.z[k] + normal[i][1] * off];
            deck.push(ribbon([...at(x0, y0), ...at(x0, y1)], [...at(x1, y0), ...at(x1, y1)], [0, 1]));
          };
          const [left, right] = [-1, 1].map((s) => Math.max(0, this.clearTo(e, k, normal[i], s, 2.6, 4.9, 7.2)));
          quad(-left, right, 4.9, 7.2);
          for (const s of [-1, 1]) {
            const out = this.clearTo(e, k, normal[i], s, 6, -0.4, 7.2);
            if (out > 2.7 && !this.inTheWay(e, k, normal[i], s) && !this.beside(e, k, normal[i], s)) quad(s * 2.6, s * out, -0.4, 7.2);
          }
        });
      }
    }
    for (const [parts, m, shadow] of [[bed, this.mat.bed, false], [steel, this.mat.steel, false], [deck, this.mat.deck, true], [tunnelWall, this.mat.tunnelWall, false], [tunnelRoof, this.mat.tunnelRoof, false], [tunnelFloor, this.mat.tunnelFloor, false], [darkWall, this.mat.darkWall, false], [darkRoof, this.mat.darkRoof, false], [darkFloor, this.mat.darkFloor, false], [darkBed, this.mat.darkBed, false], [longBed, this.mat.longBed, false], [darkLongBed, this.mat.darkLongBed, false], [gravel, this.mat.gravel, false]] as const) {
      const drawn = parts.filter((g) => g.getAttribute('position')!.count);
      if (!drawn.length) continue;
      this.mesh(t, mergeGeometries(drawn), m, t.group, shadow);
      for (const g of parts) g.dispose();
    }
    if (piers.length) void this.piers(t, piers);
  }

  /** The piers under a raised track, leaving out those that would stand in a road. */
  private async piers(t: Tile, wanted: { e: Edge; k: number; turn: number; stone: boolean }[]) {
    // a road beside the tile's edge is listed with the tile next door
    const near = await Promise.all([-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => this.area.tile('roads', t.tx + i, t.ty + j) as Promise<number[][]>)));
    if (t.dead) return;
    const ways = near.flatMap((list) => (Array.isArray(list) ? list : []));
    const inRoad = (x: number, z: number, deck: number) => ways.some(([w, rank, ...p]) => {
      const reach = w / 20 + 1.2; // half the road, and most of the pier
      for (let i = 0; i + 5 < p.length; i += 3) {
        const ax = p[i] / 10, az = p[i + 1] / 10, dx = p[i + 3] / 10 - ax, dz = p[i + 4] / 10 - az;
        const f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        // a road that runs above the deck is none of the pier's concern
        if (Math.hypot(ax + dx * f - x, az + dz * f - z) < reach && this.roadHeight(x, z, dx, dz, p[i + 2] / 10, rank) < deck - 1.5) return true;
      }
      return false;
    });
    for (const stone of [false, true]) {
      const parts = wanted.filter((q) => q.stone === stone && !inRoad(q.e.x[q.k], q.e.z[q.k], q.e.y[q.k])).map(({ e, k, turn }) => {
        // from under the deck down into the ground as it is drawn, which by a river or a cutting is below the land's own height
        const h = e.y[k] - 1.4 - this.footing(e.x[k], e.z[k]), pier = new THREE.BoxGeometry(1.4, h, 3).toNonIndexed();
        pier.rotateY(turn);
        return pier.translate(e.x[k], e.y[k] - 1.6 - h / 2 + 0.2, e.z[k]);
      });
      if (!parts.length) continue;
      this.mesh(t, mergeGeometries(parts), stone ? this.mat.gravel : this.mat.deck, t.group, true);
      for (const g of parts) g.dispose();
    }
  }

  /** Close by: the sharp photo, platforms and buildings. */
  private async city(t: Tile) {
    const terrain = t.group.children[0] as THREE.Mesh;
    if (terrain) this.drape(t, terrain.material as THREE.MeshStandardMaterial, true);
    this.platforms(t);
    const ways: number[][] = await this.area.tile('roads', t.tx, t.ty);
    if (!t.dead && Array.isArray(ways)) this.queue.push(() => !t.dead && this.roads(t, ways));
    const list: number[][] = await this.area.tile('buildings', t.tx, t.ty);
    if (!t.dead && Array.isArray(list)) this.queue.push(() => !t.dead && this.houses(t, list));
  }

  /** The ground as its mesh draws it, but not dug out for the track: a road carries on over a cutting. */
  private surface(x: number, z: number) {
    const [tx, ty] = this.area.tileAt(x, z), b = this.area.tileBounds(tx, ty);
    const u = ((x - b.x0) / (b.x1 - b.x0)) * GRID, v = ((z - b.z0) / (b.z1 - b.z0)) * GRID;
    const i = Math.min(GRID - 1, Math.floor(u)), j = Math.min(GRID - 1, Math.floor(v)), fu = u - i, fv = v - j;
    const at = (a: number, c: number) => this.area.height(b.x0 + ((b.x1 - b.x0) * a) / GRID, b.z0 + ((b.z1 - b.z0) * c) / GRID);
    return fu + fv <= 1
      ? at(i, j) * (1 - fu - fv) + at(i + 1, j) * fu + at(i, j + 1) * fv
      : at(i + 1, j + 1) * (fu + fv - 1) + at(i, j + 1) * (1 - fu) + at(i + 1, j) * (1 - fv);
  }

  /** The height of a road's surface at a place on it, heading (dx, dz): as `roads` draws it. */
  roadHeight(x: number, z: number, dx: number, dz: number, up: number, rank: number) {
    return this.surface(x, z) + 0.12 + rank * 0.015 + roadRaise(this.roadEdits, x, z, dx, dz, up);
  }

  private roads(t: Tile, list: number[][]) {
    const pos: number[] = [], uv: number[] = [];
    // the raised stretches get sides and an underside: kept here until every road of the tile is known
    const spans: { road: number; a: number[][]; b: number[][]; half: number; va: number; vb: number }[] = [];
    const lines: { road: number; a: number[]; b: number[]; half: number }[] = [];
    for (const [road, [w, rank, ...p]] of list.entries()) {
      const n = p.length / 3, half = w / 20;
      let along = 0;
      // how far each place along is raised, as the map has it or as set by hand
      const ups = Array.from({ length: n }, (_v, i) => {
        const a = Math.max(0, i - 1) * 3, c = Math.min(n - 1, i + 1) * 3;
        return roadRaise(this.roadEdits, p[i * 3] / 10, p[i * 3 + 1] / 10, (p[c] - p[a]) / 10, (p[c + 1] - p[a + 1]) / 10, p[i * 3 + 2] / 10);
      });
      // three points across at each place along: the two sides and the middle
      const across = Array.from({ length: n }, (_v, i) => {
        const a = Math.max(0, i - 1) * 3, c = Math.min(n - 1, i + 1) * 3;
        const dx = p[c] - p[a], dz = p[c + 1] - p[a + 1], d = Math.hypot(dx, dz) || 1;
        if (i) along += Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2]) / 10;
        return {
          v: along / 8,
          points: [-1, 0, 1].map((s) => {
            const x = p[i * 3] / 10 + (dz / d) * s * half, z = p[i * 3 + 1] / 10 - (dx / d) * s * half;
            // the wider road lies on top where two meet, so that they do not flicker
            return [x, this.surface(x, z) + 0.12 + rank * 0.015 + ups[i], z];
          }),
        };
      });
      for (let i = 0; i + 1 < n; i++) {
        lines.push({ road, a: across[i].points[1], b: across[i + 1].points[1], half });
        if (ups[i] > 0.8 || ups[i + 1] > 0.8) spans.push({ road, a: across[i].points, b: across[i + 1].points, half, va: across[i].v, vb: across[i + 1].v });
        for (const s of [0, 1]) {
          const a = across[i], b = across[i + 1];
          const corners: [number[], number, number][] = [[a.points[s], s / 2, a.v], [a.points[s + 1], (s + 1) / 2, a.v], [b.points[s + 1], (s + 1) / 2, b.v], [b.points[s], s / 2, b.v]];
          // on the ground the piece is cut small and each corner laid on it: a long flat piece lets a slope come through
          const flat = !ups[i] && !ups[i + 1], [p0, p1, p2, p3] = corners.map((c) => c[0]);
          const long = flat ? Math.ceil(Math.hypot(p3[0] - p0[0], p3[2] - p0[2]) / 2.5) || 1 : 1, wide = flat ? Math.ceil(half / 2 / 2) || 1 : 1;
          const place = (f: number, g: number): [number[], number, number] => {
            const mix = (k: number) => (p0[k] * (1 - f) + p1[k] * f) * (1 - g) + (p3[k] * (1 - f) + p2[k] * f) * g;
            const x = mix(0), z = mix(2);
            return [[x, flat ? this.surface(x, z) + 0.12 + rank * 0.015 : mix(1), z], (s + f) / 2, a.v + (b.v - a.v) * g];
          };
          for (let m = 0; m < long; m++)
            for (let n = 0; n < wide; n++) {
              const part = [place(n / wide, m / long), place((n + 1) / wide, m / long), place((n + 1) / wide, (m + 1) / long), place(n / wide, (m + 1) / long)];
              for (const k of [0, 1, 2, 0, 2, 3]) pos.push(...part[k][0]), uv.push(part[k][1], part[k][2]);
            }
        }
      }
    }
    this.decks(t, spans, lines);
    if (!pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    this.mesh(t, g, this.mat.road);
  }

  /** Sides standing a metre above the road and a metre below it, and a floor under it. */
  private decks(t: Tile, spans: { road: number; a: number[][]; b: number[][]; half: number; va: number; vb: number }[], lines: { road: number; a: number[]; b: number[]; half: number }[]) {
    const pos: number[] = [], uv: number[] = [];
    const quad = (p: number[], q: number[], p0: number, p1: number, q0: number, q1: number, va: number, vb: number) => {
      const c = [[p[0], p[1] + p0, p[2], 0, va], [p[0], p[1] + p1, p[2], 1, va], [q[0], q[1] + q1, q[2], 1, vb], [q[0], q[1] + q0, q[2], 0, vb]];
      for (const k of [0, 1, 2, 0, 2, 3]) pos.push(c[k][0], c[k][1], c[k][2]), uv.push(c[k][3], c[k][4]);
    };
    for (const { road, a, b, half, va, vb } of spans) {
      for (const s of [0, 2]) {
        // no side where it would stand across another road that joins or leaves here
        const x = (a[s][0] + b[s][0]) / 2, y = (a[s][1] + b[s][1]) / 2, z = (a[s][2] + b[s][2]) / 2;
        const open = lines.some((o) => {
          if (o.road === road) return false;
          const bx = o.b[0] - o.a[0], bz = o.b[2] - o.a[2];
          const f = Math.max(0, Math.min(1, ((x - o.a[0]) * bx + (z - o.a[2]) * bz) / (bx * bx + bz * bz || 1)));
          return Math.abs(o.a[1] + (o.b[1] - o.a[1]) * f - y) < 1.5 && Math.hypot(o.a[0] + bx * f - x, o.a[2] + bz * f - z) < o.half - 0.3;
        });
        quad(a[s], b[s], -1, open ? 0 : 1, -1, open ? 0 : 1, va, vb);
      }
      // the floor, from one side to the other
      const c = [[a[0], 0, va], [a[2], 1, va], [b[2], 1, vb], [b[0], 0, vb]] as const;
      for (const k of [0, 1, 2, 0, 2, 3]) pos.push(c[k][0][0], c[k][0][1] - 1, c[k][0][2]), uv.push(c[k][1] * half / 2, c[k][2]);
    }
    if (!pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    this.mesh(t, g, this.mat.deck, t.group, true);
  }

  private platforms(t: Tile) {
    const slabs: THREE.BufferGeometry[] = [], lines: THREE.BufferGeometry[] = [];
    const roofed: THREE.BufferGeometry[] = [], lamps: THREE.BufferGeometry[] = [];
    const roofs: THREE.BufferGeometry[] = [], posts: THREE.BufferGeometry[] = [], boards = new Map<THREE.Material, THREE.BufferGeometry[]>();
    for (const { e, k } of this.samples.get(`${t.tx}_${t.ty}`) ?? [])
      for (const stop of e.bays) {
        if (k + 1 >= e.x.length) continue;
        const half = platformHalf(e), from = Math.max(e.s[k], stop.s - half), to = Math.min(e.s[k + 1], stop.s + half);
        if (e.tram ? to <= from : Math.abs(e.s[k] - stop.s) > half) continue;
        const dx = e.x[k + 1] - e.x[k], dz = e.z[k + 1] - e.z[k], d = Math.hypot(dx, dz) || 1;
        const at = this.platformAt(e, k);
        if (at) {
          const s = at.side, w = at.width, off = e.tram ? 2.3 : PLATFORM_EDGE + w / 2, nx = (dz / d) * s, nz = (-dx / d) * s, x = e.x[k] + dx / 2 + nx * off, z = e.z[k] + dz / 2 + nz * off;
          if (e.tram) {
            // only as much of this piece as belongs to the stop
            const mid = ((from + to) / 2 - e.s[k]) / (e.s[k + 1] - e.s[k]) - 0.5;
            slabs.push(new THREE.BoxGeometry(1.6, 0.5, to - from + 0.15).toNonIndexed().rotateY(Math.atan2(dx, dz)).translate(x + dx * mid, e.y[k] + 0.15, z + dz * mid));
            if (e.s[k] <= stop.s && stop.s < e.s[k + 1]) {
              const m = this.sign(stop.name, lineColor(e.name));
              const list = boards.get(m) ?? boards.set(m, []).get(m)!;
              for (const face of [1, -1])
                list.push(new THREE.PlaneGeometry(2.4, 0.75).toNonIndexed().rotateY(Math.atan2(-nx * face, -nz * face))
                  .translate(x + nx * (0.5 - 0.02 * face), e.y[k] + 2.4, z + nz * (0.5 - 0.02 * face)));
              posts.push(new THREE.BoxGeometry(0.1, 2.2, 0.1).toNonIndexed().translate(x + nx * 0.5, e.y[k] + 1.2, z + nz * 0.5));
            }
            continue;
          }
          const slab = new THREE.BoxGeometry(w, 1.1, d + 0.15).toNonIndexed();
          const line = new THREE.BoxGeometry(0.2, 0.04, d + 0.15).toNonIndexed();
          line.translate(-s * (off - PLATFORM_EDGE - 0.35), 0.57, 0);
          for (const g of [slab, line]) {
            g.rotateY(Math.atan2(dx, dz));
            g.translate(x, e.y[k] + 0.55, z);
          }
          const covered = Math.abs(e.s[k] - stop.s) < (e.shinkansen ? 150 : 60) && !this.roofHits(e, k, x + nx * 0.1, z + nz * 0.1, w / 2 + 0.2);
          (covered ? roofed : slabs).push(slab);
          lines.push(line);
          // a roof over the middle of the platform, on posts, with the station's name hung under it
          if (covered) {
            const roof = new THREE.BoxGeometry(w + 0.4, 0.18, d + 0.15).toNonIndexed();
            roof.rotateY(Math.atan2(dx, dz));
            roof.translate(x + nx * 0.1, e.y[k] + 4.7, z + nz * 0.1);
            roofs.push(roof);
            // two rows of lamps under the roof, with a gap between one lamp and the next
            for (const across of [-w * 0.29, w * 0.29])
              lamps.push(new THREE.BoxGeometry(0.22, 0.07, d * 0.65).toNonIndexed().rotateY(Math.atan2(dx, dz)).translate(x + nx * (0.1 + across), e.y[k] + 4.58, z + nz * (0.1 + across)));
            if (k % 2 === 0) posts.push(new THREE.BoxGeometry(0.18, 3.6, 0.18).toNonIndexed().translate(x + nx * (w / 2 - 0.5), e.y[k] + 2.9, z + nz * (w / 2 - 0.5)));
          }
          if (k % 6 === 0) {
            const m = this.sign(stop.name, lineColor(e.name));
            const list = boards.get(m) ?? boards.set(m, []).get(m)!;
            // in a tunnel the wall stands between the track and the platform: the name hangs on it, on the track's side
            const inside = [k, k + 1].every((i) => e.y[i] - this.area.height(e.x[i], e.z[i]) < -6);
            const stand = Math.min(0.5, w / 2 - 0.2), out = inside ? 2.55 - off : stand;
            // two faces back to back, so that the name reads the right way round from both sides
            for (const face of inside ? [1] : [1, -1]) {
              const board = new THREE.PlaneGeometry(3.2, 1).toNonIndexed();
              board.rotateY(Math.atan2(-nx * face, -nz * face));
              board.translate(x + nx * (out - 0.02 * face), e.y[k] + 3.2, z + nz * (out - 0.02 * face));
              list.push(board);
            }
            for (const along of inside ? [] : [-1.4, 1.4])
              posts.push(new THREE.BoxGeometry(0.08, 2.6, 0.08).toNonIndexed().translate(x + nx * stand + (dx / d) * along, e.y[k] + 2.4, z + nz * stand + (dz / d) * along));
          }
        }
      }
    if (!slabs.length && !roofed.length) return;
    if (slabs.length) this.mesh(t, mergeGeometries(slabs), this.mat.platform);
    if (roofed.length) this.mesh(t, mergeGeometries(roofed), this.mat.litPlatform);
    if (lamps.length) this.mesh(t, mergeGeometries(lamps), this.mat.lamp);
    if (lines.length) this.mesh(t, mergeGeometries(lines), this.mat.edgeLine);
    if (roofs.length) this.mesh(t, mergeGeometries(roofs), this.mat.canopy, t.group, true);
    if (posts.length) this.mesh(t, mergeGeometries(posts), this.mat.lining);
    for (const [m, parts] of boards) this.mesh(t, mergeGeometries(parts), m);
    for (const g of [...slabs, ...roofed, ...lamps, ...lines, ...roofs, ...posts, ...[...boards.values()].flat()]) g.dispose();
  }

  private sign(name: string, color: number) {
    const key = `${name}|${color}`;
    let m = this.signs.get(key);
    if (!m) {
      const map = canvasTexture(512, 160, (g) => {
        g.fillStyle = '#f7f7f2';
        g.fillRect(0, 0, 512, 160);
        g.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
        g.fillRect(0, 126, 512, 34);
        g.fillStyle = '#1b1d20';
        g.font = "bold 84px 'Yu Gothic UI', Meiryo, sans-serif";
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(name, 256, 66, 490);
      }, false);
      this.signs.set(key, (m = new THREE.MeshBasicMaterial({ map, color: 0xd8d8d8 })));
    }
    return m;
  }

  private houses(t: Tile, list: number[][]) {
    const wall = { pos: [] as number[], nrm: [] as number[], uv: [] as number[], col: [] as number[] };
    const roof = { pos: [] as number[], nrm: [] as number[], col: [] as number[] };
    const TINTS = [0xe8e2d6, 0xd9cdb8, 0xcfd3d6, 0xbfc6cc, 0xe4d9cc, 0xc8b79f, 0xf0ece4, 0xbfd4e6, 0xb9a79a];
    const color = new THREE.Color();
    let made = 0;
    for (const b of list) {
      const p: number[] = [];
      for (let i = 1; i < b.length; i++) p.push(b[i] / 10);
      const n = p.length / 2;
      let lo = Infinity, cx = 0, cz = 0;
      for (let i = 0; i < n; i++) (cx += p[i * 2] / n), (cz += p[i * 2 + 1] / n), (lo = Math.min(lo, this.area.height(p[i * 2], p[i * 2 + 1])));
      if (this.removed.some(([x, z]) => Math.hypot(x - cx, z - cz) < 1)) continue;
      const base = lo - 0.5, top = lo + b[0] / 10;
      // nothing may stand in the way of a train: station roofs and the like are left out
      let blocks = false;
      const clearOf = (x: number, z: number) =>
        this.around(x, z, 3.4, ({ e, k }) => {
          if (e.y[k] < top && e.y[k] + 4.5 > base) blocks = true;
        });
      for (let i = 0; i < n && !blocks; i++) {
        const j = (i + 1) % n, len = Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
        for (let q = 0; q < len; q += 3) clearOf(p[i * 2] + ((p[j * 2] - p[i * 2]) * q) / len, p[i * 2 + 1] + ((p[j * 2 + 1] - p[i * 2 + 1]) * q) / len);
      }
      clearOf(cx, cz);
      if (blocks) continue;
      made++;
      color.setHex(TINTS[Math.abs(Math.round(cx * 7 + cz * 13)) % TINTS.length]);
      const floors = Math.max(1, Math.round((top - base) / 3.2));
      // the walls reach down to the ground as it is drawn, which by the track or on a slope is below the land's own
      // height: looked for round the outline every few metres
      let foot = base;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, len = Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
        for (let q = 0; q < len; q += 8) foot = Math.min(foot, this.footing(p[i * 2] + ((p[j * 2] - p[i * 2]) * q) / len, p[i * 2 + 1] + ((p[j * 2 + 1] - p[i * 2 + 1]) * q) / len));
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1], len = Math.hypot(bx - ax, bz - az);
        if (len < 0.1) continue;
        const nx = (bz - az) / len, nz = -(bx - ax) / len, u = Math.max(1, Math.round(len / 3.2)) / 8, v = floors / 8;
        // a wall that passes over a tunnel is made in short pieces, so that only those over it stop short
        const over = this.overRoof(ax, az, bx, bz, base) > foot, pieces = over ? Math.ceil(len / 3) : 1;
        for (let q = 0; q < pieces; q++) {
          const f = q / pieces, g = (q + 1) / pieces;
          const x0 = ax + (bx - ax) * f, z0 = az + (bz - az) * f, x1 = ax + (bx - ax) * g, z1 = az + (bz - az) * g;
          const low = over ? Math.min(top, Math.max(foot, this.overRoof(x0, z0, x1, z1, base))) : foot;
          const sunk = (-v * (base - low)) / (top - base); // the windows carry on at the same size below
          for (const [x, y, z, s, w] of [[x1, low, z1, u * (1 - g), sunk], [x0, low, z0, u * (1 - f), sunk], [x0, top, z0, u * (1 - f), v], [x1, low, z1, u * (1 - g), sunk], [x0, top, z0, u * (1 - f), v], [x1, top, z1, u * (1 - g), v]]) {
            wall.pos.push(x, y, z);
            wall.nrm.push(nx, 0, nz);
            wall.uv.push(s, w);
            wall.col.push(color.r, color.g, color.b);
          }
        }
      }
      const outline: THREE.Vector2[] = [];
      for (let i = 0; i < n; i++) outline.push(new THREE.Vector2(p[i * 2], p[i * 2 + 1]));
      for (const f of THREE.ShapeUtils.triangulateShape(outline, []))
        for (const i of [f[0], f[2], f[1]]) {
          roof.pos.push(p[i * 2], top, p[i * 2 + 1]);
          roof.nrm.push(0, 1, 0);
          roof.col.push(color.r * 0.55, color.g * 0.55, color.b * 0.55);
        }
    }
    if (!made) return;
    const geometry = (d: { pos: number[]; nrm: number[]; uv?: number[]; col: number[] }) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(d.nrm, 3));
      if (d.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(d.col, 3));
      return g;
    };
    this.mesh(t, geometry(wall), this.mat.facade, t.group, true);
    this.mesh(t, geometry(roof), this.mat.roof);
    this.buildings += made;
  }
}
