// "The Great Moon Hoax" — shot plan timed to the Kokoro am_michael voice (45.6 s, 30 fps, 1367 frames; end card added after)
// Phrase frames: 5-42 "In 1835," | 58-160 "a New York newspaper announced that bat-people were living on the moon." |
// 173-207 "And the city believed it." | 228-373 "The New York Sun said a famous astronomer had aimed a huge new telescope at the moon." |
// 387-418 "And found oceans." | 430-449 "Forests." | 461-485 "Unicorns." | 497-587 "Beavers that walked on two legs and carried their babies." |
// 608-636 "Then, on day four," | 647-703 "winged people with copper-colored hair," | 716-770 "flying over a temple of sapphire." |
// 783-832 "The paper called them man-bats." | 853-928 "Papers across America reprinted it as fact." | 953-985 "None of it was real." |
// 998-1079 "A reporter named Richard Locke made the whole thing up." | 1100-1143 "But the astronomer was real." |
// 1157-1243 "He was at the Cape of Good Hope with a real telescope." | 1256-1348 "And he got tired of explaining that he had never seen a bat-man."
// The moon scenes are the newspaper's invention, so they are lit like a storybook; the Cape at the end is the real world, in daylight.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1367;
export const SHOTS = [
  { id: 'hook', a: 0, b: 172, light: 'night' },
  { id: 'crowd', a: 173, b: 227, light: 'night' },
  { id: 'scope', a: 228, b: 386, light: 'starry' },
  { id: 'ocean', a: 387, b: 460, light: 'lunar' },
  { id: 'uni', a: 461, b: 496, light: 'lunar' },
  { id: 'beaver', a: 497, b: 607, light: 'lunar' },
  { id: 'four', a: 608, b: 646, light: 'lunar' },
  { id: 'batmen', a: 647, b: 782, light: 'lunar' },
  { id: 'name', a: 783, b: 852, light: 'lunar' },
  { id: 'spread', a: 853, b: 952, light: 'dawn' },
  { id: 'real', a: 953, b: 997, light: 'warm' },
  { id: 'locke', a: 998, b: 1099, light: 'warm' },
  { id: 'cape', a: 1100, b: 1255, light: 'day' },
  { id: 'end', a: 1256, b: 1366, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 180, fogFar: 1600, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.28, shadowExt: 14 };
export const LIGHTS = {
  night: { ...base, az: 180, el: 62, sky: '#9aaad8', ground: '#4a4e5e', hemi: 1.55, sun: '#cfe0ff', sunI: 1.1, fog: '#2e3850', skyTop: '#101830', skyHor: '#3a4a74', gain: '#dce6ff', sat: 0.9, vig: 0.42 },
  starry: { ...base, az: 150, el: 54, sky: '#94a4cc', ground: '#363a44', hemi: 1.2, sun: '#d8e4ff', sunI: 1.2, fog: '#333d55', skyTop: '#0c1428', skyHor: '#44547e', gain: '#e0e8ff', sat: 0.92, vig: 0.4 },
  lunar: { ...base, az: 120, el: 30, sky: '#b8c0d0', ground: '#55525a', hemi: 1.1, sun: '#fffdf4', sunI: 2.8, fog: '#4a5068', skyTop: '#0a0e1e', skyHor: '#5a6488', gain: '#f6f8ff', sat: 1.08, vig: 0.4 },
  dawn: { ...base, az: 95, el: 16, sky: '#c8c0c8', ground: '#6a6058', hemi: 1.35, sun: '#ffd0a8', sunI: 1.9, fog: '#c8b4a8', skyTop: '#3a5a9a', skyHor: '#f0c098', gain: '#fff0e4', sat: 1.05, vig: 0.3 },
  warm: { ...base, az: 215, el: 36, sky: '#f0dcbc', ground: '#8a7a5a', hemi: 1.3, sun: '#ffe0b0', sunI: 2.3, fog: '#e8d4b4', skyTop: '#4a7ac8', skyHor: '#f4dcb8', gain: '#fff2e0', sat: 1.1, vig: 0.3 },
  day: { ...base, az: 160, el: 44, sky: '#d8e8f4', ground: '#8a7a5a', hemi: 1.25, sun: '#fff4e0', sunI: 2.6, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  gold: { ...base, az: 238, el: 19, sky: '#f0d4b0', ground: '#8a6a4a', hemi: 1.2, sun: '#ffc888', sunI: 2.4, fog: '#f0c8a0', skyTop: '#5a6ab0', skyHor: '#f8c890', gain: '#fff0dc', sat: 1.14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const CX = 300, MX = 600, PX = 900;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0.9, 2.1, 11.0), look: P(0, 6.0, -44), fov: 52 }, { f: 172, pos: P(0.4, 2.6, 8.6), look: P(0, 6.6, -44), fov: 50 }],
  crowd: [{ f: 173, pos: P(0.4, 1.9, 6.6), look: P(0, 1.45, 0), fov: 52 }, { f: 227, pos: P(0.3, 1.8, 5.8), look: P(0, 1.4, 0), fov: 50 }],
  scope: [{ f: 228, pos: P(PX + 8.2, 2.3, 13.6), look: P(PX + 2.8, 4.0, 2.2), fov: 52 }, { f: 386, pos: P(PX + 7.4, 2.6, 11.8), look: P(PX + 2.8, 4.2, 2.2), fov: 50 }],
  ocean: [{ f: 387, pos: P(MX - 15, 3.6, 27), look: P(MX + 2, 2.6, -10), fov: 56 }, { f: 460, pos: P(MX - 11, 3.2, 23), look: P(MX + 2, 2.6, -10), fov: 54 }],
  uni: [{ f: 461, pos: P(MX - 7.5, 1.5, 7.4), look: P(MX - 7.0, 1.0, 0.4), fov: 48 }, { f: 496, pos: P(MX - 7.2, 1.45, 6.8), look: P(MX - 7.0, 1.0, 0.4), fov: 48 }],
  beaver: [{ f: 497, pos: P(MX + 3.4, 1.7, 8.2), look: P(MX + 3.0, 1.25, 1.0), fov: 50 }, { f: 607, pos: P(MX + 3.2, 1.6, 6.9), look: P(MX + 3.0, 1.2, 1.0), fov: 48 }],
  four: [{ f: 608, pos: P(MX - 2, 3.0, 16), look: P(MX + 1, 5.0, -14), fov: 54 }, { f: 646, pos: P(MX - 1.4, 3.2, 14.4), look: P(MX + 1, 5.2, -14), fov: 53 }],
  batmen: [{ f: 647, pos: P(MX - 3.5, 3.4, 15.5), look: P(MX + 0.5, 5.4, -16), fov: 54 }, { f: 782, pos: P(MX - 1.6, 3.8, 12.6), look: P(MX + 0.5, 5.6, -16), fov: 52 }],
  name: [{ f: 783, pos: P(MX - 5.2, 2.6, 8.0), look: P(MX - 5.0, 2.2, 2.0), fov: 48 }, { f: 852, pos: P(MX - 5.1, 2.5, 7.0), look: P(MX - 5.0, 2.2, 2.0), fov: 46 }],
  spread: [{ f: 853, pos: P(0.5, 2.0, 7.2), look: P(0, 1.7, 0), fov: 54 }, { f: 952, pos: P(0.2, 2.1, 6.0), look: P(0, 1.7, 0), fov: 52 }],
  real: [{ f: 953, pos: P(CX - 2.0, 1.8, 7.0), look: P(CX - 2.2, 1.35, 1.2), fov: 50 }, { f: 997, pos: P(CX - 2.1, 1.75, 6.4), look: P(CX - 2.2, 1.35, 1.2), fov: 49 }],
  locke: [{ f: 998, pos: P(CX - 1.6, 1.7, 5.9), look: P(CX - 2.2, 1.3, 1.2), fov: 50 }, { f: 1099, pos: P(CX - 1.9, 1.6, 5.2), look: P(CX - 2.2, 1.3, 1.2), fov: 48 }],
  cape: [{ f: 1100, pos: P(PX + 8.4, 2.2, 13.0), look: P(PX + 2.8, 3.8, 2.2), fov: 52 }, { f: 1255, pos: P(PX + 7.6, 2.1, 11.2), look: P(PX + 3.0, 3.2, 2.2), fov: 50 }],
  end: [{ f: 1256, pos: P(PX + 5.6, 1.9, 10.0), look: P(PX + 7.6, 1.6, 5.6), fov: 50 }, { f: 1366, pos: P(PX + 5.3, 1.85, 9.2), look: P(PX + 7.6, 1.6, 5.6), fov: 48 }],
};
const KICKS = [{ f: 608, a: 0.006 }, { f: 953, a: 0.008 }, { f: 1256, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[173, 0.3], [228, 0.5], [387, 0.7], [461, 0.2], [497, 0.2], [608, 0.5], [647, 0.3], [783, 0.2], [853, 0.6], [953, 0.5], [998, 0.2], [1100, 0.7], [1256, 0.3]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(-0.25, 1.5, 1.5), crowd: P(0, 1.4, 0.2), scope: P(PX + 4.9, 1.4, 5.2), ocean: P(MX, 2.0, -6), uni: P(MX - 7, 1.0, 0.4),
  beaver: P(MX + 3, 1.2, 1.0), four: P(MX + 0.4, 6.0, 3.0), batmen: P(MX + 0.5, 5.2, -14), name: P(MX - 5, 2.2, 2.0), spread: P(0, 1.6, 0.4),
  real: P(CX - 2.2, 1.35, 1.2), locke: P(CX - 2.2, 1.3, 1.2), cape: P(PX + 4.9, 1.4, 5.2), end: P(PX + 7.6, 1.5, 6.2) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { hook: 6, name: 6, end: 8, locke: 8, four: 5 }[S.id] ?? 11, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => ({ onTheMoon: shotAt(f).light === 'lunar' });

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const CRE = (T, fn, name, o, pos, s, extra = {}) => ({ key: name + JSON.stringify(o), draw: (p) => fn(p, o), x: pos[0], y: pos[1], z: pos[2], s, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const cblink = (f, seed) => blinkAt(f, seed) > 0.4;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, { ground: pos[1], ...extra }));
  const bat = (o, pos, s, extra = {}) => out.push(CRE(T, T.manbat, 'mb', { blink: cblink(f, 61), ...o }, pos, s, { ground: pos[1], ...extra }));
  const bvr = (o, pos, s, extra = {}) => out.push(CRE(T, T.beaver, 'bv', { blink: cblink(f, 63), ...o }, pos, s, { ground: pos[1], ...extra }));
  const uni = (o, pos, s, extra = {}) => out.push(CRE(T, T.unicorn, 'un', { blink: cblink(f, 65), ...o }, pos, s, { ground: pos[1], ...extra }));
  switch (S.id) {
    case 'hook': {
      per('newsboy', 3, { expr: 'grin', facing: -0.2, look: -0.3, L: 'hang', R: 'up', hold: { side: 1, item: 'newspaper' } }, P(-0.25, 0, 1.5));
      per('town1', 31, { expr: 'awe', facing: 0.4, look: 0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'newspaper' } }, P(2.0, 0, -1.2));
      per('town4', 37, { expr: 'smile', facing: -0.3, look: -0.4, L: 'hang', R: 'hang', step: q((f * 0.05) % 1, 2) }, P(-2.6, 0, -4.0));
      // man-bats crossing the moon
      for (const [i, x0, y, z, s] of [[0, -54, 52, -200, 22], [1, 10, 96, -240, 26], [2, 38, 34, -180, 18]]) {
        const x = x0 + (((f + i * 40) * 0.42) % 150) - 30;
        bat({ pose: 'fly', phase: q(((f * 0.045 + i * 0.33) % 1), 2), expr: 'calm' }, P(x, y + Math.sin(f * 0.05 + i * 2) * 4, z), s, { blob: false, shadow: false });
      }
      break;
    }
    case 'crowd': case 'spread': {
      const late = S.id === 'spread';
      per('town1', 31, { expr: late ? 'grin' : 'awe', facing: 0.35, look: 0.45, L: 'hang', R: 'hold', hold: { side: 1, item: 'newspaper' } }, P(-1.35, 0, 0.6));
      per('town2', 33, { expr: 'shock', facing: -0.3, look: -0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'newspaper' } }, P(0.95, 0, -0.2));
      per('kid', 35, { expr: 'grin', facing: 0.3, look: 0.5, L: 'hang', R: 'point' }, P(-0.4, 0, 1.9), { s: 0.72 });
      per('town3', 39, { expr: late ? 'awe' : 'smile', facing: -0.25, look: -0.35, L: 'hang', R: 'hold', hold: { side: 1, item: 'newspaper' } }, P(1.9, 0, -1.4));
      if (late) per('newsboy', 3, { expr: 'grin', facing: 0.3, look: 0.4, L: 'hang', R: 'up', hold: { side: 1, item: 'newspaper' } }, P(-2.4, 0, -2.6));
      break;
    }
    case 'scope': case 'cape': {
      const real = S.id === 'cape';
      per('herschel', 11, { expr: real ? 'smile' : 'awe', facing: -0.3, look: -0.45, L: 'hang', R: real ? 'point' : 'temple' }, P(PX + 4.9, 0, 5.2));
      break;
    }
    case 'ocean': {
      uni({ phase: q((f * 0.05) % 1, 2) }, P(MX - 18, 0, 1.5), 1.0, { flip: true });
      bvr({ phase: q((f * 0.06) % 1, 2), baby: true }, P(MX + 7.5, 0, 2.5), 1.1);
      for (const [i, x, y, z] of [[0, MX + 14, 6.0, -13], [1, MX - 5, 8.0, -17]]) bat({ pose: 'fly', phase: q(((f * 0.05 + i * 0.4) % 1), 2) }, P(x, y, z), 1.8, { blob: false, shadow: false });
      break;
    }
    case 'uni':
      uni({ phase: q((f * 0.085) % 1, 2) }, P(lerp(MX - 8.6, MX - 5.8, smooth(ramp(f, 461, 496))), 0, 0.4), 1.0);
      break;
    case 'beaver': {
      const k = smooth(ramp(f, 497, 560));
      bvr({ phase: q((f * 0.075) % 1, 2), baby: true }, P(MX + 3.0, 0, lerp(-1.2, 1.1, k)), 1.15);
      break;
    }
    case 'four': case 'batmen': case 'name': {
      if (S.id === 'name') { bat({ pose: 'perch', expr: 'happy', phase: q((f * 0.03) % 1, 2), look: 0.3 }, P(MX - 5.0, 0, 2.0), 1.3); break; }
      const n = S.id === 'four' ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const t = (f * 0.012 + i * 0.21) % 1, a = t * Math.PI * 2;
        bat({ pose: 'fly', phase: q(((f * 0.05 + i * 0.27) % 1), 2), expr: i % 2 ? 'calm' : 'happy' },
          P(MX + Math.cos(a + i * 1.57) * 6.5 - 1, 4.2 + i * 1.6 + Math.sin(a * 2 + i) * 0.6, -9 + Math.sin(a + i * 1.7) * 3), 2.3, { blob: false, shadow: false });
      }
      break;
    }
    case 'real': case 'locke': {
      const writing = S.id === 'locke';
      per('locke', 9, { expr: writing ? 'smug' : 'neutral', facing: 0.35, look: 0.5, L: 'hang', R: writing ? 'hold' : 'hip', hold: writing ? { side: 1, item: 'quill' } : undefined }, P(CX - 2.3, 0, 1.4));
      per('editor', 13, { expr: 'laugh', facing: -0.3, look: -0.45, L: 'belly', R: 'belly' }, P(CX + 1.5, 0, -1.0));
      break;
    }
    case 'end':
      per('herschel', 11, { expr: 'weary', facing: 0.3, look: 0.4, L: 'hang', R: 'hold', hold: { side: 1, item: 'letter' } }, P(PX + 7.6, 0, 6.2));
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  const loop = (key, t0, t1, per, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(((f - t0) / per) % 1, 2); out.push(FX(key + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 5, 78, (p, t) => T.fxTitle(p, t, '1835', '#ffd23a', 130), P(-0.2, 3.9, 1.5), 0.85, { order: 8 }); break;
    case 'crowd': fx1('hu', 176, 216, (p, t) => T.fxHuh(p, t, '?!'), P(0.1, 2.1, 0.4), 0.5, { order: 8 }); break;
    case 'scope': fx1('bn', 236, 330, (p, t) => T.fxBanner(p, t, 'THE SUN'), P(PX + 5.4, 2.4, 6.4), 0.62, { order: 8 }); break;
    case 'uni': fx1('tw', 466, 494, T.fxTwinkle, P(MX - 6.4, 1.9, 0.6), 0.5, { order: 8 }); break;
    case 'four': fx1('ti', 610, 672, (p, t) => T.fxTitle(p, t, 'DAY FOUR', '#ffd23a', 92), P(MX + 0.4, 4.0, 3.0), 3.2, { order: 8 }); break;
    case 'batmen': fx1('tw', 716, 772, T.fxTwinkle, P(MX + 0.4, 5.6, -13.5), 1.4, { order: 4 }); break;
    case 'name': fx1('tg', 786, 852, (p, t) => T.fxTag(p, t, 'MAN-BATS'), P(MX - 5.6, 2.35, 3.4), 0.52, { order: 8 }); break;
    case 'spread':
      for (const [i, t0, x, y] of [[0, 856, -1.5, 2.3], [1, 884, 1.4, 2.6], [2, 912, -0.4, 3.0]])
        loop('nw' + i, t0, 952, 38, T.fxNews, P(x, y, 1.6), 0.6, { order: 8 });
      break;
    case 'real': fx1('st', 956, 998, (p, t) => T.fxStamp(p, t, 'FAKE'), P(CX - 2.2, 1.95, 2.6), 0.5, { order: 9 }); break;
    case 'locke': fx1('bn', 1002, 1082, (p, t) => T.fxBanner(p, t, 'RICHARD LOCKE'), P(CX - 2.2, 2.25, 2.4), 0.6, { order: 8 }); break;
    case 'cape': fx1('tw', 1162, 1210, T.fxTwinkle, P(PX + 1.8, 5.8, 3.6), 0.6, { order: 8 }); break;
    case 'end': fx1('st', 1258, 1367, (p, t) => T.fxStamp(p, t, 'NO BAT-MEN'), P(PX + 7.4, 2.05, 6.0), 0.42, { order: 9 }); break;
  }
  return out;
};
