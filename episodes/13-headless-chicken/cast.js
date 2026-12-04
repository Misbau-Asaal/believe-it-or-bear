// ================= 13 Mike the Headless Chicken: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront through bbPerson: farmer Lloyd Olsen (overalls, a straw hat), a 1940s sideshow barker, 1940s visitors (fedoras,
// hats), and festival-goers today (T-shirts, ball caps). Mike is his own card (a silver-laced Wyandotte rooster, side view, with or
// without his head; walking, pecking, trying to crow). Fx: the CHOP, the anatomy diagram, a thought bubble with a roast chicken, the
// eyedropper drops, quarters, the magazine page, a flipping calendar, a crow attempt, confetti.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.angry = { eye: ["dot", "dot"], brow: [5, 5], mouth: "o" };
FACE.hungry = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "smirk" };
export const BB = {
  lloyd: { tunic: "#d8d0b8", skin: "#e8b890", style: "overalls", bib: "#3a5a8a", helm: "straw", hatCol: "#e0c070", hairTop: "#5a4030" },
  barker: { tunic: "#f4f0e4", skin: "#f0c8a4", style: "vest", vest: "#c8282b", bow: "#1e1c22", garters: true, helm: "boater", hatCol: "#f0dc90", moustache: "#2a1c14", hairTop: "#2a1c14" },
  v1: { tunic: "#4a4a5a", skin: "#f0c8a4", style: "frock", vest: "#8a8a9a", cravat: "#8a2a2a", helm: "fedora", hatCol: "#5a4a3a" },
  v2: { tunic: "#c8505a", dress: "#b8404a", skin: "#f3cca8", style: "lady", shawl: "#f4eee0", helm: "bonnet", hatCol: "#f4e8d0", ribbon: "#2a4a8a", hairTop: "#8a5a32" },
  v3: { tunic: "#6a7a5a", skin: "#c89068", style: "vest", vest: "#4a5a3a", bow: "#3a2a1e", helm: "fedora", hatCol: "#3a3a40" },
  v4: { tunic: "#3a6a9a", dress: "#2e5a8a", skin: "#e8b48c", style: "lady", shawl: "#e8d8c0", helm: "bonnet", hatCol: "#e8d0b0", ribbon: "#c8282b", hairTop: "#2a1c14" },
  t1: { tunic: "#e8402a", skin: "#f0c8a4", style: "tee", helm: "ballcap", hatCol: "#2a4a8a", hairTop: "#6a4a2a" },
  t2: { tunic: "#f2c030", skin: "#c89068", style: "tee", hairTop: "#1c1612" },
  t3: { tunic: "#3aa85a", skin: "#e8b890", style: "tee", helm: "ballcap", hatCol: "#e8402a", beard: "#6a4a2a" },
  t4: { tunic: "#2a8ac8", dress: "#2a6a9a", skin: "#f3cca8", style: "tee", hairTop: "#c89040" },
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
    } else if (O.style === "overalls") {  // a work shirt under denim overalls: a bib with a pocket and two straps
      p.poly([[tcx - 0.5 * Ta, chin + 0.34 * HH], [tcx + 0.5 * Ta, chin + 0.34 * HH], [tcx + 0.62 * Ta, torsoBot + 0.3 * HH], [tcx - 0.62 * Ta, torsoBot + 0.3 * HH]], O.bib, 1.4 * u);
      p.poly(rrect(tcx - 0.22 * Ta, chin + 0.42 * HH, tcx + 0.22 * Ta, chin + 0.58 * HH, 2 * u), null, 1 * u);
      for (const s of [-1, 1]) { p.band([[tcx + s * 0.42 * Ta, chin + 0.36 * HH], [tcx + s * 0.66 * Ta, top - 2 * u]], O.bib, 0.06 * HH, 1 * u); p.ell(tcx + s * 0.42 * Ta, chin + 0.38 * HH, 2.6 * u, 2.6 * u, "#c8a24a", 0.8 * u); }
    } else if (O.style === "tee") {  // a T-shirt: a ribbed neckline and a little print
      p.ell(tcx, top + 2 * u, 0.34 * Ta, 0.05 * HH, mix(O.tunic, "#ffffff", 0.3), 1 * u);
      p.ell(tcx, chin + 0.38 * HH, 0.26 * Ta, 0.12 * HH, mix(O.tunic, "#ffffff", 0.55), 0);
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
  else if (item === "axe") { p.stroke([[x, y + 30 * u], [x + side * 4 * u, y - 120 * u]], 4.6 * u, "#8a6a48"); p.poly([[x + side * 2 * u, y - 112 * u], [x + side * 38 * u, y - 130 * u], [x + side * 42 * u, y - 92 * u], [x + side * 4 * u, y - 96 * u]], "#9aa0a8", 1.6 * u); p.stroke([[x + side * 38 * u, y - 128 * u], [x + side * 42 * u, y - 94 * u]], 2 * u, "#e8eef4"); }
  else if (item === "dropper") { p.poly(rrect(x - 3 * u, y - 44 * u, x + 3 * u, y - 4 * u, 2 * u), "#e8f4f8", 1.2 * u); p.ell(x, y - 48 * u, 5 * u, 7 * u, "#c8282b", 1.2 * u); p.ell(x, y - 18 * u, 2.4 * u, 6 * u, "#f8f8f0", 0); }
  else if (item === "bottle") { p.poly([[x - 9 * u, y - 4 * u], [x - 9 * u, y - 30 * u], [x - 4 * u, y - 40 * u], [x - 4 * u, y - 48 * u], [x + 4 * u, y - 48 * u], [x + 4 * u, y - 40 * u], [x + 9 * u, y - 30 * u], [x + 9 * u, y - 4 * u]], "#f8f8f0", 1.4 * u); p.band([[x - 9 * u, y - 22 * u], [x + 9 * u, y - 22 * u]], "#2a6aa8", 5 * u, 0.8 * u); }
  else if (item === "coin") { p.ell(x, y - 10 * u, 9 * u, 9 * u, "#c8ccd0", 1.4 * u); p.ell(x, y - 10 * u, 6 * u, 6 * u, null, 0.8 * u); }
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
  if (kind === "fedora" || kind === "boater") { const by = crown + 0.18 * HH, col = O.hatCol || "#5a4a3a", boat = kind === "boater";
    p.ell(cx, by + 2 * u, (boat ? 0.78 : 0.72) * W, (boat ? 0.06 : 0.09) * HH, col, 1.8 * u);
    const body = boat ? [[cx - 0.38 * W, by], [cx - 0.38 * W, by - 0.26 * HH], [cx + 0.38 * W, by - 0.26 * HH], [cx + 0.38 * W, by]]
      : [[cx - 0.4 * W, by], [cx - 0.34 * W, by - 0.34 * HH], [cx - 0.06 * W, by - 0.28 * HH], [cx + 0.06 * W, by - 0.28 * HH], [cx + 0.34 * W, by - 0.34 * HH], [cx + 0.4 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.4 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.band([[cx - 0.4 * W, by - 0.07 * HH], [cx + 0.4 * W, by - 0.07 * HH]], boat ? "#c8282b" : "#1e1c22", 0.06 * HH, 1 * u); return; }
  if (kind === "ballcap") { const by = crown + 0.22 * HH, col = O.hatCol || "#2a4a8a";
    const dome = [...ellPts(cx, by, 0.5 * W, 0.42 * HH, 180, 360, 0, 22)]; p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.poly(dome, null, 1.8 * u);
    p.poly([[cx - 0.46 * W, by], [cx + 0.46 * W, by], [cx + 0.34 * W, by + 0.08 * HH], [cx - 0.34 * W, by + 0.08 * HH]], mix(col, INK, 0.25), 1.4 * u); p.ell(cx, by - 0.42 * HH, 3 * u, 2 * u, col, 1 * u); return; }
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

// ---------------- Mike ----------------
const CW = "#f4f2ec", CL = "#2a2830", COMB = "#d8323a", LEG = "#e8b030";
/** Mike, a silver-laced Wyandotte rooster in side view, facing +x (dir -1 flips). o: headless, walk (0..1 step phase, -1 = standing),
 *  peck (0..1 tips forward), crow (0..1 chest out, neck up), sit (tucks the legs, for being held), shock (head version only) */
export const chicken = (p, o = {}) => {
  const { headless = true, walk = -1, peck = 0, crow = 0, sit = false, dir = 1, shock = false } = o, g = p.g;
  g.save(); if (dir < 0) { g.translate(600, 0); g.scale(-1, 1); }
  // legs
  if (!sit) { const ph = walk < 0 ? 0 : walk * Math.PI * 2;
    for (const [i, x0] of [[0, 280], [1, 330]]) { const sw = walk < 0 ? 0 : Math.sin(ph + i * Math.PI) * 30, lift = walk < 0 ? 0 : Math.max(0, Math.cos(ph + i * Math.PI)) * 26;
      const kx = x0 + sw * 0.4, ky = 860, fx = x0 + sw, fy = 965 - lift;
      p.stroke([[x0, 790], [kx, ky], [fx, fy]], 9, LEG); p.stroke([[fx - 26, fy + 6], [fx + 30, fy + 4]], 7, LEG); p.stroke([[fx, fy], [fx + 22, fy - 10]], 6, LEG); } }
  // the body tips forward to peck: rotate about the hip
  g.save(); g.translate(300, 780); g.rotate(peck * 0.55 - crow * 0.18); g.translate(-300, -780);
  const by = sit ? 870 : 700;
  // tail plume (black sickles with white edges)
  for (let i = 0; i < 5; i++) { const a = -2.2 + i * 0.22; p.poly([[200, by - 30], [200 + Math.cos(a) * 190, by - 30 + Math.sin(a) * 200], [200 + Math.cos(a + 0.14) * 170, by - 10 + Math.sin(a + 0.14) * 170]], i % 2 ? CL : "#4a4854", 5); }
  // body with laced feathers
  p.ell(300, by, 150 + crow * 10, 112 + crow * 6, CW, 8);
  p.clip(ellPts(300, by, 148, 110, 0, 360, 0, 40), () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 190 + c * 44 + (r % 2) * 22, y = by - 70 + r * 40; p.ell(x, y, 22, 18, null, 3.4, 20, 160); } });
  // wing
  p.ell(290, by + 10, 90, 56, "#e8e4da", 6, 0, 360, -8); for (let i = 0; i < 4; i++) p.stroke([[230 + i * 30, by + 40], [250 + i * 30, by + 62]], 4, CL);
  // neck
  const nx = 400 + crow * 10, ny = by - 120 - crow * 40;
  p.poly([[360, by - 60], [nx - 28, ny + 10], [nx + 30, ny], [440, by - 30]], CW, 7);
  for (let i = 0; i < 4; i++) p.stroke([[372 + i * 10, by - 62 - i * 14], [404 + i * 8, by - 50 - i * 16]], 3, CL);
  if (headless) { // a neat rounded stub with a little tuft, nothing graphic
    p.ell(nx + 2, ny + 2, 30, 14, "#f0c8b0", 6, 0, 360, -10); p.ell(nx + 2, ny, 18, 7, "#e8a898", 0, 0, 360, -10);
    for (const s of [-1, 0, 1]) p.stroke([[nx + s * 10, ny - 6], [nx + s * 16, ny - 26]], 4, CW);
  } else {
    const hx = nx + 18, hy = ny - 38; p.ell(hx, hy, 42, 38, CW, 7);
    for (let i = 0; i < 4; i++) p.ell(hx - 24 + i * 16, hy - 40 - (i % 2) * 6, 14, 18, COMB, 5);
    p.poly([[hx + 34, hy - 6], [hx + 70, hy + 4], [hx + 34, hy + 14]], "#f0c040", 5); p.ell(hx + 26, hy + 34, 12, 18, COMB, 5);
    if (shock) { p.ell(hx + 12, hy - 8, 12, 12, "#ffffff", 4); p.ell(hx + 14, hy - 8, 4, 4, INK, 0); } else p.ell(hx + 12, hy - 8, 6, 7, INK, 0);
  }
  g.restore(); g.restore();
};

// ---------------- fx ----------------
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
/** a comic word burst ("CHOP!") (t 0..1 pop) */
export const fxChop = (p, t = 1, word = "CHOP!", col = "#ffd23a") => { const g = p.g, k = Math.min(1, t * 6), s = k < 1 ? 0.4 + 0.8 * k : 1.2 - 0.2 * Math.min(1, (t - 0.17) * 4);
  g.save(); g.translate(300, 500); g.rotate(-0.1); g.scale(s, s);
  const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 150 : 230; pts.push([Math.cos(a) * r * 1.3, Math.sin(a) * r]); } p.poly(pts, "#ffffff", 8);
  g.font = `900 ${word.length > 5 ? 110 : 140}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 20; g.strokeStyle = INK; g.strokeText(word, 0, 6); g.fillStyle = col; g.fillText(word, 0, 6); g.restore(); };
/** a puff of feathers (k 0..1) */
export const fxFeathers = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * 0.8); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, d = 40 + 260 * k, x = 300 + Math.cos(a) * d, y = 600 + Math.sin(a) * d * 0.7 + k * k * 160;
  g.save(); g.translate(x, y); g.rotate(a + k * 4); p.ell(0, 0, 34, 12, i % 3 ? "#f4f2ec" : "#4a4854", 4); p.stroke([[-30, 0], [30, 0]], 2, INK); g.restore(); } g.restore(); };
/** a thought bubble with a roast chicken (t 0..1 pop) */
export const fxRoast = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 6), s = 0.5 + 0.5 * k;
  g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500);
  for (const [x, y, r] of [[160, 900, 22], [200, 830, 34]]) p.ell(x, y, r, r, "#ffffff", 6);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.ell(300 + Math.cos(a) * 200, 470 + Math.sin(a) * 210, 90, 90, "#ffffff", 7); } p.ell(300, 470, 210, 220, "#ffffff", 0);
  p.ell(300, 560, 170, 30, "#e8e4da", 6); p.ell(300, 500, 120, 80, "#c8803a", 6); p.ell(270, 470, 50, 28, "#e0a050", 0);
  for (const s2 of [-1, 1]) { p.ell(300 + s2 * 120, 470, 40, 26, "#c8803a", 5); p.ell(300 + s2 * 158, 462, 14, 14, "#f4f2ec", 4); }
  for (let i = 0; i < 3; i++) p.stroke([[250 + i * 50, 380], [240 + i * 50, 340], [256 + i * 50, 300]], 6, "rgba(160,160,160,0.8)");
  g.restore(); };
/** the anatomy board: the axe line misses the jugular, most of the brain stem stays (stages by t 0..1: line, MISSED!, jugular, brain stem) */
export const fxDiagram = (p, t = 1) => { const g = p.g; p.poly(rrect(30, 140, 570, 900, 14), "#2e3a30", 9); p.poly(rrect(46, 156, 554, 884, 8), null, 4);
  g.fillStyle = "#f2ecd8"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold 36px "DejaVu Serif", Georgia, serif`; g.fillText("WHERE THE AXE FELL", 300, 210);
  // a chalk rooster's neck and the base of the skull in outline
  g.strokeStyle = "rgba(242,236,216,0.9)"; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 860); g.bezierCurveTo(200, 640, 240, 520, 260, 400); g.moveTo(400, 860); g.bezierCurveTo(400, 640, 380, 520, 360, 400); g.stroke();
  g.beginPath(); g.ellipse(310, 340, 90, 70, 0, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
  const st = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  // the jugular (blue) and the brain stem (orange)
  const j = st(0.3, 0.45); g.strokeStyle = `rgba(90,160,255,${0.4 + 0.6 * j})`; g.lineWidth = 10 + 6 * j; g.beginPath(); g.moveTo(350, 860); g.bezierCurveTo(350, 700, 340, 520, 330, 420); g.stroke();
  const b = st(0.75, 0.9); g.fillStyle = `rgba(255,170,60,${0.4 + 0.6 * b})`; g.beginPath(); g.ellipse(300, 400, 26 + 10 * b, 70 + 10 * b, 0, 0, 7); g.fill();
  // the axe line: a dashed red cut high up
  const a = st(0.0, 0.15); if (a > 0) { g.save(); g.setLineDash([24, 14]); g.strokeStyle = "#ff6a5a"; g.lineWidth = 9; g.beginPath(); g.moveTo(140, 300); g.lineTo(140 + 340 * a, 300 - 60 * a); g.stroke(); g.restore(); }
  g.font = `900 46px "DejaVu Sans", Arial, sans-serif`; if (t > 0.18) { g.fillStyle = "#ff8a7a"; g.fillText("MISSED!", 420, 560); p.stroke([[400, 590], [355, 640]], 5, "#ff8a7a"); }
  g.font = `bold 36px "DejaVu Sans", Arial, sans-serif`; if (t > 0.4) { g.fillStyle = "#9ac8ff"; g.fillText("jugular", 460, 700); }
  if (t > 0.8) { g.fillStyle = "#ffc070"; g.fillText("brain stem", 160, 470); g.fillText("✓", 160, 520); } };
/** milk drops from an eyedropper (t loops) */
export const fxDrops = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, y = 300 + k * 400; p.g.save(); p.g.globalAlpha = 1 - k * 0.3; p.poly([[300, y - 30], [318, y + 4], [300, y + 18], [282, y + 4]], "#f8f8f0", 5); p.g.restore(); } };
/** a crow that comes out as a gurgle: "cock-a-...?" (t 0..1) */
export const fxCrow = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 4); g.save(); g.globalAlpha = Math.min(1, t * 6); g.translate(300, 500); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  p.poly([[-250, -120], [250, -140], [260, 110], [-240, 120]], "#fff8e0", 8); p.poly([[-150, 110], [-220, 260], [-60, 116]], "#fff8e0", 8); p.poly([[-238, 112], [-60, 116], [-150, 106]], "#fff8e0", 0);
  g.font = `900 70px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(t < 0.55 ? "COCK-A-" : "COCK-A-...", 0, -40);
  g.font = `900 60px "DejaVu Sans", Arial, sans-serif`; g.fillStyle = "#c8282b"; if (t > 0.55) g.fillText("gurgle?", 0, 50); g.restore(); };
/** a quarter popping up (t 0..1) */
export const fxCoin = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 3), y = 700 - Math.sin(k * Math.PI * 0.5) * 300; g.save(); g.globalAlpha = 1 - Math.max(0, t - 0.7) / 0.3;
  g.translate(300, y); g.scale(Math.cos(t * 12) * 0.9 + 0.1 * Math.sign(Math.cos(t * 12) || 1), 1); p.ell(0, 0, 110, 110, "#c8ccd0", 8); p.ell(0, 0, 86, 86, null, 4);
  g.fillStyle = "#4a4e54"; g.font = `900 80px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("25¢", 0, 6); g.restore(); };
/** the magazine story: a generic picture magazine page with Mike's photo (t 0..1 drop-in) */
export const fxMagazine = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 4), r = (1 - k) * 0.6;
  g.save(); g.translate(300, 520); g.rotate(-0.06 + r * 3); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-300, -520);
  p.poly([[60, 110], [540, 100], [550, 930], [50, 940]], "#f4f2ec", 8); g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("Picture story · 1945", 300, 160);
  g.font = `900 46px "DejaVu Serif", Georgia, serif`; g.fillText("HEADLESS", 300, 220); g.fillText("ROOSTER LIVES!", 300, 272);
  p.poly(rrect(100, 310, 500, 690, 4), "#c8c4bc", 5); g.save(); g.translate(300, 500); g.scale(0.42, 0.42); g.translate(-300, -560); chicken(p, { headless: true }); g.restore();
  g.font = `italic 26px "DejaVu Serif", Georgia, serif`; g.fillText("Mike of Fruita, Colo., struts", 300, 730); g.fillText("on without a head", 300, 766);
  for (let i = 0; i < 3; i++) p.stroke([[100, 820 + i * 32], [500, 818 + i * 32]], 4, "#a8a090"); g.restore(); };
/** a desk calendar flipping its pages from September 1945 to March 1947 (t 0..1) */
export const fxCalendar = (p, t = 1) => { const g = p.g; const M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const total = 19, n = Math.min(total - 1, Math.floor(t * total)), fr = t * total - n, mi = (8 + n) % 12, yr = 1945 + Math.floor((8 + n) / 12);
  p.poly(rrect(110, 250, 490, 750, 16), "#f4f2ec", 9); p.poly(rrect(110, 250, 490, 370, 16), "#c8282b", 9);
  for (const x of [190, 410]) p.ell(x, 250, 16, 26, "#8a8a90", 5);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.font = `900 64px "DejaVu Sans", Arial, sans-serif`; g.fillText(String(yr), 300, 312);
  g.fillStyle = INK; g.font = `900 150px "DejaVu Sans", Arial, sans-serif`; g.fillText(M[mi], 300, 560);
  if (fr < 0.5 && n < total - 1) { g.save(); g.globalAlpha = 1 - fr * 2; g.translate(300, 250); g.scale(1, 1 - fr * 2); p.poly(rrect(-190, 0, 190, 500, 16), "#ffffff", 6); g.restore(); } };
/** confetti (t loops) */
export const fxConfetti = (p, t) => { const g = p.g; const cols = ["#e8402a", "#f2c030", "#2a8ac8", "#3aa85a", "#ffffff"];
  for (let i = 0; i < 40; i++) { const k = (t + i * 0.137) % 1, x = (i * 97) % 600, y = k * 1000; g.save(); g.translate(x + Math.sin(k * 10 + i) * 20, y); g.rotate(k * 12 + i); g.fillStyle = cols[i % 5]; g.fillRect(-10, -6, 20, 12); g.restore(); } };
