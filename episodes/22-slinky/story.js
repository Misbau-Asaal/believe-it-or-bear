// "The Slinky" — shot plan timed to the Kokoro am_michael voice (43.6 s, 30 fps, 1308 frames; end card added after)
// Phrase frames: 5-43 "In 1943," | 56-128 "a navy engineer was trying to keep things still." | 141-183 "He invented a toy that can't." |
// 208-286 "Richard James worked at a Philadelphia shipyard," | 304-422 "designing springs to hold instruments steady on a warship in rough seas." |
// 449-501 "One day a spring fell off his shelf." | 518-544 "It didn't clatter." | 556-575 "It stepped." | 588-612 "End over end," |
// 622-670 "down a stack of books, and stood up." | 694-799 "He went home and told his wife Betty he could make a toy out of it." |
// 811-860 "She found the name in a dictionary." | 873-891 "Slinky." | 912-1034 "Two years later they took four hundred to a Philadelphia department store." |
// 1047-1097 "They sold out in ninety minutes." | 1118-1190 "The spring never did steady anything on a ship." |
// 1202-1282 "It turned out to be very good at falling down stairs."
// The staircase at HOME is the hero prop: it opens the film at 141 and closes it at 1202, so the payoff lands on a shot we have already seen.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1308;
export const SHOTS = [
  { id: 'hook', a: 0, b: 140, light: 'office' },
  { id: 'cant', a: 141, b: 207, light: 'cozy' },
  { id: 'yard', a: 208, b: 303, light: 'day' },
  { id: 'sea', a: 304, b: 448, light: 'grey' },
  { id: 'fall', a: 449, b: 517, light: 'office' },
  { id: 'clatter', a: 518, b: 587, light: 'office' },
  { id: 'step', a: 588, b: 693, light: 'office' },
  { id: 'betty', a: 694, b: 810, light: 'cozy' },
  { id: 'dict', a: 811, b: 911, light: 'cozy' },
  { id: 'store', a: 912, b: 1046, light: 'store' },
  { id: 'sold', a: 1047, b: 1117, light: 'store' },
  { id: 'ship', a: 1118, b: 1201, light: 'grey' },
  { id: 'end', a: 1202, b: 1307, light: 'cozy' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 170, fogFar: 1500, sat: 1.1, glint: '#e9f6ff', waterDeep: '#2a5a74', waterShal: '#58929f', vig: 0.3, shadowExt: 12 };
export const LIGHTS = {
  office: { ...base, az: 196, el: 38, sky: '#e8dcc0', ground: '#8a7a5a', hemi: 1.35, sun: '#fff0cc', sunI: 2.1, fog: '#e0d4b8', skyTop: '#4a7ac8', skyHor: '#e8dcc0', gain: '#fff6e6', sat: 1.06 },
  cozy: { ...base, az: 228, el: 32, sky: '#f0dcb8', ground: '#8a6a4a', hemi: 1.3, sun: '#ffdca0', sunI: 2.0, fog: '#e8d0a8', skyTop: '#4a6ab0', skyHor: '#f0d8b0', gain: '#fff0da', sat: 1.12 },
  day: { ...base, az: 158, el: 46, sky: '#d8e8f4', ground: '#8a7a5a', hemi: 1.25, sun: '#fff4e0', sunI: 2.6, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  grey: { ...base, az: 120, el: 30, sky: '#b8c4d0', ground: '#5a6068', hemi: 1.45, sun: '#e8eef6', sunI: 1.5, fog: '#aab6c4', skyTop: '#55708e', skyHor: '#b8c6d4', gain: '#eef4fa', sat: 0.88, vig: 0.36 },
  store: { ...base, az: 210, el: 42, sky: '#f4e4c4', ground: '#9a8a6a', hemi: 1.4, sun: '#fff0cc', sunI: 2.2, fog: '#eadcbe', skyTop: '#4a7ac8', skyHor: '#f0e0c0', gain: '#fff6e8', sat: 1.1 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const SX = 300, YX = 600, HX = 900, TX = 1200;
// the staircase at HOME: step i has its tread top at STEP(i)
const RISE = 0.25, RUN = 0.35, NSTEP = 8;
const STEP = (i) => P(HX - 1.5 + i * RUN, (NSTEP - i) * RISE + 0.045, -2.6);
/** where the Slinky is partway down the stairs, and how far through its flip it is */
const onStairs = (p) => {
  const u = clamp(p, 0, 1) * (NSTEP - 1), k = Math.min(NSTEP - 2, Math.floor(u)), fr = u - k;
  const a = STEP(k), b = STEP(k + 1);
  return { pos: P(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr), a[2]), t: fr };
};
// the three book stacks in the office, tallest first
const BOOK = [P(-3.25, 0.69, -4.15), P(-2.62, 0.41, -4.15), P(-1.99, 0.13, -4.15)];

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(1.5, 2.1, 7.2), look: P(-0.5, 1.35, 1.2), fov: 50 }, { f: 140, pos: P(1.0, 2.0, 6.2), look: P(-0.6, 1.3, 1.2), fov: 48 }],
  cant: [{ f: 141, pos: P(HX + 1.9, 1.5, 0.5), look: P(HX - 0.4, 1.1, -2.6), fov: 48 }, { f: 207, pos: P(HX + 1.7, 1.4, 0.1), look: P(HX - 0.1, 0.95, -2.6), fov: 46 }],
  yard: [{ f: 208, pos: P(YX + 8.6, 2.8, 15.5), look: P(YX + 1.5, 4.2, -4), fov: 56 }, { f: 303, pos: P(YX + 7.0, 2.7, 13.2), look: P(YX + 1.5, 4.2, -4), fov: 54 }],
  sea: [{ f: 304, pos: P(SX + 6.4, 4.3, 12.4), look: P(SX - 0.6, 2.3, 2.6), fov: 52 }, { f: 448, pos: P(SX + 5.4, 4.0, 10.8), look: P(SX - 0.6, 2.3, 2.6), fov: 50 }],
  fall: [{ f: 449, pos: P(-1.3, 2.35, -1.5), look: P(-2.95, 1.85, -4.3), fov: 48 }, { f: 517, pos: P(-1.5, 2.1, -2.0), look: P(-3.0, 1.5, -4.3), fov: 46 }],
  clatter: [{ f: 518, pos: P(-1.45, 1.15, -2.25), look: P(-3.0, 0.72, -4.15), fov: 44 }, { f: 587, pos: P(-1.55, 1.05, -2.5), look: P(-3.0, 0.65, -4.15), fov: 42 }],
  step: [{ f: 588, pos: P(-0.55, 1.15, -1.95), look: P(-2.95, 0.62, -4.15), fov: 48 }, { f: 650, pos: P(-0.35, 0.98, -2.05), look: P(-2.3, 0.4, -4.15), fov: 46 }, { f: 693, pos: P(-0.25, 0.86, -2.15), look: P(-1.8, 0.24, -4.15), fov: 44 }],
  betty: [{ f: 694, pos: P(HX + 2.6, 1.85, 6.8), look: P(HX + 2.5, 1.38, 1.4), fov: 54 }, { f: 810, pos: P(HX + 2.55, 1.8, 6.0), look: P(HX + 2.5, 1.36, 1.4), fov: 52 }],
  dict: [{ f: 811, pos: P(HX + 2.9, 1.75, 5.6), look: P(HX + 2.8, 1.36, 1.3), fov: 52 }, { f: 911, pos: P(HX + 2.85, 1.7, 4.9), look: P(HX + 2.8, 1.34, 1.3), fov: 50 }],
  store: [{ f: 912, pos: P(TX + 3.6, 2.1, 6.6), look: P(TX + 1.2, 1.5, 0.6), fov: 52 }, { f: 1046, pos: P(TX + 3.0, 2.0, 5.6), look: P(TX + 1.4, 1.45, 0.6), fov: 50 }],
  sold: [{ f: 1047, pos: P(TX + 1.9, 2.3, 8.2), look: P(TX + 0.6, 1.5, 0.8), fov: 54 }, { f: 1117, pos: P(TX + 1.7, 2.25, 7.4), look: P(TX + 0.6, 1.5, 0.8), fov: 52 }],
  ship: [{ f: 1118, pos: P(SX + 7.4, 4.6, 13.6), look: P(SX - 0.8, 2.4, 2.2), fov: 54 }, { f: 1201, pos: P(SX + 6.4, 4.4, 12.0), look: P(SX - 0.8, 2.4, 2.2), fov: 52 }],
  end: [{ f: 1202, pos: P(HX + 1.9, 1.45, 0.4), look: P(HX - 0.4, 1.05, -2.6), fov: 48 }, { f: 1307, pos: P(HX + 1.9, 1.25, 0.2), look: P(HX + 0.55, 0.42, -2.6), fov: 44 }],
};
const KICKS = [{ f: 518, a: 0.005 }, { f: 1047, a: 0.007 }, { f: 1202, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[141, 0.6], [208, 0.5], [304, 0.5], [449, 0.6], [518, 0.2], [588, 0.2], [694, 0.5], [811, 0.2], [912, 0.6], [1047, 0.3], [1118, 0.5], [1202, 0.6]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(-0.5, 1.3, 2.4), cant: P(HX - 0.2, 1.0, -2.6), yard: P(YX + 4.2, 1.4, 6.4), sea: P(SX - 0.4, 2.3, 3.6), fall: P(-3.0, 1.9, -4.4),
  clatter: P(-3.1, 0.8, -4.15), step: P(-2.3, 0.4, -4.15), betty: P(HX + 2.5, 1.4, 1.4), dict: P(HX + 2.8, 1.4, 1.3), store: P(TX + 1.6, 1.5, 0.7),
  sold: P(TX + 0.6, 1.5, 0.9), ship: P(SX - 0.4, 2.3, 3.6), end: P(HX + 0.35, 0.7, -2.6) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { clatter: 6, step: 6, fall: 7, dict: 8, end: 7, cant: 8 }[S.id] ?? 11, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const id = shotAt(f).id; return { swing: id === 'sea' ? 1 : id === 'ship' ? 0.75 : 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const SLK = (T, o, pos, s, extra = {}) => ({ key: 'sl' + JSON.stringify(o), draw: (p) => T.slinky(p, o), x: pos[0], y: pos[1], z: pos[2], s, blob: false, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, { ground: pos[1], ...extra }));
  const slk = (o, pos, s, extra = {}) => out.push(SLK(T, o, pos, s, { ground: pos[1], ...extra }));
  switch (S.id) {
    case 'hook':
      per('james', 3, { expr: 'stern', facing: -0.25, look: -0.35, L: 'hang', R: 'hold', hold: { side: 1, item: 'clipboard' } }, P(-0.5, 0, 2.5));
      break;
    case 'cant': case 'end': {
      const late = S.id === 'end';
      const k = smooth(ramp(f, late ? 1206 : 145, late ? 1300 : 205)), w = onStairs(k);
      slk({ pose: 'arch', t: q(w.t, 2), n: 15 }, w.pos, 0.46);
      break;
    }
    case 'yard':
      per('jamesY', 3, { expr: 'smile', facing: -0.3, look: -0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'clipboard' } }, P(YX + 4.4, 0, 7.6));
      per('shop3', 41, { expr: 'neutral', facing: 0.3, look: 0.4, L: 'hang', R: 'point' }, P(YX + 2.2, 0, 5.4));
      break;
    case 'sea': case 'ship':
      per('sailor', 7, { expr: S.id === 'sea' ? 'shock' : 'stern', facing: 0.3, look: 0.4, L: 'hang', R: S.id === 'sea' ? 'temple' : 'hip',
        tilt: q(Math.sin(f * 0.085) * 5, 1) }, P(SX + 2.2, 1.46, 6.2));
      break;
    case 'fall': {
      // the spring tips off the shelf and drops to the top of the books
      const k = clamp(ramp(f, 470, 512), 0, 1), y = lerp(2.08, BOOK[0][1], k * k), x = lerp(-2.9, -3.2, k);
      slk({ pose: 'stack', t: 0.35, n: 13, rot: q(-14 - 54 * k, 1) }, P(x, y, -4.5), 0.42, { shadow: k > 0.5 });
      break;
    }
    case 'clatter':
      slk({ pose: 'stack', t: q(0.3 + 0.2 * Math.sin(f * 0.3), 2), n: 13 }, P(BOOK[0][0], BOOK[0][1], BOOK[0][2]), 0.42);
      break;
    case 'step': {
      // end over end down the three stacks, then standing on the floor
      const u = clamp(ramp(f, 592, 668), 0, 1) * 3, k = Math.min(2, Math.floor(u)), fr = u - k;
      const a = BOOK[k], b = k < 2 ? BOOK[k + 1] : P(-1.36, 0.0, -4.15);
      if (u >= 3) slk({ pose: 'stack', t: q(0.5 + 0.45 * Math.sin((f - 660) * 0.26), 2), n: 14 }, P(-1.36, 0, -4.15), 0.44);
      else slk({ pose: 'arch', t: q(fr, 2), n: 15 }, P(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr), a[2]), 0.44);
      break;
    }
    case 'betty': case 'dict': {
      const d = S.id === 'dict';
      per('james', 3, { expr: d ? 'smile' : 'grin', facing: 0.35, look: 0.5, L: 'hang', R: d ? 'hip' : 'point' }, P(HX + 1.5, 0, 1.6));
      per('betty', 9, { expr: d ? 'fond' : 'awe', facing: -0.3, look: -0.45, L: 'hang', R: 'hold', hold: { side: 1, item: 'book' } }, P(HX + 3.5, 0, 1.3));
      if (d) slk({ pose: 'stack', t: q(0.45 + 0.3 * Math.sin(f * 0.14), 2), n: 13 }, P(HX + 2.45, 0, 2.7), 0.34, { order: 6 });
      break;
    }
    case 'store': case 'sold': {
      const sold = S.id === 'sold';
      per('clerk', 11, { expr: 'grin', facing: -0.3, look: -0.4, L: 'hang', R: sold ? 'up' : 'point' }, P(TX - 1.1, 0, -0.9));
      per('shop1', 31, { expr: 'awe', facing: 0.3, look: 0.45, L: 'hang', R: 'hang' }, P(TX + 2.3, 0, 2.5));
      per('shop2', 33, { expr: sold ? 'laugh' : 'smile', facing: 0.3, look: 0.4, L: 'hang', R: 'hang' }, P(TX + 0.6, 0, 3.0));
      per('kid', 35, { expr: 'grin', facing: 0.25, look: 0.5, L: 'hang', R: 'up' }, P(TX + 1.6, 0, 3.3), { s: 0.72 });
      if (!sold) { const k = (f - 912) % 72 / 72, st = clamp(k * 1.5, 0, 1);
        slk({ pose: 'arch', t: q(st, 2), n: 15 }, P(TX + 1.9 - st * 0.7, 1.86 - st * 0.42, 0.7), 0.34, { order: 6 }); }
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
    case 'hook': fx1('ti', 5, 74, (p, t) => T.fxTitle(p, t, '1943', '#ffd23a', 130), P(0.7, 1.75, 3.4), 0.8, { order: 8 }); break;
    case 'yard': fx1('bn', 212, 300, (p, t) => T.fxBanner(p, t, 'PHILADELPHIA'), P(YX + 5.8, 2.6, 9.0), 1.2, { order: 8 }); break;
    case 'sea': fx1('hu', 330, 372, (p, t) => T.fxHuh(p, t, '?!'), P(SX + 2.2, 3.3, 6.4), 0.62, { order: 8 }); break;
    case 'fall': fx1('sp', 452, 490, T.fxSpring, P(-2.35, 1.95, -4.3), 0.5, { order: 8 }); break;
    case 'clatter': fx1('ti', 556, 592, (p, t) => T.fxTitle(p, t, 'STEP', '#ffd23a', 112), P(-2.3, 0.86, -3.55), 0.5, { order: 8 }); break;
    case 'step': fx1('tw', 652, 692, T.fxTwinkle, P(-1.36, 0.34, -3.95), 0.34, { order: 8 }); break;
    case 'dict': fx1('tg', 873, 912, (p, t) => T.fxTag(p, t, 'SLINKY'), P(HX + 2.6, 1.9, 2.8), 0.46, { order: 9 }); break;
    case 'store': fx1('bn', 916, 1000, (p, t) => T.fxBanner(p, t, '400 OF THEM'), P(TX + 1.5, 2.5, 2.2), 0.78, { order: 8 }); break;
    case 'sold': fx1('st', 1050, 1118, (p, t) => T.fxStamp(p, t, 'SOLD OUT'), P(TX + 0.85, 1.95, 3.4), 0.58, { order: 9 }); break;
    case 'ship': fx1('st', 1124, 1196, (p, t) => T.fxStamp(p, t, 'NEVER WORKED'), P(SX + 2.2, 2.9, 6.6), 0.9, { order: 9 }); break;
    case 'end': fx1('tw', 1270, 1308, T.fxTwinkle, P(HX + 0.9, 0.3, -2.4), 0.4, { order: 8 }); break;
  }
  return out;
};
