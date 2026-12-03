// "The Kentucky Meat Shower" — shot plan timed to the Kokoro am_michael voice (43.2 s, 30 fps, 1297 frames; end card added after)
// Phrase frames: 5-47 "In 1876," | 57-102 "it rained meat in Kentucky." | 114-153 "Out of a clear blue sky." |
// 174-342 "Mrs Crouch was making soap on her farm when chunks of red meat began falling all around her." | 355-409 "Some pieces were as big as her hand." |
// 434-465 "It went on for minutes," | 476-564 "over a patch of land about the size of a football field." | 589-636 "Two brave neighbors tasted it." |
// 649-675 "They guessed lamb." | 688-713 "Or maybe deer." | 735-779 "Scientists argued for years." | 797-828 "One said it was algae." | 842-874 "Another said it was lung." |
// 896-982 "But the best explanation came from a Louisville doctor." | 995-1015 "Vultures." | 1028-1069 "When a flock gets startled," |
// 1080-1156 "they throw up their last meal to fly away lighter." | 1178-1277 "So two neighbors in Kentucky had tasted vulture vomit."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1297;
export const SHOTS = [
  { id: 'hook', a: 0, b: 173, light: 'day' },
  { id: 'crouch', a: 174, b: 433, light: 'day' },
  { id: 'field', a: 434, b: 588, light: 'day' },
  { id: 'taste', a: 589, b: 734, light: 'day' },
  { id: 'science', a: 735, b: 895, light: 'study' },
  { id: 'doctor', a: 896, b: 989, light: 'study' },
  { id: 'vultures', a: 990, b: 1177, light: 'day' },
  { id: 'twist', a: 1178, b: 1296, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 140, fogFar: 1400, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#8a8a5a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2a74d8', skyHor: '#d0e6f6', gain: '#fff8ec' },
  study: { ...base, az: 200, el: 60, sky: '#f0e4cc', ground: '#8a6a4a', hemi: 1.45, sun: '#fff0d4', sunI: 1.5, fog: '#f0e4cc', skyTop: '#e8dcc0', skyHor: '#f0e4cc', gain: '#fff4e0', vig: 0.32, shadowExt: 6 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light], ...(S.id === 'field' ? { shadowExt: 40 } : {}) });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const SX = -80;
const NB1 = P(1.15, 0, -16.0), NB2 = P(2.05, 0, -16.2);

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(2.7, 1.95, 5.4), look: P(2.4, 1.75, 1.0), fov: 44 }, { f: 52, pos: P(2.75, 1.9, 5.8), look: P(2.4, 1.65, 1.0), fov: 44 },
    { f: 104, pos: P(3.6, 1.6, 6.2), look: P(1.5, 2.4, 0), fov: 46 }, { f: 150, pos: P(3.8, 1.4, 6.6), look: P(-2, 22, -30), fov: 58 }, { f: 173, pos: P(3.8, 1.4, 6.7), look: P(-2, 23, -30), fov: 58 }],
  crouch: [{ f: 174, pos: P(-0.6, 1.55, 3.0), look: P(-2.6, 1.15, -1.0), fov: 46 }, { f: 300, pos: P(-0.9, 1.5, 2.4), look: P(-2.6, 1.2, -1.0), fov: 46 },
    { f: 352, pos: P(-1.7, 1.45, 1.35), look: P(-2.6, 1.25, -0.8), fov: 42, ease: 'easeOut' }, { f: 433, pos: P(-1.75, 1.45, 1.2), look: P(-2.6, 1.25, -0.8), fov: 41 }],
  field: [{ f: 434, pos: P(-5, 4, 9), look: P(-1, 0.5, -10), fov: 50 }, { f: 520, pos: P(-2, 30, 26), look: P(0, 0, -16), fov: 52 }, { f: 588, pos: P(-1.5, 33, 27), look: P(0, 0, -16), fov: 52 }],
  taste: [{ f: 589, pos: P(1.6, 1.6, -11.6), look: P(1.6, 1.6, -16.2), fov: 46 }, { f: 734, pos: P(1.6, 1.6, -12.0), look: P(1.6, 1.65, -16.2), fov: 45 }],
  science: [{ f: 735, pos: P(SX + 0.7, 1.65, 2.6), look: P(SX + 0.7, 1.4, -1.8), fov: 48 }, { f: 895, pos: P(SX + 0.7, 1.6, 1.8), look: P(SX + 0.7, 1.45, -1.8), fov: 46 }],
  doctor: [{ f: 896, pos: P(SX + 0.6, 1.55, 1.9), look: P(SX + 0.6, 1.4, -2), fov: 44 }, { f: 989, pos: P(SX + 0.6, 1.55, 1.2), look: P(SX + 0.6, 1.45, -2), fov: 42 }],
  vultures: [{ f: 990, pos: P(0, 1.4, -8), look: P(0, 14, -20), fov: 56, ease: 'easeOut' }, { f: 1120, pos: P(0.5, 1.4, -9), look: P(0, 15, -20), fov: 54 }, { f: 1177, pos: P(0.6, 1.4, -9.4), look: P(0, 20, -20), fov: 56 }],
  twist: [{ f: 1178, pos: P(1.6, 1.55, -11.8), look: P(1.6, 1.5, -16.2), fov: 46 }, { f: 1262, pos: P(1.6, 1.55, -12.8), look: P(1.6, 1.55, -16.2), fov: 43 },
    { f: 1270, pos: P(1.6, 1.55, -12.6), look: P(1.6, 1.58, -16.2), fov: 43, roll: 3, ease: 'easeOut' }, { f: 1296, pos: P(1.6, 1.55, -12.7), look: P(1.6, 1.58, -16.2), fov: 42, roll: 3 }],
};
const KICKS = [{ f: 68, a: 0.008 }, { f: 262, a: 0.008 }, { f: 1055, a: 0.01 }, { f: 1264, a: 0.012 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[174, 0.3], [434, 0.3], [589, 0.3], [735, 0.5], [896, 0.3], [990, 0.6], [1178, 0.4]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  if (S.id === 'field') c.shadowAt = P(0, 0, -14);
  if (S.id === 'vultures') c.shadowAt = P(0, 0, -16);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(2.4, 2.0, 1.0), crouch: P(-2.8, 1.5, -0.9), field: P(0, 0, -16), taste: P(1.6, 1.6, -16.1), science: P(SX + 0.7, 1.6, -2.3), doctor: P(SX + 0.6, 1.6, -2.3),
  vultures: P(0, 15, -20), twist: P(1.6, 1.6, -16.1) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { hook: f < 100 ? 10 : 0, field: 0, vultures: 0, crouch: f > 350 ? 12 : 8 }[S.id] ?? 10;
  return { focus: dist(C.pos, FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f);
  return { helmet: null, rain: S.id === 'hook' || S.id === 'crouch', landed: ['field', 'taste', 'vultures', 'twist'].includes(S.id), lines: S.id === 'field' ? q(smooth(ramp(f, 528, 556)) * 0.85, 2) : 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const VUL = (T, key, o, pos, s) => FX('vu' + key + JSON.stringify(o), (p) => T.vulture(p, o), pos, s, { order: 3 });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  switch (S.id) {
    case 'crouch': {
      const shock = f >= 262, hand = f >= 352;
      per('crouch', 7, { expr: !shock ? 'calm' : f < 330 ? 'shock' : 'awe', facing: shock ? 0 : 0.5, look: shock ? q(Math.sin(f * 0.15) * 0.7, 1) : 0.6, L: shock && f < 352 ? 'temple' : 'hang',
        R: 'hold', hold: hand ? { side: 1, item: 'meat' } : { side: 1, item: 'paddle' }, tilt: !shock ? q(Math.sin(f * 0.12) * 4, 0) : 0, ...(shock && f < 275 ? { bob: 0.03 } : {}) }, P(-3.0, 0, -0.9));
      break;
    }
    case 'field': {
      per('crouch', 7, { expr: 'awe', facing: 0, look: q(Math.sin(f * 0.05) * 0.8, 1), L: 'temple', R: 'hang' }, P(-3.0, 0, -0.9));
      per('nb1', 11, { expr: 'shock', facing: 0.3, look: 0.4, L: 'hang', R: 'hang' }, NB1);
      per('nb2', 12, { expr: 'shock', facing: -0.3, look: -0.4, L: 'hip', R: 'point' }, NB2);
      break;
    }
    case 'taste': {
      const bite = f >= 612 && f < 646, think = f >= 646;
      per('nb1', 11, { expr: f < 612 ? 'neutral' : bite ? 'chew' : 'squint', facing: 0.2, look: 0.3, L: 'hang', R: f < 600 ? 'hang' : f < 612 ? 'reach' : bite ? 'cheek' : 'hold', hold: f >= 600 && f < 680 ? { side: 1, item: 'meat' } : undefined,
        headTilt: think ? q(Math.sin(f * 0.2) * 5, 0) : 0 }, NB1);
      per('nb2', 12, { expr: f < 612 ? 'shock' : f < 684 ? 'awe' : 'chew', facing: -0.4, look: -0.6, L: f >= 684 ? 'hold' : 'hang', R: f >= 684 ? 'cheek' : 'hang', hold2: f >= 680 ? { side: -1, item: 'meat' } : undefined }, NB2);
      break;
    }
    case 'science': {
      const turnA = f >= 797 && f < 842, turnB = f >= 842;
      per('sci1', 21, { expr: turnA ? 'angry' : turnB ? 'shock' : 'stern', facing: 0.4, look: 0.6, L: 'hang', R: turnA || (f < 797 && (f >> 4) % 2) ? 'point' : 'hang' }, P(SX + 0.05, 0, -2.4));
      per('sci2', 22, { expr: turnB ? 'angry' : turnA ? 'shock' : 'stern', facing: -0.4, look: -0.6, L: turnB || (f < 797 && !((f >> 4) % 2)) ? 'point' : 'hang', R: 'hang' }, P(SX + 1.35, 0, -2.4));
      break;
    }
    case 'doctor': {
      per('doctor', 31, { expr: f < 960 ? 'neutral' : 'smug', facing: 0, look: f < 950 ? -0.3 : 0, L: f >= 965 ? 'up' : 'hang', R: 'hold', hold: { side: 1, item: 'book' } }, P(SX + 0.6, 0, -2.4));
      break;
    }
    case 'vultures': {
      const scared = f >= 1052, puking = f >= 1084 && f < 1160, leave = smooth(ramp(f, 1120, 1177));
      for (let i = 0; i < 7; i++) {
        const a = f * (scared ? 0.03 : 0.012) + i * Math.PI * 2 / 7, r = 4 + (i % 3) * 1.6 + leave * 8, y = 13 + (i % 3) * 1.8 + leave * 10;
        const flap = scared ? f * 0.7 + i : Math.sin(f * 0.05 + i) * 0.4;
        out.push(VUL(T, i, { flap: q(flap, 1), shock: scared && f < 1100, puke: puking && i % 2 === 0 ? q(((f - 1084) / 40 + i * 0.13) % 1, 2) : 0, look: q(Math.sin(a) * 0.8, 1) },
          P(Math.cos(a) * r, y, -20 + Math.sin(a) * r * 0.6), 2.4));
      }
      break;
    }
    case 'twist': {
      const g = q(smooth(ramp(f, 1231, 1262)), 2), sting = f >= 1264;
      per('nb1', 11, { expr: f < 1231 ? 'smile' : 'sick', facing: 0.2, look: 0.3, L: sting ? 'belly' : 'hang', R: sting ? 'cheek' : 'hold', hold: f < 1231 ? { side: 1, item: 'meat' } : undefined, green: g, ...(sting ? { bob: 0.02 } : {}) }, NB1);
      per('nb2', 12, { expr: f < 1231 ? 'grin' : 'sick', facing: -0.3, look: -0.4, L: sting ? 'cheek' : 'hang', R: sting ? 'belly' : 'hang', green: g }, NB2);
      if (f >= 1236) { const t = (f - 1236) / 60; out.push(VUL(T, 'pass', { flap: q(f * 0.5, 1), look: -0.6 }, P(6 - t * 9, 3.4 + t * 1.0, -22), 1.2)); }
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const SPL = { 258: P(-3.0, 0, -0.2), 268: P(-1.4, 0, -0.4), 280: P(-3.6, 0, -1.8), 292: P(-1.6, 0, -2.0), 304: P(-2.8, 0, 0.5), 316: P(-0.8, 0, -1.2) };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  const loop = (key, t0, t1, per, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(((f - t0) / per) % 1, 2); out.push(FX(key + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('sp', 68, 84, T.fxSplat, P(1.9, 0, 1.9), 0.5, { order: 6 }); fx1('sp', 80, 96, T.fxSplat, P(3.1, 0, 1.6), 0.4, { order: 6 }); break;
    case 'crouch':
      loop('st', 174, 433, 40, T.fxSteam, P(-2.2, 0.9, -1.2), 0.5, { order: 2 });
      for (const t of Object.keys(SPL).map(Number)) fx1('sp', t, t + 14, T.fxSplat, SPL[t], 0.4, { order: 6 });
      if (f >= 355) { const t = q(ramp(f, 355, 433), 2); out.push(FX('hd' + t, (p) => T.fxHand(p, t), P(-2.08, 1.02, 0.2), 0.28, { order: 8 })); }
      break;
    case 'taste':
      if (f >= 649 && f < 690) { const t = q(ramp(f, 649, 690), 2); out.push(FX('th' + t, (p) => T.fxThink(p, 'lamb', t), P(1.2, 2.0, -15.9), 0.5, { order: 7 })); }
      if (f >= 688) { const t = q(ramp(f, 688, 734), 2); out.push(FX('td' + t, (p) => T.fxThink(p, 'deer', t), P(2.0, 2.0, -16.1), 0.5, { order: 7 })); }
      break;
    case 'science':
      if (f >= 797 && f < 842) { const t = q(ramp(f, 797, 842), 2); out.push(FX('ca' + t, (p) => T.fxClaim(p, 'ALGAE!', '#3a8a4a', t), P(SX + 0.05, 1.95, -2.0), 0.55, { order: 7 })); }
      if (f >= 842) { const t = q(ramp(f, 842, 895), 2); out.push(FX('cl' + t, (p) => T.fxClaim(p, 'LUNG!', '#c8505a', t), P(SX + 1.35, 1.95, -2.0), 0.55, { order: 7 })); }
      break;
    case 'doctor': if (f >= 930) { const t = q(ramp(f, 930, 989), 2); out.push(FX('pp' + t, (p) => T.fxPaper(p, t), P(SX + 0.3, 0.86, -0.75), 0.3, { order: 7 })); } break;
    case 'vultures':
      fx1('stl', 1052, 1080, T.fxStartle, P(0, 15, -19), 5, { order: 6 });
      fx1('bl', 1090, 1130, (p, t) => T.fxBleh(p, t), P(-1.5, 15, -18), 4.5, { order: 6 });
      break;
    case 'twist': loop('sw', 1266, 1297, 30, T.fxSwirl, P(1.6, 2.0, -16.0), 0.4, { order: 7 }); break;
  }
  return out;
};
