// ================= 07 Cher Ami: the Argonne ravine (Oct 1918), the US battery, the sky, the pigeon loft, the museum =================
// Replaces the engine's example world (see tools/patch_engine.py). Floor level DECK = 0.
// RAVINE at the origin: foxholes, shell-torn trees, Germans on the ridges (cards). BATTERY at x 60 (three field guns firing towards -x).
// FIELDS between x 5 and 120 for the flight (patchwork, trenches, craters, a river, a road with a "25 MILES" milestone at x ~92).
// LOFT at x 124 (a mobile pigeon loft with a landing board facing +z). MUSEUM at x -60 (a display case and plaque, facing +z).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(66);


// ---------- textures ----------
const planks = (col = '#7a5a3a') => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(40,25,10,.45)'; g.fillRect(0, i * 32, 256, 3); for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(40,25,10,${.08 + r() * .1})`; g.fillRect(r() * 256, i * 32 + 6 + r() * 20, 40 + r() * 80, 2); } } return c; };
const wicker = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#c8a060'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32 + y / 16) % 2 ? '#a87c40' : '#d8b478'; g.fillRect(x, y, 30, 14); } g.strokeStyle = '#7a5428'; g.lineWidth = 3; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; };
const sand = () => { const [c, g] = cv2(256, 128), r = P.rng(9); g.fillStyle = '#b8a272'; g.fillRect(0, 0, 256, 128);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32, y = j * 32; g.fillStyle = r() < .5 ? '#c4ae7c' : '#a8925f'; g.beginPath(); g.ellipse(x + 30, y + 16, 30, 14, 0, 0, 7); g.fill(); g.strokeStyle = '#6a5a3a'; g.lineWidth = 3; g.stroke(); } return c; };
const marble = () => { const [c, g] = cv2(256, 256), r = P.rng(11); g.fillStyle = '#ece6da'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,140,130,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) { g.beginPath(); let x = r() * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (r() - .5) * 40; y += 20; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(90,80,70,.5)'; g.strokeRect(0, 0, 256, 256); return c; };
const wallpaper = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#5a2e2e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6a3838'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256); return c; };
const fields = () => { const [c, g] = cv2(1024, 1024), r = P.rng(21); const cols = ['#7a9a4a', '#a8a24a', '#8aa856', '#6a8a3e', '#b89a5a', '#94a050', '#c8b26a'];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = '#4a5a2a'; g.lineWidth = 6; g.strokeRect(i * 128, j * 128, 128, 128);
    g.strokeStyle = 'rgba(60,70,30,.25)'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(i * 128, j * 128 + k * 22); g.lineTo(i * 128 + 128, j * 128 + k * 22); g.stroke(); } }
  for (let k = 0; k < 18; k++) { g.fillStyle = '#4c7a36'; g.beginPath(); g.arc(r() * 1024, r() * 1024, 10 + r() * 16, 0, 7); g.fill(); } return c; };
const signTex = (lines, sizes, bg = '#6a4a2a', fg = '#f4ead0', W = 1024, Hh = 512) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(24, 24, W - 48, Hh - 48); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length); }); return c; };

// ---------- materials ----------
const MM = {
  planks: texM(planks(), 1, 1), plankD: texM(planks('#4a3a2a'), 1, 1), wicker: texM(wicker(), 1, 1), sand: texM(sand(), 2, 1), marble: texM(marble(), 4, 4), wallp: texM(wallpaper(), 6, 3),
  fields: toon({ map: P.tex(fields(), 6, 6) }),
  argonne: toon({ map: clampTex(signTex(['ARGONNE FOREST', 'OCTOBER 1918'], [120, 100])) }),
  mile: toon({ map: clampTex(signTex(['25 MILES', 'TO THE LOFT →'], [150, 90], '#f2ecdc', '#2a2622')) }),
  loftSign: toon({ map: clampTex(signTex(['PIGEON LOFT No. 11'], [96], '#f2ecdc', '#2a3a2a', 1024, 220)) }),
  tag: toon({ map: clampTex(signTex(['CHER AMI'], [150], '#2a2a2a', '#f4f4ee', 1024, 300)) }),
  museum: toon({ map: clampTex(signTex(['HEROES OF THE GREAT WAR'], [86], '#2a2a3a', '#e8d8a8', 1024, 200)) }),
  mud: toon({ color: '#6a5440' }), mudD: toon({ color: '#4a3a2a' }), hole: toon({ color: '#2a221c' }), moss: toon({ color: '#5e6e3a' }), hillF: toon({ color: '#6a7a42' }),
  trunk: toon({ color: '#5a4a3a' }), leaf: toon({ color: '#5c8a3c' }), leaf2: toon({ color: '#6c9a42' }), leaf3: toon({ color: '#4c7a36' }), trunkD: toon({ color: '#3e3228' }), leafO: toon({ color: '#c8782a' }), leafY: toon({ color: '#c8a040' }), leafB: toon({ color: '#8a5a2a' }), leafG: toon({ color: '#6a7a3a' }),
  iron: toon({ color: '#4a4e44' }), gun: toon({ color: '#5e6248' }), gunD: toon({ color: '#3a3e30' }), wheel: toon({ color: '#5a4a32' }), wire: toon({ color: '#3a3632' }),
  loft: toon({ color: '#3e5a3a' }), trim: toon({ color: '#efe8d4' }), roof: toon({ color: '#5a3a2e' }), black: toon({ color: '#1e1c20' }), gold: toon({ color: '#c8a24a' }),
  water: toon({ color: '#5a8ab0' }), road: toon({ color: '#b8a27a' }), trench: toon({ color: '#3e3226' }), crater: toon({ color: '#5a4836' }),
  wall: toon({ color: '#d8ccb4' }), wood: toon({ color: '#6a4a30' }), velvet: toon({ color: '#7a2a2a' }), glassF: toon({ color: '#8a8a7a' }),
  red: toon({ color: '#b8282b' }), white: toon({ color: '#f4f2ec' }), blue: toon({ color: '#2a4aa8' }), flagUS: toon({ color: '#b8282b' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const roofX = (x0, x1, zc, depth, y, h, mat = MM.slate) => { const sh = new THREE.Shape(); sh.moveTo(-depth / 2, 0); sh.lineTo(depth / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); const m = put(geo, mat, x0, y, zc); m.rotation.y = Math.PI / 2; return m; };
const tree = (x, z, h = 6, s = 1, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); g.scale.setScalar(s); put(cyl(0.18, 0.28, h * 0.6, 7), MM.trunk, 0, h * 0.3, 0, g);
  for (const [cx, cy, cz, r] of [[0, h * 0.75, 0, 1.9], [1.1, h * 0.62, 0.3, 1.3], [-1.0, h * 0.66, -0.4, 1.4], [0.2, h * 0.92, 0.5, 1.2]]) { const c = put(new THREE.SphereGeometry(r, 10, 8), [MM.leaf, MM.leaf2, MM.leaf3][Math.floor(rW() * 3)], cx, cy, cz, g); c.scale.y = 0.8; } return g; };
/** merge simple parts into one vertex-coloured geometry: parts = [geometry, colour, position, rotation(euler xyz), scale] */
const mergeParts = (parts) => { const pos = [], nor = [], col = [];
  for (const [geo, c, p, r, s] of parts) { const g = geo.toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
    const A = g.attributes.position.array, Nn = g.attributes.normal.array, cc = new THREE.Color(c); for (let i = 0; i < A.length; i++) { pos.push(A[i]); nor.push(Nn[i]); } for (let i = 0; i < A.length / 3; i++) col.push(cc.r, cc.g, cc.b); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out; };
const sandbags = (x, z, len, rows = 3, ry = 0) => { const g = grp(x, 0, z, ry); put(tbox(len, 0.3 * rows, 0.45, 1), MM.sand, 0, 0.15 * rows, 0, g); return g; };
const deadTree = (x, z, h, broken, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); const lean = (rW() - 0.5) * 0.2; g.rotation.z = lean;
  put(cyl(0.1, 0.22, h, 7), broken ? MM.trunkD : MM.trunk, 0, h / 2, 0, g);
  if (broken) { const t = put(new THREE.ConeGeometry(0.12, 0.6, 5), MM.trunkD, 0.04, h + 0.2, 0, g); t.rotation.z = 0.3; }
  else { for (let i = 0; i < 3; i++) { const b = put(cyl(0.03, 0.06, 1.4, 5), MM.trunk, 0, h * (0.55 + i * 0.13), 0, g); b.rotation.z = (i % 2 ? 1 : -1) * (0.7 + rW() * 0.4); b.rotation.y = rW() * 3; b.position.x = Math.sin(b.rotation.z) * -0.6; }
    for (let i = 0; i < 4; i++) { const c = put(new THREE.SphereGeometry(0.5 + rW() * 0.5, 8, 6), [MM.leafO, MM.leafY, MM.leafB, MM.leafG][Math.floor(rW() * 4)], (rW() - 0.5) * 1.6, h * (0.75 + rW() * 0.3), (rW() - 0.5) * 1.6, g); c.scale.y = 0.7; } }
  return g; };
const flagPole = (x, z, mat3, parent = world) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.035, 0.035, 4.0, 6), MM.wood, 0, 2.0, 0, g);
  mat3.forEach((m, i) => { const f = put(new THREE.PlaneGeometry(0.38, 0.75), m, 0.2 + i * 0.38, 3.5, 0, g, { cast: false }); f.material.side = THREE.DoubleSide; f.userData.flag = true; }); return g; };

// ---------- ground and distant backdrop ----------
const ground = flat(3000, 3000, MM.fields, 0, -0.03, 0);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 900 + rW() * 200, r = 160 + rW() * 140; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.4; }

// ================= the ravine (origin) =================
{ const mudG = flat(36, 30, M.dirt, 0, -0.02, -2); }
for (let i = 0; i < 26; i++) { const m = put(new THREE.CircleGeometry(0.4 + rW() * 1.2, 12), rW() < 0.5 ? MM.mud : MM.mudD, -12 + rW() * 24, -0.01, -14 + rW() * 18, world, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.y = 0.6; }
// the ravine sides and the back ridge (where the Germans are)
for (const [x, y, z, r, sx, sz] of [[-10, -4.2, -3, 8, 1.0, 1.6], [10.5, -4.2, -4, 8, 1.0, 1.6], [0, -5.5, -17, 10, 2.2, 0.8], [-16, -5, 6, 9, 1, 1.2], [16, -5, 5, 9, 1, 1.2]]) {
  const m = put(new THREE.SphereGeometry(r, 24, 14), MM.moss, x, y, z); m.scale.set(sx, 0.75, sz); }
for (const [x, z] of [[-1.7, 0.9], [1.6, 1.3], [0.3, -1.9], [-2.9, -1.4], [3.0, -0.9], [-1.0, -3.6], [2.0, -3.9]]) {
  const r = put(new THREE.TorusGeometry(0.62, 0.2, 6, 14), MM.mud, x, 0.02, z); r.rotation.x = -Math.PI / 2; r.scale.z = 0.6;
  const h = put(new THREE.CircleGeometry(0.55, 14), MM.hole, x, 0.01, z, world, { cast: false }); h.rotation.x = -Math.PI / 2; }
sandbags(-0.6, -0.9, 1.4, 2, 0.2); sandbags(2.3, 0.1, 1.2, 2, -0.5); sandbags(-2.6, 0.3, 1.0, 2, 0.6);
// shell-torn trees on the slopes and behind
for (let i = 0; i < 46; i++) { const side = rW() < 0.5 ? -1 : 1, x = side * (3.5 + rW() * 12), z = -16 + rW() * 20; if (Math.abs(x) < 4 && z > -6) continue; deadTree(x, z, 3 + rW() * 4, rW() < 0.4); }
for (const [x, z, h, b] of [[-4.2, 1.6, 4.5, false], [4.6, 2.2, 5, false], [-3.4, -2.6, 3.2, true], [3.8, -2.4, 2.6, true], [-0.8, -6.5, 4, false], [1.6, -7.5, 3.6, true]]) deadTree(x, z, h, b);
// barbed wire along the ridge
{ for (let i = 0; i < 9; i++) { const x = -8 + i * 2, z = -9.5 + Math.sin(i) * 0.3; const y = 1.6; put(cyl(0.03, 0.03, 1.0, 4), MM.wire, x, y + 0.5, z);
    if (i < 8) for (const dy of [0.35, 0.7]) { const s = put(cyl(0.008, 0.008, 2.05, 3), MM.wire, x + 1, y + dy, z, world, { cast: false }); s.rotation.z = Math.PI / 2; } } }
// the ARGONNE sign
{ const g = grp(-1.3, 0, 2.3, 0.12); put(cyl(0.05, 0.05, 1.6, 6), MM.wood, -0.55, 0.8, 0, g); put(cyl(0.05, 0.05, 1.6, 6), MM.wood, 0.55, 0.8, 0, g); put(tbox(1.36, 0.6, 0.05, 1), MM.plankD, 0, 1.32, -0.03, g); plane(1.3, 0.54, MM.argonne, 0, 1.32, 0.0, 0, g); }
// the pigeon basket, its lid on a hinge, and the chalked name tag
const BASKET = [0.55, 0.6];
const basketLid = (() => { const g = grp(BASKET[0], 0, BASKET[1], -0.25); put(tbox(0.5, 0.34, 0.36, 1), MM.wicker, 0, 0.17, 0, g); put(tbox(0.44, 0.03, 0.3, 1), MM.hole, 0, 0.34, 0, g);
  plane(0.3, 0.09, MM.tag, 0, 0.2, 0.185, 0, g);
  const h = grp(0, 0.34, -0.18, 0, g); put(tbox(0.52, 0.04, 0.38, 1), MM.wicker, 0, 0.02, 0.18, h); return h; })();
// the field telephone box on a sandbag
{ const g = grp(-0.9, 0.3, -0.75, 0.2); put(tbox(0.3, 0.22, 0.18, 1), MM.plankD, 0, 0.11, 0, g); }

// ================= the American battery (x 60) =================
const BATT = 60, guns = [];
{ flat(16, 12, M.dirt, BATT, -0.015, 0);
  for (let i = 0; i < 3; i++) { const gx = BATT - 3 + i * 3, g = grp(gx, 0, -0.5 + i * 0.3, 0);
    for (const s of [-1, 1]) { const w = put(new THREE.TorusGeometry(0.42, 0.06, 6, 18), MM.wheel, 0.2, 0.45, s * 0.55, g); for (let k = 0; k < 6; k++) { const sp = put(tbox(0.04, 0.8, 0.04, 1), MM.wheel, 0.2, 0.45, s * 0.55, g, { cast: false }); sp.rotation.z = k / 6 * Math.PI; } }
    put(cyl(0.05, 0.05, 1.2, 6), MM.gunD, 0.2, 0.45, 0, g).rotation.x = Math.PI / 2;
    put(tbox(0.08, 0.7, 1.0, 1), MM.gun, 0.05, 0.75, 0, g);                                     // shield
    const trail = put(tbox(1.8, 0.12, 0.14, 1), MM.gunD, 1.1, 0.25, 0, g); trail.rotation.z = 0.22;
    const cradle = grp(0.2, 0.68, 0, 0, g); cradle.rotation.z = -0.28;                          // elevation, barrel points -x and up
    const barrel = grp(0, 0, 0, 0, cradle); put(cyl(0.07, 0.085, 1.9, 10), MM.gun, -0.75, 0, 0, barrel).rotation.z = Math.PI / 2; put(tbox(0.7, 0.16, 0.18, 1), MM.gunD, 0.15, -0.05, 0, barrel);
    guns.push(barrel); }
  sandbags(BATT - 4.6, 0, 3.0, 3, Math.PI / 2); sandbags(BATT, -2.4, 9, 2, 0);
  for (let i = 0; i < 5; i++) put(tbox(0.6, 0.3, 0.35, 1), MM.planks, BATT + 3.2 + (i % 2) * 0.1, 0.15 + Math.floor(i / 2) * 0.3, -1.4 + (i % 3) * 0.05);
  for (let i = 0; i < 8; i++) deadTree(BATT - 8 + i * 2.6, -7 - rW() * 4, 5 + rW() * 3, false); }

// ================= the flight: fields, trenches, craters, river, road, milestone =================
for (let i = 0; i < 30; i++) { const m = put(new THREE.CircleGeometry(0.6 + rW() * 1.6, 12), MM.crater, 6 + rW() * 40, -0.012, -12 + rW() * 24, world, { cast: false }); m.rotation.x = -Math.PI / 2; }
for (let k = 0; k < 2; k++) { let x = 14 + k * 9; for (let i = 0; i < 9; i++) { const z = -14 + i * 3.2, dx = (i % 2 ? 0.9 : -0.9); const t = put(tbox(0.5, 0.04, 3.4, 1), MM.trench, x + dx, -0.005, z, world, { cast: false }); t.rotation.y = (i % 2 ? 0.5 : -0.5); } }
{ const r = flat(3.0, 400, MM.water, 70, -0.01, 0); r.rotation.z = 0.25; }
{ const r = flat(1.6, 120, MM.road, 92, -0.008, 2.0); r.rotation.z = Math.PI / 2; }
{ const g = grp(92, 0, 0.6, 0); put(cyl(0.06, 0.06, 2.2, 6), MM.wood, 0, 1.1, -0.12, g); put(tbox(1.5, 0.66, 0.05, 1), MM.plankD, 0, 1.9, -0.03, g); plane(1.44, 0.6, MM.mile, 0, 1.9, 0.0, 0, g); }
for (let i = 0; i < 40; i++) { const x = 30 + rW() * 90, z = -40 + rW() * 50; if (z > -8) continue; tree(x, z, 5 + rW() * 3, 1.0); }

// ================= the loft (x 124) =================
const LOFT = 124;
{ const g = grp(LOFT, 0, -2.2, 0); flat(14, 10, M.dirt, LOFT, -0.014, 0);
  put(tbox(4.4, 2.2, 2.2, 1), MM.loft, 0, 1.6, 0, g); roofX(LOFT - 2.4, LOFT + 2.4, -2.2, 2.6, 2.7, 0.8, MM.roof);
  for (const s of [-1, 1]) for (const x of [-1.4, 1.4]) { const w = put(new THREE.TorusGeometry(0.36, 0.06, 6, 16), MM.black, x, 0.36, s * 1.05, g); }
  for (let i = 0; i < 5; i++) { put(tbox(0.42, 0.34, 0.04, 1), MM.black, -1.6 + i * 0.8, 2.15, 1.11, g); }
  put(tbox(4.2, 0.06, 0.4, 1), MM.trim, 0, 1.94, 1.3, g);                                      // the landing board
  put(tbox(4.4, 0.08, 0.04, 1), MM.trim, 0, 2.42, 1.11, g); put(tbox(4.4, 0.08, 0.04, 1), MM.trim, 0, 0.52, 1.11, g);
  plane(2.4, 0.5, MM.loftSign, 0, 1.2, 1.115, 0, g);
  put(tbox(0.7, 0.7, 0.7, 1), MM.planks, 1.2, 0.35, 2.3, g);                                    // the crate the medal is given on
}
flagPole(LOFT - 3.2, -1.0, [MM.blue, MM.white, MM.red]); flagPole(LOFT + 3.2, -1.0, [MM.flagUS, MM.white, MM.flagUS]);
for (let i = 0; i < 8; i++) tree(LOFT - 12 + i * 3.4, -9 - rW() * 4, 6 + rW() * 3, 1.0);

// ================= the museum (x -60) =================
const MUS = -60;
{ const g = grp(MUS, 0, 0, 0); const fl = flat(12, 10, MM.marble, MUS, 0.0, 0);
  put(tbox(12, 5, 0.3, 2), MM.wallp, 0, 2.5, -3.2, g); for (const s of [-1, 1]) put(tbox(0.3, 5, 10, 2), MM.wallp, s * 6, 2.5, 1.8, g);
  put(tbox(12, 0.3, 0.32, 1), MM.wood, 0, 0.15, -3.0, g); put(tbox(12, 0.25, 0.32, 1), MM.wood, 0, 4.0, -3.0, g);
  plane(3.0, 0.6, MM.museum, 0, 3.4, -3.03, 0, g);
  // the display case: plinth, velvet top, a glass case frame
  put(tbox(0.9, 1.0, 0.8, 1), MM.wood, 0, 0.5, 0, g); put(tbox(0.8, 0.04, 0.7, 1), MM.velvet, 0, 1.02, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(tbox(0.03, 0.9, 0.03, 1), MM.glassF, sx * 0.4, 1.49, sz * 0.35, g);
  for (const sz of [-1, 1]) put(tbox(0.83, 0.03, 0.03, 1), MM.glassF, 0, 1.94, sz * 0.35, g); for (const sx of [-1, 1]) put(tbox(0.03, 0.03, 0.73, 1), MM.glassF, sx * 0.4, 1.94, 0, g);
  put(tbox(0.12, 0.3, 0.1, 1), MM.wood, 0.0, 1.17, -0.05, g);                                   // the perch
  for (const x of [-3.6, 3.6]) { put(tbox(1.4, 1.0, 0.06, 1), MM.gold, x, 2.4, -3.04, g); put(tbox(1.24, 0.84, 0.06, 1), MM.leafB, x, 2.4, -3.0, g); }
  for (const x of [-2, 2]) { put(cyl(0.03, 0.03, 0.9, 6), MM.gold, x, 0.45, 2.4, g); } put(cyl(0.025, 0.025, 4, 6), MM.velvet, 0, 0.8, 2.4, g).rotation.z = Math.PI / 2;
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  basketLid.rotation.x = -(S.lid ?? 0) * 1.9;
  guns.forEach((b, i) => { b.position.x = (S.recoil?.[i] ?? 0) * 0.45; });
  world.traverse((o) => { if (o.userData.flag) o.rotation.y = 0.18 * Math.sin(f * 0.15 + o.position.x * 3); });
}
