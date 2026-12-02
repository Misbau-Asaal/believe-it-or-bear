// ================= 10 The Dancing Plague: Strasbourg, 1518 =================
// Replaces the engine's example world (see tools/patch_engine.py). Floor level DECK = 0.
// SQUARE at the origin: a cobbled market square ringed by half-timbered houses (back row z -16, sides x +-16, front row z 15),
//   the red sandstone cathedral beyond at z -62, a well at (-5, -4), and the wooden musicians' stage at (4.5, -7) (top y 1.0)
//   that rises plank by plank as S.stage goes 0..1. Torches on posts light up when S.torch.
// STREET at x -60: a narrow street running along z with houses on both sides (walls at x -63.6 and -56.4), Frau Troffea's
//   green door on the left house at (-63.55, z -5).
// SHRINE at x 200: a hilltop chapel in the Vosges (front wall z -6), with the saint's statue on a pedestal at (200, 0, -5.2).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const rW = P.rng(1518);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
/** a half-timbered upper storey: plaster panels, dark oak frame, braces, small leaded windows, a flower box */
const timber = (plaster = '#efe4c8', beam = '#5a3a24') => { const [c, g] = cv2(256, 256); g.fillStyle = plaster; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = beam; g.lineCap = 'square'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.lineWidth = 10;
  for (const x of [86, 170]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
  for (const [x0, x1] of [[6, 86], [170, 250]]) { g.beginPath(); g.moveTo(x0, 250); g.lineTo(x1, 128); g.moveTo(x1, 250); g.lineTo(x0, 128); g.stroke(); }
  g.fillStyle = '#3a4a5a'; g.fillRect(100, 30, 56, 80); g.strokeStyle = '#c8b890'; g.lineWidth = 2; for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(100 + i * 10, 30); g.lineTo(100 + i * 10 + 80, 110); g.moveTo(100 + i * 10, 110); g.lineTo(100 + i * 10 + 80, 30); g.stroke(); }
  g.strokeStyle = beam; g.lineWidth = 6; g.strokeRect(100, 30, 56, 80);
  g.fillStyle = '#7a4a2a'; g.fillRect(94, 112, 68, 12); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#d8402a' : '#f0a030'; g.beginPath(); g.arc(102 + i * 10, 110, 6, 0, 7); g.fill(); }
  return c; };
/** a ground floor: plaster over a stone plinth, a door and a shuttered window */
const groundF = (plaster = '#e8dcc0', door = '#5a3a24') => { const [c, g] = cv2(256, 256); g.fillStyle = plaster; g.fillRect(0, 0, 256, 256); g.fillStyle = '#a89c88'; g.fillRect(0, 216, 256, 40);
  g.fillStyle = 'rgba(80,60,40,.25)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 216, 2, 40); g.fillRect(0, 236, 256, 2);
  g.fillStyle = door; g.fillRect(28, 96, 64, 160); g.beginPath(); g.arc(60, 96, 32, Math.PI, 0); g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(58, 100, 3, 150); g.fillStyle = '#c8a24a'; g.beginPath(); g.arc(80, 180, 4, 0, 7); g.fill();
  g.fillStyle = '#3a4a5a'; g.fillRect(146, 100, 70, 64); g.fillStyle = '#4a6a3a'; g.fillRect(124, 100, 22, 64); g.fillRect(216, 100, 22, 64); g.strokeStyle = '#2a3a22'; g.lineWidth = 2; for (let y = 108; y < 164; y += 8) { g.beginPath(); g.moveTo(124, y); g.lineTo(146, y); g.moveTo(216, y); g.lineTo(238, y); g.stroke(); }
  return c; };
const tiles = () => { const [c, g] = cv2(256, 256), r = P.rng(7); g.fillStyle = '#a84a32'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(12,${45 + r() * 15}%,${34 + r() * 12}%)`; g.beginPath(); g.ellipse(i * 16 + (j % 2) * 8 + 8, j * 16 + 12, 7.5, 6, 0, 0, Math.PI); g.fill(); } return c; };
const cobbles = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#6e665c'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) { const x = i * 22 + (j % 2) * 11 - 6, y = j * 16; g.fillStyle = `hsl(32,10%,${44 + r() * 18}%)`; g.beginPath(); g.ellipse(x + 11, y + 8, 9.5, 6.5, 0, 0, 7); g.fill(); } return c; };
const planks = () => { const [c, g] = cv2(256, 256), r = P.rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${40 + r() * 10}%,${40 + r() * 10}%)`; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(0, i * 32, 256, 2); g.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); } return c; };
/** the cathedral's west front: red sandstone, gothic portals, a rose window, tracery */
const westFront = () => { const [c, g] = cv2(512, 768); g.fillStyle = '#c47a66'; g.fillRect(0, 0, 512, 768);
  g.strokeStyle = 'rgba(90,40,30,.5)'; g.lineWidth = 3; for (let x = 16; x < 512; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 768); g.stroke(); }
  for (const [x, w] of [[256, 120], [96, 80], [416, 80]]) { g.fillStyle = '#5a2a22'; g.beginPath(); g.moveTo(x - w / 2, 768); g.lineTo(x - w / 2, 600); g.quadraticCurveTo(x - w / 2, 520, x, 490); g.quadraticCurveTo(x + w / 2, 520, x + w / 2, 600); g.lineTo(x + w / 2, 768); g.fill();
    g.strokeStyle = '#d89a84'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#d89a84'; g.beginPath(); g.moveTo(x - w / 2 - 10, 500); g.lineTo(x, 420); g.lineTo(x + w / 2 + 10, 500); g.closePath(); g.stroke(); }
  g.fillStyle = '#4a2a3a'; g.beginPath(); g.arc(256, 300, 92, 0, 7); g.fill(); g.strokeStyle = '#e0a890'; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.strokeStyle = '#e0a890'; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 300); g.lineTo(256 + Math.cos(a) * 90, 300 + Math.sin(a) * 90); g.stroke(); g.fillStyle = ['#3a6ab8', '#c83a3a', '#e8c040'][i % 3]; g.beginPath(); g.arc(256 + Math.cos(a + 0.2) * 60, 300 + Math.sin(a + 0.2) * 60, 10, 0, 7); g.fill(); }
  g.fillStyle = '#e8c040'; g.beginPath(); g.arc(256, 300, 18, 0, 7); g.fill();
  for (let x = 40; x < 512; x += 48) if (Math.abs(x - 256) > 110) { g.fillStyle = '#5a2a22'; g.fillRect(x, 200, 18, 180); g.beginPath(); g.arc(x + 9, 200, 9, Math.PI, 0); g.fill(); }
  for (let x = 20; x < 512; x += 30) { g.fillStyle = '#5a2a22'; g.fillRect(x, 60, 10, 90); }
  return c; };
const towerTex = () => { const [c, g] = cv2(128, 512); g.fillStyle = '#c47a66'; g.fillRect(0, 0, 128, 512); for (let y = 20; y < 512; y += 90) { g.fillStyle = '#5a2a22'; for (const x of [22, 70]) { g.fillRect(x, y, 30, 64); g.beginPath(); g.arc(x + 15, y, 15, Math.PI, 0); g.fill(); } }
  g.fillStyle = 'rgba(90,40,30,.5)'; for (let x = 8; x < 128; x += 24) g.fillRect(x, 0, 3, 512); return c; };
const chapelTex = () => { const [c, g] = cv2(256, 256), r = P.rng(31); g.fillStyle = '#c8c0b0'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(35,${8 + r() * 8}%,${62 + r() * 14}%)`; g.fillRect(i * 44 + (j % 2) * 22 - 10, j * 22, 42, 20); }
  g.fillStyle = '#4a3020'; g.fillRect(98, 130, 60, 126); g.beginPath(); g.arc(128, 130, 30, Math.PI, 0); g.fill(); g.strokeStyle = '#8a7a6a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 130, 34, Math.PI, 0); g.stroke();
  g.fillStyle = '#3a4a6a'; g.beginPath(); g.arc(128, 60, 20, 0, 7); g.fill(); return c; };
const banner = (col = '#c8282b', col2 = '#f4e8c8') => { const [c, g] = cv2(128, 256); g.fillStyle = col; g.fillRect(0, 0, 128, 220); g.beginPath(); g.moveTo(0, 220); g.lineTo(64, 256); g.lineTo(128, 220); g.fill();
  g.fillStyle = col2; g.fillRect(0, 0, 128, 14); g.beginPath(); g.moveTo(64, 60); g.lineTo(100, 130); g.lineTo(64, 200); g.lineTo(28, 130); g.closePath(); g.fill(); return c; };

// ---------- materials ----------
const PL = ['#efe4c8', '#f2d6c6', '#f0e2a8', '#d8e0d4', '#ecd2a8', '#e4d8e8'];
const MM = {
  timber: PL.map((p) => toon({ map: clampTex(timber(p)) })), ground: PL.map((p, i) => toon({ map: clampTex(groundF(p, ['#5a3a24', '#3a5a3a', '#6a2a22'][i % 3])) })),
  plaster: PL.map((p) => toon({ color: p })), tiles: texM(tiles(), 2, 2), cobbles: texM(cobbles(), 16, 16), planks: texM(planks(), 1, 1),
  front: toon({ map: clampTex(westFront()) }), towerT: texM(towerTex(), 1, 1), sand: toon({ color: '#c47a66' }), sandD: toon({ color: '#a85e4c' }), chapel: toon({ map: clampTex(chapelTex()) }),
  stone: toon({ color: '#b8b0a0' }), stoneD: toon({ color: '#8a8478' }), wood: toon({ color: '#6a4228' }), woodL: toon({ color: '#a8703a' }), slate: toon({ color: '#5a6070' }),
  banner: toon({ map: clampTex(banner()), side: THREE.DoubleSide }), banner2: toon({ map: clampTex(banner('#2a4a8a', '#f0d060')), side: THREE.DoubleSide }),
  leaf: toon({ color: '#5c8a3c' }), leaf2: toon({ color: '#6c9a42' }), pine: toon({ color: '#3a6a3a' }), trunk: toon({ color: '#6a4a32' }), water: toon({ color: '#4a7a9a' }),
  flame: new THREE.MeshBasicMaterial({ color: '#ffb040' }), flameOff: toon({ color: '#3a2a20' }), candle: toon({ color: '#f4ecd8' }), gold: toon({ color: '#d8b050' }), door: toon({ color: '#3a6a3a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
/** a gabled roof prism: width w (x), depth d (z), rise h; gable ends plastered */
const roofGeo = (w, d, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.3, 0); s.lineTo(w / 2 + 0.3, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.6, bevelEnabled: false }); g.translate(0, 0, -(d + 0.6) / 2); return g; };
/** a half-timbered house; its front faces +z after ry. gableFront turns the roof ridge to face the street */
const house = (x, z, w, d, ry = 0, k = 0, floors = 2, parent = world) => { const g = grp(x, 0, z, ry, parent), gh = 3.2, fh = 2.9;
  put(tbox(w, gh, d, 1), MM.plaster[k], 0, gh / 2, 0, g); plane(w, gh, MM.ground[k], 0, gh / 2, d / 2 + 0.02, 0, g);
  for (let i = 0; i < floors; i++) { const y = gh + i * fh, o = 0.35 * (i + 1); put(tbox(w + 0.1, fh, d + o, 1), MM.plaster[(k + i) % 6], 0, y + fh / 2, o / 2, g); plane(w + 0.1, fh, MM.timber[(k + i) % 6], 0, y + fh / 2, d / 2 + o + 0.02, 0, g);
    put(tbox(w + 0.2, 0.18, 0.2, 1), MM.wood, 0, y, d / 2 + o - 0.05, g); }
  const top = gh + floors * fh, o = 0.35 * floors, rh = w * 0.9; const r = put(roofGeo(d + o, w, rh), [MM.plaster[k], MM.tiles], 0, top, o / 2, g); r.rotation.y = Math.PI / 2;
  if (rW() < 0.6) { const ch = put(tbox(0.6, 1.8, 0.6, 1), MM.stoneD, w * 0.25, top + rh * 0.6, -d * 0.1, g); }
  return g; };
const tree = (x, z, h = 6, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); put(cyl(0.16, 0.26, h * 0.6, 7), MM.trunk, 0, h * 0.3, 0, g);
  for (const [cx, cy, cz, r] of [[0, h * 0.75, 0, 1.7], [1.0, h * 0.62, 0.3, 1.2], [-0.9, h * 0.66, -0.4, 1.3]]) { const c = put(new THREE.SphereGeometry(r, 10, 8), rW() < 0.5 ? MM.leaf : MM.leaf2, cx, cy, cz, g); c.scale.y = 0.8; } return g; };
const pine = (x, z, h = 8, parent = world) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.15, 0.22, h * 0.3, 6), MM.trunk, 0, h * 0.15, 0, g); for (let i = 0; i < 3; i++) put(new THREE.ConeGeometry(h * (0.3 - i * 0.07), h * 0.45, 8), MM.pine, 0, h * (0.35 + i * 0.22), 0, g); return g; };
const torches = [];
const torch = (x, z, parent = world) => { put(cyl(0.05, 0.07, 2.6, 6), MM.wood, x, 1.3, z, parent); put(cyl(0.14, 0.08, 0.25, 8), MM.stoneD, x, 2.7, z, parent); const f = put(new THREE.ConeGeometry(0.14, 0.42, 8), MM.flameOff, x, 3.0, z, parent, { cast: false }); torches.push(f); };

// ---------- ground and distant backdrop ----------
flat(3000, 3000, M.grass, 0, -0.03, 0);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 900 + rW() * 200, r = 160 + rW() * 140; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.45; }

// ================= the market square (origin) =================
const stage = grp(4.5, 0, -7);
const stagePlanks = [];
{ flat(40, 40, MM.cobbles, 0, 0, -1);
  const back = [[-13.5, 5, 0, 2], [-8.2, 5.6, 1, 2], [-2.8, 5.2, 2, 3], [2.5, 5.4, 3, 2], [7.8, 5.2, 4, 2], [13.2, 5.6, 5, 3]];
  for (const [x, w, k, fl] of back) house(x, -18.5, w, 5, 0, k, fl);
  const side = [[-13, 5.2, 1, 2], [-7.8, 5.2, 3, 3], [-2.6, 5.2, 5, 2], [2.6, 5.4, 0, 2], [7.9, 5.2, 2, 3]];
  for (const [z, w, k, fl] of side) { house(-18.5, z, w, 5, Math.PI / 2, k, fl); house(18.5, z, w, 5, -Math.PI / 2, (k + 2) % 6, fl); }
  for (const [x, w, k, fl] of back) house(x, 17, w, 5, Math.PI, (k + 3) % 6, fl);
  // the well
  { const g = grp(-5, 0, -4); put(cyl(0.9, 0.95, 0.9, 18), MM.stone, 0, 0.45, 0, g); put(cyl(0.75, 0.75, 0.05, 18), MM.water, 0, 0.8, 0, g, { cast: false });
    for (const s of [-1, 1]) put(tbox(0.12, 2.2, 0.12, 1), MM.wood, s * 0.8, 1.1, 0, g); put(tbox(1.9, 0.12, 0.12, 1), MM.wood, 0, 2.2, 0, g);
    const r = put(roofGeo(1.4, 2.0, 0.7), [MM.wood, MM.tiles], 0, 2.25, 0, g); r.rotation.y = Math.PI / 2; put(cyl(0.12, 0.1, 0.25, 10), MM.wood, 0.3, 1.2, 0, g); }
  // the stage: posts, steps, planks that rise one by one, banners
  { for (const x of [-2.4, 2.4]) for (const z of [-1.4, 1.4]) put(tbox(0.16, 1.0, 0.16, 1), MM.wood, x, 0.5, z, stage);
    for (let i = 0; i < 10; i++) { const pl = put(tbox(0.5, 0.08, 3.0, 1), MM.woodL, -2.25 + i * 0.5, 1.0, 0, stage); stagePlanks.push(pl); }
    for (let i = 0; i < 3; i++) put(tbox(1.2, 0.1, 0.35, 1), MM.woodL, -1.6, 0.25 + i * 0.3, 1.75 - i * 0.3, stage);
    for (const x of [-2.4, 2.4]) { put(cyl(0.05, 0.05, 3.4, 6), MM.wood, x, 1.7, -1.45, stage); const b = put(new THREE.PlaneGeometry(0.7, 1.4), x < 0 ? MM.banner : MM.banner2, x, 2.6, -1.4, stage, { cast: false }); }
    put(tbox(5.0, 0.12, 0.12, 1), MM.wood, 0, 3.3, -1.45, stage); }
  // torches around the square, a cart, barrels
  for (const [x, z] of [[-10, -9], [10, -9], [-10, 5], [10, 5], [0, -11]]) torch(x, z);
  { const c = grp(-11, 0, 0, 0.4); put(tbox(1.6, 0.5, 2.6, 1), MM.wood, 0, 0.75, 0, c); for (const s of [-1, 1]) { const w = put(cyl(0.5, 0.5, 0.1, 14), MM.wood, s * 0.9, 0.5, 0.5, c); w.rotation.z = Math.PI / 2; } put(tbox(0.08, 0.08, 2.4, 1), MM.wood, 0, 0.6, 2.4, c); }
  for (const [x, z] of [[12, -4], [12.6, -3.4], [12.1, -2.6]]) put(cyl(0.35, 0.3, 0.8, 12), MM.wood, x, 0.4, z);
  // the cathedral: west front, the single north tower and spire, the unfinished south tower, the nave
  { const g = grp(0, 0, -62); put(tbox(30, 42, 8, 2), MM.sand, 0, 21, 0, g); plane(30, 42, MM.front, 0, 21, 4.02, 0, g);
    put(tbox(26, 30, 50, 4), MM.sand, 0, 15, -28, g); { const r = put(roofGeo(50, 26, 12), [MM.sand, MM.slate], 0, 30, -28, g); r.rotation.y = Math.PI / 2; }
    put(tbox(10, 16, 10, 2), MM.towerT, -9.5, 50, 0, g); put(tbox(10, 6, 10, 2), MM.towerT, 9.5, 45, 0, g); put(tbox(10.6, 0.8, 10.6, 1), MM.sandD, 9.5, 48.2, 0, g);
    put(cyl(4.2, 4.6, 12, 8), MM.towerT, -9.5, 64, 0, g);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; put(cyl(0.6, 0.8, 14, 6), MM.sandD, -9.5 + Math.cos(a) * 4.6, 63, Math.sin(a) * 4.6, g); }
    put(new THREE.ConeGeometry(4.0, 24, 8), MM.sandD, -9.5, 82, 0, g); put(new THREE.SphereGeometry(0.6, 8, 6), MM.gold, -9.5, 94.4, 0, g); }
  // the city beyond: rooftops
  for (let i = 0; i < 26; i++) { const a = rW() * Math.PI * 2, d = 40 + rW() * 60; if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) < 0) continue; house(Math.cos(a) * d, Math.sin(a) * d - 10, 5 + rW() * 2, 6, rW() * 6, Math.floor(rW() * 6), 2 + Math.floor(rW() * 2)); }
}

// ================= the narrow street (x -60) =================
const SX = -60;
{ flat(8, 60, MM.cobbles, SX, 0.005, -6);
  let z = 8; for (let i = 0; z > -30; i++) { const w = 5 + (i % 3) * 0.4; house(SX - 6.1, z - w / 2, w, 5, Math.PI / 2, i % 6, 2 + (i % 2)); house(SX + 6.1, z - w / 2 - 1.2, w, 5, -Math.PI / 2, (i + 3) % 6, 2 + ((i + 1) % 2)); z -= w; }
  put(tbox(0.08, 2.4, 1.2, 1), MM.door, SX - 3.55, 1.2, -5, world); put(tbox(0.06, 0.3, 1.5, 1), MM.wood, SX - 3.55, 2.5, -5, world);
  for (const z of [-2, -12]) { const s = put(tbox(0.06, 0.06, 0.9, 1), MM.wood, SX - 3.5, 3.0, z); }
  house(SX, -40, 9, 5, 0, 2, 3);
}

// ================= the shrine on the hill (x 200) =================
const HX = 200;
{ const hill = put(new THREE.SphereGeometry(60, 30, 16), M.grass, HX, -56.5, -6, world, { cast: false });
  const g = grp(HX, 0, -10); put(tbox(6, 5, 8, 1), MM.stone, 0, 2.5, 0, g); plane(6, 5, MM.chapel, 0, 2.5, 4.02, 0, g);
  { const r = put(roofGeo(8, 6, 3.6), [MM.stone, MM.slate], 0, 5, 0, g); r.rotation.y = Math.PI / 2; }
  put(tbox(1.4, 2.4, 1.4, 1), MM.stone, 0, 9.2, 3.2, g); put(new THREE.ConeGeometry(1.2, 2.2, 4), MM.slate, 0, 11.5, 3.2, g).rotation.y = Math.PI / 4;
  // the saint's pedestal and candles in front of the chapel
  put(tbox(0.9, 0.9, 0.7, 1), MM.stone, 0, 0.45, 4.8, g);
  for (const x of [-0.9, -0.6, 0.6, 0.9]) { put(cyl(0.04, 0.04, 0.3 + Math.abs(x) * 0.2, 6), MM.candle, x, 0.15 + Math.abs(x) * 0.1, 5.2, g); put(new THREE.SphereGeometry(0.04, 6, 4), MM.flame, x, 0.33 + Math.abs(x) * 0.2, 5.2, g, { cast: false }); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, d = 10 + rW() * 12; if (Math.sin(a) > 0.55) continue; pine(HX + Math.cos(a) * d, -10 + Math.sin(a) * d - 2, 6 + rW() * 4); }
  for (let i = 0; i < 8; i++) { const a = rW() * Math.PI * 2; const m = put(new THREE.ConeGeometry(70 + rW() * 50, 90 + rW() * 60, 7), M.hillFar, HX + Math.cos(a) * 320, 30, -260 + Math.sin(a) * 80, world, { cast: false }); }
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  const k = S.stage ?? 1;
  stage.visible = k > 0;
  stagePlanks.forEach((pl, i) => { const t = Math.min(1, Math.max(0, k * 12 - i)); pl.visible = t > 0; pl.position.y = 1.0 + (1 - t) * 0.6; });
  for (const t of torches) { t.material = S.torch ? MM.flame : MM.flameOff; t.scale.y = S.torch ? 1 + 0.15 * Math.sin(f * 0.7 + t.position.x) : 1; }
}
