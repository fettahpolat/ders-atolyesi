/* Ders Atölyesi · Ekip mesajları (ekip.html)
   Öğretmenler ve yöneticiler birbirine yazar. Solda aktif personel listesi (ara, kuruma göre süz),
   sağda seçilen kişiyle yazışma. "Toplu mesaj" ile birden çok kişi seçilir, her birine ayrı mesaj gider.
   Öğrenci–öğretmen mesajları burada görünmez (onlar mesajlar.html'de, yalnız öğretmenin).
   Veri yalnız SQL 21 RPC'leriyle: pm_kisiler, pm_yazisma, pm_gonder. Sayfa açıkken 15 saniyede bir yenilenir. */

function initEkip() {
  var kok = document.getElementById('ek'), yuk = document.getElementById('ek-yuk');
  var sb, K = [], S = { kisi: '', ara: '', kurum: '', toplu: false, secili: {}, liste: [] };
  function hx(s) { return daHx(s); }
  function hata(e) { return typeof hataMetni === 'function' ? hataMetni(e) : ((e && e.message) || String(e)); }
  function basHarf(ad) { var p = String(ad || '?').trim().split(/\s+/); return ((p[0] || '?').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toLocaleUpperCase('tr-TR'); }
  function zaman(z) {
    if (!z) return ''; var d = new Date(z), b = new Date();
    return d.toDateString() === b.toDateString() ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });
  }
  if (!daAcik()) { yuk.textContent = 'Giriş sistemi bu kopyada kapalı.'; return; }
  daSupa().then(function (s) { sb = s; return daBen(); }).then(function (r) {
    if (!r.ben) { location.replace('giris.html?geri=ekip.html'); return; }
    if (!r.profil || r.profil.durum !== 'aktif') { yuk.textContent = 'Hesabın onaylanınca ekip mesajlarını kullanabilirsin.'; return; }
    return kisilerGetir().then(function () {
      try { S.kisi = new URLSearchParams(location.search).get('kisi') || ''; } catch (e) {}
      iskelet(); yuk.hidden = true; kok.hidden = false;
      if (S.kisi && kisi(S.kisi)) ac(S.kisi);
    });
  }).catch(function (e) { yuk.textContent = hata(e); });

  function kisilerGetir() {
    return sb.rpc('pm_kisiler').then(function (r) { if (r.error) throw r.error; K = r.data || []; });
  }
  function kisi(id) { return K.find(function (x) { return x.id === id; }); }
  function kurumlar() { var l = []; K.forEach(function (x) { (x.kurumlar || []).forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); }); }); return l.sort(function (a, b) { return a.localeCompare(b, 'tr'); }); }
  function suzulmus() {
    var a = S.ara.toLocaleLowerCase('tr-TR');
    return K.filter(function (x) {
      return (!a || (x.ad + ' ' + (x.unvan || '')).toLocaleLowerCase('tr-TR').indexOf(a) >= 0) && (!S.kurum || (x.kurumlar || []).indexOf(S.kurum) >= 0);
    });
  }
  function iskelet() {
    var kl = kurumlar();
    kok.innerHTML = '<section class="pkart msj-app' + (S.kisi ? ' sohbet-acik' : '') + '" id="ek-app">' +
      '<div class="msj-ust"><h1>Ekip mesajları</h1>' +
      (kl.length ? '<label class="msj-sube"><span>Kurum</span><select id="ek-kurum"><option value="">Hepsi</option>' + kl.map(function (k) { return '<option>' + hx(k) + '</option>'; }).join('') + '</select></label>' : '') +
      '<button type="button" class="btn" id="ek-toplu-ac">Toplu mesaj</button></div>' +
      '<div class="msj-govde"><aside class="msj-kisiler"><div class="msj-ara"><input type="search" id="ek-ara" placeholder="Kişi ara" aria-label="Kişi ara"></div>' +
      '<div class="msj-kliste" id="ek-liste" role="list"></div></aside><div class="msj-pano" id="ek-pano"></div></div></section>';
    listeCiz(); panoCiz();
  }
  function listeCiz() {
    var el = document.getElementById('ek-liste'); if (!el) return;
    var l = suzulmus();
    if (!l.length) { el.innerHTML = '<p class="msj-bos">' + (K.length ? 'Bu aramayla kimse yok.' : 'Henüz başka onaylı personel yok.') + '</p>'; return; }
    el.innerHTML = (S.toplu ? '<label class="ek-hepsi"><input type="checkbox" id="ek-hepsi"> Listedekilerin hepsi (' + l.length + ')</label>' : '') + l.map(function (x) {
      var av = x.foto ? '<img class="msj-av" src="' + x.foto + '" alt="">' : '<span class="msj-av">' + hx(basHarf(x.ad)) + '</span>';
      return '<' + (S.toplu ? 'label' : 'button type="button"') + ' role="listitem" class="msj-k' + (x.id === S.kisi && !S.toplu ? ' on' : '') + (x.okunmamis ? ' yeni' : '') + '" data-kisi="' + x.id + '">' +
        (S.toplu ? '<input type="checkbox" data-sec="' + x.id + '"' + (S.secili[x.id] ? ' checked' : '') + '>' : '') + av +
        '<span class="msj-kb"><span class="msj-ks"><b>' + hx(x.ad) + '</b><small>' + zaman(x.son_zaman) + '</small></span>' +
        '<span class="msj-ks"><small class="msj-on">' + hx(x.son_metin ? String(x.son_metin) : [x.unvan].concat(x.kurumlar || []).filter(Boolean).join(' · ')) + '</small>' +
        (x.okunmamis ? '<em class="msj-say">' + x.okunmamis + '</em>' : '') + '</span></span></' + (S.toplu ? 'label' : 'button') + '>';
    }).join('');
  }
  function seciliSay() { return Object.keys(S.secili).filter(function (k) { return S.secili[k]; }).length; }
  function panoCiz() {
    var el = document.getElementById('ek-pano'); if (!el) return;
    if (S.toplu) {
      el.innerHTML = '<div class="msj-bas"><b>Toplu mesaj</b><small>Soldan kişileri işaretle. Her birine ayrı bir mesaj olarak gider.</small></div>' +
        '<form class="ek-toplu" id="ek-form"><textarea id="ek-m" rows="4" maxlength="2000" placeholder="Mesajın"></textarea>' +
        '<div><button type="submit" class="btn primary" id="ek-gonder">Seçilenlere gönder (' + seciliSay() + ')</button> <button type="button" class="btn" id="ek-toplu-kapat">Vazgeç</button> <span class="note" id="ek-not"></span></div></form>';
      return;
    }
    var x = kisi(S.kisi);
    if (!x) { el.innerHTML = '<div class="msj-sec"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg><b>Bir kişi seç</b><span>Soldaki listeden kişiyi seçince yazışma burada açılır.</span></div>'; return; }
    el.innerHTML = '<div class="msj-bas"><button type="button" class="btn msj-geri" id="ek-geri" aria-label="Listeye dön">←</button><span><b>' + hx(x.ad) + '</b><small>' +
      hx([x.unvan].concat(x.kurumlar || []).filter(Boolean).join(' · ')) + '</small></span></div>' +
      '<div class="msj-akis" id="ek-akis">' + akisHtml() + '</div>' +
      '<form class="msj-yaz" id="ek-form"><div class="msj-kutu"><textarea id="ek-m" rows="1" maxlength="2000" placeholder="Mesaj yaz… (Enter gönderir, Shift+Enter alt satır)"></textarea></div>' +
      '<button class="msj-gonder" type="submit" aria-label="Gönder"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 21 12 3 4l2 8zM5 12h8"/></svg></button></form>' +
      '<p class="note" id="ek-not"></p>';
    var a = document.getElementById('ek-akis'); a.scrollTop = a.scrollHeight;
  }
  function akisHtml() {
    if (!S.liste.length) return '<p class="msj-bos">Henüz mesaj yok. İlk mesajı sen yaz.</p>';
    return S.liste.map(function (m) {
      return '<div class="msj-b ' + (m.ben ? 'ben' : 'o') + '"><div class="msj-t">' + hx(m.metin).replace(/\n/g, '<br>') + '</div>' +
        '<small class="msj-z">' + zaman(m.olusturma) + (m.toplu ? ' · toplu mesaj' : '') + (m.ben ? (m.okundu ? ' · ✓✓ Görüldü' : ' · ✓ Gönderildi') : '') + '</small></div>';
    }).join('');
  }
  function ac(id) {
    S.kisi = id; S.liste = [];
    try { history.replaceState(null, '', 'ekip.html?kisi=' + encodeURIComponent(id)); } catch (e) {}
    var app = document.getElementById('ek-app'); if (app) app.classList.add('sohbet-acik');
    listeCiz(); panoCiz();
    return sb.rpc('pm_yazisma', { p_kisi: id }).then(function (r) {
      if (r.error) throw r.error;
      if (S.kisi !== id) return;
      S.liste = r.data || []; var k = kisi(id); if (k) k.okunmamis = 0;
      listeCiz(); panoCiz(); if (typeof daYanSayGetir === 'function') daYanSayGetir();
    }).catch(function (e) { var n = document.getElementById('ek-not'); if (n) n.textContent = hata(e); });
  }
  kok.addEventListener('input', function (e) { if (e.target.id === 'ek-ara') { S.ara = e.target.value; listeCiz(); } });
  kok.addEventListener('change', function (e) {
    if (e.target.id === 'ek-kurum') { S.kurum = e.target.value; listeCiz(); }
    if (e.target.dataset.sec) { S.secili[e.target.dataset.sec] = e.target.checked; var g = document.getElementById('ek-gonder'); if (g) g.textContent = 'Seçilenlere gönder (' + seciliSay() + ')'; }
    if (e.target.id === 'ek-hepsi') { suzulmus().forEach(function (x) { S.secili[x.id] = e.target.checked; }); var m = (document.getElementById('ek-m') || {}).value; listeCiz(); panoCiz(); if (m) document.getElementById('ek-m').value = m; document.getElementById('ek-hepsi').checked = e.target.checked; }
  });
  kok.addEventListener('click', function (e) {
    if (e.target.id === 'ek-toplu-ac') { S.toplu = !S.toplu; listeCiz(); panoCiz(); return; }
    if (e.target.id === 'ek-toplu-kapat') { S.toplu = false; S.secili = {}; listeCiz(); panoCiz(); return; }
    if (e.target.id === 'ek-geri') { S.kisi = ''; document.getElementById('ek-app').classList.remove('sohbet-acik'); listeCiz(); panoCiz(); return; }
    var k = e.target.closest('button[data-kisi]'); if (k && !S.toplu) ac(k.dataset.kisi);
  });
  kok.addEventListener('keydown', function (e) {
    if (e.target.id === 'ek-m' && e.key === 'Enter' && !e.shiftKey && !S.toplu) { e.preventDefault(); gonder(); }
  });
  kok.addEventListener('submit', function (e) { if (e.target.id === 'ek-form') { e.preventDefault(); gonder(); } });
  function gonder() {
    var t = document.getElementById('ek-m'), n = document.getElementById('ek-not'), m = t.value.trim();
    if (!m) return;
    var alicilar = S.toplu ? Object.keys(S.secili).filter(function (k) { return S.secili[k]; }) : [S.kisi];
    if (!alicilar.length) { n.textContent = 'Önce soldan kişi seç.'; return; }
    if (S.toplu && !confirm('Mesaj ' + alicilar.length + ' kişinin her birine ayrı ayrı gidecek. Gönderilsin mi?')) return;
    n.textContent = 'Gönderiliyor…';
    sb.rpc('pm_gonder', { p_alicilar: alicilar, p_metin: m }).then(function (r) {
      if (r.error) throw r.error;
      t.value = '';
      if (S.toplu) { n.textContent = (r.data && r.data.gonderilen || 0) + ' kişiye gönderildi.'; S.secili = {}; return kisilerGetir().then(listeCiz); }
      n.textContent = ''; return kisilerGetir().then(function () { return ac(S.kisi); });
    }).catch(function (er) { n.textContent = hata(er); });
  }
  setInterval(function () {
    if (document.hidden || !sb || !document.getElementById('ek-app') || S.toplu) return;
    var once = kisi(S.kisi), z = once && once.son_zaman;
    kisilerGetir().then(function () {
      listeCiz(); var k = kisi(S.kisi);
      if (k && (k.okunmamis || k.son_zaman !== z)) ac(S.kisi);
    }).catch(function () {});
  }, 15000);
}
