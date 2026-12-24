// "Balto & Togo" - shot plan timed to the Kokoro am_michael voice (44.8 s, 30 fps, 1344 frames; end card added after)
// Phrases: 5-45 "In 1925," | 58-87 "the town of Nome," | 98-219 "...cut off by winter when a deadly disease hit the children." |
// 232-313 "The only medicine was six hundred miles away." | 326-413 "No roads, and no planes that could fly in the storm." |
// 425-459 "So they sent dogs." | 471-596 "Twenty teams of sled dogs ran a relay through blizzards and forty below," |
// 612-661 "passing the serum paw to paw." | 673-752 "The hardest stretch fell to a little husky named Togo." |
// 766-795 "At twelve years old," | 809-920 "he led his team two hundred sixty miles across cracking sea ice." |
// 932-1049 "But the last fifty miles into town went to a dog named Balto." | 1061-1093 "And when the serum arrived," |
// 1108-1180 "it was Balto who got the headlines, the movie," | 1191-1227 "and a statue in New York." |
// 1244-1276 "Togo did the most." | 1289-1324 "Balto got the fame."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1344;
const CX = 300, FX0 = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 57, light: 'dusk' },
  { id: 'nome', a: 58, b: 97, light: 'dusk' },
  { id: 'cutoff', a: 98, b: 231, light: 'dusk' },
  { id: 'medicine', a: 232, b: 325, light: 'dusk' },
  { id: 'noplane', a: 326, b: 424, light: 'storm' },
  { id: 'sentdogs', a: 425, b: 470, light: 'snowday' },
  { id: 'relay', a: 471, b: 611, light: 'storm' },
  { id: 'handoff', a: 612, b: 672, light: 'snowday' },
  { id: 'togo', a: 673, b: 765, light: 'snowday' },
  { id: 'oldtogo', a: 766, b: 808, light: 'snowday' },
  { id: 'seaice', a: 809, b: 931, light: 'storm' },
  { id: 'balto', a: 932, b: 1060, light: 'dusk' },
  { id: 'arrived', a: 1061, b: 1107, light: 'dusk' },
  { id: 'headlines', a: 1108, b: 1190, light: 'day' },
  { id: 'statue', a: 1191, b: 1243, light: 'day' },
  { id: 'most', a: 1244, b: 1288, light: 'day' },
  { id: 'fame', a: 1289, b: 1343, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 180, fogFar: 2200, sat: 1.02, glint: '#fff', waterDeep: '#8ab0c4', waterShal: '#cfe4ee', vig: 0.46, shadowExt: 16 };
export const LIGHTS = {
  dusk: { ...base, az: 205, el: 16, sky: '#9fb0cc', ground: '#5a6a80', hemi: 1.3, sun: '#ffd6a6', sunI: 1.2, fog: '#8ea2c0', skyTop: '#5a6e94', skyHor: '#cdb0a0', gain: '#eae2f0', sat: 1.0, vig: 0.52 },
  storm: { ...base, az: 150, el: 30, sky: '#c6ced6', ground: '#8a94a0', hemi: 1.45, sun: '#e8ecf0', sunI: 0.9, fog: '#c2cad4', skyTop: '#aab4c0', skyHor: '#cfd6de', gain: '#eef2f6', sat: 0.9, vig: 0.5 },
  snowday: { ...base, az: 150, el: 48, sky: '#cfe2f0', ground: '#9aa8b4', hemi: 1.6, sun: '#fff6ea', sunI: 1.55, fog: '#d4e2ee', skyTop: '#aaccea', skyHor: '#e2eef6', gain: '#fbfdff', sat: 1.04, vig: 0.44 },
  day: { ...base, az: 150, el: 56, sky: '#bfe0ec', ground: '#8a9a7a', hemi: 1.6, sun: '#fff4dc', sunI: 1.7, fog: '#cfe4ea', skyTop: '#8ec2e0', skyHor: '#dff0f2', gain: '#fff8ec', sat: 1.08, vig: 0.42 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places / cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(6, 12, 28), look: P(0, 8, -18), fov: 54 }, { f: 57, pos: P(4, 11.5, 25), look: P(0, 8, -18), fov: 53 }],
  nome: [{ f: 58, pos: P(1, 9, 19), look: P(-3, 6.5, -18), fov: 50 }, { f: 97, pos: P(0, 8.7, 17.5), look: P(-3, 6.5, -18), fov: 49 }],
  cutoff: [{ f: 98, pos: P(-30, 6, 7.5), look: P(-30, 4, -3), fov: 44 }, { f: 231, pos: P(-30, 5.8, 6.5), look: P(-30, 3.9, -3), fov: 43 }],
  medicine: [{ f: 232, pos: P(-4, 9, 12), look: P(-20, 5, -30), fov: 56 }, { f: 325, pos: P(-5, 9.4, 10), look: P(-20, 5.3, -30), fov: 55 }],
  noplane: [{ f: 326, pos: P(26, 6, 17), look: P(25, 3, 4), fov: 50 }, { f: 424, pos: P(26, 5.8, 15.5), look: P(25, 2.9, 4), fov: 49 }],
  sentdogs: [{ f: 425, pos: P(CX + 7, 8, 24), look: P(CX + 2, 4, 2), fov: 54 }, { f: 470, pos: P(CX + 6, 7.7, 22), look: P(CX + 2, 4, 2), fov: 53 }],
  relay: [{ f: 471, pos: P(CX + 13, 7, 21), look: P(CX + 2, 4, 2), fov: 53 }, { f: 611, pos: P(CX + 11, 7.3, 18.5), look: P(CX + 2, 3.9, 2), fov: 52 }],
  handoff: [{ f: 612, pos: P(CX + 11, 4.6, 10), look: P(CX + 8, 2.6, 2), fov: 46 }, { f: 672, pos: P(CX + 10.4, 4.5, 9), look: P(CX + 8, 2.5, 2), fov: 45 }],
  togo: [{ f: 673, pos: P(CX - 5, 4, 11), look: P(CX + 1, 2.2, 2), fov: 46 }, { f: 765, pos: P(CX - 4.4, 3.9, 10), look: P(CX + 1, 2.2, 2), fov: 45 }],
  oldtogo: [{ f: 766, pos: P(CX - 4, 3.6, 9.5), look: P(CX + 1, 2.1, 2), fov: 44 }, { f: 808, pos: P(CX - 3.6, 3.5, 8.8), look: P(CX + 1, 2.1, 2), fov: 43 }],
  seaice: [{ f: 809, pos: P(CX + 13, 3, 18), look: P(CX + 1, 2.4, -4), fov: 55 }, { f: 931, pos: P(CX + 11, 3.2, 16), look: P(CX + 1, 2.5, -4), fov: 54 }],
  balto: [{ f: 932, pos: P(7, 7, 24), look: P(-1, 4, 8), fov: 53 }, { f: 1060, pos: P(5, 6.6, 21), look: P(-1, 3.8, 8), fov: 52 }],
  arrived: [{ f: 1061, pos: P(2, 5, 18), look: P(-3, 3.2, 8), fov: 48 }, { f: 1107, pos: P(1.4, 4.9, 16.5), look: P(-3, 3.1, 8), fov: 47 }],
  headlines: [{ f: 1108, pos: P(590, 4.5, 16), look: P(590, 2.6, 7), fov: 46 }, { f: 1190, pos: P(590, 4.4, 14.5), look: P(590, 2.6, 7), fov: 45 }],
  statue: [{ f: 1191, pos: P(FX0, 5, 14), look: P(FX0, 8.2, -6), fov: 50 }, { f: 1243, pos: P(FX0, 5.4, 12.5), look: P(FX0, 8.6, -6), fov: 49 }],
  most: [{ f: 1244, pos: P(FX0 + 9, 2.6, 14), look: P(FX0 + 7, 1.6, 6), fov: 46 }, { f: 1288, pos: P(FX0 + 8.6, 2.6, 13), look: P(FX0 + 7, 1.6, 6), fov: 45 }],
  fame: [{ f: 1289, pos: P(FX0 + 7, 7, 23), look: P(FX0 + 2, 5, 0), fov: 56 }, { f: 1343, pos: P(FX0 + 6, 7.3, 21), look: P(FX0 + 2, 5.2, 0), fov: 55 }],
};
const cuts = [425, 673, 809, 932, 1108, 1244];
const KICKS = cuts.map((f) => ({ f, a: 0.008 }));
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const a of cuts) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = {
  hook: P(0, 7, -18), nome: P(-3, 6, -18), cutoff: P(-30, 4, -3), medicine: P(-20, 5, -30), noplane: P(25, 3, 4),
  sentdogs: P(CX + 3, 3, 2), relay: P(CX + 3, 3, 2), handoff: P(CX + 8, 2.5, 2), togo: P(CX + 1, 2, 2), oldtogo: P(CX + 1, 2, 2),
  seaice: P(CX + 2, 2.5, 0), balto: P(0, 3.5, 8), arrived: P(-3, 3, 8), headlines: P(590, 2.6, 7), statue: P(FX0, 8, -6),
  most: P(FX0 + 7, 1.6, 6), fame: P(FX0 + 1, 5, -4),
};
const SHARP = { hook: 9, nome: 10, medicine: 9, sentdogs: 10, relay: 10, seaice: 10, balto: 10, statue: 11, fame: 10 };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: SHARP[S.id] ?? 13, near: 1 }; };

// ---------- world ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0], rain: 0 }; };

// ---------- actors (mushers; dogs + sleds are world geometry) ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], ...extra }));
  const bob = q(Math.abs(Math.sin(f * 0.5)) * 0.2, 3);
  switch (S.id) {
    case 'sentdogs': case 'relay': case 'handoff': case 'seaice':  // musher riding the trail sled (runs toward -x)
      put('mush', { facing: -0.35, look: -0.35, expr: 'stern', L: 'hold', R: 'hold', seed: 3, bob }, P(CX + 10, 1.1, 2), { s: 0.92 });
      break;
    case 'balto': case 'arrived':  // musher riding the town sled (runs toward +x)
      put('mush', { facing: 0.35, look: 0.35, expr: 'stern', L: 'hold', R: 'hold', seed: 3, bob }, P(-8, 1.1, 8), { s: 0.92 });
      if (S.id === 'arrived') put('mush2', { facing: -0.2, look: -0.2, expr: 'awe', L: 'up', R: 'wave', seed: 5 }, P(-2, 0, 6), { s: 1.0 });  // a townsperson greeting
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 12, 57, (p, t) => T.fxTitle(p, t, '1925', '#ffd23a', 100), AT(P(0, 14, -16), 3.2), 3.2, { order: 9 }); break;
    case 'medicine': fx1('tg', 240, 320, (p, t) => T.fxTag(p, t, '600 MILES'), AT(P(-16, 9, -26), 2.0), 2.0, { order: 9 }); break;
    case 'relay': fx1('tg', 480, 600, (p, t) => T.fxTag(p, t, '674 MILES'), AT(P(CX + 2, 10, 2), 2.0), 2.0, { order: 9 }); break;
    case 'togo': fx1('ti', 700, 765, (p, t) => T.fxTitle(p, t, 'TOGO', '#ffd23a', 86), AT(P(CX + 1, 6, 2), 2.4), 2.4, { order: 9 }); break;
    case 'seaice': fx1('st', 820, 931, (p, t) => T.fxStamp(p, t, '260 MILES'), AT(P(CX + 1, 7, 0), 2.1), 2.0, { order: 9 }); break;
    case 'balto': fx1('ti', 1000, 1060, (p, t) => T.fxTitle(p, t, 'BALTO', '#ffd23a', 82), AT(P(0, 9, 8), 2.4), 2.4, { order: 9 }); break;
    case 'headlines': fx1('st', 1116, 1190, (p, t) => T.fxStamp(p, t, 'HERO DOG'), AT(P(590, 6, 7), 2.0), 2.0, { order: 9 }); break;
    case 'statue': fx1('tg', 1197, 1243, (p, t) => T.fxTag(p, t, 'NEW YORK'), AT(P(FX0, 13, -6), 2.0), 2.0, { order: 9 }); break;
    case 'most': fx1('tg', 1250, 1288, (p, t) => T.fxTag(p, t, 'THE REAL HERO'), AT(P(FX0 + 7, 5, 6), 1.8), 1.8, { order: 9 }); break;
    case 'fame': fx1('st', 1295, 1343, (p, t) => T.fxStamp(p, t, 'TOGO DID IT'), AT(P(FX0 + 2, 11, -2), 2.1), 2.1, { order: 9 }); break;
  }
  return out;
};
