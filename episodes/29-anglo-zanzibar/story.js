// "The Anglo-Zanzibar War" - shot plan timed to the Kokoro am_michael voice (47.4 s, 30 fps, 1421 frames; end card added after)
// Phrases: 5-98 hook "shortest war in history lasted 38 minutes" | 110-175 "In 1896, the sultan of Zanzibar died," |
// 186-237 "and before the dust settled," | 254-417 "his cousin Khalid marched into the palace and declared himself ruler." |
// 430-454 "One problem." | 467-502 "Britain hadn't picked him." | 514-551 "They wanted their own man." |
// 565-678 "So the Royal Navy parked five warships in the harbour and sent a note." | 690-757 "Leave the palace by nine o'clock, or else." |
// 769-798 "Khalid said no." | 810-850 "He barricaded the doors," | 860-917 "rolled out an old cannon, and waited." |
// 930-962 "Nine o'clock came." | 976-996 "Nine oh two," | 1001-1037 "the guns opened fire." |
// 1050-1105 "The wooden palace didn't stand a chance." | 1117-1137 "Two minutes in," | 1145-1231 "Khalid slipped out the back and ran to the German consulate." |
// 1244-1269 "By nine forty," | 1275-1307 "the flag came down." | 1319-1350 "Thirty-eight minutes." | 1363-1402 "History's shortest war."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1421;
const CX = 300;
export const SHOTS = [
  { id: 'hook', a: 0, b: 105, light: 'day' },
  { id: 'died', a: 106, b: 185, light: 'day' },
  { id: 'enter', a: 186, b: 253, light: 'hall' },
  { id: 'declare', a: 254, b: 429, light: 'hall' },
  { id: 'problem', a: 430, b: 466, light: 'hall' },
  { id: 'britain', a: 467, b: 564, light: 'day' },
  { id: 'navy', a: 565, b: 689, light: 'day' },
  { id: 'ultimatum', a: 690, b: 768, light: 'day' },
  { id: 'no', a: 769, b: 809, light: 'hall' },
  { id: 'barricade', a: 810, b: 859, light: 'hall' },
  { id: 'cannon', a: 860, b: 929, light: 'hall' },
  { id: 'nine', a: 930, b: 994, light: 'hall' },
  { id: 'fire', a: 995, b: 1049, light: 'dawn' },
  { id: 'hit', a: 1050, b: 1144, light: 'dawn' },
  { id: 'flee', a: 1145, b: 1243, light: 'dawn' },
  { id: 'flag', a: 1244, b: 1318, light: 'dawn' },
  { id: 'stamp', a: 1319, b: 1362, light: 'dawn' },
  { id: 'end', a: 1363, b: 1420, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 220, fogFar: 2400, sat: 1.05, glint: '#fff', waterDeep: '#2a5a74', waterShal: '#5a93ad', vig: 0.42, shadowExt: 16 };
export const LIGHTS = {
  day: { ...base, az: 150, el: 58, sky: '#bfe0ec', ground: '#7a8a6a', hemi: 1.6, sun: '#fff4dc', sunI: 1.7, fog: '#cfe4ea', skyTop: '#8ec2e0', skyHor: '#dff0f2', gain: '#fff8ec', sat: 1.1, vig: 0.4 },
  hall: { ...base, az: 140, el: 44, sky: '#e6dcc2', ground: '#6a543a', hemi: 1.5, sun: '#ffeaca', sunI: 1.5, fog: '#d6cab0', skyTop: '#c6b894', skyHor: '#e8dcc0', gain: '#fdf2de', sat: 1.03, vig: 0.46 },
  dawn: { ...base, az: 100, el: 22, sky: '#f0cf9e', ground: '#6a5a44', hemi: 1.35, sun: '#ffd79a', sunI: 1.75, fog: '#e6c498', skyTop: '#c69a74', skyHor: '#f6dca8', gain: '#fff0d6', sat: 1.08, vig: 0.5 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places / cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(7, 13, 32), look: P(0, 15, -52), fov: 52 }, { f: 105, pos: P(5, 13.5, 28), look: P(0, 15.5, -52), fov: 51 }],
  died: [{ f: 106, pos: P(4, 17, 24), look: P(0, 22, -54), fov: 50 }, { f: 185, pos: P(3, 18, 21), look: P(0, 23, -54), fov: 49 }],
  enter: [{ f: 186, pos: P(CX + 3.5, 5.6, 7.5), look: P(CX, 3.6, -2), fov: 48 }, { f: 253, pos: P(CX + 2.6, 5.5, 6.6), look: P(CX, 3.6, -2), fov: 47 }],
  declare: [{ f: 254, pos: P(CX + 2.4, 5.7, 6.6), look: P(CX, 3.8, -2), fov: 46 }, { f: 429, pos: P(CX + 2, 5.9, 6), look: P(CX, 3.9, -2), fov: 45 }],
  problem: [{ f: 430, pos: P(CX + 2, 5.5, 6.2), look: P(CX, 3.6, -2), fov: 46 }, { f: 466, pos: P(CX + 1.6, 5.4, 5.8), look: P(CX, 3.6, -2), fov: 45 }],
  britain: [{ f: 467, pos: P(-7, 6.5, -11), look: P(-7, 4.2, -24), fov: 50 }, { f: 564, pos: P(-7, 6.3, -12.5), look: P(-7, 4, -24), fov: 49 }],
  navy: [{ f: 565, pos: P(6, 12, 26), look: P(-2, 9, -40), fov: 54 }, { f: 689, pos: P(5, 12.5, 23), look: P(-2, 9.5, -40), fov: 53 }],
  ultimatum: [{ f: 690, pos: P(4, 14, 24), look: P(0, 16, -52), fov: 52 }, { f: 768, pos: P(3, 14.5, 21), look: P(0, 16.5, -52), fov: 51 }],
  no: [{ f: 769, pos: P(CX + 2.4, 5.7, 6.8), look: P(CX, 3.7, -2), fov: 46 }, { f: 809, pos: P(CX + 2, 5.6, 6.2), look: P(CX, 3.7, -2), fov: 45 }],
  barricade: [{ f: 810, pos: P(CX + 20, 7.5, 20), look: P(CX + 26, 6, 6), fov: 54 }, { f: 859, pos: P(CX + 20, 7.3, 18), look: P(CX + 26, 5.8, 6), fov: 53 }],
  cannon: [{ f: 860, pos: P(CX - 4, 6.5, 22), look: P(CX - 6, 4, 7), fov: 54 }, { f: 929, pos: P(CX - 4, 6.3, 20), look: P(CX - 6, 3.9, 7), fov: 53 }],
  nine: [{ f: 930, pos: P(CX - 20, 17, 9), look: P(CX - 20, 21, -19), fov: 40 }, { f: 994, pos: P(CX - 20, 17.4, 7), look: P(CX - 20, 21.2, -19), fov: 39 }],
  fire: [{ f: 995, pos: P(5, 13, 28), look: P(-1, 11, -44), fov: 53 }, { f: 1049, pos: P(4, 13, 25), look: P(-1, 11.5, -44), fov: 52 }],
  hit: [{ f: 1050, pos: P(3, 17, 24), look: P(0, 21, -55), fov: 53 }, { f: 1144, pos: P(2.4, 18, 21), look: P(0, 22, -55), fov: 52 }],
  flee: [{ f: 1145, pos: P(12, 6, -40), look: P(16, 4, -50), fov: 52 }, { f: 1243, pos: P(20, 6, -41), look: P(30, 4, -50), fov: 51 }],
  flag: [{ f: 1244, pos: P(3, 30, 20), look: P(0, 42, -56), fov: 46 }, { f: 1318, pos: P(2.4, 31, 17.5), look: P(0, 43, -56), fov: 45 }],
  stamp: [{ f: 1319, pos: P(4, 15, 26), look: P(0, 17, -54), fov: 54 }, { f: 1362, pos: P(3.4, 15.4, 24), look: P(0, 17.4, -54), fov: 53 }],
  end: [{ f: 1363, pos: P(4, 15, 27), look: P(0, 17, -54), fov: 54 }, { f: 1420, pos: P(3, 15.4, 25), look: P(0, 17.4, -54), fov: 53 }],
};
const cuts = [106, 186, 467, 565, 690, 769, 995, 1145];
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
  hook: P(0, 12, -22), died: P(0, 22, -54), enter: P(CX, 3.6, -2), declare: P(CX, 3.9, -2), problem: P(CX, 3.6, -2),
  britain: P(-7, 4, -24), navy: P(-2, 6, -24), ultimatum: P(0, 14, -40), no: P(CX, 3.7, -2), barricade: P(CX + 26, 6, 6),
  cannon: P(CX - 6, 4, 7), nine: P(CX - 20, 21, -19), fire: P(-1, 6, -24), hit: P(0, 18, -54), flee: P(20, 4, -50),
  flag: P(0, 44, -56), stamp: P(0, 16, -40), end: P(0, 16, -40),
};
const SHARP = { hook: 9, died: 9, navy: 10, ultimatum: 9, fire: 10, hit: 9, flag: 9, stamp: 9, end: 9 };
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
    case 'enter':  // Khalid striding in toward the throne
      put('khalid', { facing: 0.15, look: 0.15, expr: 'smug', L: 'hang', R: 'point', seed: 2, bob: q(idle(f, 2).bob + Math.abs(Math.sin(f * 0.35)) * 0.4, 3) }, P(CX, 0, -2), { s: 1.14 });
      break;
    case 'declare':  // Khalid at the throne, hand raised, proclaiming himself ruler
      put('khalid', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'up', seed: 2 }, P(CX, 0, -2), { s: 1.16 });
      break;
    case 'problem':  // Khalid, pleased with himself
      put('khalid', { facing: 0.1, look: 0.1, expr: 'smug', L: 'hip', R: 'hip', seed: 2 }, P(CX, 0, -2), { s: 1.16 });
      break;
    case 'britain':  // a British naval officer on deck, pointing at the shore
      put('brit', { facing: 0.1, look: 0.1, expr: 'stern', L: 'hip', R: 'point', seed: 6 }, P(-7, 2.55, -24), { s: 1.02 });
      break;
    case 'no':  // Khalid refuses - defiant, arms set
      put('khalid', { facing: 0.1, look: 0.1, expr: 'stern', L: 'hip', R: 'cross', seed: 2 }, P(CX, 0, -2), { s: 1.16 });
      break;
    case 'barricade': {  // a guard shoving planks over the doors, Khalid directing
      const sh = Math.abs(Math.sin(f * 0.4)) * 0.3;
      put('guard', { facing: -0.2, look: -0.2, expr: 'stern', L: 'reach', R: 'reach', seed: 7, bob: q(sh, 3) }, P(CX + 21, 0, 8), { s: 1.0 });
      put('khalid', { facing: 0.3, look: 0.3, expr: 'stern', L: 'hip', R: 'point', seed: 2 }, P(CX + 12, 0, 3), { s: 1.04 });
      break;
    }
    case 'cannon':  // Khalid beside the old cannon, waiting
      put('khalid', { facing: 0.2, look: 0.2, expr: 'stern', L: 'hang', R: 'reach', seed: 2 }, P(CX - 4, 0, 6), { s: 1.06 });
      break;
    case 'nine':  // Khalid small, arms crossed, waiting under the clock
      put('khalid', { facing: 0.1, look: 0.1, expr: 'neutral', L: 'cross', R: 'cross', seed: 2 }, P(CX - 10, 0, -2), { s: 0.95 });
      break;
    case 'flee': {  // Khalid runs along the shore toward the consulate
      const k = smooth(ramp(f, 1150, 1238)); const x = lerp(10, 34, k);
      put('khalid', { facing: 0.5, look: 0.5, expr: 'awe', L: 'reach', R: 'up', seed: 2, bob: q(Math.abs(Math.sin(f * 0.6)) * 0.5, 3) }, P(x, 1.0, -50), { s: 1.5 });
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
    case 'hook': fx1('ti', 20, 100, (p, t) => T.fxTitle(p, t, '38 MIN', '#ffd23a', 96), AT(P(0, 20, -30), 3.2), 3.2, { order: 9 }); break;
    case 'died': fx1('ti', 118, 185, (p, t) => T.fxTitle(p, t, '1896', '#ffd23a', 100), AT(P(0, 26, -40), 3.2), 3.2, { order: 9 }); break;
    case 'declare': fx1('tg', 300, 420, (p, t) => T.fxTag(p, t, 'SELF-CROWNED'), AT(P(CX, 11, -7), 1.9), 1.9, { order: 9 }); break;
    case 'britain': fx1('tg', 475, 560, (p, t) => T.fxTag(p, t, 'WRONG MAN'), AT(P(-7, 8, -24), 1.8), 1.8, { order: 9 }); break;
    case 'navy': fx1('tg', 575, 680, (p, t) => T.fxTag(p, t, 'FIVE WARSHIPS'), AT(P(-2, 15, -34), 2.0), 2.0, { order: 9 }); break;
    case 'ultimatum': fx1('st', 700, 768, (p, t) => T.fxStamp(p, t, 'LEAVE BY 9'), AT(P(0, 20, -40), 2.1), 2.0, { order: 9 }); break;
    case 'no': fx1('st', 776, 809, (p, t) => T.fxStamp(p, t, 'NO.'), AT(P(CX, 9, -6), 2.0), 2.0, { order: 9 }); break;
    case 'fire': fx1('ti', 1003, 1049, (p, t) => T.fxTitle(p, t, 'FIRE!', '#ff5a3a', 100), AT(P(0, 18, -30), 2.8), 2.8, { order: 9 }); break;
    case 'flee': fx1('tg', 1155, 1238, (p, t) => T.fxTag(p, t, 'HE BOLTED'), AT(P(25, 10, -42), 1.8), 1.8, { order: 9 }); break;
    case 'stamp': fx1('st', 1322, 1362, (p, t) => T.fxStamp(p, t, '38 MINUTES'), AT(P(0, 18, -40), 2.2), 2.2, { order: 9 }); break;
    case 'end': fx1('ti', 1370, 1420, (p, t) => T.fxTitle(p, t, 'SHORTEST WAR', '#ffd23a', 64), AT(P(0, 20, -40), 3.4), 3.4, { order: 9 }); break;
  }
  return out;
};
