#!/usr/bin/env bash
# Pasang font kit di runner GitHub Actions.
#
# File font biner tidak disimpan di repo ini. Workflow memasang paket font
# Ubuntu (Montserrat + JetBrains Mono, lisensi OFL), lalu menyalin file yang
# dibutuhkan dunia.js ke kit/fonts/ dengan nama persis yang dicari mesin:
#   Montserrat-Bold.ttf, Montserrat-ExtraBold.ttf, JetBrainsMono-Regular.ttf
# Ekstensi tujuan selalu .ttf; browser membaca format font dari isinya,
# jadi file sumber .otf dari paket Ubuntu tetap bisa dipakai.
set -euo pipefail

mkdir -p kit/fonts

butuh=0
for f in Montserrat-Bold.ttf Montserrat-ExtraBold.ttf JetBrainsMono-Regular.ttf; do
  [ -s "kit/fonts/$f" ] || butuh=1
done
if [ "$butuh" -eq 0 ]; then
  echo "font kit sudah ada, lewati pemasangan"
  exit 0
fi

sudo apt-get update -qq
sudo apt-get install -y -qq fonts-montserrat fonts-jetbrains-mono

salin_font() {
  # $1 = nama tujuan di kit/fonts, sisa argumen = pola nama file sumber
  local tujuan="$1"; shift
  local pola sumber=""
  for pola in "$@"; do
    sumber="$(find /usr/share/fonts -type f -iname "$pola" 2>/dev/null | sort | head -n 1)"
    [ -n "$sumber" ] && break
  done
  if [ -z "$sumber" ]; then
    echo "::error::font sumber untuk $tujuan tidak ditemukan (pola: $*)"
    find /usr/share/fonts -type f \( -iname '*montserrat*' -o -iname '*jetbrains*' \) | sort || true
    exit 1
  fi
  cp "$sumber" "kit/fonts/$tujuan"
  echo "font: $sumber -> kit/fonts/$tujuan"
}

salin_font Montserrat-Bold.ttf 'Montserrat-Bold.ttf' 'Montserrat-Bold.otf'
salin_font Montserrat-ExtraBold.ttf 'Montserrat-ExtraBold.ttf' 'Montserrat-ExtraBold.otf'
salin_font JetBrainsMono-Regular.ttf 'JetBrainsMono-Regular.ttf' 'JetBrainsMono-Regular.otf' 'JetBrainsMono[wght].ttf'

for f in Montserrat-Bold.ttf Montserrat-ExtraBold.ttf JetBrainsMono-Regular.ttf; do
  test -s "kit/fonts/$f" || { echo "::error::kit/fonts/$f kosong setelah pemasangan"; exit 1; }
done
ls -lh kit/fonts
