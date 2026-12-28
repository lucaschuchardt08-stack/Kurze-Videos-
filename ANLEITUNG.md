# Kurzvideos: Bauanleitung

Format: 1080x1920, 30 fps, 15 bis 35 Sekunden, H.264 + AAC, unter 50 MB, Sprache Deutsch.

## Stil beider Kanäle, deutsch und englisch (Wunsch des Nutzers seit 28.12.2026, gilt ab sofort)
**Flacher 2D-Erklärfilm mit Erzähler, OHNE vidIQ und ohne andere bezahlte KI.** Musterbeispiel: `werkzeuge/2d/beispiel_zittern/` (vor dem Bauen `film2d.py still` laufen lassen und ansehen). Weitere Vorlage für Karten und Zähler: `werkzeuge/2d/beispiel_drei_zahlen_*.py`. Für den englischen Kanal gilt genau derselbe Stil mit englischer Stimme und englischem Text (`start.sh ORDNER en`, Muster in `werkzeuge/2d/englisch/`), Maße in Meilen, Fuß und Fahrenheit.
- Einfache Formen ohne Umrisse, dunkler Hintergrund mit weichem Lichtschein, warme Farben, gelbe Akzente. Figuren mit Gesicht und Gestik, Gegenstände groß und sofort erkennbar.
- Inhalt wie die fünf Videos vom 28. bis 30.12.: Frage oder Behauptung in den ersten 2 Sekunden, "Warum"-Fragen, Selbsttests, verblüffende Zahlen- und Größenvergleiche, Wortherkunft. 24 bis 34 Sekunden, 6 bis 9 Szenen, jede mit eigener Bewegung. Am Ende eine Frage an die Zuschauer, letztes Bild wie das erste (Schleife).
- Text oben, höchstens 4 Wörter pro Einblendung, weiß; die wichtigste Zahl groß in Gelb (`titel(..., zahl=True)`). Dazu die mitlaufenden Untertitel bei y=1370. Motiv zwischen y=370 und y=1300, Köpfe nie hinter der Überschrift.
- **Ton: nur Stimme und ein Whoosh beim Szenenwechsel, keine Musik.**
- **Stimme energiegeladen** (Wunsch des Nutzers vom 28.12.2026): `stimme.py` aus `werkzeuge/2d` nutzt dafür Sprecher 5 und wählt die lebhafteste verständliche Aufnahme. Kurze, direkte Sätze schreiben, den Zuschauer ansprechen und in `sprich` mit Ausrufezeichen betonen, vor allem im ersten Satz. Pausen kurz halten (0.1 bis 0.2).
- Karten und Größenvergleiche immer maßstabsgetreu (`karten/`, flächentreue Projektion). Zahlen im Bild müssen zum Gesprochenen passen.
- Echte Fotos nur, wenn sie nachweislich gemeinfrei sind; KI-Bilder nie als echte Fotos ausgeben.

## 2D bauen
1. `bash werkzeuge/2d/start.sh /home/claude/arbeit1` (deutsch) oder `... /home/claude/arbeit1 en` (englisch)
2. `skript.json` schreiben, `python3 stimme.py`. "10 mal" statt "zehnmal" bei der Spracherkennung ist kein Fehler.
3. `szenen.py` neu schreiben: `def szene(i,x,t,d)`. `flach.py` liefert Figur, Hand, Geldschein, Thermometer, Stoppuhr, Schein, Wärmewellen, Titel. Für jedes Thema eigene Motive dazu zeichnen, keine umgefärbte Kopie.
4. `python3 film2d.py still`, `uebersicht.png` ansehen und verbessern, bis alles stimmt.
5. `python3 film2d.py render`, `python3 ton.py 96 0 1`, `bash fertig.sh ZIEL.mp4`. Danach Bilder aus dem fertigen Video ansehen.

## Früherer 3D-Stil (seit 28.12.2026 auf keinem Kanal mehr verwendet, nur auf ausdrücklichen Wunsch)
**3D-Faktenvideo mit Erzähler.** Musterbeispiel: `videos/2026-12-27-1600-schiffe-unten-rot.mp4`, vor dem Bauen Bilder daraus ansehen.
- Eine verblüffende Frage ("Warum ist X so?"), die in 20 bis 30 Sekunden erklärt wird: Technik, Natur, Bauwerke, Alltag, Tiere, Weltall, Geschichte von Erfindungen.
- Echte 3D-Welt mit Licht, Schatten, Dunst und langsamer Kamerafahrt. 7 bis 9 Szenen, pro Satz eine: Totale, Nahaufnahme, Schnittbild, Vorher/Nachher.
- Erzählerstimme, dazu große weiße Untertitel mit schwarzem Rand, 1 bis 4 Wörter gleichzeitig. Keine Kästen, keine Emojis, keine Zahlentafeln.
- Letzter Satz führt in den ersten zurück, sodass das Video als Schleife läuft.
- **Ton, vom Nutzer zweimal korrigiert:** Stimme sehr gut hörbar und klar, KEIN Rauschen. Keine Meeres-, Wind- oder Rauschgeräusche im Hintergrund, Musik leise.

## 3D bauen
1. `bash werkzeuge/3d/start.sh /home/claude/arbeit1` (pro Video ein eigener Ordner; dauert etwa 2 bis 4 Minuten, danach die großen Ordner einfach kopieren). Falls `playwright` keinen Browser findet: `playwright install chromium`.
2. `skript.json` schreiben (Muster: `skript_beispiel.json`), dann `python3 stimme.py`. Zahlen in `sprich` ausschreiben. Jede Zeile muss 1.00 erreichen, sonst Satz umformulieren. Gesamtlänge 18 bis 30 s.
3. `world.js` für das neue Thema schreiben. Das Schiffsvideo ist das Beispiel: Rauschfunktionen, Himmel, Wasser mit Schnittkante, Unterwasser, Dunst, Rauch, Texturen (`cv`, `grime`), Materialien (`std` mit eigenem Shader) dürfen übernommen werden. Modelle, Szenen, Farben und Ort müssen neu sein. Schnittstelle steht oben in `film.py`; Szenenzeiten kommen aus `lines.json`.
4. `python3 film.py still ...` mit einem Bild pro Szene, ansehen und verbessern, bis alles stimmt: Hauptmotiv groß und sofort erkennbar, nichts durchdringt sich, keine leeren Flächen. Mitte bis y=1300 für das Motiv, Untertitel stehen bei y=1370.
5. Zwei Aufrufe parallel, zum Beispiel `film.py render 0 2 4 6` und `film.py render 1 3 5 7` (zusammen etwa 6 bis 9 Minuten).
6. `python3 ton.py TEMPO TON FOLGE` mit anderen Werten als in den letzten Videos; mindestens 18 dB Abstand.
7. `bash fertig.sh ZIEL.mp4`. Alle Zeilen müssen "OK" zeigen. Danach Bilder aus dem fertigen Video ansehen.

## Ersatz, nur wenn 3D technisch nicht läuft
`werkzeuge/beispiel_bild.py` (cairo, `pip install --break-system-packages cairocffi`) und `werkzeuge/beispiel_musik.py`. Text nur zwischen y=250 und y=1500. Dem Nutzer sagen, dass Ersatz genommen wurde.

## Inhalt
- Erste Sekunde: Frage oder Behauptung, die neugierig macht. Alle 2 bis 4 Sekunden etwas Neues.
- Der Stil bleibt gleich, aber Thema, Modelle, Farben und Musik sind jedes Mal neu. Keine umgefärbte Kopie. Keine Modelle, Texte oder Themen anderer Kanäle nachbauen.
- Zahlen und Fakten nachprüfen oder nachrechnen.

## Ablage
`videos/JJJJ-MM-TT-HHMM-thema.mp4`, danach Zeile in `THEMEN.md`.

## Trends
Vor jeder Themenwahl die neuesten Einträge in `TRENDS.md` lesen und dann selbst aktuell nachsehen. Trends, die in zwei Prüfungen hintereinander steigen, haben Vorrang.
Der Lauf um 11:45 Uhr trägt seine eigenen Funde ebenfalls oben in `TRENDS.md` ein (Datum, Uhrzeit, 5 bis 8 Trends, Quelle, steigend/stabil/fallend).
