// カーテン。ひだのある布を窓ぎわに作り、開け閉めのたびに形を作り直す。
// 透過率・拡散は実物の測定値ではなく「仮設定」。実物のデータが入ったら TYPES の数字を差し替える。
import * as THREE from 'three';
export const TYPES = {   // direct＝日差しがそのまま抜ける割合／diffuse＝空の光が抜ける割合／glow＝布が光って見える強さ／shadow＝影を落とすか
  none:  { label: 'なし',   direct: 1,   diffuse: 1,   glow: 0,    shadow: false, opacity: 0 },
  sheer: { label: 'レース', direct: .32, diffuse: .62, glow: .62,  shadow: false, opacity: .62 },
  drape: { label: '一般',   direct: 0,   diffuse: .16, glow: .2,   shadow: true,  opacity: 1 },
  black: { label: '遮光',   direct: 0,   diffuse: .012, glow: .006, shadow: true,  opacity: 1 },
};
export const COLORS = { white: ['白', 0xf4f1ea], beige: ['ベージュ', 0xcdbb9f], gray: ['グレー', 0x8d9196], navy: ['紺', 0x2f3d58], green: ['緑', 0x5d7560] };
const TOPY = 2.78, BOT = .02, INSET = .17, ROWS = 5, SEG = 9;
export class Curtain {
  constructor(spans) {
    this.spans = spans; const cols = this.cols = spans.map(([, a, b]) => Math.max(5, Math.round((b - a) / 2 / .15)) * SEG + 1);
    const nv = cols.reduce((s, c) => s + c * 2 * ROWS, 0), idx = []; let o = 0;
    for (const c of cols) for (let k = 0; k < 2; k++) { for (let r = 0; r < ROWS - 1; r++) for (let i = 0; i < c - 1; i++) { const p = o + r * c + i; idx.push(p, p + c, p + 1, p + 1, p + c, p + c + 1); } o += c * ROWS; }
    const g = this.geo = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['inw', 3]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(nv * s), s).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const I = g.attributes.inw.array; let v = 0;   // 窓から部屋の中へ向かう方向（布の裏に日差しを当てないため）
    spans.forEach(([side], q) => { const d = side === 'S' ? [0, -1] : side === 'N' ? [0, 1] : side === 'W' ? [-1, 0] : [1, 0]; for (let i = 0; i < cols[q] * 2 * ROWS; i++, v++) { I[v * 3] = d[0]; I[v * 3 + 2] = d[1]; } });
    this.open = -1;
  }
  shape(open) {   // open 0＝全部閉める／1＝両端に寄せる
    if (Math.abs(open - this.open) < .002) return; this.open = open; const P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array, U = this.geo.attributes.uv.array, C = this.geo.attributes.color.array; let v = 0;
    this.spans.forEach(([side, a, b], q) => {
      const c = this.cols[q], half = (b - a) / 2, w = half * (1 - open) + Math.min(.34, half * .2) * open + .012 * (1 - open), pleats = (c - 1) / SEG, L = w / pleats, amp = .034 + .03 * open;
      for (let k = 0; k < 2; k++) for (let r = 0; r < ROWS; r++) for (let i = 0; i < c; i++, v++) {
        const h = r / (ROWS - 1), t = i / (c - 1), ph = t * pleats * Math.PI * 2 + q, A = amp * (.62 + .5 * h) * (1 + .18 * Math.sin(i * .37 + q * 2.1) * h), s = Math.sin(ph), d = A * s, slope = A * Math.cos(ph) * Math.PI * 2 / L, u = (k ? b - w + t * w : a + t * w) + Math.sin(ph * 2) * L * .07, y = TOPY + (BOT - TOPY) * h, n = Math.hypot(slope, 1);
        const e = side === 'S' ? [u, 7 - INSET - d, -slope / n, -1 / n, 0] : side === 'N' ? [u, -7 + INSET + d, slope / n * -1, 1 / n, 0] : side === 'W' ? [10 - INSET - d, u, -1 / n, -slope / n, 1] : [-10 + INSET + d, u, 1 / n, -slope / n, 1];
        P[v * 3] = e[0]; P[v * 3 + 1] = y; P[v * 3 + 2] = e[1]; N[v * 3] = e[2]; N[v * 3 + 1] = 0; N[v * 3 + 2] = e[3];
        U[v * 2] = t * pleats * .3; U[v * 2 + 1] = y; const ao = .58 + .42 * (.5 + .5 * s); C[v * 3] = C[v * 3 + 1] = C[v * 3 + 2] = ao;
      }
    });
    for (const n of ['position', 'normal', 'uv', 'color']) this.geo.attributes[n].needsUpdate = true; this.geo.computeBoundingSphere();
  }
  dispose() { this.geo.dispose(); }
}
