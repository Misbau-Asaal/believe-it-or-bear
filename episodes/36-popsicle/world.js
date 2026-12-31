// ================= 36 Popsicle (Frank Epperson, 1905): a kid's forgotten drink froze overnight into the Popsicle =================
// PORCH at x 0:   a wooden back porch + yard. A cup of soda with a stirring stick is left on a side table; it freezes overnight
//                 (dusk -> night/frost -> morning lighting, set per-shot in story.js) and the frozen pop slides out.
// HOME at x 300:  a cosy 1920s kitchen where grown Frank's kids rename it "Pop's sicle".
// SUMMER at x 600: a bright sunny yard - a giant popsicle hero for the payoff + the 1924 patent.
// Props toggled in worldState: the liquid cup (dusk), the frosted frozen cup (night/morning), the frozen pop that slides out.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], frost = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3a4a52') }, shal: { value: new THREE.Color('#4a5a62') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const plankTex = (base, seam) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = seam; g.lineWidth = 3; for (let y = 0; y <= 128; y += 21) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; for (let y = 6; y < 128; y += 21) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 2, 90, y - 2, 128, y); g.stroke(); } return c; };
const clapTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; for (let y = 0; y <= 128; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const grassTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = (i * 53) % 128, y = (i * 29) % 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5); g.stroke(); } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const paperTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 2; for (let x = 16; x < 128; x += 24) for (let y = 16; y < 128; y += 24) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.stroke(); } return c; };
const docTex = () => { const [c, g] = cv2(256, 320); g.fillStyle = '#efe7cf'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#8a7a52'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 300); g.fillStyle = '#5a4a2a'; g.font = FONT(26, '900'); g.textAlign = 'center'; g.fillText('PATENT', 128, 54); g.strokeStyle = '#8a7a52'; g.lineWidth = 2; for (let y = 90; y < 250; y += 20) { g.beginPath(); g.moveTo(30, y); g.lineTo(226, y); g.stroke(); } g.fillStyle = '#b03a3a'; g.beginPath(); g.arc(128, 278, 20, 0, 7); g.fill(); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(512, 180); g.fillStyle = bg; g.fillRect(0, 0, 512, 180); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, 160); g.fillStyle = fg; g.font = FONT(74, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 96); return c; };

// ---------- materials ----------
const MM = {
  deck: texM(plankTex('#9a7850', '#6a4f30'), 6, 6), houseW: texM(clapTex('#c8baa0'), 4, 4), houseTrim: toon({ color: '#e8e0cc' }),
  rail: toon({ color: '#b8a888' }), railP: toon({ color: '#a89878' }), door: toon({ color: '#6a4a2e' }), doorG: toon({ color: '#3a2a1a' }),
  win: toon({ color: '#2a3a44' }), winWarm: toon({ color: '#f0d890' }), yard: texM(grassTex('#6a8a42', '#577536'), 10, 10), fence: toon({ color: '#cfc4a8' }),
  trunk: toon({ color: '#5a4030' }), leaf: toon({ color: '#4a7a38' }), skyB: toon({ color: '#9fc0d4' }),
  sideT: toon({ map: clampTex(woodTex('#8a6a42')) }), sideTD: toon({ color: '#5a4228' }),
  cup: toon({ color: '#d8d2c2' }), soda: toon({ color: '#c24a5a' }), stick: toon({ color: '#c8a266' }), frost: toon({ color: '#eaf4f8' }), pop: toon({ color: '#d64a5c' }), popFrost: toon({ color: '#f0c2cc' }),
  basin: toon({ color: '#9aa0a2' }), tap: toon({ color: '#8a8e90' }),
  hfloor: texM(woodTex('#9a7040'), 8, 8), hwall: texM(paperTex('#d8c8a0', '#c8b488'), 3, 3), table: toon({ color: '#8a6038' }), chair: toon({ color: '#6a4a2e' }),
  sgrass: texM(grassTex('#7aa048', '#689038'), 12, 12), sfence: toon({ color: '#e8dcbc' }),
  bigPop: toon({ color: '#e24a5c' }), bigStick: toon({ color: '#d8b06a' }), doc: toon({ map: clampTex(docTex()) }),
  glowW: toon({ map: clampTex(glowTex('rgba(255,240,200,0.95)')), transparent: true, side: THREE.DoubleSide }),
  glowSun: toon({ map: clampTex(glowTex('rgba(255,250,220,0.95)')), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };
const tree = (x, z, s, parent) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.4 * s, 0.6 * s, 4 * s, 8), MM.trunk, 0, 2 * s, 0, g); for (let i = 0; i < 4; i++) ball(2.2 * s - i * 0.3, MM.leaf, (i % 2 - 0.5) * s, (4.2 + i * 1.1) * s, (i % 2 - 0.5) * s, g); return g; };

// ================= PORCH (x 0) =================
land(-45, 45, MM.yard, -6, 70);
{ const g = grp(0, 0, 0);
  plane(90, 50, MM.skyB, 0, 20, -34, 0, g);
  tree(-20, -24, 1.2, g); tree(20, -22, 1.1, g); tree(-28, -20, 1.0, g);
  for (let i = -5; i <= 5; i++) put(tbox(0.4, 2.4, 0.4, 1), MM.fence, i * 2.4, 1.2, -16, g); put(tbox(26, 0.3, 0.3, 1), MM.fence, 0, 1.9, -16, g); put(tbox(26, 0.3, 0.3, 1), MM.fence, 0, 1.0, -16, g);
  const deckZ = -9, deckY = 1.4;
  plane(30, 20, MM.houseW, 2, 11, -13.6, 0, g); put(tbox(30, 0.6, 0.6, 1), MM.houseTrim, 2, 1.2, -13.5, g);
  put(tbox(3.2, 6.4, 0.4, 1), MM.door, -4, 4.6, -13.4, g); put(tbox(3.6, 0.5, 0.5, 1), MM.houseTrim, -4, 7.9, -13.3, g); put(new THREE.SphereGeometry(0.18, 8, 6), MM.doorG, -2.8, 4.6, -13.1, g);
  world.userData.window = put(tbox(4, 4, 0.3, 1), MM.win, 6, 5.4, -13.4, g); put(tbox(4.4, 0.4, 0.5, 1), MM.houseTrim, 6, 7.6, -13.3, g); put(tbox(0.3, 4, 0.5, 1), MM.houseTrim, 6, 5.4, -13.2, g);
  put(tbox(30, 0.4, 9, 1), MM.deck, 2, deckY, deckZ, g); for (let sx = -10; sx <= 14; sx += 3) put(tbox(0.3, deckY, 0.3, 1), MM.sideTD, sx, deckY / 2, deckZ + 4, g);
  for (let sx = -11; sx <= 15; sx += 2) put(tbox(0.22, 2.2, 0.22, 1), MM.rail, sx, deckY + 1.1, deckZ + 4.2, g); put(tbox(28, 0.3, 0.3, 1), MM.railP, 2, deckY + 2.2, deckZ + 4.2, g);
  put(tbox(6, 0.3, 2, 1), MM.deck, -6, deckY - 0.4, deckZ + 5.4, g); put(tbox(6, 0.3, 2, 1), MM.deck, -6, deckY - 0.9, deckZ + 6.6, g);
  const st = grp(-1, deckY + 0.2, -7.4, 0, g); world.userData.table = st;
  put(tbox(2.2, 0.25, 1.8, 1), MM.sideT, 0, 1.3, 0, st); for (const sx of [-0.8, 0.8]) for (const sz of [-0.6, 0.6]) put(tbox(0.18, 1.3, 0.18, 1), MM.sideTD, sx, 0.65, sz, st);
  const cg = grp(0, 1.43, 0, 0, st); world.userData.cup = cg;
  put(cyl(0.3, 0.26, 0.7, 14), MM.cup, 0, 0.35, 0, cg); put(cyl(0.26, 0.24, 0.5, 14), MM.soda, 0, 0.32, 0, cg);
  put(cyl(0.05, 0.05, 1.1, 6), MM.stick, 0.12, 0.7, 0, cg).rotation.z = 0.5;
  const fz = grp(0, 1.43, 0, 0, st); world.userData.frozenCup = fz; fz.visible = false;
  put(cyl(0.32, 0.28, 0.72, 14), MM.frost, 0, 0.36, 0, fz); put(cyl(0.3, 0.3, 0.55, 14), MM.soda, 0, 0.42, 0, fz); put(cyl(0.06, 0.06, 1.3, 6), MM.stick, 0, 1.0, 0, fz);
  const pp = grp(0, 1.43, 0, 0, st); world.userData.frozenPop = pp; pp.visible = false;
  put(new THREE.CylinderGeometry(0.3, 0.26, 0.9, 14), MM.pop, 0, 0.5, 0, pp); ball(0.3, MM.pop, 0, 0.95, 0, pp, 1, 0.5, 1); put(cyl(0.06, 0.06, 1.4, 6), MM.stick, 0, 1.3, 0, pp);
  const bs = grp(11, deckY + 0.2, -7.6, 0, g); put(tbox(1.8, 1.0, 1.4, 1), MM.basin, 0, 1.0, 0, bs); put(cyl(0.12, 0.12, 1.2, 8), MM.tap, 0, 2.0, -0.4, bs); put(cyl(0.12, 0.12, 0.5, 8), MM.tap, 0, 2.5, -0.1, bs).rotation.x = 1.0;
  world.userData.winGlow = bill(6, 6, MM.glowW, 6, 5.4, -13, g); world.userData.winGlow.visible = false;
}

// ================= HOME (x 300) =================
const HX = 300;
land(HX - 40, HX + 40, MM.hfloor, -6, 60);
{ const g = grp(HX, 0, 0);
  plane(60, 30, MM.hwall, 0, 14, -18, 0, g); plane(40, 30, MM.hwall, -24, 14, 0, Math.PI / 2, g); plane(40, 30, MM.hwall, 24, 14, 0, -Math.PI / 2, g);
  plane(8, 9, MM.winWarm, 10, 12, -17.7, 0, g); put(tbox(9, 0.5, 0.5, 1), MM.houseTrim, 10, 16.7, -17.5, g);
  const tb = grp(0, 0, -8, 0, g); put(tbox(5, 0.3, 3, 1), MM.table, 0, 2.3, 0, tb); for (const sx of [-2.1, 2.1]) for (const sz of [-1.1, 1.1]) put(tbox(0.3, 2.3, 0.3, 1), MM.chair, sx, 1.15, sz, tb);
  for (const sx of [-3.2, 3.2]) { put(tbox(1.6, 0.3, 1.6, 1), MM.chair, sx, 1.6, 0, tb); put(tbox(1.6, 2.6, 0.3, 1), MM.chair, sx, 2.6, -0.7, tb); }
  bill(7, 7, MM.glowW, 10, 11, -17.3, g);
}

// ================= SUMMER (x 600) =================
const SX = 600;
land(SX - 45, SX + 45, MM.sgrass, -6, 70);
{ const g = grp(SX, 0, 0);
  plane(100, 48, MM.skyB, 0, 20, -32, 0, g);
  for (let i = -3; i <= 3; i++) put(tbox(0.4, 2.6, 0.4, 1), MM.sfence, i * 4, 1.3, -18, g); put(tbox(26, 0.3, 0.3, 1), MM.sfence, 0, 2.2, -18, g);
  tree(-13, -14, 1.3, g); tree(13, -15, 1.1, g);
  bill(16, 16, MM.glowSun, -12, 17, -20, g);
  const hp = grp(0, 0, -9, 0, g); world.userData.hero = hp;
  put(cyl(2.6, 3.0, 0.8, 16), MM.sgrass, 0, 0.4, 0, hp);
  put(new THREE.CylinderGeometry(1.5, 1.2, 4.2, 16), MM.bigPop, 0, 3.2, 0, hp); ball(1.5, MM.bigPop, 0, 5.3, 0, hp, 1, 0.6, 1);
  put(cyl(0.3, 0.3, 2.6, 8), MM.bigStick, 0, 0.9, 0, hp);
  const pt = grp(10, 0, -10, -0.4, g); world.userData.patent = pt; pt.visible = false;
  put(cyl(0.12, 0.12, 5, 6), MM.trunk, -1.2, 2.5, 0.4, pt).rotation.z = 0.2; put(cyl(0.12, 0.12, 5, 6), MM.trunk, 1.2, 2.5, 0.4, pt).rotation.z = -0.2; put(cyl(0.12, 0.12, 5, 6), MM.trunk, 0, 2.5, -0.6, pt);
  put(tbox(3.2, 4, 0.2, 1), MM.doc, 0, 4.2, 0.3, pt);
}

// ---------- frost flecks (porch night) + warm motes ----------
{ const r = P.rng(5); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: '#dff0f6', transparent: true, opacity: 0, fog: false })); m.userData.ndSkip = true; scene.add(m); frost.push({ m, x: -8 + r() * 16, y: 1 + r() * 7, z: -11 + r() * 5, sp: 0.3 + r() * 0.4, ph: r() * 7 }); } }
{ const r = P.rng(12); for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.2, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: [HX, SX][i % 2], x: (r() - 0.5) * 26, y: 2 + r() * 14, z: -10 + r() * 10, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30; const t = f / 30, U = world.userData;
  if (U.cup) U.cup.visible = f >= 150 && f < 553;
  if (U.frozenCup) U.frozenCup.visible = f >= 553 && f < 927;
  if (U.frozenPop) {
    const on = f >= 885 && f < 1137; U.frozenPop.visible = on;
    if (on) { const rise = R(f, 890, 1000); U.frozenPop.position.y = 1.43 + rise * 1.4; U.frozenPop.rotation.z = Math.sin(t * 2) * 0.03; }
  }
  if (U.winGlow) U.winGlow.visible = f >= 438 && f < 637;
  if (U.window) U.window.material = (f >= 438 && f < 637) ? MM.winWarm : MM.win;
  for (let i = 0; i < frost.length; i++) { const s = frost[i]; const vis = f >= 540 && f < 660; s.m.material.opacity = vis ? 0.85 : 0; if (vis) s.m.position.set(s.x + Math.sin(t + s.ph) * 1.0, s.y + Math.cos(t * s.sp + s.ph) * 0.6, s.z); }
  if (U.patent) U.patent.visible = f >= 1238 && f < 1311;
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
