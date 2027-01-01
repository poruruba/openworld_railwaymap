/**
 * A window of its own with a map and where the train is on it, to put beside the view or on a second screen. It is
 * drawn from here, by the game: north up, the train in the middle, the wheel to come closer or go off. It shows what
 * the small map is set to (K): the track as lines, the aerial photo, or both; with that off, both.
 */
import type { Area } from './area';
import type { MiniMapMode } from './minimap';
import type { Track } from './track';
import { lineColor, type Train } from './train';

const PHOTO = 'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto';
const NEAREST = 18, FARTHEST = 10; // zoom levels
const KEPT = 300; // tiles held at most

export class Aerial {
  private window: Window | null = null;
  private canvas!: HTMLCanvasElement;
  private zoom = 16;
  private tiles = new Map<string, HTMLImageElement>();
  private since = 1;

  constructor(private area: Area, private track: Track) {
    window.addEventListener('pagehide', () => this.window?.close());
  }

  /** Open the window, or close it if it is open. Only by a key or a click, or the browser will not. False if refused. */
  toggle() {
    if (this.window && !this.window.closed) {
      this.window.close();
      this.window = null;
      return true;
    }
    const w = window.open('', 'railway-aerial', 'popup,width=720,height=720');
    if (!w) return false;
    const doc = w.document;
    doc.title = '航空写真と現在地';
    doc.body.style.cssText = 'margin:0;overflow:hidden;background:#10141c';
    this.canvas = doc.createElement('canvas');
    this.canvas.style.cssText = 'display:block;width:100vw;height:100vh';
    doc.body.replaceChildren(this.canvas);
    this.canvas.addEventListener('wheel', (e) => {
      this.zoom = Math.max(FARTHEST, Math.min(NEAREST, this.zoom - Math.sign(e.deltaY) * 0.5));
      this.since = 1;
    }, { passive: true });
    // the keys work here as they do in the game's window
    for (const kind of ['keydown', 'keyup'] as const)
      w.addEventListener(kind, (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (!window.dispatchEvent(new KeyboardEvent(kind, { key: e.key, cancelable: true }))) e.preventDefault();
      });
    this.window = w;
    this.since = 1;
    return true;
  }

  /** A few times a second is enough. */
  draw(dt: number, train: Train, others: Train[], mode: MiniMapMode) {
    if (mode === 'off') mode = 'both';
    const w = this.window;
    if (!w || w.closed || (this.since += dt) < 0.1) return;
    this.since = 0;
    const width = w.innerWidth, height = w.innerHeight, ratio = w.devicePixelRatio, canvas = this.canvas;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) (canvas.width = Math.round(width * ratio)), (canvas.height = Math.round(height * ratio));
    const g = canvas.getContext('2d')!;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#10141c';
    g.fillRect(0, 0, width, height);

    // the whole world, in pixels at this zoom
    const size = 256 * 2 ** this.zoom, mlon = 111320 * Math.cos((this.area.lat * Math.PI) / 180);
    const world = (x: number, z: number): [number, number] => {
      const lat = this.area.lat - z / 110920, lon = this.area.lon + x / mlon;
      return [((lon + 180) / 360) * size, ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * size];
    };
    const onMap = (behind: number, of = train) => {
      const p = of.along(behind, { x: 0, y: 0, z: 0 });
      return world(p.x, p.z);
    };
    const [cx, cy] = onMap(0), left = cx - width / 2, top = cy - height / 2;

    const z = Math.ceil(this.zoom), px = size / 2 ** z;
    if (mode !== 'lines') for (let tx = Math.floor(left / px); tx <= (left + width) / px; tx++)
      for (let ty = Math.floor(top / px); ty <= (top + height) / px; ty++) {
        const key = `${z}/${tx}/${ty}`;
        let image = this.tiles.get(key);
        if (!image) {
          image = new Image();
          image.src = `${PHOTO}/${key}.jpg`;
          this.tiles.set(key, image);
          if (this.tiles.size > KEPT) this.tiles.delete(this.tiles.keys().next().value!);
        }
        if (image.complete && image.naturalWidth) g.drawImage(image, tx * px - left, ty * px - top, px + 0.5, px + 0.5);
      }

    g.lineCap = g.lineJoin = 'round';
    const lines = mode === 'lines' || mode === 'both';
    if (lines) {
      // the track, in the colours of its lines
      for (const e of this.track.edges) {
        if (!e.main) continue;
        const [ax, ay] = world(e.x[0], e.z[0]), far = e.length * (size / 4e7) * 2; // further than any of it gets from its start
        if (ax - far > left + width || ax + far < left || ay - far > top + height || ay + far < top) continue;
        g.strokeStyle = e.name ? `#${lineColor(e.name).toString(16).padStart(6, '0')}` : '#8a93a6';
        g.lineWidth = 2.5;
        g.beginPath();
        for (let i = 0; i < e.x.length; i++) {
          const [x, y] = world(e.x[i], e.z[i]);
          g.lineTo(x - left, y - top);
        }
        g.stroke();
      }
    }

    // the trains along the ground: the others in white, the one driven in red
    const body = (of: Train, colour: string, thick: number) => {
      g.strokeStyle = colour;
      g.lineWidth = thick;
      g.beginPath();
      for (let d = 0; d <= of.length; d += 10) {
        const [x, y] = onMap(d, of);
        g[d ? 'lineTo' : 'moveTo'](x - left, y - top);
      }
      g.stroke();
    };
    for (const t of others) body(t, '#fff', 4);
    body(train, '#fff', 9);
    body(train, '#e8313a', 5);

    // the names of the stations
    if (lines) {
      const named = new Set<string>(), at = { x: 0, y: 0, z: 0 };
      g.font = "13px 'Yu Gothic UI', Meiryo, sans-serif";
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const e of this.track.edges)
        for (const q of e.stops) {
          if (named.has(q.name)) continue;
          named.add(q.name);
          this.track.point(e, q.s, at);
          const [wx, wy] = world(at.x, at.z), x = wx - left, y = wy - top;
          if (x < 0 || y < 0 || x > width || y > height) continue;
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(x, y, 4, 0, Math.PI * 2);
          g.fill();
          g.lineWidth = 3;
          g.strokeStyle = '#10141c';
          g.strokeText(q.name, x, y - 13);
          g.fillText(q.name, x, y - 13);
        }
    }

    // an arrow at the head
    const [bx, by] = onMap(20);
    g.save();
    g.translate(width / 2, height / 2);
    g.rotate(Math.atan2(cy - by, cx - bx));
    g.beginPath();
    g.moveTo(16, 0);
    g.lineTo(-8, -10);
    g.lineTo(-3, 0);
    g.lineTo(-8, 10);
    g.closePath();
    g.fillStyle = '#ffd23c';
    g.strokeStyle = '#1b1f27';
    g.lineWidth = 2;
    g.fill();
    g.stroke();
    g.restore();

    if (mode === 'lines') return;
    g.font = "11px 'Yu Gothic UI', Meiryo, sans-serif";
    g.textAlign = 'right';
    g.textBaseline = 'bottom';
    g.lineWidth = 3;
    g.strokeStyle = '#fff';
    g.fillStyle = '#222';
    g.strokeText('地理院タイル', width - 6, height - 4);
    g.fillText('地理院タイル', width - 6, height - 4);
  }
}
