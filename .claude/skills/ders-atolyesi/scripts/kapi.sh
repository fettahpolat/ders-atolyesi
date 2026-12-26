#!/usr/bin/env bash
# Giriş yapmadan ulaşılabilen her şeyin listesi kapi.txt'dedir; yeni bir kapı açılırsa ya da RLS'siz tablo kalırsa durur.
# Önce kur.sh. Bilerek açılan kapı için: bash kapi.sh yaz   (kapi.txt'nin farkı PR'da görünür)
set -euo pipefail
BU=$(cd "$(dirname "$0")" && pwd)
Q="psql -X -h /tmp -p 5499 -U postgres -d deneme -Atq -v ON_ERROR_STOP=1"
liste() {
  $Q -c "select 'islev '||proname||'('||pg_get_function_identity_arguments(oid)||')' from pg_proc where pronamespace='public'::regnamespace and has_function_privilege('anon',oid,'execute') order by proname collate \"C\", oid::regprocedure::text collate \"C\""
  $Q -c "select 'tablo '||c.relname||' '||p from pg_class c, unnest(array['SELECT','INSERT','UPDATE','DELETE']) with ordinality x(p,s) where c.relnamespace='public'::regnamespace and c.relkind in ('r','p','v','m') and has_any_column_privilege('anon',c.oid,case p when 'DELETE' then 'SELECT' else p end) and (p<>'DELETE' or has_table_privilege('anon',c.oid,'DELETE')) order by c.relname collate \"C\", s"
}
if [ "${1:-}" = yaz ]; then liste > "$BU/kapi.txt"; echo "Yazıldı: $(wc -l < "$BU/kapi.txt") kapı"; exit; fi
acik=$($Q -c "select relname from pg_class where relnamespace='public'::regnamespace and relkind in ('r','p') and not relrowsecurity order by 1")
[ -z "$acik" ] || { echo "RLS kapalı tablo: $acik"; exit 1; }
if ! diff <(liste) "$BU/kapi.txt"; then
  echo "Giriş yapmadan ulaşılanlar değişti (< yeni, > eski). Bilerek açıldıysa: bash $0 yaz"; exit 1
fi
echo "Kapılar aynı: $(wc -l < "$BU/kapi.txt"), RLS'siz tablo yok."
