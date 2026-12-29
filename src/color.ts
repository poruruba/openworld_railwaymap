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
