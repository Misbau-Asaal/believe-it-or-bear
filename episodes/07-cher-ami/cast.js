// ================= 07 Cher Ami: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces) with 1918 dress: doughboys in olive drab and Brodie helmets, Major Whittlesey
// (glasses, Sam Browne belt), artillery gunners, a pigeon handler, German soldiers in field grey and Stahlhelm, a French
// general in horizon blue and kepi, and a 2021 lab scientist. Plus the pigeon (front card and flying side card) and fx.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.grim = { eye: ["lid", "lid"], brow: [4, -1], mouth: "dash" };
export const BB = {
  major: { tunic: "#6b6a3e", skin: "#f3d3b6", style: "ww1", officer: true, helm: "brodie", sides: "#5a4232", glasses: true },
  dough1: { tunic: "#6e6c40", skin: "#f5c9a0", style: "ww1", helm: "brodie", sides: "#3a2a22" },
  dough2: { tunic: "#66643a", skin: "#c99067", style: "ww1", helm: "brodie", sides: "#2b211c" },
  dough3: { tunic: "#72703f", skin: "#ffe2c2", style: "ww1", helm: "brodie", sides: "#c8a060", moustache: "#a8804a" },
  dough4: { tunic: "#6a6a3c", skin: "#8a5a3c", style: "ww1", helm: "brodie", sides: "#1c1612" },
  gunner: { tunic: "#6e6c40", skin: "#f5c9a0", style: "ww1", helm: "brodie", sides: "#6a4a32", moustache: "#6a4a32", stout: true },
  handler: { tunic: "#6b6a3e", skin: "#e8b48a", style: "ww1", helm: "cap", sides: "#4a3226" },
  german: { tunic: "#6c6f62", skin: "#f0d0b0", style: "feldgrau", helm: "stahl", sides: "#8a6a4a" },
  general: { tunic: "#6f87a8", skin: "#f3d3b6", style: "horizon", helm: "kepi", sides: "#d8d4cc", moustache: "#e8e4dc", stout: true },
  scientist: { tunic: "#f6f6f2", skin: "#c99067", style: "labcoat", sides: "#1c1612", glasses: true, hairTop: "#1c1612" },
};
const bbRng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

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
/** where a person's hand is, in card design units (for chains and props placed in the world) */
export const bbHand = (key, side, pose, opts = {}) => { const O = typeof key === "string" ? BB[key] : key; return bbArm(bbGeo(O, opts), side, pose, opts)[2]; };


/** a 1918 person. opts as romanFront plus hold { side: -1|1, item: 'purse'|'magnifier'|'book'|'books'|'chain'|'quill'|'paper', t } */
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
    if (O.style === "byron") {
      p.poly([[tcx - 0.36 * Ta, top], [tcx + 0.36 * Ta, top], [tcx + 0.22 * Ta, chin + 0.66 * HH], [tcx - 0.22 * Ta, chin + 0.66 * HH]], "#d9b456", 1.4 * u);   // waistcoat
      p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx, chin + 0.36 * HH]], "#fbf7ee", 1.4 * u);                                                  // open shirt
      for (const k of [0.46, 0.56]) p.ell(tcx, chin + k * HH, 2.2 * u, 2.2 * u, "#8a6a2a", 0.8 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.36 * Ta, top - 1 * u], [tcx + s * 0.66 * Ta, top + 3 * u], [tcx + s * 0.24 * Ta, chin + 0.68 * HH]], mix(O.tunic, "#ffffff", 0.1), 1.6 * u); // lapels
      p.stroke([[tcx, chin + 0.68 * HH], [tcx, torsoBot + 0.2 * HH]], 1.4 * u);
    } else if (O.style === "gown") {
      p.poly([[tcx - 0.24 * Ta, top], [tcx + 0.24 * Ta, top], [tcx + 0.3 * Ta, torsoBot + 0.2 * HH], [tcx - 0.3 * Ta, torsoBot + 0.2 * HH]], O.vest, 1.4 * u);
      p.poly([[tcx - 0.2 * Ta, top], [tcx + 0.2 * Ta, top], [tcx, chin + 0.2 * HH]], "#f6f2e8", 1.2 * u);
      for (let i = 0; i < 3; i++) p.ell(tcx, chin + (0.32 + i * 0.16) * HH, 2.2 * u, 2.2 * u, mix(O.vest, "#d8c090", 0.5), 0.8 * u);
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.25 * Ta, top], [tcx + s * 0.32 * Ta, torsoBot + 0.2 * HH]], 2 * u, "#4a4652");
    } else if (O.style === "uniform") {   // dress coat over a white waistcoat, lapels, gold buttons (marshal: gold embroidery)
      p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx + 0.26 * Ta, torsoBot + 0.2 * HH], [tcx - 0.26 * Ta, torsoBot + 0.2 * HH]], O.vest, 1.4 * u);
      for (let i = 0; i < 4; i++) p.ell(tcx, chin + (0.24 + i * 0.15) * HH, 1.8 * u, 1.8 * u, "#c8c0a8", 0.6 * u);
      for (const s of [-1, 1]) {
        const lap = [[tcx + s * 0.3 * Ta, top], [tcx + s * 0.64 * Ta, top + 2 * u], [tcx + s * 0.52 * Ta, chin + 0.64 * HH], [tcx + s * 0.27 * Ta, chin + 0.68 * HH]];
        p.poly(lap, O.lapel || O.tunic, 1.4 * u);
        if (O.braid) p.stroke(lap.map(([x, y], i) => [x - s * 2 * u, y + (i % 2 ? 2 : -2) * u]), 2.4 * u, "#e0b24a");
        for (let i = 0; i < 4; i++) p.ell(tcx + s * 0.44 * Ta, chin + (0.12 + i * 0.14) * HH, 2.4 * u, 2.4 * u, "#e8c050", 0.8 * u);
      }
    } else if (O.style === "coat") {      // a hunting coat over a coloured waistcoat
      p.poly([[tcx - 0.32 * Ta, top], [tcx + 0.32 * Ta, top], [tcx + 0.22 * Ta, torsoBot + 0.1 * HH], [tcx - 0.22 * Ta, torsoBot + 0.1 * HH]], O.vest, 1.4 * u);
      for (let i = 0; i < 4; i++) p.ell(tcx, chin + (0.24 + i * 0.15) * HH, 2 * u, 2 * u, "#e8c050", 0.8 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.32 * Ta, top - 1 * u], [tcx + s * 0.6 * Ta, top + 3 * u], [tcx + s * 0.24 * Ta, chin + 0.62 * HH]], mix(O.tunic, INK, 0.25), 1.6 * u);
      p.poly([[tcx - 0.22 * Ta, top], [tcx + 0.22 * Ta, top], [tcx, chin + 0.16 * HH]], "#f6f2e8", 1.2 * u);
    } else if (O.style === "smock") {     // a farmer's smock: gathered front panel and a red neckerchief
      const pan = [[tcx - 0.42 * Ta, top + 0.04 * HH], [tcx + 0.42 * Ta, top + 0.04 * HH], [tcx + 0.42 * Ta, chin + 0.5 * HH], [tcx - 0.42 * Ta, chin + 0.5 * HH]];
      p.poly(pan, mix(O.tunic, "#ffffff", 0.25), 1.2 * u);
      for (let i = -4; i <= 4; i++) p.stroke([[tcx + i * 0.09 * Ta, top + 0.06 * HH], [tcx + i * 0.09 * Ta + 1.5 * u, chin + 0.27 * HH], [tcx + i * 0.09 * Ta, chin + 0.48 * HH]], 1 * u, mix(O.tunic, INK, 0.3));
    } else if (O.style === "showman") {
      const vest = [[tcx - 0.34 * Ta, top], [tcx + 0.34 * Ta, top], [tcx + 0.3 * Ta, torsoBot + 0.1 * HH], [tcx - 0.3 * Ta, torsoBot + 0.1 * HH]];
      p.poly(vest, O.vest, 1.4 * u); p.clip(vest, () => { for (let i = -3; i <= 3; i++) p.stroke([[tcx + i * 0.11 * Ta, top], [tcx + i * 0.11 * Ta, torsoBot + 0.2 * HH]], 2.4 * u, "#c8323a"); });
      p.poly(vest, null, 1.4 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.34 * Ta, top - 1 * u], [tcx + s * 0.62 * Ta, top + 3 * u], [tcx + s * 0.3 * Ta, chin + 0.55 * HH]], mix(O.tunic, INK, 0.2), 1.6 * u);
      p.stroke([[tcx - 0.36 * Ta, chin + 0.52 * HH], [tcx - 0.05 * Ta, chin + 0.46 * HH], [tcx + 0.3 * Ta, chin + 0.56 * HH]], 1.6 * u, "#e0b24a");  // watch chain
    } else if (O.style === "ww1" || O.style === "feldgrau" || O.style === "horizon") {   // high-collared tunic, four pockets, buttons, belt
      const dk = mix(O.tunic, INK, 0.3), btn = O.style === "feldgrau" ? "#9a9a92" : O.style === "horizon" ? "#d8c070" : "#8a7a4a";
      p.stroke([[tcx, top], [tcx, torsoBot + 0.2 * HH]], 1.4 * u, dk);
      for (let i = 0; i < 4; i++) p.ell(tcx + 3 * u, chin + (0.14 + i * 0.16) * HH, 2.2 * u, 2.2 * u, btn, 0.8 * u);
      for (const s of [-1, 1]) for (const [y0, h] of [[0.16, 0.2], [0.5, 0.24]]) {
        const x0 = tcx + s * 0.18 * Ta, x1 = tcx + s * 0.62 * Ta, y = chin + y0 * HH;
        p.poly([[x0, y], [x1, y], [x1, y + h * HH], [x0, y + h * HH]], mix(O.tunic, INK, 0.08), 1.1 * u);
        p.poly([[x0 - s * 1 * u, y - 1 * u], [x1 + s * 1 * u, y - 1 * u], [(x0 + x1) / 2, y + 0.08 * HH]], mix(O.tunic, INK, 0.12), 1.1 * u);
      }
      const by = torsoBot - 0.24 * HH, belt = O.style === "ww1" ? (O.officer ? "#6a3f22" : "#b8a272") : O.style === "feldgrau" ? "#2a2622" : "#6a3f22";
      p.band([[0, by], [600, by]], belt, 0.09 * HH, 1.2 * u);
      if (!O.officer && O.style === "ww1") for (let i = -3; i <= 3; i++) if (i) p.poly(rrect(tcx + i * 0.26 * Ta - 4 * u, by - 0.035 * HH, tcx + i * 0.26 * Ta + 4 * u, by + 0.045 * HH, 1 * u), mix(belt, INK, 0.12), 0.8 * u);
      p.poly(rrect(tcx - 6 * u, by - 0.04 * HH, tcx + 6 * u, by + 0.04 * HH, 1 * u), O.officer || O.style !== "ww1" ? "#c8a24a" : "#8a7a4a", 1 * u);
      if (O.officer) p.band([[tcx - 0.8 * Ta, chin + 0.02 * HH], [tcx + 0.7 * Ta, by]], "#6a3f22", 0.05 * HH, 1 * u);   // Sam Browne strap
    } else if (O.style === "labcoat") {
      p.poly([[tcx - 0.3 * Ta, top], [tcx + 0.3 * Ta, top], [tcx + 0.2 * Ta, torsoBot + 0.2 * HH], [tcx - 0.2 * Ta, torsoBot + 0.2 * HH]], "#5a8ac8", 1.4 * u);
      p.poly([[tcx - 0.06 * Ta, top + 2 * u], [tcx + 0.06 * Ta, top + 2 * u], [tcx + 0.05 * Ta, chin + 0.5 * HH], [tcx, chin + 0.56 * HH], [tcx - 0.05 * Ta, chin + 0.5 * HH]], "#2a3a6a", 1 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.3 * Ta, top - 1 * u], [tcx + s * 0.62 * Ta, top + 3 * u], [tcx + s * 0.24 * Ta, chin + 0.62 * HH]], "#e8e8e2", 1.6 * u);
      p.poly(rrect(tcx + 0.3 * Ta, chin + 0.2 * HH, tcx + 0.62 * Ta, chin + 0.34 * HH, 1 * u), "#ececE6", 1 * u); p.stroke([[tcx + 0.4 * Ta, chin + 0.17 * HH], [tcx + 0.42 * Ta, chin + 0.26 * HH]], 1.6 * u, "#2a5ab8");
    }
  });
  const bandsAt = chin + 0.01 * HH;
  if (O.bands) for (const s of [-1, 1]) p.poly([[tcx + s * 1 * u, bandsAt], [tcx + s * 6.5 * u, bandsAt], [tcx + s * 7.5 * u, chin + 0.17 * HH], [tcx + s * 1.5 * u, chin + 0.17 * HH]], "#fbfaf4", 1.2 * u);
  if (O.style === "byron") { // the loose black neck ribbon
    const y = chin + 0.05 * HH; p.poly([[tcx, y], [tcx - 9 * u, y - 4 * u], [tcx - 8 * u, y + 5 * u]], "#1c1820", 1 * u); p.poly([[tcx, y], [tcx + 9 * u, y - 3 * u], [tcx + 8 * u, y + 6 * u]], "#1c1820", 1 * u);
    p.stroke([[tcx - 1 * u, y + 2 * u], [tcx - 4 * u, y + 0.16 * HH]], 2.2 * u, "#1c1820"); p.stroke([[tcx + 1 * u, y + 2 * u], [tcx + 5 * u, y + 0.14 * HH]], 2.2 * u, "#1c1820");
    for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin - 0.02 * HH], [tcx + s * 0.42 * Ta, chin - 0.04 * HH], [tcx + s * 0.3 * Ta, chin + 0.12 * HH]], "#fbf7ee", 1.4 * u); // collar points
  }
  if (O.style === "uniform") {
    p.poly([[tcx - 0.36 * Ta, chin - 0.03 * HH], [tcx + 0.36 * Ta, chin - 0.03 * HH], [tcx + 0.32 * Ta, chin + 0.07 * HH], [tcx - 0.32 * Ta, chin + 0.07 * HH]], O.collar, 1.4 * u);
    p.poly([[tcx - 0.12 * Ta, chin + 0.03 * HH], [tcx + 0.12 * Ta, chin + 0.03 * HH], [tcx, chin + 0.16 * HH]], "#f6f2e8", 1 * u);
    if (O.epau) for (const s of [-1, 1]) { const ex = tcx + s * 0.84 * Ta, ey = chin + 0.1 * HH;
      for (let i = -3; i <= 3; i++) p.stroke([[ex + i * 2.4 * u, ey + 3 * u], [ex + i * 2.6 * u, ey + 11 * u]], 1.4 * u, "#e0b24a");
      p.ell(ex, ey, 11 * u, 5 * u, "#e8c050", 1.4 * u, 0, 360, s * -10); }
  }
  if (O.style === "ww1" || O.style === "feldgrau" || O.style === "horizon") {
    const cc = O.style === "feldgrau" ? "#4a5a48" : mix(O.tunic, INK, 0.12);
    p.poly([[tcx - 0.3 * Ta, chin - 0.04 * HH], [tcx + 0.3 * Ta, chin - 0.04 * HH], [tcx + 0.28 * Ta, chin + 0.07 * HH], [tcx - 0.28 * Ta, chin + 0.07 * HH]], cc, 1.4 * u);
    if (O.style === "ww1") for (const s of [-1, 1]) p.ell(tcx + s * 0.18 * Ta, chin + 0.015 * HH, 3.2 * u, 3.2 * u, "#b8a060", 0.8 * u);
    if (O.style === "horizon") { for (let i = 0; i < 3; i++) p.stroke([[tcx - 0.62 * Ta, chin + (0.1 + i * 0.03) * HH], [tcx - 0.2 * Ta, chin + (0.1 + i * 0.03) * HH]], 2 * u, ["#c8282b", "#f6f4ee", "#2a4aa8"][i]); }
  }
  if (O.style === "labcoat") p.poly([[tcx - 0.14 * Ta, chin - 0.02 * HH], [tcx + 0.14 * Ta, chin - 0.02 * HH], [tcx, chin + 0.1 * HH]], "#f6f6f2", 1 * u);
  if (O.style === "smock") { const y = chin + 0.04 * HH; p.poly([[tcx - 0.36 * Ta, y - 0.04 * HH], [tcx + 0.36 * Ta, y - 0.04 * HH], [tcx, y + 0.16 * HH]], "#c8323a", 1.4 * u); }
  if (O.style === "showman") { const y = chin + 0.05 * HH; p.poly([[tcx, y], [tcx - 10 * u, y - 6 * u], [tcx - 10 * u, y + 6 * u]], "#2a2a5a", 1.4 * u); p.poly([[tcx, y], [tcx + 10 * u, y - 6 * u], [tcx + 10 * u, y + 6 * u]], "#2a2a5a", 1.4 * u); p.ell(tcx, y, 3 * u, 3 * u, "#2a2a5a", 1.2 * u); }
  // front arms go back on top of the clothes
  for (const [side, pose] of [[-1, L], [1, R]]) if (BB_FRONT.includes(pose)) {
    const pts = bbArm(G, side, pose, opts); p.stroke(curve(pts[0], pts[1], pts[2]), 5.2 * u, armCol); p.dot(pts[2][0], pts[2][1], 5.5 * u);
  }
  // ---- head: hair, curls, glasses, hats ----
  p.rot = G.headRot;
  const fx = G.fx;
  if (O.curls) { const r = bbRng(5), hcol = O.curls, hx0 = cx + 2 * u * G.facing, hy0 = hc - 0.02 * HH;
    const arc = ellPts(hx0, hy0, H.a * 1.04, H.b * 1.08, 208, 332, 0, 24);
    p.poly(arc, hcol, 1.8 * u);
    ellPts(hx0, hy0, H.a * 1.04, H.b * 1.08, 166, 374, 0, 15).forEach(([x, y]) => { const rr = 0.15 * H.a * (0.85 + 0.3 * r()); p.ell(x, y, rr, rr * 0.92, hcol, 1.8 * u); p.arc(x + rr * 0.1, y + rr * 0.1, rr * 0.5, rr * 0.45, 200, 380, 1.2 * u, "#5a4234"); });
    const [x0, y0] = arc[0], [x1, y1] = arc[arc.length - 1];
    for (let i = 1; i < 5; i++) { const t = i / 5, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + 1.5 * u, rr = 0.12 * H.a; p.ell(x, y, rr, rr * 0.9, hcol, 1.6 * u); p.arc(x, y, rr * 0.45, rr * 0.4, 200, 380, 1.1 * u, "#5a4234"); }
  }
  if (O.hairKind === "bald") {
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a + 3 * u * G.facing, hc - 0.12 * H.b, 0.17 * H.a, 0.32 * H.b, O.hairCol, 1.8 * u);
    p.ell(cx - 0.3 * H.a, hc - 0.72 * H.b, 0.12 * H.a, 0.06 * H.b, "#ffffff88", 0, 0, 360, -20);
  }
  if (O.glasses) {
    for (const s of [-1, 1]) { p.ell(fx + s * 13 * u, hc, 10 * u, 9 * u, "rgba(210,235,255,0.22)", 2 * u); p.stroke([[fx + s * 13 * u - 5 * u, hc - 4 * u], [fx + s * 13 * u - 1 * u, hc - 6 * u]], 1.4 * u, "#ffffff"); }
    p.stroke([[fx - 2.5 * u, hc - 1.5 * u], [fx, hc - 3 * u], [fx + 2.5 * u, hc - 1.5 * u]], 2 * u);
    for (const s of [-1, 1]) p.stroke([[fx + s * 23 * u, hc - 2 * u], [cx + s * 0.97 * H.a, hc - 5 * u]], 2 * u);
  }
  if (O.sides) for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a + 2 * u * G.facing, hc - 0.32 * H.b, 0.15 * H.a, 0.3 * H.b, O.sides, 1.6 * u);
  if (O.sides && opts.hat === false) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.03, H.b * 1.06, 205, 335, 0, 20), O.sides, 1.6 * u);
  if (O.forelock) { const x = cx + 0.12 * H.a + 3 * u * G.facing, y = hc - 0.62 * H.b; p.poly([[x - 9 * u, y - 6 * u], [x + 8 * u, y - 7 * u], [x + 2 * u, y + 4 * u], [x - 4 * u, y + 12 * u], [x - 5 * u, y + 2 * u]], O.sides, 1.4 * u); }
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
  if (O.helm && opts.hat !== false) wwHat(p, cx + 2 * u * G.facing, G.crown, HH, W, u, O.helm, light);
  if (O.straw) { const yb = G.crown + 0.24 * HH, col = "#e2c27a";
    p.poly(ellPts(cx, yb, 0.52 * W, 0.46 * HH, 180, 360, 0, 20), col, 1.8 * u); p.band([[cx - 0.5 * W, yb - 0.08 * HH], [cx + 0.5 * W, yb - 0.08 * HH]], "#8a4a2a", 0.08 * HH, 1 * u);
    p.ell(cx, yb + 1 * u, 0.92 * W, 0.08 * HH, col, 1.8 * u); for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 0.12 * W, yb - 0.3 * HH], [cx + i * 0.14 * W, yb - 0.12 * HH]], 0.8 * u, "#b8964a"); }
  if (O.topHat) { const yb = G.crown + 0.22 * HH, ht = 0.78 * HH, wb = 0.3 * W, wt = 0.33 * W, col = "#2a2630";
    const body = [[cx - wb, yb], [cx - wt, yb - ht], [cx + wt, yb - ht], [cx + wb, yb]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4); p.band([[cx - wb - 1 * u, yb - 0.12 * HH], [cx + wb + 1 * u, yb - 0.12 * HH]], "#c8323a", 0.1 * HH, 1.2 * u); p.poly(body, null, 1.8 * u);
    p.ell(cx, yb + 1 * u, 0.46 * W, 0.05 * HH, "#1d1b22", 1.8 * u); }
  p.rot = null;
  // ---- something in the hand ----
  if (opts.hold) {
    const h = opts.hold, side = h.side ?? 1, pose = side > 0 ? R : L, [hx, hy] = bbArm(G, side, pose, opts)[2];
    p.rot = G.bodyRot; bbItem(p, h.item, hx, hy, u, h, side); p.dot(hx, hy, 5.5 * u); p.rot = null;
  }
};
const bbItem = (p, item, x, y, u, h, side) => {
  if (item === "purse") { const t = h.t ?? 0;
    p.ell(x, y + 14 * u, 15 * u, 17 * u, "#8a5a32", 1.8 * u); p.poly([[x - 7 * u, y - 2 * u], [x + 7 * u, y - 2 * u], [x + 3 * u, y + 2 * u], [x - 3 * u, y + 2 * u]], "#6a4024", 1.2 * u);
    for (let i = 0; i < 3; i++) p.ell(x - 8 * u + i * 8 * u, y - 4 * u - (i % 2) * 3 * u - t * 6 * u, 4 * u, 4 * u, "#f0c040", 1 * u); }
  else if (item === "magnifier") { const gx = x + side * 10 * u, gy = y - 34 * u;
    p.stroke([[x, y + 4 * u], [gx - side * 4 * u, gy + 14 * u]], 5 * u, "#6a4024");
    p.ell(gx, gy, 17 * u, 17 * u, "rgba(205,235,255,0.35)", 3.2 * u); p.arc(gx, gy, 14 * u, 14 * u, 0, 360, 1.4 * u, "#d0a34a");
    p.stroke([[gx - 8 * u, gy - 7 * u], [gx - 3 * u, gy - 11 * u]], 2 * u, "#ffffff"); }
  else if (item === "book") p.poly([[x - 14 * u, y - 22 * u], [x + 14 * u, y - 24 * u], [x + 15 * u, y + 6 * u], [x - 13 * u, y + 8 * u]], "#7a2f2a", 1.8 * u);
  else if (item === "books") { for (let i = 0; i < 3; i++) { const yy = y - 4 * u - i * 9 * u; p.poly(rrect(x - 18 * u + i * 2 * u, yy - 8 * u, x + 18 * u + i * 2 * u, yy, 1.5 * u), ["#7a2f2a", "#2f5a3a", "#3a4a7a"][i], 1.6 * u); p.stroke([[x - 14 * u + i * 2 * u, yy - 4 * u], [x + 16 * u + i * 2 * u, yy - 4 * u]], 1 * u, "#f2e6c8"); } }
  else if (item === "chain") for (let i = 0; i < 3; i++) p.ell(x + side * (3 + i * 5) * u, y + (4 + i * 6) * u, 3.4 * u, 2.4 * u, null, 1.6 * u, 0, 360, i % 2 ? 60 : -30);
  else if (item === "quill") { p.stroke([[x, y], [x + side * 8 * u, y - 40 * u]], 1.6 * u); p.poly([[x + side * 3 * u, y - 12 * u], [x + side * 18 * u, y - 44 * u], [x + side * 6 * u, y - 46 * u]], "#fbf7ee", 1.2 * u); }
  else if (item === "musket") { // aimed (point pose) or held across the body
    const a0 = h.aim ? [x - side * 36 * u, y + 12 * u] : [x - side * 26 * u, y + 40 * u], a1 = h.aim ? [x + side * 128 * u, y - 16 * u] : [x + side * 30 * u, y - 70 * u];
    const mx = a0[0] + (a1[0] - a0[0]) * 0.34, my = a0[1] + (a1[1] - a0[1]) * 0.34;
    p.stroke([a0, [mx, my]], 9 * u, "#7a4a2a"); p.stroke([[mx, my], a1], 3.6 * u, "#4a4a52"); p.stroke([[mx, my], [mx + (a1[0] - mx) * 0.2, my + (a1[1] - my) * 0.2]], 3.6 * u, "#7a4a2a"); }
  else if (item === "stick") p.stroke([[x - side * 8 * u, y + 14 * u], [x + side * 18 * u, y - 60 * u]], 4 * u, "#8a5a32");
  else if (item === "whip") { const t = h.t ?? 0, k = Math.sin(t * Math.PI);
    p.stroke([[x, y + 6 * u], [x + side * 10 * u, y - 26 * u]], 3.2 * u, "#5a3a24");
    p.stroke(curve([x + side * 10 * u, y - 26 * u], [x + side * (40 + 30 * k) * u, y - (80 - 60 * t) * u], [x + side * (70 + 50 * t) * u, y - (30 - 50 * t) * u]), 1.4 * u, "#3a2a1a"); }
  else if (item === "carrot") { p.poly([[x - 8 * u, y - 4 * u], [x + 8 * u, y - 4 * u], [x + 1 * u, y + 34 * u]], "#f08a2a", 1.4 * u); for (const dx of [-5, 0, 5]) p.stroke([[x, y - 4 * u], [x + dx * u, y - 16 * u]], 2.4 * u, "#3a8a3a"); }
  else if (item === "phone") { p.poly(rrect(x - 6 * u, y - 30 * u, x + 6 * u, y + 6 * u, 3 * u), "#2a2622", 1.4 * u); p.ell(x, y - 30 * u, 9 * u, 6 * u, "#2a2622", 1.4 * u); p.ell(x, y + 6 * u, 9 * u, 6 * u, "#2a2622", 1.4 * u);
    if (h.cut) { p.stroke(curve([x, y + 8 * u], [x + side * 10 * u, y + 40 * u], [x + side * 26 * u, y + 52 * u]), 1.6 * u, "#2a2622"); p.stroke([[x + side * 26 * u, y + 52 * u], [x + side * 31 * u, y + 49 * u]], 1.2 * u, "#c87a3a"); p.stroke([[x + side * 26 * u, y + 52 * u], [x + side * 30 * u, y + 57 * u]], 1.2 * u, "#c87a3a"); }
    else p.stroke(curve([x, y + 8 * u], [x + side * 6 * u, y + 60 * u], [x + side * 20 * u, y + 130 * u]), 1.6 * u, "#2a2622"); }
  else if (item === "tube") { p.poly(rrect(x - 4 * u, y - 34 * u, x + 4 * u, y + 4 * u, 3 * u), "rgba(220,240,255,0.7)", 1.4 * u); p.poly(rrect(x - 3 * u, y - 14 * u, x + 3 * u, y + 2 * u, 2 * u), "#e85a7a", 0); p.poly(rrect(x - 5 * u, y - 40 * u, x + 5 * u, y - 33 * u, 1 * u), "#3a7ad8", 1 * u); }
  else if (item === "capsule") p.poly(rrect(x - 3 * u, y - 10 * u, x + 3 * u, y + 4 * u, 3 * u), "#b8bcc0", 1 * u);
  else if (item === "notepad") { p.poly([[x - 16 * u, y - 24 * u], [x + 14 * u, y - 26 * u], [x + 16 * u, y + 8 * u], [x - 14 * u, y + 10 * u]], "#f4ecd4", 1.6 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 10 * u, y - 18 * u + i * 6 * u], [x + 10 * u, y - 19 * u + i * 6 * u]], 0.9 * u, "#6a6a8a"); }
  else if (item === "paper") { p.poly([[x - 16 * u, y - 30 * u], [x + 16 * u, y - 30 * u], [x + 16 * u, y + 8 * u], [x - 16 * u, y + 8 * u]], "#f6f0dc", 1.6 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 11 * u, y - 22 * u + i * 7 * u], [x + 11 * u, y - 22 * u + i * 7 * u]], 1 * u, "#8a8070"); }
};

/** WWI headgear: "brodie" (the American/British soup-bowl helmet), "stahl" (German), "kepi" (French), "cap" (soft field cap) */
const wwHat = (p, cx, crown, HH, W, u, kind, light) => {
  if (kind === "brodie") { const by = crown + 0.17 * HH, col = "#5e6040";
    const dome = [...ellPts(cx, by, 0.6 * W, 0.34 * HH, 180, 360, 0, 24), [cx + 0.6 * W, by]];
    p.ell(cx, by + 1 * u, 0.98 * W, 0.075 * HH, mix(col, INK, 0.15), 1.8 * u);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.6 * W, 0.4); p.inkRing(dome, 1.8 * u, thickAngle(light));
    p.ell(cx - 0.2 * W, by - 0.22 * HH, 0.12 * W, 0.05 * HH, "#ffffff33", 0, 0, 360, -20); return; }
  if (kind === "stahl") { const by = crown + 0.2 * HH, col = "#5a5e54";
    const pts = [[cx - 0.72 * W, by + 0.14 * HH], [cx - 0.62 * W, by], ...ellPts(cx, by, 0.62 * W, 0.4 * HH, 180, 360, 0, 22), [cx + 0.62 * W, by], [cx + 0.72 * W, by + 0.14 * HH], [cx + 0.5 * W, by + 0.1 * HH], [cx - 0.5 * W, by + 0.1 * HH]];
    p.shadedFill(pts, col, mul(col, SH_FELT), light, 0.7 * W, 0.4); p.inkRing(pts, 1.8 * u, thickAngle(light));
    for (const s of [-1, 1]) p.ell(cx + s * 0.5 * W, by - 0.12 * HH, 3.4 * u, 3.4 * u, mix(col, INK, 0.3), 1 * u); return; }
  if (kind === "kepi") { const by = crown + 0.16 * HH, h = 0.42 * HH;
    const band = [[cx - 0.48 * W, by], [cx - 0.44 * W, by - 0.16 * HH], [cx + 0.44 * W, by - 0.16 * HH], [cx + 0.48 * W, by]];
    const top = [[cx - 0.44 * W, by - 0.16 * HH], [cx - 0.38 * W, by - h], [cx + 0.44 * W, by - h - 0.03 * HH], [cx + 0.44 * W, by - 0.16 * HH]];
    p.poly(top, "#b8282b", 1.8 * u); p.poly(band, "#2a3a6a", 1.8 * u);
    for (let i = 0; i < 2; i++) p.stroke([[cx - 0.42 * W, by - (0.2 + i * 0.07) * HH], [cx + 0.42 * W, by - (0.21 + i * 0.07) * HH]], 1.6 * u, "#e0b24a");
    p.ell(cx, by + 2 * u, 0.4 * W, 0.05 * HH, "#1c1a20", 1.6 * u); return; }
  if (kind === "cap") { const by = crown + 0.16 * HH, col = "#6b6a3e";
    p.poly([[cx - 0.5 * W, by], [cx - 0.42 * W, by - 0.2 * HH], [cx + 0.1 * W, by - 0.26 * HH], [cx + 0.5 * W, by - 0.12 * HH], [cx + 0.5 * W, by]], col, 1.8 * u);
    p.stroke([[cx - 0.46 * W, by - 0.06 * HH], [cx + 0.48 * W, by - 0.06 * HH]], 1.2 * u, mix(col, INK, 0.3)); }
};

// ---------------- the pigeon ----------------
const PG = { body: "#8e97a8", dark: "#5e6678", bar: "#2e3240", neck: "#4f8a72", neck2: "#7a5a92", breast: "#a7aebd", beak: "#3a3236", cere: "#f2efe6", eye: "#f08a2a", leg: "#d86070" };
/** Cher Ami, front view (feet at 960, head top ~380). opts: expr 'neutral'|'proud'|'brave'|'shock'|'dazed'|'smug'|'happy', blink, look,
 *  wings 0 (folded) .. 1 (spread up), legs 2|1, patch (right eye patch), bandage (chest), medal, capsule (message tube on the leg),
 *  stuffed (museum mount: glassy still eyes), tilt (degrees) */
export const pigeon = (p, o = {}) => {
  const { expr = "neutral", blink = 0, look = 0, wings = 0, legs = 2, tilt = 0 } = o, light = rad(-120), th = thickAngle(light), ow = 8, g = p.g;
  g.save(); g.translate(300, 960); g.rotate(rad(tilt)); g.translate(-300, -960);
  // tail fan behind
  p.poly([[250, 820], [350, 820], [372, 935], [300, 950], [228, 935]], PG.dark, ow); p.stroke([[236, 915], [364, 915]], 10, PG.bar);
  // legs and feet
  const legX = legs === 2 ? [262, 338] : [338];
  for (const x of legX) { p.stroke([[x, 870], [x, 945]], 14, INK); p.stroke([[x, 870], [x, 945]], 8, PG.leg); for (const dx of [-22, 0, 22]) { p.stroke([[x, 945], [x + dx, 962]], 12, INK); p.stroke([[x, 945], [x + dx, 962]], 6, PG.leg); } }
  if (legs === 1) { p.stroke([[262, 872], [262, 905]], 14, INK); p.stroke([[262, 872], [262, 905]], 8, "#f4f0e4"); }    // the bandaged stump
  if (o.capsule) p.poly(rrect(326, 884, 350, 922, 8), "#b8bcc0", 5);
  // wings (spread behind the body when up)
  const wingsUp = wings > 0.05;
  for (const s of [-1, 1]) if (wingsUp) { const a = -20 - 70 * wings;
    g.save(); g.translate(300 + s * 90, 670); g.scale(s, 1); g.rotate(rad(a));
    const wp = [[0, 0], [60, -40], [200, -60], [300, -40], [270, 0], [300, 20], [230, 40], [240, 70], [140, 70], [40, 60]];
    p.shadedFill(wp, PG.body, PG.dark, light, 200, 0.4); p.inkRing(wp, ow, th);
    for (const x of [110, 150]) p.stroke([[x, -30], [x + 20, 50]], 12, PG.bar);
    for (const x of [205, 245, 280]) p.stroke([[x, -20], [x + 20, 40]], 5, PG.dark);
    g.restore(); }
  // body
  const bp = blobPts(300, 705, { a: 150, b: 150, nTop: 2.1, nBot: 2.0, egg: 0.26, asym: 0, rot: 0, noise: 0.008, seed: 4 });
  p.shadedFill(bp, PG.body, PG.dark, light, 150, 0.45);
  p.clip(bp, () => { p.ell(300, 680, 96, 120, PG.breast, 0); p.ell(300, 590, 110, 70, PG.neck, 0); p.ell(330, 580, 60, 40, PG.neck2, 0);
    if (!wingsUp) for (const s of [-1, 1]) { const wp = blobPts(300 + s * 112, 740, { a: 62, b: 128, nTop: 2.2, nBot: 1.8, egg: 0.3, asym: 0, rot: s * -0.12, noise: 0.01, seed: 7 + s });
      p.shadedFill(wp, PG.body, PG.dark, light, 62, 0.4); p.inkRing(wp, 5, th); for (const y of [740, 785]) p.stroke([[300 + s * 70, y], [300 + s * 150, y + 18]], 12, PG.bar); } });
  p.inkRing(bp, ow, th);
  if (o.bandage) { p.band([[180, 670], [420, 660]], "#f6f2e6", 34, 5); p.poly([[290, 660], [312, 660], [312, 638], [290, 638]], "#d84a4a", 0); p.poly([[296, 672], [306, 672], [306, 626], [296, 626]], "#d84a4a", 0); }
  if (o.medal) { p.stroke([[285, 610], [300, 670], [315, 610]], 10, "#3a8a4a"); p.stroke([[292, 610], [300, 660]], 4, "#c8282b");
    const mx = 300, my = 695; p.poly([[mx, my - 30], [mx + 9, my - 9], [mx + 30, my], [mx + 9, my + 9], [mx, my + 30], [mx - 9, my + 9], [mx - 30, my], [mx - 9, my - 9]], "#d8b040", 5); p.ell(mx, my, 10, 10, "#c8282b", 3); }
  // head
  const hy = 470, hp = blobPts(300, hy, { a: 92, b: 86, nTop: 2.1, nBot: 2.0, egg: -0.1, asym: 0, rot: 0, noise: 0.01, seed: 9 });
  p.shadedFill(hp, PG.body, PG.dark, light, 92, 0.45); p.inkRing(hp, ow, th);
  // eyes
  const ey = hy - 8, lid = o.stuffed ? 0 : lidOf(blink);
  for (const s of [-1, 1]) { const ex = 300 + s * 44 + look * 6;
    if (o.patch && s > 0) { p.band([[230, hy - 60], [395, hy + 10]], "#2a2622", 9, 2); p.ell(ex, ey, 26, 22, "#2a2622", 5); continue; }
    if (expr === "happy" || (expr === "smug" && s > 0)) { p.stroke(ellPts(ex, ey + 6, 18, 14, 200, 340, 0, 10), 8); continue; }
    if (lid >= 1) { p.stroke([[ex - 18, ey], [ex + 18, ey]], 8); continue; }
    if (expr === "dazed") { p.stroke([[ex - 12, ey - 12], [ex + 12, ey + 12]], 7); p.stroke([[ex + 12, ey - 12], [ex - 12, ey + 12]], 7); continue; }
    const r = expr === "shock" ? 26 : 21; p.ell(ex, ey, r, r, PG.eye, 6); p.ell(ex + look * 4, ey, r * 0.48, r * 0.48, INK, 0); p.dot(ex + 5, ey - 6, r * 0.22, "#ffffff");
    if (expr === "brave" || expr === "proud") p.stroke([[ex - s * 22, ey - 32], [ex + s * 20, ey - 24]], 8);
    if (expr === "smug") p.poly([[ex - 26, ey - 28], [ex + 26, ey - 28], [ex + 26, ey - 4], [ex - 26, ey - 4]], PG.body, 0), p.stroke([[ex - 22, ey - 4], [ex + 22, ey - 4]], 7);
  }
  // beak with the white cere
  p.ell(300, hy + 22, 22, 13, PG.cere, 4);
  const open = expr === "shock" || expr === "happy" ? 12 : 0;
  p.poly([[284, hy + 32], [316, hy + 32], [300, hy + 68]], PG.beak, 5); if (open) p.poly([[288, hy + 44 + open], [312, hy + 44 + open], [300, hy + 70 + open]], PG.beak, 5);
  g.restore();
};
/** Cher Ami flying, side view facing right. opts: ph 0..1 wingbeat, hit 0..1 (feathers ruffled), patch, bandage, legDown (the hurt leg hanging), capsule */
export const pigeonFly = (p, o = {}) => {
  const { ph = 0, expr = "brave" } = o, light = rad(-120), th = thickAngle(light), ow = 8, two = Math.PI * 2, g = p.g;
  const w = Math.sin(ph * two), bob = -w * 18;
  g.save(); g.translate(-70, bob);
  // far wing
  const wing = (front) => { const a = w * 60 + (front ? 0 : 12); g.save(); g.translate(300, 610); g.rotate(rad(-a - 90)); g.scale(1, front ? 1 : 0.85);
    const wp = [[0, -30], [40, -60], [230, -40], [330, -10], [300, 10], [330, 30], [260, 50], [270, 75], [160, 70], [40, 40]];
    p.shadedFill(wp, front ? PG.body : PG.dark, PG.dark, light, 200, 0.4); p.inkRing(wp, ow, th);
    if (front) { for (const x of [90, 130]) p.stroke([[x, -40], [x + 12, 45]], 12, PG.bar); for (const x of [220, 260, 295]) p.stroke([[x, -25], [x + 14, 40]], 5, PG.dark); }
    g.restore(); };
  wing(false);
  // tail
  p.poly([[150, 600], [70, 570], [50, 620], [70, 670], [160, 650]], PG.dark, ow); p.stroke([[66, 590], [66, 650]], 10, PG.bar);
  // legs: tucked, or the hurt one hanging
  if (o.legDown) { p.stroke(curve([300, 680], [300, 760], [280, 830]), 14, INK); p.stroke(curve([300, 680], [300, 760], [280, 830]), 8, PG.leg); p.stroke([[280, 800], [282, 828]], 12, "#f4f0e4"); }
  p.stroke([[250, 672], [220, 690]], 14, INK); p.stroke([[250, 672], [220, 690]], 8, PG.leg);
  if (o.capsule) p.poly(rrect(214, 680, 240, 702, 8), "#b8bcc0", 5);
  // body
  const bp = blobPts(310, 620, { a: 175, b: 85, nTop: 2.1, nBot: 2.0, egg: 0.1, asym: 0, rot: -0.12, noise: 0.01, seed: 5 });
  p.shadedFill(bp, PG.body, PG.dark, light, 175, 0.45); p.clip(bp, () => { p.ell(420, 600, 80, 60, PG.neck, 0); p.ell(440, 580, 40, 30, PG.neck2, 0); p.ell(380, 670, 110, 40, PG.breast, 0); }); p.inkRing(bp, ow, th);
  if (o.bandage) p.band([[330, 560], [380, 700]], "#f6f2e6", 30, 5);
  if (o.hit) { for (const [x, y, a] of [[400, 690, 30], [360, 710, -20], [430, 660, 60]]) { g.save(); g.translate(x + o.hit * 40, y + o.hit * 60); g.rotate(rad(a + o.hit * 90)); p.ell(0, 0, 26, 10, PG.breast, 4); g.restore(); } }
  // head
  const hx = 500, hy = 545; p.shadedFill(blobPts(hx, hy, { a: 70, b: 62, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 8 }), PG.body, PG.dark, light, 70, 0.45);
  p.inkRing(blobPts(hx, hy, { a: 70, b: 62, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 8 }), ow, th);
  p.ell(hx + 62, hy + 8, 16, 10, PG.cere, 3); p.poly([[hx + 64, hy + 4], [hx + 120, hy + 22], [hx + 64, hy + 26]], PG.beak, 5);
  const ex = hx + 22, ey = hy - 10;
  if (o.patch) { p.band([[hx - 60, hy - 50], [hx + 70, hy + 20]], "#2a2622", 8, 2); p.ell(ex, ey, 22, 18, "#2a2622", 4); }
  else { p.ell(ex, ey, 18, 18, PG.eye, 5); p.ell(ex + 4, ey, 9, 9, INK, 0); p.dot(ex + 7, ey - 5, 4, "#ffffff"); }
  p.stroke([[ex - 26, ey - 26], [ex + 22, ey - 18]], 8);                                                              // a determined brow
  wing(true);
  g.restore();
};

// ---------------- fx ----------------
/** a puff of dust behind a running rabbit (fxPuff exists in toonbase) (k 0..1) */
export const fxDustPuff = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k); for (let i = 0; i < 5; i++) p.ell(300 + (i - 2) * 60 * (0.6 + k), 820 - k * 80 - (i % 2) * 40, 60 + 60 * k, 50 + 40 * k, "#efe4cc", 8); g.restore(); };
export const fxWord = (p, word, t = 1, col = "#ffd84a", size = 150, rot = -0.12) => {
  const g = p.g, k = Math.min(1, t * 4), s = 0.6 + 0.5 * k - 0.1 * Math.max(0, t - 0.5);
  g.save(); g.translate(300, 500); g.rotate(rot); g.scale(s, s); g.font = `bold ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.globalAlpha = Math.min(1, (1 - t) * 4); g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore();
};
/** big "?" and "!" popping */
export const fxQuery = (p, t) => {
  const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.15 : 1.15 - 0.15 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 520); g.scale(s, s); g.font = `900 360px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (const [ch, x, r, col] of [["?", -90, -0.18, "#ffd84a"], ["!", 100, 0.14, "#ff7a5a"]]) { g.save(); g.translate(x, 0); g.rotate(r + Math.sin(t * 20) * 0.04); g.lineWidth = 30; g.strokeStyle = INK; g.strokeText(ch, 0, 0); g.fillStyle = col; g.fillText(ch, 0, 0); g.restore(); }
  g.restore();
};
/** twinkle on a smug grin */
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
export const fxSweat = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, s = i % 2 ? 1 : -1, x = 300 + s * (40 + k * 200), y = 420 - k * 120 + k * k * 260;
  p.g.save(); p.g.globalAlpha = 1 - k * 0.6; p.poly([[x, y - 46], [x + 24, y], [x, y + 18], [x - 24, y]], "#bfe6ff", 7); p.g.restore(); } };

/** an artillery shell burst: flash, dirt plume, flying clods (t 0..1) */
export const fxBoom = (p, t) => { const g = p.g, k = Math.min(1, t * 5), fade = t > 0.6 ? (1 - t) / 0.4 : 1; g.save(); g.globalAlpha = Math.max(0, fade);
  if (t < 0.25) { const r = 260 * k; p.poly(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, rr = i % 2 ? r * 0.5 : r; return [300 + Math.cos(a) * rr, 700 + Math.sin(a) * rr * 0.8]; }), "#ffd25a", 8); p.ell(300, 700, r * 0.4, r * 0.35, "#fff6c8", 0); }
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, d = 120 + 380 * k, x = 300 + Math.cos(a) * d * 0.6, y = 900 + Math.sin(a) * d - 260 * t * t;
    p.ell(x, y, 70 + 50 * k, 60 + 40 * k, i % 2 ? "#6a5440" : "#857058", 7); }
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5, d = 200 + 520 * t; p.ell(300 + Math.cos(a) * d, 900 + Math.sin(a) * d + 700 * t * t, 14, 12, "#4a3a2a", 4); }
  g.restore(); };
/** a muzzle flash and smoke ring (t 0..1) */
export const fxMuzzle = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t);
  if (t < 0.3) p.poly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = (i % 2 ? 90 : 220) * (1 - t); return [300 + Math.cos(a) * r, 500 + Math.sin(a) * r * 0.7]; }), "#ffe07a", 8);
  for (let i = 0; i < 5; i++) p.ell(300 + (i - 2) * 70 * (0.5 + t), 500 - 40 * t - (i % 2) * 30, 70 + 90 * t, 60 + 60 * t, "#e8e4dc", 7); g.restore(); };
/** bullets zipping past: streaks (t 0..1 loops) */
export const fxZip = (p, t) => { for (let i = 0; i < 4; i++) { const k = (t + i * 0.27) % 1, y = 200 + i * 190, x = -100 + k * 900; p.stroke([[x - 260, y + k * 40], [x, y + k * 40]], 12, "#fff2a8"); p.stroke([[x - 70, y + k * 40], [x, y + k * 40]], 22, "#ffd25a"); } };
/** a puff of feathers (t 0..1) */
export const fxFeathers = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t * 0.9);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3, d = 60 + 300 * Math.sqrt(t); g.save(); g.translate(300 + Math.cos(a) * d, 500 + Math.sin(a) * d * 0.7 + 200 * t * t); g.rotate(a + t * 4 * (i % 2 ? 1 : -1));
    p.ell(0, 0, 40, 14, i % 3 ? "#a7aebd" : "#f4f2ee", 5); p.stroke([[-40, 0], [40, 0]], 3, "#5e6678"); g.restore(); }
  if (t < 0.3) { const r = 140 * (t / 0.3); p.poly(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, rr = i % 2 ? r * 0.45 : r; return [300 + Math.cos(a) * rr, 500 + Math.sin(a) * rr]; }), "#fff3a0", 7); }
  g.restore(); };
/** the message: a small curled slip with pencil handwriting (k 0..1 unroll) */
export const fxMessage = (p, k) => { const g = p.g, w = 230 + 260 * k, x0 = 300 - w / 2;
  g.save(); g.translate(300, 500); g.rotate(-0.04); g.translate(-300, -500);
  p.poly([[x0, 330], [x0 + w, 322], [x0 + w + 8, 690], [x0 + 4, 700]], "#f4ecd2", 7);
  for (let i = 0; i < 7; i++) p.stroke([[x0 + 20, 380 + i * 46], [x0 + w - 20, 376 + i * 46]], 2, "#b8c4d8");
  if (k > 0.85) { g.globalAlpha = Math.min(1, (k - 0.85) / 0.15); g.fillStyle = "#3a3a4a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `italic bold 48px "DejaVu Serif", Georgia, serif`;
    g.fillText("For heaven's sake", 300, 450); g.fillText("stop it.", 300, 540); g.font = `italic 34px "DejaVu Serif", Georgia, serif`; g.fillText("— Whittlesey, Maj. 308th", 330, 630); }
  if (k < 0.85) { p.ell(x0, 510, 22, 190, "#e8dcc0", 5); p.ell(x0 + w, 506, 22, 190, "#e8dcc0", 5); }
  g.restore(); };
/** the museum plaque: "SHE SAVED 194 MEN"... until the S falls off (fall 0..1) */
export const fxPlaque = (p, fall = 0) => { const g = p.g;
  p.poly(rrect(20, 380, 580, 640, 18), "#2a2622", 8); p.poly(rrect(40, 400, 560, 620, 12), "#c8a24a", 5);
  g.fillStyle = "#2a2014"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold 50px "DejaVu Serif", Georgia, serif`; g.fillText("CHER AMI", 300, 452);
  g.font = `bold 38px "DejaVu Serif", Georgia, serif`; const line = "HE SAVED 194 MEN", wS = g.measureText("S").width, wL = g.measureText(line).width, x0 = 300 - (wL + wS) / 2;
  g.textAlign = "left"; g.fillText(line, x0 + wS, 540);
  const sx = x0 + wS / 2, sy = 540 + fall * fall * 420, a = fall * 2.4; g.save(); g.translate(sx + fall * 60, sy); g.rotate(a); g.textAlign = "center"; g.fillStyle = fall > 0 ? "#3a2c18" : "#2a2014"; g.fillText("S", 0, 0); g.restore();
  for (const [x, y] of [[62, 422], [538, 422], [62, 598], [538, 598]]) p.ell(x, y, 8, 8, "#8a6a2a", 3); };
/** a DNA readout card: a double helix and a big symbol (k 0..1 reveal) */
export const fxDNA = (p, k) => { const g = p.g; p.poly(rrect(70, 260, 530, 760, 20), "#f6f6f2", 8);
  for (let i = 0; i < 14; i++) { const y = 300 + i * 26, ph = i * 0.6, x1 = 170 + Math.sin(ph) * 60, x2 = 170 - Math.sin(ph) * 60; p.stroke([[x1, y], [x2, y]], 5, i % 2 ? "#3a7ad8" : "#e85a7a"); p.dot(x1, y, 8, "#2a3a6a"); p.dot(x2, y, 8, "#2a3a6a"); }
  if (k > 0) { g.save(); g.globalAlpha = Math.min(1, k * 2); g.translate(390, 480); const s = 0.6 + 0.4 * Math.min(1, k * 2); g.scale(s, s);
    g.lineWidth = 22; g.strokeStyle = "#3a7ad8"; g.beginPath(); g.arc(-20, 30, 70, 0, 7); g.stroke(); g.beginPath(); g.moveTo(30, -20); g.lineTo(90, -80); g.moveTo(40, -80); g.lineTo(90, -80); g.lineTo(90, -30); g.stroke(); g.restore(); }
  g.fillStyle = "#2a2a3a"; g.textAlign = "center"; g.font = `bold 40px "DejaVu Sans", Arial, sans-serif`; g.fillText("DNA TEST 2021", 300, 720); };
/** dizzy stars circling (t 0..1 loops) */
export const fxDizzy = (p, t) => { for (let i = 0; i < 4; i++) { const a = t * Math.PI * 2 + i / 4 * Math.PI * 2, x = 300 + Math.cos(a) * 160, y = 500 + Math.sin(a) * 50, r = 32;
  p.poly([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], "#ffe27a", 5); } };
