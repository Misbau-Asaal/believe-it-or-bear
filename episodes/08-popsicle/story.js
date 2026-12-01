// "The Kid Who Invented the Popsicle" — shot plan timed to the Kokoro am_michael voice (50.23 s, 30 fps, 1507 frames; end card added after)
// Phrase frames: 5-92 "An eleven-year-old left his drink outside overnight," | 109-209 "and accidentally invented one of the world's favorite treats." |
// 229-271 "The story goes like this." | 283-333 "California, 1905." | 347-415 "Frank Epperson mixed soda powder with water," | 427-473 "and stirred it with a wooden stick." |
// 497-543 "Then he left it on the back porch," | 551-576 "and forgot about it." | 597-668 "That night, the temperature dropped below freezing." |
// 690-753 "In the morning, his drink was frozen solid," | 763-789 "stuck to the stick." | 810-835 "Frank licked it." | 847-866 "Delicious." | 887-906 "Years later," |
// 914-967 "he sold them at an amusement park." | 984-1021 "He called it the Epsicle." | 1041-1085 "But his kids called him Pop." | 1097-1139 "So it became the Popsicle." |
// 1160-1225 "He patented it in 1924." | 1238-1278 "A year later, he was broke," | 1283-1313 "and sold the rights." | 1333-1345 "Today," |
// 1350-1431 "about two billion Popsicles are sold every year." | 1443-1484 "And not one of them pays Pop."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1507;
export const SHOTS = [
  { id: 'hook', a: 0, b: 226, light: 'night' },
  { id: 'year', a: 227, b: 340, light: 'day' },
  { id: 'mix', a: 341, b: 490, light: 'day' },
  { id: 'rail', a: 491, b: 590, light: 'eve' },
  { id: 'night', a: 591, b: 685, light: 'night' },
  { id: 'morning', a: 686, b: 805, light: 'morning' },
  { id: 'lick', a: 806, b: 880, light: 'morning' },
  { id: 'park', a: 881, b: 1035, light: 'park' },
  { id: 'popname', a: 1036, b: 1150, light: 'park' },
  { id: 'patent', a: 1151, b: 1232, light: 'park' },
  { id: 'broke', a: 1233, b: 1332, light: 'dusk' },
  { id: 'today', a: 1333, b: 1440, light: 'store' },
  { id: 'final', a: 1441, b: 1506, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut, easeIn } = M;

// ---------- lights ----------
const base = { fogNear: 120, fogFar: 1300, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 8 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#7a9a4a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2f78d8', skyHor: '#d4e6f4', gain: '#fff8ec' },
  eve: { ...base, az: 230, el: 22, sky: '#f4d8b8', ground: '#8a7a4a', hemi: 1.15, sun: '#ffd0a0', sunI: 2.4, fog: '#f0d4bc', skyTop: '#5a7ac8', skyHor: '#f4c8a0', gain: '#fff0dc', vig: 0.3 },
  night: { ...base, az: 200, el: 40, sky: '#4a5a8a', ground: '#2a3a4a', hemi: 0.75, sun: '#a8c0ff', sunI: 1.2, fog: '#1e2a48', skyTop: '#0c1430', skyHor: '#2a3a6a', gain: '#c8d8ff', sat: 0.95, vig: 0.42 },
  morning: { ...base, az: 100, el: 18, sky: '#f4e4d0', ground: '#8a9a6a', hemi: 1.15, sun: '#ffe0b8', sunI: 2.3, fog: '#f0e0d0', skyTop: '#6a98d8', skyHor: '#f8dcc4', gain: '#fff2e4' },
  park: { ...base, az: 150, el: 55, sky: '#d0e8f8', ground: '#c8b07a', hemi: 1.3, sun: '#fff6e0', sunI: 2.6, fog: '#d4e6f2', skyTop: '#2a80e0', skyHor: '#d0e8f8', gain: '#fffaee', sat: 1.18, shadowExt: 10 },
  dusk: { ...base, az: 250, el: 12, sky: '#e8b8a0', ground: '#7a6a5a', hemi: 1.0, sun: '#ffb888', sunI: 2.1, fog: '#c8a0a0', skyTop: '#4a4a8a', skyHor: '#f0a888', gain: '#ffe8d8', vig: 0.36 },
  store: { ...base, az: 160, el: 70, sky: '#eef2f6', ground: '#c8ccd0', hemi: 1.45, sun: '#ffffff', sunI: 1.8, fog: '#e8ecf0', skyTop: '#cfd8e0', skyHor: '#eef2f6', gain: '#f8fcff', sat: 1.15, shadowExt: 6 },
  sunset: { ...base, az: 240, el: 14, sky: '#f4c8a0', ground: '#8a7a4a', hemi: 1.1, sun: '#ffc890', sunI: 2.3, fog: '#f0c8a8', skyTop: '#5a6ac0', skyHor: '#f8b890', gain: '#fff0dc', vig: 0.4 },
};
export const lightFor = (S, f) => (S.id === 'hook' && f >= 110 ? { ...LIGHTS.morning } : { ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const PY = 0.5, RAIL = 1.49, GLASS = P(0.6, RAIL, 1.45), TABLE = P(-2.35, 1.245, -0.5), PARK = 80, STORE = -80, KID = 0.72;
const SIGN = P(PARK, 1.15, -0.58);

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0.75, 1.65, 3.4), look: P(0.4, 1.35, 1.0), fov: 42 }, { f: 92, pos: P(0.72, 1.62, 3.1), look: P(0.5, 1.4, 1.2), fov: 40 },
    { f: 112, pos: P(0.63, 1.62, 2.25), look: P(0.6, 1.62, 1.45), fov: 40, ease: 'easeOut' }, { f: 226, pos: P(0.62, 1.66, 2.05), look: P(0.6, 1.68, 1.45), fov: 38 }],
  year: [{ f: 227, pos: P(0.5, 2.2, 9.5), look: P(0, 1.6, 0), fov: 50 }, { f: 282, pos: P(0.4, 2.1, 7.5), look: P(-0.1, 1.7, -0.5), fov: 48 }, { f: 330, pos: P(-0.15, 2.0, 0.55), look: P(-0.25, 2.0, -1.48), fov: 40 }, { f: 340, pos: P(-0.15, 2.0, 0.5), look: P(-0.25, 2.0, -1.48), fov: 40 }],
  mix: [{ f: 341, pos: P(-1.95, 1.65, 1.25), look: P(-2.1, 1.35, -0.45), fov: 46 }, { f: 420, pos: P(-2.0, 1.58, 1.05), look: P(-2.15, 1.35, -0.45), fov: 44 }, { f: 490, pos: P(-2.05, 1.55, 0.95), look: P(-2.2, 1.35, -0.45), fov: 42 }],
  rail: [{ f: 491, pos: P(0.0, 1.8, 3.8), look: P(-0.4, 1.3, 0.2), fov: 50 }, { f: 590, pos: P(0.3, 1.7, 3.4), look: P(0.1, 1.35, 0.4), fov: 48 }],
  night: [{ f: 591, pos: P(0.9, 1.6, 3.0), look: P(0.6, 1.45, 1.3), fov: 44 }, { f: 685, pos: P(0.72, 1.56, 2.3), look: P(0.62, 1.52, 1.45), fov: 40 }],
  morning: [{ f: 686, pos: P(0.6, 1.65, 3.5), look: P(0.0, 1.3, 0.4), fov: 50 }, { f: 735, pos: P(0.55, 1.6, 3.1), look: P(0.35, 1.4, 1.1), fov: 46 }, { f: 805, pos: P(0.55, 1.6, 2.8), look: P(0.4, 1.45, 1.2), fov: 44 }],
  lick: [{ f: 806, pos: P(0.42, 1.62, 2.8), look: P(0.32, 1.45, 1.0), fov: 40 }, { f: 880, pos: P(0.4, 1.6, 2.6), look: P(0.32, 1.46, 1.0), fov: 38 }],
  park: [{ f: 881, pos: P(PARK + 3.0, 2.2, 7.0), look: P(PARK + 0.5, 1.8, -2), fov: 52 }, { f: 975, pos: P(PARK + 1.5, 1.9, 4.5), look: P(PARK + 0.2, 1.6, -0.8), fov: 48 },
    { f: 995, pos: P(PARK, 1.95, 2.4), look: P(PARK, 1.95, -0.6), fov: 42, ease: 'easeOut' }, { f: 1035, pos: P(PARK, 1.95, 2.25), look: P(PARK, 1.95, -0.6), fov: 41 }],
  popname: [{ f: 1036, pos: P(PARK + 0.2, 1.6, 3.2), look: P(PARK, 1.5, -0.6), fov: 48 }, { f: 1094, pos: P(PARK + 0.15, 1.6, 3.0), look: P(PARK, 1.55, -0.6), fov: 47 },
    { f: 1104, pos: P(PARK, 1.95, 2.3), look: P(PARK, 1.95, -0.6), fov: 42, ease: 'easeOut' }, { f: 1150, pos: P(PARK, 1.95, 2.2), look: P(PARK, 1.95, -0.6), fov: 41 }],
  patent: [{ f: 1151, pos: P(PARK, 1.45, 1.15), look: P(PARK, 1.35, -0.8), fov: 44 }, { f: 1232, pos: P(PARK, 1.42, 1.0), look: P(PARK, 1.35, -0.8), fov: 42 }],
  broke: [{ f: 1233, pos: P(PARK + 0.6, 1.6, 3.3), look: P(PARK + 0.4, 1.35, -0.2), fov: 46 }, { f: 1332, pos: P(PARK + 0.7, 1.55, 3.0), look: P(PARK + 0.5, 1.35, -0.2), fov: 45 }],
  today: [{ f: 1333, pos: P(STORE, 1.7, 3.4), look: P(STORE, 1.1, -1.6), fov: 52 }, { f: 1395, pos: P(STORE, 1.6, 2.6), look: P(STORE, 1.3, -1.2), fov: 48 }, { f: 1440, pos: P(STORE, 1.55, 2.2), look: P(STORE, 1.4, -1.2), fov: 44 }],
  final: [{ f: 1441, pos: P(0.5, 1.75, 3.6), look: P(0.3, 1.55, 1.0), fov: 42 }, { f: 1488, pos: P(0.42, 1.7, 3.2), look: P(0.3, 1.6, 1.0), fov: 40 }, { f: 1506, pos: P(0.4, 1.7, 3.1), look: P(0.3, 1.6, 1.0), fov: 39, roll: 3 }],
};
const KICKS = [{ f: 1205, a: 0.012 }, { f: 1490, a: 0.008 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[110, 0.6], [227, 0.4], [686, 0.3], [881, 0.55], [1333, 0.55], [1441, 0.4]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0.6, 1.55, 1.45), year: P(-0.25, 2.0, -1.48), mix: P(-2.3, 1.35, -0.5), rail: P(0, 1.3, 0.8), night: P(0.6, 1.55, 1.45), morning: P(0.3, 1.4, 1.1), lick: P(0.32, 1.35, 1.0),
  park: P(PARK, 1.6, -0.6), popname: P(PARK, 1.5, -0.3), patent: P(PARK, 1.35, -0.75), broke: P(PARK + 0.3, 1.3, 0.2), today: P(STORE, 1.2, -0.8), final: P(0.3, 1.5, 1.0) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { year: f < 300 ? 0 : 9, park: f < 980 ? 3 : 9, rail: 5, today: 5 }[S.id] ?? 10;
  return { focus: dist(C.pos, FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f); return { helmet: null, night: S.id === 'night' || (S.id === 'hook' && f < 110) }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const GL = (T, o, pos, s = 0.2, extra = {}) => ({ key: 'gl' + JSON.stringify(o), draw: (p) => T.glassCard(p, o), x: pos[0], y: pos[1], z: pos[2], s, blob: false, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const walkTo = (f, a, b, t0, t1) => { const t = smooth(ramp(f, t0, t1)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const stepAt = (f, t0, t1) => (f > t0 && f < t1 ? q((f * 0.12) % 1, 2) : 0);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const kid = (who, seed, o, pos, extra = {}) => per(who, seed, o, pos, { s: KID, ...extra });
  switch (S.id) {
    case 'hook': {
      if (f < 92) { const [x, z] = walkTo(f, [0.35, 1.0], [-1.2, -1.25], 48, 90); kid('frank', 3, { expr: f < 40 ? 'smile' : 'dazed', facing: f < 48 ? 0 : -0.6, look: f < 48 ? 0 : -0.8, L: f >= 20 && f < 44 ? 'temple' : 'hang', R: 'hang', step: stepAt(f, 48, 90) }, P(x, PY, z)); }
      const fr = f < 92 ? 0 : smooth(ramp(f, 92, 108)), lift = f < 120 ? 0 : 1.6 * back(ramp(f, 120, 134), 1.6);
      out.push(GL(T, { level: 0.75, frozen: q(fr, 2), lift: q(lift, 2) }, GLASS));
      break;
    }
    case 'year': kid('frank', 3, { expr: 'smile', facing: 0, look: q(Math.sin(f * 0.05), 1), L: 'hang', R: 'hang' }, P(-1.75, PY, -0.3)); out.push(GL(T, { level: 0.0 }, TABLE)); break;
    case 'mix': {
      const pour = f >= 352 && f < 420, stir = f >= 425 && f < 478, lv = smooth(ramp(f, 345, 360)) * 0.75;
      kid('frank', 3, { expr: stir ? 'grin' : 'smile', facing: -0.4, look: -0.8, L: pour ? 'reach' : 'hang', R: 'hang', hold: pour ? { side: -1, item: 'packet' } : undefined }, P(-1.98, PY, -0.25));
      out.push(GL(T, { level: q(Math.max(0.05, lv), 2), stir: stir ? q(Math.sin(f * 0.9), 1) : 0, col: f < 360 ? '#bcdaf0' : '#e8642a' }, TABLE));
      break;
    }
    case 'rail': {
      const set = f >= 523, gone = f >= 586;
      const [x, z] = f < 523 ? walkTo(f, [-1.75, -0.25], [0.35, 1.0], 495, 522) : walkTo(f, [0.35, 1.0], [-1.2, -1.3], 556, 584);
      if (!gone) kid('frank', 3, { expr: f < 548 ? 'smile' : 'shock', facing: f < 523 ? 0.5 : f < 556 ? -0.3 : -0.6, look: f < 548 ? 0 : -0.8, L: 'hang', R: set ? (f < 548 ? 'hang' : 'up') : 'hold', hold: set ? undefined : { side: 1, item: 'glass', level: 0.75 }, step: stepAt(f, 495, 522) || stepAt(f, 556, 584) }, P(x, PY, z));
      if (set) out.push(GL(T, { level: 0.75 }, GLASS));
      break;
    }
    case 'night': out.push(GL(T, { level: 0.75, frozen: q(smooth(ramp(f, 628, 682)), 2) }, GLASS)); break;
    case 'morning': {
      const [x, z] = walkTo(f, [-1.2, -1.3], [0.32, 1.0], 692, 730), lift = f < 764 ? 0 : 1.6 * back(ramp(f, 764, 782), 1.6);
      kid('frank', 3, { expr: f < 738 ? 'smile' : f < 764 ? 'shock' : 'awe', facing: f < 730 ? 0.5 : 0, look: f < 730 ? 0.8 : 0.3, L: f >= 738 && f < 760 ? 'temple' : 'hang', R: f >= 762 ? 'lift' : 'hang', step: stepAt(f, 692, 730) }, P(x, PY, z));
      out.push(GL(T, { level: 0.75, frozen: 1, lift: q(lift, 2) }, GLASS));
      break;
    }
    case 'lick': {
      const lk = f >= 812 && f < 840 && (f >> 2) % 2;
      kid('frank', 3, { expr: f < 812 ? 'awe' : 'yum', facing: 0, look: 0, L: 'hang', R: 'cheek', hold: { side: 1, item: 'pop', bite: f > 830 } }, P(0.32, PY, 1.0));
      out.push(GL(T, { level: 0.0, frozen: 1 }, GLASS));
      break;
    }
    case 'park': {
      per('frankV', 11, { expr: 'grin', facing: 0, look: q(Math.sin(f * 0.06), 1), L: 'hang', R: f >= 940 && f < 980 ? 'reach' : 'hold', hold: { side: 1, item: 'pop' } }, P(PARK + 0.2, 0, -1.25));
      kid('kidB', 21, { expr: 'grin', facing: 0, look: 0.4, L: 'hang', R: f >= 960 ? 'hold' : 'point', hold: f >= 960 ? { side: 1, item: 'pop', col: '#d8402a' } : undefined }, P(PARK - 0.7, 0, 0.3));
      kid('shopper2', 22, { expr: 'smile', facing: 0, look: -0.3, L: 'hang', R: 'hang' }, P(PARK + 1.0, 0, 0.5));
      break;
    }
    case 'popname': {
      const shout = (t0) => f >= t0 && f < t0 + 20;
      per('frankV', 11, { expr: f < 1080 ? 'laugh' : 'grin', facing: 0, look: 0, L: 'hang', R: f >= 1094 ? 'up' : 'hang', hold: f >= 1094 ? { side: 1, item: 'brush' } : undefined }, P(PARK + 0.2, 0, -1.25));
      kid('kidA', 31, { expr: shout(1043) ? 'laugh' : 'grin', facing: 0.2, look: 0.4, L: 'hang', R: shout(1043) ? 'up' : 'hang' }, P(PARK - 0.75, 0, 0.35));
      kid('kidB', 32, { expr: shout(1056) ? 'laugh' : 'grin', facing: 0, look: 0, L: shout(1056) ? 'up' : 'hang', R: 'hang' }, P(PARK + 0.05, 0, 0.6));
      kid('kidC', 33, { expr: shout(1068) ? 'laugh' : 'smile', facing: -0.2, look: -0.4, L: 'hang', R: shout(1068) ? 'up' : 'hang' }, P(PARK + 0.8, 0, 0.4));
      break;
    }
    case 'patent': per('frankA', 11, { expr: f < 1205 ? 'proud' : 'grin', facing: 0, look: 0, L: 'hip', R: 'hang' }, P(PARK + 0.55, 0, -1.25)); break;
    case 'broke': {
      const [bx] = f < 1312 ? walkTo(f, [PARK + 2.6, 0], [PARK + 1.05, 0], 1252, 1280) : walkTo(f, [PARK + 1.05, 0], [PARK + 3.2, 0], 1312, 1332);
      const handed = f >= 1298;
      per('frankA', 11, { expr: f < 1290 ? 'sad' : 'nervous', facing: 0.2, look: f < 1255 ? 0 : 0.6, L: 'hang', R: f >= 1286 && f < 1300 ? 'reach' : 'hold', hold: handed ? { side: 1, item: 'money' } : f < 1284 ? { side: 1, item: 'wallet' } : { side: 1, item: 'patent' } }, P(PARK, 0, 0.2));
      if (f >= 1252) per('boss', 41, { expr: 'smug', facing: -0.3, look: -0.7, L: 'hip', R: handed ? 'hold' : f >= 1280 ? 'reach' : 'hold', hold: handed ? { side: 1, item: 'patent' } : { side: 1, item: 'money' }, step: stepAt(f, 1252, 1280) || stepAt(f, 1312, 1332) }, P(bx, 0, 0.45));
      break;
    }
    case 'today': {
      kid('shopper1', 51, { expr: f < 1360 ? 'grin' : 'yum', facing: 0.2, look: 0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'pop', col: '#8a3ad8' } }, P(STORE - 0.45, 0, 0.3), { s: 0.8 });
      kid('shopper2', 52, { expr: 'yum', facing: -0.2, look: -0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'pop', col: '#3ab8d8' } }, P(STORE + 0.45, 0, 0.4), { s: 0.8 });
      break;
    }
    case 'final': {
      per('frankOld', 61, { expr: f < 1458 ? 'smile' : 'sad', facing: 0, look: f < 1458 ? 0 : 0.5, L: 'hold', R: 'hold', hold: { side: 1, item: 'pop', drip: q(ramp(f, 1450, 1488), 1) } }, P(0.3, PY, 1.0));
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
    case 'hook': fx1('fr', 92, 112, T.fxFrost, P(0.6, 1.3, 1.5), 0.3); fx1('tw', 126, 160, T.fxTwinkle, P(0.66, 1.62, 1.5), 0.12, { order: 7 }); fx1('tw', 170, 200, T.fxTwinkle, P(0.54, 1.7, 1.5), 0.1, { order: 7 }); break;
    case 'mix': fx1('pw', 358, 392, T.fxPowder, P(-2.33, 1.1, -0.42), 0.22); break;
    case 'rail': fx1('sp', 545, 578, (p, t) => T.fxSpeech(p, 'FRANK!', t), P(-0.55, 1.75, -1.2), 0.45, { order: 7 }); break;
    case 'night': {
      const temp = q(lerp(50, 26, smooth(ramp(f, 600, 664))), 0);
      out.push(FX('th' + temp, (p) => T.fxThermo(p, temp), P(1.0, 1.05, 1.53), 0.24));
      if (f >= 630) { const t = q(((f - 630) / 40) % 1, 2); out.push(FX('cd' + t, (p) => T.fxCold(p, t), P(0.6, 0.9, 1.6), 0.6)); }
      fx1('fr', 636, 685, T.fxFrost, P(0.6, 1.3, 1.5), 0.3);
      break;
    }
    case 'morning': fx1('q', 738, 762, T.fxQuery, P(0.55, 2.2, 1.05), 0.2); break;
    case 'lick': fx1('hh', 845, 880, T.fxHearts, P(0.35, 1.5, 1.1), 0.3, { order: 7 }); fx1('tw', 848, 872, T.fxTwinkle, P(0.45, 1.6, 1.15), 0.1, { order: 7 }); break;
    case 'park': case 'popname': {
      const paint = S.id === 'popname' && f >= 1100 ? q(smooth(ramp(f, 1100, 1132)), 2) : 0, pt = S.id === 'popname' && f >= 1132 ? 1 : paint;
      out.push(FX('sg' + pt, (p) => T.fxStallSign(p, pt), SIGN, 0.8, { order: 4 }));
      if (S.id === 'popname') for (const [t0, x] of [[1043, PARK - 0.75], [1056, PARK + 0.05], [1068, PARK + 0.8]]) fx1('pp', t0, t0 + 22, (p, t) => T.fxSpeech(p, 'POP!', t), P(x + 0.05, 1.05, 0.7), 0.4, { order: 7 });
      break;
    }
    case 'patent': out.push(FX('pt', (p) => T.fxPatent(p), P(PARK, 1.06, -0.72), 0.36, { order: 6 })); fx1('st', 1203, 1232, T.fxStamp, P(PARK, 1.1, -0.68), 0.36, { order: 7 }); break;
    case 'broke': fx1('mo', 1244, 1284, T.fxMoth, P(PARK + 0.15, 1.0, 0.35), 0.3, { order: 7 }); break;
    case 'today': { const k = q(easeOut(ramp(f, 1348, 1428)), 3); out.push(FX('ct' + k, (p) => T.fxCounter(p, k), P(STORE, 1.15, -1.0), 0.75, { order: 6 })); break; }
    case 'final': fx1('mo', 1462, 1500, T.fxMoth, P(0.18, 1.0, 1.15), 0.28, { order: 7 }); break;
  }
  return out;
};
