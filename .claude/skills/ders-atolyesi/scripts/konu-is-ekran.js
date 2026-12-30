// Bu konunun işleri (6.83): ders planında ve konu sayfasında Excel, yoklama, değerlendirme, işlendi; Profilim'de kurum bağlantıları.
// Önce kur.sh:  SURE=240000 node tarayici.js konu-is-ekran.js   Tabloya yazma yerelde yok sayılır; yoklamayı gerçekten kaydetme gercek.js'te denenir.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, SUBE = K + 'a1';
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  const rol = (p, u, kod) => p.addInitScript(([u, k]) => localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: k, ad: k })), [u, kod]);
  const excel = async p => { await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); await p.context().route(/docs\.google\.com/, r => r.fulfill({ contentType: 'text/html', body: '<h1>Deneme Excel</h1>' })); };
  // Bölümün yazısı, uzun konu listesi olmadan
  const is = p => p.$eval('#konu-is', e => [...e.querySelectorAll('.kni-konu,.kni-dug,.kni-msg,.kni-not')].map(x => x.innerText).join(' / '));
  const pano = p => p.evaluate(() => navigator.clipboard.readText());
  const o14 = await q("select id from oturumlar where kod='robotik-14'"), kz = await q("select icerik->'notebook'->>'kazanim' from oturumlar where kod='robotik-3'");
  await q(`update subeler set baslangic='2026-09-22', ders_gunu=2 where id='${SUBE}'; delete from yoklamalar where sube_id='${SUBE}'; delete from zumre_takip_dosyalari`);

  // Zümre başkanı bağlantıyı girer
  let b = await ac(0, K + '08'); await rol(b, K + '08', 'zumre'); await git(b, 'profil.html', 2500);
  T('başkan: her kurum için bir satır', (await b.$$('#pf-excel input')).length === +(await q('select count(*) from kurumlar where aktif')), await m(b, '#pf-excel'));
  const kutu = b.locator('#pf-excel label', { hasText: 'Deneme Bilgi Evi' }).locator('input');
  await kutu.fill('https://ornek.com/dosya'); await b.click('[data-p=excel]'); await b.waitForTimeout(500);
  T('başkan: Drive dışı adres kabul edilmez', /docs\.google\.com/.test(await m(b, '#pf-msg-excel')) && (await q('select count(*) from zumre_takip_dosyalari')) === '0', await m(b, '#pf-msg-excel'));

  // Bağlantı yokken öğretmen
  let p = await ac(0, K + '03'); await excel(p); await git(p, 'dersplan.html?sube=' + SUBE, 3500);
  T('bağlantı yokken: yalnız kopyalar, nedenini yazar', /henüz girilmedi/.test(await is(p)) && !(await p.$('[data-ki=excel]')) && !!(await p.$('[data-ki=kopya]')), await is(p));
  await foto(p, 'konu-is-baglanti-yok');

  await kutu.fill('https://docs.google.com/spreadsheets/d/deneme/edit#gid=0'); await b.click('[data-p=excel]'); await b.waitForTimeout(900);
  T('başkan: bağlantı kaydedildi', /kaydedildi/.test(await m(b, '#pf-msg-excel')) && /deneme/.test(await q('select url from zumre_takip_dosyalari')), await m(b, '#pf-msg-excel'));
  T('başkan: taşma yok', (await tas(b)) <= 0, await tas(b)); await foto(b, 'konu-is-profil');
  await b.context().close(); b = await ac(0, K + '08', TEL); await rol(b, K + '08', 'zumre'); await git(b, 'profil.html', 2500);
  T('başkan telefon: kayıtlı bağlantı görünür, taşma yok', (await tas(b)) <= 0 && (await b.$$('#pf-excel a')).length === 1, await tas(b)); await foto(b, 'konu-is-profil-tel');
  await git(b, 'dersplan.html?sube=' + SUBE, 3000); T('başkan rolünde ders planında bölüm çıkmaz', !(await b.$('#konu-is')));
  await b.context().close();
  b = await ac(0, K + '08'); await git(b, 'profil.html', 2500); T('öğretmen rolündeki başkana rol değiştirmesi söylenir', /Zümre başkanı rolüne geç/.test(await m(b, '#pf-excel')) && !(await b.$('#pf-excel input'))); await b.context().close();

  for (const [ad, boy] of [['masa', null], ['tel', TEL]]) {
    await q(`delete from yoklamalar where sube_id='${SUBE}'; update subeler set guncel_oturum_id=null where id='${SUBE}'`);
    p = await ac(0, K + '03', boy || undefined); await excel(p); await git(p, 'dersplan.html?sube=' + SUBE, 3500);
    T(ad + ': bölüm sayfanın en altında', await p.evaluate(() => document.querySelector('#dp').lastElementChild.id === 'konu-is'));
    const o3 = await q("select id from oturumlar where kod='robotik-3'");
    await p.selectOption('[data-ki=konu]', o3); await p.waitForTimeout(1200);
    const [yeni] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-ki=excel]')]); await yeni.waitForLoadState();
    T(ad + ': Excel yeni sekmede açıldı', /spreadsheets\/d\/deneme/.test(yeni.url()), yeni.url()); await yeni.close(); await p.bringToFront();
    const t = await pano(p);
    T(ad + ': konu ile kazanım ve etkinlik iki hücre olarak kopyalandı', t.split('\t').length === 2 && /^Kısayol Tuşları\tKazanım: /.test(t) && t.includes(kz.replace(/\s+/g, ' ').trim()) && / Etkinlik: /.test(t) && !/\n/.test(t), t);
    T(ad + ': kopyalandığı yazıyor', /Kopyalandı/.test(await m(p, '.kni-msg')));
    T(ad + ': taşma yok', (await tas(p)) <= 0, await tas(p)); await foto(p, 'konu-is-plan-' + ad);
    // Yoklama penceresi
    await p.click('[data-ki=yok]'); const f = p.frameLocator('.kni-pen iframe'); await f.locator('#y-tarih').waitFor({ timeout: 15000 });
    T(ad + ': pencerede yalnız yoklama var, konu seçili', (await f.locator('.sb-kart').isHidden()) && (await f.locator('header.top').isHidden()) && !(await f.locator('.yan').count()) && (await f.locator('[data-k=konu]').inputValue()) === o3);
    T(ad + ': pencerede yana taşma yok', await p.evaluate(() => { const w = document.querySelector('.kni-pen iframe').contentWindow; return w.document.documentElement.scrollWidth <= w.innerWidth; }));
    await p.screenshot({ path: '/tmp/da-deneme/resim/konu-is-yoklama-' + ad + '.png' });
    await p.goBack(); await p.waitForTimeout(500); T(ad + ': geri tuşu pencereyi kapatır, sayfada kalır', !(await p.$('.kni-ort')) && /dersplan/.test(p.url()), p.url());
    // Yoklama yokken işlendi yapılmaz, yoklama açılır
    await p.click('[data-ki=islendi]'); await p.waitForSelector('.kni-ort'); T(ad + ': yoklama yoksa işlendi yapmaz, yoklamayı açar', /Önce bu konunun yoklamasını al/.test(await m(p, '.kni-msg')));
    await p.click('[data-kapat]'); await p.waitForTimeout(500);
    // Değerlendirme penceresi: kaydedince üst sayfa yenilenir, konu seçili kalır
    await p.click('[data-ki=kaz]'); await f.locator('[data-a=kaz-kaydet]').waitFor({ timeout: 15000 });
    await p.screenshot({ path: '/tmp/da-deneme/resim/konu-is-degerlendir-' + ad + '.png' });
    await f.locator('input[type=radio][value="3"]').first().check();
    await f.locator('[data-a=kaz-kaydet]').click(); await p.waitForTimeout(2500); await p.click('[data-kapat]'); await p.waitForTimeout(3000);
    T(ad + ': değerlendirmeden dönünce konu seçili kalır', (await p.$eval('[data-ki=konu]', e => e.value)) === o3 && !(await p.$('.kni-ort')));
    // Yoklaması olan konu işlendi yapılır, şube ilerler
    await q(`insert into yoklamalar(id,sube_id,tarih,oturum_id) values ('${K}e1','${SUBE}','2026-10-06','${o3}'); insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select '${K}e1',id,'var' from ogrenciler where sube_id='${SUBE}'`);
    await p.selectOption('[data-ki=konu]', o14); await p.waitForTimeout(800); await p.selectOption('[data-ki=konu]', o3); await p.waitForTimeout(1200);
    T(ad + ': yoklamanın tarihi yazıyor', /06\.10\.2026/.test(await is(p)));
    await p.click('[data-ki=islendi]'); await p.waitForTimeout(4000);
    const s = await q(`select y.islendi, o.no, (select count(*) from yoklama_kayit where yoklama_id=y.id and durum='var') from yoklamalar y join subeler s on s.id=y.sube_id left join oturumlar o on o.id=s.guncel_oturum_id where y.id='${K}e1'`);
    T(ad + ': konu işlendi, şube Oturum 4e geçti, yoklama değişmedi', s === 't|4|3', s);
    T(ad + ': işlendi yazıyor, düğme kalkıyor', /Konu işlendi ✓/.test(await is(p)) && !(await p.$('[data-ki=islendi]')) && /Oturum 4 konusuna geçti/.test(await m(p, '.kni-msg')), await is(p));
    // Konunun kendi sayfası
    await git(p, 'robotik-3.html?sube=' + SUBE, 3500);
    T(ad + ': konu sayfasında da en altta', /Kısayol Tuşları/.test(await is(p)) && (await p.evaluate(() => document.querySelector('#konu-is').nextElementSibling.className === 'snav')), await is(p));
    T(ad + ': konu sayfasında taşma yok', (await tas(p)) <= 0, await tas(p)); await (await p.$('#konu-is')).screenshot({ path: '/tmp/da-deneme/resim/konu-is-konu-' + ad + '.png' });
    await p.context().close();
  }
  // Öğrenci ve ziyaretçi görmez
  p = await ac(1); await git(p, 'portfolyo.html', 2000); await git(p, 'robotik-3.html', 2500); T('öğrenci görmez', await p.locator('#konu-is').isHidden()); await p.context().close();
  p = await ac(0); await git(p, 'robotik-3.html', 2000); T('ziyaretçi görmez', await p.locator('#konu-is').isHidden()); await p.context().close();
  // SQL 90 canlıda değilken sayfa eskisi gibi çalışır
  await q('alter function sube_takip_dosyasi(uuid) rename to sube_takip_dosyasi_yok; alter function takip_dosyasi_listesi(uuid) rename to takip_dosyasi_listesi_yok');
  try {
    p = await ac(0, K + '03'); await git(p, 'dersplan.html?sube=' + SUBE, 3500); T('90 yokken: kopyalar, bağlantıdan söz etmez', !!(await p.$('[data-ki=kopya]')) && !/henüz girilmedi/.test(await is(p))); await p.context().close();
    p = await ac(0, K + '08'); await rol(p, K + '08', 'zumre'); await git(p, 'profil.html', 2500); T('90 yokken: Profilim eskisi gibi', await p.locator('#pf-excel').isHidden() && /Bilgilerim/.test(await m(p, 'main', 900)));
  } finally { await q('alter function sube_takip_dosyasi_yok(uuid) rename to sube_takip_dosyasi; alter function takip_dosyasi_listesi_yok(uuid) rename to takip_dosyasi_listesi'); }
  await q(`delete from yoklamalar where sube_id='${SUBE}'; delete from zumre_takip_dosyalari; update subeler set guncel_oturum_id=null, baslangic=null, ders_gunu=null where id='${SUBE}'`);
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
