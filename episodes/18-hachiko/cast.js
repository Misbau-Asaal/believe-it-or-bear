// ================= 18 Hachiko: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront through bbPerson: Professor Hidesaburo Ueno in a dark suit, bowler and round glasses; Tokyo commuters of the
// 1920s and 30s (a clerk, a woman in a kimono, a station porter, two schoolchildren, a newspaper reader), and a woman at Hachi's new home.
// Hachi is his own card: a cream Akita with a curled tail, drawn sitting (front), trotting (side) or leaping up (side); a puppy version;
// an older Hachi with his one drooping ear. bronze(p) turns any finished card into a bronze statue. Fx: titles, a name tag, a banner,
// hearts, a calendar, a newspaper, confetti, falling ginkgo leaves, a twinkle and a warm glow.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.angry = { eye: ["dot", "dot"], brow: [5, 5], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.fond = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "smile" };
export const BB = {
  ueno: { tunic: "#2e3040", skin: "#f0cca4", style: "frock", vest: "#5a5a66", cravat: "#8a2a2a", helm: "bowler", hairTop: "#1c1816", specs: true },
  clerk: { tunic: "#4a4a52", skin: "#eec8a0", style: "frock", vest: "#8a8478", cravat: "#2a3a5a", helm: "boater", hatCol: "#e8d8a8", hairTop: "#1c1816" },
  kimono: { tunic: "#4a6a9a", skin: "#f2d0ac", style: "kimono", dress: "#4a6a9a", obi: "#e8b04a", collar: "#f4f0e4", hair: "#1c1612" },
  kimono2: { tunic: "#a84a5a", skin: "#eec8a4", style: "kimono", dress: "#a84a5a", obi: "#2a4a6a", collar: "#f4f0e4", hair: "#1c1612" },
  porter: { tunic: "#2a3448", skin: "#e8c098", style: "uniform", vest: "#2a3448", lapel: "#2a3448", helm: "cap", hatCol: "#2a3448", hairTop: "#1c1816" },
  boy: { tunic: "#2a2a3a", skin: "#f0cca4", style: "uniform", vest: "#2a2a3a", lapel: "#2a2a3a", helm: "cap", hatCol: "#1e1e26", hairTop: "#1c1816" },
  girl: { tunic: "#c84a4a", skin: "#f2d0ac", style: "kimono", dress: "#c84a4a", obi: "#f4d04a", collar: "#f4f0e4", hair: "#1c1612" },
  reader: { tunic: "#5a4a3a", skin: "#e8c098", style: "vest", vest: "#8a6a4a", helm: "fedora", hatCol: "#4a3a2a", hairTop: "#1c1816", moustache: "#2a2018" },
  owner: { tunic: "#6a7a5a", skin: "#f0cca4", style: "kimono", dress: "#6a7a5a", obi: "#c8a050", collar: "#f4f0e4", hair: "#1c1612" },
};

/** geometry exactly as romanFront computes it */
const bbGeo = (O, opts) => {
  const { seed = 3, facing = 0, bob = 0, tilt = 0, headTilt = 0 } = opts;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975, cx = 300;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const Ta = (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), tcx = cx + 3 * u * facing;
  const T = { a: Ta, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tp = blobPts(tcx, torsoBot - T.b, T);
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  return { H, W, HH, u, cx, hc, chin, torsoBot, hipY, Ta, tcx, tp, fx: cx + 7 * u * facing, facing, crown: hc - H.b, sole,
    headRot: tilt + headTilt ? [rad(tilt + headTilt), cx, chin, cpx - cx, cpy - chin] : null, bodyRot: tilt ? [rad(tilt), cx, hipY] : null };
};
/** arm control points exactly as romanFront computes them */
const bbArm = (G, side, pose, opts = {}) => {
  const { tcx, Ta, chin, HH, u, cx, hc, H, torsoBot } = G;
  const s = [tcx + side * 0.85 * Ta, chin + 0.12 * HH], X = (k) => tcx + side * (Ta * 1.1 + k * u);
  switch (pose) {
    case "point": return [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]];
    case "up": return [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]];
    case "wave": return [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]];
    case "hip": return [s, [X(22), s[1] + 0.3 * HH], [tcx + side * Ta * 0.95, torsoBot - 0.3 * HH]];
    case "belly": return [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * Ta, torsoBot - 0.35 * HH]];
    case "temple": return [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]];
    case "lift": return [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]];
    case "cross": return [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * Ta, s[1] + 0.32 * HH]];
    case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]]; }
    case "cheek": return [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]];
    case "salute": return [s, [X(34), s[1] - 0.2 * HH], [cx + side * (H.a * 0.55), hc - 0.35 * H.b]];
    case "thumb": return [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]];
    case "pocket": return [s, [X(6), s[1] + 0.4 * HH], [tcx + side * 0.46 * Ta, chin + 0.36 * HH]];
    case "hold": return [s, [X(12), s[1] + 0.4 * HH], [X(-4), s[1] + 0.1 * HH]];
    case "leash": return [s, [X(16), s[1] + 0.3 * HH], [X(36), s[1] + 0.52 * HH]];
    default: return [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]];
  }
};
const BB_FRONT = ["belly", "cross", "shield", "pocket", "hold"];
/** where a person's hand is, in card design units */
export const bbHand = (key, side, pose, opts = {}) => { const O = typeof key === "string" ? BB[key] : key; return bbArm(bbGeo(O, opts), side, pose, opts)[2]; };

/** a San Franciscan of the 1860s. opts as romanFront plus tip (hat raised 0..1), hold / hold2 { side, item, ... } */
export const bbPerson = (p, key, opts = {}) => {
  const O = typeof key === "string" ? BB[key] : key;
  const R = opts.R ?? "hang", L = opts.L ?? "hang";
  // the salute pose is drawn as "temple" by romanFront and then redrawn here
  romanFront(p, O, { ...opts, L: L === "salute" ? "hang" : L, R: R === "salute" ? "hang" : R });
  const G = bbGeo(O, opts), { H, W, HH, u, cx, hc, chin, torsoBot, Ta, tcx, tp, sole } = G, light = opts.light ?? rad(-120);
  const armCol = mix(O.tunic, INK, 0.5);
  // ---- clothes on the torso ----
  p.rot = G.bodyRot;
  p.clip(tp, () => {
    const beltY = torsoBot - 0.24 * HH;
    p.clip([[0, beltY - 0.06 * HH], [600, beltY - 0.06 * HH], [600, beltY + 0.06 * HH], [0, beltY + 0.06 * HH]], () => p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light));
    const top = chin + 0.02 * HH;
    if (O.style === "uniform") {   // an army dress coat: lapels, two rows of gold buttons
      p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx + 0.26 * Ta, torsoBot + 0.2 * HH], [tcx - 0.26 * Ta, torsoBot + 0.2 * HH]], O.vest, 1.4 * u);
      for (const s of [-1, 1]) {
        const lap = [[tcx + s * 0.3 * Ta, top], [tcx + s * 0.64 * Ta, top + 2 * u], [tcx + s * 0.52 * Ta, chin + 0.64 * HH], [tcx + s * 0.27 * Ta, chin + 0.68 * HH]];
        p.poly(lap, O.lapel || O.tunic, 1.4 * u);
        for (let i = 0; i < 4; i++) p.ell(tcx + s * 0.44 * Ta, chin + (0.12 + i * 0.14) * HH, 2.4 * u, 2.4 * u, "#e8c050", 0.8 * u);
      }
      const by = torsoBot - 0.22 * HH; p.band([[0, by], [600, by]], "#d8b050", 0.06 * HH, 1 * u);
    } else if (O.style === "frock" || O.style === "police") {  // a frock coat over a waistcoat and cravat, or a policeman's double-breasted coat with a star
      if (O.style === "frock") { p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx + 0.24 * Ta, torsoBot], [tcx - 0.24 * Ta, torsoBot]], O.vest, 1.4 * u);
        for (let i = 0; i < 4; i++) p.ell(tcx, chin + (0.26 + i * 0.13) * HH, 1.8 * u, 1.8 * u, "#c8b080", 0.6 * u);
        p.poly([[tcx - 0.18 * Ta, top], [tcx + 0.18 * Ta, top], [tcx, chin + 0.2 * HH]], "#f6f4ee", 1 * u); p.ell(tcx, chin + 0.1 * HH, 7 * u, 5 * u, O.cravat, 1 * u);
        for (const s of [-1, 1]) p.poly([[tcx + s * 0.3 * Ta, top - 1 * u], [tcx + s * 0.6 * Ta, top + 3 * u], [tcx + s * 0.28 * Ta, chin + 0.56 * HH]], mix(O.tunic, INK, 0.2), 1.4 * u); }
      else { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ell(tcx + s * 0.24 * Ta, chin + (0.18 + i * 0.15) * HH, 2.2 * u, 2.2 * u, "#d8dce0", 0.8 * u);
        const sx = tcx - 0.5 * Ta, sy = chin + 0.3 * HH; p.poly(Array.from({ length: 10 }, (_, j) => { const b = j * Math.PI / 5 - Math.PI / 2, rr = j % 2 ? 4 * u : 9 * u; return [sx + Math.cos(b) * rr, sy + Math.sin(b) * rr]; }), "#e8c050", 1 * u);
        const by = torsoBot - 0.24 * HH; p.band([[0, by], [600, by]], "#1a1a1e", 0.07 * HH, 1 * u); }
    } else if (O.style === "vest" || O.style === "waiter") {  // shirtsleeves and a waistcoat; the waiter wears a long apron
      if (O.style === "vest") { const vest = [[tcx - 0.62 * Ta, top + 0.04 * HH], [tcx - 0.18 * Ta, top + 0.04 * HH], [tcx, chin + 0.36 * HH], [tcx + 0.18 * Ta, top + 0.04 * HH], [tcx + 0.62 * Ta, top + 0.04 * HH], [tcx + 0.66 * Ta, torsoBot + 0.04 * HH], [tcx, torsoBot + 0.1 * HH], [tcx - 0.66 * Ta, torsoBot + 0.04 * HH]];
        p.poly(vest, O.vest, 1.4 * u); for (let i = 0; i < 3; i++) p.ell(tcx + 2 * u, chin + (0.46 + i * 0.13) * HH, 2 * u, 2 * u, "#c8a24a", 0.8 * u); }
      else p.poly([[tcx - 0.56 * Ta, chin + 0.42 * HH], [tcx + 0.56 * Ta, chin + 0.42 * HH], [tcx + 0.62 * Ta, torsoBot + 0.3 * HH], [tcx - 0.62 * Ta, torsoBot + 0.3 * HH]], "#ffffff", 1.4 * u);
    } else if (O.style === "miner") {  // a red flannel shirt and braces
      for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * Ta, top - 4 * u], [tcx + s * 0.3 * Ta, torsoBot]], O.braces, 0.055 * HH, 1 * u);
      for (let i = 0; i < 6; i++) p.stroke([[tcx - Ta, chin + (0.1 + i * 0.14) * HH], [tcx + Ta, chin + (0.1 + i * 0.14) * HH]], 1.2 * u, "rgba(60,10,10,0.35)");
    } else if (O.style === "athlete") {  // a sleeveless running vest with a pinned paper number
      p.poly(rrect(tcx - 0.42 * Ta, chin + 0.36 * HH, tcx + 0.42 * Ta, chin + 0.7 * HH, 2 * u), "#fbf8ee", 1.2 * u);
      p.g.save(); p.g.fillStyle = INK; p.g.font = `900 ${Math.round(17 * u)}px "DejaVu Sans", Arial, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText(O.bib, tcx, chin + 0.54 * HH); p.g.restore();
    } else if (O.style === "overalls") {  // a work shirt under denim overalls: a bib with a pocket and two straps
      p.poly([[tcx - 0.5 * Ta, chin + 0.34 * HH], [tcx + 0.5 * Ta, chin + 0.34 * HH], [tcx + 0.62 * Ta, torsoBot + 0.3 * HH], [tcx - 0.62 * Ta, torsoBot + 0.3 * HH]], O.bib, 1.4 * u);
      p.poly(rrect(tcx - 0.22 * Ta, chin + 0.42 * HH, tcx + 0.22 * Ta, chin + 0.58 * HH, 2 * u), null, 1 * u);
      for (const s of [-1, 1]) { p.band([[tcx + s * 0.42 * Ta, chin + 0.36 * HH], [tcx + s * 0.66 * Ta, top - 2 * u]], O.bib, 0.06 * HH, 1 * u); p.ell(tcx + s * 0.42 * Ta, chin + 0.38 * HH, 2.6 * u, 2.6 * u, "#c8a24a", 0.8 * u); }
    } else if (O.style === "tee") {  // a T-shirt: a ribbed neckline and a little print
      p.ell(tcx, top + 2 * u, 0.34 * Ta, 0.05 * HH, mix(O.tunic, "#ffffff", 0.3), 1 * u);
      p.ell(tcx, chin + 0.38 * HH, 0.26 * Ta, 0.12 * HH, mix(O.tunic, "#ffffff", 0.55), 0);
    } else if (O.style === "sailor") {  // a navy jumper with a square collar edged in white tape, a white vest and a black silk
      p.poly([[tcx - 0.34 * Ta, top], [tcx + 0.34 * Ta, top], [tcx, chin + 0.36 * HH]], "#f4f2ec", 1.2 * u);
      for (let i = 0; i < 3; i++) p.stroke([[tcx - (0.3 - i * 0.07) * Ta, top + (2 + i * 5) * u], [tcx + (0.3 - i * 0.07) * Ta, top + (2 + i * 5) * u]], 1.6 * u, "#2a3a6a");
      for (const s of [-1, 1]) for (const d of [0.05, 0.11]) p.stroke([[tcx + s * (0.36 + d) * Ta, top - 1 * u], [tcx + s * d * 0.6 * Ta, chin + (0.36 + d * 0.6) * HH]], 1.6 * u, "#f4f2ec");
      p.poly([[tcx, chin + 0.3 * HH], [tcx + 7 * u, chin + 0.37 * HH], [tcx, chin + 0.44 * HH], [tcx - 7 * u, chin + 0.37 * HH]], "#141418", 1 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin + 0.42 * HH], [tcx + s * 6 * u, chin + 0.58 * HH], [tcx + s * 1 * u, chin + 0.58 * HH]], "#141418", 0.8 * u);
    } else if (O.style === "lady") {  // a fitted bodice with a lace collar under a shawl, and an apron bib
      p.ell(tcx, top + 4 * u, 0.4 * Ta, 0.06 * HH, "#f8f4ea", 1 * u);
      if (O.apron) p.poly([[tcx - 0.4 * Ta, chin + 0.4 * HH], [tcx + 0.4 * Ta, chin + 0.4 * HH], [tcx + 0.46 * Ta, torsoBot + 0.3 * HH], [tcx - 0.46 * Ta, torsoBot + 0.3 * HH]], O.apron, 1.4 * u);
      p.poly([[tcx - 0.9 * Ta, top + 0.02 * HH], [tcx + 0.9 * Ta, top + 0.02 * HH], [tcx + 0.2 * Ta, chin + 0.55 * HH], [tcx, chin + 0.62 * HH], [tcx - 0.2 * Ta, chin + 0.55 * HH]], O.shawl, 1.4 * u);
    } else if (O.style === "kimono") {  // a kimono: a white under-collar, the left panel crossed over the right, and a wide obi sash
      p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx, chin + 0.34 * HH]], O.collar, 1.2 * u);
      p.band([[tcx - 0.36 * Ta, top - 1 * u], [tcx + 0.12 * Ta, chin + 0.44 * HH]], O.collar, 0.06 * HH, 1 * u);
      p.band([[tcx + 0.4 * Ta, top - 1 * u], [tcx - 0.08 * Ta, chin + 0.5 * HH]], mix(O.tunic, INK, 0.12), 0.07 * HH, 1.2 * u);
      const oy0 = torsoBot - 0.38 * HH, oy1 = torsoBot - 0.1 * HH;
      p.poly([[0, oy0], [600, oy0], [600, oy1], [0, oy1]], O.obi, 1.6 * u); p.band([[0, (oy0 + oy1) / 2], [600, (oy0 + oy1) / 2]], mix(O.obi, "#ffffff", 0.35), 0.03 * HH, 0);
    }
  });
  if (O.bow) { const y = chin + 0.04 * HH; p.poly([[tcx, y], [tcx - 10 * u, y - 6 * u], [tcx - 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.poly([[tcx, y], [tcx + 10 * u, y - 6 * u], [tcx + 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.ell(tcx, y, 3 * u, 3 * u, O.bow, 1 * u); }
  if (O.style === "vest" || O.style === "waiter" || O.style === "frock") for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin - 0.02 * HH], [tcx + s * 0.3 * Ta, chin - 0.03 * HH], [tcx + s * 0.2 * Ta, chin + 0.1 * HH]], "#fbf8f0", 1.2 * u);
  if (O.style === "uniform" || O.style === "police") p.poly([[tcx - 0.32 * Ta, chin - 0.04 * HH], [tcx + 0.32 * Ta, chin - 0.04 * HH], [tcx + 0.28 * Ta, chin + 0.08 * HH], [tcx - 0.28 * Ta, chin + 0.08 * HH]], O.style === "uniform" ? "#d8b050" : "#2a3a6a", 1.4 * u);
  if (O.epau) for (const s of [-1, 1]) { const ex = tcx + s * 0.84 * Ta, ey = chin + 0.1 * HH;
    for (let i = -3; i <= 3; i++) p.stroke([[ex + i * 2.4 * u, ey + 3 * u], [ex + i * 2.6 * u, ey + 13 * u]], 1.6 * u, "#e0b24a");
    p.ell(ex, ey, 12 * u, 5.5 * u, "#e8c050", 1.4 * u, 0, 360, s * -10); }
  if (O.garters) for (const s of [-1, 1]) { const [, [mx, my]] = bbArm(G, s, s > 0 ? R : L, opts); p.ell(mx, my, 6 * u, 3 * u, "#c8282b", 0.8 * u); }
  // front arms go back on top of the clothes; a salute is drawn here
  for (const [side, pose] of [[-1, L], [1, R]]) if (BB_FRONT.includes(pose) || pose === "salute") {
    const pts = bbArm(G, side, pose, opts); p.stroke(curve(pts[0], pts[1], pts[2]), 5.2 * u, armCol); p.dot(pts[2][0], pts[2][1], 5.5 * u);
  }
  // ---- head: blush, hair, hats ----
  p.rot = G.headRot;
  const fx = G.fx;
  if (opts.blush) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, opts.blush) * 0.75; for (const s of [-1, 1]) p.ell(fx + s * 0.56 * H.a, hc + 0.3 * H.b, 0.2 * H.a, 0.12 * H.b, "#f0607a", 0); g.restore(); }
  if (opts.green) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, opts.green) * 0.55; p.ell(fx, hc + 0.45 * H.b, 0.8 * H.a, 0.45 * H.b, "#7ac04a", 0); g.restore(); }
  if (O.specs) { const ex = 13 * u; for (const s of [-1, 1]) p.ell(fx + s * ex, hc, 11.5 * u, 11 * u, null, 1.8 * u); p.stroke([[fx - 2 * u, hc - 1 * u], [fx + 2 * u, hc - 1 * u]], 1.6 * u, INK); }
  if (O.goggles) { p.band([[fx - 0.9 * H.a, hc - 0.32 * H.b], [fx + 0.9 * H.a, hc - 0.32 * H.b]], "#4a3a2a", 5 * u, 1 * u); for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc - 0.32 * H.b, 10 * u, 8 * u, "#9ac8d8", 1.6 * u); }
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
  if (O.wig) for (const s of [-1, 1]) for (const k of [0, 1]) p.ell(cx + s * H.a * 1.0, hc + (0.02 + k * 0.12) * HH, 0.11 * W, 0.065 * HH, O.wig, 1.4 * u);
  if (O.helm && opts.hat !== false) hat(p, cx + 2 * u * G.facing, G.crown - (opts.tip || 0) * 0.3 * HH, hc, H, HH, W, u, O.helm, light, O);
  p.rot = null;
  // ---- things in the hands ----
  for (const [h, def] of [[opts.hold, 1], [opts.hold2, -1]]) if (h) {
    const side = h.side ?? def, pose = side > 0 ? R : L, [hx, hy] = bbArm(G, side, pose, opts)[2];
    p.rot = G.bodyRot; bbItem(p, h.item, hx, hy, u, h, side, G); p.dot(hx, hy, 5.5 * u); p.rot = null;
  }
};
const bbItem = (p, item, x, y, u, h, side, G) => {
  if (item === "cane") { p.stroke([[x, y - 8 * u], [x + side * 6 * u, y + 130 * u]], 3.4 * u, "#2a1c14"); p.ell(x, y - 10 * u, 5 * u, 5 * u, "#e8c050", 1 * u); }
  else if (item === "letter" || item === "decree") { const w = item === "decree" ? 26 : 18; p.poly([[x - w * u, y - 44 * u], [x + w * u, y - 46 * u], [x + (w + 2) * u, y + 8 * u], [x - (w - 2) * u, y + 10 * u]], "#f6f0dc", 1.6 * u);
    for (let i = 0; i < 5; i++) p.stroke([[x - (w - 6) * u, y - 34 * u + i * 8 * u], [x + (w - 6) * u, y - 35 * u + i * 8 * u]], 1 * u, "#6a5a4a"); if (item === "decree") p.ell(x + 12 * u, y, 6 * u, 6 * u, "#c8282b", 1 * u); }
  else if (item === "note") { p.poly(rrect(x - 22 * u, y - 14 * u, x + 22 * u, y + 6 * u, 2 * u), "#e8e0c0", 1.4 * u); p.poly(rrect(x - 18 * u, y - 10 * u, x + 18 * u, y + 2 * u, 1 * u), null, 0.8 * u); p.ell(x, y - 4 * u, 5 * u, 5 * u, "#3a6a8a", 0.8 * u); }
  else if (item === "paper") { p.poly([[x - 24 * u, y - 36 * u], [x + 24 * u, y - 38 * u], [x + 26 * u, y + 10 * u], [x - 22 * u, y + 12 * u]], "#f2ecd8", 1.6 * u); p.stroke([[x - 18 * u, y - 28 * u], [x + 18 * u, y - 29 * u]], 3.4 * u, "#2a2014"); for (let i = 0; i < 4; i++) p.stroke([[x - 18 * u, y - 16 * u + i * 6 * u], [x + 18 * u, y - 17 * u + i * 6 * u]], 0.9 * u, "#8a8070"); }
  else if (item === "club") p.stroke([[x, y + 6 * u], [x + side * 8 * u, y - 40 * u]], 5 * u, "#5a3a24");
  else if (item === "plate") { p.ell(x, y - 4 * u, 22 * u, 6 * u, "#f8f6f0", 1.4 * u); p.ell(x - 4 * u, y - 9 * u, 10 * u, 5 * u, "#c8a070", 1 * u); }
  else if (item === "egg") { p.ell(x, y - 6 * u, 16 * u, 8 * u, "#f4f2ec", 1.4 * u); p.ell(x, y - 10 * u, 10 * u, 4 * u, "#f8e8a0", 0.8 * u); }
  else if (item === "brandy") { p.poly([[x - 8 * u, y - 2 * u], [x - 8 * u, y - 34 * u], [x - 3 * u, y - 42 * u], [x - 3 * u, y - 54 * u], [x + 3 * u, y - 54 * u], [x + 3 * u, y - 42 * u], [x + 8 * u, y - 34 * u], [x + 8 * u, y - 2 * u]], "#8a4a1e", 1.4 * u); p.poly(rrect(x - 6 * u, y - 26 * u, x + 6 * u, y - 12 * u, 1 * u), "#f2e6c4", 0.8 * u); }
  else if (item === "poison") { p.poly(rrect(x - 7 * u, y - 30 * u, x + 7 * u, y - 2 * u, 2 * u), "#3a6a8a", 1.4 * u); p.poly(rrect(x - 3 * u, y - 38 * u, x + 3 * u, y - 30 * u, 1 * u), "#6a4a32", 1 * u); p.ell(x, y - 16 * u, 4 * u, 4 * u, "#f4f2ec", 0.6 * u); }
  else if (item === "apple") { p.ell(x, y - 8 * u, 9 * u, 8 * u, "#d8323a", 1.4 * u); p.stroke([[x, y - 16 * u], [x + 2 * u, y - 22 * u]], 1.4 * u, "#5a3a24"); }
  else if (item === "megaphone") { p.poly([[x, y - 4 * u], [x + side * 50 * u, y - 18 * u], [x + side * 50 * u, y + 14 * u], [x, y + 4 * u]], "#e8d8b0", 1.6 * u); }
  else if (item === "pan") { p.stroke([[x, y + 10 * u], [x + side * 12 * u, y - 86 * u]], 4 * u, "#6a4426"); p.ell(x + side * 16 * u, y - 104 * u, 24 * u, 18 * u, "#d8a040", 1.8 * u); p.ell(x + side * 16 * u, y - 106 * u, 18 * u, 12 * u, "#e8c060", 1 * u);
    for (let i = 0; i < 5; i++) p.ell(x + side * (8 + i * 4) * u, y - (104 + (i % 2) * 5) * u, 1.4 * u, 1.4 * u, "#6a4426", 0); if (h.goo) p.ell(x + side * 16 * u, y - 96 * u, 18 * u, 8 * u, "#5a2a0e", 0); }
  else if (item === "quill") { p.stroke([[x, y], [x + side * 8 * u, y - 40 * u]], 1.6 * u, INK); p.poly([[x + side * 4 * u, y - 18 * u], [x + side * 2 * u, y - 52 * u], [x + side * 16 * u, y - 48 * u]], "#f8f6f0", 1.2 * u); }
  else if (item === "moneybag") { p.poly([[x - 16 * u, y], [x + 16 * u, y], [x + 22 * u, y + 34 * u], [x - 22 * u, y + 34 * u]], "#c8a870", 1.6 * u); p.ell(x, y, 8 * u, 4 * u, "#8a6a3a", 1 * u);
    p.g.save(); p.g.fillStyle = "#6a4426"; p.g.font = `900 ${Math.round(18 * u)}px "DejaVu Sans", Arial, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("$", x, y + 20 * u); p.g.restore(); }
  else if (item === "strike") { p.stroke([[x, y + 20 * u], [x, y - 70 * u]], 4 * u, "#6a4426"); p.poly(rrect(x - 44 * u, y - 112 * u, x + 44 * u, y - 66 * u, 3 * u), "#f4eedc", 1.8 * u);
    p.g.save(); p.g.fillStyle = "#b8282b"; p.g.font = `900 ${Math.round(13 * u)}px "DejaVu Sans", Arial, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("ON STRIKE!", x, y - 89 * u); p.g.restore(); }
  else if (item === "salt" || item === "pepper") { const col = item === "salt" ? "#f4f2ec" : "#3a3a40"; p.poly(rrect(x - 7 * u, y - 26 * u, x + 7 * u, y + 2 * u, 3 * u), col, 1.4 * u); p.ell(x, y - 26 * u, 7 * u, 5 * u, "#c8ccd0", 1.2 * u);
    for (const d of [-3, 0, 3]) p.ell(x + d * u, y - 28 * u, 0.9 * u, 0.9 * u, INK, 0); }
  else if (item === "binoculars") { for (const s of [-1, 1]) p.poly(rrect(x + s * 3 * u - 6 * u, y - 30 * u, x + s * 3 * u + 6 * u, y - 6 * u, 3 * u), "#2a2a30", 1.4 * u); }
  else if (item === "sandwich") { p.poly(rrect(x - 18 * u, y - 16 * u, x + 18 * u, y - 4 * u, 4 * u), "#e8c888", 1.4 * u); p.stroke([[x - 18 * u, y - 17 * u], [x + 18 * u, y - 17 * u]], 3 * u, "#6aa83a"); p.poly(rrect(x - 18 * u, y - 28 * u, x + 18 * u, y - 18 * u, 4 * u), "#e8c888", 1.4 * u); }
  else if (item === "bucket") { p.stroke([[x - 16 * u, y + 4 * u], [x, y - 10 * u], [x + 16 * u, y + 4 * u]], 1.6 * u, INK); p.poly([[x - 18 * u, y + 6 * u], [x + 18 * u, y + 6 * u], [x + 14 * u, y + 40 * u], [x - 14 * u, y + 40 * u]], "#9aa0a8", 1.6 * u); p.ell(x, y + 6 * u, 18 * u, 4 * u, "#5a2a0e", 1.2 * u); }
  else if (item === "brush") { p.stroke([[x, y + 10 * u], [x + side * 6 * u, y - 34 * u]], 4 * u, "#c8a070"); p.poly([[x + side * 2 * u, y - 32 * u], [x + side * 14 * u, y - 34 * u], [x + side * 16 * u, y - 56 * u], [x + side * 2 * u, y - 54 * u]], "#6a3a1e", 1.4 * u); }
  else if (item === "clipboard") { p.poly(rrect(x - 20 * u, y - 52 * u, x + 20 * u, y + 4 * u, 3 * u), "#a87a4a", 1.6 * u); p.poly(rrect(x - 15 * u, y - 44 * u, x + 15 * u, y, 1 * u), "#f6f0dc", 1 * u); p.poly(rrect(x - 7 * u, y - 56 * u, x + 7 * u, y - 46 * u, 2 * u), "#9aa0a8", 1 * u);
    for (let i = 0; i < 4; i++) p.stroke([[x - 10 * u, y - 36 * u + i * 8 * u], [x + 10 * u, y - 36 * u + i * 8 * u]], 1 * u, "#8a8070"); }
  else if (item === "gavel") { p.stroke([[x, y + 6 * u], [x + side * 10 * u, y - 40 * u]], 4 * u, "#6a4426"); p.g.save(); p.g.translate(x + side * 11 * u, y - 44 * u); p.g.rotate(side * 0.2); p.poly(rrect(-16 * u, -8 * u, 16 * u, 8 * u, 3 * u), "#5a3820", 1.6 * u); p.g.restore(); }
  else if (item === "axe") { p.stroke([[x, y + 30 * u], [x + side * 4 * u, y - 120 * u]], 4.6 * u, "#8a6a48"); p.poly([[x + side * 2 * u, y - 112 * u], [x + side * 38 * u, y - 130 * u], [x + side * 42 * u, y - 92 * u], [x + side * 4 * u, y - 96 * u]], "#9aa0a8", 1.6 * u); p.stroke([[x + side * 38 * u, y - 128 * u], [x + side * 42 * u, y - 94 * u]], 2 * u, "#e8eef4"); }
  else if (item === "dropper") { p.poly(rrect(x - 3 * u, y - 44 * u, x + 3 * u, y - 4 * u, 2 * u), "#e8f4f8", 1.2 * u); p.ell(x, y - 48 * u, 5 * u, 7 * u, "#c8282b", 1.2 * u); p.ell(x, y - 18 * u, 2.4 * u, 6 * u, "#f8f8f0", 0); }
  else if (item === "bottle") { p.poly([[x - 9 * u, y - 4 * u], [x - 9 * u, y - 30 * u], [x - 4 * u, y - 40 * u], [x - 4 * u, y - 48 * u], [x + 4 * u, y - 48 * u], [x + 4 * u, y - 40 * u], [x + 9 * u, y - 30 * u], [x + 9 * u, y - 4 * u]], "#f8f8f0", 1.4 * u); p.band([[x - 9 * u, y - 22 * u], [x + 9 * u, y - 22 * u]], "#2a6aa8", 5 * u, 0.8 * u); }
  else if (item === "coin") { p.ell(x, y - 10 * u, 9 * u, 9 * u, "#c8ccd0", 1.4 * u); p.ell(x, y - 10 * u, 6 * u, 6 * u, null, 0.8 * u); }
  else if (item === "meat") { p.poly([[x - 16 * u, y - 10 * u], [x - 4 * u, y - 22 * u], [x + 14 * u, y - 18 * u], [x + 18 * u, y - 4 * u], [x + 6 * u, y + 6 * u], [x - 12 * u, y + 4 * u]], "#c23a4a", 1.4 * u); p.stroke([[x - 8 * u, y - 10 * u], [x + 8 * u, y - 6 * u]], 2.4 * u, "#f4dcd0"); }
  else if (item === "paddle") { p.stroke([[x, y + 8 * u], [x + side * 26 * u, y + 120 * u]], 4 * u, "#8a6a48"); p.ell(x + side * 28 * u, y + 128 * u, 7 * u, 14 * u, "#8a6a48", 1.2 * u, 0, 360, side * -12); }
  else if (item === "book") { p.poly(rrect(x - 26 * u, y - 30 * u, x + 26 * u, y + 8 * u, 2 * u), "#f2ecd8", 1.4 * u); p.stroke([[x, y - 30 * u], [x, y + 8 * u]], 1.4 * u, INK); for (let i = 0; i < 4; i++) { p.stroke([[x - 20 * u, y - 22 * u + i * 7 * u], [x - 5 * u, y - 22 * u + i * 7 * u]], 0.9 * u, "#8a8070"); p.stroke([[x + 5 * u, y - 22 * u + i * 7 * u], [x + 20 * u, y - 22 * u + i * 7 * u]], 0.9 * u, "#8a8070"); } }
  else if (item === "flowers") { p.stroke([[x, y + 6 * u], [x + side * 4 * u, y - 20 * u]], 3 * u, "#3a6a3a"); for (let i = 0; i < 5; i++) p.ell(x + side * 4 * u + Math.cos(i * 1.3) * 9 * u, y - 24 * u + Math.sin(i * 1.3) * 7 * u, 5 * u, 5 * u, ["#f4f2ec", "#e8c050", "#c8282b"][i % 3], 0.8 * u); }
  else if (item === "newspaper") { p.poly([[x - 46 * u, y - 60 * u], [x + 46 * u, y - 62 * u], [x + 48 * u, y + 8 * u], [x - 44 * u, y + 10 * u]], "#f0ece0", 1.6 * u);
    p.stroke([[x - 38 * u, y - 50 * u], [x + 38 * u, y - 51 * u]], 5 * u, "#2a2420"); p.poly(rrect(x - 38 * u, y - 40 * u, x - 4 * u, y - 8 * u, 1 * u), "#c8bca4", 1 * u);
    p.ell(x - 21 * u, y - 22 * u, 9 * u, 7 * u, "#f2e6cc", 0.8 * u); for (let i = 0; i < 5; i++) p.stroke([[x + 2 * u, y - 38 * u + i * 7 * u], [x + 38 * u, y - 39 * u + i * 7 * u]], 1 * u, "#8a8070"); }
  else if (item === "riceball") { p.poly([[x, y - 26 * u], [x + 18 * u, y + 4 * u], [x - 18 * u, y + 4 * u]], "#fbfaf4", 1.4 * u); p.poly(rrect(x - 10 * u, y - 8 * u, x + 10 * u, y + 4 * u, 1 * u), "#1e2a22", 1 * u); }
  else if (item === "leash") { p.stroke([[x, y], [x + side * 10 * u, y + 40 * u], [x + side * 4 * u, y + 80 * u], [x + side * 16 * u, y + 110 * u]], 2.6 * u, "#8a3a2a"); p.ell(x + side * 16 * u, y + 118 * u, 9 * u, 8 * u, null, 2.4 * u); }
};

/** hats: "beaver" (Norton's tall hat with a feather and rosette), "topHat", "bowler", "cap" (peaked), "police", "visor", "slouch", "bonnet" */
const hat = (p, cx, crown, hc, H, HH, W, u, kind, light, O) => {
  if (kind === "beaver" || kind === "topHat") { const yb = crown + 0.22 * HH, ht = kind === "beaver" ? 0.86 * HH : 0.74 * HH, wb = 0.3 * W, wt = 0.34 * W, col = O.hatCol || "#2a2630";
    const body = [[cx - wb, yb], [cx - wt, yb - ht], [cx + wt, yb - ht], [cx + wb, yb]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4); p.band([[cx - wb - 1 * u, yb - 0.12 * HH], [cx + wb + 1 * u, yb - 0.12 * HH]], "#141218", 0.1 * HH, 1.2 * u); p.poly(body, null, 1.8 * u);
    p.ell(cx, yb + 1 * u, 0.48 * W, 0.05 * HH, mix(col, INK, 0.3), 1.8 * u);
    if (O.feather) { const fx0 = cx + wb * 0.6, fy0 = yb - 0.2 * HH; p.poly([[fx0, fy0], [fx0 + 0.5 * W, fy0 - 0.9 * HH], [fx0 + 0.62 * W, fy0 - 0.8 * HH], [fx0 + 0.16 * W, fy0 + 0.02 * HH]], O.feather, 1.4 * u);
      p.ell(fx0 + 0.52 * W, fy0 - 0.8 * HH, 0.06 * W, 0.05 * HH, "#2a4a8a", 0.8 * u); p.ell(fx0 + 0.52 * W, fy0 - 0.8 * HH, 0.025 * W, 0.02 * HH, "#e8c050", 0); }
    if (O.rosette) { const rx = cx + wb * 0.55, ry = yb - 0.12 * HH; p.ell(rx, ry, 0.1 * W, 0.1 * W, "#c8282b", 1 * u); p.ell(rx, ry, 0.06 * W, 0.06 * W, "#f4f2ec", 0.6 * u); p.ell(rx, ry, 0.03 * W, 0.03 * W, "#2a4a8a", 0); }
    return; }
  if (kind === "straw") { const by = crown + 0.18 * HH, col = O.hatCol || "#e0c070";
    p.ell(cx, by + 2 * u, 0.9 * W, 0.09 * HH, col, 1.8 * u); const body = [[cx - 0.4 * W, by], [cx - 0.36 * W, by - 0.3 * HH], [cx + 0.36 * W, by - 0.3 * HH], [cx + 0.4 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.4 * W, 0.4); p.poly(body, null, 1.8 * u); p.band([[cx - 0.4 * W, by - 0.07 * HH], [cx + 0.4 * W, by - 0.07 * HH]], "#8a3a2a", 0.06 * HH, 1 * u); return; }
  if (kind === "fedora" || kind === "boater") { const by = crown + 0.18 * HH, col = O.hatCol || "#5a4a3a", boat = kind === "boater";
    p.ell(cx, by + 2 * u, (boat ? 0.78 : 0.72) * W, (boat ? 0.06 : 0.09) * HH, col, 1.8 * u);
    const body = boat ? [[cx - 0.38 * W, by], [cx - 0.38 * W, by - 0.26 * HH], [cx + 0.38 * W, by - 0.26 * HH], [cx + 0.38 * W, by]]
      : [[cx - 0.4 * W, by], [cx - 0.34 * W, by - 0.34 * HH], [cx - 0.06 * W, by - 0.28 * HH], [cx + 0.06 * W, by - 0.28 * HH], [cx + 0.34 * W, by - 0.34 * HH], [cx + 0.4 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.4 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.band([[cx - 0.4 * W, by - 0.07 * HH], [cx + 0.4 * W, by - 0.07 * HH]], boat ? "#c8282b" : "#1e1c22", 0.06 * HH, 1 * u); return; }
  if (kind === "ballcap") { const by = crown + 0.22 * HH, col = O.hatCol || "#2a4a8a";
    const dome = [...ellPts(cx, by, 0.5 * W, 0.42 * HH, 180, 360, 0, 22)]; p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.poly(dome, null, 1.8 * u);
    p.poly([[cx - 0.46 * W, by], [cx + 0.46 * W, by], [cx + 0.34 * W, by + 0.08 * HH], [cx - 0.34 * W, by + 0.08 * HH]], mix(col, INK, 0.25), 1.4 * u); p.ell(cx, by - 0.42 * HH, 3 * u, 2 * u, col, 1 * u); return; }
  if (kind === "tricorn") { const by = crown + 0.2 * HH, col = O.hatCol || "#1e1c22";
    const pts = [[cx - 0.66 * W, by - 0.02 * HH], [cx - 0.5 * W, by - 0.32 * HH], [cx - 0.16 * W, by - 0.24 * HH], [cx, by - 0.36 * HH], [cx + 0.16 * W, by - 0.24 * HH], [cx + 0.5 * W, by - 0.32 * HH], [cx + 0.66 * W, by - 0.02 * HH], [cx + 0.3 * W, by + 0.07 * HH], [cx - 0.3 * W, by + 0.07 * HH]];
    p.shadedFill(pts, col, mul(col, SH_FELT), light, 0.6 * W, 0.4); p.poly(pts, null, 1.8 * u);
    if (O.trim) p.stroke([[cx - 0.64 * W, by - 0.04 * HH], [cx - 0.5 * W, by - 0.3 * HH], [cx - 0.16 * W, by - 0.22 * HH], [cx, by - 0.34 * HH], [cx + 0.16 * W, by - 0.22 * HH], [cx + 0.5 * W, by - 0.3 * HH], [cx + 0.64 * W, by - 0.04 * HH]], 2.4 * u, O.trim);
    if (O.cockade) p.ell(cx + 0.36 * W, by - 0.16 * HH, 0.06 * W, 0.06 * W, O.cockade, 1 * u); return; }
  if (kind === "sailorcap") { const by = crown + 0.2 * HH, col = O.hatCol || "#f4f2ec";
    p.poly([[cx - 0.42 * W, by], [cx - 0.42 * W, by - 0.13 * HH], [cx + 0.42 * W, by - 0.13 * HH], [cx + 0.42 * W, by]], "#141418", 1.6 * u);
    p.g.save(); p.g.fillStyle = "#e8c050"; p.g.font = `900 ${Math.round(9 * u)}px "DejaVu Sans", Arial, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("H.M.S.", cx, by - 0.065 * HH); p.g.restore();
    p.ell(cx, by - 0.15 * HH, 0.5 * W, 0.075 * HH, col, 1.8 * u); return; }
  if (kind === "bowler") { const by = crown + 0.16 * HH, col = "#1e1c22";
    p.ell(cx, by + 1 * u, 0.7 * W, 0.07 * HH, col, 1.8 * u);
    const dome = [...ellPts(cx, by, 0.5 * W, 0.42 * HH, 180, 360, 0, 24)];
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.inkRing(dome, 1.8 * u, thickAngle(light));
    p.band([[cx - 0.49 * W, by - 0.05 * HH], [cx + 0.49 * W, by - 0.05 * HH]], "#3a3644", 0.06 * HH, 1 * u); return; }
  if (kind === "cap" || kind === "police") { const by = crown + 0.2 * HH, col = kind === "police" ? "#1e2a4a" : (O.hatCol || "#2a2a30");
    const body = [[cx - 0.46 * W, by], [cx - 0.42 * W, by - 0.3 * HH], [cx + 0.42 * W, by - 0.3 * HH], [cx + 0.46 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.46 * W, 0.4); p.poly(body, null, 1.8 * u); p.ell(cx, by - 0.3 * HH, 0.42 * W, 0.05 * HH, mix(col, "#ffffff", 0.1), 1.4 * u);
    p.poly([[cx - 0.42 * W, by - 0.02 * HH], [cx + 0.42 * W, by - 0.02 * HH], [cx + 0.32 * W, by + 0.09 * HH], [cx - 0.32 * W, by + 0.09 * HH]], "#121218", 1.4 * u);
    if (kind === "police") p.poly(Array.from({ length: 10 }, (_, j) => { const b = j * Math.PI / 5 - Math.PI / 2, rr = j % 2 ? 3.4 * u : 8 * u; return [cx + Math.cos(b) * rr, by - 0.15 * HH + Math.sin(b) * rr]; }), "#e8c050", 1 * u);
    return; }
  if (kind === "visor") { const by = crown + 0.24 * HH; p.band([[cx - 0.5 * W, by], [cx + 0.5 * W, by]], "#2a6a3a", 0.05 * HH, 1.2 * u);
    p.poly([[cx - 0.46 * W, by], [cx + 0.46 * W, by], [cx + 0.36 * W, by + 0.14 * HH], [cx - 0.36 * W, by + 0.14 * HH]], "rgba(60,160,90,0.75)", 1.4 * u); return; }
  if (kind === "slouch") { const by = crown + 0.16 * HH, col = O.hatCol || "#6a5a3a";
    p.ell(cx, by + 3 * u, 0.86 * W, 0.1 * HH, col, 1.8 * u, 0, 360, -4); const body = [...ellPts(cx, by, 0.44 * W, 0.36 * HH, 180, 360, 0, 18)]; p.shadedFill(body, col, mul(col, SH_FELT), light, 0.44 * W, 0.4); p.poly(body, null, 1.8 * u); return; }
  if (kind === "bonnet") { const col = O.hatCol || "#f0e4c8";
    const pts = [...ellPts(cx, hc - 0.04 * HH, H.a * 1.22, H.b * 1.2, 180, 360, 0, 20), [cx + H.a * 1.22, hc + 0.2 * H.b], [cx + H.a * 0.98, hc + 0.2 * H.b], ...ellPts(cx, hc, H.a * 0.98, H.b * 0.98, 360, 180, 0, 18), [cx - H.a * 0.98, hc + 0.2 * H.b], [cx - H.a * 1.22, hc + 0.2 * H.b]];
    p.poly(pts, col, 1.8 * u); for (const s of [-1, 1]) p.stroke([[cx + s * H.a * 1.0, hc + 0.2 * H.b], [cx + s * H.a * 0.5, hc + 1.05 * H.b]], 4 * u, O.ribbon);
    p.ell(cx + H.a * 0.4, hc + 1.05 * H.b, 7 * u, 5 * u, O.ribbon, 1 * u); }
};

// ---------------- bronze ----------------
/** recolour everything already drawn on this card as a bronze statue (keeps its shading and outline) */
export const bronze = (p, base = "#6f6440", lite = "#c0a272") => { const g = p.g, c = g.canvas;
  const keep = document.createElement("canvas"); keep.width = c.width; keep.height = c.height; keep.getContext("2d").drawImage(c, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "color"; g.fillStyle = base; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "multiply"; g.fillStyle = lite; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in"; g.drawImage(keep, 0, 0); g.restore(); };

// ---------------- Hachi ----------------
const DOG = { coat: "#f0e2c4", shade: "#d6bf98", white: "#fbf7ee", nose: "#1e1c22", ear: "#e6a898", eye: "#2a1e16", tongue: "#e8707a" };
const inkLine = (p, pts, w, col) => { p.stroke(pts, w + 9, INK); p.stroke(pts, w, col); };
const curlTail = (p, cx, cy, r, wag = 0, k = 1) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * 0.55 + i / 24 * Math.PI * 1.7 + wag * 0.25, rr = r * (1 - i / 24 * 0.55); pts.push([cx + Math.cos(a) * rr * k, cy - Math.sin(a) * rr]); }
  inkLine(p, pts, 34, DOG.coat); p.stroke(pts.slice(6), 14, DOG.white); };
/** a dog face centred at (hx, hy), r = head radius; side = 0 front, 1 profile facing right */
const dogEyes = (p, x, y, expr, look, blink, s = 1) => {
  if (blink || expr === "happy") { p.stroke([[x - 16 * s, y + 4 * s], [x, y - 8 * s], [x + 16 * s, y + 4 * s]], 6 * s, INK); return; }
  const big = expr === "hope" || expr === "alert" ? 1.25 : 1; p.ell(x, y, 13 * s * big, 15 * s * big, DOG.eye, 3 * s); p.ell(x + look * 4 * s - 4 * s, y - 6 * s, 5 * s, 5 * s, "#ffffff", 0); };
/** Hachi. o: pose "sit" | "trot" | "leap", expr "calm" | "hope" | "happy" | "sad" | "alert", look -1..1, phase (gait), wag, bob, blink,
 *  puppy (big head, short legs), old (left ear droops), tongue */
export const dog = (p, o = {}) => {
  const { pose = "sit", expr = "calm", look = 0, phase = 0, wag = 0, bob = 0, blink = false, puppy = false, old = false } = o, g = p.g;
  const sad = expr === "sad", open = expr === "happy" || expr === "hope" || o.tongue;
  if (pose === "sit") {
    const hy = (puppy ? 520 : 470) + bob, hx = 300, hk = puppy ? 1.2 : 1;
    curlTail(p, 430, 640 + bob * 0.4, 62, wag);
    for (const s of [-1, 1]) p.ell(300 + s * 98, 900, 96, 78, DOG.coat, 6);
    p.ell(300, 770 + bob * 0.5, 128, puppy ? 160 : 190, DOG.coat, 6); p.ell(300, 735 + bob * 0.5, 78, 130, DOG.white, 0);
    for (const x of [252, 348]) { p.poly(rrect(x - 25, 805, x + 25, 965, 18), DOG.coat, 5); p.poly(rrect(x - 20, 880, x + 20, 960, 14), DOG.white, 0); p.ell(x, 960, 33, 16, DOG.white, 5); }
    p.ell(hx, hy + 92 * hk, 150 * hk, 80 * hk, DOG.coat, 6);   // neck ruff
    // ears
    for (const s of [-1, 1]) { const droop = (old && s < 0) || sad ? 1 : 0, bx = hx + s * 108 * hk, by = hy - 40 * hk;
      const tip = droop ? [hx + s * (old && s < 0 ? 170 : 150) * hk, hy - (old && s < 0 ? 40 : 120) * hk] : [hx + s * 92 * hk, hy - 175 * hk];
      p.poly([[bx + s * 10 * hk, by + 20 * hk], tip, [hx + s * 24 * hk, hy - 100 * hk]], DOG.coat, 6);
      p.poly([[bx - s * 6 * hk, by + 4 * hk], [tip[0] - s * (droop ? 22 : 10) * hk, tip[1] + (droop ? 6 : 34) * hk], [hx + s * 42 * hk, hy - 90 * hk]], DOG.ear, 0); }
    p.ell(hx, hy, 136 * hk, 116 * hk, DOG.coat, 6);
    for (const s of [-1, 1]) p.ell(hx + s * 70 * hk, hy + 50 * hk, 56 * hk, 40 * hk, DOG.white, 0);
    p.ell(hx, hy + 50 * hk, 62 * hk, 50 * hk, DOG.white, 0);
    for (const s of [-1, 1]) { dogEyes(p, hx + s * 50 * hk, hy - 8 * hk, expr, look, blink, hk); if (sad) p.stroke([[hx + s * 30 * hk, hy - 30 * hk], [hx + s * 66 * hk, hy - 22 * hk]], 6, INK); }
    const ny = hy + 30 * hk; p.poly(rrect(hx - 20 * hk, ny - 12 * hk, hx + 20 * hk, ny + 10 * hk, 9 * hk), DOG.nose, 3); p.ell(hx - 6 * hk, ny - 5 * hk, 5 * hk, 3 * hk, "#6a6870", 0);
    p.stroke([[hx, ny + 10 * hk], [hx, ny + 24 * hk]], 4, INK);
    if (open) { p.poly([[hx - 30 * hk, ny + 26 * hk], [hx + 30 * hk, ny + 26 * hk], [hx + 18 * hk, ny + 52 * hk], [hx - 18 * hk, ny + 52 * hk]], "#7a2a32", 4); p.ell(hx, ny + 54 * hk, 16 * hk, 22 * hk, DOG.tongue, 3); }
    else for (const s of [-1, 1]) p.stroke(sad ? [[hx, ny + 24 * hk], [hx + s * 14 * hk, ny + 32 * hk], [hx + s * 26 * hk, ny + 36 * hk]] : [[hx, ny + 24 * hk], [hx + s * 14 * hk, ny + 32 * hk], [hx + s * 28 * hk, ny + 26 * hk]], 4, INK);
    return; }
  // side poses face +x (right); flip the card for the other way
  const leap = pose === "leap", ph = phase * Math.PI * 2;
  const leg = (sx, sy, len, a, lift, col, near) => { const kx = sx + Math.sin(a) * len * 0.5, ky = sy + len * 0.5 - lift * 0.4, fx = sx + Math.sin(a) * len, fy = sy + len - lift;
    inkLine(p, [[sx, sy], [kx, ky], [fx, fy]], near ? 40 : 36, col); p.ell(fx + 10, fy - 2, 24, 13, near ? DOG.white : DOG.shade, 4); };
  if (!leap) {
    const by = 680 + bob + Math.abs(Math.sin(ph)) * -6, sw = 0.32;
    leg(405, by + 30, 215, Math.sin(ph + Math.PI) * sw, Math.max(0, Math.sin(ph + Math.PI)) * 36, DOG.shade, false);
    leg(175, by + 30, 215, Math.sin(ph) * sw, Math.max(0, Math.sin(ph)) * 36, DOG.shade, false);
    curlTail(p, 120, by - 90, 58, wag, -1);
    p.ell(290, by, 190, 104, DOG.coat, 6); p.ell(300, by + 56, 150, 42, DOG.white, 0);
    leg(390, by + 30, 215, Math.sin(ph) * sw, Math.max(0, Math.sin(ph)) * 36, DOG.coat, true);
    leg(190, by + 30, 215, Math.sin(ph + Math.PI) * sw, Math.max(0, Math.sin(ph + Math.PI)) * 36, DOG.coat, true);
    sideHead(p, 440, by - 170, expr, look, blink, open, old, sad); return; }
  // leap: hind legs planted, body reared up toward the right, front paws reaching
  const pw = (x, y, near) => p.ell(x + 8, y, 24, 13, near ? DOG.white : DOG.shade, 4), sv = Math.sin(ph) * 10;
  inkLine(p, [[230, 730], [262, 850], [222, 958]], 40, DOG.shade); pw(222, 958, false);
  curlTail(p, 170, 650, 54, wag, -1);
  inkLine(p, [[410, 520], [480, 548 + sv], [540, 520 + sv]], 38, DOG.shade); pw(540, 520 + sv, false);
  p.ell(310, 600, 178, 98, DOG.coat, 6, 0, 360, -52); p.ell(334, 630, 130, 40, DOG.white, 0, 0, 360, -52);
  inkLine(p, [[256, 716], [296, 842], [252, 958]], 44, DOG.coat); pw(252, 958, true);
  inkLine(p, [[420, 545], [492, 580 - sv], [556, 556 - sv]], 42, DOG.coat); pw(556, 556 - sv, true);
  sideHead(p, 400, 330, expr, look, blink, open, old, sad, -0.12);
};
const sideHead = (p, hx, hy, expr, look, blink, open, old, sad, tilt = 0) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(tilt); g.translate(-hx, -hy);
  p.ell(hx - 50, hy + 90, 100, 110, DOG.coat, 6);   // neck
  p.poly([[hx - 60, hy - 30], [hx - 50, hy - 170], [hx + 0, hy - 60]], DOG.shade, 6);   // far ear
  p.ell(hx, hy, 105, 92, DOG.coat, 6);
  p.ell(hx + 78, hy + 32, 70, 46, DOG.white, 6); p.ell(hx + 20, hy + 44, 60, 40, DOG.white, 0);
  p.poly(rrect(hx + 126, hy + 6, hx + 156, hy + 34, 12), DOG.nose, 3);
  if (open) { p.poly([[hx + 60, hy + 62], [hx + 140, hy + 56], [hx + 100, hy + 92]], "#7a2a32", 4); p.ell(hx + 96, hy + 96, 14, 24, DOG.tongue, 3); }
  else p.stroke([[hx + 140, hy + 50], [hx + 100, hy + 62], [hx + 64, hy + 56]], 4, INK);
  const droop = old || sad; p.poly(droop ? [[hx - 70, hy - 50], [hx - 120, hy + 10], [hx - 10, hy - 80]] : [[hx - 70, hy - 50], [hx - 40, hy - 190], [hx + 20, hy - 76]], DOG.coat, 6);
  if (!droop) p.poly([[hx - 52, hy - 60], [hx - 38, hy - 160], [hx + 4, hy - 80]], DOG.ear, 0);
  dogEyes(p, hx + 52, hy - 18, expr, look * 0.3 + 0.6, blink, 1); if (sad) p.stroke([[hx + 36, hy - 44], [hx + 72, hy - 36]], 6, INK);
  g.restore(); };

// ---------------- fx ----------------
const pop = (t, a = 6) => { const k = Math.min(1, t * a); return k < 1 ? 0.4 + 0.8 * k : 1.2 - 0.2 * Math.min(1, (t - 1 / a) * 4); };
const bigText = (p, text, size, col, x = 300, y = 500, rot = -0.06, s = 1) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); };
/** a big stamped label (t 0..1) */
export const fxTitle = (p, t = 1, text = "1941", col = "#ffd23a", size = 130) => bigText(p, text, size, col, 300, 500, -0.06, pop(t));
/** a calendar page that flips from one month to another, with a year above (t 0..1) */
export const fxCalendar = (p, t, a = "MAY", b = "NOV", yr = "1941") => { const g = p.g, s = pop(t, 8), m = t < 0.45 ? a : b, fl = t > 0.35 && t < 0.55 ? Math.abs(Math.sin((t - 0.35) / 0.2 * Math.PI)) : 0;
  g.save(); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  p.poly(rrect(130, 300, 470, 760, 18), "#f6f0dc", 8); p.poly(rrect(130, 300, 470, 410, 18), "#c8282b", 8); for (const x of [210, 390]) p.ell(x, 300, 14, 26, "#8a8a90", 4);
  bigText(p, yr, 64, "#ffffff", 300, 358, 0, 1); g.save(); g.translate(300, 590); g.scale(1, 1 - fl * 0.9); bigText(p, m, 120, "#1e2a4a", 0, 0, 0, 1); g.restore();
  g.restore(); };
/** a gold name tag on a ribbon (t 0..1) */
export const fxTag = (p, t, name = "OSCAR") => { const g = p.g, s = pop(t, 7); g.save(); g.translate(300, 520); g.scale(s, s); g.rotate(-0.05); g.translate(-300, -520);
  p.poly([[230, 300], [370, 300], [330, 430], [270, 430]], "#c8282b", 6); p.ell(300, 540, 190, 120, "#e8c050", 10); p.ell(300, 540, 160, 94, null, 4);
  bigText(p, name, name.length > 5 ? 64 : 84, "#1e2a4a", 300, 545, 0, 1); g.restore(); };
/** a ribbon banner with text (t 0..1) */
export const fxBanner = (p, t, text = "UNSINKABLE SAM") => { const g = p.g, s = pop(t, 7); g.save(); g.translate(300, 500); g.scale(s, s); g.rotate(-0.05); g.translate(-300, -500);
  for (const sd of [-1, 1]) p.poly([[300 + sd * 250, 450], [300 + sd * 300, 470], [300 + sd * 280, 500], [300 + sd * 300, 530], [300 + sd * 250, 550]], "#a01e22", 6);
  p.poly(rrect(60, 430, 540, 570, 8), "#c8282b", 8); bigText(p, text, text.length > 10 ? 50 : 70, "#ffe48a", 300, 502, 0, 1); g.restore(); };
/** little hearts drifting up (t loops) */
export const fxHearts = (p, t) => { for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1, x = 200 + i * 70 + Math.sin(k * 6 + i) * 20, y = 800 - k * 600, r = 26 * Math.sin(k * Math.PI);
  if (r < 2) continue; p.poly([[x, y + r], [x - r * 1.2, y - r * 0.2], [x - r * 0.6, y - r], [x, y - r * 0.5], [x + r * 0.6, y - r], [x + r * 1.2, y - r * 0.2]], "#ff6a8a", 4); } };
/** a sun twinkle */
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
/** a newspaper page that pops up: masthead, headline and a sketch of a dog (t 0..1) */
export const fxNews = (p, t) => { const g = p.g, s = pop(t, 7); g.save(); g.translate(300, 520); g.scale(s, s); g.rotate(-0.05); g.translate(-300, -520);
  p.poly([[70, 200], [530, 190], [540, 850], [60, 860]], "#f2eee2", 8);
  bigText(p, "MORNING NEWS", 50, "#2a2420", 300, 250, 0, 1); p.stroke([[90, 290], [510, 286]], 5, INK);
  bigText(p, "LOYAL DOG", 74, "#c8282b", 300, 350, 0, 1); bigText(p, "STILL WAITS", 60, "#2a2420", 300, 430, 0, 1);
  p.poly(rrect(100, 480, 330, 760, 6), "#d8d0bc", 5); const gg = g; gg.save(); gg.translate(110, 480); gg.scale(0.36, 0.28); dog(p, { pose: "sit", expr: "hope", old: true }); gg.restore();
  for (let i = 0; i < 9; i++) p.stroke([[352, 494 + i * 30], [500, 492 + i * 30]], 4, "#9a9080"); for (let i = 0; i < 2; i++) p.stroke([[100, 786 + i * 26], [500, 784 + i * 26]], 4, "#9a9080");
  g.restore(); };
/** paper confetti fluttering down (t loops) */
export const fxConfetti = (p, t) => { const cols = ["#e8282b", "#f4d04a", "#4a90d8", "#ffffff", "#f07aa0", "#5ac06a"];
  for (let i = 0; i < 22; i++) { const k = (t + i / 22) % 1, x = 30 + (i * 173) % 540 + Math.sin(k * 9 + i) * 26, y = -30 + k * 1060, a = k * 12 + i;
    const g = p.g; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.abs(Math.cos(a * 1.3)) + 0.15); p.poly(rrect(-10, -6, 10, 6, 1), cols[i % 6], 2); g.restore(); } };
/** golden ginkgo leaves drifting down (t loops) */
export const fxGinkgo = (p, t) => { for (let i = 0; i < 9; i++) { const k = (t + i / 9) % 1, x = 40 + (i * 211) % 520 + Math.sin(k * 6 + i * 2) * 50, y = -40 + k * 1080, a = Math.sin(k * 8 + i) * 0.9;
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a); p.poly([[0, 14], [-24, -10], [-14, -20], [0, -14], [14, -20], [24, -10]], i % 3 ? "#f2c02a" : "#e8a420", 3); p.stroke([[0, 14], [0, 30]], 3, "#8a6a1a"); g.restore(); } };
/** a soft warm glow with sparkles, for the statue coming to life (t 0..1) */
export const fxGlow = (p, t) => { const g = p.g, k = Math.sin(Math.min(1, t) * Math.PI);
  g.save(); const gr = g.createRadialGradient(300, 520, 10, 300, 520, 420); gr.addColorStop(0, `rgba(255,236,180,${0.85 * k})`); gr.addColorStop(1, "rgba(255,236,180,0)"); g.fillStyle = gr; g.fillRect(0, 0, 600, 1000); g.restore();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 3, d = 120 + 200 * t, r = 26 * k; if (r < 2) continue; const x = 300 + Math.cos(a) * d, y = 520 + Math.sin(a) * d * 1.2;
    p.poly([[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]], "#fff4c0", 3); } };
/** clapping marks: little spark lines that pop around a point (t loops) */
export const fxClap = (p, t) => { const k = (t * 3) % 1, r = 30 + 40 * k; const g = p.g; g.save(); g.globalAlpha = 1 - k;
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; p.stroke([[300 + Math.cos(a) * r, 500 + Math.sin(a) * r], [300 + Math.cos(a) * (r + 30), 500 + Math.sin(a) * (r + 30)]], 8, "#ffd23a"); } g.restore(); };
