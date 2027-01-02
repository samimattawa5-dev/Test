#!/bin/bash
# encode.sh <frames-dir> <frames> <sound.wav> <out-name> [video kbit]  writes <out-name>-ton.mp4 and <out-name>-ohne-ton.mp4 for phones (level 4.0, bt709). HQ=1: full size of the frames, constant quality (about 70 MB a minute), this is the sharp one
set -e; [ $# -ge 4 ] || { sed -n 2p "$0"; exit 1; }; K=${5:-2250}; L=$(mktemp -u); trap 'rm -f "$L"*' EXIT
VF="scale=1080:810:flags=lanczos:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p"
C="-c:v libx264 -profile:v high -level 4.0 -preset medium -b:v ${K}k -maxrate $((K*17/10))k -bufsize $((K*3))k -g 60 -refs 3 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -passlogfile $L -threads 4"
if [ -n "$HQ" ]; then
  ffmpeg -v error -y -framerate 30 -i "$1/f%04d.jpg" -i "$3" -map 0:v -map 1:a -frames:v "$2" -vf "${VF/1080:810/iw:ih}" -c:v libx264 -profile:v high -level 4.0 -preset slow -crf ${CRF:-22} -maxrate 20000k -bufsize 25000k -g 60 -bf 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -threads 4 -c:a aac -b:a 256k -ar 44100 -ac 2 -movflags +faststart -brand mp42 "$4-ton.mp4"
else
  ffmpeg -v error -y -framerate 30 -i "$1/f%04d.jpg" -frames:v "$2" -vf "$VF" $C -pass 1 -an -f null -
  ffmpeg -v error -y -framerate 30 -i "$1/f%04d.jpg" -i "$3" -map 0:v -map 1:a -frames:v "$2" -vf "$VF" $C -pass 2 -c:a aac -b:a 160k -ar 44100 -ac 2 -movflags +faststart -brand mp42 "$4-ton.mp4"
fi
ffmpeg -v error -y -i "$4-ton.mp4" -map 0:v -c copy -an -movflags +faststart -brand mp42 "$4-ohne-ton.mp4"
for f in "$4-ton.mp4" "$4-ohne-ton.mp4"; do ffmpeg -v error -xerror -i "$f" -f null - && ls -la "$f" | awk '{print "ok", $5, $9}'; done
