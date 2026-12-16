-- =====================================================================
-- Ders Atölyesi · 10: Detaylı Öğrenci Profil Kartı (Veli Onaylı KVKK)
-- 09_ogrenci_portfolyo.sql'den sonra çalıştırılır. Tekrar çalıştırılabilir.
--
-- Eklenen alanlar (public.ogrenciler):
--   * ad_soyad        : Öğrencinin tam adı soyadı (velilerden KVKK onamı alınmış)
--   * dogum_tarihi    : Tam doğum tarihi (yaş otomatik hesaplanır)
--   * veli_telefon    : Veli iletişim telefon numarası (yalnızca yetkili öğretmen görür)
--   * onceki_bilgiler : Öğrencinin daha önce öğrendiği konular / araçlar
--   * yarismalar      : Katıldığı yarışmalar / dereceler
--
-- Güvenlik:
--   * anon rolü ogrenciler tablosuna doğrudan erişemez.
--   * ogr_sube_dogrula (sınıf kodu ile giriş ekranı) yalnızca id, etiket ve ad_soyad
--     döner; veli_telefon, dogum_tarihi, onceki_bilgiler ve yarismalar ASLA anon'a açılmaz.
-- =====================================================================

alter table public.ogrenciler add column if not exists ad_soyad text;
alter table public.ogrenciler add column if not exists dogum_tarihi date;
alter table public.ogrenciler add column if not exists veli_telefon text;
alter table public.ogrenciler add column if not exists onceki_bilgiler text;
alter table public.ogrenciler add column if not exists yarismalar text;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_ad_soyad_kontrol
    check (ad_soyad is null or (char_length(btrim(ad_soyad)) between 2 and 80));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_dogum_tarihi_kontrol
    check (dogum_tarihi is null or (dogum_tarihi >= date '1995-01-01' and dogum_tarihi <= current_date));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_veli_telefon_kontrol
    check (veli_telefon is null or (char_length(btrim(veli_telefon)) between 7 and 25));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_onceki_bilgiler_kontrol
    check (onceki_bilgiler is null or char_length(onceki_bilgiler) <= 500);
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_yarismalar_kontrol
    check (yarismalar is null or char_length(yarismalar) <= 500);
exception when duplicate_object then null; end $$;

-- Mevcut gorunen_ad kayıtlarını boş olan ad_soyad'lara kopyala (geriye uyumluluk)
update public.ogrenciler
   set ad_soyad = btrim(gorunen_ad)
 where ad_soyad is null and gorunen_ad is not null and btrim(gorunen_ad) <> '';

-- Sınıf kodu doğrulama RPC'sini ad_soyad öncelikli olacak şekilde güncelle
-- (PIN, veli telefonu ve doğum tarihi asla dönmez)
create or replace function public.ogr_sube_dogrula(p_sinif_kodu text, p_kurum_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_kod text := upper(btrim(coalesce(p_sinif_kodu, '')));
  v_sube record;
  v_ogr jsonb;
begin
  if char_length(v_kod) < 4 then
    raise exception 'Sınıf kodu en az 4 karakter olmalıdır.';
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
   limit 1;

  if v_sube.id is null then
    raise exception 'Bu sınıf kodu bulunamadı. Kurumunu ve öğretmeninin verdiği sınıf kodunu kontrol et.';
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
      'id', v_sube.id,
      'ad', v_sube.ad,
      'sinif_kodu', v_sube.sinif_kodu,
      'kurum_ad', coalesce(v_sube.kurum_ad, ''),
      'ders_kod', v_sube.ders_kod,
      'ders_ad', v_sube.ders_ad,
      'ders_sinif', v_sube.ders_sinif,
      'guncel_no', v_sube.guncel_no,
      'guncel_kod', v_sube.guncel_kod,
      'guncel_baslik', v_sube.guncel_baslik
    ),
    'ogrenciler', v_ogr
  );
end $$;

-- Öğrenci profili RPC'sini ad_soyad öncelikli güncelle (veli_telefon hâlâ yalnızca öğretmene özel)
create or replace function public.ogr_profil(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_ogr record;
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
         s.ad as sube_ad, s.sinif_kodu, s.ders_id, s.guncel_oturum_id,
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

grant execute on function public.ogr_sube_dogrula(text, uuid), public.ogr_profil(text) to anon, authenticated;
