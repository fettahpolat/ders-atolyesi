// Kaçıncı hafta ve yaklaşan tatiller: hesabın denetimi (MIMARI 6.67, js/yakin-tatil.js). Veritabanı istemez: node yakin-tatil.js
const Y = require('../../../../js/yakin-tatil.js'); let n = 0, k = 0;
const es = (a, b, ad) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { k++; console.log('KALDI ' + ad + '\n  çıkan   ' + JSON.stringify(a) + '\n  beklenen ' + JSON.stringify(b)); } };
const o = (ad, baslangic, bitis, ek) => Object.assign({ id: ad, ad, baslangic, bitis: bitis || baslangic, tur: 'resmi_tatil', ders_yok: true, ders_var: false, kurum_id: null, sube_id: null }, ek);
const YIL = { ad: '2026-2027', baslangic: '2026-09-23', bitis: '2027-06-25', aktif: true };
const T = [o('Cumhuriyet', '2026-10-29'), o('Ara1', '2026-11-16', '2026-11-20', { tur: 'ara_tatil' }), o('Yılbaşı', '2027-01-01'), o('Karne', '2027-01-22', null, { tur: 'etkinlik', ders_yok: false }),
  o('Yarıyıl', '2027-01-25', '2027-02-05', { tur: 'yariyil' }), o('Ramazan', '2027-03-09', '2027-03-11'), o('Ara2', '2027-03-08', '2027-03-12', { tur: 'ara_tatil' }), o('Arife', '2027-05-15', null, { ders_yok: false })];
const h = (gun, d = [YIL], t = T) => { const x = Y.hafta(d, t, gun); return x && [x.durum, x.no, x.donem, x.tatilHafta, x.tatil && x.tatil.ad + (x.tatil.hafta ? '*' : '')]; };
// Hafta: yılın başladığı hafta 1'dir, hafta pazartesi başlar, tatil haftası da sayılır
es(h('2026-09-23'), ['icinde', 1, 1, 0, null], 'ilk gün'); es(h('2026-09-27'), ['icinde', 1, 1, 0, null], 'ilk haftanın pazarı'); es(h('2026-09-28'), ['icinde', 2, 1, 0, null], 'ikinci hafta');
es(h('2026-11-18'), ['icinde', 9, 1, 1, 'Ara1*'], 'ara tatil haftası'); es(h('2026-12-27'), ['icinde', 14, 1, 1, null], '27 Aralık'); es(h('2027-01-01'), ['icinde', 15, 1, 1, 'Yılbaşı'], 'tek gün tatil');
es(h('2027-01-30'), ['icinde', 19, 0, 2, 'Yarıyıl*'], 'yarıyılda'); es(h('2027-02-08'), ['icinde', 21, 2, 3, null], 'ikinci dönem'); es(h('2026-12-27', [YIL], []), ['icinde', 14, null, 0, null], 'yarıyıl girilmemiş takvim');
es(h('2026-09-01'), ['once', null, null, null, null].map((x, i) => i ? undefined : x), 'yıl başlamadan'); es(Y.hafta([YIL], T, '2027-07-01').durum, 'bitti', 'yazın'); es(Y.hafta([], T, '2026-12-27'), null, 'eğitim yılı yok');
es(Y.hafta([{ ad: 'eski', baslangic: '2025-09-01', bitis: '2026-06-20' }, YIL], T, '2026-12-27').yil.ad, '2026-2027', 'bugünü kapsayan yıl');
// Tatiller
const hf = (...l) => ({ haftalar: l.map(t => ({ tarih: t.replace('+', ''), durum: t[0] === '+' ? 'bu_hafta' : 'tatil' })) });
const S = [{ id: 'cuma', kurum_id: 'be' }, { id: 'cmt', kurum_id: 'cu' }], TK = { cuma: hf('2026-11-20', '2027-01-01', '2027-01-29', '2027-02-05', '2027-03-12'), cmt: hf('+2027-01-02', '2027-01-30') };
const l = (g) => Y.liste(Object.assign({ bugun: '2026-12-27', olaylar: T, kurumlar: ['be', 'cu'], subeler: S, takvim: TK, ek: [], yil: YIL, yarim: x => x.tur === 'resmi_tatil' }, g));
const oz = L => L.map(x => [x.olay.ad, x.kalan, x.icinde.map(i => i.ad).join(), x.gunler.map(d => d.tarih.slice(5) + ':' + d.dersler.map(y => y.sube ? y.sube.id : y.ek.ad).join('+')).join(' ')]);
es(oz(l({})), [['Yılbaşı', 5, '', '01-01:cuma'], ['Yarıyıl', 29, '', '01-29:cuma 01-30:cmt 02-05:cuma'], ['Ara2', 71, 'Ramazan', '03-12:cuma'], ['Arife', 139, '', '']], 'sıra, dersler, iç içe tatil, geçmiş ve karne günü yok');
es(oz(l({ bugun: '2027-01-30' }))[0], ['Yarıyıl', 0, '', '01-30:cmt 02-05:cuma'], 'süren tatilde yalnız kalan günler');
es(oz(l({ subeler: [S[1]], kurumlar: ['cu'] }))[0], ['Yılbaşı', 5, '', ''], 'o gün dersi olmayan kurum');
es(oz(l({ ek: [{ gun: 5, kurum_id: 'be', ad: 'Etüt' }] })).slice(0, 2), [['Yılbaşı', 5, '', '01-01:cuma+Etüt'], ['Yarıyıl', 29, '', '01-29:cuma+Etüt 01-30:cmt 02-05:cuma+Etüt']], 'şubesiz program dersi');
const KUR = o('Kurum kapalı', '2027-01-02', null, { kurum_id: 'cu', tur: 'diger' }), TK2 = Object.assign({}, TK, { cmt: hf('2027-01-02', '2027-01-30') });
es(oz(l({ olaylar: [KUR], takvim: TK2, ek: [{ gun: 6, kurum_id: 'be', ad: 'Etüt' }] })), [['Kurum kapalı', 6, '', '01-02:cmt']], 'kurum olayı başka kurumun dersine dokunmaz');
es(l({ olaylar: [KUR], kurumlar: ['be'], subeler: [S[0]] }).length, 0, 'başka kurumun olayı görünmez');
es(oz(l({ olaylar: [o('İptal', '2027-01-01', null, { sube_id: 'cuma' }), o('Başka iptal', '2027-01-01', null, { sube_id: 'x' })], ek: [{ gun: 5, kurum_id: 'be', ad: 'Etüt' }] })), [['İptal', 5, '', '01-01:cuma']], 'şube iptali yalnız o şubeyi etkiler');
es(l({ olaylar: [o('Telafi', '2027-01-03', null, { ders_yok: false, ders_var: true, tur: 'telafi' })] }).length, 0, 'telafi günü tatil değildir');
es(oz(l({ takvim: { cuma: { baslangic_yok: true } } }))[0][3], '', 'başlama tarihi olmayan şube'); es(oz(l({ takvim: null, subeler: [] }))[0][3], '', 'şube yok');
console.log(`${n} denetim, ${k} kusur`); process.exit(k ? 1 : 0);
