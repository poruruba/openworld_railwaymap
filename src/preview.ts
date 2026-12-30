/**
 * The edit page's look at a place in three dimensions: down at 45 degrees from the south, east, north or west.
 * The town is made with the changes as they stand, saved or not.
 */
import * as THREE from './engine';
import { createRenderer } from './engine';
import type { Area } from './area';
import { Depot } from './depot';
import type { Edits } from './edits';
import { Environment } from './environment';
import { Scenery } from './scenery';
import { materials, type Materials } from './textures';
import type { Track } from './track';

/** Which way from the place the eye stands (x east, z south). Going on through the list walks round to the right. */
const SIDES: [string, number, number][] = [['南から', 0, 1], ['東から', 1, 0], ['北から', 0, -1], ['西から', -1, 0]];

export interface Look {
  area: Area;
  track: Track;
  edits: Edits;
  x: number;
  z: number;
  /** points over the stretch that is picked, to show where it is */
  marks: [number, number, number][];
}

export class Preview {
  private made: Promise<{ renderer: Awaited<ReturnType<typeof createRenderer>>; scene: THREE.Scene; env: Environment; mat: Materials }> | null = null;
  private scenery: Scenery | null = null;
  private depot: Depot | null = null;
  private marks = new THREE.Group();
  private target = new THREE.Vector3();
  private side = 0;
  private far = 260;
  private frame = 0;

  private box = document.getElementById('preview')!;
  private canvas = document.getElementById('previewCanvas') as HTMLCanvasElement;

  constructor() {
    document.getElementById('turnLeft')!.onclick = () => this.turn(-1);
    document.getElementById('turnRight')!.onclick = () => this.turn(1);
    document.getElementById('previewClose')!.onclick = () => this.close();
    window.addEventListener('keydown', (e) => {
      if (!this.open) return;
      if (e.key === 'ArrowLeft') this.turn(-1);
      else if (e.key === 'ArrowRight') this.turn(1);
      else if (e.key === 'Escape') this.close();
      else return;
      e.preventDefault();
    });
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.far = Math.max(50, Math.min(900, this.far * Math.exp(e.deltaY * 0.001)));
    }, { passive: false });
    this.canvas.addEventListener('pointerdown', (e) => this.canvas.setPointerCapture(e.pointerId));
    // drag the ground along under the pointer
    this.canvas.addEventListener('pointermove', (e) => {
      if (!(e.buttons & 1)) return;
      const [, x, z] = SIDES[this.side], k = (this.far * 1.1) / this.canvas.clientHeight;
      this.target.x += (-z * e.movementX + x * -e.movementY * 1.4) * k;
      this.target.z += (x * e.movementX + z * -e.movementY * 1.4) * k;
    });
  }

  get open() {
    return !this.box.hidden;
  }

  private turn(by: number) {
    this.side = (this.side + by + SIDES.length) % SIDES.length;
    document.getElementById('sideName')!.textContent = SIDES[this.side][0];
  }

  private async make() {
    const renderer = await createRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    const scene = new THREE.Scene(), env = new Environment(scene);
    env.time = 10.5;
    env.dayLength = 1e9;
    scene.add(this.marks);
    return { renderer, scene, env, mat: materials() };
  }

  async show(look: Look) {
    this.box.hidden = false;
    const wait = document.getElementById('previewWait')!;
    wait.hidden = false;
    const { renderer, scene, env, mat } = await (this.made ??= this.make());
    if (!this.open) return;
    this.drop();
    const scenery = (this.scenery = new Scenery(look.area, look.track, mat, look.edits));
    scene.add(scenery.group);
    const depot = (this.depot = new Depot(look.track, look.area));
    scene.add(depot.group);
    const pin = new THREE.BoxGeometry(1.6, 1.6, 1.6), paint = new THREE.MeshBasicMaterial({ color: 0x3df0ff });
    for (const [x, y, z] of look.marks) {
      const m = new THREE.Mesh(pin, paint);
      m.position.set(x, y, z);
      this.marks.add(m);
    }
    this.target.set(look.x, look.area.height(look.x, look.z), look.z);
    this.turn(0);

    const camera = new THREE.PerspectiveCamera(45, 1, 1, 4000);
    let last = performance.now(), quiet = 0, width = 0, height = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (width !== this.canvas.clientWidth || height !== this.canvas.clientHeight) {
        (width = this.canvas.clientWidth), (height = this.canvas.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      const [, x, z] = SIDES[this.side], d = this.far * Math.SQRT1_2;
      this.target.y = look.area.height(this.target.x, this.target.z);
      camera.position.set(this.target.x + x * d, this.target.y + d, this.target.z + z * d);
      camera.lookAt(this.target.x, this.target.y, this.target.z);
      scenery.update(dt, this.target);
      depot.update(dt, this.target);
      if (env.weather !== 'clear') env.setWeather('clear');
      env.update(dt, this.target, camera);
      renderer.render(scene, camera);
      // the town arrives piece by piece: ask for patience until nothing has been waiting for a while
      quiet = scenery.busy ? 0 : quiet + dt;
      if (quiet > 1.5) wait.hidden = true;
      this.frame = requestAnimationFrame(draw);
    };
    this.frame = requestAnimationFrame(draw);
  }

  private drop() {
    cancelAnimationFrame(this.frame);
    if (this.scenery) this.scenery.group.parent?.remove(this.scenery.group);
    this.scenery?.dispose();
    this.scenery = null;
    if (this.depot) this.depot.group.parent?.remove(this.depot.group);
    this.depot?.dispose();
    this.depot = null;
    for (const m of [...this.marks.children]) this.marks.remove(m);
  }

  close() {
    this.box.hidden = true;
    this.drop();
  }
}
