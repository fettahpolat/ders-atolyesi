/* Ders Atölyesi · Girişte bilişim soruları (SQL 93, docs/MIMARI.md 6.86)
   Sorular burada durur; veritabanına yalnız soru ve seçenek kodu gider. Kod değişmez, soru silinmez: verilen cevaplar ona bağlıdır.
   Listeye eklenen yeni soru, cevaplamamış her öğrenciye sonraki girişinde kendiliğinden sorulur.
   - daTanima.pencere(sb, jeton, bilgi, bitti): giriş penceresi; site.js daTanimaSor her girişte bir kez açar, TN_ADET soru sorar.
   - daTanima.kart(öğe, bilgi, ayar): Profilim'deki "Bilişim kartım" (js/ogrenci.js).
   - daTanima.SORU, kalan, metin: öğretmen sayfası da kullanır (js/uygunluk.js). */
window.daTanima = (function () {
  var TN_ADET = 3;
  function sn() { var l = []; for (var i = 1; i <= 12; i++) l.push([String(i), i + '. sınıf']); return l; }
  function icinde(v, k, x) { return (v[k] || []).indexOf(x) >= 0; }
  /* k kod, s soru, kisa öğretmen ekranındaki adı, tek tek seçim, en en çok kaç seçenek, c [kod, yazı]; hic seçilince ötekiler kalkar; eger: bu koşul yoksa sorulmaz */
  var SORU = [
    { k: 'sinif', s: 'Okulda kaçıncı sınıftasın?', kisa: 'Okul sınıfı', tek: 1, dar: 1, c: sn() },
    { k: 'kod_arac', s: 'Hangileriyle kod yazdın?', kisa: 'Kod yazdığı araçlar', c: [['scratch', 'Scratch'], ['mblock', 'mBlock'], ['microbit', 'micro:bit'], ['appinventor', 'App Inventor'], ['python', 'Python'], ['web', 'HTML ya da JavaScript'], ['diger', 'Başka bir araç'], ['hic', 'Daha hiç kod yazmadım']] },
    { k: 'yz_arac', s: 'Hangi yapay zekâ araçlarını kullandın?', kisa: 'Kullandığı yapay zekâ', c: [['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['copilot', 'Copilot'], ['resim', 'Resim yapan araçlar'], ['muzik', 'Müzik ya da video yapan araçlar'], ['egit', 'Teachable Machine gibi, bilgisayara örnek gösterip öğrettiğim araçlar'], ['diger', 'Başka bir araç'], ['hic', 'Hiç kullanmadım']] },
    { k: 'ilgi', s: 'Hangi yarışmalar ilgini çekiyor?', kisa: 'İlgisini çeken yarışmalar', en: 3, c: [['robot', 'Robot yarıştırma'], ['kod', 'Kodlama soruları çözme'], ['oyun', 'Oyun tasarlama'], ['yz', 'Yapay zekâ projesi'], ['siber', 'Şifre çözme ve siber güvenlik'], ['tasarim', '3 boyutlu tasarım'], ['proje', 'Bir icat ya da proje yapıp anlatma'], ['hic', 'Henüz bilmiyorum']] },
    { k: 'kod_duzey', s: 'Kod yazarken hangisi sana daha yakın?', kisa: 'Kodlama', tek: 1, eger: function (v) { return !icinde(v, 'kod_arac', 'hic'); }, c: [['yeni', 'Yeni başladım'], ['ornek', 'Örneğe bakarak yapabiliyorum'], ['kendi', 'Kendi oyunumu ya da programımı yapabiliyorum'], ['ogretir', 'Kendim yapıyorum, arkadaşlarıma da öğretiyorum']] },
    { k: 'yz_is', s: 'Yapay zekâyla neler yaptın?', kisa: 'Yapay zekâyla yaptıkları', eger: function (v) { return !icinde(v, 'yz_arac', 'hic'); }, c: [['soru', 'Soru sordum, bilgi aradım'], ['resim', 'Resim yaptım'], ['hikaye', 'Hikâye, müzik ya da video yaptım'], ['kod', 'Kod yazarken yardım aldım'], ['model', 'Bilgisayara örnek gösterip bir şeyi tanımayı öğrettim'], ['hic', 'Daha bir şey yapmadım']] },
    { k: 'robot_arac', s: 'Hangi robotlarla ya da setlerle çalıştın?', kisa: 'Çalıştığı robotlar', c: [['mbot', 'mBot ya da mBot2'], ['lego', 'LEGO robot seti'], ['arduino', 'Arduino'], ['microbit', 'micro:bit ile yapılan robot'], ['vex', 'VEX'], ['diger', 'Başka bir robot'], ['hic', 'Daha robotla çalışmadım']] },
    { k: 'robot_duzey', s: 'Robotla en çok ne yaptın?', kisa: 'Robotik', tek: 1, eger: function (v) { return !icinde(v, 'robot_arac', 'hic'); }, c: [['surdum', 'Kumandayla sürdüm'], ['kurdum', 'Parçalarını birleştirdim'], ['program', 'Program yazıp hareket ettirdim'], ['sensor', 'Sensör kullanıp çizgi izlettim ya da engelden kaçırdım']] },
    { k: 'tasarim', s: '3 boyutlu tasarımda ne yaptın?', kisa: '3 boyutlu tasarım', tek: 1, c: [['hic', 'Daha denemedim'], ['ornek', 'Tinkercad’de örneğe bakarak yaptım'], ['kendi', 'Kendi tasarımımı yaptım'], ['baski', 'Tasarımımı 3 boyutlu yazıcıda bastırdım']] },
    { k: 'guvenlik', s: 'Bunlardan hangilerini yapabilirsin?', kisa: 'Güvenlik ve şifre', c: [['parola', 'Güçlü bir parola oluştururum'], ['sahte', 'Sahte mesajı ya da siteyi anlarım'], ['sifre', 'Şifreli bir mesajı çözerim'], ['hic', 'Daha bilmiyorum']] },
    { k: 'takim', s: 'Nasıl çalışmayı seversin?', kisa: 'Çalışma biçimi', tek: 1, c: [['takim', 'Takımla'], ['tek', 'Tek başıma'], ['fark', 'Fark etmez']] },
    { k: 'yarisma', s: 'Daha önce bir yarışmaya katıldın mı?', kisa: 'Yarışma deneyimi', tek: 1, c: [['cok', 'Evet, birkaç kez'], ['bir', 'Evet, bir kez'], ['ister', 'Hayır ama katılmak isterim'], ['istemem', 'Şimdilik yarışmaya katılmak istemiyorum']] }
  ];
  function bul(k) { return SORU.find(function (q) { return q.k === k; }); }
  /* bilgi: {okul_sinifi, cevaplar}. Okul sınıfını öğretmen yazdıysa sorulmaz */
  function gerekli(q, b) { return !(q.k === 'sinif' && b.okul_sinifi) && (!q.eger || q.eger(b.cevaplar || {})); }
  function kalan(b) { return SORU.filter(function (q) { return !(b.cevaplar || {})[q.k] && gerekli(q, b); }); }
  function metin(k, l) { var q = bul(k); return q ? q.c.filter(function (x) { return (l || []).indexOf(x[0]) >= 0; }).map(function (x) { return x[1]; }).join(', ') : ''; }
  function hx(s) { return daHx(String(s == null ? '' : s)); }
  function hata(e) {
    var m = (e && e.message) || String(e || '');
    return /fetch|network/i.test(m) ? 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.' : /oturumun|şu an kapalı/i.test(m) ? m : 'Kaydedilemedi. Yeniden dene.';
  }

  /* Seçenekler: tek seçimde radyo, çok seçimde kutu. "hic" ötekileri kaldırır; en çok sınırı dolunca ötekiler kapanır */
  function secenekler(q, l) {
    return '<fieldset class="tnm-sec' + (q.dar ? ' dar' : '') + '"><legend>' + hx(q.s) + '</legend><p class="tnm-ip">' + (q.tek ? 'Birini seç.' : q.en ? 'En çok ' + q.en + ' tane seçebilirsin.' : 'Birden çok seçebilirsin.') + '</p><div>' +
      q.c.map(function (x) { return '<label><input type="' + (q.tek ? 'radio' : 'checkbox') + '" name="tnm" value="' + x[0] + '"' + ((l || []).indexOf(x[0]) >= 0 ? ' checked' : '') + '><span>' + hx(x[1]) + '</span></label>'; }).join('') + '</div></fieldset>';
  }
  function secili(kok) { return Array.prototype.map.call(kok.querySelectorAll('[name=tnm]:checked'), function (e) { return e.value; }); }
  function duzelt(kok, q, t) {
    var l = Array.prototype.slice.call(kok.querySelectorAll('[name=tnm]'));
    if (!q.tek && t && t.checked) l.forEach(function (e) { if (e !== t && (t.value === 'hic' || e.value === 'hic')) e.checked = false; });
    if (q.en) { var n = secili(kok).filter(function (x) { return x !== 'hic'; }).length; l.forEach(function (e) { e.disabled = n >= q.en && !e.checked && e.value !== 'hic'; }); }
  }

  /* Pencere. liste verilirse yalnız o sorular (Profilim'den değiştirme); verilmezse cevaplanmamışlardan sıradaki TN_ADET soru */
  function pencere(sb, jeton, b, bitti, tek) {
    if (document.getElementById('tnm')) return;
    var L = tek ? [tek] : kalan(b).slice(0, TN_ADET), i = 0, once = document.activeElement, kapandi = false, mesgul = false;
    if (!L.length) { if (bitti) bitti(b); return; }
    var kat = document.createElement('div'); kat.id = 'tnm'; kat.className = 'tnm';
    kat.innerHTML = '<div class="tnm-ic" role="dialog" aria-modal="true" aria-labelledby="tnm-b" tabindex="-1"></div>'; document.body.appendChild(kat);
    var ic = kat.firstChild, tas = document.body.style.overflow; document.body.style.overflow = 'hidden';
    function kapat() { if (kapandi) return; kapandi = true; document.removeEventListener('keydown', tus, true); document.body.style.overflow = tas; kat.remove(); if (once && once.focus) try { once.focus(); } catch (e) {} if (bitti) bitti(b); }
    function tus(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!mesgul) kapat(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ic.querySelectorAll('button, input'), function (x) { return !x.disabled; }), a = f[0], z = f[f.length - 1];
      if (!f.length) return;
      if (ic.contains(document.activeElement) === false || (e.shiftKey && (document.activeElement === a || document.activeElement === ic))) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    document.addEventListener('keydown', tus, true);
    function ciz() {
      var q = L[i];
      ic.innerHTML = '<div class="tnm-ust"><h2 id="tnm-b">' + (tek ? 'Cevabını değiştir' : 'Seni tanıyalım') + '</h2>' + (L.length > 1 ? '<span>' + (i + 1) + ' / ' + L.length + '</span>' : '') + '</div>' +
        (i === 0 && !tek ? '<p class="tnm-not">Sana uygun yarışmaları bulmak için soruyoruz. Doğru ya da yanlış cevap yok, not verilmez. Cevaplarını yalnız sen, öğretmenin ve sitenin yöneticileri görür.</p>' : '') +
        '<form>' + secenekler(q, (b.cevaplar || {})[q.k]) + '<p class="hmsg hata" role="alert" hidden></p><div class="tnm-alt"><button type="button" class="btn" data-t="sonra">' + (tek ? 'Vazgeç' : 'Şimdi değil') + '</button><button class="btn primary" disabled>' + (tek ? 'Kaydet' : i + 1 < L.length ? 'Kaydet, sıradaki' : 'Kaydet') + '</button></div></form>';
      duzelt(ic, q); ac(); ic.scrollTop = 0; ic.focus();
    }
    function ac() { ic.querySelector('.btn.primary').disabled = mesgul || !secili(ic).length; }
    function son() {
      var n = kalan(b).length;
      ic.innerHTML = '<div class="tnm-ust"><h2 id="tnm-b">Teşekkürler!</h2></div><p class="tnm-son">' + (n ? n + ' soru daha var. Şimdi devam edebilir ya da sonraki girişinde cevaplayabilirsin.' : 'Bütün soruları cevapladın. Cevaplarını Profilim sayfasından değiştirebilirsin.') + '</p>' +
        '<div class="tnm-alt">' + (n ? '<button type="button" class="btn" data-t="devam">Devam et</button>' : '') + '<button type="button" class="btn primary" data-t="sonra">' + (n ? 'Sonra' : 'Kapat') + '</button></div>';
      ic.querySelector('.btn.primary').focus();
    }
    ic.addEventListener('change', function (e) { if (e.target.name === 'tnm') { duzelt(ic, L[i], e.target); ac(); } });
    ic.addEventListener('click', function (e) {
      var d = e.target.closest('[data-t]'); if (!d || mesgul) return;
      if (d.dataset.t === 'sonra') kapat(); else { L = kalan(b); i = 0; ciz(); }
    });
    ic.addEventListener('submit', function (e) {
      e.preventDefault(); if (mesgul) return;
      var q = L[i], l = secili(ic); if (!l.length) return;
      mesgul = true; ac();
      Promise.resolve(sb.rpc('ogr_tanima_kaydet', { p_token: jeton, p_soru: q.k, p_cevap: l })).then(function (r) {
        if (r.error) throw r.error;
        b = r.data; mesgul = false; if (tek) { kapat(); return; }
        do i++; while (i < L.length && !gerekli(L[i], b)); // "hiç kod yazmadım" diyene düzeyi sorulmaz
        if (i < L.length) ciz(); else son();
      }).catch(function (x) { mesgul = false; ac(); var h = ic.querySelector('.hmsg'); h.textContent = hata(x); h.hidden = false; });
    });
    ciz();
  }

  /* Profilim'deki kart. ayar: {sb, jeton, salt, degisti(bilgi)} */
  function kart(el, b, ayar) {
    var v = b.cevaplar || {}, l = SORU.filter(function (q) { return v[q.k] && gerekli(q, b); }), n = kalan(b).length;
    el.hidden = false;
    el.innerHTML = '<h2>Bilişim kartım</h2><p class="note">' + (l.length ? 'Sana uygun yarışmalar bu cevaplara bakılarak seçilir. Yeni bir şey öğrenince cevabını değiştir.' : ayar.salt ? 'Henüz hiçbir soruyu cevaplamamış.' : 'Birkaç soruyu cevapla, sana uygun yarışmaları bulalım.') + '</p>' +
      (l.length ? '<dl class="tnm-liste">' + l.map(function (q) { return '<div><dt>' + hx(q.s) + '</dt><dd>' + hx(metin(q.k, v[q.k])) + '</dd>' + (ayar.salt ? '' : '<button type="button" class="btn" data-tnd="' + q.k + '" aria-label="' + hx(q.s) + ' cevabını değiştir">Değiştir</button>') + '</div>'; }).join('') + '</dl>' : '') +
      (n && !ayar.salt ? '<button type="button" class="btn primary" data-tnd="">' + (l.length ? 'Kalan ' + n + ' soruyu cevapla' : 'Soruları cevapla') + '</button>' : '') + (n && ayar.salt && l.length ? '<p class="note">' + n + ' soruyu cevaplamamış.</p>' : '') +
      (ayar.salt ? '' : '<p class="note">Cevaplarını yalnız sen, öğretmenin ve sitenin yöneticileri görür.</p>');
    el.onclick = function (e) { var d = e.target.closest('[data-tnd]'); if (d) pencere(ayar.sb, ayar.jeton, b, function (y) { ayar.degisti(y); }, bul(d.dataset.tnd)); };
  }
  return { SORU: SORU, ADET: TN_ADET, bul: bul, kalan: kalan, gerekli: gerekli, metin: metin, pencere: pencere, kart: kart };
})();
