# Öğrenilenler

Her madde: ne olur, neden, ne yapılır. Konusunun altına ekle; yanlış çıkanı sil.

## Ekran ve JavaScript

- **Kısa sınıf adı çakışır**: `.yan` sol menünün sınıfıdır; hatalı satıra `yan` denince satır ekrandan kayboldu. Yeni ekranda her sınıfa kendi önekini ver, durum sınıfını (`hatali`, `secili`) `css/site.css` içinde ara. Önekin kendisi de dolu olabilir (`yt-` yarışma takviminindir): önce `grep -rn "yeni-önek-" css js`.
- Telefonda yazı kutusundan çıkınca alt çubuk (`.dok`) geri gelir; kutudan sonra basılan düğmenin yeri kaydığı için dokunuş boşa gider. Tam ekran çalışılan sayfada alt çubuğu kapat (`ekran.html`).
- Emoji eski Windows'ta boş kutu çıkabilir (Unicode 13 ve sonrası: 🪥 🪟 🪨). Çocuk ekranında resimden çiz (`daSimge`, 6.61).
- **Türkçe arama**: `'Işık'.toLocaleLowerCase('tr')` "ışık" verir; "isik" ya da "işık" yazan bulamaz. Aramada harf farkını gözetme (`js/sinif.js` `araDuz`).
- **Yazdırma**: `window.print()` bütün sayfayı basar. Basılacak kısım gövdenin sonuna kopyalanır, kalanı baskıda gizlenir (`js/sinif.js` `kartYazdir`, `.kart-bas`). `css/site.css` genelde A4 yatay basar; dikey için adlandırılmış `@page` kullan.
- **Önizleme kilidi**: başka rolü önizlerken düğmeler kapanır. Yalnız gezinme yapan yeni düğme `onizKilit` istisnasına eklenir (`js/sinif.js`).
- **Açılır menü** `position:fixed` ile konumlanır; sol menünün ve sol kenardaki menü çıkıntısının (`.yan-ac`, 26 px, z 41) altına girmesin; pencere z-index'i 45 ve üstü olur.
- **Kayıt, grup, devam, sınav sayısı** başka sayfada gerekiyorsa `js/idari.js` `daIdariOzet` kullanılır; hesap yeniden yazılmaz. Öğretmenlerin çoğunun site hesabı yoktur: `idari_gruplar` bütün zümreyi, `subeler` yalnız siteyi kullananları gösterir. Ekranda hangisi olduğu yazılır.
- **Panelden eklenen ders** (`ozel…`) `DA_DERS_KURUM`'da yoktur, türü yalnız veritabanındadır. Ders listeleyen yeni yerde `daDersAcik` kullan ve listeyi `daKurumGetir` bittikten sonra çiz; denemeye bu dersi de ekle (`kisiler.sql`'de yoktur).
- **“Kaydedildi” ile “bitti” ayrı şeydir**: takımın içinden yazılan öğrenci kaydediliyor ama takıma girmek için ikinci düğme gerekiyordu; öğretmen işi bitti sandı (6.66). Bir amaç için açılan form işi sonuna kadar yapsın; kalan adım varsa ekranda dursun.
- `position:sticky` bir ızgara (`display:grid`) öğesinde kendi hücresinden çıkamaz; altta duracak çubuk ızgaranın dışına konur.
- **Boş durum**: onay bekleyen kişiye "kurumunu seç" denmesi gibi yanlış yönlendirmeler çıkıyor. "Yok", "bekliyor" ve "yetkin yok" durumlarını ayrı yaz.
- **Yarışma kataloğunu tararken**: yılı sayfadan doğrula (düzenleyen eski sezonun sayfasını yayında tutar), adı kısaltılmış yarışmayı da ara (Fettah'ın "root"u Rokodemi'nin ROOT turnuvasıydı). Final kaydı gibi yalnız geçenleri ilgilendiren günü `son` değil `tes` yaz.
- **Yarışmada kurum koşulu**: Fettah'ın kurumu belediyeye bağlı. Yalnız MEB okulu, özel okul ya da Deneyap üzerinden girilen yarışma `kk: 'okul'`; "öğrenci okulda okuyor olmalı" bunu gerektirmez. Şartname ile yarışma sayfası ayrı şey söyleyebilir (STEAM Club şartnamesi değil, sayfası "yalnızca okul üzerinden" diyor): ikisine de bak. Yalnız bilişim alanı ilgisini çekiyor (`bil: 1`); yeni satıra `bil`, `ucretli`/`bedava` ve `kk` yaz.
- **Yarışma kataloğuna satır** eklenince öğrenciler de görür: `js/yarisma-cocuk.js`'e çocuk diliyle anlatımı yaz. Düzenleyenin sayfasında olmayanı (ödül, dil, ücret) kesin gibi yazma.
- **Öğrenci okumayan yeni personel sayfası**: `yrTemel(...).basla(is, true)` girişi, onay durumunu ve mesajı hazır verir (`js/egitim.js` örnek).

- **Var olan ekranı pencerede açmak**: `daIsPencere(başlık, 'sinif.html?pencere=1&…')` (6.83); sayfa `daGomme()` ile menüsüz çizilir. Pano ve yeni sekme birlikteyse önce eşzamanlı kopyala, sekmeyi bağlantının kendisi açsın; `window.open`'ı `then` içinde çağırma, telefonda engellenir.
- **iframe içinde `#n`**: `cerceve.contentWindow.location.replace('#3')` adresi dış sayfaya göre çözer ve çerçeveyi yanlış sayfaya götürür. Tam adres yaz.
- **Slaytın üstüne konan şey başka ekranda kayar**: slayt yazıları ekran ölçüsüyle (vh/vw, `--olcek`) dizilir. Yeri ekrandan ekrana taşınacaksa çerçeveyi kaynağın ölçüsünde açıp `transform: scale` ile küçült (`js/canli.js` `cizim`).
- SQL'de `least(10000, null)` 10000 döner: sınırlamadan önce `coalesce` yaz.
- **Genel sınıf adı** (`.kapak h1` gibi) başka sayfanın aynı adlı öğesine sızar. Yeni stilde bileşen adıyla sınırla.

- **Saate bağlı iş** (zil, süre): bilgisayarın saati ve saat dilimi yanlış olabilir (Fettah, 2026-12-27). Anı sunucudan zaman damgası olarak al, `simdi` ile farkı ekle; saat açıkken
  değişirse `Date` ile `performance.now` ayrışır (`js/ders-zili.js` `saatKaydi`). Gizli sekmede `setInterval` dakikada bire düşer, Worker düşmez.
- **Ses**: sayfaya dokunulmadan `AudioContext.resume()` hiç dönmez, dokununca geç çalar; izin yoksa çalmayı dene deme (`cal`).
- `daAcik()` false iken (yerel sınıf, 6.51) de sayfa kırılmamalı. Menü rolü eklenince `DA_DOK`, `daMasaustu` ve `daYanCiz` birlikte bakılır; eksik kalan rol menüyü durdurur.
- **Menü bağlantısı `?` ya da `#` taşıyorsa** `esle` ile hangi durumda seçili olduğunu yaz, yoksa iki satır birden seçili görünür (Sınıflarım ile Şube ayarları, 6.71). Sayfa adres değiştirmeden bölüm değiştiriyorsa `DA_YAN.sn` gibi bir durumla bildirir ve `daYanCiz()` çağırır.
- Öğretmen dersi üç yerde arar: sol menü, panel (Dersler) ve Derslerim (`dersplan.html`). Sonuncusu yalnız şubesi olan dersi listeler; yeni ders açınca üçüne de öğretmen rolüyle bak.
- **3 boyutlu tahtayı açan tıklama** ekran kartı olmayan deneme bilgisayarında 6-7 sn sürer; `click` için 30 sn süre ver (varsayılan 7 sn yetmez). Görüntü almak iki tahta yan yana çizilirken 30 sn'yi aşabilir; `foto` 90 sn bekler.
- **Aynı işin bölümleri menüye dağıtılmaz**: şube işleri açılır başlıkta altı satırdı, Fettah hepsini Şube ayarları sayfasına aldırdı (6.71). Yeni şube işi `sekmeListesi`, `SUBE_GRUP`, `MASA_IS` ve `js/site.js` `SUBE_IS`'e yazılır. Şube seçicisi açık işi değiştirmemeli (`subeyiAc`).
- **Menüde tekrar istemez**: sayfanın içinde seçilen şey (şube) menüde yeniden sıralanmaz, bir bağlantı menüde bir kez geçer (Fettah, 6.72).
- **Blockly blok listesi** değişince (`updateToolbox`) genişliği değişir, `ws.scroll(16, 8)` ilk bloğu listenin altında bırakır. Kaydırmayı ekrandaki konumdan hesapla (`js/tuval.js` `hizala`).

- **Ders sayfası girişle açılır** (6.69): ders sayfasını deneyen betikte `ac(0)` boş kapı görür, `ac(1)` ya da personel kullan. "Giriş var mı" sorusunu `DA.ben` ile değil `daGirisIzi()` ile sor:
  internet kesikken `DA.ben` boş gelir, öğretmenin dersi ortasında kapanır.

- **Scratch çerçevesi** (6.85): `ciz()` sayfayı yeniden kurunca iframe de baştan yüklenir. Çerçevede işi olan düğme önce `sc3Yakala` ile dosyayı alır. `PROJECT_LOADED` yalnız `api.ac` dışından gelirse
  öğrenci başka proje açmıştır; bağ koparılmazsa boş proje eskisinin üstüne yazılır. Yükleme sırasında da düzenleyici boştur: `api.mesgul()`e bakmadan dosya alma (deneme yalnız makine yavaşken yakaladı).

- **Metin kutusunda `change`** odak çıkınca da gelir: liste hem `input` hem `change` ile çizilirse açılan satır ilk tıklamada kapanır. Aramayı yalnız `input` ile çiz (`js/uygunluk.js`).

## Veritabanı

- **Yavaşlıkta önce çağrı sayısı**: `set track_functions='all'` ile `pg_stat_user_functions` hangi küçük işlevin kaç kez çağrıldığını gösterir. `sql` dilindeki `security definer` işlev her çağrıda yeniden planlanır; sık çağrılan `plpgsql` yazılır (6.91).
- **Okunamayan liste boş liste değildir**: `catch` içinde `[]` yazmak "kayıt yok" demektir. Kurum listesi böyle boş sayılınca doğru sınıf kodu da reddedildi, meşgul sunucuda oturum silinince sınıf yeniden giriş yaptı (6.92). Meşgul sunucu (5xx, 57014, bağlantı yok) ile gerçek reddi ayır.
- **Yeni sayaç** `daSaat` ile kurulur, yeni okuma işlevi toplu listeye eklenir (6.92); her sayfa başına tek istek 1000 kişide saniyede onlarca istek demektir.
- Canlıda `pg_stat_statements` `min_exec_time` küçük, ortalama büyükse sorgu pahalı değil, sunucu meşguldür.
- **Tatil hafta sonunu da kapsasın**: MEB tatili pazartesi-cuma yazar; cumartesi ve pazar şubeleri için `bitis` pazar girilir, yoksa o hafta ders sayılır (99). “Hafta kaymamış” şikâyetinde önce şubenin ders gününe bak.
- **`yarisma_ogrencim_mi` geniştir**: yalnız şube kurma yetkisi olan başka zümrenin başkanı da öğrencinin adını görür. Öğrencinin kendi beyanı gibi daha özel bilgide `subeyi_gorur_mu` kullan (93).
- Tek işlemde art arda yazılan satırlarda `now()` aynıdır; “en yenisi geçerli” diyen kural `clock_timestamp()` ister.

- "Panelde N geride" şikâyetinde önce canlıda `takvim_durumu`'nu öğretmen olarak (`set local role authenticated` + `request.jwt.claims`, `begin read only`) çağır; `guncel_no` ile `haftalar[].durum = islendi` karşılaştır. `subeler`'de değişiklik kaydı yok; API günlüğü yalnız son 24 saati tutar.
- **Takvimin konusu sınıfın konusu değildir**: `takvim_durumu` `haftalar[].no` ve `plan_no` yalnız ders haftası sayar. Ekranda "bu hafta hangi konu" gerekiyorsa `daHaftaKonusu` (6.38) ya da `daIlerleyenPlan` (6.11) kullan; `plan_no`'yu yalnız "takvime göre beklenen" diye göster.
- **Dosya yükleyen yeni yer** `sb.storage`'ı doğrudan çağırmaz, `daDosya()` kullanır (6.73); yoksa dosya Drive yerine Supabase'i doldurur.
- **WHERE'siz UPDATE** canlıda "UPDATE requires a WHERE clause" ile reddedilir, yerelde geçer.
- **Eski dosyayı yeniden çalıştırmak** kuralları geri alır: 05'ten sonra 01 ve 04 çalıştırılmaz; 05 çalışırsa ardından 07.
- **Boş olabilen sütunla karşılaştırma**: `if a <> (g.x = b) then raise …` ifadesinde `g.x` boşsa koşul boş döner ve engel sessizce atlanır. Sütun boş olabilir hâle gelince onu kullanan bütün izin denetimlerini `is distinct from` ya da tek yardımcıyla yeniden yaz.
- **Ekranda düğmesi olmayan izin de izindir**: öğretmen `subeler` satırını API'den silebiliyordu, bağlı öğrenci kayıtları da gidiyordu (70 kapattı). "Onaydan geçsin" denince önce `pg_policies` ve tablo izinlerine bak.
- **Kaydı korumak**: `subeler` ve `ogrenciler` silinince onlarca tablo `cascade` ile gider. Silme isteyen yeni iş arşiv satırıyla çözülür (6.63).
- plpgsql denemesinde `f() is not null and not exists(select …)` tek anlık görüntüyle çalışır, `f`'nin yazdığını görmez; çağrıyı ayrı satıra al.
- Denemede `f(x) between a and b` yazan işlevi **iki kez** çağırır; `(select … from (select f(x) v offset 0) q)` yaz. Değişken adı (`o`) sorgudaki tablo takma adıyla aynıysa plpgsql "ambiguous" der; gövdeyi kopyalayıp değişken eklerken `v_` ile başlat.
- Öğrenci oturumunun bitişi tek yerden sınırlanır: `ogrenci_oturumlari` tetikleyicisi (6.70). Yeni bir yol `bitis`i uzatırsa ders sonu yine geçerlidir; `ogr_nabiz`i değiştiren `kalan_sn`, `ders_sn`, `ders` alanlarını korumalı.
- **Şubenin öğretmeni değişince** kayıtların çoğu `sube_id` ile kalır; öğretmene bağlı üçü kopar: program saati, öğretmenin kendi müfredatı, verilen oyun (`oyun_acik_mi` set sahibine bakar). Yeni bir modül kaydı öğretmene bağlarsa `sube_devret`'e (88) eklenir.
- **Tek liste**: öğretmen bilgisi site hesaplarından gelir; modül kendi öğretmen listesini tutmaz.

## Deneme düzeneği

- `kur.sh` ve `gercek.sh` SQL'leri sayı sırasıyla kurar (`sort -V`). Düz ad sırasında 100 ve 101, 12'den önce çalışıyordu; 101 bu yüzden "sütun yok" diye düştü.
- Playwright'ın tarayıcısı inmiyorsa npm'deki `@sparticuz/chromium` paketi Chromium'u kendi içinde getirir; `executablePath` ile verilir, `tarayici.js` olduğu gibi çalışır (Scratch ve WebGL dahil).
- Scratch'e verilecek kukla/dekor dosyası: Scratch 2'den çıkan svg'nin `width/height` değeri çizimden küçük olabilir, yüklenince kesilir (`getBBox` ile bak); dekor tam 480×360 olmalı;
  yazıda `text-anchor` kullanma, düzenleyicide kayar. Kukla adı dosya adıdır, kod o adı arar (6.9.2).
- Playwright `setInputFiles` Türkçe harfli yolu bu makinede sessizce yüklemez; `{name, mimeType, buffer}` ver.
- Scratch'te blok listesindeki ilk öğe ekranın dışında olabilir; bloğu türüyle seç (`.blocklyFlyout .motion_movesteps`). Kuklayı taşımak için `daScratchVM.postSpriteInfo({x})` "değişti" olayını da yollar.

- **Yağmur Ormanı denemesi rastgele kırılabilir** (`duman.js`, PR 119'da art arda iki farklı yerde): yapay zekâ dersinin örnek kartları `Math.random` ile gelir, model bazen dersi bitiremez; "süre doğru akıyor" makinenin yüküne bağlıdır. `orman*.js` değişmediyse işi bir kez yeniden çalıştır. Kırılınca aynı işin sonraki adımları atlanır, onları ayrıca çalıştır. Kalıcı çözüm: denemede `Math.random`'u sabit tohumla ver.
- PR'da `girisli` "kopya başlamadı … Data limit exceeded" derse kusur bizde değildir (paket deposunun indirme sınırı): işi `gh api -X POST …/actions/jobs/NO/rerun` ile yeniden çalıştır.
  PR'da hiç deneme başlamıyorsa dal main ile çakışıyordur; önce main'i birleştir.
- Renk ya da konum ölçmeden önce css geçişinin bitmesini bekle (`document.getAnimations()` içindeki `CSSTransition`ların `finished`ı); sabit süre GitHub'ın yoğun makinesinde yetmez, ara rengi kusur sanır.
- **Kuryeyi Cloudflare bağlantısından yayınlamak**: kod isteğin içinde metin olarak gider; yüklemeden önce SHA-256'sı depodaki dosyayla karşılaştırılır, tutmazsa yüklenmez. Yeniden yayınlarken gizli ayarlar silinmesin diye `keep_bindings: ['secret_text']` ver.
- **PolatCraft'ta oyun saati** kare başına en çok 0,05 sn ilerler; yavaş çizen bilgisayarda gerçek saatten geri kalır. Yaratığın davranışını beklerken 8 sn değil 30 sn ver.
- **Cloudflare kuryesi** (6.73) `miniflare@4` ile denenir; 5. sürümün ayar biçimi başkadır. `dispatchFetch` gövdeye `content-length` koymaz, tarayıcı da garanti etmez: parçanın boyu adresle (`n`) gider.
- **Öğrenci dosyasının içeriği boş olabilir** (80): `icerik_b64` null ise dosya Drive'da şifrelidir. Tablodan ya da işlevden doğrudan okuma; sayfada `daGizliRpc` kullan (6.73.1). `kurye*.js` denemeleri aynı veritabanında aynı anda çalıştırılmaz.
- `innerText` açılır listenin bütün seçeneklerini de verir; uzun listeli bölümde `m(p, seçici, n)` yazının sonunu keser. Listenin dışındaki parçaları ayrı oku (`konu-is-ekran.js` `is`).
- Liste dönen işlevler (`returns setof/table`) tarayıcıya dizi gitmeli; `tarayici.js` bunu `proretset` ile anlar.
- `tarayici.js` her sayfa açılışında `da_rol`'ü yeniden yazar; rol değişimi denenecekse değeri `sessionStorage`'da sakla.
- Yetkili hesap paneli açınca katalog eşitlenir; ilk açılış yavaştır, 2,5 saniye bekle.
- `addInitScript` sayfadaki bütün çerçevelerde çalışır. Scratch'in korumalı çerçevesinde `localStorage` yoktur; betik `origin==='null'` ise hiçbir şey yapmadan dönmeli, yoksa site bozukmuş gibi hata görünür.
- GitHub'daki denemenin yazılı sonucu `gh api .../actions/jobs/NO/logs` ile okunur; ekran görüntüsü eki bazı ortamlarda indirilemez, sonucu yazıya dök.
- Tam yetkili hesap (08) öğretmen rolüyle açılır (6.1); zümre sayfasını denerken aşağıdaki gibi rolü seç. Menü bağlantısının `href`'i tam adrestir: seçicide `[href$="sayfa.html"]` yaz.
- `da_rol`'ü zümre yapmak için sayfa açılmadan `addInitScript` ile değerin `kod`'u `zumre` yapılır; menüde olmayan bağlantı çoğunlukla bundan eksiktir.
- `window.print` ve pano denenirken `addInitScript` ile yerine kendi işlevini koy; baskıyı `page.pdf({ preferCSSPageSize: true })` ile gör.
- Kimlik 09 (başka başkan) kurumsuz olduğundan sayfayı kurum seçme penceresi örter; tıklama denemesini 03 ile yap.
- **Site videoları H.264'tür**, Playwright'ın Chromium'u oynatmaz: videolu denemeyi `chromium.launch({ channel: 'chrome' })` ile aç (GitHub makinesinde Google Chrome hazırdır). Küçük deneme sunucusu parça isteğini (`Range`) karşılamazsa ileri sarma çalışmaz.
- Canlı ders en kolay yerel sınıf programıyla denenir (`scripts/canli-ders.js`): Supabase kopyası istemez, öğretmen `localhost`, öğrenci `127.0.0.2` adresinden girer.
- Storage, sunucu işlevleri ve tabloya doğrudan yazma yerelde denenmez. Bunu PR'da yaz.
- **Realtime** `REALTIME=1` ile gerçek sunucudan denenir. Düzenekteki sahte personel anahtarını Realtime reddeder; kanal oturumsuz ayrı istemciyle açılırsa (`js/canli.js` `kanalAc`) çalışır. `REALTIME` verilmezse yayın bağlantısı kapatılır: `c.route` WebSocket'i yakalamaz, yoksa her deneme sayfası canlı sunucuya bağlanır. `--host-resolver-rules` ile yapılır; `c.routeWebSocket` sayfada kod çalıştırdığı için dokunma sayılır ve ses izni denemesini bozar.
- Menü açılması gibi geçişi sabit süreyle bekleme: sekiz sayfa birden açıkken 500 ms geçiş başlamamış oluyor. Beklenen yere gelene kadar bekle, gelmezse kusur say (`gercek.js` `dursun`).
- Aynı yerel veritabanını kullanan iki deneme aynı anda koşarsa birbirini bozar (şube, ders satırı). Veriyi paylaşanları sırayla çalıştır.
- Playwright'ın `evaluate`'i tarayıcıda kullanıcı dokunması sayılır: ses izni gibi "dokunulmadı" durumu ancak `console` ile okunur (`scripts/ders-zili-tarayici.js`). `SES_IZNI=1` gerçek Chrome kuralını açar.
- Tarayıcı denemesinde `document.hasFocus()` hep doğrudur; "başka pencereye geçti" durumu `hasFocus` ezilip `blur` gönderilerek denenir. `sendBeacon` ezilip yazdığı okunur.

- Yerel sınıf programı (`yerel/`, 6.51) Windows sürümü burada Wine ile denenebilir: `apt-get install wine wine64`, sonra
  `env -i LANG=C.UTF-8 HOME=/root PATH=$PATH WINEPREFIX=<klasör> wine DersAtolyesi.exe`. `env -i` olmadan Wine çöker, `LANG` olmadan "ö"lü kısayol yazılamaz;
  Wine ağ adreslerini vermediği için panelde adres boş görünür.

- mBlock: ide.mblock.cc Playwright'ta açılır, program sayfanın kendi servisleriyle kurulur (`kaynak/robot/mblock/uret.js`). Blok adındaki `cw` mBot2'de sola döner;
  mBot'ta ondalıklı `rastgele sayı` çalışmaz (kod tam sayıya yuvarlar, bekleme bir saniye uzar): `(35 ile 65) * 0.01` yaz. `/ 100` da olmaz, tam bölme 0 verir.
  Yükleme kipi ancak gerçek "Yükle" düğmesiyle seçilirse başlangıç bloğu gri kalmaz.
- Öğrencinin dersi (`da_ogr_ozet`) `portfolyo.html` açılınca saklanır; öğrenci denemesinde önce o sayfaya git.

- Ekran görüntüsü eki inmiyorsa geçici bir dalda (main'e girmez) resimler `tar cf - … | base64 -w 6000 | sed 's/^/@@/'` ile iş günlüğüne yazılır, `@@` satırları günlükten çözülür. Yalnız kendi akışını çalıştırınca bir buçuk dakikada gelir.

- SQL denemesinde `(select count(*) from t where x = islev(...))` işlevi her satır için yeniden çağırır; yan etkili işlevin sonucunu önce `s` tablosuna yaz.
- Öğretmen rolünde öğretmensiz (boş) şubeyi ve öğrencilerini göremez; böyle sayımları `security definer` bir `pg_temp` yardımcısıyla yap, yoksa denetim yanlış "tutmadı" der.
- `subeler.html` yetkili sayfasıdır: tarayıcı denemesinde `da_rol`'ü `zumre` yap (`tarayici.js` öğretmen rolüyle açar, sayfa "Şubeleri kurum yetkilisi açar" der). Denemeyi `Deneme 1`'e bağlama; `duman.js` onu arşivleyip geri alır, kendi şubeni kur ve sil.
- Tetikleyicinin yaptığı ekleme yeniden yayılmasın diye `pg_trigger_depth() > 1` ise dur (73'teki ortak öğrenci listesi).

- **Açılan sorulara cevap**: `tarayici.js` `confirm`/`prompt`'u kendisi onaylar, yazılı cevap gitmez; metin gerekiyorsa sayfada `window.prompt` değiştirilir.

## Yayın

- Supabase `apply_migration` canlıda onay sorusu sorabilir; soru Fettah'ın telefonuna ulaşmadı, üç denemede de zaman aşımı oldu. Fettah "kendin yap" deyince SQL `execute_sql` ile `begin; … commit;` içinde çalıştırıldı; o zaman `schema_migrations`'a kayıt düşmez, MIMARI günlüğüne yazılır.
- Birleştikten sonra dosyaların bir kısmı yeni, bir kısmı eski gelebilir. Yayın sürüyordur; bekle ve hepsini yeniden karşılaştır.
- Main ile çakışan PR'da otomatik deneme hiç başlamaz, eski sonuç kalır. Yeni gönderimde koşu görünmüyorsa önce main'i birleştir.
- Aynı anda birkaç oturum çalışır; SQL numarası ve MIMARI bölüm numarası çakışabilir. Birleştirmeden hemen önce yeniden bak; canlıda uygulanmış SQL adlarına da (`list_migrations`), çünkü başka oturum dosyasını PR birleşmeden uygulamış olabilir.

## Dışarıdan içerik

- Önce lisansa bak. Uyarlanan içerik kendi veri dosyasında ve kendi sayfasında durur (örnek `kaynak/okuldan_*.py`, 6.46); oturum metnine karışırsa bütün oturumun lisansı tartışmalı olur.
- Oturuma ek içerik `SESSIONS`'a yazılırsa katalog ve konu sınavı da değişir; ayrı sayfa bunları bozmaz.
- Çocuk etkinliğinde suç, sağlık ya da yarış içeren tabloda gerçek ad kullanma (sınıfta o adda biri olabilir); "Bulut", "Şimşek" gibi takma ad yaz.
- Satranç bulmacası gibi "tek doğru cevabı olan" içeriği elle ya da ezberden yazma: üretip iki ayrı motorla kanıtla (`kaynak/satranc/`). Kayıtta sıra numarası tutulan içerik canlıdan sonra yeniden sıralanmaz, sona eklenir.
- Cevabı olan soruda resim ya da başlık cevabı söylemesin; bütün oyunları doğru cevaplarla bitiren tarayıcı denemesi yazım ve sıra hatasını yakalar.

## Görünüm

- Karanlık mod css'i derlemede üretilir (`kaynak/koyu.py`, 6.81). JS'te satır içi sabit renk yazma: üretici onu görmez, yazı koyu zeminde kaybolur; `var(--ink)`, `var(--marka-y)` kullan. Yeni sayfayı `KOYU_SAYFA`'ya ekle.
- Taşmayı `scrollWidth` ile ölçmek yetmez: `html, body` yatay taşmayı gizler, sayfa sessizce kesilir ya da küçülür. Her öğenin sağ kenarını ekran genişliğiyle karşılaştır.
- Boş veriyle bakılan ekran sorunsuz görünür. Uzun ders adı, uzun şube adı, çok uyarı ve çok günlü program içeren uydurma veriyle bak.
- Sayfa içi stil (`build.py` `HESAP_CSS`) `site.css`'ten sonra gelir; aynı seçiciyi geçmek için başına `main` yaz.
- Menüye eklenen bağlantı ana sayfada simge olarak kendiliğinden çıkar (`DA_YAN.model`, 6.50); simgeyi `DA_IKON`'a ekle, emoji kullanma.
- Telefonda altta sabit duran yeni kutu alt çubuğun altında kalır: `.dok-var :is(…)` listesine ekle.

- WebGL'li sayfa (PolatCraft, 6.58) robotta yazılımla çizilir, yavaştır: `tarayici.js` ve `gercek.js` bunun için `swiftshader` ile açılır; hız ölçüsü sayılmaz. Scratch ve mBlock ekranı da bu yüzden ağırlaşır; ekran görüntüsünün süre sınırı 30 saniyedir (7 saniye yetmedi).
- WebGL'i `loseContext()` ile bırakmak da `webglcontextlost` olayını yollar. Kendi kapattığımız işaretlenmezse "ekran kartı durdu" sanılıp sayfa yeniden açılır (PolatCraft'tan çıkılamıyordu). Kapanma denemesi 1 saniye sonra bir daha bakmalı; eski deneme hemen yeniden girdiği için yakalamamıştı.
- Aynı işi başka bir oturum da yapıyor olabilir (PolatCraft'ın kapısı iki yerde yazıldı, SQL 66 iki kez kullanıldı): işe başlarken ve PR açmadan önce açık PR'lara ve canlıdaki `list_migrations`'a bak.
- Çok kişinin sürekli veri yolladığı iş Realtime ile yapılmaz (ücretsizde saniyede 100 mesaj, her alıcı ayrı sayılır); saniyede tek toplu RPC yeter (6.58).

- Rastgele kurulan bir görev her kurulumda **bitirilebilir** mi, Node'da çok tohumla ölç. Yağmur Ormanı'nda yapay zekâ dersinin %13'ünde aranan istilacı sahaya hiç gelmiyordu; tek deneme bunu göstermez.
- Kısa sınıf adı (`.top`, `.on`) site biçimleriyle çakışabilir; yeni sayfanın sınıfına ön ek ver (`or-top`).
- **Sayfanın yalnız bir bölümünü yazdırmak** için `visibility` numarası boş sayfa çıkarır. İçerik `body`'nin doğrudan altındaki ayrı bir kâğıda konur, ötekiler baskıda `display:none` olur (6.60, `kagit`). Site baskısı yataydır; dikey isteyen sayfa kendi `@page` satırını yazar.
- **`.ptab` satır başlığı** (`th scope=row`) sitede küçük ve gri görünür; okunacak tabloda 16 px ve koyu yapılır (`css/turnuva.css`).

## Yerel modeller

- Kısa gündem cümlesinde `gemma4:26b-mlx` anlamı kaydırdı: "yaptırarak" → "yaptırıma dayalı", "konuyu öğrenemeyen" → "öğrenme güçlüğü çeken" (tanı adı). Eğitim metninde bu sözcüklere bak.
- Türkçe arama işlevi istenen dört yerel modelden üçü hatalı kod verdi ve hepsi doğruymuş gibi sundu: `'İpek'.toLowerCase()` görünmez bir nokta (U+0307) bırakır, "ipek" bulunmaz; biri de ı ile i'yi eşitlemedi. Yerel modelin kodunu Işık, IŞIK, İpek ile çalıştırıp dene.

## Araştırma

- FIRST/LEGO yarışma belgeleri (assets.education.lego.com, firstinspires.blob.core.windows.net, bilimkahramanlari.org) `curl` ile iner, `pdftotext -layout` ile okunur; çizim ve yerleşim metne gelmez. Bilim Kahramanları alt sayfaları `.php` ile açılır. Görev puanını iki belgeden (kural kitabı ve güncellemeler) karşılaştır; aynı derneğin şartnamesi ile toplantı sunumu çelişebilir, çelişkiyi yaz ve "sor"a koy.
- **Siteyi kaynağından oku**: arama özeti belge ve ücret bilgisinde yanılıyor (Boenstitü "ücretsiz sertifika" diye çıkar, eğitimin sayfasında belge ücretli yazar). Her eğitimin kendi sayfasına bakılır.
- BTK Akademi ve Turkcell sayfaları `curl` ile boş gelir, Playwright ile okunur. Udemy ve IIENSTITU otomatik erişimi engeller; aşmaya çalışma, arama sonucunu kullan ve bunu söyle.

## Rol ve deneme

- `tarayici.js` her sayfaya önce `da_rol` = öğretmen yazar; yönetim ekranı denenecekse `ac`'den sonra `addInitScript` ile rol yeniden yazılır (`scripts/isler.js` `gir`).
- Aynı kişi iki rolde çalışır (zümre başkanı aynı zamanda öğretmen): kişisel liste tutan yeni sayfa iki rolün verisini karıştırmamalı (MIMARI 6.75).

## Öğrenci verisi ve KVKK

- Veli izni, belediyenin öğrenci verisini düzenli olarak yurt dışındaki bir hizmette tutmasına tek başına dayanak olmaz (6698 m. 9/6 ve 9/7; 2026-12-28'de mevzuat metninden okundu). Yeni bir yurt dışı hizmete öğrenci verisi gidecekse önce kurumun dayanağı sorulur (MIMARI 6.74).
- `kisiler.sql`'deki 09 yöneticidir: `subeyi_kurar_mi` ona her şubede doğru döner. "İlgisiz öğretmen" denemesinde bunu hesaba kat.

## Fettah'ın tercihleri

- **Kodlama anlatımı** (2026-12-31): çocuk okumadan dalıyor. Önce değişken ve sahne betikleri; yeni blok soluk değil, yanında “Yeni kod bloğu”; her adımda ne görmesi gerektiği; projenin neden yapıldığı ve ne kattığı yazsın.
- **Not ya da rapor "siteye yerleştir" denince**: önce her maddenin sitede yeri var mı bak (toplantı, iş, program, idari işler); yalnız yeri olmayana sayfa aç. İçindeki adlar depoya değil veritabanına gider (6.78).
- Sık kullanılan düğme bir tıkla ulaşılır, estetik ve kolay anlaşılır olsun; ayarlar panelden değişebilsin.
- Aynı bilgi iki yerde yönetilmesin, tek yerden yönetilsin.
- Öğrencinin silme gibi geri alınması zor işi öğretmen onayından geçsin.
- Rapor önce estetik PDF, sonra sunum olarak alınabilsin.
- Oyunlarda serbest mod kalsın, yanında o haftanın ders konusuna uygun adım adım görev olsun (2026-12-26; ortak parça `js/hafta-konu.js`, MIMARI 6.64). Konusu uymayan haftaya zorlama görev konmaz.
- **Oyun kaydı `localStorage`'a doğrudan yazılmaz** (83, 6.77): oyun `daKayit` kullanır, sayfa `_hesap_sayfa(..., kayit=("da_ad",))` ile kurulur, adı 83'teki `oyun` kuralına eklenir. Fettah tarayıcıda çalışma kalmasını istemiyor.
- **Denemede "şu kadar ms bekle, sonra bak" yazma; sonucu bekle** (`waitForFunction`). PolatCraft'ta kare 50 ms'yi aşınca oyun zamanı yavaşlar; sabit 1,1 sn beklenen basamak denetimi yavaş makinede kaldı (`polatcraft-esya.js`, 2026-12-28).
- Supabase Auth yönlendirme listesi (Redirect URLs) her site adresini ayrı ister; eksik adres hata vermez, kullanıcıyı Site URL'e atar. Sınama: `/auth/v1/verify` geçersiz token ve `redirect_to` ile çağrılır, 303'ün gittiği yere bakılır. Ayar birkaç dakika geç yansıyabilir.

## Veliye gönderim ve PDF
- **WhatsApp bağlantısı** (`wa.me/<numara>?text=`) yalnız telefon numarasıyla açılır; kullanıcı adı ve dosya eki almaz. PDF'i bağlantıyla ver, telefonda `navigator.share({files})` ile ek olur.
- **IP ve tarayıcı** veritabanında `current_setting('request.headers', true)::jsonb` ile okunur (`cf-connecting-ip`, `x-forwarded-for`'un ilki, `user-agent`); `veli_izin_kanit` örneği.
- **PDF tarayıcıda**: `js/tanitim-pdf.js` (pdf-lib + fontkit + DejaVu Sans; standart yazı tipleri Türkçe harfi basmaz). Bu ortamda tarayıcı yoksa `global.PDFLib = require(...)` ile Node'da çalıştırıp `pdftotext`/`pdftoppm` ile bakılır.

## Tahta sunumu ve baskı
- **◀ ▶ işaretleri tablette emoji olur.** Ok, yazı yerine çizimle basılır (`algoritma_tahta.py` `okla`).
- **`@page` bütün sayfaya uygulanır.** `ders.html` kâğıdın CSS'ini de yükler, onun dikey kuralı tahta baskısını bozar; sunum kendi adlı sayfasını kullanır (`@page sunum`).
- **Paralel ekran denemeleri aynı öğrenciyle yazmasın.** İki deneme aynı kâğıda yazınca biri öbürünü bozar; her denemeye ayrı örnek öğrenci.
- **Actions'taki ekran resmi indirilemiyorsa** resimler geçici bir dala konup oradan okunur; dal iş bitince silinir.
- **Deneme veritabanında `jit` kapalıdır** (`kur.sh`), canlıda da kapalı. Açıkken iç içe işlevli küçük sorgu 20 ms yerine 0,5-2,5 sn sürer (`mufredat_kapsam`), yavaş makinede sayfa 12 sn'de açılmaz ve deneme sebepsiz kalır.
- **Sunum metnine sonradan eklenen etiket svg'nin içine girmesin.** `3 x [ … ]` svg yazısında ya da `aria-label`'da geçince çizim bozuldu; `okla` svg'yi atlar, deneme çizimlerin bütün olduğuna bakar.
- **Kâğıtta kart yapıştırmak iki geri alma basamağıdır** (kes, yapıştır); denemede kart yerine dönene kadar geri alınır.

## Kalabalık ve sunucu gücü
- **Sunucuya düzenli soran kod `setInterval` kurmaz**, `daYokla` ya da `daAra` kullanır (6.93). Aralığı sabit olan tek bir soru 1000 kişide bütün sunucuyu doldurur: 10 saniyede bir soru = saniyede 100 istek.
- **Yeniden gönderme**: PGRST003 ve 53xxx'te iş başlamamıştır, kayıt da yeniden gönderilir. Kopan bağlantıda kayıt gönderilmez, yerine ulaşmış olabilir.
- **Olmayan işlev pahalıdır** (404, yerelde 22 ms; olağan soru 0,5 ms): önce SQL, sonra site canlıya alınır.
- **Yük denemesi yalnız kopyada** ve sitenin gerçek `daAg` koduyla yapılır; canlıda yapılmaz, okul kullanıyor.
