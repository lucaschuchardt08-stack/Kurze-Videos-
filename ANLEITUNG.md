# Kurzvideos: Bauanleitung

Format: 1080x1920, 30 fps, 15 bis 35 Sekunden, H.264 + AAC, unter 50 MB, Sprache Deutsch.

## Bauen
1. `pip install --break-system-packages cairocffi`. Schriften: Anton (Zahlen, Titel), Poppins (Text). Fehlt eine, eine andere fette Schrift nehmen.
2. `werkzeuge/beispiel_bild.py` (cairo -> ffmpeg) und `werkzeuge/beispiel_musik.py` (selbst erzeugte Musik, numpy) sind Vorlagen für die Technik, nicht für das Aussehen.
   - Probebilder: `python3 beispiel_bild.py still 1.8 6.5 ...`
   - Rendern: `python3 beispiel_bild.py r 0 435 p1.mp4` und `r 435 870 p2.mp4` parallel, dann mit dem concat demuxer (`-c:v copy`) verbinden und Ton mit `loudnorm=I=-14:TP=-1.5` dazu.
3. Text nur zwischen y=250 und y=1500, wichtige Dinge nicht ganz rechts (App-Knöpfe).
4. Vor dem Rendern Probebilder ansehen: nichts überlappt, nichts abgeschnitten, Umlaute stimmen.

## Inhalt
- Erste Sekunde: Frage oder Behauptung, die neugierig macht. Alle 2 bis 4 Sekunden etwas Neues. Am Ende Auflösung und ein Grund zu kommentieren.
- Jedes Video braucht eigene Idee, eigenes Bildkonzept, eigene Farben und eigene Musik. Keine umgefärbte Kopie.
- Zahlen und Fakten nachprüfen oder nachrechnen.

## Ablage
`videos/JJJJ-MM-TT-HHMM-thema.mp4`, danach Zeile in `THEMEN.md`.

## Trends
Vor jeder Themenwahl die neuesten Einträge in `TRENDS.md` lesen und dann selbst aktuell nachsehen. Trends, die in zwei Prüfungen hintereinander steigen, haben Vorrang.
Der Lauf um 11:45 Uhr trägt seine eigenen Funde ebenfalls oben in `TRENDS.md` ein (Datum, Uhrzeit, 5 bis 8 Trends, Quelle, steigend/stabil/fallend).
