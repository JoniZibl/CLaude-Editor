# Colors – POGO PLANET

Werte 1:1 aus der Website (`src/styles/site.css`). Die Grundfarbe `--ink` ist die Farbe des Pogo-Spielers selbst.

## Basis
| Token | Hex | Verwendung |
|---|---|---|
| `--ink` | `#102131` | Primärtext auf hell, dunkle Flächen, Logo-Schrift (Logo selbst ≈ #122433) |
| `--ink-2` | `#1c2a33` | Flächen auf Ink (Ink-Buttons) |
| `--ink-3` | `#26384a` | Highlight auf Ink, Board-Verlauf oben |
| `--edge` | `#0b151d` | **Kanten & harte Schatten** aller Bausteine, Text-Schatten der Headlines |
| `--cream` | `#f3ead6` | Primärtext auf dunkel, helle Flächen |
| `--cream-2` | `#e6dac0` | Inset-Schatten creme Buttons |
| `--paper` | `#fbf6ea` | hellste Fläche (Papier-Boards) |
| `--sun` | `#f7c548` | **Akzent:** Schlüsselwort in Headlines, Zahlen, Sonne, Fokus |
| `--gold` | `#f2b631` | Münzen, Krone, Gewinne |

## Aktion (Buttons, Kacheln)
| Token | Hex | Verwendung |
|---|---|---|
| `--green` / `-light` / `-dark` | `#2e8059` / `#3fa06f` / `#1d5a3d` | Haupt-Button ("Spielen", Start), Status-Punkt "live" |
| `--red` / `-light` / `-dark` | `#b8323a` / `#d24a4f` / `#7f1f26` | Modus-Kacheln (Rennen/Fight/Online/Editor), Menü-Button |
| Logo-Blätter | ≈ `#23704d` | nur im Logo |

## Natur (Hintergründe, Website-Hero)
`--sage-1` #a3b08f · `--sage-2` #7f9579 · `--sage-3` #5f7a6b · `--leaf` #3e6b52 · `--leaf-dark` #2b4c3c

## Welten
| Welt | Name | Token | Hex | Himmel oben (Spiel-BG) |
|---|---|---|---|---|
| 1 | Sonniger Wald | `--w1` | `#5f8f62` | `#79996d` |
| 2 | Mondwald | `--w2` | `#2f7d86` | `#338ba7` |
| 3 | Zwielicht-Ruinen | `--w3` | `#8f4b8f` | `#7f537b` |
| 4 | Inferno | `--w4` | `#c4472d` | `#7e3f3a` |

Welt-Chips mit gelbem Text auf `--w4` brauchen ein dunkleres Rot (`#962f1f`) für Kontrast.

## Seltenheiten (Hüte, Belohnungen)
| Token | Hex | Label DE |
|---|---|---|
| `--r-common` | `#a9b4ba` | GEWÖHNLICH |
| `--r-rare` | `#4aa3df` | SELTEN |
| `--r-epic` | `#b05ce0` | EPISCH |
| `--r-legendary` | `#f5a524` | LEGENDÄR |

## Regeln
- Ein Akzent pro Headline: das Schlüsselwort/die Zahl in `--sun`, der Rest `--cream` (auf dunkel) bzw. `--ink` (auf hell).
- Text auf `--sun`, `--cream`, `--paper` immer `--ink`. Text auf Rot/Grün/Ink immer Weiß oder `--cream`.
- Kanten und harte Schatten sind immer `--edge`, nie Schwarz, nie farbig.
- Rot als Text auf hellem Himmel (z. B. Slogan im Endcard) auf `#8a1f29` abdunkeln – `--red` erreicht dort kein 3:1.
- Hintergründe dürfen die echten Welt-Bilder sein; Flächen sonst flach. Erlaubte Verläufe: weiches Licht, Glow,
  Himmels-Gradient (Nacht: `#1c2f3f → #102131 → #070e14`).
