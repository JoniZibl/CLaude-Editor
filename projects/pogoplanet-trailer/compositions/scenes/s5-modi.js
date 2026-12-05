/* Scene 5 – 0:22–0:26 – "SPIELMODI" → "BIS ZU 4 SPIELER"
   Bar 1 (local 0–2): four slanted panels with the real mode art (race level, ruin arena, online planet,
   editor grid) sit dimmed; on every beat one panel lights up and the website's red mode tile slams in
   (back.out) with a short wobble (expo.out) + its Bungee label: RENNEN · FIGHT · ONLINE · EDITOR.
   16:9 = a row of four, Reel = 2×2. At 1.84 the panels split away (power2.in).
   Bar 2 (local 2–4): four pogos (crown, tiger, dino, mitre) drop onto the start platform in the moon
   forest on the bar line and hop on every beat (P1+P3 front flip on beat 2, P2+P4 back flip on beat 3)
   – "BIS ZU 4 SPIELER", the 4 slams in on beat 2 (hit timed exactly on the beat). Exit: they launch out of the frame (power2.in) while the headline flies off.
*/
// @sfx impact 0.00 0.34
// @sfx impact 0.50 0.24
// @sfx impact 1.00 0.26
// @sfx impact 1.50 0.30
// @sfx whoosh 1.82 0.26
// @sfx boing 2.00 0.50
// @sfx pop 2.50 0.40
// @sfx boing 3.00 0.28
// @sfx whoosh 3.62 0.32
PPT.scene("s5", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const clamp = ctx.clamp;
  const hop01 = (u) => 4 * u * (1 - u);
  const pw2i = ctx.ease("power2.in"), pw3o = ctx.ease("power3.out"), sio = ctx.ease("sine.inOut");
  const INK = "#0b151d";
  const px = (v) => v.toFixed(1) + "px";

  /** cover a box with an image, focus point (fx, fy) in image fractions; returns geometry */
  function cover(src, iw, ih, parent, box, fx, fy, over) {
    const s = Math.max(box.w / iw, box.h / ih) * (over || 1);
    const w = iw * s, h = ih * s;
    const el = ctx.img(src, { parent, w, h });
    let x = box.x + box.w / 2 - fx * w, y = box.y + box.h / 2 - fy * h;
    x = Math.min(box.x, Math.max(box.x + box.w - w, x));
    y = Math.min(box.y, Math.max(box.y + box.h - h, y));
    gsap.set(el, { x, y });
    return { el, x, y, w, h };
  }

  // =====================================================================================
  // BAR 2 STAGE (built first = underneath; revealed when the panels split at 1.84)
  // =====================================================================================
  const st = ctx.layer(1);
  const groundY = ctx.pick(866, 1250);
  gsap.set(st, { transformOrigin: "50% " + (groundY / H * 100).toFixed(1) + "%" });
  const bg = ctx.worldBg(2, { parent: st, portraitHeight: 0.72 });
  // moon-light glow behind the players (silhouette contrast for the ink bodies)
  const glow2 = ctx.el("div", "abs", st, {
    width: px(W * 1.3), height: px(H * 0.9), borderRadius: "50%",
    background: "radial-gradient(closest-side, rgba(255,248,232,.42), rgba(160,220,230,.16) 55%, rgba(160,220,230,0) 100%)",
  });
  gsap.set(glow2, { x: W / 2 - W * 0.65, y: groundY - H * 0.62 });

  // the start platform: real menu ground, stretched into one long ledge
  const platW = ctx.pick(1560, 1010), platH = ctx.pick(250, 210);
  const plat = ctx.img("ui/menu_ground.png", { parent: st, w: platW, h: platH });
  gsap.set(plat, { x: W / 2 - platW / 2, y: groundY - platH * 0.05 });

  // players
  const PL = [
    { hat: 12, stick: "c20", col: "#b8323a", txt: "#f3ead6", h: 105 },
    { hat: 64, stick: "c33", col: "#4aa3df", txt: "#0b151d", h: 130 },
    { hat: 104, stick: "flower", col: "#2e8059", txt: "#f3ead6", h: 95 },
    { hat: 24, stick: "phoenix", col: "#f7c548", txt: "#0b151d", h: 120 },
  ];
  const S = ctx.pick(0.98, 0.92);
  const SP = ctx.pick(350, 236);
  const CEN = 210;                                      // stick tip -> body centre (rig units)
  const tipFor = (cx, cy, ang, sc) => [cx - Math.sin(ang) * CEN * sc, cy + Math.cos(ang) * CEN * sc];
  PL.forEach((p, k) => {
    p.x = W / 2 + (k - 1.5) * SP;
    // show-off flips, couch-fight style: P1+P3 front flip on beat 2, P2+P4 back flip on beat 3
    p.f0 = k % 2 ? 3.0 : 2.5;
    p.fdir = k % 2 ? -1 : 1;
    const dv = [9, k % 2 ? 6 : 8, k % 2 ? 8 : 6, 8];
    p.rig = ctx.pogo({
      hat: p.hat, stick: p.stick,
      events: [2.0, 2.5, 3.0, 3.5].map((t, i) => ({ t, dv: dv[i] })),
      tuck: (t) => (t > p.f0 && t < p.f0 + 0.5 ? Math.sin(Math.PI * (t - p.f0) / 0.5) : 0),
    });
  });

  const cv = ctx.canvas(4, st);
  cv.draw(function (t, g) {
    PL.forEach((p, k) => {
      const rig = p.rig;
      rig.simTo(t);
      let x = p.x, y = groundY, ang = 0, air = 0;
      rig.crouch = 0; rig.lean = 0;
      if (t < 2) {                                     // falling in behind the splitting panels
        if (t < 1.64) return;
        const u = clamp((t - 1.64) / 0.36, 0, 1);
        air = 1 - u * u;                               // gravity: accelerates into the bar line
        y = groundY - air * H * 0.95;
        ang = -0.12 * air;
      } else if (t < 3.5) {                            // one hop per beat, little rocking, leaning forward
        const L = 2 + Math.floor((t - 2) / 0.5 + 1e-6) * 0.5;
        const u = (t - L) / 0.5;
        air = hop01(u);
        const rock = 0.08 * Math.sin((t - 2) * Math.PI * 2 + k * 1.9) + 0.14 * sio(clamp((t - 2.6) / 0.9, 0, 1));
        if (Math.abs(L - p.f0) < 1e-3) {               // flip hop: higher, rotate about the body centre
          const cy = groundY - CEN * S - air * p.h * 1.35 * S;
          ang = rock * (1 - hop01(u)) + p.fdir * Math.PI * 2 * sio(u);
          const tp = tipFor(x, cy, ang, S);
          x = tp[0]; y = tp[1];
        } else {
          y = groundY - air * p.h * S;
          ang = rock;
        }
      } else {                                         // landed on 3.5: crouch, then launch out
        const lt = 3.6 + k * 0.03;
        if (t < lt) {
          rig.crouch = 0.4 * pw3o(clamp((t - 3.5) / (lt - 3.5), 0, 1));
          ang = 0.14 + 0.1 * pw3o(clamp((t - 3.5) / 0.1, 0, 1));
        } else {
          const q = pw2i(clamp((t - lt) / 0.4, 0, 1));
          y = groundY - q * (H + 700);
          x += q * ctx.pick(320, 200);
          ang = 0.24 + 0.35 * q;
          air = Math.min(1, q * 4);
        }
      }
      // contact shadow on the ledge
      g.save();
      g.globalAlpha = 0.35 * (1 - air * 0.8);
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(p.x, groundY + 4, 70 * S * (1 - air * 0.5), 12 * S, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      rig.draw(g, x, y, ang, S);
    });
  });

  // player chips on the ledge
  PL.forEach((p, k) => {
    const c = ctx.el("div", "chip", st, { fontSize: px(ctx.pick(34, 30)), background: p.col, color: p.txt, zIndex: 5 });
    c.textContent = "P" + (k + 1);
    c.dataset.layoutAllowSafeZone = "";                // inside the trailer's Reel safe band (220–1540)
    gsap.set(c, { x: p.x, y: groundY + ctx.pick(62, 58), xPercent: -50, yPercent: -50, scale: 0 });
    tl.to(c, { scale: 1, duration: 0.35, ease: "back.out(2.2)" }, 2.02 + k * 0.06);
    tl.fromTo(c, { scale: 1.2 }, { scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, 3.0);
    tl.to(c, { scale: 0, duration: 0.2, ease: "power2.in" }, 3.6 + k * 0.03);
  });

  // stage camera: punch in from the split, small kick on the downbeats, push at the exit
  tl.fromTo(st, { scale: 1.12 }, { scale: 1, duration: 0.9, ease: "power3.out" }, 1.8);
  tl.to(st, { scale: 1.06, duration: 0.38, ease: "power2.in" }, 3.62);
  tl.fromTo(bg.img, { x: gsap.getProperty(bg.img, "x") + 40 }, { x: gsap.getProperty(bg.img, "x") - 40, duration: 2.3, ease: "sine.inOut" }, 1.7);
  ctx.flash(2.0, { peak: 0.55, dur: 0.35 });
  ctx.shake(st, 2.0, 14, 0.3);
  ctx.shake(st, 2.5, 9, 0.25);

  // headline "BIS ZU 4 SPIELER" – the 4 slams on beat 2
  const hlY = ctx.pick(172, 490);
  const hl = ctx.headline(portrait ? "BIS ZU|*4* SPIELER" : "BIS ZU *4* SPIELER", { size: ctx.pick(124, 140), y: hlY, z: 22 });
  const four = hl.words[2];
  four.style.fontSize = "1.25em";
  gsap.set(four, { transformOrigin: "50% 78%" });
  const rest = [hl.words[0], hl.words[1], hl.words[3]];
  gsap.set(hl.words, { opacity: 0 });
  tl.fromTo(rest, { y: -70, opacity: 0, scale: 0.7 }, { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.07, immediateRender: false }, 2.0);
  tl.fromTo(four, { scale: 3.4, rotation: -18 }, { scale: 1, rotation: 0, duration: 0.42, ease: "back.out(1.6)", immediateRender: false }, 2.5 - 0.42 / 2.6);
  tl.to(four, { opacity: 1, duration: 0.08, ease: "power2.out" }, 2.5 - 0.42 / 2.6);
  tl.fromTo(four, { scale: 1.22 }, { scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, 3.0);
  tl.to(hl.el, { y: hlY - 60, scale: 1.12, opacity: 0, duration: 0.34, ease: "power2.in" }, 3.66);

  // =====================================================================================
  // BAR 1: mode panels
  // =====================================================================================
  const cam1 = ctx.layer(5);
  gsap.set(cam1, { transformOrigin: "50% 50%" });
  const bgL = ctx.layer(1, cam1), divL = ctx.layer(2, cam1), fgL = ctx.layer(3, cam1);
  const E = 60;                                         // bleed beyond the frame
  const SL = ctx.pick(84, 70);                          // slant of the dividers
  let polys, centres, dividers;
  const TILE = ctx.pick(250, 270);
  const tileY = portrait ? [500, 500, 1158, 1158] : [458, 458, 458, 458];
  if (!portrait) {
    const xD = (i, y) => i * W / 4 + SL * (0.5 - y / H);
    const L = (k, y) => (k === 0 ? -E : xD(k, y)), R = (k, y) => (k === 3 ? W + E : xD(k + 1, y));
    polys = [0, 1, 2, 3].map((k) => [[L(k, -E), -E], [R(k, -E), -E], [R(k, H + E), H + E], [L(k, H + E), H + E]]);
    centres = [0, 1, 2, 3].map((k) => [(Math.max(0, L(k, tileY[k])) + Math.min(W, R(k, tileY[k]))) / 2, tileY[k]]);
    dividers = [1, 2, 3].map((i) => [[xD(i, -E), -E], [xD(i, H + E), H + E]]);
  } else {
    const HY = 868;
    const xV = (y) => W / 2 + SL * (0.5 - y / H);
    const yH = (x) => HY + SL * 0.8 * (x / W - 0.5);
    let cx = W / 2, cy = HY;
    for (let i = 0; i < 5; i++) { cx = xV(cy); cy = yH(cx); }
    const C = [cx, cy];
    polys = [
      [[-E, -E], [xV(-E), -E], C, [-E, yH(-E)]],
      [[xV(-E), -E], [W + E, -E], [W + E, yH(W + E)], C],
      [[-E, yH(-E)], C, [xV(H + E), H + E], [-E, H + E]],
      [C, [W + E, yH(W + E)], [W + E, H + E], [xV(H + E), H + E]],
    ];
    centres = [
      [xV(tileY[0]) / 2, tileY[0]], [(xV(tileY[1]) + W) / 2, tileY[1]],
      [xV(tileY[2]) / 2, tileY[2]], [(xV(tileY[3]) + W) / 2, tileY[3]],
    ];
    dividers = [[[xV(-E), -E], [xV(H + E), H + E]], [[-E, yH(-E)], [W + E, yH(W + E)]]];
  }
  const boxOf = (poly) => {
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
    const x0 = Math.max(0, Math.min(...xs)), x1 = Math.min(W, Math.max(...xs));
    const y0 = Math.max(0, Math.min(...ys)), y1 = Math.min(H, Math.max(...ys));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };

  // ---- tile builders (website mode icon: red tile, ink edge, inset bottom shadow, chunky drop)
  const FLAG = "M5 2.8a1 1 0 0 1 1 1V4h11.4a.8.8 0 0 1 .6 1.3L15.6 8l2.4 2.7a.8.8 0 0 1-.6 1.3H6v8.2a1 1 0 1 1-2 0V3.8a1 1 0 0 1 1-1Z";
  function tileFrame(parent) {
    const f = ctx.el("div", "abs", parent, {
      width: px(TILE), height: px(TILE), borderRadius: px(TILE * 0.21),
      border: "5px solid " + INK, overflow: "hidden", background: "#bf3045",
      boxShadow: "0 " + px(TILE * 0.05) + " 0 " + INK + ", 0 " + px(TILE * 0.1) + " 30px rgba(11,21,29,.5)",
    });
    return f;
  }
  function tileFace(f, kind) {
    if (kind === "fight" || kind === "editor") {
      f.style.background = "#ac1e30";
      const im = ctx.img("ui/ic_" + kind + ".png", { parent: f, w: TILE * 1.03, h: TILE * 1.03 });
      gsap.set(im, { x: -TILE * 0.015 - 5, y: -TILE * 0.015 - 5 });
    } else {
      const ring = ctx.el("div", "abs", f, {
        inset: "0", left: "0", top: "0", width: "100%", height: "100%",
        background: "linear-gradient(#c73a4e, #bf3045 55%)",
        boxShadow: "inset 0 0 0 " + px(TILE * 0.055) + " #ac1e30",
      });
      if (kind === "race") {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", TILE * 0.62);
        svg.setAttribute("height", TILE * 0.62);
        Object.assign(svg.style, { position: "absolute", left: px(TILE * 0.2 - 5), top: px(TILE * 0.19 - 5) });
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", FLAG);
        path.setAttribute("fill", "#ffffff");
        svg.appendChild(path);
        ring.appendChild(svg);
      } else {
        const g = ctx.img("ui/globe.png", { parent: ring, w: TILE * 0.66, h: TILE * 0.66 });
        gsap.set(g, { x: TILE * 0.17 - 5, y: TILE * 0.15 - 5 });
      }
    }
    // inset bottom shadow (like the website buttons), on top of the face
    ctx.el("div", "abs", f, {
      width: "100%", height: "100%", borderRadius: px(TILE * 0.21 - 5),
      boxShadow: "inset 0 " + px(-TILE * 0.06) + " 0 #7f1f26",
    });
  }

  // ---- panel art builders
  const r = ctx.rng(505);
  function artRace(art, box) {
    const c = cover("levels/LevelInsane_2.jpg", 1428, 495, art, box, 0.3, 0.5, 1.0);
    tl.to(c.el, { x: c.x - ctx.pick(560, 600), duration: 2, ease: "power1.inOut" }, 0);       // racing pan
  }
  function artFight(art, box) {
    const c = cover("bg/w3.jpg", 3688, 1706, art, box, 0.8, 0.5, 1.05);
    tl.to(c.el, { x: c.x + 30, duration: 2, ease: "sine.inOut" }, 0);
  }
  function artOnline(art, box, cx, cy) {
    const sp = ctx.el("div", "abs", art, {
      left: px(box.x), top: px(box.y), width: px(box.w), height: px(box.h),
      background: "radial-gradient(90% 70% at 50% 35%, #2f5f78 0%, #1a3448 45%, #0b151d 100%)",
    });
    for (let i = 0; i < 36; i++) {
      const s = 1.5 + r() * 3;
      const d = ctx.el("div", "abs", art, { width: px(s), height: px(s), borderRadius: "50%", background: r() < 0.2 ? "#f7c548" : "#f3ead6" });
      gsap.set(d, { x: box.x + r() * box.w, y: box.y + r() * box.h, opacity: 0.3 + r() * 0.6 });
    }
    const PW = ctx.pick(980, 900);
    const pl = ctx.img("planet/d2.png", { parent: art, w: PW, h: PW });
    const py = portrait ? box.y + box.h - PW * 0.36 : H - PW * 0.4;
    gsap.set(pl, { x: box.x + box.w / 2 - PW / 2, y: py, rotation: 10 });
    tl.to(pl, { rotation: -14, duration: 2, ease: "sine.inOut" }, 0);
    // orbit rings (online = the whole planet connected)
    for (let i = 0; i < 2; i++) {
      const R = TILE * (1.05 + i * 0.42);
      const o = ctx.el("div", "abs", art, { width: px(R * 2), height: px(R * 2), borderRadius: "50%", border: "3px dashed rgba(243,234,214,.35)" });
      gsap.set(o, { x: cx - R, y: cy - R, rotation: 0 });
      tl.to(o, { rotation: i ? -40 : 50, duration: 2, ease: "sine.inOut" }, 0);
    }
  }
  function artEditor(art, box) {
    cover("levels/LevelNormal_3.jpg", 1428, 495, art, box, 0.33, 0.5, 1.0);
    const gs = ctx.pick(60, 60);
    const grid = ctx.el("div", "abs", art, {
      left: px(box.x), top: px(box.y), width: px(box.w), height: px(box.h),
      backgroundImage: "linear-gradient(rgba(243,234,214,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(243,234,214,.22) 2px, transparent 2px)",
      backgroundSize: gs + "px " + gs + "px",
    });
    // a selected block (sun dashed) like the level editor's selection
    const sel = ctx.el("div", "abs", art, { width: px(gs * 3), height: px(gs * 2), border: "5px dashed #f7c548", borderRadius: "6px", background: "rgba(247,197,72,.14)" });
    const sx = box.x + Math.round((box.w * 0.55) / gs) * gs, sy = box.y + Math.round((box.h * (portrait ? 0.62 : 0.78)) / gs) * gs;
    gsap.set(sel, { x: sx, y: sy });
    return grid;
  }

  const MODES = [
    { kind: "race", label: "RENNEN" },
    { kind: "fight", label: "FIGHT" },
    { kind: "online", label: "ONLINE" },
    { kind: "editor", label: "EDITOR" },
  ];
  const LBL = ctx.pick(62, 66);

  MODES.forEach((m, k) => {
    const t0 = k * 0.5;
    const poly = polys[k], box = boxOf(poly);
    const cx = centres[k][0], cy = centres[k][1];
    const colB = ctx.layer(null, bgL);                 // exit wrappers (art below, tile above all panels)
    const col = ctx.layer(null, fgL);
    colB.dataset.layoutAllowOverflow = col.dataset.layoutAllowOverflow = "";
    const pan = ctx.layer(null, colB);
    pan.style.clipPath = "polygon(" + poly.map((p) => px(p[0]) + " " + px(p[1])).join(", ") + ")";
    pan.style.background = INK;
    const art = ctx.layer(null, pan);
    gsap.set(art, { transformOrigin: px(cx) + " " + px(cy) });
    if (m.kind === "race") artRace(art, box);
    else if (m.kind === "fight") artFight(art, box);
    else if (m.kind === "online") artOnline(art, box, cx, cy);
    else artEditor(art, box);

    const shade = ctx.el("div", "abs", pan, {
      left: px(box.x), top: px(box.y), width: px(box.w), height: px(box.h),
      background: "linear-gradient(to bottom, rgba(11,21,29,.25) 0%, rgba(11,21,29,0) 30%, rgba(11,21,29,0) 50%, rgba(11,21,29,.6) 100%)",
    });
    const gl = ctx.el("div", "abs", pan, {
      width: px(TILE * 2.6), height: px(TILE * 2.6), borderRadius: "50%",
      background: "radial-gradient(closest-side, rgba(247,197,72,.55), rgba(247,197,72,.18) 55%, rgba(247,197,72,0) 100%)",
    });
    gsap.set(gl, { x: cx - TILE * 1.3, y: cy - TILE * 1.3, opacity: 0 });
    const dim = ctx.layer(null, pan);
    dim.style.background = INK;
    gsap.set(dim, { opacity: 0.78 });
    const fl = ctx.layer(null, pan);
    fl.style.background = "#fff8e8";
    gsap.set(fl, { opacity: 0 });

    // empty slot placeholder (dashed) until the tile lands
    const ph = ctx.el("div", "abs", col, {
      width: px(TILE), height: px(TILE), borderRadius: px(TILE * 0.21),
      border: "5px dashed rgba(243,234,214,.28)",
    });
    gsap.set(ph, { x: cx - TILE / 2, y: cy - TILE / 2 });

    // light up on the beat
    tl.to(dim, { opacity: 0.1, duration: 0.3, ease: "power3.out" }, t0);
    tl.fromTo(fl, { opacity: 0.85 }, { opacity: 0, duration: 0.38, ease: "power2.out", immediateRender: k === 0 }, t0);
    tl.fromTo(art, { scale: 1.16 }, { scale: 1, duration: 0.7, ease: "power3.out", immediateRender: k === 0 }, t0);
    tl.to(gl, { opacity: 1, duration: 0.3, ease: "power3.out" }, t0);
    tl.set(ph, { opacity: 0 }, t0 + 0.05);

    // shock ring
    const ring = ctx.el("div", "abs", col, { width: px(TILE * 1.3), height: px(TILE * 1.3), borderRadius: "50%", border: "10px solid #f7c548" });
    gsap.set(ring, { x: cx - TILE * 0.65, y: cy - TILE * 0.65, opacity: 0, scale: 0.6 });
    tl.fromTo(ring, { opacity: 1, scale: 0.6 }, { opacity: 0, scale: 1.9, duration: 0.5, ease: "expo.out", immediateRender: false }, t0);

    // the tile: slot (slam) > inner (wobble) > frame
    const slot = ctx.el("div", "abs", col, { width: "0px", height: "0px", zIndex: 3 });
    gsap.set(slot, { x: cx, y: cy, scale: 2.6, opacity: 0, rotation: k % 2 ? 16 : -16 });
    const inner = ctx.el("div", "abs", slot, { width: px(TILE), height: px(TILE), left: px(-TILE / 2), top: px(-TILE / 2) });
    gsap.set(inner, { transformOrigin: "50% 100%" });
    const f = tileFrame(inner);
    tileFace(f, m.kind);
    // back.out(1.6) crosses its end value at 1/(1+1.6) = 38.5 % -> start early so the hit lands ON the beat
    const sd = k === 0 ? 0.3 : 0.42, ts = k === 0 ? 0 : t0 - sd / 2.6, tc = ts + sd / 2.6;
    tl.to(slot, { scale: 1, rotation: 0, duration: sd, ease: "back.out(1.6)" }, ts);
    tl.to(slot, { opacity: 1, duration: 0.08, ease: "power2.out" }, ts);
    tl.fromTo(inner, { scaleX: 1.13, scaleY: 0.87 }, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "expo.out", immediateRender: false }, tc);
    const sgn = k % 2 ? -1 : 1;
    tl.to(inner, { rotation: 7 * sgn, duration: 0.07, ease: "power2.out" }, tc + 0.05);
    tl.to(inner, { rotation: -5 * sgn, duration: 0.09, ease: "sine.inOut" }, tc + 0.12);
    tl.to(inner, { rotation: 0, duration: 0.3, ease: "expo.out" }, tc + 0.21);

    // label
    const ly = cy + TILE / 2 + ctx.pick(62, 66);
    const lab = ctx.headline(m.label, { size: LBL, parent: col, x: cx, y: ly, z: 4 });
    gsap.set(lab.el, { opacity: 0 });
    tl.fromTo(lab.el, { y: ly + 40, opacity: 0, scale: 0.8 }, { y: ly, opacity: 1, scale: 1, duration: 0.24, ease: "power3.out", immediateRender: false }, k === 0 ? 0.06 : t0 - 0.02);

    ctx.shake(cam1, t0, ctx.pick(10, 12), 0.24);

    // exit: panels split away (power2.in)
    const up = portrait ? k < 2 : k % 2 === 0;
    const xs = 1.84 + k * 0.012;                         // EDITOR leaves last, all gone on the bar line
    tl.to([colB, col], { y: up ? -(H + 200) : H + 200, duration: 2.0 - xs, ease: "power2.in" }, xs);
    tl.set([colB, col], { visibility: "hidden" }, 2.0);
  });

  // ink dividers between the panels
  dividers.forEach((d) => {
    const dx = d[1][0] - d[0][0], dy = d[1][1] - d[0][1], len = Math.hypot(dx, dy), TH = 14;
    const e = ctx.el("div", "abs", divL, { width: px(len), height: px(TH), background: INK, transformOrigin: "0 50%" });
    gsap.set(e, { x: d[0][0], y: d[0][1] - TH / 2, rotation: Math.atan2(dy, dx) * 180 / Math.PI });
  });
  tl.to(divL, { opacity: 0, duration: 0.1, ease: "power2.in" }, 1.84);
  tl.fromTo(cam1, { scale: 1 }, { scale: 1.04, duration: 1.8, ease: "sine.inOut" }, 0);

  ctx.layer(30).className = "layer vignette";
});
