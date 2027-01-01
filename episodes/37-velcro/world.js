// ================= 37 Velcro (George de Mestral, 1941): burrs stuck to his dog became a billion-dollar fastener =================
// ALPS at x 0:    an alpine meadow/trail - snowy peaks, pines, grass. De Mestral walks back from a hunt with his dog, both covered
//                 in prickly burrs.
// STUDY at x 300: his study - a desk with a microscope. A giant burr reveals its tiny hooks; the hook/loop idea; years of work.
// REVEAL at x 600: a clean stage - the two Velcro strips press together and rip apart; payoff items (shoe, jacket, space helmet).
// Props toggled in worldState: the dog's tail wag, the giant hooked burr, the hooks-gripping-loops closeup, the press/rip strips.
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
const grassTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = (i * 53) % 128, y = (i * 29) % 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5); g.stroke(); } return c; };
const trailTex = () => { const [c, g] = cv2(128, 128); g.fillStyle = '#a8916a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#967f58'; for (let i = 0; i < 30; i++) g.fillRect((i * 37) % 128, (i * 53) % 128, 6, 4); return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const wallTex = (base, line) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y <= 128; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(512, 180); g.fillStyle = bg; g.fillRect(0, 0, 512, 180); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, 160); g.fillStyle = fg; g.font = FONT(74, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 96); return c; };

// ---------- materials ----------
const MM = {
  grass: texM(grassTex('#6e9a46', '#5c8438'), 12, 12), trail: texM(trailTex(), 4, 12), sky: toon({ color: '#9fd0e8' }),
  rock: toon({ color: '#8a8e92' }), snow: toon({ color: '#eef4f8' }), pine: toon({ color: '#2f5a38' }), pineD: toon({ color: '#24462c' }), trunk: toon({ color: '#5a4030' }),
  burr: toon({ color: '#8a6a3a' }), burrSpike: toon({ color: '#a8874a' }), dogB: toon({ color: '#c89a5a' }), dogD: toon({ color: '#a87c42' }), dogNose: toon({ color: '#2a2420' }), eye: toon({ color: '#2a2018' }),
  sfloor: texM(woodTex('#8a6238'), 8, 8), swall: texM(wallTex('#b8a888', '#a08a68'), 4, 4), desk: toon({ color: '#6a4a2e' }), deskT: toon({ color: '#8a6038' }),
  micro: toon({ color: '#2a3036' }), microArm: toon({ color: '#3a4248' }), microStage: toon({ color: '#c8ccce' }), lens: toon({ color: '#1a1e22' }), brass: toon({ color: '#c8a24a' }),
  fabric: toon({ color: '#b84a4a' }), loop: toon({ color: '#3a6a8a' }), hookM: toon({ color: '#d8d2c2' }), paper: toon({ color: '#e6e0cc' }),
  rfloor: texM(grassTex('#aebccf', '#9fb0c4'), 10, 10), rwall: toon({ color: '#dfe6ee' }), stripA: toon({ color: '#3a6a9a' }), stripB: toon({ color: '#c24a4a' }), hookTip: toon({ color: '#cfe0ea' }),
  shoe: toon({ color: '#c85a3a' }), shoeSole: toon({ color: '#e8e2d2' }), jacket: toon({ color: '#3a6a5a' }), suit: toon({ color: '#eef2f4' }), suitV: toon({ color: '#3a4a6a' }), stand: toon({ color: '#7a7e82' }),
  glowW: toon({ map: clampTex(glowTex('rgba(255,244,210,0.95)')), transparent: true, side: THREE.DoubleSide }),
  glowSun: toon({ map: clampTex(glowTex('rgba(255,250,225,0.9)')), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };
const peak = (x, z, h, s, parent) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.01, 5 * s, h, 8), MM.rock, 0, h / 2, 0, g); put(cyl(0.01, 2.0 * s, h * 0.34, 8), MM.snow, 0, h * 0.83, 0, g); return g; };
const pine = (x, z, s, parent) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.3 * s, 0.4 * s, 2 * s, 7), MM.trunk, 0, s, 0, g); for (let i = 0; i < 3; i++) put(cyl(0.02, (1.6 - i * 0.4) * s, 1.8 * s, 9), MM.pine, 0, (2.2 + i * 1.1) * s, 0, g); return g; };
const burr = (s, x, y, z, parent) => { const g = grp(x, y, z, 0, parent); put(new THREE.SphereGeometry(0.18 * s, 8, 6), MM.burr, 0, 0, 0, g); for (let i = 0; i < 10; i++) { const a = i * 2.4, b = (i % 3) * 1.0; const m = put(cyl(0.005, 0.03 * s, 0.22 * s, 4), MM.burrSpike, 0, 0, 0, g); m.position.set(Math.cos(a) * Math.cos(b) * 0.2 * s, Math.sin(b) * 0.2 * s, Math.sin(a) * Math.cos(b) * 0.2 * s); m.lookAt(m.position.clone().multiplyScalar(2)); m.rotateX(Math.PI / 2); } return g; };
const dog = (s, x, z, parent, withBurrs) => {
  const g = grp(x, 0, z, 0, parent);
  ball(1.05 * s, MM.dogB, 0, 1.5 * s, 0, g, 1.5, 0.95, 0.95);
  const h = grp(1.7 * s, 2.0 * s, 0, 0, g); g.userData.head = h;
  ball(0.58 * s, MM.dogB, 0, 0, 0, h); ball(0.34 * s, MM.dogB, 0.52 * s, -0.16 * s, 0, h, 1.2, 0.85, 0.85); ball(0.13 * s, MM.dogNose, 0.86 * s, -0.12 * s, 0, h);
  for (const sz of [-0.34, 0.34]) ball(0.28 * s, MM.dogD, -0.06 * s, 0.42 * s, sz * s, h, 0.4, 1.0, 0.7);
  for (const sz of [-0.2, 0.2]) ball(0.08 * s, MM.eye, 0.32 * s, 0.12 * s, sz * s, h);
  for (const lx of [-0.75, 0.8]) for (const lz of [-0.48, 0.48]) put(cyl(0.17 * s, 0.15 * s, 1.2 * s, 8), MM.dogB, lx, 0.6 * s, lz, g);
  const tl = put(cyl(0.14 * s, 0.05 * s, 1.1 * s, 6), MM.dogB, -1.55 * s, 1.8 * s, 0, g); tl.rotation.z = -0.9; g.userData.tail = tl;
  if (withBurrs) for (let i = 0; i < 7; i++) burr(0.9 * s, (-1 + (i % 4) * 0.7) * s, (1.3 + (i % 3) * 0.5) * s, (-0.6 + (i % 2) * 1.2) * s, g);
  return g;
};

// ================= ALPS (x 0) =================
land(-50, 50, MM.grass, -6, 80);
{ const g = grp(0, 0, 0);
  plane(120, 60, MM.sky, 0, 24, -40, 0, g);
  peak(-18, -30, 26, 1.4, g); peak(2, -34, 32, 1.7, g); peak(22, -30, 24, 1.3, g); peak(-34, -28, 20, 1.1, g);
  for (let i = 0; i < 9; i++) pine(-30 + i * 8 + (i % 2) * 3, -20 - (i % 3) * 3, 1.1 + (i % 3) * 0.3, g);
  flat(8, 40, MM.trail, 1, 0.04, 4, g);
  world.userData.dog = dog(0.8, 4, -5, g, true);
  // burrs stuck to George's trouser legs (he stands ~x0.3, z-5 through the alps beats)
  for (let i = 0; i < 6; i++) burr(0.85, 0.1 + (i % 3 - 1) * 0.34, 0.85 + (i % 3) * 0.32, -4.5 + (i % 2) * 0.25, g);
}

// ================= STUDY (x 300) =================
const HX = 300;
land(HX - 40, HX + 40, MM.sfloor, -6, 60);
{ const g = grp(HX, 0, 0);
  plane(60, 30, MM.swall, 0, 14, -18, 0, g); plane(40, 30, MM.swall, -24, 14, 0, Math.PI / 2, g); plane(40, 30, MM.swall, 24, 14, 0, -Math.PI / 2, g);
  plane(7, 8, MM.glowW, 12, 12, -17.7, 0, g); put(tbox(8, 0.5, 0.5, 1), MM.deskT, 12, 16.3, -17.5, g);
  const dk = grp(-1, 0, -10, 0, g);
  put(tbox(9, 0.4, 3.6, 1), MM.deskT, 0, 2.3, 0, dk); for (const sx of [-3.8, 3.8]) for (const sz of [-1.3, 1.3]) put(tbox(0.4, 2.3, 0.4, 1), MM.desk, sx, 1.15, sz, dk);
  const mc = grp(0.5, 2.5, 0, 0, dk);
  put(cyl(0.9, 1.0, 0.25, 16), MM.micro, 0, 0.12, 0, mc); put(cyl(0.7, 0.7, 0.1, 16), MM.microStage, 0, 0.3, 0.2, mc); put(tbox(0.4, 2.4, 0.4, 1), MM.microArm, -0.55, 1.3, -0.2, mc);
  put(cyl(0.22, 0.22, 1.4, 12), MM.micro, 0.1, 1.8, 0.1, mc).rotation.x = 0.25; put(cyl(0.16, 0.16, 0.3, 12), MM.lens, 0.16, 1.0, 0.28, mc).rotation.x = 0.25; put(cyl(0.18, 0.18, 0.3, 12), MM.brass, 0.06, 2.5, -0.02, mc);
  for (let i = 0; i < 3; i++) put(tbox(1.2, 0.04, 1.6, 1), MM.paper, -2.8 + i * 0.1, 2.54 + i * 0.03, 0.6, dk).rotation.y = 0.1 * i;
  put(tbox(1.4, 0.1, 1.0, 1), MM.fabric, -2.6, 2.6, -0.8, dk);
  const gb = grp(-8, 5.5, -8, 0, g); world.userData.bigBurr = gb; gb.visible = false;
  put(new THREE.SphereGeometry(2.4, 18, 14), MM.burr, 0, 0, 0, gb);
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, y = -1 + 2 * (i / 46); const r = Math.sqrt(Math.max(0, 1 - y * y)); const px = Math.cos(a) * r, pz = Math.sin(a) * r; const hk = grp(px * 2.4, y * 2.4, pz * 2.4, 0, gb); const stem = put(cyl(0.05, 0.08, 0.9, 5), MM.burrSpike, 0, 0, 0, hk); hk.lookAt(0, 0, 0); hk.rotateX(-Math.PI / 2); stem.position.y = 0.45; put(new THREE.TorusGeometry(0.16, 0.05, 5, 8, Math.PI * 1.3), MM.burrSpike, 0, 0.95, 0, hk).rotation.set(Math.PI / 2, 0, 0); }
  const hl = grp(-8, 5.5, -8, 0, g); world.userData.hookLoop = hl; hl.visible = false;
  put(tbox(7, 0.5, 2, 1), MM.fabric, 0, -1.6, 0, hl); put(tbox(7, 0.5, 2, 1), MM.hookM, 0, 2.0, 0, hl);
  for (let i = -3; i <= 3; i++) { put(new THREE.TorusGeometry(0.5, 0.12, 6, 12), MM.loop, i * 1.0, -0.9, 0, hl).rotation.x = Math.PI / 2; const hk = grp(i * 1.0 + 0.2, 1.4, 0, 0, hl); put(cyl(0.08, 0.1, 1.0, 6), MM.hookM, 0, 0, 0, hk); put(new THREE.TorusGeometry(0.28, 0.09, 5, 8, Math.PI * 1.2), MM.hookM, 0, -0.6, 0, hk).rotation.set(Math.PI / 2, 0, 0.3); }
}

// ================= REVEAL (x 600) =================
const SX = 600;
land(SX - 40, SX + 40, MM.rfloor, -6, 60);
{ const g = grp(SX, 0, 0);
  plane(70, 34, MM.rwall, 0, 16, -20, 0, g); plane(40, 34, MM.rwall, -24, 16, 0, Math.PI / 2, g); plane(40, 34, MM.rwall, 24, 16, 0, -Math.PI / 2, g);
  bill(20, 20, MM.glowSun, -10, 16, -19, g);
  const vs = grp(0, 4.6, -7, 0, g); world.userData.velcro = vs; vs.visible = false;
  const a = grp(0, 1.4, 0, 0, vs); world.userData.stripA = a; put(tbox(5, 0.5, 1.6, 1), MM.stripA, 0, 0, 0, a); for (let i = -2; i <= 2; i++) put(new THREE.TorusGeometry(0.16, 0.05, 5, 8), MM.hookTip, i * 0.9, -0.35, 0, a).rotation.x = Math.PI / 2;
  const b = grp(0, -1.4, 0, 0, vs); world.userData.stripB = b; put(tbox(5, 0.5, 1.6, 1), MM.stripB, 0, 0, 0, b); for (let i = -2; i <= 2; i++) put(cyl(0.05, 0.07, 0.5, 5), MM.hookTip, i * 0.9, 0.35, 0, b);
  const shoeG = grp(-9, 0, -8, 0.3, g); world.userData.shoe = shoeG; shoeG.visible = false;
  put(tbox(1.6, 1.0, 1.6, 1), MM.stand, 0, 0.5, 0, shoeG); put(new THREE.SphereGeometry(1.0, 12, 8), MM.shoe, 0.3, 1.5, 0, shoeG).scale.set(1.6, 0.7, 0.9); put(tbox(2.6, 0.2, 1.1, 1), MM.shoeSole, 0.2, 1.05, 0, shoeG); for (let i = 0; i < 2; i++) put(tbox(1.4, 0.18, 0.3, 1), MM.hookTip, -0.2, 1.7 + i * 0.25, 0.3 - i * 0.6, shoeG);
  const jG = grp(0, 0, -9, 0, g); world.userData.jacket = jG; jG.visible = false;
  put(cyl(0.2, 0.2, 5, 8), MM.stand, 0, 2.5, 0, jG); put(tbox(0.2, 0.2, 3, 1), MM.stand, 0, 4.6, 0, jG); put(tbox(3.2, 3.6, 1.2, 1), MM.jacket, 0, 3.4, 0.4, jG); put(tbox(3.8, 0.4, 1.3, 1), MM.jacket, 0, 5.0, 0.4, jG); for (let i = 0; i < 4; i++) put(new THREE.TorusGeometry(0.18, 0.06, 5, 10), MM.hookTip, 0, 2.4 + i * 0.7, 1.05, jG).rotation.x = Math.PI / 2;
  const spG = grp(9, 0, -8, 0, g); world.userData.suit = spG; spG.visible = false;
  put(cyl(1.2, 1.4, 4, 12), MM.suit, 0, 2.6, 0, spG); put(new THREE.SphereGeometry(1.3, 14, 12), MM.suit, 0, 5.0, 0, spG); put(new THREE.SphereGeometry(1.0, 14, 10), MM.suitV, 0, 5.1, 0.6, spG).scale.set(1, 0.9, 0.6); put(tbox(2.2, 0.5, 1.4, 1), MM.hookTip, 0, 3.4, 0.8, spG);
}

// ---------- motes ----------
{ const r = P.rng(9); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#fffbe6', transparent: true, opacity: 0.2, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: [0, HX, SX][i % 3], x: (r() - 0.5) * 34, y: 2 + r() * 16, z: -10 + r() * 12, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30; const t = f / 30, U = world.userData;
  if (U.dog) { const d = U.dog; d.position.y = 0.06 * Math.abs(Math.sin(t * 3)); if (d.userData.tail) d.userData.tail.rotation.z = -0.9 + Math.sin(t * 7) * 0.4; if (d.userData.head) d.userData.head.rotation.z = Math.sin(t * 2) * 0.05; }
  if (U.bigBurr) { const on = f >= 600 && f < 770; U.bigBurr.visible = on; if (on) U.bigBurr.rotation.y = t * 0.5; }
  if (U.hookLoop) U.hookLoop.visible = f >= 770 && f < 855;
  if (U.velcro) {
    const on = f >= 1120 && f < 1295; U.velcro.visible = on;
    if (on) {
      const press = R(f, 1134, 1190), rip = R(f, 1200, 1245);
      const gap = 1.4 * (1 - press) + rip * 2.2;
      U.stripA.position.y = gap; U.stripB.position.y = -gap;
      const shake = rip > 0 && rip < 1 ? Math.sin(f * 1.4) * 0.12 : 0; U.stripA.position.x = shake; U.stripB.position.x = -shake;
    }
  }
  if (U.shoe) U.shoe.visible = f >= 1295 && f < 1432;
  if (U.jacket) U.jacket.visible = f >= 1368 && f < 1466;
  if (U.suit) U.suit.visible = f >= 1432;
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
