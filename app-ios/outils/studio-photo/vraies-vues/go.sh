#!/bin/sh
# go.sh <fichier.js> : envoie un script au studio
curl -s -m 900 --data-binary @"$1" http://127.0.0.1:8798/; echo
