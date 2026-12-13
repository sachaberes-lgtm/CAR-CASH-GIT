#!/bin/sh
# (2026-12-13, opti-banc-iphone : « prennent le premier dossier localStorage de l'app, qui est maintenant celui d'AdMob ») COPIE LE BON LOCALSTORAGE de l'iPhone.
# Sourcé par lire-banc.sh, lire-vol.sh, lire-radio.sh. L'app a désormais PLUSIEURS dossiers WebKit (le jeu, AdMob…) : on copie chacun et on garde celui
# dont la table contient la clé cherchée. Bundle : `banc` = l'app de mesure CC BANC (com.sachaberes.carcash.banc) ; sans bundle donné, si l'app du jeu
# n'a pas la clé, on essaie l'app de mesure (et on le dit sur stderr).
#   copie_ls <bundle> <device> <dossier tmp> "<condition SQL sur key>"   → $T/localstorage.sqlite3 (+ -wal -shm) ; code 1 si rien trouvé
CC_BANC=com.sachaberes.carcash.banc
ls_chemins() { xcrun devicectl device info files --device "$2" --domain-type appDataContainer --domain-identifier "$1" 2>/dev/null | grep -o 'Library/WebKit/WebsiteData/Default/[^ ]*/LocalStorage/localstorage.sqlite3' | sort -u; }
copie_un() {
  _b=$1; _d=$2; _t=$3; _c=$4; _i=0
  for _p in $(ls_chemins "$_b" "$_d"); do
    _i=$((_i+1)); rm -f "$_t/c.sqlite3" "$_t/c.sqlite3-wal" "$_t/c.sqlite3-shm"
    for e in "" -wal -shm; do xcrun devicectl device copy from --device "$_d" --domain-type appDataContainer --domain-identifier "$_b" --source "$_p$e" --destination "$_t/c.sqlite3$e" >/dev/null 2>&1; done
    [ -s "$_t/c.sqlite3" ] || continue
    _n=$(sqlite3 "$_t/c.sqlite3" "select count(*) from ItemTable where $_c" 2>/dev/null)
    if [ "${_n:-0}" -gt 0 ]; then
      for e in "" -wal -shm; do [ -f "$_t/c.sqlite3$e" ] && mv "$_t/c.sqlite3$e" "$_t/localstorage.sqlite3$e"; done
      echo "# lu : $_b · $_p" >&2; return 0
    fi
  done
  [ "$_i" -gt 0 ] && echo "# $_b : $_i localStorage, aucun avec la clé cherchée" >&2
  return 1
}
copie_ls() {
  _b=$1; _d=$2; _t=$3; _c=$4
  [ "$_b" = banc ] && _b=$CC_BANC
  copie_un "$_b" "$_d" "$_t" "$_c" && return 0
  if [ "$CC_BUNDLE_DONNE" != 1 ] && [ "$_b" != "$CC_BANC" ]; then copie_un "$CC_BANC" "$_d" "$_t" "$_c" && return 0; fi
  echo "localstorage introuvable (iPhone verrouillé / débranché / app absente / clé absente ?)" >&2; return 1
}
