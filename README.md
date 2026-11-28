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

## Vorher ausprobieren

Vor dem 1. Dezember ist alles zu – zum Anschauen taugt der Kalender dann nicht.
Mit `?tag=N` in der Adresse tut er so, als wäre der N. Dezember:

| | |
|---|---|
| [?tag=1](https://keilerse.github.io/Adventskalender/?tag=1) | der erste Tag, Baum noch dunkel |
| [?tag=10](https://keilerse.github.io/Adventskalender/?tag=10) | mittendrin, mit nachholbaren Türchen |
| [?tag=24](https://keilerse.github.io/Adventskalender/?tag=24) | Heiliger Abend, alles offen |

Oben läuft dann ein Streifen mit, in dem sich der Tag umstellen lässt. **Der
Probelauf rührt den echten Kalender nicht an:** Er schreibt in einen eigenen
Spielstand (`advent.probe.<kind>`) und gleicht nichts mit dem anderen Handy ab –
sonst stünden am 1. Dezember schon offene Türchen da. „Zurücksetzen" leert nur
den Probelauf.

## Auf zwei Handys spielen

Ohne Anmeldung und ohne Code-Eingabe. Das erste Handy würfelt sich beim Start
selbst einen 32-stelligen Familiencode aus – davon merkt niemand etwas. Für das
zweite Handy gibt es den Knopf **„Zweites Handy verbinden"**: Er erzeugt einen
Link, den man einmal verschickt (WhatsApp, AirDrop, egal). Auf dem anderen Gerät
einmal antippen – fertig. Im Link stecken der Code **und** die Kinder samt ihren
Kennungen; ohne gleiche Kennungen liesse sich der Fortschritt nicht paaren.

Abgeglichen wird beim Start, beim Zurückkommen auf die Seite und nach jedem
fertigen Türchen: holen, mit dem Eigenen vereinen, zurückschreiben. Weil der
Spielstand nur wächst, ist das in jeder Reihenfolge und beliebig oft gefahrlos –
es braucht keine Sperren und es kann nichts verloren gehen. Ohne Netz läuft alles
weiter und wird beim nächsten Mal nachgeholt.

Verbindet man ein Handy, auf dem schon gerechnet wurde, wandert dessen Stand mit
in die gemeinsame Ablage.

### Die Datenbank

Firebase Realtime Database, angesprochen über zwei gewöhnliche `fetch`-Aufrufe –
kein SDK. Auf der Leitung heissen die Tage `t1`…`t24` und die Jahre `j2026`:
Firebase macht aus rein numerischen Schlüsseln sonst von selbst Listen.

Die Regeln lassen nur den eigenen Zweig zu und prüfen die Form:

```json
{
  "rules": {
    "familien": {
      "$code": {
        ".read":  "$code.length >= 24",
        ".write": "$code.length >= 24",
        "$kind": { "$jahr": { "$tag": {
          "fertig":  { ".validate": "newData.isBoolean()" },
          "richtig": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 10" },
          "sterne":  { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 3" },
          "$rest":   { ".validate": false }
        } } }
      }
    }
  }
}
```

Auflisten kann niemand etwas, und die Struktur ist so eng, dass die Datenbank
nicht als fremder Speicher taugt. Das ist Schutz durch einen unerratbaren Code,
keine Anmeldung – für einen Vornamen und „neun von zehn richtig" angemessen.

## Technisches

Kein Framework, kein Build-Schritt: `index.html`, `advent.css`, `advent.js`. Die
Klänge (Schlittenglöckchen, „Kling, Glöckchen“) erzeugt die Web Audio API direkt
im Browser, es werden keine Dateien geladen.

Der Kalender führt eine **eigene Kinderliste**: umbenennen, anlegen, löschen,
Bild wählen. Beim allerersten Start übernimmt er die Kinder aus dem
Rechen-Ritter, der auf derselben Adresse `keilerse.github.io` liegt und sich
deshalb den Speicher des Browsers mit ihm teilt – so muss niemand Namen doppelt
eintippen. Danach sind die Listen getrennt: Umbenennen hier ändert drüben nichts.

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

`SPRUECHE` (die 24 Sprüche), `GABEN` (das Symbol je Türchen), `BILDER` (die
Avatare), `tagStufe()` (wie der Dezember anzieht), `AUFGABEN` (zehn je Tag) und
`DB` (die Datenbank) stehen oben in `advent.js`.
Das Jahr steht als `JAHR` – für den nächsten Advent hochzählen, die alten Stände
bleiben daneben erhalten.
