// ================= 27 Play-Doh (1956): a failing wallpaper cleaner reborn as a children's toy =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0.
// HERO  at x 0:   a warm studio table for the product shots (the can, the rework, the mountain of cans).
// ROOM  at x 300: a 1930s room - sooty wallpaper (cleaned by the putty), a coal stove that turns to gas, shelves of cans.
// CLASS at x 600: a nursery classroom - a chalkboard, a low table, a window; where the kids squish the putty into shapes.
// Toggles (soot fading, coal->gas flame, color splash, the can pile, the clay sculptures) are driven per-frame in worldState.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#caa') }, shal: { value: new THREE.Color('#edc') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 700) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.1 + r() * 0.22; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const woodTex = (base) => { const [c, g] = cv2(256, 256), r = P.rng(7); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(70,45,20,0.25)'; g.lineWidth = 1 + r() * 2; const y = r() * 256; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 2); g.stroke(); } return c; };
const paperTex = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#dccdb0'; g.fillRect(0, 0, 256, 256);  // striped floral wallpaper
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(150,120,80,0.18)'; g.fillRect(x, 0, 14, 256); }
  for (let i = 0; i < 60; i++) { const x = r() * 256, y = r() * 256; g.fillStyle = ['#b89a66', '#9a7a4a', '#c8b488'][i % 3]; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 7; g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3, 3, 0, 0, 7); } g.fill(); } return c; };
const sootTex = () => { const [c, g] = cv2(256, 256), r = P.rng(3); g.clearRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(30,26,22,${0.3 + r() * 0.5})`; const s = 2 + r() * 6; g.fillRect(r() * 256, r() * 256, s, s); } return c; };
const chalkTex = () => { const [c, g] = cv2(384, 256); g.fillStyle = '#2b3a30'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#eae6d6'; g.lineWidth = 5; g.lineCap = 'round';
  g.font = FONT(90, '900'); g.fillStyle = '#eae6d6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A B C', 150, 90);
  g.beginPath(); g.arc(300, 150, 34, 0, 7); g.moveTo(300, 184); g.lineTo(300, 220); g.stroke();  // a little sun doodle
  for (let a = 0; a < 7; a += 0.8) { g.beginPath(); g.moveTo(300 + Math.cos(a) * 40, 150 + Math.sin(a) * 40); g.lineTo(300 + Math.cos(a) * 52, 150 + Math.sin(a) * 52); g.stroke(); } return c; };
const labelTex = (kind) => { const [c, g] = cv2(256, 192); if (kind === 'doh') { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#d6342a'; g.font = FONT(44, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PLAY-DOH', 128, 86); g.fillStyle = '#2a4a8a'; g.fillRect(40, 120, 176, 10); }
  else { g.fillStyle = '#d8c8a2'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#6a5636'; g.lineWidth = 6; g.strokeRect(12, 12, 232, 168); g.fillStyle = '#5a4632'; g.font = FONT(46, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KUTOL', 128, 72); g.font = FONT(22, 'bold'); g.fillText('WALLPAPER', 128, 118); g.fillText('CLEANER', 128, 144); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = FONT(sub ? 62 : 84, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 96 : 128); if (sub) { g.font = FONT(38, 'bold'); g.fillText(sub, 256, 178); } return c; };

// ---------- materials ----------
const MM = {
  floor: texM(woodTex('#9a6a3a'), 14, 14), table: texM(woodTex('#a9743e'), 6, 6), tableD: toon({ color: '#6a4524' }),
  wall: toon({ color: '#cfc3a6' }), paper: texM(paperTex(), 2, 2), soot: toon({ map: clampTex(sootTex()), transparent: true, opacity: 1 }),
  base: toon({ color: '#7a6446' }), warm: toon({ color: '#e8d7b4' }),
  stove: toon({ color: '#2a2a30' }), stoveD: toon({ color: '#17171b' }), glow: toon({ color: '#ff7a2a' }), gas: toon({ color: '#58b6e6' }), pipe: toon({ color: '#555b60' }),
  canP: toon({ color: '#cdbf9a' }), canY: toon({ color: '#ffd23a' }), lidR: toon({ color: '#d6342a' }), metal: toon({ color: '#b8bcc2' }),
  putty: toon({ color: '#efe9dc' }), red: toon({ color: '#d6342a' }), yel: toon({ color: '#f4c430' }), blu: toon({ color: '#2f6fbf' }), grn: toon({ color: '#3f9a5a' }), soap: toon({ color: '#eae2c8' }),
  board: toon({ map: clampTex(chalkTex()) }), frame: toon({ color: '#6a4f30' }), win: toon({ color: '#bfe0ec' }), book: toon({ color: '#9a3a3a' }), bookP: toon({ color: '#f0ead6' }),
  dohLabel: toon({ map: clampTex(labelTex('doh')) }), cleanLabel: toon({ map: clampTex(labelTex('clean')) }), web: toon({ color: '#d8d8d0', transparent: true, opacity: 0.5 }),
  rug: toon({ color: '#b0583f' }), stool: toon({ color: '#c88a3a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z = 0, d = 240) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);
/** a can: plain cleaner tin or a colourful Play-Doh pot (with red lid) */
const can = (x, y, z, kind, parent = world, s = 1) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s);
  put(cyl(1.15, 1.15, 2.4, 18), kind === 'doh' ? MM.canY : MM.canP, 0, 1.2, 0, g);
  if (kind === 'doh') { put(cyl(1.26, 1.26, 0.45, 18), MM.lidR, 0, 2.5, 0, g); plane(1.9, 1.3, MM.dohLabel, 0, 1.2, 1.16, 0, g); }
  else { put(cyl(1.18, 1.18, 0.25, 18), MM.metal, 0, 2.42, 0, g); plane(1.9, 1.3, MM.cleanLabel, 0, 1.25, 1.16, 0, g); }
  return g; };

// ================= HERO (x 0): the studio table =================
land(-40, 40, MM.floor, 10, 120);
plane(80, 34, MM.warm, 0, 15, -24);                                          // warm backdrop
{ put(tbox(26, 1.4, 14, 2), MM.table, 0, 5.5, 0); put(tbox(26, 0.6, 14, 1), MM.tableD, 0, 4.7, 0);
  for (const [sx, sz] of [[-11, -5], [11, -5], [-11, 5], [11, 5]]) put(cyl(0.6, 0.5, 6.2, 8), MM.tableD, sx, 3.1, sz);
  const heroDoh = can(0, 6.3, 1, 'doh', world, 1.7); world.userData.heroDoh = heroDoh;      // the finished toy (hook, rename)
  const tub = grp(0, 6.3, 1); world.userData.tub = tub; tub.visible = false;                // the plain white putty (rework)
  put(cyl(2.0, 2.0, 1.4, 20), MM.metal, 0, 0.7, 0, tub); ball(2.1, MM.putty, 0, 1.6, 0, tub, 1, 0.7, 1);
  const soap = grp(3.6, 6.4, 2.5); world.userData.soap = soap; soap.visible = false; put(tbox(2.0, 0.9, 1.2, 1), MM.soap, 0, 0, 0, soap);
  const splash = grp(0, 6.3, 1); world.userData.splash = splash; splash.visible = false;    // colour blobs added in
  for (const [c2, dx, dz] of [[MM.red, -1.4, 1.2], [MM.yel, 1.5, 0.6], [MM.blu, 0.2, -1.4], [MM.grn, -1.8, -0.8]]) ball(0.9, c2, dx, 1.7, dz, splash, 1, 0.7, 1);
  const pile = grp(0, 5.1, 0); world.userData.pile = pile; pile.visible = false;            // the mountain of cans (today)
  const rp = P.rng(3); for (let i = 0; i < 46; i++) { const a = rp() * 7, r = rp() * 9, h = (1 - r / 11) * 7; can(Math.cos(a) * r, 0.2 + h, -2 + Math.sin(a) * r * 0.5, 'doh', pile, 0.7 + rp() * 0.3); }
}

// ================= ROOM (x 300): the 1930s room =================
const CX = 300;
land(CX - 40, CX + 40, MM.floor, 10, 120);
{ const g = grp(CX, 0, 0);
  plane(44, 30, MM.wall, 0, 15, -14, 0, g); plane(26, 18, MM.paper, -4, 11, -13.8, 0, g);               // plaster wall + a wallpapered panel
  put(tbox(44, 1.4, 0.8, 1), MM.base, 0, 0.7, -13.6, g); const soot = plane(26, 18, MM.soot, -4, 11, -13.6, 0, g); world.userData.soot = soot;  // soot over the wallpaper
  const wipe = plane(7, 10, toon({ color: '#eef0ea', transparent: true, opacity: 0.5 }), -4, 11, -13.5, 0, g); world.userData.wipe = wipe; wipe.visible = false;  // a clean wet patch
  // a coal stove (left) that turns to a blue gas flame
  const st = grp(-16, 0, -9, 0, g); put(tbox(5, 7, 4, 2), MM.stove, 0, 3.5, 0, st); put(cyl(0.6, 0.6, 7, 10), MM.pipe, 0, 10, -1, st);
  put(cyl(1.3, 1.3, 0.3, 16), MM.stoveD, 0, 2.2, 2.0, st).rotation.x = Math.PI / 2;
  const glow = put(cyl(1.0, 1.0, 0.2, 16), MM.glow, 0, 2.2, 2.15, st); glow.rotation.x = Math.PI / 2; world.userData.glow = glow;
  const gas = grp(0, 2.2, 2.2, 0, st); world.userData.gas = gas; gas.visible = false; for (const dx of [-0.5, 0, 0.5]) put(new THREE.ConeGeometry(0.3, 1.1, 8), MM.gas, dx, 0.3, 0, gas);
  // a shelf of cleaner cans (right), with a cobweb that appears when unsold
  put(tbox(9, 0.6, 3, 1), MM.table, 12, 7, -11, g); for (let i = 0; i < 4; i++) can(8.5 + i * 2, 7.3, -11, 'clean', g, 0.8);
  const web = grp(14, 9.4, -9.6, 0, g); world.userData.web = web; web.visible = false;
  for (let k = 0; k < 4; k++) put(tbox(3.2, 0.06, 0.06, 1), MM.web, 0, 0, 0, web).rotation.z = k * 0.8;
  // a desk with a ledger (near-broke)
  put(tbox(6, 0.5, 3.2, 1), MM.table, 6, 4.4, -2, g); for (const sx of [3.4, 8.6]) put(cyl(0.4, 0.4, 4.2, 6), MM.tableD, sx, 2.1, -2, g);
  put(tbox(2.4, 0.5, 1.8, 1), MM.book, 6, 4.9, -2, g); plane(2.2, 1.6, MM.bookP, 6, 5.16, -2, 0, g).rotation.x = -Math.PI / 2;
  signPlane(10, 2.4, 'KUTOL', '#3a2a1a', '#e8d7b4', 'CINCINNATI', 4, 24, -13.4, 0, g);
}

// ================= CLASS (x 600): the nursery classroom =================
const KX = 600;
land(KX - 40, KX + 40, MM.floor, 10, 120);
{ const g = grp(KX, 0, 0);
  plane(44, 30, MM.warm, 0, 15, -14, 0, g); flat(26, 20, MM.rug, 0, 0.02, -4, g);
  plane(14, 9, MM.board, -10, 11, -13.7, 0, g); for (const [a, b] of [[-17, 6.2], [-3, 6.2], [-17, 15.8], [-3, 15.8]]) put(tbox(0.4, 0.4, 0.4, 1), MM.frame, a, b, -13.6, g);  // chalkboard frame corners
  put(tbox(14.4, 0.6, 0.6, 1), MM.frame, -10, 6.2, -13.6, g); put(tbox(14.4, 0.6, 0.6, 1), MM.frame, -10, 15.8, -13.6, g); for (const sx of [-17, -3]) put(tbox(0.6, 10, 0.6, 1), MM.frame, sx, 11, -13.6, g);
  plane(7, 7, MM.win, 11, 12, -13.7, 0, g); put(tbox(7.6, 0.6, 0.6, 1), MM.frame, 11, 15.4, -13.5, g); put(tbox(7.6, 0.6, 0.6, 1), MM.frame, 11, 8.6, -13.5, g); put(tbox(0.6, 7, 0.6, 1), MM.frame, 11, 12, -13.5, g);
  // a low kids' table + stools
  put(tbox(12, 0.5, 5, 1), MM.table, 0, 3.0, 0, g); for (const [sx, sz] of [[-5, -1.8], [5, -1.8], [-5, 1.8], [5, 1.8]]) put(cyl(0.4, 0.4, 2.8, 6), MM.tableD, sx, 1.4, sz, g);
  for (const sx of [-4, -1.3, 1.4, 4.1]) put(cyl(0.7, 0.6, 1.8, 8), MM.stool, sx, 0.9, 3.4, g);
  // clay sculptures that appear on the table as the kids make them
  const sculpt = grp(0, 3.3, 0, 0, g); world.userData.sculpt = sculpt; sculpt.visible = false;
  for (let k = 0; k < 5; k++) put(cyl(0.3, 0.3, 0.3, 5), [MM.red, MM.yel, MM.blu, MM.grn, MM.red][k], -1 + Math.cos(k / 5 * 7) * 1.1, 0.3, Math.sin(k / 5 * 7) * 0.8, sculpt);  // a star-ish ring
  for (let k = 0; k < 6; k++) ball(0.4, [MM.blu, MM.grn][k % 2], 2.6 + k * 0.5, 0.3 + Math.sin(k) * 0.2, 1.2, sculpt);  // a snake
  // a craft article pinned to the wall
  signPlane(5, 3, 'CRAFTS', '#f0ead6', '#5a4632', 'IDEAS', 4, 5.5, -13.7, 0, g);
}

// ---------- faint ceiling light motes + a couple of soft clouds (for any sky) ----------
{ const r = P.rng(9); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.25, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, x: (r() - 0.5) * 60, y: 2 + r() * 20, z: -12 + r() * 20, base: 300 * (i % 3), sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const cam = W.cx ?? 0, t = f / 30;
  const U = world.userData;
  // soot wiped off the wallpaper during the cleaning shot
  if (U.soot) U.soot.material.opacity = 1 - 0.95 * R(f, 236, 372);
  if (U.wipe) U.wipe.visible = f >= 546 && f <= 616;
  // coal glow -> blue gas flame
  if (U.glow) U.glow.material.color.setStyle(f < 505 ? '#ff7a2a' : '#4a3a30');
  if (U.gas) { U.gas.visible = f >= 500; const s = 0.8 + 0.2 * Math.sin(t * 9); U.gas.scale.set(1, s, 1); }
  // cobweb + dust once nobody needs it
  if (U.web) U.web.visible = f >= 615;
  // hero product morph
  if (U.heroDoh) U.heroDoh.visible = f < 160 || f >= 1191;
  if (U.tub) U.tub.visible = f >= 1126 && f < 1205;
  if (U.soap) { const show = f >= 1132 && f < 1175; U.soap.visible = show; U.soap.position.x = 3.6 + R(f, 1140, 1172) * 7; U.soap.position.y = 6.4 - R(f, 1150, 1175) * 5; }
  if (U.splash) U.splash.visible = f >= 1165 && f < 1205;
  if (U.pile) U.pile.visible = f >= 1245;
  // kids' sculptures appear as they squish
  if (U.sculpt) U.sculpt.visible = f >= 968;
  // drifting motes
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.base + s.x + Math.sin(t * s.sp + s.ph) * 1.5, s.y + Math.cos(t * s.sp + s.ph) * 1.0, s.z); }
}
