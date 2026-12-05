/* ==========================================================================
   POGO PLANET trailer – core.
   One script set drives both formats (16:9 index.html and 9:16 reel). Every
   scene file registers PPT.scene(id, build). build(ctx) gets a scene-local
   GSAP timeline (time 0 = scene start) and layout helpers that know the format.
   Canvas layers (the pogo rig) redraw from a seek-safe clock tween, so any
   frame can be rendered in any order.
   ========================================================================== */
(function () {
  "use strict";
  const T = window.PPT_TIMING;
  const META = window.PPT_META || {};
  const reg = {};

  function scene(id, build) { reg[id] = build; }

  // deterministic PRNG (no Math.random in compositions)
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  // pure easing helpers for canvas math (GSAP's parseEase works too: gsap.parseEase("power3.out"))
  const ease = (name) => gsap.parseEase(name);

  function boot() {
    const root = document.getElementById("root");
    const W = +root.dataset.width, H = +root.dataset.height;
    const portrait = H > W;
    const DPR = Math.max(1, Math.round((window.devicePixelRatio || 1) * 100) / 100);
    const tl = gsap.timeline({ paused: true });
    const fx = document.getElementById("fx");
    const drawers = [];
    // flashes on the global #fx layer are drawn from the clock (pure function of time), so a flash
    // on a scene's very first frame shows, and seeking backwards never leaves the layer lit
    const flashes = [];
    drawers.push(function (t) {
      let op = 0, col = "#fff";
      for (const f of flashes) {
        const u = (t - f.t0) / f.dur;
        if (u < 0 || u >= 1) continue;
        const v = f.peak * (1 - f.ease(u));
        if (v > op) { op = v; col = f.color; }
      }
      fx.style.opacity = op;
      fx.style.backgroundColor = col;
    });

    // safe areas: 1080p 96 px; Reel: top 220, bottom 380 for platform UI
    const safe = portrait ? { top: 220, bottom: 380, left: 80, right: 80 } : { top: 96, bottom: 96, left: 96, right: 96 };

    for (const s of T.scenes) {
      const sec = document.getElementById(s.id);
      if (!sec) continue;
      const stl = gsap.timeline();
      const ctx = makeCtx({ s, sec, stl, W, H, portrait, DPR, safe, fx, drawers, flashes });
      if (reg[s.id]) {
        try { reg[s.id](ctx); }
        catch (e) { console.error("[PPT] scene " + s.id + " failed:", e); sec.innerHTML = ""; placeholder(ctx, String(e && e.message || e)); }
      } else placeholder(ctx);
      // pad the scene timeline to its full length so scene time == root time - start
      stl.set({}, {}, s.dur);
      tl.add(stl, s.start);
    }

    // seek-safe clock: a function-property tween is applied on every seek
    // (callbacks are suppressed on seek, setters are not). Mechanical clock -> "none".
    let now = -1;
    const clock = {
      t(v) {
        if (v === undefined) return now;
        now = v;
        for (const d of drawers) d(v);
        return now;
      },
    };
    tl.fromTo(clock, { t: 0 }, { t: T.total, duration: T.total, ease: "none" }, 0);

    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;
    window.PPT.tl = tl;
    tl.seek(0);
  }

  function placeholder(ctx, err) {
    const d = ctx.el("div", "hl", ctx.sec, { fontSize: "64px" });
    d.textContent = ctx.id + " – " + ctx.name + (err ? " – ERROR: " + err : "");
    d.style.whiteSpace = "normal"; d.style.width = ctx.W * 0.8 + "px";
    gsap.set(d, { x: ctx.W / 2, y: ctx.H / 2, xPercent: -50, yPercent: -50 });
    ctx.sec.style.background = "#26384a";
  }

  function makeCtx(o) {
    const { s, sec, stl, W, H, portrait, DPR, safe, fx, drawers, flashes } = o;
    const ctx = {
      id: s.id, name: s.name, start: s.start, dur: s.dur,
      W, H, portrait, DPR, safe, sec, tl: stl,
      cx: W / 2, cy: H / 2,
      BAR: T.bar, BEAT: T.beat,
      /** local seconds of beat n (0.5 s per beat, bar = 4 beats) */
      beat: (n) => n * T.beat,
      bar: (n) => n * T.bar,
      rng, clamp, lerp, ease, image,
      meta: META,
      /** pick by format: ctx.pick(landscapeValue, portraitValue) */
      pick: (l, p) => (portrait ? p : l),
    };

    ctx.el = function (tag, cls, parent, style) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (style) Object.assign(e.style, style);
      (parent || sec).appendChild(e);
      return e;
    };
    ctx.layer = function (z, parent, cls) {
      return ctx.el("div", "layer" + (cls ? " " + cls : ""), parent, { zIndex: z == null ? "" : String(z) });
    };
    /** absolute-positioned image; size in px (w and/or h). Position with GSAP (x, y). */
    ctx.img = function (src, opts) {
      opts = opts || {};
      const e = ctx.el("img", "abs" + (opts.cls ? " " + opts.cls : ""), opts.parent, {});
      e.src = "assets/img/" + src;
      e.alt = "";
      if (opts.w != null) e.style.width = opts.w + "px";
      if (opts.h != null) e.style.height = opts.h + "px";
      if (opts.z != null) e.style.zIndex = String(opts.z);
      return e;
    };

    /**
     * Headline in Bungee. text: "EIN PLANET." ; words wrapped in .w spans, chars in .c spans (opts.chars).
     * Use "|" for a line break and *word* for a sun-yellow word. Centered on (x, y) via xPercent/yPercent.
     */
    ctx.headline = function (text, opts) {
      opts = opts || {};
      const e = ctx.el("div", "hl" + (opts.cls ? " " + opts.cls : ""), opts.parent, {
        fontSize: (opts.size || 120) + "px",
        zIndex: opts.z == null ? "20" : String(opts.z),
      });
      if (opts.color) e.style.color = opts.color;
      if (opts.align) e.style.textAlign = opts.align;
      const words = [], chars = [];
      let inSun = false;                     // *accent* may span several words: "*ENDLOSE FLIPS.*"
      text.split("|").forEach((ln, li) => {
        const line = document.createElement("span");
        line.className = "line";
        ln.trim().split(/\s+/).forEach((w, wi, arr) => {
          const span = document.createElement("span");
          span.className = "w";
          let word = w;
          const opens = /^\*/.test(w), closes = /.\*[.!?,]*$/.test(w) || w === "*";
          if (opens || inSun) { span.classList.add("sun"); word = w.replace(/\*/g, ""); }
          if (opens && !closes) inSun = true;
          if (closes) inSun = false;
          if (opts.chars) {
            for (const ch of word) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; span.appendChild(c); chars.push(c); }
          } else span.textContent = word;
          line.appendChild(span);
          words.push(span);
          if (wi < arr.length - 1) line.appendChild(document.createTextNode(" "));
        });
        e.appendChild(line);
      });
      gsap.set(e, { x: opts.x == null ? W / 2 : opts.x, y: opts.y == null ? H / 2 : opts.y, xPercent: opts.xPercent == null ? -50 : opts.xPercent, yPercent: opts.yPercent == null ? -50 : opts.yPercent });
      return { el: e, words, chars };
    };

    /** full-frame canvas layer at z; draw(fn(localT, g)) is called on every seek while the scene is on screen */
    ctx.canvas = function (z, parent) {
      const cv = ctx.el("canvas", "stage", parent, { zIndex: z == null ? "10" : String(z) });
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      const g = cv.getContext("2d");
      const api = { cv, g };
      api.draw = function (fn) {
        drawers.push(function (t) {
          if (t < s.start - 1e-4 || t > s.start + s.dur + 1e-4) return;
          g.setTransform(DPR, 0, 0, DPR, 0, 0);
          g.clearRect(0, 0, W, H);
          fn(t - s.start, g);
        });
        return api;
      };
      return api;
    };

    /** the real player rig (src/scripts/pogo.js). opts: {hat, stick, events:[{t,dv}], tuck:(t)=>0..1}
     *  Draw with: p.simTo(localT).draw(g, x, y, angleRad, scale)  – (x,y) = stick tip, scale px per rig unit
     *  Pogo.HEIGHT = 420 rig units (tip to hat top). */
    ctx.pogo = function (opts) { return new window.Pogo(opts || {}); };

    /** world background n (1..4) that works in both formats. Returns {layer, img}.
     *  Landscape: image covers the frame (+extra width for parallax). Portrait: image anchored to the
     *  bottom, sky above extended with the image's top colour. Animate img x for parallax. */
    ctx.worldBg = function (n, opts) {
      opts = opts || {};
      const layer = ctx.layer(opts.z == null ? 0 : opts.z, opts.parent);
      const top = (META.bgTop && META.bgTop[n]) || "#79996d";
      layer.style.background = top;
      const ar = 3688 / 1706;
      const h = portrait ? H * (opts.portraitHeight || 0.66) : H * (opts.scale || 1.08);
      const w = h * ar;
      const im = ctx.img("bg/w" + n + ".jpg", { parent: layer, w, h });
      if (portrait) im.style.webkitMaskImage = im.style.maskImage = "linear-gradient(to bottom, transparent 0%, #000 7%)";
      gsap.set(im, { x: (W - w) / 2, y: portrait ? H - h : (H - h) / 2 });
      return { layer, img: im, w, h, top };
    };

    /** white flash on the global fx layer at local time t */
    ctx.flash = function (t, o) {
      o = o || {};
      flashes.push({ t0: s.start + t, dur: o.dur || 0.45, peak: o.peak == null ? 0.9 : o.peak, color: o.color || "#fff", ease: gsap.parseEase("power2.out") });
    };

    /** camera shake (decaying, deterministic). target = a wrapper layer whose x/y is otherwise unused. */
    ctx.shake = function (target, t, amp, dur) {
      amp = amp || 18; dur = dur || 0.35;
      const n = 6, step = dur / n, r = rng(Math.round(t * 1000) + 7);
      for (let i = 0; i < n; i++) {
        const k = 1 - i / n;
        stl.to(target, { x: (r() * 2 - 1) * amp * k, y: (r() * 2 - 1) * amp * k, duration: step, ease: "sine.inOut" }, t + i * step);
      }
      stl.to(target, { x: 0, y: 0, duration: step, ease: "power2.out" }, t + dur);
    };

    return ctx;
  }

  /** preloaded image element for canvas drawing, e.g. PPT.image("skaboo/RedSkaboo.png") (hats/sticks/skaboo/ui are preloaded) */
  function image(src) {
    const full = "assets/img/" + src;
    return document.querySelector('#preload img[src="' + full + '"]') || Object.assign(new Image(), { src: full });
  }

  window.PPT = { scene, boot, rng, clamp, lerp, image };
})();
