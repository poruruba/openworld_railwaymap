/**
 * The map is kept in cells of about 2 km (tools/fetch_area.py): which are on hand, and where the next run starts.
 */

/** One cell in degrees: the same numbers are in tools/fetch_area.py. */
export const CLAT = 0.018, CLON = 0.022;

/** The cells that come with the app: Tokyo to Shimbashi. */
const FIRST = ['1981_6352', '1981_6353', '1982_6352', '1982_6353'];
const KEY = 'railway.start';

/** Where to start: a station, and one to head for. */
export interface Start {
  name: string;
  lat: number;
  lon: number;
  toward?: string;
  /** a place a little way along the chosen route [lat, lon], and the line it starts on */
  aim?: [number, number];
  line?: string;
  /** the only stations to choose from in the game: those of the chosen section. All, if not given */
  stops?: string[];
  /** the cells along the chosen way: loaded however far from the start they are */
  way?: string[];
  /** what was driven from here: noted by the game once it has put the train on the track */
  kind?: '新幹線' | '電車' | '路面電車' | '登山鉄道';
}

const FIRST_START: Start = { name: '新橋', lat: 35.6664, lon: 139.7584, toward: '東京', stops: ['新橋', '有楽町', '東京'] };

export const cellKey = (lat: number, lon: number) => `${Math.floor(lat / CLAT)}_${Math.floor(lon / CLON)}`;

export async function listCells(): Promise<Set<string>> {
  try {
    const r = await fetch('cells/index.json', { cache: 'no-store' });
    if (r.ok) return new Set<string>(await r.json());
  } catch {
    // only the cells that come with the app
  }
  return new Set(FIRST);
}

/** The start chosen on the map page, kept from last time, or null when nothing has been chosen yet. */
export function chosenStart(): Start | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && typeof s.name === 'string' && Number.isFinite(s.lat) && Number.isFinite(s.lon)) return s;
  } catch {
    // what was kept is of no use
  }
  return null;
}

/** The chosen start, or Shimbashi: where the map page and the editor look when nothing has been chosen. */
export const currentStart = (): Start => chosenStart() ?? FIRST_START;

export const keepStart = (start: Start) => localStorage.setItem(KEY, JSON.stringify(start));

export function runFrom(start: Start) {
  keepStart(start);
  location.href = 'play.html';
}
