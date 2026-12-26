"""js/etkinlik-dizin.js: hangi dersin hangi oturumunda hangi etkinlik var. Her üretici yalnız kendi dersini yazar, ötekine dokunmaz."""
import json, os, re
YOL = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'js/etkinlik-dizin.js')
BAS = '/* Hangi dersin hangi oturumunda hangi çalışma kâğıdı var (kaynak/etkinlik/uret.py ve atolye_uret.py yazar, elle değiştirme) */\nvar DA_ETKINLIK = '
SON = """/* Ekran etkinliklerinin simgesi: assets/etkinlik/simge.webp, satırda 20 simge; i sırası, n toplam (css/ekran.css .ekr-s) */
function daSimge(i, n) { var s = Math.ceil(n / 20); return '<i class="ekr-s" style="background-position:' + i % 20 / 19 * 100 + '% ' + (s > 1 ? Math.floor(i / 20) / (s - 1) * 100 : 0) + '%"></i>'; }
"""
def yaz(ders, deger):
    d = json.loads(re.search(r'DA_ETKINLIK = (\{.*?\});\n', open(YOL, encoding='utf-8').read(), re.S).group(1)) if os.path.exists(YOL) else {}
    d[ders] = deger; open(YOL, 'w', encoding='utf-8').write(BAS + json.dumps(dict(sorted(d.items())), ensure_ascii=False, separators=(',', ':')) + ';\n' + SON)
