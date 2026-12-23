-- Ders Atölyesi · 36: Örnek Scratch dosyası (.sb2 / .sb3) öğretmen izniyle iner
-- Fettah'ın isteği (2026-12-23): Kodlama ve Robotik dersinde öğrenci konunun örnek Scratch dosyasını indirmek için
-- öğretmenine istek gönderir; öğretmen izin verince indirir.
-- Kural:
--   * Dosyalar herkese açık sitede durmaz; ornek_dosyalar tablosunda durur, tabloya doğrudan erişim yoktur.
--   * İzin öğrenci × konu (oturum) başınadır; o konunun bütün örnek dosyaları (ana örnek + ek örnekler) açılır.
--   * Öğrenci yalnız kendi şubesinin dersindeki konu için ister. İsteği yalnız o şubenin öğretmeni görür ve yanıtlar.
--   * Reddedilen istek 5 dakika sonra yeniden gönderilebilir. Öğretmen verdiği izni kaldırabilir.
--   * Onaylı personel bütün örnekleri izinsiz indirir.
-- Dosyaların kendisi 36_ornek_dosyalar_yukle.sql ile yüklenir. Mevcut hiçbir tablo ya da satır değişmez.
-- Tekrar çalıştırılabilir. Her UPDATE'te WHERE var (Supabase safeupdate).

begin;

create table if not exists public.ornek_dosyalar (
  ad       text primary key check (ad ~ '^[a-z0-9_]{1,80}\.sb[23]$'),
  icerik   bytea not null check (octet_length(icerik) between 1 and 5000000),
  sha256   text not null,
  yukleme  timestamptz not null default now()
);
create table if not exists public.ornek_konu (
  kod  text not null references public.oturumlar(kod) on update cascade on delete cascade,
  ad   text not null references public.ornek_dosyalar(ad) on update cascade on delete cascade,
  primary key (kod, ad)
);
create table if not exists public.ornek_izinleri (
  id           uuid primary key default gen_random_uuid(),
  ogrenci_id   uuid not null references public.ogrenciler(id) on delete cascade,
  oturum_id    uuid not null references public.oturumlar(id) on delete cascade,
  durum        text not null default 'bekliyor' check (durum in ('bekliyor', 'izinli', 'reddedildi')),
  istek_zaman  timestamptz not null default now(),
  yanit_zaman  timestamptz,
  yanitlayan   uuid references public.profiller(id) on delete set null,
  indirme      int not null default 0,
  son_indirme  timestamptz,
  unique (ogrenci_id, oturum_id)
);
create index if not exists ornek_konu_ad_idx on public.ornek_konu (ad);
create index if not exists ornek_izinleri_oturum_idx on public.ornek_izinleri (oturum_id);
create index if not exists ornek_izinleri_yanitlayan_idx on public.ornek_izinleri (yanitlayan);

alter table public.ornek_dosyalar enable row level security;
alter table public.ornek_konu enable row level security;
alter table public.ornek_izinleri enable row level security;
revoke all on public.ornek_dosyalar, public.ornek_konu, public.ornek_izinleri from public, anon, authenticated;

-- Öğrencinin bu konudaki oturum kimliği (konu öğrencinin şubesinin dersinde ve örneği varsa; yoksa hata)
create or replace function public.ornek_oturum(p_ogr uuid, p_kod text)
returns uuid language plpgsql stable security definer set search_path = public as $$
declare v uuid;
begin
  if p_ogr is null then raise exception 'Oturum süresi doldu. Yeniden giriş yap.'; end if;
  select o.id into v from public.oturumlar o
    join public.ogrenciler g on g.id = p_ogr and g.aktif
    join public.subeler s on s.id = g.sube_id and s.ders_id = o.ders_id
   where o.kod = p_kod and exists (select 1 from public.ornek_konu k where k.kod = o.kod);
  if v is null then raise exception 'Bu konunun örnek dosyası senin dersinde yok.'; end if;
  return v;
end $$;

-- ------------------------------------------------------------------ ÖĞRENCİ (jetonla)
create or replace function public.ogr_ornek_durum(p_token text, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_o uuid;
begin
  v_o := public.ornek_oturum(v_ogr, p_kod);
  return jsonb_build_object('durum',
    (select i.durum from public.ornek_izinleri i where i.ogrenci_id = v_ogr and i.oturum_id = v_o));
end $$;

create or replace function public.ogr_ornek_iste(p_token text, p_kod text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_o uuid; r public.ornek_izinleri;
begin
  v_o := public.ornek_oturum(v_ogr, p_kod);
  if not exists (select 1 from public.ogrenciler g join public.subeler s on s.id = g.sube_id
                  where g.id = v_ogr and s.ogretmen_id is not null) then
    raise exception 'Şubenin öğretmeni henüz belli değil; istek gönderilemedi.';
  end if;
  insert into public.ornek_izinleri (ogrenci_id, oturum_id) values (v_ogr, v_o)
  on conflict (ogrenci_id, oturum_id) do nothing;
  select * into r from public.ornek_izinleri where ogrenci_id = v_ogr and oturum_id = v_o for update;
  if r.durum = 'reddedildi' then
    if r.yanit_zaman > now() - interval '5 minutes' then
      return jsonb_build_object('durum', r.durum, 'hata', 'Öğretmenin az önce yanıtladı. 5 dakika sonra yeniden isteyebilirsin.');
    end if;
    update public.ornek_izinleri set durum = 'bekliyor', istek_zaman = now(), yanit_zaman = null, yanitlayan = null
     where id = r.id returning * into r;
  end if;
  return jsonb_build_object('durum', r.durum);
end $$;

create or replace function public.ogr_ornek_indir(p_token text, p_kod text, p_ad text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_o uuid; v_b bytea;
begin
  v_o := public.ornek_oturum(v_ogr, p_kod);
  if not exists (select 1 from public.ornek_izinleri i
                  where i.ogrenci_id = v_ogr and i.oturum_id = v_o and i.durum = 'izinli') then
    raise exception 'Bu dosya için öğretmeninin izni gerekiyor.';
  end if;
  select d.icerik into v_b from public.ornek_dosyalar d join public.ornek_konu k on k.ad = d.ad
   where k.kod = p_kod and d.ad = p_ad;
  if v_b is null then raise exception 'Dosya bulunamadı.'; end if;
  update public.ornek_izinleri set indirme = indirme + 1, son_indirme = now()
   where ogrenci_id = v_ogr and oturum_id = v_o;
  return jsonb_build_object('ad', p_ad, 'b64', translate(encode(v_b, 'base64'), E'\n', ''));
end $$;

-- ------------------------------------------------------------------ PERSONEL
-- Şubenin kendi öğretmeni: bekleyen istek sayısı (zil)
create or replace function public.ogt_ornek_sayi()
returns int language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then (
    select count(*)::int from public.ornek_izinleri i
      join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif
      join public.subeler s on s.id = g.sube_id and s.ogretmen_id = auth.uid()
     where i.durum = 'bekliyor') else 0 end
$$;

-- Bekleyen istekler ve son 14 günde yanıtlananlar (en çok 40)
create or replace function public.ogt_ornek_istekler()
returns jsonb language sql stable security definer set search_path = public as $$
  with x as (
    select i.*, public.ogrenci_adi(g) as ogr_ad, s.id as s_id, s.ad as s_ad, o.no as o_no, o.baslik as o_baslik
      from public.ornek_izinleri i
      join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif
      join public.subeler s on s.id = g.sube_id and s.ogretmen_id = auth.uid()
      join public.oturumlar o on o.id = i.oturum_id
     where public.aktif_mi()
  ), son as (
    select * from x where durum <> 'bekliyor' and yanit_zaman > now() - interval '14 days' order by yanit_zaman desc limit 40
  )
  select jsonb_build_object(
    'bekleyen', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ogr_ad, 'sube_id', s_id, 'sube_ad', s_ad,
        'no', o_no, 'konu', o_baslik, 'zaman', istek_zaman) order by s_ad, istek_zaman) from x where durum = 'bekliyor'), '[]'::jsonb),
    'son', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ogr_ad, 'sube_id', s_id, 'sube_ad', s_ad,
        'no', o_no, 'konu', o_baslik, 'zaman', yanit_zaman, 'durum', durum, 'indirme', indirme) order by yanit_zaman desc) from son), '[]'::jsonb))
$$;

-- İzin ver / reddet / izni kaldır: yalnız öğrencinin şubesinin öğretmeni. Döner: değişen istek sayısı.
create or replace function public.ogt_ornek_yanitla(p_idler uuid[], p_izin boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_izin is null or coalesce(cardinality(p_idler), 0) not between 1 and 200 then raise exception 'Geçersiz istek.'; end if;
  update public.ornek_izinleri i
     set durum = case when p_izin then 'izinli' else 'reddedildi' end, yanit_zaman = now(), yanitlayan = auth.uid()
    from public.ogrenciler g
   where i.id = any (p_idler) and g.id = i.ogrenci_id and public.sube_sahibi_mi(g.sube_id);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Bu isteği yalnız öğrencinin şubesinin öğretmeni yanıtlar.'; end if;
  return n;
end $$;

-- Onaylı personel örnekleri izinsiz indirir
create or replace function public.ogt_ornek_indir(p_ad text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_b bytea;
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  select icerik into v_b from public.ornek_dosyalar where ad = p_ad;
  if v_b is null then raise exception 'Dosya bulunamadı.'; end if;
  return jsonb_build_object('ad', p_ad, 'b64', translate(encode(v_b, 'base64'), E'\n', ''));
end $$;

revoke all on function public.ornek_oturum(uuid, text), public.ogr_ornek_durum(text, text), public.ogr_ornek_iste(text, text),
  public.ogr_ornek_indir(text, text, text), public.ogt_ornek_sayi(), public.ogt_ornek_istekler(),
  public.ogt_ornek_yanitla(uuid[], boolean), public.ogt_ornek_indir(text) from public, anon, authenticated;
grant execute on function public.ogr_ornek_durum(text, text), public.ogr_ornek_iste(text, text),
  public.ogr_ornek_indir(text, text, text) to anon, authenticated;
grant execute on function public.ogt_ornek_sayi(), public.ogt_ornek_istekler(), public.ogt_ornek_yanitla(uuid[], boolean),
  public.ogt_ornek_indir(text) to authenticated;

notify pgrst, 'reload schema';

commit;
