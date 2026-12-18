-- Ders Atölyesi · 17: Şubeler kuruma ait, öğretmen ve ders sonradan atanır
-- Önceki akış: öğretmen kendi şubesini açar (şube = öğretmen + ders + kurum).
-- Yeni akış: yetkili kişi kurumu seçer, o kuruma şube açar, öğrenci listesini ekler;
-- sonra şubeye öğretmeni ve verdiği dersi atar. Öğretmen yalnız kendisine atanan şubeleri görür.
--
-- Mevcut şubeler olduğu gibi kalır (zaten kuruma bağlı, öğretmeni ve dersi atanmış durumda);
-- öğrenci, yoklama, kazanım, mesaj ve portfolyo verisine dokunulmaz.
--
-- Değişenler:
--   * subeler.ogretmen_id ve subeler.ders_id boş olabilir (yeni açılmış, henüz atanmamış şube).
--     Atanmamış şubede öğrenci girişi yoktur (ogr_sube_dogrula dersi olan şubeyi arar).
--   * Yeni yetki sube_kur: yöneticisi olduğu kurumda şube açar, öğrenci ekler, öğretmen/ders atar.
--     Tam yetkili, kurum_yonet ve sube_yonet sahipleri bunu her kurumda yapar.
--   * RPC: kurum_sube_verisi, kurum_sube_kaydet, sube_ata, kurum_sube_sil.
--   * Satır kuralları: şube kurabilen kişi o kurumun şubelerini ve öğrencilerini okur ve öğrenci ekler/düzenler.
-- Tekrar çalıştırılabilir; hiçbir veri silmez.

begin;

-- ================================================================ 1. ŞEMA
alter table public.subeler alter column ogretmen_id drop not null;
alter table public.subeler alter column ders_id drop not null;

-- ================================================================ 2. YETKİ
insert into public.yetkiler (kod, ad, aciklama, grup, sira, yerlesik) values
  ('sube_kur', 'Kurumda şube açar ve atar',
   'Yöneticisi olduğu kurumda şube açar, öğrenci listesini ekler, şubeye öğretmen ve ders atar.', 'yonetim', 173, true)
on conflict (kod) do nothing;

-- Unvan şablonları: Zümre başkanı ve Kurum yöneticisi (kişilerin mevcut yetkileri değişmez)
update public.unvanlar set yetkiler = array_append(yetkiler, 'sube_kur')
 where ad in ('Zümre başkanı', 'Kurum yöneticisi') and not ('sube_kur' = any(yetkiler));
-- Tam yetkililere de verilir (panelde yetki listesi tam görünsün)
update public.profiller set yetkiler = array_append(yetkiler, 'sube_kur')
 where 'yetki_yonet' = any(yetkiler) and not ('sube_kur' = any(yetkiler));

-- ================================================================ 3. YARDIMCILAR
-- Bu kurumda şube açıp atayabilir mi?
create or replace function public.kurumda_sube_kurar_mi(k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select k is not null and public.aktif_mi() and (
    public.tam_yetkili() or public.yetkim('kurum_yonet') or public.yetkim('sube_yonet')
    or (public.yetkim('sube_kur') and public.kurumda_mi(k, 'yonetici')))
$$;

create or replace function public.subeyi_kurar_mi(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.kurumda_sube_kurar_mi(kurum_id) from public.subeler where id = s), false)
$$;

-- ================================================================ 4. SATIR KURALLARI (mevcut kurallara eklenir)
drop policy if exists sube_kurum_oku on public.subeler;
create policy sube_kurum_oku on public.subeler for select to authenticated
  using (public.kurumda_sube_kurar_mi(kurum_id));

drop policy if exists ogr_kurum_oku on public.ogrenciler;
create policy ogr_kurum_oku on public.ogrenciler for select to authenticated
  using (public.subeyi_kurar_mi(sube_id));
drop policy if exists ogr_kurum_yaz on public.ogrenciler;
create policy ogr_kurum_yaz on public.ogrenciler for all to authenticated
  using (public.subeyi_kurar_mi(sube_id)) with check (public.subeyi_kurar_mi(sube_id));

-- ================================================================ 5. RPC
-- Şubeler sayfasının verisi: şube kurabildiği kurumlar, seçilen kurumun şubeleri, atanabilir öğretmenler.
create or replace function public.kurum_sube_verisi(p_kurum uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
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
     where s.kurum_id = p_kurum;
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

-- Kuruma şube aç (p_id boş) ya da adını / ders gününü değiştir. Döner: şube kimliği.
create or replace function public.kurum_sube_kaydet(p_id uuid, p_kurum uuid, p_ad text, p_ders_gunu smallint default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_ad text := nullif(btrim(coalesce(p_ad, '')), ''); s public.subeler; v_id uuid;
begin
  if v_ad is null or char_length(v_ad) > 60 then raise exception 'Şube adı 1–60 karakter olmalı'; end if;
  if p_ders_gunu is not null and p_ders_gunu not between 1 and 7 then raise exception 'Geçersiz ders günü'; end if;
  if p_id is null then
    if not public.kurumda_sube_kurar_mi(p_kurum) then raise exception 'Bu kurumda şube açma yetkin yok' using errcode = '42501'; end if;
    if not exists (select 1 from public.kurumlar where id = p_kurum and aktif) then raise exception 'Kurum bulunamadı ya da kapalı'; end if;
    if exists (select 1 from public.subeler where kurum_id = p_kurum and ders_id is null and lower(ad) = lower(v_ad)) then
      raise exception 'Bu kurumda bu adla atanmamış bir şube zaten var';
    end if;
    insert into public.subeler (kurum_id, ad, ders_gunu, ogretmen_id, ders_id)
    values (p_kurum, v_ad, p_ders_gunu, null, null) returning id into v_id;
    perform public.kayit_ekle('kurum_sube_ac', v_id::text, jsonb_build_object('kurum', p_kurum, 'ad', v_ad));
    return v_id;
  end if;
  select * into s from public.subeler where id = p_id;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not public.kurumda_sube_kurar_mi(s.kurum_id) then raise exception 'Bu şubeyi değiştirme yetkin yok' using errcode = '42501'; end if;
  update public.subeler set ad = v_ad, ders_gunu = coalesce(p_ders_gunu, ders_gunu) where id = p_id;
  perform public.kayit_ekle('kurum_sube_duzenle', p_id::text, jsonb_build_object('eski_ad', s.ad, 'ad', v_ad, 'ders_gunu', p_ders_gunu));
  return p_id;
end $$;

-- Şubeye öğretmen ve ders ata (ya da değiştir). İkisi de zorunlu.
-- Ders kaydı (yoklama) olan şubenin dersi değiştirilemez: o kayıtlar eski derse aittir.
-- Öğretmen o kurumun öğretmen üyesi ve dersin onaylı öğretmeni değilse eklenir.
create or replace function public.sube_ata(
  p_sube uuid, p_ogretmen uuid, p_ders uuid, p_baslangic date default null, p_ders_gunu smallint default null)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler; o public.profiller; d public.dersler; v_ilk uuid;
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not public.kurumda_sube_kurar_mi(s.kurum_id) then raise exception 'Bu şubeye atama yapma yetkin yok' using errcode = '42501'; end if;
  if p_ogretmen is null or p_ders is null then raise exception 'Öğretmen ve ders seçilmeli'; end if;
  if p_ders_gunu is not null and p_ders_gunu not between 1 and 7 then raise exception 'Geçersiz ders günü'; end if;
  select * into d from public.dersler where id = p_ders;
  if d.id is null then raise exception 'Ders bulunamadı'; end if;
  -- Yalnız sube_yonet ile çalışan zümre başkanı kendi zümresinin dersini atar
  if not (public.tam_yetkili() or public.yetkim('kurum_yonet') or public.kurumda_mi(s.kurum_id, 'yonetici'))
     and not public.zumrede_yetkim('sube_yonet', d.zumre_id) then
    raise exception 'Bu dersi atama yetkin yok (başka zümrenin dersi)' using errcode = '42501';
  end if;
  if s.ders_id is not null and s.ders_id <> p_ders and exists (select 1 from public.yoklamalar where sube_id = p_sube) then
    raise exception 'Bu şubede ders kaydı var; dersi değiştirilemez. Başka ders için yeni şube aç.';
  end if;
  select * into o from public.profiller where id = p_ogretmen;
  if o.id is null or o.durum <> 'aktif' then raise exception 'Öğretmen bulunamadı ya da hesabı aktif değil'; end if;
  if not ('sinif_yonet' = any(o.yetkiler)) then raise exception 'Bu kişinin şube yetkisi (sinif_yonet) yok'; end if;
  -- Yalnız sube_kur ile çalışan kurum yöneticisi kurumunun öğretmenlerini atar
  if not (public.tam_yetkili() or public.yetkim('kurum_yonet') or public.yetkim('sube_yonet'))
     and not exists (select 1 from public.kurum_uyeleri where kurum_id = s.kurum_id and kisi_id = p_ogretmen and gorev = 'ogretmen') then
    raise exception 'Bu öğretmen kurumunda kayıtlı değil';
  end if;
  -- Öğretmenin bu ders seçimi onaylı değilse onayla (tablo dönem bazlı benzersiz; on conflict kullanılmaz)
  update public.ogretmen_ders set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now()
   where ogretmen_id = p_ogretmen and ders_id = p_ders and durum <> 'onaylandi';
  if not exists (select 1 from public.ogretmen_ders where ogretmen_id = p_ogretmen and ders_id = p_ders) then
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
    values (p_ogretmen, p_ders, 'onaylandi', auth.uid(), now());
  end if;
  insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev) values (s.kurum_id, p_ogretmen, 'ogretmen') on conflict do nothing;
  if s.ders_id is distinct from p_ders then
    select id into v_ilk from public.oturumlar where ders_id = p_ders order by no limit 1;
  end if;
  update public.subeler
     set ogretmen_id = p_ogretmen, ders_id = p_ders,
         guncel_oturum_id = case when s.ders_id is distinct from p_ders then v_ilk else guncel_oturum_id end,
         baslangic = coalesce(p_baslangic, baslangic), ders_gunu = coalesce(p_ders_gunu, ders_gunu)
   where id = p_sube;
  perform public.kayit_ekle('sube_ata', p_sube::text, jsonb_build_object(
    'eski_ogretmen', s.ogretmen_id, 'ogretmen', p_ogretmen, 'eski_ders', s.ders_id, 'ders', p_ders,
    'baslangic', p_baslangic, 'ders_gunu', p_ders_gunu));
end $$;

-- Boş şubeyi sil: öğrencisi ve ders kaydı olmayan şube.
create or replace function public.kurum_sube_sil(p_sube uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler;
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not public.kurumda_sube_kurar_mi(s.kurum_id) then raise exception 'Bu şubeyi silme yetkin yok' using errcode = '42501'; end if;
  if exists (select 1 from public.ogrenciler where sube_id = p_sube) then raise exception 'Şubede öğrenci var; önce öğrencileri çıkar'; end if;
  if exists (select 1 from public.yoklamalar where sube_id = p_sube) then raise exception 'Şubede ders kaydı var; silinemez'; end if;
  delete from public.subeler where id = p_sube;
  perform public.kayit_ekle('kurum_sube_sil', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ad', s.ad));
end $$;

revoke all on function public.kurumda_sube_kurar_mi(uuid), public.subeyi_kurar_mi(uuid),
  public.kurum_sube_verisi(uuid), public.kurum_sube_kaydet(uuid, uuid, text, smallint),
  public.sube_ata(uuid, uuid, uuid, date, smallint), public.kurum_sube_sil(uuid) from public, anon;
grant execute on function public.kurumda_sube_kurar_mi(uuid), public.subeyi_kurar_mi(uuid),
  public.kurum_sube_verisi(uuid), public.kurum_sube_kaydet(uuid, uuid, text, smallint),
  public.sube_ata(uuid, uuid, uuid, date, smallint), public.kurum_sube_sil(uuid) to authenticated;

commit;
