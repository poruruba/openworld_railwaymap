/** The part of the map that is loaded: elevation, and the map tiles it is drawn in. */
export interface Network {
  nodes: [number, number][];
  /** l: layer, f: flags (see track.ts), lo: [distance along, height above ground to keep] */
  edges: { a: number; b: number; l: number; f: number; k: number; n: string; p: number[]; lo?: [number, number][] }[];
  /** [edge above, distance along it, edge below, distance along it] */
  over: [number, number, number, number][];
  stations: { n: string; p: [number, number, number][] }[];
}

const ZOOM = 16; // one tile is about 500 m: the unit in which scenery comes and goes
/** Elevation points along a side of one square of the ground. */
export const BLOCK = 64;

export class Area {
  private mlat = 110920;
  private mlon: number;
  /** The main roads and the buildings of one tile (see world.ts). */
  tile: (kind: 'roads' | 'buildings', tx: number, ty: number) => Promise<number[][]> = async () => [];

  constructor(
    readonly lat: number,
    readonly lon: number,
    readonly half: number,
    private cell: number,
    private n: number,
    /**
     * Makes the BLOCK x BLOCK heights (dm, row by row) of one square of the grid. A square is made when first asked
     * about: a long way spans far more ground than its map, too much to work out at the start.
     */
    private make: (bx: number, by: number) => Int16Array,
    /** The station to start at and the one to head for, when the choice named them. */
    readonly start?: string,
    readonly toward?: string,
    /** A place a little way along the chosen route (x, z), and the name of the line it starts on. */
    readonly aim?: { x: number; z: number },
    readonly line?: string,
  ) {
    this.mlon = 111320 * Math.cos((lat * Math.PI) / 180);
  }

  /** Whether (x, z) lies in a cell that is loaded (see world.ts). */
  covers: (x: number, z: number) => boolean = () => true;

  private blocks = new Map<number, Int16Array>();

  /** The height (dm) at column i, row j of the grid. */
  private at(i: number, j: number) {
    const bx = Math.floor(i / BLOCK), by = Math.floor(j / BLOCK), key = by * 65536 + bx;
    let block = this.blocks.get(key);
    if (!block) this.blocks.set(key, (block = this.make(bx, by)));
    return block[(j - by * BLOCK) * BLOCK + (i - bx * BLOCK)];
  }

  /** Ground height at (x, z) as surveyed. */
  height(x: number, z: number) {
    const n = this.n, u = Math.max(0, Math.min(n - 1.001, (x + this.half) / this.cell)), v = Math.max(0, Math.min(n - 1.001, (z + this.half) / this.cell));
    const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    return ((this.at(i, j) * (1 - fu) + this.at(i + 1, j) * fu) * (1 - fv) + (this.at(i, j + 1) * (1 - fu) + this.at(i + 1, j + 1) * fu) * fv) * 0.1;
  }

  /** The tile holding (x, z). */
  tileAt(x: number, z: number): [number, number] {
    const lat = ((this.lat - z / this.mlat) * Math.PI) / 180, lon = this.lon + x / this.mlon, s = 2 ** ZOOM;
    return [Math.floor(((lon + 180) / 360) * s), Math.floor(((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * s)];
  }

  /** The west, north, east and south edges of a tile, in metres. */
  tileBounds(tx: number, ty: number) {
    const s = 2 ** ZOOM;
    const x = (i: number) => ((i / s) * 360 - 180 - this.lon) * this.mlon;
    const z = (j: number) => (this.lat - (Math.atan(Math.sinh(Math.PI * (1 - (2 * j) / s))) * 180) / Math.PI) * this.mlat;
    return { x0: x(tx), x1: x(tx + 1), z0: z(ty), z1: z(ty + 1) };
  }
}
