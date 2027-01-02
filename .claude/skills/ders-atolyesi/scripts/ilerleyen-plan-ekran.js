// Derslerim'de haftanın konusu şubenin gerçek konusudur (MIMARI 6.11). Önce kur.sh: node tarayici.js ilerleyen-plan-ekran.js
// Takvimi bugüne göre yeniden kurar, geri almaz: aynı veritabanını kullanan öbür denemelerden sonra çalıştır.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, SUBE = K + 'a1';
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  const o = n => `(select id from oturumlar where kod='robotik-${n}')`;
  const kur = (guncel, ...y) => q(`delete from yoklamalar where sube_id='${SUBE}'; update subeler set guncel_oturum_id=${o(guncel)} where id='${SUBE}'; ` +
    y.map(([gun, n, i]) => `insert into yoklamalar(sube_id,tarih,oturum_id,islendi) values('${SUBE}',current_date-${gun},${o(n)},${i !== false});`).join(' '));
  // Dört hafta önce başladı, takvim bu hafta 5 der
  await q(`set session_replication_role=replica; delete from takvim_olaylari where id is not null; update donemler set baslangic=current_date-90, bitis=current_date+180 where aktif; update subeler set donem_id=null, baslangic=current_date-28, ders_gunu=extract(isodow from current_date) where id='${SUBE}'`);
  const oku = async p => ({ bu: await m(p, '.dp-kart:nth-child(1)'), gelecek: await m(p, '.dp-kart:nth-child(3)'), is: await m(p, '#konu-is .kni-konu'),
    durum: await m(p, '.dp-durum', 900), no: await p.$$eval('.dp-tab tbody tr:not(.dp-ay) td:nth-child(3)', l => l.slice(0, 7).map(x => x.innerText.trim()).join(' ')),
    sec: await p.$$eval('#konu-is [data-ki=konu] option', l => l.map(x => x.textContent)) });
  for (const [ad, boy] of [['masa', null], ['tel', TEL]]) {
    const p = await ac(0, K + '03', boy || undefined); p.on('pageerror', e => T(ad + ' sayfa hatası', false, e.message));
    const bak = async () => { await git(p, 'dersplan.html?sube=' + SUBE, 3000); return oku(p); };
    await kur(7, [14, 5], [7, 6]); let x = await bak();
    T(ad + ': bu hafta şubenin konusu', /Oturum 7/.test(x.bu) && /Bugün/i.test(x.bu), x.bu); T(ad + ': gelecek hafta sıradaki', /Oturum 8/.test(x.gelecek), x.gelecek);
    T(ad + ': tablo', x.no === '1 2 5 6 7 8 9', x.no); T(ad + ': takvimin beklediği ve önde olduğu yazar', /Oturum 5/.test(x.durum) && /2 oturum ilerdesin/.test(x.durum), x.durum);
    T(ad + ': alttaki işler bu konuyla açılır, arada kalan konular da seçilir', /Oturum 7/.test(x.is) && [3, 4, 7, 8].every(n => x.sec.filter(y => y.startsWith('Oturum ' + n + ' ·')).length === 1), [x.is, x.sec.slice(0, 9)]);
    T(ad + ': taşma yok', (await tas(p)) <= 0, await tas(p)); await foto(p, 'ilerleyen-plan-' + ad);
    await kur(8, [14, 5], [7, 6], [0, 7]); x = await bak();
    T(ad + ': ders işlenince bu hafta aynı konu', /Oturum 7/.test(x.bu) && /İşlendi/i.test(x.bu) && /Oturum 8/.test(x.gelecek) && x.no === '1 2 5 6 7 8 9', x);
    await kur(7, [7, 5], [7, 6]); x = await bak(); T(ad + ': bir derste iki konu', x.no === '1 2 3 5, 6 7 8 9', x.no);
    await kur(3, [7, 2]); x = await bak(); T(ad + ': geride kalan şube', /Oturum 3/.test(x.bu) && /2 oturum geridesin/.test(x.durum), x);
    await kur(3); x = await bak(); T(ad + ': hiç ders kaydı yoksa takvim', /Oturum 5/.test(x.bu) && x.no === '1 2 3 4 5 6 7', x);
    await p.context().close();
  }
  await q(`delete from yoklamalar where sube_id='${SUBE}'; update subeler set guncel_oturum_id=null where id='${SUBE}'`);
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
