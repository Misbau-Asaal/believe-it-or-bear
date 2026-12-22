// "Roy Sullivan" — shot plan timed to the Kokoro am_michael voice (42.0 s, 30 fps, 1261 frames; end card added after)
// Phrase frames: 5-85 "A park ranger was struck by lightning seven times." | 104-153 "He survived every single one." |
// 175-230 "His name was Roy Sullivan," | 246-325 "and he worked in the Blue Ridge Mountains of Virginia." |
// 337-470 "The odds of being hit even once in your life are about one in ten thousand." |
// 495-546 "Lightning got him in a fire tower." | 559-581 "In his truck." | 593-632 "In his own front yard." |
// 644-666 "While fishing." | 678-715 "While patrolling the park." |
// 736-904 "It set his hair on fire so many times he started carrying a can of water everywhere he went." |
// 925-980 "It blew a hole through his ranger hat," | 994-1049 "and knocked the shoe clean off his foot." |
// 1070-1135 "Seven strikes, over thirty-five years." | 1147-1182 "And every single time," | 1193-1242 "Roy just got up and walked away."
// Tone: a tall tale of survival. The strikes are cartoon zaps (frizzed hair, a puff of soot); nothing graphic, and the ending is him walking away.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1261;
export const SHOTS = [
  { id: 'hook', a: 0, b: 103, light: 'storm' },
  { id: 'survive', a: 104, b: 174, light: 'storm' },
  { id: 'name', a: 175, b: 245, light: 'grey' },
  { id: 'place', a: 246, b: 336, light: 'grey' },
  { id: 'odds', a: 337, b: 494, light: 'storm' },
  { id: 'fire', a: 495, b: 558, light: 'storm' },
  { id: 'truck', a: 559, b: 592, light: 'storm' },
  { id: 'yard', a: 593, b: 643, light: 'storm' },
  { id: 'fish', a: 644, b: 677, light: 'storm' },
  { id: 'patrol', a: 678, b: 735, light: 'storm' },
  { id: 'water', a: 736, b: 924, light: 'grey' },
  { id: 'hat', a: 925, b: 993, light: 'storm' },
  { id: 'shoe', a: 994, b: 1069, light: 'storm' },
  { id: 'seven', a: 1070, b: 1146, light: 'grey' },
  { id: 'walk', a: 1147, b: 1260, light: 'clearing' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 150, fogFar: 1500, sat: 1.04, glint: '#c8dce4', waterDeep: '#2a4a54', waterShal: '#3a6a74', vig: 0.4, shadowExt: 13 };
export const LIGHTS = {
  storm: { ...base, az: 150, el: 26, sky: '#8a93a4', ground: '#50543e', hemi: 1.3, sun: '#c8ceda', sunI: 1.1, fog: '#7a8396', skyTop: '#44506a', skyHor: '#8a93a4', gain: '#e8eef6', sat: 0.9, vig: 0.46 },
  grey: { ...base, az: 158, el: 32, sky: '#a2aab8', ground: '#5a5e46', hemi: 1.4, sun: '#d8dde8', sunI: 1.4, fog: '#949cac', skyTop: '#55618a', skyHor: '#a6aec0', gain: '#eef2fa', sat: 0.96, vig: 0.4 },
  clearing: { ...base, az: 206, el: 24, sky: '#e0d2b4', ground: '#6a6a48', hemi: 1.35, sun: '#ffe6b0', sunI: 2.0, fog: '#c2bfa6', skyTop: '#5a74a8', skyHor: '#e8d6b0', gain: '#fff2d8', sat: 1.12, vig: 0.34 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const TX = 300, YX = 600, PX = 900, SX = 1200;
const TOWER = P(2, 0, 2);                 // Roy stands near the fire tower on the ridge (RIDGE at x 0)
const TRUCKP = P(TX - 1.0, 0, 7.2);
const YARDP = P(YX - 2.5, 0, 1.6);
const DOCKP = P(PX - 4, 0.64, 5.4);       // on the dock
const STATP = P(SX + 2.5, 0, 4.0);

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(5.6, 2.6, 11), look: P(1.2, 2.4, -2), fov: 54 }, { f: 103, pos: P(5.0, 2.5, 9.6), look: P(1.2, 2.3, -2), fov: 52 }],
  survive: [{ f: 104, pos: P(3.4, 1.9, 4.6), look: P(2.0, 1.55, 2), fov: 46 }, { f: 174, pos: P(3.1, 1.85, 4.1), look: P(2.0, 1.5, 2), fov: 43 }],
  name: [{ f: 175, pos: P(SX + 3.6, 1.9, 7.0), look: P(SX + 2.4, 1.55, 4), fov: 44 }, { f: 245, pos: P(SX + 3.4, 1.85, 6.4), look: P(SX + 2.4, 1.5, 4), fov: 42 }],
  place: [{ f: 246, pos: P(6.0, 3.2, 15), look: P(-1, 3.0, -8), fov: 58 }, { f: 336, pos: P(5.0, 3.1, 13), look: P(-1, 2.8, -8), fov: 56 }],
  odds: [{ f: 337, pos: P(SX + 5, 3.4, 15), look: P(SX + 1, 3.2, -4), fov: 58 }, { f: 494, pos: P(SX + 4, 3.3, 13), look: P(SX + 1, 3.0, -4), fov: 56 }],
  fire: [{ f: 495, pos: P(6.2, 2.8, 11), look: P(1.6, 2.6, 1), fov: 52 }, { f: 558, pos: P(5.6, 2.7, 10), look: P(1.8, 2.3, 1.6), fov: 50 }],
  truck: [{ f: 559, pos: P(TRUCKP[0] + 4.4, 2.3, 10.4), look: P(TRUCKP[0], 1.8, 5), fov: 50 }, { f: 592, pos: P(TRUCKP[0] + 4.0, 2.25, 9.6), look: P(TRUCKP[0], 1.8, 5), fov: 48 }],
  yard: [{ f: 593, pos: P(YARDP[0] + 4.0, 2.2, 9.6), look: P(YARDP[0], 1.7, 1.2), fov: 52 }, { f: 643, pos: P(YARDP[0] + 3.6, 2.15, 8.8), look: P(YARDP[0], 1.7, 1.2), fov: 50 }],
  fish: [{ f: 644, pos: P(DOCKP[0] + 4.2, 2.4, 10.2), look: P(DOCKP[0], 1.9, 4.6), fov: 52 }, { f: 677, pos: P(DOCKP[0] + 3.8, 2.35, 9.6), look: P(DOCKP[0], 1.9, 4.6), fov: 50 }],
  patrol: [{ f: 678, pos: P(STATP[0] + 4.2, 2.3, 10.2), look: P(STATP[0], 1.8, 4), fov: 52 }, { f: 735, pos: P(STATP[0] + 3.8, 2.25, 9.4), look: P(STATP[0], 1.8, 4), fov: 50 }],
  water: [{ f: 736, pos: P(SX + 4.2, 2.1, 9.4), look: P(SX + 2.4, 1.6, 3.8), fov: 50 }, { f: 924, pos: P(SX + 3.6, 2.05, 8.2), look: P(SX + 2.4, 1.55, 3.8), fov: 47 }],
  hat: [{ f: 925, pos: P(2.8, 2.5, 4.6), look: P(2.0, 2.3, 2), fov: 46 }, { f: 993, pos: P(2.6, 2.5, 4.2), look: P(2.0, 2.35, 2), fov: 44 }],
  shoe: [{ f: 994, pos: P(3.2, 1.4, 4.6), look: P(2.0, 0.7, 2), fov: 48 }, { f: 1069, pos: P(3.0, 1.35, 4.2), look: P(2.0, 0.6, 2), fov: 46 }],
  seven: [{ f: 1070, pos: P(SX + 4.0, 2.6, 9.0), look: P(SX + 2.2, 2.0, 3.6), fov: 52 }, { f: 1146, pos: P(SX + 3.6, 2.5, 8.2), look: P(SX + 2.2, 2.0, 3.6), fov: 50 }],
  walk: [{ f: 1147, pos: P(SX + 5.0, 2.2, 9.6), look: P(SX + 1.5, 1.7, 2.5), fov: 54 }, { f: 1260, pos: P(SX + 5.6, 2.3, 10.4), look: P(SX - 1.5, 1.8, 0), fov: 56 }],
};
const KICKS = [{ f: 495, a: 0.009 }, { f: 559, a: 0.009 }, { f: 593, a: 0.009 }, { f: 644, a: 0.009 }, { f: 678, a: 0.009 }, { f: 925, a: 0.007 }, { f: 994, a: 0.007 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  // a white lightning flash at each strike
  c.flash = 0;
  for (const a of [500, 563, 597, 648, 682, 760, 820, 930, 998]) if (f >= a && f < a + 7) c.flash = Math.max(c.flash, 0.85 * (1 - (f - a) / 7));
  for (const [a, k] of [[104, 0.4], [175, 0.4], [246, 0.5], [337, 0.4], [736, 0.4], [1070, 0.4], [1147, 0.4]]) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, k * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(1.6, 2.2, 1), survive: P(2.0, 1.5, 2), name: P(SX + 2.4, 1.5, 4), place: P(-1, 3, -8), odds: P(SX + 1, 2.4, -2),
  fire: P(1.8, 2.0, 1.4), truck: P(TRUCKP[0], 1.7, 5), yard: P(YARDP[0], 1.6, 1.2), fish: P(DOCKP[0], 1.8, 4.6), patrol: P(STATP[0], 1.7, 4),
  water: P(SX + 2.4, 1.5, 3.8), hat: P(2.0, 2.3, 2), shoe: P(2.0, 0.6, 2), seven: P(SX + 2.2, 1.9, 3.6), walk: P(SX + 1.5, 1.6, 2.5) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { survive: 6, name: 6, hat: 7, shoe: 7, water: 9 }[S.id] ?? 12, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f), C = camAt(f);
  return { cx: C.look[0], rain: S.light === 'clearing' ? 0.15 : S.light === 'grey' ? 0.4 : 0.8 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];
/** Roy's state around a strike at frame t0: calm before, zapped (frizz, soot, hat gone) after, easing back */
const struck = (f, t0) => {
  if (f < t0) return { expr: 'neutral', hat: true, frizz: 0, soot: 0 };
  const dt = f - t0, k = clamp(1 - dt / 50, 0, 1);
  return { expr: dt < 24 ? 'zap' : 'dazed', hat: false, frizz: q(0.6 + 0.6 * k, 2), soot: q(0.5 + 0.5 * k, 2), tilt: q(Math.sin(dt * 0.6) * 4 * k, 1) };
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const roy = (o, pos, extra = {}) => out.push(PER(T, 'roy', { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], s: 1.08, ...extra }));
  const royH = (o, pos, extra = {}) => out.push(PER(T, 'royH', { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], s: 1.08, ...extra }));
  switch (S.id) {
    case 'hook': {                                               // on the ridge by the tower; a bolt lands beside him at 40
      const st = struck(f, 40); (st.hat ? roy : royH)({ ...st, facing: 0.2, look: 0.3, L: 'hang', R: st.hat ? 'hang' : 'temple' }, TOWER);
      break;
    }
    case 'survive':                                            // frazzled but standing, dusting a shoulder
      royH({ expr: 'weary', frizz: 0.7, soot: 0.5, facing: -0.2, look: -0.3, L: 'hang', R: 'cheek' }, P(2.0, 0, 2));
      break;
    case 'name':                                               // a proud ranger portrait at the station
      roy({ expr: 'smile', facing: -0.2, look: -0.3, L: 'hang', R: 'hip' }, P(SX + 2.4, 0, 4));
      break;
    case 'place': break;                                       // the wide ridges and the fire tower
    case 'odds':                                               // Roy small under a vast storm sky
      roy({ expr: 'neutral', facing: 0.1, look: 0.2, L: 'hang', R: 'hang' }, P(SX + 1, 0, -2), { s: 1.0 });
      break;
    case 'fire': { const st = struck(f, 500); (st.hat ? roy : royH)({ ...st, facing: 0.2, look: 0.3, L: 'hang', R: 'hang' }, P(1.8, 0, 1.4)); break; }
    case 'truck': { const st = struck(f, 563); (st.hat ? roy : royH)({ ...st, facing: -0.2, look: -0.3, L: 'hang', R: 'hang' }, P(TRUCKP[0] + 1.6, 0, 5.2)); break; }
    case 'yard': { const st = struck(f, 597); (st.hat ? roy : royH)({ ...st, facing: 0.2, look: 0.3, L: 'hang', R: 'hang' }, YARDP); break; }
    case 'fish': { const st = struck(f, 648); (st.hat ? roy : royH)({ ...st, facing: -0.2, look: -0.3, L: 'hold', R: 'hang', hold: { side: -1, item: 'rod' } }, DOCKP); break; }
    case 'patrol': { const st = struck(f, 682); (st.hat ? roy : royH)({ ...st, facing: 0.2, look: 0.3, L: 'hang', R: 'hang' }, P(STATP[0], 0, 3.4)); break; }
    case 'water': {                                            // hair on fire, then hauls out the water can and douses himself
      const lit = f < 820, k = clamp(ramp(f, 824, 864), 0, 1);
      royH({ expr: lit ? 'zap' : 'weary', frizz: lit ? 1 : 0.4, soot: 0.5, onfire: lit ? 1 : 0, facing: -0.15, look: -0.3,
        L: 'hang', R: f > 820 ? 'reach' : 'cheek', lift: q(k, 2), hold2: f > 812 ? { side: -1, item: 'can', douse: f > 860 ? 1 : 0 } : undefined }, P(SX + 2.4, 0, 3.8));
      break;
    }
    case 'hat': {                                              // the hat lifts off with a hole punched in it
      royH({ expr: 'zap', frizz: 0.9, soot: 0.5, facing: 0.15, look: 0.3, L: 'hang', R: 'hang' }, P(2.0, 0, 2));
      break;
    }
    case 'shoe':                                               // bare-footed, one shoe gone
      royH({ expr: 'dazed', frizz: 0.7, soot: 0.5, barefoot: 1, facing: 0.1, look: 0.2, L: 'hang', R: 'hang' }, P(2.0, 0, 2));
      break;
    case 'seven':                                              // standing amid a tally of strikes
      royH({ expr: 'weary', frizz: 0.5, soot: 0.3, facing: -0.15, look: -0.2, L: 'hang', R: 'hip' }, P(SX + 2.2, 0, 3.6));
      break;
    case 'walk': {                                             // gets up and walks off into the clearing light
      const k = smooth(ramp(f, 1200, 1256)), w = walk(k * 5, 1.1);
      royH({ expr: k > 0.3 ? 'smile' : 'weary', frizz: q(0.5 * (1 - k), 2), soot: q(0.3 * (1 - k), 2), facing: -0.5, look: -0.5, L: 'hang', R: 'hang', step: w.step },
        P(SX + 2.2 - k * 3.6, 0, 3.6 - k * 1.2));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  // a lightning bolt + impact burst for a strike at frame b, hitting the point `at`
  const strike = (b, at) => { fx1('bolt' + b, b, b + 26, T.fxBolt, P(at[0], 0, at[2] - 0.1), 3.0, { order: 10 });
    fx1('zap' + b, b, b + 24, T.fxZap, AT(P(at[0], at[1] + 1.7, at[2]), 1.3), 1.3, { order: 11 }); };
  switch (S.id) {
    case 'hook': strike(40, TOWER); fx1('ti', 5, 86, (p, t) => T.fxTitle(p, t, '7 TIMES', '#ffd23a', 100), AT(P(1.8, 4.9, -1), 5.4), 5.4, { order: 8 }); break;
    case 'name': fx1('tg', 182, 245, (p, t) => T.fxTag(p, t, 'ROY SULLIVAN'), AT(P(SX + 2.45, 2.5, 3.9), 1.1), 1.1, { order: 9 }); break;
    case 'place': fx1('bn', 252, 330, (p, t) => T.fxBanner(p, t, 'SHENANDOAH'), AT(P(-0.5, 3.6, -3), 4.4), 4.4, { order: 8 }); break;
    case 'odds': fx1('ti', 344, 466, (p, t) => T.fxTitle(p, t, '1 IN 10,000', '#ffd23a', 86), AT(P(SX + 1, 4.4, -2), 5.4), 5.4, { order: 8 }); break;
    case 'fire': strike(500, P(1.8, 0, 1.4)); break;
    case 'truck': strike(563, P(TRUCKP[0] + 1.6, 0, 5.2)); break;
    case 'yard': strike(597, YARDP); break;
    case 'fish': strike(648, DOCKP); break;
    case 'patrol': strike(682, P(STATP[0], 0, 3.4)); break;
    case 'water': fx1('tg', 742, 812, (p, t) => T.fxTag(p, t, 'AGAIN?!'), AT(P(SX + 2.4, 2.9, 3.6), 1.9), 1.9, { order: 9 }); break;
    case 'hat': strike(930, P(2.0, 0, 2)); fx1('hh', 936, 990, T.fxHat, AT(P(2.1, 3.0, 2), 1.3), 1.3, { order: 12 }); break;
    case 'shoe': strike(998, P(2.0, 0, 2)); fx1('sh', 1004, 1058, T.fxShoe, AT(P(2.4, 1.2, 2), 1.0), 1.0, { order: 12 }); break;
    case 'seven': fx1('st', 1076, 1146, (p, t) => T.fxStamp(p, t, '7 STRIKES'), AT(P(SX + 2.2, 2.9, 3.4), 2.6), 2.6, { order: 9 }); break;
    case 'walk': fx1('st', 1210, 1260, (p, t) => T.fxStamp(p, t, 'STILL STANDING'), AT(P(SX + 1.0, 3.2, 1.5), 2.6), 2.6, { order: 9 }); break;
  }
  return out;
};
