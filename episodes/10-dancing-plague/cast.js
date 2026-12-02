// ================= 10 The Dancing Plague: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces, long dresses): Frau Troffea (red dress, apron, white coif), townsfolk of 1518
// Strasbourg, two physicians in long gowns and caps, a councillor with a gold chain, three musicians (drum, pipe, fiddle),
// and a priest. Plus props and fx (music notes, the "no music" sign, heat, the prescription, dizzy stars, the saint's statue).
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
FACE.tired = { eye: ["lid", "lid"], brow: [-4, 2], mouth: "o" };
FACE.calm = { eye: ["lid", "lid"], brow: [0, 0], mouth: "smile" };
export const BB = {
  troffea: { tunic: "#8a3a32", dress: "#a8423a", skin: "#f2c8a4", style: "frau", apron: "#f4eee0", helm: "coif" },
  frau2: { tunic: "#3a5a8a", dress: "#46689a", skin: "#f0c09c", style: "frau", apron: "#efe6d0", helm: "coif" },
  frau3: { tunic: "#4a6a3a", dress: "#5a7a44", skin: "#e8b48c", style: "frau", apron: "#f2e8d4", hairTop: "#b8742e", braid: "#b8742e" },
  frau4: { tunic: "#7a5a2a", dress: "#9a7034", skin: "#f3cca8", style: "frau", apron: "#f4eee0", helm: "hood", hoodCol: "#6a3a5a" },
  man1: { tunic: "#7a5a3a", skin: "#e8b890", style: "smock", helm: "hood", hoodCol: "#4a6a3a", beard: "#6a4a2a" },
  man2: { tunic: "#a8302a", skin: "#f0c8a4", style: "doublet", slash: "#f0d060", helm: "beret", hatCol: "#1e1c22", feather: "#f4f2ec", moustache: "#5a3a22" },
  man3: { tunic: "#3a5a7a", skin: "#d8a07a", style: "smock", helm: "felt", hatCol: "#6a5a3a", hairTop: "#2a1c14" },
  man4: { tunic: "#5a6a3a", skin: "#f3c8a4", style: "doublet", slash: "#d8a03a", helm: "beret", hatCol: "#3a2a4a", feather: "#c8282b", hairTop: "#c8903a" },
  doctor: { tunic: "#2a2430", dress: "#2e2836", skin: "#f0c8a4", style: "gown", fur: "#8a6a4a", helm: "docCap", hatCol: "#1a1820", beard: "#8a8a8a" },
  doctor2: { tunic: "#6a1e2a", dress: "#7a2430", skin: "#e8b890", style: "gown", fur: "#a8804a", helm: "docCap", hatCol: "#2a1820", glasses: true, moustache: "#3a2a1e" },
  council: { tunic: "#1e3a2a", dress: "#24442e", skin: "#f0c8a4", style: "gown", fur: "#c8b088", chain: true, helm: "beret", hatCol: "#1a1820", beard: "#c8c0b0" },
  drummer: { tunic: "#c8282b", skin: "#f0c8a4", style: "motley", motley: "#f0c040", helm: "felt", hatCol: "#2a4a8a", feather: "#f0c040" },
  piper: { tunic: "#3a8a4a", skin: "#e8b890", style: "motley", motley: "#f4e8c8", helm: "hood", hoodCol: "#c8282b", hairTop: "#6a3a1e" },
  fiddler: { tunic: "#2a4a8a", skin: "#f3c8a4", style: "motley", motley: "#e8642a", helm: "beret", hatCol: "#6a2a5a", feather: "#f4f2ec", moustache: "#2a1c14" },
  priest: { tunic: "#1e1c22", dress: "#24222a", skin: "#f0c8a4", style: "priest", tonsure: "#8a6a4a" },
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

/** a person of 1518 Strasbourg. opts as romanFront plus redShoes, hold / hold2 { side, item, ... } */
export const bbPerson = (p, key, opts = {}) => {
  const O = typeof key === "string" ? BB[key] : key;
  const R = opts.R ?? "hang", L = opts.L ?? "hang";
  romanFront(p, O, { ...opts, L, R });
  const G = bbGeo(O, opts), { H, W, HH, u, cx, hc, chin, torsoBot, Ta, tcx, tp, sole } = G, light = opts.light ?? rad(-120);
  const armCol = mix(O.tunic, INK, 0.5);
  // red shoes over the feet
  if (opts.redShoes) for (const side of [-1, 1]) { const up = opts.step ? Math.max(0, Math.sin(Math.PI * 2 * (opts.step + (side > 0 ? 0.5 : 0)))) * 30 : 0, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.poly([[fx - side * 5 * u, fy - 5 * u], [fx + side * 15 * u, fy - 3 * u], [fx + side * 16 * u, fy + 4 * u], [fx - side * 5 * u, fy + 5 * u]], "#d8202a", 2 * u); }
  // ---- clothes on the torso ----
  p.rot = G.bodyRot;
  p.clip(tp, () => {
    const beltY = torsoBot - 0.24 * HH;
    p.clip([[0, beltY - 0.06 * HH], [600, beltY - 0.06 * HH], [600, beltY + 0.06 * HH], [0, beltY + 0.06 * HH]], () => p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light));
    const top = chin + 0.02 * HH;
    if (O.style === "frau") {  // a laced bodice over a white chemise
      p.poly([[tcx - 0.34 * Ta, top], [tcx + 0.34 * Ta, top], [tcx + 0.2 * Ta, chin + 0.2 * HH], [tcx - 0.2 * Ta, chin + 0.2 * HH]], "#f6f0e2", 1.2 * u);
      const bod = [[tcx - 0.5 * Ta, chin + 0.2 * HH], [tcx + 0.5 * Ta, chin + 0.2 * HH], [tcx + 0.42 * Ta, torsoBot], [tcx - 0.42 * Ta, torsoBot]];
      p.poly(bod, mix(O.tunic, INK, 0.25), 1.4 * u); for (let i = 0; i < 4; i++) { const y = chin + (0.28 + i * 0.12) * HH; p.stroke([[tcx - 6 * u, y], [tcx + 6 * u, y + 5 * u]], 1.2 * u, "#f4eee0"); p.stroke([[tcx + 6 * u, y], [tcx - 6 * u, y + 5 * u]], 1.2 * u, "#f4eee0"); }
    } else if (O.style === "smock") {  // a plain tunic with a rope belt
      p.ell(tcx, top + 2 * u, 0.3 * Ta, 0.05 * HH, mix(O.tunic, INK, 0.25), 1 * u);
      const by = torsoBot - 0.22 * HH; p.band([[0, by], [600, by]], "#c8a870", 0.05 * HH, 1 * u); p.stroke([[tcx + 0.3 * Ta, by], [tcx + 0.34 * Ta, by + 0.2 * HH]], 2 * u, "#c8a870");
    } else if (O.style === "doublet" || O.style === "motley") {  // a slashed doublet, or a musician's two-coloured coat
      if (O.style === "motley") p.clip([[tcx, 0], [600, 0], [600, 1000], [tcx, 1000]], () => p.gradFill(tp, O.motley, mul(O.motley, SH_CLOTH), light));
      else for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) p.ell(tcx + i * 0.3 * Ta, chin + (0.25 + j * 0.2) * HH, 2.2 * u, 6 * u, O.slash, 0.8 * u);
      for (let i = 0; i < 4; i++) p.ell(tcx, chin + (0.16 + i * 0.15) * HH, 2 * u, 2 * u, "#e8d8a8", 0.6 * u);
      const by = torsoBot - 0.22 * HH; p.band([[0, by], [600, by]], "#3a2416", 0.07 * HH, 1 * u); p.poly(rrect(tcx - 5 * u, by - 0.035 * HH, tcx + 5 * u, by + 0.035 * HH, 1 * u), "#c8a24a", 0.8 * u);
    } else if (O.style === "gown" || O.style === "priest") {
      if (O.style === "priest") { p.poly([[tcx - 0.5 * Ta, top], [tcx + 0.5 * Ta, top], [tcx + 0.42 * Ta, chin + 0.5 * HH], [tcx - 0.42 * Ta, chin + 0.5 * HH]], "#f6f4ee", 1.4 * u); p.poly(rrect(tcx - 0.1 * Ta, chin + 0.04 * HH, tcx + 0.1 * Ta, chin + 0.46 * HH, 1 * u), "#c8282b", 0.8 * u); }
      else for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * Ta, top], [tcx + s * 0.36 * Ta, torsoBot + 0.3 * HH]], O.fur, 0.12 * HH, 1.2 * u);
    }
  });
  if (O.chain) { const y = chin + 0.14 * HH; p.stroke(curve([tcx - 0.42 * Ta, chin + 0.02 * HH], [tcx, chin + 0.36 * HH], [tcx + 0.42 * Ta, chin + 0.02 * HH]), 3 * u, "#e0b24a"); p.ell(tcx, chin + 0.3 * HH, 6 * u, 6 * u, "#e8c050", 1.2 * u); }
  if (O.style === "gown") p.poly([[tcx - 0.5 * Ta, chin - 0.03 * HH], [tcx + 0.5 * Ta, chin - 0.03 * HH], [tcx + 0.44 * Ta, chin + 0.09 * HH], [tcx - 0.44 * Ta, chin + 0.09 * HH]], O.fur, 1.4 * u);
  if (O.apron) { const ap = [[tcx - 0.3 * W, torsoBot - 0.1 * HH], [tcx + 0.3 * W, torsoBot - 0.1 * HH], [tcx + 0.34 * W, sole - 0.6 * HH], [tcx - 0.34 * W, sole - 0.6 * HH]]; p.poly(ap, O.apron, 1.6 * u); p.band([[tcx - 0.42 * W, torsoBot - 0.1 * HH], [tcx + 0.42 * W, torsoBot - 0.1 * HH]], O.apron, 0.04 * HH, 1 * u); }
  // front arms go back on top of the clothes
  for (const [side, pose] of [[-1, L], [1, R]]) if (BB_FRONT.includes(pose)) {
    const pts = bbArm(G, side, pose, opts); p.stroke(curve(pts[0], pts[1], pts[2]), 5.2 * u, armCol); p.dot(pts[2][0], pts[2][1], 5.5 * u);
  }
  // ---- head: hair, glasses, hats ----
  p.rot = G.headRot;
  const fx = G.fx;
  if (opts.flush) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, opts.flush) * 0.75; for (const s of [-1, 1]) p.ell(fx + s * 0.56 * H.a, hc + 0.3 * H.b, 0.2 * H.a, 0.12 * H.b, "#f0607a", 0); g.restore(); }
  if (O.glasses) {
    for (const s of [-1, 1]) { p.ell(fx + s * 13 * u, hc, 10 * u, 9 * u, "rgba(210,235,255,0.22)", 2 * u); p.stroke([[fx + s * 13 * u - 5 * u, hc - 4 * u], [fx + s * 13 * u - 1 * u, hc - 6 * u]], 1.4 * u, "#ffffff"); }
    p.stroke([[fx - 2.5 * u, hc - 1.5 * u], [fx, hc - 3 * u], [fx + 2.5 * u, hc - 1.5 * u]], 2 * u);
  }
  if (O.braid) for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) p.ell(cx + s * 0.95 * H.a, hc + (0.1 + i * 0.22) * H.b, 0.13 * H.a, 0.14 * H.b, O.braid, 1.4 * u); }
  if (O.tonsure) { for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.2 * H.b, 0.16 * H.a, 0.32 * H.b, O.tonsure, 1.6 * u); p.stroke(ellPts(cx, hc - 0.05 * HH, H.a * 1.0, H.b * 1.02, 195, 345, 0, 18), 7 * u, O.tonsure); }
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
  if (O.helm && opts.hat !== false) hat(p, cx + 2 * u * G.facing, G.crown, hc, H, HH, W, u, O.helm, light, O);
  p.rot = null;
  // ---- things in the hands ----
  for (const [h, def] of [[opts.hold, 1], [opts.hold2, -1]]) if (h) {
    const side = h.side ?? def, pose = side > 0 ? R : L, [hx, hy] = bbArm(G, side, pose, opts)[2];
    p.rot = G.bodyRot; bbItem(p, h.item, hx, hy, u, h, side, G); p.dot(hx, hy, 5.5 * u); p.rot = null;
  }
};
const bbItem = (p, item, x, y, u, h, side, G) => {
  if (item === "drum") { const dx = G.tcx, dy = G.torsoBot - 0.05 * G.HH; p.poly(rrect(dx - 30 * u, dy - 22 * u, dx + 30 * u, dy + 22 * u, 4 * u), "#c8282b", 1.8 * u);
    p.ell(dx, dy - 22 * u, 30 * u, 7 * u, "#f4ecd8", 1.6 * u); for (let i = -2; i <= 2; i++) p.stroke([[dx + i * 12 * u, dy - 18 * u], [dx + (i + 0.5) * 12 * u, dy + 20 * u]], 1.2 * u, "#f0c040");
    p.stroke([[x, y], [x - side * 6 * u, y + 30 * u]], 2.6 * u, "#6a4228"); }
  else if (item === "stick") p.stroke([[x, y], [x + side * 8 * u, y + 28 * u]], 2.6 * u, "#6a4228");
  else if (item === "pipe") { const mx = G.fx, my = G.hc + 0.45 * G.H.b; p.stroke([[mx, my], [x + side * 4 * u, y + 30 * u]], 4.2 * u, "#c89a5a"); for (let i = 1; i < 4; i++) { const t = 0.3 + i * 0.15; p.dot(mx + (x + side * 4 * u - mx) * t, my + (y + 30 * u - my) * t, 1.6 * u, "#3a2416"); } }
  else if (item === "fiddle") { const fx = G.tcx - side * 0.2 * G.Ta, fy = G.chin + 0.25 * G.HH; p.ell(fx, fy, 16 * u, 24 * u, "#a8582a", 1.6 * u, 0, 360, side * 30); p.stroke([[fx, fy], [fx - side * 30 * u, fy - 30 * u]], 4 * u, "#5a2e16");
    p.stroke([[x - side * 30 * u, y - 20 * u], [x + side * 34 * u, y + 24 * u]], 1.6 * u, "#e8d8b0"); }
  else if (item === "scroll") { p.poly([[x - 16 * u, y - 40 * u], [x + 16 * u, y - 40 * u], [x + 16 * u, y + 6 * u], [x - 16 * u, y + 6 * u]], "#f2e6c4", 1.4 * u); for (const yy of [y - 40 * u, y + 6 * u]) p.ell(x, yy, 18 * u, 4 * u, "#d8c898", 1.2 * u);
    for (let i = 0; i < 4; i++) p.stroke([[x - 10 * u, y - 30 * u + i * 8 * u], [x + 10 * u, y - 30 * u + i * 8 * u]], 1 * u, "#6a5a4a"); }
  else if (item === "shoes") { for (const s of [-1, 1]) p.poly([[x + s * 2 * u, y - 4 * u], [x + s * 22 * u, y - 2 * u], [x + s * 23 * u, y + 7 * u], [x + s * 2 * u, y + 8 * u]], "#d8202a", 1.4 * u); }
  else if (item === "hammer") { p.stroke([[x, y + 6 * u], [x + side * 6 * u, y - 30 * u]], 3 * u, "#6a4228"); p.poly(rrect(x + side * 6 * u - 10 * u, y - 38 * u, x + side * 6 * u + 10 * u, y - 28 * u, 1 * u), "#6a6a72", 1.2 * u); }
  else if (item === "cross") { p.stroke([[x, y + 10 * u], [x, y - 24 * u]], 2.6 * u, "#d8b050"); p.stroke([[x - 9 * u, y - 14 * u], [x + 9 * u, y - 14 * u]], 2.6 * u, "#d8b050"); }
};

/** hats: "coif" (white headcloth), "hood", "beret" (flat bonnet, feather), "felt" (brimmed), "docCap" (physician's round cap) */
const hat = (p, cx, crown, hc, H, HH, W, u, kind, light, O) => {
  if (kind === "coif") { const col = "#f6f2e8"; const pts = [...ellPts(cx, hc - 0.02 * HH, H.a * 1.12, H.b * 1.12, 180, 360, 0, 20), [cx + H.a * 1.1, hc + 0.3 * H.b], [cx + H.a * 0.88, hc + 0.36 * H.b], [cx + H.a * 0.92, hc - 0.1 * H.b], [cx - H.a * 0.92, hc - 0.1 * H.b], [cx - H.a * 0.88, hc + 0.36 * H.b], [cx - H.a * 1.1, hc + 0.3 * H.b]];
    p.poly(pts, col, 1.8 * u); p.stroke(ellPts(cx, hc - 0.02 * HH, H.a * 0.96, H.b * 0.96, 200, 340, 0, 14), 1.2 * u, "#d8d0c0"); return; }
  if (kind === "hood") { const col = O.hoodCol || "#4a6a3a";
    const outer = ellPts(cx, hc - 0.03 * HH, H.a * 1.18, H.b * 1.16, 180, 360, 0, 20), inner = ellPts(cx, hc + 0.02 * HH, H.a * 0.9, H.b * 0.92, 360, 180, 0, 20);
    for (const s of [-1, 1]) p.poly([[cx + s * H.a * 1.18, hc - 0.03 * HH], [cx + s * H.a * 1.3, hc + 1.1 * H.b], [cx + s * H.a * 0.55, hc + 1.15 * H.b], [cx + s * H.a * 0.9, hc + 0.4 * H.b], [cx + s * H.a * 0.9, hc + 0.02 * HH]], col, 1.8 * u);
    p.poly([...outer, ...inner], col, 1.8 * u);
    p.band([[cx + H.a * 0.7, crown + 0.04 * HH], [cx + H.a * 1.5, crown + 0.02 * HH], [cx + H.a * 1.9, crown + 0.2 * HH]], col, 0.05 * HH, 1.2 * u); return; }
  if (kind === "beret") { const by = crown + 0.14 * HH, col = O.hatCol || "#1e1c22";
    p.ell(cx + 0.06 * W, by - 0.06 * HH, 0.66 * W, 0.12 * HH, col, 1.8 * u, 0, 360, -6); p.ell(cx + 0.04 * W, by - 0.02 * HH, 0.5 * W, 0.06 * HH, mix(col, "#ffffff", 0.12), 1.2 * u, 0, 360, -6);
    if (O.feather) p.poly([[cx + 0.3 * W, by - 0.12 * HH], [cx + 0.7 * W, by - 0.5 * HH], [cx + 0.78 * W, by - 0.42 * HH], [cx + 0.42 * W, by - 0.08 * HH]], O.feather, 1.2 * u); return; }
  if (kind === "felt") { const by = crown + 0.16 * HH, col = O.hatCol || "#6a5a3a";
    p.ell(cx, by + 2 * u, 0.74 * W, 0.08 * HH, col, 1.8 * u); const body = [[cx - 0.42 * W, by], [cx - 0.3 * W, by - 0.34 * HH], [cx + 0.3 * W, by - 0.34 * HH], [cx + 0.42 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.42 * W, 0.4); p.poly(body, null, 1.8 * u);
    if (O.feather) p.poly([[cx + 0.3 * W, by - 0.1 * HH], [cx + 0.66 * W, by - 0.6 * HH], [cx + 0.74 * W, by - 0.52 * HH], [cx + 0.4 * W, by - 0.04 * HH]], O.feather, 1.2 * u); return; }
  if (kind === "docCap") { const by = crown + 0.18 * HH, col = O.hatCol || "#1a1820";
    const body = [[cx - 0.5 * W, by], ...ellPts(cx, by, 0.5 * W, 0.4 * HH, 180, 360, 0, 18)]; p.shadedFill(body, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.band([[cx - 0.52 * W, by - 0.03 * HH], [cx + 0.52 * W, by - 0.03 * HH]], mix(col, "#ffffff", 0.15), 0.07 * HH, 1.2 * u); }
};

// ---------------- fx ----------------
/** a puff of dust (k 0..1) */
export const fxDustPuff = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 5; i++) p.ell(300 + (i - 2) * 60 * (0.6 + k), 820 - k * 80 - (i % 2) * 40, 60 + 60 * k, 50 + 40 * k, "#e8e2d4", 8); g.restore(); };
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
export const fxSweat = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, s = i % 2 ? 1 : -1, x = 300 + s * (40 + k * 200), y = 420 - k * 120 + k * k * 260;
  p.g.save(); p.g.globalAlpha = 1 - k * 0.6; p.poly([[x, y - 46], [x + 24, y], [x, y + 18], [x - 24, y]], "#bfe6ff", 7); p.g.restore(); } };
/** big "?" popping (t 0..1) */
export const fxQuery = (p, t) => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.15 : 1.15 - 0.15 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 520); g.scale(s, s); g.rotate(-0.12 + Math.sin(t * 16) * 0.05); g.font = `900 420px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 30; g.strokeStyle = INK; g.strokeText("?", 0, 0); g.fillStyle = "#ffd84a"; g.fillText("?", 0, 0); g.restore(); };
/** music notes streaming up and out (t 0..1 loops) */
export const fxMusic = (p, t, col = "#ffd84a") => { const g = p.g; for (let i = 0; i < 6; i++) { const k = (t + i / 6) % 1, x = 300 + Math.sin(k * 7 + i * 1.7) * (80 + k * 160), y = 820 - k * 700, s = 0.6 + 0.5 * Math.sin(k * Math.PI);
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(k * 9 + i) * 0.4); g.globalAlpha = Math.sin(k * Math.PI);
  if (i % 2) { p.ell(-20, 30, 26, 19, i % 3 ? col : "#ff7a9a", 6, 0, 360, -20); p.stroke([[4, 24], [4, -60]], 7); p.poly([[4, -60], [40, -40], [40, -24], [4, -44]], INK, 0); }
  else { p.ell(-34, 34, 22, 16, col, 6, 0, 360, -20); p.ell(30, 20, 22, 16, col, 6, 0, 360, -20); p.stroke([[-14, 28], [-14, -50]], 7); p.stroke([[50, 14], [50, -64]], 7); p.band([[-14, -50], [50, -64]], INK, 14, 0); }
  g.restore(); } };
/** the council's notice: a crossed-out note on a board (t 0..1 slam in) */
export const fxBanSign = (p, t = 1) => { const g = p.g, k = t < 0.15 ? 1.8 - 5.3 * t : 1;
  g.save(); g.translate(300, 500); g.scale(k, k); g.rotate(-0.05); g.translate(-300, -500);
  p.poly(rrect(60, 230, 540, 770, 14), "#c89a5a", 9); p.poly(rrect(84, 254, 516, 746, 8), "#f2e6c4", 5);
  p.ell(300, 440, 140, 140, null, 26, 0, 360); g.strokeStyle = "#c8282b"; g.lineWidth = 30; g.beginPath(); g.arc(300, 440, 140, 0, 7); g.stroke();
  p.ell(266, 490, 44, 32, INK, 0, 0, 360, -20); p.stroke([[306, 480], [306, 340]], 14); p.poly([[306, 340], [366, 372], [366, 398], [306, 366]], INK, 0);
  g.strokeStyle = "#c8282b"; g.lineWidth = 30; g.beginPath(); g.moveTo(200, 340); g.lineTo(400, 540); g.stroke();
  g.fillStyle = "#3a2416"; g.font = `bold 44px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BY ORDER OF", 300, 638); g.fillText("THE COUNCIL", 300, 690);
  for (const [x, y] of [[100, 270], [500, 270], [100, 730], [500, 730]]) p.dot(x, y, 9, "#5a5a62"); g.restore(); };
/** heat rising: wavy red lines and little flames over a head (t 0..1 loops) */
export const fxHeat = (p, t) => { const g = p.g; for (let i = 0; i < 5; i++) { const x = 160 + i * 70, k = (t + i * 0.2) % 1; g.save(); g.globalAlpha = Math.sin(k * Math.PI);
  const pts = []; for (let j = 0; j <= 8; j++) { const yy = 760 - k * 300 - j * 30; pts.push([x + Math.sin(j * 1.2 + t * 12 + i) * 18, yy]); } p.stroke(pts, 12, "#ff5a3a"); g.restore(); }
  for (const [x, s] of [[230, 1], [370, 0.8]]) { const fl = 1 + 0.15 * Math.sin(t * 30 + x); p.poly([[x - 40 * s, 420], [x - 10 * s, 330 - 40 * s * fl], [x, 380], [x + 20 * s, 300 - 50 * s * fl], [x + 42 * s, 420]], "#ff8a2a", 6); p.poly([[x - 20 * s, 420], [x, 370 - 20 * s * fl], [x + 22 * s, 420]], "#ffd84a", 0); } };
/** the physicians' prescription (k 0..1 unroll) */
export const fxRx = (p, k = 1) => { const g = p.g, h = 180 + 520 * k; p.poly([[110, 160], [490, 160], [490, 160 + h], [110, 160 + h]], "#f2e6c4", 8);
  p.ell(300, 160, 200, 26, "#d8c898", 7); p.ell(300, 160 + h, 200, 26, "#d8c898", 7);
  g.save(); g.beginPath(); g.rect(110, 186, 380, h - 26); g.clip(); g.fillStyle = "#3a2416"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `italic bold 64px "DejaVu Serif", Georgia, serif`; g.fillText("Rx", 300, 250); g.font = `bold 46px "DejaVu Serif", Georgia, serif`; g.fillText("DANCE", 300, 380); g.fillText("IT", 300, 440); g.fillText("OUT", 300, 500);
  g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("day and night", 300, 580); p.stroke([[200, 650], [250, 620], [290, 660], [340, 625], [400, 650]], 4, "#3a2416"); g.restore(); };
/** dizzy stars circling a head (t 0..1 loops) */
export const fxDizzy = (p, t) => { for (let i = 0; i < 4; i++) { const a = t * Math.PI * 2 + i * Math.PI / 2, x = 300 + Math.cos(a) * 180, y = 500 + Math.sin(a) * 50, r = 34 + 8 * Math.sin(a);
  p.poly(Array.from({ length: 10 }, (_, j) => { const b = j * Math.PI / 5 - Math.PI / 2, rr = j % 2 ? r * 0.45 : r; return [x + Math.cos(b) * rr, y + Math.sin(b) * rr]; }), "#ffd84a", 5); } };
/** the saint's carved, painted wooden statue on its pedestal (halo glows with g 0..1) */
export const fxStatue = (p, g0 = 0) => { const g = p.g;
  if (g0 > 0) { g.save(); g.globalAlpha = 0.35 * g0; p.ell(300, 230, 150 + 30 * g0, 150 + 30 * g0, "#fff2a0", 0); g.restore(); }
  p.ell(300, 230, 96, 96, "#e8c050", 7); p.ell(300, 240, 66, 74, "#e8c49c", 7);
  for (const s of [-1, 1]) p.ell(300 + s * 24, 236, 7, 9, INK, 0); p.stroke([[282, 272], [300, 280], [318, 272]], 5);
  p.poly([[250, 300], [350, 300], [400, 880], [200, 880]], "#3a6ab8", 8); p.poly([[264, 300], [336, 300], [318, 880], [282, 880]], "#c8282b", 6);
  p.stroke([[350, 420], [420, 300]], 10, "#6a8a3a"); for (let i = 0; i < 5; i++) p.stroke([[420 - i * 12, 300 + i * 22], [440 - i * 6, 290 + i * 22]], 6, "#6a8a3a");
  p.poly(rrect(170, 870, 430, 960, 6), "#8a6a4a", 7); g.fillStyle = "#f2e6c4"; g.font = `bold 38px "DejaVu Serif", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("S. VITUS", 300, 916); };
