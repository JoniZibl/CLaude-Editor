/* Scene 1 – 0:00–0:04 – "EIN PLANET."
   Night sky, the forest planet of world 1 rises from below like a sunrise, slow rotation.
   Cold-open line first, then the headline slams in on the bar-2 kick (local 2.0 s).
   @sfx whoosh 1.70 0.30
   @sfx impact 2.00 0.40
*/
PPT.scene("s1", function (ctx) {
  const { W, H, tl, portrait } = ctx;
  const r = ctx.rng(11);

  // ---- sky
  const sky = ctx.layer(0);
  sky.style.background = "radial-gradient(130% 90% at 50% 100%, #1c2f3f 0%, #102131 45%, #070e14 100%)";

  // camera wrapper (push-in) holding stars, glow and planet
  const cam = ctx.layer(1);
  gsap.set(cam, { transformOrigin: "50% 62%" });

  // ---- stars (deterministic), twinkle with sine.inOut, finite repeats
  const stars = ctx.layer(0, cam);
  for (let i = 0; i < (portrait ? 150 : 170); i++) {
    const s = r() < 0.12 ? 3.6 + r() * 2 : 1.4 + r() * 1.8;
    const d = ctx.el("div", "abs", stars, {
      width: s + "px", height: s + "px", borderRadius: "50%",
      background: r() < 0.15 ? "#f7c548" : "#f3ead6",
    });
    const o = 0.25 + r() * 0.65;
    gsap.set(d, { x: r() * W, y: r() * H * 0.92, opacity: o });
    tl.to(d, { opacity: o * 0.25, duration: 0.5 + r() * 0.7, ease: "sine.inOut", yoyo: true, repeat: 3 }, r() * 0.8);
  }

  // ---- planet + sun glow rising together
  const PW = portrait ? 1560 : 1500;                 // deco planet d1 is 1273x1089
  const PH = PW * 1089 / 1273;
  const endTop = H * (portrait ? 0.56 : 0.55);
  const rise = ctx.layer(2, cam);
  const glow = ctx.el("div", "abs", rise, {
    width: PW * 1.5 + "px", height: PW * 1.5 + "px", borderRadius: "50%",
    background: "radial-gradient(closest-side, rgba(247,197,72,.55), rgba(247,197,72,.18) 55%, rgba(247,197,72,0) 100%)",
  });
  gsap.set(glow, { x: W / 2 - PW * 0.75, y: endTop - PW * 0.36 });
  const planet = ctx.img("planet/d1.png", { parent: rise, w: PW, h: PH });
  gsap.set(planet, { x: W / 2 - PW / 2, y: endTop - PH * 0.06, rotation: 16 });

  gsap.set(rise, { y: H - endTop + 80 });
  tl.to(rise, { y: 0, duration: 3.1, ease: "power3.out" }, 0);                 // reveal: power3.out
  tl.to(planet, { rotation: 0, duration: 4, ease: "sine.inOut" }, 0);          // slow turn: sine.inOut
  tl.fromTo(glow, { opacity: 0.3, scale: 0.85 }, { opacity: 1, scale: 1, duration: 2.4, ease: "sine.inOut" }, 0.2);

  // camera: slow push-in, then accelerate out of the scene
  tl.fromTo(cam, { scale: 1 }, { scale: 1.07, duration: 3.5, ease: "sine.inOut" }, 0);
  tl.to(cam, { scale: 1.32, y: -H * 0.12, duration: 0.5, ease: "power2.in" }, 3.5);

  // ---- cold-open line
  const preY = portrait ? H * 0.3 : H * 0.26;
  const pre = ctx.headline("IRGENDWO DA DRAUSSEN …", { size: portrait ? 40 : 38, y: preY });
  pre.el.style.letterSpacing = "0.18em";
  pre.el.style.textShadow = "none";
  pre.el.style.color = "rgba(243,234,214,.78)";
  tl.fromTo(pre.el, { opacity: 0, y: preY + 18 }, { opacity: 1, y: preY, duration: 0.7, ease: "power3.out" }, 0.25);
  tl.to(pre.el, { opacity: 0, y: preY - 14, duration: 0.3, ease: "power2.in" }, 1.6);

  // ---- headline on the kick (local 2.0)
  const hl = ctx.headline(portrait ? "EIN|*PLANET.*" : "EIN *PLANET.*", {
    size: portrait ? 150 : 156, chars: true, y: portrait ? H * 0.33 : H * 0.29,
  });
  tl.from(hl.chars, { y: 70, opacity: 0, scale: 0.6, duration: 0.42, ease: "back.out(1.7)", stagger: 0.035 }, 1.98);
  tl.fromTo(hl.el, { scale: 1.06 }, { scale: 1, duration: 1.4, ease: "expo.out" }, 2.0);
  tl.to(hl.el, { scale: 1.25, opacity: 0, duration: 0.32, ease: "power2.in" }, 3.66);

  ctx.layer(30).className = "layer vignette";
});
