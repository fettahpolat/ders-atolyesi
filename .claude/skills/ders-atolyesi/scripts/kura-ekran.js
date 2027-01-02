// Tahta kurasında kimler çıkar (98, MIMARI 6.4.1): kimse yokken ad yok, giriş yapan kutu açıkken eklenir, "yok" işaretlenen çıkar,
// kutu o an dersi olan şubeyle açılır. tarayici.js ile, önce kur.sh. Saatler now() etrafında; gece yarısına yakınken atlanır.
const K = '00000000-0000-4000-8000-0000000000';
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  if (await q("select (now() at time zone 'Europe/Istanbul')::time not between '01:00' and '22:30'") === 't') return console.log('Gece yarısına yakın: atlandı.');
  const bugun = "(now() at time zone 'Europe/Istanbul')::date", saat = dk => "(now() at time zone 'Europe/Istanbul' + interval '" + dk + " minutes')::time";
  // a1'in dersi sürüyor; a7 aynı öğretmenin, alfabede önce gelen ve dersi olmayan şubesi
  await q(`set session_replication_role=replica; delete from takvim_olaylari where true; delete from donemler where true; delete from program_dersleri where true; delete from program_gunleri where true;
    delete from ogrenci_giris_yoklama where true; delete from yoklama_kayit where true; delete from yoklamalar where true;
    insert into donemler(id,ad,baslangic,bitis,aktif) values('${K}e0','Deneme yılı',current_date-400,current_date+800,true);
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,ders_gunu) select '${K}a7',ders_id,ogretmen_id,'Acil 1',kurum_id,extract(isodow from ${bugun}) from subeler where id='${K}a1' on conflict do nothing;
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}b7','${K}a7','Ö01','Başka Şubeli','1007') on conflict do nothing;
    insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select '${K}f1',ogretmen_id,'${K}e0',kurum_id,extract(isodow from ${bugun}) from subeler where id='${K}a1';
    insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values('${K}d1','${K}f1',${saat(-20)},${saat(40)},'x','${K}a1'),('${K}d2','${K}f1',${saat(-50)},${saat(-21)},'y','${K}a7');
    insert into yoklamalar(id,sube_id,tarih,oturum_id) select '${K}c1','${K}a1',${bugun}-7,o.id from oturumlar o where kod='robotik-1';
    insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select '${K}c1',id,'var' from ogrenciler where sube_id='${K}a1'`);
  const giris = o => q(`insert into ogrenci_giris_yoklama(sube_id,ogrenci_id,tarih) values('${K}a1','${K}${o}',${bugun}) on conflict (sube_id,ogrenci_id,tarih) do update set giris_zamani=now()`);
  const durum = (o, d) => q(`insert into yoklamalar(id,sube_id,tarih,oturum_id) select '${K}c2','${K}a1',${bugun},o.id from oturumlar o where kod='robotik-1' on conflict do nothing;
    delete from yoklama_kayit where yoklama_id='${K}c2' and ogrenci_id='${K}${o}'; insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) values('${K}c2','${K}${o}','${d}')`);
  const p = await ac(0, K + '03'); await git(p, 'tahta-robotik-1.html', 2500);
  const ac1 = () => p.locator('.bnav button.tool', { hasText: 'Kura' }).click(), bilgi = re => p.waitForFunction(r => new RegExp(r).test(document.querySelector('.kbilgi').textContent), re, { timeout: 20000 }).then(() => true, () => false);
  const hal = () => p.evaluate(() => ({ kapali: document.querySelector('.kdraw').classList.contains('bos'), ad: document.querySelector('.knum').textContent, liste: [...document.querySelectorAll('.kliste li')].map(x => x.textContent), sube: document.querySelector('.ksube select').value.slice(-2), not: document.querySelector('.kbilgi').textContent }));
  const cek = async () => { await p.click('.kdraw'); await p.waitForFunction(() => document.querySelector('.knum').classList.contains('kcikti'), null, { timeout: 15000 }); return hal(); };
  await ac1(); T('geçen haftanın yoklaması doluyken bile boş: nedenini yazar', await bilgi('henüz giriş yapan yok'), await hal());
  let h = await hal(); T('o an dersi olan şubeyle açılır', h.sube === 'a1', h); T('Çek soluk, ad yok', h.kapali && h.ad === '?' && !h.liste.length, h);
  await foto(p, 'kura-bos'); T('taşma yok', (await tas(p)) === 0);
  await p.click('.kdraw'); await p.waitForTimeout(800); h = await hal(); T('boşken Çek\'e basınca da ad çıkmaz', h.ad === '?' && !h.liste.length, h);
  await giris('b2'); T('kutu açıkken giriş yapan kendiliğinden eklenir', await bilgi('giriş yapan 1 öğrenci'), await hal());
  h = await cek(); T('yalnız giriş yapan çıkar', h.ad === 'İpek Örnek' && h.liste.length === 1, h); await foto(p, 'kura-giris');
  await durum('b2', 'yok'); await durum('b1', 'gec'); T('yok işaretlenen çıkar, gelen eklenir', await bilgi('yoklamada gelen 1 öğrenci'), await hal());
  h = await cek(); T('yok işaretlenen artık çekilmez', h.ad === 'Çınar Deneme' && h.liste.join() === 'Çınar Deneme', h);
  await p.click('.kpanel .tx'); await giris('b3'); await ac1(); T('yeniden açılınca liste tazelenir', await bilgi('2 öğrenci var: derse giriş yapanlar ve'), await hal());
  await p.selectOption('.ksube select', K + 'a7'); T('ders saati olmayan şubede nedenini yazar', await bilgi('ders saati değil|henüz giriş yapan yok'), await hal()); h = await hal(); T('o şubede de ad çıkmaz', h.kapali && h.ad === '?' && !h.liste.length, h);
  await git(p, 'tahta-robotik-2.html', 2500); await ac1(); await bilgi('.'); h = await hal(); T('elle seçilen şube sonraki tahtada da durur', h.sube === 'a7', h);
  await git(p, 'tahta-robotik-2.html?sube=' + K + 'a1', 2500); await ac1(); await bilgi('öğrenci var'); h = await hal(); T('bağlantıdaki şube önce gelir', h.sube === 'a1' && !h.kapali, h);
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
