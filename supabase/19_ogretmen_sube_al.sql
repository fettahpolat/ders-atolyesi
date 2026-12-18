-- Ders Atölyesi · 19: Öğretmen kendi şubesini Derslerim'den seçer
-- 17'de şubeyi kurum yetkilisi açıyor ve öğretmeni/dersi de o atıyordu.
-- Yeni akış: kurum yetkilisi yalnız şubeyi ve öğrencilerini yönetir (Şubeler sayfası).
-- Öğretmen Derslerim'de kurumunu seçer, sonra dersini ve o kurumdaki boş şubeyi seçip kendine atar.
--
-- Değişenler:
--   * RPC ogretmen_sube_secenekleri(): öğretmen üyesi olduğu kurumlar ve o kurumların boş (öğretmensiz) şubeleri.
--   * RPC ogretmen_sube_al(p_sube, p_ders): boş şubeyi kendine ve onaylı dersine atar.
--   * RPC ogretmen_sube_birak(p_sube): kendi şubesini bırakır; ders kaydı (yoklama) olan şube bırakılamaz.
--   * sube_sinif_kodu_guncelle: kurum yetkilisi de (Şubeler sayfasından) sınıf kodunu yenileyebilir.
-- 17'deki sube_ata silinmez (sayfada kullanılmıyor). Hiçbir veri silinmez ya da taşınmaz. Tekrar çalıştırılabilir.

begin;

-- ================================================================ 1. SEÇENEKLER
create or replace function public.ogretmen_sube_secenekleri()
returns jsonb language plpgsql stable security definer set search_path = public as $$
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
                 from public.subeler s where s.kurum_id = k.id and s.ogretmen_id is null), '[]'::jsonb))
           order by k.ad)
      from public.kurumlar k
     where k.aktif and exists (select 1 from public.kurum_uyeleri u
                                where u.kurum_id = k.id and u.kisi_id = auth.uid() and u.gorev = 'ogretmen')
  ), '[]'::jsonb);
end $$;

-- ================================================================ 2. ŞUBEYİ AL
create or replace function public.ogretmen_sube_al(p_sube uuid, p_ders uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler; d public.dersler; v_ilk uuid;
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then
    raise exception 'Şube yetkin yok' using errcode = '42501';
  end if;
  select * into s from public.subeler where id = p_sube for update;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not public.kurumda_mi(s.kurum_id, 'ogretmen') then
    raise exception 'Bu kurumda öğretmen olarak kayıtlı değilsin' using errcode = '42501';
  end if;
  if s.ogretmen_id is not null then
    if s.ogretmen_id = auth.uid() then raise exception 'Bu şube zaten sende'; end if;
    raise exception 'Bu şubeyi başka bir öğretmen almış';
  end if;
  select * into d from public.dersler where id = p_ders;
  if d.id is null or coalesce(d.arsiv, false) then raise exception 'Ders bulunamadı'; end if;
  if not public.dersi_veriyor_mu(p_ders) then
    raise exception 'Bu ders onaylı derslerin arasında değil' using errcode = '42501';
  end if;
  if s.ders_id is not null and s.ders_id <> p_ders and exists (select 1 from public.yoklamalar where sube_id = p_sube) then
    raise exception 'Bu şubede başka derse ait ders kaydı var; bu dersle alınamaz';
  end if;
  if s.ders_id is distinct from p_ders then
    select id into v_ilk from public.oturumlar where ders_id = p_ders order by no limit 1;
  end if;
  update public.subeler
     set ogretmen_id = auth.uid(), ders_id = p_ders,
         guncel_oturum_id = case when s.ders_id is distinct from p_ders then v_ilk else guncel_oturum_id end,
         baslangic = coalesce(baslangic, current_date)
   where id = p_sube;
  perform public.kayit_ekle('ogretmen_sube_al', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ders', p_ders));
end $$;

-- ================================================================ 3. ŞUBEYİ BIRAK
create or replace function public.ogretmen_sube_birak(p_sube uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler;
begin
  select * into s from public.subeler where id = p_sube for update;
  if s.id is null or s.ogretmen_id is distinct from auth.uid() or not public.aktif_mi() then
    raise exception 'Bu şube sende değil' using errcode = '42501';
  end if;
  if exists (select 1 from public.yoklamalar where sube_id = p_sube) then
    raise exception 'Bu şubede ders kaydı var; bırakılamaz. Kurum yetkilisine yaz.';
  end if;
  update public.subeler set ogretmen_id = null, ders_id = null, guncel_oturum_id = null where id = p_sube;
  perform public.kayit_ekle('ogretmen_sube_birak', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ders', s.ders_id));
end $$;

-- ================================================================ 4. SINIF KODU: kurum yetkilisi de yeniler
create or replace function public.sube_sinif_kodu_guncelle(p_sube_id uuid, p_yeni_kod text default null)
returns text language plpgsql security definer set search_path = public as $$
declare v_kod text;
begin
  if not (public.subede_yetkim('sinif_yonet', p_sube_id) or public.subeyi_kurar_mi(p_sube_id)) then
    raise exception 'Bu şubenin sınıf kodunu değiştirme yetkin yok.';
  end if;
  if p_yeni_kod is null or btrim(p_yeni_kod) = '' then
    v_kod := public.sinif_kodu_uret();
  else
    v_kod := upper(btrim(p_yeni_kod));
    if v_kod !~ '^[A-Z0-9]{4,10}$' then
      raise exception 'Sınıf kodu 4-10 karakter, yalnızca İngilizce büyük harf ve rakam olmalıdır (ör. HBE4A1).';
    end if;
    if exists (select 1 from public.subeler where upper(sinif_kodu) = v_kod and id <> p_sube_id) then
      raise exception 'Bu sınıf kodu başka bir şubede kullanılıyor.';
    end if;
  end if;
  update public.subeler set sinif_kodu = v_kod where id = p_sube_id;
  return v_kod;
end $$;

revoke all on function public.ogretmen_sube_secenekleri(), public.ogretmen_sube_al(uuid, uuid),
  public.ogretmen_sube_birak(uuid) from public, anon;
grant execute on function public.ogretmen_sube_secenekleri(), public.ogretmen_sube_al(uuid, uuid),
  public.ogretmen_sube_birak(uuid) to authenticated;

commit;
