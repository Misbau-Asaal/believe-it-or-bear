// ================= 09 The Man Who Sold the Eiffel Tower: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces): Victor Lustig (a sharp dark suit, fedora, pencil moustache), Andre Poisson (stout,
// brown suit, bowler, big moustache), three other scrap dealers, a tower painter in overalls, a gendarme in a cape and kepi.
// Plus props (newspaper, letters, stamp, money, envelope, suitcase) and fx (newspaper page, letterhead, easel drawing, SOLD tag).
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.hush = { eye: ["lid", "lid"], brow: [-3, -3], mouth: "dash" };
export const BB = {
  lustig: { tunic: "#262a36", skin: "#f0c8a4", style: "suit", tie: "#9a1e2a", square: true, helm: "fedora", hatCol: "#3e3c44", hairTop: "#241812", moustache: "#241812" },
  poisson: { tunic: "#6a4a30", skin: "#f3c8a4", style: "suit", tie: "#2a4a3a", helm: "bowler", hairTop: "#6a4a32", moustache: "#5a3a22", stout: true },
  dealer1: { tunic: "#55565e", skin: "#e8b890", style: "suit", tie: "#2a3a6a", helm: "flatcap", capCol: "#4a4844", beard: "#8a8078" },
  dealer2: { tunic: "#ece6d8", skin: "#f0c8a4", style: "vest", vest: "#3a4a3a", bow: "#2a2a5a", helm: "boater", hairTop: "#a8743a", moustache: "#a8743a" },
  dealer3: { tunic: "#3a3238", skin: "#c89068", style: "suit", tie: "#6a5a2a", helm: "bowler", hairTop: "#1c1612", glasses: true, stout: true },
  painter: { tunic: "#f2f0ea", skin: "#f0c09c", style: "overall", helm: "flatcap", capCol: "#e4e0d6", moustache: "#6a4a2a" },
  gendarme: { tunic: "#1e2a4a", skin: "#f0c8a4", style: "gendarme", cape: "#16203a", helm: "kepi", moustache: "#3a2a1e" },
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
  return { H, W, HH, u, cx, hc, chin, torsoBot, hipY, Ta, tcx, tp, fx: cx + 7 * u * facing, facing, crown: hc - H.b,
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

/** a person of 1925 Paris. opts as romanFront plus blush 0..1, hold { side: -1|1, item, ... } */
export const bbPerson = (p, key, opts = {}) => {
  const O = typeof key === "string" ? BB[key] : key;
  const R = opts.R ?? "hang", L = opts.L ?? "hang";
  romanFront(p, O, { ...opts, L, R });
  const G = bbGeo(O, opts), { H, W, HH, u, cx, hc, chin, torsoBot, Ta, tcx, tp } = G, light = opts.light ?? rad(-120);
  const armCol = mix(O.tunic, INK, 0.5);
  // ---- clothes on the torso (clipped to it; romanFront's belt is painted over with the same gradient) ----
  p.rot = G.bodyRot;
  p.clip(tp, () => {
    const beltY = torsoBot - 0.24 * HH;
    p.clip([[0, beltY - 0.06 * HH], [600, beltY - 0.06 * HH], [600, beltY + 0.06 * HH], [0, beltY + 0.06 * HH]], () => p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light));
    const top = chin + 0.02 * HH;
    if (O.style === "vest") {  // shirtsleeves, a waistcoat and a bow tie
      const vest = [[tcx - 0.62 * Ta, top + 0.04 * HH], [tcx - 0.18 * Ta, top + 0.04 * HH], [tcx, chin + 0.36 * HH], [tcx + 0.18 * Ta, top + 0.04 * HH], [tcx + 0.62 * Ta, top + 0.04 * HH], [tcx + 0.66 * Ta, torsoBot + 0.04 * HH], [tcx, torsoBot + 0.1 * HH], [tcx - 0.66 * Ta, torsoBot + 0.04 * HH]];
      p.poly(vest, O.vest, 1.4 * u); for (let i = 0; i < 3; i++) p.ell(tcx + 2 * u, chin + (0.46 + i * 0.13) * HH, 2 * u, 2 * u, "#c8a24a", 0.8 * u);
      p.stroke([[tcx - 0.2 * Ta, chin + 0.58 * HH], [tcx + 0.25 * Ta, chin + 0.6 * HH]], 1.4 * u, "#c8a24a");
    } else if (O.style === "suit") {
      p.poly([[tcx - 0.26 * Ta, top], [tcx + 0.26 * Ta, top], [tcx, chin + 0.5 * HH]], "#f6f4ee", 1.2 * u);
      p.poly([[tcx - 4 * u, top + 0.04 * HH], [tcx + 4 * u, top + 0.04 * HH], [tcx + 5 * u, chin + 0.42 * HH], [tcx, chin + 0.48 * HH], [tcx - 5 * u, chin + 0.42 * HH]], O.tie, 1 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.26 * Ta, top - 1 * u], [tcx + s * 0.56 * Ta, top + 3 * u], [tcx + s * 0.06 * Ta, chin + 0.54 * HH]], mix(O.tunic, "#ffffff", 0.12), 1.4 * u);
      for (let i = 0; i < 2; i++) p.ell(tcx + 0.05 * Ta, chin + (0.62 + i * 0.14) * HH, 2.2 * u, 2.2 * u, "#1c1a20", 0.6 * u);
      if (O.square) p.poly([[tcx + 0.42 * Ta, chin + 0.3 * HH], [tcx + 0.66 * Ta, chin + 0.28 * HH], [tcx + 0.6 * Ta, chin + 0.36 * HH], [tcx + 0.5 * Ta, chin + 0.36 * HH]], "#fbfaf4", 1 * u);
      else p.stroke([[tcx - 0.36 * Ta, chin + 0.62 * HH], [tcx - 0.08 * Ta, chin + 0.56 * HH]], 1.4 * u, "#c8a24a");
    } else if (O.style === "overall") {  // white bib overalls, splashed with paint
      const bib = [[tcx - 0.46 * Ta, chin + 0.3 * HH], [tcx + 0.46 * Ta, chin + 0.3 * HH], [tcx + 0.62 * Ta, torsoBot + 0.3 * HH], [tcx - 0.62 * Ta, torsoBot + 0.3 * HH]];
      p.poly(bib, "#e8e4d8", 1.4 * u); for (const s of [-1, 1]) p.band([[tcx + s * 0.4 * Ta, chin + 0.32 * HH], [tcx + s * 0.62 * Ta, top]], "#e8e4d8", 0.06 * HH, 1 * u);
      p.poly(rrect(tcx - 0.2 * Ta, chin + 0.38 * HH, tcx + 0.2 * Ta, chin + 0.56 * HH, 2 * u), "#dcd6c8", 1 * u);
      for (const [dx, dy, r] of [[-0.3, 0.7, 5], [0.25, 0.85, 4], [0.1, 0.45, 3], [-0.1, 1.0, 4]]) p.ell(tcx + dx * Ta, chin + dy * HH, r * u, r * 0.8 * u, "#a8683a", 0);
    } else if (O.style === "gendarme") {  // a buttoned tunic, white belt
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ell(tcx + s * 0.22 * Ta, chin + (0.16 + i * 0.15) * HH, 2.2 * u, 2.2 * u, "#d8dce0", 0.8 * u);
      const by = torsoBot - 0.24 * HH; p.band([[0, by], [600, by]], "#f4f2ec", 0.09 * HH, 1.2 * u); p.poly(rrect(tcx - 6 * u, by - 0.04 * HH, tcx + 6 * u, by + 0.04 * HH, 1 * u), "#c8ccd0", 1 * u);
    }
  });
  if (O.bow) { const y = chin + 0.04 * HH; p.poly([[tcx, y], [tcx - 10 * u, y - 6 * u], [tcx - 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.poly([[tcx, y], [tcx + 10 * u, y - 6 * u], [tcx + 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.ell(tcx, y, 3 * u, 3 * u, O.bow, 1 * u); }
  if (O.style === "vest" || O.style === "suit") for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin - 0.02 * HH], [tcx + s * 0.3 * Ta, chin - 0.03 * HH], [tcx + s * 0.2 * Ta, chin + 0.1 * HH]], "#fbf8f0", 1.2 * u);
  if (O.style === "gendarme") p.poly([[tcx - 0.3 * Ta, chin - 0.04 * HH], [tcx + 0.3 * Ta, chin - 0.04 * HH], [tcx + 0.28 * Ta, chin + 0.07 * HH], [tcx - 0.28 * Ta, chin + 0.07 * HH]], "#2a3a6a", 1.4 * u);
  // front arms go back on top of the clothes
  for (const [side, pose] of [[-1, L], [1, R]]) if (BB_FRONT.includes(pose)) {
    const pts = bbArm(G, side, pose, opts); p.stroke(curve(pts[0], pts[1], pts[2]), 5.2 * u, armCol); p.dot(pts[2][0], pts[2][1], 5.5 * u);
  }
  // ---- head: blush, hair, glasses, hats ----
  p.rot = G.headRot;
  const fx = G.fx;
  if (opts.blush) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, opts.blush) * 0.75; for (const s of [-1, 1]) p.ell(fx + s * 0.56 * H.a, hc + 0.3 * H.b, 0.2 * H.a, 0.12 * H.b, "#f0607a", 0); g.restore(); }
  if (O.glasses) {
    for (const s of [-1, 1]) { p.ell(fx + s * 13 * u, hc, 10 * u, 9 * u, "rgba(210,235,255,0.22)", 2 * u); p.stroke([[fx + s * 13 * u - 5 * u, hc - 4 * u], [fx + s * 13 * u - 1 * u, hc - 6 * u]], 1.4 * u, "#ffffff"); }
    p.stroke([[fx - 2.5 * u, hc - 1.5 * u], [fx, hc - 3 * u], [fx + 2.5 * u, hc - 1.5 * u]], 2 * u);
    for (const s of [-1, 1]) p.stroke([[fx + s * 23 * u, hc - 2 * u], [cx + s * 0.97 * H.a, hc - 5 * u]], 2 * u);
  }
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
  if (O.helm && opts.hat !== false) hat(p, cx + 2 * u * G.facing, G.crown, HH, W, u, O.helm, light, O, opts.tip || 0);
  p.rot = null;
  // ---- something in the hand ----
  if (opts.hold) {
    const h = opts.hold, side = h.side ?? 1, pose = side > 0 ? R : L, [hx, hy] = bbArm(G, side, pose, opts)[2];
    p.rot = G.bodyRot; bbItem(p, h.item, hx, hy, u, h, side); p.dot(hx, hy, 5.5 * u); p.rot = null;
  }
  if (opts.hold2) {
    const h = opts.hold2, side = h.side ?? -1, pose = side > 0 ? R : L, [hx, hy] = bbArm(G, side, pose, opts)[2];
    p.rot = G.bodyRot; bbItem(p, h.item, hx, hy, u, h, side); p.dot(hx, hy, 5.5 * u); p.rot = null;
  }
};
const bbItem = (p, item, x, y, u, h, side) => {
  if (item === "paper") { p.poly([[x - 22 * u, y - 34 * u], [x + 22 * u, y - 36 * u], [x + 24 * u, y + 10 * u], [x - 20 * u, y + 12 * u]], "#f2ecd8", 1.6 * u); p.stroke([[x - 16 * u, y - 26 * u], [x + 16 * u, y - 27 * u]], 3 * u, "#2a2014"); for (let i = 0; i < 4; i++) p.stroke([[x - 16 * u, y - 16 * u + i * 6 * u], [x + 16 * u, y - 17 * u + i * 6 * u]], 0.9 * u, "#8a8070"); }
  else if (item === "letters") { for (let i = 2; i >= 0; i--) { const a = (i - 1) * 0.25, cx = x + Math.sin(a) * 20 * u, cy = y - 14 * u - Math.cos(a) * 6 * u;
    const pts = [[-14, -10], [14, -10], [14, 10], [-14, 10]].map(([dx, dy]) => [cx + (dx * Math.cos(a) - dy * Math.sin(a)) * u, cy + (dx * Math.sin(a) + dy * Math.cos(a)) * u]);
    p.poly(pts, "#f4ecd4", 1.4 * u); p.ell(cx, cy + 2 * u, 3.4 * u, 3.4 * u, "#b8282b", 0.8 * u); } }
  else if (item === "envelope") { p.poly([[x - 15 * u, y - 22 * u], [x + 15 * u, y - 22 * u], [x + 15 * u, y], [x - 15 * u, y]], "#e8dcb8", 1.4 * u); p.stroke([[x - 15 * u, y - 22 * u], [x, y - 10 * u], [x + 15 * u, y - 22 * u]], 1.2 * u); p.ell(x, y - 10 * u, 3 * u, 3 * u, "#b8282b", 0.6 * u); }
  else if (item === "cash") { for (let i = 0; i < 3; i++) p.poly(rrect(x - 18 * u + i * 2 * u, y - 14 * u - i * 4 * u, x + 18 * u + i * 2 * u, y + 2 * u - i * 4 * u, 2 * u), "#9ac08a", 1.2 * u); p.poly(rrect(x - 4 * u, y - 24 * u, x + 4 * u, y + 2 * u, 1 * u), "#e8d8a8", 0.8 * u); g_mark(p, x + 10 * u, y - 14 * u, u, "F"); }
  else if (item === "money") { p.ell(x, y + 12 * u, 18 * u, 20 * u, "#c8b070", 1.8 * u); p.poly([[x - 8 * u, y - 6 * u], [x + 8 * u, y - 6 * u], [x + 4 * u, y], [x - 4 * u, y]], "#a8904a", 1.2 * u); g_mark(p, x, y + 14 * u, u, "F"); }
  else if (item === "suitcase") { const t = h.t ?? 0; p.poly(rrect(x - 30 * u, y + 6 * u, x + 30 * u, y + 46 * u, 4 * u), "#7a4a2a", 1.8 * u); p.stroke([[x - 30 * u, y + 24 * u], [x + 30 * u, y + 24 * u]], 1.2 * u, "#5a3420");
    p.stroke([[x - 8 * u, y + 6 * u], [x - 8 * u, y], [x + 8 * u, y], [x + 8 * u, y + 6 * u]], 2.4 * u, "#3a2416"); for (const s of [-1, 1]) p.poly(rrect(x + s * 22 * u - 3 * u, y + 8 * u, x + s * 22 * u + 3 * u, y + 13 * u, 1 * u), "#d8b050", 0.8 * u);
    for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * 16 * u + Math.sin(t * 9 + i) * 3 * u, by = y + 44 * u; p.poly([[bx - 8 * u, by], [bx + 8 * u, by - 2 * u], [bx + 9 * u, by + 7 * u], [bx - 7 * u, by + 9 * u]], "#9ac08a", 1 * u); } }
  else if (item === "stamp") { p.poly(rrect(x - 4 * u, y - 24 * u, x + 4 * u, y - 2 * u, 3 * u), "#6a3a22", 1.2 * u); p.ell(x, y - 26 * u, 7 * u, 6 * u, "#6a3a22", 1.2 * u); p.poly(rrect(x - 12 * u, y - 2 * u, x + 12 * u, y + 6 * u, 1 * u), "#2a2622", 1.2 * u); }
  else if (item === "brush") { p.stroke([[x, y + 4 * u], [x + side * 10 * u, y - 28 * u]], 3 * u, "#8a5a32"); p.poly([[x + side * 7 * u, y - 26 * u], [x + side * 15 * u, y - 28 * u], [x + side * 14 * u, y - 40 * u], [x + side * 8 * u, y - 38 * u]], "#8a5a36", 1 * u); }
  else if (item === "cane") p.stroke([[x, y - 6 * u], [x + side * 4 * u, y + 120 * u]], 3.4 * u, "#2a1c14");
};
const g_mark = (p, x, y, u, ch) => { const g = p.g; g.save(); g.fillStyle = "#3a5a2a"; g.font = `bold ${20 * u}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, x, y); g.restore(); };

/** hats: "fedora", "bowler", "boater" (straw), "flatcap", "kepi"; tip 0..1 lifts it off the head */
const hat = (p, cx, crown, HH, W, u, kind, light, O, tip = 0) => {
  const lift = tip * 0.28 * HH; crown -= lift;
  if (kind === "fedora") { const by = crown + 0.17 * HH, col = O.hatCol || "#3e3c44";
    p.ell(cx, by + 2 * u, 0.84 * W, 0.08 * HH, col, 1.8 * u);
    const body = [[cx - 0.46 * W, by], [cx - 0.42 * W, by - 0.3 * HH], [cx - 0.16 * W, by - 0.36 * HH], [cx, by - 0.3 * HH], [cx + 0.16 * W, by - 0.36 * HH], [cx + 0.42 * W, by - 0.3 * HH], [cx + 0.46 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.46 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.poly([[cx - 0.46 * W, by - 0.01 * HH], [cx + 0.46 * W, by - 0.01 * HH], [cx + 0.45 * W, by - 0.09 * HH], [cx - 0.45 * W, by - 0.09 * HH]], "#141218", 1.2 * u); return; }
  if (kind === "bowler") { const by = crown + 0.16 * HH, col = "#1e1c22";
    p.ell(cx, by + 1 * u, 0.7 * W, 0.07 * HH, col, 1.8 * u);
    const dome = [...ellPts(cx, by, 0.5 * W, 0.42 * HH, 180, 360, 0, 24)];
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.inkRing(dome, 1.8 * u, thickAngle(light));
    p.band([[cx - 0.49 * W, by - 0.05 * HH], [cx + 0.49 * W, by - 0.05 * HH]], "#3a3644", 0.06 * HH, 1 * u); return; }
  if (kind === "boater") { const by = crown + 0.16 * HH, col = "#ecd48a";
    p.ell(cx, by + 2 * u, 0.86 * W, 0.08 * HH, col, 1.8 * u);
    p.poly([[cx - 0.48 * W, by], [cx - 0.46 * W, by - 0.26 * HH], [cx + 0.46 * W, by - 0.26 * HH], [cx + 0.48 * W, by]], col, 1.8 * u);
    p.ell(cx, by - 0.26 * HH, 0.46 * W, 0.04 * HH, mix(col, "#ffffff", 0.2), 1.4 * u);
    p.poly([[cx - 0.48 * W, by - 0.02 * HH], [cx + 0.48 * W, by - 0.02 * HH], [cx + 0.47 * W, by - 0.1 * HH], [cx - 0.47 * W, by - 0.1 * HH]], "#2a2a5a", 1.2 * u); return; }
  if (kind === "flatcap") { const by = crown + 0.17 * HH, col = O.capCol || "#6a5a48";
    p.poly([[cx - 0.56 * W, by], ...ellPts(cx + 0.04 * W, by, 0.58 * W, 0.26 * HH, 185, 355, 0, 16), [cx + 0.62 * W, by + 0.02 * HH]], col, 1.8 * u);
    p.poly([[cx - 0.5 * W, by - 0.01 * HH], [cx + 0.56 * W, by], [cx + 0.48 * W, by + 0.07 * HH], [cx - 0.44 * W, by + 0.07 * HH]], mix(col, INK, 0.25), 1.6 * u);
    p.ell(cx + 0.04 * W, by - 0.24 * HH, 3 * u, 2 * u, mix(col, INK, 0.3), 0.8 * u); return; }
  if (kind === "kepi") { const by = crown + 0.2 * HH, col = "#1e2a4a";
    const body = [[cx - 0.44 * W, by], [cx - 0.38 * W, by - 0.42 * HH], [cx + 0.38 * W, by - 0.42 * HH], [cx + 0.44 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.44 * W, 0.4); p.poly(body, null, 1.8 * u); p.ell(cx, by - 0.42 * HH, 0.38 * W, 0.05 * HH, mix(col, "#ffffff", 0.1), 1.4 * u);
    p.band([[cx - 0.44 * W, by - 0.06 * HH], [cx + 0.44 * W, by - 0.06 * HH]], "#c8ccd0", 0.05 * HH, 1 * u);
    p.poly([[cx - 0.4 * W, by - 0.02 * HH], [cx + 0.4 * W, by - 0.02 * HH], [cx + 0.3 * W, by + 0.09 * HH], [cx - 0.3 * W, by + 0.09 * HH]], "#121218", 1.4 * u); }
};

// ---------------- fx ----------------
/** a puff of dust (k 0..1) */
export const fxDustPuff = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 5; i++) p.ell(300 + (i - 2) * 60 * (0.6 + k), 820 - k * 80 - (i % 2) * 40, 60 + 60 * k, 50 + 40 * k, "#e8e2d4", 8); g.restore(); };
/** twinkle on a smug grin */
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
export const fxSweat = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, s = i % 2 ? 1 : -1, x = 300 + s * (40 + k * 200), y = 420 - k * 120 + k * k * 260;
  p.g.save(); p.g.globalAlpha = 1 - k * 0.6; p.poly([[x, y - 46], [x + 24, y], [x, y + 18], [x - 24, y]], "#bfe6ff", 7); p.g.restore(); } };
/** hearts floating up (t 0..1) */
export const fxHearts = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x = 220 + i * 80 + Math.sin(k * 8 + i) * 20, y = 700 - k * 400, s = 30 * (1 - k * 0.4);
  p.g.save(); p.g.globalAlpha = 1 - k; p.poly([[x, y + s], [x - s, y - s * 0.2], [x - s * 0.5, y - s * 0.8], [x, y - s * 0.4], [x + s * 0.5, y - s * 0.8], [x + s, y - s * 0.2]], "#ff6a8a", 5); p.g.restore(); } };
/** a speech bubble (t 0..1 pop) */
export const fxSpeech = (p, word, t = 1, col = "#ffffff", size = 120) => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.1 : 1.1 - 0.1 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500);
  p.ell(300, 470, 220, 130, col, 8); p.poly([[230, 570], [290, 585], [200, 680]], col, 8); p.ell(300, 470, 214, 124, col, 0);
  g.fillStyle = INK; g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 300, 478); g.restore(); };
/** a rubber stamp slamming down (t 0..1) */
export const fxStamp = (p, t, word = "TOP SECRET", size = 62) => { const g = p.g, k = t < 0.15 ? 2.2 - 8 * t : 1, a = Math.min(1, t * 8);
  g.save(); g.translate(300, 520); g.rotate(-0.18); g.scale(k * 0.76, k * 0.76); g.globalAlpha = a; g.lineWidth = 12; g.strokeStyle = "#c8282b"; g.strokeRect(-250, -80, 500, 160);
  g.fillStyle = "#c8282b"; g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); };
/** a lightbulb idea popping over a head (t 0..1) */
export const fxIdea = (p, t) => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.15 : 1.15 - 0.15 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36, r0 = 170, r1 = 230 + 20 * Math.sin(t * 30 + i); p.stroke([[300 + Math.cos(a) * r0, 470 + Math.sin(a) * r0], [300 + Math.cos(a) * r1, 470 + Math.sin(a) * r1]], 12, "#ffd84a"); }
  p.ell(300, 470, 120, 130, "#fff2a0", 8); p.poly(rrect(250, 580, 350, 660, 12), "#a8acb4", 7); for (const y of [605, 630]) p.stroke([[252, y], [348, y]], 5, INK);
  p.stroke([[262, 430], [282, 390]], 10, "#ffffff"); g.restore(); };
/** a front page: "EIFFEL TOWER RUSTING!" */
export const fxNews = (p) => { const g = p.g; p.poly([[40, 140], [560, 128], [570, 900], [30, 912]], "#f2ecd8", 8);
  g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 64px "DejaVu Serif", Georgia, serif`; g.fillText("PARIS DAILY", 300, 205);
  p.stroke([[70, 245], [530, 240]], 5, "#2a2014"); g.font = `900 58px "DejaVu Sans", Arial, sans-serif`; g.fillText("EIFFEL TOWER", 300, 305); g.fillText("RUSTING!", 300, 370);
  g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("Repairs too costly, says city", 300, 425);
  p.poly([[300, 470], [262, 840], [338, 840]], "#b8a890", 5); p.stroke([[285, 600], [315, 600]], 5, "#7a6a50"); p.stroke([[276, 720], [324, 720]], 5, "#7a6a50");
  for (let i = 0; i < 9; i++) { p.stroke([[80, 480 + i * 40], [230, 478 + i * 40]], 4, "#a8a090"); p.stroke([[370, 480 + i * 40], [520, 478 + i * 40]], 4, "#a8a090"); } };
/** the forged letterhead */
export const fxLetterhead = (p) => { const g = p.g; p.poly([[80, 120], [520, 110], [530, 900], [70, 910]], "#f8f4e6", 8);
  p.ell(300, 210, 52, 52, "#c8a24a", 5); g.fillStyle = "#ffffff"; g.font = `900 54px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RF", 300, 213);
  g.fillStyle = "#1e2a5a"; g.font = `bold 30px "DejaVu Serif", Georgia, serif`; g.fillText("MINISTÈRE DES POSTES", 300, 305); g.fillText("ET TÉLÉGRAPHES", 300, 342);
  p.stroke([[120, 378], [480, 374]], 3, "#1e2a5a"); g.fillStyle = "#2a2014"; g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.textAlign = "left"; g.fillText("Monsieur,", 125, 430);
  for (let i = 0; i < 7; i++) p.stroke([[125, 480 + i * 42], [i === 6 ? 330 : 475, 478 + i * 42]], 4, "#9a9488");
  p.stroke([[300, 820], [340, 790], [370, 830], [420, 800], [460, 822]], 4, "#1e2a5a"); };
/** envelopes flying out to every corner (t 0..1) */
export const fxLetters = (p, t) => { const g = p.g; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42, d = 40 + t * (260 + (i % 3) * 60), x = 300 + Math.cos(a) * d * 1.1, y = 640 + Math.sin(a) * d * 1.3, r = (i - 3) * 0.3 + t * (i % 2 ? 2 : -2), s = 0.6 + 0.6 * t;
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - t) * 3); p.poly([[-46, -30], [46, -30], [46, 30], [-46, 30]], "#f4ecd4", 5); p.stroke([[-46, -30], [0, 4], [46, -30]], 4); p.ell(0, 4, 10, 10, "#b8282b", 3); g.restore(); } };
/** the easel board: the tower, then a big red "SCRAP" (k 0..1) */
export const fxEasel = (p, k = 0) => { const g = p.g; p.poly(rrect(40, 100, 560, 860, 10), "#f6f2e4", 8);
  g.fillStyle = "#2a2014"; g.font = `bold 44px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TOUR EIFFEL", 300, 165);
  p.stroke([[300, 220], [300, 250]], 6, "#6a4a32"); p.poly([[300, 250], [226, 760], [374, 760]], null, 7);
  for (const [y, w] of [[420, 46], [600, 86], [760, 74]]) p.stroke([[300 - w, y], [300 + w, y]], 7, "#6a4a32");
  p.stroke([[226, 760], [260, 690], [340, 690], [374, 760]], 6, "#6a4a32"); g.font = `bold 34px "DejaVu Sans", Arial, sans-serif`; g.fillText("7,300 TONS", 300, 815);
  if (k > 0) fxStamp(p, k, "SCRAP", 120); };
/** a big hanging tag on a string, swinging (t 0..1 drop-in, word) */
export const fxTag = (p, t, word = "SOLD", col = "#c8282b") => { const g = p.g, k = Math.min(1, t * 4), sw = Math.sin(t * 14) * 0.16 * Math.exp(-t * 2.4);
  g.save(); g.translate(300, 60); g.rotate(sw); g.translate(0, (1 - k) * -400);
  p.stroke([[0, 0], [0, 240]], 6, "#2a2014"); p.poly([[-200, 300], [-120, 240], [120, 240], [200, 300], [200, 620], [-200, 620]], "#f8f0d8", 9); p.ell(0, 290, 18, 18, "#2a2014", 5);
  g.fillStyle = col; g.font = `900 ${word.length > 5 ? 70 : 130}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 460); g.restore(); };
/** banknotes fluttering down (t 0..1 loops) */
export const fxCash = (p, t) => { const g = p.g; for (let i = 0; i < 7; i++) { const k = (t + i / 7) % 1, x = 90 + i * 70 + Math.sin(k * 9 + i * 2) * 50, y = 120 + k * 760, r = Math.sin(k * 7 + i) * 0.9;
  g.save(); g.translate(x, y); g.rotate(r); g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(k * 11 + i))); g.globalAlpha = Math.min(1, (1 - k) * 4);
  p.poly(rrect(-46, -24, 46, 24, 4), "#9ac08a", 4); p.ell(0, 0, 14, 14, "#6a9a5a", 3); g.restore(); } };
/** coins with "F" popping up and away (t 0..1) */
export const fxCoins = (p, t) => { const g = p.g; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.4, d = t * (300 + (i % 2) * 120), x = 300 + Math.cos(a) * d, y = 700 + Math.sin(a) * d + t * t * 500;
  g.save(); g.translate(x, y); g.scale(Math.abs(Math.cos(t * 12 + i)) * 0.8 + 0.2, 1); g.globalAlpha = Math.min(1, (1 - t) * 3);
  p.ell(0, 0, 40, 40, "#f0c840", 5); g.fillStyle = "#a8801a"; g.font = `900 46px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("F", 0, 2); g.restore(); } };
