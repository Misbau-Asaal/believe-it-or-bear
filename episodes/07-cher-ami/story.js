// "The Pigeon Who Saved 194 Men" — shot plan timed to the Kokoro am_michael voice (51.14 s, 30 fps, 1534 frames; end card added after)
// Phrase frames: 5-111 "A pigeon with one leg saved almost two hundred soldiers." | 123-161 "At least, that's the legend." | 182-223 "October 1918." |
// 237-338 "Five hundred American soldiers were trapped in a French forest," | 351-386 "surrounded by Germans." | 413-472 "Then their own army started shelling them." |
// 494-517 "No radio." | 530-555 "No way out." | 567-606 "Just one pigeon left." | 619-655 "Her name was Cher Ami." | 678-722 "She took off through the gunfire." |
// 736-771 "A bullet hit her chest." | 783-825 "Another blinded one eye." | 837-887 "Her leg was nearly torn off." | 908-938 "She kept flying." |
// 950-1018 "Twenty-five miles in about half an hour." | 1039-1060 "Her note said:" | 1068-1106 "For heaven's sake, stop it." | 1127-1154 "The guns stopped." |
// 1167-1238 "One hundred ninety-four men walked out alive." | 1265-1324 "France gave her a medal for bravery." | 1344-1372 "And in 2021," |
// 1386-1483 "a DNA test revealed the hero everyone called "she"..." | 1495-1515 "was a he."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1534;
export const SHOTS = [
  { id: 'hook', a: 0, b: 175, light: 'museum' },
  { id: 'year', a: 176, b: 405, light: 'forest' },
  { id: 'battery', a: 406, b: 445, light: 'battery' },
  { id: 'shelled', a: 446, b: 488, light: 'forest' },
  { id: 'radio', a: 489, b: 526, light: 'forest' },
  { id: 'noway', a: 527, b: 563, light: 'forest' },
  { id: 'basket', a: 564, b: 670, light: 'forest' },
  { id: 'takeoff', a: 671, b: 735, light: 'forest' },
  { id: 'hits', a: 736, b: 900, light: 'sky' },
  { id: 'flight', a: 901, b: 945, light: 'sky' },
  { id: 'mile', a: 946, b: 1030, light: 'sky' },
  { id: 'loft', a: 1031, b: 1125, light: 'loft' },
  { id: 'stop', a: 1126, b: 1160, light: 'battery' },
  { id: 'walkout', a: 1161, b: 1262, light: 'forest' },
  { id: 'medal', a: 1263, b: 1342, light: 'loft' },
  { id: 'dna', a: 1343, b: 1533, light: 'museum' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut, easeIn } = M;

// ---------- lights ----------
const base = { fogNear: 120, fogFar: 1300, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 10 };
export const LIGHTS = {
  museum: { ...base, az: 150, el: 62, sky: '#f0e0c8', ground: '#7a5a3a', hemi: 1.35, sun: '#fff0d8', sunI: 2.0, fog: '#3a2a24', skyTop: '#2a2a3a', skyHor: '#4a3a34', gain: '#fff2e0', vig: 0.34, shadowExt: 6 },
  forest: { ...base, az: 120, el: 40, sky: '#c8ccc4', ground: '#6a5a40', hemi: 1.15, sun: '#f4e8d4', sunI: 2.1, fog: '#b8bcb4', fogNear: 18, fogFar: 140, skyTop: '#7a8a9a', skyHor: '#c4c8c0', gain: '#fff4e8', sat: 1.02, vig: 0.3 },
  battery: { ...base, az: 200, el: 38, sky: '#ccd0c8', ground: '#6a5a40', hemi: 1.15, sun: '#fff0dc', sunI: 2.2, fog: '#c0c4bc', fogNear: 30, fogFar: 260, skyTop: '#6a84a4', skyHor: '#ccd0c8', gain: '#fff6ea', vig: 0.28 },
  sky: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#7a9a4a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#cfe0ee', fogNear: 60, fogFar: 700, skyTop: '#2f78d8', skyHor: '#cfe2f4', gain: '#fff8ec', sat: 1.15, shadowExt: 14 },
  loft: { ...base, az: 110, el: 30, sky: '#f4e0c0', ground: '#8a7a4a', hemi: 1.2, sun: '#ffe2b4', sunI: 2.5, fog: '#efdcc0', fogNear: 40, fogFar: 400, skyTop: '#4a86d0', skyHor: '#f2dcc0', gain: '#fff0dc', shadowExt: 8 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places and paths ----------
const P = (x, y, z) => [x, y, z];
const BATT = 60, LOFT = 124, MUS = -60, BASKET = [0.55, 0.6];
const HILLS = [[-10, -4.2, -3, 8, 1.0, 1.6], [10.5, -4.2, -4, 8, 1.0, 1.6], [0, -5.5, -17, 10, 2.2, 0.8]];
const hillY = (x, z) => { let y = 0; for (const [cx, cy, cz, r, sx, sz] of HILLS) { const dx = (x - cx) / (r * sx), dz = (z - cz) / (r * sz), k = 1 - dx * dx - dz * dz; if (k > 0) y = Math.max(y, cy + 0.75 * r * Math.sqrt(k)); } return y; };
const GERMANS = [[-5.5, -13.6, 0], [-2.0, -14.0, 1], [1.6, -13.8, 2], [5.2, -13.5, 3], [-5.3, 0.2, 4], [-5.6, -3.0, 5], [5.4, -1.4, 6], [5.6, 1.4, 7]];
const MEN = [['dough1', 31, -1.7, 0.9], ['dough2', 32, 1.6, 1.3], ['dough3', 33, -2.9, -1.4], ['dough4', 34, 3.0, -0.9], ['dough1', 35, 0.3, -1.9]];
const HIT = [744, 790, 845];                                                   // chest, eye, leg
const hitsPos = (f) => { let y = 12; for (const h of HIT) if (f >= h) y -= 0.35 * Math.sin(Math.PI * Math.min(1, (f - h) / 16)); return [2 + (f - 736) * 0.06, y, 0]; };
const flightPos = (f) => { const t = ramp(f, 901, 945); return [lerp(70, 84, t), lerp(6.5, 4.2, t), 0.2]; };
const milePos = (f) => { const t = ramp(f, 948, 1028); return [lerp(89.2, 95.2, t), lerp(3.1, 2.8, t) + 0.06 * Math.sin(f * 0.3), 0.75]; };

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(MUS + 0.05, 1.5, 1.25), look: P(MUS, 1.42, 0), fov: 38 }, { f: 112, pos: P(MUS + 0.1, 1.3, 2.7), look: P(MUS, 1.05, 0), fov: 46 }, { f: 175, pos: P(MUS + 0.12, 1.3, 2.55), look: P(MUS, 1.07, 0), fov: 45 }],
  year: [{ f: 176, pos: P(-0.6, 4.4, 10.5), look: P(-0.9, 1.0, -5), fov: 48 }, { f: 300, pos: P(0.4, 1.45, 4.4), look: P(0, 0.85, 0), fov: 46 }, { f: 346, pos: P(0.35, 1.4, 4.1), look: P(0, 0.9, 0), fov: 46 },
    { f: 364, pos: P(0, 10, 10), look: P(0, 0, -3), fov: 70, ease: 'easeOut' }, { f: 405, pos: P(0.4, 10.4, 10.3), look: P(0, 0, -3), fov: 70 }],
  battery: [{ f: 406, pos: P(BATT - 5.5, 1.6, 6.5), look: P(BATT, 0.9, -0.3), fov: 50 }, { f: 445, pos: P(BATT - 5.2, 1.55, 6.2), look: P(BATT, 0.9, -0.3), fov: 48 }],
  shelled: [{ f: 446, pos: P(0.5, 1.25, 4.6), look: P(0, 0.9, -1), fov: 52 }, { f: 488, pos: P(0.45, 1.2, 4.3), look: P(0, 0.9, -1), fov: 50, roll: 2 }],
  radio: [{ f: 489, pos: P(0.18, 1.72, 1.7), look: P(0.02, 1.55, 0.2), fov: 40 }, { f: 526, pos: P(0.16, 1.7, 1.55), look: P(0.02, 1.55, 0.2), fov: 39 }],
  noway: [{ f: 527, pos: P(0, 2.5, 2.4), look: P(-5.5, 1.5, -1.3), fov: 50 }, { f: 541, pos: P(0, 2.5, 2.4), look: P(-5.5, 1.5, -1.3), fov: 50 }, { f: 556, pos: P(0, 2.5, 2.4), look: P(5.5, 1.5, -0.4), fov: 50, ease: 'easeOut' }, { f: 563, pos: P(0, 2.5, 2.4), look: P(5.5, 1.5, -0.4), fov: 49 }],
  basket: [{ f: 564, pos: P(0.7, 0.7, 1.75), look: P(0.55, 0.38, 0.6), fov: 44 }, { f: 612, pos: P(0.68, 0.66, 1.62), look: P(0.55, 0.38, 0.6), fov: 43 },
    { f: 628, pos: P(0.42, 0.56, 1.32), look: P(0.55, 0.36, 0.6), fov: 42 }, { f: 670, pos: P(0.42, 0.55, 1.26), look: P(0.55, 0.37, 0.6), fov: 41 }],
  takeoff: [{ f: 671, pos: P(0.3, 1.3, 3.4), look: P(0, 1.65, 0), fov: 50 }, { f: 690, pos: P(0.3, 1.3, 3.4), look: P(0, 1.9, 0), fov: 50 }, { f: 735, pos: P(0.3, 1.1, 3.1), look: P(0, 5.6, 0), fov: 56, ease: 'easeIn' }],
  flight: [{ f: 901, pos: P(72, 7.2, 5.5), look: P(78, 4.6, 0.3), fov: 52 }],
  loft: [{ f: 1031, pos: P(LOFT - 0.2, 2.0, 2.9), look: P(LOFT, 1.65, -0.9), fov: 48 }, { f: 1054, pos: P(LOFT - 0.1, 1.95, 2.7), look: P(LOFT, 1.7, -0.9), fov: 46 },
    { f: 1064, pos: P(LOFT, 1.82, 2.75), look: P(LOFT, 1.82, 1.5), fov: 42, ease: 'easeOut' }, { f: 1125, pos: P(LOFT, 1.82, 2.65), look: P(LOFT, 1.82, 1.5), fov: 40 }],
  stop: [{ f: 1126, pos: P(BATT + 1.7, 1.55, 3.6), look: P(BATT + 0.7, 1.2, 0.3), fov: 44 }, { f: 1160, pos: P(BATT + 1.6, 1.5, 3.4), look: P(BATT + 0.7, 1.2, 0.3), fov: 42 }],
  walkout: [{ f: 1161, pos: P(0.1, 1.5, 6.2), look: P(0, 1.1, -0.5), fov: 48 }, { f: 1262, pos: P(0.1, 1.45, 7.4), look: P(0, 1.15, 0.5), fov: 48 }],
  medal: [{ f: 1263, pos: P(LOFT + 1.15, 1.35, 3.2), look: P(LOFT + 1.15, 1.0, 0.2), fov: 48 }, { f: 1342, pos: P(LOFT + 1.15, 1.25, 2.7), look: P(LOFT + 1.2, 1.0, 0.2), fov: 46 }],
  dna: [{ f: 1343, pos: P(MUS + 0.5, 1.5, 3.3), look: P(MUS + 0.35, 1.1, 0.2), fov: 50 }, { f: 1430, pos: P(MUS + 0.45, 1.45, 3.0), look: P(MUS + 0.35, 1.1, 0.2), fov: 48 },
    { f: 1468, pos: P(MUS, 0.82, 1.75), look: P(MUS, 0.72, 0.43), fov: 42 }, { f: 1506, pos: P(MUS, 0.8, 1.65), look: P(MUS, 0.68, 0.43), fov: 42 },
    { f: 1518, pos: P(MUS, 1.45, 1.25), look: P(MUS, 1.46, 0), fov: 38, ease: 'easeOut' }, { f: 1533, pos: P(MUS, 1.45, 1.15), look: P(MUS, 1.46, 0), fov: 36, roll: 3 }],
};
const KICKS = [{ f: 414, a: 0.008 }, { f: 422, a: 0.008 }, { f: 430, a: 0.008 }, { f: 450, a: 0.02 }, { f: 462, a: 0.02 }, { f: 474, a: 0.02 }, { f: 744, a: 0.015 }, { f: 790, a: 0.015 }, { f: 845, a: 0.015 }, { f: 1497, a: 0.012 }];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'hits') { const p = hitsPos(f), sw = Math.sin(f * 0.03) * 0.25; c = { pos: [p[0] - 0.25 + sw, p[1] + 0.15, 2.6], look: [p[0] + 0.05, p[1] - 0.05, 0], fov: 42, roll: 0 };
    for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2]]; c.roll += s * 20; } } }
  else if (S.id === 'flight') { const p = flightPos(f); c = { pos: [p[0] - 2.4, p[1] + 0.8, 4.4], look: [p[0] + 0.7, p[1] - 0.5, 0.3], fov: 50, roll: -2 }; }
  else if (S.id === 'mile') { const k = smooth(ramp(f, 946, 1030)); c = { pos: [lerp(91.2, 92.4, k), 2.4, 4.6], look: [lerp(91.9, 92.6, k), 2.3, 0.6], fov: 46, roll: 0 }; }
  else c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[176, 0.45], [736, 0.3], [1343, 0.5]]) if (f >= a && f < a + 5) c.flash = k * (1 - (f - a) / 5);
  if (S.id === 'noway') c.shadowAt = P(0, 0, -3);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(MUS, 1.3, 0), year: P(0, 1.0, 0), battery: P(BATT - 0.5, 1, 0), shelled: P(0, 1, 0.2), radio: P(0.02, 1.6, 0.2), noway: P(0, 0, -2), basket: P(0.55, 0.36, 0.6),
  takeoff: P(0, 2, 0), loft: P(LOFT, 1.8, 1.5), stop: P(BATT + 0.9, 1.3, 0.9), walkout: P(0, 1.2, 1.5), medal: P(LOFT + 1.2, 1.0, 0.2), dna: P(MUS, 1.0, 0.4) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'hits') return { focus: 2.6, cinf: 6, near: 1 };
  if (S.id === 'flight') return { focus: 4.4, cinf: 0, near: 1 };
  if (S.id === 'mile') return { focus: 4.0, cinf: 4, near: 1 };
  if (S.id === 'dna' && f >= 1460 && f < 1510) return { focus: dist(C.pos, P(MUS, 0.72, 0.43)), cinf: 10, near: 1 };
  if (S.id === 'loft' && f >= 1060) return { focus: dist(C.pos, P(LOFT, 1.82, 1.5)), cinf: 10, near: 1 };
  const cinf = { noway: 0, year: f < 300 ? 0 : 6, battery: 4, basket: 11, radio: 11, walkout: 5 }[S.id] ?? 8;
  return { focus: dist(C.pos, FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
const kickBack = (f, t0) => (f >= t0 && f < t0 + 14 ? Math.sin(Math.PI * Math.min(1, (f - t0) / 3)) * (f - t0 < 3 ? 1 : Math.max(0, 1 - (f - t0 - 3) / 11)) : 0);
export const worldAt = (f) => {
  const S = shotAt(f), W = { helmet: null };
  W.lid = S.id === 'basket' ? back(ramp(f, 568, 580), 1.5) : S.id === 'takeoff' ? 1 : 0;
  W.recoil = [0, 1, 2].map((i) => S.id === 'battery' ? Math.max(kickBack(f, 414 + i * 8), kickBack(f, 438 + i * 2)) : 0);
  return W;
};

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const PIG = (T, o, pos, s, extra = {}) => ({ key: 'pg' + JSON.stringify(o), draw: (p) => T.pigeon(p, o), x: pos[0], y: pos[1], z: pos[2], s, ...extra });
const FLY = (T, o, pos, s, extra = {}) => ({ key: 'pf' + JSON.stringify(o), draw: (p) => T.pigeonFly(p, o), x: pos[0], y: pos[1], z: pos[2], s, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const bl = (f, seed) => blinkAt(f, seed);
const flap = (f, sp = 0.32) => q((f * sp) % 1, 2);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const men = (o = {}, sink = -0.5) => MEN.forEach(([who, seed, x, z], i) => per(who, seed, { expr: 'nervous', facing: 0, look: q(Math.sin(f * 0.05 + i), 1), L: 'hang', R: 'hang', ...(typeof o === 'function' ? o(i) : o) }, P(x, sink, z), { blob: false }));
  const germans = (rise, gs = 1) => GERMANS.forEach(([x, z, i]) => { const k = rise(i); if (k <= 0) return; per('german', 50 + i, { expr: 'stern', facing: 0, look: 0, L: 'hang', R: 'hang' }, P(x, hillY(x, z) - 0.95 * gs - 0.9 * (1 - k), z), { blob: false, s: gs }); });
  const major = (o, pos = P(0, 0, 0.2)) => per('major', 3, { expr: 'grim', facing: 0, look: 0, L: 'hang', R: 'hang', ...o }, pos);
  switch (S.id) {
    case 'hook': case 'dna': {
      const fin = S.id === 'dna', wink = (!fin && f >= 146 && f < 168) || (fin && f >= 1516);
      out.push(PIG(T, { expr: fin && f >= 1516 ? 'smug' : 'proud', stuffed: !wink, blink: wink && !fin ? 1 : 0, legs: 1, patch: true, medal: true }, P(MUS, 1.31, -0.04), 0.24, { blob: false }));
      if (fin) per('scientist', 61, { expr: f < 1395 ? 'neutral' : f < 1495 ? 'grin' : 'shock', facing: -0.3, look: -0.6, L: 'hang', R: f >= 1388 ? 'up' : 'hold', hold: { side: 1, item: 'tube' } }, P(MUS + 0.95, 0, 0.55));
      break;
    }
    case 'year': {
      men((i) => ({ expr: i % 2 ? 'nervous' : 'grim' }));
      major({ expr: 'grim', look: q(Math.sin(f * 0.04), 1) });
      germans((i) => (f < 351 ? 0 : back(ramp(f, 351 + i * 4, 363 + i * 4), 1.6)), 1.6);
      break;
    }
    case 'battery': {
      [0, 1, 2].forEach((i) => per('gunner', 40 + i, { expr: 'stern', facing: -0.3, look: -0.6, L: 'hang', R: 'temple' }, P(BATT - 3 + i * 3 + 0.9, 0, 0.3 + i * 0.3)));
      break;
    }
    case 'shelled': {
      const duck = f >= 452;
      men(() => ({ expr: duck ? 'shock' : 'nervous', L: duck ? 'temple' : 'hang', R: duck ? 'temple' : 'hang', tilt: duck ? q(3 * Math.sin(f * 0.7), 1) : 0 }));
      major({ expr: f >= 452 ? 'shock' : 'grim', L: f >= 452 ? 'up' : 'hang', R: f >= 452 ? 'up' : 'hang', tilt: f >= 452 ? q(2 * Math.sin(f * 0.6), 1) : 0 });
      break;
    }
    case 'radio': {
      major({ expr: f < 505 ? 'grim' : 'stubborn', L: f >= 508 ? 'hip' : 'hang', R: 'hold', hold: { side: 1, item: 'phone', cut: true }, look: 0.4 });
      break;
    }
    case 'noway': {
      men(() => ({ expr: 'nervous', look: q(Math.sin(f * 0.15), 1) }));
      major({ expr: 'nervous', look: q(Math.sin(f * 0.12), 1) });
      germans(() => 1);
      break;
    }
    case 'basket': {
      const up = back(ramp(f, 574, 590), 1.5), proud = f >= 630;
      out.push(PIG(T, { expr: proud ? 'proud' : 'neutral', blink: bl(f, 7), look: proud ? 0 : q(Math.sin(f * 0.1), 1), tilt: proud ? 0 : q(6 * Math.sin(f * 0.12), 1) }, P(BASKET[0] + 0.02, lerp(-0.1, 0.24, up), BASKET[1] + 0.02), 0.22, { blob: false }));
      break;
    }
    case 'takeoff': {
      const lift = smooth(ramp(f, 674, 684)), fly = easeIn(ramp(f, 686, 735));
      major({ expr: f < 686 ? 'grim' : 'stubborn', L: lift > 0.5 ? 'lift' : 'hang', R: lift > 0.5 ? 'lift' : 'hang', look: 0 });
      men(() => ({ expr: 'awe', look: 0 }));
      out.push(PIG(T, { expr: 'brave', wings: f < 686 ? 0.3 : q(0.5 + 0.5 * Math.sin(f * 1.6), 1), blink: 0, capsule: true }, P(lerp(0, 0.4, fly), lerp(1.6, 6.2, fly) + 0.3 * lift, 0.32), 0.3, { blob: false }));
      break;
    }
    case 'hits': {
      const p = hitsPos(f), hit = (h) => (f >= h && f < h + 16 ? q((f - h) / 16, 2) : 0);
      out.push(FLY(T, { ph: flap(f, f > 845 ? 0.22 : 0.3), patch: f >= 792, legDown: f >= 847, capsule: true, hit: hit(744) || hit(790) || hit(845) }, P(p[0] - 0.05, p[1] - 0.72, 0), 0.52, { blob: false, shadow: false }));
      break;
    }
    case 'mile': { const p = milePos(f);
      out.push(FLY(T, { ph: flap(f, 0.26), patch: true, legDown: true, capsule: true }, P(p[0], p[1] - 0.5, p[2]), 0.36, { blob: false, shadow: false }));
      break;
    }
    case 'flight': {
      const p = flightPos(f);
      out.push(FLY(T, { ph: flap(f, 0.26), patch: true, legDown: true, capsule: true }, P(p[0], p[1] - 0.5, p[2]), 0.36, { blob: false, shadow: false }));
      break;
    }
    case 'loft': {
      const land = smooth(ramp(f, 1031, 1042)), took = f >= 1050;
      if (f < 1042) out.push(FLY(T, { ph: flap(f, 0.3), patch: true, legDown: true, capsule: true }, P(lerp(LOFT - 2.2, LOFT - 0.35, land), lerp(2.6, 1.6, land), -0.8), 0.24, { blob: false }));
      else out.push(PIG(T, { expr: 'dazed', legs: 1, patch: true, capsule: !took, wings: f < 1048 ? 0.4 : 0, blink: 0 }, P(LOFT - 0.35, 1.97, -0.85), 0.2, { blob: false }));
      per('handler', 21, { expr: f < 1048 ? 'shock' : 'grim', facing: -0.4, look: -0.8, L: 'hang', R: f >= 1044 && f < 1052 ? 'reach' : 'hold', hold: took ? { side: 1, item: 'capsule' } : undefined }, P(LOFT + 0.45, 0, -0.1));
      break;
    }
    case 'stop': {
      per('gunner', 41, { expr: f < 1132 ? 'shock' : 'stern', facing: 0, look: 0, L: f >= 1130 ? 'up' : 'hang', R: 'hold', hold: { side: 1, item: 'phone' } }, P(BATT + 0.9, 0, 0.9));
      per('gunner', 40, { expr: f < 1140 ? 'stern' : 'relief', facing: -0.3, look: 0.4, L: 'hang', R: 'hang' }, P(BATT - 1.2, 0, 0.0));
      per('gunner', 42, { expr: f < 1140 ? 'stern' : 'relief', facing: 0.3, look: -0.4, L: 'hip', R: 'hang' }, P(BATT + 2.6, 0, 0.4));
      break;
    }
    case 'walkout': {
      const cheer = f >= 1214;
      MEN.forEach(([who, seed, x], i) => { const z = lerp(-3.5 - i * 0.6, 2.2 - i * 0.35, smooth(ramp(f, 1161 + i * 5, 1240))), walk = f < 1240 && !cheer;
        per(who, seed, { expr: cheer ? 'grin' : 'relief', facing: 0, look: 0, L: cheer && i % 2 ? 'up' : 'hang', R: cheer ? 'up' : 'hang', step: walk ? q(((f + i * 9) * 0.06) % 1, 2) : 0 }, P(x * 0.6, 0, z)); });
      per('major', 3, { expr: cheer ? 'smile' : 'relief', facing: 0, look: 0, L: 'hang', R: cheer ? 'wave' : 'hang', wv: f * 0.4, step: f < 1240 && !cheer ? q((f * 0.06) % 1, 2) : 0 }, P(0.15, 0, lerp(-2.6, 2.6, smooth(ramp(f, 1161, 1240)))));
      break;
    }
    case 'medal': {
      const pinned = f >= 1300;
      out.push(PIG(T, { expr: pinned ? 'proud' : 'neutral', legs: 1, patch: true, bandage: true, medal: pinned, blink: bl(f, 7) }, P(LOFT + 1.2, 0.7, 0.12), 0.34, { blob: false }));
      per('general', 71, { expr: pinned ? 'proud' : 'stern', facing: 0.4, look: 0.8, L: 'hip', R: f >= 1288 && f < 1302 ? 'reach' : 'hang' }, P(LOFT + 0.72, 0, 0.5));
      per('handler', 21, { expr: 'grin', facing: -0.3, look: -0.6, L: 'hang', R: pinned ? 'temple' : 'hang' }, P(LOFT + 1.68, 0, 0.3));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const tipOf = (i) => P(BATT - 3 + i * 3 + 0.2 - 1.63, 1.15, -0.5 + i * 0.3);
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('q', 126, 175, T.fxQuery, P(MUS + 0.32, 1.62, 0.05), 0.2); break;
    case 'battery': for (const t0 of [414, 422, 430, 438, 440, 442]) { const i = [414, 422, 430].includes(t0) ? (t0 - 414) / 8 : t0 - 438; const tp = tipOf(i); fx1('mz', t0, t0 + 16, T.fxMuzzle, P(tp[0] - 0.1, tp[1] - 0.55, tp[2]), 0.5); } break;
    case 'shelled': for (const [t0, x, z] of [[450, -2.2, -2.5], [462, 2.6, -3.2], [474, -0.8, -5.2]]) fx1('bm', t0, t0 + 26, T.fxBoom, P(x, -0.15, z), 1.1); break;
    case 'radio': fx1('bm', 495, 521, T.fxBoom, P(1.4, 0.2, -6), 0.9); break;
    case 'takeoff': if (f >= 690) { const t = q(((f - 690) / 18) % 1, 2); out.push(FX('zp' + t, (p) => T.fxZip(p, t), P(0, lerp(2.2, 4.8, ramp(f, 690, 735)), 0.5), 0.6)); } break;
    case 'hits': { const p = hitsPos(f); const t = q(((f - 736) / 14) % 1, 2); out.push(FX('zh' + t, (p2) => T.fxZip(p2, t), P(p[0] - 0.1, p[1] - 0.75, -0.3), 0.6));
      for (const h of HIT) fx1('ft', h, h + 18, T.fxFeathers, P(p[0] + 0.05, p[1] - 0.6, 0.15), 0.45, { order: 7 });
      if (f >= 852 && f < 892) { const t2 = q(((f - 852) / 20) % 1, 2); out.push(FX('dz' + t2, (p2) => T.fxDizzy(p2, t2), P(p[0] + 0.25, p[1] - 0.66, 0.1), 0.22, { order: 7 })); } break; }
    case 'loft': if (f >= 1056) { const k = q(easeOut(ramp(f, 1058, 1074)), 2); out.push(FX('nt' + k, (p) => T.fxMessage(p, k), P(LOFT, 1.47, 1.5), 0.34, { order: 8 })); } break;
    case 'stop': fx1('mz', 1126, 1150, T.fxMuzzle, P(BATT - 1.43, 0.6, -0.2), 0.45); break;
    case 'dna': {
      const fall = f >= 1497 ? q(easeIn(ramp(f, 1497, 1512)), 2) : 0;
      out.push(FX('pl' + fall, (p) => T.fxPlaque(p, fall), P(MUS, 0.3, 0.43), 0.4, { order: 6 }));
      if (f >= 1392 && f < 1470) { const k = q(ramp(f, 1392, 1410), 2); out.push(FX('dn' + k, (p) => T.fxDNA(p, k), P(MUS + 0.62, 1.0, 0.75), 0.3, { order: 6 })); }
      fx1('tw', 1520, 1533, T.fxTwinkle, P(MUS + 0.04, 1.4, 0.02), 0.1, { order: 8 });
      break;
    }
  }
  if (S.id === 'hook') out.push(FX('pl0', (p) => T.fxPlaque(p, 0), P(MUS, 0.3, 0.43), 0.4, { order: 6 }));
  return out;
};
