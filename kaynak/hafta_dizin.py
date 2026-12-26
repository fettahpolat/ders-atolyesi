"""Derslerin haftalık konu başlıkları -> js/hafta-dizin.js (oyunlardaki "haftanın görevi" listesi, MIMARI 6.64). Ders başlığı değişince: cd kaynak && python3 hafta_dizin.py"""
import json, os, sys
B = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(B)
sys.path.insert(0, os.path.join(B, 'etkinlik'))
import mufredat, atolye_mufredat
k = json.load(open(os.path.join(KOK, 'katalog.json'), encoding='utf-8'))
D = [{'kod': d['kod'], 'ad': d['ad'], 'h': [o['baslik'] for m in d['moduller'] for o in sorted(m['oturumlar'], key=lambda o: o['no'])]} for d in k['dersler']]
D += [{'kod': 'ozelislemvealgoritma', 'ad': 'İşlem ve Algoritma (4. sınıf)', 'h': [o[0] for o in mufredat.O]}, {'kod': 'ozelislemvealgoritmaatol', 'ad': 'İşlem ve Algoritma Atölyesi (2 ve 3. sınıf)', 'h': [o[0] for o in atolye_mufredat.O]}]
open(os.path.join(KOK, 'js/hafta-dizin.js'), 'w', encoding='utf-8').write('/* kaynak/hafta_dizin.py üretir, elle değiştirme */\nvar DA_HAFTA = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\nif (typeof module !== "undefined") module.exports = DA_HAFTA;\n')
print(len(D), 'ders', sum(len(d['h']) for d in D), 'hafta')
