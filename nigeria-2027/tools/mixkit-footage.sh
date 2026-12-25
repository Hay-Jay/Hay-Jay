#!/bin/sh
# Rebuild the Mixkit background clips (free licence, not kept in git): sh tools/mixkit-footage.sh
cd "$(dirname "$0")/../assets/footage" || exit 1; T=$(mktemp -d)
get(){ for r in 1080 720; do curl -sf -m 60 -o "$T/$2.mp4" "https://assets.mixkit.co/videos/$2/$2-$r.mp4" && break; done; mkdir -p "$1"; ffmpeg -y -loglevel error -ss "$3" -i "$T/$2.mp4" -t "$4" -vf "fps=30,scale=720:1280:force_original_aspect_ratio=increase:flags=lanczos,crop=720:1280:(iw-720)*$5:(ih-1280)/2" -q:v 3 "$1/%04d.jpg"; echo "$1 $(ls "$1" | wc -l)"; }
while read -r a b c d e; do get $a $b $c $d $e; done <<L
hourglass 28901 0 10 .5
alarm 28902 0 9.8 .5
timer 39825 0 11 .62
phone 41165 1 12 .45
phone2 1711 0 9.8 .6
candle 3458 0 12 .5
veg 10421 0 12 .5
stars 4148 0 12 .5
steps 32622 0 10 .5
dawn 50134 0 12 .5
clock 28897 0 9 .5
L
