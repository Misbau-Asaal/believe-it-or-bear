// ================= 08 The Popsicle: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront (arm poses, faces): Frank Epperson at 11 (1905: shirt, suspenders, flat cap), Frank grown up (1920s:
// shirtsleeves, vest, bow tie, straw boater; a vendor's apron at the park), his three kids, a businessman in a bowler, Frank in old age
// (cardigan, glasses), and today's shoppers. Plus the glass of soda (a prop card), the ice pop, and fx: frost, thermometer, signs, stamp.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
FACE.yum = { eye: ["happy", "happy"], brow: [-2, -2], mouth: "lick" };
FACE.sad = { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" };
export const BB = {
  frank: { tunic: "#f2eee2", skin: "#f6d2b0", style: "kid", braces: "#7a3a2a", helm: "flatcap", capCol: "#6a5a48", hairTop: "#8a5a32", pants: "#4a4a5a" },
  frankA: { tunic: "#f4f1e8", skin: "#f3d0ae", style: "vest", vest: "#5a4a3a", bow: "#b8282b", helm: "boater", hairTop: "#7a4e2c", moustache: "#7a4e2c" },
  frankV: { tunic: "#f4f1e8", skin: "#f3d0ae", style: "vendor", vest: "#5a4a3a", bow: "#b8282b", helm: "boater", hairTop: "#7a4e2c", moustache: "#7a4e2c" },
  frankOld: { tunic: "#8a6a4a", skin: "#f0caa8", style: "cardigan", hairKind: "bald", hairCol: "#e8e4dc", glasses: true },
  kidA: { tunic: "#f2d6d6", skin: "#f6d2b0", style: "dress", vest: "#c8486a", hairTop: "#8a5a32", bow2: "#c8486a" },
  kidB: { tunic: "#dfe8f4", skin: "#f6d2b0", style: "kid", braces: "#2a3a6a", helm: "flatcap", capCol: "#4a5a7a", hairTop: "#6a4024" },
  kidC: { tunic: "#f4ecc8", skin: "#f6d2b0", style: "sailor", hairTop: "#b88a4a" },
  boss: { tunic: "#2e2c34", skin: "#f0c8a4", style: "suit", tie: "#6a2a3a", helm: "bowler", moustache: "#3a2a22", stout: true },
  shopper1: { tunic: "#3a8ad8", skin: "#8a5a3c", style: "tee", print: "#ffd84a", helm: "ballcap", capCol: "#d8402a", hairTop: "#1c1612" },
  shopper2: { tunic: "#e85a7a", skin: "#f3d0ae", style: "tee", print: "#ffffff", hairTop: "#c8803a", pony: true },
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

/** a person from 1905 to today. opts as romanFront plus hold { side: -1|1, item: 'purse'|'magnifier'|'book'|'books'|'chain'|'quill'|'paper', t } */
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
    } else if (O.style === "kid") {       // a collarless shirt, suspenders, a belt
      for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * Ta, top - 4 * u], [tcx + s * 0.3 * Ta, torsoBot]], O.braces, 0.055 * HH, 1 * u);
      for (let i = 0; i < 3; i++) p.ell(tcx, chin + (0.16 + i * 0.16) * HH, 1.6 * u, 1.6 * u, "#c8c0b0", 0.6 * u);
      const by = torsoBot - 0.2 * HH; p.band([[0, by], [600, by]], O.pants, 0.14 * HH, 1 * u);
    } else if (O.style === "vest" || O.style === "vendor") {  // shirtsleeves, a waistcoat and a bow tie (vendor: a striped apron)
      const vest = [[tcx - 0.62 * Ta, top + 0.04 * HH], [tcx - 0.18 * Ta, top + 0.04 * HH], [tcx, chin + 0.36 * HH], [tcx + 0.18 * Ta, top + 0.04 * HH], [tcx + 0.62 * Ta, top + 0.04 * HH], [tcx + 0.66 * Ta, torsoBot + 0.04 * HH], [tcx, torsoBot + 0.1 * HH], [tcx - 0.66 * Ta, torsoBot + 0.04 * HH]];
      p.poly(vest, O.vest, 1.4 * u); for (let i = 0; i < 3; i++) p.ell(tcx + 2 * u, chin + (0.46 + i * 0.13) * HH, 2 * u, 2 * u, "#c8a24a", 0.8 * u);
      p.stroke([[tcx - 0.2 * Ta, chin + 0.58 * HH], [tcx + 0.25 * Ta, chin + 0.6 * HH]], 1.4 * u, "#c8a24a");
      if (O.style === "vendor") { const ap = [[tcx - 0.56 * Ta, chin + 0.5 * HH], [tcx + 0.56 * Ta, chin + 0.5 * HH], [tcx + 0.62 * Ta, torsoBot + 0.3 * HH], [tcx - 0.62 * Ta, torsoBot + 0.3 * HH]];
        p.poly(ap, "#f6f4ee", 1.4 * u); p.clip(ap, () => { for (let i = -5; i <= 5; i++) p.stroke([[tcx + i * 0.13 * Ta, chin + 0.5 * HH], [tcx + i * 0.14 * Ta, torsoBot + 0.3 * HH]], 3 * u, "#d84a5a"); }); p.poly(ap, null, 1.4 * u); }
    } else if (O.style === "suit") {
      p.poly([[tcx - 0.26 * Ta, top], [tcx + 0.26 * Ta, top], [tcx, chin + 0.5 * HH]], "#f6f4ee", 1.2 * u);
      p.poly([[tcx - 4 * u, top + 0.04 * HH], [tcx + 4 * u, top + 0.04 * HH], [tcx + 5 * u, chin + 0.42 * HH], [tcx, chin + 0.48 * HH], [tcx - 5 * u, chin + 0.42 * HH]], O.tie, 1 * u);
      for (const s of [-1, 1]) p.poly([[tcx + s * 0.26 * Ta, top - 1 * u], [tcx + s * 0.56 * Ta, top + 3 * u], [tcx + s * 0.06 * Ta, chin + 0.54 * HH]], mix(O.tunic, "#ffffff", 0.12), 1.4 * u);
      for (let i = 0; i < 2; i++) p.ell(tcx + 0.05 * Ta, chin + (0.62 + i * 0.14) * HH, 2.2 * u, 2.2 * u, "#1c1a20", 0.6 * u);
      p.stroke([[tcx - 0.36 * Ta, chin + 0.62 * HH], [tcx - 0.08 * Ta, chin + 0.56 * HH]], 1.4 * u, "#c8a24a");
    } else if (O.style === "tee") {
      p.ell(tcx, chin + 0.42 * HH, 0.36 * Ta, 0.16 * HH, O.print, 1.2 * u); p.ell(tcx, chin + 0.42 * HH, 0.16 * Ta, 0.07 * HH, O.tunic, 1 * u);
      p.ell(tcx, top, 0.24 * Ta, 0.04 * HH, mix(O.tunic, INK, 0.2), 1 * u);
      const by = torsoBot - 0.18 * HH; p.band([[0, by], [600, by]], "#3a4a6a", 0.12 * HH, 1 * u);
    } else if (O.style === "cardigan") {
      p.poly([[tcx - 0.24 * Ta, top], [tcx + 0.24 * Ta, top], [tcx + 0.06 * Ta, torsoBot + 0.2 * HH], [tcx - 0.06 * Ta, torsoBot + 0.2 * HH]], "#e8e0d0", 1.2 * u);
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.22 * Ta, top], [tcx + s * 0.07 * Ta, torsoBot + 0.2 * HH]], 2.4 * u, mix(O.tunic, INK, 0.25));
      for (let i = 0; i < 4; i++) p.ell(tcx - 0.08 * Ta, chin + (0.3 + i * 0.15) * HH, 2 * u, 2 * u, "#5a4232", 0.6 * u);
      for (const s of [-1, 1]) p.poly(rrect(tcx + s * 0.55 * Ta - 0.14 * Ta, chin + 0.62 * HH, tcx + s * 0.55 * Ta + 0.14 * Ta, chin + 0.8 * HH, 1 * u), mix(O.tunic, INK, 0.1), 1 * u);
    } else if (O.style === "dress" || O.style === "sailor") {
      if (O.style === "dress") { p.poly([[tcx - 0.66 * Ta, chin + 0.36 * HH], [tcx + 0.66 * Ta, chin + 0.36 * HH], [tcx + 0.9 * Ta, torsoBot + 0.3 * HH], [tcx - 0.9 * Ta, torsoBot + 0.3 * HH]], O.vest, 1.4 * u);
        p.band([[0, chin + 0.36 * HH], [600, chin + 0.36 * HH]], "#f6f4ee", 0.05 * HH, 1 * u); }
      else { p.poly([[tcx - 0.5 * Ta, top], [tcx + 0.5 * Ta, top], [tcx, chin + 0.4 * HH]], "#2a3a6a", 1.4 * u); p.poly([[tcx - 0.3 * Ta, top + 2 * u], [tcx + 0.3 * Ta, top + 2 * u], [tcx, chin + 0.28 * HH]], O.tunic, 1 * u);
        p.poly([[tcx - 6 * u, chin + 0.38 * HH], [tcx + 6 * u, chin + 0.38 * HH], [tcx + 10 * u, chin + 0.5 * HH], [tcx - 10 * u, chin + 0.5 * HH]], "#c8282b", 1 * u);
        const by = torsoBot - 0.2 * HH; p.band([[0, by], [600, by]], "#2a3a6a", 0.14 * HH, 1 * u); }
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
  if (O.bow) { const y = chin + 0.04 * HH; p.poly([[tcx, y], [tcx - 10 * u, y - 6 * u], [tcx - 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.poly([[tcx, y], [tcx + 10 * u, y - 6 * u], [tcx + 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.ell(tcx, y, 3 * u, 3 * u, O.bow, 1 * u); }
  if (O.style === "kid" || O.style === "vest" || O.style === "vendor") for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin - 0.02 * HH], [tcx + s * 0.3 * Ta, chin - 0.03 * HH], [tcx + s * 0.2 * Ta, chin + 0.1 * HH]], "#fbf8f0", 1.2 * u);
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
  if (O.pony) { p.ell(cx + 0.95 * H.a, hc - 0.2 * H.b, 0.25 * H.a, 0.5 * H.b, O.hairTop, 1.6 * u, 0, 360, -20); }
  if (O.bow2) { p.poly([[cx + 0.5 * H.a, hc - 0.9 * H.b], [cx + 0.9 * H.a, hc - 1.1 * H.b], [cx + 0.85 * H.a, hc - 0.7 * H.b]], O.bow2, 1.2 * u); p.poly([[cx + 0.5 * H.a, hc - 0.9 * H.b], [cx + 0.2 * H.a, hc - 1.15 * H.b], [cx + 0.25 * H.a, hc - 0.72 * H.b]], O.bow2, 1.2 * u); }
  if (O.hairTop) p.poly(ellPts(cx + 2 * u * G.facing, hc - 0.04 * HH, H.a * 1.04, H.b * 1.08, 200, 340, 0, 22), O.hairTop, 1.6 * u);
  if (O.helm && opts.hat !== false) hat(p, cx + 2 * u * G.facing, G.crown, HH, W, u, O.helm, light, O);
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
  else if (item === "glass") glassAt(p, x + side * 2 * u, y + 14 * u, 0.3 * u, h);
  else if (item === "packet") { p.poly([[x - 12 * u, y - 20 * u], [x + 10 * u, y - 26 * u], [x + 14 * u, y + 4 * u], [x - 8 * u, y + 8 * u]], "#f0c84a", 1.4 * u); p.stroke([[x - 6 * u, y - 12 * u], [x + 6 * u, y - 15 * u]], 1.6 * u, "#c8282b"); }
  else if (item === "pop") popAt(p, x, y, u, h);
  else if (item === "patent") { p.poly([[x - 24 * u, y - 44 * u], [x + 22 * u, y - 46 * u], [x + 24 * u, y + 8 * u], [x - 22 * u, y + 10 * u]], "#f4ecd2", 1.6 * u); for (let i = 0; i < 5; i++) p.stroke([[x - 16 * u, y - 34 * u + i * 7 * u], [x + 14 * u, y - 35 * u + i * 7 * u]], 0.9 * u, "#8a8070"); p.ell(x + 12 * u, y, 7 * u, 7 * u, "#c8282b", 1 * u); }
  else if (item === "wallet") { p.poly([[x - 18 * u, y - 14 * u], [x + 18 * u, y - 14 * u], [x + 18 * u, y + 8 * u], [x - 18 * u, y + 8 * u]], "#6a4024", 1.6 * u); p.poly([[x - 15 * u, y - 12 * u], [x + 15 * u, y - 12 * u], [x + 15 * u, y - 4 * u], [x - 15 * u, y - 4 * u]], "#2a1a10", 0); }
  else if (item === "money") { p.ell(x, y + 12 * u, 18 * u, 20 * u, "#c8b070", 1.8 * u); p.poly([[x - 8 * u, y - 6 * u], [x + 8 * u, y - 6 * u], [x + 4 * u, y], [x - 4 * u, y]], "#a8904a", 1.2 * u); g_dollar(p, x, y + 14 * u, u); }
  else if (item === "brush") { p.stroke([[x, y + 4 * u], [x + side * 10 * u, y - 28 * u]], 3 * u, "#8a5a32"); p.poly([[x + side * 7 * u, y - 26 * u], [x + side * 15 * u, y - 28 * u], [x + side * 14 * u, y - 40 * u], [x + side * 8 * u, y - 38 * u]], "#d84a5a", 1 * u); }
  else if (item === "paper") { p.poly([[x - 16 * u, y - 30 * u], [x + 16 * u, y - 30 * u], [x + 16 * u, y + 8 * u], [x - 16 * u, y + 8 * u]], "#f6f0dc", 1.6 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 11 * u, y - 22 * u + i * 7 * u], [x + 11 * u, y - 22 * u + i * 7 * u]], 1 * u, "#8a8070"); }
};

/** hats: "flatcap", "boater" (straw), "bowler", "ballcap" (worn back to front) */
const hat = (p, cx, crown, HH, W, u, kind, light, O) => {
  if (kind === "flatcap") { const by = crown + 0.17 * HH, col = O.capCol || "#6a5a48";
    p.poly([[cx - 0.56 * W, by], ...ellPts(cx + 0.04 * W, by, 0.58 * W, 0.26 * HH, 185, 355, 0, 16), [cx + 0.62 * W, by + 0.02 * HH]], col, 1.8 * u);
    p.poly([[cx - 0.5 * W, by - 0.01 * HH], [cx + 0.56 * W, by], [cx + 0.48 * W, by + 0.07 * HH], [cx - 0.44 * W, by + 0.07 * HH]], mix(col, INK, 0.25), 1.6 * u);
    p.ell(cx + 0.04 * W, by - 0.24 * HH, 3 * u, 2 * u, mix(col, INK, 0.3), 0.8 * u); return; }
  if (kind === "boater") { const by = crown + 0.16 * HH, col = "#ecd48a";
    p.ell(cx, by + 2 * u, 0.86 * W, 0.08 * HH, col, 1.8 * u);
    p.poly([[cx - 0.48 * W, by], [cx - 0.46 * W, by - 0.26 * HH], [cx + 0.46 * W, by - 0.26 * HH], [cx + 0.48 * W, by]], col, 1.8 * u);
    p.ell(cx, by - 0.26 * HH, 0.46 * W, 0.04 * HH, mix(col, "#ffffff", 0.2), 1.4 * u);
    p.poly([[cx - 0.48 * W, by - 0.02 * HH], [cx + 0.48 * W, by - 0.02 * HH], [cx + 0.47 * W, by - 0.1 * HH], [cx - 0.47 * W, by - 0.1 * HH]], "#2a2a5a", 1.2 * u);
    for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 0.12 * W, by - 0.12 * HH], [cx + i * 0.12 * W + 2 * u, by - 0.24 * HH]], 0.8 * u, "#c8a860"); return; }
  if (kind === "bowler") { const by = crown + 0.16 * HH, col = "#1e1c22";
    p.ell(cx, by + 1 * u, 0.7 * W, 0.07 * HH, col, 1.8 * u);
    const dome = [...ellPts(cx, by, 0.5 * W, 0.42 * HH, 180, 360, 0, 24)];
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.inkRing(dome, 1.8 * u, thickAngle(light));
    p.band([[cx - 0.49 * W, by - 0.05 * HH], [cx + 0.49 * W, by - 0.05 * HH]], "#3a3644", 0.06 * HH, 1 * u); return; }
  if (kind === "ballcap") { const by = crown + 0.16 * HH, col = O.capCol || "#d8402a";
    p.poly([[cx - 0.52 * W, by], ...ellPts(cx, by, 0.52 * W, 0.34 * HH, 180, 360, 0, 18)], col, 1.8 * u);
    p.poly([[cx - 0.66 * W, by - 0.02 * HH], [cx - 0.3 * W, by - 0.04 * HH], [cx - 0.32 * W, by + 0.04 * HH], [cx - 0.7 * W, by + 0.05 * HH]], mix(col, INK, 0.2), 1.4 * u);
    p.ell(cx, by - 0.33 * HH, 3 * u, 2 * u, mix(col, INK, 0.3), 0.8 * u); }
};
const g_dollar = (p, x, y, u) => { const g = p.g; g.save(); g.fillStyle = "#3a6a2a"; g.font = `bold ${22 * u}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", x, y); g.restore(); };

// ---------------- the drink and the ice pop ----------------
/** a glass tumbler at (x, bottom y), width w (design units at scale 1 = 60). h: level 0..1, col, frozen 0..1, stick, lift (the ice pulled up out of the glass, in glass heights) */
const glassAt = (p, x, y, s, h = {}) => { const w = 60 * s * 10 / 6, ht = 1.3 * w, lv = h.level ?? 0.75, col = h.col || "#e8642a", fr = h.frozen || 0, lift = h.lift || 0, st = (h.stir || 0) * w * 0.25, g = p.g;
  const body = [[x - w / 2, y - ht], [x + w / 2, y - ht], [x + w * 0.42, y], [x - w * 0.42, y]];
  const top = y - ht * lv, ice = [[x - w * 0.47 + w * 0.02, top - lift * ht], [x + w * 0.47 - w * 0.02, top - lift * ht], [x + w * 0.4, y - 4 * s - lift * ht], [x - w * 0.4, y - 4 * s - lift * ht]];
  if (lift < 0.02) p.clip(body, () => { p.poly([[x - w, top], [x + w, top], [x + w, y + 10], [x - w, y + 10]], mix(col, fr > 0.5 ? "#ffffff" : col, fr * 0.25), 0); });
  if (h.stick !== false) p.poly([[x - 3.5 * s + st, top - 0.75 * ht - lift * ht], [x + 3.5 * s + st, top - 0.75 * ht - lift * ht], [x + 3.5 * s - st * 0.3, top + 0.35 * ht - lift * ht], [x - 3.5 * s - st * 0.3, top + 0.35 * ht - lift * ht]], "#d8b480", 1.6 * s);
  if (lift >= 0.02) { p.poly(ice, mix(col, "#ffffff", 0.15), 2 * s); p.stroke([[x - w * 0.3, top - lift * ht + 6 * s], [x - w * 0.24, y - 10 * s - lift * ht]], 3 * s, "#ffffff88"); }
  g.save(); g.globalAlpha = 0.35; p.poly(body, "rgba(220,240,255,0.25)", 0); g.restore(); p.poly(body, null, 2.2 * s);
  p.stroke([[x - w * 0.36, y - ht * 0.9], [x - w * 0.3, y - ht * 0.15]], 3 * s, "#ffffffaa");
  if (fr > 0) { g.save(); g.globalAlpha = Math.min(1, fr); for (let i = 0; i < 9; i++) { const a = i * 2.1, px = x + Math.sin(a) * w * 0.4, py = y - ht * (0.1 + (i % 5) * 0.18); p.stroke([[px - 5 * s, py], [px + 5 * s, py]], 1.4 * s, "#ffffff"); p.stroke([[px, py - 5 * s], [px, py + 5 * s]], 1.4 * s, "#ffffff"); } g.restore(); }
};
/** a glass as its own card (bottom at 960, ~200 units wide) */
export const glassCard = (p, h = {}) => glassAt(p, 300, 960, 2, h);
/** the ice pop on its stick, held at (x, y) = bottom of the stick. h: col, bite, drip */
const popAt = (p, x, y, u, h = {}) => { const col = h.col || "#e8642a", w = 20 * u, ht = 40 * u, by = y - 16 * u;
  p.poly(rrect(x - 3 * u, by - 4 * u, x + 3 * u, y, 2 * u), "#d8b480", 1.2 * u);
  const ice = h.bite ? [[x - w / 2, by], [x - w / 2, by - ht + 6 * u], [x - w / 4, by - ht], [x - w / 8, by - ht + 7 * u], [x + w / 8, by - ht + 5 * u], [x + w / 4, by - ht], [x + w / 2, by - ht + 6 * u], [x + w / 2, by]] : rrect(x - w / 2, by - ht, x + w / 2, by, 8 * u);
  p.poly(ice, col, 1.6 * u); p.stroke([[x - w * 0.28, by - ht * 0.8], [x - w * 0.28, by - ht * 0.2]], 2.4 * u, "#ffffff99");
  if (h.drip) p.poly([[x + w * 0.3, by], [x + w * 0.4, by], [x + w * 0.36, by + 8 * u * h.drip]], col, 0.8 * u); };
/** a big ice pop as its own card (stick bottom at 960). h as popAt */
export const popCard = (p, h = {}) => popAt(p, 300, 960, 10, h);

// ---------------- fx ----------------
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

/** frost creeping: ice crystals and sparkles (t 0..1) */
export const fxFrost = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.min(1, t * 2);
  for (let i = 0; i < 12; i++) { const a = i * 2.39, r = 80 + (i % 4) * 70, x = 300 + Math.cos(a) * r, y = 560 + Math.sin(a) * r * 1.2, k = Math.min(1, t * 1.6 - (i % 4) * 0.1); if (k <= 0) continue; const s = 26 * k;
    for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3; p.stroke([[x - Math.cos(b) * s, y - Math.sin(b) * s], [x + Math.cos(b) * s, y + Math.sin(b) * s]], 5, "#eaf6ff"); } }
  g.restore(); };
/** the porch thermometer, degrees F (temp 20..70) */
export const fxThermo = (p, temp) => { const g = p.g, y0 = 860, y1 = 300, yOf = (T) => y0 - (T - 10) / 70 * (y0 - y1);
  p.poly(rrect(240, 240, 360, 940, 30), "#e8e0cc", 7); p.poly(rrect(286, 280, 314, 880, 14), "#ffffff", 4);
  for (let T = 20; T <= 80; T += 10) { const y = yOf(T); p.stroke([[318, y], [338, y]], 4, INK); g.fillStyle = INK; g.font = `bold 26px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(String(T), 282, y); }
  const fy = yOf(32); p.stroke([[280, fy], [350, fy]], 6, "#3a8ad8");
  p.poly([[291, yOf(temp)], [309, yOf(temp)], [309, 880], [291, 880]], temp <= 32 ? "#3a7ad8" : "#d83a3a", 0); p.ell(300, 892, 30, 30, temp <= 32 ? "#3a7ad8" : "#d83a3a", 5); };
/** the stall sign: "EPSICLE 5¢", repainted to "POPSICLE 5¢" (paint 0..1) */
export const fxStallSign = (p, paint = 0) => { const g = p.g;
  p.poly(rrect(20, 360, 580, 640, 16), "#f6ecd0", 8); p.poly(rrect(36, 376, 564, 624, 10), null, 4);
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 92px "DejaVu Serif", Georgia, serif`; g.lineJoin = "round";
  const word = paint >= 1 ? "POPSICLE" : "EPSICLE"; g.lineWidth = 10; g.strokeStyle = "#2a2014"; g.strokeText(word, 300, 470); g.fillStyle = "#d84a3a"; g.fillText(word, 300, 470);
  if (paint > 0 && paint < 1) { g.save(); g.beginPath(); g.rect(40, 400, 520 * paint, 140); g.clip(); p.poly(rrect(40, 405, 560, 535, 6), "#f6ecd0", 0); g.lineWidth = 10; g.strokeText("POPSICLE", 300, 470); g.fillStyle = "#3a7ad8"; g.fillText("POPSICLE", 300, 470); g.restore(); }
  g.font = `bold 54px "DejaVu Sans", Arial, sans-serif`; g.fillStyle = "#2a2014"; g.fillText("5¢", 300, 575); };
/** a rubber stamp slamming down (t 0..1) */
export const fxStamp = (p, t, word = "PATENTED 1924") => { const g = p.g, k = t < 0.15 ? 2.2 - 8 * t : 1, a = Math.min(1, t * 8);
  g.save(); g.translate(300, 520); g.rotate(-0.18); g.scale(k * 0.76, k * 0.76); g.globalAlpha = a; g.lineWidth = 12; g.strokeStyle = "#c8282b"; g.strokeRect(-250, -80, 500, 160);
  g.fillStyle = "#c8282b"; g.font = `900 62px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); };
/** the patent document (k 0..1 slide in) */
export const fxPatent = (p) => { const g = p.g; p.poly([[90, 170], [510, 160], [520, 880], [80, 890]], "#f6efd8", 8);
  g.fillStyle = "#2a2014"; g.textAlign = "center"; g.font = `bold 40px "DejaVu Serif", Georgia, serif`; g.fillText("UNITED STATES", 300, 250); g.fillText("PATENT OFFICE", 300, 300);
  g.font = `italic 30px "DejaVu Serif", Georgia, serif`; g.fillText("Frozen Confectionery", 300, 370); g.fillText("F. W. Epperson", 300, 415);
  for (let i = 0; i < 7; i++) p.stroke([[140, 480 + i * 40], [460, 478 + i * 40]], 3, "#b8b0a0");
  p.poly(rrect(270, 640, 330, 820, 10), "#e8642a", 5); p.poly(rrect(292, 800, 308, 860, 4), "#d8b480", 4); };
/** a speech bubble (t 0..1 pop) */
export const fxSpeech = (p, word, t = 1, col = "#ffffff") => { const g = p.g, k = Math.min(1, t * 5), s = k < 1 ? k * 1.1 : 1.1 - 0.1 * Math.min(1, (t - 0.2) * 4);
  g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500);
  p.ell(300, 470, 220, 130, col, 8); p.poly([[230, 570], [290, 585], [200, 680]], col, 8); p.ell(300, 470, 214, 124, col, 0);
  g.fillStyle = INK; g.font = `900 120px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 300, 478); g.restore(); };
/** the counter: "2,000,000,000" rolling up (k 0..1) */
export const fxCounter = (p, k) => { const g = p.g, n = Math.round(2e9 * Math.min(1, k)), s = n.toLocaleString("en-US");
  p.poly(rrect(10, 380, 590, 620, 20), "#1c1a24", 8); g.fillStyle = "#ffd84a"; g.font = `900 72px "DejaVu Sans Mono", monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 300, 470);
  g.font = `bold 34px "DejaVu Sans", Arial, sans-serif`; g.fillStyle = "#f4f2ec"; g.fillText("SOLD EVERY YEAR", 300, 560); };
/** a moth flutters out of an empty wallet (t 0..1) */
export const fxMoth = (p, t) => { const g = p.g, x = 300 + Math.sin(t * 14) * 60 + t * 80, y = 760 - t * 520, fl = Math.abs(Math.sin(t * 40));
  for (const s of [-1, 1]) p.ell(x + s * 26 * (0.4 + fl * 0.6), y, 26 * (0.4 + fl * 0.6), 34, "#b8ac98", 5, 0, 360, s * 20); p.ell(x, y, 8, 22, "#6a5a48", 4);
  for (let i = 0; i < 3; i++) { const a = t * 30 + i * 2; p.dot(300 + Math.cos(a) * 40, 820 - i * 20 - t * 100, 5, "#d8d0c0"); } };
/** a powder puff from the packet (t 0..1) */
export const fxPowder = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t); for (let i = 0; i < 7; i++) { const a = i * 0.9; p.ell(300 + Math.cos(a) * 90 * t, 560 + Math.sin(a) * 50 * t - 60 * t, 20 + 40 * t, 18 + 30 * t, "#f8d870", 0); } g.restore(); };
/** hearts floating up (t 0..1) */
export const fxHearts = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x = 220 + i * 80 + Math.sin(k * 8 + i) * 20, y = 700 - k * 400, s = 30 * (1 - k * 0.4);
  p.g.save(); p.g.globalAlpha = 1 - k; p.poly([[x, y + s], [x - s, y - s * 0.2], [x - s * 0.5, y - s * 0.8], [x, y - s * 0.4], [x + s * 0.5, y - s * 0.8], [x + s, y - s * 0.2]], "#ff6a8a", 5); p.g.restore(); } };
/** night: a couple of drifting "Zz" (t 0..1 loops) */
export const fxCold = (p, t) => { for (let i = 0; i < 6; i++) { const k = (t + i / 6) % 1, x = 120 + i * 70 + Math.sin(k * 6 + i) * 30, y = 200 + k * 600;
  p.g.save(); p.g.globalAlpha = Math.sin(k * Math.PI); const s = 12; p.stroke([[x - s, y], [x + s, y]], 4, "#ffffff"); p.stroke([[x, y - s], [x, y + s]], 4, "#ffffff"); p.stroke([[x - s * 0.7, y - s * 0.7], [x + s * 0.7, y + s * 0.7]], 3, "#ffffff"); p.g.restore(); } };
