// ================= 14 The 1904 Olympic Marathon: St Louis stadium + a hot, dusty country road =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground level DECK = 0.
// STADIUM at the origin: a cinder running track (straight along z at x 0, from z 20 to z -30), the finish line across the track at z 0
//   (a tape between posts at x -1.8 and x 1.8, y 1.1), a wooden grandstand along the left side (front at x -6) with a painted crowd,
//   flags and bunting, a judges' table at (3.6, -1.5).
// ROAD at x 200: a dusty dirt road along z (width 6, centre x 200), wooden fences, telegraph poles, dry fields and trees; the one water stop
//   (a barrel on a trestle with a "WATER" sign) at (203.4, -20); an apple tree by the road at (196.4, -60); a 1904 motor car parked at the
//   road side at (202.2, -32) (its moving copy is placed by S.car = { x, z, ry, k }).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const SANS = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1904);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const cinderTex = () => { const [c, g] = cv2(256, 256), r = P.rng(4); g.fillStyle = '#a8644a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${70 + r() * 60},${30 + r() * 30},20,${0.2 + r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.fillStyle = 'rgba(255,255,255,.75)'; for (const x of [0, 85, 170, 252]) g.fillRect(x, 0, 4, 256); return c; };
const dustTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#d2b48a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${150 + r() * 40},${110 + r() * 30},70,${r() * 0.35})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 3); }
  g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 6; for (const x of [70, 186]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } return c; };
const dryTex = () => { const [c, g] = cv2(256, 256), r = P.rng(6); g.fillStyle = '#b8b060'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(${130 + r() * 50},${120 + r() * 40},50,${r() * 0.4})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 3 + r() * 6); } return c; };
/** the grandstand crowd: rows of hats and faces in 1904 colours */
const crowdTex = () => { const [c, g] = cv2(1024, 512), r = P.rng(8); g.fillStyle = '#6a4a32'; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 7; row++) { const y = 40 + row * 66; g.fillStyle = '#8a6a48'; g.fillRect(0, y + 44, 1024, 10);
    for (let x = 10 + (row % 2) * 16; x < 1024; x += 32) { const sk = ['#f0c8a4', '#e8b890', '#c89068', '#f3cca8'][Math.floor(r() * 4)];
      g.fillStyle = ['#2a2a3a', '#f2eee4', '#4a4a5a', '#8a2a2a', '#2a4a6a', '#e8d8b0'][Math.floor(r() * 6)]; g.fillRect(x - 12, y + 16, 24, 30);
      g.fillStyle = sk; g.beginPath(); g.arc(x, y + 8, 10, 0, 7); g.fill();
      const hat = r(); g.fillStyle = hat < 0.4 ? '#e8d090' : hat < 0.7 ? '#1e1c22' : '#f4eee0'; if (hat < 0.85) { g.fillRect(x - 13, y - 4, 26, 4); g.fillRect(x - 8, y - 12, 16, 9); } } }
  return c; };
const signTex = (lines, sizes, bg = '#f2e6c4', fg = '#3b2a1c', W = 1024, Hh = 256, font = FONT) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, Hh - 16); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = font(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 6); }); return c; };

// ---------- materials ----------
const MM = {
  grass: texM(P.grass(6), 90, 90), dry: texM(dryTex(), 40, 40), cinder: texM(cinderTex(), 1, 10), dust: texM(dustTex(), 1, 40), infield: toon({ color: '#6aa24a' }),
  wood: toon({ color: '#8a6a48' }), woodD: toon({ color: '#5a3a24' }), white: toon({ color: '#f4f2ec' }), crowd: toon({ map: clampTex(crowdTex()) }), roof: toon({ color: '#4a4448' }),
  post: toon({ color: '#7a5434' }), rail: toon({ color: '#9a7a54' }), leaf: toon({ color: '#6a9a3a' }), leaf2: toon({ color: '#5a8a32' }), trunk: toon({ color: '#6a5040' }), apple: toon({ color: '#d8323a' }),
  red: toon({ color: '#c8282b' }), blue: toon({ color: '#2a4a8a' }), cloth: toon({ color: '#f4eee0' }), tape: toon({ color: '#f8f8f4' }), barrel: toon({ color: '#8a5a32' }), hoop: toon({ color: '#3a3a40' }),
  car: toon({ color: '#b8282b' }), carD: toon({ color: '#6a1a1a' }), tyre: toon({ color: '#2a2a2e' }), brass: toon({ color: '#d8b04a' }), seat: toon({ color: '#4a2a1e' }), lamp: toon({ color: '#f4eecc' }),
  banner: toon({ map: clampTex(signTex(['ST. LOUIS 1904', 'MARATHON RACE'], [92, 70], '#f2e6c4', '#8a1e1e')), side: THREE.DoubleSide }),
  water: toon({ map: clampTex(signTex(['WATER'], [150], '#f4eee0', '#2a4a8a', 512, 256)), side: THREE.DoubleSide }),
  finish: toon({ map: clampTex(signTex(['FINISH'], [140], '#f4eee0', '#1e1c22', 512, 192)), side: THREE.DoubleSide }), hill: toon({ color: '#9aa25a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const tree = (x, z, h = 7) => { const g = grp(x, 0, z); put(cyl(0.24, 0.34, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 4; k++) put(new THREE.SphereGeometry(h * (0.2 + rW() * 0.08), 12, 9), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.35, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.35, g); return g; };
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
const flagPole = (x, z, mat, h = 7) => { put(cyl(0.05, 0.06, h, 6), MM.post, x, h / 2, z); const f = put(new THREE.PlaneGeometry(1.2, 0.7), mat, x + 0.62, h - 0.4, z, world, { cast: false }); f.userData.flag = 1; flags.push(f); };
const flags = [];

/** a 1904 motor car: an open red tonneau body, a brass radiator and lamps, four spoked wheels; faces +z */
const makeCar = (parent) => { const g = new THREE.Group(); parent.add(g);
  put(tbox(1.4, 0.5, 3.0, 1), MM.car, 0, 0.75, 0, g); put(tbox(1.3, 0.55, 1.0, 1), MM.car, 0, 1.15, -0.75, g); put(tbox(1.2, 0.12, 0.9, 1), MM.seat, 0, 1.08, 0.15, g);
  put(tbox(1.0, 0.6, 0.7, 1), MM.carD, 0, 0.9, 1.45, g); put(tbox(0.8, 0.55, 0.06, 1), MM.brass, 0, 0.95, 1.82, g);
  for (const s of [-1, 1]) put(cyl(0.1, 0.1, 0.18, 10), MM.lamp, s * 0.45, 1.25, 1.75, g).rotation.x = Math.PI / 2;
  const st = put(cyl(0.02, 0.02, 0.7, 6), MM.hoop, -0.3, 1.25, 0.55, g); st.rotation.x = -0.6; put(new THREE.TorusGeometry(0.16, 0.02, 6, 16), MM.hoop, -0.3, 1.5, 0.35, g).rotation.x = 0.9;
  const wheels = []; for (const [x, z] of [[-0.75, 1.05], [0.75, 1.05], [-0.75, -0.95], [0.75, -0.95]]) { const w = new THREE.Group(); w.position.set(x, 0.45, z); g.add(w);
    const t = put(new THREE.TorusGeometry(0.4, 0.06, 8, 20), MM.tyre, 0, 0, 0, w); t.rotation.y = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const sp = put(cyl(0.015, 0.015, 0.78, 4), MM.woodD, 0, 0, 0, w, { cast: false }); sp.rotation.x = i / 6 * Math.PI; } wheels.push(w); }
  for (const s of [-1, 1]) { const m = put(tbox(0.3, 0.04, 2.6, 1), MM.carD, s * 0.78, 0.8, 0.05, g); }
  g.userData.wheels = wheels; return g; };

// ---------- ground and backdrop ----------
flat(3000, 3000, MM.grass, 0, -0.02, 0);
for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, d = 700 + rW() * 200, r = 150 + rW() * 120; const m = put(new THREE.SphereGeometry(r, 18, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -r * 0.8, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.45; }

// ================= the stadium (origin) =================
{ flat(40, 80, MM.infield, 8, 0.005, -10); flat(5, 80, MM.cinder, 0, 0.02, -10);
  // the finish: posts, tape (its middle is moved by S.tape), a FINISH board overhead
  for (const s of [-1, 1]) put(cyl(0.06, 0.06, 3.2, 8), MM.white, s * 2.0, 1.6, 0);
  plane(2.4, 0.9, MM.finish, 0, 3.6, 0); flat(4.6, 0.12, MM.white, 0, 0.03, 0);
  // the grandstand: tiered seating with a painted crowd, a roof on posts, bunting along the front
  const g = grp(-6, 0, -6); put(tbox(1.2, 1.0, 40, 1), MM.wood, -0.6, 0.5, 0, g);
  const st = plane(40, 6, MM.crowd, -3.2, 3.4, 0, Math.PI / 2, g); st.rotation.order = 'YXZ'; st.rotation.x = -0.55;
  put(tbox(7, 0.2, 40, 1), MM.roof, -3.2, 6.9, 0, g).rotation.z = 0.12; for (let z = -18; z <= 18; z += 6) put(cyl(0.1, 0.1, 6.8, 6), MM.post, -0.3, 3.4, z, g);
  put(tbox(6, 6.4, 40, 1), MM.woodD, -6.8, 3.2, 0, g);
  for (let z = -19; z <= 19; z += 2) { const b = put(new THREE.ConeGeometry(0.4, 0.7, 3), z % 4 ? MM.red : MM.blue, -0.1, 6.4, z, g, { cast: false }); b.rotation.x = Math.PI; }
  plane(8, 2, MM.banner, 0, 8.0, 0.1, Math.PI / 2, g).position.set(0.1, 8.0, 0);
  // the judges' table and flags
  put(tbox(1.6, 0.08, 0.8, 1), MM.wood, 3.6, 0.85, -1.5); put(tbox(1.5, 0.8, 0.7, 1), MM.cloth, 3.6, 0.42, -1.5);
  for (const [x, z, m] of [[5, 6, MM.red], [5, -8, MM.blue], [12, 2, MM.white], [-3, 14, MM.red], [14, -14, MM.blue]]) flagPole(x, z, m);
  for (const [x, z, h] of [[22, -30, 9], [26, -4, 8], [20, 18, 9], [-16, -30, 8]]) tree(x, z, h); }

// ================= the road (x 200) =================
const RX = 200;
const carParked = makeCar(world); carParked.position.set(RX + 2.2, 0, -32); carParked.rotation.y = 0;
const carMove = makeCar(world); carMove.visible = false;
{ flat(500, 500, MM.dry, RX, 0.0, -60); flat(6, 400, MM.dust, RX, 0.02, -60);
  for (const s of [-1, 1]) { for (let z = 40; z > -220; z -= 3) put(cyl(0.05, 0.06, 1.1, 6), MM.post, RX + s * 4.4, 0.55, z);
    for (const y of [0.45, 0.9]) { const r = put(cyl(0.035, 0.035, 260, 5), MM.rail, RX + s * 4.4, y, -90); r.rotation.x = Math.PI / 2; } }
  for (let z = 30; z > -220; z -= 24) { put(cyl(0.09, 0.11, 7, 6), MM.post, RX + 5.6, 3.5, z); put(tbox(1.6, 0.08, 0.08, 1), MM.post, RX + 5.6, 6.6, z); }
  // the water stop: a barrel on a trestle, a dipper, a sign
  const w = grp(RX + 3.4, 0, -20, -0.3); put(tbox(1.6, 0.08, 0.7, 1), MM.wood, 0, 0.9, 0, w); for (const x of [-0.7, 0.7]) put(tbox(0.08, 0.9, 0.6, 1), MM.wood, x, 0.45, 0, w);
  const b = put(cyl(0.34, 0.3, 0.8, 14), MM.barrel, -0.3, 1.34, 0, w); for (const y of [1.08, 1.6]) put(new THREE.TorusGeometry(0.33, 0.025, 6, 18), MM.hoop, -0.3, y, 0, w).rotation.x = Math.PI / 2;
  put(cyl(0.06, 0.05, 0.1, 8), MM.hoop, 0.4, 0.99, 0.1, w); put(cyl(0.05, 0.05, 2.2, 6), MM.post, 0.6, 1.1, -0.3, w); plane(1.0, 0.5, MM.water, 0.6, 2.3, -0.27, 0, w);
  // the apple tree by the road
  const t = tree(RX - 3.6, -60, 6); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; put(new THREE.SphereGeometry(0.11, 8, 6), MM.apple, Math.cos(a) * 1.5, 3.2 + (i % 3) * 0.5, Math.sin(a) * 1.5, t); }
  for (const [x, z] of [[-2.8, -58.6], [-2.4, -61.2], [-3.2, -59.6]]) put(new THREE.SphereGeometry(0.11, 8, 6), MM.apple, RX + x, 0.1, z);
  for (let i = 0; i < 30; i++) { const s = rW() < 0.5 ? -1 : 1, x = RX + s * (12 + rW() * 60), z = 20 - rW() * 240; tree(x, z, 5 + rW() * 5); }
  // a farmhouse and barn far off
  { const h = grp(RX - 40, 0, -120, 0.4); put(tbox(8, 4, 6, 2), MM.white, 0, 2, 0, h); gable(8.6, 2.6, 6.6, MM.roof, 0, 4, 0, h); }
  for (let i = 0; i < 6; i++) { const m = put(new THREE.SphereGeometry(60 + rW() * 40, 18, 10), MM.hill, RX - 200 + i * 80, -40, -300 - rW() * 60, world, { cast: false }); m.scale.y = 0.6; } }

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
// S.car = { x, z, ry, k (wheel turns) } shows the moving car; S.parked hides the parked one
function worldState(S, f) {
  flags.forEach((fl, i) => { fl.rotation.y = Math.sin(f * 0.2 + i) * 0.25; });
  if (S.car) { carMove.visible = true; carMove.position.set(S.car.x, S.car.bump || 0, S.car.z); carMove.rotation.y = S.car.ry || 0; carMove.userData.wheels.forEach((w) => { w.rotation.x = S.car.k || 0; }); }
  else carMove.visible = false;
  carParked.visible = !!S.parked;
}
