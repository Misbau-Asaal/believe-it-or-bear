// "Super Glue" (Harry Coover) - shots timed to the Kokoro am_michael voice (51 s, 30 fps, 1532 frames; end card after)
// 5-92 hook "threw this invention in the trash, twice" | 104-152 "1942" | 153-182 "At Kodak," | 183-325 gun sights |
// 326-383 "one batch is a disaster" | 384-495 "sticks to everything... ruins his equipment" | 496-559 "Useless... throws it out" |
// 560-597 "Nine years later," | 598-687 "heat-proof cockpit canopies" | 688-757 "the same sticky goo shows up again" |
// 758-830 "a colleague spreads it between two lenses" | 831-882 "glued shut" | 883-909 "ruined" | 910-975 "about to toss it again" |
// 976-1012 "Then he stops." | 1013-1099 "no heat / no pressure" | 1100-1189 "grabs, instantly / never lets go" |
// 1190-1243 "The flaw was the product." | 1244-1293 "Super Glue" | 1294-1338 "On live TV," | 1339-1426 "lifted himself... single drop" |
// 1427-1532 "The thing he threw away twice stuck the whole world together."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1532;
const HX = 300, SX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 103, light: 'lab1' },
  { id: 'y1942', a: 104, b: 152, light: 'lab1' },
  { id: 'kodak', a: 153, b: 182, light: 'lab1' },
  { id: 'gunsights', a: 183, b: 325, light: 'lab1' },
  { id: 'disaster', a: 326, b: 383, light: 'lab1' },
  { id: 'sticks', a: 384, b: 495, light: 'lab1' },
  { id: 'useless', a: 496, b: 559, light: 'lab1' },
  { id: 'nineyears', a: 560, b: 597, light: 'lab2' },
  { id: 'canopies', a: 598, b: 687, light: 'lab2' },
  { id: 'goo2', a: 688, b: 757, light: 'lab2' },
  { id: 'colleague', a: 758, b: 830, light: 'lab2' },
  { id: 'gluedshut', a: 831, b: 882, light: 'lab2' },
  { id: 'ruined', a: 883, b: 909, light: 'lab2' },
  { id: 'toss', a: 910, b: 975, light: 'lab2' },
  { id: 'stops', a: 976, b: 1012, light: 'lab2' },
  { id: 'realize1', a: 1013, b: 1099, light: 'lab2' },
  { id: 'realize2', a: 1100, b: 1189, light: 'lab2' },
  { id: 'flaw', a: 1190, b: 1243, light: 'lab2' },
  { id: 'superglue', a: 1244, b: 1293, light: 'tv' },
  { id: 'tv', a: 1294, b: 1338, light: 'tv' },
  { id: 'lift', a: 1339, b: 1426, light: 'tv' },
  { id: 'twist', a: 1427, b: 1532, light: 'tv' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2400, sat: 1.02, glint: '#fff', waterDeep: '#3a4a52', waterShal: '#4a5a62', vig: 0.52, shadowExt: 16 };
export const LIGHTS = {
  lab1: { ...base, az: 115, el: 42, sky: '#cdd8da', ground: '#5a6468', hemi: 1.5, sun: '#f4fafc', sunI: 1.4, fog: '#aebcc0', skyTop: '#9fb0b4', skyHor: '#cdd8da', gain: '#f2f7f8', sat: 0.96, vig: 0.5 },
  lab2: { ...base, az: 120, el: 42, sky: '#e2d6b2', ground: '#5a5236', hemi: 1.5, sun: '#fff2d2', sunI: 1.45, fog: '#cabf98', skyTop: '#bcb088', skyHor: '#e2d6b2', gain: '#fbf4e0', sat: 1.03, vig: 0.5 },
  tv:   { ...base, az: 95, el: 64, sky: '#2a2a36', ground: '#1a1a20', hemi: 0.85, sun: '#ffffff', sunI: 2.0, fog: '#24242e', skyTop: '#1e1e26', skyHor: '#32323c', gain: '#f6f6ff', sat: 1.06, vig: 0.62 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(1, 2.9, -2.5), look: P(3.4, 1.7, -7.6), fov: 46 }, { f: 103, pos: P(0.7, 2.85, -3), look: P(3.4, 1.7, -7.6), fov: 45 }],
  y1942: [{ f: 104, pos: P(-1, 5, 5), look: P(-3, 2.6, -10), fov: 56 }, { f: 152, pos: P(-1.3, 4.9, 4), look: P(-3, 2.6, -10), fov: 55 }],
  kodak: [{ f: 153, pos: P(-1, 4.4, 3), look: P(-3, 2.4, -10), fov: 53 }, { f: 182, pos: P(-1.3, 4.2, 2.2), look: P(-3, 2.3, -10), fov: 51 }],
  gunsights: [{ f: 183, pos: P(0.5, 3.4, -1), look: P(-3, 2.2, -9.5), fov: 49 }, { f: 325, pos: P(-0.2, 3.1, -2), look: P(-3, 2.1, -9.5), fov: 46 }],
  disaster: [{ f: 326, pos: P(1.6, 3.4, -5.6), look: P(-0.4, 2.7, -10), fov: 44 }, { f: 383, pos: P(1.5, 3.3, -6), look: P(-0.4, 2.8, -10), fov: 42 }],
  sticks: [{ f: 384, pos: P(1.8, 3.6, -6.2), look: P(-0.4, 3.0, -10.2), fov: 42 }, { f: 495, pos: P(2.0, 3.8, -6.6), look: P(-0.4, 3.2, -10.2), fov: 41 }],
  useless: [{ f: 496, pos: P(1, 3.2, -3), look: P(4.2, 1.9, -7.8), fov: 48 }, { f: 559, pos: P(0.7, 3.1, -3.5), look: P(4.4, 1.8, -7.8), fov: 47 }],
  nineyears: [{ f: 560, pos: P(HX - 2, 5, 5), look: P(HX - 4, 2.8, -10), fov: 56 }, { f: 597, pos: P(HX - 2.3, 4.9, 4.2), look: P(HX - 4, 2.8, -10), fov: 55 }],
  canopies: [{ f: 598, pos: P(HX - 2, 4.6, 4), look: P(HX - 7, 2.8, -10.5), fov: 55 }, { f: 687, pos: P(HX - 1.6, 4.2, 2.6), look: P(HX - 5, 2.6, -10.5), fov: 52 }],
  goo2: [{ f: 688, pos: P(HX + 2.5, 3.4, -2), look: P(HX + 0.5, 2.3, -9.6), fov: 48 }, { f: 757, pos: P(HX + 2.2, 3.3, -2.6), look: P(HX + 0.5, 2.2, -9.6), fov: 46 }],
  colleague: [{ f: 758, pos: P(HX + 2.6, 3.3, -4), look: P(HX + 0.6, 2.6, -9.8), fov: 45 }, { f: 830, pos: P(HX + 2.4, 3.2, -4.4), look: P(HX + 0.6, 2.7, -9.8), fov: 44 }],
  gluedshut: [{ f: 831, pos: P(HX + 3.4, 3.9, -3.6), look: P(HX + 0.7, 2.9, -9.8), fov: 46 }, { f: 882, pos: P(HX + 3.2, 3.8, -4), look: P(HX + 0.7, 2.9, -9.8), fov: 45 }],
  ruined: [{ f: 883, pos: P(HX + 2.6, 3.4, -4.5), look: P(HX + 0.5, 3.0, -9.9), fov: 44 }, { f: 909, pos: P(HX + 2.5, 3.35, -4.8), look: P(HX + 0.5, 3.0, -9.9), fov: 43 }],
  toss: [{ f: 910, pos: P(HX + 1.5, 3.3, -3), look: P(HX + 4.5, 1.9, -7.8), fov: 48 }, { f: 975, pos: P(HX + 1.4, 3.25, -3.4), look: P(HX + 4, 1.9, -7.8), fov: 47 }],
  stops: [{ f: 976, pos: P(HX + 2.4, 2.9, -4), look: P(HX + 3.6, 1.8, -7.6), fov: 44 }, { f: 1012, pos: P(HX + 2.5, 2.85, -4.3), look: P(HX + 3.6, 1.8, -7.6), fov: 43 }],
  realize1: [{ f: 1013, pos: P(HX + 2.6, 2.9, -4.4), look: P(HX + 1, 1.9, -8), fov: 44 }, { f: 1099, pos: P(HX + 2.4, 2.85, -4.8), look: P(HX + 1, 1.9, -8), fov: 43 }],
  realize2: [{ f: 1100, pos: P(HX + 2.8, 2.9, -4.6), look: P(HX + 1, 1.9, -8), fov: 44 }, { f: 1189, pos: P(HX + 2.6, 2.85, -5), look: P(HX + 1, 1.9, -8), fov: 43 }],
  flaw: [{ f: 1190, pos: P(HX + 2.2, 3.0, -4.6), look: P(HX + 1, 1.9, -8), fov: 45 }, { f: 1243, pos: P(HX + 2.0, 2.95, -5), look: P(HX + 1, 1.9, -8), fov: 44 }],
  superglue: [{ f: 1244, pos: P(SX + 7, 3.4, -4.5), look: P(SX + 9, 3.0, -9), fov: 44 }, { f: 1293, pos: P(SX + 6.6, 3.3, -5), look: P(SX + 9, 3.0, -9), fov: 43 }],
  tv: [{ f: 1294, pos: P(SX - 4.5, 3.4, 4), look: P(SX - 1, 2.6, -4.5), fov: 54 }, { f: 1338, pos: P(SX - 4, 3.6, 3.4), look: P(SX - 0.6, 3.2, -4.8), fov: 53 }],
  lift: [{ f: 1339, pos: P(SX - 3.5, 4.4, 3.5), look: P(SX, 5.0, -6), fov: 50 }, { f: 1426, pos: P(SX - 2.6, 3.9, 3), look: P(SX, 4.2, -6), fov: 49 }],
  twist: [{ f: 1427, pos: P(SX - 4.5, 5.2, 5), look: P(SX, 4.8, -6), fov: 52 }, { f: 1532, pos: P(SX - 4, 4.9, 4.4), look: P(SX, 4.4, -6), fov: 52 }],
};
const cuts = [104, 560, 1244, 1294];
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
  hook: P(3.4, 1.7, -7.6), y1942: P(-3, 2.6, -10), kodak: P(-3, 2.4, -10), gunsights: P(-3, 2.1, -9.5), disaster: P(-0.4, 2.8, -10),
  sticks: P(-0.4, 3.1, -10.2), useless: P(4.3, 1.9, -7.8), nineyears: P(HX - 4, 2.8, -10), canopies: P(HX - 6, 2.7, -10.5), goo2: P(HX + 0.5, 2.3, -9.6),
  colleague: P(HX + 0.6, 2.7, -9.8), gluedshut: P(HX + 0.5, 3.1, -9.9), ruined: P(HX + 0.5, 3.0, -9.9), toss: P(HX + 4.2, 1.9, -7.8), stops: P(HX + 3.6, 1.8, -7.6),
  realize1: P(HX + 1, 1.9, -8), realize2: P(HX + 1, 1.9, -8), flaw: P(HX + 1, 1.9, -8), superglue: P(SX + 9, 3.0, -9), tv: P(SX - 1, 2.6, -4.5),
  lift: P(SX, 4.8, -6), twist: P(SX, 4.8, -6),
};
const SHARP = { y1942: 11, kodak: 11, nineyears: 11, canopies: 11, tv: 12, lift: 12, twist: 12 };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: SHARP[S.id] ?? 13, near: 1 }; };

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
  const work = q(0.5 + 0.5 * Math.sin(f * 0.14), 2);
  switch (S.id) {
    case 'hook':  // Coover at the bin, fed up, tossing the batch
      put('coover', { facing: 0.4, look: 0.5, expr: 'annoyed', L: 'hip', R: 'reach', seed: 2, reach: work }, P(3.2, 0, -7.7), { s: 1.1 });
      break;
    case 'kodak': case 'gunsights': case 'disaster':  // Coover at the bench working the lens blanks
      put('coover', { facing: -0.12, look: -0.12, expr: S.id === 'disaster' ? 'puzzle' : 'stern', L: 'hip', R: 'reach', seed: 2, reach: work, bob: q(Math.sin(f * 0.11) * 0.1, 3) }, P(-3, 0, -8.2), { s: 1.1 });
      break;
    case 'sticks':  // Coover pulling the stringy beaker up, dismayed
      put('coover', { facing: -0.35, look: -0.4, expr: 'awe', L: 'reach', R: 'reach', seed: 2, reach: 1 }, P(1.9, 0, -8.4), { s: 1.08 });
      break;
    case 'useless':  // Coover throwing it in the bin
      put('coover', { facing: 0.35, look: 0.5, expr: 'annoyed', L: 'hip', R: 'reach', seed: 2, reach: 1 }, P(3.2, 0, -7.7), { s: 1.1 });
      break;
    case 'canopies':  // Coover + Joyner in the second lab
      put('coover', { facing: -0.2, look: -0.2, expr: 'stern', L: 'hip', R: 'reach', seed: 2, reach: work }, P(HX + 2.5, 0, -8.2), { s: 1.1 });
      put('joyner', { facing: 0.2, look: 0.1, expr: 'stern', L: 'reach', R: 'hip', seed: 5, reach: work }, P(HX - 3, 0, -8.4), { s: 1.08, order: 2 });
      break;
    case 'goo2': case 'colleague':  // Joyner spreading the goo in the refractometer; Coover watching
      put('joyner', { facing: -0.25, look: -0.4, expr: 'stern', L: 'hip', R: 'reach', seed: 5, reach: 1 }, P(HX + 2.2, 0, -8.2), { s: 1.08 });
      put('coover', { facing: 0.2, look: -0.2, expr: 'stern', L: 'hip', R: 'hip', seed: 2 }, P(HX - 3, 0, -8.3), { s: 1.08, order: 2 });
      break;
    case 'gluedshut':  // Joyner trying to pull the instrument open, stuck
      put('joyner', { facing: -0.3, look: -0.4, expr: 'stern', L: 'hip', R: 'reach', seed: 5, reach: 1 }, P(HX + 2.6, 0, -8.3), { s: 1.08 });
      break;
    case 'ruined':  // staring at the glued instrument
      put('joyner', { facing: -0.2, look: -0.4, expr: 'weary', L: 'temple', R: 'hip', seed: 5 }, P(HX + 2.4, 0, -8.2), { s: 1.08 });
      break;
    case 'toss':  // Coover reaching for the bin again
      put('coover', { facing: 0.3, look: 0.5, expr: 'annoyed', L: 'hip', R: 'reach', seed: 2, reach: 1 }, P(HX + 3.4, 0, -7.7), { s: 1.1 });
      break;
    case 'stops':  // he freezes - hand up
      put('coover', { facing: 0.2, look: 0.3, expr: 'puzzle', L: 'hip', R: 'up', seed: 2 }, P(HX + 3.4, 0, -7.6), { s: 1.1 });
      break;
    case 'realize1': case 'realize2':  // studying it, the idea forming
      put('coover', { facing: -0.2, look: -0.2, expr: S.id === 'realize2' ? 'awe' : 'puzzle', L: 'cheek', R: 'reach', seed: 2, reach: 0.6 }, P(HX + 1, 0, -8.2), { s: 1.1 });
      break;
    case 'flaw':  // eureka
      put('coover', { facing: -0.1, look: -0.1, expr: 'eureka', L: 'up', R: 'up', seed: 2 }, P(HX + 1, 0, -8.2), { s: 1.1 });
      break;
    case 'tv':  // Coover on the studio floor, presenting, looking up at the beam
      put('coover', { facing: 0.05, look: 0.05, expr: 'smile', L: 'hip', R: 'up', seed: 2 }, P(SX - 1, 0, -4.8), { s: 1.1 });
      break;
    case 'lift': case 'twist':  // Coover hanging off the ground from one drop
      put('coover', { facing: 0.05, look: 0.05, expr: S.id === 'twist' ? 'smile' : 'awe', L: 'up', R: 'up', seed: 2, bob: 0 }, P(SX, 3.3, -6.1), { s: 1.12, ground: 0.2 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 20, 103, (p, t) => T.fxTitle(p, t, 'REJECTED TWICE', '#ff5a3a', 56), AT(P(3.2, 6.6, -7.6), 2.1), 2.1, { order: 9 }); break;
    case 'y1942': fx1('ti', 108, 152, (p, t) => T.fxTitle(p, t, '1942', '#ffe24a', 120), AT(P(-3, 7, -10), 2.6), 2.6, { order: 9 }); break;
    case 'sticks': fx1('tg', 400, 495, (p, t) => T.fxTag(p, t, 'STICKS TO EVERYTHING'), AT(P(-0.4, 7, -10), 1.5), 1.4, { order: 9 }); break;
    case 'useless': fx1('tg', 506, 559, (p, t) => T.fxTag(p, t, 'USELESS'), AT(P(4.3, 6.6, -7.8), 1.9), 1.9, { order: 9 }); break;
    case 'nineyears': fx1('ti', 564, 597, (p, t) => T.fxTitle(p, t, '9 YEARS LATER', '#ffe24a', 58), AT(P(HX - 4, 7, -10), 2.1), 2.0, { order: 9 }); break;
    case 'gluedshut': fx1('hu', 840, 882, (p, t) => T.fxHuh(p, t, 'STUCK!'), AT(P(HX + 0.5, 6.6, -9.9), 1.7), 1.6, { order: 9 }); break;
    case 'flaw': fx1('tg', 1198, 1243, (p, t) => T.fxTag(p, t, 'THE FLAW WAS THE PRODUCT'), AT(P(HX + 1, 6.8, -8), 1.4), 1.3, { order: 9 }); break;
    case 'superglue': fx1('bn', 1250, 1293, (p, t) => T.fxBanner(p, t, 'SUPER GLUE'), AT(P(SX + 9, 6.4, -9), 2.2), 2.2, { order: 9 }); break;
    case 'lift': fx1('ti', 1348, 1426, (p, t) => T.fxTitle(p, t, 'ONE DROP', '#8ae0ff', 64), AT(P(SX - 6, 8.5, -6), 2.0), 2.0, { order: 9 }); break;
    case 'twist': fx1('st', 1440, 1532, (p, t) => T.fxStamp(p, t, 'STUCK THE WORLD'), AT(P(SX - 6.5, 8.5, -6), 1.9), 1.9, { order: 9 }); break;
  }
  return out;
};
