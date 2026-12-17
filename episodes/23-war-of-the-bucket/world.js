// ================= 23 The War of the Bucket: a brick vault in Modena's tower, the border country, a hilltop rocca, the field at Zappolino, Bologna's gate, and Piazza Grande =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors are at y 0 everywhere.
// TOWER at x 0: the vaulted room high in the Ghirlandina, a pointed brick rib each side, a slit window, and the hook the bucket hangs from.
// FIELD at x 300: the plain between the two cities - farmland, a road, a walled town on each horizon.
// ROCCA at x 600: Monteveglio - a crag with a small walled fortress and one tower, reached by a switchback track.
// ZAPPO at x 900: the battlefield - stubble fields, a low ridge, poplars and the Apennines behind.
// BOLOGNA at x 1200: the city wall and its gate, tall brick towers behind it, and the public well out on the road.
// PIAZZA at x 1500: Modena's Piazza Grande today - brick paving, the cathedral flank and the campanile with its spire.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1325);
let flags = [], smokes = [];

// the engine writes water colours every frame, so give it somewhere to write even with no water in shot
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a5a74') }, shal: { value: new THREE.Color('#58929f') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.15 + r() * 0.25; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const brickTex = (base, mortar, seed, bw = 64, bh = 26) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = mortar; g.fillRect(0, 0, 256, 256);
  for (let y = 0, row = 0; y < 256; y += bh, row++) for (let x = (row % 2) * -bw / 2; x < 256; x += bw) {
    const k = 0.84 + r() * 0.3; g.fillStyle = `rgb(${Math.min(255, 184 * k) | 0},${Math.min(255, 96 * k) | 0},${Math.min(255, 72 * k) | 0})`;
    g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
  g.globalAlpha = 0.18; g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.globalAlpha = 1; return c; };
const stoneTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0, row = 0; y < 256; y += 42, row++) for (let x = (row % 2) * -40; x < 256; x += 80) {
    g.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.12})`; g.fillRect(x, y, 78, 2); g.fillRect(x, y, 2, 40);
    g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.07})`; g.fillRect(x + 3, y + 3, 72, 34); } return c; };
const stubbleTex = () => { const [c, g] = cv2(256, 256), r = P.rng(31); g.fillStyle = '#bca668'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = ['#9a8448', '#d8c488', '#8a7a40'][i % 3]; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 4); g.stroke(); } return c; };
const pavingTex = () => { const [c, g] = cv2(256, 256), r = P.rng(44); g.fillStyle = '#8a6a52'; g.fillRect(0, 0, 256, 256);
  for (let y = 0, row = 0; y < 256; y += 20, row++) for (let x = (row % 2) * -14; x < 256; x += 28) {
    const k = 0.86 + r() * 0.28; g.fillStyle = `rgb(${166 * k | 0},${118 * k | 0},${92 * k | 0})`; g.fillRect(x + 1, y + 1, 26, 18); } return c; };
const marbleTex = () => { const [c, g] = cv2(256, 256), r = P.rng(52); g.fillStyle = '#e4ddc8'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 52) { g.fillStyle = 'rgba(140,130,110,.45)'; g.fillRect(0, y, 256, 2); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(150,140,120,.3)'; g.lineWidth = 1; const x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 - r() * 60, y + 14 - r() * 28); g.stroke(); } return c; };
const tileTex = () => { const [c, g] = cv2(256, 256), r = P.rng(63); g.fillStyle = '#9a4a32'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 22) { g.fillStyle = `rgba(0,0,0,${0.16 + r() * 0.1})`; g.fillRect(x, 0, 4, 256);
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.07})`; g.fillRect(x + 6, 0, 10, 256); } return c; };

// ---------- materials ----------
const MM = {
  grass: texM(noiseTex('#8a9a56', ['#6a7a3a', '#a8b870'], 2), 40, 40), stubble: texM(stubbleTex(), 30, 30),
  dirt: texM(noiseTex('#a8946e', ['#86744e', '#c4b48e'], 9), 14, 14), paving: texM(pavingTex(), 16, 16),
  brick: texM(brickTex('#b8604a', '#d8c8a8', 3), 5, 5), brickD: texM(brickTex('#8a4634', '#b8a888', 5), 5, 5),
  brickW: texM(brickTex('#c8705a', '#e0d2b4', 7), 3, 3), stone: texM(stoneTex('#b0a890', 11), 5, 5),
  stoneD: texM(stoneTex('#8a8270', 13), 5, 5), marble: texM(marbleTex(), 4, 8), tile: texM(tileTex(), 6, 3),
  wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), oak: toon({ color: '#a8824e' }),
  steel: toon({ color: '#aab2bc' }), steelD: toon({ color: '#78808c' }), iron: toon({ color: '#3a3a42' }), brass: toon({ color: '#c8a24a' }),
  mod: toon({ color: '#e8c050' }), modB: toon({ color: '#2a4a8a' }), bol: toon({ color: '#c8282b' }), bolW: toon({ color: '#f4f2ec' }),
  dark: toon({ color: '#2a2630' }), glassD: toon({ color: '#1e1a22' }), rope: toon({ color: '#a8824e' }),
  tree: toon({ color: '#4a6a3a' }), treeD: toon({ color: '#3a5a2e' }), trunk: toon({ color: '#5a4430' }),
  rock: toon({ color: '#9a9080' }), rockD: toon({ color: '#6e6658' }), snow: toon({ color: '#eef2f6' }), haze: toon({ color: '#8a96a8' }),
  water: toon({ color: '#4a7a8a' }), hay: toon({ color: '#c8a84a' }), cloth: toon({ color: '#d8ccb0' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat) => put(tbox(x1 - x0, 2, 220, 3), mat, (x0 + x1) / 2, -1.001, 30);
/** crenellations along a wall top */
const merlons = (g, x0, x1, y, z, w = 0.42, mat = MM.brick) => { for (let x = x0; x <= x1; x += w * 2.1) put(tbox(w, 0.52, 0.5, 1), mat, x, y + 0.26, z, g); };
/** a square brick tower with a crenellated top */
const tower = (g, x, z, w, h, mat = MM.brick) => { put(tbox(w, h, w, 2), mat, x, h / 2, z, g);
  put(tbox(w + 0.3, 0.22, w + 0.3, 1), MM.brickD, x, h + 0.11, z, g);
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) merlons(g, x - w / 2 + 0.22 + (dx ? 0 : 0), x + w / 2 - 0.22, h + 0.22, z + dz * (w / 2 + 0.1), 0.3, MM.brickD);
  return g; };
/** a banner on a staff, hung from a wall; worldState waves it */
const banner = (g, x, y, z, col, s = 1) => { const b = grp(x, y, z, 0, g);
  put(cyl(0.05, 0.05, 2.0 * s, 6), MM.woodD, 0, 0, 0, b); const cl = put(tbox(0.9 * s, 1.5 * s, 0.05, 1), col, 0.47 * s, -0.5 * s, 0, b);
  put(tbox(0.95 * s, 0.2 * s, 0.06, 1), MM.brass, 0.47 * s, 0.18 * s, 0, b); flags.push({ g: b, cl, ph: rW() * 6.28 }); return b; };
/** a cypress or poplar */
const poplar = (x, z, h = 7, parent = world) => { put(cyl(0.12, 0.2, h * 0.3, 6), MM.trunk, x, h * 0.15, z, parent);
  const c = put(new THREE.ConeGeometry(h * 0.16, h * 0.9, 9), MM.tree, x, h * 0.55, z, parent); return c; };
const leafy = (x, z, s = 1, parent = world) => { put(cyl(0.16 * s, 0.24 * s, 1.6 * s, 7), MM.trunk, x, 0.8 * s, z, parent);
  ball(1.2 * s, MM.tree, x, 2.3 * s, z, 1, 0.82, 1, parent); ball(0.8 * s, MM.treeD, x + 0.8 * s, 1.9 * s, z + 0.3 * s, 1, 0.8, 1, parent); };
/** a little walled town on the horizon */
const townlet = (x, z, w, col) => { const g = grp(x, 0, z);
  put(tbox(w, 2.2, 3, 2), MM.brickD, 0, 1.1, 0, g); merlons(g, -w / 2 + 0.3, w / 2 - 0.3, 2.2, 1.5, 0.34, MM.brickD);
  for (let i = 0; i < 5; i++) { const bx = -w / 2 + 1.5 + i * (w - 3) / 4, h = 2.6 + rW() * 1.8;
    put(tbox(1.5, h, 1.6, 2), MM.brick, bx, h / 2, -1.2, g);
    const r = put(new THREE.ConeGeometry(1.3, 0.7, 4), MM.tile, bx, h + 0.35, -1.2, g); r.rotation.y = Math.PI / 4; }
  tower(g, w * 0.3, -1.4, 1.1, 6.4); put(tbox(0.9, 0.9, 1.4, 1), MM.dark, 0, 0.45, 1.5, g);
  banner(g, w * 0.3 + 0.6, 7.2, -1.4, col, 0.8); return g; };

// ================= TOWER (x 0) =================
{ flat(7, 7, MM.marble, 0, 0.01, -1);
  plane(7, 7, MM.brickW, 0, 3.5, -4.4); for (const s of [-1, 1]) plane(7, 7, MM.brickW, s * 3.5, 3.5, -1, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  plane(7, 7, MM.brickW, 0, 3.5, 2.4, Math.PI);
  // two pointed brick ribs springing from the side walls
  for (const zz of [-3.6, 1.6]) { const g = grp(0, 0, zz);
    const N = 13, apex = 4.55, spring = 2.9, half = 3.3;
    for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N;
      const px = (u) => (1 - u) * -half + u * 0 + (u > 0.5 ? (u - 0.5) * 2 * half : 0) * 0;
      const X0 = -half + 2 * half * u0, X1 = -half + 2 * half * u1;
      const Y = (X) => spring + (apex - spring) * Math.pow(Math.cos(Math.abs(X) / half * Math.PI / 2), 0.7);
      const y0 = Y(X0), y1 = Y(X1), mx = (X0 + X1) / 2, my = (y0 + y1) / 2;
      const len = Math.hypot(X1 - X0, y1 - y0), b = put(tbox(len + 0.06, 0.34, 0.46, 1), MM.brickD, mx, my, 0, g);
      b.rotation.z = Math.atan2(y1 - y0, X1 - X0); }
    for (const s of [-1, 1]) put(tbox(0.56, spring, 0.56, 2), MM.brickD, s * half, spring / 2, 0, g); }
  plane(7, 6, MM.brickW, 0, 4.6, -1, 0).rotation.x = Math.PI / 2;
  // a slit window in the back wall, and a shaft of light on the floor
  { const g = grp(0, 0, -4.36); put(tbox(0.5, 1.9, 0.2, 1), MM.glassD, 0, 2.5, 0, g);
    put(tbox(1.0, 2.5, 0.16, 1), MM.stone, 0, 2.5, 0.06, g); put(tbox(0.42, 1.8, 0.22, 1), MM.cloth, 0, 2.5, -0.02, g); }
  // the iron hook and ring the trophy hangs from, up in the vault
  put(cyl(0.05, 0.05, 0.5, 6), MM.iron, 0, 4.3, -1); put(new THREE.TorusGeometry(0.16, 0.035, 6, 14), MM.iron, 0, 4.0, -1);
  put(tbox(1.6, 0.1, 0.9, 1), MM.wood, 2.1, 0.86, -3.2); for (const d of [-0.6, 0.6]) put(tbox(0.12, 0.86, 0.12, 1), MM.woodD, 2.1 + d, 0.43, -3.2);
  put(tbox(0.9, 0.5, 0.6, 1), MM.iron, 2.1, 1.16, -3.2);
}

// ================= FIELD (x 300) =================
const FX0 = 300;
land(240, 400, MM.grass);
{ flat(140, 26, MM.dirt, FX0, 0.02, 6);
  for (let i = 0; i < 9; i++) { const x = FX0 - 24 + i * 6; put(tbox(0.18, 1.1, 0.18, 1), MM.woodD, x, 0.55, 17);
    put(tbox(6, 0.1, 0.1, 1), MM.woodD, x + 3, 0.78, 17); put(tbox(6, 0.1, 0.1, 1), MM.woodD, x + 3, 0.44, 17); }
  for (let i = 0; i < 7; i++) { const c = put(new THREE.ConeGeometry(1.3, 2.4, 8), MM.hay, FX0 - 18 + i * 7, 1.2, 24 + (i % 2) * 5); }
  townlet(FX0 - 11, -26, 10, MM.mod); townlet(FX0 + 12, -29, 10, MM.bol);
  for (const [x, z, h] of [[FX0 - 12, -14, 7], [FX0 - 9.4, -15, 6], [FX0 + 15, -12, 7.5], [FX0 + 17.6, -13, 6.2]]) poplar(x, z, h);
  leafy(FX0 + 7, 12, 1.3); leafy(FX0 - 14, 15, 1.1);
  for (let i = 0; i < 4; i++) { const s = ball(1.6 + rW(), MM.haze, FX0 - 40 + i * 26, 0.4, -70, 1, 0.5, 1); }
  for (let i = 0; i < 5; i++) { const s = ball(1.3 + rW() * 1.2, MM.cloth, FX0 + 24 + rW() * 10, 2 + rW() * 3, -30 + rW() * 8, 1, 0.9, 1);
    s.userData.ndSkip = true; s.material = new THREE.MeshBasicMaterial({ color: '#6e6a66', transparent: true, opacity: 0.0, fog: false }); smokes.push(s); }
}

// ================= ROCCA (x 600) =================
const RX = 600;
land(540, 700, MM.grass);
{ // the crag
  for (let i = 0; i < 5; i++) { const r = 7 - i * 0.9, y = i * 1.6;
    const c = put(cyl(r * 0.82, r, 1.8, 7), MM.rock, RX + (i % 2) * 0.3, y + 0.9, -8 + i * 0.4); }
  put(cyl(2.6, 3.4, 1.4, 7), MM.rockD, RX, 8.5, -6.4);
  // the little walled rocca on top
  { const g = grp(RX, 9.0, -6.4); put(tbox(7.6, 2.0, 5.4, 2), MM.stoneD, 0, 1.0, 0, g);
    merlons(g, -3.5, 3.5, 2.0, 2.6, 0.34, MM.stoneD); merlons(g, -3.5, 3.5, 2.0, -2.6, 0.34, MM.stoneD);
    put(tbox(1.2, 1.6, 0.4, 1), MM.dark, 0, 0.8, 2.72, g);
    put(tbox(2.4, 5.2, 2.4, 2), MM.stone, 2.0, 2.6, -0.6, g); put(tbox(2.7, 0.2, 2.7, 1), MM.stoneD, 2.0, 5.3, -0.6, g);
    merlons(g, 0.9, 3.1, 5.4, 0.55, 0.3, MM.stoneD); merlons(g, 0.9, 3.1, 5.4, -1.75, 0.3, MM.stoneD);
    put(tbox(0.5, 0.8, 0.3, 1), MM.dark, 2.0, 4.2, 0.62, g);
    banner(g, 2.0, 7.4, -0.6, MM.mod, 1.0); }
  for (const [x, z] of [[RX - 9, 2], [RX + 9.5, 1], [RX - 12, 7]]) leafy(x, z, 1.2);
  for (const [x, z, h] of [[RX + 12, -2, 8], [RX + 14.2, -3, 6.6]]) poplar(x, z, h);
}

// ================= ZAPPO (x 900) =================
const ZX = 900;
land(840, 1000, MM.stubble);
{ put(tbox(90, 2.4, 22, 3), MM.stubble, ZX, 0.2, -26);           // the low ridge
  put(tbox(90, 1.2, 14, 3), MM.stubble, ZX + 6, 0.1, -14);
  for (let i = 0; i < 8; i++) poplar(ZX - 30 + i * 9, -16 - (i % 3) * 3, 6 + rW() * 3);
  for (let i = 0; i < 5; i++) { const c = put(new THREE.ConeGeometry(9 + rW() * 5, 11 + rW() * 7, 7), MM.haze, ZX - 44 + i * 24, 4, -118 - rW() * 24);
    c.userData.ndSkip = true; }
  for (let i = 0; i < 3; i++) put(new THREE.ConeGeometry(2.2, 2.0, 6), MM.snow, ZX - 32 + i * 26, 13.4, -120);
  for (let i = 0; i < 6; i++) { const c = put(new THREE.ConeGeometry(1.2, 2.2, 8), MM.hay, ZX - 20 + i * 8, 1.1, 14 + (i % 2) * 4); }
  for (let i = 0; i < 4; i++) put(tbox(0.14, 0.9, 0.14, 1), MM.woodD, ZX - 10 + i * 7, 0.45, 20);
}

// ================= BOLOGNA (x 1200) =================
const BX = 1200;
land(1140, 1300, MM.dirt);
{ flat(120, 18, MM.dirt, BX, 0.02, 8);
  // the city wall, running across, with the gate
  const WH = 5.6;
  for (const [x0, x1] of [[-30, -2.4], [2.4, 30]]) { const w = x1 - x0; put(tbox(w, WH, 2.4, 2), MM.brickD, BX + (x0 + x1) / 2, WH / 2, -3, world);
    merlons(world, BX + x0 + 0.4, BX + x1 - 0.4, WH, -1.86, 0.4, MM.brickD); }
  { const g = grp(BX, 0, -3);   // the gate tower, with its arch
    put(tbox(5.6, 8.4, 3.2, 2), MM.brick, 0, 4.2, 0, g);
    put(tbox(6.0, 0.24, 3.6, 1), MM.brickD, 0, 8.52, 0, g); merlons(g, -2.6, 2.6, 8.52, 1.7, 0.36, MM.brickD); merlons(g, -2.6, 2.6, 8.52, -1.7, 0.36, MM.brickD);
    for (const s of [-1, 1]) put(tbox(0.7, 3.2, 3.4, 1), MM.brick, s * 1.75, 1.6, 0, g);
    for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8, b = put(tbox(0.42, 0.5, 3.4, 1), MM.stone, Math.cos(a) * 1.44, 3.2 + Math.sin(a) * 1.44, 0, g); b.rotation.z = a - Math.PI / 2; }
    put(tbox(2.5, 3.2, 0.3, 1), MM.glassD, 0, 1.6, -0.2, g);
    for (let i = 0; i < 6; i++) put(tbox(0.12, 3.0, 0.12, 1), MM.woodD, -1.25 + i * 0.5, 1.6, 0.3, g);   // the grille
    put(tbox(1.5, 1.0, 0.2, 1), MM.stone, 0, 5.4, 1.65, g);
    banner(g, -2.2, 9.5, 1.7, MM.bol, 1.0); banner(g, 2.2, 9.5, 1.7, MM.bol, 1.0); }
  // tall brick towers inside the walls, one leaning
  for (const [dx, dz, h, lean] of [[-6.5, -13, 26, 0], [-4.2, -16, 17, 0.055], [9, -15, 13, 0], [15, -19, 9.5, 0]]) {
    const g = grp(BX + dx, 0, dz, 0); g.rotation.z = lean;
    put(tbox(2.5, h, 2.5, 2), MM.brick, 0, h / 2, 0, g); put(tbox(2.9, 0.2, 2.9, 1), MM.brickD, 0, h + 0.1, 0, g);
    merlons(g, -1.2, 1.2, h + 0.2, 1.5, 0.3, MM.brickD); merlons(g, -1.2, 1.2, h + 0.2, -1.5, 0.3, MM.brickD);
    put(tbox(2.7, 1.6, 2.7, 1), MM.stoneD, 0, 0.8, 0, g); }
  for (let i = 0; i < 6; i++) { const h = 3.4 + rW() * 2.4; put(tbox(2.6, h, 3, 2), MM.brick, BX - 20 + i * 7.5, h / 2, -10 - (i % 2) * 2.5);
    const r = put(new THREE.ConeGeometry(2.4, 1.1, 4), MM.tile, BX - 20 + i * 7.5, h + 0.55, -10 - (i % 2) * 2.5); r.rotation.y = Math.PI / 4; }
  // the public well out on the road beyond the gate
  { const g = grp(BX + 5.2, 0, 5.4); put(cyl(0.95, 1.02, 0.95, 14), MM.stone, 0, 0.48, 0, g);
    put(new THREE.TorusGeometry(0.95, 0.09, 6, 18), MM.stoneD, 0, 0.95, 0, g).rotation.x = -Math.PI / 2;
    put(cyl(0.86, 0.86, 0.1, 14), MM.dark, 0, 0.9, 0, g);
    for (const s of [-1, 1]) put(tbox(0.17, 2.0, 0.17, 1), MM.woodD, s * 0.95, 1.0, 0, g);
    put(tbox(2.3, 0.18, 0.18, 1), MM.woodD, 0, 2.0, 0, g);
    put(cyl(0.13, 0.13, 1.5, 8), MM.wood, 0, 1.92, 0, g).rotation.z = Math.PI / 2;
    put(tbox(0.1, 0.44, 0.1, 1), MM.iron, 0.8, 2.08, 0.18, g);
    put(cyl(0.05, 0.05, 0.42, 6), MM.woodD, 1.0, 2.26, 0.18, g).rotation.z = Math.PI / 2; }
  for (const [x, z] of [[BX - 13, 9], [BX + 17, 7]]) leafy(x, z, 1.3);
  for (let i = 0; i < 5; i++) { const s = ball(1.4 + rW() * 1.4, MM.cloth, BX - 10 + rW() * 24, 2 + rW() * 4, -8 + rW() * 6, 1, 0.9, 1);
    s.userData.ndSkip = true; s.material = new THREE.MeshBasicMaterial({ color: '#7a756e', transparent: true, opacity: 0.0, fog: false }); smokes.push(s); }
}

// ================= PIAZZA (x 1500) =================
const PX = 1500;
land(1440, 1600, MM.paving);
{ flat(70, 54, MM.paving, PX, 0.02, 4);
  // the cathedral flank: a long arcaded wall with a gallery and a pitched roof
  { const g = grp(PX - 7.5, 0, -11);
    put(tbox(26, 8.2, 9, 2), MM.marble, 0, 4.1, 0, g);
    for (let i = 0; i < 9; i++) { const bx = -11.5 + i * 2.9;   // the blind arcade along the base
      for (let k = 0; k < 7; k++) { const a = Math.PI * k / 6; put(tbox(0.3, 0.3, 0.4, 1), MM.stone, bx + Math.cos(a) * 1.05, 3.2 + Math.sin(a) * 1.05, 4.6, g).rotation.z = a - Math.PI / 2; }
      put(cyl(0.17, 0.17, 3.2, 8), MM.stone, bx - 1.05, 1.6, 4.6, g); put(cyl(0.17, 0.17, 3.2, 8), MM.stone, bx + 1.05, 1.6, 4.6, g); }
    put(tbox(26.4, 0.3, 9.4, 1), MM.stone, 0, 5.1, 0, g);
    for (let i = 0; i < 17; i++) put(cyl(0.13, 0.13, 1.5, 8), MM.stone, -12.4 + i * 1.55, 5.95, 4.62, g);   // the loggia
    put(tbox(26.4, 0.3, 9.4, 1), MM.stone, 0, 6.85, 0, g);
    const rf = put(tbox(27, 0.5, 10.4, 1), MM.tile, 0, 8.6, 0, g); rf.rotation.x = 0.0;
    put(tbox(27, 2.0, 0.5, 1), MM.marble, 0, 7.4, 4.7, g); }
  // the campanile: brick shaft, a white marble belfry and an octagonal spire
  { const g = grp(PX + 11, 0, -12);
    put(tbox(4.4, 7.0, 4.4, 2), MM.marble, 0, 3.5, 0, g);
    put(tbox(4.2, 20, 4.2, 2), MM.brick, 0, 17, 0, g);
    for (let k = 0; k < 4; k++) put(tbox(4.6, 0.22, 4.6, 1), MM.stone, 0, 9 + k * 4.4, 0, g);
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const zz = s * 2.12;
      put(tbox(0.9, 1.9, 0.14, 1), MM.glassD, s * 0.7, 11 + k * 4.4, zz, g); put(cyl(0.11, 0.11, 1.9, 8), MM.stone, 0, 11 + k * 4.4, zz + s * 0.05, g); }
    put(tbox(4.9, 0.4, 4.9, 1), MM.stone, 0, 27.2, 0, g);                       // the belfry
    put(tbox(4.0, 3.6, 4.0, 2), MM.marble, 0, 29.2, 0, g);
    for (const [ax, az] of [[0, 2.02], [0, -2.02], [2.02, 0], [-2.02, 0]]) {
      put(tbox(az ? 1.5 : 0.14, 2.4, az ? 0.14 : 1.5, 1), MM.glassD, ax, 29.0, az, g);
      for (let k = 0; k < 7; k++) { const a = Math.PI * k / 6, rr = 0.78;
        put(tbox(az ? 0.26 : 0.16, 0.26, az ? 0.16 : 0.26, 1), MM.stone, ax + (az ? Math.cos(a) * rr : 0), 30.2 + Math.sin(a) * rr, az + (az ? 0 : Math.cos(a) * rr), g).rotation.z = az ? a - Math.PI / 2 : 0; } }
    put(tbox(4.6, 0.4, 4.6, 1), MM.stone, 0, 31.2, 0, g);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = put(tbox(0.3, 1.1, 0.3, 1), MM.stone, Math.cos(a) * 2.0, 31.9, Math.sin(a) * 2.0, g); }
    const sp = put(new THREE.ConeGeometry(2.6, 6.2, 8), MM.marble, 0, 34.9, 0, g); sp.rotation.y = Math.PI / 8;
    put(cyl(0.09, 0.09, 1.3, 6), MM.brass, 0, 38.4, 0, g); ball(0.26, MM.brass, 0, 39.1, 0, 1, 1, 1, g); }
  for (const [x, z] of [[PX - 22, 8], [PX + 24, 6]]) leafy(x, z, 1.5);
  put(tbox(3.0, 0.5, 1.1, 1), MM.stone, PX - 3, 0.25, 7);                       // the speaker's stone
  for (let i = 0; i < 4; i++) put(cyl(0.12, 0.14, 2.6, 8), MM.iron, PX - 14 + i * 9, 1.3, 11);
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(77);
  for (let i = 0; i < 11; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.35, 1.15); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 700 + r() * 320; m.position.set(600 + Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(130 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const wd = W.wind ?? 0.5;
  for (let i = 0; i < flags.length; i++) { const b = flags[i];
    b.cl.rotation.y = Math.sin(f * 0.09 + b.ph) * 0.3 * wd + Math.sin(f * 0.21 + b.ph) * 0.09 * wd;
    b.cl.rotation.z = Math.sin(f * 0.07 + b.ph) * 0.07 * wd; }
  const sm = W.smoke ?? 0;
  for (let i = 0; i < smokes.length; i++) { const s = smokes[i], k = ((f / 30) * 0.22 + i / smokes.length) % 1;
    s.position.y = 1.4 + k * 5.5; s.material.opacity = 0.62 * Math.sin(Math.PI * k) * sm; s.visible = sm > 0; }
}
