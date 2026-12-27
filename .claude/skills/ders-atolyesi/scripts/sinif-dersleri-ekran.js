// Bir sınıf birden çok derse girer (73, MIMARI 6.68): Şubeler sayfasında "Bu sınıfa başka ders ekle".
// PORT=8181 node tarayici.js sinif-dersleri-ekran.js   (önce kur.sh). Kendi şubesini (Sınıf Deneme) kurar, sonunda siler.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  let hata = 0;
  const olmali = (k, ad) => { console.log((k ? '  ✓ ' : '  ✗ ') + ad); if (!k) hata++; };
  const kurum = (await sql("select id from kurumlar where ad='Deneme Bilgi Evi'"))[1];
  const yazi = p => m(p, 'main', 4000);
  // Kendi şubesini kurar: önceki denemeler (duman.js) Deneme 1'i arşivleyip geri alır, ona bağlı kalma
  const A = K + 'e7';
  const [kh] = await sql(`set session_replication_role=replica;
    insert into subeler(id,ders_id,ogretmen_id,ad,kurum_id,sinif_kodu) values('${A}',(select id from dersler where kod='robotik'),'${K}03','Sınıf Deneme','${kurum}','SINF07');
    insert into ogrenciler(sube_id,etiket,ad_soyad,pin) values('${A}','Ö01','Ada Deneme','1111'),('${A}','Ö02','Can Örnek','2222')`);
  if (kh) throw new Error('kurulum: ' + kh);
  const temizle = () => sql(`delete from ogrenciler where sube_id in (select id from subeler where kurum_id='${kurum}' and lower(btrim(ad))='sınıf deneme'); delete from subeler where kurum_id='${kurum}' and lower(btrim(ad))='sınıf deneme'`);
  const adres = 'subeler.html?kurum=' + kurum + '&sube=' + A;
  try {
  const goster = async (p, n) => { if (hata) console.log('  ekranda (' + n + '): ' + (await yazi(p)).slice(0, 900)); };

  // Şubeler yetkili rolde açılır (öğretmen rolünde sayfa Derslerim'e yönlendirir)
  const zumre = async pg => { await pg.addInitScript(u => { if (origin !== 'null') localStorage.setItem('da_rol', JSON.stringify({ kisi: u, kod: 'zumre', ad: 'Zümre başkanı' })); }, K + '08'); return pg; };
  const p = await zumre(await ac(0, K + '08'));
  await git(p, adres, 3000);
  let y = await yazi(p);
  olmali(/Sınıf Deneme sınıfının dersleri/.test(y), 'sınıf bölümü görünüyor');
  olmali(/şimdilik yalnız bu derse giriyor/.test(y), 'tek ders yazıyor');
  olmali(await tas(p) <= 1, 'masaüstünde yana taşma yok');
  await foto(p, 'sinif-tek'); await goster(p, 'ilk');
  if (hata) throw new Error(hata + ' denetim tutmadı');

  await p.click('[data-a="sinif-ders-ekle"]'); // tarayici.js onay sorusunu kabul eder
  await p.waitForTimeout(3000);
  y = await yazi(p);
  const yeni = (await sql(`select id from subeler where kurum_id='${kurum}' and lower(btrim(ad))='sınıf deneme' and ders_id is null`))[1];
  olmali(!!yeni, 'aynı adla öğretmensiz ders şubesi açıldı');
  olmali((await sql(`select count(*) from ogrenciler where sube_id='${yeni}' and aktif`))[1] === (await sql(`select count(*) from ogrenciler where sube_id='${A}' and aktif`))[1], 'öğrenci listesi kopyalandı');
  olmali(/Bu şubeden başka Sınıf Deneme adlı 1 ders şubesi var/.test(y), 'yeni şubede kardeş ders listeleniyor');
  olmali(!/Bu sınıfa başka ders ekle/.test(y), 'öğretmensiz şubede yeniden ekleme düğmesi yok');
  await foto(p, 'sinif-yeni');

  await git(p, adres, 3000);
  y = await yazi(p);
  olmali(/Öğretmen almadı · \d+ öğrenci/.test(y), 'ilk şubede öğretmensiz kardeş görünüyor');
  olmali(/öğretmen almamış bir ders şubesi zaten var/.test(y), 'ikinci boş şube açtırmıyor');

  const t = await zumre(await ac(0, K + '08', TEL));
  await git(t, adres, 3000);
  olmali(await tas(t) <= 1, 'telefonda yana taşma yok');
  await foto(t, 'sinif-tel');

  } finally { await temizle(); }
  if (hata) throw new Error(hata + ' denetim tutmadı');
  console.log('sınıf dersleri ekranı: hepsi geçti');
};
