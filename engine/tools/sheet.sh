#!/bin/bash
# usage: tools/sheet.sh <composition> <frames comma list> <out.jpg> [scale]
# Renders the given frames as stills (half scale default) and tiles them into one contact sheet.
set -e
COMP=$1; FR=$2; OUT=$3; SC=${4:-0.5}
D=$(mktemp -d -p /tmp sheetXXXX | tr -d .)
D=/tmp/sheet_$$; mkdir -p $D
(cd "$(dirname "$0")/../studio" && npx remotion render "$COMP" "$D" --frames="$FR" --image-format=jpeg --scale="$SC" --log=error >/dev/null)
N=$(ls "$D" | wc -l); C=$(( N < 4 ? N : 4 )); R=$(( (N + C - 1) / C ))
ffmpeg -loglevel error -y -pattern_type glob -i "$D/*.jpeg" -vf "scale=360:-1,tile=${C}x${R}:padding=4" -frames:v 1 "$OUT"
rm -rf "$D"; echo "$OUT ($N frames)"
