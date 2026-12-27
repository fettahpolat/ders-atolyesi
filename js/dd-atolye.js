/* Dijital Dünya 101 atölyeleri (oturum 1-9 ve 17-34): atolye-dijital-<no>.html
   İçerik sayfadaki #dd-veri JSON'undan gelir (kaynak/dijital_*_data.py, "oyun").
   Her bölümün türü (t): sinifla, sirala, sec, kur, liste, harf, labirent, sifre,
   ekran, terazi, tasarim, kitap, kurgu, ses.
   İnternet ve ayrı hesap gerekmez. Yazılan, çizilen, kaydedilen hiçbir şey sunucuya
   gitmez; sayfa kapanınca silinir. */
(function () {
  var kok = document.getElementById('dd');
  if (!kok) return;
  var B = JSON.parse(document.getElementById('dd-veri').textContent);
  var T = {}, bitti = {}, simdi = 0, kapat = null;

  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sirano(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function dg(ad, yazi, sinif) { return '<button type="button" data-a="' + ad + '" class="' + (sinif || '') + '">' + h(yazi) + '</button>'; }
  function bar(i, n) { return '<div class="mbar"><span style="width:' + (i / n * 100) + '%"></span></div>'; }
  function tikla(el, fn) { el.addEventListener('click', function (e) { var b = e.target.closest('button[data-a]'); if (b && el.contains(b) && !b.disabled) fn(b.dataset.a, b); }); }

  function cerceve() {
    kok.innerHTML = '<div class="dd-sek" role="tablist">' + B.map(function (b, i) {
      return '<button type="button" role="tab" data-b="' + i + '"><i>' + (i + 1) + '</i>' + h(b.b) + '</button>';
    }).join('') + '</div><div class="mstage dd-sahne" id="dd-s"></div>';
    kok.querySelector('.dd-sek').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) ac(+b.dataset.b); });
    ac(0);
  }
  function sekme() {
    kok.querySelectorAll('.dd-sek button').forEach(function (b, i) {
      b.classList.toggle('on', i === simdi); b.classList.toggle('ok', !!bitti[i]);
      b.setAttribute('aria-selected', i === simdi ? 'true' : 'false');
    });
  }
  function ac(i) {
    if (kapat) { kapat(); kapat = null; }
    simdi = i;
    var eski = document.getElementById('dd-s'), s = document.createElement('div');
    s.className = 'mstage dd-sahne'; s.id = 'dd-s';
    eski.parentNode.replaceChild(s, eski);
    sekme();
    var ust = document.createElement('p'); ust.className = 'mq dd-soru'; ust.textContent = B[i].soru || '';
    var ic = document.createElement('div');
    s.appendChild(ust); s.appendChild(ic);
    kapat = T[B[i].t](ic, B[i], function () { bitti[i] = 1; sekme(); }) || null;
  }
  function sonDugme() {
    return (simdi + 1 < B.length ? dg('sonraki', 'Sıradaki bölüm', 'go') : '') + dg('bastan', 'Baştan başla');
  }
  function sonIs(a) { if (a === 'sonraki') { ac(simdi + 1); return true; } if (a === 'bastan') { ac(simdi); return true; } return false; }
  function sonuc(ic, puan, n, not) {
    var o = puan / n;
    ic.innerHTML = '<div class="mscore">' + puan + ' / ' + n + '</div><p class="mtip">' +
      (o >= .85 ? 'Harika! Bu konuyu çok iyi biliyorsun.' : o >= .6 ? 'İyi iş. Şaşırdığın kartları bir daha düşün.' : 'Zorlandıysan sorun yok. Açıklamaları okuyup bir daha dene.') +
      '</p>' + (not ? '<div class="avpaper">' + h(not) + '</div>' : '') + '<div class="mbtns dd-son">' + sonDugme() + '</div>';
  }

  /* ---- sinifla: kartı doğru sepete koy. kart: [metin, sepet, neden] */
  T.sinifla = function (ic, b, son) {
    var q = kar(b.kart), i = 0, puan = 0, sepet = b.sepet.map(function () { return []; }), bek = false;
    function raf() { return '<div class="mcols dd-raf">' + b.sepet.map(function (s, j) { return '<div class="mcol"><b>' + h(s) + '</b>' + sepet[j].map(function (x) { return '<span class="dd-et">' + h(x) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>'; }
    function ciz(geri) {
      if (i >= q.length) { son(); sonuc(ic, puan, q.length, b.son); ic.insertAdjacentHTML('beforeend', raf()); return; }
      ic.innerHTML = '<p class="mstep">Kart ' + (i + 1) + ' / ' + q.length + '</p><div class="dd-kart">' + h(q[i][0]) + '</div>' +
        (geri || '<div class="mbtns">' + b.sepet.map(function (s, j) { return dg('s' + j, s); }).join('') + '</div>') + bar(i, q.length) + raf();
    }
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (a === 'ileri') { bek = false; i++; ciz(); return; }
      if (bek) return;
      var j = +a.slice(1), k = q[i], d = j === k[1]; bek = true;
      if (d) puan++;
      sepet[k[1]].push(k[0]);
      ciz('<div class="avfb ' + (d ? 'd' : 'y') + '"><b>' + (d ? 'Doğru! ' : 'Olmadı. Doğrusu: ' + h(b.sepet[k[1]]) + '. ') + '</b>' + h(k[2]) + '</div><div class="mbtns">' + dg('ileri', i + 1 < q.length ? 'Sıradaki kart' : 'Sonucu gör', 'go') + '</div>');
    });
    ciz();
  };

  /* ---- sec: çoktan seçmeli durum kartları. kart: [durum, [şıklar], doğru, neden] */
  T.sec = function (ic, b, son) {
    var q = kar(b.kart), i = 0, puan = 0, bek = false;
    function ciz(sec) {
      if (i >= q.length) { son(); sonuc(ic, puan, q.length, b.son); return; }
      var k = q[i], sira = k._s || (k._s = kar(sirano(k[1].length)));
      ic.innerHTML = '<p class="mstep">Durum ' + (i + 1) + ' / ' + q.length + '</p><div class="kistek">' + h(k[0]) + '</div><div class="kopts">' +
        sira.map(function (j) { var c = sec == null ? '' : j === k[2] ? ' dd-d' : j === sec ? ' dd-y' : ''; return '<button type="button" class="kopt' + c + '" data-a="s' + j + '"' + (sec == null ? '' : ' disabled') + '>' + h(k[1][j]) + '</button>'; }).join('') + '</div>' +
        (sec == null ? '' : '<div class="avfb ' + (sec === k[2] ? 'd' : 'y') + '" style="margin-top:14px"><b>' + (sec === k[2] ? 'Doğru! ' : 'Bir daha düşün. ') + '</b>' + h(k[3]) + '</div><div class="mbtns">' + dg('ileri', i + 1 < q.length ? 'Sıradaki' : 'Sonucu gör', 'go') + '</div>') + bar(i, q.length);
    }
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (a === 'ileri') { bek = false; i++; ciz(); return; }
      if (bek) return;
      bek = true; var j = +a.slice(1); if (j === q[i][2]) puan++; ciz(j);
    });
    ciz();
  };

  /* ---- sirala: adımlara doğru sırayla bas */
  T.sirala = function (ic, b, son) {
    var n = b.adim.length, sira = kar(sirano(n)), i = 0, hata = 0, msg = '';
    while (n > 2 && sira.every(function (x, j) { return x === j; })) sira = kar(sira);
    function ciz() {
      ic.innerHTML = '<ol class="dd-sira">' + b.adim.slice(0, i).map(function (a) { return '<li>' + h(a) + '</li>'; }).join('') + '</ol>' +
        (i < n ? '<p class="mstep">' + (i + 1) + '. adım hangisi?</p><div class="kopts">' + sira.filter(function (x) { return x >= i; }).map(function (x) { return '<button type="button" class="kopt" data-a="k' + x + '">' + h(b.adim[x]) + '</button>'; }).join('') + '</div>' + (msg ? '<p class="ovnote">' + h(msg) + '</p>' : '')
          : '<div class="avfb d"><b>Sıra tamam! </b>' + h(b.son || '') + (hata ? ' (' + hata + ' kez yanıldın.)' : ' Hiç yanılmadın.') + '</div><div class="mbtns">' + sonDugme() + '</div>') + bar(i, n);
    }
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (+a.slice(1) === i) { i++; msg = ''; if (i === n) son(); } else { hata++; msg = 'Bundan önce olması gereken bir adım var.'; }
      ciz();
    });
    ciz();
  };

  /* ---- kur: seçerek ve yazarak kart hazırla. alan: {ad, sec:[..]} ya da {ad, yaz:'ipucu'} ; kalip: [[başlık, '… {0} …'], ..] */
  T.kur = function (ic, b, son) {
    var v = b.alan.map(function (a) { return a.sec ? '' : ''; });
    ic.innerHTML = b.alan.map(function (a, i) {
      return '<div class="rrow"><b>' + h(a.ad) + '</b>' + (a.sec ? '<div class="rchips">' + a.sec.map(function (s, j) { return '<button type="button" class="rchip" data-a="c' + i + '-' + j + '">' + h(s) + '</button>'; }).join('') + '</div>'
        : a.uzun ? '<textarea rows="3" maxlength="400" data-i="' + i + '" placeholder="' + h(a.yaz) + '" aria-label="' + h(a.ad) + '"></textarea>' : '<input type="text" maxlength="90" autocomplete="off" data-i="' + i + '" placeholder="' + h(a.yaz) + '" aria-label="' + h(a.ad) + '">') + '</div>';
    }).join('') + '<div class="hfinal dd-yaz" id="dd-k"></div>' + (b.not ? '<p class="rnote">' + h(b.not) + '</p>' : '') + '<div class="mbtns">' + dg('yazdir', 'Yazdır') + sonDugme() + '</div>';
    function goster() {
      var dolu = 0;
      v.forEach(function (x) { if (x) dolu++; });
      ic.querySelector('#dd-k').innerHTML = '<h2>' + h(b.cikti) + '</h2>' + b.kalip.map(function (k) {
        return '<p>' + (k[0] ? '<b>' + h(k[0]) + ':</b> ' : '') + h(k[1]).replace(/\{(\d+)\}/g, function (_, n) { return v[+n] ? '<span class="dd-dolu">' + h(v[+n]) + '</span>' : '<span class="dd-bos">…</span>'; }) + '</p>';
      }).join('') + '<p class="hnot">' + (dolu === v.length ? 'Kartın tamam. Kâğıdına geçirebilir ya da yazdırabilirsin.' : (v.length - dolu) + ' boşluk kaldı.') + '</p>';
      if (dolu === v.length) son();
    }
    ic.addEventListener('input', function (e) { if (e.target.dataset.i) { v[+e.target.dataset.i] = e.target.value.trim(); goster(); } });
    tikla(ic, function (a, el) {
      if (sonIs(a)) return;
      if (a === 'yazdir') { window.print(); return; }
      var p = a.slice(1).split('-'), al = b.alan[+p[0]];
      v[+p[0]] = al.sec[+p[1]];
      el.parentNode.querySelectorAll('.rchip').forEach(function (x) { x.classList.toggle('on', x === el); });
      goster();
    });
    goster();
  };

  /* ---- liste: işaretlenen kontrol listesi */
  T.liste = function (ic, b, son) {
    ic.innerHTML = '<ul class="dd-liste">' + b.madde.map(function (m, i) { return '<li><label><input type="checkbox" data-m="' + i + '"><span>' + h(m) + '</span></label></li>'; }).join('') + '</ul><div id="dd-l"></div><div class="mbtns">' + sonDugme() + '</div>';
    function say() { var n = ic.querySelectorAll('input:checked').length, N = b.madde.length; ic.querySelector('#dd-l').innerHTML = bar(n, N) + '<p class="mtip">' + (n === N ? h(b.son || 'Hepsi tamam!') : n + ' / ' + N + ' tamam. Kalanları düzeltip geri gel.') + '</p>'; if (n === N) son(); }
    ic.addEventListener('change', say); tikla(ic, sonIs); say();
  };

  /* ---- labirent: fareyle yoldan çıkmadan ilerle */
  T.labirent = function (ic, b, son) {
    var M = [
      ['#########', 'S...#####', '###.#####', '###.....#', '#######.#', '#######.E', '#########'],
      ['###########', 'S..##....##', '##.##.##.##', '##....##.##', '########.##', '###......##', '###.#######', '###.......E', '###########'],
      ['#############', 'S...#.....###', '###.#.###.###', '###...###.###', '#########.###', '#.........###', '#.###########', '#.....#.....#', '#####.#.###.#', '#####...###.E', '#############']
    ], sev = 0, yol = false, hata = 0;
    function ciz(m) {
      var g = M[sev];
      ic.innerHTML = '<p class="mstep">Labirent ' + (sev + 1) + ' / 3 · duvara değme: ' + hata + '</p><p class="rnote" id="dd-lm">' + h(m || 'Yeşil kutuya gel, yoldan çıkmadan kırmızı bayrağa git. Dokunmatikte parmağını sürükle.') + '</p>' +
        '<div class="dd-lab" style="grid-template-columns:repeat(' + g[0].length + ',1fr)">' + g.map(function (r) { return r.split('').map(function (c) { return '<i data-c="' + c + '" class="' + (c === '#' ? 'd' : c === 'S' ? 's' : c === 'E' ? 'e' : 'y') + '">' + (c === 'E' ? '🚩' : '') + '</i>'; }).join(''); }).join('') + '</div>';
    }
    function bitir() { son(); ic.innerHTML = '<div class="mscore">3 / 3</div><p class="mtip">Üç labirenti de geçtin. Duvara ' + hata + ' kez değdin. Bir daha dene, sayıyı düşür.</p><div class="mbtns">' + sonDugme() + '</div>'; }
    function hareket(e) {
      var t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.dataset ? t.dataset.c : null;
      if (c === 'S') { yol = true; ic.querySelector('.dd-lab').classList.add('acik'); return; }
      if (!yol) return;
      if (c === '.') { t.classList.add('g'); return; }
      if (c === 'E') { yol = false; sev++; if (sev >= 3) bitir(); else ciz('Bravo! Sıradaki biraz daha uzun.'); return; }
      yol = false; hata++; ciz('Duvara değdin. Yeşil kutudan yeniden başla.');
    }
    ic.addEventListener('pointermove', hareket);
    ic.addEventListener('pointerdown', function (e) { if (e.target.releasePointerCapture && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); hareket(e); });
    ic.addEventListener('pointerleave', function () { if (yol) { yol = false; hata++; ciz('Labirentten çıktın. Yeşil kutudan yeniden başla.'); } });
    tikla(ic, sonIs); ciz();
  };

  /* ---- harf: düşen harfleri klavyeyle yakala */
  T.harf = function (ic, b, son) {
    var hv = b.harf, zam = null, dus = null, n = 0, puan = 0, hiz = 0, N = 20, y = 0, x = 50, ch = '';
    function lobi() { ic.innerHTML = '<p class="mtip">' + N + ' harf düşecek. Yere değmeden o tuşa bas. Parmaklarını F ve J tuşlarından başlat; ikisinde de küçük çıkıntı vardır.</p><div class="mbtns">' + dg('h0', 'Yavaş', 'go') + dg('h1', 'Orta') + dg('h2', 'Hızlı') + '</div>'; }
    function yeni() { if (n >= N) { dur(); son(); sonuc(ic, puan, N, 'Skorunu kâğıdına yaz: her ay bir daha deneyip hızını karşılaştır.'); return; } n++; ch = hv[Math.floor(Math.random() * hv.length)]; x = 8 + Math.random() * 80; y = 0; var d = ic.querySelector('#dd-h'); d.textContent = ch; d.className = 'dd-harf'; ic.querySelector('#dd-hs').textContent = 'Harf ' + n + ' / ' + N + ' · yakalanan ' + puan; }
    function kare() { y += [0.7, 1.1, 1.7][hiz]; var d = ic.querySelector('#dd-h'); if (!d) return; d.style.left = x + '%'; d.style.top = y + '%'; if (y > 86) yeni(); }
    function basla() { n = 0; puan = 0; ic.innerHTML = '<p class="mstep" id="dd-hs"></p><div class="dd-gok"><b id="dd-h"></b></div><div class="mbtns">' + dg('dur', 'Durdur') + '</div>'; if (document.activeElement) document.activeElement.blur(); yeni(); zam = setInterval(kare, 40); }
    function dur() { clearInterval(zam); zam = null; }
    function tus(e) { if (!zam || e.key.length !== 1) return; e.preventDefault(); if (e.key.toLocaleUpperCase('tr') === ch) { puan++; yeni(); } else { var d = ic.querySelector('#dd-h'); d.classList.add('yan'); } }
    document.addEventListener('keydown', tus);
    tikla(ic, function (a) { if (sonIs(a)) return; if (a === 'dur') { dur(); lobi(); return; } hiz = +a.slice(1); basla(); });
    lobi();
    return function () { dur(); document.removeEventListener('keydown', tus); };
  };

  /* ---- sifre: örnek şifrenin gücü (yalnız bu sayfada hesaplanır) */
  T.sifre = function (ic, b, son) {
    var KOLAY = ['123456', '12345678', '123456789', '111111', 'sifre', 'sifre123', 'password', 'qwerty', 'asdfgh', 'abc123', 'futbol', 'galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor', 'elif2016', 'istanbul34', 'kedi', 'minecraft', 'roblox'];
    var KEL = ['Kaplan', 'Bulut', 'Limon', 'Roket', 'Çorap', 'Yunus', 'Fener', 'Kaktüs', 'Davul', 'Simit', 'Pusula', 'Tavşan', 'Balon', 'Ejder', 'Nehir', 'Zürafa'], ISA = '!?*+#%&';
    ic.innerHTML = '<p class="ovnote">Buraya kendi gerçek şifreni yazma! Uydurma bir örnek dene.</p><input type="text" id="dd-p" maxlength="40" autocomplete="off" spellcheck="false" placeholder="örnek bir şifre uydur" aria-label="Örnek şifre">' +
      '<div class="rchips dd-orta">' + ['123456', 'futbol', 'elif2016', 'Limon7!Roket'].map(function (x) { return '<button type="button" class="rchip" data-a="o' + x + '">' + h(x) + '</button>'; }).join('') + '</div><div id="dd-ps"></div><div class="mbtns">' + dg('uret', 'Şifre Fabrikası: örnek üret', 'go') + sonDugme() + '</div>';
    var gir = ic.querySelector('#dd-p');
    function sure(s) {
      if (s < 1) return 'bir saniyeden kısa'; if (s < 60) return Math.round(s) + ' saniye'; if (s < 3600) return Math.round(s / 60) + ' dakika'; if (s < 86400) return Math.round(s / 3600) + ' saat';
      var g = s / 86400; if (g < 365) return Math.round(g) + ' gün'; var y = g / 365; if (y < 1000) return Math.round(y) + ' yıl'; if (y < 1e6) return 'binlerce yıl'; return 'milyonlarca yıl';
    }
    function bak() {
      var p = gir.value, el = ic.querySelector('#dd-ps');
      if (!p) { el.innerHTML = ''; return; }
      var kk = p.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u');
      var m = [['En az 12 karakter', p.length >= 12], ['Büyük harf var', /[A-ZÇĞİÖŞÜ]/.test(p)], ['Küçük harf var', /[a-zçğıöşü]/.test(p)], ['Rakam var', /\d/.test(p)], ['Özel işaret var', /[^0-9A-Za-zÇĞİÖŞÜçğıöşü\s]/.test(p)], ['Herkesin bildiği bir şifre değil', KOLAY.indexOf(kk) < 0 && !/^(.)\1+$/.test(p) && !/^\d+$/.test(p)]];
      var kume = (m[1][1] ? 26 : 0) + (m[2][1] ? 26 : 0) + (m[3][1] ? 10 : 0) + (m[4][1] ? 32 : 0) || 26;
      var s = m[5][1] ? Math.pow(kume, p.length) / 2 / 1e10 : 0, ok = m.filter(function (x) { return x[1]; }).length;
      el.innerHTML = bar(ok, m.length) + '<p class="mguess" style="margin-top:14px">Kırılma süresi: ' + sure(s) + '</p><ul class="dd-olc">' + m.map(function (x) { return '<li class="' + (x[1] ? 'v' : 'yk') + '">' + (x[1] ? '✓ ' : '✗ ') + h(x[0]) + '</li>'; }).join('') + '</ul><p class="rnote">Süre, saniyede on milyar deneme yapan bir makineye göre kabaca hesaplandı. Gerçek süre değişir; karşılaştırmak için kullan.</p>';
      if (ok === m.length) son();
    }
    gir.addEventListener('input', bak);
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (a === 'uret') { var k = kar(KEL); gir.value = k[0] + (2 + Math.floor(Math.random() * 97)) + ISA[Math.floor(Math.random() * ISA.length)] + k[1]; } else gir.value = a.slice(1);
      bak();
    });
  };

  /* ---- ekran: bir günün ekranlı ve ekransız dakikaları. alan: [ad, ekranlı mı, artış] */
  T.ekran = function (ic, b, son) {
    var v = b.alan.map(function () { return 0; });
    function st(d) { return Math.floor(d / 60) + ' sa ' + (d % 60 ? d % 60 + ' dk' : ''); }
    function ciz() {
      var e = 0, d = 0; b.alan.forEach(function (a, i) { if (a[1]) e += v[i]; else d += v[i]; });
      var top = Math.max(e + d, 1);
      ic.innerHTML = '<div class="dd-say">' + b.alan.map(function (a, i) { return '<div class="' + (a[1] ? 'ek' : '') + '"><span>' + h(a[0]) + '</span>' + dg('-' + i, '−') + '<b>' + v[i] + ' dk</b>' + dg('+' + i, '+') + '</div>'; }).join('') + '</div>' +
        '<div class="dd-iki"><span style="flex:' + (e / top || .001) + '">' + (e ? 'Ekranlı' : '') + '</span><i style="flex:' + (d / top || .001) + '">' + (d ? 'Ekransız' : '') + '</i></div>' +
        '<p class="mguess">Ekranlı: ' + st(e) + ' · Ekransız: ' + st(d) + '</p>' + (e ? '<div class="ovwhy">Her gün böyle olsa <b>haftada ' + Math.round(e * 7 / 6) / 10 + ' saat</b>, bir yılda <b>' + Math.round(e * 365 / 1440) + ' tam gün</b> ekran başında geçer. Sence bu sana uygun mu?</div>' : '') + '<div class="mbtns">' + sonDugme() + '</div>';
      if (e && d) son();
    }
    tikla(ic, function (a) { if (sonIs(a)) return; var i = +a.slice(1); v[i] = Math.max(0, Math.min(720, v[i] + (a[0] === '+' ? 1 : -1) * (b.alan[i][2] || 15))); ciz(); });
    ciz();
  };

  /* ---- terazi: dijital tahterevalli */
  T.terazi = function (ic, b, son) {
    var L = [0, 0], g = [[], []];
    function ciz() {
      var f = L[1] - L[0], ac = Math.max(-16, Math.min(16, f / 8)), den = L[0] && L[1] && Math.abs(f) <= 15;
      ic.innerHTML = '<svg class="dd-tah" viewBox="0 0 600 220" role="img" aria-label="Dijital tahterevalli"><path d="M 300 110 L 265 200 H 335 z" fill="#cffafe" stroke="#111" stroke-width="5"/><g transform="rotate(' + ac + ' 300 108)"><rect x="60" y="102" width="480" height="13" rx="6" fill="#111"/><rect x="70" y="50" width="130" height="50" rx="8" fill="#e0e7ff" stroke="#111" stroke-width="4"/><text x="135" y="82" text-anchor="middle" font-size="20" font-weight="700">' + L[0] + ' dk</text><rect x="400" y="50" width="130" height="50" rx="8" fill="#dcfce7" stroke="#111" stroke-width="4"/><text x="465" y="82" text-anchor="middle" font-size="20" font-weight="700">' + L[1] + ' dk</text></g><text x="135" y="214" text-anchor="middle" font-size="18">Ekranlı</text><text x="465" y="214" text-anchor="middle" font-size="18">Ekransız</text></svg>' +
        '<p class="mguess">' + (!L[0] && !L[1] ? 'Kartlara basarak yükle' : den ? 'Dengede!' : f < 0 ? 'Ekran tarafı ağır bastı' : 'Ekransız taraf ağır bastı') + '</p>' +
        [0, 1].map(function (t) { return '<div class="rrow"><b>' + ['EKRANLI', 'EKRANSIZ'][t] + '</b><div class="rchips">' + b.kart[t].map(function (k, i) { return '<button type="button" class="rchip' + (g[t].indexOf(i) >= 0 ? ' on' : '') + '" data-a="t' + t + '-' + i + '">' + h(k[0]) + ' · ' + k[1] + ' dk</button>'; }).join('') + '</div></div>'; }).join('') +
        (den ? '<div class="avfb d">' + h(b.son) + '</div>' : '') + '<div class="mbtns">' + sonDugme() + '</div>';
      if (den) son();
    }
    tikla(ic, function (a) { if (sonIs(a)) return; var p = a.slice(1).split('-'), t = +p[0], i = +p[1], j = g[t].indexOf(i); if (j >= 0) { g[t].splice(j, 1); L[t] -= b.kart[t][i][1]; } else { g[t].push(i); L[t] += b.kart[t][i][1]; } ciz(); });
    ciz();
  };

  /* ---- tasarim: slayt / afiş doktoru; seçtikçe canlı önizleme ve öneri */
  T.tasarim = function (ic, b, son) {
    var af = b.tur === 'afis', v = { z: 1, y: 1, m: 2, p: af ? 0 : 1, g: 0, h: 0 };
    var Z = [['Beyaz', '#ffffff'], ['Lacivert', '#1e2a5a'], ['Sarı', '#fde047'], ['Yeşil', '#166534']], Y = [['Siyah', '#111111'], ['Gri', '#6b7280'], ['Beyaz', '#ffffff'], ['Kırmızı', '#dc2626']];
    var S = [['z', 'ZEMİN', Z.map(function (x) { return x[0]; })], ['y', 'YAZI RENGİ', Y.map(function (x) { return x[0]; })], ['p', 'BAŞLIK BOYU', ['Küçük', 'Orta', 'Büyük']], ['m', 'YAZI MİKTARI', ['3 kelime', '1 kısa cümle', 'Uzun paragraf']], ['g', 'GÖRSEL', ['Yok', 'Bir büyük', 'Sekiz küçük']], ['h', 'BOŞLUK', ['Sıkışık', 'Ferah']]];
    function par(c) { var a = [1, 3, 5].map(function (i) { var x = parseInt(c.substr(i, 2), 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
    function ciz() {
      var bg = Z[v.z][1], fg = Y[v.y][1], a = par(bg), c = par(fg), kon = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
      var k = [[kon >= 4.5, 'Yazı zeminden kolayca ayrılıyor.', 'Yazı zemine karışıyor. Koyu zemine açık, açık zemine koyu yazı seç.'], [v.p === 2, 'Başlık ilk bakışta görünüyor.', 'Başlık arkadan okunmaz. Boyunu büyüt.'], [v.m < 2, 'Az yazı var, hemen okunuyor.', 'Çok yazı var. Kimse okumaz; en önemli kelimeleri bırak.'], [v.g === 1, 'Tek güçlü görsel mesajı anlatıyor.', v.g ? 'Sekiz küçük görsel gözü yoruyor. Birini seç, büyüt.' : 'Görsel yok. Konuyu anlatan bir resim ekle.'], [v.h === 1, 'Boşluk göze nefes aldırıyor.', 'Her şey birbirine yapışık. Kenarlara boşluk bırak.']];
      var n = k.filter(function (x) { return x[0]; }).length, met = b.metin[v.m];
      ic.innerHTML = '<div class="dd-tas"><div class="dd-onz ' + (af ? 'af' : '') + '" style="background:' + bg + ';color:' + fg + ';padding:' + (v.h ? (af ? 26 : 14) : 5) + 'px;gap:' + (v.h ? (af ? 14 : 6) : 1) + 'px"><strong style="font-size:' + (af ? [15, 24, 36] : [13, 19, 27])[v.p] + 'px">' + h(b.baslik) + '</strong>' +
        (v.g === 1 ? '<span style="font-size:' + (af ? 84 : 58) + 'px;line-height:1.1">' + b.resim[0] + '</span>' : v.g === 2 ? '<span style="font-size:24px">' + b.resim.join('') + '</span>' : '') + '<span style="font-size:' + (v.m === 2 ? 12 : 19) + 'px">' + h(met) + '</span></div><div class="dd-sec">' +
        S.map(function (s) { return '<div class="rrow"><b>' + s[1] + '</b><div class="rchips">' + s[2].map(function (o, i) { return '<button type="button" class="rchip' + (v[s[0]] === i ? ' on' : '') + '" data-a="' + s[0] + i + '">' + o + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div></div>' +
        '<p class="kyildiz">' + '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n) + '</p><ul class="dd-olc">' + k.map(function (x) { return '<li class="' + (x[0] ? 'v' : 'yk') + '">' + (x[0] ? '✓ ' + x[1] : '✗ ' + x[2]) + '</li>'; }).join('') + '</ul><div class="mbtns">' + sonDugme() + '</div>';
      if (n === 5) son();
    }
    tikla(ic, function (a) { if (sonIs(a)) return; v[a[0]] = +a.slice(1); ciz(); });
    ciz();
  };

  /* ---- kitap: kapak + 5 sayfalık dijital kitap */
  T.kitap = function (ic, b, son) {
    var n = b.sayfa.length, v = b.sayfa.map(function (s, i) { return { y: '', r: b.resim[i % b.resim.length], z: 0 }; }), i = 0, oku = false, RENK = ['#ffffff', '#e0f2fe', '#fef3c7', '#dcfce7', '#fce7f3', '#312e81'];
    function sayfa(s, j) { return '<div class="dd-syf" style="background:' + RENK[s.z] + (s.z === 5 ? ';color:#fff' : '') + '"><span class="r">' + s.r + '</span><p class="' + (j ? '' : 'kp') + '">' + (s.y ? h(s.y) : '…') + '</p><small>' + (j ? j : 'Kapak') + '</small></div>'; }
    function ciz() {
      if (oku) { ic.innerHTML = '<div class="dd-kit">' + v.map(sayfa).join('') + '</div><div class="mbtns">' + dg('duz', 'Düzenlemeye dön') + dg('yazdir', 'Yazdır', 'go') + sonDugme() + '</div>'; return; }
      ic.innerHTML = '<p class="mstep">' + (i ? 'Sayfa ' + i + ' / ' + (n - 1) : 'Kapak') + ' · ' + h(b.sayfa[i][0]) + '</p><div class="dd-tek" id="dd-t">' + sayfa(v[i], i) + '</div><textarea rows="2" maxlength="180" placeholder="' + h(b.sayfa[i][1]) + '" aria-label="Sayfanın yazısı">' + h(v[i].y) + '</textarea>' +
        '<div class="rrow"><b>RESİM</b><div class="rchips dd-emo">' + b.resim.map(function (r, j) { return '<button type="button" class="rchip' + (v[i].r === r ? ' on' : '') + '" data-a="r' + j + '">' + r + '</button>'; }).join('') + '</div></div><div class="rrow"><b>ZEMİN</b><div class="rchips">' + RENK.map(function (r, j) { return '<button type="button" class="rchip dd-renk' + (v[i].z === j ? ' on' : '') + '" style="background:' + r + '" data-a="z' + j + '" aria-label="Zemin ' + (j + 1) + '">&nbsp;</button>'; }).join('') + '</div></div>' +
        '<div class="mbtns">' + (i ? dg('geri', '← Önceki') : '') + (i + 1 < n ? dg('ileri', 'Sonraki sayfa →', 'go') : dg('oku', 'Kitabımı aç', 'go')) + '</div>';
    }
    ic.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') { v[i].y = e.target.value; ic.querySelector('#dd-t').innerHTML = sayfa(v[i], i); } });
    tikla(ic, function (a) {
      if (a === 'geri') i--; else if (a === 'ileri') i++; else if (a === 'oku') { oku = true; son(); } else if (a === 'duz') { oku = false; } else if (a === 'yazdir') { window.print(); return; } else if (sonIs(a)) return;
      else if (a[0] === 'r') v[i].r = b.resim[+a.slice(1)]; else if (a[0] === 'z') v[i].z = +a.slice(1);
      ciz();
    });
    ciz();
  };

  /* ---- kurgu: hatalı parçaları kes, müzik ve jenerik ekle, izle. parca: [emoji, yazı, saniye, hatalı mı, neden] */
  T.kurgu = function (ic, b, son) {
    var kes = {}, muz = -1, jen = '', zam = null, msg = '';
    function kalan() { return b.parca.filter(function (_, i) { return !kes[i]; }); }
    function ciz() {
      var k = kalan(), sn = k.reduce(function (t, p) { return t + p[2]; }, 0);
      ic.innerHTML = '<div class="dd-per" id="dd-pr"><span>🎬</span><p>Önizleme</p></div><p class="mstep">Zaman çizgisi · ' + sn + ' saniye</p><div class="dd-zc">' + b.parca.map(function (p, i) { return '<button type="button" data-a="p' + i + '" class="' + (kes[i] ? 'kes' : '') + '" style="flex:' + p[2] + '"><span>' + p[0] + '</span><small>' + h(p[1]) + '<br>' + p[2] + ' sn</small></button>'; }).join('') + '</div><p class="rnote">Parçaya basınca kesilir (✂), bir daha basınca geri gelir.</p>' + (msg ? '<div class="avfb ' + msg[0] + '">' + h(msg[1]) + '</div>' : '') +
        '<div class="rrow"><b>MÜZİK</b><div class="rchips">' + b.muzik.map(function (m, i) { return '<button type="button" class="rchip' + (muz === i ? ' on' : '') + '" data-a="m' + i + '">' + h(m[0]) + '</button>'; }).join('') + '</div></div><div class="rrow"><b>JENERİK</b><input type="text" id="dd-j" maxlength="50" autocomplete="off" placeholder="Hazırlayan: takma adın" value="' + h(jen) + '" aria-label="Jenerik yazısı"></div>' +
        '<div class="mbtns">' + dg('izle', '▶ Videoyu izle', 'go') + dg('kontrol', 'Kurgumu kontrol et') + sonDugme() + '</div>';
    }
    function izle() {
      clearInterval(zam); var q = kalan().map(function (p) { return [p[0], p[1], p[2]]; }); q.push(['🎞️', jen || 'Son', 2]);
      var i = 0, k = 0, el = ic.querySelector('#dd-pr');
      function gos() { el.innerHTML = '<span>' + q[i][0] + '</span><p>' + h(q[i][1]) + (muz >= 0 ? ' · 🎵' : '') + '</p>'; }
      gos(); k = q[0][2];
      zam = setInterval(function () { if (--k > 0) return; i++; if (i >= q.length) { clearInterval(zam); el.innerHTML = '<span>🎬</span><p>Bitti</p>'; return; } k = q[i][2]; gos(); }, 350);
    }
    ic.addEventListener('input', function (e) { if (e.target.id === 'dd-j') jen = e.target.value; });
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (a === 'izle') { izle(); return; }
      clearInterval(zam);
      if (a === 'kontrol') {
        var hata = b.parca.filter(function (p, i) { return p[3] && !kes[i]; }), fazla = b.parca.filter(function (p, i) { return !p[3] && kes[i]; });
        msg = hata.length ? ['y', 'Hâlâ hatalı bir parça var: ' + hata[0][1] + '. ' + hata[0][4]] : fazla.length ? ['y', 'Gerekli bir parçayı kestin: ' + fazla[0][1] + '. ' + fazla[0][4]] : muz < 0 ? ['y', 'Kesimler tamam. Şimdi bir müzik seç.'] : !b.muzik[muz][1] ? ['y', b.muzik[muz][2]] : !jen.trim() ? ['y', 'Son iş: jenerik yazısını ekle.'] : ['d', 'Kurgun hazır! ' + b.muzik[muz][2]];
        if (msg[0] === 'd') son();
      } else { msg = ''; if (a[0] === 'p') { var i = +a.slice(1); kes[i] = !kes[i]; } else muz = +a.slice(1); }
      ciz();
    });
    ciz();
    return function () { clearInterval(zam); };
  };

  /* ---- ses: tarayıcıda ses kaydı; dosya yalnız bu bilgisayarda */
  T.ses = function (ic, b, son) {
    var kay = null, akis = null, par = [], url = '', zam = null, sn = 0, iptal = false;
    function kapatAkis() { clearInterval(zam); if (akis) akis.getTracks().forEach(function (t) { t.stop(); }); akis = null; }
    function ciz(d, m) {
      ic.innerHTML = '<div class="mscore" id="dd-sn">' + Math.floor(sn / 60) + ':' + ('0' + sn % 60).slice(-2) + '</div>' + (m ? '<div class="avfb y">' + h(m) + '</div>' : '') + (url ? '<audio controls src="' + url + '" style="width:100%;max-width:460px"></audio>' : '') +
        '<div class="mbtns" style="margin-top:14px">' + (d ? dg('dur', '■ Kaydı bitir', 'no') : dg('kay', url ? '● Yeniden kaydet' : '● Kaydı başlat', 'go')) + (url && !d ? '<a class="btn" href="' + url + '" download="podcast-denemem.' + uz + '">Bilgisayarıma indir</a>' : '') + (d ? '' : sonDugme()) + '</div><p class="rnote">Kayıt yalnız bu bilgisayarda kalır, siteye gönderilmez. En çok 2 dakika. Gerçek adını söyleme, programına takma adla katıl.</p>';
    }
    var uz = 'webm';
    tikla(ic, function (a) {
      if (sonIs(a)) return;
      if (a === 'dur') { if (kay && kay.state !== 'inactive') kay.stop(); return; }
      if (a !== 'kay') return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { ciz(false, 'Bu tarayıcıda ses kaydı açılmıyor. Windows Ses Kaydedici uygulamasını kullan.'); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        if (iptal) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        akis = s; par = []; sn = 0; kay = new MediaRecorder(s);
        kay.ondataavailable = function (e) { par.push(e.data); };
        kay.onstop = function () { kapatAkis(); if (iptal) return; if (url) URL.revokeObjectURL(url); var tip = kay.mimeType || 'audio/webm'; uz = tip.indexOf('mp4') >= 0 ? 'm4a' : tip.indexOf('ogg') >= 0 ? 'ogg' : 'webm'; url = URL.createObjectURL(new Blob(par, { type: tip })); son(); ciz(false); };
        kay.start(); ciz(true);
        zam = setInterval(function () { sn++; var e = ic.querySelector('#dd-sn'); if (e) e.textContent = Math.floor(sn / 60) + ':' + ('0' + sn % 60).slice(-2); if (sn >= 120 && kay.state !== 'inactive') kay.stop(); }, 1000);
      }).catch(function () { ciz(false, 'Mikrofona izin verilmedi ya da mikrofon bulunamadı. Öğretmenine söyle; istersen Windows Ses Kaydedici ile kaydedebilirsin.'); });
    });
    ciz(false);
    return function () { iptal = true; if (kay && kay.state !== 'inactive') kay.stop(); kapatAkis(); if (url) URL.revokeObjectURL(url); };
  };

  cerceve();
})();
