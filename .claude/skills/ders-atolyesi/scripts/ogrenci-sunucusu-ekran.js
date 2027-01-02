// Öğrencinin sunucu açma formu, oyun içindeki Sunucu düğmesi, çağrılanın ve öğretmenin gördüğü, iki ekran boyunda (104, MIMARI 6.58.7). Önce kur.sh. Kullanım: node tarayici.js ogrenci-sunucusu-ekran.js
const K = '00000000-0000-4000-8000-0000000000';
module.exports = async ({ ac, git, foto, sql }) => {
  let n = 0; const kusur = [], ol = (ok, ad, ek) => { n++; if (!ok) kusur.push(ad + (ek ? ' | ' + ek : '')); };
  const bek = async (p, f, t = 20000) => p.waitForFunction(f, null, { timeout: t }).then(() => true, () => false), yazi = async p => (await p.innerText('#pc')).replace(/\s+/g, ' ').slice(0, 200);
  const tasan = (p, k) => p.evaluate(k => [...document.querySelectorAll(k + ' *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'absolute').map(e => e.className || e.tagName).slice(0, 4).join(', '), k);
  const kisa = (p, k) => p.evaluate(k => [...document.querySelectorAll(k)].filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).map(b => b.textContent.trim().slice(0, 20)).join(', '), k);
  for (const [ek, vp] of [['masa', { width: 1280, height: 900 }], ['tel', { width: 390, height: 844 }]]) {
    await sql(`set session_replication_role=replica; delete from pc_davet where true; delete from pc_oyun where kuran is not null; delete from pc_izin where true`);
    const a = await ac(1, null, vp), b = await ac(2, null, vp), o = await ac(0, K + '03', vp);
    await git(a, 'polatcraft.html', 1800); ol(await bek(a, () => !!document.querySelector('[data-is="sn-form"]')), ek + ': Sunucu aç düğmesi var', await yazi(a));
    await a.click('[data-is="sn-form"]'); ol(await bek(a, () => document.querySelectorAll('.pc-ark button').length > 1), ek + ': sınıf arkadaşları listelendi');
    await a.click('[data-is="sn-dk"][data-dk="60"]'); await a.click('.pc-ark [data-k="' + K + 'b2"]');
    ol(await a.evaluate(() => document.querySelector('[data-is="sn-dk"][data-dk="60"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('.pc-ark .on').length === 1), ek + ': süre ve arkadaş seçildi');
    ol(!await tasan(a, '#pc'), ek + ': formda taşma yok', await tasan(a, '#pc')); ol(!await kisa(a, '.pc-sn button'), ek + ': formda düğmeler en az 44 piksel', await kisa(a, '.pc-sn button')); await foto(a, 'sunucu-form-' + ek);
    await a.click('[data-is="sn-tamam"]'); ol(await bek(a, () => document.body.classList.contains('pc-acik') && !!document.querySelector('.pc-dgm [data-p="sunucu"]'), 60000), ek + ': sunucu açıldı, kuran oyunda');
    ol(await bek(a, () => /Senin sunucun/.test((document.querySelector('.pc-bilgi') || {}).textContent || ''), 60000), ek + ': bilgi kutusunda yazıyor');
    await git(b, 'polatcraft.html', 1800); ol(await bek(b, () => /seni sunucusuna çağırdı/.test(document.querySelector('#pc').innerText)), ek + ': çağrılan görüyor', await yazi(b)); ol(!await tasan(b, '#pc'), ek + ': çağrılanda taşma yok'); await foto(b, 'sunucu-cagri-' + ek);
    await git(o, 'polatcraft.html', 1800); ol(await bek(o, () => !!document.querySelector('[data-is="ogt-sn-kapat"]')), ek + ': öğretmen sunucuyu görüyor', await yazi(o)); ol(!await tasan(o, '#pc'), ek + ': öğretmende taşma yok', await tasan(o, '#pc')); ol(!await kisa(o, '.pc-snl button'), ek + ': öğretmende düğmeler en az 44 piksel'); await foto(o, 'sunucu-ogretmen-' + ek);
    await a.evaluate(() => document.querySelector('.pc-dgm [data-p="sunucu"]').click()); ol(await bek(a, () => !!document.querySelector('[data-is="sn-kapa"]')), ek + ': oyun içinde Sunucu paneli açıldı'); ol(!await tasan(a, '.pc-kutu'), ek + ': panelde taşma yok'); await foto(a, 'sunucu-panel-' + ek);
    await o.click('[data-is="ogt-sn-kapat"]'); ol(await bek(a, () => !document.body.classList.contains('pc-acik') && /Sunucu kapandı/.test(document.querySelector('#pc').innerText), 30000), ek + ': öğretmen kapatınca öğrencide kapandı');
    for (const p of [a, b, o]) await p.context().close();
  }
  await sql(`set session_replication_role=replica; delete from pc_davet where true; delete from pc_oyun where kuran is not null`);
  console.log(`\nÖğrenci sunucusu: ${n} denetim yapıldı, ${kusur.length} kusur var.`); kusur.forEach(k => console.log('KALDI ' + k)); if (kusur.length || n < 30) process.exit(1);
};
