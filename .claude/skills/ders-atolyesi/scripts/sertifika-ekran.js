// Sertifikalar (MIMARI 6.89): yoklamada gelene konu sertifikası, katılıma göre ders sertifikası, baskı sayfaları.
// PORT=8181 node tarayici.js sertifika-ekran.js   (önce kur.sh). Kendi şubesini (Sertifika Deneme) kurar, sonunda siler.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  let hata = 0;
  const olmali = (k, ad) => { console.log((k ? '  ✓ ' : '  ✗ ') + ad); if (!k) hata++; };
  const A = K + 'e8', yazi = p => m(p, '#sn', 6000);
  const [kh] = await sql(`set session_replication_role=replica;
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select '${A}',(select id from dersler where kod='robotik'),'${K}03','Sertifika Deneme',(select id from kurumlar where ad='Deneme Bilgi Evi');
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) select ('${K}f'||n)::uuid,'${A}','Ö0'||n,(array['DEFNE ÖRNEK','Kaan Deneme','Muhammed Abdurrahman Karaosmanoğlu Örnek'])[n],'1111' from generate_series(1,3) n;
    insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton91','${K}f1');
    insert into yoklamalar(id,sube_id,tarih,oturum_id,islendi) select ('${K}d'||o.no)::uuid,'${A}',date '2026-12-01'+7*o.no::int,o.id,true from oturumlar o join dersler d on d.id=o.ders_id where d.kod='robotik' and o.no<4;
    insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select ('${K}d'||y)::uuid,('${K}f'||o)::uuid,case o when 1 then 'var' when 2 then (array['gec','izinli','yok'])[y] else 'var' end from generate_series(1,3) y, generate_series(1,3) o`);
  if (kh) throw new Error('kurulum: ' + kh);
  const adres = 'sinif.html?sube=' + A + '&sekme=sert';
  const yazdir = async (p, sec) => { // window.print yerine kâğıt okunur; PDF sayfa sayısı gerçek baskıdan
    await p.evaluate(() => { window.print = () => { window.kagitSvg = document.querySelectorAll('#sert-baski svg').length; }; });
    await p.click(sec); await p.waitForFunction(() => window.kagitSvg);
    const pdf = (await p.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
    const r = { svg: await p.evaluate(() => window.kagitSvg), sayfa: (pdf.match(/\/Type\s*\/Page\b/g) || []).length, kutu: (pdf.match(/\/MediaBox\s*\[([^\]]+)\]/) || [])[1] || '' };
    r.resim = /\/Subtype\s*\/Image/.test(pdf);
    await p.evaluate(() => { window.kagitSvg = 0; window.dispatchEvent(new Event('afterprint')); });
    return r;
  };
  try {
    const p = await ac(0, K + '03');
    await git(p, adres, 3000);
    let y = await yazi(p);
    olmali(/2 öğrenci sertifika alıyor/.test(y) && /1 öğrenci almıyor/.test(y), 'son konuda gelen iki öğrenci');
    olmali(await p.$$eval('.st-sert-liste input:disabled', l => l.length) === 1, 'gelmeyen seçilemiyor');
    olmali(await tas(p) <= 1, 'masaüstünde yana taşma yok');
    // Sekiz temanın her birinde, uzun ad seçiliyken de yazı kâğıdın ve mührün dışına taşmasın
    for (const t of ['kutlama', 'uzay', 'doga', 'robot', 'klasik', 'lacivert', 'sade', 'renkli']) {
      await p.click('[data-a="sert-tema"][data-t="' + t + '"]');
      const kusur = await p.evaluate(() => {
        const uzun = { ad: 'Muhammed Abdurrahman Karaosmanoğlu Örnek', ders: 'mBot ve mBot2: Sıfırdan Zirveye Robotik', konu: 'Temel Elektroniğe Giriş ve Tinkercad ile Basit Elektrik Devreleri', tarih: '23.12.2026', ogretmen: 'Deneme Öğretmen', soz: daSertifika.SOZLER[3], tasarim: document.querySelector('[data-a="sert-tema"].on').dataset.t };
        const kap = document.createElement('div'); kap.style.width = '1123px'; kap.innerHTML = daSertifika.svg(uzun); document.body.appendChild(kap);
        const c = kap.getBoundingClientRect(), l = [...kap.querySelectorAll('text')].map(e => ({ y: e.textContent, r: e.getBoundingClientRect() }));
        const k = l.filter(e => e.r.left < c.left + 50 || e.r.right > c.right - 50 || e.r.bottom > c.top + 766).map(e => 'dışarıda: ' + e.y);
        l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top + 6 < b.r.bottom - 6 && b.r.top + 6 < a.r.bottom - 6) k.push('üst üste: ' + a.y + ' / ' + b.y); }));
        kap.remove(); return k;
      });
      olmali(!kusur.length, t + ' temasında uzun ad ve konu sığıyor' + (kusur.length ? ' (' + kusur.join('; ') + ')' : ''));
      await p.locator('.st-sert-kagit').screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/sertifika-' + t + '.png' });
    }
    olmali(await p.evaluate(() => { const c = document.querySelector('.st-sert-oniz svg').getBoundingClientRect(); return [...document.querySelectorAll('.st-sert-oniz text')].every(t => t.getBoundingClientRect().right < c.right - c.width * .05); }), 'yazılar çerçevenin içinde');
    const kagit = () => p.$eval('.st-sert-kagit', e => e.textContent);
    olmali(/Defne Örnek/.test(await kagit()), 'büyük harfle kayıtlı ad düzgün yazılıyor');
    olmali(/Merakın hiç bitmesin/.test(await kagit()), 'güzel söz var');
    olmali(!(await p.$('.st-sert-kagit image')), 'Bilgi Evi dersinde Çocuk Üniversitesi logosu yok');
    await foto(p, 'sertifika-konu');
    await p.selectOption('[data-sert="soz"]', 'kendim');
    await p.fill('#sert-sozum', 'Seninle gurur duyuyorum <b>');
    olmali(/Seninle gurur duyuyorum <b>/.test(await kagit()), 'öğretmenin kendi sözü önizlemede, düz yazı olarak');
    await p.selectOption('[data-sert="soz"]', 'sira');
    let b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.svg === 2 && b.sayfa === 2, 'toplu baskı: öğrenci başına bir sayfa (' + JSON.stringify(b) + ')');
    await p.selectOption('[data-sert="adet"]', '2');
    b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.svg === 2 && b.sayfa === 1, 'sayfada iki sertifika tek kâğıtta (' + JSON.stringify(b) + ')');
    b = await yazdir(p, '.st-sert-liste [data-a="sert-yazdir"]');
    olmali(b.svg === 1 && b.sayfa === 1, 'tek öğrenci');
    await p.click('[data-a="sert-tur"][data-t="ders"]');
    y = await yazi(p);
    olmali(/Ders henüz bitmemiş görünüyor/.test(y) && /1 \/ 3 ders, %33/.test(y), 'ders sertifikası: uyarı ve katılım oranı');
    await foto(p, 'sertifika-ders');
    // Çocuk Üniversitesi dersi: tür değişince logo gelir ve kâğıda basılır
    await p.evaluate(() => { DA_DERS_TUR = { robotik: 'cocuk_universitesi' }; });
    await p.click('[data-a="sert-tur"][data-t="konu"]');
    olmali(!!(await p.$('.st-sert-kagit image')), 'Çocuk Üniversitesi dersinde logo önizlemede');
    b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.resim && b.svg === 2, 'logo kâğıda basılıyor (' + JSON.stringify(b) + ')');
    await foto(p, 'sertifika-cu');
    // Öğrenci öğretmenin seçtiği temayı kendi sayfasında görür; öğretmen kapatınca sekme kalkar (101)
    const ayar = async () => JSON.parse((await sql(`select coalesce((select to_jsonb(a) from sube_sertifika a where sube_id='${A}'),'null')`))[1]);
    await p.click('[data-a="sert-tema"][data-t="uzay"]'); await p.waitForFunction(() => /Kaydedildi/.test(document.getElementById('sert-not').textContent));
    let a = await ayar();
    olmali(a && a.tema === 'uzay' && a.goster === true, 'tema şubeye kaydedildi, öğrencide açık');
    for (const [ad, ekran] of [['masa', null], ['tel', TEL]]) {
      const o = await ac(91, null, ekran);
      await git(o, 'portfolyo.html', 3500);
      await o.click('[data-a="sekme"][data-s="sertifika"]');
      await o.waitForSelector('.srt-liste button');
      olmali(await o.$$eval('.srt-liste button', l => l.length) === 3, 'öğrenci (' + ad + '): geldiği üç konunun sertifikası');
      olmali(await o.$eval('.srt-liste', e => /Defne Örnek/.test(e.textContent) && !!e.querySelector('rect[fill="#131a4a"]')), 'öğretmenin teması (Uzay) ve kendi adı');
      olmali(await tas(o) <= 1, 'yana taşma yok');
      await foto(o, 'sertifika-ogrenci-' + ad);
      await o.click('.srt-liste button');
      await foto(o, 'sertifika-ogrenci-buyuk-' + ad);
      const ob = await yazdir(o, '[data-a="srt-yazdir"]');
      olmali(ob.svg === 1 && ob.sayfa === 1, 'öğrenci tek sayfa yazdırır (' + JSON.stringify(ob) + ')');
    }
    await p.click('[data-sert="goster"]'); await p.waitForTimeout(1500);
    const o2 = await ac(91); await git(o2, 'portfolyo.html', 3500);
    olmali(!(await o2.$('[data-a="sekme"][data-s="sertifika"]')), 'öğretmen kapatınca öğrencide sekme yok');
    const t = await ac(0, K + '03', TEL);
    await git(t, adres, 3000);
    olmali(await tas(t) <= 1, 'telefonda yana taşma yok');
    olmali(await t.$eval('.st-sert-ust .btn', e => e.getBoundingClientRect().height) >= 40, 'telefonda düğme basılacak büyüklükte');
    olmali(await t.evaluate(() => { const k = document.getElementById('sn-bolum').getBoundingClientRect().right; return [...document.querySelectorAll('#sn-bolum select, #sn-bolum .btn')].every(e => e.getBoundingClientRect().right <= k - 8); }), 'telefonda seçim kutuları kartın içinde');
    await foto(t, 'sertifika-tel');
    if (hata) console.log('  ekranda: ' + (await yazi(p)).slice(0, 900));
  } finally {
    await sql(`set session_replication_role=replica; delete from yoklama_kayit where yoklama_id in (select id from yoklamalar where sube_id='${A}'); delete from yoklamalar where sube_id='${A}'; delete from sube_sertifika where sube_id='${A}'; delete from ogrenci_oturumlari where anahtar='jeton91'; delete from ogrenci_giris_yoklama where sube_id='${A}'; delete from ogrenciler where sube_id='${A}'; delete from subeler where id='${A}'`);
  }
  if (hata) throw new Error(hata + ' denetim tutmadı');
};
