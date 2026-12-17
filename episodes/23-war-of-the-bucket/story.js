// "The War of the Bucket" — shot plan timed to the Kokoro am_michael voice (43.97 s, 30 fps, 1319 frames; end card added after)
// Phrase frames: 5-40 "In 1325," | 52-105 "two Italian cities went to war." | 119-168 "Everyone remembers the bucket." |
// 180-226 "The bucket was not the reason." | 249-342 "Modena and Bologna had raided each other for years." |
// 355-463 "The real spark was a hilltop fortress called Monteveglio," | 478-526 "which Modena took that September." |
// 546-620 "Bologna marched out with thirty-two thousand men." | 633-676 "Modena had seven thousand." |
// 691-783 "The battle began at sunset and was over in two hours." | 803-831 "Bologna lost." |
// 852-908 "The Modenese chased them home," | 925-1001 "then held a horse race outside the city gates," | 1011-1036 "just to be rude." |
// 1061-1164 "On the way out they pulled a wooden bucket off a well and took it home." |
// 1186-1223 "Seven hundred years later," | 1236-1300 "the bucket is all anyone remembers."
// The tower room is the hero set: the bucket hangs there at 119 and still hangs there at 1236, so the payoff lands on a shot we opened with.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1319;
export const SHOTS = [
  { id: 'hook', a: 0, b: 118, light: 'day' },
  { id: 'relic', a: 119, b: 248, light: 'vault' },
  { id: 'raid', a: 249, b: 354, light: 'dusk' },
  { id: 'fort', a: 355, b: 477, light: 'gold' },
  { id: 'took', a: 478, b: 545, light: 'gold' },
  { id: 'many', a: 546, b: 632, light: 'day' },
  { id: 'few', a: 633, b: 690, light: 'sunset' },
  { id: 'fray', a: 691, b: 802, light: 'sunset' },
  { id: 'lost', a: 803, b: 851, light: 'sunset' },
  { id: 'chase', a: 852, b: 924, light: 'sunset' },
  { id: 'race', a: 925, b: 1010, light: 'gold' },
  { id: 'rude', a: 1011, b: 1060, light: 'gold' },
  { id: 'well', a: 1061, b: 1185, light: 'gold' },
  { id: 'today', a: 1186, b: 1235, light: 'today' },
  { id: 'end', a: 1236, b: 1318, light: 'vault' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 180, fogFar: 1600, sat: 1.1, glint: '#e9f6ff', waterDeep: '#2a5a74', waterShal: '#58929f', vig: 0.3, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 152, el: 44, sky: '#d8e4f0', ground: '#8a8058', hemi: 1.25, sun: '#fff4e0', sunI: 2.5, fog: '#cfdeec', skyTop: '#3a76c4', skyHor: '#dce8f2', gain: '#fffaf2' },
  gold: { ...base, az: 206, el: 26, sky: '#f0dcae', ground: '#8a6a44', hemi: 1.3, sun: '#ffd68c', sunI: 2.4, fog: '#e8cf9e', skyTop: '#4a6ab4', skyHor: '#f4dca8', gain: '#fff0d4', sat: 1.14 },
  dusk: { ...base, az: 236, el: 14, sky: '#d8b48c', ground: '#6a5440', hemi: 1.15, sun: '#ffb45c', sunI: 2.0, fog: '#c49a74', skyTop: '#3a4a86', skyHor: '#e0a870', gain: '#ffe4bc', sat: 1.08, vig: 0.36 },
  sunset: { ...base, az: 250, el: 8, sky: '#e8a46c', ground: '#5a4636', hemi: 1.1, sun: '#ff9a46', sunI: 2.6, fog: '#d88a52', skyTop: '#2e3e7c', skyHor: '#f09a4a', gain: '#ffdfae', sat: 1.2, vig: 0.4 },
  vault: { ...base, az: 196, el: 30, sky: '#c0a884', ground: '#5a4836', hemi: 0.95, sun: '#ffdca0', sunI: 1.5, fog: '#8a7458', skyTop: '#3a4a7a', skyHor: '#c0a884', gain: '#ffeccc', sat: 1.0, vig: 0.46 },
  today: { ...base, az: 168, el: 50, sky: '#dde8f4', ground: '#8a8070', hemi: 1.35, sun: '#fffaf0', sunI: 2.4, fog: '#d4e2f0', skyTop: '#3a7ace', skyHor: '#e0ebf4', gain: '#fffcf6', sat: 1.06 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const FX0 = 300, RX = 600, ZX = 900, BX = 1200, PX = 1500;
const WELL = P(BX + 5.2, 0, 5.4);            // the public well out on the road past the gate
const HOOK = P(0, 4.0, -1);                   // the iron ring up in the vault

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(FX0 + 2.2, 6.4, 23), look: P(FX0 + 0.5, 1.6, -24), fov: 57 }, { f: 118, pos: P(FX0 + 1.4, 5.4, 18), look: P(FX0 + 0.5, 1.5, -24), fov: 55 }],
  relic: [{ f: 119, pos: P(0.5, 2.25, 1.9), look: P(0, 2.15, -1), fov: 46 }, { f: 248, pos: P(0.35, 2.2, 1.5), look: P(0, 2.1, -1), fov: 44 }],
  raid: [{ f: 249, pos: P(FX0 + 1.6, 2.3, 14.2), look: P(FX0 + 0.1, 1.4, 3.2), fov: 50 }, { f: 354, pos: P(FX0 + 1.1, 2.2, 12.8), look: P(FX0 - 0.1, 1.4, 3.2), fov: 48 }],
  fort: [{ f: 355, pos: P(RX + 10, 4.2, 21), look: P(RX + 1, 9.2, -6), fov: 52 }, { f: 477, pos: P(RX + 8.6, 4.4, 18.6), look: P(RX + 1, 9.6, -6), fov: 50 }],
  took: [{ f: 478, pos: P(RX + 6.4, 8.6, 10.4), look: P(RX + 1.2, 11.4, -6), fov: 48 }, { f: 545, pos: P(RX + 5.6, 8.8, 9.0), look: P(RX + 1.2, 11.6, -6), fov: 46 }],
  many: [{ f: 546, pos: P(BX + 9.4, 3.6, 21), look: P(BX + 1, 4.8, -3), fov: 54 }, { f: 632, pos: P(BX + 8.2, 3.5, 18.6), look: P(BX + 1, 4.6, -3), fov: 52 }],
  few: [{ f: 633, pos: P(ZX + 1.9, 2.1, 10.6), look: P(ZX, 1.5, 0.6), fov: 50 }, { f: 690, pos: P(ZX + 1.5, 2.0, 9.4), look: P(ZX, 1.5, 0.6), fov: 48 }],
  fray: [{ f: 691, pos: P(ZX + 2.6, 2.8, 11.6), look: P(ZX, 2.2, -0.6), fov: 53 }, { f: 802, pos: P(ZX + 1.9, 2.7, 10.2), look: P(ZX, 2.2, -0.6), fov: 51 }],
  lost: [{ f: 803, pos: P(ZX + 2.8, 2.0, 9.6), look: P(ZX - 0.4, 1.5, 0.6), fov: 58 }, { f: 851, pos: P(ZX + 2.4, 1.95, 8.6), look: P(ZX - 0.4, 1.5, 0.6), fov: 56 }],
  chase: [{ f: 852, pos: P(ZX + 2.6, 2.0, 9.4), look: P(ZX - 0.6, 1.5, 0.4), fov: 58 }, { f: 924, pos: P(ZX + 2.0, 1.95, 8.4), look: P(ZX - 0.2, 1.5, 0.4), fov: 56 }],
  race: [{ f: 925, pos: P(BX + 1.2, 2.0, 9.6), look: P(BX + 0.2, 1.3, 1.2), fov: 56 }, { f: 1010, pos: P(BX + 0.8, 1.95, 8.6), look: P(BX + 0.2, 1.3, 1.2), fov: 54 }],
  rude: [{ f: 1011, pos: P(BX + 3.8, 2.5, 9.6), look: P(BX + 2.2, 3.5, -2.4), fov: 58 }, { f: 1060, pos: P(BX + 3.4, 2.5, 8.8), look: P(BX + 2.2, 3.7, -2.4), fov: 56 }],
  well: [{ f: 1061, pos: P(BX + 8.6, 2.0, 12.8), look: P(BX + 5.8, 1.4, 5.4), fov: 52 },
         { f: 1130, pos: P(BX + 8.8, 2.1, 12.2), look: P(BX + 6.0, 1.5, 5.4), fov: 50 },
         { f: 1185, pos: P(BX + 10.4, 2.2, 12.8), look: P(BX + 7.4, 1.5, 5.2), fov: 50 }],
  today: [{ f: 1186, pos: P(PX + 13.4, 2.0, 23), look: P(PX + 11, 18.2, -12), fov: 60 }, { f: 1235, pos: P(PX + 13.0, 2.0, 21.2), look: P(PX + 11, 18.8, -12), fov: 58 }],
  end: [{ f: 1236, pos: P(0.4, 2.2, 1.7), look: P(0, 2.1, -1), fov: 45 }, { f: 1318, pos: P(0.12, 2.1, 1.05), look: P(0, 2.0, -1), fov: 40 }],
};
const KICKS = [{ f: 691, a: 0.007 }, { f: 803, a: 0.007 }, { f: 1011, a: 0.005 }, { f: 1236, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[119, 0.6], [249, 0.5], [355, 0.5], [478, 0.2], [546, 0.6], [633, 0.3], [691, 0.5], [803, 0.3], [852, 0.2], [925, 0.5], [1011, 0.2], [1061, 0.5], [1186, 0.7], [1236, 0.6]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(FX0 + 1, 3.0, -26), relic: P(0, 2.1, -1), raid: P(FX0 - 1, 1.6, -5), fort: P(RX + 1, 10.4, -6), took: P(RX + 1.2, 11.4, -6),
  many: P(BX + 1.6, 1.6, 2.4), few: P(ZX, 1.6, 0.5), fray: P(ZX, 2.3, -1), lost: P(ZX - 0.6, 1.7, -1), chase: P(ZX - 1.4, 1.6, -1.5),
  race: P(BX + 0.6, 1.5, 0.6), rude: P(BX + 1.2, 1.6, 3.4), well: P(BX + 5.2, 1.5, 5.4), today: P(PX + 11, 16, -12), end: P(0, 2.05, -1) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { relic: 6, end: 5, well: 8, rude: 9, few: 10, took: 9 }[S.id] ?? 12, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const id = shotAt(f).id;
  return { wind: id === 'took' || id === 'many' || id === 'rude' ? 1 : 0.45, smoke: id === 'raid' ? 1 : id === 'lost' || id === 'chase' ? 0.4 : 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const BKT = (T, o, pos, s, extra = {}) => ({ key: 'bk' + JSON.stringify(o), draw: (p) => T.bucket(p, o), x: pos[0], y: pos[1], z: pos[2], s, blob: false, ...extra });
const HRS = (T, o, pos, s, extra = {}) => ({ key: 'hr' + JSON.stringify(o), draw: (p) => T.horseSide(p, o), x: pos[0], y: pos[1], z: pos[2], s, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
/** an effect card positioned by the middle of its drawing rather than by the card's foot */
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];
const MODS = { a: '#e8c050', b: '#2a4a8a' }, BOLS = { a: '#c8282b', b: '#f4f2ec' };
const HS = 1.25, BACK = 0.352 * 2.25 * HS;      // where a rider sits on the horse card's back

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, { ground: pos[1], ...extra }));
  const bkt = (o, pos, s, extra = {}) => out.push(BKT(T, o, pos, s, { ground: pos[1], ...extra }));
  /** a horse with a rider on its back, both facing the way it runs */
  const ride = (who, seed, ph, pos, col) => {
    out.push(HRS(T, { ph: q(ph, 2), col }, pos, HS, { ground: pos[1] }));
    per(who, seed, { expr: 'grin', facing: 0.3, look: 0.4, L: 'hang', R: 'up', tilt: q(6 * Math.sin(ph * 6.28), 1) }, P(pos[0] - 0.14, pos[1] + BACK, pos[2] - 0.02), { s: 0.6, order: 4 });
  };
  switch (S.id) {
    case 'hook': break;                                    // the plain speaks for itself
    case 'relic': case 'end': {
      const late = S.id === 'end', t0 = late ? 1236 : 119;
      bkt({ pose: 'chain', sw: q(2.6 * Math.sin((f - t0) * 0.045), 2) }, P(0, 1.92, -1), 0.9);
      if (late) per('vis1', 61, { expr: 'awe', facing: -0.3, look: -0.4, L: 'hang', R: 'hang' }, P(1.55, 0, 0.3), { s: 0.9 });
      break;
    }
    case 'raid': {
      const k = smooth(ramp(f, 252, 350));
      per('mod', 3, { expr: 'fierce', facing: 0.3, look: 0.4, L: 'hold', R: 'up',
        hold: { side: 1, item: 'torch' }, hold2: { side: -1, item: 'shield', ...MODS } }, P(FX0 - 1.35 + k * 0.45, 0, 4.4), { s: 1.05 });
      per('bol', 7, { expr: 'fierce', facing: -0.3, look: -0.45, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...BOLS } }, P(FX0 + 1.85 - k * 0.4, 0, 2.6), { s: 1.05 });
      per('mod2', 11, { expr: 'stern', facing: 0.25, look: 0.3, L: 'hang', R: 'hold', hold: { side: 1, item: 'torch' } }, P(FX0 - 3.4, 0, 7.4), { s: 0.95 });
      break;
    }
    case 'fort': break;                                    // the crag, with its banner already Modenese
    case 'took':
      per('passer', 5, { expr: 'smug', facing: 0.3, look: 0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'banner', col: '#e8c050' } }, P(RX + 2.6, 11.0, -3.9), { s: 1.0 });
      per('mod', 3, { expr: 'grin', facing: -0.3, look: -0.4, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...MODS } }, P(RX - 0.6, 11.0, -3.9), { s: 1.0 });
      break;
    case 'many': {
      // the column still coming out through the gate
      const k = (f - 546) / 86;
      for (let i = 0; i < 5; i++) { const u = (k * 0.5 + i / 5) % 1, w = walk(u * 7, 1.1);
        per(i % 2 ? 'bol' : 'bol2', 21 + i, { expr: 'stern', facing: 0.25, look: 0.3, L: 'hold', R: 'hold', step: w.step,
          hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...BOLS } },
          P(BX - 1.4 + i * 1.25, 0, -1.4 + u * 7.4), { s: 0.98 - i * 0.02 }); }
      per('bolK', 31, { expr: 'stern', facing: 0.3, look: 0.35, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'banner', col: '#c8282b' }, hold2: { side: -1, item: 'shield', ...BOLS } }, P(BX + 3.2, 0, 4.4), { s: 1.05 });
      break;
    }
    case 'few':
      per('passer', 5, { expr: 'stern', facing: 0.3, look: 0.4, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'banner', col: '#e8c050' }, hold2: { side: -1, item: 'shield', ...MODS } }, P(ZX - 0.45, 0, 1.0), { s: 1.05 });
      per('mod', 3, { expr: 'fierce', facing: 0.25, look: 0.3, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...MODS } }, P(ZX + 1.1, 0, 0.2), { s: 1.0 });
      per('mod2', 13, { expr: 'stern', facing: 0.2, look: 0.25, L: 'hang', R: 'hold', hold: { side: 1, item: 'spear' } }, P(ZX - 1.75, 0, -0.9), { s: 0.96 });
      per('modK', 17, { expr: 'stern', facing: 0.3, look: 0.3, L: 'hold', R: 'hold',
        hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...MODS } }, P(ZX + 2.3, 0, -1.9), { s: 0.94 });
      break;
    case 'fray': break;                                    // all of it inside the dust cloud
    case 'lost': case 'chase': {
      // the Bolognese streaming off to the right, the Modenese coming on behind
      const ch = S.id === 'chase', k = ch ? smooth(ramp(f, 856, 918)) : smooth(ramp(f, 806, 848));
      for (let i = 0; i < 3; i++) { const w = walk((f - S.a) / 30 * 3.4 + i * 0.4, 1.3);
        per(i % 2 ? 'bol' : 'bolK', 41 + i, { expr: i % 2 ? 'shock' : 'glum', facing: 0.4, look: 0.5, L: 'hang', R: 'up', step: w.step,
          tilt: q(10 + 4 * Math.sin((f + i * 9) * 0.3), 1) }, P(ZX + 0.5 + i * 1.0 + k * 1.8, 0, 1.4 - i * 1.5), { s: 1.0 - i * 0.04 }); }
      for (let i = 0; i < 2; i++) { const w = walk((f - S.a) / 30 * 3.0 + i * 0.5, 1.2);
        per(i ? 'mod2' : 'mod', 3 + i * 8, { expr: 'fierce', facing: 0.3, look: 0.4, L: 'hold', R: 'hold', step: w.step,
          hold: { side: 1, item: 'spear' }, hold2: { side: -1, item: 'shield', ...MODS } },
          P(ZX - 2.6 + i * 1.3 + k * 1.6, 0, -0.4 - i * 1.3), { s: 1.0 }); }
      break;
    }
    case 'race': {
      // the palio: two horses running the road outside the walls
      const k = (f - 925) / 86;
      ride('jock1', 51, (f * 0.16) % 1, P(BX - 2.6 + ((k * 5.6) % 5.6), 0, 1.0), '#6a4428');
      ride('jock2', 53, (f * 0.16 + 0.5) % 1, P(BX - 2.6 + ((k * 5.6 + 2.8) % 5.6), 0, 2.4), '#6e5440');
      break;
    }
    case 'rude':
      per('mod', 3, { expr: 'laugh', facing: -0.2, look: -0.35, L: 'hang', R: 'temple', tilt: q(-6 + 3 * Math.sin(f * 0.22), 1) }, P(BX + 2.6, 0, 4.0), { s: 1.05 });
      per('mod2', 11, { expr: 'grin', facing: -0.2, look: -0.3, L: 'hang', R: 'up' }, P(BX + 0.9, 0, 2.6), { s: 1.0 });
      for (let i = 0; i < 3; i++) per('bolW', 43 + i, { expr: i === 1 ? 'stern' : 'glum', facing: -0.2, look: -0.4, L: 'hang', R: 'hang' },
        P(BX + 2.9 + i * 1.5, 5.6, -1.75), { s: 0.54, order: 3 });
      break;
    case 'well': {
      // he lifts it off the hook, then walks off with it slung on his spear
      const lift = clamp(ramp(f, 1094, 1132), 0, 1), off = clamp(ramp(f, 1140, 1184), 0, 1);
      if (off < 0.02) {
        bkt({ pose: lift > 0.55 ? 'plain' : 'rope', tip: q(lift * 0.42, 2), sw: q(3.5 * Math.sin(f * 0.07), 2) },
          P(WELL[0] - 0.05, 1.3 + lift * 0.34, WELL[2] + 0.42), 0.78, { order: 6 });
        per('mod', 3, { expr: lift > 0.4 ? 'smug' : 'neutral', facing: -0.3, look: -0.45, L: 'reach', R: 'hang', lift: q(lift, 2) }, P(WELL[0] + 1.75, 0, WELL[2] + 0.75), { s: 1.05 });
      } else {
        const w = walk((f - 1140) / 30 * 2.2, 1.1);
        per('mod', 3, { expr: 'smug', facing: 0.3, look: 0.4, L: 'hang', R: 'hold', step: w.step, hold: { side: 1, item: 'spearBucket' } },
          P(WELL[0] + 1.6 + off * 2.2, 0, WELL[2] + 0.75 + off * 0.9), { s: 1.05 });
      }
      break;
    }
    case 'today':
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 5, 74, (p, t) => T.fxTitle(p, t, '1325', '#ffd23a', 128), AT(P(FX0 + 0.7, 12.0, -6), 13.5), 13.5, { order: 8 }); break;
    case 'relic':
      fx1('tg', 123, 178, (p, t) => T.fxTag(p, t, 'THE BUCKET'), AT(P(0.02, 2.98, -0.85), 1.1), 1.1, { order: 9 });
      fx1('bn', 186, 248, (p, t) => T.fxBanner(p, t, 'NOT THE REASON'), AT(P(0.0, 1.52, -0.9), 0.72), 0.72, { order: 9 });
      break;
    case 'raid': fx1('sm', 252, 352, T.fxSmoke, P(FX0 + 9, 2.2, -12), 2.6, { order: 2 }); break;
    case 'fort': fx1('bn', 362, 470, (p, t) => T.fxBanner(p, t, 'MONTEVEGLIO'), AT(P(RX + 1.0, 15.5, -4), 10.6), 10.6, { order: 8 }); break;
    case 'took': fx1('st', 486, 545, (p, t) => T.fxStamp(p, t, 'TAKEN'), AT(P(RX + 1.2, 14.6, -5.2), 2.9), 2.9, { order: 9 }); break;
    case 'many': fx1('bn', 552, 630, (p, t) => T.fxBanner(p, t, '32,000'), AT(P(BX + 1.2, 8.4, 2.0), 6.2), 6.2, { order: 8 }); break;
    case 'few': fx1('tg', 638, 690, (p, t) => T.fxTag(p, t, '7,000'), AT(P(ZX + 0.2, 3.35, 1.6), 2.6), 2.6, { order: 9 }); break;
    case 'fray': fx1('fr', 695, 800, T.fxFray, AT(P(ZX - 0.2, 3.6, -0.5), 4.3), 4.3, { order: 8 }); break;
    case 'lost': fx1('st', 806, 851, (p, t) => T.fxStamp(p, t, 'ROUTED'), AT(P(ZX - 0.4, 3.6, 0.8), 2.4), 2.4, { order: 9 }); break;
    case 'chase': fx1('hu', 860, 906, (p, t) => T.fxHuh(p, t, '!!'), AT(P(ZX + 0.8, 3.3, 0.8), 1.9), 1.9, { order: 8 }); break;
    case 'race': fx1('bn', 930, 1006, (p, t) => T.fxBanner(p, t, 'A HORSE RACE'), AT(P(BX + 0.3, 3.6, 2.0), 3.05), 3.05, { order: 8 }); break;
    case 'rude': fx1('je', 1014, 1060, T.fxJeer, AT(P(BX + 2.5, 2.7, 2.8), 3.4), 3.4, { order: 9 }); break;
    case 'well': fx1('tw', 1126, 1162, T.fxTwinkle, AT(P(WELL[0] + 0.12, 1.92, WELL[2] + 0.55), 0.62), 0.62, { order: 8 }); break;
    case 'today': fx1('ti', 1190, 1234, (p, t) => T.fxTitle(p, t, '700 YEARS', '#ffd23a', 96), AT(P(PX + 12.4, 13.0, 0), 9.6), 9.6, { order: 8 }); break;
    case 'end': fx1('tw', 1282, 1318, T.fxTwinkle, AT(P(0.26, 2.42, -0.86), 0.34), 0.34, { order: 8 }); break;
  }
  return out;
};
