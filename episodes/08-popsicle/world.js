// ================= 08 The Popsicle: the back porch (1905), the amusement park (1920s), a supermarket (today) =================
// Replaces the engine's example world (see tools/patch_engine.py). Floor level DECK = 0; the porch deck is at PORCH_Y.
// PORCH at the origin: the house's back wall at z -1.5 (door at x -1.2, window at x 1.4, a 1905 calendar by the door), deck from
// z -1.5 to 1.5, railing along z 1.45 (top rail at y 1.45) with steps at x 3; a small table at x -2.2; the yard, a picket fence and the bay.
// PARK at x 80: boardwalk, the ice-pop stall (counter facing +z), a carousel, a roller coaster, a Ferris wheel, the sea behind.
// STORE at x -80: tiled floor, shelves, a freezer chest full of ice pops (facing +z).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(66);

// ---------- textures ----------
const planks = (col = '#a87a4a', n = 8) => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(40,25,10,.4)'; g.fillRect(0, i * 256 / n, 256, 3); for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(40,25,10,${.06 + r() * .1})`; g.fillRect(r() * 256, i * 256 / n + 6 + r() * 18, 40 + r() * 80, 2); } } return c; };
const clap = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = '#c8b898'; g.fillRect(0, i * 32 + 26, 256, 6); g.fillStyle = '#f4ead4'; g.fillRect(0, i * 32, 256, 4); } return c; };
const tiles = () => { const [c, g] = cv2(256, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#e8ecf0' : '#c8d4e0'; g.fillRect(i * 64, j * 64, 64, 64); } return c; };
const stripes = (a = '#d84a5a', b = '#f6f2ea', n = 8) => { const [c, g] = cv2(256, 64); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n + 1, 64); } return c; };
const signTex = (lines, sizes, bg = '#f6ecd0', fg = '#2a2014', W = 1024, Hh = 512, font = 'serif') => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(20, 20, W - 40, Hh - 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = font === 'sans' ? `bold ${sizes[i]}px "DejaVu Sans", Arial, sans-serif` : FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length); }); return c; };
const calendar = () => { const [c, g] = cv2(512, 640); g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#b8282b'; g.fillRect(0, 0, 512, 150);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(64); g.fillText('JANUARY', 256, 75); g.fillStyle = '#2a2014'; g.font = FONT(150); g.fillText('1905', 256, 250);
  g.strokeStyle = '#8a8070'; g.lineWidth = 2; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) g.strokeRect(36 + i * 63, 350 + j * 52, 63, 52); return c; };
const boxes = () => { const [c, g] = cv2(512, 256), r = P.rng(31), cols = ['#e8642a', '#d8402a', '#8a3ad8', '#3ab8d8', '#4ac86a', '#f0c84a', '#e85a9a'];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const col = cols[Math.floor(r() * cols.length)]; g.fillStyle = col; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); g.fillStyle = '#ffffff'; g.fillRect(i * 64 + 10, j * 64 + 22, 44, 16); g.fillStyle = col; g.fillRect(i * 64 + 26, j * 64 + 8, 12, 30); g.fillStyle = '#d8b480'; g.fillRect(i * 64 + 30, j * 64 + 36, 4, 18); }
  return c; };
const shelfTex = () => { const [c, g] = cv2(512, 256), r = P.rng(41); g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 4; j++) { g.fillStyle = '#8a8a8a'; g.fillRect(0, j * 64 + 58, 512, 6); for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(${Math.floor(r() * 360)},55%,${45 + r() * 20}%)`; const h = 30 + r() * 24; g.fillRect(i * 32 + 3, j * 64 + 58 - h, 26, h); } } return c; };

// ---------- materials ----------
const MM = {
  planks: texM(planks(), 1, 1), plankD: texM(planks('#7a5a3a'), 1, 1), boardwalk: texM(planks('#b89060', 6), 4, 4), clap: texM(clap(), 3, 2), tiles: texM(tiles(), 8, 6),
  awning: toon({ map: clampTex(stripes()) , side: THREE.DoubleSide }), carousel: toon({ map: P.tex(stripes('#d84a5a', '#f0d070', 12), 1, 1), side: THREE.DoubleSide }),
  calendar: toon({ map: clampTex(calendar()) }), boxes: toon({ map: P.tex(boxes(), 2, 1) }), shelves: toon({ map: P.tex(shelfTex(), 3, 1) }),
  storeSign: toon({ map: clampTex(signTex(['FROZEN TREATS'], [150], '#1e6ac8', '#ffffff', 1024, 256, 'sans')) }),
  parkSign: toon({ map: clampTex(signTex(['NEPTUNE BEACH'], [130], '#2a4a8a', '#f6e6a8', 1024, 256)) }),
  white: toon({ color: '#f4f1e8' }), trim: toon({ color: '#ffffff' }), roof: toon({ color: '#5a4a4a' }), door: toon({ color: '#6a3a2a' }), glass: toon({ color: '#3a4a5a' }), glassN: toon({ color: '#e8c470' }),
  wood: toon({ color: '#8a5a32' }), woodD: toon({ color: '#5a3a22' }), green: toon({ color: '#4c7a36' }), leaf: toon({ color: '#5c8a3c' }), leaf2: toon({ color: '#6c9a42' }), leaf3: toon({ color: '#4c7a36' }), trunk: toon({ color: '#6a4a32' }),
  water: toon({ color: '#4a8ab8' }), sand: toon({ color: '#e8d4a0' }), red: toon({ color: '#d84a5a' }), yellow: toon({ color: '#f0c84a' }), blue: toon({ color: '#3a6ab8' }), steel: toon({ color: '#a8b0b8' }),
  frzr: toon({ color: '#f4f6f8' }), frzrIn: toon({ color: '#cfe4f4' }), floorS: toon({ color: '#d8dce0' }), wallS: toon({ color: '#eef0ee' }), lamp: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
  cloth: toon({ color: '#f6f2ea' }), hill: toon({ color: '#8aa25a' }), hill2: toon({ color: '#7a9a5a' }), rope: toon({ color: '#3a3632' }), fence: toon({ color: '#f2eee4' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const roofX = (x0, x1, zc, depth, y, h, mat = MM.slate) => { const sh = new THREE.Shape(); sh.moveTo(-depth / 2, 0); sh.lineTo(depth / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); const m = put(geo, mat, x0, y, zc); m.rotation.y = Math.PI / 2; return m; };
const tree = (x, z, h = 6, s = 1, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); g.scale.setScalar(s); put(cyl(0.18, 0.28, h * 0.6, 7), MM.trunk, 0, h * 0.3, 0, g);
  for (const [cx, cy, cz, r] of [[0, h * 0.75, 0, 1.9], [1.1, h * 0.62, 0.3, 1.3], [-1.0, h * 0.66, -0.4, 1.4], [0.2, h * 0.92, 0.5, 1.2]]) { const c = put(new THREE.SphereGeometry(r, 10, 8), [MM.leaf, MM.leaf2, MM.leaf3][Math.floor(rW() * 3)], cx, cy, cz, g); c.scale.y = 0.8; } return g; };
/** merge simple parts into one vertex-coloured geometry: parts = [geometry, colour, position, rotation(euler xyz), scale] */
const mergeParts = (parts) => { const pos = [], nor = [], col = [];
  for (const [geo, c, p, r, s] of parts) { const g = geo.toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
    const A = g.attributes.position.array, Nn = g.attributes.normal.array, cc = new THREE.Color(c); for (let i = 0; i < A.length; i++) { pos.push(A[i]); nor.push(Nn[i]); } for (let i = 0; i < A.length / 3; i++) col.push(cc.r, cc.g, cc.b); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out; };
const sandbags = (x, z, len, rows = 3, ry = 0) => { const g = grp(x, 0, z, ry); put(tbox(len, 0.3 * rows, 0.45, 1), MM.sand, 0, 0.15 * rows, 0, g); return g; };
const deadTree = (x, z, h, broken, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); const lean = (rW() - 0.5) * 0.2; g.rotation.z = lean;
  put(cyl(0.1, 0.22, h, 7), broken ? MM.trunkD : MM.trunk, 0, h / 2, 0, g);
  if (broken) { const t = put(new THREE.ConeGeometry(0.12, 0.6, 5), MM.trunkD, 0.04, h + 0.2, 0, g); t.rotation.z = 0.3; }
  else { for (let i = 0; i < 3; i++) { const b = put(cyl(0.03, 0.06, 1.4, 5), MM.trunk, 0, h * (0.55 + i * 0.13), 0, g); b.rotation.z = (i % 2 ? 1 : -1) * (0.7 + rW() * 0.4); b.rotation.y = rW() * 3; b.position.x = Math.sin(b.rotation.z) * -0.6; }
    for (let i = 0; i < 4; i++) { const c = put(new THREE.SphereGeometry(0.5 + rW() * 0.5, 8, 6), [MM.leafO, MM.leafY, MM.leafB, MM.leafG][Math.floor(rW() * 4)], (rW() - 0.5) * 1.6, h * (0.75 + rW() * 0.3), (rW() - 0.5) * 1.6, g); c.scale.y = 0.7; } }
  return g; };

// ---------- ground and distant backdrop ----------
const ground = flat(3000, 3000, M.grass, 0, -0.03, 0);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 900 + rW() * 200, r = 160 + rW() * 140; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.4; }

// ================= the back porch (origin) =================
const PORCH_Y = 0.5;
{ const g = grp(0, 0, 0);
  put(tbox(12, 6, 0.3, 2), MM.clap, 0, 3, -1.65, g);                                                       // the back wall of the house
  roofX(-6.5, 6.5, -2.6, 3.4, 6, 2.2, MM.roof);
  put(tbox(1.0, 2.1, 0.06, 1), MM.door, -1.2, PORCH_Y + 1.05, -1.48, g); put(tbox(1.16, 2.24, 0.04, 1), MM.trim, -1.2, PORCH_Y + 1.1, -1.5, g); put(new THREE.SphereGeometry(0.04, 8, 6), MM.yellow, -0.82, PORCH_Y + 1.0, -1.43, g);
  put(tbox(1.1, 1.2, 0.04, 1), MM.trim, 1.4, PORCH_Y + 1.55, -1.5, g); const win = put(tbox(0.96, 1.06, 0.04, 1), MM.glass, 1.4, PORCH_Y + 1.55, -1.48, g); win.userData.window = true;
  put(tbox(0.04, 1.06, 0.06, 1), MM.trim, 1.4, PORCH_Y + 1.55, -1.45, g); put(tbox(0.96, 0.04, 0.06, 1), MM.trim, 1.4, PORCH_Y + 1.55, -1.45, g);
  plane(0.36, 0.45, MM.calendar, -0.25, PORCH_Y + 1.55, -1.48, 0, g);
  put(tbox(8.2, PORCH_Y, 3.1, 1), MM.planks, 0, PORCH_Y / 2, 0, g);                                         // deck
  for (let x = -4; x <= 4; x += 1) if (x < 2.4 || x > 3.6) put(tbox(0.08, 1.0, 0.08, 1), MM.trim, x, PORCH_Y + 0.5, 1.45, g);
  for (const [a, b] of [[-4.04, 2.5], [3.5, 4.04]]) { put(tbox(b - a, 0.07, 0.1, 1), MM.trim, (a + b) / 2, PORCH_Y + 0.95, 1.45, g); put(tbox(b - a, 0.05, 0.06, 1), MM.trim, (a + b) / 2, PORCH_Y + 0.25, 1.45, g);
    for (let x = a + 0.12; x < b - 0.05; x += 0.16) put(tbox(0.035, 0.7, 0.035, 1), MM.trim, x, PORCH_Y + 0.6, 1.45, g, { cast: false }); }
  for (let i = 0; i < 3; i++) put(tbox(1.0, 0.17, 0.3, 1), MM.plankD, 3.0, PORCH_Y - 0.085 - i * 0.17, 1.65 + i * 0.3, g);
  for (const x of [-4, 4]) put(tbox(0.14, 2.6, 0.14, 1), MM.trim, x, PORCH_Y + 1.3, 1.45, g);
  put(tbox(8.6, 0.12, 3.4, 1), MM.roof, 0, PORCH_Y + 2.66, 0, g);
  // the little table by the wall
  put(tbox(0.8, 0.05, 0.6, 1), MM.wood, -2.2, PORCH_Y + 0.72, -0.6, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(tbox(0.04, 0.7, 0.04, 1), MM.woodD, -2.2 + sx * 0.34, PORCH_Y + 0.35, -0.6 + sz * 0.24, g);
  // the yard: a picket fence, a clothesline, an apple tree; the bay and the hills beyond
  for (let x = -10; x <= 10; x += 0.25) put(tbox(0.08, 0.9, 0.03, 1), MM.fence, x, 0.45, 8, g, { cast: false }); put(tbox(20.4, 0.06, 0.04, 1), MM.fence, 0, 0.7, 7.98, g);
  for (const x of [-5.5, -1.5]) put(cyl(0.04, 0.04, 2.2, 6), MM.woodD, x, 1.1, 5, g); { const s = put(cyl(0.006, 0.006, 4, 3), MM.rope, -3.5, 2.05, 5, g, { cast: false }); s.rotation.z = Math.PI / 2; }
  for (const [x, c] of [[-4.6, MM.cloth], [-3.9, MM.red], [-2.6, MM.blue]]) put(new THREE.PlaneGeometry(0.5, 0.6), c, x, 1.75, 5, g, { cast: false }).material.side = THREE.DoubleSide;
  tree(6.5, 4.5, 5.5, 1.0, g); tree(-7.5, -4, 7, 1.1, g); tree(8, -5, 6.5, 1.0, g);
}
{ const bay = flat(400, 120, MM.water, 0, -0.02, 70); for (const [x, z, r] of [[-60, 120, 40], [20, 140, 50], [90, 115, 35]]) { const m = put(new THREE.SphereGeometry(r, 16, 10), MM.hill, x, -r * 0.6, z); m.scale.y = 0.5; } }

// ================= the amusement park (x 80) =================
const PARK = 80, wheelG = new THREE.Group();
{ const g = grp(PARK, 0, 0); flat(30, 16, MM.boardwalk, PARK, 0.0, -2);
  flat(200, 60, MM.sand, PARK, -0.015, -30); flat(400, 200, MM.water, PARK, -0.01, -140);
  // the stall: counter, posts, striped awning
  put(tbox(2.4, 1.0, 0.7, 1), MM.planks, 0, 0.5, -0.9, g); put(tbox(2.5, 0.06, 0.8, 1), MM.white, 0, 1.03, -0.9, g);
  put(tbox(2.4, 0.5, 0.06, 1), MM.red, 0, 0.75, -0.53, g);
  for (const x of [-1.2, 1.2]) put(tbox(0.08, 2.6, 0.08, 1), MM.white, x, 1.3, -0.6, g); for (const x of [-1.2, 1.2]) put(tbox(0.08, 2.6, 0.08, 1), MM.white, x, 1.3, -1.6, g);
  put(tbox(2.5, 2.2, 0.06, 1), MM.clap, 0, 1.3, -1.62, g);
  { const a = put(new THREE.PlaneGeometry(2.7, 1.1), MM.awning, 0, 2.75, -1.05, g, { cast: true }); a.rotation.x = -1.1; }
  for (let i = 0; i < 9; i++) { const f = put(new THREE.ConeGeometry(0.12, 0.25, 3), [MM.red, MM.yellow, MM.blue][i % 3], -1.2 + i * 0.3, 2.42, -0.48, g); f.rotation.x = Math.PI; f.userData.flag = true; }
  // an ice box behind the counter
  put(tbox(0.7, 0.8, 0.5, 1), MM.frzr, 0.6, 0.4, -1.3, g);
  // the carousel
  { const c = grp(-6, 0, -6, 0, g); put(cyl(3, 3, 0.3, 24), MM.white, 0, 0.15, 0, c); put(new THREE.ConeGeometry(3.4, 1.4, 24, 1, true), MM.carousel, 0, 3.7, 0, c);
    put(cyl(0.3, 0.3, 3.2, 10), MM.yellow, 0, 1.8, 0, c); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; put(cyl(0.035, 0.035, 2.8, 6), MM.yellow, Math.cos(a) * 2.5, 1.7, Math.sin(a) * 2.5, c); put(tbox(0.25, 0.4, 0.6, 1), [MM.white, MM.red, MM.blue][i % 3], Math.cos(a) * 2.5, 1.1, Math.sin(a) * 2.5, c).rotation.y = -a; } }
  // the roller coaster: a wooden lattice under an up-and-down track
  { const pts = []; for (let i = 0; i <= 40; i++) { const x = -14 + i * 0.7, y = 3 + 2.5 * Math.sin(i * 0.35) + (i > 20 ? 1.5 : 0); pts.push([x, y]); }
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), m = put(tbox(len, 0.12, 0.9, 1), MM.woodD, (x0 + x1) / 2, (y0 + y1) / 2, -12, g); m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      if (i % 2 === 0) { put(tbox(0.1, y0, 0.1, 1), MM.white, x0, y0 / 2, -11.6, g); put(tbox(0.1, y0, 0.1, 1), MM.white, x0, y0 / 2, -12.4, g); if (y0 > 1.5) { const d = put(tbox(0.06, Math.hypot(0.7, y0), 0.06, 1), MM.white, x0 + 0.35, y0 / 2, -11.6, g); d.rotation.z = Math.atan2(0.7, y0); } } } }
  // the Ferris wheel
  wheelG.position.set(PARK + 9, 6.5, -10); world.add(wheelG); put(new THREE.TorusGeometry(5.5, 0.12, 6, 40), MM.white, 0, 0, 0, wheelG);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, s = put(tbox(0.08, 11, 0.08, 1), MM.white, 0, 0, 0, wheelG, { cast: false }); s.rotation.z = a; put(tbox(0.6, 0.5, 0.5, 1), [MM.red, MM.yellow, MM.blue][i % 3], Math.cos(a) * 5.5, Math.sin(a) * 5.5 - 0.35, 0, wheelG); }
  for (const s of [-1, 1]) { const l = put(tbox(0.2, 7.5, 0.2, 1), MM.white, 9 + s * 1.6, 3.2, -10, g); l.rotation.z = s * 0.24; }
  // the park sign over the boardwalk
  { for (const x of [-4.5, -1.5]) put(cyl(0.08, 0.08, 3.6, 8), MM.white, x + 8.5, 1.8, -4, g); plane(3.2, 0.8, MM.parkSign, 7, 3.3, -3.97, 0, g); }
  for (let i = 0; i < 6; i++) put(cyl(0.05, 0.05, 3, 6), MM.white, -10 + i * 4, 1.5, 3, g);
}

// ================= the supermarket (x -80) =================
const STORE = -80;
{ const g = grp(STORE, 0, 0); flat(16, 14, MM.tiles, STORE, 0.0, 0);
  put(tbox(16, 4.5, 0.3, 2), MM.wallS, 0, 2.25, -4, g); for (const s of [-1, 1]) put(tbox(0.3, 4.5, 14, 2), MM.wallS, s * 8, 2.25, 2.5, g);
  for (const x of [-5, 5]) { put(tbox(4.5, 2.2, 0.8, 1), MM.steel, x, 1.1, -3.4, g); plane(4.4, 2.0, MM.shelves, x, 1.1, -2.99, 0, g); }
  plane(3.2, 0.8, MM.storeSign, 0, 3.4, -3.84, 0, g);
  // the freezer chest
  put(tbox(4.2, 0.9, 1.3, 1), MM.frzr, 0, 0.45, -1.6, g); put(tbox(4.0, 0.06, 1.1, 1), MM.frzrIn, 0, 0.88, -1.6, g);
  for (const [z, ry] of [[-2.0, 0], [-1.2, 0]]) { const b = put(new THREE.PlaneGeometry(3.9, 0.5), MM.boxes, 0, 0.93, z, g, { cast: false }); b.rotation.x = -Math.PI / 2 + 0.25; }
  for (const x of [-2.1, 2.1]) put(tbox(0.06, 0.12, 1.32, 1), MM.steel, x, 0.95, -1.6, g); put(tbox(4.26, 0.08, 0.06, 1), MM.steel, 0, 0.95, -0.94, g); put(tbox(4.26, 0.08, 0.06, 1), MM.steel, 0, 0.95, -2.26, g);
  for (let i = 0; i < 4; i++) put(tbox(0.25, 0.04, 2.2, 1), MM.lamp, -4.5 + i * 3, 4.3, 0, g, { cast: false });
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  wheelG.rotation.z = -f * 0.004;
  world.traverse((o) => { if (o.userData.flag) o.rotation.y = 0.4 * Math.sin(f * 0.2 + o.position.x * 3); if (o.userData.window) o.material = S.night ? MM.glassN : MM.glass; });
}
