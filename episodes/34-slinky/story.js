// "The Slinky" - shot plan timed to the Kokoro am_michael voice (48.3 s, 30 fps, 1450 frames; end card after)
// 5-73 "This toy was invented by accident," | 74-122 "when it fell off a shelf." | 123-169 "Nineteen forty-three." |
// 170-357 "A navy engineer named Richard James is building springs to keep instruments steady on a rocking warship." |
// 369-453 "One day he knocks a sample off a high shelf." | 454-484 "Instead of dropping," | 485-532 "it does something strange." |
// 533-585 "It steps, end over end," | 586-625 (walk) | 626-676 "down a stack of books," | 677-715 "onto the table," |
// 716-768 "like it is walking." | 769-841 "For the ship, it is useless." | 842-882 "But James cannot stop watching it move." |
// 883-943 "He takes one home," | 944-974 "and his wife Betty gives it a name." | 975-1014 "Slinky." |
// 1015-1092 "They make four hundred and set up a ramp at a store..." | 1093-1156 "A walking spring, who would buy that?" |
// 1157-1194 "Ninety minutes later," | 1195-1232 "every one is gone." | 1233-1376 "A spring that failed on a warship became one
// of the best selling toys ever made." | 1377-1450 "All because it could not stop falling."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1450;
const HX = 300, SX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 73, light: 'shop' },
  { id: 'fell', a: 74, b: 122, light: 'shop' },
  { id: 'y1943', a: 123, b: 169, light: 'shop' },
  { id: 'intro', a: 170, b: 368, light: 'shop' },
  { id: 'knock', a: 369, b: 453, light: 'shop' },
  { id: 'instead', a: 454, b: 484, light: 'shop' },
  { id: 'strange', a: 485, b: 532, light: 'shop' },
  { id: 'steps', a: 533, b: 585, light: 'shop' },
  { id: 'endover', a: 586, b: 625, light: 'shop' },
  { id: 'books', a: 626, b: 676, light: 'shop' },
  { id: 'table', a: 677, b: 715, light: 'shop' },
  { id: 'walking', a: 716, b: 768, light: 'shop' },
  { id: 'useless', a: 769, b: 841, light: 'shop' },
  { id: 'watching', a: 842, b: 882, light: 'shop' },
  { id: 'home', a: 883, b: 943, light: 'home' },
  { id: 'betty', a: 944, b: 974, light: 'home' },
  { id: 'slinky', a: 975, b: 1014, light: 'home' },
  { id: 'store1', a: 1015, b: 1092, light: 'store' },
  { id: 'whobuy', a: 1093, b: 1156, light: 'store' },
  { id: 'ninety', a: 1157, b: 1194, light: 'store' },
  { id: 'gone', a: 1195, b: 1232, light: 'store' },
  { id: 'twist', a: 1233, b: 1376, light: 'store' },
  { id: 'falling', a: 1377, b: 1450, light: 'store' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2400, sat: 1.02, glint: '#fff', waterDeep: '#3a4a52', waterShal: '#4a5a62', vig: 0.52, shadowExt: 16 };
export const LIGHTS = {
  shop:  { ...base, az: 110, el: 38, sky: '#aebcc4', ground: '#45505a', hemi: 1.3, sun: '#eaf0f6', sunI: 1.45, fog: '#8b98a2', skyTop: '#7e8c96', skyHor: '#aebac4', gain: '#eef2f6', sat: 0.97, vig: 0.56 },
  home:  { ...base, az: 135, el: 40, sky: '#e8cf9c', ground: '#5a4632', hemi: 1.5, sun: '#ffdca0', sunI: 1.55, fog: '#d6b486', skyTop: '#c2a070', skyHor: '#ecd2a0', gain: '#fdefd4', sat: 1.06, vig: 0.48 },
  store: { ...base, az: 125, el: 44, sky: '#f0e4c6', ground: '#5a5040', hemi: 1.55, sun: '#fff0cc', sunI: 1.6, fog: '#dcc89c', skyTop: '#cbb488', skyHor: '#f0e2bc', gain: '#fef6e2', sat: 1.08, vig: 0.46 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(-4.4, 2.9, -3.5), look: P(-5, 1.8, -8.5), fov: 48 }, { f: 73, pos: P(-4.5, 2.85, -4.1), look: P(-5, 1.8, -8.5), fov: 47 }],
  fell: [{ f: 74, pos: P(-10, 5.6, -3), look: P(-15, 4.6, -8.6), fov: 44 }, { f: 122, pos: P(-10.3, 5.5, -3.5), look: P(-15, 4.6, -8.6), fov: 43 }],
  y1943: [{ f: 123, pos: P(-2, 6, 6), look: P(-8, 3.2, -9), fov: 56 }, { f: 169, pos: P(-2.3, 5.9, 5), look: P(-8, 3.2, -9), fov: 55 }],
  intro: [{ f: 170, pos: P(-1, 4.2, 2), look: P(-5, 2.1, -9), fov: 50 }, { f: 368, pos: P(-1.6, 3.9, 0.4), look: P(-5, 2.0, -9), fov: 47 }],
  knock: [{ f: 369, pos: P(-8, 4.4, -2), look: P(-13, 3.2, -8.5), fov: 48 }, { f: 453, pos: P(-8.4, 4.5, -2.6), look: P(-14, 3.6, -8.6), fov: 46 }],
  instead: [{ f: 454, pos: P(-10.8, 5.6, -3.2), look: P(-15, 4.9, -8.3), fov: 44 }, { f: 484, pos: P(-10.9, 5.5, -3.6), look: P(-15, 4.9, -8.3), fov: 43 }],
  strange: [{ f: 485, pos: P(-10.6, 5.6, -3), look: P(-15, 4.9, -8.3), fov: 45 }, { f: 532, pos: P(-9.8, 5.3, -2.6), look: P(-14.2, 4.5, -8.0), fov: 47 }],
  steps: [{ f: 533, pos: P(-7, 4.4, -1.5), look: P(-13.4, 3.7, -7.8), fov: 48 }, { f: 585, pos: P(-6.4, 4.0, -1.3), look: P(-11.6, 3.0, -7.8), fov: 47 }],
  endover: [{ f: 586, pos: P(-6, 3.6, -1), look: P(-11, 2.6, -7.8), fov: 47 }, { f: 625, pos: P(-5.4, 3.2, -0.8), look: P(-10, 2.0, -7.8), fov: 46 }],
  books: [{ f: 626, pos: P(-4.6, 2.9, -0.4), look: P(-9.2, 1.5, -7.8), fov: 47 }, { f: 676, pos: P(-3.6, 2.6, 0.2), look: P(-8.2, 0.9, -7.8), fov: 47 }],
  table: [{ f: 677, pos: P(-2, 2.8, 1.4), look: P(-6, 1.0, -7.8), fov: 49 }, { f: 715, pos: P(-0.6, 2.9, 2.2), look: P(-4.4, 0.8, -7.8), fov: 50 }],
  walking: [{ f: 716, pos: P(2.5, 3.6, 4.5), look: P(-2.5, 1.3, -7.2), fov: 55 }, { f: 768, pos: P(2.2, 3.5, 4), look: P(-1, 1.2, -7.2), fov: 54 }],
  useless: [{ f: 769, pos: P(5.2, 3.4, -2), look: P(3, 1.4, -7.4), fov: 48 }, { f: 841, pos: P(5.0, 3.3, -2.6), look: P(2.6, 1.3, -7.5), fov: 47 }],
  watching: [{ f: 842, pos: P(5.6, 2.9, -3), look: P(3.4, 1.6, -7.2), fov: 46 }, { f: 882, pos: P(5.4, 2.8, -3.5), look: P(3.2, 1.6, -7.2), fov: 45 }],
  home: [{ f: 883, pos: P(HX + 0.3, 3.7, 5.5), look: P(HX + 0.3, 1.7, -6.3), fov: 56 }, { f: 943, pos: P(HX + 0.3, 3.6, 4.8), look: P(HX + 0.3, 1.7, -6.3), fov: 55 }],
  betty: [{ f: 944, pos: P(HX - 3.6, 3.0, -1.5), look: P(HX - 2, 1.8, -6.5), fov: 44 }, { f: 974, pos: P(HX - 3.7, 2.95, -2), look: P(HX - 2, 1.8, -6.5), fov: 43 }],
  slinky: [{ f: 975, pos: P(HX + 0.3, 3.5, 5), look: P(HX + 0.3, 1.9, -6.2), fov: 55 }, { f: 1014, pos: P(HX + 0.3, 3.45, 4.4), look: P(HX + 0.3, 1.9, -6.2), fov: 54 }],
  store1: [{ f: 1015, pos: P(SX - 7, 4.8, 7), look: P(SX - 8, 4.4, -7.5), fov: 58 }, { f: 1092, pos: P(SX - 7, 4.6, 5.8), look: P(SX - 7.5, 4.6, -7.5), fov: 54 }],
  whobuy: [{ f: 1093, pos: P(SX - 1, 5.2, 3.5), look: P(SX - 5, 6.6, -7.6), fov: 46 }, { f: 1156, pos: P(SX - 1.3, 4.6, 3), look: P(SX - 4.5, 5.6, -7.6), fov: 46 }],
  ninety: [{ f: 1157, pos: P(SX + 1, 6, 9), look: P(SX - 4, 3.0, -7), fov: 60 }, { f: 1194, pos: P(SX + 0.6, 5.8, 8), look: P(SX - 4, 3.0, -7), fov: 59 }],
  gone: [{ f: 1195, pos: P(SX + 5, 6.5, 6), look: P(SX + 13, 6.0, -15), fov: 52 }, { f: 1232, pos: P(SX + 4.6, 6.4, 5.4), look: P(SX + 13, 6.0, -15), fov: 51 }],
  twist: [{ f: 1233, pos: P(SX - 4.5, 6.4, 4.5), look: P(SX - 9, 8.4, -7.3), fov: 48 }, { f: 1376, pos: P(SX - 2.6, 4.6, 3.6), look: P(SX - 3.5, 6.6, -7.4), fov: 48 }],
  falling: [{ f: 1377, pos: P(SX - 2.4, 3.4, 3.2), look: P(SX - 2.4, 5.2, -7.3), fov: 48 }, { f: 1450, pos: P(SX - 2.2, 3.0, 3), look: P(SX - 1.6, 4.6, -7.3), fov: 48 }],
};
const cuts = [123, 883, 1015, 1233];
const KICKS = cuts.map((f) => ({ f, a: 0.008 }));
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const a of cuts) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: P(-5, 1.8, -8.5), fell: P(-15, 4.5, -8.3), y1943: P(-8, 3.2, -9), intro: P(-5, 2.1, -9), knock: P(-13.5, 3.4, -8.5),
  instead: P(-15, 4.9, -8.3), strange: P(-14.6, 4.7, -8.1), steps: P(-12.5, 3.3, -7.8), endover: P(-10.5, 2.3, -7.8), books: P(-8.7, 1.2, -7.8),
  table: P(-5.2, 0.9, -7.8), walking: P(-2, 1.2, -7.2), useless: P(3, 1.4, -7.4), watching: P(3.3, 1.6, -7.2),
  home: P(HX + 0.6, 1.9, -6), betty: P(HX - 2, 1.8, -6.5), slinky: P(HX + 0.3, 1.9, -6.2), store1: P(SX - 7.5, 4.6, -7.5), whobuy: P(SX - 5, 6.4, -7.6),
  ninety: P(SX - 4, 3.0, -7), gone: P(SX + 13, 6.0, -15), twist: P(SX - 6, 7.5, -7.4), falling: P(SX - 2, 5.0, -7.3),
};
const SHARP = { y1943: 10, store1: 11, ninety: 11, gone: 10, walking: 11 };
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
  const reach = q(0.5 + 0.5 * Math.sin(f * 0.14), 2);  // James working rhythm
  switch (S.id) {
    case 'hook':  // James at his bench, curious, a hand to his chin
      put('james', { facing: 0.15, look: 0.15, expr: 'puzzle', L: 'hip', R: 'cheek', seed: 2 }, P(-5, 0, -8.5), { s: 1.12 });
      break;
    case 'y1943': case 'intro':  // James at the bench building springs by the rocking gauge
      put('james', { facing: -0.15, look: -0.15, expr: 'stern', L: 'hip', R: 'reach', seed: 2, reach: reach, bob: q(Math.sin(f * 0.12) * 0.12, 3) }, P(-5, 0, -8.5), { s: 1.1 });
      break;
    case 'knock':  // James reaching up to the high shelf
      put('james', { facing: -0.4, look: -0.4, expr: 'stern', L: 'hip', R: 'up', seed: 2 }, P(-11.5, 0, -6.6), { s: 1.1 });
      break;
    case 'walking':  // James on the right, watching the spring reach the floor
      put('james', { facing: -0.5, look: -0.5, expr: 'awe', L: 'hip', R: 'temple', seed: 2 }, P(1.5, 0, -5), { s: 1.08, order: 2 });
      break;
    case 'useless':  // James standing over the spring on the floor, unimpressed
      put('james', { facing: 0.3, look: 0.5, expr: 'stern', L: 'hip', R: 'hip', seed: 2 }, P(4.2, 0, -6), { s: 1.1 });
      break;
    case 'watching':  // James leaning in, can't look away
      put('james', { facing: 0.3, look: 0.5, expr: 'awe', L: 'hip', R: 'cheek', seed: 2, tilt: 4 }, P(4.4, 0, -6), { s: 1.1 });
      break;
    case 'home':  // James holds the spring out to Betty
      put('james', { facing: -0.45, look: -0.45, expr: 'smile', L: 'hip', R: 'reach', seed: 2 }, P(HX + 3, 0, -6), { s: 1.1 });
      put('betty', { facing: 0.4, look: 0.4, expr: 'awe', L: 'cheek', R: 'hip', seed: 4 }, P(HX - 2.4, 0, -6.6), { s: 1.08 });
      break;
    case 'betty':  // Betty, thinking of a name
      put('betty', { facing: 0.15, look: 0.15, expr: 'smile', L: 'cheek', R: 'hip', seed: 4 }, P(HX - 2, 0, -6.5), { s: 1.1 });
      break;
    case 'slinky':  // the name lands: both pleased
      put('james', { facing: -0.35, look: -0.35, expr: 'smile', L: 'hip', R: 'reach', seed: 2 }, P(HX + 3, 0, -6), { s: 1.08, order: 2 });
      put('betty', { facing: 0.35, look: 0.35, expr: 'smile', L: 'up', R: 'hip', seed: 4 }, P(HX - 2.6, 0, -6.6), { s: 1.08 });
      break;
    case 'store1': case 'whobuy':  // the store clerk by the demo ramp, dubious
      put('clerk', { facing: -0.2, look: -0.4, expr: f < 1100 ? 'stern' : 'puzzle', L: 'cross', R: 'cross', seed: 7 }, P(SX - 11, 0, -5.5), { s: 1.06, order: 2 });
      break;
    case 'twist': case 'falling':  // the clerk, delighted, by the walking hero spring
      put('clerk', { facing: -0.2, look: -0.3, expr: 'smile', L: 'up', R: 'hip', seed: 7 }, P(SX - 11, 0, -5.5), { s: 1.06, order: 2 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 18, 73, (p, t) => T.fxTitle(p, t, 'BY ACCIDENT', '#ffd23a', 64), AT(P(-5, 7.5, -8), 2.4), 2.4, { order: 9 }); break;
    case 'fell': fx1('tg', 80, 122, (p, t) => T.fxTag(p, t, 'OFF A SHELF'), AT(P(-15, 7.5, -8.3), 1.8), 1.8, { order: 9 }); break;
    case 'y1943': fx1('ti', 126, 169, (p, t) => T.fxTitle(p, t, '1943', '#ffe24a', 120), AT(P(-8, 8, -9), 2.6), 2.6, { order: 9 }); break;
    case 'strange': fx1('hu', 492, 532, (p, t) => T.fxHuh(p, t, '?!'), AT(P(-14, 7.5, -8), 1.8), 1.8, { order: 9 }); break;
    case 'walking': fx1('tg', 724, 768, (p, t) => T.fxTag(p, t, 'IT WALKS!'), AT(P(-2, 7.5, -7), 1.9), 1.9, { order: 9 }); break;
    case 'slinky': fx1('bn', 980, 1014, (p, t) => T.fxBanner(p, t, 'SLINKY'), AT(P(HX, 8, -6), 2.4), 2.4, { order: 9 }); break;
    case 'whobuy': fx1('hu', 1100, 1156, (p, t) => T.fxHuh(p, t, 'WHO\u2019D BUY THAT?'), AT(P(SX - 5, 9, -7.6), 1.6), 1.5, { order: 9 }); break;
    case 'ninety': fx1('ti', 1160, 1194, (p, t) => T.fxTitle(p, t, '90 MINUTES', '#ff5a3a', 72), AT(P(SX - 4, 8.5, -7), 2.3), 2.2, { order: 9 }); break;
    case 'gone': fx1('st', 1200, 1232, (p, t) => T.fxStamp(p, t, 'SOLD OUT'), AT(P(SX + 6, 9, -10), 2.1), 2.0, { order: 9 }); break;
    case 'twist': fx1('st', 1250, 1376, (p, t) => T.fxStamp(p, t, '300 MILLION'), AT(P(SX - 4, 9, -7.5), 2.1), 2.0, { order: 9 }); break;
    case 'falling': fx1('tg', 1384, 1450, (p, t) => T.fxTag(p, t, 'STILL FALLING'), AT(P(SX - 2, 8.5, -7.3), 1.9), 1.9, { order: 9 }); break;
  }
  return out;
};
