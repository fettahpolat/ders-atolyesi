-- Ders Atölyesi · 41: Öğretmen ekleme, düzenleme, silme (docs/MIMARI.md 6.31)
--   1) İki eski işlevde hata: ogretmen_ders'in tekil anahtarı (öğretmen, ders, dönem); "on conflict (ogretmen_id, ders_id)"
--      ona uymadığı için ders seçerek öğretmen eklemek ve şubenin öğretmenini değiştirmek hata veriyordu.
--      Yalnız bu satır değişti.
--   2) ogretmen_guncelle: site hesabının adı, bilgi evleri ve dersleri tek kayıtta
--      ogretmen_sil     : hesabı kalıcı siler; şubesi ya da hazırladığı içerik varsa reddeder (öğrenci kaydı silinmesin)
--   3) idari_ogretmenler + idari_ogretmen_adi / idari_ogretmen_sil: İdari işlerin öğretmen listesi (site hesabı gerekmez)
-- Çalıştırınca hiçbir satır değişmez ya da silinmez. Tekrar çalıştırılabilir. Önce 13, 38 ve 40 çalışmış olmalı.

-- ================================================================ 1. DÜZELTME
create or replace function public.ogretmen_kurum_ve_ders_ata(
  p_kisi uuid, p_ad_soyad text default null, p_kurum uuid default null, p_ders uuid default null,
  p_unvan text default 'ogretmen', p_zumre uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  o public.profiller;
  u public.unvanlar;
  tam boolean := public.tam_yetkili();
  v_zumre uuid;
  v_unvan text;
  v_ad text := nullif(btrim(coalesce(p_ad_soyad, '')), '');
begin
  if not (tam or public.yetkim('uye_onayla')) then
    raise exception 'Bu işlem için yetkin yok' using errcode = '42501';
  end if;
  select * into o from public.profiller where id = p_kisi;
  if o.id is null then
    raise exception 'Öğretmen profili henüz oluşmadı; birkaç saniye sonra tekrar deneyin.';
  end if;
  if not tam then
    if p_kisi = auth.uid() then
      raise exception 'Kendi hesabını bu yolla değiştiremezsin';
    end if;
    if public.ust_yetkili_mi(p_kisi) then
      raise exception 'Bu kişiyi yalnızca tam yetkili düzenleyebilir';
    end if;
    if o.durum <> 'beklemede' and o.zumre_id is distinct from public.benim_zumrem() then
      raise exception 'Bu öğretmen senin zümrende değil';
    end if;
    if p_kurum is not null and not (public.yetkim('kurum_yonet') or public.kurumda_mi(p_kurum, 'yonetici')
        or public.kurumda_mi(p_kurum, 'ogretmen')) then
      raise exception 'Bu kuruma öğretmen ekleme yetkin yok';
    end if;
  end if;

  v_unvan := case when tam then coalesce(nullif(p_unvan, ''), 'ogretmen') else 'ogretmen' end;
  select * into u from public.unvanlar where kod = v_unvan;
  if u.kod is null then raise exception 'Unvan bulunamadı'; end if;

  v_zumre := case when tam then coalesce(p_zumre, o.zumre_id, public.benim_zumrem()) else public.benim_zumrem() end;

  update public.profiller
     set ad_soyad = coalesce(v_ad, ad_soyad),
         durum = 'aktif',
         unvan = u.kod,
         yetkiler = u.yetkiler,
         zumre_id = v_zumre
   where id = p_kisi;

  if p_kurum is not null and exists (select 1 from public.kurumlar where id = p_kurum) then
    insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev)
    values (p_kurum, p_kisi, 'ogretmen')
    on conflict do nothing;
  end if;

  if p_ders is not null and exists (select 1 from public.dersler where id = p_ders) then
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
    values (p_kisi, p_ders, 'onaylandi', auth.uid(), now())
    on conflict (ogretmen_id, ders_id, donem_id) do update
      set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now();
  end if;

  perform public.kayit_ekle('ogretmen_ekle', p_kisi::text,
    jsonb_build_object('ad', coalesce(v_ad, o.ad_soyad), 'eposta', o.eposta, 'unvan', u.kod, 'kurum', p_kurum, 'ders', p_ders));
end $$;

create or replace function public.sube_yonet(
  p_sube uuid, p_kurum uuid default null, p_ogretmen uuid default null, p_ad text default null,
  p_ders_gunu smallint default null, p_baslangic date default null)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler; o public.profiller; v_kurum uuid; v_ogr uuid; v_ad text := nullif(btrim(coalesce(p_ad, '')), '');
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not (public.tam_yetkili() or public.yetkim('kurum_yonet')
          or public.zumrede_yetkim('sube_yonet', public.ders_zumresi(s.ders_id))) then
    raise exception 'Bu şubeyi değiştirme yetkin yok' using errcode = '42501';
  end if;
  if v_ad is not null and char_length(v_ad) > 60 then raise exception 'Şube adı en çok 60 karakter'; end if;
  v_kurum := coalesce(p_kurum, s.kurum_id);
  v_ogr := coalesce(p_ogretmen, s.ogretmen_id);
  if not exists (select 1 from public.kurumlar where id = v_kurum) then raise exception 'Kurum bulunamadı'; end if;
  if v_ogr <> s.ogretmen_id then
    select * into o from public.profiller where id = v_ogr;
    if o.id is null or o.durum <> 'aktif' then raise exception 'Öğretmen bulunamadı ya da hesabı aktif değil'; end if;
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
    values (v_ogr, s.ders_id, 'onaylandi', auth.uid(), now())
    on conflict (ogretmen_id, ders_id, donem_id) do update set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now();
  end if;
  insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev) values (v_kurum, v_ogr, 'ogretmen') on conflict do nothing;
  update public.subeler
     set kurum_id = v_kurum, ogretmen_id = v_ogr, ad = coalesce(v_ad, ad),
         ders_gunu = coalesce(p_ders_gunu, ders_gunu), baslangic = coalesce(p_baslangic, baslangic)
   where id = p_sube;
  perform public.kayit_ekle('sube_yonet', p_sube::text, jsonb_build_object(
    'eski_kurum', s.kurum_id, 'kurum', v_kurum, 'eski_ogretmen', s.ogretmen_id, 'ogretmen', v_ogr,
    'ad', coalesce(v_ad, s.ad), 'ders_gunu', p_ders_gunu, 'baslangic', p_baslangic));
end $$;

-- ================================================================ 2. SİTE HESABI: DÜZENLE, SİL
-- Kim: tam yetkili herkesi; uye_onayla yetkisi olan yalnız kendi zümresinin üst yetkisi olmayan öğretmenini.
create or replace function public.ogretmen_denetle(p_kisi uuid) returns public.profiller
language plpgsql stable security definer set search_path = public as $$
declare o public.profiller; tam boolean := public.tam_yetkili();
begin
  if not (tam or public.yetkim('uye_onayla')) then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  select * into o from public.profiller where id = p_kisi;
  if o.id is null then raise exception 'Öğretmen bulunamadı'; end if;
  if not tam then
    if p_kisi = auth.uid() then raise exception 'Kendi hesabını bu yolla değiştiremezsin'; end if;
    if public.ust_yetkili_mi(p_kisi) then raise exception 'Bu kişiyi yalnızca tam yetkili değiştirebilir'; end if;
    if o.zumre_id is distinct from public.benim_zumrem() then raise exception 'Bu öğretmen senin zümrende değil'; end if;
  end if;
  return o;
end $$;

-- p_kurumlar / p_dersler: işaretli olanların tamamı; null ise dokunulmaz. Kapalı kurum, arşivdeki ders ve
-- (tam yetkili değilse) başka zümrenin dersi kapsam dışıdır, olduğu gibi kalır.
create or replace function public.ogretmen_guncelle(p_kisi uuid, p_ad text, p_kurumlar uuid[] default null, p_dersler uuid[] default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  o public.profiller := public.ogretmen_denetle(p_kisi);
  tam boolean := public.tam_yetkili();
  v_ad text := btrim(coalesce(p_ad, ''));
  v_engel text;
  v_dersler uuid[];
begin
  if char_length(v_ad) not between 2 and 80 then raise exception 'Ad soyad 2 ile 80 karakter arasında olmalı'; end if;
  update public.profiller set ad_soyad = v_ad where id = p_kisi;

  if p_kurumlar is not null then
    select string_agg(distinct k.ad, ', ') into v_engel
      from public.subeler s join public.kurumlar k on k.id = s.kurum_id
     where s.ogretmen_id = p_kisi and k.aktif and not (k.id = any(p_kurumlar));
    if v_engel is not null then
      raise exception 'Öğretmenin % içinde şubesi var. Önce şubeyi başka öğretmene ver.', v_engel; end if;
    delete from public.kurum_uyeleri u using public.kurumlar k
     where u.kisi_id = p_kisi and u.gorev = 'ogretmen' and k.id = u.kurum_id and k.aktif and not (k.id = any(p_kurumlar));
    insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev)
    select k.id, p_kisi, 'ogretmen' from public.kurumlar k where k.aktif and k.id = any(p_kurumlar) on conflict do nothing;
  end if;

  if p_dersler is not null then
    select coalesce(array_agg(d.id), '{}') into v_dersler from public.dersler d
     where d.aktif and not d.arsiv and (tam or d.zumre_id = public.benim_zumrem());
    select string_agg(distinct d.ad, ', ') into v_engel
      from public.subeler s join public.dersler d on d.id = s.ders_id
     where s.ogretmen_id = p_kisi and d.id = any(v_dersler) and not (d.id = any(p_dersler));
    if v_engel is not null then
      raise exception 'Öğretmenin % şubesi var. Önce şubeyi başka öğretmene ver.', v_engel; end if;
    delete from public.ogretmen_ders
     where ogretmen_id = p_kisi and durum = 'onaylandi' and ders_id = any(v_dersler) and not (ders_id = any(p_dersler));
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
    select p_kisi, d, 'onaylandi', auth.uid(), now() from unnest(v_dersler) d
     where d = any(p_dersler) and not exists (select 1 from public.ogretmen_ders x where x.ogretmen_id = p_kisi and x.ders_id = d and x.durum = 'onaylandi')
    on conflict (ogretmen_id, ders_id, donem_id) do update set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now();
  end if;

  perform public.kayit_ekle('ogretmen_guncelle', p_kisi::text, jsonb_build_object('ad', v_ad, 'eski_ad', o.ad_soyad));
end $$;

-- Giriş hesabı silinince profil ve ona bağlı satırlar da silinir (cascade). Şube silinirse öğrenciler de gideceği için
-- önce denetlenir; hazırladığı içerik (sunum, oyun, müfredat, kaynak) da engeldir.
create or replace function public.ogretmen_sil(p_kisi uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.profiller := public.ogretmen_denetle(p_kisi); v text;
begin
  if p_kisi = auth.uid() then raise exception 'Kendi hesabını silemezsin'; end if;
  perform 1 from public.profiller where id = p_kisi for update; -- bu sırada yeni şube bağlanamasın
  select string_agg(x.n || ' ' || x.ad, ', ') into v from (
    select count(*) n, 'şube' ad from public.subeler where ogretmen_id = p_kisi
    union all select count(*), 'sunum' from public.sunumlar where ogretmen_id = p_kisi
    union all select count(*), 'oyun' from public.oyun_setleri where ogretmen_id = p_kisi
    union all select count(*), 'müfredat' from public.mufredatlar where ogretmen_id = p_kisi
    union all select count(*), 'konu kaynağı' from public.mufredat_kaynaklari where ekleyen = p_kisi) x where x.n > 0;
  if v is not null then
    raise exception 'Bu hesap silinemez, üzerinde kayıt var: %. Şubeyi başka öğretmene ver ya da hesabı pasif yap.', v; end if;
  delete from auth.users where id = p_kisi;
  perform public.kayit_ekle('ogretmen_sil', p_kisi::text, jsonb_build_object('ad', o.ad_soyad, 'eposta', o.eposta));
end $$;

-- ================================================================ 3. İDARİ İŞLER: ÖĞRETMEN LİSTESİ
create table if not exists public.idari_ogretmenler (
  id        uuid primary key default gen_random_uuid(),
  zumre_id  uuid not null references public.zumreler(id) on delete cascade,
  ad        text not null check (ad = btrim(ad) and char_length(ad) between 1 and 60),
  aciklama  text check (char_length(aciklama) <= 120),
  olusturma timestamptz not null default now(),
  unique (zumre_id, ad)
);
alter table public.idari_ogretmenler enable row level security;
revoke all on public.idari_ogretmenler from public, anon, authenticated;
grant select, insert, update, delete on public.idari_ogretmenler to authenticated;
drop policy if exists idari_ogretmenler_yetkili on public.idari_ogretmenler;
create policy idari_ogretmenler_yetkili on public.idari_ogretmenler for all to authenticated
  using (public.idari_yetkim(zumre_id)) with check (public.idari_yetkim(zumre_id));

-- Ad değiştirir ya da birleştirir: p_eski yazılışlarının hepsi, bütün yıllarda p_yeni olur. Aynı yılda iki toplantı satırı
-- varsa saatler tek satırda toplanır (p_yeni'nin yazdığı gün geçerli). Kuralları tabloların RLS'i uygular (security invoker).
create or replace function public.idari_ogretmen_adi(p_zumre uuid, p_eski text[], p_yeni text)
returns void language plpgsql set search_path = public as $$
declare y text := btrim(coalesce(p_yeni, '')); m record; h uuid; v_not text;
begin
  if not public.idari_yetkim(p_zumre) then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if char_length(y) not between 1 and 60 then raise exception 'Ad 1 ile 60 karakter arasında olmalı'; end if;
  update public.idari_gruplar set ogretmen = y where zumre_id = p_zumre and btrim(ogretmen) = any(p_eski) and ogretmen <> y;
  for m in select * from public.idari_musait where zumre_id = p_zumre and btrim(ad) = any(p_eski) and ad <> y order by olusturma loop
    select id into h from public.idari_musait where zumre_id = p_zumre and donem_id = m.donem_id and ad = y order by olusturma limit 1;
    if h is null then update public.idari_musait set ad = y where id = m.id;
    else
      update public.idari_musait set gunler = m.gunler || gunler where id = h;
      delete from public.idari_musait where id = m.id;
    end if;
  end loop;
  select left(string_agg(aciklama, ' · ' order by (ad = y) desc, olusturma), 120) into v_not
    from public.idari_ogretmenler where zumre_id = p_zumre and (ad = any(p_eski) or ad = y) and aciklama <> '';
  delete from public.idari_ogretmenler where zumre_id = p_zumre and ad = any(p_eski) and ad <> y;
  insert into public.idari_ogretmenler (zumre_id, ad, aciklama) values (p_zumre, y, v_not)
    on conflict (zumre_id, ad) do update set aciklama = excluded.aciklama;
end $$;

-- Listeden çıkarır: o yılın gruplarında öğretmen boşalır, o yılın toplantı satırı silinir. Gruplar, sayılar ve öbür yıllar kalır.
create or replace function public.idari_ogretmen_sil(p_zumre uuid, p_adlar text[], p_donem uuid)
returns void language plpgsql set search_path = public as $$
begin
  if not public.idari_yetkim(p_zumre) then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  update public.idari_gruplar set ogretmen = null where zumre_id = p_zumre and donem_id = p_donem and btrim(ogretmen) = any(p_adlar);
  delete from public.idari_musait where zumre_id = p_zumre and donem_id = p_donem and btrim(ad) = any(p_adlar);
  delete from public.idari_ogretmenler where zumre_id = p_zumre and ad = any(p_adlar);
end $$;

-- ================================================================ İZİNLER
revoke all on function public.ogretmen_denetle(uuid) from public, anon, authenticated; -- yalnız iç kullanım
revoke all on function public.ogretmen_kurum_ve_ders_ata(uuid, text, uuid, uuid, text, uuid),
  public.sube_yonet(uuid, uuid, uuid, text, smallint, date),
  public.ogretmen_guncelle(uuid, text, uuid[], uuid[]), public.ogretmen_sil(uuid),
  public.idari_ogretmen_adi(uuid, text[], text), public.idari_ogretmen_sil(uuid, text[], uuid) from public, anon;
grant execute on function public.ogretmen_kurum_ve_ders_ata(uuid, text, uuid, uuid, text, uuid),
  public.sube_yonet(uuid, uuid, uuid, text, smallint, date),
  public.ogretmen_guncelle(uuid, text, uuid[], uuid[]), public.ogretmen_sil(uuid),
  public.idari_ogretmen_adi(uuid, text[], text), public.idari_ogretmen_sil(uuid, text[], uuid) to authenticated;
