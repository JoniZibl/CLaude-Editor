/* Scene 4 – 0:18–0:22 – "SKABOOS PLATTMACHEN."
   Level montage: a tilted wall of real level previews streams through the frame (rows fly in with a
   power3.out stagger, alternating directions, then keep drifting), three big cards rush past the camera.
   Beat 2 (local 0.5): a row of real Skaboos pops up (back.out). Then the hero (crown + c20) stomps one per
   beat: squash (power2.in), splat + coin. The ExplodeSkaboo blows up on the bar line (2.0) and blasts him
   into a flip, the CoinSkaboo bursts into a coin fountain (3.0) and he launches out of the frame.
   @sfx whoosh 0.00 0.30
   @sfx pop 0.50 0.40
   @sfx squash 1.00 0.45
   @sfx boing 1.50 0.35
   @sfx explode 2.00 0.50
   @sfx squash 2.50 0.40
   @sfx coin 3.00 0.45
   @sfx whoosh 3.55 0.28
*/
PPT.scene("s4", function (ctx) {
  const { W, H, tl, portrait, DPR } = ctx;
  const P = ctx.pick, clamp = ctx.clamp, lerp = ctx.lerp;
  const r = ctx.rng(404);
  const seg = (t, a, d) => clamp((t - a) / d, 0, 1);
  const p3o = ctx.ease("power3.out"), p2i = ctx.ease("power2.in"), p2o = ctx.ease("power2.out"),
    p2io = ctx.ease("power2.inOut"), backO = ctx.ease("back.out(1.8)"), expo = ctx.ease("expo.out");
  const EDGE = "#0b151d", CREAM = "#f3ead6", SUN = "#f7c548";

  // ======================================================================= backdrop + camera
  const bg = ctx.layer(0);
  bg.style.background = EDGE;
  const cam = ctx.layer(1);                       // shake / stomp bumps / exit push
  gsap.set(cam, { transformOrigin: "50% 60%" });

  // ======================================================================= level wall
  // colour-balanced deterministic order: warm (hard/insane) – green (easy) – cool (normal/endless)
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  const warm = shuffle(["LevelHard_1", "LevelHard_2", "LevelHard_3", "LevelHard_4", "LevelHard_5", "LevelHard_6", "LevelHard_7",
    "LevelHard_8", "LevelHard_9", "LevelHard_10", "LevelInsane_1", "LevelInsane_2", "Endless_Hard"]);
  const cool = shuffle(["Endless_Normal", "LevelNormal_1", "LevelNormal_4", "LevelNormal_10", "LevelNormal_3", "LevelNormal_8"]);
  const green = shuffle(["Endless_Easy", "LevelEasy_0a", "LevelEasy_0b", "LevelEasy_1", "LevelEasy_10", "LevelEasy_1a", "LevelEasy_1b",
    "LevelEasy_2", "LevelEasy_2a", "LevelEasy_3", "LevelEasy_3a", "LevelEasy_3b", "LevelEasy_4", "LevelEasy_4a", "LevelEasy_5a",
    "LevelEasy_5b", "LevelEasy_6", "LevelEasy_6b", "LevelEasy_7", "LevelEasy_7a", "LevelEasy_8", "LevelEasy_8a", "LevelEasy_9a",
    "LevelNormal_2", "LevelNormal_5", "LevelNormal_6", "LevelNormal_7", "LevelNormal_9", "LevelInsane_3"]);
  const pat = [warm, green, cool, warm, green, green];
  const cnt = [0, 0, 0];
  let li = 0;
  const nextLv = () => {
    const g = pat[li++ % pat.length];
    const k = g === warm ? 0 : g === green ? 1 : 2;
    return "levels/" + g[cnt[k]++ % g.length] + ".jpg";
  };
  const card = (parent, w, bw, rad, sh) => {
    const c = ctx.img(nextLv(), { parent, w, h: Math.round(w * 495 / 1428) });
    Object.assign(c.style, { objectFit: "cover", border: bw + "px solid " + EDGE, borderRadius: rad + "px", boxShadow: "0 " + sh + "px 0 " + EDGE });
    return c;
  };

  const CW = P(500, 430), CH = Math.round(CW * 495 / 1428), GAP = P(30, 26), PITCH = CH + GAP;
  const TILT = -8, tr = Math.abs(TILT) * Math.PI / 180;
  const ROWS = Math.ceil((H * Math.cos(tr) + W * Math.sin(tr)) / PITCH) + 2;
  const PW = W * 3.6, PH = ROWS * PITCH;
  const plane = ctx.el("div", "abs", cam, { width: PW + "px", height: PH + "px" });
  gsap.set(plane, { x: (W - PW) / 2, y: (H - PH) / 2, rotation: TILT, transformOrigin: "50% 50%" });
  const perRow = Math.ceil(PW / (CW + GAP)) + 1;
  for (let i = 0; i < ROWS; i++) {
    const dir = i % 2 ? -1 : 1;
    const row = ctx.el("div", "abs", plane, { width: PW + "px", height: CH + "px" });
    gsap.set(row, { y: i * PITCH + GAP / 2 });
    const inner = ctx.el("div", "abs", row, { width: PW + "px", height: CH + "px" });
    const off = ((i * 0.37) % 1) * (CW + GAP);
    for (let j = 0; j < perRow; j++) {
      const c = card(inner, CW, P(7, 6), P(18, 16), P(9, 8));
      gsap.set(c, { x: j * (CW + GAP) - off, rotation: (r() * 2 - 1) * 1.4 });
    }
    // fly in (stagger, power3.out) -> keep streaming (power1.in) -> rush out (power2.in)
    tl.fromTo(row, { x: dir * W * 1.15 }, { x: 0, duration: 0.8, ease: "power3.out" }, i * 0.045);
    tl.fromTo(inner, { x: 0 }, { x: -dir * W * P(0.22, 0.3), duration: 3.6, ease: "power1.in" }, 0);
    tl.to(row, { x: -dir * W * 0.8, duration: 0.4, ease: "power2.in" }, 3.6);
  }
  // dim + headline scrim
  ctx.el("div", "layer", cam, { background: "rgba(11,21,29,.16)" });
  ctx.el("div", "layer", cam, {
    background: "linear-gradient(to bottom, rgba(11,21,29,.9) 0%, rgba(11,21,29,.62) " + P(20, 17) + "%, rgba(11,21,29,0) " + P(38, 31) + "%)",
  });

  // ======================================================================= ground (+ ledges in the Reel)
  const gY = Math.round(P(H * 0.85, H * 0.75));
  const BASE = gY + 12;                            // where feet / Skaboos stand (on the grass cap)
  const GRASS = "#2f8a5f", GRASS2 = "#1e5d45";
  const ground = ctx.el("div", "abs", cam, {
    width: W + 160 + "px", height: H - gY + 120 + "px", borderTop: "7px solid " + EDGE,
    background: "linear-gradient(to bottom, " + GRASS + " 0, " + GRASS2 + " 22px, " + EDGE + " 22px, " + EDGE + " 29px, #14293a 29px, #112433 55%, #0d1c28 100%)",
    boxShadow: "0 -10px 0 rgba(11,21,29,.35)",
  });
  gsap.set(ground, { x: -80, y: gY });
  tl.from(ground, { y: gY + P(220, 300), duration: 0.45, ease: "power3.out" }, 0);

  const LEDGE_Y = gY - P(260, 300);
  const ledgeOn = (k) => portrait && (k === 1 || k === 3);

  // ======================================================================= Skaboos (canvas)
  const SK = [
    { n: "RedSkaboo", c: ["#dd364d", "#9e1f33", "#f3ead6"] },
    { n: "BluSkaboo", c: ["#13477a", "#0b2c4d", "#f3ead6"] },
    { n: "ExplodeSkaboo", c: ["#4d4d4d", "#2a2a2a", "#f7c548", "#e0662a", "#b8323a"], boom: true },
    { n: "TurSkaboo", c: ["#1a9fae", "#11707b", "#f3ead6"] },
    { n: "CoinSkaboo", c: ["#e8bf43", "#c79c3e", "#f7c548"], coins: true },
  ];
  const XS = P([0.285, 0.43, 0.575, 0.72, 0.865], [0.29, 0.435, 0.58, 0.725, 0.87]);
  const SZ = P([178, 178, 206, 178, 196], [195, 188, 215, 188, 200]);
  const coinImg = ctx.image("ui/coin.png");
  SK.forEach((s, k) => {
    s.img = ctx.image("skaboo/" + s.n + ".png");
    s.x = XS[k] * W; s.size = SZ[k];
    s.base = ledgeOn(k) ? LEDGE_Y + 10 : BASE;
    s.pop = 0.5 + k * 0.07;                        // pop cascade on beat 2
    s.T = 1 + k * 0.5;                             // stomp, one per beat
    s.ph = r();
    const rr = ctx.rng(900 + k * 17);
    const n = s.boom ? 30 : s.coins ? 12 : 12;
    s.chunks = [];
    for (let i = 0; i < n; i++) {
      s.chunks.push({
        a: -Math.PI / 2 + (rr() * 2 - 1) * (s.boom ? 1.5 : 1.25),
        v: s.boom ? 700 + rr() * 900 : 380 + rr() * 540,
        sz: s.boom ? 12 + rr() * 24 : 10 + rr() * 15,
        col: s.c[Math.floor(rr() * s.c.length)],
        spin: (rr() * 2 - 1) * 14, life: 0.55 + rr() * 0.35, ox: (rr() * 2 - 1) * s.size * 0.3,
      });
    }
    if (s.coins) {
      s.fount = [];
      for (let i = 0; i < 12; i++) {
        s.fount.push({ a: -Math.PI / 2 + (i / 11 * 2 - 1) * 1.05 + (rr() - 0.5) * 0.2, v: 820 + rr() * 560, sz: P(50, 48) + rr() * 22, w: 9 + rr() * 8, ph: rr() * 6 });
      }
    }
  });
  // ledge platforms (Reel only) for Skaboo 2 and 4
  if (portrait) {
    [1, 3].forEach((k, i) => {
      const lw = 232;
      const ledge = ctx.el("div", "abs", cam, {
        width: lw + "px", height: "62px", border: "6px solid " + EDGE, borderRadius: "18px", boxShadow: "0 9px 0 " + EDGE,
        background: "linear-gradient(to bottom, " + GRASS + " 0, " + GRASS2 + " 16px, " + EDGE + " 16px, " + EDGE + " 21px, #14293a 21px, #0f2130 100%)",
      });
      gsap.set(ledge, { x: SK[k].x - lw / 2, y: LEDGE_Y });
      tl.from(ledge, { y: LEDGE_Y + 420, rotation: (i ? 8 : -8), duration: 0.5, ease: "back.out(1.4)" }, 0.06 + i * 0.08);
    });
  }

  // state of Skaboo s at local t: {sx, sy, a} (origin = bottom centre) or null when gone
  function skState(s, t) {
    if (t < s.pop) return null;
    if (t < s.T) {
      const p = seg(t, s.pop, 0.42), sc = backO(p);
      const br = Math.sin((t - s.pop) * Math.PI * 4 + s.ph * 6) * 0.04 * seg(t, s.pop + 0.35, 0.2);
      // startle: the others hop when a neighbour gets stomped (bigger on the explosion)
      let dy = 0;
      for (const o of SK) {
        if (o === s || o.T >= s.T || o.T < s.pop + 0.3) continue;
        const h = seg(t, o.T + (o.boom ? 0.06 : 0.02), o.boom ? 0.3 : 0.24);
        if (h > 0 && h < 1) dy -= (o.boom ? 42 : 20) * Math.sin(Math.PI * h);
      }
      return { sx: sc * (1 - br * 0.7), sy: sc * (1 + br), a: 1, dy, rot: (1 - p) * (s.ph - 0.5) * 0.5 };
    }
    if (s.boom) {
      if (t >= s.T + 0.06) return null;
      const q = p2i(seg(t, s.T, 0.06));
      return { sx: lerp(1, 1.3, q), sy: lerp(1, 0.6, q), a: 1 };
    }
    const q = p2i(seg(t, s.T, 0.1));                // squash: power2.in
    let sx = lerp(1, 1.55, q), sy = lerp(1, 0.26, q), a = 1;
    if (s.coins) return t >= s.T + 0.1 ? null : { sx, sy, a };
    if (t >= s.T + 0.25) {                           // pancake poofs on the half beat
      const o = p2i(seg(t, s.T + 0.25, 0.12));
      if (o >= 1) return null;
      sx *= 1 + o * 0.3; sy *= 1 - o * 0.6; a = 1 - o;
    }
    return { sx, sy, a };
  }
  const VIS = 708 / 768;                             // visible sprite height (30 px padding top & bottom)
  const topOf = (s, t) => { const st = skState(s, t); return s.base - VIS * s.size * (st ? st.sy : 1); };

  const cvS = ctx.canvas(11, cam);
  const offS = document.createElement("canvas");
  offS.width = cvS.cv.width; offS.height = cvS.cv.height;
  const gS = offS.getContext("2d");
  const outline = (c, px) => { const d = px * DPR; return "drop-shadow(" + d + "px 0 0 " + c + ") drop-shadow(" + -d + "px 0 0 " + c + ") drop-shadow(0 " + d + "px 0 " + c + ") drop-shadow(0 " + -d + "px 0 " + c + ")"; };
  const G = 2600;

  function rrect(g, x, y, w, h, rad) {
    g.beginPath();
    g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath();
  }
  function drawCoin(g, x, y, sz, spin, a) {
    if (!coinImg.complete || !coinImg.naturalWidth) return;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(Math.max(0.12, Math.abs(Math.cos(spin))), 1);
    g.drawImage(coinImg, -sz / 2, -sz / 2, sz, sz); g.restore();
  }

  cvS.draw(function (t, g) {
    // ground shadows (no outline)
    for (const s of SK) {
      const st = skState(s, t);
      if (!st) continue;
      g.save(); g.globalAlpha = 0.38 * st.a; g.fillStyle = EDGE;
      const sh = Math.max(0, st.sx) * (1 + (st.dy || 0) / 120);
      g.beginPath(); g.ellipse(s.x, s.base + 2, s.size * 0.5 * sh, 11, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }

    // ---- outlined sprites: Skaboos, chunks, coins, puffs
    gS.setTransform(1, 0, 0, 1, 0, 0); gS.clearRect(0, 0, offS.width, offS.height);
    gS.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (const s of SK) {
      const st = skState(s, t);
      if (st && s.img.complete && s.img.naturalWidth) {
        gS.save(); gS.globalAlpha = st.a; gS.translate(s.x, s.base + (st.dy || 0));
        if (st.rot) gS.rotate(st.rot);
        gS.scale(Math.max(0.001, st.sx), Math.max(0.001, st.sy));
        gS.drawImage(s.img, -s.size / 2, -s.size * 738 / 768, s.size, s.size);
        gS.restore();
      }
      // splat chunks
      const t0 = s.T + (s.boom ? 0.06 : s.coins ? 0.1 : 0.02);
      const tau = t - t0;
      if (tau >= 0 && tau < 1.3) {
        const oy = s.base - VIS * s.size * (s.boom ? 0.5 : 0.3);
        for (const c of s.chunks) {
          if (tau > c.life) continue;
          const x = s.x + c.ox + Math.cos(c.a) * c.v * tau;
          const y = oy + Math.sin(c.a) * c.v * tau + 0.5 * G * tau * tau;
          const sz = c.sz * (1 - 0.5 * seg(tau, c.life - 0.25, 0.25));
          gS.save(); gS.globalAlpha = 1 - seg(tau, c.life - 0.2, 0.2);
          gS.translate(x, y); gS.rotate(c.spin * tau); gS.fillStyle = c.col;
          rrect(gS, -sz / 2, -sz / 2, sz, sz, sz * 0.25); gS.fill(); gS.restore();
        }
      }
      // poof puff + reward coin (normal Skaboos)
      if (!s.boom && !s.coins) {
        const tp = t - (s.T + 0.25);
        if (tp >= 0 && tp < 0.4) {
          const e = p2o(seg(tp, 0, 0.35)), a = 1 - seg(tp, 0.15, 0.25);
          gS.save(); gS.globalAlpha = a; gS.fillStyle = CREAM;
          for (let i = 0; i < 5; i++) {
            const an = Math.PI + i / 4 * Math.PI;
            const d = 8 + e * s.size * 0.42;
            gS.beginPath(); gS.arc(s.x + Math.cos(an) * d, s.base - 16 + Math.sin(an) * d * 0.45, (14 + 14 * (1 - e)) * (s.size / 180), 0, Math.PI * 2); gS.fill();
          }
          gS.restore();
        }
        if (tp >= 0 && tp < 0.62) {
          const e = p3o(seg(tp, 0, 0.45));
          drawCoin(gS, s.x, s.base - VIS * s.size * 0.25 - e * P(170, 150), P(64, 62), tp * 13, 1 - seg(tp, 0.45, 0.17));
        }
      }
      // coin fountain (CoinSkaboo)
      if (s.coins) {
        const tf = t - (s.T + 0.1);
        if (tf >= 0) {
          const oy = s.base - VIS * s.size * 0.45;
          for (const c of s.fount) {
            const x = s.x + Math.cos(c.a) * c.v * tf * 0.75, y = oy + Math.sin(c.a) * c.v * tf + 0.5 * 2300 * tf * tf;
            if (y > H + 100) continue;
            drawCoin(gS, x, y, c.sz * (0.4 + 0.6 * backO(seg(tf, 0, 0.25))), c.ph + c.w * tf, 1);
          }
        }
      }
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = outline(EDGE, 4); g.drawImage(offS, 0, 0); g.restore();

    // ---- un-outlined fx: impact sparks, explosion
    for (const s of SK) {
      const tau = t - s.T;
      if (tau < 0 || tau > 0.35 || s.boom) continue;
      const e = expo(seg(tau, 0, 0.22)), a = 1 - seg(tau, 0.12, 0.2);
      const cx = s.x, cy = s.base - VIS * s.size * 0.55;
      g.save(); g.globalAlpha = a; g.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const an = Math.PI + (i / 8) * Math.PI + (i % 2 ? 0.08 : -0.05);
        const r1 = s.size * (0.45 + 0.35 * e), r2 = s.size * (0.55 + (i % 2 ? 0.55 : 0.85) * e);
        g.strokeStyle = i % 2 ? SUN : "#fff8e8"; g.lineWidth = 8 - 4 * e;
        g.beginPath(); g.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1 * 0.8); g.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2 * 0.8); g.stroke();
      }
      g.restore();
    }
    const ex = SK[2], tb = t - (ex.T + 0.06);
    if (tb >= 0 && tb < 0.7) {
      const cx = ex.x, cy = ex.base - VIS * ex.size * 0.5;
      // fireball
      const R = P(320, 300) * expo(seg(tb, 0, 0.2)) * (1 - 0.4 * p2i(seg(tb, 0.14, 0.26)));
      const fa = 1 - p2i(seg(tb, 0.12, 0.27));
      if (fa > 0 && R > 1) {
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
        gr.addColorStop(0, "#fff8e8"); gr.addColorStop(0.28, SUN); gr.addColorStop(0.6, "#e0662a");
        gr.addColorStop(0.85, "rgba(184,50,58,.85)"); gr.addColorStop(1, "rgba(184,50,58,0)");
        g.save(); g.globalAlpha = fa; g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); g.restore();
      }
      // shock ring
      const rr2 = P(600, 540) * expo(seg(tb, 0, 0.5)), ra = 1 - seg(tb, 0.15, 0.35);
      if (ra > 0) {
        g.save(); g.globalAlpha = ra; g.strokeStyle = "#fff8e8"; g.lineWidth = Math.max(1, 30 * (1 - seg(tb, 0, 0.45)));
        g.beginPath(); g.ellipse(cx, cy, rr2, rr2 * 0.8, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    }
  });

  // ======================================================================= the hero pogo
  const S_P = P(0.82, 0.95), CEN = 210;
  const x0 = P(0.12, 0.13) * W;
  const pogo = ctx.pogo({
    hat: 12, stick: "c20",
    events: [{ t: 0.5, dv: 8 }, { t: 1.0, dv: 13 }, { t: 1.5, dv: 13 }, { t: 2.0, dv: 15 }, { t: 2.5, dv: 13 }, { t: 3.0, dv: 15 }],
  });
  const C = [{ t: 0.5, x: x0, c: 0.05 }];
  SK.forEach((s) => C.push({ t: s.T, x: s.x, sk: s, c: s.boom ? 0.06 : 0.09 }));
  const contactY = (cn, t) => (cn.sk ? topOf(cn.sk, Math.min(t, cn.t + cn.c - 1e-4)) : BASE);
  const ARC = P([150, 150, 150, 190, 150], [150, 170, 150, 180, 160]);
  const tipFor = (cx, cy, ang, sc) => [cx - Math.sin(ang) * CEN * sc, cy + Math.cos(ang) * CEN * sc];

  function pose(t) {
    const sc = S_P;
    if (t < C[0].t) {                                       // falling in from the upper left
      const k = t / C[0].t, u = 0.5 + 0.5 * k;
      return { x: lerp(x0 - P(0.17, 0.24) * W, x0, k), y: BASE - 4 * u * (1 - u) * P(440, 560), ang: 0.24 - 0.12 * k, sc };
    }
    for (let k = 0; k < C.length; k++) {
      const cn = C[k], D = cn.t + cn.c, nx = C[k + 1];
      if (t < D) return { x: cn.x, y: contactY(cn, t), ang: 0.12, sc };
      if (nx && t < nx.t) {                                 // hop arc to the next Skaboo
        const u = (t - D) / (nx.t - D);
        const y = lerp(contactY(cn, D), contactY(nx, nx.t), u) - 4 * u * (1 - u) * ARC[k];
        const o = { x: lerp(cn.x, nx.x, u), y, ang: 0.12 + 0.16 * Math.sin(Math.PI * u), sc };
        if (cn.sk && cn.sk.boom) { o.flip = p2io(u) * Math.PI * 2; o.tuck = Math.sin(Math.PI * u); }
        return o;
      }
      if (!nx) {                                            // final launch out of the frame
        const u = (t - D) / 0.9;
        return {
          x: cn.x + u * P(0.26, 0.3) * W, y: contactY(cn, D) - (1 - (1 - u) * (1 - u)) * P(820, 1100),
          ang: 0.2 + 0.1 * u, flip: p3o(clamp(u * 1.2, 0, 1)) * Math.PI * 2, tuck: Math.sin(Math.PI * clamp(u * 1.2, 0, 1)), sc: sc * (1 + 0.25 * u),
        };
      }
    }
    return null;
  }

  const cvP = ctx.canvas(12, cam);
  const offP = document.createElement("canvas");
  offP.width = cvP.cv.width; offP.height = cvP.cv.height;
  const gP = offP.getContext("2d");
  cvP.draw(function (t, g) {
    pogo.simTo(t);
    const ps = pose(t);
    if (!ps) return;
    pogo.tuck = ps.tuck || 0;
    gP.setTransform(1, 0, 0, 1, 0, 0); gP.clearRect(0, 0, offP.width, offP.height);
    gP.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (ps.flip) {
      const cx = ps.x + Math.sin(ps.ang) * CEN * ps.sc, cy = ps.y - Math.cos(ps.ang) * CEN * ps.sc;
      const tp = tipFor(cx, cy, ps.ang + ps.flip, ps.sc);
      pogo.draw(gP, tp[0], tp[1], ps.ang + ps.flip, ps.sc);
    } else pogo.draw(gP, ps.x, ps.y, ps.ang, ps.sc);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = outline(CREAM, 4); g.drawImage(offP, 0, 0); g.restore();
  });

  // camera: stomp bumps, explosion shake, exit push
  [1.0, 1.5, 2.5, 3.0].forEach((t) => tl.fromTo(cam, { y: 12 }, { y: 0, duration: 0.28, ease: "power2.out", immediateRender: false }, t));
  ctx.shake(cam, 2.06, 24, 0.36);
  ctx.flash(2.06, { peak: 0.55, dur: 0.32 });
  tl.to(cam, { scale: 1.1, duration: 0.4, ease: "power2.in" }, 3.6);

  // ======================================================================= cards rushing past the camera (depth)
  const fly = ctx.layer(15);
  const FB = P([[0.3, 0.3, -11, 1000], [0.74, 0.66, 7, 900], [0.1, 0.8, -4, 760]],
    [[0.28, 0.34, -10, 820], [0.76, 0.6, 8, 780], [0.3, 0.84, -5, 700]]);
  FB.forEach(function (f, i) {
    const w = f[3], h = Math.round(w * 495 / 1428);
    const c = card(fly, w, P(11, 10), P(26, 24), P(12, 11));
    c.style.filter = "blur(2px)";
    gsap.set(c, { x: f[0] * W - w / 2, y: f[1] * H - h / 2, rotation: f[2], transformOrigin: "50% 50%" });
    tl.to(c, { x: "+=" + (f[0] - 0.5) * W * 3.2, y: "+=" + (f[1] - 0.5) * H * 3.2, scale: 2.3, rotation: f[2] * 2.4, duration: 0.42 + i * 0.05, ease: "power2.in" }, 0);
    tl.to(c, { opacity: 0, duration: 0.14, ease: "power1.in" }, 0.3 + i * 0.05);
  });

  // ======================================================================= headline
  const hlY = Math.round(P(H * 0.155, H * 0.195));
  const hlWrap = ctx.layer(20);
  const hl = ctx.headline(P("SKABOOS *PLATTMACHEN.*", "SKABOOS|*PLATTMACHEN.*"), { size: P(116, 100), chars: true, y: hlY, parent: hlWrap });
  const c1 = Array.from(hl.words[0].children), w2 = hl.words[1];
  tl.from(c1, { y: 80, opacity: 0, scale: 0.55, duration: 0.4, ease: "back.out(1.7)", stagger: 0.035 }, 0.02);
  gsap.set(w2, { transformOrigin: "50% 92%" });
  tl.fromTo(w2, { y: -P(150, 130), opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, ease: "power2.in" }, 0.8);
  [[1.0, 0.5, 1.04], [1.5, 0.8, 1.02], [2.0, 0.56, 1.04], [2.5, 0.8, 1.02], [3.0, 0.6, 1.04]].forEach(function (b) {
    tl.fromTo(w2, { scaleY: b[1], scaleX: b[2] }, { scaleY: 1, scaleX: 1, duration: 0.42, ease: "back.out(2.6)", immediateRender: false }, b[0]);
  });
  ctx.shake(hlWrap, 2.06, 12, 0.3);
  tl.to(hl.el, { y: hlY - 70, opacity: 0, duration: 0.36, ease: "power2.in" }, 3.6);

  // ======================================================================= combo chip (HUD)
  const chip = ctx.el("div", "chip", ctx.sec, {
    fontSize: P(40, 44) + "px", zIndex: "22", display: "flex", alignItems: "center", gap: "0.28em", padding: "0.2em 0.75em 0.28em 0.3em",
  });
  const ic = ctx.el("img", "", chip, { width: "1.35em", height: "1.35em" });
  ic.src = "assets/img/skaboo/RedSkaboo.png"; ic.alt = "";
  const num = ctx.el("span", "", chip, { display: "inline-grid", color: SUN });
  const nums = [1, 2, 3, 4, 5].map(function (n) {
    const sp = ctx.el("span", "", num, { gridArea: "1 / 1", opacity: n === 1 ? "1" : "0" });
    sp.textContent = "×" + n;
    return sp;
  });
  const chipY = P(gY + 26, gY + 50);
  gsap.set(chip, { x: P(96, W / 2), y: chipY, xPercent: P(0, -50), yPercent: -50, transformOrigin: P("0% 50%", "50% 50%") });
  tl.fromTo(chip, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: "back.out(2)" }, 1.0);
  for (let k = 1; k < 5; k++) {
    const t = 1 + k * 0.5;
    tl.set(nums[k - 1], { opacity: 0 }, t);
    tl.set(nums[k], { opacity: 1 }, t);
    tl.fromTo(num, { scale: k === 4 ? 1.9 : 1.55 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t);
  }
  tl.to(chip, { y: chipY + 50, opacity: 0, duration: 0.34, ease: "power2.in" }, 3.6);

  ctx.layer(30).className = "layer vignette";
});
