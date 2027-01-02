-- 101 · Sertifika teması şubeye kaydedilir, öğrenci sertifikasını öğretmenin temasıyla görür (docs/MIMARI.md 6.89). İki kez çalıştırılabilir, kayıt silmez.
--
-- Fettah'ın isteği (2026-12-27): birden çok tema olsun, öğretmen seçsin; öğrencide de öğretmenin seçtiği tema görünsün.
--   * Ayar şubenindir; yazan yalnız o şubenin öğretmenidir. Satır yoksa öğrencide hiçbir şey görünmez.
--   * Hak saklanmaz, yoklamadan hesaplanır: konu sertifikası o konunun bir dersinde var/geç olana; ders sertifikası öğretmen
--     açtıysa ve katılımı sınırı geçiyorsa. Yoklama düzelince sertifika da düzelir.
--   * Öğrenci yalnız kendisininkini okur (oturum anahtarı); başka öğrencinin adı ya da sayısı dönmez.
begin;

create table if not exists public.sube_sertifika (
  sube_id     uuid primary key references public.subeler(id) on delete cascade,
  tema        text not null default 'renkli' check (tema ~ '^[a-z]{2,20}$'),
  soz         text not null default 'sira' check (soz ~ '^(sira|yok|kendim|[0-9]{1,2})$'),
  soz_metin   text not null default '' check (char_length(soz_metin) <= 120),
  goster      boolean not null default true,                       -- konu sertifikaları öğrencide görünsün
  ders_tarihi date,                                                -- ders sertifikası verildiyse günü; boşsa öğrencide yok
  oran        integer not null default 70 check (oran between 1 and 100),
  guncelleyen uuid references public.profiller(id) on delete set null,
  guncellendi timestamptz not null default now()
);
alter table public.sube_sertifika enable row level security;
revoke all on public.sube_sertifika from anon, authenticated;

-- ---------------------------------------------------------------- Öğretmen
create or replace function public.sertifika_ayar(p_sube uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.subeyi_gorur_mu(p_sube), false) then raise exception 'Bu şubeyi göremezsin.'; end if;
  return (select jsonb_build_object('tema', a.tema, 'soz', a.soz, 'soz_metin', a.soz_metin, 'goster', a.goster, 'ders_tarihi', a.ders_tarihi, 'oran', a.oran)
            from public.sube_sertifika a where a.sube_id = p_sube);
end $$;

create or replace function public.sertifika_ayar_kaydet(p_sube uuid, p_tema text, p_soz text, p_metin text, p_goster boolean, p_ders boolean, p_oran integer) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not (coalesce(public.subede_yetkim('yoklama_al', p_sube), false) or coalesce(public.subede_yetkim('sinif_yonet', p_sube), false)) then
    raise exception 'Sertifika temasını yalnız şubenin öğretmeni seçer.';
  end if;
  if public.sube_arsivde_mi(p_sube) then raise exception 'Bu şube arşivde.'; end if;
  insert into public.sube_sertifika as a (sube_id, tema, soz, soz_metin, goster, ders_tarihi, oran, guncelleyen)
  values (p_sube, p_tema, p_soz, btrim(coalesce(p_metin, '')), coalesce(p_goster, true),
          case when p_ders then (now() at time zone 'Europe/Istanbul')::date end, p_oran, auth.uid())
  on conflict (sube_id) do update set tema = excluded.tema, soz = excluded.soz, soz_metin = excluded.soz_metin, goster = excluded.goster,
    ders_tarihi = case when p_ders then coalesce(a.ders_tarihi, excluded.ders_tarihi) end, oran = excluded.oran,
    guncelleyen = excluded.guncelleyen, guncellendi = now();
  return public.sertifika_ayar(p_sube);
end $$;

-- ---------------------------------------------------------------- Öğrencinin sertifikaları (iç işlev)
-- sira: güzel söz sırası; öğretmenin ekranıyla aynı kural (aktif öğrenciler, kod sırası)
create or replace function public.sertifikalar(p_ogr uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with g as (
    select o.id, o.sube_id, coalesce(nullif(btrim(o.ad_soyad), ''), nullif(btrim(o.gorunen_ad), ''), o.etiket) as ad,
           a.tema, a.soz, a.soz_metin, a.goster, a.ders_tarihi, a.oran, d.ad as ders, p.ad_soyad as ogretmen,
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
  konu as (select o.id, o.no, max(y.tarih) as tarih,
                  coalesce((select h.baslik from public.mufredat_haftalari h where h.aktif and h.oturum_id = o.id
                             and h.mufredat_id = (select public.sube_mufredati(g.sube_id) from g) order by h.sira limit 1), o.baslik) as baslik
             from y join public.oturumlar o on o.id = y.oturum_id where y.geldi group by o.id, o.no, o.baslik)
  select jsonb_build_object('ad', g.ad, 'ders', g.ders, 'ogretmen', coalesce(g.ogretmen, ''), 'cu', coalesce(g.cu, false), 'tema', g.tema, 'soz', g.soz,
    'soz_metin', g.soz_metin, 'sira', g.sira,
    'konular', case when g.goster then coalesce((select jsonb_agg(jsonb_build_object('oturum_id', id, 'no', no, 'baslik', baslik, 'tarih', tarih) order by tarih desc, no desc) from konu), '[]'::jsonb) else '[]'::jsonb end,
    'ders_tarihi', case when g.ders_tarihi is not null and (select round(100.0 * count(*) filter (where geldi) / nullif(count(*), 0)) from y) >= g.oran then g.ders_tarihi end)
    from g
$$;

create or replace function public.ogr_sertifikalarim(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return public.sertifikalar(v_ogr);
end $$;

-- Öğretmenin öğrenci görünümü (18): salt okunur
create or replace function public.ogt_ogrenci_sertifikalar(p_ogrenci_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.ogrenciyi_gorur_mu(p_ogrenci_id), false) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  return public.sertifikalar(p_ogrenci_id);
end $$;

revoke all on function public.sertifika_ayar(uuid), public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer), public.sertifikalar(uuid),
  public.ogr_sertifikalarim(text), public.ogt_ogrenci_sertifikalar(uuid) from public, anon, authenticated;
grant execute on function public.sertifika_ayar(uuid), public.sertifika_ayar_kaydet(uuid, text, text, text, boolean, boolean, integer),
  public.ogt_ogrenci_sertifikalar(uuid) to authenticated;
grant execute on function public.ogr_sertifikalarim(text) to anon, authenticated;

commit;
