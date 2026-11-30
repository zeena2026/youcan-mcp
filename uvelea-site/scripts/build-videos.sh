#!/usr/bin/env bash
# Builds the three scroll-scrub videos from the Magnific storyboard stills.
# All-intra H.264 (-g 1) so every frame is a keyframe: setting video.currentTime
# lands instantly in both scroll directions.
# Usage: scripts/build-videos.sh <raw-image-dir> <out-dir>
set -euo pipefail
RAW=$1; OUT=$2; FPS=24
mkdir -p "$OUT"

# seg <img> <focusY 0..1> <seconds> <W> <H> <zoomFrom> <zoomTo> <out>
seg() {
  local img=$1 fy=$2 dur=$3 W=$4 H=$5 z0=$6 z1=$7 out=$8
  local n=$(awk "BEGIN{print int($dur*$FPS)}")
  # crop to target aspect around focusY, upscale x3 so zoompan rounding doesn't jitter
  ffmpeg -v error -y -loop 1 -i "$RAW/$img" -frames:v $n -filter_complex "
    [0]crop='min(iw,ih*$W/$H)':'min(ih,iw*$H/$W)':'(iw-min(iw,ih*$W/$H))/2':'max(0,min(ih-min(ih,iw*$H/$W),ih*$fy-min(ih,iw*$H/$W)/2))',
    scale=$((W*3)):$((H*3)):flags=lanczos,
    zoompan=z='$z0+($z1-$z0)*on/$n':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=${W}x${H}:fps=$FPS,
    format=yuv420p" -c:v libx264 -crf 12 -preset veryfast "$out"
}

enc() { # final all-intra encode
  ffmpeg -v error -y -i "$1" -an -c:v libx264 -profile:v high -pix_fmt yuv420p \
    -g 1 -keyint_min 1 -sc_threshold 0 -crf $3 -preset slow -movflags +faststart "$2"
}

build() { # build <name> <W> <H> <crf> "img:fy:dur ..." <xfade>
  local name=$1 W=$2 H=$3 crf=$4 list=$5 xf=$6 tmp; tmp=$(mktemp -d)
  local i=0 inputs=() durs=()
  for item in $list; do
    IFS=: read -r img fy dur <<<"$item"
    local z0=1.0 z1=1.12; (( i % 2 )) && { z0=1.12; z1=1.0; }
    seg "$img" "$fy" "$dur" "$W" "$H" $z0 $z1 "$tmp/$i.mp4"
    inputs+=(-i "$tmp/$i.mp4"); durs+=("$dur"); i=$((i+1))
  done
  local fc="" prev="[0]" off=0
  for ((k=1;k<i;k++)); do
    off=$(awk "BEGIN{print $off+${durs[$((k-1))]}-$xf}")
    fc+="${prev}[$k]xfade=transition=fade:duration=$xf:offset=$off[v$k];"; prev="[v$k]"
  done
  ffmpeg -v error -y "${inputs[@]}" -filter_complex "${fc%;}" -map "$prev" -c:v libx264 -crf 12 -preset veryfast "$tmp/joined.mp4"
  enc "$tmp/joined.mp4" "$OUT/$name.mp4" "$crf"
  rm -rf "$tmp"
}

# chapter 1 — engraved lid → case opens (8 s)
build chapter1-desktop 1280 720 26 "s1.png:0.40:4.5 s2.png:0.48:4.5" 1
build chapter1-mobile   720 1280 26 "s1.png:0.50:4.5 s2.png:0.50:4.5" 1
# chapter 2 — macro patch → patch resting in case (8 s)
build chapter2-desktop 1280 720 26 "s3.png:0.45:4.5 05-detail.png:0.52:4.5" 1
build chapter2-mobile   720 1280 26 "s3.png:0.50:4.5 05-detail.png:0.50:4.5" 1
# chapter 3 — hand lifts patch → worn under the eyes → evening recharge (9 s)
build chapter3-desktop 1280 720 26 "s4.png:0.42:3.5 s5.png:0.40:3.5 s6.png:0.55:3.5" 0.75
build chapter3-mobile   720 1280 26 "s4.png:0.50:3.5 s5.png:0.50:3.5 s6.png:0.50:3.5" 0.75

for f in "$OUT"/*.mp4; do
  printf '%s %ss %s\n' "$(basename "$f")" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")" "$(du -h "$f" | cut -f1)"
done
