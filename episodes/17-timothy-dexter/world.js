// ================= 17 Timothy Dexter: Newburyport's wharf, a West Indies dock, Newcastle's coal quay, Dexter's mansion and study =================
// Replaces the engine's example world (see tools/patch_engine.py). Land is y 0 for z > -8 everywhere; the water is y -1.2 beyond.
// WHARF at x 0: plank wharf, the brig "LUCKY" moored along z -13 (faces +x), crates, a counting house at z 14 facing -z.
// ISLAND at x 400: sand, palms, an open-air copper kettle of molasses at (406, 0, 3), barrels, the brig.
// NEWCASTLE at x 800: a stone quay with coal heaps, the brig, terraces; across the river (z -70) a pithead wheel and smoking chimneys.
// MANSION at x -300: a white mansion facing +z (front at z -10), columns, a cupola with a gilt eagle, wooden statues on pillars.
// STUDY at x -600: a panelled room, back wall z -4, a desk at (-600, 0, -1.6) (top y 0.78), a candle, shelves, a window.
// S.ship = { x } slides the brig in each place; S.sails 0..1 furled/set.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(1797);

// ---------- the water ----------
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
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), waterMat); w.rotation.x = -Math.PI / 2; w.position.y = -1.2; w.userData.nd = waterNd; w.receiveShadow = false; scene.add(w); }

// ---------- textures ----------
const plankTex = (col = '#9a7a52') => { const [c, g] = cv2(256, 256), r = P.rng(col.length); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(40,24,10,.45)'; g.fillRect(0, y, 256, 3); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(60,36,16,${r() * 0.2})`; g.fillRect(r() * 256, y + 6 + r() * 20, 30 + r() * 60, 2); } g.fillStyle = 'rgba(30,20,10,.6)'; g.fillRect((y * 7) % 256, y + 14, 3, 3); }
  return c; };
const sandTex = () => { const [c, g] = cv2(256, 256), r = P.rng(4); g.fillStyle = '#e8d6a4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${170 + r() * 50},${140 + r() * 40},90,${r() * 0.35})`; g.fillRect(r() * 256, r() * 256, 2, 2); } return c; };
const stoneTex = (col = '#8a8478') => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 * 24; x < 256; x += 48) { g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 3; g.strokeRect(x, y, 48, 32); g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(x + 3, y + 3, 42, 26); } return c; };
const sailTex = () => { const [c, g] = cv2(256, 256); g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 256, 256);
  for (let i = 1; i < 5; i++) { g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 51); g.lineTo(256, i * 51); g.stroke(); }
  for (let i = 1; i < 8; i++) { g.strokeStyle = 'rgba(120,100,70,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); } return c; };
const hullTex = () => { const [c, g] = cv2(1024, 128); g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#e8d8a8'; g.fillRect(0, 34, 1024, 14); g.fillStyle = '#1e1612'; for (let x = 60; x < 980; x += 70) g.fillRect(x, 36, 26, 10);
  g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 56; y < 128; y += 12) g.fillRect(0, y, 1024, 2); g.fillStyle = '#6a2a1e'; g.fillRect(0, 108, 1024, 20); return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 256) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, Hh - 28); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const crateTex = (label) => { const [c, g] = cv2(256, 256); g.fillStyle = '#b08a58'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#6a4a2a'; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242); g.beginPath(); g.moveTo(10, 10); g.lineTo(246, 246); g.stroke();
  g.fillStyle = 'rgba(232,216,180,.9)'; g.fillRect(24, 96, 208, 64); g.fillStyle = '#3a2214'; g.font = FONT(label.length > 8 ? 26 : 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 128, 128); return c; };
const brickTex = (col = '#9a4a3a', sign = null) => { const [c, g] = cv2(512, 512), r = P.rng(col.length + (sign ? sign.length : 0)); g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 * 12; x < 512; x += 24) { g.fillStyle = `rgba(${60 + r() * 40},20,10,${0.12 + r() * 0.15})`; g.fillRect(x, y, 22, 8); }
  for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const x = 40 + i * 118, y = 60 + f * 180; g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, y - 10, 72, 118); g.fillStyle = '#2e3a48'; g.fillRect(x, y, 60, 100); g.fillStyle = '#e8dcc8'; g.fillRect(x + 28, y, 4, 100); g.fillRect(x, y + 48, 60, 4); }
  if (sign) { g.fillStyle = '#1e2a3a'; g.fillRect(40, 400, 432, 70); g.fillStyle = '#e8c050'; g.font = FONT(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 256, 436); }
  return c; };
const panelWall = () => { const [c, g] = cv2(512, 256); g.fillStyle = '#4a6a5a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#6a4a2e'; g.fillRect(0, 150, 512, 106);
  g.strokeStyle = 'rgba(30,18,8,.55)'; g.lineWidth = 4; for (let x = 8; x < 512; x += 128) g.strokeRect(x, 162, 112, 82); g.fillStyle = '#e8dcc0'; g.fillRect(0, 144, 512, 8); return c; };
const booksTex = () => { const [c, g] = cv2(256, 256), r = P.rng(12); g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, 256, 256);
  for (let s = 0; s < 4; s++) { let x = 6; while (x < 248) { const w = 8 + r() * 12, h = 40 + r() * 18; g.fillStyle = ['#8a2a2a', '#2a4a6a', '#3a5a2a', '#c8a050', '#5a2a4a'][Math.floor(r() * 5)]; g.fillRect(x, s * 64 + 62 - h, w, h); x += w + 1; } g.fillStyle = '#2a1a0e'; g.fillRect(0, s * 64 + 60, 256, 4); } return c; };

// ---------- materials ----------
const MM = {
  wharf: texM(plankTex(), 8, 8), sand: texM(sandTex(), 30, 30), quay: texM(stoneTex(), 10, 10), grass: texM(P.grass(6), 30, 30), path: toon({ color: '#d8c8a8' }),
  hull: texM(hullTex(), 1, 1), deck: toon({ color: '#a2774a' }), mast: toon({ color: '#7a5434' }), sail: new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(sailTex()), side: THREE.DoubleSide }),
  wood: toon({ color: '#8a6a44' }), woodD: toon({ color: '#4a3020' }), woodL: toon({ color: '#c8a070' }), pile: toon({ color: '#5a4430' }), rope: toon({ color: '#c8b088' }),
  crateP: toon({ map: clampTex(crateTex('WARMING PANS')) }), crateC: toon({ map: clampTex(crateTex('COAL')) }), crate: toon({ map: clampTex(crateTex('DEXTER')) }),
  barrel: toon({ color: '#8a5a32' }), hoop: toon({ color: '#3a3a40' }), copper: toon({ color: '#b8703a' }), molasses: toon({ color: '#5a2a0e' }), fire: new THREE.MeshBasicMaterial({ color: '#ffb040' }),
  palm: toon({ color: '#3f7a3a' }), palm2: toon({ color: '#4f8c40' }), trunk: toon({ color: '#8a6a44' }), thatch: toon({ color: '#c8a868' }), whiteW: toon({ color: '#f0ece0' }), stoneW: toon({ color: '#b8ae9a' }),
  coal: toon({ color: '#26242a' }), coalL: toon({ color: '#3e3c44' }), soot: toon({ color: '#5a5450' }), sootD: toon({ color: '#3a3634' }), wheel: toon({ color: '#2a2a2e' }),
  brick1: toon({ map: clampTex(brickTex('#9a4a3a', 'COUNTING HOUSE')) }), brick2: toon({ map: clampTex(brickTex('#a85a44')) }), brick3: toon({ map: clampTex(brickTex('#7a5a4a')) }), brick4: toon({ map: clampTex(brickTex('#6a5a52')) }),
  roof: toon({ color: '#4a4448' }), roofR: toon({ color: '#8a3a2a' }), mansion: toon({ color: '#f4f0e4' }), trim: toon({ color: '#e8e0cc' }), shutter: toon({ color: '#2a4a3a' }), gold: toon({ color: '#e0b040' }),
  statue: toon({ color: '#d8c8a8' }), statueD: toon({ color: '#9a8466' }), hedge: toon({ color: '#4a7a3a' }), hill: toon({ color: '#7a8a6a' }), hillD: toon({ color: '#6a6a62' }),
  study: texM(panelWall(), 2, 1), books: toon({ map: P.tex(booksTex()) }), floorS: toon({ color: '#7a5232' }), rug: toon({ color: '#8a2a2a' }), window: toon({ color: '#b8d0e0' }),
  candle: toon({ color: '#f4eed8' }), flame: new THREE.MeshBasicMaterial({ color: '#ffd060' }), paper: toon({ color: '#f6f0dc' }), ink: toon({ color: '#1e1c22' }),
  sign: toon({ map: clampTex(signTex(['TIMO. DEXTER', 'MERCHANT'], [96, 70], '#1e2a3a', '#e8c050')) }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
const gable = (w, h, d, mat, x, y, z, parent = world) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2); return put(geo, mat, x, y, z, parent); };
const crate = (x, z, mat, s = 1.1, parent = world, ry = 0) => { const m = put(tbox(s, s, s, 1), mat, x, s / 2, z, parent); m.rotation.y = ry; return m; };
const barrel = (x, z, parent = world, y = 0) => { const g = grp(x, y, z, 0, parent); put(cyl(0.42, 0.36, 1.1, 14), MM.barrel, 0, 0.55, 0, g); for (const h of [0.2, 0.9]) put(new THREE.TorusGeometry(0.41, 0.03, 6, 18), MM.hoop, 0, h, 0, g).rotation.x = Math.PI / 2; return g; };
const palm = (x, z, h = 6) => { const g = grp(x, 0, z, rW() * 6); let px = 0, py = 0;
  for (let i = 0; i < 6; i++) { const s = put(cyl(0.18 - i * 0.015, 0.22 - i * 0.015, h / 6 + 0.05, 7), MM.trunk, px, py + h / 12, 0, g); s.rotation.z = -0.06 * i; px += Math.sin(0.06 * i) * h / 6; py += h / 6; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, f = put(new THREE.ConeGeometry(0.35, 3.2, 4), k % 2 ? MM.palm : MM.palm2, px + Math.cos(a) * 1.3, py - 0.3, Math.sin(a) * 1.3, g); f.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9); f.scale.z = 0.3; }
  return g; };
const house = (x, z, w, h, mat, ry, roofMat = MM.roof) => { const g = grp(x, 0, z, ry); put(tbox(w, h, 8, 2), mat, 0, h / 2, -4, g); gable(w + 0.4, 2.6, 8.4, roofMat, 0, h, -4, g).rotation.y = 0; return g; };
const tree = (x, z, h = 6) => { const g = grp(x, 0, z); put(cyl(0.2, 0.3, h * 0.45, 7), MM.trunk, 0, h * 0.22, 0, g); for (let k = 0; k < 3; k++) put(new THREE.SphereGeometry(h * (0.2 + rW() * 0.08), 12, 9), MM.hedge, (rW() - 0.5) * h * 0.3, h * (0.55 + rW() * 0.2), (rW() - 0.5) * h * 0.3, g); return g; };

/** the brig: a two-masted merchant ship, 26 long, deck y 2.0, facing +x; returns { g, sails } */
const brig = (x, z, parent = world) => { const g = grp(x, 0, z, 0, parent), sails = [];
  const sh = new THREE.Shape(); sh.moveTo(-13, 2.0); sh.lineTo(10, 2.0); sh.lineTo(14, 3.0); sh.lineTo(10.5, -2.6); sh.lineTo(-11, -2.6); sh.lineTo(-13.6, 0.4); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false }); hg.translate(0, 0, -3);
  const pos = hg.attributes.position, uv = hg.attributes.uv; for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), k = px > 6 ? Math.max(0.05, 1 - (px - 6) / 8.2) : 1; pos.setZ(i, pos.getZ(i) * Math.sqrt(k)); uv.setXY(i, (px + 14) / 28, (pos.getY(i) + 2.6) / 5.6); }
  hg.computeVertexNormals(); put(hg, MM.hull, 0, -1.2, 0, g);
  put(tbox(22, 0.15, 5.4, 2), MM.deck, -1, 0.85, 0, g); put(tbox(4, 1.2, 5.8, 1), MM.hull, -11, 1.4, 0, g);
  for (const [mx, h] of [[-4, 15], [4.5, 16]]) { put(cyl(0.18, 0.26, h, 8), MM.mast, mx, 0.8 + h / 2, 0, g);
    for (let k = 0; k < 3; k++) { const y = 0.8 + h * (0.35 + k * 0.22), w = 7 - k * 1.8; const yard = put(cyl(0.09, 0.09, w + 1, 6), MM.mast, mx, y + h * 0.1, 0, g); yard.rotation.x = Math.PI / 2;
      const sail = new THREE.PlaneGeometry(w, h * 0.18, 4, 4); const sp = sail.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.5 * (1 - (sp.getX(i) / (w / 2)) ** 2));
      const s = put(sail, MM.sail, mx + 0.3, y, 0, g); s.rotation.y = Math.PI / 2; s.userData.y0 = y + h * 0.1; s.userData.y1 = y; sails.push(s); } }
  const bs = put(cyl(0.1, 0.18, 8, 6), MM.mast, 15, 2.2, 0, g); bs.rotation.z = Math.PI / 2 - 0.35;
  for (const s of [-1, 1]) { const r = put(cyl(0.02, 0.02, 15, 4), MM.rope, -1, 8, s * 2.6, g, { cast: false }); r.rotation.x = s * 0.25; }
  return { g, sails }; };
const ships = [];

// ---------- the land strip and a backdrop ----------
put(tbox(3000, 2, 400, 3), MM.hill, 0, -1, 192);
for (let i = 0; i < 16; i++) { const x = -900 + i * 130 + rW() * 50, r = 50 + rW() * 40; const m = put(new THREE.SphereGeometry(r, 16, 10), i % 2 ? MM.hill : MM.hillD, x, -r * 0.6, -260 - rW() * 80, world, { cast: false }); m.scale.y = 0.5; }

// ================= WHARF (x 0) =================
{ flat(60, 30, MM.wharf, 0, 0.01, 5); for (let x = -28; x <= 28; x += 3) put(cyl(0.22, 0.22, 2.6, 8), MM.pile, x, -0.9, -8.1);
  put(tbox(60, 0.3, 0.4, 2), MM.woodD, 0, 0.05, -8.0); for (const x of [-12, 0, 12]) { put(cyl(0.2, 0.26, 0.8, 10), MM.woodD, x, 0.4, -7.4); }
  const s = brig(2, -12.4); ships.push(s);
  for (const [x, z, m, sz] of [[-6, -5.6, MM.crateP, 1.1], [-5.2, -4.4, MM.crateP, 1.1], [-6.4, -4.4, MM.crateP, 1.0], [-5.8, -5.0, MM.crateP, 0.9], [7, -5.4, MM.crate, 1.0], [8.2, -5.0, MM.crate, 1.0]]) crate(x, z, m, sz);
  { const c = crate(-5.9, -5.0, MM.crateP, 1.0); c.position.y = 1.55; }
  barrel(5.4, -6, world); barrel(6.2, -6.6, world);
  // a cargo crane on the wharf edge
  { const c = grp(-9, 0, -7); put(cyl(0.2, 0.25, 6, 8), MM.woodD, 0, 3, 0, c); const arm = put(cyl(0.12, 0.12, 5, 6), MM.woodD, 0, 5.6, -1.6, c); arm.rotation.x = 1.0; put(cyl(0.02, 0.02, 3, 4), MM.rope, 0, 4.4, -3.6, c, { cast: false }); }
  // the street behind: brick buildings facing -z, the counting house in the middle
  house(0, 14, 12, 8, MM.brick1, Math.PI); house(-14, 14, 11, 9, MM.brick2, Math.PI, MM.roofR); house(14, 14, 11, 7, MM.brick3, Math.PI); house(-27, 14, 11, 8, MM.brick4, Math.PI); house(27, 14, 11, 9, MM.brick2, Math.PI, MM.roofR);
  for (const x of [-20, 20]) tree(x, 9, 6); }

// ================= ISLAND (x 400) =================
const IX = 400;
{ flat(80, 40, MM.sand, IX, 0.01, 10); flat(12, 8, MM.wharf, IX - 4, 0.03, -4.5); for (let x = IX - 10; x <= IX + 2; x += 3) put(cyl(0.2, 0.2, 2.6, 8), MM.pile, x, -0.9, -8.2);
  const s = brig(IX + 2, -12.4); ships.push(s);
  // an open-air copper kettle of molasses on a stone fire-box
  put(cyl(1.2, 0.9, 1.0, 20), MM.copper, IX + 6, 1.1, 3); put(cyl(1.12, 1.12, 0.05, 20), MM.molasses, IX + 6, 1.58, 3, world, { cast: false }); put(tbox(2.4, 0.6, 2.4, 1), MM.stoneW, IX + 6, 0.3, 3);
  for (const dx of [-0.3, 0, 0.3]) put(new THREE.ConeGeometry(0.14, 0.34, 6), MM.fire, IX + 6 + dx, 0.17, 4.25, world, { cast: false });
  for (const [x, z] of [[IX - 0.4, 6.4], [IX + 0.4, 7.2], [IX + 12.4, 6.8], [IX - 6, -5.4], [IX - 7, -5.8]]) barrel(x, z);
  for (const [x, z, h] of [[IX - 14, 4, 7], [IX - 10, 12, 8], [IX + 16, 6, 7.5], [IX + 20, 14, 6], [IX - 20, 10, 6.5], [IX + 13, -2, 6], [IX - 3, 16, 7]]) palm(x, z, h);
  // a white warehouse with red roof behind
  house(IX - 6, 20, 12, 5, MM.whiteW, Math.PI, MM.roofR); }

// ================= NEWCASTLE (x 800) =================
const NX = 800; const smokeSpots = [];
{ flat(70, 30, MM.quay, NX, 0.01, 6); put(tbox(70, 1.4, 0.6, 3), MM.stoneW, NX, -0.6, -8.0);
  const s = brig(NX + 2, -12.4); ships.push(s);
  // coal heaps and a coal chute along the quay
  for (const [x, z, r] of [[NX - 10, -2, 2.4], [NX - 14, 1, 3], [NX + 12, -1, 2.6], [NX + 16, 3, 3.2]]) { const m = put(new THREE.ConeGeometry(r, r * 0.9, 9), MM.coal, x, r * 0.45, z); for (let i = 0; i < 6; i++) put(new THREE.DodecahedronGeometry(0.25 + rW() * 0.2), MM.coalL, x + (rW() - 0.5) * r * 1.6, 0.2, z + (rW() - 0.5) * r * 1.6); }
  for (const [x, z, sz] of [[NX + 4.2, -1.2, 1.1], [NX + 5.4, -1.6, 1.1], [NX + 4.8, -0.4, 1.0], [NX + 4.8, -1.4, 0.9]]) { const c = crate(x, z, MM.crateC, sz); if (sz === 0.9) c.position.y = 1.55; }
  // terraced houses behind
  for (let i = 0; i < 7; i++) house(NX - 30 + i * 10, 16, 9.6, 6 + (i % 3), [MM.brick3, MM.brick4][i % 2], Math.PI);
  // across the river: a hill with a pithead wheel and chimneys
  const far = grp(NX, 0, -78); put(tbox(200, 6, 40, 3), MM.hillD, 0, 1, 0, far);
  { const ph = grp(-8, 4, 8, 0, far); for (const s2 of [-1, 1]) { const l = put(tbox(0.4, 14, 0.4, 1), MM.wheel, s2 * 2.4, 7, 0, ph); l.rotation.z = s2 * -0.15; } put(tbox(5.6, 0.4, 0.5, 1), MM.wheel, 0, 13.4, 0, ph);
    const w = put(new THREE.TorusGeometry(2.4, 0.18, 8, 24), MM.wheel, 0, 13.8, 0.4, ph); for (let i = 0; i < 4; i++) { const sp = put(tbox(4.8, 0.12, 0.12, 1), MM.wheel, 0, 13.8, 0.4, ph); sp.rotation.z = i * Math.PI / 4; } put(tbox(6, 4, 6, 2), MM.brick4, 0, 2, -4, ph); }
  for (const [x, h] of [[-30, 22], [14, 26], [34, 20], [-46, 18]]) { put(cyl(1.1, 1.5, h, 10), MM.brick3, x, 4 + h / 2, 6, far); smokeSpots.push([NX + x, 4 + h, -72]); } }

// ================= MANSION (x -300) =================
const MX = -300;
{ flat(80, 40, MM.grass, MX, 0.01, 6); flat(4, 16, MM.path, MX, 0.02, -2);
  const m = grp(MX, 0, -16); put(tbox(22, 9, 12, 2), MM.mansion, 0, 4.5, 0, m); put(tbox(23, 0.5, 13, 2), MM.trim, 0, 9.2, 0, m);
  { const r = gable(23, 3.4, 13, MM.roof, 0, 9.4, 0, m); r.rotation.y = 0; }
  for (let i = 0; i < 4; i++) put(cyl(0.35, 0.4, 7.6, 14), MM.trim, -4.5 + i * 3, 3.8, 6.6, m); put(tbox(13, 0.6, 1.6, 1), MM.trim, 0, 7.9, 6.6, m); { const p = gable(13.2, 2.2, 1.6, MM.trim, 0, 8.2, 6.6, m); }
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { if (f === 0 && (i === 2 || i === 3)) continue; const x = -8.75 + i * 3.5, y = 2.6 + f * 3.8; put(tbox(1.4, 2.2, 0.1, 1), MM.window, x, y, 6.02, m, { cast: false }); for (const s2 of [-1, 1]) put(tbox(0.5, 2.2, 0.08, 1), MM.shutter, x + s2 * 1.0, y, 6.04, m, { cast: false }); }
  put(tbox(2, 3, 0.2, 1), MM.shutter, 0, 1.5, 6.05, m); put(tbox(6, 0.3, 3, 1), MM.trim, 0, 0.15, 7.6, m);
  // the cupola with a gilt eagle
  put(tbox(3, 2.4, 3, 1), MM.mansion, 0, 13.8, 0, m); put(new THREE.ConeGeometry(2.3, 1.6, 4), MM.roof, 0, 15.8, 0, m).rotation.y = Math.PI / 4;
  { const e = grp(0, 16.7, 0, 0, m); put(new THREE.SphereGeometry(0.5, 12, 8), MM.gold, 0, 0.4, 0, e); for (const s2 of [-1, 1]) { const wg = put(tbox(1.6, 0.12, 0.6, 1), MM.gold, s2 * 0.9, 0.7, 0, e); wg.rotation.z = s2 * 0.5; } put(new THREE.ConeGeometry(0.16, 0.4, 6), MM.gold, 0, 0.8, 0.4, e).rotation.x = Math.PI / 2; }
  // the garden of wooden statues: figures on tall pillars either side of the path
  for (const [x, z] of [[-6, 2], [-6, -3], [-11, 0], [6, 2], [6, -3], [11, 0], [-15, -4], [15, -4]]) { const g = grp(MX + x, 0, z); put(tbox(0.9, 3.2, 0.9, 1), MM.trim, 0, 1.6, 0, g);
    put(cyl(0.32, 0.4, 1.4, 10), MM.statueD, 0, 3.9, 0, g); put(new THREE.SphereGeometry(0.34, 12, 9), MM.statue, 0, 4.85, 0, g); put(cyl(0.28, 0.32, 0.3, 10), MM.statueD, 0, 5.2, 0, g); const a = put(cyl(0.08, 0.08, 0.9, 6), MM.statueD, 0.36, 4.3, 0, g); a.rotation.z = 0.9; }
  for (let i = -3; i <= 3; i++) if (i) put(tbox(4, 1.0, 1.0, 1), MM.hedge, MX + i * 5, 0.5, 9.5);
  for (const [x, z] of [[MX - 26, -6], [MX + 26, -8], [MX - 30, 6], [MX + 30, 4]]) tree(x, z, 7); }

// ================= STUDY (x -600) =================
const SX = -600;
{ flat(12, 10, MM.floorS, SX, 0.03, 0); flat(4, 3, MM.rug, SX, 0.04, 0.2); put(tbox(12, 5, 0.3, 2), MM.study, SX, 2.5, -4.2); for (const s of [-1, 1]) put(tbox(0.3, 5, 10, 2), MM.study, SX + s * 6, 2.5, 0);
  { const c = put(new THREE.PlaneGeometry(12, 10), MM.woodD, SX, 5, 0, world, { cast: false }); c.rotation.x = Math.PI / 2; }
  // shelves of books on the back wall, a window
  put(tbox(4, 3.6, 0.5, 1), MM.woodD, SX - 3.4, 1.8, -3.8); plane(3.6, 3.2, MM.books, SX - 3.4, 1.9, -3.54); put(tbox(1.8, 2.4, 0.08, 1), MM.window, SX + 3, 2.6, -4.02);
  // the desk with papers, an inkwell, a quill and a candle
  put(tbox(3.0, 0.1, 1.3, 1), MM.wood, SX, 0.78, -1.6); for (const [x, z] of [[-1.4, -0.5], [1.4, -0.5], [-1.4, 0.5], [1.4, 0.5]]) put(tbox(0.1, 0.75, 0.1, 1), MM.woodD, SX + x, 0.38, -1.6 + z);
  put(tbox(0.5, 0.03, 0.7, 1), MM.paper, SX - 0.6, 0.85, -1.5).rotation.y = 0.2; put(tbox(0.45, 0.03, 0.6, 1), MM.paper, SX - 0.4, 0.87, -1.7).rotation.y = -0.3;
  put(cyl(0.08, 0.1, 0.14, 10), MM.ink, SX + 0.6, 0.9, -1.8); put(cyl(0.05, 0.05, 0.3, 8), MM.candle, SX + 1.1, 0.98, -1.9); put(new THREE.ConeGeometry(0.04, 0.1, 6), MM.flame, SX + 1.1, 1.18, -1.9, world, { cast: false });
  { const b = put(tbox(0.6, 0.08, 0.45, 1), MM.rug, SX + 0.1, 0.87, -1.35); } }

// ---------- clouds ----------
const clouds = [];
{ const r = P.rng(91);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = (r() - 0.5) * Math.PI * 2, d = 900 + r() * 300; m.position.set(200 + Math.cos(a) * d, 150 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- per-frame state ----------
function worldState(S, f) {
  waterU.t.value = f / 30;
  ships.forEach((s, i) => { s.g.position.y = Math.sin(f * 0.09 + i) * 0.08; s.g.rotation.x = Math.sin(f * 0.07 + i) * 0.015; const k = S.sails ?? 0;
    s.sails.forEach((sl) => { sl.scale.y = 0.15 + 0.85 * k; sl.position.y = sl.userData.y0 + (sl.userData.y1 - sl.userData.y0) * k; }); });
  if (S.shipX !== undefined) ships[S.shipI || 0].g.position.x = S.shipX;
}
