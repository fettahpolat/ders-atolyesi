-- 97 · Çalışma kâğıtları portfolyoda (docs/MIMARI.md 6.88). 54'ten sonra. Tekrar çalıştırılabilir.
-- Fettah'ın isteği (2026-12-31): öğrencinin kâğıtta yaptığı çizim ve yerleştirme portfolyosunda dursun.
-- Kayıt 54'teki etkinlik_kagitlari tablosundadır; burada yeni veri tutulmaz, yalnız iki okuma kapısı açılır:
--   ogr_etkinlik_portfolyo            öğrenci, kendi jetonuyla, yalnız kendi kâğıtları
--   ogt_ogrenci_etkinlik_portfolyo    o öğrenciyi gören personel (öğrenci görünümü, 6.13)
-- Çalışmanın kendisi listede gitmez; küçük resim görünür olunca 54'teki ogr_etkinlik_al / ogt_etkinlik_al ile tek tek okunur.
begin;

create or replace function public.etkinlik_portfolyo(p_ogr uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('kod', o.kod, 'no', o.no, 'baslik', o.baslik, 'kagit', e.kagit, 'puan', e.puan, 'toplam', e.toplam,
           'teslim', e.teslim, 'not', nullif(btrim(e.ogretmen_notu), ''), 'son', e.son) order by o.no desc, e.kagit), '[]'::jsonb)
    from public.etkinlik_kagitlari e join public.oturumlar o on o.id = e.oturum_id where e.ogrenci_id = p_ogr
$$;

create or replace function public.ogr_etkinlik_portfolyo(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return public.etkinlik_portfolyo(v_ogr);
end $$;

create or replace function public.ogt_ogrenci_etkinlik_portfolyo(p_ogrenci uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.' using errcode = '42501'; end if;
  return public.etkinlik_portfolyo(p_ogrenci);
end $$;

revoke all on function public.etkinlik_portfolyo(uuid), public.ogr_etkinlik_portfolyo(text), public.ogt_ogrenci_etkinlik_portfolyo(uuid) from public, anon, authenticated;
grant execute on function public.ogr_etkinlik_portfolyo(text) to anon, authenticated;
grant execute on function public.ogt_ogrenci_etkinlik_portfolyo(uuid) to authenticated;

commit;
