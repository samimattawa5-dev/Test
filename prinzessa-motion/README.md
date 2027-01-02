# Prinzessa – Motion-Graphics-Clips

Zwei Schnitte, 1440×1080, 30 fps, 100 BPM (Song-Schnitt 63,2 s, Story-Schnitt 26,4 s):

- **Song-Schnitt** (`src/song.js`, Standard): jedes Schlüsselwort bekommt im Moment des Gesangs ein eigenes Bild. Er passt auf den Ausschnitt
  „zweite Refrainhälfte + Strophe + ganzer Refrain“. Die Aufnahme liegt nicht im Repository: eigene Audiodatei als `out/song.wav` ablegen.
- **Story-Schnitt** (`src/shots.js`, `?cut=story`): eigene Geschichte mit eigenem Beat, fertig als `prinzessa.mp4`.

## Story-Schnitt

Eigene Figuren, eigene Textzeilen und ein eigener Beat;
Originalaufnahme und Songtext sind nicht enthalten. Zum Posten den echten Song über die Sound-Bibliothek der App auswählen.

- `src/shots.js` – Szenen, Textzeilen (`text: [[Beat, 'WORT', 'r'|'y']]`) und Timing
- `src/rig.js` – Figuren (Posen, Hände, Mimik), `src/cloth.js` – Stoffe, Haut, Haare, Falten, Finger
- `src/places.js` – Orte: Berliner Straße (Häuser, Läden, Kiosk, Bäume, Autos, Lichterketten) und eingerichtete Zimmer
- `src/sets.js` – Himmel, Straße, Licht, `src/props.js` – Requisiten, `src/text.js` – Wort-für-Wort-Titel
- `?cut=cast` – Modellblatt der Figuren (Vorder-, Seiten-, Rückansicht), z. B. `node shot.mjs out/c 720 0.3,0.9,1.5 '&cut=cast'`
- `music.py` – Beat und Effekte, `lib/` – Bausteine aus 3dviz-pro-max (MIT)

```
npm install
python3 music.py out/beat.wav
node render.mjs out/f 1440 0 791 4 '&cut=story'
ffmpeg -framerate 30 -i out/f/f%04d.jpg -i out/beat.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart prinzessa.mp4
```

## Song-Schnitt

| Datei | Beats | Bilder |
|---|---|---|
| `src/song.js` | 0–44 | Straße, Garderobe, Lügendetektor, Parkhaus-Herz, Strophe |
| `src/song-verse.js` | 44–69 | Textmarker, Beauty-Container, Champion-Gürtel, Jury, Museum, Fingerschnipp nach Paris |
| `src/song-paris.js` | 69–81,6 | Eiffelturm geht an, Propellerflug, eine Nacht auf dem Balkon, Liebespfeil |
| `src/song-finale.js` | 81,6–105,3 | Thronsaal, Laufsteg, Gericht, Herz-Haus, Disco, Hochzeit |

## Leben im Hintergrund

`src/decor.js` legt über jede der 27 Szenen eine eigene Hintergrundebene (`dress`): Feuerwerk, Hochbahn, Neonschilder, Passanten, Tauben, Heißluftballons, Laser,
LED-Wände, Karussell – und in jedem Bild steckt dieselbe orange Katze in einer anderen Rolle (Polizist, Koch, Dieb, Boxer, Amor, König, DJ, Trauzeuge …).
Die Bausteine dafür stehen in `src/life.js`. `window.probe(t, punkte)` in `src/main.js` sagt, welche Stelle im Raum hinter einem Bildpunkt liegt.

`src/acts.js` – gemeinsame Helfer und Outfits, `src/places2.js` – Orte und Requisiten der neuen Teile, `src/voice.js` – Mundöffnung passend zur Aufnahme.

```
node render.mjs out/g 1440 0 1895 4
ffmpeg -framerate 30 -i out/g/f%04d.jpg -i out/song.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart prinzessa-song.mp4
```

### Fassung ab Refrain

`refrain.py` ordnet die fertigen Bilder neu: Beginn mit dem Refrain (im Original bei etwa 0:18), 59,5 s, damit ein Sound aus der App-Bibliothek ohne langes Suchen passt.

```
python3 -I refrain.py out/g out/r2 out/song.wav out/refrain.wav
```

## Weihnachts-Schnitt

`?cut=xmas` – 31 Szenen, 134 Schläge pro Minute, 1974 Bilder (65,8 s), gleicher Aufbau wie der Song-Schnitt.

| Datei | Inhalt |
| --- | --- |
| `src/xmas.js` | Tempo, Reihenfolge der Szenen |
| `src/xmas-1.js`, `-2.js`, `-3.js` | die Szenen |
| `src/xmas-kit.js` | Figuren, Posen, Dorf, Backstube, Gebäck |
| `src/xmas-nimo.js` | der Rapper: Gesicht, Bart, vier Outfits (`mint`, `camo`, `rolli`, `latz`) und die Kostüme |
| `src/xmas-life.js` | Hintergrund: Züge, Pinguine, Schneeballschlacht, Schlitten, hängende Plätzchen |
| `src/xmas-cast.js` | Figurenblatt: `?cut=xmas&lineup=1` (`&costume=1`, `&back=1`, `&zoom=0…3`) |

```
node render.mjs out/xh 1440 0 1973 4 "&cut=xmas"
```

## Rote Nacht

`?cut=toxic` – 17 Szenen, 96 Schläge pro Minute, 1221 Bilder (40,7 s), gedämpftes rotes Licht.

| Datei | Inhalt |
| --- | --- |
| `src/toxic.js` | Reihenfolge der Szenen |
| `src/tox-1.js`, `-2.js`, `-3.js` | die Szenen |
| `src/tox-kit.js` | Tempo, Posen, Licht, Regen, Rauch, zerbrochenes Herz |
| `src/tox-hero.js` | der Sänger: Haare, Bart, Lederjacke, Tattoos, Sonnenbrille |
| `src/tox-look.js` | Figurenblatt: `?cut=toxlook` |

```
node render.mjs out/tx 1440 0 1220 4 "&cut=toxic"
```

Ton und fertige Videos liegen nicht im Repository.

## Die lange Fassung (60 s)

`?cut=toxic60` – 26 neue Szenen, 96 Schläge pro Minute, 1798 Bilder (59,9 s). Gleicher Sänger, gleiches rotes Licht, alle Bilder neu.

| Datei | Inhalt |
| --- | --- |
| `src/toxic60.js` | Reihenfolge der Szenen, Start und Tempo |
| `src/t60-1.js` | Bühne, Fenster, Schatten, Telefon, Suite, Kerzen, Geldwagen |
| `src/t60-2.js` | Tisch für einen, Gerede, Spiel, Brille und Kette, Kissenschlacht, Ruhe und Lärm |
| `src/t60-3.js` | Schach, Kakao, Kobolde, Seele, Glücksrad, ein Brötchen, Druck |
| `src/t60-4.js` | im Kopf, Karussell, Liebeslabor, alte Dinge, Laufrad, Gummiband |
| `src/t60-kit.js` | gemeinsame Requisiten: Kobold, Kerzen, Schirm, Sprechblasen, Kette |
| `src/t60-voice.js` | Mundbewegung (Lautstärke je Bild, keine Tonaufnahme) |

```
node render.mjs out/t60 1440 0 1797 4 "&cut=toxic60"
```

## Rosa Nacht (60 s)

`?cut=gib` – 28 neue Szenen, 98 Schläge pro Minute, 1814 Bilder (60,5 s). Neue Sängerin, helles rosa Licht; der steife Türsteher bekommt in jedem Refrain etwas anderes in die Hand. Letztes und erstes Bild passen aneinander.

| Datei | Inhalt |
| --- | --- |
| `src/gib.js` | Reihenfolge der Szenen, Start und Tempo |
| `src/gib-1.js` | Dach mit Riesenbild, Fotografen, Übergröße, Freundinnen, Laufsteg, Geheimnis |
| `src/gib-2.js` | Ballkleid und zehn Zentimeter, lange Nägel, aufgepumptes Auto, Stadt, Dominosteine |
| `src/gib-3.js` | achtmal Refrain: Pakete, neuer Look, Achterbahn, Bass, Sterne, Strand, Puppenspiel, Bühne |
| `src/gib-4.js` | Warteschlange, Spiegel, Türspion, kurzes Auto, Wäsche, Garderobe, wandernde Augen, Vögel, Dach |
| `src/gib-kit.js` | Türsteher, Freundinnen, Pudel, Maus, Püppchen, Limousine, Himmel und Häuser |
| `src/gib-star.js` | die Sängerin mit sechs Looks (Anzug, Glitzer, T-Shirt, Karo, Fell, Blazer), Freundinnen, Smoking, Fell; Figurenblatt: `?cut=giblook` |
| `src/gib-face.js` | rundes Gesicht aus einem Guss, Make-up, Mandelaugen mit Lidern und Wimpern, Augenbrauen, bewegte Lippen |
| `src/gib-hair.js` | Haare aus Strähnen, die schwingen und im Wind wehen: lang, Wellen, Zopf |
| `src/gib-mirror.js` | polierte Böden mit weicher Spiegelung |
| `src/gib-fx.js` | Bildeffekte: Sternfilter, Kick auf betonten Wörtern, Lichtflecken, Herzen vor der Linse, Titel, Übergänge |
| `src/gib-voice.js` | Mundbewegung (Lautstärke je Bild, keine Tonaufnahme) |

```
node render.mjs out/gibf 1440 0 1813 4 "&cut=gib"
```

## Schwarz & Weiß im Weltall (60 s)

`?cut=yy` – 28 Szenen, 121 Schläge pro Minute, 1799 Bilder (59,97 s). Reise vom Dach über Mond, Planeten und Galaxie zurück zum Dach; Schlüsselwörter als riesige Buchstaben im Raum, die auf den Zuschauer zufliegen. Letztes und erstes Bild passen aneinander.

| Datei | Inhalt |
| --- | --- |
| `src/yy.js` | Reihenfolge der Szenen, Start und Tempo |
| `src/yy-1.js` | Dach, Auge mit Galaxie, Planet mit Buchstabenring, rasende Tage, fliegendes Auto |
| `src/yy-2.js` | Regenwolke, Mondschaukel, Planetentrauben, geteilter Planet, Scheibe, Disco-Mond, Welt zu Füßen |
| `src/yy-3.js` | volles Herz, schwarzes Loch, Rettung, Lichtkuppel, Wendung, Pfeil, Betonherz, Sternenweg |
| `src/yy-4.js` | Buchstaben, Sternenherz, Lichtfische, Ritt durch die Ringe, Tag und Nacht, Geschenke, Lichtbrücke, Sternbild, Rückflug |
| `src/yy-cast.js` | maskierter Rapper (halb schwarz, halb weiß) und Partnerin mit Sternenumhang |
| `src/yy-space.js` | Himmel, Erde, Mond, Planeten, Schweife, Wolken, Polarlicht, schwarzes Loch, Sternenschwärme |
| `src/yy-kit.js` | Licht, Riesenwörter aus Metall, Glas, Stein, kleine Helfer |
| `src/yy-fx.js` | Titel, Übergänge, Kick auf betonten Wörtern |
| `src/yy-voice.js` | Mundbewegung (Lautstärke je Bild, keine Tonaufnahme) |
| `assets/space/` | Karten von Erde, Mond, Mars und Jupiter (NASA, gemeinfrei, siehe `CREDITS.md`) |

```
node render.mjs out/yyg 1440 0 1798 4 "&cut=yy"
```

## Benzin (46 s)

`?cut=benzin` – 30 Szenen, 136 Schläge pro Minute, 1396 Bilder (46,5 s), Stil wie `?cut=yy`. Nachtfahrt vom schlafenden Haus auf dem kleinen Planeten bis zur Tankstelle zwischen den Sternen und zurück; roter Faden ist der schillernde Benzinfilm (Farbe der Buchstaben, Straße, Pfützen, Übergänge). Letztes und erstes Bild passen aneinander.

| Datei | Inhalt |
| --- | --- |
| `src/bz.js` | Reihenfolge der Szenen, Start und Tempo |
| `src/bz-1.js` | Hausplanet, Schleichen, alle wach, Spiel mit drei Leben, Becher mit Galaxie |
| `src/bz-2.js` | Herzfenster, Seilziehen, Fußballplatz, Kopfball |
| `src/bz-3.js` | Spuren auf dem Mond, Streit auf der Uhr, Nachbarn, Katzenpolizei, Spiegelbild, Stau, Auto, Gang, Bühne, Kissenschlacht, Tor zur fremden Welt |
| `src/bz-4.js` | Rose zum Mond, Sorry-Karte, Siegerpodest, Fahrt, Stadtplanet, Duftspur, Tankstelle, Fragezeichen, Tür, Heimkehr |
| `src/bz-cast.js` | Mucco (Kapuzenanzug, Bart, Uhr), Freundin im Benzin-Satin, Mutter, kleine Leute, Sonnenbrille und Pflaster für alle |
| `src/bz-film.js` | Benzinfilm als Material, Pfütze, Straße, Tropfen |
| `src/bz-kit.js` | Haus, Zapfsäulen mit Gesicht, Tankstelle, Auto, UFO, Tor, Ball, Wecker, Sprechblasen, Herzleben |
| `src/bz-fx.js` | Titel und Übergänge (Welle, Tropfen, Herz, Lichtstreifen; nie ganz weiß oder schwarz) |
| `src/bz-voice.js` | Mundbewegung (Lautstärke je Bild, keine Tonaufnahme) |
| `src/bz-look.js` | `?cut=bzlook`: Bogen mit Figuren und Dingen |

```
node render.mjs out/bzg 1440 0 1395 4 "&cut=benzin"
```

## Benzin, rot und schwarz (46 s)

`?cut=benzinrot` – derselbe Ton und dieselben Schläge wie `?cut=benzin`, aber nur Rot und Schwarz, und die Geschichte ist eine Nacht im Chat: Das Handy hängt wie ein Mond am Himmel, um 03:07 kommt eine Nachricht. Titel sind Sprechblasen, Übergänge sind Wischer und aufgehende Nachrichten. Er tippt und löscht, der Streit sind zusammenstoßende Nachrichten, die Nachbarn ein Gruppenanruf, sie schickt ihren Standort, an der Tankstelle wird der Akku voll, am Ende steigt sie aus dem Bildschirm. Letztes Bild = erstes Bild. Alle Chattexte sind selbst ausgedacht, eigene Oberfläche, keine echte App.

| Datei | Inhalt |
| --- | --- |
| `src/br.js` | Liste der Szenen, welche Übergänge |
| `src/br-1.js`, `src/br-2.js` | Zusätze zu den alten Szenen und die neuen Szenen (Träne auf dem Display, zehnmal Sorry, Riesentastatur, Handy als Tür) |
| `src/br-kit.js` | Zusätze in fertige Szenen einbauen (`ext`), Sucher, Live-Bild, Blende, Licht umfärben |
| `src/bz-phone.js` | Handy groß und klein, Chat mit Tippen, Löschen, Senden, Tastatur, Benachrichtigung, Sprechblasen aus festem Material, Häkchen |
| `src/bz-pal.js` | Schalter `ROT`, Farben, letzter Schritt `rotSchwarz` (Kaltes wird schwarz, Haut und Weiß bleiben hell) |
| `src/br-look.js` | Probebilder (`?cut=brlook`) |

```
node render.mjs out/brg 1440 0 1395 4 "&cut=benzinrot"
tools/encode.sh out/brg 1396 <ton.wav> out/mucco-benzin-rot 2900
```

## Benzin, nur Wörter (46 s)

`?cut=benzinwort` – derselbe Ton und dieselben Schläge, aber ohne Figuren: 35 Szenen nur aus Buchstaben, Formen und Effekten, in Schwarz, Weiß und Rot. Der Grund wechselt von Szene zu Szene. Roter Faden ist ein roter Tropfen: Er fällt am Anfang ins Wasser, kommt als Regen, als Nadel auf der Karte und als Tank wieder, und am Ende fliegen alle Wörter in ihn zurück. Letztes Bild = erstes Bild. Jedes Wort zeigt, was es heißt: Treppe aus Buchstaben, Wort aus Bällen, Wort zerfällt zu Staub, Lichter werfen Schatten, Risse mit Pflaster, zwei Wörter drücken sich weg, Buchstaben laufen voll.

| Datei | Inhalt |
| --- | --- |
| `src/bt.js` | Liste der Szenen, Schalter `LINEAR` (reine Farben, keine Filmkurve) und `makeFrame` |
| `src/bt-1.js` … `src/bt-4.js` | die Szenen in der Reihenfolge des Lieds |
| `src/bt-kit.js` | feste Buchstaben (`word`, `pop`), Abstandsfeld eines Worts für Shader (`sdf`, `shade`), Wasser mit Ringen, Tropfen, Herz, Kamera (`shoot`), Schrift auf der Leinwand (`type`) |
| `src/bt-fx.js` | eigenes Bild pro Zeitpunkt: zwei bis zehn Aufnahmen je Bild, je nach Bewegung (Bewegungsunschärfe), elf Übergänge, die immer beide Szenen zeigen, kleine Schrift am Rand mit Tankuhr |
| `src/bt-spec.js` | Lautstärke von elf Tonhöhen pro Bild, bewegt die Balken |

```
node render.mjs out/btg 1440 0 1395 4 "&cut=benzinwort"
```

## Zeit (hochkant, in Arbeit)

`?cut=zeit`: Erklärvideo „Warum vergeht die Zeit schneller, wenn wir älter werden?" im Stil von „Schwarz & Weiß im Weltall", hochkant 9:16 (`RATIO` in `src/zeit.js`). Bisher vier Bilder zum Stil und ein Bogen der Figur, ein Schlag = eine Sekunde:

- 0–4 Haltestelle: Bus als Wecker auf Rädern, Mond als Uhr, Schild „Nächster Halt: Rente"
- 4–8 Lichtstraße durch die Jahre, Erinnerungen in Seifenblasen
- 8–12 Scheibe: jung und alt, Hand an Hand
- 12–16 STOP-Knopf, Farben kommen zurück
- 16–20 die Figur in drei Altern (`mann(scene, 'jung' | 'mitte' | 'alt')` in `src/zeit-cast.js`)

Dinge: `src/zeit-kit.js` (`bus`, `clockMoon`, `lightRoad`, `stopButton`, `stopPole`, `memory`, `degree`).

```
node shot.mjs out/zeit 1080 2,6,10,13.9 "&cut=zeit"
```

## Werkzeuge

| Datei | Zweck |
| --- | --- |
| `tools/check.sh` | Syntax aller Quellen prüfen |
| `tools/stills.sh` | Standbilder an bestimmten Schlägen |
| `tools/sheet.py` | Kontaktbogen aus gerenderten Bildern |
| `tools/words.mjs` | Wörter am Bildrand und Größe der Köpfe, ohne zu rendern |
| `tools/jumps.py` | Sprünge abseits der Schnitte, fast schwarze und fast weiße Bilder |
| `tools/encode.sh` | fertige Dateien fürs Handy, mit Ton und ohne Ton |

Stil und Regeln für neue Videos stehen in `../CLAUDE.md`.

## Benzin, schwarz-weiß-rot mit Figuren

`?cut=benzinsw` – derselbe Ton und dieselben Schläge wie `?cut=benzin`, mit den Figuren und der Handlung von `?cut=benzinrot`, aber Haut bleibt hautfarben, Haare bleiben braun, alles andere ist schwarz, weiß oder rot. Weiße Welten mit Punktraster wechseln mit dem schwarzen Weltall ab, beim Streit mit dem Gewissen und am Tor ist das Bild geteilt. Er trägt je nach Szene Weiß, Schwarz oder das rote Trikot. Zehn Nahaufnahmen, in denen das Gesicht singt. An der Tankstelle füllen sich die Buchstaben von BENZIN mit rotem Benzin, der Ventilator bläst das Wort FAN schief. Jeder Übergang zeigt alte und neue Szene zugleich.

- `src/bs.js` Liste der Szenen, `src/bs-kit.js` weiße Welt (`hell`), Nahaufnahme (`nah`), Buchstaben als Tank (`tank`), Kleidung (`SUITS`), Gold zu Silber (`clean`), `src/bs-cut.js` Übergänge
- `src/bz-pal.js` Schalter `SW` und der letzte Filter `schwarzWeissRot`: Farbtöne der Haut bleiben, Rot wird ein klares Rot, der Rest wird grau
- `?cut=swlook` zeigt die Figuren einzeln

```
node render.mjs out/swg 1440 0 1395 4 "&cut=benzinsw"
```

## Benzin, die Mischung aus Wörtern und Figuren

`?cut=benzinmix` – die 35 Wortwelten von `?cut=benzinwort`, in denen jetzt die Figuren von `?cut=benzinsw` leben. Haut bleibt hautfarben, Rot ist in Gründen, Buchstaben, Bällen und Kleidung wieder stark. Figuren und Wörter fassen sich an: Er steht als I in SCHRITTE, kippt den Becher aus und steht danach leer im U, schießt die Bälle, aus denen BÄLLE wird, hält den Faden von VERLIEREN, stemmt die Zeile GEKÄMPFT hoch, füllt BENZIN mit dem Zapfhahn, sein Kopf ist der Punkt des Fragezeichens, am Ende fängt er sie auf. Erstes Bild = letztes Bild.

- `src/bm.js` Liste der Szenen, `src/bm-1.js` … `src/bm-4.js` die Szenen
- `src/bm-kit.js`: `plus(szene, bauen)` setzt Figuren in eine fertige Wortszene (gemalte Szenen werden zur Wand dahinter), `him`, `her`, `mama`, `extra`, `kitty` Besetzung, `letters` Buchstaben zum Draufstellen, `SIT` auf der Kante sitzen, `shift` Bild eines Shaders verschieben, `front` Figur vor der Linse, `free` kleine Dinge fliegen nicht vors Gesicht, `lit` weißes Licht (nie Rot auf der Haut)
- `CAP` in `src/bm.js` begrenzt Glanzpunkte, damit Haare nicht aufleuchten

```
node render.mjs out/bmg 1440 0 1395 4 "&cut=benzinmix"
```

## Benzin im roten Licht

`?cut=benzinlicht` – die Szenen von `?cut=benzinmix`, aber in einem dunkelroten Raum wie bei `?cut=toxic60`: Lichtkegel schwenken von oben im Takt, dünne Laserlinien, roter Dunst, Strahlen brechen aus den hellen Buchstaben und werden von Figuren und Wörtern zerschnitten. Das Licht macht Wände, Böden und Wasser rot, die Menschen behalten ihre eigenen Farben und bekommen nur eine rote Kante. Weiß bleibt als runder Lichtfleck an der Wand und in den Buchstaben. GEGEND ist eine Nachtkarte mit leuchtendem Weg.

- `src/bl.js` eine Zeile Licht pro Szene, `src/bl-light.js`: `glow(szene, licht)` setzt eine fertige Szene ins rote Licht, `RIG` Stellungen der Lampen, `Rays` Strahlen als eigener Durchgang nach dem Bild, `studio` rote Spiegelungen, `whiten` rote Buchstaben werden weiß
- Augen bekommen kein rotes Licht (Material `gibeye-red`)

```
node render.mjs out/blg 1440 0 1395 4 "&cut=benzinlicht"
```

## Ich glaub dir nicht (60 s)

`?cut=glaub` – eine Sommerserie am Meer, die ganz offensichtlich gedreht wird. Er steht mit weißer Stoffmaske und Schirmmütze da, sie mit lila Haaren und Sonnenbrille, zwischen ihnen ein Lügendetektor und eine Möwe, die in jeder Szene mitspielt. Das Leitmotiv ist die Kulisse: Nichts ist echt, Wände fallen um, Wellen räumen den Drehort ab, das Zuhause steht mitten im Club. 27 Szenen, eigene Farbwelt aus Orange, Türkis, Flieder, Rosa und Sonnengelb. Die Figuren stehen fast immer zusammen mit dem großen Wort im Bild. Letztes Bild = erstes Bild.

- `src/gd.js` Liste der Szenen, `src/gd-1.js` … `src/gd-6.js` die Szenen
- `src/gd-kit.js` Grundlagen: `sky` (Himmel mit Sonne: `gold`, `day`, `pink`), `sea` (Meer mit Ringen an bis zu acht Stellen), `word` (3D-Wörter), `bye` (Buchstaben gehen nacheinander ab), `play` (Posen mit Gesicht und Gesang), `shoot`, `jolt` Kamera
- `src/gd-set.js` Kulissen und Requisiten: Promenade, Palmen, Boote, bemalte Wände, die fallen können, Klappe, Filmkamera, Lügendetektor mit Zeiger, Spritzer, Staub, Konfetti, Seil, Blumen, die welken
- `src/gd-cast.js` Besetzung, `src/gd-voice.js` Zeiten für den Mund, `src/gd-fx.js` Sonnenstrahlen, Farbkurve und Übergänge aus Kulissen (Klappe, Welle, Wand fällt, Papier reißt, Lamellen, Schieben, Kreis)
- `src/gd-5.js` `shards`: das eigene Bild bekommt einen Sprung, jede Scherbe zeigt den Ausschnitt leicht verschoben
- `spots()` in `src/gd-kit.js`: Lichtkegel, die den Hauptfiguren folgen (`beam: 'ad' | 'a' | 'd' | ''` pro Szene); `wb` hält die weiße Maske bei jedem Himmel weiß; `glance()` lässt die Augen zwischen den Wörtern wandern
- `node tools/words.mjs glaub 2.4 40` prüft ohne Rendern, ob Wörter am Bildrand abgeschnitten sind und wie groß die Köpfe sind

```
node render.mjs out/gdg 1440 0 1799 4 "&cut=glaub"
```

## Museum aus Marmor (60 s)

`?cut=marmor` – ein Museum, in dem jedes Bild lebendig wird. Sie ist Bildhauerin mit roter Baskenmütze, er steht mit silbernem Fischerhut auf dem Sockel, halb Mensch, halb Statue. Am Anfang ist der Saal grau wie Stein; mit jedem Hammerschlag wächst die Farbe, bis sie den ganzen Saal füllt. Danach führt jedes Schlüsselwort in eine eigene Welt: Blumenwiese, Marktplatz, Gericht, Winterdorf, Himmel, Weltall, Bibliothek, Baustelle, Schatzhöhle, Theater, See bei Nacht, Rummel, Irrgarten, Uhrwerk … Auch die Wörter bestehen aus dem, was sie sagen: Blumen, Eis, Ziegel, Gold, Glühlampen, Wolken, Neonröhren, Sprechblasen, Flügel. Im Hintergrund fliegt sein Verstand herum, bis sie ihn an der Leine zurückbringt, und die Büste DR. OPA kommentiert alles. Am Ende läuft die Farbe wieder aus dem Saal: Das letzte Bild ist genau das erste.

Die erste Fassung hatte in jedem Saal nur eine einfarbige Wand und wirkte trocken; deshalb hat jede Szene jetzt Vorder-, Mittel- und Hintergrund und etwas, das sich dort bewegt.

- `src/mm.js` Liste der Szenen, `src/mm-1.js` … `src/mm-4.js` die Szenen
- `src/mm-world.js` Bausteine der Welten: Bäume, Hügel, Blumen, Vögel, Ballons, Häuser, Brunnen, Tempel, Skyline, Planeten, Publikum und `wash` (die Farbe wächst als Kreis oder Halbebene aus dem Grau)
- `src/mm-out.js` Orte draußen (`meadow`, `piazza`, `court`, `winter`, `ruins`, `isles`, `heavens`, `cosmos`, `site`, `summit`, `lake`, `maze`, `fair` …), `src/mm-in.js` Orte drinnen (`library`, `cave`, `theatre`, `cabin`, `arena`, `atelier`, `practice`, `clockwork` …). Jeder Ort gibt `run(b)` zurück
- `src/mm-letters.js` Wörter aus echtem Material: `flowerWord`, `hedgeWord`, `brickWord`, `goldWord`, `bulbWord`, `neonWord`, `cloudWord`, `wingWord`, `talkWord`, `foilWord`, `ICE`
- `src/mm-look.js` zeigt alle 28 Orte nacheinander (`?cut=mmlook`, Schlag 10 bis 37)
- `src/mm-kit.js` Grundlagen: `room` (Wand, Schachbrettboden, ein Lichtkegel), `marb` (Marmor in vielen Farben: `STONE`, zum Beispiel `red`, `ivory`, `gold`, `grey`, `blue`, `white`), `word` (3D-Wörter), `hang` (hängt ein Wort so auf, dass es im Bild bleibt), `petrify` (Figur wird zu Stein und zurück), `chips`, `powder`, `steps`, `column`, `plinth`, `picture`, `gallery`
- `src/mm-set.js` Requisiten: Hammer, Meißel, Gießkanne, Pflanze, Schild, Bank, Wolke, Kiste, Globus und sein Verstand, der vier Beine hat und an der Leine geht
- `src/mm-cast.js` Besetzung (Sänger, Bildhauerin, drei Freunde, zwei Wachleute, DR. OPA), `src/cb-voice.js` Zeiten für den Mund, `src/mm-fx.js` Saalschilder, Farbkurve und Übergänge (Marmortür, Säule, Bilderrahmen, Sprung im Bild, Pinsel, der das nächste Bild malt)
- `ERR=4000 node shot.mjs …` zeigt lange Fehlermeldungen der Seite vollständig

```
node render.mjs out/mmg 1440 0 1799 4 "&cut=marmor"
```

## Dinner für zwei (60 s)

`?cut=dinner` – ein Tisch für zwei reist durch eine ganze Nacht. Ein Pinguin als Kellner hebt die silberne Glocke, und jedes Mal kommt eine andere Welt hervor: Weinberg im Abendlicht, Pariser Dächer, Sektbad, fliegendes Bett, Tresor, Meer, Eisdiele, Regencafé, Laufsteg, Kuchenschlacht, Rummel, Werkstatt für Herzen, Domino in der Bibliothek … Am Ende senkt sich die Glocke auf denselben Tisch: Das letzte Bild passt auf das erste. Farben: Rubin, Gold, Smaragd und Abendrosa. Pinguine sind in jeder Szene der laufende Gag.

Die Zeile mit dem verbotenen Wort zeigt etwas anderes: Er schmilzt wie Eis, wackelt als Pudding, dem Herzballon geht die Luft aus, ein gebrochenes Herz bekommt Pflaster.

- `src/dn.js` Liste der Szenen, `src/dn-1.js` … `src/dn-4.js` die 39 Szenen
- `src/dn-place.js`, `dn-place2.js`, `dn-place3.js`, `dn-place4.js` Orte; jeder gibt `run(b)` zurück. `near` hängt unscharfe Rosen, Blätter oder Gläser vor die Kamera
- `src/dn-set.js` Requisiten: Silberglocke, Tisch, Gläser, Flaschen, Kerzen, Rosen, Auto, Torten, Pfütze; `warp(f, 'melt' | 'jelly')` lässt eine Figur schmelzen oder wackeln; Wörter aus Wein, Wachs, Seifenblasen und Sahne
- `src/dn-cast.js` Besetzung: Sänger in drei Anzügen, Sängerin in Abendkleidern, fünf Freundinnen (`GIRLS`), Pinguine (`pen`)
- `src/dn-fx.js` Übergänge: Silberglocke, Samtvorhang, Blütenblätter, Sektblasen, Tischtuch, Speisekarte, Messer, Wein, Kerze
- `src/dn-look.js` zeigt Figuren und Orte einzeln; `mb=N` in der Adresse begrenzt die Bilder für die Bewegungsunschärfe, `fast` schaltet sie ab

```
node render.mjs out/dinner 1440 0 1799 4 "&cut=dinner&mb=6"
```
