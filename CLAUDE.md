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

Letztes Video: `?cut=marmor` (Museum aus Marmor). Die Zuschauer mochten davor `?cut=glaub` besonders, weil es klar war: wenige Bilder, wenige Lampen, jedes Wort einfach erklärt. Deshalb im Museum schon besser als davor: ein Saal, eine Idee, eine Wandfarbe; Figuren größer und weiter vorn; Figuren fassen Wörter an (klopfen, ziehen, umstoßen, stapeln); Büsten als stumme Zuschauer mit Mimik; Buchstaben gehen vor der Nahaufnahme ab; `hang()` hält jedes Wort im Bild. Der Nutzer will Figuren **und** große Wörter zusammen, Lichtstrahlen auf den Menschen, aber keine rot gefärbten Gesichter. Noch offen:

- die ersten 10 Sekunden sind am wichtigsten (Zuschauer bleiben im Schnitt etwa 10 Sekunden): gleich im ersten Bild Figur, Wort und Handlung, danach jede Sekunde etwas Neues
- Hände vor dem großen Rendern in Nahaufnahme prüfen: Dort fielen erst ein Meißel, den niemand hielt, und Hände vor dem Gesicht auf
- nach den ersten 400 großen Bildern schon schauen, nicht erst am Ende; nur die betroffenen Bilder neu rendern (`RESUME=1`)
- mehr Abwechslung beim Auftritt der Wörter: Sie fallen noch zu oft einfach von oben herein
- mehr Kamerawinkel: seitlich, von unten, Figur läuft auf die Kamera zu
- Schilder und Tafeln nicht unter die kleine Beschriftung am unteren Rand setzen
- jedes neue Lied bekommt ein neues Leitmotiv und eine neue Farbwelt, nicht noch einmal Tropfen, Benzinfilm, Handy, Filmkulisse am Meer oder Museum

## Prüfen vor dem Liefern

1. `bash tools/check.sh` (Syntax), Standbilder aller Szenen mit `tools/stills.sh`
2. alle Bilder klein rendern, `tools/sheet.py` und `tools/jumps.py`
3. alte Schnitte mit Standbildern vergleichen, wenn gemeinsame Dateien geändert wurden
4. fertige große Bilder ansehen, erst dann `tools/encode.sh`
