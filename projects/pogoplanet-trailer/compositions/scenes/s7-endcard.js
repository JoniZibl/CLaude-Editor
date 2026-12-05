/* Scene 7 – 0:28–0:33.5 – end card
   The POGO PLANET logo slams down in front of the main-menu sky (flash + shake), the crowned pogo drops onto
   the "G" and keeps hopping on the beat. Tagline, store badges and the console teaser follow, then a soft fade.
   @sfx impact2 0.00 0.50
   @sfx reveal 0.05 0.45
   @sfx boing 0.50 0.35
   @sfx coin 1.50 0.25
   @sfx tick 2.00 0.25
*/
PPT.scene("s7", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const hop01 = (u) => 4 * u * (1 - u);

  // ---- main-menu sky + planet ground
  const cam = ctx.layer(0);
  const bgW = Math.max(W, H * 3910 / 2191) * 1.08, bgH = bgW * 2191 / 3910;
  const bg = ctx.img("bg/menu.jpg", { parent: cam, w: bgW, h: bgH });
  gsap.set(bg, { x: (W - bgW) / 2, y: (H - bgH) / 2 });
  tl.fromTo(bg, { scale: 1.08 }, { scale: 1, duration: 5.5, ease: "sine.inOut" }, 0);

  const sunGlow = ctx.el("div", "abs", cam, {
    width: W * 1.4 + "px", height: W * 1.4 + "px", borderRadius: "50%",
    background: "radial-gradient(closest-side, rgba(255,248,232,.55), rgba(255,248,232,0) 70%)",
  });
  gsap.set(sunGlow, { x: W / 2 - W * 0.7, y: H * (portrait ? 0.42 : 0.4) - W * 0.7 });

  const PW = portrait ? 2000 : 2300, PH = PW * 1089 / 1273;
  const planet = ctx.img("planet/d1.png", { parent: cam, w: PW, h: PH });
  const planetTop = H * (portrait ? 0.84 : 0.885);
  // rotated so the signpost sits bottom-left, away from the tagline / badges
  gsap.set(planet, { x: W / 2 - PW / 2, y: planetTop - PH * 0.135, rotation: -30, transformOrigin: "50% 58%" });
  tl.from(planet, { y: planetTop - PH * 0.135 + H * 0.3, duration: 0.7, ease: "power3.out" }, 0);
  tl.to(planet, { rotation: -40, duration: 5.5, ease: "sine.inOut" }, 0);

  // ---- logo (2556x1180; letter tops at 8.2 % of its height, the "G" spans ~58–68 % of its width)
  const LW = portrait ? 900 : 780, LH = LW * 1180 / 2556;
  const LX = W / 2 - LW / 2, LY = H * (portrait ? 0.405 : 0.45) - LH / 2;   // 16:9 lower so the hopping crown stays in frame
  const logoWrap = ctx.layer(5);
  const logo = ctx.img("ui/logo.png", { parent: logoWrap, w: LW, h: LH });
  gsap.set(logo, { x: LX, y: LY, transformOrigin: "50% 100%" });
  // lands exactly on the downbeat (the white flash covers the first frames): squash -> overshoot -> settle
  tl.fromTo(logo, { scaleY: 0.72, scaleX: 1.16, y: LY + 24 }, { scaleY: 1, scaleX: 1, y: LY, duration: 0.55, ease: "back.out(2.2)" }, 0);
  ctx.flash(0, { dur: 0.5, peak: 0.85 });
  ctx.shake(logoWrap, 0.0, 16, 0.32);

  // dust puffs where the logo lands
  for (let i = 0; i < 8; i++) {
    const s = 60 + (i % 3) * 26;
    const d = ctx.el("div", "abs", logoWrap, { width: s + "px", height: s + "px", borderRadius: "50%", background: "rgba(243,234,214,.75)" });
    const side = i % 2 ? 1 : -1;
    gsap.set(d, { x: W / 2 + side * (LW * 0.36 + (i >> 1) * 18) - s / 2, y: LY + LH - s * 0.6, scale: 0, opacity: 0.9 });
    tl.to(d, { x: "+=" + side * (120 + i * 22), y: "-=" + (30 + (i % 3) * 22), scale: 1.2, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.02);
  }

  // ---- the crowned pogo drops onto the "G" at 0.5 and hops on the beat
  const S = portrait ? 0.8 : 0.58;
  const tipX = LX + LW * 0.635, tipY = LY + LH * 0.085;
  const events = [{ t: 0.5, dv: 14 }];
  for (let k = 2; k <= 10; k++) events.push({ t: k * 0.5, dv: 6 });
  const pogo = ctx.pogo({ hat: 12, stick: "c20", events });
  const cv = ctx.canvas(6);
  const fall = ctx.ease("power2.in");
  cv.draw(function (t, g) {
    pogo.simTo(t);
    let y = tipY, ang = 0;
    if (t < 0.5) {                                   // falls in from above, slightly tilted
      const q = fall(ctx.clamp((t - 0.12) / 0.38, 0, 1));
      y = ctx.lerp(-H * 0.25, tipY, q);
      ang = 0.25 * (1 - q);
    } else {
      const u = ((t - 0.5) % 0.5) / 0.5;
      y = tipY - hop01(u) * (portrait ? 80 : 44);
      ang = Math.sin((t - 0.5) * Math.PI) * 0.06;
    }
    pogo.draw(g, tipX, y, ang, S);
  });

  // ---- tagline
  const tagY = portrait ? H * 0.585 : H * 0.69;
  const tag = ctx.headline(portrait ? "EIN KNOPF.|*ENDLOSE FLIPS.*" : "EIN KNOPF. *ENDLOSE FLIPS.*", {
    size: portrait ? 76 : 60, y: tagY, z: 20,
  });
  tag.el.style.color = "#102131";
  tag.el.style.textShadow = "0 0.07em 0 rgba(243,234,214,.55)";
  for (const w of tag.words) if (w.classList.contains("sun")) { w.style.color = "#9c2430"; }   // darker website red: >= 3:1 on the light menu sky
  tl.from(tag.words, { y: 40, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 }, 1.0);

  // ---- store badges (website .btn store-badge look)
  const gp = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3.6 1.8 13.8 12 3.6 22.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-1 .6-1.2Zm11.4 11.4 2.6 2.6-11.7 6.7 9.1-9.3Zm0-2.4L5.9 1.5l11.7 6.7-2.6 2.6Zm3.8-1.9 3 1.7c.9.5.9 1.8 0 2.3l-3 1.7-2.8-2.8 2.8-2.9Z"/></svg>';
  const ap = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1ZM13.9 5c.7-.9 1.2-2 1-3.2-1 .1-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5Z"/></svg>';
  const fs = portrait ? 34 : 28;
  const row = ctx.el("div", "abs", ctx.sec, { display: "flex", gap: (portrait ? 26 : 22) + "px", zIndex: 21 });
  function badge(icon, small, big) {
    const b = ctx.el("div", "", row, {
      display: "flex", alignItems: "center", gap: "0.45em", padding: "0.42em 0.95em 0.55em 0.75em",
      fontFamily: "var(--font)", fontSize: fs + "px", color: "#f3ead6", lineHeight: "1",
      background: "linear-gradient(#26384a, #102131)", border: "4px solid #0b151d", borderRadius: "18px",
      boxShadow: "inset 0 -6px 0 #0b151d, 0 6px 0 #0b151d",
    });
    b.innerHTML = '<span style="width:1.35em;height:1.35em;display:block">' + icon + '</span><span style="display:flex;flex-direction:column;gap:.18em"><small style="font-size:.5em;opacity:.75;letter-spacing:.06em">' + small + "</small>" + big + "</span>";
    b.querySelector("svg").style.width = b.querySelector("svg").style.height = "100%";
    return b;
  }
  const b1 = badge(ap, "LADEN IM", "APP STORE");
  const b2 = badge(gp, "JETZT BEI", "GOOGLE PLAY");
  gsap.set(row, { x: W / 2, y: portrait ? H * 0.695 : H * 0.8, xPercent: -50, yPercent: -50 });
  tl.from([b1, b2], { y: 50, scale: 0.6, opacity: 0, duration: 0.45, ease: "back.out(1.7)", stagger: 0.1 }, 1.5);

  // ---- console teaser chip
  const chip = ctx.el("div", "chip", ctx.sec, { fontSize: (portrait ? 30 : 24) + "px", zIndex: 21, display: "flex", alignItems: "center", gap: "0.6em" });
  chip.innerHTML = '<span style="width:.5em;height:.5em;border-radius:50%;background:#3fa06f;box-shadow:0 0 0 .25em rgba(63,160,111,.3)"></span>BALD AUF KONSOLEN';
  gsap.set(chip, { x: W / 2, y: portrait ? H * 0.775 : H * 0.893, xPercent: -50, yPercent: -50 });
  tl.from(chip, { y: "+=30", opacity: 0, duration: 0.45, ease: "power3.out" }, 2.0);

  // ---- slow push and fade out to ink at the very end
  tl.fromTo(cam, { scale: 1 }, { scale: 1.04, duration: 5.5, ease: "sine.inOut" }, 0);
  const out = ctx.layer(40);
  out.style.background = "#0b151d";
  tl.fromTo(out, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.in", immediateRender: true }, 5.0);
});
