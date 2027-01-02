// Derslerim'de haftanın konusu şubenin gerçek konusudur; takvimin dört düğmesi: önceki, bu, gelecek hafta ve bütün haftalar (MIMARI 6.11). Önce kur.sh: node tarayici.js ilerleyen-plan-ekran.js
// Takvimi bugüne göre yeniden kurar, geri almaz: aynı veritabanını kullanan öbür denemelerden sonra çalıştır.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 }, SUBE = K + 'a1';
module.exports = async ({ ac, git, m, tas, foto, sql }) => {
  const q = async s => { const [e, o] = await sql(s); if (e) throw new Error(e); return o; };
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  const o = n => `(select id from oturumlar where kod='robotik-${n}')`;
  const kur = (guncel, ...y) => q(`delete from yoklamalar where sube_id='${SUBE}'; update subeler set guncel_oturum_id=${o(guncel)} where id='${SUBE}'; ` +
    y.map(([gun, n, i]) => `insert into yoklamalar(sube_id,tarih,oturum_id,islendi) values('${SUBE}',current_date-${gun},${o(n)},${i !== false});`).join(' '));
  // Dört hafta önce başladı, takvim bu hafta 5 der
  await q(`set session_replication_role=replica; delete from takvim_olaylari where id is not null; update donemler set baslangic=current_date-90, bitis=current_date+180 where aktif; update subeler set donem_id=null, baslangic=current_date-28, ders_gunu=extract(isodow from current_date) where id='${SUBE}'`);
  const oku = async p => ({ once: await m(p, '[data-dph=once]'), bu: await m(p, '[data-dph=bu]'), gelecek: await m(p, '[data-dph=sonra]'), ayr: await m(p, '[data-dph].sec'), is: await m(p, '#konu-is .kni-konu'),
    durum: await m(p, '.dp-durum', 900), no: await p.$$eval('.dp-tab tbody tr:not(.dp-ay) td:nth-child(3)', l => l.slice(0, 7).map(x => x.innerText.trim()).join(' ')),
    sec: await p.$$eval('#konu-is [data-ki=konu] option', l => l.map(x => x.textContent)) });
  for (const [ad, boy] of [['masa', null], ['tel', TEL]]) {
    const p = await ac(0, K + '03', boy || undefined); p.on('pageerror', e => T(ad + ' sayfa hatası', false, e.message));
    const bak = async () => { await git(p, 'dersplan.html?sube=' + SUBE, 3000); return oku(p); };
    await kur(7, [14, 5], [7, 6]); let x = await bak();
    T(ad + ': bu hafta şubenin konusu', /Oturum 7/.test(x.bu) && /Bugün/i.test(x.bu), x.bu); T(ad + ': gelecek hafta sıradaki', /Oturum 8/.test(x.gelecek), x.gelecek);
    T(ad + ': tablo', x.no === '1 2 5 6 7 8 9', x.no); T(ad + ': takvimin beklediği ve önde olduğu yazar', /Oturum 5/.test(x.durum) && /2 oturum ilerdesin/.test(x.durum), x.durum);
    T(ad + ': alttaki işler bu konuyla açılır, arada kalan konular da seçilir', /Oturum 7/.test(x.is) && [3, 4, 7, 8].every(n => x.sec.filter(y => y.startsWith('Oturum ' + n + ' ·')).length === 1), [x.is, x.sec.slice(0, 9)]);
    T(ad + ': taşma yok', (await tas(p)) <= 0, await tas(p)); await foto(p, 'ilerleyen-plan-' + ad);
    // Dört düğme: üç hafta yan yana (telefonda alt alta), seçilen haftanın konusu alttaki işlere geçer, dördüncüsü listeyi açar
    const git2 = async k => { await p.click(`[data-dph=${k}] .dph-sec`); await p.waitForTimeout(900); return oku(p); }, basili = () => p.$$eval('[data-dph]', l => l.filter(b => b.classList.contains('sec') && b.querySelector('.dph-sec').getAttribute('aria-pressed') === 'true').map(b => b.dataset.dph).join());
    const yer = await p.$$eval('[data-dph],[data-dpl]', l => l.map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.height)]; }));
    T(ad + ': üç düğme ' + (boy ? 'alt alta' : 'yan yana') + ', liste düğmesi altta', yer.length === 4 && (boy ? yer[0][0] === yer[2][0] && yer[1][1] > yer[0][1] : yer[0][1] === yer[2][1] && yer[1][0] > yer[0][0] && yer[2][0] > yer[1][0]) && yer[3][1] > yer[2][1] && yer.every(r => r[2] >= 44), yer);
    T(ad + ': önceki haftanın konusu', /Oturum 6/.test(x.once) && /İşlendi/i.test(x.once), x.once); T(ad + ': açılışta bu hafta seçili', await basili() === 'bu' && /Oturum 7/.test(x.ayr), x.ayr);
    T(ad + ': konu adı oturum sayfasına bağlı, alttaki çerçeve yok', /^[a-z]+-7\.html/.test(await p.getAttribute('[data-dph=bu] .dph-konu a', 'href')) && !(await p.locator('#dp-hafta,.dph-ayr').count()), await p.innerHTML('[data-dph=bu]'));
    x = await git2('once'); T(ad + ': önceki hafta seçilince kart ve alttaki işler', await basili() === 'once' && /Oturum 6/.test(x.ayr) && /Oturum 6/.test(x.is), [x.ayr, x.is]); await foto(p, 'hafta-once-' + ad);
    x = await git2('sonra'); T(ad + ': gelecek hafta seçilince', /Oturum 8/.test(x.ayr) && /Oturum 8/.test(x.is) && !/Yoklamayı gir/.test(x.ayr), [x.ayr, x.is]);
    T(ad + ': liste kapalı gelir', !(await p.isVisible('#dp-liste'))); await p.click('[data-dpl]'); await p.waitForTimeout(300); T(ad + ': liste açılır, bu hafta görünür', await p.isVisible('#dp-liste .dp-tab tr.dp-bu') && (await tas(p)) <= 0, await tas(p)); await foto(p, 'hafta-liste-' + ad);
    await p.click('[data-dpl]'); T(ad + ': liste kapanır', !(await p.isVisible('#dp-liste')));
    await q(`set session_replication_role=replica; insert into takvim_olaylari(baslangic,bitis,tur,ad,ders_yok) values(current_date-7,current_date-7,'resmi_tatil','Deneme tatili',true),(current_date+7,current_date+7,'resmi_tatil','Öbür tatil',true)`);
    await kur(7, [14, 5]); x = await bak(); T(ad + ': tatil haftası nedenini yazar', /Ders yok/.test(x.once) && /Deneme tatili/.test(x.once) && /Ders yok/.test(x.gelecek) && /Öbür tatil/.test(x.gelecek) && /Oturum 7/.test(x.bu), x);
    x = await git2('once'); T(ad + ': tatil seçilince işler ondan önceki derse geçer', await basili() === 'once' && /Oturum 5/.test(x.is), [x.ayr, x.is]); await foto(p, 'hafta-tatil-' + ad);
    x = await git2('sonra'); T(ad + ': tatil seçilince işler sıradaki derse geçer', await basili() === 'sonra' && /Oturum 8/.test(x.is), [x.ayr, x.is]);
    await q(`set session_replication_role=replica; update subeler set baslangic=current_date+7 where id='${SUBE}'; delete from takvim_olaylari where id is not null`); await kur(1); x = await bak();
    T(ad + ': ders başlamadıysa', /Ders başlamadı/.test(x.bu) && /Oturum 1/.test(x.gelecek) && /Ders yok/.test(x.once), x);
    await q(`set session_replication_role=replica; update subeler set baslangic=current_date-28 where id='${SUBE}'`);
    await kur(8, [14, 5], [7, 6], [0, 7]); x = await bak();
    T(ad + ': ders işlenince bu hafta aynı konu', /Oturum 7/.test(x.bu) && /İşlendi/i.test(x.bu) && /Oturum 8/.test(x.gelecek) && x.no === '1 2 5 6 7 8 9', x);
    await kur(7, [7, 5], [7, 6]); x = await bak(); T(ad + ': bir derste iki konu', x.no === '1 2 3 5, 6 7 8 9', x.no);
    await kur(3, [7, 2]); x = await bak(); T(ad + ': geride kalan şube', /Oturum 3/.test(x.bu) && /2 oturum geridesin/.test(x.durum), x);
    await kur(3); x = await bak(); T(ad + ': hiç ders kaydı yoksa takvim', /Oturum 5/.test(x.bu) && x.no === '1 2 3 4 5 6 7', x);
    await p.context().close();
  }
  await q(`delete from yoklamalar where sube_id='${SUBE}'; update subeler set guncel_oturum_id=null where id='${SUBE}'`);
  if (kotu) throw new Error(kotu + ' denetim tutmadı');
  console.log('hepsi tamam');
};
