// ================= 33 Potato Chips (George Crum, 1853): the snack invented out of spite =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0. EVERY stage call passes its group g as parent.
// KITCHEN at x 0:   Crum's resort kitchen - a wood stove with a fryer of oil, a prep counter with potatoes, a knife and board,
//                   shelves of pots, and the plate of paper-thin chips.
// DINING  at x 300: the fancy resort dining room - a white-clothed table, a chandelier, drapes and wallpaper, where the picky
//                   customer sits and where, in the end, everyone is eating chips.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], bubbles = [], steamP = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#caa23a') }, shal: { value: new THREE.Color('#e8c24a') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const stoneTex = (base, line) => { const [c, g] = cv2(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y <= 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); const off = (y / 42) % 2 ? 24 : 0; for (let x = off; x <= 256; x += 48) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } } return c; };
const brickTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#9a6a4a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#6a4632'; g.lineWidth = 3; for (let y = 0; y <= 256; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); const off = (y / 26) % 2 ? 32 : 0; for (let x = off; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); } } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const paperTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 3; for (let x = 16; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let x = 16; x < 128; x += 32) for (let y = 16; y < 128; y += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); } return c; };
const checkTex = () => { const [c, g] = cv2(128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d8cbb0' : '#6a4a32'; g.fillRect(i * 32, j * 32, 32, 32); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(512, 220); g.fillStyle = bg; g.fillRect(0, 0, 512, 220); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(12, 12, 488, 196); g.fillStyle = fg; g.font = FONT(66, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 112); return c; };

// ---------- materials ----------
const MM = {
  kfloor: texM(stoneTex('#8a8078', '#5a544c'), 7, 7), kwall: texM(brickTex(), 3, 3), beam: toon({ color: '#5a4026' }),
  stove: toon({ color: '#34343a' }), stoveD: toon({ color: '#1e1e22' }), ember: toon({ map: clampTex(glowTex('rgba(255,140,40,0.95)')), transparent: true, side: THREE.DoubleSide }),
  pot: toon({ color: '#2a2a2e' }), oil: texM((()=>{const[c,g]=cv2(64,64);g.fillStyle='#d8a838';g.fillRect(0,0,64,64);return c;})(), 2, 2), counter: toon({ map: clampTex(woodTex('#8a6440')) }), counterD: toon({ color: '#5a4026' }),
  board: toon({ color: '#c8a46a' }), potato: toon({ color: '#c89a5a' }), potatoD: toon({ color: '#9a6a38' }), knife: toon({ color: '#c8ccd2' }), handle: toon({ color: '#3a2a1a' }),
  plate: toon({ color: '#f0ece2' }), plateR: toon({ color: '#b83a3a' }), chip: toon({ color: '#e8b84a' }), chipD: toon({ color: '#c89030' }),
  shelf: toon({ color: '#6a4a2e' }), jar: toon({ color: '#9ab4b0', transparent: true, opacity: 0.8 }), lid: toon({ color: '#8a6440' }),
  dfloor: texM(checkTex(), 6, 6), dwall: texM(paperTex('#6a5a7a', '#8a7a9a'), 3, 3), wainscot: toon({ color: '#5a4030' }),
  cloth: toon({ color: '#f4f0e8' }), clothD: toon({ color: '#d8d0c0' }), chair: toon({ color: '#5a3e24' }), chairC: toon({ color: '#8a2a3a' }),
  drape: toon({ color: '#7a2030' }), drapeD: toon({ color: '#5a1824' }), win: toon({ color: '#9cc0d0' }), gold: toon({ color: '#d8b24a' }), candle: toon({ map: clampTex(glowTex('rgba(255,230,150,0.95)')), transparent: true, side: THREE.DoubleSide }),
  steam: toon({ map: clampTex(glowTex('rgba(240,240,245,0.85)')), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };

/** a plate piled with paper-thin chips. */
const chipPlate = (x, y, z, parent, s = 1) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s);
  put(cyl(1.5, 1.3, 0.18, 18), MM.plate, 0, 0.09, 0, g); put(new THREE.TorusGeometry(1.4, 0.12, 6, 20), MM.plateR, 0, 0.18, 0, g).rotation.x = Math.PI / 2;
  const r = P.rng(5); for (let i = 0; i < 16; i++) { const a = r() * 7, rr = r() * 1.0; const ch = put(cyl(0.3 + r() * 0.12, 0.3, 0.04, 7), i % 2 ? MM.chip : MM.chipD, Math.cos(a) * rr, 0.22 + r() * 0.3, Math.sin(a) * rr, g); ch.rotation.set(r() * 1.5, r() * 7, r() * 1.5); }
  return g;
};
const potato = (x, y, z, parent, s = 1) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s); ball(0.7, MM.potato, 0, 0, 0, g, 1.5, 1.0, 1.1); const r = P.rng(x * 10 + 3); for (let i = 0; i < 5; i++) ball(0.07, MM.potatoD, (r() - 0.5) * 1.6, (r() - 0.5) * 0.7, 0.6, g); return g; };

// ================= KITCHEN (x 0) =================
land(-40, 40, MM.kfloor, -6, 60);
{ const g = grp(0, 0, 0);
  plane(60, 34, MM.kwall, 0, 17, -20, 0, g); plane(40, 34, MM.kwall, -24, 17, 0, Math.PI / 2, g); plane(40, 34, MM.kwall, 24, 17, 0, -Math.PI / 2, g);
  plane(9, 10, MM.win, -14, 20, -19.7, 0, g); put(tbox(10, 0.6, 0.6, 1), MM.beam, -14, 25.2, -19.5, g); put(tbox(0.6, 11, 0.6, 1), MM.beam, -14, 20, -19.5, g);
  // the wood stove with a fryer of oil
  const st = grp(9, 0, -12, 0, g);
  put(tbox(9, 6, 7, 2), MM.stove, 0, 3, 0, st); put(tbox(9.6, 0.8, 7.6, 1), MM.stoveD, 0, 6.3, 0, st); put(cyl(0.9, 0.9, 10, 10), MM.stoveD, 3, 11, -2, st);  // body + chimney
  plane(3.2, 2.2, MM.ember, 0, 2.2, 3.56, 0, st); put(tbox(3.6, 2.6, 0.3, 1), MM.stoveD, 0, 2.2, 3.5, st);  // fire door glow
  put(cyl(2.4, 2.1, 2.4, 16), MM.pot, -1.5, 7.7, 0, st); const oil = put(cyl(2.0, 2.0, 0.4, 16), MM.oil, -1.5, 8.7, 0, st); world.userData.oil = oil;  // fryer pot + oil surface
  // the prep counter with potatoes, board, knife
  const ct = grp(-9, 0, -10, 0, g);
  put(tbox(12, 0.5, 5, 1), MM.counter, 0, 2.6, 0, ct); for (const sx of [-5, 5]) for (const sz of [-2, 2]) put(tbox(0.5, 2.6, 0.5, 1), MM.counterD, sx, 1.3, sz, ct);
  put(tbox(4.5, 0.3, 3, 1), MM.board, -2, 3.0, 0.5, ct);  // cutting board
  potato(-3, 3.3, -1.4, ct, 0.8); potato(-1, 3.3, -1.6, ct, 0.75); potato(1.4, 3.3, -1.3, ct, 0.85);  // potatoes
  put(cyl(0.12, 0.12, 2.6, 6), MM.handle, 3, 3.1, 1, ct).rotation.z = 1.3; put(tbox(2.4, 0.5, 0.08, 1), MM.knife, 4.3, 3.3, 1, ct).rotation.z = 0.2;  // knife
  world.userData.counterPlate = chipPlate(2, 3.0, -0.5, ct, 0.9); world.userData.counterPlate.visible = false;  // finished chips (appear after frying)
  // a shelf with jars/pots
  const sh = grp(-18, 0, -14, 0, g); put(tbox(10, 0.4, 2.4, 1), MM.shelf, 0, 12, 0, sh); put(tbox(10, 0.4, 2.4, 1), MM.shelf, 0, 9, 0, sh);
  for (let i = 0; i < 4; i++) { put(cyl(0.6, 0.6, 1.4, 10), MM.jar, -3.6 + i * 2.4, 12.9, 0, sh); put(cyl(0.6, 0.6, 0.2, 10), MM.lid, -3.6 + i * 2.4, 13.7, 0, sh); }
  for (let i = 0; i < 3; i++) put(cyl(1.0, 0.8, 1.6, 12), MM.pot, -2.6 + i * 2.6, 9.9, 0, sh);
  for (let i = 0; i < 4; i++) put(cyl(0.05, 0.05, 2 + (i % 2), 5), MM.knife, -2 + i * 1.4, 28, -19.3, g);  // hanging utensils
  // steam over the fryer (during frying)
  for (let i = 0; i < 5; i++) { const p = bill(3 + i * 0.5, 3 + i * 0.5, MM.steam, 7.5, 10 + i * 1.5, -12); p.visible = false; steamP.push({ m: p, ph: i * 0.6 }); }
  // bubbles on the oil (during frying)
  for (let i = 0; i < 8; i++) { const r = P.rng(i + 2); const b = put(new THREE.SphereGeometry(0.18 + r() * 0.12, 8, 6), MM.oil, 7.5 + (r() - 0.5) * 2.6, 8.9, -12 + (r() - 0.5) * 2.6, g); b.visible = false; bubbles.push({ m: b, ph: r() * 7 }); }
}

// ================= DINING (x 300) =================
const CX = 300;
land(CX - 40, CX + 40, MM.dfloor, -6, 60);
{ const g = grp(CX, 0, 0);
  plane(60, 34, MM.dwall, 0, 19, -20, 0, g); plane(60, 6, MM.wainscot, 0, 3, -19.8, 0, g);
  plane(40, 34, MM.dwall, -24, 19, 0, Math.PI / 2, g); plane(40, 34, MM.dwall, 24, 19, 0, -Math.PI / 2, g);
  plane(8, 14, MM.win, 16, 16, -19.7, 0, g); for (const sx of [-5, 5]) put(tbox(2.2, 15, 0.5, 1), MM.drape, 16 + sx, 16, -19.4, g); put(tbox(13, 1, 0.6, 1), MM.gold, 16, 24, -19.3, g);
  // a chandelier
  const ch = grp(0, 0, -6, 0, g); put(cyl(0.12, 0.12, 6, 6), MM.gold, 0, 30, 0, ch); put(new THREE.TorusGeometry(2.2, 0.18, 6, 16), MM.gold, 0, 27, 0, ch).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = i / 6 * 7; put(cyl(0.12, 0.12, 1.0, 6), MM.cloth, Math.cos(a) * 2.2, 27.4, Math.sin(a) * 2.2, ch); plane(0.9, 1.2, MM.candle, Math.cos(a) * 2.2, 28.3, Math.sin(a) * 2.2, 0, ch); }
  // the dining table (low, proper table so the diner shows above it) + chair + the customer's plate
  const tb = grp(0, 0, -2, 0, g);
  put(cyl(0.95, 0.95, 0.1, 20), MM.cloth, 0, 0.95, 0, tb);                        // tabletop (realistic dining height)
  put(cyl(0.9, 1.0, 0.88, 20), MM.clothD, 0, 0.5, 0, tb);                         // full tablecloth drape (hangs straight to floor)
  world.userData.diningPlate = chipPlate(0, 1.06, 0, tb, 0.66); world.userData.diningPlate.visible = false;
  world.userData.diningFries = put(tbox(1.0, 0.34, 0.64, 1), MM.chip, 0, 1.18, 0, tb);  // thick fries (before)
  const cr = grp(0, 0, -9, 0, g); put(tbox(3, 0.4, 3, 1), MM.chair, 0, 2.6, 0, cr); put(tbox(3, 4, 0.4, 1), MM.chair, 0, 4.6, -1.3, cr); put(tbox(3, 2.6, 0.4, 1), MM.chairC, 0, 4.2, -1.1, cr); for (const sx of [-1.2, 1.2]) for (const sz of [-1.2, 1.2]) put(tbox(0.35, 2.6, 0.35, 1), MM.chair, sx, 1.3, sz, cr);
  for (const bx of [-6, 6]) { const t2 = grp(bx, 0, -9, 0, g); put(cyl(0.8, 0.8, 0.1, 16), MM.cloth, 0, 0.85, 0, t2); put(cyl(0.76, 0.86, 0.78, 16), MM.clothD, 0, 0.44, 0, t2); const p2 = chipPlate(0, 0.95, 0, t2, 0.5); p2.visible = false; world.userData['bgPlate' + bx] = p2; }
}

// ---------- warmth motes ----------
{ const r = P.rng(12); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#ffe6b0', transparent: true, opacity: 0.25, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: 300 * (i % 2), x: (r() - 0.5) * 34, y: 2 + r() * 22, z: -10 + r() * 16, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  const frying = f >= 607 && f < 728;
  for (let i = 0; i < steamP.length; i++) { const s = steamP[i]; s.m.visible = frying; if (frying) { const rise = ((t + s.ph) * 0.5) % 1; s.m.position.y = 10 + rise * 6; s.m.material.opacity = 0.7 * (1 - rise); } }
  for (let i = 0; i < bubbles.length; i++) { const b = bubbles[i]; b.m.visible = frying; if (frying) b.m.position.y = 8.9 + Math.abs(Math.sin(t * 5 + b.ph)) * 0.5; }
  if (U.counterPlate) U.counterPlate.visible = f >= 728;                          // chips appear after frying
  if (U.diningFries) U.diningFries.visible = f < 901;                            // thick fries before the swap
  if (U.diningPlate) U.diningPlate.visible = f >= 901;                           // chips served
  if (U.bgPlate6) U.bgPlate6.visible = f >= 1019; if (U['bgPlate-6']) U['bgPlate-6'].visible = f >= 1019;
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
