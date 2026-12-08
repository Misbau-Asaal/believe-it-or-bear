// "Hachiko" — shot plan timed to the Kokoro am_michael voice (44.9 s, 30 fps, 1347 frames; end card added after)
// Phrase frames: 6-38 "For almost ten years," | 47-93 "one dog met the same train." | 108-150 "His owner was never on it." | 171-203 "In 1924," |
// 218-400 "a Tokyo professor named Hidesaburo Ueno adopted an Akita puppy called Hachi." | 412-432 "Every evening," | 442-501 "Hachi met him at
// Shibuya Station." | 523-563 "Then in 1925," | 577-633 "the professor died suddenly at work." | 649-695 "That evening, Hachi waited." |
// 708-728 "And the next." | 741-775 "Given to new homes," | 784-831 "he kept running back to the station." | 853-898 "A newspaper told his story," |
// 907-944 "and Japan fell in love." | 960-997 "In 1934," | 1007-1052 "they built him a bronze statue." | 1064-1116 "And Hachi came to the unveiling." |
// 1137-1195 "Today, at the professor's university," | 1209-1264 "a statue shows them together again." | 1277-1327 "Hachi, leaping up to greet him."
// The professor's death is never shown: an empty campus at dusk and a window going dark. The last beat is a fantasy: the bronze statue
// glows and the two of them come to life in colour.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1347;
export const SHOTS = [
  { id: 'hook', a: 0, b: 170, light: 'dusk' },
  { id: 'intro', a: 171, b: 411, light: 'day' },
  { id: 'evening', a: 412, b: 522, light: 'gold' },
  { id: 'died', a: 523, b: 648, light: 'dusk' },
  { id: 'waited', a: 649, b: 707, light: 'dusk' },
  { id: 'next', a: 708, b: 740, light: 'day' },
  { id: 'homes', a: 741, b: 852, light: 'day' },
  { id: 'news', a: 853, b: 959, light: 'day' },
  { id: 'statue', a: 960, b: 1063, light: 'day' },
  { id: 'unveil', a: 1064, b: 1136, light: 'day' },
  { id: 'today', a: 1137, b: 1276, light: 'autumn' },
  { id: 'leap', a: 1277, b: 1346, light: 'autumn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 160, el: 42, sky: '#d8e8f4', ground: '#8a7a5a', hemi: 1.25, sun: '#fff4e0', sunI: 2.5, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  gold: { ...base, az: 235, el: 18, sky: '#f0d4b0', ground: '#8a6a4a', hemi: 1.2, sun: '#ffc888', sunI: 2.4, fog: '#f0c8a0', skyTop: '#5a6ab0', skyHor: '#f8c890', gain: '#fff0dc', sat: 1.15 },
  dusk: { ...base, az: 250, el: 9, sky: '#c8a8b8', ground: '#5a4a50', hemi: 1.35, sun: '#ff9a6a', sunI: 1.7, fog: '#c89aa0', skyTop: '#3a4a8a', skyHor: '#f0a070', gain: '#ffe8e0', sat: 1.05, vig: 0.34 },
  autumn: { ...base, az: 200, el: 34, sky: '#e8e0c8', ground: '#8a7a4a', hemi: 1.3, sun: '#fff0cc', sunI: 2.5, fog: '#e4e4d8', skyTop: '#3a80d0', skyHor: '#e8ecf0', gain: '#fff8ea', sat: 1.18 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const HX = 300, SX = 600, CX = -300;
const H0 = P(-3.0, 0, -5.2);
const dogX = (f) => SX - 3 + Math.max(0, f - 748) * 0.085;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(-1.4, 0.95, -0.2), look: P(-4.6, 2.4, -9), fov: 50 }, { f: 170, pos: P(-1.7, 0.95, -1.2), look: P(-4.6, 2.3, -9), fov: 48 }],
  intro: [{ f: 171, pos: P(HX + 0.4, 1.5, 5.8), look: P(HX, 1.2, 0), fov: 46 }, { f: 411, pos: P(HX + 0.3, 1.4, 4.6), look: P(HX, 1.1, 0), fov: 44 }],
  evening: [{ f: 412, pos: P(-1.6, 1.5, 1.4), look: P(-4.2, 1.3, -6.2), fov: 48 }, { f: 522, pos: P(-2.0, 1.4, 0.2), look: P(-4.0, 1.2, -6.0), fov: 46 }],
  died: [{ f: 523, pos: P(CX + 13, 1.8, 10), look: P(CX + 12, 8, -21), fov: 50 }, { f: 648, pos: P(CX + 13, 2.4, 4), look: P(CX + 13, 8.4, -21), fov: 48 }],
  waited: [{ f: 649, pos: P(-1.6, 1.0, -1.6), look: P(-3.6, 1.1, -7.0), fov: 44 }, { f: 707, pos: P(-1.8, 0.95, -2.2), look: P(-3.6, 1.1, -7.0), fov: 44 }],
  next: [{ f: 708, pos: P(-0.6, 1.1, -1.4), look: P(-3.0, 1.1, -6.6), fov: 46 }, { f: 740, pos: P(-0.8, 1.1, -1.8), look: P(-3.0, 1.1, -6.6), fov: 46 }],
  homes: [{ f: 741, pos: P(SX - 2.8, 1.4, 4.4), look: P(SX - 3.4, 1.1, -3), fov: 48 }, { f: 784, pos: P(SX - 0.4, 1.3, 3.6), look: P(SX + 0.4, 0.9, -2), fov: 48 }],
  news: [{ f: 853, pos: P(-4.9, 1.6, 0.0), look: P(-6.2, 1.4, -4.4), fov: 46 }, { f: 898, pos: P(-5.0, 1.6, -0.6), look: P(-6.2, 1.5, -4.4), fov: 46 },
    { f: 925, pos: P(-2.8, 1.3, -0.2), look: P(-3.0, 0.9, -5.2), fov: 50 }, { f: 959, pos: P(-2.8, 1.3, -0.6), look: P(-3.0, 0.9, -5.2), fov: 48 }],
  statue: [{ f: 960, pos: P(2.0, 1.8, -0.4), look: P(3.2, 1.7, -5.6), fov: 48 }, { f: 1063, pos: P(2.3, 1.8, -1.3), look: P(3.2, 1.8, -5.6), fov: 46 }],
  unveil: [{ f: 1064, pos: P(1.4, 1.2, -1.0), look: P(2.7, 1.3, -5.6), fov: 50 }, { f: 1136, pos: P(1.6, 1.2, -1.7), look: P(2.7, 1.3, -5.6), fov: 48 }],
  today: [{ f: 1137, pos: P(CX + 1.6, 7, 14), look: P(CX, 10, -22), fov: 50 }, { f: 1205, pos: P(CX + 1.3, 2.3, 5.2), look: P(CX, 2.0, -2), fov: 46 }, { f: 1276, pos: P(CX + 1.1, 2.2, 4.2), look: P(CX, 2.0, -2), fov: 46 }],
  leap: [{ f: 1277, pos: P(CX + 0.7, 2.1, 2.8), look: P(CX, 2.05, -2), fov: 46 }, { f: 1346, pos: P(CX + 0.4, 2.1, 1.7), look: P(CX, 2.1, -2), fov: 44 }],
};
const KICKS = [{ f: 1036, a: 0.006 }, { f: 1292, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  if (S.id === 'homes' && f > 784) { const d = dogX(f); c.pos = [d - 0.46, 1.3, 3.6]; c.look = [d + 0.34, 0.9, -2]; } // track the trotting dog
  c.flash = 0;
  for (const [a, k] of [[171, 0.4], [412, 0.3], [523, 0.3], [649, 0.3], [708, 0.6], [741, 0.3], [853, 0.3], [960, 0.4], [1137, 0.5], [1292, 0.8]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(-3.0, 0.8, -5.0), intro: P(HX, 1.2, 1), evening: P(-4.0, 1.2, -5.4), died: P(CX + 9, 8, -21), waited: P(-3.0, 0.8, -5.0), next: P(-3.0, 0.8, -5.0),
  homes: P(SX, 0.8, -1.5), news: P(-5.8, 1.5, -3.6), statue: P(3.2, 1.6, -5.4), unveil: P(2.4, 1.0, -5.0), today: P(CX, 1.9, -2), leap: P(CX, 2.0, -2) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  let fo = FOCUS[S.id];
  if (S.id === 'homes') fo = P(dogX(f), 0.8, -1.2);
  if (S.id === 'news' && f > 905) fo = P(-3.0, 0.8, -5.0);
  return { focus: dist(C.pos, fo), cinf: { died: 4, today: f < 1190 ? 4 : 10 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const st = { helmet: null, lamps: id === 'hook' || id === 'waited' ? 1 : id === 'evening' ? 0.6 : 0, window: 0, statue: false, festive: false, veil: 0 };
  if (id === 'hook') st.trainX = lerp(70, 12, smooth(ramp(f, 30, 105)));
  if (id === 'died') st.window = 1 - smooth(ramp(f, 596, 626));
  if (id === 'statue' || id === 'unveil') { st.statue = true; st.festive = true; st.veil = id === 'unveil' ? 1 : smooth(ramp(f, 1028, 1046)); }
  if (id === 'news' || id === 'evening' || id === 'next' || id === 'waited') st.trainX = 14;
  return st; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => { T.bbPerson(p, who, o); if (o.bronze) T.bronze(p); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const DOGC = (T, o, pos, extra = {}) => ({ key: 'dog' + JSON.stringify(o), draw: (p) => { T.dog(p, o); if (o.bronze) T.bronze(p); }, x: pos[0], y: pos[1], z: pos[2], s: o.puppy ? 0.36 : 0.6, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const wag = (f, k = 0.35) => q(Math.sin(f * k), 1);
const dblink = (f, seed) => blinkAt(f, seed) > 0.4;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const hachi = (o, pos, extra = {}) => out.push(DOGC(T, { blink: dblink(f, 21), ...o }, pos, extra));
  const walker = (who, seed, f0, x0, x1, z, speed = 1.3) => { const w = walk(f, f0, speed, 0.7), x = x0 + Math.sign(x1 - x0) * Math.min(Math.abs(x1 - x0), w.dist);
    if (f >= f0) per(who, seed, { expr: 'neutral', facing: q(Math.sign(x1 - x0) * 0.5, 1), look: q(Math.sign(x1 - x0) * 0.6, 1), step: q(w.phase, 2), L: 'hang', R: 'hang' }, P(x, 0, z)); };
  switch (S.id) {
    case 'hook': case 'waited': {
      const late = S.id === 'hook' ? f >= 132 : f >= 690;
      hachi({ pose: 'sit', expr: late ? 'sad' : 'hope', look: q(Math.sin(f * 0.05), 1), wag: late ? 0 : wag(f, 0.2), old: false }, H0);
      const f0 = S.id === 'hook' ? 100 : 655;
      walker('clerk', 3, f0, -1.4, -12, -7.6, 1.5); walker('kimono2', 5, f0 + 12, -1.0, -12, -8.2, 1.2); walker('porter', 7, f0 + 24, -1.2, -12, -7.2, 1.4);
      break;
    }
    case 'intro': {
      const happy = f >= 300;
      per('ueno', 9, { expr: happy ? 'grin' : 'smile', facing: 0.3, look: 0.6, L: 'hip', R: happy ? 'point' : 'hang' }, P(HX - 0.5, 0, 0.6));
      hachi({ pose: 'sit', puppy: true, expr: 'happy', wag: wag(f, 0.5), bob: q(Math.abs(Math.sin(f * 0.25)) * -22, 0) }, P(HX + 0.45, 0, 1.3));
      break;
    }
    case 'evening': {
      const k = smooth(ramp(f, 412, 468)), ux = lerp(-6.0, -4.5, k), uz = lerp(-8.0, -5.4, k);
      per('ueno', 9, { expr: f >= 480 ? 'grin' : 'smile', facing: 0.3, look: 0.6, L: 'hang', R: f >= 476 ? 'reach' : 'hang', lift: 0, step: k < 1 ? q((f * 0.06) % 1, 2) : 0 }, P(ux, 0, uz));
      const t = smooth(ramp(f, 424, 478)), dx = lerp(1.6, -3.5, t), dz = lerp(-4.0, -5.2, t);
      if (f < 478) hachi({ pose: 'trot', expr: 'happy', phase: q((f * 0.075) % 1, 2), wag: wag(f, 0.5) }, P(dx, 0, dz), { flip: true });
      else hachi({ pose: 'leap', expr: 'happy', phase: q((f * 0.05) % 1, 2), wag: wag(f, 0.6) }, P(-3.55, 0, -5.2), { flip: true });
      break;
    }
    case 'next': hachi({ pose: 'sit', expr: f > 722 ? 'hope' : 'calm', look: q(Math.sin(f * 0.07), 1), wag: wag(f, 0.15) }, H0); break;
    case 'homes': {
      per('owner', 11, { expr: f > 760 ? 'awe' : 'smile', facing: 0.4, look: 0.7, L: 'hang', R: 'hold', hold: { side: 1, item: 'leash' } }, P(SX - 4.2, 0, -3.5));
      hachi({ pose: 'trot', expr: 'hope', phase: q((f * 0.075) % 1, 2), wag: wag(f, 0.5) }, P(dogX(f), 0, -1.2));
      break;
    }
    case 'news': {
      per('reader', 13, { expr: f > 880 ? 'grin' : 'awe', facing: 0.2, look: 0.3, L: 'hold', R: 'hold', hold: { side: 1, item: 'newspaper' } }, P(-6.4, 0, -4.4));
      hachi({ pose: 'sit', expr: 'happy', wag: wag(f, 0.5), old: true }, H0);
      per('girl', 15, { expr: 'smile', facing: 0.4, look: 0.6, L: 'hang', R: 'reach', lift: -0.3, hold: { side: 1, item: 'riceball' } }, P(-4.0, 0, -4.8), { s: 0.7 });
      per('boy', 17, { expr: 'grin', facing: -0.4, look: -0.6, L: 'hang', R: 'wave', wv: q(f * 0.3, 1) }, P(-2.0, 0, -4.6), { s: 0.72 });
      per('kimono', 19, { expr: 'fond', facing: -0.2, look: -0.3, L: 'hang', R: 'cheek' }, P(-1.8, 0, -6.8));
      break;
    }
    case 'statue': case 'unveil': {
      const up = S.id === 'unveil' || f >= 1040;
      if (S.id === 'unveil' || f >= 1036) hachi({ pose: 'sit', expr: 'calm', old: true, bronze: true, blink: false }, P(3.2, 1.14, -5.62), { ground: 1.14 });
      const clap = (seed) => (up ? (Math.floor((f + seed) / 5) % 2 ? 'up' : 'belly') : 'hang');
      per('clerk', 3, { expr: up ? 'grin' : 'smile', facing: 0.3, look: 0.4, L: clap(3), R: clap(3) }, P(0.6, 0, -7.6));
      per('porter', 7, { expr: up ? 'grin' : 'smile', facing: -0.3, look: -0.4, L: clap(5), R: clap(5) }, P(5.2, 0, -7.4));
      per('kimono', 19, { expr: up ? 'grin' : 'smile', facing: 0.2, look: 0.2, L: 'hang', R: up ? 'cheek' : 'hang' }, P(1.6, 0, -8.4));
      per('boy', 17, { expr: 'grin', facing: -0.2, look: -0.2, L: 'hang', R: up ? 'wave' : 'hang', wv: q(f * 0.3, 1) }, P(4.4, 0, -8.6), { s: 0.72 });
      if (S.id === 'unveil') hachi({ pose: 'sit', expr: f >= 1100 ? 'happy' : 'calm', old: true, look: -0.5, wag: wag(f, 0.25) }, P(2.05, 0, -5.0));
      break;
    }
    case 'today': case 'leap': {
      const alive = S.id === 'leap' && f >= 1292;
      per('ueno', 9, { expr: alive ? 'grin' : 'fond', facing: 0.4, look: 0.8, L: 'hang', R: 'reach', lift: -0.2, bronze: !alive, blink: alive ? blinkAt(f, 9) : 0, bob: alive ? q(Math.sin(f * 0.3) * 0.01, 3) : 0, tilt: 0, headTilt: alive ? q(Math.sin(f * 0.2) * 3, 0) : 4 }, P(CX - 0.5, 1.06, -2.1), { ground: 1.06 });
      hachi({ pose: 'leap', expr: 'happy', bronze: !alive, phase: alive ? q((f * 0.06) % 1, 2) : 0.25, wag: alive ? wag(f, 0.7) : 0, blink: false }, P(CX + 0.4, 1.06, -1.9), { flip: true, ground: 1.06 });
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
    case 'hook': fx1('ti', 8, 96, (p, t) => T.fxTitle(p, t, 'NEARLY 10 YEARS', '#ffd23a', 62), P(-3.1, 1.9, -4.0), 0.75, { order: 8 }); break;
    case 'intro':
      fx1('ti', 176, 240, (p, t) => T.fxTitle(p, t, '1924'), P(HX - 0.1, 1.8, 2.3), 0.55, { order: 8 });
      fx1('bn', 250, 345, (p, t) => T.fxBanner(p, t, 'PROF. UENO'), P(HX - 0.1, 1.7, 2.5), 0.45, { order: 8 });
      fx1('tg', 362, 412, (p, t) => T.fxTag(p, t, 'HACHI'), P(HX + 0.5, 1.05, 1.9), 0.38, { order: 8 });
      break;
    case 'evening': loop('he', 484, 523, 40, T.fxHearts, P(-4.0, 1.2, -4.6), 0.7, { order: 8 }); break;
    case 'died': fx1('ti', 528, 600, (p, t) => T.fxTitle(p, t, '1925', '#f0e0c8'), P(CX + 6.6, 3.0, 7.0), 0.8, { order: 8 }); break;
    case 'next': fx1('ca', 710, 741, (p, t) => T.fxCalendar(p, t, '21', '22', 'MAY'), P(-2.0, 1.25, -3.8), 0.42, { order: 8 }); break;
    case 'news':
      fx1('nw', 858, 908, T.fxNews, P(-5.5, 1.3, -2.6), 0.52, { order: 8 });
      loop('he', 910, 960, 40, T.fxHearts, P(-3.0, 1.1, -4.4), 0.6, { order: 8 });
      break;
    case 'statue':
      fx1('ti', 964, 1028, (p, t) => T.fxTitle(p, t, '1934'), P(2.5, 2.6, -3.2), 0.55, { order: 8 });
      fx1('tw', 1036, 1062, T.fxTwinkle, P(3.2, 1.7, -5.2), 0.7, { order: 8 });
      loop('cf', 1036, 1064, 60, T.fxConfetti, P(2.6, 1.0, -3.4), 1.0, { order: 8 });
      break;
    case 'unveil': loop('cf', 1064, 1137, 60, T.fxConfetti, P(2.3, 1.0, -3.6), 1.0, { order: 8 }); break;
    case 'today':
      fx1('ti', 1142, 1200, (p, t) => T.fxTitle(p, t, 'TODAY'), P(CX + 1.4, 5.6, 9.0), 1.0, { order: 8 });
      loop('gk', 1137, 1277, 90, T.fxGinkgo, P(CX + 0.8, 1.0, 1.0), 1.2, { order: 8 });
      break;
    case 'leap':
      loop('gk', 1277, 1347, 90, T.fxGinkgo, P(CX + 0.5, 1.2, 0.4), 1.0, { order: 8 });
      fx1('gl', 1282, 1312, T.fxGlow, P(CX, 1.4, -1.6), 1.2, { order: 9 });
      loop('he', 1300, 1347, 40, T.fxHearts, P(CX, 2.0, -1.7), 0.6, { order: 8 });
      break;
  }
  return out;
};
