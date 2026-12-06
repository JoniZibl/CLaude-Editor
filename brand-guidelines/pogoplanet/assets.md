# Assets – POGO PLANET

**Regel:** Immer die echte Spielgrafik zeigen, nie generische Icons, Stock-Bilder oder nachgezeichnete Figuren.

## Quellen
| Was | Wo |
|---|---|
| Website-Spielgrafik (webp, Web-Größen) | `pogoplanet-Website/src/assets/game/` – `worlds/`, `deko/`, `skaboo/`, `hats/`, `sticks/`, `ui/`, `levels/`, `shots/`, `meta.json` |
| Hochaufgelöste Originale (Unity) | Repo `PogoStick`, `Assets/PogoGame/` (z. B. `Assets/MainMenü/` Welthintergründe 3688×1706, Logo 2556×1180) |
| Fertig aufbereitet für Video (PNG/JPG, 4K-tauglich) | `projects/pogoplanet-trailer/compositions/assets/img/` – erzeugt von `tools/prep_assets.py` |
| Spieler-Rig (Code) | `pogoplanet-Website/src/scripts/pogo.js`, seek-sichere Version: `projects/pogoplanet-trailer/compositions/lib/pogo-rig.js` |
| Soundeffekte (normalisiert) | `projects/pogoplanet-trailer/compositions/assets/audio/` (boing, perfect, boost, whoosh, impact, impact2, impact3, explode, pop, squash, reveal, coin, tick, jackpot, equip, jump) |
| Logo, App-Icon, Schrift | `brand-guidelines/pogoplanet/logo/`, `fonts/` |

## Inhalte
- **Welten:** 1 Sonniger Wald (grün), 2 Mondwald (blau, Mond), 3 Zwielicht-Ruinen (lila, Burgen), 4 Inferno (rot, Vulkane).
  Je ein Welt-Hintergrund (`bg/w1–w4`) und ein dekorierter Planet (`planet/d1–d4`); Hauptmenü-Himmel `bg/menu`.
- **Skaboos (Gegner):** RedSkaboo, BluSkaboo, TurSkaboo, GlueSkaboo, ExplodeSkaboo, ZinkSkaboo, ScaleSkaboo, CoinSkaboo,
  CrystalSkaboo, PurSkabooBig, SmallOraSkaboo, RedSkabooSleep, dazu GoldVogel / MenuGoldBird / MenuCrystalBird.
- **Hüte:** 190 Stück (`hats/000–189`), Seltenheit in `meta.json` (`hatRarity`). Hero: Hut 12 = Krone.
- **Sticks:** basic, c1–c38, flower. Hero: `c20`.
- **Level-Vorschauen:** LevelEasy/Normal/Hard/Insane_*, Endless_* (1428×495).
- **UI:** logo, ic_trophy, ic_fight, ic_editor, globe, go, coin, crystal, cloud, shop, challenges, hatmachine,
  changelook, eggs, rank_gold/silver/bronze, console_ps/switch/xbox, menu_ground.

## Musik
Kein fester Brand-Song. Trailer v1 nutzte den Spiel-Track `PogoIDK.mp3` (120 BPM, Drop bei 29,8 s im Original).
Neue Musik nur mit klarer Lizenz (CC0 / Pixabay- / Mixkit-Lizenz / CC BY mit Credit) und am besten ~120 BPM.
Mix-Ziel: −14 LUFS integriert, True Peak ≤ −1 dBTP.
