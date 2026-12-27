const K = '00000000-0000-4000-8000-0000000000', S = '../.claude/skills/ders-atolyesi/scripts/';
module.exports = async ({ ac, git }) => { const is = process.env.IS, kusur = []; let n = 0; const ol = (k, ad) => { n++; if (!k) { kusur.push(ad); console.log('OLMADI ' + ad); } }, foto = (q, ad) => q.screenshot({ path: '/tmp/r/' + ad + '.png' });
  const hata = p => p.on('pageerror', e => { kusur.push('sayfa hatası ' + e.message); console.log('OLMADI sayfa hatası ' + (e.stack || e.message).split('\n').slice(0, 4).join(' | ')); });
  try { if (is === 'sinif') { const o = await ac(0, K + '03', { width: 900, height: 600 }), c = await ac(1, null, { width: 700, height: 500 }); hata(o); hata(c); await require(S + 'polatcraft.js')({ ogt: o, ogr: c, ad: 'Çınar Deneme', git: (q, y) => git(q, y, 1800), olmali: ol, foto }); }
    else { const p = await ac(0, null, { width: 1000, height: 640 }); hata(p); await require(S + 'polatcraft-' + is + '.js')({ p, git: (q, y) => git(q, y, 1500), olmali: ol, foto }).catch(async e => { await foto(p, 'yarim-' + is); throw e; }); } }
  catch (e) { kusur.push('yarım'); console.log('OLMADI yarım kaldı: ' + e.message.split('\n').slice(0, 3).join(' ')); }
  console.log('SONUC ' + is + ' ' + n + ' denetim, ' + kusur.length + ' kusur'); };
