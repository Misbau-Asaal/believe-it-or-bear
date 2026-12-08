// ================= 16 Unsinkable Sam: the open Atlantic, three warships, and a home on dry land =================
// Replaces the engine's example world (see tools/patch_engine.py). The sea surface is y 0 everywhere; ships face +x.
// BISMARCK at (0, 0, 0): a grey battleship 70 long (deck y 4), no flags. S.bis = { sink 0..1 }.
// COSSACK at (400, 0, 0): a destroyer 40 long, deck y 2.6, rails along both sides (z +-3); S.cos = { sink 0..1 }.
// ARK ROYAL at (800, 0, 0): a carrier 90 long, flight deck top y 12.6 (z -9..9), island on the -z side, biplanes aft; S.ark = { list 0..1 }.
// S.plank = { x, z, ry } a floating plank (bobbing); S.launch = { x, z, ry } a small motor launch; S.torp = { x, z0, z } a torpedo wake.
// LAND at x < -380: ground top y 1.5; a quay edge at x -380; the "HOME FOR SAILORS" front at x -398 facing +x, centred z 0;
//   a doorstep at (-396.6, 1.5, 0); the Rock of Gibraltar far off to the south-west.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const clampTex = (c) => { const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const FONT = (s, w = 'bold') => `${w} ${s}px "DejaVu Serif", "DejaVu Sans", Georgia, serif`;
const rW = P.rng(1941);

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
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), waterMat); w.rotation.x = -Math.PI / 2; w.position.y = 0; w.userData.nd = waterNd; w.receiveShadow = false; scene.add(w); }

// ---------- textures ----------
const hullTex = (col, band) => { const [c, g] = cv2(1024, 128), r = P.rng(col.length); g.fillStyle = col; g.fillRect(0, 0, 1024, 128); g.fillStyle = band; g.fillRect(0, 100, 1024, 28);
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 2, 100); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(40,30,20,.12)'; g.fillRect(r() * 1024, r() * 90, 3, 10 + r() * 30); }
  g.fillStyle = 'rgba(20,20,24,.55)'; for (let x = 30; x < 1000; x += 46) { g.beginPath(); g.arc(x, 30, 5, 0, 7); g.fill(); } return c; };
const deckTex = (lines) => { const [c, g] = cv2(256, 1024); g.fillStyle = '#7a7a76'; g.fillRect(0, 0, 256, 1024); g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 1024; y += 16) g.fillRect(0, y, 256, 2);
  if (lines) { g.fillStyle = '#f2f0e8'; for (let y = 20; y < 1024; y += 90) g.fillRect(124, y, 8, 50); g.fillRect(6, 0, 6, 1024); g.fillRect(244, 0, 6, 1024); } return c; };
const plankTex = () => { const [c, g] = cv2(256, 64); g.fillStyle = '#a07a4a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = 'rgba(60,36,16,.5)'; g.lineWidth = 2; for (let y = 8; y < 64; y += 12) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 170, y - 4, 256, y); g.stroke(); }
  g.fillStyle = '#3a2a1e'; for (const x of [20, 236]) { g.beginPath(); g.arc(x, 32, 4, 0, 7); g.fill(); } return c; };
const brickTex = () => { const [c, g] = cv2(512, 512), r = P.rng(7); g.fillStyle = '#9a4a3a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 10) for (let x = (y / 10) % 2 * 12; x < 512; x += 24) { g.fillStyle = `rgba(${60 + r() * 40},20,10,${0.12 + r() * 0.15})`; g.fillRect(x, y, 22, 8); }
  for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { if (f === 1 && (i === 1 || i === 2)) continue; const x = 40 + i * 118, y = 60 + f * 190; g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, y - 10, 72, 128); g.fillStyle = '#2e3a48'; g.fillRect(x, y, 60, 110); g.fillStyle = '#e8dcc8'; g.fillRect(x + 28, y, 4, 110); g.fillRect(x, y + 52, 60, 4);
    if (r() < 0.5) { g.fillStyle = '#f4eee0'; g.fillRect(x + 2, y + 2, 24, 48); } }
  g.fillStyle = '#d8ccb4'; g.fillRect(0, 230, 512, 14); return c; };
const signTex = (lines, sizes, bg, fg, W = 1024, Hh = 256) => { const [c, g] = cv2(W, Hh); g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, Hh - 28); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = FONT(sizes[i]); g.fillStyle = fg; g.fillText(t, W / 2, Hh * (i + 0.5) / lines.length + 4); }); return c; };
const stoneTex = () => { const [c, g] = cv2(256, 256), r = P.rng(5); g.fillStyle = '#a8a094'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 * 24; x < 256; x += 48) { g.strokeStyle = 'rgba(60,56,50,.5)'; g.lineWidth = 3; g.strokeRect(x, y, 48, 32); g.fillStyle = `rgba(255,255,255,${r() * 0.1})`; g.fillRect(x + 3, y + 3, 42, 26); } return c; };

// ---------- materials ----------
const MM = {
  bisHull: texM(hullTex('#7e848c', '#5a2a2a'), 1, 1), cosHull: texM(hullTex('#9aa4ac', '#5a2a2a'), 1, 1), arkHull: texM(hullTex('#8a9096', '#5a2a2a'), 1, 1),
  grey: toon({ color: '#868c94' }), greyL: toon({ color: '#a8b0b8' }), greyD: toon({ color: '#4a5058' }), deck: texM(deckTex(false), 1, 4), flight: texM(deckTex(true), 1, 4),
  gun: toon({ color: '#3a3e44' }), wood: toon({ color: '#9a7448' }), plank: toon({ map: P.tex(plankTex()) }), white: toon({ color: '#f2f0ea' }), black: toon({ color: '#1e1c22' }),
  plane: toon({ color: '#c8c4a8' }), planeD: toon({ color: '#7a7a62' }), rail: toon({ color: '#d8dce0' }), launch: toon({ color: '#e8e2d4' }), launchD: toon({ color: '#3a4a6a' }),
  ground: toon({ color: '#8a8a7a' }), cobble: toon({ color: '#7a746a' }), stone: texM(stoneTex(), 8, 1), brick: toon({ map: clampTex(brickTex()) }), roof: toon({ color: '#4a4448' }),
  sign: toon({ map: clampTex(signTex(['HOME FOR SAILORS'], [110], '#1e2a4a', '#f2e6c4')) }), door: toon({ color: '#2a3a5a' }), mat: toon({ color: '#c8282b' }), cushion: toon({ color: '#d8a83a' }),
  rock: toon({ color: '#b8b0a0' }), rockD: toon({ color: '#8a8478' }), leaf: toon({ color: '#5c8a3c' }), trunk: toon({ color: '#6a4a32' }), lamp: new THREE.MeshBasicMaterial({ color: '#fff2c8' }),
};
const put = (geo, mat, x, y, z, parent = world, opts = {}) => add(geo, mat, x, y, z, parent, opts);
const grp = (x, y, z, ry = 0, parent = world) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const flat = (w, d, mat, x, y, z, parent = world) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const plane = (w, h, mat, x, y, z, ry = 0, parent = world) => { const m = put(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.y = ry; return m; };
const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);

/** a hull: side profile (length L along x, keel y0 .. deck y1, raked bow), beam B, tapered to a point over the forward `bow` length */
const hull = (L, B, y0, y1, mat, parent, bow = 0.25, sheer = 0.6) => {
  const sh = new THREE.Shape(); sh.moveTo(-L / 2, y1); sh.lineTo(L / 2 - 2, y1 + sheer); sh.lineTo(L / 2 + 1.5, y1 + sheer * 1.4); sh.lineTo(L / 2 - 3, y0); sh.lineTo(-L / 2 + 2, y0); sh.lineTo(-L / 2 - 0.5, y1 - (y1 - y0) * 0.35); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: B, bevelEnabled: false }); geo.translate(0, 0, -B / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv, x0 = L / 2 - L * bow;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), k = x > x0 ? Math.max(0.02, 1 - (x - x0) / (L / 2 + 1.5 - x0)) : x < -L / 2 + 4 ? 0.75 + 0.25 * (x + L / 2 + 0.5) / 4.5 : 1; pos.setZ(i, pos.getZ(i) * Math.sqrt(k));
    uv.setXY(i, (x + L / 2) / L, (pos.getY(i) - y0) / (y1 - y0)); }
  geo.computeVertexNormals(); const m = put(geo, mat, 0, 0, 0, parent); return m; };
/** a deck plate following the hull's plan shape */
const deckPlate = (L, B, y, mat, parent, bow = 0.25) => { const sh = new THREE.Shape(), x0 = L / 2 - L * bow; sh.moveTo(-L / 2, -B / 2 * 0.8); sh.lineTo(x0, -B / 2); sh.quadraticCurveTo(L / 2 - 3, -B / 2 * 0.6, L / 2 + 1.2, 0); sh.quadraticCurveTo(L / 2 - 3, B / 2 * 0.6, x0, B / 2); sh.lineTo(-L / 2, B / 2 * 0.8); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh); geo.rotateX(Math.PI / 2); const m = put(geo, mat, 0, y, 0, parent, { cast: false }); m.material.side = THREE.DoubleSide; return m; };
/** a gun turret with twin barrels pointing +x (or -x with dir -1) */
const turret = (x, y, w, parent, dir = 1, len = 6) => { const g = grp(x, y, 0, dir > 0 ? 0 : Math.PI, parent); put(tbox(w, w * 0.4, w * 0.9, 1), MM.grey, 0, w * 0.2, 0, g);
  for (const z of [-w * 0.2, w * 0.2]) { const b = put(cyl(w * 0.07, w * 0.08, len, 8), MM.gun, w / 2 + len / 2 - 0.3, w * 0.22, z, g); b.rotation.z = -Math.PI / 2 + 0.06; } return g; };
const railing = (L, z, y, parent, x0 = -L / 2) => { for (let x = x0; x <= x0 + L; x += 1.4) put(cyl(0.03, 0.03, 0.9, 5), MM.rail, x, y + 0.45, z, parent);
  for (const h of [0.5, 0.9]) { const r = put(cyl(0.025, 0.025, L, 5), MM.rail, x0 + L / 2, y + h, z, parent); r.rotation.z = Math.PI / 2; } };
const biplane = (x, y, z, parent, ry = 0) => { const g = grp(x, y, z, ry, parent); put(tbox(5.4, 0.8, 0.9, 1), MM.plane, 0, 1.0, 0, g); put(tbox(1.2, 0.5, 0.7, 1), MM.planeD, -2.9, 1.2, 0, g);
  for (const yy of [0.9, 2.2]) put(tbox(1.4, 0.1, 6.8, 1), MM.plane, 0.6, yy, 0, g); for (const zz of [-2.6, 2.6]) put(tbox(0.08, 1.3, 0.08, 1), MM.planeD, 0.6, 1.55, zz, g);
  put(tbox(0.1, 1.2, 1.0, 1), MM.planeD, -2.6, 1.8, 0, g); put(tbox(0.9, 0.1, 2.4, 1), MM.plane, -2.6, 1.3, 0, g); put(cyl(0.12, 0.12, 0.3, 8), MM.gun, 2.8, 1.0, 0, g).rotation.z = Math.PI / 2;
  for (const zz of [-0.8, 0.8]) put(cyl(0.25, 0.25, 0.12, 12), MM.black, 0.8, 0.25, zz, g).rotation.x = Math.PI / 2; return g; };

// ================= BISMARCK (0, 0, 0) =================
const bis = grp(0, 0, 0); const bisIn = grp(0, 0, 0, 0, bis);
{ hull(70, 11, -3, 4, MM.bisHull, bisIn, 0.22); deckPlate(70, 11, 4.62, MM.deck, bisIn, 0.22);
  turret(24, 4.6, 4.2, bisIn); turret(16, 5.4, 4.2, bisIn); turret(-18, 5.4, 4.2, bisIn, -1); turret(-26, 4.6, 4.2, bisIn, -1);
  put(tbox(14, 3, 7, 2), MM.grey, 4, 6.1, 0, bisIn); put(tbox(9, 3, 6, 2), MM.greyL, 6, 9.1, 0, bisIn); put(tbox(3.4, 6, 3.4, 1), MM.grey, 8, 13.6, 0, bisIn); put(cyl(1.6, 1.6, 0.8, 16), MM.greyD, 8, 17, 0, bisIn);
  put(cyl(2.2, 2.4, 6, 16), MM.grey, -3, 10, 0, bisIn); put(cyl(2.25, 2.25, 0.8, 16), MM.greyD, -3, 13.2, 0, bisIn); put(cyl(0.2, 0.25, 14, 6), MM.greyD, -9, 12, 0, bisIn);
  for (const s of [-1, 1]) for (const x of [-8, -2, 4]) turret(x, 7.6, 1.6, bisIn, 1, 2.4).position.z = s * 3.6; }

// ================= COSSACK (400, 0, 0) =================
const cos = grp(400, 0, 0); const cosIn = grp(0, 0, 0, 0, cos);
{ hull(40, 6, -2, 2.6, MM.cosHull, cosIn, 0.25, 0.4); deckPlate(40, 6, 3.02, MM.deck, cosIn, 0.25);
  turret(13, 3.0, 2.2, cosIn, 1, 3); turret(9, 3.6, 2.2, cosIn, 1, 3); turret(-14, 3.0, 2.2, cosIn, -1, 3);
  put(tbox(5, 2.6, 4.4, 2), MM.greyL, 4.5, 4.3, 0, cosIn); put(tbox(3, 1.6, 3.6, 1), MM.greyL, 5, 6.4, 0, cosIn); for (let i = 0; i < 5; i++) put(tbox(0.05, 0.5, 0.7, 1), MM.black, 6.53, 6.5, -1.4 + i * 0.7, cosIn, { cast: false });
  for (const x of [0, -4.5]) { put(cyl(0.9, 1.0, 4, 14), MM.greyL, x, 4.8, 0, cosIn); put(cyl(0.92, 0.92, 0.5, 14), MM.black, x, 6.9, 0, cosIn); }
  put(cyl(0.12, 0.15, 10, 6), MM.greyD, 2.5, 7.5, 0, cosIn); put(tbox(0.1, 0.1, 3, 1), MM.greyD, 2.5, 10, 0, cosIn);
  for (const s of [-1, 1]) railing(30, s * 2.85, 3.02, cosIn, -17);
  // life rings on the rail
  for (const x of [-6, 10]) { const r = put(new THREE.TorusGeometry(0.35, 0.09, 8, 16), MM.mat, x, 3.6, 2.92, cosIn); } }

// ================= ARK ROYAL (800, 0, 0) =================
const ark = grp(800, 0, 0); const arkIn = grp(0, 0, 0, 0, ark);
{ hull(90, 14, -3, 8, MM.arkHull, arkIn, 0.2, 0.5); put(tbox(84, 4, 15, 3), MM.grey, -2, 10, 0, arkIn);
  put(tbox(104, 0.6, 20, 3), MM.flight, 0, 12.3, 0, arkIn).rotation.y = 0; 
  put(tbox(16, 6, 3.4, 2), MM.greyL, 8, 15.6, -8.2, arkIn); put(tbox(8, 3, 3, 2), MM.greyL, 9, 20, -8.2, arkIn); put(tbox(5, 5, 2.6, 1), MM.grey, 2, 17.5, -8.2, arkIn);
  put(cyl(0.15, 0.2, 10, 6), MM.greyD, 11, 25, -8.2, arkIn); for (let i = 0; i < 6; i++) put(tbox(0.7, 0.5, 0.05, 1), MM.black, 5.6 + i * 1.2, 20.4, -6.68, arkIn, { cast: false });
  for (const [x, z] of [[-24, 2], [-33, -3], [-41, 3]]) biplane(x, 12.6, z, arkIn, 0);
  for (const s of [-1, 1]) for (let x = -40; x <= 40; x += 2) put(cyl(0.03, 0.03, 0.7, 4), MM.rail, x, 12.95, s * 9.8, arkIn); }

// ---------- the plank and the launch ----------
const plankG = grp(0, 0, 0); plankG.visible = false; { const p = put(tbox(2.0, 0.14, 0.45, 1), MM.plank, 0, 0.04, 0, plankG); for (const [x, z] of [[-1.4, 0.6], [1.6, -0.7]]) put(tbox(0.6, 0.06, 0.12, 1), MM.wood, x, 0.03, z, plankG).rotation.y = 0.6; }
const launchG = grp(0, 0, 0); launchG.visible = false;
{ hull(7, 2.4, -0.4, 0.8, MM.launch, launchG, 0.3, 0.2); deckPlate(7, 2.4, 0.82, MM.wood, launchG, 0.3); put(tbox(2.2, 1.0, 1.8, 1), MM.launchD, -0.4, 1.3, 0, launchG); put(tbox(0.1, 0.6, 1.6, 1), MM.greyL, 0.72, 1.5, 0, launchG); }

// a torpedo's wake: a white streak on the water from (x, z0) to (x, z); S.torp = { x, z0, z }
const torpG = grp(0, 0, 0); torpG.visible = false; const wakeM = flat(1, 1, MM.white, 0, 0.06, 0, torpG); const torpHead = put(cyl(0.25, 0.25, 2.2, 10), MM.gun, 0, 0.05, 0, torpG); torpHead.rotation.x = Math.PI / 2;

// ================= LAND (x < -380) =================
const LX = -380, LY = 1.5;
{ put(tbox(400, 3, 600, 3), MM.ground, LX - 200, LY - 1.5, 0); put(tbox(0.6, 3.4, 600, 3), MM.stone, LX + 0.2, LY - 1.6, 0);
  flat(12, 600, MM.cobble, LX - 6, LY + 0.01, 0);
  // bollards on the quay
  for (let z = -40; z <= 40; z += 8) put(cyl(0.25, 0.3, 0.7, 10), MM.black, LX - 0.8, LY + 0.35, z);
  // the Home for Sailors: a two-storey brick front facing +x, a sign, a door, a step, a mat, a cushion
  const h = grp(LX - 18, 0, 0, Math.PI / 2); put(tbox(16, 10, 12, 2), MM.brick, 0, LY + 5, -6, h); plane(16, 10, MM.brick, 0, LY + 5, 0.02, 0, h);
  put(tbox(16.6, 0.5, 0.8, 1), MM.roof, 0, LY + 10.1, 0, h); put(tbox(16, 3, 12, 2), MM.roof, 0, LY + 11.6, -6, h).rotation.x = 0;
  plane(9, 1.4, MM.sign, 0, LY + 5.7, 0.08, 0, h); put(tbox(1.8, 2.8, 0.2, 1), MM.door, 0, LY + 1.4, 0.05, h); put(tbox(3, 0.25, 1.2, 1), MM.stone, 0, LY + 0.12, 0.6, h);
  put(tbox(1.6, 0.04, 0.9, 1), MM.mat, 0, LY + 0.27, 0.7, h);
  for (const s of [-1, 1]) { put(tbox(2.4, 0.4, 0.5, 1), MM.wood, s * 4.6, LY + 1.0, 0.6, h); for (const k of [-1, 1]) put(tbox(0.1, 0.4, 0.4, 1), MM.black, s * 4.6 + k * 1.0, LY + 0.6, 0.6, h); }
  put(tbox(0.9, 0.25, 0.7, 1), MM.cushion, 1.6, LY + 0.14, 1.0, h);
  // more houses along the street
  for (const z of [-30, -15, 15, 30]) { const g = grp(LX - 18, 0, z, Math.PI / 2); put(tbox(14, 8 + Math.abs(z) % 3, 12, 2), MM.brick, 0, LY + 4.5, -6, g); }
  // a lamp post and a tree
  put(cyl(0.08, 0.1, 4, 8), MM.black, LX - 9, LY + 2, 6); put(tbox(0.4, 0.6, 0.4, 1), MM.lamp, LX - 9, LY + 4.2, 6, world, { cast: false });
  { const t = grp(LX - 9, LY, -8); put(cyl(0.2, 0.3, 3, 7), MM.trunk, 0, 1.5, 0, t); for (let k = 0; k < 3; k++) put(new THREE.SphereGeometry(1.6 + k * 0.2, 12, 9), MM.leaf, (k - 1) * 0.8, 3.8 + k * 0.4, 0, t); }
  // the Rock of Gibraltar, far off
  const r = put(new THREE.ConeGeometry(120, 200, 7), MM.rock, -900, -20, 700, world, { cast: false }); r.scale.set(1.8, 1, 0.6); r.rotation.y = 0.5;
  const r2 = put(new THREE.ConeGeometry(80, 140, 6), MM.rockD, -760, -20, 760, world, { cast: false }); r2.scale.set(1.4, 1, 0.7); }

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
const sinkShip = (g, inner, k, opts) => { const { y, roll, pitch } = opts; inner.position.y = -k * y; inner.rotation.x = k * roll; inner.rotation.z = k * pitch; g.visible = k < 0.999; };
const bob = (g, f, a = 0.12, ph = 0) => { g.position.y = Math.sin(f * 0.12 + ph) * a; g.rotation.x = Math.sin(f * 0.09 + ph) * 0.02; g.rotation.z = Math.sin(f * 0.07 + ph) * 0.015; };
function worldState(S, f) {
  waterU.t.value = f / 30;
  const B = S.bis || {}, C = S.cos || {}, A = S.ark || {};
  bob(bis, f, 0.15, 1); sinkShip(bis, bisIn, B.sink || 0, { y: 16, roll: 0.9, pitch: -0.3 });
  bob(cos, f, 0.18, 2); sinkShip(cos, cosIn, C.sink || 0, { y: 9, roll: -0.25, pitch: -0.45 });
  bob(ark, f, 0.08, 3); const l = A.list || 0; arkIn.rotation.x = l * 0.32; arkIn.position.y = -l * 2.5;
  if (S.plank) { plankG.visible = true; plankG.position.set(S.plank.x, Math.sin(f * 0.16) * 0.08, S.plank.z); plankG.rotation.set(Math.sin(f * 0.11) * 0.06, S.plank.ry || 0, Math.sin(f * 0.13) * 0.05); } else plankG.visible = false;
  if (S.torp) { const { x, z0, z } = S.torp; torpG.visible = true; wakeM.scale.set(0.9, Math.max(0.01, Math.abs(z - z0)), 1); wakeM.position.set(x, 0.06, (z0 + z) / 2); torpHead.position.set(x, 0.05, z); } else torpG.visible = false;
  if (S.launch) { launchG.visible = true; launchG.position.set(S.launch.x, Math.sin(f * 0.15) * 0.1, S.launch.z); launchG.rotation.y = S.launch.ry || 0; } else launchG.visible = false;
}
