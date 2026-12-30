/** The colour of the band on the train one drives, chosen on the map page and kept from last time. */
export const TRAIN_COLORS: [string, number][] = [
  ['黄緑', 0x9acd32], ['緑', 0x00a15c], ['水色', 0x00b2e5], ['青', 0x1d5fc4], ['紫', 0x8a4fbf],
  ['ピンク', 0xe8559a], ['赤', 0xd92b2b], ['オレンジ', 0xf37a1f], ['黄', 0xf5c800], ['茶', 0x8b5a2b],
];
const KEY = 'railway.color';

export function trainColor() {
  const kept = Number(localStorage.getItem(KEY) ?? NaN);
  return TRAIN_COLORS.some(([, c]) => c === kept) ? kept : TRAIN_COLORS[0][1];
}

export const setTrainColor = (color: number) => localStorage.setItem(KEY, String(color));

/** How many cars that train has. Ten fill a platform from end to end. A tram is always one. */
export const CAR_COUNTS = [1, 2, 3, 4, 6, 8, 10];
const CARS = 'railway.cars';

export function trainCars() {
  const kept = Number(localStorage.getItem(CARS) ?? NaN);
  return CAR_COUNTS.includes(kept) ? kept : 6;
}

export const setTrainCars = (count: number) => localStorage.setItem(CARS, String(count));

/** The fastest the automatic driver takes that train, km/h. A tram still keeps to its own limit. */
export const TRAIN_SPEEDS = [45, 60, 75, 90, 110, 130];
const SPEED = 'railway.speed';

export function trainSpeed() {
  const kept = Number(localStorage.getItem(SPEED) ?? NaN);
  return TRAIN_SPEEDS.includes(kept) ? kept : 75;
}

export const setTrainSpeed = (kmh: number) => localStorage.setItem(SPEED, String(kmh));
