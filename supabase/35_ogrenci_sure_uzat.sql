-- 35 · Öğrenci oturum süresini uyarıdan seçerek uzatır (2026-12-23)
--
-- Neden: öğrenciye oturumunun kaç dakika sonra kapanacağı söyleniyordu ama süre uzatılamıyordu
-- (27: girişten 50 dakika sonra biter). Fettah'ın isteği: öğrenci uyarıda ne kadar uzatacağını seçsin.
--
-- Ne yapar (yalnız üç işlev; tablo, varsayılan ve kayıt değişmez, giriş yine 50 dakikayla başlar):
--   * ogr_sure_ayar()              seçenekler ve üst sınır. DEĞİŞTİRMEK İÇİN YALNIZ BURASI yeter.
--   * ogr_sure_durum(token)        kalan süre (saniye) ve şu an seçilebilecek dakikalar
--   * ogr_sure_uzat(token, dakika) oturumun bitişini seçilen dakika kadar ileri alır
-- Kurallar: açık (süresi dolmamış) oturum uzatılır, kapanmış oturum uzatılamaz; bitiş, girişten
-- 120 dakika sonrasını (3 ders × 40 dk) geçemez; sınıra yaklaşınca seçenekler kısalır.
-- Tekrar çalıştırılabilir. Geri almak için üç işlev drop edilir; site eski uyarıya kendiliğinden döner.

begin;

create or replace function public.ogr_sure_ayar()
returns jsonb language sql immutable set search_path = public as $$
  select jsonb_build_object('azami_dk', 120, 'secenekler', jsonb_build_array(10, 20, 40))
$$;

create or replace function public.ogr_sure_durum(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_o public.ogrenci_oturumlari;
  v_azami int := (public.ogr_sure_ayar()->>'azami_dk')::int;
  v_bos int;   -- üst sınıra kadar kalan dakika
  v_en int;    -- seçeneklerin en büyüğü
  v_sec jsonb;
begin
  if public.ogr_token_bul(p_token) is null then
    raise exception 'Oturumun kapanmış. Yeniden giriş yap.';
  end if;
  select * into v_o from public.ogrenci_oturumlari where anahtar = p_token;
  v_bos := floor(extract(epoch from (v_o.olusturma + make_interval(mins => v_azami) - v_o.bitis)) / 60);
  select max(x::int) into v_en from jsonb_array_elements_text(public.ogr_sure_ayar()->'secenekler') x;
  -- Sığan seçenekler; en büyüğü sığmıyorsa kalan boşluğun tamamı da (5 dakikadan azsa sunulmaz)
  select coalesce(jsonb_agg(d order by d), '[]'::jsonb) into v_sec from (
    select x::int d from jsonb_array_elements_text(public.ogr_sure_ayar()->'secenekler') x where x::int <= v_bos
    union
    select v_bos where v_bos >= 5 and v_bos < v_en
  ) t;
  return jsonb_build_object(
    'kalan_sn', greatest(0, floor(extract(epoch from (v_o.bitis - now()))))::int,
    'azami_dk', v_azami,
    'secenekler', v_sec);
end $$;

create or replace function public.ogr_sure_uzat(p_token text, p_dk int)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  -- Aynı anda iki istek gelirse sırayla işlensin; sınır ikincide yeniden hesaplanır
  perform 1 from public.ogrenci_oturumlari where anahtar = p_token for update;
  if p_dk is null or not (public.ogr_sure_durum(p_token)->'secenekler') @> to_jsonb(p_dk) then
    raise exception 'Bu kadar uzatılamaz. Listedeki sürelerden birini seç.';
  end if;
  update public.ogrenci_oturumlari
     set bitis = bitis + make_interval(mins => p_dk)
   where anahtar = p_token;
  return public.ogr_sure_durum(p_token);
end $$;

revoke all on function public.ogr_sure_ayar(), public.ogr_sure_durum(text), public.ogr_sure_uzat(text, int)
  from public, anon, authenticated;
grant execute on function public.ogr_sure_durum(text), public.ogr_sure_uzat(text, int) to anon, authenticated;

commit;
