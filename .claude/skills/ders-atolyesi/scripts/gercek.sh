#!/usr/bin/env bash
# Gerçek girişli deneme için tek kullanımlık Supabase kopyası (giriş, veritabanı, depolama, sunucu işlevi) bu makinede kurulur.
# Canlı projeye bağlanmaz, Supabase hesabı ya da gizli anahtar istemez. Geçici hesapların şifreleri her seferinde rastgele
# üretilir, yalnız $D/hesap.json içinde durur ve hiçbir yere yazdırılmaz. Makine kapanınca (ya da: gercek.sh kapat) hepsi silinir.
# Gerekenler: docker, supabase CLI, jq, psql. Kullanım: bash gercek.sh · node gercek.js · bash gercek.sh kapat
set -euo pipefail
BU=$(cd "$(dirname "$0")" && pwd); KOK=$(cd "$BU/../../../.." && pwd); D=/tmp/da-gercek
if [ "${1:-}" = kapat ]; then supabase stop --no-backup --workdir "$D" >/dev/null 2>&1 || true; rm -rf "$D"; echo "Kopya ve geçici hesaplar silindi."; exit; fi
[ ! -e "$D" ] || { echo "Eski kopya duruyor. Önce: bash $0 kapat"; exit 1; }
umask 077; mkdir -p "$D"; cd "$D"
supabase init --workdir "$D" >/dev/null </dev/null
cp -r "$KOK/supabase/functions" "$D/supabase/"
printf '\n[functions.mufredat-dosya]\nverify_jwt = false\n' >> "$D/supabase/config.toml"
# 543xx kapıları makinenin giden bağlantılara rastgele dağıttığı aralıktadır; biri kapılırsa kopya "address already in use" ile başlamaz. GitHub makinesinde ayrılır.
[ -z "${CI:-}" ] || sudo -n sysctl -q -w net.ipv4.ip_local_reserved_ports=54320-54329 || true
supabase start --workdir "$D" -x studio,imgproxy,mailpit,logflare,vector,supavisor,postgres-meta >"$D/log" 2>&1 || { echo "HATA: kopya başlamadı"; grep -iE 'error|fail' "$D/log" | head -5; exit 1; }
supabase status --workdir "$D" -o env >"$D/env" 2>/dev/null
al() { sed -n "s/^$1=\"\{0,1\}\([^\"]*\)\"\{0,1\}$/\1/p" "$D/env"; }
URL=$(al API_URL); ANON=$(al ANON_KEY); SERVIS=$(al SERVICE_ROLE_KEY); DB=$(al DB_URL)
case "$URL $DB" in *127.0.0.1*127.0.0.1*|*localhost*localhost*) ;; *) echo "HATA: adres bu makine değil"; exit 1;; esac

# Canlıdaki gibi: SQL dosyaları "postgres" rolüyle ve sırayla
printf '%s\n' "$KOK"/supabase/[0-9]*.sql | sort -V > "$D/sira.txt"   # 100, 12'den sonra gelsin
while IFS= read -r f; do
  psql -X -q "$DB" -v ON_ERROR_STOP=1 -f "$f" >"$D/son.txt" 2>&1 || { echo "HATA: $(basename "$f")"; grep -m3 ERROR "$D/son.txt"; exit 1; }
done < "$D/sira.txt"
psql -X -q "$DB" -c "notify pgrst, 'reload schema'"

# Geçici personel hesapları: her unvandan bir, bir de sınıfı olmayan ikinci öğretmen
echo '{}' > "$D/hesap.json"
for r in $(psql -X -At "$DB" -c 'select kod from unvanlar order by kod') ogretmen2; do
  p=$(openssl rand -hex 16)
  k=$(jq -n --arg e "$r@deneme.example" --arg p "$p" --arg a "Deneme $r" '{email:$e,password:$p,email_confirm:true,user_metadata:{ad_soyad:$a}}' |
    curl -s -o /dev/null -w '%{http_code}' "$URL/auth/v1/admin/users" -H "apikey: $SERVIS" -H "Authorization: Bearer $SERVIS" -H 'content-type: application/json' --data-binary @-)
  [ "$k" = 200 ] || { echo "HATA: $r hesabı açılmadı ($k)"; exit 1; }
  jq --arg r "$r" --arg p "$p" '.[$r]={eposta:($r+"@deneme.example"),sifre:$p}' "$D/hesap.json" > "$D/h2" && mv "$D/h2" "$D/hesap.json"
done
psql -X -q "${DB/postgres:postgres@/supabase_admin:postgres@}" -v ON_ERROR_STOP=1 -f "$BU/gercek.sql" >"$D/son.txt" 2>&1 || { echo "HATA: gercek.sql"; grep -m3 ERROR "$D/son.txt"; exit 1; }
jq -n --arg url "$URL" --arg key "$ANON" --arg db "$DB" '{url:$url,key:$key,db:$db}' > "$D/ayar.json"
echo "Hazır: $(jq length "$D/hesap.json") geçici personel hesabı, 2 uydurma öğrenci."
