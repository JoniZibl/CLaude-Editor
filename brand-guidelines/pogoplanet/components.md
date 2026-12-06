# Components – POGO PLANET ("Hauptmenü"-Look)

Alles wirkt wie aus dem Hauptmenü des Spiels: dicke dunkle Kante, harter Schatten nach unten, Inset-Schatten an der
Unterkante (gedrückter "Knopf"-Look), große Rundungen. Werte aus `pogoplanet-Website/src/styles/site.css`.

## Button (`.btn`)
```css
.btn {
  --b: var(--green); --b-dark: var(--green-dark);
  font-family: var(--font-display); font-size: 17px; letter-spacing: .03em; color: #fff;
  background: var(--b); border: 3px solid var(--edge); border-radius: 16px;
  box-shadow: inset 0 -6px 0 var(--b-dark), 0 5px 0 var(--edge);
}
.btn--red   { --b: var(--red);   --b-dark: var(--red-dark); }
.btn--ink   { --b: var(--ink-2); --b-dark: var(--edge); }
.btn--cream { --b: var(--cream); --b-dark: var(--cream-2); color: var(--ink); }
/* gedrückt */ .btn:active { transform: translateY(4px); box-shadow: inset 0 -3px 0 var(--b-dark), 0 1px 0 var(--edge); }
```
Im Video: der runde grüne Spiel-Knopf (Play-Dreieck) ist das Symbol für "Ein Knopf" – drücken = 4 px runter + kürzerer Schatten.

## Store-Badge
Ink-Verlauf `linear-gradient(#26384a, #102131)`, Kante 4 px `--edge`, Radius 18 px,
`box-shadow: inset 0 -6px 0 #0b151d, 0 6px 0 #0b151d`. Icon links (Apple/Google-Play-SVG), zweizeilig:
kleine Zeile 50 % Größe, 75 % Deckkraft ("LADEN IM" / "JETZT BEI"), große Zeile Bungee ("APP STORE" / "GOOGLE PLAY").

## Chip
Pille, `padding: 6px 14px`, Bungee 12 px (Video 24–34 px), `letter-spacing: .08em`, Ink-Fläche mit Creme-Text.
Status-Punkt: 8 px `--green-light` + `box-shadow: 0 0 0 4px rgba(63,160,111,.25)` – z. B. "● BALD AUF KONSOLEN".
Welt-Chip: Fläche in Welt-Farbe, "WELT 1" in `--sun`, Name in Creme.

## Board / Paper
`border: 4px solid var(--edge); border-radius: 28px; box-shadow: 0 6px 0 var(--edge);`
Board = Ink-Fläche, Paper = `--paper`-Fläche. Für Karten, Level-Previews, Ranglisten.

## Modus-Kachel (Rennen / Fight / Online / Editor)
Rote Kachel `--red`, Kante 5 px `--edge`, Inset unten `--red-dark`, weißes Icon, Label in Bungee darunter.
Spiel-Icons: `ui/ic_trophy`, `ui/ic_fight`, `ui/ic_editor`, `ui/globe`.

## Seltenheits-Pille
Pille in Seltenheits-Farbe, Bungee, Text `--ink`; inaktiv: Ink-Fläche mit Seltenheits-Farbe als Text.
Reihenfolge immer GEWÖHNLICH · SELTEN · EPISCH · LEGENDÄR.

## Sticker-Kontur (über unruhigen Hintergründen)
Figuren/Objekte bekommen eine 4 px Kontur: Pogo-Spieler in `--cream`, Skaboos/Objekte in `--edge`.
