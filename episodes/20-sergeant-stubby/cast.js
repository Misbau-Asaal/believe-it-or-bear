// ================= 20 Sergeant Stubby: cast, held props and fx (appended to the toon library) =================
// People reuse romanFront through bbPerson: Private Robert Conroy and two other 102nd Infantry doughboys (olive drab, campaign hats in
// camp, steel helmets in the trenches, gas masks via opts.mask), a stern officer in a peaked cap, a spy in a grey coat and field cap, and
// townsfolk at the welcome-home parade. Stubby is his own card: a brindle-and-white bull terrier mix with a stub tail, drawn sitting,
// saluting, trotting, sniffing or leaping, as a puppy, peeking out of a coat, or wearing his chamois coat with medals and chevrons.
// Fx: titles, a name tag, banners, a stamp, hearts, Zzz, "WOOF!", a gas cloud, "!!" and a twinkle.
FACE.smug = { eye: ["dot", "lid"], brow: [0, -2], mouth: "smirk" };
FACE.awe = { eye: ["shock", "shock"], brow: [-4, -4], mouth: "o" };
FACE.fond = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "smile" };
FACE.proud = { eye: ["lid", "lid"], brow: [1, -3], mouth: "smirk" };
export const BB = {
  conroy: { tunic: "#6e6a3e", skin: "#f0c8a0", style: "uniform", vest: "#6e6a3e", lapel: "#62603a", helm: "campaign", hatCol: "#8a7448", hairTop: "#3a2a1a" },
  doughboy: { tunic: "#6a6640", skin: "#e8bc94", style: "uniform", vest: "#6a6640", lapel: "#5e5c38", helm: "campaign", hatCol: "#8a7448", hairTop: "#6a4422", moustache: "#6a4422" },
  doughboy2: { tunic: "#706a42", skin: "#c89068", style: "uniform", vest: "#706a42", lapel: "#64603a", helm: "campaign", hatCol: "#8a7448", hairTop: "#1e1814" },
  officer: { tunic: "#5e5a36", skin: "#f0caa4", style: "uniform", vest: "#5e5a36", lapel: "#52502e", helm: "cap", hatCol: "#5e5a36", hairTop: "#8a8478", moustache: "#8a8478", sam: true },
  spy: { tunic: "#6e7270", skin: "#eec4a0", style: "frock", vest: "#5a5e5c", cravat: "#3a3e3c", helm: "fieldcap", hatCol: "#6e7270", hairTop: "#c8a860", moustache: "#c8a860" },
  town1: { tunic: "#3a5a8a", skin: "#f2cca8", style: "vest", vest: "#c8b090", helm: "boater", hatCol: "#e8d8a8", hairTop: "#5a3a24" },
  town2: { tunic: "#8a3a4a", skin: "#eec4a0", style: "lady", shawl: "#f4f0e4", dress: "#8a3a4a", hair: "#4a2a14" },
  town3: { tunic: "#4a6a4a", skin: "#a87050", style: "vest", vest: "#8a6a44", helm: "fedora", hatCol: "#4a3a2a", hairTop: "#1e1410" },
  kid: { tunic: "#c8602a", skin: "#f2cca8", style: "tee", helm: "cap", hatCol: "#3a4a6a", hairTop: "#8a5a2a" },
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
  if (kind === "bonnet") { const col = O.hatCol || "#f0e4c8";
    const pts = [...ellPts(cx, hc - 0.04 * HH, H.a * 1.22, H.b * 1.2, 180, 360, 0, 20), [cx + H.a * 1.22, hc + 0.2 * H.b], [cx + H.a * 0.98, hc + 0.2 * H.b], ...ellPts(cx, hc, H.a * 0.98, H.b * 0.98, 360, 180, 0, 18), [cx - H.a * 0.98, hc + 0.2 * H.b], [cx - H.a * 1.22, hc + 0.2 * H.b]];
    p.poly(pts, col, 1.8 * u); for (const s of [-1, 1]) p.stroke([[cx + s * H.a * 1.0, hc + 0.2 * H.b], [cx + s * H.a * 0.5, hc + 1.05 * H.b]], 4 * u, O.ribbon);
    p.ell(cx + H.a * 0.4, hc + 1.05 * H.b, 7 * u, 5 * u, O.ribbon, 1 * u); }
};


// ---------------- Stubby ----------------
const DOG = { coat: "#8a5e3c", shade: "#6a4429", white: "#f6efe2", nose: "#1e1c22", ear: "#d89a8a", eye: "#2a1e16", tongue: "#e8707a", stripe: "#4a2e1c" };
const inkLine = (p, pts, w, col) => { p.stroke(pts, w + 9, INK); p.stroke(pts, w, col); };
const brindle = (p, cx, cy, rx, ry, n = 7) => { for (let i = 0; i < n; i++) { const x = cx - rx * 0.75 + (i / (n - 1)) * rx * 1.5; p.stroke([[x - 8, cy - ry * 0.7], [x + 6, cy - ry * 0.2], [x - 4, cy + ry * 0.3]], 7, DOG.stripe); } };
const dogEyes = (p, x, y, expr, look, blink, s = 1) => {
  if (blink || expr === "happy") { p.stroke([[x - 16 * s, y + 4 * s], [x, y - 8 * s], [x + 16 * s, y + 4 * s]], 6 * s, INK); return; }
  const big = expr === "hope" || expr === "alert" ? 1.3 : 1.1; p.ell(x, y, 15 * s * big, 17 * s * big, DOG.eye, 3 * s); p.ell(x + look * 4 * s - 4 * s, y - 6 * s, 6 * s, 6 * s, "#ffffff", 0); };
/** the chamois coat: a blanket over the back with medals and three chevrons */
const coat = (p, x, y, w, h) => { p.poly(rrect(x - w, y - h, x + w, y + h, 26), "#c8a468", 6); p.poly(rrect(x - w + 14, y - h + 14, x + w - 14, y + h - 14, 18), null, 3);
  for (let i = 0; i < 3; i++) p.stroke([[x - w + 30, y - 30 + i * 22], [x - w + 55, y - 48 + i * 22], [x - w + 80, y - 30 + i * 22]], 9, "#2a3a6a");
  for (let i = 0; i < 4; i++) { const mx = x - 20 + i * 40, my = y - 10 + (i % 2) * 18; p.poly(rrect(mx - 8, my - 22, mx + 8, my - 6, 2), ["#c8282b", "#2a4a8a", "#e8c050", "#3a8a4a"][i], 2); p.ell(mx, my + 4, 13, 13, "#e8c050", 3); } };
/** Stubby. o: pose "sit" | "salute" | "trot" | "sniff" | "leap", expr "calm" | "hope" | "happy" | "alert" | "bark", look -1..1, phase, wag,
 *  bob, blink, puppy, coat (his chamois coat with medals), peek (just his head, for peeking out of a coat) */
export const stubby = (p, o = {}) => {
  const { pose = "sit", expr = "calm", look = 0, phase = 0, wag = 0, bob = 0, blink = false, puppy = false } = o, g = p.g;
  const open = expr === "happy" || expr === "hope" || expr === "bark";
  const frontHead = (hx, hy, hk) => {
    for (const s of [-1, 1]) { const tip = [hx + s * 112 * hk, hy - 140 * hk]; p.poly([[hx + s * 50 * hk, hy - 60 * hk], tip, [hx + s * 120 * hk, hy - 30 * hk]], DOG.coat, 6); p.poly([[hx + s * 62 * hk, hy - 62 * hk], [tip[0] - s * 8 * hk, tip[1] + 24 * hk], [hx + s * 108 * hk, hy - 40 * hk]], DOG.ear, 0); }
    p.ell(hx, hy, 132 * hk, 112 * hk, DOG.coat, 6); brindle(p, hx, hy - 40 * hk, 90 * hk, 40 * hk, 5);
    p.poly([[hx - 26 * hk, hy - 110 * hk], [hx + 26 * hk, hy - 110 * hk], [hx + 44 * hk, hy + 40 * hk], [hx - 44 * hk, hy + 40 * hk]], DOG.white, 0);
    p.ell(hx, hy + 52 * hk, 74 * hk, 54 * hk, DOG.white, 4);
    for (const s of [-1, 1]) dogEyes(p, hx + s * 56 * hk, hy - 10 * hk, expr, look, blink, hk);
    const ny = hy + 30 * hk; p.poly(rrect(hx - 22 * hk, ny - 12 * hk, hx + 22 * hk, ny + 10 * hk, 9 * hk), DOG.nose, 3); p.ell(hx - 7 * hk, ny - 5 * hk, 5 * hk, 3 * hk, "#6a6870", 0);
    p.stroke([[hx, ny + 10 * hk], [hx, ny + 24 * hk]], 4, INK);
    if (open) { p.poly([[hx - 34 * hk, ny + 26 * hk], [hx + 34 * hk, ny + 26 * hk], [hx + 20 * hk, ny + (expr === "bark" ? 66 : 52) * hk], [hx - 20 * hk, ny + (expr === "bark" ? 66 : 52) * hk]], "#7a2a32", 4); p.ell(hx, ny + 54 * hk, 16 * hk, 18 * hk, DOG.tongue, 3); }
    else for (const s of [-1, 1]) p.stroke([[hx, ny + 24 * hk], [hx + s * 16 * hk, ny + 32 * hk], [hx + s * 30 * hk, ny + 26 * hk]], 4, INK); };
  if (o.peek) { frontHead(300, 700, 1.4); return; }
  if (pose === "sit" || pose === "salute") {
    const hy = (puppy ? 520 : 480) + bob, hx = 300, hk = puppy ? 1.15 : 1;
    p.ell(400, 870, 26, 18, DOG.coat, 5);   // the stubby tail, sticking out to one side
    for (const s of [-1, 1]) p.ell(300 + s * 100, 900, 92, 74, DOG.coat, 6);
    p.ell(300, 770 + bob * 0.5, 130, puppy ? 160 : 186, DOG.coat, 6); brindle(p, 300, 760, 110, 80, 6); p.ell(300, 740 + bob * 0.5, 80, 132, DOG.white, 0);
    const legs = pose === "salute" ? [348] : [252, 348];
    for (const x of legs) { p.poly(rrect(x - 27, 805, x + 27, 965, 18), DOG.white, 5); p.ell(x, 960, 34, 16, DOG.white, 5); }
    if (o.coat) coat(p, 300, 760, 120, 96);
    p.ell(hx, hy + 90 * hk, 120 * hk, 60 * hk, DOG.white, 6);
    frontHead(hx, hy, hk);
    if (pose === "salute") { inkLine(p, [[262, 700], [150, 600], [176, hy - 74]], 50, DOG.white); p.ell(184, hy - 84, 32, 22, DOG.white, 5, 0, 360, -30); }
    return; }
  // side poses face +x (right); flip the card for the other way
  const ph = phase * Math.PI * 2;
  const leg = (sx, sy, len, a, lift, col, near) => { const kx = sx + Math.sin(a) * len * 0.5, ky = sy + len * 0.5 - lift * 0.4, fx = sx + Math.sin(a) * len, fy = sy + len - lift;
    inkLine(p, [[sx, sy], [kx, ky], [fx, fy]], near ? 46 : 42, col); p.ell(fx + 10, fy - 2, 26, 14, near ? DOG.white : DOG.shade, 4); };
  const sideHead = (hx, hy, tilt = 0) => { g.save(); g.translate(hx, hy); g.rotate(tilt); g.translate(-hx, -hy);
    p.ell(hx - 50, hy + 90, 100, 104, DOG.coat, 6); p.ell(hx - 30, hy + 120, 70, 60, DOG.white, 0);
    p.poly([[hx - 66, hy - 40], [hx - 58, hy - 150], [hx - 10, hy - 60]], DOG.shade, 6);
    p.ell(hx, hy, 104, 90, DOG.coat, 6); brindle(p, hx - 20, hy - 30, 60, 30, 4);
    p.ell(hx + 74, hy + 30, 62, 46, DOG.white, 6); p.poly(rrect(hx + 114, hy + 6, hx + 146, hy + 34, 12), DOG.nose, 3);
    if (open) { p.poly([[hx + 56, hy + 60], [hx + 134, hy + 54], [hx + 96, hy + (expr === "bark" ? 104 : 90)]], "#7a2a32", 4); p.ell(hx + 92, hy + 92, 13, 20, DOG.tongue, 3); }
    else p.stroke([[hx + 130, hy + 50], [hx + 96, hy + 62], [hx + 62, hy + 56]], 4, INK);
    p.poly([[hx - 64, hy - 46], [hx - 46, hy - 160], [hx + 6, hy - 70]], DOG.coat, 6); p.poly([[hx - 50, hy - 58], [hx - 42, hy - 136], [hx - 8, hy - 74]], DOG.ear, 0);
    dogEyes(p, hx + 46, hy - 16, expr, look * 0.3 + 0.6, blink, 1); g.restore(); };
  if (pose === "trot" || pose === "sniff") {
    const by = 690 + bob + Math.abs(Math.sin(ph)) * -6, sw = 0.34;
    leg(400, by + 30, 205, Math.sin(ph + Math.PI) * sw, Math.max(0, Math.sin(ph + Math.PI)) * 36, DOG.shade, false);
    leg(180, by + 30, 205, Math.sin(ph) * sw, Math.max(0, Math.sin(ph)) * 36, DOG.shade, false);
    p.ell(86, by - 50, 24, 18, DOG.coat, 5);
    p.ell(290, by, 196, 108, DOG.coat, 6); brindle(p, 280, by - 20, 160, 70, 8); p.ell(310, by + 58, 140, 40, DOG.white, 0);
    if (o.coat) coat(p, 270, by - 10, 130, 80);
    leg(385, by + 30, 205, Math.sin(ph) * sw, Math.max(0, Math.sin(ph)) * 36, DOG.white, true);
    leg(195, by + 30, 205, Math.sin(ph + Math.PI) * sw, Math.max(0, Math.sin(ph + Math.PI)) * 36, DOG.coat, true);
    sideHead(440, by - 160, pose === "sniff" ? -0.35 : 0); return; }
  // leap: hind legs planted, body reared up toward the right, front paws reaching (and teeth on something)
  const pw = (x, y, near) => p.ell(x + 8, y, 26, 14, near ? DOG.white : DOG.shade, 4), sv = Math.sin(ph) * 10;
  inkLine(p, [[230, 730], [262, 850], [222, 958]], 44, DOG.shade); pw(222, 958, false);
  p.ell(150, 680, 22, 18, DOG.coat, 5);
  inkLine(p, [[410, 520], [480, 548 + sv], [540, 520 + sv]], 42, DOG.shade); pw(540, 520 + sv, false);
  p.ell(310, 600, 180, 102, DOG.coat, 6, 0, 360, -52); brindle(p, 300, 580, 110, 60, 6);
  inkLine(p, [[256, 716], [296, 842], [252, 958]], 48, DOG.coat); pw(252, 958, true);
  inkLine(p, [[420, 545], [492, 580 - sv], [556, 556 - sv]], 46, DOG.white); pw(556, 556 - sv, true);
  sideHead(400, 330, -0.12);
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
/** little hearts drifting up (t loops) */
export const fxHearts = (p, t) => { for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1, x = 200 + i * 70 + Math.sin(k * 6 + i) * 20, y = 800 - k * 600, r = 26 * Math.sin(k * Math.PI);
  if (r < 2) continue; p.poly([[x, y + r], [x - r * 1.2, y - r * 0.2], [x - r * 0.6, y - r], [x, y - r * 0.5], [x + r * 0.6, y - r], [x + r * 1.2, y - r * 0.2]], "#ff6a8a", 4); } };
/** "Zzz" floating up (t loops) */
export const fxZzz = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, g = p.g; g.save(); g.globalAlpha = Math.sin(k * Math.PI);
  bigText(p, "z", 60 + k * 70, "#e8eef8", 250 + k * 120 + Math.sin(k * 6) * 20, 800 - k * 520, -0.2, 1); g.restore(); } };
/** "WOOF!" with motion lines (t 0..1) */
export const fxWoof = (p, t) => { const s = pop(t, 8), g = p.g; g.save(); g.translate(300, 500); g.scale(s, s); g.translate(-300, -500);
  for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; p.stroke([[300 + Math.cos(a) * 200, 500 + Math.sin(a) * 200], [300 + Math.cos(a) * 270, 500 + Math.sin(a) * 270]], 10, "#ffd23a"); }
  bigText(p, "WOOF!", 120, "#ffffff", 300, 500, -0.08, 1); g.restore(); };
/** a creeping yellow-green gas cloud (t loops its churn; k 0..1 grows it) */
export const fxGas = (p, t, k = 1) => { const g = p.g; g.save(); g.globalAlpha = 0.75 * Math.min(1, k * 1.5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * Math.PI * 2 * (i % 2 ? 1 : -1) * 0.2, x = 300 + Math.cos(i * 2.3) * 200 * k, y = 820 - Math.abs(Math.sin(i * 1.7)) * 260 * k + Math.sin(a) * 20;
    p.ell(x + Math.cos(a) * 20, y, (70 + (i % 3) * 30) * (0.5 + 0.5 * k), (54 + (i % 2) * 20) * (0.5 + 0.5 * k), i % 3 ? "#c8cc6a" : "#a8b452", 0); } g.restore(); };
/** a "!!" pop (t 0..1) */
export const fxBang = (p, t) => bigText(p, "!!", 230, "#ff5a3a", 300, 500, 0.08, pop(t, 8));
/** a little fold-out map of the trenches, in the spy's style (t 0..1) */
export const fxMap = (p, t) => { const s = pop(t, 6), g = p.g; g.save(); g.translate(300, 500); g.scale(s, s); g.rotate(0.06); g.translate(-300, -500);
  p.poly(rrect(90, 280, 510, 720, 10), "#f2ecd8", 8); for (let i = 0; i < 3; i++) p.stroke([[120, 380 + i * 110], [220, 350 + i * 110], [320, 400 + i * 110], [480, 360 + i * 110]], 8, "#6a5a4a");
  bigText(p, "X", 80, "#c8282b", 380, 470, 0, 1); bigText(p, "SECRET", 46, "#2a2420", 300, 650, -0.04, 1); g.restore(); };
