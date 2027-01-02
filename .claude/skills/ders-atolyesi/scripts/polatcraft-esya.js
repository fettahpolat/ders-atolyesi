// PolatCraft ev eşyası, tek başına dünyada (MIMARI 6.58). duman.js kullanır.
// p: girişsiz sayfa · git(p, adres) · olmali(kosul, ad) · foto(p, ad). Eşyalar gerçek ışınla, oyuncunun yaptığı gibi konur ve kullanılır.
const { gir0 } = require('./polatcraft-ortak.js');
module.exports = async ({ p, git, olmali, foto }) => {
  p.setDefaultTimeout(20000);
  await p.addInitScript(() => { window.DA_DENE = 1; if (origin !== 'null') { localStorage.setItem('da_pc_ayar', JSON.stringify({ kalite: 0, gordu: 1, gor: [0, 0, 3, 3] })); for (let i = 0; i < 5; i++) if (!sessionStorage.pcsil) localStorage.removeItem('da_pc_yerel_' + i); if (!sessionStorage.pcsil) localStorage.setItem('da_pc_mac_y', '{"b":0}'); sessionStorage.pcsil = 1; } });
  const hazir = async () => { for (let i = 0; i < 250; i++) { if (await p.evaluate(() => window.DA_PC && DA_PC.hazir && DA_PC.M.eksik === 0).catch(() => false)) return true; await p.waitForTimeout(200); } return false; };
  await git(p, 'polatcraft.html'); await gir0(p); olmali(await hazir(), 'polatcraft eşya: dünya açıldı');
  // boş bir zemin: 40..56 x 40..52, üstü açık
  const Y = await p.evaluate(() => { DA_PC.saatSabit = 330; DA_PC.git({ x: 48.5, y: 70, z: 50.5, yon: 0, uc: true }); return 1; }) && await (async () => { await p.waitForTimeout(500); await hazir(); return p.evaluate(() => { let y = 0; for (let x = 38; x < 60; x++) for (let z = 36; z < 56; z++) y = Math.max(y, DA_PC.M.ur.yuzey(x, z)); const l = []; for (let x = 38; x < 60; x++) for (let z = 36; z < 56; z++) { l.push(x, y, z, 30); for (let k = 1; k < 9; k++) if (DA_PC.M.blok(x, y + k, z)) l.push(x, y + k, z, 0); } DA_PC.koy(l); return y + 1; }); })();
  // iş: oyuncuyu koyar, hedefe baktırır, eline alır, sağ (ya da sol) tıklar. Dönen: hedefteki blok
  const is = (o) => p.evaluate(o => { const O = DA_PC, P = O.P; O.git({ x: o.dur[0], y: o.dur[1], z: o.dur[2], yon: 0 }); P.uc = !!o.uc; const g = [o.bak[0] - P.x, o.bak[1] - P.y - 1.44, o.bak[2] - P.z]; P.yon = Math.atan2(-g[0], -g[2]); P.egim = Math.atan2(g[1], Math.hypot(g[0], g[2])); O.elde(o.el || 1); O.tusVer('in_', !!o.shift); const h = O.isin(P.egim, P.yon); if (o.kir) O.kir(h); else O.koyB(h); O.tusVer('in_', false); return h && [h.x, h.y, h.z, h.b]; }, o);
  const blok = (x, y, z) => p.evaluate(a => DA_PC.M.blok(...a), [x, y, z]), yaz = () => p.evaluate(() => document.querySelector('.pc-hbr').textContent);
  // kapı: iki kat konur, açılınca geçilir, kapanınca geçilmez, kırılınca ikisi de gider
  await is({ dur: [44.5, Y, 47.5], bak: [44.5, Y, 44.5], el: 77 }); olmali(await blok(44, Y, 44) === 77 && await blok(44, Y + 1, 44) === 77, 'polatcraft: kapı iki kat konuyor');
  for (const x of [43, 45]) await p.evaluate(([x, Y]) => DA_PC.koy([x, Y, 44, 17, x, Y + 1, 44, 17]), [x, Y]);
  const yuru = async (n = 1200) => { await p.evaluate(Y => { DA_PC.git({ x: 44.5, y: Y, z: 46.3, yon: 0 }); DA_PC.tusVer('ileri', true); }, Y); await p.waitForTimeout(n); return p.evaluate(() => { DA_PC.tusVer('ileri', false); return DA_PC.P.z; }); };
  olmali(await yuru() > 44.9, 'polatcraft: kapalı kapıdan geçilmiyor');
  await is({ dur: [44.5, Y, 47.5], bak: [44.5, Y + 1.4, 44.9], el: 54 }); olmali(await blok(44, Y, 44) === 81 && await blok(44, Y + 1, 44) === 81, 'polatcraft: kapı tek dokunuşta açılıyor');
  olmali(await yuru(1800) < 43.6, 'polatcraft: açık kapıdan geçiliyor'); await foto(p, 'polatcraft-kapi');
  await is({ dur: [44.5, Y, 47.5], bak: [44.15, Y + 0.6, 44.6], el: 54, kir: true }); olmali(!(await blok(44, Y, 44)) && !(await blok(44, Y + 1, 44)), 'polatcraft: kırılan kapının iki katı da kalkıyor');
  // sandık: konur, içine eşya konur, alınır, doluyken kırılmaz
  await is({ dur: [48.5, Y, 47.5], bak: [48.5, Y, 45.5], el: 109 }); olmali(await blok(48, Y, 45) === 109, 'polatcraft: sandık konuyor');
  await is({ dur: [48.5, Y, 47.5], bak: [48.5, Y + 0.4, 45.6], el: 200 }); await p.waitForSelector('[data-is=s-koy]');
  await p.click('[data-is=s-adet][data-n="10"]'); await p.click('[data-is=s-koy][data-n="0"]'); await p.click('[data-is=s-koy][data-n="3"]'); await p.waitForTimeout(200);
  olmali(await p.locator('[data-is=s-al]').count() === 2 && /10/.test(await p.locator('[data-is=s-al]').first().innerText()), 'polatcraft: eşya sandığa giriyor'); await foto(p, 'polatcraft-sandik');
  await p.click('[data-is=s-adet][data-n="1"]'); await p.click('[data-is=s-al][data-n="0"]'); await p.waitForTimeout(150); olmali(/9/.test(await p.locator('[data-is=s-al]').first().innerText()), 'polatcraft: eşya sandıktan çıkıyor'); await p.click('.pc-kutu [data-is=kapat]');
  await is({ dur: [48.5, Y, 47.5], bak: [48.5, Y + 0.4, 45.6], kir: true, el: 54 }); await p.waitForTimeout(200); olmali(await blok(48, Y, 45) === 109 && /boşalt/.test(await yaz()), 'polatcraft: dolu sandık kırılmıyor');
  // masa, üstüne yemek; yemek yenir; altı kırılınca kalkar
  await is({ dur: [52.5, Y, 47.5], bak: [52.5, Y, 45.5], el: 143 }); await is({ dur: [52.5, Y, 47.5], bak: [52.5, Y + 1, 45.5], el: 200 }); olmali(await blok(52, Y, 45) === 143 && await blok(52, Y + 1, 45) === 200, 'polatcraft: masanın üstüne pizza konuyor');
  await is({ dur: [52.5, Y, 47.5], bak: [52.5, Y + 1.05, 45.5], el: 54 }); olmali(/Afiyet/.test(await yaz()) && await p.evaluate(() => DA_PC.guc > Date.now()), 'polatcraft: pizza yeniyor'); await p.evaluate(() => { DA_PC.guc = 0; });
  await is({ dur: [52.5, Y, 47.5], bak: [52.5, Y + 0.5, 45.9], el: 54, kir: true }); olmali(!(await blok(52, Y, 45)) && !(await blok(52, Y + 1, 45)), 'polatcraft: masa kalkınca üstündeki de kalkıyor');
  // ocak yanar, koltuğa oturulur, yatak iki blok, el merdiveni duvar ister
  await is({ dur: [41.5, Y, 50.5], bak: [41.5, Y, 48.5], el: 172 }); await is({ dur: [41.5, Y, 50.5], bak: [41.5, Y + 0.5, 48.9], el: 54 }); olmali(await blok(41, Y, 48) === 176, 'polatcraft: ocak yanıyor');
  await is({ dur: [46.5, Y, 53.5], bak: [46.5, Y, 51.5], el: 168 }); await is({ dur: [46.5, Y, 53.5], bak: [46.5, Y + 0.4, 51.6], el: 54 }); await p.waitForTimeout(300); olmali(await blok(46, Y, 51) === 168 && await p.evaluate(Y => !!DA_PC.P.otur && Math.abs(DA_PC.P.y - Y - 0.5626) < 0.01, Y), 'polatcraft: koltuğa oturuluyor');
  await p.evaluate(() => DA_PC.tusVer('ileri', true)); await p.waitForTimeout(500); olmali(await p.evaluate(() => { DA_PC.tusVer('ileri', false); return !DA_PC.P.otur; }), 'polatcraft: yürüyünce kalkıyor');
  await is({ dur: [55.5, Y, 53.5], bak: [55.5, Y, 51.5], el: 148 }); olmali(await blok(55, Y, 51) === 148 && await blok(55, Y, 50) === 152, 'polatcraft: yatak iki blok');
  await is({ dur: [50.5, Y, 53.5], bak: [50.5, Y, 51.5], el: 134 }); olmali(!(await blok(50, Y, 51)) && /duvara/.test(await yaz()), 'polatcraft: el merdiveni duvar istiyor');
  // basamak zıplamadan çıkılır; süre değil sonuç beklenir: yavaş makinede (saniyede 20 kareden az) oyun zamanı da yavaşlar
  await p.evaluate(Y => { DA_PC.koy([44, Y, 40, 113, 44, Y, 39, 16, 44, Y + 1, 39, 113, 44, Y, 38, 16, 44, Y + 1, 38, 16, 44, Y + 2, 38, 0]); DA_PC.git({ x: 44.5, y: Y, z: 42, yon: 0 }); DA_PC.tusVer('ileri', true); }, Y);
  olmali(await p.waitForFunction(Y => DA_PC.P.y > Y + 1.9 && (DA_PC.tusVer('ileri', false), true), Y, { timeout: 15000 }).then(() => true, () => p.evaluate(() => { DA_PC.tusVer('ileri', false); return false; })), 'polatcraft: basamaktan yürüyerek çıkılıyor');
  // kapatıp açınca duruyor
  await p.waitForTimeout(1700); await p.evaluate(() => DA_PC.cik()); await p.waitForTimeout(500); await gir0(p); await hazir(); olmali(await blok(48, Y, 45) === 109 && (await p.evaluate(Y => DA_PC.sandik('bak', [48, Y, 45], 0, 0, 0).then(r => r.ic.length), Y)) === 4, 'polatcraft: sandık ve içi çıkınca duruyor');
  return { Y, hazir, is, blok };
};
