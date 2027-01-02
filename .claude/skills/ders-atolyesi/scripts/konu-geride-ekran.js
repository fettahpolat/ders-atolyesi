// Şu anki konu işlenmiş konunun gerisinde (6.38, 2026-12-29): uyarı, "geç" düğmesi, Kaydet konuyu yazmaz, geri dönüşte onay. tarayici.js ile, önce kur.sh.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  const o2 = await q("select o.id from subeler s join oturumlar o on o.ders_id=s.ders_id where s.id='" + K + "a1' and o.no=2");
  const o1 = await q("select o.id from subeler s join oturumlar o on o.ders_id=s.ders_id where s.id='" + K + "a1' and o.no=1");
  const o3 = await q("select o.id from subeler s join oturumlar o on o.ders_id=s.ders_id where s.id='" + K + "a1' and o.no=3");
  await q("update subeler set guncel_oturum_id='" + o2 + "' where id='" + K + "a1'");
  await q("delete from yoklamalar where sube_id='" + K + "a1'; insert into yoklamalar (sube_id,tarih,oturum_id,islendi) values ('" + K + "a1','2026-12-27','" + o2 + "',true)");
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  for (const [ad, boy] of [['masa', null], ['tel', TEL]]) {
    const p = await ac(0, K + '03', boy || undefined);
    const yaz = []; p.on('request', r => { if (r.method() === 'PATCH' && /subeler/.test(r.url())) yaz.push(r.postData()); });
    p.on('dialog', d => yaz.push('SORU:' + d.message())); // tarayici.js soruyu kabul eder
    await git(p, 'sinif.html?sube=' + K + 'a1&sekme=ayar', 2500);
    const t = await m(p, '.ilerleme .mf-uyari', 400).catch(() => 'uyarı yok');
    T(ad + ': uyarı görünür', /Oturum 2 27\.12\.2026 tarihinde işlendi/.test(t) && /Oturum 3’e geç/.test(t), t);
    T(ad + ': taşma yok', (await tas(p)) === 0, await tas(p));
    await foto(p, 'konu-' + ad);
    if (ad === 'masa') {
      await p.click('[data-a="ilerleme-kaydet"]'); await p.waitForTimeout(1200);
      T('Kaydet konu yazmaz', yaz.length === 1 && !/guncel_oturum_id/.test(yaz[0]), yaz);
      yaz.length = 0; await git(p, 'sinif.html?sube=' + K + 'a1&sekme=ayar', 2000);
      await p.click('[data-a="konu-sec"]'); await p.waitForTimeout(1200);
      T('Geç düğmesi Oturum 3 yazar', yaz.length === 1 && yaz[0].includes('"' + o3 + '"'), yaz);
      yaz.length = 0; await git(p, 'sinif.html?sube=' + K + 'a1&sekme=ayar', 2000);
      await p.selectOption('#ilr-oturum', o2); await p.click('[data-a="ilerle"][data-y="-1"]'); await p.waitForTimeout(1000);
      T('işlenmiş konuya geri dönerken sorar, onaylanınca yazar', yaz.length === 2 && /^SORU:Oturum 2/.test(yaz[0]) && yaz[1].includes('"' + o1 + '"'), yaz);
    }
  }
  // işlenmemişse uyarı yok
  await q("update subeler set guncel_oturum_id='" + o3 + "' where id='" + K + "a1'");
  const p = await ac(0, K + '03'); await git(p, 'sinif.html?sube=' + K + 'a1&sekme=ayar', 2500);
  T('konu ilerideyken uyarı yok', !(await p.$('.ilerleme .mf-uyari')));
  await q("delete from yoklamalar where sube_id='" + K + "a1'; update subeler set guncel_oturum_id=null where id='" + K + "a1'");
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
