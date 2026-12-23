// "Lake Peigneur" - shot plan timed to the Kokoro am_michael voice (44.3 s, 30 fps, 1331 frames; end card added after)
// Phrase frames: 5-29 "In nineteen eighty," | 43-168 "a crew drilling for oil accidentally pulled an entire lake down a drain." |
// 189-255 "It happened at Lake Peigneur, Louisiana." | 268-337 "A shallow lake, only ten feet deep," |
// 348-437 "with an oil rig on top and a salt mine far below." | 460-513 "The drill punched a hole into the mine." |
// 526-641 "Water poured in, dissolving the salt until the hole grew huge." |
// 662-773 "A whirlpool opened up and swallowed the rig, eleven barges," | 778-830 "and sixty-five acres of land." |
// 855-951 "The lake drained so fast a nearby canal reversed," | 964-1035 "and the Gulf of Mexico poured in backward," |
// 1039-1089 "making a hundred-foot waterfall," | 1105-1158 "the tallest the state had ever seen." |
// 1180-1256 "Fifty-five miners were working right underneath." | 1268-1313 "Every one walked out alive."
// Tone: an absurd engineering disaster with a happy ending - a cartoon whirlpool, a reversed waterfall, and everyone safe.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1331;
const CX = 360, PX = 720;
export const SHOTS = [
  { id: 'hook', a: 0, b: 168, light: 'day' },
  { id: 'place', a: 169, b: 255, light: 'day' },
  { id: 'shallow', a: 256, b: 337, light: 'sect' },
  { id: 'cut', a: 338, b: 459, light: 'sect' },
  { id: 'drill', a: 460, b: 525, light: 'sect' },
  { id: 'flood', a: 526, b: 641, light: 'sect' },
  { id: 'whirl', a: 642, b: 773, light: 'storm' },
  { id: 'acres', a: 774, b: 854, light: 'storm' },
  { id: 'canal', a: 855, b: 963, light: 'storm' },
  { id: 'gulf', a: 964, b: 1038, light: 'storm' },
  { id: 'fall', a: 1039, b: 1158, light: 'clearing' },
  { id: 'miners', a: 1159, b: 1256, light: 'sect' },
  { id: 'survive', a: 1257, b: 1330, light: 'sun' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1600, sat: 1.04, glint: '#bfe0d8', waterDeep: '#1e3a3c', waterShal: '#3d6e6a', vig: 0.4, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 150, el: 40, sky: '#a8bcc0', ground: '#52603a', hemi: 1.4, sun: '#eef2ee', sunI: 1.5, fog: '#9fb2b2', skyTop: '#5a7c9a', skyHor: '#b4c6c4', gain: '#f2f6f2', sat: 1.02, vig: 0.4 },
  sect: { ...base, az: 165, el: 55, sky: '#b4bcc2', ground: '#6a6250', hemi: 1.55, sun: '#f4f4ee', sunI: 1.3, fog: '#aeb6bc', fogNear: 220, fogFar: 2200, skyTop: '#6a7a92', skyHor: '#b8c0c6', gain: '#f4f6f6', sat: 1.0, vig: 0.36 },
  storm: { ...base, az: 150, el: 28, sky: '#7e8894', ground: '#48523c', hemi: 1.25, sun: '#c2c8cc', sunI: 1.0, fog: '#6e7884', skyTop: '#3e4a60', skyHor: '#7e8894', gain: '#e6ecf0', sat: 0.9, vig: 0.48 },
  clearing: { ...base, az: 205, el: 26, sky: '#d8d0b8', ground: '#6a6a48', hemi: 1.35, sun: '#ffe6b4', sunI: 1.9, fog: '#bcbca6', skyTop: '#5a74a4', skyHor: '#e0d2ae', gain: '#fff2d8', sat: 1.1, vig: 0.36 },
  sun: { ...base, az: 215, el: 30, sky: '#e8d8b0', ground: '#6e7046', hemi: 1.4, sun: '#ffe8b0', sunI: 2.1, fog: '#cfc8a8', skyTop: '#6a84b0', skyHor: '#ecdcae', gain: '#fff4dc', sat: 1.14, vig: 0.32 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places / cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(30, 9, 46), look: P(3, 0, 0), fov: 56 }, { f: 168, pos: P(26, 8, 42), look: P(2, 0, 0), fov: 55 }],
  place: [{ f: 169, pos: P(27, 8.5, 40), look: P(-1, 1.5, -12), fov: 56 }, { f: 255, pos: P(24, 8, 37), look: P(-1, 1.5, -14), fov: 55 }],
  shallow: [{ f: 256, pos: P(CX - 11, 3.5, 31), look: P(CX - 6, -0.6, 4), fov: 47 }, { f: 337, pos: P(CX - 9, 3, 29), look: P(CX - 6, -0.8, 4), fov: 46 }],
  cut: [{ f: 338, pos: P(CX + 2, -6.5, 45), look: P(CX + 1, -9, 2), fov: 52 }, { f: 459, pos: P(CX + 1, -7, 42), look: P(CX + 1, -9.4, 2), fov: 51 }],
  drill: [{ f: 460, pos: P(CX + 11, -7, 25), look: P(CX + 5, -10, 4), fov: 48 }, { f: 525, pos: P(CX + 10, -7.4, 23.5), look: P(CX + 5, -10.5, 4), fov: 47 }],
  flood: [{ f: 526, pos: P(CX + 11, -9, 26), look: P(CX + 5, -12.5, 4), fov: 50 }, { f: 641, pos: P(CX + 10, -9.6, 24), look: P(CX + 5, -13.2, 4), fov: 49 }],
  whirl: [{ f: 642, pos: P(21, 16, 36), look: P(0, -1, 0), fov: 56 }, { f: 773, pos: P(16, 13, 29), look: P(0, -3, 0), fov: 58 }],
  acres: [{ f: 774, pos: P(33, 14, 48), look: P(-2, -2, 0), fov: 60 }, { f: 854, pos: P(30, 13, 45), look: P(-3, -3, 0), fov: 59 }],
  canal: [{ f: 855, pos: P(-18, 12, 40), look: P(-42, -3, 2), fov: 58 }, { f: 963, pos: P(-22, 11, 37), look: P(-44, -3, 2), fov: 57 }],
  gulf: [{ f: 964, pos: P(-36, 9, 34), look: P(-56, -2, 2), fov: 54 }, { f: 1038, pos: P(-34, 8, 32), look: P(-56, -3, 2), fov: 53 }],
  fall: [{ f: 1039, pos: P(-18, 9, 38), look: P(-38, -4, 2), fov: 56 }, { f: 1158, pos: P(-20, 7, 34), look: P(-40, -5, 2), fov: 55 }],
  miners: [{ f: 1159, pos: P(CX + 12, -14, 26), look: P(CX, -16, 4.6), fov: 54 }, { f: 1256, pos: P(CX + 11, -14.4, 24.5), look: P(CX - 1, -16.2, 4.6), fov: 53 }],
  survive: [{ f: 1257, pos: P(PX + 9, 5, 27), look: P(PX, 2.5, 7), fov: 52 }, { f: 1330, pos: P(PX + 8, 4.6, 24), look: P(PX - 1, 2.3, 7), fov: 54 }],
};
const KICKS = [{ f: 169, a: 0.008 }, { f: 256, a: 0.008 }, { f: 338, a: 0.008 }, { f: 460, a: 0.008 }, { f: 526, a: 0.008 }, { f: 642, a: 0.01 }, { f: 774, a: 0.008 }, { f: 855, a: 0.008 }, { f: 964, a: 0.008 }, { f: 1039, a: 0.008 }, { f: 1159, a: 0.008 }, { f: 1257, a: 0.008 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[169, 0.4], [256, 0.4], [338, 0.4], [460, 0.45], [526, 0.4], [642, 0.5], [774, 0.4], [855, 0.4], [964, 0.4], [1039, 0.45], [1159, 0.4], [1257, 0.45]]) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, k * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(13, 0, 9), place: P(0, 2, -20), shallow: P(CX - 6, 0, 4), cut: P(CX + 1, -9, 4), drill: P(CX + 5, -11, 4), flood: P(CX + 5, -13, 4),
  whirl: P(0, -2, 0), acres: P(0, -3, 0), canal: P(-43, -3, 2), gulf: P(-56, -2, 2), fall: P(-39, -4, 2), miners: P(CX, -16, 4.6), survive: P(PX, 2.5, 7) };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { drill: 8, flood: 9, miners: 9, survive: 9 }[S.id] ?? 13, near: 1 }; };

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f), C = camAt(f);
  const rain = (S.light === 'storm') ? 0.85 : (S.light === 'clearing') ? 0.3 : (S.light === 'sun' || S.light === 'sect') ? 0 : 0.35;
  return { cx: C.look[0], rain }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const CAVE = -19.0;
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], ...extra }));
  switch (S.id) {
    case 'shallow':  // a driller up top on the shallow lake
      put('rig', { facing: -0.2, look: -0.3, expr: 'neutral', L: 'hang', R: 'hip' }, P(CX - 4, 0, 5), { s: 0.7 });
      break;
    case 'cut':      // rig crew up top, two miners deep below - the whole picture
      put('rig', { facing: -0.2, look: -0.3, expr: 'neutral', L: 'hip', R: 'point' }, P(CX + 6, 0, 5), { s: 0.66 });
      put('miner', { facing: 0.2, look: 0.3, expr: 'neutral', L: 'hang', R: 'hang', seed: 4 }, P(CX - 5, CAVE, 4.8), { s: 0.56 });
      put('minr2', { facing: -0.1, look: -0.2, expr: 'neutral', L: 'hang', R: 'hang', seed: 6 }, P(CX + 2, CAVE, 4.8), { s: 0.56 });
      break;
    case 'drill': case 'flood': {  // a miner below looks up as the hole opens
      const al = S.id === 'flood';
      put('miner', { facing: 0.15, look: 0.3, expr: al ? 'awe' : 'neutral', L: 'hang', R: al ? 'temple' : 'hang', seed: 4 }, P(CX + 1, CAVE, 4.8), { s: 0.6 });
      break;
    }
    case 'miners': {  // the crew hurrying toward the escape tunnel (to the right), water rising
      const bx = [-6, -3, 0, 3, 6], k = smooth(ramp(f, 1175, 1256));
      for (let i = 0; i < 5; i++) { const w = walk(k * 6 + i, 1.0), who = i % 2 ? 'miner' : 'minr2';
        put(who, { facing: -0.4, look: -0.4, expr: i === 2 ? 'awe' : 'neutral', L: 'hang', R: i === 1 ? 'up' : 'hang', step: w.step, seed: 3 + i },
          P(CX + bx[i] + k * 3, CAVE, 4.6 + (i % 2) * 0.5), { s: 0.6 }); }
      break;
    }
    case 'survive': {  // out of the portal, into the sun
      const k = smooth(ramp(f, 1266, 1326));
      for (let i = 0; i < 3; i++) { const w = walk(k * 7 + i * 1.3, 1.05);
        put(i % 2 ? 'miner' : 'minr2', { facing: 0.2, look: 0.2, expr: 'smile', L: 'hang', R: i === 0 ? 'wave' : 'hang', wv: f * 0.3, step: w.step, seed: 2 + i },
          P(PX - 3 + i * 2.4, 0, 6 + k * 6 + i * 0.6), { s: 0.9 }); }
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 20, 150, (p, t) => T.fxTitle(p, t, '1980', '#ffd23a', 120), AT(P(3, 5, 0), 3.6), 3.6, { order: 8 }); break;
    case 'place': fx1('bn', 176, 250, (p, t) => T.fxBanner(p, t, 'LAKE PEIGNEUR'), AT(P(-1, 5.5, -12), 3.6), 3.6, { order: 8 }); break;
    case 'shallow': fx1('ti', 300, 337, (p, t) => T.fxTitle(p, t, '10 FEET', '#ffd23a', 78), AT(P(CX - 6, 3.6, 4), 3.4), 3.4, { order: 8 }); break;
    case 'whirl': fx1('ti', 648, 740, (p, t) => T.fxTitle(p, t, 'WHIRLPOOL!', '#ffd23a', 76), AT(P(0, 6, 0), 3.4), 3.4, { order: 9 }); break;
    case 'acres': fx1('st', 782, 854, (p, t) => T.fxStamp(p, t, '65 ACRES'), AT(P(0, 3, 0), 2.6), 2.6, { order: 9 }); break;
    case 'canal': fx1('ti', 862, 955, (p, t) => T.fxTitle(p, t, 'REVERSED!', '#ffd23a', 74), AT(P(-42, 2.5, 2), 3.4), 3.4, { order: 9 }); break;
    case 'gulf': fx1('tg', 972, 1035, (p, t) => T.fxTag(p, t, 'THE GULF'), AT(P(-56, 2.5, 2), 1.7), 1.7, { order: 9 }); break;
    case 'fall': fx1('ti', 1046, 1100, (p, t) => T.fxTitle(p, t, '100-FT FALL', '#ffd23a', 66), AT(P(-38, 2.5, 2), 3.4), 3.4, { order: 9 });
      fx1('st', 1108, 1158, (p, t) => T.fxStamp(p, t, 'TALLEST IN LA'), AT(P(-38, -2.5, 2), 2.2), 2.2, { order: 10 }); break;
    case 'miners': fx1('ti', 1166, 1250, (p, t) => T.fxTitle(p, t, '55 MINERS', '#ffd23a', 52), AT(P(CX, -13.6, 5), 1.9), 1.9, { order: 9 }); break;
    case 'survive': fx1('st', 1276, 1330, (p, t) => T.fxStamp(p, t, 'ALL 55 ALIVE'), AT(P(PX, 6, 7), 2.3), 2.3, { order: 9 }); break;
  }
  return out;
};
