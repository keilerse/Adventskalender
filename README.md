# Rechen-Adventskalender

Ein Adventskalender zum Rechnen: 24 Türchen, hinter jedem zehn Aufgaben im
Zahlenraum bis 100. Für Kinder der zweiten Klasse.

**Spielen:** https://keilerse.github.io/Adventskalender/

## Wie es gedacht ist

Jeden Tag im Dezember geht ein Türchen auf. Dahinter warten zehn Aufgaben; für
jede richtige Antwort wandert ein Geschenk in den Schlitten. Ist der Tag
geschafft, geht am Christbaum oben ein Licht an – am 24. brennen alle
vierundzwanzig und der Stern leuchtet. Dazu gibt es je Türchen einen Witz oder
eine Zeile Weihnachtswissen.

Verpasste Türchen bleiben offen und lassen sich nachholen. Ein zweiter Durchgang
kann ein Ergebnis nur verbessern, nie verschlechtern.

## Die Aufgaben

Dieselben wie im Hochhaus (siehe das Repo `ritter-gegen-drachen`): Zehner und
Einer bleiben sauber getrennt, **keine Aufgabe überschreitet den Zehner**. Darum
wird die Antwort auch hier aus **Zehnern und Einern** zusammengesetzt, statt eine
Zahl zwischen 0 und 99 zu suchen – das ist der Lernschritt, um den es geht.

Der Dezember zieht an:

| Tage | |
|---|---|
| 1.–6. | Plus, Nachbaraufgaben und gleiche Einerrechnung |
| 7.–12. | Plus, dazu ganze Zehner |
| 13.–18. | Minus kommt dazu |
| 19.–24. | alles gemischt |

## Technisches

Kein Framework, kein Build-Schritt: `index.html`, `advent.css`, `advent.js`. Die
Klänge (Schlittenglöckchen, „Kling, Glöckchen“) erzeugt die Web Audio API direkt
im Browser, es werden keine Dateien geladen.

Die Kinder kommen aus dem Rechen-Ritter: Beide Seiten liegen auf derselben
Adresse `keilerse.github.io` und teilen sich damit den Speicher des Browsers.
Gelesen werden nur Name und Bild; angelegt werden Konten weiterhin dort.

### Der Spielstand ist auf Zusammenführen gebaut

```json
{ "2026": { "1": {"fertig": true, "richtig": 9, "sterne": 3} } }
```

Er **wächst nur**. Zwei Geräte lassen sich deshalb widerspruchsfrei vereinigen:
Türchen aus beiden übernehmen, bei doppelten das bessere Ergebnis behalten
(`staendeVereinen`). Das Ergebnis hängt nicht von der Reihenfolge ab, und
mehrfaches Zusammenführen ändert nichts mehr.

Punkte werden bewusst **nicht** gespeichert, sondern aus den Türchen gerechnet –
eine Summe liesse sich beim Zusammenführen nicht sauber mischen.

Darauf setzt die geplante Synchronisierung zwischen zwei Handys auf.

## Ändern

`SPRUECHE` (die 24 Sprüche), `GABEN` (das Symbol je Türchen), `tagStufe()` (wie
der Dezember anzieht) und `AUFGABEN` (zehn je Tag) stehen oben in `advent.js`.
Das Jahr steht als `JAHR` – für den nächsten Advent hochzählen, die alten Stände
bleiben daneben erhalten.
