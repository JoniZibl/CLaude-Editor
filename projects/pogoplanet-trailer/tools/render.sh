#!/usr/bin/env bash
# Renders the trailer in all formats.
#   tools/render.sh draft            -> renders/draft-16x9.mp4, renders/draft-reel.mp4 (quick check)
#   tools/render.sh final            -> 1080p 16:9 + Reel
#   tools/render.sh 4k               -> 4K 16:9 + 4K Reel (same compositions, rendered at DPR 2)
# Run from anywhere; outputs land in projects/pogoplanet-trailer/renders/.
set -euo pipefail
P="$(cd "$(dirname "$0")/.." && pwd)"
MODE="${1:-draft}"
OUT="$P/renders"
mkdir -p "$OUT"

node "$P/tools/gen.mjs"

render() { # <dir> <out> [extra args…]
  local dir="$1" out="$2"; shift 2
  echo "== render $(basename "$dir") -> $(basename "$out")"
  (cd "$dir" && npx hyperframes render -o "$out" "$@")
}

# lift the mix to -14 LUFS (social standard) with a plain gain, keeping true peak <= -1 dBTP; video is copied
loudness() { # <file>
  local f="$1" m i tp g
  m=$(ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary)
  i=$(echo "$m" | awk '/ I:/{print $2}'); tp=$(echo "$m" | awk '/Peak:/{print $2}' | tail -1)
  g=$(python3 -c "print(round(max(0.0, min(-14.0-($i), -1.0-($tp))), 2))")
  echo "   loudness $i LUFS, peak $tp dBFS -> +$g dB"
  if [ "$g" != "0.0" ]; then
    ffmpeg -v error -y -i "$f" -c:v copy -af "volume=${g}dB" -c:a aac -b:a 256k -movflags +faststart "${f%.mp4}.tmp.mp4" && mv "${f%.mp4}.tmp.mp4" "$f"
  fi
}

case "$MODE" in
  draft)
    render "$P/compositions"      "$OUT/draft-16x9.mp4" -q draft
    render "$P/compositions-reel" "$OUT/draft-reel.mp4" -q draft ;;
  final)
    render "$P/compositions"      "$OUT/pogoplanet-trailer-16x9.mp4" -q delivery
    render "$P/compositions-reel" "$OUT/pogoplanet-trailer-reel.mp4" -q delivery
    loudness "$OUT/pogoplanet-trailer-16x9.mp4"; loudness "$OUT/pogoplanet-trailer-reel.mp4" ;;
  4k)
    render "$P/compositions"      "$OUT/pogoplanet-trailer-16x9-4k.mp4" -q delivery --resolution landscape-4k
    render "$P/compositions-reel" "$OUT/pogoplanet-trailer-reel-4k.mp4" -q delivery --resolution portrait-4k
    loudness "$OUT/pogoplanet-trailer-16x9-4k.mp4"; loudness "$OUT/pogoplanet-trailer-reel-4k.mp4" ;;
  *) echo "usage: $0 draft|final|4k" >&2; exit 2 ;;
esac
