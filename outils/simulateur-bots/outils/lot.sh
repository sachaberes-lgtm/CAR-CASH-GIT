#!/bin/bash
# lot.sh <secondes> <graine> <paralleles> <carte:sans> ... : plusieurs essais en parallele, une ligne chacun
cd "$(dirname "$0")/.."; S=$1; G=$2; N=$3; shift 3
printf '%s\n' "$@" | xargs -P "$N" -I{} bash -c 'a="{}"; node outils/essai.js '"${P:-bots/aguerri-0f42028b.js}"' max '"$G $S"' ${a%%:*} ${a#*:} 2>&1 | tail -1 | cut -c1-330'
