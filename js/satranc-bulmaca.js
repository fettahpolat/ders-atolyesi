/* Ders Atölyesi · Satranç bulmacaları (satranc.html, docs/MIMARI.md 6.44.1)
   Öğrencinin tek başına çözdüğü 8 basamak. Bulmacalar js/satranc-bulmaca-veri.js içindedir (kaynak/satranc/ üretir ve denetler).
   daSatrancBulmaca(k) → satranç sayfasının (js/satranc.js) bulmaca bölümü. k: {S, hx, ciz, rpc, tahta, cagri}
   - Kural bilgisi daSatranc'tadır; doğru hamle tektir. Mat bulmacasının son adımında mat eden her hamle doğru sayılır.
   - Kayıt: öğrencide sunucuda (ogr_satranc_bulmaca, SQL 74), öteki herkeste bu tarayıcıda. SQL 74 yoksa ya da internet kesikse
     öğrencinin çözdüğü bu tarayıcıda bekler, sonraki açılışta gönderilir. Not değildir, sıralama yoktur. */
var DA_BULMACA_BASAMAK = [
  { k: 'al', ad: 'Bedava taşı al', ne: 'Rakip bir taşını korumayı unutmuş. Bul ve al.' },
  { k: 'mat1', ad: 'Tek hamlede mat', ne: 'Şah çek, rakip şahın kaçacak yeri kalmasın.' },
  { k: 'catal', ad: 'Çatal', ne: 'Tek taşınla iki taşa birden saldır, birini mutlaka alırsın.' },
  { k: 'mat1z', ad: 'Tek hamlede mat: zor', ne: 'Tahta daha kalabalık. Bütün şah çekişlere bak.' },
  { k: 'sis', ad: 'Açmaz ve şiş', ne: 'Aynı çizgideki iki taştan yararlan: öndeki kıpırdarsa arkadaki açıkta kalır.' },
  { k: 'mat2', ad: 'İki hamlede mat', ne: 'Önce hazırla, sonra mat et. Rakibin cevabını da düşün.' },
  { k: 'karma', ad: 'Karışık', ne: 'Ne arayacağını söylemiyoruz. Gerçek oyundaki gibi en iyi hamleyi sen bul.' },
  { k: 'mat3', ad: 'Üç hamlede mat', ne: 'En zor basamak. Üç hamle ilerisini gör.' }
];

function daSatrancBulmaca(k) {
  var S = k.S, L = DA_BULMACA_BASAMAK, V = window.DA_BULMACA || {}, YER = 'da_satranc_bulmaca';
  var B = null, C = {}, BEK = {}, NO = 0, KIRLI = {}, kayitHata = false, SINIF = null;
  var DEG = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 99 };
  var IYE = { P: 'Piyonun', N: 'Atın', B: 'Filin', R: 'Kalen', Q: 'Vezirin', K: 'Şahın' }, KORU = { P: 'piyonunu', N: 'atını', B: 'filini', R: 'kalesini', Q: 'vezirini' };
  var YON = { P: 'piyona', N: 'ata', B: 'file', R: 'kaleye', Q: 'vezire', K: 'şaha' };
  L = L.filter(function (b) { return (V[b.k] || []).length; });
  function toplam() { return L.reduce(function (n, b) { return n + V[b.k].length; }, 0); }
  function cozulen(b) { var n = 0; (b ? [b] : L).forEach(function (x) { V[x.k].forEach(function (_, i) { if ((x.k + '-' + (i + 1)) in C) n++; }); }); return n; }
  function ilkBos(b, sonra) { // b basamağında sıradaki çözülmemiş bulmaca; sonra: bu sıradan sonrası önce
    var n = V[b.k].length; for (var i = 0; i < n; i++) { var j = ((sonra || 0) + i) % n; if (!((b.k + '-' + (j + 1)) in C)) return j; } return -1;
  }

  /* ---------- kayıt */
  function anahtar() { if (S.kim !== 'ogrenci') return YER; var o = {}; try { o = JSON.parse(localStorage.getItem('da_ogr_ozet') || '{}') || {}; } catch (e) {} return YER + '_' + (o.sube || '') + '_' + (o.ad || ''); }
  function oku() { try { var v = JSON.parse(localStorage.getItem(anahtar()) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function sakla(v) { try { Object.keys(v).length ? localStorage.setItem(anahtar(), JSON.stringify(v)) : localStorage.removeItem(anahtar()); } catch (e) {} }
  function kat(x) { Object.keys(x || {}).forEach(function (a) { C[a] = C[a] === true || x[a] === true; }); }
  function gonder() { // bekleyenleri yollar, sunucudaki hâli alır
    var g = BEK;
    return k.rpc('ogr_satranc_bulmaca', { p_token: S.tok, p_cozulen: g }).then(function (r) {
      kayitHata = false; kat(r); BEK = Object.keys(BEK).reduce(function (y, a) { if (!(a in g) || (BEK[a] && !g[a])) y[a] = BEK[a]; return y; }, {}); sakla(BEK);
    }, function () { kayitHata = true; });
  }
  function basla() { // giriş bilgisi belli olunca
    var v = oku(); kat(v); if (S.kim !== 'ogrenci') return;
    BEK = v; gonder().then(k.ciz);
  }
  function yaz(kod, temiz) {
    var y = {}; y[kod] = temiz; kat(y);
    if (S.kim !== 'ogrenci') return sakla(C);
    BEK = Object.assign({}, BEK); BEK[kod] = BEK[kod] === true || temiz; sakla(BEK); gonder().then(k.ciz);
  }

  /* ---------- bulmaca */
  function coz(s) { // 'FEN|hamleler|tür' → {hal, m, tur}
    var p = s.split('|'), f = p[0].split(' '), t = f[0].replace(/\//g, '').replace(/\d/g, function (n) { return '.'.repeat(+n); });
    return { hal: { t: t, s: f[1], r: f[2] === '-' ? '' : f[2], e: f[3] === '-' ? null : daSatranc.kare(f[3]), y: 0, h: [], g: [], sonuc: null, sebep: null }, m: p[1].split(' '), tur: p[2] };
  }
  function ac(b, i) {
    NO++; var x = coz(V[b.k][i]);
    B = { b: b, i: i, kod: b.k + '-' + (i + 1), bas: x.hal, m: x.m, tur: x.tur, renk: x.hal.s, adim: 0, durum: 'oyna', mesaj: '', ipucu: 0 };
    S.ekran = 'bulmaca'; S.oyun = null; S.d = x.hal; S.sec = S.terfi = S.sor = null; S.rakip = -1; S.cevir = false; S.hata = S.uyari = ''; k.ciz();
  }
  function listeAc() { NO++; B = null; S.ekran = 'bulmacalar'; S.oyun = S.d = S.sec = S.terfi = S.sor = null; S.hata = ''; k.ciz(); window.scrollTo(0, 0); }
  function matMi() { return /^mat/.test(B.tur); }
  function kalan() { return Math.ceil((B.m.length - B.adim) / 2); }
  function sonra(ms, is) { var n = NO; setTimeout(function () { if (n === NO && S.ekran === 'bulmaca') is(); }, ms); }
  function cevaplar(n) { var l = []; for (var i = 0; i < 64; i++) if (n.t[i] !== '.') daSatranc.gidis(n, i).forEach(function (h) { l.push([i, h]); }); return l; }
  /* Yanlış hamlenin nedeni: kuraldan okunur, uydurulmaz */
  function neden(d, n, u) {
    var h = daSatranc.kare(u.slice(2)), l = cevaplar(n), sah = daSatranc.sahta(n.t, n.s), al = l.some(function (x) { return x[1] === h; });
    if (n.sebep === 'pat') return 'Bu hamle pat yapar: rakibin oynayacak hamlesi kalmaz ve oyun berabere biter.';
    if (matMi()) {
      if (!sah) return kalan() === 1 ? 'Bu hamle şah çekmiyor. Mat eden hamle mutlaka şah çeker.' : 'Rakip bundan kurtuluyor. ' + kalan() + ' hamlede mat eden başka bir hamle var.';
      var kr = n.t.indexOf(n.s === 'w' ? 'K' : 'k'), kac = l.filter(function (x) { return x[0] === kr; })[0];
      if (al) return 'Şah çektin ama rakip o taşı alabiliyor.';
      if (kac) return 'Şah çektin ama rakip şah ' + daSatranc.ad(kac[1]) + ' karesine kaçabiliyor.';
      return 'Şah çektin ama rakip araya taş koyabiliyor.';
    }
    if (al) return d.t[h] !== '.' ? 'O taş korunuyor: rakip seninkini geri alabilir.' : 'Rakip taşını orada alabiliyor.';
    return 'Daha iyi bir hamle var. Yeniden bak.';
  }
  function hedefler() { // çatalda oynayan taşın saldırdığı iki değerli taş
    var n = daSatranc.oyna(B.bas, B.m[0]), h = daSatranc.kare(B.m[0].slice(2));
    return daSatranc.gidis({ t: n.t, s: B.renk, r: '', e: null }, h).map(function (x) { return n.t[x].toUpperCase(); }).filter(function (c) { return DEG[c] >= 3; }).sort(function (a, b) { return DEG[b] - DEG[a]; }).slice(0, 2);
  }
  function acikla() {
    var h = daSatranc.kare(B.m[0].slice(2)), x;
    if (matMi()) return 'Şah mat! Rakip şah kaçamıyor, araya taş koyamıyor, şah çeken taşı da alamıyor.';
    if (B.tur === 'al') return 'Rakip ' + KORU[B.bas.t[h].toUpperCase()] + ' korumamıştı, bedava aldın.';
    if (B.tur === 'catal') { x = hedefler(); return 'Çatal: ' + IYE[B.bas.t[daSatranc.kare(B.m[0])].toUpperCase()] + ' aynı anda ' + (x[0] === x[1] ? 'iki ' + YON[x[0]] : YON[x[0]] + ' ve ' + YON[x[1]]) + ' saldırdı. Rakip ikisini birden kurtaramadı.'; }
    if (B.tur === 'acmaz') return 'Açmaz: öndeki taş kıpırdarsa arkasındaki daha değerli taş açıkta kalırdı.';
    if (B.tur === 'sis') return 'Şiş: öndeki değerli taş kaçınca arkasındakini aldın.';
    return 'Açarak saldırı: bir taşını çekince arkasındaki taşının yolu açıldı.';
  }
  function hamle(u) {
    if (!B || B.durum !== 'oyna') return;
    var d = S.d, n = daSatranc.oyna(d, u); if (!n) return k.ciz();
    if (u !== B.m[B.adim] && !(matMi() && B.adim === B.m.length - 1 && n.sebep === 'mat')) {
      KIRLI[B.kod] = 1; B.mesaj = neden(d, n, u); B.durum = 'yanlis'; S.d = n; k.ciz();
      return sonra(1300, function () { S.d = d; B.durum = 'oyna'; k.ciz(); });
    }
    S.d = n; B.adim++; B.mesaj = ''; B.ipucu = 0;
    if (B.adim >= B.m.length) { B.durum = 'bitti'; yaz(B.kod, !KIRLI[B.kod]); return k.ciz(); }
    B.durum = 'rakip'; k.ciz(); sonra(700, rakipOyna);
  }
  function rakipOyna() { S.d = daSatranc.oyna(S.d, B.m[B.adim++]); B.durum = 'oyna'; k.ciz(); }
  function goster() { // çözümü baştan sona oynatır; çözülmüş sayılmaz
    NO++; KIRLI[B.kod] = 1; B.durum = 'goster'; B.mesaj = ''; B.adim = 0; S.d = B.bas; S.sec = S.terfi = null; k.ciz();
    (function adim() { sonra(900, function () { S.d = daSatranc.oyna(S.d, B.m[B.adim++]); if (B.adim >= B.m.length) B.durum = 'gosterildi'; k.ciz(); if (B.adim < B.m.length) adim(); }); })();
  }
  function ipucu() {
    var u = B.m[B.adim], f = daSatranc.kare(u); KIRLI[B.kod] = 1; B.ipucu = Math.min(2, B.ipucu + 1); B.mesaj = ''; S.terfi = null; S.sec = f;
    k.ciz();
  }

  /* ---------- çizim */
  function kart() { // satranç sayfasındaki kutu
    if (!L.length) return ''; var n = cozulen(), t = toplam();
    return '<section class="pkart sbm-kart"><div><h2>Tek başına: bulmacalar</h2><p class="note">Kolaydan zora ' + L.length + ' basamak, ' + t + ' bulmaca. ' + (n ? n + ' tanesini çözdün.' : 'Bedava taşı almakla başlar, üç hamlede mata kadar gider.') + '</p></div><div class="ad-duzen"><button type="button" class="btn primary" data-sb="liste">' + (n ? 'Kaldığın yerden devam et' : 'Bulmaca çöz') + '</button>' +
      (SINIF ? '<button type="button" class="btn" data-sb="sinif">Öğrencilerimin çözdükleri</button>' : '') + '</div></section>';
  }
  function cubuk(n, t) { return '<span class="sbm-cubuk" role="img" aria-label="' + t + ' bulmacadan ' + n + ' tanesi çözüldü"><i style="width:' + Math.round(100 * n / t) + '%"></i></span>'; }
  function listeHtml() {
    var ilk = true;
    return k.cagri() + '<section class="pkart"><h1>Satranç bulmacaları</h1><p class="note">Her bulmacada tek doğru hamle var. İstediğin basamaktan başlayabilirsin; yanlış yapınca bir şey kaybetmezsin.</p><ol class="sbm-liste">' + L.map(function (b, i) {
      var n = cozulen(b), t = V[b.k].length, bitti = n === t, sira = !bitti && ilk; if (sira) ilk = false;
      return '<li' + (sira ? ' class="sbm-sira"' : '') + '><span class="sbm-no">' + (i + 1) + '</span><div><b>' + b.ad + '</b><small>' + b.ne + '</small>' + cubuk(n, t) + '<em>' + n + ' / ' + t + '</em></div><button type="button" class="btn' + (sira ? ' primary' : '') + '" data-sb="basamak" data-b="' + i + '" aria-label="' + b.ad + ': ' + (bitti ? 'tekrar çöz' : n ? 'devam et' : 'başla') + '">' + (bitti ? 'Tekrar çöz' : n ? 'Devam et' : 'Başla') + '</button></li>';
    }).join('') + '</ol><div class="ad-duzen"><button type="button" class="btn" data-is="salon">Satranç sayfasına dön</button></div></section>';
  }
  function gorev() {
    var n = kalan(), g = B.b.k === 'karma' && !bittiMi() ? 'En iyi hamleyi bul' : matMi() ? (n > 1 ? n + ' hamlede mat et' : 'Tek hamlede mat et') : B.tur === 'al' ? 'Korunmayan taşı bul ve al' : B.adim > 0 ? 'Şimdi taşı kazan' : B.tur === 'catal' ? 'İki taşa birden saldır' : 'Taş kazandıran hamleyi bul';
    return bittiMi() ? B.b.ad : g;
  }
  function bittiMi() { return !!B && (B.durum === 'bitti' || B.durum === 'gosterildi'); }
  function durum() {
    var r = B.renk === 'w' ? 'Beyaz' : 'Siyah';
    if (B.durum === 'bitti') return ['bitti', 'Doğru!', acikla()];
    if (B.durum === 'gosterildi') return ['', 'Çözüm buydu', acikla() + ' Baştan alıp bir de kendin oyna.'];
    if (B.durum === 'goster') return ['', 'Çözüm oynanıyor', 'Hamleleri izle.'];
    if (B.durum === 'rakip') return ['iyi', 'Doğru, devam et', 'Rakip oynuyor…'];
    if (B.durum === 'yanlis' || B.mesaj) return ['yanlis', 'Bu hamle değil', B.mesaj];
    if (B.ipucu === 1) return ['', 'İpucu', 'Bu taşla oynayacaksın: ' + daSatranc.ad(daSatranc.kare(B.m[B.adim])) + '. Nereye gitmeli?'];
    if (B.ipucu === 2) return ['', 'İpucu', 'Gideceği kare: ' + B.m[B.adim].slice(2, 4) + '.'];
    return ['', r + 'sın, sıra sende', S.sec === null ? 'Oynayacağın taşa dokun.' : 'Gideceği kareye dokun.'];
  }
  function sonraki() { // bitince önerilecek bulmaca: aynı basamakta çözülmemiş, yoksa sonraki basamak
    var j = ilkBos(B.b, B.i + 1); if (j >= 0 && j !== B.i) return [B.b, j];
    if (j < 0) for (var i = L.indexOf(B.b) + 1; i < L.length; i++) if (ilkBos(L[i]) >= 0) return [L[i], ilkBos(L[i])];
    return B.i + 1 < V[B.b.k].length ? [B.b, B.i + 1] : null;
  }
  function html() {
    var y = durum(), son = bittiMi(), s = son ? sonraki() : null, dug = '', oy = B.durum === 'oyna';
    if (son) dug = (s ? '<button type="button" class="btn primary" data-sb="git" data-b="' + L.indexOf(s[0]) + '" data-i="' + s[1] + '">' + (s[0] === B.b ? 'Sonraki bulmaca' : 'Sonraki basamak: ' + s[0].ad) + '</button>' : '') + '<button type="button" class="btn" data-sb="bastan">Baştan</button>';
    else dug = '<button type="button" class="btn" data-sb="ipucu"' + (oy && B.ipucu < 2 ? '' : ' disabled') + '>' + (B.ipucu ? 'Bir ipucu daha' : 'İpucu') + '</button><button type="button" class="btn" data-sb="goster"' + (oy ? '' : ' disabled') + '>Çözümü göster</button>' + (B.adim ? '<button type="button" class="btn" data-sb="bastan"' + (oy ? '' : ' disabled') + '>Baştan</button>' : '');
    return k.cagri() + '<div class="st-oyun' + (k.uc() ? ' uc' : '') + '"><div class="st-sol"><div class="sbm-gorev"><span class="st-renk ' + B.renk + '"></span><h1>' + gorev() + '</h1></div><div class="st-cer">' + k.tahta() + '</div></div>' +
      '<aside class="pkart st-yan"><p class="st-durum sbm-durum ' + y[0] + '" role="status"><b>' + y[1] + '</b><small>' + y[2] + '</small></p><div class="st-dug">' + dug + '</div>' +
      '<div class="sbm-sec"><h2>' + B.b.ad + '</h2><div class="sbm-izgara">' + V[B.b.k].map(function (_, i) { var c = C[B.b.k + '-' + (i + 1)]; return '<button type="button" class="' + (c === true ? 'temiz' : c === false ? 'coz' : '') + (i === B.i ? ' simdi' : '') + '" data-sb="git" data-b="' + L.indexOf(B.b) + '" data-i="' + i + '" aria-label="' + (i + 1) + '. bulmaca' + (c === true ? ', yardımsız çözüldü' : c === false ? ', çözüldü' : '') + '"' + (i === B.i ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<p class="sbm-anlam"><i class="temiz"></i>İlk denemede, ipucusuz <i class="coz"></i>Çözüldü</p></div>' + (kayitHata && S.kim === 'ogrenci' ? '<p class="note">Şu an kaydedilemiyor. Çözdüklerin bu bilgisayarda bekliyor.</p>' : '') + (S.uyari ? '<p class="note">' + S.uyari + '</p>' : '') +
      '<div class="st-dug"><button type="button" class="btn" data-sb="liste">Bütün basamaklar</button><button type="button" class="btn" data-is="gor">' + (k.uc() ? 'Düz tahta' : '3 boyutlu tahta') + '</button><button type="button" class="btn" data-is="ses" aria-pressed="' + S.ses + '">Ses: ' + (S.ses ? 'açık' : 'kapalı') + '</button></div></aside></div>';
  }

  /* ---------- öğretmen: öğrencilerin çözdükleri */
  function sinifGetir() { return k.rpc('ogt_satranc_bulmaca').then(function (r) { SINIF = r || []; }, function () { SINIF = null; }); }
  function sinifHtml() {
    return '<section class="pkart"><h1>Öğrencilerimin çözdüğü bulmacalar</h1><p class="note">Not değildir. “Yardımsız”, ipucu almadan ve ilk denemede çözdükleridir.</p>' + (SINIF && SINIF.length ? SINIF.map(function (s) {
      return '<h2 class="sbm-sube">' + k.hx(s.sube) + ' <small>' + k.hx([s.ders, s.kurum].filter(Boolean).join(' · ')) + '</small></h2><div class="sbm-tablo"><table class="ptab"><thead><tr><th>Öğrenci</th><th>Çözdüğü</th><th>Yardımsız</th><th>En ileri basamak</th></tr></thead><tbody>' + s.ogrenciler.map(function (o) {
        var en = L.filter(function (b) { return o.basamak && o.basamak[b.k]; }).pop(); return '<tr><td>' + k.hx(o.ad) + '</td><td>' + o.n + ' / ' + toplam() + '</td><td>' + o.yardimsiz + '</td><td>' + (en ? en.ad + ' (' + o.basamak[en.k] + ' / ' + V[en.k].length + ')' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (s.baslamayan ? '<p class="note">' + s.baslamayan + ' öğrenci henüz bulmaca çözmedi.</p>' : '');
    }).join('') : '<p class="pbos">Henüz bulmaca çözen öğrencin yok. Öğrenci sınıf kodu ve PIN ile girip Satranç sayfasından çözünce burada görünür.</p>') + '<div class="ad-duzen"><button type="button" class="btn" data-is="salon">Satranç sayfasına dön</button></div></section>';
  }
  function tik(v) { // data-sb düğmeleri
    if (v.sb === 'liste') listeAc();
    else if (v.sb === 'basamak') { var b = L[+v.b], i = ilkBos(b); ac(b, i < 0 ? 0 : i); window.scrollTo(0, 0); }
    else if (v.sb === 'git') ac(L[+v.b], +v.i);
    else if (v.sb === 'bastan') ac(B.b, B.i);
    else if (v.sb === 'ipucu') ipucu();
    else if (v.sb === 'goster') goster();
    else if (v.sb === 'sinif') { NO++; S.ekran = 'bulmaca-sinif'; S.d = null; k.ciz(); window.scrollTo(0, 0); sinifGetir().then(k.ciz); }
  }
  function adres() { // satranc.html#bulmaca, #bulmaca=catal, #bulmaca=catal-7
    var m = /^#bulmaca(?:=([a-z0-9]+)(?:-(\d+))?)?$/.exec(location.hash), b = m && L.filter(function (x) { return x.k === m[1]; })[0];
    if (!m || !L.length) return false; if (!b) { listeAc(); return true; }
    var i = m[2] ? Math.min(V[b.k].length, Math.max(1, +m[2])) - 1 : Math.max(0, ilkBos(b)); ac(b, i); return true;
  }
  return { basla: basla, adres: adres, kart: kart, tik: tik, hamle: hamle, sinifGetir: sinifGetir,
    html: function () { return S.ekran === 'bulmaca' ? html() : S.ekran === 'bulmacalar' ? listeHtml() : sinifHtml(); },
    acik: function () { return !!B && B.durum === 'oyna'; }, bas: function () { return B ? B.bas : null; }, renk: function () { return B ? B.renk : 'w'; }, bitti: function () { return !!B && B.durum === 'bitti'; },
    hedef: function () { return B && B.ipucu === 2 && B.durum === 'oyna' ? daSatranc.kare(B.m[B.adim].slice(2)) : -1; } };
}
