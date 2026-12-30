// 窓の外：遠くの街と空。1回の描画命令で約1,900棟を出す。
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
export function createTown({ after, rng, sky, land, base, renderer, dirty }) {
  const r = rng(2024), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), L = [];
  for (let gx = -13; gx <= 13; gx++) for (let gz = -13; gz <= 13; gz++) {   // 街区ごとに建てる
    const cx = gx * 44, cz = gz * 44, d = Math.hypot(cx, cz); if (d < 95 || d > 600) continue; const core = Math.exp(-(((cx - 210) / 150) ** 2) - ((cz - 230) / 160) ** 2) + .8 * Math.exp(-(((cx + 330) / 120) ** 2) - ((cz + 120) / 150) ** 2), n = d > 420 ? 2 : 3;
    for (let i = 0; i < n * n; i++) { if (r() < .1) continue; const s = 38 / n, tall = Math.pow(r(), 3.2), h = 4 + r() * 6.5 + tall * (9 + 92 * core * Math.min(1, d / 260)); L.push([cx + ((i % n) - (n - 1) / 2) * s, cz + ((i / n | 0) - (n - 1) / 2) * s, s * (.62 + r() * .28), h, s * (.62 + r() * .28), r(), 0]); const e = L[L.length - 1]; if (h > 9) L.push([e[0] + (r() - .5) * e[2] * .4, e[1] + (r() - .5) * e[4] * .4, e[2] * (.25 + r() * .25), 1.4 + r() * 1.4, e[4] * (.25 + r() * .25), e[5], h]); }
  }
  const u = { uNight: { value: 0 }, uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uOn: { value: 0 } }, mat = new THREE.MeshStandardMaterial({ roughness: .85 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; varying vec3 vBN; varying float vS; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vB = position * sc; vB.y += sc.y * .5; vBN = normal; vH = sc.y; vS = fract(instanceMatrix[3].x * .137 + instanceMatrix[3].z * .211);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; varying vec3 vBN; varying float vS; uniform float uNight, uOn; uniform sampler2D uF0, uF1, uF2; varying float vH; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        // 外壁の写真を、建物ごとに3種類から選んで貼る（1階ぶん＝約3.1m）。煉瓦の色は弱め、建物ごとの色を重ねる
        float side = step(abs(vBN.y), .5) * step(3., vH); vec2 q = vec2(abs(vBN.x) > .5 ? vB.z : vB.x, vB.y); float kind = fract(vS * 7.31), litW = 0., win = 0.; vec3 fc = vec3(.5);
        vec2 a = q / vec2(21., 24.8) , b = q / 18.6; vec2 ax = dFdx(a), ay = dFdy(a), bx = dFdx(b), by = dFdy(b), cell, g;
        if (kind < .3) { fc = side > .5 ? textureGrad(uF0, vec2(a.x, -a.y), vec2(ax.x, -ax.y), vec2(ay.x, -ay.y)).rgb : vec3(.5); cell = vec2(a.x * 14., a.y * 8.); g = fract(cell); win = step(.07, g.x) * step(g.x, .95) * step(.12, g.y) * step(g.y, .9); } else { vec2 k = vec2(b.x, -b.y), kx = vec2(bx.x, -bx.y), ky = vec2(by.x, -by.y); if (side > .5) { if (kind < .68) fc = textureGrad(uF1, k, kx, ky).rgb; else fc = textureGrad(uF2, k, kx, ky).rgb; } cell = vec2(b.x * 6. - .5, b.y * 6. + .5); g = fract(cell); win = step(.16, g.x) * step(g.x, .84) * step(.16, g.y) * step(g.y, .84); }
        float lu = dot(fc, vec3(.3, .6, .1)); fc = mix(vec3(lu), fc, .4); vec2 fw = fwidth(cell); float soft = clamp(1.3 - max(fw.x, fw.y) * 1.6, 0., 1.); win = mix(.5, win, soft) * side;
        float spot = h2(floor(vB.xz * .8)) * .12, stain = h2(floor(vec2(q.x * 1.7, 0.))) * .06;
        vec3 roof = mix(vec3(.24, .245, .25), vec3(.33, .32, .3), fract(vS * 3.7)) * (.85 + spot * 2.); vec3 wall = mix(diffuseColor.rgb * .8, mix(fc * 1.7 * diffuseColor.rgb, fc * .9, win), uOn) * (.96 - stain);
        diffuseColor.rgb = abs(vBN.y) > .5 ? roof : side > .5 ? wall : vec3(.42) * diffuseColor.rgb; litW = mix(.3, step(.7, h2(floor(cell) + vS * 91.)) * (.5 + .5 * h2(floor(cell) + 7.)), soft);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(1., .72, .42), vec3(.85, .92, 1.), step(.75, vS)) * win * litW * uNight * .3 * mix(.75, (.35 + .8 * g.y) * (1. - .8 * step(abs(g.x - .5), .025)), soft);');
  };
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, L.length);
  L.forEach(([x, z, w, h, d, k, y], i) => { m4.compose(new THREE.Vector3(x, y + h / 2, z), q.setFromAxisAngle(up, 0), new THREE.Vector3(w, h, d)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, k < .55 ? col.setHSL(.09, .1 + k * .1, .62 + k * .3) : k < .8 ? col.setHSL(.6, .06, .5 + k * .2) : col.setHSL(.05, .25, .45)); });
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false;
  const g = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0x6d6f6c, roughness: 1 }), park = new THREE.MeshStandardMaterial({ color: 0x55713f, roughness: 1 }), flat = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; g.add(o); return o; };
  gm.onBeforeCompile = (s) => {   // 44mごとの道路と、街区の中の舗装・植え込み
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; float h3(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }').replace('#include <color_fragment>', `#include <color_fragment>
      vec2 e = abs(fract(vG / 44.) - .5) * 44.; float d = min(22. - e.x, 22. - e.y), fw = max(fwidth(vG.x), fwidth(vG.y)), road = 1. - smoothstep(2.9 - fw, 2.9 + fw, d), line = (1. - smoothstep(.09, .09 + fw, d)) * step(.5, fract((e.x < e.y ? vG.x : vG.y) / 6.)) * clamp(1. - fw * 2., 0., 1.), walk = 1. - smoothstep(4.4, 4.4 + fw, d), k = h3(floor(vG / 7.));
      diffuseColor.rgb = mix(mix(k < .22 ? vec3(.09, .14, .06) : vec3(.2, .2, .19) * (.8 + k * .5), vec3(.32, .31, .29), walk), mix(vec3(.075), vec3(.6), line), road);`);
  };
  Promise.resolve(after).then(() => { const kt = new KTX2Loader().setTranscoderPath(base + '../vendor/addons/libs/basis/').setWorkerLimit(1).detectSupport(renderer); Promise.all(['006', '018A', '020A'].map(n => kt.loadAsync(`${base}tex/town_${n}.ktx2`))).then(l => { l.forEach((t, i) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; u['uF' + i].value = t; }); u.uOn.value = 1; dirty?.(); kt.dispose(); }); });
  flat(new THREE.CircleGeometry(640, 48), gm, -.03); flat(new THREE.CircleGeometry(62, 48), park, -.015); g.add(mesh);
  for (const o of land.children) if (o.geometry?.type === 'CircleGeometry' || (o.isInstancedMesh && o.material === land.userData.cityMat)) o.visible = false;
  land.add(g);
  const crown = land.children.find(o => o.isInstancedMesh && o.geometry.type === 'IcosahedronGeometry');   // 木を丸い葉のかたまりに
  if (crown) {
    const k = rng(5), P = [], N = [], C = [], v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < 9; i++) { const e = new THREE.IcosahedronGeometry(.62 + k() * .5, 1), a = i * 2.4, y = -.9 + i * .24; c.set(Math.cos(a) * (1.15 - i * .09), y, Math.sin(a) * (1.15 - i * .09)); const p = e.attributes.position; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); const s = 1 + .13 * Math.sin(v.x * 11 + i) * Math.sin(v.y * 13) * Math.sin(v.z * 12 + i * 2); v.multiplyScalar(s); const n = v.clone().normalize(); v.add(c); P.push(v.x, v.y, v.z); n.lerp(v.clone().normalize(), .4).normalize(); N.push(n.x, n.y, n.z); const q = .45 + .55 * THREE.MathUtils.clamp((v.y + 1.5) / 2.8, 0, 1); C.push(q, q, q * .9); } e.dispose(); }
    const b = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) b.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    crown.geometry.dispose(); crown.geometry = b; crown.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); crown.count = Math.min(crown.count, 70);
  }
  // 空：今ある色の移り変わりに、雲の写真の明るさを重ねる
  const su = sky.material.uniforms; su.clouds = { value: null }; su.cloudOn = { value: 0 }; su.expo = { value: 1 };
  sky.material.fragmentShader = sky.material.fragmentShader.replace('varying vec3 d;', 'uniform sampler2D clouds; uniform float cloudOn; uniform float expo; varying vec3 d;').replace('gl_FragColor = vec4(c,1.0);', 'if (cloudOn > .5 && n.y > 0.) { vec2 q = vec2(atan(n.z, n.x) * .1591549 + .5, 1. - asin(clamp(n.y, 0., 1.)) * .6366198); vec3 k = textureGrad(clouds, vec2(q.x, 1. - q.y), vec2(.0005, 0.), vec2(0., .001)).rgb; float cl = smoothstep(.02, .32, min(k.r, k.g) / max(k.b, .01) - .52) * smoothstep(0., .06, n.y); float lum = max(max(c.r, c.g), c.b); c = mix(c, mix(vec3(lum), c, .35) * (1.02 + .25 * k.r), cl * .85); } gl_FragColor = vec4(c * expo,1.0);');
  sky.material.needsUpdate = true; new THREE.TextureLoader().load(base + 'sky.webp', (t) => { t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; su.clouds.value = t; su.cloudOn.value = 1; });
  return { set(night) { u.uNight.value = night; }, count: L.length };
}
