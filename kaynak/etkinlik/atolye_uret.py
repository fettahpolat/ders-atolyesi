"""İşlem ve Algoritma Atölyesi'ni üretir: python3 atolye_uret.py
Veri atolye.py (etkinlikler) ve atolye_mufredat.py (32 oturum) dosyalarındadır. Yazdıkları:
js/etkinlik/atolye.json · js/etkinlik-dizin.js (iki dersin) · assets/etkinlik/simge.webp · supabase/<SQL_AD>
Simgeler (emoji) resimden çizilir: eski Windows'larda diş fırçası, atkı gibi yeni simgeler boş kutu görünüyordu.
Resim Noto Color Emoji yazı tipinden (SIL OFL 1.1) bir kez üretilir; yazı tipi yoksa resme ve sırasına dokunulmaz."""
import json, os, re, sys
B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, B)
import atolye as A, atolye_mufredat as M, dizin
KOK = os.path.dirname(os.path.dirname(B)); DERS = 'ozelislemvealgoritmaatol'; SQL_AD = '68_islem_algoritma_atolyesi.sql'
FONT = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'; KOL, PX = 20, 72
RX = re.compile('(?:[\u2194-\u21FF\u2300-\u23FF\u25A0-\u27BF\u2900-\u297F\u2B00-\u2BFF\U0001F000-\U0001FAFF]\uFE0F?[\U0001F3FB-\U0001F3FF]?(?:\u200D[\u2600-\u27BF\U0001F000-\U0001FAFF]\uFE0F?)*)')
EK = '🔊 🎉 👤 🔒 ⬅️ ➡️ ⬆️ ⬇️ ↪️ ↩️ 👣 🧱 🎲 🔄 💾 🖨️ 🏅 🥇 ❤️ 👍 🤔'.split()  # ekranın kendi kullandıkları
def simge_yaz(l):
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(FONT, 109); im = Image.new('RGBA', (KOL * PX, -(-len(l) // KOL) * PX))
    for i, s in enumerate(l):
        k = Image.new('RGBA', (300, 200)); ImageDraw.Draw(k).text((20, 20), s, font=f, embedded_color=True); b = k.getbbox(); assert b, s
        assert b[2] - b[0] <= 140, 'simge tek resim değil: ' + s
        k = k.crop(b); o = min((PX - 6) / k.width, (PX - 6) / k.height); k = k.resize((max(1, round(k.width * o)), max(1, round(k.height * o))), Image.LANCZOS)
        im.alpha_composite(k, (i % KOL * PX + (PX - k.width) // 2, i // KOL * PX + (PX - k.height) // 2))
    im.save(os.path.join(KOK, 'assets/etkinlik/simge.webp'), quality=80, alpha_quality=80, method=6)
def main():
    ot = {}
    for x in A.E: ot.setdefault(x['o'], []).append(x)
    assert sorted(ot) == list(range(1, 33)) and len(M.O) == 32
    tahta = {i: M.tahta(i - 1, ot[i]) for i in ot}; veri = dict(ders=DERS, ad='İşlem ve Algoritma Atölyesi', etkinlik=A.E, tahta=tahta)
    yeni = sorted(set(RX.findall(json.dumps(veri, ensure_ascii=False))) | set(EK)); yol = os.path.join(KOK, 'js/etkinlik/atolye.json')
    if os.path.exists(FONT): simge_yaz(yeni)
    else:
        eski = json.load(open(yol, encoding='utf-8'))['simge']; assert set(yeni) <= set(eski), 'Yeni simge var, Noto Color Emoji gerekli: ' + ' '.join(set(yeni) - set(eski)); yeni = eski
    veri['simge'] = yeni; json.dump(veri, open(yol, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    dizin.yaz(DERS, dict(dosya='atolye', ekran=1, simge=len(yeni), kagit={i: [[x['k'], x['ad'], yeni.index(x['s']), len(x['g'])] for x in l] for i, l in ot.items()}))
    s = ',\n'.join('  ' + json.dumps(M.konu(i - 1, ot[i]), ensure_ascii=False) for i in ot); assert '$konu$' not in s
    open(os.path.join(KOK, 'supabase', SQL_AD), 'w', encoding='utf-8').write(open(os.path.join(B, 'atolye_sablon.sql'), encoding='utf-8').read().replace('/*KONULAR*/', s))
    print(len(A.E), 'etkinlik,', sum(len(x['g']) for x in A.E), 'görev,', len(yeni), 'simge')
if __name__ == '__main__': main()
