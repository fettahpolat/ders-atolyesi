// Yarışma davetini veliye gönderme (89, MIMARI 6.82): öğretmenin "Veliye gönder" paneli, WhatsApp kaydı, velinin tanıtım sayfası ve PDF.
// PORT=8181 node tarayici.js veli-davet-ekran.js   (önce kur.sh). E-posta sunucu işleviyle gider, burada denenmez (veli-davet.sql izni dener).
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  let hata = 0;
  const olmali = (k, ad) => { console.log((k ? '  ✓ ' : '  ✗ ') + ad); if (!k) hata++; };
  const Y = K + 'e9', D1 = K + 'd7', D2 = K + 'd8';
  const temizle = () => sql(`delete from veli_izinleri where ogrenci_id in ('${K}b1','${K}b2'); delete from yarismalar where id='${Y}'; update ogrenciler set veli_eposta=null where id='${K}b1'`);
  await temizle();
  const [kh] = await sql(`insert into yarismalar(id,ad,olusturan,tanitim_nedir,tanitim_katilim,duzenleyen) values('${Y}','Veli Deneme Kupası','${K}03','Robotla labirent yarışı.','Takımını kur, formu doldur.','Deneme Kurumu');
    update ogrenciler set veli_telefon='0532 111 22 33', veli_eposta='veli@ornek.com' where id='${K}b1';
    insert into yarisma_davetleri(id,yarisma_id,ogrenci_id,davet_eden) values('${D1}','${Y}','${K}b1','${K}03'),('${D2}','${Y}','${K}b2','${K}03');
    insert into veli_izinleri(ogrenci_id,surum,ad,yakinlik,izinler) values('${K}b1',1,'Deneme Veli','anne','{"iletisim":true}')`);
  if (kh) throw new Error('kurulum: ' + kh);
  const kod = (await sql(`select tanitim_kod from yarismalar where id='${Y}'`))[1];
  try {
    const o = await ac(0, K + '03');
    await o.context().route(/wa\.me/, r => r.fulfill({ contentType: 'text/html', body: '<p>whatsapp</p>' }));
    await git(o, 'takimlar.html?y=' + Y + '&t=davet', 2500);
    const ilk = o.locator(`li:has([data-yazi="${D1}"])`);
    await ilk.locator(`[data-yazi="${D1}"]`).click(); await o.waitForTimeout(1500);
    const panel = await m(o, `[data-veli="${D1}"]`, 3000);
    olmali(/izin verdi/.test(panel), 'izin veren velinin paneli açılıyor');
    olmali(/WhatsApp'ta aç \(0532 111 22 33\)/.test(panel) && /E-postayla gönder/.test(panel), 'WhatsApp ve e-posta düğmeleri var');
    const metin = await o.inputValue(`[data-veli="${D1}"] [data-metin]`);
    olmali(metin.includes('Veli Deneme Kupası') && metin.includes('yarisma-tanitim.html?k=' + kod), 'hazır mesajda yarışma ve tanıtım bağlantısı var');
    await o.fill(`[data-veli="${D1}"] [data-metin]`, metin + '\nCumartesi buluşalım.');
    await foto(o, 'veli-davet-panel');
    const [yeni] = await Promise.all([o.context().waitForEvent('page'), o.click(`[data-veli="${D1}"] [data-vg=wa]`)]);
    await yeni.waitForURL(/wa\.me/); const u = decodeURIComponent(yeni.url());
    olmali(u.includes('wa.me/905321112233') && u.includes('Cumartesi buluşalım.'), 'WhatsApp velinin numarasıyla, düzenlenen mesajla açılıyor');
    await o.waitForTimeout(1200);
    olmali((await sql(`select count(*) from davet_gonderimleri where davet_id='${D1}' and yol='whatsapp'`))[1] === '1', 'WhatsApp açılışı kaydedildi');
    olmali(/WhatsApp açıldı/.test(await m(o, `[data-veli="${D1}"]`, 3000)), 'gönderilenler listesinde görünüyor');
    olmali(/Cumartesi buluşalım/.test(await o.inputValue(`[data-veli="${D1}"] [data-metin]`)), 'düzenlenen mesaj yeniden çizimde kaybolmuyor');
    await o.locator(`[data-yazi="${D1}"]`).click(); await o.locator(`[data-yazi="${D2}"]`).click(); await o.waitForTimeout(1500);
    const p2 = await m(o, `[data-veli="${D2}"]`, 2000);
    olmali(/henüz yanıt vermedi|henüz açılmadı/.test(p2) && !/WhatsApp'ta aç/.test(p2), 'izin vermemiş veliye gönderim düğmesi yok');
    await o.setViewportSize(TEL); await o.waitForTimeout(400); olmali(await tas(o) <= 1, 'telefonda yana taşmıyor'); await foto(o, 'veli-davet-tel');

    const v = await ac(0, null, TEL);
    await git(v, 'yarisma-tanitim.html?k=' + kod, 2500);
    const t = await m(v, 'main', 2000);
    olmali(/Veli Deneme Kupası/.test(t) && /Robotla labirent/.test(t) && /Takımını kur/.test(t), 'veli tanıtım sayfasını girişsiz görüyor');
    olmali(await tas(v) <= 1, 'tanıtım sayfası telefonda taşmıyor'); await foto(v, 'veli-tanitim-tel');
    const bayt = await v.evaluate(() => daTanitimPdf({ ad: 'Çağ Şöleni', tanitim_nedir: 'ışık' }).then(b => b.length));
    olmali(bayt > 3000, 'tanıtım PDF\'i tarayıcıda hazırlanıyor (' + bayt + ' bayt)');
    await git(v, 'yarisma-tanitim.html?k=AAAAAAAAAAAA', 2000);
    olmali(/artık açık değil/.test(await m(v, 'main')), 'yanlış kodla bilgi yok');
  } finally { await temizle(); }
  if (hata) throw new Error(hata + ' denetim kaldı');
};
