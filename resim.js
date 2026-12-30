const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, SUBE = K + 'a1';
module.exports = async ({ ac, git, sql }) => {
  require('fs').mkdirSync('/tmp/r', { recursive: true });
  const j = (p, n, el) => (el || p).screenshot({ path: '/tmp/r/' + n + '.jpg', type: 'jpeg', quality: 72 });
  await sql(`update subeler set baslangic='2026-09-22', ders_gunu=2 where id='${SUBE}'; insert into zumre_takip_dosyalari(zumre_id,kurum_id,url) select d.zumre_id,k.id,'https://docs.google.com/spreadsheets/d/deneme/edit' from dersler d, kurumlar k where d.kod='robotik' and k.ad='Deneme Bilgi Evi'`);
  for (const [ad, boy] of [['masa', null], ['tel', TEL]]) {
    let p = await ac(0, K + '03', boy || undefined); await git(p, 'dersplan.html?sube=' + SUBE, 3500);
    await (await p.$('#konu-is')).scrollIntoViewIfNeeded(); await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400); await j(p, 'plan-' + ad);
    await p.click('[data-ki=yok]'); await p.frameLocator('.kni-pen iframe').locator('#y-tarih').waitFor(); await p.waitForTimeout(700); await j(p, 'yoklama-' + ad);
    await p.goBack(); await p.waitForTimeout(500); await p.click('[data-ki=kaz]'); await p.frameLocator('.kni-pen iframe').locator('[data-a=kaz-kaydet]').waitFor(); await p.waitForTimeout(700); await j(p, 'degerlendir-' + ad);
    await git(p, 'robotik-3.html?sube=' + SUBE, 3500); await p.evaluate(() => document.querySelector('#konu-is').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await j(p, 'konu-' + ad);
    p = await ac(0, K + '08', boy || undefined); await p.addInitScript(u => localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: 'zumre', ad: 'Zümre başkanı' })), K + '08');
    await git(p, 'profil.html', 2500); await p.evaluate(() => document.querySelector('#pf-excel').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await j(p, 'profil-' + ad);
  }
  // koyu
  const p = await ac(0, K + '03'); await p.addInitScript(() => localStorage.setItem('da_tema', 'koyu')); await git(p, 'dersplan.html?sube=' + SUBE, 3500); await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(400); await j(p, 'plan-koyu');
};
