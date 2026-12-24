// ================= 31 Han van Meegeren: the forger who faked Vermeers and swindled a Nazi =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors at y 0. EVERY stage call passes its group g as parent.
// STUDIO  at x 0:   van Meegeren's attic studio - an easel with the fake "Vermeer", paint pots, a baking oven, old canvases.
// GALLERY at x 300: a museum room - the fake framed on a display easel under a spotlight, a velvet rope and bench (expert + sale).
// COURT   at x 600: a courtroom/cell - a judge's bench with a gavel, a dock rail, a barred window, the easel he paints at under
//                   guard, and a bright doorway he walks out of a free man.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], glowPieces = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a3a4a') }, shal: { value: new THREE.Color('#5a6a7a') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const plankTex = (base, line) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y <= 128; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const plasterTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); const r = P.rng(3); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 128, r() * 128, 3, 3); } return c; };
const marbleTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#e8e4da'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(150,145,135,0.5)'; g.lineWidth = 1.5; const r = P.rng(5); for (let i = 0; i < 10; i++) { g.beginPath(); let x = r() * 128, y = r() * 128; g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } return c; };
// the fake "Vermeer": a dark interior, a window of light, a seated woman in blue and yellow
const vermeerTex = () => { const [c, g] = cv2(300, 380); g.fillStyle = '#2a2016'; g.fillRect(0, 0, 300, 380);
  const win = g.createLinearGradient(0, 0, 160, 160); win.addColorStop(0, '#d8cfa8'); win.addColorStop(1, '#5a5038'); g.fillStyle = win; g.fillRect(18, 24, 96, 128); g.strokeStyle = '#1a140c'; g.lineWidth = 5; g.strokeRect(18, 24, 96, 128); g.beginPath(); g.moveTo(66, 24); g.lineTo(66, 152); g.moveTo(18, 88); g.lineTo(114, 88); g.stroke();
  g.fillStyle = '#6a5438'; g.fillRect(0, 300, 300, 80);                         // table
  g.fillStyle = '#b89a52'; g.beginPath(); g.ellipse(150, 250, 66, 96, 0, 0, 7); g.fill();  // yellow sleeve/bodice
  g.fillStyle = '#2a4a86'; g.beginPath(); g.ellipse(150, 300, 70, 70, 0, Math.PI, 0); g.fill();  // blue skirt
  g.fillStyle = '#e6c2a0'; g.beginPath(); g.ellipse(150, 150, 34, 40, 0, 0, 7); g.fill();  // head
  g.fillStyle = '#3a2a1c'; g.beginPath(); g.ellipse(150, 126, 38, 30, 0, Math.PI, 0); g.fill();  // hair
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(166, 164, 4, 0, 7); g.fill();  // pearl earring
  g.fillStyle = 'rgba(255,240,200,0.18)'; g.beginPath(); g.moveTo(114, 60); g.lineTo(240, 200); g.lineTo(150, 360); g.lineTo(60, 320); g.fill();  // light fall
  return c; };
const crackTex = () => { const [c, g] = cv2(256, 320); g.clearRect(0, 0, 256, 320); g.strokeStyle = 'rgba(30,20,10,0.5)'; g.lineWidth = 1.2; const r = P.rng(8); for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * 256, y = r() * 320; g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.font = FONT(sub ? 48 : 66, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 92 : 128); if (sub) { g.font = FONT(30, 'bold'); g.fillText(sub, 256, 168); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };

// ---------- materials ----------
const MM = {
  floorW: texM(plankTex('#7a5636', '#4a3420'), 8, 8), wallS: texM(plasterTex('#cdb48c'), 2, 2), beam: toon({ color: '#5a4026' }),
  win: toon({ color: '#cfe0ea' }), easel: toon({ color: '#6a4a2e' }), easelD: toon({ color: '#48331f' }),
  canvasE: toon({ color: '#efe6cf' }), paint: toon({ map: clampTex(vermeerTex()) }), crack: toon({ map: clampTex(crackTex()), transparent: true }), frameG: toon({ color: '#c8a24a' }), frameGD: toon({ color: '#8a6a24' }),
  table: toon({ color: '#6a5438' }), potR: toon({ color: '#b23a2a' }), potB: toon({ color: '#2a4a86' }), potY: toon({ color: '#d8b24a' }), potW: toon({ color: '#e8e4da' }),
  stove: toon({ color: '#3a3a40' }), stoveGlow: toon({ map: clampTex(glowTex('rgba(255,150,50,0.95)')), transparent: true, side: THREE.DoubleSide }), pipe: toon({ color: '#5a5a60' }),
  marble: texM(marbleTex(), 6, 6), wallM: toon({ color: '#5a6a5a' }), wallMt: toon({ color: '#8a9a8a' }), spot: toon({ map: clampTex(glowTex('rgba(255,250,230,0.6)')), transparent: true, side: THREE.DoubleSide }),
  velvet: toon({ color: '#9a2a2a' }), brass: toon({ color: '#c8a24a' }), bench: toon({ color: '#6a4a2e' }),
  panel: texM(plankTex('#6a4832', '#4a3220'), 3, 3), deskD: toon({ color: '#4a3420' }), gavel: toon({ color: '#7a5636' }), bars: toon({ color: '#4a4e56' }), door: toon({ color: '#3a2816' }), doorLight: toon({ map: clampTex(glowTex('rgba(255,245,210,0.95)')), transparent: true, side: THREE.DoubleSide }),
  rug: toon({ color: '#7a2a2a' }), flag: toon({ color: '#b8a24a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);

/** an easel holding a canvas. framed=true adds a gold frame (gallery). the canvas face points toward +z. */
const easel = (x, z, parent, s, framed = false, ry = 0) => { const g = grp(x, 0, z, ry, parent); g.scale.setScalar(s);
  put(tbox(0.18, 7, 0.18, 1), MM.easel, -1.4, 3.5, -0.3, g).rotation.z = 0.12; put(tbox(0.18, 7, 0.18, 1), MM.easel, 1.4, 3.5, -0.3, g).rotation.z = -0.12; put(tbox(0.2, 5, 0.2, 1), MM.easel, 0, 2.5, -0.8, g);  // tripod legs
  put(tbox(3.4, 0.2, 0.3, 1), MM.easelD, 0, 2.6, 0, g);                        // ledge
  put(tbox(3.2, 4.0, 0.2, 1), MM.canvasE, 0, 4.6, 0.05, g);                    // canvas board
  plane(2.7, 3.5, MM.paint, 0, 4.6, 0.17, 0, g);                               // the fake Vermeer
  if (framed) { put(tbox(3.6, 0.35, 0.3, 1), MM.frameG, 0, 6.65, 0.2, g); put(tbox(3.6, 0.35, 0.3, 1), MM.frameG, 0, 2.55, 0.2, g); put(tbox(0.35, 4.4, 0.3, 1), MM.frameG, -1.6, 4.6, 0.2, g); put(tbox(0.35, 4.4, 0.3, 1), MM.frameG, 1.6, 4.6, 0.2, g); }
  return g;
};

// ================= STUDIO (x 0) =================
land(-40, 40, MM.floorW, -6, 60);
{ const g = grp(0, 0, 0);
  plane(60, 34, MM.wallS, 0, 17, -22, 0, g);                                    // back wall
  plane(40, 34, MM.wallS, -24, 17, -2, Math.PI / 2, g); plane(40, 34, MM.wallS, 24, 17, -2, -Math.PI / 2, g);
  for (const sx of [-14, 14]) { plane(8, 12, MM.win, sx, 20, -21.7, 0, g); put(tbox(9, 0.6, 0.6, 1), MM.beam, sx, 26.3, -21.5, g); put(tbox(0.6, 13, 0.6, 1), MM.beam, sx, 20, -21.5, g); }  // windows
  put(tbox(60, 1, 2, 1), MM.beam, 0, 33.6, -16, g).rotation.x = -0.6;           // sloped attic ceiling beam
  // the easel with the fake Vermeer (canvas faces +z/camera), at the right
  world.userData.studioEasel = easel(3, -2, g, 1.0, false);
  // paint table with pots
  const tb = grp(-6, 0, 0, 0, g); put(tbox(4, 0.3, 2.4, 1), MM.table, 0, 3, 0, tb); for (const sx of [-1.7, 1.7]) for (const sz of [-1, 1]) put(tbox(0.25, 3, 0.25, 1), MM.table, sx, 1.5, sz, tb);
  const pots = [MM.potR, MM.potB, MM.potY, MM.potW]; pots.forEach((m, i) => put(cyl(0.3, 0.3, 0.7, 10), m, -1.4 + i * 0.9, 3.5, 0.3, tb));
  put(tbox(1.6, 0.1, 1.0, 1), MM.potW, 0, 3.2, -0.7, tb);                       // palette
  // the baking oven/stove with a glowing door + a canvas leaning in
  const st = grp(-16, 0, -4, 0.3, g); put(tbox(4, 5, 3.5, 2), MM.stove, 0, 2.5, 0, st); put(cyl(0.5, 0.5, 8, 8), MM.pipe, 1.2, 8, -0.5, st);
  put(tbox(2.6, 2.4, 0.3, 1), MM.stove, 0, 2.3, 1.78, st); const gl = plane(2.4, 2.2, MM.stoveGlow, 0, 2.3, 1.95, 0, st); world.userData.ovenGlow = gl;
  // old canvases stacked, leaning
  for (let i = 0; i < 4; i++) put(tbox(0.15, 4, 3, 1), MM.canvasE, 15 - i * 0.4, 2, -16 + i * 0.5, g).rotation.z = 0.08;
  put(tbox(2, 3, 0.2, 1), MM.paint, 12, 2.5, -10, g).rotation.y = 0.4;          // a finished fake leaning
  // a stool
  put(cyl(0.9, 0.9, 0.3, 12), MM.bench, -1, 2.4, 3, g); for (let i = 0; i < 3; i++) put(cyl(0.12, 0.12, 2.4, 6), MM.easelD, -1 + Math.cos(i * 2.1) * 0.6, 1.2, 3 + Math.sin(i * 2.1) * 0.6, g);
}

// ================= GALLERY (x 300) =================
const CX = 300;
land(CX - 40, CX + 40, MM.marble, -6, 60);
{ const g = grp(CX, 0, 0);
  plane(60, 36, MM.wallM, 0, 18, -22, 0, g); plane(60, 8, MM.wallMt, 0, 34, -21.9, 0, g);  // museum wall + upper band
  plane(40, 36, MM.wallM, -24, 18, -2, Math.PI / 2, g); plane(40, 36, MM.wallM, 24, 18, -2, -Math.PI / 2, g);
  for (const sx of [-16, 16]) { put(cyl(1.6, 1.6, 34, 16), MM.wallMt, sx, 17, -14, g); put(cyl(2.1, 2.1, 1.4, 16), MM.frameG, sx, 1, -14, g); put(cyl(2.1, 2.1, 1.4, 16), MM.frameG, sx, 33.6, -14, g); }  // columns
  put(tbox(10, 0.1, 30, 1), MM.rug, 0, 0.08, 2, g);                             // runner
  // the fake, framed, on a display easel under a spotlight
  world.userData.galleryEasel = easel(0, -6, g, 1.15, true);
  plane(10, 16, MM.spot, 0, 10, -5, 0, g);                                      // spotlight glow on it
  // velvet rope on brass stanchions
  for (const sx of [-4, 4]) { put(cyl(0.18, 0.22, 2.4, 10), MM.brass, sx, 1.2, 1, g); put(new THREE.SphereGeometry(0.28, 10, 8), MM.brass, sx, 2.5, 1, g); }
  put(cyl(0.08, 0.08, 8, 6), MM.velvet, 0, 2.0, 1, g).rotation.z = Math.PI / 2;
  // a bench
  put(tbox(6, 0.4, 1.6, 1), MM.bench, 0, 1.4, 9, g); for (const sx of [-2.4, 2.4]) for (const sz of [-0.6, 0.6]) put(tbox(0.3, 1.4, 0.3, 1), MM.bench, sx, 0.7, 9 + sz, g);
}

// ================= COURT / CELL (x 600) =================
const FX0 = 600;
land(FX0 - 40, FX0 + 40, MM.floorW, -6, 60);
{ const g = grp(FX0, 0, 0);
  plane(60, 36, MM.panel, 0, 18, -22, 0, g); plane(40, 36, MM.panel, -24, 18, -2, Math.PI / 2, g); plane(40, 36, MM.panel, 24, 18, -2, -Math.PI / 2, g);
  // raised judge's bench at the back with a gavel
  const jb = grp(0, 0, -16, 0, g); put(tbox(16, 5, 4, 2), MM.deskD, 0, 2.5, 0, jb); put(tbox(17, 0.6, 5, 1), MM.panel, 0, 5.1, 0, jb); put(tbox(2, 0.3, 1.2, 1), MM.gavel, -5, 5.5, 1.5, jb); put(cyl(0.2, 0.2, 1.6, 8), MM.gavel, -5, 6.1, 1.5, jb).rotation.z = 0.5; put(cyl(0.45, 0.45, 0.8, 10), MM.gavel, -5, 5.7, 2.4, jb);
  signPlane(6, 1.4, 'COURT', '#4a3420', '#d8c090', '', 0, 7.2, -1.8, 0, jb);
  // the dock rail (front)
  put(tbox(12, 0.4, 0.4, 1), MM.beam, 0, 3, 7, g); for (let i = -2; i <= 2; i++) put(cyl(0.12, 0.12, 3, 6), MM.beam, i * 3, 1.5, 7, g);
  // a tall barred window (cell feel) on the left wall
  const bw = grp(-23.6, 16, -10, Math.PI / 2, g); plane(6, 10, MM.win, 0, 0, 0, 0, bw); for (let i = -2; i <= 2; i++) put(tbox(0.3, 10, 0.3, 1), MM.bars, i * 1.4, 0, 0.2, bw); put(tbox(6.4, 0.3, 0.3, 1), MM.bars, 0, 0, 0.2, bw);
  // the easel he paints at under guard (canvas faces +z)
  world.userData.courtEasel = easel(-3, -4, g, 1.0, false);
  // a bright doorway at the right he walks out of
  const dr = grp(15, 0, -2, 0, g); put(tbox(5.4, 11, 0.6, 1), MM.door, 0, 5.5, 0, dr); plane(4, 9.4, MM.doorLight, 0, 4.9, 0.4, 0, dr); const dl = plane(9, 16, MM.doorLight, 0, 6, 2.4, 0, dr); world.userData.doorGlow = dl; dl.visible = false;
}

// ---------- dust motes ----------
{ const r = P.rng(12); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.22, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: 300 * (i % 3), x: (r() - 0.5) * 36, y: 2 + r() * 24, z: -12 + r() * 20, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  if (U.ovenGlow) { U.ovenGlow.material.opacity = 0.55 + Math.sin(t * 6) * 0.2; U.ovenGlow.visible = f < 473; }  // stove flickers during studio
  if (U.doorGlow) U.doorGlow.visible = f >= 1168;                               // the exit lights up for the hero walk
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
