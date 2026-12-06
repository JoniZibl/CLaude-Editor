---
name: pogoplanet-design
description: Brand von POGO PLANET (Mobile-Game, One-Button-Pogo-Platformer) für Videos, Trailer, Reels und Motion Graphics. Tiefes Ink, Creme, Sonnen-Gelb, grüne/rote "Hauptmenü"-Buttons mit dicken Kanten, Schrift Bungee, vier Welt-Farben, Seltenheits-Farben. Echte Spielgrafik statt Symbole, verspielt-episch, kurze deutsche Stichworte.
---

# pogoplanet-design

Alles, was nach POGO PLANET aussehen soll: Trailer, Reels/Shorts, Store-Videos, Overlays, Untertitel, Thumbnails.
Quelle der Werte: die offizielle Website (`pogoplanet-Website/src/styles/site.css`) und das Spiel selbst.
Referenz-Umsetzung: `projects/pogoplanet-trailer/` (33,5-s-Trailer, 16:9 + Reel, 1080p + 4K).

## Dateien (alle lesen)
| Datei | Inhalt |
|---|---|
| `colors.md` | Farb-Tokens (Ink, Creme, Sonne, Rot/Grün, Welt-Farben, Seltenheiten) + Kontrast-Regeln |
| `typography.md` | Bungee (Display) + runde System-Schrift (Body), Größen für 1080p/Reel, Headline-Stil |
| `components.md` | Chunky "Hauptmenü"-Bausteine: Button, Store-Badge, Chip, Board, Modus-Kachel |
| `motion.md` | Motion-Overrides: Beat-Sync, Slams, Flash, Shake, der Pogo-Spieler |
| `tone.md` | Ton & On-Screen-Text (Deutsch + Englisch), Slogans |
| `assets.md` | Wo die echte Spielgrafik liegt, Welten, Skaboos, Hüte, Sticks, Hero-Look |
| `colors_and_type.css` | Drop-in-CSS: `@font-face` + alle Tokens + `.hl`-Headline |
| `logo/` | `logo.png` (Farbe), `logo-cream.png` (auf dunkel), `logo-ink.png` (einfarbig), `app-icon.png` |
| `fonts/` | `Bungee-Regular.ttf` (SIL Open Font License) – lokal einbinden, kein CDN |

## Kurzfassung
- **Farben:** `--ink` #102131 · `--edge` #0b151d · `--cream` #f3ead6 · `--sun` #f7c548 · `--red` #b8323a · `--green` #2e8059.
  Welten: #5f8f62 · #2f7d86 · #8f4b8f · #c4472d. Akzentwort in Headlines immer `--sun`.
- **Schrift:** Bungee für alles Display (Versalien), Kanten-Schatten `0 .075em 0 #0b151d`. Body: runde System-UI.
- **Look:** "Hauptmenü des Spiels" – dicke dunkle Kanten (3–5 px #0b151d), harter Unterschatten, Inset-Schatten unten,
  große Rundungen (16–28 px). Flach, keine Verläufe außer weichem Licht/Glow.
- **Logo:** `logo/logo.png` auf hellem/mittlerem Grund, `logo/logo-cream.png` auf dunklem Grund. Nie verzerren, nie umfärben
  (außer die zwei Mono-Varianten), Schutzraum = Höhe von "PLANET".
- **Motion:** auf den Beat schneiden (Akzente auf Beats, große Slams auf Takt-Einsen), `back.out` für Slams,
  `power3.out` für Reveals, `power2.in` für Exits, `sine.inOut` für Schweben. Nie `linear`.
- **Ton:** kurz, verspielt, selbstbewusst. Stichworte statt Sätze: "EIN KNOPF. ENDLOSE FLIPS."
- **Bilder:** Immer die echte Spielgrafik (Planeten, Welten, Skaboos, Hüte, Level), nie generische Icons oder Stock.
