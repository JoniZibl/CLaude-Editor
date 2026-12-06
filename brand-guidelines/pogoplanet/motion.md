# Motion – POGO PLANET (Overrides zu `docs/motion-philosophy.md`)

Das Spiel ist ein Rhythmus-Spiel mit einem Knopf: Halten = kippen, Loslassen = fliegen. Videos sollen genauso
federn – alles hüpft, landet und knallt auf dem Beat.

## Rhythmus
- Schnitt und Akzente auf das Beat-Raster der Musik (Trailer: 120 BPM → Beat 0,5 s, Takt 2,0 s).
  Große Slams/Szenenwechsel auf Takt-Einsen, kleine Akzente auf Beats, Mikro-Details auf Halb-Beats.
- Der Drop der Musik = der große Reveal (Trailer: Welten bei 0:10).
- Ein Element pro Beat einführen (Kacheln, Zahlen, Hut-Wechsel), nicht alles gleichzeitig.

## Easing
| Bewegung | Ease | Dauer |
|---|---|---|
| Slam / Stamp / Pop (Headline, Zahl, Logo, Kachel) | `back.out(1.6–2.2)` oder `expo.out` | 0,3–0,55 s |
| Reveal (Hintergrund, Planet steigt auf) | `power3.out` | 0,5–3 s |
| Exit / Absturz / Wegfliegen | `power2.in` / `power3.in` | 0,3–0,4 s |
| Schweben, Drehen, Kamera-Drift, Sterne | `sine.inOut` | ≥ 1 s |
Nie `linear`. Mindestens 3 verschiedene Easings pro Szene. Headline-Zeichen mit Stagger 0,035 s, Listen 0,06–0,12 s.

## Signatur-Moves
- **Squash & Stretch beim Landen:** Logo/Kachel/Headline landet gestaucht (scaleY 0,72, scaleX 1,16) und federt mit `back.out` zurück.
- **Flash:** Weiß-/Creme-Blitz auf dem Treffer (Peak 0,55–0,9, Abklingen 0,3–0,5 s, `power2.out`), muss schon im
  ersten Frame der Szene sichtbar sein.
- **Shake:** kurz und abklingend (16–20 px, 0,3 s) auf einem Wrapper, nur bei großen Treffern.
- **Aufbau vor dem Drop:** goldenes Sonnen-Leuchten (screen-Blend), das bis zum Rand anschwillt und in den Flash übergeht.
- **Staub-Puffs** (Creme-Kreise) beim Aufsetzen, **Speed-Lines** beim Abheben.

## Der Pogo-Spieler
- Immer das echte Rig aus dem Spiel/der Website (`pogo.js`, im Trailer `lib/pogo-rig.js`), nie eine Zeichnung.
- Hüpft im Takt: ein Sprung pro Beat, Bogen `y = Boden − 4u(1−u)·Höhe`; Landung = Squash (dv 5–8 klein, 12–16 groß).
- Halten = nach vorn kippen + in die Knie; Loslassen = Abflug mit Flip/Salto (`tuck`).
- Hero-Look in Trailern: **Krone (Hut 12) + Stick "c20"**. Mehrere Spieler: unterschiedliche Hüte/Sticks.

## Determinismus (Hyperframes)
Kein `Math.random`, kein `Date`, keine Endlos-Repeats; Canvas-Zeichnungen nur aus der Zeit ableiten.
Gesamtbild und Render-Pipeline: `projects/pogoplanet-trailer/` (`tools/gen.mjs`, `lib/core.js`).
