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

case "$MODE" in
  draft)
    render "$P/compositions"      "$OUT/draft-16x9.mp4" -q draft
    render "$P/compositions-reel" "$OUT/draft-reel.mp4" -q draft ;;
  final)
    render "$P/compositions"      "$OUT/pogoplanet-trailer-16x9.mp4" -q delivery
    render "$P/compositions-reel" "$OUT/pogoplanet-trailer-reel.mp4" -q delivery ;;
  4k)
    render "$P/compositions"      "$OUT/pogoplanet-trailer-16x9-4k.mp4" -q delivery --resolution landscape-4k
    render "$P/compositions-reel" "$OUT/pogoplanet-trailer-reel-4k.mp4" -q delivery --resolution portrait-4k ;;
  *) echo "usage: $0 draft|final|4k" >&2; exit 2 ;;
esac
