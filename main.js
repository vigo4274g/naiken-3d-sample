// 3D内見の見本（架空の物件「凪の塔」）
// 写真・外部モデルは使わず、建物も家具もすべてコードで組み立てている。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PLANS, makeRooms } from './rooms.js?v=202612301118';
import { sunAt, SEASONS } from './real/sun.js?v=202612301118';

const $ = (s) => document.querySelector(s);
// 開発中の実写に近い表示。URLに ?real=1 を付けたときだけ動く（付けなければ今までどおり）
const QS = new URLSearchParams(location.search), REAL = QS.get('real') === '1';
const RL = { api: null, on: false, dirty: 3, season: 'autumn', face: 0, power: 1, lamp: 'auto', curtain: { type: 'sheer', open: 0, color: 'white' }, tTo: null, openTo: null, powerTo: null, E: 1, E0: 1, shEvery: 1, exp: 1, expTo: 1, last: '', loadMs: 0 };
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
renderer.shadowMap.type = REAL ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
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

// 室内は選ばれた階のぶんだけ組み立て、離れたら片づける（スマホの負担を増やさない）
const buildInterior = makeRooms({ THREE, M, mats: { marble, marbleD, stoneD, stoneG, wood, woodD, deck }, tex, woodTex, stoneTex, rng, WH });
let interior = null;
function dropInterior() { RL.on = false; if (!interior) return; const old = interior; scene.remove(old.group); interior = null; if (REAL) setTimeout(() => old.dispose(), 60); else old.dispose(); }   // 片づけは、切り替えの動きが始まってから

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

let yaw = 0, pitch = 0, aim = null;   // aim＝指が示した向き。実写寄りの表示では、なめらかに追いかける
const state = { mode: 'exterior', floor: null, room: null, t: .33, tab: 'res', lastRes: 9 };
const sunDir = new THREE.Vector3();
const C3 = (h) => new THREE.Color(h);
const SKY = { dayT: C3(0x4f95d6), dayB: C3(0xcfe6f5), goldT: C3(0x4c6aa3), goldB: C3(0xffb681), nightT: C3(0x070b1c), nightB: C3(0x232a46) };
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
let night = 0;

function setShadowArea(center, half) {
  const c = sun.shadow.camera; c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 1; c.far = 400; c.updateProjectionMatrix();
  if (REAL && state.floor) { sun.shadow.radius = state.mode === 'room' ? 2.2 : 1; c.near = 128; c.far = 192; c.updateProjectionMatrix(); sun.shadow.bias = -.0003; sun.shadow.normalBias = .025; } else if (REAL) { sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; }
  sun.target.position.copy(center); sun.position.copy(center).addScaledVector(sunDir, 160);
}
function applyTime(t) {
  state.t = t;
  document.querySelectorAll('input.time:not(.set)').forEach(i => { const v = Math.round((RL.tTo ?? t) * 1000); if (+i.value !== v) i.value = v; });
  const hour = REAL ? 5 + 17 * t : 15 + 6 * t, hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60 / 5) * 5;
  const clock = `${hh}:${String(mm).padStart(2, '0')}`; $('#clock').textContent = clock; $('#roomClock').textContent = clock;
  photoTime(t);
  let el = THREE.MathUtils.degToRad(lerp(40, -9, t)), az = lerp(1.0, 0.15, t);
  if (REAL) { const s = sunAt(SEASONS[RL.season].n, hour); el = s.el; az = Math.PI / 2 - (s.az - RL.face); RL.el = el; RL.az = az; }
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
  updateLamps(); placeSun(); if (REAL) realLight(gold);
}
function updateLamps() {
  if (!interior || RL.on) return;
  const k = Math.max(night, state.mode === 'room' ? .55 : .12);
  for (const l of interior.lamps) l.intensity = l.userData.k * k * 26;
}
function placeSun() {
  if (state.floor) setShadowArea(new THREE.Vector3(0, baseY(state.floor) + (REAL && state.mode === 'room' ? 1.4 : 0), 0), REAL && state.mode === 'room' ? 12.7 : 19);   // 部屋の中では、影の細かさをその階だけに集める
  else setShadowArea(new THREE.Vector3(0, 12, 6), 62);
}

// ───────── カメラの動き ─────────
let fly = null;
function flyTo(pos, target, dur = 1500, done) { fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, s: performance.now(), dur, done }; controls.enabled = false; }
// 飛んでいる途中で部屋を選ばれたら、その場で着地させる
function landNow() { if (fly) { camera.position.copy(fly.p1); controls.target.copy(fly.t1); camera.lookAt(fly.t1); fly = null; } }
// 上のボタンと下のボタンの間（空いている所）に絵の中心をずらす。shift＝上へずらす量（px）
let shift = 0, shiftTo = 0;
function setShift(v) { shift = v; const w = window.innerWidth, h = window.innerHeight; if (Math.abs(v) < .5) camera.clearViewOffset(); else camera.setViewOffset(w, h, 0, v, w, h); }
const aspect = () => window.innerWidth / window.innerHeight;
function fitDist(halfW, halfH) { const v = THREE.MathUtils.degToRad(camera.fov) / 2, h = Math.atan(Math.tan(v) * aspect()); return Math.max(halfW / Math.tan(h), halfH / Math.tan(v)); }
function viewExterior() { shiftTo = 0; const t = new THREE.Vector3(0, TOP * .5, 2), d = fitDist(30, TOP * .78), az = .62, el = .13; return [new THREE.Vector3(t.x + Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, t.z + Math.cos(az) * Math.cos(el) * d), t]; }
function viewEntrance() { shiftTo = 0; const t = new THREE.Vector3(0, 4.5, 16), d = fitDist(17, 9); return [new THREE.Vector3(d * .42, 5.5, 16 + d * .9), t]; }
function viewFloor(f) {
  const t = new THREE.Vector3(0, baseY(f) + .6, 0), portrait = aspect() < 1, el = 1.02;
  const d = portrait ? fitDist(D / 2 + 1.6, (W / 2 + 5) * .92) : fitDist(W / 2 + 2.5, (D / 2 + 4.5) * .92);
  const az = portrait ? Math.PI / 2 : 0;   // 縦長の画面では建物を90度回して長辺を縦に収める
  const h = window.innerHeight, small = window.innerWidth <= 720, y1 = small ? 176 : 126, y2 = h - (small ? 218 : 166), probe = new THREE.PerspectiveCamera(camera.fov, aspect(), 1, 900), q = new THREE.Vector3();
  let dist = d, pos, mid = h / 2;
  for (let n = 0; n < 6; n++) {
    pos = new THREE.Vector3(Math.sin(az) * Math.cos(el) * dist, t.y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    probe.position.copy(pos); probe.lookAt(t); probe.updateMatrixWorld(); let a = 1e9, b = -1e9;
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) for (const y of [0, 2.9]) { const py = (.5 - q.set(x, FLOOR_Y(f) + y, z).project(probe).y * .5) * h; a = Math.min(a, py); b = Math.max(b, py); }
    mid = (a + b) / 2; if (b - a <= y2 - y1) break; dist *= (b - a) / (y2 - y1) * 1.005;
  }
  shiftTo = mid - (y1 + y2) / 2;
  return [pos, t];
}
function limits() {
  if (state.floor) { controls.minDistance = 9; controls.maxDistance = 110; controls.maxPolarAngle = 1.25; }
  else { controls.minDistance = 30; controls.maxDistance = 330; controls.maxPolarAngle = 1.52; }
}

// ───────── 画面の切り替え ─────────
const markers = $('#markers');
function buildMarkers() {
  markers.innerHTML = ''; $('#roomBar').innerHTML = ''; $('#roomNav').innerHTML = ''; $('#roomBar').classList.toggle('show', !!interior);
  if (!interior) return;
  interior.rooms.forEach((r, i) => {
    const b = document.createElement('button'); b.className = 'mk'; b.innerHTML = `<b>${r.no}</b><span>${r.name}</span>`;
    b.setAttribute('aria-label', `${r.name}を見る`); b.onclick = () => enterRoom(i); markers.appendChild(b); r.el = b;
    for (const bar of ['#roomBar', '#roomNav']) {   // 間取りの画面用と、部屋の中用
      const c = document.createElement('button'); c.innerHTML = `<small>${r.no}</small>` + r.name.replace(/(?!^)(リビング|ダイニング|ジャグジー|バスルーム)$/, '<wbr>$1');
      c.onclick = () => { landNow(); enterRoom(i); }; $(bar).appendChild(c);
    }
  });
}
function setTab(tab) { state.tab = tab; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); }
function label() {
  const f = state.floor;
  $('#sub').textContent = f ? `${f}階・${PLANS[f].name}・${PLANS[f].ldk}` : (state.tab === 'ent' ? '1階・エントランス' : '架空の物件・地上14階');
  $('#floorNow').textContent = f ? `${f}階` : '—';
  $('#back').classList.toggle('show', !!f || state.tab === 'ent');
  $('#hint').classList.toggle('off', !!f || state.tab === 'ent');
  document.querySelectorAll('#floorList button').forEach(b => b.classList.toggle('on', +b.dataset.f === f));
}
function selectFloor(f) {
  if (state.mode === 'room') closeRoom();
  f = clamp(f, F_MIN, F_MAX);
  for (const r of floors) { r.to = r.f > f ? 1 : 0; if (r.inner) { r.inner.visible = r.f !== f; r.fins.visible = r.f !== f; } }
  state.floor = f; state.mode = 'floor'; if (f !== F_MAX) state.lastRes = f;
  dropInterior(); interior = buildInterior(f);
  interior.group.position.y = FLOOR_Y(f); scene.add(interior.group); if (REAL) realLoad(f);
  setTab(f === F_MAX ? 'ph' : 'res'); buildMarkers(); label(); limits(); updateLamps(); placeSun(); hi.visible = false;
  const [p, t] = viewFloor(f); flyTo(p, t, 1700);
  closeList(); keepHistory();
}
function toExterior(entrance = false) {
  if (state.mode === 'room') closeRoom();
  for (const r of floors) { r.to = 0; if (r.inner) { r.inner.visible = true; r.fins.visible = true; } }
  dropInterior(); if (REAL) { seq++; window.__drop?.(0); $('#realState').textContent = ''; } state.floor = null; state.mode = 'exterior'; buildMarkers();
  setTab(entrance ? 'ent' : 'res'); label(); limits(); placeSun();
  const [p, t] = entrance ? viewEntrance() : viewExterior(); flyTo(p, t, 1600); closeList(); keepHistory();
}

// ───────── 実写風の写真（AIで作った完成予想） ─────────
// 元の3Dと同じカメラ位置で作ってあるので、写真の中の位置から向きの角度を計算できる。
// 部屋を足すときは PHOTOS に1組足す（夜の写真が無い向きは night を書かない）。
const PHOTOS = {
  '9:01': { made: 9, views: [
    { key: 'table', label: '食卓側', yaw: 63, dusk: 'photo/living_table_dusk.jpg' },
    { key: 'sofa', label: 'ソファ側', yaw: 140, dusk: 'photo/living_sofa_dusk.jpg', night: 'photo/living_sofa_night.jpg' },
  ], start: 1 },
};
const P_ASPECT = 16 / 9, P_TAN = Math.tan(THREE.MathUtils.degToRad(74) / 2) * P_ASPECT;
const photo = { set: null, on: false, i: 0, pan: .5, extra: 0, iw: 1, w: 1 };
const photoLayer = $('#photo');
const roomKey = (r) => `${state.floor}:${r.no}`;   // 写真は、その間取りの階だけに出す
if (!REAL) for (const set of Object.values(PHOTOS)) {   // 新しい表示では写真を使わないので読まない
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
function photoDeg(px = photo.w / 2) { const u = (photo.extra * photo.pan + px) / photo.iw;   // px＝画面の左端からの位置
  return photo.set.views[photo.i].yaw + THREE.MathUtils.radToDeg(Math.atan((u - .5) * 2 * P_TAN)); }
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
  const set = REAL ? null : PHOTOS[roomKey(interior.rooms[state.room])];
  if (!set || !set.ready) { $('#photoBar').classList.remove('on'); return; }
  photo.set = set; $('#photoBar').classList.add('on');
  $('#views').innerHTML = '';
  set.views.forEach((v, i) => { const b = document.createElement('button'); b.textContent = v.label; b.onclick = () => photoView(i); $('#views').appendChild(b); });
  photoShow(true); photoView(set.start);
}
function closePhoto() { photo.on = false; photo.set = null; photoLayer.classList.remove('on'); $('#photoBar').classList.remove('on'); photoCaption(); }
let pdown = null;
photoLayer.addEventListener('pointerdown', (e) => { pdown = { x: e.clientX, pan: photo.pan }; photoLayer.setPointerCapture(e.pointerId); });
photoLayer.addEventListener('pointermove', (e) => { if (!pdown) return; $('#dragHint').classList.add('off'); photo.pan = pdown.pan; if (photoMove(pdown.x - e.clientX)) pdown = { x: e.clientX, pan: photo.pan }; });
for (const t of ['pointerup', 'pointercancel']) photoLayer.addEventListener(t, () => { pdown = null; });
$('#mode3d').onclick = () => photoShow(!photo.on);

// ───────── 左上の小さな間取り図（今いる場所と、見えている範囲） ─────────
// 向きは「間取りの画面」と同じ（縦長の画面では90度回す）
const map = { key: '', to: null, eye: null, cone: null };
function drawMap() {
  const tall = aspect() < 1, r = interior.rooms[state.room], to = map.to = tall ? (x, z) => [-z, x] : (x, z) => [x, z];
  const w = tall ? D : W, h = tall ? W : D, P = (x, z) => to(x, z).map(n => n.toFixed(2)).join(' '), box = $('#roomView').getBoundingClientRect();
  const px = Math.min(tall ? 126 : 92, box.height * (tall ? .42 : .34)) / (h + .8), svg = $('#map');   // 1mが何pxか
  svg.setAttribute('viewBox', `${-w / 2 - .4} ${-h / 2 - .4} ${w + .8} ${h + .8}`); svg.setAttribute('width', (w + .8) * px); svg.setAttribute('height', (h + .8) * px);
  const fs = 10 / px;
  svg.innerHTML = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="rgba(246,239,230,.16)" stroke="#f6efe6" stroke-width="${1.4 / px}"/>`
    + '<path id="mapCone" fill="#ffc46b" fill-opacity=".72"/>'
    + `<path d="${interior.segs.map(([a, b, c, d]) => `M${P(a, b)}L${P(c, d)}`).join('')}" stroke="#f6efe6" stroke-width="${1.4 / px}" fill="none"/>`
    + interior.rooms.map((m) => { const [x, y] = to(m.mx, m.mz), [ex, ey] = to(r.vx, r.vz); return Math.hypot((x - ex) * px, (y - ey) * px) < 13 ? '' : `<text x="${x}" y="${y}" font-size="${fs}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="#1b1512" stroke-width="${2.4 / px}" paint-order="stroke">${m.no}</text>`; }).join('')
    + `<circle cx="${to(r.vx, r.vz)[0]}" cy="${to(r.vx, r.vz)[1]}" r="${4.2 / px}" fill="#ff8a3d" stroke="#fff" stroke-width="${1.6 / px}"/>`;
  map.eye = [r.vx, r.vz]; map.cone = $('#mapCone'); map.key = '';
}
function sightLen(ox, oz, dx, dz) {   // 壁か窓に当たるまでの距離
  let t = Math.min(dx > 0 ? (W / 2 - ox) / dx : dx < 0 ? (-W / 2 - ox) / dx : 1e9, dz > 0 ? (D / 2 - oz) / dz : dz < 0 ? (-D / 2 - oz) / dz : 1e9);
  for (const [x1, z1, x2, z2] of interior.segs) {
    const hz = z1 === z2, k = hz ? (z1 - oz) / dz : (x1 - ox) / dx; if (!(k > 0 && k < t)) continue;
    const p = hz ? ox + dx * k : oz + dz * k; if (p >= Math.min(hz ? x1 : z1, hz ? x2 : z2) && p <= Math.max(hz ? x1 : z1, hz ? x2 : z2)) t = k;
  }
  return t;
}
function turnMap() {
  if (!map.cone) return;
  let a, b;
  if (photo.on) { a = THREE.MathUtils.degToRad(photoDeg(0)); b = THREE.MathUtils.degToRad(photoDeg(photo.w)); }
  else { const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(rcam.fov) / 2) * rcam.aspect); a = yaw - half; b = yaw + half; }
  const key = a.toFixed(3) + b.toFixed(3); if (key === map.key) return; map.key = key;
  const [ox, oz] = map.eye, pts = [[ox, oz]];
  for (let i = 0; i <= 48; i++) { const q = a + (b - a) * i / 48, dx = Math.sin(q), dz = -Math.cos(q), t = sightLen(ox, oz, dx, dz); pts.push([ox + dx * t, oz + dz * t]); }
  map.cone.setAttribute('d', 'M' + pts.map(p => map.to(...p).map(n => n.toFixed(2)).join(' ')).join('L') + 'Z');
}

// ───────── 部屋の中へ ─────────
function layoutCanvas() {
  if (state.mode === 'room') {
    const r = $('#roomView').getBoundingClientRect();
    if (r.width < 2 || r.height < 2) { requestAnimationFrame(() => state.mode === 'room' && layoutCanvas()); return; }   // まだ画面に出ていないときは、次のコマで合わせる
    Object.assign(canvas.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    Object.assign($('#roomHud').style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    const pr = renderer.getPixelRatio(); if (!REAL || canvas.width !== Math.floor(r.width * pr) || canvas.height !== Math.floor(r.height * pr)) renderer.setSize(r.width, r.height, false);   // 同じ大きさなら作り直さない
    rcam.aspect = r.width / r.height; rcam.updateProjectionMatrix(); photoLayout(); drawMap();
  } else {
    Object.assign(canvas.style, { left: '0', top: '0', width: '', height: '' });
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
}
// 注意書きの行数で小窓の高さが変わると中央寄せの位置も動くので、写真と3Dを合わせ直す
{ const ro = new ResizeObserver(() => { if (state.mode === 'room') layoutCanvas(); }); ro.observe($('#roomCard')); ro.observe($('#roomView')); }
function fadeIn(el) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
function enterRoom(i) {
  if (!interior || fly) return;
  const moving = state.mode === 'room';   // 部屋の中から、そのまま別の部屋へ移るとき
  if (moving && state.room === i) return;
  const r = interior.rooms[i]; state.room = i;
  if (moving) { closePhoto(); down = pdown = null; if (!RL.on) fadeIn(canvas); fadeIn(photoLayer); }
  else if (RL.on) roomBack();
  else { renderer.render(scene, camera); $('#roomBg').style.backgroundImage = `url(${canvas.toDataURL('image/jpeg', .6)})`; }
  [...$('#roomNav').children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  state.mode = 'room'; controls.enabled = false; activeCam = rcam;
  $('#roomNo').textContent = `${state.floor}階 ${PLANS[state.floor].name}・ROOM ${r.no}`; $('#roomName').textContent = r.name; $('#roomSub').textContent = `${r.sub}（見本の数字）`;
  $('#room').classList.add('open'); $('#roomHud').classList.add('open'); canvas.classList.add('room');
  interior.ceil.visible = true; yaw = r.yaw; pitch = -.04; aim = null;
  rcam.position.set(r.vx, FLOOR_Y(state.floor) + 1.5, r.vz);
  for (const m of interior.rooms) m.el.style.display = 'none';
  updateLamps(); openPhoto(); layoutCanvas(); if (REAL) realEnter(moving); if (!moving) $('#roomClose').focus(); keepHistory();
}
function closeRoom() {
  if (state.mode !== 'room') return;
  closePhoto(); state.mode = 'floor'; state.room = null; activeCam = camera; controls.enabled = true;
  $('#room').classList.remove('open'); $('#roomHud').classList.remove('open'); canvas.classList.remove('room');
  if (interior) interior.ceil.visible = false;
  updateLamps(); layoutCanvas(); if (REAL) realLeave();
}

// ───────── スマホの「戻る」 ─────────
// 部屋 → 間取り → 建物全体 の順に1段ずつ戻す。押した段の数だけ履歴を積んでおく。
let hist = 0;
const depth = () => state.mode === 'room' ? 2 : (state.floor || state.tab === 'ent') ? 1 : 0;
function keepHistory() { while (hist < depth()) { history.pushState({ naiken: ++hist }, ''); } }
window.addEventListener('popstate', () => {
  hist = Math.max(0, hist - 1);
  if ($('#dlg').classList.contains('open')) $('#dlg').classList.remove('open');
  else if (state.mode === 'room') closeRoom();
  else if (depth() === 1) toExterior(false);
  keepHistory();
});
function closeList() { $('#floorList').classList.remove('open'); $('#floorBtn').setAttribute('aria-expanded', false); }

// ───────── 操作 ─────────
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null; const fingers = new Set();
function pickFloor(e) {
  ptr.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(pickable.filter(o => o.visible && o.parent.visible), false)[0];
  return hit ? hit.object.userData.floor : null;
}
canvas.addEventListener('pointerdown', (e) => {
  closeList(); fingers.add(e.pointerId);
  down = { x: e.clientX, y: e.clientY, yaw, pitch, multi: fingers.size > 1 }; if (state.mode === 'room') canvas.setPointerCapture(e.pointerId);
});
window.addEventListener('pointercancel', (e) => { fingers.delete(e.pointerId); down = null; });
canvas.addEventListener('pointermove', (e) => {
  if (state.mode === 'room') { if (down) { $('#dragHint').classList.add('off'); const y = down.yaw - (e.clientX - down.x) * .0052, p = clamp(down.pitch + (e.clientY - down.y) * .004, -.55, .45); if (REAL) { const t = performance.now(), dt = Math.max(4, t - (down.t || t - 16)); down.v = lerp(down.v || 0, (y - (aim ? aim.yaw : yaw)) / dt, .5); down.t = t; aim = { yaw: y, pitch: p }; } else { yaw = y; pitch = p; } } return; }
  if (down || fly || e.pointerType === 'touch') { $('#tip').style.display = 'none'; hi.visible = false; return; }
  const f = pickFloor(e), tip = $('#tip');
  if (f && f !== state.floor) { hi.visible = true; hi.position.y = baseY(f) + FH / 2; tip.style.display = 'block'; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.textContent = f === F_MAX ? '14階（最上階）を見る' : `${f}階を見る`; canvas.style.cursor = 'pointer'; }
  else { hi.visible = false; tip.style.display = 'none'; canvas.style.cursor = ''; }
});
window.addEventListener('pointerup', (e) => {
  const d = down; down = null; fingers.delete(e.pointerId);
  if (REAL && d?.v && aim && performance.now() - d.t < 60) aim.yaw += clamp(d.v * 110, -.5, .5);   // 指を離したあと、少しだけ流れて止まる
  if (!d || d.multi || state.mode === 'room' || fly || e.target !== canvas) return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) return;
  const f = pickFloor(e); if (f && f !== state.floor) { $('#tip').style.display = 'none'; selectFloor(f); }
});
window.addEventListener('keydown', (e) => {
  if (state.mode !== 'room' || e.target.tagName === 'INPUT') return;
  const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return;
  if (photo.on) photoMove(d * Math.max(40, photo.extra * .2)); else yaw += d * .12;
});
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('#dlg').classList.contains('open')) $('#dlg').classList.remove('open'); else closeRoom(); } });

document.querySelectorAll('input.time:not(.set)').forEach(i => i.addEventListener('input', (e) => { const v = e.target.value / 1000; if (REAL && RL.on) RL.tTo = v; else applyTime(v); }));
$('#roomClose').onclick = closeRoom;
$('#roomBg').onclick = closeRoom;
$('#back').onclick = () => toExterior(false);
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
  const t = b.dataset.tab;
  if (t === 'ph') selectFloor(F_MAX); else if (t === 'ent') toExterior(true); else selectFloor(state.lastRes);
});
const list = $('#floorList');
for (let f = F_MAX; f >= F_MIN; f--) { const b = document.createElement('button'); b.dataset.f = f; b.innerHTML = `<span>${f}階</span><small>${PLANS[f].name} ${PLANS[f].ldk}</small>`; b.onclick = () => selectFloor(f); list.appendChild(b); }
$('#floorBtn').onclick = () => { const o = list.classList.toggle('open'); $('#floorBtn').setAttribute('aria-expanded', o); };
const openDlg = () => $('#dlg').classList.add('open');
$('#cta').onclick = openDlg; document.querySelectorAll('[data-cta]').forEach(b => b.onclick = openDlg);
$('#dlgClose').onclick = () => $('#dlg').classList.remove('open');
$('#dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') $('#dlg').classList.remove('open'); });
let lastW = window.innerWidth;
window.addEventListener('resize', () => { layoutCanvas(); const turned = window.innerWidth !== lastW; lastW = window.innerWidth; if (turned && !fly && state.mode !== 'room') { const [p, t] = state.floor ? viewFloor(state.floor) : (state.tab === 'ent' ? viewEntrance() : viewExterior()); camera.position.copy(p); controls.target.copy(t); setShift(shiftTo); } else if (shift) setShift(shift); });

// ───────── 毎フレーム ─────────
const v3 = new THREE.Vector3(); let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  for (const r of floors) {
    if (Math.abs(r.to - r.lift) > .0005) { r.lift += (r.to - r.lift) * Math.min(1, dt * (2.2 + (r.f - F_MIN) * .08)); }
    else r.lift = r.to;
    const put = REAL && r.f === state.floor;   // 選んだ階の床板は最初から所定の位置に（降りてくる途中で部屋の床を隠さないように）
    r.group.position.y = r.y + (put ? 0 : ease(r.lift) * 70); r.group.visible = (put || r.lift < .985) && !(REAL && state.mode === 'room' && r.f !== state.floor);
  }
  if (shift !== shiftTo) setShift(Math.abs(shiftTo - shift) < .6 ? shiftTo : shift + (shiftTo - shift) * Math.min(1, dt * 4));
  if (fly) {
    const k = clamp((now - fly.s) / fly.dur, 0, 1), e = ease(k);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); camera.lookAt(controls.target);
    if (k >= 1) { const d = fly.done; fly = null; controls.enabled = state.mode !== 'room'; d && d(); }
  } else if (state.mode !== 'room') controls.update();

  if (state.mode === 'room') {
    if (aim) { const k = 1 - Math.exp(-dt * (down ? 26 : 11)); yaw += (aim.yaw - yaw) * k; pitch += (aim.pitch - pitch) * k; if (!down && Math.abs(aim.yaw - yaw) + Math.abs(aim.pitch - pitch) < .0004) aim = null; }
    rcam.rotation.set(pitch, -yaw, 0, 'YXZ');
    turnMap();
  } else if (interior) {
    const w = window.innerWidth, h = window.innerHeight, show = !fly;
    const on = [];
    for (const r of interior.rooms) {
      v3.set(r.mx, FLOOR_Y(state.floor) + 1.0, r.mz).project(camera);
      const ok = show && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      r.el.style.display = ok ? 'block' : 'none';
      if (ok) on.push({ el: r.el, x: (v3.x * .5 + .5) * w, y: (-v3.y * .5 + .5) * h });
    }
    // 丸（46px）どうしが近すぎると押し間違えるので、50px以上離す
    if (w <= 720) for (let n = 0; n < 8; n++) for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) {
      const p = on[a], q = on[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = (66 - d) / 2; if (Math.abs(dx) >= 49 || Math.abs(dy) >= 49 || m <= 0) continue;
      p.x -= dx / d * Math.min(m, 3); p.y -= dy / d * Math.min(m, 3); q.x += dx / d * Math.min(m, 3); q.y += dy / d * Math.min(m, 3);
    }
    for (const o of on) o.el.style.transform = `translate(${o.x}px, ${o.y - 23}px) translateX(-50%)`;
  }
  sky.position.copy(activeCam.position);
  if (REAL) { realFrame(now); return requestAnimationFrame(frame); }
  if (!photo.on) renderer.render(scene, activeCam);   // 写真で隠れている間は3Dを描かない
  requestAnimationFrame(frame);
}

// ───────── 実写に近い表示（?real=1） ─────────
const READY = [2,3,4,5,6,7,8,9,10,11,12,13,14];
let real$ = null, seq = 0, capAt = 0;
let firstDone; const first = PLANS[QS.get('f')] ? new Promise(r => { firstDone = r; setTimeout(r, 12000); }) : null;   // 階を直接開くリンクでは、街の外壁の写真より部屋を先に読む
function loadTown() { return RL.townP ||= import('./real/town.js?v=202612301118').then(m => { RL.town = m.createTown({ after: first, dirty: () => { RL.dirty = Math.max(RL.dirty, 2); }, renderer, rng, sky, land, base: new URL('./real/', import.meta.url).href }); applyTime(state.t); }); }
// 仮の部屋は、灯りの代わりに素材そのものを少し光らせる（夜に切り替えた時、真っ暗にならないように）
const litM = new WeakMap(), warm = { value: 0 };
function selfLit(g) {
  warm.value = .03 + .2 * night; g.traverse(o => { const m = o.material; if (!m || !m.isMeshStandardMaterial || m.emissive.getHex() || litM.get(m) === m) return; let c = litM.get(m); if (!c) { c = m.clone(); if (m.map) c.emissive.setRGB(.5, .43, .34); else c.emissive.copy(m.color).multiply(tmpA.setRGB(1, .86, .68)); litM.set(m, c); litM.set(c, c); } c.emissiveIntensity = warm.value; o.material = c; });
}
function needSun() { const S = THREE.MathUtils.smoothstep, hi = S(RL.el, .2, .52), east = S(-Math.cos(RL.az), -.25, .45); return [...(hi > 0 ? ['sun_day'] : []), ...(hi < 1 && east < 1 ? ['sun_dusk'] : []), ...(hi < 1 && east > 0 ? ['sun_dawn'] : [])]; }   // 今の時刻に使う光だけ先に読む
async function nextDoor(id, f) {   // 今の階がそろったら、上下の階を裏で読んでおく（通信量を抑える設定のときはしない）
  if (navigator.connection?.saveData) return; for (const g of [f + 1, f - 1]) if (g >= F_MIN && g <= F_MAX && (!READY || READY.includes(g)) && id === seq && state.floor === f) await window.__grab?.(g, true, needSun());
}
function realLoad(f) {
  const id = ++seq, t0 = performance.now(); if (READY && !READY.includes(f)) { $('#realState').textContent = `細かい表示は${READY.join('・')}階だけ。ほかは準備中`; return; }
  const suns = needSun(); window.__grab?.(f, false, suns); const signal = window.__preA?.[f]?.signal; for (const l of interior.lamps) l.visible = false; selfLit(interior.group);   // 仮の部屋の灯りは使わない（灯りの数が変わるたびに、建物全部の描き方が作り直しになって止まるため）
  $('#realState').textContent = '細かい表示を読み込み中…';
  real$ ||= import('./real/real.js?v=202612301118').then(m => RL.api = m.createReal({ renderer, scene, artMat: buildInterior.artMat }));
  const town = loadTown();
  real$.then(api => api.load(f, rcam, suns, signal)).then(async it => { await town; return it; }).then(it => {
    if (id !== seq || state.floor !== f || !interior) return it.dispose();   // 読んでいる間に別の階へ移った
    const old = interior; scene.remove(old.group); setTimeout(() => old.dispose(), 400);
    interior = { ...it, rooms: old.rooms, segs: old.segs, lamps: [] }; it.group.position.y = FLOOR_Y(f); it.ceil.visible = state.mode === 'room'; scene.add(it.group);
    RL.on = true; RL.ready = false; RL.full = 0; RL.loadMs = performance.now() - t0; $('#realState').textContent = ''; applyTime(state.t); flushLight(); RL.E0 = RL.E; it.show(null); if (state.mode === 'room') realEnter(false); else { aimExp(RL.lum); RL.exp = RL.expTo; capStep = -1; capAt = 1; }
    // 大きな形を平均の色で先に出し、残りの光→小物→模様の画像の順に、止まらないように足していく
    const cur = () => id === seq && interior && interior.parts === it.parts, soft = (p) => p.catch(e => { if (e.name !== 'AbortError') console.error(e); }), again = () => { if (cur() && !RL.hold && capStep < 0) capAt = 1; }, dirty = () => { RL.dirty = Math.max(RL.dirty, 2); };
    (async () => {
      const cube = soft(it.cube()), more = soft(it.lights(cur, cube).then(() => { if (cur()) applyTime(state.t); })); await cube; if (!cur()) return; RL.ready = true; await soft(it.precut(cur)); await more;
      await soft(it.rest(cur)); if (cur()) { shadowDue = true; dirty(); again(); } await soft(it.stream(cur, () => { dirty(); firstDone?.(); })); if (cur()) { RL.full = f; again(); warmUp(id); nextDoor(id, f); }
    })().finally(() => firstDone?.());
  }).catch(e => { firstDone?.(); if (e.name === 'AbortError') return; console.error(e); if (id === seq && interior) { for (const l of interior.lamps) l.visible = true; interior.group.traverse(o => { if (o.material && litM.get(o.material) === o.material) o.material.emissiveIntensity = 0; }); } if (id === seq) $('#realState').textContent = '細かい表示を読み込めませんでした。簡易表示のままです。'; });
}
let wasLift = false, lightDue = null, shadowAt = 0, shadowDue = false, capStep = -1, capP = null;
function realLight(gold = 0) { lightDue = gold; RL.dirty = Math.max(RL.dirty, 2); if (!RL.on) flushLight(); }
function flushLight() { if (lightDue == null) return; const g = lightDue; lightDue = null; lightNow(g); }
function lightNow(gold) {
  RL.dirty = 3; moon.intensity = 0; RL.town?.set(night); scene.fog.near = 60; scene.fog.far = lerp(760, 900, night); if (night < 1) scene.fog.color.lerp(tmpA.set(0xdfeaf2), .35 * (1 - night)); const up = sstep(-.02, .12, sunDir.y); sun.intensity = 5.5 * RL.power * up;
  shadowDue = true; if (!RL.on) { renderer.shadowMap.needsUpdate = true; return; }
  const lamp = RL.lamp === 'on' ? 1 : RL.lamp === 'off' ? 0 : Math.max(lerp(.12, 1, sstep(.3, -.02, sunDir.y)), /velvet|black/.test(RL.curtain.type) ? .55 * (1 - RL.curtain.open) : 0);   // 自動：暗くなるか、光を通さない布を閉めたら点ける
  const skyC = new THREE.Color(.93, .98, 1.06).lerp(tmpA.setRGB(1.08, .86, .72), gold * .75).lerp(tmpB.setRGB(.42, .55, 1), night), skyI = lerp(.62, .012, night) * lerp(1, .75, gold) * (.55 + .45 * RL.power);
  sun.intensity *= RL.api.light(interior, { el: RL.el, az: RL.az, sunC: sun.color, sunI: 5.5 * RL.power * up, skyC, skyI, lamp }, RL.curtain);
  RL.E = interior.energy; const q = RL.E / RL.E0; RL.api.dim(clamp(q, .02, 4)); if (RL.lum) aimExp(RL.lum * q);   // 動かしている間は見積もりで合わせ、止まったら撮り直す
  capAt = performance.now() + 160; capStep = -1;
}
async function warmUp(id) {   // 部屋に入る前に、部屋の中で使う描画の準備を少しずつ済ませる（画面には出ない）。途中で部屋に入られたら待ち、間取りに戻ったら続ける
  if (state.mode !== 'room') { const e = $('#room'); e.style.visibility = 'hidden'; e.classList.add('open'); e.getBoundingClientRect(); $('#roomView').getBoundingClientRect(); if (state.mode !== 'room') e.classList.remove('open'); e.style.visibility = ''; }   // 小窓の配置を先に1回計算しておく
  for (const k of ['lace', 'linen', 'drape', 'velvet', 'black']) { await new Promise(r => setTimeout(r, 60)); if (id === seq && state.mode !== 'room') RL.api.cloth(k); }
  if (id !== seq || !interior?.show) return;   // 生地も先に描いておく
  let n = 0; const cam = rcam.clone(), i0 = interior; for (const r of i0.rooms) for (let k = 0; k < 4; k++) {
    await new Promise(r => requestAnimationFrame(r)); if (id !== seq || interior !== i0) return; if (state.mode === 'room' || fly) { k--; if (!fly) await new Promise(r => setTimeout(r, 250)); continue; }
    cam.position.set(r.vx, FLOOR_Y(state.floor) + 1.5, r.vz); cam.rotation.set(-.05, k * Math.PI / 2, 0, 'YXZ'); cam.fov = 95; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); i0.ceil.visible = true; i0.show(i0.rooms.indexOf(r)); renderer.setViewport(0, 0, 64, 64); renderer.render(scene, cam); if (n < 6) { if (!n) RL.api.begin(cam.position); RL.api.face(n); } n++; renderer.setViewport(0, 0, canvas.width / renderer.getPixelRatio(), canvas.height / renderer.getPixelRatio()); i0.show(null); i0.ceil.visible = false; renderer.render(scene, activeCam);
  }
}
// 影だけを描き直す。影には階の全部の形を使い、画面には見える所だけを使う
const awayCam = new THREE.PerspectiveCamera(1, 1, .01, .02), tiny = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
function castShadows(room) {
  if (sun.intensity < .02) return; if (room) interior.show(null); awayCam.position.set(0, 900, 0); awayCam.updateMatrixWorld(); const sk = sky.visible, ex = renderer.toneMapping; sky.visible = false; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(tiny); renderer.render(scene, awayCam); renderer.setRenderTarget(null); renderer.toneMapping = ex; sky.visible = sk; if (room) interior.show(state.room);
}
// 指の位置へ、光をなめらかに追いつかせる
function easeLight(dt) {
  const k = 1 - Math.exp(-dt * 11), step = (to, v, e) => Math.abs(to - v) < e ? to : v + (to - v) * k; let t = state.t, go = false;
  if (RL.tTo != null) { t = step(RL.tTo, t, .0004); go = true; } if (RL.openTo != null) { RL.curtain.open = step(RL.openTo, RL.curtain.open, .002); go = true; if (RL.curtain.open === RL.openTo) RL.openTo = null; } if (RL.powerTo != null) { RL.power = step(RL.powerTo, RL.power, .003); go = true; if (RL.power === RL.powerTo) RL.powerTo = null; }
  if (go) { applyTime(t); if (t === RL.tTo) RL.tTo = null; }
}
function capSpot() {
  const y = FLOOR_Y(state.floor); let box = null, p = new THREE.Vector3(0, y + 1.6, 0);
  if (state.mode === 'room') { const r = interior.rooms[state.room]; p.set(r.vx, y + 1.5, r.vz); const s = (a, b) => Math.max(.4, sightLen(r.vx, r.vz, a, b)); box = { min: new THREE.Vector3(r.vx - s(-1, 1e-4), y, r.vz - s(1e-4, -1)), max: new THREE.Vector3(r.vx + s(1, 1e-4), y + WH, r.vz + s(1e-4, 1)) }; }
  return [p, box];
}
function realCapture() {   // 部屋の映り込みと、明るさ合わせ（部屋に入ったとき）
  if (!RL.on) return; flushLight(); capAt = 0; capStep = -1; interior.show(state.mode === 'room' ? state.room : null); const [p, box] = capSpot(); sky.position.copy(p); const hud = hi.visible; hi.visible = false; const a = RL.api.capture(p, box); hi.visible = hud; tone(a);
}
// 部屋の後ろのぼかした絵。小さく描き、縮めて伸ばしてぼかす（画面いっぱいの filter:blur は、部屋を移るたびに80ms前後止まる原因だった）
let backCv = null;
function roomBack() {
  if (!backCv) { backCv = document.createElement('canvas'); Object.assign(backCv.style, { width: '100%', height: '100%', display: 'block' }); $('#roomBg').appendChild(backCv); }
  const pr = renderer.getPixelRatio(), w = Math.max(32, Math.round(canvas.width / 8)), h = Math.max(32, Math.round(canvas.height / 8)); Object.assign($('#roomBg').style, { backgroundImage: 'none', filter: 'none' });
  renderer.setViewport(0, 0, w / pr, h / pr); renderer.render(scene, camera); renderer.setViewport(0, 0, canvas.width / pr, canvas.height / pr);
  let src = canvas, sx = 0, sy = canvas.height - h, sw = w, sh = h;
  for (const [k, last] of [[2], [4], [2], [1, true]]) {   // 半分→4分の1→半分→元の大きさ。最後に半分の暗さにする
    const c = last ? backCv : document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.max(8, w / k | 0); c.height = Math.max(8, h / k | 0); x.imageSmoothingQuality = 'high';
    x.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height); if (last) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0, 0, c.width, c.height); } src = c; sx = sy = 0; sw = c.width; sh = c.height;
  }
}
let capMode = '';
function capTick() {   // 光を変えたあとは、1コマに1面ずつ撮り直す（操作を止めない）
  if (capStep < 0) { capAt = 0; capStep = 0; capMode = state.mode + state.room; capP = capSpot(); RL.api.begin(capP[0]); if (RL.hold && RL.pass === 1) RL.api.dim(.001); return; }
  if (capStep < 6) { const hud = hi.visible, sp = sky.position.clone(); hi.visible = false; sky.position.copy(capP[0]); RL.api.face(capStep++); sky.position.copy(sp); hi.visible = hud; return; }
  if (RL.hold && RL.pass === 1) { RL.pass = 2; capStep = -1; capAt = 1; RL.E0 = RL.E; RL.api.finish(...capP, 'only'); return; }   // 1回目は前の場所の映り込みを抜いて撮り、2回目は自分の部屋の映り込みで仕上げる
  capStep = -1; RL.dirty = 3; const E = RL.E, it = interior; RL.E0 = E; RL.api.finish(...capP, true).then(a => { if (a && it === interior && RL.E0 === E && state.mode + state.room === capMode) { RL.lum = a; aimExp(a * RL.E / E); } if (state.mode + state.room === capMode) reveal(); }, reveal);
}
function tone(a) { RL.lum = a; RL.E0 = RL.E; aimExp(a); }
function aimExp(a) {
  if (a && state.mode === 'room') RL.expTo = clamp(lerp(.26, .17, night) / a, .55, /velvet|black/.test(RL.curtain.type) ? lerp(2.4, 5, RL.curtain.open) : lerp(5, 2.9, night));   // 遮光を閉めたら、暗さを残す
  else RL.expTo = lerp(1.35, 2.2, night); RL.dirty = 3;
}
// 入る瞬間に全部やると止まる。映り込みを数コマに分けて撮り、明るさが決まってから絵を出す（その間、移動なら前の部屋の絵を残し、入室なら絵を隠しておく）。影は階で共通なので、移るだけなら描き直さない
function realEnter(moving) {
  if (!moving) { placeSun(); shadowDue = true; } document.body.classList.add('inroom'); if (!RL.on) return;
  flushLight(); interior.show(state.room); if (!moving) canvas.style.opacity = 0; RL.hold = performance.now() + 400; RL.pass = 1; capStep = -1; capAt = 1;
}
function reveal() { if (!RL.hold) return; RL.hold = 0; RL.exp = RL.expTo; RL.dirty = 3; canvas.style.opacity = ''; fadeIn(canvas); }
function realLeave() { placeSun(); shadowDue = true; interior.show?.(null); document.body.classList.remove('inroom', 'panel'); RL.hold = 0; canvas.style.opacity = ''; if (!RL.on) return; flushLight(); aimExp(RL.lum); RL.exp = RL.expTo; capStep = -1; capAt = 1; }
const Q = { steps: [2, 1.6, 1.25, 1], i: 0, t: [], prev: 0, hold: 0 };   // 動きが重いときだけ、細かさを1段ずつ落とす
Q.steps = Q.steps.filter(s => s <= Math.max(1, Math.min(2, window.devicePixelRatio || 1)));
if (REAL && matchMedia('(pointer: coarse)').matches && Q.steps.length > 3) { Q.i = 1; renderer.setPixelRatio(Q.steps[1]); }   // スマホは、なめらかさを優先して控えめな細かさから始める
function realFrame(now) {
  const room = state.mode === 'room'; const lifting = floors.some(r => r.lift !== r.to); renderer.shadowMap.autoUpdate = !RL.on && (!room || lifting); if (RL.on && (lifting || wasLift)) shadowDue = true; wasLift = lifting;   // 新しい表示の影は必ず castShadows で描く（見える所だけの形で描くと影が欠ける）
  const dt = Math.min(.05, (now - (RL.at || now)) / 1000); RL.at = now; if (RL.on) easeLight(dt);
  if (RL.hold && !RL.ready) { RL.hold = performance.now() + 400; return; }   // 描き方の用意が終わるまで待つ（止めずに待つ）
  if (RL.hold) {   // 部屋の絵を用意している間。影→映り込みを1コマに数面ずつ→仕上げ
    if (lightDue != null) { flushLight(); capAt = 1; } if (shadowDue) { shadowDue = false; castShadows(room); }
    if (capAt || capStep >= 0) { capTick(); for (let i = 0; i < 3 && capStep >= 0 && capStep < 6; i++) capTick(); } else if (performance.now() > RL.hold) reveal();
    Q.prev = 0; return;
  }
  if (RL.ready && (capAt && now > capAt || capStep >= 0)) capTick(); if (RL.on && lightDue != null) flushLight();
  if (Math.abs(RL.expTo - RL.exp) > .004) { RL.exp += (RL.expTo - RL.exp) * (1 - Math.exp(-dt * 6)); RL.dirty = Math.max(RL.dirty, 1); } if (RL.on) renderer.toneMappingExposure = RL.exp;
  const c = activeCam, moving = !!fly || shift !== shiftTo || floors.some(r => r.lift !== r.to), key = `${c.position.toArray().map(x => x.toFixed(4))}|${c.quaternion.toArray().map(x => x.toFixed(5))}|${canvas.width}x${canvas.height}|${state.mode}${state.room}|${shift}|${hi.visible}${hi.position.y}`; if (moving) RL.dirty = Math.max(RL.dirty, 2); if (key !== RL.last) { RL.last = key; RL.dirty = Math.max(RL.dirty, 2); }
  if ((room || RL.on) && RL.dirty <= 0 && !RL.bench) { Q.prev = 0; Q.t.length = 0; return; }   // 何も変わっていなければ描かない（電池と熱のため）
  RL.dirty--;
  if (RL.on && shadowDue && ++shadowAt >= RL.shEvery) { shadowDue = false; shadowAt = 0; castShadows(room); }
  renderer.render(scene, activeCam); if (shadowDue) RL.dirty = Math.max(RL.dirty, 1);
  if (Q.prev && RL.on && !fly) { const d = now - Q.prev; if (d < 200) { Q.t.push(d); if (room) RL.bench?.push(d); } if (Q.t.length >= 30) { const m = Q.t.sort((x, y) => x - y).slice(0, -4), a = m.reduce((x, y) => x + y) / m.length; RL.shEvery = a > 24 ? 2 : 1;   /* 入室直後などの一瞬の遅れ（上位4枚）は数えない */ Q.t.length = 0; const set = (i) => { Q.i = i; Q.hold = now + 700; renderer.setPixelRatio(Q.steps[i]); layoutCanvas(); }; if (now > Q.hold && !Q.lock) { if (Q.was && a > Q.was * .93) { Q.lock = true; set(Q.i - 1); }   /* 下げても速くならない（省電力の30コマ制限など）なら戻す */ else if (a > 19.5 && Q.i < Q.steps.length - 1) { Q.was = a; set(Q.i + 1); } else Q.was = 0; } } }
  Q.prev = now;
}
if (REAL) {
  renderer.debug.checkShaderErrors = false;   // 確認のための読み取りで画面が止まるのを防ぐ
  loadTown(); if (!first) (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(() => window.__preload?.());   // 階を選ばれる前に、必要な部品だけ読んでおく
  document.body.classList.add('real'); $('#note').textContent = '開発中の見本｜架空の物件です。場所・方位・カーテンの透け方は仮の設定です。';
  document.querySelectorAll('#roomTime span').forEach((s, i) => s.textContent = ['朝', '夜'][i]);
  const pick = (id, opts, get, set) => { const el = $(id); for (const [k, label, color] of opts) { const b = document.createElement('button'); b.textContent = label; if (color != null) b.style.setProperty('--c', '#' + color.toString(16).padStart(6, '0')); b.onclick = () => { set(k); paint(); applyTime(state.t); }; b.dataset.k = k; el.appendChild(b); } const paint = () => [...el.children].forEach(b => { const on = b.dataset.k === String(get()); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); paint(); };
  import('./real/curtain.js?v=202612301118').then(({ TYPES, COLORS }) => {
    pick('#pType', Object.entries(TYPES).map(([k, v]) => [k, v.label]), () => RL.curtain.type, k => RL.curtain.type = k);
    pick('#pColor', Object.entries(COLORS).map(([k, v]) => [k, v[0], v[1]]), () => RL.curtain.color, k => RL.curtain.color = k);
  });
  pick('#pSeason', Object.entries(SEASONS).map(([k, v]) => [k, v.label]), () => RL.season, k => RL.season = k);
  pick('#pFace', [['0', '南'], ['1', '西'], ['2', '北'], ['3', '東']], () => Math.round(RL.face / (Math.PI / 2)), k => RL.face = +k * Math.PI / 2);
  pick('#pLamp', [['auto', '自動'], ['on', 'つける'], ['off', '消す']], () => RL.lamp, k => RL.lamp = k);
  $('#pOpen').value = RL.curtain.open * 100; $('#pOpen').oninput = (e) => { RL.openTo = e.target.value / 100; };
  $('#pPower').oninput = (e) => { RL.powerTo = e.target.value / 100; };
  $('#panelBtn').onclick = () => { const on = document.body.classList.toggle('panel'); $('#panelBtn').setAttribute('aria-expanded', on); }; $('#panelClose').onclick = () => $('#panelBtn').click();
  // 計測：10秒かけて部屋を1周し、数字をそのまま出す
  $('#benchBtn').onclick = () => {
    if (RL.bench || state.mode !== 'room') return; const t0 = performance.now(), y0 = yaw, out = $('#benchOut'); RL.bench = []; out.textContent = '計測中…（10秒）';
    const tick = () => { const k = (performance.now() - t0) / 10000; if (state.mode !== 'room') { RL.bench = null; out.textContent = ''; return; } yaw = y0 + Math.min(1, k) * Math.PI * 2; if (k < 1) return requestAnimationFrame(tick);
      const d = RL.bench.sort((a, b) => a - b), sum = d.reduce((a, b) => a + b, 0), i = renderer.info, res = performance.getEntriesByType('resource'), mb = res.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1e6; RL.bench = null; yaw = y0;
      RL.result = { fps: 1000 * d.length / sum, mid: d[d.length >> 1], p99: d[Math.floor(d.length * .99)], slow: d.filter(x => x > 25).length, n: d.length, calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures, load: RL.loadMs / 1000, mb, dpr: renderer.getPixelRatio() };
      const r = RL.result; out.textContent = `平均 ${r.fps.toFixed(1)}FPS／1枚 中央値 ${r.mid.toFixed(1)}ms・遅い1% ${r.p99.toFixed(1)}ms／25ms超 ${r.slow}/${r.n}枚／描画命令 ${r.calls}・三角形 ${r.tris.toLocaleString()}／画像 ${r.tex}／階の読み込み ${r.load.toFixed(1)}秒・通信 ${r.mb.toFixed(1)}MB／細かさ ${r.dpr}・${canvas.width}x${canvas.height}／${state.floor}階 ROOM ${interior.rooms[state.room].no}／${navigator.userAgent.match(/iPhone OS [\d_]+|Mac OS X [\d_]+|Android [\d.]+/)?.[0] || ''}`; };
    tick();
  };
}

// ───────── 開始 ─────────
layoutCanvas();
{ const [p, t] = viewExterior(); camera.position.copy(p); controls.target.copy(t); camera.lookAt(t); }
limits(); label(); applyTime(REAL ? .6 : .33);
$('#fail').remove();
requestAnimationFrame(frame);
window.__naiken = { map, sightLen, get yaw() { return yaw; }, state, photo, photoDeg, selectFloor, enterRoom, scene, camera, rcam, get interior() { return interior; }, get flying() { return !!fly; }, closeRoom, toExterior, applyTime, floors, renderer, RL, sun, realCapture, look(y, p = -.04) { aim = null; yaw = y; pitch = p; } };
if (REAL && PLANS[QS.get('f')]) selectFloor(+QS.get('f'));   // ?real=1&f=9 で、その階から始める
