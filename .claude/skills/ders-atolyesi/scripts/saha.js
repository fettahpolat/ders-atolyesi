// Görev Sahası motor denemesi (js/saha-motor.js, MIMARI 6.56). Tarayıcı istemez: node .claude/skills/ders-atolyesi/scripts/saha.js
// Her görevin çözülebildiğini, yanlış yapınca puan gitmediğini, sapmayla da çoğunlukla tuttuğunu dener.
const S = require('../../../../js/saha-motor.js');
let kusur = 0, n = 0;
const olmali = (ad, k, ek) => { n++; if (!k) { kusur++; console.log('KUSUR ' + ad + (ek === undefined ? '' : ' | ' + JSON.stringify(ek))); } };
const I = cm => ({ t: 'ileri', cm }), D = d => ({ t: 'don', d }), H = v => ({ t: 'hiz', v }), K = y => ({ t: 'kol', y }), BIRAK = { t: 'birak' }, CIZGI = { t: 'cizgiye' };
const SOL = (x, y, yon, yuk) => ({ ev: 'sol', x, y, yon, yuk: yuk || '' });
const COZUM = {
  kok: [[SOL(24, 97, -90), [H(60), I(56), I(-46)]]],
  tas: [[SOL(30, 86, 0), [H(50), I(16), D(-90), I(46), D(90), I(29), { t: 'yonel', d: -90 }, H(30), I(13), I(-9.5), K('asagi'), I(-9), K('yukari')]]],
  karinca: [[SOL(30, 96, 0), [H(30), I(75), H(60), I(-75)]]],
  mantar: [[SOL(30, 86, 0), [H(50), I(16), D(-90), I(46), D(90), I(72), { t: 'yonel', d: -90 }, I(2.5), K('asagi'), H(30), I(-14), K('yukari')]]],
  yuva: [[SOL(24, 97, -90), [I(5)]]],
  kapak: [[{ ev: 'sag', x: 210, y: 96, yon: -90 }, [H(50), I(44), D(-90), I(44), { t: 'yonel', d: 0 }, H(30), CIZGI, I(14), K('asagi')]]],
  baston: [[{ ev: 'sag', x: 204, y: 96, yon: -90 }, [H(50), I(40), K('asagi'), H(30), I(20), K('yukari')]], [{ ev: 'sag', x: 226, y: 95, yon: -90, yuk: 'bag' }, [H(40), I(22), BIRAK, I(-22)]]],
  tohum: [[{ ev: 'sag', x: 214, y: 96, yon: 180, yuk: 'tohum' }, [H(50), I(38), BIRAK, I(-38)]]],
};
const dene = (kod, sapma, tohum, sayac) => { const W = S.dunya({ sapma, tohum }); let h = ''; for (const [c, p] of COZUM[kod]) { if (W.robot) S.al(W); h = h || S.calistir(W, c, p, sayac); } return { W, h, p: S.puan(W) }; };
for (const G of S.GOREV) {
  const r = dene(G.kod, 0, 1); olmali(G.kod + ' çıkış', r.h === '', r.h);
  olmali(G.kod + ' tam puan', r.p.gorev[G.kod].p === S.enCok(G), [r.p.gorev[G.kod], S.enCok(G), r.W.olay, r.W.robot]);
  if (process.env.AYRINTI) for (const s of [1, 2]) { let t = 0; for (let i = 0; i < 40; i++) t += dene(G.kod, s, i + 1).p.gorev[G.kod].p === S.enCok(G); console.log(G.kod, 'sapma', s, t + '/40'); }
}
const top = S.GOREV.reduce((t, g) => t + S.enCok(g), 0); olmali('görev toplamı', top === 220, top);
const bos = S.puan(S.dunya({ tohum: 1 })); olmali('boş maç: yalnız yuvalar, jeton, denetim', bos.toplam === 90 && bos.gorevTop === 20, bos);
let W = S.dunya({ tohum: 3 }); S.calistir(W, SOL(30, 96, 0), [H(90), I(75)]); olmali('hızlı itince yaprak düşer', S.puan(W).gorev.karinca.p < 40, S.puan(W).gorev.karinca);
W = S.dunya({ tohum: 3 }); olmali('ev dışından çıkılmaz', /çıkış alanının içinde/.test(S.calistir(W, SOL(60, 60, 0), [])));
W = S.dunya({ tohum: 3 }); S.calistir(W, SOL(24, 97, -90), [I(30)]); olmali('sahadayken ikinci çıkış olmaz', /Robot sahada/.test(S.cikis(W, SOL(24, 97, -90)))); S.al(W); olmali('jeton gider', W.jeton === 5 && S.puan(W).jeton === 50);
S.calistir(W, SOL(24, 97, -90), [I(3)]); S.al(W); olmali('evdeyken alınca jeton gitmez', W.jeton === 5);
olmali('jeton tablosu', S.JETON.join() === '0,10,15,25,35,50,50');
W = S.dunya({ tohum: 3 }); S.calistir(W, SOL(24, 97, -90), [{ t: 'tekrar', n: 200, g: [{ t: 'bekle', sn: 1 }] }], true); olmali('süre 150 saniyede biter', W.bitti && W.t === 150, W.t);
olmali('süre bitince çıkış yok', S.cikis(W, SOL(24, 97, -90)) === 'Süre doldu.');
W = S.dunya({ tohum: 3 }); S.calistir(W, SOL(30, 86, 0), [I(16), D(-90), I(46), D(90), I(200)]); olmali('duvardan çıkmaz', W.robot.x + 9 <= S.EN + 0.1, W.robot);
W = S.dunya({ tohum: 3 }); S.calistir(W, SOL(30, 86, 0), [D(-40), I(45), D(40)].concat([I(20)])); const yb = S.puan(W).gorev.yuva.p; olmali('yuvaya çarpınca puan gider', yb === 10, [yb, W.robot, W.serbest.orumcek]);
W = S.dunya({ tohum: 5, sapma: 1 }); S.calistir(W, SOL(30, 96, 0), [H(30), CIZGI, D(8), I(4), { t: 'izle', cm: 40 }]); olmali('çizgi izler', Math.abs(W.robot.y - 96) < 3, W.robot);
olmali('bozuk düzen kabul edilmez', JSON.stringify(S.duzenDuzelt({ kok: { x: 'a', y: 1e9 }, x: 1 })) === JSON.stringify(S.duzenBos()) && S.duzenDuzelt({ kok: { x: 900, y: -5, yon: 91 } }).kok.x === 232);
// Koş ve hiç bozulma: rastgele programlar sayı bozmaz, sahadan taşmaz
for (let i = 0; i < 60; i++) { let r = i * 7919 + 1; const z = () => (r = (r * 48271) % 2147483647) / 2147483647; const p = []; for (let j = 0; j < 14; j++) p.push([I(z() * 120 - 40), D(z() * 360 - 180), K(z() < 0.5 ? 'asagi' : 'yukari'), H(z() * 100), BIRAK][Math.floor(z() * 5)]);
  W = S.dunya({ tohum: i, sapma: 2 }); S.calistir(W, SOL(24, 92, -90, 'tohum'), p, true); const q = S.govde(W.robot); olmali('rastgele ' + i, q.every(a => a.x > -0.1 && a.x < 236.1 && a.y > -0.1 && a.y < 114.1) && isFinite(S.puan(W).toplam) && Object.values(W.serbest).every(a => a.x > 0 && a.x < 236 && a.y > 0 && a.y < 114), q); }
// Dersler (js/saha-ders.js, 6.60): her dersin çözümü geçer, açılıştaki hâli geçmez
const X = require('../../../../js/saha-ders.js'), TY = require('../../../../js/turnuva-adim.js');
for (const d of X.DERS) {
  const ok = (l, t) => { const w = X.dunya(d, t), h = S.calistir(w, d.c, l); return !h && X.denetle(d, w, l).every(o => o.ok); };
  let c = 0, b = 0; for (let t = 1; t <= 20; t++) { c += ok(d.coz, t); b += ok(d.b, t); }
  olmali('ders ' + d.kod + ' çözümü', c >= 19, c); olmali('ders ' + d.kod + ' boş hâli geçmez', d.onkez ? X.onKez(d, d.b) < d.onkez : b === 0, b);
  if (d.onkez) olmali('ders ' + d.kod + ' 10 deneme', X.onKez(d, d.coz) >= d.onkez, X.onKez(d, d.coz));
}
// Öğrenme yolu verisi: her ders bir adımda, her sorunun doğru şıkkı var, puanlar resmî toplamla aynı
olmali('dersler yolda', TY.ADIM.flatMap(a => a.ders || []).join() === X.DERS.map(d => d.kod).join());
olmali('soru şıkları', TY.ADIM.every(a => a.soru.length && a.soru.every(q => q[1][q[2]] && new Set(q[1]).size === q[1].length)));
olmali('plan adımları', TY.PLAN.length === 12 && TY.PLAN.every(p => p[3].every(k => TY.ADIM.some(a => a.kod === k))));
olmali('jüri 30 dakika', TY.JURI.reduce((t, a) => t + a[1], 0) === 30);
olmali('15 görev, en çok 460', TY.GOREV.length === 15 && TY.GOREV.reduce((t, g) => t + g[2].reduce((m, k) => k[3] === 'tek' ? Math.max(m, k[1]) : m + k[1] * (k[2] || 1), 0), 0) === 460);
module.exports = { COZUM };
console.log(kusur ? kusur + ' kusur, ' + n + ' deneme' : 'Saha motoru: ' + n + ' denemenin hepsi geçti.'); if (require.main === module) process.exit(kusur ? 1 : 0);
