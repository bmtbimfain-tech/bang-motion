#!/usr/bin/env bash
# Gabungkan beberapa video MP4 babak (*-ep*.mp4 / babak-*.mp4) secara lossless
# tanpa render ulang menggunakan ffmpeg concat demuxer di Termux Android.

set -euo pipefail

SEARCH_DIR="/sdcard/Download"
PREFIX_FILTER=""
OUT_FILE=""
DRY_RUN=0

usage() {
  cat <<'EOF'
Pemakaian:
  bash scripts/merge-chapters.sh [opsi] [folder] [awalan] [output.mp4]

Opsi:
  --dir <folder>      Folder tempat file MP4 babak berada (default: /sdcard/Download)
  --prefix <awalan>   Filter awalan nama file opsional (mis. video-panjang)
  --out <berkas>      Path berkas MP4 hasil gabungan
  --dry-run           Tampilkan urutan file & perintah ffmpeg tanpa menulis MP4
  -h, --help          Tampilkan bantuan ini
EOF
}

POS_ARGS=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dir)
      [[ $# -ge 2 ]] || { echo "Error: --dir membutuhkan argumen folder." >&2; exit 2; }
      SEARCH_DIR="$2"
      shift 2
      ;;
    --prefix)
      [[ $# -ge 2 ]] || { echo "Error: --prefix membutuhkan argumen teks awalan." >&2; exit 2; }
      PREFIX_FILTER="$2"
      shift 2
      ;;
    --out)
      [[ $# -ge 2 ]] || { echo "Error: --out membutuhkan path berkas output." >&2; exit 2; }
      OUT_FILE="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --)
      shift
      while [[ $# -gt 0 ]]; do
        POS_ARGS+=("$1")
        shift
      done
      ;;
    -*)
      echo "Error: Opsi tidak dikenal: $1" >&2
      usage >&2
      exit 2
      ;;
    *)
      POS_ARGS+=("$1")
      shift
      ;;
  esac
done

if [[ ${#POS_ARGS[@]} -ge 1 && -n "${POS_ARGS[0]}" ]]; then
  SEARCH_DIR="${POS_ARGS[0]}"
fi
if [[ ${#POS_ARGS[@]} -ge 2 && -n "${POS_ARGS[1]}" ]]; then
  PREFIX_FILTER="${POS_ARGS[1]}"
fi
if [[ ${#POS_ARGS[@]} -ge 3 && -n "${POS_ARGS[2]}" ]]; then
  OUT_FILE="${POS_ARGS[2]}"
fi

if [[ ! -d "$SEARCH_DIR" ]]; then
  echo "Error: Folder tidak ditemukan: $SEARCH_DIR" >&2
  exit 1
fi

ABS_DIR="$(cd "$SEARCH_DIR" && pwd)"

if [[ "$DRY_RUN" -ne 1 ]] && ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg belum terpasang. Di Termux jalankan: pkg update && pkg install ffmpeg" >&2
  exit 1
fi

TMP_SORTED="$(mktemp)"
TMP_LIST="$(mktemp)"
cleanup() {
  rm -f "$TMP_SORTED" "$TMP_LIST"
}
trap cleanup EXIT

extract_chapter_num() {
  local base_low="$1"
  if [[ "$base_low" =~ (^|[^a-z0-9])ep[-_]?([0-9]+)([^0-9]|$) ]]; then
    printf '%d' "$((10#${BASH_REMATCH[2]}))"
  elif [[ "$base_low" =~ (^|[^a-z0-9])babak[-_]?([0-9]+)([^0-9]|$) ]]; then
    printf '%d' "$((10#${BASH_REMATCH[2]}))"
  else
    printf '999999'
  fi
}

PREFIX_LOW="${PREFIX_FILTER,,}"

while IFS= read -r -d '' file_path; do
  base="$(basename "$file_path")"
  base_low="${base,,}"

  if [[ "$base_low" == gabungan-*.mp4 || "$base_low" == *-full-*.mp4 ]]; then
    continue
  fi

  if [[ -n "$PREFIX_LOW" && "$base_low" != "$PREFIX_LOW"* ]]; then
    continue
  fi

  chap_num="$(extract_chapter_num "$base_low")"
  printf '%s\t%s\t%s\n' "$chap_num" "$base_low" "$file_path" >> "$TMP_SORTED"
done < <(find "$ABS_DIR" -maxdepth 1 -type f \( -iname '*-ep*.mp4' -o -iname 'babak-*.mp4' \) -print0)

SORTED_FILES=()
while IFS=$'\t' read -r _chap _base_low full_path; do
  [[ -n "$full_path" ]] && SORTED_FILES+=("$full_path")
done < <(LC_ALL=C sort -t $'\t' -k1,1n -k2,2 "$TMP_SORTED")

if [[ ${#SORTED_FILES[@]} -lt 2 ]]; then
  echo "Minimal perlu 2 file babak (*-ep*.mp4 atau babak-*.mp4) di $ABS_DIR." >&2
  if [[ -n "$PREFIX_FILTER" ]]; then
    echo "Filter awalan aktif: '$PREFIX_FILTER'" >&2
  fi
  echo "Ditemukan: ${#SORTED_FILES[@]} file yang cocok." >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
if [[ -z "$OUT_FILE" ]]; then
  if [[ -n "$PREFIX_FILTER" ]]; then
    SAFE_PREFIX="$(printf '%s' "$PREFIX_FILTER" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9._-]+/-/g; s/^-+|-+$//g')"
    OUT_FILE="$ABS_DIR/${SAFE_PREFIX:-video}-full-${STAMP}.mp4"
  else
    OUT_FILE="$ABS_DIR/gabungan-video-panjang-${STAMP}.mp4"
  fi
fi

: > "$TMP_LIST"
for f in "${SORTED_FILES[@]}"; do
  escaped="${f//\'/\'\\\'\'}"
  printf "file '%s'\n" "$escaped" >> "$TMP_LIST"
done

echo "Menemukan ${#SORTED_FILES[@]} berkas babak di $ABS_DIR:"
idx=1
for f in "${SORTED_FILES[@]}"; do
  echo "  [$idx] $(basename "$f")"
  idx=$((idx + 1))
done
echo "Target output: $OUT_FILE"

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "Daftar concat (dry-run):"
  cat "$TMP_LIST"
  echo "Perintah ffmpeg: ffmpeg -f concat -safe 0 -i \"$TMP_LIST\" -c copy -movflags +faststart \"$OUT_FILE\""
  exit 0
fi

ffmpeg -hide_banner -loglevel warning -stats -y \
  -f concat -safe 0 -i "$TMP_LIST" \
  -c copy -movflags +faststart "$OUT_FILE"

echo "Selesai. Video gabungan tersimpan di: $OUT_FILE"
