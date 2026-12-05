// ================= 15 The Great Molasses Flood: Boston's North End, January 1919 =================
// Replaces the engine's example world (see tools/patch_engine.py). Ground level DECK = 0.
// STREET at the origin: Commercial Street, cobbles along z (x -7..7, z 70..-90), brick blocks on the right (fronts at x 9, facing -x),
//   the elevated railway over the right half (columns at x 1.0 and x 6.4 every 9 m, deck y 6.4), brick blocks on the left (fronts at
//   x -9) except the tank yard (z -14..-54). The TANK: centre (-24, 0, -34), radius 13.5, 15 m tall; the harbour beyond (x < -42) with a
//   steamer. A tall ladder leans on the tank at the point that faces the street. The WAVE (S.wave = { z, h }) is a curling brown front
//   across x -40..8 that moves along +z; S.goo leaves the street brown; S.bent buckles one El column; S.today is the street decades
//   later (no tank, a little park, no snow).
// COURT at x -300: a panelled courtroom: back wall z -6, the judge's bench at (-300, 0, -4.2) (top y 1.5, platform y 1.0).
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(1919);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };

// ---------- textures ----------
const cobbleTex = () => { const [c, g] = cv2(256, 256), r = P.rng(3); g.fillStyle = '#6a625a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 21) for (let x = (y / 21) % 2 * 14; x < 256; x += 28) { const l = 120 + r() * 50; g.fillStyle = `rgb(${l},${l - 8},${l - 18})`; g.beginPath(); g.ellipse(x + 13, y + 10, 12, 8.5, 0, 0, 7); g.fill(); }
  return c; };
/** a brick tenement: three floors of windows over a shopfront with a sign */
const brickTex = (sign, col = '#9a4a3a', floors = 3) => { const [c, g] = cv2(512, 640), r = P.rng(sign.length * 7); g.fillStyle = col; g.fillRect(0, 0, 512, 640);
  for (let y = 0; y < 640; y += 10) for (let x = (y / 10) % 2 * 12; x < 512; x += 24) { g.fillStyle = `rgba(${60 + r() * 40},20,10,${0.12 + r() * 0.15})`; g.fillRect(x, y, 22, 8); }
  g.fillStyle = '#d8ccb4'; g.fillRect(0, 14, 512, 16);
  for (let f = 0; f < floors; f++) for (let i = 0; i < 4; i++) { const x = 40 + i * 118, y = 50 + f * 150; g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, y - 10, 72, 118); g.fillStyle = '#2e3a48'; g.fillRect(x, y, 60, 100); g.fillStyle = '#e8dcc8'; g.fillRect(x + 28, y, 4, 100); g.fillRect(x, y + 48, 60, 4);
    if (r() < 0.4) { g.fillStyle = ['#f4eee0', '#c8a8a0', '#a8c0d0'][Math.floor(r() * 3)]; g.fillRect(x + 2, y + 2, 24, 44); } }
  g.fillStyle = '#2a3a2e'; g.fillRect(0, 500, 512, 140); g.fillStyle = '#f2e6c4'; g.fillRect(30, 506, 452, 40); g.fillStyle = '#2a2014'; g.font = FONT(sign.length > 12 ? 30 : 36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 256, 527);
  g.fillStyle = '#3a4a58'; g.fillRect(30, 560, 170, 80); g.fillRect(312, 560, 170, 80); g.fillStyle = '#4a2e1e'; g.fillRect(222, 556, 68, 84);
  return c; };
/** the tank: riveted steel courses with brown leak streaks running down from every seam */
const tankTex = () => { const [c, g] = cv2(2048, 384), r = P.rng(15); g.fillStyle = '#8e949a'; g.fillRect(0, 0, 2048, 384);
  for (let i = 0; i < 6; i++) { const y = i * 64; g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(0, y, 2048, 64); g.fillStyle = 'rgba(40,44,50,.6)'; g.fillRect(0, y, 2048, 3);
    for (let x = (i % 2) * 64; x < 2048; x += 128) g.fillRect(x, y, 3, 64); for (let x = 0; x < 2048; x += 10) { g.fillStyle = 'rgba(50,54,60,.55)'; g.fillRect(x, y + 6, 3, 3); } }
  for (let k = 0; k < 140; k++) { const x = r() * 2048, y = Math.floor(r() * 6) * 64 + 3, len = 40 + r() * 260, w = 5 + r() * 9;
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(70,30,10,.95)'); gr.addColorStop(1, 'rgba(70,30,10,0)'); g.fillStyle = gr; g.fillRect(x, y, w, len); g.beginPath(); g.arc(x + w / 2, y + len * 0.8, w * 0.7, 0, 7); g.fill(); }
  return c; };
const panelTex = () => { const [c, g] = cv2(512, 256), r = P.rng(18); g.fillStyle = '#6a3a1e'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,12,4,${0.2 + r() * 0.3})`; g.fillRect(r() * 512, r() * 256, 4 + r() * 8, 20 + r() * 60); }
  g.fillStyle = 'rgba(20,10,4,.5)'; for (let x = 0; x < 512; x += 12) g.fillRect(x, 8, 4, 4); return c; };
const panelWall = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#e4d6b8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#6a4a2e'; g.fillRect(0, 150, 512, 106);
  g.strokeStyle = 'rgba(30,18,8,.55)'; g.lineWidth = 4; for (let x = 8; x < 512; x += 128) g.strokeRect(x, 162, 112, 82); g.fillStyle = '#4a321e'; g.fillRect(0, 146, 512, 8); return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 256) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, Hh - 28); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const hillHouses = () => { const [c, g] = cv2(512, 256), r = P.rng(9); g.fillStyle = '#8a6a5a'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = 30 + r() * 220, w = 14 + r() * 16; g.fillStyle = ['#a8584a', '#b8705a', '#9a4a3a', '#c89070', '#d8c8b0'][i % 5]; g.fillRect(x, y, w, w * 1.1); g.fillStyle = '#3a3a40'; g.fillRect(x + 3, y + 4, 4, 5); g.fillRect(x + w - 7, y + 4, 4, 5); } return c; };
const sealTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#c8a24a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#e8d090'; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fill();
  g.fillStyle = '#6a4a1e'; g.font = FONT(34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COURT', 128, 110); g.font = FONT(24); g.fillText('SUFFOLK', 128, 150); return c; };
const flagTex = () => { const [c, g] = cv2(384, 256); for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f2ec' : '#b8282b'; g.fillRect(0, i * 256 / 13, 384, 256 / 13 + 1); }
  g.fillStyle = '#2a3a7a'; g.fillRect(0, 0, 160, 138); g.fillStyle = '#f4f2ec'; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(12 + x * 19, 12 + y * 22, 3.4, 0, 7); g.fill(); } return c; };

// ---------- materials ----------
const SIGNS = [['BAKERY', '#9a4a3a'], ['FRUIT & PRODUCE', '#8a4232'], ['GROCERY', '#a85a44'], ['SHOES', '#7a4232'], ['HARDWARE', '#9a5a42'], ['BARBER', '#8a4a3a'], ['SHIP CHANDLER', '#a0503e'], ['TAILOR', '#904838']];
const MM = {
  bricks: SIGNS.map(([s, c]) => toon({ map: clampTex(brickTex(s, c)) })), cobble: texM(cobbleTex(), 7, 80), walk: toon({ color: '#a8a096' }), curb: toon({ color: '#8a847a' }),
  tank: texM(tankTex(), 2, 1), tankTop: toon({ color: '#7a8086' }), paint: toon({ color: '#6a3a1e' }), panel: toon({ map: P.tex(panelTex()), side: THREE.DoubleSide }), panelIn: toon({ color: '#4a2a14' }),
  goo: toon({ color: '#6a3818' }), gooL: toon({ color: '#9a5a26' }), wave: toon({ color: '#6e3816', side: THREE.DoubleSide }), lip: toon({ color: '#b06a30' }), waveL: toon({ color: '#8a4a20' }),
  el: toon({ color: '#3a4a40' }), elD: toon({ color: '#2a342e' }), rail: toon({ color: '#8a8a90' }),
  wood: toon({ color: '#7a5232' }), woodD: toon({ color: '#4a3020' }), woodL: toon({ color: '#b08050' }), iron: toon({ color: '#2a2a30' }), snow: toon({ color: '#f4f6fa' }),
  water: toon({ color: '#3a6a88' }), hull: toon({ color: '#2a2a30' }), hullR: toon({ color: '#8a2a22' }), cabin: toon({ color: '#ece4d4' }), funnel: toon({ color: '#c8a040' }),
  hillH: texM(hillHouses(), 4, 1), hill: toon({ color: '#7a8a6a' }), park: toon({ color: '#6aa24a' }), leaf: toon({ color: '#5c8a3c' }), leaf2: toon({ color: '#4c7a34' }), trunk: toon({ color: '#6a4a32' }),
  court: texM(panelWall(), 3, 1), floor: toon({ color: '#9a7048' }), bench: toon({ color: '#5a3820' }), benchL: toon({ color: '#7a5232' }), seal: toon({ map: clampTex(sealTex()) }), flag: toon({ map: clampTex(flagTex()), side: THREE.DoubleSide }),
  window: toon({ color: '#b8d0e0' }), green: toon({ color: '#3a5a3a' }), lamp: new THREE.MeshBasicMaterial({ color: '#fff2c8' }), hat: toon({ color: '#2a2630' }), cart: toon({ color: '#8a6a3a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
/** a brick block whose front faces +z after ry: width w, height h; a cornice on top */
const front = (x, z, w, h, mat, ry, parent = world, depth = 10) => { const g = grp(x, 0, z, ry, parent); put(tbox(w, h, depth, 2), MM.woodD, 0, h / 2, -depth / 2, g); plane(w, h, mat, 0, h / 2, 0.02, 0, g);
  put(tbox(w + 0.2, 0.4, 0.6, 1), MM.curb, 0, h + 0.1, -0.1, g); return g; };
const tree = (x, z, h = 6, parent = world) => { const g = grp(x, 0, z, 0, parent); put(cyl(0.18, 0.26, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 3; k++) put(new THREE.SphereGeometry(h * (0.2 + rW() * 0.08), 12, 9), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, g); return g; };
const snowBits = [];

// ---------- ground and backdrop ----------
flat(3000, 3000, MM.hill, 0, -0.04, 0);
// the North End climbing the hill behind the right-hand blocks, and Charlestown across the water
{ const h = put(new THREE.SphereGeometry(90, 20, 12), MM.hill, 110, -50, -20, world, { cast: false }); h.scale.z = 1.6; plane(140, 30, MM.hillH, 52, 10, -20, -Math.PI / 2);
  const h2 = put(new THREE.SphereGeometry(140, 20, 12), MM.hill, -260, -110, -160, world, { cast: false }); h2.scale.y = 0.8; plane(200, 26, MM.hillH, -140, 8, -150, Math.PI / 2.6); }

// ================= the street (origin) =================
const TX = -24, TZ = -34, TR = 13.5, TH = 15;
{ flat(14, 170, MM.cobble, 0, 0, -10);
  for (const s of [-1, 1]) { flat(2.2, 170, MM.walk, s * 8, 0.14, -10); put(tbox(0.2, 0.15, 170, 1), MM.curb, s * 6.95, 0.07, -10); }
  // right-hand blocks (fronts at x 9, facing -x)
  let k = 0; for (let z = 66; z > -92; z -= 9.5) { const h = 11 + ((k * 7) % 4); front(9.1, z - 4.75, 9.4, h, MM.bricks[k % 8], -Math.PI / 2); const sn = flat(1.2, 9.4, MM.snow, 9.6, h + 0.32, z - 4.75); snowBits.push(sn); k++; }
  // left-hand blocks, leaving the tank yard open
  for (let z = 66; z > -92; z -= 9.5) { if (z < -9 && z > -56) continue; const h = 10 + ((k * 5) % 4); front(-9.1, z - 4.75, 9.4, h, MM.bricks[k % 8], Math.PI / 2); const sn = flat(1.2, 9.4, MM.snow, -9.6, h + 0.32, z - 4.75); snowBits.push(sn); k++; }
  // the tank yard: a cobbled lot, a low iron fence on the street side (with a gate)
  flat(36, 46, MM.cobble, -26, 0.005, -34); for (let z = -14; z > -55; z -= 1.2) { if (z < -24 && z > -30) continue; put(cyl(0.03, 0.03, 1.2, 5), MM.iron, -9.3, 0.6, z); }
  for (const [z0, z1] of [[-14, -24], [-30, -55]]) { const r = put(cyl(0.03, 0.03, z0 - z1, 5), MM.iron, -9.3, 1.15, (z0 + z1) / 2); r.rotation.x = Math.PI / 2; }
  // snow banks along the curbs (January)
  for (let i = 0; i < 26; i++) { const s = i % 2 ? -1 : 1, z = 60 - i * 6 - rW() * 3; const m = put(new THREE.SphereGeometry(0.7 + rW() * 0.5, 10, 6), MM.snow, s * (6.6 + rW() * 0.3), -0.1, z, world, { cast: false }); m.scale.set(0.8, 0.45, 2.2); snowBits.push(m); }
  // gas lamps on the left kerb
  for (let z = 50; z > -90; z -= 16) { if (z < -12 && z > -56) continue; put(cyl(0.06, 0.09, 3.4, 8), MM.iron, -6.6, 1.7, z); put(tbox(0.36, 0.5, 0.36, 1), MM.lamp, -6.6, 3.6, z, world, { cast: false }); }
  // the harbour and a steamer at the wharf
  flat(400, 600, MM.water, -242, 0.02, -60); put(tbox(6, 1.2, 60, 2), MM.woodD, -42, 0.3, -34);
  { const s = grp(-52, 0, -30); put(tbox(9, 3.2, 50, 2), MM.hull, 0, 1.0, 0, s); put(tbox(9.1, 0.6, 50.2, 2), MM.hullR, 0, -0.4, 0, s); put(tbox(7, 3, 16, 2), MM.cabin, 0, 4.1, 2, s);
    put(cyl(1.1, 1.1, 6, 14), MM.funnel, 0, 8, 0, s); put(cyl(1.15, 1.15, 1, 14), MM.hull, 0, 10.6, 0, s); for (const z of [-18, 18]) put(cyl(0.2, 0.25, 14, 6), MM.wood, 0, 9, z, s); }
}

// ---------- the elevated railway ----------
const elCols = [];
{ for (let z = 58; z > -92; z -= 9) { const g = grp(0, 0, z); for (const x of [1.0, 6.4]) { const c = grp(x, 0, 0, 0, g); put(tbox(0.5, 5.8, 0.5, 1), MM.el, 0, 2.9, 0, c); put(tbox(0.8, 0.3, 0.8, 1), MM.elD, 0, 0.15, 0, c); elCols.push(c); }
    put(tbox(6.2, 0.6, 0.5, 1), MM.el, 3.7, 5.6, 0, g); }
  for (const x of [2.2, 5.2]) put(tbox(0.4, 0.9, 152, 3), MM.elD, x, 6.1, -17);
  put(tbox(6.4, 0.2, 152, 3), MM.el, 3.7, 6.6, -17); for (const x of [2.9, 4.5]) for (const d of [-0.35, 0.35]) put(tbox(0.08, 0.12, 152, 3), MM.rail, x + d, 6.76, -17);
  // a parked El car, far down the line
  { const t = grp(3.7, 6.7, -70); put(tbox(2.6, 2.6, 13, 2), toon({ color: '#5a7a4a' }), 0, 1.4, 0, t); put(tbox(2.7, 0.3, 13.2, 2), MM.elD, 0, 2.8, 0, t); } }

// ---------- the tank ----------
const tank = grp(TX, 0, TZ);
const tankWhole = grp(0, 0, 0, 0, tank);
{ put(cyl(TR, TR, TH, 64), [MM.tank, MM.tankTop, MM.tankTop], 0, TH / 2, 0, tankWhole); put(new THREE.ConeGeometry(TR + 0.15, 2.2, 64), MM.tankTop, 0, TH + 1.1, 0, tankWhole);
  put(cyl(0.6, 0.6, 1.0, 10), MM.tankTop, 0, TH + 2.4, 0, tankWhole);
  // a brown puddle of leaks round the foot
  const pud = put(new THREE.RingGeometry(TR, TR + 1.6, 64), MM.goo, 0, 0.03, 0, tankWhole, { cast: false }); pud.rotation.x = -Math.PI / 2; }
// the brown paint, applied from the top down: S.tank.paint 0..1 is how far down it has got
const paintGeo = new THREE.CylinderGeometry(TR + 0.06, TR + 0.06, 1, 64, 1, true); paintGeo.translate(0, -0.5, 0); const paintBand = put(paintGeo, MM.paint, 0, TH, 0, tankWhole);
// the ladder against the side that faces the street
const ladder = grp(TX + Math.sin(0.56) * (TR + 1.2), 0, TZ + Math.cos(0.56) * (TR + 1.2), 0.56);
{ for (const x of [-0.35, 0.35]) { const r = put(tbox(0.1, 13.4, 0.1, 1), MM.woodL, x, 6.6, 0, ladder); } for (let y = 0.4; y < 13; y += 0.45) put(tbox(0.7, 0.06, 0.06, 1), MM.woodL, 0, y, 0, ladder); ladder.rotation.order = 'YXZ'; ladder.rotation.x = -0.08; }
// the burst tank: steel panels hinged at the foot that fall outward, and the remaining molasses slumping
const panels = [];
{ const n = 14, len = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) { const th = i * len, g = grp(TX + Math.sin(th) * TR, 0, TZ + Math.cos(th) * TR, th), pv = grp(0, 0, 0, 0, g);
    const geo = new THREE.CylinderGeometry(TR, TR, TH, 6, 1, true, -len / 2 + 0.02, len - 0.04); geo.translate(0, TH / 2, -TR); put(geo, MM.panel, 0, 0, 0, pv); g.visible = false; panels.push({ g, pv, th }); } }
const slump = put(cyl(TR - 0.3, TR + 2, 1, 48), MM.goo, TX, 0.5, TZ); slump.visible = false;

// ---------- the wave ----------
// six side-by-side segments (x -41..9), each a curling profile with its own height and lead, a glossy rolled lip and drips under it
const wave = new THREE.Group(); world.add(wave); wave.visible = false;
{ const H = 4.5, prof = () => { const sh = new THREE.Shape();
    sh.moveTo(-70, 0); sh.lineTo(0, 0);
    sh.bezierCurveTo(1.0, 0.1 * H, 1.5, 0.45 * H, 1.3, 0.7 * H); sh.bezierCurveTo(1.2, 0.85 * H, 1.8, 0.95 * H, 2.4, 0.9 * H);
    sh.bezierCurveTo(1.9, 1.08 * H, 0.6, 1.12 * H, -0.6, 1.02 * H); sh.bezierCurveTo(-3, 0.92 * H, -8, 0.7 * H, -20, 0.45 * H); sh.lineTo(-70, 0.12 * H); sh.closePath(); return sh; };
  const SEG = [[1.0, 0.0], [1.12, 0.7], [0.92, -0.3], [1.18, 0.9], [0.96, 0.2], [1.06, -0.2]];
  SEG.forEach(([hs, dz], i) => { const W = 9.4, x = -41 + 4.5 + i * 8.6, g = grp(x, 0, dz, (i % 2 ? 1 : -1) * 0.05, wave); g.scale.y = hs;
    const geo = new THREE.ExtrudeGeometry(prof(), { depth: W, bevelEnabled: false, curveSegments: 14 }); geo.translate(0, 0, -W / 2); geo.rotateY(-Math.PI / 2); put(geo, MM.wave, 0, 0, 0, g);
    const lip = put(new THREE.CylinderGeometry(0.62, 0.62, W - 0.6, 16), MM.lip, 0, 0.98 * H, 1.55, g, { cast: false }); lip.rotation.z = Math.PI / 2; lip.scale.set(1, 1, 0.8);
  });
  // a lumpy, bulging front: rows of glossy blobs along the face and the crest
  const rb = P.rng(77);
  for (let i = 0; i < 26; i++) { const x = -40 + i * 1.95 + rb() * 0.6, r = 1.1 + rb() * 0.7, b = put(new THREE.SphereGeometry(r, 14, 10), i % 3 ? MM.wave : MM.waveL, x, 0.45 * H + rb() * 0.6, 0.9 + rb() * 0.5, wave, { cast: false }); b.scale.set(1.1, 1.3, 0.75); }
  for (let i = 0; i < 30; i++) { const x = -40.5 + i * 1.7 + rb() * 0.5, r = 0.55 + rb() * 0.45, b = put(new THREE.SphereGeometry(r, 12, 8), i % 2 ? MM.lip : MM.waveL, x, 1.0 * H + rb() * 0.5, 1.2 + rb() * 0.6, wave, { cast: false }); b.scale.set(1.2, 0.9, 0.9); } }
// the sticky aftermath: the street and yard under brown, a hat, a toppled cart
const goo = new THREE.Group(); world.add(goo); goo.visible = false;
{ flat(14, 110, MM.goo, 0, 0.06, -20, goo); flat(36, 46, MM.goo, -26, 0.06, -34, goo); for (let i = 0; i < 18; i++) { const m = flat(0.6 + rW() * 2, 0.2 + rW() * 0.5, MM.gooL, -6 + rW() * 12, 0.07, 20 - rW() * 60, goo); m.rotation.z = rW() * 3; }
  const h = grp(-1.2, 0.06, 2.4, 0.4, goo); put(cyl(0.34, 0.34, 0.03, 20), MM.hat, 0, 0.02, 0, h); put(cyl(0.2, 0.22, 0.26, 16), MM.hat, 0, 0.15, 0, h);
  const c = grp(-4.2, 0.4, -6, 0.6, goo); c.rotation.z = 1.2; put(tbox(1.6, 0.6, 2.6, 1), MM.cart, 0, 0, 0, c); for (const z of [-0.9, 0.9]) { const w = put(new THREE.TorusGeometry(0.5, 0.06, 6, 16), MM.woodD, 0.85, -0.2, z, c); w.rotation.y = Math.PI / 2; } }
// decades later: a little park where the tank stood
const park = new THREE.Group(); world.add(park); park.visible = false;
{ const g = put(new THREE.CircleGeometry(16, 48), MM.park, TX, 0.03, TZ, park, { cast: false }); g.rotation.x = -Math.PI / 2; for (const [x, z] of [[-14, -22], [-20, -44], [-30, -30], [-16, -36], [-28, -46]]) tree(x, z, 6 + rW() * 2, park);
  for (const z of [-26, -40]) { const b = grp(-11.5, 0, z, Math.PI / 2, park); put(tbox(1.8, 0.08, 0.5, 1), MM.woodL, 0, 0.5, 0, b); put(tbox(1.8, 0.5, 0.08, 1), MM.woodL, 0, 0.8, -0.22, b); for (const x of [-0.8, 0.8]) put(tbox(0.08, 0.5, 0.4, 1), MM.iron, x, 0.25, 0, b); } }

// ================= the courtroom (x -300) =================
const CX = -300;
{ flat(14, 12, MM.floor, CX, 0.06, 0); put(tbox(14, 6, 0.3, 2), MM.court, CX, 3, -6.2); for (const s of [-1, 1]) put(tbox(0.3, 6, 12, 2), MM.court, CX + s * 7, 3, 0);
  { const c = put(new THREE.PlaneGeometry(14, 12), MM.woodD, CX, 6, 0, world, { cast: false }); c.rotation.x = Math.PI / 2; }
  // the bench: a raised platform and a panelled desk
  put(tbox(5, 1.0, 2.4, 1), MM.bench, CX, 0.5, -4.8); put(tbox(4.6, 1.5, 0.3, 1), MM.benchL, CX, 0.75, -3.5); put(tbox(4.8, 0.12, 0.7, 1), MM.bench, CX, 1.52, -3.65);
  plane(1.6, 1.6, MM.seal, CX, 3.7, -6.03); for (const s of [-1, 1]) { put(tbox(1.6, 3.0, 0.06, 1), MM.window, CX + s * 4.4, 3.2, -6.02); put(tbox(1.8, 0.12, 0.2, 1), MM.woodD, CX + s * 4.4, 1.65, -5.95); }
  put(cyl(0.04, 0.04, 3.4, 6), MM.iron, CX + 2.9, 1.7, -5.4); const fl = plane(1.3, 0.85, MM.flag, CX + 3.57, 2.9, -5.4, 0); fl.rotation.y = -0.2;
  // the gavel block and gavel on the bench
  put(cyl(0.12, 0.12, 0.05, 12), MM.bench, CX + 0.9, 1.61, -3.5);
  // public benches in front
  for (const z of [1.6, 3.4]) for (const s of [-1, 1]) { put(tbox(4, 0.08, 0.5, 1), MM.benchL, CX + s * 3.4, 0.5, z); put(tbox(4, 0.7, 0.08, 1), MM.benchL, CX + s * 3.4, 0.85, z + 0.25); }
  // a ceiling lamp
  put(cyl(0.03, 0.03, 1.2, 5), MM.iron, CX, 5.4, -1); put(new THREE.SphereGeometry(0.3, 12, 8), MM.lamp, CX, 4.7, -1, world, { cast: false }); }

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
// S.tank = { paint 0..1, burst 0..1, shake }, S.wave = { z, h } (h in metres), S.goo, S.bent 0..1, S.today
function worldState(S, f) {
  const T_ = S.tank || {}, b = T_.burst || 0, today = !!S.today;
  tank.visible = !today; park.visible = today; snowBits.forEach((m) => { m.visible = !today; });
  tankWhole.visible = b <= 0; ladder.visible = b <= 0 && !today && (T_.ladder ?? true);
  tank.position.x = TX + (T_.shake ? Math.sin(f * 2.7) * T_.shake : 0);
  const p = T_.paint || 0; paintBand.visible = p > 0.001; paintBand.scale.y = Math.max(0.001, p * TH);
  panels.forEach(({ g, pv, th }, i) => { g.visible = b > 0 && !today; const k = Math.min(1, Math.max(0, b * 1.4 - (i % 3) * 0.12)), facing = Math.cos(th - 0.9);
    pv.rotation.x = k * (facing > 0.2 ? 1.5 : 0.35 + 0.4 * Math.abs(Math.sin(i * 1.7))); pv.position.z = k * (facing > 0.2 ? 3 + facing * 4 : 0.6); pv.rotation.z = k * Math.sin(i * 2.3) * 0.3; });
  slump.visible = b > 0 && !today; slump.scale.y = Math.max(0.3, (1 - b) * TH); slump.position.y = slump.scale.y / 2;
  if (S.wave) { wave.visible = true; wave.position.z = S.wave.z; wave.scale.y = Math.max(0.02, S.wave.h / 4.5); } else wave.visible = false;
  goo.visible = !!S.goo;
  const bent = S.bent || 0; elCols.forEach((c, i) => { c.rotation.z = 0; c.rotation.x = 0; }); if (bent) { const c = elCols[16]; c.rotation.z = bent * 0.35; c.rotation.x = bent * 0.18; }
}
