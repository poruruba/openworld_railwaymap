import * as THREE from './engine';
import { createRenderer } from './engine';
import { chosenStart, currentStart, keepStart } from './cells';
import { Sound } from './sound';
import { Announce } from './announce';
import { Aerial } from './aerial';
import { longCars, longSpeed, trainCars, trainColor, trainSpeed } from './color';
import { Depot } from './depot';
import { Fuji } from './fuji';
import { loadArea } from './world';
import { RoadCars } from './roadcars';
import { MiniMap, MINIMAP_MODES } from './minimap';
import { loadEdits, toLocal } from './edits';
import { RouteMap } from './routemap';
import { Environment, WEATHER_LABEL, type Weather } from './environment';
import { Scenery } from './scenery';
import { materials } from './textures';
import { MOUNTAIN, Track, type Edge, type Spot } from './track';
import { Traffic } from './traffic';
import { BRAKE, MOUNTAIN_CARS, POWER, SMALL_CAR, SMALL_SPEED, Train, setTrainLights } from './train';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const VIEWS = ['前面', '運転席', '後ろから', '沿線', '空から', '右の車窓から', '左の車窓から', '真上から'];

async function main() {
  // a run begins with a choice made on the map page
  if (!chosenStart()) return location.replace('./');
  const canvas = $<HTMLCanvasElement>('view');
  const { area, network, roadNet } = await loadArea();
  const edits = await loadEdits();
  const track = new Track(network, area, edits.rail);
  const renderer = await createRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.3, 4000);
  const env = new Environment(scene), mat = materials(), scenery = new Scenery(area, track, mat, edits);
  const fuji = new Fuji(scene, [area.lat, area.lon]);
  env.time = 9;
  env.dayLength = 3600;
  scene.add(scenery.group);
  const traffic = new Traffic(track);
  scene.add(traffic.group);
  const roadCars = new RoadCars(roadNet, (...at) => scenery.roadHeight(...at));
  scene.add(roadCars.group);
  const depot = new Depot(track, area);
  scene.add(depot.group);
  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();

  // ---------------- where one can start: every station with a calling point, the longest-named line first
  const stops = new Map<string, { edge: Edge; s: number }>();
  for (const e of track.edges)
    for (const q of e.stops) {
      const had = stops.get(q.name);
      if (!had || (!had.edge.name.includes('山手') && e.name.includes('山手'))) stops.set(q.name, { edge: e, s: q.s });
    }
  if (!stops.size) throw new Error('駅が見つかりません');
  const list = $<HTMLSelectElement>('station');
  // a chosen section offers its own stations only, in the order along it
  let section = currentStart().stops?.filter((n) => stops.has(n));

  /** Whether running on from `from` comes to a calling point of the station within `range` metres. */
  function reaches(from: Spot, name: string, range: number) {
    const spot = { ...from };
    for (let gone = 0; gone < range && track.advance(spot, 25); gone += 25)
      if (spot.edge.stops.some((q) => q.name === name && Math.abs(q.s - spot.s) < 30)) return true;
    return false;
  }

  /**
   * Whether running on from `from` is on the left-hand track of its line: looked at every 100 m for 3 km, since the
   * tracks at a station, on two levels or round loops, say little. Above zero where it mostly is, below where not.
   */
  function keepsLeft(from: Spot) {
    const spot = { ...from }, at = { x: 0, y: 0, z: 0 }, on = { x: 0, y: 0, z: 0 };
    let score = 0;
    for (let gone = 100; gone <= 3000 && track.advance(spot, 100); gone += 100) {
      track.point(spot.edge, spot.s, at);
      const ahead = { ...spot };
      track.advance(ahead, 10);
      track.point(ahead.edge, ahead.s, on);
      const hx = on.x - at.x, hz = on.z - at.z, h = Math.hypot(hx, hz) || 1;
      // the nearest other track of the line running alongside: metres to the right of this one
      let near = 0;
      for (const e of track.edges) {
        if (e === spot.edge || e.name !== spot.edge.name) continue;
        for (let k = 0; k < e.x.length; k++) {
          const dx = e.x[k] - at.x, dz = e.z[k] - at.z;
          if (Math.abs(dx) > 14 || Math.abs(dz) > 14 || Math.abs(e.y[k] - at.y) > 3) continue;
          const right = (dz * hx - dx * hz) / h;
          if (Math.abs(dx * hx + dz * hz) / h < 6 && Math.abs(right) > 2 && Math.abs(right) < 9 && (!near || Math.abs(right) < Math.abs(near))) near = right;
        }
      }
      score += Math.sign(near); // the other one on the right: this is the left one
    }
    return score;
  }

  /**
   * Where to set out from a station of a chosen section: on a track that goes to its far end (from the far end,
   * back to its beginning), on the left-hand one. Nothing without a section, or if no track there makes for it.
   */
  function bound(name: string): Spot | null {
    const ends = section?.length ? section : area.toward ? [area.start!, area.toward] : [];
    const target = name === ends[ends.length - 1] ? ends[0] : ends[ends.length - 1];
    const goal = target === name ? undefined : stops.get(target);
    if (!goal) return null;
    const to = track.point(goal.edge, goal.s, { x: 0, y: 0, z: 0 });
    // before the far end has come into the loaded map, the route chosen on the map page says which way it is
    const mark = name === area.start && area.aim ? area.aim : to;
    let best: { spot: Spot; score: number } | null = null;
    for (const edge of track.edges)
      for (const q of edge.stops) {
        if (q.name !== name) continue;
        const at = track.point(edge, q.s, { x: 0, y: 0, z: 0 }), far = Math.hypot(to.x - at.x, to.z - at.z) || 1;
        // the middle of this line's tracks at the station: which side of it a track is on says whether it is the left one
        const own = track.edges.flatMap((e) => (e.name === edge.name ? e.stops.filter((o) => o.name === name).map((o) => track.point(e, o.s, { x: 0, y: 0, z: 0 })) : []));
        const mx = own.reduce((sum, o) => sum + o.x, 0) / own.length, mz = own.reduce((sum, o) => sum + o.z, 0) / own.length;
        // the line the route starts on comes first, then the Yamanote
        const line = edge.name === area.line ? 2e5 : edge.name.includes('山手') ? 1e5 : 0;
        for (const dir of [1, -1] as const) {
          const ahead: Spot = { edge, s: q.s, dir };
          if (!track.advance(ahead, 400)) continue;
          const p = track.point(ahead.edge, ahead.s, { x: 0, y: 0, z: 0 });
          // running on from here has to call at the goal; failing that, at least make for it
          const calls = reaches({ edge, s: q.s, dir }, target, far * 2 + 500);
          if (!calls && Math.hypot(mark.x - at.x, mark.z - at.z) - Math.hypot(mark.x - p.x, mark.z - p.z) < 200) continue;
          const next: Spot = { edge, s: q.s, dir };
          track.advance(next, 30);
          const n = track.point(next.edge, next.s, { x: 0, y: 0, z: 0 }), hx = n.x - at.x, hz = n.z - at.z;
          const left = ((at.x - mx) * hz - (at.z - mz) * hx) / (Math.hypot(hx, hz) || 1); // metres
          // the running side first; which side of the station's tracks it is on decides only where that says nothing
          const score = (calls ? 1e6 : 0) + line + 100 * keepsLeft({ edge, s: q.s, dir }) + Math.max(-50, Math.min(50, left));
          if (!best || score > best.score) best = { spot: { edge, s: q.s, dir }, score };
        }
      }
    return best?.spot ?? null;
  }

  // The map page picks a section's stations by what is near the way, which takes in those of other lines running
  // alongside. Here the track says which ones a train on it calls at: keep those, when it gets to the far end.
  const first = section && section.length > 1 ? bound(section[0]) : null;
  if (first) {
    const last = section![section!.length - 1], called = [section![0]], spot = { ...first };
    for (let gone = 0; gone < 150000 && called[called.length - 1] !== last && track.advance(spot, 25); gone += 25)
      for (const q of spot.edge.stops) if (Math.abs(q.s - spot.s) < 30 && !called.includes(q.name)) called.push(q.name);
    if (called[called.length - 1] === last) section = called;
  }
  const offered = section?.length ? section : [...stops.keys()].sort((a, b) => a.localeCompare(b, 'ja'));
  for (const name of offered) list.add(new Option(name, name));
  list.value = [area.start, '東京'].find((n) => n && offered.includes(n)) ?? offered[0];

  const routemap = new RouteMap($<HTMLCanvasElement>('routemap'), track, area.half, section?.length ? new Set(section) : undefined);

  const minimap = new MiniMap($<HTMLCanvasElement>('minimap'), area, track, roadNet);
  const showMiniMode = () => ($('minimode').textContent = `ミニマップ: ${MINIMAP_MODES[minimap.mode]} (K)`);
  const nextMiniMap = () => (minimap.next(), showMiniMode());
  showMiniMode();

  // with a section chosen, the automatic driver runs to one end of it, turns, and runs back
  const shuttle = !!section && section.length > 1;
  let dest = '';
  let train!: Train;
  // sound may start only after a key or a click
  const sound = new Sound(), announce = new Announce(track, () => sound.on);
  const startAt = (name: string, turning = false) => {
    if (train) scene.remove(train.group);
    announce.reset();
    if (shuttle) dest = name === section![section!.length - 1] ? section![0] : section![section!.length - 1];
    let spot = bound(name);
    if (!spot) {
      const { edge, s } = stops.get(name)!;
      spot = { edge, s, dir: 1 };
      if (!track.advance({ ...spot }, 300)) spot.dir = -1; // at the end of a line, face the way it goes
    }
    const long = spot.edge.shinkansen;
    const mountain = !spot.edge.tram && !long && MOUNTAIN.test(spot.edge.name);
    const cars = spot.edge.tram ? (spot.edge.light ? 2 : 1) : long ? longCars.get() : mountain ? MOUNTAIN_CARS : trainCars();
    track.advance(spot, spot.edge.tram ? cars * 6.45 : cars * (long ? 12.5 : mountain ? (SMALL_CAR + 0.4) / 2 : 10)); // the middle of the train at the mark
    train = new Train(track, spot, cars, long ? trainColor(0x1d5fc4) : trainColor());
    // it is at this station already: other calling marks of it just ahead are not the next stop
    train.hold(name, 0);
    train.cruise = (long ? longSpeed.get() : mountain ? SMALL_SPEED : trainSpeed()) / 3.6;
    if (!turning) traffic.clear(), roadCars.clear();
    traffic.keepOff(train.spot, shuttle ? bound(dest) : null);
    scene.add(train.group);
  };
  startAt(list.value);
  // for the map page to say what would be resumed
  if (list.value === area.start) keepStart({ ...chosenStart()!, kind: train.shinkansen ? '新幹線' : train.spot.edge.tram ? '路面電車' : train.mountain ? '登山鉄道' : '電車' });

  // ---------------- sound
  for (const kind of ['keydown', 'pointerdown']) window.addEventListener(kind, () => sound.wake());
  document.addEventListener('visibilitychange', () => (sound.pause(document.hidden), document.hidden && announce.hush()));
  window.addEventListener('pagehide', () => announce.hush()); // the voice would go on into the next page

  // ---------------- controls
  let view = 0, help = true;
  const orbit = { yaw: 0.6, pitch: 0.35, far: 140 };
  const beside = new THREE.Vector3(1e9, 0, 0);
  // where a passenger looks: turned towards the way ahead from straight out of the window, and up
  const look = { turn: (35 * Math.PI) / 180, pitch: -0.05 };
  /** The side of the car the view is out of: -1 left, 1 right, 0 when it is not a window view. */
  const windowSide = () => (view === 5 ? 1 : view === 6 ? -1 : 0);
  /** The car ridden in: the fourth from the head, or the last one of a shorter train. */
  const ridden = () => Math.min(4, train.cars.length) - 1;
  const middleOfRidden = () => (train.length / train.cars.length) * (ridden() + 0.5);
  /** Standing by a station of the chosen section, or on track that leads to one both ahead and behind. */
  const inSection = () => {
    if (!shuttle) return false;
    const middle = train.middle, here = track.point(middle.edge, middle.s, { x: 0, y: 0, z: 0 }), at = { x: 0, y: 0, z: 0 };
    const near = section!.some((name) => {
      const stop = stops.get(name)!, p = track.point(stop.edge, stop.s, at);
      return Math.hypot(p.x - here.x, p.z - here.z) < 150;
    });
    const leads = (from: Spot) => section!.some((name) => reaches(from, name, 150000));
    return near || (leads(middle) && leads({ ...middle, dir: middle.dir === 1 ? -1 : 1 }));
  };
  let hush = 0;
  const say = (text: string) => {
    $('toast').textContent = text;
    $('toast').hidden = false;
    clearTimeout(hush);
    hush = window.setTimeout(() => ($('toast').hidden = true), 4000);
  };
  const setAuto = (on: boolean) => {
    if (on && !inSection()) {
      say(shuttle ? '自動運転は、指定した区間の中でだけ使えます。' : '自動運転は、「地図」で始めと行き先の駅を指定すると使えます。');
      on = false;
      if (!train.auto) return;
    }
    train.auto = on;
    if (!on) train.notch = -2;
    $('auto').textContent = `自動運転: ${on ? '入' : '切'} (V)`;
  };
  const setView = (v: number) => {
    view = v % VIEWS.length;
    beside.x = 1e9;
    $('camera').textContent = `視点: ${VIEWS[view]} (C)`;
  };
  const notch = (d: number) => {
    if (train.auto) setAuto(false);
    train.notch = Math.max(-BRAKE, Math.min(POWER, d));
  };
  list.onchange = () => {
    startAt(list.value);
    setAuto(false);
    list.blur();
  };
  routemap.onPick = (name) => {
    routemap.show(false);
    list.value = name;
    startAt(name);
    setAuto(false);
  };
  $('auto').onclick = () => setAuto(!train.auto);
  const aerial = new Aerial(area, track);
  const toggleAerial = () => {
    if (!aerial.toggle()) say('別ウィンドウを開けませんでした。ポップアップを許可してください。');
  };
  $('aerial').onclick = () => (toggleAerial(), $('aerial').blur());
  $('camera').onclick = () => setView(view + 1);
  $('mapsButton').onclick = () => (location.href = './');
  // the edit page opens on the place where the train is
  $('edit').onclick = () => {
    const p = train.along(train.length / 2, { x: 0, y: 0, z: 0 });
    location.href = `editor.html#${Math.round(p.x)},${Math.round(p.z)}`;
  };
  const drawMap = () => routemap.draw(train, traffic.trains.map((t) => t.train));
  $('minimap').onclick = () => routemap.show(true);
  $('minimode').onclick = () => (nextMiniMap(), $('minimode').blur());
  $('mapkey').onclick = () => (routemap.show(!routemap.open), $('mapkey').blur());
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLSelectElement) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') notch(train.notch + 1);
    else if (k === 'arrowdown' || k === 's') notch(train.notch - 1);
    else if (k === ' ') notch(-BRAKE);
    else if (k === 'a') train.steer = -1;
    else if (k === 'd') train.steer = 1;
    else if (k === 'r') train.reverse();
    else if (k === 'c') setView(view + 1);
    else if (k === 'm') routemap.show(!routemap.open);
    else if (k === 'escape') routemap.show(false);
    else if (k === 'k') nextMiniMap();
    else if (k === 'v') setAuto(!train.auto);
    else if (k === 'n') sound.toggle();
    else if (k === 'p' && !e.ctrlKey && !e.metaKey) toggleAerial();
    else if (k === 't') env.time = (env.time + 2) % 24;
    else if (k === 'y') {
      const all = Object.keys(WEATHER_LABEL) as Weather[];
      env.setWeather(all[(all.indexOf(env.weather) + 1) % all.length]);
      say(`天気: ${WEATHER_LABEL[env.weather]}`);
    }
    else if (k === 'h') $('help').hidden = !(help = !help);
    else return;
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'd') train.steer = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!(e.buttons & 1)) return;
    orbit.yaw -= e.movementX * 0.005;
    orbit.pitch = Math.max(-0.1, Math.min(1.4, orbit.pitch + e.movementY * 0.004));
  });
  canvas.addEventListener('wheel', (e) => (orbit.far = Math.max(30, Math.min(900, orbit.far * Math.exp(e.deltaY * 0.001)))), { passive: true });
  // ---------------- the camera
  const a = { x: 0, y: 0, z: 0 }, b = { x: 0, y: 0, z: 0 };
  const aim = () => {
    if (view <= 1) {
      train.along(1.2, a);
      train.along(-0.1, b);
      const f = { x: 0, y: 0, z: 0 };
      // the way ahead is taken over a longer piece at speed, so that small bends do not shake the view
      train.along(train.shinkansen ? 40 : 16, f);
      const dx = a.x - f.x, dz = a.z - f.z, d = Math.hypot(dx, dz) || 1;
      camera.position.set(a.x + (dx / d) * 0.6, a.y + 2.7, a.z + (dz / d) * 0.6);
      camera.lookAt(a.x + (dx / d) * 30, a.y + 2.1 + ((a.y - f.y) / d) * 30, a.z + (dz / d) * 30);
    } else if (view === 2) {
      train.along(train.length + 22, a);
      train.along(Math.max(0, train.length - 40), b);
      camera.position.set(a.x, a.y + 9, a.z);
      camera.lookAt(b.x, b.y + 2, b.z);
    } else if (view === 3) {
      // stand beside the line ahead and watch the train come by
      train.along(train.length / 2, a);
      if (Math.hypot(beside.x - a.x, beside.z - a.z) > 200 + train.length) {
        const spot = { ...train.spot };
        track.advance(spot, 130);
        track.point(spot.edge, spot.s, b);
        const h = track.point(spot.edge, Math.min(spot.edge.length, spot.s + 1), { x: 0, y: 0, z: 0 });
        const dx = h.x - b.x, dz = h.z - b.z, d = Math.hypot(dx, dz) || 1;
        const x = b.x + (dz / d) * 24, z = b.z - (dx / d) * 24;
        beside.set(x, Math.max(scenery.ground(x, z) + 2, b.y + 5), z);
      }
      camera.position.copy(beside);
      train.along(Math.min(train.length, 30), a);
      camera.lookAt(a.x, a.y + 2, a.z);
    } else if (view === 4) {
      train.along(middleOfRidden(), a);
      const c = Math.cos(orbit.pitch) * orbit.far;
      const x = a.x + Math.sin(orbit.yaw) * c, z = a.z + Math.cos(orbit.yaw) * c;
      camera.position.set(x, Math.max(a.y + Math.sin(orbit.pitch) * orbit.far + 4, scenery.ground(x, z) + 3), z);
      camera.lookAt(a.x, a.y, a.z);
    } else if (view === 7) {
      // straight down, the way ahead up the screen: the wheel sets how high
      const mid = middleOfRidden();
      train.along(mid, a);
      train.along(Math.max(0, mid - 20), b);
      const f = train.along(mid + 20, { x: 0, y: 0, z: 0 });
      const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz) || 1;
      // a hair behind: looking exactly down, there would be nothing to say which way is up
      camera.position.set(a.x - (dx / d) * orbit.far * 0.001, a.y + orbit.far, a.z - (dz / d) * orbit.far * 0.001);
      camera.lookAt(a.x, a.y, a.z);
    } else {
      const side = windowSide(), mid = middleOfRidden();
      train.along(mid, a);
      train.along(mid - 8, b);
      const f = train.along(mid + 8, { x: 0, y: 0, z: 0 });
      const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz) || 1;
      const hx = dx / d, hz = dz / d, ox = -hz * side, oz = hx * side; // the way ahead, and out of the window
      const out = train.shinkansen ? 1.75 : 1.55; // just clear of the body, so that the next cars do not block the view
      camera.position.set(a.x + ox * out, a.y + 2.7, a.z + oz * out);
      const c = Math.cos(look.turn), s = Math.sin(look.turn);
      camera.lookAt(camera.position.x + (ox * c + hx * s) * 30, camera.position.y + Math.tan(look.pitch) * 30, camera.position.z + (oz * c + hz * s) * 30);
    }
  };

  let last = performance.now(), slow = 0;
  const hud = () => {
    $('speed').textContent = `${Math.round(train.speed * 3.6)} km/h`;
    $('notch').textContent = train.notch > 0 ? `力行 P${train.notch}` : train.notch < 0 ? (train.notch === -BRAKE ? '非常 / B8' : `ブレーキ B${-train.notch}`) : '惰行 N';
    $('line').textContent = train.name;
    $('mode').textContent = train.auto ? (shuttle ? '自動運転（往復）' : '自動運転') : '手動運転';
    $('mode').classList.toggle('on', train.auto);
    $('clock').textContent = `${env.clock}　${WEATHER_LABEL[env.weather]}`;
    // far enough for the longest run between stations: the Shinkansen goes 50 km and more without one
    const next = track.nextStop(train.middle, 150000, train.leftBehind);
    const d = next ? Math.round(next.distance) : 0; // to where the middle of the train is at the mark
    $('next').innerHTML = next ? `次は <b>${next.name}</b>　${d > 1000 ? (d / 1000).toFixed(1) + ' km' : Math.max(0, d) + ' m'}${Math.abs(d) < 6 && train.speed < 0.2 ? '　停車位置ぴったり' : ''}` : 'この先に駅はありません';
  };
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    train.update(dt);
    const front = train.along(0, { x: 0, y: 0, z: 0 });
    env.sheltered = area.height(front.x, front.z) - front.y > 6;
    // the other trains are heard from the eye when it is on board, and from the front of the train otherwise
    const ear = view <= 1 || windowSide() ? camera.position : front;
    sound.update(dt, train.speed, train.notch, env.sheltered, env.rain, traffic.passing(ear, train), train.shinkansen);
    announce.update(dt, train, dest);
    aerial.draw(dt, train, traffic.trains.map((t) => t.train), minimap.mode);
    if (shuttle && train.leaving === dest) {
      // over to the track that goes back, as a train does at the end of its run
      const there = dest;
      startAt(there, true);
      train.auto = true;
      train.hold(there, 5);
      list.value = there;
    }
    traffic.update(dt, train);
    // where the trains are, for the cars to wait at crossings
    const bodies = [train, ...traffic.trains.map((t) => t.train)].flatMap((t) =>
      Array.from({ length: Math.ceil(t.length / 4) + 1 }, (_v, i) => t.along(Math.min(t.length, i * 4), { x: 0, y: 0, z: 0 })));
    roadCars.update(dt, train.along(train.length / 2, { x: 0, y: 0, z: 0 }), bodies, env.night);
    // the car the eye is in is not drawn
    const inside = view <= 1 ? 0 : windowSide() ? ridden() : -1;
    train.cars.forEach((car, i) => (car.visible = i !== inside));
    $('cab').toggleAttribute('hidden', view !== 1); // the window frame and desk, from the driver's seat
    aim();
    scenery.update(dt, camera.position);
    depot.update(dt, camera.position);
    env.update(dt, camera.position, camera);
    fuji.update(train.cars[0].position, camera, env);
    env.sun.target.position.y = train.cars[0].position.y;
    mat.facade.emissiveIntensity = env.night * 0.9;
    mat.lamp.emissiveIntensity = 0.9 + env.night * 1.4;
    mat.litPlatform.emissiveIntensity = env.night * 0.22;
    setTrainLights(env.night);
    // the map covers everything, so the city behind it need not be drawn
    if (routemap.open) drawMap();
    else {
      renderer.render(scene, camera);
      minimap.draw(train, traffic.trains.map((t) => t.train));
    }
    if ((slow += dt) > 0.2) (slow = 0), hud();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  $('load').remove();
  (window as any).__rail = { track, traffic, roadCars, depot, scenery, env, camera, setView, setAuto, get train() { return train; } };
}

main().catch((err) => ($('load').textContent = String(err.message ?? err)));
