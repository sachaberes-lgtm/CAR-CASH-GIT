#!/bin/bash
# tourner.sh <plan.json> [options du studio] : l'expert max, en vertical
E="$(cd "$(dirname "$0")" && pwd)"
export VIDEO_LABO="$E"
mkdir -p "$E/labo"; cd "$E/../.." && exec node ml/ecurie/portfolio/video-portfolio/studio/tourner.js "$@" --labo "$E/labo"
