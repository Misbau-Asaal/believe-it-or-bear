// ================= 12 The Kentucky Meat Shower: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces, long dresses) through bbPerson: Mrs Crouch (a farm wife in an apron and bonnet), two
// neighbor farmers, two arguing scientists and the Louisville doctor (spectacles). Plus the vultures (a flying front card that can
// flap and throw up) and fx (her hand holding a chunk, thought bubbles with a lamb and a deer, "ALGAE!" / "LUNG!", the medical paper,
// startle marks, "BLEH!", steam, queasy swirls).
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.angry = { eye: ["dot", "dot"], brow: [5, 5], mouth: "o" };
FACE.sick = { eye: ["lid", "lid"], brow: [-4, 4], mouth: "frown" };
FACE.chew = { eye: ["lid", "lid"], brow: [-1, -1], mouth: "smirk" };
export const BB = {
  crouch: { tunic: "#6a7a9a", dress: "#5a6a8a", skin: "#f3cca8", style: "lady", shawl: "#e8d8c0", apron: "#f4f0e4", helm: "bonnet", hatCol: "#f0e4c8", ribbon: "#8a4a3a", hairTop: "#7a4a2a" },
  nb1: { tunic: "#b8402a", skin: "#e8b890", style: "miner", braces: "#3a2a1e", helm: "slouch", hatCol: "#6a5a3a", beard: "#8a5a2a" },
  nb2: { tunic: "#d8cfa8", skin: "#d8a07a", style: "vest", vest: "#5a6a3a", helm: "straw", hatCol: "#e0c070", hairTop: "#2a1c14", moustache: "#2a1c14" },
  sci1: { tunic: "#3a3238", skin: "#f0c8a4", style: "frock", vest: "#7a2a2a", cravat: "#f4f2ec", hairTop: "#8a8a8a", beard: "#9a9a9a" },
  sci2: { tunic: "#2a3a4a", skin: "#e8b890", style: "frock", vest: "#c8b888", cravat: "#1e1c22", hairTop: "#3a2a1e", moustache: "#3a2a1e", specs: true },
  doctor: { tunic: "#2e2a26", skin: "#f0c8a4", style: "frock", vest: "#4a5a6a", cravat: "#1e1c22", hairTop: "#6a5040", moustache: "#6a5040", specs: true },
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
    } else if (O.style === "lady") {  // a fitted bodice with a lace collar under a shawl, and an apron bib
      p.ell(tcx, top + 4 * u, 0.4 * Ta, 0.06 * HH, "#f8f4ea", 1 * u);
      if (O.apron) p.poly([[tcx - 0.4 * Ta, chin + 0.4 * HH], [tcx + 0.4 * Ta, chin + 0.4 * HH], [tcx + 0.46 * Ta, torsoBot + 0.3 * HH], [tcx - 0.46 * Ta, torsoBot + 0.3 * HH]], O.apron, 1.4 * u);
      p.poly([[tcx - 0.9 * Ta, top + 0.02 * HH], [tcx + 0.9 * Ta, top + 0.02 * HH], [tcx + 0.2 * Ta, chin + 0.55 * HH], [tcx, chin + 0.62 * HH], [tcx - 0.2 * Ta, chin + 0.55 * HH]], O.shawl, 1.4 * u);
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
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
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
  else if (item === "meat") { p.poly([[x - 16 * u, y - 10 * u], [x - 4 * u, y - 22 * u], [x + 14 * u, y - 18 * u], [x + 18 * u, y - 4 * u], [x + 6 * u, y + 6 * u], [x - 12 * u, y + 4 * u]], "#c23a4a", 1.4 * u); p.stroke([[x - 8 * u, y - 10 * u], [x + 8 * u, y - 6 * u]], 2.4 * u, "#f4dcd0"); }
  else if (item === "paddle") { p.stroke([[x, y + 8 * u], [x + side * 26 * u, y + 120 * u]], 4 * u, "#8a6a48"); p.ell(x + side * 28 * u, y + 128 * u, 7 * u, 14 * u, "#8a6a48", 1.2 * u, 0, 360, side * -12); }
  else if (item === "book") { p.poly(rrect(x - 26 * u, y - 30 * u, x + 26 * u, y + 8 * u, 2 * u), "#f2ecd8", 1.4 * u); p.stroke([[x, y - 30 * u], [x, y + 8 * u]], 1.4 * u, INK); for (let i = 0; i < 4; i++) { p.stroke([[x - 20 * u, y - 22 * u + i * 7 * u], [x - 5 * u, y - 22 * u + i * 7 * u]], 0.9 * u, "#8a8070"); p.stroke([[x + 5 * u, y - 22 * u + i * 7 * u], [x + 20 * u, y - 22 * u + i * 7 * u]], 0.9 * u, "#8a8070"); } }
  else if (item === "flowers") { p.stroke([[x, y + 6 * u], [x + side * 4 * u, y - 20 * u]], 3 * u, "#3a6a3a"); for (let i = 0; i < 5; i++) p.ell(x + side * 4 * u + Math.cos(i * 1.3) * 9 * u, y - 24 * u + Math.sin(i * 1.3) * 7 * u, 5 * u, 5 * u, ["#f4f2ec", "#e8c050", "#c8282b"][i % 3], 0.8 * u); }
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


// ---------------- the vulture ----------------
const VUL = "#2a2228", VUL_L = "#4a3e44", VUL_TIP = "#5c5054", VHEAD = "#c8505a", VHEAD_D = "#9a3a44", VBEAK = "#ecdcb8";
/** a turkey vulture seen from the front, flying. o: flap (radians), puke (0..1 stream), shock (wide eyes), look (-1..1) */
export const vulture = (p, o = {}) => {
  const { flap = 0, puke = 0, shock = false, look = 0 } = o, g = p.g, up = Math.sin(flap);
  // wings: shoulder at (300 +/- 60, 470), tips swing between up (-0.5 rad) and down (+0.35 rad)
  for (const s of [-1, 1]) {
    const a = -0.1 - 0.42 * up, sx = 300 + s * 58, sy = 470;
    const ex = sx + s * 250 * Math.cos(a), ey = sy + 250 * Math.sin(a) - 10;
    const wing = [[sx, sy - 18], [sx + s * 120 * Math.cos(a), sy - 34 + 120 * Math.sin(a)], [ex, ey - 6], [ex + s * 6, ey + 30], [sx + s * 150 * Math.cos(a), sy + 46 + 150 * Math.sin(a)], [sx, sy + 46]];
    p.poly(wing, VUL, 7);
    for (let i = 0; i < 5; i++) { const t = 0.55 + i * 0.1, fx0 = sx + s * 250 * t * Math.cos(a), fy0 = sy + 250 * t * Math.sin(a) + 26;
      p.poly([[fx0 - s * 14, fy0 - 10], [fx0 + s * 12, fy0 - 12], [fx0 + s * 6, fy0 + 40 + i * 4], [fx0 - s * 6, fy0 + 36 + i * 4]], VUL_TIP, 4); }
    p.stroke([[sx + s * 30, sy + 8], [sx + s * 200 * Math.cos(a), sy + 200 * Math.sin(a) + 10]], 4, VUL_L);
  }
  // tail and body
  p.poly([[262, 600], [338, 600], [356, 690], [244, 690]], VUL, 6);
  p.ell(300, 520, 82, 110, VUL, 7); p.ell(300, 540, 44, 66, VUL_L, 0);
  for (const s of [-1, 1]) p.poly([[300 + s * 22, 620], [300 + s * 30, 650], [300 + s * 12, 652]], "#d8c8b8", 4);  // tucked feet
  // ruff, neck, head
  p.ell(300, 432, 60, 30, "#6a5a5a", 6);
  const hx = 300 + look * 14, hy = 386;
  p.ell(hx, hy, 44, 50, VHEAD, 6); p.stroke([[hx - 26, hy + 18], [hx - 12, hy + 24]], 3, VHEAD_D); p.stroke([[hx + 12, hy + 24], [hx + 26, hy + 18]], 3, VHEAD_D);
  for (const s of [-1, 1]) { if (shock) { p.ell(hx + s * 18, hy - 12, 11, 12, "#ffffff", 3); p.ell(hx + s * 18 + look * 3, hy - 12, 4, 4, INK, 0); } else p.ell(hx + s * 17 + look * 3, hy - 12, 5, 6, INK, 0); }
  // hooked beak (open while throwing up)
  const open = puke > 0 && puke < 1 ? 10 : 0;
  p.poly([[hx - 12, hy + 4], [hx + 12, hy + 4], [hx + 8, hy + 30 + open], [hx, hy + 40 + open], [hx - 8, hy + 30 + open]], VBEAK, 4); p.ell(hx, hy + 38 + open, 5, 5, "#4a3a30", 0);
  if (open) p.ell(hx, hy + 22, 7, 8, "#5a1a20", 0);
  // the stream of last meal
  if (puke > 0 && puke < 1) { const n = 9; for (let i = 0; i < n; i++) { const t = ((i / n + puke * 3) % 1), y = hy + 48 + t * 520, x = hx + Math.sin(t * 6 + i) * 18 * t;
    g.save(); g.globalAlpha = 1 - t * 0.5; p.poly([[x - 26, y - 16], [x + 4, y - 28], [x + 28, y - 8], [x + 16, y + 20], [x - 20, y + 16]], i % 3 ? "#c23a4a" : "#9a6a4a", 4); g.restore(); } }
};

// ---------------- fx ----------------
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
/** a red splat where a lump lands (k 0..1) */
export const fxSplat = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, d = 60 + 160 * k; p.ell(300 + Math.cos(a) * d, 900 + Math.sin(a) * d * 0.3, 26 * (1 - k * 0.5), 18 * (1 - k * 0.5), "#c23a4a", 4); } g.restore(); };
/** steam over the soap kettle (t loops) */
export const fxSteam = (p, t) => { const g = p.g; for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1; g.save(); g.globalAlpha = Math.sin(k * Math.PI) * 0.7; p.ell(300 + Math.sin(k * 6 + i) * 40, 900 - k * 700, 50 + k * 70, 40 + k * 50, "#f4f2ee", 0); g.restore(); } };
/** her hand, palm up, holding a lump of meat (t 0..1 pop) */
export const fxHand = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? 0.6 + 0.5 * k : 1.1 - 0.1 * Math.min(1, (t - 0.2) * 5);
  g.save(); g.translate(300, 600); g.scale(s, s); g.translate(-300, -600);
  p.poly([[150, 980], [170, 700], [240, 640], [430, 640], [470, 690], [460, 760], [400, 800], [380, 980]], "#e8d8c8", 8);               // sleeve cuff and wrist
  p.poly([[130, 640], [150, 560], [470, 560], [500, 640], [470, 700], [150, 700]], "#f3cca8", 8);                                        // palm
  for (let i = 0; i < 4; i++) p.ell(170 + i * 88, 548, 36, 26, "#f3cca8", 6);                                                            // finger tips
  p.ell(520, 610, 34, 52, "#f3cca8", 6, 0, 360, 30);                                                                                     // thumb
  p.poly([[180, 560], [230, 440], [330, 400], [430, 430], [460, 520], [400, 580], [240, 590]], "#c23a4a", 8);                            // the lump
  p.stroke([[250, 470], [330, 450], [400, 480]], 12, "#f4dcd0"); p.stroke([[270, 530], [360, 520]], 8, "#a82a3a"); g.restore(); };
/** a thought bubble with a lamb or a deer (t 0..1 pop) */
export const fxThink = (p, kind = "lamb", t = 1) => { const g = p.g, k = Math.min(1, t * 6), s = 0.5 + 0.5 * k;
  g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500);
  for (const [x, y, r] of [[160, 900, 22], [200, 830, 34]]) p.ell(x, y, r, r, "#ffffff", 6);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.ell(300 + Math.cos(a) * 200, 470 + Math.sin(a) * 210, 90, 90, "#ffffff", 7); } p.ell(300, 470, 210, 220, "#ffffff", 0);
  if (kind === "lamb") { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; p.ell(310 + Math.cos(a) * 70, 470 + Math.sin(a) * 50, 42, 42, "#f6f2e8", 4); } p.ell(310, 470, 80, 56, "#f6f2e8", 0);
    for (const x of [270, 300, 340, 370]) p.stroke([[x, 520], [x, 600]], 10, "#3a3034"); p.ell(210, 440, 40, 34, "#3a3034", 5); p.ell(198, 432, 6, 6, "#ffffff", 0); p.ell(236, 420, 16, 10, "#3a3034", 4); }
  else { p.ell(320, 480, 100, 54, "#a8744a", 5); p.ell(300, 500, 60, 24, "#e8d0b0", 0); for (const x of [250, 280, 360, 390]) p.stroke([[x, 520], [x, 620]], 9, "#7a5434");
    p.poly([[200, 460], [210, 360], [250, 360], [250, 440]], "#a8744a", 5); p.ell(220, 350, 40, 32, "#a8744a", 5); p.ell(206, 344, 6, 6, INK, 0); p.ell(188, 360, 8, 6, INK, 0);
    for (const s of [-1, 1]) p.stroke([[226 + s * 14, 324], [230 + s * 34, 260], [250 + s * 60, 240]], 7, "#6a4a32"), p.stroke([[230 + s * 30, 270], [210 + s * 40, 236]], 6, "#6a4a32"); }
  g.fillStyle = INK; g.font = `900 70px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 450, 330); g.restore(); };
/** a spiky speech bubble with one shouted word (t 0..1 pop) */
export const fxClaim = (p, word = "ALGAE!", col = "#3a8a4a", t = 1) => { const g = p.g, k = Math.min(1, t * 6), s = k < 1 ? 0.4 + 0.75 * k : 1.15 - 0.15 * Math.min(1, (t - 0.17) * 5);
  g.save(); g.translate(300, 500); g.scale(s, s); g.rotate(-0.06); g.translate(-300, -500);
  const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 170 : 230; pts.push([300 + Math.cos(a) * r * 1.25, 480 + Math.sin(a) * r * 0.75]); }
  p.poly(pts, "#fff8e0", 8); p.poly([[250, 600], [190, 760], [320, 620]], "#fff8e0", 8); p.ell(300, 480, 250, 120, "#fff8e0", 0);
  g.font = `900 ${word.length > 5 ? 96 : 120}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(word, 300, 486); g.fillStyle = col; g.fillText(word, 300, 486); g.restore(); };
/** the doctor's article: LOUISVILLE MEDICAL NEWS with a vulture sketch (t 0..1 drop-in) */
export const fxPaper = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 4), r = (1 - k) * 0.5;
  g.save(); g.translate(300, 520); g.rotate(r * 4); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-300, -520);
  p.poly([[60, 130], [540, 120], [550, 910], [50, 920]], "#f2ecd8", 8); g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 40px "DejaVu Serif", Georgia, serif`; g.fillText("LOUISVILLE", 300, 190); g.fillText("MEDICAL NEWS", 300, 238); p.stroke([[90, 270], [510, 266]], 5, "#2a2014");
  g.font = `bold 34px "DejaVu Serif", Georgia, serif`; g.fillText("The Kentucky", 300, 320); g.fillText("“Meat Shower”", 300, 362);
  g.save(); g.translate(300, 560); g.scale(0.34, 0.34); g.translate(-300, -500); vulture(p, { flap: 1.2 }); g.restore();
  for (let i = 0; i < 4; i++) { p.stroke([[90, 740 + i * 36], [510, 738 + i * 36]], 4, "#a8a090"); } g.restore(); };
/** startle marks: "!" bursts popping around (t 0..1) */
export const fxStartle = (p, t) => { const g = p.g; for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, t * 3 - i * 0.4)); if (k <= 0) continue; const x = 160 + i * 140, y = 420 - (i % 2) * 120;
  g.save(); g.translate(x, y); g.rotate((i - 1) * 0.25); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.font = `900 150px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("!", 0, 0); g.fillStyle = "#ffd23a"; g.fillText("!", 0, 0); g.restore(); } };
/** a comic "BLEH!" (t 0..1 pop) */
export const fxBleh = (p, t = 1, word = "BLEH!") => { const g = p.g, k = Math.min(1, t * 6), s = k < 1 ? 0.4 + 0.8 * k : 1.2 - 0.2 * Math.min(1, (t - 0.17) * 4);
  g.save(); g.translate(300, 500); g.rotate(-0.12); g.scale(s, s); g.font = `900 150px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(word, 0, 0); g.fillStyle = "#9ad04a"; g.fillText(word, 0, 0); g.restore(); };
/** queasy green swirls (t loops) */
export const fxSwirl = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x = 200 + i * 100, y = 600 - k * 400, pts = [];
  for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 3 + t * 8, r = 6 + j * 2.2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  p.g.save(); p.g.globalAlpha = Math.sin(k * Math.PI); p.stroke(pts, 8, "#7ac04a"); p.g.restore(); } };
