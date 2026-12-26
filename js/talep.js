/* Ders Atölyesi · Öğrenci talepleri (talepler.html, docs/MIMARI.md 6.54)
   Öğretmenin yanıtlayacağı üç istek tek sayfada: arkadaşla yapılan proje (37), ortak projeyi silme (45), örnek dosya indirme (36).
   Kutuları js/ortak.js ve js/ornek.js çizer (daIstekKutusu). Yalnız sol menüde seçili kurumun öğrencileri gelir
   (site.js daTalepSuz); aynı sayı menüdeki düğmede durur (daTalepYaz). Kimin yanıtlayacağına veritabanı karar verir. */
function initTalepler() {
  var kok = document.getElementById('tl'), yuk = document.getElementById('tl-yuk'), N = {}, kurum = '', son = '';
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }

  function yaz(alt) {
    if (alt === son) return;
    son = alt;
    kok.innerHTML = '<section class="pkart"><h1>Öğrenci talepleri</h1><p class="note" id="tl-not" role="status">' + alt + '</p></section>';
    yuk.hidden = true; kok.hidden = false;
  }
  function baslik() {
    if (Object.keys(N).length < 3) return;
    var n = N.ortak + N.silme + N.ornek;
    yaz((kurum ? '<b>' + daHx(kurum) + ':</b> ' : '') + (n ? n + ' talep yanıtını bekliyor.' : 'Bekleyen talep yok. Yeni talep gelince sayısı sol menüde görünür.'));
  }
  function zil(kod, n) { N[kod] = n; daZilIstek(kod, n); baslik(); }
  function olmadi() { if (Object.keys(N).length < 3) yaz('Talepler okunamadı. İnternetini kontrol et, birazdan yeniden denenecek.'); }

  daSupa().then(function () { return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=talepler.html'); return; }
    var P = r.profil;
    if (!P) { yaz('Profilin bulunamadı.'); return; }
    if (P.durum !== 'aktif') { yaz('Hesabın onaylanınca öğrencilerinin talepleri burada görünür.'); return; }
    if (!daHerhangi(P, ['sinif_yonet', 'yoklama_al', 'kazanim_gir'])) { yaz('Bu sayfa ders veren öğretmenler içindir.'); return; }
    if (daOnizProfil(P)) { yaz('Rol önizlemesinde talepler gösterilmez.'); return; }
    return daKurumGetir(DA.profil || daRolProfil(P)).then(function (K) {
      kurum = daKurumAd(K);
      daOrtakIstekler(zil, olmadi); daOrnekIstekler(zil, olmadi);
    });
  }).catch(olmadi);
}
