#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT_DIR="${OUT:-$DIR/out}"
mkdir -p "$OUT_DIR"
SCORE="$OUT_DIR/score_20s.wav"
if [ ! -f "$SCORE" ]; then
  python3 "$DIR/make_score_20s.py" "$SCORE"
fi
moodreel render video "$DIR" --fps 15 --size 1920x1080 --out "$OUT_DIR/video.mp4"
ffmpeg -y -v error -i "$OUT_DIR/video.mp4" -i "$SCORE" \
  -c:v copy -c:a aac -b:a 192k -shortest "$OUT_DIR/demo.mp4"
if [ -z "${OUT:-}" ]; then
  cp -f "$OUT_DIR/demo.mp4" "$DIR/../demo.mp4"
fi
