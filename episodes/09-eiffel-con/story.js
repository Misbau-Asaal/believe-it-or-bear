// "The Man Who Sold the Eiffel Tower" — shot plan timed to the Kokoro am_michael voice (48.31 s, 30 fps, 1449 frames; end card added after)
// Phrase frames: 5-74 "A con man sold the Eiffel Tower for scrap." | 87-135 "And the buyer never told a soul." | 156-198 "The story goes like this." |
// 210-253 "Paris, 1925." | 266-299 "The tower was rusting," | 307-343 "and costly to repaint." | 364-459 "A con man named Victor Lustig read about it in the paper," |
// 472-498 "and had an idea." | 520-562 "He forged government letters," | 574-661 "and invited scrap metal dealers to a fancy hotel." |
// 684-727 "The city can't afford the tower," | 734-750 "he told them." | 764-803 "It's being sold for scrap." | 818-840 "Top secret." | 861-878 "One dealer," |
// 886-947 "André Poisson, wanted it badly." | 959-989 "He paid for the tower," | 995-1044 "and slipped Lustig a bribe too." | 1067-1101 "Then Lustig vanished," |
// 1109-1155 "with a suitcase full of cash." | 1175-1261 "Poisson was too embarrassed to go to the police." | 1281-1310 "So that same year," |
// 1320-1368 "Lustig came back to Paris," | 1378-1429 "and tried to sell it all over again."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1449;
export const SHOTS = [
  { id: 'hook', a: 0, b: 155, light: 'dusk' },
  { id: 'paris', a: 156, b: 262, light: 'day' },
  { id: 'rust', a: 263, b: 363, light: 'day' },
  { id: 'paper', a: 364, b: 519, light: 'morning' },
  { id: 'letters', a: 520, b: 573, light: 'eve' },
  { id: 'hotel', a: 574, b: 683, light: 'day' },
  { id: 'salon', a: 684, b: 860, light: 'salon' },
  { id: 'poisson', a: 861, b: 958, light: 'salon' },
  { id: 'pay', a: 959, b: 1066, light: 'salon' },
  { id: 'vanish', a: 1067, b: 1174, light: 'day' },
  { id: 'police', a: 1175, b: 1280, light: 'grey' },
  { id: 'final', a: 1281, b: 1448, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 120, fogFar: 1300, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 8 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#7a9a4a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2f78d8', skyHor: '#d4e6f4', gain: '#fff8ec', shadowExt: 12 },
  dusk: { ...base, az: 250, el: 16, sky: '#f4c8a8', ground: '#8a7a4a', hemi: 1.15, sun: '#ffc890', sunI: 2.4, fog: '#f0c8a8', skyTop: '#5a6ac0', skyHor: '#f8b890', gain: '#fff0dc', vig: 0.32, fogNear: 200, fogFar: 1500 },
  morning: { ...base, az: 100, el: 22, sky: '#f4e4d0', ground: '#8a9a6a', hemi: 1.2, sun: '#ffe0b8', sunI: 2.3, fog: '#f0e0d0', skyTop: '#6a98d8', skyHor: '#f8dcc4', gain: '#fff2e4' },
  eve: { ...base, az: 230, el: 20, sky: '#f4d8b8', ground: '#8a7a4a', hemi: 1.15, sun: '#ffd0a0', sunI: 2.3, fog: '#f0d4bc', skyTop: '#5a7ac8', skyHor: '#f4c8a0', gain: '#fff0dc', vig: 0.34 },
  salon: { ...base, az: 160, el: 65, sky: '#f4e8d0', ground: '#a87a4a', hemi: 1.45, sun: '#fff0d4', sunI: 1.5, fog: '#f0e4cc', skyTop: '#e8dcc0', skyHor: '#f4e8d0', gain: '#fff4e0', sat: 1.15, vig: 0.3, shadowExt: 6 },
  grey: { ...base, az: 150, el: 45, sky: '#c8ccd4', ground: '#6a6a60', hemi: 1.2, sun: '#e8ecf0', sunI: 1.6, fog: '#c4c8d0', skyTop: '#8a98ac', skyHor: '#c8ccd4', gain: '#f0f2f6', sat: 0.95, vig: 0.36 },
  sunset: { ...base, az: 240, el: 12, sky: '#f4c8a0', ground: '#8a7a4a', hemi: 1.1, sun: '#ffc08a', sunI: 2.4, fog: '#f0c0a0', skyTop: '#5a5ab8', skyHor: '#f8a880', gain: '#fff0dc', vig: 0.4, fogNear: 200, fogFar: 1500 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const GX = 200, CX = -40, HX = 80, SX = 120, PX = -80;
const TAG = P(7, 11.4, -126), PLANK = 2.45, TABLE = 1.07;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0.05, 1.62, 2.3), look: P(0, 1.55, 0), fov: 40 }, { f: 30, pos: P(0.05, 1.58, 2.6), look: P(0, 1.65, 0), fov: 40 },
    { f: 78, pos: P(0, 1.2, 6.8), look: P(0, 9.5, -60), fov: 54 }, { f: 92, pos: P(0, 1.22, 6.6), look: P(0, 9.4, -60), fov: 54 },
    { f: 112, pos: P(0.45, 1.66, 2.3), look: P(0.3, 1.75, 0), fov: 40 }, { f: 155, pos: P(0.42, 1.68, 2.1), look: P(0.3, 1.76, 0), fov: 39 }],
  paris: [{ f: 156, pos: P(0, 2.5, 22), look: P(0, 22, -140), fov: 52 }, { f: 262, pos: P(0, 9, -4), look: P(0, 30, -140), fov: 50 }],
  rust: [{ f: 263, pos: P(GX + 0.6, 3.4, -14.2), look: P(GX - 0.1, 3.6, -20), fov: 44 }, { f: 363, pos: P(GX + 0.2, 3.45, -16.2), look: P(GX - 0.3, 3.5, -20), fov: 42 }],
  paper: [{ f: 364, pos: P(CX + 0.35, 1.6, 3.0), look: P(CX + 0.15, 1.45, -0.3), fov: 42 }, { f: 470, pos: P(CX + 0.25, 1.65, 2.3), look: P(CX + 0.05, 1.6, -0.3), fov: 40 },
    { f: 519, pos: P(CX + 0.2, 1.7, 2.0), look: P(CX + 0.0, 1.75, -0.3), fov: 39 }],
  letters: [{ f: 520, pos: P(CX + 0.45, 1.55, 1.25), look: P(CX + 0.55, 1.35, -0.4), fov: 38 }, { f: 573, pos: P(CX + 0.5, 1.5, 1.0), look: P(CX + 0.58, 1.38, -0.4), fov: 36 }],
  hotel: [{ f: 574, pos: P(HX + 2.5, 1.7, 9), look: P(HX + 0.5, 2.0, -6), fov: 50 }, { f: 630, pos: P(HX + 1.0, 2.2, 9.2), look: P(HX, 2.9, -8), fov: 50 },
    { f: 683, pos: P(HX + 0.3, 2.6, 9.5), look: P(HX, 3.4, -8), fov: 50 }],
  salon: [{ f: 684, pos: P(SX, 2.1, 5.2), look: P(SX, 1.3, -3), fov: 50 }, { f: 755, pos: P(SX + 0.25, 1.75, -0.6), look: P(SX + 0.45, 1.4, -4.1), fov: 42 },
    { f: 812, pos: P(SX + 0.3, 1.7, -0.9), look: P(SX + 0.5, 1.4, -4.1), fov: 41 }, { f: 826, pos: P(SX - 0.05, 1.78, -2.0), look: P(SX - 0.05, 1.78, -3.9), fov: 38, ease: 'easeOut' },
    { f: 860, pos: P(SX - 0.05, 1.8, -2.2), look: P(SX - 0.05, 1.8, -3.9), fov: 37 }],
  poisson: [{ f: 861, pos: P(SX - 0.2, 1.75, 0.6), look: P(SX - 1.2, 1.55, -2.4), fov: 44 }, { f: 890, pos: P(SX - 0.7, 1.75, -0.6), look: P(SX - 1.45, 1.75, -2.4), fov: 38 },
    { f: 958, pos: P(SX - 0.8, 1.76, -0.9), look: P(SX - 1.45, 1.78, -2.4), fov: 37 }],
  pay: [{ f: 959, pos: P(SX - 0.3, 1.62, -1.3), look: P(SX - 0.3, 1.5, -3.8), fov: 42 }, { f: 994, pos: P(SX - 0.3, 1.6, -1.5), look: P(SX - 0.3, 1.45, -3.8), fov: 41 },
    { f: 1010, pos: P(SX - 0.25, 1.45, -1.5), look: P(SX - 0.25, 1.3, -3.8), fov: 42 }, { f: 1066, pos: P(SX - 0.22, 1.5, -1.65), look: P(SX - 0.25, 1.45, -3.8), fov: 41 }],
  vanish: [{ f: 1067, pos: P(HX - 1.2, 1.7, 5), look: P(HX, 1.6, -6), fov: 48 }, { f: 1110, pos: P(HX + 2.0, 1.75, 5.5), look: P(HX + 5, 1.5, -3), fov: 48 }, { f: 1174, pos: P(HX + 2.4, 1.8, 5.0), look: P(HX + 5.5, 1.6, -3), fov: 46 }],
  police: [{ f: 1175, pos: P(PX + 2.0, 1.7, 4.2), look: P(PX + 0.2, 1.7, -4.5), fov: 46 }, { f: 1215, pos: P(PX + 1.6, 1.7, 2.6), look: P(PX + 0.4, 1.75, -4.4), fov: 44 },
    { f: 1232, pos: P(PX + 1.1, 1.75, -2.0), look: P(PX + 0.6, 1.8, -4.4), fov: 38, ease: 'easeOut' }, { f: 1280, pos: P(PX + 1.2, 1.75, -1.8), look: P(PX + 0.9, 1.78, -4.2), fov: 38 }],
  final: [{ f: 1281, pos: P(0, 1.25, 8.5), look: P(0, 11, -80), fov: 54 }, { f: 1345, pos: P(0.1, 1.6, 3.4), look: P(0.2, 2.7, -20), fov: 44 },
    { f: 1400, pos: P(0.05, 1.62, 3.1), look: P(0.15, 2.7, -20), fov: 43 }, { f: 1448, pos: P(-0.2, 1.75, 1.6), look: P(-0.4, 1.85, -1), fov: 38, roll: 3 }],
};
const KICKS = [{ f: 545, a: 0.012 }, { f: 766, a: 0.01 }, { f: 818, a: 0.008 }, { f: 1380, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[156, 0.6], [364, 0.35], [574, 0.4], [684, 0.3], [1067, 0.4], [1175, 0.3], [1281, 0.55]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  if (S.id === 'hook' || S.id === 'final' || S.id === 'paris') c.shadowAt = S.id === 'paris' ? P(0, 0, -20) : P(0, 0, 0);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0.1, 1.7, 0), paris: P(0, 20, -140), rust: P(GX - 0.5, 3.5, -19.3), paper: P(CX, 1.7, 0), letters: P(CX + 0.6, 1.35, -0.35), hotel: P(HX, 1.6, -3),
  salon: P(SX, 1.7, -3.9), poisson: P(SX - 1.45, 1.75, -2.4), pay: P(SX - 0.3, 1.5, -3.8), vanish: P(HX + 3, 1.6, -4), police: P(PX + 0.6, 1.8, -4.3), final: P(-0.42, 1.75, 0) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { hook: f > 60 && f < 100 ? 0 : 9, paris: 0, hotel: 4, vanish: 4, final: f < 1330 ? 0 : 9 }[S.id] ?? 10;
  return { focus: dist(C.pos, FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => ({ helmet: null });

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const walkTo = (f, a, b, t0, t1) => { const t = smooth(ramp(f, t0, t1)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const stepAt = (f, t0, t1) => (f > t0 && f < t1 ? q((f * 0.12) % 1, 2) : 0);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      const shake = f < 70 ? q(Math.sin(f * 0.5) * 0.4, 1) : 0, part = f >= 96;
      per('lustig', 5, { expr: f < 40 ? 'smile' : 'smug', facing: 0.3, look: 0.6, L: 'hang', R: part ? 'hip' : 'point', bob: shake * 0.01 }, P(-0.32, 0, 0));
      per('poisson', 7, { expr: f < 96 ? 'grin' : f < 118 ? 'nervous' : 'hush', facing: f < 96 ? -0.3 : 0, look: f < 96 ? -0.6 : f < 118 ? q(Math.sin(f * 0.25), 1) : 0, L: part ? 'hang' : 'point', R: f >= 118 ? 'cheek' : 'hang', blush: f >= 100 ? 0.6 : 0 }, P(0.3, 0, 0));
      break;
    }
    case 'paris': {
      per('dealer2', 23, { expr: 'smile', facing: 0, look: 0.3, L: 'hang', R: 'hang', step: stepAt(f, 156, 262) }, P(-2.2 + (f - 156) * 0.012, 0, -18));
      per('dealer3', 24, { expr: 'smile', facing: 0, look: -0.3, L: 'hang', R: 'hang', step: stepAt(f, 156, 262) }, P(2.4 - (f - 156) * 0.01, 0, -26));
      break;
    }
    case 'rust': {
      const shock = f >= 306, brush = !shock && (f >> 3) % 2;
      per('painter', 31, { expr: shock ? 'shock' : 'smile', facing: 0.2, look: shock ? 0.6 : -0.3, L: shock ? 'up' : 'hang', R: brush ? 'reach' : 'up', hold: { side: 1, item: 'brush' } }, P(GX - 0.6, PLANK, -19.25), { blob: false, ground: PLANK });
      break;
    }
    case 'paper': {
      const idea = f >= 474;
      per('lustig', 5, { expr: idea ? 'smug' : 'neutral', facing: 0, look: idea ? 0.3 : 0, L: idea ? 'hang' : 'hold', R: idea ? 'hip' : 'hold', tip: 0 }, P(CX - 0.05, 0, -0.15));
      break;
    }
    case 'letters': {
      const slam = f >= 540 && f < 548;
      per('lustig', 5, { expr: f < 548 ? 'squint' : 'smug', facing: 0.3, look: 0.3, L: 'hang', R: f < 540 ? 'lift' : slam ? 'hold' : 'hold', hold: { side: 1, item: 'stamp' } }, P(CX + 0.25, 0, -0.95));
      break;
    }
    case 'hotel': {
      const D = [['dealer1', 41, -3.6, 3.5, -1.3, -5.6, 574, 660], ['dealer3', 43, -4.2, 1.5, -0.4, -6.2, 590, 676], ['poisson', 7, 3.6, 3.0, 0.5, -5.8, 584, 668], ['dealer2', 42, 4.4, 1.0, 1.4, -6.0, 600, 683]];
      for (const [who, seed, x0, z0, x1, z1, t0, t1] of D) { const [x, z] = walkTo(f, [x0, z0], [x1, z1], t0, t1);
        per(who, seed, { expr: who === 'poisson' ? 'grin' : 'smile', facing: x1 > x0 ? 0.5 : -0.5, look: f > 640 ? 0 : x1 > x0 ? 0.6 : -0.6, L: 'hang', R: 'hold', hold: { side: 1, item: 'letters' }, step: stepAt(f, t0, t1) }, P(HX + x, 0, z)); }
      break;
    }
    case 'salon': case 'poisson': case 'pay': {
      const awe = f >= 768, pay = S.id === 'pay';
      if (!pay) per('lustig', 5, { expr: f < 818 ? 'grin' : 'hush', facing: f < 818 ? 0.3 : 0, look: f < 818 ? 0.6 : 0, L: 'hang', R: f >= 818 ? 'cheek' : f >= 700 ? 'point' : 'hip' }, P(SX - 0.05, 0, -3.9));
      else { const got = f >= 986, env = f >= 1030;
        per('lustig', 5, { expr: f < 1020 ? 'grin' : 'smug', facing: -0.3, look: -0.6, L: got ? 'hold' : 'point', R: env ? 'hold' : 'hang', hold2: got ? { side: -1, item: 'cash' } : undefined, hold: env ? { side: 1, item: 'envelope' } : undefined }, P(SX + 0.1, 0, -3.95)); }
      const pPos = pay ? P(SX - 0.62, 0, -3.75) : P(SX - 1.45, 0, -2.4);
      const pO = pay ? { expr: f < 995 ? 'grin' : 'nervous', facing: 0.3, look: f > 1000 && f < 1020 ? -0.6 : 0.6, L: 'hang', R: f < 986 ? 'point' : f >= 998 && f < 1030 ? 'point' : 'hang', hold: f < 986 ? { side: 1, item: 'cash' } : f >= 998 && f < 1030 ? { side: 1, item: 'envelope' } : undefined }
        : { expr: S.id === 'poisson' ? (f < 886 ? 'awe' : 'grin') : awe ? 'awe' : 'smile', facing: 0.3, look: 0.5, L: S.id === 'poisson' && f >= 886 ? 'belly' : 'hang', R: S.id === 'poisson' && f >= 886 ? 'belly' : 'hang' };
      per('poisson', 7, pO, pPos);
      if (!pay) {
        per('dealer1', 41, { expr: awe ? 'shock' : 'stern', facing: 0.3, look: 0.5, L: 'hang', R: 'hang' }, P(SX - 1.45, 0, -1.1));
        per('dealer2', 42, { expr: awe ? 'shock' : 'smile', facing: -0.3, look: -0.5, L: 'hang', R: 'hip' }, P(SX + 1.45, 0, -1.9));
        per('dealer3', 43, { expr: awe ? 'awe' : 'neutral', facing: -0.3, look: -0.5, L: 'hang', R: 'hang' }, P(SX + 1.45, 0, -0.6));
      }
      break;
    }
    case 'vanish': {
      const [x, z] = walkTo(f, [0, -6.4], [8.5, -2.6], 1069, 1110), tip = f >= 1074 && f < 1090 ? 1 : 0;
      if (f < 1110) per('lustig', 5, { expr: 'grin', facing: 0.7, look: 0.8, L: 'up', R: 'hold', hold: { side: 1, item: 'suitcase', t: q((f % 20) / 20, 2) }, tip, step: stepAt(f, 1069, 1110), tilt: 6 }, P(HX + x, 0, z));
      break;
    }
    case 'police': {
      const [x, z] = f < 1240 ? walkTo(f, [3.2, 1.6], [0.6, -4.3], 1176, 1212) : walkTo(f, [0.6, -4.3], [3.8, -0.5], 1248, 1280);
      const away = f >= 1240;
      per('poisson', 7, { expr: f < 1214 ? 'neutral' : f < 1240 ? 'nervous' : 'sad', facing: away ? 0.6 : -0.4, look: f < 1214 ? -0.5 : f < 1240 ? q(Math.sin(f * 0.3) * 0.8, 1) : 0.6, L: 'hang', R: f >= 1222 && f < 1246 ? 'cheek' : 'hang', blush: q(ramp(f, 1214, 1230), 1), step: stepAt(f, 1176, 1212) || stepAt(f, 1248, 1280) }, P(PX + x, 0, z));
      per('gendarme', 51, { expr: 'stern', facing: 0.3, look: f > 1214 ? 0.6 : 0, L: 'hip', R: 'hang' }, P(PX - 1.15, 0, -5.4));
      break;
    }
    case 'final': {
      const [x] = walkTo(f, [-3.6, 0], [-0.42, 0], 1300, 1348);
      per('lustig', 5, { expr: f < 1378 ? 'smile' : 'smug', facing: f < 1348 ? 0.6 : 0.1, look: f < 1348 ? 0.8 : f < 1420 ? 0.4 : 0, L: f >= 1386 && f < 1410 ? 'lift' : 'hang', R: 'hold', hold: { side: 1, item: 'letters' }, tip: f >= 1386 && f < 1410 ? 1 : 0, step: stepAt(f, 1300, 1348) }, P(x, 0, 0));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  const tag = (word, t0) => { const t = q(Math.min(1, (f - t0) / 60), 2); if (f >= t0) out.push(FX('tag' + word + t, (p) => T.fxTag(p, t, word), TAG, 10, { order: 4 })); };
  switch (S.id) {
    case 'hook':
      tag('SOLD', 46);
      fx1('tw', 50, 74, T.fxTwinkle, P(-0.25, 1.95, 0.1), 0.12, { order: 7 });
      fx1('sh', 120, 150, (p, t) => T.fxSpeech(p, 'SHH!', t), P(0.62, 1.95, 0.1), 0.3, { order: 7 });
      if (f >= 98 && f < 122) { const t = q(((f - 98) / 24) % 1, 2); out.push(FX('sw' + t, (p) => T.fxSweat(p, t), P(0.3, 1.75, 0.05), 0.3, { order: 7 })); }
      break;
    case 'rust': fx1('co', 308, 348, T.fxCoins, P(GX + 1.0, 2.2, -19.0), 0.7, { order: 7 }); break;
    case 'paper': {
      const lower = q(easeOut(ramp(f, 470, 484)), 2), y = 1.12 - lower * 0.75;
      if (f < 492) out.push(FX('np', (p) => T.fxNews(p), P(CX - 0.02, y, 0.12), 0.55, { order: 6, shadow: true }));
      fx1('id', 476, 519, T.fxIdea, P(CX + 0.45, 1.75, -0.05), 0.3, { order: 7 });
      fx1('tw', 494, 516, T.fxTwinkle, P(CX + 0.0, 1.8, 0.05), 0.1, { order: 8 });
      break;
    }
    case 'letters':
      if (f < 560) out.push(FX('lh', (p) => T.fxLetterhead(p), P(CX + 0.6, TABLE - 0.08, -0.35), 0.38, { order: 4 }));
      fx1('st', 544, 560, (p, t) => T.fxStamp(p, t, 'OFFICIAL'), P(CX + 0.6, TABLE + 0.02, -0.3), 0.38, { order: 6 });
      fx1('lt', 556, 574, T.fxLetters, P(CX + 0.6, TABLE - 0.3, -0.28), 0.6, { order: 7 });
      break;
    case 'salon': {
      const k = f >= 766 ? q(Math.min(1, (f - 766) / 30), 2) : 0;
      out.push(FX('ea' + k, (p) => T.fxEasel(p, k), P(SX + 1.22, 0.51, -4.18), 0.55, { order: 3 }));
      fx1('ts', 818, 860, (p, t) => T.fxStamp(p, t, 'TOP SECRET'), P(SX - 0.05, 1.05, -3.6), 0.42, { order: 7 });
      break;
    }
    case 'poisson': fx1('hh', 890, 958, T.fxHearts, P(SX - 1.45, 1.75, -2.3), 0.3, { order: 7 }); break;
    case 'pay': fx1('tw', 1020, 1050, T.fxTwinkle, P(SX + 0.15, 1.95, -3.85), 0.12, { order: 7 }); break;
    case 'vanish': {
      fx1('pf', 1068, 1086, T.fxDustPuff, P(HX, 0, -6.2), 0.8, { order: 6 }); fx1('pf', 1104, 1124, T.fxDustPuff, P(HX + 8.2, 0, -2.7), 0.9, { order: 6 });
      if (f >= 1088) { const t = q(((f - 1088) / 90) % 1, 2); out.push(FX('cs' + t, (p) => T.fxCash(p, t), P(HX + 4.2, 0.2, -3.8), 1.3, { order: 6 })); }
      break;
    }
    case 'police': if (f >= 1222 && f < 1250) { const t = q(((f - 1222) / 24) % 1, 2); out.push(FX('sw' + t, (p) => T.fxSweat(p, t), P(PX + 0.6, 1.8, -4.2), 0.3, { order: 7 })); } break;
    case 'final':
      if (f >= 1378) tag('FOR SALE', 1378);
      fx1('tw', 1418, 1446, T.fxTwinkle, P(-0.32, 1.95, 0.1), 0.12, { order: 7 });
      break;
  }
  return out;
};
