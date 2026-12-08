// "Unsinkable Sam" — shot plan timed to the Kokoro am_michael voice (41.6 s, 30 fps, 1248 frames; end card added after)
// Phrase frames: 5-92 "Legend says one cat survived three sinking warships." | 104-136 "In under six months." | 157-207 "In May 1941," |
// 220-287 "the German battleship Bismarck went down." | 299-409 "British sailors on the destroyer Cossack spotted a black and white cat," |
// 421-447 "floating on a plank." | 463-529 "They pulled him aboard and named him Oscar." | 551-581 "Five months later," |
// 589-633 "the Cossack was torpedoed." | 646-676 "Oscar survived." | 688-703 "Again." | 724-797 "The sailors renamed him Unsinkable Sam," |
// 811-868 "and moved him to the carrier Ark Royal." | 880-935 "Weeks later, it was torpedoed too." | 955-1007 "Sam was found clinging to a plank." |
// 1019-1054 "Angry, but unharmed." | 1074-1131 "The navy decided that was enough." | 1143-1199 "He retired to a home for sailors." | 1211-1230 "On land."
// The legend is told as legend: the hook says so, and sources.md sets out what is documented (a cat rescued from Ark Royal) and what is not.
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1248;
export const SHOTS = [
  { id: 'hook', a: 0, b: 156, light: 'grey' },
  { id: 'bis', a: 157, b: 298, light: 'grey' },
  { id: 'spot', a: 299, b: 409, light: 'day' },
  { id: 'plank1', a: 410, b: 462, light: 'day' },
  { id: 'aboard', a: 463, b: 550, light: 'day' },
  { id: 'cos', a: 551, b: 645, light: 'night' },
  { id: 'again', a: 646, b: 723, light: 'night' },
  { id: 'ark', a: 724, b: 879, light: 'day' },
  { id: 'torp', a: 880, b: 925, light: 'day' },
  { id: 'tilt', a: 926, b: 954, light: 'day' },
  { id: 'plank2', a: 955, b: 1073, light: 'day' },
  { id: 'navy', a: 1074, b: 1142, light: 'warm' },
  { id: 'home', a: 1143, b: 1247, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 1800, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 20 };
export const LIGHTS = {
  grey: { ...base, az: 210, el: 30, sky: '#c4ccd4', ground: '#6a7078', hemi: 1.5, sun: '#e8eef4', sunI: 1.5, fog: '#b8c2cc', skyTop: '#6a7a8c', skyHor: '#c0c8d0', gain: '#eef2f6', sat: 0.85, vig: 0.34,
    waterDeep: '#2a4a5e', waterShal: '#4a6e80', glint: '#c8d8e4' },
  day: { ...base, az: 160, el: 42, sky: '#d8e8f4', ground: '#7a8a8a', hemi: 1.25, sun: '#fff6e8', sunI: 2.5, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#d8e8f2', gain: '#f8faff' },
  night: { ...base, az: 200, el: 40, sky: '#4a5a8a', ground: '#2a3a4a', hemi: 0.85, sun: '#a8c0ff', sunI: 1.3, fog: '#1e2a48', skyTop: '#0c1430', skyHor: '#2a3a6a', gain: '#c8d8ff', sat: 0.95, vig: 0.42,
    fogNear: 80, fogFar: 900, waterDeep: '#0e1e34', waterShal: '#1e3654', glint: '#7a9ad8' },
  warm: { ...base, az: 230, el: 30, sky: '#f0dcc0', ground: '#8a7a5a', hemi: 1.25, sun: '#ffe4b8', sunI: 2.5, fog: '#f0d8b8', skyTop: '#4a7ac8', skyHor: '#f4dcb8', gain: '#fff2e0', sat: 1.12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const CO = 400, AR = 800, LX = -380, LY = 1.5;
const PL1 = P(30, 0, 46), PL2 = P(CO - 4, 0, 14), PL3 = P(CO - 14, 0, 16), PL4 = P(AR - 30, 0, 40);

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(31.0, 0.9, 49.4), look: P(29.0, 1.1, 43.0), fov: 48 }, { f: 156, pos: P(30.9, 0.9, 49.0), look: P(29.0, 1.1, 43.0), fov: 46 }],
  bis: [{ f: 157, pos: P(70, 9, 78), look: P(0, 6, 0), fov: 46 }, { f: 298, pos: P(62, 7, 70), look: P(0, 3, 0), fov: 46 }],
  spot: [{ f: 299, pos: P(CO - 6.4, 4.4, 9.0), look: P(CO - 9.4, 4.0, 2), fov: 46 }, { f: 409, pos: P(CO - 6.6, 4.3, 8.2), look: P(CO - 9.4, 4.0, 2), fov: 44 }],
  plank1: [{ f: 410, pos: P(CO - 1.6, 1.2, 19.4), look: P(CO - 4.2, 0.7, 13.6), fov: 46, ease: 'easeOut' }, { f: 462, pos: P(CO - 2.0, 1.1, 18.4), look: P(CO - 4.1, 0.7, 13.8), fov: 44 }],
  aboard: [{ f: 463, pos: P(CO - 8.6, 4.4, 7.6), look: P(CO - 9.2, 4.2, 2.2), fov: 44 }, { f: 550, pos: P(CO - 8.6, 4.4, 6.8), look: P(CO - 9.2, 4.3, 2.2), fov: 42 }],
  cos: [{ f: 551, pos: P(CO + 34, 7, 46), look: P(CO, 3, 0), fov: 46 }, { f: 645, pos: P(CO + 30, 6, 40), look: P(CO, 2, 0), fov: 46 }],
  again: [{ f: 646, pos: P(CO - 11.6, 1.1, 21.6), look: P(CO - 14.2, 0.7, 15.6), fov: 46 }, { f: 723, pos: P(CO - 12.0, 1.0, 20.6), look: P(CO - 14.1, 0.7, 15.8), fov: 42 }],
  ark: [{ f: 724, pos: P(AR + 8.4, 13.9, 10.6), look: P(AR + 8.2, 13.6, 3.6), fov: 46 }, { f: 805, pos: P(AR + 8.6, 13.9, 10.0), look: P(AR + 8.2, 13.7, 3.6), fov: 44 },
    { f: 879, pos: P(AR + 70, 34, 80), look: P(AR, 10, 0), fov: 46 }],
  torp: [{ f: 880, pos: P(AR - 10, 8, 120), look: P(AR, 6, 0), fov: 42 }, { f: 925, pos: P(AR - 12, 7, 112), look: P(AR, 6, 0), fov: 42 }],
  tilt: [{ f: 926, pos: P(AR + 6.0, 13.8, 9.8), look: P(AR + 5.6, 13.5, 4.6), fov: 46, roll: 0.06 }, { f: 954, pos: P(AR + 6.0, 13.6, 9.6), look: P(AR + 5.6, 13.4, 4.6), fov: 46, roll: 0.14 }],
  plank2: [{ f: 955, pos: P(AR - 24, 2.4, 52), look: P(AR - 30, 0.8, 40), fov: 48 }, { f: 1010, pos: P(AR - 27.6, 1.3, 46.4), look: P(AR - 30.2, 0.8, 40.4), fov: 46 },
    { f: 1073, pos: P(AR - 28.0, 1.2, 45.6), look: P(AR - 30.2, 0.8, 40.4), fov: 44 }],
  navy: [{ f: 1074, pos: P(LX + 4.6, LY + 1.6, 8.6), look: P(LX - 3.2, LY + 1.2, 1.6), fov: 46 }, { f: 1142, pos: P(LX + 4.2, LY + 1.6, 7.8), look: P(LX - 3.2, LY + 1.2, 1.6), fov: 44 }],
  home: [{ f: 1143, pos: P(LX - 13.0, LY + 1.0, 0.6), look: P(LX - 17, LY + 0.7, -1.5), fov: 46 }, { f: 1200, pos: P(LX - 13.4, LY + 0.95, 0.2), look: P(LX - 17, LY + 0.7, -1.5), fov: 44 },
    { f: 1247, pos: P(LX + 6, LY + 9, 14), look: P(LX - 18, LY + 3, -2), fov: 52 }],
};
const KICKS = [{ f: 614, a: 0.012 }, { f: 911, a: 0.01 }, { f: 1110, a: 0.008 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  // the sea rocks the camera a little on and near the water
  if (['hook', 'plank1', 'again', 'plank2', 'spot', 'aboard'].includes(S.id)) { const j = Math.sin(f * 0.11) * 0.05; c.pos = [c.pos[0], c.pos[1] + j, c.pos[2]]; c.roll = (c.roll || 0) + Math.sin(f * 0.08) * 0.015; }
  c.flash = 0;
  for (const [a, k] of [[157, 0.4], [410, 0.3], [551, 0.4], [614, 0.9], [646, 0.3], [724, 0.5], [911, 0.7], [955, 0.4], [1074, 0.5]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(PL1[0], 0.7, PL1[2]), bis: P(0, 6, 0), spot: P(CO - 9, 4.2, 2.4), plank1: P(PL2[0], 0.7, PL2[2]), aboard: P(CO - 9, 4.3, 2.3), cos: P(CO, 4, 0),
  again: P(PL3[0], 0.7, PL3[2]), ark: P(AR + 8.2, 13.6, 3.8), torp: P(AR, 8, 0), tilt: P(AR + 5.6, 13.4, 4.4), plank2: P(PL4[0], 0.7, PL4[2]), navy: P(LX - 2.6, LY + 1.0, 2.6), home: P(LX - 16.4, LY + 0.6, -1.6) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  let fp = FOCUS[S.id];
  if (S.id === 'ark' && f > 810) fp = P(AR, 10, 0);
  if (S.id === 'home' && f > 1205) fp = P(LX - 17, LY + 2, 0);
  return { focus: dist(C.pos, fp), cinf: { bis: 4, cos: 4, torp: 4, ark: f > 810 ? 4 : 10 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), w = { helmet: null, bis: { sink: 0 }, cos: { sink: 0 }, ark: { list: 0 } };
  if (S.id === 'hook') w.bis.sink = 0.32 + 0.1 * (f / 156);
  if (S.id === 'bis') w.bis.sink = 0.9 * smooth(ramp(f, 245, 298));
  if (S.id === 'spot' || S.id === 'plank1' || S.id === 'aboard') w.bis.sink = 1;
  if (S.id === 'cos') { w.cos.sink = 0.45 * smooth(ramp(f, 614, 645)); if (f >= 589 && f < 616) w.torp = { x: CO + 2, z0: 70, z: lerp(70, 3.4, ramp(f, 589, 614)) }; }
  if (S.id === 'again') w.cos.sink = 0.5 + 0.1 * ramp(f, 646, 723);
  if (S.id === 'torp') { w.ark.list = 0.55 * smooth(ramp(f, 911, 925)); if (f < 913) w.torp = { x: AR - 4, z0: 110, z: lerp(110, 7.5, ramp(f, 880, 911)) }; }
  if (S.id === 'tilt') w.ark.list = 0.55 + 0.1 * ramp(f, 926, 954);
  if (S.id === 'plank2') w.ark.list = 0.8;
  if (S.id === 'hook') w.plank = { x: PL1[0], z: PL1[2], ry: 0.3 };
  if (S.id === 'plank1') w.plank = { x: PL2[0], z: PL2[2], ry: 0.2 };
  if (S.id === 'again') w.plank = { x: PL3[0], z: PL3[2], ry: -0.2 };
  if (S.id === 'plank2') w.plank = { x: PL4[0], z: PL4[2], ry: 0.1 };
  return w;
};

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const CATC = (T, o, pos, s, extra = {}) => ({ key: 'cat' + JSON.stringify(o), draw: (p) => T.cat(p, o), x: pos[0], y: pos[1], z: pos[2], s, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const catLife = (f, seed) => ({ blink: blinkAt(f, seed), tail: q((f * 0.02 + seed * 0.1) % 1, 2), bob: q(Math.sin(f * 0.1 + seed) * 4, 0) });
const plankY = (f) => q(Math.sin(f * 0.16) * 0.08 + 0.11, 2);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const kitty = (o, pos, s, extra) => out.push(CATC(T, { ...catLife(f, 5), ...o }, pos, s, extra));
  const onPlank = (pl, o, s = 0.42) => kitty({ pose: 'cling', wet: true, ...o }, P(pl[0], plankY(f), pl[2] + 0.05), s, { blob: false, shadow: false });
  switch (S.id) {
    case 'hook': onPlank(PL1, { expr: f < 40 ? 'deadpan' : f < 104 ? 'deadpan' : 'proud', look: f < 104 ? 0 : 0.6 }, 0.48); break;
    case 'spot': {
      const seen = f >= 364;
      per('sailor1', 3, { expr: seen ? 'shock' : 'neutral', facing: -0.4, look: -0.6, L: 'hang', R: seen ? 'point' : 'hold', hold: seen ? undefined : { side: 1, item: 'binoculars' } }, P(CO - 10.2, 3.02, 2.2), { ground: 3.02 });
      per('sailor2', 7, { expr: seen ? 'awe' : 'neutral', facing: -0.3, look: -0.6, L: 'hang', R: 'hang' }, P(CO - 8.5, 3.02, 2.3), { ground: 3.02 });
      break;
    }
    case 'plank1': onPlank(PL2, { expr: 'deadpan', look: 0.3 }); break;
    case 'aboard': {
      const named = f >= 513;
      per('sailor1', 3, { expr: named ? 'grin' : 'smile', facing: 0.2, look: 0.2, L: 'hang', R: 'hold', hold: { side: 1, item: 'cat', expr: 'deadpan', tag: named ? 'OSCAR' : null, wet: true } }, P(CO - 9.9, 3.02, 2.3), { ground: 3.02 });
      per('sailor2', 7, { expr: 'grin', facing: -0.2, look: -0.3, L: 'hip', R: named ? 'thumb' : 'hang' }, P(CO - 8.5, 3.02, 2.1), { ground: 3.02 });
      break;
    }
    case 'again': onPlank(PL3, { expr: f < 688 ? 'deadpan' : 'proud', look: f < 688 ? 0 : -0.5 }); break;
    case 'ark': {
      const nm = f >= 766;
      kitty({ pose: 'sit', expr: nm ? 'proud' : 'deadpan', tag: nm ? 'SAM' : 'OSCAR', look: 0.2 }, P(AR + 8.2, 12.6, 4.4), 0.42, { ground: 12.6 });
      per('sailor1', 3, { expr: nm ? 'grin' : 'smile', facing: 0.3, look: 0.3, L: 'hang', R: nm ? 'up' : 'hang' }, P(AR + 7.2, 12.6, 3.6), { ground: 12.6 });
      per('sailor3', 11, { expr: 'grin', facing: -0.3, look: -0.3, L: nm ? 'up' : 'hang', R: 'hang' }, P(AR + 9.2, 12.6, 3.5), { ground: 12.6 });
      break;
    }
    case 'tilt': kitty({ pose: 'sit', expr: 'shock', tag: 'SAM' }, P(AR + 5.6, 12.6, 4.6), 0.42, { ground: 12.6, roll: -0.1 }); break;
    case 'plank2': {
      const mad = f >= 1019;
      onPlank(PL4, { expr: mad ? (f >= 1037 ? 'deadpan' : 'angry') : 'wide', look: -0.4, wet: true });
      break;
    }
    case 'navy': {
      const stamp = f >= 1110;
      per('officer', 17, { expr: stamp ? 'stern' : 'neutral', facing: 0.2, look: 0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'clipboard' } }, P(LX - 3.6, LY, 1.2), { ground: LY });
      kitty({ pose: 'sit', expr: stamp ? 'happy' : 'deadpan', tag: 'SAM', look: -0.4 }, P(LX - 2.2, LY, 2.6), 0.42, { ground: LY });
      break;
    }
    case 'home': {
      kitty({ pose: 'loaf', expr: 'happy', tag: 'SAM' }, P(LX - 17.0, LY + 0.27, -1.6), 0.4, { ground: LY + 0.27 });
      per('old1', 19, { expr: 'smile', facing: 0.3, look: 0.4, L: 'hang', R: 'pocket' }, P(LX - 16.8, LY, -4.0), { ground: LY });
      per('old2', 23, { expr: f >= 1211 ? 'grin' : 'smile', facing: -0.3, look: -0.4, L: 'hang', R: f >= 1211 ? 'thumb' : 'hang' }, P(LX - 16.6, LY, 1.4), { ground: LY });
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
    case 'hook':
      loop('sm', 0, 157, 40, T.fxSmoke, P(-6, 2, -2), 14, { order: 1 });
      fx1('sh', 40, 104, T.fxShips, P(30.2, 0.8, 46.8), 0.5, { order: 8 });
      fx1('ca', 104, 157, (p, t) => T.fxCalendar(p, t, 'MAY', 'NOV', '1941'), P(30.2, 0.8, 46.8), 0.5, { order: 8 });
      break;
    case 'bis':
      loop('sm', 157, 299, 40, T.fxSmoke, P(-4, 6, 0), 12, { order: 1 });
      fx1('yr', 160, 214, (p, t) => T.fxTitle(p, t, 'MAY 1941', '#ffd23a', 96), P(50, 9, 56), 4.2, { order: 8 });
      break;
    case 'spot': fx1('bg', 362, 400, (p, t) => T.fxBang(p, t, '!'), P(CO - 10.6, 5.2, 2.6), 0.55, { order: 8 }); break;
    case 'aboard': fx1('tg', 513, 551, (p, t) => T.fxTag(p, t, 'OSCAR'), P(CO - 9.0, 4.9, 3.0), 0.45, { order: 8 }); break;
    case 'cos':
      fx1('ca', 551, 590, (p, t) => T.fxCalendar(p, t, 'MAY', 'OCT', '1941'), P(CO + 20, 6, 26), 4.0, { order: 8 });
      fx1('bm', 614, 646, T.fxBoom, P(CO + 4, -1, 2), 10, { order: 7 });
      fx1('sp', 612, 646, T.fxSpout, P(CO + 2, -0.5, 4), 9, { order: 6 });
      if (f >= 620) loop('sm', 620, 646, 40, T.fxSmoke, P(CO + 6, 3, 0), 10, { order: 1 });
      break;
    case 'again':
      loop('sm', 646, 724, 40, T.fxSmoke, P(CO + 4, 2, -2), 10, { order: 1 });
      fx1('x2', 688, 724, (p, t) => T.fxTitle(p, t, '×2', '#ffd23a', 170), P(PL3[0] + 0.7, 0.9, PL3[2] + 1.0), 0.6, { order: 8 });
      break;
    case 'ark': fx1('bn', 764, 812, (p, t) => T.fxBanner(p, t, 'UNSINKABLE SAM'), P(AR + 8.1, 13.6, 5.2), 0.9, { order: 8 }); break;
    case 'torp':
      fx1('sp', 909, 926, T.fxSpout, P(AR - 4, -1, 9), 12, { order: 6 });
      if (f >= 911) loop('sm', 911, 926, 40, T.fxSmoke, P(AR - 6, 6, 4), 12, { order: 1 });
      break;
    case 'tilt': fx1('bg', 926, 954, (p, t) => T.fxBang(p, t, '!?'), P(AR + 5.0, 13.4, 5.2), 0.55, { order: 8 }); break;
    case 'plank2':
      fx1('hs', 1019, 1040, T.fxHiss, P(PL4[0] + 0.2, 0.4, PL4[2] + 0.6), 0.7, { order: 8 });
      loop('tw', 1040, 1074, 34, T.fxTwinkle, P(PL4[0] + 0.5, 0.6, PL4[2] + 0.5), 0.35, { order: 8 });
      break;
    case 'navy': fx1('st', 1110, 1143, (p, t) => T.fxStamp(p, t, 'NO MORE SHIPS'), P(LX + 1.6, LY + 0.5, 5.9), 0.9, { order: 9 }); break;
    case 'home': loop('ht', 1160, 1248, 60, T.fxHearts, P(LX - 16.8, LY + 0.4, -1.2), 0.5, { order: 7 }); break;
  }
  return out;
};
