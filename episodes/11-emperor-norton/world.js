// ================= 11 Emperor Norton: San Francisco, 1859-1880 =================
// Replaces the engine's example world (see tools/patch_engine.py). Floor level DECK = 0.
// STREET at the origin: a dirt street running along z down to the bay (water from z -70), wooden false-front shops and brick
//   blocks on both sides (fronts at x -7 and x 7), plank sidewalks, gas lamps, a soapbox crate at (0, -1), the bank's stone steps
//   on the right at (5.6, -10) (top y 0.9), the restaurant on the left with a table outside at (-5.2, -14), ships' masts in the bay.
// WHARF at x 80: a wooden wharf over the water with piled rice sacks (stack at x 78.6..81.4, z -3), a RICE warehouse behind (z -7).
// NEWS at x -80: the newspaper office inside: back wall z -4, an editor's desk at (-79.2, -1.6) (top y 0.8), a printing press.
// BRIDGE at x 400: the bay today: a long suspension bridge along x at z -60 (deck y 18), towers, cables, cars, hills.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(1859);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
/** a wooden false-front shop: clapboard, a big sign, a door and two shop windows */
const shopTex = (sign, col = '#c8a070', signBg = '#f2e6c4', signFg = '#5a2a1e') => { const [c, g] = cv2(512, 512); g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(60,30,10,.25)'; for (let y = 0; y < 512; y += 16) g.fillRect(0, y, 512, 3);
  g.fillStyle = signBg; g.fillRect(40, 60, 432, 90); g.strokeStyle = signFg; g.lineWidth = 6; g.strokeRect(40, 60, 432, 90); g.fillStyle = signFg; g.font = FONT(sign.length > 10 ? 46 : 60); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 256, 107);
  for (const x of [60, 340]) { g.fillStyle = '#3a4a58'; g.fillRect(x, 220, 112, 110); g.fillStyle = '#e8dcc0'; g.fillRect(x + 54, 220, 4, 110); g.fillRect(x, 272, 112, 4); }
  g.fillStyle = '#4a2e1e'; g.fillRect(60, 360, 130, 152); g.fillStyle = '#3a4a58'; g.fillRect(76, 376, 98, 60);
  g.fillStyle = '#4a2e1e'; g.fillRect(212, 340, 88, 172); g.fillStyle = '#c8a24a'; g.beginPath(); g.arc(286, 430, 5, 0, 7); g.fill();
  g.fillStyle = '#3a4a58'; g.fillRect(322, 360, 150, 100); g.strokeStyle = '#e8dcc0'; g.lineWidth = 4; g.strokeRect(322, 360, 150, 100);
  return c; };
/** a brick block: two floors of tall windows over a shopfront */
const brickTex = (sign, col = '#9a4a3a') => { const [c, g] = cv2(512, 512), r = P.rng(sign.length); g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 * 12; x < 512; x += 24) { g.fillStyle = `rgba(${60 + r() * 40},20,10,${0.15 + r() * 0.15})`; g.fillRect(x, y, 22, 8); }
  for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const x = 40 + i * 118, y = 40 + f * 150; g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, y - 10, 72, 124); g.fillStyle = '#2e3a48'; g.fillRect(x, y, 60, 108); g.fillStyle = '#e8dcc8'; g.fillRect(x + 28, y, 4, 108); }
  g.fillStyle = '#2a2a30'; g.fillRect(0, 340, 512, 172); g.fillStyle = '#e8c86a'; g.font = FONT(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 256, 368);
  g.fillStyle = '#3a4a58'; g.fillRect(30, 400, 180, 112); g.fillRect(302, 400, 180, 112); g.fillStyle = '#4a2e1e'; g.fillRect(222, 400, 68, 112);
  return c; };
const dirt = () => { const [c, g] = cv2(256, 256), r = P.rng(4); g.fillStyle = '#b89a6e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 30},30,${r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 3); }
  g.strokeStyle = 'rgba(90,60,30,.3)'; g.lineWidth = 3; for (const x of [70, 90, 166, 186]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; };
const boards = () => { const [c, g] = cv2(256, 256), r = P.rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${35 + r() * 10}%,${38 + r() * 10}%)`; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(40,20,10,.5)'; g.fillRect(i * 32, 0, 2, 256); g.fillRect(i * 32, ((i * 97) % 200) + 20, 32, 2); } return c; };
const sackTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#e4d4a8'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(120,90,40,.4)'; g.lineWidth = 1; for (let i = 0; i < 128; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  g.fillStyle = '#b8282b'; g.font = 'bold 34px "DejaVu Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RICE', 64, 64); return c; };
const officeWall = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#7a5a3a'; g.fillRect(0, 196, 512, 60); g.fillStyle = 'rgba(120,90,50,.25)'; for (let x = 0; x < 512; x += 18) g.fillRect(x, 0, 2, 196);
  for (let i = 0; i < 3; i++) { const x = 40 + i * 160; g.fillStyle = '#f4ecd8'; g.fillRect(x, 40, 110, 140); g.fillStyle = '#2a2014'; g.fillRect(x + 8, 50, 94, 14); for (let j = 0; j < 8; j++) g.fillRect(x + 10, 76 + j * 12, 88, 3); } return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 256) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, Hh - 28); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const hillHouses = () => { const [c, g] = cv2(512, 256), r = P.rng(9); g.fillStyle = '#7a9a5a'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = 40 + r() * 200, w = 14 + r() * 14; g.fillStyle = ['#e8dcc0', '#f2e2c8', '#d8c8b0', '#e8d0c0'][i % 4]; g.fillRect(x, y, w, w * 0.8); g.fillStyle = '#8a4a3a'; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + w / 2, y - w * 0.4); g.lineTo(x + w + 2, y); g.fill(); } return c; };

// ---------- materials ----------
const SHOPS = [['DRY GOODS', '#c8a070'], ['SALOON', '#a87a50'], ['HARDWARE', '#b8a080'], ['GENERAL STORE', '#d0b088'], ['BARBER', '#b89070'], ['TAILOR', '#c0986a'], ['HOTEL', '#a88a60'], ['ASSAY OFFICE', '#b89878']];
const MM = {
  shops: SHOPS.map(([s, c]) => toon({ map: clampTex(shopTex(s, c)) })), bricks: [['BANK OF CALIFORNIA', '#8a4a3a'], ['OYSTER HOUSE', '#9a5a42'], ['STATIONERS', '#7a4232']].map(([s, c]) => toon({ map: clampTex(brickTex(s, c)) })),
  dirt: texM(dirt(), 4, 30), boards: texM(boards(), 2, 10), sack: toon({ map: clampTex(sackTex()) }), office: texM(officeWall(), 2, 1), hillH: texM(hillHouses(), 4, 1),
  newsSign: toon({ map: clampTex(signTex(['DAILY EVENING BULLETIN'], [86], '#f2e6c4', '#2a2014')) }),
  wood: toon({ color: '#7a5232' }), woodD: toon({ color: '#4a3020' }), woodL: toon({ color: '#b08050' }), stone: toon({ color: '#c8c0b0' }), stoneD: toon({ color: '#9a9282' }),
  iron: toon({ color: '#2a2a30' }), lamp: new THREE.MeshBasicMaterial({ color: '#fff2c8' }), water: toon({ color: '#3a7a9a' }), waterD: toon({ color: '#2e6684' }), sail: toon({ color: '#f4efe0', side: THREE.DoubleSide }),
  paper: toon({ color: '#f2ecd8' }), green: toon({ color: '#3a5a3a' }), leaf: toon({ color: '#5c8a3c' }), trunk: toon({ color: '#6a4a32' }),
  steel: toon({ color: '#a8acb4' }), steelD: toon({ color: '#6a7078' }), road: toon({ color: '#3a3c42' }), carR: toon({ color: '#c8282b' }), carB: toon({ color: '#2a5ab8' }), carY: toon({ color: '#f0c040' }), carW: toon({ color: '#e8e8e8' }),
  hill: toon({ color: '#8aa060' }), city: toon({ color: '#d8d4cc' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const lampPost = (x, z, parent = world) => { put(cyl(0.06, 0.09, 3.4, 8), MM.iron, x, 1.7, z, parent); put(tbox(0.36, 0.5, 0.36, 1), MM.lamp, x, 3.6, z, parent, { cast: false }); put(new THREE.ConeGeometry(0.3, 0.25, 4), MM.iron, x, 3.98, z, parent).rotation.y = Math.PI / 4; };
/** a shop or block whose front faces +z after ry: width w, height h */
const front = (x, z, w, h, mat, ry, parent = world, depth = 8) => { const g = grp(x, 0, z, ry, parent); put(tbox(w, h, depth, 1), MM.woodD, 0, h / 2, -depth / 2, g); plane(w, h, mat, 0, h / 2, 0.02, 0, g);
  put(tbox(w, 0.25, 0.6, 1), MM.wood, 0, h + 0.1, -0.2, g); return g; };
const ship = (x, z, s = 1, parent = world) => { const g = grp(x, 0, z, rW() * 0.6 - 0.3, parent); g.scale.setScalar(s);
  put(tbox(3.2, 1.4, 14, 1), MM.woodD, 0, 0.4, 0, g); put(tbox(3.0, 0.2, 13.4, 1), MM.woodL, 0, 1.15, 0, g);
  for (const z of [-4, 1, 5]) { put(cyl(0.12, 0.16, 14, 6), MM.wood, 0, 8, z, g); for (const y of [5, 8.5, 11.5]) { const sl = put(new THREE.PlaneGeometry(4.5 - y * 0.2, 2.6), MM.sail, 0, y - 1.3, z + 0.1, g, { cast: false }); sl.rotation.y = Math.PI / 2; } } return g; };

// ---------- ground and backdrop ----------
flat(3000, 3000, M.grass, 0, -0.04, 0);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = 900 + rW() * 200, r = 160 + rW() * 140; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.45; }

// ================= the street (origin) =================
{ flat(14, 80, MM.dirt, 0, 0, -30);
  for (const s of [-1, 1]) { flat(2.6, 80, MM.boards, s * 5.7, 0.12, -30); put(tbox(0.2, 0.25, 80, 1), MM.woodD, s * 4.4, 0.06, -30); }
  // building fronts both sides (the left ones face +x, the right ones face -x)
  const L = [[4, 6.5, 0, 8], [-4, 7, 1, 9], [-14, 7.5, 'b1', 11], [-22, 6.5, 2, 8], [-30, 7, 3, 9], [-38, 7, 4, 8], [-46, 7, 5, 9], [-54, 7, 6, 8]];
  const R = [[4, 6.5, 7, 8], [-4, 7, 3, 9], [-12, 8, 'b0', 12], [-22, 6.5, 1, 8], [-30, 7, 'b2', 11], [-38, 7, 5, 9], [-46, 7, 0, 8], [-54, 7, 2, 9]];
  for (const [z, w, k, h] of L) front(-7, z, w, h, typeof k === 'string' ? MM.bricks[+k[1]] : MM.shops[k], Math.PI / 2);
  for (const [z, w, k, h] of R) front(7, z, w, h, typeof k === 'string' ? MM.bricks[+k[1]] : MM.shops[k], -Math.PI / 2);
  // porch roofs over the sidewalks
  for (const s of [-1, 1]) for (let z = 6; z > -58; z -= 8) { put(tbox(2.4, 0.08, 7.6, 1), MM.wood, s * 5.8, 3.2, z - 4); put(cyl(0.06, 0.06, 3.2, 6), MM.wood, s * 4.6, 1.6, z - 0.2); }
  for (let z = 2; z > -56; z -= 12) { lampPost(-4.5, z); lampPost(4.5, z - 6); }
  // the soapbox crate
  put(tbox(0.9, 0.5, 0.7, 1), MM.woodL, 0, 0.25, -1);
  // the bank's stone steps on the right
  for (let i = 0; i < 3; i++) put(tbox(1.0, 0.3, 3.2 - i * 0.2, 1), MM.stone, 6.0 - i * 0.35, 0.15 + i * 0.3, -12);
  for (const z of [-13.6, -10.4]) put(cyl(0.22, 0.25, 4.2, 12), MM.stone, 6.6, 2.1, z);
  // the restaurant's table outside on the left
  put(cyl(0.45, 0.45, 0.04, 16), MM.paper, -5.2, 0.86, -14); put(cyl(0.04, 0.04, 0.74, 6), MM.iron, -5.2, 0.49, -14); for (const dz of [-0.7, 0.7]) { put(tbox(0.4, 0.05, 0.4, 1), MM.woodL, -5.2, 0.56, -14 + dz); put(tbox(0.4, 0.5, 0.05, 1), MM.woodL, -5.2, 0.82, -14 + dz * 1.28); }
  // the hills of the city beyond, and the bay at the end of the street with tall ships
  for (const s of [-1, 1]) { const h = put(new THREE.SphereGeometry(60, 20, 12), MM.hill, s * 70, -38, -30, world, { cast: false }); h.scale.z = 1.4; plane(80, 30, MM.hillH, s * 40, 8, -40 + s * 0, -s * Math.PI / 2); }
  flat(600, 400, MM.water, 0, 0.02, -270);
  ship(-8, -110, 1); ship(10, -130, 1.1); ship(-20, -160, 0.9); ship(26, -170, 1);
  const far = put(new THREE.SphereGeometry(120, 20, 10), MM.hill, 40, -100, -420, world, { cast: false }); far.scale.y = 0.9;
}

// ================= the rice wharf (x 80) =================
const WX = 80;
{ flat(60, 44, MM.water, WX, 0.02, -29); put(tbox(16, 0.4, 14, 1), MM.woodL, WX, -0.1, 0); flat(16, 14, MM.boards, WX, 0.11, 0);
  for (let x = -7.5; x <= 7.5; x += 2.5) for (const z of [-6.8, 6.8]) put(cyl(0.18, 0.18, 3, 8), MM.woodD, WX + x, -1.2, z);
  // the warehouse
  put(tbox(14, 6, 6, 1), MM.wood, WX, 3, -10); plane(5, 1.2, toon({ map: clampTex(signTex(['RICE'], [150], '#f2e6c4', '#8a2a1e', 512, 256)) }), WX, 5, -6.98);
  put(tbox(3, 3.6, 0.1, 1), MM.woodD, WX + 3, 1.8, -6.95);
  // stacked rice sacks
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { const s = put(new THREE.SphereGeometry(0.42, 12, 8), MM.sack, WX - 1.2 + i * 0.8 + j * 0.4, 0.32 + j * 0.5, -3.2, world); s.scale.set(1, 0.7, 0.75); s.rotation.y = rW() * 0.4; }
  for (let i = 0; i < 3; i++) { const s = put(new THREE.SphereGeometry(0.42, 12, 8), MM.sack, WX + 3.2 + i * 0.7, 0.32, -2.6 - (i % 2) * 0.4, world); s.scale.set(1, 0.7, 0.75); }
  ship(WX - 14, -22, 1); ship(WX + 16, -30, 0.9);
}

// ================= the newspaper office (x -80) =================
const NX = -80;
{ flat(12, 10, MM.boards, NX, 0.01, -0.5); put(tbox(12, 4.4, 0.3, 2), MM.office, NX, 2.2, -4.2); for (const s of [-1, 1]) put(tbox(0.3, 4.4, 10, 2), MM.office, NX + s * 6, 2.2, 0.5);
  { const c = put(new THREE.PlaneGeometry(12, 10), MM.woodD, NX, 4.4, 0.5, world, { cast: false }); c.rotation.x = Math.PI / 2; }
  plane(4.4, 0.6, MM.newsSign, NX, 3.7, -4.03);
  // the editor's desk, papers, an inkwell
  put(tbox(1.8, 0.08, 0.9, 1), MM.wood, NX + 0.8, 0.8, -1.6); put(tbox(1.7, 0.75, 0.8, 1), MM.woodD, NX + 0.8, 0.38, -1.6);
  for (let i = 0; i < 4; i++) put(tbox(0.4, 0.02, 0.3, 1), MM.paper, NX + 0.4 + i * 0.2, 0.85 + i * 0.02, -1.6 + (i % 2) * 0.1); put(cyl(0.06, 0.07, 0.1, 10), MM.iron, NX + 1.4, 0.89, -1.5);
  // the printing press
  { const g = grp(NX - 3.2, 0, -2.6); put(tbox(1.6, 1.0, 1.2, 1), MM.iron, 0, 0.5, 0, g); put(tbox(0.2, 2.2, 1.2, 1), MM.iron, -0.7, 1.1, 0, g); put(tbox(0.2, 2.2, 1.2, 1), MM.iron, 0.7, 1.1, 0, g);
    const r = put(cyl(0.3, 0.3, 1.3, 16), MM.steelD, 0, 1.7, 0, g); r.rotation.x = Math.PI / 2; put(tbox(1.2, 0.04, 0.9, 1), MM.paper, 0, 1.02, 0, g); }
  // a window to the street
  put(tbox(0.06, 2, 1.6, 1), toon({ color: '#9ac0d8' }), NX + 5.84, 2.0, -1.0);
}

// ================= the bay today (x 400) =================
const BX = 400;
const cars = [];
{ flat(560, 800, MM.water, BX + 60, 0.02, -100);
  const D = 18, span = 260;
  // the deck, two towers, main cables and suspenders
  put(tbox(span + 120, 1.6, 6, 1), MM.steelD, BX, D, -60); put(tbox(span + 120, 0.1, 5, 1), MM.road, BX, D + 0.85, -60);
  for (const s of [-1, 1]) put(tbox(span + 120, 1.0, 0.2, 1), MM.steel, BX, D + 1.3, -60 + s * 2.9);
  for (const tx of [-span / 4, span / 4]) { for (const s of [-1, 1]) put(tbox(2.2, 72, 2.2, 1), MM.steel, BX + tx, 36, -60 + s * 3.4); for (const y of [30, 50, 70]) put(tbox(2, 1.6, 8.8, 1), MM.steel, BX + tx, y, -60); put(tbox(8, 6, 10, 1), MM.stoneD, BX + tx, 2, -60); }
  const cable = (x0, x1, y0, sag, z) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = x0 + (x1 - x0) * t, y = y0 - sag * 4 * t * (1 - t); pts.push(new THREE.Vector3(x, y, z)); } return pts; };
  for (const s of [-1, 1]) { const z = -60 + s * 3.4;
    const side = cable(-span / 2 - 50, -span / 4, 0, 0, z).map((p, i) => new THREE.Vector3(p.x, D + 2 + (72 - D - 2) * Math.pow(i / 24, 1.6), z));
    const segs = [side, cable(-span / 4, span / 4, 72, 50, z), side.map((p) => new THREE.Vector3(-p.x, p.y, z)).reverse()];
    for (const pts of segs) { const c = new THREE.CatmullRomCurve3(pts); put(new THREE.TubeGeometry(c, 40, 0.35, 6, false), MM.steel, BX, 0, 0); }
    for (let x = -span / 4 + 6; x < span / 4; x += 6) { const t = (x + span / 4) / (span / 2), y = 72 - 50 * 4 * t * (1 - t); put(cyl(0.06, 0.06, y - D, 4), MM.steel, BX + x, D + (y - D) / 2, z, world, { cast: false }); } }
  // cars on the deck
  const CM = [MM.carR, MM.carB, MM.carY, MM.carW];
  for (let i = 0; i < 22; i++) { const c = grp(BX - 150 + i * 14 + rW() * 6, D + 0.9, -60 + (i % 2 ? 1.2 : -1.2)); put(tbox(1.9, 0.6, 1.0, 1), CM[i % 4], 0, 0.35, 0, c); put(tbox(1.0, 0.45, 0.9, 1), CM[i % 4], -0.1, 0.85, 0, c); c.userData.dir = i % 2 ? -1 : 1; c.userData.x0 = c.position.x - BX; cars.push(c); }
  // the far shore: hills and a modern city
  for (let i = 0; i < 10; i++) { const h = put(new THREE.SphereGeometry(60 + rW() * 40, 18, 10), MM.hill, BX - 300 + i * 70, -30, -260 - rW() * 60, world, { cast: false }); h.scale.y = 0.7; }
  for (let i = 0; i < 40; i++) { const w = 6 + rW() * 8, h = 10 + rW() * 50; put(tbox(w, h, w, 1), MM.city, BX - 260 + rW() * 220, h / 2, -190 - rW() * 40); }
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
  for (const c of cars) { const x = ((c.userData.x0 + c.userData.dir * f * 0.5 + 170) % 340 + 340) % 340 - 170; c.position.x = BX + x; }
}
