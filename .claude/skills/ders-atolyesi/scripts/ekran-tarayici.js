// İşlem ve Algoritma Atölyesi (MIMARI 6.61) gerçek tarayıcıda: 64 etkinliğin bütün görevleri öğrenci gibi dokunarak çözülür (masaüstü ve telefon),
// 32 tahta sunumu gezilir, öğrencinin kaydı veritabanına düşer, öğretmen görür ve not yazar. PR'da ayrı iş olarak çalışır (deneme.yml, atolye). Elle:
//   SURE=600000 node tarayici.js ekran-tarayici.js          yalnız bazı etkinlikler: ETK=1-1,12-1 · yalnız sunum ve kayıt: ETK=kayit
// Her görevin resmi yalnız FOTO=1 ile saklanır; PR denemesinde kalan görevin ve ana ekranların resmi vardır.
const { COZUM, V, M } = require('./ekran.js'), fs = require('fs'), path = require('path');
const K = '00000000-0000-4000-8000-0000000000', DERS = 'ozelislemvealgoritmaatol', SEC = process.env.ETK ? process.env.ETK.split(',') : null, KAYIT = process.env.ETK === 'kayit';
module.exports = async ({ ac, git, tas, foto: cek, sql }) => {
  const foto = (p, ad) => process.env.FOTO || !/^atolye-(masa|tel)-/.test(ad) ? cek(p, ad) : null;
  const kusur = []; let n = 0; const bek = (ad, ok, ek) => { n++; if (!ok) kusur.push('atölye | ' + ad + (ek === undefined ? '' : ' ' + JSON.stringify(ek).slice(0, 300))); };
  const dosya = fs.readFileSync(path.resolve(__dirname, '../../../../supabase', fs.readdirSync(path.resolve(__dirname, '../../../../supabase')).find(f => /islem_algoritma_atolyesi\.sql$/.test(f))), 'utf8');
  const s = async (q, ad) => { const [e, o] = await sql(q); if (e) kusur.push('atölye | ' + ad + ': ' + e); return o; };
  await s(`insert into dersler(kod,zumre_id,ad,sinif,renk,renk_acik,tanitim,aktif,panelden,kurum_turu) select '${DERS}',zumre_id,'İşlem ve Algoritma Atölyesi','3. Sınıf','#0b4f8c','#e8f0f9','Algoritmayı etkinliklerle öğreniyoruz.',true,true,'bilgi_evi' from dersler where kod='robotik' on conflict do nothing`, 'ders');
  await s(dosya, 'SQL'); await s(dosya, 'SQL ikinci kez');
  const say = await s(`select count(*)||'/'||count(distinct modul_id)||'/'||(select count(*) from ogretmen_notlari where oturum_id in (select id from oturumlar where ders_id=d.id))||'/'||max(d.konu_sayac) from oturumlar o join dersler d on d.id=o.ders_id where d.kod='${DERS}' group by d.id`, 'sayım');
  bek('32 konu, 2 bölüm, 32 not', say === '32/2/32/32', say);
  await s(`insert into ogretmen_ders(ogretmen_id,ders_id,durum) select '${K}03',id,'onaylandi' from dersler where kod='${DERS}' on conflict do nothing;
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) select '${K}a7',(select id from dersler where kod='${DERS}'),ogretmen_id,'Deneme 3A',kurum_id,'ATLY7' from subeler where id='${K}a1' on conflict do nothing;
    insert into ogrenciler(id,sube_id,etiket,ad_soyad,pin) values('${K}b7','${K}a7','Ö07','Deneme Öğrenci','1007') on conflict do nothing;
    insert into ogrenci_oturumlari(anahtar,ogrenci_id) values('jeton7','${K}b7') on conflict do nothing`, 'şube');
  const hizla = p => p.addInitScript(() => { const o = window.setTimeout; window.setTimeout = (f, t, ...a) => o(f, window.HIZLI ? (t || 0) / 25 : t, ...a); });
  const adres = kg => `ekran.html?k=${DERS}-${kg.split('-')[0]}&e=${kg}`;

  // Görevi öğrenci gibi çözer
  const coz = async (p, E, i) => {
    const g = E.g[i], c = COZUM(g, E), t = async q => { await p.locator('#ekr-g ' + q).first().click(); }, bas = () => p.click('[data-a="kontrol"]');
    if (g.t === 'yer') { for (const a of Object.keys(c.y)) await t(`[data-q="kart"][data-k="${c.y[a]}"]:not([disabled])`); await bas(); }
    else if (g.t === 'izgara') {
      if (g.kilit) { for (let k = 0; k < c.p.length; k++) if (c.p[k] !== g.hz[k]) { await t(`[data-q="komut"][data-i="${k}"]`); await t(`[data-q="ekle"][data-k="${c.p[k]}"]`); } }
      else { for (let k = (g.hz || []).length; k; k--) await t('[data-q="sil"]'); for (const k of c.p) await t(`[data-q="ekle"][data-k="${k}"]`); }
      await bas();
    } else if (g.t === 'izle') for (const y of g.yol) await t(`[data-rc="${y}"]`);
    else if (g.t === 'sec') for (let k = 0; k < g.q.length; k++) { await p.waitForFunction(k => { const b = document.querySelector('.ekr-soru .ekr-say b'); return b && +b.textContent === k + 1 && !document.querySelector('.ekr-sec .v'); }, k); await t(`[data-n="${g.q[k].d}"]`); }
    else if (g.t === 'esle') for (let k = 0; k < g.a.length; k++) { await t(`[data-q="a"][data-i="${k}"]`); await t(`[data-q="b"][data-i="${k}"]`); }
    else if (g.t === 'piksel') { const l = c.p.split(''); for (let k = 0; k < l.length; k++) if (l[k] !== 'B') { if (await p.locator(`[data-q="renk"][data-n="${l[k]}"].secili`).count() === 0) await t(`[data-q="renk"][data-n="${l[k]}"]`); await t(`[data-q="p"][data-n="${k}"]`); } await bas(); }
    else if (g.t === 'sayi') { for (const k in c.v) await p.fill(`#ekr-g [data-i="${k}"]`, String(c.v[k])); await bas(); }
    else if (g.t === 'sirala') { const d = M.siralaBas(g); while (!d.b) { const x = g.l[d.s[d.j]].d > g.l[d.s[d.j + 1]].d; await t(`[data-q="${x ? 'd' : 'k'}"]`); M.siralaAdim(g, d, x); } }
    else if (g.t === 'agac') for (const k of g.k) for (const y of k.y) await t(`[data-q="${y}"]`);
    else if (g.t === 'zar') for (const u of g.tur) { await t('[data-q="at"]'); await p.waitForSelector('.ekr-zars b'); const z = parseInt(await p.innerText('.ekr-zars b'), 10); await t(`[data-q="o"][data-n="${u.o.findIndex(o => o.n.includes(z))}"]`); }
    else if (g.t === 'harita' || g.t === 'tahta') { const h = g.t === 'harita' ? c.h : c.t; for (const a in h) { if (!await p.locator(`[data-q="dam"][data-n="${h[a]}"].secili`).count()) await t(`[data-q="dam"][data-n="${h[a]}"]`); await t(`[data-q="kare"][data-n="${a}"]`); } await bas(); }
    else if (g.t === 'ciz') { await p.locator('#ekr-tuval').scrollIntoViewIfNeeded(); const b = await p.locator('#ekr-tuval').boundingBox(); await p.mouse.move(b.x + b.width * .2, b.y + b.height * .3); await p.mouse.down(); for (let k = 1; k < 9; k++) await p.mouse.move(b.x + b.width * (.2 + k * .07), b.y + b.height * (.3 + (k % 2) * .4)); await p.mouse.up(); if (g.yaz) await p.fill('#ekr-g [data-i="y"]', 'Deneme'); await bas(); }
    else if (g.t === 'form') { for (let k = 0; k < g.l.length; k++) if (g.l[k].o) await t(`[data-l="${k}"][data-n="0"]`); else await p.fill(`#ekr-g [data-i="${k}"]`, 'Deneme'); await bas(); }
    else if (g.t === 'oyna') for (let k = 0; k < 90; k++) { await p.waitForFunction(() => { const b = document.querySelector('#ekr-g [data-f="at"]'); return (b && !b.disabled) || document.querySelector('.ekr-m.ok, .ekr-son'); }); if (await p.locator('.ekr-m.ok, .ekr-son').count()) break; await t('[data-f="at"]'); await p.waitForTimeout(60); }
    await p.waitForSelector('.ekr-m.ok, .ekr-son', { timeout: 6000 });
  };

  const gez = async (ekran, vp, liste) => {
    const p = await ac(0, K + '03', vp); let hata = []; p.on('pageerror', e => hata.push('sayfa hatası: ' + e.message.split('\n')[0])); await hizla(p);
    for (const E of liste) {
      hata = [];
      try {
        await git(p, adres(E.k), 100); await p.waitForSelector('#ekr-g', { timeout: 15000 }); await p.evaluate(() => { window.HIZLI = 1; });
        for (let i = 0; i < E.g.length; i++) {
          const ad = `${E.k} görev ${i + 1} (${E.g[i].t})`; n++;
          await p.click(`.ekr-adim [data-git="${i}"]`); await p.waitForTimeout(40);
          const b = await p.evaluate(() => { const k = document.getElementById('ekr-kart'), r = []; k.querySelectorAll('button, input').forEach(x => { const q = x.getBoundingClientRect(); if (q.width && !x.closest('.ekr-ps') && Math.min(q.width, q.height) < 43) r.push((x.dataset.q || x.dataset.a || x.className) + ' ' + Math.round(q.width) + 'x' + Math.round(q.height)); }); const y = k.innerText.match(/.{0,20}(undefined|NaN|\[object).{0,20}/); return { kucuk: [...new Set(r)], sizan: y && y[0], boy: Math.round(k.getBoundingClientRect().height), resim: getComputedStyle(document.querySelector('.ekr-s')).backgroundImage.includes('simge') }; });
          if (b.kucuk.length) hata.push(ad + ' küçük düğme: ' + b.kucuk.slice(0, 3).join(', ')); if (b.sizan) hata.push(ad + ' ekranda ' + b.sizan); if (!b.resim) hata.push(ad + ' simge yok');
          if (await tas(p) > 1) hata.push(ad + ' yana taşma ' + await tas(p)); if (ekran === 'masa' && b.boy > 720) console.log('uzun ekran', ad, b.boy);
          await foto(p, `atolye-${ekran}-${E.k}-${i + 1}a`);
          if (i === 0 && (await p.locator('[data-a="kontrol"]').count()) && !E.g[0].hz) { await p.click('[data-a="kontrol"]'); await p.waitForSelector('.ekr-m.yok', { timeout: 4000 }); }
          try { await coz(p, E, i); } catch (e) { hata.push(ad + ' çözülmedi: ' + e.message.split('\n')[0] + ' | ' + (await p.innerText('#ekr-m').catch(() => ''))); await foto(p, `atolye-kaldi-${ekran}-${E.k}-${i + 1}`); break; }
          if (await tas(p) > 1) hata.push(ad + ' çözülünce yana taşma'); await foto(p, `atolye-${ekran}-${E.k}-${i + 1}b`);
        }
        if (!hata.length && E.k !== '32-2') { await p.waitForSelector('.ekr-son', { timeout: 5000 }); await foto(p, `atolye-${ekran}-${E.k}-son`); }
      } catch (e) { hata.push(E.k + ' yarım kaldı: ' + e.message.split('\n')[0]); }
      kusur.push(...hata.map(h => `atölye-${ekran} | ${h}`));
    }
    await p.context().close();
  };
  const liste = V.etkinlik.filter(E => !SEC || SEC.includes(E.k)), bol = k => Array.from({ length: k }, (_, i) => liste.filter((_, j) => j % k === i));
  await Promise.all([...bol(4).map(l => gez('masa', { width: 1366, height: 768 }, l)), ...bol(4).map(l => gez('tel', { width: 390, height: 844 }, l))]);
  const bitir = () => { console.log(`İşlem ve Algoritma Atölyesi: ${n} deneme, ${kusur.length} kusur`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length) process.exitCode = 1; };
  if (SEC && !KAYIT) return bitir();

  // Tahta sunumu: hiçbir sayfa ekrandan taşmaz
  const tahta = async nolar => {
    const p = await ac(0, K + '03', { width: 1366, height: 768 }); p.on('pageerror', e => kusur.push('atölye-tahta | sayfa hatası: ' + e.message));
    for (const no of nolar) {
      try {
        await git(p, `ders.html?k=${DERS}-${no}&tahta=1`, 100); await p.waitForSelector('.dr-t-ic', { timeout: 15000 }); const top = +(await p.innerText('.dr-t-alt b')).split('/')[1];
        for (let i = 0; i < top; i++) { const t = await p.evaluate(() => { const e = document.querySelector('.dr-t-ic'); return e.scrollHeight - e.clientHeight; }); bek(`tahta ${no}, sayfa ${i + 1} taşıyor`, t < 3, t); if ([1, 13, 20].includes(no)) await foto(p, `atolye-tahta-${no}-${i + 1}`); if (i < top - 1) await p.click('[data-t="ileri"]'); }
        bek(`tahta ${no} zengin sayfa sayısı`, top >= 7, top);
      } catch (e) { bek('tahta ' + no + ' açılmadı: ' + e.message.split('\n')[0], false); }
    }
    await p.context().close();
  };
  await Promise.all([0, 1, 2, 3].map(k => tahta(Array.from({ length: 8 }, (_, i) => i * 4 + k + 1))));

  // Öğrenci yapar, kayıt veritabanına düşer; öğretmen görür, not yazar; öğrenci notu görür
  try {
    const o = await ac(7, null), g = await ac(0, K + '03'), E = V.etkinlik.find(x => x.k === '3-1'); o.on('pageerror', e => bek('öğrenci sayfa hatası ' + e.message, false));
    await git(o, 'portfolyo.html', 2500); await git(o, `ders.html?k=${DERS}`, 2500); await foto(o, 'atolye-ogrenci-ders'); await git(o, `ders.html?k=${DERS}-3`, 2500); await foto(o, 'atolye-ogrenci-konu');
    await o.click('.ekr-tas[href*="e=3-1"]'); await o.waitForSelector('#ekr-g'); for (let i = 0; i < E.g.length; i++) { await o.click(`.ekr-adim [data-git="${i}"]`); await coz(o, E, i); } await o.waitForTimeout(2500);
    bek('öğrencinin kaydı', await s(`select puan||'/'||toplam||'/'||(teslim is not null) from etkinlik_kagitlari where ogrenci_id='${K}b7' and kagit='3-1'`, 'kayıt') === `${E.g.length}/${E.g.length}/true`);
    await o.evaluate(() => Object.keys(localStorage).filter(k => /^da_ekr_/.test(k)).forEach(k => localStorage.removeItem(k))); await git(o, adres('3-1'), 2500); bek('başka bilgisayarda kaldığı yerden açılır', await o.locator('.ekr-adim .v').count() === E.g.length);
    await git(g, `ders.html?k=${DERS}`, 2500); await foto(g, 'atolye-ogretmen-ders'); await git(g, `ders.html?k=${DERS}-3`, 3500); await foto(g, 'atolye-ogretmen-konu'); const a = g.locator('.etk-tablo a').first(); bek('öğretmen tabloda görür', /Verildi/.test(await a.innerText())); await a.click();
    await g.waitForSelector('#ekr-ogt'); await g.waitForTimeout(500); await foto(g, 'atolye-ogretmen-bakiyor'); await g.fill('#ekr-ogt', 'Eline sağlık, çok güzel.'); await g.click('#ekr-notver'); await g.waitForFunction(() => /gönderildi/.test(document.getElementById('ekr-notd').textContent));
    await git(o, adres('3-1'), 2500); bek('öğrenci notu görür', /Eline sağlık, çok güzel/.test(await o.innerText('#ekr'))); await foto(o, 'atolye-ogrenci-not');
    const z = await ac(0); await git(z, adres('1-1'), 2500); bek('girişsiz açılmaz', /giriş yap/i.test(await z.innerText('#ekr'))); const b = await ac(1); await git(b, 'portfolyo.html', 2500); await git(b, adres('1-1'), 2500); bek('başka dersin öğrencisine kapalı', /senin dersinden değil/.test(await b.innerText('#ekr')));
    for (const x of [o, g, z, b]) await x.context().close();
  } catch (e) { bek('kayıt denemesi yarım kaldı: ' + e.message.split('\n')[0], false); }
  return bitir();
};
