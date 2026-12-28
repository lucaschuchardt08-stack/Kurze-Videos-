#!/bin/bash
# bash werkzeuge/2d/start.sh /pfad/arbeitsordner [en] : Arbeitsordner für ein 2D-Video, mit "en" für den englischen Kanal
set -e
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; cd "$1"
cp "$D"/{flach.py,film2d.py,beispiel_drei_zahlen_karten.py,beispiel_drei_zahlen_anim.py} .; cp "$D"/../3d/{ton.py,fertig.sh,skript_beispiel.json} "$D"/stimme.py .; cp -r "$D"/karten .; [ "$2" = en ] && cp "$D"/englisch/stimme.py . ; [ "$2" = en ] && { cp "$D"/englisch/skript.json skript_beispiel.json; [ -f szenen.py ] || cp "$D"/englisch/szenen.py .; }; [ -f szenen.py ] || cp "$D"/beispiel_zittern/szenen.py .
# keine Musik, dafür hörbarer Whoosh beim Szenenwechsel (Wunsch des Nutzers)
sed -i 's|^while T<N/sr:|while False:|; s|,l\[.t0.\]-.25,.12)|,l["t0"]-.25,.45)|' ton.py
pip install --break-system-packages -q sherpa-onnx soundfile scipy numpy cairocffi praat-parselmouth geopandas pyogrio 2>/dev/null || true
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
[ -d sherpa-onnx-supertonic-3-tts-int8-2026-05-11 ] || { curl -fsSL -o a.tar.bz2 $B/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2; tar xjf a.tar.bz2; rm a.tar.bz2; }
[ -d sherpa-onnx-whisper-small ] || { curl -fsSL -o b.tar.bz2 $B/asr-models/sherpa-onnx-whisper-small.tar.bz2; tar xjf b.tar.bz2; rm b.tar.bz2; }
echo "bereit: $1"
