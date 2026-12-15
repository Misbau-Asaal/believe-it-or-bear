// ================= 20 Sergeant Stubby: a troop-ship dock, an army camp in Connecticut, a WWI trench, no-man's-land, and home =================
// Replaces the engine's example world (see tools/patch_engine.py). The sea (y 0) is only at the dock; the pier and quay top is y 1.0;
// everything else stands on y 0.
// DOCK at x 0: the pier runs along x (z 1..11, deck top y 1.0); the troop ship lies along x at z -6 (hull side at z -1, deck y 5.2, no
//   markings); the gangplank climbs from the pier at (10, 1.0, 0.3) to the ship at (1, 5.2, 0.3) (see GANG in story.js).
// CAMP at x 300: a drill field with rows of tents and a mess hall. TRENCH at x 600: a trench along x, floor y 0, walls at z +-1.3, 2.3 m
//   high, with sandbags, duckboards, a dugout and a ladder. NOMAN at x 900: muddy ground, bushes and stumps at dusk.
// HOME at x 1200: a town square with brick fronts, a little stage (top y 1.0) and red-white-blue bunting.
const DECK = 0, PIER = 1.0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1917);

// ---------- the sea ----------
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*.12 + vec2(t*.05, -t*.08);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .2 + .45*n);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.3,.3) + vec2(t*.12, -t*.2)));
      c = mix(c, glint, streak*.6);
      float surf = smoothstep(-22., -14.5, vW.z) * (.6 + .4*sin(vW.x*.3 + t*1.5));
      c = mix(c, vec3(.96,.98,1.), surf*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(220, 400), waterMat); w.rotation.x = -Math.PI / 2; w.position.set(0, 0, -188); w.userData.nd = waterNd; w.receiveShadow = false; scene.add(w); }

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.15 + r() * 0.25; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const plankTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 256, 3); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(0, y + 4, 256, 26); } return c; };
const hullTex = () => { const [c, g] = cv2(1024, 256); g.fillStyle = '#4a5058'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#7a2a22'; g.fillRect(0, 200, 1024, 56);
  g.fillStyle = '#d8dce0'; g.fillRect(0, 194, 1024, 8); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 194); g.stroke(); }
  for (let x = 30; x < 1024; x += 48) { g.fillStyle = '#1e2228'; g.beginPath(); g.arc(x, 70, 9, 0, 7); g.fill(); g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; g.stroke(); } return c; };
const sandbagTex = () => { const [c, g] = cv2(256, 128), r = P.rng(4); g.fillStyle = '#8a7a58'; g.fillRect(0, 0, 256, 128);
  for (let row = 0; row < 4; row++) for (let i = -1; i < 6; i++) { const x = i * 50 + (row % 2) * 25, y = row * 32; g.fillStyle = `rgb(${150 + r() * 30},${132 + r() * 24},${96 + r() * 20})`; g.beginPath(); g.ellipse(x + 24, y + 16, 24, 14, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 2; g.stroke(); } return c; };
const revetTex = () => { const [c, g] = cv2(256, 256), r = P.rng(6); g.fillStyle = '#6a5034'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 21) { g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.15})`; g.fillRect(x, 0, 3, 256); }
  g.fillStyle = 'rgba(60,40,20,.5)'; for (let i = 0; i < 60; i++) g.fillRect(r() * 256, r() * 256, 6, 2); return c; };
const brickTex = (base, seed) => { const [c, g] = cv2(512, 384), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 384);
  for (let y = 0; y < 384; y += 10) for (let x = (y / 10) % 2 * 12; x < 512; x += 24) { g.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.1})`; g.fillRect(x, y, 22, 8); }
  for (const y of [40, 210]) for (const x of [50, 190, 330, 450]) { g.fillStyle = '#e8dcc0'; g.fillRect(x - 6, y - 6, 52, 112); g.fillStyle = '#3a4a5a'; g.fillRect(x, y, 40, 100); g.fillStyle = '#e8dcc0'; g.fillRect(x + 18, y, 4, 100); g.fillRect(x, y + 48, 40, 4); } return c; };

// ---------- materials ----------
const MM = {
  grass: texM(noiseTex('#7a9a52', ['#5a7a3a', '#9ab46a'], 2), 40, 40), field: toon({ color: '#7a9a52' }), dirt: texM(noiseTex('#a88a62', ['#7a5a3a', '#c8a882'], 3), 10, 10),
  mud: texM(noiseTex('#6a5034', ['#4a3420', '#8a6a48'], 5), 20, 20), pier: texM(plankTex('#8a6a44', 7), 6, 2), piling: toon({ color: '#5a4430' }), hull: toon({ map: clampTex(hullTex()) }), hullD: toon({ color: '#3e444c' }),
  deck: toon({ color: '#9a8466' }), super: toon({ color: '#d8d4c8' }), funnel: toon({ color: '#5a5e66' }), funnelT: toon({ color: '#1e2024' }), rail: toon({ color: '#e8e4d8' }), plank: toon({ color: '#9a7a52' }),
  crate: toon({ color: '#a88458' }), rope: toon({ color: '#c8b888' }), iron: toon({ color: '#3a3a40' }),
  tent: toon({ color: '#c8bc94' }), tentD: toon({ color: '#a89c74' }), wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), roof: toon({ color: '#5a5048' }), trunk: toon({ color: '#6a4a32' }), leaf: toon({ color: '#5a8a42' }), leaf2: toon({ color: '#4a7a3a' }), pine: toon({ color: '#2e5a34' }), pine2: toon({ color: '#3a6a3a' }),
  sandbag: texM(sandbagTex(), 8, 1), revet: texM(revetTex(), 10, 1), duck: toon({ color: '#7a6040' }), dug: toon({ color: '#14100c' }), earth: toon({ color: '#5a4430' }), post: toon({ color: '#4a3a2a' }),
  bush: toon({ color: '#3e5a32' }), bush2: toon({ color: '#4a6a3a' }), stump: toon({ color: '#4a3826' }),
  brick1: toon({ map: clampTex(brickTex('#9a5a40', 1)) }), brick2: toon({ map: clampTex(brickTex('#8a6a50', 2)) }), brick3: toon({ map: clampTex(brickTex('#a8704a', 3)) }), cornice: toon({ color: '#e0d4bc' }),
  stage: toon({ color: '#8a6a44' }), red: toon({ color: '#c8282b' }), white: toon({ color: '#f6f2ea' }), blue: toon({ color: '#2a4a8a' }), paving: texM(noiseTex('#b8ac98', ['#8a8070', '#d0c6b4'], 9), 12, 12),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const pine = (x, z, h = 8) => { const g = grp(x, 0, z); put(cyl(0.2, 0.3, h * 0.4, 7), MM.trunk, 0, h * 0.2, 0, g);
  for (let k = 0; k < 3; k++) put(new THREE.ConeGeometry(h * (0.26 - k * 0.06), h * 0.42, 9), k % 2 ? MM.pine : MM.pine2, 0, h * (0.36 + k * 0.2), 0, g); return g; };

const tree = (x, z, h = 6) => { const g = grp(x, 0, z); put(cyl(0.22, 0.32, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g);
  for (let k = 0; k < 3; k++) ball(h * (0.2 + rW() * 0.08), k % 2 ? MM.leaf : MM.leaf2, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, 1, 1, 1, g); return g; };
/** a gable roof: triangle w wide, h high, extruded d deep along z */
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
const ridge = (len, span, h, mat, x, y, z, parent = world) => { const r = gable(span, h, len, mat, x, y, z, parent); r.rotation.y = Math.PI / 2; return r; };

// ---------- ground ----------
const land = (x0, x1, mat) => put(tbox(x1 - x0, 2, 200, 3), mat, (x0 + x1) / 2, -1.001, 40);

// ================= DOCK (x 0) =================
// the pier
put(tbox(46, 0.3, 10, 1), MM.pier, 4, PIER - 0.15, 6);
for (let x = -18; x <= 26; x += 4) for (const z of [1.4, 10.6]) put(cyl(0.22, 0.24, 3, 8), MM.piling, x, PIER - 1.4, z);
for (const x of [-12, -2, 14, 22]) { put(cyl(0.22, 0.28, 0.5, 10), MM.iron, x, PIER + 0.25, 1.6); }
for (const [x, z, s] of [[16, 7, 1], [17.2, 7.4, 0.8], [16.4, 8.6, 1.1], [-10, 8, 1], [-11, 6.8, 0.8]]) put(tbox(s, s, s, 1), MM.crate, x, PIER + s / 2, z);
put(tbox(160, 2, 100, 3), MM.paving, 0, PIER - 1.001, 62);   // the quay behind the pier, level with its deck
// the troop ship, no markings
const shipG = grp(0, 0, -6);
{ put(tbox(64, 6.2, 10, 2), MM.hull, 0, 2.1, 0, shipG); put(tbox(64.4, 0.3, 10.4, 1), MM.deck, 0, 5.25, 0, shipG);
  const bow = put(new THREE.ConeGeometry(5.05, 8, 4, 1), MM.hullD, 35.5, 2.1, 0, shipG); bow.rotation.set(0, Math.PI / 4, -Math.PI / 2); bow.scale.set(1, 1, 1);
  put(tbox(22, 3, 7, 1), MM.super, -4, 6.9, 0, shipG); put(tbox(14, 2.4, 6, 1), MM.super, -4, 9.6, 0, shipG);
  for (const x of [-8, 0]) { put(cyl(1.1, 1.2, 5, 14), MM.funnel, x, 12.6, 0, shipG); put(cyl(1.12, 1.12, 0.8, 14), MM.funnelT, x, 15.1, 0, shipG); }
  for (let x = -31; x <= 31; x += 1.6) put(tbox(0.06, 0.9, 0.06, 1), MM.rail, x, 5.85, 5.0, shipG); put(tbox(62, 0.08, 0.08, 1), MM.rail, 0, 6.3, 5.0, shipG);
  for (const x of [-26, 18]) { put(cyl(0.12, 0.12, 9, 8), MM.iron, x, 9.7, 0, shipG); } }
// the gangplank from the pier up to the deck
{ const a = [10, PIER, 0.3], b = [1, 5.25, 0.3], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const gp = put(tbox(L, 0.12, 1.3, 1), MM.plank, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]); gp.rotation.z = ang;
  for (const dz of [-0.62, 0.62]) { const r = put(tbox(L, 0.06, 0.06, 1), MM.rope, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.9, a[2] + dz); r.rotation.z = ang; } }
for (let i = 0; i < 10; i++) pine(-40 + i * 9 + rW() * 3, 40 + rW() * 10, 9 + rW() * 4);

// ================= CAMP (x 300) =================
const CX = 300;
land(240, 360, MM.grass); flat(40, 18, MM.dirt, CX, 0.01, 2);
for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { const x = CX - 24 + i * 6.8 + (row % 2) * 3, z = -9 - row * 7, t = put(new THREE.ConeGeometry(2.4, 3.2, 4), row % 2 ? MM.tent : MM.tentD, x, 1.6, z); t.rotation.y = Math.PI / 4; put(cyl(0.04, 0.04, 0.6, 5), MM.woodD, x, 3.4, z); }
{ const h = grp(CX + 22, 0, -4, -0.3); put(tbox(12, 3.4, 6, 2), MM.wood, 0, 1.7, 0, h); ridge(12.6, 6.8, 1.8, MM.roof, 0, 3.4, 0, h); for (const x of [-3.5, 0, 3.5]) put(tbox(1.2, 1, 0.1, 1), MM.dug, x, 2.0, 3.02, h); }
for (const [x, z] of [[CX - 30, -2], [CX - 34, 8], [CX + 32, 10], [CX - 20, -32], [CX + 6, -34], [CX + 28, -30]]) tree(x, z, 7);
for (let x = CX - 20; x <= CX + 20; x += 2.5) put(tbox(0.12, 1.1, 0.12, 1), MM.woodD, x, 0.55, 12);
put(tbox(40, 0.1, 0.08, 1), MM.woodD, CX, 0.95, 12);

// ================= TRENCH (x 600) =================
const TX = 600;
land(540, 680, MM.mud);
{ const L = 90; flat(L, 2.6, MM.earth, TX, 0.005, 0);
  for (let x = TX - L / 2; x < TX + L / 2; x += 0.5) put(tbox(0.36, 0.06, 2.0, 1), MM.duck, x, 0.06, 0, world, { cast: false });
  for (const s of [-1, 1]) { put(tbox(L, 2.3, 6, 2), MM.earth, TX, 1.15, s * 4.3); plane(L, 1.7, MM.revet, TX, 0.85, s * 1.29, s < 0 ? 0 : Math.PI);
    put(tbox(L, 0.7, 0.9, 1), MM.sandbag, TX, 2.55, s * 1.75); put(tbox(L, 0.5, 0.8, 1), MM.sandbag, TX, 3.1, s * 1.95);
    for (let x = TX - L / 2; x < TX + L / 2; x += 3) put(tbox(0.16, 2.0, 0.16, 1), MM.woodD, x, 1.0, s * 1.22); }
  put(tbox(1.3, 1.6, 0.1, 1), MM.dug, TX + 8, 0.8, -1.27); put(tbox(1.7, 0.2, 0.3, 1), MM.woodD, TX + 8, 1.7, -1.2); for (const d of [-0.75, 0.75]) put(tbox(0.2, 1.7, 0.3, 1), MM.woodD, TX + 8 + d, 0.85, -1.2);
  { const l = grp(TX - 6, 0, -1.0); for (const d of [-0.3, 0.3]) { const r = put(tbox(0.08, 3.2, 0.08, 1), MM.wood, d, 1.5, 0, l); r.rotation.x = 0.25; } for (let i = 0; i < 7; i++) put(tbox(0.6, 0.06, 0.06, 1), MM.wood, 0, 0.3 + i * 0.42, -0.08 - i * 0.1, l); }
  for (let i = 0; i < 14; i++) { const x = TX - 40 + i * 6 + rW() * 2; put(tbox(0.12, 1.2 + rW(), 0.12, 1), MM.post, x, 3.2, -6 - rW() * 6); } }

// ================= NO-MAN'S-LAND (x 900) =================
const NX = 900;
land(840, 960, MM.mud);
for (const [x, z, r] of [[NX - 1.5, -1, 1.2], [NX + 0.4, -1.6, 1.0], [NX - 4, -3, 1.4], [NX + 4, -4, 1.3], [NX - 8, 2, 1.1], [NX + 7, 1, 1.2], [NX - 2, -9, 1.6], [NX + 10, -10, 1.8]]) { const b = put(new THREE.SphereGeometry(r, 14, 10), rW() > 0.5 ? MM.bush : MM.bush2, x, r * 0.55, z); b.scale.y = 0.75; }
for (const [x, z, h] of [[NX - 6, -6, 3], [NX + 5, -8, 4.5], [NX + 12, -2, 2.4], [NX - 12, -12, 5]]) { put(cyl(0.3, 0.45, h, 8), MM.stump, x, h / 2, z); }
for (let i = 0; i < 8; i++) { const r = 4 + rW() * 3, m = put(new THREE.SphereGeometry(r, 14, 10), MM.earth, NX - 40 + i * 11, -r * 0.7, -20 - rW() * 10); m.scale.y = 0.5; }

// ================= HOME (x 1200) =================
const HX = 1200;
land(1140, 1260, MM.paving);
[[MM.brick1, -12, 10], [MM.brick2, 0, 12], [MM.brick3, 12, 11]].forEach(([m, x, h]) => { put(tbox(12, h, 8, 2), m === MM.brick2 ? MM.woodD : MM.earth, HX + x, h / 2, -14); plane(12, h, m, HX + x, h / 2, -9.98); put(tbox(12.4, 0.5, 8.4, 1), MM.cornice, HX + x, h + 0.25, -14); });
{ put(tbox(7, PIER, 3.6, 1), MM.stage, HX, PIER / 2, -2.5); const bunt = [MM.red, MM.white, MM.blue];
  for (const [a, b] of [[[-9, -9.9], [0, -9.9]], [[0, -9.9], [9, -9.9]]]) for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12, f = put(new THREE.ConeGeometry(0.24, 0.5, 3), bunt[i % 3], HX + a[0] + (b[0] - a[0]) * t, 7.4 - Math.sin(t * Math.PI) * 1.2, -9.6, world, { cast: false }); f.rotation.x = Math.PI; } }
for (const x of [HX - 18, HX + 18]) tree(x, -4, 7);

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 900 + r() * 300; m.position.set(150 + Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  waterU.t.value = f / 30;
}
