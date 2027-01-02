/* Ders Atölyesi · Sesli mesaj ve sesli arama (SQL 47, docs/MIMARI.md 6.33)
   - daSesKayit(ac):   mikrofonla en çok 60 sn kaydeden pencere; "Gönder"de ac.gonder({b64, tur, sn}) çağrılır (Promise döner)
   - daSesCal(b64, tur, yer): kaydı yer öğesinin içinde oynatıcıyla açar
   - daArama(a):       öğrencinin sesli araması. a = {rpc, token(), acik()}; {ara(id, ad), dur()} döner
   Arama iki tarayıcı arasında doğrudan kurulur (WebRTC), kaydedilmez. Bağlantı bilgisi ogr_arama_* RPC'leriyle taşınır;
   kuralları (öğretmen izni, yasak, 10 dakika) veritabanı uygular. */
var DA_SES_MIME = { webm: 'audio/webm', ogg: 'audio/ogg', m4a: 'audio/mp4' };

function daMikrofon() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('Bu tarayıcı mikrofonu desteklemiyor.'));
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(function (e) {
    throw new Error(e && e.name === 'NotFoundError' ? 'Bu bilgisayarda mikrofon bulunamadı.'
      : 'Mikrofona izin verilmedi. Adres çubuğundaki mikrofon simgesinden izin verebilirsin.');
  });
}
function daSureYaz(sn) { sn = Math.max(0, Math.round(sn || 0)); return Math.floor(sn / 60) + ':' + ('0' + sn % 60).slice(-2); }

function daSesBlob(b64, tur) {
  var bin = atob(b64), d = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) d[i] = bin.charCodeAt(i);
  return new Blob([d], { type: DA_SES_MIME[tur] || 'audio/webm' });
}
function daSesCal(b64, tur, yer) {
  var a = document.createElement('audio');
  a.controls = true; a.className = 'ses-cal'; a.src = URL.createObjectURL(daSesBlob(b64, tur));
  yer.replaceWith(a);
  var p = a.play(); if (p && p.catch) p.catch(function () {});
}

function daSesPencere(ic, sinif) {
  var d = document.createElement('div');
  d.className = 'ses-ort ' + (sinif || ''); d.innerHTML = '<div class="ses-pen" role="dialog" aria-modal="true" aria-labelledby="ses-bas">' + ic + '</div>';
  document.body.appendChild(d);
  return d;
}

function daSesKayit(ac) {
  if (document.querySelector('.ses-ort')) return;
  if (!window.MediaRecorder) { ac.hata('Bu tarayıcı ses kaydetmeyi desteklemiyor.'); return; }
  daMikrofon().then(function (st) {
    var tip = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0] || '';
    var mr = new MediaRecorder(st, Object.assign({ audioBitsPerSecond: 32000 }, tip ? { mimeType: tip } : {})), parca = [], t0 = Date.now(), sn = 0, blob = null, iptal = false, url = '';
    var d = daSesPencere('<h3 id="ses-bas">Sesli mesaj</h3><p class="ses-sure" role="timer"><span class="ses-nokta"></span> <b>0:00</b> / 1:00</p><div class="ses-on"></div>' +
      '<p class="note">' + daHx(ac.not || '') + '</p><p class="msj-hata" hidden></p>' +
      '<div class="ses-dug"><button type="button" class="btn" data-s="vazgec">Vazgeç</button><button type="button" class="btn primary" data-s="dur">Kaydı bitir</button></div>');
    var saat = setInterval(function () {
      sn = (Date.now() - t0) / 1000; d.querySelector('.ses-sure b').textContent = daSureYaz(Math.min(60, sn));
      if (sn >= 60) dur();
    }, 200);
    function dur() { if (mr.state !== 'inactive') { sn = (Date.now() - t0) / 1000; mr.stop(); } }
    function kapat() { iptal = true; dur(); clearInterval(saat); st.getTracks().forEach(function (t) { t.stop(); }); if (url) URL.revokeObjectURL(url); d.remove(); }
    mr.ondataavailable = function (e) { if (e.data && e.data.size) parca.push(e.data); };
    mr.onstop = function () {
      clearInterval(saat); st.getTracks().forEach(function (t) { t.stop(); });
      if (iptal) return;
      blob = new Blob(parca, { type: mr.mimeType || 'audio/webm' }); url = URL.createObjectURL(blob);
      d.querySelector('.ses-nokta').remove();
      d.querySelector('.ses-on').innerHTML = '<audio class="ses-cal" controls src="' + url + '"></audio>';
      var b = d.querySelector('[data-s=dur]'); b.dataset.s = 'gonder'; b.textContent = 'Gönder';
    };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'vazgec') { kapat(); return; }
      if (b.dataset.s === 'dur') { dur(); return; }
      b.disabled = true;
      blob.arrayBuffer().then(function (buf) {
        var by = new Uint8Array(buf), p = [];
        for (var i = 0; i < by.length; i += 0x8000) p.push(String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)));
        var tur = /ogg/.test(blob.type) ? 'ogg' : /mp4/.test(blob.type) ? 'm4a' : 'webm';
        return ac.gonder({ b64: btoa(p.join('')), tur: tur, sn: Math.max(1, Math.min(60, Math.round(sn))) });
      }).then(kapat, function (er) {
        b.disabled = false; var m = d.querySelector('.msj-hata'); m.textContent = (er && er.message) || 'Gönderilemedi.'; m.hidden = false;
      });
    });
    mr.start(1000);
  }).catch(function (e) { ac.hata(e.message); });
}

/* Öğretmen–öğrenci yazışmasında ses, dosya olarak gider; süresi dosya adındadır (sesli-mesaj-12sn.webm) */
function daSesAdi(k) { return 'sesli-mesaj-' + k.sn + 'sn.' + k.tur; }
function daSesMi(ad) { var m = String(ad || '').match(/^sesli-mesaj-(\d+)sn\.(webm|ogg|m4a)$/); return m ? 'Sesli mesaj (' + daSureYaz(+m[1]) + ')' : ''; }

/* ---------- Sesli arama */
var DA_ARAMA_SUNUCU = [{ urls: 'stun:stun.cloudflare.com:3478' }];
function daArama(a) {
  var C = null, bakiyor = false, hataSay = 0; // C: süren arama {id, pc, st, d, arayan, basladi}
  function cagir(ad, arg) { return Promise.resolve(a.rpc(ad, Object.assign({ p_token: a.token() }, arg))).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function yaz(t) { if (C && C.d) C.d.querySelector('.ses-durum').textContent = t; }
  function pencere(ad, durum, dugme) {
    return daSesPencere('<span class="ses-av" aria-hidden="true">' + daIkon('telefon') + '</span><h3 id="ses-bas">' + daHx(ad) + '</h3><p class="ses-durum" role="status">' + daHx(durum) + '</p><div class="ses-dug">' + dugme + '</div>', 'arama');
  }
  function zil(ac) {
    if (!C) return;
    clearInterval(C.zil); C.zil = null;
    if (!ac) { if (C.ctx) { C.ctx.close(); C.ctx = null; } return; }
    try {
      var x = C.ctx = new (window.AudioContext || window.webkitAudioContext)();
      var cal = function () { [0, 0.25].forEach(function (g) { var o = x.createOscillator(), k = x.createGain(); o.frequency.value = 660; k.gain.value = 0.08; o.connect(k); k.connect(x.destination); o.start(x.currentTime + g); o.stop(x.currentTime + g + 0.15); }); };
      cal(); C.zil = setInterval(cal, 2000);
    } catch (e) {}
  }
  /* Bütün adresler toplanınca tek seferde gönderilir; en çok 3 sn beklenir */
  function toplandi(pc) {
    return new Promise(function (ok) {
      if (pc.iceGatheringState === 'complete') { ok(); return; }
      var z = setTimeout(ok, 3000);
      pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(z); ok(); } });
    });
  }
  function hat(c, st) {
    var pc = c.pc = new RTCPeerConnection({ iceServers: DA_ARAMA_SUNUCU }); c.st = st;
    st.getTracks().forEach(function (t) { pc.addTrack(t, st); });
    pc.ontrack = function (e) {
      var s = c.d.querySelector('audio') || c.d.appendChild(document.createElement('audio'));
      s.autoplay = true; s.srcObject = e.streams[0] || new MediaStream([e.track]);
      var p = s.play(); if (p && p.catch) p.catch(function () {});
    };
    pc.onconnectionstatechange = function () {
      if (C !== c) return;
      if (pc.connectionState === 'connected') { c.basladi = c.basladi || Date.now(); }
      if (pc.connectionState === 'failed') { sunucudaBitir(c); bitti('Ses bağlantısı kurulamadı. İnternet ağı izin vermiyor olabilir.'); }
    };
    return pc;
  }
  function konusma() {
    zil(false);
    C.d.querySelector('.ses-dug').innerHTML = '<button type="button" class="btn" data-s="sustur" aria-pressed="false">Mikrofonu kapat</button><button type="button" class="btn kirmizi" data-s="bitir">Aramayı bitir</button>';
    yaz('Bağlanıyor…');
    var c = C; c.saat = setInterval(function () { if (C === c && c.basladi) yaz(daSureYaz((Date.now() - c.basladi) / 1000)); }, 500);
  }
  function sunucudaBitir(c) { if (c.id) cagir('ogr_arama_bitir', { p_id: c.id }).catch(function () {}); }
  function bitti(neden) {
    var c = C; if (!c) return;
    zil(false); C = null; clearInterval(c.saat);
    if (c.pc) c.pc.close();
    if (c.st) c.st.getTracks().forEach(function (t) { t.stop(); });
    if (!neden) { c.d.remove(); return; }
    var s = c.d.querySelector('audio'); if (s) s.remove();
    c.d.querySelector('.ses-durum').textContent = neden;
    c.d.querySelector('.ses-dug').innerHTML = '<button type="button" class="btn" data-s="kapat">Kapat</button>';
    setTimeout(function () { c.d.remove(); }, 5000);
  }
  function bagla(c) {
    c.d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      var s = b.dataset.s;
      if (s === 'kapat') { c.d.remove(); return; }
      if (C !== c) return;
      if (s === 'sustur') {
        var t = c.st.getAudioTracks()[0]; t.enabled = !t.enabled;
        b.textContent = t.enabled ? 'Mikrofonu kapat' : 'Mikrofonu aç'; b.setAttribute('aria-pressed', String(!t.enabled));
      } else if (s === 'bitir') { sunucudaBitir(c); bitti(''); }
      else if (s === 'ac') ac(c);
    });
  }
  function mesaj(e) { return typeof hataMetni === 'function' && e && e.code ? hataMetni(e) : ((e && e.message) || 'Arama yapılamadı.'); }
  function ara(id, ad) {
    if (C || document.querySelector('.ses-ort')) return;
    var c = C = { arayan: true, d: pencere(ad, 'Mikrofon açılıyor…', '<button type="button" class="btn kirmizi" data-s="bitir">Vazgeç</button>') };
    bagla(c);
    daMikrofon().then(function (st) {
      if (C !== c) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      var pc = hat(c, st);
      return pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return toplandi(pc); }).then(function () {
        if (C !== c) return;
        return cagir('ogr_arama_baslat', { p_arkadas: id, p_teklif: pc.localDescription.sdp });
      }).then(function (r) {
        if (!r) return;
        c.id = r.id; if (window.daCanliHaber) window.daCanliHaber('a');
        if (C !== c) { sunucudaBitir(c); return; }
        yaz('Aranıyor…');
      });
    }).catch(function (e) { if (C === c) bitti(mesaj(e)); });
  }
  function ac(c) {
    if (c.acildi) return; c.acildi = true; zil(false); yaz('Mikrofon açılıyor…');
    daMikrofon().then(function (st) {
      if (C !== c) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      var pc = hat(c, st);
      return pc.setRemoteDescription({ type: 'offer', sdp: c.teklif }).then(function () { return pc.createAnswer(); })
        .then(function (o) { return pc.setLocalDescription(o); }).then(function () { return toplandi(pc); })
        .then(function () { if (C === c) return cagir('ogr_arama_cevapla', { p_id: c.id, p_cevap: pc.localDescription.sdp }); })
        .then(function (r) { if (r && C === c) { c.konusuyor = true; konusma(); } });
    }).catch(function (e) { if (C === c) { sunucudaBitir(c); bitti(mesaj(e)); } });
  }
  function bak() {
    if (bakiyor || !a.token() || (!C && (document.hidden || !a.acik())) || (C && !C.id)) return;
    var c = C; bakiyor = true;
    cagir('ogr_arama_bak', { p_id: c ? c.id : null }).then(function (r) {
      bakiyor = false; hataSay = 0;
      if (C !== c) return;
      if (!c) {
        if (!r || document.querySelector('.ses-ort')) return;
        C = { id: r.id, teklif: r.teklif, d: pencere(r.kisi, 'Seni arıyor…', '<button type="button" class="btn kirmizi" data-s="bitir">Reddet</button><button type="button" class="btn primary" data-s="ac">Aç</button>') };
        bagla(C); zil(true); return;
      }
      if (!r || ['bitti', 'reddedildi', 'cevapsiz'].indexOf(r.durum) >= 0) { bitti((r && r.neden) || 'Arama bitti.'); return; }
      if (r.durum === 'suruyor' && c.arayan && r.cevap && !c.konusuyor) {
        c.konusuyor = true; konusma();
        c.pc.setRemoteDescription({ type: 'answer', sdp: r.cevap }).catch(function () { sunucudaBitir(c); bitti('Ses bağlantısı kurulamadı.'); });
      }
    }).catch(function () { bakiyor = false; if (C && ++hataSay >= 6) bitti('Bağlantı koptu.'); });
  }
  var son = 0;
  /* Arama yokken sorulmaz: gelen aramayı canlı ders yoklaması ve yayın kanalı haber verir (da-arama, SQL 109). O yoksa 10 saniyede bir sorulur. */
  setInterval(function () { if (C || (Date.now() >= son && !(window.DA_CANLI_GEC > Date.now()))) { son = Date.now() + daAra(8000, 30000); bak(); } }, 2500);
  document.addEventListener('da-arama', function () { if (!C) setTimeout(bak, Math.random() * 600); });
  window.addEventListener('pagehide', function () { if (C) sunucudaBitir(C); });
  return { ara: ara, dur: function () { if (C) { sunucudaBitir(C); bitti(''); } } };
}
