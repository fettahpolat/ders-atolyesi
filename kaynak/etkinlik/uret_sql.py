"""supabase/54_etkinlik_kagitlari.sql dosyasını yazar: python3 uret_sql.py (metinler mufredat.py'den, kurallar aşağıdaki SQL'den)."""
import json, os
import mufredat as M
B = os.path.dirname(os.path.abspath(__file__))
veri = ',\n'.join('  ' + json.dumps(M.konu(i), ensure_ascii=False) for i in range(32)); assert '$konu$' not in veri
SQL = open(os.path.join(B, '54_sablon.sql'), encoding='utf-8').read().replace('/*KONULAR*/', veri)
open(os.path.join(B, '../../supabase/54_etkinlik_kagitlari.sql'), 'w', encoding='utf-8').write(SQL)
