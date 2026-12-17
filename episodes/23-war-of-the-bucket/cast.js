// ================= 23 The War of the Bucket: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront through bbPerson: Modenese militia in yellow-and-blue surcoats, Bolognese militia in red-and-white,
// Passerino Bonacolsi bare-headed under a mail coif, two palio riders, and a pair of present-day visitors in the tower.
// Surcoats carry plain two-colour fields in each city's colours, not any real coat of arms.
// Cards of their own: a side-on horse (for the palio) and the oaken bucket, on a well rope or hanging from its chain.
// Fx: titles, a banner, a name tag, a red stamp, "?!", a twinkle, "!!", smoke, a bloodless dust-and-clang cloud, and a jeer.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.weary = { eye: ["lid", "lid"], brow: [3, 3], mouth: "dash" };
FACE.fierce = { eye: ["small", "small"], brow: [6, 6], mouth: "teeth" };
FACE.glum = { eye: ["dash", "dash"], brow: [-5, -5], mouth: "frown" };
const MOD = { a: "#e8c050", b: "#2a4a8a" };   // Modena: yellow and blue
const BOL = { a: "#c8282b", b: "#f4f2ec" };   // Bologna: red and white
export const BB = {
  mod: { tunic: "#4a5a74", skin: "#e8bc94", style: "surcoat", vest: "#e8c050", band: "#2a4a8a", helm: "kettle", hatCol: "#9aa4b0", hairTop: "#3a2a1a" },
  mod2: { tunic: "#46566e", skin: "#c08a60", style: "surcoat", vest: "#e8c050", band: "#2a4a8a", helm: "kettle", hatCol: "#a4aeb8", hairTop: "#241a12" },
  modK: { tunic: "#52627c", skin: "#e8bc94", style: "surcoat", vest: "#e8c050", band: "#2a4a8a", helm: "greathelm", hatCol: "#a4aeb8", crest: "#2a4a8a" },
  passer: { tunic: "#4a5a74", skin: "#e8bc94", style: "surcoat", vest: "#e8c050", band: "#2a4a8a", helm: "coif", hatCol: "#a8b0ba", beard: "#4a3422" },
  bol: { tunic: "#6a5a62", skin: "#f0c8a0", style: "surcoat", vest: "#c8282b", band: "#f4f2ec", helm: "kettle", hatCol: "#9aa4b0", hairTop: "#4a3422" },
  bol2: { tunic: "#64545c", skin: "#d8a878", style: "surcoat", vest: "#c8282b", band: "#f4f2ec", helm: "kettle", hatCol: "#a4aeb8", hairTop: "#2a2018" },
  bolK: { tunic: "#6e5e66", skin: "#f0c8a0", style: "surcoat", vest: "#c8282b", band: "#f4f2ec", helm: "greathelm", hatCol: "#9aa4b0", crest: "#c8282b" },
  bolW: { tunic: "#6a5a62", skin: "#f0c8a0", style: "surcoat", vest: "#c8282b", band: "#f4f2ec", helm: "coif", hatCol: "#a8b0ba", hairTop: "#4a3422" },
  jock1: { tunic: "#e8c050", skin: "#e8bc94", style: "tee", helm: "cap", hatCol: "#2a4a8a", hairTop: "#3a2a1a" },
  jock2: { tunic: "#2a4a8a", skin: "#c08a60", style: "tee", helm: "cap", hatCol: "#e8c050", hairTop: "#241a12" },
  vis1: { tunic: "#3a6a8a", skin: "#f0c8a0", style: "tee", hairTop: "#4a3422" },
  vis2: { tunic: "#8a5a6a", skin: "#d8a878", style: "lady", shawl: "#e8dcc4", dress: "#8a5a6a", hair: "#2a2018" },
};
export const SHIELD = { mod: MOD, bol: BOL };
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

/** a person.  opts as romanFront plus tip (hat raised 0..1), hold / hold2 { side, item, ... } */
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
    } else if (O.style === "surcoat") {  // a sleeveless surcoat over mail: a mail collar, a broad panel in the city's colours and a leather belt
      const top = chin + 0.02 * HH;
      for (let i = -4; i <= 4; i++) p.ell(tcx + i * 0.11 * Ta, top + 2 * u + Math.abs(i) * 1.1 * u, 2.6 * u, 2.2 * u, "#9aa4b0", 0.7 * u);
      const sc = [[tcx - 0.52 * Ta, top + 0.05 * HH], [tcx + 0.52 * Ta, top + 0.05 * HH], [tcx + 0.6 * Ta, torsoBot + 0.26 * HH], [tcx - 0.6 * Ta, torsoBot + 0.26 * HH]];
      p.poly(sc, O.vest, 1.4 * u);
      if (O.band) p.clip(sc, () => p.poly([[tcx - 0.62 * Ta, chin + 0.46 * HH], [tcx + 0.62 * Ta, chin + 0.34 * HH], [tcx + 0.62 * Ta, chin + 0.62 * HH], [tcx - 0.62 * Ta, chin + 0.74 * HH]], O.band, 0));
      const by = torsoBot - 0.2 * HH; p.band([[0, by], [600, by]], "#6a4426", 0.07 * HH, 1.2 * u);
      p.poly(rrect(tcx - 5 * u, by - 0.035 * HH, tcx + 5 * u, by + 0.035 * HH, 1 * u), "#c8a24a", 1 * u);
    }
  });
  if (O.bow) { const y = chin + 0.04 * HH; p.poly([[tcx, y], [tcx - 10 * u, y - 6 * u], [tcx - 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.poly([[tcx, y], [tcx + 10 * u, y - 6 * u], [tcx + 10 * u, y + 6 * u]], O.bow, 1.2 * u); p.ell(tcx, y, 3 * u, 3 * u, O.bow, 1 * u); }
  if (O.style === "vest" || O.style === "waiter" || O.style === "frock") for (const s of [-1, 1]) p.poly([[tcx + s * 2 * u, chin - 0.02 * HH], [tcx + s * 0.3 * Ta, chin - 0.03 * HH], [tcx + s * 0.2 * Ta, chin + 0.1 * HH]], "#fbf8f0", 1.2 * u);
  if (O.style === "uniform" || O.style === "police") p.poly([[tcx - 0.32 * Ta, chin - 0.04 * HH], [tcx + 0.32 * Ta, chin - 0.04 * HH], [tcx + 0.28 * Ta, chin + 0.08 * HH], [tcx - 0.28 * Ta, chin + 0.08 * HH]], O.style === "uniform" ? "#d8b050" : "#2a3a6a", 1.4 * u);
  if (O.sam) { p.band([[tcx - 0.62 * Ta, torsoBot - 0.24 * HH], [tcx + 0.62 * Ta, torsoBot - 0.24 * HH]], "#6a3a1e", 0.06 * HH, 1 * u); p.band([[tcx + 0.55 * Ta, chin + 0.04 * HH], [tcx - 0.45 * Ta, torsoBot - 0.24 * HH]], "#6a3a1e", 0.04 * HH, 1 * u); }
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
  if (opts.mask) { const my = hc + 0.32 * H.b, mc = "#7a7458";   // a WWI box-respirator mask: face piece, two round eyepieces, a hose to the chest
    p.ell(fx, hc + 0.12 * H.b, H.a * 0.92, H.b * 0.86, mc, 1.6 * u); for (const s of [-1, 1]) { p.ell(fx + s * 13 * u, hc - 0.05 * H.b, 9 * u, 9 * u, "#3a4a52", 1.6 * u); p.ell(fx + s * 13 * u - 3 * u, hc - 0.05 * H.b - 3 * u, 3 * u, 3 * u, "#c8dce4", 0); }
    p.ell(fx, my + 0.2 * H.b, 9 * u, 10 * u, "#5a5440", 1.4 * u); p.stroke([[fx, my + 0.3 * H.b], [fx + 4 * u, chin + 0.1 * HH], [fx - 2 * u, chin + 0.3 * HH]], 6 * u, "#5a5440"); }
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
  else if (item === "mic") { p.stroke([[x, y + 4 * u], [x + side * 2 * u, y - 24 * u]], 4 * u, "#2a2a30"); p.ell(x + side * 2 * u, y - 30 * u, 7 * u, 8 * u, "#9aa0a8", 1.4 * u); p.band([[x, y + 4 * u], [x - side * 6 * u, y + 40 * u]], "#1e1e24", 1.4 * u, 0); }
  else if (item === "camera") { p.poly(rrect(x - 30 * u, y - 34 * u, x + 22 * u, y - 4 * u, 3 * u), "#2a2a30", 1.6 * u); p.poly(rrect(x + side * 20 * u - 8 * u, y - 28 * u, x + side * 20 * u + 8 * u + side * 10 * u, y - 12 * u, 2 * u), "#4a4a52", 1.2 * u);
    for (const d of [-14, 6]) p.ell(x + d * u, y - 46 * u, 12 * u, 12 * u, "#3a3a42", 1.4 * u); p.ell(x + side * 34 * u, y - 20 * u, 5 * u, 5 * u, "#8ab0d8", 1 * u); }
  else if (item === "saw") { p.stroke([[x, y], [x + side * 8 * u, y - 10 * u]], 6 * u, "#8a5a2a"); p.poly([[x + side * 6 * u, y - 14 * u], [x + side * 90 * u, y - 4 * u], [x + side * 88 * u, y + 10 * u], [x + side * 6 * u, y + 2 * u]], "#c8ccd0", 1.4 * u);
    for (let i = 0; i < 12; i++) p.poly([[x + side * (10 + i * 7) * u, y + 2 * u], [x + side * (13.5 + i * 7) * u, y + 7 * u], [x + side * (17 + i * 7) * u, y + 2.4 * u]], "#c8ccd0", 0.6 * u); }
  else if (item === "keys") { p.ell(x, y + 6 * u, 6 * u, 6 * u, null, 1.4 * u); for (const d of [-1, 1]) p.poly(rrect(x + d * 4 * u - 2 * u, y + 10 * u, x + d * 4 * u + 2 * u, y + 24 * u, 1 * u), "#e8c050", 0.8 * u); }
  else if (item === "sketch") { p.poly(rrect(x - 22 * u, y - 40 * u, x + 22 * u, y + 2 * u, 2 * u), "#f2ecd8", 1.4 * u); p.stroke([[x - 16 * u, y - 30 * u], [x - 4 * u, y - 22 * u], [x + 10 * u, y - 28 * u], [x + 14 * u, y - 12 * u]], 1.2 * u, "#5a4a3a");
    p.stroke([[x - 16 * u, y - 10 * u], [x + 14 * u, y - 8 * u]], 1.2 * u, "#5a4a3a"); p.ell(x + 2 * u, y - 18 * u, 3 * u, 3 * u, null, 1 * u); }
  else if (item === "spear" || item === "spearBucket") {
    const tipY = y - 210 * u, lean = side * 14 * u;
    p.stroke([[x - lean * 0.4, y + 60 * u], [x + lean, tipY + 16 * u]], 4.2 * u, "#8a6a48");
    p.poly([[x + lean, tipY - 26 * u], [x + lean + 7 * u, tipY + 6 * u], [x + lean, tipY + 18 * u], [x + lean - 7 * u, tipY + 6 * u]], "#c8ccd0", 1.6 * u);
    if (item === "spearBucket") {
      const bx = x + lean + side * 2 * u, by = tipY + 30 * u;
      p.stroke([[bx - 15 * u, by + 2 * u], [bx, by - 12 * u], [bx + 15 * u, by + 2 * u]], 1.6 * u, INK);
      p.poly([[bx - 17 * u, by + 4 * u], [bx + 17 * u, by + 4 * u], [bx + 13 * u, by + 36 * u], [bx - 13 * u, by + 36 * u]], "#a8824e", 1.6 * u);
      for (const k of [10, 24]) p.stroke([[bx - 16 * u + k * 0.1 * u, by + k * u], [bx + 16 * u - k * 0.1 * u, by + k * u]], 1.6 * u, "#6a4426");
      p.ell(bx, by + 4 * u, 17 * u, 4 * u, "#8a6a40", 1.2 * u);
    } }
  else if (item === "torch") {
    p.stroke([[x - side * 3 * u, y + 34 * u], [x + side * 7 * u, y - 74 * u]], 13 * u, "#6a4426");
    const tx = x + side * 7 * u, ty = y - 78 * u;
    p.band([[tx - 16 * u, ty + 18 * u], [tx + 16 * u, ty + 12 * u]], "#4a3420", 11 * u, 1.6 * u);
    for (let i = 0; i < 4; i++) { const w = (46 - i * 9) * u, h = (74 + i * 30) * u;
      p.poly([[tx - w, ty + 6 * u], [tx - w * 0.35, ty - h * 0.5], [tx - w * 0.1, ty - h], [tx + w * 0.45, ty - h * 0.46], [tx + w, ty + 6 * u]], ["#e8702a", "#f0a030", "#f4c84a", "#ffe9a0"][i], i ? 0 : 2 * u); } }
  else if (item === "shield") {
    const w = 34 * u, hh = 52 * u, sx = x + side * 5 * u, sy = y + 4 * u;
    const sp = [[sx - w, sy - hh], [sx + w, sy - hh], [sx + w, sy + hh * 0.2], [sx, sy + hh], [sx - w, sy + hh * 0.2]];
    p.poly(sp, h.a || "#c8282b", 1.8 * u);
    p.clip(sp, () => p.poly([[sx - w - 2 * u, sy - hh - 2 * u], [sx + w + 2 * u, sy - hh - 2 * u], [sx + w + 2 * u, sy - hh * 0.32], [sx - w - 2 * u, sy - hh * 0.12]], h.b || "#f4f2ec", 0));
    p.ell(sx, sy - hh * 0.1, 5 * u, 5 * u, "#c8a24a", 1.2 * u); }
  else if (item === "banner") {
    p.stroke([[x, y + 40 * u], [x + side * 4 * u, y - 190 * u]], 3.4 * u, "#8a6a48");
    const fx0 = x + side * 4 * u;
    p.poly([[fx0, y - 184 * u], [fx0 + side * 74 * u, y - 176 * u], [fx0 + side * 62 * u, y - 150 * u], [fx0 + side * 74 * u, y - 124 * u], [fx0, y - 130 * u]], h.col || "#c8282b", 1.6 * u);
    p.ell(fx0, y - 194 * u, 4 * u, 4 * u, "#c8a24a", 1 * u); }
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
  if (kind === "campaign") { const by = crown + 0.18 * HH, col = O.hatCol || "#8a7448";   // the WWI campaign hat with its pinched "Montana peak"
    p.ell(cx, by + 2 * u, 0.86 * W, 0.08 * HH, col, 1.8 * u); const body = [[cx - 0.38 * W, by], [cx - 0.3 * W, by - 0.22 * HH], [cx - 0.08 * W, by - 0.42 * HH], [cx, by - 0.3 * HH], [cx + 0.08 * W, by - 0.42 * HH], [cx + 0.3 * W, by - 0.22 * HH], [cx + 0.38 * W, by]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.4 * W, 0.4); p.poly(body, null, 1.8 * u); p.band([[cx - 0.38 * W, by - 0.05 * HH], [cx + 0.38 * W, by - 0.05 * HH]], "#4a3a22", 0.05 * HH, 1 * u); return; }
  if (kind === "brodie") { const by = crown + 0.26 * HH, col = O.hatCol || "#5a5a3a";   // the flat steel "soup bowl" helmet
    p.ell(cx, by, 0.84 * W, 0.1 * HH, col, 1.8 * u); const dome = [...ellPts(cx, by - 0.04 * HH, 0.46 * W, 0.34 * HH, 180, 360, 0, 22)]; p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.46 * W, 0.4); p.poly(dome, null, 1.8 * u);
    p.stroke([[cx - 0.18 * W, by + 0.06 * HH], [cx - 0.3 * W, by + 0.4 * HH]], 1.6 * u, "#3a3020"); return; }
  if (kind === "fieldcap") { const by = crown + 0.22 * HH, col = O.hatCol || "#6e7270";   // a round peakless field cap with a band
    const body = [[cx - 0.46 * W, by], [cx - 0.44 * W, by - 0.22 * HH], [cx + 0.44 * W, by - 0.22 * HH], [cx + 0.46 * W, by]]; p.shadedFill(body, col, mul(col, SH_FELT), light, 0.46 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.ell(cx, by - 0.22 * HH, 0.44 * W, 0.05 * HH, mix(col, "#ffffff", 0.1), 1.4 * u); p.band([[cx - 0.46 * W, by - 0.06 * HH], [cx + 0.46 * W, by - 0.06 * HH]], "#3a3e3c", 0.06 * HH, 1 * u); return; }
  if (kind === "hardhat") { const by = crown + 0.2 * HH, col = O.hatCol || "#f0c030";
    p.ell(cx, by + 1 * u, 0.62 * W, 0.06 * HH, col, 1.8 * u); const dome = [...ellPts(cx, by, 0.5 * W, 0.44 * HH, 180, 360, 0, 22)];
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.5 * W, 0.4); p.poly(dome, null, 1.8 * u); p.stroke([[cx, by - 0.44 * HH], [cx, by - 0.02 * HH]], 5 * u, mix(col, INK, 0.15)); return; }
  if (kind === "visor") { const by = crown + 0.24 * HH; p.band([[cx - 0.5 * W, by], [cx + 0.5 * W, by]], "#2a6a3a", 0.05 * HH, 1.2 * u);
    p.poly([[cx - 0.46 * W, by], [cx + 0.46 * W, by], [cx + 0.36 * W, by + 0.14 * HH], [cx - 0.36 * W, by + 0.14 * HH]], "rgba(60,160,90,0.75)", 1.4 * u); return; }
  if (kind === "slouch") { const by = crown + 0.16 * HH, col = O.hatCol || "#6a5a3a";
    p.ell(cx, by + 3 * u, 0.86 * W, 0.1 * HH, col, 1.8 * u, 0, 360, -4); const body = [...ellPts(cx, by, 0.44 * W, 0.36 * HH, 180, 360, 0, 18)]; p.shadedFill(body, col, mul(col, SH_FELT), light, 0.44 * W, 0.4); p.poly(body, null, 1.8 * u); return; }
  if (kind === "kettle") { const by = crown + 0.22 * HH, col = O.hatCol || "#9aa4b0";   // an iron war hat: a shallow bowl on a wide downturned brim
    const brim = [...ellPts(cx, by + 0.03 * HH, 0.82 * W, 0.12 * HH, 0, 360, 0, 28)];
    p.shadedFill(brim, mix(col, INK, 0.12), mul(col, SH_FELT), light, 0.8 * W, 0.4); p.poly(brim, null, 1.8 * u);
    const dome = [...ellPts(cx, by + 0.01 * HH, 0.47 * W, 0.4 * HH, 180, 360, 0, 22)];
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.47 * W, 0.4); p.poly(dome, null, 1.8 * u);
    p.stroke([[cx, by - 0.39 * HH], [cx, by]], 2 * u, mix(col, INK, 0.3)); p.ell(cx, by - 0.39 * HH, 3 * u, 2.4 * u, "#c8ccd0", 1 * u); return; }
  if (kind === "greathelm") { const col = O.hatCol || "#9aa4b0", chinY = hc + H.b, y0 = crown + 0.1 * HH, y1 = chinY + 0.26 * HH;   // a flat-topped great helm with an eye slit
    const body = [[cx - 0.47 * W, y0 + 0.04 * HH], [cx - 0.44 * W, y0], [cx + 0.44 * W, y0], [cx + 0.47 * W, y0 + 0.04 * HH], [cx + 0.42 * W, y1], [cx - 0.42 * W, y1]];
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.47 * W, 0.4); p.poly(body, null, 1.8 * u);
    p.ell(cx, y0 + 0.02 * HH, 0.45 * W, 0.05 * HH, mix(col, "#ffffff", 0.12), 1.4 * u);
    p.poly(rrect(cx - 0.36 * W, hc - 0.1 * H.b, cx + 0.36 * W, hc + 0.04 * H.b, 2 * u), "#1a1a1e", 1.2 * u);
    p.stroke([[cx, y0 + 0.06 * HH], [cx, y1 - 2 * u]], 2.4 * u, mix(col, INK, 0.3));
    for (let i = -2; i <= 2; i++) for (const k of [0.3, 0.46]) p.ell(cx + i * 7 * u + (i > 0 ? 18 * u : i < 0 ? -18 * u : 0), hc + k * H.b, 2 * u, 2 * u, "#1a1a1e", 0);
    if (O.crest) { p.poly([[cx - 0.1 * W, y0], [cx, y0 - 0.3 * HH], [cx + 0.1 * W, y0]], O.crest, 1.4 * u); }
    return; }
  if (kind === "coif") { const col = O.hatCol || "#a8b0ba";   // a mail hood framing the face
    const pts = [...ellPts(cx, hc - 0.03 * HH, H.a * 1.2, H.b * 1.18, 180, 360, 0, 20), [cx + H.a * 1.2, hc + 0.5 * H.b], [cx + H.a * 0.96, hc + 0.5 * H.b], ...ellPts(cx, hc, H.a * 0.96, H.b * 0.96, 360, 180, 0, 18), [cx - H.a * 0.96, hc + 0.5 * H.b], [cx - H.a * 1.2, hc + 0.5 * H.b]];
    p.poly(pts, col, 1.8 * u);
    p.clip(pts, () => { for (let r = 0; r < 7; r++) for (let c = -6; c <= 6; c++) p.ell(cx + c * 7 * u + (r % 2) * 3.5 * u, hc - 0.9 * H.b + r * 7 * u, 2.4 * u, 2 * u, mul(col, [0.86, 0.88, 0.92]), 0); });
    return; }
  if (kind === "bonnet") { const col = O.hatCol || "#f0e4c8";
    const pts = [...ellPts(cx, hc - 0.04 * HH, H.a * 1.22, H.b * 1.2, 180, 360, 0, 20), [cx + H.a * 1.22, hc + 0.2 * H.b], [cx + H.a * 0.98, hc + 0.2 * H.b], ...ellPts(cx, hc, H.a * 0.98, H.b * 0.98, 360, 180, 0, 18), [cx - H.a * 0.98, hc + 0.2 * H.b], [cx - H.a * 1.22, hc + 0.2 * H.b]];
    p.poly(pts, col, 1.8 * u); for (const s of [-1, 1]) p.stroke([[cx + s * H.a * 1.0, hc + 0.2 * H.b], [cx + s * H.a * 0.5, hc + 1.05 * H.b]], 4 * u, O.ribbon);
    p.ell(cx + H.a * 0.4, hc + 1.05 * H.b, 7 * u, 5 * u, O.ribbon, 1 * u); }
};
export const horseSide = (p, o = {}) => {
  const { ph = 0, col = "#6a4428" } = o, D = mul(col, [0.72, 0.72, 0.78]), light = rad(-120), th = thickAngle(light), ow = 8, g = p.g, two = Math.PI * 2;
  const leg = (x0, y0, k, far) => { const sw = Math.sin((ph + k) * two) * 40, lift = Math.max(0, Math.cos((ph + k) * two)) * 28;
    const kx = x0 + sw * 0.5, ky = (y0 + 930) / 2 - lift * 0.5, fx = x0 + sw, fy = 950 - lift;
    p.stroke([[x0, y0], [kx, ky], [fx, fy]], 30 + 12, INK); p.stroke([[x0, y0], [kx, ky], [fx, fy]], 30, far ? D : col); p.ell(fx + 4, fy + 6, 20, 12, "#2a2420", 5); };
  const bob = Math.abs(Math.sin(ph * two)) * 8;
  g.save(); g.translate(0, -bob);
  leg(420, 640, 0.5, true); leg(170, 640, 0, true);
  p.stroke([[100, 560], [60, 640], [70, 720]], 40, "#2a2420");                                        // tail
  const bp = blobPts(300, 590, { a: 190, b: 95, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 8 });
  p.shadedFill(bp, col, D, light, 190, 0.45); p.inkRing(bp, ow, th);
  p.band([[200, 520], [400, 520]], "#2a2420", 26, 3); p.band([[300, 500], [300, 680]], "#2a2420", 20, 3);     // harness
  leg(440, 650, 0, false); leg(190, 650, 0.5, false);
  // neck and head
  const neck = [[430, 520], [520, 360], [575, 380], [520, 600]];
  p.shadedFill(neck, col, D, light, 80, 0.4); p.poly(neck, null, ow);
  const hp = [[515, 330], [600, 345], [660, 420], [650, 450], [600, 445], [535, 400]]; p.shadedFill(hp, col, D, light, 70, 0.4); p.poly(hp, null, ow);
  p.ell(560, 335, 14, 30, col, 6, 0, 360, 20); p.stroke([[505, 345], [470, 400], [450, 470], [430, 530]], 22, "#2a2420");          // ear, mane
  p.ell(575, 370, 8, 9, INK, 0); p.dot(577, 367, 3, "#ffffff"); p.ell(640, 430, 5, 4, INK, 0);
  p.stroke([[600, 440], [560, 480], [500, 520]], 4, "#2a2420");
  g.restore();
};

/** the oaken bucket: staves, two iron hoops and an iron bail.
 *  o: pose "plain" (standing), "rope" (hanging on a well rope), "chain" (hanging in chains, tower-style),
 *     sw (degrees of swing about the bail), tip (0..1 tilted over as it is lifted off), bare (no water) */
export const bucket = (p, o = {}) => {
  const { pose = "plain", sw = 0, tip = 0, bare = true } = o, g = p.g;
  const BY = 950, TOPW = 108, BOTW = 86, H = 196, TY = BY - H;
  const bail = [300, TY - 86];
  if (pose !== "plain") {   // the line it hangs from, running up out of frame
    const up = [[300, 0], [300, TY - 92]];
    if (pose === "chain") { for (let i = 0; i < 11; i++) p.ell(300, 8 + i * ((TY - 100) / 10), 11, 17, "#8a929c", 4); }
    else { p.stroke(up, 9, "#8a6a40"); p.stroke(up, 4, "#a8824e"); }
  }
  g.save(); g.translate(300, bail[1]); g.rotate((sw + tip * 68) * Math.PI / 180); g.translate(-300, -bail[1]);
  p.stroke([[300 - TOPW * 0.92, TY + 10], [300 - TOPW * 0.6, TY - 78], [300, bail[1] - 4], [300 + TOPW * 0.6, TY - 78], [300 + TOPW * 0.92, TY + 10]], 9, "#6a727c");   // the bail
  p.ell(300, bail[1] - 6, 15, 13, null, 7);
  const body = [[300 - TOPW, TY], [300 + TOPW, TY], [300 + BOTW, BY], [300 - BOTW, BY]];
  p.shadedFill(body, "#a8824e", "#6e5230", rad(-120), TOPW, 0.42); p.inkRing(body, 9, thickAngle(rad(-120)));
  for (let i = -3; i <= 3; i++) {   // stave seams, splayed with the taper
    const t = i / 4;
    p.stroke([[300 + TOPW * t, TY + 6], [300 + BOTW * t, BY - 6]], 3, "#6e5230");
  }
  for (const k of [0.2, 0.74]) {   // two iron hoops
    const w = TOPW + (BOTW - TOPW) * k, yy = TY + H * k;
    p.poly([[300 - w - 3, yy - 10], [300 + w + 3, yy - 10], [300 + w + 3, yy + 10], [300 - w - 3, yy + 10]], "#78808c", 4);
    p.stroke([[300 - w, yy - 3], [300 + w, yy - 3]], 3, "#a8b0ba");
  }
  p.ell(300, TY, TOPW, 23, "#5a4228", 9);                                   // the mouth, seen a little from above
  if (!bare) p.ell(300, TY + 16, TOPW * 0.84, 17, "#4a7a8a", 0);
  else p.ell(300, TY + 14, TOPW * 0.84, 17, "#7a5c38", 0);
  g.restore();
};
// ---------------- fx ----------------
const pop = (t, a = 6) => { const k = Math.min(1, t * a); return k < 1 ? 0.4 + 0.8 * k : 1.2 - 0.2 * Math.min(1, (t - 1 / a) * 4); };
const bigText = (p, text, size, col, x = 300, y = 500, rot = -0.06, s = 1) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `900 ${size}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); };
/** a big stamped label (t 0..1) */
export const fxTitle = (p, t = 1, text = "1790s", col = "#ffd23a", size = 120) => bigText(p, text, size, col, 300, 500, -0.06, pop(t));
/** a red rubber stamp (t 0..1) */
export const fxStamp = (p, t = 1, word = "SOLD OUT") => { const g = p.g, k = Math.min(1, t * 7), s = 2.2 - 1.2 * k; g.save(); g.translate(300, 500); g.rotate(-0.2); g.scale(s, s); g.globalAlpha = Math.min(1, k * 1.5);
  g.strokeStyle = "#c8282b"; g.lineWidth = 12; g.strokeRect(-260, -70, 520, 140); g.lineWidth = 4; g.strokeRect(-244, -54, 488, 108);
  g.fillStyle = "#c8282b"; g.font = `900 ${word.length > 8 ? 70 : 96}px "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 4); g.restore(); };
/** a ribbon banner with text (t 0..1) */
export const fxBanner = (p, t, text = "LORD DEXTER") => { const g = p.g, s = pop(t, 7); g.save(); g.translate(300, 500); g.scale(s, s); g.rotate(-0.05); g.translate(-300, -500);
  for (const sd of [-1, 1]) p.poly([[300 + sd * 250, 450], [300 + sd * 300, 470], [300 + sd * 280, 500], [300 + sd * 300, 530], [300 + sd * 250, 550]], "#5a1e4a", 6);
  p.poly(rrect(60, 430, 540, 570, 8), "#7a2a6a", 8); bigText(p, text, text.length > 10 ? 56 : 70, "#ffe48a", 300, 502, 0, 1);
  for (let i = 0; i < 3; i++) p.poly([[230 + i * 70, 420], [245 + i * 70, 380], [260 + i * 70, 420]], "#ffd23a", 4); g.restore(); };
/** a big "?!" pop (t 0..1) */
export const fxHuh = (p, t = 1, text = "?!") => bigText(p, text, 240, "#ff5a3a", 300, 500, 0.1, pop(t));
/** a sun twinkle */
export const fxTwinkle = (p, t) => { const k = Math.sin(Math.min(1, t) * Math.PI), r = 150 * k; if (r < 2) return;
  p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fffbe0", 8); };
/** thick grey smoke rising (t loops) */
export const fxSmoke = (p, t) => { const g = p.g; for (let i = 0; i < 6; i++) { const k = (t + i / 6) % 1; g.save(); g.globalAlpha = 0.85 * (1 - k);
  p.ell(300 + Math.sin(i * 2.1 + k * 3) * 60 + k * 40, 950 - k * 850, 50 + k * 110, 44 + k * 90, i % 2 ? "#5a5a62" : "#6e6e76", 0); g.restore(); } };
/** a gold name tag on a ribbon (t 0..1) */
export const fxTag = (p, t, name = "OSCAR") => { const g = p.g, s = pop(t, 7); g.save(); g.translate(300, 520); g.scale(s, s); g.rotate(-0.05); g.translate(-300, -520);
  p.poly([[230, 300], [370, 300], [330, 430], [270, 430]], "#c8282b", 6); p.ell(300, 540, 190, 120, "#e8c050", 10); p.ell(300, 540, 160, 94, null, 4);
  bigText(p, name, name.length > 5 ? 64 : 84, "#1e2a4a", 300, 545, 0, 1); g.restore(); };
/** a "!!" pop (t 0..1) */
export const fxBang = (p, t) => bigText(p, "!!", 230, "#ff5a3a", 300, 500, 0.08, pop(t, 8));
/** a bloodless scuffle: a boiling dust cloud with helmets and spear shafts poking out of it (t loops) */
export const fxFray = (p, t) => {
  const g = p.g, k = (t % 1);
  const puff = (x, y, rx, ry, c, ol = 0) => p.ell(x, y, rx, ry, c, ol);
  const at = (i) => { const a = i * 0.9 + k * 1.6, sp = 1 + 0.1 * Math.sin(a * 1.7);
    return [300 + Math.cos(i * 2.39) * (40 + 185 * ((i * 7) % 11) / 11), 620 - Math.abs(Math.sin(i * 1.31)) * 230 + 24 * Math.sin(a),
      (92 + 34 * Math.sin(a)) * sp, (78 + 26 * Math.cos(a * 1.3)) * sp]; };
  for (let i = 0; i < 18; i++) { const [x, y, rx, ry] = at(i); puff(x, y, rx + 5, ry + 5, '#8a7352', 0); }   // one soft rim behind the whole cloud
  for (let i = 0; i < 18; i++) { const [x, y, rx, ry] = at(i); puff(x, y, rx, ry, ['#b49a72', '#c6b08a', '#d8c6a2'][i % 3]); }
  for (let i = 0; i < 8; i++) {                                      // spear shafts at every angle
    const a = -1.05 + i * 0.3 + 0.08 * Math.sin(k * 6.3 + i * 1.7), x0 = 110 + i * 54, y0 = 800;
    const L = 250 + 46 * Math.sin(i * 2.1);
    p.stroke([[x0, y0], [x0 + Math.sin(a) * L, y0 - Math.cos(a) * L]], 13, '#7a5c3a');
    p.poly([[x0 + Math.sin(a) * (L + 32), y0 - Math.cos(a) * (L + 32)],
            [x0 + Math.sin(a) * L + Math.cos(a) * 16, y0 - Math.cos(a) * L + Math.sin(a) * 16],
            [x0 + Math.sin(a) * L - Math.cos(a) * 16, y0 - Math.cos(a) * L - Math.sin(a) * 16]], '#cdd3da', 6);
  }
  for (let i = 0; i < 6; i++) {                                      // a bank of dust in front of the shafts
    const a = i * 1.05 + k * 2.1;
    puff(300 + Math.cos(a) * 200, 790 + 36 * Math.sin(a * 1.4), 110, 72, i % 2 ? '#bda888' : '#cdbb96');
  }
  for (let i = 0; i < 5; i++) {                                      // the tops of helmets bobbing in it, last so they read
    const x = 118 + i * 92, y = 742 + 26 * Math.sin(i * 1.9 + k * 6.3);
    p.ell(x, y, 62, 30, i % 2 ? '#9aa4b0' : '#b0b8c2', 8, 180, 360);
    p.ell(x, y + 2, 74, 12, '#8a929c', 7);
  }
  bigText(p, 'CLANG', 128, '#ffd23a', 300, 300, -0.09, 0.92 + 0.12 * Math.sin(k * 6.3));
};
/** a jeer thrown over a wall: a cupped hand and a big rude noise (t 0..1) */
export const fxJeer = (p, t) => {
  const g = p.g, s = pop(t, 6); g.save(); g.translate(300, 520); g.scale(s, s); g.translate(-300, -520);
  for (let i = 0; i < 4; i++) { const k = 0.3 + i * 0.24;
    p.stroke(ellPts(170, 520, 70 + i * 46, 56 + i * 38, 300, 60, 0, 14), 9, `rgba(255,210,58,${1 - i * 0.2})`); }
  bigText(p, "NYAH!", 104, "#ff5a3a", 360, 520, -0.06, 1); g.restore();
};
