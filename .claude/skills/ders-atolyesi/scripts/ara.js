// Ana sayfadaki aramanın eşleşmesi (MIMARI 6.94): node ara.js
const path = require('path'), D = path.join(__dirname, '../../../..'), { bul, kisalt } = require(D + '/js/ara.js'), a = require(D + '/arama.json');
const V = a.konular.map(x => ({ kod: x[0], no: x[0].split('-').pop(), ders: a.dersler[x[0].replace(/-\d+$/, '')], baslik: x[1], ic: x[2] })), S = [{ ad: 'Derslerim' }, { ad: 'Yarışma takvimi' }];
let k = 0; const T = (ad, ok, ek) => { if (!ok) k++; console.log(ok ? '  geçti' : '  KUSUR', ad, ok ? '' : '→ ' + JSON.stringify(ek)); }, ilk = y => (bul(V, S, y).konu[0] || { o: {} }).o.kod;
T('her dersin adı var', V.length > 100 && V.every(x => x.ders && x.baslik), V.find(x => !x.ders));
T('şapka ve büyük harf fark etmez', ilk('hikaye') === 'dijital-14' && ilk('HİKÂYE') === 'dijital-14', ilk('hikaye'));
T('ı/i, ş/s fark etmez', ilk('saksi') === 'tasarim-14' && bul(V, S, 'yarisma').sayfa.length === 1, ilk('saksi'));
T('iki kelime birlikte aranır', bul(V, S, 'tinkercad delik').konu.every(x => /tinkercad/i.test(JSON.stringify(x.o)) && /del/i.test(JSON.stringify(x.o))));
T('içerikte geçen yer gösterilir', /delik|tinkercad/i.test(kisalt(bul(V, S, 'tinkercad delik').konu[1].nerede, 'tinkercad delik')), bul(V, S, 'tinkercad delik').konu[1]);
T('olmayan kelime', bul(V, S, 'qwxz').toplam === 0);
console.log(k ? `SONUÇ: ${k} KUSUR` : 'SONUÇ: HEPSİ GEÇTİ'); process.exit(k ? 1 : 0);
