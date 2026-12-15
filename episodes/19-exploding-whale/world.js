// ================= 19 The Exploding Whale: a beach near Florence, Oregon, 1970, and a park today =================
// Replaces the engine's example world (see tools/patch_engine.py). The sea is y 0 for z < -14; the sand top is y 0.06 for z > -14.
// BEACH at x 0: the dead sperm whale lies along x at (0, 0.06, -4), head toward +x, about 14 m long. Dynamite crates sit by it
//   (S.crates 0..1 pops them in). The highway truck is at (-18, 0, 1). A rope line at z 22 holds the crowd on a dune, with the
//   plunger box at (1.2, 0, 20.6) (S.plunge 0..1 pushes it). A car park at x 40..64, z 34..46 holds the brand new car at (52, 0, 40)
//   (S.crush 0..1 flattens it).
// After the blast (S.boomF = frames since the blast, or -1) 24 blubber chunks fly on arcs to the beach, the crowd and the dunes;
//   the big one is placed by the story (S.big = [x, y, z]) so the camera can follow it to the car. S.scorch 0..1 blackens the whale.
// PARK at x 400: today's park with a big wooden sign, lawn, paths, trees and benches.
const DECK = 0, SAND = 0.06;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1970);

// ---------- the sea ----------
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*.12 + vec2(t*.05, -t*.08);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .2 + .45*n);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.3,.3) + vec2(t*.12, -t*.2)));
      c = mix(c, glint, streak*.6);
      float surf = smoothstep(-22., -14.5, vW.z) * (.6 + .4*sin(vW.x*.3 + t*1.5));
      c = mix(c, vec3(.96,.98,1.), surf*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), waterMat); w.rotation.x = -Math.PI / 2; w.position.y = 0; w.userData.nd = waterNd; w.receiveShadow = false; scene.add(w); }

// ---------- textures ----------
const sandTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#e2cf9e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${150 + r() * 60},${120 + r() * 50},70,${r() * 0.22})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.strokeStyle = 'rgba(160,130,80,.25)'; g.lineWidth = 2; for (let y = 10; y < 256; y += 22) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.07 + y) * 4); g.stroke(); } return c; };
const skinTex = () => { const [c, g] = cv2(512, 256), r = P.rng(8); g.fillStyle = '#6e7a8a'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(40,50,60,.35)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const y = r() * 256, x = r() * 512; g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(x + k * 14, y + Math.sin(k + i) * 5); g.stroke(); }
  g.fillStyle = 'rgba(220,225,230,.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 256, 6 + r() * 10, 3 + r() * 4, r() * 3, 0, 7); g.fill(); } return c; };
const crateTex = () => { const [c, g] = cv2(256, 160); g.fillStyle = '#b8462a'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#6a2414'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 152);
  g.fillStyle = '#f6eedc'; g.font = FONT(44, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DYNAMITE', 128, 82); return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 300) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < Hh; y += 30) g.fillRect(0, y, W, 3); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(16, 16, W - 32, Hh - 32); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i], '900'); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 6); }); return c; };
const doorTex = () => { const [c, g] = cv2(256, 128); g.fillStyle = '#e8862a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1e2a3a'; g.font = FONT(22, '900'); g.textAlign = 'center';
  g.fillText('OREGON STATE', 128, 46); g.fillText('HIGHWAY DIV.', 128, 80); return c; };
const asphaltTex = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#5a5a5e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${70 + r() * 60},${70 + r() * 60},${70 + r() * 60},.4)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.fillStyle = '#f4f2ec'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 5, 120); return c; };

// ---------- materials ----------
const MM = {
  sand: texM(sandTex(), 60, 30), wet: toon({ color: '#b8a274' }), dune: toon({ color: '#e8d6a8' }), grass: toon({ color: '#8aa45a' }), grass2: toon({ color: '#6e8a48' }),
  whale: toon({ color: '#5f6b7c' }), whaleD: toon({ color: '#56606e' }), belly: toon({ color: '#9aa4b0' }), eye: toon({ color: '#1e2228' }), scorch: new THREE.MeshBasicMaterial({ color: '#1e1c1a', transparent: true, opacity: 0 }),
  crate: toon({ map: clampTex(crateTex()) }), wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), rope: toon({ color: '#d8c8a0' }),
  truck: toon({ color: '#e8862a' }), truckD: toon({ color: '#2a2a30' }), door: toon({ map: clampTex(doorTex()) }), glass: toon({ color: '#9ab8c8' }), tyre: toon({ color: '#1e1e22' }), chrome: toon({ color: '#d8dce0' }),
  car: toon({ color: '#7ac8a8' }), car2: toon({ color: '#c8b04a' }), car3: toon({ color: '#8a3a3a' }), asphalt: texM(asphaltTex(), 4, 2),
  blubber: toon({ color: '#d4a6a2' }), blubSkin: toon({ color: '#6e7a8a' }), plunger: toon({ color: '#c8282b' }), metal: toon({ color: '#9aa0a8' }), wire: toon({ color: '#2a2a2e' }),
  pine: toon({ color: '#2e5a34' }), pine2: toon({ color: '#3a6a3a' }), trunk: toon({ color: '#6a4a32' }), hill: toon({ color: '#4e7a4a' }), hillD: toon({ color: '#426a42' }), rock: toon({ color: '#6a6660' }),
  parkSign: toon({ map: clampTex(signTex(['EXPLODING WHALE', 'MEMORIAL PARK'], [86, 86], '#7a5232', '#f6e8c0')) }), path: toon({ color: '#cfc3a8' }), bench: toon({ color: '#7a5232' }), leaf: toon({ color: '#5a9a48' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const pine = (x, z, h = 8) => { const g = grp(x, 0, z); put(cyl(0.2, 0.3, h * 0.4, 7), MM.trunk, 0, h * 0.2, 0, g);
  for (let k = 0; k < 3; k++) put(new THREE.ConeGeometry(h * (0.26 - k * 0.06), h * 0.42, 9), k % 2 ? MM.pine : MM.pine2, 0, h * (0.36 + k * 0.2), 0, g); return g; };

// ---------- ground, dunes and backdrop ----------
put(tbox(3000, 2, 400, 3), MM.sand, 0, SAND - 1, 186);
flat(3000, 7, MM.wet, 0, SAND + 0.003, -10.5);
for (let i = 0; i < 26; i++) { const x = -120 + i * 12 + rW() * 6, r = 6 + rW() * 5; ball(r, MM.dune, x, -r * 0.55, 27 + rW() * 8, 1.4, 0.5, 1); }
for (let i = 0; i < 40; i++) { const x = -160 + i * 9 + rW() * 6; ball(1.2 + rW(), MM.grass2, x, 0.9, 31 + rW() * 8, 1.6, 0.6, 1); }
for (let i = 0; i < 24; i++) { const x = -200 + i * 22 + rW() * 10, r = 40 + rW() * 30; ball(r, i % 2 ? MM.hill : MM.hillD, x, -r * 0.4, 110 + rW() * 40, 1.4, 0.7, 1); }
for (let i = 0; i < 40; i++) pine(-120 + i * 7 + rW() * 5, 58 + rW() * 20, 9 + rW() * 6);
for (const [x, z, r] of [[-60, -30, 6], [-52, -24, 3], [70, -28, 5]]) ball(r, MM.rock, x, 0.5, z, 1.3, 0.8, 1);

// ================= BEACH (x 0) =================
// the whale: a blocky sperm-whale head, a tapering body and flukes, lying belly-down
const whaleG = grp(0, SAND - 0.25, -4);
{ ball(1, MM.whale, 3.9, 1.9, 0, 3.1, 2.2, 1.95, whaleG); ball(1, MM.whale, -1.2, 1.3, 0, 6.6, 1.45, 1.85, whaleG);
  const tail = put(new THREE.ConeGeometry(1.2, 4.6, 16), MM.whale, -8.0, 1.0, 0, whaleG); tail.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const f = ball(1, MM.whaleD, -10.6, 0.75, s * 1.15, 1.5, 0.16, 0.75, whaleG); f.rotation.y = s * 0.6; }
  for (const s of [-1, 1]) { const fl = ball(1, MM.whaleD, 2.0, 0.6, s * 1.9, 1.0, 0.2, 0.5, whaleG); fl.rotation.y = s * 0.5; }
  put(tbox(4.6, 0.3, 1.6, 1), MM.belly, 4.0, 0.35, 0, whaleG); for (const s of [-1, 1]) { const m = put(tbox(4.4, 0.08, 0.06, 1), MM.eye, 4.6, 0.75, s * 1.6, whaleG); m.rotation.y = s * 0.12; }
  for (const s of [-1, 1]) { const e = put(tbox(0.5, 0.08, 0.06, 1), MM.eye, 5.6, 1.4, s * 1.82, whaleG); e.rotation.y = s * 0.3; }
  const sc = put(new THREE.SphereGeometry(1, 20, 12), MM.scorch, 0.6, 1.6, 0, whaleG, { cast: false }); sc.scale.set(3.2, 1.62, 1.9); }
// twenty crates of dynamite stacked beside it
const crates = [];
for (let i = 0; i < 20; i++) { const c = put(tbox(0.7, 0.45, 0.45, 1), MM.crate, 3.0 + (i % 5) * 0.74, SAND + 0.23 + Math.floor(i / 10) * 0.46, 0.4 + (Math.floor(i / 5) % 2) * 0.5); c.rotation.y = (rW() - 0.5) * 0.2; crates.push([c, c.position.y]); }
// the highway truck
{ const t = grp(-18, SAND, 1, 0.6); put(tbox(2.6, 1.6, 2.4, 1), MM.truck, 2.2, 1.6, 0, t); put(tbox(1.9, 1.0, 2.2, 1), MM.glass, 2.3, 2.6, 0, t); put(tbox(2.0, 0.2, 2.5, 1), MM.truck, 2.3, 3.15, 0, t);
  put(tbox(4.6, 1.4, 2.6, 1), MM.truck, -1.6, 1.7, 0, t); put(tbox(4.4, 0.4, 2.4, 1), MM.truckD, -1.6, 0.9, 0, t); plane(1.4, 0.7, MM.door, 2.3, 1.6, 1.22, 0, t);
  put(tbox(0.2, 0.6, 2.4, 1), MM.chrome, 3.55, 1.1, 0, t);
  for (const x of [2.4, -1.0, -2.6]) for (const s of [-1, 1]) { const w = put(cyl(0.55, 0.55, 0.4, 14), MM.tyre, x, 0.55, s * 1.15, t); w.rotation.x = Math.PI / 2; } }
// the rope line, the plunger and the wire to the whale
for (let x = -14; x <= 14; x += 2) put(cyl(0.05, 0.06, 1.1, 6), MM.wood, x, SAND + 0.55, 22);
{ const r = put(cyl(0.025, 0.025, 28, 4), MM.rope, 0, SAND + 0.95, 22, world, { cast: false }); r.rotation.z = Math.PI / 2; }
const plungeG = grp(1.2, SAND, 20.6); let plungeH;
{ put(tbox(0.5, 0.42, 0.4, 1), MM.plunger, 0, 0.21, 0, plungeG); plungeH = grp(0, 0, 0, 0, plungeG); put(cyl(0.025, 0.025, 0.5, 6), MM.metal, 0, 0.62, 0, plungeH); put(tbox(0.5, 0.06, 0.06, 1), MM.metal, 0, 0.88, 0, plungeH);
  const w = put(cyl(0.02, 0.02, 24, 4), MM.wire, 0.6, SAND + 0.03, 8.4, world, { cast: false }); w.rotation.x = Math.PI / 2; }
// the car park, with the brand new car
flat(30, 14, MM.asphalt, 52, SAND + 0.01, 40);
const carG = grp(52, SAND, 40); let cabin, front, back;
const makeCar = (g, mat) => { const b = grp(0, 0, 0, 0, g); put(tbox(5.0, 0.7, 1.9, 1), mat, 0, 0.75, 0, b); put(tbox(0.12, 0.3, 1.8, 1), MM.chrome, 2.52, 0.6, 0, b); put(tbox(0.12, 0.3, 1.8, 1), MM.chrome, -2.52, 0.6, 0, b);
  const c = grp(-0.2, 1.1, 0, 0, b); put(tbox(2.4, 0.7, 1.7, 1), mat, 0, 0.35, 0, c); put(tbox(2.2, 0.5, 1.74, 1), MM.glass, 0, 0.3, 0, c);
  for (const x of [1.6, -1.6]) for (const s of [-1, 1]) { const w = put(cyl(0.36, 0.36, 0.25, 12), MM.tyre, x, 0.38, s * 0.92, b); w.rotation.x = Math.PI / 2; } return [b, c]; };
{ const [, c] = makeCar(carG, MM.car); cabin = c; }
for (const [x, mat] of [[45, MM.car2], [59, MM.car3]]) makeCar(grp(x, SAND, 40), mat);
// blubber chunks: lumpy, pink inside with grey skin on one side
const chunks = []; const lump = (r) => { const geo = new THREE.SphereGeometry(r, 16, 12), p = geo.attributes.position, ph = rW() * 6;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.18 * Math.sin(x / r * 3 + ph) * Math.cos(z / r * 2.4 + ph) + 0.1 * Math.sin(y / r * 4); p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  geo.computeVertexNormals(); return geo; };
const LAND = [];
for (let i = 0; i < 24; i++) { const crowd = i < 10, a = rW();
  const tgt = crowd ? [-12 + rW() * 24, SAND + 0.2, 17 + rW() * 12] : [-30 + rW() * 60, SAND + 0.2, -10 + rW() * 34];
  const T = crowd ? 28 + rW() * 46 : 20 + rW() * 50, H = crowd ? 18 + rW() * 16 : 6 + rW() * 20, r = 0.25 + rW() * 0.45;
  const g = grp(0, -50, 0); put(lump(r), MM.blubber, 0, 0, 0, g); const sk = put(lump(r * 0.9), MM.blubSkin, 0, r * 0.35, 0, g); sk.scale.set(1.02, 0.5, 1.02);
  chunks.push({ g, s: [-2 + a * 6, 2.4, -4 + (rW() - 0.5) * 2], tgt, T, H, spin: (rW() - 0.5) * 0.4 }); }
const big = grp(0, -50, 0); { put(lump(1.2), MM.blubber, 0, 0, 0, big); const sk = put(lump(1.15), MM.blubSkin, 0, 0.4, 0, big); sk.scale.set(1.02, 0.5, 1.02); }

// ================= PARK (x 400) =================
const PX = 400;
{ flat(70, 46, MM.grass, PX, SAND + 0.01, 8); flat(4, 46, MM.path, PX + 6, SAND + 0.02, 8); flat(40, 3, MM.path, PX, SAND + 0.021, 6);
  const s = grp(PX, SAND, 0); for (const x of [-2.9, 2.9]) put(tbox(0.34, 3.0, 0.34, 1), MM.woodD, x, 1.5, 0, s); plane(6.0, 1.8, MM.parkSign, 0, 2.0, 0.2, 0, s); put(tbox(6.4, 0.26, 0.5, 1), MM.woodD, 0, 3.02, 0, s);
  for (const [x, z] of [[PX - 10, -4], [PX + 13, -2], [PX - 16, 10], [PX + 18, 14], [PX - 6, -10], [PX + 4, -12]]) { const g = grp(x, SAND, z); put(cyl(0.25, 0.35, 3, 7), MM.trunk, 0, 1.5, 0, g); for (let k = 0; k < 3; k++) ball(1.6 + rW() * 0.6, MM.leaf, (rW() - 0.5) * 1.5, 3.6 + rW(), (rW() - 0.5) * 1.5, 1, 0.9, 1, g); }
  for (const x of [PX - 6, PX + 10]) { const b = grp(x, SAND, 4); put(tbox(2, 0.12, 0.6, 1), MM.bench, 0, 0.5, 0, b); put(tbox(2, 0.5, 0.1, 1), MM.bench, 0, 0.85, -0.28, b); for (const d of [-0.8, 0.8]) put(tbox(0.1, 0.5, 0.5, 1), MM.woodD, d, 0.25, 0, b); }
  for (let i = 0; i < 8; i++) pine(PX - 30 + i * 9, -20 - rW() * 6, 8 + rW() * 4); }

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 900 + r() * 300; m.position.set(150 + Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  waterU.t.value = f / 30;
  const cr = S.crates ?? 0; crates.forEach(([c, y], i) => { const k = Math.max(0, Math.min(1, cr * 1.6 - i * 0.03)); c.visible = k > 0.01 && (S.boomF ?? -1) < 0; c.scale.setScalar(Math.max(0.01, k)); c.position.y = y; });
  plungeH.position.y = -0.3 * (S.plunge ?? 0);
  MM.scorch.opacity = 0.8 * (S.scorch ?? 0);
  const bf = S.boomF ?? -1;
  chunks.forEach((c, i) => { if (bf < 0) { c.g.position.y = -50; return; } const u = Math.min(1, bf / c.T);
    c.g.position.set(c.s[0] + (c.tgt[0] - c.s[0]) * u, c.s[1] + (c.tgt[1] - c.s[1]) * u + 4 * c.H * u * (1 - u), c.s[2] + (c.tgt[2] - c.s[2]) * u);
    c.g.rotation.set(Math.min(bf, c.T) * c.spin, Math.min(bf, c.T) * c.spin * 0.7, 0); });
  if (S.big) { big.position.set(S.big[0], S.big[1], S.big[2]); big.rotation.set(f * 0.08, f * 0.05, 0); } else big.position.y = -50;
  const k = S.crush ?? 0; cabin.scale.y = 1 - 0.6 * k; cabin.position.y = 1.1 - 0.25 * k; carG.children[0].rotation.z = 0; carG.children[0].scale.y = 1 - 0.25 * k;
}
