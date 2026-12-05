/* Scene 6 – 0:26–0:28 – "190 HÜTE." (one bar, the last rapid-fire burst before the end card)
   Hat storm: the hero pogo hops on the beat on the main-menu pedestal and swaps his hat on every
   half beat (8 hard swaps: common → rare → epic → legendary …), each swap pops the hat, flips the
   rarity-coloured sunburst behind him and lights the matching rarity pill. Real hat sprites rain
   down and tumble (power2.in) in three depth layers. "190 HÜTE." pops on beat 2 (back.out).
   The last swap (local 1.75, apex of a big final hop) is the crown: gold burst, all four rarity pills
   light up, camera pushes in and the frame brightens into the end-card logo slam.
   @sfx equip 0.00 0.40
   @sfx pop 0.50 0.35
   @sfx tick 0.75 0.24
   @sfx tick 1.25 0.24
   @sfx jackpot 1.75 0.30
*/
PPT.scene("s6", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const clamp = ctx.clamp, lerp = ctx.lerp;
  const hop01 = (u) => 4 * u * (1 - u);
  const pw2i = ctx.ease("power2.in"), expo = ctx.ease("expo.out"), sio = ctx.ease("sine.inOut");
  const pop = ctx.ease("back.out(2.4)");
  const rar = (ctx.meta && ctx.meta.hatRarity) || [];
  const RC = ["#a9b4ba", "#4aa3df", "#b05ce0", "#f5a524"];   // --r-common / rare / epic / legendary
  const SUN = "#f7c548";
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgba = (hex, a) => { const c = rgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; };
  const mix = (h1, h2, f) => { const a = rgb(h1), b = rgb(h2); return "#" + a.map((v, i) => Math.round(lerp(v, b[i], f)).toString(16).padStart(2, "0")).join(""); };

  // ---- the hat sequence: one hard swap per half beat, rarity climbs, ends on the crown
  //      propeller cap (C), crab (R), unicorn (E), phoenix (L), dragon (E), crystal (L), butterfly (L), crown
  const SEQ = [5, 116, 62, 179, 165, 173, 183, 12];
  const STEP = 0.25;
  const LAST = SEQ.length - 1;
  const idxAt = (t) => clamp(Math.floor(t / STEP + 1e-6), 0, LAST);
  const colAt = (i) => (i === LAST ? SUN : RC[rar[SEQ[i]] || 0]);

  // ---- layout (both formats)
  const S = 1.5;                          // px per rig unit (~630–650 px tall pogo)
  const CX = W / 2;
  const pedW = ctx.pick(780, 840), pedH = pedW * 266 / 1090;
  const pedTop = ctx.pick(H * 0.84, H * 0.778);
  const groundY = pedTop + pedH * 0.055;                  // on the green top of the menu ground
  const CEN = 210;                                        // stick tip -> body centre (rig units)
  const headY = groundY - 330 * S - ctx.pick(40, 50);     // burst centre ~ where the hats are
  const bodyY = groundY - 250 * S;                        // core light behind the whole body (silhouette contrast)
  const tipFor = (cx, cy, ang, sc) => [cx - Math.sin(ang) * CEN * sc, cy + Math.cos(ang) * CEN * sc];

  // ---- camera wrapper (push-in at the end, small shake on the downbeat)
  const cam = ctx.layer(0);
  cam.setAttribute("data-layout-allow-overflow", "");    // full-bleed art, pushed in at the end
  gsap.set(cam, { transformOrigin: CX + "px " + headY + "px" });
  const sky = ctx.layer(0, cam);
  sky.style.background = "radial-gradient(90% 75% at 50% " + (headY / H * 100).toFixed(1) + "%, #26384a 0%, #102131 55%, #0b151d 100%)";

  // ================= rain of real hats (deterministic, three depth layers)
  const order = []; for (let i = 0; i < 190; i++) order.push(i);
  { const r = ctx.rng(606); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = order[i]; order[i] = order[j]; order[j] = x; } }
  let nextHat = 0;
  function makeRain(n, o) {
    const r = ctx.rng(o.seed), out = [];
    const span = 2.0 + o.dur[1];
    for (let i = 0; i < n; i++) {
      const dur = lerp(o.dur[0], o.dur[1], r());
      const t0 = -o.dur[1] + (i + r() * 0.85) * span / n;          // stratified -> even density all bar long
      const fx = (i * 0.6180339 + o.seed * 0.137 + r() * 0.08) % 1;   // golden-ratio spread across the width
      const size = lerp(o.size[0], o.size[1], r());
      const sway = (12 + r() * 26) * (r() < 0.5 ? -1 : 1);
      // keep a column around the hero free (o.gap px from the centre + half the hat + sway)
      const L = -0.04 * W, Rr = 1.04 * W, gap = o.gap == null ? -1 : o.gap + size / 2 + Math.abs(sway);
      let x;
      if (gap < 0) x = lerp(L, Rr, fx);
      else {
        const left = (CX - gap) - L, span2 = left + (Rr - (CX + gap)), q = fx * span2;
        x = q < left ? L + q : CX + gap + (q - left);
      }
      out.push({
        img: PPT.image("hats/" + String(order[nextHat++ % 190]).padStart(3, "0") + ".png"),
        t0, dur, size, x,
        y0: -size * 0.6 - H * 0.04 - r() * H * 0.08, y1: H + size * 0.8,
        sway, ph: r() * 6.28,
        rot0: (r() * 2 - 1) * 0.6, spin: (1.2 + r() * 2.2) * (r() < 0.5 ? -1 : 1),
      });
    }
    return out;
  }
  const P = ctx.pick(1, 0.92);
  const rainFar = makeRain(portrait ? 58 : 66, { seed: 61, size: [68 * P, 112 * P], dur: [1.35, 1.8] });
  const rainMid = makeRain(portrait ? 30 : 34, { seed: 62, size: [135 * P, 195 * P], dur: [0.95, 1.25], gap: ctx.pick(140, 120) });
  const rainNear = makeRain(7, { seed: 63, size: [230 * P, 300 * P], dur: [0.62, 0.8], gap: ctx.pick(330, 170) });

  function drawHat(g, h, t, alpha, trail) {
    const u = (t - h.t0) / h.dur;
    if (u <= 0 || u >= 1.02 || !h.img.complete || !h.img.naturalWidth) return;
    const at = (uu) => {
      uu = clamp(uu, 0, 1);
      return [h.x + Math.sin(uu * 3.2 + h.ph) * h.sway, lerp(h.y0, h.y1, pw2i(uu)), h.rot0 + h.spin * uu];
    };
    const one = (uu, a) => {
      const p = at(uu);
      g.save(); g.globalAlpha = a; g.translate(p[0], p[1]); g.rotate(p[2]);
      g.drawImage(h.img, -h.size / 2, -h.size / 2, h.size, h.size);
      g.restore();
    };
    if (trail && u > 0.3) one(u - 0.022, alpha * 0.22);   // one faint speed ghost
    one(u, alpha);
  }

  // ================= canvas A: rarity sunburst + shock rings + far/mid rain
  const cvA = ctx.canvas(1, cam);
  const NR = 16, RMAX = Math.hypot(W, H);
  cvA.draw(function (t, g) {
    const i = idxAt(t), tc = i * STEP, fin = i === LAST;
    const k = clamp((t - tc) / 0.3, 0, 1), e = expo(k);
    const col = colAt(i);
    const boost = 1 + (fin ? 0.9 : 0.55) * (1 - e);

    // rays: hard colour switch, rotate one "click" per swap + slow drift
    const rot = 0.5 * sio(clamp(t / 2, 0, 1)) + (i + e) * Math.PI / NR;
    g.save();
    g.translate(CX, headY);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, RMAX * 0.7);
    rg.addColorStop(0, rgba(col, Math.min(1, 0.5 * boost)));
    rg.addColorStop(0.35, rgba(col, 0.2 * boost));
    rg.addColorStop(1, rgba(col, 0.03));
    g.fillStyle = rg;
    g.rotate(rot);
    for (let r = 0; r < NR; r++) {
      const a = r * 2 * Math.PI / NR;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, RMAX, a, a + Math.PI / NR * 0.95); g.closePath(); g.fill();
    }
    g.restore();

    // core light behind the hero (tall ellipse, pops on each swap) so the ink silhouette reads
    const cr = ctx.pick(430, 470) * (1 + 0.2 * (1 - e)) * (fin ? 1.12 : 1);
    g.save();
    g.translate(CX, bodyY); g.scale(1, 1.3);
    const gg = g.createRadialGradient(0, 0, 0, 0, 0, cr);
    gg.addColorStop(0, rgba(mix(col, "#fff8e8", 0.45), Math.min(1, 0.9 * boost)));
    gg.addColorStop(0.5, rgba(col, 0.5));
    gg.addColorStop(1, rgba(col, 0));
    g.fillStyle = gg;
    g.fillRect(-cr, -cr, cr * 2, cr * 2);
    g.restore();

    // shock ring per swap
    if (k < 1) {
      g.save();
      g.strokeStyle = rgba(fin ? "#fff8e8" : col, 0.55 * (1 - k));
      g.lineWidth = (fin ? 22 : 14) * (1 - k) + 2;
      g.beginPath(); g.arc(CX, headY, lerp(90, fin ? 760 : 560, e), 0, Math.PI * 2); g.stroke();
      g.restore();
    }

    for (const h of rainFar) drawHat(g, h, t, 0.72, false);
    for (const h of rainMid) drawHat(g, h, t, 1, false);
  });

  // ================= the menu pedestal (real game ground from the main menu)
  const ped = ctx.img("ui/menu_ground.png", { parent: cam, w: pedW, h: pedH, z: 3 });
  gsap.set(ped, { x: CX - pedW / 2, y: pedTop });
  const pillar = ctx.el("div", "abs", cam, { zIndex: 3, background: "#122433", width: pedW * 0.556 + "px", height: H + "px" });
  pillar.setAttribute("data-layout-allow-overflow", "");
  gsap.set(pillar, { x: CX - pedW * 0.278, y: pedTop + pedH - 2 });   // pillar continues to the bottom edge

  // ================= canvas B: hero pogo + swap sparkles
  const events = [{ t: 0, dv: 7 }, { t: 0.5, dv: 7 }, { t: 1.0, dv: 9 }, { t: 1.5, dv: 12 }];
  const pogo = ctx.pogo({ hat: SEQ[0], stick: "c20", events });
  const HR = window.Pogo.HEAD_R;
  let hatScale = 1;
  const baseDrawHat = pogo._drawHat;
  pogo._drawHat = function (g) {                         // scale the hat about the top of the head (y up here)
    g.save(); g.translate(0, HR); g.scale(hatScale, hatScale); g.translate(0, -HR);
    baseDrawHat.call(this, g);
    g.restore();
  };
  const hopH = 95, bigH = ctx.pick(175, 130);          // Reel: crown must stay under the pills

  function star(g, x, y, r, a) {
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * 0.32 : r, aa = a + k * Math.PI / 4;
      if (k) g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); else g.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
    }
    g.closePath(); g.fill();
  }

  const cvB = ctx.canvas(4, cam);
  cvB.draw(function (t, g) {
    pogo.simTo(t);
    const i = idxAt(t), tc = i * STEP, fin = i === LAST;
    if (pogo.hat !== SEQ[i]) pogo.setHat(SEQ[i]);
    hatScale = lerp(0.6, 1, pop(clamp((t - tc) / 0.15, 0, 1)));

    // one hop per beat, then a big final hop (crown at its apex)
    let lift, ang;
    if (t < 1.5) {
      lift = hop01((t % 0.5) / 0.5) * hopH;
      ang = 0.075 * Math.sin(2 * Math.PI * t);
    } else {
      const q = clamp((t - 1.5) / 0.42, 0, 1);
      lift = (1 - Math.pow(1 - q, 2.6)) * bigH;
      ang = -0.05 * Math.sin(Math.PI * q);
    }
    pogo.crouch = t > 1.36 && t < 1.5 ? 0.45 * sio((t - 1.36) / 0.14) : 0;

    // contact shadow on the pedestal
    const sh = clamp(1 - lift / (bigH * 1.1), 0, 1);
    g.save();
    g.fillStyle = "rgba(11,21,29," + (0.5 * sh).toFixed(3) + ")";
    g.beginPath(); g.ellipse(CX, groundY + 4, (70 + 60 * sh) * S, 11 * S, 0, 0, Math.PI * 2); g.fill();
    g.restore();

    const cy = groundY - lift - CEN * S;
    const tip = tipFor(CX, cy, ang, S);
    pogo.draw(g, tip[0], tip[1], ang, S);

    // sparkles at the hat on every swap
    const k = clamp((t - tc) / 0.26, 0, 1);
    if (k < 1) {
      const p = pogo.pose();
      const rx = p.head[0] * S, ry = -(p.head[1] + HR * 1.1) * S;      // hat centre, canvas units before rotation
      const hx = tip[0] + rx * Math.cos(ang) - ry * Math.sin(ang);
      const hy = tip[1] + rx * Math.sin(ang) + ry * Math.cos(ang);
      const e = expo(k), col = colAt(i);
      const n = fin ? 12 : 8;
      g.save();
      g.strokeStyle = rgba("#fff8e8", 0.9 * (1 - k));
      g.lineWidth = 9 * (1 - k) + 1;
      g.beginPath(); g.arc(hx, hy, lerp(50, fin ? 230 : 170, e) * S / 1.5, 0, Math.PI * 2); g.stroke();
      for (let s = 0; s < n; s++) {
        const a = s * 2 * Math.PI / n + i * 0.4;
        const d = lerp(70, fin ? 300 : 230, e) * S / 1.5;
        g.fillStyle = s % 2 ? rgba("#fff8e8", 1 - k * 0.8) : rgba(col, 1 - k * 0.6);
        star(g, hx + Math.cos(a) * d, hy + Math.sin(a) * d, (fin ? 26 : 20) * (1 - k * 0.85), a);
      }
      g.restore();
    }
  });

  // ================= canvas C: big near hats falling in front (sides only)
  const cvC = ctx.canvas(6, cam);
  cvC.draw(function (t, g) {
    for (const h of rainNear) drawHat(g, h, t, 1, true);
  });

  tl.fromTo(cam, { scale: 1 }, { scale: 1.14, duration: 0.25, ease: "power2.in", immediateRender: false }, 1.75);
  ctx.shake(cam, 1.0, 9, 0.22);

  // ================= text: scrim, headline, rarity pills
  const scrim = ctx.layer(18);
  scrim.style.background = portrait
    ? "linear-gradient(to bottom, rgba(11,21,29,.62) 0%, rgba(11,21,29,.45) 30%, rgba(11,21,29,0) 46%)"
    : "radial-gradient(34% 52% at 21.5% 47%, rgba(11,21,29,.6) 0%, rgba(11,21,29,.35) 60%, rgba(11,21,29,0) 100%), radial-gradient(22% 46% at 79% 47%, rgba(11,21,29,.5) 0%, rgba(11,21,29,0) 100%)";

  const hlX = ctx.pick(W * 0.215, W / 2), hlY = ctx.pick(H * 0.465, 462);
  const hl = ctx.headline("*190*|HÜTE.", { size: ctx.pick(280, 230), chars: true, x: hlX, y: hlY, z: 20 });
  hl.el.querySelectorAll(".line")[1].style.fontSize = "0.6em";
  tl.from(hl.chars, { y: 70, scale: 0.3, opacity: 0, duration: 0.42, ease: "back.out(2)", stagger: 0.035 }, 0.5);
  tl.fromTo(hl.el, { scale: 1.07 }, { scale: 1, duration: 0.3, ease: "expo.out", immediateRender: false }, 1.0);    // beat punch
  tl.to(hl.el, { scale: ctx.pick(1.3, 1.03), opacity: 0, duration: 0.22, ease: "power2.in" }, 1.78);   // Reel: stay inside the safe area

  const NAMES = ["GEWÖHNLICH", "SELTEN", "EPISCH", "LEGENDÄR"];
  const pills = ctx.el("div", "abs", ctx.sec, {
    zIndex: 21, display: "flex", alignItems: "center",
    flexDirection: portrait ? "row" : "column-reverse", gap: ctx.pick(18, 12) + "px",
  });
  gsap.set(pills, { x: ctx.pick(W * 0.79, W / 2), y: ctx.pick(H * 0.465, 718), xPercent: -50, yPercent: -50 });
  const OFF = { backgroundColor: "#102131", boxShadow: "0 6px 0 #0b151d" };
  const ON = (k) => ({ backgroundColor: RC[k], color: "#0b151d", boxShadow: "inset 0 -6px 0 rgba(11,21,29,.25), 0 6px 0 #0b151d" });
  const chips = NAMES.map((name, k) => {
    const item = ctx.el("div", "", pills, { position: "relative" });
    const c = ctx.el("div", "chip", item, { position: "relative", fontSize: ctx.pick(34, 28) + "px", color: RC[k] });
    if (portrait) { c.style.letterSpacing = "0.03em"; c.style.padding = "0.32em 0.62em 0.42em"; }   // 4 pills in one 920 px row
    c.textContent = name;
    gsap.set(c, OFF);
    tl.from(item, { y: ctx.pick(0, 26), x: ctx.pick(60, 0), scale: 0.4, opacity: 0, duration: 0.34, ease: "back.out(1.8)" }, 0.04 + k * 0.07);
    return c;
  });
  const flare = (c, t, s) => tl.fromTo(c, { scale: s || 1.22 }, { scale: 1, duration: 0.2, ease: "expo.out", immediateRender: false }, t);
  let prev = -1;
  SEQ.forEach((hat, i) => {
    const t = i * STEP;
    if (i === LAST) {                                    // crown: every rarity at once
      chips.forEach((c, k) => { if (k !== prev) tl.set(c, ON(k), t); flare(c, t + k * 0.03, 1.12); });
      return;
    }
    const k = rar[hat] || 0;
    if (k === prev) { flare(chips[k], t); return; }
    if (prev >= 0) tl.set(chips[prev], Object.assign({ color: RC[prev] }, OFF), t);
    tl.set(chips[k], ON(k), t);
    flare(chips[k], t);
    prev = k;
  });
  tl.to(pills, { scale: ctx.pick(1.2, 1.03), opacity: 0, duration: 0.2, ease: "power2.in" }, 1.8);
  tl.to(scrim, { opacity: 0, duration: 0.22, ease: "power2.in" }, 1.78);

  // ================= brighten into the end-card slam
  const glow = ctx.layer(25);
  glow.style.background = "radial-gradient(70% 60% at 50% " + (headY / H * 100).toFixed(1) + "%, rgba(255,248,232,1), rgba(255,248,232,.55) 60%, rgba(255,248,232,.25) 100%)";
  glow.style.mixBlendMode = "screen";
  tl.fromTo(glow, { opacity: 0 }, { opacity: 0.9, duration: 0.22, ease: "power2.in", immediateRender: true }, 1.78);

  ctx.layer(30).className = "layer vignette";
});
