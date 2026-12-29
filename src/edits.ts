/**
 * What was put right by hand on the edit page. Kept in public/edits.json, apart from the downloaded data, and
 * by latitude and longitude, so that it still fits after the map is fetched again.
 */
import type { Area } from './area';

export type RailKind = 'ground' | 'viaduct' | 'tunnel';
export type RoadKind = 'ground' | 'raised';

/** A stretch: `length` metres of one line about a place on it. `wide` takes the lines running beside it too. */
export interface RailEdit { at: [number, number]; name: string; level: number; length: number; wide: boolean; kind: RailKind }
/** The road through a place, `length` metres of it, heading `dir` (x, z) there. */
export interface RoadEdit { at: [number, number]; dir: [number, number]; length: number; kind: RoadKind }

export interface Edits {
  rail: RailEdit[];
  road: RoadEdit[];
  /** Buildings taken away, by the middle of their outline. */
  removed: [number, number][];
}

export const noEdits = (): Edits => ({ rail: [], road: [], removed: [] });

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

/** The raise of a road point under the road edits: the height above ground it should have, given what it had. */
export function roadRaise(edits: { x: number; z: number; e: RoadEdit }[], x: number, z: number, dx: number, dz: number, up: number) {
  for (const { x: ex, z: ez, e } of edits) {
    const along = (x - ex) * e.dir[0] + (z - ez) * e.dir[1], across = (z - ez) * e.dir[0] - (x - ex) * e.dir[1];
    const past = Math.abs(along) - e.length / 2;
    // the same road: close beside its line and heading much the same way
    if (Math.abs(across) > 7 || past > 100 || Math.abs(dx * e.dir[0] + dz * e.dir[1]) < 0.8 * (Math.hypot(dx, dz) || 1)) continue;
    if (e.kind === 'ground') {
      if (past <= 0) up = 0;
    } else up = Math.max(up, 6 - 0.06 * Math.max(0, past));
  }
  return up;
}
