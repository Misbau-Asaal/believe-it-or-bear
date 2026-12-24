// ================= 32 Lluvia de Peces (Yoro, Honduras): the town where it rains fish =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground at y 0. EVERY stage call passes its group g as parent.
// TOWN  at x 0:   the little town of Yoro - colourful houses, a white church, palms and hills; storm clouds and rain roll in,
//                 fish lie flopping in the street, bunting goes up for the festival, and (the legend) fish fall from the sky.
// UNDER at x 300: a cutaway of the earth beneath the street - a flooded cave where the blind fish really live, water rising
//                 up a channel to wash them into the streets above.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], groundFish = [], fallFish = [], caveFish = [], darkClouds = [], bunting = [], beams = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a5a74') }, shal: { value: new THREE.Color('#5a93ad') }, glint: { value: new THREE.Color('#dff') } };

// ---------- textures ----------
const dirtTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#9a7a52'; g.fillRect(0, 0, 256, 256); const r = P.rng(4); for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? 'rgba(120,90,55,0.4)' : 'rgba(180,150,110,0.4)'; g.fillRect(r() * 256, r() * 256, 3, 3); } return c; };
const grassTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#4a7a3a'; g.fillRect(0, 0, 128, 128); const r = P.rng(5); for (let i = 0; i < 200; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(60,110,45,0.6)' : 'rgba(110,160,70,0.5)'; g.lineWidth = 1.5; const x = r() * 128, y = r() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 4); g.stroke(); } return c; };
const stucco = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); const r = P.rng(6); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 128, r() * 128, 4, 4); } return c; };
const tileTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#9a4a2e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#6a3018'; g.lineWidth = 2; for (let y = 10; y < 128; y += 16) for (let x = ((y / 16) % 2) * 8; x < 128; x += 16) { g.beginPath(); g.arc(x, y, 7, Math.PI, 0); g.stroke(); } return c; };
const earthTex = () => { const [c, g] = cv2(128, 200); const cols = ['#7a5636', '#6a4a2e', '#8a6440', '#5a4028', '#7a5a3a', '#4a3420']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i]; g.fillRect(0, i * 34, 128, 36); } const r = P.rng(8); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(40,28,16,0.3)'; g.fillRect(r() * 128, r() * 200, 3, 3); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.font = FONT(sub ? 48 : 64, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 92 : 128); if (sub) { g.font = FONT(30, 'bold'); g.fillText(sub, 256, 168); } return c; };
const cloudTex = (col) => { const [c, g] = cv2(128, 80); const gr = g.createRadialGradient(64, 42, 4, 64, 42, 62); gr.addColorStop(0, col); gr.addColorStop(0.7, col.replace('1)', '0.5)')); gr.addColorStop(1, col.replace('1)', '0)')); g.fillStyle = gr; g.fillRect(0, 0, 128, 80); return c; };
const beamTex = () => { const [c, g] = cv2(128, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,245,200,0.6)'); gr.addColorStop(1, 'rgba(255,245,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); return c; };

// ---------- materials ----------
const MM = {
  dirt: texM(dirtTex(), 10, 10), grass: texM(grassTex(), 8, 8), road: toon({ color: '#8a7250' }),
  hA: toon({ map: clampTex(stucco('#d86a4a')) }), hB: toon({ map: clampTex(stucco('#4a9a8a')) }), hC: toon({ map: clampTex(stucco('#e0b84a')) }), hD: toon({ map: clampTex(stucco('#c86a8a')) }), hE: toon({ map: clampTex(stucco('#6a8ac8')) }),
  tile: toon({ map: clampTex(tileTex()) }), white: toon({ color: '#f0ece0' }), whiteD: toon({ color: '#ccc6b4' }), cross: toon({ color: '#d8b24a' }), doorW: toon({ color: '#5a3e24' }), win: toon({ color: '#3a5a6a' }),
  palm: toon({ color: '#5a4028' }), frond: toon({ color: '#3a7a44' }), mtn: toon({ color: '#5a7a4a' }), mtnF: toon({ color: '#6a8a54' }),
  fish: toon({ color: '#c8d0d8' }), fishD: toon({ color: '#9aa4ae' }), fin: toon({ color: '#aab4be' }), eye: toon({ color: '#2a2a2e' }), eyeBlind: toon({ color: '#e8e8ec' }),
  cloud: toon({ map: clampTex(cloudTex('rgba(248,250,252,1)')), transparent: true, side: THREE.DoubleSide }), cloudDark: toon({ map: clampTex(cloudTex('rgba(80,86,96,1)')), transparent: true, side: THREE.DoubleSide }),
  rain: toon({ color: '#bcd0e0', transparent: true, opacity: 0.6 }), beam: toon({ map: clampTex(beamTex()), transparent: true, side: THREE.DoubleSide }),
  earth: texM(earthTex(), 2, 3), water: toon({ color: '#3a7a9a', transparent: true, opacity: 0.8 }), caveDark: toon({ color: '#1a2a34' }), rock: toon({ color: '#5a5048' }),
  bunt: [toon({ color: '#d84a4a' }), toon({ color: '#e0b84a' }), toon({ color: '#4a9a8a' }), toon({ color: '#6a8ac8' }), toon({ color: '#d86a8a' })], string: toon({ color: '#3a3a3a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 12, 9), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };

/** a small silver fish. blind -> pale eyes. returns the group (animated via its array). */
const fish = (x, y, z, parent, s = 1, blind = false) => { const g = grp(x, y, z, 0, parent); g.scale.setScalar(s);
  ball(0.5, MM.fish, 0, 0, 0, g, 1.7, 0.85, 0.5);                                // body
  put(cyl(0.02, 0.5, 0.5, 3), MM.fin, -0.85, 0, 0, g).rotation.z = Math.PI / 2;  // tail fin
  put(cyl(0.02, 0.28, 0.4, 3), MM.fin, 0.1, 0.36, 0, g);                         // dorsal fin
  for (const sz of [-1, 1]) ball(0.08, blind ? MM.eyeBlind : MM.eye, 0.52, 0.12, sz * 0.18, g);
  return g;
};

// ================= TOWN (x 0) =================
land(-60, 60, MM.dirt, -8, 70);
flat(80, 10, MM.road, 0, 0.02, 4);                                               // the main street
{ const g = grp(0, 0, 0);
  for (let i = 0; i < 5; i++) { ball(10 - i, MM.mtn, -36 + i * 20, 0, -40, g, 1.6, 0.7, 1); ball(7, MM.mtnF, -36 + i * 20 + 6, 0, -44, g, 1.4, 0.6, 1); }  // hills behind
  const houses = [MM.hA, MM.hB, MM.hC, MM.hD, MM.hE];
  const house = (cx, cz, m, w, h) => { const b = grp(cx, 0, cz, 0, g); put(tbox(w, h, 7, 2), m, 0, h / 2, 0, b); put(tbox(w + 1.2, 1, 8, 1), MM.tile, 0, h + 0.4, 0, b);
    put(tbox(w + 1.4, 1.2, 4.3, 1), MM.tile, 0, h + 0.9, 2, b).rotation.x = -0.5; put(tbox(w + 1.4, 1.2, 4.3, 1), MM.tile, 0, h + 0.9, -2, b).rotation.x = 0.5;
    plane(1.8, 1.8, MM.win, -w / 4, h * 0.5, 3.55, 0, b); put(tbox(1.8, h * 0.6, 0.3, 1), MM.doorW, w / 4, h * 0.3, 3.55, b); return b; };
  let cx = -24; houses.forEach((m, i) => { const w = 7 + (i % 2) * 1.5, h = 5 + (i % 3); house(cx, -14, m, w, h); cx += w + 3; });
  // the white church with a bell tower + cross
  const ch = grp(20, 0, -16, 0, g); put(tbox(10, 9, 10, 2), MM.white, 0, 4.5, 0, ch); put(tbox(11, 1, 11, 1), MM.whiteD, 0, 9.4, 0, ch);
  put(tbox(4, 7, 4, 1), MM.white, 0, 12, 2.5, ch); put(cyl(2.6, 0, 3.5, 4), MM.tile, 0, 17, 2.5, ch);
  put(tbox(0.4, 2.4, 0.4, 1), MM.cross, 0, 19.6, 2.5, ch); put(tbox(1.4, 0.4, 0.4, 1), MM.cross, 0, 19.3, 2.5, ch);
  plane(2.4, 4, MM.doorW, 0, 3, 5.05, 0, ch); plane(1.6, 2.4, MM.win, 0, 6.6, 5.05, 0, ch);
  const palm = (px, pz, s) => { const p = grp(px, 0, pz, 0, g); p.scale.setScalar(s); put(cyl(0.5, 0.35, 9, 8), MM.palm, 0, 4.5, 0, p).rotation.z = 0.08;
    for (let k = 0; k < 7; k++) { const a = k / 7 * 7; put(cyl(0.12, 0, 4.5, 4), MM.frond, Math.cos(a) * 1.8, 9 + Math.sin(a) * 0.4, Math.sin(a) * 1.8, p).rotation.set(Math.sin(a) * 1.1, a, Math.cos(a) * 1.1 - 0.5); } return p; };
  palm(-30, 2, 1.1); palm(34, 0, 1.2); palm(-14, 6, 0.9);
  // festival bunting (strings of flags), hidden until the festival
  for (let row = 0; row < 2; row++) { const by = 8 - row * 0.5, bz = -2 + row * 2; const bs = grp(0, 0, 0, 0, g); bunting.push(bs);
    put(cyl(0.04, 0.04, 44, 4), MM.string, 0, by + 1.2, bz, bs).rotation.z = Math.PI / 2;
    for (let i = -10; i <= 10; i++) { const m = MM.bunt[(i + 10) % 5]; put(cyl(0.5, 0, 1.0, 3), m, i * 2.1, by + 0.5, bz, bs).rotation.x = Math.PI; } bs.visible = false; }
  // storm clouds (dark billboards) + fair clouds
  for (let i = 0; i < 6; i++) { const r = P.rng(i + 2); const d = bill(16 + r() * 10, 9 + r() * 4, MM.cloudDark, (r() - 0.5) * 70, 24 + r() * 8, -30 - r() * 10, g); d.visible = false; darkClouds.push(d); }
  for (let i = 0; i < 4; i++) { const r = P.rng(i + 9); bill(14 + r() * 8, 7 + r() * 3, MM.cloud, (r() - 0.5) * 70, 26 + r() * 6, -34 - r() * 8, g); }
  // sun beams (miracle) over the street, hidden until the sky opens
  for (let i = 0; i < 3; i++) { const bm = plane(6, 26, MM.beam, -8 + i * 8, 13, -6, 0, g); bm.visible = false; beams.push(bm); }
  // fish flopping on the ground (appear after the storm)
  { const r = P.rng(20); for (let i = 0; i < 16; i++) { const fx = (r() - 0.5) * 34, fz = 1 + (r() - 0.5) * 7; const fi = fish(fx, 0.4, fz, g, 0.8 + r() * 0.3, false); fi.rotation.y = r() * 7; fi.visible = false; groundFish.push({ g: fi, ph: r() * 7 }); } }
  // a hero blind fish for the close-up (fixed spot), bigger, pale eyes
  { const hf = fish(-3, 0.6, 5.5, g, 1.5, true); hf.rotation.y = 0.3; hf.visible = false; groundFish.push({ g: hf, ph: 1.5 }); }
  // fish falling from the sky (two rain windows)
  { const r = P.rng(30); for (let i = 0; i < 14; i++) { const fx = (r() - 0.5) * 32; const fi = fish(fx, 24, 2, g, 0.8 + r() * 0.3, false); fi.visible = false; fallFish.push({ g: fi, x: fx, ph: r(), sp: 0.8 + r() * 0.5 }); } }
}

// ================= UNDER (x 300): cutaway of the earth below the street =================
const CX = 300;
{ const g = grp(CX, 0, 0);
  flat(80, 30, MM.road, 0, 0.02, 6);                                             // the street at the top
  put(tbox(70, 20, 6, 3), MM.earth, 0, -10, -3);                                 // the earth cross-section face
  put(tbox(44, 12, 2, 2), MM.caveDark, 0, -9, -1.9);                             // cave void
  for (const sx of [-23, 23]) put(cyl(2, 2, 12, 8), MM.rock, sx, -9, -1.5, g);   // cave walls
  put(tbox(5, 9, 2, 2), MM.caveDark, 16, -4.5, -1.9);                            // channel up to the street
  const wtr = put(tbox(43, 8, 1.6, 1), MM.water, 0, -11, -1.7); world.userData.caveWater = wtr; world.userData.waterY0 = -11;  // rising water
  { const r = P.rng(40); for (let i = 0; i < 12; i++) { const fx = -20 + (i % 6) * 7.5 + (r() - 0.5) * 3, fy = -11 + (r() - 0.5) * 4; const fi = fish(fx, fy, -1.3, g, 1.3 + r() * 0.5, true); caveFish.push({ g: fi, x: fx, y0: fy, ph: r() * 7, sp: 0.3 + r() * 0.3 }); } }
  signPlane(10, 2.4, 'UNDERGROUND', '#1a2a34', '#bcd0e0', '', 0, -2.6, -1.7, 0, g);
}

// ---------- rain (motes) ----------
{ const r = P.rng(11); for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 0.05), MM.rain); m.userData.ndSkip = true; scene.add(m); motes.push({ m, x: (r() - 0.5) * 70, y: r() * 30, z: -8 + (r() - 0.5) * 24, sp: 2.5 + r() * 1.5, ph: r() * 30 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  for (const d of darkClouds) { d.visible = f >= 82 && f < 705; d.position.x += 0.012; }
  const raining = (f >= 82 && f < 178);
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.visible = raining; if (raining) s.m.position.set(s.x, 30 - (((t * s.sp + s.ph) * 10) % 34), s.z); }
  // fish falling from the sky: window A (hook) + window B (legend "fish fell")
  const fallA = f >= 82 && f < 125, fallB = f >= 640 && f < 705, falling = fallA || fallB; const w0 = fallA ? 82 : 640;
  for (let i = 0; i < fallFish.length; i++) { const fo = fallFish[i]; fo.g.visible = falling; if (falling) { const k = ((t - w0 / 30) * fo.sp + fo.ph) % 1; fo.g.position.set(fo.x, 24 - k * 24, 2); fo.g.rotation.z = k * 10; fo.g.rotation.y = k * 6; } }
  // ground fish appear after the storm and flop
  for (let i = 0; i < groundFish.length; i++) { const go = groundFish[i]; go.g.visible = (f >= 170 && f < 412) || f >= 705; if (go.g.visible) { go.g.rotation.z = Math.sin(t * 6 + go.ph) * 0.4; go.g.position.y = 0.4 + Math.abs(Math.sin(t * 6 + go.ph)) * 0.2; } }
  for (const b of bunting) b.visible = f >= 705 && f < 796;
  for (const bm of beams) { bm.visible = f >= 609 && f < 705; bm.material.opacity = 0.5 + Math.sin(t * 3) * 0.15; }
  // underground: cave fish swim; water rises during the floods beat
  for (let i = 0; i < caveFish.length; i++) { const co = caveFish[i]; co.g.position.set(co.x + Math.sin(t * co.sp + co.ph) * 2, co.y0 + Math.cos(t * co.sp + co.ph) * 0.8 + R(f, 1013, 1087) * 9, -1.3); co.g.rotation.z = Math.sin(t * co.sp + co.ph) * 0.2; }
  if (U.caveWater) { const rise = R(f, 1013, 1087); U.caveWater.position.y = U.waterY0 + rise * 9; U.caveWater.scale.y = 1 + rise * 0.4; }
}
