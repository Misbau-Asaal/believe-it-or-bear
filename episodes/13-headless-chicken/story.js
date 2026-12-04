// "Mike the Headless Chicken" — shot plan timed to the Kokoro am_michael voice (38.4 s, 30 fps, 1153 frames; end card added after)
// Phrase frames: 5-42 "In 1945," | 55-107 "a farmer cut off a chicken's head." | 122-169 "And the chicken just kept walking." |
// 190-256 "Lloyd Olsen of Fruita, Colorado," | 267-302 "wanted chicken for supper." | 314-371 "But his axe missed the jugular vein," |
// 384-445 "and left most of the brain stem behind." | 471-493 "The next morning," | 497-525 "Mike was still there." | 538-554 "Pecking." |
// 567-585 "Strutting." | 598-631 "Even trying to crow." | 652-733 "So Lloyd fed him milk and water with an eyedropper." |
// 754-792 "Then he took Mike on tour." | 805-850 "People paid a quarter to see him," | 864-914 "and Life magazine wrote about him." |
// 936-981 "Mike lived for eighteen months." | 993-1016 "Without a head." | 1037-1052 "And today," | 1061-1133 "his town throws a festival for him every year."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1153;
export const SHOTS = [
  { id: 'hook', a: 0, b: 189, light: 'day' },
  { id: 'lloyd', a: 190, b: 313, light: 'day' },
  { id: 'miss', a: 314, b: 470, light: 'day' },
  { id: 'morning', a: 471, b: 651, light: 'dawn' },
  { id: 'feed', a: 652, b: 753, light: 'dawn' },
  { id: 'tour', a: 754, b: 935, light: 'day' },
  { id: 'months', a: 936, b: 1036, light: 'day' },
  { id: 'today', a: 1037, b: 1152, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 12 };
export const LIGHTS = {
  day: { ...base, az: 140, el: 50, sky: '#d4e6f6', ground: '#8a8a5a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2a74d8', skyHor: '#d0e6f6', gain: '#fff8ec' },
  dawn: { ...base, az: 95, el: 14, sky: '#f8d8c0', ground: '#8a7a5a', hemi: 1.2, sun: '#ffd0a0', sunI: 2.3, fog: '#f4d0b8', skyTop: '#6a8ad0', skyHor: '#f8c8a8', gain: '#fff2e4', vig: 0.3 },
  sunset: { ...base, az: 250, el: 14, sky: '#f4c8a0', ground: '#8a7a4a', hemi: 1.2, sun: '#ffc890', sunI: 2.4, fog: '#f0c4a0', skyTop: '#5a6ac0', skyHor: '#f8b088', gain: '#fff0dc', vig: 0.3 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const TX = 80, FX0 = -80;
const BLOCK = P(0.75, 0.62, -1.3), LLOYD = P(-0.05, 0, -1.95);

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(1.5, 1.25, 1.8), look: P(0.45, 1.05, -1.5), fov: 42 }, { f: 84, pos: P(1.45, 1.2, 1.5), look: P(0.45, 1.0, -1.5), fov: 41 },
    { f: 120, pos: P(1.6, 1.15, 1.9), look: P(0.9, 0.7, -1.3), fov: 44 }, { f: 152, pos: P(2.0, 0.9, 1.9), look: P(1.8, 0.45, -1.0), fov: 44 }, { f: 189, pos: P(3.3, 0.9, 1.9), look: P(3.0, 0.42, -0.8), fov: 44 }],
  lloyd: [{ f: 190, pos: P(-1.0, 1.6, 4.8), look: P(-1.45, 1.5, 1.0), fov: 46 }, { f: 313, pos: P(-1.1, 1.6, 4.2), look: P(-1.4, 1.55, 1.0), fov: 44 }],
  miss: [{ f: 314, pos: P(2.0, 0.95, 0.9), look: P(2.0, 0.9, -2.6), fov: 42 }, { f: 470, pos: P(2.0, 0.95, 0.5), look: P(2.0, 0.92, -2.6), fov: 41 }],
  morning: [{ f: 471, pos: P(1.2, 1.3, 2.6), look: P(2.4, 0.85, -1.1), fov: 48 }, { f: 512, pos: P(1.5, 1.2, 2.3), look: P(2.6, 0.8, -1.2), fov: 46 },
    { f: 534, pos: P(2.4, 0.85, 0.9), look: P(3.1, 0.55, -1.3), fov: 44 }, { f: 590, pos: P(2.7, 0.85, 0.8), look: P(3.4, 0.58, -1.3), fov: 44 },
    { f: 604, pos: P(3.0, 0.8, 0.5), look: P(3.45, 0.66, -1.3), fov: 42, ease: 'easeOut' }, { f: 651, pos: P(3.0, 0.8, 0.4), look: P(3.45, 0.66, -1.3), fov: 41 }],
  feed: [{ f: 652, pos: P(0.7, 1.25, 1.2), look: P(0.4, 1.0, -1.6), fov: 42 }, { f: 753, pos: P(0.6, 1.2, 0.8), look: P(0.4, 1.0, -1.6), fov: 40 }],
  tour: [{ f: 754, pos: P(TX + 1.2, 2.4, 12), look: P(TX, 3.0, -3), fov: 50 }, { f: 796, pos: P(TX + 1.0, 2.0, 10), look: P(TX, 2.3, -2), fov: 48 },
    { f: 820, pos: P(TX + 0.5, 1.55, 3.4), look: P(TX, 1.35, 0), fov: 44 }, { f: 935, pos: P(TX + 0.45, 1.5, 3.0), look: P(TX, 1.35, 0), fov: 43 }],
  months: [{ f: 936, pos: P(1.4, 0.75, 2.0), look: P(0.6, 0.6, -1.4), fov: 46 }, { f: 990, pos: P(1.3, 0.7, 1.5), look: P(0.8, 0.55, -1.2), fov: 44 },
    { f: 998, pos: P(1.3, 0.55, 0.6), look: P(1.2, 0.42, -1.0), fov: 40, ease: 'easeOut' }, { f: 1036, pos: P(1.3, 0.55, 0.5), look: P(1.2, 0.42, -1.0), fov: 39, roll: 2 }],
  today: [{ f: 1037, pos: P(FX0 + 0.9, 1.6, -1.6), look: P(FX0, 1.9, -6), fov: 46 }, { f: 1080, pos: P(FX0 + 0.8, 2.0, 0.5), look: P(FX0, 2.4, -6), fov: 48 },
    { f: 1152, pos: P(FX0 + 0.4, 3.2, 3.0), look: P(FX0, 4.6, -12), fov: 50 }],
};
const KICKS = [{ f: 88, a: 0.012 }, { f: 500, a: 0.006 }, { f: 1000, a: 0.008 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[88, 0.6], [190, 0.3], [314, 0.3], [471, 0.4], [652, 0.3], [754, 0.4], [936, 0.3], [1037, 0.5]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  if (S.id === 'tour') c.shadowAt = P(TX, 0, -2);
  if (S.id === 'today') c.shadowAt = P(FX0, 0, -6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0.5, 1.0, -1.5), lloyd: P(-1.8, 1.5, 0.8), miss: P(2.0, 0.9, -2.6), morning: P(2.9, 0.6, -1.4), feed: P(0.5, 1.0, -1.5), tour: P(TX, 1.1, 0),
  months: P(1.0, 0.5, -1.0), today: P(FX0, 2.0, -6) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { tour: f < 815 ? 3 : f >= 864 ? 2 : 9, today: f < 1080 ? 9 : 3 }[S.id] ?? 10;
  return { focus: dist(C.pos, S.id === 'hook' && f > 120 ? P(1.8, 0.4, -1.0) : FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => ({ helmet: null });

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const MIKE = (T, o, pos, extra = {}) => ({ key: 'mk' + JSON.stringify(o), draw: (p) => T.chicken(p, o), x: pos[0], y: pos[1], z: pos[2], s: 0.45, ...extra });
const walkTo = (f, a, b, t0, t1) => { const t = smooth(ramp(f, t0, t1)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const stepAt = (f, t0, t1) => (f > t0 && f < t1 ? q((f * 0.12) % 1, 2) : 0);
const cheer = (f, seed) => (Math.floor(f / 7 + seed) % 2 ? 'up' : 'wave');

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const mike = (o, pos, extra) => out.push(MIKE(T, o, pos, extra));
  switch (S.id) {
    case 'hook': {
      const chopped = f >= 88, raise = f < 84;
      per('lloyd', 3, { expr: !chopped ? 'hungry' : f < 128 ? 'shock' : 'awe', facing: 0.4, look: chopped ? q(Math.min(1, (f - 88) / 60), 1) : 0.5, L: chopped && f >= 100 ? 'temple' : 'hang',
        R: raise ? 'lift' : 'hold', hold: { side: 1, item: 'axe' } }, LLOYD);
      if (f < 128) mike({ headless: chopped, walk: -1, shock: !chopped && f > 60, dir: 1 }, BLOCK, { ground: 0.62, blob: false });
      else { const k = ramp(f, 128, 189), [x, z] = walkTo(f, [0.95, -1.2], [3.2, -0.7], 128, 189); mike({ headless: true, walk: q((f * 0.09) % 1, 2), dir: 1 }, P(x, f < 134 ? 0.62 * (1 - (f - 128) / 6) : 0, z), { ground: 0 }); }
      break;
    }
    case 'lloyd': {
      per('lloyd', 3, { expr: f < 267 ? 'proud' : 'hungry', facing: 0, look: 0, L: f >= 267 ? 'belly' : 'hip', R: f >= 267 ? 'belly' : 'hang' }, P(-0.75, 0, 1.0));
      break;
    }
    case 'miss': {
      const [x, z] = walkTo(f, [3.6, -1.2], [0.2, -1.4], 330, 470); mike({ headless: true, walk: q((f * 0.09) % 1, 2), dir: -1 }, P(x, 0, z));
      break;
    }
    case 'morning': {
      const [lx, lz] = walkTo(f, [0.9, -0.2], [1.9, -0.6], 471, 500);
      per('lloyd', 3, { expr: f < 497 ? 'calm' : f < 598 ? 'shock' : 'awe', facing: 0.4, look: 0.6, L: f >= 500 ? 'temple' : 'hang', R: f >= 598 ? 'cheek' : 'hang', step: stepAt(f, 471, 500) }, P(lx, 0, lz));
      const peck = f >= 538 && f < 565 ? q(Math.abs(Math.sin((f - 538) * 0.35)), 1) : 0;
      const strut = f >= 567 && f < 598, [mx, mz] = walkTo(f, [2.9, -1.4], [3.6, -1.3], 567, 598);
      const crow = f >= 598 ? q(smooth(ramp(f, 598, 612)) * (0.8 + 0.2 * Math.sin(f * 0.6)), 1) : 0;
      mike({ headless: true, walk: strut ? q((f * 0.12) % 1, 2) : -1, peck, crow, dir: strut ? 1 : -1 }, P(mx, 0, mz));
      break;
    }
    case 'feed': {
      per('lloyd', 3, { expr: 'calm', facing: 0.4, look: 0.6, L: 'hold', R: 'hold', hold: { side: 1, item: 'dropper' }, hold2: { side: -1, item: 'bottle' } }, LLOYD);
      mike({ headless: true, sit: true, dir: -1, crow: q(0.3 + 0.2 * Math.sin(f * 0.3), 1) }, BLOCK, { ground: 0.62, blob: false });
      break;
    }
    case 'tour': {
      const paid = f >= 805;
      per('barker', 5, { expr: 'grin', facing: -0.4, look: -0.6, L: (f >> 4) % 2 ? 'up' : 'point', R: 'hang' }, P(TX + 1.5, 0, 0.3));
      mike({ headless: true, walk: q((f * 0.09) % 1, 2), dir: (f >> 5) % 2 ? 1 : -1 }, P(TX + 0.0, 0.92, -0.1), { ground: 0.92, blob: false, s: 0.6 });
      per('v1', 11, { expr: f < 850 ? 'awe' : 'laugh', facing: 0.2, look: 0.3, L: 'hang', R: paid && f < 850 ? 'point' : 'hang', hold: paid && f < 850 ? { side: 1, item: 'coin' } : undefined }, P(TX - 1.4, 0, 1.6));
      per('v2', 12, { expr: 'shock', facing: 0.3, look: 0.4, L: 'cheek', R: 'hang' }, P(TX - 2.3, 0, 2.4));
      per('v3', 13, { expr: f < 830 ? 'awe' : 'grin', facing: -0.3, look: -0.4, L: f >= 820 ? 'point' : 'hang', R: 'hang' }, P(TX + 1.3, 0, 2.2));
      per('v4', 14, { expr: 'awe', facing: -0.2, look: -0.3, L: 'hang', R: 'cheek' }, P(TX + 2.2, 0, 3.0));
      break;
    }
    case 'months': {
      const stop = f >= 993, [x, z] = walkTo(f, [0.0, -1.3], [1.15, -1.0], 936, 990);
      mike({ headless: true, walk: stop ? -1 : q((f * 0.1) % 1, 2), dir: 1, crow: stop ? q(smooth(ramp(f, 995, 1008)), 1) : 0 }, P(x, 0, z));
      break;
    }
    case 'today': {
      const ppl = [['t1', -1.4, -4.2], ['t2', 1.5, -4.6], ['t3', -2.2, -6.8], ['t4', 2.3, -7.2], ['t1', -2.6, -9.2], ['t3', 2.6, -9.8], ['t2', -0.9, -10.6], ['t4', 1.1, -11.2]];
      ppl.forEach(([w, x, z], i) => per(w, 40 + i, { expr: i % 3 ? 'grin' : 'laugh', facing: -Math.sign(x) * 0.4, look: -Math.sign(x) * 0.5, L: cheer(f, i), R: i % 2 ? cheer(f, i + 1) : 'hang', wv: f * 0.4 }, P(FX0 + x, 0, z)));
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
    case 'hook': fx1('ch', 86, 118, T.fxChop, P(0.75, 0.7, -1.0), 0.42, { order: 8 }); fx1('fe', 88, 116, T.fxFeathers, P(0.75, 0.4, -1.2), 0.5, { order: 7 }); break;
    case 'lloyd': if (f >= 267) { const t = q(ramp(f, 267, 313), 2); out.push(FX('ro' + t, (p) => T.fxRoast(p, t), P(-1.25, 1.85, 0.9), 0.45, { order: 7 })); } break;
    case 'miss': { const t = q(ramp(f, 314, 440), 2); out.push(FX('dg' + t, (p) => T.fxDiagram(p, t), P(2.0, 0.02, -2.6), 0.78, { order: 4, shadow: true })); break; }
    case 'morning': fx1('tw', 500, 524, T.fxTwinkle, P(3.0, 0.75, -1.3), 0.1, { order: 8 }); if (f >= 600) { const t = q(ramp(f, 600, 651), 2); out.push(FX('cr' + t, (p) => T.fxCrow(p, t), P(3.35, 0.92, -1.2), 0.2, { order: 7 })); } break;
    case 'feed': loop('dr', 664, 753, 18, T.fxDrops, P(0.92, 0.95, -1.22), 0.12, { order: 7 }); break;
    case 'tour':
      for (const t0 of [808, 822, 836]) fx1('co', t0, t0 + 24, T.fxCoin, P(TX - 1.6 + (t0 - 808) * 0.06, 1.45, 1.9), 0.3, { order: 7 });
      fx1('mg', 864, 936, T.fxMagazine, P(TX + 0.3, 1.0, 1.9), 0.26, { order: 8 });
      break;
    case 'months': { const t = q(ramp(f, 940, 990), 2); out.push(FX('cal' + t, (p) => T.fxCalendar(p, t), P(0.6, 0.62, -1.45), 0.3, { order: 4, shadow: true }));
      fx1('tw', 1000, 1030, T.fxTwinkle, P(1.3, 0.5, -0.95), 0.1, { order: 8 }); break; }
    case 'today': loop('cf', 1037, 1153, 60, T.fxConfetti, P(FX0, 0.2, -5), 2.4, { order: 6 }); break;
  }
  return out;
};
