// ================= 21 The Great Moon Hoax: an 1835 New York street, the Sun's press room, the moon the paper invented, and the Cape =================
// Replaces the engine's example world (see tools/patch_engine.py). Everything stands on y 0 except the press-room floor (y 0) and the
// Cape's hill top (y 0); the moon's ground is y 0 too.
// STREET at x 0: the street runs along z between brick fronts at x -9 and x +9 (z -46..10), with gas lamps, cobbles and a news stand;
//   the moon hangs low ahead at z -420. PRESS at x 300: the Sun's room - a back wall with windows, a plank floor, a desk and a press.
// MOON at x 600: pale lunar ground, craters, odd blue-green trees, a lake, and the sapphire temple at z -22; Earth hangs in its sky.
// CAPE at x 900: a grassy hilltop with the big telescope on its wooden mount, a stone hut, and a flat-topped mountain behind.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1835);
let earth = null;
// the engine's applyLight writes the water colours every frame; this episode has no sea, so give it somewhere harmless to write
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2c6c8c') }, shal: { value: new THREE.Color('#5aaec4') }, glint: { value: new THREE.Color('#effaff') } };

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.15 + r() * 0.25; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const plankTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 256, 3); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(0, y + 4, 256, 26); } return c; };
const cobbleTex = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#6a6460'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 9; row++) for (let i = -1; i < 10; i++) { const x = i * 28 + (row % 2) * 14, y = row * 29;
    g.fillStyle = `rgb(${120 + r() * 34},${114 + r() * 30},${108 + r() * 28})`; g.beginPath(); g.ellipse(x + 13, y + 14, 12, 12, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,28,26,.55)'; g.lineWidth = 2; g.stroke(); } return c; };
/** a brick house front with lit or dark windows */
const frontTex = (base, seed, lit) => { const [c, g] = cv2(512, 512), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 11) for (let x = (y / 11) % 2 * 13; x < 512; x += 26) { g.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.1})`; g.fillRect(x, y, 24, 9); }
  for (const y of [60, 230]) for (const x of [70, 220, 370]) { g.fillStyle = '#e8dcc0'; g.fillRect(x - 7, y - 7, 86, 134); g.fillStyle = lit && r() > 0.22 ? '#ffe49a' : '#2a3442'; g.fillRect(x, y, 72, 120);
    g.fillStyle = '#e8dcc0'; g.fillRect(x + 33, y, 6, 120); g.fillRect(x, y + 57, 72, 6); }
  g.fillStyle = '#4a3a2a'; g.fillRect(150, 400, 100, 112); g.fillStyle = '#e8dcc0'; g.fillRect(144, 392, 112, 10); return c; };
const craterTex = () => { const [c, g] = cv2(512, 512), r = P.rng(21); g.fillStyle = '#b8b2a6'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rr = 8 + r() * 36;
    g.fillStyle = 'rgba(120,114,104,.5)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
    g.strokeStyle = 'rgba(226,222,212,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke();
    g.fillStyle = 'rgba(214,210,200,.5)'; g.beginPath(); g.arc(x - rr * 0.2, y - rr * 0.2, rr * 0.6, 0, 7); g.fill(); } return c; };
const moonFaceTex = () => { const [c, g] = cv2(512, 256), r = P.rng(31); g.fillStyle = '#f2ecd8'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 256, rr = 6 + r() * 26; g.fillStyle = `rgba(190,182,164,${0.3 + r() * 0.35})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } return c; };
const earthTex = () => { const [c, g] = cv2(512, 256), r = P.rng(41); g.fillStyle = '#2a6ab0'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 16; i++) { const x = r() * 512, y = 40 + r() * 176, w = 40 + r() * 110, h = 24 + r() * 60; g.fillStyle = '#4a9a52'; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, r(), 0, 7); g.fill(); }
  for (let i = 0; i < 20; i++) { const x = r() * 512, y = r() * 256; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, 30 + r() * 50, 10 + r() * 16, 0, 0, 7); g.fill(); } return c; };
const stoneTex = () => noiseTex('#a89c88', ['#8a7e6c', '#c4bba8'], 51, 700);

// ---------- materials ----------
const MM = {
  cobble: texM(cobbleTex(), 10, 40), grass: texM(noiseTex('#7a9a52', ['#5a7a3a', '#9ab46a'], 2), 40, 40), dirt: texM(noiseTex('#a88a62', ['#7a5a3a', '#c8a882'], 3), 10, 10),
  front1: toon({ map: clampTex(frontTex('#8a4a38', 1, true)) }), front2: toon({ map: clampTex(frontTex('#7a6450', 2, true)) }), front3: toon({ map: clampTex(frontTex('#96573c', 3, true)) }),
  front4: toon({ map: clampTex(frontTex('#6a5a4a', 4, true)) }), side: toon({ color: '#4a3e34' }), cornice: toon({ color: '#d8ccb4' }), step: toon({ color: '#b8ac98' }),
  iron: toon({ color: '#2a2a30' }), lamp: toon({ color: '#f8e8a8' }), glass: toon({ color: '#cfe4f0' }),
  wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), plank: texM(plankTex('#9a7a52', 7), 8, 8), desk: toon({ color: '#6a4a2e' }), paper: toon({ color: '#f2ecd8' }),
  press: toon({ color: '#3a4450' }), pressT: toon({ color: '#8a7050' }), brass: toon({ color: '#c8a24a' }), wall: toon({ color: '#c8b894' }), wallD: toon({ color: '#9a8a6a' }),
  lunar: texM(craterTex(), 14, 14), lunarD: toon({ color: '#8e8a80' }), rock: toon({ color: '#9a948a' }), water: toon({ color: '#3a7a9a' }),
  ltrunk: toon({ color: '#6a5a7a' }), lleaf: toon({ color: '#4ab0a0' }), lleaf2: toon({ color: '#6ac8b0' }),
  sapph: toon({ color: '#2a6ad8' }), sapph2: toon({ color: '#5a9af0' }), gold: toon({ color: '#e8c050' }),
  moonbody: toon({ map: clampTex(moonFaceTex()) }), earth: toon({ map: clampTex(earthTex()) }),
  stone: texM(stoneTex(), 6, 6), roof: toon({ color: '#6a4a3a' }), tube: toon({ color: '#3a4450' }), trunk: toon({ color: '#6a4a32' }), leaf: toon({ color: '#5a8a42' }), leaf2: toon({ color: '#4a7a3a' }),
  mount: toon({ color: '#8a8a9a' }), mountD: toon({ color: '#6a6a7a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const tree = (x, z, h = 6) => { const g = grp(x, 0, z); put(cyl(0.22, 0.32, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 3; k++) ball(h * (0.2 + rW() * 0.08), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, 1, 1, 1, g); return g; };
/** a gable roof: triangle w wide, h high, extruded d deep along z */
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
const ridge = (len, span, h, mat, x, y, z, parent = world) => { const r = gable(span, h, len, mat, x, y, z, parent); r.rotation.y = Math.PI / 2; return r; };
const land = (x0, x1, mat) => put(tbox(x1 - x0, 2, 220, 3), mat, (x0 + x1) / 2, -1.001, 30);

// ================= STREET (x 0) =================
land(-70, 70, MM.cobble);
{ const FR = [MM.front1, MM.front2, MM.front3, MM.front4];
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const z = 4 - i * 7, w = 7, h = 9 + ((i + (s > 0 ? 1 : 0)) % 3) * 2.5;
    put(tbox(8, h, w, 2), MM.side, s * 12.5, h / 2, z);
    plane(w, h, FR[(i + (s > 0 ? 2 : 0)) % 4], s * 8.52, h / 2, z, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    put(tbox(9, 0.5, w + 0.4, 1), MM.cornice, s * 12.5, h + 0.25, z);
    put(tbox(1.6, 0.45, 2.2, 1), MM.step, s * 7.7, 0.22, z - 1.6);
  }
  // gas lamps down both pavements
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 0 - i * 8, g = grp(s * 6.4, 0, z);
    put(cyl(0.1, 0.14, 3.4, 8), MM.iron, 0, 1.7, 0, g); put(new THREE.BoxGeometry(0.46, 0.6, 0.46), MM.lamp, 0, 3.6, 0, g);
    put(new THREE.ConeGeometry(0.34, 0.3, 4), MM.iron, 0, 4.05, 0, g); }
  // the news stand
  { const g = grp(5.0, 0, -2.4, -0.4); put(tbox(2.4, 1.1, 1.2, 1), MM.wood, 0, 0.55, 0, g); put(tbox(2.6, 0.12, 1.4, 1), MM.woodD, 0, 1.16, 0, g);
    for (let i = 0; i < 5; i++) put(tbox(0.44, 0.06, 0.6, 1), MM.paper, -0.9 + i * 0.45, 1.25 + (i % 2) * 0.05, 0.1, g); }
  for (let i = 0; i < 7; i++) put(tbox(0.5, 0.1, 0.36, 1), MM.paper, (rW() - 0.5) * 7, 0.05, -6 - rW() * 20);   // dropped papers
  // the moon, low over the far end of the street
  { const m = new THREE.Mesh(new THREE.SphereGeometry(46, 28, 20), new THREE.MeshBasicMaterial({ map: clampTex(moonFaceTex()), fog: false }));
    m.position.set(0, 72, -430); m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); }
}

// ================= PRESS ROOM (x 300) =================
const CX = 300;
land(240, 360, MM.plank);
{ plane(40, 14, MM.wall, CX, 7, -7);  put(tbox(40, 0.6, 0.6, 1), MM.wallD, CX, 2.6, -6.9);
  for (const x of [-7, 0, 7]) { put(tbox(2.6, 3.2, 0.2, 1), MM.glass, CX + x, 4.4, -6.85); put(tbox(2.9, 0.22, 0.3, 1), MM.wood, CX + x, 6.1, -6.8); put(tbox(0.18, 3.2, 0.3, 1), MM.wood, CX + x, 4.4, -6.8); }
  for (const s of [-1, 1]) plane(14, 14, MM.wallD, CX + s * 14, 7, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  // the writing desk
  { const g = grp(CX - 2.6, 0, 1.2, 0.25); put(tbox(2.6, 0.12, 1.4, 1), MM.desk, 0, 0.78, 0, g);
    for (const [dx, dz] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]]) put(tbox(0.12, 0.78, 0.12, 1), MM.woodD, dx, 0.39, dz, g);
    for (let i = 0; i < 6; i++) put(tbox(0.4, 0.02, 0.52, 1), MM.paper, -0.7 + (i % 3) * 0.5, 0.86 + Math.floor(i / 3) * 0.03, -0.1 + (i % 2) * 0.3, g);
    put(cyl(0.07, 0.09, 0.14, 8), MM.iron, 0.9, 0.91, -0.3, g); }
  // the press: a frame, a big screw, a flat bed and a flywheel
  { const g = grp(CX + 4.4, 0, -1.6, -0.5);
    for (const s of [-1, 1]) put(tbox(0.34, 3.4, 0.34, 1), MM.press, s * 1.1, 1.7, 0, g);
    put(tbox(2.8, 0.4, 1.0, 1), MM.press, 0, 3.5, 0, g); put(tbox(2.8, 0.3, 1.2, 1), MM.pressT, 0, 1.1, 0, g);
    put(cyl(0.16, 0.16, 1.5, 10), MM.brass, 0, 2.5, 0, g); put(tbox(1.9, 0.26, 0.9, 1), MM.press, 0, 1.78, 0, g);
    const w = put(cyl(0.9, 0.9, 0.16, 18), MM.press, 1.5, 2.4, 0.2, g); w.rotation.z = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const b = put(tbox(1.7, 0.1, 0.1, 1), MM.press, 1.5, 2.4, 0.2, g); b.rotation.x = i * Math.PI / 6; }
    put(tbox(1.0, 0.9, 0.9, 1), MM.wood, -2.2, 0.45, 0.4, g); for (let i = 0; i < 4; i++) put(tbox(0.9, 0.08, 0.7, 1), MM.paper, -2.2, 0.94 + i * 0.09, 0.4, g); }
  for (let i = 0; i < 5; i++) put(tbox(0.8, 0.5, 0.6, 1), MM.paper, CX - 9 + i * 0.9, 0.25, -3.4 + (i % 2) * 0.5);
}

// ================= THE MOON (x 600) =================
const MX = 600;
land(530, 680, MM.lunar);
{ for (let i = 0; i < 14; i++) { const r = 2 + rW() * 7, x = MX - 50 + rW() * 100, z = -12 - rW() * 46;
    const c = put(new THREE.TorusGeometry(r, r * 0.17, 6, 20), MM.lunarD, x, 0.05, z); c.rotation.x = -Math.PI / 2; }
  for (const [x, z, r] of [[MX - 16, -6, 1.3], [MX + 15, -9, 1.8], [MX - 26, -18, 2.4], [MX + 26, -20, 2.0]]) { const b = ball(r, MM.rock, x, r * 0.5, z); b.scale.y = 0.7; }
  // a lunar lake
  { const w = flat(26, 15, MM.water, MX - 20, 0.02, 8); put(new THREE.TorusGeometry(13.2, 0.5, 6, 26), MM.rock, MX - 20, 0.1, 8).rotation.x = -Math.PI / 2; w.scale.set(1, 1, 1); }
  // the odd blue-green forest
  for (let i = 0; i < 16; i++) { const x = MX + 10 + rW() * 44, z = -4 - rW() * 30, h = 4 + rW() * 4, g = grp(x, 0, z);
    put(cyl(0.16, 0.3, h * 0.6, 7), MM.ltrunk, 0, h * 0.3, 0, g);
    for (let k = 0; k < 3; k++) { const b = ball(h * (0.26 - k * 0.04), k % 2 ? MM.lleaf : MM.lleaf2, (rW() - 0.5) * h * 0.2, h * (0.62 + k * 0.17), (rW() - 0.5) * h * 0.2, 1, 0.62, 1, g); } }
  // the sapphire temple: a stepped blue base, columns and a glassy roof
  { const g = grp(MX, 0, -22);
    for (let i = 0; i < 3; i++) put(tbox(11 - i * 1.6, 0.5, 8 - i * 1.2, 1), MM.sapph, 0, 0.25 + i * 0.5, 0, g);
    for (let i = 0; i < 6; i++) put(cyl(0.34, 0.38, 4.2, 10), MM.sapph2, -4 + i * 1.6, 3.6, 2.6, g);
    for (let i = 0; i < 6; i++) put(cyl(0.34, 0.38, 4.2, 10), MM.sapph2, -4 + i * 1.6, 3.6, -2.6, g);
    put(tbox(11.4, 0.6, 7.4, 1), MM.sapph, 0, 6.0, 0, g);
    const r = gable(11.4, 2.6, 7.4, MM.sapph2, 0, 6.3, 0, g); r.rotation.y = Math.PI / 2;
    put(new THREE.OctahedronGeometry(0.9), MM.gold, 0, 8.1, 0, g); }
  // the Earth in the moon's sky
  earth = ball(30, MM.earth, MX + 70, 96, -330); earth.rotation.y = 0.6;
}

// ================= THE CAPE (x 900) =================
const PX = 900;
land(840, 980, MM.grass);
{ for (let i = 0; i < 9; i++) tree(PX - 40 + i * 11 + rW() * 4, -26 - rW() * 14, 5 + rW() * 3);
  // the flat-topped mountain behind
  { const m = put(cyl(26, 40, 26, 7), MM.mount, PX - 26, 10, -150); const m2 = put(cyl(18, 30, 20, 7), MM.mountD, PX + 40, 7, -186); }
  // the stone hut
  { const g = grp(PX - 11, 0, -7, 0.35); put(tbox(6.4, 3.2, 5, 2), MM.stone, 0, 1.6, 0, g); ridge(6.8, 5.6, 1.6, MM.roof, 0, 3.2, 0, g);
    put(tbox(1.2, 2.1, 0.12, 1), MM.woodD, 0, 1.05, 2.56, g); }
  // the big telescope on its wooden mount
  { const g = grp(PX + 2, 0, 2, -0.55);
    for (const s of [-1, 1]) { const l = put(tbox(0.3, 4.6, 0.3, 1), MM.wood, s * 1.5, 2.2, 0, g); l.rotation.z = -s * 0.12; }
    put(tbox(4.0, 0.3, 0.3, 1), MM.wood, 0, 1.3, 0, g); put(tbox(0.3, 0.3, 3.4, 1), MM.woodD, 0, 0.16, 0, g);
    const tg = grp(0, 2.7, 0, 0, g); tg.rotation.x = -0.72;
    put(cyl(0.62, 0.78, 6.4, 14), MM.tube, 0, 1.7, 0, tg);
    put(cyl(0.82, 0.82, 0.26, 16), MM.glass, 0, 4.95, 0, tg);
    put(cyl(0.68, 0.68, 0.2, 16), MM.brass, 0, -1.6, 0, tg);
    put(cyl(0.9, 0.9, 0.2, 16), MM.brass, 0, 1.0, 0, tg);
    put(tbox(1.2, 0.9, 1.2, 1), MM.wood, 2.1, 0.45, 0.6, g); }
  for (let i = 0; i < 5; i++) put(tbox(0.4, 0.04, 0.5, 1), MM.paper, PX + 5 + rW() * 3, 0.03, 4 + rW() * 3);
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 900 + r() * 300; m.position.set(820 + Math.cos(a) * d, 170 + r() * 150, Math.sin(a) * d); m.scale.setScalar(150 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(W, f) {
  const onTheMoon = !!W.onTheMoon;                     // set by worldAt() in story.js
  for (const c of clouds) c.visible = !onTheMoon;      // no weather on the moon
  if (earth) earth.visible = onTheMoon;                // and Earth is only in the moon's sky
}
