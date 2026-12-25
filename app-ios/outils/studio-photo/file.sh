for i in "$@"; do date +%T; curl -s -m 400 --data-binary "@$(dirname "$0")/scenes/$i.js" http://127.0.0.1:8799/; echo " <- $i"; done
