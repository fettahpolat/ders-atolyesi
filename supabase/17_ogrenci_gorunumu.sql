-- 17 · Öğretmenin öğrenci görünümü (salt okunur)
--
-- Öğretmen Sınıflarım'da bir öğrencinin "👁 Profilini aç" düğmesine basınca yeni sekmede
-- o öğrencinin portfolyo sayfası, öğrenci girmiş gibi açılır. Öğrencinin PIN'i ya da token'ı
-- KULLANILMAZ; öğretmen kendi oturumuyla aşağıdaki salt okunur RPC'leri çağırır.
--
-- Kural: yalnız öğrencinin şubesinin kendi öğretmeni (hesabı aktif) açabilir
-- (mesaj_ogretmeni_mi, 14). Bu RPC'ler hiçbir öğrenci verisini değiştirmez:
--   * günlük giriş yoklaması yazılmaz (ogr_profil'in aksine),
--   * mesajlar "okundu" yapılmaz (ne öğrenciye ne öğretmene giden),
--   * öğrenci adına proje, mesaj ya da hesap kaydı yapılamaz (yazma RPC'si yok).
-- Her görünüm açılışı işlem kaydına düşer (ne = 'ogrenci_gorunumu').
-- Tekrar çalıştırılabilir; hiçbir şey silmez.

-- ---------------------------------------------------------------- 1. PROFİL
create or replace function public.ogt_ogrenci_profil(p_ogrenci_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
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
  if p_ogrenci_id is null or not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    raise exception 'Bu öğrencinin profilini açamazsın. Yalnız kendi şubendeki öğrencileri açabilirsin.';
  end if;

  select g.id, g.sube_id, g.etiket, g.aktif,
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
   where g.id = p_ogrenci_id;

  select * into v_hesap from public.ogrenci_hesaplari where ogrenci_id = v_ogr.id;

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
           'oturum_id', o.id, 'kod', o.kod, 'no', o.no, 'baslik', o.baslik, 'arac', o.arac,
           'seviye', kz.seviye, 'proje_sayisi', coalesce(ps.adet, 0)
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
    'id', p.id, 'oturum_id', p.oturum_id, 'oturum_kod', o.kod, 'oturum_no', o.no, 'oturum_baslik', o.baslik,
    'baslik', p.baslik, 'dosya_adi', p.dosya_adi, 'tur', p.tur, 'boyut', p.boyut, 'ozet', p.ozet, 'link', p.link,
    'seviye', p.seviye, 'ogretmen_notu', p.ogretmen_notu, 'rozet', p.rozet,
    'olusturma', p.olusturma, 'guncelleme', p.guncelleme
  ) order by p.olusturma desc), '[]'::jsonb)
    into v_projeler
    from public.ogrenci_projeleri p
    left join public.oturumlar o on o.id = p.oturum_id
   where p.ogrenci_id = v_ogr.id;

  perform public.kayit_ekle('ogrenci_gorunumu', v_ogr.id::text,
    jsonb_build_object('etiket', v_ogr.etiket, 'sube', v_ogr.sube_id));

  return jsonb_build_object(
    'gorunum', true,
    'ogrenci', jsonb_build_object(
      'id', v_ogr.id, 'etiket', v_ogr.etiket, 'gorunen_ad', v_ogr.ad, 'yas', v_ogr.yas,
      'onceki_bilgiler', v_ogr.onceki_bilgiler, 'yarismalar', v_ogr.yarismalar, 'aktif', v_ogr.aktif
    ),
    'sube', jsonb_build_object(
      'id', v_ogr.sube_id, 'ad', v_ogr.sube_ad, 'sinif_kodu', v_ogr.sinif_kodu,
      'tinkercad_sinif_kodu', v_ogr.sube_tk_kodu, 'kurum_ad', coalesce(v_ogr.kurum_ad, ''),
      'guncel_oturum_id', v_ogr.guncel_oturum_id, 'guncel_no', v_ogr.guncel_no,
      'guncel_kod', v_ogr.guncel_kod, 'guncel_baslik', v_ogr.guncel_baslik
    ),
    'ders', jsonb_build_object(
      'id', v_ogr.ders_id, 'kod', v_ogr.ders_kod, 'ad', v_ogr.ders_ad, 'sinif', v_ogr.ders_sinif, 'renk', v_ogr.ders_renk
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
      'toplam', v_yok.toplam, 'katildigi', v_yok.katildigi, 'gec', v_yok.gec, 'yok', v_yok.yok,
      'izinli', v_yok.izinli, 'yuzde', v_yok_yuzde,
      'bugun_giris', exists (select 1 from public.ogrenci_giris_yoklama
                              where ogrenci_id = v_ogr.id and sube_id = v_ogr.sube_id and tarih = v_bugun),
      'son_kayitlar', v_yok_son
    ),
    'kazanim', jsonb_build_object(
      'toplam_oturum', v_top_ot, 'degerlendirilen', v_deg, 'biliyor', v_bil, 'kismen', v_kis,
      'henuz', v_hen, 'yuzde', v_hak_yuzde, 'konular', v_konular
    ),
    'projeler', v_projeler
  );
end $$;

-- ---------------------------------------------------------------- 2. MESAJLAR (okundu yapmadan)
create or replace function public.ogt_ogrenci_mesajlar(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_sube public.subeler;
  v_liste jsonb;
begin
  if p_ogrenci_id is null or not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    raise exception 'Bu öğrencinin mesajlarını göremezsin.';
  end if;
  select s.* into v_sube from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = p_ogrenci_id;
  select coalesce(jsonb_agg(public.mesaj_satiri(m) order by m.olusturma), '[]'::jsonb) into v_liste
    from (select * from public.mesajlar where ogrenci_id = p_ogrenci_id order by olusturma desc limit 200) m;
  return jsonb_build_object(
    'acik', public.modul_acik('mesaj') and v_sube.ogretmen_id is not null,
    'ogretmen_ad', (select ad_soyad from public.profiller where id = v_sube.ogretmen_id),
    'okunmamis', (select count(*)::int from public.mesajlar
                   where ogrenci_id = p_ogrenci_id and yon = 'ogt' and okundu is null),
    'mesajlar', v_liste);
end $$;

-- ---------------------------------------------------------------- 3. PROJE DOSYASI
create or replace function public.ogt_ogrenci_proje_indir(p_ogrenci_id uuid, p_proje_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_p record;
begin
  if p_ogrenci_id is null or not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    raise exception 'Bu öğrencinin projelerini açamazsın.';
  end if;
  select p.id, p.baslik, p.dosya_adi, p.tur, p.boyut, p.ozet, d.icerik_b64
    into v_p
    from public.ogrenci_projeleri p
    left join public.ogrenci_proje_dosya d on d.proje_id = p.id
   where p.id = p_proje_id and p.ogrenci_id = p_ogrenci_id;
  if v_p.id is null then raise exception 'Proje bulunamadı.'; end if;
  return jsonb_build_object('id', v_p.id, 'baslik', v_p.baslik, 'dosya_adi', v_p.dosya_adi, 'tur', v_p.tur,
    'boyut', v_p.boyut, 'ozet', v_p.ozet, 'icerik_b64', v_p.icerik_b64);
end $$;

-- ---------------------------------------------------------------- 4. YETKİLER
revoke all on function public.ogt_ogrenci_profil(uuid), public.ogt_ogrenci_mesajlar(uuid),
  public.ogt_ogrenci_proje_indir(uuid, uuid) from public, anon;
grant execute on function public.ogt_ogrenci_profil(uuid), public.ogt_ogrenci_mesajlar(uuid),
  public.ogt_ogrenci_proje_indir(uuid, uuid) to authenticated;
