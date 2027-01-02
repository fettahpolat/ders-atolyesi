// Derslerim'deki plan şubenin gerçek konusundan mı ilerliyor (MIMARI 6.11, js/plan.js daIlerleyenPlan). Veritabanı istemez: node ilerleyen-plan.js
const P = require('../../../../js/plan.js'); let n = 0, k = 0;
const es = (a, b, ad) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { k++; console.log('KALDI ' + ad + '\n  çıkan    ' + JSON.stringify(a) + '\n  beklenen ' + JSON.stringify(b)); } };
const O = s => Array.from({ length: s }, (_, i) => ({ id: 'o' + (i + 1), no: i + 1, baslik: 'Konu ' + (i + 1) }));
const y = (tarih, no, islendi = true) => ({ tarih, oturum_id: no && 'o' + no, islendi });
const gun = (t, i) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10); };
// takvim_durumu'nun çıktısı: her hafta bir ders, tatiller sayılmaz
const takvim = (bas, hafta, tatil, bu, top) => { let no = 0; return { plan_no: 0, toplam: top, haftalar: Array.from({ length: hafta }, (_, i) => { const t = gun(bas, i * 7);
  if (tatil.includes(t)) return { tarih: t, durum: 'tatil', neden: 'Tatil' }; no++; return { tarih: t, no: no <= top ? no : null, durum: t < bu ? 'kayitsiz' : 'planli' }; }) }; };
const oz = (T, bas) => T.haftalar.filter(h => h.tarih >= bas).map(h => h.durum === 'tatil' ? '-' : h.nolar ? h.nolar.join('+') : h.no || (h.ozel ? h.baslik : 0));
const PL = (T, o, Y, g, bugun, muf) => P.daIlerleyenPlan(T, o, Y, g && 'o' + g, muf || null, bugun);

// Fettah'ın şubesi, 31 Aralık 2026: perşembeye üç tatil geldi, plan 12 diyor, şube 13'ü bitirdi
const T = takvim('2026-09-24', 17, ['2026-10-15', '2026-10-29', '2026-11-19'], '2026-12-28', 34), Y = [y('2026-12-17', 12), y('2026-12-24', 13)];
es(oz(T, '2026-12-10'), [9, 10, 11, 12, 13, 14], 'takvim eskisi gibi 12 diyor');
es(oz(PL(T, O(34), Y, 14, '2026-12-31'), '2026-12-10'), [9, 12, 13, 14, 15, 16], 'bu hafta şubenin konusu, sonrası sırayla, geçmiş yoklamadan');
es(oz(PL(T, O(34), Y.concat(y('2026-12-31', 14)), 15, '2026-12-31'), '2026-12-24'), [13, 14, 15, 16], 'ders işlenince bu hafta aynı konu kalır, sonraki hafta ilerler');
es(oz(PL(T, O(34), Y.concat(y('2026-12-31', 14, false)), 14, '2026-12-31'), '2026-12-24'), [13, 14, 15, 16], 'yoklama alındı, işlendi denmedi: gelecek hafta aynı konu yinelenmez');
es(oz(PL(T, O(34), Y, 14, '2027-01-05'), '2026-12-24'), [13, 12, 14, 15], 'ders kaydı girilmeyen geçen hafta takvimin konusunda kalır');
es(oz(PL(T, O(34), [y('2026-12-24', 9)], 10, '2026-12-31'), '2026-12-24'), [9, 10, 11, 12], 'geride kalan şube');
// Takvimde kalanlar
es(PL(T, O(34), [], 14, '2026-12-31') === T, true, 'hiç ders kaydı yoksa takvim');
es(PL(T, O(34), [y('2026-12-24', 13, false)], 11, '2026-12-31') === T, true, 'hiç işlendi denmediyse takvim');
es(PL(T, O(34), Y, null, '2026-12-31') === T, true, 'şu anki konu seçilmemişse takvim'); es(PL(null, O(3), Y, 1, '2026-12-31'), null, 'takvim yoksa');
es(PL({ baslangic_yok: true }, O(3), Y, 1, '2026-12-31'), { baslangic_yok: true }, 'başlama tarihi yoksa');
// Bir günde iki konu; işlenen varsa yalnız işlenenler; haftada iki kayıt günü
es(oz(PL(T, O(34), [y('2026-12-24', 13), y('2026-12-24', 12), y('2026-12-24', 9, false)], 14, '2026-12-31'), '2026-12-24'), ['12+13', 14, 15, 16], 'bir derste iki konu');
es(oz(PL(T, O(34), [y('2026-12-22', 12), y('2026-12-24', 13)], 14, '2026-12-31'), '2026-12-24'), ['12+13', 14, 15, 16], 'haftada iki ders günü, planda bir satır');
// Telafi: aynı haftada iki ders
const TL = takvim('2026-12-03', 6, [], '2026-12-28', 34); TL.haftalar.splice(5, 0, { tarih: '2027-01-02', no: 6, durum: 'planli', telafi: true });
es(oz(PL(TL, O(34), [y('2026-12-31', 14)], 15, '2026-12-31'), '2026-12-31'), [14, 15, 16], 'bu haftanın dersi yapıldı, telafide sıradaki konu');
// Tatil haftası ve yılın sonu
es(oz(PL(takvim('2026-12-10', 5, ['2026-12-31'], '2026-12-28', 34), O(34), Y, 14, '2026-12-31'), '2026-12-17'), [12, 13, '-', 14], 'tatilde konu ilerlemez');
let S = PL(T, O(15), Y, 14, '2026-12-31'); es([oz(S, '2026-12-31'), S.tahmini_bitis, S.yetmiyor], [[14, 15, 0], '2027-01-07', 0], 'son konudan sonra boş hafta, bitiş tarihi');
S = PL(T, O(20), Y, 14, '2026-12-31'); es([S.tahmini_bitis, S.yetmiyor], [null, 4], 'yıla sığmayan konu');
es(oz(PL(T, O(13), Y, 13, '2026-12-31'), '2026-12-24'), [13, 0, 0, 0], 'son konu işlendiyse yinelenmez');
es(T.haftalar[14].no, 12, 'takvimin kendisi değişmez');
// Kurum müfredatı: kendi sırası, ek hafta (oturumu yok), kapalı hafta (4 yok)
const M = [[1], [2], [3], [null, 'Gezi'], [5], [6]].map(([no, b]) => ({ no: no, baslik: b || 'K' + no, ozel: !no, oturum_id: no && 'o' + no }));
const TM = takvim('2026-12-17', 5, [], '2026-12-28', 6); TM.mufredat = true;
es(oz(PL(TM, O(6), [y('2026-12-24', 3)], 5, '2026-12-31', M), '2026-12-24'), [3, 'Gezi', 5, 6], 'ek hafta sırasında gelir');
es(oz(PL(TM, O(6), [y('2026-12-17', 3)], 5, '2026-12-31', M), '2026-12-31'), [5, 6, 0], 'kayıtsız geçen hafta ek haftanındı');
es(PL(TM, O(6), [y('2026-12-17', 3)], 4, '2026-12-31', M) === TM, true, 'şu anki konu müfredatta kapalıysa takvim'); es(PL(TM, O(6), [y('2026-12-17', 3)], 5, '2026-12-31', null) === TM, true, 'müfredat okunamadıysa takvim');
// Siteden önce bir hafta iki konu (SQL 100): sonraki kayıtsız haftalar sırayla sürer, ilk kayıtla buluşur
const C = takvim('2026-09-26', 15, ['2026-10-17', '2026-11-21'], '2026-12-28', 34), CY = [y('2026-10-31', 5), y('2026-10-31', 6), y('2026-12-19', 12), y('2026-12-26', 13)]; C.plan_no = 13;
es(oz(PL(C, O(34), CY.slice(2), 14, '2027-01-02'), '2026-10-24'), [4, 5, 6, 7, '-', 8, 9, 10, 12, 13, 14], 'çift hafta yazılmadıysa 11 atlanır');
es(oz(PL(C, O(34), CY, 14, '2027-01-02'), '2026-10-24'), [4, '5+6', 7, 8, '-', 9, 10, 11, 12, 13, 14], 'çift hafta yazılınca atlama kapanır');
es(oz(PL(C, O(34), [y('2026-10-31', 11), y('2026-12-19', 12)], 13, '2027-01-02'), '2026-10-24'), [4, 11, 6, 7, '-', 8, 9, 10, 12, 12, 13], 'arada konu yoksa takvim');
es(oz(PL(C, O(34), CY.slice(0, 2).concat(y('2026-12-26', 11), y('2026-12-26', 13)), 14, '2027-01-02'), '2026-11-28'), [9, 10, 11, 12, '11+13', 14], 'eski konu sonradan girildiyse sıra bozulmaz');
// Kaç oturum ilerde: bu haftanın konusu takvimle karşılaştırılır, ders işlenince sayı değişmez
const il = (Y, g, bugun, T1) => PL(T1 || C, O(34), Y, g, bugun).ilerde;
es([il(CY, 14, '2027-01-02'), il(CY.concat(y('2027-01-02', 14)), 15, '2027-01-02')], [1, 1], 'dersten önce ve sonra 1 ilerde');
es([il(CY, 13, '2027-01-02'), il(CY, 11, '2027-01-02')], [0, -2], 'plana uygun ve geride');
const CT = takvim('2026-09-26', 15, ['2026-10-17', '2026-11-21', '2027-01-02'], '2026-12-28', 34); CT.plan_no = 12; es(il(CY, 14, '2027-01-02', CT), 1, 'bu hafta tatilse biten konuya bakılır');
console.log(`${n} denetim, ${k} kusur`); process.exit(k ? 1 : 0);
