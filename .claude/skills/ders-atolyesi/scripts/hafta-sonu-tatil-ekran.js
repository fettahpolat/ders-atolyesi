// Cumartesi şubesinin akademik takviminde ara tatil ve yarıyıl görünür, konular kayar (SQL 99, MIMARI 5.5); iki konu işlenen hafta yazılır (SQL 100, 6.11). Önce kur.sh: node tarayici.js hafta-sonu-tatil-ekran.js
// ilerleyen-plan-ekran.js ve yakin-tatil-ekran.js takvimi sildiği için onlardan önce çalıştır. Tabloyu gizliyken de okur (textContent).
const K = '00000000-0000-4000-8000-0000000000', S = K + 'e5';
module.exports = async ({ ac, git, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  const o = n => `(select id from oturumlar where kod='robotik-${n}')`, sil = `set session_replication_role=replica; delete from takvim_olaylari where ad='Deneme yağışı'; delete from islenen_konular where sube_id='${S}'; delete from yoklamalar where sube_id='${S}'; delete from subeler where id='${S}';`;
  const eski = (await q('select baslangic from donemler where aktif')).trim();
  await q(`${sil} update donemler set baslangic='2026-09-23' where aktif;
    insert into subeler(id,ders_id,ogretmen_id,kurum_id,ad,sinif_kodu,ders_gunu,baslangic,guncel_oturum_id)
      select '${S}',ders_id,ogretmen_id,kurum_id,'Cumartesi Deneme','DENE05',6,'2026-09-19',${o(14)} from subeler where id='${K}a1';
    insert into takvim_olaylari(baslangic,bitis,tur,ad,ders_yok) values('2026-10-17','2026-10-17','hava','Deneme yağışı',true);
    insert into islenen_konular(sube_id,tarih,oturum_id) values('${S}','2026-10-31',${o(5)}),('${S}','2026-10-31',${o(6)});
    insert into yoklamalar(sube_id,tarih,oturum_id,islendi) values('${S}','2026-12-19',${o(12)},true),('${S}','2026-12-26',${o(13)},true)`);
  try {
    for (const [ad, boy] of [['masa', undefined], ['tel', { width: 390, height: 844 }]]) {
      const p = await ac(0, K + '03', boy); p.on('pageerror', e => T(ad + ' sayfa hatası', false, e.message));
      await git(p, 'dersplan.html?sube=' + S, 3500);
      const L = await p.$$eval('.dp-tab tbody tr:not(.dp-ay)', l => l.map(r => [1, 2, 3].map(i => r.children[i].textContent.trim()))), bul = t => L.find(r => r[0].startsWith(t + ' Cumartesi')) || [];
      if (!boy) console.log(L.map(r => r.slice(0, 2).join(' ')).join(' · '));
      for (const [t, n] of [['21 Kasım', '1. dönem ara tatili'], ['30 Ocak', 'Yarıyıl tatili'], ['6 Şubat', 'Yarıyıl tatili'], ['13 Mart', '2. dönem ara tatili']]) T(`${ad}: ${t} ${n}`, bul(t)[1] === '–' && bul(t)[2] === n, bul(t));
      T(ad + ': konu tatilden sonraya kayar', +bul('28 Kasım')[1] === +bul('14 Kasım')[1] + 1, [bul('14 Kasım'), bul('28 Kasım')]);
      T(ad + ': iki konu işlenen hafta yazılır, sonrası sırayla (SQL 100)', bul('31 Ekim')[1] === '5, 6' && bul('7 Kasım')[1] === '7' && bul('12 Aralık')[1] === '11', [bul('31 Ekim'), bul('12 Aralık')]);
      T(ad + ': kaydı olan derslerin konusu aynı', bul('19 Aralık')[1] === '12' && bul('26 Aralık')[1] === '13', [bul('19 Aralık'), bul('26 Aralık')]);
      T(ad + ': listede 16–22 Kasım', /16 Kasım – 22 Kasım/.test(await p.$eval('.dp-olay', e => e.textContent)));
      T(ad + ': taşma yok', (await tas(p)) <= 0, await tas(p)); await foto(p, 'hafta-sonu-tatil-' + ad); await p.context().close();
    }
  } finally { await q(`${sil} update donemler set baslangic='${eski}' where aktif`); }
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
