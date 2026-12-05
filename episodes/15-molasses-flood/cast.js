// ================= 15 The Great Molasses Flood: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront through bbPerson: the company man in a bowler, the painter in overalls, a dock worker with his lunch, a woman
// with a bucket (neighbours collected the leaking molasses), a newsboy, the court auditor, and a family decades later. Fx: a big year
// stamp, a molasses drip, a gallon counter, a groan, popping rivets, the skipped safety check, goo splashes, a height ruler, a
// speedometer, the anarchist-bomb excuse, a red stamp and a sweet smell.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.angry = { eye: ["dot", "dot"], brow: [5, 5], mouth: "o" };
FACE.sniff = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "o" };
export const BB = {
  boss: { tunic: "#2a2a3a", skin: "#f0c8a4", style: "frock", vest: "#8a7a5a", cravat: "#7a2a2a", helm: "bowler", moustache: "#4a3a2a", stout: true },
  painter: { tunic: "#e8dcc0", skin: "#e8b890", style: "overalls", bib: "#e4dccc", helm: "cap", hatCol: "#ece6da", hairTop: "#5a3a22" },
  worker: { tunic: "#8a5a3a", skin: "#d8a07a", style: "vest", vest: "#4a4a3a", helm: "cap", hatCol: "#3a3a40", moustache: "#2a1c14" },
  neigh: { tunic: "#5a3a4a", dress: "#6a445a", skin: "#f3cca8", style: "lady", shawl: "#3a4a6a", apron: "#f4eee0", helm: "bonnet", hatCol: "#e8dcc4", ribbon: "#5a3a4a", hairTop: "#3a2a1e" },
  newsboy: { tunic: "#6a7a8a", skin: "#f0c8a4", style: "vest", vest: "#8a6a4a", helm: "cap", hatCol: "#6a5a4a", hairTop: "#8a5a32" },
  judge: { tunic: "#1c1a20", skin: "#f0c8a4", style: "frock", vest: "#1c1a20", cravat: "#f4f2ec", hairTop: "#c8c8cc", specs: true, moustache: "#c8c8cc" },
  local1: { tunic: "#e88a5a", skin: "#c89068", style: "tee", hairTop: "#1c1612" },
  local2: { tunic: "#f4f0e4", skin: "#f3cca8", style: "vest", vest: "#6a8aa8", helm: "boater", hatCol: "#e8d090", hairTop: "#8a5a32" },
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
  if (O.goggles) { p.band([[fx - 0.9 * H.a, hc - 0.32 * H.b], [fx + 0.9 * H.a, hc - 0.32 * H.b]], "#4a3a2a", 5 * u, 1 * u); for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc - 0.32 * H.b, 10 * u, 8 * u, "#9ac8d8", 1.6 * u); }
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
  else if (item === "egg") { p.ell(x, y - 6 * u, 16 * u, 8 * u, "#f4f2ec", 1.4 * u); p.ell(x, y - 10 * u, 10 * u, 4 * u, "#f8e8a0", 0.8 * u); }
  else if (item === "brandy") { p.poly([[x - 8 * u, y - 2 * u], [x - 8 * u, y - 34 * u], [x - 3 * u, y - 42 * u], [x - 3 * u, y - 54 * u], [x + 3 * u, y - 54 * u], [x + 3 * u, y - 42 * u], [x + 8 * u, y - 34 * u], [x + 8 * u, y - 2 * u]], "#8a4a1e", 1.4 * u); p.poly(rrect(x - 6 * u, y - 26 * u, x + 6 * u, y - 12 * u, 1 * u), "#f2e6c4", 0.8 * u); }
  else if (item === "poison") { p.poly(rrect(x - 7 * u, y - 30 * u, x + 7 * u, y - 2 * u, 2 * u), "#3a6a8a", 1.4 * u); p.poly(rrect(x - 3 * u, y - 38 * u, x + 3 * u, y - 30 * u, 1 * u), "#6a4a32", 1 * u); p.ell(x, y - 16 * u, 4 * u, 4 * u, "#f4f2ec", 0.6 * u); }
  else if (item === "apple") { p.ell(x, y - 8 * u, 9 * u, 8 * u, "#d8323a", 1.4 * u); p.stroke([[x, y - 16 * u], [x + 2 * u, y - 22 * u]], 1.4 * u, "#5a3a24"); }
  else if (item === "megaphone") { p.poly([[x, y - 4 * u], [x + side * 50 * u, y - 18 * u], [x + side * 50 * u, y + 14 * u], [x, y + 4 * u]], "#e8d8b0", 1.6 * u); }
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

// ---------------- fx ----------------
const pop = (t, a = 6) => { const k = Math.min(1, t * a); return k < 1 ? 0.4 + 0.8 * k : 1.2 - 0.2 * Math.min(1, (t - 1 / a) * 4); };
const bigText = (p, text, size, col, x = 300, y = 500, rot = -0.06, s = 1) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); };
/** a big stamped label (t 0..1) */
export const fxTitle = (p, t = 1, text = "1919", col = "#ffd23a", size = 150) => bigText(p, text, size, col, 300, 500, -0.06, pop(t));
/** a sun twinkle */
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
/** a molasses drop that falls and splats (t 0..1) */
export const fxDrop = (p, t) => { if (t < 0.6) { const y = 100 + 760 * (t / 0.6) ** 2; p.poly([[300, y - 70], [330, y + 10], [300, y + 40], [270, y + 10]], "#5a2a0e", 6); p.ell(292, y + 4, 8, 14, "#b0703a", 0); }
  else { const k = (t - 0.6) / 0.4; p.ell(300, 940, 60 + 80 * k, 18 + 8 * k, "#5a2a0e", 6); for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 4; p.ell(300 + Math.cos(a) * 120 * k, 930 + Math.sin(a) * 90 * k * (1 - k), 12, 12, "#5a2a0e", 4); } } };
/** "2,300,000 GALLONS" with the number rolling up (t 0..1) */
export const fxGallons = (p, t) => { const n = Math.round(2300000 * Math.min(1, t * 1.8) / 10000) * 10000, s = n.toLocaleString("en-US");
  bigText(p, s, 104, "#ffd23a", 300, 440, -0.05, pop(t, 8)); bigText(p, "GALLONS", 72, "#f4eee0", 300, 560, -0.05, pop(t, 8)); };
/** a wobbly "GROOOAN" (t loops) */
export const fxGroan = (p, t) => { const g = p.g, word = "GROOOAN"; g.save(); g.font = `900 92px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 14;
  [...word].forEach((ch, i) => { const x = 300 + (i - 3) * 72, y = 500 + Math.sin(t * Math.PI * 4 + i * 0.9) * 26, r = Math.sin(t * Math.PI * 2 + i) * 0.2; g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = INK; g.strokeText(ch, 0, 0); g.fillStyle = "#c8ccd4"; g.fillText(ch, 0, 0); g.restore(); }); g.restore(); };
/** rivets popping off with little bursts (t loops) */
export const fxRivets = (p, t) => { for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i * 0.27) % 1, a = -2.4 + i * 0.5, x = 300 + Math.cos(a) * 260 * k, y = 600 + Math.sin(a) * 300 * k + 400 * k * k;
  p.g.save(); p.g.globalAlpha = 1 - k; p.ell(x, y, 14, 14, "#8e949a", 4); if (k < 0.3) for (let j = 0; j < 6; j++) { const b = j * Math.PI / 3; p.stroke([[x + Math.cos(b) * 20, y + Math.sin(b) * 20], [x + Math.cos(b) * 44, y + Math.sin(b) * 44]], 5, "#ffd23a"); } p.g.restore(); } };
/** the safety check sheet: "WATER TEST" with an empty box, then "SKIPPED" stamped across (t 0..1) */
export const fxCheck = (p, t) => { const g = p.g, s = pop(t, 8); g.save(); g.translate(300, 520); g.scale(s, s); g.rotate(0.04); g.translate(-300, -520);
  p.poly(rrect(110, 230, 490, 820, 14), "#f6f0dc", 8); g.fillStyle = INK; g.font = `900 46px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SAFETY CHECK", 300, 300);
  const rows = ["Water test", "Leak test", "Engineer"]; rows.forEach((r, i) => { const y = 410 + i * 110; p.poly(rrect(150, y - 32, 214, y + 32, 6), "#ffffff", 5); g.fillStyle = INK; g.font = `bold 44px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "left"; g.fillText(r, 240, y); });
  if (t > 0.45) { const k = Math.min(1, (t - 0.45) * 8); g.save(); g.translate(300, 560); g.rotate(-0.3); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = k; p.poly(rrect(-210, -60, 210, 60, 10), null, 10); g.strokeStyle = "#c8282b"; g.lineWidth = 12; g.strokeRect(-200, -52, 400, 104);
    g.fillStyle = "#c8282b"; g.font = `900 84px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.fillText("SKIPPED", 0, 4); g.restore(); }
  g.restore(); };
/** brown goo splashes thrown up by the wave (t loops) */
export const fxGoo = (p, t) => { for (let i = 0; i < 7; i++) { const k = (t + i / 7) % 1, x = 60 + i * 80 + Math.sin(i * 3) * 20, y = 900 - Math.sin(k * Math.PI) * (300 + (i % 3) * 120);
  p.poly([[x, y - 26], [x + 18, y], [x, y + 20], [x - 18, y]], "#5a2a0e", 5); } };
/** a height ruler beside the wave: "15 FT", with a little person for scale (t 0..1) */
export const fxRuler = (p, t) => { const k = Math.min(1, t * 3), top = 975 - 940 * k;
  p.stroke([[300, 975], [300, top]], 12, "#ffd23a"); p.stroke([[300, 975], [300, top]], 4, INK); p.poly([[300, top - 40], [270, top + 10], [330, top + 10]], "#ffd23a", 6);
  for (let i = 1; i < 15; i++) { const y = 975 - i * 940 / 15; if (y > top) p.stroke([[300, y], [i % 5 ? 330 : 350, y]], 6, INK); }
  if (k > 0.9) bigText(p, "15 FT", 96, "#ffd23a", 300, top + 120, -0.04, pop(t - 0.3, 6)); };
/** a speedometer: the needle swings up to "35 MPH" (t 0..1) */
export const fxSpeed = (p, t) => { const g = p.g, k = Math.min(1, t * 2.2), a = Math.PI * (1.0 + 0.78 * k) + Math.sin(t * 40) * 0.03 * k;
  p.ell(300, 560, 230, 230, "#f4f0e4", 10); p.ell(300, 560, 200, 200, null, 4);
  for (let i = 0; i <= 8; i++) { const b = Math.PI * (1 + i / 8); p.stroke([[300 + Math.cos(b) * 170, 560 + Math.sin(b) * 170], [300 + Math.cos(b) * 198, 560 + Math.sin(b) * 198]], i > 6 ? 8 : 5, i > 6 ? "#c8282b" : INK); }
  p.stroke([[300, 560], [300 + Math.cos(a) * 170, 560 + Math.sin(a) * 170]], 10, "#c8282b"); p.ell(300, 560, 22, 22, INK, 0);
  bigText(p, "35 MPH", 96, "#ff6a3a", 300, 720, 0, 1); };
/** the excuse: a thought bubble with a cartoon anarchist bomb and a "?" (t 0..1) */
export const fxBomb = (p, t) => { const g = p.g, s = pop(t, 6); g.save(); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  for (const [x, y, r] of [[150, 900, 24], [190, 830, 36]]) p.ell(x, y, r, r, "#ffffff", 6);
  p.poly(Array.from({ length: 16 }, (_, i) => { const b = i / 16 * Math.PI * 2, rr = 250 + (i % 2) * 28; return [300 + Math.cos(b) * rr, 500 + Math.sin(b) * rr * 0.86]; }), "#ffffff", 8);
  p.ell(290, 540, 120, 120, "#1e1c22", 8); p.ell(250, 500, 30, 22, "#5a5a66", 0); p.poly(rrect(270, 400, 320, 440, 6), "#3a3a44", 6);
  p.stroke([[296, 400], [320, 350], [350, 340]], 7, "#8a6a3a"); const sp = Math.sin(t * 40) * 6; for (let j = 0; j < 6; j++) { const b = j * Math.PI / 3; p.stroke([[352, 336], [352 + Math.cos(b) * (22 + sp), 336 + Math.sin(b) * (22 + sp)]], 5, "#ffb020"); }
  bigText(p, "?", 120, "#ff5a3a", 440, 600, 0.15, 1); g.restore(); };
/** a red rubber stamp (t 0..1) */
export const fxStamp = (p, t = 1, word = "LIABLE") => { const g = p.g, k = Math.min(1, t * 7), s = 2.2 - 1.2 * k; g.save(); g.translate(300, 500); g.rotate(-0.22); g.scale(s, s); g.globalAlpha = Math.min(1, k * 1.5);
  g.strokeStyle = "#c8282b"; g.lineWidth = 14; g.strokeRect(-250, -80, 500, 160); g.lineWidth = 5; g.strokeRect(-232, -62, 464, 124);
  g.fillStyle = "#c8282b"; g.font = `900 112px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); };
/** a sweet smell drifting up from the street: wavy brown-gold ribbons and sparkles (t loops) */
export const fxSmell = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x0 = 180 + i * 120, pts = [];
    for (let j = 0; j < 20; j++) { const y = 960 - j * 38 - k * 80; pts.push([x0 + Math.sin(j * 0.6 + t * Math.PI * 4 + i) * 34, y]); }
    p.g.save(); p.g.globalAlpha = 0.85 * Math.sin(k * Math.PI); p.stroke(pts, 14, "#c8843a"); p.stroke(pts, 5, "#ffe0a0"); p.g.restore(); }
  for (let i = 0; i < 5; i++) { const k = (t * 1.5 + i / 5) % 1, x = 150 + i * 75, y = 700 - k * 500, r = 16 * Math.sin(k * Math.PI);
    if (r > 1) p.poly([[x, y - r * 2], [x + r * 0.4, y - r * 0.4], [x + r * 2, y], [x + r * 0.4, y + r * 0.4], [x, y + r * 2], [x - r * 0.4, y + r * 0.4], [x - r * 2, y], [x - r * 0.4, y - r * 0.4]], "#fff2b0", 3); } };
/** a rumble: shaky lines either side (t loops) */
export const fxShake = (p, t) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 300 + s * (150 + i * 40), j = Math.sin(t * 60 + i) * 8; p.stroke([[x + j, 380 + i * 30], [x - j, 460 + i * 30], [x + j, 540 + i * 30]], 7, INK); } };
