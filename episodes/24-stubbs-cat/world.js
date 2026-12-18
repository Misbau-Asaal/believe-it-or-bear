// ================= 24 Stubbs the Cat: inside Nagley's general store, Talkeetna's main street under Denali, a polling table, and the car Stubbs lounged on =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0 except the store floor (y 0) and the counter top (y ~1.0).
// STORE at x 0: a warm log-walled general store - plank floor, a long counter, shelves of goods, a wood stove, a window to the snow.
// STREET at x 300: Talkeetna's dirt main street - wooden false-front stores (NAGLEY'S), spruce, snow, and Denali white on the horizon.
// POLL at x 600: a polling table outside a cabin - a ballot box, a VOTE banner and two dull candidate posters on a board.
// CAR at x 900: an old pickup parked by the store, its hood the mayor's favourite perch, Denali behind.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1997);
let smoke = [], snow = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a5a74') }, shal: { value: new THREE.Color('#58929f') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.12 + r() * 0.2; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const logTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 40) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 256, 4); g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.05})`; g.fillRect(0, y + 6, 256, 30);
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,40,24,.3)'; g.beginPath(); g.ellipse(r() * 256, y + 20, 5, 14, 0, 0, 7); g.fill(); } } return c; };
const plankTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 36) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(x, 0, 3, 256); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(x + 4, 0, 28, 256); } return c; };
const snowTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#eef3f8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,215,230,.5)' : 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 3, 0, 7); g.fill(); } return c; };
const dirtSnowTex = () => { const [c, g] = cv2(256, 256), r = P.rng(8); g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ['#e8eef4', '#8a7e6e', '#cdd4dc'][i % 3]; g.globalAlpha = 0.3 + r() * 0.4; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 4, 0, 7); g.fill(); } g.globalAlpha = 1; return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = FONT(sub ? 92 : 120, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 104 : 128);
  if (sub) { g.font = FONT(46, 'bold'); g.fillText(sub, 256, 188); } return c; };
const posterTex = (seed) => { const [c, g] = cv2(256, 320), r = P.rng(seed); g.fillStyle = '#f0ead8'; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(128, 120, 64, 78, 0, 0, 7); g.fill();                 // a dull grey head
  g.fillStyle = '#6a6a72'; g.fillRect(64, 190, 128, 70);
  g.fillStyle = '#2a2a30'; g.font = FONT(30, '900'); g.textAlign = 'center'; g.fillText('VOTE', 128, 296); return c; };

// ---------- materials ----------
const MM = {
  snow: texM(snowTex(), 30, 30), floor: texM(plankTex('#8a6a46', 7), 7, 7), road: texM(dirtSnowTex(), 14, 14),
  log: texM(logTex('#9a7850', 3), 3, 3), logD: texM(logTex('#6e5436', 5), 3, 3), logR: texM(logTex('#7a3a2a', 9), 3, 3),
  plankW: texM(plankTex('#b89a72', 11), 4, 4), wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), oak: toon({ color: '#a8824e' }),
  shelf: toon({ color: '#7a5a3a' }), goods1: toon({ color: '#c84a3a' }), goods2: toon({ color: '#3a7a8a' }), goods3: toon({ color: '#e8c050' }), goods4: toon({ color: '#5a8a4a' }), can: toon({ color: '#c8ccd0' }),
  stove: toon({ color: '#2a2a30' }), stoveG: toon({ color: '#e87a2a' }), iron: toon({ color: '#3a3a42' }), steel: toon({ color: '#aab2bc' }),
  glass: toon({ color: '#bcd8e4' }), warmGlass: toon({ color: '#f4d890' }), counter: toon({ color: '#8a5a36' }), counterT: toon({ color: '#b0855a' }),
  spruce: toon({ color: '#2a4a36' }), spruceD: toon({ color: '#1e3a28' }), trunk: toon({ color: '#4a3626' }), rock: toon({ color: '#8a8690' }), rockD: toon({ color: '#5e5a64' }),
  mtn: toon({ color: '#cdd8e6' }), mtnSnow: toon({ color: '#f4f8fc' }), mtnShad: toon({ color: '#a8b6c8' }),
  carR: toon({ color: '#9a3a32' }), carD: toon({ color: '#6e2a24' }), tyre: toon({ color: '#22222a' }), chrome: toon({ color: '#c4ccd4' }), carGlass: toon({ color: '#9ab4c0' }),
  red: toon({ color: '#c8282b' }), cream: toon({ color: '#f0ead8' }), board: toon({ color: '#6a4a2e' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 18, 12), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat) => put(tbox(x1 - x0, 2, 240, 3), mat, (x0 + x1) / 2, -1.001, 30);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);
/** a conifer */
const spruce = (x, z, h = 8, parent = world) => { put(cyl(0.16, 0.26, h * 0.2, 6), MM.trunk, x, h * 0.1, z, parent);
  for (let i = 0; i < 4; i++) { const t = i / 4; put(new THREE.ConeGeometry((0.95 - t * 0.6) * h * 0.3, h * 0.34, 8), i % 2 ? MM.spruceD : MM.spruce, x, h * (0.22 + t * 0.22), z, parent); }
  put(new THREE.SphereGeometry(h * 0.1, 7, 5), MM.mtnSnow, x, h * 0.92, z, parent); };
/** a false-front wooden store */
const storeFront = (g, w, h, wall, roof) => { put(tbox(w, h, 6, 2), wall, 0, h / 2, 0, g);
  put(tbox(w + 0.6, h * 0.5, 0.4, 1), wall, 0, h + h * 0.22, 2.9, g);                 // the tall false front
  put(tbox(w + 0.8, 0.4, 7, 1), roof, 0, h + 0.2, 0, g);
  put(tbox(w + 0.9, 0.3, 2.6, 1), MM.snow, 0, h + 0.42, 1.8, g);                     // snow on the roof
  for (const dx of [-w / 2 + 1.4, w / 2 - 1.4]) { put(tbox(1.6, 1.8, 0.2, 1), MM.warmGlass, dx, 1.9, 3.0, g); put(tbox(1.9, 0.2, 0.3, 1), wall, dx, 2.85, 3.05, g); }
  put(tbox(1.5, 2.6, 0.2, 1), MM.woodD, 0, 1.3, 3.0, g); put(tbox(0.7, 0.3, 0.3, 1), MM.warmGlass, 0, 2.3, 3.08, g);
  put(tbox(w + 1.2, 0.3, 2.4, 1), MM.wood, 0, 0.08, 4.4, g);                          // the boardwalk porch
  for (let i = 0; i < 4; i++) put(cyl(0.12, 0.12, 2.6, 6), MM.woodD, -w / 2 + 0.6 + i * (w / 3), 1.3, 5.3, g);
  put(tbox(w + 1.4, 0.3, 0.4, 1), MM.wood, 0, 2.7, 5.4, g); };

// ================= STORE interior (x 0) =================
{ flat(16, 14, MM.floor, 0, 0.02, -1);
  plane(16, 9, MM.log, 0, 4.5, -5); for (const s of [-1, 1]) plane(14, 9, MM.logD, s * 8, 4.5, 1, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  plane(16, 8, MM.plankW, 0, 7.6, -1).rotation.x = Math.PI / 2;
  // the window to the snow
  { const gg = grp(-4.2, 0, -4.9); put(tbox(3.2, 2.4, 0.2, 1), MM.glass, 0, 3.2, 0, gg); put(tbox(3.6, 0.24, 0.3, 1), MM.woodD, 0, 4.5, 0, gg); put(tbox(3.6, 0.24, 0.3, 1), MM.woodD, 0, 1.9, 0, gg);
    put(tbox(0.16, 2.6, 0.26, 1), MM.woodD, 0, 3.2, 0, gg); put(tbox(3.4, 0.16, 0.26, 1), MM.woodD, 0, 3.2, 0, gg); put(tbox(3.6, 0.3, 0.4, 1), MM.snow, 0, 4.76, 0.1, gg); }
  // shelves of goods along the back wall
  for (let k = 0; k < 3; k++) { put(tbox(9, 0.16, 1.0, 1), MM.shelf, 2.5, 2.0 + k * 1.6, -4.5);
    for (let i = 0; i < 10; i++) { const m = [MM.goods1, MM.goods2, MM.goods3, MM.goods4, MM.can][(i + k) % 5];
      put(i % 3 === 0 ? cyl(0.22, 0.22, 0.6, 8) : tbox(0.44, 0.6, 0.4, 1), m, -1.4 + i * 0.9, 2.5 + k * 1.6, -4.5); } }
  // the long counter (Stubbs' domain), with a till and a jar
  { const gg = grp(1.6, 0, 1.4); put(tbox(6.4, 1.0, 1.4, 1), MM.counter, 0, 0.5, 0, gg); put(tbox(6.7, 0.12, 1.6, 1), MM.counterT, 0, 1.06, 0, gg);
    for (const dx of [-3.0, 3.0]) put(tbox(0.2, 1.0, 1.5, 1), MM.counterD || MM.woodD, dx, 0.5, 0, gg);
    put(tbox(0.9, 0.6, 0.7, 1), MM.iron, -2.4, 1.4, -0.1, gg); put(cyl(0.3, 0.34, 0.6, 10), MM.glass, 2.3, 1.42, 0, gg); put(cyl(0.3, 0.3, 0.1, 10), MM.goods1, 2.3, 1.76, 0, gg); }
  // a wood stove with a warm glow and a pipe
  { const gg = grp(5.4, 0, -2.2); put(cyl(0.7, 0.8, 1.6, 12), MM.stove, 0, 0.8, 0, gg); put(cyl(0.82, 0.82, 0.12, 12), MM.stove, 0, 1.64, 0, gg);
    put(tbox(0.7, 0.5, 0.1, 1), MM.stoveG, 0, 0.7, 0.72, gg); put(cyl(0.16, 0.16, 6, 8), MM.iron, 0, 4.6, 0, gg); }
  put(tbox(2.0, 0.1, 2.6, 1), MM.logR, -2.0, 0.06, 2.4);                              // a rug
}

// ================= STREET (x 300) =================
const SX = 300;
land(238, 404, MM.snow);
{ flat(150, 24, MM.road, SX, 0.03, 6);
  // Denali and the range, far off
  put(new THREE.ConeGeometry(42, 44, 7), MM.mtn, SX + 6, 16, -118); put(new THREE.ConeGeometry(20, 24, 7), MM.mtnSnow, SX + 6, 32, -118);
  for (const [dx, h, r] of [[-54, 30, 30], [60, 26, 26], [-96, 22, 22], [104, 20, 22]]) { put(new THREE.ConeGeometry(r, h, 6), MM.mtnShad, SX + dx, h / 2, -128); put(new THREE.ConeGeometry(r * 0.5, h * 0.4, 6), MM.mtnSnow, SX + dx, h * 0.82, -128); }
  // false-front stores down one side, Nagley's in the middle
  storeFront(grp(SX - 11, 0, -6, 0.05), 7, 4.2, MM.logR, MM.logD);
  storeFront(grp(SX, 0, -6.6), 8, 4.8, MM.log, MM.logD);
  signPlane(6.2, 1.5, "NAGLEY'S", "#3a2a1a", "#e8c050", "GENERAL STORE", SX, 6.1, -3.4);
  storeFront(grp(SX + 11.5, 0, -6, -0.05), 7, 4.2, MM.plankW, MM.logD);
  // spruce, a hydrant-ish post, snow banks
  for (const [x, z, h] of [[SX - 17, 2, 9], [SX + 18, 1, 10], [SX - 21, 8, 7], [SX + 22, 7, 8]]) spruce(x, z, h);
  for (let i = 0; i < 5; i++) ball(1.2 + rW(), MM.snow, SX - 18 + i * 9, 0.2, 10 + (i % 2) * 2, 1.4, 0.5, 1.2);
  signPlane(3.0, 1.6, "TALKEETNA", "#2a4a3a", "#f0ead8", "POP. ~900", SX - 4, 2.2, 9.5, 0.2);
  for (let i = 0; i < 3; i++) { const s = ball(1.0 + rW() * 0.8, MM.snow, SX - 11 + i * 0.5, 5 + i, -6, 1, 0.9, 1);
    s.userData.ndSkip = true; s.material = new THREE.MeshBasicMaterial({ color: '#dfe6ee', transparent: true, opacity: 0, fog: false }); smoke.push(s); }
}

// ================= POLL (x 600) =================
const PX = 600;
land(538, 700, MM.snow);
{ flat(90, 20, MM.road, PX, 0.03, 8);
  storeFront(grp(PX, 0, -7), 8, 4.4, MM.log, MM.logD);
  signPlane(4.4, 1.2, "TOWN HALL?", "#3a2a1a", "#e8c050", null, PX, 5.6, -4.0);
  // the polling table with a ballot box
  { const gg = grp(PX - 0.5, 0, 2.2); put(tbox(3.4, 0.14, 1.4, 1), MM.wood, 0, 1.0, 0, gg); for (const [dx, dz] of [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]]) put(tbox(0.12, 1.0, 0.12, 1), MM.woodD, dx, 0.5, dz, gg);
    put(tbox(1.2, 1.0, 1.0, 1), MM.board, 0, 1.56, 0, gg); put(tbox(1.26, 0.12, 1.06, 1), MM.woodD, 0, 2.08, 0, gg); put(tbox(0.5, 0.06, 0.12, 1), MM.iron, 0, 2.12, 0, gg);
    signPlane(1.1, 0.5, "VOTES", "#f0ead8", "#2a2a30", null, 0, 1.56, 0.52, 0, gg);
    put(tbox(0.6, 0.02, 0.5, 1), MM.cream, 0.9, 1.08, 0.2, gg).rotation.z = 0.1; }
  // a board with two dull candidate posters and a VOTE banner
  { const gg = grp(PX + 3.6, 0, 1.0, -0.3); put(tbox(0.2, 3.0, 2.8, 1), MM.board, 0, 1.6, 0, gg); for (const dz of [-0.75, 0.75]) plane(1.1, 1.4, toon({ map: clampTex(posterTex(dz > 0 ? 2 : 4)) }), 0.12, 1.9, dz, Math.PI / 2, gg); }
  for (const [x, z, h] of [[PX - 14, 3, 9], [PX + 15, 2, 10], [PX + 18, 8, 7]]) spruce(x, z, h);
  put(new THREE.ConeGeometry(34, 36, 7), MM.mtnShad, PX + 20, 14, -120); put(new THREE.ConeGeometry(16, 18, 7), MM.mtnSnow, PX + 20, 27, -120);
}

// ================= CAR (x 900) =================
const CX = 900;
land(838, 1000, MM.snow);
{ flat(120, 22, MM.road, CX, 0.03, 8);
  storeFront(grp(CX + 7, 0, -7, -0.03), 8, 4.6, MM.log, MM.logD);
  signPlane(5.0, 1.3, "NAGLEY'S", "#3a2a1a", "#e8c050", "GENERAL STORE", CX + 7, 6.0, -4.2);
  // an old pickup, side-on, its hood the mayor's perch
  { const gg = grp(CX - 1.5, 0, 3.0, 0.15);
    put(tbox(5.4, 1.1, 2.2, 2), MM.carR, 0, 1.0, 0, gg);                               // bed/body
    put(tbox(2.6, 1.3, 2.1, 2), MM.carR, -1.1, 1.9, 0, gg);                            // cab
    put(tbox(2.2, 0.9, 1.9, 1), MM.carGlass, -1.1, 2.5, 0, gg);
    put(tbox(2.6, 0.5, 2.2, 1), MM.carR, 1.4, 1.5, 0, gg);                             // hood
    put(tbox(2.7, 0.1, 2.3, 1), MM.snow, 1.4, 1.78, 0, gg);                            // snow on the hood edge
    put(tbox(5.6, 0.3, 2.3, 1), MM.carD, 0, 0.5, 0, gg);
    for (const dx of [-1.7, 1.7]) { put(cyl(0.6, 0.6, 0.5, 14), MM.tyre, dx, 0.5, 1.15, gg).rotation.x = Math.PI / 2; put(cyl(0.26, 0.26, 0.52, 10), MM.chrome, dx, 0.5, 1.16, gg).rotation.x = Math.PI / 2; }
    put(tbox(0.5, 0.3, 2.0, 1), MM.chrome, 2.75, 1.35, 0, gg); }
  for (const [x, z, h] of [[CX - 16, 3, 9], [CX + 18, 2, 11], [CX - 20, 9, 7], [CX + 21, 8, 9]]) spruce(x, z, h);
  for (let i = 0; i < 5; i++) ball(1.3 + rW(), MM.snow, CX - 16 + i * 9, 0.2, 11 + (i % 2) * 2, 1.4, 0.5, 1.2);
  put(new THREE.ConeGeometry(44, 46, 7), MM.mtn, CX - 4, 17, -120); put(new THREE.ConeGeometry(22, 26, 7), MM.mtnSnow, CX - 4, 34, -120);
  for (const [dx, h, r] of [[-60, 30, 28], [66, 28, 26]]) { put(new THREE.ConeGeometry(r, h, 6), MM.mtnShad, CX + dx, h / 2, -130); put(new THREE.ConeGeometry(r * 0.5, h * 0.4, 6), MM.mtnSnow, CX + dx, h * 0.82, -130); }
}

// ---------- falling snow (shared across the outdoor places) ----------
{ for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 + rW() * 0.06, 5, 4), new THREE.MeshBasicMaterial({ color: '#f4f8fc', fog: false }));
    s.userData.ndSkip = true; scene.add(s); snow.push({ m: s, dx: -13 + rW() * 26, y0: rW() * 12, z: -5 + rW() * 18, sp: 1.1 + rW() * 1.2, dr: rW() * 6.28 }); } }

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(41);
  for (let i = 0; i < 9; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.1); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 700 + r() * 320; m.position.set(500 + Math.cos(a) * d, 150 + r() * 150, Math.sin(a) * d); m.scale.setScalar(150 + r() * 120);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const cam = W.cx ?? 300;
  for (let i = 0; i < smoke.length; i++) { const s = smoke[i], k = ((f / 30) * 0.18 + i / smoke.length) % 1;
    s.position.y = 5 + k * 4; s.material.opacity = 0.5 * Math.sin(Math.PI * k); }
  const t = f / 30;
  for (let i = 0; i < snow.length; i++) { const s = snow[i];
    let y = (s.y0 - t * s.sp) % 12; if (y < 0) y += 12;
    s.m.position.set(cam + s.dx + Math.sin(t * 0.7 + s.dr) * 0.8, y, s.z); }
}
