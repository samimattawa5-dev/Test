# Regeln für neue Videos

Projekt: `prinzessa-motion/` (three.js, eigene Bibliothek in `lib/kits` und `src/`). Aufbau und alle bisherigen Schnitte: `prinzessa-motion/README.md`.

## Maßstab

Der Schnitt `?cut=yy` („Schwarz & Weiß im Weltall") ist der Stil für alle neuen Videos. Jedes neue Video sieht so hochwertig aus und wird zusätzlich **besser als das letzte**, bei Grafik, Figuren, Effekten, Licht und Ideen. Nicht dieselben Szenen wiederholen.

Vor dem Bauen: Kontaktbogen des letzten Videos ansehen (`tools/sheet.py`), Schwächen aufschreiben, mindestens drei davon im neuen Video verbessern. Nach dem Rendern beide Bögen vergleichen und die Liste unten erneuern.

## Was den Stil ausmacht

- Filmlicht mit farbigem Gegenlicht und sichtbaren Strahlen (`src/bl-light.js`), spiegelnde Böden, tiefe Räume, Sterne, Schweife, Nebel
- Schlüsselwörter als riesige 3D-Buchstaben in der Szene, manchmal allein auf dem Bild, manchmal fliegen sie auf den Zuschauer zu
- eine Reise mit rotem Faden; letztes Bild passt auf das erste
- ein klares Bild pro Schlüsselwort, viele Kleinigkeiten und Gags im Hintergrund
- das Bild zeigt, was der ganze Satz sagt, nicht nur das einzelne Wort: Wird ein Becher geleert, läuft er aus und füllt sich nicht. Vor dem Rendern jede Szene mit dem Satz vergleichen
- Figuren ähneln dem echten Künstler; Gesicht rund, nicht spitz oder dreieckig; keine Glubschaugen; keine fremden Rollen

## Feste Vorgaben

- genau auf Anfang, Länge und Takt des gelieferten Tons bauen
- nur eigene Bibliothek und eigener Code, nichts aus fremden Videos, kein Blender
- Verbotenes (Drogen, Waffen, Tod) durch ein anderes, harmloses Bild ersetzen
- nur einzelne Schlüsselwörter zeigen, keine ganzen Liedzeilen; Ton und fertige Videos nie einchecken
- zwei Dateien liefern: mit Ton und ohne Ton, **scharf** in voller Größe 1440×1080 (`HQ=1 tools/encode.sh`), H.264 Level 4.0. Unter 20 MB wirkt das Bild matschig, darüber hat sich der Nutzer bei `dinner` beschwert; die kleine Fassung (unter 20 MB) nur zusätzlich, falls die große am Handy nicht aufgeht

## Beim nächsten Video verbessern

Letztes Video: `?cut=dinner` (ein Tisch für zwei reist durch die Nacht, Pinguine als Kellner). Gemessen: Sättigung .50, Bewegung .058, Detail .028, alles über `glaub`.

Was sich bewährt hat und bleibt:

- **Klar heißt nicht leer.** Der Nutzer hat zweimal „zu trocken" gesagt (`marmor` und der erste Entwurf von `dinner`). Jede Szene ist ein eigener Ort mit Vorder-, Mittel- und Hintergrund, hinten bewegt sich immer etwas, vorne hängen unscharfe Rosen oder Gläser. Nie dieselbe leere Wand in mehreren Szenen
- zuerst die ersten 10 Sekunden fertig bauen und dem Nutzer zeigen, dann den Rest
- Wörter aus dem Material, das sie meinen (Eis, Blumen, Ziegel, Glühlampen, Neon, Wein, Schokolade), und jedes Wort tritt anders auf
- Kamera beginnt seitlich und fährt um die Figuren herum; zwei Personen nebeneinander nie genau von der Seite, sonst verdecken sich die Gesichter
- vor dem großen Rendern gegen `glaub` messen: Sättigung mindestens .42, Bewegung und Detail mindestens so hoch
- Lichtstrahlen auf den Menschen, aber keine rot oder rosa gefärbten Gesichter; kleine Nebenfigur als laufender Gag
- Hände und Gesichter vor dem großen Rendern in Nahaufnahme prüfen

Noch offen:

- Wörter hängen fast immer oben in der Mitte über den Köpfen; öfter daneben, davor, am Boden oder als Teil des Ortes
- mehr Nahaufnahmen und starke Wechsel der Bildgröße; viele Einstellungen zeigen noch beide Figuren von Kopf bis Knie
- Figuren öfter quer durch den Ort und auf die Kamera zu laufen lassen; Kamera öfter von ganz unten
- die lange Szene vor dem Refrain (Glocke, acht Schläge) braucht mehr Zwischenschritte
- Schilder und Tafeln nicht unter die kleine Beschriftung am unteren Rand setzen
- jedes neue Lied bekommt ein neues Leitmotiv und eine neue Farbwelt, nicht noch einmal Tropfen, Benzinfilm, Handy, Filmkulisse am Meer, Museum oder Restaurant mit Pinguinen

## Prüfen vor dem Liefern

1. `bash tools/check.sh` (Syntax), Standbilder aller Szenen mit `tools/stills.sh`
2. alle Bilder klein rendern, `tools/sheet.py` und `tools/jumps.py`
3. alte Schnitte mit Standbildern vergleichen, wenn gemeinsame Dateien geändert wurden
4. fertige große Bilder ansehen, erst dann `tools/encode.sh`
5. fertiges Video neben die großen Bilder legen (gleiche Stelle, 100 %), besonders bei Konfetti und Blüten: sieht es weicher aus, war die Datenrate zu klein
