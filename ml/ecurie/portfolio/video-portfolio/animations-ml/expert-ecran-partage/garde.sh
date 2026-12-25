# ===== LES GARDE-FOUS DE L'ASSEMBLAGE (25/12/2026) : a charger par « source garde.sh » =====
#   attendre_capture : n'assemble pas pendant qu'une autre session filme sur ce Mac (studio.mjs ou studio/tourner.js), attend la fin (CAPTURE_MAX s au plus) ;
#   surveiller_place : sous PLACE_MIN Mio libres (1500), arrete les programmes lances par CE script, efface ses fichiers de travail, et sort en erreur ;
#   ranger_travail   : efface les gros fichiers de travail (panneau, sons) ; jamais le film recu ni le film fini.
libres() { df -m "$T" | awk 'END{print $4}'; }
ranger_travail() { rm -f "$T"/panneau*.mp4 "$T"/fini.mp4 "$T"/conduite.wav "$T"/mixe*.wav "$T"/maitre-*.wav; }
attendre_capture() { local n=0 dit=0 calme=0 pas=${PAS_CAPTURE:-10}      # les captures s'enchainent : il faut CALME s sans aucune avant de partir
  while [ $calme -lt "${CALME:-40}" ]; do
    if pgrep -f "${CAPTURE_MOTIF:-studio\.mjs|studio/tourner\.js}" > /dev/null; then calme=0; [ $dit = 1 ] || echo "une capture tourne sur ce Mac : j'attends"; dit=1; else calme=$((calme+pas)); fi
    [ $n -ge "${CAPTURE_MAX:-3000}" ] && { echo "refuse : une capture tourne encore apres $n s"; exit 1; }; sleep "$pas"; n=$((n+pas)); done
  [ $dit = 0 ] || echo "captures finies, depart apres $n s"; }
arreter_enfants() { local p; for p in $(pgrep -P "$1"); do [ "$p" = "${VEILLE:-0}" ] && continue; [ "$p" = "$2" ] && continue; arreter_enfants "$p" "$2"; kill "$p" 2>/dev/null || true; done; }
surveiller_place() { local chef=$$
  [ "$(libres)" -ge "${PLACE_DEPART:-2000}" ] || { echo "refuse : $(libres) Mio libres, il en faut ${PLACE_DEPART:-2000} au depart"; exit 1; }
  ( moi=$(exec sh -c 'echo $PPID'); while kill -0 $chef 2>/dev/null; do if [ "$(libres)" -lt "${PLACE_MIN:-1500}" ]; then echo "ARRET : $(libres) Mio libres, moins de ${PLACE_MIN:-1500}" >&2; touch "$T/arret-place"; arreter_enfants $chef "$moi"; exit; fi; sleep "${PAS_VEILLE:-3}"; done ) & VEILLE=$!
  trap 'c=$?; kill $VEILLE 2>/dev/null || true; if [ -f "$T/arret-place" ]; then rm -f "$T/arret-place"; ranger_travail; echo "arrete faute de place, fichiers de travail effaces"; exit 3; fi; exit $c' EXIT; }
