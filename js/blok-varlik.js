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
  window.BLOK_VARLIK = { KUKLALAR: KUKLALAR, DEKORLAR: DEKORLAR };
})();
