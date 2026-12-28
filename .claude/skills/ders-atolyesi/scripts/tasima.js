// Adres taşıma (6.76): iki gerçek adres yerel dosyalardan verilir, internete çıkılmaz. node tasima.js [tasi.html yolu]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '../../../..'), YENI = 'https://atolye.fettahpolat.dev', ESKI = 'https://fettahpolat.dev';
// Portfolyodaki tasi.html bu depoda yoktur; verilmezse aynı işi yapan, süzmeyen kopya kullanılır (süzgeç yeni adreste de denenir).
const TASI = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : `<script>var v={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);v[k]=localStorage.getItem(k)}parent.postMessage({da_tasi:v},'${YENI}')</script>`;
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
(async () => {
  let kotu = 0; const T = (a, k, e) => { console.log((k ? '  ✓ ' : '  ✗ ') + a + (k ? '' : ' → ' + JSON.stringify(e))); if (!k) kotu++; };
  const b = await chromium.launch();
  const ac = async (kayit, tasi = TASI) => {
    const c = await b.newContext();
    await c.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.origin === ESKI) return r.fulfill({ status: tasi || u.pathname === '/' ? 200 : 404, contentType: 'text/html', body: u.pathname === '/tasi.html' ? tasi : 'eski' });
      if (u.origin !== YENI) return r.abort();
      const f = path.join(KOK, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
      return fs.existsSync(f) ? r.fulfill({ contentType: TUR[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
    });
    const p = await c.newPage(); await p.goto(ESKI + '/'); await p.evaluate(k => Object.keys(k).forEach(x => localStorage.setItem(x, k[x])), kayit); return p;
  };
  const oku = (p, k) => p.evaluate(x => localStorage.getItem(x), k);
  const K = { da_orman: '{"deneme":1}', 'dl:x': '{"a":1}', da_ogr_token: 'gizli', 'sb-x-auth-token': 'gizli', da_rol: 'x', baska: 'y' };
  let p = await ac(K); await p.goto(YENI + '/'); await p.waitForFunction(() => localStorage.getItem('dl:x'), null, { timeout: 15000 }).catch(() => {});
  T('ilerleme yeni adreste', await oku(p, 'da_orman') === K.da_orman && await oku(p, 'dl:x') === K['dl:x'], await oku(p, 'da_orman'));
  T('giriş ve rol taşınmadı', !(await oku(p, 'da_ogr_token')) && !(await oku(p, 'sb-x-auth-token')) && !(await oku(p, 'baska')) && await oku(p, 'da_rol') !== 'x');
  await p.evaluate(() => localStorage.setItem('da_orman', '{"yeni":2}')); await p.reload(); await p.waitForTimeout(1200);
  T('ikinci açılışta üstüne yazmaz', await oku(p, 'da_orman') === '{"yeni":2}', await oku(p, 'da_orman'));
  T('çerçeve kalmadı', await p.locator('iframe[src*="tasi.html"]').count() === 0);
  p = await ac({}); let yuk = 0; p.on('load', () => yuk++); await p.goto(YENI + '/'); await p.waitForTimeout(2000); T('taşınacak şey yoksa sayfa yenilenmez', yuk === 1, yuk);
  p = await ac(K, ''); yuk = 0; p.on('load', () => yuk++); await p.goto(YENI + '/'); await p.waitForTimeout(2000); T('eski adres yanıt vermezse site açılır', yuk === 1 && !(await oku(p, 'da_tasindi')), yuk);
  // Oyun sayfası açıkken: kendi boş kaydı eskisinin üstüne yazmamalı
  p = await ac({ da_tuval: '{"isaret":"eski"}' }); await p.goto(YENI + '/'); await p.waitForFunction(() => localStorage.getItem('da_tuval'), null, { timeout: 15000 }).catch(() => {}); T('oyun kaydı geldi', /eski/.test(await oku(p, 'da_tuval')), await oku(p, 'da_tuval'));
  await b.close(); console.log(kotu ? kotu + ' hata' : 'HEPSİ TAMAM'); process.exit(kotu ? 1 : 0);
})();
