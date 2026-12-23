// ================= 28 Corn Flakes (1894-1906): an accidental flaked cereal born at the Battle Creek Sanitarium =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0. EVERY stage call passes its group g as parent.
// STUDIO  at x 0:   a warm table for the product shots (a bowl of flakes and a CORN FLAKES box).
// KITCHEN at x 300: the sanitarium kitchen - a pot of boiling wheat, a dough tray, the rollers, an oven, a clock, shelves.
// DINING  at x 600: a long table where patients eat the flakes.
// Toggles (steam, the clock hands, the rollers, falling flakes, the sugar pour) are driven per-frame in worldState.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], steam = [], flakesFall = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#caa') }, shal: { value: new THREE.Color('#edc') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 700) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.1 + r() * 0.22; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const woodTex = (base) => { const [c, g] = cv2(256, 256), r = P.rng(7); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(70,45,20,0.25)'; g.lineWidth = 1 + r() * 2; const y = r() * 256; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 2); g.stroke(); } return c; };
const tileTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#cdd6d2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a8b4b0'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } return c; };
const flakeTex = () => { const [c, g] = cv2(64, 64); g.clearRect(0, 0, 64, 64); g.fillStyle = '#e0a848'; g.beginPath(); g.ellipse(32, 32, 26, 20, 0.4, 0, 7); g.fill(); g.fillStyle = '#c88a30'; g.beginPath(); g.ellipse(32, 36, 20, 12, 0.4, 0, 7); g.fill(); return c; };
const labelTex = () => { const [c, g] = cv2(256, 320); g.fillStyle = '#d6342a'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ffd23a'; g.fillRect(16, 16, 224, 288); g.fillStyle = '#d6342a'; g.font = FONT(44, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CORN', 128, 90); g.fillText('FLAKES', 128, 140);
  g.fillStyle = '#e0a848'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(50 + (i % 5) * 40, 210 + Math.floor(i / 5) * 36, 16, 11, 0.4, 0, 7); g.fill(); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = FONT(sub ? 54 : 78, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 92 : 128); if (sub) { g.font = FONT(34, 'bold'); g.fillText(sub, 256, 170); } return c; };
const clockTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#f2ece0'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#2a2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 7; g.beginPath(); g.arc(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50, 3, 0, 7); g.fill(); } return c; };

// ---------- materials ----------
const MM = {
  floor: texM(woodTex('#9a6a3a'), 14, 14), table: texM(woodTex('#a9743e'), 6, 6), tableD: toon({ color: '#6a4524' }), warm: toon({ color: '#e8d7b4' }),
  tile: texM(tileTex(), 4, 4), wall: toon({ color: '#cfc3a6' }),
  pot: toon({ color: '#5a5e66' }), potD: toon({ color: '#3a3e46' }), stove: toon({ color: '#2a2a30' }), glow: toon({ color: '#ff7a2a' }),
  wheat: toon({ color: '#e4c78a' }), dough: toon({ color: '#e8d8b0' }), stale: toon({ color: '#b8ac8c' }), flake: toon({ map: clampTex(flakeTex()), transparent: true }), flakeS: toon({ color: '#e0a848' }),
  steel: toon({ color: '#9aa0a8' }), steelD: toon({ color: '#5a5e64' }), crank: toon({ color: '#7a5636' }),
  box: toon({ color: '#d6342a' }), label: toon({ map: clampTex(labelTex()) }), bowl: toon({ color: '#eef2f0' }), bowlD: toon({ color: '#c8cec8' }), milk: toon({ color: '#f6f4ee' }),
  sugar: toon({ color: '#f4f4ee' }), sign: toon({ color: '#2a4a5a' }), clock: toon({ map: clampTex(clockTex()) }), hand: toon({ color: '#2a2a2a' }),
  chair: toon({ color: '#7a5636' }), win: toon({ color: '#bfe0ec' }), frame: toon({ color: '#6a4f30' }), shelf: toon({ color: '#8a6a44' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z = 0, d = 240) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);
/** a bowl of flakes with milk */
const bowlOfFlakes = (x, y, z, parent, s = 1) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s);
  put(cyl(2.4, 1.6, 1.4, 20), MM.bowl, 0, 0.7, 0, g); put(cyl(2.2, 2.2, 0.2, 20), MM.milk, 0, 1.3, 0, g);
  const r = P.rng(5); for (let i = 0; i < 16; i++) { const a = r() * 7, rr = r() * 1.9; put(new THREE.PlaneGeometry(0.7, 0.5), MM.flake, Math.cos(a) * rr, 1.4 + r() * 0.15, Math.sin(a) * rr, g).rotation.set(-1.2, a, 0); } return g; };
/** a CORN FLAKES box */
const cerealBox = (x, y, z, parent, s = 1) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s);
  put(tbox(3, 5, 1.4, 1), MM.box, 0, 2.5, 0, g); plane(2.6, 4.4, MM.label, 0, 2.5, 0.72, 0, g); return g; };

// ================= STUDIO (x 0) =================
land(-40, 40, MM.floor, 10, 120);
plane(80, 34, MM.warm, 0, 15, -24);
{ put(tbox(26, 1.4, 14, 2), MM.table, 0, 5.5, 0); put(tbox(26, 0.6, 14, 1), MM.tableD, 0, 4.7, 0);
  for (const [sx, sz] of [[-11, -5], [11, -5], [-11, 5], [11, 5]]) put(cyl(0.6, 0.5, 6.2, 8), MM.tableD, sx, 3.1, sz);
  bowlOfFlakes(-3, 6.3, 1, world, 1.5); cerealBox(6, 6.2, -1, world, 1.0); }

// ================= KITCHEN (x 300) =================
const CX = 300;
land(CX - 40, CX + 40, MM.floor, 10, 120);
{ const g = grp(CX, 0, 0);
  plane(44, 30, MM.tile, 0, 15, -14, 0, g); put(tbox(44, 1.2, 0.8, 1), MM.tableD, 0, 0.6, -13.6, g);
  // the stove + pot of boiling wheat (left)
  const sv = grp(-13, 0, -8, 0, g); put(tbox(6, 3.5, 5, 2), MM.stove, 0, 1.75, 0, sv); put(cyl(1.1, 1.1, 0.2, 16), MM.glow, 0, 3.6, 0, sv);
  put(cyl(2.3, 2.1, 2.6, 20), MM.pot, 0, 5.0, 0, sv); put(cyl(2.25, 2.25, 0.3, 20), MM.wheat, 0, 6.1, 0, sv); put(new THREE.TorusGeometry(2.3, 0.18, 8, 20), MM.potD, 0, 5.0, 0, sv).rotation.x = Math.PI / 2;
  const stm = grp(0, 6.3, 0, 0, sv); for (let i = 0; i < 5; i++) { const b = ball(0.8 + i * 0.12, MM.milk, (i - 2) * 0.4, 0, 0, stm, 1, 1, 1); b.material = b.material.clone(); b.material.transparent = true; steam.push({ m: b, y0: i * 0.9, ph: i }); } stm.visible = true;
  // the work table + dough tray (center)
  put(tbox(8, 0.5, 4, 1), MM.table, 2, 4.4, -6, g); for (const sx of [-1.4, 5.4]) put(cyl(0.4, 0.4, 4.2, 6), MM.tableD, sx, 2.1, -6, g);
  const dough = ball(1.4, MM.dough, 2, 5.1, -6, g, 1, 0.5, 1.2); world.userData.dough = dough;
  // a clock on the wall
  const clk = grp(2, 11, -13.5, 0, g); put(new THREE.CircleGeometry(1.6, 24), MM.clock, 0, 0, 0.05, clk);
  const hh = grp(0, 0, 0.1, 0, clk), mh = grp(0, 0, 0.12, 0, clk); put(tbox(0.16, 1.0, 0.06, 1), MM.hand, 0, 0.5, 0, hh); put(tbox(0.12, 1.4, 0.06, 1), MM.hand, 0, 0.7, 0, mh);
  world.userData.hh = hh; world.userData.mh = mh;
  // the rollers + flake bin (right)
  const rl = grp(13, 0, -7, 0, g); put(tbox(5, 0.5, 4, 1), MM.table, 0, 4.0, 0, rl); for (const sx of [-2, 2]) put(cyl(0.4, 0.4, 3.8, 6), MM.tableD, sx, 2, 0, rl);
  const r1 = put(cyl(0.7, 0.7, 3.6, 14), MM.steel, 0, 5.4, 0.5, rl); r1.rotation.z = Math.PI / 2; const r2 = put(cyl(0.7, 0.7, 3.6, 14), MM.steel, 0, 4.4, 0.5, rl); r2.rotation.z = Math.PI / 2;
  world.userData.r1 = r1; world.userData.r2 = r2;
  for (const sx of [-2, 2]) { put(tbox(0.4, 3, 0.4, 1), MM.steelD, sx, 4.9, 0.5, rl); } put(cyl(0.18, 0.18, 1.2, 8), MM.steel, 2.2, 5.4, 0.5, rl).rotation.z = Math.PI / 2; put(cyl(0.16, 0.16, 1.0, 8), MM.crank, 3.0, 5.0, 0.5, rl);
  put(tbox(4, 1.6, 2.6, 1), MM.shelf, 0, 1.3, 0.5, rl); const bin = put(cyl(1.7, 1.5, 1.3, 16), MM.flakeS, 0, 2.6, 0.5, rl); world.userData.bin = bin;  // flakes bin under rollers
  const ff = grp(0, 0, 0.5, 0, rl); world.userData.flakesFall = ff; ff.visible = false;
  for (let i = 0; i < 14; i++) { const fl = put(new THREE.PlaneGeometry(0.6, 0.45), MM.flake, (P.rng(i + 1)() - 0.5) * 2.6, 3.8, 0, ff); flakesFall.push({ m: fl, ph: i * 0.7, x: (P.rng(i + 9)() - 0.5) * 2.6 }); }
  // an oven (toaster) behind
  put(tbox(4, 3.5, 3, 2), MM.stove, -6, 1.75, -10, g); put(cyl(1.0, 1.0, 0.2, 16), MM.glow, -6, 1.6, -8.4, g).rotation.x = Math.PI / 2;
  // shelves of jars
  put(tbox(8, 0.5, 2.4, 1), MM.shelf, -12, 9, -12, g); for (let i = 0; i < 3; i++) put(cyl(0.7, 0.7, 1.6, 12), MM.wheat, -15 + i * 3, 10, -12, g);
  // sugar pour (shown late)
  const sug = grp(13, 6.3, -7, 0, g); world.userData.sug = sug; sug.visible = false; put(cyl(0.1, 0.5, 3, 10), MM.sugar, 0, -1.5, 0, sug); for (let i = 0; i < 6; i++) ball(0.12, MM.sugar, (P.rng(i + 2)() - 0.5), -2.6 - i * 0.2, 0, sug);
  signPlane(12, 2.6, 'BATTLE CREEK', '#1f3a4a', '#e8f0f4', 'SANITARIUM', 0, 24, -13.4, 0, g);
}

// ================= DINING (x 600) =================
const DX = 600;
land(DX - 40, DX + 40, MM.floor, 10, 120);
{ const g = grp(DX, 0, 0);
  plane(44, 30, MM.warm, 0, 15, -14, 0, g); plane(9, 8, MM.win, -11, 12, -13.7, 0, g); put(tbox(9.6, 0.6, 0.6, 1), MM.frame, -11, 16, -13.5, g); put(tbox(9.6, 0.6, 0.6, 1), MM.frame, -11, 8, -13.5, g); put(tbox(0.6, 8, 0.6, 1), MM.frame, -11, 12, -13.5, g);
  put(tbox(20, 0.6, 5, 1), MM.table, 0, 4.4, -2, g); for (const [sx, sz] of [[-8, -3.5], [8, -3.5], [-8, -0.5], [8, -0.5]]) put(cyl(0.4, 0.4, 4.2, 6), MM.tableD, sx, 2.1, sz, g);
  for (let i = -2; i <= 2; i++) bowlOfFlakes(i * 4, 4.9, -2, g, 0.6);
  for (let i = -2; i <= 2; i++) { put(tbox(1.8, 3, 0.4, 1), MM.chair, i * 4, 1.5, 2.2, g); put(tbox(1.8, 0.4, 1.8, 1), MM.chair, i * 4, 1.5, 1.4, g); }  // chairs
  signPlane(6, 2.2, 'DINING HALL', '#2a4a3a', '#eef0e4', '', 11, 10, -13.7, 0, g);
}

// ---------- faint motes ----------
{ const r = P.rng(9); for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.22, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, x: (r() - 0.5) * 60, y: 2 + r() * 20, z: -12 + r() * 20, base: 300 * (i % 3), sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  // steam from the pot (strongest while boiling)
  const boil = R(f, 168, 480) * (1 - R(f, 900, 1000)) + 0.25;
  for (let i = 0; i < steam.length; i++) { const s = steam[i]; let y = (s.y0 + t * 0.8) % 4.5; s.m.position.y = y; s.m.material.opacity = Math.max(0, (0.5 - y / 4.5 * 0.5)) * boil; s.m.visible = boil > 0.05; }
  // dough goes stale while it sits out
  if (U.dough) U.dough.material.color.setStyle(f < 520 ? '#e8d8b0' : '#b8ac8c');
  // clock hands spin during the "sitting for hours" beat
  if (U.hh && U.mh) { const spin = R(f, 484, 588); U.mh.rotation.z = -spin * 22; U.hh.rotation.z = -spin * 1.9; }
  // rollers turn while rolling + flakes
  if (U.r1 && U.r2) { const turn = (f >= 642 && f < 840) ? t * 6 : 0; U.r1.rotation.y = turn; U.r2.rotation.y = -turn; }
  // flakes falling into the bin
  if (U.flakesFall) { const on = f >= 760 && f < 900; U.flakesFall.visible = on; if (on) for (const fl of flakesFall) { let y = 3.8 - (((t + fl.ph) * 2.2) % 3.6); fl.m.position.set(fl.x, y, 0); fl.m.rotation.set(t * 3 + fl.ph, t * 2, 0); } }
  // the sugar pour
  if (U.sug) { U.sug.visible = f >= 1019 && f < 1090; U.sug.position.y = 6.3 - R(f, 1019, 1060) * 0.5; }
  // motes
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.base + s.x + Math.sin(t * s.sp + s.ph) * 1.5, s.y + Math.cos(t * s.sp + s.ph), s.z); }
}
