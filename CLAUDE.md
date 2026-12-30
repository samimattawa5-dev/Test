# Regeln für neue Videos

Projekt: `prinzessa-motion/` (three.js, eigene Bibliothek in `lib/kits` und `src/`). Aufbau und alle bisherigen Schnitte: `prinzessa-motion/README.md`.

## Maßstab

Der Schnitt `?cut=yy` („Schwarz & Weiß im Weltall") ist der Stil für alle neuen Videos. Jedes neue Video sieht so hochwertig aus und wird zusätzlich **besser als das letzte**, bei Grafik, Figuren, Effekten, Licht und Ideen. Nicht dieselben Szenen wiederholen.

Vor dem Bauen: Kontaktbogen des letzten Videos ansehen (`tools/sheet.py`), Schwächen aufschreiben, mindestens drei davon im neuen Video verbessern. Nach dem Rendern beide Bögen vergleichen und die Liste unten erneuern.

## Was den Stil ausmacht

- Filmlicht mit farbigem Gegenlicht, spiegelnde Böden, tiefe Räume, Sterne, Schweife, Nebel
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
- zwei Dateien liefern: mit Ton und ohne Ton, unter 20 MB, H.264 Level 4.0 (`tools/encode.sh`), sonst öffnen sie am Handy nicht

## Beim nächsten Video verbessern

Letztes Video: `?cut=benzinwort` (Benzin nur mit Wörtern, Schwarz-Weiß-Rot, ohne Figuren). Dort schon besser als in Benzin rot-schwarz: Weiß als dritte Farbe, reine Farben ohne Filmkurve, jeder Übergang zeigt beide Szenen und hat eine eigene Form, jedes Wort zeigt selbst, was es heißt, weiche Bewegungsunschärfe, kein Musterbild mehr. Rückmeldung davor: Rot nie auf Gesichter und nicht über alles legen, Farbwünsche sind Akzente. Noch offen:

- wenn Figuren vorkommen: Nahaufnahmen der Gesichter beim Singen, Haut bleibt hautfarben, Figuren berühren, fangen, ziehen, tragen sich, Kleidung wechselt zur Szene
- Wörter und Figuren verbinden: Figuren klettern auf Buchstaben, schieben und werfen sie
- mehr Tiefe im Raum bei den flachen Schrift-Szenen, Kamera darf durch Buchstaben fliegen
- Szenen ohne Schlüsselwort (Regen, Balken) kürzer oder mit einer kleinen Geschichte
- jedes Video bekommt ein neues Leitmotiv und eine neue Farbwelt, nicht noch einmal Tropfen, Benzinfilm oder Handy

## Prüfen vor dem Liefern

1. `bash tools/check.sh` (Syntax), Standbilder aller Szenen mit `tools/stills.sh`
2. alle Bilder klein rendern, `tools/sheet.py` und `tools/jumps.py`
3. alte Schnitte mit Standbildern vergleichen, wenn gemeinsame Dateien geändert wurden
4. fertige große Bilder ansehen, erst dann `tools/encode.sh`
