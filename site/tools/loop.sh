#!/bin/bash
# Turns numbered frames into a loop without a seam: the last 18 frames fade into the first.
# tools/loop.sh <frames, as dir/name-%04d.jpg> <public/film/name> [number of frames] [first frame]
set -e; n=${3:-150}; s=${4:-0}; f=18; k=$((n-f))
ffmpeg -v error -y -framerate 24 -start_number $s -i "$1" -frames:v $n -filter_complex "[0]split[a][b];[a]trim=start_frame=$f:end_frame=$n,setpts=PTS-STARTPTS[m];[b]trim=end_frame=$f,setpts=PTS-STARTPTS[s];[m][s]xfade=transition=fade:duration=0$(echo "scale=5;$f/24"|bc):offset=0$(echo "scale=5;($k-$f)/24"|bc),format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset slow -crf ${CRF:-23} -movflags +faststart "$2.mp4"
ffmpeg -v error -y -i "$2.mp4" -frames:v 1 -q:v 3 "$2.jpg"
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration -of csv=p=0 "$2.mp4"; ls -la "$2".*
