# Satranç bulmacaları (MIMARI 6.44.1)

Bulmacalar burada üretilir; dışarıdan konum alınmaz, bu yüzden başka lisans yoktur. Üreteç kendi kendine zayıf oyunlar oynar ve
oyun sırasında tek doğru hamlesi olan konumları ayırır.

```bash
g++ -O3 -march=native -o /tmp/uret uret.cpp
/tmp/uret 11 600 > a.txt                # tohum, saniye: karışık adaylar (bedava taş, 1, 2 ve 3 hamlede mat)
MOD=t /tmp/uret 21 600 > t.txt          # yalnız çatal, açmaz, şiş, açarak saldırı
MOD=m /tmp/uret 31 600 > m.txt          # yalnız 3 hamlede mat
/tmp/uret denet 1 < t.txt > t.ok        # taş kazanma: 4, 6 ve 7 yarım hamlede ikinci iyi hamle var mı
CIKTI=/tmp/yeni.js node sec.js …        # basamakları seçer
node denetle.js                         # js/satranc-bulmaca-veri.js: her bulmacayı sitenin kural motoruyla baştan denetler
```

- İki ayrı kural motoru aynı sonucu vermeli: `uret.cpp` (perft ile denendi) ve `js/satranc.js` `daSatranc`.
- **Sıra numarası öğrencinin kaydındadır** (`catal-7`). Canlıdan sonra `sec.js` dosyanın üstüne yazmaz: yeni bulmaca basamağın sonuna elle eklenir, eskisi yerinde kalır.
