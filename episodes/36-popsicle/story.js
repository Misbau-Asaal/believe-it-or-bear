// "Popsicle" (Frank Epperson, 1905) - shots timed to the Kokoro am_michael voice (49.6 s, 30 fps, 1487 frames; end card after)
// 5-127 hook "invented by an eleven-year-old" | 128-161 "by accident" | 162-226 "1905, San Francisco" | 227-373 "mixing soda powder" |
// 374-437 "stirring with a wooden stick" | 438-490 "called inside" | 491-552 "forgets the cup in the cold" | 553-636 "below freezing" |
// 637-667 "next morning" | 668-745 "frozen solid" | 746-816 "stick standing straight up" | 817-869 "warm water" | 870-926 "grabs and pulls" |
// 927-1008 "a perfect pop slides out" | 1009-1047 "takes a lick" | 1048-1086 "it is amazing" | 1087-1136 "the Epsicle" |
// 1137-1204 "years later, his kids rename it" | 1205-1237 "Pop's sicle" | 1238-1310 "1924, he patents it" |
// 1311-1412 "a child's forgotten drink became the Popsicle" | 1413-1487 "sold by the billions every summer".
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1487;
const HX = 300, SX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 127, light: 'dusk' },
  { id: 'accident', a: 128, b: 161, light: 'dusk' },
  { id: 'y1905', a: 162, b: 226, light: 'dusk' },
  { id: 'mixing', a: 227, b: 373, light: 'dusk' },
  { id: 'stirring', a: 374, b: 437, light: 'dusk' },
  { id: 'inside', a: 438, b: 490, light: 'dusk' },
  { id: 'forgets', a: 491, b: 552, light: 'dusk' },
  { id: 'night', a: 553, b: 636, light: 'night' },
  { id: 'morning', a: 637, b: 667, light: 'morn' },
  { id: 'frozen', a: 668, b: 745, light: 'morn' },
  { id: 'stickup', a: 746, b: 816, light: 'morn' },
  { id: 'warmwater', a: 817, b: 869, light: 'morn' },
  { id: 'pulls', a: 870, b: 926, light: 'morn' },
  { id: 'pop', a: 927, b: 1008, light: 'morn' },
  { id: 'lick', a: 1009, b: 1047, light: 'morn' },
  { id: 'amazing', a: 1048, b: 1086, light: 'morn' },
  { id: 'epsicle', a: 1087, b: 1136, light: 'morn' },
  { id: 'yearslater', a: 1137, b: 1204, light: 'home' },
  { id: 'popsicle', a: 1205, b: 1237, light: 'home' },
  { id: 'patent', a: 1238, b: 1310, light: 'summer' },
  { id: 'twist', a: 1311, b: 1412, light: 'summer' },
  { id: 'billions', a: 1413, b: 1487, light: 'summer' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2600, sat: 1.02, glint: '#fff', waterDeep: '#3a4a52', waterShal: '#4a5a62', vig: 0.5, shadowExt: 16 };
export const LIGHTS = {
  dusk:  { ...base, az: 70, el: 16, sky: '#f0b878', ground: '#5a4430', hemi: 1.3, sun: '#ffb860', sunI: 1.5, fog: '#e0a878', skyTop: '#d88a5a', skyHor: '#f6cfa0', gain: '#ffe6c0', sat: 1.08, vig: 0.54 },
  night: { ...base, az: 120, el: 50, sky: '#3a4a74', ground: '#1e2436', hemi: 0.9, sun: '#aeb8e0', sunI: 0.8, fog: '#2e3a5a', skyTop: '#242e4e', skyHor: '#44507e', gain: '#cdd6f4', sat: 0.9, vig: 0.62 },
  morn:  { ...base, az: 95, el: 34, sky: '#cfe2ea', ground: '#5a6a52', hemi: 1.55, sun: '#fff4dc', sunI: 1.5, fog: '#bcd2da', skyTop: '#a8c4d2', skyHor: '#d8ecf2', gain: '#f6fbff', sat: 1.04, vig: 0.46 },
  home:  { ...base, az: 125, el: 40, sky: '#e8cf9c', ground: '#5a4632', hemi: 1.5, sun: '#ffdca0', sunI: 1.5, fog: '#d6b486', skyTop: '#c2a070', skyHor: '#ecd2a0', gain: '#fdefd4', sat: 1.06, vig: 0.46 },
  summer:{ ...base, az: 100, el: 58, sky: '#8ec4e4', ground: '#5a7a3a', hemi: 1.6, sun: '#fff6d8', sunI: 1.65, fog: '#bfe0ee', skyTop: '#6aa8d8', skyHor: '#bfe4f2', gain: '#fdfbec', sat: 1.12, vig: 0.42 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(2.8, 4.1, -0.2), look: P(-0.1, 3.1, -7), fov: 50 }, { f: 127, pos: P(2.4, 4.0, -0.8), look: P(-0.1, 3.1, -7), fov: 48 }],
  accident: [{ f: 128, pos: P(2.3, 3.95, -1), look: P(-0.1, 3.1, -7), fov: 47 }, { f: 161, pos: P(2.2, 3.9, -1.3), look: P(-0.1, 3.1, -7), fov: 46 }],
  y1905: [{ f: 162, pos: P(4, 6, 6), look: P(-1, 3.2, -9), fov: 58 }, { f: 226, pos: P(3.5, 5.8, 5), look: P(-1, 3.2, -9), fov: 56 }],
  mixing: [{ f: 227, pos: P(2.6, 4.2, 0.5), look: P(-0.6, 3.1, -7), fov: 50 }, { f: 373, pos: P(2.0, 4.0, -0.6), look: P(-0.6, 3.1, -7), fov: 47 }],
  stirring: [{ f: 374, pos: P(0.8, 3.7, -4), look: P(-0.9, 3.1, -7.2), fov: 40 }, { f: 437, pos: P(0.7, 3.65, -4.3), look: P(-0.9, 3.15, -7.2), fov: 39 }],
  inside: [{ f: 438, pos: P(2, 4.4, 1), look: P(-3, 3.4, -11), fov: 52 }, { f: 490, pos: P(1.6, 4.3, 0.2), look: P(-3.2, 3.4, -11), fov: 50 }],
  forgets: [{ f: 491, pos: P(1.6, 3.8, -3.5), look: P(-0.6, 3.0, -7), fov: 42 }, { f: 552, pos: P(1.5, 3.9, -3.9), look: P(-0.6, 3.1, -7), fov: 41 }],
  night: [{ f: 553, pos: P(2.4, 4.6, -1.5), look: P(-0.6, 3.1, -7), fov: 46 }, { f: 636, pos: P(2.0, 4.4, -2.2), look: P(-0.6, 3.1, -7), fov: 44 }],
  morning: [{ f: 637, pos: P(3.4, 5.4, 3), look: P(-0.8, 3.2, -8), fov: 54 }, { f: 667, pos: P(3.0, 5.2, 2.2), look: P(-0.8, 3.2, -8), fov: 52 }],
  frozen: [{ f: 668, pos: P(2.4, 4.2, -0.5), look: P(-0.5, 3.1, -7), fov: 48 }, { f: 745, pos: P(2.0, 4.1, -1.2), look: P(-0.5, 3.1, -7), fov: 46 }],
  stickup: [{ f: 746, pos: P(0.6, 3.9, -4.2), look: P(-0.9, 3.3, -7.2), fov: 38 }, { f: 816, pos: P(0.5, 3.85, -4.5), look: P(-0.9, 3.4, -7.2), fov: 37 }],
  warmwater: [{ f: 817, pos: P(1.6, 4.0, -3.4), look: P(-0.6, 3.2, -7), fov: 44 }, { f: 869, pos: P(1.5, 3.95, -3.7), look: P(-0.6, 3.2, -7), fov: 43 }],
  pulls: [{ f: 870, pos: P(1.4, 4.2, -3.6), look: P(-0.7, 3.4, -7), fov: 43 }, { f: 926, pos: P(1.3, 4.3, -3.9), look: P(-0.7, 3.7, -7), fov: 42 }],
  pop: [{ f: 927, pos: P(1.8, 4.3, -2.6), look: P(-0.4, 3.5, -7), fov: 48 }, { f: 1008, pos: P(1.6, 4.3, -3), look: P(-0.5, 3.7, -7), fov: 46 }],
  lick: [{ f: 1009, pos: P(2.6, 4.0, -1.6), look: P(-0.1, 3.2, -7), fov: 52 }, { f: 1047, pos: P(2.4, 3.95, -2), look: P(-0.1, 3.2, -7), fov: 51 }],
  amazing: [{ f: 1048, pos: P(2.6, 4.0, -1.4), look: P(-0.1, 3.2, -7), fov: 52 }, { f: 1086, pos: P(2.4, 3.95, -1.8), look: P(-0.1, 3.2, -7), fov: 51 }],
  epsicle: [{ f: 1087, pos: P(2.5, 4.0, -1.6), look: P(-0.1, 3.3, -7), fov: 52 }, { f: 1136, pos: P(2.3, 3.95, -2), look: P(-0.1, 3.3, -7), fov: 51 }],
  yearslater: [{ f: 1137, pos: P(HX - 4, 4, 4), look: P(HX, 2.4, -7), fov: 56 }, { f: 1204, pos: P(HX - 3.4, 3.8, 3), look: P(HX + 0.4, 2.3, -7), fov: 53 }],
  popsicle: [{ f: 1205, pos: P(HX + 1.5, 3.4, 0.5), look: P(HX + 2.2, 2.0, -6.4), fov: 46 }, { f: 1237, pos: P(HX + 1.4, 3.35, 0), look: P(HX + 2.2, 2.0, -6.4), fov: 45 }],
  patent: [{ f: 1238, pos: P(SX + 6, 4.6, 0), look: P(SX + 9, 3.6, -9.5), fov: 48 }, { f: 1310, pos: P(SX + 5.6, 4.4, -0.8), look: P(SX + 9, 3.8, -9.6), fov: 46 }],
  twist: [{ f: 1311, pos: P(SX + 2, 5.4, 9), look: P(SX, 4.2, -9), fov: 56 }, { f: 1412, pos: P(SX + 1.4, 5.0, 7.5), look: P(SX, 4.0, -9), fov: 54 }],
  billions: [{ f: 1413, pos: P(SX + 1, 4.8, 7), look: P(SX, 4.2, -9), fov: 54 }, { f: 1487, pos: P(SX + 0.6, 4.6, 6), look: P(SX, 4.0, -9), fov: 53 }],
};
const cuts = [162, 553, 637, 1137, 1238];
const KICKS = cuts.map((f) => ({ f, a: 0.007 }));
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const a of [1137, 1238]) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: P(-0.1, 3.1, -7), accident: P(-0.1, 3.1, -7), y1905: P(-1, 3.2, -9), mixing: P(-0.6, 3.1, -7), stirring: P(-0.9, 3.1, -7.2),
  inside: P(-3, 3.4, -11), forgets: P(-0.6, 3.1, -7), night: P(-0.6, 3.1, -7), morning: P(-0.8, 3.2, -8), frozen: P(-0.5, 3.1, -7),
  stickup: P(-0.9, 3.4, -7.2), warmwater: P(-0.6, 3.2, -7), pulls: P(-0.7, 3.5, -7), pop: P(-0.4, 3.6, -7), lick: P(-0.1, 3.2, -7),
  amazing: P(-0.1, 3.2, -7), epsicle: P(-0.1, 3.3, -7), yearslater: P(HX + 0.4, 2.3, -7), popsicle: P(HX + 2.2, 2.0, -6.4), patent: P(SX + 9, 3.7, -9.5),
  twist: P(SX, 4.1, -9), billions: P(SX, 4.1, -9),
};
const SHARP = { y1905: 11, inside: 11, morning: 11, yearslater: 11, patent: 11, twist: 12, billions: 12 };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: SHARP[S.id] ?? 13, near: 1 }; };

// ---------- world ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0], rain: 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];
const DECK = 1.6;  // porch deck surface the boy stands on

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 3), ...o }, pos, { ground: pos[1], ...extra }));
  const stir = q(0.5 + 0.5 * Math.sin(f * 0.22), 2);  // stirring rhythm
  switch (S.id) {
    case 'hook': case 'accident': case 'mixing': case 'stirring':  // the boy mixing/stirring at the side table
      put('frankBoy', { facing: -0.35, look: -0.4, expr: 'glad', L: 'hip', R: 'reach', seed: 3, reach: stir, bob: q(Math.sin(f * 0.18) * 0.12, 3) }, P(0.9, DECK, -6.7), { s: 0.84 });
      break;
    case 'inside':  // the boy heading for the lit door, cup left behind
      put('frankBoy', { facing: -0.55, look: -0.55, expr: 'glad', L: 'hang', R: 'wave', seed: 3 }, P(-2.4, DECK, -8.4), { s: 0.84, order: 2 });
      break;
    case 'frozen': case 'warmwater':  // the boy finds / handles the frozen cup
      put('frankBoy', { facing: -0.35, look: -0.4, expr: 'awe', L: 'hip', R: 'reach', seed: 3, reach: 0.7 }, P(0.9, DECK, -6.7), { s: 0.84 });
      break;
    case 'pulls': case 'pop':  // pulling the stick, the pop sliding free
      put('frankBoy', { facing: -0.35, look: -0.45, expr: 'awe', L: 'reach', R: 'reach', seed: 3, reach: 1 }, P(0.9, DECK, -6.7), { s: 0.84 });
      break;
    case 'lick': case 'amazing': case 'epsicle':  // tasting it, delighted
      put('frankBoy', { facing: -0.3, look: -0.35, expr: S.id === 'lick' ? 'awe' : 'glad', L: 'hip', R: 'up', seed: 3 }, P(0.9, DECK, -6.7), { s: 0.84 });
      break;
    case 'yearslater': case 'popsicle':  // grown Frank + two kids at the kitchen table
      put('frankMan', { facing: 0.2, look: 0.2, expr: 'glad', L: 'hip', R: 'up', seed: 2 }, P(HX - 2.4, 0, -6.6), { s: 1.06 });
      put('kidA', { facing: -0.3, look: -0.2, expr: 'glad', L: 'up', R: 'hip', seed: 6 }, P(HX + 1.8, 0, -6.4), { s: 0.74, order: 2 });
      put('kidB', { facing: -0.3, look: -0.2, expr: 'glad', L: 'hip', R: 'up', seed: 8 }, P(HX + 3.4, 0, -6.2), { s: 0.72, order: 3 });
      break;
    case 'patent':  // grown Frank beside the patent easel
      put('frankMan', { facing: 0.3, look: 0.4, expr: 'glad', L: 'hip', R: 'reach', seed: 2, reach: 0.7 }, P(SX + 6.5, 0, -8), { s: 1.06 });
      break;
    case 'twist': case 'billions':  // a kid by the giant popsicle, delighted
      put('kidA', { facing: -0.15, look: -0.1, expr: 'glad', L: 'up', R: 'hip', seed: 6 }, P(SX + 3.6, 0, -7), { s: 0.78, order: 2 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 20, 127, (p, t) => T.fxTitle(p, t, "A KID'S MISTAKE", '#ffd23a', 52), AT(P(-0.4, 6.4, -7), 2.0), 2.0, { order: 9 }); break;
    case 'y1905': fx1('ti', 166, 226, (p, t) => T.fxTitle(p, t, '1905', '#ffe24a', 120), AT(P(-1, 6.8, -9), 2.6), 2.6, { order: 9 }); break;
    case 'night': fx1('tg', 560, 636, (p, t) => T.fxTag(p, t, 'BELOW FREEZING'), AT(P(-0.6, 6.2, -7), 1.7), 1.6, { order: 9 }); break;
    case 'pop': fx1('tg', 940, 1008, (p, t) => T.fxTag(p, t, 'A FROZEN POP!'), AT(P(-0.7, 6.2, -7), 1.7), 1.6, { order: 9 }); break;
    case 'epsicle': fx1('bn', 1092, 1136, (p, t) => T.fxBanner(p, t, 'EPSICLE'), AT(P(-0.6, 6.2, -7), 2.0), 2.0, { order: 9 }); break;
    case 'popsicle': fx1('bn', 1209, 1237, (p, t) => T.fxBanner(p, t, "POP-SICLE"), AT(P(HX + 1, 5.6, -6.4), 2.0), 2.0, { order: 9 }); break;
    case 'patent': fx1('ti', 1244, 1310, (p, t) => T.fxTitle(p, t, 'PATENTED 1924', '#ffe24a', 54), AT(P(SX + 6, 6.6, -8), 1.9), 1.8, { order: 9 }); break;
    case 'billions': fx1('st', 1420, 1487, (p, t) => T.fxStamp(p, t, 'BILLIONS SOLD'), AT(P(SX, 8, -9), 2.1), 2.0, { order: 9 }); break;
  }
  return out;
};
