// 太陽の位置（場所は仮に広島市。日付は季節の代表日・日本標準時）
const LAT = 34.39 * Math.PI / 180, LON = 132.46, R = Math.PI / 180;
export const SEASONS = { spring: { label: '春', n: 79 }, summer: { label: '夏', n: 172 }, autumn: { label: '秋', n: 266 }, winter: { label: '冬', n: 356 } };
export function sunAt(day, hour) {
  const B = 2 * Math.PI * (day - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);   // 均時差（分）
  const dec = 23.45 * R * Math.sin(2 * Math.PI * (284 + day) / 365), H = (hour + (4 * (LON - 135) + eot) / 60 - 12) * 15 * R;
  const sinEl = Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(H);
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(dec) * Math.cos(LAT));   // 南が0・西が＋
  return { el: Math.asin(sinEl), az };
}
