/**
 * What was put right by hand on the edit page. Kept in public/edits.json, apart from the downloaded data, and
 * by latitude and longitude, so that it still fits after the map is fetched again.
 */
import type { Area } from './area';

export type RailKind = 'ground' | 'viaduct' | 'tunnel';
export type RoadKind = 'ground' | 'raised';

/** A stretch: `length` metres of one line about a place on it. `wide` takes the lines running beside it too. */
export interface RailEdit { at: [number, number]; name: string; level: number; length: number; wide: boolean; kind: RailKind; height?: number }
/** The road through a place, `length` metres of it: along `path` if given, or else straight, heading `dir` (x, z). */
export interface RoadEdit { at: [number, number]; dir: [number, number]; length: number; kind: RoadKind; path?: [number, number][]; height?: number; wide?: boolean }
/** A mark on a line of track or on a road, where one stretch to be set ends and the next begins. */
export interface Cut { at: [number, number]; road: boolean }

export interface Edits {
  rail: RailEdit[];
  road: RoadEdit[];
  /** Buildings taken away, by the middle of their outline. */
  removed: [number, number][];
  cuts: Cut[];
}

export const noEdits = (): Edits => ({ rail: [], road: [], removed: [], cuts: [] });

const M_LAT = 110920;
const mLon = (area: Area) => 111320 * Math.cos((area.lat * Math.PI) / 180);

export const toLocal = (area: Area, [lat, lon]: [number, number]): [number, number] => [(lon - area.lon) * mLon(area), (area.lat - lat) * M_LAT];
export const toGlobal = (area: Area, x: number, z: number): [number, number] => [+(area.lat - z / M_LAT).toFixed(7), +(area.lon + x / mLon(area)).toFixed(7)];

export async function loadEdits(): Promise<Edits> {
  try {
    const r = await fetch('edits.json', { cache: 'no-store' });
    if (r.ok) return { ...noEdits(), ...(await r.json()) };
  } catch {
    // none saved yet (a server may answer a missing file with a page)
  }
  return noEdits();
}

/** A road edit with its line in the metres of this map. */
export function localRoad(area: Area, e: RoadEdit) {
  const [x, z] = toLocal(area, e.at), half = e.length / 2;
  const line: [number, number][] = e.path?.map((p) => toLocal(area, p)) ?? [[x - e.dir[0] * half, z - e.dir[1] * half], [x + e.dir[0] * half, z + e.dir[1] * half]];
  return { e, line };
}

/** The raise of a road point under the road edits: the height above ground it should have, given what it had. */
export function roadRaise(edits: ReturnType<typeof localRoad>[], x: number, z: number, dx: number, dz: number, up: number) {
  for (const { e, line } of edits) {
    // the piece of the line it is beside: how far across from it, and how far past the ends of the whole
    let across = Infinity, past = 0, ux = 0, uz = 0;
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], len = Math.hypot(line[i][0] - ax, line[i][1] - az);
      if (!len) continue;
      const tx = (line[i][0] - ax) / len, tz = (line[i][1] - az) / len, t = (x - ax) * tx + (z - az) * tz;
      const on = Math.max(i === 1 ? -Infinity : 0, Math.min(i === line.length - 1 ? Infinity : len, t));
      const d = Math.hypot(x - ax - tx * on, z - az - tz * on);
      if (d < across) (across = d), (past = i === 1 && t < 0 ? -t : i === line.length - 1 && t > len ? t - len : 0), (ux = tx), (uz = tz);
    }
    // the same road: on its line (the roads running beside it too, if asked) and heading much the same way. An edit
    // saved without a line is a straight guess at where the road is
    // (past its ends a road may curve away from the line carried straight on: allow for that on the way down)
    if (across > (e.wide || !e.path ? 7 : 1.5 + 0.15 * past) || past > 100 || Math.abs(dx * ux + dz * uz) < 0.8 * (Math.hypot(dx, dz) || 1)) continue;
    if (e.kind === 'ground') {
      if (past <= 0) up = 0;
    } else if (past <= 0 && e.height) up = e.height; // a height given by hand stands, even if lower than the map's
    else up = Math.max(up, (e.height ?? 6) - 0.06 * Math.max(0, past));
  }
  return up;
}
