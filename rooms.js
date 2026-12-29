// 階ごとの部屋。間取りの幅・家具・素材・使い方を PLANS の1行ずつで変える。
// plan＝間取りの型：row 南に3部屋・東リビング／south 南に大きいリビング／wings 両端に寝室／north 北に寝室・南は全部LDK／east 東に3部屋・西リビング／three 3LDK
// swap＝主寝室とROOM04を入れ替える　flip＝キッチンと浴室を入れ替える
// A・B・L は row 型の壁の位置（x座標・m）。L はほかの型ではリビングの幅（10−L）に使う
export const PLANS = {
  2:  { name: 'ファミリー', plan: 'three', ldk: '3LDK', A: -5.0, B: -2.2, L: 2.6, living: 'corner', dining: 'round', bed: 'left', r4: 'kids', r6: 'work', bath: 'oval',
        floor: 'oak', floorBed: 'oak', wall: 0xf4efe6, accent: 0x9db4bd, sofa: 0x5f7f92, sofa2: 0xe3b75e, rug: 0xe6dfd0, cover: 0x8fa9b5, front: 0xf0ece4, island: 0xb98d5e, metal: 0x3a3a3a },
  3:  { name: '北欧', plan: 'south', ldk: '2LDK', A: -5.5, B: -2.5, L: 2.0, living: 'face', dining: 'round', bed: 'window', r4: 'work', bath: 'round',
        floor: 'ash', floorBed: 'ash', wall: 0xf3f1ea, accent: 0x9fb09a, sofa: 0xcfd3cb, sofa2: 0x8ca287, rug: 0xf0ebe0, cover: 0x9fb09a, front: 0xd9c3a2, island: 0xf2efe8, metal: 0x2e2e2c },
  4:  { name: 'インダストリアル', plan: 'wings', ldk: '2LDK', A: -4.9, B: -2.3, L: 1.6, living: 'corner', dining: 'rect', bed: 'left', r4: 'gym', bath: 'built',
        floor: 'concrete', floorBed: 'woodD', wall: 0xb9b4ad, accent: 0x8c4f38, cloth: 'leather', sofa: 0x7a4527, sofa2: 0x2c2a29, rug: 0x55504a, cover: 0x4b4d50, front: 0x2b2b2c, island: 0x6e6a65, metal: 0x1f1f20 },
  5:  { name: '和モダン', plan: 'north', ldk: '2LDK', A: -5.2, B: -2.4, L: 2.8, living: 'tatami', dining: 'rect', bed: 'low', r4: 'washitsu', bath: 'hinoki',
        floor: 'wood', floorBed: 'wood', wall: 0xe9dfcb, accent: 0x6b7355, sofa: 0x44506a, sofa2: 0xa5432f, rug: 0xc8b88f, cover: 0x44506a, front: 0xa87d4f, island: 0x3b332c, metal: 0x2a2420 },
  6:  { name: '海辺', plan: 'east', ldk: '2LDK', A: -6.0, B: -3.0, L: 2.2, living: 'curve', dining: 'round', bed: 'window', r4: 'twin', bath: 'round',
        floor: 'white', floorBed: 'ash', wall: 0xf7f6f2, accent: 0x3f8391, sofa: 0xf4f0e6, sofa2: 0x3f8391, rug: 0xbfdadd, cover: 0x6fb0bb, front: 0xf6f4ee, island: 0x4b98a5, metal: 0xb89a6a },
  7:  { name: 'ライブラリー', plan: 'row', swap: 1, ldk: '2LDK', A: -5.0, B: -2.5, L: 2.4, living: 'library', dining: 'long', bed: 'left', r4: 'study', bath: 'oval',
        floor: 'woodD', floorBed: 'woodD', wall: 0xd8cfbd, accent: 0x2d4a3c, cloth: 'leather', sofa: 0x7c3f2a, sofa2: 0x2d4a3c, rug: 0x7e3b34, cover: 0x2d4a3c, front: 0x2d4a3c, island: 0xe8e0d0, metal: 0xa9853f },
  8:  { name: 'シアター', plan: 'wings', swap: 1, ldk: '2LDK', A: -5.8, B: -2.6, L: 1.6, living: 'theater', dining: 'bar', bed: 'window', r4: 'bar', bath: 'built',
        floor: 'woodD', floorBed: 'carpetN', wall: 0x4b5068, accent: 0x20243a, sofa: 0x8c2f39, sofa2: 0x3c4260, rug: 0x2a2f49, cover: 0x3c4260, front: 0x23263a, island: 0x8d8fa0, metal: 0xb78b4a },
  9:  { name: '丸いリビング', plan: 'row', ldk: '2LDK', A: -5.5, B: -2.5, L: 2.0, living: 'ring', dining: 'rect', bed: 'left', r4: 'bedroom', bath: 'oval',
        floor: 'marble', floorBed: 'wood', wall: 0xeee6da, accent: 0x5c3a26, sofa: 0xe6dccb, sofa2: 0xe6dccb, rug: 0xbfb09a, cover: 0xcdbfa9, front: 0x5c3a26, island: 'stoneG', metal: 0x8c5b36 },
  10: { name: 'アトリエ', plan: 'south', swap: 1, ldk: '2LDK', A: -4.8, B: -2.2, L: 2.2, living: 'gallery', dining: 'long', bed: 'window', r4: 'atelier', bath: 'round',
        floor: 'concreteL', floorBed: 'ash', wall: 0xfaf8f4, accent: 0xc4653f, sofa: 0xd9a23c, sofa2: 0xc4653f, rug: 0xf0e2cf, cover: 0xd98a63, front: 0xffffff, island: 0xc4653f, metal: 0x222222 },
  11: { name: '音楽', plan: 'east', swap: 1, ldk: '2LDK', A: -5.0, B: -2.3, L: 1.8, living: 'music', dining: 'round', bed: 'left', r4: 'studio', bath: 'oval',
        floor: 'wood', floorBed: 'woodD', wall: 0xe8dccf, accent: 0x5e2233, sofa: 0x6e2a3d, sofa2: 0xd9c2a0, rug: 0xd9c2a0, cover: 0x6e2a3d, front: 0x5e2233, island: 0xd8c8b2, metal: 0xb08a48 },
  12: { name: 'ホテルライク', plan: 'three', swap: 1, ldk: '3LDK', A: -6.0, B: -2.8, L: 2.4, living: 'hotel', dining: 'round', bed: 'window', r4: 'guest', r6: 'closet', bath: 'built',
        floor: 'marbleG', floorBed: 'carpetT', wall: 0xd9d2c8, accent: 0x6d6258, sofa: 0xb5a898, sofa2: 0x57504a, rug: 0x8f867b, cover: 0x8b7d6e, front: 0x6d6258, island: 0xe5dfd6, metal: 0xc0a16b },
  13: { name: 'モノトーン', plan: 'north', swap: 1, ldk: '2LDK', A: -5.4, B: -2.4, L: 1.6, living: 'ushape', dining: 'rect', bed: 'low', r4: 'closet', bath: 'round',
        floor: 'marbleB', floorBed: 'stoneD', wall: 0xf4f4f4, accent: 0x1b1b1d, sofa: 0x1f1f22, sofa2: 0xf0f0f0, rug: 0xededed, cover: 0x1f1f22, front: 0x19191b, island: 0xf5f5f5, metal: 0x9a9a9e },
  14: { name: '最上階', plan: 'south', flip: 1, ldk: '1LDK', A: -5.5, B: -2.5, L: 2.0, living: 'grand', dining: 'long', bed: 'left', r4: 'terrace', bath: 'oval',
        floor: 'marbleD', floorBed: 'woodD', wall: 0xeee6da, accent: 0x5c3a26, sofa: 0x2f5a47, sofa2: 0xe6dccb, rug: 0xd9cbb2, cover: 0x2f5a47, front: 0x5c3a26, island: 'stoneG', metal: 0xb08a48 },
};
const R4 = { kids: '子ども部屋', work: 'ワークルーム', gym: 'トレーニングルーム', washitsu: '和室', twin: 'ツイン寝室', study: '書斎', bar: 'ホームバー', bedroom: '寝室', atelier: 'アトリエ', studio: '音楽室', guest: 'ゲストルーム', closet: '衣装部屋', terrace: 'テラス・ジャグジー' };

// 赤み・黄みのある茶色は木目、それ以外は塗装として扱う
const isWood = (c) => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; return r > g && g > b && r - b > 34 && r - b < 130 && r < 225; };
// hq＝作り込んだ形の部品（制作のときだけ渡す）。渡さなければ今までどおりの形になる
export function makeRooms({ THREE, M, mats, tex, woodTex, stoneTex, rng, WH, FLOORS, hq = null }) {
  const PI = Math.PI, WT = .16;
  // ── 素材（同じものは使い回す） ──
  const cache = new Map();
  const mat = (c, rough = .9, metal = 0, kind = 'paint') => {
    if (typeof c === 'string') return mats[c];
    const k = `${kind}|${c.toString(16).padStart(6, '0')}|${rough}|${metal}`;
    if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ name: k, color: c, roughness: rough, metalness: metal }));
    return cache.get(k);
  };
  const weave = (base, line, seed) => { const r = rng(seed); return tex(256, (g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); for (let i = 0; i < 5000; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(r() * s, r() * s, 3, 1.5); } if (line) { g.fillStyle = line; g.fillRect(0, 0, s, 7); g.fillRect(0, s / 2, s, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 2, s); } }); };
  const FL = {
    oak: () => [woodTex([196, 158, 112], 51), .6], ash: () => [woodTex([214, 192, 160], 52), .65],
    concrete: () => [stoneTex('#8b8883', '#6f6c68', 53, 1), .75], concreteL: () => [stoneTex('#c9c6c0', '#a8a49d', 54, 1), .6],
    white: () => [stoneTex('#f1efea', '#cfd8da', 55, 2), .3], marbleG: () => [stoneTex('#a59d94', '#e6dfd4', 56, 1), .22],
    marbleB: () => [stoneTex('#1f2022', '#d8d8d8', 57, 2), .18], carpetN: () => [weave('#2c3150', null, 58), 1],
    carpetT: () => [weave('#8f8375', null, 59), 1], tatami: () => [weave('#b9b27c', '#3d4a35', 60), .95],
  };
  const floorMat = (k) => { if (mats[k]) return mats[k]; const [map, rough] = FL[k](); return mats[k] = new THREE.MeshStandardMaterial({ name: k, map, roughness: rough }); };
  const artCache = new Map();
  function artMat(seed, cols) {
    if (!artCache.has(seed)) {
      const r = rng(seed * 97 + 5);
      artCache.set(seed, new THREE.MeshStandardMaterial({ name: 'art|' + seed, roughness: .9, map: tex(256, (g, s) => {
        g.fillStyle = cols[0]; g.fillRect(0, 0, s, s);
        for (let i = 0; i < 7; i++) { g.fillStyle = cols[1 + (r() * (cols.length - 1) | 0)]; g.globalAlpha = .55 + r() * .45; g.beginPath(); if (r() > .5) g.arc(r() * s, r() * s, 18 + r() * 70, 0, r() > .5 ? PI : 7); else g.rect(r() * s * .8, r() * s * .8, 20 + r() * 110, 14 + r() * 120); g.fill(); }
        g.globalAlpha = 1;
      }) }));
    }
    return artCache.get(seed);
  }
  const ART = ['#f1e8da', '#c4653f', '#2f4858', '#d9a23c', '#86a397', '#1f1f22'];

  // ── 形 ──
  const mirror = hq ? mat(0xf2f5f5, .03, 1, 'mirror') : null;
  const isArt = (m) => !!hq && m.name.startsWith('art');
  const raw = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); g.add(o); return o; };   // 壁など、継ぎ目を出したくない箱
  const box = (g, w, h, d, m, x, y, z, shadow = true) => {
    if (hq && m.userData.door && h > .25 && Math.min(w, d) > .25 && Math.max(w, d) > .9) {   // 大きな収納は、扉ごとに目地を入れる
      const c = new THREE.Group(); c.position.set(x, y, z); g.add(c); const X = w >= d, L = X ? w : d, n = Math.max(2, Math.round(L / .6)), q = L / n;
      raw(c, X ? w - .012 : w - .04, h - .012, X ? d - .04 : d - .012, M.dark, 0, .006, 0);
      for (let i = 0; i < n; i++) { const o = new THREE.Mesh(hq.boxGeo(X ? q - .005 : w, h, X ? d : q - .005), m), t = (i - (n - 1) / 2) * q; o.position.set(X ? t : 0, h / 2, X ? 0 : t); c.add(o); }
      return c;
    }
    if (hq) { const o = new THREE.Mesh(isArt(m) ? new THREE.BoxGeometry(w, h, d) : hq.boxGeo(w, h, d), m); o.position.set(x, y + h / 2, z); g.add(o); return o; } const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = shadow; o.receiveShadow = true; g.add(o); return o; };
  // 角の丸い箱（布ものに使う）
  function soft(g, w, h, d, m, x, y, z, r = .09) {
    if (hq) { const o = new THREE.Mesh(hq.softGeo(w, h, d, r), m); o.position.set(x, y + h / 2, z); g.add(o); return o; }
    const R = Math.min(r, w / 2, h / 2, d / 2) * .98, geo = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = geo.attributes.position, n = geo.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z); v.normalize();
      n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, sx * (w / 2 - R) + v.x * R, sy * (h / 2 - R) + v.y * R, sz * (d / 2 - R) + v.z * R);
    }
    const o = new THREE.Mesh(geo, m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  }
  const cyl = (g, r, h, m, x, y, z, seg = 28, r2 = r) => { const o = new THREE.Mesh(hq ? hq.cylGeo(r, h, seg, r2) : new THREE.CylinderGeometry(r2, r, h, seg), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const ball = (g, r, m, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, hq ? 28 : 16, hq ? 18 : 12), m); o.position.set(x, y, z); g.add(o); return o; };
  const grp = (g, x, z, rot = 0) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c); return c; };
  function floorRect(g, x1, z1, x2, z2, m, y = .012) {
    const w = x2 - x1, d = z2 - z1, geo = new THREE.PlaneGeometry(w, d), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 4 + x1 / 4, uv.getY(i) * d / 4 + z1 / 4);
    geo.rotateX(-PI / 2); const o = new THREE.Mesh(geo, m); o.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); o.receiveShadow = true; g.add(o); return o;
  }

  return Object.assign(function build(f) {
    const P = PLANS[f], L = P.L, ph = f === 14, root = new THREE.Group(), r = rng(f * 131);
    let g = root;   // いま家具を置いている先
    const cloth = P.cloth || 'boucle', panel = (c) => typeof c === 'number' && isWood(c) ? 'veneer' : 'lacquer';
    const wallM = mat(P.wall, .9, 0, 'plaster'), acc = mat(P.accent, .7, 0, isWood(P.accent) ? 'veneer' : 'plaster'), sofaM = mat(P.sofa, .95, 0, cloth), sofa2 = mat(P.sofa2, .95, 0, 'boucle'), rugM = mat(P.rug, 1, 0, 'rug'), cover = mat(P.cover, .95, 0, 'linen');
    const front = mat(P.front, .5, 0, panel(P.front)), island = mat(P.island, .35, 0, panel(P.island)), metal = mat(P.metal, .4, .6, 'metal'); front.userData.door = true; const F1 = floorMat(P.floor), F2 = floorMat(P.floorBed);
    const segs = [];   // 小さな間取り図用に、壁の位置を控えておく
    const wallSeg = (x1, z1, x2, z2, m = wallM) => { segs.push([x1, z1, x2, z2]); const hz = z1 === z2; if (hq) { const w = hz ? Math.abs(x2 - x1) : WT, d = hz ? WT : Math.abs(z2 - z1), x = (x1 + x2) / 2, z = (z1 + z2) / 2; raw(g, w, WH, d, m, x, 0, z); raw(g, w + (hz ? 0 : .024), .07, d + (hz ? .024 : 0), m.name.startsWith('plaster') ? M.white : m, x, 0, z); return; } box(g, hz ? Math.abs(x2 - x1) : WT, WH, hz ? WT : Math.abs(z2 - z1), m, (x1 + x2) / 2, 0, (z1 + z2) / 2); };

    // ── 家具 ──
    let plant = (x, z, s = 1) => { if (hq) { const o = new THREE.Mesh(hq.tubGeo(.2 * s, .42 * s, .025, 1.3), M.pot); o.position.set(x, 0, z); g.add(o); cyl(g, .22 * s, .02, M.dark, x, .36 * s, z, 24); for (const [a, b] of [[0, 0], [.05, .3], [-.04, -.25]]) { const t = new THREE.Mesh(hq.tubeGeo([[a * s, .36 * s, 0], [a * 1.6 * s, .8 * s, b * .1 * s], [a * .6 * s, 1.45 * s, b * .3 * s]], .013 * s), M.walnut); t.position.set(x, 0, z); g.add(t); } const l = new THREE.Mesh(hq.leaves(s, r), M.leaf); l.position.set(x, 0, z); g.add(l); return; } cyl(g, .26 * s, .5 * s, M.pot, x, 0, z, 16, .32 * s); cyl(g, .04 * s, .6 * s, M.walnut, x, .5 * s, z, 6); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry((.34 + r() * .16) * s, 1), M.leaf); const a = i * 1.7 + r(); l.position.set(x + Math.cos(a) * .2 * s, (1.05 + i * .2) * s, z + Math.sin(a) * .2 * s); l.castShadow = true; g.add(l); } };
    let lamp = (x, z) => { cyl(g, .16, .03, metal, x, 0, z, 16); cyl(g, .018, 1.4, metal, x, 0, z, 6); ball(g, .17, M.bulb, x, 1.5, z); };
    let pend = (x, z, y = 1.95, k = .13) => { cyl(g, .008, WH - y, metal, x, y, z, 5); ball(g, k, M.bulb, x, y, z); };
    // ソファ：rot=0 で +z を向く
    let sofa = (x, z, rot, len, m = sofaM, arms = true) => { const c = grp(g, x, z, rot), n = Math.max(1, Math.round(len / 1.05)), iw = arms ? len - .36 : len; soft(c, len, .3, .95, m, 0, .06, 0); soft(c, len, .74, .24, m, 0, .06, -.37); for (let i = 0; i < n; i++) soft(c, iw / n - .02, .18, .72, m, (i - (n - 1) / 2) * iw / n, .32, .1, .07); if (arms) for (const s of [-1, 1]) soft(c, .2, .56, .95, m, s * (len / 2 - .1), .06, 0); return c; };
    let cushion = (x, y, z, m, rot = 0) => { const c = grp(g, x, z, rot); const o = soft(c, .46, .44, .16, m, 0, y, 0, .08); o.rotation.x = -.25; };
    let arm = (x, z, rot, m = sofa2) => { const c = grp(g, x, z, rot); soft(c, .85, .36, .85, m, 0, .08, 0); soft(c, .85, .52, .2, m, 0, .36, -.33); for (const s of [-1, 1]) soft(c, .16, .28, .85, m, s * .35, .4, 0); };
    let chair = (x, z, rot, m = M.linen) => { const c = grp(g, x, z, rot); soft(c, .46, .1, .46, m, 0, .4, 0, .04); soft(c, .46, .46, .08, m, 0, .48, -.2, .04); for (const a of [-1, 1]) for (const b of [-1, 1]) box(c, .035, .4, .035, metal, a * .19, 0, b * .19); };
    let stool = (x, z) => { cyl(g, .19, .06, sofa2, x, .66, z, 18); cyl(g, .025, .66, metal, x, 0, z, 6); cyl(g, .16, .02, metal, x, 0, z, 16); };
    let table = (x, z, w, d, h, m) => { box(g, w, .05, d, m, x, h - .05, z); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, .05, h - .05, .05, metal, x + a * (w / 2 - .08), 0, z + b * (d / 2 - .08)); };
    const rug = (x, z, w, d, m = rugM) => { box(g, w, .02, d, m, x, .012, z, false); };
    const rugO = (x, z, k, m = rugM) => { cyl(g, k, .02, m, x, .012, z, 48).castShadow = false; };
    const art = (x, y, z, w, h, seed, rot = 0) => { const c = grp(g, x, z, rot); box(c, w + .06, h + .06, .04, metal, 0, y - .03, 0, false); box(c, w, h, .05, artMat(seed, ART), 0, y, .005, false); };
    // 本棚：rot=0 で +z を向く。本は幅と色をばらす
    let shelf = (x, z, rot, w, h = 2.4, filled = .85) => { const c = grp(g, x, z, rot), rows = Math.round(h / .4), books = []; box(c, w, h, .04, front, 0, 0, -.15); for (const s of [-1, 1]) box(c, .04, h, .32, front, s * w / 2, 0, 0); for (let i = 0; i <= rows; i++) box(c, w, .03, .32, front, 0, i * (h - .03) / rows, 0); const cols = [0x8c3b2e, 0x2f4858, 0xd8c7a0, 0x5b6b4a, 0x3a3531, 0xb98a3e]; for (let i = 0; i < rows; i++) { let q = -w / 2 + .05; while (q < w / 2 - .22) { const bw = .1 + r() * .18; if (r() < filled) { const bh = .2 + r() * .1; books.push([bw, bh, q + bw / 2, i * (h - .03) / rows + .03 + bh / 2, cols[r() * 6 | 0]]); } q += bw + .015; } }
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, .2), mat(0xffffff), books.length), m4 = new THREE.Matrix4(), col = new THREE.Color(); books.forEach(([w1, h1, x1, y1, k], i) => { m4.makeScale(w1, h1, 1).setPosition(x1, y1, 0); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(k)); }); c.add(im); };
    const piano = (x, z, rot) => { const c = grp(g, x, z, rot), s = new THREE.Shape(); s.moveTo(-.75, 0); s.lineTo(.75, 0); s.lineTo(.75, .7); s.bezierCurveTo(.72, 1.2, .2, 1.1, .1, 1.7); s.bezierCurveTo(0, 2.1, -.75, 2.1, -.75, 1.6); s.lineTo(-.75, 0); const e = new THREE.ExtrudeGeometry(s, { depth: .28, bevelEnabled: false, curveSegments: 14 }); e.rotateX(PI / 2); const pm = mat(0x111113, .15, .2); const o = new THREE.Mesh(e, pm); o.position.y = .98; o.castShadow = true; c.add(o); box(c, 1.5, .1, .3, pm, 0, .66, -.14); box(c, 1.3, .03, .16, M.white, 0, .76, -.16, false); for (const [a, b] of [[-.6, .15], [.6, .15], [-.3, 1.6]]) cyl(c, .05, .7, pm, a, 0, b, 10); soft(c, .7, .12, .34, sofa2, 0, .4, -.75, .05); for (const a of [-.28, .28]) box(c, .04, .4, .28, pm, a, 0, -.75); };
    // ベッド：rot=0 で頭が -x 側の壁、足が +x へ伸びる
    let bed = (x, z, rot, { w = 1.9, low = false, side = true, head = 'panel', m = cover } = {}) => { const c = grp(g, x, z, rot), y = low ? .1 : .28; box(c, 2.3, y, w + .16, low ? M.walnut : metal, 1.18, 0, 0); if (low) box(c, 2.7, .08, w + .9, M.walnut, 1.36, 0, 0); soft(c, 2.12, .28, w, M.white, 1.16, y, 0); soft(c, 1.3, .12, w + .06, m, 1.6, y + .22, 0, .05); if (head === 'glow') box(c, .1, 1.25, w + .6, M.onyx, 0, 0, 0, false); else if (head === 'panel') for (let i = 0; i < 4; i++) soft(c, .12, 1.15, (w + .5) / 4 - .02, acc, 0, 0, (i - 1.5) * (w + .5) / 4, .05); const np = w > 1.3 ? [-1, 1] : [0]; for (const s of np) { soft(c, .38, .16, .66, M.white, .42, y + .27, s * w * .24, .07); soft(c, .3, .15, .5, m, .68, y + .27, s * w * .24, .07); } if (side) for (const s of [-1, 1]) { box(c, .46, low ? .28 : .46, .46, front, .26, 0, s * (w / 2 + .42)); ball(c, .13, M.bulb, .26, low ? .46 : .64, s * (w / 2 + .42)); } };
    const andon = (x, z) => { box(g, .3, .62, .3, M.bulb, x, .04, z, false); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, .025, .72, .025, M.walnut, x + a * .16, 0, z + b * .16); };
    const shoji = (x, z, rot, w) => { const c = grp(g, x, z, rot); box(c, w, 2.1, .03, mat(0xfbf7ec), 0, 0, 0, false); for (let i = 0; i <= w / .45; i++) box(c, .025, 2.1, .06, M.walnut, -w / 2 + i * .45, 0, 0, false); for (let i = 0; i <= 5; i++) box(c, w, .025, .06, M.walnut, 0, i * .415, 0, false); };

    let deco = () => {}, cabinet = null;   // 小物は、作り込んだ部品があるときだけ置く
    if (hq?.furnish) ({ plant, lamp, pend, sofa, cushion, arm, chair, stool, table, shelf, bed, deco, cabinet } = hq.furnish({ M, mat, grp, box, cyl, ball, r, f, P, sofaM, sofa2, cover, front, metal, acc, WH, G: () => g, old: { table } }));

    // ── 間取り ──
    // 部屋の中身は「入口側が z=0、窓側が z=d、x=0 が内壁」の手元の座標で書き、place で建物の中に置く
    const place = ([fx, fz], [ax, az], X, Z, fn) => {
      const c = new THREE.Group(); c.matrixAutoUpdate = false;
      const ox = ax - fx * X[0] - fz * Z[0], oz = az - fx * X[1] - fz * Z[1];
      c.matrix.makeBasis(new THREE.Vector3(X[0], 0, X[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(Z[0], 0, Z[1])).setPosition(ox, 0, oz);
      root.add(c); const back = g; g = c; const v = fn(); g = back;
      const at = (x, z) => [ox + x * X[0] + z * Z[0], oz + x * X[1] + z * Z[1]];
      const [vx, vz] = at(v.vx, v.vz), dx = Math.sin(v.yaw), dz = -Math.cos(v.yaw), [mx, mz] = at(v.mx, v.mz);
      return { vx, vz, mx, mz, yaw: Math.atan2(dx * X[0] + dz * Z[0], -(dx * X[1] + dz * Z[1])) };
    };
    // 壁：ドアは [始まり, 終わり] で切って空ける
    const wall = (x1, z1, x2, z2, doors = [], m = wallM) => {
      const hz = z1 === z2; let a = hz ? x1 : z1; const end = hz ? x2 : z2;
      for (const [p, q] of [...doors, [end, end]]) { if (p - a > .01) hz ? wallSeg(a, z1, p, z1, m) : wallSeg(x1, a, x1, p, m); a = q; }
      if (hq) for (const [p, q] of doors) {   // ドアの上の壁と、枠
        const c = (p + q) / 2, w = q - p, H = 2.2, fr = metal, put = (u, h, t, y, m2, dt = WT) => hz ? raw(g, u, h, dt, m2, t, y, z1) : raw(g, dt, h, u, m2, x1, y, t);
        put(w, WH - H, c, H, m); put(w, .035, c, H - .035, fr, WT + .03); for (const e of [p + .0175, q - .0175]) put(.035, H, e, 0, fr, WT + .03);
      }
    };
    const S = [0, 1], N = [0, -1], E = [1, 0], Wd = [-1, 0], sw = !!P.swap;
    // 部屋の置き場所 { at: 内壁×入口側の角, X: 内壁から離れる向き, Z: 奥へ向かう向き, w, d, r:[x1,z1,x2,z2] }
    const spot = (at, X, Z, w, d) => { const x2 = at[0] + X[0] * w + Z[0] * d, z2 = at[1] + X[1] * w + Z[1] * d; return { at, X, Z, w, d, open: true, r: [Math.min(at[0], x2), Math.min(at[1], z2), Math.max(at[0], x2), Math.max(at[1], z2)] }; };
    let big, small, extra, bathS, kit, liv, din, plants = [], kitCam = { vx: .3, vz: -.6, yaw: -.75 };
    const core = (doors = [[-8.6, -7.6]]) => { wall(-10, -2, -6, -2, doors); wall(-6, -7, -6, -2, [], acc); };
    if (P.plan === 'row') {
      const { A, B } = P;
      small = sw ? spot([L, 0], Wd, S, L - B, 7) : spot([A, 0], Wd, S, A + 10, 7);
      big = sw ? spot([A, 0], Wd, S, A + 10, 7) : spot([B, 0], E, S, L - B, 7);
      bathS = spot([A, 0], E, S, B - A, 7); kit = [[-6, -7], [-6, -7], E, S]; liv = [[L, 0], E, S]; din = [(L + 10) / 2 - .4, -4.7, 0];
      kitCam = { vx: 1.2, vz: -2.7, yaw: -1.2 };
      core(); wall(-6, -2, L, -2, [[-3.2, -.8]]); wall(-10, 0, L, 0, [[-8.2, -7.2], [-4.6, -3.7], [L - 1.1, L - .2]]);
      wall(A, 0, A, 7); wall(B, 0, B, 7, [], !sw && P.bed === 'left' ? acc : wallM); wall(L, 0, L, 7, [], acc);
      plants = [[9.3, -6.3 + .7 * (f % 2), 1.2], [9.3, 6.3, 1.1]]; if (P.living !== 'library') plants.push([L + .7, 6.4, .9]);
    } else if (P.plan === 'south') {
      const q = f === 3 ? -5.2 : f === 10 ? -5.0 : -5.5, b1 = P.flip ? -6 : -.4, b2 = P.flip ? -2.8 : 3;
      const west = [[q, 0], Wd, S, q + 10, 7], ne = [[3, -2], N, E, 5, 7];
      big = spot(...(sw ? west : ne)); small = spot(...(sw ? ne : west));
      bathS = spot([b1, -2], E, N, b2 - b1, 5); kit = [[-6, -7], [P.flip ? -2.8 : -6, -7], E, S]; liv = [[q, 0], E, S]; din = [6.7, P.flip ? 4.0 : 3.2, 0];
      core(); wall(3, -7, 3, -2); wall(3, -2, 10, -2, [[3.15, 4.05]], sw ? wallM : acc); wall(b1, -2, b2, -2, P.flip ? [[-4, -3.1]] : [[-.2, .7]]); wall(P.flip ? b2 : b1, -7, P.flip ? b2 : b1, -2);
      wall(-10, 0, q, 0, [[-8.2, -7.2]]); wall(q, 0, q, 7, [], acc);
      plants = [[9.3, 6.3, 1.2], [q + .6, 6.4, .9], [9.3, -1.3, .9]];
      kitCam = { vx: -1.5, vz: -.3, yaw: -.42 };
    } else if (P.plan === 'wings') {
      const a = f === 4 ? -5 : -5.6, b = f === 4 ? 5.2 : 4.6, west = [[a, 0], Wd, S, a + 10, 7], east = [[b, 0], E, S, 10 - b, 7];
      big = spot(...(sw ? east : west)); small = spot(...(sw ? west : east));
      bathS = spot([6.9, -2], E, N, 3.1, 5); kit = [[-6, -7], [-6, -7], E, S]; liv = [[a, 0], E, S]; din = [3.4, -4.6, 0];
      core(); wall(6.9, -7, 6.9, -2); wall(6.9, -2, 10, -2, [[7.1, 8]]); wall(-10, 0, a, 0, [[-8.2, -7.2]]); wall(b, 0, 10, 0, [[b + .3, b + 1.2]]); wall(a, 0, a, 7, [], acc); wall(b, 0, b, 7);
      plants = [[b - .6, 6.4, 1.1], [9.4, -.9, .9], [6.2, -6.3, 1.1]];
    } else if (P.plan === 'north') {
      const m = f === 5 ? 1.5 : 2.4, r1 = [[-6, -2], N, E, 5, m + 6], r2 = [[m, -2], N, E, 5, 10 - m];
      big = spot(...(sw ? r1 : r2)); small = spot(...(sw ? r2 : r1)); bathS = spot([-7, 0], Wd, S, 3, 7);
      kit = [[-3.1, -7], [10, 3.7], N, Wd]; liv = [[-7, 0], E, S]; din = [3.7, 3.6, PI / 2];
      core(); wall(-6, -2, 10, -2, [[-5.85, -4.95], [m + .15, m + 1.05]]); wall(m, -7, m, -2); wall(-10, 0, -7, 0, [[-8.6, -7.7]]); wall(-7, 0, -7, 7, [], acc);
      plants = [[1.3, 6.4, 1.1], [9.4, -1.2, 1]];
    } else {
      const t = P.plan === 'three', h = f === 6 || f === 2 ? 1.1 : 1.5, top = [[3, -2], N, E, 5, 7], low = [[3, h], S, E, 7 - h, 7];
      big = spot(...(sw ? low : top)); small = spot(...(sw ? top : low)); bathS = spot([3, -2], S, E, h + 2, 7);
      kit = [[-6, -7], [-6, -7], E, S]; liv = t ? [[-5.2, 0], E, S] : [[3, .7], Wd, S]; din = t ? [1.2, -4.7, 0] : [-7.7, 3.4, 0];
      core(); wall(3, -7, 3, 7, [[-3.1, -2.2], [-1.2, -.3], [h + .1, h + 1]], t ? wallM : acc); wall(3, -2, 10, -2); wall(3, h, 10, h);
      if (t) { extra = spot([-5.2, 0], Wd, S, 4.8, 7); wall(-10, 0, -5.2, 0, [[-8.2, -7.2]]); wall(-5.2, 0, -5.2, 7, [], acc); }
      plants = t ? [[2.3, 6.4, 1.1], [-4.6, 6.4, .8]] : [[-9.3, 6.3, 1.2], [2.3, 6.5, .8], [-9.3, -1.2, .9]];
    }
    const r4Floor = (k) => k === 'terrace' ? mats.deck : k === 'washitsu' ? floorMat('tatami') : k === 'gym' ? mat(0x2d2f31) : F2;
    // 床：全体に敷いてから、部屋ごとに上へ重ねる
    floorRect(root, -6, -7, 10, 7, F1); floorRect(root, -10, -2, -6, 7, P.plan === 'row' ? F2 : F1); if (P.plan === 'row') floorRect(root, -6, -2, L, 0, F2, .014);
    floorRect(root, ...big.r, F2, .016); floorRect(root, ...small.r, r4Floor(P.r4), .016); if (extra) floorRect(root, ...extra.r, r4Floor(P.r6), .016);
    floorRect(root, ...bathS.r, floorMat({ hinoki: 'stoneD', round: 'white', built: 'marbleG', oval: f === 9 ? 'stoneD' : f === 2 ? 'concreteL' : f === 11 ? 'marbleG' : f === 14 ? 'marbleD' : 'stoneD' }[P.bath]), .016);
    // エレベーターホール（全階共通）
    floorRect(root, -10, -7, -6, -2, mats.stoneD);
    wallSeg(-10, -7, -10, -2, M.walnut); wallSeg(-10, -7, -6, -7, M.walnut);
    for (const z of [-5.9, -3.9]) { box(g, 1.7, 2.5, 1.6, M.bronzeD, -8.9, 0, z); box(g, .04, 2.1, 1.1, M.onyx, -8.03, 0, z, false); }
    for (let i = 0; i < 6; i++) box(g, 1.1, .16 * (i + 1), .28, M.slab, -6.75, 0, -6.7 + i * .28);
    for (const p of plants) plant(...p);

    // ── キッチン ──
    const camK = place(...kit, () => {
    box(g, 5.2, .9, .62, front, -3.1, 0, -6.6); box(g, 5.2, .05, .66, mats.stoneD, -3.1, .9, -6.6);
    if (f % 3 === 0) box(g, 5.2, .7, .36, front, -3.1, 1.6, -6.75); else if (f % 3 === 1) { for (const y of [1.5, 1.95]) box(g, 5.2, .05, .28, M.walnut, -3.1, y, -6.78); for (let i = 0; i < 12; i++) cyl(g, .05 + r() * .05, .12 + r() * .16, mat([0xf2eee6, P.accent, 0x9c8f7c][i % 3]), -5.4 + i * .42, 1.55, -6.78, 12); } else { box(g, 1.5, 2.3, .6, front, -5.0, 0, -6.55); box(g, .9, .12, .5, metal, -2.4, 1.75, -6.65); box(g, .3, WH - 1.87, .28, metal, -2.4, 1.87, -6.75); }
    box(g, .7, .015, .45, M.screen, -2.4, .955, -6.6, false); if (hq) { box(g, .74, .006, .42, metal, -3.9, .948, -6.58); box(g, .68, .004, .36, M.dark, -3.9, .953, -6.58); const q = new THREE.Mesh(hq.tubeGeo([[0, 0, 0], [0, .3, 0], [0, .38, .05], [0, .38, .17], [0, .3, .21]], .012), metal); q.position.set(-3.9, .95, -6.82); g.add(q); for (const s of [-.17, .17]) cyl(g, .1, .002, M.pot, -2.4 + s, .97, -6.6, 32); } else cyl(g, .018, .32, metal, -3.9, .95, -6.75, 8);
    const il = [2.8, 3.4, 2.3][f % 3], sn = [3, 4, 2][f % 3], ic = -3.1;
    if (f % 4 === 2) { const o = cyl(g, .62, .92, island, ic - .7, 0, -4.4, 32); o.scale.x = 1.1; cyl(g, .62, .92, island, ic + .7, 0, -4.4, 32); box(g, 1.4, .92, 1.24, island, ic, 0, -4.4); }
    else { box(g, il, .9, 1.1, island, ic, 0, -4.3); box(g, il + .15, .05, 1.22, P.island === 'stoneG' ? mats.stoneG : mat(P.island, .2), ic, .9, -4.3); }
    for (let i = 0; i < sn; i++) stool(ic + (i - (sn - 1) / 2) * .72, -3.4);
    for (let i = 0; i < (f % 2 ? 2 : 3); i++) pend(ic + (i - (f % 2 ? .5 : 1)) * .95, -4.3, 2.0, .12);
    if (hq) { deco('kettle', -1.45, .95, -6.62); deco('board', -4.75, .95, -6.6); deco('potB', -2.24, .972, -6.62); deco('vase', -.85, .95, -6.65); deco('fruit', ic + (f % 2 ? .5 : -.55), .95, -4.25); deco(f % 2 ? 'succ' : 'small', ic - (f % 2 ? .7 : -.7), .95, -4.35); }
      return { ...kitCam, mx: -3.1, mz: -4.3 };
    });

    // ── ダイニング ──
    const dx = 0, dz = 0, dt = P.floor === 'marbleB' || f === 6 ? M.white : f === 9 ? M.dark : M.walnut;
    const dg = grp(root, din[0], din[1], din[2]); g = dg;
    if (P.dining === 'round') { cyl(g, .85, .05, dt, dx, .7, dz, 40); cyl(g, .3, .7, metal, dx, 0, dz, 20, .08); for (let i = 0; i < 5; i++) { const a = i * 1.2566; chair(dx + Math.sin(a) * 1.2, dz + Math.cos(a) * 1.2, a + PI, sofa2); } pend(dx, dz, 1.85, .26); rugO(dx, dz, 1.7); }
    else if (P.dining === 'bar') { box(g, 3.4, 1.05, .5, front, dx, 0, dz - .5); box(g, 3.6, .05, .7, M.walnut, dx, 1.05, dz - .4); for (let i = 0; i < 4; i++) stool(dx - 1.2 + i * .8, dz + .4); for (let i = 0; i < 4; i++) pend(dx - 1.2 + i * .8, dz - .4, 2.0, .09); }
    else { const n = P.dining === 'long' ? 4 : 3, w = n * .92; box(g, w, .06, 1.1, dt, dx, .7, dz); for (const s of [-1, 1]) box(g, .1, .7, .8, f === 9 ? M.bronzeD : metal, dx + s * (w / 2 - .5), 0, dz); for (let i = 0; i < n; i++) { const x = dx + (i - (n - 1) / 2) * .9, m = f === 9 ? M.linen : i % 2 && f === 2 ? sofa2 : f === 13 ? sofa2 : M.linen; chair(x, dz + .85, PI, m); if (f === 2 && i === 0) { box(g, w - .4, .42, .36, M.walnut, dx, 0, dz - .85); } if (f !== 2) chair(x, dz - .85, 0, m); } for (let i = 0; i < 3; i++) pend(dx + (i - 1) * .7, dz); }
    if (hq) { if (P.dining === 'bar') deco('fruit', dx - .8, 1.1, dz - .4); else { deco('fruit', dx, P.dining === 'round' ? .75 : .76, dz); if (P.dining !== 'round') { deco('vase', dx + .75, .76, dz); deco('tea', dx - .8, .76, dz + .1); } } }
    g = root;
    if (P.plan === 'row') box(g, 2.4, .8, .42, front, 8.4, 0, -6.55); if (P.plan === 'row' && f % 2 === 0) { cyl(g, .1, .34, sofa2, 7.8, .8, -6.55, 14, .05); cyl(g, .13, .2, M.white, 8.2, .8, -6.55, 14, .09); }

    // ── リビング（手元の座標は、壁が x=L、奥行きが z 0〜7） ──
    const camL = place(...[[L, 0], ...liv], () => {
    const cx = f === 9 ? 6.6 : (L + 10) / 2 + .5, cz = 3; let v1 = { vx: L + 1.3, vz: -1.2, yaw: 2.45 };
    const tv = () => { if (cabinet && f % 2 === 0) { cabinet(L + .4, 3.4, PI / 2); deco('vase', L + .4, .762, 2.35); deco('small', L + .4, .762, 4.4); } else { box(g, .42, .5, 3.4, M.dark, L + .33, 0, 3.4); if (hq) { deco('vase', L + .33, .5, 2.05); deco('small', L + .33, .5, 4.7); } } box(g, .05, 1.05, 1.9, M.screen, L + .13, 1.05, 3.4, false); };
    const arc = (rad, a0, a1, n, m) => { for (let i = 0; i < n; i++) { const a = a0 + i * (a1 - a0) / (n - 1), s = grp(g, cx + Math.sin(a) * rad, cz + Math.cos(a) * rad, a); soft(s, 1.02, .42, .84, m, 0, 0, 0, .1); soft(s, 1.02, .5, .24, m, 0, .34, .3, .1); } };
    switch (P.living) {
      case 'ring': rugO(cx, cz, 2.9); arc(2.05, -2.2, 2.2, 9, sofaM); cyl(g, .72, .34, mats.stoneD, cx, 0, cz, 32); cyl(g, .3, .06, M.fire, cx, .34, cz, 20).castShadow = false; sofa(5.6, -1.3, 0, 3, sofaM, false); arm(8.6, -1.2, -.9, sofaM); tv(); break;
      case 'corner': rug(cx - .3, 3.4, 4.6, 3.8); sofa(cx - .2, 5.7, PI, 3.8); sofa(9.0, 3.3, -PI / 2, 3.0); table(cx - .6, 3.5, 1.4, .8, .36, M.walnut); cushion(cx - 1.4, .5, 5.75, sofa2, PI); cushion(9.05, .5, 2.5, sofa2, -PI / 2); tv();
        if (f === 2) { for (let i = 0; i < 7; i++) box(g, .16, .16, .16, mat([0xd9604c, 0xe3b75e, 0x5f9f8a, 0x5f7f92][i % 4]), cx - 1.6 + r() * 1.5, .03 + (i > 4 ? .16 : 0), 1.3 + r() * .7); soft(g, .7, .5, .7, sofa2, cx + 1, 0, 1.4, .24); }
        else { cyl(g, .28, .5, metal, 9.1, 0, 5.4, 20); for (const x of [cx - 2, cx, cx + 2]) box(g, .12, .12, 13.6, metal, x, WH - .16, 0, false); art(L + .12, 1.2, 1.1, .8, 1.1, 41, PI / 2); } break;
      case 'face': rug(cx, cz, 3.6, 4.4); sofa(cx, 1.1, 0, 2.7); sofa(cx, 4.95, PI, 2.7, sofa2); cyl(g, .55, .34, M.walnut, cx - .3, 0, cz, 32); cyl(g, .36, .44, M.white, cx + .55, 0, cz + .2, 28); arm(9.1, 3.0, -PI / 2, M.linen); cushion(cx + .8, .5, 5.0, sofaM, PI); tv(); break;
      case 'tatami': box(g, 5.0, .2, 5.2, M.walnut, cx, 0, cz); floorRect(g, cx - 2.4, cz - 2.5, cx + 2.4, cz + 2.5, floorMat('tatami'), .215); box(g, 1.7, .06, 1.0, M.walnut, cx, .5, cz); for (const s of [-1, 1]) box(g, .08, .3, .8, M.walnut, cx + s * .7, .2, cz); for (const [a, b] of [[-.5, -1], [.5, -1], [-.5, 1], [.5, 1], [-1.35, 0], [1.35, 0]]) soft(g, .56, .1, .56, a * b > 0 ? sofaM : sofa2, cx + a, .21, cz + b, .05); shoji(L + .14, 3.4, PI / 2, 3.6); andon(cx - 2.0, cz + 2.1); andon(cx + 2.0, cz - 2.0); cyl(g, .13, .34, sofa2, cx + 2, .2, cz + 2, 16, .07); break;
      case 'curve': rugO(cx, cz, 2.7); arc(2.35, -.25, 2.15, 6, sofaM); cyl(g, .62, .3, M.white, cx - .2, 0, cz + .1, 36); for (const [a, b] of [[-1.5, -.6], [-1.7, .9]]) soft(g, .7, .42, .7, sofa2, cx + a, 0, cz + b, .2); cushion(cx + 2.2, .5, cz + .6, sofa2, -PI / 2); tv(); break;
      case 'library': rug(cx, cz, 3.8, 4.2); shelf(L + .28, 1.75, PI / 2, 3.2, 2.6); shelf(L + .28, 5.2, PI / 2, 3.2, 2.6); sofa(cx + .2, 5.3, PI, 2.8); arm(cx - .9, 1.1, .3); arm(cx + .9, 1.1, -.3); table(cx, 3.2, 1.3, .8, .4, M.walnut); lamp(cx + 2.0, 5.4); break;
      case 'theater': box(g, .06, 2.0, 4.0, M.screen, L + .13, .55, 3.3, false); box(g, .05, 2.12, 4.12, M.onyx, L + .1, .49, 3.3, false); rug(6.6, 3.3, 6, 5); sofa(5.9, 3.3, -PI / 2, 4.0); box(g, 1.9, .24, 5, M.dark, 8.6, 0, 3.3); { const s = sofa(8.6, 3.3, -PI / 2, 4.0, sofa2); s.position.y = .24; } for (const z of [.8, 5.8]) box(g, .34, 1.1, .34, M.dark, L + .5, 0, z); v1 = { vx: 9.3, vz: -.9, yaw: -2.2 }; break;
      case 'gallery': rugO(cx, cz, 2.3); sofa(cx + .3, 5.2, PI, 2.5); arm(cx - 1.6, 1.8, .7); arm(cx + 1.7, 1.6, -.6, M.linen); cyl(g, .5, .36, M.dark, cx, 0, cz, 30); art(L + .12, .9, 1.7, 1.5, 1.5, 11, PI / 2); art(L + .12, 1.0, 3.7, 1.0, 1.3, 12, PI / 2); art(L + .12, .9, 5.5, 1.3, 1.5, 13, PI / 2); cyl(g, .3, .8, M.white, 9.1, 0, 3.4, 24); { const t = new THREE.Mesh(new THREE.TorusKnotGeometry(.2, .07, 80, 12), sofa2); t.position.set(9.1, 1.14, 3.4); t.castShadow = true; g.add(t); } v1 = { vx: 9.2, vz: -.9, yaw: -2.35 }; break;
      case 'music': rugO(cx + .4, 3.6, 2.4); piano(cx + .5, 3.0, -.5); sofa(L + .65, 3.6, PI / 2, 2.8); arm(cx - 1, .8, .5, sofa2); table(L + 1.75, 3.6, .7, 1.0, .38, M.walnut); art(L + .12, 1.25, 3.6, 1.6, .9, 21, PI / 2); break;
      case 'hotel': rug(cx, 3.2, 5.2, 4.6); sofa(cx, 5.6, PI, 4.2); arm(cx - 1.1, .9, .25); arm(cx + 1.1, .9, -.25); box(g, .9, .34, .9, mats.stoneD, cx - .5, 0, 3.1); box(g, .8, .44, .8, mats.marble, cx + .5, 0, 3.4); { const c = grp(g, 9.1, 2.4, 0); soft(c, .85, .36, 2.0, sofa2, 0, .06, 0); soft(c, .85, .24, .4, sofaM, 0, .4, -.75); } cushion(cx - 1.5, .5, 5.65, sofa2, PI); cushion(cx + 1.5, .5, 5.65, sofa2, PI); lamp(cx + 2.5, 5.7); tv(); break;
      case 'ushape': rug(cx, 3.2, 4.8, 4.8); sofa(cx, 5.3, PI, 3.2, sofaM, false); sofa(cx + 1.9, 3.3, -PI / 2, 2.8, sofaM, false); sofa(cx - 1.9, 3.3, PI / 2, 2.8, sofaM, false); box(g, 1.0, .32, 1.8, M.white, cx, 0, 3.0); box(g, .16, .05, 1.2, M.fire, cx, .32, 3.0, false); cushion(cx - .8, .5, 5.35, sofa2, PI); cushion(cx + 1.95, .5, 2.6, sofa2, -PI / 2); art(L + .12, 1.0, 3.3, 2.0, 1.2, 31, PI / 2); break;
      case 'grand': rug(cx, 3.0, 4.4, 5.0); sofa(cx - 1.7, 3.0, PI / 2, 3.8); sofa(cx + 1.7, 3.0, -PI / 2, 3.8); box(g, .8, .36, 2.6, mats.stoneD, cx, 0, 3.0); box(g, .2, .06, 2.0, M.fire, cx, .36, 3.0, false); piano(L + 12.6, -.1, PI / 2); arm(cx, 6.0, PI); cushion(cx - 1.75, .5, 1.9, sofa2, PI / 2); art(L + .12, 1.1, 3.0, 2.2, 1.2, 51, PI / 2); break;
    }
    if (hq) for (const [k, x, y, z] of { ring: [['small', cx + .46, .34, cz + .22]], face: [['coffee', cx - .3, .34, cz], ['small', cx + .55, .44, cz + .2]], tatami: [['tea', cx, .56, cz]], curve: [['coffee', cx - .2, .3, cz + .1]], gallery: [['coffee', cx, .36, cz]], hotel: [['small', cx - .5, .34, 3.1], ['vase', cx + .5, .44, 3.4]], ushape: [['small', cx + .28, .32, 3.65]], grand: [['small', cx, .36, 4.15], ['vase', cx, .36, 1.85]] }[P.living] || []) deco(k, x, y, z);
    if (P.living === 'ring' || P.living === 'curve') lamp(9.2, .6);
      return { ...v1, mx: cx, mz: cz };
    });
    if (P.plan === 'row') lamp(9.3, -2.8);

    // ── 主寝室 ──
    const camM = place([0, 0], big.at, big.X, big.Z, () => {
    const B = 0, L = big.w, D = big.d, mc = L / 2; let v2;
    if (P.bed === 'left') { bed(B + .16, 3.8, 0, { head: f === 9 || ph ? 'glow' : 'panel' }); rugO(B + 2.8, 4.2, 1.4); arm(L - .8, 6.0, 2.6); v2 = { vx: L - .7, vz: .8, yaw: -2.75 }; }
    else if (P.bed === 'right') { bed(L - .16, 3.8, PI, {}); rug(L - 1.7, 3.8, 2.4, 3.2); box(g, .42, .75, 1.8, front, B + .32, 0, 3.8); art(B + .12, 1.2, 3.8, 1.2, .8, f * 7, PI / 2); v2 = { vx: B + .8, vz: .8, yaw: 2.7 }; }
    else if (P.bed === 'low') { bed(B + .2, 4.0, 0, { low: true, head: f === 13 ? 'panel' : 'none' }); if (f === 5) { shoji(B + .12, 4.0, PI / 2, 3.2); andon(L - .7, 6.3); } else { soft(g, .9, .4, .9, sofa2, L - .9, 0, 5.8, .2); } v2 = { vx: L - .7, vz: .8, yaw: -2.75 }; }
    else { bed(mc, D - .4, PI / 2, {}); rug(mc, D - 2.4, 3.2, 2.2); box(g, .42, .75, 1.6, front, B + .32, 0, 2.6); art(B + .12, 1.15, 2.6, 1.1, .85, f * 7, PI / 2); v2 = { vx: L - .7, vz: .7, yaw: -2.9 }; }
    plant(P.bed === 'left' || P.bed === 'low' ? B + .5 : L - .5, D - .5, .7);
      return { ...v2, mx: mc, mz: 3.8 };
    });

    // ── 浴室 ──
    const camB = place([0, 0], bathS.at, bathS.X, bathS.Z, () => {
    const A = 0, B = bathS.w, D = bathS.d, bx = B / 2, vz = D < 6 ? 1.6 : 2.2, vl = D < 6 ? 2.0 : 2.4;
    box(g, .56, .3, vl, front, A + .37, .5, vz); box(g, .6, .05, vl, mats.marble, A + .37, .8, vz); for (const z of f % 2 ? [vz] : [vz - .5, vz + .5]) if (hq) { const o = new THREE.Mesh(hq.tubGeo(.15, .12, .014, 1.4), f === 13 ? M.dark : M.white); o.position.set(A + .42, .85, z); g.add(o); const q = new THREE.Mesh(hq.tubeGeo([[0, 0, 0], [0, .24, 0], [.03, .28, 0], [.12, .28, 0], [.14, .24, 0]], .011), metal); q.position.set(A + .16, .85, z); g.add(q); } else cyl(g, .16, .12, f === 13 ? M.dark : M.white, A + .4, .85, z, 24, .22);
    if (f % 3 === 1) for (const z of [vz - .55, vz + .55]) { const o = cyl(g, .36, .04, mirror || M.onyx, A + .12, 1.2, z, 32); o.rotation.z = PI / 2; o.position.y = 1.6; } else { box(g, .05, .9, vl - .5, mirror || M.onyx, A + .12, 1.2, vz, false); if (hq) box(g, .03, 1.0, vl - .4, M.onyx, A + .11, 1.15, vz, false); }
    const wood5 = mat(0xc99c62, .6, 0, 'veneer'), tile = { 3: 0xa9b8a4, 4: 0x4a4644, 5: 0xb98a55, 6: 0x5aa0ad, 8: 0x2a2f49, 10: 0xd98a63, 11: 0x7a3346, 13: 0x2a2a2d }[f];
    if (tile) box(g, .03, WH, D - .2, mat(tile, .35), A + .095, 0, D / 2, false);                                  // 洗面側の壁
    if ({ 2: 1, 7: 1, 12: 1, 14: 1 }[f]) box(g, .03, WH, D - .2, mats[f === 12 ? 'marbleG' : f === 2 ? 'wood' : f === 7 ? 'marbleD' : 'stoneG'], B - .095, 0, D / 2, false);   // 反対側の壁
    const turn = f === 2 || f === 11;   // 浴槽を窓と平行に置く階
    if (hq && (P.bath === 'oval' || P.bath === 'round')) { const ov = P.bath === 'oval', R = ov ? .5 : .92, z = ov ? D - 1.6 : D - 1.3, x = ov ? bx + .15 : bx, t = new THREE.Mesh(hq.tubGeo(R, .58, .05, ov ? 1.16 : 1.06), P.bath === 'round' && f === 13 ? M.dark : M.white); t.position.set(x, 0, z); const w = cyl(g, R * .97, .012, M.water, x, .44, z, 48); if (ov) t.scale[turn ? 'x' : 'z'] = w.scale[turn ? 'x' : 'z'] = 1.7; g.add(t); const fx = Math.min(B - .2, x + (ov && turn ? 1.2 : R * 1.16 + .14)); const p = new THREE.Mesh(hq.tubeGeo([[0, 0, 0], [0, .8, 0], [-.04, .95, 0], [-.18, .97, 0], [-.24, .86, 0]], .016), metal); p.position.set(fx, 0, z); g.add(p); }
    else if (P.bath === 'oval') { const t = cyl(g, .5, .58, M.white, bx + .15, 0, D - 1.6, 32, .58); t.scale[turn ? 'x' : 'z'] = 1.7; const w = cyl(g, .5, .02, M.water, bx + .15, .57, D - 1.6, 32); w.scale[turn ? 'x' : 'z'] = 1.7; w.castShadow = false; }
    else if (P.bath === 'round') { cyl(g, .95, .6, f === 13 ? M.dark : M.white, bx, 0, D - 1.3, 44, 1.02); cyl(g, .9, .02, M.water, bx, .59, D - 1.3, 44).castShadow = false; }
    else if (P.bath === 'hinoki') { box(g, 1.9, .66, 1.7, wood5, bx, 0, D - 1.3); box(g, 1.7, .02, 1.5, M.water, bx, .66, D - 1.3, false); for (let i = 0; i < 7; i++) box(g, .1, .05, 1.4, wood5, bx - .6 + i * .2, .02, D - 3.1); cyl(g, .16, .2, wood5, bx + .7, .06, D - 3.3, 18); }
    else { box(g, B - A - .16, .56, 1.7, mats.marbleG || floorMat('marbleG'), bx, 0, D - 1.0); box(g, B - A - .7, .02, 1.2, M.water, bx, .56, D - 1.0, false); box(g, 1.2, .2, .4, floorMat('marbleG'), bx, 0, D - 2.1); }
    if (P.bath !== 'hinoki') { box(g, .9, 2.1, .03, M.glass, B - .55, 0, 1.9, false); cyl(g, .13, .02, metal, B - .5, 2.1, 1.3, 20); }
    if (hq) { deco('towel', A + .4, .85, f % 2 ? vz + .75 : vz); deco('succ', A + .32, .85, vz - vl / 2 + .14); if (P.bath !== 'built') deco('basket', B - .4, 0, D - 3.3); }
    plant(B - .4, D - 2.7, .55);
      return { vx: bx + .25, vz: .7, yaw: PI, mx: bx, mz: D - 2.4 };
    });

    // ── ROOM 04 ──
    // 手元の座標は x=-10 が窓側、x=A が内壁
    const sub = (sp, kind) => place([sp.w - 10, 0], sp.at, [-sp.X[0], -sp.X[1]], sp.Z, () => {
    const A = sp.w - 10, rx = (A - 10) / 2; let v4 = { vx: -7.7, vz: .8, yaw: 2.85 };
    switch (kind) {
      case 'bedroom': bed(A - .16, 4.0, PI, { head: 'glow' }); table(-9.3, 1.6, 1.1, .6, .74, M.walnut); chair(-9.3, 2.3, PI); plant(-9.3, 6.3, .9); break;
      case 'kids': for (const y of [0, 1.35]) { box(g, 1.05, .22, 2.1, M.white, A - .65, y + .12, 4.6); soft(g, .95, .16, 2.0, M.white, A - .65, y + .34, 4.6, .06); soft(g, .97, .1, 1.3, y ? sofa2 : sofaM, A - .65, y + .44, 4.9, .04); } for (const a of [-1.18, -.12]) for (const z of [3.52, 5.68]) box(g, .08, 1.95, .08, M.white, A + a, 0, z); for (let i = 0; i < 5; i++) box(g, .04, .05, .5, M.white, A - 1.2, .25 + i * .28, 3.85); rugO(-8.3, 4.2, 1.3, mat(0xe8c46a, 1)); table(-8.4, 4.2, .8, .8, .42, M.white); for (const [a, b, c] of [[-.75, 0, 0xd9604c], [.75, 0, 0x5f9f8a], [0, .8, 0x5f7f92]]) cyl(g, .16, .28, mat(c), -8.4 + a, 0, 4.2 + b, 18); for (let i = 0; i < 6; i++) box(g, .42, .42, .36, mat([0xd9604c, 0xe3b75e, 0x5f9f8a, 0x5f7f92, 0xf0ece4, 0xc98bb0][i]), -9.5 + (i % 3) * .44, .02 + (i / 3 | 0) * .44, 6.6); break;
      case 'work': table(-8.0, 5.9, 2.4, .8, .74, M.walnut); for (const x of [-8.5, -7.6]) { box(g, .74, .42, .03, M.screen, x, .92, 6.1, false); cyl(g, .02, .2, metal, x, .74, 6.1, 6); } arm(-8.0, 4.9, 0, sofa2); shelf(A - .28, 3.8, -PI / 2, 2.6, 2.2, .6); rug(-8, 4.8, 3, 2.4); arm(-9.2, 2.2, .9, sofaM); plant(-9.4, 6.4, .9); break;
      case 'gym': box(g, .05, 2.2, 5, mat(0xcfd8dc, .08, .9), A - .12, .2, 3.6, false); box(g, .8, .18, 1.9, M.dark, -8.9, 0, 5.3); for (const s of [-1, 1]) box(g, .06, 1.2, .06, metal, -8.9 + s * .36, .18, 6.1); box(g, .8, .3, .08, M.screen, -8.9, 1.3, 6.1); soft(g, .36, .14, 1.4, sofaM, -7.2, .42, 4.0, .05); for (const z of [3.5, 4.5]) box(g, .3, .42, .06, metal, -7.2, 0, z); cyl(g, .02, 1.7, metal, -7.2, 0, 5.0).rotation.z = PI / 2; g.children.at(-1).position.y = 1.0; for (const s of [-1, 1]) { const o = cyl(g, .22, .08, M.dark, -7.2 + s * .72, 0, 5.0, 24); o.rotation.z = PI / 2; o.position.y = 1.0; box(g, .05, 1.0, .05, metal, -7.2 + s * .5, 0, 5.05); } box(g, .4, .7, 1.6, metal, -9.6, 0, 2.4); for (let i = 0; i < 5; i++) { const o = cyl(g, .09, .3, M.dark, -9.6, .74, 1.8 + i * .3, 12); o.rotation.z = PI / 2; } rug(-7.2, 1.9, .7, 1.8, sofaM); break;
      case 'washitsu': shoji(A - .12, 3.6, -PI / 2, 5.0); soft(g, 1.05, .14, 2.1, M.white, -8.6, .02, 4.6, .06); soft(g, 1.1, .12, 1.4, sofaM, -8.6, .14, 5.0, .05); soft(g, .5, .12, .3, M.white, -8.6, .16, 3.75, .05); box(g, 1.1, .05, .7, M.walnut, -6.6, .32, 4.4); for (const s of [-1, 1]) box(g, .05, .3, .6, M.walnut, -6.6 + s * .45, .02, 4.4); for (const z of [3.7, 5.1]) soft(g, .52, .09, .52, sofa2, -6.6, .02, z, .04); andon(-9.5, 3.4); andon(-9.5, 6.2); break;
      case 'twin': for (const z of [2.6, 5.2]) bed(A - .16, z, PI, { w: 1.1, side: false }); box(g, .46, .5, .5, front, A - .4, 0, 3.9); ball(g, .14, M.bulb, A - .4, .68, 3.9); rug(-8.6, 3.9, 1.4, 3.4); arm(-9.3, 6.1, 2.2); v4.vx = -8.6; break;
      case 'study': shelf(A - .28, 2.1, -PI / 2, 3.2, 2.6); shelf(A - .28, 5.3, -PI / 2, 3.0, 2.6); table(-7.8, 4.6, 1.9, .9, .75, M.walnut); chair(-7.8, 5.4, PI, sofaM); arm(-9.3, 2.6, .9, sofa2); lamp(-9.4, 3.6); rug(-7.8, 4.6, 3, 2.6); cyl(g, .09, .02, metal, -8.4, .75, 4.6, 16); ball(g, .1, M.bulb, -8.4, .98, 4.6); break;
      case 'bar': box(g, .6, 1.08, 3.4, front, -7.6, 0, 4.4); box(g, .78, .05, 3.6, mats.marble, -7.6, 1.08, 4.4); for (let i = 0; i < 4; i++) stool(-8.4, 3.1 + i * .85); for (const y of [.9, 1.35, 1.8]) { box(g, .28, .04, 3.6, M.walnut, A - .25, y, 4.4); for (let i = 0; i < 11; i++) { const c = [0x8c5a2b, 0x2d5a3f, 0xd9b56a, 0x5a2030][r() * 4 | 0]; cyl(g, .04, .2, mat(c, .15), A - .25, y + .04, 2.8 + i * .32, 10); cyl(g, .014, .08, mat(c, .15), A - .25, y + .24, 2.8 + i * .32, 6); } } box(g, .04, 1.5, 3.7, M.onyx, A - .11, .7, 4.4, false); for (let i = 0; i < 3; i++) pend(-7.6, 3.3 + i * 1.1, 1.95, .1); arm(-9.2, 1.9, .6); v4 = { vx: -8.9, vz: .8, yaw: 2.6 }; break;
      case 'atelier': for (const [x, z, s, k] of [[-8.9, 4.4, 61, .5], [-7.4, 5.6, 62, -.1]]) { const c = grp(g, x, z, PI + k); for (const a of [-.32, .32]) { const o = box(c, .04, 1.7, .04, M.walnut, a, 0, 0); o.rotation.z = -a * .3; } const o = box(c, .9, 1.1, .04, artMat(s, ART), 0, .65, .06); o.rotation.x = -.1; box(c, .7, .04, .1, M.walnut, 0, .62, .05); } table(-5.8, 3.4, .9, 2.2, .8, M.walnut); for (let i = 0; i < 9; i++) cyl(g, .05, .13, mat([0xd9604c, 0xe3b75e, 0x3f8391, 0xf4f0e6, 0x2f4858][i % 5]), -5.95 + (i % 3) * .16, .8, 2.7 + (i / 3 | 0) * .5, 12); for (let i = 0; i < 4; i++) { const o = box(g, .05, .8 + i * .12, .7, artMat(63 + i, ART), A - .2 - i * .09, 0, 5.4 + i * .1); o.rotation.z = .1; } stool(-8.4, 3.4); rug(-8.1, 4.4, 2.6, 2.4, mat(0xe9e4da, 1)); break;
      case 'studio': { const d = mat(0x8c2f39, .3, .2); cyl(g, .3, .4, d, -8.4, 0, 5.2, 28).rotation.x = PI / 2; g.children.at(-1).position.y = .32; for (const [a, b, y] of [[-.55, .1, .5], [.55, .1, .5], [-.22, -.05, .78], [.25, -.05, .78]]) cyl(g, .19, .2, d, -8.4 + a, y, 5.4 + b, 24); for (const s of [-1, 1]) { cyl(g, .015, 1.15, metal, -8.4 + s * .85, 0, 5.6, 6); const o = cyl(g, .27, .015, mat(0xd9b04f, .25, .9), -8.4 + s * .85, 1.15, 5.6, 28); o.rotation.z = s * .15; } cyl(g, .19, .5, M.dark, -8.4, 0, 6.2, 18); } box(g, .55, 1.15, 1.5, mat(0x1b1512, .25), A - .42, 0, 3.4); box(g, .26, .06, 1.3, M.white, A - .8, .68, 3.4); soft(g, .34, .46, .8, sofa2, A - 1.35, 0, 3.4, .06); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) box(g, .06, .5, .5, mat(i + k & 1 ? 0x3a3034 : 0x5e2233), -9.86, .5 + k * .56, 1.4 + i * .62, false); rugO(-8.3, 5.3, 1.4); cyl(g, .015, 1.5, metal, -7.0, 0, 5.2, 6); ball(g, .06, M.dark, -7.0, 1.52, 5.2); break;
      case 'guest': bed(rx, 6.6, PI / 2, {}); box(g, 1.5, .4, .45, sofaM, rx, 0, 3.7); box(g, .42, .75, 1.6, front, A - .32, 0, 2.6); box(g, .05, .8, 1.4, M.screen, A - .12, 1.1, 2.6, false); arm(-9.3, 2.4, 1.0); rug(rx, 4.8, 3.0, 2.0); break;
      case 'closet': for (const [x, s] of [[-9.6, 1], [A - .38, -1]]) { box(g, .56, .06, 4.8, M.dark, x, 2.2, 4.0); box(g, .56, .1, 4.8, M.dark, x, 0, 4.0); for (const z of [1.6, 4.0, 6.4]) box(g, .56, 2.25, .04, M.dark, x, 0, z); const o = cyl(g, .015, 4.7, metal, x, 0, 4.0, 8); o.rotation.x = PI / 2; o.position.y = 2.0; for (let i = 0; i < 30; i++) { const h = .8 + r() * .5; if (i % 15 === 14) continue; soft(g, .42, h, .07, mat([0x1f1f22, 0xf0f0f0, 0x8b8b90, 0x4a4d57, 0xc9c2b6, 0x7d2c34][r() * 6 | 0]), x, 1.95 - h, 1.75 + i * .153, .03); } } box(g, 1.0, .9, 1.9, M.white, rx, 0, 4.2); box(g, 1.04, .04, 1.94, mats.marble, rx, .9, 4.2); soft(g, .9, .4, .6, sofaM, rx, 0, 2.3, .1); for (let i = 0; i < 3; i++) pend(rx, 3.5 + i * .7, 2.1, .09); break;
      case 'terrace': cyl(g, 1.45, .55, mats.stoneD, -7.6, 0, 4.4, 36); cyl(g, 1.2, .03, M.water, -7.6, .53, 4.4, 36).castShadow = false; for (const z of [1.2, 2.2]) { soft(g, 1.9, .28, .7, M.cream, -8.7, 0, z); soft(g, .5, .22, .7, M.cream, -9.4, .26, z); } plant(-6.6, 6.35, 1.1); plant(-9.3, 6.3, 1); lamp(-6, .7); v4 = { vx: -6.9, vz: .8, yaw: 3.3 }; break;
    }
      return { ...v4, mx: rx, mz: 4.2 };
    });
    const cam4 = sub(small, P.r4), cam6 = extra && sub(extra, P.r6);

    // ── 天井と窓枠（部屋の中から見るときだけ出す） ──
    const ceil = new THREE.Group(); ceil.visible = false; root.add(ceil);
    const tx = small.r[2];   // 最上階はテラスの上だけ天井を開ける
    for (const [x1, z1, x2, z2] of ph ? [[-10, -7, 10, 0], [tx, 0, 10, 7]] : [[-10, -7, 10, 7]]) box(ceil, x2 - x1, .1, z2 - z1, M.ceil, (x1 + x2) / 2, WH, (z1 + z2) / 2);
    const mu = (x, z) => { if (ph && x < tx - .1 && z > .1) return; box(ceil, .06, WH, .06, metal, x, 0, z, false); };
    if (hq) {   // 窓の上下の枠と、天井の埋め込み照明
      const lx = ph ? tx : -10; for (const y of [.0, WH - .09]) { raw(ceil, 20, .09, .1, metal, 0, y, -7); raw(ceil, 10 - lx, .09, .1, metal, (10 + lx) / 2, y, 7); raw(ceil, .1, .09, 14, metal, 10, y, 0); raw(ceil, .1, .09, ph ? 7 : 14, metal, -10, y, ph ? -3.5 : 0); }
      for (let x = -8.75; x < 10; x += 2.5) for (let z = -5.6; z < 7; z += 2.8) { if (ph && x < tx && z > 0) continue; if (segs.some(([a, b, c, d]) => x > Math.min(a, c) - .3 && x < Math.max(a, c) + .3 && z > Math.min(b, d) - .3 && z < Math.max(b, d) + .3)) continue; const o = cyl(ceil, .055, .012, metal, x, WH - .011, z, 24); const q = cyl(ceil, .04, .006, M.bulb, x, WH - .016, z, 20); o.name = q.name = 'down'; }
    }
    for (let x = -10; x <= 10; x += 2.5) { mu(x, 7); mu(x, -7); } for (let z = -4.67; z < 6; z += 2.333) { mu(10, z); mu(-10, z); }

    // 灯りは全階7個でそろえる（数が変わると描き直しの準備で一瞬止まるため）
    const lamps = [[camL.mx, 1.9, camL.mz, 1.5], [din[0], 1.8, din[1], 1.1], [camK.mx, 1.9, camK.mz, 1.0], [camM.mx, 1.8, camM.mz, 1.0], [cam4.mx, 1.8, cam4.mz, .9], [camB.mx, 1.9, camB.mz, .8], cam6 ? [cam6.mx, 1.8, cam6.mz, .9] : [-4.0, 1.9, -1, .6]]
      .map(([x, y, z, k]) => { const l = new THREE.PointLight(0xffc890, 0, 13, 1.4); l.position.set(x, y, z); l.userData.k = P.floor === 'marbleB' || P.living === 'theater' ? k * 1.5 : k; g.add(l); return l; });
    const area = (sp) => sp.w * sp.d, m2 = (a) => `約${Math.round(a)}㎡`;
    const kA = P.plan === 'row' ? (L + 6) * 5 : P.plan === 'south' ? 28 : 40, lA = P.plan === 'row' ? (10 - L) * 14 : 260 - kA - area(big) - area(small) - area(bathS) - (extra ? area(extra) : 0);
    const rooms = [
      { no: '01', name: { tatami: '畳リビング', theater: 'シアターリビング', library: 'ライブラリーリビング', music: 'ピアノのあるリビング', gallery: 'ギャラリーリビング' }[P.living] || 'リビング', sub: m2(lA), ...camL },
      { no: '02', name: '主寝室', sub: m2(area(big)), ...camM },
      { no: '03', name: 'キッチン・ダイニング', sub: m2(kA), ...camK },
      { no: '04', name: R4[P.r4], sub: m2(area(small)), ...cam4 },
      { no: '05', name: P.bath === 'hinoki' ? '檜のバスルーム' : 'バスルーム', sub: m2(area(bathS)), ...camB },
    ];
    if (cam6) rooms.push({ no: '06', name: R4[P.r6], sub: m2(area(extra)), ...cam6 });
    return { group: root, ceil, lamps, rooms, segs, dispose() { root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); } };
  }, { artMat: (seed) => artMat(seed, ART) });
}
