/* Ders Atölyesi · Konu sınavı (SQL 28, sinav.html)
   Kahoot gibi: her soru 30 sn, dört renkli şık, hızlı doğruya çok puan (500-1000), her sorudan sonra doğru mu ve neden.
   - Öğrenci (da_ogr_token): ogr_sinav_durum / basla / soru / cevap. Cevap anahtarı sayfaya hiç gelmez; doğru şık
     yalnız öğrenci cevapladıktan sonra o soru için sunucudan döner. Süre ve puan sunucuda ölçülür.
   - Öğretmen (girişli personel): ogt_sinav_onizle ile soruları ve cevapları alır, aynı ekranda dener ya da tahtada
     sınıfça oynatır; hiçbir şey kaydedilmez.
   - Rapor yardımcıları: daSinavRapor (Sınıflarım, Ders takibi), daSinavOgrenciKart (portfolyo), daSinavOgrenciRapor.
   Konu başlığı ve konu sayfası adresi anlama.json'dan okunur. */

(function () {
  var RENK = [['k-kirmizi', '▲'], ['k-mavi', '◆'], ['k-sari', '●'], ['k-yesil', '■']];
  function hx(s) { return typeof daHx === 'function' ? daHx(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hataYaz(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function yok(e) { return e && (e.code === 'PGRST202' || /Could not find the function/i.test(e.message || '')); }
  function tokenAl() { try { return localStorage.getItem('da_ogr_token') || ''; } catch (e) { return ''; } }
  function bant(y) { return y == null ? 'bos' : y >= 80 ? 'ok' : y >= 50 ? 'bek' : 'zor'; }
  function yuzde(y) { return y == null ? '—' : '%' + y; }

  var IC_P = null;
  function icerik() {
    if (IC_P) return IC_P;
    var kok = typeof daKok === 'function' ? daKok() : '';
    IC_P = fetch(kok + 'anlama.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (ic) {
      // panelden eklenen derslerin konuları (48) dosyada yok, veritabanından eklenir
      if (typeof daAcik !== 'function' || !daAcik() || typeof daSayfa !== 'function') return ic;
      return daSupa().then(function (sb) { return sb.from('oturumlar').select('kod, no, baslik').like('kod', 'ozel%'); }).then(function (r) {
        (r.data || []).forEach(function (o) { ic[o.kod] = { no: o.no, baslik: o.baslik, url: daSayfa(o.kod), parcalar: [{}] }; });
        return ic;
      }).catch(function () { return ic; });
    });
    return IC_P;
  }
  window.daSinavIcerik = icerik;
  function sinavUrl(kod) { return 'sinav.html?k=' + encodeURIComponent(kod); }
  window.daSinavUrl = sinavUrl;

  /* ============================================================ SINAV SAYFASI */
  window.daSinavSayfa = function () {
    var kok = document.getElementById('sinav-kok');
    if (!kok) return;
    var kod = new URLSearchParams(location.search).get('k') || '';
    var S = { kod: kod, ic: null, kim: '', tok: tokenAl(), sb: null, durum: null, deneme: null, soru: null, cevap: null,
              mesgul: false, hata: '', ekran: 'yukleniyor', sonuc: null, yanlislar: [], onz: null, onzI: 0, onzPuan: 0, onzDogru: 0, onzSeri: 0,
              bitis: 0, zaman: null, gonderiliyor: false };

    function konuBaslik() {
      var k = S.ic && S.ic[kod];
      return k ? 'Oturum ' + k.no + ' · ' + k.baslik : (S.durum && S.durum.konu) || kod;
    }
    function konuUrl() {
      var k = S.ic && S.ic[kod];
      return k && k.url ? k.url : daSayfa(kod);
    }
    function kontrolUrl() { var k = S.ic && S.ic[kod]; return k && k.url ? k.url : ''; }

    function zamanDurdur() { if (S.zaman) { clearInterval(S.zaman); S.zaman = null; } }
    function zamanBaslat(ms) {
      zamanDurdur();
      S.bitis = Date.now() + ms;
      S.zaman = setInterval(function () {
        var kalan = Math.max(0, S.bitis - Date.now());
        var el = kok.querySelector('.ks-sure b'), hal = kok.querySelector('.ks-sure');
        if (el) el.textContent = Math.ceil(kalan / 1000);
        if (hal) hal.style.setProperty('--oran', (kalan / (S.sure * 1000)).toFixed(3));
        if (kalan <= 0) { zamanDurdur(); cevapla(null); }
      }, 200);
    }

    /* ---------------- çizim */
    function ciz() {
      var h = '';
      if (S.ekran === 'yukleniyor') h = '<section class="ks-kart"><p class="pbos">Sınav hazırlanıyor…</p></section>';
      else if (S.ekran === 'mesaj') h = '<section class="ks-kart ks-lobi"><h1>Konu sınavı</h1><p class="ks-konu">' + hx(konuBaslik()) + '</p>' + S.mesaj + '</section>';
      else if (S.ekran === 'lobi') h = lobiHtml();
      else if (S.ekran === 'soru') h = soruHtml();
      else if (S.ekran === 'sonuc') h = sonucHtml();
      if (S.hata) h += '<p class="hmsg hata ks-hata">' + hx(S.hata) + '</p>';
      kok.innerHTML = h;
    }

    function lobiHtml() {
      var d = S.durum || {}, onz = S.kim === 'personel';
      var say = onz ? (S.onz.sorular || []).length : d.soru;
      var h = '<section class="ks-kart ks-lobi"><span class="rozet">Konu sınavı · Kahoot gibi</span><h1>' + hx(konuBaslik()) + '</h1>' +
        '<ul class="ks-kural"><li><b>' + say + '</b> soru</li><li>Her soru <b>' + (S.sure || 30) + ' saniye</b></li><li>Hızlı ve doğru cevap daha çok puan</li></ul>';
      if (onz) {
        h += '<p class="note">Öğretmen olarak deniyorsun: bütün sorular sırayla gelir, hiçbir şey kaydedilmez. Tahtada açıp sınıfça da oynatabilirsin; öğrenciler şıkkın rengini söyler, sen tıklarsın.</p>' +
          '<div class="ks-dugmeler"><button type="button" class="btn primary ks-basla" data-is="onz-basla">Denemeye başla</button>' +
          '<button type="button" class="btn" data-is="anahtar">' + (S.anahtar ? 'Cevap anahtarını gizle' : 'Cevap anahtarını göster') + '</button></div>';
        if (S.anahtar) h += '<ol class="ks-anahtar">' + (S.onz.sorular || []).map(function (q) {
          return '<li><b>' + hx(q.soru) + '</b><br><span class="ok">✓ ' + hx(q.siklar[q.dogru]) + '</span>' + (q.aciklama ? ' <small class="note">' + hx(q.aciklama) + '</small>' : '') + '</li>';
        }).join('') + '</ol>';
        return h + '</section>';
      }
      var dn = d.denemeler || [];
      if (dn.length) {
        h += '<div class="ks-onceki"><b>Önceki denemelerin</b>' + dn.map(function (x) {
          return '<span class="ks-dn ' + bant(x.yuzde) + '">' + x.no + '. deneme: ' + x.dogru + '/' + x.toplam + ' doğru · ' + x.puan + ' puan</span>';
        }).join('') + '</div>';
      }
      h += '<p class="note">Acele etme ama çok da bekleme. Soruyu oku, doğru olduğunu düşündüğün renge dokun. Her sorudan sonra doğrusunu ve nedenini göreceksin.</p>';
      h += '<div class="ks-dugmeler"><button type="button" class="btn primary ks-basla" data-is="basla"' + (S.mesgul ? ' disabled' : '') + '>' +
        (d.devam ? 'Kaldığın yerden devam et' : dn.length ? 'Yeniden dene' : 'Sınava başla') + '</button>' +
        '<a class="btn" href="' + hx(konuUrl()) + '">Önce konuya bak</a></div>';
      return h + '</section>';
    }

    function siklarHtml(siklar, cevap) {
      return '<div class="ks-siklar">' + siklar.map(function (s, j) {
        var r = RENK[j % 4], cls = '';
        if (cevap) {
          if (j === cevap.dogru_sik) cls = ' dogru';
          else if (j === cevap.secim) cls = ' yanlis';
          else cls = ' soluk';
        }
        return '<button type="button" class="ks-sik ' + r[0] + cls + '" data-sik="' + j + '"' + (cevap || S.gonderiliyor ? ' disabled' : '') + '>' +
          '<span class="ks-sekil" aria-hidden="true">' + r[1] + '</span><span class="ks-yazi">' + hx(s) + '</span>' +
          (cevap && j === cevap.dogru_sik ? '<span class="ks-isaret">✓</span>' : cevap && j === cevap.secim ? '<span class="ks-isaret">✗</span>' : '') + '</button>';
      }).join('') + '</div>';
    }

    function soruHtml() {
      var q = S.soru, c = S.cevap;
      var h = '<section class="ks-oyun"><div class="ks-ust"><span class="ks-no">Soru ' + q.sira + ' / ' + q.toplam + '</span>' +
        '<span class="ks-sure" style="--oran:' + (c ? 0 : 1) + '"><b>' + (c ? 0 : Math.ceil((q.kalan_ms || 0) / 1000)) + '</b></span>' +
        '<span class="ks-puan">' + (c ? c.toplam_puan : q.puan) + ' puan</span></div>' +
        '<div class="ks-soru"><p>' + hx(q.soru) + '</p><button type="button" class="ks-dinle" data-is="dinle" title="Soruyu sesli oku" aria-label="Soruyu sesli oku">🔊</button></div>' +
        siklarHtml(q.siklar, c);
      if (c) {
        var ok = c.dogru, sure = c.secim == null;
        h += '<div class="ks-geri ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Doğru! +' + c.puan + ' puan' : sure ? 'Süre bitti' : 'Yanlış') + '</b>' +
          (ok && c.seri > 1 ? '<span class="ks-seri">🔥 ' + c.seri + ' doğru üst üste</span>' : '') +
          (c.aciklama ? '<p>' + (ok ? '' : 'Doğrusu: <b>' + hx(q.siklar[c.dogru_sik]) + '</b>. ') + hx(c.aciklama) + '</p>' : (ok ? '' : '<p>Doğrusu: <b>' + hx(q.siklar[c.dogru_sik]) + '</b>.</p>')) +
          '<button type="button" class="btn primary" data-is="sonraki">' + (c.son ? 'Sonucumu gör' : 'Sonraki soru') + '</button></div>';
      }
      return h + '</section>';
    }

    function sonucHtml() {
      var r = S.sonuc, y = r.yuzde, b = bant(y), onz = S.kim === 'personel';
      var mesaj = y >= 80 ? 'Harika! Bu konuyu çok iyi anlamışsın.' : y >= 50 ? 'İyi gidiyorsun. Yanlış yaptığın soruların konusuna bir daha bak.' : 'Bu konuyu birlikte tekrar inceleyelim. Konuya dönüp yanlış yaptığın yerlere bak, sonra yeniden dene.';
      var h = '<section class="ks-kart ks-sonuc ' + b + '"><span class="rozet">' + hx(konuBaslik()) + '</span>' +
        '<div class="ks-buyuk"><b>' + yuzde(y) + '</b><span>' + r.dogru + ' / ' + r.toplam + ' doğru · ' + r.puan + ' puan</span></div>' +
        '<div class="ks-cubuk" aria-label="Konuyu anlama oranı"><i style="width:' + (y || 0) + '%"></i></div>' +
        '<p class="ks-mesaj">' + mesaj + '</p>';
      if (S.yanlislar.length) {
        h += '<div class="ks-yanlis"><b>Tekrar bakman gerekenler</b><ul>' + S.yanlislar.map(function (x) {
          return '<li>' + hx(x.soru) + '<br><span class="ok">Doğrusu: ' + hx(x.dogru) + '</span>' + (x.aciklama ? ' <small class="note">' + hx(x.aciklama) + '</small>' : '') + '</li>';
        }).join('') + '</ul></div>';
      }
      h += '<div class="ks-dugmeler"><a class="btn primary" href="' + hx(konuUrl()) + '">Konuyu tekrar incele</a>' +
        (kontrolUrl() && y < 80 ? '<a class="btn" href="' + hx(kontrolUrl()) + '">Konu kontrolünü aç</a>' : '') +
        '<button type="button" class="btn" data-is="' + (onz ? 'onz-basla' : 'lobi') + '">Yeniden dene</button>' +
        (onz ? '' : '<a class="btn" href="portfolyo.html">Portfolyoma dön</a>') + '</div>';
      if (!onz) h += '<p class="note">Sonucun kaydedildi. Öğretmenin ilk denemene bakarak konuyu ne kadar anladığını görür.</p>';
      else h += '<p class="note">Öğretmen denemesi; kaydedilmedi.</p>';
      return h + '</section>';
    }

    /* ---------------- öğrenci akışı */
    function rpc(ad, a) {
      return S.sb.rpc(ad, a).then(function (r) { if (r.error) throw r.error; return r.data; });
    }
    function durumGetir() {
      return rpc('ogr_sinav_durum', { p_token: S.tok, p_kod: kod }).then(function (d) {
        S.durum = d || {};
        S.sure = d.sure || 30;
        if (d.kapali) { S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Konu sınavı şu an kapalı.</p>'; }
        else if (!d.var) { S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Bu konunun sınavı henüz hazır değil.</p><p><a class="btn" href="' + hx(konuUrl()) + '">Konuya dön</a></p>'; }
        else if (!d.acik) { S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Bu konu şubende henüz işlenmedi. Konu derste işlenince sınavına girebilirsin.</p><p><a class="btn" href="' + hx(konuUrl()) + '">Konuya göz at</a></p>'; }
        else S.ekran = 'lobi';
        ciz();
      });
    }
    function basla() {
      if (S.mesgul) return;
      S.mesgul = true; S.hata = ''; S.yanlislar = []; ciz();
      rpc('ogr_sinav_basla', { p_token: S.tok, p_kod: kod }).then(function (d) {
        S.deneme = d.deneme; S.sure = d.sure || 30; S.mesgul = false;
        return siradaki();
      }).catch(function (e) { S.mesgul = false; S.hata = hataYaz(e); ciz(); });
    }
    function siradaki() {
      S.cevap = null; S.gonderiliyor = false;
      return rpc('ogr_sinav_soru', { p_token: S.tok, p_deneme: S.deneme }).then(function (q) {
        if (q.bitti) { zamanDurdur(); S.sonuc = q; S.ekran = 'sonuc'; ciz(); return; }
        S.soru = q; S.ekran = 'soru'; ciz();
        zamanBaslat(q.kalan_ms || 0);
      }).catch(function (e) { S.hata = hataYaz(e); ciz(); });
    }
    function cevapla(sik) {
      if (S.gonderiliyor || S.cevap || !S.soru) return;
      zamanDurdur();
      if (S.kim === 'personel') return onzCevap(sik);
      S.gonderiliyor = true; ciz();
      rpc('ogr_sinav_cevap', { p_token: S.tok, p_deneme: S.deneme, p_sira: S.soru.sira, p_secim: sik }).then(function (c) {
        S.cevap = c; S.gonderiliyor = false;
        if (!c.dogru) S.yanlislar.push({ soru: S.soru.soru, dogru: S.soru.siklar[c.dogru_sik], aciklama: c.aciklama });
        ciz();
        var b = kok.querySelector('[data-is="sonraki"]'); if (b) b.focus();
      }).catch(function (e) { S.gonderiliyor = false; S.hata = hataYaz(e); ciz(); });
    }

    /* ---------------- öğretmen denemesi (yerel, kaydedilmez) */
    function karistir(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
    function onzBasla() {
      S.onzI = 0; S.onzPuan = 0; S.onzDogru = 0; S.onzSeri = 0; S.yanlislar = []; S.hata = '';
      onzSoru();
    }
    function onzSoru() {
      var L = S.onz.sorular || [];
      if (S.onzI >= L.length) {
        S.sonuc = { dogru: S.onzDogru, toplam: L.length, puan: S.onzPuan, yuzde: L.length ? Math.round(100 * S.onzDogru / L.length) : 0 };
        S.ekran = 'sonuc'; ciz(); return;
      }
      var q = L[S.onzI], diz = karistir(q.siklar.length);
      S.onzDiz = diz; S.onzQ = q;
      S.soru = { sira: S.onzI + 1, toplam: L.length, kalan_ms: S.sure * 1000, puan: S.onzPuan, soru: q.soru, siklar: diz.map(function (i) { return q.siklar[i]; }) };
      S.cevap = null; S.ekran = 'soru'; S.basladiAn = Date.now(); ciz();
      zamanBaslat(S.sure * 1000);
    }
    function onzCevap(sik) {
      var q = S.onzQ, ms = Math.min(S.sure * 1000, Date.now() - S.basladiAn);
      var dogru = sik != null && S.onzDiz[sik] === q.dogru;
      var puan = dogru ? Math.round(1000 * (1 - ms / (S.sure * 1000) / 2)) : 0;
      S.onzPuan += puan; if (dogru) { S.onzDogru++; S.onzSeri++; } else S.onzSeri = 0;
      S.cevap = { dogru: dogru, secim: sik, dogru_sik: S.onzDiz.indexOf(q.dogru), aciklama: q.aciklama, puan: puan, toplam_puan: S.onzPuan, seri: S.onzSeri, son: S.onzI + 1 >= (S.onz.sorular || []).length };
      if (!dogru) S.yanlislar.push({ soru: q.soru, dogru: q.siklar[q.dogru], aciklama: q.aciklama });
      ciz();
    }

    /* ---------------- olaylar */
    kok.addEventListener('click', function (e) {
      var sk = e.target.closest('.ks-sik');
      if (sk && !sk.disabled) { cevapla(+sk.getAttribute('data-sik')); return; }
      var b = e.target.closest('[data-is]');
      if (!b) return;
      var is = b.getAttribute('data-is');
      if (is === 'basla') basla();
      else if (is === 'sonraki') { if (S.kim === 'personel') { S.onzI++; onzSoru(); } else siradaki(); }
      else if (is === 'lobi') { S.ekran = 'yukleniyor'; ciz(); durumGetir().catch(function (er) { S.hata = hataYaz(er); ciz(); }); }
      else if (is === 'onz-basla') onzBasla();
      else if (is === 'anahtar') { S.anahtar = !S.anahtar; ciz(); }
      else if (is === 'dinle' && S.soru && window.speechSynthesis) {
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(S.soru.soru + '. ' + S.soru.siklar.join('. '));
          u.lang = 'tr-TR'; u.rate = 0.95; speechSynthesis.speak(u);
        } catch (er) {}
      }
    });
    document.addEventListener('keydown', function (e) {
      if (S.ekran !== 'soru' || S.cevap || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      var n = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key];
      if (n != null && S.soru && n < S.soru.siklar.length) { e.preventDefault(); cevapla(n); }
    });

    /* ---------------- başlangıç */
    ciz();
    if (!kod) { S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Hangi konunun sınavı olduğu belli değil. Konu sayfasındaki “Konu sınavı” düğmesinden gel.</p>'; ciz(); return; }
    icerik().then(function (ic) {
      S.ic = ic || {};
      if (S.ic[kod]) document.title = 'Konu sınavı · ' + konuBaslik();
      if (!(typeof daAcik === 'function' && daAcik()) || typeof daSupa !== 'function') {
        S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Konu sınavı için sitenin veritabanı bağlantısı gerekiyor.</p>'; ciz(); return;
      }
      return daSupa().then(function (sb) {
        S.sb = sb;
        if (S.tok) { S.kim = 'ogrenci'; return durumGetir(); }
        return (typeof daBen === 'function' ? daBen() : Promise.resolve(null)).then(function (r) {
          if (r && r.ben) {
            S.kim = 'personel';
            return rpc('ogt_sinav_onizle', { p_kod: kod }).then(function (d) {
              S.onz = d || {}; S.sure = d.sure || 30;
              if (!(S.onz.sorular || []).length) { S.ekran = 'mesaj'; S.mesaj = '<p class="pbos">Bu konunun sınav soruları henüz yüklenmedi.</p>'; }
              else S.ekran = 'lobi';
              ciz();
            });
          }
          S.ekran = 'mesaj';
          S.mesaj = '<p class="pbos">Sınava girmek için önce öğrenci girişi yap. Sonucun öğretmenine böyle ulaşır.</p><p><a class="btn primary" href="portfolyo.html">Öğrenci girişi</a></p>';
          ciz();
        });
      });
    }).catch(function (e) {
      S.ekran = 'mesaj';
      S.mesaj = yok(e) ? '<p class="pbos">Konu sınavı veritabanı güncellemesinden (SQL 28) sonra açılır.</p>' : '<p class="hmsg hata">' + hx(hataYaz(e)) + '</p>';
      ciz();
    });
  };

  /* ============================================================ RAPORLAR */
  function konuSirala(a, b) {
    var x = a.kod.split('-')[0], y = b.kod.split('-')[0];
    return x === y ? (a.no || 0) - (b.no || 0) : (x < y ? -1 : 1);
  }

  /* Öğretmen ve yönetici: şubenin konu sınavları. veri ogt_sinav_sube'den, ic anlama.json, hazir ogt_sinav_var'dan (isteğe bağlı). */
  window.daSinavRapor = function (veri, ic, secenek) {
    secenek = secenek || {};
    if (veri && veri.kapali) return '<p class="note">Konu sınavı modülü kapalı. Panel › Modüller’den açılabilir.</p>';
    var O = (veri && veri.ogrenciler) || [], konu = {};
    (veri.islenen || []).forEach(function (kod) {
      if (secenek.hazir && !secenek.hazir[kod]) return;
      var c = ic && ic[kod];
      konu[kod] = { kod: kod, no: c ? c.no : 0, konu: c ? c.baslik : kod, girdi: [], ilkler: [] };
    });
    O.forEach(function (g) {
      (g.sinavlar || []).forEach(function (s) {
        var k = konu[s.kod] || (konu[s.kod] = { kod: s.kod, no: s.no, konu: s.konu, girdi: [], ilkler: [] });
        if (!k.no) { k.no = s.no; k.konu = s.konu; }
        if (s.ilk != null) { k.girdi.push({ ad: g.ad, s: s }); k.ilkler.push(s.ilk); }
      });
    });
    var sorular = {};
    (veri.sorular || []).forEach(function (q) { (sorular[q.kod] || (sorular[q.kod] = [])).push(q); });
    var L = Object.keys(konu).map(function (k) { return konu[k]; }).sort(konuSirala);
    var h = '<p class="note">Öğrenci işlenen her konunun sonunda Kahoot gibi süreli bir sınava girer. <b>Anlama oranı ilk denemedir</b> (sonraki denemelerde sorular tanıdık gelebilir). ' +
      '<span class="ks-r-kisi ok">%80 ve üstü</span> <span class="ks-r-kisi bek">%50-79</span> <span class="ks-r-kisi zor">%50 altı</span> <span class="ks-r-kisi bos">girmedi</span></p>';
    if (!L.length) return h + '<p class="pbos">Henüz işlenen konu ya da sınava giren öğrenci yok. Konunun yoklaması alınınca öğrenciler o konunun sınavına girebilir.</p>';
    return h + L.map(function (k) {
      var ort = k.ilkler.length ? Math.round(k.ilkler.reduce(function (a, b) { return a + b; }, 0) / k.ilkler.length) : null;
      var girmeyen = O.filter(function (g) { return !k.girdi.some(function (x) { return x.ad === g.ad; }); });
      var zor = k.girdi.filter(function (x) { return x.s.ilk < 50; }).length;
      var ozet = '<span class="rozet ' + (ort == null ? '' : ort >= 80 ? 'ok' : ort >= 50 ? 'bek' : 'red') + '">' + (ort == null ? 'Henüz giren yok' : 'Anlama ' + yuzde(ort)) + '</span>' +
        '<span class="rozet">' + k.girdi.length + ' / ' + O.length + ' öğrenci girdi</span>' + (zor ? '<span class="rozet red">' + zor + ' öğrenci %50 altı</span>' : '');
      var q = (sorular[k.kod] || []).filter(function (x) { return x.cevap > 0; }).slice(0, 3);
      return '<details class="ks-rapor"' + (zor ? ' open' : '') + '><summary><b>Oturum ' + hx(k.no) + ' · ' + hx(k.konu) + '</b> ' + ozet + '</summary>' +
        '<div class="ks-r-ogr">' + k.girdi.sort(function (a, b) { return a.s.ilk - b.s.ilk; }).map(function (x) {
          var s = x.s;
          return '<span class="ks-r-kisi ' + bant(s.ilk) + '" title="İlk deneme ' + s.ilk_dogru + '/' + s.ilk_toplam + ' doğru · en iyi ' + yuzde(s.eniyi) + ' · ' + s.deneme + ' deneme">' +
            hx(x.ad) + ' <b>' + yuzde(s.ilk) + '</b>' + (s.deneme > 1 ? ' <small>→ ' + yuzde(s.eniyi) + ' ×' + s.deneme + '</small>' : '') + '</span>';
        }).join('') + girmeyen.map(function (g) { return '<span class="ks-r-kisi bos">' + hx(g.ad) + '</span>'; }).join('') + '</div>' +
        (q.length ? '<div class="ks-r-soru"><small>En çok yanlış yapılan sorular (ilk denemeler)</small><ul>' + q.map(function (x) {
          var o = Math.round(100 * x.dogru / x.cevap);
          return '<li><span class="ks-r-oran ' + bant(o) + '">' + yuzde(o) + ' doğru</span> ' + hx(x.soru) + ' <small class="note">(' + x.cevap + ' öğrenci)</small></li>';
        }).join('') + '</ul></div>' : '') +
        (secenek.onizle ? '<p class="ks-r-alt"><a href="' + hx(sinavUrl(k.kod)) + '" target="_blank" rel="noopener">Soruları gör, tahtada oynat</a></p>' : '') +
        '</details>';
    }).join('');
  };

  /* Öğrenci portfolyosu: "Konu sınavlarım". veri ogr_sinavlarim'dan, konular ogr_konularim'dan (işlenen konular). */
  window.daSinavOgrenciKart = function (veri, konular, salt) {
    var ozet = {}, hazir = {};
    ((veri && veri.sinavlar) || []).forEach(function (s) { ozet[s.kod] = s; });
    ((veri && veri.hazir) || []).forEach(function (k) { hazir[k] = 1; });
    var L = (konular || []).filter(function (k) { return hazir[k.kod] || ozet[k.kod]; });
    Object.keys(ozet).forEach(function (kod) { if (!L.some(function (k) { return k.kod === kod; })) L.push({ kod: kod, no: ozet[kod].no, baslik: ozet[kod].konu }); });
    var h = '<section class="pkart ks-ozet"><h2>Konu sınavlarım</h2>';
    if (!L.length) return h + '<p class="pbos">Derste bir konu işlenince o konunun sınavı burada açılır. Kahoot gibi; konuyu ne kadar anladığını gösterir.</p></section>';
    var girdi = L.filter(function (k) { return ozet[k.kod] && ozet[k.kod].ilk != null; });
    var ort = girdi.length ? Math.round(girdi.reduce(function (a, k) { return a + ozet[k.kod].ilk; }, 0) / girdi.length) : null;
    h += '<p class="note">' + (girdi.length ? girdi.length + ' konunun sınavına girdin; ilk denemelerinin ortalaması <b>' + yuzde(ort) + '</b>.' : 'Henüz sınava girmedin.') +
      (L.length > girdi.length ? ' Seni bekleyen ' + (L.length - girdi.length) + ' sınav var.' : '') + '</p>';
    h += '<ul class="anl-liste ks-liste">' + L.slice().reverse().map(function (k) {
      var s = ozet[k.kod], var_ = s && s.ilk != null, b = var_ ? bant(s.eniyi) : 'bek';
      var yazi = var_ ? 'İlk deneme ' + yuzde(s.ilk) + (s.deneme > 1 ? ' · en iyi ' + yuzde(s.eniyi) + ' · ' + s.deneme + ' deneme' : '') : s && s.devam ? 'Yarım kaldı, devam edebilirsin.' : 'Henüz girmedin.';
      return '<li class="' + (var_ && s.eniyi >= 80 ? 'ok' : 'bek') + '"><span class="anl-l-tik ks-l-' + b + '">' + (var_ ? yuzde(s.eniyi) : '?') + '</span><div><b>Oturum ' + hx(k.no) + ' · ' + hx(k.baslik) + '</b><span>' + yazi + '</span></div>' +
        (salt ? '' : '<a class="btn' + (var_ ? '' : ' primary') + '" href="' + hx(sinavUrl(k.kod)) + '">' + (var_ ? 'Tekrar dene' : s && s.devam ? 'Devam et' : 'Sınava gir') + '</a>') + '</li>';
    }).join('') + '</ul></section>';
    return h;
  };
})();
