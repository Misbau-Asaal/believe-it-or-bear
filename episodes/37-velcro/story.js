// "Velcro" (George de Mestral, 1941) - shots timed to the Kokoro am_michael voice (49.5 s, 30 fps, 1485 frames; end card after)
// 5-120 hook "came from weeds stuck to a dog" | 121-167 "1941" | 168-303 "Swiss engineer... back from a hunt in the Alps" |
// 304-361 "covered in prickly burrs" | 362-412 "his dog is covered too" | 413-474 "annoyed, pulling them off" | 475-530 "one question stops him" |
// 531-585 "why do these stick so hard?" | 586-656 "burr under a microscope" | 657-690 "and he sees it" | 691-769 "covered in tiny hooks" |
// 770-853 "grabbing every loop in fabric and fur" | 854-937 "what if I made this on purpose?" | 938-1003 "a strip of hooks, a strip of loops" |
// 1004-1045 "people laugh" | 1046-1105 "almost ten years" | 1106-1133 "but finally," | 1134-1195 "lock with a press" | 1196-1248 "rip apart when you pull" |
// 1249-1294 "he names it Velcro" | 1295-1367 "...holds together shoes," | 1368-1431 "jackets," | 1432-1485 "even space suits."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1485;
const HX = 300, SX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 120, light: 'alps' },
  { id: 'y1941', a: 121, b: 167, light: 'alps' },
  { id: 'hunt', a: 168, b: 303, light: 'alps' },
  { id: 'burrs', a: 304, b: 361, light: 'alps' },
  { id: 'dog', a: 362, b: 412, light: 'alps' },
  { id: 'annoyed', a: 413, b: 474, light: 'alps' },
  { id: 'question', a: 475, b: 530, light: 'alps' },
  { id: 'whystick', a: 531, b: 585, light: 'alps' },
  { id: 'microscope', a: 586, b: 656, light: 'study' },
  { id: 'seesit', a: 657, b: 690, light: 'study' },
  { id: 'hooks', a: 691, b: 769, light: 'study' },
  { id: 'grabbing', a: 770, b: 853, light: 'study' },
  { id: 'thinks', a: 854, b: 937, light: 'study' },
  { id: 'stripidea', a: 938, b: 1003, light: 'study' },
  { id: 'laugh', a: 1004, b: 1045, light: 'study' },
  { id: 'tenyears', a: 1046, b: 1105, light: 'study' },
  { id: 'finally', a: 1106, b: 1133, light: 'reveal' },
  { id: 'press', a: 1134, b: 1195, light: 'reveal' },
  { id: 'rip', a: 1196, b: 1248, light: 'reveal' },
  { id: 'velcro', a: 1249, b: 1294, light: 'reveal' },
  { id: 'shoes', a: 1295, b: 1367, light: 'reveal' },
  { id: 'jackets', a: 1368, b: 1431, light: 'reveal' },
  { id: 'spacesuits', a: 1432, b: 1485, light: 'reveal' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2800, sat: 1.02, glint: '#fff', waterDeep: '#3a4a52', waterShal: '#4a5a62', vig: 0.5, shadowExt: 16 };
export const LIGHTS = {
  alps:  { ...base, az: 120, el: 46, sky: '#bfe2f2', ground: '#5a6a44', hemi: 1.6, sun: '#fff6e0', sunI: 1.6, fog: '#cfe6f2', skyTop: '#8ec6e6', skyHor: '#d4ecf6', gain: '#fdfbf2', sat: 1.08, vig: 0.44 },
  study: { ...base, az: 120, el: 40, sky: '#e4d2a6', ground: '#5a4836', hemi: 1.45, sun: '#ffe6b4', sunI: 1.45, fog: '#cdb68c', skyTop: '#bca078', skyHor: '#e4d2a6', gain: '#fbf1d8', sat: 1.03, vig: 0.5 },
  reveal:{ ...base, az: 110, el: 52, sky: '#dfeaf2', ground: '#9fb0bf', hemi: 1.65, sun: '#ffffff', sunI: 1.6, fog: '#dfeaf2', skyTop: '#c6d6e4', skyHor: '#eaf2f8', gain: '#ffffff', sat: 1.08, vig: 0.42 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(-3, 3.6, 4), look: P(1, 1.8, -5), fov: 52 }, { f: 120, pos: P(-3.3, 3.5, 3), look: P(1.2, 1.8, -5), fov: 50 }],
  y1941: [{ f: 121, pos: P(-4, 6, 7), look: P(0, 2.6, -8), fov: 58 }, { f: 167, pos: P(-4.3, 5.9, 6), look: P(0, 2.6, -8), fov: 57 }],
  hunt: [{ f: 168, pos: P(-5, 3.8, 3), look: P(-0.5, 1.9, -5), fov: 52 }, { f: 303, pos: P(-4.4, 3.6, 2), look: P(0, 1.9, -5), fov: 49 }],
  burrs: [{ f: 304, pos: P(-1.4, 2.2, -2.4), look: P(0.2, 1.25, -4.8), fov: 40 }, { f: 361, pos: P(-1.3, 2.15, -2.8), look: P(0.2, 1.25, -4.8), fov: 39 }],
  dog: [{ f: 362, pos: P(1.6, 2.6, -0.5), look: P(4, 1.4, -5), fov: 46 }, { f: 412, pos: P(1.4, 2.55, -1), look: P(4, 1.4, -5), fov: 45 }],
  annoyed: [{ f: 413, pos: P(-2.6, 3.2, 0), look: P(0, 1.7, -5), fov: 48 }, { f: 474, pos: P(-2.5, 3.15, -0.5), look: P(0.2, 1.7, -5), fov: 47 }],
  question: [{ f: 475, pos: P(-2.4, 3.0, -0.6), look: P(0.2, 1.8, -5), fov: 44 }, { f: 530, pos: P(-2.3, 2.95, -1), look: P(0.2, 1.8, -5), fov: 43 }],
  whystick: [{ f: 531, pos: P(-1.6, 2.9, -1.4), look: P(0.6, 2.2, -5), fov: 42 }, { f: 585, pos: P(-1.5, 2.85, -1.8), look: P(0.6, 2.3, -5), fov: 41 }],
  microscope: [{ f: 586, pos: P(HX + 2.6, 3.5, -5), look: P(HX - 0.4, 2.6, -10), fov: 48 }, { f: 656, pos: P(HX + 2.2, 3.4, -5.6), look: P(HX - 0.4, 2.7, -10), fov: 46 }],
  seesit: [{ f: 657, pos: P(HX + 1.4, 3.2, -6.4), look: P(HX - 0.2, 2.8, -9.8), fov: 40 }, { f: 690, pos: P(HX + 1.3, 3.15, -6.7), look: P(HX - 0.2, 2.9, -9.8), fov: 39 }],
  hooks: [{ f: 691, pos: P(HX - 8, 5.5, -2.6), look: P(HX - 8, 5.5, -8), fov: 52 }, { f: 769, pos: P(HX - 8, 5.5, -3.2), look: P(HX - 8, 5.5, -8), fov: 50 }],
  grabbing: [{ f: 770, pos: P(HX - 8, 5.5, -3), look: P(HX - 8, 5.3, -8), fov: 50 }, { f: 853, pos: P(HX - 8, 5.4, -3.6), look: P(HX - 8, 5.3, -8), fov: 48 }],
  thinks: [{ f: 854, pos: P(HX + 2.4, 3.2, -5.4), look: P(HX, 2.4, -8), fov: 46 }, { f: 937, pos: P(HX + 2.2, 3.15, -5.8), look: P(HX, 2.4, -8), fov: 45 }],
  stripidea: [{ f: 938, pos: P(HX + 2.2, 3.3, -5.6), look: P(HX + 0.2, 2.5, -8.5), fov: 46 }, { f: 1003, pos: P(HX + 2, 3.25, -6), look: P(HX + 0.2, 2.5, -8.5), fov: 45 }],
  laugh: [{ f: 1004, pos: P(HX + 1, 3.6, -2.5), look: P(HX + 4, 2.0, -6.2), fov: 52 }, { f: 1045, pos: P(HX + 0.8, 3.55, -3), look: P(HX + 4, 2.0, -6.2), fov: 51 }],
  tenyears: [{ f: 1046, pos: P(HX + 2.6, 3.6, -4.5), look: P(HX - 0.4, 2.3, -9), fov: 50 }, { f: 1105, pos: P(HX + 2.2, 3.4, -5.4), look: P(HX - 0.4, 2.3, -9), fov: 48 }],
  finally: [{ f: 1106, pos: P(SX - 3.5, 5.2, 1), look: P(SX, 4.4, -7), fov: 50 }, { f: 1133, pos: P(SX - 3, 5.1, 0.4), look: P(SX, 4.5, -7), fov: 49 }],
  press: [{ f: 1134, pos: P(SX - 2.6, 5.1, 0), look: P(SX, 4.6, -7), fov: 46 }, { f: 1195, pos: P(SX - 2.2, 5.0, -0.4), look: P(SX, 4.6, -7), fov: 45 }],
  rip: [{ f: 1196, pos: P(SX - 2.8, 5.2, 0.2), look: P(SX, 4.6, -7), fov: 47 }, { f: 1248, pos: P(SX - 2.6, 5.1, -0.2), look: P(SX, 4.6, -7), fov: 46 }],
  velcro: [{ f: 1249, pos: P(SX - 3.4, 5.0, 1), look: P(SX, 4.5, -7), fov: 50 }, { f: 1294, pos: P(SX - 3, 4.9, 0.4), look: P(SX, 4.5, -7), fov: 49 }],
  shoes: [{ f: 1295, pos: P(SX - 11, 3.4, -3), look: P(SX - 9, 1.9, -8), fov: 48 }, { f: 1367, pos: P(SX - 10.6, 3.3, -3.6), look: P(SX - 9, 1.9, -8), fov: 46 }],
  jackets: [{ f: 1368, pos: P(SX - 3, 4.6, 0), look: P(SX, 3.6, -9), fov: 50 }, { f: 1431, pos: P(SX - 2.6, 4.4, -0.8), look: P(SX, 3.6, -9), fov: 48 }],
  spacesuits: [{ f: 1432, pos: P(SX + 5, 5, -1), look: P(SX + 9, 4.2, -8), fov: 50 }, { f: 1485, pos: P(SX + 5.4, 4.8, -1.8), look: P(SX + 9, 4.2, -8), fov: 49 }],
};
const cuts = [121, 586, 1106];
const KICKS = cuts.map((f) => ({ f, a: 0.008 }));
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const a of [586, 1106]) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: P(1, 1.8, -5), y1941: P(0, 2.6, -8), hunt: P(-0.2, 1.9, -5), burrs: P(0.2, 1.25, -4.8), dog: P(4, 1.4, -5),
  annoyed: P(0.1, 1.7, -5), question: P(0.2, 1.8, -5), whystick: P(0.6, 2.2, -5), microscope: P(HX - 0.4, 2.6, -10), seesit: P(HX - 0.2, 2.85, -9.8),
  hooks: P(HX - 8, 5.5, -8), grabbing: P(HX - 8, 5.3, -8), thinks: P(HX, 2.4, -8), stripidea: P(HX + 0.2, 2.5, -8.5), laugh: P(HX + 4, 2.0, -6.2),
  tenyears: P(HX - 0.4, 2.3, -9), finally: P(SX, 4.5, -7), press: P(SX, 4.6, -7), rip: P(SX, 4.6, -7), velcro: P(SX, 4.5, -7),
  shoes: P(SX - 9, 1.9, -8), jackets: P(SX, 3.6, -9), spacesuits: P(SX + 9, 4.2, -8),
};
const SHARP = { y1941: 11, hunt: 11, hooks: 12, grabbing: 12, laugh: 11, reveal: 12, finally: 12, velcro: 12, jackets: 12, spacesuits: 12 };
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
  const pick = q(0.4 + 0.6 * Math.abs(Math.sin(f * 0.18)), 2);
  switch (S.id) {
    case 'hook': case 'y1941': case 'hunt':  // George on the trail with his dog
      put('george', { facing: 0.05, look: 0.1, expr: 'stern', L: 'hip', R: 'hang', seed: 2, bob: q(Math.sin(f * 0.12) * 0.1, 3) }, P(0.2, 0, -5.2), { s: 1.1 });
      break;
    case 'burrs': case 'annoyed': case 'question': case 'whystick':  // picking burrs off, then pausing, curious
      put('george', { facing: 0.1, look: S.id === 'whystick' ? 0.2 : 0.4, expr: S.id === 'annoyed' ? 'annoyed' : (S.id === 'whystick' ? 'puzzle' : 'stern'), L: 'hip', R: S.id === 'whystick' ? 'up' : 'reach', seed: 2, reach: pick }, P(0.4, 0, -5), { s: 1.1 });
      break;
    case 'microscope': case 'seesit':  // George bent to the microscope
      put('george', { facing: -0.2, look: -0.3, expr: 'stern', L: 'hip', R: 'temple', seed: 2, tilt: 5 }, P(HX - 0.6, 0, -8.4), { s: 1.1 });
      break;
    case 'thinks':  // the idea forms
      put('george', { facing: -0.1, look: -0.1, expr: 'awe', L: 'cheek', R: 'hip', seed: 2 }, P(HX, 0, -8.2), { s: 1.1 });
      break;
    case 'stripidea':  // gesturing the two-strip idea
      put('george', { facing: -0.1, look: -0.1, expr: 'eureka', L: 'up', R: 'up', seed: 2 }, P(HX + 0.2, 0, -8.4), { s: 1.1 });
      break;
    case 'laugh':  // two skeptics laughing, George small at left
      put('skepticA', { facing: -0.2, look: -0.3, expr: 'smug', L: 'belly', R: 'hip', seed: 5, tilt: 6 }, P(HX + 3.4, 0, -6.4), { s: 1.08 });
      put('skepticB', { facing: -0.3, look: -0.3, expr: 'smug', L: 'hip', R: 'belly', seed: 7, tilt: -6 }, P(HX + 5.2, 0, -6), { s: 1.08, order: 2 });
      put('george', { facing: 0.3, look: 0.3, expr: 'weary', L: 'hip', R: 'hip', seed: 2 }, P(HX - 2.6, 0, -7), { s: 1.06, order: 3 });
      break;
    case 'tenyears':  // George working, heads-down
      put('george', { facing: -0.2, look: -0.2, expr: 'stern', L: 'hip', R: 'reach', seed: 2, reach: pick, bob: q(Math.sin(f * 0.1) * 0.1, 3) }, P(HX - 0.6, 0, -8.2), { s: 1.1 });
      break;
    case 'finally': case 'velcro':  // George presenting the strips
      put('george', { facing: 0.05, look: 0.05, expr: 'glad', L: 'hip', R: 'up', seed: 2 }, P(SX - 2.6, 0, -5.4), { s: 1.08, order: 2 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 20, 120, (p, t) => T.fxTitle(p, t, 'FROM A WEED', '#ffd23a', 58), AT(P(1, 5.6, -5), 2.1), 2.1, { order: 9 }); break;
    case 'y1941': fx1('ti', 126, 167, (p, t) => T.fxTitle(p, t, '1941', '#ffe24a', 120), AT(P(0, 6.4, -8), 2.6), 2.6, { order: 9 }); break;
    case 'whystick': fx1('hu', 538, 585, (p, t) => T.fxHuh(p, t, 'WHY SO STICKY?'), AT(P(0.6, 5.2, -5), 1.6), 1.5, { order: 9 }); break;
    case 'hooks': fx1('tg', 700, 769, (p, t) => T.fxTag(p, t, 'TINY HOOKS'), AT(P(HX - 8, 8.6, -8), 1.9), 1.8, { order: 9 }); break;
    case 'laugh': fx1('hu', 1010, 1045, (p, t) => T.fxHuh(p, t, 'HA! HA!'), AT(P(HX + 4, 5.6, -6.2), 1.7), 1.6, { order: 9 }); break;
    case 'tenyears': fx1('ti', 1050, 1105, (p, t) => T.fxTitle(p, t, '10 YEARS', '#ffe24a', 64), AT(P(HX, 6.6, -8), 2.1), 2.0, { order: 9 }); break;
    case 'rip': fx1('tg', 1202, 1248, (p, t) => T.fxTag(p, t, 'RRRIP!'), AT(P(SX, 7.6, -7), 1.9), 1.8, { order: 9 }); break;
    case 'velcro': fx1('bn', 1255, 1294, (p, t) => T.fxBanner(p, t, 'VELCRO'), AT(P(SX, 7.6, -7), 2.3), 2.3, { order: 9 }); break;
    case 'spacesuits': fx1('st', 1440, 1485, (p, t) => T.fxStamp(p, t, 'EVEN SPACE'), AT(P(SX + 9, 8, -8), 2.0), 1.9, { order: 9 }); break;
  }
  return out;
};
