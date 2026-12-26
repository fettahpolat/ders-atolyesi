/* Derslerin blok programlarını gerçek mBlock 5'in (ide.mblock.cc) içinde kurar; her program için .mblock dosyasını ve blokların
   görüntüsünü (SVG) alır. Yalnız blok yazısı değişince çalıştırılır (docs/MIMARI.md 6.52), internet ister:
     bash kaynak/robot/mblock/uret.sh
   Çıktı: mblock/proje/<robot>-<no>.mblock ve ham görüntüler (mblock_gorsel.py bunları mblock/blok/*.svg yapar) */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const KOK = path.join(__dirname, '..', '..', '..');
const EKLENTI = { mbot: ['mcore'], mbot2: ['mbot2', 'cyberpi_mbuild_ultrasonic2', 'mbuild_quad_color_sensor'] };
const AYGIT = { mbot: 'mcore', mbot2: 'cyberpi' };

async function ac(vekil) {
  const b = await chromium.launch(vekil ? { proxy: { server: vekil } } : {});
  const c = await b.newContext({ locale: 'tr-TR', viewport: { width: 1500, height: 900 } });
  const p = await c.newPage();
  await p.goto('https://ide.mblock.cc/', { waitUntil: 'domcontentloaded' });
  await p.getByText('CyberPi', { exact: true }).first().waitFor({ timeout: 40000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    /* Derlenmiş modüller numarayla değil, içindeki adla bulunur: mBlock güncellenince numara değişir */
    let r; window.webpackChunk_mblock_mblock_web.push([['da' + Math.random()], {}, x => { r = x; }]);
    const ara = (metin, ol) => { for (const id in r.m) if (r.m[id].toString().includes(metin)) { try { const m = r(id); if (ol(m)) return m; } catch (e) {} } throw new Error('mBlock değişmiş, bulunamadı: ' + metin); };
    window.DA = {
      B: ara('domToWorkspace', m => m.Blockly && m.Blockly.getMainWorkspace).Blockly,
      S: ara('getService', m => m.A && m.A.getService).A,
      T: ara('WrappedMblockContext', m => m.p && m.p.MblockContext && m.p.ProjectService).p,
      bek: n => new Promise(s => setTimeout(s, n))
    };
  });
  return { b, p };
}

async function hazirla(p, robot) {
  await p.getByText('Kabul', { exact: true }).click().catch(() => {});
  const r = await p.evaluate(async ({ ext, aygit }) => {
    const { S, T, bek } = DA, mc = S.getService(T.MblockContext), vm = mc.vmCtx.vm;
    await mc.loadExtsByIds(ext); await bek(1500);
    const t = mc.vmCtx.targets.find(x => x.deviceId === aygit);
    mc.vmCtx.setEditingTarget(t.id); await bek(500);
    for (const x of mc.vmCtx.targets.filter(y => y.deviceId && y.deviceId !== aygit)) vm.deleteSprite(x.id);
    await bek(800);
    DA.mc = mc; DA.vm = vm; DA.id = t.id;
    const kalip = {}, ns = new DOMParser().parseFromString(new XMLSerializer().serializeToString(DA.B.getMainWorkspace().options.languageTree), 'text/xml');
    for (const k of ns.getElementsByTagName('block')) {
      const v = {};
      for (const c of k.children) if (c.tagName === 'value') for (const g of c.children) if (g.tagName === 'shadow') v[c.getAttribute('name')] = { tip: g.getAttribute('type'), alan: g.children[0] && g.children[0].getAttribute('name'), ilk: g.textContent.trim() };
      kalip[k.getAttribute('type')] = v;
    }
    DA.kalip = kalip; DA.hepsi = new Set(Object.keys(kalip));
    return { cevrim: vm.editingTarget.online, hedef: mc.vmCtx.targets.map(x => x.deviceId || x.sprite.name) };
  }, { ext: EKLENTI[robot], aygit: AYGIT[robot] });
  /* Yükleme kipi: dersteki programlar robota yüklenir. Kip gerçek düğmeyle değişir, yoksa bazı bloklar gri kalır */
  await p.getByText('Yükle', { exact: true }).click(); await p.waitForTimeout(1200);
  return { ...r, cevrim: await p.evaluate(() => DA.vm.editingTarget.online) };
}

const kur = async (pr) => {
  const { B, mc, vm, kalip, bek } = DA, w = B.getMainWorkspace();
  const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const golge = (op, g, d) => {
    const k = (kalip[op] || {})[g];
    if (!k) { if (d !== null) throw new Error(op + ' girdisi yok: ' + g); return ''; }
    const alan = k.tip.endsWith('_menu') ? k.tip + '_option' : k.alan;
    return `<shadow type="${x(k.tip)}">${d === null && !k.alan ? '' : `<field name="${x(alan)}">${x(d === null ? k.ilk : d)}</field>`}</shadow>`;
  };
  const cagri = ad => `<mutation proccode="${x(ad)}" argumentids="[]" argumentnames="[]" argumentdefaults="[]" warp="false"></mutation>`;
  const blok = (d, sonra) => {
    const son = sonra ? `<next>${sonra}</next>` : '';
    if (d.op === 'procedures_definition') return `<block type="procedures_definition"><statement name="custom_block"><shadow type="procedures_prototype">${cagri(d.ad)}</shadow></statement>${son}</block>`;
    if (d.op === 'procedures_call') return `<block type="procedures_call">${cagri(d.ad)}${son}</block>`;
    if (!DA.hepsi.has(d.op)) throw new Error('blok kutuda yok: ' + d.op);
    let i = '';
    for (const [k, v] of Object.entries(d.f || {})) i += k === 'VARIABLE' || k === 'LIST' ? `<field name="${k}" id="da_${x(v)}" variabletype="${k === 'LIST' ? 'list' : ''}">${x(v)}</field>` : `<field name="${x(k)}">${x(v)}</field>`;
    const v = d.v || {};
    for (const k of new Set([...Object.keys(kalip[d.op]), ...Object.keys(v)])) {
      const deg = v[k], b = deg && typeof deg === 'object';
      i += `<value name="${x(k)}">${golge(d.op, k, b || deg === undefined ? null : deg)}${b ? blok(deg) : ''}</value>`;
    }
    for (const [k, l] of Object.entries(d.s || {})) if (l.length) i += `<statement name="${k}">${zincir(l)}</statement>`;
    return `<block type="${x(d.op)}">${i}${son}</block>`;
  };
  const zincir = l => l.reduceRight((s, d) => blok(d, s), '');
  /* temizle: önceki programdan blok, değişken kalmasın */
  w.clear(); await bek(60);
  for (const t of vm.runtime.targets) { t.variables = {}; t.blocks.deleteAllBlocks(); }
  vm.emitWorkspaceUpdate(); await bek(80);
  const v = pr.degisken.map(a => `<variable type="" id="da_${a}" islocal="false" iscloud="false">${a}</variable>`).concat(pr.liste.map(a => `<variable type="list" id="da_${a}" islocal="false" iscloud="false">${a}</variable>`)).join('');
  B.Xml.domToWorkspace(B.Xml.textToDom(`<xml><variables>${v}</variables>${pr.betik.map(zincir).join('')}</xml>`), w);
  await bek(150);
  let y = 40; const svg = [];
  const ust = w.getTopBlocks(false);
  for (const t of ust) { const k = t.getRelativeToSurfaceXY(), h = t.getHeightWidth().height; t.moveBy(40 - k.x, y - k.y); y += h + 60; }
  await bek(250);
  const kotu = [];
  for (const t of ust) {
    const g = t.getSvgRoot(), bb = g.getBBox();
    if (g.outerHTML.includes('blocklyDisabled')) kotu.push('kapalı blok');
    /* yazı ölçülerini görüntüye yaz: başka bilgisayarın yazı tipinde taşmasın */
    const asil = [...g.querySelectorAll('text')], kop = g.cloneNode(true), yeni = [...kop.querySelectorAll('text')];
    asil.forEach((a, i) => {
      const s = getComputedStyle(a), e = yeni[i];
      const u = a.getComputedTextLength();
      if (a.textContent.length > 1 && u) { e.setAttribute('textLength', u.toFixed(1)); e.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      e.setAttribute('fill', s.fill);
    });
    svg.push({ bb: [bb.x, bb.y, bb.width, bb.height], s: new XMLSerializer().serializeToString(kop) });
  }
  let kod = ''; try { kod = await mc.blocklyCtx.getCode(); } catch (e) { kotu.push('kod: ' + e); }
  const PS = DA.S.getService(DA.T.ProjectService);
  const zip = await PS.generateZip();
  const ab = zip instanceof Blob ? await zip.arrayBuffer() : zip; let s = ''; new Uint8Array(ab).forEach(c => { s += String.fromCharCode(c); });
  return { svg, kod, kotu, zip: btoa(s), n: Object.keys(vm.editingTarget.blocks._blocks).length };
};

(async () => {
  const hepsi = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const robot of process.argv[3] ? [process.argv[3]] : ['mbot', 'mbot2']) {
    const { b, p } = await ac(process.env.HTTPS_PROXY); p.on('pageerror', e => console.log('sayfa hatası', String(e).slice(0, 160)));
    console.log(robot, JSON.stringify(await hazirla(p, robot)));
    const out = {}, simge = {};
    fs.mkdirSync(path.join(KOK, 'mblock/proje'), { recursive: true });
    for (const pr of hepsi.filter(q => q.robot === robot)) {
      const r = await p.evaluate(kur, pr).catch(e => ({ hata: String(e).split('\n')[0] }));
      if (r.hata) { console.log('HATA', robot, pr.dosya, r.hata); process.exitCode = 1; continue; }
      if (r.kotu.length) { console.log('DİKKAT', robot, pr.dosya, r.kotu.join('; ')); process.exitCode = 1; }
      for (const s of r.svg) {
        for (const u of new Set([...s.s.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]))) {
          if (!simge[u]) {
            const y = await p.evaluate(async q => { const t = await (await fetch(q)).arrayBuffer(); return [...new Uint8Array(t)]; }, u.replace(/&amp;/g, '&'));
            simge[u] = Buffer.from(y).toString('utf8');
          }
        }
      }
      fs.writeFileSync(path.join(KOK, 'mblock/proje', `${robot}-${pr.dosya}.mblock`), Buffer.from(r.zip, 'base64'));
      out[pr.dosya] = { ozet: pr.ozet, n: r.n, kod: r.kod, svg: r.svg };
      console.log(robot, pr.dosya, r.n, 'blok', r.svg.length, 'betik');
    }
    fs.writeFileSync(process.argv[2] + '.' + robot, JSON.stringify({ program: out, simge }));
    await b.close();
  }
})().catch(e => { console.log(e); process.exit(1); });
