// Öğrencinin sohbet grubu (MIMARI 6.55): kurar, davet eder, arkadaşı katılır, yazışırlar; dışarıdaki öğrenci hiçbir iz görmez, öğretmen kapatır.
// duman.js (yerel veritabanı) ve gercek.js (gerçek giriş) kullanır. Kişiler girişli sayfalardır; disarida ve baskan verilmeyebilir.
// kuran, davetli, disarida, ogt, baskan · ad: davetlinin adı · git(p, adres) · olmali(kosul, ad) · foto(p, ad) · tas(p)
module.exports = async ({ kuran, davetli, disarida, ogt, baskan, ad, git, olmali, foto, tas }) => {
  const GRUP = 'Uzay Ekibi', YER = 'portfolyo.html?sekme=arkadas';
  const yazi = p => p.evaluate(() => document.querySelector('main').innerText);
  const gordu = async (p, re, n) => {
    let ok = false; for (const son = Date.now() + 15000; !ok && Date.now() < son; await p.waitForTimeout(150)) ok = re.test(await yazi(p).catch(() => ''));
    olmali(ok, 'sohbet grubu: ' + n);
    if (!ok) { console.log('  ekranda: ' + (await yazi(p)).replace(/\s+/g, ' ').slice(0, 400)); await foto(p, 'grup-kaldi'); throw new Error(n); }
  };
  const yaz = async (p, m) => { await p.fill('#grp-metin', m); await p.click('#grp-form [type=submit]'); };

  await git(kuran, YER); await gordu(kuran, /Gruplarım[^]*Henüz grubun yok/, 'öğrenci boş listeyi görüyor');
  await kuran.click('[data-a=grp-yeni]'); await kuran.fill('#grp-ad', GRUP);
  await kuran.click('#grp-yeni-form [type=submit]'); await gordu(kuran, /en az bir arkadaşını seç/, 'arkadaş seçmeden kurulmuyor');
  olmali(await kuran.inputValue('#grp-ad') === GRUP, 'sohbet grubu: hata olunca yazılan ad kaybolmuyor');
  await kuran.click(`.grp-sec label:has-text("${ad}")`); await foto(kuran, 'grup-kur');
  await kuran.click('#grp-yeni-form [type=submit]'); await gordu(kuran, /Üyeler \(1\)[^]*daveti bekliyor/, 'grup kuruldu, davet bekliyor');
  await yaz(kuran, 'Bunu yalnız ben gördüm'); await gordu(kuran, /Bunu yalnız ben gördüm/, 'kuran yazdı');

  await git(davetli, YER); await gordu(davetli, new RegExp(GRUP + '[^]*seni bu gruba çağırıyor'), 'arkadaşı daveti görüyor'); await foto(davetli, 'grup-davet');
  await davetli.click('[data-a=grp-cevap][data-k="1"]'); await gordu(davetli, /Üyeler \(2\)/, 'daveti kabul edip katıldı');
  olmali(await davetli.evaluate(() => [...document.querySelectorAll('.ark-rozet')].every(x => x.hidden)), 'sohbet grubu: daveti cevaplayınca rozet siliniyor');
  olmali(!/yalnız ben gördüm/.test(await yazi(davetli)), 'sohbet grubu: katılmadan önceki mesaj görünmüyor');
  await yaz(davetli, 'Merhaba ekip, roketi ben çizerim'); await gordu(davetli, /roketi ben çizerim/, 'yeni üye yazdı');
  await kuran.click('[data-a=ark-yenile]'); await gordu(kuran, /roketi ben çizerim/, 'mesaj kurana ulaştı');
  await kuran.click('[data-a=grp-bildir]'); await gordu(kuran, /öğretmenine bildirildi/, 'mesaj öğretmene bildirildi');
  // Grup kurulunca üyeler açık gelir
  await foto(kuran, 'grup-uyeler'); await kuran.click('[data-a=grp-uyeler]'); await foto(kuran, 'grup-yazisma'); await foto(davetli, 'grup-davetli-yazisma');
  for (const p of [kuran, davetli]) olmali(await tas(p) <= 1, 'sohbet grubu: yana taşma yok');

  if (disarida) {
    const gelen = []; disarida.on('response', async r => { if (/\/rpc\//.test(r.url())) gelen.push(await r.text().catch(() => '')); });
    await git(disarida, YER); await gordu(disarida, /Henüz grubun yok/, 'gruba çağrılmayan öğrenci grubu görmüyor'); await disarida.waitForTimeout(500);
    olmali(gelen.length > 0 && !gelen.join('').includes(GRUP) && !(await disarida.evaluate(() => document.documentElement.outerHTML)).includes(GRUP), 'sohbet grubu: grubun adı dışarıdaki öğrencinin tarayıcısına hiç gelmiyor');
    await foto(disarida, 'grup-disarida');
  }
  await git(ogt, 'mesajlar.html?yonet=1'); await gordu(ogt, new RegExp('kurduğu gruplar[^]*' + GRUP + '[^]*roketi ben çizerim'), 'öğretmen grubu ve bildirilen mesajı görüyor');
  olmali(!/yalnız ben gördüm/.test(await yazi(ogt)), 'sohbet grubu: öğretmen bildirilmeyen mesajı görmüyor'); await foto(ogt, 'grup-ogretmen');
  olmali(await tas(ogt) <= 1, 'sohbet grubu: öğretmen ekranında yana taşma yok');
  if (baskan) { await git(baskan, 'mesajlar.html?denetim=1'); await gordu(baskan, new RegExp('yalnız ben gördüm'), 'zümre başkanı bütün mesajları görüyor'); await foto(baskan, 'grup-baskan'); }
  await ogt.click('[data-yon-grup][data-k="1"]'); await gordu(ogt, /Grubu aç/, 'öğretmen grubu kapattı');
  await kuran.click('[data-a=ark-yenile]'); await gordu(kuran, /Öğretmenin bu grubu kapattı/, 'kapalı gruba yazılamıyor');
  await ogt.click('[data-yon-grup][data-k="0"]'); await gordu(ogt, /Grubu kapat/, 'öğretmen grubu yeniden açtı');
  await kuran.click('[data-a=ark-yenile]'); await kuran.waitForSelector('#grp-form');
  if (!await kuran.isVisible('[data-a=grp-ayril]')) await kuran.click('[data-a=grp-uyeler]');
  await kuran.click('[data-a=grp-ayril]'); await gordu(kuran, /Henüz grubun yok/, 'öğrenci gruptan çıktı');
};
