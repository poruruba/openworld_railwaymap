/**
 * The small round map in the corner while running, turned so that the way the train faces is up: roads and track drawn
 * as lines, the aerial photo, or the track on the photo. Or nothing.
 */
import type { Area } from './area';
import type { RoadNet } from './roadcars';
import type { Point, Track } from './track';
import { lineColor, type Train } from './train';

const RADIUS = 350; // metres from the middle of the map to its rim
const CELL = 200;
const PHOTO = 'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/16'; // the tiles the ground is drawn from (area.ts)
const KEY = 'railway.minimap';
export const MINIMAP_MODES = { lines: '線路図', photo: '航空写真', both: '両方', off: 'なし' } as const;
export type MiniMapMode = keyof typeof MINIMAP_MODES;

export class MiniMap {
  private roads = new Map<string, [number, number, number, number, number][]>(); // [x, z, x, z, width] by square
  private stops: { name: string; x: number; z: number }[];
  private boxes: number[][]; // of each edge of the track: west, north, east, south

  mode: MiniMapMode = 'lines';
  private photos = new Map<string, HTMLImageElement>();

  constructor(private canvas: HTMLCanvasElement, private area: Area, private track: Track, net: RoadNet) {
    const kept = localStorage.getItem(KEY);
    if (kept && Object.hasOwn(MINIMAP_MODES, kept)) this.mode = kept as MiniMapMode;
    this.canvas.hidden = this.mode === 'off';
    const seen = new Set<string>();
    net.next.forEach((links, a) => {
      for (const { to, width } of links) {
        const key = a < to ? `${a},${to}` : `${to},${a}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const square = `${Math.floor(net.x[a] / CELL)},${Math.floor(net.z[a] / CELL)}`;
        (this.roads.get(square) ?? this.roads.set(square, []).get(square)!).push([net.x[a], net.z[a], net.x[to], net.z[to], width]);
      }
    });
    this.boxes = track.edges.map((e) => {
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < e.x.length; i++) {
        box[0] = Math.min(box[0], e.x[i]);
        box[1] = Math.min(box[1], e.z[i]);
        box[2] = Math.max(box[2], e.x[i]);
        box[3] = Math.max(box[3], e.z[i]);
      }
      return box;
    });
    const found = new Map<string, { name: string; x: number; z: number }>();
    for (const e of track.edges)
      for (const q of e.stops) {
        if (found.has(q.name)) continue;
        const p = track.point(e, q.s, { x: 0, y: 0, z: 0 });
        found.set(q.name, { name: q.name, x: p.x, z: p.z });
      }
    this.stops = [...found.values()];
  }

  /** On to the next of the ways of showing it, kept for next time. */
  next() {
    const all = Object.keys(MINIMAP_MODES) as MiniMapMode[];
    this.mode = all[(all.indexOf(this.mode) + 1) % all.length];
    this.canvas.hidden = this.mode === 'off';
    localStorage.setItem(KEY, this.mode);
  }

  /** The aerial photo about a place, drawn in metres. */
  private photo(g: CanvasRenderingContext2D, x: number, z: number) {
    const [west, north] = this.area.tileAt(x - RADIUS, z - RADIUS), [east, south] = this.area.tileAt(x + RADIUS, z + RADIUS);
    for (let tx = west; tx <= east; tx++)
      for (let ty = north; ty <= south; ty++) {
        const key = `${tx}/${ty}`;
        let img = this.photos.get(key);
        if (!img) {
          if (this.photos.size > 200) this.photos.clear();
          img = new Image();
          img.src = `${PHOTO}/${key}.jpg`;
          this.photos.set(key, img);
        }
        // not there yet, or out at sea where there is none
        if (!img.complete || !img.naturalWidth) continue;
        const b = this.area.tileBounds(tx, ty);
        g.drawImage(img, b.x0, b.z0, b.x1 - b.x0 + 1, b.z1 - b.z0 + 1); // a little over, so that no seam shows
      }
  }

  draw(player: Train, others: Train[]) {
    const c = this.canvas, ratio = window.devicePixelRatio, size = c.clientWidth;
    if (!size || this.mode === 'off') return;
    if (c.width !== Math.round(size * ratio)) c.width = c.height = Math.round(size * ratio);
    const g = c.getContext('2d')!, half = size / 2, k = half / RADIUS;
    const here = player.along(player.length / 2, { x: 0, y: 0, z: 0 });
    const front = player.along(0, { x: 0, y: 0, z: 0 }), behind = player.along(8, { x: 0, y: 0, z: 0 });
    // turning that brings the way the train faces to the top
    const turn = -Math.PI / 2 - Math.atan2(front.z - behind.z, front.x - behind.x);

    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, size, size);
    g.save();
    g.beginPath();
    g.arc(half, half, half - 1, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = 'rgba(16, 20, 28, 0.85)';
    g.fillRect(0, 0, size, size);

    // ---------------- what lies on the ground, drawn in metres
    g.save();
    g.translate(half, half);
    g.rotate(turn);
    g.scale(k, k);
    g.translate(-here.x, -here.z);
    g.lineCap = g.lineJoin = 'round';
    const reach = RADIUS + CELL;
    if (this.mode !== 'lines') this.photo(g, here.x, here.z);
    // the roads show on the photo by themselves
    g.strokeStyle = '#4b5469';
    if (this.mode === 'lines')
      for (let i = Math.floor((here.x - reach) / CELL); i <= Math.floor((here.x + reach) / CELL); i++)
        for (let j = Math.floor((here.z - reach) / CELL); j <= Math.floor((here.z + reach) / CELL); j++)
        for (const [ax, az, bx, bz, width] of this.roads.get(`${i},${j}`) ?? []) {
          g.lineWidth = Math.max(width, 2 / k);
          g.beginPath();
          g.moveTo(ax, az);
          g.lineTo(bx, bz);
          g.stroke();
        }
    if (this.mode !== 'photo')
      for (const [n, e] of this.track.edges.entries()) {
        const [west, north, east, south] = this.boxes[n];
        if (!e.main || west > here.x + RADIUS || east < here.x - RADIUS || north > here.z + RADIUS || south < here.z - RADIUS) continue;
        g.strokeStyle = e.name ? `#${lineColor(e.name).toString(16).padStart(6, '0')}` : '#8a93a6';
        g.lineWidth = 2 / k;
        g.beginPath();
        for (let i = 0; i < e.x.length; i++) g.lineTo(e.x[i], e.z[i]);
        g.stroke();
      }
    // the trains as long as they are
    const at: Point = { x: 0, y: 0, z: 0 };
    const body = (train: Train, width: number, color: string) => {
      g.strokeStyle = color;
      g.lineWidth = width / k;
      g.beginPath();
      for (let d = 0; d <= train.length; d += 10) {
        train.along(d, at);
        g.lineTo(at.x, at.z);
      }
      g.stroke();
    };
    for (const t of others) body(t, 4, '#fff');
    body(player, 5, '#ff3b30');
    g.restore();

    // ---------------- marks and names, upright
    const cos = Math.cos(turn), sin = Math.sin(turn);
    const onMap = (x: number, z: number) => {
      const dx = (x - here.x) * k, dz = (z - here.z) * k;
      return [half + dx * cos - dz * sin, half + dx * sin + dz * cos];
    };
    g.font = "12px 'Yu Gothic UI', Meiryo, sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 3;
    g.strokeStyle = '#10141c';
    const label = (text: string, x: number, y: number) => {
      g.strokeText(text, x, y);
      g.fillText(text, x, y);
    };
    for (const s of this.stops) {
      const [x, y] = onMap(s.x, s.z);
      if (Math.hypot(x - half, y - half) > half) continue;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, 3.5, 0, Math.PI * 2);
      g.fill();
      label(s.name, x, y - 11);
    }
    // the head of the player's train, pointing up
    const [hx, hy] = onMap(front.x, front.z);
    g.fillStyle = '#ff3b30';
    g.strokeStyle = '#fff';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(hx, hy - 8);
    g.lineTo(hx + 6, hy + 5);
    g.lineTo(hx - 6, hy + 5);
    g.closePath();
    g.fill();
    g.stroke();
    // north, on the rim
    g.lineWidth = 3;
    g.strokeStyle = '#10141c';
    g.fillStyle = '#ffd23c';
    label('N', half + sin * (half - 11), half - cos * (half - 11));
    g.restore();

    g.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(half, half, half - 1, 0, Math.PI * 2);
    g.stroke();
  }
}
