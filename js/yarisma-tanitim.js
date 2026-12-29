/* Ders Atölyesi · Yarışma tanıtım sayfası (yarisma-tanitim.html?k=<kod>, docs/MIMARI.md 6.82, SQL 89)
   Velinin davet mesajındaki bağlantıyla girişsiz açtığı sayfa: yarışmanın bilgisi ve tanıtım PDF'ini indirme. Öğrenci bilgisi yoktur. */
function initYarismaTanitim() {
  var kok = document.getElementById('ytn'), hx = daHx, Y = null;
  var kod = (new URLSearchParams(location.search).get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function kutu(ic) { return '<section class="pkart">' + ic + '</section>'; }
  function tarih(t) { return t ? new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) : ''; }
  function yok(m) { kok.innerHTML = kutu('<h1>Yarışma tanıtımı</h1><p class="note">' + hx(m) + '</p>'); }
  if (!window.DA_AYAR || !DA_AYAR.url) return yok('Bu sayfa internete bağlı sitede açılır.');
  if (kod.length !== 12) return yok('Bağlantı eksik. Öğretmenin gönderdiği mesajdaki bağlantıyı yeniden açın.');
  function ciz() {
    var y = Y, boy = y.en_az && y.en_cok ? (y.en_az === y.en_cok ? y.en_az : y.en_az + '-' + y.en_cok) + ' kişilik takım' : y.en_cok ? 'En çok ' + y.en_cok + ' kişi' : y.en_az ? 'En az ' + y.en_az + ' kişi' : '';
    var bil = [['Düzenleyen', hx(y.duzenleyen)], ['Son başvuru', tarih(y.son_basvuru)], ['Yarışma günü', tarih(y.tarih)], ['Takım', boy],
      ['Site', y.baglanti && /^https?:\/\//i.test(y.baglanti) ? '<a href="' + hx(y.baglanti) + '" target="_blank" rel="noopener noreferrer">Yarışmanın sitesini aç</a>' : '']].filter(function (x) { return x[1]; });
    function bol(b, p) { return p ? '<h2>' + b + '</h2><p class="ytn-metin">' + hx(p) + '</p>' : ''; }
    kok.innerHTML = kutu('<p class="note">Yarışma tanıtımı</p><h1>' + hx(y.ad) + '</h1>' +
      (bil.length ? '<dl class="ytn-bilgi">' + bil.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' : '') +
      bol('Bu yarışma nedir?', y.nedir) + bol('Nasıl katılınır?', y.katilim) + bol('Ek bilgi', y.notlar) +
      '<p><button type="button" class="btn primary" data-a="pdf">Tanıtım PDF\'ini indir</button></p>' +
      '<p class="note">Çocuğunuzun katılıp katılmayacağını öğretmene yanıt olarak yazmanız yeterli.</p>');
  }
  kok.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a="pdf"]'); if (!b || !Y) return;
    b.disabled = true; b.textContent = 'Hazırlanıyor…';
    daTanitimPdf(Y).then(function (bayt) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bayt], { type: 'application/pdf' })); a.download = daTanitimDosyaAdi(Y);
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }).catch(function (x) { alert(x && x.message || 'PDF hazırlanamadı.'); })
      .then(function () { b.disabled = false; b.textContent = 'Tanıtım PDF\'ini indir'; });
  });
  daSupa().then(function (sb) { return sb.rpc('yarisma_tanitim', { p_kod: kod }); }).then(function (r) {
    if (r.error) throw r.error;
    if (!r.data) return yok('Bu yarışmanın tanıtımı artık açık değil. Öğretmenle görüşün.');
    Y = r.data; document.title = Y.ad + ' · Yarışma tanıtımı'; ciz();
  }).catch(function (e) { yok(e && (e.code === 'PGRST202' || e.code === '42883') ? 'Tanıtım sayfası henüz açılmadı.' : 'Bağlantı kurulamadı. İnterneti kontrol edip yeniden deneyin.'); });
}
