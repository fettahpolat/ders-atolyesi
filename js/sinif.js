/* Ders Atölyesi · Sınıflarım (şube, öğrenci, yoklama, kazanım) ve Raporlar
   Kim neyi görür, veritabanının satır kuralları belirler; bu dosya yalnızca ekrandır.
   KVKK: öğrenci adı yazılmaz; her öğrenci kısa bir etiketle (Ö01, A.Y.) tutulur. */

var ETIKET_RE = /^[A-ZÇĞİÖŞÜ0-9][A-ZÇĞİÖŞÜ0-9. -]{0,7}$/;
var YOK_AD = { var: 'Var', yok: 'Yok', gec: 'Geç', izinli: 'İzinli' };
var KATILIM_AD = { 1: 'Az', 2: 'Orta', 3: 'İyi' };
var SEVIYE_AD = { 1: 'Henüz değil', 2: 'Kısmen', 3: 'Biliyor' };

function bugun() {
  var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
function trTarih(s) { var p = String(s).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : s; }
function yuzde(a, b) { return b ? Math.round(100 * a / b) : null; }
var EPOSTA_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i; // 89: veli e-postası (veritabanındaki kuralla aynı)
function gunEkle(s, n) { // 'YYYY-AA-GG' + n gün
  var p = String(s).split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return d.toISOString().slice(0, 10);
}
function kopyala(metin, btn) {
  function oldu() { var e = btn.textContent; btn.textContent = 'Kopyalandı ✓'; setTimeout(function () { btn.textContent = e; }, 1500); }
  function eski() {
    var t = document.createElement('textarea'); t.value = metin; t.setAttribute('readonly', '');
    t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); oldu(); } catch (x) { alert('Kopyalanamadı; metni seçip kendin kopyala.'); }
    document.body.removeChild(t);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(oldu, eski);
  else eski();
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-kopya]');
  if (b) { e.preventDefault(); kopyala(b.getAttribute('data-kopya'), b); }
});
function onizBanner(ad) {
  return '<section class="pkart oniz"><b>Önizleme:</b> ' + hx(ad) +
    ' gözüyle görüyorsun. Düğmeler kapalı, hiçbir şey kaydedilmez. ' +
    '<button class="btn" type="button" data-oniz-cik>Kendi görünümüme dön</button></section>';
}
function onizKilit(kok) {
  kok.querySelectorAll('button, input, select, textarea').forEach(function (el) {
    if (el.hasAttribute('data-oniz-cik') || el.hasAttribute('data-filtre')) return;
    if (['ac', 'sekme', 'tarih'].indexOf(el.getAttribute('data-a')) >= 0 || el.id === 'sube-sec' || el.id === 'b-tarih' || el.id === 'y-tarih') return; // gezinme önizlemede de çalışır
    el.disabled = true;
  });
}
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-oniz-cik]')) {
    try { sessionStorage.removeItem('da_onizleme'); } catch (x) {}
    location.reload();
  }
});

var ROZETLER = ['Yıldız Kodlayıcı', 'Yaratıcı Tasarım', 'Hata Avcısı', 'Süper Paylaşım', 'Takım Kaptanı'];
var ONCEKI_SECENEK = ['İlk kez katılıyor', 'Scratch', 'Code.org', 'Tinkercad 3D', 'Arduino', 'mBot2', 'Micro:bit', 'Python'];
function ogrTamAd(o) { return o ? (o.ad_soyad || o.gorunen_ad || o.etiket) : '?'; }
/* Proje ortakları (37): proje → {id, ogrenci_id, durum}. ortagi: onaylı ortağın öğrenci kimliği ya da '' */
function ortakHarita(l) { var m = {}; (l || []).forEach(function (x) { m[x.proje_id] = x; }); return m; }
function ortagi(m, id) { var x = (m || {})[id]; return x && x.durum === 'onayli' ? x.ogrenci_id : ''; }
function ogrAd(o) {
  if (!o) return '?';
  var ad = o.ad_soyad || o.gorunen_ad;
  return ad ? ad + ' (' + o.etiket + ')' : o.etiket;
}
function yasHesapla(d) {
  if (!d) return null;
  var p = String(d).slice(0, 10).split('-');
  if (p.length !== 3) return null;
  var y = +p[0], m = +p[1] - 1, g = +p[2];
  if (!y || isNaN(m) || isNaN(g)) return null;
  var bug = new Date(), yas = bug.getFullYear() - y;
  if (bug.getMonth() < m || (bug.getMonth() === m && bug.getDate() < g)) yas--;
  return yas >= 0 && yas < 100 ? yas : null;
}
function saatYaz(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
}
/* 80 canlı değilse eski yol: dosya tablodan okunur */
function projeDosyasi(sb, id) {
  return daGizliRpc(sb, 'ogt_proje_dosya', { p_proje: id }).then(function (r) {
    return r.error && r.error.code === 'PGRST202' ? sb.from('ogrenci_proje_dosya').select('icerik_b64').eq('proje_id', id).maybeSingle() : r;
  });
}
function indirB64(b64, ad) {
  var bin = atob(b64), len = bin.length, arr = new Uint8Array(len);
  for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([arr], { type: 'application/octet-stream' }));
  var a = document.createElement('a'); a.href = url; a.download = ad || 'proje.sb3';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
}

/* ====================================================== SINIFLARIM */
function initSinif() {
  var kok = document.getElementById('sn'), yuk = document.getElementById('sn-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, P, V = {}, S = { sube: null, sekme: '', tarih: bugun(), konu: '', yoklama: null, kayit: {}, kaz: {}, dsay: {}, giris: {}, duzenOgr: null, prOgr: '', prOt: '', excelOniz: null, excelHata: '', yeniKurum: '', yeniDers: '', msjOgr: '', msjListe: [], msjTaslak: '', msjDosya: null, msjB64: '', msjHata: '', msjGonder: false };
  var oniz = '';
  /* Panelden gelen bağlantı: sinif.html?sube=ID&sekme=mesaj&ogr=OGRID (yalnız ilk yüklemede) */
  var URLP = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var ilkTarihVerildi = false, urlUygulandi = false, urlKaydirildi = false;
  // Mesajlaşma artık ayrı sayfada (mesajlar.html); eski sinif.html?sekme=mesaj bağlantıları oraya gider
  if (URLP.get('sekme') === 'mesaj') {
    location.replace('mesajlar.html' + (URLP.get('sube') ? '?sube=' + encodeURIComponent(URLP.get('sube')) + (URLP.get('ogr') ? '&ogr=' + encodeURIComponent(URLP.get('ogr')) : '') : ''));
    return;
  }

  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function hata(e) { alert(hataMetni(e)); }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=sinif.html'); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    oniz = P._oniz || '';
    if (!daHerhangi(P, ['sinif_yonet', 'yoklama_al', 'kazanim_gir'])) {
      kok.innerHTML = (oniz ? onizBanner(oniz) : '') + '<section class="pkart"><h2>Sınıflarım</h2><p class="note">Bu sayfa ders veren öğretmenler içindir.</p><a class="btn" href="panel.html">Panele dön</a></section>';
      yuk.hidden = true; kok.hidden = false; return;
    }
    return yukle();
  }).catch(function (e) { yuk.textContent = hataMetni(e); });

  function yukle() {
    V.si = null;
    var subQ = sec(sb.from('subeler').select('id, ders_id, ad, olusturma, guncel_oturum_id, baslangic, kurum_id, sinif_kodu, tinkercad_sinif_kodu').eq('ogretmen_id', P.id).order('olusturma'))
      .then(function (r) { V.subeKodVar = true; V.tkSubeVar = true; return r; })
      .catch(function () {
        V.tkSubeVar = false;
        return sec(sb.from('subeler').select('id, ders_id, ad, olusturma, guncel_oturum_id, baslangic, kurum_id, sinif_kodu').eq('ogretmen_id', P.id).order('olusturma'))
          .then(function (r) { V.subeKodVar = true; return r; })
          .catch(function () {
            V.subeKodVar = false;
            return sec(sb.from('subeler').select('id, ders_id, ad, olusturma, guncel_oturum_id, baslangic, kurum_id').eq('ogretmen_id', P.id).order('olusturma'));
          });
      });
    var dersQ = sec(sb.from('dersler').select('id, kod, ad, sinif, renk, aktif, arsiv').order('sira'))
      .catch(function () { return sec(sb.from('dersler').select('id, kod, ad, sinif, renk, aktif').order('sira')); });
    return Promise.all([
      dersQ,
      sec(sb.from('ogretmen_ders').select('ders_id, durum').eq('ogretmen_id', P.id).eq('durum', 'onaylandi')),
      subQ,
      sec(sb.from('kurumlar').select('id, ad, aktif').order('ad')).catch(function () { return []; }),
      sec(sb.from('kurum_uyeleri').select('kurum_id').eq('kisi_id', P.id).eq('gorev', 'ogretmen')).catch(function () { return []; }),
      daKurumGetir(P) // sol menüdeki kurum (50)
    ]).then(function (a) {
      a[2] = daKurumSuz(a[5], P, a[2], urlUygulandi ? '' : URLP.get('sube'));
      V.kurumSec = a[5].id; V.dersler = a[0]; V.benimDers = a[1].map(function (x) { return x.ders_id; }); V.subeler = a[2];
      V.kurumlar = a[3]; V.benimKurum = a[4].map(function (x) { return x.kurum_id; }).filter(function (x, i, l) { return l.indexOf(x) === i; });
      var dIds = V.benimDers.slice();
      V.subeler.forEach(function (s) { if (dIds.indexOf(s.ders_id) < 0) dIds.push(s.ders_id); });
      var sIds = V.subeler.map(function (s) { return s.id; });
      var ogrQ = sIds.length
        ? sec(sb.from('ogrenciler').select('id, sube_id, etiket, gorunen_ad, ad_soyad, dogum_tarihi, veli_telefon, onceki_bilgiler, yarismalar, pin, aktif, olusturma').in('sube_id', sIds).order('etiket'))
            .then(function (r) { V.ogrDetayVar = true; return r; })
            .then(function (r) { // 89: veli e-postası; sütun yoksa alan çıkmaz
              return sec(sb.from('ogrenciler').select('id, veli_eposta').in('sube_id', sIds)).then(function (e) {
                var m = {}; e.forEach(function (x) { m[x.id] = x.veli_eposta; }); r.forEach(function (o) { o.veli_eposta = m[o.id] || null; }); V.epostaVar = true; return r;
              }, function () { V.epostaVar = false; return r; });
            })
            .catch(function () {
              V.ogrDetayVar = false;
              return sec(sb.from('ogrenciler').select('id, sube_id, etiket, gorunen_ad, pin, aktif, olusturma').in('sube_id', sIds).order('etiket'))
                .catch(function () { return sec(sb.from('ogrenciler').select('id, sube_id, etiket, aktif, olusturma').in('sube_id', sIds).order('etiket')); });
            })
        : [];
      var prjQ = sIds.length
        ? sec(sb.from('ogrenci_projeleri').select('id, ogrenci_id, sube_id, oturum_id, baslik, dosya_adi, tur, boyut, ozet, link, seviye, ogretmen_notu, rozet, puan, olusturma')
            .in('sube_id', sIds).order('olusturma', { ascending: false }))
            .then(function (r) { V.puanVar = true; return r; })
            .catch(function () { // 34 canlı değilse puan sütunu yok: puansız oku
              V.puanVar = false;
              return sec(sb.from('ogrenci_projeleri').select('id, ogrenci_id, sube_id, oturum_id, baslik, dosya_adi, tur, boyut, ozet, link, seviye, ogretmen_notu, rozet, olusturma')
                .in('sube_id', sIds).order('olusturma', { ascending: false })).catch(function () { return []; });
            })
        : [];
      return Promise.all([
        dIds.length ? sec(sb.from('oturumlar').select('id, ders_id, kod, no, baslik').in('ders_id', dIds).order('no')) : [],
        ogrQ,
        sIds.length ? sec(sb.from('yoklamalar').select('id, sube_id, tarih, oturum_id, islendi').in('sube_id', sIds).order('tarih', { ascending: false })) : [],
        dIds.length ? sec(sb.from('sunumlar').select('id, ogretmen_id, ders_id, oturum_id, baslik, yol, boyut, sayfa, paylas, olusturma')
          .in('ders_id', dIds).order('olusturma', { ascending: false })).catch(function () { return []; }) : [],
        prjQ,
        sIds.length ? sec(sb.from('proje_ortaklari').select('id, proje_id, ogrenci_id, durum').in('sube_id', sIds)).catch(function () { return []; }) : [] // 37
      ]);
    }).then(function (a) {
      V.oturumlar = a[0]; V.ogrenciler = a[1]; V.yoklamalar = a[2]; V.sunumlar = a[3]; V.projeler = a[4]; V.ortaklar = ortakHarita(a[5]);
      V.hesaplar = {}; V.hesapVar = false;
      var oIds = V.ogrenciler.map(function (o) { return o.id; });
      if (!oIds.length) return;
      return sec(sb.from('ogrenci_hesaplari').select('ogrenci_id, scratch_kullanici, scratch_sifre, tinkercad_sinif_kodu, tinkercad_takma_ad, tinkercad_eposta, tinkercad_sifre').in('ogrenci_id', oIds))
        .then(function (hr) {
          V.hesapVar = true;
          hr.forEach(function (h) { V.hesaplar[h.ogrenci_id] = h; });
        }, function () { V.hesapVar = false; });
    }).then(function () {
      // Akademik takvim (13): plan, tatil haftaları; ders günü; kurum türü; takvim olayları; modüller
      var sIds = V.subeler.map(function (s) { return s.id; });
      return Promise.all([
        daTakvim(sb, sIds),
        sIds.length ? sec(sb.from('subeler').select('id, ders_gunu').in('id', sIds)).catch(function () { return null; }) : null,
        sec(sb.from('kurumlar').select('id, tur')).catch(function () { return []; }),
        sec(sb.from('takvim_olaylari').select('id, baslangic, bitis, tur, ad, ders_yok, sube_id, kurum_id').order('baslangic')).catch(function () { return null; }),
        daModuller(sb)
      ]).then(function (a) {
        V.takvim = a[0] || {}; V.gunVar = !!a[1];
        (a[1] || []).forEach(function (x) { var y = V.subeler.find(function (z) { return z.id === x.id; }); if (y) y.ders_gunu = x.ders_gunu; });
        (a[2] || []).forEach(function (x) { var y = V.kurumlar.find(function (z) { return z.id === x.id; }); if (y) y.tur = x.tur; });
        V.olaylar = a[3]; V.moduller = a[4] || [];
        // Kurum müfredatı (26): takvim "mufredat" diyen şubelerin açık haftaları (sıra, bağlı oturum, başlık)
        V.muf = {};
        var mIds = sIds.filter(function (id) { return V.takvim[id] && V.takvim[id].mufredat; });
        return Promise.all(mIds.map(function (id) {
          return sb.rpc('sube_mufredat_haftalari', { p_sube: id }).then(function (r) { if (!r.error && r.data && r.data.length) V.muf[id] = r.data; }, function () {});
        }));
      });
    }).then(function () {
      if (!urlUygulandi) {
        urlUygulandi = true;
        var us = URLP.get('sube'), uk = URLP.get('sekme'), uo = URLP.get('ogr');
        if (us && V.subeler.some(function (s) { return s.id === us; })) { S.sube = us; if (uk) S.sekme = uk; S.urlKonu = URLP.get('konu') || ''; if (uk === 'mesaj' && uo) S.msjOgr = uo; if (uk === 'portfolyo' && uo) S.prOgr = uo; }
        else if (!us && uk) S.sekme = uk; // sol menüden "Şube ayarları", "Takvim planı": şubeyi sayfa seçer
      }
      if (S.sube && !V.subeler.some(function (s) { return s.id === S.sube; })) S.sube = null;
      if (!S.sube && V.subeler.length) {
        var bgun = new Date(bugun() + 'T00:00:00').getDay() || 7;
        S.sube = (V.subeler.find(function (x) { return dersGunu(x) === bgun; }) || V.subeler[0]).id;
      }
      if (S.sube && !ilkTarihVerildi) { ilkTarihVerildi = true; S.tarih = sonDersTarihi(sube()); }
      if (S.urlKonu) { // 6.83: konunun altındaki düğmeden gelindi; konunun yoklaması varsa o günün kaydı açılır
        if (konular().some(function (o) { return o.id === S.urlKonu; })) { S.konu = S.urlKonu; var uy = oturumYoklamasi(S.konu); if (uy) S.tarih = uy.tarih; }
        S.urlKonu = '';
      }
      return mesajOzetGetir();
    }).then(function () {
      if (!S.sekme) S.sekme = ilkSekme();
      if (!V.subeler.length && subeIsi(S.sekme) && S.sekme !== 'yeni') S.sekme = daYetki(P, 'sinif_yonet') ? 'al' : ilkSekme();
      else if (V.subeler.length && !sekmeListesi().some(function (t) { return t[0] === S.sekme; })) S.sekme = 'ogr';
      return sekmeGetir();
    }).then(ciz).then(function () {
      if (URLP.get('sekme') === 'mesaj' && !URLP.get('sube') && !urlKaydirildi) {
        urlKaydirildi = true; var mk = document.getElementById('msj-kutu'); if (mk && mk.scrollIntoView) mk.scrollIntoView({ block: 'start' });
      }
      if (URLP.get('sekme') === 'mesaj' && S.sekme === 'mesaj' && !urlKaydirildi) {
        urlKaydirildi = true; msjAltaKaydir();
        var el = document.getElementById(S.msjOgr ? 'msj-form' : 'msj-kutu'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
      }
    });
  }
  /* Sekmeler: ilk sekme "Ders bitti" (yetkisi olana) */
  function sekmeListesi() {
    return [['bitti', 'Ders bitti', ['yoklama_al', 'kazanim_gir']], ['ogr', 'Öğrenciler', null], ['kart', 'Giriş kartları', ['sinif_yonet']],
      ['sert', 'Belgeler', ['yoklama_al', 'sinif_yonet']],
      ['tinkercad', 'Tinkercad bilgileri', ['sinif_yonet']], ['anlama', 'Konu kontrolü', null], ['ksinav', 'Konu sınavı', null],
      ['mesaj', 'Mesajlar', null],
      ['yok', 'Yoklama', ['yoklama_al']], ['kaz', 'Konu kazanımı', ['kazanim_gir']],
      ['portfolyo', 'Portfolyolar', null],
      ['sunum', 'Sunumlar', ['sinif_yonet']], ['defter', 'Sınıf defteri', null], ['takvim', 'Takvim planı', null],
      ['ayar', 'Genel ayarlar', null], ['yeni', 'Yeni şube aç', ['sinif_yonet']], ['al', 'Şube al ya da bırak', ['sinif_yonet']],
      ['devir', 'Şube devret', ['sinif_yonet']], ['sil', 'Şube sil', ['sinif_yonet']]]
      .filter(function (t) { return !t[2] || daHerhangi(P, t[2]); })
      .filter(function (t) { return V.subeler.length || t[0] === 'yeni' || t[0] === 'al'; })
      .filter(function (t) {
        var m = { portfolyo: 'portfolyo', sunum: 'sunumlar', takvim: 'takvim' }[t[0]];
        if (t[0] === 'takvim' && V.olaylar == null) return false;
        if (t[0] === 'kart') return kartVar();
        if (t[0] === 'sert') return typeof daSertifika === 'object';
        if (t[0] === 'mesaj') return V.msjOzet != null && daModulAcik(V.moduller, 'mesaj');
        if (t[0] === 'tinkercad') return V.hesapVar && V.tkSubeVar && daModulAcik(V.moduller, 'ogrenci_hesap');
        if (t[0] === 'anlama') return typeof daAnlamaRapor === 'function' && daModulAcik(V.moduller, 'konu_anlama');
        if (t[0] === 'ksinav') return typeof daSinavRapor === 'function' && daModulAcik(V.moduller, 'konu_sinavi');
        return !m || daModulAcik(V.moduller, m);
      });
  }
  function ilkSekme() { return (sekmeListesi().find(function (t) { return !subeIsi(t[0]); }) || ['bitti'])[0]; }
  /* Şube ayarları (6.71): şubenin kendi işleri. Son dördünün ekranı js/sube-is.js'tedir. */
  function subeIsi(k) { return ['ayar', 'takvim'].indexOf(k) >= 0 || subeKutusu(k); }
  function subeKutusu(k) { return ['yeni', 'al', 'devir', 'sil'].indexOf(k) >= 0; }
  function isKurum() { return V.kurumSec || S.isKurum || (sube() || {}).kurum_id || ''; }
  function girisYoklamaGetir() {
    S.giris = {};
    if (!S.sube || !S.tarih) return Promise.resolve();
    return sec(sb.from('ogrenci_giris_yoklama').select('ogrenci_id, giris_zamani, onaylandi').eq('sube_id', S.sube).eq('tarih', S.tarih))
      .then(function (r) { r.forEach(function (g) { S.giris[g.ogrenci_id] = g; }); })
      .catch(function () { S.giris = {}; });
  }
  function sekmeGetir() {
    return S.sekme === 'yok' ? yoklamaGetir() : S.sekme === 'kaz' ? kazanimGetir()
      : S.sekme === 'bitti' ? bittiGetir() : S.sekme === 'defter' ? defterGetir() : S.sekme === 'sert' ? sertGetir()
      : subeKutusu(S.sekme) && !V.si ? daSubeIs.getir(sb, P).then(function (x) { V.si = x; })
      : S.sekme === 'mesaj' ? mesajOzetGetir().then(function () { return S.msjOgr ? mesajGetir() : null; }) : Promise.resolve();
  }
  /* Oturumların defter metni (kazanım + etkinlik); oturum içeriğinden okunur, önbellekte tutulur */
  function defterMetni(ids) {
    V.nb = V.nb || {};
    var eksik = ids.filter(function (id) { return id && !(id in V.nb); });
    if (!eksik.length) return Promise.resolve();
    return sec(sb.from('oturumlar').select('id, notebook:icerik->notebook').in('id', eksik)).then(function (r) {
      eksik.forEach(function (id) { V.nb[id] = null; });
      r.forEach(function (o) { V.nb[o.id] = o.notebook && o.notebook.kazanim ? o.notebook : null; });
    });
  }

  function ders(id) { return V.dersler.find(function (d) { return d.id === id; }) || { ad: '?', sinif: '' }; }
  function kurumAd(id) { var k = V.kurumlar.find(function (x) { return x.id === id; }); return k ? k.ad : ''; }
  function cokKurumlu() {
    if (V.kurumSec) return false; // kurum üstteki satırda yazıyor
    var l = V.benimKurum.slice();
    V.subeler.forEach(function (s) { if (s.kurum_id && l.indexOf(s.kurum_id) < 0) l.push(s.kurum_id); });
    return l.length > 1;
  }
  function sube() { return V.subeler.find(function (s) { return s.id === S.sube; }); }
  function subeOgr(aktif) {
    return V.ogrenciler.filter(function (o) { return o.sube_id === S.sube && (aktif === undefined || o.aktif === aktif); });
  }
  function konular() { var s = sube(); return s ? V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; }) : []; }
  /* Kurum müfredatı (SQL 26): şubenin kurumunda bu dersin kendi listesi varsa açık haftalar o sırayla gelir.
     mufH: açık haftalar [{poz, oturum_id, no, baslik, ozel}]; konularSirali: listedeki oturuma bağlı haftalar sırayla
     (hafta = müfredattaki sırası); konuSira: karşılaştırma için sıra (listede olmayan oturum sona). Liste yoksa ana müfredat. */
  function mufH() { var s = sube(); return (s && V.muf && V.muf[s.id]) || null; }
  function konularSirali() {
    var k = konular(), m = mufH();
    if (!m) return k;
    var l = [], gor = {};
    m.forEach(function (w) {
      var o = w.oturum_id && !gor[w.oturum_id] && k.find(function (x) { return x.id === w.oturum_id; });
      if (o) { gor[o.id] = 1; l.push(Object.assign({}, o, { hafta: w.poz, mBaslik: w.baslik })); }
    });
    return l;
  }
  function konuSira(o) {
    if (!o) return null;
    var m = mufH();
    if (!m) return o.no;
    var w = m.find(function (x) { return x.oturum_id === o.id; });
    return w ? w.poz : 1000 + o.no;
  }
  /* Şubede "işlendi" işaretli en ileri ders kaydı ve ondan sonraki konu. Şu anki konu bunun gerisinde kalırsa panel şubeyi
     plana göre geride gösterir (docs/MIMARI.md 6.38). */
  function sonIslenen(s) {
    var k = konularSirali(), son = null;
    (V.yoklamalar || []).forEach(function (y) {
      if (y.sube_id !== s.id || !y.islendi || !y.oturum_id) return;
      var o = konular().find(function (x) { return x.id === y.oturum_id; });
      if (o && (!son || konuSira(o) > konuSira(son.o))) son = { o: o, y: y };
    });
    if (son) son.sonraki = k.find(function (o) { return konuSira(o) > konuSira(son.o); }) || null;
    return son;
  }
  /* Şu anki konu işlenmiş bir konuya çekilecekse sorar. true: devam. */
  function islenmiseGeriOnay(s, hedef) {
    var si = sonIslenen(s);
    if (!hedef || !si || konuSira(hedef) > konuSira(si.o)) return true;
    return confirm('Oturum ' + si.o.no + ' ' + trTarih(si.y.tarih) + ' tarihinde işlendi olarak kayıtlı.\n\nŞubenin şu anki konusu Oturum ' + hedef.no +
      ' olsun mu? Böyle olursa panel bu şubeyi plana göre geride gösterir.');
  }
  function konuEtiket(o) {
    return (o.hafta ? 'Hafta ' + o.hafta + ' · ' : '') + 'Oturum ' + o.no + ': ' + hx(o.mBaslik || o.baslik);
  }
  function konuSec(secili, bos, isaretle) {
    function sec1(o) {
      var y = isaretle ? oturumYoklamasi(o.id) : null;
      return '<option value="' + o.id + '"' + (o.id === secili ? ' selected' : '') + '>' + konuEtiket(o) +
        (isaretle ? (y ? '  ✓ yoklama ' + trTarih(y.tarih) : '  (yoklama yok)') : '') + '</option>';
    }
    var m = mufH();
    if (!m) return '<select data-k="konu" aria-label="Konu"><option value="">' + bos + '</option>' + konular().map(sec1).join('') + '</select>';
    var sirali = konularSirali(), gor = {};
    sirali.forEach(function (o) { gor[o.id] = 1; });
    var h = m.map(function (w) {
      if (w.ozel) return '<option disabled>Hafta ' + w.poz + ' · Ek hafta: ' + hx(w.baslik) + '</option>';
      var o = sirali.find(function (x) { return x.id === w.oturum_id && x.hafta === w.poz; });
      return o ? sec1(o) : '';
    }).join('');
    var disari = konular().filter(function (o) { return !gor[o.id]; });
    return '<select data-k="konu" aria-label="Konu"><option value="">' + bos + '</option>' +
      '<optgroup label="Kurum müfredatı (açık haftalar)">' + h + '</optgroup>' +
      (disari.length ? '<optgroup label="Müfredatta kapalı ya da çıkarılmış oturumlar">' + disari.map(sec1).join('') + '</optgroup>' : '') + '</select>';
  }

  /* ---------- Şube seçici yardımcıları */
  function dersGunu(s) { return s.ders_gunu || (s.baslangic ? (new Date(s.baslangic + 'T00:00:00').getDay() || 7) : 0); }
  // Şube açılınca gösterilecek tarih: bugün ders günüyse bugün, değilse son ders günü (ör. perşembe açılan çarşamba şubesi → dün)
  function sonDersTarihi(s) {
    var b = bugun(), g = s ? dersGunu(s) : 0;
    if (!g) return b;
    var bg = new Date(b + 'T00:00:00').getDay() || 7, t = gunEkle(b, -((bg - g + 7) % 7));
    return s.baslangic && t < s.baslangic ? b : t;
  }
  function subeyiAc(id) {
    S.sube = id; S.tarih = sonDersTarihi(sube()); if (!subeIsi(S.sekme)) S.sekme = ilkSekme(); S.isKurum = ''; S.isIleti = ''; S.konu = ''; S.konuBos = false;
    S.prOgr = ''; S.prOt = ''; S.duzenOgr = null; S.excelOniz = null; S.excelHata = '';
    S.msjOgr = ''; S.msjListe = [];
  }
  function subeOzet(s) {
    var n = V.ogrenciler.filter(function (o) { return o.sube_id === s.id && o.aktif; }).length;
    var son = V.yoklamalar.filter(function (y) { return y.sube_id === s.id; })[0];
    var gunAd = DA_GUN[dersGunu(s)] || '';
    var hk = daHaftaKonusu(s, V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; }), V.yoklamalar, V.takvim), no = hk.konular.map(function (o) { return o.no; }).join(' ve ');
    return '<span class="sb-ozet">' + (gunAd ? gunAd + ' · ' : '') + (hk.tatil ? 'Bu hafta ders yok (' + hx(hk.tatil) + ')' : no ? 'Bu hafta Oturum ' + no + (hk.ders && !hk.suruyor ? ' işlendi' : '') : 'oturum seçilmedi') +
      (hk.sonraki ? ' · sıradaki ' + hk.sonraki.no : '') + ' · ' + n + ' öğrenci' +
      (son ? ' · son ders ' + trTarih(son.tarih) : '') + '</span>';
  }
  function buHaftaDugmeleri(s) {
    var go = V.oturumlar.find(function (o) { return o.id === s.guncel_oturum_id; });
    if (!go) return '';
    var l = oturumSunumlari(go.id);
    return (daMateryalVar(go.kod) ? '<a class="btn" href="' + daTahta(go.kod, s.id) + '">Tahta sunumu</a>' : '') +
      l.slice(0, 2).map(function (x) {
        return '<a class="btn" href="sunum.html?id=' + x.id + '" title="' + hx(x.baslik) + '">' + (x.ogretmen_id === P.id ? 'Sunumum' : 'Paylaşılan sunum') + '</a>';
      }).join('');
  }
  /* Sınıfın işleri ana sayfadaki gibi simge simge (6.50, 6.71). Sol menüdeki "Şube ayarları" aynı sayfayı şubenin kendi işleriyle açar:
     ayar, takvim planı, şube açma, alma, devir ve silme. İki takım bir arada görünmez. */
  var MASA_GRUP = [['Ders', '#0b4f8c', ['bitti', 'yok', 'kaz', 'defter', 'sunum']], ['Öğrenciler', '#0f766e', ['ogr', 'kart', 'sert', 'mesaj', 'portfolyo', 'anlama', 'ksinav', 'tinkercad']]],
    SUBE_GRUP = [['Şube işlemleri', '#4d6b1f', ['ayar', 'takvim', 'yeni', 'al', 'devir', 'sil']]];
  var MASA_IS = {
    bitti: ['odev', 'Yoklama ve kazanımı tek kayıtta gir'], yok: ['ekip', 'Kim geldi, kim gelmedi'], kaz: ['takip', 'Kim öğrendi, işaretle'],
    defter: ['defter', 'İşlenen konular ve yoklama'], sunum: ['toplanti', 'PDF sunum yükle, tahtada aç'],
    ogr: ['kisi', 'Ekle, düzenle, Excel ile aktar'], kart: ['giris', 'Sınıf kodu ve PIN; yazdır, kopyala'], sert: ['kupa', 'Derse gelenlere tamamlama belgesi bas'], mesaj: ['mesaj', 'Öğrencilerinle yazış'],
    portfolyo: ['klasor', 'Projeleri gör, puan ve rozet ver'], anlama: ['rapor', 'Konu sonu cevapları'], ksinav: ['mufredat', 'Konu sınavı sonuçları'],
    tinkercad: ['kup', 'Tinkercad giriş bilgileri'],
    ayar: ['ayar', 'Şu anki konu, başlama tarihi, ders günü, sınıf kodu'], takvim: ['takvim', 'Haftalar, tatiller, ders yapılamayan gün'], yeni: ['arti', 'İstek gönder, sonucunu gör'],
    al: ['kurum', 'Boş şubeyi kendine al'], devir: ['ekip', 'Yeni öğretmene olduğu gibi geçer'], sil: ['arsiv', 'Arşive kaldırılır']
  };
  /* Simgenin altındaki küçük yazı: yalnız bugün işine yarayan durum */
  function masaAlt(k) {
    if (k === 'yok') return V.yoklamalar.some(function (y) { return y.sube_id === S.sube && y.tarih === bugun(); }) ? 'Bugün alındı' : 'Bugün alınmadı';
    if (k === 'ogr') { var n = subeOgr(true).length; return n ? n + ' öğrenci' : 'Henüz yok'; }
    if (k === 'portfolyo') { var p = (V.projeler || []).filter(function (x) { return x.sube_id === S.sube; }).length; return p ? p + ' proje' : ''; }
    return '';
  }
  function islemMasasi() {
    var l = sekmeListesi(), sb1 = subeIsi(S.sekme);
    return '<nav class="masa-gruplar sb-masa' + (sb1 ? ' sb-tek' : '') + '" aria-label="' + (sb1 ? 'Şube' : 'Sınıf') + ' işlemleri">' + (sb1 ? SUBE_GRUP : MASA_GRUP).map(function (g) {
      var ic = g[2].map(function (k) { return l.find(function (t) { return t[0] === k; }); }).filter(Boolean).map(function (t) {
        var k = t[0], alt = masaAlt(k), on = S.sekme === k, okn = k === 'mesaj' ? msjOkunmamis(S.sube) : 0;
        return '<button type="button" data-a="sekme" data-s="' + k + '" title="' + MASA_IS[k][1] + '"' + (on ? ' class="on" aria-current="true"' : '') + '><i style="background:' + g[1] + '">' + daIkon(MASA_IS[k][0]) + '</i>' +
          '<span>' + t[1] + (alt ? '<small>' + alt + '</small>' : '') + '</span>' + (okn ? '<em class="masa-say">' + (okn > 99 ? '99+' : okn) + '</em>' : '') + '</button>';
      }).join('');
      return ic ? '<div class="masa-g" role="group" aria-label="' + g[0] + '"><h2>' + g[0] + '</h2><div class="masa-i">' + ic + '</div></div>' : '';
    }).join('') + '</nav>';
  }
  /* Bölüm açılınca başlığı ekranda değilse (telefonda simgelerin altında kalır) oraya kaydırılır; klavyede yer simgede kalır */
  function bolumeGit() {
    var d = kok.querySelector('.sb-masa [data-s="' + S.sekme + '"]'), b = document.getElementById('sn-bolum'); if (!b) return;
    if (d) d.focus({ preventScroll: true });
    var y = b.getBoundingClientRect().top;
    if (y < 60 || y > window.innerHeight * .6) b.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  /* Sol menüdeki "Şube ayarları" ve "Sınıflarım" bağlantıları bu sayfadayken sayfayı yeniden açmaz: seçili şube korunur */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('#da-yan a[href*="sinif.html"]');
    if (!a || !V.subeler || !V.subeler.length || kok.hidden || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var k = new URL(a.href).searchParams.get('sekme');
    if (k && !sekmeListesi().some(function (t) { return t[0] === k; })) return;
    e.preventDefault();
    S.sekme = k || ilkSekme(); S.duzenOgr = null; S.excelOniz = null; S.excelHata = ''; S.isIleti = '';
    sekmeGetir().then(ciz).then(bolumeGit).catch(hata);
  });

  /* ---------- Giriş kartları: kendi ekranı (sekme=kart). Bir öğrenciyi bul, kopyala ya da yazdır; hepsini kesilecek kart olarak bas */
  function kartVar() {
    var s = sube(); return !!s && ('sinif_kodu' in s || V.ogrenciler.some(function (o) { return 'pin' in o; }));
  }
  /* Aramada Türkçe harf farkı gözetilmez: "isik" de "Işık"ı bulur */
  function araDuz(t) {
    var h = { 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i' };
    return String(t).toLocaleLowerCase('tr').replace(/[ışğüöçâî]/g, function (c) { return h[c]; });
  }
  function kartAdres() { return daKok() + 'portfolyo.html'; }
  function kartMetni(o) {
    return ogrTamAd(o) + '\nGiriş adresi: ' + kartAdres() + '\nSınıf kodu: ' + (sube().sinif_kodu || '-') + '\nPIN: ' + (o.pin || '-');
  }
  function bolumKart(s) {
    var l = subeOgr(true).slice().sort(function (a, b) { return ogrTamAd(a).localeCompare(ogrTamAd(b), 'tr'); });
    if (!l.length) return '<p class="pbos">Bu şubede öğrenci yok. Öğrenci ekleyince giriş kartları burada hazır olur.</p><button class="btn primary" type="button" data-a="sekme" data-s="ogr">Öğrenci ekle</button>';
    return '<div class="gk-ust"><div class="gk-kod"><small>Sınıf kodu</small><b>' + hx(s.sinif_kodu || '—') + '</b>' +
        (s.sinif_kodu ? '<button class="btn" type="button" data-a="kod-kopya">Kopyala</button>' : '') + '</div>' +
      '<label class="gk-ara">Öğrenci bul<input type="search" id="gk-ara" placeholder="Adını yaz" autocomplete="off"></label>' +
      '<button class="btn primary" type="button" data-a="kart-yazdir">Bütün kartları yazdır (' + l.length + ')</button></div>' +
      '<p class="note">Kartlarda öğrencinin PIN\'i yazar; bu ekranı tahtaya yansıtma.</p>' + veliUst(l) +
      '<div class="pin-kartlar">' + l.map(function (o) {
        return '<div class="pin-kart" data-kart="' + o.id + '" data-ad="' + hx(araDuz(ogrTamAd(o) + ' ' + (o.etiket || ''))) + '"><small>' + hx(s.ad) + '</small><b>' + hx(ogrTamAd(o)) + '</b>' +
          '<dl><div><dt>Sınıf kodu</dt><dd>' + hx(s.sinif_kodu || '—') + '</dd></div><div><dt>PIN</dt><dd class="pin">' + hx(o.pin || '----') + '</dd></div></dl>' +
          '<small class="gk-adres">' + hx(kartAdres().replace(/^https?:\/\//, '')) + '</small>' +
          '<div class="gk-dug"><button class="btn" type="button" data-a="kart-kopya" data-o="' + o.id + '" aria-label="' + hx(ogrTamAd(o)) + ' giriş bilgisini kopyala">Kopyala</button>' +
          '<button class="btn" type="button" data-a="kart-yazdir" data-o="' + o.id + '" aria-label="' + hx(ogrTamAd(o)) + ' kartını yazdır">Yazdır</button></div>' + veliSatir(o) + '</div>';
      }).join('') + '</div><p class="pbos" id="gk-yok" hidden>Bu adla öğrenci yok.</p>';
  }
  /* Veli mektubu ve izin durumu (81, 6.74). Form yayında değilse hiçbiri görünmez. */
  function veliDurum() {
    var id = S.sube;
    if (!V.veli) V.veli = {};
    if (V.veli[id] || oniz) return;
    V.veli[id] = { bek: 1 };
    sb.rpc('ogt_veli_durum', { p_sube: id }).then(function (r) {
      var d = r.data; if (r.error || !d) return;
      V.veli[id] = d; if (S.sekme === 'kart' && S.sube === id && d.yayinda) ciz();
    }, function () {});
  }
  function veliBilgi(o) { var d = (V.veli || {})[S.sube]; return d && d.yayinda ? d.ogrenciler.find(function (x) { return x.id === o.id; }) || {} : null; }
  function veliUst(l) {
    veliDurum();
    var d = (V.veli || {})[S.sube]; if (!d || !d.yayinda) return '';
    var yok = l.filter(function (o) { return !veliBilgi(o).kod; }).length, yanit = l.filter(function (o) { return veliBilgi(o).zaman; }).length;
    return '<div class="vl-ust"><b>Veli izinleri: ' + yanit + ' / ' + l.length + ' yanıtlandı</b>' +
      (yok && d.yazar ? '<button class="btn" type="button" data-a="veli-mektup">Mektubu olmayanlara yazdır (' + yok + ')</button>' : '') +
      '<span class="note">Mektupta velinin kendi giriş kodu yazar. Kapalı ver, öğrenciye söyleme.</span></div>';
  }
  function veliSatir(o) {
    var v = veliBilgi(o); if (!v) return '';
    return '<div class="gk-veli"><small>' + (v.zaman ? 'Veli yanıtladı: ' + [['drive', 'Drive'], ['foto', 'fotoğraf'], ['ses', 'ses'], ['iletisim', 'yarışma daveti']].filter(function (x) { return x[0] in v.izinler; }).map(function (x) {
      return x[1] + (v.izinler[x[0]] ? ' ✓' : ' ✗'); }).join(' · ') : v.kod ? 'Veli mektubu verildi, yanıt yok' : 'Veli mektubu yok') + '</small>' +
      (!V.veli[S.sube].yazar ? '' : '<button class="hlink" type="button" data-a="veli-mektup" data-o="' + o.id + '">' + (v.kod ? 'Yeni mektup' : 'Mektup yazdır') + '</button>') + '</div>';
  }
  function veliMektup(id, b) {
    var l = subeOgr(true).filter(function (o) { return id ? o.id === id : !veliBilgi(o).kod; });
    if (id && veliBilgi(l[0]).kod && !confirm('Yeni mektup basılınca eskisindeki kod çalışmaz. Devam edilsin mi?')) return;
    b.disabled = true;
    sb.rpc('veli_kodu_uret', { p_idler: l.slice(0, 60).map(function (o) { return o.id; }) }).then(function (c) {
      if (c.error) throw c.error;
      var r = c.data;
      delete V.veli[S.sube]; ciz();
      bas(r.map(function (x) {
        var o = l.find(function (y) { return y.id === x.id; }), e = document.createElement('div'); e.className = 'veli-mektup';
        e.innerHTML = '<small>' + hx(sube().ad) + '</small><h2>Sayın veli,</h2><p><b>' + hx(ogrTamAd(o)) + '</b> derslerde Ders Atölyesi sitesini kullanıyor. Hangi bilgilerin tutulduğunu okumanız ve izinlerinizi vermeniz için size özel bir sayfa hazırladık.</p>' +
          '<ol><li>Şu adresi açın: <b>' + hx((daKok() + 'veli.html').replace(/^https?:\/\//, '')) + '</b></li><li>Bu kodu yazın: <b class="vm-kod">' + hx(x.kod) + '</b></li><li>Metni okuyun, her soruya ayrı ayrı evet ya da hayır deyin.</li></ol>' +
          '<p>Hayır demeniz çocuğunuzun derse katılmasını etkilemez. Kararınızı aynı kodla istediğiniz zaman değiştirebilirsiniz. Kod size özeldir, çocuğunuzla paylaşmayın. Kaybederseniz öğretmenden yeni mektup isteyin.</p>';
        return e;
      }), 'veli');
    }).catch(function (e) { b.disabled = false; hata(e); });
  }
  /* Yalnız kartlar basılır: seçilenler gövdenin sonuna kopyalanır, sayfanın kalanı baskıda gizlenir (.kart-bas) */
  function kartYazdir(id) {
    var l = [];
    kok.querySelectorAll('.pin-kart').forEach(function (k) { if (!id || k.dataset.kart === id) { var c = k.cloneNode(true); c.hidden = false; l.push(c); } });
    bas(l, 'pin-kartlar');
  }
  function bas(l, sinif) {
    var eski = document.getElementById('kart-baski'); if (eski) eski.parentNode.removeChild(eski);
    var e = document.createElement('div'); e.id = 'kart-baski'; e.className = sinif;
    l.forEach(function (c) { e.appendChild(c); });
    document.body.appendChild(e); document.body.classList.add('kart-bas');
    window.addEventListener('afterprint', function bitti() {
      window.removeEventListener('afterprint', bitti); document.body.classList.remove('kart-bas'); if (e.parentNode) e.parentNode.removeChild(e);
    });
    window.print();
  }
  kok.addEventListener('input', function (e) {
    if (e.target.id !== 'sert-sozum') return;
    S.sertSozum = e.target.value;
    var l = sertDurum(), on = sertSecili(l)[0] || l.filter(function (x) { return x.hak; })[0], kap = kok.querySelector('.st-sert-kagit');
    if (kap && on) kap.innerHTML = daSertifika.svg(sertBilgi(on));
    if (S.sertSatir) sertKaydet();
  });
  kok.addEventListener('input', function (e) {
    if (e.target.id !== 'gk-ara') return;
    var q = araDuz(e.target.value.trim()), n = 0;
    kok.querySelectorAll('.pin-kart').forEach(function (k) { k.hidden = k.dataset.ad.indexOf(q) < 0; if (!k.hidden) n++; });
    document.getElementById('gk-yok').hidden = !!n;
  });
  /* ---------- Tamamlama belgeleri (6.89): 4 oturumluk belge işlenen her dört oturumun en az üçüne gelene (sayıyı öğretmen değiştirir),
     konu belgesi o konunun yoklamasında var/geç olana, ders belgesi katılım oranına göre. Ekranda "sertifika" sözü geçmez (Fettah'ın isteği).
     Hak saklanmaz, her açılışta yoklamadan hesaplanır (js/sertifika.js). Tema, söz ve öğrencide görünme şubeye kaydedilir (101, 102);
     101 canlıda değilse tema yalnız bu tarayıcıda kalır, öğrenci seçeneği çıkmaz. */
  function sertGetir() {
    var ys = V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; }).sort(function (a, b) { return a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : 0; }), parca = []; // yeni ders önce
    if (S.sertSube !== S.sube) { S.sertSube = S.sube; S.sertSec = null; S.sertKonu = S.konu; S.sertDort = -1; }
    if (!S.sertTur) { S.sertTur = 'dort'; S.sertAdet = S.sertAdet || 1; }
    if (!S.sertKonu || !oturumYoklamasi(S.sertKonu)) { var son = ys.find(function (y) { return y.oturum_id; }); S.sertKonu = son ? son.oturum_id : S.sertKonu; }
    S.sertKayit = [];
    for (var i = 0; i < ys.length; i += 20) parca.push(ys.slice(i, i + 20).map(function (y) { return y.id; })); // tek istekte 1000 satır sınırı
    var kim = S.sube;
    return Promise.all([Promise.resolve(sb.rpc('sertifika_ayar', { p_sube: S.sube })).then(function (r) { return r; }, function (e) { return { error: e }; })].concat(parca.map(function (ids) {
      return sec(sb.from('yoklama_kayit').select('yoklama_id, ogrenci_id, durum').in('yoklama_id', ids));
    }))).then(function (a) {
      if (kim !== S.sube) return;
      sertAyarAl(a[0]);
      a.slice(1).forEach(function (l) { S.sertKayit = S.sertKayit.concat(l); });
    });
  }
  function sertAyarAl(r) {
    var x = r && !r.error && r.data, eski = '';
    try { eski = localStorage.getItem('da_sert_tasarim') || ''; } catch (e) {}
    S.sertVar = !!(r && !r.error); S.sertNot = '';
    S.sertTas = (x && x.tema) || eski || 'renkli'; if (!daSertifika.TASARIM[S.sertTas]) S.sertTas = 'renkli';
    S.sertSoz = (x && x.soz) || 'sira'; S.sertSozum = (x && x.soz_metin) || ''; S.sertOran = (x && x.oran) || 70;
    S.sertGoster = !!(x && x.goster); S.sertDers = (x && x.ders_tarihi) || ''; S.sertSatir = !!x;
    S.sertDortGor = !x || x.dort !== false; S.sertEnAz = (x && x.dort_en_az) || 3;
  }
  /* Değişen ayar yarım saniye sonra kaydedilir; öğrenci sayfasını yenileyince yeni temayı görür */
  var sertSaat = 0;
  function sertKaydet() {
    if (!S.sertVar || oniz) return;
    var sube_ = S.sube, v = { p_sube: sube_, p_tema: S.sertTas, p_soz: S.sertSoz, p_metin: S.sertSozum || '', p_goster: !!S.sertGoster, p_ders: !!S.sertDers, p_oran: S.sertOran, p_dort: !!S.sertDortGor, p_dort_en_az: S.sertEnAz };
    clearTimeout(sertSaat); sertBildir('Kaydediliyor…');
    sertSaat = setTimeout(function () {
      sb.rpc('sertifika_ayar_kaydet', v).then(function (r) {
        if (r.error) throw r.error;
        if (S.sube !== sube_) return;
        S.sertSatir = true; if (r.data) S.sertDers = r.data.ders_tarihi || ''; sertBildir('Kaydedildi ✓');
      }).catch(function (e) { if (S.sube === sube_) sertBildir('Kaydedilemedi: ' + hataMetni(e)); });
    }, 500);
  }
  function sertBildir(t) { S.sertNot = t; var e = document.getElementById('sert-not'); if (e) e.textContent = t; }
  function sertYok() { return V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; }); }
  /* Dörder oturumluk gruplar; S.sertDort: seçili grubun sırası. Seçim yoksa dolmuş son grup, o da yoksa dolmakta olan */
  function sertDortler() { var n = {}; konular().forEach(function (k) { n[k.id] = k.no; }); return daSertifika.dortlu(sertYok(), n); }
  function sertDort() {
    var g = sertDortler();
    if (!g[S.sertDort]) { S.sertDort = g.length - 1; if (g.length > 1 && g[g.length - 1].ids.length < 4) S.sertDort--; }
    return g[S.sertDort] || null;
  }
  function sertBaslik(id) { var k = konular().find(function (x) { return x.id === id; }), m = konularSirali().find(function (x) { return x.id === id; }); return (m && m.mBaslik) || (k && k.baslik) || ''; }
  function sertDurum() { // [{o, h, hak}] ada göre; hak: belge alabilir mi
    var tur = S.sertTur, ogr = subeOgr(true).slice().sort(function (a, b) { return ogrTamAd(a).localeCompare(ogrTamAd(b), 'tr'); }), idl = ogr.map(function (o) { return o.id; });
    if (tur === 'dort') {
      var g = sertDort(), n = g ? daSertifika.dortHak(g.ids, sertYok(), S.sertKayit || [], idl) : {};
      return ogr.map(function (o) { return { o: o, h: { geldi: n[o.id] || 0 }, hak: !!g && g.ids.length === 4 && n[o.id] >= S.sertEnAz }; });
    }
    var konu = tur === 'konu', h = daSertifika.hak(sertYok(), S.sertKayit || [], idl, konu ? S.sertKonu || '-' : '');
    return ogr.map(function (o) { var x = h[o.id]; return { o: o, h: x, hak: x.geldi > 0 && (konu || x.oran >= S.sertOran) }; });
  }
  function sertSecili(l) { // öğretmen elle değiştirmediyse hakkı olan herkes seçili
    return l.filter(function (x) { return x.hak && !(S.sertSec && S.sertSec[x.o.id] === false); });
  }
  /* Çocuk Üniversitesi logosu: dersin türü o ise; iki kurumda da okutulan derste şubenin kurumuna bakılır (6.38) */
  function sertCu(s) {
    var t = daDersTuru(ders(s.ders_id).kod) || (V.kurumlar.find(function (k) { return k.id === s.kurum_id; }) || {}).tur;
    return t === 'cocuk_universitesi';
  }
  function sertSoz(x) { // sıra: koduna göre; veritabanı da aynı sırayı verir (sertifikalar, 101), öğrenci aynı sözü görür
    return daSertifika.soz(S.sertSoz, S.sertSozum, subeOgr(true).filter(function (o) { return o.etiket < x.o.etiket; }).length);
  }
  function sertBilgi(x) {
    var s = sube(), cu = sertCu(s), g = S.sertTur === 'dort' && sertDort(), k = V.kurumlar.find(function (q) { return q.id === s.kurum_id; });
    return { ad: daSertifika.adYaz(ogrTamAd(x.o)), cu: cu, kurum: daSertifika.kurumYaz(k && k.ad, cu), tasarim: S.sertTas, soz: sertSoz(x), ders: ders(s.ders_id).ad,
      konular: g ? g.ids.map(sertBaslik) : null, konu: S.sertTur === 'konu' ? sertBaslik(S.sertKonu) : '',
      tarih: trTarih(g ? g.tarih : S.sertTur === 'konu' ? x.h.son : S.sertDers || bugun()), ogretmen: daSertifika.adYaz(P.ad_soyad) };
  }
  var SERT_TUR = [['dort', '4 oturumluk belge'], ['konu', 'Konu belgesi'], ['ders', 'Ders belgesi']];
  function sertDortSec() { // "Oturum 12, 13, 14, 15 (22.12.2026)"; dolmamış grup da görünür
    var g = sertDortler(), no = {}; konular().forEach(function (k) { no[k.id] = k.no; }); sertDort();
    return '<label>Oturumlar <select data-sert="dort">' + (g.length ? g.map(function (x, i) {
      return '<option value="' + i + '"' + (i === S.sertDort ? ' selected' : '') + '>' + x.ids.map(function (id) { return no[id]; }).join(', ') + '. oturum' + (x.ids.length < 4 ? ' (' + x.ids.length + ' / 4 işlendi)' : ', bitişi ' + trTarih(x.tarih)) + '</option>';
    }).reverse().join('') : '<option value="">Henüz işlenen oturum yok</option>') + '</select></label>' +
      '<label>En az katılım <select data-sert="enaz">' + [4, 3, 2].map(function (n) { return '<option value="' + n + '"' + (n === S.sertEnAz ? ' selected' : '') + '>4 oturumun ' + ['', '', '2’si', '3’ü', '4’ü'][n] + '</option>'; }).join('') + '</select></label>';
  }
  function bolumSert() {
    var konu = S.sertTur === 'konu', dort = S.sertTur === 'dort', grup = dort && sertDort(), l = sertDurum(), secL = sertSecili(l), hakL = l.filter(function (x) { return x.hak; });
    var y = konu ? oturumYoklamasi(S.sertKonu) : null, ko = konular();
    var islenen = ko.filter(function (k) { return oturumYoklamasi(k.id); }).length;
    var h = '<div class="st-sert-tur" role="group" aria-label="Belge türü">' + SERT_TUR.map(function (t) {
        return '<button type="button" class="btn' + (S.sertTur === t[0] ? ' primary' : '') + '" data-a="sert-tur" data-t="' + t[0] + '" aria-pressed="' + (S.sertTur === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div><div class="ad-duzen st-sert-ayar">' +
      (dort ? sertDortSec() : konu ? '<label>Konu ' + konuSec(S.sertKonu, 'Konu seç', true) + '</label>'
        : '<label>En az katılım <select data-sert="oran">' + [100, 90, 80, 70, 60, 50].map(function (n) { return '<option value="' + n + '"' + (n === S.sertOran ? ' selected' : '') + '>%' + n + '</option>'; }).join('') + '</select></label>') +
      '<label>Kâğıt <select data-sert="adet"><option value="1">Sayfada 1 belge</option><option value="2"' + (S.sertAdet === 2 ? ' selected' : '') + '>Sayfada 2 belge</option></select></label>' +
      '<label>Güzel söz <select data-sert="soz"><option value="sira">Her öğrenciye farklı söz</option>' + daSertifika.SOZLER.map(function (z, i) { return '<option value="' + i + '"' + (S.sertSoz === String(i) ? ' selected' : '') + '>' + hx(z) + '</option>'; }).join('') +
      '<option value="kendim"' + (S.sertSoz === 'kendim' ? ' selected' : '') + '>Kendim yazacağım</option><option value="yok"' + (S.sertSoz === 'yok' ? ' selected' : '') + '>Söz olmasın</option></select></label>' +
      (S.sertSoz === 'kendim' ? '<label class="st-sert-soz">Sözün <input type="text" id="sert-sozum" maxlength="120" value="' + hx(S.sertSozum || '') + '" placeholder="Öğrencine ne söylemek istersin?"></label>' : '') + '</div>';
    if (!l.length) return h + '<p class="pbos">Bu şubede öğrenci yok. Önce öğrenci ekle.</p><button class="btn primary" type="button" data-a="sekme" data-s="ogr">Öğrenci ekle</button>';
    var dolmadi = dort && (!grup || grup.ids.length < 4);
    if (dolmadi) h += '<p class="alinmadi"><b>' + (grup ? 'Bu dörtlünün ' + grup.ids.length + ' oturumu işlendi.' : 'Bu şubede yoklaması alınmış oturum yok.') + '</b> Dördüncü oturumun yoklaması alınınca belge hazır olur.' + (grup ? ' Temayı şimdiden seçebilirsin.' : '') + '</p>';
    if (dolmadi && !grup) return h;
    if (konu && !y) return h + '<p class="alinmadi">' + (S.sertKonu ? '<b>Bu konunun yoklaması alınmamış.</b> Belge, yoklamada derse gelenlere hazırlanır. ' : 'Yoklaması alınmış bir konu seç. ') +
      (S.sertKonu && daYetki(P, 'yoklama_al') ? '<button class="btn" type="button" data-a="sekme" data-s="bitti">Yoklamayı al</button>' : '') + '</p>';
    if (!konu && !dort && islenen < ko.length) h += '<p class="alinmadi"><b>Ders henüz bitmemiş görünüyor:</b> ' + ko.length + ' konunun ' + islenen + ' tanesinin yoklaması var. Ders belgesi, dersi tamamladığını yazar.</p>';
    var eksik = secL.filter(function (x) { return !/\S\s+\S/.test(x.o.ad_soyad || ''); });
    if (eksik.length) h += '<p class="alinmadi"><b>Adı ya da soyadı eksik:</b> ' + eksik.map(function (x) { return hx(ogrTamAd(x.o)); }).join(', ') + '. Belgede böyle yazar; öğrenci listesinde tamamlayabilirsin. <button class="btn" type="button" data-a="sekme" data-s="ogr">Öğrenciler</button></p>';
    var on = secL[0] || hakL[0] || l[0], onB = sertBilgi(on);
    h += '<div class="st-sert-temalar" role="group" aria-label="Tema">' + Object.keys(daSertifika.TASARIM).map(function (k) {
      return '<button type="button" data-a="sert-tema" data-t="' + k + '" aria-pressed="' + (k === S.sertTas) + '"' + (k === S.sertTas ? ' class="on"' : '') + '>' + daSertifika.svg(Object.assign({}, onB, { tasarim: k })).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"') + '<span>' + daSertifika.TASARIM[k][0] + '</span></button>';
    }).join('') + '</div>';
    if (S.sertVar) {
      var kutu = dort ? ['dortgor', S.sertDortGor, 'Öğrenciler 4 oturumluk belgesini kendi sayfasında görsün', 'Her dört oturum dolunca, seçtiğin temayla kendiliğinden çıkar.']
        : konu ? ['goster', S.sertGoster, 'Konu belgelerini de öğrenciler görsün', 'Derse geldiği her konunun belgesi, seçtiğin temayla çıkar.']
        : ['ders', S.sertDers, 'Ders belgesini de öğrenciler görsün', 'Katılımı en az %' + S.sertOran + ' olanlar görür. Ders bitince aç.'];
      h += '<div class="st-sert-goster"><label><input type="checkbox" data-sert="' + kutu[0] + '"' + (kutu[1] ? ' checked' : '') + '><span><b>' + kutu[2] + '</b><small>' + kutu[3] + '</small></span></label><span class="note" id="sert-not" aria-live="polite">' + hx(S.sertNot || '') + '</span></div>';
    }
    if (dolmadi) return h;
    h += '<div class="st-sert-ust"><p><b>' + hakL.length + ' öğrenci belge alıyor</b>, ' + (l.length - hakL.length) + ' öğrenci almıyor.</p>' +
      '<button class="btn primary" type="button" data-a="sert-yazdir"' + (secL.length ? '' : ' disabled') + '>Seçilenleri yazdır (' + secL.length + ')</button></div>';
    var satir = l.map(function (x) {
      var ad = hx(ogrTamAd(x.o)), sc = secL.indexOf(x) >= 0;
      var not = dort ? '4 oturumun ' + x.h.geldi + ' tanesine geldi' : konu ? (x.hak ? 'Derse geldi, ' + trTarih(x.h.son) : 'Derse gelmedi') : x.h.geldi + ' / ' + x.h.ders + ' ders, %' + x.h.oran;
      return '<li' + (x.hak ? '' : ' class="st-sert-yok"') + '><label><input type="checkbox" data-sert-ogr="' + x.o.id + '"' + (sc ? ' checked' : '') + (x.hak ? '' : ' disabled') + '><span><b>' + ad + '</b><small>' + not + '</small></span></label>' +
        (x.hak ? '<button class="btn" type="button" data-a="sert-yazdir" data-o="' + x.o.id + '" aria-label="' + ad + ' belgesini yazdır">Yazdır</button>' : '') + '</li>';
    }).join('');
    return h + '<div class="st-sert"><ul class="st-sert-liste">' + satir + '</ul>' +
      (hakL.length ? '<figure class="st-sert-oniz"><div class="st-sert-kagit">' + daSertifika.svg(onB) + '</div><figcaption class="note">Önizleme. PDF için yazdırma penceresinde hedefi “PDF olarak kaydet” seç.</figcaption></figure>' : '') + '</div>';
  }
  /* Yeni şube aç, al ya da bırak, devret, sil */
  function bolumSube() {
    if (oniz) return '<p class="note">Bu bölüm önizlemede gösterilmez.</p>';
    return (daHerhangi(P, ['sube_kur', 'sube_yonet', 'kurum_yonet', 'yetki_yonet']) ? '<p class="note">Kurumun bütün şubelerini ve öğrenci listelerini <a href="subeler.html">Şubeler sayfasından</a> yönetirsin. Burada yalnız kendi şubelerin var.</p>' : '') +
      (V.si ? daSubeIs.ciz(V.si, S.sekme, isKurum(), S.sube, S.isIleti) : '<p class="pbos">Yükleniyor…</p>');
  }

  function ciz() {
    var h = [];
    if (oniz) h.push(onizBanner(oniz));
    var kvkk = '<details class="kvkk"><summary>KVKK: öğrenci bilgilerini kimler görür?</summary>Ad-soyad, doğum tarihi/yaş, veli telefon numarası, ön bilgi ve yarışma geçmişi yalnızca yetkili öğretmen ve yöneticilere görünür. Öğrenci giriş ekranında (<code>portfolyo.html</code>) veli telefonu ve doğum tarihi kesinlikle paylaşılmaz.</details>';

    var s = sube(), sekL = sekmeListesi(), ayarda = subeIsi(S.sekme), bas = ayarda ? 'Şube ayarları' : 'Sınıflarım';
    // Başlıkla aynı kartta şube seçici (kuruma göre gruplu), altında işlemler simge simge
    if (!V.subeler.length) h.push('<section class="pkart"><div class="pbas"><h1>' + bas + '</h1></div>' + (ayarda ? '' : kvkk) + '</section>' + (ayarda ? islemMasasi() : ''));
    else {
      var kurL = V.benimKurum.slice();
      V.subeler.forEach(function (x) { if (x.kurum_id && kurL.indexOf(x.kurum_id) < 0) kurL.push(x.kurum_id); });
      if (V.subeler.some(function (x) { return !x.kurum_id; })) kurL.push('');
      var secenek = kurL.map(function (kid) {
        var l = V.subeler.filter(function (x) { return (x.kurum_id || '') === kid; });
        if (!l.length) return '';
        var ku = V.kurumlar.find(function (x) { return x.id === kid; }) || {};
        return '<optgroup label="' + hx(kid ? (ku.ad || '?') : 'Kurumu belirsiz') + '">' + l.map(function (x) {
          var dObj = ders(x.ders_id), gunAd = DA_GUN[dersGunu(x)] || '', okn = msjOkunmamis(x.id);
          return '<option value="' + x.id + '"' + (x.id === S.sube ? ' selected' : '') + '>' + hx(x.ad) + ' · ' + hx(dObj.ad) +
            (gunAd && x.ad.indexOf(gunAd) < 0 ? ' (' + gunAd + ')' : '') + (okn ? ' · ' + okn + ' yeni mesaj' : '') + '</option>';
        }).join('') + '</optgroup>';
      }).join('');
      h.push('<section class="pkart sb-kart"><div class="sb-bar"><h1>' + bas + '</h1>' +
        '<label class="sb-sec"><span>Şube</span><select id="sube-sec" aria-label="Şube seç">' + secenek + '</select></label>' +
        (s ? subeOzet(s) : '') + '<span class="sb-bosluk"></span>' + (s && !ayarda ? buHaftaDugmeleri(s) : '') + '</div>' + (ayarda ? '' : kvkk) + '</section>' + (s ? islemMasasi() : ''));
    }
    if (!V.subeler.length && !ayarda) {
      h.push('<section class="pkart"><h2>Şubelerim</h2><p class="pbos">' + (V.kurumSec ? hx(kurumAd(V.kurumSec)) + ' kurumunda henüz şuben yok. Başka kurumunu sol menüden seçebilirsin.' : 'Henüz sana atanmış şube yok.') + '</p>' +
        (daYetki(P, 'sinif_yonet') ? '<p class="note">Kurumunu ve dersini seçip boş bir şubeyi kendine al ya da yeni şube iste. Aldığın şubeler burada görünür.</p><div class="ad-duzen"><button class="btn primary" type="button" data-a="sekme" data-s="al">Şube al</button><button class="btn" type="button" data-a="sekme" data-s="yeni">Yeni şube aç</button></div>' : '') + '</section>');
    } else {
      var sAd = (sekL.find(function (t) { return t[0] === S.sekme; }) || [])[1] || '';
      h.push('<section class="pkart" id="sn-bolum"><div class="pbas sb-bas"><h2>' + sAd + '</h2>' + (subeKutusu(S.sekme) ? (V.kurumSec ? '<small class="pbos">' + hx(kurumAd(V.kurumSec)) + '</small>' : '') : '<small class="pbos">' + hx(s.ad) + ' · ' + hx(ders(s.ders_id).ad) +
        (cokKurumlu() && kurumAd(s.kurum_id) ? ' · ' + hx(kurumAd(s.kurum_id)) : '') + '</small>') + '</div>' +
        (S.sekme === 'ogr' ? bolumOgr() : S.sekme === 'kart' ? bolumKart(s) : S.sekme === 'sert' ? bolumSert(s) : S.sekme === 'tinkercad' ? bolumTinkercad(s) : S.sekme === 'anlama' ? bolumAnlama(s) : S.sekme === 'ksinav' ? bolumSinav(s) : S.sekme === 'yok' ? bolumYok() : S.sekme === 'kaz' ? bolumKaz()
          : S.sekme === 'bitti' ? bolumBitti() : S.sekme === 'portfolyo' ? bolumPortfolyo() : S.sekme === 'sunum' ? bolumSunum()
          : S.sekme === 'takvim' ? bolumTakvim() : S.sekme === 'mesaj' ? bolumMesaj() : S.sekme === 'ayar' ? bolumIlerleme(s)
          : subeKutusu(S.sekme) ? bolumSube() : bolumDefter()) + '</section>');
    }
    kok.innerHTML = h.join('');
    if (oniz) onizKilit(kok);
    yuk.hidden = true; kok.hidden = false;
    // sol menüde açık bölüm işaretlenir
    if (S.yer !== S.sekme) { S.yer = S.sekme; DA_YAN.sn = { sekme: S.sekme }; daYanCiz(); }
  }

  /* ---------- Şubenin haftası (öğretmenin kendi ilerlemesi) + Sınıf Kodu + Tinkercad Sınıf Kodu */
  function bolumIlerleme(s) {
    var k = konularSirali(), go = konular().find(function (o) { return o.id === s.guncel_oturum_id; });
    var tk = (V.takvim || {})[s.id];
    var plan = daPlanTakvim(V.takvim, s, k.length), gec = go ? daGecikme(plan, go.no) : '';
    var bilgi = !s.baslangic ? 'Başlangıç tarihini girersen plana göre ne kadar geride ya da önde olduğun hesaplanır.'
      : tk ? daTakvimMetin(tk, go ? go.no : null) + ' <button class="btn" type="button" data-a="sekme" data-s="takvim">Takvim planı</button>'
      : 'Plana göre bu hafta Oturum ' + plan + ' olmalıydı' + (gec ? ': <b>' + gec + '</b>.' : '.');
    var gunSec = V.gunVar ? ' <label>Ders günü <select id="ilr-gun"><option value="">Başlama tarihinin günü</option>' +
      [1, 2, 3, 4, 5, 6, 7].map(function (g) { return '<option value="' + g + '"' + (s.ders_gunu === g ? ' selected' : '') + '>' + DA_GUN[g] + '</option>'; }).join('') +
      '</select></label>' : '';
    var si = sonIslenen(s), geriUyari = go && si && si.sonraki && konuSira(go) <= konuSira(si.o) && daYetki(P, 'sinif_yonet')
      ? '<p class="mf-uyari" style="margin:8px 0 0">Oturum ' + si.o.no + ' ' + trTarih(si.y.tarih) + ' tarihinde işlendi, ama şu anki konu hâlâ Oturum ' + go.no +
        '. Bu yüzden panel şubeyi plana göre geride gösteriyor. <button class="btn primary" type="button" data-a="konu-sec" data-id="' + si.sonraki.id + '">Oturum ' + si.sonraki.no + '’e geç</button></p>'
      : '';
    var tkTemiz = (s.tinkercad_sinif_kodu || '').replace(/[^A-Za-z0-9]/g, '');
    var kodKutu = s.sinif_kodu
      ? '<div class="ad-duzen" style="margin-top:10px;padding-top:10px;border-top:1px solid #d5e3f3">' +
        '<b>Öğrenci Sınıf Kodu:</b> <span class="kod-kutu">' + hx(s.sinif_kodu) + '</span>' +
        '<button class="btn" type="button" data-kopya="' + hx(s.sinif_kodu) + '">Kodu Kopyala</button>' +
        (daYetki(P, 'sinif_yonet') ? '<button class="btn" type="button" data-a="kod-yenile">Kodu Değiştir</button>' : '') +
        '<a class="btn" href="portfolyo.html" target="_blank" rel="noopener">Öğrenci Girişi ↗</a></div>'
      : '';
    kodKutu += (V.tkSubeVar && daYetki(P, 'sinif_yonet')
          ? '<div class="ad-duzen" style="margin-top:8px">' +
            '<label style="display:inline-flex;align-items:center;gap:6px"><b>' + daSg('kup') + 'Tinkercad Sınıf Kodu:</b> ' +
            '<input type="text" id="ilr-tk-kod" maxlength="32" style="width:170px;text-transform:uppercase;font-weight:700;letter-spacing:.06em" placeholder="Örn. ABCD-1234-EFGH" value="' + hx(s.tinkercad_sinif_kodu || '') + '"></label>' +
            '<button class="btn" type="button" data-a="tk-kod-kaydet">Tinkercad Kodunu Kaydet</button>' +
            (tkTemiz ? '<a class="btn" href="https://www.tinkercad.com/joinclass/' + encodeURIComponent(tkTemiz) + '" target="_blank" rel="noopener">Tinkercad Sınıfı ↗</a>' : '') +
            '<small class="pbos">Buraya yazdığın kod bu şubedeki tüm öğrencilerin paneline otomatik yansır. Öğrencilerin kullanıcı adları için: Sınıflarım › Tinkercad bilgileri.</small></div>'
          : '');
    return '<div class="ilerleme"><div class="ad-duzen"><b>Şu anki konu:</b> ' +
      '<button class="btn" type="button" data-a="ilerle" data-y="-1" title="Bir oturum geri"' + (!go || konuSira(go) <= konuSira(k[0]) ? ' disabled' : '') + '>◀ Geri</button>' +
      '<select id="ilr-oturum" aria-label="Şu anki oturum" data-ilk="' + hx(s.guncel_oturum_id || '') + '"><option value="">Oturum seç</option>' + k.map(function (o) {
        return '<option value="' + o.id + '"' + (o.id === s.guncel_oturum_id ? ' selected' : '') + '>' + konuEtiket(o) + '</option>';
      }).join('') + (go && !k.some(function (o) { return o.id === go.id; }) ? '<option value="' + go.id + '" selected>Oturum ' + go.no + ': ' + hx(go.baslik) + ' (müfredatta kapalı)</option>' : '') + '</select>' +
      '<button class="btn" type="button" data-a="ilerle" data-y="1" title="Bir oturum ileri">İleri ▶</button>' +
      (go && daMateryalVar(go.kod) ? '<a class="btn primary" href="' + daTahta(go.kod, s.id) + '">Tahta sunumu</a>' : '') +
      (go ? oturumSunumlari(go.id).slice(0, 3).map(function (x) {
        return '<a class="btn primary" href="sunum.html?id=' + x.id + '" title="' + hx(x.baslik) + '">' + (x.ogretmen_id === P.id ? 'Sunumum' : 'Paylaşılan sunum') +
          (oturumSunumlari(go.id).length > 1 ? ': ' + hx(x.baslik.slice(0, 24)) : '') + '</a>';
      }).join('') : '') + '</div>' + geriUyari +
      '<div class="ad-duzen" style="margin-top:8px"><label>Derse başlama tarihi <input type="date" id="ilr-bas" value="' + hx(s.baslangic || '') + '"></label>' + gunSec +
      '<button class="btn" type="button" data-a="ilerleme-kaydet">Kaydet</button></div><p class="note" style="margin:8px 0 0">' + bilgi +
      ' Konu işlenince şube sonraki oturuma geçer; panelde ve ana sayfada bu hafta işlediğin konu pazar gününe kadar görünür.</p>' + kodKutu + '</div>';
  }

  /* ---------- Takvim planı: hangi hafta hangi oturum, tatil / yağış haftaları (takvim_durumu) */
  function bolumTakvim() {
    var s = sube(), t = (V.takvim || {})[s.id];
    if (!t) return '<p class="pbos">Akademik takvim bu şube için hesaplanamadı.</p>';
    if (t.baslangic_yok) return '<p class="note">Önce derse başlama tarihini gir; takvim planı ondan sonra çıkar.</p><button class="btn primary" type="button" data-a="sekme" data-s="ayar">Şube ayarları</button>';
    var ad = {}; konular().forEach(function (o) { ad[o.no] = o.baslik; });
    var DUR = { islendi: '<span class="rozet">Yapıldı</span>', kayitsiz: '<span class="rozet bek">Yoklama yok</span>', bu_hafta: '<b>Bu hafta</b>', planli: '<span class="pbos">Planlı</span>', tatil: '' };
    var satir = (t.haftalar || []).map(function (h) {
      return '<tr' + (t.bu_hafta && t.bu_hafta.tarih === h.tarih ? ' class="on"' : '') + '><td>' + daTarihKisa(h.tarih) + '</td><td>' +
        (h.durum === 'tatil' ? '<span class="rozet bek">Ders yok</span> ' + hx(h.neden)
          : (h.telafi ? '<span class="rozet">Telafi</span> ' : '') +
            (h.no ? 'Oturum ' + h.no + ' <small>' + hx(h.baslik || ad[h.no] || '') + '</small>'
              : h.ozel ? '<span class="rozet">Ek hafta</span> <small>' + hx(h.baslik || '') + '</small>' : '<span class="pbos">Müfredat bitti, boş hafta</span>') +
            (h.telafi && h.neden ? ' <small>' + hx(h.neden) + '</small>' : '')) +
        '</td><td>' + (DUR[h.durum] || '') + '</td></tr>';
    }).join('');
    var benim = (V.olaylar || []).filter(function (o) { return o.sube_id === s.id; });
    var yaz = daYetki(P, 'sinif_yonet') && s.ogretmen_id === P.id;
    return '<p class="note">' + daTakvimMetin(t, (konular().find(function (o) { return o.id === s.guncel_oturum_id; }) || {}).no) + '</p>' +
      (yaz ? '<div class="ekle-kutu"><b>Bu şubede ders yapılamayan gün ekle</b> <small class="pbos">(yağış, elektrik kesintisi, salon kapalı...)</small>' +
        '<div class="ad-duzen"><label>Başlangıç <input type="date" id="ol-bas" value="' + bugun() + '"></label>' +
        '<label>Bitiş <input type="date" id="ol-bit"></label>' +
        '<select id="ol-tur" aria-label="Tür"><option value="hava">Yağış / hava</option><option value="zorunlu">Zorunlu hal</option><option value="etkinlik">Etkinlik</option><option value="diger">Diğer</option></select>' +
        '<input type="text" id="ol-ad" maxlength="80" placeholder="Neden, örnek: Yoğun kar yağışı">' +
        '<button class="btn primary" type="button" data-a="olay-ekle">Ekle</button></div>' +
        (benim.length ? '<table class="ptab">' + benim.map(function (o) {
          return '<tr><td>' + daTarihKisa(o.baslangic) + (o.bitis !== o.baslangic ? ' – ' + daTarihKisa(o.bitis) : '') + '</td><td>' + hx(o.ad) +
            '</td><td class="act"><button class="btn" type="button" data-a="olay-sil" data-id="' + o.id + '">Sil</button></td></tr>';
        }).join('') + '</table>' : '') +
        '<p class="note">Bütün kurumların tatilleri panelde, Akademik takvim bölümünden yönetilir.</p></div>' : '') +
      '<table class="ptab"><tr><th>Ders günü</th><th>Plana göre</th><th>Durum</th></tr>' + satir + '</table>';
  }

  /* ---------- Sunumlar (öğretmenin kendi PDF'i, tahtada açılır) */
  function oturumSunumlari(oid) {
    return (V.sunumlar || []).filter(function (x) { return x.oturum_id === oid; })
      .sort(function (a, b) { return (b.ogretmen_id === P.id) - (a.ogretmen_id === P.id); });
  }
  /* ---------- Mesajlar: öğrenci ↔ şubenin öğretmeni (yalnız kendi şubeleri) */
  function mesajOzetGetir() {
    return sb.rpc('ogt_mesaj_ozet').then(function (r) {
      V.msjOzet = r.error ? null : (r.data || []);
    }, function () { V.msjOzet = null; });
  }
  function msjOkunmamis(subeId) {
    return (V.msjOzet || []).filter(function (x) { return !subeId || x.sube_id === subeId; })
      .reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0);
  }
  function mesajGetir() {
    return sb.rpc('ogt_mesajlar', { p_ogrenci_id: S.msjOgr }).then(function (r) {
      if (r.error) throw r.error;
      S.msjListe = r.data || [];
      (V.msjOzet || []).forEach(function (x) { if (x.ogrenci_id === S.msjOgr) x.okunmamis = 0; });
    });
  }
  function msjZaman(z) {
    try { return new Date(z).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function msjListeHtml() {
    if (!S.msjListe.length) return '<p class="pbos" style="text-align:center;margin:30px 0">Bu öğrenciyle henüz mesaj yok.</p>';
    return S.msjListe.map(function (m) {
      var ben = m.yon === 'ogt';
      return '<div class="msj-b ' + (ben ? 'ben' : 'o') + '">' +
        (m.metin ? '<div class="msj-t">' + hx(m.metin).replace(/\n/g, '<br>') + '</div>' : '') +
        (m.dosya_ad ? '<button type="button" class="msj-dosya" data-a="msj-indir" data-id="' + m.id + '">' + daSg('atac') + hx(m.dosya_ad) + '</button>' : '') +
        '<small class="msj-z">' + msjZaman(m.zaman) + (ben && m.okundu ? ' · görüldü ✓' : '') + '</small></div>';
    }).join('');
  }
  function bolumMesaj() {
    var liste = (V.msjOzet || []).filter(function (x) { return x.sube_id === S.sube; });
    var sol = liste.length ? liste.map(function (x) {
      return '<button type="button" class="msj-kisi' + (x.ogrenci_id === S.msjOgr ? ' on' : '') + '" data-a="msj-ac" data-id="' + x.ogrenci_id + '">' +
        '<b>' + hx(x.ad) + '</b>' + (x.okunmamis ? ' <span class="msj-say">' + x.okunmamis + '</span>' : '') +
        '<small>' + (x.son_metin ? (x.son_yon === 'ogt' ? 'Sen: ' : '') + hx(String(x.son_metin).slice(0, 60)) : 'Mesaj yok') + '</small></button>';
    }).join('') : '<p class="pbos">Bu şubede öğrenci yok.</p>';
    var o = liste.find(function (x) { return x.ogrenci_id === S.msjOgr; });
    var sag = !o ? '<p class="pbos" style="margin:30px 10px;text-align:center">Soldan bir öğrenci seç.</p>' :
      '<div class="pbas"><b>' + hx(o.ad) + '</b> <small class="pbos">' + hx(o.etiket) + '</small><span style="flex:1"></span>' +
        '<button class="btn" type="button" data-a="msj-yenile">↻</button>' +
        '<button class="btn msj-geri" type="button" data-a="msj-kapat">← Liste</button></div>' +
      (S.msjHata ? '<p class="hmsg hata">' + hx(S.msjHata) + '</p>' : '') +
      '<div class="msj-liste" id="msj-liste">' + msjListeHtml() + '</div>' +
      '<form id="msj-form" class="msj-form">' +
        '<textarea id="msj-metin" maxlength="2000" rows="2" placeholder="Yanıtını yaz…">' + hx(S.msjTaslak) + '</textarea>' +
        '<div class="msj-alt"><label class="btn msj-ekle">' + daSg('atac') + 'Dosya<input id="msj-dosya" type="file" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.sb3,.sb2,.stl,.txt,.docx,.pptx,.xlsx" hidden></label>' +
        (S.msjDosya ? '<span class="msj-ek">' + daSg('atac') + hx(S.msjDosya.name) + ' <button type="button" class="btn" data-a="msj-dosya-kaldir">✕</button></span>' : '') +
        '<span style="flex:1"></span><button class="btn primary" type="submit"' + (S.msjGonder ? ' disabled' : '') + '>' + (S.msjGonder ? 'Gönderiliyor…' : 'Gönder ➤') + '</button></div>' +
      '</form>';
    return '<p class="note">Öğrenciler portfolyo sayfasındaki <b>' + daSg('mesaj') + 'Öğretmenime Yaz</b> sekmesinden yalnızca sana yazar. Dosyalar en çok 3 MB; sayfa açıkken mesajlar 20 saniyede bir yenilenir.</p>' +
      '<div class="msj-ogt' + (o ? ' sohbet-acik' : '') + '"><div class="msj-sol">' + sol + '</div><div class="msj-sag">' + sag + '</div></div>';
  }
  /* Sayfanın üstündeki kutu: tüm şubelerdeki yazışmalar, şube açmadan */
  function bolumMesajKutusu() {
    if (V.msjOzet == null || !daModulAcik(V.moduller, 'mesaj') || !V.subeler.length) return '';
    var yazan = V.msjOzet.filter(function (x) { return x.son_zaman; });
    var top = msjOkunmamis();
    var satir = yazan.slice(0, 8).map(function (x) {
      return '<tr><td><b>' + hx(x.ad) + '</b>' + (x.okunmamis ? ' <span class="msj-say">' + x.okunmamis + ' yeni</span>' : '') +
        '<br><small>' + hx(x.sube_ad || '') + '</small></td><td><small>' + (x.son_yon === 'ogt' ? 'Sen: ' : '') + hx(String(x.son_metin || '').slice(0, 70)) +
        '</small></td><td class="act"><button class="btn' + (x.okunmamis ? ' primary' : '') + '" type="button" data-a="msj-git" data-sube="' + x.sube_id + '" data-id="' + x.ogrenci_id + '">Aç</button></td></tr>';
    }).join('');
    return '<section class="pkart" id="msj-kutu"><h2>Öğrenci mesajları' + (top ? ' <span class="msj-say">' + top + ' yeni</span>' : '') + '</h2>' +
      (satir ? '<table class="ptab">' + satir + '</table>' + (yazan.length > 8 ? '<p class="note">Diğer yazışmalar şubenin Mesajlar sekmesinde.</p>' : '')
        : '<p class="pbos">Henüz mesaj yok. Öğrenciler portfolyo sayfasında <b>' + daSg('mesaj') + 'Öğretmenime Yaz</b> düğmesiyle sana yazar. Sen de bir şubeyi açıp <b>Mesajlar</b> sekmesinden öğrencine ilk mesajı yazabilirsin.</p>') +
      '</section>';
  }
  function msjAltaKaydir() { var el = document.getElementById('msj-liste'); if (el) el.scrollTop = el.scrollHeight; }
  setInterval(function () {
    if (document.hidden || S.sekme !== 'mesaj' || !sb) return;
    var once = msjOkunmamis();
    mesajOzetGetir().then(function () { return S.msjOgr ? mesajGetir() : null; }).then(function () {
      var el = document.getElementById('msj-liste');
      if (el) { var altta = el.scrollHeight - el.scrollTop - el.clientHeight < 60; el.innerHTML = msjListeHtml(); if (altta) el.scrollTop = el.scrollHeight; }
      if (msjOkunmamis() !== once) { var ta = document.getElementById('msj-metin'); if (ta) S.msjTaslak = ta.value; ciz(); msjAltaKaydir(); }
    }).catch(function () {});
  }, 20000);

  function bolumSunum() {
    var s = sube(), k = konular();
    var no = {}; k.forEach(function (o) { no[o.id] = o.no; });
    var liste = (V.sunumlar || []).filter(function (x) { return x.ders_id === s.ders_id; }).sort(function (a, b) {
      return (no[a.oturum_id] || 999) - (no[b.oturum_id] || 999) || (b.olusturma > a.olusturma ? 1 : -1);
    });
    var satir = liste.map(function (x) {
      var ben = x.ogretmen_id === P.id, ot = k.find(function (o) { return o.id === x.oturum_id; });
      return '<tr' + (x.oturum_id && x.oturum_id === s.guncel_oturum_id ? ' class="on"' : '') + '><td><b>' + hx(x.baslik) + '</b><br><small>' +
        (x.sayfa ? x.sayfa + ' sayfa · ' : '') + sunumBoyut(x.boyut) + '</small></td><td>' + (ot ? 'Oturum ' + ot.no : '<span class="pbos">genel</span>') +
        '</td><td>' + (ben ? (x.paylas ? '<span class="rozet">Paylaşıyorsun</span>' : '<span class="pbos">Yalnız sen</span>') : '<span class="rozet">Paylaşılan</span>') +
        '</td><td class="act"><a class="btn primary" href="sunum.html?id=' + x.id + '">Tahtada aç</a> ' +
        (ben ? '<button class="btn" type="button" data-a="sunum-paylas" data-id="' + x.id + '">' + (x.paylas ? 'Paylaşmayı kapat' : 'Paylaş') + '</button> ' +
          '<button class="btn" type="button" data-a="sunum-sil" data-id="' + x.id + '">Sil</button>' : '') + '</td></tr>';
    }).join('');
    return '<div class="ekle-kutu"><b>Sunum yükle</b>' +
      '<input type="text" id="sn-baslik" maxlength="120" placeholder="Başlık, örnek: Oturum 3 · Algoritmalar">' +
      '<select id="sn-oturum" aria-label="Oturum"><option value="">Belirli bir oturum değil</option>' + k.map(function (o) {
        return '<option value="' + o.id + '"' + (o.id === s.guncel_oturum_id ? ' selected' : '') + '>Oturum ' + o.no + ': ' + hx(o.baslik) + '</option>';
      }).join('') + '</select>' +
      '<input type="file" id="sn-dosya" accept="application/pdf,.pdf,.ppt,.pptx">' +
      '<label><input type="checkbox" id="sn-paylas"> Bu dersi veren diğer öğretmenler de kullanabilsin</label>' +
      '<button class="btn primary" data-a="sunum-yukle" type="button">Yükle</button>' +
      '<p class="note" id="sn-durum" style="margin:0">PDF yükle, en çok ' + daDosyaMB('sunumlar') + ' MB. PowerPoint sunumunu önce Dosya &gt; Farklı Kaydet &gt; PDF ile kaydet. ' +
      'Yüklediğin sunum tahtada tam ekran açılır; sayfalar ok tuşlarıyla ya da tahtaya dokunarak geçer, kalem ve süre sayacı da vardır.</p></div>' +
      (satir ? '<table class="ptab"><tr><th>Sunum</th><th>Oturum</th><th>Kim görür</th><th></th></tr>' + satir + '</table>'
        : '<p class="pbos">Bu ders için henüz sunum yok.</p>') +
      '<p class="note">Zümre başkanı ve koordinatör de bu dersin sunumlarını görebilir. Paylaştığın sunumu yalnızca bu dersi veren öğretmenler açar, değiştiremez.</p>';
  }

  /* ---------- Öğrenciler */
  function sonrakiKodlar(n) {
    var var_ = {}, out = [], i = 1;
    subeOgr().forEach(function (o) { var_[o.etiket] = 1; });
    while (out.length < n && i < 1000) {
      var k = 'Ö' + (i < 10 ? '0' + i : i);
      if (!var_[k]) out.push(k);
      i++;
    }
    return out;
  }
  /* ---------- Tinkercad bilgileri: şubenin sınıf kodu + her öğrencinin Tinkercad kullanıcı adı (takma ad) tek tabloda */
  /* ---------- Konu kontrolü (SQL 25): öğrencilerin "anladım / anlamadım" geri bildirimi, salt okunur */
  function bolumAnlama(s) {
    setTimeout(function () { anlamaYukle(s.id); }, 0);
    return '<div id="anl-sube" data-sube="' + hx(s.id) + '"><p class="pbos">Yükleniyor…</p></div>';
  }
  function anlamaYukle(subeId) {
    Promise.all([daAnlamaIcerik().catch(function () { return {}; }), sb.rpc('ogt_anlama_sube', { p_sube: subeId })]).then(function (a) {
      var el = document.getElementById('anl-sube'), r = a[1];
      if (!el || el.getAttribute('data-sube') !== subeId) return;
      if (r.error) {
        el.innerHTML = (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || ''))
          ? '<p class="note">Konu kontrolü veritabanı güncellemesinden (SQL 25) sonra açılır.</p>'
          : '<p class="hmsg hata">' + hx(hataMetni(r.error)) + '</p>';
        return;
      }
      el.innerHTML = daAnlamaRapor(r.data, a[0]);
    }).catch(function (e) { var el = document.getElementById('anl-sube'); if (el) el.innerHTML = '<p class="hmsg hata">' + hx(hataMetni(e)) + '</p>'; });
  }
  /* ---------- Konu sınavı (SQL 28): Kahoot gibi sınavın ilk deneme yüzdesi, en çok yanlış yapılan sorular (js/sinav.js) */
  function bolumSinav(s) {
    setTimeout(function () { sinavYukle(s.id); }, 0);
    return '<div id="ks-sube" data-sube="' + hx(s.id) + '"><p class="pbos">Yükleniyor…</p></div>';
  }
  function sinavYukle(subeId) {
    Promise.all([daSinavIcerik(), sb.rpc('ogt_sinav_sube', { p_sube: subeId }), sb.rpc('ogt_sinav_var')]).then(function (a) {
      var el = document.getElementById('ks-sube'), r = a[1];
      if (!el || el.getAttribute('data-sube') !== subeId) return;
      if (r.error) {
        el.innerHTML = (r.error.code === 'PGRST202' || /Could not find the function/i.test(r.error.message || ''))
          ? '<p class="note">Konu sınavı veritabanı güncellemesinden (SQL 28) sonra açılır.</p>'
          : '<p class="hmsg hata">' + hx(hataMetni(r.error)) + '</p>';
        return;
      }
      el.innerHTML = daSinavRapor(r.data, a[0], { hazir: a[2].error ? null : a[2].data, onizle: true });
    }).catch(function (e) { var el = document.getElementById('ks-sube'); if (el) el.innerHTML = '<p class="hmsg hata">' + hx(hataMetni(e)) + '</p>'; });
  }
  function bolumTinkercad(s) {
    var liste = subeOgr(true), tkTemiz = (s.tinkercad_sinif_kodu || '').replace(/[^A-Za-z0-9]/g, '');
    var dolu = liste.filter(function (o) { return ((V.hesaplar || {})[o.id] || {}).tinkercad_takma_ad; }).length;
    var kodBol = '<div class="ekle-kutu" style="display:block">' +
      '<div class="ad-duzen"><label style="display:inline-flex;align-items:center;gap:6px"><b>Tinkercad sınıf kodu</b> ' +
        '<input type="text" id="ilr-tk-kod" maxlength="32" style="width:190px;text-transform:uppercase;font-weight:700;letter-spacing:.06em" placeholder="Örn. ABCD1234EFGH" value="' + hx(s.tinkercad_sinif_kodu || '') + '"></label>' +
        '<button class="btn primary" type="button" data-a="tk-kod-kaydet">Kodu kaydet</button>' +
        (tkTemiz ? '<button class="btn" type="button" data-kopya="' + hx(s.tinkercad_sinif_kodu) + '">Kopyala</button>' +
          '<a class="btn" href="https://www.tinkercad.com/joinclass/' + encodeURIComponent(tkTemiz) + '" target="_blank" rel="noopener">Tinkercad sınıfı ↗</a>' : '') +
      '</div><small class="pbos">Kodu Tinkercad\'de sınıfının sayfasından alırsın. Kaydedince bu şubedeki her öğrenci kendi panelinde görür.</small></div>';
    if (!liste.length) return kodBol + '<p class="note">Bu şubede henüz öğrenci yok. Öğrenciler sekmesinden ekleyebilirsin.</p>';
    var satir = liste.map(function (o) {
      var hs = (V.hesaplar || {})[o.id] || {};
      return '<tr><td><b>' + hx(ogrTamAd(o)) + '</b> <small style="color:var(--mut,#667)">(' + hx(o.etiket) + ')</small></td>' +
        '<td><input type="text" data-tk-ad="' + o.id + '" data-eski="' + hx(hs.tinkercad_takma_ad || '') + '" maxlength="80" value="' + hx(hs.tinkercad_takma_ad || '') + '" placeholder="Tinkercad kullanıcı adı" style="width:100%;max-width:260px"></td>' +
        '<td>' + (hs.tinkercad_takma_ad ? '<span class="rozet ok">Kayıtlı</span>' : '<span class="pbos">Boş</span>') + '</td></tr>';
    }).join('');
    return kodBol +
      '<div class="ad-duzen" style="margin:14px 0 8px"><b>Öğrencilerin Tinkercad kullanıcı adları</b> <span class="rozet">' + dolu + ' / ' + liste.length + ' kayıtlı</span>' +
        '<span style="flex:1"></span>' +
        '<button class="btn" type="button" data-a="tk-liste-kopya">Listeyi kopyala</button>' +
        '<button class="btn primary" type="button" data-a="tk-adlar-kaydet">Tümünü kaydet</button></div>' +
      '<p class="note" style="margin-top:0">Tinkercad\'de sınıfına eklediğin öğrencinin takma adını (nickname) buraya yaz. Öğrenci kendi panelinde sınıf kodunu ve bu adı görür, tek tıkla sınıfa girer.</p>' +
      '<div style="overflow-x:auto"><table class="ptab"><tr><th>Öğrenci</th><th>Tinkercad kullanıcı adı</th><th>Durum</th></tr>' + satir + '</table></div>';
  }

  function bolumOgr() {
    var s = sube(), liste = subeOgr();
    var pinVar = liste.some(function (o) { return 'pin' in o; }) || (s && 'sinif_kodu' in s);
    var detayVar = V.ogrDetayVar !== false;

    if (!daYetki(P, 'sinif_yonet')) return liste.length
      ? '<p class="note">' + liste.filter(function (o) { return o.aktif; }).map(function (o) { return hx(ogrAd(o)); }).join(', ') + '</p>'
      : '<p class="pbos">Bu şubede öğrenci yok.</p>';

    var cipHtml = ONCEKI_SECENEK.map(function (c) {
      return '<button type="button" class="chip-btn" data-chip="' + hx(c) + '" data-hedef="ogr-onceki">+ ' + hx(c) + '</button>';
    }).join('');

    var excelOnizHtml = '';
    if (S.excelHata) {
      excelOnizHtml = '<p class="hmsg hata" style="margin-top:10px">' + hx(S.excelHata) + '</p>';
    } else if (S.excelOniz && S.excelOniz.length) {
      var secSay = S.excelOniz.filter(function (x) { return x.secili; }).length;
      excelOnizHtml = '<div class="excel-oniz" style="margin-top:12px">' +
        '<div class="pbas"><b>Excel Önizleme (' + S.excelOniz.length + ' satır · ' + secSay + ' seçili)</b><span style="flex:1"></span>' +
        '<button class="btn primary" data-a="excel-aktar" type="button"' + (secSay ? '' : ' disabled') + '>✓ Seçili ' + secSay + ' Öğrenciyi Şubeye Aktar</button> ' +
        '<button class="btn" data-a="excel-iptal" type="button">İptal</button></div>' +
        '<div style="overflow-x:auto"><table class="ptab" style="margin-top:8px"><tr><th></th><th>Ad Soyad</th><th>Doğum Tarihi / Yaş</th><th>Veli Telefon</th><th>Ön Bilgi &amp; Yarışmalar</th><th>Durum</th></tr>' +
        S.excelOniz.map(function (r, idx) {
          var ys = yasHesapla(r.dogum_tarihi);
          var ek = [];
          if (r.onceki_bilgiler) ek.push('Ön bilgi: ' + hx(r.onceki_bilgiler));
          if (r.yarismalar) ek.push(daSg('kupa') + hx(r.yarismalar));
          var dur = r.uyarilar.length
            ? '<span class="rozet ' + (r.zatenVar ? 'bek' : 'red') + '">' + hx(r.uyarilar.join(' · ')) + '</span>'
            : '<span class="rozet ok">Hazır ✓</span>';
          return '<tr' + (r.secili ? '' : ' class="pasif"') + '><td><input type="checkbox" data-ex-sec="' + idx + '"' + (r.secili ? ' checked' : '') + '></td>' +
            '<td><b>' + hx(r.ad_soyad) + '</b></td>' +
            '<td>' + (r.dogum_tarihi ? trTarih(r.dogum_tarihi) + (ys !== null ? ' <small>(' + ys + ' yaş)</small>' : '') : '—') + '</td>' +
            '<td>' + (r.veli_telefon ? hx(r.veli_telefon) : '—') + '</td>' +
            '<td>' + (ek.length ? '<small>' + ek.join('<br>') + '</small>' : '—') + '</td>' +
            '<td>' + dur + '</td></tr>';
        }).join('') + '</table></div></div>';
    }

    var excelKutu = '<div class="excel-kutu">' +
      '<div class="pbas"><div><b>' + daSg('rapor') + 'Excel ile Toplu Öğrenci Aktarımı</b>' +
      '<p class="note" style="margin:2px 0 0">Şablonu indirip Excel’de doldurun, ardından buraya yükleyin — ad-soyad, doğum tarihi/yaş, veli telefonu, ön bilgi ve yarışmalar tek tıkla eklenir (4 haneli PIN ve Ö01.. kodları otomatik üretilir).</p></div></div>' +
      '<div class="ad-duzen" style="margin-top:10px">' +
        '<button class="btn" data-a="excel-sablon" type="button">' + daSg('indir') + 'Excel Şablonu İndir (.xlsx)</button>' +
        '<label class="btn primary" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + daSg('yukle') + 'Excel / CSV Yükle' +
          '<input type="file" id="ogr-excel-dosya" accept=".xlsx,.csv,.tsv,.txt" style="display:none"></label>' +
        (liste.length ? '<button class="btn" data-a="excel-disa" type="button">' + daSg('indir') + 'Mevcut Listeyi Excel İndir (.xlsx)</button>' : '') +
      '</div>' + excelOnizHtml + '</div>';

    var ekleForm = excelKutu + (detayVar
      ? '<div class="ogr-form-kutu">' +
        '<div class="pbas" style="margin-bottom:10px"><b>Tek Öğrenci Ekle</b><span style="flex:1"></span>' +
        (liste.length && kartVar() ? '<button class="btn" data-a="sekme" data-s="kart" type="button">Giriş kartları</button>' : '') + '</div>' +
        '<div class="ogr-grid">' +
          '<label>Ad Soyad *<input type="text" id="ogr-adsoyad" maxlength="80" placeholder="Örn. Ahmet Yılmaz"></label>' +
          '<label>Tam Doğum Tarihi <span id="ogr-yas-oniz" class="rozet" style="margin-left:6px;display:none"></span>' +
            '<input type="date" id="ogr-dogum" max="' + bugun() + '"></label>' +
          '<label>Veli Telefon Numarası<input type="tel" id="ogr-tel" maxlength="25" placeholder="Örn. 0532 123 45 67"></label>' +
          (V.epostaVar ? '<label>Veli E-posta Adresi<input type="email" id="ogr-eposta" maxlength="120" placeholder="Örn. veli@eposta.com"></label>' : '') +
        '</div>' +
        '<div class="ogr-grid2">' +
          '<label>Daha Önce Neler Öğrenmiş?<input type="text" id="ogr-onceki" maxlength="500" placeholder="Örn. Scratch başlangıç, Code.org, Tinkercad">' +
            '<span class="chip-row">' + cipHtml + '</span></label>' +
          '<label>Katıldığı Yarışmalar<input type="text" id="ogr-yarisma" maxlength="500" placeholder="Örn. Bilge Kunduz 2026, TEKNOFEST ön eleme"></label>' +
        '</div>' +
        '<div class="ad-duzen" style="margin-top:10px">' +
          '<button class="btn primary" data-a="ogr-ekle-tam" type="button">+ Öğrenciyi Kaydet</button>' +
          '<details style="display:inline-block"><summary style="cursor:pointer;font-size:13.5px;color:var(--marka-y);padding:6px 8px">Toplu hızlı kod ekle (Ö01, Ö02…)</summary>' +
            '<div class="ad-duzen" style="margin-top:6px"><input type="number" id="ogr-sayi" min="1" max="40" value="5" style="width:72px"> öğrenci ' +
            '<button class="btn" data-a="ogr-ekle-toplu" type="button">Kodları Oluştur</button></div>' +
          '</details>' +
        '</div></div>'
      : '<div class="ekle-kutu"><b>Öğrenci ekle</b>' +
        '<label><input type="radio" name="kip" value="kod" checked> Toplu kod: <input type="number" id="ogr-sayi" min="1" max="40" value="1" style="width:66px"> öğrenci</label>' +
        '<label><input type="radio" name="kip" value="bas"> Baş harfler: <input type="text" id="ogr-bas" maxlength="8" placeholder="A.Y." style="width:92px"></label>' +
        '<button class="btn primary" data-a="ogr-ekle" type="button">Ekle</button></div>');

    var satir = liste.map(function (o) {
      var yas = yasHesapla(o.dogum_tarihi);
      var telClean = (o.veli_telefon || '').replace(/[^0-9+]/g, '');
      var hs = (V.hesaplar || {})[o.id] || {};
      var acik = S.duzenOgr === o.id;
      var duzenSatir = '';
      if (acik) {
        var dcip = ONCEKI_SECENEK.map(function (c) {
          return '<button type="button" class="chip-btn" data-chip="' + hx(c) + '" data-hedef="d-onceki-' + o.id + '">+ ' + hx(c) + '</button>';
        }).join('');
        var hesapDuzen = V.hesapVar
          ? '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #cbd5e1">' +
            '<b style="font-size:13.5px;color:var(--ink)">' + daSg('anahtar') + 'Öğrenci Scratch &amp; Tinkercad Giriş Bilgileri</b>' +
            '<div class="ogr-grid" style="margin-top:8px">' +
              '<label>Scratch Kullanıcı Adı<input type="text" data-sc-k="' + o.id + '" maxlength="80" value="' + hx(hs.scratch_kullanici || '') + '" placeholder="Örn. ahmet_kodcu"></label>' +
              '<label>Scratch Şifresi<input type="text" data-sc-s="' + o.id + '" maxlength="120" value="' + hx(hs.scratch_sifre || '') + '" placeholder="Unuttuğunda bakması için"></label>' +
              '<label>Tinkercad Takma Adı (Nickname)<input type="text" data-tk-t="' + o.id + '" maxlength="80" value="' + hx(hs.tinkercad_takma_ad || '') + '" placeholder="Örn. ahmet4b"></label>' +
              '<label>Tinkercad E-posta (varsa)<input type="text" data-tk-e="' + o.id + '" maxlength="120" value="' + hx(hs.tinkercad_eposta || '') + '" placeholder="İsteğe bağlı"></label>' +
              '<label>Tinkercad Şifre (varsa)<input type="text" data-tk-s="' + o.id + '" maxlength="120" value="' + hx(hs.tinkercad_sifre || '') + '" placeholder="İsteğe bağlı"></label>' +
            '</div></div>'
          : '';
        duzenSatir = '<tr class="duzen-satir"><td colspan="6"><div class="ogr-form-kutu" style="margin:4px 0">' +
          '<div class="ogr-grid">' +
            '<label>Ad Soyad<input type="text" data-adsoyad="' + o.id + '" maxlength="80" value="' + hx(o.ad_soyad || o.gorunen_ad || '') + '" placeholder="Ad Soyad"></label>' +
            '<label>Kod<input type="text" data-etiket="' + o.id + '" maxlength="8" value="' + hx(o.etiket) + '"></label>' +
            (pinVar ? '<label>4 Haneli PIN<input type="text" data-pin="' + o.id + '" maxlength="4" pattern="[0-9]{4}" value="' + hx(o.pin || '') + '"></label>' : '') +
            '<label>Tam Doğum Tarihi' + (yas !== null ? ' <small>(' + yas + ' yaş)</small>' : '') +
              '<input type="date" data-dogum="' + o.id + '" max="' + bugun() + '" value="' + hx(o.dogum_tarihi || '') + '"></label>' +
            '<label>Veli Telefon Numarası<input type="tel" data-tel="' + o.id + '" maxlength="25" value="' + hx(o.veli_telefon || '') + '" placeholder="05XX XXX XX XX"></label>' +
            (V.epostaVar ? '<label>Veli E-posta Adresi<input type="email" data-eposta="' + o.id + '" maxlength="120" value="' + hx(o.veli_eposta || '') + '" placeholder="ornek@eposta.com"></label>' : '') +
          '</div>' +
          '<div class="ogr-grid2">' +
            '<label>Daha Önce Neler Öğrenmiş?<input type="text" id="d-onceki-' + o.id + '" data-onceki="' + o.id + '" maxlength="500" value="' + hx(o.onceki_bilgiler || '') + '">' +
              '<span class="chip-row">' + dcip + '</span></label>' +
            '<label>Katıldığı Yarışmalar<input type="text" data-yarisma="' + o.id + '" maxlength="500" value="' + hx(o.yarismalar || '') + '"></label>' +
          '</div>' +
          hesapDuzen +
          '<div class="ad-duzen" style="margin-top:10px">' +
            '<button class="btn primary" data-a="ogr-kaydet" data-id="' + o.id + '" type="button">Bilgileri Kaydet</button>' +
            '<button class="btn" data-a="ogr-duzen-kapat" type="button">Vazgeç</button>' +
          '</div></div></td></tr>';
      }
      var bilgiHtml = '';
      if (o.onceki_bilgiler) bilgiHtml += '<div class="ogr-meta"><b>Ön bilgi:</b> ' + hx(o.onceki_bilgiler) + '</div>';
      if (o.yarismalar) bilgiHtml += '<div class="ogr-meta"><b>' + daSg('kupa') + 'Yarışmalar:</b> ' + hx(o.yarismalar) + '</div>';
      var hesapRoz = [];
      if (hs.scratch_kullanici) hesapRoz.push('<span class="rozet" title="Scratch: ' + hx(hs.scratch_kullanici) + '">' + daSg('blok') + hx(hs.scratch_kullanici) + '</span>');
      if (hs.tinkercad_takma_ad || hs.tinkercad_eposta) hesapRoz.push('<span class="rozet ok" title="Tinkercad kayıtlı">' + daSg('kup') + hx(hs.tinkercad_takma_ad || hs.tinkercad_eposta) + '</span>');
      if (hesapRoz.length) bilgiHtml += '<div class="ogr-meta" style="margin-top:4px">' + hesapRoz.join(' ') + '</div>';
      return '<tr' + (o.aktif ? '' : ' class="pasif"') + '>' +
        '<td><b>' + hx(ogrTamAd(o)) + '</b> <small style="color:var(--mut,#667)">(' + hx(o.etiket) + ')</small>' +
          (o.aktif ? '' : ' <span class="rozet red">Çıktı</span>') + '</td>' +
        '<td>' + (o.dogum_tarihi ? trTarih(o.dogum_tarihi) + (yas !== null ? '<br><span class="rozet">' + yas + ' yaş</span>' : '') : '<span class="pbos">—</span>') + '</td>' +
        '<td>' + (o.veli_telefon ? '<a href="tel:' + hx(telClean) + '" style="white-space:nowrap;font-weight:600;text-decoration:none;color:var(--marka-y)">' + daSg('telefon') + hx(o.veli_telefon) + '</a>' : '<span class="pbos">—</span>') + '</td>' +
        '<td>' + (bilgiHtml || '<span class="pbos">—</span>') + '</td>' +
        (pinVar ? '<td><code style="font-size:15px;font-weight:800;letter-spacing:.12em">' + hx(o.pin || '—') + '</code></td>' : '<td>—</td>') +
        '<td class="act"><button class="btn' + (acik ? ' primary' : '') + '" data-a="ogr-duzen" data-id="' + o.id + '" type="button">' + (acik ? 'Kapat' : 'Düzenle') + '</button> ' +
        (o.aktif ? '<a class="btn" href="portfolyo.html?gorunum=' + encodeURIComponent(o.id) + '" target="_blank" rel="noopener" title="Öğrencinin gördüğü siteyi yeni sekmede, salt okunur aç">' + daSg('goz') + 'Profilini aç</a> ' : '') +
        (o.aktif
          ? '<button class="btn" data-a="ogr-cikar" data-id="' + o.id + '" type="button">Çıkar</button>'
          : '<button class="btn" data-a="ogr-geri" data-id="' + o.id + '" type="button">Geri al</button>') + '</td></tr>' + duzenSatir;
    }).join('');

    return ekleForm +
      (satir ? '<div style="overflow-x:auto"><table class="ptab"><tr><th>Öğrenci</th><th>Doğum Tarihi / Yaş</th><th>Veli Telefon</th><th>Ön Bilgi &amp; Yarışmalar</th><th>PIN</th><th></th></tr>' + satir + '</table></div>'
        : '<p class="pbos">Bu şubede henüz öğrenci yok. Yukarıdaki formdan ilk öğrenciyi ekleyebilirsin.</p>') +
      '<p class="note">Her öğrencinin 4 haneli giriş PIN’i otomatik üretilir; “Düzenle” düğmesiyle tüm bilgilerini ve PIN’ini istediğin zaman güncelleyebilirsin.</p>';
  }

  /* ---------- Yoklama */
  function yoklamaGetir() {
    return s24().then(function () {
    var gun = tarihKayitlari(S.tarih);
    var y = gun.find(function (x) { return (x.oturum_id || '') === (S.konu || ''); }) || (S.konu && V.s24 ? null : gun[0]) || null;
    S.yoklama = y || null; S.kayit = {};
    if (y) S.konu = y.oturum_id || '';
    else if (!S.konu && !S.konuBos) S.konu = (sube() || {}).guncel_oturum_id || ''; // şubenin şu anki konusu hazır gelir
    return Promise.all([
      y ? sec(sb.from('yoklama_kayit').select('ogrenci_id, durum, katilim').eq('yoklama_id', y.id)).then(function (r) {
        r.forEach(function (k) { S.kayit[k.ogrenci_id] = k; });
      }) : null,
      girisYoklamaGetir()
    ]);
    });
  }
  function girisRozet(oid) {
    var g = (S.giris || {})[oid];
    return g ? ' <span class="rozet ok" title="Öğrenci profilinden giriş yaptı">Girdi ✓ ' + saatYaz(g.giris_zamani) + '</span>' : '';
  }
  function bolumYok() {
    var ogr = subeOgr(true), girisSay = Object.keys(S.giris || {}).length;
    var satir = ogr.map(function (o) {
      var k = S.kayit[o.id] || { durum: S.yoklama ? '' : ((S.giris || {})[o.id] ? 'var' : 'var'), katilim: null };
      var rd = ['var', 'yok', 'gec', 'izinli'].map(function (d) {
        return '<label class="yr"><input type="radio" name="y-' + o.id + '" value="' + d + '"' + (k.durum === d ? ' checked' : '') + '> ' + YOK_AD[d] + '</label>';
      }).join('');
      var kt = '<select data-katilim="' + o.id + '" aria-label="Derse katılım"><option value="">Katılım: —</option>' + [1, 2, 3].map(function (n) {
        return '<option value="' + n + '"' + (k.katilim === n ? ' selected' : '') + '>Katılım: ' + KATILIM_AD[n] + '</option>';
      }).join('') + '</select>';
      return '<tr><td><b>' + hx(ogrAd(o)) + '</b>' + girisRozet(o.id) + '</td><td>' + rd + '</td><td>' + kt + '</td></tr>';
    }).join('');
    var gecmis = V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; }).slice(0, 12).map(function (y) {
      var o = V.oturumlar.find(function (x) { return x.id === y.oturum_id; });
      return '<button class="btn' + (y.tarih === S.tarih && (y.oturum_id || '') === (S.konu || '') ? ' primary' : '') + '" data-a="tarih" data-t="' + y.tarih + '" data-o="' + (y.oturum_id || '') + '" type="button">' + trTarih(y.tarih) + (o ? ' · O' + o.no : '') + '</button>';
    }).join(' ');
    return '<div class="ad-duzen"><label>Tarih <input type="date" id="y-tarih" value="' + S.tarih + '"></label> ' + konuSec(S.konu, 'Konu (isteğe bağlı)') + '</div>' +
      (girisSay ? '<p class="note" style="margin-top:8px"><span class="rozet ok">' + girisSay + ' öğrenci</span> bu tarihte profilinden giriş yaptı. Onaylamak için yoklamayı kaydet.</p>' : '') +
      (gecmis ? '<p class="note" style="margin-top:10px">Önceki yoklamalar: ' + gecmis + '</p>' : '') +
      (S.yoklama ? '<p class="note">Bu tarihin yoklaması kayıtlı. Değiştirip tekrar kaydedebilirsin.</p>' : '') +
      (satir ? '<table class="ptab"><tr><th>Öğrenci</th><th>Durum</th><th>Derse katılım</th></tr>' + satir + '</table>' +
        '<div class="ad-duzen" style="margin-top:12px">' +
        (girisSay ? '<button class="btn" data-a="giris-var" type="button">Giriş yapanları “Var”, diğerlerini “Yok” yap</button>' : '') +
        '<button class="btn" data-a="herkes-var" type="button">Herkesi “Var” yap</button>' +
        '<button class="btn primary" data-a="yok-kaydet" type="button">Yoklamayı kaydet</button></div>' + islendiKutu()
        : '<p class="pbos">Önce “Öğrenciler” sekmesinden öğrenci ekle.</p>');
  }

  /* ---------- Kazanım */
  // SQL 24 canlı mı? (kazanimlar.otomatik sütunu var mı) Bir kez sorulur.
  function s24() {
    if (!V.s24p) V.s24p = Promise.resolve(sb.from('kazanimlar').select('otomatik').limit(1)).then(function (r) { V.s24 = !!(r && !r.error); }, function () { V.s24 = false; });
    return V.s24p;
  }
  function kazanimGetir() {
    S.kaz = {}; S.kazOto = {};
    if (!S.konu) return Promise.resolve();
    var ids = subeOgr().map(function (o) { return o.id; });
    if (!ids.length) return Promise.resolve();
    return s24().then(function () {
      return sec(sb.from('kazanimlar').select(V.s24 ? 'ogrenci_id, seviye, otomatik' : 'ogrenci_id, seviye').eq('oturum_id', S.konu).in('ogrenci_id', ids));
    }).then(function (r) {
      r.forEach(function (k) { S.kaz[k.ogrenci_id] = k.seviye; if (k.otomatik) S.kazOto[k.ogrenci_id] = true; });
    });
  }
  function bolumKaz() {
    var ogr = subeOgr(true);
    var satir = S.konu ? ogr.map(function (o) {
      var sv = (S.kaz || {})[o.id];
      return '<tr><td><b>' + hx(ogrAd(o)) + '</b></td><td>' + [0, 1, 2, 3].map(function (n) {
        return '<label class="yr"><input type="radio" name="k-' + o.id + '" value="' + n + '"' + ((sv || 0) === n ? ' checked' : '') + '> ' +
          (n ? SEVIYE_AD[n] : 'Bakılmadı') + '</label>';
      }).join('') + '</td></tr>';
    }).join('') : '';
    return '<div class="ad-duzen">' + konuSec(S.konu, 'Konu seç') + '</div>' +
      (!S.konu ? '<p class="pbos" style="margin-top:10px">Hangi konuyu değerlendireceğini seç.</p>'
        : satir ? '<table class="ptab"><tr><th>Öğrenci</th><th>Bu konuyu biliyor mu?</th></tr>' + satir + '</table>' +
          '<div class="ad-duzen" style="margin-top:12px"><button class="btn primary" data-a="kaz-kaydet" type="button">Kazanımı kaydet</button></div>'
        : '<p class="pbos">Bu şubede öğrenci yok.</p>');
  }

  /* ---------- Portfolyolar (öğrenci projelerini incele, indir, rozet & kazanım ver) */
  function bolumPortfolyo() {
    var ogr = subeOgr(), k = konular(), kzYetki = daYetki(P, 'kazanim_gir');
    var oMap = {}; ogr.forEach(function (o) { oMap[o.id] = o; });
    var kMap = {}; k.forEach(function (o) { kMap[o.id] = o; });
    var tum = (V.projeler || []).filter(function (p) { return p.sube_id === S.sube; });
    var liste = tum.filter(function (p) {
      return (!S.prOgr || p.ogrenci_id === S.prOgr || ((V.ortaklar[p.id] || {}).durum !== 'reddedildi' && (V.ortaklar[p.id] || {}).ogrenci_id === S.prOgr)) && (!S.prOt || p.oturum_id === S.prOt);
    });
    var filtre = '<div class="ad-duzen" style="margin-bottom:12px">' +
      '<select id="pr-ogr" aria-label="Öğrenciye göre süz"><option value="">Bütün öğrenciler</option>' + ogr.map(function (o) {
        return '<option value="' + o.id + '"' + (S.prOgr === o.id ? ' selected' : '') + '>' + hx(ogrAd(o)) + '</option>';
      }).join('') + '</select>' +
      '<select id="pr-ot" aria-label="Oturuma göre süz"><option value="">Bütün oturumlar</option>' + k.map(function (o) {
        return '<option value="' + o.id + '"' + (S.prOt === o.id ? ' selected' : '') + '>Oturum ' + o.no + ': ' + hx(o.baslik) + '</option>';
      }).join('') + '</select></div>';

    if (!tum.length) {
      return '<p class="pbos">Bu şubede henüz yüklenmiş öğrenci projesi yok. Öğrenciler Sınıf Kodu ve PIN ile <b>portfolyo.html</b> adresinden giriş yapıp Scratch <code>.sb3</code> projelerini yükledikçe burada görünür.</p>';
    }
    var kartlar = liste.map(function (p) {
      var o = oMap[p.ogrenci_id], ot = kMap[p.oturum_id], oz = p.ozet || {};
      var stats = (oz.blok || oz.kukla)
        ? '<div class="pr-meta"><span class="pr-stat">' + daSg('kisi') + (oz.kukla || 0) + ' kukla</span>' +
          '<span class="pr-stat">' + daSg('resim') + (oz.dekor || 0) + ' dekor</span>' +
          '<span class="pr-stat">' + daSg('blok') + (oz.blok || 0) + ' blok</span>' +
          (oz.degisken ? '<span class="pr-stat">' + daSg('sayi') + oz.degisken + ' değişken</span>' : '') + '</div>'
        : '';
      var degForm = kzYetki
        ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line);display:grid;gap:6px">' +
          '<div class="ad-duzen">' +
            '<select data-pr-sv="' + p.id + '" aria-label="Kazanım seviyesi" style="flex:1">' +
              '<option value="">Kazanım: Seçilmedi</option>' + [3, 2, 1].map(function (n) {
                return '<option value="' + n + '"' + (p.seviye === n ? ' selected' : '') + '>' + n + ' · ' + SEVIYE_AD[n] + '</option>';
              }).join('') + '</select>' +
            '<select data-pr-rz="' + p.id + '" aria-label="Rozet" style="flex:1"><option value="">Rozet yok</option>' +
              ROZETLER.map(function (rz) {
                return '<option value="' + hx(rz) + '"' + (p.rozet === rz ? ' selected' : '') + '>★ ' + hx(rz) + '</option>';
              }).join('') + '</select>' +
          '</div>' +
          '<input type="text" data-pr-not="' + p.id + '" maxlength="500" placeholder="Öğrenciye geri bildirim yaz..." value="' + hx(p.ogretmen_notu || '') + '">' +
          '<div class="ad-duzen"><button class="btn primary" type="button" data-a="pr-degerlendir" data-id="' + p.id + '">Değerlendir &amp; Kazanımı Kaydet</button>' +
          (p.tur === 'tinkercad' && p.link
            ? '<a class="btn" href="' + hx(p.link) + '" target="_blank" rel="noopener">Tinkercad Aç ↗</a>'
            : '<button class="btn" type="button" data-a="pr-indir" data-id="' + p.id + '">' + daSg('indir') + 'İndir (' + hx((p.tur || 'sb3').toUpperCase()) + ')</button>') +
          '</div></div>'
        : '';
      var oynatBtn = (p.tur || 'sb3') === 'sb3'
        ? '<div class="ad-duzen" style="margin-top:8px"><button class="btn primary" type="button" data-a="pr-oynat" data-id="' + p.id + '">▶ Oynat ve Değerlendir</button></div>' : '';
      var or = V.ortaklar[p.id], orAd = or && oMap[or.ogrenci_id] ? ogrAd(oMap[or.ogrenci_id]) : '';
      var ortakH = orAd && or.durum === 'bekliyor'
        ? '<div class="ortak-kutu"><b>Onayını bekliyor</b><span>' + hx(ogrAd(o)) + ' bu projeyi ' + hx(orAd) + ' ile yaptığını söylüyor.</span>' +
          '<div class="ad-duzen"><button class="btn primary" type="button" data-a="ortak-yanit" data-izin="1" data-id="' + or.id + '">Onayla</button>' +
          '<button class="btn" type="button" data-a="ortak-yanit" data-izin="0" data-id="' + or.id + '">Reddet</button></div></div>' : '';
      return '<article class="pr-card">' +
        '<div class="pr-meta"><span class="rozet">' + hx(ogrAd(o)) + '</span>' + (orAd && or.durum === 'onayli' ? '<span class="rozet" title="Ortak proje: değerlendirme ikisine de işlenir">+ ' + hx(orAd) + '</span>' : '') +
        (ot ? '<span class="pr-stat">Oturum ' + ot.no + '</span>' : '<span class="pr-stat">Serbest</span>') +
        (p.seviye === 3 ? '<span class="rozet ok">Biliyor ✓</span>' : p.seviye === 2 ? '<span class="rozet bek">Kısmen</span>' : p.seviye === 1 ? '<span class="rozet red">Henüz değil</span>' : '') +
        (p.rozet ? '<span class="rozet" style="background:#fef3c7;color:#92400e">★ ' + hx(p.rozet) + '</span>' : '') +
        (p.puan != null ? '<span class="rozet" style="background:#e0e7ff;color:#3730a3">Puan ' + p.puan + '/100</span>' : '') + '</div>' +
        '<h3>' + hx(p.baslik) + '</h3>' +
        '<small style="color:var(--mut,#667)">' + trTarih(String(p.olusturma || '').slice(0, 10)) + (p.dosya_adi ? ' · ' + hx(p.dosya_adi) : '') + '</small>' +
        stats + ortakH + oynatBtn + degForm + '</article>';
    }).join('');
    return '<p class="note">Öğrencilerin portfolyolarına yüklediği Scratch (.sb3) ve Tinkercad projelerini burada inceleyebilir, indirebilir ve tek tıkla <b>Kazanım (1–3) + Rozet + Geri Bildirim</b> verebilirsin. Değerlendirdiğin oturum öğrencinin karnesine otomatik işlenir.</p>' +
      filtre + (kartlar ? '<div class="pr-grid">' + kartlar + '</div>' : '<p class="pbos">Bu filtreye uyan proje yok.</p>');
  }

  /* ---------- Ders bitti: yoklama + kazanım + "işlendi" tek ekranda */
  // 24 ile bir tarihte birden çok oturumun yoklaması olabilir: seçili oturumunki tercih edilir.
  // Seçili oturumun hiç kaydı yoksa o tarihe yeni ders kaydı açılır (aynı gün/hafta ikinci oturum).
  function bittiGetir() {
    return s24().then(bittiGetir2);
  }
  function bittiGetir2() {
    var s = sube(), gun = tarihKayitlari(S.tarih);
    var y = gun.find(function (x) { return S.konu && x.oturum_id === S.konu; }) || null;
    if (!y && gun.length && (!S.konu || !V.s24 || oturumYoklamasi(S.konu))) y = gun[0];
    S.yoklama = y || null; S.kayit = {};
    S.konu = y && y.oturum_id ? y.oturum_id : S.konu || (s && s.guncel_oturum_id) || '';
    return Promise.all([
      y ? sec(sb.from('yoklama_kayit').select('ogrenci_id, durum, katilim').eq('yoklama_id', y.id))
        .then(function (r) { r.forEach(function (k) { S.kayit[k.ogrenci_id] = k; }); }) : null,
      kazanimGetir(),
      defterMetni(S.konu ? [S.konu] : []),
      girisYoklamaGetir()
    ]);
  }
  // Bir oturumun bu şubedeki yoklaması (aynı oturum iki kez işlendiyse en yenisi; liste tarihe göre yeniden eskiye)
  function oturumYoklamasi(oid) {
    return oid ? V.yoklamalar.find(function (y) { return y.sube_id === S.sube && y.oturum_id === oid; }) || null : null;
  }
  function tarihKayitlari(t) { return t ? V.yoklamalar.filter(function (y) { return y.sube_id === S.sube && y.tarih === t; }) : []; }
  function tarihKaydi(t) { return tarihKayitlari(t)[0] || null; }
  // Ders bitti'de oturum seçilince: o oturumun yoklaması varsa onu aç, yoksa "alınmamış" boş form.
  // 24 canlıysa tarih değişmez: aynı tarihe ikinci oturum ayrı kayıt olarak eklenir.
  function bittiOturumSec(oid) {
    var y = oturumYoklamasi(oid);
    if (y) { S.tarih = y.tarih; S.konu = oid; return bittiGetir(); }
    S.konu = oid; S.yoklama = null; S.kayit = {};
    var tk = tarihKaydi(S.tarih);
    if (!V.s24 && tk && tk.oturum_id !== oid) { // başka oturumun kaydının üstüne yazılmasın: son ders günü boşsa onu, değilse bugünü öner
      var sd = sonDersTarihi(sube());
      S.tarih = sd && !tarihKaydi(sd) ? sd : (tarihKaydi(bugun()) ? '' : bugun());
    }
    return Promise.all([kazanimGetir(), defterMetni(oid ? [oid] : []), girisYoklamaGetir()]);
  }
  function sayac(kayit, kaz, ogr) { // yoklama ve kazanım sayıları
    var c = { var: 0, yok: 0, gec: 0, izinli: 0, bos: 0, k1: 0, k2: 0, k3: 0, k0: 0, top: ogr.length };
    ogr.forEach(function (o) {
      var d = (kayit[o.id] || {}).durum; if (c[d] !== undefined && d) c[d]++; else c.bos++;
      var v = kaz[o.id] || 0; c['k' + v]++;
    });
    return c;
  }
  function ozetHtml(c, kzVar) {
    var gel = c.var + c.gec, deg = c.k1 + c.k2 + c.k3;
    return '<div class="yk-ozet" id="b-ozet">' +
      '<span class="yk-k var"><b>' + c.var + '</b> var</span><span class="yk-k yok"><b>' + c.yok + '</b> yok</span>' +
      '<span class="yk-k gec"><b>' + c.gec + '</b> geç</span><span class="yk-k izn"><b>' + c.izinli + '</b> izinli</span>' +
      (c.bos ? '<span class="yk-k bos"><b>' + c.bos + '</b> işaretlenmedi</span>' : '') +
      '<span class="yk-oran">Katılım <b>' + (c.top ? '%' + Math.round(100 * gel / c.top) : '—') + '</b> (' + gel + '/' + c.top + ')</span>' +
      (kzVar ? '<span class="yk-ayr"></span><span class="yk-k k3"><b>' + c.k3 + '</b> biliyor</span><span class="yk-k k2"><b>' + c.k2 + '</b> kısmen</span>' +
        '<span class="yk-k k1"><b>' + c.k1 + '</b> henüz değil</span>' + (c.k0 ? '<span class="yk-k bos"><b>' + c.k0 + '</b> bakılmadı</span>' : '') +
        '<span class="yk-oran">Konu başarısı <b>' + (deg ? '%' + Math.round(100 * (c.k3 + c.k2 * 0.5) / deg) : '—') + '</b></span>' : '') + '</div>';
  }
  function formdanSayac() {
    var kayit = {}, kaz = {}, ogr = subeOgr(true);
    ogr.forEach(function (o) {
      var r = kok.querySelector('input[name="y-' + o.id + '"]:checked'), k = kok.querySelector('select[data-kaz="' + o.id + '"]');
      kayit[o.id] = { durum: r ? r.value : '' }; kaz[o.id] = k ? parseInt(k.value, 10) || 0 : (S.kaz || {})[o.id] || 0;
    });
    return sayac(kayit, kaz, ogr);
  }
  function formuOku() { // konu değişince girilen yoklama kaybolmasın
    subeOgr(true).forEach(function (o) {
      var r = kok.querySelector('input[name="y-' + o.id + '"]:checked'), k = kok.querySelector('select[data-katilim="' + o.id + '"]');
      if (r || k) S.kayit[o.id] = { durum: r ? r.value : '', katilim: k && k.value ? parseInt(k.value, 10) : null };
    });
  }
  function defterKutu(o, tarih) {
    var nb = o && (V.nb || {})[o.id];
    if (!o) return '';
    if (!nb) return '<div class="dfkutu"><p class="pbos">Oturum ' + o.no + ' için defter metni henüz hazırlanmadı.</p></div>';
    var hepsi = 'Tarih: ' + trTarih(tarih) + '\nKonu: ' + o.baslik + '\nKazanım: ' + nb.kazanim + '\nEtkinlik: ' + nb.etkinlik;
    return '<div class="dfkutu"><div class="dfsat"><b>Kazanım</b><p>' + hx(nb.kazanim) + '</p><button class="btn" type="button" data-kopya="' + hx(nb.kazanim) + '">Kopyala</button></div>' +
      '<div class="dfsat"><b>Etkinlik</b><p>' + hx(nb.etkinlik) + '</p><button class="btn" type="button" data-kopya="' + hx(nb.etkinlik) + '">Kopyala</button></div>' +
      '<div class="ad-duzen"><button class="btn" type="button" data-kopya="' + hx(hepsi) + '">Tarih, konu, kazanım ve etkinliği birlikte kopyala</button></div></div>';
  }
  // Seçili tarihte kayıt var mı, önceki dersler: kayıtlı yoklama "silinmiş" gibi görünmesin
  function kayitDurumu(s) {
    var ys = V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; });
    var onceki = ys.slice(0, 8).map(function (y) {
      var o = V.oturumlar.find(function (x) { return x.id === y.oturum_id; });
      return '<button class="btn' + (y.tarih === S.tarih && y.oturum_id === S.konu ? ' primary' : '') + '" data-a="tarih" data-t="' + y.tarih + '" data-o="' + (y.oturum_id || '') + '" type="button">' + trTarih(y.tarih) +
        (o ? ' · O' + o.no : '') + '</button>';
    }).join(' ');
    var dur, ko = V.oturumlar.find(function (x) { return x.id === S.konu; });
    if (S.yoklama) {
      var oo = V.oturumlar.find(function (x) { return x.id === S.yoklama.oturum_id; });
      dur = '<p class="kayitli"><b>' + (oo ? 'Oturum ' + oo.no + ' yoklaması alınmış' : 'Bu tarihin yoklaması alınmış') + '</b> · ' + trTarih(S.tarih) +
        (S.yoklama.islendi ? ' · işlendi' : '') + '. Değiştirip tekrar kaydedebilirsin.' +
        (daYetki(P, 'yoklama_al') ? ' <button class="btn" type="button" data-a="yok-sil">Bu ders kaydını sil</button>' : '') + '</p>';
    } else {
      var g = dersGunu(s), tg = S.tarih ? new Date(S.tarih + 'T00:00:00').getDay() || 7 : 0, baska = oturumYoklamasi(S.konu);
      dur = '<p class="alinmadi"><b>' + (ko ? 'Oturum ' + ko.no + ' için yoklama alınmamış.' : 'Yoklama alınmamış.') + '</b> ' +
        (baska ? 'Bu oturumun yoklaması ' + trTarih(baska.tarih) + ' tarihinde var: <button class="btn" type="button" data-a="tarih" data-t="' + baska.tarih + '" data-o="' + S.konu + '">O kaydı aç</button>' +
            (baska.islendi || !daYetki(P, 'yoklama_al') || !ko ? '' : ' <button class="btn primary" type="button" data-a="konu-islendi" data-id="' + baska.id + '">Konuyu işlendi yap</button><br><small>Konu henüz işlendi yapılmamış. ' + islendiSonuc(ko) + '</small>')
          : !S.tarih ? 'Dersin yapıldığı tarihi seç, sonra öğrencileri işaretle.'
          : 'Öğrencileri işaretleyip kaydedince ' + trTarih(S.tarih) + ' tarihine yazılır.' +
            (g && tg && g !== tg ? ' Bu şubenin ders günü <b>' + DA_GUN[g] + '</b>; tarihi doğru seçtiğinden emin ol.' : '')) + '</p>';
      var ayniGun = V.s24 && S.tarih ? tarihKayitlari(S.tarih).filter(function (y) { return y.oturum_id !== S.konu; }) : [];
      if (ayniGun.length && !baska) dur += '<p class="note">Bu tarihte ' + ayniGun.map(function (y) {
        var x = V.oturumlar.find(function (q) { return q.id === y.oturum_id; }); return x ? 'Oturum ' + x.no : 'başka bir ders';
      }).join(', ') + ' de kayıtlı. Bu oturum ayrı bir ders kaydı olarak eklenir; konuları yetiştirmek için aynı gün ya da aynı hafta iki oturum işleyebilirsin.</p>';
    }
    return dur + (onceki ? '<p class="note sb-onceki">Kayıtlı dersler: ' + onceki + '</p>' : '');
  }
  /* Konu yalnız öğretmen düğmeye basınca işlendi olur; yoklamayı kaydetmek şubeyi ilerletmez.
     Sonraki konu: kurum müfredatı varsa listedeki bir sonraki açık ve oturuma bağlı hafta (ders_bitti de böyle ilerletir) */
  function islendiSonuc(o) {
    var s = sube(), k = konular(), go = k.find(function (x) { return x.id === s.guncel_oturum_id; });
    var ks = konularSirali(), oi = ks.findIndex(function (x) { return x.id === o.id; });
    var sonraki = mufH() ? (oi >= 0 ? ks.slice(oi + 1).find(function (x) { return x.id !== o.id; }) : null) : k.find(function (x) { return x.no > o.no; });
    return !sonraki ? (mufH() && oi < 0 ? 'Bu konu kurum müfredatında kapalı; şube ilerlemez.' : 'Bu, dersin son konusu.')
      : !daYetki(P, 'sinif_yonet') ? 'Şubenin haftasını değiştirme yetkin yok; yalnız işlendi yazılır.'
      : go && konuSira(go) >= konuSira(sonraki) ? 'Şube zaten daha ileride; haftası değişmez.'
      : 'Basınca şube Oturum ' + sonraki.no + ': ' + hx(sonraki.mBaslik || sonraki.baslik) + ' konusuna geçer.';
  }
  function islendiKutu() { // kayıtlı yoklamanın altında (Ders bitti ve Yoklama)
    var y = S.yoklama, yy = daYetki(P, 'yoklama_al');
    if (yy ? !y : !S.konu) return '';
    var o = konular().find(function (x) { return x.id === ((y && y.oturum_id) || S.konu); });
    if (y && y.islendi && y.oturum_id) return '<p class="kayitli"><b>' + (o ? 'Oturum ' + o.no + ': ' + hx(o.baslik) : 'Konu') + '</b> işlendi ✓' + sertDugme(y.oturum_id) + '</p>';
    return '<div class="islendi-kutu"><div><b>' + (o ? 'Oturum ' + o.no + ': ' + hx(o.baslik) : 'Hangi konuyu işledin?') + '</b><p>' +
      (o ? 'Konu bittiyse işlendi yap. ' + islendiSonuc(o) : 'Bu yoklamada konu seçilmemiş. Konuyu seçip işlendi yap.') + '</p>' +
      (o ? '' : '<select id="isl-konu" aria-label="İşlenen konu"><option value="">Konu seç</option>' + konularSirali().map(function (x) { return '<option value="' + x.id + '">' + konuEtiket(x) + '</option>'; }).join('') + '</select>') +
      '</div><button class="btn primary" type="button" data-a="konu-islendi" data-id="' + (y ? y.id : '') + '">Konuyu işlendi yap</button>' + (y && o ? sertDugme(o.id) : '') + '</div>';
  }
  function sertDugme(oid) { // yoklaması kayıtlı konudan belgelere tek tık
    return sekmeListesi().some(function (t) { return t[0] === 'sert'; }) ? ' <button class="btn" type="button" data-a="sert-ac" data-o="' + oid + '">Belgeleri hazırla</button>' : '';
  }
  function formKayit(eksik) { // ekrandaki yoklama; işaretlenmeyenlerin adı eksik'e yazılır
    return subeOgr(true).map(function (o) {
      var r = kok.querySelector('input[name="y-' + o.id + '"]:checked'), kt = kok.querySelector('select[data-katilim="' + o.id + '"]');
      if (!r) eksik.push(o.etiket);
      return { ogrenci_id: o.id, durum: r ? r.value : null, katilim: kt && kt.value ? parseInt(kt.value, 10) : null };
    });
  }
  function formKazanim() { // Ders bitti'deki kazanım kutuları
    var l = [];
    if (S.sekme !== 'bitti' || !S.konu || !daYetki(P, 'kazanim_gir')) return l;
    subeOgr(true).forEach(function (o) {
      var ks = kok.querySelector('select[data-kaz="' + o.id + '"]'), v = ks ? parseInt(ks.value, 10) || 0 : 0;
      // Yalnız değişen seviye gönderilir; otomatik işareti (gelmeyen → henüz değil) veritabanı kendisi koyar/kaldırır
      if (V.s24 && ks && ks.dataset.oto === '1') return;
      if (V.s24 ? v !== ((S.kaz || {})[o.id] || 0) : (v || (S.kaz || {})[o.id])) l.push({ ogrenci_id: o.id, seviye: v });
    });
    return l;
  }
  function bolumBitti() {
    var s = sube(), ogr = subeOgr(true), girisSay = Object.keys(S.giris || {}).length;
    var yy = daYetki(P, 'yoklama_al'), kz = daYetki(P, 'kazanim_gir');
    var o = konular().find(function (x) { return x.id === S.konu; });
    var bas = '<p class="note">Ders bitince bu ekranı doldur: yoklama ve kim konuyu öğrendi. ' +
      'Kaydedince şube aynı konuda kalır; konu bittiyse altta çıkan <b>Konuyu işlendi yap</b> düğmesine bas, sonraki konuya o zaman geçer.</p>' +
      (girisSay ? '<p class="note"><span class="rozet ok">' + girisSay + ' öğrenci</span> bugün profilinden derse giriş yaptı ✓</p>' : '') +
      '<div class="ad-duzen"><label>Tarih <input type="date" id="b-tarih" value="' + S.tarih + '"></label> ' + konuSec(S.konu, 'Hangi oturumu işledin?', true) + '</div>' +
      kayitDurumu(s);
    if (!ogr.length) return bas + '<p class="pbos" style="margin-top:10px">Önce “Öğrenciler” sekmesinden öğrenci ekle.</p>';
    var satir = ogr.map(function (x) {
      var kk = S.kayit[x.id] || { durum: '', katilim: null }, sv = (S.kaz || {})[x.id] || 0;
      return '<tr><td><b>' + hx(ogrAd(x)) + '</b>' + girisRozet(x.id) + '</td>' +
        (yy ? '<td>' + ['var', 'yok', 'gec', 'izinli'].map(function (d) {
          return '<label class="yr"><input type="radio" name="y-' + x.id + '" value="' + d + '"' + (kk.durum === d ? ' checked' : '') + '> ' + YOK_AD[d] + '</label>';
        }).join('') + '</td><td><select data-katilim="' + x.id + '" aria-label="Derse katılım"><option value="">—</option>' + [1, 2, 3].map(function (n) {
          return '<option value="' + n + '"' + (kk.katilim === n ? ' selected' : '') + '>' + KATILIM_AD[n] + '</option>';
        }).join('') + '</select></td>' : '') +
        (kz && o ? '<td><select data-kaz="' + x.id + '"' + ((S.kazOto || {})[x.id] ? ' data-oto="1" title="Derse gelmediği için kendiliğinden işaretlendi"' : '') + ' aria-label="Konuyu biliyor mu"><option value="0">Bakılmadı</option>' + [1, 2, 3].map(function (n) {
          return '<option value="' + n + '"' + (sv === n ? ' selected' : '') + '>' + SEVIYE_AD[n] + '</option>';
        }).join('') + '</select></td>' : '') + '</tr>';
    }).join('');
    return bas + ozetHtml(sayac(S.kayit, S.kaz || {}, ogr), kz && o) +
      (V.s24 && o ? '<p class="note" style="margin-top:8px">Derse gelmeyen (yok ya da izinli) öğrencinin bu konusu kaydedince kendiliğinden <b>“' + SEVIYE_AD[1] + '”</b> olur; öğrenci bu oturumun bir dersine gelirse işaret kalkar.</p>' : '') +
      '<table class="ptab" style="margin-top:12px"><tr><th>Öğrenci</th>' + (yy ? '<th>Yoklama</th><th>Katılım</th>' : '') +
      (kz && o ? '<th>Konuyu biliyor mu?</th>' : '') + '</tr>' + satir + '</table>' +
      (yy ? '<div class="ad-duzen" style="margin-top:10px">' +
        (girisSay ? '<button class="btn" data-a="giris-var" type="button">Giriş yapanları “Var”, diğerlerini “Yok” yap</button>' : '') +
        '<button class="btn" data-a="herkes-var" type="button">Herkesi “Var” yap</button></div>' : '') +
      '<div class="ad-duzen" style="margin-top:12px"><button class="btn primary" data-a="bitti-kaydet" type="button">' + (yy ? 'Yoklamayı kaydet' : 'Kazanımı kaydet') + '</button></div>' +
      islendiKutu() +
      (o ? '<h3 class="dfbas">Sınıf defterine yazacağın</h3>' + defterKutu(o, S.tarih) : '');
  }

  /* ---------- Sınıf defteri: işlenen her ders tarihiyle, eksik haftalar işaretli */
  function defterGetir() {
    var ys = V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; }), yIds = ys.map(function (y) { return y.id; });
    S.dsay = {};
    return Promise.all([
      defterMetni(ys.map(function (y) { return y.oturum_id; })),
      yIds.length ? sec(sb.from('yoklama_kayit').select('yoklama_id, durum').in('yoklama_id', yIds)).then(function (r) {
        r.forEach(function (k) {
          var c = S.dsay[k.yoklama_id] || (S.dsay[k.yoklama_id] = { gel: 0, top: 0, yok: 0, izinli: 0 });
          c.top++; if (k.durum === 'var' || k.durum === 'gec') c.gel++; else if (k.durum === 'yok') c.yok++; else if (k.durum === 'izinli') c.izinli++;
        });
      }) : null
    ]);
  }
  function bolumDefter() {
    var s = sube(), bug = bugun();
    var ys = V.yoklamalar.filter(function (y) { return y.sube_id === S.sube; }).slice().sort(function (a, b) { return a.tarih < b.tarih ? 1 : -1; });
    var oturum = function (id) { return V.oturumlar.find(function (x) { return x.id === id; }); };
    function kart(y) {
      var o = oturum(y.oturum_id), c = S.dsay[y.id];
      return '<div class="dfgun"><div class="dfust"><b>' + trTarih(y.tarih) + '</b> · ' +
        (o ? 'Oturum ' + o.no + ': ' + hx(o.baslik) : '<span class="pbos">oturum seçilmemiş</span>') +
        (c ? ' · <b>' + c.gel + '</b> geldi, <b>' + c.yok + '</b> gelmedi' + (c.izinli ? ', ' + c.izinli + ' izinli' : '') + ' (katılım %' + Math.round(100 * c.gel / (c.top || 1)) + ')' : '') + (y.islendi ? ' ' + '<span class="rozet ok">işlendi</span>' : '') + '</div>' +
        (o ? defterKutu(o, y.tarih) : '<p class="note">Bu derse oturum seçilmemiş. “Ders bitti” sekmesinde bu tarihi açıp oturumu seçerek tekrar kaydedebilirsin.</p>') + '</div>';
    }
    var h = [], eksik = 0, kullanilan = {};
    if (s.baslangic && s.baslangic <= bug) {
      var hafta = 0;
      for (var bas = s.baslangic; bas <= bug && hafta < 60; bas = gunEkle(bas, 7)) {
        hafta++;
        var son = gunEkle(bas, 6);
        var bu = ys.filter(function (y) { return y.tarih >= bas && y.tarih <= son; });
        bu.forEach(function (y) { kullanilan[y.id] = 1; });
        if (bu.length) h.unshift(bu.map(kart).join(''));
        else if (son < bug) {
          eksik++;
          h.unshift('<div class="dfgun eksik"><b>' + hafta + '. hafta</b> (' + trTarih(bas) + ' – ' + trTarih(son) + '): bu hafta için ders kaydı yok.</div>');
        }
      }
    }
    var diger = ys.filter(function (y) { return !kullanilan[y.id]; });
    var ozet = ys.length + ' ders kayıtlı' + (eksik ? ', <b>' + eksik + ' haftada kayıt yok</b> (tatil ya da iptal haftasıysa sorun değil)' : '') + '.';
    return '<p class="note">Ders bitti ekranında kaydettiğin her ders burada tarihiyle durur. Kazanım ve etkinlik metni hazır; ' +
      'e-Okul’a ya da sınıf defterine yazarken “Kopyala”ya bas.</p><p class="note">' + ozet +
      (!s.baslangic ? ' Eksik haftaları görmek için yukarıdan derse başlama tarihini gir.' : '') + '</p>' +
      (ys.length || eksik ? h.join('') + diger.map(kart).join('') : '<p class="pbos">Henüz ders kaydı yok. Ders bitince “Ders bitti” sekmesini doldur.</p>');
  }

  /* ---------- Olaylar */
  function bilgi(b, t) { b.textContent = t; setTimeout(function () { b.disabled = false; }, 400); }
  kok.addEventListener('input', function (e) { if (e.target.id === 'msj-metin') S.msjTaslak = e.target.value; });
  kok.addEventListener('submit', function (e) {
    if (e.target.id !== 'msj-form') return;
    e.preventDefault();
    var metin = (document.getElementById('msj-metin').value || '').trim();
    if (!metin && !S.msjB64) return;
    S.msjGonder = true; S.msjHata = ''; S.msjTaslak = metin; ciz();
    sb.rpc('ogt_mesaj_gonder', { p_ogrenci_id: S.msjOgr, p_metin: metin || null, p_dosya_b64: S.msjB64 || null,
      p_dosya_ad: S.msjDosya ? S.msjDosya.name : null }).then(function (r) {
      if (r.error) throw r.error;
      S.msjListe.push(r.data); S.msjTaslak = ''; S.msjDosya = null; S.msjB64 = ''; S.msjGonder = false;
      return mesajOzetGetir();
    }).then(function () { ciz(); msjAltaKaydir(); var ta = document.getElementById('msj-metin'); if (ta) ta.focus(); })
      .catch(function (er) { S.msjGonder = false; S.msjHata = hataMetni(er); ciz(); });
  });
  kok.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'msj-dosya' && t.files && t.files[0]) {
      var mf = t.files[0], uz = (mf.name.split('.').pop() || '').toLowerCase();
      if (['pdf','png','jpg','jpeg','gif','webp','sb3','sb2','stl','txt','docx','pptx','xlsx'].indexOf(uz) < 0) { S.msjHata = 'Bu dosya türü gönderilemez.'; ciz(); return; }
      if (mf.size > 3 * 1024 * 1024) { S.msjHata = 'Dosya 3 MB sınırını aşıyor.'; ciz(); return; }
      mf.arrayBuffer().then(function (buf) {
        var by = new Uint8Array(buf), parca = [];
        for (var i = 0; i < by.length; i += 8192) parca.push(String.fromCharCode.apply(null, by.subarray(i, i + 8192)));
        S.msjDosya = mf; S.msjB64 = btoa(parca.join('')); S.msjHata = ''; ciz();
      });
      return;
    }
    if (t.id === 'is-kurum') { S.isKurum = t.value; S.isIleti = ''; ciz(); document.getElementById('is-kurum').focus(); return; }
    if (t.id === 'sube-sec' && t.value) { subeyiAc(t.value); sekmeGetir().then(ciz).catch(hata); return; }
    if (['goster', 'ders', 'dortgor'].indexOf(t.dataset.sert) >= 0) { if (t.dataset.sert === 'ders') S.sertDers = t.checked ? bugun() : ''; else S[t.dataset.sert === 'goster' ? 'sertGoster' : 'sertDortGor'] = t.checked; sertKaydet(); return; }
    if (t.dataset.sert === 'dort') { S.sertDort = t.value === '' ? -1 : +t.value; S.sertSec = null; ciz(); return; }
    if (t.dataset.sert === 'soz') { S.sertSoz = t.value; ciz(); if (S.sertSatir) sertKaydet(); var si = document.getElementById('sert-sozum'); if (si) si.focus(); return; }
    if (t.id === 'sert-sozum') return; // yazarken önizleme değişir, ekran yeniden çizilmez
    if (t.dataset.sert) { S[{ oran: 'sertOran', enaz: 'sertEnAz', adet: 'sertAdet' }[t.dataset.sert]] = +t.value; ciz(); if (t.dataset.sert !== 'adet' && S.sertSatir) sertKaydet(); return; }
    if (t.dataset.sertOgr) { S.sertSec = S.sertSec || {}; S.sertSec[t.dataset.sertOgr] = t.checked; ciz(); var tk = kok.querySelector('[data-sert-ogr="' + t.dataset.sertOgr + '"]'); if (tk) tk.focus(); return; }
    if (t.id === 'y-tarih' && t.value) { S.tarih = t.value; S.konu = ''; yoklamaGetir().then(ciz).catch(hata); }
    else if (t.id === 'b-tarih' && t.value) { S.tarih = t.value; bittiGetir().then(ciz).catch(hata); }
    else if (t.id === 'ogr-dogum') {
      var yo = document.getElementById('ogr-yas-oniz'), y = yasHesapla(t.value);
      if (yo) { yo.textContent = y !== null ? y + ' yaş' : ''; yo.style.display = y !== null ? 'inline-block' : 'none'; }
    }
    else if (t.id === 'ogr-excel-dosya' && t.files && t.files[0]) {
      var dosya = t.files[0];
      S.excelHata = ''; S.excelOniz = null;
      if (typeof window.daExcelOku !== 'function') { S.excelHata = 'Excel modülü yüklenemedi; sayfayı yenileyin.'; ciz(); return; }
      window.daExcelOku(dosya).then(function (rows) {
        var sonuc = window.daExcelOgrenciCoz(rows, subeOgr());
        if (sonuc.uyari) { S.excelHata = sonuc.uyari; }
        else if (!sonuc.kayitlar.length) { S.excelHata = 'Excel dosyasında eklenecek öğrenci satırı bulunamadı.'; }
        else { S.excelOniz = sonuc.kayitlar; }
        ciz();
      }).catch(function (er) { S.excelHata = hataMetni(er); ciz(); });
    }
    else if (t.hasAttribute('data-ex-sec')) {
      var ei = parseInt(t.getAttribute('data-ex-sec'), 10);
      if (S.excelOniz && S.excelOniz[ei]) { S.excelOniz[ei].secili = t.checked; ciz(); }
    }
    else if (t.id === 'pr-ogr') { S.prOgr = t.value; ciz(); }
    else if (t.id === 'pr-ot') { S.prOt = t.value; ciz(); }
    else if (t.dataset.k === 'konu') {
      if (S.sekme === 'bitti') { bittiOturumSec(t.value).then(ciz).catch(hata); return; }
      if (S.sekme === 'sert') { S.sertKonu = t.value; S.sertSec = null; ciz(); return; }
      S.konu = t.value; S.konuBos = !t.value;
      if (S.sekme === 'kaz') kazanimGetir().then(ciz).catch(hata);
      if (S.sekme === 'yok' && V.s24) yoklamaGetir().then(ciz).catch(hata);
    }
    if (S.sekme === 'bitti' && t.hasAttribute('data-kaz')) delete t.dataset.oto; // öğretmen elle seçti
    if (S.sekme === 'bitti' && t.name && t.name.indexOf('y-') === 0) {
      var ksel = kok.querySelector('select[data-kaz="' + t.name.slice(2) + '"]');
      if (ksel && (t.value === 'yok' || t.value === 'izinli') && ksel.value === '0') { ksel.value = '1'; ksel.dataset.oto = '1'; }
      else if (ksel && (t.value === 'var' || t.value === 'gec') && ksel.dataset.oto === '1') { ksel.value = '0'; delete ksel.dataset.oto; }
    }
    if (S.sekme === 'bitti' && (t.name && t.name.indexOf('y-') === 0 || t.hasAttribute('data-kaz'))) {
      var oz = document.getElementById('b-ozet'), ob = sube() && konular().find(function (x) { return x.id === S.konu; });
      if (oz) oz.outerHTML = ozetHtml(formdanSayac(), daYetki(P, 'kazanim_gir') && !!ob);
    }
  });
  kok.addEventListener('click', function (e) {
    var chip = e.target.closest('button[data-chip]');
    if (chip) {
      var hedef = document.getElementById(chip.dataset.hedef);
      if (hedef) {
        var val = chip.dataset.chip, cur = hedef.value.trim();
        var parcalar = cur ? cur.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
        if (parcalar.indexOf(val) < 0) parcalar.push(val);
        hedef.value = parcalar.join(', ');
      }
      return;
    }
    var si = e.target.closest('button[data-dp]');
    if (si) {
      if (si.disabled || !V.si) return;
      daSubeIs.yap(sb, V.si, kok, si, isKurum()).then(function (r) {
        if (!r) return;
        V.si = null; S.isIleti = r.ileti;
        return r.hepsi ? yukle() : sekmeGetir().then(ciz);
      }).catch(hata);
      return;
    }
    var b = e.target.closest('button[data-a]');
    if (!b) return;
    var a = b.dataset.a, id = b.dataset.id;
    if (a === 'ac') { subeyiAc(id); sekmeGetir().then(ciz).catch(hata); return; }
    if (a === 'sekme' && b.dataset.s === 'mesaj') { location.href = 'mesajlar.html?sube=' + encodeURIComponent(S.sube || ''); return; }
    if (a === 'sekme') { S.sekme = b.dataset.s; S.isIleti = ''; S.duzenOgr = null; S.excelOniz = null; S.excelHata = ''; sekmeGetir().then(ciz).then(bolumeGit).then(msjAltaKaydir).catch(hata); return; }
    if (a === 'msj-git') {
      S.sube = b.dataset.sube; S.sekme = 'mesaj'; S.msjOgr = id; S.msjListe = []; S.msjHata = ''; S.msjTaslak = ''; S.msjDosya = null; S.msjB64 = '';
      S.prOgr = ''; S.prOt = ''; S.duzenOgr = null; S.excelOniz = null; S.excelHata = '';
      sekmeGetir().then(ciz).then(function () {
        msjAltaKaydir(); var el = document.getElementById('msj-form'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
      }).catch(hata); return;
    }
    if (a === 'msj-ac') { S.msjOgr = id; S.msjListe = []; S.msjHata = ''; S.msjTaslak = ''; S.msjDosya = null; S.msjB64 = ''; mesajGetir().then(ciz).then(msjAltaKaydir).catch(hata); return; }
    if (a === 'msj-kapat') { S.msjOgr = ''; ciz(); return; }
    if (a === 'msj-yenile') { mesajGetir().then(ciz).then(msjAltaKaydir).catch(hata); return; }
    if (a === 'msj-dosya-kaldir') { S.msjDosya = null; S.msjB64 = ''; ciz(); return; }
    if (a === 'msj-indir') {
      b.disabled = true;
      daGizliRpc(sb, 'ogt_mesaj_dosya', { p_mesaj_id: id }).then(function (r) {
        b.disabled = false; if (r.error) throw r.error;
        indirB64(r.data.b64, r.data.ad);
      }).catch(function (er) { b.disabled = false; hata(er); });
      return;
    }
    if (a === 'tarih') { S.tarih = b.dataset.t; if (b.dataset.o !== undefined) S.konu = b.dataset.o; if (S.sekme === 'bitti') S.kayit = {}; sekmeGetir().then(ciz).catch(hata); return; }
    if (a === 'kart-yazdir') { kartYazdir(b.dataset.o || ''); return; }
    if (a === 'sert-ac') { S.sekme = 'sert'; S.sertTur = ''; S.sertSec = null; S.sertSube = S.sube; S.sertKonu = b.dataset.o; sertGetir().then(ciz).catch(hata); return; }
    if (a === 'sert-tema') { // ilk seçimde öğrencide de açılır (Fettah'ın isteği); kutudan kapatılır
      S.sertTas = b.dataset.t; if (!S.sertSatir) S.sertDortGor = true;
      try { localStorage.setItem('da_sert_tasarim', S.sertTas); } catch (x) {}
      ciz(); sertKaydet(); var tb = kok.querySelector('[data-a="sert-tema"].on'); if (tb) tb.focus();
      return;
    }
    if (a === 'sert-tur') { S.sertTur = b.dataset.t; S.sertSec = null; ciz(); return; }
    if (a === 'sert-yazdir') {
      var sl = sertDurum();
      sl = b.dataset.o ? sl.filter(function (x) { return x.o.id === b.dataset.o && x.hak; }) : sertSecili(sl);
      if (sl.length) daSertifika.yazdir(sl.map(sertBilgi), S.sertAdet);
      return;
    }
    if (a === 'veli-mektup') { veliMektup(b.dataset.o || '', b); return; }
    if (a === 'kart-kopya') { kopyala(kartMetni(V.ogrenciler.find(function (o) { return o.id === b.dataset.o; })), b); return; }
    if (a === 'kod-kopya') { kopyala(sube().sinif_kodu, b); return; }
    if (a === 'ogr-duzen') { S.duzenOgr = S.duzenOgr === id ? null : id; ciz(); return; }
    if (a === 'ogr-duzen-kapat') { S.duzenOgr = null; ciz(); return; }
    if (a === 'excel-sablon') {
      var sbCur = sube();
      if (typeof window.daOgrenciSablonIndir === 'function') window.daOgrenciSablonIndir(sbCur ? sbCur.ad : 'sinif');
      return;
    }
    if (a === 'excel-disa') {
      var sbOut = sube(), lst = subeOgr();
      if (typeof window.daExcelIndir !== 'function') return;
      var temizAd = (sbOut ? sbOut.ad : 'sinif').replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]+/g, '').trim().replace(/\s+/g, '_');
      var rowsOut = [['Kod', 'Ad Soyad', 'Doğum Tarihi', 'Yaş', 'Veli Telefon', 'Daha Önce Neler Öğrenmiş?', 'Katıldığı Yarışmalar', '4 Haneli PIN', 'Sınıf Kodu', 'Durum']];
      lst.forEach(function (o) {
        var ys = yasHesapla(o.dogum_tarihi);
        rowsOut.push([
          o.etiket || '', ogrTamAd(o), o.dogum_tarihi ? trTarih(o.dogum_tarihi) : '', ys !== null ? String(ys) : '',
          o.veli_telefon || '', o.onceki_bilgiler || '', o.yarismalar || '', o.pin || '',
          (sbOut && sbOut.sinif_kodu) || '', o.aktif ? 'Aktif' : 'Çıktı'
        ]);
      });
      window.daExcelIndir('ogrenci_listesi_' + temizAd + '.xlsx', [{ name: 'Ogrenciler', widths: [10, 24, 14, 8, 18, 30, 30, 12, 12, 10], rows: rowsOut }]);
      return;
    }
    if (a === 'excel-iptal') { S.excelOniz = null; S.excelHata = ''; ciz(); return; }
    if (a === 'tk-liste-kopya') {
      var sbK = sube(), satirlar = ['Tinkercad sınıf kodu: ' + ((sbK && sbK.tinkercad_sinif_kodu) || '-')];
      subeOgr(true).forEach(function (o) {
        var el = kok.querySelector('input[data-tk-ad="' + o.id + '"]');
        satirlar.push(ogrTamAd(o) + ' (' + o.etiket + '): ' + ((el && el.value.trim()) || '-'));
      });
      kopyala(satirlar.join('\n'), b);
      return;
    }
    if (oniz) return;
    if (a === 'herkes-var') { kok.querySelectorAll('input[type=radio][value=var]').forEach(function (r) { r.checked = true; }); return; }
    if (a === 'giris-var') {
      subeOgr(true).forEach(function (o) {
        var val = (S.giris || {})[o.id] ? 'var' : 'yok';
        var r = kok.querySelector('input[name="y-' + o.id + '"][value="' + val + '"]');
        if (r) r.checked = true;
      });
      return;
    }
    b.disabled = true;
    var is, mesaj = 'Kaydedildi';
    if (a === 'kod-yenile') {
      var s = sube();
      var yeni = prompt('Yeni sınıf kodu (4–10 harf/rakam, boş bırakırsan otomatik üretilir):', (s && s.sinif_kodu) || '');
      if (yeni === null) { b.disabled = false; return; }
      is = sb.rpc('sube_sinif_kodu_guncelle', { p_sube_id: S.sube, p_yeni_kod: yeni.trim() || null }).then(function (r) {
        if (r.error) throw r.error;
        mesaj = 'Yeni sınıf kodu: ' + r.data;
      });
    } else if (a === 'tk-kod-kaydet') {
      var tkEl = document.getElementById('ilr-tk-kod');
      var tkVal = tkEl ? tkEl.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32) : '';
      is = sec(sb.from('subeler').update({ tinkercad_sinif_kodu: tkVal || null }).eq('id', S.sube).select('id'));
      mesaj = tkVal ? 'Tinkercad sınıf kodu kaydedildi (' + tkVal + ') ✓' : 'Tinkercad sınıf kodu temizlendi.';
    } else if (a === 'tk-adlar-kaydet') {
      var degisen = [];
      kok.querySelectorAll('input[data-tk-ad]').forEach(function (el) {
        var yeni = el.value.trim().slice(0, 80);
        if (yeni !== (el.getAttribute('data-eski') || '')) degisen.push({ ogrenci_id: el.getAttribute('data-tk-ad'), tinkercad_takma_ad: yeni || null, guncelleme: new Date().toISOString() });
      });
      if (!degisen.length) { b.disabled = false; alert('Değişiklik yok.'); return; }
      // Yalnız tinkercad_takma_ad gönderilir: öğrencinin Scratch ve diğer bilgileri olduğu gibi kalır
      is = sec(sb.from('ogrenci_hesaplari').upsert(degisen, { onConflict: 'ogrenci_id' }).select('ogrenci_id'));
      mesaj = degisen.length + ' öğrencinin Tinkercad kullanıcı adı kaydedildi ✓';
    } else if (a === 'pr-indir') {
      var pr = (V.projeler || []).find(function (x) { return x.id === id; });
      projeDosyasi(sb, id).then(function (r) {
        b.disabled = false;
        if (r.error) throw r.error;
        if (!r.data || !r.data.icerik_b64) { alert('Bu projede indirilebilir dosya yok.'); return; }
        indirB64(r.data.icerik_b64, (pr && (pr.dosya_adi || (pr.baslik + '.sb3'))) || 'proje.sb3');
      }).catch(function (er) { b.disabled = false; hata(er); });
      return;
    } else if (a === 'pr-oynat') {
      b.disabled = false;
      var po = (V.projeler || []).find(function (x) { return x.id === id; });
      if (!po || !window.ScOynat) return;
      var ogO = (V.ogrenciler || []).find(function (x) { return x.id === po.ogrenci_id; });
      var ogP = (V.ogrenciler || []).find(function (x) { return x.id === ortagi(V.ortaklar, po.id); });
      window.ScOynat.ac({
        baslik: po.baslik, ogrenci: (ogO ? ogrAd(ogO) : '') + (ogP ? ' ve ' + ogrAd(ogP) : ''),
        mevcut: { seviye: po.seviye, not: po.ogretmen_notu, rozet: po.rozet, puan: po.puan },
        getir: function () {
          return projeDosyasi(sb, id)
            .then(function (r) { if (r.error) throw r.error; return r.data && r.data.icerik_b64; });
        },
        kaydet: daYetki(P, 'kazanim_gir') ? function (d) {
          /* 34 canlıysa puan kendi alanına yazılır (not puansız); değilse eski yol: puan notun başında */
          var ayr = d.analiz ? { tur: d.analiz.tur, sistem: d.analiz.toplam, olcut: d.analiz.olcut.map(function (x) { return [x.ad, x.puan, x.en]; }), boyut: d.analiz.boyut } : null;
          var yeni = V.puanVar
            ? sb.rpc('ogretmen_proje_degerlendir', { p_proje_id: id, p_seviye: d.seviye, p_not: d.notPuansiz || null, p_rozet: d.rozet, p_puan: d.puan, p_puan_ayrinti: ayr })
            : Promise.resolve({ error: { message: 'puan yok' } });
          return yeni.then(function (r) {
            if (!r.error) return { not: d.notPuansiz || null, puan: d.puan };
            return sb.rpc('ogretmen_proje_degerlendir', { p_proje_id: id, p_seviye: d.seviye, p_not: d.not, p_rozet: d.rozet }).then(function (r2) {
              if (r2.error) throw r2.error; return { not: d.not, puan: null };
            });
          }).then(function (s2) {
            po.seviye = d.seviye; po.ogretmen_notu = s2.not; po.rozet = d.rozet; if (s2.puan != null) po.puan = s2.puan; ciz();
          });
        } : null
      });
      return;
    } else if (a === 'ortak-yanit') {
      var evet = b.dataset.izin === '1';
      is = sb.rpc('ogt_ortak_yanitla', { p_idler: [id], p_onay: evet }).then(function (r) {
        if (r.error) throw r.error;
        mesaj = evet ? 'Onaylandı ✓ Proje artık iki öğrencinin.' : 'Reddedildi. Proje yalnız yükleyen öğrencinin.';
        if (typeof daYanSayGetir === 'function') daYanSayGetir();
      });
    } else if (a === 'pr-degerlendir') {
      var svEl = kok.querySelector('select[data-pr-sv="' + id + '"]');
      var rzEl = kok.querySelector('select[data-pr-rz="' + id + '"]');
      var ntEl = kok.querySelector('input[data-pr-not="' + id + '"]');
      var svVal = svEl && svEl.value ? parseInt(svEl.value, 10) : null;
      is = sb.rpc('ogretmen_proje_degerlendir', {
        p_proje_id: id,
        p_seviye: svVal,
        p_not: ntEl ? ntEl.value.trim() : null,
        p_rozet: rzEl ? (rzEl.value || null) : null
      }).then(function (r) {
        if (r.error) throw r.error;
        mesaj = 'Değerlendirme ve kazanım kaydedildi ✓';
      });
    } else if (a === 'konu-sec') {
      is = sec(sb.from('subeler').update({ guncel_oturum_id: id }).eq('id', S.sube).select('id'));
      mesaj = 'Şu anki konu değişti';
    } else if (a === 'ilerle' || a === 'ilerleme-kaydet') {
      var isel = document.getElementById('ilr-oturum'), k = konularSirali(), sv = isel.value, ix = -1;
      if (sv && !k.some(function (o) { return o.id === sv; })) { var kd = konular().find(function (o) { return o.id === sv; }); if (kd) k = k.concat([kd]); }
      k.forEach(function (o, i) { if (o.id === sv) ix = i; });
      if (a === 'ilerle') ix = ix < 0 ? 0 : Math.max(0, Math.min(k.length - 1, ix + parseInt(b.dataset.y, 10)));
      // Kaydet tarih ve gün içindir: oturum seçimine dokunulmadıysa şu anki konu yazılmaz (başka cihazda ilerleyen konu geri dönmesin)
      var deg = a === 'ilerle' || sv !== (isel.dataset.ilk || '') ? { guncel_oturum_id: ix >= 0 && k[ix] ? k[ix].id : null } : {};
      if ('guncel_oturum_id' in deg && deg.guncel_oturum_id && !islenmiseGeriOnay(sube(), k[ix])) { b.disabled = false; return; }
      if (a === 'ilerleme-kaydet') {
        deg.baslangic = document.getElementById('ilr-bas').value || null;
        var gEl = document.getElementById('ilr-gun');
        if (gEl) deg.ders_gunu = gEl.value ? parseInt(gEl.value, 10) : null;
      }
      is = sec(sb.from('subeler').update(deg).eq('id', S.sube).select('id'));
    } else if (a === 'olay-ekle') {
      var oBas = document.getElementById('ol-bas').value, oBit = document.getElementById('ol-bit').value || oBas;
      var oAd = document.getElementById('ol-ad').value.trim(), oTur = document.getElementById('ol-tur').value;
      if (!oBas || oAd.length < 2) { alert('Tarihi ve nedenini yaz (örnek: Yoğun kar yağışı).'); b.disabled = false; return; }
      is = sec(sb.from('takvim_olaylari').insert({ baslangic: oBas, bitis: oBit, tur: oTur, ad: oAd, ders_yok: true, sube_id: S.sube }).select('id'));
      mesaj = 'Takvime eklendi; plan yeniden hesaplandı ✓';
    } else if (a === 'olay-sil') {
      if (!confirm('Bu kayıt takvimden silinsin mi?')) { b.disabled = false; return; }
      is = sec(sb.from('takvim_olaylari').delete().eq('id', id).select('id'));
      mesaj = 'Silindi; plan yeniden hesaplandı ✓';
    } else if (a === 'excel-aktar') {
      var secilenler = (S.excelOniz || []).filter(function (x) { return x.secili && x.ad_soyad.length >= 2; });
      if (!secilenler.length) { alert('Aktarılacak en az bir öğrenci seç.'); b.disabled = false; return; }
      var kodlar = sonrakiKodlar(secilenler.length);
      var ekSatirlar = secilenler.map(function (r, idx) {
        var obj = { sube_id: S.sube, etiket: kodlar[idx], gorunen_ad: r.ad_soyad.slice(0, 24) };
        if (V.ogrDetayVar !== false) {
          obj.ad_soyad = r.ad_soyad;
          obj.dogum_tarihi = r.dogum_tarihi || null;
          obj.veli_telefon = r.veli_telefon || null;
          obj.onceki_bilgiler = r.onceki_bilgiler || null;
          obj.yarismalar = r.yarismalar || null;
        }
        return obj;
      });
      is = sec(sb.from('ogrenciler').insert(ekSatirlar).select('id')).then(function () {
        S.excelOniz = null; S.excelHata = '';
      });
      mesaj = ekSatirlar.length + ' öğrenci Excel’den eklendi ✓';
    } else if (a === 'ogr-ekle-tam') {
      var adSoy = (document.getElementById('ogr-adsoyad').value || '').trim();
      var dogum = (document.getElementById('ogr-dogum').value || '').trim();
      var tel = (document.getElementById('ogr-tel').value || '').trim();
      var onceki = (document.getElementById('ogr-onceki').value || '').trim();
      var yarisma = (document.getElementById('ogr-yarisma').value || '').trim();
      if (adSoy.length < 2 || adSoy.length > 80) { alert('Öğrencinin adını ve soyadını yaz (en az 2 karakter).'); b.disabled = false; return; }
      if (tel && (tel.length < 7 || tel.length > 25)) { alert('Veli telefon numarası 7–25 karakter olmalıdır.'); b.disabled = false; return; }
      var epY = document.getElementById('ogr-eposta'), eposta = epY ? epY.value.trim() : '';
      if (eposta && !EPOSTA_RE.test(eposta)) { alert('Veli e-posta adresini kontrol et (ör. ornek@eposta.com).'); b.disabled = false; return; }
      var yeniOgr = {
        sube_id: S.sube,
        etiket: sonrakiKodlar(1)[0],
        ad_soyad: adSoy,
        gorunen_ad: adSoy.slice(0, 24),
        dogum_tarihi: dogum || null,
        veli_telefon: tel || null,
        onceki_bilgiler: onceki || null,
        yarismalar: yarisma || null
      };
      if (epY) yeniOgr.veli_eposta = eposta || null;
      is = sec(sb.from('ogrenciler').insert([yeniOgr]).select('id'));
      mesaj = adSoy + ' eklendi ✓';
    } else if (a === 'ogr-ekle-toplu' || a === 'ogr-ekle') {
      var kip = a === 'ogr-ekle-toplu' ? 'kod' : (kok.querySelector('input[name=kip]:checked') || {}).value, rows;
      if (kip === 'bas') {
        var e2 = document.getElementById('ogr-bas').value.trim().toLocaleUpperCase('tr-TR');
        if (!ETIKET_RE.test(e2)) { alert('Baş harfleri en çok 8 karakterle yaz, örnek: A.Y.'); b.disabled = false; return; }
        rows = [{ sube_id: S.sube, etiket: e2 }];
      } else {
        var n = Math.max(1, Math.min(40, parseInt(document.getElementById('ogr-sayi').value, 10) || 1));
        rows = sonrakiKodlar(n).map(function (k) { return { sube_id: S.sube, etiket: k }; });
      }
      is = sec(sb.from('ogrenciler').insert(rows).select('id'));
    } else if (a === 'ogr-kaydet') {
      var inp = kok.querySelector('input[data-etiket="' + id + '"]'), v = inp.value.trim().toLocaleUpperCase('tr-TR');
      if (!ETIKET_RE.test(v)) { alert('Kod en çok 8 karakter olmalı: büyük harf, rakam, nokta.'); b.disabled = false; return; }
      var upd = { etiket: v };
      var adEl = kok.querySelector('input[data-adsoyad="' + id + '"]');
      var pinEl = kok.querySelector('input[data-pin="' + id + '"]');
      var dgEl = kok.querySelector('input[data-dogum="' + id + '"]');
      var tlEl = kok.querySelector('input[data-tel="' + id + '"]');
      var epEl = kok.querySelector('input[data-eposta="' + id + '"]');
      var onEl = kok.querySelector('input[data-onceki="' + id + '"]');
      var yrEl = kok.querySelector('input[data-yarisma="' + id + '"]');
      if (adEl) {
        var av = adEl.value.trim();
        if (av && (av.length < 2 || av.length > 80)) { alert('Ad Soyad 2–80 karakter olmalıdır.'); b.disabled = false; return; }
        if (V.ogrDetayVar !== false) upd.ad_soyad = av || null;
        upd.gorunen_ad = av ? av.slice(0, 24) : null;
      }
      if (pinEl) {
        var pv = pinEl.value.trim();
        if (!/^[0-9]{4}$/.test(pv)) { alert('PIN kodu tam 4 rakamdan oluşmalıdır (ör. 4821).'); b.disabled = false; return; }
        upd.pin = pv;
      }
      if (V.ogrDetayVar !== false) {
        if (dgEl) upd.dogum_tarihi = dgEl.value.trim() || null;
        if (tlEl) {
          var tv = tlEl.value.trim();
          if (tv && (tv.length < 7 || tv.length > 25)) { alert('Veli telefon numarası 7–25 karakter olmalıdır.'); b.disabled = false; return; }
          upd.veli_telefon = tv || null;
        }
        if (epEl) {
          var ev = epEl.value.trim();
          if (ev && !EPOSTA_RE.test(ev)) { alert('Veli e-posta adresini kontrol et (ör. ornek@eposta.com).'); b.disabled = false; return; }
          upd.veli_eposta = ev || null;
        }
        if (onEl) upd.onceki_bilgiler = onEl.value.trim() || null;
        if (yrEl) upd.yarismalar = yrEl.value.trim() || null;
      }
      var scK = kok.querySelector('input[data-sc-k="' + id + '"]');
      var scS = kok.querySelector('input[data-sc-s="' + id + '"]');
      var tkT = kok.querySelector('input[data-tk-t="' + id + '"]');
      var tkE = kok.querySelector('input[data-tk-e="' + id + '"]');
      var tkS = kok.querySelector('input[data-tk-s="' + id + '"]');
      is = sec(sb.from('ogrenciler').update(upd).eq('id', id).select('id')).then(function () {
        if (V.hesapVar && (scK || scS || tkT || tkE || tkS)) {
          var hPayload = {
            ogrenci_id: id,
            scratch_kullanici: scK ? (scK.value.trim() || null) : null,
            scratch_sifre: scS ? (scS.value.trim() || null) : null,
            tinkercad_takma_ad: tkT ? (tkT.value.trim() || null) : null,
            tinkercad_eposta: tkE ? (tkE.value.trim() || null) : null,
            tinkercad_sifre: tkS ? (tkS.value.trim() || null) : null,
            guncelleme: new Date().toISOString()
          };
          return sec(sb.from('ogrenci_hesaplari').upsert(hPayload, { onConflict: 'ogrenci_id' }).select('ogrenci_id'));
        }
      }).then(function () { S.duzenOgr = null; });
      mesaj = 'Öğrenci bilgileri güncellendi ✓';
    } else if (a === 'ogr-cikar' || a === 'ogr-geri') {
      is = sec(sb.from('ogrenciler').update({ aktif: a === 'ogr-geri' }).eq('id', id).select('id'));
    } else if (a === 'yok-kaydet') {
      var ogr = subeOgr(true), eksik = [];
      var kay = ogr.map(function (o) {
        var r = kok.querySelector('input[name="y-' + o.id + '"]:checked');
        if (!r) eksik.push(o.etiket);
        var kt = kok.querySelector('select[data-katilim="' + o.id + '"]').value;
        return { ogrenci_id: o.id, durum: r ? r.value : null, katilim: kt ? parseInt(kt, 10) : null };
      });
      if (eksik.length) { alert('Şu öğrencilerin durumunu seç: ' + eksik.join(', ')); b.disabled = false; return; }
      is = sec(sb.from('yoklamalar').upsert({ sube_id: S.sube, tarih: S.tarih, oturum_id: S.konu || null }, { onConflict: V.s24 ? 'sube_id,tarih,oturum_id' : 'sube_id,tarih' }).select('id'))
        .then(function (r) {
          var yid = r[0].id;
          return sec(sb.from('yoklama_kayit').upsert(kay.map(function (k) { k.yoklama_id = yid; return k; }), { onConflict: 'yoklama_id,ogrenci_id' }).select('ogrenci_id'));
        });
    } else if (a === 'yok-sil') {
      var sy = S.yoklama, syo = sy && V.oturumlar.find(function (x) { return x.id === sy.oturum_id; });
      if (!sy) { b.disabled = false; return; }
      if (!confirm(trTarih(sy.tarih) + (syo ? ' · Oturum ' + syo.no : '') + ' ders kaydı (yoklama) silinsin mi?\n\nŞubenin oturumu geri alınmaz; gerekirse Şube ayarlarından değiştir.')) { b.disabled = false; return; }
      is = sec(sb.from('yoklamalar').delete().eq('id', sy.id).select('id'));
      mesaj = 'Ders kaydı silindi';
    } else if (a === 'bitti-kaydet') {
      var beksik = [], bkayit = [], bkaz = [];
      if (daYetki(P, 'yoklama_al')) bkayit = formKayit(beksik);
      if (!S.tarih) { alert('Önce dersin yapıldığı tarihi seç.'); b.disabled = false; return; }
      var eskiK = tarihKaydi(S.tarih);
      if (!V.s24 && eskiK && eskiK.oturum_id && eskiK.oturum_id !== S.konu) {
        var eo = V.oturumlar.find(function (x) { return x.id === eskiK.oturum_id; });
        if (!confirm(trTarih(S.tarih) + ' tarihinde ' + (eo ? 'Oturum ' + eo.no : 'başka bir oturum') + ' yoklaması kayıtlı. Bu kayıt seçtiğin oturumla değiştirilsin mi?\n\nYeni bir ders kaydı için "İptal"e basıp tarihi değiştir.')) { b.disabled = false; return; }
      }
      if (beksik.length) { alert('Şu öğrencilerin yoklamasını seç: ' + beksik.join(', ')); b.disabled = false; return; }
      bkaz = formKazanim();
      if (!bkayit.length && !bkaz.length) { alert('Kaydedilecek bir şey yok.'); b.disabled = false; return; }
      is = sb.rpc('ders_bitti', { p_sube: S.sube, p_tarih: S.tarih, p_oturum: S.konu || null, p_kayit: bkayit, p_kazanim: bkaz, p_islendi: false })
        .then(function (r) { if (r.error) throw r.error; });
      mesaj = bkayit.length ? 'Yoklama kaydedildi' : 'Kaydedildi';
    } else if (a === 'konu-islendi') {
      var iy = V.yoklamalar.find(function (x) { return x.id === id; }), ik = document.getElementById('isl-konu');
      var io = (iy && iy.oturum_id) || (ik ? ik.value : S.konu), ieksik = [], acik = iy && S.yoklama && S.yoklama.id === iy.id;
      if (!io) { alert('Önce işlediğin konuyu seç.'); b.disabled = false; return; }
      var ikaz = acik || !iy ? formKazanim() : [];
      var ikay = acik ? formKayit(ieksik) : []; // açık kayıtta ekrandaki son işaretler de kaydedilir
      if (ieksik.length) { alert('Şu öğrencilerin yoklamasını seç: ' + ieksik.join(', ')); b.disabled = false; return; }
      is = Promise.resolve(iy && (!acik || !iy.oturum_id || !ikay.length)
        ? sec(sb.from('yoklamalar').update({ oturum_id: io, islendi: true }).eq('id', iy.id).select('id')).then(function (r) { if (!r.length) throw new Error('Bu ders kaydını değiştirme yetkin yok.'); }) : null)
        .then(function () { return sb.rpc('ders_bitti', { p_sube: S.sube, p_tarih: iy ? iy.tarih : S.tarih, p_oturum: io, p_kayit: ikay, p_kazanim: ikaz, p_islendi: true }); })
        .then(function (r) {
          if (r.error) throw r.error;
          mesaj = 'Konu işlendi' + (r.data && r.data.ilerledi ? ' · şube Oturum ' + r.data.sonraki_no + ' konusuna geçti' : '');
          S.konu = acik || !iy ? io : ''; // başka günün kaydı işaretlendiyse yeni konu açılır
        });
    } else if (a === 'sunum-yukle') {
      var dosya = (document.getElementById('sn-dosya').files || [])[0], bas = document.getElementById('sn-baslik').value.trim();
      var sorun = sunumKontrol(dosya);
      if (!sorun && bas.length < 2) bas = dosya.name.replace(/\.pdf$/i, '').slice(0, 120);
      if (sorun) { alert(sorun); b.disabled = false; return; }
      var dr = document.getElementById('sn-durum');
      is = sunumYukle(sb, P.id, { ders_id: sube().ders_id, oturum_id: document.getElementById('sn-oturum').value || null, baslik: bas,
        paylas: document.getElementById('sn-paylas').checked }, dosya, function (m) { if (dr) dr.textContent = m; });
      mesaj = 'Sunum yüklendi';
    } else if (a === 'sunum-paylas') {
      var sp = V.sunumlar.find(function (x) { return x.id === id; });
      is = sec(sb.from('sunumlar').update({ paylas: !sp.paylas }).eq('id', id).select('id'));
    } else if (a === 'sunum-sil') {
      var ss = V.sunumlar.find(function (x) { return x.id === id; });
      if (!confirm('“' + ss.baslik + '” sunumu silinsin mi? Bu geri alınamaz.')) { b.disabled = false; return; }
      is = sunumSil(sb, ss); mesaj = 'Sunum silindi';
    } else if (a === 'kaz-kaydet') {
      var ekle = [], sil = [];
      subeOgr(true).forEach(function (o) {
        var r = kok.querySelector('input[name="k-' + o.id + '"]:checked'), n2 = r ? parseInt(r.value, 10) : 0;
        if (n2) ekle.push({ ogrenci_id: o.id, oturum_id: S.konu, seviye: n2, guncelleme: new Date().toISOString() });
        else if ((S.kaz || {})[o.id]) sil.push(o.id);
      });
      is = Promise.all([
        ekle.length ? sec(sb.from('kazanimlar').upsert(ekle, { onConflict: 'ogrenci_id,oturum_id' }).select('ogrenci_id')) : [],
        sil.length ? sec(sb.from('kazanimlar').delete().eq('oturum_id', S.konu).in('ogrenci_id', sil).select('ogrenci_id')) : []
      ]);
    }
    if (is) is.then(yukle).then(function () {
      var m = document.getElementById('sn-msg'); if (m) { m.textContent = mesaj; m.hidden = false; setTimeout(function () { m.hidden = true; }, 2400); }
      document.dispatchEvent(new Event('sn-kaydedildi')); // pencerede açıksa üst sayfa yenilenir (js/konu-is.js)
    }).catch(function (er) { b.disabled = false; hata(er); });
  });
}

/* ====================================================== RAPORLAR */
function initRapor() {
  var kok = document.getElementById('rp'), yuk = document.getElementById('rp-yuk');
  if (!daAcik()) { yuk.textContent = 'Öğretmen girişi henüz kurulmadı.'; return; }
  var sb, P, GERCEK, V = {}, F = { kurum: '', ogretmen: '', ders: '', sube: '' }, oniz = '', genis = false;
  try { F.kurum = new URLSearchParams(location.search).get('kurum') || ''; } catch (e) {}

  function sec(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function parca(ids, fn) { // uzun listeleri parça parça getir
    var p = [], i;
    for (i = 0; i < ids.length; i += 150) p.push(fn(ids.slice(i, i + 150)));
    return Promise.all(p).then(function (a) { return [].concat.apply([], a); });
  }

  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=rapor.html'); return; }
    if (!r.profil) { yuk.textContent = 'Profilin bulunamadı.'; return; }
    GERCEK = r.profil;
    P = daOnizProfil(r.profil) || daRolProfil(r.profil);
    oniz = P._oniz || '';
    genis = daHerhangi(P, ['zumre_gor', 'tum_gor', 'kurum_gor']);
    if (!daHerhangi(P, ['rapor_kendi', 'zumre_gor', 'tum_gor', 'kurum_gor'])) {
      kok.innerHTML = (oniz ? onizBanner(oniz) : '') + '<section class="pkart"><h2>Raporlar</h2><p class="note">Bu sayfayı onaylı öğretmenler görür.</p><a class="btn" href="panel.html">Panele dön</a></section>';
      yuk.hidden = true; kok.hidden = false; return;
    }
    return yukle();
  }).catch(function (e) { yuk.textContent = hataMetni(e); });

  function yukle() {
    return Promise.all([
      sec(sb.from('dersler').select('id, kod, ad, sinif, renk, zumre_id').order('sira')),
      sec(sb.from('oturumlar').select('id, ders_id, no, baslik').order('no')),
      sec(sb.from('subeler').select('id, ders_id, ogretmen_id, ad, guncel_oturum_id, baslangic, kurum_id').order('ad')),
      sec(sb.from('profiller').select('id, ad_soyad, eposta')),
      sec(sb.from('kurumlar').select('id, ad').order('ad')).catch(function () { return []; }),
      sec(sb.from('kurum_uyeleri').select('kurum_id, gorev').eq('kisi_id', GERCEK.id).eq('gorev', 'yonetici')).catch(function () { return []; }),
      daKurumGetir(P)
    ]).then(function (a) {
      a[2] = daKurumSuz(a[6], P, a[2]); // öğretmende sol menüdeki kurum (50)
      V.kurumSec = a[6].id;
      V.dersler = a[0]; V.oturumlar = a[1]; V.kisiler = a[3]; V.kurumlar = a[4];
      var yk = oniz && daYetki(GERCEK, 'yetki_yonet') ? V.kurumlar.map(function (k) { return k.id; }) : a[5].map(function (u) { return u.kurum_id; });
      var subeler = a[2].filter(function (s) { return s.ders_id && s.ogretmen_id; }); // atanmamış şube raporda yok
      // Önizlemede o yetkilerin göreceği kadarını bırak (veritabanı kuralıyla aynı mantık)
      if (oniz && !daYetki(P, 'tum_gor')) subeler = subeler.filter(function (s) {
        return s.ogretmen_id === P.id || (daYetki(P, 'zumre_gor') && ders(s.ders_id).zumre_id === P.zumre_id)
          || (daYetki(P, 'kurum_gor') && yk.indexOf(s.kurum_id) >= 0);
      });
      V.subeler = subeler;
      if (F.kurum && !subeler.some(function (s) { return s.kurum_id === F.kurum; })) F.kurum = '';
      var eksik = [];
      subeler.forEach(function (s) {
        if (eksik.indexOf(s.ogretmen_id) < 0 && !V.kisiler.some(function (k) { return k.id === s.ogretmen_id; })) eksik.push(s.ogretmen_id);
      });
      var adlar = eksik.length ? sb.rpc('kisi_adlari', { p_ids: eksik }).then(function (r) {
        (r.data || []).forEach(function (x) { V.kisiler.push({ id: x.id, ad_soyad: x.ad_soyad, eposta: '' }); });
      }, function () {}) : null;
      var sIds = subeler.map(function (s) { return s.id; });
      return Promise.all([
        adlar,
        parca(sIds, function (p) {
          return sec(sb.from('ogrenciler').select('id, sube_id, etiket, gorunen_ad, ad_soyad, dogum_tarihi, veli_telefon, onceki_bilgiler, yarismalar, aktif').in('sube_id', p))
            .catch(function () {
              return sec(sb.from('ogrenciler').select('id, sube_id, etiket, gorunen_ad, aktif').in('sube_id', p))
                .catch(function () { return sec(sb.from('ogrenciler').select('id, sube_id, etiket, aktif').in('sube_id', p)); });
            });
        }),
        parca(sIds, function (p) { return sec(sb.from('yoklamalar').select('id, sube_id, tarih').in('sube_id', p)); }),
        parca(sIds, function (p) {
          return sec(sb.from('ogrenci_projeleri').select('id, ogrenci_id, sube_id, oturum_id, rozet').in('sube_id', p)).catch(function () { return []; });
        }),
        parca(sIds, function (p) {
          return sec(sb.from('proje_ortaklari').select('id, proje_id, ogrenci_id, durum').in('sube_id', p)).catch(function () { return []; }); // 37
        })
      ]);
    }).then(function (a) {
      V.ogrenciler = a[1]; V.yoklamalar = a[2]; V.projeler = a[3] || []; V.ortaklar = ortakHarita(a[4]);
      var yIds = V.yoklamalar.map(function (y) { return y.id; }), oIds = V.ogrenciler.map(function (o) { return o.id; });
      return Promise.all([
        parca(yIds, function (p) { return sec(sb.from('yoklama_kayit').select('yoklama_id, ogrenci_id, durum, katilim').in('yoklama_id', p)); }),
        parca(oIds, function (p) { return sec(sb.from('kazanimlar').select('ogrenci_id, oturum_id, seviye').in('ogrenci_id', p)); })
      ]);
    }).then(function (a) {
      V.kayit = a[0]; V.kaz = a[1];
      return daTakvim(sb, V.subeler.map(function (s) { return s.id; })).then(function (T) { V.takvim = T || {}; ciz(); });
    });
  }

  function ders(id) { return V.dersler.find(function (d) { return d.id === id; }) || { ad: '?', sinif: '', zumre_id: null }; }
  function kisiAd(id) { var k = V.kisiler.find(function (x) { return x.id === id; }); return k ? (k.ad_soyad || k.eposta) : '—'; }
  function kurumAd(id) { var k = (V.kurumlar || []).find(function (x) { return x.id === id; }); return k ? k.ad : ''; }
  function cokKurum() { var l = []; V.subeler.forEach(function (s) { if (s.kurum_id && l.indexOf(s.kurum_id) < 0) l.push(s.kurum_id); }); return l; }
  function subeEk(s) { return cokKurum().length > 1 && !F.kurum && kurumAd(s.kurum_id) ? ' <small>' + hx(kurumAd(s.kurum_id)) + '</small>' : ''; }
  function gorunurSube() {
    return V.subeler.filter(function (s) {
      return (!F.kurum || s.kurum_id === F.kurum) && (!F.ogretmen || s.ogretmen_id === F.ogretmen) && (!F.ders || s.ders_id === F.ders) && (!F.sube || s.id === F.sube);
    });
  }

  function hesapla(subeler) {
    var sIds = {}, oSube = {}, ySube = {}, R = { ogr: 0, gun: 0, var: 0, isaret: 0, katT: 0, katN: 0, bil: 0, deg: 0, prj: 0, tarih: {}, konu: {}, ogrenci: {} };
    subeler.forEach(function (s) { sIds[s.id] = 1; });
    V.ogrenciler.forEach(function (o) {
      if (!sIds[o.sube_id]) return;
      oSube[o.id] = o.sube_id; if (o.aktif) R.ogr++;
      R.ogrenci[o.id] = { o: o, var: 0, isaret: 0, katT: 0, katN: 0, bil: 0, kis: 0, hen: 0, deg: 0, prj: 0, rozet: 0, konular: [] };
    });
    V.yoklamalar.forEach(function (y) { if (sIds[y.sube_id]) { ySube[y.id] = y; R.gun++; } });
    V.kayit.forEach(function (k) {
      var y = ySube[k.yoklama_id]; if (!y || !R.ogrenci[k.ogrenci_id]) return;
      var g = R.ogrenci[k.ogrenci_id], geldi = k.durum === 'var' || k.durum === 'gec';
      var t = R.tarih[y.tarih] || (R.tarih[y.tarih] = { var: 0, isaret: 0 });
      t.isaret++; g.isaret++; R.isaret++;
      if (geldi) { t.var++; g.var++; R.var++; }
      if (k.katilim) { g.katT += k.katilim; g.katN++; R.katT += k.katilim; R.katN++; }
    });
    V.kaz.forEach(function (k) {
      var g = R.ogrenci[k.ogrenci_id]; if (!g) return;
      var c = R.konu[k.oturum_id] || (R.konu[k.oturum_id] = { 1: 0, 2: 0, 3: 0 });
      c[k.seviye]++; g.deg++; R.deg++;
      if (k.seviye === 3) { g.bil++; R.bil++; }
      else if (k.seviye === 2) { g.kis++; }
      else { g.hen++; }
      g.konular.push({ oturum_id: k.oturum_id, seviye: k.seviye });
    });
    (V.projeler || []).forEach(function (p) {
      var g = R.ogrenci[p.ogrenci_id]; if (!g) return;
      g.prj++; R.prj++;
      if (p.rozet) g.rozet++;
      var h = R.ogrenci[ortagi(V.ortaklar, p.id)]; // onaylı ortak: onun karnesinde de sayılır, toplamda tek proje
      if (h) { h.prj++; if (p.rozet) h.rozet++; }
    });
    return R;
  }

  function cubukTarih(R) {
    var t = Object.keys(R.tarih).sort().slice(-16);
    if (!t.length) return '<p class="pbos">Henüz yoklama alınmadı.</p>';
    var W = 640, H = 200, pad = 28, bw = Math.min(46, (W - pad) / t.length - 8);
    var bar = t.map(function (d, i) {
      var v = R.tarih[d], p = yuzde(v.var, v.isaret) || 0, h = Math.round((H - 50) * p / 100);
      var x = pad + i * ((W - pad) / t.length) + 4, y = H - 26 - h;
      return '<g><rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="4" fill="' + (p < 70 ? '#c9822b' : '#0b4f8c') + '"><title>' +
        trTarih(d) + ': ' + v.var + '/' + v.isaret + ' geldi</title></rect>' +
        '<text x="' + (x + bw / 2) + '" y="' + (y - 5) + '" text-anchor="middle" class="sv">' + p + '%</text>' +
        '<text x="' + (x + bw / 2) + '" y="' + (H - 9) + '" text-anchor="middle" class="sl">' + trTarih(d).slice(0, 5) + '</text></g>';
    }).join('');
    return '<svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Derslere göre katılım oranı">' +
      '<line x1="' + pad + '" x2="' + W + '" y1="' + (H - 26) + '" y2="' + (H - 26) + '" stroke="#d6d2c8"/>' + bar + '</svg>' +
      '<p class="note">Her çubuk bir ders günü: o gün gelen öğrencilerin oranı. 70%’in altı turuncu.</p>';
  }

  function cubukKonu(R, subeler) {
    var dIds = {}; subeler.forEach(function (s) { dIds[s.ders_id] = 1; });
    var konu = V.oturumlar.filter(function (o) { return dIds[o.ders_id] && R.konu[o.id]; });
    if (!konu.length) return '<p class="pbos">Henüz konu kazanımı işaretlenmedi.</p>';
    return '<div class="yatay">' + konu.map(function (o) {
      var c = R.konu[o.id], top = c[1] + c[2] + c[3];
      var parca = [[3, '#0f7b4f'], [2, '#c9822b'], [1, '#d9a3a0']].map(function (x) {
        var w = 100 * c[x[0]] / top;
        return w ? '<span style="width:' + w + '%;background:' + x[1] + '" title="' + SEVIYE_AD[x[0]] + ': ' + c[x[0]] + '"></span>' : '';
      }).join('');
      return '<div class="ysat"><div class="yad">' + (Object.keys(dIds).length > 1 ? hx(ders(o.ders_id).ad) + ' · ' : '') + 'Oturum ' + o.no + ': ' + hx(o.baslik) +
        '</div><div class="ybar">' + parca + '</div><div class="ysay">' + c[3] + '/' + top + ' biliyor</div></div>';
    }).join('') + '</div><p class="note"><span class="lj" style="background:#0f7b4f"></span> Biliyor <span class="lj" style="background:#c9822b"></span> Kısmen <span class="lj" style="background:#d9a3a0"></span> Henüz değil</p>';
  }

  /* Şube şu an hangi oturumda, plana göre gecikme */
  function bolumHafta(subeler, genis) {
    var geride = 0;
    var satir = subeler.map(function (s) {
      var k = V.oturumlar.filter(function (o) { return o.ders_id === s.ders_id; });
      var go = k.find(function (o) { return o.id === s.guncel_oturum_id; });
      var plan = daPlanTakvim(V.takvim, s, k.length), gec = go ? daGecikme(plan, go.no) : '';
      var tk = (V.takvim || {})[s.id], kay = tk && !tk.baslangic_yok ? (tk.kayip_liste || []).filter(function (x) { return x.gecti; }) : [];
      if (tk && tk.bu_hafta && tk.bu_hafta.durum === 'tatil') gec = (gec ? gec + ' · ' : '') + 'bu hafta ders yok';
      if (kay.length) gec = (gec || '') + '<br><small>' + kay.length + ' hafta tatil: ' + kay.slice(-2).map(function (x) { return hx(x.neden); }).join(', ') + '</small>';
      if (go && plan && plan - go.no > 0) geride++;
      return '<tr><td><b>' + hx(s.ad) + '</b>' + subeEk(s) + '</td><td>' + hx(ders(s.ders_id).ad) + '</td>' + (genis ? '<td>' + hx(kisiAd(s.ogretmen_id)) + '</td>' : '') +
        '<td>' + (go ? 'Oturum ' + go.no + ' <small>' + hx(go.baslik) + '</small>' : '<span class="pbos">seçilmedi</span>') + '</td><td>' +
        (plan ? 'Oturum ' + plan : '<span class="pbos">başlangıç yok</span>') + '</td><td' + (go && plan && plan - go.no > 0 ? ' class="dusuk"' : '') + '>' + (gec || '—') + '</td></tr>';
    }).join('');
    return '<section class="pkart"><h2>Hangi şube hangi oturumda</h2><p class="note">' +
      (geride ? geride + ' şube plana göre geride. ' : '') + 'Plan akademik takvimden gelir: derse başlama tarihinden itibaren her ders gününe bir oturum düşer; tatil, yağış ve iptal haftaları atlanır.</p>' +
      '<table class="ptab"><tr><th>Şube</th><th>Ders</th>' + (genis ? '<th>Öğretmen</th>' : '') + '<th>Şu an</th><th>Plana göre</th><th>Durum</th></tr>' + satir + '</table></section>';
  }

  function ciz() {
    var h = [], subeler = gorunurSube(), R = hesapla(subeler);
    if (oniz) h.push(onizBanner(oniz));
    var ogrt = [], dersSet = [];
    V.subeler.forEach(function (s) {
      if (ogrt.indexOf(s.ogretmen_id) < 0 && (!F.kurum || s.kurum_id === F.kurum)) ogrt.push(s.ogretmen_id);
      if (dersSet.indexOf(s.ders_id) < 0) dersSet.push(s.ders_id);
    });
    var kl = cokKurum();
    var filtre = (kl.length > 1 ? '<select data-filtre="kurum" aria-label="Kurum"><option value="">Bütün kurumlar</option>' + kl.map(function (id) {
        return '<option value="' + id + '"' + (F.kurum === id ? ' selected' : '') + '>' + hx(kurumAd(id) || '?') + '</option>'; }).join('') + '</select> ' : '') +
      (genis && ogrt.length > 1 ? '<select data-filtre="ogretmen" aria-label="Öğretmen"><option value="">Bütün öğretmenler</option>' + ogrt.map(function (id) {
        return '<option value="' + id + '"' + (F.ogretmen === id ? ' selected' : '') + '>' + hx(kisiAd(id)) + '</option>'; }).join('') + '</select> ' : '') +
      '<select data-filtre="ders" aria-label="Ders"><option value="">Bütün dersler</option>' + dersSet.map(function (id) {
        return '<option value="' + id + '"' + (F.ders === id ? ' selected' : '') + '>' + hx(ders(id).ad) + '</option>'; }).join('') + '</select> ' +
      '<select data-filtre="sube" aria-label="Şube"><option value="">Bütün şubeler</option>' + V.subeler.filter(function (s) {
        return (!F.kurum || s.kurum_id === F.kurum) && (!F.ogretmen || s.ogretmen_id === F.ogretmen) && (!F.ders || s.ders_id === F.ders); }).map(function (s) {
        return '<option value="' + s.id + '"' + (F.sube === s.id ? ' selected' : '') + '>' + hx(s.ad) + (genis ? ' · ' + hx(kisiAd(s.ogretmen_id)) : '') + '</option>'; }).join('') + '</select>';

    h.push('<section class="pkart"><div class="pbas"><h1>Raporlar</h1><span style="flex:1"></span>' +
      (daYetki(P, 'sinif_yonet') ? '<a class="btn" href="sinif.html">Sınıflarım</a> ' : '') + '<a class="btn" href="panel.html">Panel</a></div>' +
      (F.kurum ? '<p class="note"><b>' + hx(kurumAd(F.kurum)) + '</b></p>' : '') +
      '<p class="note">' + (genis ? 'Görebildiğin bütün şubelerin katılım, kazanım ve portfolyo karnesi.' : 'Kendi şubelerinin katılım, kazanım ve portfolyo karnesi.') + '</p>' +
      (V.subeler.length ? '<div class="ad-duzen">' + filtre + '</div>' : '') + '</section>');

    if (!V.subeler.length) {
      h.push('<section class="pkart"><p class="pbos">' + (V.kurumSec ? 'Bu kurumda henüz şuben yok. Başka kurumunu sol menüden seçebilirsin.' : 'Henüz şube yok. Öğretmenler “Sınıflarım” sayfasından şube açıp yoklama aldıkça burası dolar.') + '</p></section>');
    } else {
      var kp = yuzde(R.var, R.isaret), bp = yuzde(R.bil, R.deg);
      h.push('<section class="pkart"><div class="psay">' +
        '<div><b>' + subeler.length + '</b>şube</div><div><b>' + R.ogr + '</b>öğrenci</div><div><b>' + R.gun + '</b>ders günü</div>' +
        '<div><b>' + (kp === null ? '—' : kp + '%') + '</b>katılım</div><div><b>' + (bp === null ? '—' : bp + '%') + '</b>“biliyor” oranı</div>' +
        '<div><b>' + R.prj + '</b>portfolyo projesi</div></div></section>');
      h.push(bolumHafta(subeler, genis));
      h.push('<section class="pkart"><h2>Derslere katılım</h2>' + cubukTarih(R) + '</section>');
      h.push('<section class="pkart"><h2>Konulara göre kazanım</h2>' + cubukKonu(R, subeler) + '</section>');

      if (subeler.length > 1) {
        var ss = subeler.map(function (s) {
          var r = hesapla([s]), k = yuzde(r.var, r.isaret), b = yuzde(r.bil, r.deg);
          return '<tr><td><b>' + hx(s.ad) + '</b>' + subeEk(s) + '</td><td>' + hx(ders(s.ders_id).ad) + '</td>' + (genis ? '<td>' + hx(kisiAd(s.ogretmen_id)) + '</td>' : '') +
            '<td>' + r.ogr + '</td><td>' + r.gun + '</td><td' + (k !== null && k < 70 ? ' class="dusuk"' : '') + '>' + (k === null ? '—' : k + '%') +
            '</td><td>' + (b === null ? '—' : b + '%') + '</td><td>' + r.prj + '</td></tr>';
        }).join('');
        h.push('<section class="pkart"><h2>Şubeler</h2><table class="ptab"><tr><th>Şube</th><th>Ders</th>' + (genis ? '<th>Öğretmen</th>' : '') +
          '<th>Öğrenci</th><th>Ders günü</th><th>Katılım</th><th>Biliyor</th><th>Proje</th></tr>' + ss + '</table></section>');
      }

      var oMap = {}; V.oturumlar.forEach(function (o) { oMap[o.id] = o; });
      var sMap = {}; subeler.forEach(function (s) { sMap[s.id] = s; });
      var os = Object.keys(R.ogrenci).map(function (id) { return R.ogrenci[id]; }).sort(function (a, b) {
        return ogrTamAd(a.o).localeCompare(ogrTamAd(b.o), 'tr');
      }).map(function (g) {
        var k = yuzde(g.var, g.isaret);
        var hak = g.deg ? Math.round(100 * (g.bil + g.kis * 0.5) / g.deg) : null;
        var yas = yasHesapla(g.o.dogum_tarihi);
        var telClean = (g.o.veli_telefon || '').replace(/[^0-9+]/g, '');
        var profilEk = [];
        if (yas !== null) profilEk.push(yas + ' yaş');
        if (g.o.veli_telefon) profilEk.push('<a href="tel:' + hx(telClean) + '" style="color:var(--marka-y);text-decoration:none">' + daSg('telefon') + hx(g.o.veli_telefon) + '</a>');
        if (g.o.veli_eposta) profilEk.push('<a href="mailto:' + hx(g.o.veli_eposta) + '" style="color:var(--marka-y);text-decoration:none">' + hx(g.o.veli_eposta) + '</a>');
        var metaEk = '';
        if (g.o.onceki_bilgiler) metaEk += '<div class="ogr-meta"><b>Ön bilgi:</b> ' + hx(g.o.onceki_bilgiler) + '</div>';
        if (g.o.yarismalar) metaEk += '<div class="ogr-meta"><b>' + daSg('kupa') + 'Yarışma:</b> ' + hx(g.o.yarismalar) + '</div>';
        var detay = g.konular.length
          ? '<details style="margin-top:4px"><summary style="cursor:pointer;font-size:12.5px;color:var(--marka-y)">Konu detayı (' + g.deg + ')</summary><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' +
            g.konular.slice().sort(function (a, b) { return ((oMap[a.oturum_id] || {}).no || 0) - ((oMap[b.oturum_id] || {}).no || 0); }).map(function (x) {
              var ot = oMap[x.oturum_id];
              var rc = x.seviye === 3 ? 'ok' : x.seviye === 2 ? 'bek' : 'red';
              return '<span class="rozet ' + rc + '" style="font-size:11.5px">O' + (ot ? ot.no : '?') + ': ' + SEVIYE_AD[x.seviye] + '</span>';
            }).join('') + '</div></details>'
          : '';
        return '<tr' + (g.o.aktif ? '' : ' class="pasif"') + '>' +
          '<td><b>' + hx(ogrAd(g.o)) + '</b>' + (subeler.length > 1 && sMap[g.o.sube_id] ? ' <small>· ' + hx(sMap[g.o.sube_id].ad) + '</small>' : '') +
          (profilEk.length ? '<div style="font-size:12.5px;color:var(--mut,#667);margin-top:2px">' + profilEk.join(' · ') + '</div>' : '') +
          metaEk + detay + '</td>' +
          '<td' + (k !== null && k < 70 ? ' class="dusuk"' : '') + '>' + (k === null ? '—' : '<b>' + k + '%</b> <small>(' + g.var + '/' + g.isaret + ')</small>') + '</td>' +
          '<td>' + (hak === null ? '—' : '<b>' + hak + '%</b> <small>(' + g.bil + ' biliyor · ' + g.kis + ' kısmen)</small>') + '</td>' +
          '<td>' + (g.katN ? KATILIM_AD[Math.round(g.katT / g.katN)] : '—') + '</td>' +
          '<td>' + (g.prj ? '<b>' + g.prj + '</b> proje' + (g.rozet ? ' <small>★' + g.rozet + '</small>' : '') : '—') + '</td></tr>';
      }).join('');
      h.push('<section class="pkart"><h2>Öğrenci Bazlı Karne (Katılım % · Konu Hakimiyeti % · Portfolyo)</h2>' + (os
        ? '<div style="overflow-x:auto"><table class="ptab"><tr><th>Öğrenci</th><th>Derse Katılım %</th><th>Konu Hakimiyeti %</th><th>Katılım Düzeyi</th><th>Portfolyo</th></tr>' + os + '</table></div>' +
          '<p class="note">Gelme oranı %70’in altındaki öğrenciler turuncu işaretlenir. Her öğrencinin altındaki “Konu detayı”ndan hangi oturumları bildiğini tek tek görebilirsin.</p>'
        : '<p class="pbos">Bu seçimde öğrenci yok.</p>') + '</section>');
    }
    kok.innerHTML = h.join('');
    if (oniz) onizKilit(kok);
    yuk.hidden = true; kok.hidden = false;
  }

  kok.addEventListener('change', function (e) {
    var t = e.target, f = t.dataset.filtre;
    if (!f) return;
    F[f] = t.value;
    if (f === 'kurum') F.ogretmen = '';
    if (f !== 'sube') F.sube = '';
    ciz();
  });
}
