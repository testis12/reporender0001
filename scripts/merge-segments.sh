#!/usr/bin/env bash
# Menggabung segmen render (tanpa audio) lalu memasang VO utuh sekali jalan.
# Audio di-pad (apad) sampai durasi manifest, BUKAN -shortest, supaya
# closing card tidak terpotong bila VO lebih pendek dari video.
#
# Pakai: scripts/merge-segments.sh <folder-segmen> <file-vo> <durasi-detik> <output.mp4> [lebar] [tinggi] [fps]
set -euo pipefail

SEG_DIR="${1:?folder segmen wajib diisi}"
VO="${2:?file VO wajib diisi}"
DURASI="${3:?durasi total detik wajib diisi}"
OUTPUT="${4:?output mp4 wajib diisi}"
LEBAR="${5:-1080}"
TINGGI="${6:-1920}"
FPS="${7:-30}"

[ -d "$SEG_DIR" ] || { echo "folder segmen tidak ada: $SEG_DIR" >&2; exit 1; }
[ -f "$VO" ] || { echo "file VO tidak ada: $VO" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg tidak ditemukan" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe tidak ditemukan" >&2; exit 1; }

# Rekursif: artifact segmen bisa mendarat bersarang (segments/segments/*.mp4).
mapfile -t SEGMEN < <(find "$SEG_DIR" -name 'segment-*.mp4' | LC_ALL=C sort)
[ "${#SEGMEN[@]}" -ge 1 ] || { echo "tidak ada segment-*.mp4 di $SEG_DIR" >&2; exit 1; }
echo "menggabung ${#SEGMEN[@]} segmen:"
printf '  %s\n' "${SEGMEN[@]}"

mkdir -p "$(dirname "$OUTPUT")"
KERJA="$(mktemp -d)"
trap 'rm -rf "$KERJA"' EXIT

: > "$KERJA/daftar.txt"
for f in "${SEGMEN[@]}"; do
  mutlak="$(cd "$(dirname "$f")" && pwd)/$(basename "$f")"
  printf "file '%s'\n" "${mutlak//\'/\'\\\'\'}" >> "$KERJA/daftar.txt"
done

# Segmen dibuat renderer yang sama (codec/resolusi/fps identik) -> stream copy aman.
ffmpeg -y -v error -f concat -safe 0 -i "$KERJA/daftar.txt" -c copy "$KERJA/bisu.mp4"

ffmpeg -y -v error -i "$KERJA/bisu.mp4" -i "$VO" \
  -filter_complex "[1:a]apad=whole_dur=${DURASI}[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k \
  -t "$DURASI" -movflags +faststart "$OUTPUT"
echo "final -> $OUTPUT"

# ---------- verifikasi ffprobe ----------
probe() { ffprobe -v error -select_streams "$1" -show_entries "$2" -of csv=p=0 "$OUTPUT"; }
W="$(probe v:0 stream=width)"
H="$(probe v:0 stream=height)"
RATE="$(probe v:0 stream=avg_frame_rate)"
ACODEC="$(probe a:0 stream=codec_name)"
DUR_OUT="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUTPUT")"
FPS_OUT="$(awk -v r="$RATE" 'BEGIN { split(r, a, "/"); print (a[2] ? a[1] / a[2] : a[1]) }')"

echo "ffprobe: ${W}x${H} fps=${FPS_OUT} durasi=${DUR_OUT}s audio=${ACODEC:-tidak-ada}"
gagal=0
[ "$W" = "$LEBAR" ] && [ "$H" = "$TINGGI" ] || { echo "GAGAL: dimensi ${W}x${H}, harus ${LEBAR}x${TINGGI}" >&2; gagal=1; }
awk -v a="$FPS_OUT" -v b="$FPS" 'BEGIN { exit !(a - b < 0.01 && b - a < 0.01) }' \
  || { echo "GAGAL: fps ${FPS_OUT}, harus ${FPS}" >&2; gagal=1; }
awk -v a="$DUR_OUT" -v b="$DURASI" 'BEGIN { d = a - b; if (d < 0) d = -d; exit !(d <= 0.2) }' \
  || { echo "GAGAL: durasi ${DUR_OUT}s, harus ±${DURASI}s" >&2; gagal=1; }
[ "$ACODEC" = "aac" ] || { echo "GAGAL: audio harus AAC, dapat '${ACODEC}'" >&2; gagal=1; }
[ "$gagal" -eq 0 ] || exit 1
echo "verifikasi lolos: ${LEBAR}x${TINGGI}, ${FPS} fps, durasi ${DUR_OUT}s, audio AAC"
