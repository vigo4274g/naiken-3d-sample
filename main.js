// 3D内見の見本（架空の物件「凪の塔」）
// 写真・外部モデルは使わず、建物も家具もすべてコードで組み立てている。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#gl');

// ───────── 寸法（1 = 1m） ─────────
const W = 20, D = 14;          // 1フロアの幅と奥行き
const FH = 3.4;                // 階の高さ
const POD = 5;                 // 1階（エントランス棟）の高さ
const F_MIN = 2, F_MAX = 14;   // 住戸のある階（14階＝最上階）
const baseY = (f) => POD + (f - F_MIN) * FH;
const TOP = baseY(F_MAX) + FH;
const FLOOR_Y = (f) => baseY(f) + .18;   // 床板の上面（室内はここに置く）

// ───────── 乱数（毎回同じ見た目にする） ─────────
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ───────── 描画の土台 ─────────
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe6f5, 230, 640);
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);
const rcam = new THREE.PerspectiveCamera(74, 1.6, 0.08, 900);   // 部屋の中から見るカメラ
let activeCam = camera;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.enablePan = false; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.7;

// ───────── 手描きの質感（キャンバスで作る） ─────────
function tex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function woodTex(base, seed) {
  const r = rng(seed);
  return tex(512, (g, s) => {
    const rows = 10, h = s / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 200;
      while (x < s) {
        const w = 150 + r() * 160, k = 0.82 + r() * 0.32;
        g.fillStyle = `rgb(${base.map(v => Math.round(clamp(v * k, 0, 255))).join(',')})`;
        g.fillRect(x, i * h, w, h);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + w - 1.5, i * h, 1.5, h);
        x += w;
      }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, i * h, s, 1.5);
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * .07})`; g.fillRect(r() * s, r() * s, 40 + r() * 120, 1); }
  });
}
function stoneTex(base, vein, seed, tiles = 2) {
  const r = rng(seed);
  return tex(512, (g, s) => {
    g.fillStyle = base; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * .035})`; g.beginPath(); g.arc(r() * s, r() * s, 2 + r() * 26, 0, 7); g.fill(); }
    g.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = vein; g.globalAlpha = .12 + r() * .3; g.lineWidth = .6 + r() * 2.2;
      let x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (r() - .3) * 130; y += (r() - .5) * 110; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.5;
    for (let i = 0; i <= tiles; i++) { const p = i * s / tiles; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.moveTo(0, p); g.lineTo(s, p); g.stroke(); }
  });
}
function windowTex(seed) {
  const r = rng(seed);
  return tex(256, (g, s) => {
    g.fillStyle = '#3a2c22'; g.fillRect(0, 0, s, s);
    let x = 0;
    while (x < s) { const w = 8 + r() * 26, v = r(); g.fillStyle = v > .28 ? `rgba(255,${190 + r() * 40 | 0},${120 + r() * 50 | 0},${.45 + r() * .55})` : 'rgba(40,30,24,1)'; g.fillRect(x, 0, w - 2, s); x += w; }
    g.fillStyle = 'rgba(30,22,16,.55)'; g.fillRect(0, s * .78, s, s * .22);
  });
}

// ───────── 素材 ─────────
const M = {
  bronze: new THREE.MeshStandardMaterial({ color: 0x8c5b36, metalness: .75, roughness: .36 }),
  bronzeD: new THREE.MeshStandardMaterial({ color: 0x5a3a26, metalness: .6, roughness: .5 }),
  slab: new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: .8 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xa9c4d2, transparent: true, opacity: .2, roughness: .06, metalness: .4, side: THREE.DoubleSide, depthWrite: false }),
  wall: new THREE.MeshStandardMaterial({ color: 0xeee6da, roughness: .9 }),
  walnut: new THREE.MeshStandardMaterial({ color: 0x5c3a26, roughness: .55 }),
  ceil: new THREE.MeshStandardMaterial({ color: 0xf1ebe1, roughness: .95, side: THREE.DoubleSide }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2eee8, roughness: .7 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: .92 }),
  linen: new THREE.MeshStandardMaterial({ color: 0xcdbfa9, roughness: .95 }),
  green: new THREE.MeshStandardMaterial({ color: 0x2f5a47, roughness: .85 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x24201d, roughness: .5 }),
  rug: new THREE.MeshStandardMaterial({ color: 0xbfb09a, roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: .9, flatShading: true }),
  pot: new THREE.MeshStandardMaterial({ color: 0x8a8178, roughness: .8 }),
  bulb: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc98a, emissiveIntensity: 1 }),
  onyx: new THREE.MeshStandardMaterial({ color: 0xe9c48a, emissive: 0xffa94d, emissiveIntensity: .5, roughness: .4 }),
  fire: new THREE.MeshStandardMaterial({ color: 0xff9a4a, emissive: 0xff7a22, emissiveIntensity: 2.2 }),
  water: new THREE.MeshStandardMaterial({ color: 0x74c4d6, emissive: 0x2a8fb0, emissiveIntensity: .5, roughness: .1 }),
  screen: new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .2, metalness: .5 }),
};
const marble = new THREE.MeshStandardMaterial({ map: stoneTex('#ebe5da', '#a79a86', 11), roughness: .32 });
const marbleD = new THREE.MeshStandardMaterial({ map: stoneTex('#d9cdbb', '#8f7c62', 12), roughness: .3 });
const stoneD = new THREE.MeshStandardMaterial({ map: stoneTex('#4a4743', '#c9bda8', 13, 4), roughness: .45 });
const stoneG = new THREE.MeshStandardMaterial({ map: stoneTex('#2f5346', '#d8e6da', 14, 1), roughness: .25 });
const wood = new THREE.MeshStandardMaterial({ map: woodTex([150, 104, 66], 21), roughness: .6 });
const woodD = new THREE.MeshStandardMaterial({ map: woodTex([96, 62, 40], 22), roughness: .55 });
const deck = new THREE.MeshStandardMaterial({ map: woodTex([150, 132, 110], 23), roughness: .85 });
const glow = [1, 2, 3].map(i => new THREE.MeshStandardMaterial({ color: 0x6b5644, emissive: 0xffb469, emissiveMap: windowTex(30 + i), map: windowTex(30 + i), emissiveIntensity: .2, roughness: .9 }));

// ───────── 組み立ての道具 ─────────
function box(g, w, h, d, mat, x, y, z, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m;
}
function cyl(g, r, h, mat, x, y, z, seg = 28, r2 = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), mat);
  m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function floorRect(g, x1, z1, x2, z2, mat, y = 0.012) {
  const w = x2 - x1, d = z2 - z1, geo = new THREE.PlaneGeometry(w, d), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 4 + x1 / 4, uv.getY(i) * d / 4 + z1 / 4);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.receiveShadow = true; g.add(m); return m;
}
const WH = 2.9, WT = 0.16;
function wall(g, x1, z1, x2, z2, mat = M.wall, h = WH) {
  const horiz = z1 === z2;
  return box(g, horiz ? Math.abs(x2 - x1) : WT, h, horiz ? WT : Math.abs(z2 - z1), mat, (x1 + x2) / 2, 0, (z1 + z2) / 2);
}
function plant(g, x, z, s = 1) {
  cyl(g, .26 * s, .5 * s, M.pot, x, 0, z, 16, .32 * s);
  const l = new THREE.Mesh(new THREE.IcosahedronGeometry(.62 * s, 1), M.leaf);
  l.position.set(x, 1.15 * s, z); l.scale.y = 1.25; l.castShadow = true; g.add(l);
  cyl(g, .04 * s, .5 * s, M.walnut, x, .5 * s, z, 6);
}
function lampStand(g, x, z) { cyl(g, .16, .03, M.bronze, x, 0, z, 16); cyl(g, .018, 1.4, M.bronze, x, 0, z, 6); const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), M.bulb); b.position.set(x, 1.5, z); g.add(b); }
function bed(g, x, z, dir) { // dir: 頭の向き（-1なら-x側の壁、+1なら+x側の壁）
  const cx = x + dir * -1.05;
  box(g, 2.2, .3, 2.0, M.walnut, cx, 0, z);
  box(g, 2.1, .26, 1.9, M.white, cx, .3, z);
  box(g, 1.25, .08, 1.94, M.linen, cx - dir * .42, .56, z);
  box(g, .1, 1.25, 2.5, M.onyx, x + dir * .06, 0, z, false);
  for (const s of [-1, 1]) { box(g, .36, .14, .66, M.white, x + dir * -.32, .56, z + s * .46); box(g, .5, .48, .5, M.walnut, x + dir * -.3, 0, z + s * 1.4); const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), M.bulb); b.position.set(x + dir * -.3, .66, z + s * 1.4); g.add(b); }
}
function armchair(g, x, z, rot, mat = M.cream) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c);
  box(c, .85, .42, .85, mat, 0, 0, 0); box(c, .85, .5, .18, mat, 0, .42, -.34);
  box(c, .14, .26, .85, mat, -.36, .42, 0); box(c, .14, .26, .85, mat, .36, .42, 0);
}
function chair(g, x, z, rot) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c); box(c, .46, .46, .46, M.linen, 0, 0, 0); box(c, .46, .44, .08, M.linen, 0, .46, -.19); }

// ───────── 1フロアの室内を組む ─────────
// ph = true のとき最上階（寝室の1つがジャグジー付きテラスに替わる）
function buildInterior(ph) {
  const g = new THREE.Group();
  const stoneLiving = ph ? marbleD : marble, woodBed = ph ? woodD : wood;
  const sofaMat = ph ? M.green : M.cream;

  // 床
  floorRect(g, 2, -7, 10, 7, stoneLiving);          // リビング
  floorRect(g, -6, -7, 2, -2, stoneLiving);         // キッチン
  floorRect(g, -10, -7, -6, -2, stoneD);            // エレベーターホール
  floorRect(g, -10, -2, 2, 0, woodBed);             // 廊下
  floorRect(g, -2.5, 0, 2, 7, woodBed);             // 主寝室
  floorRect(g, -5.5, 0, -2.5, 7, stoneD);           // バスルーム
  floorRect(g, -10, 0, -5.5, 7, ph ? deck : woodBed); // 寝室／テラス

  // 壁（ドアの位置は切って空けてある）
  wall(g, -10, -2, -8.6, -2); wall(g, -7.6, -2, -3.2, -2); wall(g, -0.8, -2, 2, -2);
  wall(g, -6, -7, -6, -2, M.walnut);
  wall(g, -10, 0, -8.2, 0); wall(g, -7.2, 0, -4.6, 0); wall(g, -3.7, 0, 0.9, 0); wall(g, 1.8, 0, 2, 0);
  wall(g, -5.5, 0, -5.5, 7); wall(g, -2.5, 0, -2.5, 7);
  wall(g, 2, 0, 2, 7, M.walnut);
  wall(g, -10, -7, -10, -2, M.walnut); wall(g, -10, -7, -6, -7, M.walnut);

  // エレベーターホール
  for (const z of [-5.9, -3.9]) { box(g, 1.7, 2.5, 1.6, M.bronzeD, -8.9, 0, z); box(g, .04, 2.1, 1.1, M.onyx, -8.03, 0, z, false); }
  for (let i = 0; i < 6; i++) box(g, 1.1, .16 * (i + 1), .28, M.slab, -6.75, 0, -6.7 + i * .28);

  // キッチン
  box(g, 5.2, .9, .62, M.walnut, -3.1, 0, -6.6); box(g, 5.2, .05, .66, stoneD, -3.1, .9, -6.6);
  box(g, 5.2, .7, .36, M.walnut, -3.1, 1.6, -6.75);
  box(g, 2.8, .9, 1.15, stoneG, -3.1, 0, -4.3); box(g, 2.95, .05, 1.25, stoneG, -3.1, .9, -4.3);
  for (const x of [-4.0, -3.1, -2.2]) { cyl(g, .19, .05, M.linen, x, .66, -3.45, 16); cyl(g, .025, .66, M.bronze, x, 0, -3.45, 6); }
  for (const x of [-3.8, -2.4]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), M.bulb); b.position.set(x, 2.05, -4.3); g.add(b); }

  // ダイニング
  box(g, 2.8, .06, 1.15, M.dark, 5.6, .72, -4.7); cyl(g, .32, .72, M.bronzeD, 5.6, 0, -4.7, 20, .22);
  for (const x of [4.7, 5.6, 6.5]) { chair(g, x, -3.85, Math.PI); chair(g, x, -5.55, 0); }
  for (const x of [4.9, 5.6, 6.3]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), M.bulb); b.position.set(x, 1.95, -4.7); g.add(b); }
  box(g, 2.6, .8, .45, M.walnut, 8.3, 0, -6.55);

  // リビング：丸く囲むソファと炉
  const cx = 6.6, cz = 3.0;
  cyl(g, 2.9, .02, M.rug, cx, .012, cz, 48).castShadow = false;
  for (let i = 0; i < 9; i++) {
    const a = -2.2 + i * (4.4 / 8), s = new THREE.Group();
    s.position.set(cx + Math.sin(a) * 2.05, 0, cz + Math.cos(a) * 2.05); s.rotation.y = a; g.add(s);
    box(s, 1.02, .42, .82, sofaMat, 0, 0, 0); box(s, 1.02, .42, .2, sofaMat, 0, .42, .32);
  }
  cyl(g, .72, .34, stoneD, cx, 0, cz, 32); cyl(g, .3, .06, M.fire, cx, .34, cz, 20).castShadow = false;
  box(g, 3.0, .42, .95, sofaMat, 5.6, 0, -1.3); box(g, 3.0, .42, .2, sofaMat, 5.6, .42, -1.68);
  armchair(g, 8.6, -1.2, -.9, sofaMat);
  box(g, .42, .5, 3.4, M.dark, 2.33, 0, 3.4); box(g, .05, 1.05, 1.9, M.screen, 2.13, 1.05, 3.4, false);
  if (ph) { box(g, 1.5, .78, 1.3, M.dark, 8.4, 0, 5.4); box(g, 1.5, .06, .3, M.white, 8.4, .78, 4.7); }  // ピアノに見立てた箱
  plant(g, 9.3, -6.3, 1.25); plant(g, 9.3, 6.3, 1.1); plant(g, 2.7, 6.4, .9);
  lampStand(g, 9.3, -2.8); lampStand(g, 9.2, 0.6);

  // 主寝室
  bed(g, -2.42, 3.8, -1);
  cyl(g, 1.5, .02, M.rug, 0.3, .012, 4.2, 32).castShadow = false;
  armchair(g, 1.2, 6.0, 2.6); plant(g, 1.5, .55, .7);

  // バスルーム
  box(g, .6, .85, 2.4, M.walnut, -5.12, 0, 2.0); box(g, .64, .05, 2.4, marble, -5.12, .85, 2.0);
  box(g, .05, .9, 1.9, M.onyx, -5.4, 1.2, 2.0, false);
  const tub = cyl(g, .5, .58, M.white, -3.9, 0, 5.5, 28); tub.scale.set(1, 1, 1.75);
  const tw = cyl(g, .42, .02, M.water, -3.9, .5, 5.5, 28); tw.scale.set(1, 1, 1.8); tw.castShadow = false;
  box(g, .04, 2.1, 1.5, M.glass, -4.2, 0, 3.6, false); plant(g, -3.0, 6.5, .6);

  // 寝室／テラス
  if (ph) {
    cyl(g, 1.45, .55, stoneD, -7.6, 0, 4.4, 36); cyl(g, 1.2, .03, M.water, -7.6, .53, 4.4, 36).castShadow = false;
    for (const z of [1.2, 2.2]) { box(g, 1.9, .28, .7, M.cream, -8.4, 0, z); box(g, .5, .22, .7, M.cream, -9.1, .28, z); }
    plant(g, -6.1, 6.3, 1.2); plant(g, -9.3, 6.3, 1.0); lampStand(g, -6.0, .7);
  } else {
    bed(g, -5.58, 4.0, 1);
    box(g, 1.6, .05, .6, M.walnut, -9.3, .72, 1.6); box(g, .06, .72, .5, M.dark, -9.9, 0, 1.6); box(g, .06, .72, .5, M.dark, -8.7, 0, 1.6);
    chair(g, -9.3, 2.3, Math.PI); plant(g, -9.3, 6.3, .9);
  }

  // 天井（部屋の中から見るときだけ出す）
  const ceil = new THREE.Group(); ceil.visible = false; g.add(ceil);
  const cr = ph ? [[-10, -7, 10, 0], [-5.5, 0, 10, 7]] : [[-10, -7, 10, 7]];
  for (const [x1, z1, x2, z2] of cr) box(ceil, x2 - x1, .1, z2 - z1, M.ceil, (x1 + x2) / 2, WH, (z1 + z2) / 2);

  // 部屋の灯り
  const lamps = [[6.6, 1.9, 3.0, 1.5], [5.6, 1.8, -4.7, 1.1], [-3.1, 1.9, -4.3, 1.0], [-0.3, 1.8, 3.8, 1.0], [-7.6, 1.8, 3.8, .9], [-4.0, 1.9, 3.4, .8], [-4.0, 1.9, -1, .6]]
    .map(([x, y, z, k]) => { const l = new THREE.PointLight(0xffc890, 0, 13, 1.4); l.position.set(x, y, z); l.userData.k = k; g.add(l); return l; });

  // 見られる部屋（番号・名前・立つ位置・最初に向く方角）
  const rooms = [
    { no: '01', name: 'リビング', sub: '約112㎡', mx: 6.6, mz: 3.0, vx: 3.3, vz: -1.2, yaw: 2.45 },
    { no: '02', name: '主寝室', sub: '約32㎡', mx: -0.2, mz: 3.8, vx: 1.3, vz: 1.0, yaw: -2.75 },
    { no: '03', name: 'キッチン・ダイニング', sub: '約40㎡', mx: -3.1, mz: -4.3, vx: 1.2, vz: -2.9, yaw: -1.2 },
    ph ? { no: '04', name: 'テラス・ジャグジー', sub: '約32㎡', mx: -7.6, mz: 4.4, vx: -7.7, vz: 0.9, yaw: 3.1 }
       : { no: '04', name: '寝室', sub: '約32㎡', mx: -7.6, mz: 4.0, vx: -7.7, vz: 0.9, yaw: 2.6 },
    { no: '05', name: 'バスルーム', sub: '約21㎡', mx: -3.9, mz: 4.6, vx: -4.1, vz: 0.9, yaw: 3.14 },
  ];
  return { group: g, ceil, lamps, rooms };
}

// ───────── 建物の外側 ─────────
const tower = new THREE.Group(); scene.add(tower);
const floors = [];   // { f, group, inner, y, lift, to }
const pickable = [];
const finGeo = new THREE.BoxGeometry(.14, FH - .1, .34);
const finPos = [];
for (let x = -W / 2; x <= W / 2 + .01; x += 2.5) { finPos.push([x, D / 2 + .22, 0], [x, -D / 2 - .22, 0]); }
for (let z = -D / 2 + 2.33; z < D / 2 - .1; z += 2.33) { finPos.push([W / 2 + .22, z, 1], [-W / 2 - .22, z, 1]); }

function buildFloor(f) {
  const g = new THREE.Group(), y = baseY(f); g.position.y = y;
  box(g, W + 1.0, .36, D + 1.0, M.slab, 0, -.18, 0);
  box(g, W + 1.14, .14, D + 1.14, M.bronze, 0, -.07, 0);
  const gh = FH - .36;
  for (const [w, x, z, ry] of [[W + .1, 0, D / 2 + .05, 0], [W + .1, 0, -D / 2 - .05, 0], [D + .1, W / 2 + .05, 0, Math.PI / 2], [D + .1, -W / 2 - .05, 0, Math.PI / 2]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, gh), M.glass); p.position.set(x, .18 + gh / 2, z); p.rotation.y = ry; p.renderOrder = 2; g.add(p);
  }
  const fins = new THREE.InstancedMesh(finGeo, f === F_MAX ? M.bronze : M.bronzeD, finPos.length), m4 = new THREE.Matrix4();
  finPos.forEach(([a, b, side], i) => { m4.makeRotationY(side ? Math.PI / 2 : 0); m4.setPosition(a, FH / 2, b); fins.setMatrixAt(i, m4); });
  fins.castShadow = true; g.add(fins);
  const inner = box(g, W - .5, FH - .7, D - .5, glow[f % 3], 0, .2, 0);
  inner.userData.floor = f; pickable.push(inner);
  tower.add(g);
  const rec = { f, group: g, inner, fins, y, lift: 0, to: 0 }; floors.push(rec); return rec;
}
for (let f = F_MIN; f <= F_MAX; f++) buildFloor(f);

// 屋上（いちばん上のふた）
{
  const g = new THREE.Group(); g.position.y = TOP;
  box(g, W + 1.0, .4, D + 1.0, M.slab, 0, -.2, 0); box(g, W + 1.14, .16, D + 1.14, M.bronze, 0, -.08, 0);
  box(g, 9, 2.4, 6, M.bronzeD, -3, .2, 0); box(g, W + .4, 1.1, .1, M.glass, 0, .2, D / 2 + .1, false); box(g, W + .4, 1.1, .1, M.glass, 0, .2, -D / 2 - .1, false);
  box(g, .1, 1.1, D + .4, M.glass, W / 2 + .1, .2, 0, false); box(g, .1, 1.1, D + .4, M.glass, -W / 2 - .1, .2, 0, false);
  floorRect(g, 2.5, -6, 9, 6, deck, .22); plant(g, 8, -5, 1.4); plant(g, 8, 5, 1.2);
  tower.add(g); floors.push({ f: F_MAX + 1, group: g, inner: null, y: TOP, lift: 0, to: 0 });
}

// 1階（エントランス棟）と外まわり
const land = new THREE.Group(); scene.add(land);
{
  box(land, 36, POD - .2, 24, M.bronzeD, 0, 0, 0);
  box(land, 37, .3, 25, M.slab, 0, POD - .3, 0);
  for (let x = -17; x <= 17; x += 1.1) if (Math.abs(x) > 6.4) box(land, .22, POD - .6, .3, M.bronze, x, 0, 12.1);
  box(land, 12, 3.9, .3, glow[0], 0, .1, 12.0, false);
  box(land, 11, .3, 6.5, M.bronze, 0, 4.0, 15.2); for (const x of [-4.8, 4.8]) cyl(land, .16, 4.0, M.bronze, x, 0, 18, 12);
  for (const [x, z, w, d] of [[-14, 0, 5, 20], [14, 0, 5, 20]]) { box(land, w, .5, d, M.pot, x, POD, z); const h = box(land, w - .5, .7, d - .5, M.leaf, x, POD + .45, z); h.castShadow = false; }
  // 前庭
  const plaza = cyl(land, 11, .08, new THREE.MeshStandardMaterial({ map: stoneTex('#c9bcab', '#8f8372', 41, 8), roughness: .8 }), 0, 0, 27, 64); plaza.castShadow = false;
  cyl(land, 2.5, .55, M.slab, 0, .08, 27, 40); cyl(land, 2.2, .04, M.water, 0, .6, 27, 40).castShadow = false; cyl(land, .5, 1.1, M.slab, 0, .6, 27, 20, .3);
  const road = box(land, 520, .06, 9, new THREE.MeshStandardMaterial({ color: 0x3d3f42, roughness: .9 }), 0, 0, 46, false);
  road.receiveShadow = true;
  for (let x = -250; x < 250; x += 9) box(land, 4, .02, .22, M.white, x, .06, 46, false);
  // 地面
  const ground = new THREE.Mesh(new THREE.CircleGeometry(520, 64), new THREE.MeshStandardMaterial({ color: 0x5d8552, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; land.add(ground);
  const r = rng(7);
  for (let i = 0; i < 14; i++) { const lawn = new THREE.Mesh(new THREE.CircleGeometry(14 + r() * 26, 32), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.29 + r() * .04, .34, .3 + r() * .1), roughness: 1 })); lawn.rotation.x = -Math.PI / 2; const a = r() * 6.28, d = 60 + r() * 170; lawn.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); lawn.receiveShadow = true; land.add(lawn); }
  const pond = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshStandardMaterial({ color: 0x5f9db0, roughness: .15, metalness: .2 })); pond.rotation.x = -Math.PI / 2; pond.position.set(-78, .02, -40); pond.scale.set(1.6, 1, 1); land.add(pond);
  // 木
  const N = 150, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .22, 2.6, 6), M.walnut, N), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95, flatShading: true }), N);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
  while (n < N) {
    const a = r() * 6.283, d = 22 + Math.pow(r(), 1.4) * 170, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if ((Math.abs(x) < 20 && Math.abs(z) < 14) || (Math.abs(x) < 30 && z > 0 && z < 42) || Math.abs(z - 46) < 7 || Math.hypot(x + 78, z + 40) < 44) continue;
    const s = .8 + r() * .9;
    m4.makeScale(s, s, s); m4.setPosition(x, 1.3 * s, z); trunk.setMatrixAt(n, m4);
    m4.makeScale(s, s * (1 + r() * .4), s); m4.setPosition(x, 3.4 * s, z); crown.setMatrixAt(n, m4);
    crown.setColorAt(n, col.setHSL(.27 + r() * .07, .38, .2 + r() * .13)); n++;
  }
  trunk.castShadow = crown.castShadow = true; land.add(trunk, crown);
  // 遠くの街
  const cityMat = new THREE.MeshStandardMaterial({ color: 0x8a9bb0, roughness: .8, emissive: 0xffc27a, emissiveIntensity: 0 });
  const C = 150, city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityMat, C);
  for (let i = 0; i < C; i++) { const a = r() * 6.283, d = 340 + r() * 190, h = 14 + Math.pow(r(), 2.4) * 120, w = 12 + r() * 18; m4.makeScale(w, h, 10 + r() * 16); m4.setPosition(Math.cos(a) * d, h / 2, Math.sin(a) * d); city.setMatrixAt(i, m4); city.setColorAt(i, col.setHSL(.6, .16 + r() * .1, .26 + r() * .16)); }
  land.add(city); land.userData.cityMat = cityMat;
}

// 選んだ階を光らせる枠
const hi = new THREE.Mesh(new THREE.BoxGeometry(W + 1.6, FH, D + 1.6), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .22, depthWrite: false }));
hi.visible = false; scene.add(hi);

// 室内は2種類だけ作って、選んだ階に置き直す
const interiors = { res: buildInterior(false), ph: buildInterior(true) };
for (const k in interiors) { interiors[k].group.visible = false; scene.add(interiors[k].group); }
let interior = null;

// ───────── 空と光 ─────────
const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; uniform vec3 sun; uniform vec3 sunC; varying vec3 d; void main(){ vec3 n = normalize(d); float h = clamp(n.y*1.6+0.05,0.0,1.0); vec3 c = mix(bot, top, pow(h,0.6)); float s = max(dot(n, normalize(sun)),0.0); c += sunC * (pow(s,24.0)*0.55 + pow(s,900.0)*2.5); gl_FragColor = vec4(c,1.0); }',
}));
scene.add(sky);
const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x6a5a48, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight(0x8fa8ff, 0); moon.position.set(-60, 90, -40); scene.add(moon);

let yaw = 0, pitch = 0;
const state = { mode: 'exterior', floor: null, room: null, t: .33, tab: 'res', lastRes: 9 };
const sunDir = new THREE.Vector3();
const C3 = (h) => new THREE.Color(h);
const SKY = { dayT: C3(0x4f95d6), dayB: C3(0xcfe6f5), goldT: C3(0x4c6aa3), goldB: C3(0xffb681), nightT: C3(0x070b1c), nightB: C3(0x232a46) };
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
let night = 0;

function setShadowArea(center, half) {
  const c = sun.shadow.camera; c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 1; c.far = 400; c.updateProjectionMatrix();
  sun.target.position.copy(center); sun.position.copy(center).addScaledVector(sunDir, 160);
}
function applyTime(t) {
  state.t = t;
  document.querySelectorAll('input.time').forEach(i => { if (+i.value !== Math.round(t * 1000)) i.value = Math.round(t * 1000); });
  const hour = 15 + 6 * t, hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60 / 5) * 5;
  const clock = `${hh}:${String(mm).padStart(2, '0')}`; $('#clock').textContent = clock; $('#roomClock').textContent = clock;
  photoTime(t);
  const el = THREE.MathUtils.degToRad(lerp(40, -9, t)), az = lerp(1.0, 0.15, t);
  sunDir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  const sy = sunDir.y;
  night = 1 - sstep(-0.12, 0.26, sy);
  const gold = sstep(0.6, 0.18, sy) * (1 - night * .55);
  sun.color.set(0xfff3e2).lerp(tmpA.set(0xff8f45), gold);
  sun.intensity = 2.5 * sstep(-0.04, 0.2, sy);
  moon.intensity = .35 * night;
  hemi.intensity = lerp(.72, .2, night);
  hemi.color.set(0xcfe4ff).lerp(tmpA.set(0xffc9a0), gold * .8).lerp(tmpB.set(0x2b3558), night);
  const u = sky.material.uniforms;
  u.top.value.copy(SKY.dayT).lerp(SKY.goldT, gold).lerp(SKY.nightT, night);
  u.bot.value.copy(SKY.dayB).lerp(SKY.goldB, gold).lerp(SKY.nightB, night);
  u.sun.value.copy(sunDir); u.sunC.value.copy(sun.color).multiplyScalar(1 - night);
  scene.fog.color.copy(u.bot.value);
  for (const m of glow) m.emissiveIntensity = .22 + 1.9 * night;
  M.bulb.emissiveIntensity = .5 + 2.6 * night; M.onyx.emissiveIntensity = .35 + 1.3 * night;
  M.water.emissiveIntensity = .25 + .9 * night; land.userData.cityMat.emissiveIntensity = .045 * night;
  renderer.toneMappingExposure = lerp(1.0, .92, night);
  updateLamps(); placeSun();
}
function updateLamps() {
  if (!interior) return;
  const k = Math.max(night, state.mode === 'room' ? .55 : .12);
  for (const l of interior.lamps) l.intensity = l.userData.k * k * 26;
}
function placeSun() {
  if (state.floor) setShadowArea(new THREE.Vector3(0, baseY(state.floor), 0), 19);
  else setShadowArea(new THREE.Vector3(0, 12, 6), 62);
}

// ───────── カメラの動き ─────────
let fly = null;
function flyTo(pos, target, dur = 1500, done) { fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, s: performance.now(), dur, done }; controls.enabled = false; }
const aspect = () => window.innerWidth / window.innerHeight;
function fitDist(halfW, halfH) { const v = THREE.MathUtils.degToRad(camera.fov) / 2, h = Math.atan(Math.tan(v) * aspect()); return Math.max(halfW / Math.tan(h), halfH / Math.tan(v)); }
function viewExterior() { const t = new THREE.Vector3(0, TOP * .5, 2), d = fitDist(30, TOP * .78), az = .62, el = .13; return [new THREE.Vector3(t.x + Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, t.z + Math.cos(az) * Math.cos(el) * d), t]; }
function viewEntrance() { const t = new THREE.Vector3(0, 4.5, 16), d = fitDist(17, 9); return [new THREE.Vector3(d * .42, 5.5, 16 + d * .9), t]; }
function viewFloor(f) {
  const t = new THREE.Vector3(0, baseY(f) + .6, 0), portrait = aspect() < 1, el = 1.02;
  const d = portrait ? fitDist(D / 2 + 1.6, (W / 2 + 5) * .92) : fitDist(W / 2 + 2.5, (D / 2 + 4.5) * .92);
  const az = portrait ? Math.PI / 2 : 0;   // 縦長の画面では建物を90度回して長辺を縦に収める
  return [new THREE.Vector3(Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d), t];
}
function limits() {
  if (state.floor) { controls.minDistance = 9; controls.maxDistance = 110; controls.maxPolarAngle = 1.25; }
  else { controls.minDistance = 30; controls.maxDistance = 330; controls.maxPolarAngle = 1.52; }
}

// ───────── 画面の切り替え ─────────
const markers = $('#markers');
function buildMarkers() {
  markers.innerHTML = '';
  if (!interior) return;
  interior.rooms.forEach((r, i) => {
    const b = document.createElement('button'); b.className = 'mk'; b.textContent = r.no; b.dataset.name = r.name;
    b.setAttribute('aria-label', `${r.name}を見る`); b.onclick = () => enterRoom(i); markers.appendChild(b); r.el = b;
  });
}
function setTab(tab) { state.tab = tab; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); }
function label() {
  const f = state.floor;
  $('#sub').textContent = f ? (f === F_MAX ? '14階・最上階（1フロア1邸）' : `${f}階・1フロア1邸`) : (state.tab === 'ent' ? '1階・エントランス' : '架空の物件・地上14階');
  $('#floorNow').textContent = f ? `${f}階` : '—';
  $('#back').classList.toggle('show', !!f || state.tab === 'ent');
  $('#hint').classList.toggle('off', !!f || state.tab === 'ent');
  document.querySelectorAll('#floorList button').forEach(b => b.classList.toggle('on', +b.dataset.f === f));
}
function selectFloor(f) {
  if (state.mode === 'room') closeRoom();
  f = clamp(f, F_MIN, F_MAX);
  if (interior) { interior.group.visible = false; }
  for (const r of floors) { r.to = r.f > f ? 1 : 0; if (r.inner) { r.inner.visible = r.f !== f; r.fins.visible = r.f !== f; } }
  state.floor = f; state.mode = 'floor'; if (f !== F_MAX) state.lastRes = f;
  interior = f === F_MAX ? interiors.ph : interiors.res;
  interior.group.position.y = FLOOR_Y(f); interior.group.visible = true;
  setTab(f === F_MAX ? 'ph' : 'res'); buildMarkers(); label(); limits(); updateLamps(); placeSun(); hi.visible = false;
  const [p, t] = viewFloor(f); flyTo(p, t, 1700);
  $('#floorList').classList.remove('open');
}
function toExterior(entrance = false) {
  if (state.mode === 'room') closeRoom();
  for (const r of floors) { r.to = 0; if (r.inner) { r.inner.visible = true; r.fins.visible = true; } }
  if (interior) interior.group.visible = false;
  interior = null; state.floor = null; state.mode = 'exterior'; buildMarkers();
  setTab(entrance ? 'ent' : 'res'); label(); limits(); placeSun();
  const [p, t] = entrance ? viewEntrance() : viewExterior(); flyTo(p, t, 1600);
}

// ───────── 実写風の写真（AIで作った完成予想） ─────────
// 元の3Dと同じカメラ位置で作ってあるので、写真の中の位置から向きの角度を計算できる。
// 部屋を足すときは PHOTOS に1組足す（夜の写真が無い向きは night を書かない）。
const PHOTOS = {
  'res:01': { made: 9, views: [
    { key: 'table', label: '食卓側', yaw: 63, dusk: 'photo/living_table_dusk.jpg' },
    { key: 'sofa', label: 'ソファ側', yaw: 140, dusk: 'photo/living_sofa_dusk.jpg', night: 'photo/living_sofa_night.jpg' },
  ], start: 1 },
};
const P_ASPECT = 16 / 9, P_TAN = Math.tan(THREE.MathUtils.degToRad(74) / 2) * P_ASPECT;
const photo = { set: null, on: false, i: 0, pan: .5, extra: 0, iw: 1, w: 1 };
const photoLayer = $('#photo');
const roomKey = (r) => (state.floor === F_MAX ? 'ph:' : 'res:') + r.no;
for (const set of Object.values(PHOTOS)) {
  set.ready = false;
  const imgs = [];
  set.els = set.views.map(v => {
    const d = document.createElement('div'); d.className = 'pv';
    for (const k of ['dusk', 'night']) if (v[k]) { const im = new Image(); im.alt = ''; im.draggable = false; im.className = k; im.src = v[k]; d.appendChild(im); imgs.push(im); }
    photoLayer.appendChild(d); return d;
  });
  Promise.all(imgs.map(im => im.decode())).then(() => { set.ready = true; if (state.mode === 'room' && !photo.set) openPhoto(); }).catch(() => {});  // 読めなければ3Dのまま
}
function photoTime(t) {
  const n = sstep(.42, .82, t);
  photoLayer.querySelectorAll('img.night').forEach(im => { im.style.opacity = n; });
  photoCaption();
}
function photoCaption() {
  const el = $('#photoNote'); if (!photo.set) { el.textContent = ''; return; }
  if (!photo.on) { el.textContent = '3Dの模型を表示中'; return; }
  const v = photo.set.views[photo.i];
  let s = 'AIで作った完成予想です。';
  if (state.floor !== photo.set.made) s += `眺めは${photo.set.made}階のものです。`;
  if (!v.night && state.t > .6) s += 'この向きは夕方だけです。';
  if (state.t < .17) s += '昼の写真は無いので、夕方を出しています。';
  el.textContent = s;
}
function photoLayout() {
  if (!photo.on) return;
  const r = $('#roomView').getBoundingClientRect(), base = Math.max(r.height, r.width / P_ASPECT);
  const z = base * P_ASPECT > r.width * 1.3 ? 1 : 1.24, ih = base * z;
  photo.w = r.width; photo.iw = ih * P_ASPECT; photo.extra = photo.iw - r.width;
  photo.set.els.forEach((d, i) => {
    d.classList.toggle('on', i === photo.i); d.style.width = photo.iw + 'px'; d.style.height = ih + 'px';
    if (i === photo.i) d.style.transform = `translate(${-photo.extra * photo.pan}px, ${(r.height - ih) / 2}px)`;
  });
}
function photoDeg() { const u = (photo.extra * photo.pan + photo.w / 2) / photo.iw; return photo.set.views[photo.i].yaw + THREE.MathUtils.radToDeg(Math.atan((u - .5) * 2 * P_TAN)); }
function photoView(i, pan = .5) {
  photo.i = clamp(i, 0, photo.set.views.length - 1); photo.pan = pan;
  document.querySelectorAll('#views button').forEach((b, k) => { b.classList.toggle('on', k === photo.i); b.setAttribute('aria-pressed', k === photo.i); });
  photoLayout(); photoCaption();
}
function photoMove(px) {           // px ぶん右を向く。端まで来たら隣の向きへ移る
  const p = photo.pan + px / Math.max(1, photo.extra), n = photo.set.views.length;
  if (p < -.12 && photo.i > 0) { photoView(photo.i - 1, 1); return true; }
  if (p > 1.12 && photo.i < n - 1) { photoView(photo.i + 1, 0); return true; }
  photo.pan = clamp(p, 0, 1); photoLayout(); return false;
}
function photoShow(on) {
  if (!on && photo.on) { yaw = THREE.MathUtils.degToRad(photoDeg()); pitch = -.04; }
  photo.on = on; photoLayer.classList.toggle('on', on); $('#views').classList.toggle('on', on);
  $('#mode3d').textContent = on ? '3Dで見る' : '実写風で見る';
  photoLayout(); photoCaption();
}
function openPhoto() {
  const set = PHOTOS[roomKey(interior.rooms[state.room])];
  if (!set || !set.ready) { $('#photoBar').classList.remove('on'); return; }
  photo.set = set; $('#photoBar').classList.add('on');
  $('#views').innerHTML = '';
  set.views.forEach((v, i) => { const b = document.createElement('button'); b.textContent = v.label; b.onclick = () => photoView(i); $('#views').appendChild(b); });
  photoShow(true); photoView(set.start);
}
function closePhoto() { photo.on = false; photo.set = null; photoLayer.classList.remove('on'); $('#photoBar').classList.remove('on'); photoCaption(); }
let pdown = null;
photoLayer.addEventListener('pointerdown', (e) => { pdown = { x: e.clientX, pan: photo.pan }; photoLayer.setPointerCapture(e.pointerId); });
photoLayer.addEventListener('pointermove', (e) => { if (!pdown) return; photo.pan = pdown.pan; if (photoMove(pdown.x - e.clientX)) pdown = { x: e.clientX, pan: photo.pan }; });
for (const t of ['pointerup', 'pointercancel']) photoLayer.addEventListener(t, () => { pdown = null; });
$('#mode3d').onclick = () => photoShow(!photo.on);

// ───────── 部屋の中へ ─────────
function layoutCanvas() {
  if (state.mode === 'room') {
    const r = $('#roomView').getBoundingClientRect();
    Object.assign(canvas.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    Object.assign($('#roomHud').style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    renderer.setSize(r.width, r.height, false); rcam.aspect = r.width / r.height; rcam.updateProjectionMatrix(); photoLayout();
  } else {
    Object.assign(canvas.style, { left: '0', top: '0', width: '', height: '' });
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
}
// 注意書きの行数で小窓の高さが変わると中央寄せの位置も動くので、写真と3Dを合わせ直す
new ResizeObserver(() => { if (state.mode === 'room') layoutCanvas(); }).observe($('#roomCard'));
function enterRoom(i) {
  if (!interior || fly) return;
  const r = interior.rooms[i]; state.room = i;
  renderer.render(scene, camera);
  $('#roomBg').style.backgroundImage = `url(${canvas.toDataURL('image/jpeg', .6)})`;
  state.mode = 'room'; controls.enabled = false; activeCam = rcam;
  $('#roomNo').textContent = `${state.floor}階・ROOM ${r.no}`; $('#roomName').textContent = r.name; $('#roomSub').textContent = `${r.sub}（見本の数字）`;
  $('#room').classList.add('open'); $('#roomHud').classList.add('open'); canvas.classList.add('room');
  interior.ceil.visible = true; yaw = r.yaw; pitch = -.04;
  rcam.position.set(r.vx, FLOOR_Y(state.floor) + 1.5, r.vz);
  for (const m of interior.rooms) m.el.style.display = 'none';
  updateLamps(); openPhoto(); layoutCanvas(); $('#roomClose').focus();
}
function closeRoom() {
  if (state.mode !== 'room') return;
  closePhoto(); state.mode = 'floor'; state.room = null; activeCam = camera; controls.enabled = true;
  $('#room').classList.remove('open'); $('#roomHud').classList.remove('open'); canvas.classList.remove('room');
  if (interior) interior.ceil.visible = false;
  updateLamps(); layoutCanvas();
}

// ───────── 操作 ─────────
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
function pickFloor(e) {
  ptr.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(pickable.filter(o => o.visible && o.parent.visible), false)[0];
  return hit ? hit.object.userData.floor : null;
}
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, yaw, pitch }; if (state.mode === 'room') canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (state.mode === 'room') { if (down) { yaw = down.yaw - (e.clientX - down.x) * .0052; pitch = clamp(down.pitch + (e.clientY - down.y) * .004, -.55, .45); } return; }
  if (down || fly || e.pointerType === 'touch') { $('#tip').style.display = 'none'; hi.visible = false; return; }
  const f = pickFloor(e), tip = $('#tip');
  if (f && f !== state.floor) { hi.visible = true; hi.position.y = baseY(f) + FH / 2; tip.style.display = 'block'; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.textContent = f === F_MAX ? '14階（最上階）を見る' : `${f}階を見る`; canvas.style.cursor = 'pointer'; }
  else { hi.visible = false; tip.style.display = 'none'; canvas.style.cursor = ''; }
});
window.addEventListener('pointerup', (e) => {
  const d = down; down = null;
  if (!d || state.mode === 'room' || fly || e.target !== canvas) return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) return;
  const f = pickFloor(e); if (f && f !== state.floor) { $('#tip').style.display = 'none'; selectFloor(f); }
});
window.addEventListener('keydown', (e) => {
  if (state.mode !== 'room' || e.target.tagName === 'INPUT') return;
  const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return;
  if (photo.on) photoMove(d * Math.max(40, photo.extra * .2)); else yaw += d * .12;
});
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('#dlg').classList.contains('open')) $('#dlg').classList.remove('open'); else closeRoom(); } });

document.querySelectorAll('input.time').forEach(i => i.addEventListener('input', (e) => applyTime(e.target.value / 1000)));
$('#roomClose').onclick = closeRoom;
$('#roomBg').onclick = closeRoom;
$('#back').onclick = () => toExterior(false);
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
  const t = b.dataset.tab;
  if (t === 'ph') selectFloor(F_MAX); else if (t === 'ent') toExterior(true); else selectFloor(state.lastRes);
});
const list = $('#floorList');
for (let f = F_MAX; f >= F_MIN; f--) { const b = document.createElement('button'); b.dataset.f = f; b.innerHTML = `<span>${f}階</span><small>${f === F_MAX ? '最上階' : '住戸'}</small>`; b.onclick = () => selectFloor(f); list.appendChild(b); }
$('#floorBtn').onclick = () => { const o = list.classList.toggle('open'); $('#floorBtn').setAttribute('aria-expanded', o); };
const openDlg = () => $('#dlg').classList.add('open');
$('#cta').onclick = openDlg; document.querySelectorAll('[data-cta]').forEach(b => b.onclick = openDlg);
$('#dlgClose').onclick = () => $('#dlg').classList.remove('open');
$('#dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') $('#dlg').classList.remove('open'); });
window.addEventListener('resize', () => { layoutCanvas(); if (!fly && state.mode !== 'room') { const [p, t] = state.floor ? viewFloor(state.floor) : (state.tab === 'ent' ? viewEntrance() : viewExterior()); camera.position.copy(p); controls.target.copy(t); } });

// ───────── 毎フレーム ─────────
const v3 = new THREE.Vector3(); let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  for (const r of floors) {
    if (Math.abs(r.to - r.lift) > .0005) { r.lift += (r.to - r.lift) * Math.min(1, dt * (2.2 + (r.f - F_MIN) * .08)); }
    else r.lift = r.to;
    r.group.position.y = r.y + ease(r.lift) * 70; r.group.visible = r.lift < .985;
  }
  if (fly) {
    const k = clamp((now - fly.s) / fly.dur, 0, 1), e = ease(k);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target);
    if (k >= 1) { const d = fly.done; fly = null; controls.enabled = state.mode !== 'room'; d && d(); }
  } else if (state.mode !== 'room') controls.update();

  if (state.mode === 'room') {
    rcam.rotation.set(pitch, -yaw, 0, 'YXZ');
    const deg = ((Math.round(photo.on ? photoDeg() : yaw * 180 / Math.PI) % 360) + 360) % 360;
    $('#deg').textContent = deg + '°'; $('#wedge').setAttribute('transform', `rotate(${deg} 23 23)`);
  } else if (interior) {
    const w = window.innerWidth, h = window.innerHeight, show = !fly;
    for (const r of interior.rooms) {
      v3.set(r.mx, FLOOR_Y(state.floor) + 1.0, r.mz).project(camera);
      const ok = show && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      r.el.style.display = ok ? 'block' : 'none';
      if (ok) r.el.style.transform = `translate(${(v3.x * .5 + .5) * w}px, ${(-v3.y * .5 + .5) * h}px)`;
    }
  }
  sky.position.copy(activeCam.position);
  if (!photo.on) renderer.render(scene, activeCam);   // 写真で隠れている間は3Dを描かない
  requestAnimationFrame(frame);
}

// ───────── 開始 ─────────
layoutCanvas();
{ const [p, t] = viewExterior(); camera.position.copy(p); controls.target.copy(t); camera.lookAt(t); }
limits(); label(); applyTime(.33);
$('#fail').remove();
requestAnimationFrame(frame);
window.__naiken = { state, photo, photoDeg, selectFloor, enterRoom, closeRoom, toExterior, applyTime, floors, renderer };
