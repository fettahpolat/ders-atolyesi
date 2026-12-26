# -*- coding: utf-8 -*-
"""Dijital Dünya 101 · Oturum 13-16 (Yapay Zekâ ile Tanışıyorum modülünün devamı).

13 Yapay Zekâ ile Resim Üretme      -> resim-makinesi.html  (js/resim.js)
14 Yapay Zekâ ile Hikâye Oluşturma  -> hikaye-makinesi.html (js/hikaye.js)
15 Yapay Zekâya Doğru Soru Sormak   -> komut-ustasi.html    (js/komut.js)
16 Yapay Zekâ Doğru Bilgi Verir mi? -> dogru-mu.html        (js/dogru.js)

Bütün bilgisayar görevleri bu sitenin içinde çalışır: hesap, internet ya da dış
servis gerekmez. Gerçek görsel/metin üretim araçları 13 yaş sınırı ve okul ağı
engeli yüzünden öğrenciye açtırılmaz; isteyen öğretmen yalnızca kendi ekranında
gösterir. Öğretmen notları ve Kahoot cevap anahtarı burada değil, gizli
kaynak/ogretmen_verisi.py dosyasındadır.
"""

SVG = {}

# ---------------------------------------------------------------- 13 SVG

SVG["resim_tarif"] = '''<svg viewBox="0 0 470 220" role="img" aria-label="Yazılan tarif resme dönüşüyor">
  <rect x="15" y="70" width="170" height="70" fill="none" stroke="#111" stroke-width="6"/>
  <text x="100" y="100" text-anchor="middle" font-size="18" fill="#111">gece, çatıda</text>
  <text x="100" y="126" text-anchor="middle" font-size="18" fill="#111">turuncu bir kedi</text>
  <path d="M 200 105 l 46 0" stroke="#0e7490" stroke-width="7"/><path d="M 246 95 l 14 10 l -14 10 z" fill="#0e7490"/>
  <rect x="278" y="25" width="175" height="165" fill="none" stroke="#111" stroke-width="7"/>
  <circle cx="420" cy="58" r="16" fill="none" stroke="#111" stroke-width="5"/>
  <path d="M 290 160 L 365 115 L 440 160" fill="none" stroke="#111" stroke-width="5"/>
  <circle cx="365" cy="104" r="17" fill="#fb923c" stroke="#111" stroke-width="4"/>
  <path d="M 352 92 l 3 -14 l 9 10 M 378 92 l -3 -14 l -9 10" fill="#fb923c" stroke="#111" stroke-width="3"/>
  <text x="365" y="212" text-anchor="middle" font-size="18" fill="#111">yeni resim</text>
</svg>'''

SVG["yz_ressam"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Çok sayıda resimden öğrenip yeni resim yapmak">
  <g fill="none" stroke="#111" stroke-width="4">
    <rect x="15" y="40" width="50" height="40"/><rect x="72" y="40" width="50" height="40"/>
    <rect x="15" y="88" width="50" height="40"/><rect x="72" y="88" width="50" height="40"/>
    <rect x="15" y="136" width="50" height="40"/><rect x="72" y="136" width="50" height="40"/>
  </g>
  <text x="68" y="28" text-anchor="middle" font-size="17" fill="#111">milyonlarca resim</text>
  <path d="M 135 108 l 30 0" stroke="#111" stroke-width="7"/><path d="M 165 98 l 13 10 l -13 10 z" fill="#111"/>
  <rect x="188" y="60" width="118" height="96" fill="none" stroke="#111" stroke-width="8"/>
  <text x="247" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#111">YAPAY</text>
  <text x="247" y="128" text-anchor="middle" font-size="19" font-weight="700" fill="#111">ZEKÂ</text>
  <path d="M 318 108 l 30 0" stroke="#111" stroke-width="7"/><path d="M 348 98 l 13 10 l -13 10 z" fill="#111"/>
  <rect x="372" y="58" width="85" height="100" fill="none" stroke="#0e7490" stroke-width="7"/>
  <text x="414" y="116" text-anchor="middle" font-size="40" font-weight="700" fill="#0e7490">✦</text>
  <text x="414" y="184" text-anchor="middle" font-size="17" fill="#0e7490">yeni resim</text>
</svg>'''

SVG["az_cok_tarif"] = '''<svg viewBox="0 0 470 220" role="img" aria-label="Kısa tarif ve ayrıntılı tarif">
  <rect x="20" y="20" width="200" height="46" fill="none" stroke="#111" stroke-width="5"/>
  <text x="120" y="51" text-anchor="middle" font-size="21" fill="#111">kedi</text>
  <rect x="55" y="82" width="130" height="100" fill="none" stroke="#111" stroke-width="5"/>
  <text x="120" y="145" text-anchor="middle" font-size="40" font-weight="700" fill="#dc2626">?</text>
  <text x="120" y="208" text-anchor="middle" font-size="18" fill="#dc2626">ne çıkacak belli değil</text>
  <line x1="235" y1="15" x2="235" y2="205" stroke="#111" stroke-width="3" stroke-dasharray="9 7"/>
  <rect x="250" y="20" width="205" height="46" fill="none" stroke="#111" stroke-width="5"/>
  <text x="352" y="40" text-anchor="middle" font-size="15" fill="#111">turuncu kedi, çatıda,</text>
  <text x="352" y="59" text-anchor="middle" font-size="15" fill="#111">gece, çizgi film</text>
  <rect x="287" y="82" width="130" height="100" fill="none" stroke="#111" stroke-width="5"/>
  <circle cx="352" cy="130" r="22" fill="#fb923c" stroke="#111" stroke-width="4"/>
  <circle cx="395" cy="100" r="9" fill="none" stroke="#111" stroke-width="3"/>
  <text x="352" y="208" text-anchor="middle" font-size="18" fill="#16a34a">istediğine yakın</text>
</svg>'''

SVG["kendi_secer"] = '''<svg viewBox="0 0 470 200" role="img" aria-label="Söylemediğin yerleri makine seçer">
  <rect x="15" y="70" width="110" height="50" fill="none" stroke="#111" stroke-width="5"/>
  <text x="70" y="103" text-anchor="middle" font-size="22" fill="#111">kedi</text>
  <path d="M 135 95 l 30 0" stroke="#111" stroke-width="6"/><path d="M 165 86 l 12 9 l -12 9 z" fill="#111"/>
  <g fill="none" stroke="#111" stroke-width="5">
    <rect x="195" y="30" width="80" height="70"/><rect x="285" y="30" width="80" height="70"/><rect x="375" y="30" width="80" height="70"/>
  </g>
  <circle cx="235" cy="70" r="16" fill="#111"/>
  <circle cx="325" cy="70" r="16" fill="#fb923c" stroke="#111" stroke-width="3"/>
  <circle cx="415" cy="70" r="16" fill="#e5e7eb" stroke="#111" stroke-width="3"/>
  <text x="235" y="128" text-anchor="middle" font-size="16" fill="#111">siyah, evde</text>
  <text x="325" y="128" text-anchor="middle" font-size="16" fill="#111">turuncu, bahçede</text>
  <text x="415" y="128" text-anchor="middle" font-size="16" fill="#111">beyaz, karda</text>
  <text x="325" y="178" text-anchor="middle" font-size="20" font-weight="700" fill="#0e7490">Söylemediğini makine seçti.</text>
</svg>'''

SVG["alti_parmak"] = '''<svg viewBox="0 0 440 210" role="img" aria-label="Altı parmaklı el ve rakamsız saat">
  <path d="M 70 190 L 70 120 M 70 120 L 52 60 M 82 118 L 76 45 M 96 118 L 100 42 M 108 120 L 122 50 M 118 124 L 140 70 M 70 160 L 30 120"
        fill="none" stroke="#111" stroke-width="10" stroke-linecap="round"/>
  <circle cx="120" cy="58" r="30" fill="none" stroke="#dc2626" stroke-width="5"/>
  <text x="90" y="25" text-anchor="middle" font-size="18" fill="#dc2626">6 parmak!</text>
  <circle cx="320" cy="105" r="70" fill="none" stroke="#111" stroke-width="8"/>
  <line x1="320" y1="105" x2="320" y2="60" stroke="#111" stroke-width="6"/>
  <line x1="320" y1="105" x2="352" y2="120" stroke="#111" stroke-width="6"/>
  <text x="290" y="72" font-size="20" fill="#111">ʎ</text><text x="355" y="85" font-size="20" fill="#111">Ɛ8</text>
  <text x="300" y="160" font-size="20" fill="#111">ƨ</text>
  <text x="320" y="200" text-anchor="middle" font-size="18" fill="#dc2626">rakamlar karışık</text>
</svg>'''

# ---------------------------------------------------------------- 14 SVG

SVG["kelime_tahmin"] = '''<svg viewBox="0 0 470 210" role="img" aria-label="Sıradaki kelimeyi tahmin etmek">
  <rect x="15" y="30" width="440" height="56" fill="none" stroke="#111" stroke-width="6"/>
  <text x="35" y="67" font-size="24" fill="#111">Bir varmış, bir …</text>
  <rect x="35" y="112" width="140" height="46" rx="10" fill="#cffafe" stroke="#0e7490" stroke-width="5"/>
  <text x="105" y="143" text-anchor="middle" font-size="21" font-weight="700" fill="#111">yokmuş</text>
  <rect x="190" y="112" width="120" height="46" rx="10" fill="none" stroke="#111" stroke-width="4"/>
  <text x="250" y="143" text-anchor="middle" font-size="21" fill="#111">gün</text>
  <rect x="325" y="112" width="120" height="46" rx="10" fill="none" stroke="#111" stroke-width="4"/>
  <text x="385" y="143" text-anchor="middle" font-size="21" fill="#111">kedi</text>
  <text x="235" y="195" text-anchor="middle" font-size="19" fill="#0e7490">En çok görülen kelimeyi seçer.</text>
</svg>'''

SVG["hikaye_parca"] = '''<svg viewBox="0 0 470 170" role="img" aria-label="Hikâyenin dört parçası">
  <g fill="none" stroke="#111" stroke-width="6">
    <rect x="8" y="40" width="102" height="80"/><rect x="126" y="40" width="102" height="80"/>
    <rect x="244" y="40" width="102" height="80"/><rect x="362" y="40" width="102" height="80"/>
  </g>
  <text x="59" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#111">KAHRAMAN</text>
  <text x="177" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#111">YER</text>
  <text x="295" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#111">SORUN</text>
  <text x="413" y="88" text-anchor="middle" font-size="18" font-weight="700" fill="#111">ÇÖZÜM</text>
  <text x="235" y="156" text-anchor="middle" font-size="18" fill="#111">Kim? → Nerede? → Ne oldu? → Nasıl bitti?</text>
</svg>'''

SVG["taslak_kagit"] = '''<svg viewBox="0 0 440 220" role="img" aria-label="Üstünde düzeltme olan taslak kâğıt">
  <rect x="110" y="15" width="220" height="190" fill="none" stroke="#111" stroke-width="7"/>
  <g stroke="#111" stroke-width="5">
    <line x1="135" y1="55" x2="305" y2="55"/><line x1="135" y1="90" x2="305" y2="90"/>
    <line x1="135" y1="125" x2="305" y2="125"/><line x1="135" y1="160" x2="250" y2="160"/>
  </g>
  <line x1="180" y1="90" x2="270" y2="90" stroke="#dc2626" stroke-width="8"/>
  <text x="225" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#dc2626">gece güneş?</text>
  <path d="M 262 152 l 10 12 l 22 -28" fill="none" stroke="#16a34a" stroke-width="7"/>
  <text x="380" y="110" text-anchor="middle" font-size="22" font-weight="700" fill="#111">TASLAK</text>
</svg>'''

SVG["yazar_sen"] = '''<svg viewBox="0 0 440 200" role="img" aria-label="Kalem tutan öğrenci: son karar senin">
  <circle cx="110" cy="70" r="34" fill="none" stroke="#111" stroke-width="7"/>
  <path d="M 55 185 a 55 55 0 0 1 110 0" fill="none" stroke="#111" stroke-width="7"/>
  <line x1="190" y1="160" x2="270" y2="80" stroke="#0e7490" stroke-width="14" stroke-linecap="round"/>
  <path d="M 183 167 l 6 -18 l 12 12 z" fill="#111"/>
  <text x="340" y="95" text-anchor="middle" font-size="22" font-weight="700" fill="#111">Yazar</text>
  <text x="340" y="125" text-anchor="middle" font-size="22" font-weight="700" fill="#111">sensin.</text>
</svg>'''

# ---------------------------------------------------------------- 15 SVG

SVG["robot_asci"] = '''<svg viewBox="0 0 440 220" role="img" aria-label="Robot aşçı yemek yap komutunu anlamıyor">
  <rect x="60" y="70" width="100" height="90" rx="8" fill="none" stroke="#111" stroke-width="7"/>
  <rect x="80" y="30" width="60" height="40" fill="none" stroke="#111" stroke-width="6"/>
  <circle cx="98" cy="102" r="8" fill="#111"/><circle cx="122" cy="102" r="8" fill="#111"/>
  <line x1="92" y1="135" x2="128" y2="135" stroke="#111" stroke-width="5"/>
  <path d="M 190 60 h 190 v 70 h -150 l -20 20 v -20 h -20 z" fill="none" stroke="#111" stroke-width="5"/>
  <text x="285" y="104" text-anchor="middle" font-size="24" fill="#111">“Yemek yap.”</text>
  <text x="290" y="190" text-anchor="middle" font-size="42" font-weight="700" fill="#dc2626">? ? ?</text>
</svg>'''

SVG["dort_parca"] = '''<svg viewBox="0 0 470 180" role="img" aria-label="Açık komutun dört parçası">
  <g fill="none" stroke="#0e7490" stroke-width="6">
    <rect x="8" y="30" width="102" height="70"/><rect x="126" y="30" width="102" height="70"/>
    <rect x="244" y="30" width="102" height="70"/><rect x="362" y="30" width="102" height="70"/>
  </g>
  <text x="59" y="73" text-anchor="middle" font-size="20" font-weight="700" fill="#111">NE?</text>
  <text x="177" y="73" text-anchor="middle" font-size="20" font-weight="700" fill="#111">KONU?</text>
  <text x="295" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#111">KİMİN</text>
  <text x="295" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#111">İÇİN?</text>
  <text x="413" y="73" text-anchor="middle" font-size="20" font-weight="700" fill="#111">NASIL?</text>
  <text x="59" y="128" text-anchor="middle" font-size="16" fill="#111">masal yaz</text>
  <text x="177" y="128" text-anchor="middle" font-size="16" fill="#111">bir tavşan</text>
  <text x="295" y="128" text-anchor="middle" font-size="16" fill="#111">5 yaşındaki</text>
  <text x="295" y="148" text-anchor="middle" font-size="16" fill="#111">kardeşim</text>
  <text x="413" y="128" text-anchor="middle" font-size="16" fill="#111">3 cümle</text>
</svg>'''

SVG["sor_bak_duzelt"] = '''<svg viewBox="0 0 440 210" role="img" aria-label="Sor, bak, düzelt döngüsü">
  <circle cx="220" cy="105" r="72" fill="none" stroke="#0e7490" stroke-width="6" stroke-dasharray="14 10"/>
  <rect x="165" y="8" width="110" height="46" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>
  <text x="220" y="39" text-anchor="middle" font-size="21" font-weight="700" fill="#111">SOR</text>
  <rect x="290" y="140" width="110" height="46" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>
  <text x="345" y="171" text-anchor="middle" font-size="21" font-weight="700" fill="#111">BAK</text>
  <rect x="40" y="140" width="110" height="46" rx="10" fill="#fff" stroke="#111" stroke-width="5"/>
  <text x="95" y="171" text-anchor="middle" font-size="21" font-weight="700" fill="#111">DÜZELT</text>
</svg>'''

SVG["gizli_kalir"] = '''<svg viewBox="0 0 440 210" role="img" aria-label="Komuta kişisel bilgi yazılmaz">
  <rect x="40" y="30" width="360" height="150" rx="14" fill="none" stroke="#111" stroke-width="7"/>
  <text x="70" y="78" font-size="21" fill="#111">Adım: ……</text>
  <text x="70" y="114" font-size="21" fill="#111">Okulum: ……</text>
  <text x="70" y="150" font-size="21" fill="#111">Şifrem: ……</text>
  <line x1="60" y1="170" x2="380" y2="45" stroke="#dc2626" stroke-width="9"/>
  <text x="220" y="204" text-anchor="middle" font-size="19" fill="#dc2626">Bunlar komuta yazılmaz.</text>
</svg>'''

# ---------------------------------------------------------------- 16 SVG

SVG["emin_konusan"] = '''<svg viewBox="0 0 450 220" role="img" aria-label="Emin konuşan ama yanlış söyleyen asistan">
  <rect x="30" y="80" width="90" height="80" rx="10" fill="none" stroke="#111" stroke-width="7"/>
  <circle cx="60" cy="112" r="7" fill="#111"/><circle cx="90" cy="112" r="7" fill="#111"/>
  <path d="M 58 135 q 17 14 34 0" fill="none" stroke="#111" stroke-width="5"/>
  <path d="M 140 40 h 285 v 90 h -230 l -25 22 v -22 h -30 z" fill="none" stroke="#111" stroke-width="5"/>
  <text x="282" y="78" text-anchor="middle" font-size="19" fill="#111">Penguenler Kuzey</text>
  <text x="282" y="106" text-anchor="middle" font-size="19" fill="#111">Kutbu'nda yaşar. Kesin!</text>
  <line x1="250" y1="160" x2="290" y2="205" stroke="#dc2626" stroke-width="8"/>
  <line x1="290" y1="160" x2="250" y2="205" stroke="#dc2626" stroke-width="8"/>
</svg>'''

SVG["bilmeden_cevap"] = '''<svg viewBox="0 0 450 200" role="img" aria-label="Bilmediğinde de cevap uydurabilir">
  <rect x="20" y="60" width="120" height="70" fill="none" stroke="#111" stroke-width="6"/>
  <text x="80" y="104" text-anchor="middle" font-size="36" font-weight="700" fill="#111">?</text>
  <text x="80" y="160" text-anchor="middle" font-size="17" fill="#111">bilmiyor</text>
  <path d="M 155 95 l 40 0" stroke="#111" stroke-width="7"/><path d="M 195 85 l 14 10 l -14 10 z" fill="#111"/>
  <rect x="225" y="45" width="205" height="100" fill="none" stroke="#dc2626" stroke-width="6"/>
  <text x="327" y="88" text-anchor="middle" font-size="18" fill="#111">yine de güzel</text>
  <text x="327" y="114" text-anchor="middle" font-size="18" fill="#111">bir cümle kurar</text>
  <text x="327" y="178" text-anchor="middle" font-size="18" fill="#dc2626">uydurma</text>
</svg>'''

SVG["iki_kaynak"] = '''<svg viewBox="0 0 460 210" role="img" aria-label="Bir bilgiyi iki kaynaktan kontrol etmek">
  <rect x="160" y="15" width="140" height="50" rx="10" fill="none" stroke="#111" stroke-width="5"/>
  <text x="230" y="47" text-anchor="middle" font-size="19" font-weight="700" fill="#111">bilgi</text>
  <path d="M 200 70 L 110 110 M 260 70 L 350 110" stroke="#111" stroke-width="5"/>
  <rect x="40" y="112" width="140" height="62" fill="none" stroke="#111" stroke-width="6"/>
  <line x1="110" y1="112" x2="110" y2="174" stroke="#111" stroke-width="4"/>
  <text x="110" y="198" text-anchor="middle" font-size="17" fill="#111">ders kitabı</text>
  <rect x="280" y="112" width="140" height="62" rx="8" fill="none" stroke="#111" stroke-width="6"/>
  <text x="350" y="150" text-anchor="middle" font-size="16" fill="#111">.gov.tr</text>
  <text x="350" y="198" text-anchor="middle" font-size="17" fill="#111">resmi site</text>
  <path d="M 205 145 l 10 12 l 22 -28" fill="none" stroke="#16a34a" stroke-width="7"/>
</svg>'''

SVG["kaynak_bak"] = '''<svg viewBox="0 0 460 200" role="img" aria-label="Güvenilir ve şüpheli kaynak">
  <rect x="20" y="30" width="420" height="56" fill="none" stroke="#111" stroke-width="5"/>
  <text x="40" y="66" font-size="20" fill="#111">meb.gov.tr · tubitak.gov.tr</text>
  <path d="M 395 52 l 12 14 l 24 -30" fill="none" stroke="#16a34a" stroke-width="8"/>
  <rect x="20" y="114" width="420" height="56" fill="none" stroke="#111" stroke-width="5"/>
  <text x="40" y="150" font-size="20" fill="#111">“Kaynak: Uzay Kedileri, 2019”</text>
  <line x1="395" y1="128" x2="425" y2="158" stroke="#dc2626" stroke-width="8"/>
  <line x1="425" y1="128" x2="395" y2="158" stroke="#dc2626" stroke-width="8"/>
</svg>'''


def _yz_sessions():
    S = {}
    # ------------------------------------------------------------ 13
    S["dijital-13"] = {
        "course": "dijital", "no": 13,
        "title": "Yapay Zekâ ile Resim Üretme",
        "aim": "Resim üreten yapay zekânın yazılı tarife bakarak yeni bir resim yaptığını, "
               "tarif ne kadar açıksa sonucun o kadar isteğe yakın olduğunu ve üretilen "
               "resimde hata olabileceğini fark etmek.",
        "tool": "Resim Makinesi (bu sitede)",
        "tool_name": "Resim Makinesi",
        "tool_open": "Resim Makinesi'ni aç",
        "tool_url": "resim-makinesi.html",
        "backup": "Resim Makinesi bu sitede, internet ve hesap gerekmez. Bilgisayarlar çalışmazsa "
                  "Tarif Oyunu kâğıtla oynanır; makineyi öğretmen tahtadan açar, tarifi sınıf birlikte seçer.",
        "notebook": {
            "kazanim": "Resim üreten yapay zekânın yazılı tarife göre yeni resim yaptığını açıklar. "
                       "Ayrıntılı tarifin sonucu nasıl değiştirdiğini ve üretilen resimde hata olabileceğini fark eder.",
            "etkinlik": "Resim Makinesi'nde kısa ve ayrıntılı tarifler denenip sonuçlar karşılaştırıldı, "
                        "Tarif Oyunu'nda arkadaşın tarifine göre kâğıda resim çizildi.",
        },
        "slides": [
            {"kind": "acilis", "title": "Bu resmi kim çizdi?",
             "lead": "Kimse fırça tutmadı. Biri sadece birkaç kelime yazdı, bilgisayar birkaç saniyede resmi yaptı.",
             "question": "Bilgisayar daha önce hiç görmediği bir resmi nasıl yapabilir?",
             "link": "Geçen hafta yapay zekâyı evimizde aradık; bu hafta onun resim yapan hâliyle tanışıyoruz.",
             "svg": SVG["resim_tarif"]},
            {"kind": "kavram", "no": 1, "name": "Resim Üreten Yapay Zekâ",
             "definition": "Yazdığın tarife bakıp yeni bir resim yapan yapay zekâdır.",
             "examples": ["Milyonlarca resimden kedinin, denizin, gecenin neye benzediğini öğrenmiştir.",
                          "Resmi bir yerden kopyalamaz, öğrendiklerini karıştırıp yenisini yapar."],
             "ask": "Hiç ejderha görmedin; yine de ejderha çizebilir misin? Nasıl?",
             "svg": SVG["yz_ressam"]},
            {"kind": "kavram", "no": 2, "name": "Tarif",
             "definition": "Makineye ne istediğini anlatan cümledir. Ne kadar açıksa resim o kadar yakın olur.",
             "examples": ["“kedi” yazarsan ne çıkacağı belli değil.",
                          "“gece, çatıda oturan turuncu bir kedi, çizgi film gibi” yazarsan istediğine yaklaşırsın."],
             "ask": "Pastacıya sadece “pasta” dersen hangi pastayı yapar?",
             "svg": SVG["az_cok_tarif"]},
            {"kind": "kavram", "no": 3, "name": "Söylemediğini Makine Seçer",
             "definition": "Tarifte eksik bıraktığın yerleri makine kendi tahminiyle doldurur.",
             "examples": ["Rengini söylemezsen kedinin rengini o seçer.",
                          "Aynı kısa tarif her seferinde başka bir resim verebilir."],
             "ask": "Yeri söylemezsek kedi nerede durur sence?",
             "svg": SVG["kendi_secer"]},
            {"kind": "kavram", "no": 4, "name": "Dikkatli Bak",
             "definition": "Üretilen resimde hata olabilir; gerçek bir fotoğraf gibi görünse bile.",
             "examples": ["Elde altı parmak, saatte karışık rakamlar, okunmayan yazılar.",
                          "Üretilmiş bir resmi “gerçek fotoğraf” diye paylaşmayız."],
             "ask": "Bir resmin üretildiğini nereden anlarız?",
             "svg": SVG["alti_parmak"]},
            {"kind": "video", "title": "Ela'nın Tarifi",
             "note": "İzlerken bakın: Ela tarifine neler ekledi?",
             "ask": "İlk resim neden Ela'nın istediği gibi olmadı?"},
            {"kind": "gorev", "no": 1, "title": "Resim Makinesi",
             "steps": ["Öğretmeninin açtığı Resim Makinesi sayfasına gir.",
                       "Önce sadece NE kutusundan bir şey seç, “Resmi yap”a bas.",
                       "“Yeniden yap”a iki kez bas: resim her seferinde değişti mi?",
                       "Şimdi dört kutunun hepsinden seç: ne, nerede, ne zaman, nasıl.",
                       "İki resmi karşılaştır, farkı kâğıdına tek cümleyle yaz."],
             "svg": None,
             "note": "Makine bu sitenin içinde çalışır. Hesap açılmaz, ad yazılmaz."},
            {"kind": "gorev", "no": 2, "title": "Tarif Oyunu (kâğıtta)",
             "steps": ["Sıra arkadaşınla sırt sırta otur.",
                       "Biriniz makine olsun, biriniz tarif versin.",
                       "Tarifçi önce tek kelime söylesin: “ev”. Makine çizsin.",
                       "Sonra ayrıntılı tarif versin: rengi, yeri, zamanı, nasıl çizileceği.",
                       "İki çizimi tarifçinin aklındakiyle karşılaştırın, sonra yer değiştirin."],
             "svg": None,
             "note": "Çizimin güzel olması gerekmiyor. Önemli olan tarife ne kadar uyduğu."},
            {"kind": "kontrol",
             "items": ["Resim üreten yapay zekânın tarife göre çizdiğini anlattım.",
                       "Kısa ve ayrıntılı tarifle iki resim yaptım.",
                       "Söylemediğim yeri makinenin seçtiğini gördüm.",
                       "Tarif Oyunu'nda hem makine hem tarifçi oldum."],
             "extra": "Erken bitirdiysen: Resim Makinesi'nde arkadaşının resmini gizlice taklit etmeye çalış. "
                      "Onun tarifini sormadan aynı resmi kaç denemede yaptın?"},
            {"kind": "gunluk",
             "question": "Makineden istediğin resmi almak için ne yapmalısın?",
             "closing": "Son söz: makine tarife bakar. Tarif senin, resme dikkatli bakmak da senin işin."},
        ],
        "kahoot": {"title": "Oturum 13 - Yapay Zekâ ile Resim Üretme", "count": 20, "url": "https://create.kahoot.it/creator/cc234573-e6aa-4251-b5a7-0cca9403b854"},
        "video": "assets/dijital-13-video.mp4",
        "video_note": "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
        "yol": "Öğrenci fikrini açık ve ayrıntılı anlatmayı öğrenir. Bu, 2. yılda tasarım "
               "probleminin tarifini yazarken ve eskizini açıklarken işine yarar.",
    }

    # ------------------------------------------------------------ 14
    S["dijital-14"] = {
        "course": "dijital", "no": 14,
        "title": "Yapay Zekâ ile Hikâye Oluşturma",
        "aim": "Metin üreten yapay zekânın sıradaki kelimeyi tahmin ederek yazdığını, "
               "yazdığının bir taslak olduğunu ve hikâyeyi düzeltip tamamlayanın "
               "öğrencinin kendisi olduğunu kavramak.",
        "tool": "Hikâye Makinesi (bu sitede)",
        "tool_name": "Hikâye Makinesi",
        "tool_open": "Hikâye Makinesi'ni aç",
        "tool_url": "hikaye-makinesi.html",
        "backup": "Hikâye Makinesi bu sitede, internet ve hesap gerekmez. Bilgisayarlar çalışmazsa "
                  "öğretmen tahtada bir hikâye ürettirir, sınıf hatayı bulur, herkes kendi sonunu kâğıda yazar.",
        "notebook": {
            "kazanim": "Metin üreten yapay zekânın sıradaki kelimeyi tahmin ederek yazdığını açıklar. "
                       "Makinenin yazdığı taslaktaki hatayı bulur, düzeltir ve hikâyeyi kendi cümleleriyle tamamlar.",
            "etkinlik": "Hikâye Makinesi'nde kahraman, yer, sorun ve son seçilerek hikâye taslağı oluşturuldu, "
                        "taslaktaki hata bulunup düzeltildi, hikâyeye kendi sonu ve başlığı yazıldı.",
        },
        "slides": [
            {"kind": "acilis", "title": "Bir hikâyeyi makine yazabilir mi?",
             "lead": "Telefonda “Bir varmış” yazınca klavye hemen “bir yokmuş” diyor. Peki bütün bir hikâyeyi de yazabilir mi?",
             "question": "Makinenin yazdığı hikâyenin yazarı kim olur?",
             "link": "Geçen hafta makineye tarif verip resim yaptırdık; bu hafta kelimelerle hikâye kuruyoruz.",
             "svg": SVG["kelime_tahmin"]},
            {"kind": "kavram", "no": 1, "name": "Metin Üreten Yapay Zekâ",
             "definition": "Sıradaki kelimeyi tahmin ede ede cümle ve paragraf yazan yapay zekâdır.",
             "examples": ["Telefon klavyesinin kelime önermesinin çok büyüğü gibidir.",
                          "Milyonlarca kitap ve yazıdan hangi kelimenin hangisinden sonra geldiğini öğrenmiştir."],
             "ask": "“Bugün hava çok …” Sence sıradaki kelime ne?",
             "svg": SVG["kelime_tahmin"]},
            {"kind": "kavram", "no": 2, "name": "Hikâyenin Parçaları",
             "definition": "Her hikâyede bir kahraman, bir yer, bir sorun ve bir çözüm vardır.",
             "examples": ["Kahraman: meraklı robot Bip. Yer: uzay istasyonu.",
                          "Sorun: pili bitiyor. Çözüm: güneş paneli buluyor."],
             "ask": "Keloğlan masalının kahramanı, yeri, sorunu ne?",
             "svg": SVG["hikaye_parca"]},
            {"kind": "kavram", "no": 3, "name": "Taslak",
             "definition": "Makinenin yazdığı ilk hâldir. Okunup düzeltilmeden kullanılmaz.",
             "examples": ["Gece yazdığı hikâyede “güneş parlıyordu” diyebilir.",
                          "Kahramanın adını yarıda değiştirebilir, aynı cümleyi iki kez yazabilir."],
             "ask": "Kompozisyonunu yazıp hiç okumadan öğretmene verir misin?",
             "svg": SVG["taslak_kagit"]},
            {"kind": "kavram", "no": 4, "name": "Yazar Sensin",
             "definition": "Fikri seçen, hatayı düzelten ve son kararı veren sensin.",
             "examples": ["Makinenin yazdığını kendin yazmış gibi göstermeyiz; “makineden yardım aldım” deriz.",
                          "En güzel cümle, senin eklediğin cümledir."],
             "ask": "Ödevi makine yazsa, sen ne öğrenmiş olursun?",
             "svg": SVG["yazar_sen"]},
            {"kind": "video", "title": "Ela'nın Hikâyesi",
             "note": "İzlerken bakın: Ela makinenin hikâyesinde neyi düzeltti?",
             "ask": "Ela hikâyeye kendinden ne ekledi?"},
            {"kind": "gorev", "no": 1, "title": "Hikâye Makinesi",
             "steps": ["Öğretmeninin açtığı Hikâye Makinesi sayfasına gir.",
                       "Kahraman, yer, sorun ve son seç.",
                       "“Hikâyeyi yaz”a bas, hikâyeyi sesli oku.",
                       "Makine bir yerde şaşırdı. Hatalı cümleyi bul ve üstüne tıkla.",
                       "Bulamazsan “İpucu” düğmesine bas."],
             "svg": None,
             "note": "Makine bu sitenin içinde çalışır. Hikâyeye gerçek adını yazma."},
            {"kind": "gorev", "no": 2, "title": "Hikâyeni Tamamla",
             "steps": ["Hatalı cümleyi düzelt: kutuda doğrusunu yaz.",
                       "Hikâyenin sonuna kendi cümleni ekle.",
                       "Hikâyene bir başlık koy.",
                       "Bitmiş hikâyeni kâğıdına yaz ya da sesli oku.",
                       "Altına yaz: “Makineden yardım aldım, düzelten ve tamamlayan benim.”"],
             "svg": None,
             "note": "Kayıt tutulmaz; sayfa kapanınca hikâye silinir. Hikâyeyi kâğıda geçiriyoruz."},
            {"kind": "kontrol",
             "items": ["Makinenin sıradaki kelimeyi tahmin ettiğini anlattım.",
                       "Hikâyenin dört parçasını seçtim.",
                       "Taslaktaki hatayı bulup düzelttim.",
                       "Hikâyeye kendi cümlemi ve başlığımı ekledim."],
             "extra": "Erken bitirdiysen: aynı seçimlerle bir hikâye daha yazdır. "
                      "İki hikâye aynı mı çıktı? Bu kez makine nerede şaşırdı?"},
            {"kind": "gunluk",
             "question": "Makinenin yazdığı hikâyeyi neden okuyup düzeltmemiz gerekir?",
             "closing": "Son söz: makine taslak yazar, yazar sensin."},
        ],
        "kahoot": {"title": "Oturum 14 - Yapay Zekâ ile Hikâye Oluşturma", "count": 20, "url": "https://create.kahoot.it/creator/f6ad4bcf-9464-44a2-97d7-b6cdf848c9f2"},
        "video": "assets/dijital-14-video.mp4",
        "video_note": "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
        "yol": "Öğrenci makinenin önerisini olduğu gibi almayıp okur, düzeltir ve kendi fikrini ekler. "
               "Bu alışkanlık 4. yılda projesinin sunumunu ve raporunu yazarken temel olur.",
    }

    # ------------------------------------------------------------ 15
    S["dijital-15"] = {
        "course": "dijital", "no": 15,
        "title": "Yapay Zekâya Doğru Soru Sormak (Prompt)",
        "aim": "Yapay zekâya verilen komutun açık olması gerektiğini, açık komutun dört "
               "parçasını (ne, konu, kimin için, nasıl) ve komuta kişisel bilgi "
               "yazılmayacağını öğrenmek.",
        "tool": "Komut Ustası (bu sitede)",
        "tool_name": "Komut Ustası",
        "tool_open": "Komut Ustası'nı aç",
        "tool_url": "komut-ustasi.html",
        "backup": "Komut Ustası bu sitede, internet ve hesap gerekmez. Bilgisayarlar çalışmazsa "
                  "turlar tahtadan sınıfça oynanır, öğrenciler doğru komutu parmak kaldırarak seçer.",
        "notebook": {
            "kazanim": "Yapay zekâya açık bir komut verir; komuta ne istediğini, konusunu, kimin için "
                       "olduğunu ve nasıl olacağını yazar. Komuta kişisel bilgi yazmaması gerektiğini bilir.",
            "etkinlik": "Komut Ustası oyununda belirsiz ve açık komutlar karşılaştırıldı, dört parçalı "
                        "komut kurucuyla kendi komutları oluşturulup kâğıda yazıldı.",
        },
        "slides": [
            {"kind": "acilis", "title": "Robot aşçıya “Yemek yap” dersen ne olur?",
             "lead": "Robot mutfakta bekliyor. Çorba mı, makarna mı, kaç kişilik, acılı mı? Hiçbirini söylemedin.",
             "question": "Robotun istediğini yapması için ona ne söylemen gerekir?",
             "link": "Geçen haftalarda makineye resim ve hikâye yaptırdık; bu hafta ona nasıl iyi soru sorulacağını öğreniyoruz.",
             "svg": SVG["robot_asci"]},
            {"kind": "kavram", "no": 1, "name": "Komut",
             "definition": "Yapay zekâya ne istediğimizi söyleyen cümledir. İngilizcesi “prompt”tur.",
             "examples": ["“Bana yardım et” bir komuttur ama çok belirsizdir.",
                          "“4. sınıf için kesirleri pizza örneğiyle anlat” açık bir komuttur."],
             "ask": "Annene “bir şey al” dersen ne alır?",
             "svg": SVG["robot_asci"]},
            {"kind": "kavram", "no": 2, "name": "Açık Komutun Dört Parçası",
             "definition": "Ne istiyorum? Konu ne? Kimin için? Nasıl olsun?",
             "examples": ["Ne: masal yaz. Konu: korkak bir tavşan.",
                          "Kimin için: 5 yaşındaki kardeşim. Nasıl: 3 cümle, mutlu sonlu."],
             "ask": "“Şiir yaz” komutuna hangi parçaları ekleyebiliriz?",
             "svg": SVG["dort_parca"]},
            {"kind": "kavram", "no": 3, "name": "Sor, Bak, Düzelt",
             "definition": "İlk cevap beğenmediğin gibi olursa komutu geliştirip yeniden sorarsın.",
             "examples": ["“Daha kısa yaz.” “Daha kolay kelimeler kullan.”",
                          "Resim makinesinde tarifi değiştirdiğimiz gibi."],
             "ask": "Cevap çok uzun geldi. Ne yazarsın?",
             "svg": SVG["sor_bak_duzelt"]},
            {"kind": "kavram", "no": 4, "name": "Komuta Kişisel Bilgi Yazılmaz",
             "definition": "Adını, adresini, okulunu, şifreni ve fotoğrafını komuta yazmayız.",
             "examples": ["“Benim adım Ali, Halkalı'da oturuyorum” yazmaya gerek yok.",
                          "Yazdığın her şey bir yerde saklanabilir; Oturum 6'yı hatırla."],
             "ask": "Hikâyedeki kahramana kendi adın yerine ne ad verebilirsin?",
             "svg": SVG["gizli_kalir"]},
            {"kind": "video", "title": "Ela ve Robot Aşçı",
             "note": "İzlerken sayın: Ela komutuna kaç parça ekledi?",
             "ask": "Ela'nın ilk komutunda ne eksikti?"},
            {"kind": "gorev", "no": 1, "title": "Komut Ustası",
             "steps": ["Öğretmeninin açtığı Komut Ustası sayfasına gir.",
                       "Her turda isteği oku.",
                       "Üç komuttan en açık olanı seç.",
                       "Makinenin üç komuta verdiği cevapları karşılaştır.",
                       "Sekiz turu bitir, puanını kâğıdına yaz."],
             "svg": None,
             "note": "Oyun bu sitenin içinde çalışır. Hesap açılmaz, ad yazılmaz."},
            {"kind": "gorev", "no": 2, "title": "Kendi Komutunu Kur",
             "steps": ["Komut Ustası'nda “Komut Kurucu” bölümüne geç.",
                       "Dört kutudan seç: ne, konu, kimin için, nasıl.",
                       "Yıldızlara bak: dört yıldız olunca komut tamam.",
                       "Komutunu kâğıdına yaz.",
                       "İkinci bir komut kur, bu kez resim için."],
             "svg": None,
             "note": "Komutlara gerçek ad, adres ya da okul adı yazılmaz."},
            {"kind": "kontrol",
             "items": ["Komutun ne olduğunu anlattım.",
                       "Açık komutun dört parçasını sayabiliyorum.",
                       "Komut Ustası'nın sekiz turunu bitirdim.",
                       "İki açık komut kurup kâğıdıma yazdım."],
             "extra": "Erken bitirdiysen: kâğıdına bilerek çok belirsiz bir komut yaz. "
                      "Sıra arkadaşın onu dört parçalı açık komuta çevirsin."},
            {"kind": "gunluk",
             "question": "İyi bir komutta hangi dört parça olur?",
             "closing": "Son söz: açık sor, cevaba bak, gerekirse düzelt. Kişisel bilgin sende kalsın."},
        ],
        "kahoot": {"title": "Oturum 15 - Yapay Zekâya Doğru Soru Sormak", "count": 20, "url": "https://create.kahoot.it/creator/e05868b2-d2c8-4085-b91b-5aa06720cc47"},
        "video": "assets/dijital-15-video.mp4",
        "video_note": "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
        "yol": "Öğrenci ne istediğini parçalara ayırıp açıkça söylemeyi öğrenir. 2. yılda tasarım "
               "problemini “kim, ne, neden” kalıbıyla yazarken aynı beceriyi kullanır.",
    }

    # ------------------------------------------------------------ 16
    S["dijital-16"] = {
        "course": "dijital", "no": 16,
        "title": "Yapay Zekâ Doğru Bilgi Verir mi?",
        "aim": "Yapay zekânın emin görünerek yanlış ya da uydurma bilgi verebileceğini "
               "fark etmek ve bir bilgiyi güvenilir iki kaynaktan kontrol etmeyi uygulamak.",
        "tool": "Doğru mu, Uydurma mı? (bu sitede) ve arama motoru",
        "tool_name": "Doğru mu, Uydurma mı?",
        "tool_open": "Doğru mu, Uydurma mı? oyununu aç",
        "tool_url": "dogru-mu.html",
        "backup": "Oyun bu sitede, internet ve hesap gerekmez. Arama motoru açılmazsa kontrol "
                  "ders kitabından ve sınıftaki sözlük ya da atlastan yapılır.",
        "notebook": {
            "kazanim": "Yapay zekânın emin görünerek yanlış ya da uydurma bilgi verebileceğini fark eder. "
                       "Bir bilgiyi güvenilir iki kaynaktan kontrol eder.",
            "etkinlik": "Doğru mu, Uydurma mı? oyununda asistan cevapları kaynaklarla karşılaştırıldı, "
                        "iki bilgi ders kitabı ve resmi sitelerden kontrol edildi.",
        },
        "slides": [
            {"kind": "acilis", "title": "Asistan “Kesin!” dedi. İnanır mısın?",
             "lead": "Ödev için sordun: Penguenler nerede yaşar? Cevap hemen geldi, çok emin: Kuzey Kutbu.",
             "question": "Emin konuşan biri her zaman doğru mu söyler?",
             "link": "Geçen hafta yapay zekâya doğru soru sormayı öğrendik; bu hafta verdiği cevabı kontrol etmeyi öğreniyoruz.",
             "svg": SVG["emin_konusan"]},
            {"kind": "kavram", "no": 1, "name": "Uydurma Bilgi",
             "definition": "Yapay zekânın emin gibi konuşup yanlış ya da hiç olmayan bir şey söylemesidir.",
             "examples": ["“Penguenler Kuzey Kutbu'nda yaşar.” Yanlış: penguenler Dünya'nın güney yarısında yaşar.",
                          "Hiç yazılmamış bir kitabı kaynak diye gösterebilir."],
             "ask": "Cümle çok güzel kurulmuşsa doğru olduğu anlamına gelir mi?",
             "svg": SVG["emin_konusan"]},
            {"kind": "kavram", "no": 2, "name": "Neden Yanılır?",
             "definition": "Çünkü bilmez, tahmin eder. Bilmediğinde de güzel bir cümle kurar.",
             "examples": ["Sıradaki kelimeyi tahmin eder; doğruluğu kontrol etmez.",
                          "Öğrendiği bilgi eski ya da yanlış olabilir."],
             "ask": "Oturum 11'deki makine hiç görmediği hayvanı neden yanlış bilmişti?",
             "svg": SVG["bilmeden_cevap"]},
            {"kind": "kavram", "no": 3, "name": "İki Kaynaktan Kontrol Et",
             "definition": "Önemli bir bilgiyi en az iki güvenilir yerden doğrularız.",
             "examples": ["Ders kitabı, ansiklopedi, atlas, öğretmen.",
                          "Resmi kurumların siteleri: meb.gov.tr, tubitak.gov.tr."],
             "ask": "Bir bilgiyi iki kaynak farklı söylerse ne yaparsın?",
             "svg": SVG["iki_kaynak"]},
            {"kind": "kavram", "no": 4, "name": "Kaynağına Bak",
             "definition": "Bilginin kimden geldiğine bakarız. Kim yazmış, gerçekten var mı?",
             "examples": ["Sonu .gov.tr ya da .edu.tr olan siteler devlete ve üniversitelere aittir.",
                          "Adını hiç duymadığın bir kitap ya da blog önce kontrol edilir. Oturum 9'u hatırla."],
             "ask": "“Kaynak: Uzay Kedileri, 2019” yazıyorsa ne yaparsın?",
             "svg": SVG["kaynak_bak"]},
            {"kind": "video", "title": "Ela'nın Ödevi",
             "note": "İzlerken bakın: Ela asistanın cevabını nereden kontrol etti?",
             "ask": "Ela kontrol etmeseydi ödevinde ne yazacaktı?"},
            {"kind": "gorev", "no": 1, "title": "Doğru mu, Uydurma mı?",
             "steps": ["Öğretmeninin açtığı Doğru mu, Uydurma mı? sayfasına gir.",
                       "Her kartta asistanın cevabını oku.",
                       "“Doğru” ya da “Uydurma” düğmesine bas.",
                       "Kaynak kutusunu oku: ders kitabı ne diyor?",
                       "Sonunda puanını ve seni en çok şaşırtan kartı kâğıdına yaz."],
             "svg": None,
             "note": "Oyun bu sitenin içinde çalışır. Hesap açılmaz, ad yazılmaz."},
            {"kind": "gorev", "no": 2, "title": "Kontrol Avı",
             "steps": ["Kâğıdına oyundan iki bilgi seç.",
                       "Birinci kaynak: ders kitabında ya da sınıftaki atlasta ara.",
                       "İkinci kaynak: öğretmeninle arama motorunda ara, sonu .gov.tr olan siteyi aç.",
                       "İki kaynak aynı şeyi söylüyor mu? Yanına tik ya da çarpı koy.",
                       "Kaynakların adını bilginin yanına yaz."],
             "svg": None,
             "note": "Arama öğretmenle birlikte yapılır; “Sponsorlu” yazanlar geçilir. Hiçbir yere ad yazılmaz."},
            {"kind": "kontrol",
             "items": ["Yapay zekânın neden yanılabileceğini anlattım.",
                       "Doğru mu, Uydurma mı? oyununu bitirdim.",
                       "İki bilgiyi iki kaynaktan kontrol ettim.",
                       "Kaynakların adını kâğıdıma yazdım."],
             "extra": "Erken bitirdiysen: kâğıdına emin görünen ama uydurma bir cümle yaz. "
                      "Sıra arkadaşın hangi kaynaktan kontrol edeceğini söylesin."},
            {"kind": "gunluk",
             "question": "Yapay zekâdan aldığın bir bilgiyi ödevine yazmadan önce ne yaparsın?",
             "closing": "Son söz: yapay zekâ cevap verir, doğruluğunu biz kontrol ederiz. İki kaynak, bir karar."},
        ],
        "kahoot": {"title": "Oturum 16 - Yapay Zekâ Doğru Bilgi Verir mi?", "count": 20, "url": "https://create.kahoot.it/creator/aee5ce74-c3fd-4d86-adda-fcbcca34ba0d"},
        "video": "assets/dijital-16-video.mp4",
        "video_note": "45 saniye, sessiz, altyazılı. Altyazıları sen ya da gönüllü bir öğrenci sesli okur.",
        "yol": "Öğrenci bilgiyi kaynağından kontrol etmeyi alışkanlık hâline getirir. 3. yılda "
               "modelini test edip sonucu kanıtla anlatırken bu alışkanlıktan yararlanır.",
    }
    return S


def _yz_students(_ekran):
    T = {}

    def kutu(x, y, w, h, yazi, sec=False, fs=20):
        renk = "#0e7490" if sec else "#111"
        dolgu = "#e0f7fa" if sec else "none"
        return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{dolgu}" stroke="{renk}" stroke-width="4"/>'
                f'<text x="{x + w / 2}" y="{y + h / 2 + fs * 0.35}" text-anchor="middle" font-size="{fs}" '
                f'font-weight="700" fill="#111">{yazi}</text>')

    def dugme(x, y, w, yazi, renk="#111", dolgu="#fff"):
        return (f'<rect x="{x}" y="{y}" width="{w}" height="50" rx="12" fill="{dolgu}" stroke="{renk}" stroke-width="5"/>'
                f'<text x="{x + w / 2}" y="{y + 33}" text-anchor="middle" font-size="21" font-weight="700" fill="{renk}">{yazi}</text>')

    def kagit(satir=3):
        return ('<svg viewBox="0 0 640 340" role="img" aria-label="Kâğıda yazılan liste">'
                '<rect x="190" y="30" width="260" height="280" fill="none" stroke="#111" stroke-width="6"/>'
                + "".join(f'<text x="215" y="{100 + i * 70}" font-size="26" font-weight="700" fill="#111">{i + 1}.</text>'
                          f'<line x1="250" y1="{102 + i * 70}" x2="425" y2="{102 + i * 70}" stroke="#cfc6b8" stroke-width="4"/>'
                          for i in range(satir))
                + '</svg>')

    # ------------------------------------------------------------ 13
    satirlar = [("NE?", ["kedi", "robot", "roket"]), ("NEREDE?", ["deniz", "uzay", "orman"]),
                ("NE ZAMAN?", ["gündüz", "gece", "akşam"]), ("NASIL?", ["renkli", "kara kalem", "sulu boya"])]

    def secim_ekran(dolu):
        ic = ""
        for i, (b, ops) in enumerate(satirlar):
            y = 74 + i * 52
            ic += f'<text x="92" y="{y + 28}" font-size="17" font-weight="700" fill="#0e7490">{b}</text>'
            for j, o in enumerate(ops):
                ic += kutu(220 + j * 112, y, 102, 40, o, sec=(i < dolu and j == 0), fs=16)
        return ic

    T["dijital-13"] = {
        "title": "Resim Makinesi",
        "intro": "Makineye bir tarif vereceksin, o da sana resim yapacak. Önce kısa bir tarif, sonra "
                 "ayrıntılı bir tarif deneyeceğiz. Hangisi aklındakine daha yakın çıkacak? Takılırsan parmak kaldır.",
        "steps": [
            {"t": "Resim Makinesi'ni aç",
             "d": "Oturum sayfasındaki Öğrenci köşesinden “Resim Makinesi'ni aç” düğmesine bas. Ekranda dört sıra seçenek ve boş bir tuval göreceksin.",
             "stuck": "Sayfa açılmazsa öğretmenine söyle; o tahtadan açar, sınıfça oynarız.",
             "svg": _ekran(secim_ekran(0), "Resim Makinesi")},
            {"t": "Sadece NE sırasından seç",
             "d": "İlk sıradan bir şey seç, örneğin kedi. Diğer sıralara dokunma. Sonra “Resmi yap” düğmesine bas.",
             "stuck": "Yanlış şeye tıkladıysan bir daha tıkla, seçim kalkar.",
             "svg": _ekran(secim_ekran(1), "yalnız NE")},
            {"t": "Tarif kutusunu oku",
             "d": "Tuvalin üstünde makinenin okuduğu tarif yazar. Senin söylemediğin yerleri makine kendisi seçti; turuncu yazanlar onun seçimi.",
             "stuck": "Tarif kutusunu göremezsen sayfayı biraz aşağı kaydır.",
             "svg": _ekran('<rect x="110" y="90" width="420" height="80" rx="12" fill="#fff7ed" stroke="#fb923c" stroke-width="4"/>'
                           '<text x="320" y="122" text-anchor="middle" font-size="21" fill="#111">kedi · <tspan fill="#c2410c">orman</tspan> · '
                           '<tspan fill="#c2410c">gece</tspan> · <tspan fill="#c2410c">renkli</tspan></text>'
                           '<text x="320" y="152" text-anchor="middle" font-size="17" fill="#c2410c">turuncu = makine seçti</text>',
                           "makine seçti")},
            {"t": "“Yeniden yap”a iki kez bas",
             "d": "Aynı tarifle resmi iki kez daha yaptır. Resim her seferinde değişiyor mu? Değişen ne?",
             "stuck": "Düğme tuvalin altında. Göremezsen sayfayı aşağı kaydır.",
             "svg": _ekran(dugme(220, 140, 200, "Yeniden yap"), "aynı tarif, yeni resim")},
            {"t": "Dört sıranın hepsinden seç",
             "d": "Şimdi aklında bir resim düşün. Ne, nerede, ne zaman ve nasıl sıralarının hepsinden seç. “Resmi yap”a bas.",
             "stuck": "Bir sırada seçim yapmayı unuttuysan tarif kutusunda o kısım turuncu yazar.",
             "svg": _ekran(secim_ekran(4), "dört sıra seçildi")},
            {"t": "Yeniden yap: bu kez değişti mi?",
             "d": "“Yeniden yap”a bas. Hepsini sen seçtiğin için resim artık neredeyse aynı kalıyor. Makineye seçecek yer bırakmadın.",
             "stuck": "Yıldızların yeri değişebilir; asıl bak: kedi, yer ve renkler aynı mı?",
             "svg": _ekran(kutu(150, 110, 150, 120, "1. resim") + kutu(340, 110, 150, 120, "2. resim"), "neredeyse aynı")},
            {"t": "Dikkatli bak düğmesi",
             "d": "Tuvalin altındaki “Dikkatli bak” düğmesine bas. Makine bazen küçük hatalar yapar. Resimde bir hata bulabilir misin?",
             "stuck": "İpucu: göz, bacak ve kuyruk sayısına, gökyüzüne bak.",
             "svg": _ekran(dugme(220, 140, 200, "Dikkatli bak", "#dc2626", "#fee2e2"), "hatayı ara")},
            {"t": "Kâğıdına yaz",
             "d": "Kâğıdına iki cümle yaz: Kısa tarifte ne oldu? Ayrıntılı tarifte ne oldu? Örnek: Sadece kedi deyince makine yeri kendisi seçti.",
             "stuck": "Ne yazacağını bilemezsen tarif kutusuna tekrar bak.",
             "svg": kagit(2)},
        ],
    }

    # ------------------------------------------------------------ 14
    def hikaye_ekran(hatali=False):
        ic = ""
        for i in range(5):
            y = 82 + i * 40
            hat = hatali and i == 2
            ic += (f'<rect x="100" y="{y}" width="440" height="30" rx="6" fill="{"#fee2e2" if hat else "#f8fafc"}" '
                   f'stroke="{"#dc2626" if hat else "#cbd5e1"}" stroke-width="3"/>')
            ic += f'<line x1="115" y1="{y + 15}" x2="{500 - (i % 2) * 80}" y2="{y + 15}" stroke="#94a3b8" stroke-width="5"/>'
        return ic

    T["dijital-14"] = {
        "title": "Hikâye Makinesi",
        "intro": "Makineye hikâyenin parçalarını seçip vereceksin, o da sana bir hikâye taslağı yazacak. "
                 "Ama dikkat: makine bir yerde şaşıracak. Hatayı bulup düzelten ve hikâyeyi bitiren sen olacaksın.",
        "steps": [
            {"t": "Hikâye Makinesi'ni aç",
             "d": "Oturum sayfasındaki Öğrenci köşesinden “Hikâye Makinesi'ni aç” düğmesine bas.",
             "stuck": "Sayfa açılmazsa öğretmenine söyle; o tahtadan açar, sınıfça yaparız.",
             "svg": _ekran(kutu(120, 90, 190, 50, "KAHRAMAN") + kutu(330, 90, 190, 50, "YER")
                           + kutu(120, 170, 190, 50, "SORUN") + kutu(330, 170, 190, 50, "SON"), "dört parça")},
            {"t": "Dört parçayı seç",
             "d": "Bir kahraman, bir yer, bir sorun ve bir son seç. Seçtiğin kart mavi olur.",
             "stuck": "Fikrini değiştirirsen başka karta tıkla, seçim değişir.",
             "svg": _ekran(kutu(120, 90, 190, 50, "Robot Bip", True) + kutu(330, 90, 190, 50, "uzay", True)
                           + kutu(120, 170, 190, 50, "pil bitiyor", True) + kutu(330, 170, 190, 50, "mutlu son", True),
                           "seçimler")},
            {"t": "“Hikâyeyi yaz”a bas",
             "d": "Makine kelimeleri tek tek yazar. Bitene kadar bekle, sonra hikâyeyi sesli oku.",
             "stuck": "Yazı çıkmadıysa dört parçanın hepsini seçtiğinden emin ol.",
             "svg": _ekran(hikaye_ekran(), "taslak yazılıyor")},
            {"t": "Hatalı cümleyi bul",
             "d": "Makine bir cümlede şaşırdı: ya ad karıştı, ya zaman yanlış, ya aynı cümle iki kez yazıldı. Hatalı cümlenin üstüne tıkla.",
             "stuck": "Bulamazsan “İpucu” düğmesine bas. Hangi tür hata olduğunu söyler.",
             "svg": _ekran(hikaye_ekran(True), "hatalı cümle")},
            {"t": "Hatayı düzelt",
             "d": "Doğru cümleyi bulunca altında bir kutu açılır. Cümlenin doğrusunu kendi kelimelerinle yaz ve “Düzelttim”e bas.",
             "stuck": "Nasıl düzelteceğini bilemezsen önceki cümleleri tekrar oku: kahramanın adı neydi, gece miydi gündüz mü?",
             "svg": _ekran('<rect x="110" y="110" width="420" height="60" rx="8" fill="#fff" stroke="#0e7490" stroke-width="4"/>'
                           '<text x="130" y="148" font-size="20" fill="#64748b">doğrusunu yaz…</text>'
                           + dugme(220, 200, 200, "Düzelttim", "#16a34a", "#dcfce7"), "düzelt")},
            {"t": "Kendi cümleni ekle",
             "d": "“Benim cümlem” kutusuna hikâyenin sonuna gelecek bir cümle yaz. Makinenin hiç düşünmediği bir şey olsun.",
             "stuck": "Fikir bulamazsan kendine sor: kahraman en son ne hissetti, ne öğrendi?",
             "svg": _ekran('<rect x="110" y="100" width="420" height="90" rx="8" fill="#fff" stroke="#111" stroke-width="4"/>'
                           '<text x="130" y="135" font-size="20" fill="#111">Benim cümlem:</text>'
                           '<line x1="130" y1="168" x2="500" y2="168" stroke="#cbd5e1" stroke-width="4"/>', "senin cümlen")},
            {"t": "Başlık koy",
             "d": "Hikâyene bir başlık yaz. Sonra “Bitmiş hikâyem”e bas; hikâyenin son hâli ekrana gelir.",
             "stuck": "Başlık kısa olsun: üç dört kelime yeter.",
             "svg": _ekran(kutu(170, 110, 300, 60, "Bip'in Güneşi") + dugme(220, 200, 200, "Bitmiş hikâyem"), "başlık")},
            {"t": "Kâğıdına geçir",
             "d": "Bitmiş hikâyeni kâğıdına yaz. En alta şunu ekle: Makineden yardım aldım, düzelten ve tamamlayan benim.",
             "stuck": "Hikâye uzunsa sadece düzelttiğin cümleyi ve kendi cümleni yazman yeterli.",
             "svg": kagit(3)},
        ],
    }

    # ------------------------------------------------------------ 15
    T["dijital-15"] = {
        "title": "Komut Ustası",
        "intro": "Makineden bir şey isteyeceksin. Ama makine ancak açık söylersen istediğini yapar. "
                 "Önce sekiz turda en açık komutu bulacaksın, sonra kendi komutunu kuracaksın.",
        "steps": [
            {"t": "Komut Ustası'nı aç",
             "d": "Oturum sayfasındaki Öğrenci köşesinden “Komut Ustası'nı aç” düğmesine bas. İlk turdaki isteği göreceksin.",
             "stuck": "Sayfa açılmazsa öğretmenine söyle; turları tahtadan sınıfça oynarız.",
             "svg": _ekran('<text x="320" y="110" text-anchor="middle" font-size="22" font-weight="700" fill="#111">İstek: kardeşine uyku masalı</text>'
                           + kutu(120, 140, 400, 40, "masal yaz", fs=18) + kutu(120, 190, 400, 40, "tavşan masalı yaz", fs=18)
                           + kutu(120, 240, 400, 40, "5 yaşına 3 cümlelik tavşan masalı", fs=18), "Tur 1")},
            {"t": "İsteği oku",
             "d": "Her turun başında ne istediğin yazar. Kimin için, ne kadar, nasıl olmasını istediğine dikkat et.",
             "stuck": "Anlamadığın bir kelime olursa öğretmenine ya da arkadaşına sor.",
             "svg": _ekran('<rect x="110" y="100" width="420" height="80" rx="12" fill="#e0f7fa" stroke="#0e7490" stroke-width="4"/>'
                           '<text x="320" y="135" text-anchor="middle" font-size="20" fill="#111">5 yaşındaki kardeşin için</text>'
                           '<text x="320" y="162" text-anchor="middle" font-size="20" fill="#111">kısa bir uyku masalı istiyorsun.</text>', "istek")},
            {"t": "En açık komutu seç",
             "d": "Üç komuttan hangisi isteği en iyi anlatıyor? Ona bas.",
             "stuck": "Dört parçayı ara: ne, konu, kimin için, nasıl. Hangisinde hepsi var?",
             "svg": _ekran(kutu(120, 100, 400, 44, "masal yaz", fs=18) + kutu(120, 156, 400, 44, "tavşan masalı yaz", fs=18)
                           + kutu(120, 212, 400, 44, "5 yaşına 3 cümlelik tavşan masalı", True, 18), "seçim")},
            {"t": "Makinenin cevaplarına bak",
             "d": "Seçtikten sonra makinenin üç komuta verdiği cevaplar çıkar. Belirsiz komuta gelen cevap neden işe yaramadı?",
             "stuck": "Cevapları sırayla oku, yanındaki notu da oku.",
             "svg": _ekran(kutu(110, 90, 130, 150, "?", fs=40) + kutu(255, 90, 130, 150, "uzun", fs=22)
                           + kutu(400, 90, 130, 150, "tam!", True, 24), "üç cevap")},
            {"t": "Parçaları say",
             "d": "Doğru komutun altında renkli etiketler var: NE, KONU, KİMİN İÇİN, NASIL. Bu komutta hangileri var?",
             "stuck": "Etiketleri göremezsen “Sıradaki tur” düğmesine basmadan önce aşağı kaydır.",
             "svg": _ekran(kutu(100, 140, 100, 44, "NE", True, 18) + kutu(210, 140, 110, 44, "KONU", True, 18)
                           + kutu(330, 140, 120, 44, "KİMİN?", True, 18) + kutu(460, 140, 90, 44, "NASIL", True, 18), "dört parça")},
            {"t": "Sekiz turu bitir",
             "d": "“Sıradaki tur”a basarak devam et. Sekiz tur bitince puanın çıkar. Puanını kâğıdına yaz.",
             "stuck": "Yanlış seçersen üzülme; açıklamayı oku, sıradaki turda dene.",
             "svg": _ekran('<text x="320" y="170" text-anchor="middle" font-size="64" font-weight="800" fill="#0e7490">7 / 8</text>', "puan")},
            {"t": "Komut Kurucu'ya geç",
             "d": "Puanının altında “Komut Kurucu” düğmesi var. Dört sıradan birer seçim yap. Her parça bir yıldız yakar.",
             "stuck": "Bir sırayı boş bırakırsan o yıldız yanmaz ve makine o kısmı kendisi seçer.",
             "svg": _ekran('<text x="320" y="150" text-anchor="middle" font-size="54" fill="#f59e0b">★ ★ ★ ☆</text>'
                           '<text x="320" y="210" text-anchor="middle" font-size="20" fill="#111">bir parça eksik</text>', "yıldızlar")},
            {"t": "Komutlarını kâğıdına yaz",
             "d": "Dört yıldızlı komutunu kâğıdına yaz. Sonra bir resim için ikinci bir komut kur ve onu da yaz.",
             "stuck": "Komut kutusundaki cümleyi aynen yazman yeterli.",
             "svg": kagit(2)},
        ],
    }

    # ------------------------------------------------------------ 16
    T["dijital-16"] = {
        "title": "Doğru mu, Uydurma mı?",
        "intro": "Bir asistan sorulara çok emin cevaplar veriyor. Ama hepsi doğru değil. Her cevabı okuyup "
                 "karar vereceksin, sonra kaynağa bakıp kontrol edeceksin.",
        "steps": [
            {"t": "Oyunu aç",
             "d": "Oturum sayfasındaki Öğrenci köşesinden “Doğru mu, Uydurma mı? oyununu aç” düğmesine bas.",
             "stuck": "Sayfa açılmazsa öğretmenine söyle; kartları tahtadan sınıfça oynarız.",
             "svg": _ekran('<path d="M 130 90 h 380 v 90 h -320 l -25 22 v -22 h -35 z" fill="none" stroke="#111" stroke-width="5"/>'
                           '<text x="320" y="142" text-anchor="middle" font-size="21" fill="#111">Asistan: “Güneş bir gezegendir.”</text>', "asistan kartı")},
            {"t": "Soruyu ve cevabı oku",
             "d": "Kartın üstünde soru, altında asistanın cevabı var. Cevap çok emin görünebilir; buna kanma.",
             "stuck": "Okuması zor gelirse arkadaşınla sesli okuyun.",
             "svg": _ekran('<text x="320" y="110" text-anchor="middle" font-size="20" fill="#64748b">Soru: Güneş nedir?</text>'
                           '<text x="320" y="160" text-anchor="middle" font-size="22" font-weight="700" fill="#111">“Güneş bir gezegendir. Kesin!”</text>', "oku")},
            {"t": "Karar ver",
             "d": "Doğru olduğunu düşünüyorsan “Doğru”, yanlış ya da uydurulmuş olduğunu düşünüyorsan “Uydurma” düğmesine bas.",
             "stuck": "Emin değilsen kendine sor: bunu ders kitabında okudum mu?",
             "svg": _ekran(dugme(140, 140, 170, "Doğru", "#16a34a", "#dcfce7") + dugme(330, 140, 170, "Uydurma", "#dc2626", "#fee2e2"), "karar")},
            {"t": "Kaynak kutusunu oku",
             "d": "Düğmeye bastıktan sonra kaynak kutusu açılır. Ders kitabının ya da atlasın ne dediğini oku.",
             "stuck": "Kaynak kutusu düğmelerin hemen altında çıkar.",
             "svg": _ekran('<rect x="110" y="90" width="420" height="110" rx="12" fill="#e0f7fa" stroke="#0e7490" stroke-width="4"/>'
                           '<text x="320" y="128" text-anchor="middle" font-size="19" font-weight="700" fill="#0e7490">Fen Bilimleri kitabı:</text>'
                           '<text x="320" y="164" text-anchor="middle" font-size="20" fill="#111">Güneş bir yıldızdır.</text>', "kaynak")},
            {"t": "Uydurma kaynağa dikkat",
             "d": "Bazı kartlarda asistan bir kaynak da gösterir. O kaynak gerçekten var mı? Adını hiç duymadığın kaynağa hemen inanma.",
             "stuck": "Gerçek kaynaklar: ders kitabı, ansiklopedi, sonu .gov.tr olan siteler.",
             "svg": _ekran('<text x="320" y="150" text-anchor="middle" font-size="22" fill="#111">“Kaynak: Uzay Kedileri, 2019”</text>'
                           '<line x1="170" y1="190" x2="470" y2="120" stroke="#dc2626" stroke-width="7"/>', "uydurma kaynak")},
            {"t": "Puanını gör",
             "d": "Bütün kartlar bitince puanın çıkar. Seni en çok şaşırtan kartı ve puanını kâğıdına yaz.",
             "stuck": "Yeniden oynamak istersen “Yeniden oyna”ya bas; kartlar karışır.",
             "svg": _ekran('<text x="320" y="170" text-anchor="middle" font-size="64" font-weight="800" fill="#0e7490">10 / 12</text>', "puan")},
            {"t": "Kontrol Avı: iki kaynak",
             "d": "Oyundan iki bilgi seç. Birini ders kitabında ya da atlasta, birini öğretmeninle arama motorunda kontrol et. Sonu .gov.tr olan siteyi aç.",
             "stuck": "“Sponsorlu” yazanları geç. Arama kutusuna açık yaz: “penguenler nerede yaşar”.",
             "svg": _ekran('<rect x="110" y="100" width="420" height="48" rx="6" fill="none" stroke="#111" stroke-width="5"/>'
                           '<text x="130" y="132" font-size="20" fill="#111">penguenler nerede yaşar</text>'
                           '<text x="320" y="200" text-anchor="middle" font-size="20" fill="#16a34a">… .gov.tr ✓</text>', "arama")},
            {"t": "Kâğıdına yaz",
             "d": "Her bilginin yanına iki kaynağın adını yaz. İki kaynak aynı şeyi söylüyorsa tik, farklıysa çarpı koy.",
             "stuck": "Kaynak adı örnekleri: Fen Bilimleri ders kitabı, atlas, tubitak.gov.tr.",
             "svg": kagit(2)},
        ],
    }
    return T


def register_dijital_yz(SESSIONS, STUDENT, _ekran):
    SESSIONS.update(_yz_sessions())
    STUDENT.update(_yz_students(_ekran))
