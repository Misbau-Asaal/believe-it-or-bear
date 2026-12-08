// ================= 18 Hachiko: Shibuya Station in the 1920s-30s, the Ueno house, a side street, and the university =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground is y 0 everywhere; there is no sea (waterU is a stub).
// STATION at x 0: the station building faces +z (front at z -9), its porch at x -6, a "SHIBUYA STATION" board; the tracks run along x
//   behind a fence at z -9.5 (x 3..40) with a two-car train at z -14; the square in front; shophouses across it at z 22 (facing -z).
//   Hachi's waiting spot is (-3.0, 0, -5.2). The 1934 statue stands on a pedestal at (3.2, 0, -5.6) (S.statue; S.veil 0..1 lifts the sheet).
// HOME at x 300: a Japanese house raised on a veranda, front at z -2.5, a garden with a pine and a stone lantern.
// STREET at x 600: a dirt lane along x with houses at z -8 (facing +z), a garden gate at x 596, a signpost at x 608.
// CAMPUS at x -300: a brick hall with a clock tower (front at z -21), ginkgo trees, the 2015 statue pedestal at (-300, 0, -2), top y 1.0.
// S.trainX slides the train, S.lamps 0..1 lights the street lamps, S.window 0..1 lights the hall window, S.festive shows the bunting.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1923);

// ---------- textures ----------
const pavingTex = () => { const [c, g] = cv2(256, 256), r = P.rng(3); g.fillStyle = '#b8ac98'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 60},${80 + r() * 50},60,${r() * 0.25})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.strokeStyle = 'rgba(70,60,50,.25)'; g.lineWidth = 2; for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; };
const dirtTex = () => { const [c, g] = cv2(256, 256), r = P.rng(4); g.fillStyle = '#b89a72'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(${120 + r() * 50},${90 + r() * 40},60,${r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 3, 2); } return c; };
const gravelTex = () => { const [c, g] = cv2(256, 256), r = P.rng(6); g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(140,130,115,${r() * 0.4})`; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(150,140,125,.35)'; g.lineWidth = 2; for (let y = 8; y < 256; y += 16) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.05) * 3); g.stroke(); } return c; };
/** the station front: cream plaster, dark timber bands, tall windows; the porch gap in the middle is left plain */
const stationTex = () => { const [c, g] = cv2(1024, 360); g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 1024, 360); g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 1024, 18); g.fillRect(0, 170, 1024, 14); g.fillRect(0, 336, 1024, 24);
  for (let x = 0; x <= 1024; x += 128) g.fillRect(x - 6, 0, 12, 360);
  for (const x of [40, 168, 296, 680, 808, 936]) for (const y of [40, 200]) { g.fillStyle = '#5a3a24'; g.fillRect(x - 4, y - 4, 56, 108); g.fillStyle = '#34485a'; g.fillRect(x, y, 48, 100); g.fillStyle = '#5a3a24'; g.fillRect(x + 22, y, 4, 100); g.fillRect(x, y + 48, 48, 4); }
  return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 200) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, Hh - 24); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const clockTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2a2420'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#2a2420'; g.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10); }
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 + 30); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); return c; };
/** a wooden shophouse front: lattice upstairs, a noren curtain over the shop door */
const shopTex = (wood, noren, seed) => { const [c, g] = cv2(512, 384), r = P.rng(seed); g.fillStyle = wood; g.fillRect(0, 0, 512, 384);
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < 512; x += 10) g.fillRect(x, 20, 3, 140); g.fillStyle = '#2a1a10'; g.fillRect(0, 160, 512, 16); g.fillRect(0, 0, 512, 12);
  g.fillStyle = '#3a2818'; g.fillRect(40, 200, 432, 184); g.fillStyle = '#f0d890'; g.fillRect(56, 214, 400, 170); g.fillStyle = 'rgba(90,60,30,.5)'; for (let x = 56; x < 456; x += 40) g.fillRect(x, 214, 4, 170); g.fillRect(56, 290, 400, 4);
  g.fillStyle = noren; for (let i = 0; i < 4; i++) g.fillRect(110 + i * 76, 206, 70, 92); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(256, 248, 26, 0, 7); g.fill(); g.fillStyle = noren; g.beginPath(); g.arc(256, 248, 14, 0, 7); g.fill();
  if (r() > 0.4) { g.fillStyle = '#e8d8b0'; g.fillRect(200, 40, 112, 70); g.fillStyle = '#3a2414'; for (let i = 0; i < 3; i++) g.fillRect(218 + i * 30, 52, 16, 46); } return c; };
const shojiTex = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#4a3020'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#f6f0de'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 128, 10, 112, 236);
  g.fillStyle = '#7a5a3a'; for (let i = 0; i < 4; i++) { for (let k = 1; k < 4; k++) g.fillRect(8 + i * 128 + k * 28, 10, 3, 236); for (let k = 1; k < 6; k++) g.fillRect(8 + i * 128, 10 + k * 40, 112, 3); } return c; };
const brickHallTex = () => { const [c, g] = cv2(1024, 320), r = P.rng(9); g.fillStyle = '#9a5a40'; g.fillRect(0, 0, 1024, 320);
  for (let y = 0; y < 320; y += 8) for (let x = (y / 8) % 2 * 10; x < 1024; x += 20) { g.fillStyle = `rgba(${70 + r() * 40},30,20,${0.1 + r() * 0.15})`; g.fillRect(x, y, 18, 6); }
  g.fillStyle = '#e0d4bc'; g.fillRect(0, 150, 1024, 10); g.fillRect(0, 0, 1024, 12);
  for (let x = 30; x < 1024; x += 70) for (const y of [36, 186]) { g.fillStyle = '#e0d4bc'; g.beginPath(); g.moveTo(x - 4, y + 104); g.lineTo(x - 4, y + 20); g.arc(x + 20, y + 20, 24, Math.PI, 0); g.lineTo(x + 44, y + 104); g.fill();
    g.fillStyle = '#2e3e50'; g.beginPath(); g.moveTo(x, y + 100); g.lineTo(x, y + 20); g.arc(x + 20, y + 20, 20, Math.PI, 0); g.lineTo(x + 40, y + 100); g.fill(); g.fillStyle = '#e0d4bc'; g.fillRect(x + 18, y, 4, 100); } return c; };
const towerTex = () => { const [c, g] = cv2(256, 512), r = P.rng(11); g.fillStyle = '#9a5a40'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 8) for (let x = (y / 8) % 2 * 10; x < 256; x += 20) { g.fillStyle = `rgba(${70 + r() * 40},30,20,${0.1 + r() * 0.15})`; g.fillRect(x, y, 18, 6); }
  g.fillStyle = '#e0d4bc'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 250, 256, 10); for (const y of [300, 400]) { g.beginPath(); g.moveTo(98, y + 80); g.lineTo(98, y + 20); g.arc(128, y + 20, 30, Math.PI, 0); g.lineTo(158, y + 80); g.fill(); }
  g.fillStyle = '#2e3e50'; for (const y of [300, 400]) { g.beginPath(); g.moveTo(102, y + 76); g.lineTo(102, y + 20); g.arc(128, y + 20, 26, Math.PI, 0); g.lineTo(154, y + 76); g.fill(); }
  g.drawImage(clockTex(), 58, 70, 140, 140); return c; };

// ---------- materials ----------
const MM = {
  paving: texM(pavingTex(), 12, 12), dirt: texM(dirtTex(), 20, 4), gravel: texM(gravelTex(), 8, 8), grass: texM(P.grass(6), 30, 30), field: toon({ color: '#8a9a6a' }),
  plaster: toon({ color: '#efe4cc' }), timber: toon({ color: '#5a3a24' }), timberD: toon({ color: '#3a2618' }), roof: toon({ color: '#4a5464' }), roofD: toon({ color: '#3a3e48' }), tile: toon({ color: '#5a5e66' }),
  station: toon({ map: clampTex(stationTex()) }), sign: toon({ map: clampTex(signTex(['SHIBUYA STATION'], [104], '#1e2a3a', '#f0e0b0')) }), clock: toon({ map: clampTex(clockTex()) }),
  fence: toon({ color: '#7a5a3a' }), rail: toon({ color: '#5a5a62' }), sleeper: toon({ color: '#4a3a2a' }), ballast: toon({ color: '#8a8478' }),
  car: toon({ color: '#6a2a22' }), carW: toon({ color: '#e8dcc0' }), carR: toon({ color: '#5a5a5e' }), glass: toon({ color: '#3a4a5a' }), wheel: toon({ color: '#222226' }),
  pole: toon({ color: '#5a4a3a' }), wire: toon({ color: '#2a2a2e' }), lampPost: toon({ color: '#2a2a30' }), lamp: new THREE.MeshBasicMaterial({ color: '#c8c0a8' }),
  stone: toon({ color: '#a8a49a' }), stoneD: toon({ color: '#7e7a72' }), granite: toon({ color: '#b0aca4' }), plaque: toon({ map: clampTex(signTex(['HACHIKO'], [88], '#5a4a2a', '#e8d090', 512, 200)) }),
  plaque2: toon({ map: clampTex(signTex(['UENO & HACHI'], [70], '#5a4a2a', '#e8d090', 640, 200)) }),
  sheet: toon({ color: '#f8f6f0' }), red: toon({ color: '#d8282b' }), white: toon({ color: '#fbf8f0' }),
  shoji: toon({ map: clampTex(shojiTex()) }), deck: toon({ color: '#8a6a44' }), wood: toon({ color: '#8a6a44' }), pine: toon({ color: '#3a6a3a' }), pine2: toon({ color: '#2e5a34' }), trunk: toon({ color: '#6a4a32' }),
  cherry: toon({ color: '#f2b8c8' }), hedge: toon({ color: '#4a7a3a' }), ginkgo: toon({ color: '#f0c02a' }), ginkgo2: toon({ color: '#e6a81e' }), hill: toon({ color: '#7a8a6a' }), hillD: toon({ color: '#6a7a62' }),
  hall: toon({ map: clampTex(brickHallTex()) }), brick: toon({ color: '#9a5a40' }), trim: toon({ color: '#e0d4bc' }), tower: toon({ map: clampTex(towerTex()) }),
  window: new THREE.MeshBasicMaterial({ color: '#2e3e50' }), post: toon({ map: clampTex(signTex(['SHIBUYA STA.  →'], [70], '#f0e4c8', '#3a2a1a', 640, 160)) }),
};
const SHOPS = [['#7a5232', '#2a4a7a'], ['#6a4a2e', '#8a2a2a'], ['#80583a', '#2a5a3a'], ['#6e4c30', '#4a2a5a'], ['#7a5232', '#a8642a'], ['#664630', '#2a4a7a']].map(([w, n], i) => toon({ map: clampTex(shopTex(w, n, i + 2)) }));
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
/** a gable roof: triangle w wide, h high, extruded d deep along z (the gable faces +z) */
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
/** a ridge roof running along x (len long, span deep) */
const ridge = (len, span, h, mat, x, y, z, parent = world) => { const r = gable(span, h, len, mat, x, y, z, parent); r.rotation.y = Math.PI / 2; return r; };
const pine = (x, z, h = 6) => { const g = grp(x, 0, z); const tr = put(cyl(0.18, 0.28, h * 0.6, 7), MM.trunk, 0, h * 0.3, 0, g); tr.rotation.z = 0.12;
  for (const [dx, y, r] of [[0.3, 0.62, 1.4], [-0.9, 0.72, 1.1], [0.9, 0.82, 1.0], [0.1, 0.95, 0.9]]) { const m = put(new THREE.SphereGeometry(r * h / 6, 12, 8), rW() > 0.5 ? MM.pine : MM.pine2, dx * h / 6, y * h, (rW() - 0.5), g); m.scale.y = 0.45; } return g; };
const tree = (x, z, h = 6, mat = MM.hedge, mat2 = mat) => { const g = grp(x, 0, z); put(cyl(0.2, 0.3, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 3; k++) put(new THREE.SphereGeometry(h * (0.2 + rW() * 0.08), 12, 9), k % 2 ? mat2 : mat, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, g); return g; };
const lamps = [];
const lampPost = (x, z) => { const g = grp(x, 0, z); put(cyl(0.07, 0.1, 3.6, 8), MM.lampPost, 0, 1.8, 0, g); put(tbox(0.5, 0.08, 0.5, 1), MM.lampPost, 0, 3.62, 0, g); lamps.push(put(new THREE.SphereGeometry(0.22, 12, 8), MM.lamp, 0, 3.86, 0, g, { cast: false })); put(new THREE.ConeGeometry(0.34, 0.24, 8), MM.lampPost, 0, 4.12, 0, g); return g; };
const telePole = (x, z) => { const g = grp(x, 0, z); put(cyl(0.12, 0.16, 9, 8), MM.pole, 0, 4.5, 0, g); for (const y of [8.2, 7.4]) put(tbox(1.8, 0.12, 0.12, 1), MM.pole, 0, y, 0, g); return g; };
const wire = (a, b, y) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const w = put(cyl(0.015, 0.015, L, 4), MM.wire, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, world, { cast: false }); w.rotation.set(Math.PI / 2, 0, 0); w.rotation.y = 0; w.lookAt(b[0], y, b[1]); w.rotateX(Math.PI / 2); return w; };
const shop = (x, z, mat, ry = Math.PI, w = 8.6, h = 6) => { const g = grp(x, 0, z, ry); put(tbox(w, h, 6, 2), MM.timberD, 0, h / 2, -3, g); plane(w - 0.2, h * 0.9, mat, 0, h * 0.45, 0.02, 0, g);
  put(tbox(w + 0.6, 0.12, 1.2, 1), MM.tile, 0, h * 0.5, 0.5, g); ridge(w + 0.6, 7, 1.8, MM.roof, 0, h, -3, g); return g; };

// ---------- ground and a backdrop ----------
put(tbox(3000, 2, 1200, 3), MM.field, 0, -1.001, 0);
for (let i = 0; i < 18; i++) { const x = -900 + i * 120 + rW() * 50, r = 60 + rW() * 40; const m = put(new THREE.SphereGeometry(r, 16, 10), i % 2 ? MM.hill : MM.hillD, x, -r * 0.55, -300 - rW() * 80, world, { cast: false }); m.scale.y = 0.45; }

// ================= STATION (x 0) =================
const trainG = grp(18, 0, -14);
let statueG, sheet; const bunting = [];
{ flat(80, 32, MM.paving, 0, 0.01, 6);
  // the station building, front at z -9
  put(tbox(20, 7, 8, 2), MM.plaster, -6, 3.5, -13); plane(20, 7, MM.station, -6, 3.5, -8.98);
  put(tbox(20.6, 0.3, 8.6, 1), MM.timber, -6, 7.1, -13); ridge(21.4, 9.4, 3.0, MM.roof, -6, 7.2, -13);
  // a gabled porch over the doors, the name board and a clock in the gable
  const po = grp(-6, 0, -7.4); for (const s of [-1, 1]) put(tbox(0.3, 3.4, 0.3, 1), MM.timber, s * 1.8, 1.7, 0.9, po);
  put(tbox(4.4, 0.3, 3.2, 1), MM.timber, 0, 3.5, 0, po); gable(4.8, 1.5, 3.4, MM.roof, 0, 3.62, 0, po); put(tbox(3.2, 3.0, 0.1, 1), MM.timberD, 0, 1.5, -1.55, po);
  plane(6.4, 1.25, MM.sign, -6, 5.6, -8.94); { const ck = put(cyl(0.62, 0.62, 0.12, 24), MM.clock, -6, 4.45, -5.6); ck.rotation.x = Math.PI / 2; ck.position.y = 5.05; ck.position.z = -5.62; ck.scale.set(0.8, 1, 0.8); }
  // the tracks behind a fence, a platform canopy and the train
  for (let x = 3.5; x <= 46; x += 1.4) put(tbox(0.12, 1.1, 0.12, 1), MM.fence, x, 0.55, -9.6); put(tbox(43, 0.1, 0.1, 1), MM.fence, 25, 0.95, -9.6); put(tbox(43, 0.1, 0.1, 1), MM.fence, 25, 0.4, -9.6);
  flat(60, 4, MM.ballast, 26, 0.02, -14); for (let x = -2; x < 56; x += 1.2) put(tbox(0.3, 0.08, 2.6, 1), MM.sleeper, x, 0.05, -14, world, { cast: false }); for (const s of [-1, 1]) put(tbox(60, 0.12, 0.1, 1), MM.rail, 26, 0.14, -14 + s * 0.72);
  for (let x = 6; x <= 40; x += 8.5) { put(cyl(0.1, 0.12, 3.8, 8), MM.timber, x, 1.9, -11.2); } put(tbox(38, 0.15, 3.2, 1), MM.roofD, 23, 3.9, -11.6);
  for (let k = 0; k < 2; k++) { const c = grp(k * 12.6, 0, 0, 0, trainG); put(tbox(12, 2.6, 2.7, 2), MM.car, 0, 1.95, 0, c); put(tbox(11.6, 0.7, 2.74, 1), MM.carW, 0, 2.35, 0, c);
    for (let i = 0; i < 8; i++) put(tbox(0.9, 0.6, 2.76, 1), MM.glass, -4.9 + i * 1.4, 2.35, 0, c); const rf = put(cyl(1.45, 1.45, 12, 16, 1), MM.carR, 0, 2.9, 0, c); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 1, 0.3);
    for (const x of [-4.4, -3.2, 3.2, 4.4]) for (const s of [-1, 1]) { const w = put(cyl(0.42, 0.42, 0.12, 12), MM.wheel, x, 0.5, s * 1.2, c); w.rotation.x = Math.PI / 2; } put(tbox(11, 0.4, 2.2, 1), MM.wheel, 0, 0.75, 0, c); }
  // shophouses across the square, facing the station
  for (let i = 0; i < 7; i++) shop(-30 + i * 9.4, 24, SHOPS[i % 6], Math.PI, 9, 5.6 + (i % 3) * 0.5);
  // lamps, telegraph poles and wires, trees
  for (const [x, z] of [[-14, -4], [9, -4], [-14, 14], [12, 14]]) lampPost(x, z);
  const tp = [[-34, 16], [-18, 16], [-2, 16], [14, 16], [30, 16]]; tp.forEach(([x, z]) => telePole(x, z)); for (let i = 0; i < tp.length - 1; i++) for (const [y, dz] of [[8.1, 0.7], [8.1, -0.7], [7.3, 0.5]]) wire([tp[i][0] + dz, tp[i][1]], [tp[i + 1][0] + dz, tp[i + 1][1]], y);
  pine(-20, -6, 7); pine(-24, 4, 6); tree(22, 6, 6, MM.cherry); tree(28, 10, 5.5, MM.cherry); pine(-26, 12, 6);
  // the 1934 statue's pedestal, with a sheet over the statue for the unveiling
  statueG = grp(3.2, 0, -5.6); put(tbox(1.6, 1.05, 1.3, 1), MM.granite, 0, 0.525, 0, statueG); put(tbox(1.8, 0.12, 1.5, 1), MM.stoneD, 0, 1.08, 0, statueG); put(tbox(1.9, 0.14, 1.6, 1), MM.stoneD, 0, 0.07, 0, statueG); plane(0.9, 0.35, MM.plaque, 0, 0.55, 0.66, 0, statueG);
  sheet = put(cyl(0.38, 0.72, 1.5, 14), MM.sheet, 0, 1.86, 0, statueG); put(new THREE.SphereGeometry(0.36, 12, 8), MM.sheet, 0, 1.5, 0, sheet).position.y = 0.75;
  // red-and-white festival bunting for 1934
  for (const [a, b] of [[[-14, -4], [3.2, -2.6]], [[3.2, -2.6], [9, -4]]]) { const n = 12, gB = grp(0, 0, 0); bunting.push(gB);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = 3.9 - Math.sin(t * Math.PI) * 0.7; const f = put(new THREE.ConeGeometry(0.22, 0.45, 3), i % 2 ? MM.red : MM.white, x, y - 0.25, z, gB, { cast: false }); f.rotation.x = Math.PI; } } }

// ================= HOME (x 300) =================
const HX = 300;
{ flat(40, 26, MM.gravel, HX, 0.01, 2);
  const h = grp(HX, 0, -6); put(tbox(13, 0.6, 7.5, 1), MM.timberD, 0, 0.3, 0, h); put(tbox(12, 3.2, 6, 2), MM.plaster, 0, 2.2, -0.6, h);
  plane(11.6, 2.9, MM.shoji, 0, 2.1, 2.42, 0, h); put(tbox(13.6, 0.12, 1.6, 1), MM.deck, 0, 0.62, 3.0, h);
  for (const x of [-6, -2, 2, 6]) put(tbox(0.22, 3.4, 0.22, 1), MM.timber, x, 2.3, 3.6, h); put(tbox(13.8, 0.25, 0.3, 1), MM.timber, 0, 3.9, 3.6, h);
  ridge(15, 10.6, 2.6, MM.tile, 0, 4.0, -0.2, h);
  // a stone lantern and a pine
  { const l = grp(HX - 5.5, 0, 1.8); put(cyl(0.35, 0.45, 0.3, 8), MM.stone, 0, 0.15, 0, l); put(cyl(0.12, 0.14, 0.9, 8), MM.stone, 0, 0.75, 0, l); put(tbox(0.6, 0.5, 0.6, 1), MM.stone, 0, 1.45, 0, l); put(new THREE.ConeGeometry(0.6, 0.45, 4), MM.stoneD, 0, 1.92, 0, l).rotation.y = Math.PI / 4; }
  pine(HX + 6, 1, 5.5); pine(HX - 9, -2, 6.5); tree(HX + 10, -8, 6, MM.hedge); for (let i = -3; i <= 3; i++) put(tbox(2.6, 0.9, 0.9, 1), MM.hedge, HX + i * 3, 0.45, -11.5);
  for (let x = -12; x <= 12; x += 0.5) put(tbox(0.5, 1.8, 0.1, 1), MM.fence, HX + x, 0.9, 13); }

// ================= STREET (x 600) =================
const SX = 600;
{ flat(220, 8, MM.dirt, SX + 40, 0.02, 0); flat(220, 14, MM.gravel, SX + 40, 0.01, -8);
  for (let i = 0; i < 16; i++) shop(SX - 40 + i * 9.4, -9, SHOPS[(i + 2) % 6], 0, 9, 5.4 + (i % 3) * 0.5);
  // the garden gate of the new home
  { const g = grp(SX - 4, 0, -4.6); for (const s of [-1, 1]) put(tbox(0.3, 2.6, 0.3, 1), MM.timber, s * 1.3, 1.3, 0, g); ridge(3.4, 1.2, 0.5, MM.tile, 0, 2.6, 0, g); put(tbox(1.0, 1.6, 0.08, 1), MM.fence, -0.6, 0.9, 0, g).rotation.y = -0.9; }
  const tp = []; for (let x = SX - 30; x <= SX + 120; x += 18) { telePole(x, -4.6); tp.push(x); } for (let i = 0; i < tp.length - 1; i++) for (const dz of [0.7, -0.7]) wire([tp[i] + dz, -4.6], [tp[i + 1] + dz, -4.6], 8.1);
  { const g = grp(SX + 8, 0, -4.2); put(tbox(0.16, 2.2, 0.16, 1), MM.timber, 0, 1.1, 0, g); plane(1.8, 0.45, MM.post, 0.7, 2.0, 0.1, 0, g); }
  for (const x of [SX - 20, SX + 70, SX + 110]) tree(x, 9, 6, MM.cherry); }

// ================= CAMPUS (x -300) =================
const CX = -300; let hallWin;
{ flat(90, 60, MM.grass, CX, 0.01, -4); flat(5, 40, MM.paving, CX, 0.02, -2);
  put(tbox(44, 12, 10, 2), MM.brick, CX, 6, -26); plane(44, 12, MM.hall, CX, 6, -20.98); put(tbox(45, 0.5, 11, 1), MM.trim, CX, 12.2, -26); ridge(45, 11, 3.2, MM.roofD, CX, 12.4, -26);
  put(tbox(9, 26, 9, 2), MM.brick, CX, 13, -24); plane(9, 14, MM.tower, CX, 19, -19.48); put(tbox(9.6, 0.6, 9.6, 1), MM.trim, CX, 26.3, -24); put(new THREE.ConeGeometry(6.6, 4, 4), MM.roofD, CX, 28.6, -24).rotation.y = Math.PI / 4;
  plane(3.2, 4.6, MM.timberD, CX, 2.3, -19.46);
  hallWin = put(new THREE.PlaneGeometry(1.25, 2.4), MM.window, CX + 13.2, 8.6, -20.9, world, { cast: false });
  // the statue's pedestal
  { const g = grp(CX, 0, -2); put(tbox(2.8, 1.0, 1.7, 1), MM.granite, 0, 0.5, 0, g); put(tbox(3.0, 0.12, 1.9, 1), MM.stoneD, 0, 1.0, 0, g); plane(1.4, 0.4, MM.plaque2, 0, 0.5, 0.86, 0, g); }
  for (const s of [-1, 1]) for (let z = -16; z <= 14; z += 7) tree(CX + s * (6 + rW()), z, 7, MM.ginkgo, MM.ginkgo2);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(tbox(3, 0.8, 0.8, 1), MM.hedge, CX + s * (13 + i * 3.2), 0.4, -18); }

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
const lampOff = new THREE.Color('#c8c0a8'), lampOn = new THREE.Color('#ffe8a0'), winOff = new THREE.Color('#2e3e50'), winOn = new THREE.Color('#ffd890');
function worldState(S, f) {
  waterU.t.value = f / 30;
  trainG.position.x = S.trainX ?? 18;
  MM.lamp.color.copy(lampOff).lerp(lampOn, S.lamps ?? 0);
  MM.window.color.copy(winOff).lerp(winOn, S.window ?? 0);
  statueG.visible = !!S.statue; const v = S.veil ?? 0; sheet.visible = v < 0.98; sheet.position.y = 1.86 + v * v * 4; sheet.scale.setScalar(1 - v * 0.5); sheet.rotation.y = v * 2;
  bunting.forEach((b) => { b.visible = !!S.festive; });
}
