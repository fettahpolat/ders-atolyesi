# -*- coding: utf-8 -*-
"""Ek etkinlikler · Dijital Dünya 101 (4. sınıf). Biçim ve lisans: okuldan_data.py (CC BY-NC-SA 4.0)."""
from dd_cizim import Z, K, P

E = {}

E[4] = dict(ad="Görünmeyen fiş: bulut nerede?", kaynak=[("cevre-etkisi", 1)], sure=15, mlz="Tahta, iki renk kalem",
    amac="Video, oyun ve yapay zekâ uzaktaki büyük bilgisayarlarda çalışır. O bilgisayarlar da elektrik ister.",
    adim=["Sor: “Telefondaki video nerede duruyor?” Cevapları tahtaya yaz.",
          "Yolu çizin: ekran, kablo, veri merkezi. Veri merkezi, içinde binlerce bilgisayar olan büyük binadır; hem çalışmak hem soğumak için elektrik harcar.",
          "Tahtayı ikiye böl: “Çevreye yardım eder” ve “Çevreye yük olur”. Her sıra birer örnek söylesin.",
          "Yük olan bir örneği seçin, sınıfça bir çözüm bulun."],
    soru=["Aynı videoyu on kez izlemekle bir kez indirip izlemek arasında ne fark olur?", "Yapay zekâ çevreye nasıl yardım edebilir?"],
    ipucu="Amaç interneti kötülemek değil. “Boşa harcamayalım” sonucuna varmak yeter.",
    r=Z("Videonun yolu", "tv:ekranın", "kablo:kablolar", "sunucu:veri merkezi", "unlem:elektrik ister"),
    oyun=[dict(t="sinifla", b="Yük mü, yardım mı?", soru="Bu durum çevreye yük mü olur, yardım mı eder?", sepet=["Yük olur", "Yardım eder"], kart=[
        ["Aynı resmi eğlence için otuz kez yeniden ürettirmek", 0, "Her üretim uzaktaki bilgisayarları çalıştırır, elektrik harcar."],
        ["Yapay zekânın sınıf boşalınca ısıtmayı kısması", 1, "Boş yer ısınmaz, enerji boşa gitmez."],
        ["İzlemediğin videonun arkada açık kalması", 0, "Kimse bakmasa da veri gelmeye devam eder."],
        ["Orman seslerini dinleyip nadir hayvanları bulan program", 1, "Hayvanların yeri öğrenilir, korumak kolaylaşır."],
        ["Veri merkezinin güneş enerjisiyle çalışması", 1, "Aynı iş daha temiz enerjiyle yapılır."],
        ["Çalışan tableti yenisi çıktı diye değiştirmek", 0, "Yeni cihaz üretmek malzeme ve enerji ister, eskisi atık olur."]])])

E[5] = dict(ad="Dijital kapım kilitli mi?", kaynak=[("gozetim", 1)], sure=10, mlz="Kâğıt ve kalem",
    amac="Kendi alışkanlığımıza bakar, şifreden başka hangi kapıların açık kaldığını buluruz.",
    adim=["Herkes kâğıdına 1’den 8’e kadar yazar. Kâğıt kimseye gösterilmez.",
          "Ekrandaki maddeleri sırayla okuyun. Uyanlar kendi kâğıdına tik koyar.",
          "Tik olmayan maddelerden birini seç: “Bu hafta bunu düzelteceğim.”",
          "Evde bir büyüğünle birlikte düzelt."],
    soru=["Aynı şifre her yerde kullanılırsa biri çalınınca ne olur?", "Kullanıcı adında doğum yılın neden olmamalı?"],
    ipucu="Tik sayısı sorulmaz, kâğıtlar toplanmaz. Kimse utanmasın; amaç bir kapıyı kapatmak.",
    r=K("Kapılar", "kilit:farklı şifre:+", "kisi:takma ad:+", "takvim:doğum yılın:-"),
    oyun=[dict(t="liste", b="Kapı kontrolü", soru="Sana uyanları işaretle. Hiçbir şey kaydedilmez.", madde=[
        "Her hesabımın şifresi farklı.", "Şifremi yalnız ailem biliyor.", "Kullanıcı adımda gerçek adım yok.", "Kullanıcı adımda doğum yılım yok.",
        "Profilimde okulumun adı görünmüyor.", "Konumumu herkese açık paylaşmıyorum.", "Herkese açık kablosuz ağda şifre girmiyorum.", "Arkadaşımın fotoğrafını sormadan paylaşmıyorum."],
        son="Bütün kapılar kapalı! Ayda bir yeniden bak.")])

E[6] = dict(ad="Hak mı, istek mi?", kaynak=[("insan-haklari", 1)], sure=15, mlz="Yere çekilecek bant ya da ip",
    amac="Özel bilgilerimizin gizli kalması bir ayrıcalık değil, hakkımızdır.",
    adim=["Sınıfın ortasına bir çizgi çek. Bir ucu “HAK: herkeste olmalı”, öbür ucu “İSTEK: olsa güzel olur”.",
          "Ekrandaki cümleyi oku. Herkes düşündüğü yere geçsin; kararsız olan ortada durabilir.",
          "Her uçtan bir kişi nedenini söylesin. Fikri değişen yer değiştirebilir.",
          "Son cümle “Mesajlarımın özel kalması” olsun ve “Neden bu bir hak?” diye sor."],
    soru=["Bir oyun senden adres isterse hangi hakkını kullanırsın?", "Hak ile istek arasındaki farkı nasıl anlarsın?"],
    ipucu="Çocukların parasıyla, eviyle ilgili örnek istemeyin. Örnekler hep ekrandan gelsin.",
    r=K("Çizginin iki ucu", "kalkan:hak: herkeste olmalı", "hediye:istek: olsa güzel"),
    oyun=[dict(t="sinifla", b="Çizgide nerede?", soru="Herkeste olması gereken bir hak mı, yoksa bir istek mi?", sepet=["Hak", "İstek"], kart=[
        ["Temiz su içebilmek", 0, "Yaşamak için herkese gerekir."], ["Okula gidebilmek", 0, "Eğitim her çocuğun hakkıdır."],
        ["Son model bir telefon", 1, "Güzel olurdu ama onsuz da yaşanır ve öğrenilir."], ["Mesajlarının izinsiz okunmaması", 0, "Özel hayatın gizliliği bir haktır."],
        ["Her gün pizza yemek", 1, "Beslenmek haktır, her gün pizza ise bir istektir."], ["Fotoğrafının sana sorulmadan paylaşılmaması", 0, "Görüntün sana aittir."],
        ["Oyunda en pahalı kostüm", 1, "Oyunu onsuz da oynarsın."]])])

E[7] = dict(ad="İzlerden kim bu?", kaynak=[("insan-haklari", 3)], sure=15, mlz="Yok",
    amac="Tek tek küçük görünen izler birleşince bir insanı anlatır. Bunu uydurma bir çocukla deneriz.",
    adim=["Tahtada anlat: “Bade diye uydurma bir çocuk var. Onu tanımıyoruz, yalnız izlerini görüyoruz.”",
          "İzleri tek tek açın. Her izden sonra sor: “Şimdi ne biliyoruz?”",
          "Hangi iki iz birleşince tehlikeli oldu? İşaretleyin.",
          "Bade’ye bir öneri yazın: hangi izi silsin, hangisini hiç bırakmasın?"],
    soru=["Bu izleri bir reklamcı görse ne yapardı?", "İzlerden çıkardığımız her şey doğru mu, yoksa yanılmış olabilir miyiz?"],
    ipucu="Kendi hesaplarını örnek verdirmeyin. Yanlış tahmini de kutlayın: makineler de böyle yanılır.",
    r=Z("İzler birleşince", "ayak:küçük iz", "ayak:bir iz daha", "buyutec:tahmin", "kisi:“kim bu?”"),
    oyun=[dict(t="sec", b="İzleri birleştir", soru="Bade uydurma bir çocuk. Bu izlerden en çok ne anlaşılır?", kart=[
        ["Her salı ve perşembe 17.00’de havuzdan fotoğraf paylaşıyor.", ["Haftada iki gün aynı saatte nerede olduğu", "Yüzme bildiği için güvende olduğu", "Hiçbir şey anlaşılmaz"], 0, "Yer ve saat birleşince nerede bulunacağı belli olur."],
        ["Fotoğrafta okul forması ve arkada sokak tabelası var.", ["En sevdiği renk", "Hangi okula gittiği ve yaklaşık yeri", "Kaç kardeşi olduğu"], 1, "Forma ile tabela birleşince okul bulunur."],
        ["“Tatildeyiz, ev bir hafta boş” yazmış.", ["Tatili sevdiği", "Evde kimsenin olmadığı", "Uçaktan korktuğu"], 1, "Boş evi yabancıların bilmesi iyi olmaz. Tatil fotoğrafı dönünce paylaşılır."],
        ["Üç gündür kedi mamalarına bakıyor.", ["Kesin kedisi olduğu", "Kedilerle ilgilendiği", "Veteriner olduğu"], 1, "Belki komşusuna bakıyordur. İzler ipucu verir, kesin bilgi vermez."]],
        son="İzler birleşince çok şey anlatır ama her zaman doğruyu söylemez.")])

E[8] = dict(ad="Sahte ses, gerçek zarar", kaynak=[("nasil-uretir", 3)], sure=15, mlz="Kâğıt",
    amac="Yapay zekâ birinin sesini ya da yüzünü taklit edebilir. Şaka diye yapılan sahte içerik de birini üzebilir.",
    adim=["Durumu oku: “Biri, müdürün sesini taklit edip ‘Yarın okul tatil’ diye ses kaydı yaymış.”",
          "İkili konuşun: Kim zarar görür? (Müdür, veliler, okula gelen çocuk…)",
          "Dört kelimeden kural çıkarın: izin al, açıkça söyle, kontrol et, zarar verme.",
          "Ekrandaki durumlara kendi kurallarınızla karar verin."],
    soru=["“Şaka yaptım” demek zararı siler mi?", "Sana sahte bir kayıt gelirse iletir misin?"],
    ipucu="Sahte içerik yapmayı göstermeyin. Dört Kalkan burada da geçerli: cevap verme, kaydet, engelle, büyüğüne söyle.",
    r=Z("Dört kural", "parmak:izin al", "megafon:açıkça söyle", "buyutec:kontrol et", "kalp:zarar verme"),
    oyun=[dict(t="sec", b="Hangi kural bozuldu?", soru="Durumu oku, en çok hangi kural bozulmuş?", kart=[
        ["Arkadaşının yüzünü komik bir videoya yerleştirip sınıf grubuna atmış.", ["İzin al", "Yazım kuralı", "Sıra bekle"], 0, "Yüz kiminse önce ona sorulur. Üzülüyorsa zarar da vermiş olur."],
        ["Yapay zekâya çizdirdiği resmi “Ben çizdim” diye yarışmaya vermiş.", ["Zarar verme", "Açıkça söyle", "Sessiz ol"], 1, "Kullanmak ayıp değil, saklamak dürüst değil."],
        ["“Yarın okul tatil” kaydını doğru mu bilmeden herkese iletmiş.", ["Kontrol et", "İzin al", "Güzel yaz"], 0, "Önce okulun kendi duyurusuna bakılır."],
        ["Ünlü birinin sahte görüntüsünü reklamda kullanmışlar.", ["İzin al", "Hızlı ol", "Renkli yap"], 0, "Ünlü olsa da görüntüsü onundur. İzleyenler de kandırılır."]])])

E[9] = dict(ad="Gerçek mi, görüş mü, kurgu mu?", kaynak=[("bot", 2)], sure=15, mlz="Üç renk kâğıt (gerçek, görüş, kurgu)",
    amac="İnternette yalan ve doğrudan başka şeyler de var: insanların görüşleri ve uydurma hikâyeler.",
    adim=["Üç kelimeyi anlat. Gerçek: kontrol edilebilir. Görüş: birinin düşüncesi. Kurgu: bilerek uydurulmuş hikâye.",
          "Ekrandaki cümleyi oku, herkes rengini kaldırsın.",
          "Şu olayı anlat: bir yapay zekâ, pizzanın peyniri kaymasın diye tutkal önermiş. Çünkü bir forumda yazılan şakayı gerçek sanmış.",
          "Konuşun: Makine şakayı neden anlamadı?"],
    soru=["Bir görüş yanlış olabilir mi, yoksa yalnız farklı mı olur?", "Yalnız bizim gibi düşünenleri okursak ne kaçırırız?"],
    ipucu="Pizza ve tutkal örneğinde “Tutkal yenmez” cümlesini açıkça söyleyin.",
    r=K("Üç tür bilgi", "buyutec:gerçek: kontrol edilir", "balon:görüş: düşünce", "kitap:kurgu: hikâye"),
    oyun=[dict(t="sinifla", b="Hangisi?", soru="Bu cümle gerçek mi, görüş mü, kurgu mu?", sepet=["Gerçek", "Görüş", "Kurgu"], kart=[
        ["Su, deniz seviyesinde 100 derecede kaynar.", 0, "Ölçülüp kontrol edilebilir."], ["En güzel mevsim sonbahardır.", 1, "Kimine göre yaz güzeldir. Bu bir düşüncedir."],
        ["Ejderha kaleyi alevleriyle korudu.", 2, "Ejderha masal kahramanıdır, hikâye için uydurulmuş."], ["Türkiye’nin başkenti Ankara’dır.", 0, "Kitaptan ve haritadan kontrol edilir."],
        ["Bu film çok sıkıcı.", 1, "Başkası beğenebilir."], ["Konuşan kedi okula tek başına gitti.", 2, "Hikâyede olur, gerçekte olmaz."],
        ["Matematik en zor derstir.", 1, "Herkese göre değişir."]])])

E[10] = dict(ad="Güvenlik denetçileri", kaynak=[("insan-haklari", 4)], sure=15, mlz="Yeşil, sarı, kırmızı kâğıt",
    amac="Bir uygulamayı kullanmadan önce üç renkle denetleriz: güvenli, dikkat, dur.",
    adim=["Dört kişilik gruplar kurun. Her grup “uygulama denetçisi” olsun.",
          "Ekrandaki uygulamayı oku. Grup bir dakika konuşup renk kaldırsın.",
          "Sarı ve kırmızı diyen grup, uygulamanın nasıl düzeleceğini de söylesin.",
          "Kendi kullandığınız bir uygulama için aynı soruları evde büyüğünüzle sorun."],
    soru=["“Herkes kullanıyor” demek güvenli olduğunu gösterir mi?", "Kırmızı bir uygulamayı sarıya çevirmek için ne değişmeli?"],
    ipucu="Sarı için tek doğru yoktur. Gerekçesi sağlam olan grubu destekleyin.",
    r=K("Denetçinin renkleri", "tik:yeşil: güvenli", "unlem:sarı: dikkat", "dur:kırmızı: dur"),
    oyun=[dict(t="sinifla", b="Işığı seç", soru="Bu uygulamaya hangi rengi verirsin?", sepet=["Yeşil", "Sarı", "Kırmızı"], kart=[
        ["Ad ve hesap istemeyen, reklamsız bir çizim uygulaması", 0, "Bilgi istemiyor, para istemiyor."],
        ["Yaptığın hataları hatırlayıp ders çalıştıran bir sohbet botu", 1, "Yararlı ama neleri sakladığını bir büyüğünle öğrenmelisin."],
        ["Üzüldüğünü anlayıp o an sana bir şey satmaya çalışan oyun", 2, "Duygunu kullanıp para harcatmak istiyor."],
        ["Yüzünü değiştirip “Böyle daha güzelsin” diyen filtre", 1, "Eğlenceli olabilir ama kendini beğenmemene yol açabilir. Yüzünün fotoğrafını da alır."],
        ["Yükleyince rehberini ve konumunu isteyen el feneri", 2, "El feneri için bunlara gerek yok."],
        ["Öğretmeninin sınıfta açtığı müze gezisi sitesi", 0, "Öğretmenin önceden bakmış."]])])

E[11] = dict(ad="Altı soruyla sorguya çek", kaynak=[("yz-nedir", 1)], sure=15, mlz="Yok",
    amac="Bir aletin sensörü olması zeki olduğu anlamına gelmez. Doğru soruları sorarak ayırırız.",
    adim=["Altı soruyu tahtaya yaz: Algılıyor mu? Öğreniyor mu? Plan yapıyor mu? Bizimle anlaşıyor mu? İnsanları etkiliyor mu? Zeki mi, yoksa yalnız kural mı uyguluyor?",
          "Bir gönüllü robot süpürge olsun. Sınıf ona altı soruyu sorsun.",
          "Aynısını otomatik kapıyla yapın. Aradaki farkı bulun.",
          "Ekrandaki aletlere bu sorularla karar verin."],
    soru=["Otomatik kapı seni tanıyor mu, yoksa yalnız birinin geldiğini mi biliyor?", "Aynı alet eskiden kural uygularken yeni modelinde öğreniyor olabilir mi?"],
    ipucu="Kısa ölçü: Ölçtüğü sayıyı yalnız bir sınırla karşılaştırıyorsa kuraldır. Örneklerden öğrenip yorumluyorsa yapay zekâdır.",
    r=K("Aynı değil", "zil:sensör: “biri var”", "robot:yapay zekâ: “bu Ela”"),
    oyun=[dict(t="sinifla", b="Kural mı, yapay zekâ mı?", soru="Yalnız kural mı uyguluyor, öğrenip yorumluyor mu?", sepet=["Yalnız kural", "Yapay zekâ"], kart=[
        ["Yaklaşınca açılan market kapısı", 0, "“Biri var mı?” diye bakar, kim olduğunu bilmez."], ["Elini uzatınca sabun veren kutu", 0, "Mesafe azalınca pompa çalışır. Hep aynı kural."],
        ["Süresi dolunca ekmeği atan tost makinesi", 0, "Ekmeğe bakmaz, süreye bakar."], ["Evin haritasını çıkarıp yolunu planlayan süpürge", 1, "Çevresini algılar, harita kurar, plan yapar."],
        ["Duvara çarpınca dönen oyuncak araba", 0, "Tek kuralı var: çarpınca dön."], ["Fotoğrafta kedi ile köpeği ayıran program", 1, "Binlerce örnekten öğrenmiştir."],
        ["Sesini tanıyıp adınla selam veren robot", 1, "Sesini örneklerden öğrenip yorumlar."]])])

E[12] = dict(ad="Okula yarayan bir sınıflandırıcı", kaynak=[("nasil-ogrenir", 1)], sure=20, mlz="Kâğıt; isteğe bağlı: sitedeki “Makineye Öğret” sayfası",
    amac="Yapay zekâyı kullanan değil tasarlayan oluruz: okulda işe yarayacak bir ayırma makinesi planlarız.",
    adim=["Okulda karışan bir şey bulun: atıklar, kayıp eşyalar, kitaplar.",
          "Makine neyi neye ayıracak? İki ya da üç kutu adı yazın. Bunlara etiket denir.",
          "Her etiket için beş farklı örnek çizin: farklı renk, farklı boy, farklı açı.",
          "Başka bir grup sizin örneklerinize bakıp yeni bir eşyayı ayırsın. Şaşırdı mı? Hangi örnek eksik?"],
    soru=["Hep mavi kalemlikle öğretsek kırmızı kalemliği tanır mı?", "Makine yanlış kutuya koyarsa kim düzeltmeli?"],
    ipucu="Örnek olarak yüz fotoğrafı kullanmayın; eşya yeter ve kimsenin görüntüsü kaydedilmez.",
    r=Z("Öğretme sırası", "resim:örnek topla", "yazi:etiketle", "robot:öğret", "tik:dene"),
    oyun=[dict(t="sirala", b="Doğru sıra", soru="Atık ayıran makineyi hangi sırayla kurarsın?", adim=["İşi seç: kâğıt ile plastiği ayırsın", "Her birinden farklı örnekler topla", "Örneklere “kâğıt” ve “plastik” etiketi koy", "Makineye örnekleri göster", "Hiç görmediği bir atıkla dene", "Yanıldıysa eksik örneği ekle"], son="Önce örnek, sonra deneme, sonra düzeltme."),
          dict(t="sec", b="Neden yanıldı?", soru="Makine yanıldı. Sebebi ne olabilir?", kart=[
            ["Bütün kâğıtlar masada, bütün plastikler yerde çekilmiş. Masadaki şişeye “kâğıt” dedi.", ["Şişeyi değil masayı öğrenmiş", "Kamera bozuk", "Şişe çok küçük"], 0, "Arka plan hep aynıysa makine onu ipucu sanır. Beyaz kâğıt önünde çek."],
            ["Yalnız düz kâğıtla öğretilmiş. Buruşuk kâğıdı tanımadı.", ["Kâğıt eskiymiş", "Buruşuk örnek yokmuş", "Makine yorulmuş"], 1, "Örnekler çeşitli olmalı."],
            ["Kâğıttan 50, plastikten 3 örnek verilmiş. Çoğuna “kâğıt” diyor.", ["Örnek sayıları dengesiz", "Plastik görünmez", "Kâğıt daha kolay"], 0, "Az gördüğünü iyi öğrenemez. Sayıları yaklaştır."]])])

E[13] = dict(ad="İki ressam: dene ve sil", kaynak=[("nasil-uretir", 2)], sure=20, mlz="Kâğıt, kurşun kalem, silgi",
    amac="Resim üreten yapay zekâ iki yoldan çalışır. İkisini de elimizle deneriz.",
    adim=["1. yol, dene ve düzelt: Kâğıda üç kutu çiz. İlk kutuya 10 saniyede bir ayakkabı çiz. Arkadaşın tek bir öneri versin. İkinci ve üçüncü kutuda öneriyle yeniden çiz.",
          "2. yol, silerek bul: Bir kutuyu kurşun kalemle hafifçe karala. Karalamaya bak, bir şekil seç. Silgiyle fazlalığı temizleyip şekli ortaya çıkar.",
          "İki sonucu yan yana koyun. Hangisi daha çok sizin fikrinizdi?",
          "Bugünkü Resim Makinesi hangi yola benziyor, konuşun."],
    soru=["Aynı karalamadan herkes neden başka şekil çıkardı?", "Makine “güzel oldu” diye sevinir mi?"],
    ipucu="Güzel çizmek önemli değil. “Kaç denemede tanındı?” diye sorun.",
    r=Z("Silerek bulmak", "satirlar:karalama", "goz:şekli gör", "makas:fazlayı temizle", "yildiz:resim"),
    oyun=[dict(t="sinifla", b="Ayırıyor mu, üretiyor mu?", soru="Yapay zekâ var olanı mı ayırıyor, yeni bir şey mi üretiyor?", sepet=["Ayırıyor ya da tahmin ediyor", "Yeni bir şey üretiyor"], kart=[
        ["Atıkları türüne göre ayırmak", 0, "Var olan şeye bir etiket koyuyor."], ["Tarifinden yeni bir resim yapmak", 1, "Ortaya daha önce olmayan bir resim çıkıyor."],
        ["Yarın yağmur yağar mı söylemek", 0, "Eski ölçümlerden tahmin ediyor."], ["Doğum günü şarkısına söz yazmak", 1, "Yeni sözler kuruyor."],
        ["Fotoğraftaki meyveleri gruplamak", 0, "Meyveler zaten var, yalnız ayırıyor."], ["Uydurma bir yemek tarifi yazmak", 1, "Yeni bir metin üretiyor. Denemeden önce bir büyüğüne sor!"]])])

E[14] = dict(ad="Sıradaki kelime ne?", kaynak=[("bot", 1)], sure=15, mlz="Kâğıt şeritler",
    amac="Sohbet botu bir sonraki kelimeyi tahmin ederek yazar. Biz de aynısını sınıfça yaparız.",
    adim=["Tahtaya “Sabah kalktım, dişimi …” yaz. Herkes aynı anda söylesin.",
          "Şimdi “Sokakta mor bir …” yaz. Cevaplar neden dağıldı?",
          "Zincir hikâye: Her öğrenci önceki kelimelere bakıp yalnız bir kelime eklesin. 20 kelimede dur.",
          "Hikâyeyi okuyun. Anlamlı mı? Kim bütün hikâyeyi önceden planladı? (Hiç kimse.)"],
    soru=["En çok söylenen kelime her zaman doğru kelime midir?", "Bot hikâyeyi yazarken sonunu biliyor mu?"],
    ipucu="Botun üç basamağını söyleyin: çok metin okur, konuşmayı öğrenir, insanlar “iyi, kötü” diyerek düzeltir.",
    r=Z("Kelime kelime", "kitap:çok okur", "soru:tahmin eder", "yazi:bir kelime yazar", "kaydir:yeniden başlar"),
    oyun=[dict(t="sec", b="Tahmin et", soru="Bot olsan hangi kelimeyi seçerdin?", kart=[
        ["Çocuk köpeğini parka …", ["yürüyüşe çıkardı", "buzdolabı", "yarın yeşil"], 0, "“Köpek” ile “park” birlikte çok geçer."],
        ["Yağmur başlayınca şemsiyemi …", ["yedim", "açtım", "uyudum"], 1, "Şemsiye açılır. Bot bunu çok sayıda cümleden öğrenir."],
        ["Bir varmış, bir …", ["elma", "koştu", "yokmuş"], 2, "Kalıp sözleri tahmin etmek en kolayıdır."],
        ["Penguen Ayşe’nin doğum gününde ona … verdi.", ["Tek doğrusu yok", "Yalnız “pasta” olur", "Yalnız “balık” olur"], 0, "Birçok kelime uyar. Bot bu yüzden aynı soruya farklı cevap yazabilir."]])])

E[15] = dict(ad="Gezegenimi tarif et", kaynak=[("nasil-uretir", 1)], sure=20, mlz="Kâğıt, boya kalemi",
    amac="Tarif ne kadar açık olursa karşımızdaki o kadar doğru çizer. Yapay zekâya yazarken de böyledir.",
    adim=["Kendine bir gezegen uydur. Beş özelliğini yaz: rengi, havası, kim yaşar, ne yenir, tehlikesi.",
          "Gezegeni gizlice çiz.",
          "Yalnız beş cümleni arkadaşına oku. O da duyduğunu çizsin.",
          "İki resmi yan yana koyun. Farklı çıkan yer için tarife hangi kelimeyi eklemeliydin?"],
    soru=["“Güzel bir gezegen” desen arkadaşın ne çizerdi?", "Tarifte olmayan yeri arkadaşın neyle doldurdu?"],
    ipucu="Farklı çıkan resim hata değildir; “Tarifte boş kalan yeri çizen doldurur” sonucunu söyletin.",
    r=Z("Tariften resme", "ampul:hayal et", "yazi:beş özellik", "balon:oku", "resim:arkadaşın çizsin"),
    oyun=[dict(t="kur", b="Gezegen kartı", soru="Beş özelliği seç ya da yaz.", cikti="Gezegenim", alan=[
        dict(ad="ADI", yaz="uydurma bir ad"), dict(ad="RENGİ", sec=["mor", "turuncu", "buz mavisi", "çizgili"]), dict(ad="HAVASI", sec=["hep rüzgârlı", "sıcak ve sisli", "dondurucu", "tam ılık"]),
        dict(ad="KİM YAŞAR", yaz="ör. üç gözlü tavşanlar"), dict(ad="TEHLİKESİ", yaz="ör. zıplayan taşlar")],
        kalip=[["Komut", "{0} adında {1} bir gezegen çiz."], ["Ayrıntı", "Havası {2}. Orada {3} yaşıyor."], ["Dikkat", "Resimde şu tehlike de görünsün: {4}."]],
        **{"not": "Bu kartı bir resim komutu gibi arkadaşına oku. Gerçek adını yazma."})])

E[16] = dict(ad="Üç kaynak kuralı", kaynak=[("gercek-hileler", 1)], sure=20, mlz="İnternet ya da ansiklopedi",
    amac="Yapay zekâ emin görünerek yanlış söyleyebilir. Sayfadan çıkıp başka kaynaklara bakarız.",
    adim=["Ekrandaki yapay zekâ cümlesini oku. İçindeki sayı, yer ve kişi adlarının altını çizin.",
          "Sayfadan çık: Yeni sekme aç, aynı bilgiyi başka bir yerde ara.",
          "Üç kaynağa bak. En az ikisi aynı şeyi söylüyorsa not et.",
          "Karşılaştır: Cümlenin hangi parçası doğru, hangisi yanlış? Yanlış yeri düzeltip yeniden yaz."],
    soru=["Bir cümlenin yarısı doğruysa ona güvenir misin?", "Aynı yanlışı kopyalamış üç site “üç kaynak” sayılır mı?"],
    ipucu="Örnek: “İlk uçuş 1905’te Ohio’da 15 dakika sürdü.” Doğrusu: 17 Aralık 1903, Kuzey Karolina, 12 saniye. Uçanlar gerçekten Wright kardeşlerdi.",
    r=Z("Yandan oku", "robot:cümle", "kapat:sayfadan çık", "kitap:üç kaynak", "terazi:karşılaştır"),
    oyun=[dict(t="sec", b="Yanlış parçayı bul", soru="Yapay zekâ böyle dedi. Hangi parça yanlış?", kart=[
        ["“Ay’a ilk ayak basan insanlar 1968’de Apollo 11 ile gitti.”", ["Yıl yanlış: 1969", "Aracın adı yanlış", "Hepsi doğru"], 0, "Apollo 11 Temmuz 1969’da Ay’a indi. Ad doğru, yıl yanlış."],
        ["“Göbeklitepe Şanlıurfa’dadır ve yaklaşık 5.000 yıllıktır.”", ["Yeri yanlış", "Yaşı yanlış: yaklaşık 12.000 yıl", "Hepsi doğru"], 1, "Yeri doğru. Yaşı ise çok daha fazla."],
        ["“Golden Gate Köprüsü 1937’de açıldı.”", ["Yıl yanlış", "Böyle bir köprü yok", "Hepsi doğru"], 2, "Köprü Mayıs 1937’de açıldı. Yapay zekâ bazen doğru söyler; yine de kontrol ederiz."],
        ["“İlk uçağı Wright kardeşler 1905’te uçurdu.”", ["Kişiler yanlış", "Yıl yanlış: 1903", "Hepsi doğru"], 1, "Kişiler doğru, ilk uçuş 1903’te yapıldı."]],
        son="Yanlış cümlelerin çoğunda doğru bir parça vardı. Bizi en çok bu kandırır.")])

E[17] = dict(ad="Beynim ne kadar çalıştı?", kaynak=[("bilissel-caba", 1), ("kart-oyunu", 1)], sure=20, mlz="Tahtaya 1’den 5’e bir çizgi",
    amac="Düşünmek kas gibidir: çalıştırınca güçlenir. Hangi durumda beynimiz çalışıyor, hangisinde makine çalışıyor, ayırırız.",
    adim=["Isınma: Bir gönüllü en sevdiği oyunu 30 saniyede anlatsın. Sonra kitaptan ya da bottan bir anlatım okuyun. Kim daha çok düşündü?",
          "Tahtaya çizgi çek: 1 “Hep ben düşündüm”, 5 “Hep makine düşündü”.",
          "Ekrandaki kartı oku, sınıf bir sayı seçsin, bir kişi nedenini söylesin.",
          "4 ve 5 çıkan bir kartı birlikte 2’ye çevirin: ne eklemeliyiz?"],
    soru=["Yardım almak ne zaman öğretir, ne zaman öğrenmenin yerini alır?", "Hesap makinesini çarpım tablosunu öğrenmeden kullansan ne olurdu?"],
    ipucu="Orta sayılar serbesttir. Ekranda yalnız açık durumlar var; kararsız kalınan kartı tahtada konuşun.",
    r=K("Kim düşünüyor?", "ampul:ben düşündüm:+", "robot:o düşündü:-"),
    oyun=[dict(t="sinifla", b="Kim çalıştı?", soru="Bu durumda daha çok kim düşündü?", sepet=["Benim beynim", "Makine"], kart=[
        ["Paragrafını yazıp sonra bottan öneri istedin, beğendiğini seçtin.", 0, "Yazan ve karar veren sensin."], ["Botun yazdığı paragrafı olduğu gibi yapıştırdın.", 1, "Sen yalnız kopyaladın."],
        ["Zor problemi hesap makinesi olmadan çözdün.", 0, "Uğraştın ve buldun."], ["Kitabı okumak yerine özetini istedin, özeti de kontrol etmedin.", 1, "Ne kitabı düşündün ne de özetin doğru olup olmadığını."],
        ["Videoyu izlerken kendi cümlelerinle not aldın.", 0, "Duyduğunu kendi cümlene çevirmek düşünmektir."], ["Afişin tamamını makineye yaptırdın, hiçbir şey eklemedin.", 1, "Fikir de iş de onun oldu."],
        ["Kendi merak ettiğin soruyla bir deney kurdun.", 0, "Soruyu da denemeyi de sen kurdun."]])])

E[18] = dict(ad="Hep aynı kediler", kaynak=[("yz-nedir", 2), ("nasil-ogrenir", 2)], sure=15, mlz="Kâğıt",
    amac="Makine yalnız gördüğü örnekler kadar bilir. Örnekler tek tipse makine hep aynı yöne yanılır; buna ön yargı denir.",
    adim=["Herkes 20 saniyede bir “ev” çizsin. Çizimleri tahtaya asın.",
          "Bakın: Kaçı üçgen çatılı? Kaçı apartman? Biz çoğunlukla nerede oturuyoruz?",
          "Konuşun: Makine bu çizimlerle öğrense apartmana “ev” der miydi?",
          "Eksik örnekleri tamamlayın: üç farklı ev daha çizin."],
    soru=["Bir kez yanılmak ile hep aynı şeyde yanılmak arasında ne fark var?", "Senin “kahvaltı” örneklerin başka ülkedeki bir çocuğunkine benzer mi?"],
    ipucu="Tek hata ön yargı değildir. Hep aynı grupta tekrar eden hata ön yargıdır.",
    r=K("Örnekler yeterli mi?", "ev:ev:+", "ev:yine aynı ev:-", "okul:apartman nerede?:-"),
    oyun=[dict(t="sinifla", b="Tek hata mı, ön yargı mı?", soru="Bir seferlik hata mı, hep aynı yöne giden ön yargı mı?", sepet=["Bir seferlik hata", "Ön yargı"], kart=[
        ["Program bulanık bir fotoğrafta kediyi yastık sandı.", 0, "Bir kez oldu, fotoğraf da kötüydü."], ["Yalnız beyaz tüylü kedilerle öğrenen program tekir kedileri hep kaçırıyor.", 1, "Hep aynı grupta yanılıyor. Örnekler eksik."],
        ["“Doktor” yazınca hep erkek resmi çıkıyor.", 1, "Her seferinde aynı yöne gidiyor. Oysa kadın doktorlar da var."], ["Sesli asistan gürültüde bir kelimeyi yanlış duydu.", 0, "Gürültü bitince düzelir."],
        ["Yüz tanıma, koyu tenli insanlarda daha çok yanılıyor.", 1, "Öğrenirken bu yüzlerden az görmüştür. Bu, haksızlık doğurur."], ["Hava tahmini bir gün tutmadı.", 0, "Tahminler bazen tutmaz."]])])

E[19] = dict(ad="Kayıp kurabiye: tahmin karar değildir", kaynak=[("gozetim", 2)], sure=20, mlz="Tahta",
    amac="Makine “şüpheli” diye puan verebilir. Puan bir tahmindir; suçlu olduğunu göstermez.",
    adim=["Hikâyeyi anlat: “Sınıfın kurabiyesi kayboldu. Bir program üç uydurma çocuğa şüphe puanı verdi.”",
          "Puanları yaz: Kırmızı şapkalı 80 (kapıya en yakın oturuyor), mavi şapkalı 40 (geçen hafta kurabiye getirmişti), sarı şapkalı 10 (hiçbir bilgi yok).",
          "Oylayın: Kırmızı şapkalı suçlu mu? Sonra yeni bilgiyi söyle: “O saatte bahçedeymiş. Kurabiyeyi nöbetçi öğretmen dolaba kaldırmış.”",
          "Sınıfça üç önlem yazın: Program puan verince insan ne yapmalı?"],
    soru=["Program neden kırmızı şapkalıya yüksek puan verdi?", "Seni haksız yere suçlayan bir makineye kim “dur” demeli?"],
    ipucu="Doğruluk örneği: 1.000 kişide bir yanılan program, bir milyon kişide 1.000 kişiyi yanlış gösterir.",
    r=Z("Doğru sıra", "robot:tahmin", "buyutec:insan araştırır", "balon:çocuğu dinler", "terazi:karar verir"),
    oyun=[dict(t="sec", b="Ne yapmalı?", soru="Program bir tahmin yaptı. En adil davranış hangisi?", kart=[
        ["Program “Bu ödev kopya olabilir” dedi.", ["Hemen sıfır vermek", "Öğrenciyle konuşup taslaklarına bakmak", "Programı sınıfa okutmak"], 1, "Program yanılabilir. Önce öğrenci dinlenir."],
        ["Kamera, markette birini hırsız sandı.", ["Güvenlik görevlisi görüntüyü kendisi kontrol etmeli", "Kişi hemen polise verilmeli", "Fotoğrafı duvara asılmalı"], 0, "İnsan kontrolü olmadan kimse suçlanmaz."],
        ["Program 1.000 yüzde bir kez yanılıyor. Statta 50.000 kişi var.", ["Hiç yanlış çıkmaz", "Yaklaşık 50 kişi yanlış gösterilebilir", "Herkes yanlış çıkar"], 1, "50.000 ÷ 1.000 = 50. Küçük hata, kalabalıkta büyür."],
        ["Program kimin takıma gireceğini seçti ama nedenini söylemiyor.", ["Makinedir, doğrudur", "Nedenini sormak ve yeniden bakmak gerekir", "Takım iptal edilir"], 1, "Nedeni bilinmeyen karara itiraz edilemez. Açıklama istemek haktır."]])])

E[20] = dict(ad="Düşünen kim?", kaynak=[("bot", 4)], sure=15, mlz="Kâğıda üç sütunlu tablo",
    amac="Masalın her adımında kimin düşündüğünü yazar, işimizi dürüstçe anlatırız.",
    adim=["Tabloyu çiz: “Adım”, “Yapay zekâ yapabilir mi?”, “Yapmalı mı?”",
          "Masalın adımlarını alt alta yaz: fikir, kahraman, resim, cümleler, başlık, son okuma.",
          "Her adım için iki soruyu cevapla. İkisi farklı çıkabilir!",
          "Masalının sonuna tek cümle yaz: “Fikir ve cümleler benim, resmi yapay zekâ yaptı.”"],
    soru=["Yapay zekâ yapabiliyor diye ona yaptırmalı mıyız?", "Masalın hangi adımı “ben” kokmalı?"],
    ipucu="Tabloda tek doğru yok. “Neden?” sorusunu cevaplayan grup tamamdır.",
    r=P("Fikir: ben", "Resim: yapay zekâ", "Cümleler: ben", "Son okuma: ben"),
    oyun=[dict(t="kur", b="Masalın künyesi", soru="Her adımda kim düşündü?", cikti="Bu masalı kim yaptı?", alan=[
        dict(ad="FİKİR", sec=["ben", "ben, yapay zekâ önerdi", "yapay zekâ"]), dict(ad="RESİM", sec=["ben çizdim", "tarifini ben yazdım, yapay zekâ çizdi", "yapay zekâ"]),
        dict(ad="CÜMLELER", sec=["ben", "taslağı yapay zekâ yazdı, ben düzelttim", "yapay zekâ"]), dict(ad="SON OKUMA", sec=["ben", "arkadaşımla birlikte"]), dict(ad="EN GURUR DUYDUĞUM YER", yaz="ör. sonunu ben buldum")],
        kalip=[["Fikir", "{0}"], ["Resim", "{1}"], ["Cümleler", "{2}"], ["Son okuma", "{3}"], ["Gurur duyduğum yer", "{4}"]], **{"not": "Bu künyeyi masalının son sayfasına yazabilirsin."})])

E[21] = dict(ad="Öncüler müzesi", kaynak=[("oncu-kadinlar", 1)], sure=25, mlz="Sunum programı ya da kâğıt",
    amac="Yapay zekâyı geliştiren bilim kadınlarını tanır, üç slaytta anlatırız.",
    adim=["Ekrandaki eşleştirmeyle öncüleri tanıyın.",
          "İkili olun, birini seçin. Güvenilir iki kaynaktan şunları bulun: Kim? Ne yaptı? Kime yaradı?",
          "Üç slayt hazırlayın: adı ve alanı, buluşu tek cümleyle, bize faydası.",
          "Slaytları açık bırakıp müze gibi gezin. Her müzede bir soru sorun."],
    soru=["Bu isimleri daha önce neden az duymuş olabiliriz?", "Sen hangi alanda öncü olmak isterdin?"],
    ipucu="Fotoğraf yerine buluşu anlatan bir çizim koydurun; hem kaynak derdi olmaz hem iş akılda kalır.",
    r=Z("Üç slayt", "kisi:kim?", "ampul:ne yaptı?", "ekip:kime yaradı?"),
    oyun=[dict(t="sec", b="Kim ne yaptı?", soru="İpucunu oku, öncüyü bul.", kart=[
        ["Bilgisayarların el yazısını tanıması üzerine çalışan Türk profesör", ["Berrin Yanıkoğlu", "Fei-Fei Li", "Joy Buolamwini"], 0, "El yazısı tanıma ve bilgisayarla görme üzerine çalışır."],
        ["Milyonlarca etiketli resimden oluşan ImageNet’i kuran ekibin öncüsü", ["Ece Kamar", "Fei-Fei Li", "Derya Akkaynak"], 1, "Bu resimler makinelerin görmeyi öğrenmesini hızlandırdı."],
        ["Yüz tanıma programlarının bazı insanlarda daha çok yanıldığını gösteren araştırmacı", ["Joy Buolamwini", "Berrin Yanıkoğlu", "Canan Dağdeviren"], 0, "Yapay zekânın adil olması gerektiğini herkese duyurdu."],
        ["Su altı fotoğraflarının gerçek renklerini geri getiren yöntemi geliştiren Türk bilim insanı", ["Ece Kamar", "Derya Akkaynak", "Fei-Fei Li"], 1, "Yöntemin adı Sea-thru."],
        ["Vücuda takılan esnek sağlık cihazları geliştiren Türk bilim insanı", ["Canan Dağdeviren", "Joy Buolamwini", "Berrin Yanıkoğlu"], 0, "Giyilebilir teknoloji üzerine çalışır."]])])

E[22] = dict(ad="Ön yargıya dur de afişi", kaynak=[("nasil-ogrenir", 2)], sure=25, mlz="Poster aracı ya da kâğıt",
    amac="Yapay zekânın haksızlık yapabileceğini tek bakışta anlatan bir afiş tasarlarız.",
    adim=["18. haftadaki “Hep aynı kediler”i hatırlayın: örnek eksikse makine haksızlık yapar.",
          "Bir durum seçin ve mesajı en fazla beş kelimeye indirin.",
          "Resmi düşünün: Kim dışarıda kalmış? Onu göster.",
          "Afişi üç saniye gösterip kapatın. Arkadaşın mesajı söyleyebildi mi?"],
    soru=["Afişin kimi harekete geçirmeli: çocukları mı, program yapanları mı?", "Mesajı okumadan yalnız resimden anlayan oldu mu?"],
    ipucu="Sorunu anlatan her afişe bir de çözüm ekletin: “Daha çok örnek göster!”",
    r=Z("Afişin üç parçası", "uzgun:kim dışarıda?", "yazi:beş kelime", "ampul:çözüm"),
    oyun=[dict(t="kur", b="Afiş planı", soru="Mesajını kur, sonra çiz.", cikti="Afişim", alan=[
        dict(ad="SORUN", sec=["Program tekir kediyi tanımıyor", "Asistan şivemi anlamıyor", "“Bilim insanı” yazınca hep aynı kişi çıkıyor"]),
        dict(ad="MESAJ (en fazla 5 kelime)", yaz="ör. Beni de öğren!"), dict(ad="RESİM", yaz="ne çizeceksin?"), dict(ad="ÇÖZÜM", sec=["Daha çeşitli örnek göster", "Herkese dene, sonra yayımla", "Yanlışı bildir"])],
        kalip=[["Sorun", "{0}"], ["Büyük yazı", "{1}"], ["Resim", "{2}"], ["Alt yazı", "{3}"]])])

E[23] = dict(ad="Geleceğin öncüsü benim kahramanım", kaynak=[("oncu-kadinlar", 1)], sure=20, mlz="Kitap Tezgâhı (sitede) ya da kâğıt",
    amac="Dijital kitabının kahramanı bir mucit olsun: birinin derdini çözen yeni bir yapay zekâ yapsın.",
    adim=["Çevrende birinin derdini bul: dedenin gözlüğü, kayıp köpek, susuz çiçek.",
          "Kahramanın bu dert için ne yapar? Adı ne, nasıl çalışır?",
          "Buluşun bir de hatası olsun. Kahraman hatayı nasıl fark eder, nasıl düzeltir?",
          "Bunu beş sayfaya böl, Kitap Tezgâhı’nda yaz."],
    soru=["Buluşun kime yardım ediyor, kimi unutmuş olabilir?", "Aynı buluşu başka biri yapsa ne farklı olurdu?"],
    ipucu="Hata sayfası hikâyenin düğümüdür; atlatmayın. “Kusursuz robot” hikâyesi sıkıcı olur.",
    r=Z("Beş sayfanın yolu", "uzgun:dert", "ampul:fikir", "robot:buluş", "unlem:hata", "mutlu:çözüm"),
    oyun=[dict(t="kur", b="Hikâye planı", soru="Beş sayfayı planla.", cikti="Mucidin hikâyesi", alan=[
        dict(ad="KAHRAMAN", yaz="uydurma bir ad"), dict(ad="DERT", yaz="kimin, ne derdi var?"), dict(ad="BULUŞ", yaz="adı ne, ne yapar?"), dict(ad="HATASI", sec=["yalnız sessizde çalışıyor", "bazı insanları tanımıyor", "çok emin konuşup yanılıyor"]), dict(ad="ÇÖZÜM", yaz="nasıl düzeldi?")],
        kalip=[["1. sayfa", "Bir gün {0} şunu fark etti: {1}."], ["2 ve 3. sayfa", "Kolları sıvadı ve şunu yaptı: {2}."], ["4. sayfa", "Ama bir sorun vardı: {3}."], ["5. sayfa", "Sonunda {4}."]])])

E[24] = dict(ad="En heyecanlı anlar", kaynak=[("spor", 5)], sure=20, mlz="Kâğıt; isteğe bağlı kısa bir maç ya da oyun kaydı",
    amac="Maç özetlerini hazırlayan program kurala göre seçer. Biz de kural yazıp kurguyu onunla yaparız.",
    adim=["Üç seçme kuralı yazın. Örnek: “Seyirci bağırıyorsa al”, “Gol varsa al”.",
          "Ekrandaki anlara bakın, yalnız kuralınıza uyanı alın.",
          "Seçtiklerinizi en heyecanlısı sonda olacak biçimde sıralayın.",
          "Kontrol edin: Kuralınız güzel bir anı kaçırdı mı? Dördüncü kuralı ekleyin."],
    soru=["Program, yedek kulübesinde ağlayan oyuncuyu neden kaçırır?", "Senin videonda kural mı, duygu mu seçsin?"],
    ipucu="Gerçek maç görüntüsü yayımlatmayın; kendi çektikleri okul oyunu yeter.",
    r=Z("Kurala göre kurgu", "liste:üç kural", "film:anları tara", "makas:uyanı al", "yildiz:özet"),
    oyun=[dict(t="sinifla", b="Özete girer mi?", soru="Kural: “Gol varsa YA DA seyirci bağırıyorsa al.” Program bu anı alır mı?", sepet=["Alır", "Almaz"], kart=[
        ["Son dakikada gol, herkes ayakta", 0, "İki şart da var."], ["Oyuncu ayakkabısını bağlıyor, sessizlik", 1, "Gol yok, ses yok."],
        ["Kaleci inanılmaz bir top çıkardı, tribün inledi", 0, "Gol yok ama seyirci bağırdı. “Ya da” dediğimiz için alır."], ["İki rakip oyuncu sessizce el sıkıştı", 1, "Kural almaz. Ama biz belki isterdik!"],
        ["Boş tribünde antrenman golü", 0, "Gol var, bu yeter."], ["Yağmur başladı, oyun durdu", 1, "İkisi de yok."]],
        son="El sıkışma güzel bir andı ama kural onu görmedi. İnsan gözü bu yüzden gerekir.")])

E[25] = dict(ad="Öncüyle röportaj", kaynak=[("oncu-kadinlar", 2)], sure=20, mlz="Ses kaydı aracı, 21. haftadaki notlar",
    amac="İki kişilik podcast yaparız: biri sunucu, biri 21. haftada tanıdığımız öncünün yerine konuşan bot.",
    adim=["Bir öncü seçin ve bildiklerinizi kâğıda yazın. Bot yalnız bu kâğıttakileri bilir.",
          "Sunucu beş soru hazırlasın. Bot, cevabı kâğıtta yoksa uydurmasın: “Bunu bilmiyorum” desin.",
          "Kaydın başında açıkça söyleyin: “Bu bir canlandırmadır.”",
          "Dinleyen sınıf saysın: Bot kaç kez uydurdu, kaç kez “Bilmiyorum” dedi?"],
    soru=["“Bilmiyorum” diyen bot sana daha mı güvenilir geldi?", "Gerçek bir insanın yerine konuşurken neden dikkatli olmalıyız?"],
    ipucu="Öncünün ağzından söylemediği görüş uydurtmayın; yalnız çalışması anlatılsın.",
    r=K("İki rol", "mikrofon:sunucu sorar", "robot:bot kâğıttan söyler"),
    oyun=[dict(t="sec", b="Bot ne demeli?", soru="Botun kâğıdında yalnız şunlar yazıyor: “Derya Akkaynak, su altı fotoğraflarının renklerini düzelten bir yöntem geliştirdi.”", kart=[
        ["Sunucu: “Ne geliştirdiniz?”", ["Su altı fotoğraflarının rengini düzelten bir yöntem.", "Uçan araba.", "Bunu bilmiyorum."], 0, "Kâğıtta yazıyor."],
        ["Sunucu: “En sevdiğiniz yemek ne?”", ["Balık, çünkü deniz seviyor.", "Bunu bilmiyorum.", "Pizza."], 1, "Kâğıtta yok. “Deniz seviyor, demek ki balık” demek uydurmaktır."],
        ["Sunucu: “Kaç yaşındasınız?”", ["30", "Herhâlde 40", "Bunu bilmiyorum."], 2, "Kâğıtta yok."]])])

E[26] = dict(ad="Kimse bakmıyorken", kaynak=[("etik-kullanim", 1)], sure=15, mlz="Kâğıt",
    amac="Etik, kimse görmese de doğru olanı yapmaktır. Yapay zekâda karşımıza çıkan beş soruna bakarız.",
    adim=["Sor: “Yerde bir cüzdan buldun, etrafta kimse yok. Ne yaparsın?” Herkes önce kâğıdına yazsın.",
          "Beş sorunu tahtaya yaz: gizlilik, yalan bilgi, nedenini söylememe, ön yargı, kopya.",
          "Ekrandaki örnekleri bu beş sorunla eşleştirin.",
          "En çok sana dokunan sorun için bir cümlelik kural yaz."],
    soru=["Cüzdanı kimse sahiplenmese ne değişir?", "Kopya yaptığını yalnız sen bilsen yine de rahatsız olur musun?"],
    ipucu="Cüzdan cevaplarını okutmayın, isteyen paylaşsın.",
    r=K("Kimse görmese de", "goz:kimse yok:-", "kalp:doğru olan aynı:+"),
    oyun=[dict(t="sec", b="Beş sorun", soru="Bu örnek hangi soruna girer?", kart=[
        ["Konuşan oyuncak, çocukların sesini kaydedip saklıyor.", ["Gizlilik", "Kopya", "Yalan bilgi"], 0, "Çocuğun sesi özel bilgidir."],
        ["Otoyolda yüzen köpek balığı fotoğrafı herkese yayıldı ama sahteydi.", ["Ön yargı", "Yalan bilgi", "Gizlilik"], 1, "Sahte görüntü insanları kandırır."],
        ["Uygulama sana bir video önerdi ama nedenini kimse açıklamıyor.", ["Nedenini söylememe", "Kopya", "Gizlilik"], 0, "Nasıl karar verdiğini bilmek isteriz."],
        ["Yüz tanıma bazı insanları daha çok karıştırıyor.", ["Yalan bilgi", "Ön yargı", "Kopya"], 1, "Herkese aynı doğrulukta çalışmıyor."],
        ["Ödevi yapay zekâ yazdı, altında yalnız öğrencinin adı var.", ["Kopya", "Gizlilik", "Ön yargı"], 0, "Emeği kimin olduğunu saklıyor."]])])

E[27] = dict(ad="Bağlantı tablom", kaynak=[("bot", 3)], sure=15, mlz="Kâğıda dört sütunlu tablo",
    amac="Ekran bazen bizi insanlara yaklaştırır, bazen uzaklaştırır. Bir günümüze bakıp ayırırız.",
    adim=["Tabloyu çiz: “Saat”, “Kiminle?”, “Nasıl? (yüz yüze, yazışma, oyun)”, “Ne hissettim?”",
          "Dünü düşün, üç satır doldur. Ad yazma; “kuzenim”, “arkadaşım” yaz.",
          "Seni en iyi hissettiren satıra yıldız koy.",
          "Ekrandaki durumları “bağı güçlendirir, zayıflatır” diye ayırın."],
    soru=["Yıldız koyduğun an ekranlı mıydı, ekransız mı?", "Bir sohbet botu arkadaş olabilir mi? Seni özler mi?"],
    ipucu="Tablo kişiseldir, toplanmaz. Yalnız hisseden bir çocuk görürseniz sınıfta sormayın, ayrıca konuşun.",
    r=K("Bağ", "ekip:güçlendirir:+", "telefon:zayıflatır:-"),
    oyun=[dict(t="sinifla", b="Güçlendirir mi?", soru="Bu durum insanlarla bağını nasıl etkiler?", sepet=["Güçlendirir", "Zayıflatır"], kart=[
        ["Uzaktaki dedenle görüntülü konuşmak", 0, "Ekran burada sizi buluşturdu."], ["Yemekte herkesin telefonuna bakması", 1, "Aynı masadasınız ama konuşan yok."],
        ["Arkadaşınla sırayla aynı oyunu oynayıp gülmek", 0, "Birlikte yaşıyorsunuz."], ["Üzülünce kimseye söylemeyip yalnız bota yazmak", 1, "Bot dinler gibi görünür ama seni kucaklayamaz. Bir büyüğüne anlat."],
        ["Arkadaşın anlatırken videoya bakmak", 1, "Dinlenmediğini hisseder."], ["Birlikte bir şarkı kaydetmek", 0, "Teknoloji ortak işiniz oldu."]])])

E[28] = dict(ad="Teknoloji denetimi ve sözüm", kaynak=[("cevre-etkisi", 2)], sure=15, mlz="Kâğıt",
    amac="Hangi cihazı ne sıklıkla kullandığımıza bakar; hem kendimize hem çevreye iyi gelecek bir söz veririz.",
    adim=["Beş işi yaz: video, oyun, müzik, mesaj, şarj. Her birine 1 (haftada bir) ile 5 (sürekli) arası puan ver.",
          "En yüksek puanlı işe bak: Azaltsan hayatında neye yer açılır?",
          "Elektriği de düşün: Boşta açık duran ekran, takılı kalan şarj aleti var mı?",
          "Ekranda sözünü kur ve kâğıda geçir. Bir hafta sonra bak."],
    soru=["Hangi alışkanlığın seni şaşırttı?", "Bozulan bir cihaz çöpe mi gider, yoksa toplama kutusuna mı?"],
    ipucu="“Hiç ekran açmayacağım” sözünü küçülttürün: “Yatmadan bir saat önce kapatacağım.”",
    r=Z("Bir haftalık söz", "liste:puanla", "hedef:birini seç", "imza:söz ver", "takvim:bir hafta dene"),
    oyun=[dict(t="kur", b="Sözüm", soru="Küçük ve tutulabilir bir söz seç.", cikti="Bir haftalık sözüm", alan=[
        dict(ad="NEYİ DEĞİŞTİRİYORUM", sec=["Yatmadan önce ekranı kapatıyorum", "İzlemediğim videoyu kapatıyorum", "Şarj bitince fişi çekiyorum", "Aynı resmi tekrar tekrar ürettirmiyorum"]),
        dict(ad="NE ZAMAN", yaz="ör. her akşam 20.30"), dict(ad="YERİNE NE YAPACAĞIM", yaz="ör. kitap, top, sohbet"), dict(ad="KİM HATIRLATSIN", sec=["annem", "babam", "kardeşim", "kendim, not yazarak"])],
        kalip=[["Söz", "{0}."], ["Zamanı", "{1}"], ["Yerine", "{2}"], ["Hatırlatan", "{3}"]])])

E[29] = dict(ad="Dört şapka, bir kural", kaynak=[("etik-tartisma", 1), ("okuryazarlik", 1)], sure=25, mlz="Dört renk kâğıt şapka ya da kart",
    amac="Aynı kurala herkes başka yerden bakar. Sözleşmeye madde yazmadan önce dört gözle bakarız.",
    adim=["Dört grup kurun, her gruba bir şapka: programı yapan şirket, devlet, öğretmen, öğrenci.",
          "Tek soru seçin: “Ödevde yapay zekâ kullanılabilir mi?”",
          "Her grup iki dakika hazırlansın, bir dakikada kendi şapkasıyla konuşsun. Sonra şapkaları değiştirin.",
          "Konuşulanlardan sözleşmeye en fazla üç yapay zekâ maddesi yazın."],
    soru=["Şapkan değişince fikrin değişti mi?", "Hangi madde dört grubun da hoşuna gitti?"],
    ipucu="Kural: Fikre itiraz edilir, kişiye edilmez. Çekingen öğrenciye “şapkanın fikri” söyletmek rahatlatır.",
    r=K("Dört şapka", "uygulama:şirket", "terazi:devlet", "okul:öğretmen", "kisi:öğrenci"),
    oyun=[dict(t="sec", b="Hangi şapka?", soru="Bu cümleyi en çok hangi şapka söyler?", kart=[
        ["“Çocukların bilgisi izinsiz toplanmasın diye yasa yapmalıyız.”", ["Devlet", "Şirket", "Öğrenci"], 0, "Kural koymak devletin işidir."],
        ["“Öğrencim cevabı değil yolunu öğrensin isterim.”", ["Şirket", "Öğretmen", "Devlet"], 1, "Öğretmenin derdi öğrenmedir."],
        ["“Programımızı herkes kullansın ama güvensin de.”", ["Şirket", "Öğretmen", "Öğrenci"], 0, "Şirket hem satmak hem güven kazanmak ister."],
        ["“Takıldığım yerde yardım istemek kopya sayılmasın.”", ["Devlet", "Şirket", "Öğrenci"], 2, "Kullanan sensin, senin de sözün var."]]),
          dict(t="kur", b="YZ maddemiz", soru="Sözleşmeye bir yapay zekâ maddesi yaz.", cikti="Sözleşme maddemiz", alan=[
            dict(ad="NE ZAMAN", sec=["Ödev yaparken", "Resim üretirken", "Bilgi ararken"]), dict(ad="NE YAPARIZ", sec=["önce kendimiz deneriz", "nerede kullandığımızı yazarız", "iki kaynaktan kontrol ederiz", "özel bilgimizi yazmayız"]), dict(ad="NEDEN", yaz="çünkü …")],
            kalip=[["Madde", "{0} {1}, çünkü {2}."]])])

E[30] = dict(ad="Bir haftalık eylem planı", kaynak=[("insan-haklari", 5)], sure=20, mlz="Kâğıt",
    amac="Büyük fikri bir haftada yapılacak, ölçülebilir bir işe çeviririz.",
    adim=["Üç köşe belirle: Güvenlik, Gizlilik, Herkese eşit davranma. Herkes önemsediği köşeye geçsin.",
          "Köşendekilerle okulda gördüğünüz bir sorunu yazın. “Bence” değil, gördüğünüz bir örnek olsun.",
          "“Farkındalık yaratacağız” yerine ne üreteceğinizi yazın: afiş, rehber, video.",
          "Nasıl ölçeceksiniz? Sayı yazın: “10 kişi şifresini değiştirdi.”"],
    soru=["Planın bir haftada gerçekten biter mi?", "Başardığını nereden anlayacaksın?"],
    ipucu="Üç soruyla dolaşın: Tam olarak ne yapacaksınız? Kime yarayacak? Bir haftada olur mu?",
    r=Z("Eylem planı", "buyutec:sorun", "kalkan:koruduğumuz hak", "afis:bir iş", "liste:ölçü"),
    oyun=[dict(t="sinifla", b="Plan mı, dilek mi?", soru="Bir haftada yapılıp ölçülebilir mi?", sepet=["Plan", "Dilek"], kart=[
        ["Beş soruluk şifre anketi yapıp cuma günü sonucu asacağız.", 0, "İş belli, gün belli, sonuç belli."], ["İnterneti güvenli hâle getireceğiz.", 1, "Çok büyük. Neyi, nasıl?"],
        ["Kütüphaneye “Gizlilik ayarı nasıl açılır” rehberi koyacağız.", 0, "Bir ürün var ve bir haftada biter."], ["Herkes daha dikkatli olsun.", 1, "Güzel bir dilek ama yapılacak iş yok."],
        ["3. sınıflara 10 dakikalık sahte haber oyunu oynatacağız.", 0, "Kime, ne, ne kadar: hepsi belli."], ["Farkındalık yaratacağız.", 1, "Afiş mi, oyun mu, anket mi? Yaz."]]),
          dict(t="kur", b="Plan kartı", soru="Planını beş satıra sığdır.", cikti="Eylem planım", alan=[
            dict(ad="KORUDUĞUMUZ HAK", sec=["Güvenlik", "Gizlilik", "Herkese eşit davranma"]), dict(ad="GÖRDÜĞÜMÜZ SORUN", yaz="bir örnek yaz"), dict(ad="BU HAFTA NE YAPACAĞIZ", yaz="ne üreteceksiniz?"), dict(ad="NASIL ÖLÇECEĞİZ", yaz="ör. 10 kişi denedi")],
            kalip=[["Hak", "{0}"], ["Sorun", "{1}"], ["Bu hafta", "{2}"], ["Ölçü", "{3}"]])])

E[31] = dict(ad="Bu görevi kim yapsın?", kaynak=[("calisma-hayati", 1)], sure=15, mlz="Yapışkan not",
    amac="Bir iş birçok küçük görevden oluşur. Hangisini araca bırakır, hangisini kendimiz yaparız, seçeriz.",
    adim=["Projeni görevlere böl, her görevi bir nota yaz.",
          "Üç yer aç: “Ben yaparım”, “Araç yardım eder”, “Araca bırakırım”.",
          "Notları yerleştir. “Araca bırakırım” yerindeki her not için sor: “Yanlış yaparsa kim fark edecek?”",
          "Bugün başlayacağın notu seç."],
    soru=["Projendeki hangi görev olmazsa proje senin olmaz?", "Doktor işini robota bıraksa hangi görevi yine kendisi yapmalı?"],
    ipucu="Doktor örneği verin: binlerce filmi taramada program yardım eder, üzücü haberi insan verir.",
    r=K("Üç yer", "kisi:ben yaparım", "ekip:araç yardım eder", "robot:araca bırakırım"),
    oyun=[dict(t="sinifla", b="Kime uygun?", soru="Bu görevde karar kimde kalmalı?", sepet=["İnsan yapmalı", "Araç yardım edebilir"], kart=[
        ["Projenin konusunu seçmek", 0, "Neyi önemsediğini yalnız sen bilirsin."], ["Yazım yanlışlarının altını çizmek", 1, "Araç bulur, sen karar verirsin."],
        ["Üzgün arkadaşının gönlünü almak", 0, "Bunun için duygu gerekir."], ["100 anket cevabını saymak", 1, "Saymakta araçlar hızlıdır. Sonuca bir göz at."],
        ["Fotoğrafı kullanmak için izin istemek", 0, "Karşındaki insandan sen istemelisin."], ["Videonun altyazısını çıkarmak", 1, "Araç yazar, yanlış duyduğu yeri sen düzeltirsin."]])])
