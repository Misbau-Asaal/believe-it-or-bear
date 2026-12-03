// "Emperor Norton" — shot plan timed to the Kokoro am_michael voice (52.99 s, 30 fps, 1590 frames; end card added after)
// Phrase frames: 5-42 "In 1859," | 58-167 "a broke businessman declared himself Emperor of the United States." | 179-246 "And San Francisco just went along with it." |
// 267-308 "The story goes like this." | 320-412 "Joshua Norton had lost his fortune betting on rice." | 416-507 "So he walked into a newspaper office with a letter," |
// 519-556 "naming himself emperor." | 577-627 "The paper printed it as a joke." | 644-680 "But Norton was serious." | 701-789 "He wore a blue army uniform with gold epaulettes," |
// 799-828 "and a hat with a feather." | 850-886 "He issued decrees." | 899-935 "He abolished Congress," | 944-1002 "and ordered a bridge built across the bay." |
// 1023-1057 "He printed his own money," | 1067-1113 "and some restaurants accepted it." | 1134-1176 "Once, a guard arrested him." | 1190-1225 "The city was outraged," |
// 1234-1281 "and the police chief let him go." | 1294-1310 "After that," | 1316-1365 "officers saluted him in the street." | 1386-1425 "When he died in 1880," |
// 1436-1483 "thousands came to say goodbye." | 1504-1521 "And today," | 1528-1570 "there's a bridge across that bay."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1590;
export const SHOTS = [
  { id: 'hook', a: 0, b: 266, light: 'day' },
  { id: 'rice', a: 267, b: 415, light: 'eve' },
  { id: 'paper', a: 416, b: 576, light: 'office' },
  { id: 'joke', a: 577, b: 700, light: 'office' },
  { id: 'uniform', a: 701, b: 849, light: 'day' },
  { id: 'decree', a: 850, b: 1022, light: 'day' },
  { id: 'money', a: 1023, b: 1133, light: 'day' },
  { id: 'arrest', a: 1134, b: 1293, light: 'day' },
  { id: 'salute', a: 1294, b: 1385, light: 'day' },
  { id: 'funeral', a: 1386, b: 1503, light: 'grey' },
  { id: 'today', a: 1504, b: 1589, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 140, fogFar: 1400, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#8a8a5a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2f78d8', skyHor: '#d4e6f4', gain: '#fff8ec' },
  eve: { ...base, az: 235, el: 16, sky: '#f4d0b0', ground: '#8a7a4a', hemi: 1.15, sun: '#ffc890', sunI: 2.4, fog: '#f0c8a8', skyTop: '#5a6ac0', skyHor: '#f8b890', gain: '#fff0dc', vig: 0.32 },
  office: { ...base, az: 200, el: 60, sky: '#f0e4cc', ground: '#8a6a4a', hemi: 1.45, sun: '#fff0d4', sunI: 1.5, fog: '#f0e4cc', skyTop: '#e8dcc0', skyHor: '#f0e4cc', gain: '#fff4e0', vig: 0.3, shadowExt: 6 },
  grey: { ...base, az: 150, el: 45, sky: '#c8ccd4', ground: '#6a6a60', hemi: 1.2, sun: '#e8ecf0', sunI: 1.6, fog: '#c4c8d0', skyTop: '#8a98ac', skyHor: '#c8ccd4', gain: '#f0f2f6', sat: 0.95, vig: 0.38 },
  sunset: { ...base, az: 250, el: 10, sky: '#f4c8a0', ground: '#8a7a4a', hemi: 1.1, sun: '#ffc08a', sunI: 2.4, fog: '#f0c0a0', skyTop: '#5a5ab8', skyHor: '#f8a880', gain: '#fff0dc', vig: 0.36, fogNear: 300, fogFar: 1800, shadowExt: 120 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const WX = 80, NX = -80, BX = 400;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0.1, 2.1, 1.7), look: P(0, 2.35, -1), fov: 40 }, { f: 40, pos: P(0.1, 2.05, 2.0), look: P(0, 2.3, -1), fov: 40 },
    { f: 120, pos: P(0.6, 2.4, 8.0), look: P(0, 1.9, -6), fov: 50 }, { f: 266, pos: P(0.7, 2.2, 7.2), look: P(0, 1.8, -6), fov: 49 }],
  rice: [{ f: 267, pos: P(WX + 0.9, 1.8, 3.4), look: P(WX + 0.4, 1.45, -1.4), fov: 48 }, { f: 330, pos: P(WX + 0.6, 1.7, 3.0), look: P(WX + 0.1, 1.45, -1.6), fov: 48 }, { f: 415, pos: P(WX + 0.8, 1.7, 2.5), look: P(WX + 0.5, 1.55, -1.4), fov: 44 }],
  paper: [{ f: 416, pos: P(NX + 1.7, 1.7, 3.2), look: P(NX + 1.2, 1.45, -1.5), fov: 48 }, { f: 505, pos: P(NX + 1.6, 1.65, 2.6), look: P(NX + 1.3, 1.45, -1.4), fov: 46 },
    { f: 520, pos: P(NX + 1.45, 1.35, 0.95), look: P(NX + 1.4, 1.28, -0.5), fov: 40, ease: 'easeOut' }, { f: 576, pos: P(NX + 1.45, 1.35, 0.85), look: P(NX + 1.4, 1.28, -0.5), fov: 39 }],
  joke: [{ f: 577, pos: P(NX + 0.9, 1.7, 1.4), look: P(NX + 0.8, 1.6, -2.3), fov: 44 }, { f: 636, pos: P(NX + 0.9, 1.7, 1.2), look: P(NX + 0.8, 1.6, -2.3), fov: 43 },
    { f: 648, pos: P(NX + 2.3, 1.78, 1.2), look: P(NX + 2.1, 1.78, -0.8), fov: 38, ease: 'easeOut' }, { f: 700, pos: P(NX + 2.3, 1.78, 1.05), look: P(NX + 2.1, 1.78, -0.8), fov: 37 }],
  uniform: [{ f: 701, pos: P(1.0, 0.7, 1.6), look: P(1.0, 0.6, -1), fov: 40 }, { f: 790, pos: P(1.0, 1.95, 2.0), look: P(1.0, 2.15, -1), fov: 42 }, { f: 849, pos: P(1.05, 2.0, 2.0), look: P(1.1, 2.2, -1), fov: 42 }],
  decree: [{ f: 850, pos: P(3.2, 1.75, -6.8), look: P(5.3, 2.3, -12), fov: 46 }, { f: 890, pos: P(3.3, 1.75, -7.0), look: P(5.3, 2.3, -12), fov: 46 },
    { f: 898, pos: P(3.75, 1.7, -7.9), look: P(4.0, 1.62, -9.4), fov: 40, ease: 'easeOut' }, { f: 990, pos: P(3.75, 1.7, -8.0), look: P(4.0, 1.62, -9.4), fov: 39 },
    { f: 1004, pos: P(0.5, 4, -24), look: P(0, 2, -130), fov: 50, ease: 'easeOut' }, { f: 1022, pos: P(0.5, 4.2, -26), look: P(0, 2, -130), fov: 50 }],
  money: [{ f: 1023, pos: P(-3.3, 1.75, -10.6), look: P(-5.2, 1.45, -14), fov: 46 }, { f: 1133, pos: P(-3.7, 1.7, -11.4), look: P(-5.2, 1.45, -14), fov: 44 }],
  arrest: [{ f: 1134, pos: P(0.4, 1.8, -1.0), look: P(0.3, 1.5, -6.4), fov: 48 }, { f: 1293, pos: P(0.5, 1.75, -1.8), look: P(0.4, 1.5, -6.2), fov: 46 }],
  salute: [{ f: 1294, pos: P(0.2, 1.7, -4.6), look: P(0.3, 1.5, -12.5), fov: 48 }, { f: 1385, pos: P(0.3, 1.7, -6.0), look: P(0.4, 1.55, -13), fov: 46 }],
  funeral: [{ f: 1386, pos: P(0, 1.55, -6.6), look: P(0, 1.35, -10), fov: 42 }, { f: 1503, pos: P(0, 6, 2), look: P(0, 1, -12), fov: 50 }],
  today: [{ f: 1504, pos: P(BX - 140, 5, 50), look: P(BX - 20, 30, -60), fov: 52 }, { f: 1589, pos: P(BX - 70, 8, 16), look: P(BX, 38, -60), fov: 52, roll: 2 }],
};
const KICKS = [{ f: 704, a: 0.01 }, { f: 900, a: 0.012 }, { f: 1136, a: 0.012 }, { f: 1530, a: 0.004 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[267, 0.5], [416, 0.3], [701, 0.5], [850, 0.3], [1023, 0.3], [1134, 0.3], [1294, 0.3], [1386, 0.4], [1504, 0.6]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  if (S.id === 'today') c.shadowAt = P(BX - 60, 0, -40);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0, 2.2, -1), rice: P(WX + 0.6, 1.7, -1.2), paper: P(NX + 1.4, 1.3, -0.5), joke: P(NX + 1.2, 1.7, -1.5), uniform: P(1, 1.5, -1), decree: P(4.0, 1.6, -9.4),
  money: P(-5.2, 1.5, -13.8), arrest: P(0.3, 1.6, -6.2), salute: P(0.4, 1.6, -11), funeral: P(0, 1.3, -10), today: P(BX, 30, -60) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { hook: f < 90 ? 10 : 4, decree: f > 995 ? 0 : 10, arrest: 6, salute: 6, funeral: f < 1440 ? 9 : 2, today: 0 }[S.id] ?? 10;
  return { focus: dist(C.pos, S.id === 'joke' && f < 640 ? P(NX + 0.8, 1.7, -2.3) : FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => ({ helmet: null });

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const walkTo = (f, a, b, t0, t1) => { const t = smooth(ramp(f, t0, t1)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const stepAt = (f, t0, t1) => (f > t0 && f < t1 ? q((f * 0.12) % 1, 2) : 0);
const cheer = (f, seed) => (Math.floor(f / 7 + seed) % 2 ? 'up' : 'wave');

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      per('norton', 5, { expr: f < 120 ? 'proud' : 'grin', facing: 0, look: q(Math.sin(f * 0.04) * 0.6, 1), L: f < 60 || (f >> 4) % 2 ? 'up' : 'point', R: 'hold', hold: { side: 1, item: 'cane' } }, P(0, 0.5, -1), { blob: false, ground: 0.5 });
      const go = f >= 179;
      per('man1', 21, { expr: go ? 'grin' : 'shock', facing: 0.5, look: 0.6, L: 'hang', R: go ? 'lift' : 'hang', tip: go ? 0.8 : 0 }, P(-1.6, 0, 0.4));
      per('lady1', 22, { expr: go ? 'smile' : 'awe', facing: 0.4, look: 0.6, L: 'hang', R: go ? 'wave' : 'cheek', wv: f * 0.4 }, P(-2.6, 0, -0.6));
      per('man2', 23, { expr: go ? 'laugh' : 'smile', facing: -0.5, look: -0.6, L: go ? cheer(f, 1) : 'hip', R: 'hang' }, P(1.6, 0, 0.2));
      per('man3', 24, { expr: go ? 'grin' : 'shock', facing: -0.4, look: -0.6, L: 'hang', R: go ? 'salute' : 'hang' }, P(2.7, 0, -0.9));
      per('lady2', 25, { expr: 'smile', facing: -0.3, look: -0.5, L: go ? cheer(f, 2) : 'hang', R: 'hang' }, P(-1.2, 0, -3.2));
      per('waiter', 26, { expr: 'grin', facing: 0.3, look: 0.5, L: 'hang', R: go ? 'salute' : 'hang' }, P(1.3, 0, -3.6));
      break;
    }
    case 'rice': {
      const fall = f >= 345;
      per('nortonSuit', 6, { expr: f < 345 ? 'grin' : f < 380 ? 'shock' : 'sad', facing: -0.4, look: -0.6, L: f < 345 ? 'hip' : f < 380 ? 'temple' : 'hang', R: f < 345 ? 'thumb' : f < 380 ? 'temple' : 'hang', tilt: fall && f >= 380 ? -4 : 0 }, P(WX + 0.9, 0.11, -1.2), { ground: 0.11 });
      break;
    }
    case 'paper': {
      const [x, z] = walkTo(f, [3.6, 0.6], [2.1, -0.8], 420, 470);
      per('nortonSuit', 6, { expr: 'proud', facing: -0.5, look: -0.6, L: 'hang', R: f >= 470 ? 'point' : 'hold', hold: { side: 1, item: 'letter' }, step: stepAt(f, 420, 470) }, P(NX + x, 0, z));
      per('editor', 31, { expr: f < 500 ? 'neutral' : 'squint', facing: 0.4, look: 0.6, L: 'hang', R: 'hang' }, P(NX + 0.8, 0, -2.3));
      break;
    }
    case 'joke': {
      const laugh = f < 640;
      per('editor', 31, { expr: laugh ? 'laugh' : 'smile', facing: 0.3, look: 0.4, L: laugh ? 'belly' : 'hang', R: 'hold', hold: { side: 1, item: 'letter' }, tilt: laugh ? q(Math.sin(f * 0.6) * 6, 0) : 0, bob: laugh ? q(Math.abs(Math.sin(f * 0.6)) * 0.02, 3) : 0 }, P(NX + 0.8, 0, -2.3));
      per('nortonSuit', 6, { expr: f < 644 ? 'neutral' : 'stern', facing: f < 644 ? -0.5 : 0, look: f < 644 ? -0.6 : 0, L: 'hang', R: 'hip' }, P(NX + 2.1, 0, -0.8));
      break;
    }
    case 'uniform': {
      const dressed = f >= 706;
      per(dressed ? 'norton' : 'nortonSuit', 5, { expr: dressed ? 'proud' : 'neutral', facing: 0, look: 0, L: dressed && f >= 760 ? 'hip' : 'hang', R: 'hold', hold: dressed ? { side: 1, item: 'cane' } : undefined, headTilt: f >= 800 && f < 830 ? q(Math.sin(f * 0.5) * 6, 0) : 0 }, P(1.0, 0, -1));
      break;
    }
    case 'decree': {
      per('norton', 5, { expr: 'proud', facing: -0.3, look: -0.5, L: f < 900 ? 'up' : 'hang', R: 'hold', hold: { side: 1, item: 'decree' } }, P(5.3, 0.9, -12), { blob: false, ground: 0.9 });
      per('man1', 21, { expr: 'awe', facing: 0.5, look: 0.7, L: 'hang', R: 'hang' }, P(3.4, 0, -13.4));
      per('lady2', 25, { expr: 'smile', facing: 0.5, look: 0.7, L: 'hang', R: 'cheek' }, P(2.6, 0, -11.8));
      per('man3', 24, { expr: 'grin', facing: 0.4, look: 0.7, L: 'hang', R: 'hang' }, P(2.2, 0, -14.4));
      break;
    }
    case 'money': {
      const paid = f >= 1064;
      per('norton', 5, { expr: 'proud', facing: -0.4, look: -0.6, L: 'hang', R: f < 1064 ? 'point' : 'hang', hold: f < 1064 ? { side: 1, item: 'note' } : undefined }, P(-4.6, 0, -13.1));
      per('waiter', 26, { expr: f < 1067 ? 'squint' : 'grin', facing: 0.4, look: 0.6, L: 'hang', R: paid ? 'hold' : 'hang', hold: paid ? { side: 1, item: 'note' } : undefined, hold2: { side: -1, item: 'plate' }, tilt: f >= 1070 && f < 1095 ? 10 : 0 }, P(-5.95, 0, -14.6));
      break;
    }
    case 'arrest': {
      const grab = f < 1236, free = f >= 1250;
      const [cx, cz] = walkTo(f, [4.2, -4.2], [1.4, -5.3], 1230, 1250);
      per('norton', 5, { expr: grab ? 'shock' : free ? 'proud' : 'neutral', facing: 0.3, look: 0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'cane' } }, P(-0.2, 0, -6.4));
      const [gx] = walkTo(f, [0.55, 0], [-2.8, 0], 1258, 1290);
      per('guard', 41, { expr: grab ? 'stern' : 'nervous', facing: grab ? -0.5 : 0.4, look: grab ? -0.6 : 0.6, L: grab ? 'reach' : 'hang', R: 'hang', step: stepAt(f, 1258, 1290) }, P(gx, 0, -6.0));
      if (f >= 1228) per('chief', 42, { expr: f < 1262 ? 'stern' : 'smile', facing: -0.5, look: -0.6, L: f >= 1250 && f < 1262 ? 'point' : 'hang', R: f >= 1268 ? 'salute' : 'hang', step: stepAt(f, 1230, 1250) }, P(cx, 0, cz));
      const angry = f >= 1190 && f < 1262;
      per('man1', 21, { expr: angry ? 'angry' : 'neutral', facing: 0.4, look: 0.5, L: angry ? 'up' : 'hang', R: 'hang' }, P(-1.8, 0, -7.6));
      per('lady1', 22, { expr: angry ? 'angry' : 'awe', facing: 0.4, look: 0.5, L: 'hang', R: angry ? 'point' : 'cheek' }, P(-2.6, 0, -5.6));
      per('man2', 23, { expr: angry ? 'angry' : 'shock', facing: -0.4, look: -0.5, L: angry ? 'point' : 'hang', R: 'hang' }, P(2.2, 0, -7.4));
      per('man3', 24, { expr: angry ? 'angry' : 'shock', facing: -0.4, look: -0.5, L: 'hang', R: angry ? 'up' : 'hang' }, P(2.9, 0, -6.0));
      break;
    }
    case 'salute': {
      const [x, z] = walkTo(f, [-0.4, -8], [0.5, -15], 1296, 1380);
      per('norton', 5, { expr: 'proud', facing: 0.2, look: q(Math.sin(f * 0.05) * 0.6, 1), L: f >= 1330 && f < 1350 ? 'lift' : 'hang', R: 'hold', hold: { side: 1, item: 'cane' }, tip: f >= 1330 && f < 1350 ? 0.5 : 0, step: stepAt(f, 1296, 1380) }, P(x, 0, z));
      const sal = f >= 1316;
      per('cop1', 43, { expr: sal ? 'smile' : 'neutral', facing: 0.5, look: 0.6, L: 'hang', R: sal ? 'salute' : 'hold', hold: sal ? undefined : { side: 1, item: 'club' } }, P(-1.9, 0, -12.2));
      per('cop2', 44, { expr: sal ? 'grin' : 'neutral', facing: -0.5, look: -0.6, L: 'hang', R: f >= 1322 ? 'salute' : 'hang' }, P(2.1, 0, -13.4));
      per('chief', 42, { expr: 'smile', facing: 0.4, look: 0.6, L: 'hang', R: f >= 1328 ? 'salute' : 'hang' }, P(-2.4, 0, -16.5));
      break;
    }
    case 'funeral': {
      const L = ['man1', 'lady1', 'man2', 'lady2', 'man3', 'waiter', 'cop1', 'editor', 'man1', 'lady2', 'man2', 'lady1', 'cop2', 'chief'];
      L.forEach((who, i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), x = side * (1.6 + (row % 2) * 0.7), z = -8.5 - row * 1.4;
        const hatMan = ['man1', 'man2', 'man3', 'cop1', 'cop2', 'chief'].includes(who);
        per(who, 60 + i, { expr: 'sad', facing: -side * 0.4, look: -side * 0.5, L: hatMan ? 'lift' : 'cross', R: hatMan ? 'hang' : 'cross', tip: hatMan ? 0.8 : 0, hold: !hatMan && i % 3 === 0 ? { side: 1, item: 'flowers' } : undefined, blink: f % 90 < 50 ? 1 : 0 }, P(x, 0, z)); });
      for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, z = -18 - Math.floor(i / 2) * 1.5; per(['man1', 'lady1', 'man2', 'lady2', 'man3'][i % 5], 80 + i, { expr: 'sad', facing: -side * 0.3, look: 0, L: 'cross', R: 'cross' }, P(side * (1.8 + (i % 4) * 0.5), 0, z)); }
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  const loop = (key, t0, t1, per, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(((f - t0) / per) % 1, 2); out.push(FX(key + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('tw', 130, 160, T.fxTwinkle, P(0.1, 2.9, -0.9), 0.16, { order: 7 }); break;
    case 'rice': { const t = q(ramp(f, 330, 400), 2); out.push(FX('rc' + t, (p) => T.fxRiceChart(p, t), P(WX - 0.55, 0.3, -2.3), 0.7, { order: 4, shadow: true })); loop('sw', 382, 415, 24, T.fxSweat, P(WX + 0.9, 1.85, -1.1), 0.3, { order: 7 }); break; }
    case 'paper': if (f >= 519) { const k = q(easeOut(ramp(f, 519, 534)), 2); out.push(FX('pr' + k, (p) => T.fxProclaim(p, k), P(NX + 1.4, 0.78, -0.5), 0.5, { order: 7 })); } break;
    case 'joke': fx1('fp', 590, 646, T.fxFront, P(NX + 0.4, 0.95, -1.3), 0.42, { order: 7 }); break;
    case 'uniform':
      fx1('pf', 702, 724, T.fxDustPuff, P(1.0, 0.3, -0.9), 1.1, { order: 7 });
      fx1('tw', 708, 730, T.fxTwinkle, P(1.25, 1.6, -0.9), 0.16, { order: 8 });
      fx1('tw', 800, 826, T.fxTwinkle, P(1.4, 2.95, -0.95), 0.14, { order: 8 });
      break;
    case 'decree': if (f >= 895 && f < 1000) { const which = f < 944 ? 'congress' : 'bridge', k = which === 'congress' ? (f >= 902 ? q(Math.min(1, (f - 902) / 30), 2) : 0) : (f >= 978 ? q(Math.min(1, (f - 978) / 22), 2) : 0);
      out.push(FX('dc' + which + k, (p) => T.fxDecree(p, which, k), P(4.0, 1.0, -9.4), 0.45, { order: 7 })); } break;
    case 'money': fx1('sc', 1028, 1062, T.fxScrip, P(-5.55, 1.15, -13.0), 0.4, { order: 7 }); fx1('tw', 1072, 1100, T.fxTwinkle, P(-5.6, 1.4, -14.3), 0.12, { order: 8 }); break;
    case 'arrest': loop('an', 1190, 1262, 36, T.fxAngry, P(0.2, 1.6, -6.8), 0.7, { order: 7 }); fx1('pf', 1136, 1150, T.fxDustPuff, P(0.2, 0, -6.1), 0.6, { order: 6 }); break;
    case 'salute': fx1('tw', 1318, 1340, T.fxTwinkle, P(-1.65, 2.0, -12.1), 0.12, { order: 8 }); break;
    case 'funeral': out.push(FX('po', (p) => T.fxPortrait(p), P(0, 0.2, -10), 0.6, { order: 4, shadow: true })); break;
    case 'today': fx1('tw', 1530, 1572, T.fxTwinkle, P(BX - 65, 72, -57), 6, { order: 8 }); break;
  }
  return out;
};
