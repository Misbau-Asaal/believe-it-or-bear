// "Han van Meegeren" - shot plan timed to the Kokoro am_michael voice (42.9 s, 30 fps, 1290 frames; end card after)
// 5-112 "A failed painter became the world's greatest art forger," | 113-172 "to spite the critics who mocked him." |
// 173-219 "In the nineteen thirties," | 220-323 "Han van Meegeren taught himself to paint fake Vermeers." |
// 324-379 "He baked the canvas to crack it," | 380-472 "aged the paint with chemicals, and fooled everyone." |
// 473-591 "The top expert called one fake Vermeer's finest masterpiece." | 592-635 "Then, during the war," |
// 636-755 "he sold a fake Vermeer to the Nazi Hermann Goering for a fortune." | 756-799 "But when the war ended," |
// 800-852 "that sale made him a traitor," | 853-936 "facing death for handing a treasure to the enemy." |
// 937-976 "So he confessed." | 977-1023 "The painting was fake." | 1024-1069 "He'd made it himself." |
// 1070-1093 "To prove it," | 1094-1167 "he painted one last Vermeer in his cell." |
// 1168-1225 "He walked free a national hero," | 1226-1289 "the man who swindled a Nazi."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1290;
const CX = 300, FX0 = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 112, light: 'studio' },
  { id: 'spite', a: 113, b: 172, light: 'studio' },
  { id: 'thirties', a: 173, b: 219, light: 'studio' },
  { id: 'taught', a: 220, b: 323, light: 'studio' },
  { id: 'baked', a: 324, b: 379, light: 'studio' },
  { id: 'aged', a: 380, b: 472, light: 'studio' },
  { id: 'expert', a: 473, b: 591, light: 'gallery' },
  { id: 'then', a: 592, b: 635, light: 'gallery' },
  { id: 'goring', a: 636, b: 755, light: 'gallery' },
  { id: 'warended', a: 756, b: 799, light: 'court' },
  { id: 'traitor', a: 800, b: 852, light: 'court' },
  { id: 'death', a: 853, b: 936, light: 'court' },
  { id: 'confessed', a: 937, b: 976, light: 'court' },
  { id: 'fake', a: 977, b: 1023, light: 'court' },
  { id: 'madeit', a: 1024, b: 1069, light: 'court' },
  { id: 'prove', a: 1070, b: 1093, light: 'court' },
  { id: 'cell', a: 1094, b: 1167, light: 'court' },
  { id: 'hero', a: 1168, b: 1225, light: 'hero' },
  { id: 'swindled', a: 1226, b: 1289, light: 'hero' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2400, sat: 1.03, glint: '#fff', waterDeep: '#2a3a4a', waterShal: '#5a6a7a', vig: 0.48, shadowExt: 16 };
export const LIGHTS = {
  studio: { ...base, az: 125, el: 40, sky: '#e2d6bc', ground: '#6a543a', hemi: 1.45, sun: '#ffe6bc', sunI: 1.5, fog: '#d6c8aa', skyTop: '#c8b894', skyHor: '#e8dcc0', gain: '#fdf2de', sat: 1.04, vig: 0.5 },
  gallery: { ...base, az: 150, el: 54, sky: '#dfe6ea', ground: '#7a7a72', hemi: 1.65, sun: '#fff6ea', sunI: 1.5, fog: '#dde2e6', skyTop: '#c6ccd2', skyHor: '#e6eaee', gain: '#fdfdff', sat: 1.02, vig: 0.44 },
  court: { ...base, az: 135, el: 36, sky: '#aab0bc', ground: '#4a4438', hemi: 1.3, sun: '#e8e0d0', sunI: 1.1, fog: '#9aa0ac', skyTop: '#8a909c', skyHor: '#b0b6c0', gain: '#eceae4', sat: 0.94, vig: 0.56 },
  hero: { ...base, az: 120, el: 30, sky: '#f0dcae', ground: '#6a5a44', hemi: 1.45, sun: '#ffdf9c', sunI: 1.8, fog: '#ecd2a0', skyTop: '#d8b47a', skyHor: '#f8e6b4', gain: '#fff2d8', sat: 1.08, vig: 0.46 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(1.5, 6, 12), look: P(1, 4, -2), fov: 52 }, { f: 112, pos: P(1.2, 6, 10.5), look: P(1, 4, -2), fov: 51 }],
  spite: [{ f: 113, pos: P(-0.5, 5.6, 7), look: P(0, 4.2, -1), fov: 44 }, { f: 172, pos: P(-0.3, 5.5, 6.4), look: P(0, 4.2, -1), fov: 43 }],
  thirties: [{ f: 173, pos: P(1.5, 6, 10), look: P(1, 4, -2), fov: 50 }, { f: 219, pos: P(1.3, 6, 9), look: P(1, 4, -2), fov: 49 }],
  taught: [{ f: 220, pos: P(3, 5.2, 5.5), look: P(3, 4.6, -1.8), fov: 40 }, { f: 323, pos: P(3, 5.2, 4.8), look: P(3, 4.6, -1.8), fov: 39 }],
  baked: [{ f: 324, pos: P(-12.5, 4.5, 6), look: P(-16, 3, -2), fov: 48 }, { f: 379, pos: P(-13, 4.4, 5), look: P(-16, 3, -2), fov: 47 }],
  aged: [{ f: 380, pos: P(-3, 5.5, 9), look: P(-5, 3.6, 0), fov: 50 }, { f: 472, pos: P(-3.4, 5.4, 8), look: P(-5, 3.6, 0), fov: 49 }],
  expert: [{ f: 473, pos: P(CX - 3, 5.6, 9), look: P(CX - 1, 4, -4), fov: 50 }, { f: 591, pos: P(CX - 2.6, 5.5, 8), look: P(CX - 1, 4, -4), fov: 49 }],
  then: [{ f: 592, pos: P(CX, 5.6, 8), look: P(CX, 4.8, -5.5), fov: 44 }, { f: 635, pos: P(CX, 5.6, 7.2), look: P(CX, 4.8, -5.5), fov: 43 }],
  goring: [{ f: 636, pos: P(CX, 5.6, 11.5), look: P(CX, 3.7, 3), fov: 54 }, { f: 755, pos: P(CX - 0.4, 5.6, 10.5), look: P(CX, 3.7, 3), fov: 53 }],
  warended: [{ f: 756, pos: P(FX0, 6, 14), look: P(FX0, 4, -2), fov: 52 }, { f: 799, pos: P(FX0, 5.9, 12.5), look: P(FX0, 4, -2), fov: 51 }],
  traitor: [{ f: 800, pos: P(FX0 - 0.5, 5.6, 9), look: P(FX0, 4.2, 2), fov: 46 }, { f: 852, pos: P(FX0 - 0.4, 5.5, 8.2), look: P(FX0, 4.2, 2), fov: 45 }],
  death: [{ f: 853, pos: P(FX0 - 5, 7, -6.5), look: P(FX0 - 5, 5.6, -15), fov: 44 }, { f: 936, pos: P(FX0 - 5, 7.2, -7.5), look: P(FX0 - 5, 5.6, -15), fov: 43 }],
  confessed: [{ f: 937, pos: P(FX0, 5.6, 10), look: P(FX0, 4, 2), fov: 48 }, { f: 976, pos: P(FX0, 5.6, 9.2), look: P(FX0, 4, 2), fov: 47 }],
  fake: [{ f: 977, pos: P(FX0 - 4, 5.6, 9), look: P(FX0 - 4, 4, -3), fov: 50 }, { f: 1023, pos: P(FX0 - 4, 5.5, 8), look: P(FX0 - 4, 4, -3), fov: 49 }],
  madeit: [{ f: 1024, pos: P(FX0 - 3, 5.6, 8), look: P(FX0 - 3, 4, -1), fov: 48 }, { f: 1069, pos: P(FX0 - 3, 5.5, 7.4), look: P(FX0 - 3, 4, -1), fov: 47 }],
  prove: [{ f: 1070, pos: P(FX0 - 4, 5.4, 8), look: P(FX0 - 4, 4, -3), fov: 48 }, { f: 1093, pos: P(FX0 - 4, 5.4, 7.6), look: P(FX0 - 4, 4, -3), fov: 47 }],
  cell: [{ f: 1094, pos: P(FX0 - 0.5, 6, 11), look: P(FX0 - 3, 4, -3), fov: 52 }, { f: 1167, pos: P(FX0 - 0.8, 5.9, 10), look: P(FX0 - 3, 4, -3), fov: 51 }],
  hero: [{ f: 1168, pos: P(FX0 + 4, 6, 15), look: P(FX0 + 9, 4, 0), fov: 54 }, { f: 1225, pos: P(FX0 + 4.4, 6, 13.5), look: P(FX0 + 10, 4, 0), fov: 53 }],
  swindled: [{ f: 1226, pos: P(FX0 + 6, 5.6, 13), look: P(FX0 + 8.5, 4, 0), fov: 50 }, { f: 1289, pos: P(FX0 + 6.4, 5.6, 12), look: P(FX0 + 8.5, 4, 0), fov: 49 }],
};
const cuts = [220, 473, 636, 756, 1094, 1168, 1226];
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
  hook: P(0, 4, -1), spite: P(0, 4.2, -1), thirties: P(1, 4, -2), taught: P(3, 4.6, -1.8), baked: P(-16, 3, -1), aged: P(-5, 3.6, 0),
  expert: P(CX - 1, 4, -4), then: P(CX, 4.8, -5.5), goring: P(CX, 3.7, 3), warended: P(FX0, 4, -2), traitor: P(FX0, 4.2, 2), death: P(FX0 - 5, 5.6, -15),
  confessed: P(FX0, 4, 2), fake: P(FX0 - 4, 4, -3), madeit: P(FX0 - 3, 4, -1), prove: P(FX0 - 4, 4, -3), cell: P(FX0 - 3, 4, -3),
  hero: P(FX0 + 9, 4, 0), swindled: P(FX0 + 8.5, 4, 0),
};
const SHARP = { taught: 12, death: 12 };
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
  switch (S.id) {
    case 'hook': case 'thirties':  // han painting at the easel
      put('han', { facing: 0.12, look: 0.12, expr: 'smug', L: 'hip', R: 'reach', seed: 2, bob: q(Math.sin(f * 0.4) * 0.15, 3) }, P(0, 0, -1), { s: 1.08 });
      break;
    case 'spite':  // han, bitter/smug
      put('han', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'hip', seed: 2 }, P(0, 0, -1), { s: 1.1 });
      break;
    case 'baked':  // han feeding a canvas to the oven
      put('han', { facing: -0.3, look: -0.3, expr: 'stern', L: 'reach', R: 'reach', seed: 2 }, P(-13, 0, -1), { s: 1.04 });
      break;
    case 'aged':  // han at the paint table, pleased
      put('han', { facing: 0.15, look: 0.15, expr: 'smug', L: 'hip', R: 'reach', seed: 2 }, P(-4, 0, 1.5), { s: 1.06 });
      break;
    case 'expert': case 'then':  // the expert examining the framed fake
      put('expert', { facing: -0.35, look: -0.35, expr: 'awe', L: 'belly', R: 'temple', seed: 6 }, P(CX - 3, 0, 2), { s: 1.08 });
      break;
    case 'goring':  // han presenting the painting to the pompous officer
      put('han', { facing: 0.4, look: 0.4, expr: 'smug', L: 'hip', R: 'point', seed: 2 }, P(CX - 2.6, 0, 3.5), { s: 1.06 });
      put('goring', { facing: -0.4, look: -0.4, expr: 'smug', L: 'hip', R: 'hip', seed: 8 }, P(CX + 2.6, 0, 3), { s: 1.16 });
      break;
    case 'warended': case 'traitor':  // han in the dock, worried
      put('han', { facing: 0.1, look: 0.1, expr: 'worry', L: 'hang', R: 'hang', seed: 2, bob: q(Math.sin(f * 0.3) * 0.1, 3) }, P(FX0, 0, 2), { s: 1.1 });
      break;
    case 'confessed':  // han owning up, hand raised
      put('han', { facing: 0.1, look: 0.1, expr: 'stern', L: 'hip', R: 'up', seed: 2 }, P(FX0, 0, 2), { s: 1.1 });
      break;
    case 'fake': case 'prove':  // han pointing at the painting on the easel
      put('han', { facing: 0.2, look: 0.2, expr: 'stern', L: 'hip', R: 'point', seed: 2 }, P(FX0 - 5.5, 0, 0), { s: 1.06 });
      break;
    case 'madeit':  // han, hand to chest, smug - I made it
      put('han', { facing: 0.1, look: 0.1, expr: 'smug', L: 'cheek', R: 'hip', seed: 2 }, P(FX0 - 3, 0, 0), { s: 1.08 });
      break;
    case 'cell':  // han painting again under guard
      put('han', { facing: 0.12, look: 0.12, expr: 'stern', L: 'hip', R: 'reach', seed: 2, bob: q(Math.sin(f * 0.4) * 0.12, 3) }, P(FX0 - 4, 0, -2), { s: 1.04 });
      put('guard', { facing: -0.3, look: -0.3, expr: 'stern', L: 'hip', R: 'hip', seed: 9 }, P(FX0 + 3, 0, 1), { s: 1.06 });
      break;
    case 'hero': {  // han walking out to the bright doorway, crowd cheering
      const k = smooth(ramp(f, 1172, 1220)); const hx = lerp(FX0 + 1, FX0 + 9, k);
      put('han', { facing: 0.5, look: 0.5, expr: 'smug', L: 'wave', R: 'up', seed: 2, bob: q(Math.abs(Math.sin(f * 0.5)) * 0.3, 3) }, P(hx, 0, 0.5), { s: 1.08 });
      put('cheer', { facing: 0.3, look: 0.3, expr: 'smile', L: 'up', R: 'wave', seed: 5 }, P(FX0 + 3, 0, 6), { s: 1.0 });
      put('cheer', { facing: 0.2, look: 0.2, expr: 'smile', L: 'wave', R: 'up', seed: 12 }, P(FX0 + 6.5, 0, 6.5), { s: 0.98 });
      break;
    }
    case 'swindled':  // han, triumphant and smug, by the doorway
      put('han', { facing: 0.3, look: 0.3, expr: 'smug', L: 'hip', R: 'hip', seed: 2 }, P(FX0 + 8.5, 0, 0.5), { s: 1.1 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'taught': fx1('ti', 230, 323, (p, t) => T.fxTitle(p, t, 'FAKE VERMEER', '#ffd23a', 56), AT(P(3, 7.6, -1.8), 2.6), 2.6, { order: 9 }); break;
    case 'aged': fx1('tg', 400, 472, (p, t) => T.fxTag(p, t, 'FOOLED ALL'), AT(P(-5, 7, 0), 1.9), 1.9, { order: 9 }); break;
    case 'expert': fx1('st', 492, 591, (p, t) => T.fxStamp(p, t, 'MASTERPIECE'), AT(P(CX - 1, 8.5, -4), 2.1), 2.0, { order: 9 }); break;
    case 'goring': fx1('st', 660, 755, (p, t) => T.fxStamp(p, t, 'SOLD TO A NAZI'), AT(P(CX, 9, -1), 2.1), 2.0, { order: 9 }); break;
    case 'traitor': fx1('st', 806, 852, (p, t) => T.fxStamp(p, t, 'TRAITOR'), AT(P(FX0, 8.5, 2), 2.1), 2.1, { order: 9 }); break;
    case 'death': fx1('ti', 862, 936, (p, t) => T.fxTitle(p, t, 'DEATH?', '#ff5a3a', 90), AT(P(FX0 - 5, 9, -14), 2.6), 2.6, { order: 9 }); break;
    case 'fake': fx1('st', 985, 1023, (p, t) => T.fxStamp(p, t, "IT'S FAKE!"), AT(P(FX0 - 4, 8, -3), 2.1), 2.1, { order: 9 }); break;
    case 'cell': fx1('tg', 1104, 1167, (p, t) => T.fxTag(p, t, 'PAINT IT AGAIN'), AT(P(FX0 - 3, 8.5, -3), 1.9), 1.9, { order: 9 }); break;
    case 'hero': fx1('ti', 1178, 1225, (p, t) => T.fxTitle(p, t, 'FREE', '#ffd23a', 100), AT(P(FX0 + 7, 10, 0), 3.0), 3.0, { order: 9 }); break;
    case 'swindled': fx1('st', 1234, 1289, (p, t) => T.fxStamp(p, t, 'SWINDLED A NAZI'), AT(P(FX0 + 8, 9, 0), 2.1), 2.1, { order: 9 }); break;
  }
  return out;
};
