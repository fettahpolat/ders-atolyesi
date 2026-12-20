-- 27 · Öğrenci oturumu en çok 50 dakika (2026-12-20)
--
-- Neden: öğrenci girişi (sınıf kodu + PIN) şimdiye kadar 14 gün geçerliydi. Fettah'ın isteği:
-- öğrenci oturumu en çok 50 dakika sürsün, sonra kapansın. Site (js/site.js daOgrSureKur) 50
-- dakikada çıkış yapar; bu dosya aynı sınırı veritabanında da koyar, böylece saklanmış bir
-- oturum anahtarı 50 dakikadan sonra hiçbir öğrenci RPC'sinde (ogr_token_bul) işe yaramaz.
--
-- Ne yapar:
--   1. ogrenci_oturumlari.bitis varsayılanı: now() + 50 dakika (eskisi 14 gün).
--   2. Açık oturumlar: bitişi girişten 50 dakika sonrasından geç olanlar girişten 50 dakika
--      sonrasına çekilir. 50 dakikadan önce giriş yapmış öğrenciler bu anda çıkar ve yeniden
--      giriş yapar. Hiçbir öğrenci, proje, mesaj ya da yoklama satırı silinmez.
-- Fonksiyon değişmez: ogr_giris satırı varsayılanla yazar, ogr_token_bul bitis > now() bakar.
-- Tekrar çalıştırılabilir. Geri almak için varsayılanı yine '14 days' yapmak yeterli.

alter table public.ogrenci_oturumlari
  alter column bitis set default (now() + interval '50 minutes');

update public.ogrenci_oturumlari
   set bitis = olusturma + interval '50 minutes'
 where bitis > olusturma + interval '50 minutes';
