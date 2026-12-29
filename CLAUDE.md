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
- Figuren ähneln dem echten Künstler; Gesicht rund, nicht spitz oder dreieckig; keine Glubschaugen; keine fremden Rollen

## Feste Vorgaben

- genau auf Anfang, Länge und Takt des gelieferten Tons bauen
- nur eigene Bibliothek und eigener Code, nichts aus fremden Videos, kein Blender
- Verbotenes (Drogen, Waffen, Tod) durch ein anderes, harmloses Bild ersetzen
- nur einzelne Schlüsselwörter zeigen, keine ganzen Liedzeilen; Ton und fertige Videos nie einchecken
- zwei Dateien liefern: mit Ton und ohne Ton, unter 20 MB, H.264 Level 4.0 (`tools/encode.sh`), sonst öffnen sie am Handy nicht

## Beim nächsten Video verbessern

Letztes Video: `?cut=benzinrot` (Mucco, rot und schwarz, Handy als Achse). Dort schon besser als im ersten Benzin: Übergänge aus dem Bild heraus (Wischer, aufgehende Nachricht), Titel als Sprechblasen, Buchstaben mit roter Fläche und schwarzen Seiten (gut lesbar), Gesichter leuchten leicht selbst, ein Gegenstand führt durch alle Szenen. Noch offen:

- mehr Nahaufnahmen der Gesichter, die beim Singen spielen
- Figuren sollen sich öfter berühren, fangen, ziehen, tragen, statt nebeneinander zu stehen
- das Musterbild (Benzinfilm) in den Übergängen `heart`, `film`, `msg` ganz ersetzen
- jedes Video bekommt ein neues Leitmotiv und eine neue Farbwelt, nicht wieder Benzinfilm, Türkis und Violett, auch nicht noch einmal Handy und Rot-Schwarz
- Kleidung passend zur Szene wechseln

## Prüfen vor dem Liefern

1. `bash tools/check.sh` (Syntax), Standbilder aller Szenen mit `tools/stills.sh`
2. alle Bilder klein rendern, `tools/sheet.py` und `tools/jumps.py`
3. alte Schnitte mit Standbildern vergleichen, wenn gemeinsame Dateien geändert wurden
4. fertige große Bilder ansehen, erst dann `tools/encode.sh`
