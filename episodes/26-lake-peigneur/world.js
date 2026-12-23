// ================= 26 Lake Peigneur (1980): a shallow Louisiana lake, an oil rig on top, a salt mine far below =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0.
// SURFACE at x 0: the bayou lake with the drilling rig and barges; drains into a giant whirlpool, then a waterfall pours in.
// CUTAWAY at x 360: a cross-section - the shallow lake and rig on top, the drill pipe, and the hollow salt mine far below.
// PORTAL  at x 720: a timbered mine entrance in a sunny hillside, where the miners walk out.
// Animation is driven per-frame from the frame number in worldState (drain, vortex, rig sink, flooding, waterfall).
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1980);
let clouds = [], drips = [], barges = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#1f4a5a') }, shal: { value: new THREE.Color('#35708f') }, glint: { value: new THREE.Color('#cfe8ec') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 800) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.12 + r() * 0.2; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const strataTex = () => { const [c, g] = cv2(256, 256), r = P.rng(21); const bands = ['#6a5330', '#5c4628', '#73603a', '#514022', '#6a5838'];
  let y = 0, i = 0; while (y < 256) { const h = 18 + r() * 26; g.fillStyle = bands[i % bands.length]; g.fillRect(0, y, 256, h);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 256, 2); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(r() * 256, y + r() * h, 2, 2); } y += h; i++; } return c; };
const waterTex = (base) => { const [c, g] = cv2(256, 256), r = P.rng(41); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(220,240,238,0.18)'; g.lineWidth = 2; const y = r() * 256; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.1 + i) * 3); g.stroke(); } return c; };
const saltTex = () => { const [c, g] = cv2(256, 256), r = P.rng(31); g.fillStyle = '#e8e4da'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = ['#d6d0c2', '#f4f1ea', '#cfc7b6'][i % 3]; g.globalAlpha = 0.3 + r() * 0.4; const s = 3 + r() * 7; g.fillRect(r() * 256, r() * 256, s, s); } g.globalAlpha = 1; return c; };
const grassTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#566c36'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1000; i++) { g.strokeStyle = ['#44561f', '#6a8040', '#3c4a24'][i % 3]; g.lineWidth = 1.4; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 4); g.stroke(); } return c; };
const spiralTex = () => { const [c, g] = cv2(256, 256); g.clearRect(0, 0, 256, 256); g.translate(128, 128); g.lineCap = 'round';
  for (let s = 0; s < 3; s++) { g.beginPath(); for (let a = 0; a < Math.PI * 7; a += 0.2) { const rr = 5 + a * 5.2; const x = Math.cos(a + s * 2.1) * rr, y = Math.sin(a + s * 2.1) * rr; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.strokeStyle = 'rgba(230,245,240,0.6)'; g.lineWidth = 6; g.stroke(); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.font = FONT(sub ? 64 : 84, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 96 : 128);
  if (sub) { g.font = FONT(38, 'bold'); g.fillText(sub, 256, 178); } return c; };

// ---------- materials ----------
const MM = {
  grass: texM(grassTex(), 30, 30), mud: texM(noiseTex('#6a5330', ['#55421f', '#79633a'], 9), 10, 10), bank: toon({ color: '#6a5736' }),
  earthF: texM(strataTex(), 3, 3), rock: toon({ color: '#5a4a36' }),
  salt: texM(saltTex(), 3, 3), saltD: toon({ color: '#b8b2a2' }),
  water: texM(waterTex('#35708f'), 8, 8), waterD: toon({ color: '#1f4a5a' }), waterB: texM(waterTex('#3f94b4'), 6, 6), foam: toon({ color: '#e4f2ee' }),
  void: toon({ color: '#171b1f' }), voidB: toon({ color: '#23272d' }),
  steel: toon({ color: '#8a929c' }), steelD: toon({ color: '#4a4e55' }), girder: toon({ color: '#c06a1f' }), girderD: toon({ color: '#7a4512' }),
  pipe: toon({ color: '#6a6e74' }), deck: toon({ color: '#7a6244' }), hull: toon({ color: '#394049' }), rust: toon({ color: '#8a5a2a' }),
  cyp: toon({ color: '#49683f' }), cypD: toon({ color: '#36502f' }), trunk: toon({ color: '#5a4634' }), moss: toon({ color: '#879a78' }),
  post: toon({ color: '#5a4634' }), lamp: toon({ color: '#f4d66a' }), beam: toon({ color: '#6a4f30' }), beamD: toon({ color: '#3f2e1a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const disc = (r, mat, x, y, z, parent = world) => { const m = put(new THREE.CircleGeometry(r, 44), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const cyl = (r0, r1, h, n = 14, open = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, open);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 18, 12), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z = 0, d = 240) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
/** a tall bald-cypress */
const cypress = (x, z, h = 10, parent = world) => { put(cyl(0.5, 0.2, h * 0.5, 7), MM.trunk, x, h * 0.25, z, parent);
  for (let i = 0; i < 4; i++) { const t = i / 4; put(new THREE.ConeGeometry((0.9 - t * 0.55) * h * 0.26, h * 0.3, 8), i % 2 ? MM.cypD : MM.cyp, x, h * (0.5 + t * 0.17), z, parent); }
  for (const s of [-1, 1]) put(cyl(0.14, 0.02, h * 0.3, 5), MM.moss, x + s * h * 0.12, h * 0.55, z + 0.3, parent); };
/** a steel lattice derrick, H tall, square base 2*b0 tapering to 2*b1 */
const derrick = (g, H, b0, b1) => { const ang = Math.atan2(b0 - b1, H);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = put(tbox(0.24, H + 0.3, 0.24, 1), MM.girder, sx * b0, H / 2, sz * b0, g); leg.rotation.z = sx * ang; leg.rotation.x = -sz * ang; }
  for (let k = 1; k <= 4; k++) { const y = k * (H / 5), r = b0 + (b1 - b0) * (y / H);
    for (const s of [-1, 1]) { put(tbox(r * 2, 0.11, 0.11, 1), MM.girderD, 0, y, s * r, g); put(tbox(0.11, 0.11, r * 2, 1), MM.girderD, s * r, y, 0, g); }
    for (const [a, b] of [[-1, 1], [1, -1]]) put(tbox(r * 2.5, 0.09, 0.09, 1), MM.girderD, 0, y - H / 10, a * r, g).rotation.y = b * 0.72; }
  put(tbox(b1 * 2 + 0.7, 0.9, b1 * 2 + 0.7, 1), MM.steelD, 0, H + 0.4, 0, g); put(cyl(0.12, 0.12, 1.8, 6), MM.steel, 0, H + 1.6, 0, g); };

// ================= SURFACE (x 0): the lake =================
land(-130, 130, MM.grass, 44, 300);
{ // the mud crater bowl under the lake (revealed as it drains)
  put(cyl(46, 3, 15, 40), MM.mud, 0, -7.4, 0); put(cyl(3, 0.5, 3, 16), MM.void, 0, -14.2, 0);
  // the lake water: an opaque disc (above the bowl rim) that shrinks and lowers as it drains
  const lakeWater = grp(0, 0, 0); disc(47, MM.water, 0, 0.35, 0, lakeWater); put(new THREE.RingGeometry(46, 48.5, 48), MM.foam, 0, 0.36, 0, lakeWater).rotation.x = -Math.PI / 2;
  // the whirlpool
  const vortex = grp(0, 0, 0); vortex.visible = false; put(cyl(14, 1.0, 12, 30, true), MM.waterD, 0, -5.4, 0, vortex);
  const spiral = disc(16, toon({ map: clampTex(spiralTex()), transparent: true, opacity: 0.9 }), 0, 0.55, 0, vortex); spiral.name = 'spiral';
  const refill = grp(0, 0, 0); refill.visible = false; disc(30, MM.waterB, 0, 0, 0, refill);
  world.userData.lakeWater = lakeWater; world.userData.vortex = vortex; world.userData.spiral = spiral; world.userData.refill = refill;
  // the drilling rig in the lake
  const rig = grp(13, 0, 9, -0.1); world.userData.rig = rig;
  { put(tbox(6, 0.5, 6, 1), MM.deck, 0, 0.35, 0, rig); for (const [sx, sz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) put(cyl(0.26, 0.26, 2.0, 8), MM.hull, sx, -0.6, sz, rig);
    derrick(rig, 12, 2.1, 0.7); put(cyl(0.24, 0.24, 13, 8), MM.pipe, 0, 6.8, 0, rig); }
  // barges
  for (let i = 0; i < 3; i++) { const a = 1.0 + i * 2.0, bx = Math.cos(a) * 24, bz = Math.sin(a) * 18;
    const b = grp(bx, -0.05, bz, a); put(tbox(7, 1.2, 2.6, 1), MM.hull, 0, 0.1, 0, b); put(tbox(6.4, 0.3, 2.2, 1), MM.deck, 0, 0.8, 0, b); put(tbox(1.6, 1.4, 1.6, 1), MM.rust, 1.8, 1.6, 0, b);
    barges.push({ g: b, a0: a, r0: Math.hypot(bx, bz) }); }
  // the bayou shore behind, cypress
  for (const [x, z, h] of [[-34, -26, 12], [30, -28, 13], [-50, -20, 10], [46, -22, 11], [-14, -34, 9], [16, -36, 10], [58, -14, 9], [-60, -12, 9], [2, -40, 11]]) cypress(x, z, h);
  // the canal channel cut into the left shore (the Gulf pours back through it toward the crater)
  { const g = grp(-60, 0, 0); put(tbox(34, 1.6, 9, 2), MM.bank, 0, -0.3, 0, g); put(tbox(34, 0.3, 6, 1), MM.waterB, 0, 0.6, 0, g);
    for (const s of [-1, 1]) put(tbox(34, 1.8, 1.8, 1), MM.rock, 0, 0.4, s * 4.4, g); }
  // the waterfall: a tall bright sheet pouring off the rim into the crater (shown late), facing the camera
  const fall = grp(-40, 0, 2); fall.visible = false; world.userData.fall = fall;
  { const sheet = put(new THREE.PlaneGeometry(14, 24), MM.waterB, 0, -6, 0, fall); sheet.rotation.set(-1.15, 0.5, 0); sheet.name = 'sheet';
    for (let i = 0; i < 5; i++) put(tbox(1.4, 22, 0.3, 1), MM.foam, -5 + i * 2.5, -6, 0.3, fall).rotation.set(-1.15, 0.5, 0);
    disc(7, MM.foam, 6, -13.4, 4, fall); }
  signPlane(12, 2.6, 'LAKE PEIGNEUR', '#1f3a2c', '#f0e4c0', 'LOUISIANA  1980', 2, 7.5, -34, 0);
}

// ================= CUTAWAY (x 360): the cross-section =================
const CX = 360;
{ const g = grp(CX, 0, 0);
  put(tbox(50, 27, 20, 3), MM.earthF, 0, -13.2, -6, g);                                   // the earth block
  const secLake = grp(0, 0, 0, 0, g); world.userData.secLake = secLake;                    // the shallow lake on top, in section
  put(tbox(50, 1.7, 20.2, 1), MM.water, 0, 0.85, -5.9, secLake); put(tbox(50, 0.25, 0.5, 1), MM.foam, 0, 1.6, 4.1, secLake);
  // the hollow salt mine, carved low
  put(tbox(32, 7.4, 1.3, 1), MM.void, 0, -16, 3.7, g);
  for (let i = -2; i <= 2; i++) put(cyl(0.95, 0.95, 6.4, 10), MM.salt, i * 6.6, -16, 4.1, g);
  put(tbox(33, 0.6, 1.5, 1), MM.saltD, 0, -19.6, 4.1, g); put(tbox(33, 0.6, 1.5, 1), MM.saltD, 0, -12.4, 4.1, g);
  // the rig + drill pipe punching down
  const dg = grp(5, 0.5, 4.2, 0, g); derrick(dg, 6, 1.0, 0.4); put(tbox(3, 0.4, 1.0, 1), MM.deck, 0, 0.1, 0, dg);
  put(cyl(0.18, 0.18, 21, 8), MM.pipe, 5, -6.5, 4.2, g);                                   // the long drill string
  const hole = grp(5, 0, 4.3, 0, g); hole.visible = false; world.userData.hole = hole;     // water column through the hole
  put(tbox(1.8, 18, 0.6, 1), MM.waterB, 0, -8, 0, hole); disc(1.5, MM.foam, 0, -0.1, 0.2, hole);
  const flood = grp(0, 0, 0, 0, g); flood.visible = false; world.userData.flood = flood;   // cavern flood rising at the end
  put(tbox(32, 6.6, 1.1, 1), MM.waterB, 0, -16.2, 4.0, flood);
  signPlane(8.4, 1.9, 'SALT MINE', '#1a1d22', '#e8e4da', '1,500 FT DOWN', -3, -16, 4.7, 0, g);
  signPlane(5.2, 1.3, '10 FT', '#1f3a2c', '#f0e4c0', '', -19, 2.0, 4.4, 0, g);
}

// ================= PORTAL (x 720): the mine entrance in a sunny hillside =================
const PX = 720;
land(PX - 70, PX + 70, MM.grass, 2, 160);
{ const g = grp(PX, 0, 0);
  ball(13, MM.grass, 0, 1, -10, 1.9, 0.5, 1.1, g);                                          // a low hillside mound behind the portal
  for (const s of [-1, 1]) put(tbox(1.2, 6.0, 1.3, 1), MM.beam, s * 3.4, 3.0, 1, g);         // the timbered frame
  put(tbox(8.4, 1.0, 1.5, 1), MM.beamD, 0, 6.2, 1, g);
  put(tbox(5.8, 5.6, 1.2, 1), MM.void, 0, 2.8, 1.3, g); put(tbox(5.8, 3.0, 2.6, 1), MM.voidB, 0, 2.8, -0.2, g);  // the dark tunnel mouth
  put(new THREE.SphereGeometry(0.3, 10, 8), MM.lamp, 0, 5.6, 1.9, g); put(cyl(0.6, 0.5, 1.2, 10), MM.rust, 4.6, 0.6, 1.6, g);  // a lamp + an ore-cart drum
}
for (const [x, z, h] of [[PX - 24, 8, 10], [PX + 26, 6, 11], [PX + 34, 16, 9], [PX - 34, 14, 9]]) cypress(x, z, h);

// ---------- clouds + rain drips ----------
{ const r = P.rng(80);
  for (let i = 0; i < 8; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 360; const g2 = c.getContext('2d');
    for (let k = 0; k < 6; k++) { g2.fillStyle = k % 2 ? 'rgba(176,184,194,0.9)' : 'rgba(198,206,216,0.9)'; g2.beginPath(); g2.arc(130 + k * 62, 230 + (k % 2) * 24, 66 + (k % 3) * 18, 0, 7); g2.fill(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 820 + r() * 320; m.position.set(360 + Math.cos(a) * d, 300 + r() * 130, Math.sin(a) * d); m.scale.setScalar(220 + r() * 150);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }
{ for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), new THREE.MeshBasicMaterial({ color: '#b6c4cf', transparent: true, opacity: 0.4, fog: false }));
    s.userData.ndSkip = true; scene.add(s); drips.push({ m: s, dx: -22 + rW() * 44, y0: rW() * 16, z: -10 + rW() * 26, sp: 8 + rW() * 4 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const cam = W.cx ?? 0, t = f / 30, wet = W.rain ?? 0.5;
  const drain = R(f, 648, 858), vortex = R(f, 646, 712), rigSink = R(f, 668, 775), bargeSink = R(f, 720, 852);
  const holeGrow = R(f, 470, 641), floodMine = R(f, 520, 641), secDrain = R(f, 980, 1120);
  const fall = R(f, 1039, 1120), refillK = R(f, 1050, 1158), caveRise = R(f, 1175, 1256), spin = t;
  const U = world.userData;
  if (U.lakeWater) { const s = 1 - 0.82 * drain; U.lakeWater.scale.set(s, 1, s); U.lakeWater.position.y = -0.0 - drain * 11.5; }
  if (U.vortex) { U.vortex.visible = vortex > 0.02; U.vortex.scale.setScalar(0.4 + 0.7 * vortex); U.vortex.rotation.y = -spin * 2.4; U.vortex.position.y = 0.0 - drain * 9.0; }
  if (U.spiral) U.spiral.rotation.z = spin * 2.8;
  if (U.rig) { U.rig.rotation.z = -rigSink * 0.8; U.rig.rotation.x = rigSink * 0.5; U.rig.position.y = -rigSink * 13; U.rig.rotation.y = -0.1 - rigSink * spin * 0.5;
    U.rig.position.x = 13 - rigSink * 9; U.rig.position.z = 9 - rigSink * 5; }
  for (const b of barges) { const k = bargeSink, ang = b.a0 + spin * 0.7 * k, rr = b.r0 * (1 - 0.82 * k); b.g.position.set(Math.cos(ang) * rr, -0.05 - k * 12, Math.sin(ang) * rr); b.g.rotation.y = ang + k * 2; b.g.rotation.z = k * 0.7; }
  if (U.refill) { U.refill.visible = refillK > 0.01; U.refill.scale.setScalar(0.5 + 0.5 * refillK); U.refill.position.y = -11 + refillK * 8; }
  if (U.fall) { U.fall.visible = fall > 0.01; const sh = U.fall.children[0]; if (sh) sh.scale.set(1, 0.2 + fall, 1); }
  if (U.hole) { U.hole.visible = holeGrow > 0.02; U.hole.scale.x = 0.2 + holeGrow * 1.3; const col = U.hole.children[0]; if (col && col.material) col.material.opacity = 1; }
  if (U.secLake) { U.secLake.position.y = -secDrain * 2.0; U.secLake.scale.y = 1 - 0.7 * secDrain; }
  if (U.flood) { U.flood.visible = caveRise > 0.02; U.flood.scale.y = 0.15 + caveRise; U.flood.position.y = -2.7 * (1 - caveRise); }
  for (let i = 0; i < drips.length; i++) { const s = drips[i]; let y = (s.y0 - t * s.sp) % 16; if (y < 0) y += 16;
    s.m.position.set(cam + s.dx, y, s.z); s.m.material.opacity = 0.4 * wet; s.m.visible = wet > 0; }
}
