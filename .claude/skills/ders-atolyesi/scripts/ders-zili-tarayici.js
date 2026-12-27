// Ders zili gerçek tarayıcıda, gerçek saatle (6.65): ayar ekranı, tahta, öğrenci bilgisayarı, saati ve saat dilimi yanlış bilgisayar, iki sekme.
// Önce kur.sh. SURE=600000 node tarayici.js ders-zili-tarayici.js, başına SES_IZNI=1   (yaklaşık 4 dakika; zil saatleri dakikalık olduğundan beklenir)
// İstanbul'da gece 23.45-01.30 arası çalışmaz: dersler gece yarısını aşamaz.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, tas, foto, sql }) => {
  let n = 0; const kusur = [], bek = (ok, ad, ek) => { n++; if (!ok) kusur.push(ad); console.log((ok ? 'TAMAM ' : 'KALDI ') + ad + (ok || ek === undefined ? '' : ' ' + JSON.stringify(ek))); };
  const q = async s => { const [e, o] = await sql(s); if (e) { kusur.push('sql: ' + e); console.log('SQL', e); } return o; };
  const saatler = async () => (await q(`select to_char(now() at time zone 'Europe/Istanbul','HH24 MI SS')`)).split(' ').map(Number);
  const [hh, mm] = await saatler(), dk0 = hh * 60 + mm; if (dk0 < 90 || dk0 > 1425) { console.log('Gece yarısına yakın: zil denemesi atlandı.'); return; }
  const sa = d => ('0' + Math.floor(d / 60)).slice(-2) + ':' + ('0' + d % 60).slice(-2);
  const durum = p => p.evaluate(() => window.daDersZili ? daDersZili.durum() : null), yazi = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  const izle = p => p.on('pageerror', e => kusur.push('sayfa hatası: ' + e.message));
  // Bilgisayarın saati yanlış: Date kayar, performance.now kaymaz (gerçekte de böyle). window.__kay sonradan değiştirilebilir.
  const saatBoz = async (p, ms, dilim) => {
    await p.addInitScript(k => { const D0 = Date, simdi = D0.now.bind(D0); window.__kay = k;
      window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(simdi() + window.__kay); } static now() { return simdi() + window.__kay; } }; }, ms);
    if (dilim) await (await p.context().newCDPSession(p)).send('Emulation.setTimezoneOverride', { timezoneId: dilim });
  };
  await q(`set session_replication_role=replica; delete from takvim_olaylari where current_date between baslangic and bitis; delete from program_gunleri;
    update donemler set baslangic=least(baslangic,current_date-30), bitis=greatest(bitis,current_date+30) where id=program_donemi();
    insert into program_gunleri(id,ogretmen_id,donem_id,kurum_id,gun) select ('${K}e'||g)::uuid,'${K}03',program_donemi(),(select id from kurumlar where ad='Deneme Bilgi Evi'),extract(isodow from (now() at time zone 'Europe/Istanbul')::date+g) from generate_series(0,1) g;
    insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values('${K}f1','${K}e0','00:10','${sa(dk0 + 12)}','x','${K}a1'),('${K}f3','${K}e1','10:00','11:05','Yarının dersi',null)`);

  // 1. Ayar ekranı, masaüstü ve telefon
  for (const [ekran, vp] of [['masa'], ['tel', TEL]]) {
    const o = await ac(0, K + '03', vp); izle(o); await git(o, 'program.html', 2500);
    if (ekran === 'masa') {
      bek(/Zil kapalı/.test(await yazi(o, '#zil')) && !(await o.locator('#zil select').count()), 'zil başta kapalı');
      await o.check('#zil [data-z=acik]'); await o.waitForSelector('#zil select');
      bek(/Bugün:.*ders bitiyor/.test(await yazi(o, '#zil')), 'açınca bugünün zilleri yazıyor', await yazi(o, '#zil'));
      await o.selectOption('#zil [data-z=cikis]', 'elise'); await o.waitForFunction(() => daDersZili.durum().calan); bek(true, 'ses seçince çalıyor');
      await o.waitForTimeout(400); await o.click('#zil [data-alan=cikis]'); await o.waitForTimeout(300); bek(!(await durum(o)).calan, 'Dinle yeniden basınca susuyor');
      for (const s of await o.evaluate(() => daDersZili.SES.map(x => x.kod))) { await o.selectOption('#zil [data-z=giris]', s === 'klasik' ? 'can' : 'klasik'); await o.waitForTimeout(250); await o.selectOption('#zil [data-z=giris]', s); await o.waitForFunction(() => daDersZili.durum().calan, null, { timeout: 4000 }).catch(() => bek(false, s + ' çalmıyor')); await o.waitForTimeout(150); }
      await o.selectOption('#zil [data-z=giris]', 'kendi'); await o.waitForSelector('#zil input[type=file]'); bek(/dosya yok, klasik zil/.test(await yazi(o, '#zil')), 'kendi müziği: dosya yokken söylüyor'); await foto(o, 'zil-muzik');
      const wav = Buffer.alloc(44 + 16000); wav.write('RIFF', 0); wav.writeUInt32LE(36 + 16000, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(16000, 40); for (let i = 44; i < wav.length; i++) wav[i] = 128 + 60 * Math.sin(i / 3);
      await o.setInputFiles('#zil input[type=file]', { name: 'benim zilim.wav', mimeType: 'audio/wav', buffer: wav }); await o.waitForFunction(() => /benim zilim/.test(document.getElementById('zil').innerText) && daDersZili.durum().calan); bek(true, 'kendi müziği kaydoldu ve çalıyor');
      await o.setInputFiles('#zil input[type=file]', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }); await o.waitForTimeout(400); bek(/15 MB/.test(await yazi(o, '#zil')), 'müzik olmayan dosya alınmıyor');
      await o.click(`#zil [data-z="ara-${K}f1"]`); await o.fill('#zil .dz-form [name=bas]', '00:05'); await o.click('#zil .dz-form [type=submit]'); await o.waitForTimeout(700); bek(/dersin içinde olmalı/.test(await yazi(o, '#zil')), 'ders dışına teneffüs yazılmıyor');
      await o.fill('#zil .dz-form [name=bas]', '01:00'); await o.click('#zil .dz-form [type=submit]'); await o.waitForSelector('#zil .dz-ara'); bek(/Teneffüs 01\.00–01\.10/.test(await yazi(o, '#zil')), 'ders içine teneffüs yazıldı', await yazi(o, '.dz-aralar'));
      await o.uncheck(`#zil [data-ders="${K}f3"]`); await o.waitForSelector('.dz-ders.kapali'); bek((await q(`select acik from zil_ders where ders_id='${K}f3'`)) === 'f', 'bir ders kapatıldı');
      await o.click('#zil [data-z=demo]'); await o.waitForSelector('#dz-kart'); bek(/Teneffüs 0[45]:\d\d 5 dakika/.test(await yazi(o, '#dz-kart')), 'deneme kartı', await yazi(o, '#dz-kart')); await o.waitForTimeout(500); await o.screenshot({ path: '/tmp/da-deneme/resim/zil-deneme.png' });
      await o.click('#dz-kart [data-dz=kapat]'); bek(!(await o.locator('#dz-kart').count()) && !(await durum(o)).calan, 'Tamam kartı kapatıp sesi kesiyor');
    }
    bek(await tas(o) <= 1, 'ayar yana taşmıyor ' + ekran); await foto(o, 'zil-ayar-' + ekran); await o.context().close();
  }

  // 2. Zil anı. T: teneffüs başı; T+1 ders; T+2 ders sonu (5 dakika sonra başka ders)
  let [h, m, s] = await saatler(), T = h * 60 + m + (s > 25 ? 2 : 1); const TS = (T - h * 60 - m) * 60 - s;
  await q(`set session_replication_role=replica; delete from zil_ders; delete from program_dersleri;
    insert into program_dersleri(id,gun_id,bas,bit,ad,sube_id) values('${K}f1','${K}e0','${sa(T - 60)}','${sa(T + 2)}','x','${K}a1'),('${K}f2','${K}e0','${sa(T + 7)}','${sa(T + 60)}','Sonraki sınıf',null);
    insert into zil_ders(ders_id,acik,aralar) values('${K}f1',true,'[{"bas":"${sa(T)}","bit":"${sa(T + 1)}"}]');
    update zil_ayar set giris='ksilofon',cikis='dingdong',ogrenci=true,soyle=true`);
  const T0 = Date.now() + TS * 1000, kala = async sn => { const b = T0 + sn * 1000 - Date.now(); if (b > 0) await new Promise(k => setTimeout(k, b)); };
  const [ogt, ogr, tel, kilitli] = [await ac(0, K + '03'), await ac(1, null), await ac(2, null, TEL), await ac(3, null)];
  await saatBoz(ogr, 37 * 60000, 'America/New_York'); await saatBoz(ogt, -3 * 3600000, 'Asia/Tokyo');
  const ogr2 = await ogr.context().newPage(); await saatBoz(ogr2, 37 * 60000);
  for (const p of [ogt, ogr, ogr2, tel, kilitli]) izle(p);
  // Düzenek jetonu her açılışta geri koyar; oturumu biten ya da çıkan öğrencide koymasın
  for (const p of [ogr, tel]) await p.addInitScript(() => { if (origin !== 'null' && localStorage.getItem('deneme_bitti')) localStorage.removeItem('da_ogr_token'); });
  // Robotun sayfada çalıştırdığı her evaluate tarayıcıda dokunma sayılır; dokunulmamış sayfanın durumu bu yüzden konsoldan okunur
  let K1 = {}; kilitli.on('console', m => { if (m.text().startsWith('ZIL ')) K1 = JSON.parse(m.text().slice(4)); });
  await kilitli.addInitScript(() => setInterval(() => { if (window.daDersZili) { const y = i => (document.getElementById(i) || {}).textContent || ''; console.log('ZIL ' + JSON.stringify({ acildi: daDersZili.durum().acildi, say: daDersZili.durum().say, cip: y('dz-cip'), kart: y('dz-kart') })); } }, 500));
  await Promise.all([git(ogt, 'tahta-robotik-1.html', 2000), git(ogr, 'index.html', 2000), git(tel, 'oyunlar.html', 2000), git(kilitli, 'index.html', 2000)]); await git(ogr2, 'yarismalarim.html', 1500);
  bek(K1.acildi === false && /Sesi açmak için dokun/.test(K1.cip), 'dokunulmamış sayfada hatırlatma', K1);
  for (const p of [ogt, ogr, ogr2, tel]) await p.mouse.click(5, 5); // dokunma: tarayıcı sese izin verir
  await ogr.bringToFront();
  const [do1, dr1] = [await durum(ogt), await durum(ogr)];
  bek(Math.abs(do1.fark - 3 * 3600000) < 3000 && Math.abs(dr1.fark + 37 * 60000) < 3000, 'saat farkı sunucudan bulundu', [do1.fark, dr1.fark]);
  bek(do1.olay.length === 6 && dr1.olay.length === 4, 'öğretmende altı, öğrencide yalnız kendi dersinin dört zili', [do1.olay.length, dr1.olay.length]);
  bek((await yazi(ogt, '#dz-tahta')).includes(sa(T).replace(':', '.')), 'tahtada sıradaki zil doğru saatle', await yazi(ogt, '#dz-tahta'));
  await ogt.click('#dz-tahta'); await ogt.waitForTimeout(300); await ogt.screenshot({ path: '/tmp/da-deneme/resim/zil-tahta-panel.png' }); await ogt.click('#dz-tahta');
  await kala(-2); bek(!(await ogr.locator('#dz-kart').count()) && !(await ogt.locator('#dz-kart').count()), 'zil saatinden önce çalmıyor');
  await kala(3.2);
  for (const [ad, p] of [['tahta', ogt], ['öğrenci', ogr], ['telefon', tel]]) {
    const y = await yazi(p, '#dz-kart'), say = (y.match(/00:(\d\d)/) || [])[1]; bek(/^Teneffüs 00:5\d 1 dakika teneffüs/.test(y) && +say >= 54 && +say <= 58, ad + ': Teneffüs kartı ve kalan süre sunucu saatiyle', y);
    await p.screenshot({ path: `/tmp/da-deneme/resim/zil-an-${ad.replace('ö', 'o').replace('ğ', 'g')}.png` });
  }
  const st = [await durum(ogt), await durum(ogr), await durum(ogr2), await durum(tel), K1].map(x => x.say); console.log('çalan sekmeler', st);
  bek(st[0] === 1 && st[3] === 1 && st[4] === 0, 'öğretmende ve öğrencide çaldı, dokunulmamış sayfada ses yok', st); bek(st[1] + st[2] === 1, 'aynı bilgisayarda iki sekmeden yalnız biri çaldı', st);
  bek(/^Teneffüs/.test(K1.kart), 'ses izni yokken de kart çıkıyor', K1); await kilitli.screenshot({ path: '/tmp/da-deneme/resim/zil-kilitli.png' });
  await ogr.click('#dz-kart [data-dz=kapat]'); await ogr.waitForTimeout(300); bek(/Teneffüs 00:[45]\d/.test(await yazi(ogr, '#dz-cip')), 'kart kapanınca kalan süre köşede', await yazi(ogr, '#dz-cip')); await ogr.screenshot({ path: '/tmp/da-deneme/resim/zil-cip.png' });
  await git(tel, 'satranc.html', 2500); bek(/^Teneffüs 00:/.test(await yazi(tel, '#dz-kart')), 'teneffüste açılan sayfada süre görünüyor'); bek((await durum(tel)).say === 0, 'sayfa değişince ikinci kez çalmıyor'); await tel.mouse.click(5, 5);
  // Saat sayfa açıkken 20 dakika ileri alındı
  await ogt.evaluate(() => { window.__kay += 20 * 60000; }); await kala(35);
  const d2 = await durum(ogt); bek(Math.abs(d2.fark - (3 * 3600000 - 20 * 60000)) < 3000 && d2.say === 1, 'sayfa açıkken bozulan saat düzeltildi, yanlış zil çalmadı', [d2.fark, d2.say]);
  await kala(63.5); bek(/^Ders başladı/.test(await yazi(ogr, '#dz-kart')) && /^Ders başladı/.test(await yazi(ogt, '#dz-kart')), 'teneffüs bitince ders zili', [await yazi(ogr, '#dz-kart'), await yazi(ogt, '#dz-kart')]); await ogr.screenshot({ path: '/tmp/da-deneme/resim/zil-ders.png' });
  bek((await durum(ogt)).say === 2, 'ders zili öğretmende çaldı');
  // Öğretmen bugün için susturur; telefondaki öğrencinin oturumu biter (kendi çıkmadı): zil sürer
  await ogt.click('#dz-kart [data-dz=kapat]'); await ogt.click('#dz-tahta'); await ogt.check('[data-dz-sus]'); await ogt.click('#dz-tahta');
  await tel.evaluate(() => localStorage.setItem('deneme_bitti', '1')); await q(`delete from ogrenci_oturumlari where anahtar='jeton2'`);
  await tel.evaluate(() => { localStorage.removeItem('da_ogr_token'); location.href = 'portfolyo.html?sure=1'; }); await tel.waitForTimeout(3500); bek(/PIN|sınıf kodu|Kurum/i.test(await yazi(tel, 'main')), 'oturumu biten öğrenci giriş ekranında'); await tel.mouse.click(5, 5);
  await kala(123.5); const son = [await yazi(ogr, '#dz-kart'), await yazi(ogt, '#dz-kart'), await yazi(tel, '#dz-kart')];
  bek(son.every(y => /^Teneffüs 04:5\d 5 dakika/.test(y)), 'ders sonunda sıradaki derse kadar beş dakika', son);
  bek((await durum(ogt)).say === 2 && (await durum(tel)).say === 1, 'susturulan bilgisayarda ses yok, oturumu biten öğrencide var', [(await durum(ogt)).say, (await durum(tel)).say]);
  // Kendi çıkan öğrencinin bilgisayarında zil kalmaz
  await ogr2.close(); await ogr.evaluate(() => { localStorage.setItem('deneme_bitti', '1'); daYanCikis('ogrenci'); }); await ogr.waitForTimeout(3000);
  bek(await ogr.evaluate(() => { return !localStorage.getItem('da_dzil'); }), 'çıkış yapınca bilinen ziller silindi');
  for (const p of [ogt, ogr, tel, kilitli]) await p.context().close();
  console.log(`\n${n} denetim, ${kusur.length} kusur`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length) process.exitCode = 1;
};
