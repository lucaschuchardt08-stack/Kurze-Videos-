#!/bin/bash
# Aufruf: bash start.sh /pfad/arbeitsordner   (legt Arbeitsordner mit allem Nötigen an)
set -e
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; cd "$1"
cp "$D"/{stimme.py,ton.py,film.py,fertig.sh,skript_beispiel.json} .; cp "$D"/beispiel_schiff/index.html .; [ -f world.js ] || cp "$D"/beispiel_schiff/world.js .
pip install --break-system-packages -q sherpa-onnx soundfile scipy numpy playwright 2>/dev/null || true
[ -d node_modules/three ] || { npm init -y >/dev/null; npm i --silent three@0.188; }
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
[ -d sherpa-onnx-supertonic-3-tts-int8-2026-05-11 ] || { curl -fsSL -o a.tar.bz2 $B/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2; tar xjf a.tar.bz2; rm a.tar.bz2; }
[ -d sherpa-onnx-whisper-small ] || { curl -fsSL -o b.tar.bz2 $B/asr-models/sherpa-onnx-whisper-small.tar.bz2; tar xjf b.tar.bz2; rm b.tar.bz2; }
echo "bereit: $1"
