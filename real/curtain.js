// カーテン。ひだのある布を窓ぎわに作り、開け閉めのたびに形を作り直す。
// 透過率・拡散は実物の測定値ではなく「仮設定」。実物のデータが入ったら TYPES の数字を差し替える。
import * as THREE from 'three';
export const TYPES = {   // direct＝日差しがそのまま抜ける割合／diffuse＝空の光が抜ける割合／glow＝布が光って見える強さ／shadow＝影を落とすか／tile＝柄1枚の大きさ(m)／sheen＝ふちのつや／rough＝ざらつき
  none:   { label: 'なし',       direct: 1,   diffuse: 1,    glow: 0,    shadow: false, tile: 1,   sheen: 0,   rough: 1 },
  sheer:  { label: 'レース',     direct: .32, diffuse: .62,  glow: .8,   shadow: false, tile: .16, sheen: 0,   rough: 1 },
  lace:   { label: '柄レース',   direct: .26, diffuse: .52,  glow: .8,   shadow: false, tile: .62, sheen: 0,   rough: 1 },
  linen:  { label: 'リネン',     direct: .06, diffuse: .3,   glow: .36,  shadow: true,  tile: .5,  sheen: 0,   rough: 1 },
  drape:  { label: '厚手',       direct: 0,   diffuse: .16,  glow: .2,   shadow: true,  tile: .2,  sheen: .05, rough: .95 },
  velvet: { label: 'ベルベット', direct: 0,   diffuse: .03,  glow: .012, shadow: true,  tile: .5,  sheen: .9,  rough: .8 },
  black:  { label: '遮光',       direct: 0,   diffuse: .012, glow: .006, shadow: true,  tile: .12, sheen: .12, rough: .7 },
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
    this.spans.forEach(([side, a, b, low = []], q) => {
      const hem = (u) => { for (const [p, r, h] of low) if (u > p && u < r) return h; return BOT; };   // 家具や浴槽の上だけ、裾を上げる
      const c = this.cols[q], half = (b - a) / 2, w = half * (1 - open) + Math.min(half * .2, .16 + half * .085) * open + .012 * (1 - open), pleats = (c - 1) / SEG, L = w / pleats, amp = .034 + .03 * open;
      for (let k = 0; k < 2; k++) for (let r = 0; r < ROWS; r++) for (let i = 0; i < c; i++, v++) {
        const h = r / (ROWS - 1), t = i / (c - 1), ph = t * pleats * Math.PI * 2 + q, A = amp * (.62 + .5 * h) * (1 + .18 * Math.sin(i * .37 + q * 2.1) * h), s = Math.sin(ph), d = A * s, slope = A * Math.cos(ph) * Math.PI * 2 / L, u = (k ? b - w + t * w : a + t * w) + Math.sin(ph * 2) * L * .07, y = TOPY + (hem(u) - TOPY) * h, n = Math.hypot(slope, 1);
        const e = side === 'S' ? [u, 7 - INSET - d, -slope / n, -1 / n, 0] : side === 'N' ? [u, -7 + INSET + d, slope / n * -1, 1 / n, 0] : side === 'W' ? [10 - INSET - d, u, -1 / n, -slope / n, 1] : [-10 + INSET + d, u, 1 / n, -slope / n, 1];
        P[v * 3] = e[0]; P[v * 3 + 1] = y; P[v * 3 + 2] = e[1]; N[v * 3] = e[2]; N[v * 3 + 1] = 0; N[v * 3 + 2] = e[3];
        U[v * 2] = t * pleats * .3; U[v * 2 + 1] = y; const ao = .58 + .42 * (.5 + .5 * s); C[v * 3] = C[v * 3 + 1] = C[v * 3 + 2] = ao;
      }
    });
    for (const n of ['position', 'normal', 'uv', 'color']) this.geo.attributes[n].needsUpdate = true; this.geo.computeBoundingSphere();
  }
  dispose() { this.geo.dispose(); }
}

// 布の織り目と柄を描く。白い布として描き、色は材質の側で掛ける。透けは不透明度で表す
export function fabric(kind) {
  const N = kind === 'lace' ? 1024 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d', { willReadFrequently: true }); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, im = x.createImageData(N, N), D = im.data, line = (n, f) => Float32Array.from({ length: n }, f);
  const put = (i, l, a) => { D[i] = D[i + 1] = D[i + 2] = Math.max(0, Math.min(255, l * 255)); D[i + 3] = Math.max(0, Math.min(255, a * 255)); };
  let motif = null;
  if (kind === 'lace') {   // 枝と葉の柄。端をまたいでもつながるよう、周りにも描く
    x.lineCap = 'round'; const leaf = (px, py, r, l, w) => { x.save(); x.translate(px, py); x.rotate(r); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(w, -l * .45, 0, -l); x.quadraticCurveTo(-w, -l * .45, 0, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -l * .12); x.lineTo(0, -l * .8); x.stroke(); x.restore(); };
    const sprig = (ox, oy, r, k) => { x.save(); x.translate(ox, oy); x.rotate(r); x.scale(k, k); x.lineWidth = 6; x.beginPath(); x.moveTo(0, 210); x.quadraticCurveTo(46, 0, 0, -200); x.stroke(); for (let i = 0; i < 7; i++) { const t = i / 6, py = 170 - t * 350, px = 46 * 2 * (1 - (1 - t)) * (1 - t) ; leaf(px, py, .95 - t * .3, 118 - t * 34, 30); leaf(px, py - 22, -.95 + t * .3, 118 - t * 34, 30); } leaf(0, -196, 0, 92, 26); x.restore(); };
    x.fillStyle = x.strokeStyle = '#fff'; for (const [a, b, r, k] of [[256, 270, .22, 1], [768, 782, -.22, 1], [770, 250, 2.6, .5], [256, 766, -2.6, .5]]) for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) sprig(a + i, b + j, r, k);
    for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(R() * (N - 40) + 20, R() * (N - 40) + 20, 7, 0, 7); x.fill(); } motif = x.getImageData(0, 0, N, N).data;
  }
  const warp = line(N, () => R()), weft = line(N, () => R()), T = Math.PI * 2 / N, slub = (a, i, j) => .5 + .5 * Math.sin(j * T * (1 + (a * 5 | 0)) + a * 40 + i);
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
    const i = (v * N + u) * 4, n = R();
    if (kind === 'sheer') { const a = u % 8 < 3, b = v % 8 < 3; put(i, .97, .4 + (a ? .18 : 0) + (b ? .14 : 0) + n * .05); }
    else if (kind === 'lace') { const m = motif[i + 3] / 255, g = (u + v) % 16 < 4 || (u - v + N) % 16 < 4; put(i, .97, Math.max(.26 + (g ? .2 : 0), m * .93)); }
    else if (kind === 'linen') { const a = u >> 2, b = v >> 2, over = (a + b) & 1, w = over ? warp[a] : weft[b], k = over ? slub(w, 0, v) : slub(w, 1, u), hole = u % 4 === 3 && v % 4 === 3; put(i, .74 + w * .17 + k * .1 - (u % 4 === 3 || v % 4 === 3 ? .12 : 0) + n * .04, hole ? .6 : .97); }
    else if (kind === 'drape') { const h = (v >> 6) & 1 ? u + v : u - v + N, t = h % 8 / 8; put(i, .84 + .12 * Math.sin(t * Math.PI) + n * .05, 1); }
    else if (kind === 'velvet') { put(i, .7 + .16 * warp[u >> 1] + .06 * slub(warp[u >> 1], 0, v) + n * .09, 1); }
    else { put(i, .93 + (v % 4 < 1 ? -.04 : 0) + n * .025, 1); }
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set((kind === 'lace' ? .5 : 1) / TYPES[kind].tile, 1 / TYPES[kind].tile); return t;   // 柄は、ひだを寄せた後にちょうどよい幅に見えるよう横を2倍に
}
