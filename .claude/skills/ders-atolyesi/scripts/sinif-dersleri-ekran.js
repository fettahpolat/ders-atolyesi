// Bir sınıf birden çok derse girer (73, MIMARI 6.68): Şubeler sayfasında "Bu sınıfa başka ders ekle".
// PORT=8181 node tarayici.js sinif-dersleri-ekran.js   (önce kur.sh). Sonunda açtığı şubeyi siler, veritabanı eski hâline döner.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  let hata = 0;
  const olmali = (k, ad) => { console.log((k ? '  ✓ ' : '  ✗ ') + ad); if (!k) hata++; };
  const kurum = (await sql("select id from kurumlar where ad='Deneme Bilgi Evi'"))[1];
  const yazi = p => m(p, 'main', 4000);
  const adres = 'subeler.html?kurum=' + kurum + '&sube=' + K + 'a1';

  const p = await ac(0, K + '08');
  await git(p, adres, 3000);
  let y = await yazi(p);
  olmali(/Deneme 1 sınıfının dersleri/.test(y), 'sınıf bölümü görünüyor');
  olmali(/şimdilik yalnız bu derse giriyor/.test(y), 'tek ders yazıyor');
  olmali(await tas(p) <= 1, 'masaüstünde yana taşma yok');
  await foto(p, 'sinif-tek');

  await p.click('[data-a="sinif-ders-ekle"]'); // tarayici.js onay sorusunu kabul eder
  await p.waitForTimeout(3000);
  y = await yazi(p);
  const yeni = (await sql(`select id from subeler where kurum_id='${kurum}' and lower(btrim(ad))='deneme 1' and ders_id is null`))[1];
  olmali(!!yeni, 'aynı adla öğretmensiz ders şubesi açıldı');
  olmali((await sql(`select count(*) from ogrenciler where sube_id='${yeni}' and aktif`))[1] === (await sql(`select count(*) from ogrenciler where sube_id='${K}a1' and aktif`))[1], 'öğrenci listesi kopyalandı');
  olmali(/Bu şubeden başka Deneme 1 adlı 1 ders şubesi var/.test(y), 'yeni şubede kardeş ders listeleniyor');
  olmali(!/Bu sınıfa başka ders ekle/.test(y), 'öğretmensiz şubede yeniden ekleme düğmesi yok');
  await foto(p, 'sinif-yeni');

  await git(p, adres, 3000);
  y = await yazi(p);
  olmali(/Öğretmen almadı · \d+ öğrenci/.test(y), 'ilk şubede öğretmensiz kardeş görünüyor');
  olmali(/öğretmen almamış bir ders şubesi zaten var/.test(y), 'ikinci boş şube açtırmıyor');

  const t = await ac(0, K + '08', TEL);
  await git(t, adres, 3000);
  olmali(await tas(t) <= 1, 'telefonda yana taşma yok');
  await foto(t, 'sinif-tel');

  await sql(`delete from ogrenciler where sube_id='${yeni}'; delete from subeler where id='${yeni}'`);
  if (hata) throw new Error(hata + ' denetim tutmadı');
  console.log('sınıf dersleri ekranı: hepsi geçti');
};
