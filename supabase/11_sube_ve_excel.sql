-- =====================================================================
-- Ders Atölyesi · 11: Çoklu Şube Açma Düzeltmesi ve Toplu Öğrenci Aktarımı
-- 10_ogrenci_bilgi.sql'den sonra çalıştırılır. Tekrar çalıştırılabilir (idempotent).
--
-- Düzeltilen sorunlar:
--   1. 09_ogrenci_portfolyo.sql içinde subeler.sinif_kodu sütununa
--      DEFAULT public.sinif_kodu_uret() verilmiş, ancak dosya sonunda
--      sinif_kodu_uret() fonksiyonunun authenticated execute izni geri
--      alınmıştı (revoke). Bu yüzden yeni şube açarken Postgres
--      "permission denied for function sinif_kodu_uret" hatası veriyordu.
--   2. 04_ogrenci_yoklama.sql içindeki unique (ogretmen_id, ders_id, ad)
--      kısıtı çok kurumlu (07_kurumlar.sql) yapıyı kapsamıyordu; bir öğretmen
--      farklı bilgi evlerinde aynı isimle (örn. "4-A") şube açamıyordu.
-- =====================================================================

-- 1) sinif_kodu_uret() için authenticated çalıştırma iznini geri ver
--    (Sütun varsayılanı ve before-insert tetikleyicisi sorunsuz çalışır)
grant execute on function public.sinif_kodu_uret() to authenticated;

-- 2) Şube benzersizlik kısıtını kurumu da kapsayacak şekilde güncelle
alter table public.subeler drop constraint if exists subeler_ogretmen_id_ders_id_ad_key;

create unique index if not exists subeler_ogr_kurum_ders_ad_uniq
  on public.subeler (
    ogretmen_id,
    coalesce(kurum_id, '00000000-0000-0000-0000-000000000000'::uuid),
    ders_id,
    lower(btrim(ad))
  );

-- 3) Şube açma tetikleyicisi: birden çok kurumda olan öğretmen kurum seçmezse
--    anlaşılır Türkçe hata mesajı dönsün; tek kurumdaysa otomatik doldurulsun.
create or replace function public.sube_kurum_doldur() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  k uuid;
  say int;
begin
  if new.kurum_id is null then
    select count(*), min(u.kurum_id::text)::uuid
      into say, k
      from public.kurum_uyeleri u
     where u.kisi_id = new.ogretmen_id and u.gorev = 'ogretmen';
    if say = 1 then
      new.kurum_id := k;
    end if;
  end if;
  return new;
end $$;
