#!/bin/bash
# usage (from the repository root): bash feedback-sequel/scripts/render.sh <A|B|AS|BS> <""|V> <out.mp4>
# Picture from Remotion (silent), sound muxed with ffmpeg (no encoder-delay drift), then checked to be freshly written.
# The limiter leaves headroom for the AAC encoder, which otherwise overshoots the mix's -1.5 dBTP to above 0 on the drama's voices.
set -e
cut=$1; v=$2; out=$3; start=$(date +%s)
mkdir -p feedback-sequel/out
pic="feedback-sequel/out/picture.$cut$v.mp4"
npx remotion render feedback-sequel/src/index.tsx "Ep2$cut${v}Silent" "$pic" --public-dir=feedback-sequel/public --codec=h264 --crf=17 --muted --log=error
ffmpeg -v error -y -i "$pic" -i "feedback-sequel/public/audio/ep2$cut.wav" -map 0:v -map 1:a -c:v copy -af "alimiter=limit=0.75:attack=2:release=60:level=false" -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "$out"
m=$(stat -c %Y "$out"); [ "$m" -ge "$start" ] || { echo "STALE: $out was not written by this run"; exit 1; }
echo "OK $out $(stat -c '%s bytes, modified %y' "$out") $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")s"
