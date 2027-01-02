#!/usr/bin/env bash
# Yerel deneme veritabanı: supabase/ içindeki bütün SQL dosyalarını sırayla kurar, uydurma kişiler ekler.
# Kullanım (depo kökünden): bash .claude/skills/ders-atolyesi/scripts/kur.sh        kur ya da baştan kur
#                           bash .claude/skills/ders-atolyesi/scripts/kur.sh kapat  sunucuyu durdur
# Yalnız kendi klasörünü ve 5499 kapısını kullanır; canlı veritabanına bağlanmaz.
set -euo pipefail
BU=$(cd "$(dirname "$0")" && pwd); KOK=$(cd "$BU/../../../.." && pwd)
D=/tmp/da-deneme; B=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)
if [ "$(id -u)" = 0 ]; then K() { runuser -u postgres -- "$@"; }; else K() { "$@"; }; fi
if [ "${1:-}" = kapat ]; then K "$B/pg_ctl" -D "$D/d" -m fast stop; exit; fi
mkdir -p "$D"; [ "$(id -u)" = 0 ] && chown postgres "$D"
cd "$D"
[ -d "$D/d" ] || K "$B/initdb" -D "$D/d" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
K "$B/pg_ctl" -D "$D/d" status >/dev/null || K "$B/pg_ctl" -D "$D/d" -l "$D/log" -o "-k /tmp -p 5499 -c listen_addresses='' -c jit=off" -w start >/dev/null
P="psql -X -q -h /tmp -p 5499 -U postgres -v ON_ERROR_STOP=1"
$P -d postgres -c 'drop database if exists deneme with (force)' -c 'create database deneme' 2>/dev/null
$P -d deneme -f "$BU/taklit.sql" 2>/dev/null
# Sayı sırası: düz ad sırasında 100, 12'den önce gelir
printf '%s\n' "$KOK"/supabase/[0-9]*.sql | sort -V > "$D/sira.txt"; echo "$BU/kisiler.sql" >> "$D/sira.txt"
while IFS= read -r f; do
  $P -d deneme -f "$f" >"$D/son.txt" 2>&1 || { echo "HATA: $(basename "$f")"; grep -m3 ERROR "$D/son.txt"; exit 1; }
done < "$D/sira.txt"
echo "Hazır: psql -h /tmp -p 5499 -U postgres -d deneme"
