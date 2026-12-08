// "Timothy Dexter" — shot plan timed to the Kokoro am_michael voice (42.2 s, 30 fps, 1266 frames; end card added after)
// Phrase frames: 5-102 "Rivals kept giving one man terrible business advice." | 114-156 "And it kept making him rich." |
// 177-331 "Timothy Dexter was a Massachusetts merchant who got rich on worthless war money." | 345-444 "His rivals told him to ship warming pans
// to the tropics." | 456-474 "He did." | 486-568 "The islanders used them as ladles for molasses," | 578-605 "and bought every one." |
// 627-691 "So they told him to ship coal to Newcastle," | 701-741 "a coal mining town." | 753-826 "His coal arrived in the middle of a
// miners' strike." | 843-874 "Or so he claimed." | 895-941 "He called himself Lord Dexter," | 954-1022 "and wrote a book with no punctuation
// at all." | 1036-1072 "When readers complained," | 1083-1149 "he added a page of punctuation at the back." | 1165-1247 "And told them to pepper and
// salt it as they pleased."
// The warming-pan and coal tales come mostly from Dexter's own boasts; the script flags this with "Or so he claimed."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1266;
export const SHOTS = [
  { id: 'hook', a: 0, b: 176, light: 'day' },
  { id: 'intro', a: 177, b: 344, light: 'day' },
  { id: 'pans', a: 345, b: 455, light: 'day' },
  { id: 'did', a: 456, b: 485, light: 'day' },
  { id: 'island', a: 486, b: 626, light: 'tropic' },
  { id: 'coal', a: 627, b: 700, light: 'day' },
  { id: 'town', a: 701, b: 752, light: 'smoky' },
  { id: 'strike', a: 753, b: 842, light: 'smoky' },
  { id: 'claim', a: 843, b: 894, light: 'day' },
  { id: 'lord', a: 895, b: 953, light: 'gold' },
  { id: 'book', a: 954, b: 1035, light: 'study' },
  { id: 'gripe', a: 1036, b: 1082, light: 'study' },
  { id: 'punct', a: 1083, b: 1164, light: 'study' },
  { id: 'salt', a: 1165, b: 1265, light: 'study' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 160, el: 40, sky: '#d8e8f4', ground: '#8a7a5a', hemi: 1.25, sun: '#fff4e0', sunI: 2.5, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  tropic: { ...base, az: 150, el: 60, sky: '#e0f0f4', ground: '#c8b080', hemi: 1.3, sun: '#fff0c8', sunI: 2.8, fog: '#d8f0f4', skyTop: '#1e8ad8', skyHor: '#c8ecf4', gain: '#fff8e8', sat: 1.2,
    waterDeep: '#1a7a9a', waterShal: '#4ac8c8' },
  smoky: { ...base, az: 210, el: 30, sky: '#c0bcb4', ground: '#6a645c', hemi: 1.45, sun: '#f0e4d0', sunI: 1.6, fog: '#a8a49c', skyTop: '#7a7a7c', skyHor: '#bab4aa', gain: '#f4eee4', sat: 0.82, vig: 0.34,
    fogNear: 60, fogFar: 600, waterDeep: '#3a4a50', waterShal: '#5a6a6a', glint: '#c8ccc8' },
  gold: { ...base, az: 230, el: 26, sky: '#f0dcc0', ground: '#8a7a5a', hemi: 1.2, sun: '#ffe0a8', sunI: 2.6, fog: '#f0d8b8', skyTop: '#4a7ac8', skyHor: '#f4dcb8', gain: '#fff0d8', sat: 1.15 },
  study: { ...base, az: 120, el: 50, sky: '#f0d8b0', ground: '#6a4a2a', hemi: 1.55, sun: '#ffe0b0', sunI: 1.3, fog: '#e8d0a8', skyTop: '#5a6a9a', skyHor: '#e8d0a8', gain: '#fff0d8', vig: 0.36 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const IX = 400, NX = 800, MX = -300, SX = -600;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0.8, 1.6, 6.4), look: P(0.3, 1.5, -1), fov: 48 }, { f: 110, pos: P(0.7, 1.6, 5.6), look: P(0.3, 1.5, -1), fov: 46 }, { f: 176, pos: P(0.6, 1.7, 5.0), look: P(0.4, 1.7, -1), fov: 46 }],
  intro: [{ f: 177, pos: P(2.0, 1.5, 5.4), look: P(0.3, 1.7, -3), fov: 50 }, { f: 344, pos: P(1.8, 1.55, 4.6), look: P(0.3, 1.7, -3), fov: 46 }],
  pans: [{ f: 345, pos: P(-1.2, 1.6, 5.0), look: P(-1.0, 1.6, -1), fov: 46 }, { f: 455, pos: P(-1.2, 1.6, 4.4), look: P(-1.0, 1.7, -1), fov: 44 }],
  did: [{ f: 456, pos: P(-2.8, 1.5, 2.6), look: P(-5.4, 1.4, -4.6), fov: 46, ease: 'easeOut' }, { f: 485, pos: P(-2.6, 1.6, 2.2), look: P(-5.4, 1.6, -4.6), fov: 44 }],
  island: [{ f: 486, pos: P(IX + 5.6, 1.6, 12.0), look: P(IX + 5.8, 1.5, 3.5), fov: 48 }, { f: 626, pos: P(IX + 5.7, 1.6, 11.0), look: P(IX + 5.8, 1.5, 3.5), fov: 46 }],
  coal: [{ f: 627, pos: P(-1.2, 1.6, 4.6), look: P(-1.0, 1.6, -1), fov: 44 }, { f: 700, pos: P(-1.1, 1.6, 4.2), look: P(-1.0, 1.7, -1), fov: 44 }],
  town: [{ f: 701, pos: P(NX - 16, 5, 4), look: P(NX - 6, 9, -70), fov: 48 }, { f: 752, pos: P(NX - 15, 4.4, 2), look: P(NX - 6, 9, -70), fov: 48 }],
  strike: [{ f: 753, pos: P(NX, 1.6, 6.0), look: P(NX, 1.5, 0), fov: 50 }, { f: 842, pos: P(NX, 1.6, 5.6), look: P(NX, 1.6, 0), fov: 50 }],
  claim: [{ f: 843, pos: P(1.0, 1.7, 3.4), look: P(0.4, 1.7, 0.2), fov: 44, ease: 'easeOut' }, { f: 894, pos: P(0.9, 1.75, 2.8), look: P(0.4, 1.8, 0.2), fov: 42 }],
  lord: [{ f: 895, pos: P(MX + 1.3, 1.2, 8.0), look: P(MX + 0.3, 3.2, -8), fov: 52 }, { f: 953, pos: P(MX + 1.2, 1.3, 7.2), look: P(MX + 0.3, 3.4, -8), fov: 50 }],
  book: [{ f: 954, pos: P(SX + 0.4, 1.6, 2.6), look: P(SX, 1.3, -2), fov: 46 }, { f: 1035, pos: P(SX + 0.4, 1.6, 2.0), look: P(SX, 1.4, -2), fov: 44 }],
  gripe: [{ f: 1036, pos: P(SX + 2.6, 1.6, 2.8), look: P(SX + 1.6, 1.5, -0.4), fov: 44, ease: 'easeOut' }, { f: 1082, pos: P(SX + 2.5, 1.6, 2.4), look: P(SX + 1.6, 1.6, -0.4), fov: 42 }],
  punct: [{ f: 1083, pos: P(SX + 0.3, 1.6, 2.8), look: P(SX, 1.4, -2), fov: 48 }, { f: 1164, pos: P(SX + 0.3, 1.6, 2.2), look: P(SX, 1.5, -2), fov: 46 }],
  salt: [{ f: 1165, pos: P(SX + 0.5, 1.6, 1.6), look: P(SX, 1.6, -2.4), fov: 46 }, { f: 1265, pos: P(SX + 0.4, 1.65, 0.9), look: P(SX, 1.7, -2.4), fov: 44 }],
};
const KICKS = [{ f: 114, a: 0.006 }, { f: 583, a: 0.008 }, { f: 856, a: 0.008 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[177, 0.3], [486, 0.5], [627, 0.3], [701, 0.5], [895, 0.5], [954, 0.4]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0.4, 1.6, 0.5), intro: P(0.6, 1.6, 0.4), pans: P(-1.0, 1.6, 0.3), did: P(-3.6, 1.4, -1.6), island: P(IX + 5.6, 1.4, 4.2), coal: P(-1.0, 1.6, 0.3), town: P(NX - 8, 10, -70),
  strike: P(NX + 0.2, 1.5, 0.6), claim: P(0.4, 1.7, 0.6), lord: P(MX + 0.6, 1.6, 3.6), book: P(SX + 0.3, 1.4, -1.8), gripe: P(SX + 1.6, 1.5, -0.3), punct: P(SX + 0.3, 1.4, -1.6), salt: P(SX, 1.6, -2.3) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { town: 4 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f); return { helmet: null, sails: S.id === 'did' ? smooth(ramp(f, 462, 485)) : 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const nod = (f, a, b) => (f >= a && f < b ? q(Math.sin((f - a) * 0.5) * 4, 0) : 0);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      const rich = f >= 114;
      per('rival1', 3, { expr: rich ? 'shock' : 'smug', facing: 0.4, look: 0.6, L: 'hang', R: rich ? 'temple' : 'point' }, P(-1.1, 0, 0.2));
      per('dexter', 5, { expr: rich ? 'grin' : 'smile', facing: 0, look: f < 60 ? -0.5 : 0.5, L: rich ? 'up' : 'hang', R: rich ? 'up' : 'hold', hold: rich ? undefined : { side: 1, item: 'cane' }, headTilt: nod(f, 30, 100) }, P(0.4, 0, 0.6));
      per('rival2', 7, { expr: rich ? 'awe' : 'smug', facing: -0.4, look: -0.6, L: rich ? 'temple' : 'point', R: 'hang' }, P(1.9, 0, 0.0));
      break;
    }
    case 'intro': case 'claim': {
      const wink = S.id === 'claim';
      per('dexter', 5, { expr: wink ? 'smug' : f >= 296 ? 'grin' : 'proud', facing: 0.1, look: wink ? 0.3 : 0.2, L: 'hip', R: wink ? 'thumb' : 'hold', hold: wink ? undefined : { side: 1, item: 'cane' } }, P(0.4, 0, 0.6));
      if (wink) per('rival1', 3, { expr: 'squint', facing: 0.4, look: 0.6, L: 'cross', R: 'cross' }, P(-0.9, 0, -0.2));
      break;
    }
    case 'pans': case 'coal': {
      const laugh = S.id === 'coal';
      per('rival1', 3, { expr: laugh ? 'laugh' : 'smug', facing: 0.3, look: 0.4, L: 'hang', R: laugh ? 'belly' : 'point' }, P(-1.8, 0, 0.2));
      per('rival2', 7, { expr: laugh ? 'laugh' : 'grin', facing: -0.3, look: -0.4, L: 'hang', R: laugh ? 'belly' : 'thumb' }, P(-0.2, 0, 0.1));
      break;
    }
    case 'did': per('dexter', 5, { expr: 'grin', facing: -0.3, look: -0.5, L: 'hang', R: 'salute' }, P(-3.4, 0, -1.4)); break;
    case 'island': {
      const sold = f >= 578;
      per('trader1', 9, { expr: f >= 520 ? 'grin' : 'awe', facing: 0.3, look: 0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'pan', goo: f >= 540 }, headTilt: q(Math.sin(f * 0.2) * 3, 0) }, P(IX + 4.6, 0, 4.6));
      per('trader2', 11, { expr: sold ? 'grin' : 'smile', facing: -0.3, look: -0.4, L: 'hang', R: sold ? 'thumb' : 'hold', hold: sold ? undefined : { side: 1, item: 'pan' } }, P(IX + 6.9, 0, 4.8));
      break;
    }
    case 'strike': {
      const paid = f >= 790;
      per('miner1', 13, { expr: 'angry', facing: 0.3, look: 0.3, L: 'hang', R: 'hold', hold: { side: 1, item: 'strike' } }, P(NX - 1.3, 0, -0.4));
      per('miner2', 15, { expr: 'stubborn', facing: 0.2, look: 0.2, L: 'cross', R: 'cross' }, P(NX - 0.6, 0, -1.2));
      per('buyer', 17, { expr: paid ? 'grin' : 'nervous', facing: 0.4, look: 0.5, L: 'hang', R: paid ? 'reach' : 'hold', lift: 0, hold: paid ? { side: 1, item: 'moneybag' } : { side: 1, item: 'moneybag' } }, P(NX + 0.2, 0, 0.6));
      per('dexter', 5, { expr: paid ? 'grin' : 'smile', facing: -0.4, look: -0.5, L: 'hip', R: paid ? 'up' : 'hold', hold: paid ? undefined : { side: 1, item: 'cane' } }, P(NX + 1.0, 0, 1.6));
      break;
    }
    case 'lord': per('dexter', 5, { expr: 'proud', facing: 0, look: 0.1, L: 'hip', R: 'up', headTilt: -4 }, P(MX + 0.6, 0, 3.4)); break;
    case 'book': per('dexter', 5, { expr: f >= 1022 ? 'grin' : 'squint', facing: 0, look: 0.3, L: 'hang', R: 'reach', lift: q(0.0 + 0.06 * Math.sin(f * 0.9), 2), hold: { side: 1, item: 'quill' }, hat: false }, P(SX, 0, -2.5)); break;
    case 'gripe': per('reader', 19, { expr: 'angry', facing: -0.3, look: -0.4, L: 'hang', R: 'lift', hold: { side: 1, item: 'book' } }, P(SX + 1.6, 0, -0.4)); break;
    case 'punct': per('dexter', 5, { expr: 'proud', facing: 0, look: 0.2, L: 'hip', R: 'thumb', hat: false }, P(SX, 0, -2.5)); break;
    case 'salt': {
      const sh = q(Math.sin(f * 0.9) * 0.15 + 0.2, 2);
      per('dexter', 5, { expr: 'grin', facing: 0, look: 0, L: 'reach', R: 'reach', lift: sh, hold: { side: 1, item: 'salt' }, hold2: { side: -1, item: 'pepper' }, hat: false }, P(SX, 0, -2.5));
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
    case 'hook': loop('co', 114, 177, 40, T.fxCoins, P(0.4, 0.2, 1.4), 1.1, { order: 8 }); break;
    case 'intro':
      fx1('ti', 182, 260, (p, t) => T.fxTitle(p, t, 'TIMOTHY DEXTER', '#ffd23a', 56), P(1.52, 1.25, 3.05), 0.55, { order: 8 });
      fx1('mo', 290, 345, T.fxMoney, P(1.52, 0.85, 3.05), 0.55, { order: 8 });
      break;
    case 'pans': fx1('id', 352, 456, (p, t) => T.fxIdea(p, t, 'pans'), P(-1.0, 1.6, 0.8), 0.55, { order: 8 }); break;
    case 'island': fx1('so', 583, 627, (p, t) => T.fxStamp(p, t, 'SOLD OUT'), P(IX + 5.4, 0.6, 6.0), 0.7, { order: 9 }); break;
    case 'coal':
      fx1('id', 640, 701, (p, t) => T.fxIdea(p, t, 'coal'), P(-1.0, 1.6, 0.6), 0.55, { order: 8 });
      break;
    case 'town': for (const [i, [x, y, z]] of [[NX - 30, 26, -72], [NX + 14, 30, -72], [NX + 34, 24, -72], [NX - 46, 22, -72]].entries()) loop('sm' + i, 701, 753, 40 + i * 5, T.fxSmoke, P(x, y - 1, z), 9, { order: 1 }); break;
    case 'strike': loop('co', 795, 843, 40, T.fxCoins, P(NX + 0.8, 0.3, 2.0), 0.7, { order: 8 }); break;
    case 'claim': fx1('al', 856, 895, (p, t) => T.fxStamp(p, t, 'ALLEGEDLY'), P(0.62, 0.9, 1.9), 0.42, { order: 9 }); break;
    case 'lord': fx1('bn', 900, 954, (p, t) => T.fxBanner(p, t, 'LORD DEXTER'), P(MX + 1.05, 2.0, 4.6), 0.8, { order: 8 }); break;
    case 'book': fx1('pg', 990, 1036, T.fxPage, P(SX + 0.62, 0.86, -1.3), 0.44, { order: 8 }); break;
    case 'gripe': fx1('hu', 1050, 1083, (p, t) => T.fxHuh(p, t, '?!'), P(SX + 2.0, 1.4, 0.1), 0.38, { order: 8 }); break;
    case 'punct': fx1('pu', 1088, 1165, T.fxPunct, P(SX + 0.5, 0.86, -1.3), 0.5, { order: 8 }); break;
    case 'salt': loop('sp', 1170, 1266, 60, T.fxSprinkle, P(SX, 0.4, -1.2), 0.9, { order: 8 }); break;
  }
  return out;
};
