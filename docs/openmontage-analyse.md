# OpenMontage – Analyse für das Tagesakte-Produktionssystem

Stand: 08.12.2026 · Geprüfter Commit: `4b5c6d9` (OpenMontageInc/OpenMontage, main)
Methode: Repo nur geklont und gelesen. Nichts installiert, nichts ausgeführt, keine API-Aufrufe.

> **Wichtige Einschränkung:** Das Tagesakte-System (Code, Skills, Hardware) ist in dieser Sitzung nicht erreichbar
> (Repo `Test` enthält nur eine README, kein Rechner verbunden). Der Vergleich in Abschnitt 4 stützt sich daher nur auf
> das, was bekannt ist: Remotion-basiert, Silhouetten-Szenen, eigene Sprecheraufnahmen. Hardware-Aussagen sind Bedingungen, keine Prüfung.

---

## 1. Projektanalyse

### Architektur
- **Agent-first**: Kein Python-Orchestrator. Der KI-Agent liest YAML-Pipelines (`pipeline_defs/`, 13 Stück) und Markdown-Skills (`skills/`), ruft Python-Tools auf (138 Tool-Klassen in `tools/`) und schreibt Artefakte (brief → script → scene_plan → assets → edit → compose → publish), validiert gegen JSON-Schemas.
- **Render-Runtimes**: Remotion 4.0.484 (React), HyperFrames (HTML/GSAP, npm-Paket von HeyGen), FFmpeg.
- **Backlot**: lokales Storyboard-Dashboard (FastAPI, nur 127.0.0.1) mit Freigabe-Gates pro Szene.
- **Budget-Tracker**: estimate → reserve → reconcile; Standard `mode: warn`, `total_usd: 10`.
- Voraussetzungen: Python 3.11, Node ≥ 22.23.4, FFmpeg.

### Kostenlos / lokal / kostenpflichtig

| Kategorie | Kostenlos & lokal (CPU) | Lokal, aber GPU nötig | Kostenpflichtig (API) |
|---|---|---|---|
| Analyse | Szenenschnitt-Erkennung, Frame-Sampling, Audio-Energie, Visual-QA, Composition-Validator (alle FFmpeg) · Transkription faster-whisper | `video_understand` (transformers/torch) | Azure/Mistral/DashScope STT |
| Stimme | Piper TTS | – | ElevenLabs, Google, OpenAI, Azure u. v. m. |
| Bilder | Archiv/Stock (s. u.) | SDXL lokal (~8 GB VRAM), ComfyUI | Flux/BFL, Imagen, Ideogram, Recraft, fal, Replicate … |
| Video-Generierung | – | Wan (~12 GB), LTX (~12 GB), Hunyuan (~14 GB) | Kling, Veo, Sora, Runway, Seedance, MiniCut … |
| Archiv/Stock | Archive.org, NASA, Wikimedia, Library of Congress, NARA, NOAA, ESA, JAXA, Openverse; Pexels/Pixabay/Unsplash (kostenloser Key) | – | – |
| Grafik/3D | Remotion, HyperFrames, D3/TopoJSON-Karten, three.js, Blender | – | Tripo/Hunyuan-3D über Atlas/fal |
| Karten-Kacheln | Vektorkarten (D3) | – | Esri/CARTO-Tiles (Nutzungsbedingungen prüfen) |

### Implementiert vs. nur beschrieben
- **Real implementiert:** die FFmpeg-Analyse-Tools, Transkription, Archiv-Adapter mit Lizenzfeld, Remotion-Komponenten (TextCard, HeroTitle, StatCard, Charts, KPI-Grid, AnimeScene mit Partikeln/Kamerafahrt, Captions), Composition-Validator, Budget-Tracker, Backlot.
- **Nur als Anleitung (Skill-Text), keine fertige Komponente:** Globus-Intro („stretch“, muss selbst gebaut werden), viele HyperFrames-Kartentypen („hand-author“), Hook/Story-Bewertung (macht das LLM).
- **Auffällig:** `d3-geo`, `topojson-client`, `world-atlas` stehen in `remotion-composer/package.json`, werden im Remotion-Code aber **nicht verwendet**. Karten existieren nur auf der HyperFrames-Seite.

### Kompatibilität mit unserem Remotion-System
- Gleiche Technologie (Remotion 4, React 18, TypeScript) → Komponenten und Ideen sind direkt übertragbar.
- OpenMontage ist aber ein **eigenes Gesamtsystem** mit eigenen Regeln (`AGENT_GUIDE.md`, „Rule Zero: alle Produktion über Pipeline“). Als Ganzes kollidiert es mit unseren Produktionsregeln.
- Hardware: Alles Wichtige für uns läuft auf CPU. GPU-Funktionen erst ab 8–14 GB VRAM sinnvoll.

---

## 2. Videoanalyse – was ist technisch möglich?

| Aspekt | Messbar (objektiv) | Nur Interpretation (LLM) | Braucht echte Zuschauerdaten |
|---|---|---|---|
| Hook | Text/Bild der ersten 0–3 s, erster Schnitt, Lautstärke-Peak | Hook-Typ, Wirkung | Ob er hält (3-s-Retention) |
| Rehooks | Schnittdichte, Audio-Spitzen, Textwechsel über Zeit | „Open Loops“ im Skript | Ob sie Absprünge verhindern |
| Story Arc / Spannung | Transkript-Struktur, Satzlänge, Wörter/Min | Arc, Spannungsbogen | – |
| Pacing / Szenenwechsel | **Schnitte, Shot-Längen, Pacing-Klasse, Bewegung (Optical Flow)** | – | – |
| Visuelle Gestaltung | Keyframes, Farb-/Bewegungsdaten | Stil, Bildsprache | – |
| Stimme / Sound | Lautheit, Energieverlauf, Sprechtempo | Stimmcharakter, Musikwahl | – |
| Payoff / CTA | Position & Text am Ende | Qualität | Klick-/Folgerate |
| **Schwachstellen / Absprungpunkte** | nur Vermutungen | Hypothesen | **Ja – nur Retention-Kurve aus YouTube Studio / TikTok / Instagram Insights** |

- Öffentliche Metadaten (Views, Likes) holt `video_downloader` via yt-dlp – **keine Retention**.
- `skills/creative/short-form.md` enthält eine Retention-Tabelle („85 %+ = 2,8x Views“) **ohne Quellenangabe** → nicht als Regel übernehmen.
- Download von TikTok/Instagram via yt-dlp kann deren Nutzungsbedingungen verletzen → nur zur internen Analyse, nie Material weiterverwenden.

---

## 3. Verbesserungsmöglichkeiten unserer Produktion

| Wunsch | Was OpenMontage bietet | Bewertung |
|---|---|---|
| Realistische historische Szenen | Nur über KI-Bildgenerierung (bezahlt oder lokale GPU) | Teuer/riskant (historische Fehler). Besser: echtes Archivmaterial + Kamerafahrt |
| Cinematic Motion Graphics | HyperFrames/GSAP-Katalog (Kinetic Type, Lower Thirds, News, Maps); Remotion-Basics | Gute Vorlagen; HyperFrames wäre zweite Runtime |
| 3D-Globus & Karten | Anleitung Vektor-Karten (D3) + MapLibre-Globus; keine fertige Remotion-Komponente | **Idee übernehmen, selbst in Remotion bauen** (d3-geo, orthografische Projektion) |
| Kamerafahrten & Übergänge | Ken Burns, `@remotion/transitions`, Cinematic-Skill (Shot-Längen, Murch-Regel), three.js/Blender | Ken Burns/Parallax sofort nutzbar; 3D aufwendig |
| Sync mit Sprecheraufnahme | faster-whisper Wort-Zeitstempel → Captions und Szenen-Timing | **Sehr nützlich, kostenlos, lokal** |
| Archivmaterial | Adapter für LoC, NARA, Wikimedia, NASA, Archive.org mit Lizenzfeld | **Sehr nützlich.** Achtung: Archive.org-Fallback „verify per item“; Behauptung „keine Attribution nötig“ stimmt nicht pauschal |
| Automatische QA | Composition-Validator (fehlende Assets, Audio/Video-Längen), Visual-QA (Frames, Audio-Pegel), Loudness-Ziele, Reviewer-Skill | **Nützlich, einfach nachzubauen** |
| Schneller bei höherer Qualität | Sample-first (10–15 s Probe), Storyboard-Freigabe vor Render | Prozess-Idee übernehmen |

---

## 4. Vergleich mit Tagesakte

**Bereits vorhanden (bekannt):** Remotion-Rendering, eigene Sprecheraufnahmen, Produktionsregeln/Skills.

**Was OpenMontage besser lösen könnte:** Wort-genaue Synchronisierung, strukturierte Referenz-Analyse, Archiv-Recherche mit Lizenz-Protokoll, Pre-Render-QA.

**Was uns wahrscheinlich fehlt:** Globus/Karten-Komponente, Archiv-Bild statt Silhouette, messbare Pacing-Analyse, automatische QA.

**Übernehmen/adaptieren (als eigene, neu geschriebene Skills):**
1. Referenz-Analyse (lokaler Teil: Szenen, Shot-Längen, Transkript, Audio-Energie)
2. Wort-Sync aus Sprecheraufnahme
3. Pre-Render-QA
4. Archiv-Recherche mit Lizenz-Log
5. Globus/Karten-Komponente für Remotion

**Unnötig/redundant:** Avatar/Talking-Head, Lip-Sync, Lokalisierung/Dubbing, Podcast, Screen-Demo, Character-Animation, Piper (wir haben echte Stimme), die meisten bezahlten Provider, die komplette Agent-Orchestrierung (kollidiert mit unseren Regeln), Backlot (nett, aber nicht nötig).

### Kosten, Abhängigkeiten, Lizenz, Sicherheit
- **Lizenz AGPL-3.0:** Code oder Skill-Texte wörtlich übernehmen → unser System würde AGPL-pflichtig (bei Weitergabe/Netz-Bereitstellung). **Ideen nachbauen in eigenem Code ist frei.** Fertige Videos sind nicht betroffen. Vendored Skills (`.agents/skills`, z. B. HeyGen HyperFrames) haben eigene Lizenzen.
- **Kosten:** Nur mit API-Keys. Ohne `.env` keine bezahlten Aufrufe möglich. Standard-Budget ist „warn“, nicht „cap“.
- **Abhängigkeiten:** Python-Pakete nur mit `>=` (nicht gepinnt), `npx --yes hyperframes` lädt immer die neueste Version (Supply-Chain-Risiko), yt-dlp, MapLibre/CDN, Esri/CARTO-Tiles.
- **Agent-Hijacking:** `CLAUDE.md`/`AGENTS.md` des Repos befehlen „MANDATORY: lies AGENT_GUIDE.md vor jeder Antwort“; `.claude/skills` und `.claude/commands` werden automatisch geladen. **Niemals in den Tagesakte-Ordner klonen oder Claude Code darin öffnen.**
- **Positiv:** Keine Telemetrie gefunden; Backlot nur auf 127.0.0.1 mit TrustedHost.
- **Sehr aktive Entwicklung** (Commit am Prüftag) → auf Commit `4b5c6d9` pinnen.

---

## 5. Empfehlungen & isolierte Tests

Grundprinzip: **Nicht OpenMontage installieren, sondern 5 Ideen in eigenem Code nachbauen.** Vermeidet AGPL, Supply-Chain-Risiko und Regelkonflikte. Die nützlichen Tools sind dünne FFmpeg/whisper-Wrapper.

| Prio | Funktion | Nutzen | Isolierter Test | Kosten |
|---|---|---|---|---|
| 1 | Wort-Sync (faster-whisper) | Captions & Schnitte exakt auf Stimme, weniger Handarbeit | 1 vorhandene Sprecheraufnahme → Wort-Zeitstempel-JSON, mit Hand-Timing vergleichen | 0 € |
| 2 | Referenz-/Eigenanalyse (Schnitte, Shot-Länge, WPM, Hook 0–3 s) | Messbares Pacing statt Bauchgefühl | 3 eigene Videos + 3 Vergleichs-Shorts; danach mit eigener Retention-Kurve (YouTube Studio) abgleichen | 0 € |
| 3 | Pre-Render-QA | Weniger Fehlrender | Script prüft Assets, Audio/Video-Länge, Lautheit (−14 LUFS), Kontaktbogen | 0 € |
| 4 | Archiv-Recherche + Lizenz-Log | Echte historische Bilder statt Silhouetten, rechtssicher | Nur Suche (LoC, Wikimedia, NARA) für 1 Folge, Lizenzen manuell prüfen | 0 € |
| 5 | Globus/Karten-Komponente in Remotion (d3-geo) | Cinematic Geo-Szenen | Prototyp in separatem Remotion-Projekt, 1 Szene (Globus dreht → Zoom auf Land) | 0 € |
| später | HyperFrames, lokale KI-Bilder | Mehr Motion Graphics / Szenen | Nur bei Bedarf, GPU ≥ 12 GB | 0 € / Strom |

Testumgebung: eigener Ordner außerhalb Tagesakte, eigene venv, **keine `.env`**, nichts aus OpenMontage ausführen, Ergebnisse nur als Dateien.

### Offen (für die Freigabe nötig)
- Wo liegt das Tagesakte-System? (Rechner verbinden oder Repo hinzufügen)
- Hardware: GPU/VRAM, RAM, Betriebssystem?
- Zugriff auf eigene Retention-Daten (YouTube Studio / TikTok)?
