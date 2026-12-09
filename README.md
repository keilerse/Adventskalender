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

Unter der Abgleich-Zeile steht ein **Familienkürzel** – die ersten fünf Zeichen
des Codes. Stimmen sie auf beiden Handys überein, gehören die Geräte zusammen;
stehen dort verschiedene, ist der Link nicht angekommen. Das spart das Raten.

### Wenn nichts ankommt

**Der häufigste Grund ist der Browser im Chat.** Tippt man den Link direkt in
WhatsApp oder Signal an, öffnet er sich im eingebauten Browser der App – und der
hat seinen eigenen Speicher. Die Verbindung lebt dann dort und fehlt im
richtigen Browser. Abhilfe: im Menü (⋯ oder Teilen-Symbol) **„In Safari öffnen"**
bzw. **„Im Browser öffnen"** wählen und den Kalender von dort aus auf den
Startbildschirm legen.

Der zweite Grund ist harmloser: Rechen- und Lese-Kalender haben **getrennte
Zweige** in der Datenbank (`<kind>` und `<kind>-lesen`). Wer nur gerechnet hat,
sieht im Lese-Kalender nichts – da ist schlicht noch nichts zu holen. Der Code
und die Kinder gelten dagegen für beide, ein Link genügt also für beides.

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

## Klang

Beide Kalender teilen sich `musik.js`. Es wird **keine Datei geladen**: Jeder Ton
entsteht aus zwei Sinusschwingungen – dem Grundton und der Oktave darüber, die
schneller ausklingt. Das ergibt den hellen Anschlag eines Glockenspiels, und die
Frage nach Tonrechten stellt sich gar nicht erst.

**Jede richtige Antwort spielt den nächsten Ton einer Fünftonleiter.** Darin
klingt jeder Ton zu jedem anderen gut, man kann sie also Schritt für Schritt
hochgehen, ohne dass es je schief wird – nach zehn Aufgaben ist von selbst eine
kleine Melodie zusammengekommen. Beim Lesen genauso.

Zum Abschluss eines Türchens spielt ein Weihnachtslied, reihum nach Türchen:
*Morgen kommt der Weihnachtsmann*, *O Tannenbaum*, *Stille Nacht*,
*Kling, Glöckchen*. Alles Volkslieder, lange gemeinfrei, auf die bekannte
Anfangszeile gekürzt und als Noten in `LIEDER` hinterlegt.

**Hintergrundmusik** lässt sich auf beiden Startseiten anschalten
(🔕 / 🔔 Weihnachtsmusik): dieselben Lieder, leise und langsam, mit Pausen
dazwischen. Sie ist **standardmässig aus** – Musik, die von selbst losgeht, ist
eine Zumutung – und merkt sich die Einstellung.

**Sie läuft nur auf dem Kalender.** Sobald ein Türchen offen ist, schweigt sie:
Dort klingen die eigenen Töne, und zwei Melodien übereinander ergeben Brei. Beim
Schliessen kommt sie von selbst zurück. Dasselbe beim Wegschalten der Seite,
damit es nicht in der Tasche klingelt.

Drei Schalter entscheiden darüber, und genau eine Stelle (`pruefen()`) wertet sie
aus – so können sie sich nicht widersprechen:

| | |
|---|---|
| `gewollt` | was eingestellt wurde, bleibt gespeichert |
| `pausiert` | ein Türchen ist offen |
| `document.hidden` | die Seite liegt in der Tasche |

Der Knopf zeigt dabei den **Wunsch**, nicht ob gerade Töne kommen – sonst stünde
dort „aus", während nur ein Türchen offen ist. Anlauten darf die Musik erst nach
der ersten Berührung: Das ist eine Browserregel, kein Fehler.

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

---

# Lese-Adventskalender

Dieselben 24 Türchen, aber zum **Lesenlernen** – für die erste Klasse.

**Lesen:** https://keilerse.github.io/Adventskalender/lesen.html

Hinter jedem Türchen stehen zehn Wörter, eines nach dem anderen, groß und ohne
Ablenkung daneben. Das Kind liest vor, die Erwachsenen tippen **„Gelesen"** oder
**„Nochmal"**. Richtig oder falsch entscheidet also kein Programm – was auf
„Nochmal" geht, kommt am Ende des Türchens noch einmal. Wer nichts wiederholen
musste, bekommt drei Sterne.

## Die Buchstaben wachsen mit

Unter **„Bekannte Buchstaben"** hakt man an, was in der Schule durchgenommen
wurde. Ein Wort erscheint nur, wenn **jeder** seiner Bausteine angehakt ist –
so kann nichts kommen, was das Kind noch nicht lesen kann. Daneben steht immer,
wie viele Wörter damit möglich sind.

**Buchstaben und Laute sind dabei zweierlei.** Wer E und I kennt, kann „ein"
noch lange nicht lesen: *ei* ist ein eigener Laut und wird eigens gelernt.
Dasselbe gilt für *au, eu, äu, ch, sch, ie, pf, ng, qu* und *ck*. Diese
Verbindungen stehen deshalb in einer zweiten Reihe und werden getrennt
angehakt; beim Zerlegen eines Wortes gehen sie **vor** den Einzelbuchstaben,
und die längste zuerst – sonst rutschte „sch" als „s"+„ch" durch.

```
ein    → EI-N          Schaf  → SCH-A-F
Bauch  → B-AU-CH       Jacke  → J-A-CK-E
Liste  → L-I-S-T-E     Oma    → O-M-A
```

| | |
|---|---|
| Anfang (`M A L E I O S T N R U`, keine Laute) | 97 Wörter, **kein einziges mit ei** |
| dazu `F D H B W K G P Z` | 256 Wörter |
| alles | 360 Wörter |

Das **ß** gibt es nicht: Es kommt in der ersten Klasse noch nicht vor und ist
aus Buchstabenwahl und Wortliste entfernt.

Jedes Kind hat seine eigene Buchstabenauswahl und seinen eigenen Baum – ein
Erstklässler und ein Zweitklässler kommen sich nicht in die Quere. Alle Wörter
sind höchstens fünf Buchstaben lang; die Liste steht als `WOERTER` in
`lesen-woerter.js`, die Buchstabenreihenfolge als `BUCHSTABEN`.

## Belohnung

Jedes gelesene Wort spielt den nächsten Ton einer Fünftonleiter – nach zehn
Wörtern ist von selbst eine kleine Melodie zusammengekommen. Ist das Türchen
fertig, regnet es Bildchen und ein Glockenspiel spielt ein Weihnachtslied:
*Morgen kommt der Weihnachtsmann*, *O Tannenbaum*, *Stille Nacht* und ein
Glockenspiel-Lauf, reihum nach Türchen.

Alles davon sind Volkslieder, lange gemeinfrei – und es wird ohnehin keine Datei
geladen: Der Klang entsteht aus zwei Sinustönen (Grundton und Oktave, die
schneller ausklingt) direkt in der Web Audio API. Damit stellt sich die Frage
nach Lizenzen gar nicht erst.

## Getrennt vom Rechen-Kalender

Eigene Dateien (`lesen.html`, `lesen.css`, `lesen.js`, `lesen-woerter.js`),
eigene Spielstände (`lesen.<kind>`) und ein eigener Zweig in der Datenbank
(`<kind>-lesen`). Der Rechen-Kalender wird davon nicht berührt – er lief schon,
als diese Variante dazukam, und ein Umbau wäre das falsche Risiko gewesen.
Geteilt werden nur das Aussehen (`advent.css`), die Kinderliste und der
Familiencode für die Kopplung.

Probelauf und Kopplung funktionieren genauso: `?tag=N` und „Zweites Handy
verbinden". Die Buchstabenauswahl bleibt dabei auf dem jeweiligen Gerät – sie
passt nicht in die Firebase-Regeln und ist ohnehin eine Sache der Erwachsenen.
