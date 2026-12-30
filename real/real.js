// 実写に近い表示。選んだ階だけを読み込み、事前に計算した光を、時刻とカーテンに合わせて混ぜる。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Curtain, TYPES, COLORS, fabric } from './curtain.js?v=202612301118';
const BASE = new URL('.', import.meta.url).href;
const LAYERS = { sky: 1.2, sun_day: .8, sun_dusk: .8, sun_dawn: .8, lamps: 4 }, KEYS = Object.keys(LAYERS), LMAX = 6;   // denoise.py と同じ明るさの上限
// 素材の名前 → 画像・1枚の大きさ(m)・凹凸の強さ・ざらつき
const LIB = {
  oak: ['oak', 2.4], ash: ['ash', 2.4], wood: ['wood', 2.4], woodD: ['woodD', 2.4], deck: ['ash', 2.4, 1, 1, 0x9a8a72],
  concrete: ['concD', 3], concreteL: ['conc', 3], white: ['marbleW', 2.6, .3, .8], marble: ['marbleC', 2.6, .3, .8], marbleD: ['marbleC', 2.6, .3, .8, 0xe6d8c2], marbleG: ['marbleT', 2.6, .3, .8], marbleB: ['marbleB', 2.6, .3, .8],
  stoneD: ['concD', 1.6, .8, .8, 0xa39c94], stoneG: ['marbleGn', 1.8, .3, .8], carpetN: ['carpet', .9, 1, 1, 0x3a4066], carpetT: ['carpet', .9, 1, 1, 0xa3968a], tatami: ['tatami', 3.6],
  'm|walnut': ['walnut', 1.5], 'm|linen': ['linen', .7, 1, 1, 'c'], 'm|cream': ['boucle', .5, 1, 1, 'c'], 'm|green': ['boucle', .5, 1, 1, 'c'], 'm|rug': ['rug', .8, 1, 1, 'c'], 'm|ceil': ['plaster', 2.2, .25, 1, 'c'],
};
const KIND = { veneer: ['veneer', 1.4, .7, .9], boucle: ['boucle', .36, .85, 1], leather: ['leather', .8, .8, .9], linen: ['linen', .7, 1, 1], rug: ['rug', .8, 1.2, 1], plaster: ['plaster', 2.2, .35, 1] };
const FLAT = { 'm|white': [.42, 0], 'm|dark': [.45, 0], 'm|pot': [.75, 0], 'm|leaf': [.5, 0], 'm|slab': [.7, 0], 'm|bronze': [.32, 1], 'm|bronzeD': [.42, 1] };
const GLOW = { 'm|bulb': [0xffd9a8, 9], 'm|onyx': [0xffc084, 1.1], 'm|fire': [0xff7a30, 7] };

let AVG = {}, MODELS = {};   // 取り込んだ立体の素材の性質（1=金属と陰の画像あり 2=葉の切り抜き 4=両面）
export function createReal({ renderer, scene, sky, tex, artMat }) {
  const ktx = new KTX2Loader().setTranscoderPath(BASE + '../vendor/addons/libs/basis/').setWorkerLimit(3).detectSupport(renderer);
  const gltf = new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder), aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  MeshoptDecoder.useWorkers?.(2);   // 形の展開は裏で行う
  const texes = new Map();   // 画像は階をまたいで使い回し、使わなくなったら片づける
  const getTex = (n, srgb) => { let e = texes.get(n); if (!e) { const ac = new AbortController(); e = { use: 0, ac, p: fetch(`${BASE}tex/${n}.ktx2`, { signal: ac.signal, priority: 'low' }).then(r => { if (!r.ok) throw Error(`${n} ${r.status}`); return r.arrayBuffer(); }).then(b => new Promise((ok, ng) => ktx.parse(b, ok, ng))).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; }) }; texes.set(n, e); } e.use++; return e.p; };
  const freeTex = (n) => { const e = texes.get(n); if (e && --e.use <= 0) { texes.delete(n); e.ac.abort(); e.p.then(t => { gone.add(t); t.dispose(); }, () => {}); } }, gone = new WeakSet();

  // ── 光を混ぜて1枚にする（時刻かカーテンが動いたときだけ） ──
  const mixCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mixU = Object.fromEntries(KEYS.flatMap(k => [[k, { value: null }], ['w_' + k, { value: new THREE.Color(0, 0, 0) }]]));
  const mixM = new THREE.ShaderMaterial({ uniforms: mixU, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; ${KEYS.map(k => `uniform sampler2D ${k}; uniform vec3 w_${k};`).join('')} float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = vec3(0.); vec3 t; ${KEYS.map(k => `t = texture2D(${k}, v).rgb; c += t * t * w_${k};`).join(' ')} gl_FragColor = vec4(sqrt(min(c / ${LMAX}., 1.)) + (n(gl_FragCoord.xy) - .5) / 255., 1.); }` });
  const mixScene = new THREE.Scene(); mixScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mixM)); mixScene.children[0].frustumCulled = false;

  // ── 素材 ──
  const shared = { lm: { value: null }, boxA: { value: new THREE.Vector3(-10, 0, -7) }, boxB: { value: new THREE.Vector3(10, 2.9, 7) }, eye: { value: new THREE.Vector3() }, boxOn: { value: 0 } };
  let env = null; const live = new Set();
  function patch(m, lit) {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uLm: shared.lm, uBoxA: shared.boxA, uBoxB: shared.boxB, uEye: shared.eye, uBoxOn: shared.boxOn });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; ${lit ? 'attribute vec2 uv1; varying vec2 vLm;' : ''}`).replace('#include <project_vertex>', `#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; ${lit ? 'vLm = uv1;' : ''}`);
      let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform vec3 uBoxA, uBoxB, uEye; uniform float uBoxOn; ${lit ? 'varying vec2 vLm; uniform sampler2D uLm;' : ''}`);
      // 部屋の映り込み：部屋の大きさに合わせて反射の向きを直す
      f = f.replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
        `if (uBoxOn > .5) { vec3 a = (uBoxB - vWP) / reflectVec, b = (uBoxA - vWP) / reflectVec, k = max(a, b); float d = max(min(min(k.x, k.y), k.z), 0.); reflectVec = normalize(vWP + reflectVec * d - uEye); }\n vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );`));
      f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) ? getShadow( directionalShadowMap'));
      f = f.replace('#include <lights_fragment_maps>', lit ? '#if defined( RE_IndirectDiffuse )\n{ vec3 l = texture2D(uLm, vLm).rgb; irradiance = l * l * ' + LMAX + '. * PI; }\n#endif\n' + THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '') : THREE.ShaderChunk.lights_fragment_maps);
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => 'real' + (lit ? 1 : 0); return m;
  }
  // 画像が届くまでの代わり。平均の色の1点だけの画像（あとで差し替えても、描き方の部品を作り直さずに済む）
  const dots = new Map(), dot = (n) => dots.get(n) || (() => { const a = AVG[n] || (n.endsWith('_n') ? [128, 128, 255] : [150, 150, 150]), t = new THREE.DataTexture(new Uint8Array([...a, 255]), 1, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = n.endsWith('_c') ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; dots.set(n, t); return t; })();
  let ups = Promise.resolve(); const frame = () => new Promise(r => requestAnimationFrame(r)), sent = new WeakSet(), upload = (t) => sent.has(t) ? 0 : ups = ups.then(frame).then(() => { if (gone.has(t)) return; renderer.initTexture(t); sent.add(t); });   // 画像は1コマに1枚ずつ送る。順番待ちの間に片づけた画像は送らない（送ると残り続ける）
  const flakes = (m, name, nk, rk, only) => {   // 画像を貼る準備。uv は 32m 分を 0〜1 に縮めてあるので、uvScale で戻す
    const names = only ? [`${name}_n`] : [`${name}_c`, `${name}_n`, `${name}_r`]; m.normalScale.set(nk, nk); m.roughness = rk;
    const put = (f) => { m.normalMap = f(`${name}_n`); if (!only) { m.map = f(`${name}_c`); m.roughnessMap = f(`${name}_r`); if (m.userData.arm) m.metalnessMap = m.aoMap = m.roughnessMap; } }; put(dot);
    return { m, name, start: () => { m.userData.tex = names; return Promise.all(names.map(n => getTex(n, n.endsWith('_c')))).then(async l => { for (const t of l) { if (!live.has(m)) return; await upload(t); } if (!live.has(m)) return; put(n => l[names.indexOf(n)]); if (m.userData.cut) m.visible = true; }); } };
  };
  const uvScale = (geo, r, flip) => { const a = geo.attributes.uv; if (!a) return; const I = a.isInterleavedBufferAttribute, D = I ? a.data.array : a.array, st = I ? a.data.stride : 2, of = I ? a.offset : 0, k = a.normalized ? 1 / 65535 : 1, b = new Float32Array(a.count * 2); if (a.normalized && !(D instanceof Uint16Array)) throw Error('uv の形式が想定と違う'); for (let i = 0; i < a.count; i++) { b[i * 2] = (D[i * st + of] * k - .5) * r; b[i * 2 + 1] = (D[i * st + of + 1] * k - .5) * r; if (flip) b[i * 2 + 1] = 1 - b[i * 2 + 1]; } geo.setAttribute('uv', new THREE.BufferAttribute(b, 2)); };
  function material(name, lit) {
    const [kind, hex, ro, me] = name.split('|'), P = { envMap: env, envMapIntensity: 1 }; let m, wait = null, rep = 32;
    if (GLOW[name]) { m = new THREE.MeshStandardMaterial({ color: 0x55483a, roughness: .5, emissive: GLOW[name][0], ...P }); m.userData.glow = GLOW[name][1]; }
    else if (name === 'm|glass') m = new THREE.MeshPhysicalMaterial({ color: 0x9fb4b4, roughness: .02, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, ...P });
    else if (name === 'm|water') m = new THREE.MeshPhysicalMaterial({ color: 0x9fcad0, roughness: .03, transparent: true, opacity: .5, ...P });
    else if (name === 'm|screen') m = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: .12, ...P });
    else if (kind === 'mdl') { const fl = MODELS[hex] || 0; m = new THREE.MeshStandardMaterial({ ...P }); if (fl & 4) m.side = THREE.DoubleSide; if (fl & 2) { m.alphaTest = .42; m.alphaToCoverage = true; m.userData.cut = true; m.visible = false; } if (fl & 1) { m.userData.arm = true; m.metalness = 1; } wait = flakes(m, 'mdl_' + hex, 1, 1); }
    else if (kind === 'art') { m = new THREE.MeshStandardMaterial({ map: artMat(+hex).map, roughness: .85, ...P }); }
    else if (LIB[name]) { const [t, sc, nk = 1, rk = 1, tint] = LIB[name], base = { 'm|linen': 0xcdbfa9, 'm|cream': 0xe6dccb, 'm|green': 0x2f5a47, 'm|rug': 0xbfb09a, 'm|ceil': 0xf6f2ea }[name]; m = new THREE.MeshStandardMaterial({ ...P }); m.color.set(tint === 'c' ? base : tint ?? 0xffffff); if (tint === 'c' || /^carpet/.test(name)) m.color.multiplyScalar(1 / .6); wait = flakes(m, t, nk, rk, name === 'm|ceil'); rep = 32 / sc; if (name === 'm|ceil') m.color.set(base); }   // 天井は白い塗装。色とつやの模様は雲のようなムラに見えるので使わない
    else if (KIND[kind]) { const [t, sc, nk, rk] = KIND[kind]; m = new THREE.MeshStandardMaterial({ ...P }); m.color.set('#' + hex); if (kind === 'veneer') { const l = m.color.r * .21 + m.color.g * .72 + m.color.b * .07; m.color.lerp(new THREE.Color(l, l * .97, l * .9), .38); } m.color.multiplyScalar(1 / .6); wait = flakes(m, t, nk, rk); rep = 32 / sc; }
    else if (kind === 'metal') m = new THREE.MeshStandardMaterial({ color: '#' + hex, roughness: .3, metalness: 1, ...P });
    else if (kind === 'lacquer') m = new THREE.MeshStandardMaterial({ color: '#' + hex, roughness: .38, ...P });
    else if (FLAT[name]) { const c = { 'm|white': 0xf2eee8, 'm|dark': 0x24201d, 'm|pot': 0x8a8178, 'm|leaf': 0x4c7a3c, 'm|slab': 0xd9cfc0, 'm|bronze': 0x8c5b36, 'm|bronzeD': 0x5a3a26 }[name]; m = new THREE.MeshStandardMaterial({ color: c, roughness: FLAT[name][0], metalness: FLAT[name][1], ...P }); }
    else m = new THREE.MeshStandardMaterial({ color: '#' + (hex || 'cccccc'), roughness: +ro || .8, metalness: +me || 0, ...P });
    if (/leaf|ceil/.test(name)) m.side = THREE.DoubleSide; m.name = name; patch(m, lit); live.add(m); return { m, wait, rep };
  }

  // ── 階を読む ──
  // 先に a.glb（部屋と大きな家具）だけで出し、b.glb（小物・電球）・残りの光・模様の画像は、出してから足す。
  // 形が届くのを待つ間に、描き方・カーテン・光を用意しておく
  const later = (n) => /^mdl\|/.test(n) || n === 'm|bulb', next = () => new Promise(r => requestAnimationFrame(r)), late = (p) => Promise.race([p, new Promise(r => setTimeout(r, 6000))]);
  const bitmap = (r) => r.blob().then(b => createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
  const ready = (ms) => new Promise(r => { const f = () => { for (const m of ms) { const q = renderer.properties.get(m).currentProgram; if (!q || q.isReady()) ms.delete(m); } ms.size ? setTimeout(f, 10) : r(); }; f(); });   // three の compileAsync は、待つ間に片づけた素材があるとエラーで止まるので、自分で待つ
  const keep = () => { for (const p of renderer.info.programs) if (!p.kept) { p.kept = true; p.usedTimes++; } };   // 一度作った描き方は、階を変えても捨てずに使い回す（種類は決まっているので増え続けない）
  const compile = async (os, cam, cube, ok = () => true) => {   // 1コマに詰め込まず、少しずつ用意する
    const all = new Set(), seen = new Set(), list = []; for (const o of os) o.traverse(m => { if (m.material && !seen.has(m.material)) { seen.add(m.material); list.push(m); } }); let t = performance.now();
    for (const m of list) {
      if (performance.now() - t > 5) { await next(); if (!ok()) return; t = performance.now(); }
      const ex = renderer.toneMapping, old = renderer.getRenderTarget(), kids = m.children; m.children = []; if (cube) { renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(crt, 0); }
      try { renderer.compile(m, cam, scene).forEach(x => all.add(x)); } finally { m.children = kids; if (cube) { renderer.setRenderTarget(old); renderer.toneMapping = ex; } }
    }
    keep(); return ready(all);
  };
  async function load(...a) { const st = {}; try { return await load0(st, ...a); } catch (e) { st.trash?.(); throw e; } }   // 途中でやめたら、作りかけを片づける
  async function load0(st, f, camera, suns, signal) {
    const stop = () => signal?.throwIfAborted(); let dead = false; const cam = camera.clone(), made = [], own = [], lms = {}, P = window.__pre || {}, grab = (n) => { const k = `f${f}/${n}`, q = P[k]; delete P[k]; const again = () => fetch(BASE + k, { signal }); return (q ? q.catch(again) : again()).then(r => { if (!r.ok) throw Error(`${k} ${r.status}`); return r; }); };
    const info = Object.keys(MODELS).length ? null : Promise.all(['models.json', 'tex/avg.json'].map(n => fetch(BASE + n).then(r => r.json()))).then(([m, a]) => { MODELS = m; AVG = a; });
    const need = ['sky', ...suns];
    const lit = Promise.all([...need, 'lamps'].map(k => grab(k === 'lamps' ? 'lamps_s.webp' : k + '.webp').then(bitmap).then(async t => { if (!dead) { await next(); } if (dead) { t.image.close?.(); return t.dispose(); } lms[k] = t; renderer.initTexture(t); })));
    const shape = grab('a.glb').then(r => r.arrayBuffer()), visP = grab('vis.bin').then(r => r.arrayBuffer()).catch(() => null), restP = shape.then(() => grab('b.glb')).then(r => r.arrayBuffer()); [lit, shape, restP].forEach(p => p.catch(() => {}));
    const [meta] = await Promise.all([grab('room.json').then(r => r.json()), info]), PT = meta.parts; stop();
    const rt = new THREE.WebGLRenderTarget(2048, 2048, { depthBuffer: false, type: THREE.UnsignedByteType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 2 });
    const group = new THREE.Group(), ceil = new THREE.Group(), waits = []; group.add(ceil); st.trash = () => { dead = true; for (const m of made) { live.delete(m); m.dispose(); } own.forEach(x => x.dispose()); Object.values(lms).forEach(t => { t.image.close?.(); t.dispose(); }); rt.dispose(); };
    const parts = [], full = [], mats = [], thin = (n) => /glass|water|bulb|fire|onyx/.test(n);
    const ghosts = (ks) => { const g = new THREE.Group(); for (const k of ks) { const { n, uv } = PT[k], w = mats[k] = material(n, !!uv); made.push(w.m); if (w.wait) waits.push(w.wait); const q = new THREE.BufferGeometry(); for (const [a, z] of [['position', 3], ['normal', 3], ['uv', 2], ['uv1', 2]]) q.setAttribute(a, new THREE.BufferAttribute(new Float32Array(z * 3), z)); const m = new THREE.Mesh(q, w.m); m.castShadow = m.receiveShadow = !thin(n); g.add(m); } return g; };   // 形が届く前に、描き方だけ用意するための仮の形
    const build = (g) => { const l = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) l.push(o); }); return l.map(o => {
      const k = parseInt(o.name.slice(1)), { n: name, top } = PT[k], { m, rep } = mats[k], art = /^art/.test(name); uvScale(o.geometry, art ? 32 : rep, art);
      const n = new THREE.Mesh(o.geometry, m); n.matrix.copy(o.matrixWorld); n.matrixAutoUpdate = false; n.name = name; n.castShadow = n.receiveShadow = !thin(name); if (/glass|water/.test(name)) n.renderOrder = 3; own.push(o.geometry); o.material.dispose(); return { k, n, top };
    }); };
    const place = ({ k, n, top }) => { parts[k] = n; full[k] = n.geometry; (top ? ceil : group).add(n); };
    const spans = meta.drapes || meta.curtains, cur = new Curtain(spans), cm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: 1, transparent: true, envMap: env, envMapIntensity: .0 });
    cm.onBeforeCompile = (s) => { s.uniforms.uIn = curtainIn; s.uniforms.uOut = curtainOut; s.uniforms.uSheen = curtainSheen; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 inw; varying vec3 vInw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInw = normalMatrix * inw;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uIn, uOut; uniform float uSheen; varying vec3 vInw;').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse = vec3(0.); reflectedLight.directSpecular = vec3(0.);\n#endif').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dot(normal, vViewPosition) < 0.) normal = -normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float nv = abs(dot(normalize(normal), normalize(vViewPosition))), rim = pow(1. - nv, 2.5); diffuseColor.a = 1. - pow(1. - min(diffuseColor.a, .999), 1. / max(nv, .3)); totalEmissiveRadiance += diffuseColor.rgb * (uIn * (1. + uSheen * rim * 5.) + uOut); }').replace('#include <lights_fragment_maps>', '#if defined( RE_IndirectDiffuse )\nirradiance = vec3(0.);\n#endif'); };
    cm.map = cloth('sheer');
    const mesh = new THREE.Mesh(cur.geo, cm); mesh.receiveShadow = false; mesh.renderOrder = 2; mesh.frustumCulled = false; made.push(cm); own.push(cur.geo);
    const rail = new THREE.Group(); { const rm = new THREE.MeshBasicMaterial({ color: 0xe9e4dc }); rail.userData.m = rm; made.push(rm); for (const [s, a, b] of spans) { const h = s === 'S' || s === 'N', q = new THREE.BoxGeometry(h ? b - a : .05, .035, h ? .05 : b - a), r = new THREE.Mesh(q, rm); own.push(q); const c = (a + b) / 2, d = .17; r.position.set(h ? c : s === 'W' ? 10 - d : -10 + d, 2.8, h ? (s === 'S' ? 7 - d : -7 + d) : c); rail.add(r); } }
    const it = { f, group, ceil, lamps: [], rooms: meta.rooms, segs: meta.segs, lms, mean: meta.mean, rt, made, cur, curMat: cm, curMesh: mesh, rail, real: true };
    // 部屋ごとに「立ち位置から見える所」だけを描く（tools/vis.cjs で調べた一覧。32三角形ごとに1ビット）
    const idxA = PT.map((q, k) => k).filter(k => !later(PT[k].n)), idxB = PT.map((q, k) => k).filter(k => later(PT[k].n)), gA = ghosts(idxA); gA.add(mesh, rail); const readyA = late(compile([gA], cam, false, () => !dead));
    const [g, vis] = await Promise.all([shape.then(b => gltf.parseAsync(b, '')), visP, lit, readyA]); stop(); group.add(mesh, rail);
    { let t = 0; for (const o of g.scene.children.slice()) { if (performance.now() - t > 5) { await next(); stop(); t = performance.now(); } build({ scene: o }).forEach(place); } await next(); stop(); }   // 1コマに詰め込まず、少しずつ組み立てる
    let c0 = 0; const off = PT.map(q => { const o = c0; c0 += q.c; return o; }), stride = Math.ceil(c0 / 8), cut = new Map(); it.parts = parts; let at = null, gone2 = false;
    const has = (room) => vis && vis.byteLength >= (room + 1) * stride;
    const cutPart = (room, k) => {   // null＝この部屋からは見えない
      const l = cut.get(room) || cut.set(room, []).get(room); if (l[k] !== undefined) return l[k];
      const bits = new Uint8Array(vis, room * stride, stride), g = full[k], src = g.index.array, keep = []; for (let c = 0; c < PT[k].c; c++) { const b = off[k] + c; if (bits[b >> 3] >> (b & 7) & 1) keep.push(c); } if (!keep.length) return l[k] = null;
      const idx = new src.constructor(keep.reduce((a, c) => a + Math.min(96, src.length - c * 96), 0)), box = new THREE.Box3(), p = g.attributes.position; let o = 0; for (const c of keep) { const s = src.subarray(c * 96, c * 96 + 96); idx.set(s, o); o += s.length; }
      { const D = p.isInterleavedBufferAttribute ? p.data.array : p.array, st = p.isInterleavedBufferAttribute ? p.data.stride : 3, of = p.offset || 0, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], u = (x) => p.normalized ? THREE.MathUtils.denormalize(x, D) : x; for (let i = 0; i < idx.length; i++) for (let q = idx[i] * st + of, k = 0; k < 3; k++) { const x = D[q + k]; if (x < a[k]) a[k] = x; if (x > b[k]) b[k] = x; } box.min.set(...a.map(u)); box.max.set(...b.map(u)); }
      const n = new THREE.BufferGeometry(); for (const a in g.attributes) n.setAttribute(a, g.attributes[a]); n.setIndex(new THREE.BufferAttribute(idx, 1)); n.boundingBox = box; n.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return l[k] = n;
    };
    const showPart = (k) => { const m = parts[k], c = at == null || !has(at) ? full[k] : cutPart(at, k); m.geometry = c || full[k]; m.visible = !!c; };
    it.show = (room) => { at = room; parts.forEach((m, k) => showPart(k)); };
    it.precut = async (ok, ks = Object.keys(parts)) => { let t = performance.now(); for (let i = 0; i < it.rooms.length; i++) if (has(i)) for (const k of ks) { if (!ok()) return; cutPart(i, +k); if (performance.now() - t > 4) { await next(); t = performance.now(); } } };   // 全部屋ぶんを、画面を止めないように少しずつ切り出しておく
    // 映り込みを撮るときの描き方（画面用とは別の部品）。階を出してから裏で用意する
    it.cube = () => late(compile([it.group, scene], cam, true, () => !gone2));
    // 残りの光。全部そろってから一度に入れ替える
    it.lights = async (ok, gate) => { const l = await Promise.all(KEYS.filter(k => k === 'lamps' || !lms[k]).map(k => grab(k + '.webp').then(bitmap).then(t => [k, t]))); await gate; for (const [k, t] of l) { if (ok()) { await next(); renderer.initTexture(t); } if (!ok()) { t.image.close?.(); t.dispose(); continue; } const o = lms[k]; lms[k] = t; if (o) { if (mixU[k].value === o) mixU[k].value = t; o.image.close?.(); o.dispose(); } } };
    // 小物。描き方を用意してから、1コマに1つずつ足す
    it.rest = async (ok) => { const g = await gltf.parseAsync(await restP, ''); if (!ok()) return; const gB = ghosts(idxB); await late(compile([gB], cam, false, ok).then(() => ok() && compile([gB], cam, true, ok))); if (!ok()) return; const l = []; for (const o of g.scene.children.slice()) { l.push(...build({ scene: o })); await next(); if (!ok()) return; }
      for (const e of l) { full[e.k] = e.n.geometry; await it.precut(ok, [e.k]); if (!ok()) return; place(e); showPart(e.k); await next(); if (!ok()) return; } };
    // 模様の画像を読む。広い面に使うものを先に、小物はそのあと。前の階と同じ画像は、すぐ使える
    it.stream = async (ok, swapped) => { const seen = (w) => texes.has(w.name + '_n'), big = (w) => !w.name.startsWith('mdl_'), go = (l) => ok() && Promise.all(l.map(w => w.start().then(() => ok() && swapped(), () => {}))); await go(waits.filter(w => big(w) || seen(w))); await go(waits.filter(w => !w.m.userData.tex)); };
    // 先に1回ずつ用意しておく（見回した瞬間に止まらないように）
    ceil.visible = false; it.dispose = () => { gone2 = true; cut.forEach(l => l.forEach(g => g?.dispose())); for (const m of made) { live.delete(m); (m.userData.tex || []).forEach(freeTex); m.dispose(); } own.forEach(x => x.dispose()); Object.values(lms).forEach(t => { t.image.close?.(); t.dispose(); }); rt.dispose(); if (shared.lm.value === rt.texture) shared.lm.value = null; };
    return it;
  }
  const curtainIn = { value: new THREE.Color() }, curtainOut = { value: new THREE.Color() }, curtainSheen = { value: 0 }, cloths = {}, cloth = (k) => cloths[k] ||= fabric(k);   // 生地は、選ばれた時に1回だけ描く

  // ── 光の強さを決めて混ぜる ──
  // L = { el, az(建物から見た太陽の向き・+x が0), sunC, sunI, skyC, skyI, lamp }
  function light(it, L, C) {
    const T = TYPES[C.type], c = C.type === 'none' ? 0 : 1 - C.open, through = (t) => 1 - c + c * t, day = Math.max(0, L.sunI);
    const hi = THREE.MathUtils.smoothstep(L.el, .2, .52), east = THREE.MathUtils.smoothstep(-Math.cos(L.az), -.25, .45), k = day * Math.PI / 3, bounce = (1 - c) + c * (T.direct * .8 + T.diffuse * .35);
    // 建物の窓に日が当たる向きか（北からの日差しは無いので、南・東・西で割り振る）
    const w = { sky: tmp(L.skyC, L.skyI * (through(T.diffuse))), sun_day: tmp(L.sunC, k * hi * bounce), sun_dusk: tmp(L.sunC, k * (1 - hi) * (1 - east) * bounce), sun_dawn: tmp(L.sunC, k * (1 - hi) * east * bounce), lamps: tmp(new THREE.Color(1, 1.08, 1.3), L.lamp) };
    for (const q of KEYS) { mixU[q].value = it.lms[q] || null; mixU['w_' + q].value.copy(w[q]).multiplyScalar(LAYERS[q]); }
    if (!it.mean) { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d', { willReadFrequently: true }); it.mean = {}; for (const q of KEYS) { x.clearRect(0, 0, 32, 32); x.drawImage(it.lms[q].image, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const l = .21 * d[i] * d[i] + .72 * d[i + 1] * d[i + 1] + .07 * d[i + 2] * d[i + 2]; if (l > 1) { s += l / 65025; n++; } } it.mean[q] = n ? s / n : 0; } }
    it.energy = .004 + .05 * L.skyI * through(T.diffuse) + KEYS.reduce((a, q) => a + it.mean[q] * LAYERS[q] * (.21 * w[q].r + .72 * w[q].g + .07 * w[q].b), 0);   // 部屋全体の明るさの見積もり（時刻を動かしている間の明るさ合わせに使う）
    const old = renderer.getRenderTarget(), am = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(it.rt); renderer.render(mixScene, mixCam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = am; renderer.shadowMap.needsUpdate = nu;
    shared.lm.value = it.rt.texture;
    for (const m of it.made) if (m.userData.glow) m.emissiveIntensity = m.userData.glow * (.02 + L.lamp * .6);
    it.cur.shape(C.type === 'none' ? 1 : C.open); it.curMesh.visible = it.rail.visible = C.type !== 'none'; it.curMesh.castShadow = T.shadow; it.curMat.color.set(COLORS[C.color][1]); if (C.type !== 'none') it.curMat.map = cloth(C.type); it.curMat.roughness = T.rough; curtainSheen.value = T.sheen; it.curMat.depthWrite = true;
    curtainOut.value.copy(L.skyC).multiplyScalar(L.skyI * .55 * T.glow).add(tmp(L.sunC, day * .22 * T.glow)); curtainIn.value.copy(L.skyC).multiplyScalar(L.skyI * .13 * through(T.diffuse)).add(tmp(new THREE.Color(1, .8, .58), L.lamp * .2)); it.rail.userData.m.color.set(0xe9e4dc).multiply(curtainIn.value);
    return 1 - c * (1 - (T.shadow ? 1 : T.direct));   // 日差しそのものの残り。影を落とす布は、影のほうで遮る
  }
  const tmp = (c, k) => c.clone().multiplyScalar(k);

  // ── 部屋の映り込みと明るさ合わせ（部屋に入ったとき・光が変わったときに1回だけ撮る） ──
  const pm = new THREE.PMREMGenerator(renderer); let cap = null; const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 900, crt), px = new Uint16Array(64 * 64 * 4);
  function capture(pos, box) {
    begin(pos); for (let i = 0; i < 6; i++) face(i); return finish(pos, box);
  }
  cap = pm.fromCubemap(crt.texture); env = cap.texture;   // 最初から仮の映り込みを入れておく（あとから足すと、描き方の部品が全部作り直しになる）
  function begin(pos) { cc.position.copy(pos); cc.updateMatrixWorld(); if (cc.coordinateSystem !== renderer.coordinateSystem) { cc.coordinateSystem = renderer.coordinateSystem; cc.updateCoordinateSystem(); } cc.updateMatrixWorld(true); }
  function face(i) { const ex = renderer.toneMapping, old = renderer.getRenderTarget(); renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(crt, i); renderer.render(scene, cc.children[i]); renderer.setRenderTarget(old); renderer.toneMapping = ex; }
  function dim(k) { for (const m of live) if (m.envMapIntensity > 0) m.envMapIntensity = k; }   // 映り込みの明るさだけを、先に合わせる
  const FACES = [0, 1, 4, 5, 3], SX = 64 * 64 * 4;
  const logSum = (px, o) => { for (let j = 0; j < px.length; j += 28) { const l = .21 * THREE.DataUtils.fromHalfFloat(px[j]) + .72 * THREE.DataUtils.fromHalfFloat(px[j + 1]) + .07 * THREE.DataUtils.fromHalfFloat(px[j + 2]); if (Number.isFinite(l)) { o.s += Math.log(Math.min(l, 4) + .004); o.n++; } } };
  async function measure() { const o = { s: 0, n: 0 }, pxs = FACES.map(() => new Uint16Array(SX)); try { await Promise.all(FACES.map((f, k) => renderer.readRenderTargetPixelsAsync(crt, 96, 96, 64, 64, pxs[k], f))); } catch { return null; } pxs.forEach(p => logSum(p, o)); return o.n ? Math.exp(o.s / o.n) : null; }
  function finish(pos, box, later) {
    cap = pm.fromCubemap(crt.texture, cap); env = cap.texture; dim(1);
    for (const m of live) { m.envMap = env; } shared.boxOn.value = box ? 1 : 0; if (box) { shared.boxA.value.copy(box.min); shared.boxB.value.copy(box.max); shared.eye.value.copy(pos); }
    if (later === 'only') return; if (later) return measure();
    let s = 0, n = 0; for (const i of [0, 1, 4, 5, 3]) { try { renderer.readRenderTargetPixels(crt, 96, 96, 64, 64, px, i); } catch { return null; } for (let j = 0; j < px.length; j += 28) { const l = .21 * THREE.DataUtils.fromHalfFloat(px[j]) + .72 * THREE.DataUtils.fromHalfFloat(px[j + 1]) + .07 * THREE.DataUtils.fromHalfFloat(px[j + 2]); if (Number.isFinite(l)) { s += Math.log(Math.min(l, 4) + .004); n++; } } }
    return n ? Math.exp(s / n) : null;
  }
  setTimeout(() => cloth('sheer'));   // 最初に使う生地は、データを待つ間に描いておく
  return { load, light, capture, begin, face, finish, measure, dim, cloth: (k) => renderer.initTexture(cloth(k)) };
}
