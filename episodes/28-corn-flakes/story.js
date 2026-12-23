// "Corn Flakes" - shot plan timed to the Kokoro am_michael voice (42.7 s, 30 fps, 1281 frames; end card added after)
// Phrases: 5-147 hook "invented by accident, from a pot of wheat somebody forgot about" | 168-205 "In the eighteen nineties," |
// 216-301 "two brothers ran a health spa in Battle Creek, Michigan." | 314-464 "Doctor John Kellogg and his brother Will boiled wheat to make a soft bread for patients." |
// 484-553 "One day they left a batch sitting out for hours," | 564-588 "and it went stale." | 603-631 "Instead of tossing it," |
// 642-694 "they ran it through the rollers anyway." | 716-748 "It didn't come out flat." | 760-794 "It broke into flakes." |
// 807-832 "They toasted them," | 841-888 "and the patients loved the crunch." | 909-970 "Will switched to corn, which was crispier," |
// 978-1005 "and started a company." | 1019-1069 "To boost sales, he added sugar." | 1091-1128 "His brother hated sugar," |
// 1140-1201 "and the fight over it tore the family apart." | 1213-1262 "That is how we got corn flakes."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1281;
const CX = 300, DX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 167, light: 'studio' },
  { id: 'era', a: 168, b: 301, light: 'kitchen' },
  { id: 'boil', a: 302, b: 483, light: 'kitchen' },
  { id: 'sit', a: 484, b: 601, light: 'kitchen' },
  { id: 'toss', a: 602, b: 641, light: 'kitchen' },
  { id: 'roll', a: 642, b: 715, light: 'kitchen' },
  { id: 'flakes', a: 716, b: 832, light: 'kitchen' },
  { id: 'patients', a: 833, b: 908, light: 'dining' },
  { id: 'corn', a: 909, b: 1018, light: 'kitchen' },
  { id: 'sugar', a: 1019, b: 1090, light: 'kitchen' },
  { id: 'john', a: 1091, b: 1139, light: 'kitchen' },
  { id: 'feud', a: 1140, b: 1212, light: 'dim' },
  { id: 'today', a: 1213, b: 1280, light: 'studio' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2200, sat: 1.05, glint: '#fff', waterDeep: '#caa', waterShal: '#edc', vig: 0.4, shadowExt: 14 };
export const LIGHTS = {
  studio: { ...base, az: 150, el: 48, sky: '#efe2c6', ground: '#8a6a44', hemi: 1.6, sun: '#fff0d4', sunI: 1.7, fog: '#e8dcc2', skyTop: '#d8c2a0', skyHor: '#f0e6cc', gain: '#fff6e6', sat: 1.08, vig: 0.42 },
  kitchen: { ...base, az: 150, el: 46, sky: '#dfe0d6', ground: '#7a6a50', hemi: 1.55, sun: '#fff0d8', sunI: 1.55, fog: '#d2d0c2', skyTop: '#bcc4c0', skyHor: '#dfe0d2', gain: '#fdf4e2', sat: 1.04, vig: 0.42 },
  dining: { ...base, az: 160, el: 50, sky: '#eae0c8', ground: '#8a7a50', hemi: 1.6, sun: '#fff2d6', sunI: 1.7, fog: '#dcd2b8', skyTop: '#bcd0d8', skyHor: '#ecdcbe', gain: '#fff6e4', sat: 1.1, vig: 0.4 },
  dim: { ...base, az: 140, el: 34, sky: '#b4ac98', ground: '#5a4a34', hemi: 1.2, sun: '#d8c2a0', sunI: 1.1, fog: '#a69a82', skyTop: '#8a7e64', skyHor: '#b0a488', gain: '#efe4cc', sat: 0.93, vig: 0.5 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places / cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(8, 10.5, 20), look: P(-3, 8, 1), fov: 46 }, { f: 167, pos: P(6, 9.5, 16), look: P(-3, 8, 1), fov: 44 }],
  era: [{ f: 168, pos: P(CX + 7, 9.5, 21), look: P(CX - 5, 6, -8), fov: 54 }, { f: 301, pos: P(CX + 6, 9, 19), look: P(CX - 5, 5.8, -8), fov: 53 }],
  boil: [{ f: 302, pos: P(CX - 6, 5, 2), look: P(CX - 12, 3, -3.5), fov: 50 }, { f: 483, pos: P(CX - 6.5, 4.9, 1.2), look: P(CX - 12, 2.9, -3.5), fov: 49 }],
  sit: [{ f: 484, pos: P(CX + 9, 7.5, 7), look: P(CX + 3, 5.5, -6), fov: 54 }, { f: 601, pos: P(CX + 8, 7.2, 6), look: P(CX + 3, 5.3, -6), fov: 53 }],
  toss: [{ f: 602, pos: P(CX + 10, 5.5, 2.5), look: P(CX + 5, 3.8, -3.5), fov: 48 }, { f: 641, pos: P(CX + 9.4, 5.4, 1.8), look: P(CX + 5, 3.7, -3.5), fov: 47 }],
  roll: [{ f: 642, pos: P(CX + 6, 5.6, 3), look: P(CX + 12, 4, -6), fov: 50 }, { f: 715, pos: P(CX + 6.4, 5.5, 2.2), look: P(CX + 12, 3.8, -6), fov: 49 }],
  flakes: [{ f: 716, pos: P(CX + 9, 5.6, 2.5), look: P(CX + 13, 3.6, -6), fov: 47 }, { f: 832, pos: P(CX + 8.6, 5.5, 1.8), look: P(CX + 13, 3.5, -6), fov: 46 }],
  patients: [{ f: 833, pos: P(DX, 6.5, 16), look: P(DX, 3.2, 4), fov: 56 }, { f: 908, pos: P(DX, 6.3, 14.5), look: P(DX, 3, 4), fov: 55 }],
  corn: [{ f: 909, pos: P(CX + 6, 5.6, 2.5), look: P(CX + 11, 4, -5), fov: 50 }, { f: 1018, pos: P(CX + 5.6, 5.5, 1.8), look: P(CX + 11, 3.8, -5), fov: 49 }],
  sugar: [{ f: 1019, pos: P(CX + 8, 6.2, 2.5), look: P(CX + 13, 4.5, -6), fov: 50 }, { f: 1090, pos: P(CX + 7.6, 6, 1.8), look: P(CX + 13, 4.3, -6), fov: 49 }],
  john: [{ f: 1091, pos: P(CX + 7, 5.6, 3), look: P(CX, 3.8, -4), fov: 50 }, { f: 1139, pos: P(CX + 6.4, 5.5, 2.3), look: P(CX, 3.7, -4), fov: 49 }],
  feud: [{ f: 1140, pos: P(CX + 1, 7, 13), look: P(CX, 3.2, -1), fov: 52 }, { f: 1212, pos: P(CX + 1, 6.8, 12), look: P(CX, 3.1, -1), fov: 51 }],
  today: [{ f: 1213, pos: P(3, 10, 22), look: P(-3, 7.5, 1), fov: 50 }, { f: 1280, pos: P(2, 9.6, 20), look: P(-3, 7.3, 1), fov: 49 }],
};
const cuts = [168, 302, 484, 602, 642, 716, 833, 909, 1019, 1091, 1140, 1213];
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
const FOCUS = { hook: P(-3, 8, 1), era: P(CX - 5, 4, -6), boil: P(CX - 13, 4, -4), sit: P(CX + 3, 5, -6), toss: P(CX + 5, 4, -3.5), roll: P(CX + 12, 4, -6),
  flakes: P(CX + 13, 3.6, -6), patients: P(DX, 4, -1), corn: P(CX + 11, 4, -5), sugar: P(CX + 13, 4.5, -6), john: P(CX, 4, -4), feud: P(CX, 4, -1), today: P(-3, 7.5, 1) };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: { hook: 9, flakes: 9, today: 9 }[S.id] ?? 13, near: 1 }; };

// ---------- world ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0], rain: 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], ...extra }));
  switch (S.id) {
    case 'era':  // both brothers in the kitchen
      put('john', { facing: -0.3, look: -0.3, expr: 'neutral', L: 'hip', R: 'hang', seed: 2 }, P(CX - 9, 0, -4), { s: 1.05 });
      put('will', { facing: -0.2, look: -0.3, expr: 'neutral', L: 'hang', R: 'hip', seed: 4 }, P(CX - 3, 0, -4), { s: 1.02 });
      break;
    case 'boil':  // the brothers at the pot
      put('john', { facing: -0.5, look: -0.5, expr: 'neutral', L: 'hang', R: 'reach', seed: 2 }, P(CX - 10, 0, -3), { s: 1.05 });
      put('will', { facing: -0.6, look: -0.6, expr: 'neutral', L: 'hang', R: 'up', seed: 4 }, P(CX - 14, 0, -3), { s: 1.02 });
      break;
    case 'sit':  // Will eyeing the dough as time passes
      put('will', { facing: -0.4, look: -0.5, expr: 'neutral', L: 'hang', R: 'temple', seed: 4 }, P(CX + 6, 0, -3), { s: 1.02 });
      break;
    case 'toss':  // a shrug - almost thrown out
      put('will', { facing: -0.2, look: -0.2, expr: 'weary', L: 'hip', R: 'up', seed: 4 }, P(CX + 5, 0, -3), { s: 1.02 });
      break;
    case 'roll': case 'corn':  // Will at the rollers
      put('will', { facing: -0.4, look: -0.4, expr: S.id === 'corn' ? 'smile' : 'neutral', L: 'hang', R: 'reach', seed: 4 }, P(CX + 9, 0, -4), { s: 1.02 });
      break;
    case 'flakes':  // Will amazed at the flakes
      put('will', { facing: -0.4, look: -0.4, expr: 'awe', L: 'hang', R: 'temple', seed: 4 }, P(CX + 9, 0, -4), { s: 1.02 });
      break;
    case 'patients': {  // patients eating, facing the camera at the near side of the table
      const who = ['pat1', 'pat2', 'pat3'], bx = [-3.5, 0, 3.5];
      for (let i = 0; i < 3; i++) { const bob = Math.sin(f * 0.3 + i * 2) * 0.03;
        put(who[i], { facing: 0.1, look: 0.1, expr: 'smile', L: 'hip', R: 'belly', seed: 5 + i, bob }, P(DX + bx[i], 0, 4), { s: 0.98 }); }
      break;
    }
    case 'sugar':  // Will pours sugar
      put('will', { facing: -0.4, look: -0.4, expr: 'smile', L: 'hang', R: 'up', seed: 4 }, P(CX + 9.5, 0, -4), { s: 1.02 });
      break;
    case 'john':  // John, furious about the sugar
      put('john', { facing: -0.1, look: -0.1, expr: 'weary', L: 'hip', R: 'hip', seed: 2 }, P(CX, 0, -4), { s: 1.06 });
      break;
    case 'feud':  // the brothers back-to-back, in open floor
      put('john', { facing: -0.6, look: -0.7, expr: 'weary', L: 'hip', R: 'hang', seed: 2 }, P(CX - 3.2, 0, -1), { s: 1.05 });
      put('will', { facing: 0.6, look: 0.7, expr: 'weary', L: 'hang', R: 'hip', seed: 4 }, P(CX + 3.2, 0, -1), { s: 1.02 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'era': fx1('ti', 176, 250, (p, t) => T.fxTitle(p, t, '1890s', '#ffd23a', 100), AT(P(CX - 5, 10, -8), 3.4), 3.4, { order: 8 }); break;
    case 'sit': fx1('tg', 492, 588, (p, t) => T.fxTag(p, t, 'LEFT FOR HOURS'), AT(P(CX + 3, 8, -6), 1.9), 1.9, { order: 9 }); break;
    case 'flakes': fx1('ti', 762, 832, (p, t) => T.fxTitle(p, t, 'FLAKES!', '#ffd23a', 88), AT(P(CX + 13, 7, -6), 2.6), 2.6, { order: 9 }); break;
    case 'patients': fx1('st', 850, 908, (p, t) => T.fxStamp(p, t, 'THEY LOVED IT'), AT(P(DX, 7.2, 4), 2.1), 2.1, { order: 9 }); break;
    case 'corn': fx1('tg', 917, 1010, (p, t) => T.fxTag(p, t, 'NOW WITH CORN'), AT(P(CX + 11, 7, -5), 1.9), 1.9, { order: 9 }); break;
    case 'sugar': fx1('st', 1027, 1090, (p, t) => T.fxStamp(p, t, 'SUGAR!'), AT(P(CX + 13, 6.6, -6), 1.9), 1.8, { order: 9 }); break;
    case 'john': fx1('tg', 1098, 1139, (p, t) => T.fxTag(p, t, 'NO SUGAR!'), AT(P(CX, 7, -4), 1.8), 1.8, { order: 9 }); break;
    case 'feud': fx1('st', 1150, 1212, (p, t) => T.fxStamp(p, t, 'FAMILY FEUD'), AT(P(CX, 7.2, -1), 2.1), 2.1, { order: 9 }); break;
    case 'today': fx1('ti', 1220, 1280, (p, t) => T.fxTitle(p, t, 'CORN FLAKES', '#ffd23a', 72), AT(P(-3, 12, 1), 3.4), 3.4, { order: 9 }); break;
  }
  return out;
};
