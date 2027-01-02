// PolatCraft tek başına: çıkış, kapı, basamak, geri al, doldur, fotoğraf (MIMARI 6.58). duman.js çağırır; öğretmen girişi gerekir (6.58.6).
const { gir0 } = require('./polatcraft-ortak.js');
module.exports = async ({ p, git, olmali, foto }) => {
  p.setDefaultTimeout(25000); await p.addInitScript(() => { window.DA_DENE = 1; if (origin !== 'null') { if (!localStorage.da_pc_ayar) localStorage.setItem('da_pc_ayar', JSON.stringify({ kalite: 0, gordu: 1, gor: [2, 1, 4, 0] })); if (!localStorage.da_pc_mac_y) localStorage.setItem('da_pc_mac_y', '{"b":0}'); } });
  await git(p, 'polatcraft.html'); await gir0(p);
  const hazir = () => p.waitForFunction(() => window.DA_PC && DA_PC.hazir && DA_PC.M.eksik === 0, null, { timeout: 60000 }), blok = (x, y, z) => p.evaluate(a => DA_PC.M.blok(...a), [x, y, z]);
  const bekle = f => p.waitForFunction(f, null, { timeout: 15000 }).then(() => true, () => false);
  await hazir();
  // düz bir alan: zemin 60'ta, oyuncu üstünde
  const Y = 60, sag = h => p.evaluate(h => DA_PC.koyB(h), h);
  await p.evaluate(Y => { const l = []; DA_PC.gok = 300; for (let x = 20; x < 34; x++) for (let z = 20; z < 34; z++) for (let y = Y; y < Y + 5; y++) l.push(x, y, z, y === Y ? 18 : 0); DA_PC.koy(l); DA_PC.git({ x: 27.5, y: Y + 1.01, z: 31.5, yon: 0 }); }, Y);
  await p.waitForTimeout(900); await p.evaluate(() => DA_PC.sec(77)); await sag({ x: 27, y: Y, z: 26, n: [0, 1, 0], b: 18 });
  olmali(await blok(27, Y + 1, 26) === 77 && await blok(27, Y + 2, 26) === 77, 'polatcraft: kapı iki blok yüksek kondu');
  await p.evaluate(() => { DA_PC.P.egim = -0.1; DA_PC.tusVer('ileri', true); }); await p.waitForTimeout(2500);
  olmali(await p.evaluate(() => DA_PC.P.z > 26.5), 'polatcraft: kapalı kapıdan geçilmiyor'); await foto(p, 'polatcraft-kapi');
  await sag({ x: 27, y: Y + 1, z: 26, n: [0, 0, 1], b: 77 }); olmali(await blok(27, Y + 2, 26) === 81, 'polatcraft: kapı iki yarısıyla açıldı');
  olmali(await bekle(() => DA_PC.P.z < 25.5), 'polatcraft: açık kapıdan geçiliyor'); await p.evaluate(() => DA_PC.tusVer('ileri', false));
  // basamak: zıplamadan çıkılır
  await p.evaluate(Y => { DA_PC.koy([22, Y + 1, 28, 66, 22, Y + 1, 27, 16, 22, Y + 2, 26, 66, 22, Y + 1, 26, 16, 22, Y + 2, 25, 66, 22, Y + 1, 25, 16, 22, Y + 3, 24, 16, 22, Y + 4, 24, 16, 23, Y + 1, 27, 76, 24, Y + 1, 27, 74]); DA_PC.git({ x: 22.5, y: Y + 1.01, z: 31.5, yon: 0 }); DA_PC.tusVer('ileri', true); }, Y);
  olmali(await bekle(() => DA_PC.P.y > 62.4), 'polatcraft: basamaktan yürüyerek çıkılıyor'); await p.evaluate(() => DA_PC.tusVer('ileri', false));
  await p.evaluate(Y => DA_PC.git({ x: 26.5, y: Y + 1.01, z: 31.5, yon: 0.7 }), Y); await p.waitForTimeout(700); await foto(p, 'polatcraft-basamak');
  // doldur, sonra geri al
  await p.evaluate(() => { DA_PC.sec(75); DA_PC.doldurDegis(); }); await sag({ x: 29, y: Y, z: 22, n: [0, 1, 0], b: 18 }); await sag({ x: 32, y: Y + 3, z: 21, n: [0, 0, 1], b: 18 });
  olmali(await blok(30, Y + 2, 22) === 75 && await blok(32, Y + 3, 22) === 75, 'polatcraft: iki köşe arası doldu');
  await p.evaluate(Y => { DA_PC.P.yon = -0.35; DA_PC.koyB({ x: 29, y: Y, z: 24, n: [0, 1, 0], b: 18 }); }, Y); await p.waitForTimeout(400); await foto(p, 'polatcraft-doldur');
  await p.evaluate(() => DA_PC.geriAl()); olmali(await blok(30, Y + 2, 22) === 0, 'polatcraft: geri al bütün duvarı kaldırdı');
  // fotoğraf iner
  const [d] = await Promise.all([p.waitForEvent('download').catch(() => null), p.evaluate(() => DA_PC.panel('menu')).then(() => foto(p, 'polatcraft-menu')).then(() => p.click('[data-is=foto]'))]);
  olmali(d && /^blok-istanbul-.*\.png$/.test(d.suggestedFilename()) && require('fs').statSync(await d.path()).size > 20000, 'polatcraft: fotoğraf indi, boş değil');
  // görüntü ayarı oyunu yeniden açar, çıkış ise kapatır ve kapalı kalır
  await p.evaluate(() => DA_PC.panel('ayar')); await p.click('[data-is=kalite][data-n="1"]'); await hazir(); await p.waitForTimeout(900);
  olmali(await p.locator('.pc-oyun').count() === 1, 'polatcraft: görüntü ayarından sonra tek oyun açık');
  await p.evaluate(() => DA_PC.panel('menu')); await p.click('[data-is=cik]'); await p.waitForTimeout(2500);
  olmali(await p.locator('.pc-oyun').count() === 0, 'polatcraft: çıkınca kapalı kalıyor, kendiliğinden açılmıyor');
  await gir0(p); await hazir(); olmali(await blok(24, Y + 1, 27) === 74, 'polatcraft: yeniden girince yapılanlar duruyor');
};
