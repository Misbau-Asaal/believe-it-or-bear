// ================= 22 The Slinky: a 1943 drafting office, a warship deck in rough seas, a Philadelphia shipyard, a home staircase, and a toy counter =================
// Replaces the engine's example world (see tools/patch_engine.py). Floors are at y 0 everywhere except the ship, whose deck top is y 1.3.
// OFFICE at x 0: a plank floor, a back wall with a window, a drafting desk at z 1.2, a shelf of springs on the wall and a stack of books.
// SEA at x 300: open water (y 0) with a grey deck at y 1.3, a bulwark, a mast, and the swinging instrument on its stand (rolled by worldState).
// YARD at x 600: a half-built hull on the slipway, scaffolding, a crane and stacked plate.
// HOME at x 900: a living room with a rug, a lamp and the staircase - eight steps falling from (HX - 1.5, 2.0) to (HX + 1.3, 0).
// STORE at x 1200: a toy counter with the inclined plank the Slinky was shown on, shelves behind, and hanging globe lamps.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Sans", Arial, sans-serif`;
const rW = P.rng(1943);
let inst = null, spray = [];

// ---------- the sea ----------
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2a5a74') }, shal: { value: new THREE.Color('#58929f') }, glint: { value: new THREE.Color('#e9f6ff') } };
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
    void main(){ vec2 p = vW.xz*.16 + vec2(t*.12, -t*.18);
      float n = noise(p) * .6 + noise(p*2.6 + 7.) * .4;
      vec3 c = mix(deep, shal, .15 + .55*n);
      float crest = smoothstep(.70, .80, noise(vW.xz*vec2(.26,.34) + vec2(t*.3, -t*.42)));
      c = mix(c, glint, crest*.85);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});

// ---------- textures ----------
const noiseTex = (base, dots, seed, n = 900) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.15 + r() * 0.25; g.fillRect(r() * 256, r() * 256, 3, 3); } g.globalAlpha = 1; return c; };
const plankTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 256, 3); g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(0, y + 4, 256, 26); } return c; };
const blueprintTex = () => { const [c, g] = cv2(512, 384), r = P.rng(8); g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(220,235,255,.35)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 0; y < 384; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#eaf4ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 250); g.bezierCurveTo(170, 120, 350, 120, 440, 250); g.stroke();
  g.beginPath(); g.moveTo(70, 250); g.lineTo(440, 250); g.stroke();
  for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(255, 110 + i * 14, 60, 7, 0, 0, 7); g.stroke(); }
  g.strokeRect(24, 24, 464, 336); return c; };
const wallTex = (base, seed) => { const [c, g] = cv2(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 4, 4); } return c; };
const rugTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#8a3a34'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#d8c08a'; g.lineWidth = 10; g.strokeRect(18, 18, 220, 220); g.lineWidth = 4; g.strokeRect(38, 38, 180, 180);
  g.fillStyle = '#d8c08a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(60 + i * 28, 60 + j * 28, 5, 0, 7); g.fill(); } return c; };
const paperWall = () => { const [c, g] = cv2(256, 256), r = P.rng(15); g.fillStyle = '#d8cbb0'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(150,130,100,.5)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = 'rgba(170,150,115,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 256, r() * 256, 3, 0, 7); g.fill(); } return c; };
const platesTex = () => { const [c, g] = cv2(512, 256), r = P.rng(22); g.fillStyle = '#5a5a62'; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 512; x += 128) { g.fillStyle = `rgb(${86 + r() * 26},${86 + r() * 24},${94 + r() * 24})`; g.fillRect(x + 2, y + 2, 124, 60);
    g.fillStyle = '#2a2a30'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 16 + i * 24, y + 12, 4, 0, 7); g.fill(); g.beginPath(); g.arc(x + 16 + i * 24, y + 52, 4, 0, 7); g.fill(); } } return c; };

// ---------- materials ----------
const MM = {
  floor: texM(plankTex('#9a7a52', 7), 8, 8), rug: toon({ map: clampTex(rugTex()) }), wall: texM(wallTex('#cabda0', 3), 4, 4), wallD: toon({ color: '#9a8c74' }),
  paperWall: texM(paperWall(), 5, 5), trim: toon({ color: '#e4dcc8' }), wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#5a4430' }), desk: toon({ color: '#6a4a2e' }),
  blue: toon({ map: clampTex(blueprintTex()) }), paper: toon({ color: '#f2ecd8' }), book1: toon({ color: '#8a3a34' }), book2: toon({ color: '#2a5a4a' }), book3: toon({ color: '#3a4a7a' }), book4: toon({ color: '#8a6a2a' }),
  steel: toon({ color: '#aab2bc' }), steelD: toon({ color: '#78808c' }), iron: toon({ color: '#3a3a42' }), brass: toon({ color: '#c8a24a' }), glass: toon({ color: '#cfe4f0' }),
  deck: toon({ color: '#8a8a82' }), deckD: toon({ color: '#6a6a64' }), hull: toon({ color: '#4a525c' }), hullR: toon({ color: '#7a2a22' }), plates: toon({ map: clampTex(platesTex()) }),
  lamp: toon({ color: '#f8e8a8' }), shade: toon({ color: '#d8e0e8' }), chair: toon({ color: '#5a6a4a' }), counter: toon({ color: '#a87a4a' }), counterT: toon({ color: '#c8a070' }),
  toyR: toon({ color: '#c8403a' }), toyB: toon({ color: '#3a6ac8' }), toyY: toon({ color: '#e8c050' }), toyG: toon({ color: '#4aa05a' }),
  grass: texM(noiseTex('#7a9a52', ['#5a7a3a', '#9ab46a'], 2), 40, 40), dirt: texM(noiseTex('#9a8a70', ['#7a6a50', '#b8a888'], 9), 12, 12), tile: texM(noiseTex('#c8c0ae', ['#a89c88', '#e0dac8'], 11), 14, 14),
  sign: toon({ color: '#2a4a6a' }), crane: toon({ color: '#c87a2a' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = world) => { const m = put(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
const land = (x0, x1, mat) => put(tbox(x1 - x0, 2, 200, 3), mat, (x0 + x1) / 2, -1.001, 30);
/** a coil of steel drawn as a short stack of rings, for springs sitting on shelves */
const coil = (x, y, z, s = 1, parent = world, n = 7) => { const g = grp(x, y, z, 0, parent);
  for (let i = 0; i < n; i++) { const r = put(new THREE.TorusGeometry(0.17 * s, 0.035 * s, 5, 14), MM.steel, 0, i * 0.045 * s, 0, g); r.rotation.x = -Math.PI / 2; } return g; };

// ================= OFFICE (x 0) =================
land(-40, 40, MM.floor);
{ plane(26, 11, MM.wall, 0, 5.5, -5);  for (const s of [-1, 1]) plane(11, 11, MM.wallD, s * 9, 5.5, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  put(tbox(26, 0.3, 0.3, 1), MM.trim, 0, 0.15, -4.9); put(tbox(26, 0.26, 0.26, 1), MM.trim, 0, 3.1, -4.9);
  // the window over the desk
  { const g = grp(2.6, 0, -4.85); put(tbox(3.4, 2.6, 0.18, 1), MM.glass, 0, 2.3, 0, g); put(tbox(3.8, 0.24, 0.3, 1), MM.wood, 0, 3.72, 0, g);
    put(tbox(3.8, 0.2, 0.3, 1), MM.wood, 0, 0.9, 0, g); for (const d of [-0.9, 0, 0.9]) put(tbox(0.14, 2.6, 0.26, 1), MM.wood, d, 2.3, 0, g);
    put(tbox(0.1, 2.6, 0.26, 1), MM.wood, 0, 2.3, 0, g).rotation.z = Math.PI / 2; }
  plane(2.4, 1.8, MM.blue, -3.4, 2.5, -4.88);   // a blueprint pinned to the wall
  // the drafting desk, tilted top
  { const g = grp(-0.3, 0, 1.2, 0.18); put(tbox(3.0, 0.1, 1.6, 1), MM.desk, 0, 0.82, 0, g);
    const tp = put(tbox(3.0, 0.08, 1.5, 1), MM.desk, 0, 1.0, -0.42, g); tp.rotation.x = -0.26;
    for (const [dx, dz] of [[-1.3, -0.62], [1.3, -0.62], [-1.3, 0.62], [1.3, 0.62]]) put(tbox(0.13, 0.82, 0.13, 1), MM.woodD, dx, 0.41, dz, g);
    for (let i = 0; i < 4; i++) put(tbox(0.78, 0.016, 0.56, 1), MM.paper, -0.5 + (i % 2) * 0.9, 1.09 + i * 0.02, -0.3 + (i % 2) * 0.12, g).rotation.x = -0.26;
    put(cyl(0.06, 0.08, 0.13, 8), MM.iron, 1.1, 0.9, 0.5, g); }
  // the shelf of springs on the wall, and the books they fell onto
  { put(tbox(3.2, 0.12, 0.6, 1), MM.wood, -3.0, 1.95, -4.6); for (const s of [-1, 1]) put(tbox(0.12, 0.5, 0.5, 1), MM.woodD, -3.0 + s * 1.5, 1.72, -4.6);
    for (const [dx, sc] of [[-1.1, 1], [-0.4, 0.9], [0.5, 1.1], [1.2, 0.85]]) coil(-3.0 + dx, 2.01, -4.6, sc);
    // three stacks of books under the shelf, falling away like steps
    const bk = [MM.book1, MM.book2, MM.book3, MM.book4];
    [[-3.25, 5], [-2.62, 3], [-1.99, 1]].forEach(([bx, n], s) => {
      for (let i = 0; i < n; i++) put(tbox(0.62, 0.13, 0.7, 1), bk[(i + s) % 4], bx + (i % 2) * 0.03, 0.065 + i * 0.14, -4.15 + (i % 2) * 0.04); }); }
  for (let i = 0; i < 3; i++) put(tbox(0.7, 0.4, 0.5, 1), MM.paper, 3.6 + i * 0.1, 0.2, -1.2 + i * 0.6);
}

// ================= SEA (x 300) =================
const SX = 300;
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), waterMat); w.rotation.x = -Math.PI / 2; w.position.set(SX, 0, -120); w.userData.nd = waterNd; w.receiveShadow = false; scene.add(w); }
{ // a slice of grey deck, bulwark and mast
  put(tbox(26, 1.3, 15, 2), MM.hull, SX, 0.65, 2); put(tbox(26.3, 0.16, 15.3, 1), MM.deck, SX, 1.38, 2);
  put(tbox(26.3, 0.5, 0.5, 1), MM.hullR, SX, 0.3, 9.5);
  for (const s of [-1, 1]) { put(tbox(0.4, 1.1, 15, 1), MM.deckD, SX + s * 12.8, 2.0, 2); }
  put(tbox(26, 1.1, 0.4, 1), MM.deckD, SX, 2.0, -5.3);
  for (const s of [-1, 1]) put(tbox(0.56, 0.1, 15, 1), MM.steel, SX + s * 12.8, 2.6, 2, world, { cast: false });   // a cap rail along each bulwark
  put(cyl(0.34, 0.42, 9, 10), MM.steelD, SX - 5, 6.0, -1.5); for (let i = 0; i < 4; i++) put(tbox(2.6 - i * 0.4, 0.12, 0.12, 1), MM.steelD, SX - 5, 4.4 + i * 1.5, -1.5);
  put(tbox(5.2, 2.6, 3.4, 2), MM.deckD, SX + 6.5, 2.76, -2.0); put(tbox(5.4, 0.2, 3.6, 1), MM.steelD, SX + 6.5, 4.16, -2.0);
  for (const d of [-1.4, 0, 1.4]) put(tbox(0.9, 0.9, 0.16, 1), MM.glass, SX + 6.5 + d, 3.3, -0.28);
  // the instrument on its stand - worldState swings it
  { const st = grp(SX - 0.4, 1.46, 3.6); for (const [dx, dz] of [[-0.34, -0.34], [0.34, -0.34], [-0.34, 0.34], [0.34, 0.34]]) { const l = put(tbox(0.09, 0.78, 0.09, 1), MM.steelD, dx, 0.39, dz, st); l.rotation.z = -Math.sign(dx) * 0.09; }
    put(tbox(1.0, 0.1, 1.0, 1), MM.steelD, 0, 0.83, 0, st);
    inst = grp(0, 0.88, 0, 0, st);
    put(cyl(0.08, 0.08, 0.46, 8), MM.brass, 0, 0.23, 0, inst); put(cyl(0.3, 0.3, 0.34, 14), MM.brass, 0, 0.63, 0, inst);
    put(cyl(0.26, 0.26, 0.08, 14), MM.glass, 0, 0.82, 0, inst); put(tbox(0.07, 0.2, 0.04, 1), MM.iron, 0, 0.9, 0, inst); }
  for (let i = 0; i < 7; i++) { const s = ball(1.1 + rW() * 1.4, MM.shade, SX - 14 - rW() * 4, 1.2 + rW() * 2.4, 6 + rW() * 6, 1, 0.7, 1); s.userData.ndSkip = true; s.material = new THREE.MeshBasicMaterial({ color: '#eef6ff', transparent: true, opacity: 0.5, fog: false }); spray.push(s); }
}

// ================= YARD (x 600) =================
const YX = 600;
land(540, 680, MM.dirt);
{ put(tbox(44, 10, 20, 2), MM.plates, YX, 5, -16);                       // the half-built hull
  put(tbox(44.6, 1.2, 20.6, 1), MM.hullR, YX, 0.6, -16);
  const bow = put(new THREE.ConeGeometry(10.1, 13, 4, 1), MM.hull, YX + 28, 5, -16); bow.rotation.set(0, Math.PI / 4, -Math.PI / 2);
  for (let i = 0; i < 9; i++) { const x = YX - 20 + i * 5, g = grp(x, 0, -4.6);           // scaffolding
    for (const dz of [-0.6, 0.6]) put(tbox(0.16, 12, 0.16, 1), MM.wood, 0, 6, dz, g);
    for (let k = 1; k < 5; k++) { put(tbox(0.16, 0.16, 1.4, 1), MM.wood, 0, k * 2.6, 0, g); put(tbox(4.9, 0.1, 1.2, 1), MM.woodD, 2.5, k * 2.6 + 0.12, 0, g); } }
  { const g = grp(YX - 34, 0, 4, 0.4); put(cyl(0.5, 0.7, 16, 8), MM.crane, 0, 8, 0, g);   // a crane
    const jib = put(tbox(18, 0.5, 0.5, 1), MM.crane, 6, 15.6, 0, g); jib.rotation.z = 0.12;
    put(tbox(0.1, 5, 0.1, 1), MM.iron, 13.5, 13.0, 0, g); put(tbox(1.2, 0.9, 1.2, 1), MM.iron, 13.5, 10.2, 0, g);
    put(tbox(2.2, 2.0, 2.2, 1), MM.crane, -1.2, 2.2, 0, g); }
  for (let i = 0; i < 7; i++) put(tbox(3.6, 0.3, 1.6, 1), MM.plates, YX - 16 + (i % 4) * 5, 0.16 + Math.floor(i / 4) * 0.32, 8 + (i % 2) * 2.4);
  for (let i = 0; i < 5; i++) put(tbox(1.0, 1.0, 1.0, 1), MM.wood, YX + 14 + i * 1.6, 0.5, 6 + (i % 2) * 1.8);
}

// ================= HOME (x 900) =================
const HX = 900;
land(840, 980, MM.floor);
{ plane(22, 10, MM.paperWall, HX, 5, -5); for (const s of [-1, 1]) plane(10, 10, MM.paperWall, HX + s * 8, 5, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  put(tbox(22, 0.3, 0.3, 1), MM.trim, HX, 0.15, -4.9); put(tbox(22, 0.22, 0.26, 1), MM.trim, HX, 2.9, -4.9);
  flat(6.5, 5.0, MM.rug, HX + 2.6, 0.012, 1.6);
  // the staircase: eight steps falling left to right
  { const g = grp(HX - 1.5, 0, -2.6), RISE = 0.25, RUN = 0.35, N = 8;
    for (let i = 0; i < N; i++) { const y = (N - i) * RISE, x = i * RUN;
      put(tbox(RUN, 0.09, 2.3, 1), MM.wood, x, y, 0, g); put(tbox(RUN * 0.9, RISE - 0.09, 2.2, 1), MM.woodD, x, y - RISE / 2, 0, g); }
    put(tbox(0.3, 2.3, 2.4, 1), MM.paperWall, -0.3, 1.15, 0, g);
    put(tbox(N * RUN + 0.5, 0.2, 0.3, 1), MM.wallD, N * RUN / 2 - 0.2, 1.1, -1.2, g).rotation.z = -Math.atan2(RISE, RUN);
    for (let i = 0; i < 5; i++) { const x = i * RUN * 1.7; put(tbox(0.09, 1.0, 0.09, 1), MM.wood, x, (N - i * 1.7) * RISE + 0.5, -1.2, g); }
    const rail = put(tbox(N * RUN + 0.7, 0.12, 0.14, 1), MM.desk, N * RUN / 2 - 0.2, 1.62, -1.2, g); rail.rotation.z = -Math.atan2(RISE, RUN); }
  // an armchair, a side table and a standing lamp
  { const g = grp(HX + 4.4, 0, 1.4, -0.5); put(tbox(1.5, 0.55, 1.4, 1), MM.chair, 0, 0.42, 0, g); put(tbox(1.5, 1.2, 0.3, 1), MM.chair, 0, 0.95, -0.6, g);
    for (const s of [-1, 1]) put(tbox(0.26, 0.75, 1.4, 1), MM.chair, s * 0.65, 0.65, 0, g);
    for (const [dx, dz] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55]]) put(tbox(0.1, 0.16, 0.1, 1), MM.woodD, dx, 0.08, dz, g); }
  { const g = grp(HX + 6.0, 0, -0.6); put(cyl(0.06, 0.08, 1.7, 8), MM.woodD, 0, 0.85, 0, g); put(cyl(0.3, 0.3, 0.05, 10), MM.woodD, 0, 0.03, 0, g);
    put(cyl(0.42, 0.28, 0.44, 12), MM.lamp, 0, 1.88, 0, g); }
  put(tbox(1.9, 0.9, 0.1, 1), MM.blue, HX + 2.2, 2.0, -4.88);
}

// ================= STORE (x 1200) =================
const TX = 1200;
land(1140, 1270, MM.tile);
{ plane(26, 9, MM.wall, TX, 4.5, -6); for (const s of [-1, 1]) plane(12, 9, MM.wallD, TX + s * 10, 4.5, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (let k = 0; k < 4; k++) { put(tbox(16, 0.14, 0.7, 1), MM.wood, TX - 1, 1.1 + k * 1.3, -5.6);          // shelves of toys behind
    for (let i = 0; i < 11; i++) { const m = [MM.toyR, MM.toyB, MM.toyY, MM.toyG][(i + k) % 4];
      put(tbox(0.5, 0.6, 0.5, 1), m, TX - 8 + i * 1.4, 1.5 + k * 1.3, -5.6); } }
  // the counter, with the inclined plank the Slinky walked down
  { const g = grp(TX, 0, 0.6); put(tbox(7.4, 1.05, 1.5, 1), MM.counter, 0, 0.52, 0, g); put(tbox(7.7, 0.1, 1.7, 1), MM.counterT, 0, 1.1, 0, g);
    for (let i = 0; i < 6; i++) put(tbox(0.06, 0.8, 0.06, 1), MM.woodD, -3.2 + i * 1.3, 0.52, 0.78, g);
    const ramp = put(tbox(2.4, 0.08, 0.9, 1), MM.wood, 1.9, 1.42, 0.1, g); ramp.rotation.z = -0.42;
    put(tbox(0.12, 0.72, 0.9, 1), MM.woodD, 1.0, 1.5, 0.1, g);
    for (let i = 0; i < 4; i++) put(tbox(0.5, 0.2, 0.5, 1), MM.paper, -3.0 + i * 0.7, 1.25, -0.2, g); }
  for (const d of [-5.5, 0, 5.5]) { put(cyl(0.03, 0.03, 1.6, 6), MM.iron, TX + d, 7.4, -1.2); ball(0.52, MM.lamp, TX + d, 6.4, -1.2); }
  { const s = put(tbox(5.2, 1.1, 0.14, 1), MM.sign, TX - 1, 6.6, -5.5);                                      // a plain TOYS sign
    const [c, g2] = cv2(512, 128); g2.fillStyle = '#2a4a6a'; g2.fillRect(0, 0, 512, 128);
    g2.fillStyle = '#f4e8c0'; g2.font = FONT(78, '900'); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('TOYS', 256, 68);
    plane(5.2, 1.1, toon({ map: clampTex(c) }), TX - 1, 6.6, -5.42); }
}

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 10; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 700 + r() * 300; m.position.set(450 + Math.cos(a) * d, 150 + r() * 150, Math.sin(a) * d); m.scale.setScalar(140 + r() * 120);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(W, f) {
  waterU.t.value = f / 30;
  const sw = W.swing || 0;
  if (inst) inst.rotation.z = Math.sin(f * 0.085) * 0.4 * sw + Math.sin(f * 0.21) * 0.07 * sw;
  for (let i = 0; i < spray.length; i++) { const s = spray[i], k = ((f / 30) * 0.5 + i / spray.length) % 1;
    s.position.y = 1.0 + k * 3.6; s.material.opacity = 0.55 * Math.sin(Math.PI * k) * sw; s.visible = sw > 0; }
}
