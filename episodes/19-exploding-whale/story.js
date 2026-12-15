// "The Exploding Whale" — shot plan timed to the Kokoro am_michael voice (36.0 s, 30 fps, 1081 frames; end card added after)
// Phrase frames: 5-35 "In 1970," | 48-112 "Oregon tried to get rid of a dead whale." | 124-170 "With half a ton of dynamite." |
// 192-274 "The forty-five foot whale had washed up near Florence," | 283-300 "and it stank." | 316-363 "Nobody wanted to cut it up." |
// 375-430 "So the highway department had a plan." | 442-490 "Blow it into tiny pieces," | 500-548 "and let the seagulls eat the rest." |
// 571-615 "A crowd gathered to watch." | 627-646 "Then, boom." | 668-707 "It started raining whale." |
// 719-780 "Chunks of blubber flew a quarter of a mile." | 794-837 "One crushed a brand new car." |
// 859-915 "And most of the whale was still on the beach." | 919-1057 "Today, the town has a park called Exploding Whale Memorial Park."
// Nobody was hurt; the whale is a cartoon carcass (eyes shut), never gory.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1081;
export const SHOTS = [
  { id: 'hook', a: 0, b: 170, light: 'day' },
  { id: 'wash', a: 171, b: 310, light: 'day' },
  { id: 'cut', a: 311, b: 374, light: 'day' },
  { id: 'plan', a: 375, b: 548, light: 'day' },
  { id: 'crowd', a: 549, b: 626, light: 'day' },
  { id: 'push', a: 627, b: 645, light: 'day' },
  { id: 'boom', a: 646, b: 667, light: 'day' },
  { id: 'rain', a: 668, b: 718, light: 'day' },
  { id: 'fly', a: 719, b: 793, light: 'day' },
  { id: 'car', a: 794, b: 858, light: 'day' },
  { id: 'still', a: 859, b: 918, light: 'day' },
  { id: 'park', a: 919, b: 1080, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 16 };
export const LIGHTS = {
  day: { ...base, az: 200, el: 40, sky: '#d8e8f4', ground: '#9a8a6a', hemi: 1.25, sun: '#fff4e0', sunI: 2.5, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  warm: { ...base, az: 230, el: 30, sky: '#f0dcc0', ground: '#8a7a5a', hemi: 1.25, sun: '#ffe4b8', sunI: 2.5, fog: '#f0d8b8', skyTop: '#4a7ac8', skyHor: '#f4dcb8', gain: '#fff2e0', sat: 1.12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const SAND = 0.06, PX = 400, BOOM = 646, LAND = 815;
/** the big chunk that flies a quarter of a mile onto the new car */
const bigAt = (f) => { if (f < BOOM) return null; const u = Math.min(1, (f - BOOM) / (LAND - BOOM)), crush = smooth(ramp(f, LAND, LAND + 6));
  const s = [2, 3, -4], t = [52.3, SAND + 2.6 - 0.75 * crush, 40];
  return [lerp(s[0], t[0], u), lerp(s[1], t[1], u) + 4 * 34 * u * (1 - u), lerp(s[2], t[2], u)]; };

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(14, 4.5, 16), look: P(0, 1.4, -4), fov: 48 }, { f: 170, pos: P(10, 3.2, 11), look: P(1, 1.3, -3), fov: 46 }],
  wash: [{ f: 171, pos: P(11, 1.3, 3.5), look: P(-2, 1.6, -4), fov: 50 }, { f: 310, pos: P(9, 1.5, 6), look: P(-1, 1.8, -4), fov: 50 }],
  cut: [{ f: 311, pos: P(-2.6, 1.5, 7.2), look: P(-3.0, 1.4, 2.2), fov: 46 }, { f: 374, pos: P(-2.8, 1.45, 6.4), look: P(-3.0, 1.4, 2.2), fov: 46 }],
  plan: [{ f: 375, pos: P(-8.4, 1.6, 12.2), look: P(-10.2, 1.7, 7.0), fov: 46 }, { f: 548, pos: P(-8.8, 1.7, 11.0), look: P(-10.2, 1.9, 7.0), fov: 46 }],
  crowd: [{ f: 549, pos: P(1.0, 2.0, 10.0), look: P(0.3, 1.5, 22), fov: 54 }, { f: 626, pos: P(0.9, 1.8, 12.0), look: P(0.3, 1.4, 22), fov: 52 }],
  push: [{ f: 627, pos: P(2.8, 1.25, 18.4), look: P(1.2, 0.75, 20.8), fov: 46 }, { f: 645, pos: P(2.5, 1.15, 18.9), look: P(1.2, 0.7, 20.8), fov: 44 }],
  boom: [{ f: 646, pos: P(7, 3.0, 26), look: P(0, 4.0, -4), fov: 50 }, { f: 667, pos: P(7, 3.2, 25), look: P(0, 6.0, -4), fov: 52 }],
  rain: [{ f: 668, pos: P(0.5, 1.4, 13.5), look: P(0, 3.2, 24), fov: 52 }, { f: 718, pos: P(0.3, 1.3, 14.5), look: P(0, 2.8, 24), fov: 52 }],
  car: [{ f: 794, pos: P(51.0, 1.7, 49.0), look: P(51.4, 1.5, 40), fov: 50 }, { f: 858, pos: P(51.0, 1.6, 47.6), look: P(51.4, 1.4, 40), fov: 48 }],
  still: [{ f: 859, pos: P(13, 2.6, 13), look: P(0, 1.6, -4), fov: 46 }, { f: 918, pos: P(11, 2.3, 10.5), look: P(0, 1.6, -4), fov: 44 }],
  park: [{ f: 919, pos: P(PX + 1.2, 1.7, 17), look: P(PX, 1.9, 0), fov: 50 }, { f: 1080, pos: P(PX + 0.6, 1.9, 13.5), look: P(PX, 2.0, 0), fov: 50 }],
};
const KICKS = [{ f: 640, a: 0.004 }, { f: 646, a: 0.012 }, { f: 652, a: 0.008 }, { f: 815, a: 0.01 }];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'fly') { const b = bigAt(f), pos = P(b[0] + 9, Math.max(3, b[1] + 1), b[2] - 12), look = P(b[0], b[1] - 4, b[2]);
    c = camFromKeys([{ f: 719, pos, look, fov: 52 }], f, { creep: 0, kicks: [] }); c.pos = pos; c.look = look; }
  else c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[171, 0.3], [311, 0.2], [375, 0.2], [549, 0.3], [646, 1.0], [719, 0.3], [794, 0.3], [859, 0.4], [919, 0.6]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0, 1.5, -4), wash: P(2, 1.8, -4), cut: P(-3, 1.6, 2.7), plan: P(-10.4, 1.7, 7.6), crowd: P(1.0, 1.6, 20.5), push: P(1.2, 0.8, 20.6),
  boom: P(0, 3, -4), rain: P(0, 1.6, 21), fly: null, car: P(50.5, 1.4, 42), still: P(0, 1.5, -4), park: P(PX, 2.2, 0.5) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const fo = S.id === 'fly' ? bigAt(f) : FOCUS[S.id];
  return { focus: dist(C.pos, fo), cinf: { hook: 5, wash: 6, boom: 3, fly: 4, still: 6 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f);
  return { helmet: null, crates: smooth(ramp(f, 124, 150)), plunge: smooth(ramp(f, 636, 644)), boomF: f >= BOOM ? f - BOOM : -1, big: bigAt(f),
    crush: smooth(ramp(f, LAND, LAND + 6)), scorch: f >= BOOM ? 1 : 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, [pos[0], pos[1] + SAND, pos[2]], { ground: pos[1] + SAND, ...extra }));
  const flee = (x0, dir, seed) => x0 + (f > 676 ? dir * Math.min(5, (f - 676) * 0.09) : 0);
  switch (S.id) {
    case 'hook': case 'wash': case 'cut': case 'still': {
      const gross = S.id === 'wash' && f >= 283 || S.id === 'cut';
      per('engineer', 3, { expr: S.id === 'still' ? 'sooty' : f >= 124 && S.id === 'hook' ? 'smug' : 'neutral', facing: 0.3, look: 0.5, L: 'hang', R: S.id === 'hook' && f >= 124 ? 'thumb' : 'hip' }, P(5.4, 0, 3.2));
      per('worker', 5, { expr: gross ? 'gross' : S.id === 'still' ? 'dazed' : 'neutral', look: -0.5, L: gross ? 'cheek' : 'hang', R: S.id === 'cut' ? 'hold' : 'hang', hold: S.id === 'cut' ? { side: 1, item: 'saw' } : undefined, facing: S.id === 'cut' ? q(Math.sin(f * 0.35) * 0.5, 1) : -0.3 }, P(-3.7, 0, 2.6));
      per('worker2', 7, { expr: gross ? 'gross' : S.id === 'still' ? 'nervous' : 'neutral', facing: S.id === 'cut' ? q(Math.sin(f * 0.35 + 1) * 0.5, 1) : 0.3, look: 0.5, L: gross ? 'cheek' : 'hang', R: gross ? 'cheek' : 'hang' }, P(-2.3, 0, 2.9));
      break;
    }
    case 'plan':
      per('engineer', 3, { expr: f >= 500 ? 'grin' : 'smug', facing: 0.3, look: 0.4, L: 'hold', R: f < 440 ? 'point' : 'thumb', hold2: { side: -1, item: 'clipboard' } }, P(-10.4, 0, 7.6));
      break;
    case 'crowd': case 'push': case 'rain': {
      const run = S.id === 'rain' && f > 676, up = S.id === 'rain';
      per('reporter', 11, { expr: up ? 'shock' : 'smile', facing: up ? 0 : 0.2, look: 0.2, L: up ? 'temple' : 'hang', R: up ? 'temple' : 'hold', hold: up ? undefined : { side: 1, item: 'mic' } }, P(flee(-1.8, -1, 0), 0, 19.6));
      per('camman', 13, { expr: up ? 'shock' : 'neutral', facing: -0.3, look: -0.3, L: 'hold', R: 'hold', hold: { side: 1, item: 'camera' } }, P(flee(2.6, 1, 0), 0, 20.2));
      per('engineer', 3, { expr: S.id === 'push' ? 'grin' : up ? 'shock' : 'smug', facing: 0.2, look: -0.4, L: 'hang', R: S.id === 'push' ? 'belly' : up ? 'up' : 'hang' }, P(S.id === 'rain' ? flee(0.4, -1, 0) : 0.4, 0, 20.8));
      for (const [who, seed, x, z, dir] of [['fan1', 21, -3.0, 23.6, -1], ['fan2', 23, -1.4, 24.4, -1], ['fan3', 25, 2.6, 23.8, 1], ['fan4', 27, 4.2, 24.6, 1], ['owner', 29, -4.4, 25.0, -1], ['kid', 31, 1.2, 23.2, 1]])
        per(who, seed, { expr: up ? (seed % 4 ? 'shock' : 'pained') : 'grin', facing: up ? dir * 0.4 : 0, look: dir * -0.3, L: up ? 'up' : 'hang', R: up ? 'up' : seed % 3 ? 'hang' : 'wave', wv: q(f * 0.3, 1) }, P(flee(x, dir, seed), 0, z), who === 'kid' ? { s: 0.72 } : {});
      break;
    }
    case 'car': {
      const hit = f >= LAND;
      per('owner', 29, { expr: hit ? 'shock' : 'grin', facing: 0.3, look: 0.6, L: hit ? 'temple' : 'hang', R: hit ? 'temple' : 'hold', hold: hit ? undefined : { side: 1, item: 'keys' }, tilt: hit ? q(Math.sin(f * 0.6) * 2, 0) : 0 }, P(50.6, 0, 43.0));
      break;
    }
    case 'park':
      per('mom', 41, { expr: 'smile', facing: 0.2, look: 0.3, L: 'hang', R: 'point' }, P(PX - 2.2, 0, 6.0));
      per('kid', 43, { expr: 'grin', facing: -0.2, look: -0.3, L: 'hang', R: 'up' }, P(PX + 1.4, 0, 6.6), { s: 0.72 });
      per('girl', 45, { expr: 'laugh', facing: -0.1, look: -0.2, L: 'wave', R: 'hang', wv: q(f * 0.3, 1) }, P(PX + 2.6, 0, 5.8), { s: 0.68 });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  const loop = (key, t0, t1, per, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(((f - t0) / per) % 1, 2); out.push(FX(key + t, (p) => fn(p, t), pos, s, extra)); } };
  const gull = (key, t0, t1, a, b, s, o = {}) => { if (f >= t0 && f < t1) { const u = (f - t0) / (t1 - t0); out.push(FX(key + q((f % 12) / 12, 2) + JSON.stringify(o), (p) => T.fxGull(p, (f % 12) / 12, o), lerp3(a, b, u), s, { order: 7 })); } };
  switch (S.id) {
    case 'hook':
      fx1('ti', 6, 70, (p, t) => T.fxTitle(p, t, '1970'), P(10.0, 2.4, 10.3), 1.2, { order: 8 });
      fx1('tn', 126, 171, (p, t) => T.fxTitle(p, t, '½ TON', '#ff6a3a', 120), P(7.6, 1.5, 7.4), 1.0, { order: 8 });
      gull('g1', 0, 170, P(-20, 9, -12), P(20, 10, -16), 1.2);
      break;
    case 'wash':
      fx1('ms', 196, 280, (p, t) => T.fxMeasure(p, t, '45 FT'), P(3.4, 1.5, 0.8), 2.2, { order: 8 });
      loop('st', 283, 311, 30, T.fxStink, P(1, 0.8, -2), 3.0, { order: 8 });
      break;
    case 'cut': loop('st', 311, 375, 30, T.fxStink, P(-1.5, 0.5, -1.5), 2.5, { order: 6 }); break;
    case 'plan':
      fx1('pl', 440, 549, T.fxPlan, P(-9.7, 1.3, 8.3), 0.8, { order: 8 });
      gull('g1', 498, 549, P(-13, 2.6, 5), P(-10.8, 2.5, 6.8), 0.45, { napkin: true, fork: true });
      break;
    case 'crowd': gull('g1', 549, 627, P(-12, 6, 26), P(14, 7, 28), 0.9); break;
    case 'boom':
      fx1('bl', 646, 668, T.fxBlast, P(0, -2.0, 2.5), 8, { order: 8 });
      break;
    case 'rain':
      for (const [t0, x, z] of [[680, -3, 21], [690, 4.5, 22], [700, -6, 24], [708, 1.5, 19]]) fx1('sp' + x, t0, t0 + 14, T.fxSplat, P(x, 0.1, z), 1.0, { order: 8 });
      break;
    case 'fly': { const b = bigAt(f); fx1('qm', 724, 790, (p, t) => T.fxBanner(p, t, '¼ MILE!'), P(b[0], b[1] - 1.0, b[2]), 2.6, { order: 8 }); break; }
    case 'car': fx1('sp', LAND, LAND + 30, T.fxSplat, P(52, 0.6, 41.2), 2.0, { order: 8 }); break;
    case 'still':
      loop('sm', 859, 919, 45, T.fxSmoke, P(0.6, 0.5, -4), 6, { order: 6 });
      gull('g2', 866, 918, P(-2, 4, -2), P(-14, 9, -10), 1.0);
      break;
    case 'park':
      fx1('ti', 922, 990, (p, t) => T.fxTitle(p, t, 'TODAY'), P(PX + 0.5, 1.3, 9), 1.6, { order: 8 });
      fx1('tw', 1000, 1040, T.fxTwinkle, P(PX + 2.6, 1.6, 0.6), 0.8, { order: 8 });
      gull('g3', 950, 1080, P(PX - 12, 7, -6), P(PX + 12, 8, -8), 1.0);
      break;
  }
  return out;
};
