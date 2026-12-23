/* Öğretmen için Scratch oynatıcı + otomatik değerlendirme penceresi (elle yazıldı).
   ScOynat.ac({ baslik, ogrenci, getir: () => Promise<base64 .sb3>, mevcut: { seviye, not, rozet },
                kaydet: (sonuc) => Promise })   // sonuc: { puan, seviye, not, rozet, analiz }
   Sol tarafta gerçek Scratch oynatıcı (scratch3/index.html?oynat=1, öğretmen bayrağa basıp dener,
   "Kodlara bak" ile betikleri görür; hiçbir şey öğrencinin projesine kaydedilmez).
   Sağ tarafta ScDeg.analiz sonucu: senaryo, ölçüt puanları, güçlü yönler, öneriler, not taslağı.
   kaydet verilmezse pencere yalnız gösterir (öğretmenin öğrenci görünümü). */
(function () {
  'use strict';
  var SEV = { 1: 'Henüz değil', 2: 'Kısmen', 3: 'Biliyor' };
  var ROZ = (typeof ROZETLER !== 'undefined' && ROZETLER) || ['Yıldız Kodlayıcı', 'Yaratıcı Tasarım', 'Hata Avcısı', 'Süper Paylaşım', 'Takım Kaptanı'];
  function hx(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function b64Buf(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
  function seviyeOf(p) { return p >= 70 ? 3 : p >= 40 ? 2 : 1; }

  function stil() {
    if (document.getElementById('sco-stil')) return;
    var st = document.createElement('style'); st.id = 'sco-stil';
    st.textContent =
      '.sco-ort{position:fixed;inset:0;z-index:3000;background:rgba(15,23,42,.6);display:flex;align-items:stretch;justify-content:center;padding:14px}' +
      '.sco{background:var(--bg,#fff);color:var(--ink,#111);border-radius:14px;display:flex;flex-direction:column;width:100%;max-width:1400px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
      '.sco-bas{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line,#e5e7eb)}.sco-bas h2{font-size:17px;margin:0;flex:1}' +
      '.sco-gov{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(320px,1fr);flex:1;min-height:0}' +
      '.sco-sahne{background:#e9f1fc;position:relative;min-height:300px}.sco-sahne iframe{width:100%;height:100%;border:0;display:block}' +
      '.sco-sag{overflow:auto;padding:14px 16px;display:grid;gap:12px;align-content:start}' +
      '.sco-puan{display:flex;align-items:center;gap:12px}.sco-puan .buyuk{font-size:38px;font-weight:800;line-height:1}.sco-puan small{color:var(--mut,#667)}' +
      '.sco-sag h3{font-size:14px;margin:4px 0 2px}.sco-sag ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.45}' +
      '.sco-ol{width:100%;border-collapse:collapse;font-size:13px}.sco-ol td{padding:5px 4px;border-bottom:1px solid var(--line,#eee);vertical-align:top}.sco-ol td.p{text-align:right;white-space:nowrap;font-weight:700}' +
      '.sco-ol small{color:var(--mut,#667)}.sco-cubuk{height:6px;border-radius:3px;background:#e5e7eb;margin-top:3px}.sco-cubuk i{display:block;height:100%;border-radius:3px;background:#4c97ff}' +
      '.sco-bt{display:flex;flex-wrap:wrap;gap:6px}.sco-bt span{font-size:12px;background:#eef2ff;color:#3730a3;border-radius:10px;padding:3px 8px}' +
      '.sco-form{display:grid;gap:8px;border-top:1px solid var(--line,#e5e7eb);padding-top:10px}.sco-form .satir{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
      '.sco-form textarea{width:100%;min-height:80px;font:inherit;padding:8px;border-radius:8px;border:1px solid var(--line,#ccc)}' +
      '.sco-form input[type=number]{width:80px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line,#ccc)}' +
      '.sco-yukle{color:var(--mut,#667);font-size:14px}.sco-uyari{font-size:12px;color:var(--mut,#667)}' +
      '@media (max-width:900px){.sco-ort{padding:0}.sco{border-radius:0}.sco-gov{grid-template-columns:1fr;grid-template-rows:56vw auto;overflow:auto}.sco-sahne{min-height:56vw}}';
    document.head.appendChild(st);
  }

  function sagCiz(kok, a, o, durum) {
    var mev = o.mevcut || {};
    var puan = durum.puan, sv = durum.seviye;
    var olcut = a.olcut.map(function (x) {
      return '<tr><td>' + hx(x.ad) + '<br><small>' + hx(x.aciklama) + '</small><div class="sco-cubuk"><i style="width:' + Math.round(100 * x.puan / x.en) + '%"></i></div></td><td class="p">' + x.puan + ' / ' + x.en + '</td></tr>';
    }).join('');
    var bt = Object.keys(a.boyut).map(function (k) { return '<span>' + hx(ScDeg.BOYUT_AD[k]) + ' ' + a.boyut[k] + '/3</span>'; }).join('');
    var ist = a.istatistik;
    kok.innerHTML =
      '<div class="sco-puan"><div class="buyuk" id="sco-toplam">' + puan + '</div><div><b>/ 100 · ' + hx(SEV[sv]) + '</b><br><small>Sistemin önerdiği puan: ' + a.toplam + ' · Tür: ' + hx(a.turAd) + '</small></div></div>' +
      '<div><h3>Senaryo (betiklere bakarak)</h3><ul>' + a.senaryo.map(function (c) { return '<li>' + hx(c) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3>Puan ayrıntısı</h3><table class="sco-ol">' + olcut + '</table></div>' +
      '<div><h3>Kodlama boyutları</h3><div class="sco-bt">' + bt + '</div><p class="sco-uyari">' + ist.kukla + ' kukla · ' + ist.dekor + ' dekor · ' + ist.blok + ' blok · ' + ist.betik + ' betik · ' + ist.degisken + ' değişken · ' + ist.ses + ' ses' + (ist.kopuk ? ' · ' + ist.kopuk + ' boşta yığın' : '') + '</p></div>' +
      (a.guclu.length ? '<div><h3>Güçlü yönler</h3><ul>' + a.guclu.map(function (c) { return '<li>' + hx(c) + '</li>'; }).join('') + '</ul></div>' : '') +
      (a.oneri.length ? '<div><h3>Geliştirme önerileri</h3><ul>' + a.oneri.map(function (c) { return '<li>' + hx(c) + '</li>'; }).join('') + '</ul></div>' : '') +
      (o.kaydet
        ? '<div class="sco-form">' +
            '<div class="satir"><label>Puan <input type="number" id="sco-p" min="0" max="100" value="' + puan + '"></label>' +
            '<select id="sco-sv" aria-label="Kazanım">' + [3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (sv === n ? ' selected' : '') + '>Kazanım: ' + n + ' · ' + SEV[n] + '</option>'; }).join('') + '</select>' +
            '<select id="sco-rz" aria-label="Rozet"><option value="">Rozet yok</option>' + ROZ.map(function (r) { return '<option' + (mev.rozet === r ? ' selected' : '') + '>' + hx(r) + '</option>'; }).join('') + '</select></div>' +
            '<label>Öğrenciye not<textarea id="sco-not" maxlength="500">' + hx(durum.not) + '</textarea></label>' +
            '<div class="satir"><button class="btn primary" type="button" id="sco-kaydet">Değerlendirmeyi Kaydet</button><span id="sco-msj" class="sco-uyari"></span></div>' +
            '<p class="sco-uyari">Puan sistemin önerisidir; değiştirebilirsin. Kaydedince puan öğrencinin projesine ve kazanım karnesine işlenir.</p>' +
          '</div>'
        : '<p class="sco-uyari">Bu puan sistemin önerisidir. Değerlendirmeyi Sınıf sayfasındaki Projeler sekmesinden kaydedebilirsin.</p>');
  }

  function ac(o) {
    stil();
    var eski = document.querySelector('.sco-ort'); if (eski) eski.remove();
    var ort = document.createElement('div'); ort.className = 'sco-ort';
    ort.innerHTML = '<div class="sco" role="dialog" aria-modal="true" aria-label="Projeyi oynat ve değerlendir">' +
      '<div class="sco-bas"><h2>▶ ' + hx(o.baslik || 'Scratch projesi') + (o.ogrenci ? ' <small style="font-weight:400;color:var(--mut,#667)">· ' + hx(o.ogrenci) + '</small>' : '') + '</h2>' +
      '<button class="btn" type="button" data-sco="kapat">✕ Kapat</button></div>' +
      '<div class="sco-gov"><div class="sco-sahne"><iframe src="scratch3/index.html?oynat=1" title="Projeyi oynat" allow="fullscreen; microphone; camera"></iframe></div>' +
      '<div class="sco-sag"><p class="sco-yukle">Scratch açılıyor ve proje yükleniyor… (ilk açılış biraz sürebilir)</p></div></div></div>';
    document.body.appendChild(ort);
    var sag = ort.querySelector('.sco-sag'), a = null, durum = null, buf = null, apiH = null;
    function sorun(m) { sag.innerHTML = '<p class="sco-yukle" role="alert">' + hx(m) + '</p><button class="btn primary" type="button" data-sco="tekrar">Yeniden dene</button>'; }
    var sure = setTimeout(function () { if (!apiH) sorun('Scratch açılamadı. İnternet bağlantısı yavaş olabilir ya da ağ dosyaları engelliyor olabilir.'); }, 75000);
    function kapat() { clearTimeout(sure); window.daScratch3OynatHazir = null; ort.remove(); document.removeEventListener('keydown', tus); }
    function tus(e) { if (e.key === 'Escape') kapat(); }
    document.addEventListener('keydown', tus);
    ort.addEventListener('click', function (e) {
      if (e.target === ort || (e.target.closest && e.target.closest('[data-sco="kapat"]'))) { kapat(); return; }
      if (e.target.closest && e.target.closest('[data-sco="tekrar"]')) { kapat(); ac(o); return; }
      if (e.target.id === 'sco-kaydet') {
        var b = e.target, m = ort.querySelector('#sco-msj'); b.disabled = true; m.textContent = 'Kaydediliyor…';
        var p = Math.max(0, Math.min(100, parseInt(ort.querySelector('#sco-p').value, 10) || 0));
        var notMetni = ort.querySelector('#sco-not').value.replace(/^\s*Puan\s+\d+\s*\/\s*100\.?\s*/i, '').trim();
        Promise.resolve(o.kaydet({ puan: p, seviye: parseInt(ort.querySelector('#sco-sv').value, 10), not: ('Puan ' + p + '/100. ' + notMetni).slice(0, 500), notPuansiz: notMetni.slice(0, 500), rozet: ort.querySelector('#sco-rz').value || null, analiz: a }))
          .then(function () { m.textContent = 'Kaydedildi ✓'; b.disabled = false; })
          .catch(function (er) { m.textContent = 'Kaydedilemedi: ' + ((er && er.message) || er); b.disabled = false; });
      }
    });
    ort.addEventListener('input', function (e) {
      if (e.target.id !== 'sco-p' || !durum) return;
      var p = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
      ort.querySelector('#sco-toplam').textContent = p;
      var svEl = ort.querySelector('#sco-sv'); if (svEl) svEl.value = String(seviyeOf(p));
      var nt = ort.querySelector('#sco-not'); if (nt) nt.value = nt.value.replace(/^\s*Puan\s+\d+\s*\/\s*100\./i, 'Puan ' + p + '/100.');
    });
    function degerlendir() {
      if (!apiH || !buf) return;
      apiH.ac(buf.slice(0)).then(function () {
        try {
          a = ScDeg.analiz(apiH.json());
          var mev = o.mevcut || {};
          var onceki = mev.puan != null ? mev.puan : null;
          durum = { puan: onceki != null ? onceki : a.toplam, seviye: onceki != null ? (mev.seviye || seviyeOf(onceki)) : a.seviye, not: mev.not ? (/^\s*Puan\s+\d+\s*\/\s*100/i.test(mev.not) ? mev.not.replace(/^\s*Puan\s+\d+/i, 'Puan ' + (onceki != null ? onceki : a.toplam)) : 'Puan ' + (onceki != null ? onceki : a.toplam) + '/100. ' + mev.not) : a.not.replace(/^Puan \d+/, 'Puan ' + (onceki != null ? onceki : a.toplam)) };
          sagCiz(sag, a, o, durum);
        } catch (er) { sorun('Proje oynatılıyor ama değerlendirme çıkarılamadı: ' + (er.message || er)); }
      }).catch(function (er) { sorun('Proje Scratch\'e yüklenemedi. Dosya bozuk ya da .sb3 olmayabilir. (' + ((er && er.message) || String(er)).slice(0, 160) + ')'); });
    }
    window.daScratch3OynatHazir = function (api) { apiH = api; degerlendir(); };
    Promise.resolve(o.getir()).then(function (b64) {
      if (!b64) throw new Error('Bu projede dosya yok.');
      buf = b64Buf(b64); degerlendir();
    }).catch(function (er) { sorun('Proje dosyası alınamadı: ' + ((er && er.message) || er)); });
    return { kapat: kapat };
  }

  window.ScOynat = { ac: ac };
})();
