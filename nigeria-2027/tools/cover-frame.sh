#!/bin/sh
# Put a cover image on the first 0.1 s of a video, so platforms that use the first frame as the
# cover (Instagram Reels posted through the API) show the designed cover instead of a blank frame.
# usage: sh tools/cover-frame.sh VIDEO.mp4 COVER.png OUT.mp4
set -eu
ffmpeg -v error -y -loop 1 -framerate 30 -t 0.1 -i "$2" -i "$1" -filter_complex \
 "[0:v]scale=1080:1920,setsar=1,format=yuv420p,fps=30[c];[1:v]setsar=1,format=yuv420p,fps=30[v];[c][v]concat=n=2:v=1:a=0[vv];[1:a]adelay=100:all=1[aa]" \
 -map "[vv]" -map "[aa]" -c:v libx264 -preset fast -crf 20 -profile:v high -c:a aac -b:a 160k -ar 44100 -movflags +faststart "$3"
