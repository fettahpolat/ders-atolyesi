const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, sharp = require('sharp'), fs = require('fs');
module.exports = async ({ ac, git, tas, sql }) => {
  fs.mkdirSync('/tmp/gor', { recursive: true });
  const foto = async (p, ad) => { const b = await p.screenshot({ fullPage: !/3b/.test(ad) }); await sharp(b).jpeg({ quality: 82 }).toFile('/tmp/gor/' + ad + '.jpg'); };
  const o = await ac(0, K + '03'), c = await ac(1, null, TEL), u = await ac(2, null);
  await git(u, 'satranc.html', 1500);
  const f = async (p, ad) => {
    await foto(p, ad); console.log(ad, 'taşma', await tas(p));
    if (ad === 'satranc-ogretmen-oyun') { await p.click('[data-is=gor]'); await p.waitForTimeout(6000); await foto(p, 'satranc-ogretmen-3b'); if (await p.$('.st-uc')) await p.click('[data-is=gor]'); await p.waitForTimeout(500); }
    if (ad === 'satranc-ogrenci-oyun') await foto(u, 'satranc-ucuncu');
  };
  await require('../.claude/skills/ders-atolyesi/scripts/satranc.js')({ ogt: o, ogr: c, ad: 'Çınar Deneme', git: (q, y) => git(q, y, 1800), olmali: (k, a) => console.log(k ? 'TAMAM' : 'KALDI', a), foto: f }).catch(e => console.log('KALDI', e.message.slice(0, 300)));
};
