// ================= 35 Super Glue (Harry Coover): the invention rejected twice, then it stuck the world together =================
// LAB1942 at x 0:   a wartime Kodak optics lab - a bench with glassware and clear gun-sight lens blanks, a waste bin. The sticky
//                   batch strings between a lifted beaker and the bench and ruins the gear; Coover throws it out.
// LAB1951 at x 300: a jet-canopy lab - a curved canopy on a stand, a refractometer the goo glues shut; Coover's realization.
// TV at x 600:      a TV studio - a steel beam overhead, a single glue drop + strand, Coover hanging off the ground; a studio
//                   camera and lamps; the Super Glue tube reveal.
// Props toggled in worldState: the goo strings (sticks), the glued refractometer, the hang strand, the glue drop, the tube.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3a4a52') }, shal: { value: new THREE.Color('#4a5a62') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const tileTex = (a, b) => { const [c, g] = cv2(128, 128); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); } return c; };
const wallTex = (base, line) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const tubeTex = () => { const [c, g] = cv2(128, 256); g.fillStyle = '#d83a3a'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#f4ecd8'; g.fillRect(10, 90, 108, 90); g.strokeStyle = '#1e3a7a'; g.lineWidth = 4; g.strokeRect(10, 90, 108, 90); g.fillStyle = '#1e3a7a'; g.font = FONT(20, '900'); g.textAlign = 'center'; g.fillText('SUPER', 64, 128); g.fillText('GLUE', 64, 158); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(512, 180); g.fillStyle = bg; g.fillRect(0, 0, 512, 180); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, 160); g.fillStyle = fg; g.font = FONT(80, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 96); return c; };

// ---------- materials ----------
const MM = {
  lfloor: texM(tileTex('#cdd2d0', '#b4bbb8'), 8, 8), lwall: texM(wallTex('#9fb0b4', '#8a9ca0'), 4, 4), base: toon({ color: '#6a7a7e' }),
  bench: toon({ map: clampTex(woodTex('#8a6a42')) }), benchT: toon({ color: '#3a4448' }), benchD: toon({ color: '#4a3622' }),
  glass: toon({ color: '#bfe0e4' }), liquid: toon({ color: '#7ab0a0' }), lens: toon({ color: '#cfe4ea' }), mold: toon({ color: '#5a6468' }),
  rack: toon({ color: '#8a8e90' }), bin: toon({ color: '#5a6064' }), binD: toon({ color: '#3e4448' }), stand: toon({ color: '#6a7074' }),
  goo: toon({ color: '#dfe6c4' }), glue: toon({ color: '#eaf0d8' }), book: toon({ color: '#7a5a3a' }), paper: toon({ color: '#e6e0cc' }),
  l2floor: texM(tileTex('#c8c2a8', '#b4ae94'), 8, 8), l2wall: texM(wallTex('#b2a884', '#9c9070'), 4, 4),
  canopy: toon({ color: '#bfe4ea' }), canopyR: toon({ color: '#7a8488' }), refract: toon({ color: '#3a4248' }), refractF: toon({ color: '#cfd6da' }), prism: toon({ color: '#d4e8ee' }),
  tvfloor: texM(tileTex('#34343a', '#2c2c32'), 8, 8), tvwall: toon({ color: '#26262c' }), beam: toon({ color: '#5a6066' }), beamD: toon({ color: '#3e4248' }),
  cam: toon({ color: '#2a2a30' }), camLens: toon({ color: '#1a1a1e' }), tripod: toon({ color: '#3a3a40' }), lamp: toon({ color: '#3a3a40' }), lampF: toon({ color: '#fff4d0' }),
  tube: toon({ map: clampTex(tubeTex()) }), cap: toon({ color: '#d8b23a' }), drop: toon({ color: '#eef4e0' }),
  glowW: toon({ map: clampTex(glowTex('rgba(255,244,210,0.95)')), transparent: true, side: THREE.DoubleSide }),
  glowS: toon({ map: clampTex(glowTex('rgba(210,240,255,0.9)')), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };
const flask = (s, mat, x, y, z, parent) => { const g = grp(x, y, z, 0, parent); put(new THREE.SphereGeometry(0.4 * s, 12, 10), mat, 0, 0.4 * s, 0, g); put(cyl(0.12 * s, 0.14 * s, 0.5 * s, 10), mat, 0, 0.85 * s, 0, g); return g; };
const blob = (s, mat, x, y, z, parent) => ball(s, mat, x, y, z, parent, 1.3, 0.6, 1.3);

// ================= LAB 1942 (x 0) =================
land(-40, 40, MM.lfloor, -6, 60);
{ const g = grp(0, 0, 0);
  plane(70, 34, MM.lwall, 0, 15, -20, 0, g); plane(40, 34, MM.lwall, -28, 15, 0, Math.PI / 2, g); plane(40, 34, MM.lwall, 28, 15, 0, -Math.PI / 2, g);
  plane(70, 4, MM.base, 0, 2, -19.7, 0, g);
  const wb = grp(-3, 0, -10, 0, g);
  put(tbox(12, 0.35, 3.6, 1), MM.benchT, 0, 2.3, 0, wb); for (const sx of [-5.2, 5.2]) for (const sz of [-1.3, 1.3]) put(tbox(0.4, 2.3, 0.4, 1), MM.benchD, sx, 1.15, sz, wb);
  flask(1.1, MM.glass, -4, 2.47, -0.6, wb); put(new THREE.SphereGeometry(0.34, 12, 10), MM.liquid, -4, 2.74, -0.6, wb).scale.set(1, 0.5, 1);
  put(cyl(0.3, 0.3, 0.7, 12), MM.glass, -2.6, 2.83, -0.7, wb); put(cyl(0.3, 0.3, 0.3, 12), MM.liquid, -2.6, 2.63, -0.7, wb);
  put(tbox(1.4, 0.5, 0.9, 1), MM.rack, -3.2, 2.72, 0.9, wb); for (let i = 0; i < 3; i++) put(cyl(0.11, 0.11, 0.8, 8), MM.glass, -3.7 + i * 0.5, 2.9, 0.9, wb);
  for (let i = 0; i < 3; i++) put(cyl(0.5, 0.5, 0.12, 16), MM.lens, 1.5 + i * 1.3, 2.46, 0.4, wb);
  put(tbox(1.6, 0.6, 1.6, 1), MM.mold, 3.6, 2.6, -0.8, wb); put(cyl(0.55, 0.55, 0.2, 16), MM.lens, 3.6, 2.95, -0.8, wb);
  const bn = grp(5.5, 0, -8, 0, g); world.userData.bin1 = bn; put(cyl(0.8, 0.65, 1.8, 14), MM.bin, 0, 0.9, 0, bn); put(cyl(0.82, 0.82, 0.12, 14), MM.binD, 0, 1.8, 0, bn);
  const sg = grp(-0.4, 0, -10.2, 0, g); world.userData.sticks = sg; sg.visible = false;
  world.userData.liftBeaker = put(cyl(0.34, 0.3, 0.8, 12), MM.glass, 0, 3.9, 0, sg);
  world.userData.gooBlob = blob(0.42, MM.goo, 0, 2.55, 0, sg);
  world.userData.strands = [];
  for (let i = 0; i < 4; i++) { const s = put(cyl(0.05, 0.05, 1.4, 6), MM.goo, -0.25 + i * 0.17, 3.2, 0.1 - (i % 2) * 0.2, sg); world.userData.strands.push(s); }
  put(cyl(0.5, 0.5, 0.2, 12), MM.base, -3, 1.9, 3, g); put(cyl(0.12, 0.12, 1.9, 8), MM.base, -3, 0.95, 3, g);
}

// ================= LAB 1951 (x 300) =================
const HX = 300;
land(HX - 40, HX + 40, MM.l2floor, -6, 60);
{ const g = grp(HX, 0, 0);
  plane(70, 34, MM.l2wall, 0, 15, -20, 0, g); plane(40, 34, MM.l2wall, -28, 15, 0, Math.PI / 2, g); plane(40, 34, MM.l2wall, 28, 15, 0, -Math.PI / 2, g);
  const cp = grp(-12, 0, -11, 0, g); put(cyl(0.6, 1.2, 2.2, 12), MM.canopyR, 0, 1.1, 0, cp); const dome = put(new THREE.SphereGeometry(2.0, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MM.canopy, 0, 2.4, 0, cp); dome.scale.set(1, 1.5, 1.8); for (let i = -1; i <= 1; i++) put(tbox(0.12, 0.12, 3.6, 1), MM.canopyR, i * 1.2, 3.1, 0, cp);
  const wb = grp(0, 0, -10, 0, g);
  put(tbox(11, 0.35, 3.4, 1), MM.benchT, 0, 2.3, 0, wb); for (const sx of [-4.6, 4.6]) for (const sz of [-1.2, 1.2]) put(tbox(0.4, 2.3, 0.4, 1), MM.benchD, sx, 1.15, sz, wb);
  const rf = grp(0.5, 2.47, 0, 0, wb); world.userData.refract = rf;
  put(tbox(1.8, 1.2, 1.4, 1), MM.refract, 0, 0.6, 0, rf); put(tbox(1.5, 0.5, 1.1, 1), MM.refractF, 0, 1.35, 0, rf);
  world.userData.prismTop = put(tbox(1.2, 0.3, 1.0, 1), MM.prism, 0, 1.0, 0.1, rf);
  put(cyl(0.18, 0.18, 1.0, 10), MM.refract, 1.1, 0.9, 0, rf).rotation.z = 0.5;
  world.userData.gooDab = blob(0.22, MM.goo, 0.5, 2.9, 0.15, wb); world.userData.gooDab.visible = false;
  const bn = grp(7, 0, -8, 0, g); put(cyl(0.8, 0.65, 1.8, 14), MM.bin, 0, 0.9, 0, bn); put(cyl(0.82, 0.82, 0.12, 14), MM.binD, 0, 1.8, 0, bn);
}

// ================= TV STUDIO (x 600) =================
const SX = 600;
land(SX - 40, SX + 40, MM.tvfloor, -6, 60);
{ const g = grp(SX, 0, 0);
  plane(70, 36, MM.tvwall, 0, 16, -20, 0, g); plane(40, 36, MM.tvwall, -28, 16, 0, Math.PI / 2, g); plane(40, 36, MM.tvwall, 28, 16, 0, -Math.PI / 2, g);
  signPlane(10, 2.6, 'ON AIR', '#1a1a1e', '#e23a3a', 11, 20, -19.6, 0, g);
  put(tbox(26, 0.9, 0.9, 1), MM.beam, 0, 11.5, -6, g); for (const sx of [-10, 10]) put(tbox(0.6, 11.5, 0.6, 1), MM.beamD, sx, 5.7, -6, g);
  const hg = grp(0, 0, -6, 0, g); world.userData.hang = hg; hg.visible = false;
  world.userData.hangStrand = put(cyl(0.05, 0.08, 4.2, 6), MM.drop, 0, 8.9, 0, hg);
  world.userData.hangDrop = blob(0.26, MM.drop, 0, 10.9, 0, hg);
  const cm = grp(-10, 0, 2, 0.5, g); put(cyl(0.2, 0.2, 2.4, 8), MM.tripod, 0, 1.2, 0, cm); for (const a of [0, 2.1, 4.2]) put(cyl(0.08, 0.08, 2.6, 6), MM.tripod, Math.cos(a) * 0.5, 1.0, Math.sin(a) * 0.5, cm).rotation.set(0.3 * Math.cos(a), 0, -0.3 * Math.sin(a));
  put(tbox(1.6, 1.3, 2.4, 1), MM.cam, 0, 3.1, 0, cm); put(cyl(0.4, 0.4, 0.6, 14), MM.camLens, 0, 3.3, 1.3, cm).rotation.x = Math.PI / 2; put(new THREE.TorusGeometry(0.6, 0.12, 6, 14), MM.cam, 0, 3.6, -0.9, cm).rotation.x = Math.PI / 2;
  for (const sx of [-13, 13]) { const lp = grp(sx, 0, -2, 0, g); put(cyl(0.12, 0.12, 6, 6), MM.lamp, 0, 3, 0, lp); put(cyl(0.9, 1.1, 1.0, 14), MM.lamp, 0, 6.2, 0, lp).rotation.x = -0.6; bill(3.2, 3.2, MM.glowW, 0, 6.2, 0.9, lp); }
  const pl = grp(9, 0, -9, 0, g); world.userData.tubeGrp = pl; pl.visible = false;
  put(tbox(2.2, 1.6, 2.2, 1), MM.base, 0, 0.8, 0, pl); put(cyl(0.45, 0.55, 2.2, 16), MM.tube, 0, 2.9, 0, pl); put(cyl(0.22, 0.22, 0.5, 10), MM.cap, 0, 4.2, 0, pl);
  bill(5, 5, MM.glowW, 0, 3, 1.5, pl);
}

// ---------- dust motes ----------
{ const r = P.rng(9); for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#eef2ff', transparent: true, opacity: 0.18, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: [0, HX, SX][i % 3], x: (r() - 0.5) * 30, y: 2 + r() * 16, z: -10 + r() * 12, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30; const t = f / 30, U = world.userData;
  if (U.sticks) {
    const on = f >= 360 && f < 500; U.sticks.visible = on;
    if (on) { const k = R(f, 384, 470); const lift = 0.2 + 1.2 * Math.abs(Math.sin(t * 2.5)) * (0.4 + k); U.liftBeaker.position.y = 3.3 + lift; for (let i = 0; i < U.strands.length; i++) { const s = U.strands[i]; const h = 0.6 + lift * 1.1; s.scale.y = h / 1.4; s.position.y = 2.55 + h / 2; s.rotation.z = Math.sin(t * 3 + i) * 0.06; } }
  }
  if (U.refract && U.prismTop) {
    const dab = f >= 758 && f < 905; if (U.gooDab) U.gooDab.visible = dab;
    const shut = R(f, 820, 874); U.prismTop.position.y = 1.0 + 0.5 * (1 - shut); U.prismTop.rotation.x = -0.5 * (1 - shut);
  }
  if (U.hang) { const on = f >= 1330 && f < 1470; U.hang.visible = on; if (on) U.hang.rotation.z = Math.sin(t * 1.6) * 0.04; }
  if (U.tubeGrp) U.tubeGrp.visible = f >= 1244 && f < 1300;
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
