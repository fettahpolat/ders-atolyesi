-- 59 · Ücretsiz eğitimlere kurumlar: BTK Akademi, İSMEK, Boğaziçi Enstitüsü, Udemy, Turkcell, ATADEMİX, Cisco (docs/MIMARI.md 6.42).
--
-- 57'den sonra çalışır. Belge için "ucretli" seçeneği ekler: dersi ücretsiz, belgesi parayla olanlar.
-- İki kez çalıştırılabilir: eğitimler yalnız "ucretli" seçeneği ilk kez eklenirken yazılır, sonradan silinen geri gelmez.
-- Bağlantısı listede olan eğitim atlanır; öğretmenlerin eklediklerine dokunmaz.

do $$
begin
  if exists (select 1 from pg_constraint where conrelid = 'public.egitimler'::regclass and conname = 'egitimler_belge_check'
              and pg_get_constraintdef(oid) like '%ucretli%') then return; end if;
  alter table public.egitimler drop constraint if exists egitimler_belge_check;
  alter table public.egitimler add constraint egitimler_belge_check check (belge in ('var','bazi','ucretli','yok','bilinmiyor'));

  insert into public.egitimler (ad, adres, veren, konu, dil, belge, sure, aciklama) values
  -- BTK Akademi (genel sayfası 57'de)
  ('MakeCode ile micro:bit programlama', 'https://www.btkakademi.gov.tr/portal/course/makecode-editoru-ile-micro-bit-programlama-14965', 'BTK Akademi', 'kodlama', 'tr', 'var', '21,5 saat',
   'Bloklarla micro:bit programlama, elektronik devre kurma ve proje geliştirme. Temel seviye.'),
  ('mBlock ile robotik kodlama', 'https://www.btkakademi.gov.tr/portal/course/mblock-ile-robotik-kodlama-24452', 'BTK Akademi', 'kodlama', 'tr', 'var', '12 saat',
   'mBlock 5 ile mBot ve mBot2 kodlama, sensörlerle uygulamalar. Robotik kodlamaya yeni başlayanlara uygun.'),
  ('Tinkercad ile Arduino', 'https://www.btkakademi.gov.tr/portal/course/tinkercad-ile-arduino-20535', 'BTK Akademi', 'kodlama', 'tr', 'var', '10 saat',
   'Tinkercad üzerinde Arduino devresi kurma ve kodlama. Sensör, motor, led ve engelden kaçan robot gibi uygulamalar var.'),
  ('Çocuklar için PictoBlox ile yapay zekâ', 'https://www.btkakademi.gov.tr/portal/course/cocuklar-icin-pictoblox-ile-yapay-zeka-uygulamalari-45875', 'BTK Akademi', 'yz', 'tr', 'var', '5,5 saat',
   'Bloklarla yüz tanıma, ses tanıma ve Arduino’lu yapay zekâ projeleri. Sınıfta yaptıracak etkinlik arayanlar için.'),
  ('Üretken yapay zekâ ile sunum hazırlama', 'https://www.btkakademi.gov.tr/portal/course/uretken-yapay-zeka-ile-sunum-hazirlama-62703', 'BTK Akademi', 'yz', 'tr', 'var', '4,5 saat',
   'Yapay zekâ araçlarıyla sunumun metnini, görselini ve şablonunu hazırlama. Orta seviye.'),
  ('Oyunlaştırma tasarım temelleri', 'https://www.btkakademi.gov.tr/portal/course/oyunlastirma-tasarim-temelleri-61121', 'BTK Akademi', 'ogretim', 'tr', 'var', '13 saat',
   'Oyunlaştırmanın mantığı ve kod yazmadan kendi oyunlaştırma projeni tasarlama.'),
  ('Uygulamalı Canva', 'https://www.btkakademi.gov.tr/portal/course/uygulamali-canva-28359', 'BTK Akademi', 'sanat', 'tr', 'var', '6,5 saat',
   'Canva ile görsel, PDF ve video hazırlama. Afiş, sunum ve etkinlik kâğıdı yapanların işine yarar.'),
  ('Dijital dünya ve çocuk', 'https://www.btkakademi.gov.tr/portal/course/dijital-dunya-ve-cocuk-69406', 'BTK Akademi', 'dijital', 'tr', 'var', '11 dakika',
   'Ekran kullanımında sorun belirtileri ve sağlıklı sınırlar. Velilere yönelik, kısa; veli toplantısında önerilebilir.'),
  -- Enstitü İstanbul İSMEK
  ('İSMEK uzaktan eğitimler', 'https://enstitu.ibb.istanbul/portal/uzaktanegitim.aspx', 'Enstitü İstanbul İSMEK (İBB)', 'genel', 'tr', 'var', null,
   'Bilişim, robotik, yapay zekâ, dil, sanat ve kişisel gelişimde 500’den fazla ücretsiz uzaktan eğitim. Başvuru İBB hesabı ya da İstanbul Senin ile.'),
  ('Eğitmenler için Scratch 1', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=3625', 'Enstitü İstanbul İSMEK (İBB)', 'kodlama', 'tr', 'var', '20 saat',
   'Scratch arayüzü ve programlama, eğitmenlere yönelik. Uzaktan eğitim, ön koşulu yok.'),
  ('Eğitmenler için Scratch 2', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=3719', 'Enstitü İstanbul İSMEK (İBB)', 'kodlama', 'tr', 'var', '16 saat',
   'Eğitmenler için Scratch 1’in devamı. Uzaktan eğitim.'),
  ('Arduino ile robotik programlama 1', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=3990', 'Enstitü İstanbul İSMEK (İBB)', 'kodlama', 'tr', 'var', '33 saat',
   'Arduino ile robotik programlamaya giriş. Malzemeyi katılımcı alır, listesi eğitim başlayınca verilir.'),
  ('Tinkercad ile 3 boyutlu tasarım', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=3875', 'Enstitü İstanbul İSMEK (İBB)', 'sanat', 'tr', 'var', '17 saat',
   'Tinkercad’de 3 boyutlu tasarım yapma ve baskıya hazırlama. Katılım belgesi verilir.'),
  ('Eğitim için Canva', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=5583', 'Enstitü İstanbul İSMEK (İBB)', 'ogretim', 'tr', 'var', '4 saat',
   'Canva’yı eğitim amacıyla kullanma. Kısa, ön koşulu yok, katılım belgesi verilir.'),
  ('Canva ile yapay zekâ', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=5582', 'Enstitü İstanbul İSMEK (İBB)', 'yz', 'tr', 'var', '4 saat',
   'Canva’nın yapay zekâ özelliklerini kullanma. Ön koşulu yok, katılım belgesi verilir.'),
  ('Dijital tehditlerle başa çıkma', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=5125', 'Enstitü İstanbul İSMEK (İBB)', 'dijital', 'tr', 'var', '5 saat',
   'Dijital dünyadaki riskleri tanıma ve yönetme. Katılım belgesi verilir.'),
  ('Türk İşaret Diline giriş', 'https://enstitu.ibb.istanbul/portal/egitim_detay.aspx?BransCode=5029', 'Enstitü İstanbul İSMEK (İBB)', 'ozel', 'tr', 'var', null,
   'İşaret dili alfabesi, temel işaretler ve basit diyaloglar. Giriş seviyesi, katılım belgesi verilir.'),
  -- Boğaziçi Enstitüsü: içerik ücretsiz, belge ücretli
  ('Boğaziçi Enstitüsü ücretsiz eğitimler', 'https://boenstitu.com/online-egitimler/ucretsiz-egitimler', 'Boğaziçi Enstitüsü (Boenstitü)', 'genel', 'tr', 'ucretli', null,
   'Kişisel gelişim, yazılım, sunum ve tasarım üzerine ücretsiz video dersler. İzlemek ücretsiz, sertifika isteğe bağlı ve ücretli. Özel bir kurumdur, Boğaziçi Üniversitesi ile karıştırma.'),
  ('Çocuklar için kodlama', 'https://boenstitu.com/online-egitimler/cocuklar-icin-kodlama-egitimi', 'Boğaziçi Enstitüsü (Boenstitü)', 'kodlama', 'tr', 'ucretli', '18 ünite',
   'Çocuklara uygun düzeyde kodlama. İzlemek ücretsiz, sertifika isteğe bağlı ve ücretli.'),
  ('Otizm farkındalık eğitimi', 'https://boenstitu.com/online-egitimler/otizm-farkindalik-egitimi', 'Boğaziçi Enstitüsü (Boenstitü)', 'ozel', 'tr', 'ucretli', '16 ünite',
   'Otizmin ne olduğu ve zorlayıcı davranışlarla baş etme yolları. İzlemek ücretsiz, sertifika isteğe bağlı ve ücretli.'),
  ('Akran zorbalığı ile mücadele', 'https://boenstitu.com/online-egitimler/akran-zorbaligi-ile-mucadele-egitimi', 'Boğaziçi Enstitüsü (Boenstitü)', 'ozel', 'tr', 'ucretli', '11 ünite',
   'Zorbalığı önleme ve zorbalıkla başa çıkmayı öğretme. İzlemek ücretsiz, sertifika isteğe bağlı ve ücretli.'),
  -- Udemy: ücretsiz kurslarda bitirme belgesi yok
  ('Udemy’nin ücretsiz kursları', 'https://www.udemy.com/tr/', 'Udemy', 'genel', 'tr', 'yok', null,
   'Konuyu ara, süzgeçten fiyatı “Ücretsiz”, dili “Türkçe” seç. Udemy’nin çoğu kursu ücretlidir; ücretsiz kurslarda bitirme belgesi verilmez.'),
  ('Herkes için Scratch eğitimi ve uygulamaları', 'https://www.udemy.com/course/herkes-icin-scratch-egitimi-ve-uygulamalari/', 'Udemy', 'kodlama', 'tr', 'yok', '2,5 saat',
   'Öğretmen, öğretmen adayı ve öğrenciler için Scratch videoları. Kayıttan önce fiyatın hâlâ ücretsiz göründüğüne bak.'),
  ('Arduino ile robotik eğitimi', 'https://www.udemy.com/course/ardunio-ile-robotik-egitimi/', 'Udemy', 'kodlama', 'tr', 'yok', '38 dakika',
   'Arduino kartını tanıma ve programını kurma. Hiç bilmeyenler için kısa başlangıç. Kayıttan önce fiyatın hâlâ ücretsiz göründüğüne bak.'),
  -- Diğer kurumlar
  ('Geleceği Yazanlar', 'https://gelecegiyazanlar.turkcell.com.tr/egitimler', 'Turkcell', 'kodlama', 'tr', 'var', null,
   'Python, yapay zekâ, siber güvenlik, web, mobil ve oyun programlama üzerine Türkçe dersler.'),
  ('Arduino (4 aşama)', 'https://gelecegiyazanlar.turkcell.com.tr/egitimler/arduino', 'Turkcell Geleceği Yazanlar', 'kodlama', 'tr', 'var', null,
   'Sıfırdan başlayıp internete bağlı Arduino projelerine kadar dört aşama. Aşamalara ayrı ayrı kaydolunur.'),
  ('Scratch 3.0', 'https://gelecegiyazanlar.turkcell.com.tr/egitimler/scratch-30', 'Turkcell Geleceği Yazanlar', 'kodlama', 'tr', 'var', null,
   'Scratch ile kodlamaya giriş; projeler, stüdyolar ve masaüstü uygulaması.'),
  ('ATADEMİX', 'https://atademix.atauni.edu.tr/', 'Atatürk Üniversitesi', 'genel', 'tr', 'bilinmiyor', null,
   'Proje ve makale yazma, istatistik, PHP, “İngilizceyi Teknolojiyle Öğret” gibi ücretsiz kurslar. Kendi hızında ilerlenir.'),
  ('Cisco Networking Academy', 'https://www.netacad.com/catalogs/learn', 'Cisco', 'dijital', 'en', 'bilinmiyor', null,
   'Siber güvenlik, ağ, Python ve yapay zekâ üzerine kendi hızında ilerleyen ücretsiz kurslar. “Instructor-led” yazanlar bir eğitmenle alınır.')
  on conflict (public.egitim_adres_ozu(adres)) do nothing;
end $$;
