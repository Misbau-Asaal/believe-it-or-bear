// "The 1904 Olympic Marathon" — shot plan timed to the Kokoro am_michael voice (40.1 s, 30 fps, 1202 frames; end card added after)
// Phrase frames: 5-60 "At the 1904 Olympics," | 72-207 "the first man across the marathon finish line had spent part of the race in a car." |
// 229-250 "It was St Louis," | 262-321 "over ninety degrees, on dusty roads." | 326-406 "And officials allowed just one water stop," | 413-433 "on purpose." |
// 454-492 "Fred Lorz got cramps, dropped out," | 497-538 "and hitched a ride." | 554-593 "When the car broke down," | 603-651 "he jogged back into the stadium." |
// 664-692 "The crowd cheered." | 704-739 "Until someone noticed." | 761-844 "Meanwhile, a Cuban runner stopped to eat some apples," | 853-891 "and got stomach cramps." |
// 903-982 "Another was chased off the course by wild dogs." | 1002-1051 "And the real winner, Thomas Hicks," | 1062-1134 "was kept going by his team with egg whites," |
// 1142-1183 "brandy, and rat poison."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1202;
export const SHOTS = [
  { id: 'hook', a: 0, b: 180, light: 'hot' },
  { id: 'carflash', a: 181, b: 228, light: 'hot' },
  { id: 'heat', a: 229, b: 320, light: 'hot' },
  { id: 'water', a: 321, b: 453, light: 'hot' },
  { id: 'lorz', a: 454, b: 602, light: 'hot' },
  { id: 'stadium', a: 603, b: 760, light: 'hot' },
  { id: 'cuban', a: 761, b: 902, light: 'hot' },
  { id: 'dogs', a: 903, b: 1001, light: 'hot' },
  { id: 'hicks', a: 1002, b: 1201, light: 'hot' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 12 };
export const LIGHTS = {
  hot: { ...base, az: 160, el: 62, sky: '#e8e4d0', ground: '#9a8a5a', hemi: 1.3, sun: '#fff0c8', sunI: 2.7, fog: '#ece0c4', skyTop: '#3a84d8', skyHor: '#f0e4c8', gain: '#fff4e0' },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const RX = 200;

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(1.3, 1.55, 4.6), look: P(0, 1.45, -2.5), fov: 46 }, { f: 60, pos: P(1.2, 1.5, 4.2), look: P(0, 1.5, 0), fov: 44 }, { f: 180, pos: P(1.6, 1.8, 6.4), look: P(-0.8, 2.2, -1), fov: 50 }],
  carflash: [{ f: 181, pos: P(RX + 4.2, 1.6, -112), look: P(RX + 1.5, 1.4, -118), fov: 46, ease: 'easeOut' }, { f: 228, pos: P(RX + 4.0, 1.7, -122), look: P(RX + 1.5, 1.4, -128), fov: 46 }],
  heat: [{ f: 229, pos: P(RX + 0.8, 1.4, -3), look: P(RX, 1.4, -12), fov: 48 }, { f: 320, pos: P(RX + 0.8, 1.5, -5), look: P(RX, 1.6, -14), fov: 48 }],
  water: [{ f: 321, pos: P(RX + 0.6, 1.6, -14.4), look: P(RX + 2.9, 1.55, -19.4), fov: 46 }, { f: 453, pos: P(RX + 0.8, 1.6, -15.2), look: P(RX + 2.9, 1.6, -19.4), fov: 44 }],
  lorz: [{ f: 454, pos: P(RX - 2.6, 1.5, -26.6), look: P(RX - 0.2, 1.3, -30), fov: 46 }, { f: 530, pos: P(RX - 3.0, 1.6, -26.4), look: P(RX + 0.4, 1.3, -31), fov: 48 },
    { f: 560, pos: P(RX - 2.4, 1.8, -29), look: P(RX + 2.0, 1.3, -37), fov: 48 }, { f: 602, pos: P(RX - 2.8, 1.8, -32), look: P(RX + 1.2, 1.2, -40.5), fov: 48 }],
  stadium: [{ f: 603, pos: P(1.6, 1.6, 4.6), look: P(0, 1.5, -6), fov: 48 }, { f: 700, pos: P(1.5, 1.6, 3.6), look: P(-0.4, 1.6, -1), fov: 46 },
    { f: 712, pos: P(0.9, 1.7, 3.8), look: P(1.2, 1.6, -1.2), fov: 44, ease: 'easeOut' }, { f: 760, pos: P(0.9, 1.7, 3.6), look: P(1.2, 1.6, -1.2), fov: 43 }],
  cuban: [{ f: 761, pos: P(RX - 0.4, 1.5, -56.2), look: P(RX - 2.6, 1.6, -60), fov: 46 }, { f: 850, pos: P(RX - 0.8, 1.5, -57.2), look: P(RX - 2.7, 1.5, -60), fov: 44 },
    { f: 860, pos: P(RX - 1.3, 1.45, -57.8), look: P(RX - 2.8, 1.35, -60), fov: 40, ease: 'easeOut' }, { f: 902, pos: P(RX - 1.35, 1.45, -57.9), look: P(RX - 2.8, 1.35, -60), fov: 40 }],
  dogs: [{ f: 903, pos: P(RX + 1.2, 1.3, -72), look: P(RX, 1.0, -80), fov: 50 }, { f: 1001, pos: P(RX + 1.6, 1.4, -70), look: P(RX + 2.2, 1.0, -76), fov: 50 }],
  hicks: [{ f: 1002, pos: P(RX + 1.0, 1.6, -96), look: P(RX, 1.5, -102), fov: 48 }, { f: 1100, pos: P(RX + 0.8, 1.6, -97.5), look: P(RX, 1.55, -102), fov: 46 },
    { f: 1160, pos: P(RX + 0.6, 1.55, -98.6), look: P(RX + 0.2, 1.5, -102), fov: 44 }, { f: 1170, pos: P(RX + 0.5, 1.5, -98.4), look: P(RX + 0.4, 1.35, -101), fov: 42, roll: 3, ease: 'easeOut' },
    { f: 1201, pos: P(RX + 0.5, 1.5, -98.5), look: P(RX + 0.4, 1.35, -101), fov: 41, roll: 3 }],
};
const KICKS = [{ f: 45, a: 0.008 }, { f: 578, a: 0.012 }, { f: 706, a: 0.01 }, { f: 1164, a: 0.012 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[181, 0.5], [229, 0.4], [454, 0.3], [603, 0.4], [761, 0.4], [903, 0.3], [1002, 0.4]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0, 1.6, -1), carflash: P(RX + 1.5, 1.6, -122), heat: P(RX, 1.6, -10), water: P(RX + 3.0, 1.5, -20), lorz: P(RX - 0.4, 1.5, -30), stadium: P(0, 1.6, -1),
  cuban: P(RX - 2.7, 1.5, -60), dogs: P(RX + 0.5, 1.2, -77), hicks: P(RX, 1.6, -101.5) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, S.id === 'lorz' && f > 545 ? P(RX + 1.2, 1.5, -40) : FOCUS[S.id]), cinf: { carflash: 6, heat: 6, dogs: 5 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
const carAt = (f) => {
  if (f >= 181 && f <= 228) { const z = lerp(-112, -134, (f - 181) / 47); return { x: RX + 1.5, z, ry: Math.PI, k: -f * 0.6, bump: q(Math.abs(Math.sin(f * 0.9)) * 0.03, 3) }; }
  if (f >= 454 && f <= 602) {
    if (f < 528) { const z = lerp(-10, -29.5, smooth(ramp(f, 500, 528))); return { x: RX + 1.6, z, ry: Math.PI, k: -f * 0.6 }; }
    const z = f < 542 ? -29.5 : lerp(-29.5, -41, smooth(ramp(f, 542, 578))); return { x: RX + 1.6, z, ry: Math.PI, k: f < 578 ? -f * 0.6 : -578 * 0.6, bump: f >= 578 && f < 586 ? 0.06 : 0 };
  }
  return null;
};
export const worldAt = (f) => { const S = shotAt(f); return { helmet: null, car: carAt(f), parked: S.id === 'water' || S.id === 'heat' }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const DOG = (T, k, o, pos) => ({ key: 'dg' + k + JSON.stringify(o), draw: (p) => T.dog(p, o), x: pos[0], y: pos[1], z: pos[2], s: 0.9 });
const run = (f, seed, sp = 0.2) => ({ step: q(((f * sp + seed * 0.37) % 1), 2), bob: q(Math.abs(Math.sin(f * sp * Math.PI * 2 + seed)) * 0.03, 3) });
const cheer = (f, seed) => (Math.floor(f / 7 + seed) % 2 ? 'up' : 'wave');

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const fans = (on) => { [['s1', -4.2, 1.5], ['s2', -4.4, -1.2], ['official', 3.2, -0.6]].forEach(([w, x, z], i) => { if (w === 'official') return;
    per(w, 20 + i, { expr: on ? 'laugh' : 'smile', facing: 0.4, look: 0.6, L: on ? cheer(f, i) : 'hang', R: on ? cheer(f, i + 1) : 'hang', wv: f * 0.4 }, P(x, 0, z)); }); };
  switch (S.id) {
    case 'hook': {
      const z = f < 40 ? lerp(-4.5, 0.2, f / 40) : lerp(0.2, 1.2, Math.min(1, (f - 40) / 40)), running = f < 60;
      per('lorz', 1, { expr: f < 40 ? 'grin' : 'proud', facing: 0, look: 0, L: f >= 38 ? 'up' : 'hang', R: f >= 38 ? 'up' : 'hang', ...(running ? run(f, 1) : {}) }, P(0, 0, z));
      fans(f >= 40);
      per('official', 30, { expr: 'smile', facing: -0.4, look: -0.5, L: 'hang', R: 'hold', hold: { side: 1, item: 'megaphone' } }, P(3.2, 0, -0.6));
      break;
    }
    case 'carflash': {
      const c = carAt(f); per('driver', 40, { expr: 'grin', facing: 0.3, look: 0.4, L: 'hang', R: 'hang', bob: c.bump }, P(c.x - 0.3, 0.6 + c.bump, c.z - 0.6), { blob: false, ground: 0.6 });
      per('lorz', 1, { expr: 'smug', facing: 0.4, look: 0.6, L: 'hang', R: 'wave', wv: f * 0.5, bob: c.bump }, P(c.x + 0.35, 0.6 + c.bump, c.z + 0.2), { blob: false, ground: 0.6 });
      break;
    }
    case 'heat': {
      [['lorz', 0.0, -8], ['hicks', 1.2, -9.4], ['len', -1.0, -10.6], ['felix', 0.8, -12.2]].forEach(([w, x, z], i) =>
        per(w, 1 + i * 3, { expr: 'tired', facing: 0, look: 0, L: 'hang', R: 'hang', ...run(f, i) }, P(RX + x, 0, z + f * 0.01)));
      break;
    }
    case 'water': {
      per('official', 30, { expr: f < 413 ? 'stern' : 'smug', facing: -0.4, look: -0.6, L: f >= 413 ? 'up' : 'hang', R: f >= 413 ? 'hang' : 'point', headTilt: f >= 413 ? q(Math.sin(f * 0.6) * 6, 0) : 0 }, P(RX + 2.9, 0, -18.4));
      per('hicks', 4, { expr: 'tired', facing: 0.4, look: 0.6, L: 'hang', R: f >= 330 && f < 412 ? 'reach' : 'hang', ...run(f, 4, 0.1) }, P(RX + 1.6, 0, -17.4));
      break;
    }
    case 'lorz': {
      const inCar = f >= 538 && f < 588, c = carAt(f);
      if (!inCar) { const out_ = f >= 588; per('lorz', 1, { expr: f < 476 ? 'tired' : f < 588 ? 'sad' : 'nervous', facing: out_ ? -0.3 : 0.4, look: 0.5, L: f < 500 ? 'belly' : 'hang', R: f >= 503 && f < 538 ? 'thumb' : out_ ? 'hip' : 'hang', ...(f < 476 ? run(f, 1, 0.1) : {}) }, out_ ? P(RX + 0.2, 0, -40.0) : P(RX - 0.4, 0, -29.8)); }
      if (c) { per('driver', 40, { expr: f >= 578 ? 'shock' : 'grin', facing: 0.3, look: 0.4, L: 'hang', R: f >= 578 ? 'temple' : 'hang' }, P(c.x - 0.3, 0.6 + (c.bump || 0), c.z - 0.6), { blob: false, ground: 0.6 });
        if (inCar) per('lorz', 1, { expr: f < 578 ? 'grin' : 'shock', facing: 0.4, look: 0.5, L: 'hang', R: f < 578 ? 'wave' : 'hang', wv: f * 0.5 }, P(c.x + 0.35, 0.6 + (c.bump || 0), c.z + 0.2), { blob: false, ground: 0.6 }); }
      break;
    }
    case 'stadium': {
      const z = lerp(-9, 0.4, smooth(ramp(f, 603, 660))), caught = f >= 708, lx = lerp(0, 0.7, smooth(ramp(f, 640, 700)));
      per('lorz', 1, { expr: f < 664 ? 'grin' : caught ? 'nervous' : 'proud', facing: caught ? 0.4 : 0, look: caught ? 0.6 : 0, L: f >= 664 && !caught ? 'up' : 'hang', R: f >= 664 && !caught ? 'up' : caught ? 'cheek' : 'hang', ...(f < 660 ? run(f, 1) : {}) }, P(lx, 0, z));
      fans(f >= 664 && f < 706);
      per('official', 30, { expr: caught ? 'angry' : 'smile', facing: -0.4, look: -0.5, L: caught ? 'point' : 'hang', R: 'hold', hold: { side: 1, item: 'megaphone' } }, P(1.7, 0, -1.4));
      break;
    }
    case 'cuban': {
      const eat = f >= 800 && f < 853, ill = f >= 853;
      per('felix', 7, { expr: f < 800 ? 'grin' : eat ? 'calm' : 'sick', facing: 0.3, look: 0.4, L: ill ? 'belly' : 'hang', R: eat ? (Math.floor(f / 6) % 2 ? 'cheek' : 'hold') : 'hang', hold: eat || f < 800 ? { side: 1, item: 'apple' } : undefined, green: ill ? q(smooth(ramp(f, 853, 875)), 2) : 0 }, P(RX - 2.7, 0, -60.0));
      break;
    }
    case 'dogs': {
      const t = (f - 903) / 98, z = lerp(-80, -72.6, t), x = lerp(0.2, 2.6, smooth(ramp(f, 950, 1001)));
      per('len', 10, { expr: 'shock', facing: 0.2, look: -0.3, L: 'up', R: 'hang', ...run(f, 10, 0.28) }, P(RX + x, 0, z));
      out.push(DOG(T, 1, { run: q((f * 0.11) % 1, 2), dir: 1, col: '#8a6a4a' }, P(RX + x - 0.6, 0, z - 1.6)));
      out.push(DOG(T, 2, { run: q((f * 0.11 + 0.4) % 1, 2), dir: 1, col: '#5a4a3a' }, P(RX + x + 0.5, 0, z - 2.4)));
      break;
    }
    case 'hicks': {
      const sway = q(Math.sin(f * 0.12) * 9, 0), z = -101.5 + (f - 1002) * 0.004;
      per('hicks', 4, { expr: f < 1142 ? 'tired' : 'dizzy', facing: 0, look: q(Math.sin(f * 0.07) * 0.5, 1), L: 'hang', R: 'hang', tilt: sway, ...run(f, 4, 0.07) }, P(RX + 0.3, 0, z));
      per('h1', 50, { expr: f < 1162 ? 'smile' : 'grin', facing: 0.4, look: 0.6, L: 'hang', R: f >= 1062 ? 'hold' : 'hang', hold: f >= 1160 ? { side: 1, item: 'poison' } : f >= 1062 ? { side: 1, item: 'egg' } : undefined }, P(RX - 0.9, 0, z - 0.6));
      per('h2', 51, { expr: 'smile', facing: -0.4, look: -0.6, L: f >= 1140 ? 'hold' : 'hang', R: 'hang', hold2: f >= 1140 ? { side: -1, item: 'brandy' } : undefined }, P(RX + 1.5, 0, z - 0.5));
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
    case 'hook': fx1('ch', 42, 90, (p, t) => T.fxCheer(p, t), P(-0.7, 2.3, -0.6), 0.5, { order: 7 }); break;
    case 'carflash': loop('du', 181, 229, 16, T.fxDustCloud, P(RX + 1.5, 0, -111 - (f - 181) * 0.47), 1.4, { order: 3 }); break;
    case 'heat':
      fx1('th', 262, 321, T.fxThermo, P(RX + 0.45, 1.2, -6.4), 0.4, { order: 8 });
      fx1('du', 290, 321, T.fxDustCloud, P(RX + 0.4, 0, -14), 2.2, { order: 3 });
      break;
    case 'water': fx1('tw', 386, 410, T.fxTwinkle, P(RX + 3.9, 2.5, -20.2), 0.12, { order: 8 }); break;
    case 'lorz':
      loop('cr', 454, 500, 20, T.fxCramp, P(RX - 0.6, 0.9, -29.6), 0.42, { order: 7 });
      fx1('ck', 576, 603, T.fxClunk, P(RX + 1.6, 0.6, -39.6), 0.9, { order: 7 });
      if (f >= 500 && f < 542) loop('dc', 500, 542, 16, T.fxDustCloud, P(RX + 1.6, 0, carAt(f).z + 2.2), 1.2, { order: 3 });
      break;
    case 'stadium':
      fx1('ch', 664, 704, (p, t) => T.fxCheer(p, t), P(-0.7, 2.3, -0.4), 0.5, { order: 7 });
      fx1('hu', 704, 760, T.fxHuh, P(1.5, 2.35, -1.2), 0.3, { order: 8 });
      break;
    case 'cuban': loop('sw', 858, 903, 30, T.fxSwirl, P(RX - 2.7, 1.75, -59.8), 0.4, { order: 7 }); break;
    case 'dogs': loop('du', 903, 1002, 20, T.fxDustCloud, P(RX + 0.4, 0, lerp(-80, -72.6, (f - 903) / 98) - 2.2), 0.8, { order: 3 }); break;
    case 'hicks': {
      const z = -101.5 + (f - 1002) * 0.004;
      if (f >= 1105 && f < 1142) { const t = q(ramp(f, 1105, 1142), 2); out.push(FX('re' + t, (p) => T.fxRemedy(p, 'egg', t), P(RX - 0.35, 1.05, z + 0.9), 0.24, { order: 8 })); }
      if (f >= 1142 && f < 1162) { const t = q(ramp(f, 1142, 1162), 2); out.push(FX('rb' + t, (p) => T.fxRemedy(p, 'brandy', t), P(RX + 0.95, 1.05, z + 0.9), 0.24, { order: 8 })); }
      if (f >= 1162) { const t = q(ramp(f, 1162, 1202), 2); out.push(FX('rp' + t, (p) => T.fxRemedy(p, 'poison', t), P(RX + 0.6, 1.05, z + 0.6), 0.3, { order: 8 })); }
      loop('dz', 1142, 1202, 30, T.fxDizzy, P(RX + 0.3, 1.95, z + 0.05), 0.35, { order: 7 });
      break;
    }
  }
  return out;
};
