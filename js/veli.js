/* Ders Atölyesi · Veli sayfası (veli.html, docs/MIMARI.md 6.74, SQL 81)
   Veli, öğretmenin verdiği mektuptaki kodla girer; önce bilgilendirmeyi okur, sonra her izne ayrı ayrı evet ya da hayır der.
   ?taslak=1: yazılım geliştirici formu yayınlamadan önce buradan görür ve yayınlar. */
function initVeli() {
  var kok = document.getElementById('veli'), hx = daHx, sb, F = null, HATA = '', TAMAM = false;
  var taslak = /[?&]taslak=1/.test(location.search), ANAHTAR = 'da_veli';
  var YAKIN = [['anne', 'Annesiyim'], ['baba', 'Babasıyım'], ['vasi', 'Vasisiyim']];
  if (!window.DA_AYAR || !DA_AYAR.url) { kok.innerHTML = kutu('<h1>Veli sayfası</h1><p class="note">Bu sayfa internete bağlı sitede açılır.</p>'); return; }
  function kutu(ic, ek) { return '<section class="pkart ' + (ek || '') + '">' + ic + '</section>'; }
  function jeton(v) { try { if (v === undefined) return sessionStorage.getItem(ANAHTAR) || ''; if (v) sessionStorage.setItem(ANAHTAR, v); else sessionStorage.removeItem(ANAHTAR); } catch (e) {} return v || ''; }
  function rpc(ad, p) { return sb.rpc(ad, p).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function hataMetni(e) {
    return e && (e.code === 'PGRST202' || e.code === '42883') ? 'Veli sayfası henüz açılmadı.' : /fetch|network/i.test(e && e.message || '') ? 'Bağlantı kurulamadı. İnterneti kontrol edip yeniden deneyin.' : e && e.message || 'Bir sorun oldu.';
  }
  function tarih(t) { return new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }

  function giris() {
    kok.innerHTML = kutu('<h1>Veli girişi</h1><p class="note">Öğretmenin verdiği mektuptaki 10 harf ve rakamlık kodu yazın.</p>' +
      '<form class="hform" id="vl-giris"><label>Kod<input id="vl-kod" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="ABCDE-23456" required></label>' +
      '<button class="btn primary" type="submit">Devam et</button></form>' + (HATA ? '<p class="hmsg hata" role="alert">' + hx(HATA) + '</p>' : '') +
      '<p class="note" style="margin-top:14px">Kodunuz yoksa ya da kaybettiyseniz öğretmenden yeni mektup isteyin.</p>', 'vl-dar');
  }
  function form() {
    var m = F.metin, son = F.son, eski = son && son.izinler || {};
    kok.innerHTML = kutu((taslak ? '' : '<button class="hlink vl-cik" type="button" data-a="cik">Çıkış</button>') +
        '<h1>' + hx(F.ogrenci) + '</h1><p class="note">' + hx(F.sube) + '</p>' +
        (TAMAM ? '<p class="hmsg" role="status" tabindex="-1" id="vl-tamam"><b>Kaydedildi.</b> Teşekkür ederiz. Kararınızı aynı kodla istediğiniz zaman değiştirebilirsiniz.</p>' : '') +
        (son ? '<p class="note">Son kaydınız: ' + tarih(son.zaman) + (son.ad ? ', ' + hx(son.ad) : '') + (son.surum !== F.surum ? '. <b>Metin o günden sonra yenilendi; lütfen yeniden okuyup onaylayın.</b>' : '') + '</p>' : '')) +
      kutu('<h2>1. Bilgilendirme</h2><p class="note">Bu bölüm bilgi içindir, onay gerekmez.</p><dl class="vl-metin"><dt>Bilgilerden sorumlu (veri sorumlusu)</dt><dd>' + hx(m.sorumlu) + '</dd>' +
        m.bolumler.map(function (b) { return '<dt>' + hx(b.b) + '</dt><dd>' + hx(b.p) + '</dd>'; }).join('') + '</dl>') +
      '<form id="vl-form">' + kutu('<h2>2. İzinleriniz</h2><p class="note">Her soruya ayrı yanıt verin. Hayır demeniz çocuğunuzun derse katılmasını etkilemez.</p>' +
        m.izinler.map(function (z) {
          return '<fieldset class="vl-izin"><legend>' + hx(z.ad) + '</legend><p>' + hx(z.p) + '</p><p class="note">' + hx(z.hayir) + '</p><div class="vl-sec">' +
            [['1', 'İzin veriyorum'], ['0', 'İzin vermiyorum']].map(function (x) {
              return '<label><input type="radio" name="iz-' + hx(z.kod) + '" value="' + x[0] + '" required' + (z.kod in eski && eski[z.kod] === (x[0] === '1') ? ' checked' : '') + '> ' + x[1] + '</label>';
            }).join('') + '</div></fieldset>';
        }).join('')) +
      kutu('<h2>3. Siz kimsiniz?</h2><div class="hform vl-dar"><label>Adınız soyadınız<input id="vl-ad" autocomplete="name" minlength="3" maxlength="80" required value="' + hx(son && son.ad || '') + '"></label>' +
        '<label>Yakınlığınız<select id="vl-yakin" required><option value="">Seçin…</option>' + YAKIN.map(function (y) { return '<option value="' + y[0] + '"' + (son && son.yakinlik === y[0] ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '</select></label>' +
        (taslak ? '' : '<button class="btn primary" type="submit">Kaydet</button>') + '</div>' + (HATA ? '<p class="hmsg hata" role="alert">' + hx(HATA) + '</p>' : '')) + '</form>';
  }
  function taslakAc() {
    return rpc('veli_metni', {}).then(function (d) {
      F = { ogrenci: 'Öğrencinin adı', sube: 'Şubesi', surum: d.surum, metin: d.metin }; form();
      var not = d.metin.kurum_notu || [], e = document.createElement('div');
      e.innerHTML = kutu('<h2>' + (d.yayin ? 'Yayında: ' + tarih(d.yayin) : 'Taslak, veliler henüz göremez') + '</h2>' +
        (d.eksik ? '<p><b>' + d.eksik + ' yer doldurulacak.</b> Aşağıda [DOLDUR ile başlayan yerleri veri sorumlusu (projenin sahibi) tamamlar.</p>' : '') +
        (not.length ? '<p class="note">Kuruma notlar (veli görmez):</p><ul>' + not.map(function (x) { return '<li>' + hx(x) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="ad-duzen"><button class="btn" type="button" data-a="yazdir">Yazdır ya da PDF yap</button>' +
        (d.yayin || d.eksik ? '' : '<button class="btn primary" type="button" data-a="yayinla">Yayınla</button>') + '</div>', 'gelistirici');
      kok.insertBefore(e, kok.firstChild);
    });
  }
  function yenile() { return rpc('veli_form', { p_token: jeton() }).then(function (d) { F = d; form(); }); }
  function sorun(e) { HATA = hataMetni(e); if (e && e.code === '28000') { jeton(''); F = null; } }

  kok.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = e.target.querySelector('[type=submit]'); HATA = ''; TAMAM = false;
    if (e.target.id === 'vl-giris') {
      b.disabled = true;
      rpc('veli_giris', { p_kod: document.getElementById('vl-kod').value }).then(function (t) { jeton(t); return yenile(); }).then(function () { scrollTo(0, 0); })
        .catch(function (x) { sorun(x); giris(); });
    } else if (!taslak) {
      var iz = {}; b.disabled = true;
      F.metin.izinler.forEach(function (z) { iz[z.kod] = e.target.querySelector('[name="iz-' + z.kod + '"]:checked').value === '1'; });
      var ad = document.getElementById('vl-ad').value, yakin = document.getElementById('vl-yakin').value;
      rpc('veli_kaydet', { p_token: jeton(), p_surum: F.surum, p_ad: ad, p_yakinlik: yakin, p_izinler: iz }).then(function (d) {
        F = d; TAMAM = true; form(); document.getElementById('vl-tamam').focus();
      }).catch(function (x) { sorun(x); if (!F) return giris(); F.son = Object.assign({}, F.son, { ad: ad, yakinlik: yakin, izinler: iz, zaman: F.son && F.son.zaman, surum: F.surum }); var z = F.son.zaman; if (!z) { var s = F.son; F.son = null; form(); geriYaz(s); } else form(); });
    }
  });
  /* Kayıt olmadıysa yazdıkları kaybolmasın */
  function geriYaz(s) {
    document.getElementById('vl-ad').value = s.ad; document.getElementById('vl-yakin').value = s.yakinlik;
    Object.keys(s.izinler).forEach(function (k) { kok.querySelector('[name="iz-' + k + '"][value="' + (s.izinler[k] ? 1 : 0) + '"]').checked = true; });
  }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'cik') { rpc('veli_cikis', { p_token: jeton() }).catch(function () {}); jeton(''); F = null; HATA = ''; TAMAM = false; giris(); }
    if (b.dataset.a === 'yazdir') window.print();
    if (b.dataset.a === 'yayinla' && confirm('Yayınlanacak son metin bu mu? Yayınlanan metin değiştirilemez, değişiklik yeni sürüm olur.')) {
      b.disabled = true; rpc('veli_metin_yayinla', { p_surum: F.surum }).then(taslakAc).catch(function (x) { b.disabled = false; alert(hataMetni(x)); });
    }
  });
  daSupa().then(function (s) {
    sb = s;
    if (taslak) return taslakAc().catch(function (e) { kok.innerHTML = kutu('<h1>Veli formu</h1><p class="note">' + hx(hataMetni(e)) + '</p>'); });
    if (!jeton()) return giris();
    return yenile().catch(function (e) { sorun(e); giris(); });
  }).catch(function (e) { HATA = hataMetni(e); giris(); });
}
