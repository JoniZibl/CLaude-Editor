# Typography – POGO PLANET

## Schriften
- **Display: Bungee** (Regular 400, nur Versalien) – Headlines, Zahlen, Labels, Buttons, Chips, Untertitel-Keywords.
  Datei: `fonts/Bungee-Regular.ttf` (SIL Open Font License). Lokal per `@font-face` laden, kein Google-Fonts-CDN.
- **Body:** runde System-Schrift `ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif` – nur für längere
  Texte (Beschreibungen, Rechtliches). In Videos praktisch nie nötig.
- Keine Banned Fonts (`docs/motion-philosophy.md`). Bungee ist erlaubt und Pflicht für Display.

```css
@font-face { font-family: "Bungee"; src: url("fonts/Bungee-Regular.ttf") format("truetype"); font-display: block; }
:root {
  --font-display: "Bungee", "Arial Black", system-ui, sans-serif;
  --font-body: ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif;
}
```

## Headline-Stil (`.hl`)
- Bungee, Farbe `--cream` (auf dunkel) oder `--ink` (auf hell), Zeilenhöhe 1.0–1.05, `letter-spacing: .01em`.
- **Kanten-Schatten:** `text-shadow: 0 .075em 0 #0b151d` (auf hell: `0 .07em 0 rgba(243,234,214,.55)`).
- Akzentwort/Zahl in `--sun`, z. B. "EIN *PLANET.*", "*190* HÜTE.", "BIS ZU *4* SPIELER".
- Kein Umbruch innerhalb eines Worts; Zeilen bewusst setzen.
- Eyebrow/Kicker: Bungee 13–40 px, `letter-spacing: .14–.18em`, 75 % Deckkraft, ohne Schatten.

## Größen
| Element | 16:9 (1920×1080) | Reel (1080×1920) |
|---|---|---|
| Hero-Headline (2–3 Wörter) | 140–160 px | 100–150 px, ggf. 2 Zeilen |
| Zahl-Stamp ("4", "53") | 200–260 px | 200–240 px |
| Sub-Headline / Slogan | 60–80 px | 60–80 px |
| Chip / Label | 24–30 px | 28–34 px |
| Untertitel | 64 px | 72 px |

**Breite schätzen:** Bungee ist sehr breit – Textbreite ≈ 0,66 × Schriftgröße × Zeichen. Reel nutzbare Breite ≈ 920 px
(80 px Rand links/rechts), 16:9 ≈ 1728 px (96 px Rand).

## Safe Areas
- 16:9: 96 px Rand für Text.
- Reel/Shorts: Text zwischen y = 220 und y = 1540 (oben 220, unten 380 px Plattform-UI), 80 px seitlich.
  Für strenge TikTok/Shorts-Zonen Headlines eher ab y ≈ 290 setzen.
