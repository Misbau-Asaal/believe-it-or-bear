// ================= 11 Emperor Norton: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces, long dresses): Joshua Norton (a blue army coat with gold epaulettes, a tall beaver
// hat with a feather, a cane; and earlier in a plain frock coat), the newspaper editor, the guard who arrested him, the police chief
// and two officers, a waiter, and San Franciscans of the 1860s. Plus props and fx (the proclamation, the front page, the falling
// price of rice, decrees, Norton's banknote, an angry crowd, the memorial portrait).
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
FACE.angry = { eye: ["dot", "dot"], brow: [5, 5], mouth: "o" };
export const BB = {
  norton: { tunic: "#2a3a6a", skin: "#f0c8a4", style: "uniform", vest: "#2a3a6a", lapel: "#24325c", epau: true, helm: "beaver", hatCol: "#3a3440", feather: "#3a9a6a", rosette: true, hairTop: "#7a6a5a", beard: "#7a6a5a" },
  nortonSuit: { tunic: "#4a3a2e", skin: "#f0c8a4", style: "frock", vest: "#8a6a3a", cravat: "#1e1c22", helm: "topHat", hatCol: "#2a2630", hairTop: "#6a5040", beard: "#6a5040" },
  editor: { tunic: "#f2eee4", skin: "#e8b890", style: "vest", vest: "#5a4a3a", bow: "#1e1c22", garters: true, helm: "visor", hairTop: "#3a2a1e", moustache: "#3a2a1e" },
  guard: { tunic: "#3a3a40", skin: "#e8b890", style: "frock", vest: "#2a2a30", cravat: "#1e1c22", helm: "cap", hatCol: "#2a2a30", moustache: "#2a1c14" },
  chief: { tunic: "#1e2a4a", skin: "#f0c8a4", style: "police", helm: "police", moustache: "#5a3a22", stout: true },
  cop1: { tunic: "#1e2a4a", skin: "#e8b890", style: "police", helm: "police", moustache: "#2a1c14" },
  cop2: { tunic: "#1e2a4a", skin: "#c89068", style: "police", helm: "police", hairTop: "#1c1612" },
  waiter: { tunic: "#f6f4ee", skin: "#f0c8a4", style: "waiter", bow: "#1e1c22", hairTop: "#2a1c14", moustache: "#2a1c14" },
  man1: { tunic: "#3a3238", skin: "#f0c8a4", style: "frock", vest: "#7a2a2a", cravat: "#f4f2ec", helm: "topHat", hatCol: "#1e1c22", moustache: "#6a4a2a" },
  man2: { tunic: "#ece6d8", skin: "#d8a07a", style: "vest", vest: "#3a4a3a", bow: "#6a2a2a", helm: "bowler", hairTop: "#2a1c14" },
  man3: { tunic: "#b8402a", skin: "#e8b890", style: "miner", braces: "#3a2a1e", helm: "slouch", hatCol: "#6a5a3a", beard: "#8a5a2a" },
  lady1: { tunic: "#6a3a5a", dress: "#7a446a", skin: "#f3cca8", style: "lady", shawl: "#e8d8c0", helm: "bonnet", hatCol: "#f0e4c8", ribbon: "#6a3a5a", hairTop: "#8a5a32" },
  lady2: { tunic: "#3a5a6a", dress: "#466a7a", skin: "#e8b48c", style: "lady", shawl: "#f4eee0", helm: "bonnet", hatCol: "#e8d8b0", ribbon: "#c8282b", hairTop: "#2a1c14" },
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
    } else if (O.style === "lady") {  // a fitted bodice with a lace collar under a shawl
      p.ell(tcx, top + 4 * u, 0.4 * Ta, 0.06 * HH, "#f8f4ea", 1 * u);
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
/** a puff of dust or smoke (k 0..1) */
export const fxDustPuff = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 5; i++) p.ell(300 + (i - 2) * 60 * (0.6 + k), 820 - k * 80 - (i % 2) * 40, 60 + 60 * k, 50 + 40 * k, "#e8e2d4", 8); g.restore(); };
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
export const fxSweat = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, s = i % 2 ? 1 : -1, x = 300 + s * (40 + k * 200), y = 420 - k * 120 + k * k * 260;
  p.g.save(); p.g.globalAlpha = 1 - k * 0.6; p.poly([[x, y - 46], [x + 24, y], [x, y + 18], [x - 24, y]], "#bfe6ff", 7); p.g.restore(); } };
/** a rubber stamp slamming down (t 0..1) */
export const fxStamp = (p, t, word = "ABOLISHED", size = 70, col = "#c8282b") => { const g = p.g, k = t < 0.15 ? 2.2 - 8 * t : 1, a = Math.min(1, t * 8);
  g.save(); g.translate(300, 520); g.rotate(-0.18); g.scale(k * 0.76, k * 0.76); g.globalAlpha = a; g.lineWidth = 12; g.strokeStyle = col; g.strokeRect(-250, -80, 500, 160);
  g.fillStyle = col; g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); };
/** the price of rice crashing on a chalkboard (t 0..1) */
export const fxRiceChart = (p, t) => { const g = p.g; p.poly(rrect(40, 180, 560, 820, 12), "#2e3a30", 9); p.poly(rrect(56, 196, 544, 804, 6), null, 4);
  g.fillStyle = "#f2ecd8"; g.font = `bold 52px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RICE", 300, 250);
  const pts = [[90, 420], [170, 390], [240, 400], [300, 360]]; const n = Math.min(1, t * 1.6); if (n > 0.3) pts.push([300 + 220 * Math.min(1, (n - 0.3) / 0.7), 360 + 380 * Math.min(1, (n - 0.3) / 0.7)]);
  p.stroke(pts, 10, "#f2ecd8"); const [ex, ey] = pts[pts.length - 1]; if (n > 0.3) p.poly([[ex, ey + 20], [ex - 30, ey - 14], [ex + 16, ey - 26]], "#ff6a5a", 4);
  g.font = `bold 34px "DejaVu Sans", Arial, sans-serif`; g.fillStyle = "#ff8a7a"; if (t > 0.7) g.fillText("BANKRUPT", 210, 740); };
/** the proclamation letter */
export const fxProclaim = (p, k = 1) => { const g = p.g; p.poly([[70, 110], [530, 100], [540, 910], [60, 920]], "#f6f0dc", 8);
  g.save(); g.beginPath(); g.rect(60, 100, 480, 120 + 700 * k); g.clip(); g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `italic 34px "DejaVu Serif", Georgia, serif`; g.fillText("At the peremptory request", 300, 190); g.fillText("of a large majority of", 300, 232); g.fillText("these United States, I,", 300, 274);
  g.font = `bold 40px "DejaVu Serif", Georgia, serif`; g.fillText("JOSHUA NORTON,", 300, 350); g.font = `italic 34px "DejaVu Serif", Georgia, serif`; g.fillText("declare and proclaim", 300, 410); g.fillText("myself", 300, 452);
  g.font = `900 46px "DejaVu Serif", Georgia, serif`; g.fillStyle = "#8a1e1e"; g.fillText("EMPEROR", 300, 530); g.font = `bold 26px "DejaVu Serif", Georgia, serif`; g.fillText("OF THESE UNITED STATES", 300, 580);
  g.fillStyle = "#2a2014"; g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("San Francisco, 1859", 300, 680); p.stroke([[180, 790], [240, 750], [290, 800], [350, 760], [420, 790]], 5, "#2a2014"); g.restore(); };
/** the front page: "EMPEROR!" (t 0..1 drop-in) */
export const fxFront = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 4), r = (1 - k) * 0.9;
  g.save(); g.translate(300, 520); g.rotate(r * 6); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -520);
  p.poly([[50, 150], [550, 140], [560, 900], [40, 910]], "#f2ecd8", 8); g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 34px "DejaVu Serif", Georgia, serif`; g.fillText("DAILY EVENING BULLETIN", 300, 210); p.stroke([[80, 245], [520, 241]], 5, "#2a2014");
  g.font = `900 92px "DejaVu Sans", Arial, sans-serif`; g.fillText("EMPEROR!", 300, 320); g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("Local man crowns himself", 300, 390);
  for (let i = 0; i < 10; i++) { p.stroke([[80, 450 + i * 40], [280, 448 + i * 40]], 4, "#a8a090"); p.stroke([[320, 450 + i * 40], [520, 448 + i * 40]], 4, "#a8a090"); } g.restore(); };
/** a decree: "Congress is hereby abolished", or the bridge across the bay (k 0..1 stamp) */
export const fxDecree = (p, which = "congress", k = 0) => { const g = p.g; p.poly([[80, 120], [520, 110], [530, 900], [70, 910]], "#f6f0dc", 8);
  g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 52px "DejaVu Serif", Georgia, serif`; g.fillText("DECREE", 300, 190);
  g.font = `italic 28px "DejaVu Serif", Georgia, serif`; g.fillText("by Norton I, Emperor", 300, 240);
  if (which === "congress") { g.font = `bold 40px "DejaVu Serif", Georgia, serif`; g.fillText("CONGRESS", 300, 330); g.fillText("is hereby", 300, 385); g.fillText("ABOLISHED", 300, 440); for (let i = 0; i < 5; i++) p.stroke([[130, 520 + i * 40], [470, 518 + i * 40]], 4, "#a8a090"); if (k > 0) { g.save(); g.translate(0, 220); fxStamp(p, k, "BY ORDER", 80); g.restore(); } }
  else { g.font = `bold 34px "DejaVu Serif", Georgia, serif`; g.fillText("A BRIDGE shall be", 300, 330); g.fillText("built across the bay", 300, 376);
    p.poly([[100, 640], [500, 640], [500, 680], [100, 680]], "#8ab0c8", 0); p.stroke([[100, 560], [500, 560]], 6, "#6a4a32"); for (const x of [180, 420]) p.stroke([[x, 470], [x, 640]], 8, "#6a4a32");
    p.stroke(Array.from({ length: 13 }, (_, i) => [180 + i * 20, 470 + Math.sin(i / 12 * Math.PI) * 80]), 4, "#6a4a32"); g.font = `italic 26px "DejaVu Serif", Georgia, serif`; g.fillText("SAN FRANCISCO  ~  OAKLAND", 300, 730);
    if (k > 0) { g.save(); g.translate(0, 300); fxStamp(p, k, "BY ORDER", 80); g.restore(); } } };
/** Norton's own banknote (t 0..1 pop) */
export const fxScrip = (p, t = 1) => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.1 : 1.1 - 0.1 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 500); g.scale(s, s); g.rotate(-0.08); g.translate(-300, -500);
  p.poly(rrect(30, 330, 570, 670, 14), "#ece4c4", 8); p.poly(rrect(52, 352, 548, 648, 8), null, 4); p.ell(130, 500, 60, 60, "#4a7aa0", 5); g.fillStyle = "#f4ecd8"; g.font = `900 46px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("50", 130, 502);
  g.fillStyle = "#2a2014"; g.font = `bold 40px "DejaVu Serif", Georgia, serif`; g.fillText("EMPIRE OF", 350, 420); g.fillText("NORTON I", 350, 470); g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("Fifty Cents", 350, 530);
  p.stroke([[260, 600], [300, 580], [340, 610], [390, 585], [440, 600]], 4, "#2a2014"); g.restore(); };
/** angry shouts over a crowd (t 0..1 loops) */
export const fxAngry = (p, t) => { const g = p.g; const words = ["!!", "#@!", "SHAME!", "!!"]; for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1, x = 120 + i * 120, y = 640 - k * 380;
  g.save(); g.globalAlpha = Math.sin(k * Math.PI); g.translate(x, y); g.rotate((i - 1.5) * 0.15); g.font = `900 ${i === 2 ? 64 : 84}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(words[i], 0, 0); g.fillStyle = "#ff5a3a"; g.fillText(words[i], 0, 0); g.restore(); } };
/** the memorial portrait: Norton in a gilt frame with a black ribbon */
export const fxPortrait = (p) => { const g = p.g; p.poly(rrect(70, 120, 530, 760, 16), "#c8a24a", 9); p.poly(rrect(100, 150, 500, 730, 8), "#e8dcc0", 5);
  p.ell(300, 400, 120, 130, "#f0c8a4", 6); p.ell(300, 540, 120, 90, "#7a6a5a", 6); p.poly([[200, 300], [210, 120], [390, 120], [400, 300]], "#3a3440", 6); p.poly([[360, 250], [470, 100], [490, 120], [390, 270]], "#3a9a6a", 4);
  for (const s of [-1, 1]) p.ell(300 + s * 40, 390, 10, 12, INK, 0); p.poly([[160, 620], [440, 620], [480, 730], [120, 730]], "#2a3a6a", 6); for (const s of [-1, 1]) p.ell(300 + s * 130, 640, 40, 16, "#e8c050", 4);
  p.poly([[70, 120], [190, 120], [70, 240]], "#141218", 0); p.poly(rrect(160, 790, 440, 860, 6), "#141218", 0); g.fillStyle = "#e8c050"; g.font = `bold 40px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NORTON I", 300, 826);
  for (const x of [140, 460]) { p.stroke([[x, 860], [x - 20, 960]], 5, "#3a6a3a"); for (let i = 0; i < 4; i++) p.ell(x - 10 + Math.cos(i * 1.6) * 16, 870 + Math.sin(i * 1.6) * 10, 12, 12, ["#f4f2ec", "#e8c050", "#c8282b"][i % 3], 3); } };
