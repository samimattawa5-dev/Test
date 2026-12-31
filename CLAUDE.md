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
- zwei Dateien liefern: mit Ton und ohne Ton, unter 20 MB, H.264 Level 4.0 (`tools/encode.sh`), sonst öffnen sie am Handy nicht

## Beim nächsten Video verbessern

Letztes Video: `?cut=glaub` (Ich glaub dir nicht). Dort schon besser als davor: neue Farbwelt am Meer, Leitmotiv Filmkulisse (Wände fallen, Wellen räumen ab), Figuren fast immer zusammen mit dem großen Wort, Kamera fährt nach dem Lesen ans Gesicht, drei Handlungen pro Szene, Möwe als Gag durch alle Szenen, Übergänge aus Kulissen, Wörter am Bildrand werden mit `tools/words.mjs` geprüft. Der Nutzer will Figuren **und** große Wörter zusammen und Licht wie im ersten Mucco-Video (`?cut=toxic60`): Strahlen auf den Menschen, aber keine rot gefärbten Gesichter. Auch bei Sonnenuntergang bleiben Gesichter und die weiße Maske in ihrer eigenen Farbe. Noch offen:

- Buchstaben, die nicht mehr gelesen werden, vor der Nahaufnahme abgehen lassen (`bye`), damit nichts angeschnitten im Bild steht
- in breiten Szenen sind Köpfe nur ein Zehntel der Bildhöhe: Figuren weiter nach vorn, Wort dahinter
- mehr Szenen, in denen Figuren die Buchstaben anfassen und bewegen
- mehr Mimik zwischen den Wörtern: umschauen, aufeinander reagieren
- nach dem ersten großen Rendern das ganze Video dicht ansehen (alle 17 Bilder), bevor es verschickt wird: Dort fielen erst Wand durch Figur, graue Arme im Schatten und ein R, das wie ein B aussah, auf
- helle Buchstaben brauchen dunklere Seitenflächen, sonst laufen sie zu; Haut im Schatten braucht etwas warmes Eigenlicht
- jedes neue Lied bekommt ein neues Leitmotiv und eine neue Farbwelt, nicht noch einmal Tropfen, Benzinfilm, Handy oder Filmkulisse am Meer

## Prüfen vor dem Liefern

1. `bash tools/check.sh` (Syntax), Standbilder aller Szenen mit `tools/stills.sh`
2. alle Bilder klein rendern, `tools/sheet.py` und `tools/jumps.py`
3. alte Schnitte mit Standbildern vergleichen, wenn gemeinsame Dateien geändert wurden
4. fertige große Bilder ansehen, erst dann `tools/encode.sh`
