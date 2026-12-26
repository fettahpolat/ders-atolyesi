/* Ders Atölyesi · Öğrencinin bu haftaki konusu, oyunların ortak parçası (docs/MIMARI.md 6.64; Kod Tuvali, PolatCraft).
   daHaftaKonum(): öğrenci girişi ya da öğretmenin öğrenci görünümü yoksa null; varsa
     { ders, dersAd, no, kod, baslik, tatil, eski }  no: o dersin oturum sırası; tatil: "bu hafta ders yok" nedeni ya da ''; eski: bilgi geçen haftadan kaldıysa true.
   Sunucuya gitmez: portfolyonun son açılışta yazdığı özeti (da_ogr_ozet.hafta, 6.38) okur. js/site.js'ten sonra yüklenir. */
function daHaftaKonum() {
  'use strict';
  var o = null; try { o = typeof daGorunumAktif === 'function' && daGorunumAktif() ? daGorunum() : JSON.parse(localStorage.getItem('da_ogr_token') ? localStorage.getItem('da_ogr_ozet') || 'null' : 'null'); } catch (e) {}
  if (!o || !o.ders) return null;
  var h = o.hafta && typeof o.hafta === 'object' ? o.hafta : {}, l = Array.isArray(h.konular) ? h.konular : [], k = l[l.length - 1] || h.simdi || h.sonraki || {};
  return { ders: String(o.ders), dersAd: String(o.dersAd || ''), no: +k.no || 0, kod: String(k.kod || ''), baslik: String(k.baslik || ''), tatil: String(h.tatil || ''), eski: !h.hafta || h.hafta !== daHaftaAralik()[0] };
}
