// "The Great Molasses Flood" — shot plan timed to the Kokoro am_michael voice (40.7 s, 30 fps, 1221 frames; end card added after)
// Phrase frames: 5-44 "In 1919," | 58-111 "Boston was hit by a tsunami." | 123-148 "Of molasses." | 169-277 "A giant tank by the harbor held over two
// million gallons of it." | 289-320 "It leaked so badly," | 334-417 "the company painted it brown, so nobody would notice." |
// 438-489 "It groaned every time it was filled." | 505-555 "Nobody had properly tested it." | 577-632 "Then, one mild January lunchtime," |
// 640-657 "it burst." | 670-743 "A wave of molasses, up to fifteen feet high," | 757-840 "raced through the streets at thirty-five miles an hour." |
// 852-892 "Twenty-one people died." | 912-950 "The company's excuse?" | 963-1001 "Anarchists blew it up." | 1013-1045 "The court didn't buy it." |
// 1060-1083 "And for decades," | 1090-1149 "locals said that on hot summer days," | 1159-1201 "the street still smelled sweet."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1221;
export const SHOTS = [
  { id: 'hook', a: 0, b: 168, light: 'winter' },
  { id: 'tank', a: 169, b: 288, light: 'winter' },
  { id: 'paint', a: 289, b: 437, light: 'winter' },
  { id: 'groan', a: 438, b: 576, light: 'winter' },
  { id: 'lunch', a: 577, b: 639, light: 'winter' },
  { id: 'burst', a: 640, b: 756, light: 'winter' },
  { id: 'race', a: 757, b: 851, light: 'winter' },
  { id: 'quiet', a: 852, b: 911, light: 'grey' },
  { id: 'court', a: 912, b: 1059, light: 'court' },
  { id: 'sweet', a: 1060, b: 1220, light: 'summer' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 16 };
export const LIGHTS = {
  winter: { ...base, az: 160, el: 34, sky: '#d8e4ee', ground: '#8a8a80', hemi: 1.25, sun: '#fff4e4', sunI: 2.4, fog: '#dce6ee', skyTop: '#4a84c8', skyHor: '#dce8f0', gain: '#f6f8ff', sat: 1.06 },
  grey: { ...base, az: 205, el: 40, sky: '#d0d4d8', ground: '#8a8a86', hemi: 1.7, sun: '#eef0f2', sunI: 1.5, fog: '#c8ccd0', skyTop: '#8a98a8', skyHor: '#c8ccd0', gain: '#f0f2f4', sat: 0.62, vig: 0.38 },
  court: { ...base, az: 150, el: 55, sky: '#f0e0c8', ground: '#7a5a3a', hemi: 1.55, sun: '#fff0d8', sunI: 1.4, fog: '#e8dcc8', skyTop: '#6a8ac0', skyHor: '#e8dcc8', gain: '#fff4e4' },
  summer: { ...base, az: 160, el: 60, sky: '#e8e4d0', ground: '#9a8a5a', hemi: 1.3, sun: '#fff0c8', sunI: 2.7, fog: '#ece0c4', skyTop: '#3a84d8', skyHor: '#f0e4c8', gain: '#fff4e0', sat: 1.14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const CX = -300;

// ---------- the wave ----------
const waveAt = (f) => {
  if (f <= 168) return { z: lerp(-6, -1.2, f / 168), h: 4.5 };
  if (f >= 642 && f < 700) return { z: lerp(-20.5, -12, smooth(ramp(f, 650, 700))), h: 4.5 * smooth(ramp(f, 642, 664)) };
  if (f >= 700 && f <= 756) return { z: lerp(-12, -4, (f - 700) / 56), h: 4.5 };
  if (f >= 757 && f <= 851) return { z: lerp(-3, 30, (f - 757) / 94), h: 4.5 };
  return null;
};
const raceCam = (f) => { const wz = waveAt(f).z; return { pos: P(3.7, 1.5, wz + 9), look: P(-3.5, 2.3, wz) }; };

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(-5.6, 2.0, 8.4), look: P(-2.2, 2.2, -5), fov: 54 }, { f: 168, pos: P(-5.4, 1.8, 7.6), look: P(-2.4, 2.3, -5), fov: 52 }],
  tank: [{ f: 169, pos: P(-3.5, 1.8, -6), look: P(-22, 7.5, -35), fov: 54 }, { f: 288, pos: P(-3.5, 9.0, -2), look: P(-23, 7, -36), fov: 56 }],
  paint: [{ f: 289, pos: P(-15.5, 1.4, -16.4), look: P(-18.5, 1.3, -21.6), fov: 48 }, { f: 326, pos: P(-15.3, 1.5, -16.0), look: P(-18.3, 1.4, -21.4), fov: 48 },
    { f: 344, pos: P(-12.6, 3.2, -10.5), look: P(-16.2, 8.4, -21.0), fov: 52 }, { f: 382, pos: P(-12.2, 3.0, -10.5), look: P(-16.0, 7.6, -21.0), fov: 52 },
    { f: 398, pos: P(-11.4, 2.0, -10.8), look: P(-15.4, 3.6, -20.0), fov: 52 }, { f: 437, pos: P(-11.2, 2.0, -11.2), look: P(-15.3, 3.4, -20.0), fov: 50 }],
  groan: [{ f: 438, pos: P(-4.6, 1.8, -6.5), look: P(-19, 7, -30), fov: 56 }, { f: 496, pos: P(-4.8, 1.8, -7.0), look: P(-18.5, 7.4, -30), fov: 56 },
    { f: 512, pos: P(-5.4, 1.65, -6.6), look: P(-8.0, 1.5, -10.8), fov: 48 }, { f: 576, pos: P(-5.5, 1.65, -7.0), look: P(-8.0, 1.5, -10.8), fov: 46 }],
  lunch: [{ f: 577, pos: P(-3.4, 1.5, 15.5), look: P(-3.0, 1.5, 9), fov: 46 }, { f: 639, pos: P(-3.2, 1.5, 14.6), look: P(-3.2, 1.6, 9), fov: 44 }],
  burst: [{ f: 640, pos: P(3.4, 2.0, -8.5), look: P(-21, 7.5, -34), fov: 56 }, { f: 699, pos: P(3.6, 2.4, -6.5), look: P(-18, 5, -28), fov: 58 },
    { f: 700, pos: P(-1.8, 1.0, 5.0), look: P(-3.2, 3.0, -8), fov: 56 }, { f: 756, pos: P(-1.8, 1.0, 5.6), look: P(-3.2, 3.2, -8), fov: 56 }],
  quiet: [{ f: 852, pos: P(-4.6, 2.2, 7.0), look: P(-0.6, 2.6, -12), fov: 50 }, { f: 911, pos: P(-4.2, 2.0, 4.8), look: P(-0.4, 2.8, -13), fov: 48 }],
  court: [{ f: 912, pos: P(CX + 1.2, 1.5, 2.8), look: P(CX + 0.6, 1.6, -2.4), fov: 48 }, { f: 1010, pos: P(CX + 1.1, 1.5, 2.2), look: P(CX + 0.6, 1.7, -2.4), fov: 48 },
    { f: 1013, pos: P(CX + 0.5, 1.9, 1.6), look: P(CX + 0.1, 1.8, -3.4), fov: 50, ease: 'easeOut' }, { f: 1059, pos: P(CX + 0.5, 1.9, 1.2), look: P(CX + 0.1, 1.8, -3.4), fov: 48 }],
  sweet: [{ f: 1060, pos: P(-2.6, 1.5, 6.0), look: P(-3.2, 1.6, -2), fov: 48 }, { f: 1175, pos: P(-2.7, 1.6, 5.0), look: P(-3.1, 1.5, -2), fov: 46 },
    { f: 1220, pos: P(-0.5, 6.5, 13), look: P(-12, 2.5, -24), fov: 54 }],
};
const KICKS = [{ f: 642, a: 0.016 }, { f: 646, a: 0.01 }, { f: 1036, a: 0.01 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = S.id === 'race' ? { ...raceCam(f), fov: 52, roll: 0 } : camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  if (S.id === 'groan' && f >= 443 && f < 496) { const j = Math.sin(f * 2.1) * 0.012; c.look = [c.look[0] + j * 20, c.look[1] + j * 10, c.look[2]]; }
  if (S.id === 'race') { const j = Math.sin(f * 1.7) * 0.03; c.pos = [c.pos[0] + j, c.pos[1] + j * 0.6, c.pos[2]]; }
  c.flash = 0;
  for (const [a, k] of [[169, 0.4], [577, 0.3], [642, 0.8], [852, 0.3], [912, 0.4], [1060, 0.5]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(-4.0, 1.6, 4.4), tank: P(-22, 8, -30), paint: P(-16, 6, -21), groan: P(-18, 7, -26), lunch: P(-3, 1.6, 10.2), burst: P(-18, 6, -26), race: null, quiet: P(-1.4, 0.6, -4),
  court: P(CX + 0.5, 1.6, -2.0), sweet: P(-3, 1.6, 1.2) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  let fp = FOCUS[S.id];
  if (S.id === 'paint') fp = f < 334 ? P(-18.3, 1.3, -20.8) : f < 390 ? P(-16, 7.5, -21.2) : P(-14.6, 1.6, -18.8);
  if (S.id === 'groan' && f >= 505) fp = P(-7.8, 1.6, -10.5);
  if (S.id === 'burst' && f >= 700) fp = P(-2.8, 2.2, waveAt(f).z + 2);
  if (S.id === 'race') fp = P(-2.4, 2, waveAt(f).z + 3);
  if (S.id === 'court' && f >= 1013) fp = P(CX, 2.0, -4.4);
  if (S.id === 'sweet' && f >= 1185) fp = P(-6, 2, -10);
  return { focus: dist(C.pos, fp), cinf: { tank: 5, burst: 6, race: 6, quiet: 8, sweet: 8 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
const tankAt = (f) => {
  if (f <= 168) return { burst: 1 };
  const paint = f < 334 ? 0 : f < 437 ? lerp(0.12, 0.5, smooth(ramp(f, 334, 437))) : 0.5;
  const shake = f >= 443 && f < 500 ? 0.06 * Math.sin(Math.PI * ramp(f, 443, 500)) : f >= 632 && f < 642 ? 0.08 : 0;
  return { paint, shake, ladder: f >= 289 && f < 640, burst: f >= 642 ? smooth(ramp(f, 642, 664)) : 0 };
};
export const worldAt = (f) => { const S = shotAt(f); return { helmet: null, tank: tankAt(f), wave: waveAt(f), goo: S.id === 'quiet', bent: S.id === 'quiet' ? 1 : 0, today: S.id === 'sweet' }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const run = (f, seed, sp = 0.2) => ({ step: q(((f * sp + seed * 0.37) % 1), 2), bob: q(Math.abs(Math.sin(f * sp * Math.PI * 2 + seed)) * 0.03, 3) });
const painterY = (f) => 15 - tankAt(f).paint * 15 - 2.1;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      const lick = f >= 136 && f < 156;
      per('newsboy', 3, { expr: f < 120 ? 'shock' : lick ? 'lick' : f < 156 ? 'awe' : 'shock', facing: -0.2, look: f < 120 ? -0.4 : 0, L: f < 120 ? 'up' : 'hang', R: f >= 112 && f < 156 ? (lick ? 'cheek' : 'hold') : f < 120 ? 'up' : 'temple' }, P(-4.0, 0, 4.4));
      break;
    }
    case 'tank': {
      per('worker', 7, { expr: 'neutral', facing: 0.3, look: 0.3, L: 'hang', R: 'hang' }, P(-11.6, 0, -16.5));
      per('boss', 9, { expr: 'smug', facing: -0.3, look: -0.3, L: 'hip', R: 'hip' }, P(-9.8, 0, -18.4));
      break;
    }
    case 'paint': {
      const dip = f < 334;
      per('neigh', 11, { expr: f < 305 ? 'smile' : 'grin', facing: 0.3, look: -0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'bucket' } }, P(-18.2, 0, -20.4));
      if (!dip) {
        const y = q(painterY(f), 2); per('painter', 13, { expr: 'whistle', facing: -0.3, look: -0.6, L: 'hang', R: 'reach', lift: q(0.4 + 0.3 * Math.sin(f * 0.4), 2), hold: { side: 1, item: 'brush' } }, P(-16.0, y, -21.0), { blob: false, ground: y });
        per('boss', 9, { expr: f >= 384 ? 'smug' : 'smile', facing: 0.3, look: 0.4, L: 'hang', R: f >= 384 ? 'cheek' : 'hip' }, P(-14.6, 0, -18.8));
      }
      break;
    }
    case 'groan': {
      const shrug = f >= 540;
      per('boss', 9, { expr: f < 505 ? 'nervous' : shrug ? 'whistle' : 'smug', facing: f < 505 ? -0.4 : 0.1, look: f < 505 ? -0.7 : 0.2, L: shrug ? 'hip' : 'hang', R: 'hold', hold: { side: 1, item: 'clipboard' } }, P(-7.9, 0, -10.6));
      break;
    }
    case 'lunch': {
      const alarm = f >= 630;
      per('worker', 7, { expr: alarm ? 'shock' : 'calm', facing: alarm ? -0.5 : 0.2, look: alarm ? -0.7 : 0.3, L: 'hang', R: 'hold', hold: { side: 1, item: 'sandwich' } }, P(-2.4, 0, 10.0));
      per('neigh', 11, { expr: alarm ? 'shock' : 'smile', facing: alarm ? -0.5 : 0.3, look: alarm ? -0.7 : 0.4, L: 'hang', R: 'hang', ...(alarm ? {} : run(f, 11, 0.08)) }, P(-4.2 + (alarm ? 0 : (f - 630) * 0.006), 0, 9.0));
      break;
    }
    case 'burst': {
      if (f >= 700) { const w = waveAt(f); per('worker', 7, { expr: 'shock', facing: 0, look: 0, L: 'up', R: 'up', ...run(f, 7, 0.3) }, P(-0.9, 0, w.z + 5.4 + (f - 700) * 0.03)); }
      break;
    }
    case 'race': {
      const w = waveAt(f), off = clamp((f - 790) / 40, 0, 1);
      per('neigh', 11, { expr: 'shock', facing: -0.3, look: 0, L: 'up', R: 'hang', ...run(f, 11, 0.32) }, P(0.6 - off * 5, 0, w.z + 6.2));
      per('newsboy', 3, { expr: 'shock', facing: 0.3, look: 0, L: 'hang', R: 'up', ...run(f, 3, 0.32) }, P(1.8 - off * 7, 0, w.z + 6.8));
      break;
    }
    case 'court': {
      const ex = f >= 963, hit = f >= 1036;
      per('boss', 9, { expr: hit ? 'shock' : ex ? 'whistle' : 'smug', facing: 0.2, look: hit ? -0.4 : 0.3, L: hit ? 'hang' : 'hip', R: hit ? 'temple' : ex ? 'point' : 'hip' }, P(CX + 1.3, 0, -1.9));
      per('judge', 15, { expr: f >= 1013 ? 'stern' : 'neutral', facing: 0, look: f >= 1013 ? 0 : 0.3, L: 'hang', R: f >= 1013 ? (f >= 1030 && f < 1036 ? 'up' : 'hold') : 'hang', hold: f >= 1013 ? { side: 1, item: 'gavel' } : undefined }, P(CX - 0.1, 1.0, -4.6), { blob: false, ground: 1.0 });
      break;
    }
    case 'sweet': {
      const smell = f >= 1159;
      per('local2', 17, { expr: smell ? 'sniff' : 'calm', facing: 0.3, look: 0.2, L: 'hang', R: smell ? 'cheek' : 'hang', headTilt: smell ? -8 : 0 }, P(-3.4, 0, 1.4));
      per('local1', 19, { expr: f >= 1123 ? 'grin' : 'smile', facing: -0.3, look: -0.3, L: 'hang', R: f >= 1123 ? 'point' : 'hang' }, P(-2.2, 0, 0.8));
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
  const w = waveAt(f);
  switch (S.id) {
    case 'hook':
      fx1('yr', 6, 60, (p, t) => T.fxTitle(p, t, '1919'), P(-3.9, 2.0, 3.2), 1.0, { order: 8 });
      loop('go', 0, 169, 24, T.fxGoo, P(-2.8, 0, w.z + 2.6), 2.4, { order: 3 });
      fx1('dr', 108, 140, T.fxDrop, P(-3.55, 0.45, 4.6), 0.5, { order: 8 });
      break;
    case 'tank': fx1('ga', 232, 289, T.fxGallons, P(-7.0, 5.3, -9.2), 1.4, { order: 8 }); break;
    case 'groan':
      loop('gr', 443, 500, 30, T.fxGroan, P(-16.5, 5.0, -22), 4.5, { order: 8 });
      loop('rv', 450, 500, 25, T.fxRivets, P(-14.5, 1.0, -18.5), 3, { order: 7 });
      fx1('ck', 508, 577, T.fxCheck, P(-6.9, 0.55, -9.9), 0.62, { order: 8 });
      break;
    case 'lunch':
      loop('tw', 590, 630, 40, T.fxTwinkle, P(-1.8, 2.6, 9.6), 0.3, { order: 8 });
      loop('sh', 630, 640, 10, T.fxShake, P(-3.2, 0.4, 9.6), 1.0, { order: 8 });
      break;
    case 'burst':
      fx1('bu', 642, 664, (p, t) => T.fxGoo(p, t), P(-16, 4, -18), 6, { order: 7 });
      if (w) loop('go', 650, 757, 24, T.fxGoo, f < 700 ? P(-12, 0, w.z + 2.6) : P(-2.8, 0, w.z + 2.6), f < 700 ? 5 : 2.4, { order: 3 });
      fx1('rl', 707, 757, T.fxRuler, P(-5.0, 0, w ? w.z + 2.6 : 0), 2.0, { order: 8 });
      break;
    case 'race': {
      const c = raceCam(f);
      loop('go', 757, 852, 20, T.fxGoo, P(-2.8, 0, w.z + 2.6), 2.4, { order: 3 });
      fx1('sp', 790, 852, T.fxSpeed, P(c.pos[0] - 1.71, 1.9, c.pos[2] - 2.72), 0.6, { order: 9 });
      break;
    }
    case 'court':
      fx1('bo', 963, 1013, T.fxBomb, P(CX + 0.1, 1.5, -1.4), 0.7, { order: 8 });
      fx1('st', 1036, 1060, (p, t) => T.fxStamp(p, t, 'LIABLE'), P(CX + 0.15, 1.15, -0.9), 0.55, { order: 9 });
      break;
    case 'sweet': loop('sm', 1100, 1221, 50, T.fxSmell, P(-2.9, 0, 0.6), 0.9, { order: 7 }); break;
  }
  return out;
};
