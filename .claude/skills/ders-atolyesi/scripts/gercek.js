// Gerçek girişli deneme: robot giriş ekranını kendi doldurur, her rolün sol menüsündeki bütün sayfaları açar.
// Önce gercek.sh. Yalnız bu makinedeki tek kullanımlık kopyada çalışır; şifre, PIN ve sınıf kodu çıktıya yazılmaz.
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), { execFileSync } = require('child_process');
const KOK = path.resolve(__dirname, '../../../..'), D = '/tmp/da-gercek', oku = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
const AYAR = oku('ayar.json'), HESAP = oku('hesap.json'), CIKTI = process.env.CIKTI || '/tmp/da-deneme/resim', PORT = +process.env.PORT || 8176, SITE = `http://localhost:${PORT}/`;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(AYAR.url)) { console.log('Bu deneme yalnız yerel kopyada çalışır.'); process.exit(1); }
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
http.createServer((q, r) => {
  const y = decodeURIComponent(q.url.split('?')[0]), f = path.join(KOK, y === '/' ? 'index.html' : y);
  fs.readFile(f, (e, d) => {
    if (!e && y === '/js/ayarlar.js') d = d.toString() + `\nwindow.DA_AYAR=${JSON.stringify({ url: AYAR.url, key: AYAR.key })};`;
    const ar = !e && /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''); // videoda ileri sarma parça ister
    if (ar) { const son = Math.min(ar[2] ? +ar[2] : d.length, d.length - 1); r.writeHead(206, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-range': `bytes ${ar[1]}-${son}/${d.length}` }); return r.end(d.subarray(+ar[1], son + 1)); }
    r.writeHead(e ? 404 : 200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream' }); r.end(d);
  });
}).listen(PORT);
const sql = q => execFileSync('psql', ['-X', '-At', AYAR.db, '-c', q], { encoding: 'utf8' }).trim();
const kusur = []; let sayfaSay = 0, denetim = 0;
const olmali = (kosul, ad) => { denetim++; if (!kosul) kusur.push(ad); console.log((kosul ? 'TAMAM ' : 'KALDI ') + ad); };

// Sol menüdeki Rolüm ile aynı: rolü yazar, paneli o rolle açar (menüde her rol görünmez, MIMARI 6.1)
async function rolGec(q, r) {
  await q.goto(SITE + 'panel.html'); await q.waitForFunction(() => localStorage.getItem('da_yan_roller'), null, { timeout: 12000 });
  await q.evaluate(k => { const y = JSON.parse(localStorage.getItem('da_yan_roller')), x = y.liste.find(z => z.id === k); if (x) localStorage.setItem('da_rol', JSON.stringify({ kisi: y.kisi, kod: k, ad: x.ad })); }, r);
  await q.goto(SITE + 'panel.html#' + r); await q.reload();
}
(async () => {
  setTimeout(() => { console.log('SÜRE DOLDU'); process.exit(1); }, 600000);
  fs.mkdirSync(CIKTI, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); // WebGL yazılımla çizilir
  async function ac(ad, oturumu, tarayici = b) {
    const c = await tarayici.newContext({ viewport: { width: 1280, height: 900 }, storageState: oturumu }), p = await c.newPage();
    p.setDefaultTimeout(12000); p.kim = ad; p.hata = []; p.bekle = false;
    p.on('dialog', d => d.accept());
    p.on('pageerror', e => p.hata.push('sayfa hatası: ' + e.message.split('\n')[0]));
    // Canlıya hiçbir istek gitmesin; gitmeye çalışan olursa kusur sayılır.
    await c.route(/supabase\.co/, r => { p.hata.push('canlı adrese istek'); return r.abort(); });
    p.on('response', async r => {
      if (r.status() < 400 || p.bekle || !r.url().startsWith(AYAR.url)) return;
      const y = new URL(r.url()).pathname; let m = ''; try { m = (await r.json()).message || ''; } catch (e) {}
      p.hata.push(`${y} ${r.status()} ${m}`.slice(0, 160));
    });
    return p;
  }
  const dosya = s => s.replace(/\W+/g, '-').slice(0, 80);
  // Aynı anda en çok 8 sayfa açılır; makine yorulup yanlış alarm vermesin.
  let bos = 8; const sira = [], al = () => bos > 0 ? (bos--, null) : new Promise(k => sira.push(k)), ver = () => sira.length ? sira.shift()() : bos++;
  async function bak(p, adres, ad) {
    await al(); p.hata = []; sayfaSay++;
    try {
      await p.goto(SITE + adres); await p.waitForTimeout(2200);
      const yazi = await p.evaluate(() => document.body.innerText), tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (tasma > 1) p.hata.push('yana taşma ' + tasma + ' piksel');
      const s = yazi.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object Object\]).{0,30}/); if (s) p.hata.push('ekranda ' + JSON.stringify(s[0]));
      if (/giris\.html/.test(p.url()) && !/giris\.html/.test(adres)) p.hata.push('girişe geri attı');
    } catch (e) { p.hata.push('açılmadı: ' + e.message.split('\n')[0]); }
    ver();
    if (p.hata.length) { const k = `${p.kim} · ${ad || adres} | ${[...new Set(p.hata)].join(' | ')}`; kusur.push(k); console.log('KALDI ' + k); }
  }
  // Menüdeki bağlantılar tam adresle gelir; aynı sitede kalanlar alınır.
  const menu = p => p.$$eval('#da-yan a[href]', l => [...new Set(l.filter(a => a.origin === location.origin).map(a => a.pathname.slice(1) + a.search + a.hash))]);
  // Sol menü kapalı başlayabilir; çıkış düğmesi için önce açılır.
  const cik = async p => { if (!(await p.isVisible('[data-yan-cikis]'))) await p.click('.yan-ac'); await p.click('[data-yan-cikis]'); };
  // Bilgisayarda logo en solda, menü düğmesi sol kenarda çıkıntı; menü açılınca logo yerinden oynamaz, çıkıntı menünün sağ kenarına geçer (6.10).
  const logoYeri = async p => {
    // Yorgun makinede yarım saniye yetmez (menü hiç kıpırdamamış görünür): öğe beklenen yere gelip durana kadar bekle; gelmezse ölçüm yine kusur verir.
    const dursun = async (s, enaz, encok) => { await p.waitForFunction(([s, a, b]) => { const e = document.querySelector(s), x = e ? e.getBoundingClientRect().left : -1e9, es = window.__yer; window.__yer = x; return x >= a && x < b && x === es; }, [s, enaz, encok], { timeout: 6000, polling: 150 }).catch(() => {}); await p.evaluate(() => { delete window.__yer; }); };
    const yer = s => p.evaluate(x => { const r = document.querySelector(x).getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round((r.top + r.bottom) / 2), g: Math.round(r.width), son: Math.round(r.right) }; }, s), ayni = (a, b) => ['x', 'y', 'g'].every(k => Math.abs(a[k] - b[k]) <= 1);
    const l = await yer('.top .brand img'), y = await yer('.top .bname'), d = await yer('.yan-ac');
    await p.focus('.yan-ac'); const sira = await p.evaluate(() => document.activeElement.className);
    await p.keyboard.press('Enter'); await dursun('.yan-marka img', 0, 60);
    const l2 = await yer('.yan-marka img'), y2 = await yer('.yan-marka b'), d2 = await yer('.yan-ac'), acik = await p.getAttribute('.yan-ac', 'aria-expanded');
    await p.screenshot({ path: path.join(CIKTI, dosya('menu-acik-' + p.kim) + '.png') });
    await p.click('.yan-ac'); await dursun('.yan-ac', d.x - 1, d.x + 2);
    const d3 = await yer('.yan-ac'), tamam = l.x < 30 && d.x === 0 && d.son <= 32 && /yan-ac/.test(sira) && acik === 'true' && ayni(l, l2) && ayni(y, y2) && d2.x >= 247 && d2.x < 252 && ayni(d, d3);
    olmali(tamam, `${p.kim}: logo solda, menü çıkıntısı sol kenarda, açılıp kapanınca logo yerinde` + (tamam ? '' : ' ' + JSON.stringify([l, l2, y, y2, d, d2, d3, sira, acik])));
  };
  const oturum = p => p.evaluate(() => daSupa().then(s => s.auth.getSession()).then(r => !!r.data.session));
  const gorur = p => p.evaluate(() => daSupa().then(s => s.from('ogrenciler').select('id')).then(r => r.error ? -1 : r.data.length));
  async function giris(p, eposta, sifre) {
    await p.goto(SITE + 'giris.html');
    await p.fill('#f-giris [name=eposta]', eposta); await p.fill('#f-giris [name=sifre]', sifre);
    await p.click('#f-giris [type=submit]');
  }

  const cikis2 = async p => { await p.goto(SITE + 'panel.html'); await p.waitForTimeout(1800); await cik(p); await p.waitForURL(/giris\.html/); await p.waitForTimeout(800); };
  // Ders sayfası girişsiz kapalıdır, giriş yapan aynı sayfaya döner (6.69)
  const kapi = p => p.evaluate(() => { const k = document.getElementById('ders-kilit'); return k ? k.innerText : ''; });
  async function personel(rol) {
    const p = await ac(rol), h = HESAP[rol];
    if (rol === 'ogretmen') {
      await p.goto(SITE + 'tahta-robotik-3.html#2'); olmali(/girişle açılır/.test(await kapi(p)), 'ders sayfası girişsiz açılmıyor');
      await p.click('#ders-kilit a[href*="giris.html"]'); await p.fill('#f-giris [name=eposta]', h.eposta); await p.fill('#f-giris [name=sifre]', h.sifre); await p.click('#f-giris [type=submit]');
      const dondu = await p.waitForURL(/tahta-robotik-3\.html#2$/, { timeout: 15000 }).then(() => true, () => false); await p.waitForTimeout(2500);
      olmali(dondu && !(await kapi(p)), 'öğretmen girişten sonra açtığı tahta sayfasına dönüyor'); await cikis2(p);
      await p.goto(SITE + 'tahta-robotik-3.html'); await p.waitForTimeout(1500); olmali(/girişle açılır/.test(await kapi(p)), 'öğretmen çıkınca ders sayfası yine kapanıyor');
    }
    if (rol === 'ogretmen') {
      p.bekle = true; await giris(p, h.eposta, 'yanlis-sifre-1'); await p.waitForTimeout(1500);
      olmali(/giris\.html/.test(p.url()) && !(await oturum(p)), 'yanlış şifreyle girilemiyor'); p.bekle = false;
    }
    await giris(p, h.eposta, h.sifre); await p.waitForURL(/panel\.html/); await p.waitForTimeout(2500);
    olmali(await oturum(p), rol + ': giriş ekranından girdi');
    const n = await gorur(p);
    if (rol === 'ogretmen') olmali(n === 2, 'öğretmen kendi sınıfının 2 öğrencisini görüyor');
    if (rol === 'ogretmen2') olmali(n === 0, 'öğretmen başka öğretmenin öğrencisini görmüyor');
    await p.waitForSelector('.pkarsi', { timeout: 12000 }).catch(() => {}); // roller karşılamadan önce yazılır; erken okunursa atlanır
    olmali(!/Hangi rolle/.test(await p.evaluate(() => document.body.innerText)), rol + ': girişte rol sorulmuyor');
    let roller = await p.evaluate(() => (JSON.parse(localStorage.getItem('da_yan_roller') || '{}').liste || []).map(x => x.id)); if (roller.length < 2) roller = [];
    if (roller.includes('ogretmen')) olmali(await p.evaluate(() => JSON.parse(localStorage.getItem('da_rol')).kod) === 'ogretmen', rol + ': öğretmen rolüyle başlıyor');
    // Birden çok rolü olanın her rolü, aynı oturumla ayrı pencerede ve aynı anda gezilir.
    const durum = await p.context().storageState();
    await Promise.all((roller.length ? roller : ['']).map(async r => {
      const q = r ? await ac(rol, durum) : p;
      if (r) { await rolGec(q, r); await q.waitForTimeout(2500); }
      await q.screenshot({ path: path.join(CIKTI, dosya(`giris-${rol}-${r || 'tek'}`) + '.png'), timeout: 30000 });
      await q.waitForSelector('.pkarsi', { timeout: 12000 }).catch(() => {});
      const pn = (await q.evaluate(() => (document.querySelector('main') || document.body).innerText)).replace(/\s+/g, ' '); // 6.67: yıl içinde hafta, yazın yılın başı ya da sonu
      olmali(/Akademik takvime göre \d+\. hafta|eğitim yılı/.test(pn), `${rol} ${r}: panelde kaçıncı hafta yazıyor`);
      if (/^ogretmen/.test(r || rol)) olmali(/Yaklaşan tatiller/i.test(pn), `${rol} ${r}: panelde yaklaşan tatiller var`);
      await logoYeri(q);
      const l = await menu(q); if (!l.length) olmali(false, `${rol} ${r}: sol menü boş`);
      if (rol === 'kurum_yoneticisi') olmali(!l.includes('sinif.html') && l.includes('rapor.html'), 'tek rolü yönetim olan kişi yönetim menüsünü görüyor');
      for (const a of l) await bak(q, a, (r ? r + ' rolü · ' : '') + a);
      if (q !== p) await q.context().close();
    }));
    return p;
  }
  async function cikis(p) {
    await p.goto(SITE + 'panel.html'); await p.waitForTimeout(1800); await cik(p); await p.waitForURL(/giris\.html/);
    olmali(!(await oturum(p)), p.kim + ': çıkış yaptı'); await p.context().close();
  }

  const [kurum, kod, pin] = sql("select k.id||' '||s.sinif_kodu||' '||o.pin from ogrenciler o join subeler s on s.id=o.sube_id join kurumlar k on k.id=s.kurum_id where o.etiket='Ö01'").split(' ');
  async function ogrenci() {
    const p = await ac('öğrenci');
    const gir = async w => { await p.fill('#og-pin', w); await p.click('#og-pin-form [type=submit]'); await p.waitForTimeout(2500); };
    await p.goto(SITE + 'ogrenci-robotik-3.html'); await p.click('#ders-kilit a[href*="portfolyo.html"]');
    await p.selectOption('#og-kurum', kurum); await p.fill('#og-kod', kod); await p.click('#og-kod-form [type=submit]');
    await p.click('.og-pick >> nth=0');
    p.bekle = true; await gir(pin === '1000' ? '1001' : '1000');
    const jeton = () => p.evaluate(() => localStorage.getItem('da_ogr_token'));
    olmali(!(await jeton()), 'öğrenci yanlış PIN ile giremiyor'); p.bekle = false;
    await gir(pin); olmali(!!(await jeton()), 'öğrenci sınıf kodu ve PIN ile girdi');
    olmali(/ogrenci-robotik-3\.html(#\d+)?$/.test(p.url()) && !(await kapi(p)), 'öğrenci girişten sonra açtığı ders sayfasına dönüyor (' + p.url().split('/').pop() + ')');
    await p.goto(SITE + 'portfolyo.html'); await p.waitForTimeout(2000);
    olmali((await gorur(p)) <= 0, 'öğrenci sınıf listesini doğrudan okuyamıyor');
    await logoYeri(p);
    for (const a of await menu(p)) await bak(p, a);
    await bak(p, 'portfolyo.html?sekme=mesaj'); await p.fill('#msj-metin', 'Robot deneme mesajı'); await p.click('#msj-form [type=submit]'); await p.waitForTimeout(1500);
    olmali(sql("select count(*) from mesajlar where metin='Robot deneme mesajı'") === '1', 'öğrencinin mesajı kaydedildi');
    p.hata = []; await cik(p); await p.waitForTimeout(2000);
    olmali(!(await jeton()), 'öğrenci çıkış yaptı'); await p.context().close();
  }
  async function yeniHesap() {
    const p = await ac('yeni hesap');
    await p.goto(SITE + 'giris.html'); await p.click('.hsekme [data-s=kayit]');
    await p.fill('#f-kayit [name=ad]', 'Deneme Yeni'); await p.fill('#f-kayit [name=eposta]', 'yeni@deneme.example'); await p.fill('#f-kayit [name=sifre]', require('crypto').randomBytes(16).toString('hex'));
    await p.click('#f-kayit [type=submit]'); await p.waitForTimeout(3500);
    olmali(sql("select durum from profiller where eposta='yeni@deneme.example'") === 'beklemede', 'yeni açılan hesap onay bekliyor');
    olmali((await gorur(p)) <= 0, 'onaysız hesap öğrenci göremiyor');
    await p.goto(SITE + 'robotik-1.html'); await p.waitForTimeout(2500); olmali(/onaylanmadı/.test(await kapi(p)), 'onaysız hesaba ders sayfası kapalı');
    await p.context().close();
  }

  const isler = await Promise.allSettled([ogrenci(), yeniHesap(), ...Object.keys(HESAP).map(personel)]);
  isler.forEach(x => { if (x.status === 'rejected') { kusur.push('yarım kaldı'); console.log('KALDI yarım kaldı: ' + x.reason.message.split('\n').slice(0, 4).join(' ')); } });
  const sayfalar = isler.slice(2).filter(x => x.value).map(x => x.value), ogt = sayfalar.find(p => p.kim === 'ogretmen');
  if (ogt) {
    const id = sql("select id from ogrenciler where etiket='Ö01'");
    await ogt.goto(SITE + 'panel.html'); await ogt.waitForTimeout(1500);
    await ogt.goto(SITE + 'mesajlar.html?ogr=' + id); await ogt.waitForTimeout(3000);
    olmali((await ogt.evaluate(() => document.body.innerText)).includes('Robot deneme mesajı'), 'öğretmen öğrencinin mesajını okuyor');
    // Öğrenci talepleri (6.54): istek kendi sayfasında görünür, menüde sayısı durur, izin verilince ikisi de değişir.
    const izin = sql(`insert into ornek_izinleri(ogrenci_id, oturum_id) select '${id}', id from oturumlar where kod='robotik-6' returning id`).split('\n')[0];
    const say = () => ogt.evaluate(() => { const e = document.querySelector('#yan-talep .yan-say'); return e ? (e.hidden ? '' : e.textContent) : 'yok'; });
    ogt.hata = []; await ogt.goto(SITE + 'talepler.html'); await ogt.waitForTimeout(3000);
    olmali((await say()) === '1' && (await ogt.evaluate(() => document.querySelector('main').innerText)).includes('Çınar Deneme'), 'öğretmen talebi kendi sayfasında, sayısını menüde görüyor');
    await ogt.click('#ornek-istek [data-izin="1"]'); await ogt.waitForTimeout(2000);
    olmali((await say()) === '' && sql(`select durum from ornek_izinleri where id='${izin}'`) === 'izinli' && !ogt.hata.length, 'öğretmen izin verince talep kapanıyor ' + ogt.hata.join(' '));
  }
  // Öğretmen ve öğrenci iki ayrı girişle karşılıklı satranç oynar (6.44); öğrenci bir kez kopar, bir kez oturumu bitip yeniden girer.
  if (ogt) try {
    const c = await ac('öğrenci');
    const gir = async () => {
      await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
      await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500);
    };
    await gir(); ogt.hata = []; c.hata = [];
    await require('./satranc.js')({ ogt, ogr: c, ad: 'Çınar Deneme', olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(1500); },
      foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, ad + '.png'), fullPage: true }),
      girisYenile: async () => {
        c.bekle = true; sql("update ogrenci_oturumlari set bitis = now() - interval '1 minute' where ogrenci_id = (select id from ogrenciler where etiket='Ö01')");
        await c.waitForTimeout(9000); olmali(/Oturumun bitmiş/.test(await c.evaluate(() => document.body.innerText)), 'satranç: süresi biten öğrenci uyarılıyor');
        await c.evaluate(() => localStorage.removeItem('da_ogr_token')); await gir(); c.bekle = false;
      } });
    olmali(!ogt.hata.length && !c.hata.length, 'satranç: iki ekranda da hata yok ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    // Bulmaca (6.44.1): öğrenci çözer, kayıt sunucuya yazılır, öğretmen listesinde görür
    ogt.hata = []; c.hata = []; await c.goto(SITE + 'satranc.html#bulmaca=al-1'); await c.reload(); await c.waitForSelector('.st-tahta.acik');
    const u = await c.evaluate(() => { const m = DA_BULMACA.al[0].split('|')[1]; return [daSatranc.kare(m), daSatranc.kare(m.slice(2))]; });
    for (const i of u) await c.click(`[data-k="${i}"]`); await c.waitForSelector('.sbm-durum.bitti'); await c.waitForTimeout(1500);
    olmali(sql('select kod || yardimsiz from satranc_bulmacalari') === 'al-1true', 'bulmaca: çözülen sunucuya yazıldı');
    await ogt.goto(SITE + 'satranc.html'); await ogt.click('[data-sb="sinif"]'); await ogt.waitForTimeout(1500);
    olmali(/Çınar Deneme\s+1 \/ \d+\s+1/.test(await ogt.evaluate(() => document.querySelector('#st').innerText)) && !ogt.hata.length && !c.hata.length, 'bulmaca: öğretmen öğrencisinin çözdüğünü görüyor ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    await c.context().close();
  } catch (e) { olmali(false, 'satranç yarım kaldı: ' + e.message.split('\n')[0]); }
  // İki öğrenci gerçek girişle grup kurar, yazışır; öğretmen kapatır (6.55)
  if (ogt) try {
    const gir = async i => {
      const c = await ac('öğrenci ' + i);
      await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
      await c.click(`.og-pick >> nth=${i - 1}`); await c.fill('#og-pin', sql(`select pin from ogrenciler where etiket='Ö0${i}'`)); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500);
      return c;
    };
    const [ku, da] = [await gir(1), await gir(2)]; ogt.hata = []; ku.hata = []; da.hata = [];
    await require('./sohbet-grup.js')({ kuran: ku, davetli: da, ogt, ad: 'İpek Örnek', olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(1500); },
      foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, 'giris-' + ad + '.png'), fullPage: true }), tas: p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth) });
    olmali(![...ogt.hata, ...ku.hata, ...da.hata].length, 'sohbet grubu: ekranlarda hata yok ' + [...ogt.hata, ...ku.hata, ...da.hata].slice(0, 3).join(' | '));
    await ku.context().close(); await da.context().close();
  } catch (e) { olmali(false, 'sohbet grubu yarım kaldı: ' + e.message.split('\n')[0]); }
  // Canlı ders ve video (6.47): şube bir süreliğine videolu derse alınır. Site videoları H.264 olduğu için Google Chrome ile açılır.
  if (ogt) try {
    const ders = d => sql(`update subeler set ders_id = (select id from dersler where kod = '${d}') where id = '00000000-0000-4000-8000-0000000000a1'`), kr = await chromium.launch({ channel: 'chrome' }); ders('dijital');
    const o = await ac('ogretmen', await ogt.context().storageState(), kr), c = await ac('öğrenci', undefined, kr);
    await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
    await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500); o.hata = []; c.hata = [];
    const cd = { ogt: o, ogrler: [{ p: c, ad: 'giriş' }], olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(1500); }, foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, dosya('giris-' + ad) + '.png') }) };
    await require('./canli-ders.js')(cd);
    /* Kurada yalnız derste olanlar çıkar (98): giriş yapan derse katıldı, ikincisi yoklamada "var" işaretlenir */
    sql(`with y as (insert into yoklamalar(sube_id, tarih, oturum_id) select '00000000-0000-4000-8000-0000000000a1', (now() at time zone 'Europe/Istanbul')::date, id from oturumlar where kod = 'dijital-1' returning id)
      insert into yoklama_kayit(yoklama_id, ogrenci_id, durum) select y.id, g.id, 'var' from y, ogrenciler g where g.etiket = 'Ö02' and g.sube_id = '00000000-0000-4000-8000-0000000000a1'`);
    await require('./canli-tahta.js')({ ...cd, isimli: true });
    sql(`delete from yoklamalar where sube_id = '00000000-0000-4000-8000-0000000000a1' and oturum_id = (select id from oturumlar where kod = 'dijital-1')`);
    olmali(!o.hata.length && !c.hata.length, 'canlı ders: iki ekranda da hata yok ' + [...o.hata, ...c.hata].slice(0, 3).join(' | '));
    ders('robotik'); await kr.close();
  } catch (e) { olmali(false, 'canlı ders yarım kaldı: ' + e.message.split('\n')[0]); }
  // Takvimden takım kurma, dışarıdan öğrenci, davet ve öğrencinin yanıtı (6.66)
  if (ogt) try {
    const c = await ac('öğrenci');
    await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
    await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500);
    ogt.hata = []; c.hata = [];
    await require('./yarisma-davet.js')({ ogt, ogr: c, ad: 'Çınar Deneme', olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(2000); },
      foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, 'giris-' + ad + '.png'), fullPage: true }), tas: p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth) });
    olmali(![...ogt.hata, ...c.hata].length, 'yarışma daveti: iki ekranda da hata yok ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    await c.context().close();
  } catch (e) { olmali(false, 'yarışma daveti yarım kaldı: ' + e.message.split('\n')[0]); }
  // PolatCraft: aynı sınıf dünyasında iki ayrı giriş (6.58); öğrenci bir kez kopar, koparken yaptığı bağlantı gelince gider.
  if (ogt) try {
    const c = await ac('öğrenci');
    await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
    await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500);
    await c.setViewportSize({ width: 700, height: 500 }); ogt.hata = []; c.hata = [];
    await require('./polatcraft.js')({ ogt, ogr: c, ad: 'Çınar Deneme', olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(1500); }, foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, ad + '.png') }), kop: a => c.context().setOffline(a) });
    olmali(!ogt.hata.length && !c.hata.length, 'polatcraft: iki ekranda da hata yok ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    await c.context().close();
  } catch (e) { olmali(false, 'polatcraft yarım kaldı: ' + e.message.split('\n')[0]); }
  // Ders zili (6.65): öğretmen programını yazıp zili açar, gerçek girişli öğrenci kendi dersinin zilini alır
  if (ogt) try {
    ogt.hata = []; await ogt.goto(SITE + 'index.html'); await ogt.waitForTimeout(1500);
    const kur = await ogt.evaluate(async () => { const s = await daSupa(), x = (await s.from('subeler').select('id, kurum_id')).data[0], g = new Date(Date.now() + 10800000).getUTCDay() || 7;
      const a = await s.rpc('program_gun_kaydet', { p_kurum: x.kurum_id, p_gun: g }); if (a.error) return a.error.message;
      const b = await s.rpc('program_ders_kaydet', { p_id: null, p_gun_id: a.data.gunler.find(y => y.gun === g).id, p_bas: '00:01', p_bit: '23:58', p_ad: '', p_sube: x.id, p_gun_degis: true }); return b.error ? b.error.message : ''; });
    olmali(!kur, 'ders zili: program yazıldı ' + kur);
    sql('delete from takvim_olaylari where current_date between baslangic - 1 and bitis + 1');
    await ogt.goto(SITE + 'program.html#zil'); await ogt.waitForSelector('#zil [data-z=acik]'); await ogt.check('#zil [data-z=acik]'); await ogt.waitForSelector('#zil select');
    olmali(/00\.01 ders başlıyor, 23\.58 ders bitiyor/.test(await ogt.innerText('#zil')), 'ders zili: öğretmen açtı, bugünün zilleri yazıyor');
    const c = await ac('öğrenci'); await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
    await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500); await c.goto(SITE + 'index.html');
    olmali(await c.waitForFunction(() => window.daDersZili && daDersZili.durum().kim === 'ogrenci' && daDersZili.durum().olay.length === 2, null, { timeout: 8000 }).then(() => true, () => false), 'ders zili: öğrenci kendi dersinin iki zilini aldı');
    olmali(!ogt.hata.length && !c.hata.length, 'ders zili: iki ekranda da hata yok ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    await c.context().close(); await ogt.uncheck('#zil [data-z=acik]'); await ogt.waitForTimeout(800); sql('delete from program_gunleri');
  } catch (e) { olmali(false, 'ders zili yarım kaldı: ' + e.message.split('\n')[0]); }
  // Canlı ders (6.47) ve ders kapısı (6.69): girişli öğrencinin ders katmanında giriş kutusu değil tahta görünür, öğretmenle birlikte ilerler
  if (ogt) try {
    const c = await ac('öğrenci');
    await c.goto(SITE + 'portfolyo.html'); await c.selectOption('#og-kurum', kurum); await c.fill('#og-kod', kod); await c.click('#og-kod-form [type=submit]');
    await c.click('.og-pick >> nth=0'); await c.fill('#og-pin', pin); await c.click('#og-pin-form [type=submit]'); await c.waitForTimeout(2500); await c.goto(SITE + 'oyunlar.html');
    ogt.hata = []; c.hata = [];
    await ogt.goto(SITE + 'tahta-robotik-3.html'); await ogt.click('#cnl-dug'); await ogt.locator('#cnl-pan input[name="cnl-s"]').first().check(); await ogt.click('#cnl-pan [data-cn="baslat"]');
    await c.click('#da-canli [data-katil]', { timeout: 40000 }); await c.waitForTimeout(1500);
    const cerceve = () => c.evaluate(() => { const d = document.querySelector('#da-canli iframe').contentDocument, b = d.querySelector('.slide.on');
      return { kilit: !!d.getElementById('ders-kilit'), gizli: !b || d.defaultView.getComputedStyle(b).visibility !== 'visible', yazi: b ? b.innerText.trim().length : 0, sira: d.defaultView.location.hash }; });
    const h = await cerceve(); olmali(!h.kilit && !h.gizli && h.yazi > 10, 'canlı ders: öğrenci tahtayı görüyor, giriş kutusu yok ' + JSON.stringify(h));
    await c.screenshot({ path: path.join(CIKTI, 'giris-canli-ders-ogrenci.png') });
    await ogt.click('#enext'); await c.waitForTimeout(1000);
    olmali(await c.waitForFunction(() => document.querySelector('#da-canli iframe').contentWindow.location.hash === '#2', null, { timeout: 30000 }).then(() => true, () => false) && !(await cerceve()).kilit, 'canlı ders: öğretmen ilerleyince öğrencinin tahtası da ilerliyor');
    if (!(await ogt.locator('#cnl-pan [data-cn="bitir"]').count())) await ogt.click('#cnl-dug'); await ogt.click('#cnl-pan [data-cn="bitir"]');
    olmali(await c.waitForSelector('#da-canli', { state: 'detached', timeout: 30000 }).then(() => true, () => false), 'canlı ders: ders bitince öğrencinin ekranı açılıyor');
    olmali(!ogt.hata.length && !c.hata.length, 'canlı ders: iki ekranda da hata yok ' + [...ogt.hata, ...c.hata].slice(0, 3).join(' | '));
    await c.context().close();
  } catch (e) { olmali(false, 'canlı ders yarım kaldı: ' + e.message.split('\n')[0]); }
  // Şube isteği (6.63): öğretmen ve zümre başkanı iki ayrı girişle; onaysız yol sunucuda da kapalı
  const zb = sayfalar.find(p => p.kim === 'zumre_baskani');
  if (ogt && zb) try {
    ogt.bekle = true;
    const kacak = await ogt.evaluate(() => daSupa().then(async s => { const x = (await s.from('subeler').select('id, ders_id, kurum_id')).data[0]; return [(await s.from('subeler').delete().eq('id', x.id)).error, (await s.from('subeler').insert({ ders_id: x.ders_id, kurum_id: x.kurum_id, ad: 'Kaçak' })).error].map(e => e ? e.code : 'geçti').join(); }));
    olmali(kacak === '42501,42501', 'öğretmen onaysız şube silemiyor ve açamıyor (' + kacak + ')'); ogt.bekle = false;
    await zb.goto(SITE + 'panel.html'); await zb.waitForTimeout(2000); await rolGec(zb, 'zumre'); await zb.waitForTimeout(2000);
    ogt.hata = []; zb.hata = [];
    await require('./sube-istek.js')({ ogt, baskan: zb, baskanAd: 'Deneme zumre', olmali, git: async (p, y) => { await p.goto(SITE + y); await p.waitForTimeout(2500); },
      foto: (p, ad) => p.screenshot({ path: path.join(CIKTI, 'giris-' + ad + '.png'), fullPage: true }), tas: p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth) });
    olmali(sql("select count(*) from ogrenciler o join subeler s on s.id=o.sube_id where s.ad='Deneme 1' and s.ogretmen_id is not null") === '2', 'şube isteği: öğrenciler kaybolmadı');
    olmali(![...ogt.hata, ...zb.hata].length, 'şube isteği: ekranlarda hata yok ' + [...ogt.hata, ...zb.hata].slice(0, 3).join(' | '));
  } catch (e) { olmali(false, 'şube isteği yarım kaldı: ' + e.message.split('\n')[0]); }
  // Bu konunun işleri (6.83): başkan bağlantıyı girer; öğretmen konunun altındaki pencereden yoklamayı gerçekten kaydeder, değerlendirir, işlendi yapar
  if (ogt && zb) try {
    ogt.hata = []; zb.hata = [];
    await zb.goto(SITE + 'profil.html'); await zb.locator('#pf-excel label', { hasText: 'Deneme Bilgi Evi' }).locator('input').fill('https://docs.google.com/spreadsheets/d/deneme/edit');
    await zb.click('[data-p=excel]'); await zb.waitForFunction(() => /kaydedildi/.test((document.querySelector('#pf-msg-excel') || {}).textContent));
    const sb = sql("select id from subeler where ad='Deneme 1' and ogretmen_id is not null");
    await ogt.goto(SITE + 'robotik-7.html?sube=' + sb); await ogt.waitForSelector('#konu-is [data-ki=excel]');
    const f = ogt.frameLocator('.kni-pen iframe');
    await ogt.click('[data-ki=yok]'); await f.locator('[data-a=yok-kaydet]').click(); await f.locator('#sn-msg').waitFor({ state: 'visible' });
    await ogt.screenshot({ path: path.join(CIKTI, 'giris-konu-is-yoklama.png') }); await ogt.click('[data-kapat]');
    await ogt.waitForFunction(() => /tarihinde alındı/.test(document.querySelector('#konu-is').innerText));
    await ogt.click('[data-ki=kaz]'); await f.locator('input[type=radio][value="3"]').first().check(); await f.locator('[data-a=kaz-kaydet]').click(); await f.locator('#sn-msg').waitFor({ state: 'visible' }); await ogt.click('[data-kapat]');
    await ogt.waitForSelector('.kni-ort', { state: 'detached' }); await ogt.waitForTimeout(1500);
    await ogt.click('[data-ki=islendi]'); await ogt.waitForSelector('#konu-is .kni-ok');
    const s = sql(`select y.islendi, (select count(*) from yoklama_kayit where yoklama_id=y.id), (select count(*) from kazanimlar k where k.oturum_id=o.id and seviye=3), (select g.no from subeler x join oturumlar g on g.id=x.guncel_oturum_id where x.id=y.sube_id) >= 8 from yoklamalar y join oturumlar o on o.id=y.oturum_id where o.kod='robotik-7' and y.sube_id='${sb}'`);
    olmali(s === 't|2|1|t', 'konunun altından yoklama, değerlendirme ve işlendi kaydedildi (' + s + ')');
    olmali(!ogt.hata.length && !zb.hata.length, 'konunun işleri: ekranlarda hata yok ' + [...ogt.hata, ...zb.hata].slice(0, 3).join(' | '));
  } catch (e) { olmali(false, 'konunun işleri yarım kaldı: ' + e.message.split('\n').slice(0, 3).join(' ')); }
  await Promise.all(sayfalar.map(p => cikis(p).catch(e => olmali(false, p.kim + ': çıkış, ' + e.message.split('\n')[0]))));
  console.log(`\n${sayfaSay} sayfa girişli açıldı, ${denetim} denetim yapıldı, ${kusur.length} kusur var.`);
  process.exit(kusur.length ? 1 : 0);
})().catch(e => { console.log('KOPTU', e.message.split('\n')[0]); process.exit(1); });
