// Panelde kaçıncı hafta ve yaklaşan tatiller, gerçek tarayıcıda (MIMARI 6.67). node tarayici.js yakin-tatil-ekran.js
// Takvimi ve programı bugüne göre yeniden kurar, geri almaz: aynı veritabanını kullanan öbür denemelerden sonra çalıştır.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
const VERI = `set session_replication_role=replica;
delete from takvim_olaylari where id is not null; update donemler set baslangic=current_date-90, bitis=current_date+180 where aktif;
insert into takvim_olaylari(baslangic,bitis,tur,ad,ders_yok,kurum_id) select current_date+a,current_date+b,t,ad,yok,k from (values
 (-30,-24,'ara_tatil','Geçmiş ara tatil',true,null::uuid),(2,2,'resmi_tatil','Deneme Bayramı <b>',true,null),(11,11,'diger','Bina bakımı',true,(select id from kurumlar where ad='Çocuk Üniversitesi')),
 (20,33,'yariyil','Deneme uzun tatili',true,null),(22,23,'resmi_tatil','İçteki bayram',true,null),(60,60,'resmi_tatil','Arife (yarım gün)',false,null),(80,80,'resmi_tatil','Uzak tatil',true,null)) x(a,b,t,ad,yok,k);
insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}03',id,'ogretmen' from kurumlar where ad='Çocuk Üniversitesi' on conflict do nothing;
update subeler set ders_gunu=extract(isodow from current_date+2), baslangic=current_date-90, guncel_oturum_id=(select id from oturumlar where kod='robotik-3') where id='${K}a1';
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,ders_gunu,baslangic,guncel_oturum_id) select ('${K}'||k)::uuid,d.id,'${K}03',a,(select id from kurumlar where ad=kr),extract(isodow from current_date+g),current_date-90+b,(select id from oturumlar o where o.ders_id=d.id and o.no=3)
 from (values('c1','robotik','Uzun adlı ikinci deneme şubesi','Deneme Bilgi Evi',2,0),('c2','tasarim','ÇÜ 5. sınıf A','Çocuk Üniversitesi',11,0),('c3','dijital','ÇÜ 4. sınıf B','Çocuk Üniversitesi',3,0)) x(k,ders,a,kr,g,b), dersler d where d.kod=x.ders;
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select '${K}c4',id,'${K}03','Tarihsiz şube',(select id from kurumlar where ad='Deneme Bilgi Evi') from dersler where kod='robotik';
insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select ('${K}d'||n)::uuid,'${K}03',program_donemi(),(select id from kurumlar where ad=kr),extract(isodow from current_date+g) from (values(1,'Deneme Bilgi Evi',2),(2,'Çocuk Üniversitesi',3)) x(n,kr,g);
insert into program_dersleri(gun_id,bas,bit,ad,sube_id) values('${K}d1','09:30','10:50','Deneme 1','${K}a1'),('${K}d1','13:00','14:20','İkinci','${K}c1'),('${K}d1','15:00','15:40','Satranç kulübü',null),('${K}d2','10:00','11:20','ÇÜ 4B','${K}c3')`;
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0, kusur = 0; const ol = (k, ad, ne) => { n++; if (!k) { kusur++; console.log('KALDI ' + ad + (ne ? '\n  ' + String(ne).replace(/\s+/g, ' ').slice(0, 700) : '')); } };
  const [h] = await sql(VERI); ol(!h, 'uydurma veri', h);
  const iso = async g => (await sql(`select extract(day from current_date+${g})||' '||(array['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'])[extract(month from current_date+${g})::int]`))[1];
  const hafta = (await sql(`select (date_trunc('week',current_date)::date-date_trunc('week',current_date-90)::date)/7+1`))[1], iki = await iso(2);
  const y = (p, s) => p.$eval(s, e => e.innerText).catch(() => '');
  for (const [ek, vp] of [['masa', null], ['tel', TEL]]) {
    const p = await ac(0, K + '03', vp); p.on('pageerror', e => ol(false, ek + ' sayfa hatası', e.message));
    await p.addInitScript(() => { try { localStorage.removeItem('da_kurum'); } catch (e) {} });
    await git(p, 'panel.html', 3500);
    const kurumlar = await p.$$eval('#yan-kurum option', l => l.map(o => [o.value, o.textContent])).catch(() => []);
    const sec = async ad => { const k = await p.$('#yan-kurum'); if (!k) return ol(false, ek + ' kurum seçici yok'); const v = kurumlar.find(x => ad.test(x[1])); if (!v) return ol(false, ek + ' kurum yok: ' + ad, JSON.stringify(kurumlar));
      await p.$eval('#yan-kurum', (e, d) => { e.value = d; e.dispatchEvent(new Event('change', { bubbles: true })); }, v[0]); await p.waitForTimeout(3500); };
    await sec(/Tüm/);
    let t = await y(p, '.pkarsi'), l = await y(p, '.tat-kart');
    ol(t.includes('Akademik takvime göre ' + hafta + '. hafta') || t.replace(/\s+/g, ' ').includes('Akademik takvime göre ' + hafta + '. hafta'), ek + ' hafta satırı ' + hafta, t);
    const s = await p.$$eval('.tat-kart>.tat-liste>.tat-satir', a => a.map(e => e.textContent)); ol(s.length === 3, ek + ' ilk üç tatil', s.join(' || '));
    ol(/Deneme Bayramı <b>/.test(s[0]) && s[0].includes('2 gün sonra') && s[0].includes(iki), ek + ' ilk tatil adı ve günü', s[0]);
    ol(/3 ders yapılmayacak/.test(s[0]) && /Deneme 1.*09\.30–10\.50.*Uzun adlı ikinci deneme şubesi.*13\.00–14\.20/.test(s[0]) && /Satranç kulübü.*15\.00–15\.40/.test(s[0]), ek + ' o gün olmayacak dersler ve saatleri', s[0]);
    ol(!/ÇÜ/.test(s[0]), ek + ' o gün dersi olan şubeler dışında ders yazılmıyor', s[0]);
    ol(/Bina bakımı/.test(s[1]) && /yalnız Çocuk Üniversitesi/.test(s[1]) && /1 ders yapılmayacak/.test(s[1]) && /ÇÜ 5\. sınıf A/.test(s[1]) && !/Deneme 1/.test(s[1]), ek + ' kurumun kendi tatili', s[1]);
    ol(/Deneme uzun tatili/.test(s[2]) && /içinde: İçteki bayram/.test(s[2]) && /10 ders yapılmayacak/.test(s[2]), ek + ' uzun tatil', s[2]);
    ol(!/Geçmiş/.test(l) && /Sonraki tatiller \(2\)/.test(l) && /Tarihsiz şube/.test(l), ek + ' geçmiş yok, sonrakiler ve tarihsiz şube yazıyor', l);
    const pl = await p.$$eval('.tat-plan', a => a.map(e => e.textContent)); ol(pl.length >= 4 && pl.every(x => /Takvime göre olması gereken: Oturum \d+/.test(x)) && pl.some(x => /geride/.test(x)), ek + ' şubenin takvimdeki yeri', pl.join(' | '));
    ol(await p.$$eval('.palt button', a => a.every(b => b.textContent !== 'Yaklaşan tatiller')), ek + ' kart ayrı bölüm düğmesi olmadı');
    await foto(p, 'tatil-ogretmen-' + ek);
    await p.$$eval('.tat-kart details', a => a.forEach(d => { d.open = true; })); ol(await tas(p) <= 1, ek + ' yana taşma', await tas(p)); await foto(p, 'tatil-ogretmen-acik-' + ek);
    const dar = await p.$$eval('.tat-kart *', a => a.filter(e => e.getBoundingClientRect().right > innerWidth + 1).length); ol(!dar, ek + ' kartta sağa taşan öğe', dar);
    await sec(/Çocuk/); l = await p.$$eval('.tat-kart>.tat-liste>.tat-satir', a => a.map(e => e.textContent)).then(a => a[0] || '');
    ol(/Bu kurumda o gün dersin yok\. Öbür kurumunda 3 ders yapılmayacak/.test(l), ek + ' seçili kurumda ders yok', l); await foto(p, 'tatil-ogretmen-kurum-' + ek);
    await p.context().close();
    const z = await ac(0, K + '08', vp); z.on('pageerror', e => ol(false, ek + ' başkan sayfa hatası', e.message));
    await z.addInitScript(u => { if (origin !== 'null') localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: 'zumre', ad: 'Zümre başkanı' })); }, K + '08');
    await git(z, 'panel.html', 4500); l = await z.$$eval('.tat-kart>.tat-liste>.tat-satir', a => a.map(e => e.textContent)); t = await y(z, '.pkarsi');
    ol(new RegExp(hafta + '\\. hafta').test(t) && l.length === 3, ek + ' başkan: hafta ve üç tatil', t + l.join('||')); ol(/2 ders yapılmayacak/.test(l[0] || '') && /Deneme Öğretmen/.test(l[0] || ''), ek + ' başkan: ders ve öğretmeni', l[0]);
    ol(await tas(z) <= 1, ek + ' başkan yana taşma'); await foto(z, 'tatil-baskan-' + ek);
    if (ek === 'masa') { // boş durumlar
      await sql(`update takvim_olaylari set baslangic=current_date-20, bitis=current_date-20 where id is not null; update donemler set baslangic=current_date+10 where aktif`);
      await git(z, 'panel.html', 4500); ol(/Takvimde yaklaşan tatil yok/.test(await y(z, '.tat-kart')), 'tatil yoksa', await y(z, '.tat-kart')); ol(/eğitim yılı başlangıcı/.test(await y(z, '.pkarsi')), 'yıl başlamadıysa', await y(z, '.pkarsi'));
      await sql(`update sistem_modulleri set aktif=false where kod='takvim'`); await git(z, 'panel.html', 4500); ol(!(await z.$('.tat-kart')) && !(await z.$('.tat-hafta')), 'takvim modülü kapalıysa'); await sql(`update sistem_modulleri set aktif=true where kod='takvim'`);
      await sql(`delete from takvim_olaylari where id is not null; update donemler set baslangic=current_date-90 where aktif; insert into takvim_olaylari(baslangic,bitis,tur,ad,ders_yok) values(current_date-1,current_date+3,'ara_tatil','Süren tatil',true),(current_date+2,current_date+2,'resmi_tatil','Deneme Bayramı',true)`);
      await git(z, 'panel.html', 4500); ol(/Sürüyor/.test(await y(z, '.tat-kart')) && /Bugün tatil|Bu hafta tatil/.test(await y(z, '.pkarsi')), 'tatil sürerken', await y(z, '.pkarsi')); await foto(z, 'tatil-suruyor');
      const [x] = await sql(VERI.replace(/insert into (kurum_uyeleri|subeler|program_\w+)\([^;]*;?/g, '')); ol(!x, 'veri geri kuruldu', x);
    }
    await z.context().close();
  }
  console.log(`${n} denetim, ${kusur} kusur`); if (kusur) process.exitCode = 1;
};
