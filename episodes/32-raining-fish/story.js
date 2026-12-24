// "Lluvia de Peces" - shot plan timed to the Kokoro am_michael voice (41.1 s, 30 fps, 1233 frames; end card after)
// 5-71 "Once a year, in a small town in Honduras," | 82-109 "it rains fish." | 121-163 "After a huge summer storm," |
// 178-326 "the people of Yoro walk outside and find hundreds of live fish flopping in the streets." |
// 338-400 "It has happened for over a hundred years." | 412-518 "Legend says a priest named Father Subirana prayed for three days," |
// 537-596 "begging God to feed the hungry poor." | 609-638 "Then the sky opened," | 647-693 "and fish fell from the clouds." |
// 705-784 "The town still throws a festival for it every year." | 796-837 "But here is the strange part." |
// 853-892 "The fish are all blind." | 904-958 "Scientists think they never fell at all." | 971-1004 "They live underground," |
// 1013-1076 "and the floods wash them up into the streets." | 1088-1144 "So Yoro gets its miracle fish." |
// 1156-1190 "They just come from below," | 1195-1213 "not above."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1233;
const CX = 300;
export const SHOTS = [
  { id: 'hook', a: 0, b: 81, light: 'day' },
  { id: 'rainsfish', a: 82, b: 120, light: 'storm' },
  { id: 'storm', a: 121, b: 177, light: 'storm' },
  { id: 'findfish', a: 178, b: 337, light: 'wet' },
  { id: 'hundred', a: 338, b: 411, light: 'wet' },
  { id: 'legend', a: 412, b: 536, light: 'golden' },
  { id: 'poor', a: 537, b: 608, light: 'golden' },
  { id: 'skyopen', a: 609, b: 646, light: 'miracle' },
  { id: 'fishfall', a: 647, b: 704, light: 'miracle' },
  { id: 'festival', a: 705, b: 795, light: 'day' },
  { id: 'strange', a: 796, b: 852, light: 'wet' },
  { id: 'blind', a: 853, b: 903, light: 'wet' },
  { id: 'neverfell', a: 904, b: 970, light: 'under' },
  { id: 'underground', a: 971, b: 1012, light: 'under' },
  { id: 'floods', a: 1013, b: 1087, light: 'under' },
  { id: 'miraclefish', a: 1088, b: 1155, light: 'wet' },
  { id: 'below', a: 1156, b: 1194, light: 'under' },
  { id: 'notabove', a: 1195, b: 1232, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 180, fogFar: 2400, sat: 1.05, glint: '#fff', waterDeep: '#2a5a74', waterShal: '#5a93ad', vig: 0.44, shadowExt: 16 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 58, sky: '#8ec8e6', ground: '#6a8a4a', hemi: 1.65, sun: '#fff4dc', sunI: 1.75, fog: '#bfe0ea', skyTop: '#5aa8e0', skyHor: '#dff2f4', gain: '#fff8ec', sat: 1.12, vig: 0.4 },
  storm: { ...base, az: 150, el: 26, sky: '#5a6472', ground: '#4a5240', hemi: 1.15, sun: '#aab0b8', sunI: 0.7, fog: '#5a6472', skyTop: '#3a4450', skyHor: '#6a7280', gain: '#d8dce2', sat: 0.82, vig: 0.58 },
  wet: { ...base, az: 150, el: 40, sky: '#a8b4bc', ground: '#6a7452', hemi: 1.4, sun: '#dde2e6', sunI: 1.0, fog: '#a8b4bc', skyTop: '#90a0aa', skyHor: '#bcc8ce', gain: '#eef2f4', sat: 0.95, vig: 0.5 },
  golden: { ...base, az: 115, el: 24, sky: '#f0cf9e', ground: '#6a5a3a', hemi: 1.4, sun: '#ffd79a', sunI: 1.7, fog: '#e6c498', skyTop: '#d6a876', skyHor: '#f8e2b2', gain: '#fff0d6', sat: 1.08, vig: 0.48 },
  miracle: { ...base, az: 90, el: 70, sky: '#dff0ff', ground: '#8a9a7a', hemi: 1.9, sun: '#fffbe8', sunI: 2.0, fog: '#e2f0fa', skyTop: '#bfe2ff', skyHor: '#fdfbf0', gain: '#fffdf4', sat: 1.1, vig: 0.36 },
  under: { ...base, az: 140, el: 44, sky: '#3e5464', ground: '#4a3a28', hemi: 1.5, sun: '#bcd4e0', sunI: 1.15, fog: '#3a5060', skyTop: '#2a3e4c', skyHor: '#50707e', gain: '#e6f0f6', sat: 1.02, vig: 0.5 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(4, 10, 26), look: P(0, 6, -14), fov: 54 }, { f: 81, pos: P(3, 10, 24), look: P(0, 6, -14), fov: 53 }],
  rainsfish: [{ f: 82, pos: P(2, 11, 24), look: P(0, 10, -6), fov: 56 }, { f: 120, pos: P(1.6, 11, 22.5), look: P(0, 10, -6), fov: 55 }],
  storm: [{ f: 121, pos: P(3, 11, 24), look: P(0, 9, -10), fov: 56 }, { f: 177, pos: P(2.4, 11.4, 22), look: P(0, 9, -10), fov: 55 }],
  findfish: [{ f: 178, pos: P(2, 6, 17), look: P(-1, 2.8, 2), fov: 52 }, { f: 337, pos: P(1, 5.8, 15.5), look: P(-1, 2.8, 2), fov: 51 }],
  hundred: [{ f: 338, pos: P(4, 9, 22), look: P(0, 6, -10), fov: 54 }, { f: 411, pos: P(3.4, 9, 20.5), look: P(0, 6, -10), fov: 53 }],
  legend: [{ f: 412, pos: P(-6, 5.4, 10), look: P(-6, 3.4, 2), fov: 46 }, { f: 536, pos: P(-6, 5.3, 9), look: P(-6, 3.4, 2), fov: 45 }],
  poor: [{ f: 537, pos: P(-4, 6, 13), look: P(-5, 3.4, 3), fov: 50 }, { f: 608, pos: P(-4, 5.9, 12), look: P(-5, 3.4, 3), fov: 49 }],
  skyopen: [{ f: 609, pos: P(0, 8, 16), look: P(0, 16, -8), fov: 58 }, { f: 646, pos: P(0, 8.4, 15), look: P(0, 17, -8), fov: 57 }],
  fishfall: [{ f: 647, pos: P(2, 10, 22), look: P(0, 9, -4), fov: 56 }, { f: 704, pos: P(1.4, 10, 20.5), look: P(0, 9, -4), fov: 55 }],
  festival: [{ f: 705, pos: P(3, 7, 20), look: P(0, 5, -2), fov: 54 }, { f: 795, pos: P(2.4, 7, 18.5), look: P(0, 5, -2), fov: 53 }],
  strange: [{ f: 796, pos: P(-2, 4, 10), look: P(-3, 1.4, 4), fov: 48 }, { f: 852, pos: P(-2.4, 3.8, 9), look: P(-3, 1.4, 4), fov: 47 }],
  blind: [{ f: 853, pos: P(-3, 2.4, 9), look: P(-3, 1.2, 5.5), fov: 40 }, { f: 903, pos: P(-3, 2.3, 8.3), look: P(-3, 1.2, 5.5), fov: 39 }],
  neverfell: [{ f: 904, pos: P(CX, 2, 22), look: P(CX, -7, -2), fov: 56 }, { f: 970, pos: P(CX, 1.6, 20), look: P(CX, -7, -2), fov: 55 }],
  underground: [{ f: 971, pos: P(CX - 4, -5, 12), look: P(CX, -9.5, -2), fov: 52 }, { f: 1012, pos: P(CX - 3, -5.2, 11), look: P(CX, -9.5, -2), fov: 51 }],
  floods: [{ f: 1013, pos: P(CX, 0, 20), look: P(CX, -7, -2), fov: 56 }, { f: 1087, pos: P(CX, 0.4, 18.5), look: P(CX, -6, -2), fov: 55 }],
  miraclefish: [{ f: 1088, pos: P(-1, 5, 16), look: P(-2, 2.4, 3), fov: 50 }, { f: 1155, pos: P(-1.4, 4.9, 14.5), look: P(-2, 2.4, 3), fov: 49 }],
  below: [{ f: 1156, pos: P(CX, 1, 20), look: P(CX, -6, -2), fov: 56 }, { f: 1194, pos: P(CX, 1.2, 19), look: P(CX, -6, -2), fov: 55 }],
  notabove: [{ f: 1195, pos: P(2, 8, 18), look: P(0, 9, -10), fov: 56 }, { f: 1232, pos: P(1.4, 8.4, 16.5), look: P(0, 9.5, -10), fov: 55 }],
};
const cuts = [82, 178, 412, 609, 705, 796, 904, 1088, 1156, 1195];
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
  hook: P(0, 5, -10), rainsfish: P(0, 8, 0), storm: P(0, 8, -8), findfish: P(-1, 2.6, 2), hundred: P(0, 5, -10),
  legend: P(-6, 3.4, 2), poor: P(-5, 3.4, 3), skyopen: P(0, 14, -6), fishfall: P(0, 7, -2), festival: P(0, 4.6, -2),
  strange: P(-3, 1.4, 4), blind: P(-3, 1.2, 5.5), neverfell: P(CX, -7, -2), underground: P(CX, -9.5, -2), floods: P(CX, -6, -2),
  miraclefish: P(-2, 2.4, 3), below: P(CX, -6, -2), notabove: P(0, 8, -8),
};
const SHARP = { hook: 10, rainsfish: 10, storm: 10, hundred: 10, skyopen: 10, fishfall: 10, neverfell: 11, floods: 11, below: 11, notabove: 10 };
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
  switch (S.id) {
    case 'findfish':  // villagers picking fish off the street
      put('vil1', { facing: 0.1, look: 0.2, expr: 'awe', L: 'hip', R: 'reach', seed: 3 }, P(-3, 0, 3.5), { s: 1.04 });
      put('vil2', { facing: 0.1, look: -0.1, expr: 'smile', L: 'reach', R: 'hip', seed: 4 }, P(3, 0, 5), { s: 1.02 });
      put('kid', { facing: 0.1, look: 0.1, expr: 'awe', L: 'up', R: 'up', seed: 7 }, P(0.5, 0, 6.5), { s: 0.72 });
      break;
    case 'hundred':
      put('vil1', { facing: 0.1, look: 0.1, expr: 'smile', L: 'hip', R: 'hip', seed: 3 }, P(-2, 0, 4), { s: 1.02 });
      break;
    case 'legend':  // Father Subirana praying
      put('priest', { facing: 0.1, look: 0.1, expr: 'pray', L: 'belly', R: 'belly', seed: 2 }, P(-6, 0, 2), { s: 1.12 });
      break;
    case 'poor':  // the priest and the hungry poor
      put('priest', { facing: 0.2, look: 0.2, expr: 'pray', L: 'belly', R: 'belly', seed: 2 }, P(-7, 0, 2.5), { s: 1.1 });
      put('vil2', { facing: -0.2, look: -0.2, expr: 'weary', L: 'hang', R: 'hang', seed: 4 }, P(-3, 0, 4), { s: 1.0 });
      put('kid', { facing: -0.2, look: -0.2, expr: 'weary', L: 'hang', R: 'hang', seed: 7 }, P(-1, 0, 5), { s: 0.7 });
      break;
    case 'skyopen':  // the priest looking up in awe
      put('priest', { facing: 0.1, look: 0.1, expr: 'awe', L: 'hang', R: 'up', seed: 2 }, P(-3, 0, 4), { s: 1.0, order: 2 });
      break;
    case 'fishfall':  // a villager amazed at the falling fish
      put('vil1', { facing: 0.1, look: 0.1, expr: 'awe', L: 'up', R: 'up', seed: 3 }, P(-2, 0, 4), { s: 1.0, order: 2 });
      break;
    case 'festival':  // townsfolk celebrating
      put('vil1', { facing: 0.1, look: 0.1, expr: 'smile', L: 'hip', R: 'up', seed: 3, bob: q(Math.abs(Math.sin(f * 0.4)) * 0.3, 3) }, P(-4, 0, 3), { s: 1.02 });
      put('vil2', { facing: 0.1, look: 0.1, expr: 'smile', L: 'up', R: 'wave', seed: 4, bob: q(Math.abs(Math.sin(f * 0.4 + 1)) * 0.3, 3) }, P(2, 0, 4), { s: 1.0 });
      put('kid', { facing: 0.1, look: 0.1, expr: 'smile', L: 'up', R: 'up', seed: 7, bob: q(Math.abs(Math.sin(f * 0.5)) * 0.3, 3) }, P(-1, 0, 5.5), { s: 0.72 });
      break;
    case 'miraclefish':  // a villager cradling a fish, pleased
      put('vil1', { facing: 0.1, look: 0.2, expr: 'smile', L: 'hip', R: 'reach', seed: 3 }, P(-2, 0, 4), { s: 1.04 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'rainsfish': fx1('ti', 86, 120, (p, t) => T.fxTitle(p, t, 'RAIN OF FISH', '#ffd23a', 60), AT(P(0, 15, -2), 3.0), 3.0, { order: 9 }); break;
    case 'findfish': fx1('tg', 210, 337, (p, t) => T.fxTag(p, t, 'LIVE FISH!'), AT(P(-1, 7, 2), 2.0), 2.0, { order: 9 }); break;
    case 'hundred': fx1('st', 345, 411, (p, t) => T.fxStamp(p, t, '100+ YEARS'), AT(P(0, 11, -8), 2.1), 2.0, { order: 9 }); break;
    case 'legend': fx1('ti', 430, 536, (p, t) => T.fxTitle(p, t, 'THE LEGEND', '#ffd23a', 62), AT(P(-6, 8, 2), 2.6), 2.6, { order: 9 }); break;
    case 'skyopen': fx1('ti', 614, 646, (p, t) => T.fxTitle(p, t, 'A MIRACLE?', '#ffe79a', 66), AT(P(0, 12, -4), 2.6), 2.6, { order: 9 }); break;
    case 'festival': fx1('tg', 715, 795, (p, t) => T.fxTag(p, t, 'FIESTA!'), AT(P(0, 9, -2), 2.0), 2.0, { order: 9 }); break;
    case 'blind': fx1('st', 860, 903, (p, t) => T.fxStamp(p, t, 'ALL BLIND'), AT(P(-3, 3.4, 5.5), 1.8), 1.8, { order: 9 }); break;
    case 'underground': fx1('tg', 977, 1012, (p, t) => T.fxTag(p, t, 'THEY LIVE HERE'), AT(P(CX, -4, -1), 2.0), 2.0, { order: 9 }); break;
    case 'floods': fx1('st', 1024, 1087, (p, t) => T.fxStamp(p, t, 'WASHED UP'), AT(P(CX, -2, -1), 2.1), 2.1, { order: 9 }); break;
    case 'notabove': fx1('st', 1200, 1232, (p, t) => T.fxStamp(p, t, 'FROM BELOW'), AT(P(0, 12, -8), 2.1), 2.1, { order: 9 }); break;
  }
  return out;
};
