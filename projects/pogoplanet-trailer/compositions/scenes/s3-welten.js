/* Scene 3 – 0:10–0:18 – THE DROP: "4 WELTEN · 53 LEVEL · 4 BOSSE"
   Four worlds, one per bar, hard cuts on the bar lines (local 0 / 2 / 4 / 6). Every world: its background
   drifting in depth (far bg ← planet → near particles), the decorated planet slams in (back.out) with god-rays
   and a shockwave, a world chip and one stat stamping in. The crowned pogo lands on each planet top on beat 2,
   hops beats 3 + 4 and launches into the next world (front flip → 360° twist → double flip), so every cut
   happens while he is in the air. Inferno stacks all three stats with camera shake; on the last beat he
   rockets out of frame.
   impact2/impact3 have a long pre-swell: their hit lands 0.67 s / 0.79 s after the cue start.
   @sfx impact3 -0.79 0.55
   @sfx boing 0.50 0.28
   @sfx whoosh 1.50 0.28
   @sfx impact 1.93 0.45
   @sfx impact2 3.33 0.42
   @sfx whoosh 3.50 0.26
   @sfx boing 4.50 0.26
   @sfx whoosh 5.50 0.30
   @sfx explode 6.00 0.42
   @sfx impact 6.50 0.38
   @sfx boost 7.50 0.45
*/
PPT.scene("s3", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const pick = ctx.pick, clamp = ctx.clamp;
  const hop01 = (u) => 4 * u * (1 - u);
  const pw3o = ctx.ease("power3.out"), pw2i = ctx.ease("power2.in"), pw2io = ctx.ease("power2.inOut"), expo = ctx.ease("expo.out");

  // planet sphere geometry measured in the PNGs: [imgW, imgH, sphereCx, sphereCy, sphereR]
  const WORLDS = [
    { n: 1, label: "SONNIGER WALD", tint: "#5f8f62", hi: "#7cab7d", ray: "255,236,170", mote: "255,243,196", stat: ["4", "WELTEN"], geo: [1273, 1089, 613, 594, 494], dir: -1 },
    { n: 2, label: "MONDWALD", tint: "#2f7d86", hi: "#45a0aa", ray: "170,232,245", mote: "184,255,236", stat: ["53", "LEVEL"], geo: [1254, 1254, 623, 638, 489], dir: 1 },
    { n: 3, label: "ZWIELICHT-RUINEN", tint: "#8f4b8f", hi: "#ad68ad", ray: "246,170,236", mote: "255,190,244", stat: ["4", "BOSSE"], geo: [1254, 1254, 634, 619, 470], dir: -1 },
    { n: 4, label: "INFERNO", tint: "#962f1f", hi: "#c4472d", ray: "255,170,90", mote: "255,150,60", stat: null, geo: [1520, 1520, 761, 796, 641], dir: 1 },
  ];

  // ---- layout (CSS px of the 1080p layout)
  const R = pick(300, 330);                 // sphere radius on screen
  const PX = pick(Math.round(W * 0.705), W / 2), PY = pick(812, 1482);
  const GY = PY - R + 3;                    // stick tip on the planet top
  const S = pick(0.7, 0.74);                // pogo px per rig unit
  const CEN = 210;                          // rig units from stick tip to body centre
  const HOP = pick(72, 78);
  const TX = pick(Math.round(W * 0.29), W / 2);
  const chipY = pick(300, 324), chipSize = pick(34, 32);
  const numY = pick(510, 484), numSize = pick(300, 250);
  const wordY = pick(718, 656), wordSize = pick(140, 124);
  const BG_D = pick(230, 320);              // far-layer parallax travel

  // camera wrapper: shake (x/y), punch + exit zoom (scale)
  const cam = ctx.layer(1);
  const worldsL = ctx.layer(1, cam);

  const scrim = ctx.layer(5, cam);
  scrim.style.inset = "-60px";
  scrim.style.background = portrait
    ? "linear-gradient(180deg, rgba(11,21,29,.42) 0%, rgba(11,21,29,.18) 30%, rgba(11,21,29,0) 44%)"
    : "linear-gradient(90deg, rgba(11,21,29,.46) 0%, rgba(11,21,29,.2) 40%, rgba(11,21,29,0) 58%)";

  // ======================================================================== worlds
  WORLDS.forEach(function (wd, k) {
    const T0 = 2 * k;

    // hard cuts on the bar lines
    const wl = ctx.layer(k + 1, worldsL);
    if (k > 0) { gsap.set(wl, { autoAlpha: 0 }); tl.set(wl, { autoAlpha: 1 }, T0); }
    if (k < 3) tl.set(wl, { autoAlpha: 0 }, T0 + 2);

    // far layer: world background, whip-in drift + slow push (parallax, power3.out)
    const bg = ctx.worldBg(wd.n, { parent: wl, z: 0 });
    const x0 = (W - bg.w) / 2, D = BG_D * wd.dir;
    tl.fromTo(bg.img, { x: x0 - D }, { x: x0 + D * 0.35, duration: 2.2, ease: "power3.out", }, T0);
    tl.fromTo(bg.layer, { scale: 1.16 }, { scale: 1.05, duration: 2.2, ease: "power3.out" }, T0);

    // near layer: the world's own front bushes, enlarged + defocused, travelling ~2.4x faster than the far layer
    const fgH = bg.h * 1.45, fgW = fgH * 3688 / 1706;
    const fg = ctx.img("bg/w" + wd.n + ".jpg", { parent: wl, w: fgW, h: fgH, z: 4 });
    fg.style.filter = "blur(5px) brightness(.68)";
    fg.style.webkitMaskImage = fg.style.maskImage = "linear-gradient(to bottom, rgba(0,0,0,0) 74%, #000 84%)";
    const fx0 = (W - fgW) / 2, FD = BG_D * 2.4 * wd.dir;
    gsap.set(fg, { y: H - fgH + pick(175, 60) });
    tl.fromTo(fg, { x: fx0 - FD * 0.6 }, { x: fx0 + FD * 0.4, duration: 2.2, ease: "power3.out" }, T0);

    // shockwave ring behind the planet
    const ring = ctx.el("div", "abs", wl, {
      width: R * 2.3 + "px", height: R * 2.3 + "px", borderRadius: "50%", zIndex: 2,
      border: "12px solid rgba(255,248,232,.85)", boxShadow: "0 0 40px rgba(" + wd.ray + ",.6)",
    });
    gsap.set(ring, { x: PX - R * 1.15, y: PY - R * 1.15, opacity: 0 });
    tl.fromTo(ring, { scale: 0.5, opacity: 1 }, { scale: 1.9, opacity: 0, duration: 0.65, ease: "expo.out", immediateRender: false }, T0 + 0.05);

    // mid layer: rays + glow + decorated planet, all inside a point-sized pivot at the sphere centre
    const pl = ctx.el("div", "abs", wl, { width: "0px", height: "0px", zIndex: 3 });
    gsap.set(pl, { x: PX, y: PY });
    const RS = R * 5.2;
    const rays = ctx.el("div", "abs", pl, {
      width: RS + "px", height: RS + "px", left: -RS / 2 + "px", top: -RS / 2 + "px", borderRadius: "50%",
      background: "repeating-conic-gradient(from 0deg, rgba(" + wd.ray + ",.34) 0deg, rgba(" + wd.ray + ",.34) 5deg, rgba(" + wd.ray + ",0) 10deg, rgba(" + wd.ray + ",0) 20deg)",
      WebkitMaskImage: "radial-gradient(closest-side, #000 22%, rgba(0,0,0,0) 100%)",
      maskImage: "radial-gradient(closest-side, #000 22%, rgba(0,0,0,0) 100%)",
    });
    const GS = R * 3.3;
    const glow = ctx.el("div", "abs", pl, {
      width: GS + "px", height: GS + "px", left: -GS / 2 + "px", top: -GS / 2 + "px", borderRadius: "50%",
      background: "radial-gradient(closest-side, rgba(" + wd.ray + ",.8) 0%, rgba(" + wd.ray + ",.32) 50%, rgba(" + wd.ray + ",0) 100%)",
    });
    const [iw, ih, icx, icy, irr] = wd.geo;
    const s = R / irr;
    const pimg = ctx.img("planet/d" + wd.n + ".png", { parent: pl, w: iw * s, h: ih * s });
    pimg.style.filter = "drop-shadow(0 18px 22px rgba(11,21,29,.45))";
    gsap.set(pimg, { x: -icx * s, y: -icy * s, transformOrigin: icx * s + "px " + icy * s + "px" });

    // the slam – a different entrance per world, always back.out
    const slam = [
      [{ scale: 0.12, rotation: -120 }, { scale: 1, rotation: 0 }],                                    // pops out of the flash
      [{ y: PY + pick(820, 1000), rotation: 60 }, { y: PY, rotation: 0 }],                              // up from below
      [{ x: PX + pick(1150, 1100), rotation: 170 }, { x: PX, rotation: 0 }],                            // rolls in from the right
      [{ scale: 2.9, rotation: 40 }, { scale: 1, rotation: 0 }],                                         // crashes in from the camera
    ][k];
    tl.fromTo(pl, slam[0], Object.assign({ duration: 0.5, ease: k === 3 ? "back.out(1)" : "back.out(1.6)" }, slam[1]), T0);
    // planet spins under the hopping pogo; bumps on every landing
    tl.fromTo(pimg, { rotation: 0 }, { rotation: -30, duration: 2, ease: "sine.inOut" }, T0);
    for (const b of [0.5, 1.0, 1.5]) tl.fromTo(pimg, { scale: 1.035 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, T0 + b);
    tl.fromTo(rays, { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" }, T0);
    tl.fromTo(rays, { rotation: 0 }, { rotation: 36 * wd.dir, duration: 2, ease: "sine.inOut" }, T0);
    tl.fromTo(glow, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.55, ease: "expo.out" }, T0);

    // ---- text group of this world (hard cut with the world)
    const tg = ctx.layer(10, cam);
    tg.setAttribute("data-layout-allow-overlap", "");   // chars overlap only while they stamp in
    if (k > 0) { gsap.set(tg, { autoAlpha: 0 }); tl.set(tg, { autoAlpha: 1 }, T0); }
    if (k < 3) tl.set(tg, { autoAlpha: 0 }, T0 + 2);

    // world chip (website .chip, tinted with the world colour, plain planet as icon)
    const chip = ctx.el("div", "chip", tg, {
      fontSize: chipSize + "px", display: "flex", alignItems: "center", gap: "0.42em",
      background: "linear-gradient(" + wd.hi + ", " + wd.tint + ")",
      boxShadow: "0 6px 0 #0b151d, inset 0 -6px 0 rgba(11,21,29,.28)",
      paddingLeft: "0.45em", zIndex: 3,
    });
    chip.innerHTML = '<img src="assets/img/planet/p' + wd.n + '.png" alt="" style="width:1.3em;height:1.3em">' +
      '<span><span style="color:#f7c548">WELT ' + wd.n + "</span> · " + wd.label + "</span>";
    gsap.set(chip, { x: TX, y: chipY, xPercent: -50, yPercent: -50 });
    tl.fromTo(chip, { x: TX - 90, opacity: 0 }, { x: TX, opacity: 1, duration: 0.4, ease: "power3.out" }, T0 + 0.04);

    if (wd.stat) {
      // big stat: number stamps in (expo.out), word staggers up on the half-beat
      const num = ctx.headline("*" + wd.stat[0] + "*", { size: numSize, chars: true, x: TX, y: numY, parent: tg, z: 2 });
      const word = ctx.headline(wd.stat[1], { size: wordSize, chars: true, x: TX, y: wordY, parent: tg, z: 2 });
      tl.fromTo(num.chars, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "expo.out", stagger: 0.07 }, T0);
      tl.fromTo(word.chars, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out", stagger: 0.045 }, T0 + 0.2);
      tl.fromTo(num.el, { scale: 1 }, { scale: 1.07, duration: 1.75, ease: "sine.inOut" }, T0 + 0.25);
    } else {
      // INFERNO: all three stats stacked, one per half-beat
      const ls = pick(150, 112);
      const ys = portrait ? [466, 588, 710] : [446, 604, 762];
      ["*4* WELTEN", "*53* LEVEL", "*4* BOSSE"].forEach(function (txt, i) {
        const h = ctx.headline(txt, { size: ls, chars: true, x: TX, y: ys[i], parent: tg, z: 2 });
        tl.fromTo(h.chars, { scale: 2.3, y: -24, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.4, ease: "expo.out", stagger: 0.028 }, T0 + i * 0.25);
      });
      // exit: stack blows past the camera
      gsap.set(tg, { transformOrigin: TX + "px " + (portrait ? 560 : 600) + "px" });
      tl.to(tg, { scale: 1.3, opacity: 0, duration: 0.36, ease: "power2.in" }, 7.64);
    }
  });

  // ======================================================================== the pogo (hero: crown + c20)
  const events = [];
  for (let k = 0; k < 4; k++) events.push({ t: 2 * k + 0.5, dv: k === 3 ? 16 : 13 }, { t: 2 * k + 1.0, dv: 6 }, { t: 2 * k + 1.5, dv: k === 3 ? 10 : 8 });
  const pogo = ctx.pogo({ hat: 12, stick: "c20", events });
  // flights: 0 = drop-in from s2 (second half of a flip), 1..3 = jumps into worlds 2..4
  const FL = [
    { A: pick(320, 320), turns: 1, twist: 0 },
    { A: pick(188, 200), turns: 1, twist: 0 },
    { A: pick(180, 180), turns: 0, twist: 1 },
    { A: pick(205, 210), turns: 2, twist: 0 },
  ];
  const LEAN = 0.08;
  function tipFor(cx, cy, ang, sc) { return [cx - Math.sin(ang) * CEN * sc, cy + Math.cos(ang) * CEN * sc]; }

  const pcv = ctx.canvas(8, cam);
  pcv.cv.style.filter = "drop-shadow(0 0 6px rgba(255,248,232,.65))";
  pcv.draw(function (t, g) {
    pogo.simTo(t);
    const k = Math.min(3, Math.floor(t / 2)), u = t - 2 * k;
    let sc = S, ang = LEAN, sx = 1, tipY = GY, rise = 0;
    pogo.tuck = 0; pogo.crouch = 0; pogo.lean = 6;
    let fl = null, q = 0;
    if (u < 0.5) { fl = FL[k]; q = u + 0.5; }
    else if (u < 1.5) { tipY = GY - hop01(((u - 0.5) % 0.5) / 0.5) * HOP; }
    else if (k < 3) { fl = FL[k + 1]; q = u - 1.5; }
    else {
      // last beat: rocket up and toward the camera, out of frame
      const v = pw2i(clamp((u - 1.5) / 0.5, 0, 1));
      rise = v * (GY + pick(520, 700));
      sc = S * (1 + 1.5 * v);
      ang = LEAN + 0.32 * v;
    }
    if (fl) {
      tipY = GY - hop01(q) * fl.A;
      const e = pw2io(q);
      ang = LEAN + fl.turns * Math.PI * 2 * e;
      if (fl.twist) { const c = Math.cos(Math.PI * 2 * e); sx = Math.sign(c || 1) * Math.max(0.12, Math.abs(c)); }
      pogo.tuck = Math.sin(Math.PI * q) * (fl.turns ? 1 : 0.45);
    }
    const cy = tipY - CEN * S - rise;
    const tip = tipFor(PX, cy, ang, sc);
    g.save();
    if (sx !== 1) { g.translate(PX, cy); g.scale(sx, 1); g.translate(-PX, -cy); }
    pogo.draw(g, tip[0], tip[1], ang, sc);
    g.restore();
  });

  // ======================================================================== near layer: particles, impact lines, dust
  function sprite(rgb) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(" + rgb + ",1)");
    gr.addColorStop(0.3, "rgba(" + rgb + ",.6)");
    gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }
  const SPR = WORLDS.map((wd) => sprite(wd.mote));
  const CORE = sprite("255,250,235");
  const PARTS = WORLDS.map(function (wd, k) {
    const r = ctx.rng(300 + k * 17), arr = [];
    const n = k === 3 ? 56 : 40;
    for (let i = 0; i < n; i++) arr.push({ x: r() * (W + 400) - 200, y: r() * H, d: 0.25 + r() * 0.75, ph: r() * 6.2832, b: r() });
    return arr;
  });
  const DUST = (function () {
    const r = ctx.rng(77), arr = [];
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      arr.push({ a: side > 0 ? -0.15 - r() * 0.75 : Math.PI + 0.15 + r() * 0.75, v: 0.6 + r() * 0.6, s: 0.7 + r() * 0.6 });
    }
    return arr;
  })();

  function star(g, x, y, rr, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, l = i % 2 ? rr * 0.28 : rr;
      g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    g.closePath();
    g.fill();
    g.restore();
  }

  const ncv = ctx.canvas(9, cam);
  ncv.draw(function (t, g) {
    const k = Math.min(3, Math.floor(t / 2)), u = t - 2 * k, wd = WORLDS[k];
    // near layer travels ~2.6x the far layer (same direction, same power3.out whip)
    const travel = wd.dir * BG_D * 1.35 * 2.6 * pw3o(clamp(u / 2.2, 0, 1));
    const span = W + 400;
    const spr = SPR[k];
    for (const p of PARTS[k]) {
      let x = p.x + travel * p.d;
      x = (((x + 200) % span) + span) % span - 200;
      if (k === 0) {
        // sunny forest: warm pollen + a few big soft bokeh discs
        const big = p.b > 0.84;
        const sz = big ? 50 + 60 * p.d : 5 + 12 * p.d;
        const y = p.y - 46 * p.d * u + 10 * Math.sin(p.ph + u * 2.2);
        g.globalAlpha = big ? 0.16 : 0.45 + 0.4 * Math.sin(p.ph + u * 3) ** 2;
        g.drawImage(spr, x - sz, y - sz, sz * 2, sz * 2);
      } else if (k === 1) {
        // moon forest: blinking fireflies
        const sz = 7 + 13 * p.d;
        const y = p.y + 22 * Math.sin(p.ph + u * 1.7);
        x += 16 * Math.cos(p.ph + u * 1.3);
        const bl = Math.max(0, Math.sin(p.ph + u * 5));
        g.globalAlpha = 0.2 + 0.8 * bl;
        g.drawImage(spr, x - sz, y - sz, sz * 2, sz * 2);
        g.globalAlpha = 0.9 * bl;
        g.drawImage(CORE, x - sz * 0.3, y - sz * 0.3, sz * 0.6, sz * 0.6);
      } else if (k === 2) {
        // twilight ruins: twinkling magic sparkles
        const rr = (6 + 14 * p.d) * (0.35 + 0.65 * Math.abs(Math.sin(p.ph + u * 3.6)));
        const y = p.y - 24 * p.d * u;
        g.globalAlpha = 0.85;
        g.fillStyle = p.b > 0.5 ? "rgba(255,196,246,1)" : "rgba(255,246,226,1)";
        star(g, x, y, rr, p.ph + u * 1.2);
        g.globalAlpha = 0.35;
        g.drawImage(spr, x - rr * 2, y - rr * 2, rr * 4, rr * 4);
      } else {
        // inferno: embers rising fast (mechanical drift) + flicker
        let y = p.y - (240 + 420 * p.d) * u;
        y = (((y + 60) % (H + 120)) + H + 120) % (H + 120) - 60;
        x += 22 * Math.sin(p.ph + u * 4);
        const w = 4 + 6 * p.d, hh = 12 + 22 * p.d;
        g.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(p.ph + u * 7));
        g.drawImage(spr, x - w * 1.6, y - hh, w * 3.2, hh * 2);
        g.drawImage(CORE, x - w * 0.5, y - w * 0.5, w, w);
      }
    }
    g.globalAlpha = 1;

    // impact lines from the planet on every cut (strong on the drop and on Inferno)
    const LT = 0.42;
    if (u < LT) {
      const strong = k === 0 || k === 3;
      const e = expo(u / LT), fade = 1 - u / LT;
      const n = strong ? 34 : 22;
      const r = ctx.rng(900 + k);
      g.lineCap = "round";
      g.strokeStyle = k === 3 ? "rgba(255,214,150,1)" : "rgba(255,248,232,1)";
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r() * 0.12;
        const r0 = R * (1.05 + 1.5 * e) + r() * 40;
        const len = (strong ? 190 : 110) * (0.6 + r() * 0.8) * fade;
        g.globalAlpha = (strong ? 0.95 : 0.55) * fade;
        g.lineWidth = (strong ? 9 : 6) * fade + 1;
        g.beginPath();
        g.moveTo(PX + Math.cos(a) * r0, PY + Math.sin(a) * r0);
        g.lineTo(PX + Math.cos(a) * (r0 + len), PY + Math.sin(a) * (r0 + len));
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    // landing dust at the stick tip (beats 2, 3, 4 of every world)
    for (const L of [0.5, 1.0, 1.5]) {
      const a = u - L;
      if (a < 0 || a > 0.45) continue;
      const big = L === 0.5, f = a / 0.45, e = pw3o(f);
      for (const d of DUST) {
        const dist = (big ? 120 : 64) * d.v * e + 14;
        const rr = (big ? 15 : 9) * d.s * (1 - 0.5 * f);
        const x = PX + Math.cos(d.a) * dist, y = GY - 4 + Math.sin(d.a) * dist * 0.45 + 16 * f * f;
        g.globalAlpha = 0.8 * (1 - f) * Math.min(1, f * 7);
        g.fillStyle = "rgba(243,234,214,1)";
        g.beginPath();
        g.arc(x, y, rr, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  });

  // ======================================================================== camera: punches, shakes, exit
  tl.fromTo(cam, { scale: 1.09 }, { scale: 1, duration: 0.6, ease: "expo.out" }, 0);
  tl.fromTo(cam, { scale: 1.05 }, { scale: 1, duration: 0.45, ease: "expo.out", immediateRender: false }, 2);
  tl.fromTo(cam, { scale: 1.05 }, { scale: 1, duration: 0.45, ease: "expo.out", immediateRender: false }, 4);
  tl.fromTo(cam, { scale: 1.11 }, { scale: 1, duration: 0.6, ease: "expo.out", immediateRender: false }, 6);
  tl.to(cam, { scale: 1.18, duration: 0.38, ease: "power3.in" }, 7.62);
  ctx.shake(cam, 0.0, 18, 0.35);
  ctx.shake(cam, 2.0, 9, 0.24);
  ctx.shake(cam, 4.0, 9, 0.24);
  ctx.shake(cam, 6.0, 24, 0.4);
  ctx.shake(cam, 6.5, 13, 0.3);

  // flashes on the scene's own layers (always visible on the very first frame of the drop):
  // the drop, small whips on the cuts, a warm one for Inferno
  const flashW = ctx.layer(40);
  flashW.style.background = "#fff8e8";
  gsap.set(flashW, { opacity: 0.92 });
  tl.to(flashW, { opacity: 0, duration: 0.55, ease: "power2.out" }, 0);
  tl.fromTo(flashW, { opacity: 0.5 }, { opacity: 0, duration: 0.22, ease: "power2.out", immediateRender: false }, 2);
  tl.fromTo(flashW, { opacity: 0.5 }, { opacity: 0, duration: 0.22, ease: "power2.out", immediateRender: false }, 4);
  const flashR = ctx.layer(41);
  flashR.style.background = "radial-gradient(120% 120% at " + (portrait ? "50% 70%" : "70% 65%") + ", #fff3d6 0%, #ffc07a 55%, #ff8f4a 100%)";
  gsap.set(flashR, { opacity: 0 });
  tl.fromTo(flashR, { opacity: 0.8 }, { opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, 6);

  ctx.layer(30).className = "layer vignette";
});
