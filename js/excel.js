/* Ders Atölyesi · Çevrimdışı Excel (.xlsx / .csv) Şablon Üretici ve Okuyucu
   Harici CDN veya kütüphane gerektirmez; okul ağlarında %100 yerel çalışır.
   Türkçe karakterler (ÇĞİÖŞÜçğıöşü), Excel tarih sayıları ve 0'ı düşen telefonlar otomatik işlenir. */
(function () {
  var enc = new TextEncoder();
  var dec = new TextDecoder('utf-8');

  /* ---------- CRC32 & ZIP YAZICI (Store · 0 sıkıştırma, her Excel sürümüyle %100 uyumlu) */
  var CRC_TAB = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TAB[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }

  function zipOlustur(dosyalar) {
    var parts = [], central = [], offset = 0;
    dosyalar.forEach(function (f) {
      var nameB = enc.encode(f.name);
      var dataB = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      var crc = crc32(dataB);
      var lh = new Uint8Array(30 + nameB.length);
      lh.set([0x50, 0x4B, 0x03, 0x04, 20, 0, 0, 0, 0, 0, 0, 0, 0x21, 0x54].concat(
        u32(crc), u32(dataB.length), u32(dataB.length), u16(nameB.length), [0, 0]
      ), 0);
      lh.set(nameB, 30);
      parts.push(lh, dataB);

      var ch = new Uint8Array(46 + nameB.length);
      ch.set([0x50, 0x4B, 0x01, 0x02, 20, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0x21, 0x54].concat(
        u32(crc), u32(dataB.length), u32(dataB.length), u16(nameB.length), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], u32(offset)
      ), 0);
      ch.set(nameB, 46);
      central.push(ch);
      offset += lh.length + dataB.length;
    });
    var cSize = central.reduce(function (t, b) { return t + b.length; }, 0);
    var eocd = new Uint8Array(22);
    eocd.set([0x50, 0x4B, 0x05, 0x06, 0, 0, 0, 0].concat(
      u16(dosyalar.length), u16(dosyalar.length), u32(cSize), u32(offset), [0, 0]
    ), 0);
    var total = offset + cSize + 22;
    var out = new Uint8Array(total), p = 0;
    parts.concat(central, [eocd]).forEach(function (b) { out.set(b, p); p += b.length; });
    return out;
  }

  function xmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  }

  function colAd(idx) {
    var s = '', n = idx + 1;
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  function sayfaXml(sayfa) {
    var cols = (sayfa.widths || []).map(function (w, i) {
      return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
    }).join('');
    var rows = (sayfa.rows || []).map(function (r, ri) {
      var rno = ri + 1;
      var style = ri === 0 ? ' s="1"' : ' s="2"';
      var cells = r.map(function (val, ci) {
        var ref = colAd(ci) + rno;
        return '<c r="' + ref + '" t="inlineStr"' + style + '><is><t xml:space="preserve">' + xmlEsc(val) + '</t></is></c>';
      }).join('');
      return '<row r="' + rno + '"' + (ri === 0 ? ' ht="24" customHeight="1"' : '') + '>' + cells + '</row>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      (cols ? '<cols>' + cols + '</cols>' : '') +
      '<sheetData>' + rows + '</sheetData></worksheet>';
  }

  function xlsxUret(sayfalar) {
    var ctOverrides = sayfalar.map(function (_, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('');
    var wbSheets = sayfalar.map(function (s, i) {
      return '<sheet name="' + xmlEsc((s.name || ('Sayfa' + (i + 1))).slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('');
    var wbRels = sayfalar.map(function (_, i) {
      return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('') + '<Relationship Id="rId' + (sayfalar.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';

    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="2">' +
        '<font><sz val="11"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
      '</fonts>' +
      '<fills count="3">' +
        '<fill><patternFill patternType="none"/></fill>' +
        '<fill><patternFill patternType="gray125"/></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FF1E40AF"/><bgColor indexed="64"/></patternFill></fill>' +
      '</fills>' +
      '<borders count="2">' +
        '<border><left/><right/><top/><bottom/><diagonal/></border>' +
        '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right>' +
        '<top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom></border>' +
      '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3">' +
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
        '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '</cellXfs></styleSheet>';

    var dosyalar = [
      {
        name: '[Content_Types].xml',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
          ctOverrides + '</Types>'
      },
      {
        name: '_rels/.rels',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
          '</Relationships>'
      },
      {
        name: 'xl/workbook.xml',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          '<sheets>' + wbSheets + '</sheets></workbook>'
      },
      {
        name: 'xl/_rels/workbook.xml.rels',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + wbRels + '</Relationships>'
      },
      { name: 'xl/styles.xml', data: stylesXml }
    ];
    sayfalar.forEach(function (s, i) {
      dosyalar.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sayfaXml(s) });
    });
    return zipOlustur(dosyalar);
  }

  function daExcelIndir(dosyaAdi, sayfalar) {
    var bytes = xlsxUret(sayfalar);
    var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = dosyaAdi || 'ogrenci_sablonu.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  /* ---------- ZIP & XLSX OKUYUCU */
  function inflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') {
      return Promise.reject(new Error('Tarayıcınız sıkıştırılmış .xlsx açmayı desteklemiyor; dosyayı Excel’de "CSV (UTF-8)" kaydedip yükleyebilirsiniz.'));
    }
    var ds = new DecompressionStream('deflate-raw');
    var w = ds.writable.getWriter();
    w.write(u8);
    w.close();
    return new Response(ds.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  function zipOku(buf) {
    var u8 = new Uint8Array(buf);
    var dv = new DataView(buf);
    var eocd = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
      if (dv.getUint32(i, true) === 0x06054B50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.reject(new Error('Geçersiz .xlsx (ZIP) dosyası.'));
    var count = dv.getUint16(eocd + 10, true);
    var cdOff = dv.getUint32(eocd + 16, true);
    var entries = {};
    var p = cdOff;
    for (var k = 0; k < count; k++) {
      if (dv.getUint32(p, true) !== 0x02014B50) break;
      var comp = dv.getUint16(p + 10, true);
      var csize = dv.getUint32(p + 20, true);
      var nlen = dv.getUint16(p + 28, true);
      var elen = dv.getUint16(p + 30, true);
      var clen = dv.getUint16(p + 32, true);
      var lhOff = dv.getUint32(p + 42, true);
      var name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      entries[name] = { comp: comp, csize: csize, lhOff: lhOff };
      p += 46 + nlen + elen + clen;
    }
    function oku(name) {
      var e = entries[name];
      if (!e) return Promise.resolve(null);
      var lhNlen = dv.getUint16(e.lhOff + 26, true);
      var lhElen = dv.getUint16(e.lhOff + 28, true);
      var start = e.lhOff + 30 + lhNlen + lhElen;
      var raw = u8.subarray(start, start + e.csize);
      if (e.comp === 0) return Promise.resolve(dec.decode(raw));
      if (e.comp === 8) return inflateRaw(raw).then(function (b) { return dec.decode(b); });
      return Promise.reject(new Error('Desteklenmeyen ZIP sıkıştırması: ' + e.comp));
    }
    return Promise.resolve({ entries: entries, oku: oku });
  }

  function refToCol(ref) {
    var m = /^([A-Z]+)/i.exec(ref || '');
    if (!m) return -1;
    var s = m[1].toUpperCase(), n = 0;
    for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
    return n - 1;
  }

  function excelSerialToIso(num) {
    if (typeof num !== 'number' || !isFinite(num) || num < 20000 || num > 65000) return '';
    // Excel epoch: 1899-12-30 (1900 leap bug accounted)
    var ms = Math.round((num - 25569) * 86400 * 1000);
    var d = new Date(ms);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  }

  function parseCsv(text) {
    var clean = text.replace(/^\uFEFF/, '');
    var firstLine = clean.split(/\r?\n/)[0] || '';
    var sep = (firstLine.split(';').length > firstLine.split(',').length) ? ';' : (firstLine.indexOf('\t') >= 0 ? '\t' : ',');
    var rows = [], row = [], cur = '', inQ = false;
    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      if (inQ) {
        if (ch === '"' && clean[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === sep) { row.push(cur.trim()); cur = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && clean[i + 1] === '\n') i++;
          row.push(cur.trim());
          if (row.some(function (x) { return x !== ''; })) rows.push(row);
          row = []; cur = '';
        } else cur += ch;
      }
    }
    if (cur.length || row.length) {
      row.push(cur.trim());
      if (row.some(function (x) { return x !== ''; })) rows.push(row);
    }
    return rows;
  }

  function daExcelOku(file) {
    var ext = ((file && file.name || '').split('.').pop() || '').toLowerCase();
    if (ext === 'csv' || ext === 'tsv' || ext === 'txt') {
      return file.text().then(parseCsv);
    }
    return file.arrayBuffer().then(zipOku).then(function (z) {
      var sheetKey = Object.keys(z.entries).find(function (k) { return /^xl\/worksheets\/sheet1\.xml$/i.test(k); })
        || Object.keys(z.entries).find(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/i.test(k); });
      if (!sheetKey) throw new Error('Excel içinde çalışma sayfası bulunamadı.');
      return Promise.all([z.oku('xl/sharedStrings.xml'), z.oku('xl/styles.xml'), z.oku(sheetKey)]).then(function (a) {
        var dp = new DOMParser();
        var sst = [];
        if (a[0]) {
          var sdoc = dp.parseFromString(a[0], 'application/xml');
          var sis = sdoc.getElementsByTagName('si');
          for (var i = 0; i < sis.length; i++) {
            var ts = sis[i].getElementsByTagName('t'), txt = '';
            for (var j = 0; j < ts.length; j++) txt += ts[j].textContent || '';
            sst.push(txt);
          }
        }
        var dateStyles = {};
        if (a[1]) {
          var stdoc = dp.parseFromString(a[1], 'application/xml');
          var customDateFmt = {};
          var nfs = stdoc.getElementsByTagName('numFmt');
          for (var nf = 0; nf < nfs.length; nf++) {
            var id = nfs[nf].getAttribute('numFmtId');
            var code = (nfs[nf].getAttribute('formatCode') || '').toLowerCase();
            if (/[ymd]/.test(code) && !/\[h\]/.test(code)) customDateFmt[id] = true;
          }
          var cxfs = stdoc.getElementsByTagName('cellXfs')[0];
          if (cxfs) {
            var xfs = cxfs.getElementsByTagName('xf');
            for (var xi = 0; xi < xfs.length; xi++) {
              var nfid = parseInt(xfs[xi].getAttribute('numFmtId') || '0', 10);
              if ((nfid >= 14 && nfid <= 22) || customDateFmt[String(nfid)]) dateStyles[xi] = true;
            }
          }
        }
        var doc = dp.parseFromString(a[2], 'application/xml');
        var rEls = doc.getElementsByTagName('row');
        var rows = [];
        for (var r = 0; r < rEls.length; r++) {
          var cEls = rEls[r].getElementsByTagName('c');
          var row = [];
          for (var c = 0; c < cEls.length; c++) {
            var cel = cEls[c];
            var ci = refToCol(cel.getAttribute('r'));
            if (ci < 0) ci = row.length;
            while (row.length < ci) row.push('');
            var t = cel.getAttribute('t') || '';
            var sIdx = parseInt(cel.getAttribute('s') || '-1', 10);
            var val = '';
            if (t === 's') {
              var vEl = cel.getElementsByTagName('v')[0];
              val = vEl ? (sst[parseInt(vEl.textContent, 10)] || '') : '';
            } else if (t === 'inlineStr') {
              var ts2 = cel.getElementsByTagName('t');
              for (var k = 0; k < ts2.length; k++) val += ts2[k].textContent || '';
            } else {
              var vEl2 = cel.getElementsByTagName('v')[0];
              val = vEl2 ? (vEl2.textContent || '') : '';
              if (val !== '' && !isNaN(Number(val)) && dateStyles[sIdx]) {
                var iso = excelSerialToIso(Number(val));
                if (iso) val = iso;
              }
            }
            row[ci] = String(val).trim();
          }
          if (row.some(function (x) { return x !== ''; })) rows.push(row);
        }
        return rows;
      });
    });
  }

  /* ---------- AKILLI TÜRKÇE SÜTUN EŞLEŞTİRME VE NORMALİZASYON */
  function norm(s) {
    return String(s || '').toLocaleLowerCase('tr-TR')
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function tarihCoz(v) {
    var s = String(v || '').trim();
    if (!s) return '';
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)) {
      var p = s.split('-');
      return p[0] + '-' + ('0' + p[1]).slice(-2) + '-' + ('0' + p[2]).slice(-2);
    }
    var m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/.exec(s);
    if (m) {
      var g = ('0' + m[1]).slice(-2), a = ('0' + m[2]).slice(-2);
      var y = m[3].length === 2 ? ((+m[3] > 35 ? '19' : '20') + m[3]) : m[3];
      if (+a >= 1 && +a <= 12 && +g >= 1 && +g <= 31 && +y >= 1995 && +y <= 2026) return y + '-' + a + '-' + g;
    }
    if (/^\d{5}(\.\d+)?$/.test(s)) return excelSerialToIso(Number(s));
    return '';
  }

  function telCoz(v) {
    var s = String(v || '').trim();
    if (!s) return '';
    // Excel telefon numarasını sayı olarak saklayıp baştaki 0'ı düşürdüyse düzelt (5321234567 -> 0532 123 45 67)
    var rakam = s.replace(/\D/g, '');
    if (rakam.length === 10 && rakam[0] === '5') rakam = '0' + rakam;
    if (rakam.length === 12 && rakam.slice(0, 2) === '90') rakam = '0' + rakam.slice(2);
    if (rakam.length === 11 && rakam[0] === '0') {
      return rakam.slice(0, 4) + ' ' + rakam.slice(4, 7) + ' ' + rakam.slice(7, 9) + ' ' + rakam.slice(9, 11);
    }
    return s.slice(0, 25);
  }

  function daExcelOgrenciCoz(rows, mevcutListe) {
    if (!rows || !rows.length) return { kayitlar: [], baslik: [], uyari: 'Dosyada veri satırı bulunamadı.' };
    var hdr = rows[0].map(norm);
    var map = { adSoyad: -1, ad: -1, soyad: -1, dogum: -1, tel: -1, onceki: -1, yarisma: -1 };
    var hasHeader = false;

    hdr.forEach(function (h, i) {
      if (!h) return;
      if (/(ad soyad|adi soyadi|ogrenci ad|isim soyisim|ad-soyad)/.test(h)) { map.adSoyad = i; hasHeader = true; }
      else if (/^(ad|adi|isim|ogrenci)$/.test(h)) { map.ad = i; hasHeader = true; }
      else if (/^(soyad|soyadi|soyisim)$/.test(h)) { map.soyad = i; hasHeader = true; }
      else if (/(dogum|d tarih|tarih)/.test(h)) { map.dogum = i; hasHeader = true; }
      else if (/(veli|telefon|tel|gsm|cep|numara|iletisim)/.test(h)) { map.tel = i; hasHeader = true; }
      else if (/(onceki|neler ogren|on bilgi|deneyim|egitim|bilgi)/.test(h)) { map.onceki = i; hasHeader = true; }
      else if (/(yarisma|proje|teknofest|derece|etkinlik)/.test(h)) { map.yarisma = i; hasHeader = true; }
    });

    // Başlık eşleşmezse standart 5 sütun sırasını varsay: Ad Soyad | Doğum Tarihi | Veli Telefon | Ön Bilgi | Yarışmalar
    if (map.adSoyad < 0 && map.ad < 0) {
      map = { adSoyad: 0, ad: -1, soyad: -1, dogum: 1, tel: 2, onceki: 3, yarisma: 4 };
    }

    var mevcutSet = {};
    (mevcutListe || []).forEach(function (o) {
      var n = norm(o.ad_soyad || o.gorunen_ad || '');
      if (n) mevcutSet[n] = true;
    });

    var start = hasHeader ? 1 : 0;
    var kayitlar = [];
    for (var r = start; r < rows.length; r++) {
      var cols = rows[r];
      var adSoy = map.adSoyad >= 0
        ? (cols[map.adSoyad] || '')
        : ((cols[map.ad] || '') + ' ' + (map.soyad >= 0 ? (cols[map.soyad] || '') : '')).trim();
      adSoy = adSoy.replace(/\s+/g, ' ').trim();
      if (!adSoy) continue;
      var rawDogum = map.dogum >= 0 ? (cols[map.dogum] || '') : '';
      var dogum = tarihCoz(rawDogum);
      var tel = map.tel >= 0 ? telCoz(cols[map.tel] || '') : '';
      var onceki = map.onceki >= 0 ? (cols[map.onceki] || '').trim().slice(0, 500) : '';
      var yarisma = map.yarisma >= 0 ? (cols[map.yarisma] || '').trim().slice(0, 500) : '';
      var uyarilar = [];
      if (adSoy.length < 2 || adSoy.length > 80) uyarilar.push('Ad Soyad 2–80 karakter olmalı');
      if (rawDogum && !dogum) uyarilar.push('Doğum tarihi okunamadı (' + rawDogum + ')');
      if (tel && (tel.length < 7 || tel.length > 25)) uyarilar.push('Telefon 7–25 karakter olmalı');
      var zatenVar = !!mevcutSet[norm(adSoy)];
      if (zatenVar) uyarilar.push('Bu şubede zaten kayıtlı görünüyor');
      kayitlar.push({
        satir: r + 1,
        ad_soyad: adSoy,
        dogum_tarihi: dogum || null,
        veli_telefon: (tel && tel.length >= 7 && tel.length <= 25) ? tel : null,
        onceki_bilgiler: onceki || null,
        yarismalar: yarisma || null,
        zatenVar: zatenVar,
        uyarilar: uyarilar,
        secili: !zatenVar && adSoy.length >= 2 && adSoy.length <= 80
      });
    }
    return { kayitlar: kayitlar, baslik: hasHeader ? rows[0] : [], uyari: '' };
  }

  function daOgrenciSablonIndir(subeAd) {
    var temiz = (subeAd || 'sinif').replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]+/g, '').trim().replace(/\s+/g, '_') || 'sinif';
    daExcelIndir('ogrenci_sablonu_' + temiz + '.xlsx', [
      {
        name: 'Ogrenci Listesi',
        widths: [26, 16, 20, 34, 34],
        rows: [
          ['Ad Soyad', 'Doğum Tarihi', 'Veli Telefon', 'Daha Önce Neler Öğrenmiş?', 'Katıldığı Yarışmalar'],
          ['Ahmet Yılmaz', '15.05.2016', '0532 123 45 67', 'Scratch, Code.org', 'Bilge Kunduz 2026'],
          ['Zeynep Kaya', '22.09.2015', '0544 987 65 43', 'İlk kez katılıyor', '']
        ]
      },
      {
        name: 'Doldurma Rehberi',
        widths: [24, 64],
        rows: [
          ['Sütun', 'Açıklama'],
          ['Ad Soyad', 'Zorunlu (2–80 karakter). İsterseniz Ad ve Soyad ayrı sütunlar da olabilir; sistem otomatik birleştirir.'],
          ['Doğum Tarihi', 'İsteğe bağlı. GG.AA.YYYY (ör. 15.05.2016) veya YYYY-AA-GG yazabilirsiniz. Yaş sistemde otomatik hesaplanır.'],
          ['Veli Telefon', 'İsteğe bağlı. 05XX XXX XX XX biçiminde yazın; Excel baştaki 0’ı silerse sistem otomatik düzeltir.'],
          ['Daha Önce Neler Öğrenmiş?', 'İsteğe bağlı. Örn: İlk kez katılıyor, Scratch, Code.org, Tinkercad 3D, Arduino, mBot2'],
          ['Katıldığı Yarışmalar', 'İsteğe bağlı. Örn: Bilge Kunduz 2026, TEKNOFEST ön eleme'],
          ['Önemli Not', 'Örnek 2 satırı (Ahmet Yılmaz, Zeynep Kaya) silip kendi öğrencilerinizi yazın ve Sınıflarım > Öğrenciler ekranından yükleyin.']
        ]
      }
    ]);
  }

  window.daExcelIndir = daExcelIndir;
  window.daExcelOku = daExcelOku;
  window.daExcelOgrenciCoz = daExcelOgrenciCoz;
  window.daOgrenciSablonIndir = daOgrenciSablonIndir;
  window._daXlsxUret = xlsxUret;
})();
