const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, tas, foto }) => { const kusur = []; let n = 0;
  // Sohbet grubu (6.55): kuran masaüstünde, davetli telefonda; üçüncü öğrenci grubu hiç görmez. Zümre başkanı denetim ekranından okur.
  {
    const bek = (ok, ad) => { n++; if (!ok) kusur.push(ad); }, [ku, da, di, o, z] = [await ac(1, null), await ac(2, null, TEL), await ac(3, null), await ac(0, K + '03'), await ac(0, K + '08')];
    await z.addInitScript(() => { if (origin === 'null') return; const r = JSON.parse(localStorage.getItem('da_rol')); localStorage.setItem('da_rol', JSON.stringify(Object.assign(r, { kod: 'zumre', ad: 'Zümre başkanı' }))); });
    for (const x of [ku, da, di, o, z]) x.on('pageerror', e => kusur.push('sohbet grubu | sayfa hatası: ' + e.message));
    try { await require('/tmp/sg.js')({ kuran: ku, davetli: da, disarida: di, ogt: o, baskan: z, ad: 'İpek Örnek', git: (q, y) => git(q, y, 1800), olmali: bek, foto, tas }); }
    catch (e) { kusur.push('sohbet grubu yarım kaldı: ' + e.message.split('\n')[0]); }
    for (const x of [ku, da, di, o, z]) await x.context().close();
  }

 console.log(n, kusur); };
