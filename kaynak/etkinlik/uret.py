"""Çalışma kâğıtlarını üretir: python3 uret.py <kitapcik.pdf> [denetim_klasoru]; yalnız ipucu değiştiyse: python3 uret.py ek
Kitapçık PDF'i depoda tutulmaz (Drive'da). Çıktı: assets/etkinlik/algoritma/<kod>.webp ve js/etkinlik/algoritma.json"""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, B)
import algoritma as A
from duzelt import duzelt
KOK = os.path.dirname(os.path.dirname(B)); IM = os.path.join(KOK, 'assets/etkinlik/algoritma'); D = 180; EN = 595.276
def ek(s, v):
    if s.ozel: v['oz'] = s.ozel
    if s.cok: v['cok'] = 1
    if s.an: v['an'] = s.an if isinstance(s.an, dict) else {'y%d' % i: x for i, x in enumerate(s.an)}
def boy(T):  # çok ince yazı yerleri okunur yüksekliğe çıkar
    for t in T:
        if t[3] < 11: t[1] = round(t[1] + t[3] - 11, 1); t[3] = 11
    return T
def kagit(i):
    s = A.KAGIT[i]; tmp = tempfile.mkdtemp(); q = D / 72; im = Image.new('RGB', (round(EN * q), round(s.h * q)), 'white')
    for p, t in zip(s.sayfa, s.kay):
        subprocess.run(['pdftoppm', '-r', str(D), '-f', str(p), '-l', str(p), '-singlefile', '-png', sys.argv[1], f'{tmp}/{p}'], check=True)
        im.paste(Image.open(f'{tmp}/{p}.png').convert('RGB').crop((0, 0, im.width, round(s.boy[s.sayfa.index(p)] * q))), (0, round(t * q)))
    im = duzelt(s.kod, im); im.save(os.path.join(IM, s.kod + '.webp'), quality=82, method=6)
    v = dict(k=s.kod, o=s.o, ad=s.ad, ip=s.ipucu, w=595.3, h=s.h, K=s.K, Y=s.Y, T=s.T, M=s.M, P=s.P, L=s.L, R=s.R)
    ek(s, v)
    return v
def denetim(v):
    im = Image.open(os.path.join(IM, v['k'] + '.webp')).convert('RGBA'); q = im.width / v['w']; k = Image.new('RGBA', im.size); d = ImageDraw.Draw(k)
    for a, r in (('K', (255, 0, 0)), ('Y', (0, 90, 255)), ('T', (0, 150, 60)), ('M', (200, 0, 200)), ('P', (255, 140, 0))):
        for j, e in enumerate(v[a]):
            x, y, w, h = [z * q for z in e[:4]]; d.rectangle((x, y, x + w, y + h), outline=r + (255,), fill=r + (45,), width=3)
            if a in 'KY': d.text((x + 3, y + 1), str(j), fill=r + (255,), font_size=20)
    for a, b in v['L']: d.line([(a[0] + a[2] / 2) * q, (a[1] + a[3] / 2) * q, (b[0] + b[2] / 2) * q, (b[1] + b[3] / 2) * q], fill=(255, 0, 0, 255), width=4)
    im = Image.alpha_composite(im, k).convert('RGB'); im.resize((860, round(im.height * 860 / im.width))).save(os.path.join(sys.argv[2], v['k'] + '.png'))
if __name__ == '__main__' and sys.argv[1:] == ['ek']:  # kitapçık gerekmez: ipuçlarını, denetim türünü, yazı yerlerini ve kart adlarını yeniler
    yer = os.path.join(KOK, 'js/etkinlik/algoritma.json'); J = json.load(open(yer)); G = {v['k']: v for v in J['kagit']}
    for s in A.KAGIT: ek(s, G[s.kod]); G[s.kod].update(K=s.K, T=boy(s.T))
    json.dump(J, open(yer, 'w'), ensure_ascii=False, separators=(',', ':'))
elif __name__ == '__main__':
    os.makedirs(IM, exist_ok=True); os.makedirs(os.path.join(KOK, 'js/etkinlik'), exist_ok=True)
    with ProcessPoolExecutor() as e: V = list(e.map(kagit, range(len(A.KAGIT))))
    tmp = tempfile.mkdtemp(); subprocess.run(['node', os.path.join(B, 'ek_cek.js'), tmp], check=True, stdout=subprocess.DEVNULL)
    for v in json.load(open(tmp + '/ek.json')):
        Image.open(f"{tmp}/{v['k']}.png").convert('RGB').save(os.path.join(IM, v['k'] + '.webp'), quality=82, method=6); V.append(v)
    for v in V: boy(v['T'])
    V.sort(key=lambda v: (v['o'], int(v['k'].split('-')[1])))
    json.dump({'ders': 'ozelislemvealgoritma', 'ad': 'İşlem ve Algoritma', 'kagit': V}, open(os.path.join(KOK, 'js/etkinlik/algoritma.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    dizin = {}
    for v in V: dizin.setdefault(v['o'], []).append([v['k'], v['ad'], ('k' if v['K'] else '') + ('p' if v['P'] else '') + ('r' if v['R'] else '')])
    __import__('dizin').yaz('ozelislemvealgoritma', {'dosya': 'algoritma', 'kagit': dizin})
    if len(sys.argv) > 2:
        with ProcessPoolExecutor() as e: list(e.map(denetim, V))
    print(len(V), 'kâğıt')
