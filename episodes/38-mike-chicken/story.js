// "Mike the Headless Chicken" (1945) - shots timed to the Kokoro am_michael voice (51.3 s, 30 fps, 1540 frames; end card after)
// 5-98 hook "lived 18 months without a head" | 99-142 "1945" | 143-195 "a farm in Colorado" | 196-288 "Olsen goes to pick dinner" |
// 289-350 "swings his axe" | 351-396 "the blade misses" | 397-435 "it takes the head" | 436-518 "leaves the brain stem" | 519-575 "does not die" |
// 576-619 "stands back up" | 620-661 "tries to walk" | 662-719 "tries to preen" | 720-772 "tries to crow" | 773-814 "Olsen stunned" |
// 815-874 "instead of finishing" | 875-929 "keep it alive" | 930-980 "eyedropper" | 981-1023 "down the neck" | 1024-1075 "gets stronger" |
// 1076-1117 "names it Mike" | 1118-1203 "Miracle Mike touring" | 1204-1252 "cover of magazines" | 1253-1305 "a fortune" |
// 1306-1365 "another year and a half" | 1366-1396 "to this day" | 1397-1489 "a Colorado town throws a festival" | 1490-1540 "every single year".
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1540;
const HX = 300, SX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 98, light: 'farm' },
  { id: 'y1945', a: 99, b: 142, light: 'farm' },
  { id: 'colorado', a: 143, b: 195, light: 'farm' },
  { id: 'olsen', a: 196, b: 288, light: 'farm' },
  { id: 'swings', a: 289, b: 350, light: 'farm' },
  { id: 'misses', a: 351, b: 396, light: 'farm' },
  { id: 'takeshead', a: 397, b: 435, light: 'farm' },
  { id: 'brainstem', a: 436, b: 518, light: 'farm' },
  { id: 'notdie', a: 519, b: 575, light: 'farm' },
  { id: 'standsup', a: 576, b: 619, light: 'farm' },
  { id: 'walks', a: 620, b: 661, light: 'farm' },
  { id: 'preen', a: 662, b: 719, light: 'farm' },
  { id: 'crow', a: 720, b: 772, light: 'farm' },
  { id: 'stunned', a: 773, b: 814, light: 'farm' },
  { id: 'instead', a: 815, b: 874, light: 'care' },
  { id: 'keepalive', a: 875, b: 929, light: 'care' },
  { id: 'eyedropper', a: 930, b: 980, light: 'care' },
  { id: 'neck', a: 981, b: 1023, light: 'care' },
  { id: 'stronger', a: 1024, b: 1075, light: 'care' },
  { id: 'namesmike', a: 1076, b: 1117, light: 'care' },
  { id: 'tour', a: 1118, b: 1203, light: 'show' },
  { id: 'magazines', a: 1204, b: 1252, light: 'show' },
  { id: 'fortune', a: 1253, b: 1305, light: 'show' },
  { id: 'yearhalf', a: 1306, b: 1365, light: 'show' },
  { id: 'thisday', a: 1366, b: 1396, light: 'show' },
  { id: 'festival', a: 1397, b: 1489, light: 'show' },
  { id: 'everyyear', a: 1490, b: 1540, light: 'show' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2800, sat: 1.02, glint: '#fff', waterDeep: '#3a4a52', waterShal: '#4a5a62', vig: 0.48, shadowExt: 16 };
export const LIGHTS = {
  farm: { ...base, az: 118, el: 44, sky: '#bfe2f2', ground: '#5a6a40', hemi: 1.55, sun: '#fff2d2', sunI: 1.55, fog: '#cfe4f0', skyTop: '#92c8e6', skyHor: '#d4ecf6', gain: '#fdfbf0', sat: 1.07, vig: 0.44 },
  care: { ...base, az: 125, el: 40, sky: '#e8cf9c', ground: '#5a4632', hemi: 1.5, sun: '#ffdca0', sunI: 1.5, fog: '#d6b486', skyTop: '#c2a070', skyHor: '#ecd2a0', gain: '#fdefd4', sat: 1.05, vig: 0.46 },
  show: { ...base, az: 110, el: 50, sky: '#bfe0f0', ground: '#6a6a4a', hemi: 1.6, sun: '#fff6de', sunI: 1.6, fog: '#cfe4f0', skyTop: '#9fcce6', skyHor: '#d6ecf6', gain: '#fefbf0', sat: 1.1, vig: 0.42 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(1.2, 2.8, -1.5), look: P(3.6, 1.6, -5.4), fov: 46 }, { f: 98, pos: P(1, 2.75, -2), look: P(3.6, 1.6, -5.4), fov: 45 }],
  y1945: [{ f: 99, pos: P(-2, 6, 6), look: P(0, 3.2, -10), fov: 58 }, { f: 142, pos: P(-2.3, 5.9, 5), look: P(0, 3.2, -10), fov: 57 }],
  colorado: [{ f: 143, pos: P(-1, 5, 4), look: P(0, 2.8, -10), fov: 55 }, { f: 195, pos: P(-1.3, 4.8, 3), look: P(1, 2.6, -9), fov: 52 }],
  olsen: [{ f: 196, pos: P(8, 3.8, 2), look: P(4.5, 1.9, -5), fov: 50 }, { f: 288, pos: P(8.4, 3.6, 1), look: P(5, 1.9, -5), fov: 48 }],
  swings: [{ f: 289, pos: P(8.5, 3.9, 0.5), look: P(5, 2.2, -5), fov: 50 }, { f: 350, pos: P(8.8, 4.0, 0), look: P(5, 2.2, -5), fov: 49 }],
  misses: [{ f: 351, pos: P(7, 3.4, -0.5), look: P(4, 1.9, -5.4), fov: 46 }, { f: 396, pos: P(6.6, 3.3, -1), look: P(4, 1.9, -5.4), fov: 45 }],
  takeshead: [{ f: 397, pos: P(6.6, 3.4, -1), look: P(3.6, 2.0, -5.4), fov: 46 }, { f: 435, pos: P(6.4, 3.35, -1.4), look: P(3.6, 1.9, -5.4), fov: 45 }],
  brainstem: [{ f: 436, pos: P(7.4, 3.8, 0), look: P(4.4, 2.0, -5), fov: 50 }, { f: 518, pos: P(7, 3.6, -0.6), look: P(4.2, 2.0, -5), fov: 48 }],
  notdie: [{ f: 519, pos: P(6.6, 3.0, -1.4), look: P(3.6, 1.7, -5.4), fov: 46 }, { f: 575, pos: P(6.4, 2.95, -1.8), look: P(3.6, 1.7, -5.4), fov: 45 }],
  standsup: [{ f: 576, pos: P(6.4, 2.9, -1.6), look: P(3.6, 1.7, -5.4), fov: 45 }, { f: 619, pos: P(6.2, 2.85, -2), look: P(3.6, 1.7, -5.4), fov: 44 }],
  walks: [{ f: 620, pos: P(6.6, 3.0, -1.2), look: P(3.6, 1.6, -5.4), fov: 47 }, { f: 661, pos: P(6.8, 3.0, -1.6), look: P(3.4, 1.6, -5.4), fov: 46 }],
  preen: [{ f: 662, pos: P(6.2, 2.9, -2), look: P(3.6, 1.7, -5.4), fov: 44 }, { f: 719, pos: P(6.0, 2.85, -2.4), look: P(3.6, 1.7, -5.4), fov: 43 }],
  crow: [{ f: 720, pos: P(6.4, 3.1, -1.6), look: P(3.6, 1.9, -5.4), fov: 45 }, { f: 772, pos: P(6.2, 3.05, -2), look: P(3.6, 2.0, -5.4), fov: 44 }],
  stunned: [{ f: 773, pos: P(8.4, 3.6, 0.5), look: P(5, 1.9, -5), fov: 48 }, { f: 814, pos: P(8.2, 3.55, 0), look: P(5, 1.9, -5), fov: 47 }],
  instead: [{ f: 815, pos: P(HX - 4, 3.6, 1), look: P(HX, 2.2, -8), fov: 54 }, { f: 874, pos: P(HX - 3.4, 3.5, 0.2), look: P(HX, 2.2, -8), fov: 52 }],
  keepalive: [{ f: 875, pos: P(HX - 3.6, 3.5, 0), look: P(HX - 0.4, 2.3, -8), fov: 50 }, { f: 929, pos: P(HX - 3.2, 3.4, -0.6), look: P(HX - 0.4, 2.3, -8), fov: 48 }],
  eyedropper: [{ f: 930, pos: P(HX - 3, 3.6, -2.6), look: P(HX - 0.2, 2.5, -8), fov: 52 }, { f: 980, pos: P(HX - 2.6, 3.5, -3.2), look: P(HX - 0.2, 2.5, -8), fov: 50 }],
  neck: [{ f: 981, pos: P(HX - 1.4, 3.5, -4), look: P(HX + 0.8, 2.7, -8.3), fov: 44 }, { f: 1023, pos: P(HX - 1.3, 3.45, -4.4), look: P(HX + 0.8, 2.7, -8.3), fov: 43 }],
  stronger: [{ f: 1024, pos: P(HX + 0.2, 4.1, -1.2), look: P(HX + 0.1, 2.3, -7.6), fov: 56 }, { f: 1075, pos: P(HX + 0.1, 4.0, -1.8), look: P(HX + 0.1, 2.3, -7.6), fov: 54 }],
  namesmike: [{ f: 1076, pos: P(HX + 0.2, 4.0, -1.4), look: P(HX + 0.1, 2.4, -7.6), fov: 55 }, { f: 1117, pos: P(HX + 0.1, 3.95, -2), look: P(HX + 0.1, 2.4, -7.6), fov: 54 }],
  tour: [{ f: 1118, pos: P(SX - 2, 6.5, 8), look: P(SX, 5.2, -10), fov: 56 }, { f: 1203, pos: P(SX - 2.4, 6.2, 6.5), look: P(SX, 5.4, -10), fov: 53 }],
  magazines: [{ f: 1204, pos: P(SX + 11, 4.6, -3), look: P(SX + 13, 5.0, -10), fov: 48 }, { f: 1252, pos: P(SX + 10.6, 4.4, -3.6), look: P(SX + 13, 5.0, -10), fov: 46 }],
  fortune: [{ f: 1253, pos: P(SX - 11, 3.6, -2), look: P(SX - 13, 1.6, -8), fov: 48 }, { f: 1305, pos: P(SX - 10.6, 3.5, -2.6), look: P(SX - 13, 1.6, -8), fov: 46 }],
  yearhalf: [{ f: 1306, pos: P(SX - 2, 6.4, 7), look: P(SX, 5.4, -10), fov: 54 }, { f: 1365, pos: P(SX - 1.6, 6.2, 6), look: P(SX, 5.4, -10), fov: 53 }],
  thisday: [{ f: 1366, pos: P(SX - 3, 6.8, 9), look: P(SX, 9, -21), fov: 56 }, { f: 1396, pos: P(SX - 2.6, 6.6, 8), look: P(SX, 9, -21), fov: 55 }],
  festival: [{ f: 1397, pos: P(SX - 3, 6.5, 10), look: P(SX, 6.0, -12), fov: 60 }, { f: 1489, pos: P(SX - 2, 6.2, 8.5), look: P(SX, 6.0, -12), fov: 58 }],
  everyyear: [{ f: 1490, pos: P(SX - 2, 6.6, 9), look: P(SX, 9, -21), fov: 56 }, { f: 1540, pos: P(SX - 1.6, 6.4, 8), look: P(SX, 9, -21), fov: 55 }],
};
const cuts = [99, 815, 1118, 1366];
const KICKS = cuts.map((f) => ({ f, a: 0.008 }));
const HITS = [{ f: 351, a: 0.02 }];   // a little shake on the chop
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS.concat(HITS) });
  c.flash = 0;
  for (const a of [815, 1118]) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  if (f >= 351 && f < 358) c.flash = Math.max(c.flash, 0.5 * (1 - (f - 351) / 7));   // chop flash
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: P(3.6, 1.6, -5.4), y1945: P(0, 3.2, -10), colorado: P(0.5, 2.7, -9), olsen: P(4.8, 1.9, -5), swings: P(5, 2.2, -5), misses: P(4, 1.9, -5.4),
  takeshead: P(3.6, 2.0, -5.4), brainstem: P(4.3, 2.0, -5), notdie: P(3.6, 1.7, -5.4), standsup: P(3.6, 1.7, -5.4), walks: P(3.5, 1.6, -5.4),
  preen: P(3.6, 1.7, -5.4), crow: P(3.6, 2.0, -5.4), stunned: P(5, 1.9, -5), instead: P(HX, 2.2, -8), keepalive: P(HX - 0.4, 2.3, -8),
  eyedropper: P(HX - 0.2, 2.5, -8), neck: P(HX + 0.8, 2.7, -8.3), stronger: P(HX + 0.1, 2.3, -7.6), namesmike: P(HX + 0.1, 2.4, -7.6),
  tour: P(SX, 5.3, -10), magazines: P(SX + 13, 5.0, -10), fortune: P(SX - 13, 1.6, -8), yearhalf: P(SX, 5.4, -10), thisday: P(SX, 9, -21),
  festival: P(SX, 6.0, -12), everyyear: P(SX, 9, -21),
};
const SHARP = { y1945: 11, colorado: 11, tour: 12, magazines: 11, yearhalf: 12, thisday: 12, festival: 12, everyyear: 12 };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: SHARP[S.id] ?? 13, near: 1 }; };

// ---------- world ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0], rain: 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], ...extra }));
  const swing = f >= 289 && f < 351 ? Math.sin((f - 289) * 0.1) : 0;
  switch (S.id) {
    case 'colorado': case 'olsen':  // Olsen walks out to pick dinner
      put('olsen', { facing: -0.35, look: -0.4, expr: 'stern', L: 'hip', R: 'hang', seed: 2, bob: q(Math.sin(f * 0.12) * 0.1, 3) }, P(5, 0, -4.6), { s: 1.1 });
      break;
    case 'swings': case 'misses':  // Olsen swings the axe
      put('olsen', { facing: -0.4, look: -0.4, expr: 'stern', L: 'hip', R: 'up', seed: 2, tilt: q(swing * 8, 1) }, P(5.2, 0, -4.4), { s: 1.1 });
      break;
    case 'takeshead': case 'brainstem': case 'stunned':  // Olsen reacting, astonished
      put('olsen', { facing: -0.35, look: -0.4, expr: 'awe', L: 'temple', R: 'hip', seed: 2 }, P(5.2, 0, -4.6), { s: 1.1 });
      break;
    case 'instead': case 'keepalive':  // Olsen decides to care for it (at the table)
      put('olsen', { facing: 0.25, look: 0.3, expr: 'glad', L: 'hip', R: 'cheek', seed: 2 }, P(HX - 2.6, 0, -7.4), { s: 1.08 });
      break;
    case 'eyedropper': case 'neck': case 'stronger': case 'namesmike':  // Olsen feeding Mike with the dropper
      put('olsen', { facing: 0.3, look: 0.4, expr: 'glad', L: 'hip', R: 'reach', seed: 2, reach: 1 }, P(HX - 1.2, 0, -6.9), { s: 1.08 });
      break;
    case 'tour': case 'yearhalf':  // the barker presenting Mike on stage
      put('barker', { facing: 0.1, look: 0.2, expr: 'glad', L: 'hip', R: 'up', seed: 5 }, P(SX - 6, 0, -6.5), { s: 1.12, order: 2 });
      break;
    case 'fortune':  // Olsen, delighted, by the cash
      put('olsen', { facing: -0.2, look: -0.3, expr: 'glad', L: 'up', R: 'hip', seed: 2 }, P(SX - 9.5, 0, -6), { s: 1.08, order: 2 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 16, 98, (p, t) => T.fxTitle(p, t, '18 MONTHS, NO HEAD', '#ffd23a', 46), AT(P(3.6, 5.4, -5.4), 1.9), 1.9, { order: 9 }); break;
    case 'y1945': fx1('ti', 104, 142, (p, t) => T.fxTitle(p, t, '1945', '#ffe24a', 120), AT(P(0, 7, -10), 2.6), 2.6, { order: 9 }); break;
    case 'misses': fx1('tg', 351, 396, (p, t) => T.fxTag(p, t, 'CHOP!'), AT(P(4, 5.4, -5.4), 1.9), 1.8, { order: 9 }); break;
    case 'notdie': fx1('hu', 526, 575, (p, t) => T.fxHuh(p, t, 'STILL ALIVE?!'), AT(P(3.6, 5.2, -5.4), 1.6), 1.5, { order: 9 }); break;
    case 'namesmike': fx1('bn', 1082, 1117, (p, t) => T.fxBanner(p, t, 'MIKE'), AT(P(HX + 1.4, 5.4, -8.6), 2.0), 2.0, { order: 9 }); break;
    case 'tour': fx1('bn', 1124, 1203, (p, t) => T.fxBanner(p, t, 'MIRACLE MIKE'), AT(P(SX, 9, -10), 2.3), 2.3, { order: 9 }); break;
    case 'yearhalf': fx1('ti', 1312, 1365, (p, t) => T.fxTitle(p, t, '18 MONTHS', '#ffe24a', 62), AT(P(SX, 8.2, -10), 2.0), 1.9, { order: 9 }); break;
    case 'festival': fx1('tg', 1404, 1489, (p, t) => T.fxTag(p, t, 'EVERY YEAR'), AT(P(SX, 11.5, -12), 1.9), 1.8, { order: 9 }); break;
  }
  return out;
};
