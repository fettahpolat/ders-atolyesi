-- Ders Atölyesi · 12 yönetim (bilgi evi / öğretmen / müfredat arşivi) ve öğrenci hesap kasası
-- 11_sube_ve_excel.sql'den SONRA çalıştırılır; tekrar çalıştırmak güvenlidir.
-- Eklenenler:
--   1. Bilgi Evi (Kurum) kalıcı silme RPC: public.kurum_sil(p_id) (şubesi varsa korur)
--   2. Öğretmen çıkarma ve tek adımda yeni öğretmen tanımlama/atama RPC'leri:
--      public.ogretmen_cikar(p_kisi), public.ogretmen_kurum_ve_ders_ata(...)
--   3. Var olan müfredatı arşive alma / arşivden çıkarma:
--      dersler.arsiv, dersler.arsiv_tarihi, dersler.arsiv_notu + public.ders_arsivle(...)
--   4. Öğrenci Scratch & Tinkercad giriş bilgileri kasası + Şube Tinkercad Sınıf Kodu:
--      subeler.tinkercad_sinif_kodu, public.ogrenci_hesaplari + ogr_profil güncellemesi + ogr_hesap_kaydet

begin;

-- ================================================================ 1. BİLGİ EVİ SİLME
create or replace function public.kurum_sil(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_ad text;
  v_sube_say int;
begin
  if not (public.yetkim('kurum_yonet') or public.tam_yetkili()) then
    raise exception 'Bu işlem için yetkin yok' using errcode = '42501';
  end if;
  select ad into v_ad from public.kurumlar where id = p_id;
  if v_ad is null then
    raise exception 'Bilgi evi / kurum bulunamadı';
  end if;
  select count(*)::int into v_sube_say from public.subeler where kurum_id = p_id;
  if v_sube_say > 0 then
    raise exception 'Bu bilgi evine bağlı % şube var. Öğrenci ve yoklama kayıtlarını korumak için önce şubeleri taşıyın veya bilgi evini Pasif yapın.', v_sube_say;
  end if;
  delete from public.kurumlar where id = p_id;
  perform public.kayit_ekle('kurum_sil', p_id::text, jsonb_build_object('ad', v_ad));
end $$;

-- ================================================================ 2. ÖĞRETMEN ÇIKARMA & HIZLI ATAMA
create or replace function public.ogretmen_cikar(p_kisi uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  o public.profiller;
  tam boolean := public.tam_yetkili();
begin
  if not (tam or public.yetkim('uye_onayla')) then
    raise exception 'Bu işlem için yetkin yok' using errcode = '42501';
  end if;
  if p_kisi = auth.uid() then
    raise exception 'Kendi hesabını çıkaramazsın';
  end if;
  select * into o from public.profiller where id = p_kisi;
  if o.id is null then
    raise exception 'Öğretmen bulunamadı';
  end if;
  if not tam then
    if public.ust_yetkili_mi(p_kisi) then
      raise exception 'Bu kişiyi yalnızca tam yetkili çıkarabilir';
    end if;
    if o.durum <> 'beklemede' and o.zumre_id is distinct from public.benim_zumrem() then
      raise exception 'Bu öğretmen senin zümrende değil';
    end if;
  end if;

  -- Tüm bilgi evi görevlerinden çıkar (eski şubeler ve yoklamalar tarihsel kayıt olarak korunur)
  delete from public.kurum_uyeleri where kisi_id = p_kisi;
  -- Bekleyen ders isteklerini kapat
  update public.ogretmen_ders
     set durum = 'reddedildi', karar_veren = auth.uid(), karar_tarihi = now()
   where ogretmen_id = p_kisi and durum = 'beklemede';
  -- Hesabı pasife al
  update public.profiller set durum = 'pasif' where id = p_kisi;

  perform public.kayit_ekle('ogretmen_cikar', p_kisi::text,
    jsonb_build_object('ad', o.ad_soyad, 'eposta', o.eposta, 'eski_durum', o.durum));
end $$;

-- Yeni eklenen öğretmeni (auth.signUp sonrası) tek adımda onayla, bilgi evine ve isteğe bağlı derse ata.
create or replace function public.ogretmen_kurum_ve_ders_ata(
  p_kisi uuid,
  p_ad_soyad text default null,
  p_kurum uuid default null,
  p_ders uuid default null,
  p_unvan text default 'ogretmen',
  p_zumre uuid default null
)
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
  -- Tam yetkili olmayan (uye_onayla) yalnızca bekleyen kişiyi ya da kendi zümresindeki
  -- üst yetkisi olmayan öğretmeni düzenleyebilir; kendi profilini bu yolla değiştiremez.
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
    on conflict (ogretmen_id, ders_id) do update
      set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now();
  end if;

  perform public.kayit_ekle('ogretmen_ekle', p_kisi::text,
    jsonb_build_object('ad', coalesce(v_ad, o.ad_soyad), 'eposta', o.eposta, 'unvan', u.kod, 'kurum', p_kurum, 'ders', p_ders));
end $$;

-- ================================================================ 3. MÜFREDAT ARŞİVİ
alter table public.dersler add column if not exists arsiv boolean not null default false;
alter table public.dersler add column if not exists arsiv_tarihi timestamptz;
alter table public.dersler add column if not exists arsiv_notu text;

-- Eski aktif=false dersler varsa arşivle senkronla (yalnızca arşivlenmemiş olanlar değilse dokunma)
create or replace function public.ders_arsivle(p_ders_id uuid, p_arsiv boolean, p_not text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  d public.dersler;
  v_arsiv boolean := coalesce(p_arsiv, true);
  v_not text := nullif(left(btrim(coalesce(p_not, '')), 300), '');
begin
  if not (public.yetkim('katalog_duzenle') or public.tam_yetkili()) then
    raise exception 'Müfredatı arşive almak için yetkin yok' using errcode = '42501';
  end if;
  select * into d from public.dersler where id = p_ders_id;
  if d.id is null then
    raise exception 'Müfredat / ders bulunamadı';
  end if;

  update public.dersler
     set arsiv = v_arsiv,
         aktif = not v_arsiv,
         arsiv_tarihi = case when v_arsiv then now() else null end,
         arsiv_notu = case when v_arsiv then v_not else null end
   where id = p_ders_id;

  perform public.kayit_ekle(
    case when v_arsiv then 'ders_arsivle' else 'ders_arsiv_cikar' end,
    p_ders_id::text,
    jsonb_build_object('kod', d.kod, 'ad', d.ad, 'not', v_not)
  );
end $$;

-- ================================================================ 4. ÖĞRENCİ SCRATCH & TİNKERCAD HESAP KASASI
alter table public.subeler add column if not exists tinkercad_sinif_kodu text;

create table if not exists public.ogrenci_hesaplari (
  ogrenci_id           uuid primary key references public.ogrenciler(id) on delete cascade,
  scratch_kullanici    text check (scratch_kullanici is null or char_length(scratch_kullanici) <= 80),
  scratch_sifre        text check (scratch_sifre is null or char_length(scratch_sifre) <= 120),
  tinkercad_sinif_kodu text check (tinkercad_sinif_kodu is null or char_length(tinkercad_sinif_kodu) <= 40),
  tinkercad_takma_ad   text check (tinkercad_takma_ad is null or char_length(tinkercad_takma_ad) <= 80),
  tinkercad_eposta     text check (tinkercad_eposta is null or char_length(tinkercad_eposta) <= 120),
  tinkercad_sifre      text check (tinkercad_sifre is null or char_length(tinkercad_sifre) <= 120),
  guncelleme           timestamptz not null default now()
);

alter table public.ogrenci_hesaplari enable row level security;
revoke all on public.ogrenci_hesaplari from public, anon;
grant select, insert, update, delete on public.ogrenci_hesaplari to authenticated;

drop policy if exists ogr_hesap_oku on public.ogrenci_hesaplari;
create policy ogr_hesap_oku on public.ogrenci_hesaplari for select to authenticated
  -- Şifreler açık metin durduğu için yalnızca şubenin kendi öğretmeni okur (zümre/kurum görmez).
  using (public.subede_yetkim('sinif_yonet', public.ogrenci_subesi(ogrenci_id)));

drop policy if exists ogr_hesap_yaz on public.ogrenci_hesaplari;
create policy ogr_hesap_yaz on public.ogrenci_hesaplari for all to authenticated
  using (public.subede_yetkim('sinif_yonet', public.ogrenci_subesi(ogrenci_id)))
  with check (public.subede_yetkim('sinif_yonet', public.ogrenci_subesi(ogrenci_id)));

-- Öğrencinin kendi Scratch ve Tinkercad giriş bilgilerini kaydetmesi (token doğrulamalı)
create or replace function public.ogr_hesap_kaydet(
  p_token text,
  p_scratch_kullanici text default null,
  p_scratch_sifre text default null,
  p_tinkercad_sinif_kodu text default null,
  p_tinkercad_takma_ad text default null,
  p_tinkercad_eposta text default null,
  p_tinkercad_sifre text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_sube_tk text;
  v_sc_k text := nullif(left(btrim(coalesce(p_scratch_kullanici, '')), 80), '');
  v_sc_s text := nullif(left(btrim(coalesce(p_scratch_sifre, '')), 120), '');
  v_tk_k text := nullif(upper(regexp_replace(coalesce(p_tinkercad_sinif_kodu, ''), '[^A-Za-z0-9-]', '', 'g')), '');
  v_tk_t text := nullif(left(btrim(coalesce(p_tinkercad_takma_ad, '')), 80), '');
  v_tk_e text := nullif(left(btrim(coalesce(p_tinkercad_eposta, '')), 120), '');
  v_tk_s text := nullif(left(btrim(coalesce(p_tinkercad_sifre, '')), 120), '');
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum süresi doldu veya geçersiz. Lütfen tekrar giriş yap.';
  end if;

  if v_tk_k is not null then
    v_tk_k := left(v_tk_k, 40);
  end if;

  insert into public.ogrenci_hesaplari (
    ogrenci_id, scratch_kullanici, scratch_sifre,
    tinkercad_sinif_kodu, tinkercad_takma_ad, tinkercad_eposta, tinkercad_sifre, guncelleme
  )
  values (v_ogr_id, v_sc_k, v_sc_s, v_tk_k, v_tk_t, v_tk_e, v_tk_s, now())
  on conflict (ogrenci_id) do update set
    scratch_kullanici    = excluded.scratch_kullanici,
    scratch_sifre        = excluded.scratch_sifre,
    tinkercad_sinif_kodu = excluded.tinkercad_sinif_kodu,
    tinkercad_takma_ad   = excluded.tinkercad_takma_ad,
    tinkercad_eposta     = excluded.tinkercad_eposta,
    tinkercad_sifre      = excluded.tinkercad_sifre,
    guncelleme           = now();

  select s.tinkercad_sinif_kodu into v_sube_tk
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id
   where g.id = v_ogr_id;

  return jsonb_build_object(
    'scratch_kullanici', v_sc_k,
    'scratch_sifre', v_sc_s,
    'tinkercad_sinif_kodu', coalesce(v_tk_k, v_sube_tk),
    'tinkercad_kendi_kodu', v_tk_k,
    'tinkercad_takma_ad', v_tk_t,
    'tinkercad_eposta', v_tk_e,
    'tinkercad_sifre', v_tk_s,
    'guncelleme', now()
  );
end $$;

-- ogr_profil: artık öğrencinin kayıtlı Scratch & Tinkercad bilgilerini ve şubenin Tinkercad Sınıf Kodunu da döner
create or replace function public.ogr_profil(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_ogr record;
  v_hesap record;
  v_bugun date := (now() at time zone 'Europe/Istanbul')::date;
  v_yok record;
  v_yok_son jsonb;
  v_konular jsonb;
  v_projeler jsonb;
  v_deg int := 0;
  v_bil int := 0;
  v_kis int := 0;
  v_hen int := 0;
  v_hak_puan numeric := 0;
  v_top_ot int := 0;
  v_yok_yuzde int := null;
  v_hak_yuzde int := null;
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum süresi doldu veya geçersiz. Lütfen tekrar giriş yap.';
  end if;

  select g.id, g.sube_id, g.etiket,
         coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket) as ad,
         g.onceki_bilgiler, g.yarismalar,
         case when g.dogum_tarihi is not null then extract(year from age(v_bugun, g.dogum_tarihi))::int else null end as yas,
         s.ad as sube_ad, s.sinif_kodu, s.tinkercad_sinif_kodu as sube_tk_kodu, s.ders_id, s.guncel_oturum_id,
         k.ad as kurum_ad,
         d.kod as ders_kod, d.ad as ders_ad, d.sinif as ders_sinif, d.renk as ders_renk,
         go.no as guncel_no, go.kod as guncel_kod, go.baslik as guncel_baslik
    into v_ogr
    from public.ogrenciler g
    join public.subeler s on s.id = g.sube_id
    join public.dersler d on d.id = s.ders_id
    left join public.kurumlar k on k.id = s.kurum_id
    left join public.oturumlar go on go.id = s.guncel_oturum_id
   where g.id = v_ogr_id;

  select * into v_hesap from public.ogrenci_hesaplari where ogrenci_id = v_ogr.id;

  insert into public.ogrenci_giris_yoklama (sube_id, ogrenci_id, tarih, oturum_id, giris_zamani)
  values (v_ogr.sube_id, v_ogr.id, v_bugun, v_ogr.guncel_oturum_id, now())
  on conflict (sube_id, ogrenci_id, tarih) do update
    set giris_zamani = now(),
        oturum_id = coalesce(excluded.oturum_id, public.ogrenci_giris_yoklama.oturum_id);

  select count(*)::int as toplam,
         count(*) filter (where yk.durum in ('var','gec'))::int as katildigi,
         count(*) filter (where yk.durum = 'gec')::int as gec,
         count(*) filter (where yk.durum = 'yok')::int as yok,
         count(*) filter (where yk.durum = 'izinli')::int as izinli
    into v_yok
    from public.yoklama_kayit yk
    join public.yoklamalar y on y.id = yk.yoklama_id
   where yk.ogrenci_id = v_ogr.id and y.sube_id = v_ogr.sube_id;

  if v_yok.toplam > 0 then
    v_yok_yuzde := round(100.0 * v_yok.katildigi / v_yok.toplam)::int;
  end if;

  select coalesce(jsonb_agg(sub order by sub.tarih desc), '[]'::jsonb)
    into v_yok_son
    from (
      select y.tarih, yk.durum, yk.katilim, o.no as oturum_no, o.baslik as oturum_baslik
        from public.yoklama_kayit yk
        join public.yoklamalar y on y.id = yk.yoklama_id
        left join public.oturumlar o on o.id = y.oturum_id
       where yk.ogrenci_id = v_ogr.id and y.sube_id = v_ogr.sube_id
       order by y.tarih desc
       limit 20
    ) sub;

  select count(*)::int,
         count(kz.seviye)::int,
         count(*) filter (where kz.seviye = 3)::int,
         count(*) filter (where kz.seviye = 2)::int,
         count(*) filter (where kz.seviye = 1)::int,
         coalesce(sum(case kz.seviye when 3 then 1.0 when 2 then 0.5 else 0.0 end), 0),
         coalesce(jsonb_agg(jsonb_build_object(
           'oturum_id', o.id,
           'kod', o.kod,
           'no', o.no,
           'baslik', o.baslik,
           'arac', o.arac,
           'seviye', kz.seviye,
           'proje_sayisi', coalesce(ps.adet, 0)
         ) order by o.no), '[]'::jsonb)
    into v_top_ot, v_deg, v_bil, v_kis, v_hen, v_hak_puan, v_konular
    from public.oturumlar o
    left join public.kazanimlar kz on kz.oturum_id = o.id and kz.ogrenci_id = v_ogr.id
    left join (
      select oturum_id, count(*)::int as adet
        from public.ogrenci_projeleri
       where ogrenci_id = v_ogr.id
       group by oturum_id
    ) ps on ps.oturum_id = o.id
   where o.ders_id = v_ogr.ders_id;

  if v_deg > 0 then
    v_hak_yuzde := round(100.0 * v_hak_puan / v_deg)::int;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id,
    'oturum_id', p.oturum_id,
    'oturum_kod', o.kod,
    'oturum_no', o.no,
    'oturum_baslik', o.baslik,
    'baslik', p.baslik,
    'dosya_adi', p.dosya_adi,
    'tur', p.tur,
    'boyut', p.boyut,
    'ozet', p.ozet,
    'link', p.link,
    'seviye', p.seviye,
    'ogretmen_notu', p.ogretmen_notu,
    'rozet', p.rozet,
    'olusturma', p.olusturma,
    'guncelleme', p.guncelleme
  ) order by p.olusturma desc), '[]'::jsonb)
    into v_projeler
    from public.ogrenci_projeleri p
    left join public.oturumlar o on o.id = p.oturum_id
   where p.ogrenci_id = v_ogr.id;

  return jsonb_build_object(
    'ogrenci', jsonb_build_object(
      'id', v_ogr.id,
      'etiket', v_ogr.etiket,
      'gorunen_ad', v_ogr.ad,
      'yas', v_ogr.yas,
      'onceki_bilgiler', v_ogr.onceki_bilgiler,
      'yarismalar', v_ogr.yarismalar
    ),
    'sube', jsonb_build_object(
      'id', v_ogr.sube_id,
      'ad', v_ogr.sube_ad,
      'sinif_kodu', v_ogr.sinif_kodu,
      'tinkercad_sinif_kodu', v_ogr.sube_tk_kodu,
      'kurum_ad', coalesce(v_ogr.kurum_ad, ''),
      'guncel_oturum_id', v_ogr.guncel_oturum_id,
      'guncel_no', v_ogr.guncel_no,
      'guncel_kod', v_ogr.guncel_kod,
      'guncel_baslik', v_ogr.guncel_baslik
    ),
    'ders', jsonb_build_object(
      'id', v_ogr.ders_id,
      'kod', v_ogr.ders_kod,
      'ad', v_ogr.ders_ad,
      'sinif', v_ogr.ders_sinif,
      'renk', v_ogr.ders_renk
    ),
    'hesap', jsonb_build_object(
      'scratch_kullanici', v_hesap.scratch_kullanici,
      'scratch_sifre', v_hesap.scratch_sifre,
      'tinkercad_sinif_kodu', coalesce(v_hesap.tinkercad_sinif_kodu, v_ogr.sube_tk_kodu),
      'tinkercad_kendi_kodu', v_hesap.tinkercad_sinif_kodu,
      'tinkercad_takma_ad', v_hesap.tinkercad_takma_ad,
      'tinkercad_eposta', v_hesap.tinkercad_eposta,
      'tinkercad_sifre', v_hesap.tinkercad_sifre,
      'guncelleme', v_hesap.guncelleme
    ),
    'yoklama', jsonb_build_object(
      'toplam', v_yok.toplam,
      'katildigi', v_yok.katildigi,
      'gec', v_yok.gec,
      'yok', v_yok.yok,
      'izinli', v_yok.izinli,
      'yuzde', v_yok_yuzde,
      'bugun_giris', true,
      'son_kayitlar', v_yok_son
    ),
    'kazanim', jsonb_build_object(
      'toplam_oturum', v_top_ot,
      'degerlendirilen', v_deg,
      'biliyor', v_bil,
      'kismen', v_kis,
      'henuz', v_hen,
      'yuzde', v_hak_yuzde,
      'konular', v_konular
    ),
    'projeler', v_projeler
  );
end $$;

-- ================================================================ İZİNLER
revoke execute on function
  public.kurum_sil(uuid),
  public.ogretmen_cikar(uuid),
  public.ogretmen_kurum_ve_ders_ata(uuid, text, uuid, uuid, text, uuid),
  public.ders_arsivle(uuid, boolean, text)
from public, anon;

grant execute on function
  public.kurum_sil(uuid),
  public.ogretmen_cikar(uuid),
  public.ogretmen_kurum_ve_ders_ata(uuid, text, uuid, uuid, text, uuid),
  public.ders_arsivle(uuid, boolean, text)
to authenticated;

revoke execute on function
  public.ogr_profil(text),
  public.ogr_hesap_kaydet(text, text, text, text, text, text, text)
from public;

grant execute on function
  public.ogr_profil(text),
  public.ogr_hesap_kaydet(text, text, text, text, text, text, text)
to anon, authenticated;

commit;
