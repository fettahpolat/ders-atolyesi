// Tamamlama belgeleri (MIMARI 6.89): 4 oturumluk, konu ve ders belgesi, baskı sayfaları, öğrencinin gördüğü.
// PORT=8181 node tarayici.js sertifika-ekran.js   (önce kur.sh). Kendi şubesini (Belge Deneme) kurar, sonunda siler.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  let hata = 0;
  const olmali = (k, ad) => { console.log((k ? '  ✓ ' : '  ✗ ') + ad); if (!k) hata++; };
  const A = K + 'e8', yazi = p => m(p, '#sn', 6000);
  const [kh] = await sql(`set session_replication_role=replica;
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id) select '${A}',(select id from dersler where kod='robotik'),'${K}03','Belge Deneme',(select id from kurumlar where ad='Deneme Bilgi Evi');
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) select ('${K}f'||n)::uuid,'${A}','Ö0'||n,(array['DEFNE ÖRNEK','Kaan Deneme','Muhammed Abdurrahman Karaosmanoğlu Örnek'])[n],'1111' from generate_series(1,3) n;
    insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton91','${K}f1');
    insert into yoklamalar(id,sube_id,tarih,oturum_id,islendi) select ('${K}d'||o.no)::uuid,'${A}',date '2026-12-01'+7*o.no::int,o.id,true from oturumlar o join dersler d on d.id=o.ders_id where d.kod='robotik' and o.no<4;
    insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) select ('${K}d'||y)::uuid,('${K}f'||o)::uuid,case o when 1 then 'var' when 2 then (array['gec','izinli','yok'])[y] else 'var' end from generate_series(1,3) y, generate_series(1,3) o`);
  const dorduncu = () => sql(`set session_replication_role=replica;
    insert into yoklamalar(id,sube_id,tarih,oturum_id,islendi) select '${K}d4','${A}','2026-12-29',o.id,true from oturumlar o join dersler d on d.id=o.ders_id where d.kod='robotik' and o.no=4;
    insert into yoklama_kayit(yoklama_id,ogrenci_id,durum) values('${K}d4','${K}f1','yok'),('${K}d4','${K}f2','var'),('${K}d4','${K}f3','gec')`);
  const sozYok = async (p, nerede) => olmali(!/sertifika/i.test(await p.evaluate(() => document.body.innerText + [...document.querySelectorAll('[aria-label], [title], [placeholder]')].map(e => ['aria-label', 'title', 'placeholder'].map(a => e.getAttribute(a) || '').join(' ')).join(' '))), nerede + ' ekranında "sertifika" sözü yok');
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
    olmali(/3 oturumu işlendi/.test(y) && !(await p.$('.st-sert-kagit')) && !(await p.$('[data-a="sert-yazdir"]')) && !!(await p.$('[data-a="sert-tema"]')), '4 oturum dolmadan belge yok, ne beklendiği yazıyor, tema seçilebiliyor');
    await foto(p, 'belge-dolmadi');
    const [dh] = await dorduncu(); if (dh) throw new Error('dördüncü: ' + dh);
    await git(p, adres, 3000);
    y = await yazi(p);
    olmali(/2 öğrenci belge alıyor/.test(y) && /4 oturumun 3 tanesine geldi/.test(y) && /4 oturumun 2 tanesine geldi/.test(y), 'dört oturumun en az üçüne gelen iki öğrenci');
    const ilkKagit = await p.$eval('.st-sert-kagit', e => e.textContent);
    olmali(/4 oturumluk tamamlama belgesi/.test(ilkKagit) && /İşlenen konular/.test(ilkKagit) && /Deneme Bilgi Evi/.test(ilkKagit) && /29\.12\.2026/.test(ilkKagit), 'belgede kurum adı, konular ve dördüncü oturumun günü');
    olmali(await p.evaluate(() => { const b = [...document.querySelectorAll('.st-sert-kagit text')].sort((a, c) => parseFloat(c.getAttribute('font-size')) - parseFloat(a.getAttribute('font-size')))[0].textContent, d = document.querySelector('.st-sert-kagit svg').getAttribute('aria-label'); return d.indexOf(b) > 0; }), 'en iri yazı ders adı');
    await sozYok(p, 'öğretmen');
    await p.selectOption('[data-sert="enaz"]', '2');
    olmali(/3 öğrenci belge alıyor/.test(await yazi(p)), 'en az 2 oturum seçilince üç öğrenci');
    await p.selectOption('[data-sert="enaz"]', '3');
    await foto(p, 'belge-dort');
    await p.click('[data-a="sert-tur"][data-t="konu"]');
    y = await yazi(p);
    olmali(/2 öğrenci belge alıyor/.test(y) && /1 öğrenci almıyor/.test(y), 'son konuda gelen iki öğrenci');
    await p.selectOption('#sn-bolum select[data-k="konu"]', await p.$eval('#sn-bolum select[data-k="konu"]', e => [...e.options].filter(o => /✓/.test(o.textContent))[2].value)); // 3. konu: 1. ve 3. öğrenci geldi
    olmali(await p.$$eval('.st-sert-liste input:disabled', l => l.length) === 1, 'gelmeyen seçilemiyor');
    olmali(await tas(p) <= 1, 'masaüstünde yana taşma yok');
    // Sekiz temanın her birinde, uzun ad seçiliyken de yazı kâğıdın ve mührün dışına taşmasın
    for (const t of ['kutlama', 'uzay', 'doga', 'robot', 'klasik', 'lacivert', 'sade', 'renkli']) {
      await p.click('[data-a="sert-tema"][data-t="' + t + '"]');
      const kusur = await p.evaluate(() => {
        const uzun = { ad: 'Muhammed Abdurrahman Karaosmanoğlu Örnek', ders: 'mBot ve mBot2: Sıfırdan Zirveye Robotik', kurum: 'Deneme Bilgi Evi', konular: ['Temel Elektroniğe Giriş ve Tinkercad ile Basit Elektrik Devreleri', 'Engelden Kaçan Robotun Sensör Ayarları ve Denemeleri', 'Çizgi İzleyen Robot: Hız ve Dönüş Ayarı', 'Uzaktan Kumanda ile Robot Yarışı Hazırlığı'], tarih: '23.12.2026', ogretmen: 'Deneme Öğretmen', soz: daSertifika.SOZLER[3], tasarim: document.querySelector('[data-a="sert-tema"].on').dataset.t };
        const kap = document.createElement('div'); kap.style.width = '1123px'; kap.innerHTML = daSertifika.svg(uzun); document.body.appendChild(kap);
        const c = kap.getBoundingClientRect(), l = [...kap.querySelectorAll('text')].map(e => ({ y: e.textContent, r: e.getBoundingClientRect() }));
        const k = l.filter(e => e.r.left < c.left + 50 || e.r.right > c.right - 50 || e.r.bottom > c.top + 766).map(e => 'dışarıda: ' + e.y);
        l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top + 6 < b.r.bottom - 6 && b.r.top + 6 < a.r.bottom - 6) k.push('üst üste: ' + a.y + ' / ' + b.y); }));
        kap.remove(); return k;
      });
      olmali(!kusur.length, t + ' temasında uzun ad, uzun ders ve dört uzun konu sığıyor' + (kusur.length ? ' (' + kusur.join('; ') + ')' : ''));
      await p.locator('.st-sert-kagit').screenshot({ path: (process.env.CIKTI || '/tmp/da-deneme/resim') + '/belge-' + t + '.png' });
    }
    olmali(await p.evaluate(() => { const c = document.querySelector('.st-sert-oniz svg').getBoundingClientRect(); return [...document.querySelectorAll('.st-sert-oniz text')].every(t => t.getBoundingClientRect().right < c.right - c.width * .05); }), 'yazılar çerçevenin içinde');
    const kagit = () => p.$eval('.st-sert-kagit', e => e.textContent);
    olmali(/Defne Örnek/.test(await kagit()), 'büyük harfle kayıtlı ad düzgün yazılıyor');
    olmali(/Merakın hiç bitmesin/.test(await kagit()), 'güzel söz var');
    olmali(!(await p.$('.st-sert-kagit image')), 'Bilgi Evi dersinde Çocuk Üniversitesi logosu yok');
    await foto(p, 'belge-konu');
    await p.selectOption('[data-sert="soz"]', 'kendim');
    await p.fill('#sert-sozum', 'Seninle gurur duyuyorum <b>');
    olmali(/Seninle gurur duyuyorum <b>/.test(await kagit()), 'öğretmenin kendi sözü önizlemede, düz yazı olarak');
    await p.selectOption('[data-sert="soz"]', 'sira');
    let b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.svg === 2 && b.sayfa === 2, 'toplu baskı: öğrenci başına bir sayfa (' + JSON.stringify(b) + ')');
    await p.selectOption('[data-sert="adet"]', '2');
    b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.svg === 2 && b.sayfa === 1, 'sayfada iki belge tek kâğıtta (' + JSON.stringify(b) + ')');
    b = await yazdir(p, '.st-sert-liste [data-a="sert-yazdir"]');
    olmali(b.svg === 1 && b.sayfa === 1, 'tek öğrenci');
    await p.click('[data-a="sert-tur"][data-t="ders"]');
    y = await yazi(p);
    olmali(/Ders henüz bitmemiş görünüyor/.test(y) && /3 \/ 4 ders, %75/.test(y), 'ders belgesi: uyarı ve katılım oranı');
    await foto(p, 'belge-ders');
    // Çocuk Üniversitesi dersi: tür değişince logo gelir ve kâğıda basılır
    await p.evaluate(() => { DA_DERS_TUR = { robotik: 'cocuk_universitesi' }; });
    await p.click('[data-a="sert-tur"][data-t="dort"]');
    olmali(/Çocuk Üniversitesi/.test(await kagit()), 'Çocuk Üniversitesi adı yazıyor');
    olmali(!!(await p.$('.st-sert-kagit image')), 'Çocuk Üniversitesi dersinde logo önizlemede');
    b = await yazdir(p, '.st-sert-ust [data-a="sert-yazdir"]');
    olmali(b.resim && b.svg === 2, 'logo kâğıda basılıyor (' + JSON.stringify(b) + ')');
    await foto(p, 'belge-cu');
    // Öğrenci öğretmenin seçtiği temayı kendi sayfasında görür; öğretmen kapatınca sekme kalkar (101)
    const ayar = async () => JSON.parse((await sql(`select coalesce((select to_jsonb(a) from sube_sertifika a where sube_id='${A}'),'null')`))[1]);
    await p.click('[data-a="sert-tema"][data-t="uzay"]'); await p.waitForFunction(() => /Kaydedildi/.test(document.getElementById('sert-not').textContent));
    let a = await ayar();
    olmali(a && a.tema === 'uzay' && a.dort === true && a.goster === false && a.dort_en_az === 3, 'tema şubeye kaydedildi, öğrencide 4 oturumluk belge açık');
    await p.click('[data-a="sert-tur"][data-t="konu"]'); await p.click('[data-sert="goster"]'); await p.waitForTimeout(1500);
    for (const [ad, ekran] of [['masa', null], ['tel', TEL]]) {
      const o = await ac(91, null, ekran);
      await git(o, 'portfolyo.html', 3500);
      await o.click('[data-a="sekme"][data-s="sertifika"]');
      await o.waitForSelector('.srt-liste button');
      olmali(await o.$$eval('.srt-liste button', l => l.length) === 4, 'öğrenci (' + ad + '): 4 oturumluk belge ve geldiği üç konu');
      olmali(/4 oturumluk tamamlama belgesi/.test(await o.$eval('.srt-liste button', e => e.textContent)), 'en üstte 4 oturumluk belge');
      await sozYok(o, 'öğrenci');
      olmali(await o.$eval('.srt-liste', e => /Defne Örnek/.test(e.textContent) && !!e.querySelector('rect[fill="#131a4a"]')), 'öğretmenin teması (Uzay) ve kendi adı');
      olmali(await tas(o) <= 1, 'yana taşma yok');
      await foto(o, 'belge-ogrenci-' + ad);
      await o.click('.srt-liste button');
      await foto(o, 'belge-ogrenci-buyuk-' + ad);
      const ob = await yazdir(o, '[data-a="srt-yazdir"]');
      olmali(ob.svg === 1 && ob.sayfa === 1, 'öğrenci tek sayfa yazdırır (' + JSON.stringify(ob) + ')');
    }
    await p.click('[data-sert="goster"]'); await p.click('[data-a="sert-tur"][data-t="dort"]'); await p.click('[data-sert="dortgor"]'); await p.waitForTimeout(1500);
    const o2 = await ac(91); await git(o2, 'portfolyo.html', 3500);
    olmali(!(await o2.$('[data-a="sekme"][data-s="sertifika"]')), 'öğretmen kapatınca öğrencide sekme yok');
    const t = await ac(0, K + '03', TEL);
    await git(t, adres, 3000);
    olmali(await tas(t) <= 1, 'telefonda yana taşma yok');
    olmali(await t.$eval('.st-sert-ust .btn', e => e.getBoundingClientRect().height) >= 40, 'telefonda düğme basılacak büyüklükte');
    olmali(await t.evaluate(() => { const k = document.getElementById('sn-bolum').getBoundingClientRect().right; return [...document.querySelectorAll('#sn-bolum select, #sn-bolum .btn')].every(e => e.getBoundingClientRect().right <= k - 8); }), 'telefonda seçim kutuları kartın içinde');
    await foto(t, 'belge-tel');
    if (hata) console.log('  ekranda: ' + (await yazi(p)).slice(0, 900));
  } finally {
    await sql(`set session_replication_role=replica; delete from yoklama_kayit where yoklama_id in (select id from yoklamalar where sube_id='${A}'); delete from yoklamalar where sube_id='${A}'; delete from sube_sertifika where sube_id='${A}'; delete from ogrenci_oturumlari where anahtar='jeton91'; delete from ogrenci_giris_yoklama where sube_id='${A}'; delete from ogrenciler where sube_id='${A}'; delete from subeler where id='${A}'`);
  }
  if (hata) throw new Error(hata + ' denetim tutmadı');
};
