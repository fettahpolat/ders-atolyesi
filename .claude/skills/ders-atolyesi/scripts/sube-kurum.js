// Şube seçtiren her yerde yalnız sol menüde seçili kurumun şubeleri çıkar (MIMARI 6.35). EKRAN=masa node tarayici.js sube-kurum.js (EKRAN boşsa ikisi de)
// Üç kurumlu öğretmen: A (Deneme 1), B (Öteki şube, bütün derslerde), C (şubesiz). Verisini sonunda siler.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, A = 'Deneme Bilgi Evi', B = 'Şube Deneme Kurumu', C = 'Şubesiz Deneme Kurumu', OZ = 'ozelislemvealgoritma';
const ders = k => `(select id from dersler where kod='${k}')`, kur = a => `(select id from kurumlar where ad='${a}')`;
const SIL = `set session_replication_role=replica;
delete from canli_dersler where sube_id in ('${K}e1','${K}e2','${K}e3','${K}e4','${K}a1'); delete from pc_oyun where sube_id in ('${K}e1','${K}e2','${K}e3','${K}e4');
delete from ogrenciler where id in ('${K}f1','${K}f2'); delete from subeler where id in ('${K}e1','${K}e2','${K}e3','${K}e4'); delete from yarisma_uyeleri where takim_id='${K}e6'; delete from yarisma_takimlari where id='${K}e6'; delete from yarismalar where id='${K}e5';
delete from kurum_uyeleri where kurum_id in (select id from kurumlar where ad in ('${B}','${C}')); delete from kurumlar where ad in ('${B}','${C}'); delete from oyun_setleri where ogretmen_id in ('${K}03','${K}08')`;
const VERI = `${SIL};
insert into kurumlar(ad) values('${B}'),('${C}'); insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}03',id,'ogretmen' from kurumlar where ad in ('${B}','${C}');
insert into dersler(kod,zumre_id,ad,kurum_turu,panelden) select '${OZ}',zumre_id,'İşlem ve Algoritma',null,true from dersler where kod='robotik' on conflict (kod) do update set kurum_turu=null;
insert into oturumlar(kod,ders_id,no,baslik) values('${OZ}-1',${ders(OZ)},1,'Deneme konusu') on conflict do nothing;
insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) values('${K}e1',${ders('robotik')},'${K}03','Öteki şube',${kur(B)}),('${K}e2',${ders(OZ)},'${K}03','Öteki algoritma',${kur(B)}),
 ('${K}e3',${ders('robotik')},'${K}08','Başkanın A şubesi',${kur(A)}),('${K}e4',${ders('robotik')},'${K}08','Başkanın B şubesi',${kur(B)});
insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}f1','${K}e1','Ö01','Ötekili Bir','3001'),('${K}f2','${K}e1','Ö02','Ötekili İki','3002');
insert into yarismalar(id,ad,olusturan) values('${K}e5','Deneme Yarışması','${K}03'); insert into yarisma_takimlari(id,yarisma_id,ad,olusturan) values('${K}e6','${K}e5','Karma Takım','${K}03'); insert into yarisma_uyeleri(takim_id,ogrenci_id) values('${K}e6','${K}f1')`;
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0, kusur = 0; const ol = (k, ad, ne) => { n++; if (!k) { kusur++; console.log('KALDI ' + ad + (ne === undefined ? '' : '\n  ' + JSON.stringify(ne).slice(0, 600))); } };
  const [h] = await sql(VERI); ol(!h, 'uydurma veri', h);
  const id = JSON.parse((await sql('select json_object_agg(ad,id) from kurumlar'))[1]);
  const y = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  const sayfa = async (uid, vp, rol) => { const p = await ac(0, K + uid, vp); if (rol) await p.addInitScript(([u, r]) => { if (origin !== 'null') localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: r, ad: r })); }, [K + uid, rol]); return p; };
  for (const [ek, vp] of [['masa', null], ['tel', TEL]].filter(x => !process.env.EKRAN || x[0] === process.env.EKRAN)) {
    const p = await sayfa('03', vp); p.on('pageerror', e => ol(false, ek + ' sayfa hatası', e.message));
    const goz = async ad => { ol(await tas(p) <= 1, ek + ' yana taşma: ' + ad, await tas(p)); await foto(p, 'sube-' + ad + '-' + ek); };
    const secili = () => p.evaluate(() => (JSON.parse(localStorage.getItem('da_kurum_ogt') || '{}')).id);
    const sec = (ad, s, ms) => p.evaluate(([u, i]) => localStorage.setItem('da_kurum_ogt', JSON.stringify({ kisi: u, id: i, gun: daKurumGun() })), [K + '03', ad ? id[ad] : '']).then(() => git(p, s, ms || 2200));
    await git(p, 'talepler.html', 800);

    // Canlı ders: tahtadaki "Dersi başlat"
    const cl = async () => { await p.click('#cnl-dug'); await p.waitForTimeout(300); return y(p, '#cnl-pan'); }, T = 'tahta-robotik-1.html';
    await sec(A, T); let t = await cl(); ol(/Deneme 1/.test(t) && !/Öteki/.test(t), ek + ' canlı ders: A kurumunda yalnız kendi şubesi', t); await goz('canli-a');
    await p.click('#cnl-pan [data-cn=kurum]'); await p.waitForTimeout(300); t = await y(p, '#cnl-pan');
    ol(/Öteki şube/.test(t) && !/Deneme 1/.test(t) && await secili() === id[B], ek + ' canlı ders: panelden kurum değişti', t);
    await sec(C, T); t = await cl(); ol(/Bu konuda Şubesiz Deneme Kurumu şuben yok/.test(t) && !(await p.$('#cnl-pan [name=cnl-s]')) && await p.$$eval('#cnl-pan [data-cn=kurum]', l => l.length) === 2, ek + ' canlı ders: şubesiz kurumda neden yazıyor', t); await goz('canli-bos');
    await sec('', T); t = await cl(); ol(/Deneme 1/.test(t) && /Öteki şube/.test(t) && !(await p.$('#cnl-pan [data-cn=kurum]')), ek + ' canlı ders: tüm kurumlarda hepsi', t);
    await sec(A, T + '?sube=' + K + 'e1'); t = await cl(); ol(/Öteki şube/.test(t) && !/Deneme 1/.test(t) && await p.$eval('#cnl-pan [name=cnl-s]', e => e.checked && e.value).catch(() => 0) === K + 'e1', ek + ' canlı ders: adresteki şube kurumunu seçti', t);
    // B'de başlayan ders, A seçilince de görünür ve bitirilir
    await p.click('#cnl-pan [data-cn=baslat]'); await p.waitForTimeout(900); t = await y(p, '#cnl-pan'); ol(/Ders sürüyor · Öteki şube/.test(t), ek + ' ders başladı', t);
    await sec(A, T); t = await cl(); ol(/Ders sürüyor · Öteki şube/.test(t) && await p.$('#cnl-pan [data-cn=bitir]') && await secili() === id[A], ek + ' süren ders öbür kurumda da görünüyor, tahtada', t);
    await git(p, 'sinif.html', 2500); t = await y(p, '#cnl-pan'); ol(/Ders sürüyor: Öteki şube/.test(t), ek + ' süren ders şeridi', t);
    await p.click('#cnl-pan [data-cn=bitir]'); await p.waitForTimeout(900); ol((await sql(`select count(*) from canli_dersler c where sube_id='${K}e1' and canli_suruyor(c)`))[1] === '0' && !(await p.$('#cnl-pan')), ek + ' ders öbür kurumdan bitti');

    // Kura
    const kura = async () => { await p.click('button[title="Kura çek"]'); await p.waitForTimeout(1500); return p.evaluate(() => ({ s: [...document.querySelectorAll('.ksube option')].map(o => o.textContent), b: document.querySelector('.kbilgi').innerText, m: document.querySelector('.kn input').value })); };
    await sec(A, T); let k = await kura(); ol(k.s.length >= 1 && k.s.includes('Deneme 1') && !k.s.some(x => /Öteki/.test(x)) && k.m === '3', ek + ' kura: A', k);
    await sec(B, T); k = await kura(); ol(k.s.join() === 'Öteki şube' && k.m === '2', ek + ' kura: B', k);
    await sec(C, T); k = await kura(); ol(!k.s.length && /Şubesiz Deneme Kurumu kurumunda şuben yok/.test(k.b), ek + ' kura: şubesiz kurum', k);
    await sec('', T); k = await kura(); ol(k.s.includes('Deneme 1') && k.s.includes('Öteki şube'), ek + ' kura: hepsi', k);
    await sec(A, T + '?sube=' + K + 'e1'); k = await kura(); ol(k.s.join() === 'Öteki şube' && k.m === '2', ek + ' kura: adresteki şube', k);

    // Oyunu sınıfa ver
    const oyun = async () => { await p.waitForSelector('[data-sekme],[data-hver],[data-ver]'); if (!(await p.$('[data-hver]'))) await p.click('[data-sekme=hazir]'); await p.click('[data-hver]'); await p.waitForTimeout(1200); return y(p, 'main'); };
    await sec(A, 'oyunlar.html'); t = await oyun(); ol(/Hangi şubeler/.test(t) && /Deneme 1/.test(t) && !/Öteki/.test(t), ek + ' oyun: A', t); await goz('oyun-a');
    ol(/Kurum: Deneme Bilgi Evi/.test(await y(p, '#da-kurum-serit')), ek + ' oyun sayfasında kurum satırı', await y(p, '#da-kurum-serit'));
    await sec(C, 'oyunlar.html'); t = await oyun(); ol(/Şubesiz Deneme Kurumu kurumunda şuben yok\. Başka kurumunu sol menüden/.test(t), ek + ' oyun: şubesiz kurum', t); await goz('oyun-bos');
    await sec('', 'oyunlar.html'); t = await oyun(); ol(/Deneme 1/.test(t) && /Öteki şube/.test(t), ek + ' oyun: hepsi', t);

    // PolatCraft sınıf dünyaları: açık dünya kurumu seçili olmasa da kapatılabilir
    const pc = () => y(p, '.pc-sube');
    await sec(A, 'polatcraft.html', 3000); t = await pc(); ol(/Deneme 1/.test(t) && !/Öteki/.test(t), ek + ' PolatCraft: A', t); await goz('pc-a');
    await sql(`insert into pc_oyun(sube_id,bitis) values('${K}e1',now()+interval '20 minutes')`);
    await git(p, 'polatcraft.html', 3000); t = await pc(); ol(/Deneme 1/.test(t) && /Öteki şube/.test(t) && !/Öteki algoritma/.test(t), ek + ' PolatCraft: açık dünya görünüyor', t);
    await sql(`delete from pc_oyun where sube_id='${K}e1'`);
    await sec(C, 'polatcraft.html', 3000); t = await y(p, 'main'); ol(/Şubesiz Deneme Kurumu kurumunda şuben yok/.test(t), ek + ' PolatCraft: şubesiz kurum', t);

    // Çalışma kâğıtları tablosu
    const kg = () => p.$$eval('#dr-etk-s option', l => l.map(o => o.textContent).join()).catch(() => ''), OT = 'ders.html?k=' + OZ + '-1';
    await sec(B, OT, 3000); t = await kg(); ol(t === 'Öteki algoritma', ek + ' çalışma kâğıtları: B', t || await y(p, 'main'));
    await sec(A, OT, 3000); t = await y(p, '#dr-etk'); ol(/Deneme Bilgi Evi kurumunda şuben yok/.test(t) && !(await p.$('#dr-etk-s')), ek + ' çalışma kâğıtları: A’da şube yok', t);

    // Yarışma: takıma öğrenci seçme ve takvimde öğrenciye göre
    const yar = async () => { await p.click('[data-ac="' + K + 'e5"]'); await p.waitForTimeout(400); await p.click('[data-sec-ac="' + K + 'e6"]'); await p.waitForTimeout(400); return { s: await p.$$eval('[data-s=sube] option', l => l.map(o => o.textContent).join()), a: await y(p, '#yr-aday'), u: await y(p, '#t-' + K + 'e6 .yr-uyeler') }; };
    await sec(A, 'yarismalar.html', 3000); k = await yar(); ol(/Deneme 1/.test(k.s) && !/Öteki/.test(k.s) && /Çınar/.test(k.a) && !/Ötekili/.test(k.a) && /Ötekili Bir/.test(k.u), ek + ' yarışma: A, takımdaki öbür kurumlu duruyor', k); await goz('yarisma-a');
    await sec('', 'yarismalar.html', 3000); k = await yar(); ol(/Deneme 1/.test(k.s) && /Öteki şube/.test(k.s) && /Ötekili İki/.test(k.a), ek + ' yarışma: hepsi', k);
    const tk = () => p.$$eval('[data-o=osube] option', l => l.map(o => o.textContent).join()).catch(() => '');
    await sec(B, 'yarisma-takvimi.html?g=ogrenci', 3500); t = await tk(); ol(/Öteki şube/.test(t) && !/Deneme 1/.test(t), ek + ' takvim: B', t);
    await sec(C, 'yarisma-takvimi.html?g=ogrenci', 3500); t = await y(p, 'main'); ol(/Şubesiz Deneme Kurumu kurumunda öğrencin yok/.test(t), ek + ' takvim: şubesiz kurum', t);
    await p.context().close();
  }
  // Zümre başkanı: yönetim rolünde süzme yok, öğretmen rolünde seçili kuruma uyar
  await sql(`insert into kurum_uyeleri(kisi_id,kurum_id,gorev) select '${K}08',id,'ogretmen' from kurumlar where ad in ('${A}','${B}') on conflict do nothing`);
  const z = await sayfa('08', null, 'zumre'); z.on('pageerror', e => ol(false, 'başkan sayfa hatası', e.message));
  await git(z, 'polatcraft.html', 3000); await z.evaluate(([u, i]) => localStorage.setItem('da_kurum_ogt', JSON.stringify({ kisi: u, id: i, gun: daKurumGun() })), [K + '08', id[A]]); await git(z, 'polatcraft.html', 3000);
  let t = await y(z, '.pc-sube'); ol(/Başkanın A/.test(t) && /Başkanın B/.test(t), 'başkan, yönetim rolü: hepsi', t); await z.context().close();
  const o = await sayfa('08', null, 'ogretmen'); await git(o, 'polatcraft.html', 3000); await o.evaluate(i => daKurumYaz(DA.profil.id, i), id[A]); await git(o, 'polatcraft.html', 3000);
  t = await y(o, '.pc-sube'); ol(/Başkanın A/.test(t) && !/Başkanın B/.test(t), 'başkan, öğretmen rolü: yalnız seçili kurum', t); await o.context().close();
  const [x] = await sql(SIL + `; delete from kurum_uyeleri where kisi_id='${K}08'`); ol(!x, 'veri silindi', x);
  console.log(`Şube ve kurum: ${n} denetim, ${kusur} kusur`); if (kusur) process.exit(1);
};
