---
name: spotlight-erklaerer
description: EXPERIMENTELL, eigenstaendig. Baut ein Erklaervideo im "Spotlight-Figur"-Stil (eine weisse Figur im Lichtkegel, Icon-Vignetten, Kinetic-Typo) aus Skript + Sprecheraufnahme. Nur auf ausdrueckliche Anforderung nutzen; nie mit anderen Skills oder Stilen mischen.
---

# Spotlight-Erklaerer (Experiment, Stand 11.12.2026)

Abgeleitet aus einem Referenzvideo (68,5 s, 1024x576, TikTok-Erklaervideo zu ADHS). Analysiert wurde NUR das Bild (Kontaktbogen alle 2 s). Ton und Sprechtext wurden nicht transkribiert (kein Whisper-Modell verfuegbar) - Tempo/Schnitt auf die Sprecheraufnahme daher aus dem eigenen Audio ableiten.

## Die Methode (beobachtet)
1. **Eine Hauptfigur**: weisse Silhouette (Kopf + Schulter) steht fast immer mittig im Lichtkegel von oben. Sie ist der feste Anker; alles andere kommt und geht um sie herum.
2. **Look**: fast schwarzer Hintergrund (Graustufen), weiche Bokeh-Staubpartikel, Vignette. Nur Schwarz/Weiss/Grau, Glow-Effekte auf den wichtigsten Elementen. KEINE Fotos, keine Farben.
3. **Pro Sprechsatz ein Bildgedanke**: ein Wort/Label oder ein kleines Icon-Vignette (Tafel/Stuhl+Schreibtisch, Bildschirm, Balken, Countdown 00..10, Waage, Haus/Raster, Kurve, System-A/System-B-Kaesten, Sprechblasen).
4. **Kinetic-Typo nur fuer Schluesselwoerter**: grosse fette Sans-Serif (z. B. "ADHS", "LIEBT") oben im Bild mit Glow/Lichtstrahlen; kleine Label-Chips (Rahmen, kleines Haekchen) fuer Nebenbegriffe wie "INTERESSE", "ROUTINE", "DIAGNOSE".
5. **Rhythmus**: ca. alle 2-4 s ein neues Element; vorherige Elemente blenden aus oder rutschen an den Rand. Figur pulsiert/leuchtet bei emotionalen Punkten (Glow-Burst).
6. **Abschluss**: ein einziges grosses Schlusswort mit Strahlen-Glow, Figur darunter.
7. **Format/Branding**: Querformat in der Referenz (16:9), TikTok-Logo + Handle unten rechts im Original (NICHT uebernehmen, eigenes Branding nutzen).

## Produktion (ffmpeg/Python, ohne Zusatzkosten)
- Eingaben: fertiges Skript, Sprecheraufnahme (Original-Ton behalten), bereitgestellte Bilder. Bilder wenn moeglich in den Stil einpassen: Graustufen, Kontrast, Vignette; nie neue Bilder kaufen/generieren.
- Zeitplan aus dem Audio: Satzgrenzen (silencedetect) -> je Satz ein Element.
- Bauweise: 1080x1920 oder 1920x1080 (vorher festlegen), Hintergrund = dunkler Verlauf + Partikel, Lichtkegel als halbtransparentes Dreieck mit Blur, Figur als PNG, Elemente als Overlays mit Ein-/Ausblendung (fade 0,2 s, leichter Zoom).
- Arabische/deutsche Schrift: Text mit PIL (raqm) rendern.
- Letzten Frame pruefen, Ende nicht abschneiden.

## Regeln
- Eigenstaendig: keine Teile anderer Skills, keine alte Motion Engine/Komposition.
- Keine Stilmischung (kein Farbstil, keine Foto-Collage ausser eingepassten Pflichtbildern).
- Nichts veroeffentlichen; Vorschau nur lokal, Freigabe durch den Nutzer.
