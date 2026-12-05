# Scene-builder brief – POGO PLANET trailer (shared contract)

You build ONE scene of an epic ~33.5 s game trailer for the mobile game **POGO PLANET** (one-button pogo
platformer: hold to tilt, let go to fly; 4 worlds, 53 levels, 4 bosses, race/fight/online/editor modes,
190 hats, Skaboo monsters). The trailer is rendered with **HyperFrames** (HTML + GSAP → video) in two
formats from the SAME scene code: **16:9 1920×1080** and **Reel 9:16 1080×1920** (also 4K via device
scale factor 2, so all sizes are CSS px of the 1080p layout).

Project: `/home/user/CLaude-Editor/projects/pogoplanet-trailer/`

## Read first (in this order)
1. `compositions/lib/core.js` – the ctx API your scene gets (headline, img, layer, canvas, pogo, worldBg, flash, shake, rng, ease, pick, safe…).
2. `compositions/scenes/s1-planet.js` and `compositions/scenes/s2-knopf.js` – finished reference scenes (style, timing, how the pogo rig is drawn and rotated about its body centre, SFX header lines).
3. `compositions/lib/style.css` – design tokens (website colours) and `.hl` headline / `.chip` / `.board` styles.
4. `compositions/scenes/timing.json` – global scene timing. `compositions/assets/meta.json` – bg top colours, hat rarities.

## Your deliverable
- Write ONLY `compositions/scenes/<id>-<name>.js` (exact file name given in your task). It must call
  `PPT.scene("<id>", function (ctx) { … })`. Do NOT edit any other file (lib/, tools/, timing.json, other scenes,
  assets/). If you need a helper that core lacks, write it inside your scene file.
- All times inside your scene are LOCAL seconds (0 = your scene start). `ctx.tl` is your scene timeline.
- Fill the frame for the whole scene duration (no empty/black frames). Hard cut at the scene start and end is
  the default (the previous/next scenes are built by others); a short exit move in the last 0.3–0.4 s is good.

## Music & beat grid (very important – it's a trailer)
- 120 BPM: **beat = 0.5 s, bar = 2.0 s**. Global bar lines at 0,2,4,…; the music DROP (full beat) is at global 10.0.
- Put big accents (slams, cuts, impacts) on beats, the biggest on bar lines. Small stuff on half-beats (0.25 s).

## Sound effects
Declare them as comment lines anywhere in your scene file (they are parsed by the generator):
`// @sfx <name> <localSeconds> <volume>` – e.g. `// @sfx impact 0.00 0.45`.
Available names: boing, perfect, boost, whoosh, impact, impact2, impact3, explode, pop, squash, reveal, coin, tick,
jackpot, equip, jump. Volumes 0.2–0.6 (music is the main bed, SFX are accents). Only where something visibly
happens; max ~1 per beat, don't stack many.

## Look & motion rules (non-negotiable)
- Real game graphics only (from `compositions/assets/img/…`), website look: Bungee font (`.hl` via `ctx.headline`),
  colours from style.css (`--ink #102131`, `--edge #0b151d`, `--cream #f3ead6`, `--sun #f7c548`, `--red #b8323a`,
  `--green #2e8059`, world tints `--w1..--w4`, rarity colours). Chunky "game menu" feel (thick #0b151d edges,
  inset bottom shadows like the website buttons/boards).
- German on-screen text, SHORT (keywords, not sentences). Headlines Bungee, `*word*` = sun-yellow accent.
- Easing: NEVER `linear`/`none` (only exception: a truly mechanical thing). **At least 3 different eases per scene.**
  Reveals `power3.out`, exits `power2.in`/`power3.in`, loops/floats `sine.inOut`, pops/slams `back.out(1.6)`/`expo.out`.
- Reveals 0.3–0.8 s, micro accents 0.15–0.3 s, list stagger 0.06–0.12 s. Hold a big reveal ~0.5 s so it can be read.
- Deterministic only: no `Math.random`, no `Date`, no network. Use `ctx.rng(seed)`.
- No infinite repeats (`repeat: -1` breaks seeking) – use finite `repeat`.
- Don't animate the same property of the same element from two overlapping tweens.
- Canvas drawing must only depend on the local time passed to your draw function.
- Safe areas: 16:9 → 96 px margin for text. Reel → text must stay between y=220 and y=1540 (top 220 px and bottom
  380 px are covered by platform UI) and 80 px side margins. Backgrounds may bleed everywhere.
- Bungee is wide: rendered width ≈ 0.66 × fontSize × characters. Check that text fits (Reel usable width ≈ 920 px).
- Layout for both formats from the same code: use `ctx.portrait`, `ctx.pick(landscapeValue, portraitValue)`, W/H fractions.

## The pogo (hero character, real game rig)
`const p = ctx.pogo({ hat: 12, stick: "c20", events: [{ t: 0.5, dv: 7 }, …] });` (hat index 0–189 = file
`hats/NNN.png`; stick name = file in `sticks/`; events = landings that squash the body, dv 5–8 small hop, 12–16 big).
Draw it on a canvas layer: `ctx.canvas(z).draw((t, g) => { p.simTo(t); p.crouch = …; p.tuck = …; p.draw(g, tipX, tipY, angleRad, scale); })`.
(tipX, tipY) is the stick tip on the ground, angle clockwise, scale = px per rig unit (rig is ~420 units tall:
scale 1.0 ≈ 420 px). He faces right; tilt forward = positive angle. To rotate around the body centre use the
`tipFor` helper idea from s2. Hop arc: `y = ground - 4u(1-u) * height`, one hop per beat looks good.
The hero (main pogo) wears **hat 12 (crown) + stick "c20"**. Extra pogos may use other hats/sticks.

## Assets (all under `compositions/assets/img/`, check sizes with python PIL if needed)
- `bg/w1.jpg … w4.jpg` (3688×1706) world backgrounds: 1 Sonniger Wald (green), 2 Mondwald (blue, moon), 3 Zwielicht-Ruinen (purple, castles), 4 Inferno (red, volcanoes). Use `ctx.worldBg(n)` – it handles both formats.
- `bg/menu.jpg` soft green sky with sun.
- `planet/p1..p4.png` (1371² plain planets), `planet/d1..d4.png` (decorated planets, ~1250 px).
- `levels/*.jpg` (1428×495 real level previews: LevelEasy_*, LevelNormal_*, LevelHard_*, LevelInsane_*, Endless_*).
- `skaboo/*.png` (768² monsters: RedSkaboo, BluSkaboo, TurSkaboo, GlueSkaboo, ExplodeSkaboo, ZinkSkaboo, ScaleSkaboo, CoinSkaboo, CrystalSkaboo, PurSkabooBig, SmallOraSkaboo, RedSkabooSleep… + GoldVogel, MenuGoldBird, MenuCrystalBird).
- `hats/000.png … 189.png` (480²), `sticks/*.png` (basic, c1…c38, flower; tall sprites).
- `ui/*.png`: logo, ic_trophy, ic_fight, ic_editor (red game tiles), globe, go, coin, crystal, cloud, shop, challenges, hatmachine, changelook, eggs, rank_gold/silver/bronze, console_ps/switch/xbox, menu_ground.
- For canvas drawing use `PPT.image("skaboo/RedSkaboo.png")` (hats/sticks/skaboo/ui are preloaded). DOM images: `ctx.img(src, {w, h, parent, z})`, position with `gsap.set(el, {x, y})` (top-left), rotate/scale via GSAP.

## How to test (do this, iterate until it looks great)
```bash
cd /home/user/CLaude-Editor/projects/pogoplanet-trailer
node tools/gen.mjs --sandbox <SANDBOX> --only <id>         # never run gen.mjs without --sandbox
(cd <SANDBOX>/land && npx hyperframes snapshot --at <global times> --no-end -o <SANDBOX>/out-land)
(cd <SANDBOX>/reel && npx hyperframes snapshot --at <global times> --no-end -o <SANDBOX>/out-reel)
(cd <SANDBOX>/land && npx hyperframes check)   # and in reel; fix errors/warnings (info-level overflow of bleed layers is OK)
```
Snapshot `--at` takes GLOBAL seconds (scene start + local). Re-run gen after every edit is not needed (scene file is
symlinked) – only if you add/change `@sfx` lines. LOOK at the contact sheets / PNGs with the Read tool: check
readability, safe areas, overlaps, empty frames, that the real game art is shown, and that it feels EPIC and on beat.
Sample densely around every accent. Check both formats every iteration.

## Report back (short)
What the scene shows beat by beat (local times), SFX cues used, anything you could not solve, and the final
contact-sheet paths. Do not commit, do not render full videos.
