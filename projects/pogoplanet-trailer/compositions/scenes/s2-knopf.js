/* Scene 2 – 0:04–0:10 – "EIN KNOPF." → "LOSLASSEN."
   Close on the planet top: the pogo (real rig) hops in front of a rising sun. On bar 2 (local 2.0) the
   one button goes down: he tilts and crouches while a charge ring fills. On bar 3 (local 4.0) the
   button pops up – he launches with a flip, the planet falls away and he rockets into the drop.
   @sfx impact 0.00 0.35
   @sfx tick 2.00 0.45
   @sfx boost 4.00 0.55
   @sfx whoosh 4.05 0.40
   @sfx whoosh 5.55 0.35
*/
PPT.scene("s2", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const r = ctx.rng(22);
  const hop01 = (u) => 4 * u * (1 - u);
  const pw3o = ctx.ease("power3.out"), pw2i = ctx.ease("power2.in"), expo = ctx.ease("expo.out"), sio = ctx.ease("sine.inOut");

  // ---- sky (dawn) + stars
  const sky = ctx.layer(0);
  sky.style.background = "radial-gradient(120% 85% at 50% 92%, #4a3b2a 0%, #1f2c35 40%, #0b151d 100%)";
  const world = ctx.layer(1);        // falls away after the launch
  const stars = ctx.layer(0, world);
  for (let i = 0; i < 120; i++) {
    const s = 1.4 + r() * 2.4;
    const d = ctx.el("div", "abs", stars, { width: s + "px", height: s * (1 + (i % 3)) + "px", borderRadius: "4px", background: "#f3ead6" });
    gsap.set(d, { x: r() * W, y: -H * 0.6 + r() * H * 1.4, opacity: 0.2 + r() * 0.6 });
  }

  // ---- sun behind the planet top, rises a little
  const groundY = H * (portrait ? 0.6 : 0.74);       // planet top / where the stick tip lands
  const sunR = portrait ? 330 : 300;
  const sun = ctx.el("div", "abs", world, {
    width: sunR * 2 + "px", height: sunR * 2 + "px", borderRadius: "50%",
    background: "radial-gradient(closest-side, #ffe08a 0%, #f7c548 62%, rgba(247,197,72,.0) 100%)",
    boxShadow: "0 0 160px 60px rgba(247,197,72,.35)",
  });
  gsap.set(sun, { x: W / 2 - sunR, y: groundY - sunR * 1.35 });
  tl.fromTo(sun, { y: groundY - sunR * 0.9 }, { y: groundY - sunR * 1.55, duration: 4, ease: "sine.inOut" }, 0);

  // ---- planet (close-up)
  const PW = portrait ? 2300 : 2600, PH = PW * 1089 / 1273;
  const planet = ctx.img("planet/d1.png", { parent: world, w: PW, h: PH });
  // d1's sphere top sits ~13.5% down from the image top (decorations stick out above)
  // rotated so the signpost on top sits left of the pogo, slowly turning further
  gsap.set(planet, { x: W / 2 - PW / 2, y: groundY - PH * 0.135, rotation: -26, transformOrigin: "50% 58%" });
  tl.to(planet, { rotation: -36, duration: 4, ease: "sine.inOut" }, 0);

  // ---- the pogo
  const cv = ctx.canvas(12);
  const HOP = 0.5;                                     // one hop per beat
  const events = [];
  for (let k = 1; k <= 8; k++) events.push({ t: k * HOP, dv: k <= 4 ? 6 : 8 });
  const pogo = ctx.pogo({ hat: 12, stick: "c20", events });
  const S = portrait ? 1.45 : 1.08;                     // px per rig unit (pogo ~ 450–500 px tall)
  const CEN = 210;                                     // rig units from stick tip to body centre

  function tipFor(cx, cy, ang, sc) {                   // rotate about the body centre, not the tip
    return [cx - Math.sin(ang) * CEN * sc, cy + Math.cos(ang) * CEN * sc];
  }

  cv.draw(function (t, g) {
    pogo.simTo(t);
    let x = W / 2, y, ang = 0, sc = S;
    if (t < 4) {
      // hops on the planet; from bar 2 (t=2) the button is held: tilt forward + bigger hops + crouch
      const u = (t % HOP) / HOP;
      const hold = ctx.clamp((t - 2) / 2, 0, 1);
      const hH = (t < 2 ? 70 : 70 + 60 * hold) * sc;
      y = groundY - hop01(u) * hH;
      ang = (0.42 * sio(hold)) * (t >= 2 ? 1 : 0);
      x = W / 2 + Math.sin(ang) * 40;
      pogo.crouch = t >= 3.55 ? 0.85 * pw3o(ctx.clamp((t - 3.55) / 0.4, 0, 1)) : 0.15 * hold;
      pogo.lean = 18 * hold;
      g.save();
      pogo.draw(g, x, y, ang, sc);
      g.restore();
      return;
    }
    // launch (t >= 4): rise + flip about the body centre, hover, then rocket out through the top
    pogo.crouch = 0; pogo.lean = 0;
    const k = t - 4;
    const startY = groundY - CEN * sc, peakY = H * (portrait ? 0.45 : 0.5);
    let cy = ctx.lerp(startY, peakY, expo(ctx.clamp(k / 0.7, 0, 1)));
    const flip = pw3o(ctx.clamp(k / 0.85, 0, 1));
    ang = 0.42 * (1 - flip) + flip * Math.PI * 2;
    cy -= sio(ctx.clamp((k - 0.7) / 0.65, 0, 1)) * 40;                 // hover drift
    let q = 0;
    if (k > 1.35) {                                                     // rocket
      q = pw2i(ctx.clamp((k - 1.35) / 0.45, 0, 1));
      cy -= q * H * 1.05;
      sc = S * (1 + q * 0.35);
    }
    pogo.tuck = k < 0.85 ? Math.sin(Math.PI * ctx.clamp(k / 0.85, 0, 1)) : 0;
    const tip = tipFor(W / 2, cy, ang, sc);
    // speed lines under him while he climbs
    const sp = Math.max(ctx.clamp((k - 0.05) / 0.3, 0, 1) * (1 - ctx.clamp((k - 0.8) / 0.4, 0, 1)), q);
    if (sp > 0.01) {
      g.save();
      g.strokeStyle = "rgba(243,234,214," + (0.55 * sp) + ")";
      g.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const ox = (i - 3) * 34 * sc, len = (160 + (i % 3) * 90) * sp * sc;
        const y0 = cy + CEN * sc * 0.9 + (i % 2) * 40;
        g.lineWidth = (i % 3 === 1 ? 9 : 5) * sc;
        g.beginPath(); g.moveTo(W / 2 + ox, y0); g.lineTo(W / 2 + ox, y0 + len); g.stroke();
      }
      g.restore();
    }
    pogo.draw(g, tip[0], tip[1], ang, sc);
  });

  // clouds rushing past after the launch (sells the speed)
  const clouds = ctx.layer(11);
  for (let i = 0; i < 5; i++) {
    const cw = (portrait ? 420 : 520) * (0.7 + r() * 0.8);
    const c = ctx.img("ui/cloud.png", { parent: clouds, w: cw });
    const cx0 = (i % 2 ? 0.62 : 0.08) * W + r() * W * 0.3 - cw / 2;
    gsap.set(c, { x: cx0, y: -cw, opacity: 0.35 + r() * 0.3 });
    tl.to(c, { y: H + cw, duration: 0.55 + r() * 0.3, ease: "power2.in" }, 4.35 + i * 0.22);
  }

  // world falls away after the launch (camera follows him up)
  tl.to(world, { y: H * 1.25, duration: 1.3, ease: "power2.in" }, 4.05);
  tl.to(stars, { scaleY: 2.2, duration: 1.2, ease: "power2.in" }, 4.3);
  tl.to(sky, { backgroundColor: "#0b151d", duration: 0.5, ease: "sine.inOut" }, 4.2);

  // ---- the one button (website .btn style), charge ring while held
  const BR = portrait ? 120 : 110;
  const bx = portrait ? W / 2 : W * 0.8, by = portrait ? H * 0.735 : H * 0.56;
  const btnWrap = ctx.el("div", "abs", ctx.sec, { width: BR * 2 + "px", height: BR * 2 + "px", zIndex: 15 });
  gsap.set(btnWrap, { x: bx - BR, y: by - BR });
  const ring = ctx.el("div", "abs", btnWrap, {
    width: BR * 2 + 44 + "px", height: BR * 2 + 44 + "px", left: "-22px", top: "-22px", borderRadius: "50%",
    background: "conic-gradient(#f7c548 calc(var(--p) * 1%), rgba(243,234,214,.14) 0)",
    WebkitMask: "radial-gradient(closest-side, transparent 82%, #000 84%)", mask: "radial-gradient(closest-side, transparent 82%, #000 84%)",
  });
  ring.style.setProperty("--p", "0");
  const base = ctx.el("div", "abs", btnWrap, { width: "100%", height: "100%", borderRadius: "50%", background: "#0b151d", top: "12px" });
  const cap = ctx.el("div", "abs", btnWrap, {
    width: "100%", height: "100%", borderRadius: "50%",
    background: "linear-gradient(#3fa06f, #2e8059)", border: "6px solid #0b151d",
    boxShadow: "inset 0 -14px 0 #1d5a3d",
    display: "grid", placeItems: "center",
  });
  const tri = ctx.el("div", "", cap, { width: "0", height: "0", borderTop: BR * 0.42 + "px solid transparent", borderBottom: BR * 0.42 + "px solid transparent", borderLeft: BR * 0.66 + "px solid #f3ead6", marginLeft: BR * 0.14 + "px", marginTop: "-10px" });
  tl.from(btnWrap, { scale: 0, opacity: 0, duration: 0.45, ease: "back.out(1.8)" }, 1.0);
  tl.to(cap, { y: 12, boxShadow: "inset 0 -4px 0 #1d5a3d", duration: 0.12, ease: "power2.in" }, 2.0);          // press
  tl.to(ring, { "--p": 100, duration: 2, ease: "power1.in" }, 2.0);                                         // charge
  tl.to(cap, { y: -10, boxShadow: "inset 0 -14px 0 #1d5a3d", duration: 0.25, ease: "back.out(3)" }, 4.0);   // release
  tl.to(ring, { scale: 1.35, opacity: 0, duration: 0.4, ease: "expo.out" }, 4.0);
  tl.to(btnWrap, { y: by - BR + H, duration: 0.9, ease: "power2.in" }, 4.25);

  // "HALTEN …" chip at the button while it is held
  const chip = ctx.el("div", "chip", ctx.sec, { fontSize: (portrait ? 40 : 38) + "px", zIndex: 16 });
  chip.textContent = "HALTEN …";
  gsap.set(chip, portrait ? { x: bx + BR + 50, y: by, yPercent: -50 } : { x: bx, y: by + BR + 46, xPercent: -50 });
  tl.from(chip, { scale: 0.4, opacity: 0, duration: 0.3, ease: "back.out(2)" }, 2.05);
  tl.to(chip, { opacity: 0, scale: 0.8, duration: 0.2, ease: "power2.in" }, 3.85);

  // ---- headlines
  const tY = portrait ? H * 0.2 : H * 0.2;
  const a = ctx.headline("EIN *KNOPF.*", { size: portrait ? 132 : 150, chars: true, y: tY });
  tl.from(a.chars, { y: 80, opacity: 0, scale: 0.55, duration: 0.4, ease: "back.out(1.7)", stagger: 0.03 }, 0);
  tl.to(a.el, { y: tY - 30, opacity: 0, duration: 0.28, ease: "power2.in" }, 3.7);

  const b = ctx.headline("*LOSLASSEN!*", { size: portrait ? 132 : 170, chars: true, y: tY });
  gsap.set(b.el, { opacity: 0 });
  tl.set(b.el, { opacity: 1 }, 4.0);
  tl.from(b.chars, { y: -60, opacity: 0, scale: 1.8, duration: 0.32, ease: "expo.out", stagger: 0.025 }, 4.0);
  tl.to(b.el, { scale: 1.6, opacity: 0, duration: 0.35, ease: "power2.in" }, 5.4);

  // build-up glow toward the drop
  const glow = ctx.layer(35);                        // above the vignette so the bloom reaches the corners
  // a golden sun bloom that swells until it fills the frame, so the drop's white flash continues it
  glow.style.background = "radial-gradient(closest-side, rgba(255,246,220,1) 0%, rgba(255,214,110,.95) 38%, rgba(247,197,72,0) 100%)";
  glow.style.mixBlendMode = "screen";                 // luminous instead of a grey veil over the night sky
  gsap.set(glow, { transformOrigin: "50% 45%" });
  tl.fromTo(glow, { opacity: 0, scale: 0.45 }, { opacity: 1, scale: 3.4, duration: 0.6, ease: "power2.in", immediateRender: true }, 5.4);

  ctx.layer(30).className = "layer vignette";
});
