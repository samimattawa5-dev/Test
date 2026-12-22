#!/bin/bash
# Baut das fertige Video: Node, Python+numpy und ffmpeg nötig
set -e; cd "$(dirname "$0")"
[ -d node_modules ] || npm install
python3 audio.py
pids=(); for i in 0 1 2 3; do node render.js $i 4 & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
printf "file 'part%s.mp4'\n" 0 1 2 3 > parts.txt
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14.7:TP=-1.2:LRA=7,aresample=48000 -c:a aac -b:a 256k -movflags +faststart AchDeshalb_Kassenschlange_V1_Roger.mp4
