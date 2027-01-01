/** The few pictures the scenery is painted with. */
import * as THREE from './engine';

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Ballast, sleepers and the rust under the rails: 3.4 m across, four sleepers along 2.4 m. */
const trackBed = (sleeper: string, rail: number) =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = '#6f675e';
    g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 14000; k++) {
      const v = 70 + Math.floor(rnd() * 80);
      g.fillStyle = `rgb(${v + 8},${v},${v - 8})`;
      g.fillRect(rnd() * 256, rnd() * 256, 3, 3);
    }
    for (let k = 0; k < 4; k++) {
      g.fillStyle = sleeper;
      g.fillRect(38, k * 64 + 20, 180, 24);
    }
    g.fillStyle = 'rgba(96,58,34,0.4)';
    for (const s of [-1, 1]) g.fillRect(128 + s * rail - 9, 0, 18, 256);
  });

/** Ballast alone, for the sides of a mountain line's bed. */
const gravelled = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = '#6f675e';
    g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 14000; k++) {
      const v = 70 + Math.floor(rnd() * 80);
      g.fillStyle = `rgb(${v + 8},${v},${v - 8})`;
      g.fillRect(rnd() * 256, rnd() * 256, 3, 3);
    }
  });

const concrete = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = '#aaa59c';
    g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 2000; k++) {
      g.fillStyle = `rgba(0,0,0,${rnd() * 0.1})`;
      g.fillRect(rnd() * 128, rnd() * 128, 3, 3);
    }
  });

/** Eight bays by eight floors of windows; `lit` paints the windows that shine at night. */
const windows = (lit: boolean) =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = lit ? '#000' : '#fff';
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const on = (i * 7 + j * 13 + i * j) % 5 < 2;
        g.fillStyle = lit ? (on ? '#ffd98a' : '#000') : '#5d6b7a';
        g.fillRect(i * 32 + 6, j * 32 + 7, 20, 18);
      }
  });

/** Asphalt across the width of a road: a line down each side and a broken one along the middle, 8 m of it. */
const asphalt = () =>
  canvasTexture(128, 256, (g) => {
    g.fillStyle = '#55575b';
    g.fillRect(0, 0, 128, 256);
    for (let k = 0; k < 3000; k++) {
      const v = 70 + Math.floor(rnd() * 40);
      g.fillStyle = `rgb(${v},${v},${v + 3})`;
      g.fillRect(rnd() * 128, rnd() * 256, 2, 2);
    }
    g.fillStyle = '#d9d9d4';
    g.fillRect(4, 0, 3, 256);
    g.fillRect(121, 0, 3, 256);
    g.fillRect(62, 0, 4, 128);
  });

/**
 * The inside of a tunnel, 12 m of it along the canvas, the way up (or across) running left to right. It is drawn
 * as it is seen, lamps and the light they throw included: no sun reaches it.
 */
const tunnel = (part: 'wall' | 'roof' | 'floor', dim = false) =>
  canvasTexture(256, 512, (g) => {
    g.fillStyle = part === 'floor' ? '#33302c' : '#4c4a45';
    g.fillRect(0, 0, 256, 512);
    for (let k = 0; k < 9000; k++) {
      g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${rnd() * 0.16})` : `rgba(255,245,225,${rnd() * 0.07})`;
      g.fillRect(rnd() * 256, rnd() * 512, 3, 3);
    }
    // between stations much less light: all is darkened, and only the lamps themselves stay bright
    const shade = () => {
      if (!dim) return;
      g.fillStyle = 'rgba(3,3,5,0.66)';
      g.fillRect(0, 0, 256, 512);
    };
    if (part === 'floor') return shade();
    // the rings the bore is lined with, 1.5 m each, and the bolt pockets along them
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = '#24221f';
      g.fillRect(0, y, 256, 3);
      g.fillStyle = 'rgba(255,245,225,0.14)';
      g.fillRect(0, y + 3, 256, 2);
      g.fillStyle = '#2b2926';
      for (let x = 30; x < 256; x += 64) g.fillRect(x, y + 10, 7, 9);
    }
    const glow = (x: number, y: number, r: number, strength: number) => {
      const light = g.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, `rgba(255,226,165,${strength})`);
      light.addColorStop(1, 'rgba(255,226,165,0)');
      g.fillStyle = light;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    if (part === 'roof') {
      shade();
      glow(0, 256, 150, dim ? 0.06 : 0.22);
      glow(256, 256, 150, dim ? 0.06 : 0.22);
      return;
    }
    // soot and damp low down, a pale line for the eye, cables above head height, and a lamp every 12 m
    g.fillStyle = 'rgba(12,10,8,0.5)';
    g.fillRect(0, 0, 46, 512);
    g.fillStyle = '#a39f8e';
    g.fillRect(77, 0, 5, 512);
    for (const [x, colour] of [[128, '#17171a'], [137, '#7a4a1e'], [146, '#17171a']] as const) {
      g.fillStyle = colour;
      g.fillRect(x, 0, 5, 512);
      g.fillStyle = '#8d8a82';
      for (let y = 20; y < 512; y += 64) g.fillRect(x - 3, y, 11, 5);
    }
    shade();
    glow(188, 256, dim ? 90 : 190, dim ? 0.35 : 0.6);
    g.fillStyle = '#fff6d8';
    g.fillRect(183, 226, 10, 60);
  });

/** Lit by nothing but what is painted on it. */
const unlit = (map: THREE.Texture, intensity = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: intensity, roughness: 1, side: THREE.DoubleSide });

export function materials() {
  const both = THREE.DoubleSide;
  // sleepers darker on ordinary track than on the Shinkansen's, to tell the two apart; and how far each rail is from
  // the middle, in pixels of the picture (75 to the metre), by the gauge
  const bedOf = () => trackBed('#93908a', 40), longBedOf = () => trackBed('#bbb8b0', 54);
  const facade = new THREE.MeshStandardMaterial({ map: windows(false), vertexColors: true, emissive: 0xffffff, emissiveMap: windows(true), emissiveIntensity: 0, roughness: 0.8 });
  return {
    facade,
    roof: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
    bed: new THREE.MeshStandardMaterial({ map: bedOf(), roughness: 0.95, side: both }),
    gravel: new THREE.MeshStandardMaterial({ map: gravelled(), roughness: 0.95, side: both }),
    longBed: new THREE.MeshStandardMaterial({ map: longBedOf(), roughness: 0.95, side: both }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8b8e92, roughness: 0.35, metalness: 0.85, side: both }),
    deck: new THREE.MeshStandardMaterial({ map: concrete(), roughness: 0.92, side: both }),
    lining: new THREE.MeshStandardMaterial({ color: 0x55524d, roughness: 0.95, side: both }),
    tunnelWall: unlit(tunnel('wall')),
    tunnelRoof: unlit(tunnel('roof')),
    tunnelFloor: unlit(tunnel('floor')),
    darkWall: unlit(tunnel('wall', true)),
    darkRoof: unlit(tunnel('roof', true)),
    darkFloor: unlit(tunnel('floor', true)),
    darkBed: unlit(bedOf(), 0.22),
    darkLongBed: unlit(longBedOf(), 0.22),
    platform: new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.9 }),
    // under a roof: the lamps' light falls on it after dark, and the lamps themselves glow
    litPlatform: new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.9, emissive: 0xffdca8, emissiveIntensity: 0 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff1d0, emissiveIntensity: 1, roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.95, side: both }),
    canopy: new THREE.MeshStandardMaterial({ color: 0x6d747c, roughness: 0.7, metalness: 0.2 }),
    edgeLine: new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.8 }),
  };
}
export type Materials = ReturnType<typeof materials>;
