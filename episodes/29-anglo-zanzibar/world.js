// ================= 29 Anglo-Zanzibar War (27 Aug 1896): the shortest war in history =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors/sea at y 0. EVERY stage call passes its group g as parent.
// HARBOUR at x 0:   the bay off Stone Town - the Sultan's pale palace on the shore, Royal Navy warships on the water,
//                   the red Sultanate flag on the palace, a small German consulate to the right. Guns flash and the
//                   palace smokes during the bombardment; the flag comes down at the end.
// THRONE  at x 300: inside the palace - a gilded throne on a dais, arched colonnade, double doors (barricaded late),
//                   an old wheeled cannon, and a tall clock whose hands sweep to nine.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], puffs = [], flashes = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a5a74') }, shal: { value: new THREE.Color('#5a93ad') }, glint: { value: new THREE.Color('#dff') } };

// ---------- textures ----------
const seaTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#356f8c'; g.fillRect(0, 0, 256, 256); const r = P.rng(4);
  for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(190,225,235,${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 1.5; const y = r() * 256, x = r() * 256, w = 12 + r() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3, x + w, y); g.stroke(); } return c; };
const sandTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#cdb384'; g.fillRect(0, 0, 256, 256); const r = P.rng(6);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(150,120,80,0.3)' : 'rgba(230,215,180,0.4)'; g.fillRect(r() * 256, r() * 256, 2, 2); } return c; };
const stoneTex = (base, line) => { const [c, g] = cv2(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = line; g.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); const off = (y / 32) % 2 ? 16 : 0; for (let x = off; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } return c; };
const archTex = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#ece2c8'; g.fillRect(0, 0, 512, 256);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { const x = 56 + i * 100, y = 40 + row * 120; g.fillStyle = '#3a4a52'; g.beginPath(); g.moveTo(x - 24, y + 70); g.lineTo(x - 24, y + 24); g.arc(x, y + 24, 24, Math.PI, 0); g.lineTo(x + 24, y + 70); g.closePath(); g.fill();
    g.strokeStyle = '#b8a67e'; g.lineWidth = 5; g.stroke(); } return c; };
const flagTex = (cols) => { const [c, g] = cv2(128, 80); const n = cols.length; for (let i = 0; i < n; i++) { g.fillStyle = cols[i]; g.fillRect(0, i * 80 / n, 128, 80 / n); } return c; };
const clockTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#f2ece0'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#2a2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 7; g.beginPath(); g.arc(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50, 3.2, 0, 7); g.fill(); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = FONT(sub ? 50 : 70, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 92 : 128); if (sub) { g.font = FONT(30, 'bold'); g.fillText(sub, 256, 168); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(0.4, 'rgba(255,170,60,0.6)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const puffTex = () => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(90,90,96,0.92)'); gr.addColorStop(0.6, 'rgba(120,120,126,0.55)'); gr.addColorStop(1, 'rgba(140,140,146,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const cloudTex = () => { const [c, g] = cv2(128, 80); const gr = g.createRadialGradient(64, 42, 4, 64, 42, 60); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.7, 'rgba(250,250,252,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 80); return c; };

// ---------- materials ----------
const MM = {
  sea: texM(seaTex(), 10, 9), sand: texM(sandTex(), 8, 4), stone: texM(stoneTex('#dcd0b0', '#b6a67e'), 3, 3),
  pal: toon({ color: '#ece2c8' }), palD: toon({ color: '#c6b890' }), arch: toon({ map: clampTex(archTex()) }),
  dome: toon({ color: '#d8b24a' }), roof: toon({ color: '#9a6a3a' }), trim: toon({ color: '#b8956a' }),
  hull: toon({ color: '#44484f' }), hullD: toon({ color: '#2a2d33' }), deck: toon({ color: '#6a563c' }), supr: toon({ color: '#8a9098' }), funnel: toon({ color: '#26262a' }), metal: toon({ color: '#9aa0a8' }), gun: toon({ color: '#3a3d44' }),
  pole: toon({ color: '#6a5436' }), flagZ: toon({ map: clampTex(flagTex(['#b62a2a'])), side: THREE.DoubleSide }), flagDE: toon({ map: clampTex(flagTex(['#1a1a1a', '#f2f2f2', '#c01f1f'])), side: THREE.DoubleSide }),
  floor: texM(stoneTex('#c8b48c', '#a08858'), 6, 6), wall: toon({ color: '#d8cba8' }), col: toon({ color: '#e4d8ba' }), colD: toon({ color: '#bcae88' }),
  throne: toon({ color: '#c8a23a' }), throneD: toon({ color: '#8a6a1e' }), cushion: toon({ color: '#9a2a2a' }), rug: toon({ color: '#7a2a2a' }),
  door: toon({ color: '#5a3e24' }), doorD: toon({ color: '#3a2816' }), plank: toon({ color: '#8a6a44' }),
  wheel: toon({ color: '#5a4026' }), clock: toon({ map: clampTex(clockTex()) }), hand: toon({ color: '#2a2a2a' }), win: toon({ color: '#bfe0ec' }),
  glowY: toon({ map: clampTex(glowTex('rgba(255,210,90,1)')), transparent: true, side: THREE.DoubleSide }),
  puff: toon({ map: clampTex(puffTex()), transparent: true, side: THREE.DoubleSide }),
  cloud: toon({ map: clampTex(cloudTex()), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);
// a billboard that the engine turns to camera and skips in the ink/depth pass
const billboard = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };

/** a Royal Navy warship sitting on the water, bow toward the shore (-z). returns its world-space gun muzzle. */
const warship = (x, z, parent, s = 1, ry = 0) => {
  const g = grp(x, 0.3, z, ry, parent); g.scale.setScalar(s);
  put(tbox(12, 2.4, 3.4, 2), MM.hull, 0, 1.0, 0, g);                             // hull
  put(cyl(1.2, 0.2, 2.6, 10), MM.hullD, -6.5, 1.0, 0, g).rotation.z = -Math.PI / 2;  // bow cone
  put(tbox(9, 0.5, 2.8, 1), MM.deck, 0.5, 2.3, 0, g);                            // deck
  put(tbox(3.2, 1.8, 2.2, 1), MM.supr, 1.5, 3.3, 0, g);                          // bridge
  for (const fx of [0.2, 2.4]) put(cyl(0.55, 0.55, 2.4, 12), MM.funnel, fx, 4.0, 0, g);  // funnels
  put(cyl(0.12, 0.12, 6.5, 8), MM.metal, -2.5, 5.5, 0, g);                       // mast
  const turret = grp(-3.6, 2.6, 0, 0, g); put(cyl(0.9, 0.9, 1.0, 12), MM.gun, 0, 0.3, 0, turret);
  put(cyl(0.22, 0.2, 3.2, 10), MM.gun, 0, 0.5, -1.8, turret).rotation.x = Math.PI / 2;  // barrel toward -z
  put(cyl(0.08, 0.08, 3, 6), MM.pole, 5.6, 3.5, 0, g); plane(1.4, 0.9, MM.flagZ, 6.3, 4.4, 0, Math.PI / 2, g);  // stern ensign
  return { gx: x + (-3.6 - 3.4) * s, gy: 0.3 + 3.1 * s, gz: z };
};

// ================= HARBOUR (x 0) =================
flat(170, 150, MM.sea, 0, 0.02, -46);                                             // the bay
land(-80, 80, MM.sand, -70, 46);                                                  // shore strip behind the water
plane(170, 60, MM.sand, 0, 29, -92);                                              // low back beach/haze band
put(tbox(120, 1.8, 15, 2), MM.stone, 6, 0.1, -51);                                // stone quay/esplanade at the waterline (top y~1.0)
// --- the Sultan's palace on the shore ---
{ const g = grp(0, 0, -58);
  put(tbox(34, 26, 17, 2), MM.pal, 0, 13, 0, g);                                  // main block
  plane(33, 25, MM.arch, 0, 13, 8.6, 0, g);                                       // arched colonnade front
  put(tbox(36, 1.6, 19, 1), MM.trim, 0, 26.2, 0, g);                              // cornice
  put(tbox(14, 12, 11, 2), MM.pal, 0, 32, 0, g);                                  // upper tower
  plane(13, 11, MM.arch, 0, 32, 5.6, 0, g);
  put(cyl(7.5, 0, 7, 16), MM.dome, 0, 41.5, 0, g);                                // conical dome
  put(new THREE.SphereGeometry(1.1, 12, 10), MM.dome, 0, 45, 0, g);
  for (let i = 0; i < 3; i++) put(tbox(30 - i * 2, 1.2, 3, 1), MM.stone, 0, 0.6 + i * 1.2, 10 + i * 1.5, g);  // front stair
  for (const sx of [-1, 1]) { put(cyl(2.4, 2.4, 22, 12), MM.pal, sx * 18.5, 11, 2, g); put(cyl(3, 0, 4, 12), MM.dome, sx * 18.5, 24, 2, g); }  // corner turrets
  const fp = grp(0, 0, 0, 0, g); world.userData.flagPole = fp;
  put(cyl(0.22, 0.22, 10, 6), MM.pole, 0, 50, 0, fp);
  const flag = plane(5, 3.2, MM.flagZ, 2.6, 53, 0, Math.PI / 2, fp); world.userData.flag = flag; world.userData.flagY0 = 53;
}
// --- the German consulate, small, to the right ---
{ const g = grp(40, 0, -50);
  put(tbox(12, 11, 10, 2), MM.pal, 0, 5.5, 0, g); put(tbox(13, 1, 11, 1), MM.roof, 0, 11.2, 0, g);
  plane(10, 7, MM.win, 0, 6, 5.1, 0, g);
  put(cyl(0.16, 0.16, 7, 6), MM.pole, -4, 14, 2, g); plane(2.6, 1.7, MM.flagDE, -2.6, 16, 2, Math.PI / 2, g);
  signPlane(7, 2, 'KONSULAT', '#2a2a2a', '#f0ece0', '', 0, 2.4, 5.2, 0, g);
}
// --- the warships on the water (bows to shore) ---
const SHIPS = [warship(-26, -20, world, 1.0), warship(-7, -27, world, 1.1), warship(16, -22, world, 1.0), warship(32, -31, world, 0.95), warship(-40, -32, world, 0.9)];
for (const s of SHIPS) { const fl = billboard(8, 8, MM.glowY, s.gx, s.gy, s.gz - 2); fl.visible = false; flashes.push(fl); }
for (let i = 0; i < 9; i++) { const x = (P.rng(i + 1)() - 0.5) * 34, y = 7 + P.rng(i + 5)() * 24; const p = billboard(15, 15, MM.puff, x, y, -45); p.visible = false; puffs.push({ m: p, ph: i * 0.7, x, y }); }

// ================= THRONE ROOM (x 300) =================
const CX = 300;
land(CX - 50, CX + 50, MM.floor, 6, 150);
{ const g = grp(CX, 0, 0);
  flat(60, 44, MM.floor, 0, 0.01, -6, g);
  plane(60, 40, MM.wall, 0, 20, -20, 0, g);                                       // back wall
  plane(44, 40, MM.wall, -30, 20, 2, Math.PI / 2, g); plane(44, 40, MM.wall, 30, 20, 2, -Math.PI / 2, g);  // side walls
  plane(40, 26, MM.arch, 0, 15, -19.7, 0, g);                                     // arched colonnade on back wall
  for (const sx of [-16, -8, 8, 16]) { put(cyl(1.5, 1.5, 30, 14), MM.col, sx, 15, -14, g); put(cyl(2, 2, 1.6, 14), MM.colD, sx, 0.8, -14, g); put(cyl(2, 2, 1.6, 14), MM.colD, sx, 30.2, -14, g); }
  put(tbox(6, 0.12, 30, 1), MM.rug, 0, 0.1, 2, g);                                // carpet
  const dz = -12; put(tbox(14, 1.2, 10, 1), MM.throneD, 0, 0.6, dz, g); put(tbox(12, 0.8, 8, 1), MM.rug, 0, 1.4, dz, g);  // dais
  const th = grp(0, 1.8, dz, 0, g);
  put(tbox(6, 1.0, 5, 1), MM.throne, 0, 1.2, 0, th); put(tbox(6, 6.5, 1.2, 1), MM.throne, 0, 4.3, -1.9, th);
  put(tbox(5, 2.4, 0.8, 1), MM.cushion, 0, 1.9, 0, th); for (const sx of [-1, 1]) put(tbox(0.9, 3.2, 4.4, 1), MM.throne, sx * 3.1, 2.9, 0, th);
  put(cyl(1.6, 0, 2.4, 10), MM.throneD, 0, 8.0, -1.9, th);                        // finial
  const dr = grp(26, 0, 6, 0, g); world.userData.doors = dr;                      // double doors (right), barricaded late
  for (const sx of [-1, 1]) put(tbox(3.4, 12, 0.6, 1), MM.door, sx * 1.8, 6, 0, dr); put(tbox(7.6, 13, 0.4, 1), MM.doorD, 0, 6.5, -0.4, dr);
  const barr = grp(0, 0, 0.6, 0, dr); world.userData.barr = barr; barr.visible = false;
  for (const by of [4.5, 7.5]) put(tbox(8, 0.8, 0.6, 1), MM.plank, 0, by, 0, barr).rotation.z = (by > 6 ? 0.08 : -0.08);
  put(tbox(1.2, 5, 1.2, 1), MM.plank, -2.6, 3, 0.3, barr); put(tbox(1.2, 5, 1.2, 1), MM.plank, 2.6, 3, 0.3, barr);
  const cn = grp(-9, 0, 8, -0.5, g); world.userData.cannon = cn; cn.visible = false;  // old wheeled cannon
  put(cyl(0.9, 0.7, 6, 12), MM.gun, 0, 2.4, 0, cn).rotation.z = Math.PI / 2;
  put(tbox(5, 1.6, 2.2, 1), MM.wheel, 0.3, 1.6, 0, cn); for (const sx of [-1.4, 1.4]) { put(cyl(1.4, 1.4, 0.4, 14), MM.wheel, sx, 1.4, 1.3, cn).rotation.x = Math.PI / 2; put(cyl(1.4, 1.4, 0.4, 14), MM.wheel, sx, 1.4, -1.3, cn).rotation.x = Math.PI / 2; }
  const clk = grp(-20, 22, -19.3, 0, g); put(new THREE.CircleGeometry(3.2, 28), MM.clock, 0, 0, 0.1, clk); put(new THREE.TorusGeometry(3.2, 0.3, 8, 28), MM.trim, 0, 0, 0.1, clk);
  const hh = grp(0, 0, 0.3, 0, clk), mh = grp(0, 0, 0.32, 0, clk); put(tbox(0.28, 2.0, 0.1, 1), MM.hand, 0, 1.0, 0, hh); put(tbox(0.22, 2.8, 0.1, 1), MM.hand, 0, 1.4, 0, mh);
  world.userData.hh = hh; world.userData.mh = mh;
  for (const sx of [-12, 12]) { plane(7, 9, MM.win, sx, 28, -19.6, 0, g); put(tbox(8, 0.6, 0.6, 1), MM.trim, sx, 33, -19.4, g); }
}

// ---------- sky clouds (billboards) ----------
for (let i = 0; i < 6; i++) { const r = P.rng(i + 2); const m = billboard(26 + r() * 14, 13 + r() * 6, MM.cloud, (r() - 0.5) * 150, 46 + r() * 20, -92 - r() * 20); m.userData.drift = r() * 7; }

// ---------- faint motes ----------
{ const r = P.rng(9); for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.2, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, x: (r() - 0.5) * 60, y: 2 + r() * 22, z: -12 + r() * 20, base: 300 * (i % 2), sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  MM.sea.map.offset.y = t * 0.03; MM.sea.map.offset.x = Math.sin(t * 0.3) * 0.02;
  for (const c of clouds) if (c.userData.drift) c.position.x += 0.01;
  // THRONE: cannon rolled out + doors barricaded
  if (U.cannon) U.cannon.visible = f >= 855;
  if (U.barr) U.barr.visible = f >= 815;
  // clock hands sweep to nine during "nine o'clock came"
  if (U.hh && U.mh) { const k = R(f, 905, 975); U.mh.rotation.z = -k * (Math.PI * 2 * 1.5); U.hh.rotation.z = -k * (Math.PI * 2 * 1.5 / 12) - (Math.PI * 1.5 / 12); }
  // HARBOUR: muzzle flashes while the guns fire (f 995-1140)
  const firing = f >= 995 && f < 1140;
  for (let i = 0; i < flashes.length; i++) { const fl = flashes[i]; const beat = firing && Math.sin(t * 9 + i * 1.7) > 0.3; fl.visible = beat; fl.scale.setScalar(0.6 + Math.abs(Math.sin(t * 9 + i)) * 0.8); }
  // palace smoke puffs grow during + after the bombardment
  const smoke = R(f, 1005, 1090);
  for (let i = 0; i < puffs.length; i++) { const p = puffs[i]; const on = f >= 1008 + i * 5; p.m.visible = on; if (on) { const rise = ((t + p.ph) * 0.45) % 1; p.m.position.set(p.x, p.y + rise * 12, -45); p.m.scale.setScalar((0.7 + rise * 1.6) * (0.7 + smoke * 0.5)); p.m.material.opacity = Math.max(0, 0.95 - rise * 0.85); } }
  // the Sultanate flag is lowered at the end (f 1272-1312)
  if (U.flag) { const down = R(f, 1272, 1312); U.flag.position.y = U.flagY0 - down * 11; }
  // motes
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.base + s.x + Math.sin(t * s.sp + s.ph) * 1.5, s.y + Math.cos(t * s.sp + s.ph), s.z); }
}
