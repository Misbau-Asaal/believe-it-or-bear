// "Stubbs the Cat" — shot plan timed to the Kokoro am_michael voice (42.6 s, 30 fps, 1299 frames; end card added after)
// Phrase frames: 5-29 "For twenty years," | 39-105 "the mayor of an Alaskan town was a cat." | 125-156 "His name was Stubbs." |
// 169-204 "Part Manx, orange," | 208-239 "with a stub for a tail." | 253-325 "He lived in the general store in Talkeetna," |
// 340-403 "a town of about nine hundred people." | 424-519 "The story everyone tells is that he won a write-in election," |
// 536-667 "because the human candidates were so dull the town voted for a kitten instead." | 688-716 "But here's the thing." |
// 728-786 "Talkeetna is unincorporated." | 798-826 "It has no mayor," | 837-878 "and it never held that election." |
// 890-948 "The locals just started calling him mayor," | 956-972 "and it stuck." | 997-1023 "For two decades," |
// 1034-1110 "tourists came by the dozen every day to meet him." | 1133-1164 "He never signed a law." |
// 1178-1218 "He never once did the job." | 1233-1277 "Best mayor the town ever had."
// The honest flag is the spine: the write-in-election legend is shown, then plainly corrected - the town is unincorporated and held no election.
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1299;
export const SHOTS = [
  { id: 'hook', a: 0, b: 124, light: 'cold' },
  { id: 'name', a: 125, b: 252, light: 'warm' },
  { id: 'store', a: 253, b: 339, light: 'warm' },
  { id: 'town', a: 340, b: 423, light: 'cold' },
  { id: 'vote', a: 424, b: 535, light: 'day' },
  { id: 'dull', a: 536, b: 687, light: 'day' },
  { id: 'truth', a: 688, b: 796, light: 'day' },
  { id: 'nomayor', a: 797, b: 889, light: 'day' },
  { id: 'stuck', a: 890, b: 996, light: 'warm' },
  { id: 'tourists', a: 997, b: 1132, light: 'cold' },
  { id: 'never', a: 1133, b: 1232, light: 'warm' },
  { id: 'end', a: 1233, b: 1298, light: 'cold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 170, fogFar: 1600, sat: 1.06, glint: '#e9f6ff', waterDeep: '#2a5a74', waterShal: '#58929f', vig: 0.32, shadowExt: 13 };
export const LIGHTS = {
  cold: { ...base, az: 160, el: 24, sky: '#cfe0f2', ground: '#a8b4c4', hemi: 1.4, sun: '#eaf2fb', sunI: 1.9, fog: '#cad8e8', skyTop: '#5a86c8', skyHor: '#d8e6f4', gain: '#f2f7fe', sat: 1.0 },
  day: { ...base, az: 172, el: 32, sky: '#dbe8f6', ground: '#aab6c6', hemi: 1.42, sun: '#fbfdff', sunI: 2.2, fog: '#d2e0ee', skyTop: '#4a7ac8', skyHor: '#dce9f6', gain: '#fbfdff', sat: 1.04 },
  warm: { ...base, az: 206, el: 30, sky: '#f0dcb0', ground: '#7a5a40', hemi: 1.25, sun: '#ffdca0', sunI: 2.0, fog: '#8a6a48', skyTop: '#3a4a6a', skyHor: '#e8cfa0', gain: '#fff2da', sat: 1.12, vig: 0.44 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places ----------
const P = (x, y, z) => [x, y, z];
const SX = 300, PX = 600, CX = 900;
const COUNTER = P(1.6, 1.06, 1.4);          // the store counter top (STORE at x 0)
const HOOD = P(CX - 1.1, 1.82, 3.1);        // the pickup's hood (CAR)
const BALLOT = P(PX - 0.5, 1.62, 2.2);      // the ballot box on the polling table

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: P(SX + 2, 3.4, 20), look: P(SX, 3.2, -8), fov: 56 }, { f: 124, pos: P(SX + 0.6, 2.9, 15), look: P(SX, 2.6, -6), fov: 54 }],
  name: [{ f: 125, pos: P(2.0, 1.75, 4.2), look: P(1.6, 1.55, 1.4), fov: 46 }, { f: 252, pos: P(1.9, 1.7, 3.6), look: P(1.6, 1.5, 1.4), fov: 42 }],
  store: [{ f: 253, pos: P(3.0, 2.3, 5.4), look: P(1.4, 1.4, 0.6), fov: 52 }, { f: 339, pos: P(2.6, 2.2, 4.8), look: P(1.4, 1.4, 0.6), fov: 50 }],
  town: [{ f: 340, pos: P(SX + 4.2, 3.0, 17), look: P(SX - 3, 2.4, -3), fov: 56 }, { f: 423, pos: P(SX + 3.4, 2.9, 15), look: P(SX - 3, 2.3, -3), fov: 54 }],
  vote: [{ f: 424, pos: P(PX + 2.6, 2.3, 8.2), look: P(PX - 0.2, 1.5, 1.8), fov: 52 }, { f: 535, pos: P(PX + 2.0, 2.2, 7.2), look: P(PX - 0.2, 1.5, 1.8), fov: 50 }],
  dull: [{ f: 536, pos: P(PX + 4.4, 2.4, 7.0), look: P(PX + 2.6, 1.7, 0.6), fov: 54 }, { f: 687, pos: P(PX + 3.8, 2.3, 6.2), look: P(PX + 2.6, 1.7, 0.6), fov: 52 }],
  truth: [{ f: 688, pos: P(PX + 2.2, 2.2, 7.4), look: P(PX - 0.4, 1.6, 2.0), fov: 50 }, { f: 796, pos: P(PX + 1.8, 2.1, 6.6), look: P(PX - 0.4, 1.6, 2.0), fov: 48 }],
  nomayor: [{ f: 797, pos: P(PX + 1.6, 2.2, 7.0), look: P(PX - 0.3, 1.7, 1.8), fov: 50 }, { f: 889, pos: P(PX + 1.4, 2.2, 6.4), look: P(PX - 0.3, 1.7, 1.8), fov: 48 }],
  stuck: [{ f: 890, pos: P(2.6, 2.4, 5.0), look: P(1.4, 1.7, 0.4), fov: 52 }, { f: 996, pos: P(2.2, 2.3, 4.4), look: P(1.4, 1.7, 0.4), fov: 50 }],
  tourists: [{ f: 997, pos: P(CX + 2.6, 3.0, 12.4), look: P(CX - 1.2, 2.0, 2.6), fov: 56 }, { f: 1132, pos: P(CX + 1.6, 2.8, 10.8), look: P(CX - 1.2, 2.0, 2.6), fov: 54 }],
  never: [{ f: 1133, pos: P(2.1, 1.8, 4.0), look: P(1.6, 1.45, 1.3), fov: 46 }, { f: 1232, pos: P(1.95, 1.72, 3.5), look: P(1.6, 1.4, 1.3), fov: 43 }],
  end: [{ f: 1233, pos: P(CX + 1.8, 2.6, 10.6), look: P(CX - 1.1, 2.0, 2.8), fov: 52 }, { f: 1298, pos: P(CX + 1.3, 2.5, 9.6), look: P(CX - 1.1, 1.95, 2.8), fov: 48 }],
};
const KICKS = [{ f: 688, a: 0.006 }, { f: 1233, a: 0.006 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash = 0;
  for (const [a, k] of [[125, 0.5], [253, 0.4], [340, 0.5], [424, 0.5], [536, 0.3], [688, 0.6], [797, 0.3], [890, 0.5], [997, 0.5], [1133, 0.4], [1233, 0.5]]) if (f >= a && f < a + 6) c.flash = k * (1 - (f - a) / 6);
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(SX, 2.6, -4), name: COUNTER, store: COUNTER, town: P(SX - 3, 2.2, 4), vote: BALLOT, dull: P(PX + 2.6, 1.6, 0.6),
  truth: BALLOT, nomayor: BALLOT, stuck: P(1.5, 1.7, 0.5), tourists: HOOD, never: COUNTER, end: HOOD };
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, FOCUS[S.id]), cinf: { name: 6, never: 6, store: 9, stuck: 8, end: 8 }[S.id] ?? 12, near: 1 };
};

// ---------- world state (camera x drives the snow and chimney smoke) ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0] }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const CAT = (T, o, pos, s, extra = {}) => ({ key: 'st' + JSON.stringify(o), draw: (p) => T.stubbs(p, o), x: pos[0], y: pos[1], z: pos[2], s, blob: false, ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const per = (who, seed, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, seed), ...o }, pos, { ground: pos[1], ...extra }));
  const cat = (o, pos, s, extra = {}) => out.push(CAT(T, o, pos, s, { ground: pos[1], ...extra }));
  const blink = blinkAt(f, 2), bob = q(Math.sin(f * 0.05) * 3, 2);
  switch (S.id) {
    case 'hook': break;                                               // the empty snowy street; the title carries it
    case 'name':                                                      // close on Stubbs on the counter: orange, the stub tail
      cat({ pose: 'sit', expr: f % 140 < 70 ? 'deadpan' : 'proud', look: q(Math.sin(f * 0.05) * 0.4, 1), bob, blink }, COUNTER, 0.52, { order: 6 });
      break;
    case 'store':                                                     // Stubbs on the counter, the storekeeper behind
      cat({ pose: 'loaf', expr: 'deadpan', look: 0.3, bob, blink }, P(COUNTER[0] - 0.6, COUNTER[1], COUNTER[2]), 0.5, { order: 6 });
      per('store', 3, { expr: 'smile', facing: -0.2, look: -0.3, L: 'hang', R: 'hang' }, P(2.8, 0, -0.4), { s: 1.05 });
      break;
    case 'town': break;                                              // the wide street, TALKEETNA sign and Denali
    case 'vote': {                                                    // the legend: a local dropping a ballot
      const k = smooth(ramp(f, 440, 520));
      per('loc1', 7, { expr: 'neutral', facing: -0.3, look: -0.4, L: 'hang', R: 'reach', lift: q(0.5 - 0.5 * Math.cos(k * 6.28), 2) }, P(PX + 1.4, 0, 2.6), { s: 1.05 });
      per('loc2', 11, { expr: 'smile', facing: 0.3, look: 0.3, L: 'hang', R: 'hang' }, P(PX - 1.8, 0, 3.2), { s: 1.0 });
      break;
    }
    case 'dull':                                                     // the two dull candidates by their posters, and the kitten
      per('cand1', 31, { expr: 'weary', facing: 0.2, look: 0.2, L: 'pocket', R: 'pocket' }, P(PX + 2.2, 0, 2.2), { s: 1.05 });
      per('cand2', 33, { expr: 'weary', facing: -0.2, look: -0.2, L: 'cross', R: 'cross' }, P(PX + 4.0, 0, 2.8), { s: 1.03 });
      cat({ pose: 'sit', expr: 'happy', bob, blink }, P(PX + 3.0, 0, 3.4), 0.6, { order: 7 });
      break;
    case 'truth': case 'nomayor':                                   // the honest correction: the ballot box, then crossed out
      per('loc2', 11, { expr: 'neutral', facing: 0.2, look: 0.2, L: 'hang', R: 'hang' }, P(PX - 2.0, 0, 3.4), { s: 1.0 });
      break;
    case 'stuck':                                                    // a hand-painted MAYOR STUBBS sign, Stubbs below with a collar
      cat({ pose: 'sit', expr: 'proud', bob, blink }, P(COUNTER[0], COUNTER[1], COUNTER[2]), 0.52, { order: 6, tag: 'MAYOR' });
      per('loc1', 7, { expr: 'grin', facing: -0.2, look: -0.3, L: 'hang', R: 'up' }, P(3.0, 0, -0.2), { s: 1.05 });
      break;
    case 'tourists': {                                               // Stubbs reclining on the hood, a ring of tourists with cameras
      cat({ pose: 'recline', expr: 'deadpan', look: 0.2, bob, blink }, HOOD, 0.5, { order: 6, tag: 'MAYOR' });
      const who = ['tour1', 'tour2', 'tour3', 'tour4'];
      for (let i = 0; i < 4; i++) per(who[i], 21 + i, { expr: 'grin', facing: i < 2 ? 0.3 : -0.3, look: i < 2 ? 0.3 : -0.3, L: 'hang', R: 'hold', hold: { side: 1, item: 'camera' } },
        P(CX - 4.2 + i * 2.2, 0, 6.6 - (i % 2) * 0.8), { s: 1.0 - (i % 2) * 0.03 });
      break;
    }
    case 'never':                                                    // asleep on the counter by an untouched stack of papers
      cat({ pose: 'loaf', expr: 'snooze', bob: q(Math.sin(f * 0.04) * 2, 2) }, P(COUNTER[0] + 0.3, COUNTER[1], COUNTER[2]), 0.5, { order: 6, tag: 'MAYOR' });
      break;
    case 'end':                                                      // the mayor, reclining, doing nothing, on the hood
      cat({ pose: 'recline', expr: f > 1285 ? 'snooze' : 'proud', bob: q(Math.sin(f * 0.04) * 2, 2), blink }, HOOD, 0.5, { order: 6, tag: 'MAYOR' });
      break;
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'hook': fx1('ti', 5, 80, (p, t) => T.fxTitle(p, t, '20 YEARS', '#ffd23a', 104), AT(P(SX, 5.0, 4), 6.6), 6.6, { order: 8 }); break;
    case 'name': fx1('tg', 210, 252, (p, t) => T.fxTag(p, t, 'STUBBS'), AT(P(COUNTER[0] + 0.02, 2.35, COUNTER[2] - 0.1), 0.7), 0.7, { order: 9 }); break;
    case 'town': fx1('bn', 346, 420, (p, t) => T.fxBanner(p, t, 'TALKEETNA'), AT(P(SX - 3, 3.3, 4), 4.0), 4.0, { order: 8 }); break;
    case 'vote': fx1('tg', 430, 519, (p, t) => T.fxTag(p, t, 'THE LEGEND'), AT(P(PX - 0.3, 3.5, 2.0), 2.4), 2.4, { order: 9 }); break;
    case 'dull': fx1('hu', 600, 666, (p, t) => T.fxHuh(p, t, '...'), AT(P(PX + 3.1, 2.7, 2.2), 1.9), 1.9, { order: 8 }); break;
    case 'truth': fx1('no', 700, 796, T.fxNo, AT(P(BALLOT[0], BALLOT[1] + 0.1, BALLOT[2]), 1.9), 1.9, { order: 9 }); break;
    case 'nomayor': fx1('st', 802, 889, (p, t) => T.fxStamp(p, t, 'NO ELECTION'), AT(P(PX - 0.2, 2.4, 2.1), 2.6), 2.6, { order: 9 }); break;
    case 'stuck': fx1('bn', 896, 992, (p, t) => T.fxBanner(p, t, 'MAYOR STUBBS'), AT(P(1.5, 2.9, 0.4), 2.6), 2.6, { order: 8 }); break;
    case 'tourists': fx1('fl', 1000, 1110, T.fxFlash, AT(P(CX - 1.2, 3.2, 5.2), 4.2), 4.2, { order: 8 }); break;
    case 'end': fx1('st', 1240, 1298, (p, t) => T.fxStamp(p, t, 'BEST ONE YET'), AT(P(CX - 1.1, 3.3, 3.2), 2.8), 2.8, { order: 9 }); break;
  }
  return out;
};
