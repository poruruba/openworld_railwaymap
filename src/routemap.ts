/**
 * The whole railway on one page: every running line in its colour, the stations, and where the trains are now.
 * Drag to move about it, turn the wheel to look closer, click a station to go there.
 */
import type { Point, Track } from './track';
import { lineColor, type Train } from './train';

const TOP = 60; // pixels at the top that the buttons cover
const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

export class RouteMap {
  private zoom = 1;
  private centre = { x: 0, z: 0 };
  private names: { name: string; x: number; z: number }[] = [];
  /** Where each station's dot and name were last drawn: left, top, right, bottom. */
  private spots: { name: string; box: number[] }[] = [];
  onPick?: (name: string) => void;

  /** `only`: the stations to show and go to; all of them if not given. */
  constructor(private canvas: HTMLCanvasElement, private track: Track, private half: number, only?: Set<string>) {
    const found = new Map<string, { name: string; x: number; z: number; main: boolean }>();
    for (const e of track.edges)
      for (const q of e.stops) {
        const main = e.name.includes('山手');
        if (found.has(q.name) && (found.get(q.name)!.main || !main)) continue;
        const p = track.point(e, q.s, { x: 0, y: 0, z: 0 });
        found.set(q.name, { name: q.name, x: p.x, z: p.z, main });
      }
    // the Yamanote line's stations are named first, so theirs are the last to be crowded out
    this.names = [...found.values()].filter((s) => !only || only.has(s.name)).sort((a, b) => Number(b.main) - Number(a.main));
    // the station under the mouse: the nearest of those whose dot or name is there
    const under = (x: number, y: number) => this.spots.filter(({ box }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3])
      .sort((a, b) => Math.hypot(a.box[0] + 8 - x, a.box[1] + 8 - y) - Math.hypot(b.box[0] + 8 - x, b.box[1] + 8 - y))[0];
    let moved = 0;
    canvas.addEventListener('pointerdown', () => (moved = 0));
    canvas.addEventListener('pointerup', (e) => {
      const hit = e.button === 0 && moved < 5 && under(e.offsetX, e.offsetY);
      if (hit) this.onPick?.(hit.name);
    });
    canvas.addEventListener('pointermove', (e) => {
      canvas.style.cursor = e.buttons & 1 ? 'grabbing' : under(e.offsetX, e.offsetY) ? 'pointer' : 'grab';
      if (!(e.buttons & 1)) return;
      moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      this.centre.x -= e.movementX / this.scale();
      this.centre.z -= e.movementY / this.scale();
    });
    canvas.addEventListener('wheel', (e) => {
      // closer or farther about the point under the mouse
      const x = e.offsetX - canvas.clientWidth / 2, z = e.offsetY - (canvas.clientHeight + TOP) / 2, before = this.scale();
      this.zoom = Math.max(1, Math.min(12, this.zoom * Math.exp(-e.deltaY * 0.0012)));
      const k = 1 / before - 1 / this.scale();
      this.centre.x += x * k;
      this.centre.z += z * k;
    }, { passive: true });
  }

  get open() {
    return !this.canvas.hidden;
  }

  show(on: boolean) {
    this.canvas.hidden = !on;
  }

  /** Pixels for a metre. */
  private scale() {
    return (Math.min(this.canvas.clientWidth, this.canvas.clientHeight - TOP - 40) / (this.half * 2)) * this.zoom;
  }

  draw(player: Train, others: Train[]) {
    const c = this.canvas, ratio = window.devicePixelRatio, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) (c.width = Math.round(w * ratio)), (c.height = Math.round(h * ratio));
    const g = c.getContext('2d')!, k = this.scale();
    const X = (x: number) => (x - this.centre.x) * k + w / 2, Y = (z: number) => (z - this.centre.z) * k + (h + TOP) / 2;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#10141c';
    g.fillRect(0, 0, w, h);

    // the square that was downloaded: the ground inside it, and a frame
    const side = this.half * 2 * k;
    g.fillStyle = '#1a2130';
    g.fillRect(X(-this.half), Y(-this.half), side, side);
    g.strokeStyle = '#8fa3c4';
    g.lineWidth = 1.5;
    g.setLineDash([8, 6]);
    g.strokeRect(X(-this.half), Y(-this.half), side, side);
    g.setLineDash([]);

    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = Math.min(4, 1.6 + this.zoom * 0.3);
    for (const e of this.track.edges) {
      if (!e.main) continue;
      g.strokeStyle = e.name ? css(lineColor(e.name)) : '#566071';
      g.beginPath();
      for (let i = 0; i < e.x.length; i += 2) g.lineTo(X(e.x[i]), Y(e.z[i]));
      g.lineTo(X(e.x[e.x.length - 1]), Y(e.z[e.z.length - 1]));
      g.stroke();
    }

    const taken: number[][] = [];
    this.spots = [];
    g.font = "13px 'Yu Gothic UI', Meiryo, sans-serif";
    g.textBaseline = 'middle';
    for (const s of this.names) {
      const x = X(s.x), y = Y(s.z);
      if (x < 0 || y < 0 || x > w || y > h) continue;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, 3.5, 0, Math.PI * 2);
      g.fill();
      const spot = { name: s.name, box: [x - 8, y - 8, x + 8, y + 8] };
      this.spots.push(spot);
      // a name only where there is room for it: looking closer brings out the rest
      const box = [x + 6, y - 8, x + 6 + g.measureText(s.name).width, y + 8];
      if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      spot.box[2] = box[2];
      g.lineWidth = 3;
      g.strokeStyle = '#10141c';
      g.strokeText(s.name, x + 6, y);
      g.fillText(s.name, x + 6, y);
    }

    const at: Point = { x: 0, y: 0, z: 0 };
    const dot = (train: Train, radius: number, fill: string) => {
      train.along(train.length / 2, at);
      g.fillStyle = fill;
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(X(at.x), Y(at.z), radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    };
    for (const t of others) dot(t, 4, css(lineColor(t.name)));
    dot(player, 8, '#ff3b30');

    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText('赤: 自分の列車　小さい丸: 他の列車　点線の枠: 取り込んだ範囲　駅をクリックでそこへ移動　ドラッグで移動、ホイールで拡大縮小　M: 閉じる', 16, h - 18);
    g.fillText('↑ 北', 16, 70);
  }
}
