// ================= 34 The Slinky (Richard James, 1943): the walking-spring toy born from a dropped sample =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0. EVERY stage call passes its group g as parent.
// WORKSHOP at x 0:   a wartime naval workshop - riveted steel walls, a porthole, a workbench with a gimballed gauge James is trying
//                    to steady, a tall shelf of spring samples, and a descending stack of books the spring "walks" down to the floor.
// HOME     at x 300: a cosy 1940s sitting room - rug, armchair, lamp, warm window - where Betty names the toy.
// STORE    at x 600: a department store at Christmas - a counter with a sloped ramp, garland, a wall of toy boxes, a sale sign.
// The star prop is `slinky`, a coil of torus rings assembled into an arch that walks down a path (walkSlinky in worldState).
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], snow = [], sparks = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3a4a52') }, shal: { value: new THREE.Color('#4a5a62') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const steelTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#5a6a72'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#3e4a52'; g.lineWidth = 3; for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.fillStyle = '#4a565e'; for (let x = 8; x < 256; x += 64) for (let y = 14; y < 256; y += 40) g.fillRect(x, y, 6, 6); return c; };
const concreteTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#7a7670'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#64605a'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); const x = (i * 97 % 256), y = (i * 53 % 256); g.moveTo(x, y); g.lineTo(x + 14, y - 10); g.stroke(); } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const rugTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#9a3a3a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d8b24a'; g.lineWidth = 4; g.strokeRect(10, 10, 108, 108); g.strokeRect(24, 24, 80, 80); g.strokeStyle = '#e0d4b0'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(64, 64, 8 + i * 4, 0, 7); g.stroke(); } return c; };
const paperTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 2; for (let x = 16; x < 128; x += 24) for (let y = 16; y < 128; y += 24) { g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x, y + 5); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.stroke(); } return c; };
const tileTex = () => { const [c, g] = cv2(128, 128); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#d8d2c6' : '#b8b0a2'; g.fillRect(i * 64, j * 64, 64, 64); } return c; };
const storeWallTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#c8b89a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a89878'; g.lineWidth = 3; for (let x = 0; x <= 128; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const boxTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#e24a4a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f4ecd8'; g.fillRect(8, 40, 112, 48); g.strokeStyle = '#2a4a8a'; g.lineWidth = 3; g.strokeRect(8, 40, 112, 48); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(28 + i * 16, 64, 7, Math.PI, 0); g.stroke(); } g.fillStyle = '#1e2a4a'; g.font = FONT(15, '900'); g.textAlign = 'center'; g.fillText('SLINKY', 64, 26); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(512, 200); g.fillStyle = bg; g.fillRect(0, 0, 512, 200); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, 180); g.fillStyle = fg; g.font = FONT(74, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 104); return c; };

// ---------- materials ----------
const MM = {
  wfloor: texM(concreteTex(), 7, 7), wwall: texM(steelTex(), 4, 4), girder: toon({ color: '#3e4a52' }), rivet: toon({ color: '#6a757c' }),
  porthole: toon({ color: '#1e3a4a' }), portRim: toon({ color: '#7a848c' }), sky: toon({ color: '#5a7a8a' }),
  bench: toon({ map: clampTex(woodTex('#7a5a38')) }), benchD: toon({ color: '#4a3622' }), vice: toon({ color: '#3a4650' }),
  gaugeB: toon({ color: '#2a3238' }), gaugeF: toon({ color: '#e8e2d2' }), gaugeArm: toon({ color: '#b83a3a' }), brass: toon({ color: '#c8a24a' }),
  shelf: toon({ color: '#5a4630' }), shelfD: toon({ color: '#3e3020' }), steel: toon({ color: '#aeb6bc' }), steelD: toon({ color: '#7e868c' }),
  bookR: toon({ color: '#b83a3a' }), bookG: toon({ color: '#3a7a5a' }), bookB: toon({ color: '#3a5a8a' }), bookY: toon({ color: '#c8a24a' }), bookPg: toon({ color: '#e8e0cc' }),
  crate: toon({ color: '#9a7a4a' }), tool: toon({ color: '#4a5058' }),
  // home
  hfloor: texM(woodTex('#8a6238'), 8, 8), hwall: texM(paperTex('#c8a878', '#b89868'), 3, 3), rug: texM(rugTex(), 2, 2), wain: toon({ color: '#7a5a3a' }),
  chairH: toon({ color: '#4a6a7a' }), chairD: toon({ color: '#35505c' }), cushion: toon({ color: '#c88a4a' }), lampB: toon({ color: '#6a4a2a' }), lampSh: toon({ color: '#e8c86a' }),
  sidetab: toon({ color: '#6a4a2e' }), hwin: toon({ color: '#f0d890' }), frame: toon({ color: '#5a4030' }), lampGlow: toon({ map: clampTex(glowTex('rgba(255,210,120,0.95)')), transparent: true, side: THREE.DoubleSide }),
  // store
  sfloor: texM(tileTex(), 8, 8), swall: texM(storeWallTex(), 4, 4), counter: toon({ color: '#9a7046' }), counterT: toon({ color: '#c8a874' }),
  ramp: toon({ color: '#c8b088' }), rampE: toon({ color: '#9a7a4a' }), box: toon({ map: clampTex(boxTex()) }), boxTop: toon({ color: '#c23a3a' }),
  garland: toon({ color: '#2a6a3a' }), baubleR: toon({ color: '#d83a3a' }), baubleG: toon({ color: '#d8b24a' }), shelfS: toon({ color: '#b8a888' }),
  glow: toon({ map: clampTex(glowTex('rgba(255,230,160,0.95)')), transparent: true, side: THREE.DoubleSide }),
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

/** a book as a thin box with a page edge and a dark spine */
const book = (w, h, d, col, x, y, z, parent, ry = 0) => { const g = grp(x, y, z, ry, parent); put(tbox(w, h, d, 1), col, 0, 0, 0, g); put(tbox(w * 0.94, h * 0.7, d * 1.02, 1), MM.bookPg, w * 0.06, 0, 0, g); put(tbox(w * 0.12, h, d * 1.03, 1), MM.benchD, -w * 0.44, 0, 0, g); return g; };

// ================= the walking Slinky (a coil of torus rings) =================
const SR = 15, SCR = 0.62, STU = 0.085;
const slinky = new THREE.Group(); world.add(slinky);
const arch = new THREE.Group(); slinky.add(arch);
const slRings = [];
for (let i = 0; i < SR; i++) slRings.push(put(new THREE.TorusGeometry(SCR, STU, 7, 18), i % 2 ? MM.steel : MM.steelD, 0, 0, 0, arch));
slinky.visible = false;
world.userData.slinky = slinky; world.userData.arch = arch; world.userData.slRings = slRings;
const _Z = new THREE.Vector3(0, 0, 1), _T = new THREE.Vector3();
/** lay the rings into an arch of the given span/height, with a travelling compression wave (ph) */
function layoutArch(span, archH, ph) {
  for (let i = 0; i < SR; i++) {
    const u = i / (SR - 1), th = Math.PI * u;
    const x = -Math.cos(th) * span / 2, y = Math.sin(th) * archH;
    const r = slRings[i]; r.position.set(x, y, 0);
    _T.set(Math.sin(th) * span / 2, Math.cos(th) * archH, 0).normalize();
    r.quaternion.setFromUnitVectors(_Z, _T);
    const sc = 0.82 + 0.3 * Math.sin(u * 9 - ph);   // coil breathing / travelling wave
    r.scale.setScalar(sc);
  }
}

// ================= WORKSHOP (x 0) =================
// Characters are ~2.3 m tall, so interactive props (bench, shelf, book staircase) are at human scale; walls/girders/porthole stay big.
land(-40, 40, MM.wfloor, -6, 60);
{ const g = grp(0, 0, 0);
  plane(70, 40, MM.wwall, 0, 18, -20, 0, g); plane(40, 40, MM.wwall, -28, 18, 0, Math.PI / 2, g); plane(40, 40, MM.wwall, 28, 18, 0, -Math.PI / 2, g);
  for (let i = -3; i <= 3; i++) put(tbox(1.0, 40, 1.0, 1), MM.girder, i * 10, 18, -19.4, g);               // vertical girders
  put(tbox(70, 1.2, 1.2, 1), MM.girder, 0, 32, -19.3, g);
  // a porthole with daylight
  const ph = grp(16, 20, -19.5, 0, g); put(new THREE.TorusGeometry(3.2, 0.6, 8, 20), MM.portRim, 0, 0, 0.2, ph); put(cyl(2.9, 2.9, 0.3, 20), MM.porthole, 0, 0, 0, ph).rotation.x = Math.PI / 2; put(cyl(2.95, 2.95, 0.2, 20), MM.sky, 0, 0, -0.1, ph).rotation.x = Math.PI / 2;
  for (const a of [0, 1.57]) put(tbox(0.4, 6.4, 0.4, 1), MM.portRim, 0, 0, 0.3, ph).rotation.z = a;
  // the workbench (human height ~2.3 m top) with a vice and the gimballed gauge
  const wb = grp(-5, 0, -10, 0, g);
  put(tbox(7.5, 0.4, 3.4, 1), MM.bench, 0, 2.3, 0, wb); for (const sx of [-3.2, 3.2]) for (const sz of [-1.3, 1.3]) put(tbox(0.4, 2.3, 0.4, 1), MM.benchD, sx, 1.15, sz, wb);
  put(tbox(1.0, 0.9, 0.7, 1), MM.vice, -2.8, 2.9, 0.3, wb); put(cyl(0.09, 0.09, 1.4, 8), MM.steel, -2.8, 2.9, 1.1, wb).rotation.x = 1.57;
  // the gauge on a gimbal ring (rocks during "warship")
  const gm = grp(2.2, 3.1, 0, 0, wb); world.userData.gimbal = gm;
  put(new THREE.TorusGeometry(0.95, 0.09, 6, 18), MM.brass, 0, 0, 0, gm).rotation.x = Math.PI / 2; put(new THREE.TorusGeometry(0.78, 0.07, 6, 18), MM.brass, 0, 0, 0, gm);
  put(cyl(0.62, 0.62, 0.32, 18), MM.gaugeB, 0, 0, 0, gm); put(cyl(0.56, 0.56, 0.06, 18), MM.gaugeF, 0, 0, 0.2, gm); world.userData.gaugeArm = put(tbox(0.42, 0.06, 0.04, 1), MM.gaugeArm, 0.16, 0, 0.24, gm);
  for (let i = 0; i < 3; i++) put(new THREE.TorusGeometry(0.26, 0.05, 6, 14), MM.steel, -1.4 + i * 0.7, 2.6, -0.9, wb).rotation.x = Math.PI / 2;  // spring samples on the bench
  // the high shelf where the spring sample sits (James reaches up to knock it off)
  const sh = grp(-15, 0, -9, 0, g);
  put(tbox(4.2, 0.3, 2.2, 1), MM.shelf, 0, 4.5, 0, sh); for (const sx of [-1.8, 1.8]) put(tbox(0.3, 0.6, 0.3, 1), MM.shelfD, sx, 4.1, 0.8, sh);
  for (let i = 0; i < 2; i++) put(cyl(0.34, 0.34, 0.9, 7), MM.steel, -1.1 + i * 1.3, 5.1, -0.3, sh); put(new THREE.TorusGeometry(0.4, 0.08, 6, 14), MM.steelD, 1.2, 4.75, 0.4, sh).rotation.x = Math.PI / 2;
  // the descending stack of books from the shelf down to the floor (the "staircase" the spring walks)
  const bk = grp(-13.4, 0, -8, 0, g); world.userData.books = bk;
  book(2.3, 0.5, 1.9, MM.bookR, 0.0, 3.9, 0, bk, 0.05); book(2.1, 0.45, 1.8, MM.bookB, 1.2, 3.15, 0.1, bk, -0.04); book(2.0, 0.45, 1.7, MM.bookG, 2.3, 2.45, 0, bk, 0.03);
  book(1.9, 0.4, 1.6, MM.bookY, 3.3, 1.75, 0.1, bk, -0.02); book(1.8, 0.4, 1.5, MM.bookR, 4.2, 1.05, 0, bk, 0.04);
  // a low crate on the floor + scattered tools
  put(tbox(2.6, 2.0, 2.0, 2), MM.crate, -20, 1.0, -6, g); for (let i = 0; i < 2; i++) put(tbox(1.4, 0.18, 0.36, 1), MM.tool, -2 + i * 2.6, 0.1, -3.5, g).rotation.y = i;
}

// ================= HOME (x 300) =================
const HX = 300;
land(HX - 40, HX + 40, MM.hfloor, -6, 60);
{ const g = grp(HX, 0, 0);
  plane(60, 34, MM.hwall, 0, 17, -20, 0, g); plane(60, 5, MM.wain, 0, 2.5, -19.8, 0, g);
  plane(40, 34, MM.hwall, -24, 17, 0, Math.PI / 2, g); plane(40, 34, MM.hwall, 24, 17, 0, -Math.PI / 2, g);
  flat(22, 16, MM.rug, 0, 0.02, -4, g);
  // a warm window
  plane(9, 11, MM.hwin, -14, 16, -19.7, 0, g); put(tbox(10.4, 0.7, 0.7, 1), MM.frame, -14, 22, -19.5, g); put(tbox(0.7, 12, 0.7, 1), MM.frame, -14, 16, -19.5, g);
  // an armchair
  const ch = grp(8, 0, -6, -0.4, g); put(tbox(5, 1.6, 5, 1), MM.chairH, 0, 2.2, 0, ch); put(tbox(5, 4.6, 1.2, 1), MM.chairH, 0, 4.4, -1.9, ch); for (const sx of [-2.6, 2.6]) put(tbox(1.2, 3.4, 5, 1), MM.chairD, sx, 2.8, 0, ch); put(tbox(4.4, 1.0, 4.4, 1), MM.cushion, 0, 3.2, 0.2, ch);
  // a side table with a lamp
  const st = grp(-7, 0, -7, 0, g); put(cyl(1.8, 1.6, 0.4, 16), MM.sidetab, 0, 4.2, 0, st); put(cyl(0.3, 0.3, 4.2, 8), MM.sidetab, 0, 2.1, 0, st);
  put(cyl(0.3, 0.3, 3, 8), MM.lampB, 0, 5.8, 0, st); put(cyl(1.6, 2.2, 2.2, 16), MM.lampSh, 0, 8.0, 0, st); bill(6, 6, MM.lampGlow, 0, 8, 0.2, st);
}

// ================= STORE (x 600) =================
const SX = 600;
land(SX - 40, SX + 40, MM.sfloor, -6, 60);
{ const g = grp(SX, 0, 0);
  plane(60, 34, MM.swall, 0, 17, -20, 0, g); plane(40, 34, MM.swall, -24, 17, 0, Math.PI / 2, g); plane(40, 34, MM.swall, 24, 17, 0, -Math.PI / 2, g);
  signPlane(18, 4, 'TOYS', '#2a4a8a', '#f4ecd0', 0, 27, -19.6, 0, g);
  // garland swags with baubles
  for (let s = -1; s <= 1; s++) { const gy = 24, gx = s * 13; for (let i = 0; i <= 10; i++) { const u = i / 10, xx = gx - 6 + u * 12, yy = gy - Math.sin(u * Math.PI) * 2.2; put(new THREE.SphereGeometry(0.5, 7, 6), MM.garland, xx, yy, -19.3, g); if (i % 3 === 1) put(new THREE.SphereGeometry(0.4, 8, 6), i % 2 ? MM.baubleR : MM.baubleG, xx, yy - 0.8, -19.1, g); } }
  // a wall of shelves with Slinky boxes (the stock that sells out)
  const wsh = grp(13, 0, -17, 0, g); world.userData.stockBoxes = [];
  for (let r = 0; r < 3; r++) { put(tbox(13, 0.4, 2.2, 1), MM.shelfS, 0, 8 + r * 4, 0, wsh); for (let i = 0; i < 5; i++) { const b = put(tbox(1.8, 2.2, 1.6, 1), MM.box, -5 + i * 2.5, 9.4 + r * 4, 0, wsh); world.userData.stockBoxes.push(b); } }
  // the demo counter with a sloped ramp the Slinky walks down
  const ct = grp(-6, 0, -8, 0, g);
  put(tbox(11, 5.0, 5, 1), MM.counter, 0, 2.5, 0, ct); put(tbox(11.4, 0.5, 5.4, 1), MM.counterT, 0, 5.1, 0, ct);
  const rp = grp(0, 5.4, 0.5, 0, ct); world.userData.ramp = rp;
  put(tbox(8.5, 0.4, 2.6, 1), MM.ramp, 0, 2.4, 0, rp).rotation.z = -0.5; put(tbox(0.4, 5, 2.6, 1), MM.rampE, -3.4, 1.4, 0, rp);
  for (let i = 0; i < 3; i++) put(tbox(1.8, 2.2, 1.6, 1), MM.box, 3.5, 6.4 + i * 2.2, -1.2, ct);
  // a little decorated tree in the corner
  const tr = grp(-18, 0, -13, 0, g); put(cyl(0.6, 0.6, 2, 8), MM.benchD, 0, 1, 0, tr); for (let i = 0; i < 3; i++) put(cyl(0.1, 3.4 - i, 3.4, 12), MM.garland, 0, 3 + i * 2.6, 0, tr); for (let i = 0; i < 6; i++) put(new THREE.SphereGeometry(0.35, 7, 6), i % 2 ? MM.baubleR : MM.baubleG, Math.cos(i) * 2, 4 + i * 0.9, Math.sin(i) * 1.5, tr);
  // crowd billboards (shoppers), toggled in for the rush
  world.userData.crowd = [];
  for (let i = 0; i < 6; i++) { const cc = ['#3a5a8a', '#8a3a4a', '#4a6a4a', '#6a4a7a', '#8a6a3a', '#3a6a7a'][i]; const m = bill(3.2, 6.4, toon({ color: cc }), -12 + i * 3.2, 3.2, -4 + (i % 2) * 1.5, g); m.visible = false; world.userData.crowd.push(m); }
}

// ---------- warmth motes ----------
{ const r = P.rng(12); for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#ffe6b0', transparent: true, opacity: 0.22, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: [0, HX, SX][i % 3], x: (r() - 0.5) * 30, y: 2 + r() * 20, z: -10 + r() * 14, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }
// ---------- falling snow (store window) ----------
{ const r = P.rng(7); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, fog: false })); m.userData.ndSkip = true; scene.add(m); snow.push({ m, x: SX - 16 + (r() - 0.5) * 10, y: r() * 26, z: -19, sp: 1 + r() * 1.5, ph: r() * 7 }); } }

// ---------- the walk paths (world points the slinky's foot follows) ----------
const WALK = [[-15, 4.65], [-13.4, 4.15], [-12.2, 3.38], [-11.1, 2.68], [-10.1, 1.95], [-9.2, 1.25], [-8, 0.45], [-5, 0.45], [-1.5, 0.45], [2, 0.45]];
const RAMPWALK = [[SX - 10, 9.0], [SX - 8, 8.3], [SX - 6, 7.6], [SX - 4, 6.9], [SX - 2, 6.2], [SX - 1, 5.35]];
function onPath(path, s) {
  const segs = path.length - 1; let t = clamp01(s) * segs; let k = Math.min(segs - 1, Math.floor(t)); let f = t - k;
  f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;   // ease in/out per step
  return [path[k][0] + (path[k + 1][0] - path[k][0]) * f, path[k][1] + (path[k + 1][1] - path[k][1]) * f];
}
/** place the walking slinky along a path at progress s (0..1), arch peak up, travelling coil wave */
function walkSlinky(path, s, t) {
  const [x, y] = onPath(path, s);
  const span = 1.5, archH = 1.15 + 0.15 * Math.sin(t * 9);
  layoutArch(span, archH, t * 7);
  const segs = path.length - 1, dir = Math.sign(path[segs][0] - path[0][0]) || 1;
  slinky.position.set(x - dir * span * 0.3, y + 0.05 * Math.abs(Math.sin(t * 9)), 0);
  slinky.rotation.set(0, dir > 0 ? 0 : Math.PI, 0);
  arch.rotation.z = 0.12 * Math.sin(t * 9) * dir;
}

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30; const t = f / 30, U = world.userData;
  // the gimballed gauge rocks while we talk about the rocking warship
  if (U.gimbal) { const rock = (f >= 170 && f < 460) ? 0.25 * Math.sin(t * 2.2) : 0; U.gimbal.rotation.z = rock; if (U.gaugeArm) U.gaugeArm.rotation.z = -rock * 2 + Math.sin(t * 6) * 0.3; }
  const wWalk = f >= 500 && f < 762, sWalk = (f >= 1050 && f < 1150) || (f >= 1233 && f < 1450);
  slinky.visible = (f >= 360 && f < 883) || (f >= 883 && f < 1014) || sWalk;
  if (wWalk) { walkSlinky(WALK, R(f, 505, 762), t); slinky.position.z = -7.8; }
  else if (f >= 360 && f < 500) { layoutArch(1.3, 0.95, t * 3); slinky.position.set(-15, 4.75, -8.3); slinky.rotation.set(0, 0, 0); arch.rotation.z = 0.05 * Math.sin(t * 2); }   // resting on the shelf
  else if (f >= 762 && f < 883) { layoutArch(1.4, 0.9 + 0.08 * Math.sin(t * 7), t * 5); slinky.position.set(2, 0.45, -7.8); slinky.rotation.set(0, 0, 0); arch.rotation.z = 0.1 * Math.sin(t * 6); }   // settled on the floor, still coiling
  else if (f >= 883 && f < 1014) { layoutArch(1.25, 1.0, t * 4); slinky.position.set(HX + 0.3, 2.2, -5.5); slinky.rotation.set(0, 0, 0); arch.rotation.z = 0.08 * Math.sin(t * 3); }   // held out at home / named
  else if (sWalk) { walkSlinky(RAMPWALK, f < 1150 ? R(f, 1055, 1145) : R(f, 1240, 1445), t); slinky.position.z = -7.3; }
  // store crowd rushes in; boxes sell out
  if (U.crowd) for (let i = 0; i < U.crowd.length; i++) U.crowd[i].visible = f >= 1150 && f < 1250;
  if (U.stockBoxes) { for (let i = 0; i < U.stockBoxes.length; i++) U.stockBoxes[i].visible = f < 1195 || (i / U.stockBoxes.length > R(f, 1195, 1230)); }
  for (let i = 0; i < snow.length; i++) { const s = snow[i]; const vis = f >= 1015; s.m.material.opacity = vis ? 0.8 : 0; if (vis) { const fall = ((t * s.sp + s.ph) % 1); s.m.position.set(s.x + Math.sin(t + s.ph) * 1.5, 26 - fall * 26, s.z); } }
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
