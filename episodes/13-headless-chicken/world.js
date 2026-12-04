// ================= 13 Mike the Headless Chicken: a Fruita, Colorado farm (1945), a sideshow tent, the town festival today =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground level DECK = 0.
// FARM at the origin: a white clapboard farmhouse at (-6, -8) with a porch facing +z (porch floor top y 0.4, edge z -2.8, a bench at (-5.2, -4.9)),
//   a red barn at (8, -12), the chopping block at (0.6, -1.4) (top y 0.62), a chicken coop at (4.2, -3.5), a farm sign "FRUITA, COLO." at (-2.4, 1.6),
//   a wooden fence, cottonwoods, and the red-rock mesas of the Colorado National Monument behind.
// SIDESHOW at x 80: a striped tent (centre (80, -6), radius 5) with a banner over the entrance facing +z, a little stage table in front of the
//   entrance at (80, -0.1) (top y 0.92), rope posts at z 1.6, a ticket booth at (76.6, 2).
// TOWN at x -80: Fruita's main street today along z, shopfronts at x -80 +/- 8, bunting overhead, a banner across the street at z -12,
//   and a statue of Mike on a plinth at (-80, -6) (top of plinth y 1.28).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const SANS = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1945);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const clapTex = (col = '#f2eee4') => { const [c, g] = cv2(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(80,70,60,.22)'; g.fillRect(0, y + 13, 256, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, 256, 3); } return c; };
const barnTex = () => { const [c, g] = cv2(256, 256), r = P.rng(6); g.fillStyle = '#a8382e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${60 + r() * 30},10,10,.35)`; g.fillRect(i * 16, 0, 2, 256); g.fillStyle = `rgba(255,200,180,${r() * 0.08})`; g.fillRect(i * 16 + 3, 0, 12, 256); } return c; };
const signTex = (lines, sizes, bg = '#e9d6a4', fg = '#3b2a1c', W = 1024, Hh = 512, font = FONT) => { const [c, g] = cv2(W, Hh), r = P.rng(9); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(90,60,30,${.03 + r() * .06})`; g.beginPath(); g.ellipse(r() * W, r() * Hh, 20 + r() * 60, 3 + r() * 8, 0, 0, 7); g.fill(); }
  g.strokeStyle = fg; g.lineWidth = 22; g.strokeRect(12, 12, W - 24, Hh - 24); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = font(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 6); }); return c; };
/** red-rock mesa: banded sandstone */
const rockTex = () => { const [c, g] = cv2(256, 256), r = P.rng(17); for (let y = 0; y < 256; y += 8) { g.fillStyle = `hsl(${12 + r() * 10},${45 + r() * 15}%,${42 + r() * 14}%)`; g.fillRect(0, y, 256, 8); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(60,20,10,.18)'; g.fillRect(r() * 256, r() * 256, 2, 10 + r() * 30); } return c; };
/** sideshow tent stripes */
const stripeTex = (a = '#c8282b', b = '#f4eee0') => { const [c, g] = cv2(256, 64); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, 64); } return c; };
/** the sideshow banner: SEE MIKE / THE HEADLESS CHICKEN / 25c */
const bannerTex = () => { const [c, g] = cv2(1024, 512); g.fillStyle = '#f2d860'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#8a1e1e'; g.lineWidth = 24; g.strokeRect(12, 12, 1000, 488);
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#c8282b' : '#2a4a8a'; g.beginPath(); g.arc(40 + i * 37.6, 40, 10, 0, 7); g.fill(); g.beginPath(); g.arc(40 + i * 37.6, 472, 10, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a1e1e'; g.font = SANS(92, '900'); g.fillText('SEE MIKE', 512, 130);
  g.fillStyle = '#2a2014'; g.font = SANS(62, '900'); g.fillText('THE HEADLESS CHICKEN', 512, 250); g.fillStyle = '#2a4a8a'; g.font = SANS(64, 'bold'); g.fillText('ALIVE!  ONLY 25¢', 512, 370); return c; };
/** the festival banner across the street */
const festTex = () => { const [c, g] = cv2(1024, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#e8402a'; g.fillRect(0, 0, 1024, 28); g.fillRect(0, 228, 1024, 28);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8402a'; g.font = SANS(60, '900'); g.fillText('MIKE THE HEADLESS', 512, 92); g.fillStyle = '#2a2a3a'; g.font = SANS(66, '900'); g.fillText('CHICKEN FESTIVAL', 512, 168); return c; };
const shopTex = (sign, col, signBg = '#f4efe2', signFg = '#2a2a3a') => { const [c, g] = cv2(512, 512); g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 12) for (let x = (y / 12) % 2 * 14; x < 512; x += 28) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(x, y, 26, 10); }
  g.fillStyle = signBg; g.fillRect(40, 60, 432, 90); g.strokeStyle = signFg; g.lineWidth = 6; g.strokeRect(40, 60, 432, 90); g.fillStyle = signFg; g.font = SANS(sign.length > 10 ? 44 : 58); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 256, 107);
  g.fillStyle = '#8ab0c8'; g.fillRect(40, 220, 432, 160); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(60, 230, 120, 12); g.strokeStyle = '#f4efe2'; g.lineWidth = 8; g.strokeRect(40, 220, 432, 160);
  g.fillStyle = ['#c8282b', '#2a6a4a', '#2a4a8a'][sign.length % 3]; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(40 + i * 54, 190); g.lineTo(94 + i * 54, 190); g.lineTo(67 + i * 54, 216); g.fill(); }
  g.fillStyle = '#3a2a20'; g.fillRect(212, 400, 88, 112); return c; };

// ---------- materials ----------
const MM = {
  grass: texM(P.grass(6), 90, 90), dirt: texM(P.dirt(7), 3, 3), clap: texM(clapTex(), 2, 1), barn: texM(barnTex(), 3, 2), shingle: toon({ color: '#4a4448' }), roofR: toon({ color: '#6a3a32' }),
  door: toon({ color: '#4a3020' }), win: toon({ color: '#2b3a4a' }), trim: toon({ color: '#f6f2ea' }), planks: texM(P.planks(21), 2, 1), post: toon({ color: '#7a5434' }), rail: toon({ color: '#8a6a48' }),
  leaf: toon({ color: '#7aa24a' }), leaf2: toon({ color: '#6a9a3a' }), trunk: toon({ color: '#6a5040' }), stump: toon({ color: '#9a7a54' }), stumpTop: toon({ color: '#d8b888' }), iron: toon({ color: '#4a4a50' }),
  rock: texM(rockTex(), 2, 2), rockTop: toon({ color: '#b86a48' }), sage: toon({ color: '#8a9a6a' }), brass: toon({ color: '#c8a24a' }), dark: toon({ color: '#2a1e1a' }),
  sign: new THREE.MeshToonMaterial({ gradientMap: grad, map: clampTex(signTex(['FRUITA, COLO.', '1945'], [110, 170])), side: THREE.DoubleSide }),
  stripe: texM(stripeTex(), 6, 1), stripeB: texM(stripeTex('#2a4a8a', '#f4eee0'), 2, 1), banner: toon({ map: clampTex(bannerTex()), side: THREE.DoubleSide }), cloth: toon({ color: '#c8282b' }),
  fest: toon({ map: clampTex(festTex()), side: THREE.DoubleSide }), road: toon({ color: '#5a5a60' }), walk: toon({ color: '#c8c0b0' }), bronze: toon({ color: '#9a7a4a' }), stone: toon({ color: '#c8c0b4' }),
  coop: toon({ color: '#d8c8a0' }), straw: toon({ color: '#e0c070' }), lamp: toon({ color: '#fff4d0' }),
};
const SHOPS = [['HARDWARE', '#c8a888'], ['DINER', '#e8d8b0'], ['BAKERY', '#d8b8a0'], ['BOOKS', '#b8c8b0'], ['ANTIQUES', '#c8b0a0'], ['COFFEE', '#a8b8c8'], ['GIFTS', '#e0c8a8'], ['BIKES', '#b8b8c8']];
MM.shops = SHOPS.map(([s, c]) => toon({ map: clampTex(shopTex(s, c)) }));
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const tree = (x, z, h = 7) => { const g = grp(x, 0, z); put(cyl(0.24, 0.34, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 4; k++) put(new THREE.SphereGeometry(h * (0.2 + rW() * 0.08), 12, 9), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.35, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.35, g); return g; };
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
/** a mesa: a flat-topped banded block with a sloping skirt */
const mesa = (x, z, w, h, d, ry = 0) => { const g = grp(x, 0, z, ry); put(tbox(w, h, d, 6), MM.rock, 0, h / 2, 0, g); put(box(w * 1.02, 2, d * 1.02), MM.rockTop, 0, h, 0, g, { cast: false });
  const sk = put(cyl(Math.max(w, d) * 0.62, Math.max(w, d) * 0.85, h * 0.45, 8), MM.rock, 0, h * 0.22, 0, g, { cast: false }); sk.scale.z = d / w; return g; };

// ---------- ground and backdrop ----------
flat(3000, 3000, MM.grass, 0, -0.02, 0);
for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, d = 700 + rW() * 200, r = 150 + rW() * 120; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.8, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.5; }
// the red-rock mesas behind the farm (and the town)
for (const [x, z, w, h, d, ry] of [[-160, -620, 200, 34, 80, 0.1], [90, -680, 260, 42, 100, -0.1], [330, -600, 160, 30, 80, 0.3], [-400, -560, 150, 28, 80, -0.3]]) mesa(x, z, w, h, d, ry);

// ================= the farm (origin) =================
// the farmhouse with its porch
{ const g = grp(-6, 0, -8); put(tbox(7, 3.4, 5.6, 2), MM.clap, 0, 1.7, 0, g); gable(7.6, 2.4, 6.2, MM.roofR, 0, 3.4, 0, g);
  put(box(1.0, 2.1, 0.08), MM.door, 1.2, 1.05, 2.82, g, { cast: false });
  for (const x of [-2.0, -0.4]) { put(box(0.9, 1.1, 0.08), MM.win, x, 1.8, 2.82, g, { cast: false }); put(box(1.04, 0.1, 0.1), MM.trim, x, 1.22, 2.86, g, { cast: false }); }
  put(tbox(7.4, 0.4, 2.4, 1), MM.planks, 0, 0.2, 4.0, g); put(tbox(7.6, 0.12, 2.6, 1), MM.shingle, 0, 2.7, 4.1, g).rotation.x = 0.1;
  for (const x of [-3.5, -1.2, 1.2, 3.5]) put(cyl(0.08, 0.08, 2.3, 6), MM.trim, x, 1.5, 5.1, g);
  put(tbox(1.6, 0.08, 0.5, 1), MM.planks, 0.8, 0.85, 3.1, g); for (const x of [0.1, 1.5]) put(tbox(0.08, 0.45, 0.4, 1), MM.planks, x, 0.62, 3.1, g); }   // the bench at (-5.2, -4.9), seat y 0.89
// the red barn
{ const g = grp(8, 0, -12, -0.35); put(tbox(7, 4.6, 9, 2), MM.barn, 0, 2.3, 0, g); gable(7.8, 2.8, 9.4, MM.shingle, 0, 4.6, 0, g);
  put(box(0.08, 3.2, 2.6), MM.door, 3.52, 1.6, 0, g, { cast: false }); for (const s of [-1, 1]) put(box(0.1, 3.2, 0.12), MM.trim, 3.56, 1.6, s * 1.3, g, { cast: false }); }
// the chopping block (a stump)
const BX = 0.6, BZ = -1.4;
{ put(cyl(0.34, 0.4, 0.6, 14), MM.stump, BX, 0.3, BZ); put(cyl(0.34, 0.34, 0.03, 14), MM.stumpTop, BX, 0.61, BZ); }
// the chicken coop with a little ramp
{ const g = grp(4.2, 0, -3.5, -0.4); put(tbox(2.2, 1.4, 1.8, 1), MM.coop, 0, 1.0, 0, g); gable(2.5, 0.8, 2.1, MM.roofR, 0, 1.7, 0, g);
  for (const [x, z] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) put(cyl(0.05, 0.05, 0.3, 6), MM.post, x, 0.15, z, g);
  put(box(0.5, 0.5, 0.06), MM.door, 0.4, 0.85, 0.92, g, { cast: false }); const r = put(tbox(0.4, 0.04, 1.0, 1), MM.planks, 0.4, 0.2, 1.3, g); r.rotation.x = 0.5;
  flat(3.4, 2.6, MM.straw, 0, 0.02, 1.8, g); }
// the farm sign
const signG = grp(-2.4, 0, 1.6, 0.3); for (const x of [-0.85, 0.85]) put(cyl(0.07, 0.07, 2.4, 6), MM.post, x, 1.2, 0, signG); put(new THREE.PlaneGeometry(2.0, 1.0), MM.sign, 0, 1.85, 0.08, signG, { cast: false });
// a fence along the yard, cottonwoods, sagebrush
{ for (let x = -16; x <= 16; x += 2.4) put(cyl(0.06, 0.07, 1.2, 6), MM.post, x, 0.6, 3.4);
  for (const y of [0.45, 0.95]) { const r = put(cyl(0.04, 0.04, 32, 5), MM.rail, 0, y, 3.4); r.rotation.z = Math.PI / 2; } }
for (const [x, z, h] of [[-12, -4, 8], [-13, -14, 9], [14, -6, 7], [18, -16, 9], [-20, -24, 8], [24, -30, 9], [-4, -26, 8], [6, -32, 9]]) tree(x, z, h);
for (let i = 0; i < 60; i++) { const x = (rW() - 0.5) * 120, z = -20 - rW() * 80; const s = put(new THREE.SphereGeometry(0.5 + rW() * 0.5, 8, 6), MM.sage, x, 0.2, z, world, { cast: false }); s.scale.y = 0.6; }

// ================= the sideshow (x 80) =================
const TX = 80;
{ flat(30, 30, MM.dirt, TX, 0.01, -4);
  const g = grp(TX, 0, -6); put(cyl(5, 5, 3.4, 24), MM.stripe, 0, 1.7, 0, g); put(new THREE.ConeGeometry(5.6, 3.6, 24), MM.stripe, 0, 5.2, 0, g); put(cyl(0.08, 0.08, 1.6, 6), MM.post, 0, 7.6, 0, g);
  put(new THREE.PlaneGeometry(0.8, 0.5), MM.cloth, 0.4, 8.1, 0, g, { cast: false });
  // the entrance (a dark doorway) and the banner above it on two poles
  put(box(2.4, 2.6, 0.1), MM.dark, 0, 1.3, 4.98, g, { cast: false }); plane(4.2, 2.1, MM.banner, 0, 4.4, 5.7, 0, g);
  for (const x of [-2.2, 2.2]) put(cyl(0.08, 0.08, 5.2, 6), MM.post, x, 2.6, 5.25, g);
  // the stage table out front (top y 0.92 at (80, -0.1))
  put(tbox(1.4, 0.08, 0.8, 1), MM.planks, 0, 0.88, 5.9, g); put(tbox(1.3, 0.84, 0.7, 1), MM.stripeB, 0, 0.42, 5.9, g);
  // rope posts and a rope
  for (const x of [-3, -1.5, 1.5, 3]) put(cyl(0.05, 0.06, 0.9, 6), MM.brass, x, 0.45, 7.6, g);
  const rope = put(cyl(0.025, 0.025, 6, 5), MM.cloth, 0, 0.82, 7.6, g); rope.rotation.z = Math.PI / 2;
  // the ticket booth
  const b = grp(-3.6, 0, 8.0, 0.3, g); put(tbox(1.4, 2.2, 1.2, 1), MM.stripeB, 0, 1.1, 0, b); put(box(1.0, 0.7, 0.06), MM.dark, 0, 1.4, 0.62, b, { cast: false }); gable(1.7, 0.6, 1.5, MM.cloth, 0, 2.2, 0, b); }
for (const [x, z, h] of [[TX - 14, -14, 8], [TX + 13, -12, 9], [TX + 16, 4, 7], [TX - 16, 2, 8]]) tree(x, z, h);

// ================= Fruita today (x -80) =================
const FX0 = -80;
const bunting = [];
{ flat(10, 80, MM.road, FX0, 0.01, -20); for (const s of [-1, 1]) flat(3, 80, MM.walk, FX0 + s * 6.5, 0.05, -20);
  let k = 0; for (const s of [-1, 1]) for (let z = 4; z > -56; z -= 8) { const g = grp(FX0 + s * 8, 0, z - 4, -s * Math.PI / 2); const h = 5.5 + (k % 3) * 1.2;
    put(tbox(7.8, h, 6, 1), MM.walk, 0, h / 2, -3, g); plane(7.8, h, MM.shops[k % 8], 0, h / 2, 0.02, 0, g); k++; }
  // the banner across the street and bunting
  for (const s of [-1, 1]) put(cyl(0.1, 0.1, 6.5, 8), MM.iron, FX0 + s * 5.2, 3.25, -12);
  plane(8.6, 2.15, MM.fest, FX0, 5.2, -12);
  const cols = ['#e8402a', '#f2c030', '#2a8ac8', '#3aa85a', '#ffffff'].map((c) => toon({ color: c }));
  for (let j = 0; j < 4; j++) { const z = -2 - j * 9; for (let i = 0; i < 14; i++) { const x = FX0 - 6.5 + i, y = 5.6 - Math.sin(i / 13 * Math.PI) * 0.8;
    const fl = put(new THREE.ConeGeometry(0.22, 0.4, 3), cols[(i + j) % 5], x, y, z, world, { cast: false }); fl.rotation.x = Math.PI; bunting.push(fl); } }
  // Mike's statue: a stone plinth with a bronze rooster (headless) on top
  put(tbox(1.4, 1.2, 1.4, 1), MM.stone, FX0, 0.6, -6); put(tbox(1.6, 0.12, 1.6, 1), MM.stone, FX0, 1.22, -6);
  const st = grp(FX0, 1.28, -6, 0.5); const body = put(new THREE.SphereGeometry(0.42, 16, 12), MM.bronze, 0, 0.55, 0, st); body.scale.set(1.2, 0.85, 0.8);
  put(cyl(0.12, 0.16, 0.45, 10), MM.bronze, 0.38, 0.95, 0, st).rotation.z = -0.4;
  const tail = put(new THREE.ConeGeometry(0.28, 0.7, 8), MM.bronze, -0.5, 0.85, 0, st); tail.rotation.z = 0.9;
  for (const z of [-0.12, 0.12]) put(cyl(0.035, 0.035, 0.4, 6), MM.bronze, 0.05, 0.2, z, st);
  for (const [x, z] of [[FX0 - 4.8, 2], [FX0 + 4.8, -8], [FX0 - 4.8, -22], [FX0 + 4.8, -30]]) { put(cyl(0.06, 0.08, 4, 6), MM.iron, x, 2, z); put(new THREE.SphereGeometry(0.22, 10, 8), MM.lamp, x, 4.1, z); } }

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  bunting.forEach((b, i) => { b.rotation.z = Math.sin(f * 0.15 + i * 0.7) * 0.25; });
}
