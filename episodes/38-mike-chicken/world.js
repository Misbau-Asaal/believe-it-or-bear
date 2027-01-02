// ================= 38 Mike the Headless Chicken (1945): a rooster survived 18 months after a botched beheading =================
// FARM at x 0:    a farmyard - red barn, coop, fence, a chopping stump. Olsen and the rooster; the (bloodless, comic) chop and the
//                 headless rooster walking. Handled lightly: a feather puff, never gore.
// CARE at x 300:  the farmhouse - a table where Olsen feeds Mike with an eyedropper down the neck.
// SHOW at x 600:  a stage / town square - "MIRACLE MIKE" then a festival banner, bunting, a pedestal, a crowd, a magazine, cash.
// One chicken prop is repositioned per scene; its head toggles off at the chop and a neck stub shows instead.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], puff = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3a4a52') }, shal: { value: new THREE.Color('#4a5a62') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const grassTex = (a, b) => { const [c, g] = cv2(128, 128); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.strokeStyle = b; g.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = (i * 53) % 128, y = (i * 29) % 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5); g.stroke(); } return c; };
const plankTex = (base, seam) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = seam; g.lineWidth = 3; for (let x = 0; x <= 128; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 15) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 3, 90, y - 3, 128, y); g.stroke(); } return c; };
const wallTex = (base, line) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y <= 128; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const glowTex = (col) => { const [c, g] = cv2(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; };
const magTex = () => { const [c, g] = cv2(200, 260); g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#c23a3a'; g.fillRect(0, 0, 200, 44); g.fillStyle = '#fff'; g.font = FONT(30, '900'); g.textAlign = 'center'; g.fillText('LIFE', 100, 34); g.fillStyle = '#b8863a'; g.beginPath(); g.ellipse(100, 150, 48, 60, 0, 0, 7); g.fill(); g.fillStyle = '#1e1e1e'; g.font = FONT(18, '900'); g.fillText('MIRACLE MIKE', 100, 240); return c; };
const signTex = (text, bg, fg) => { const [c, g] = cv2(560, 150); g.fillStyle = bg; g.fillRect(0, 0, 560, 150); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, 544, 134); g.fillStyle = fg; g.font = FONT(58, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 280, 80); return c; };

// ---------- materials ----------
const MM = {
  grass: texM(grassTex('#7a9a44', '#688636'), 12, 12), dirt: toon({ color: '#b09068' }), sky: toon({ color: '#aed8ee' }),
  barn: texM(plankTex('#b23a32', '#8a2a24'), 5, 4), barnRoof: toon({ color: '#5a4238' }), barnTrim: toon({ color: '#e8e0cc' }), barnDoor: toon({ color: '#7a2a24' }),
  coop: toon({ color: '#9a7a4a' }), coopRoof: toon({ color: '#6a4a2e' }), fence: toon({ color: '#d8cdb0' }), straw: toon({ color: '#d8b24a' }), stump: toon({ map: clampTex(woodTex('#8a6238')) }), stumpTop: toon({ color: '#a8824a' }),
  axe: toon({ color: '#9aa0a4' }), axeH: toon({ color: '#7a5a38' }), tree: toon({ color: '#4a7a3a' }), trunk: toon({ color: '#5a4030' }),
  feather: toon({ color: '#f0ead8' }), featherD: toon({ color: '#d8cfb2' }), beak: toon({ color: '#e0a23a' }), comb: toon({ color: '#c83a34' }), leg: toon({ color: '#e0a23a' }), eyeW: toon({ color: '#2a2018' }), stub: toon({ color: '#e0b8a0' }),
  // care
  hfloor: texM(woodTex('#9a7040'), 8, 8), hwall: texM(wallTex('#c8b488', '#b09868'), 4, 4), table: toon({ color: '#8a6038' }), chair: toon({ color: '#6a4a2e' }), dropper: toon({ color: '#cfe0e8' }), dropBulb: toon({ color: '#d85a5a' }), bowl: toon({ color: '#d8d2c2' }),
  // show
  sfloor: texM(grassTex('#9a8a6a', '#8a7a5a'), 10, 10), swall: toon({ color: '#caddea' }), stage: toon({ color: '#8a4a3a' }), stageT: toon({ color: '#a85a44' }), curtain: toon({ color: '#9a2a3a' }),
  bunt1: toon({ color: '#c23a3a' }), bunt2: toon({ color: '#e8e2d2' }), bunt3: toon({ color: '#3a5a9a' }), pedestal: toon({ color: '#b8a888' }), mag: toon({ map: clampTex(magTex()) }), cash: toon({ color: '#5a9a5a' }), coin: toon({ color: '#e0c24a' }),
  glowW: toon({ map: clampTex(glowTex('rgba(255,244,210,0.95)')), transparent: true, side: THREE.DoubleSide }),
  glowSun: toon({ map: clampTex(glowTex('rgba(255,250,220,0.9)')), transparent: true, side: THREE.DoubleSide }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n);
const cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg)) }), x, y, z, ry, parent);
const bill = (w, h, mat, x, y, z, parent = world) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.userData.ndSkip = true; parent.add(m); clouds.push(m); return m; };
const tree = (x, z, s, parent) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.4 * s, 0.5 * s, 3 * s, 8), MM.trunk, 0, 1.5 * s, 0, g); for (let i = 0; i < 3; i++) ball(2.0 * s - i * 0.3, MM.tree, 0, (3.4 + i * 1.0) * s, 0, g); return g; };
/** a stylized chicken with a detachable head (stub shows when headless) */
const chicken = (s, parent) => {
  const g = grp(0, 0, 0, 0, parent);
  ball(0.85 * s, MM.feather, 0, 1.4 * s, 0, g, 1.0, 1.25, 1.1);                                  // body
  const tail = grp(-0.75 * s, 2.1 * s, 0, 0, g); g.userData.tail = tail;
  for (let i = 0; i < 5; i++) { const m = put(tbox(0.12 * s, 1.3 * s, 0.5 * s, 1), MM.featherD, 0, 0.55 * s, (i - 2) * 0.17 * s, tail); m.rotation.z = 0.6 + (i - 2) * 0.04; }
  for (const sz of [-0.82, 0.82]) ball(0.5 * s, MM.featherD, 0.12 * s, 1.35 * s, sz * s, g, 0.6, 1.1, 0.5);    // wings
  for (const lz of [-0.28, 0.28]) { put(cyl(0.07 * s, 0.07 * s, 0.95 * s, 6), MM.leg, 0.18 * s, 0.48 * s, lz * s, g); put(tbox(0.42 * s, 0.07 * s, 0.5 * s, 1), MM.leg, 0.32 * s, 0.03 * s, lz * s, g); }
  const head = grp(0.7 * s, 2.35 * s, 0, 0, g); g.userData.head = head;
  put(cyl(0.16 * s, 0.2 * s, 0.6 * s, 8), MM.feather, 0, -0.35 * s, 0, head).rotation.z = 0.3;               // neck
  ball(0.38 * s, MM.feather, 0, 0, 0, head);                                                                  // head
  put(cone(0.14 * s, 0.4 * s, 6), MM.beak, 0.4 * s, -0.02 * s, 0, head).rotation.z = -Math.PI / 2;            // beak
  for (let i = 0; i < 3; i++) ball(0.13 * s, MM.comb, -0.08 * s + i * 0.13 * s, 0.36 * s, 0, head, 1, 1.2, 0.6);  // comb
  ball(0.1 * s, MM.comb, 0.28 * s, -0.28 * s, 0, head, 0.8, 1.2, 0.6);                                        // wattle
  for (const sz of [-0.2, 0.2]) ball(0.055 * s, MM.eyeW, 0.24 * s, 0.1 * s, sz * s, head);                    // eyes
  const stub = put(cyl(0.17 * s, 0.22 * s, 0.4 * s, 8), MM.stub, 0.45 * s, 2.15 * s, 0, g); g.userData.stub = stub; stub.visible = false;
  g.userData.s = s; return g;
};

// ================= FARM (x 0) =================
land(-50, 50, MM.grass, -6, 80);
{ const g = grp(0, 0, 0);
  plane(120, 50, MM.sky, 0, 22, -38, 0, g);
  tree(-22, -24, 1.3, g); tree(24, -22, 1.1, g);
  // the red barn
  const bn = grp(-13, 0, -16, 0, g); put(tbox(14, 12, 10, 1), MM.barn, 0, 6, 0, bn); put(cone(10.5, 5, 4), MM.barnRoof, 0, 14.3, 0, bn).rotation.y = Math.PI / 4; put(tbox(4.5, 8, 0.4, 1), MM.barnDoor, 0, 4, 5.1, bn); put(tbox(0.5, 8, 0.5, 1), MM.barnTrim, 0, 4, 5.2, bn); put(tbox(4.5, 0.5, 0.5, 1), MM.barnTrim, 0, 8, 5.2, bn);
  // a chicken coop + fence + hay
  const cp = grp(12, 0, -14, 0, g); put(tbox(6, 4, 4, 1), MM.coop, 0, 2, 0, cp); put(cone(4, 2, 4), MM.coopRoof, 0, 5, 0, cp).rotation.y = Math.PI / 4; put(tbox(1.6, 2, 0.3, 1), MM.barnDoor, 0, 1.4, 2.1, cp);
  for (let i = -8; i <= 8; i++) put(tbox(0.3, 2.2, 0.3, 1), MM.fence, i * 2.2, 1.1, -10, g); put(tbox(36, 0.25, 0.25, 1), MM.fence, 0, 1.8, -10, g); put(tbox(36, 0.25, 0.25, 1), MM.fence, 0, 1.0, -10, g);
  for (let i = 0; i < 3; i++) put(cyl(0.9, 1.0, 1.3, 10), MM.straw, -20 + i * 2.5, 0.65, -6, g);
  // the chopping stump
  const stG = grp(2, 0, -6, 0, g); world.userData.stump = stG; put(cyl(0.9, 1.0, 1.4, 12), MM.stump, 0, 0.7, 0, stG); put(cyl(0.9, 0.9, 0.12, 12), MM.stumpTop, 0, 1.4, 0, stG);
  // the axe stuck in the stump (toggled out during the swing)
  const ax = grp(0.3, 1.5, 0.3, 0, stG); world.userData.axe = ax; put(cyl(0.06, 0.06, 2.2, 8), MM.axeH, 0, 1.1, 0, ax).rotation.z = 0.3; put(tbox(0.7, 0.5, 0.12, 1), MM.axe, 0.6, 2.1, 0, ax).rotation.z = 0.3;
  // a few static background hens
  for (let i = 0; i < 3; i++) { const h = grp(16 + i * 2, 0, -8 + (i % 2) * 2, 0.5 * i, g); ball(0.4, MM.feather, 0, 0.6, 0, h, 1, 1.2, 1.1); ball(0.18, MM.feather, 0.35, 1.0, 0, h); put(cone(0.07, 0.2, 5), MM.beak, 0.5, 0.98, 0, h).rotation.z = -Math.PI / 2; }
  // Mike - the hero chicken (headed at first)
  world.userData.chicken = chicken(0.85, g);
  // a feather puff for the chop
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: '#f4eedd', transparent: true, opacity: 0, fog: false })); m.userData.ndSkip = true; g.add(m); puff.push({ m, vx: Math.cos(i) * 0.06, vy: 0.05 + (i % 3) * 0.02, vz: Math.sin(i) * 0.06 }); }
}

// ================= CARE (x 300) =================
const HX = 300;
land(HX - 40, HX + 40, MM.hfloor, -6, 60);
{ const g = grp(HX, 0, 0);
  plane(60, 30, MM.hwall, 0, 14, -18, 0, g); plane(40, 30, MM.hwall, -24, 14, 0, Math.PI / 2, g); plane(40, 30, MM.hwall, 24, 14, 0, -Math.PI / 2, g);
  plane(7, 8, MM.glowW, 12, 12, -17.7, 0, g); put(tbox(8, 0.5, 0.5, 1), MM.table, 12, 16.3, -17.5, g);
  // a table where Mike is fed
  const tb = grp(0, 0, -9, 0, g); world.userData.careTable = tb; put(tbox(6, 0.35, 3.2, 1), MM.table, 0, 2.3, 0, tb); for (const sx of [-2.5, 2.5]) for (const sz of [-1.2, 1.2]) put(tbox(0.4, 2.3, 0.4, 1), MM.chair, sx, 1.15, sz, tb);
  put(cyl(0.5, 0.4, 0.3, 12), MM.bowl, -2, 2.6, 0.6, tb);
  // the eyedropper (held near Mike's neck in the feeding shots)
  const dr = grp(1.2, 3.4, 0.4, 0, tb); world.userData.dropper = dr; dr.visible = false; put(cyl(0.08, 0.08, 1.0, 8), MM.dropper, 0, 0, 0, dr).rotation.z = 0.7; put(new THREE.SphereGeometry(0.22, 10, 8), MM.dropBulb, 0.33, 0.33, 0, dr);
  bill(7, 7, MM.glowW, 12, 11, -17.3, g);
}

// ================= SHOW / FESTIVAL (x 600) =================
const SX = 600;
land(SX - 45, SX + 45, MM.sfloor, -6, 70);
{ const g = grp(SX, 0, 0);
  plane(90, 40, MM.swall, 0, 18, -22, 0, g);
  // a banner that switches text (MIRACLE MIKE -> MIKE FESTIVAL) via two toggled signs
  world.userData.bannerShow = signPlane(22, 4, 'MIRACLE MIKE', '#7a1e2a', '#f4e4b0', 0, 15, -21.6, 0, g);
  world.userData.bannerFest = signPlane(24, 4.4, 'MIKE FESTIVAL', '#1e4a7a', '#f4e4b0', 0, 15, -21.5, 0, g); world.userData.bannerFest.visible = false;
  // bunting swags
  for (let s = -1; s <= 1; s++) { for (let i = 0; i <= 8; i++) { const u = i / 8, xx = s * 15 - 7 + u * 14, yy = 22 - Math.sin(u * Math.PI) * 2; put(cone(0.5, 0.9, 4), [MM.bunt1, MM.bunt2, MM.bunt3][i % 3], xx, yy, -21, g).rotation.x = Math.PI; } }
  // a little stage with a curtain + a pedestal for Mike
  const st = grp(0, 0, -10, 0, g); put(tbox(16, 3, 8, 1), MM.stage, 0, 1.5, 0, st); put(tbox(16.4, 0.4, 8.4, 1), MM.stageT, 0, 3.2, 0, st);
  put(tbox(16, 9, 0.6, 1), MM.curtain, 0, 8, -3.6, st); put(cyl(1.4, 1.6, 2.2, 14), MM.pedestal, 0, 4.4, 0, st); world.userData.pedTop = put(cyl(1.5, 1.5, 0.3, 14), MM.pedestal, 0, 5.6, 0, st);
  // a giant magazine cover on an easel (magazines beat)
  const mg = grp(13, 0, -10, -0.4, g); world.userData.magazine = mg; mg.visible = false; put(cyl(0.12, 0.12, 6, 6), MM.trunk, -1.4, 3, 0.4, mg).rotation.z = 0.2; put(cyl(0.12, 0.12, 6, 6), MM.trunk, 1.4, 3, 0.4, mg).rotation.z = -0.2; put(tbox(4, 5.2, 0.2, 1), MM.mag, 0, 5, 0.3, mg);
  // a pile of cash (fortune beat)
  const cashG = grp(-13, 0, -8, 0, g); world.userData.cash = cashG; cashG.visible = false; for (let i = 0; i < 5; i++) put(tbox(2.2, 0.4, 1.2, 1), MM.cash, (i % 2) * 0.3, 0.3 + i * 0.4, 0, cashG); for (let i = 0; i < 4; i++) put(cyl(0.5, 0.5, 0.15, 12), MM.coin, 1.6, 0.12 + i * 0.16, 0.6, cashG);
  // crowd billboards
  world.userData.crowd = [];
  for (let i = 0; i < 7; i++) { const cc = ['#3a5a8a', '#8a3a4a', '#4a6a4a', '#6a4a7a', '#8a6a3a', '#3a6a7a', '#7a5a3a'][i]; const m = bill(3, 6, toon({ color: cc }), -14 + i * 4.6, 3, 2 + (i % 2) * 1.5, g); m.visible = false; world.userData.crowd.push(m); }
}

// ---------- motes ----------
{ const r = P.rng(9); for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.2, fog: false })); m.userData.ndSkip = true; scene.add(m); motes.push({ m, bx: [0, HX, SX][i % 3], x: (r() - 0.5) * 34, y: 2 + r() * 16, z: -8 + r() * 10, sp: 0.2 + r() * 0.3, ph: r() * 7 }); } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30; const t = f / 30, U = world.userData, ch = U.chicken;
  // CHICKEN placement + head toggle. Headed before the chop (~f397); headless after.
  if (ch) {
    const headed = f >= 143 && f < 400; if (ch.userData.head) ch.userData.head.visible = headed; if (ch.userData.stub) ch.userData.stub.visible = !headed;
    // position by scene
    let px = 3.6, pz = -5.4, py = 0, ry = -0.5;                   // on the ground beside the stump at the farm
    if (f >= 815 && f < 1118) { px = HX + 1.5; pz = -8.6; py = 2.47; ry = -0.4; }   // on the care table
    else if (f >= 1118) { px = SX; pz = -10; py = 5.75; ry = -0.3; }                 // on the show pedestal
    ch.position.set(px, py, pz); ch.rotation.y = ry;
    // life: body bob, tail sway, wing flap; a comic "crow" tilt at 720-772; headless stumble while walking
    const bob = (f >= 519 && f < 773) ? 0.12 * Math.abs(Math.sin(t * 6)) : 0.05 * Math.abs(Math.sin(t * 3));
    ch.position.y = py + bob;
    if (ch.userData.tail) ch.userData.tail.rotation.z = 0.6 + Math.sin(t * 5) * 0.12;
    const crow = f >= 720 && f < 772 ? Math.sin((f - 720) * 0.4) * 0.3 : 0;
    ch.rotation.z = crow + ((f >= 576 && f < 773) ? Math.sin(t * 6) * 0.05 : 0);
  }
  // the chop: hide the axe after the swing, burst the feather puff
  if (U.axe) U.axe.visible = f < 300 || (f >= 300 && f < 340);   // axe present, then swung away (hidden from stump)
  for (let i = 0; i < puff.length; i++) { const p = puff[i]; const on = f >= 397 && f < 470; p.m.material.opacity = on ? clamp01(1 - R(f, 397, 470)) * 0.9 : 0; if (on) { const k = f - 397; p.m.position.set(3.6 + p.vx * k, 3.2 + p.vy * k - 0.004 * k * k, -5.4 + p.vz * k); p.m.rotation.z = k * 0.1; } }
  // CARE: the eyedropper appears during feeding (930-1024)
  if (U.dropper) U.dropper.visible = f >= 930 && f < 1024;
  // SHOW/FESTIVAL: banner switch, props, crowd
  if (U.bannerShow) U.bannerShow.visible = f >= 1118 && f < 1366;
  if (U.bannerFest) U.bannerFest.visible = f >= 1366;
  if (U.magazine) U.magazine.visible = f >= 1204 && f < 1306;
  if (U.cash) U.cash.visible = f >= 1253 && f < 1366;
  if (U.crowd) for (let i = 0; i < U.crowd.length; i++) U.crowd[i].visible = f >= 1118;
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; s.m.position.set(s.bx + s.x + Math.sin(t * s.sp + s.ph) * 1.2, s.y + Math.cos(t * s.sp + s.ph) * 0.8, s.z); }
}
