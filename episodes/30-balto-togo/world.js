// ================= 30 Balto & Togo (1925 serum run to Nome): the dog who did the most vs the dog who got the fame =================
// Replaces the engine's example world (see tools/patch_engine.py). Snow/ground at y 0. EVERY stage call passes its group g as parent.
// TOWN  at x 0:   Nome - snowbound log town, a warm-lit sick child's window, a grounded biplane, and Balto's team pulling in.
// TRAIL at x 300: the frozen wilderness / Norton Sound sea ice - pines, mountains, cracks, and the relay team led by Togo.
// FAME  at x 600: a plaza with a tall bronze statue of Balto on a pedestal, newspapers, and little Togo sitting in the snow.
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const R = (f, a, b) => clamp01((f - a) / (b - a));
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
let clouds = [], motes = [], dogs = [], cracks = null;
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#8ab0c4') }, shal: { value: new THREE.Color('#cfe4ee') }, glint: { value: new THREE.Color('#fff') } };

// ---------- textures ----------
const snowTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#eef2f6'; g.fillRect(0, 0, 256, 256); const r = P.rng(4);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,215,230,0.4)' : 'rgba(255,255,255,0.6)'; g.fillRect(r() * 256, r() * 256, 3, 3); } return c; };
const iceTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#cfe0ea'; g.fillRect(0, 0, 256, 256); const r = P.rng(7); g.strokeStyle = 'rgba(120,160,185,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 16; i++) { g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } return c; };
const woodTex = (base) => { const [c, g] = cv2(128, 128); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,25,12,0.4)'; g.lineWidth = 2; for (let y = 8; y < 128; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return c; };
const winTex = () => { const [c, g] = cv2(64, 64); g.fillStyle = '#ffd98a'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#7a5a2a'; g.lineWidth = 5; g.strokeRect(2, 2, 60, 60); g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32); g.stroke(); return c; };
const paperTex = (head) => { const [c, g] = cv2(256, 320); g.fillStyle = '#eceae2'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#1a1a1a'; g.font = FONT(30, '900'); g.textAlign = 'center'; g.fillText('THE DAILY', 128, 40); g.font = FONT(44, '900'); g.fillText(head, 128, 96);
  g.strokeStyle = '#888'; g.lineWidth = 2; for (let y = 140; y < 300; y += 16) { g.beginPath(); g.moveTo(20, y); g.lineTo(236, y); g.stroke(); } g.fillStyle = '#b0b0a8'; g.fillRect(40, 150, 176, 90); return c; };
const signTex = (text, bg, fg, sub) => { const [c, g] = cv2(512, 256); g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 9; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg; g.font = FONT(sub ? 48 : 70, '900'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, sub ? 92 : 128); if (sub) { g.font = FONT(30, 'bold'); g.fillText(sub, 256, 168); } return c; };
const flakeTex = () => { const [c, g] = cv2(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c; };
const cloudTex = () => { const [c, g] = cv2(128, 80); const gr = g.createRadialGradient(64, 42, 4, 64, 42, 60); gr.addColorStop(0, 'rgba(236,240,246,0.9)'); gr.addColorStop(0.7, 'rgba(236,240,246,0.5)'); gr.addColorStop(1, 'rgba(236,240,246,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 80); return c; };

// ---------- materials ----------
const MM = {
  snow: texM(snowTex(), 16, 16), ice: texM(iceTex(), 8, 8), snowM: toon({ color: '#eef2f6' }),
  wood: texM(woodTex('#6a4a2e'), 2, 2), woodD: toon({ color: '#4a3420' }), roof: toon({ color: '#e8eef2' }), roofD: toon({ color: '#9aa8b2' }),
  win: toon({ map: clampTex(winTex()) }), winDark: toon({ color: '#3a4a58' }), door: toon({ color: '#5a3e24' }),
  pine: toon({ color: '#2f5a44' }), pineSnow: toon({ color: '#e6eef2' }), trunk: toon({ color: '#5a4026' }), mtn: toon({ color: '#b8c6d2' }), mtnSnow: toon({ color: '#f2f6fa' }),
  coatG: toon({ color: '#8a8e96' }), coatD: toon({ color: '#3a3a40' }), coatB: toon({ color: '#6a4a30' }), furW: toon({ color: '#eef0f2' }), nose: toon({ color: '#2a2a2e' }), tongue: toon({ color: '#c85a5a' }),
  sledW: toon({ color: '#7a5636' }), sledD: toon({ color: '#4a3420' }), rope: toon({ color: '#9a8a66' }), serum: toon({ color: '#8a2a2a' }), serumLid: toon({ color: '#d8c070' }),
  plane: toon({ color: '#9a3a3a' }), planeD: toon({ color: '#6a2626' }), metal: toon({ color: '#9aa0a8' }),
  bronze: toon({ color: '#9a7a3a' }), bronzeD: toon({ color: '#6a5222' }), stone: toon({ color: '#b8b2a6' }), stoneD: toon({ color: '#8a8478' }), plaque: toon({ color: '#c8a24a' }),
  paper: toon({ map: clampTex(paperTex('HERO DOG')) }), clap: toon({ color: '#1a1a1a' }), clapW: toon({ color: '#f0f0f0' }),
  flake: toon({ map: clampTex(flakeTex()), transparent: true, side: THREE.DoubleSide }), cloud: toon({ map: clampTex(cloudTex()), transparent: true, side: THREE.DoubleSide }),
  hedge: toon({ color: '#3a5a46' }), rail: toon({ color: '#4a4e56' }), bldg: toon({ color: '#9aa2ac' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, parent = world, sx = 1, sy = 1, sz = 1) => { const m = put(new THREE.SphereGeometry(r, 14, 10), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const land = (x0, x1, mat, z, d) => put(tbox(x1 - x0, 2, d, 3), mat, (x0 + x1) / 2, -1.001, z);
const signPlane = (w, h, text, bg, fg, sub, x, y, z, ry = 0, parent = world) => plane(w, h, toon({ map: clampTex(signTex(text, bg, fg, sub)) }), x, y, z, ry, parent);

/** a pine tree (snow-capped cone stack) */
const pine = (x, z, parent, s = 1) => { const g = grp(x, 0, z, 0, parent); g.scale.setScalar(s); put(cyl(0.4, 0.4, 2, 6), MM.trunk, 0, 1, 0, g);
  for (let i = 0; i < 3; i++) { put(cyl(2.2 - i * 0.6, 0, 2.4, 8), MM.pine, 0, 2.6 + i * 1.7, 0, g); put(cyl((2.2 - i * 0.6) * 0.5, 0, 0.8, 8), MM.pineSnow, 0, 3.5 + i * 1.7, 0, g); } return g; };

/** a stylized husky. face: +1 looks toward +x, -1 toward -x. If run, its legs are animated. coat: body colour. returns the group. */
const husky = (x, z, parent, s, coat, face = -1, run = true, mat = null) => {
  const g = grp(x, 0, z, 0, parent); g.scale.setScalar(s);
  const C = mat || toon({ color: coat }), Wm = mat || MM.furW, N = mat || MM.nose;
  ball(0.62, C, 0, 1.5, 0, g, 2.1, 0.92, 1.05);                       // body (slimmer)
  ball(0.46, Wm, face * 0.95, 1.3, 0, g, 1.1, 0.95, 0.85);            // chest/belly (white)
  const neck = ball(0.36, C, face * 1.3, 1.85, 0, g, 1.0, 1.15, 0.9);
  const head = grp(face * 1.75, 2.1, 0, 0, g);
  ball(0.46, C, 0, 0, 0, head, 1.05, 1.0, 0.92);                       // head
  ball(0.3, Wm, face * 0.42, -0.14, 0, head, 1.3, 0.75, 0.78);        // muzzle
  ball(0.12, N, face * 0.72, -0.06, 0, head);                          // nose
  for (const sz of [-1, 1]) { put(cyl(0.17, 0, 0.42, 4), C, face * -0.12, 0.44, sz * 0.24, head); put(cyl(0.08, 0, 0.26, 4), Wm, face * -0.12, 0.5, sz * 0.24, head); }  // ears
  for (const sz of [-1, 1]) ball(0.075, N, face * 0.34, 0.08, sz * 0.2, head);  // eyes
  const legs = [];
  for (const [lx, lz, ph] of [[face * 0.95, 0.32, 0], [face * 0.95, -0.32, Math.PI], [face * -0.85, 0.32, Math.PI], [face * -0.85, -0.32, 0]]) {
    const lg = grp(lx, 1.02, lz, 0, g); put(tbox(0.24, 1.05, 0.24, 1), C, 0, -0.52, 0, lg); put(cyl(0.16, 0.16, 0.12, 6), Wm, 0, -1.0, 0.05, lg); legs.push({ g: lg, ph }); }
  put(cyl(0.2, 0.05, 1.0, 6), C, face * -1.6, 2.0, 0, g).rotation.z = face * 1.0;  // curled tail
  g.userData.legs = legs; g.userData.y0 = 0;
  if (run) dogs.push(g);
  return g;
};

/** a sled with a musher-less basket + the serum box. returns the group (the musher is a bbPerson placed by story). */
const sled = (x, z, parent, s = 1, face = -1) => { const g = grp(x, 0, z, 0, parent); g.scale.setScalar(s);
  for (const sz of [-0.7, 0.7]) { put(tbox(4, 0.18, 0.2, 1), MM.sledD, 0, 0.25, sz, g); put(cyl(0.1, 0.1, 0.5, 6), MM.sledD, face * -1.6, 0.5, sz, g); }  // runners + uprights
  put(tbox(3, 0.25, 1.7, 1), MM.sledW, 0, 0.9, 0, g);                 // bed
  put(tbox(0.2, 1.2, 1.7, 1), MM.sledW, face * -1.7, 1.5, 0, g);      // handlebar back
  for (const sz of [-0.8, 0.8]) put(cyl(0.08, 0.08, 1.3, 6), MM.sledW, face * -1.7, 1.6, sz, g);
  put(tbox(1.1, 0.7, 1.0, 1), MM.serum, 0.4, 1.3, 0, g); put(tbox(1.15, 0.2, 1.05, 1), MM.serumLid, 0.4, 1.75, 0, g);  // serum crate
  return g;
};

/** a whole team: a sled + N huskies in a gangline running toward `face`. */
const team = (x, z, parent, n, s, face = -1) => { const g = grp(x, 0, z, 0, parent);
  sled(0, 0, g, s, face);
  const coats = ['#8a8e96', '#6a4a30', '#3a3a40', '#9aa4ae', '#7a6a58'];
  for (let i = 0; i < n; i++) { const dx = face * (2.6 + i * 2.3); husky(dx, (i % 2 ? 0.5 : -0.5), g, s * 0.9, coats[i % coats.length], face, true);
    put(cyl(0.05, 0.05, 2.0, 5), MM.rope, dx - face * 1.1, 1.3, i % 2 ? 0.4 : -0.4, g).rotation.z = Math.PI / 2; }  // gangline segments
  return g;
};

// ================= TOWN (x 0) =================
flat(200, 160, MM.snow, 0, 0.01, -40);
{ const g = grp(0, 0, 0);
  // a row of log cabins along the back
  const cabin = (cx, cz, lit, par) => { const b = grp(cx, 0, cz, 0, par); put(tbox(8, 6, 7, 2), MM.wood, 0, 3, 0, b); put(tbox(9, 1.2, 8, 1), MM.roofD, 0, 6.4, 0, b);
    put(tbox(9.2, 1.4, 4.4, 1), MM.roof, 0, 7.0, 2, b).rotation.x = -0.5; put(tbox(9.2, 1.4, 4.4, 1), MM.roof, 0, 7.0, -2, b).rotation.x = 0.5;
    plane(2.2, 2.2, lit ? MM.win : MM.winDark, -2, 3.4, 3.55, 0, b); plane(2.2, 2.2, lit ? MM.win : MM.winDark, 2, 3.4, 3.55, 0, b); put(tbox(2, 3.6, 0.3, 1), MM.door, 0, 1.8, 3.55, b); return b; };
  cabin(-22, -18, false, g); cabin(-11, -20, true, g); cabin(12, -19, false, g); cabin(24, -17, true, g);
  // a church with a steeple
  const ch = grp(0, 0, -22, 0, g); put(tbox(7, 8, 9, 2), MM.wood, 0, 4, 0, ch); put(tbox(3.4, 5, 3.4, 1), MM.wood, 0, 9, 2.5, ch); put(cyl(2.4, 0, 4, 4), MM.roofD, 0, 13, 2.5, ch);
  plane(1.6, 2.6, MM.winDark, 0, 5, 4.55, 0, ch); put(tbox(0.4, 2, 0.4, 1), MM.roof, 0, 15.6, 2.5, ch); put(tbox(1.4, 0.4, 0.4, 1), MM.roof, 0, 15.0, 2.5, ch);
  // the sick child's warm window, closer (a small silhouette)
  const house = grp(-30, 0, -6, 0.5, g); put(tbox(7, 6, 6, 2), MM.wood, 0, 3, 0, house); put(tbox(8, 1.2, 7, 1), MM.roofD, 0, 6.4, 0, house);
  put(tbox(8.2, 1.4, 4, 1), MM.roof, 0, 7, 1.8, house).rotation.x = -0.5; put(tbox(8.2, 1.4, 4, 1), MM.roof, 0, 7, -1.8, house).rotation.x = 0.5;
  plane(2.8, 2.8, MM.win, 0, 3.6, 3.05, 0, house); ball(0.5, MM.coatD, -0.5, 3.4, 2.9, house, 0.8, 1.3, 0.4); ball(0.4, MM.coatD, -0.5, 4.3, 2.9, house, 0.9, 0.9, 0.4);  // child silhouette
  // a grounded biplane under snow (no planes)
  const pl = grp(26, 0, 4, -0.4, g); put(tbox(5, 1.2, 1.4, 2), MM.plane, 0, 1.4, 0, pl); put(cyl(0.7, 0.4, 1.4, 8), MM.planeD, 2.6, 1.6, 0, pl).rotation.z = Math.PI / 2;
  put(tbox(6.5, 0.2, 1.6, 1), MM.plane, -0.3, 2.3, 0, pl); put(tbox(6.5, 0.2, 1.6, 1), MM.plane, -0.3, 1.0, 0, pl); for (const sz of [-0.6, 0.6]) put(tbox(0.2, 1.3, 0.2, 1), MM.metal, 0.4, 1.65, sz, pl);
  put(tbox(1.8, 1.2, 0.2, 1), MM.plane, -3.2, 2.0, 0, pl); put(tbox(0.2, 1.0, 1.6, 1), MM.plane, -3.2, 1.9, 0, pl); put(tbox(6, 0.5, 2, 1), MM.roof, -0.3, 0.4, 0, pl);  // snow heaped on it
  // Balto's arriving team (runs in from the left toward the town)
  world.userData.townTeam = team(-6, 8, g, 3, 1.0, 1);
  // a couple of townsfolk waiting
}

// ================= TRAIL / SEA ICE (x 300) =================
const CX = 300;
flat(200, 160, MM.ice, CX, 0.01, -40);
flat(120, 70, MM.snow, CX + 40, 0.02, -62);                           // snowy far shore
{ const g = grp(CX, 0, 0);
  for (let i = 0; i < 7; i++) pine(-50 + i * 16 + (i % 2) * 6, -40 - (i % 3) * 6, g, 1.2 + (i % 2) * 0.5);  // far shore pines
  for (let i = 0; i < 5; i++) { put(cyl(10 - i, 0, 16, 5), MM.mtn, -40 + i * 22, 2, -70, g); put(cyl((10 - i) * 0.45, 0, 5, 5), MM.mtnSnow, -40 + i * 22, 12, -70, g); }  // mountains
  // pressure ridges / ice chunks
  for (let i = 0; i < 6; i++) { const r = P.rng(i + 3); put(tbox(2 + r() * 2, 1 + r() * 1.5, 1.5, 2), MM.snowM, -30 + i * 11, 0.6, -6 - r() * 8, g).rotation.y = r(); }
  // the cracks in the sea ice (dark jagged lines), toggled for Togo's beat
  const ck = grp(0, 0, 0, 0, g); world.userData.cracks = ck;
  const mkCrack = (x0, z0) => { let x = x0, z = z0; for (let k = 0; k < 6; k++) { const nx = x + (P.rng(k + x0)() - 0.5) * 6, nz = z + 2.5; put(tbox(0.4, 0.05, 2.6, 1), MM.winDark, (x + nx) / 2, 0.08, (z + nz) / 2, ck).rotation.y = Math.atan2(nx - x, nz - z); x = nx; z = nz; } };
  mkCrack(-6, -14); mkCrack(5, -16); mkCrack(-1, -20);
  // the relay team on the ice, led by Togo (runs toward -x)
  world.userData.trailTeam = team(8, 2, g, 3, 1.0, -1);
}

// ================= FAME (x 600) =================
const FX0 = 600;
flat(160, 120, MM.snow, FX0, 0.01, -36);
{ const g = grp(FX0, 0, 0);
  // a park railing + hedges + distant NY buildings
  for (let i = 0; i < 6; i++) put(tbox(6 + (i % 3) * 3, 16 + (i % 4) * 8, 6, 2), MM.bldg, -40 + i * 16, 8, -40, g);
  put(tbox(70, 1.4, 1.4, 1), MM.rail, 0, 2.6, -16, g); for (let i = -6; i <= 6; i++) put(cyl(0.12, 0.12, 2.6, 6), MM.rail, i * 5, 1.3, -16, g);
  put(tbox(70, 2.2, 2.2, 2), MM.hedge, 0, 1.1, -18, g);
  // the tall pedestal + bronze statue of Balto (proud stance)
  const ped = grp(0, 0, -6, 0, g); put(tbox(6, 7, 5, 2), MM.stone, 0, 3.5, 0, ped); put(tbox(7, 1, 6, 1), MM.stoneD, 0, 7.4, 0, ped); put(tbox(7, 1, 6, 1), MM.stoneD, 0, 0.5, 0, ped);
  plane(4, 1.6, MM.plaque, 0, 4.2, 2.55, 0, ped); signPlane(3.6, 1.2, 'BALTO', '#6a5222', '#e8d8a0', '', 0, 4.2, 2.57, 0, ped);
  husky(0, 0, ped, 1.6, '#9a7a3a', -1, false, MM.bronze).position.y = 8.2;                     // bronze Balto on top
  // little real Togo sitting in the snow at the base, looking up
  const tg = husky(7, 6, g, 0.95, '#8a8e96', -1, false); tg.rotation.x = 0.25; world.userData.togo = tg;
  // a newspaper + a film clapperboard prop (headlines, the movie)
  const np = grp(-10, 0, 7, 0.3, g); world.userData.news = np; put(tbox(0.2, 3.4, 2.8, 1), MM.paper, 0, 2.2, 0, np).rotation.y = Math.PI / 2;
  const cl = grp(11, 0, 8, -0.4, g); world.userData.clap = cl; put(tbox(2.4, 1.8, 0.2, 1), MM.clap, 0, 1.2, 0, cl); put(tbox(2.4, 0.5, 0.25, 1), MM.clapW, 0, 2.3, 0, cl).rotation.z = 0.3;
}

// ---------- snow (falling flakes across all stages) ----------
{ const r = P.rng(11); for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), MM.flake); m.userData.ndSkip = true; scene.add(m);
  motes.push({ m, bx: 300 * (i % 3), x: (r() - 0.5) * 100, y: r() * 36, z: -10 + (r() - 0.5) * 40, sp: 0.5 + r() * 0.5, ph: r() * 7, dr: (r() - 0.5) * 2 }); } }
// a few soft sky clouds (billboards)
for (let i = 0; i < 5; i++) { const r = P.rng(i + 5); const m = new THREE.Mesh(new THREE.PlaneGeometry(30 + r() * 16, 14 + r() * 6), MM.cloud); m.userData.ndSkip = true; m.position.set(300 * (i % 3) + (r() - 0.5) * 80, 30 + r() * 12, -70); scene.add(m); clouds.push(m); }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const t = f / 30, U = world.userData;
  // dog legs + body bob (running gait)
  for (const d of dogs) { const legs = d.userData.legs; for (const L of legs) L.g.rotation.z = Math.sin(t * 10 + L.ph) * 0.6; d.position.y = d.userData.y0 + Math.abs(Math.sin(t * 10)) * 0.12; }
  // cracks appear during Togo's sea-ice beat
  if (U.cracks) U.cracks.visible = f >= 809 && f < 1050;
  // snow fall
  for (let i = 0; i < motes.length; i++) { const s = motes[i]; let y = 36 - (((t * s.sp + s.ph) * 6) % 40); s.m.position.set(s.bx + s.x + Math.sin(t * 0.6 + s.ph) * s.dr, y, s.z); }
  // clouds billboarded by engine
}
