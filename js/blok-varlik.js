/* Ders Atölyesi · Blok Atölyesi kütüphanesi: özgün kukla ve dekor çizimleri (SVG).
   Hepsi bu sitede çizildi; dış kaynak ya da başka bir uygulamanın görseli kullanılmaz. */
(function () {
  'use strict';
  function svg(w, h, ic) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + ic + '</svg>');
  }
  var C = 'stroke="#1e293b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function robi(kollar) {
    return svg(96, 116, '<g ' + C + '>' +
      '<line x1="48" y1="9" x2="48" y2="20"/><circle cx="48" cy="8" r="5" fill="#f59e0b"/>' +
      '<rect x="20" y="20" width="56" height="40" rx="11" fill="#7dd3fc"/>' +
      '<circle cx="36" cy="39" r="7.5" fill="#fff"/><circle cx="60" cy="39" r="7.5" fill="#fff"/>' +
      '<circle cx="37" cy="40" r="3" fill="#1e293b" stroke="none"/><circle cx="61" cy="40" r="3" fill="#1e293b" stroke="none"/>' +
      '<path d="M39 51 q9 6 18 0" fill="none"/>' +
      kollar +
      '<rect x="26" y="64" width="44" height="34" rx="8" fill="#38bdf8"/>' +
      '<rect x="38" y="72" width="20" height="10" rx="3" fill="#fde68a"/>' +
      '<rect x="32" y="98" width="11" height="13" rx="3" fill="#64748b"/><rect x="53" y="98" width="11" height="13" rx="3" fill="#64748b"/>' +
      '</g>');
  }
  function kus(kanat) {
    return svg(96, 72, '<g ' + C + '>' +
      '<ellipse cx="44" cy="42" rx="30" ry="21" fill="#f87171"/>' +
      '<circle cx="70" cy="28" r="15" fill="#f87171"/>' +
      '<path d="M83 26 l12 4 l-12 5 z" fill="#fbbf24"/>' +
      '<circle cx="73" cy="24" r="4" fill="#fff"/><circle cx="74" cy="24" r="1.8" fill="#1e293b" stroke="none"/>' +
      '<path d="M15 38 l-12 -6 l4 12 z" fill="#ef4444"/>' + kanat + '</g>');
  }
  function balik(kuyruk) {
    return svg(104, 64, '<g ' + C + '>' + kuyruk +
      '<ellipse cx="58" cy="32" rx="36" ry="22" fill="#fb923c"/>' +
      '<path d="M48 12 q8 -10 20 0" fill="#fdba74"/>' +
      '<path d="M50 20 q-6 12 0 24" fill="none"/>' +
      '<circle cx="78" cy="27" r="5" fill="#fff"/><circle cx="79" cy="27" r="2.2" fill="#1e293b" stroke="none"/>' +
      '<path d="M88 38 q-4 3 -8 1" fill="none"/></g>');
  }

  var KUKLALAR = [
    { ad: 'Robi', kilikler: [
      { ad: 'robi-1', src: robi('<path d="M26 70 L12 88"/><path d="M70 70 L84 88"/><circle cx="11" cy="90" r="5" fill="#fde68a"/><circle cx="85" cy="90" r="5" fill="#fde68a"/>') },
      { ad: 'robi-2', src: robi('<path d="M26 70 L10 52"/><path d="M70 70 L86 52"/><circle cx="9" cy="50" r="5" fill="#fde68a"/><circle cx="87" cy="50" r="5" fill="#fde68a"/>') }] },
    { ad: 'Top', kilikler: [{ ad: 'top', src: svg(64, 64, '<g ' + C + '><circle cx="32" cy="32" r="28" fill="#f97316"/><path d="M6 30 q26 10 52 0" fill="none"/><path d="M32 4 q-12 28 0 56" fill="none"/><path d="M32 4 q12 28 0 56" fill="none"/></g>') }] },
    { ad: 'Yıldız', kilikler: [{ ad: 'yildiz', src: svg(72, 70, '<polygon ' + C + ' fill="#facc15" points="36,4 45,26 69,27 50,42 57,66 36,52 15,66 22,42 3,27 27,26"/>') }] },
    { ad: 'Araba', kilikler: [{ ad: 'araba', src: svg(124, 66, '<g ' + C + '><path d="M6 44 L10 30 Q14 24 22 24 L36 24 L48 8 L84 8 L100 24 L112 26 Q120 28 120 36 L120 46 L6 46 Z" fill="#22c55e"/>' +
      '<path d="M52 13 L80 13 L92 24 L44 24 Z" fill="#bae6fd"/><line x1="66" y1="13" x2="66" y2="24"/>' +
      '<circle cx="32" cy="48" r="12" fill="#334155"/><circle cx="32" cy="48" r="4" fill="#cbd5e1"/><circle cx="96" cy="48" r="12" fill="#334155"/><circle cx="96" cy="48" r="4" fill="#cbd5e1"/>' +
      '<rect x="112" y="30" width="7" height="6" rx="2" fill="#fde047"/></g>') }] },
    { ad: 'Balık', kilikler: [
      { ad: 'balik-1', src: balik('<path d="M24 32 L4 14 L8 32 L4 50 Z" fill="#fdba74"/>') },
      { ad: 'balik-2', src: balik('<path d="M24 32 L6 20 L12 34 L2 44 Z" fill="#fdba74"/>') }] },
    { ad: 'Kuş', kilikler: [
      { ad: 'kus-1', src: kus('<path d="M34 34 q10 -30 30 -24 q-6 16 -18 28 z" fill="#fca5a5"/>') },
      { ad: 'kus-2', src: kus('<path d="M34 46 q10 26 30 18 q-6 -14 -18 -22 z" fill="#fca5a5"/>') }] },
    { ad: 'Elma', kilikler: [{ ad: 'elma', src: svg(64, 70, '<g ' + C + '><path d="M32 20 C14 8 2 24 6 42 C10 60 22 68 32 62 C42 68 54 60 58 42 C62 24 50 8 32 20 Z" fill="#ef4444"/><path d="M32 20 Q30 10 36 4" fill="none"/><path d="M36 10 q10 -8 18 -2 q-8 8 -18 2 z" fill="#4ade80"/></g>') }] },
    { ad: 'Ok', kilikler: [{ ad: 'ok', src: svg(96, 44, '<path ' + C + ' fill="#a78bfa" d="M4 16 L60 16 L60 4 L92 22 L60 40 L60 28 L4 28 Z"/>') }] },
    { ad: 'Roket', kilikler: [{ ad: 'roket', src: svg(120, 56, '<g ' + C + '><path d="M18 28 L4 16 L4 40 Z" fill="#f97316"/><path d="M20 14 L80 14 Q108 16 116 28 Q108 40 80 42 L20 42 Z" fill="#e2e8f0"/>' +
      '<circle cx="76" cy="28" r="7" fill="#7dd3fc"/><path d="M40 14 L28 2 L52 14 Z" fill="#ef4444"/><path d="M40 42 L28 54 L52 42 Z" fill="#ef4444"/></g>') }] },
    { ad: 'Kalp', kilikler: [{ ad: 'kalp', src: svg(64, 58, '<path ' + C + ' fill="#f43f5e" d="M32 54 C10 38 2 28 4 18 C6 6 22 2 32 16 C42 2 58 6 60 18 C62 28 54 38 32 54 Z"/>') }] },
    { ad: 'Kare', kilikler: [{ ad: 'kare', src: svg(60, 60, '<rect ' + C + ' x="4" y="4" width="52" height="52" rx="6" fill="#60a5fa"/>') }] },
    { ad: 'Zemin', kilikler: [{ ad: 'zemin', src: svg(200, 28, '<rect ' + C + ' x="3" y="3" width="194" height="22" rx="5" fill="#16a34a"/><path d="M3 12 L197 12" stroke="#4ade80" stroke-width="4"/>') }] }
  ];

  function izgara() {
    var s = '<rect width="480" height="360" fill="#ffffff"/>', x, y;
    for (x = 0; x <= 480; x += 20) s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="360" stroke="' + (x % 100 === 40 ? '#cbd5e1' : '#eef2f7') + '"/>';
    for (y = 0; y <= 360; y += 20) s += '<line x1="0" y1="' + y + '" x2="480" y2="' + y + '" stroke="' + (y % 100 === 80 ? '#cbd5e1' : '#eef2f7') + '"/>';
    s += '<line x1="240" y1="0" x2="240" y2="360" stroke="#475569" stroke-width="2"/><line x1="0" y1="180" x2="480" y2="180" stroke="#475569" stroke-width="2"/>';
    s += '<g font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#475569">';
    for (x = -200; x <= 200; x += 100) if (x) s += '<text x="' + (240 + x + 3) + '" y="194">' + x + '</text>';
    for (y = -100; y <= 100; y += 100) if (y) s += '<text x="244" y="' + (180 - y - 3) + '">' + y + '</text>';
    s += '<text x="436" y="174">x</text><text x="246" y="14">y</text><text x="244" y="194">0</text></g>';
    return svg(480, 360, s);
  }
  function yildizlar() {
    var s = '', t = 7;
    for (var i = 0; i < 70; i++) {
      t = (t * 9301 + 49297) % 233280; var x = t % 480;
      t = (t * 9301 + 49297) % 233280; var y = t % 360;
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 5 === 0 ? 2 : 1) + '" fill="#fff" opacity="' + (i % 3 === 0 ? 1 : 0.6) + '"/>';
    }
    return s;
  }
  var DEKORLAR = [
    { ad: 'Beyaz', src: svg(480, 360, '<rect width="480" height="360" fill="#ffffff"/>') },
    { ad: 'Koordinat', src: izgara() },
    { ad: 'Gökyüzü', src: svg(480, 360, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#dbeafe"/></linearGradient></defs>' +
      '<rect width="480" height="360" fill="url(#g)"/><circle cx="400" cy="70" r="34" fill="#fde047"/>' +
      '<g fill="#fff"><ellipse cx="110" cy="80" rx="46" ry="18"/><ellipse cx="140" cy="68" rx="30" ry="18"/><ellipse cx="290" cy="140" rx="40" ry="15"/><ellipse cx="315" cy="130" rx="24" ry="14"/></g>') },
    { ad: 'Park', src: svg(480, 360, '<rect width="480" height="250" fill="#bae6fd"/><rect y="250" width="480" height="110" fill="#4ade80"/>' +
      '<path d="M0 250 Q120 228 240 250 T480 250" fill="#22c55e"/><rect x="380" y="170" width="18" height="86" fill="#92400e"/>' +
      '<circle cx="389" cy="160" r="40" fill="#16a34a"/><circle cx="60" cy="60" r="28" fill="#fde047"/>') },
    { ad: 'Uzay', src: svg(480, 360, '<rect width="480" height="360" fill="#0b1026"/>' + yildizlar() +
      '<circle cx="390" cy="280" r="54" fill="#a855f7"/><ellipse cx="390" cy="280" rx="84" ry="14" fill="none" stroke="#e9d5ff" stroke-width="5"/><circle cx="90" cy="80" r="16" fill="#e2e8f0"/>') },
    { ad: 'Deniz', src: svg(480, 360, '<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient></defs>' +
      '<rect width="480" height="360" fill="url(#d)"/><path d="M0 330 Q120 310 240 330 T480 330 L480 360 L0 360 Z" fill="#fde68a"/>' +
      '<g fill="none" stroke="#bae6fd" stroke-width="2"><circle cx="80" cy="200" r="7"/><circle cx="92" cy="170" r="5"/><circle cx="380" cy="120" r="8"/><circle cx="395" cy="92" r="4"/></g>' +
      '<path d="M40 330 q-8 -40 6 -70 M60 330 q10 -30 -2 -60" stroke="#15803d" stroke-width="6" fill="none"/>') },
    { ad: 'Oyun Alanı', src: svg(480, 360, '<rect width="480" height="360" fill="#f1f5f9"/><rect x="6" y="6" width="468" height="348" fill="none" stroke="#0b4f8c" stroke-width="6" rx="8"/>' +
      '<line x1="240" y1="6" x2="240" y2="354" stroke="#94a3b8" stroke-width="3" stroke-dasharray="12 10"/><circle cx="240" cy="180" r="44" fill="none" stroke="#94a3b8" stroke-width="3"/>') }
  ];

  /* ---- 2026-12-22: daha çok karakter (istek kutusu: "daha çok karakter"). Hepsi bu sitede çizildi. */
  var K = 'stroke="#1e293b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  function goz(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle cx="' + (x + r * 0.25) + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="#1e293b" stroke="none"/>'; }
  function kedi(ayak) {
    return svg(112, 100, '<g ' + K + '>' +
      '<path d="M88 52 q22 -6 18 -30" fill="none" stroke-width="7" stroke="#64748b"/><path d="M88 52 q22 -6 18 -30" fill="none" stroke-width="3"/>' +
      ayak + '<ellipse cx="62" cy="60" rx="30" ry="20" fill="#94a3b8"/>' +
      '<path d="M50 44 l4 10 M62 42 l0 10 M74 44 l-4 10" fill="none" stroke="#475569"/>' +
      '<path d="M14 22 l4 -18 l12 12 z M42 16 l10 -12 l2 18 z" fill="#94a3b8"/>' +
      '<circle cx="32" cy="34" r="22" fill="#94a3b8"/>' + goz(24, 30, 5) + goz(41, 30, 5) +
      '<path d="M30 40 l3 3 l3 -3 z" fill="#f472b6"/><path d="M27 46 q6 4 12 0" fill="none"/>' +
      '<path d="M8 40 l12 1 M8 46 l12 -1 M56 40 l-12 1 M56 46 l-12 -1" fill="none" stroke-width="1.6"/></g>');
  }
  function kopek(ayak) {
    return svg(116, 100, '<g ' + K + '>' +
      '<path d="M92 50 q14 -14 18 -4" fill="none" stroke-width="6" stroke="#b45309"/>' + ayak +
      '<ellipse cx="66" cy="60" rx="32" ry="19" fill="#d97706"/><ellipse cx="70" cy="64" rx="14" ry="9" fill="#fde68a" stroke="none"/>' +
      '<circle cx="32" cy="38" r="22" fill="#d97706"/><ellipse cx="18" cy="48" rx="13" ry="10" fill="#fde68a"/>' +
      '<path d="M18 22 q-16 2 -12 26 q8 2 12 -10 z M44 20 q14 0 12 22 q-8 2 -10 -8 z" fill="#92400e"/>' +
      goz(26, 34, 4.5) + goz(40, 33, 4.5) + '<ellipse cx="12" cy="44" rx="5" ry="4" fill="#1e293b"/><path d="M12 50 q6 6 12 2" fill="none"/></g>');
  }
  function bacak4(a) {
    var y = 92;
    return a ? '<path d="M44 68 l-6 ' + (y - 68) + ' M58 72 l6 ' + (y - 72) + ' M76 72 l-6 ' + (y - 72) + ' M90 66 l6 ' + (y - 66) + '" stroke-width="6" stroke="#475569"/>'
      : '<path d="M44 68 l2 ' + (y - 68) + ' M58 72 l0 ' + (y - 72) + ' M76 72 l0 ' + (y - 72) + ' M90 66 l-2 ' + (y - 66) + '" stroke-width="6" stroke="#475569"/>';
  }
  function ayi(kol) {
    return svg(100, 120, '<g ' + K + '>' +
      '<circle cx="26" cy="18" r="11" fill="#92400e"/><circle cx="74" cy="18" r="11" fill="#92400e"/>' +
      '<ellipse cx="50" cy="84" rx="30" ry="30" fill="#92400e"/><ellipse cx="50" cy="90" rx="17" ry="18" fill="#d6a46c"/>' +
      kol + '<circle cx="50" cy="36" r="25" fill="#a16207"/><ellipse cx="50" cy="46" rx="11" ry="8" fill="#d6a46c"/>' +
      goz(41, 32, 4) + goz(58, 32, 4) + '<ellipse cx="50" cy="42" rx="4" ry="3" fill="#1e293b"/><path d="M45 50 q5 4 10 0" fill="none"/>' +
      '<ellipse cx="34" cy="114" rx="11" ry="5" fill="#78350f"/><ellipse cx="66" cy="114" rx="11" ry="5" fill="#78350f"/></g>');
  }
  function tavsan(zipla) {
    var dy = zipla ? -4 : 0;
    return svg(90, 118, '<g ' + K + ' transform="translate(0 ' + (zipla ? 4 : 0) + ')">' +
      '<ellipse cx="34" cy="' + (22 + dy) + '" rx="8" ry="22" fill="#f8fafc"/><ellipse cx="56" cy="' + (22 + dy) + '" rx="8" ry="22" fill="#f8fafc"/>' +
      '<ellipse cx="34" cy="' + (24 + dy) + '" rx="3" ry="14" fill="#fbcfe8" stroke="none"/><ellipse cx="56" cy="' + (24 + dy) + '" rx="3" ry="14" fill="#fbcfe8" stroke="none"/>' +
      '<ellipse cx="45" cy="84" rx="26" ry="24" fill="#f8fafc"/><circle cx="72" cy="94" r="8" fill="#fff"/>' +
      '<circle cx="45" cy="52" r="20" fill="#f8fafc"/>' + goz(38, 48, 4) + goz(52, 48, 4) +
      '<path d="M42 58 l3 3 l3 -3 z" fill="#f472b6"/><path d="M45 61 v4 M40 66 q5 3 10 0" fill="none"/>' +
      (zipla ? '<ellipse cx="30" cy="110" rx="12" ry="5" fill="#f8fafc" transform="rotate(-20 30 110)"/><ellipse cx="60" cy="110" rx="12" ry="5" fill="#f8fafc" transform="rotate(20 60 110)"/>'
        : '<ellipse cx="32" cy="108" rx="12" ry="5" fill="#f8fafc"/><ellipse cx="58" cy="108" rx="12" ry="5" fill="#f8fafc"/>') + '</g>');
  }
  function kurbaga(agiz) {
    return svg(100, 80, '<g ' + K + '>' +
      '<ellipse cx="50" cy="54" rx="40" ry="22" fill="#4ade80"/>' +
      '<circle cx="30" cy="22" r="14" fill="#4ade80"/><circle cx="70" cy="22" r="14" fill="#4ade80"/>' + goz(30, 21, 7) + goz(70, 21, 7) +
      (agiz ? '<path d="M28 48 q22 24 44 0 z" fill="#be123c"/><path d="M42 54 q8 6 16 0" fill="#fb7185" stroke="none"/>' : '<path d="M28 48 q22 12 44 0" fill="none"/>') +
      '<path d="M12 70 q-6 8 4 8 l14 0 M88 70 q6 8 -4 8 l-14 0" fill="#22c55e"/></g>');
  }
  function penguen(kanat) {
    return svg(84, 112, '<g ' + K + '>' +
      '<ellipse cx="42" cy="62" rx="30" ry="42" fill="#1e293b"/><ellipse cx="42" cy="70" rx="20" ry="32" fill="#f8fafc"/>' +
      (kanat ? '<path d="M14 54 q-14 -10 -10 -26 q12 10 14 22 z M70 54 q14 -10 10 -26 q-12 10 -14 22 z" fill="#1e293b"/>'
        : '<path d="M14 50 q-12 18 -4 34 q8 -10 8 -26 z M70 50 q12 18 4 34 q-8 -10 -8 -26 z" fill="#1e293b"/>') +
      goz(34, 32, 5) + goz(50, 32, 5) + '<path d="M36 42 l6 8 l6 -8 z" fill="#f59e0b"/>' +
      '<ellipse cx="30" cy="104" rx="10" ry="4" fill="#f59e0b"/><ellipse cx="54" cy="104" rx="10" ry="4" fill="#f59e0b"/></g>');
  }
  function kelebek(acik) {
    var s = acik ? 1 : 0.35;
    return svg(110, 90, '<g ' + K + '>' +
      '<g transform="translate(55 45) scale(' + s + ' 1) translate(-55 -45)">' +
      '<path d="M55 40 q-40 -50 -50 -10 q0 20 50 16 z M55 40 q40 -50 50 -10 q0 20 -50 16 z" fill="#c084fc"/>' +
      '<path d="M55 48 q-34 6 -36 26 q14 10 36 -14 z M55 48 q34 6 36 26 q-14 10 -36 -14 z" fill="#f0abfc"/>' +
      '<circle cx="30" cy="30" r="6" fill="#fde047" stroke="none"/><circle cx="80" cy="30" r="6" fill="#fde047" stroke="none"/></g>' +
      '<ellipse cx="55" cy="48" rx="6" ry="26" fill="#334155"/><path d="M52 24 q-6 -14 -12 -16 M58 24 q6 -14 12 -16" fill="none"/></g>');
  }
  function dinozor(ayak) {
    return svg(130, 110, '<g ' + K + '>' +
      '<path d="M30 66 q-24 4 -28 -6 q14 -2 30 -8 z" fill="#16a34a"/>' + ayak +
      '<ellipse cx="58" cy="64" rx="34" ry="24" fill="#22c55e"/>' +
      '<path d="M40 42 l6 -10 l6 10 M54 40 l6 -11 l6 11 M68 42 l6 -10 l5 12" fill="#facc15"/>' +
      '<path d="M80 54 q6 -30 22 -34 q24 -4 26 12 q0 14 -22 14 q-8 0 -12 14 z" fill="#22c55e"/>' +
      goz(108, 30, 5) + '<path d="M112 42 q-6 4 -12 2" fill="none"/><path d="M82 72 l10 6" fill="none"/></g>');
  }
  function dbacak(a) {
    return a ? '<path d="M46 82 l-8 20 h10 M72 82 l8 20 h10" fill="none" stroke-width="8" stroke="#15803d"/>'
      : '<path d="M46 82 l2 20 h10 M72 82 l-2 20 h10" fill="none" stroke-width="8" stroke="#15803d"/>';
  }
  function guvercin(yukari) {
    return svg(100, 76, '<g ' + K + '>' +
      '<path d="M12 46 l-10 -4 l6 12 z" fill="#94a3b8"/><ellipse cx="44" cy="46" rx="32" ry="18" fill="#cbd5e1"/>' +
      '<circle cx="74" cy="30" r="13" fill="#cbd5e1"/><path d="M86 30 l10 3 l-10 4 z" fill="#f59e0b"/>' + goz(76, 27, 3.5) +
      '<path d="M66 40 q4 8 -2 12" fill="none" stroke="#a78bfa" stroke-width="2.4"/>' +
      (yukari ? '<path d="M38 40 q-10 -38 22 -36 q-4 22 -10 36 z" fill="#e2e8f0"/>' : '<path d="M36 44 q-6 30 24 26 q-6 -14 -12 -26 z" fill="#e2e8f0"/>') +
      '<path d="M40 64 l-2 10 M52 64 l2 10" fill="none" stroke="#f59e0b"/></g>');
  }
  function cocuk(sac, gomlek, kol, etek) {
    return svg(84, 132, '<g ' + K + '>' + kol +
      (etek ? '<path d="M24 64 h36 l10 34 h-56 z" fill="' + gomlek + '"/>' : '<rect x="22" y="62" width="40" height="38" rx="8" fill="' + gomlek + '"/>') +
      '<path d="M32 98 v28 M52 98 v28" stroke-width="8" stroke="#334155"/><ellipse cx="30" cy="127" rx="8" ry="4" fill="#1e293b"/><ellipse cx="54" cy="127" rx="8" ry="4" fill="#1e293b"/>' +
      '<circle cx="42" cy="34" r="22" fill="#f5c99b"/>' + sac + goz(34, 34, 4) + goz(50, 34, 4) +
      '<path d="M36 45 q6 5 12 0" fill="none"/><circle cx="27" cy="42" r="3" fill="#fca5a5" stroke="none"/><circle cx="57" cy="42" r="3" fill="#fca5a5" stroke="none"/></g>');
  }
  var KOL_ASAGI = '<path d="M24 68 l-10 26 M60 68 l10 26" stroke-width="7" stroke="#f5c99b"/>';
  var KOL_YUKARI = '<path d="M24 68 l-14 -22 M60 68 l14 -22" stroke-width="7" stroke="#f5c99b"/>';
  function uzayli(anten) {
    return svg(96, 112, '<g ' + K + '>' +
      '<path d="M34 22 l-8 -16 M62 22 l8 -16" fill="none"/><circle cx="26" cy="' + (anten ? 4 : 8) + '" r="5" fill="#f472b6"/><circle cx="70" cy="' + (anten ? 8 : 4) + '" r="5" fill="#f472b6"/>' +
      '<ellipse cx="48" cy="40" rx="32" ry="24" fill="#a3e635"/>' + goz(36, 38, 8) + goz(60, 38, 8) + '<path d="M38 52 q10 8 20 0" fill="none"/>' +
      '<path d="M30 62 h36 l6 30 h-48 z" fill="#8b5cf6"/><path d="M36 92 v14 M60 92 v14" stroke-width="7" stroke="#65a30d"/>' +
      '<path d="M30 70 l-14 ' + (anten ? -12 : 14) + ' M66 70 l14 ' + (anten ? 14 : -12) + '" stroke-width="7" stroke="#84cc16"/></g>');
  }

  [
    { ad: 'Kedi', tur: 'hayvan', kilikler: [{ ad: 'kedi-1', src: kedi(bacak4(0)) }, { ad: 'kedi-2', src: kedi(bacak4(1)) }] },
    { ad: 'Köpek', tur: 'hayvan', kilikler: [{ ad: 'kopek-1', src: kopek(bacak4(0).replace(/#475569/g, '#92400e')) }, { ad: 'kopek-2', src: kopek(bacak4(1).replace(/#475569/g, '#92400e')) }] },
    { ad: 'Ayı', tur: 'hayvan', kilikler: [
      { ad: 'ayi-1', src: ayi('<path d="M22 70 l-10 24 M78 70 l10 24" stroke-width="12" stroke="#78350f"/>') },
      { ad: 'ayi-2', src: ayi('<path d="M22 70 l-12 -24 M78 70 l12 -24" stroke-width="12" stroke="#78350f"/>') }] },
    { ad: 'Tavşan', tur: 'hayvan', kilikler: [{ ad: 'tavsan-1', src: tavsan(false) }, { ad: 'tavsan-2', src: tavsan(true) }] },
    { ad: 'Kurbağa', tur: 'hayvan', kilikler: [{ ad: 'kurbaga-1', src: kurbaga(false) }, { ad: 'kurbaga-2', src: kurbaga(true) }] },
    { ad: 'Penguen', tur: 'hayvan', kilikler: [{ ad: 'penguen-1', src: penguen(false) }, { ad: 'penguen-2', src: penguen(true) }] },
    { ad: 'Kelebek', tur: 'hayvan', kilikler: [{ ad: 'kelebek-1', src: kelebek(true) }, { ad: 'kelebek-2', src: kelebek(false) }] },
    { ad: 'Güvercin', tur: 'hayvan', kilikler: [{ ad: 'guvercin-1', src: guvercin(true) }, { ad: 'guvercin-2', src: guvercin(false) }] },
    { ad: 'Dinozor', tur: 'hayvan', kilikler: [{ ad: 'dinozor-1', src: dinozor(dbacak(0)) }, { ad: 'dinozor-2', src: dinozor(dbacak(1)) }] },
    { ad: 'Ali', tur: 'insan', kilikler: [
      { ad: 'ali-1', src: cocuk('<path d="M20 30 q2 -22 22 -20 q20 -2 22 20 q-10 -10 -22 -8 q-12 -2 -22 8 z" fill="#3f2a14"/>', '#3b82f6', KOL_ASAGI) },
      { ad: 'ali-2', src: cocuk('<path d="M20 30 q2 -22 22 -20 q20 -2 22 20 q-10 -10 -22 -8 q-12 -2 -22 8 z" fill="#3f2a14"/>', '#3b82f6', KOL_YUKARI) }] },
    { ad: 'Ece', tur: 'insan', kilikler: [
      { ad: 'ece-1', src: cocuk('<path d="M18 40 q-6 -32 24 -30 q30 -2 24 30 q-4 -18 -24 -18 q-20 0 -24 18 z" fill="#b45309"/><path d="M18 40 q-4 14 2 22 M66 40 q4 14 -2 22" fill="none" stroke="#b45309" stroke-width="7"/>', '#ec4899', KOL_ASAGI, true) },
      { ad: 'ece-2', src: cocuk('<path d="M18 40 q-6 -32 24 -30 q30 -2 24 30 q-4 -18 -24 -18 q-20 0 -24 18 z" fill="#b45309"/><path d="M18 40 q-4 14 2 22 M66 40 q4 14 -2 22" fill="none" stroke="#b45309" stroke-width="7"/>', '#ec4899', KOL_YUKARI, true) }] },
    { ad: 'Uzaylı', tur: 'fantastik', kilikler: [{ ad: 'uzayli-1', src: uzayli(false) }, { ad: 'uzayli-2', src: uzayli(true) }] },
    { ad: 'Hayalet', tur: 'fantastik', kilikler: [{ ad: 'hayalet', src: svg(80, 96, '<g ' + K + '><path d="M8 90 V40 a32 32 0 0 1 64 0 V90 l-10 -8 l-11 8 l-11 -8 l-11 8 l-11 -8 z" fill="#f8fafc"/>' + goz(28, 40, 6) + goz(50, 40, 6) + '<ellipse cx="40" cy="58" rx="6" ry="8" fill="#1e293b"/></g>') }] },
    { ad: 'Ağaç', tur: 'nesne', kilikler: [{ ad: 'agac', src: svg(110, 140, '<g ' + K + '><rect x="44" y="84" width="22" height="52" rx="4" fill="#92400e"/><circle cx="55" cy="56" r="34" fill="#22c55e"/><circle cx="26" cy="74" r="20" fill="#16a34a"/><circle cx="84" cy="74" r="20" fill="#16a34a"/><circle cx="40" cy="44" r="5" fill="#ef4444"/><circle cx="70" cy="60" r="5" fill="#ef4444"/></g>') }] },
    { ad: 'Bulut', tur: 'nesne', kilikler: [{ ad: 'bulut', src: svg(130, 70, '<path ' + K + ' fill="#fff" d="M24 62 a18 18 0 0 1 2 -36 a26 26 0 0 1 48 -10 a22 22 0 0 1 36 18 a14 14 0 0 1 -4 28 z"/>') }] },
    { ad: 'Güneş', tur: 'nesne', kilikler: [{ ad: 'gunes', src: svg(110, 110, '<g ' + K + '><g stroke="#f59e0b" stroke-width="6"><path d="M55 4v16M55 90v16M4 55h16M90 55h16M19 19l11 11M80 80l11 11M91 19L80 30M30 80L19 91"/></g><circle cx="55" cy="55" r="27" fill="#facc15"/>' + goz(46, 50, 4) + goz(62, 50, 4) + '<path d="M45 62 q10 8 20 0" fill="none"/></g>') }] },
    { ad: 'Ev', tur: 'nesne', kilikler: [{ ad: 'ev', src: svg(120, 116, '<g ' + K + '><rect x="16" y="50" width="88" height="62" fill="#fde68a"/><path d="M6 54 L60 8 L114 54 Z" fill="#ef4444"/><rect x="50" y="76" width="20" height="36" fill="#92400e"/><rect x="24" y="64" width="18" height="16" fill="#bae6fd"/><rect x="78" y="64" width="18" height="16" fill="#bae6fd"/></g>') }] },
    { ad: 'Elmas', tur: 'nesne', kilikler: [{ ad: 'elmas', src: svg(70, 62, '<g ' + K + '><path d="M4 22 L18 4 H52 L66 22 L35 58 Z" fill="#67e8f9"/><path d="M4 22 H66 M18 4 L28 22 L35 58 L42 22 L52 4" fill="none" stroke-width="2"/></g>') }] },
    { ad: 'Başla Düğmesi', tur: 'nesne', kilikler: [
      { ad: 'dugme-1', src: svg(150, 60, '<rect x="3" y="3" width="144" height="54" rx="27" fill="#22c55e" ' + K + '/><text x="75" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#fff">BAŞLA</text>') },
      { ad: 'dugme-2', src: svg(150, 60, '<rect x="3" y="3" width="144" height="54" rx="27" fill="#16a34a" ' + K + '/><text x="75" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#fde047">BAŞLA</text>') }] }
  ].forEach(function (k) { KUKLALAR.push(k); });
  KUKLALAR.forEach(function (k) { if (!k.tur) k.tur = /^(Balık|Kuş)$/.test(k.ad) ? 'hayvan' : /^Robi$/.test(k.ad) ? 'fantastik' : 'nesne'; });

  [
    { ad: 'Oda', src: svg(480, 360, '<rect width="480" height="360" fill="#fde68a"/><rect y="250" width="480" height="110" fill="#d97706"/><g stroke="#b45309" stroke-width="2"><path d="M0 280h480M0 315h480"/></g>' +
      '<rect x="300" y="60" width="120" height="96" fill="#bae6fd" stroke="#78350f" stroke-width="8"/><path d="M360 60v96M300 108h120" stroke="#78350f" stroke-width="5"/>' +
      '<rect x="40" y="200" width="170" height="64" rx="10" fill="#60a5fa" stroke="#1e3a8a" stroke-width="4"/><rect x="40" y="170" width="24" height="94" fill="#92400e"/><rect x="50" y="190" width="50" height="22" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="3"/>' +
      '<circle cx="250" cy="70" r="16" fill="#f8fafc" stroke="#475569" stroke-width="3"/><path d="M250 60v10l7 5" stroke="#475569" stroke-width="3" fill="none"/>') },
    { ad: 'Orman', src: svg(480, 360, '<rect width="480" height="360" fill="#bbf7d0"/><rect y="280" width="480" height="80" fill="#65a30d"/>' +
      [40, 130, 230, 330, 430].map(function (x, i) { var h = 150 + (i % 2) * 40; return '<rect x="' + (x - 10) + '" y="' + (290 - 60) + '" width="20" height="60" fill="#78350f"/><path d="M' + (x - 50) + ' 240 L' + x + ' ' + (240 - h) + ' L' + (x + 50) + ' 240 Z" fill="' + (i % 2 ? '#15803d' : '#166534') + '"/>'; }).join('') +
      '<circle cx="70" cy="300" r="10" fill="#ef4444"/><circle cx="300" cy="310" r="8" fill="#facc15"/>') },
    { ad: 'Şehir', src: svg(480, 360, '<rect width="480" height="360" fill="#7dd3fc"/><rect y="300" width="480" height="60" fill="#475569"/><path d="M0 330h480" stroke="#f8fafc" stroke-width="5" stroke-dasharray="30 22"/>' +
      [[20, 140, '#f87171'], [100, 90, '#a78bfa'], [180, 170, '#fbbf24'], [270, 110, '#34d399'], [350, 150, '#60a5fa'], [420, 80, '#fb923c']].map(function (b) {
        var w = 70, s = '<rect x="' + b[0] + '" y="' + (300 - b[1] - 60) + '" width="' + w + '" height="' + (b[1] + 60) + '" fill="' + b[2] + '" stroke="#1e293b" stroke-width="3"/>';
        for (var y = 300 - b[1] - 45; y < 280; y += 30) s += '<rect x="' + (b[0] + 12) + '" y="' + y + '" width="16" height="16" fill="#fef9c3"/><rect x="' + (b[0] + 42) + '" y="' + y + '" width="16" height="16" fill="#fef9c3"/>';
        return s; }).join('')) },
    { ad: 'Sınıf', src: svg(480, 360, '<rect width="480" height="360" fill="#e0f2fe"/><rect y="270" width="480" height="90" fill="#cbd5e1"/>' +
      '<rect x="90" y="40" width="300" height="160" fill="#166534" stroke="#78350f" stroke-width="10"/><path d="M120 90 h80 M120 120 h140 M120 150 h60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="40" y="230" width="120" height="16" fill="#b45309"/><rect x="50" y="246" width="10" height="44" fill="#78350f"/><rect x="140" y="246" width="10" height="44" fill="#78350f"/>' +
      '<rect x="320" y="230" width="120" height="16" fill="#b45309"/><rect x="330" y="246" width="10" height="44" fill="#78350f"/><rect x="420" y="246" width="10" height="44" fill="#78350f"/>') },
    { ad: 'Gece', src: svg(480, 360, '<rect width="480" height="360" fill="#1e1b4b"/>' + yildizlar() + '<circle cx="390" cy="70" r="34" fill="#fef9c3"/><circle cx="404" cy="62" r="30" fill="#1e1b4b"/>' +
      '<path d="M0 300 Q120 250 240 290 T480 280 V360 H0 Z" fill="#14532d"/>' +
      '<rect x="80" y="240" width="70" height="56" fill="#78350f"/><path d="M70 244 L115 206 L160 244 Z" fill="#7f1d1d"/><rect x="104" y="256" width="20" height="18" fill="#fde047"/>') },
    { ad: 'Kış', src: svg(480, 360, '<rect width="480" height="360" fill="#dbeafe"/><path d="M0 270 Q160 240 300 270 T480 260 V360 H0 Z" fill="#fff"/>' +
      '<g fill="#fff">' + [[40, 40], [120, 90], [200, 30], [280, 110], [360, 50], [440, 120], [80, 170], [400, 190], [240, 200]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>'; }).join('') + '</g>' +
      '<circle cx="360" cy="250" r="34" fill="#fff" stroke="#94a3b8" stroke-width="3"/><circle cx="360" cy="196" r="24" fill="#fff" stroke="#94a3b8" stroke-width="3"/>' +
      '<circle cx="352" cy="192" r="3" fill="#1e293b"/><circle cx="368" cy="192" r="3" fill="#1e293b"/><path d="M360 200 l14 4 l-14 3 z" fill="#f97316"/>') }
  ].forEach(function (d) { DEKORLAR.push(d); });
  window.BLOK_VARLIK = { KUKLALAR: KUKLALAR, DEKORLAR: DEKORLAR };
})();
