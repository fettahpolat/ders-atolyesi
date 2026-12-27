/* Panelde "kaçıncı hafta" ve "Yaklaşan tatiller" (docs/MIMARI.md 6.67). Burada yalnız hesap var, ekrana js/hesap.js çizer.
   Hangi dersin tatile denk geldiğini takvim_durumu (5.5) söyler; kural burada yeniden yazılmaz. Deneme: scripts/yakin-tatil.js */
var daYakinTatil = (function () {
  function ms(t) { var p = String(t).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function iso(m) { return new Date(m).toISOString().slice(0, 10); }
  function ekle(t, n) { return iso(ms(t) + n * 864e5); }
  function fark(a, b) { return Math.round((ms(b) - ms(a)) / 864e5); }
  function gun(t) { return new Date(ms(t)).getUTCDay() || 7; }
  function pzt(t) { return ekle(t, 1 - gun(t)); }
  function genel(o) { return !o.kurum_id && !o.sube_id; }

  /* Eğitim yılının kaçıncı haftası (ders planındaki "Dönemin N. haftası" ile aynı sayım: yılın başladığı hafta 1'dir, tatiller de sayılır).
     Dönüş: { durum: 'icinde' | 'once' | 'bitti', yil, no, toplam, bas, bit, donem: 1 | 2 | 0, tatilHafta, tatil } ya da null (yıl yok) */
  function hafta(donemler, olaylar, bugun) {
    var D = (donemler || []).filter(function (d) { return d.baslangic && d.bitis; });
    var y = D.filter(function (d) { return d.baslangic <= bugun && d.bitis >= bugun; }).sort(function (a, b) { return (b.aktif ? 1 : 0) - (a.aktif ? 1 : 0); })[0];
    if (!y) {
      var sonra = D.filter(function (d) { return d.baslangic > bugun; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; })[0];
      if (sonra) return { durum: 'once', yil: sonra };
      var once = D.sort(function (a, b) { return a.bitis < b.bitis ? 1 : -1; })[0];
      return once ? { durum: 'bitti', yil: once } : null;
    }
    var O = (olaylar || []).filter(genel), yok = O.filter(function (o) { return o.ders_yok; });
    function tatilGunu(t) { return yok.find(function (o) { return o.baslangic <= t && o.bitis >= t; }); }
    function tamTatil(p) { for (var i = 0; i < 5; i++) if (!tatilGunu(ekle(p, i))) return false; return true; }
    var bas = pzt(bugun), ilk = pzt(y.baslangic), n = 0;
    for (var p = ilk; p <= bas; p = ekle(p, 7)) if (tamTatil(p)) n++;
    var yy = O.filter(function (o) { return o.tur === 'yariyil' && o.baslangic > y.baslangic && o.bitis < y.bitis; }).sort(function (a, b) { return a.baslangic < b.baslangic ? -1 : 1; })[0];
    var bu = tatilGunu(bugun);
    return { durum: 'icinde', yil: y, no: fark(ilk, bas) / 7 + 1, toplam: fark(ilk, pzt(y.bitis)) / 7 + 1, bas: bas, bit: ekle(bas, 6),
      donem: !yy ? null : bugun < yy.baslangic ? 1 : bugun > yy.bitis ? 2 : 0, tatilHafta: n,
      tatil: tamTatil(bas) ? { ad: tatilGunu(bas).ad, hafta: true } : bu ? { ad: bu.ad, hafta: false } : null };
  }

  /* Bugün süren ve yaklaşan tatiller, yakından uzağa.
     g: { bugun, olaylar, kurumlar: [id] (boş dizi: yalnız genel olaylar), subeler: [{ id, kurum_id }], takvim: takvim_durumu çıktısı,
          ek: [{ gun, kurum_id, … }] programdaki şubesiz dersler, yil: ek derslerin yazıldığı eğitim yılı, yarim: olay => tatil sayılıp ders yapılan gün mü }
     Dönüş: [{ olay, yarim, icinde: [olay], kalan: gün (0 = bugün ya da sürüyor), gunler: [{ tarih, dersler: [{ sube } | { ek }] }], ders }] */
  function liste(g) {
    var kap = function (o) {
      if (o.sube_id) return g.subeler.some(function (s) { return s.id === o.sube_id; });
      return !o.kurum_id || g.kurumlar.indexOf(o.kurum_id) >= 0;
    };
    var L = (g.olaylar || []).filter(function (o) { return o.bitis >= g.bugun && !o.ders_var && kap(o) && (o.ders_yok || (g.yarim && g.yarim(o))); })
      .map(function (o) { return { olay: o, yarim: !o.ders_yok, icinde: [] }; })
      .sort(function (a, b) { return a.olay.baslangic < b.olay.baslangic ? -1 : a.olay.baslangic > b.olay.baslangic ? 1 : fark(b.olay.bitis, a.olay.bitis) > 0 ? -1 : 1; });
    /* Daha uzun bir tatilin içinde kalan tatil (ara tatildeki bayram) ayrı satır olmaz, onun altında adıyla durur */
    var ust = [];
    L.forEach(function (x) {
      var o = x.olay, u = ust.find(function (y) {
        var a = y.olay;
        return !y.yarim && a.baslangic <= o.baslangic && a.bitis >= o.bitis && (genel(a) || (!a.sube_id && a.kurum_id === o.kurum_id) || (a.sube_id && a.sube_id === o.sube_id));
      });
      if (u) u.icinde.push(o); else ust.push(x);
    });
    ust.forEach(function (x) {
      var o = x.olay, bas = o.baslangic > g.bugun ? o.baslangic : g.bugun, m = {};
      function koy(t, d) { (m[t] = m[t] || []).push(d); }
      x.kalan = Math.max(0, fark(g.bugun, o.baslangic));
      if (!x.yarim) {
        g.subeler.forEach(function (s) {
          if ((o.kurum_id && o.kurum_id !== s.kurum_id) || (o.sube_id && o.sube_id !== s.id)) return;
          (((g.takvim || {})[s.id] || {}).haftalar || []).forEach(function (h) { if (h.durum === 'tatil' && h.tarih >= bas && h.tarih <= o.bitis) koy(h.tarih, { sube: s }); });
        });
        (o.sube_id || !g.yil ? [] : g.ek || []).forEach(function (d) {
          if (o.kurum_id && o.kurum_id !== d.kurum_id) return;
          for (var t = ekle(bas, (d.gun - gun(bas) + 7) % 7); t <= o.bitis; t = ekle(t, 7)) if (t >= g.yil.baslangic && t <= g.yil.bitis) koy(t, { ek: d });
        });
      }
      x.gunler = Object.keys(m).sort().map(function (t) { return { tarih: t, dersler: m[t] }; });
      x.ders = x.gunler.reduce(function (n, d) { return n + d.dersler.length; }, 0);
    });
    return ust;
  }
  return { hafta: hafta, liste: liste, gun: gun, fark: fark };
})();
if (typeof module !== 'undefined') module.exports = daYakinTatil;
