// "Potato Chips" - shot plan timed to the Kokoro am_michael voice (41.7 s, 30 fps, 1251 frames; end card after)
// 5-97 "The potato chip was invented to punish a customer." | 110-142 "Eighteen fifty-three," | 151-197 "a fancy resort in New York." |
// 213-317 "A chef named George Crum keeps getting the same plate sent back." | 329-367 "Too thick, the man says." | 379-400 "Too soft." |
// 412-442 "So Crum snaps." | 454-541 "He grabs a potato and slices it as thin as paper," | 553-595 "almost too thin to cook." |
// 607-715 "Then he fries it until it is hard as glass and drowns it in salt." | 728-760 "This is not dinner." | 772-800 "It is revenge." |
// 813-888 "He sends it out expecting the man to storm off." | 901-969 "Instead, the guy takes one bite, and lights up." |
// 981-1006 "He wants more." | 1019-1063 "Soon everyone wants more." | 1077-1157 "The insult became the most popular snack on Earth." |
// 1170-1233 "And the chef never even tried to patent it."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1251;
const CX = 300;
export const SHOTS = [
  { id: 'hook', a: 0, b: 109, light: 'kitchen' },
  { id: 'y1853', a: 110, b: 150, light: 'dining' },
  { id: 'resort', a: 151, b: 212, light: 'dining' },
  { id: 'sentback', a: 213, b: 328, light: 'dining' },
  { id: 'toothick', a: 329, b: 378, light: 'dining' },
  { id: 'toosoft', a: 379, b: 411, light: 'dining' },
  { id: 'snaps', a: 412, b: 453, light: 'kitchen' },
  { id: 'slices', a: 454, b: 552, light: 'kitchen' },
  { id: 'toothin', a: 553, b: 606, light: 'kitchen' },
  { id: 'fries', a: 607, b: 727, light: 'kitchen' },
  { id: 'notdinner', a: 728, b: 771, light: 'kitchen' },
  { id: 'revenge', a: 772, b: 812, light: 'kitchen' },
  { id: 'sendsout', a: 813, b: 900, light: 'kitchen' },
  { id: 'instead', a: 901, b: 980, light: 'dining' },
  { id: 'wantsmore', a: 981, b: 1018, light: 'dining' },
  { id: 'everyone', a: 1019, b: 1076, light: 'dining' },
  { id: 'snack', a: 1077, b: 1169, light: 'dining' },
  { id: 'patent', a: 1170, b: 1250, light: 'kitchen' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2400, sat: 1.04, glint: '#fff', waterDeep: '#caa23a', waterShal: '#e8c24a', vig: 0.5, shadowExt: 16 };
export const LIGHTS = {
  kitchen: { ...base, az: 120, el: 34, sky: '#e2c89a', ground: '#5a4430', hemi: 1.35, sun: '#ffce86', sunI: 1.5, fog: '#c8a878', skyTop: '#b89468', skyHor: '#e6c896', gain: '#fdeccc', sat: 1.05, vig: 0.54 },
  dining: { ...base, az: 135, el: 40, sky: '#e8d2a4', ground: '#5a4836', hemi: 1.5, sun: '#ffe0a8', sunI: 1.55, fog: '#d8bc90', skyTop: '#c4a476', skyHor: '#ecd4a6', gain: '#fdf0d6', sat: 1.06, vig: 0.48 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(0.5, 3.8, -0.5), look: P(0, 2.3, -6), fov: 50 }, { f: 109, pos: P(0.4, 3.8, -1.2), look: P(0, 2.3, -6), fov: 49 }],
  y1853: [{ f: 110, pos: P(CX + 2.5, 5, 12), look: P(CX, 3, -4), fov: 54 }, { f: 150, pos: P(CX + 2.2, 5, 11), look: P(CX, 3, -4), fov: 53 }],
  resort: [{ f: 151, pos: P(CX + 2.2, 4.8, 11), look: P(CX, 3, -4), fov: 53 }, { f: 212, pos: P(CX + 1.8, 4.7, 10), look: P(CX, 3, -4), fov: 52 }],
  sentback: [{ f: 213, pos: P(CX + 1.3, 2.9, 6.5), look: P(CX, 1.75, -3.4), fov: 50 }, { f: 328, pos: P(CX + 1.1, 2.9, 5.6), look: P(CX, 1.75, -3.4), fov: 49 }],
  toothick: [{ f: 329, pos: P(CX + 0.6, 2.9, 4.2), look: P(CX, 1.75, -3.4), fov: 46 }, { f: 378, pos: P(CX + 0.5, 2.9, 3.6), look: P(CX, 1.75, -3.4), fov: 45 }],
  toosoft: [{ f: 379, pos: P(CX + 0.6, 2.9, 4.0), look: P(CX, 1.75, -3.4), fov: 46 }, { f: 411, pos: P(CX + 0.5, 2.9, 3.5), look: P(CX, 1.75, -3.4), fov: 45 }],
  snaps: [{ f: 412, pos: P(0.4, 3.7, -1.5), look: P(0, 2.4, -6), fov: 46 }, { f: 453, pos: P(0.3, 3.6, -2), look: P(0, 2.4, -6), fov: 45 }],
  slices: [{ f: 454, pos: P(-5, 3.8, -1), look: P(-7.5, 2.6, -8.5), fov: 50 }, { f: 552, pos: P(-5.2, 3.7, -1.8), look: P(-7.5, 2.6, -8.5), fov: 49 }],
  toothin: [{ f: 553, pos: P(-8, 4.2, -2), look: P(-11, 3.0, -9), fov: 42 }, { f: 606, pos: P(-8.3, 4.1, -2.8), look: P(-11, 3.0, -9), fov: 41 }],
  fries: [{ f: 607, pos: P(7.5, 11, 0), look: P(7.5, 8.6, -12), fov: 46 }, { f: 727, pos: P(7.5, 11.3, -1), look: P(7.5, 8.6, -12), fov: 45 }],
  notdinner: [{ f: 728, pos: P(-5, 3.8, -0.5), look: P(-6.5, 2.6, -8), fov: 48 }, { f: 771, pos: P(-5, 3.7, -1.2), look: P(-6.5, 2.6, -8), fov: 47 }],
  revenge: [{ f: 772, pos: P(-4.6, 3.8, -0.5), look: P(-6, 2.6, -8), fov: 47 }, { f: 812, pos: P(-4.6, 3.7, -1.1), look: P(-6, 2.6, -8), fov: 46 }],
  sendsout: [{ f: 813, pos: P(-3, 3.8, 0.5), look: P(-5, 2.4, -6.5), fov: 50 }, { f: 900, pos: P(-3.3, 3.7, -0.3), look: P(-5, 2.4, -6.5), fov: 49 }],
  instead: [{ f: 901, pos: P(CX + 0.6, 2.9, 4.6), look: P(CX, 1.75, -3.4), fov: 47 }, { f: 980, pos: P(CX + 0.5, 2.9, 4.0), look: P(CX, 1.75, -3.4), fov: 46 }],
  wantsmore: [{ f: 981, pos: P(CX + 0.6, 2.9, 4.6), look: P(CX, 1.75, -3.4), fov: 47 }, { f: 1018, pos: P(CX + 0.5, 2.9, 4.2), look: P(CX, 1.75, -3.4), fov: 46 }],
  everyone: [{ f: 1019, pos: P(CX + 1, 5.2, 11), look: P(CX, 1.9, -6), fov: 60 }, { f: 1076, pos: P(CX + 0.8, 5.0, 10), look: P(CX, 1.9, -6), fov: 59 }],
  snack: [{ f: 1077, pos: P(CX, 3.2, 2.5), look: P(CX, 1.9, -2), fov: 44 }, { f: 1169, pos: P(CX, 3.1, 1.9), look: P(CX, 1.9, -2), fov: 43 }],
  patent: [{ f: 1170, pos: P(0.5, 3.8, -0.5), look: P(0, 2.3, -6), fov: 50 }, { f: 1250, pos: P(0.4, 3.8, -1.2), look: P(0, 2.3, -6), fov: 49 }],
};
const cuts = [110, 412, 901, 1019, 1170];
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
  hook: P(0, 2.3, -6), y1853: P(CX, 3.0, -4), resort: P(CX, 3.0, -4), sentback: P(CX, 1.75, -3.4), toothick: P(CX, 1.75, -3.4), toosoft: P(CX, 1.75, -3.4),
  snaps: P(0, 2.4, -6), slices: P(-7.5, 2.6, -8.5), toothin: P(-11, 3.0, -9), fries: P(7.5, 8.6, -12), notdinner: P(-6.5, 2.6, -8), revenge: P(-6, 2.6, -8),
  sendsout: P(-5, 2.4, -6.5), instead: P(CX, 1.75, -3.4), wantsmore: P(CX, 1.75, -3.4), everyone: P(CX, 1.9, -6), snack: P(CX, 1.9, -2), patent: P(0, 2.3, -6),
};
const SHARP = { y1853: 10, resort: 10, everyone: 10 };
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
  const chop = q(Math.abs(Math.sin(f * 0.6)) * 0.4, 2);
  switch (S.id) {
    case 'hook':  // Crum, arms folded, a touch menacing
      put('crum', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'hip', seed: 2 }, P(0, 0, -6), { s: 1.12 });
      break;
    case 'snaps':  // Crum loses it
      put('crum', { facing: 0.1, look: 0.1, expr: 'stern', L: 'hip', R: 'hip', seed: 2, bob: q(Math.sin(f * 0.5) * 0.2, 3) }, P(0, 0, -6), { s: 1.12 });
      break;
    case 'slices':  // Crum slicing at the counter
      put('crum', { facing: -0.3, look: -0.3, expr: 'stern', L: 'reach', R: 'reach', seed: 2, bob: q(chop, 3) }, P(-6, 0, -7), { s: 1.08 });
      break;
    case 'toothin':  // Crum holding a slice up (small, board close)
      put('crum', { facing: -0.2, look: -0.2, expr: 'stern', L: 'hip', R: 'reach', seed: 2 }, P(-7, 0, -7.5), { s: 1.0, order: 2 });
      break;
    case 'fries':  // Crum feeding the fryer
      put('crum', { facing: -0.25, look: -0.25, expr: 'stern', L: 'hip', R: 'reach', seed: 2 }, P(3.5, 0, -7), { s: 1.0, order: 2 });
      break;
    case 'notdinner': case 'revenge':  // Crum with the finished chips, smug
      put('crum', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'reach', seed: 2 }, P(-6, 0, -6), { s: 1.08 });
      break;
    case 'sendsout':  // Crum waving it out
      put('crum', { facing: 0.3, look: 0.3, expr: 'smug', L: 'hip', R: 'point', seed: 2 }, P(-4, 0, -6), { s: 1.08 });
      break;
    case 'sentback':  // the picky diner pushing the plate away, a waiter alongside
      put('diner', { facing: 0.1, look: 0.1, expr: 'snob', L: 'hip', R: 'point', seed: 5 }, P(CX, 0, -3.4), { s: 1.12 });
      put('waiter', { facing: -0.3, look: -0.3, expr: 'weary', L: 'reach', R: 'hip', seed: 6 }, P(CX + 3.5, 0, 0), { s: 1.04 });
      break;
    case 'toothick': case 'toosoft':  // the diner, snooty
      put('diner', { facing: 0.1, look: 0.1, expr: 'snob', L: 'hip', R: 'hip', seed: 5 }, P(CX, 0, -3.4), { s: 1.12 });
      break;
    case 'instead':  // the diner tastes it and lights up
      put('diner', { facing: 0.1, look: 0.1, expr: f < 935 ? 'awe' : 'smile', L: 'hip', R: f < 935 ? 'cheek' : 'belly', seed: 5 }, P(CX, 0, -3.4), { s: 1.12 });
      break;
    case 'wantsmore':  // the diner grabbing for more
      put('diner', { facing: 0.1, look: 0.1, expr: 'smile', L: 'up', R: 'reach', seed: 5 }, P(CX, 0, -3.4), { s: 1.12 });
      break;
    case 'everyone':  // the whole room eating chips
      put('diner', { facing: 0.1, look: 0.1, expr: 'smile', L: 'hip', R: 'reach', seed: 5 }, P(CX, 0, -3.4), { s: 1.06 });
      put('diner', { facing: 0.15, look: 0.15, expr: 'smile', L: 'reach', R: 'hip', seed: 8 }, P(CX - 6, 0, -10.2), { s: 0.95, order: 2 });
      put('waiter', { facing: -0.1, look: -0.1, expr: 'smile', L: 'hip', R: 'reach', seed: 9 }, P(CX + 6, 0, -10.2), { s: 0.95, order: 2 });
      break;
    case 'patent':  // Crum, final shrug, pleased with himself
      put('crum', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'hip', seed: 2 }, P(0, 0, -6), { s: 1.12 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 20, 109, (p, t) => T.fxTitle(p, t, 'OUT OF SPITE', '#ffd23a', 56), AT(P(0, 8, -6), 2.6), 2.6, { order: 9 }); break;
    case 'sentback': fx1('st', 240, 328, (p, t) => T.fxStamp(p, t, 'SENT BACK'), AT(P(CX, 8, -3), 2.1), 2.0, { order: 9 }); break;
    case 'snaps': fx1('ti', 418, 453, (p, t) => T.fxTitle(p, t, 'SNAP!', '#ff5a3a', 96), AT(P(0, 8, -6), 2.6), 2.6, { order: 9 }); break;
    case 'toothin': fx1('tg', 560, 606, (p, t) => T.fxTag(p, t, 'PAPER THIN'), AT(P(-11, 8, -9), 1.9), 1.9, { order: 9 }); break;
    case 'revenge': fx1('st', 778, 812, (p, t) => T.fxStamp(p, t, 'REVENGE'), AT(P(-6, 8, -8), 2.1), 2.1, { order: 9 }); break;
    case 'instead': fx1('tg', 920, 980, (p, t) => T.fxTag(p, t, 'HE LOVED IT'), AT(P(CX, 8, -5), 1.9), 1.9, { order: 9 }); break;
    case 'snack': fx1('st', 1090, 1169, (p, t) => T.fxStamp(p, t, 'BILLIONS SOLD'), AT(P(CX, 8.5, -2), 2.1), 2.0, { order: 9 }); break;
    case 'patent': fx1('st', 1178, 1250, (p, t) => T.fxStamp(p, t, 'NO PATENT'), AT(P(0, 8, -6), 2.1), 2.1, { order: 9 }); break;
  }
  return out;
};
