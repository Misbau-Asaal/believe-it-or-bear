// ================= 25 Roy Sullivan: the Blue Ridge Mountains of Shenandoah - a fire tower on a ridge, a mountain road, Roy's front yard, a pond, and the ranger station, all under a storm sky =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0.
// RIDGE at x 0: an overlook with a timber fire lookout tower, layered blue ridges receding into haze.
// TRUCK at x 300: a mountain road with Roy's green ranger pickup, side-on.
// YARD at x 600: Roy's little house, a picket fence, and a power pole with a transformer.
// POND at x 900: a reedy pond with a short dock, forest behind.
// STATION at x 1200: the log ranger station with a SHENANDOAH sign and a flagpole.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1942);
let clouds = [], rain = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a4a54') }, shal: { value: new THREE.Color('#3a6a74') }, glint: { value: new THREE.Color('#c8dce4') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.12 + r() * 0.22; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const logTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 38) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(0, y, 256, 4); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.fillRect(0, y + 6, 256, 28);
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(50,34,20,.3)'; g.beginPath(); g.ellipse(r() * 256, y + 19, 5, 13, 0, 0, 7); g.fill(); } } return c; };
const plankTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 34) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x, 0, 3, 256); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`; g.fillRect(x + 4, 0, 26, 256); } return c; };
const grassTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#5a6e3a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) { g.strokeStyle = ['#485a2e', '#6e8448', '#3e4e28'][i % 3]; g.lineWidth = 1.4; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 4); g.stroke(); } return c; };
const roadTex = () => { const [c, g] = cv2(256, 256), r = P.rng(8); g.fillStyle = '#8a7a66'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ['#6e604e', '#a2927c', '#5a4e3e'][i % 3]; g.globalAlpha = 0.3 + r() * 0.3; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 4, 0, 7); g.fill(); } g.globalAlpha = 1; return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.font = FONT(sub ? 74 : 96, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 100 : 128);
  if (sub) { g.font = FONT(44, 'bold'); g.fillText(sub, 256, 184); } return c; };

// ---------- materials ----------
const MM = {
  grass: texM(grassTex(), 34, 34), road: texM(roadTex(), 16, 16), dirt: texM(noiseTex('#8a7658', ['#6e5c42', '#a2927c'], 9), 12, 12),
  log: texM(logTex('#8a6c48', 3), 3, 3), logD: texM(logTex('#5e4832', 5), 3, 3), plankW: texM(plankTex('#9a8160', 11), 4, 4), plankD: texM(plankTex('#6a5844', 13), 4, 4),
  wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), beam: toon({ color: '#7a5e3e' }), beamD: toon({ color: '#4e3c26' }),
  tree: toon({ color: '#3a5a34' }), treeD: toon({ color: '#2a4628' }), treeA: toon({ color: '#4a6a3e' }), trunk: toon({ color: '#4a3626' }),
  ridge1: toon({ color: '#5a6e74' }), ridge2: toon({ color: '#6e818a' }), ridge3: toon({ color: '#8a9aa2' }), ridge4: toon({ color: '#a4b2ba' }),
  iron: toon({ color: '#3a3a42' }), steel: toon({ color: '#9aa2ac' }), glass: toon({ color: '#9ab4c0' }), warmGlass: toon({ color: '#f4d890' }),
  carG: toon({ color: '#3a5a3a' }), carD: toon({ color: '#28402a' }), tyre: toon({ color: '#22222a' }), chrome: toon({ color: '#c4ccd4' }), star: toon({ color: '#e8c84a' }),
  water: toon({ color: '#3a6472' }), reed: toon({ color: '#7a7a3a' }), house: toon({ color: '#c8c0a8' }), houseR: toon({ color: '#7a3a2a' }), door: toon({ color: '#5a3a2a' }),
  fence: toon({ color: '#d8d0bc' }), transf: toon({ color: '#9aa0a8' }), sign: toon({ color: '#3a4a2e' }), flag: toon({ color: '#c8282b' }), snow: toon({ color: '#eef2f6' }),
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
const fir = (x, z, h = 7, parent = world) => { put(cyl(0.14, 0.22, h * 0.2, 6), MM.trunk, x, h * 0.1, z, parent);
  for (let i = 0; i < 4; i++) { const t = i / 4; put(new THREE.ConeGeometry((0.95 - t * 0.6) * h * 0.3, h * 0.34, 8), i % 2 ? MM.treeD : MM.tree, x, h * (0.22 + t * 0.22), z, parent); } };
/** a round deciduous tree */
const oak = (x, z, s = 1, parent = world) => { put(cyl(0.18 * s, 0.26 * s, 1.8 * s, 7), MM.trunk, x, 0.9 * s, z, parent);
  ball(1.3 * s, MM.treeA, x, 2.6 * s, z, 1, 0.9, 1, parent); ball(0.9 * s, MM.tree, x + 0.9 * s, 2.2 * s, z + 0.3 * s, 1, 0.85, 1, parent); ball(0.9 * s, MM.treeD, x - 0.8 * s, 2.3 * s, z - 0.2 * s, 1, 0.85, 1, parent); };
/** layered Blue Ridge silhouettes behind a place */
const ridges = (cx, z0) => { const cols = [MM.ridge1, MM.ridge2, MM.ridge3, MM.ridge4];
  for (let L = 0; L < 4; L++) { const z = z0 - L * 10, base = 6 + L * 3;
    for (let i = 0; i < 6; i++) { const w = 26 + rW() * 16, h = base + rW() * 8, x = cx - 70 + i * 28 + rW() * 8;
      const m = put(new THREE.CylinderGeometry(0, w, h * 2, 12, 1, false, 0, Math.PI), cols[L], x, 0, z); m.rotation.z = 0; m.scale.set(1, 0.5, 1); m.userData.ndSkip = true; } } };

// ================= RIDGE (x 0) =================
land(-70, 70, MM.grass);
{ ridges(0, -70);
  // the timber fire lookout tower
  { const g = grp(-2, 0, -8), H = 12;
    for (const [sx, sz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const leg = put(tbox(0.34, H, 0.34, 1), MM.beam, sx * (1 - 0.2), H / 2, sz, g); leg.rotation.z = -Math.sign(sx) * 0.07; leg.rotation.x = Math.sign(sz) * 0.07; }
    for (let k = 1; k <= 3; k++) { const y = k * 3; for (const a of [[-2, 2, 0], [2, 2, 0], [0, -2, 2], [0, 2, 2]]) put(tbox(a[2] ? 4 : 0.2, 0.2, a[2] ? 0.2 : 4, 1), MM.beamD, a[0], y, a[1], g); 
      for (const s of [-1, 1]) { put(tbox(4.4, 0.16, 0.16, 1), MM.beamD, 0, y - 1.5, s * 2, g).rotation.z = s * 0.5; } }
    // the cabin on top
    put(tbox(5.2, 0.3, 5.2, 1), MM.plankW, 0, H, 0, g); put(tbox(4.6, 2.2, 4.6, 2), MM.log, 0, H + 1.2, 0, g);
    for (const s of [-1, 1]) put(tbox(3.4, 1.0, 0.1, 1), MM.glass, 0, H + 1.3, s * 2.35, g);
    const rf = put(new THREE.ConeGeometry(4.0, 1.4, 4), MM.houseR, 0, H + 3.0, 0, g); rf.rotation.y = Math.PI / 4;
    for (const s of [-1, 1]) put(tbox(5.6, 0.12, 0.12, 1), MM.steel, 0, H + 0.4, s * 2.6, g);    // the railing
    put(cyl(0.05, 0.05, 2.2, 6), MM.steel, 0, H + 4.2, 0, g);                                    // a slim finial
  }
  for (const [x, z, h] of [[-14, 4, 8], [12, 2, 9], [-20, 10, 6], [18, 8, 7], [8, 14, 6]]) fir(x, z, h);
  oak(16, 16, 1.2); put(tbox(6, 0.4, 2.2, 1), MM.beam, 10, 0.2, 10);                              // an overlook rail bench
  for (let i = 0; i < 4; i++) put(cyl(0.1, 0.1, 1.0, 6), MM.beam, 7 + i * 2, 0.5, 11);
}

// ================= TRUCK (x 300) =================
const TX = 300;
land(238, 404, MM.grass);
{ flat(150, 10, MM.road, TX, 0.03, 8); ridges(TX, -66);
  // the green ranger pickup, side-on
  { const g = grp(TX - 1.0, 0, 5.0, 0.12);
    put(tbox(5.6, 1.1, 2.2, 2), MM.carG, 0, 1.0, 0, g); put(tbox(2.8, 1.4, 2.1, 2), MM.carG, -1.1, 1.95, 0, g);
    put(tbox(2.3, 1.0, 1.9, 1), MM.glass, -1.1, 2.6, 0, g); put(tbox(2.6, 0.5, 2.2, 1), MM.carG, 1.5, 1.5, 0, g);
    put(tbox(5.8, 0.3, 2.3, 1), MM.carD, 0, 0.5, 0, g);
    for (const dx of [-1.8, 1.8]) { put(cyl(0.6, 0.6, 0.5, 14), MM.tyre, dx, 0.5, 1.15, g).rotation.x = Math.PI / 2; put(cyl(0.26, 0.26, 0.52, 10), MM.chrome, dx, 0.5, 1.16, g).rotation.x = Math.PI / 2; }
    put(tbox(0.5, 0.3, 2.0, 1), MM.chrome, 2.85, 1.35, 0, g);
    const star = put(new THREE.CircleGeometry(0.42, 5), MM.star, 0, 1.1, 1.11, g);                 // a star on the door
    put(tbox(0.9, 0.3, 0.1, 1), MM.iron, -1.1, 3.1, 0, g);                                         // a small light bar
  }
  for (const [x, z, h] of [[TX - 16, 2, 8], [TX + 18, 1, 9], [TX - 22, 9, 6], [TX + 22, 8, 8]]) fir(x, z, h);
  oak(TX - 10, 14, 1.3); oak(TX + 12, 15, 1.1);
}

// ================= YARD (x 600) =================
const YX = 600;
land(538, 700, MM.grass);
{ ridges(YX, -64);
  // Roy's house
  { const g = grp(YX + 2, 0, -8); put(tbox(9, 4.2, 7, 2), MM.house, 0, 2.1, 0, g);
    const rf = put(new THREE.ConeGeometry(6.6, 2.2, 4), MM.houseR, 0, 5.2, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.78);
    put(tbox(1.6, 2.6, 0.2, 1), MM.door, -2.2, 1.3, 3.5, g); for (const dx of [1.4, 3.2]) put(tbox(1.3, 1.3, 0.2, 1), MM.warmGlass, dx, 2.2, 3.5, g);
    put(tbox(1.0, 1.6, 1.0, 1), MM.houseR, 2.6, 5.4, -1, g); }
  // a picket fence across the front
  { const g = grp(YX, 0, 2.5); put(tbox(16, 0.14, 0.1, 1), MM.fence, 0, 0.9, 0, g); put(tbox(16, 0.14, 0.1, 1), MM.fence, 0, 0.5, 0, g);
    for (let i = 0; i <= 20; i++) { const px = -8 + i * 0.8; put(tbox(0.14, 1.3, 0.1, 1), MM.fence, px, 0.65, 0, g); put(new THREE.ConeGeometry(0.1, 0.18, 4), MM.fence, px, 1.4, 0, g); } }
  // a power pole with a transformer
  { const g = grp(YX - 7, 0, 0.5); put(cyl(0.18, 0.22, 7, 8), MM.woodD, 0, 3.5, 0, g); put(tbox(2.6, 0.2, 0.2, 1), MM.woodD, 0, 6.6, 0, g);
    put(cyl(0.4, 0.44, 0.9, 10), MM.transf, 0.5, 5.6, 0, g); for (const dx of [-1, 0, 1]) put(cyl(0.05, 0.05, 0.3, 6), MM.steel, dx * 1.0, 6.9, 0, g); }
  for (const [x, z, h] of [[YX - 14, 5, 8], [YX + 16, 4, 9], [YX + 20, 10, 6]]) fir(x, z, h);
  oak(YX - 11, 12, 1.2);
}

// ================= POND (x 900) =================
const PX = 900;
land(838, 1000, MM.grass);
{ ridges(PX, -62);
  const pond = put(new THREE.CircleGeometry(12, 32), MM.water, PX + 2, 0.04, 2); pond.rotation.x = -Math.PI / 2; pond.scale.set(1, 1, 0.7);
  // reeds around the near edge
  for (let i = 0; i < 24; i++) { const a = Math.PI * (0.1 + 0.8 * i / 24), x = PX + 2 + Math.cos(a) * 11.5, z = 2 + Math.sin(a) * 7.8; put(cyl(0.03, 0.05, 1.0 + rW() * 0.6, 5), MM.reed, x, 0.5, z); }
  // a short dock
  { const g = grp(PX - 4, 0, 8); put(tbox(1.8, 0.14, 5, 1), MM.plankD, 0, 0.5, -1.4, g); for (const [dx, dz] of [[-0.7, -3.4], [0.7, -3.4], [-0.7, 0.6], [0.7, 0.6]]) put(cyl(0.1, 0.1, 1.0, 6), MM.woodD, dx, 0.1, dz, g); }
  for (const [x, z, h] of [[PX - 16, 4, 8], [PX + 18, 2, 9], [PX + 22, 9, 7], [PX - 20, 11, 6]]) fir(x, z, h);
  oak(PX + 13, 14, 1.3); oak(PX - 12, 13, 1.1);
}

// ================= STATION (x 1200) =================
const SX = 1200;
land(1138, 1300, MM.grass);
{ ridges(SX, -64);
  // the log ranger station
  { const g = grp(SX, 0, -7); put(tbox(11, 4.0, 8, 2), MM.log, 0, 2.0, 0, g);
    const rf = put(tbox(12.4, 0.5, 5.2, 1), MM.houseR, 0, 4.4, 1.6, g); rf.rotation.x = -0.4; const rf2 = put(tbox(12.4, 0.5, 5.2, 1), MM.houseR, 0, 4.4, -1.6, g); rf2.rotation.x = 0.4;
    put(tbox(1.8, 2.8, 0.2, 1), MM.door, 0, 1.4, 4.0, g); for (const dx of [-3.4, 3.4]) put(tbox(1.6, 1.6, 0.2, 1), MM.warmGlass, dx, 2.2, 4.0, g);
    put(tbox(13, 0.3, 3, 1), MM.plankD, 0, 0.1, 5.6, g); for (let i = 0; i < 5; i++) put(cyl(0.13, 0.13, 2.6, 6), MM.beam, -5 + i * 2.5, 1.3, 6.9, g);
    put(tbox(13.2, 0.4, 0.4, 1), MM.beamD, 0, 2.7, 7.0, g); }
  signPlane(6.0, 1.5, "SHENANDOAH", "#2a3a22", "#e8c84a", "NATIONAL PARK", SX, 5.6, -2.8);
  // a flagpole
  { const g = grp(SX - 7.5, 0, 2); put(cyl(0.1, 0.12, 8, 8), MM.steel, 0, 4, 0, g); put(tbox(1.6, 1.0, 0.08, 1), MM.flag, 0.85, 7.3, 0, g); ball(0.16, MM.star, 0, 8.1, 0, 1, 1, 1, g); }
  for (const [x, z, h] of [[SX - 15, 5, 8], [SX + 17, 4, 9], [SX + 21, 11, 7], [SX - 20, 12, 6]]) fir(x, z, h);
  oak(SX + 13, 13, 1.3);
  // a bucket/can of water by the porch - Roy's running-gag precaution
  put(cyl(0.3, 0.34, 0.6, 12), MM.steel, SX + 4.5, 0.3, 6.0); put(cyl(0.28, 0.28, 0.08, 12), MM.water, SX + 4.5, 0.58, 6.0);
}

// ---------- storm clouds and rain ----------
{ const r = P.rng(77);
  for (let i = 0; i < 12; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.5, 1.2); pen.g.translate(-300, -200);
    // draw a dark storm billow
    const g2 = pen.g; for (let k = 0; k < 7; k++) { g2.fillStyle = k % 2 ? 'rgba(70,74,84,0.95)' : 'rgba(90,96,108,0.95)'; g2.beginPath(); g2.arc(120 + k * 55, 210 + (k % 2) * 30, 70 + (k % 3) * 20, 0, 7); g2.fill(); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 680 + r() * 300; m.position.set(560 + Math.cos(a) * d, 180 + r() * 150, Math.sin(a) * d); m.scale.setScalar(170 + r() * 150);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m); } }
{ for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), new THREE.MeshBasicMaterial({ color: '#aebccb', transparent: true, opacity: 0.5, fog: false }));
    s.userData.ndSkip = true; scene.add(s); rain.push({ m: s, dx: -16 + rW() * 32, y0: rW() * 16, z: -6 + rW() * 22, sp: 7 + rW() * 4 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const cam = W.cx ?? 0, t = f / 30, wet = W.rain ?? 0.6;
  for (let i = 0; i < rain.length; i++) { const s = rain[i]; let y = (s.y0 - t * s.sp) % 16; if (y < 0) y += 16;
    s.m.position.set(cam + s.dx, y, s.z); s.m.material.opacity = 0.5 * wet; s.m.visible = wet > 0; }
}
