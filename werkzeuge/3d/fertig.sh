#!/bin/bash
# bash fertig.sh ZIEL.mp4 : Szenen + Ton + Untertitel -> fertiges Video, dann Messwerte
set -e
n=$(ls s[0-9]*.mp4 | wc -l); for i in $(seq 0 $((n-1))); do echo "file s$i.mp4"; done > l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i mix.wav -map 0:v -map 1:a -vf "ass=cap.ass:fontsdir=/usr/share/fonts/truetype/google-fonts/ofl/opensans" -af "loudnorm=I=-14:TP=-1:LRA=9" -ar 48000 -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$1"
ffmpeg -y -loglevel error -i "$1" -vn -ac 1 fertig.wav
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv "$1"; ls -la "$1"; python3 stimme.py pruefen 2>/dev/null | grep -E "^(OK|PRÜFEN)"
