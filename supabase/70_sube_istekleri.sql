-- 70 · Öğretmen şube açma ve silme isteği gönderir, zümre başkanı onaylar (docs/MIMARI.md 6.63)
--
-- Öğretmen yalnız öğretmeni olduğu kurumda ve onaylı dersinde yeni şube ister, yalnız kendi şubesinin silinmesini ister.
-- İstek, dersin zümresinin başkanına düşer (o zümrede sube_yonet ya da tam yetki). Karar verilene kadar hiçbir şey değişmez.
-- İsteyen kişi zaten karar verecek kişiyse istek beklemez, hemen işlenir.
--
-- "Silme" kayıt silmez: şube arşive kalkar. Öğrenciler, yoklama, kazanım, puan, proje ve mesajlar olduğu gibi durur; şube hiçbir
-- listede görünmez, öğrencisi giriş yapamaz. Zümre başkanı Şubeler sayfasından geri alır.
--
-- Onaysız yol kapatılır: öğretmenin subeler tablosuna doğrudan satır ekleme ve silme izni kalkar (04, 05, 07'den kalmıştı;
-- silme izni şubenin bütün öğrenci kayıtlarını da silebiliyordu). Sitedeki hiçbir ekran bu izni kullanmıyor.
-- Tekrar çalıştırılabilir. Var olan şubelere ve kayıtlara dokunmaz.

begin;

-- ================================================================ 1. TABLOLAR (doğrudan erişim yok, yalnız işlevler)
create table if not exists public.sube_istekleri (
  id            uuid primary key default gen_random_uuid(),
  tur           text not null check (tur in ('ekle','sil')),
  durum         text not null default 'bekliyor' check (durum in ('bekliyor','onaylandi','reddedildi','vazgecildi')),
  ogretmen_id   uuid not null references public.profiller(id) on delete cascade,
  kurum_id      uuid not null references public.kurumlar(id) on delete cascade,
  ders_id       uuid references public.dersler(id) on delete cascade,
  sube_id       uuid references public.subeler(id) on delete set null, -- ekle: onaylanınca açılan şube
  ad            text not null check (char_length(btrim(ad)) between 1 and 60),
  ders_gunu     smallint check (ders_gunu between 1 and 7),
  aciklama      text check (char_length(aciklama) <= 300),
  red_nedeni    text check (char_length(red_nedeni) <= 300),
  olusturma     timestamptz not null default now(),
  karar_tarihi  timestamptz,
  karar_veren   uuid references public.profiller(id) on delete set null
);
create index if not exists sube_istekleri_ogretmen on public.sube_istekleri (ogretmen_id, olusturma desc);
create index if not exists sube_istekleri_kurum on public.sube_istekleri (kurum_id);
create index if not exists sube_istekleri_ders on public.sube_istekleri (ders_id);
create unique index if not exists sube_istekleri_tek_sil on public.sube_istekleri (sube_id) where durum = 'bekliyor' and tur = 'sil';
create unique index if not exists sube_istekleri_tek_ekle on public.sube_istekleri (ogretmen_id, kurum_id, ders_id, lower(btrim(ad)))
  where durum = 'bekliyor' and tur = 'ekle';

-- Arşivdeki şube: satırı subeler'de durur, öğretmeni boşalır. Geri almak için eski öğretmeni ve programdaki dersleri burada.
create table if not exists public.sube_arsivi (
  sube_id        uuid primary key references public.subeler(id) on delete cascade,
  ogretmen_id    uuid references public.profiller(id) on delete set null,
  program        uuid[] not null default '{}',
  zaman          timestamptz not null default now(),
  kim            uuid references public.profiller(id) on delete set null
);

alter table public.sube_istekleri enable row level security;
alter table public.sube_arsivi enable row level security;
revoke all on public.sube_istekleri, public.sube_arsivi from public, anon, authenticated;

-- ================================================================ 2. ONAYSIZ YOLLAR KAPANIR
drop policy if exists sube_ekle on public.subeler;
drop policy if exists sube_sil on public.subeler;
revoke insert, delete, truncate on public.subeler from authenticated;

-- ================================================================ 3. YARDIMCILAR
create or replace function public.sube_arsivde_mi(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sube_arsivi where sube_id = s)
$$;

-- Bu dersin şube isteğine kim karar verir: dersin zümresinin başkanı ya da tam yetkili
create or replace function public.sube_onaylar_mi(p_ders uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.aktif_mi() and (public.tam_yetkili() or public.zumrede_yetkim('sube_yonet', public.ders_zumresi(p_ders))), false)
$$;

-- Yeni şube isteğinin önünde engel var mı; yoksa null. Gönderirken de onaylarken de aynı denetim çalışır.
create or replace function public.sube_istek_engeli(p_ogretmen uuid, p_kurum uuid, p_ders uuid, p_ad text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when not exists (select 1 from public.profiller where id = p_ogretmen and durum = 'aktif' and 'sinif_yonet' = any(yetkiler)) then 'Öğretmenin hesabı aktif değil ya da şube yetkisi yok.'
    when not exists (select 1 from public.kurumlar where id = p_kurum and aktif) then 'Bu kurum kapalı.'
    when not exists (select 1 from public.kurum_uyeleri where kurum_id = p_kurum and kisi_id = p_ogretmen and gorev = 'ogretmen') then 'Öğretmen bu kurumda kayıtlı değil.'
    when not exists (select 1 from public.dersler where id = p_ders and aktif and not coalesce(arsiv, false)) then 'Bu ders şu an açık değil.'
    when not exists (select 1 from public.ogretmen_ders where ogretmen_id = p_ogretmen and ders_id = p_ders and durum = 'onaylandi') then 'Bu ders öğretmenin onaylı dersleri arasında değil.'
    when not public.ders_turu_uyar(p_ders, p_kurum) then 'Bu ders bu kurum türünde verilmiyor.'
    when exists (select 1 from public.subeler where ogretmen_id = p_ogretmen and kurum_id = p_kurum and ders_id = p_ders
                  and lower(btrim(ad)) = lower(btrim(p_ad))) then 'Bu derste aynı adlı bir şube zaten var.'
  end
$$;

create or replace function public.sube_kayit_sayisi(p_sube uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'ogrenci', (select count(*)::int from public.ogrenciler where sube_id = p_sube and aktif),
    'yoklama', (select count(*)::int from public.yoklamalar where sube_id = p_sube),
    'proje', (select count(*)::int from public.ogrenci_projeleri where sube_id = p_sube))
$$;

-- Şubeyi açar. Başlangıcı ve bu haftanın konusunu 55'in tetikleyicileri yazar.
create or replace function public.sube_istek_ac(p_ogretmen uuid, p_kurum uuid, p_ders uuid, p_ad text, p_gun smallint) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_engel text := public.sube_istek_engeli(p_ogretmen, p_kurum, p_ders, p_ad);
begin
  if v_engel is not null then raise exception '%', v_engel using errcode = '22023'; end if;
  begin
    insert into public.subeler (kurum_id, ad, ders_gunu, ogretmen_id, ders_id, guncel_oturum_id)
    values (p_kurum, btrim(p_ad), p_gun, p_ogretmen, p_ders, (select id from public.oturumlar where ders_id = p_ders order by no limit 1))
    returning id into v_id;
  exception when unique_violation then raise exception 'Bu derste aynı adlı bir şube zaten var.' using errcode = '22023';
  end;
  perform public.kayit_ekle('sube_istek_ac', v_id::text, jsonb_build_object('kurum', p_kurum, 'ogretmen', p_ogretmen, 'ders', p_ders, 'ad', btrim(p_ad)));
  return v_id;
end $$;

-- Şubeyi arşive kaldırır. Öğretmeni boşalınca programındaki dersler de ayrılır (56); hangileri olduğu geri alma için saklanır.
create or replace function public.sube_arsivle(p_sube uuid, p_ogretmen uuid) returns void
language plpgsql security definer set search_path = public as $$
declare s public.subeler; v_prg uuid[];
begin
  select * into s from public.subeler where id = p_sube for update;
  if s.id is null or public.sube_arsivde_mi(p_sube) then raise exception 'Şube bulunamadı.' using errcode = '22023'; end if;
  if s.ogretmen_id is distinct from p_ogretmen then raise exception 'Şube artık bu öğretmende değil.' using errcode = '22023'; end if;
  select coalesce(array_agg(id), '{}') into v_prg from public.program_dersleri where sube_id = p_sube;
  update public.subeler set ogretmen_id = null where id = p_sube;
  insert into public.sube_arsivi (sube_id, ogretmen_id, program, kim) values (p_sube, s.ogretmen_id, v_prg, auth.uid());
  perform public.kayit_ekle('sube_arsivle', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ogretmen', s.ogretmen_id, 'ders', s.ders_id, 'ad', s.ad)
    || public.sube_kayit_sayisi(p_sube));
end $$;

-- Arşivdeki şube değiştirilemez ve kalıcı silinemez; yalnız dersin konusu silinince güncel konusu kayabilir.
create or replace function public.sube_arsiv_koru() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.sube_arsivde_mi(old.id) and (tg_op = 'DELETE' or (to_jsonb(new) - 'guncel_oturum_id') is distinct from (to_jsonb(old) - 'guncel_oturum_id')) then
    raise exception 'Bu şube arşivde. Önce Şubeler sayfasından geri al.' using errcode = '22023';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists sube_arsiv_koru on public.subeler;
create trigger sube_arsiv_koru before update or delete on public.subeler for each row execute function public.sube_arsiv_koru();

-- ================================================================ 4. ÖĞRETMEN
-- Kendi istekleri (bekleyenler ve son 60 günün kararları), kendi şubelerinin kayıt sayıları, istemeden açabileceği dersler.
-- Kararı kimin verdiği dönmez: öğretmen yalnız "zümre başkanı" görür (4.3).
create or replace function public.sube_isteklerim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then raise exception 'Şube yetkin yok' using errcode = '42501'; end if;
  return jsonb_build_object(
    'dogrudan', coalesce((select jsonb_agg(distinct x.ders_id) from (
        select ders_id from public.ogretmen_ders where ogretmen_id = auth.uid() and durum = 'onaylandi'
        union select ders_id from public.subeler where ogretmen_id = auth.uid()) x where public.sube_onaylar_mi(x.ders_id)), '[]'::jsonb),
    'subeler', coalesce((select jsonb_object_agg(s.id, public.sube_kayit_sayisi(s.id)) from public.subeler s where s.ogretmen_id = auth.uid()), '{}'::jsonb),
    'istekler', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'tur', i.tur, 'durum', i.durum, 'kurum_id', i.kurum_id, 'sube_id', i.sube_id,
          'ad', i.ad, 'ders_gunu', i.ders_gunu, 'ders', d.ad, 'aciklama', i.aciklama, 'red_nedeni', i.red_nedeni,
          'olusturma', i.olusturma, 'karar_tarihi', i.karar_tarihi) order by (i.durum <> 'bekliyor'), coalesce(i.karar_tarihi, i.olusturma) desc)
        from public.sube_istekleri i left join public.dersler d on d.id = i.ders_id
       where i.ogretmen_id = auth.uid() and i.durum <> 'vazgecildi' and (i.durum = 'bekliyor' or i.karar_tarihi > now() - interval '60 days')), '[]'::jsonb));
end $$;

create or replace function public.sube_ekle_iste(p_kurum uuid, p_ders uuid, p_ad text, p_ders_gunu integer default null, p_aciklama text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ben uuid := auth.uid(); v_ad text := btrim(regexp_replace(coalesce(p_ad, ''), '\s+', ' ', 'g')); v_engel text; v_id uuid; v_sube uuid;
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then raise exception 'Şube yetkin yok' using errcode = '42501'; end if;
  perform 1 from public.profiller where id = v_ben for update; -- iki kez basılırsa sıraya girer
  if char_length(v_ad) not between 1 and 60 then raise exception 'Şube adı 1 ile 60 karakter arasında olmalı.' using errcode = '22023'; end if;
  if p_ders_gunu is not null and p_ders_gunu not between 1 and 7 then raise exception 'Geçersiz ders günü.' using errcode = '22023'; end if;
  v_engel := public.sube_istek_engeli(v_ben, p_kurum, p_ders, v_ad);
  if v_engel is not null then raise exception '%', v_engel using errcode = '22023'; end if;
  if public.sube_onaylar_mi(p_ders) then
    v_sube := public.sube_istek_ac(v_ben, p_kurum, p_ders, v_ad, p_ders_gunu::smallint);
    return jsonb_build_object('durum', 'onaylandi', 'sube_id', v_sube);
  end if;
  if (select count(*) from public.sube_istekleri where ogretmen_id = v_ben and durum = 'bekliyor') >= 20 then
    raise exception 'Bekleyen 20 isteğin var. Önce onların yanıtlanmasını bekle.' using errcode = '22023'; end if;
  begin
    insert into public.sube_istekleri (tur, ogretmen_id, kurum_id, ders_id, ad, ders_gunu, aciklama)
    values ('ekle', v_ben, p_kurum, p_ders, v_ad, p_ders_gunu, nullif(left(btrim(coalesce(p_aciklama, '')), 300), '')) returning id into v_id;
  exception when unique_violation then raise exception 'Bu şube için zaten bekleyen bir isteğin var.' using errcode = '22023';
  end;
  perform public.kayit_ekle('sube_istek', v_id::text, jsonb_build_object('tur', 'ekle', 'kurum', p_kurum, 'ders', p_ders, 'ad', v_ad));
  return jsonb_build_object('durum', 'bekliyor', 'id', v_id);
end $$;

create or replace function public.sube_sil_iste(p_sube uuid, p_aciklama text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ben uuid := auth.uid(); s public.subeler; v_id uuid;
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then raise exception 'Şube yetkin yok' using errcode = '42501'; end if;
  select * into s from public.subeler where id = p_sube and ogretmen_id = v_ben for update;
  if s.id is null then raise exception 'Bu şube sende değil.' using errcode = '42501'; end if;
  if public.sube_onaylar_mi(s.ders_id) then
    perform public.sube_arsivle(p_sube, v_ben);
    return jsonb_build_object('durum', 'onaylandi');
  end if;
  begin
    insert into public.sube_istekleri (tur, ogretmen_id, kurum_id, ders_id, sube_id, ad, ders_gunu, aciklama)
    values ('sil', v_ben, s.kurum_id, s.ders_id, s.id, left(btrim(s.ad), 60), s.ders_gunu, nullif(left(btrim(coalesce(p_aciklama, '')), 300), '')) returning id into v_id;
  exception when unique_violation then raise exception 'Bu şube için zaten bekleyen bir isteğin var.' using errcode = '22023';
  end;
  perform public.kayit_ekle('sube_istek', v_id::text, jsonb_build_object('tur', 'sil', 'kurum', s.kurum_id, 'ders', s.ders_id, 'sube', s.id, 'ad', s.ad));
  return jsonb_build_object('durum', 'bekliyor', 'id', v_id);
end $$;

create or replace function public.sube_istek_vazgec(p_istek uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil' using errcode = '42501'; end if;
  update public.sube_istekleri set durum = 'vazgecildi', karar_tarihi = now() where id = p_istek and ogretmen_id = auth.uid() and durum = 'bekliyor';
  if not found then raise exception 'Bu istek yanıtlanmış ya da sana ait değil.' using errcode = '22023'; end if;
end $$;

-- ================================================================ 5. ZÜMRE BAŞKANI
create or replace function public.sube_istek_sayi() returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.sube_istekleri i where i.durum = 'bekliyor' and public.sube_onaylar_mi(i.ders_id)
$$;

create or replace function public.sube_istekleri_bekleyen() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'tur', i.tur, 'ad', i.ad, 'ders_gunu', i.ders_gunu, 'aciklama', i.aciklama, 'olusturma', i.olusturma,
      'ogretmen', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta), 'kurum', k.ad, 'ders', d.ad, 'sinif', d.sinif,
      'engel', case when i.tur = 'ekle' then public.sube_istek_engeli(i.ogretmen_id, i.kurum_id, i.ders_id, i.ad)
                    when s.id is null then 'Şube artık yok.'
                    when s.ogretmen_id is distinct from i.ogretmen_id then 'Şube artık bu öğretmende değil.' end)
      || case when i.tur = 'sil' and s.id is not null then public.sube_kayit_sayisi(s.id) else '{}'::jsonb end
    order by i.olusturma), '[]'::jsonb)
    from public.sube_istekleri i
    join public.profiller p on p.id = i.ogretmen_id
    join public.kurumlar k on k.id = i.kurum_id
    left join public.dersler d on d.id = i.ders_id
    left join public.subeler s on s.id = i.sube_id
   where i.durum = 'bekliyor' and public.sube_onaylar_mi(i.ders_id)
$$;

create or replace function public.sube_istek_karar(p_istek uuid, p_onay boolean, p_neden text default null) returns void
language plpgsql security definer set search_path = public as $$
declare i public.sube_istekleri; v_sube uuid; v_neden text := nullif(left(btrim(coalesce(p_neden, '')), 300), '');
begin
  select * into i from public.sube_istekleri where id = p_istek for update;
  if i.id is null or not public.sube_onaylar_mi(i.ders_id) then raise exception 'Bu isteğe karar verme yetkin yok' using errcode = '42501'; end if;
  if i.durum <> 'bekliyor' then raise exception 'Bu istek zaten kapanmış.' using errcode = '22023'; end if;
  if p_onay is null then raise exception 'Karar seçilmedi.' using errcode = '22023'; end if;
  v_sube := i.sube_id;
  if p_onay and i.tur = 'ekle' then v_sube := public.sube_istek_ac(i.ogretmen_id, i.kurum_id, i.ders_id, i.ad, i.ders_gunu);
  elsif p_onay then perform public.sube_arsivle(i.sube_id, i.ogretmen_id); end if;
  update public.sube_istekleri set durum = case when p_onay then 'onaylandi' else 'reddedildi' end, sube_id = v_sube,
         red_nedeni = case when p_onay then null else v_neden end, karar_tarihi = now(), karar_veren = auth.uid()
   where id = p_istek;
  perform public.kayit_ekle('sube_istek_karar', p_istek::text, jsonb_build_object('onay', p_onay, 'tur', i.tur, 'ogretmen', i.ogretmen_id, 'kurum', i.kurum_id, 'ad', i.ad));
end $$;

-- Arşiv listesi ve geri alma (Şubeler sayfası)
create or replace function public.sube_arsiv_listesi(p_kurum uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'ders', d.ad, 'zaman', a.zaman,
      'ogretmen', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta)) || public.sube_kayit_sayisi(s.id) order by a.zaman desc), '[]'::jsonb)
    from public.sube_arsivi a join public.subeler s on s.id = a.sube_id
    left join public.dersler d on d.id = s.ders_id left join public.profiller p on p.id = a.ogretmen_id
   where s.kurum_id = p_kurum and public.sube_onaylar_mi(s.ders_id)
$$;

-- Şube eski öğretmenine döner; o artık bu dersi bu kurumda vermiyorsa şube boş açılır ve başka öğretmen alabilir.
create or replace function public.sube_geri_al(p_sube uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.sube_arsivi; s public.subeler; v_ogr uuid;
begin
  select * into s from public.subeler where id = p_sube for update;
  select * into a from public.sube_arsivi where sube_id = p_sube for update;
  if s.id is null or not public.sube_onaylar_mi(s.ders_id) then raise exception 'Bu şubeyi geri alma yetkin yok' using errcode = '42501'; end if;
  if a.sube_id is null then raise exception 'Bu şube arşivde değil.' using errcode = '22023'; end if;
  if exists (select 1 from public.subeler x where x.ogretmen_id = a.ogretmen_id and x.kurum_id = s.kurum_id and x.ders_id = s.ders_id and lower(btrim(x.ad)) = lower(btrim(s.ad))) then
    raise exception 'Öğretmenin bu derste aynı adlı yeni bir şubesi var. Önce onun adını değiştir.' using errcode = '22023'; end if;
  if public.sube_istek_engeli(a.ogretmen_id, s.kurum_id, s.ders_id, s.ad) is null then v_ogr := a.ogretmen_id; end if;
  delete from public.sube_arsivi where sube_id = p_sube;
  update public.subeler set ogretmen_id = v_ogr where id = p_sube;
  if v_ogr is not null then
    update public.program_dersleri d set sube_id = p_sube from public.program_gunleri g
     where d.id = any(a.program) and d.sube_id is null and g.id = d.gun_id and g.ogretmen_id = v_ogr and g.kurum_id = s.kurum_id;
  end if;
  perform public.kayit_ekle('sube_geri_al', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ogretmen', v_ogr, 'ders', s.ders_id, 'ad', s.ad));
  return jsonb_build_object('ogretmen', v_ogr is not null);
end $$;

-- ================================================================ 6. ARŞİVDEKİ ŞUBE HİÇBİR LİSTEDE GÖRÜNMEZ (gövdeler aynı, yalnız arşiv koşulu eklendi)
drop policy if exists sube_oku on public.subeler;
create policy sube_oku on public.subeler for select to authenticated using (
  not public.sube_arsivde_mi(id) and (
  (ogretmen_id = auth.uid() and public.aktif_mi())
  or public.zumreyi_gorur_mu(public.ders_zumresi(ders_id))
  or (kurum_id is not null and public.kurumu_gorur_mu(kurum_id))));
drop policy if exists sube_kurum_oku on public.subeler;
create policy sube_kurum_oku on public.subeler for select to authenticated
  using (public.kurumda_sube_kurar_mi(kurum_id) and not public.sube_arsivde_mi(id));

create or replace function public.subeyi_gorur_mu(s uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subeler sb
    where sb.id = s and not public.sube_arsivde_mi(s) and (
      (sb.ogretmen_id = auth.uid() and public.aktif_mi())
      or public.zumreyi_gorur_mu(public.ders_zumresi(sb.ders_id))
      or (sb.kurum_id is not null and public.kurumu_gorur_mu(sb.kurum_id))))
$$;

create or replace function public.subeyi_kurar_mi(s uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.kurumda_sube_kurar_mi(kurum_id) from public.subeler where id = s and not public.sube_arsivde_mi(s)), false)
$$;

create or replace function public.kurum_sube_verisi(p_kurum uuid DEFAULT NULL::uuid)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_kurumlar jsonb; v_subeler jsonb := '[]'::jsonb; v_ogretmen jsonb := '[]'::jsonb; v_genis boolean;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil' using errcode = '42501'; end if;
  v_genis := public.tam_yetkili() or public.yetkim('kurum_yonet') or public.yetkim('sube_yonet');
  select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur, 'aktif', k.aktif) order by k.aktif desc, k.ad), '[]'::jsonb)
    into v_kurumlar from public.kurumlar k where public.kurumda_sube_kurar_mi(k.id);
  if p_kurum is not null then
    if not public.kurumda_sube_kurar_mi(p_kurum) then raise exception 'Bu kurumda şube açma yetkin yok' using errcode = '42501'; end if;
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', s.id, 'ad', s.ad, 'ders_id', s.ders_id, 'ders_ad', d.ad, 'ders_sinif', d.sinif,
             'ogretmen_id', s.ogretmen_id, 'ogretmen_ad', p.ad_soyad, 'ders_gunu', s.ders_gunu,
             'baslangic', s.baslangic, 'sinif_kodu', s.sinif_kodu,
             'ogr_sayi', (select count(*) from public.ogrenciler o where o.sube_id = s.id and o.aktif),
             'yoklama_sayi', (select count(*) from public.yoklamalar y where y.sube_id = s.id))
           order by s.ad, d.ad), '[]'::jsonb)
      into v_subeler
      from public.subeler s
      left join public.dersler d on d.id = s.ders_id
      left join public.profiller p on p.id = s.ogretmen_id
     where s.kurum_id = p_kurum and not public.sube_arsivde_mi(s.id);
    -- Atanabilir öğretmen: aktif ve şube yetkisi olan kişi. Yalnız sube_kur'u olan (kurum yöneticisi)
    -- yalnızca kendi kurumunun öğretmenlerini görür.
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta),
             'kurumda', exists (select 1 from public.kurum_uyeleri u where u.kurum_id = p_kurum and u.kisi_id = p.id and u.gorev = 'ogretmen'),
             'dersler', coalesce((select jsonb_agg(od.ders_id) from public.ogretmen_ders od where od.ogretmen_id = p.id and od.durum = 'onaylandi'), '[]'::jsonb))
           order by p.ad_soyad), '[]'::jsonb)
      into v_ogretmen
      from public.profiller p
     where p.durum = 'aktif' and 'sinif_yonet' = any(p.yetkiler)
       and (v_genis or exists (select 1 from public.kurum_uyeleri u where u.kurum_id = p_kurum and u.kisi_id = p.id and u.gorev = 'ogretmen'));
  end if;
  return jsonb_build_object('kurumlar', v_kurumlar, 'subeler', v_subeler, 'ogretmenler', v_ogretmen);
end $$;

create or replace function public.ogretmen_sube_secenekleri()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then
    raise exception 'Şube yetkin yok' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', k.id, 'ad', k.ad,
             'bos_subeler', coalesce((
               select jsonb_agg(jsonb_build_object(
                        'id', s.id, 'ad', s.ad, 'ders_gunu', s.ders_gunu,
                        'ogr_sayi', (select count(*) from public.ogrenciler o where o.sube_id = s.id and o.aktif))
                      order by s.ad)
                 from public.subeler s where s.kurum_id = k.id and s.ogretmen_id is null and not public.sube_arsivde_mi(s.id)), '[]'::jsonb))
           order by k.ad)
      from public.kurumlar k
     where k.aktif and exists (select 1 from public.kurum_uyeleri u
                                where u.kurum_id = k.id and u.kisi_id = auth.uid() and u.gorev = 'ogretmen')
  ), '[]'::jsonb);
end $$;

-- Öğrenci: sınıf kodu bulunmaz, PIN'le girilmez, açık oturumu çalışmaz. Şube geri alınınca hepsi kendiliğinden düzelir.
create or replace function public.ogr_sube_dogrula(p_sinif_kodu text, p_kurum_id uuid DEFAULT NULL::uuid)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_kod text := upper(btrim(coalesce(p_sinif_kodu, '')));
  v_sube record;
  v_ogr jsonb;
begin
  if char_length(v_kod) < 4 then
    raise exception 'Sınıf kodu en az 4 karakter olmalıdır.';
  end if;
  if p_kurum_id is null and exists (select 1 from public.kurumlar where aktif) then
    raise exception 'Önce kurumunu (Bilgi Evi ya da Çocuk Üniversitesi) seç.';
  end if;

  select s.id, s.ad, s.sinif_kodu, s.kurum_id, k.ad as kurum_ad,
         d.kod as ders_kod, d.ad as ders_ad, d.sinif as ders_sinif,
         go.no as guncel_no, go.kod as guncel_kod, go.baslik as guncel_baslik
    into v_sube
    from public.subeler s
    join public.dersler d on d.id = s.ders_id
    left join public.kurumlar k on k.id = s.kurum_id
    left join public.oturumlar go on go.id = s.guncel_oturum_id
   where upper(s.sinif_kodu) = v_kod
     and (p_kurum_id is null or s.kurum_id = p_kurum_id)
     and not public.sube_arsivde_mi(s.id)
   limit 1;

  if v_sube.id is null then
    -- Kodun başka kurumda olup olmadığını söylemiyoruz (kod tahmini zorlaşsın)
    raise exception 'Seçtiğin kurumda bu sınıf kodu yok. Kurumunu ve öğretmeninin verdiği sınıf kodunu kontrol et.';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', g.id,
    'etiket', g.etiket,
    'gorunen_ad', coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket)
  ) order by coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket), g.etiket), '[]'::jsonb)
    into v_ogr
    from public.ogrenciler g
   where g.sube_id = v_sube.id and g.aktif = true;

  return jsonb_build_object(
    'sube', jsonb_build_object(
      'id', v_sube.id, 'ad', v_sube.ad, 'sinif_kodu', v_sube.sinif_kodu,
      'kurum_ad', coalesce(v_sube.kurum_ad, ''),
      'ders_kod', v_sube.ders_kod, 'ders_ad', v_sube.ders_ad, 'ders_sinif', v_sube.ders_sinif,
      'guncel_no', v_sube.guncel_no, 'guncel_kod', v_sube.guncel_kod, 'guncel_baslik', v_sube.guncel_baslik),
    'ogrenciler', v_ogr);
end $$;

create or replace function public.ogr_giris(p_ogrenci_id uuid, p_pin text, p_kurum_id uuid DEFAULT NULL::uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_ogr public.ogrenciler;
  v_kurum uuid;
  v_token text;
begin
  select * into v_ogr from public.ogrenciler where id = p_ogrenci_id and aktif = true;
  if v_ogr.id is null then
    raise exception 'Öğrenci kaydı bulunamadı.';
  end if;
  if public.sube_arsivde_mi(v_ogr.sube_id) then raise exception 'Bu sınıf kapatıldı. Öğretmenine sor.'; end if;
  select kurum_id into v_kurum from public.subeler where id = v_ogr.sube_id;
  if exists (select 1 from public.kurumlar where aktif)
     and (p_kurum_id is null or v_kurum is distinct from p_kurum_id) then
    raise exception 'Seçtiğin kurum bu sınıfın kurumu değil. Kurumunu kontrol et.';
  end if;
  if v_ogr.pin <> btrim(coalesce(p_pin, '')) then
    raise exception 'PIN kodu hatalı. Öğretmeninin verdiği 4 haneli PIN kodunu kontrol et.';
  end if;

  delete from public.ogrenci_oturumlari where ogrenci_id = v_ogr.id and bitis <= now();
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.ogrenci_oturumlari (anahtar, ogrenci_id) values (v_token, v_ogr.id);
  return jsonb_build_object('token', v_token, 'profil', public.ogr_profil(v_token));
end $$;

create or replace function public.ogr_token_bul(p_token text)
returns uuid
language sql stable security definer set search_path = public as $$
  select o.ogrenci_id
    from public.ogrenci_oturumlari o
    join public.ogrenciler g on g.id = o.ogrenci_id
   where o.anahtar = p_token
     and o.bitis > now()
     and g.aktif = true
     and not public.sube_arsivde_mi(g.sube_id)
   limit 1
$$;

-- ================================================================ 7. İZİNLER (sube_oku kuralı sube_arsivde_mi'yi çağırdığı için o da açık)
revoke all on function public.sube_arsivde_mi(uuid), public.sube_onaylar_mi(uuid), public.sube_istek_engeli(uuid, uuid, uuid, text), public.sube_kayit_sayisi(uuid),
  public.sube_istek_ac(uuid, uuid, uuid, text, smallint), public.sube_arsivle(uuid, uuid), public.sube_arsiv_koru(), public.sube_isteklerim(),
  public.sube_ekle_iste(uuid, uuid, text, integer, text), public.sube_sil_iste(uuid, text), public.sube_istek_vazgec(uuid), public.sube_istek_sayi(),
  public.sube_istekleri_bekleyen(), public.sube_istek_karar(uuid, boolean, text), public.sube_arsiv_listesi(uuid), public.sube_geri_al(uuid)
  from public, anon, authenticated;
grant execute on function public.sube_arsivde_mi(uuid), public.sube_isteklerim(), public.sube_ekle_iste(uuid, uuid, text, integer, text), public.sube_sil_iste(uuid, text),
  public.sube_istek_vazgec(uuid), public.sube_istek_sayi(), public.sube_istekleri_bekleyen(), public.sube_istek_karar(uuid, boolean, text),
  public.sube_arsiv_listesi(uuid), public.sube_geri_al(uuid) to authenticated;

commit;
