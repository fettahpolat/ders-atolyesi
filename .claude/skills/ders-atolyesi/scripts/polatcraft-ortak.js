// PolatCraft tarayıcı denemelerinin ortak adımı: dünyalar kapalı duran "Başka dünyadan başla" bölümündedir, önce o açılır.
exports.gir0 = async (p, tur = 'yerel', d = 0) => { await p.waitForSelector('[data-ac=dun]'); await p.evaluate(() => { document.querySelector('[data-ac=dun]').open = true; }); await p.click('[data-ac=dun] [data-is=' + tur + '][data-d="' + d + '"]'); };
