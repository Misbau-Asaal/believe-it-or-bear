// ================= 09 The Man Who Sold the Eiffel Tower: Paris, 1925 =================
// Replaces the engine's example world (see tools/patch_engine.py). Floor level DECK = 0.
// TOWER: the Eiffel Tower (built as a real iron lattice, scaled to 90 m) centred at (0, 0, -140), the Champ de Mars path running
//   from the origin to its feet, rows of trees, Paris blocks on both sides. The hook and the last shot are played near the origin.
// GIRDER at x 200: a close-up piece of rusty lattice with a painter's plank hanging in front of it (z -19.3, plank top y 2.45).
// CAFE at x -40: a cafe front (wall z -3), striped awning, a standing table at (-39.4, -0.4) with its top at y 1.07.
// HOTEL at x 80: the grand hotel's facade (wall z -8, door at x 80), colonnade, steps, a cobbled street, an old car.
// SALON at x 120: the hotel's meeting room: back wall z -5.5, a long table (x 119.3..120.7, z -3.2..1.2, top y 0.78), chandelier, easel.
// POLICE at x -80: the police station front (wall z -6, door at x -80), a blue lamp.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(99);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
/** a Paris block: cream stone, tall windows, iron balconies (floors x bays) */
const haussmann = (floors = 5, bays = 6, shop = '#5a3a32') => { const [c, g] = cv2(512, 512), fh = 512 / (floors + 0.6), bw = 512 / bays;
  g.fillStyle = '#e6d8bc'; g.fillRect(0, 0, 512, 512); g.fillStyle = shop; g.fillRect(0, 512 - fh * 1.1, 512, fh * 1.1);
  for (let f = 0; f < floors; f++) { const y = 512 - fh * (f + 2.05);
    g.fillStyle = 'rgba(120,100,70,.35)'; g.fillRect(0, y + fh * 0.9, 512, 4);
    for (let b = 0; b < bays; b++) { const x = b * bw + bw * 0.28; g.fillStyle = '#c8b898'; g.fillRect(x - 4, y + fh * 0.12 - 4, bw * 0.44 + 8, fh * 0.66 + 8); g.fillStyle = '#39404e'; g.fillRect(x, y + fh * 0.12, bw * 0.44, fh * 0.66);
      g.fillStyle = '#e6d8bc'; g.fillRect(x + bw * 0.21, y + fh * 0.12, 3, fh * 0.66); }
    if (f === 0 || f === 3) { g.fillStyle = '#1e1c22'; g.fillRect(0, y + fh * 0.72, 512, 3); for (let x = 0; x < 512; x += 9) g.fillRect(x, y + fh * 0.72, 2, fh * 0.1); } }
  for (let b = 0; b < bays; b++) { g.fillStyle = '#2a2a30'; g.fillRect(b * bw + bw * 0.2, 512 - fh * 0.95, bw * 0.6, fh * 0.95); g.fillStyle = '#8aa0b0'; g.fillRect(b * bw + bw * 0.25, 512 - fh * 0.9, bw * 0.5, fh * 0.6); }
  return c; };
const cobbles = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#6a6660'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) { const x = i * 22 + (j % 2) * 11 - 6, y = j * 16; g.fillStyle = `hsl(30,6%,${46 + r() * 16}%)`; g.beginPath(); g.ellipse(x + 11, y + 8, 9.5, 6.5, 0, 0, 7); g.fill(); } return c; };
const gravel = () => { const [c, g] = cv2(256, 256), r = P.rng(13); g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,100,70,${r() * 0.25})`; g.fillRect(r() * 256, r() * 256, 2, 2); } return c; };
const parquet = () => { const [c, g] = cv2(256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#a8683a' : '#8a5230'; g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = 'rgba(40,20,10,.35)'; if ((i + j) % 2) for (let k = 1; k < 4; k++) g.fillRect(i * 32 + k * 8, j * 32, 1, 32); else for (let k = 1; k < 4; k++) g.fillRect(i * 32, j * 32 + k * 8, 32, 1); } return c; };
const panels = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#d8c8a8'; g.fillRect(0, 196, 512, 60);
  g.strokeStyle = '#c8a24a'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.strokeRect(i * 128 + 18, 22, 92, 150); g.strokeRect(i * 128 + 18, 206, 92, 36); } g.fillStyle = '#c8a24a'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 190, 512, 6); return c; };
const crillon = () => { const [c, g] = cv2(1024, 512); g.fillStyle = '#e8dec8'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(140,120,90,.45)'; for (let y = 330; y < 512; y += 22) g.fillRect(0, y, 1024, 3);              // rusticated ground floor
  for (let i = 0; i < 9; i++) { const x = 40 + i * 112; g.fillStyle = '#2e2c34'; g.fillRect(x, 380, 64, 132); g.beginPath(); g.arc(x + 32, 380, 32, Math.PI, 0); g.fill();
    g.fillStyle = '#d8b870'; g.fillRect(x + 6, 390, 52, 4); }
  for (let i = 0; i < 9; i++) { const x = 46 + i * 112; for (const y of [120, 230]) { g.fillStyle = '#c8b898'; g.fillRect(x - 6, y - 8, 64, 92); g.fillStyle = '#39404e'; g.fillRect(x, y, 52, 78); g.fillStyle = '#e8dec8'; g.fillRect(x + 25, y, 3, 78); }
    g.fillStyle = '#c8b898'; g.beginPath(); g.moveTo(x - 10, 110); g.lineTo(x + 26, 92); g.lineTo(x + 62, 110); g.fill(); }
  g.fillStyle = '#d0c4aa'; g.fillRect(0, 312, 1024, 14); g.fillRect(0, 40, 1024, 20); return c; };
const cafeFront = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#5a2228'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#e8c86a'; g.font = FONT(64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ  DE  LA  PAIX', 256, 36);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#c8a24a'; g.fillRect(i * 128 + 12, 72, 104, 176); g.fillStyle = '#8ab0c4'; g.fillRect(i * 128 + 18, 78, 92, 164); g.fillStyle = '#c8a24a'; g.fillRect(i * 128 + 62, 78, 4, 164); g.fillRect(i * 128 + 18, 150, 92, 4); } return c; };
const rustTex = () => { const [c, g] = cv2(256, 256), r = P.rng(21); g.fillStyle = '#7a4e32'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${190 + r() * 40},${90 + r() * 40},40,${0.35 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 26, 6 + r() * 18, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#4a2e1e'; for (const y of [14, 242]) for (let x = 8; x < 256; x += 16) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.fillRect(0, 0, 256, 4); g.fillRect(0, 252, 256, 4); return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 256, border = true) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  if (border) { g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, Hh - 28); } g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const stripes = (a = '#b8282b', b = '#f6f2ea', n = 10) => { const [c, g] = cv2(256, 64); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n + 1, 64); } return c; };
const policeWall = () => { const [c, g] = cv2(512, 512); g.fillStyle = '#d8ccb4'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(120,100,80,.35)'; for (let y = 0; y < 512; y += 32) { g.fillRect(0, y, 512, 3); for (let x = (y / 32) % 2 * 32; x < 512; x += 64) g.fillRect(x, y, 3, 32); } return c; };

// ---------- materials ----------
const MM = {
  hauss: texM(haussmann(), 1, 1), hauss2: texM(haussmann(5, 5, '#2e3a4a'), 1, 1), cobbles: texM(cobbles(), 12, 12), gravel: texM(gravel(), 3, 40),
  parquet: texM(parquet(), 4, 4), panels: texM(panels(), 2, 1), crillon: toon({ map: clampTex(crillon()) }), cafe: toon({ map: clampTex(cafeFront()) }), rust: texM(rustTex(), 1, 4),
  awning: toon({ map: clampTex(stripes()), side: THREE.DoubleSide }), policeWall: texM(policeWall(), 3, 2),
  hotelSign: toon({ map: clampTex(signTex(['HÔTEL DE CRILLON'], [88], '#1e2a3a', '#e8c86a')) }),
  policeSign: toon({ map: clampTex(signTex(['COMMISSARIAT DE POLICE'], [96], '#1e2a5a', '#f4f2ec')) }),
  stone: toon({ color: '#e8dec8' }), stoneD: toon({ color: '#cfc2a6' }), slate: toon({ color: '#6a7688' }), iron: toon({ color: '#2a2a30' }), gold: toon({ color: '#d8b050' }),
  cloth: toon({ color: '#f8f6f0' }), drape: toon({ color: '#9a2a32' }), wood: toon({ color: '#6a3a22' }), woodL: toon({ color: '#a8703a' }), door: toon({ color: '#3a2420' }), doorB: toon({ color: '#2a3a6a' }),
  glass: toon({ color: '#3a4a5a' }), lamp: new THREE.MeshBasicMaterial({ color: '#fff2c8' }), lampB: new THREE.MeshBasicMaterial({ color: '#6aa8ff' }), ceiling: toon({ color: '#f4ecd8' }),
  leaf: toon({ color: '#5c8a3c' }), leaf2: toon({ color: '#6c9a42' }), leaf3: toon({ color: '#4c7a36' }), trunk: toon({ color: '#6a4a32' }), board: toon({ color: '#f4efe0' }),
  car: toon({ color: '#1e2228' }), tyre: toon({ color: '#1a1a1a' }), chrome: toon({ color: '#c8ccd0' }), rope: toon({ color: '#8a7a5a' }), plank: toon({ color: '#b08050' }), bucket: toon({ color: '#9aa0a8' }),
  tower: toon({ vertexColors: true }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const tree = (x, z, h = 7, s = 1, parent = world) => { const g = grp(x, 0, z, rW() * 6, parent); g.scale.setScalar(s); put(cyl(0.18, 0.28, h * 0.6, 7), MM.trunk, 0, h * 0.3, 0, g);
  for (const [cx, cy, cz, r] of [[0, h * 0.75, 0, 1.9], [1.1, h * 0.62, 0.3, 1.3], [-1.0, h * 0.66, -0.4, 1.4], [0.2, h * 0.92, 0.5, 1.2]]) { const c = put(new THREE.SphereGeometry(r, 10, 8), [MM.leaf, MM.leaf2, MM.leaf3][Math.floor(rW() * 3)], cx, cy, cz, g); c.scale.y = 0.8; } return g; };
/** a Paris block with a slate mansard roof; the facade faces +z after ry */
const roofGeo = new THREE.CylinderGeometry(0.3, 1, 1, 4, 1); roofGeo.rotateY(Math.PI / 4);
const block = (x, z, w, h, d, ry = 0, mat = MM.hauss, parent = world) => { const g = grp(x, 0, z, ry, parent); put(tbox(w, h, d, 1), MM.stone, 0, h / 2, 0, g); plane(w, h, mat, 0, h / 2, d / 2 + 0.02, 0, g);
  const roof = put(roofGeo, MM.slate, 0, h + 2, 0, g); roof.scale.set(w * 0.707, 4, d * 0.707); return g; };
const lampPost = (x, z, parent = world) => { put(cyl(0.06, 0.1, 3.6, 8), MM.iron, x, 1.8, z, parent); put(new THREE.SphereGeometry(0.2, 10, 8), MM.lamp, x, 3.75, z, parent, { cast: false }); put(cyl(0.2, 0.05, 0.2, 8), MM.iron, x, 3.95, z, parent); };

// ---------- ground and distant backdrop ----------
flat(3000, 3000, M.grass, 0, -0.03, 0);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 900 + rW() * 200, r = 160 + rW() * 140; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.4; }

// ================= the Eiffel Tower (iron lattice, vertex-coloured, one mesh) =================
const TZ = -140;
{ const parts = [], cols = ['#8c5a36', '#80522f', '#94603a', '#a8633a', '#7a4a2c'];
  const col = () => cols[Math.floor(rW() * cols.length)];
  const Yax = new THREE.Vector3(0, 1, 0);
  const beam = (a, b, t, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(Yax, d.normalize());
    parts.push([new THREE.BoxGeometry(t, len, t), c || col(), A.clone().add(B).multiplyScalar(0.5), q]); };
  // outer half-width of the whole tower and the width of one leg, by height
  const HW = [[0, 17.4], [6, 14.2], [12, 11.8], [16, 10.5], [24, 7.8], [32, 5.8], [44, 4.3], [55, 3.3], [66, 2.6], [77, 2.0]];
  const lerpT = (tab, y) => { for (let i = 0; i < tab.length - 1; i++) if (y <= tab[i + 1][0]) { const [y0, v0] = tab[i], [y1, v1] = tab[i + 1]; return v0 + (v1 - v0) * (y - y0) / (y1 - y0); } return tab[tab.length - 1][1]; };
  const LW = [[0, 6.4], [16, 4.2], [32, 3.0]];
  // the four legs up to the second platform: four corner posts, X braces on each face, rings
  const levels = [0, 4, 8, 12, 16, 20, 24, 28, 32];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const sq = (y) => { const hw = lerpT(HW, y), lw = lerpT(LW, y), c = hw - lw / 2; return [[sx * c, y, sz * c], lw / 2]; };
    for (let i = 0; i < levels.length - 1; i++) { const [c0, h0] = sq(levels[i]), [c1, h1] = sq(levels[i + 1]);
      const cor = (c, h) => [[c[0] - h, c[1], c[2] - h], [c[0] + h, c[1], c[2] - h], [c[0] + h, c[1], c[2] + h], [c[0] - h, c[1], c[2] + h]];
      const A = cor(c0, h0), B = cor(c1, h1);
      for (let k = 0; k < 4; k++) { beam(A[k], B[k], 0.55); const k2 = (k + 1) % 4; beam(A[k], B[k2], 0.22); beam(A[k2], B[k], 0.22); beam(B[k], B[k2], 0.25); } } }
  // the shaft above the second platform
  const up = [32, 37, 42, 47, 52, 57, 62, 67, 72, 77];
  const sqU = (y) => { const h = lerpT(HW, y) * 0.92; return [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]]; };
  for (let i = 0; i < up.length - 1; i++) { const A = sqU(up[i]), B = sqU(up[i + 1]); for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; beam(A[k], B[k], 0.45); beam(A[k], B[k2], 0.18); beam(A[k2], B[k], 0.18); beam(B[k], B[k2], 0.2); } }
  // the arches under the first platform
  for (let s = 0; s < 4; s++) { const g = new THREE.TorusGeometry(7.6, 0.45, 5, 18, Math.PI), off = lerpT(HW, 9) - 2.4, ry = s * Math.PI / 2;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), p = new THREE.Vector3(0, 8.3, off).applyQuaternion(q); parts.push([g, '#80522f', p, q]); }
  // platforms
  const plat = (y, hw, t, c) => parts.push([new THREE.BoxGeometry(hw * 2, t, hw * 2), c, new THREE.Vector3(0, y, 0), new THREE.Quaternion()]);
  plat(16, 10.9, 1.8, '#7a4a2c'); plat(17.2, 11.3, 0.5, '#94603a'); plat(32, 6.3, 1.4, '#7a4a2c'); plat(33, 6.6, 0.4, '#94603a'); plat(77, 2.6, 1.0, '#7a4a2c');
  parts.push([new THREE.CylinderGeometry(1.2, 1.6, 3, 8), '#8c5a36', new THREE.Vector3(0, 79, 0), new THREE.Quaternion()]);
  parts.push([new THREE.CylinderGeometry(0.15, 0.4, 10, 6), '#5a3a24', new THREE.Vector3(0, 85, 0), new THREE.Quaternion()]);
  // merge into one vertex-coloured mesh
  const pos = [], nor = [], cc = [];
  for (const [geo, c, p, q] of parts) { const g = geo.toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1))); const A = g.attributes.position.array, Nn = g.attributes.normal.array, k = new THREE.Color(c);
    for (let i = 0; i < A.length; i++) { pos.push(A[i]); nor.push(Nn[i]); } for (let i = 0; i < A.length / 3; i++) cc.push(k.r, k.g, k.b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  put(geo, MM.tower, 0, 0, TZ);
}
// the Champ de Mars: a gravel avenue from the origin to the tower, rows of trees, lamps, Paris on both sides
{ flat(10, 150, MM.gravel, 0, -0.01, -60); flat(60, 60, MM.gravel, 0, -0.012, TZ);
  for (let z = -12; z > -112; z -= 9) for (const x of [-9, 9]) tree(x + (rW() - 0.5), z, 6 + rW() * 1.5, 1);
  for (let z = 4; z > -110; z -= 18) for (const x of [-5.6, 5.6]) lampPost(x, z);
  for (let z = 30; z > -240; z -= 26) { block(-38, z, 22, 18, 20, Math.PI / 2, z % 52 ? MM.hauss : MM.hauss2); block(38, z, 22, 18, 20, -Math.PI / 2, z % 52 ? MM.hauss2 : MM.hauss); }
  for (let x = -120; x <= 120; x += 26) block(x, -260, 22, 20, 20, 0);
  for (let x = -120; x <= 120; x += 26) block(x, 70, 22, 18, 20, Math.PI);
}

// ================= the rusty girder close-up (x 200) =================
const GX = 200;
{ const g = grp(GX, 0, -20);
  for (const x of [-3.2, 3.2]) put(tbox(1.2, 14, 1.2, 1.2), MM.rust, x, 7, 0, g);
  put(tbox(7.6, 1.0, 1.0, 1.2), MM.rust, 0, 6.2, 0, g); put(tbox(7.6, 1.0, 1.0, 1.2), MM.rust, 0, 0.6, 0, g);
  for (const s of [-1, 1]) { const b = put(tbox(0.6, 7.4, 0.5, 1.2), MM.rust, 0, 3.4, -0.1, g); b.rotation.z = s * 0.78; }
  put(tbox(7.6, 1.0, 1.0, 1.2), MM.rust, 0, 11.8, 0, g); for (const s of [-1, 1]) { const b = put(tbox(0.6, 7.4, 0.5, 1.2), MM.rust, 0, 9.0, -0.1, g); b.rotation.z = s * 0.78; }
  // the painter's plank, hung on ropes from the beam
  put(tbox(4.6, 0.08, 0.5, 1), MM.plank, 0, 2.41, 0.75, g); for (const x of [-2.1, 2.1]) for (const z of [0.55, 0.95]) put(cyl(0.015, 0.015, 3.8, 4), MM.rope, x, 4.3, z, g, { cast: false });
  put(cyl(0.16, 0.13, 0.3, 10), MM.bucket, 1.3, 2.6, 0.75, g);
  // more lattice behind, fading into the sky
  for (let i = 0; i < 4; i++) put(tbox(1.0, 30, 1.0, 1.2), MM.rust, -9 + i * 6, 15, -14, g);
}

// ================= the cafe (x -40) =================
const CX = -40;
{ const g = grp(CX, 0, 0); flat(30, 26, MM.cobbles, CX, 0.0, 6);
  put(tbox(16, 18, 1, 1), MM.stone, 0, 9, -3.5, g); plane(16, 13.5, MM.hauss, 0, 11.25, -2.98, 0, g); plane(10, 4.5, MM.cafe, 0, 2.25, -2.98, 0, g);
  for (const x of [-8, 8]) put(tbox(6, 18, 1, 1), MM.stone, x * 1.1, 9, -3.5, g);
  { const a = put(new THREE.PlaneGeometry(10.4, 2.4), MM.awning, 0, 3.9, -2.0, g, { cast: true }); a.rotation.x = -1.05; }
  // the standing table where Lustig reads, and two more with chairs
  const table = (x, z, h = 1.05) => { put(cyl(0.38, 0.38, 0.04, 20), MM.stone, x, h, z, g); put(cyl(0.03, 0.03, h, 6), MM.iron, x, h / 2, z, g); put(cyl(0.22, 0.25, 0.04, 12), MM.iron, x, 0.02, z, g); };
  table(0.6, -0.4); table(-2.8, -1.2, 0.74); table(3.4, -1.0, 0.74);
  for (const [x, z] of [[-3.5, -1.0], [-2.1, -1.4], [2.7, -0.8], [4.1, -1.2]]) { put(tbox(0.42, 0.05, 0.42, 1), MM.woodL, x, 0.46, z, g); put(tbox(0.42, 0.5, 0.05, 1), MM.woodL, x, 0.72, z - 0.2, g); for (const sx of [-1, 1]) put(cyl(0.02, 0.02, 0.46, 5), MM.iron, x + sx * 0.18, 0.23, z, g); }
  lampPost(4.5, 2, g); lampPost(-6, 2, g); tree(-9, 4, 7, 1, g); tree(9.5, 5, 7.5, 1, g);
  block(0, 26, 30, 18, 12, Math.PI, MM.hauss, g);
}

// ================= the grand hotel, outside (x 80) =================
const HX = 80;
{ const g = grp(HX, 0, 0); flat(60, 40, MM.cobbles, HX, 0.0, 6);
  put(tbox(36, 16, 2, 1), MM.stone, 0, 8, -9, g); plane(34, 17, MM.crillon, 0, 8.5, -7.98, 0, g);
  put(tbox(34, 0.5, 1.4, 1), MM.stoneD, 0, 5.3, -7.4, g); put(tbox(34, 0.8, 1.4, 1), MM.stoneD, 0, 12.9, -7.4, g);
  for (let i = 0; i < 12; i++) { const x = -15.4 + i * 2.8; put(cyl(0.38, 0.42, 6.8, 14), MM.stone, x, 8.95, -7.2, g); put(tbox(1.0, 0.3, 1.0, 1), MM.stoneD, x, 12.4, -7.2, g); put(tbox(1.0, 0.3, 1.0, 1), MM.stoneD, x, 5.7, -7.2, g); }
  for (let x = -16.8; x <= 16.8; x += 0.5) put(cyl(0.1, 0.12, 0.8, 6), MM.stone, x, 13.7, -7.2, g, { cast: false }); put(tbox(34, 0.2, 1.0, 1), MM.stoneD, 0, 14.2, -7.2, g);
  put(tbox(34, 3, 12, 1), MM.slate, 0, 16.5, -12, g);
  plane(4.6, 1.15, MM.hotelSign, 0, 4.35, -7.92, 0, g);
  put(tbox(2.2, 3.0, 0.1, 1), MM.door, 0, 1.5, -7.92, g); put(tbox(0.06, 3.0, 0.12, 1), MM.gold, 0, 1.5, -7.88, g);
  for (let i = 0; i < 3; i++) put(tbox(5 - i * 0.6, 0.16, 0.5, 1), MM.stoneD, 0, 0.08 + i * 0.16, -7.0 - i * 0.4 + 0.8, g);
  for (const x of [-2.4, 2.4]) { put(tbox(0.6, 1.0, 0.6, 1), MM.stoneD, x, 0.5, -6.6, g); put(new THREE.SphereGeometry(0.45, 10, 8), MM.leaf3, x, 1.35, -6.6, g); }
  lampPost(-6, -5.6, g); lampPost(6, -5.6, g); lampPost(-12, 3, g); lampPost(12, 3, g);
  // a 1920s motorcar by the kerb
  { const c = grp(9, 0, -3.6, 0, g); put(tbox(3.4, 0.7, 1.5, 1), MM.car, 0, 0.75, 0, c); put(tbox(1.6, 0.75, 1.4, 1), MM.car, -0.5, 1.45, 0, c); put(tbox(0.06, 0.6, 1.3, 1), MM.glass, 0.32, 1.45, 0, c);
    put(tbox(0.5, 0.6, 1.0, 1), MM.chrome, 1.75, 0.8, 0, c);
    for (const [x, z] of [[-1.1, 0.75], [1.1, 0.75], [-1.1, -0.75], [1.1, -0.75]]) { const w = put(cyl(0.38, 0.38, 0.22, 16), MM.tyre, x, 0.38, z, c); w.rotation.x = Math.PI / 2; }
    for (const s of [-1, 1]) { const f = put(tbox(1.2, 0.08, 0.3, 1), MM.car, 0, 0.55, s * 0.82, c); } }
  block(-28, 0, 20, 16, 20, Math.PI / 2, MM.hauss, g); block(28, 0, 20, 16, 20, -Math.PI / 2, MM.hauss2, g); block(0, 30, 50, 16, 12, Math.PI, MM.hauss, g);
}

// ================= the hotel salon, inside (x 120) =================
const SX = 120;
const chand = grp(SX, 3.7, -1.2);
{ const g = grp(SX, 0, 0); flat(12, 12, MM.parquet, SX, 0.01, -0.5);
  put(tbox(12, 4.8, 0.3, 2), MM.panels, 0, 2.4, -5.6, g); for (const s of [-1, 1]) put(tbox(0.3, 4.8, 12, 2), MM.panels, s * 6, 2.4, -0.5, g);
  { const c = put(new THREE.PlaneGeometry(12, 12), MM.ceiling, 0, 4.8, -0.5, g, { cast: false }); c.rotation.x = Math.PI / 2; }
  put(tbox(12, 0.25, 0.4, 1), MM.gold, 0, 4.7, -5.4, g);
  // tall windows with red drapes on the left wall, a mirror on the back wall
  for (const z of [-3.6, -0.6, 2.4]) { put(tbox(0.06, 2.8, 1.3, 1), MM.glass, -5.84, 2.0, z, g); for (const s of [-1, 1]) put(tbox(0.12, 3.4, 0.45, 1), MM.drape, -5.75, 2.1, z + s * 0.85, g); }
  put(tbox(1.8, 2.4, 0.06, 1), MM.gold, -2.6, 2.3, -5.42, g); put(tbox(1.6, 2.2, 0.06, 1), MM.glass, -2.6, 2.3, -5.39, g);
  put(tbox(1.8, 2.4, 0.06, 1), MM.gold, 2.6, 2.3, -5.42, g); put(tbox(1.6, 2.2, 0.06, 1), MM.glass, 2.6, 2.3, -5.39, g);
  // the long table, chairs
  put(tbox(1.5, 0.08, 4.6, 1), MM.cloth, 0, 0.78, -1.0, g); put(tbox(1.56, 0.4, 4.66, 1), MM.cloth, 0, 0.56, -1.0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(tbox(0.08, 0.4, 0.08, 1), MM.wood, sx * 0.65, 0.18, -1 + sz * 2.2, g);
  for (const sx of [-1, 1]) for (const z of [-2.4, -1.2, 0, 1.0]) { put(tbox(0.45, 0.06, 0.45, 1), MM.drape, sx * 1.05, 0.47, z, g); put(tbox(0.06, 0.6, 0.45, 1), MM.wood, sx * 1.3, 0.8, z, g); }
  for (const z of [-2.6, -1.4, -0.2, 0.9]) { put(cyl(0.05, 0.04, 0.16, 8), MM.glass, 0.4, 0.9, z, g); put(cyl(0.12, 0.12, 0.01, 12), MM.stone, -0.35, 0.83, z, g); }
  // the easel by the head of the table
  { const e = grp(1.25, 0, -4.25, -0.25, g); for (const s of [-1, 1]) { const l = put(tbox(0.05, 2.0, 0.05, 1), MM.wood, s * 0.35, 1.0, 0, e); l.rotation.z = s * -0.12; } const b = put(tbox(0.05, 2.0, 0.05, 1), MM.wood, 0, 0.95, -0.3, e); b.rotation.x = 0.3; put(tbox(0.9, 0.06, 0.12, 1), MM.wood, 0, 0.62, 0.04, e); }
  // the chandelier
  put(cyl(0.02, 0.02, 1.1, 4), MM.gold, 0, 0.55, 0, chand); put(new THREE.SphereGeometry(0.28, 12, 10), MM.gold, 0, 0, 0, chand); put(new THREE.TorusGeometry(0.55, 0.03, 6, 24), MM.gold, 0, -0.15, 0, chand).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(new THREE.SphereGeometry(0.07, 8, 6), MM.lamp, Math.cos(a) * 0.55, -0.05, Math.sin(a) * 0.55, chand, { cast: false }); }
}

// ================= the police station (x -80) =================
const PX = -80;
{ const g = grp(PX, 0, 0); flat(40, 30, MM.cobbles, PX, 0.0, 4);
  put(tbox(20, 12, 1, 3), MM.policeWall, 0, 6, -6.5, g); for (const x of [-4.5, 4.5]) { put(tbox(1.6, 2.4, 0.08, 1), MM.glass, x, 2.6, -5.96, g); put(tbox(1.9, 2.7, 0.06, 1), MM.stoneD, x, 2.6, -5.99, g); }
  for (const x of [-4.5, 0, 4.5]) { put(tbox(1.6, 2.2, 0.08, 1), MM.glass, x, 7.2, -5.96, g); put(tbox(1.9, 2.5, 0.06, 1), MM.stoneD, x, 7.2, -5.99, g); }
  put(tbox(1.7, 2.8, 0.1, 1), MM.doorB, 0, 1.4, -5.95, g); put(tbox(2.1, 3.1, 0.08, 1), MM.stoneD, 0, 1.5, -5.99, g);
  plane(4.2, 0.6, MM.policeSign, 0, 3.55, -5.92, 0, g);
  put(tbox(0.06, 0.06, 0.6, 1), MM.iron, 1.5, 3.2, -5.7, g); put(new THREE.SphereGeometry(0.22, 12, 10), MM.lampB, 1.5, 3.05, -5.4, g, { cast: false });
  put(tbox(20, 1.2, 1.2, 1), MM.stoneD, 0, 12.4, -6.4, g); put(tbox(20, 3, 8, 1), MM.slate, 0, 13.5, -10, g);
  block(-18, -3, 16, 16, 14, Math.PI / 2, MM.hauss, g); block(18, -3, 16, 16, 14, -Math.PI / 2, MM.hauss2, g); block(0, 26, 40, 16, 12, Math.PI, MM.hauss, g);
  lampPost(-3.5, -5, g); tree(7, 3, 6.5, 1, g);
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  chand.rotation.y = Math.sin(f * 0.02) * 0.05;
}
