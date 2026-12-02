// "The Dancing Plague" — shot plan timed to the Kokoro am_michael voice (52.94 s, 30 fps, 1588 frames; end card added after)
// Phrase frames: 5-38 "In 1518," | 49-107 "hundreds of people couldn't stop dancing." | 121-153 "And the doctors' cure?" | 166-191 "A live band." |
// 212-253 "The story goes like this." | 266-300 "Strasbourg, July." | 312-398 "A woman named Frau Troffea stepped into the street," | 410-441 "and started to dance." |
// 454-483 "There was no music." | 504-537 "She danced for days." | 550-590 "Then a neighbor joined her." | 602-622 "Then another." | 643-662 "Within a month," |
// 667-732 "as many as four hundred people were dancing," | 745-768 "and they couldn't stop." | 793-847 "The doctors said it was hot blood," |
// 858-912 "and the only cure was to dance it out." | 934-982 "So the city cleared out halls," | 989-1013 "built a stage," | 1024-1094 "and hired musicians to keep everyone going." |
// 1115-1151 "It only got worse." | 1164-1220 "Some dancers collapsed from exhaustion." | 1241-1300 "Finally, the city tried the opposite." | 1312-1338 "It banned music," |
// 1348-1408 "and sent the dancers to a shrine to pray." | 1430-1470 "Slowly, the dancing stopped." | 1487-1508 "And to this day," | 1516-1569 "no one knows what really caused it."
import { M, camFromKeys, idle, blinkAt, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1588;
export const SHOTS = [
  { id: 'hook', a: 0, b: 115, light: 'day' },
  { id: 'band', a: 116, b: 211, light: 'day' },
  { id: 'city', a: 212, b: 311, light: 'morning' },
  { id: 'street', a: 312, b: 503, light: 'morning' },
  { id: 'days', a: 504, b: 642, light: 'day' },
  { id: 'crowd', a: 643, b: 792, light: 'day' },
  { id: 'doctor', a: 793, b: 933, light: 'day' },
  { id: 'stage', a: 934, b: 1114, light: 'eve' },
  { id: 'worse', a: 1115, b: 1240, light: 'night' },
  { id: 'ban', a: 1241, b: 1347, light: 'grey' },
  { id: 'shrine', a: 1348, b: 1429, light: 'golden' },
  { id: 'final', a: 1430, b: 1587, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 120, fogFar: 1300, sat: 1.12, glint: '#effaff', waterDeep: '#2c6c8c', waterShal: '#5aaec4', vig: 0.24, shadowExt: 14 };
export const LIGHTS = {
  day: { ...base, az: 150, el: 52, sky: '#d4e6f6', ground: '#7a9a4a', hemi: 1.25, sun: '#fff4dc', sunI: 2.5, fog: '#d6e4ee', skyTop: '#2f78d8', skyHor: '#d4e6f4', gain: '#fff8ec' },
  morning: { ...base, az: 100, el: 24, sky: '#f4e4d0', ground: '#8a9a6a', hemi: 1.2, sun: '#ffe0b8', sunI: 2.3, fog: '#f0e0d0', skyTop: '#6a98d8', skyHor: '#f8dcc4', gain: '#fff2e4' },
  eve: { ...base, az: 235, el: 16, sky: '#f4d0b0', ground: '#8a7a4a', hemi: 1.15, sun: '#ffc890', sunI: 2.4, fog: '#f0c8a8', skyTop: '#5a6ac0', skyHor: '#f8b890', gain: '#fff0dc', vig: 0.32 },
  night: { ...base, az: 200, el: 40, sky: '#4a5a8a', ground: '#2a3a4a', hemi: 0.8, sun: '#a8c0ff', sunI: 1.2, fog: '#1e2a48', skyTop: '#0c1430', skyHor: '#2a3a6a', gain: '#ffd8b0', sat: 1.0, vig: 0.42, fogNear: 60, fogFar: 700 },
  grey: { ...base, az: 150, el: 45, sky: '#c8ccd4', ground: '#6a6a60', hemi: 1.2, sun: '#e8ecf0', sunI: 1.6, fog: '#c4c8d0', skyTop: '#8a98ac', skyHor: '#c8ccd4', gain: '#f0f2f6', sat: 0.95, vig: 0.36 },
  golden: { ...base, az: 250, el: 14, sky: '#f4c8a0', ground: '#8a8a4a', hemi: 1.15, sun: '#ffc890', sunI: 2.4, fog: '#f0c8a8', skyTop: '#5a6ac0', skyHor: '#f8b890', gain: '#fff0dc', vig: 0.34 },
  dawn: { ...base, az: 95, el: 10, sky: '#f0d8d0', ground: '#7a8a6a', hemi: 1.1, sun: '#ffd0b0', sunI: 2.2, fog: '#e8d4d0', skyTop: '#6a7ac8', skyHor: '#f4c8c0', gain: '#fff0ec', vig: 0.36 },
};
/** "she danced for days": the street flips between day and night */
export const lightFor = (S, f) => (S.id === 'days' && f < 548 && Math.floor((f - 504) / 11) % 2 === 1 ? { ...LIGHTS.night } : { ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const SX = -60, HX = 200;
const MUS = [['drummer', 4.0, 61], ['piper', 4.8, 62], ['fiddler', 5.6, 63]];

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(0, 22, 14), look: P(0, 22, -60), fov: 50 }, { f: 62, pos: P(0.4, 2.3, 7.2), look: P(0, 1.4, -4), fov: 50 }, { f: 115, pos: P(0.7, 2.0, 6.0), look: P(0.4, 1.5, -4), fov: 47 }],
  band: [{ f: 116, pos: P(3.4, 1.8, -1.0), look: P(3.0, 1.75, -4.6), fov: 42 }, { f: 156, pos: P(3.5, 1.85, -1.2), look: P(3.2, 1.8, -4.6), fov: 42 },
    { f: 172, pos: P(4.7, 2.5, -1.8), look: P(4.8, 2.4, -7.3), fov: 44, ease: 'easeOut' }, { f: 211, pos: P(4.7, 2.5, -2.2), look: P(4.8, 2.4, -7.3), fov: 43 }],
  city: [{ f: 212, pos: P(-18, 24, 34), look: P(0, 22, -62), fov: 50 }, { f: 311, pos: P(-4, 16, 14), look: P(-2, 24, -62), fov: 50 }],
  street: [{ f: 312, pos: P(SX + 0.6, 1.8, 4.5), look: P(SX - 0.9, 1.5, -5), fov: 48 }, { f: 400, pos: P(SX + 0.4, 1.7, 2.6), look: P(SX - 0.6, 1.55, -3.5), fov: 46 },
    { f: 503, pos: P(SX + 0.3, 1.66, 1.4), look: P(SX - 0.5, 1.6, -3.4), fov: 42 }],
  days: [{ f: 504, pos: P(SX + 0.5, 2.0, 5.0), look: P(SX - 0.4, 1.4, -4.2), fov: 50 }, { f: 642, pos: P(SX + 0.4, 2.0, 4.0), look: P(SX - 0.4, 1.45, -4.0), fov: 50 }],
  crowd: [{ f: 643, pos: P(0, 2.0, 8.5), look: P(0, 1.5, -4), fov: 52 }, { f: 735, pos: P(0, 10, 11), look: P(0, 0.4, -5), fov: 52 },
    { f: 750, pos: P(2.0, 1.85, -0.2), look: P(2.3, 1.78, -3.1), fov: 40, ease: 'easeOut' }, { f: 792, pos: P(2.0, 1.85, -0.4), look: P(2.3, 1.8, -3.1), fov: 39 }],
  doctor: [{ f: 793, pos: P(-3.3, 1.8, 3.6), look: P(-3.3, 1.5, -2.4), fov: 48 }, { f: 852, pos: P(-3.4, 1.75, 2.9), look: P(-3.4, 1.5, -2.2), fov: 46 },
    { f: 868, pos: P(-4.0, 1.55, 0.6), look: P(-4.15, 1.45, -1.3), fov: 40, ease: 'easeOut' }, { f: 933, pos: P(-4.0, 1.55, 0.45), look: P(-4.15, 1.45, -1.3), fov: 39 }],
  stage: [{ f: 934, pos: P(2.0, 2.1, 4.2), look: P(4.0, 1.2, -6), fov: 50 }, { f: 1015, pos: P(3.4, 2.2, 2.2), look: P(4.5, 1.5, -7), fov: 48 },
    { f: 1114, pos: P(4.5, 2.2, 0.6), look: P(4.7, 2.0, -7.2), fov: 44 }],
  worse: [{ f: 1115, pos: P(-0.6, 1.8, 4.2), look: P(-0.4, 1.3, -3), fov: 48 }, { f: 1166, pos: P(-0.8, 1.7, 3.4), look: P(-0.8, 1.1, -2.5), fov: 46 },
    { f: 1190, pos: P(0.7, 1.1, 0.6), look: P(0.5, 0.4, -2.2), fov: 44, ease: 'easeOut' }, { f: 1240, pos: P(0.7, 1.05, 0.4), look: P(0.5, 0.4, -2.2), fov: 43 }],
  ban: [{ f: 1241, pos: P(1.6, 1.9, 3.4), look: P(3.0, 1.6, -5.5), fov: 48 }, { f: 1300, pos: P(1.8, 1.8, 1.6), look: P(2.4, 1.5, -4.8), fov: 46 },
    { f: 1347, pos: P(1.8, 1.75, 1.2), look: P(2.3, 1.5, -4.8), fov: 45 }],
  shrine: [{ f: 1348, pos: P(HX + 0.4, 2.2, 5.0), look: P(HX, 1.6, -5), fov: 50 }, { f: 1429, pos: P(HX + 0.2, 1.75, 2.0), look: P(HX - 0.3, 1.5, -4.4), fov: 46 }],
  final: [{ f: 1430, pos: P(0, 3.0, 9), look: P(0, 1.3, -3), fov: 50 }, { f: 1500, pos: P(0.1, 1.75, 2.6), look: P(0, 1.65, -2), fov: 42 },
    { f: 1587, pos: P(0.05, 1.78, 1.5), look: P(0, 1.75, -2), fov: 38, roll: 3 }],
};
const KICKS = [{ f: 168, a: 0.01 }, { f: 1013, a: 0.01 }, { f: 1176, a: 0.012 }, { f: 1314, a: 0.012 }, { f: 1562, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[212, 0.5], [312, 0.3], [643, 0.4], [934, 0.3], [1115, 0.3], [1241, 0.4], [1348, 0.5], [1430, 0.4]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  if (S.id === 'days' && f < 548 && (f - 504) % 11 === 0) c.flash = 0.25;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0, 1.6, -3), band: P(4.5, 2.2, -6), city: P(0, 20, -60), street: P(SX - 0.6, 1.6, -3.3), days: P(SX - 0.4, 1.6, -4), crowd: P(0, 1.5, -3),
  doctor: P(-3.6, 1.6, -2), stage: P(4.5, 2.0, -7), worse: P(0.2, 0.5, -2.2), ban: P(2.4, 1.6, -4.6), shrine: P(HX - 0.3, 1.5, -4.4), final: P(0, 1.75, -2) };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = { hook: f < 50 ? 0 : 6, city: 0, crowd: f < 745 ? 3 : 9, days: 6, stage: 6, final: f < 1480 ? 4 : 9 }[S.id] ?? 10;
  return { focus: dist(C.pos, FOCUS[S.id]), cinf, near: 1 };
};

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f);
  const stage = ['city', 'street', 'days', 'crowd', 'doctor'].includes(S.id) ? 0 : S.id === 'stage' ? q(f < 989 ? 0 : ramp(f, 989, 1013), 2) : 1;
  return { helmet: null, stage, torch: S.id === 'worse' }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const walkTo = (f, a, b, t0, t1) => { const t = smooth(ramp(f, t0, t1)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const stepAt = (f, t0, t1) => (f > t0 && f < t1 ? q((f * 0.12) % 1, 2) : 0);
/** a dancing body: arms flung about, hops, sways. e = energy 0..1 */
const DP = [['up', 'up'], ['wave', 'hip'], ['hip', 'wave'], ['up', 'hang'], ['hang', 'up'], ['wave', 'wave'], ['hip', 'up']];
const EX = ['grin', 'laugh', 'dazed', 'shock', 'grin', 'dazed'];
const dance = (f, seed, e = 1) => { const sp = 0.25 + 0.2 * e, ph = Math.floor((f * sp + seed * 3.7) / 2), [L, R] = DP[(ph + seed) % DP.length], hop = Math.abs(Math.sin((f + seed * 5) * 0.32 * (0.6 + 0.4 * e)));
  return { o: { L, R, tilt: q(Math.sin((f + seed * 3) * 0.2) * 12 * e, 0), headTilt: q(Math.sin((f + seed) * 0.27) * 8 * e, 0), step: q(((f + seed * 4) * 0.09) % 1, 2), facing: q(Math.sin((f + seed) * 0.07) * 0.6, 1), look: q(Math.sin((f + seed * 2) * 0.05), 1),
    expr: e > 0.55 ? EX[seed % EX.length] : 'tired', blink: blinkAt(f, seed), seed }, y: q(hop * 0.07 * e, 2) }; };
const WHO = ['frau2', 'man1', 'frau3', 'man2', 'frau4', 'man3', 'man4', 'frau2', 'man1', 'frau3', 'man4', 'frau4'];
/** the square's dancers (x, z): clear of the well and the stage */
const CROWD = []; { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  while (CROWD.length < 26) { const x = -6.5 + r() * 13, z = -9.5 + r() * 11.5; if (Math.hypot(x + 5, z + 4) < 1.6 || (Math.abs(x - 4.5) < 3.2 && Math.abs(z + 7) < 2.2) || CROWD.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)) continue; CROWD.push([x, z]); } }

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, extra));
  const dancer = (who, seed, pos, e = 1, extra = {}, more = {}) => { const d = dance(f, seed, e); out.push(PER(T, who, { ...d.o, ...more }, [pos[0], (pos[1] || 0) + d.y, pos[2]], extra)); };
  const crowd = (n, e = 1, skip = [], ok = () => true) => CROWD.slice(0, n).forEach(([x, z], i) => { if (!skip.includes(i) && ok(x, z)) dancer(WHO[i % WHO.length], 11 + i, P(x, 0, z), e); });
  const band = (playing = true, mood = 'grin') => MUS.forEach(([who, x, seed], i) => { const beat = playing ? (Math.floor(f / 6) + i) % 2 : 0;
    const o = who === 'drummer' ? { L: 'hold', R: 'hold', hold: { side: 1, item: 'drum' }, hold2: { side: -1, item: 'stick' }, bob: beat * 0.02 } : who === 'piper' ? { L: 'hold', R: 'hold', hold: { side: 1, item: 'pipe' }, headTilt: beat * 6 } : { L: 'hold', R: beat ? 'reach' : 'point', hold: { side: 1, item: 'fiddle' } };
    per(who, seed, { expr: playing ? (i === 1 ? 'calm' : mood) : mood, facing: 0, look: 0, ...o }, P(x, 1.04, -7.3), { blob: false, ground: 1.04 }); });
  switch (S.id) {
    case 'hook': crowd(18); dancer('troffea', 3, P(0.2, 0, -2.2), 1); break;
    case 'band': {
      crowd(16, 0.9, [], (x, z) => z < -2.5 && Math.abs(x - 3.2) > 1.0); band(f >= 166);
      per('doctor', 71, { expr: f < 166 ? 'proud' : 'grin', facing: 0.3, look: f < 166 ? 0 : 0.6, L: 'hang', R: f < 166 ? 'hold' : 'point', hold: f < 166 ? { side: 1, item: 'scroll' } : undefined }, P(3.0, 0, -4.6));
      break;
    }
    case 'street': {
      const [x, z] = walkTo(f, [-3.1, -5.0], [-0.6, -3.3], 318, 398);
      if (f < 400) per('troffea', 3, { expr: f < 360 ? 'neutral' : 'dazed', facing: 0.5, look: 0.5, L: 'hang', R: 'hang', step: stepAt(f, 318, 398) }, P(SX + x, 0, z));
      else dancer('troffea', 3, P(SX - 0.6, 0, -3.3), f < 420 ? 0.5 : 1);
      if (f >= 440) per('man3', 81, { expr: f < 456 ? 'neutral' : 'shock', facing: -0.6, look: -0.8, L: 'hang', R: f >= 460 ? 'temple' : 'hang' }, P(SX + 0.35, 0, -8.6));
      break;
    }
    case 'days': {
      dancer('troffea', 3, P(SX - 0.6, 0, -3.3), f < 548 ? 0.8 : 0.65);
      if (f >= 550) { const [x, z] = walkTo(f, [2.8, -9.5], [0.7, -4.8], 550, 580); if (f < 582) per('frau2', 82, { expr: 'shock', facing: -0.5, look: -0.6, L: 'hang', R: 'hang', step: stepAt(f, 550, 580) }, P(SX + x, 0, z)); else dancer('frau2', 82, P(SX + 0.7, 0, -4.8)); }
      if (f >= 600) { const [x, z] = walkTo(f, [-3.0, 0.2], [-1.8, -1.9], 600, 622); if (f < 624) per('man1', 83, { expr: 'shock', facing: 0.5, look: 0.6, L: 'hang', R: 'hang', step: stepAt(f, 600, 622) }, P(SX + x, 0, z)); else dancer('man1', 83, P(SX - 1.8, 0, -1.9)); }
      break;
    }
    case 'crowd': {
      crowd(26, 1, [5]); dancer('troffea', 3, P(-0.4, 0, -1.6), 0.8);
      dancer('man2', 14, P(2.3, 0, -3.1), 1, {}, f >= 745 ? { expr: 'tired' } : {});
      break;
    }
    case 'doctor': {
      dancer('troffea', 3, P(-3.3, 0, -2.6), 0.75, {}, { flush: f >= 800 ? 1 : 0 });
      per('doctor', 71, { expr: f < 858 ? 'squint' : 'proud', facing: 0.4, look: 0.6, L: 'hang', R: f < 820 ? 'reach' : 'hang' }, P(-4.3, 0, -2.0));
      per('doctor2', 72, { expr: f < 830 ? 'stern' : 'grin', facing: -0.4, look: -0.6, L: f >= 800 && f < 850 ? 'point' : 'hang', R: 'hang' }, P(-2.35, 0, -1.9));
      crowd(10, 0.9, [0, 1, 2, 3]);
      break;
    }
    case 'stage': crowd(14, 0.9); if (f >= 1016) band(f >= 1024); break;
    case 'worse': {
      crowd(14, 0.45, [6]); band(true, 'grin');
      const fall = q(easeOut(ramp(f, 1166, 1178)), 2);
      per('man3', 81, { ...dance(f, 81, 0.4).o, expr: f < 1166 ? 'tired' : 'dazed', L: f < 1166 ? 'up' : 'hang', R: f < 1166 ? 'up' : 'hang', step: 0 }, P(-0.7, fall * 0.12, -2.1), { roll: fall * -1.45 });
      break;
    }
    case 'ban': {
      const stop = f >= 1314, [x, z] = walkTo(f, [-3.5, 1.0], [2.9, -4.3], 1244, 1292), hit = f >= 1300 && f < 1318 && (f >> 2) % 2;
      band(!stop, stop ? 'shock' : 'grin');
      per('council', 91, { expr: f < 1300 ? 'stern' : 'proud', facing: f < 1292 ? 0.6 : -0.3, look: f < 1292 ? 0.6 : -0.6, L: 'hang', R: f >= 1296 ? (hit ? 'reach' : 'up') : 'hang', hold: f >= 1296 && f < 1330 ? { side: 1, item: 'hammer' } : undefined, step: stepAt(f, 1244, 1292) }, P(x, 0, z));
      crowd(8, f < 1314 ? 0.5 : 0.15, [0, 1, 2, 3, 4]);
      break;
    }
    case 'shrine': {
      const given = f >= 1400;
      per('priest', 92, { expr: 'calm', facing: -0.3, look: -0.6, L: 'hold', R: f >= 1378 && f < 1400 ? 'point' : 'hang', hold2: { side: -1, item: 'cross' }, hold: f >= 1378 && f < 1400 ? { side: 1, item: 'shoes' } : undefined }, P(HX + 1.1, 0, -3.9));
      per('troffea', 3, { expr: given ? 'calm' : 'tired', facing: 0.3, look: 0.6, L: 'cross', R: 'cross', redShoes: given, tilt: given ? 0 : q(Math.sin(f * 0.3) * 4, 0) }, P(HX - 0.5, 0, -3.3));
      per('frau2', 82, { expr: 'calm', facing: 0.2, look: 0.3, L: 'cross', R: 'cross', blink: 1 }, P(HX - 2.2, 0, -2.4));
      per('man1', 83, { expr: 'calm', facing: -0.2, look: -0.3, L: 'cross', R: 'cross', blink: 1 }, P(HX + 2.4, 0, -2.6));
      break;
    }
    case 'final': {
      const tap = f >= 1556 && f < 1572;
      per('troffea', 3, { expr: f < 1556 ? 'calm' : 'grin', facing: 0, look: f >= 1516 && f < 1556 ? q(Math.sin(f * 0.1) * 0.6, 1) : 0, L: 'hang', R: 'hang', redShoes: true, step: tap ? q(((f - 1556) / 8) % 1, 2) : 0 }, P(0, 0, -2));
      per('frau2', 82, { expr: 'smile', facing: 0.5, look: 0.5, L: 'hang', R: 'hang', step: stepAt(f, 1430, 1520) }, P(-6 + (f - 1430) * 0.03, 0, -7));
      per('man4', 84, { expr: 'smile', facing: -0.5, look: -0.5, L: 'hang', R: 'hang', step: stepAt(f, 1430, 1520) }, P(6 - (f - 1430) * 0.025, 0, -9));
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
    case 'band': loop('mu', 168, 212, 40, T.fxMusic, P(4.8, 1.6, -7.0), 1.1, { order: 7 }); break;
    case 'street': fx1('q', 456, 490, T.fxQuery, P(SX + 0.35, 2.3, -8.5), 0.28, { order: 7 }); break;
    case 'crowd': loop('sw', 746, 792, 24, T.fxSweat, P(2.3, 1.75, -3.0), 0.3, { order: 7 }); break;
    case 'doctor':
      loop('ht', 800, 856, 28, T.fxHeat, P(-3.3, 1.7, -2.5), 0.4, { order: 7 });
      if (f >= 858) { const k = q(easeOut(ramp(f, 858, 878)), 2); out.push(FX('rx' + k, (p) => T.fxRx(p, k), P(-4.1, 1.0, -1.25), 0.45, { order: 7 })); }
      break;
    case 'stage':
      fx1('pf', 1016, 1030, T.fxDustPuff, P(4.6, 1.04, -7.0), 0.9, { order: 6 });
      loop('mu', 1026, 1115, 40, T.fxMusic, P(4.8, 1.6, -7.0), 1.1, { order: 7 });
      break;
    case 'worse':
      loop('mu', 1115, 1241, 40, T.fxMusic, P(4.8, 1.6, -7.0), 1.1, { order: 7 });
      fx1('pf', 1174, 1192, T.fxDustPuff, P(0.3, 0, -2.0), 0.6, { order: 6 });
      loop('dz', 1180, 1241, 30, T.fxDizzy, P(0.85, -0.05, -2.05), 0.5, { order: 7 });
      break;
    case 'ban':
      loop('mu', 1241, 1314, 40, T.fxMusic, P(4.8, 1.6, -7.0), 1.1, { order: 7 });
      if (f >= 1312) { const t = q(Math.min(1, (f - 1312) / 30), 2); out.push(FX('bs' + t, (p) => T.fxBanSign(p, t), P(2.0, 0.55, -4.6), 0.55, { order: 6, shadow: true })); }
      break;
    case 'shrine': { const g = q(ramp(f, 1395, 1415), 2); out.push(FX('st' + g, (p) => T.fxStatue(p, g), P(HX, 0.9, -5.2), 0.5, { order: 4 })); fx1('tw', 1402, 1426, T.fxTwinkle, P(HX - 0.5, 0.15, -3.2), 0.12, { order: 7 }); break; }
    case 'final':
      fx1('q', 1520, 1556, T.fxQuery, P(0.5, 2.1, -1.95), 0.3, { order: 7 });
      fx1('tw', 1560, 1584, T.fxTwinkle, P(0.25, 0.1, -1.9), 0.1, { order: 7 });
      break;
  }
  return out;
};
