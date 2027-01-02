-- 102 · 4 oturumluk tamamlama belgesi (docs/MIMARI.md 6.89). 101'in üstüne; iki kez çalıştırılabilir, kayıt silmez.
--
-- Fettah'ın isteği (2027-01-02): belgede Çocuk Üniversitesi logosu ve adı, başlıkta ders adı, 4 oturumluk tamamlama belgesi; "sertifika" sözü geçmesin.
--   * İşlenen oturumlar ilk işlendiği güne göre dörder dörder ayrılır; dördü de işlenmiş ve öğrenci en az dort_en_az tanesine
--     gelmişse belge çıkar. Hak yine saklanmaz, yoklamadan hesaplanır.
--   * Tablo ve işlev adları kodun içinde kalır; ekrana çıkan hata yazısında "sertifika" geçmez.
--   * 7 değerli eski sertifika_ayar_kaydet durur: önbelleğinde eski sayfa olan öğretmen de kaydedebilsin, yeni iki ayar olduğu gibi kalsın.
begin;

alter table public.sube_sertifika add column if not exists dort boolean not null default true;        -- 4 oturumluk belge öğrencide görünsün
alter table public.sube_sertifika add column if not exists dort_en_az integer not null default 3 check (dort_en_az between 1 and 4);

create or replace function public.sertifika_ayar(p_sube uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.subeyi_gorur_mu(p_sube), false) then raise exception 'Bu şubeyi göremezsin.'; end if;
  return (select jsonb_build_object('tema', a.tema, 'soz', a.soz, 'soz_metin', a.soz_metin, 'goster', a.goster, 'ders_tarihi', a.ders_tarihi, 'oran', a.oran,
                                    'dort', a.dort, 'dort_en_az', a.dort_en_az)
            from public.sube_sertifika a where a.sube_id = p_sube);
end $$;

create or replace function public.sertifika_ayar_kaydet(p_sube uuid, p_tema text, p_soz text, p_metin text, p_goster boolean, p_ders boolean, p_oran integer, p_dort boolean, p_dort_en_az integer) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not (coalesce(public.subede_yetkim('yoklama_al', p_sube), false) or coalesce(public.subede_yetkim('sinif_yonet', p_sube), false)) then
    raise exception 'Belge temasını yalnız şubenin öğretmeni seçer.';
  end if;
  if public.sube_arsivde_mi(p_sube) then raise exception 'Bu şube arşivde.'; end if;
  insert into public.sube_sertifika as a (sube_id, tema, soz, soz_metin, goster, ders_tarihi, oran, dort, dort_en_az, guncelleyen)
  values (p_sube, p_tema, p_soz, btrim(coalesce(p_metin, '')), coalesce(p_goster, true),
          case when p_ders then (now() at time zone 'Europe/Istanbul')::date end, p_oran, coalesce(p_dort, true), coalesce(p_dort_en_az, 3), auth.uid())
  on conflict (sube_id) do update set tema = excluded.tema, soz = excluded.soz, soz_metin = excluded.soz_metin, goster = excluded.goster,
    ders_tarihi = case when p_ders then coalesce(a.ders_tarihi, excluded.ders_tarihi) end, oran = excluded.oran,
    dort = coalesce(p_dort, a.dort), dort_en_az = coalesce(p_dort_en_az, a.dort_en_az),
    guncelleyen = excluded.guncelleyen, guncellendi = now();
  return public.sertifika_ayar(p_sube);
end $$;

-- Eski sayfadan gelen kayıt: yetki ve arşiv denetimi yukarıdakinde
create or replace function public.sertifika_ayar_kaydet(p_sube uuid, p_tema text, p_soz text, p_metin text, p_goster boolean, p_ders boolean, p_oran integer) returns jsonb
language sql security definer set search_path = public as $$
  select public.sertifika_ayar_kaydet(p_sube, p_tema, p_soz, p_metin, p_goster, p_ders, p_oran, null::boolean, null::integer)
$$;

-- ---------------------------------------------------------------- Öğrencinin belgeleri (iç işlev)
create or replace function public.sertifikalar(p_ogr uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with g as (
    select o.id, o.sube_id, coalesce(nullif(btrim(o.ad_soyad), ''), nullif(btrim(o.gorunen_ad), ''), o.etiket) as ad,
           a.tema, a.soz, a.soz_metin, a.goster, a.ders_tarihi, a.oran, a.dort, a.dort_en_az, s.ders_id, k.ad as kurum, d.ad as ders, p.ad_soyad as ogretmen,
           coalesce(nullif(d.kurum_turu, ''), k.tur) = 'cocuk_universitesi' as cu,
           (select count(*) from public.ogrenciler x where x.sube_id = o.sube_id and x.aktif and x.etiket collate "C" < o.etiket collate "C")::int as sira
      from public.ogrenciler o
      join public.sube_sertifika a on a.sube_id = o.sube_id
      join public.subeler s on s.id = o.sube_id
      join public.dersler d on d.id = s.ders_id
      left join public.kurumlar k on k.id = s.kurum_id
      left join public.profiller p on p.id = s.ogretmen_id
     where o.id = p_ogr and not public.sube_arsivde_mi(o.sube_id)
  ),
  y as (select y.id, y.oturum_id, y.tarih, coalesce(r.durum in ('var', 'gec'), false) as geldi
          from g join public.yoklamalar y on y.sube_id = g.sube_id
          left join public.yoklama_kayit r on r.yoklama_id = y.id and r.ogrenci_id = g.id),
  mh as (select distinct on (h.oturum_id) h.oturum_id, h.baslik from public.mufredat_haftalari h
          where h.aktif and h.oturum_id is not null and h.mufredat_id = (select public.sube_mufredati(g.sube_id) from g) order by h.oturum_id, h.sira),
  ot as (select o.id, o.no, o.ders_id, coalesce(mh.baslik, o.baslik) as baslik, min(y.tarih) as ilk, max(y.tarih) filter (where y.geldi) as tarih, bool_or(y.geldi) as geldi
           from y join public.oturumlar o on o.id = y.oturum_id left join mh on mh.oturum_id = o.id group by o.id, o.no, o.ders_id, mh.baslik, o.baslik),
  konu as (select id, no, baslik, tarih from ot where geldi),
  -- Dörder oturum: ilk işlendiği güne göre sıralı; js/sertifika.js dortlu() ile aynı kural
  sira4 as (select ot.*, (row_number() over (order by ot.ilk, ot.no) - 1) / 4 as grup from ot join g on g.ders_id = ot.ders_id),
  dort as (select max(ilk) as tarih, jsonb_agg(no order by ilk, no) as nolar, jsonb_agg(baslik order by ilk, no) as konular
             from sira4 group by grup having count(*) = 4 and count(*) filter (where geldi) >= (select g.dort_en_az from g))
  select jsonb_build_object('ad', g.ad, 'ders', g.ders, 'ogretmen', coalesce(g.ogretmen, ''), 'cu', coalesce(g.cu, false), 'kurum', coalesce(g.kurum, ''), 'tema', g.tema, 'soz', g.soz,
    'soz_metin', g.soz_metin, 'sira', g.sira,
    'dortler', case when g.dort then coalesce((select jsonb_agg(jsonb_build_object('nolar', nolar, 'konular', konular, 'tarih', tarih) order by tarih desc) from dort), '[]'::jsonb) else '[]'::jsonb end,
    'konular', case when g.goster then coalesce((select jsonb_agg(jsonb_build_object('oturum_id', id, 'no', no, 'baslik', baslik, 'tarih', tarih) order by tarih desc, no desc) from konu), '[]'::jsonb) else '[]'::jsonb end,
    'ders_tarihi', case when g.ders_tarihi is not null and (select round(100.0 * count(*) filter (where geldi) / nullif(count(*), 0)) from y) >= g.oran then g.ders_tarihi end)
    from g
$$;

revoke all on function public.sertifika_ayar(uuid), public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer),
  public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer, boolean, integer), public.sertifikalar(uuid) from public, anon, authenticated;
grant execute on function public.sertifika_ayar(uuid), public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer),
  public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer, boolean, integer) to authenticated;

commit;
