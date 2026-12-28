module.exports = async ({ ac, git }) => { const yeni = process.env.YENI === '1', R = +process.env.HIZ;
  await Promise.all([undefined, { width: 390, height: 844 }].map(async (vp, i) => { const p = await ac(0, null, vp); const D = () => p.evaluate(() => daOrmanDurum()), tamam = k => p.waitForFunction(k => daOrmanDurum().ok.includes(k), k, { timeout: 45000 }).then(() => true, () => false);
    await git(p, 'yagmur-ormani.html', 1500); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: R });
    await p.click('[data-ders="degisken"]', { timeout: 20000 }); await p.click('[data-ornek="degisken"]', { timeout: 20000 }); await p.click('[data-is="calistir"]', { timeout: 20000 }); await p.waitForFunction(() => /kapısı sana bakıyor/.test(document.getElementById('or-opnot').textContent), null, { timeout: 60000 });
    const tepe = () => p.evaluate(() => +(/tepede (\d+)/.exec(JSON.stringify(daOrmanDurum().puan)) || [0, 0])[1]); let n = 0;
    if (yeni) for (let i = 0; i < 8 && await tepe() < 3; i++) { n++; const t = (await D()).t; await p.click('[data-is="firlat"]', { timeout: 20000 }); await p.waitForFunction(t => daOrmanDurum().t > t + 1.5, t, { timeout: 15000 }).catch(() => {}); }
    else for (let i = 0; i < 4; i++) { n++; await p.click('[data-is="firlat"]', { timeout: 20000 }); await p.waitForTimeout(1600); }
    console.log('SONUC orman ' + (yeni ? 'yeni' : 'eski') + ' hız ' + R + ' ekran ' + i + ' ' + (await tamam('degisken') ? 'geçti' : 'OLMADI') + ' atış ' + n + ' tepe ' + await tepe()); })); };
