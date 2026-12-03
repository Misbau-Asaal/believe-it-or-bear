// ================= 12 The Kentucky Meat Shower: a Bath County farm, March 1876 + a scientist's study =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground level DECK = 0.
// FARM at the origin: a log farmhouse at (-4.5, -6.5) with its front porch facing +z (porch edge z -3.4), Mrs Crouch's soap kettle in
//   the yard at (-2.2, -1.2), a signpost "KENTUCKY 1876" at (2.4, 1.0), a red barn at (10, -14), split-rail fences, a pasture
//   running back to z -45, trees and hills. Raw meat lumps fall over a 92 x 46 m patch centred at (0, -16) (S.rain), and a football field's
//   lines can fade in over it (S.lines 0..1).
// STUDY at x -80: a scientist's room (back wall z -3.6): a desk at (-79.4, -1.4) (top y 0.82) with a microscope and a specimen jar,
//   bookshelves, a chalkboard.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(1876);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const logsTex = () => { const [c, g] = cv2(256, 256), r = P.rng(3); g.fillStyle = '#7a5434'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { const y = i * 32; g.fillStyle = `hsl(28,40%,${34 + r() * 10}%)`; g.fillRect(0, y + 2, 256, 28); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(0, y + 5, 256, 5); g.fillStyle = 'rgba(230,220,200,.9)'; g.fillRect(0, y, 256, 3);
    for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(40,24,12,.35)'; g.lineWidth = 1.5; g.beginPath(); const x = r() * 256; g.moveTo(x, y + 8); g.lineTo(x + 30 + r() * 30, y + 10 + r() * 14); g.stroke(); } }
  return c; };
const barnTex = () => { const [c, g] = cv2(256, 256), r = P.rng(6); g.fillStyle = '#a8382e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${60 + r() * 30},10,10,.35)`; g.fillRect(i * 16, 0, 2, 256); g.fillStyle = `rgba(255,200,180,${r() * 0.08})`; g.fillRect(i * 16 + 3, 0, 12, 256); } return c; };
const signTex = (lines, sizes, bg = '#e9d6a4', fg = '#3b2a1c') => { const [c, g] = cv2(1024, 512), r = P.rng(9); g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(90,60,30,${.04 + r() * .08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 60, 3 + r() * 8, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#5a3b22'; g.lineWidth = 28; g.strokeRect(14, 14, 996, 484); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, 512, 512 * (i + 0.5) / lines.length + (i ? -10 : 14)); }); return c; };
/** a football field's chalk lines (transparent) */
const fieldLines = () => { const [c, g] = cv2(1024, 512); g.clearRect(0, 0, 1024, 512); g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff';
  g.lineWidth = 10; g.strokeRect(8, 8, 1008, 496); for (let i = 1; i < 12; i++) { const x = 8 + i * 1008 / 12; g.lineWidth = i === 1 || i === 11 ? 10 : 5; g.beginPath(); g.moveTo(x, 8); g.lineTo(x, 504); g.stroke(); }
  for (let i = 2; i < 11; i++) { const x = 8 + i * 1008 / 12; for (let y = 40; y < 480; y += 40) g.fillRect(x + 37, y, 10, 3); }
  g.font = 'bold 44px "DejaVu Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['10', '20', '30', '40', '50', '40', '30', '20', '10'].forEach((t, i) => { g.fillText(t, 8 + (i + 2) * 1008 / 12, 440); g.save(); g.translate(8 + (i + 2) * 1008 / 12, 72); g.rotate(Math.PI); g.fillText(t, 0, 0); g.restore(); });
  return c; };
const shelfTex = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#4a2e1e'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) { let x = 6; const y = row * 64 + 8; while (x < 248) { const w = 8 + r() * 12, h = 40 + r() * 14; g.fillStyle = ['#7a2a2a', '#2a4a6a', '#3a5a32', '#8a6a2a', '#5a3a5a', '#e8dcc0'][Math.floor(r() * 6)]; g.fillRect(x, y + 52 - h, w, h); g.fillStyle = 'rgba(230,200,120,.6)'; g.fillRect(x, y + 52 - h + 8, w, 3); x += w + 1; }
    g.fillStyle = '#2e1c12'; g.fillRect(0, y + 52, 256, 8); } return c; };
const wallTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#b8a888'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(90,70,40,.12)'; g.fillRect(x, 0, 14, 256); }
  g.fillStyle = '#6a4a32'; g.fillRect(0, 200, 256, 56); return c; };
const boardTex = () => { const [c, g] = cv2(512, 320); g.fillStyle = '#2e3a30'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#6a4a32'; g.lineWidth = 18; g.strokeRect(0, 0, 512, 320);
  g.fillStyle = 'rgba(240,236,220,.85)'; g.font = 'italic 34px "DejaVu Serif", Georgia, serif'; g.textAlign = 'left'; g.fillText('Bath Co. — March 3', 40, 70); g.fillText('meat? nostoc? lung?', 40, 130);
  g.strokeStyle = 'rgba(240,236,220,.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(360, 220, 60, 40, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(300, 220); g.lineTo(160, 250); g.stroke(); g.fillText('?', 420, 290); return c; };

// ---------- materials ----------
const MM = {
  grass: texM(P.grass(6), 90, 90), dirt: texM(P.dirt(7), 3, 3), logs: texM(logsTex(), 2, 1), barn: texM(barnTex(), 3, 2), shingle: toon({ color: '#4a3e3a' }),
  door: toon({ color: '#4a3020' }), win: toon({ color: '#2b2a36' }), chim: texM(P.stone(14, 30, 10, 58), 1, 2), planks: texM(P.planks(21), 2, 1),
  rail: toon({ color: '#8a6a48' }), post: toon({ color: '#7a5434' }), leaf: toon({ color: '#5a9a3a' }), leaf2: toon({ color: '#4a8a32' }), trunk: toon({ color: '#5b4330' }),
  iron: toon({ color: '#2e2c30' }), fire: new THREE.MeshBasicMaterial({ color: '#ffb040' }), soap: toon({ color: '#d8c890' }), white: toon({ color: '#f2eee4' }), trim: toon({ color: '#f0ead8' }),
  meat: toon({ color: '#c23a4a' }), fat: toon({ color: '#f4dcd0' }), hill: toon({ color: '#7aa24a' }), far: toon({ color: '#6a9a58' }), roofR: toon({ color: '#5a4a46' }),
  sign: new THREE.MeshToonMaterial({ gradientMap: grad, map: clampTex(signTex(['KENTUCKY', '1876'], [120, 190])), side: THREE.DoubleSide }),
  lines: new THREE.MeshBasicMaterial({ map: clampTex(fieldLines()), transparent: true, opacity: 0, depthWrite: false }),
  wall: texM(wallTex(), 3, 1), shelf: texM(shelfTex(), 2, 1), board: toon({ map: clampTex(boardTex()) }), desk: toon({ color: '#5a3a24' }), floor: texM(P.planks(22), 4, 4),
  brass: toon({ color: '#c8a24a' }), glass: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#cfe6ee', transparent: true, opacity: 0.45, depthWrite: false }), paper: toon({ color: '#f2ecd8' }), green: toon({ color: '#3a6a4a' }),
};
MM.floor.map.rotation = Math.PI / 2;
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const tree = (x, z, h = 7) => { const g = grp(x, 0, z); put(cyl(0.22, 0.32, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 4; k++) put(new THREE.SphereGeometry(h * (0.22 + rW() * 0.08), 12, 9), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, g); return g; };
/** split-rail (zigzag) fence from a to b */
const railFence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4)), ang = Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, zig = (i % 2 ? 1 : -1) * 0.25, nx = -Math.sin(ang), nz = Math.cos(ang);
    const ax = x0 + (x1 - x0) * t0 + nx * zig, az = z0 + (z1 - z0) * t0 + nz * zig, bx = x0 + (x1 - x0) * t1 - nx * zig, bz = z0 + (z1 - z0) * t1 - nz * zig;
    const len = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax);
    for (const y of [0.3, 0.65, 1.0]) { const r = put(cyl(0.06, 0.06, len + 0.3, 5), MM.rail, (ax + bx) / 2, y, (az + bz) / 2); r.rotation.z = Math.PI / 2; r.rotation.y = -a; } } };

// ---------- ground and backdrop ----------
flat(3000, 3000, MM.grass, 0, -0.02, 0);
for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, d = 700 + rW() * 200, r = 150 + rW() * 120; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.8, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.5; }
for (const [x, z, r, sy] of [[-60, -90, 40, 0.4], [20, -110, 50, 0.35], [80, -80, 36, 0.4], [-100, -40, 34, 0.35], [110, -20, 30, 0.35]]) { const h = put(new THREE.SphereGeometry(r, 22, 12), MM.hill, x, -r * sy * 0.5, z, world, { cast: false }); h.scale.y = sy; }

// ================= the farm (origin) =================
// the log farmhouse and its porch
{ const g = grp(-4.5, 0, -6.5); put(tbox(6, 3, 4.6, 2), MM.logs, 0, 1.5, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(3.4, 0); sh.lineTo(0, 2.0); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: 5.2, bevelEnabled: false }); roof.translate(0, 0, -2.6); put(roof, MM.roofR, 0, 3.0, 0, g);
  put(box(1.0, 2.0, 0.08), MM.door, 0.9, 1.0, 2.32, g, { cast: false }); put(box(0.9, 0.8, 0.08), MM.win, -1.6, 1.7, 2.32, g, { cast: false });
  put(tbox(0.8, 5.4, 0.8, 1.2), MM.chim, 2.6, 2.7, -1.4, g);
  put(tbox(6.4, 0.3, 2.2, 1), MM.planks, 0, 0.15, 3.4, g);                                // porch floor
  put(tbox(6.6, 0.1, 2.5, 1), MM.shingle, 0, 2.62, 3.5, g).rotation.x = 0.12;               // porch roof
  for (const x of [-3.0, 3.0]) put(cyl(0.08, 0.08, 2.4, 6), MM.post, x, 1.4, 4.4, g);
  put(tbox(0.5, 0.45, 0.5, 1), MM.planks, -2.2, 0.52, 3.1, g); }                            // a bench box on the porch
// the soap kettle: an iron pot on a tripod over a fire, a paddle, a pail of lye
const KX = -2.2, KZ = -1.2;
const flames = [];
{ const g = grp(KX, 0, KZ); const pot = put(new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), MM.iron, 0, 0.78, 0, g); pot.scale.y = 0.9;
  put(new THREE.TorusGeometry(0.4, 0.04, 6, 20), MM.iron, 0, 1.05, 0, g).rotation.x = Math.PI / 2; flat(0.74, 0.74, MM.soap, 0, 0.98, 0, g);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = put(cyl(0.035, 0.035, 1.9, 5), MM.post, Math.cos(a) * 0.48, 0.9, Math.sin(a) * 0.48, g); l.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  for (let i = 0; i < 4; i++) { const l = put(cyl(0.06, 0.06, 0.7, 5), MM.trunk, 0, 0.1, 0, g); l.rotation.set(Math.PI / 2, i * 0.8, 0); }
  for (let i = 0; i < 3; i++) { const fl = put(new THREE.ConeGeometry(0.12 - i * 0.02, 0.34, 6), MM.fire, (i - 1) * 0.12, 0.25, (i % 2) * 0.08, g, { cast: false }); flames.push(fl); }
  put(cyl(0.18, 0.15, 0.35, 10), MM.post, 0.9, 0.18, 0.3, g); }
// the signpost
const signG = grp(2.4, 0, 1.0, -0.25);
for (const x of [-0.95, 0.95]) put(cyl(0.07, 0.07, 2.7, 6), MM.post, x, 1.35, 0, signG);
put(new THREE.PlaneGeometry(2.3, 1.15), MM.sign, 0, 2.0, 0.08, signG, { cast: false });
// the red barn
{ const g = grp(10, 0, -14, -0.3); put(tbox(7, 4.6, 9, 2), MM.barn, 0, 2.3, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-3.9, 0); sh.lineTo(3.9, 0); sh.lineTo(0, 2.6); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: 9.4, bevelEnabled: false }); roof.translate(0, 0, -4.7); put(roof, MM.shingle, 0, 4.6, 0, g).rotation.y = Math.PI / 2;
  put(box(2.4, 3.2, 0.08), MM.door, 3.52, 1.6, 0, g, { cast: false }).rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) put(box(0.12, 3.2, 0.1), MM.trim, 3.56, 1.6, s * 1.2, g, { cast: false }); }
// fences, trees, the pasture
railFence(-14, 2.6, 0.8, 2.6); railFence(3.6, 2.6, 16, 2.6); railFence(-14, 2.6, -14, -40); railFence(16, 2.6, 16, -40);
for (const [x, z, h] of [[-10, -12, 8], [-12, -3, 7], [5.5, -8, 6], [-22, -20, 9], [24, -26, 8], [-30, 0, 7], [30, -4, 8], [-6, -38, 7], [14, -42, 9], [-26, -46, 8], [36, -40, 9]]) tree(x, z, h);
for (let i = 0; i < 40; i++) { const x = (rW() - 0.5) * 200, z = -50 - rW() * 120; if (Math.abs(x) < 30 && z > -60) continue; tree(x, z, 6 + rW() * 6); }

// ---------- the meat (lumps land over a 92 x 46 m patch centred at (0, -16)) ----------
const MX = 0, MZ = -16, MW = 92, MD = 46;
const lumps = [];
const lumpGeo = new THREE.DodecahedronGeometry(1, 0);
const lump = (x, z, t, s = 1) => { const g = grp(x, 0, z, rW() * 6); g.scale.setScalar(s);
  const a = put(lumpGeo, MM.meat, 0, 0.08, 0, g); a.scale.set(0.16, 0.08, 0.12); const b = put(lumpGeo, MM.fat, 0.07, 0.1, 0.02, g); b.scale.set(0.06, 0.04, 0.07);
  g.userData = { t, x, z }; g.visible = false; lumps.push(g); return g; };
// hero lumps: by the signpost (lands f 68), around Mrs Crouch (f 258..330), near the neighbors' spot (already down)
lump(1.9, 2.2, 68, 1.6); lump(3.0, 2.0, 80, 1.4); lump(2.5, 2.8, 96, 1.2);
for (const [x, z, t] of [[4.2, 3.0, 132], [1.0, 0.0, 140], [3.2, -1.5, 148], [5.0, 0.5, 156], [0.6, -3.0, 162], [2.2, -5.0, 170], [4.4, -4.0, 176]]) lump(x, z, t, 1.6);
for (const [x, z, t] of [[-3.0, -0.2, 258], [-1.4, -0.4, 268], [-3.6, -1.8, 280], [-1.6, -2.0, 292], [-2.8, 0.5, 304], [-0.8, -1.2, 316], [-4.0, -0.6, 328], [-2.0, 0.6, 340]]) lump(x, z, t, 1.4);
for (const [x, z] of [[1.0, -16.2], [2.4, -15.4], [0.2, -15.0], [3.4, -16.8], [-0.6, -16.6], [1.6, -17.6]]) lump(x, z, 300, 1.4);
for (let i = 0; i < 320; i++) { const x = MX + (rW() - 0.5) * MW, z = MZ + (rW() - 0.5) * MD; if (Math.hypot(x + 4.5, z + 6.5) < 4 || Math.hypot(x - 10, z + 14) < 6) continue; lump(x, z, 56 + rW() * 360, 1.2 + rW() * 0.8); }
const linesM = flat(MW, MD, MM.lines, MX, 0.06, MZ); linesM.userData.ndSkip = true; linesM.renderOrder = 2;

// ================= the study (x -80) =================
const SX = -80;
{ flat(10, 8, MM.floor, SX, 0.01, -0.5); put(tbox(10, 4.2, 0.3, 2), MM.wall, SX, 2.1, -3.75); for (const s of [-1, 1]) put(tbox(0.3, 4.2, 8, 2), MM.wall, SX + s * 5, 2.1, 0.2);
  { const c = put(new THREE.PlaneGeometry(10, 8), MM.desk, SX, 4.2, 0.2, world, { cast: false }); c.rotation.x = Math.PI / 2; }
  put(tbox(2.6, 2.8, 0.5, 2), MM.shelf, SX - 2.9, 1.4, -3.35); put(tbox(2.0, 2.8, 0.5, 2), MM.shelf, SX + 3.4, 1.4, -3.35);
  put(new THREE.PlaneGeometry(2.4, 1.5), MM.board, SX + 0.4, 2.3, -3.58, world, { cast: false });
  // the desk at (SX + 0.6, -1.4): top y 0.82, a microscope, a specimen jar, papers, an inkwell
  const D = grp(SX + 0.6, 0, -1.4); put(tbox(2.2, 0.08, 1.0, 1), MM.desk, 0, 0.8, 0, D); put(tbox(2.0, 0.74, 0.9, 1), MM.desk, 0, 0.38, -0.02, D);
  { const m = grp(-0.95, 0.84, -0.1, 0.4, D); put(cyl(0.14, 0.16, 0.06, 12), MM.brass, 0, 0.03, 0, m); put(tbox(0.06, 0.4, 0.08, 1), MM.brass, -0.08, 0.24, 0, m);
    const tube = put(cyl(0.05, 0.05, 0.36, 10), MM.brass, 0.0, 0.4, 0, m); tube.rotation.z = -0.35; put(tbox(0.2, 0.02, 0.16, 1), MM.iron, 0.02, 0.16, 0, m); }
  { const j = grp(0.1, 0.84, -0.1, 0, D); put(cyl(0.13, 0.13, 0.34, 16), MM.glass, 0, 0.17, 0, j); put(cyl(0.14, 0.14, 0.05, 16), MM.brass, 0, 0.36, 0, j);
    const l = put(lumpGeo, MM.meat, 0, 0.12, 0, j); l.scale.set(0.08, 0.06, 0.07); }
  for (let i = 0; i < 3; i++) { const p = flat(0.42, 0.3, MM.paper, 0.6 + i * 0.05, 0.85 + i * 0.005, 0.15 - i * 0.04, D); p.rotation.z = 0.2 - i * 0.15; }
  put(cyl(0.05, 0.06, 0.08, 10), MM.iron, 0.85, 0.88, -0.25, D);
  put(new THREE.SphereGeometry(0.22, 14, 10), MM.brass, SX - 4.2, 0.9, -2.6); put(cyl(0.04, 0.04, 0.9, 6), MM.desk, SX - 4.2, 0.45, -2.6); // a globe
  put(tbox(0.08, 1.4, 1.2, 1), toon({ color: '#cfe0ea' }), SX + 4.84, 2.1, -1.0); }                                            // window

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
// S.rain: lumps fall on their own schedule (a lump is in the air for 24 frames before its landing frame t); S.landed: all lumps down
function worldState(S, f) {
  for (const l of lumps) { const t = l.userData.t;
    if (S.landed) { l.visible = true; l.position.y = 0; continue; }
    if (!S.rain || f < t - 24) { l.visible = false; continue; }
    l.visible = true; const k = Math.min(1, (f - (t - 24)) / 24); l.position.y = (1 - k * k) * 28; l.rotation.x = k < 1 ? f * 0.3 : 0; }
  MM.lines.opacity = S.lines || 0; linesM.visible = (S.lines || 0) > 0.01;
  flames.forEach((fl, i) => { fl.scale.y = 0.8 + 0.35 * Math.abs(Math.sin(f * 0.5 + i * 2)); });
}
