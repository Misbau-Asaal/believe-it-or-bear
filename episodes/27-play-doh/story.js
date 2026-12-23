// "Play-Doh" - shot plan timed to the Kokoro am_michael voice (44.66 s, 30 fps, 1340 frames; end card added after)
// Phrases: 5-135 hook "...wallpaper cleaner that nobody wanted" | 157-192 "In the nineteen thirties," |
// 204-383 "a Cincinnati soap company called Kutol made a soft putty to wipe coal soot off wallpaper." | 395-436 "For years, it sold great." |
// 457-533 "Then homes switched from coal to clean gas heat," | 546-597 "and washable wallpaper arrived." |
// 615-673 "Suddenly nobody needed the cleaner," | 686-732 "and the company was nearly broke." |
// 758-790 "Then a nursery teacher," | 797-825 "Kay Zufall," | 837-900 "read that the putty was good for crafts." |
// 912-947 "She gave it to her class," | 957-1023 "and the kids loved squishing it into shapes." |
// 1044-1083 "She told her brother-in-law," | 1092-1119 "who ran the company." | 1132-1159 "They took out the soap," |
// 1165-1186 "added color," | 1191-1224 "and renamed it Play-Doh." | 1245-1321 "Today, it has sold over three billion cans."
import { M, camFromKeys, idle, blinkAt, walk, lerp, lerp3, ramp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 1340;
const CX = 300, KX = 600;
export const SHOTS = [
  { id: 'hook', a: 0, b: 156, light: 'studio' },
  { id: 'era', a: 157, b: 394, light: 'room' },
  { id: 'boom', a: 395, b: 456, light: 'room' },
  { id: 'switch', a: 457, b: 545, light: 'room' },
  { id: 'wash', a: 546, b: 614, light: 'room' },
  { id: 'unsold', a: 615, b: 685, light: 'dim' },
  { id: 'broke', a: 686, b: 757, light: 'dim' },
  { id: 'teacher', a: 758, b: 836, light: 'class' },
  { id: 'idea', a: 837, b: 911, light: 'class' },
  { id: 'class', a: 912, b: 1043, light: 'class' },
  { id: 'tell', a: 1044, b: 1131, light: 'room' },
  { id: 'rework', a: 1132, b: 1190, light: 'studio' },
  { id: 'rename', a: 1191, b: 1244, light: 'studio' },
  { id: 'today', a: 1245, b: 1339, light: 'studio' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const { smooth, back, easeOut } = M;

// ---------- lights ----------
const base = { fogNear: 200, fogFar: 2200, sat: 1.05, glint: '#fff', waterDeep: '#caa', waterShal: '#edc', vig: 0.4, shadowExt: 14 };
export const LIGHTS = {
  studio: { ...base, az: 150, el: 48, sky: '#efe2c6', ground: '#8a6a44', hemi: 1.6, sun: '#fff0d4', sunI: 1.7, fog: '#e8dcc2', skyTop: '#d8c2a0', skyHor: '#f0e6cc', gain: '#fff6e6', sat: 1.08, vig: 0.42 },
  room: { ...base, az: 140, el: 42, sky: '#e2d6ba', ground: '#7a5c3a', hemi: 1.45, sun: '#ffe8c0', sunI: 1.5, fog: '#d6c8aa', skyTop: '#c6b490', skyHor: '#e2d4b4', gain: '#fdefd8', sat: 1.03, vig: 0.44 },
  dim: { ...base, az: 135, el: 32, sky: '#b6ac96', ground: '#5a4630', hemi: 1.15, sun: '#d8c09a', sunI: 1.0, fog: '#a69a80', skyTop: '#8c7e62', skyHor: '#b2a488', gain: '#efe2c8', sat: 0.92, vig: 0.52 },
  class: { ...base, az: 160, el: 50, sky: '#eae0c8', ground: '#8a7a50', hemi: 1.6, sun: '#fff2d6', sunI: 1.7, fog: '#dcd2b8', skyTop: '#bcd0d8', skyHor: '#ecdcbe', gain: '#fff6e4', sat: 1.1, vig: 0.4 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- places / cameras ----------
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(8, 10.5, 20), look: P(0, 8, 1), fov: 46 }, { f: 156, pos: P(5.5, 9.5, 15.5), look: P(0, 8, 1), fov: 44 }],
  era: [{ f: 157, pos: P(CX + 2.5, 5, -1), look: P(CX - 4, 2.8, -9), fov: 50 }, { f: 394, pos: P(CX + 2, 4.9, -1.8), look: P(CX - 4, 2.7, -9), fov: 49 }],
  boom: [{ f: 395, pos: P(CX + 15.5, 5, -1), look: P(CX + 9, 2.8, -7), fov: 47 }, { f: 456, pos: P(CX + 14.8, 4.9, -1.7), look: P(CX + 9, 2.7, -7), fov: 46 }],
  switch: [{ f: 457, pos: P(CX - 7, 7, 11), look: P(CX - 16, 4.5, -9), fov: 46 }, { f: 545, pos: P(CX - 8, 6.5, 9.5), look: P(CX - 16, 4, -9), fov: 45 }],
  wash: [{ f: 546, pos: P(CX + 2, 11, 9), look: P(CX - 4, 11, -13), fov: 44 }, { f: 614, pos: P(CX + 1, 11, 8), look: P(CX - 4, 11, -13), fov: 43 }],
  unsold: [{ f: 615, pos: P(CX + 17, 11, 15), look: P(CX + 10, 8, -10), fov: 48 }, { f: 685, pos: P(CX + 15, 10.5, 13.5), look: P(CX + 10, 8, -10), fov: 47 }],
  broke: [{ f: 686, pos: P(CX + 15.5, 5, 4.5), look: P(CX + 9, 2.8, -1), fov: 47 }, { f: 757, pos: P(CX + 14.8, 4.9, 3.8), look: P(CX + 9, 2.7, -1), fov: 46 }],
  teacher: [{ f: 758, pos: P(KX + 3.5, 5, 0.5), look: P(KX - 3, 2.8, -5.5), fov: 48 }, { f: 836, pos: P(KX + 2.8, 4.9, -0.2), look: P(KX - 3, 2.7, -5.5), fov: 47 }],
  idea: [{ f: 837, pos: P(KX + 3.8, 5.1, 0.2), look: P(KX - 3, 3, -5.5), fov: 47 }, { f: 911, pos: P(KX + 3.1, 5, -0.5), look: P(KX - 3, 2.9, -5.5), fov: 46 }],
  class: [{ f: 912, pos: P(KX, 6, 13.5), look: P(KX - 1, 2.6, 3), fov: 54 }, { f: 1043, pos: P(KX - 0.5, 5.6, 12), look: P(KX - 1, 2.4, 3), fov: 53 }],
  tell: [{ f: 1044, pos: P(CX, 5.5, 10), look: P(CX, 3, -4.5), fov: 58 }, { f: 1131, pos: P(CX, 5.3, 9), look: P(CX, 2.9, -4.5), fov: 57 }],
  rework: [{ f: 1132, pos: P(8, 10.5, 17), look: P(0, 8, 1), fov: 47 }, { f: 1190, pos: P(7, 10, 15.5), look: P(0, 8, 1), fov: 46 }],
  rename: [{ f: 1191, pos: P(5.5, 9.5, 15.5), look: P(0, 8.5, 1), fov: 44 }, { f: 1244, pos: P(5, 9.2, 14.5), look: P(0, 8.5, 1), fov: 43 }],
  today: [{ f: 1245, pos: P(2, 15, 28), look: P(0, 8, 0), fov: 54 }, { f: 1339, pos: P(0, 14, 26), look: P(0, 7.5, 0), fov: 53 }],
};
const cuts = [157, 395, 457, 546, 615, 686, 758, 837, 912, 1044, 1132, 1191, 1245];
const KICKS = cuts.map((f) => ({ f, a: 0.008 }));
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0009, kicks: KICKS });
  c.flash = 0;
  for (const a of cuts) if (f >= a && f < a + 6) c.flash = Math.max(c.flash, 0.4 * (1 - (f - a) / 6));
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: P(0, 8, 1), era: P(CX - 4, 3, -9), boom: P(CX + 9, 3, -7), switch: P(CX - 16, 4, -9), wash: P(CX - 4, 11, -13), unsold: P(CX + 10, 7, -10),
  broke: P(CX + 9, 4, -1), teacher: P(KX - 3, 4, -5.5), idea: P(KX - 3, 4, -5.5), class: P(KX - 1, 3, 3), tell: P(CX, 4, -4.5), rework: P(0, 8, 1), rename: P(0, 8, 1), today: P(0, 8, 0) };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: { hook: 9, rework: 9, rename: 9, switch: 10 }[S.id] ?? 13, near: 1 }; };

// ---------- world ----------
export const worldAt = (f) => { const C = camAt(f); return { cx: C.look[0], rain: 0 }; };

// ---------- actors ----------
const life = (f, seed) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
const PER = (T, who, o, pos, extra = {}) => ({ key: 'bb' + who + JSON.stringify(o), draw: (p) => T.bbPerson(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const AT = (c, s) => [c[0], c[1] - 1.125 * s, c[2]];

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const put = (who, o, pos, extra = {}) => out.push(PER(T, who, { ...life(f, o.seed ?? 2), ...o }, pos, { ground: pos[1], ...extra }));
  switch (S.id) {
    case 'era':  // a worker rolling putty on the sooty wall
      put('work', { facing: -0.35, look: -0.4, expr: 'neutral', L: 'hang', R: 'up', seed: 5 }, P(CX - 4, 0, -9), { s: 1.0 });
      break;
    case 'boom':  // the boss, pleased, by the cans
      put('boss', { facing: -0.3, look: -0.3, expr: 'smile', L: 'hip', R: 'up', seed: 2 }, P(CX + 9, 0, -7), { s: 1.05 });
      break;
    case 'broke':  // the boss, worried, at the desk
      put('boss', { facing: -0.2, look: -0.2, expr: 'weary', L: 'hang', R: 'temple', seed: 2 }, P(CX + 9, 0, -1), { s: 1.05 });
      break;
    case 'teacher': case 'idea': {  // Kay in the classroom
      const think = S.id === 'idea';
      put('kay', { facing: -0.3, look: -0.3, expr: think ? 'awe' : 'smile', L: 'hang', R: think ? 'temple' : 'hip', seed: 3 }, P(KX - 3, 0, -5.5), { s: 1.04 });
      break;
    }
    case 'class': {  // Kay and three kids squishing putty at the table
      put('kay', { facing: 0.2, look: 0.2, expr: 'smile', L: 'hip', R: 'reach', seed: 3 }, P(KX - 6, 0, 2), { s: 1.02 });
      const kids = ['kidA', 'kidB', 'kidC'], bx = [-3, 0.2, 3.4];
      for (let i = 0; i < 3; i++) { const bob = Math.sin(f * 0.35 + i * 2) * 0.03;
        put(kids[i], { facing: 0.1 - i * 0.1, look: 0.2, expr: 'smile', L: 'belly', R: 'reach', seed: 6 + i, bob }, P(KX + bx[i], 0, 3.4), { s: 0.64 }); }
      break;
    }
    case 'tell': {  // Kay tells the boss
      put('kay', { facing: 0.4, look: 0.5, expr: 'smile', L: 'hang', R: 'point', seed: 3 }, P(CX - 3.5, 0, -4.5), { s: 1.02 });
      put('boss', { facing: -0.4, look: -0.5, expr: 'smile', L: 'hang', R: 'temple', seed: 2 }, P(CX + 3.5, 0, -4.5), { s: 1.05 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx1 = (key, t0, t1, fn, pos, s, extra) => { if (f >= t0 && f < t1) { const t = q(ramp(f, t0, t1), 2); out.push(FX(key + t0 + '_' + t, (p) => fn(p, t), pos, s, extra)); } };
  switch (S.id) {
    case 'era': fx1('ti', 164, 240, (p, t) => T.fxTitle(p, t, '1930s', '#ffd23a', 92), AT(P(CX - 4, 6.5, -9), 2.4), 2.4, { order: 8 }); break;
    case 'boom': fx1('st', 402, 456, (p, t) => T.fxStamp(p, t, 'SELLING GREAT'), AT(P(CX + 9, 5.8, -7), 1.8), 1.9, { order: 9 }); break;
    case 'switch': fx1('tg', 465, 545, (p, t) => T.fxTag(p, t, 'COAL to GAS'), AT(P(CX - 16, 7, -9), 1.7), 1.8, { order: 9 }); break;
    case 'wash': fx1('tg', 554, 614, (p, t) => T.fxTag(p, t, 'JUST WIPE IT'), AT(P(CX - 4, 16, -13), 1.8), 1.8, { order: 9 }); break;
    case 'unsold': fx1('st', 623, 685, (p, t) => T.fxStamp(p, t, 'UNSOLD'), AT(P(CX + 9, 10.5, -10), 2.0), 2.1, { order: 9 }); break;
    case 'broke': fx1('st', 694, 757, (p, t) => T.fxStamp(p, t, 'NEARLY BROKE'), AT(P(CX + 9, 6.0, -1), 1.8), 1.9, { order: 9 }); break;
    case 'teacher': fx1('bn', 800, 836, (p, t) => T.fxBanner(p, t, 'KAY ZUFALL'), AT(P(KX - 3, 6.2, -5.5), 2.5), 2.7, { order: 8 }); break;
    case 'idea': fx1('ti', 845, 905, (p, t) => T.fxTitle(p, t, 'AN IDEA', '#ffd23a', 74), AT(P(KX - 3, 6.2, -5.5), 2.3), 2.5, { order: 9 }); break;
    case 'class': fx1('ti', 968, 1038, (p, t) => T.fxTitle(p, t, 'KIDS LOVED IT', '#ffd23a', 58), AT(P(KX - 1, 6.4, 3), 2.8), 3.0, { order: 9 }); break;
    case 'rename': fx1('ti', 1198, 1244, (p, t) => T.fxTitle(p, t, 'PLAY-DOH', '#ffd23a', 92), AT(P(0, 13, 1), 3.8), 3.8, { order: 9 }); break;
    case 'today': fx1('st', 1262, 1339, (p, t) => T.fxStamp(p, t, '3 BILLION CANS'), AT(P(0, 14.5, 0), 2.6), 2.6, { order: 9 }); break;
  }
  return out;
};
