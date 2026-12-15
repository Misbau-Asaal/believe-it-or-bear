// "Sergeant Stubby" — shot plan timed to the Kokoro am_michael voice (42.4 s, 30 fps, 1272 frames; end card added after)
// Phrase frames: 5-33 "In World War One," | 44-103 "a stray dog snuck onto a troop ship." | 115-156 "And came home a sergeant." | 181-216 "In 1917," |
// 233-347 "a puppy with a stubby tail wandered into an army camp in Connecticut." | 359-424 "Private Robert Conroy named him Stubby," |
// 436-494 "and smuggled him to France under his coat." | 516-551 "When an officer caught them," | 557-585 "Stubby saluted." | 597-623 "He got to stay." |
// 644-665 "In the trenches," | 673-737 "Stubby could smell gas before the men could." | 749-794 "He ran through the trench barking," |
// 808-877 "and the soldiers got their masks on in time." | 898-973 "Legend says he even caught a German spy." | 986-1022 "By the seat of his pants." |
// 1043-1073 "By the end of the war," | 1081-1109 "he was Sergeant Stubby." | 1123-1219 "The first dog ever given a rank in the American army." | 1231-1252 "Unofficially."
// No weapons, no wounds: the war is trenches, sleep, a gas cloud and masks. The spy story is flagged as legend; the rank as unofficial.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1272;
export const SHOTS = [
  { id: 'hook', a: 0, b: 110, light: 'gold' },
  { id: 'flash', a: 111, b: 170, light: 'warm' },
  { id: 'camp', a: 171, b: 358, light: 'day' },
  { id: 'name', a: 359, b: 435, light: 'day' },
  { id: 'smuggle', a: 436, b: 515, light: 'gold' },
  { id: 'caught', a: 516, b: 643, light: 'day' },
  { id: 'trench', a: 644, b: 748, light: 'dawn' },
  { id: 'bark', a: 749, b: 807, light: 'dawn' },
  { id: 'masks', a: 808, b: 897, light: 'dawn' },
  { id: 'spy', a: 898, b: 1042, light: 'dusk' },
  { id: 'end', a: 1043, b: 1271, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 160, fogFar: 1500, sat: 1.1, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.26, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 160, el: 42, sky: '#d8e8f4', ground: '#8a7a5a', hemi: 1.25, sun: '#fff4e0', sunI: 2.5, fog: '#d4e4f0', skyTop: '#3a7ac8', skyHor: '#dce8f0', gain: '#fffaf2' },
  gold: { ...base, az: 235, el: 20, sky: '#f0d4b0', ground: '#8a6a4a', hemi: 1.2, sun: '#ffc888', sunI: 2.4, fog: '#f0c8a0', skyTop: '#5a6ab0', skyHor: '#f8c890', gain: '#fff0dc', sat: 1.15 },
  warm: { ...base, az: 210, el: 34, sky: '#f0dcc0', ground: '#8a7a5a', hemi: 1.25, sun: '#ffe4b8', sunI: 2.5, fog: '#f0d8b8', skyTop: '#4a7ac8', skyHor: '#f4dcb8', gain: '#fff2e0', sat: 1.12 },
  dawn: { ...base, az: 80, el: 8, sky: '#9aa8c8', ground: '#4a4a52', hemi: 1.45, sun: '#ffb89a', sunI: 1.4, fog: '#a8b0c8', skyTop: '#2a3a6a', skyHor: '#d8a8a0', gain: '#e8ecff', sat: 0.95, vig: 0.36 },
  dusk: { ...base, az: 250, el: 9, sky: '#c8a8b8', ground: '#5a4a50', hemi: 1.35, sun: '#ff9a6a', sunI: 1.7, fog: '#c89aa0', skyTop: '#3a4a8a', skyHor: '#f0a070', gain: '#ffe8e0', sat: 1.05, vig: 0.34 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const PIER = 1.0, CX = 300, TX = 600, NX = 900, HX = 1200;
/** a point on the gangplank, u 0 (pier) .. 1 (ship's deck) */
const GANG = (u, dz = 0) => P(10 - 9 * u, PIER + 4.25 * u, 0.3 + dz);
const barkX = (f) => lerp(TX - 7, TX + 4.5, smooth(ramp(f, 749, 806)));

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(12.5, 2.2, 6.2), look: P(7.0, 2.4, 0.3), fov: 50 }, { f: 110, pos: P(10.5, 3.0, 5.4), look: P(5.4, 3.4, 0.3), fov: 48 }],
  flash: [{ f: 111, pos: P(HX + 0.7, 2.0, 2.0), look: P(HX, 1.7, -2.5), fov: 46 }, { f: 170, pos: P(HX + 0.5, 1.9, 1.4), look: P(HX, 1.7, -2.5), fov: 44 }],
  camp: [{ f: 171, pos: P(CX + 1.5, 1.6, 10), look: P(CX, 1.1, 0), fov: 50 }, { f: 358, pos: P(CX + 0.8, 1.3, 7.2), look: P(CX, 0.9, 1), fov: 48 }],
  name: [{ f: 359, pos: P(CX - 0.8, 1.3, 6.6), look: P(CX - 0.9, 1.0, 2.2), fov: 48 }, { f: 435, pos: P(CX - 0.85, 1.25, 5.8), look: P(CX - 0.9, 1.0, 2.2), fov: 46 }],
  smuggle: [{ f: 436, pos: P(11, 2.6, 7.5), look: P(7, 2.8, 0.3), fov: 50 }, { f: 515, pos: P(8.5, 3.6, 6.5), look: P(5, 3.6, 0.3), fov: 48 }],
  caught: [{ f: 516, pos: P(-0.3, 2.3, 10.2), look: P(-0.3, 1.9, 3.4), fov: 50 }, { f: 643, pos: P(-0.3, 2.1, 9.0), look: P(-0.3, 1.8, 3.4), fov: 48 }],
  trench: [{ f: 644, pos: P(TX + 5, 1.5, 0.75), look: P(TX - 2, 1.4, -0.4), fov: 50 }, { f: 748, pos: P(TX + 3.8, 1.3, 0.7), look: P(TX - 2, 1.3, -0.4), fov: 48 }],
  bark: [{ f: 749, pos: P(TX + 8, 1.3, 0.8), look: P(TX - 2, 1.0, -0.2), fov: 50 }, { f: 807, pos: P(TX + 7.4, 1.3, 0.8), look: P(TX - 2, 1.0, -0.2), fov: 50 }],
  masks: [{ f: 808, pos: P(TX + 3.6, 1.45, 0.9), look: P(TX - 0.5, 1.3, -0.5), fov: 50 }, { f: 897, pos: P(TX + 3.0, 1.4, 0.85), look: P(TX - 0.5, 1.3, -0.5), fov: 48 }],
  spy: [{ f: 898, pos: P(NX + 0.4, 1.5, 7.0), look: P(NX - 0.4, 1.1, -0.5), fov: 50 }, { f: 1042, pos: P(NX + 0.5, 1.3, 5.4), look: P(NX + 0.2, 1.0, -0.3), fov: 48 }],
  end: [{ f: 1043, pos: P(HX + 1.0, 2.4, 10), look: P(HX, 1.8, -3), fov: 52 }, { f: 1150, pos: P(HX + 0.5, 1.9, 3.4), look: P(HX, 1.6, -2.5), fov: 48 }, { f: 1271, pos: P(HX + 0.3, 1.8, 2.5), look: P(HX, 1.65, -2.5), fov: 46 }],
};
const KICKS = [{ f: 557, a: 0.004 }, { f: 986, a: 0.008 }, { f: 1231, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[111, 0.7], [171, 0.6], [359, 0.2], [436, 0.3], [516, 0.3], [644, 0.5], [749, 0.2], [808, 0.2], [898, 0.4], [1043, 0.6]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: GANG(0.5), flash: P(HX, 1.6, -2.5), camp: P(CX, 0.8, 2.5), name: P(CX - 0.6, 1.0, 2.6), smuggle: GANG(0.35), caught: P(-0.4, 1.6, 3.6),
  trench: P(TX - 0.5, 1.0, 0), bark: null, masks: P(TX - 0.5, 1.4, -0.6), spy: P(NX, 1.0, -0.2), end: P(HX, 1.6, -2.5) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const fo = S.id === 'bark' ? P(barkX(f), 0.6, 0.2) : FOCUS[S.id];
  return { focus: dist(C.pos, fo), cinf: { hook: 5, end: f < 1100 ? 5 : 10 }[S.id] ?? 10, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => ({ helmet: null });

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const DOGC = (T, o, pos, extra = {}) => ({ key: 'stubby' + JSON.stringify(o), draw: (p) => T.stubby(p, o), x: pos[0], y: pos[1], z: pos[2], s: 0.42, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const wag = (f, k = 0.4) => q(Math.sin(f * k), 1);
const dblink = (f, seed) => blinkAt(f, seed) > 0.4;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, { ground: pos[1], ...extra }));
  const dog = (o, pos, extra = {}) => out.push(DOGC(T, { blink: dblink(f, 21), ...o }, pos, { ground: pos[1], ...extra }));
  const BRODIE = (k) => ({ ...T.BB[k], helm: 'brodie', hatCol: '#5a5a3a' });
  switch (S.id) {
    case 'hook': {
      const u = (f0) => clamp((f - f0) / 150, 0, 0.9);
      per('doughboy', 3, { expr: 'smile', facing: -0.4, look: -0.6, L: 'hang', R: 'hang', step: q((f * 0.06) % 1, 2) }, GANG(u(-60)));
      per('doughboy2', 5, { expr: 'neutral', facing: -0.4, look: -0.6, L: 'hang', R: 'hang', step: q((f * 0.06 + 0.5) % 1, 2) }, GANG(u(-30), 0.1));
      dog({ pose: 'trot', expr: 'hope', phase: q((f * 0.08) % 1, 2), wag: wag(f) }, GANG(u(10) * 0.95, 0.2), { flip: true });
      break;
    }
    case 'flash': case 'end': {
      const late = S.id === 'end';
      dog({ pose: !late || f >= 1081 ? 'salute' : 'sit', coat: true, expr: late && f >= 1231 ? 'hope' : 'happy', wag: wag(f) }, P(HX, PIER, -2.5), { s: 0.5 });
      if (late) {
        per('conroy', 9, { expr: 'grin', facing: 0.3, look: 0.6, L: 'hang', R: f >= 1081 ? 'salute' : 'wave', wv: q(f * 0.3, 1) }, P(HX - 2.4, 0, -1.2));
        const clap = (seed) => (Math.floor((f + seed) / 6) % 2 ? 'up' : 'belly');
        for (const [who, seed, x, z, s] of [['town1', 31, HX + 2.3, -0.8, 1], ['town2', 33, HX + 3.6, -1.6, 1], ['kid', 35, HX - 1.2, 0.2, 0.7], ['town3', 37, HX - 3.8, -2.2, 1], ['doughboy', 3, HX + 4.8, -2.6, 1]])
          per(who, seed, { expr: 'grin', facing: x > HX ? -0.3 : 0.3, look: x > HX ? -0.6 : 0.6, L: clap(seed), R: clap(seed + 3) }, P(x, 0, z), { s });
      }
      break;
    }
    case 'camp': {
      for (let i = 0; i < 6; i++) { const row = i % 2, x = CX - 9 + ((f * 0.045 + i * 2.2) % 18); per(i % 2 ? 'doughboy' : 'doughboy2', 41 + i, { expr: 'stern', facing: 0.5, look: 0.6, L: 'hang', R: 'hang', step: q((f * 0.07 + i * 0.3) % 1, 2) }, P(x, 0, -2.6 - row * 1.4)); }
      const k = smooth(ramp(f, 225, 300)), x = lerp(CX + 6.5, CX + 0.6, k);
      if (k < 1) dog({ pose: 'trot', expr: 'hope', phase: q((f * 0.1) % 1, 2), wag: wag(f, 0.6) }, P(x, 0, 2.6), { flip: true, s: 0.28 });
      else dog({ pose: 'sit', puppy: true, expr: 'happy', wag: wag(f, 0.6), bob: q(Math.abs(Math.sin(f * 0.25)) * -16, 0) }, P(x, 0, 2.6), { s: 0.3 });
      break;
    }
    case 'name':
      per('conroy', 9, { expr: 'grin', facing: 0.3, look: 0.7, L: 'hang', R: 'reach', lift: -0.6 }, P(CX - 1.7, 0, 2.4));
      dog({ pose: 'sit', puppy: true, expr: 'happy', wag: wag(f, 0.6), bob: q(Math.abs(Math.sin(f * 0.25)) * -16, 0) }, P(CX - 0.65, 0, 2.8), { s: 0.3 });
      break;
    case 'smuggle': {
      const g = GANG(lerp(0.05, 0.5, smooth(ramp(f, 436, 515))));
      per('conroy', 9, { expr: 'whistle', facing: -0.3, look: -0.5, L: 'belly', R: 'belly', step: q((f * 0.05) % 1, 2), stout: 1 }, g);
      if (Math.floor(f / 20) % 2 === 0 || f > 480) out.push(DOGC(T, { peek: true, expr: 'hope', blink: dblink(f, 21) }, P(g[0] + 0.02, g[1] + 0.72, g[2] + 0.22), { s: 0.28, blob: false, shadow: false, ground: g[1] + 0.72, order: 9 }));
      break;
    }
    case 'caught': {
      const sal = f >= 557, ok = f >= 597;
      per('officer', 11, { expr: ok ? 'laugh' : sal ? 'awe' : 'stern', facing: 0.3, look: 0.5, L: 'hang', R: ok ? 'salute' : 'point' }, P(-1.4, PIER, 3.2));
      per('conroy', 9, { expr: ok ? 'grin' : 'nervous', facing: -0.3, look: -0.5, L: 'hang', R: 'hang' }, P(0.8, PIER, 3.4));
      dog({ pose: sal ? 'salute' : 'sit', expr: ok ? 'happy' : 'hope', wag: ok ? wag(f, 0.6) : 0 }, P(-0.3, PIER, 4.2));
      break;
    }
    case 'trench': case 'bark': case 'masks': {
      const awake = S.id === 'masks', mask = S.id === 'masks' && f >= 836;
      for (const [k, seed, x] of [['doughboy', 3, TX - 3.6], ['doughboy2', 5, TX - 0.6], ['conroy', 9, TX + 2.0]]) {
        const o = { expr: awake ? (mask ? 'shock' : 'shock') : 'snore', facing: 0.2, look: 0.3, L: awake && !mask ? 'temple' : 'hang', R: awake && !mask ? 'temple' : 'hang', mask, tilt: awake ? 0 : 4, headTilt: awake ? 0 : 8 };
        per(BRODIE(k), seed, o, P(x, 0, -0.75));
      }
      if (S.id === 'trench') dog({ pose: f >= 673 ? 'sniff' : 'sit', expr: f >= 673 ? 'alert' : 'calm', look: 0.5 }, P(TX + 0.6, 0, 0.35), { flip: true });
      else if (S.id === 'bark') dog({ pose: 'trot', expr: 'bark', phase: q((f * 0.11) % 1, 2) }, P(barkX(f), 0, 0.35));
      else dog({ pose: 'sit', expr: 'happy', wag: wag(f) }, P(TX + 0.9, 0, 0.45));
      break;
    }
    case 'spy': {
      const bit = f >= 986;
      per('spy', 13, { expr: bit ? 'shock' : 'smug', facing: -0.3, look: -0.5, L: bit ? 'up' : 'hang', R: bit ? 'up' : 'hold', hold: bit ? undefined : { side: 1, item: 'sketch' }, bob: bit ? q(Math.abs(Math.sin(f * 0.5)) * -0.05, 3) : 0 }, P(NX + 0.7, 0, -0.5));
      if (f >= 930 && !bit) { const k = smooth(ramp(f, 930, 984)); dog({ pose: 'trot', expr: 'alert', phase: q((f * 0.05) % 1, 2) }, P(lerp(NX - 4.5, NX - 0.5, k), 0, 0.1)); }
      else if (bit) dog({ pose: 'leap', expr: 'calm', phase: q((f * 0.2) % 1, 2) }, P(NX + 0.05, 0, -0.1));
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
    case 'hook': fx1('ti', 5, 70, (p, t) => T.fxTitle(p, t, 'WWI', '#ffd23a', 130), P(9.4, 2.5, 3.2), 0.6, { order: 8 }); break;
    case 'flash': fx1('ti', 116, 171, (p, t) => T.fxTitle(p, t, 'SERGEANT?!', '#ffd23a', 84), P(HX + 0.3, 1.45, -1.2), 0.5, { order: 8 }); break;
    case 'camp':
      fx1('ti', 181, 245, (p, t) => T.fxTitle(p, t, '1917'), P(CX + 0.5, 1.0, 4.5), 0.75, { order: 8 });
      fx1('bn', 262, 350, (p, t) => T.fxBanner(p, t, 'CONNECTICUT'), P(CX + 0.4, 0.9, 4.0), 0.7, { order: 8 });
      break;
    case 'name': fx1('tg', 362, 436, (p, t) => T.fxTag(p, t, 'STUBBY'), P(CX - 0.65, 0.75, 3.2), 0.36, { order: 8 }); break;
    case 'smuggle': fx1('bn', 452, 515, (p, t) => T.fxBanner(p, t, 'TO FRANCE'), P(6.4, 3.8, 2.2), 0.75, { order: 8 }); break;
    case 'caught':
      fx1('hu', 518, 548, (p, t) => T.fxHuh(p, t, '!'), P(-1.4, PIER + 1.4, 3.4), 0.5, { order: 8 });
      fx1('tw', 557, 585, T.fxTwinkle, P(-0.55, PIER + 0.2, 4.3), 0.4, { order: 8 });
      loop('he', 600, 644, 40, T.fxHearts, P(-0.3, PIER + 0.2, 4.3), 0.45, { order: 8 });
      break;
    case 'trench':
      fx1('bn', 646, 706, (p, t) => T.fxBanner(p, t, 'FRANCE, 1918'), P(TX + 1.5, 0.9, 0), 0.6, { order: 8 });
      loop('zz', 644, 749, 50, T.fxZzz, P(TX - 1.4, 0.9, -0.6), 0.6, { order: 7 });
      if (f >= 690) { const k = q(ramp(f, 690, 748), 2); out.push(FX('gas' + q(((f / 60) % 1), 2) + '_' + k, (p) => T.fxGas(p, (f / 60) % 1, k), P(TX - 1.6, 1.4, -1.9), 1.4, { order: 4 })); }
      break;
    case 'bark':
      for (const t0 of [752, 772, 792]) fx1('wf' + t0, t0, t0 + 16, T.fxWoof, P(barkX(t0) + 0.4, 0.9, 0.3), 0.45, { order: 8 });
      out.push(FX('gasB' + q(((f / 60) % 1), 2), (p) => T.fxGas(p, (f / 60) % 1, 1), P(TX - 3, 1.5, -1.9), 1.6, { order: 4 }));
      break;
    case 'masks': out.push(FX('gasM' + q(((f / 60) % 1), 2), (p) => T.fxGas(p, (f / 60) % 1, 1), P(TX - 1.2, 1.4, -1.9), 1.5, { order: 4 })); break;
    case 'spy':
      fx1('st', 900, 960, (p, t) => T.fxStamp(p, t, 'LEGEND SAYS'), P(NX - 0.2, 1.0, 2.2), 0.7, { order: 8 });
      fx1('mp', 950, 985, T.fxMap, P(NX + 1.4, 1.0, 0.4), 0.42, { order: 8 });
      fx1('bg', 988, 1024, T.fxBang, P(NX + 1.0, 1.6, 0.2), 0.45, { order: 8 });
      break;
    case 'end':
      fx1('bn', 1085, 1175, (p, t) => T.fxBanner(p, t, 'SGT. STUBBY'), P(HX + 0.15, 1.75, -1.6), 0.7, { order: 8 });
      fx1('tw', 1135, 1170, T.fxTwinkle, P(HX + 0.1, 1.3, -2.1), 0.35, { order: 8 });
      fx1('st', 1231, 1272, (p, t) => T.fxStamp(p, t, 'UNOFFICIALLY'), P(HX - 0.1, 1.2, -1.2), 0.44, { order: 9 });
      break;
  }
  return out;
};
