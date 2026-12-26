/* Ders Atölyesi · Öğrencinin sohbet grupları (SQL 63, docs/MIMARI.md 6.55)
   Portfolyoda Sınıf Arkadaşlarım sekmesinin içinde: grup kur, arkadaş çağır, daveti kabul et, yaz, ayrıl.
   Kimin neyi göreceğine veritabanı karar verir; üye olmayan öğrenciye grubun adı bile gelmez.
   o: {rpc, token(), arkadaslar(), acik(), hata(metin), ciz(), zaman(z), sayildi()} → js/ogrenci.js çağırır. SQL 63 yoksa hiçbir şey görünmez. */
function daGrup(o) {
  var G = { yok: true, liste: [], davetler: [], sec: '', yeni: false, uyeler: false, konusma: [], taslak: '', ad: '', isaret: [], mesgul: false };
  var AZ = 'Bu grubu sınıfında yalnız üyeleri görür. Zümre başkanı mesajları denetleyebilir; öğretmenin grubun adını ve üyelerini görür.';
  function rpc(ad, a) {
    a = a || {}; a.p_token = o.token();
    return Promise.resolve(o.rpc(ad, a)).then(function (r) {
      if (r.error) throw r.error;
      if (r.data && r.data.engellendi) throw new Error(r.data.hata || 'Bu yapılamadı.');
      return r.data;
    });
  }
  function bul(id) { return G.liste.find(function (x) { return x.id === id; }); }
  function olmadi(e) { G.mesgul = false; o.hata(hataMetni(e)); o.ciz(); }
  function dip() { var e = document.getElementById('grp-liste'); if (e) e.scrollTop = e.scrollHeight; }

  function getir() {
    if (G.kurulmadi) return Promise.resolve();
    return rpc('ogr_gruplarim').then(function (d) {
      G.yok = false; G.liste = d.gruplar || []; G.davetler = d.davetler || [];
      if (G.sec && !bul(G.sec)) { G.sec = ''; G.uyeler = false; }
      o.sayildi();
    }).catch(function (e) { if (e && e.code === 'PGRST202') G.kurulmadi = true; /* bağlantı koptuysa eldeki liste kalır */ });
  }
  function konusma(sessiz) {
    var id = G.sec, once = bul(id), kapali = once && once.kapali;
    if (!id) return Promise.resolve();
    return rpc('ogr_grup_mesajlar', { p_grup: id }).then(function (l) {
      if (G.sec !== id) return;
      G.konusma = l || [];
      return getir().then(function () {
        if (G.sec !== id || !sessiz || bul(id).kapali !== kapali) { o.ciz(); dip(); return; }
        var e = document.getElementById('grp-liste'), alt = e && e.scrollHeight - e.scrollTop - e.clientHeight < 60;
        if (e) { e.innerHTML = konusmaHtml(); if (alt) dip(); }
      });
    }).catch(function (e) { return getir().then(function () { if (!sessiz || !G.sec) olmadi(e); }); }); // gruptan çıkarıldıysa ya da şubesi değiştiyse liste yenilenir
  }

  function konusmaHtml() {
    if (!G.konusma.length) return '<p class="pbos" style="text-align:center;margin:30px 0">Sen katıldığından beri mesaj yok. İlk mesajı sen yaz!</p>';
    return G.konusma.map(function (m) {
      return '<div class="msj-b ' + (m.benden ? 'ben' : 'o') + '">' + (m.benden ? '' : '<b class="grp-kim">' + daHx(m.gonderen) + '</b>') +
        '<div class="msj-t">' + daHx(m.metin).replace(/\n/g, '<br>') + '</div><small class="msj-z">' + o.zaman(m.zaman) +
        (m.benden ? '' : m.sikayet ? ' · öğretmenine bildirildi' : ' · <button type="button" class="msj-bildir" data-a="grp-bildir" data-id="' + m.id + '">Öğretmenime bildir</button>') + '</small></div>';
    }).join('');
  }
  /* Listenin üstü: davetler ve gruplarım */
  function sol() {
    if (G.yok) return '';
    return '<div class="grp-bas"><b>Gruplarım</b>' + (o.acik() ? '<button type="button" class="btn" data-a="grp-yeni">' + daSg('arti') + 'Grup kur</button>' : '') + '</div>' +
      G.davetler.map(function (d) {
        return '<div class="grp-davet"><b>' + daHx(d.ad) + '</b><small>' + daHx(d.davet_eden || 'Bir arkadaşın') + ' seni bu gruba çağırıyor · ' + d.uye_sayisi + ' üye</small>' +
          '<div><button type="button" class="btn primary" data-a="grp-cevap" data-k="1" data-id="' + d.id + '">Katıl</button><button type="button" class="btn" data-a="grp-cevap" data-k="0" data-id="' + d.id + '">İstemiyorum</button></div></div>';
      }).join('') +
      G.liste.map(function (x) {
        return '<button type="button" class="msj-kisi' + (x.id === G.sec ? ' on' : '') + '" data-a="grp-sec" data-id="' + x.id + '"><b>' + daSg('ekip') + daHx(x.ad) + '</b>' +
          (x.okunmamis ? ' <span class="msj-say">' + x.okunmamis + '</span>' : '') +
          '<small>' + (x.son_metin ? daHx((x.son_benden ? 'Sen' : x.son_gonderen) + ': ' + x.son_metin) : x.uyeler.length + ' üye') + '</small></button>';
      }).join('') +
      (G.liste.length || G.davetler.length ? '' : '<p class="pbos">Henüz grubun yok.</p>') + '<div class="grp-bas"><b>Arkadaşlarım</b></div>';
  }
  function secimHtml(cikar) {
    var l = o.arkadaslar().filter(function (a) { return cikar.indexOf(a.id) < 0; });
    if (!l.length) return '<p class="note">Sınıfındaki herkes zaten bu grupta ya da davetli.</p>';
    return '<fieldset class="grp-sec"><legend>Kimleri çağırıyorsun?</legend>' + l.map(function (a) {
      return '<label><input type="checkbox" name="grp-ark" value="' + a.id + '"' + (G.isaret.indexOf(a.id) < 0 ? '' : ' checked') + '><span>' + daHx(a.ad) + '</span></label>';
    }).join('') + '</fieldset>';
  }
  function uyelerHtml(g) {
    var ids = g.uyeler.concat(g.davetliler).map(function (u) { return u.id; });
    return '<div class="grp-uyeler"><div class="grp-ust"><ul>' + g.uyeler.map(function (u) {
        return '<li><span class="cv-nokta' + (u.cevrimici ? ' on' : '') + '"></span>' + (u.ben ? 'Sen' : daHx(u.ad)) + '</li>';
      }).join('') + g.davetliler.map(function (u) { return '<li class="bekler">' + daHx(u.ad) + ' <small>(daveti bekliyor)</small></li>'; }).join('') + '</ul>' +
      '<button type="button" class="btn grp-cik" data-a="grp-ayril">' + daSg('cikis') + 'Gruptan çık</button></div>' +
      (g.sahibi_ben && !g.kapali && o.acik() ? '<form id="grp-davet-form">' + secimHtml(ids) + '<button class="btn primary" type="submit"' + (G.mesgul ? ' disabled' : '') + '>Gruba çağır</button></form>' : '') + '</div>';
  }
  /* Sağ taraf: yeni grup formu ya da seçili grubun yazışması */
  function sag() {
    var geri = '<button class="btn msj-geri" type="button" data-a="grp-geri">← Liste</button>';
    if (G.yeni) {
      return '<div class="pbas">' + geri + '<b>Yeni grup</b></div><form id="grp-yeni-form" class="grp-form"><label for="grp-ad">Grubun adı</label>' +
        '<input id="grp-ad" type="text" minlength="2" maxlength="30" required autocomplete="off" placeholder="Örnek: Uzay Ekibi" value="' + daHx(G.ad) + '">' + secimHtml([]) +
        '<p class="note">Arkadaşın “Katıl” demeden gruba girmez. ' + AZ + '</p>' +
        '<button class="btn primary" type="submit"' + (G.mesgul ? ' disabled' : '') + '>Grubu kur</button></form>';
    }
    var g = bul(G.sec); if (!g) return '';
    return '<div class="pbas">' + geri + '<b>' + daHx(g.ad) + '</b><span style="flex:1"></span><button type="button" class="btn" data-a="grp-uyeler" aria-expanded="' + G.uyeler + '">' + daSg('ekip') + 'Üyeler (' + g.uyeler.length + ')</button></div>' +
      (G.uyeler ? uyelerHtml(g) : '') + '<div class="msj-liste" id="grp-liste">' + konusmaHtml() + '</div>' +
      (g.kapali ? '<p class="hmsg hata">Öğretmenin bu grubu kapattı. Yeni mesaj yazılamaz.</p>'
        : o.acik() ? '<form id="grp-form" class="msj-form"><textarea id="grp-metin" maxlength="1000" rows="2" placeholder="Gruba yaz…">' + daHx(G.taslak) + '</textarea>' +
            '<div class="msj-alt"><span style="flex:1"></span><button class="btn primary" type="submit"' + (G.mesgul ? ' disabled' : '') + '>' + (G.mesgul ? 'Gönderiliyor…' : 'Gönder ➤') + '</button></div></form>'
        : '<p class="hmsg hata">Arkadaşlarla mesajlaşma şu an kapalı.</p>') +
      '<p class="note">' + AZ + '</p>';
  }

  function ac(id) { G.sec = id; G.yeni = false; G.uyeler = false; G.konusma = []; G.taslak = ''; G.isaret = []; o.hata(''); return konusma(false); }
  function kapat() { G.sec = ''; G.yeni = false; G.uyeler = false; G.isaret = []; }
  function tikla(a, b) {
    var id = b.dataset.id;
    if (a === 'grp-sec') { ac(id); return; }
    if (a === 'grp-yeni') { kapat(); G.yeni = true; G.ad = ''; o.hata(''); o.ciz(); var ad = document.getElementById('grp-ad'); if (ad) ad.focus(); return; }
    if (a === 'grp-geri') { kapat(); o.ciz(); return; }
    if (a === 'grp-uyeler') { G.taslak = (document.getElementById('grp-metin') || {}).value || ''; G.uyeler = !G.uyeler; G.isaret = []; o.ciz(); dip(); return; }
    if (a === 'grp-cevap') {
      b.disabled = true; o.hata('');
      rpc('ogr_grup_cevap', { p_grup: id, p_kabul: b.dataset.k === '1' }).then(function (d) { return getir().then(function () { if (d.uye) return ac(id); o.ciz(); }); })
        .catch(function (e) { getir().then(function () { olmadi(e); }); });
      return;
    }
    if (a === 'grp-ayril') {
      var g = bul(G.sec);
      if (!g || !confirm('“' + g.ad + '” grubundan çıkmak istiyor musun? Grubu ve mesajlarını artık göremezsin.')) return;
      b.disabled = true;
      rpc('ogr_grup_ayril', { p_grup: g.id }).then(function () { kapat(); return getir(); }).then(function () { o.ciz(); }).catch(olmadi);
      return;
    }
    if (a === 'grp-bildir') {
      if (!confirm('Bu mesaj öğretmenine bildirilsin mi? Öğretmenin mesajı ve kimin gönderdiğini görür.')) return;
      b.disabled = true;
      rpc('ogr_grup_sikayet', { p_mesaj: id }).then(function () { return konusma(true); }).catch(function (e) { b.disabled = false; alert(hataMetni(e)); });
    }
  }
  /* Form bizimse işler ve true döner */
  function gonder(f) {
    if (!/^grp-/.test(f.id)) return false;
    if (G.mesgul) return true;
    if (f.id === 'grp-form') {
      var m = f.querySelector('textarea').value.trim(); if (!m) return true;
      G.mesgul = true; G.taslak = m; o.hata(''); o.ciz(); dip();
      rpc('ogr_grup_mesaj_gonder', { p_grup: G.sec, p_metin: m }).then(function (d) {
        G.mesgul = false; G.taslak = ''; G.konusma.push(d); o.ciz(); dip();
        var t = document.getElementById('grp-metin'); if (t) t.focus();
        return getir();
      }).catch(olmadi);
      return true;
    }
    G.isaret = Array.prototype.map.call(f.querySelectorAll('[name=grp-ark]:checked'), function (x) { return x.value; });
    if (f.id === 'grp-yeni-form') G.ad = f.querySelector('#grp-ad').value.trim();
    if (!G.isaret.length) { o.hata('Gruba çağırmak için en az bir arkadaşını seç.'); o.ciz(); return true; }
    G.mesgul = true; o.hata('');
    (f.id === 'grp-yeni-form' ? rpc('ogr_grup_kur', { p_ad: G.ad, p_arkadaslar: G.isaret }).then(function (d) { return d.id; })
      : rpc('ogr_grup_davet', { p_grup: G.sec, p_arkadaslar: G.isaret }).then(function () { return G.sec; }))
      .then(function (id) { return getir().then(function () { G.mesgul = false; return ac(id); }).then(function () { G.uyeler = true; o.ciz(); dip(); }); }).catch(olmadi);
    return true;
  }
  return {
    getir: getir, konusma: konusma, sol: sol, sag: sag, tikla: tikla, gonder: gonder, kapat: kapat,
    acik: function () { return G.yeni || !!G.sec; }, secili: function () { return !!G.sec; },
    okunmamis: function () { return G.davetler.length + G.liste.reduce(function (t, x) { return t + (x.okunmamis || 0); }, 0); }
  };
}
