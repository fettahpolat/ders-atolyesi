-- 107 · Sık çağrılan işlevler hızlanır (MIMARI 6.91)
-- Olay (2027-01-02): sınıf birlikte girince veritabanı yetişemedi. Ölçüm: her istekte aynı küçük yardımcı işlevler onlarca kez çağrılıyor ve
-- "language sql" yazıldıkları için sorguları her seferinde baştan planlanıyordu. plpgsql planı bağlantı boyunca saklar.
-- Gövdeler, izinler ve sonuçlar AYNIDIR; yalnız dil değişir. Tek yeniden yazılan: ogt_mesaj_ozet (öğrenci başına dört alt sorgu yerine tek okuma).
-- "#variable_conflict use_column": sql dilinde ad çakışınca sütun kazanır, burada da öyle kalsın.
-- Tablo, sütun, veri ve yetki değişmez; tekrar çalıştırılabilir. Geri almak: bu işlevlerin önceki dosyalardaki hâlini yeniden çalıştırmak yeter.


-- ---------- Öğrenci tarafı

create or replace function public.ogr_token_bul(p_token text)
 returns uuid
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select o.ogrenci_id
    from public.ogrenci_oturumlari o
    join public.ogrenciler g on g.id = o.ogrenci_id
   where o.anahtar = p_token
     and o.bitis > now()
     and g.aktif = true
     and not public.sube_arsivde_mi(g.sube_id)
   limit 1
  );
end $f$;

create or replace function public.sube_arsivde_mi(s uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return exists (select 1 from public.sube_arsivi where sube_id = s);
end $f$;

create or replace function public.modul_acik(k text)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce((select aktif from public.sistem_modulleri where kod = k), true);
end $f$;

create or replace function public.ogrenci_adi(g ogrenciler)
 returns text
 language plpgsql
 immutable
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket);
end $f$;

create or replace function public.cevrimici_mi(p_ogr uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return exists (select 1 from public.ogrenci_nabiz n where n.ogrenci_id = p_ogr and n.son > now() - interval '3 minutes')
     and exists (select 1 from public.ogrenci_oturumlari o where o.ogrenci_id = p_ogr and o.bitis > now());
end $f$;

create or replace function public.oturum_ders_sonu(p_ogrenci uuid, p_giris timestamp with time zone)
 returns timestamp with time zone
 language plpgsql
 stable
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select min(x.son)
    from public.ogrenciler o
    join public.subeler s on s.id = o.sube_id
    join public.profiller p on p.id = s.ogretmen_id and p.durum = 'aktif'
    join public.zil_ayar a on a.kisi_id = p.id and a.oturum_kapat
   cross join lateral public.sube_ders_sonlari(s.ogretmen_id, (p_giris at time zone 'Europe/Istanbul')::date) x
   where o.id = p_ogrenci and x.sube_id = s.id and x.son > p_giris
  );
end $f$;

create or replace function public.sohbet_yasagi(p_ogr uuid)
 returns sohbet_yasaklari
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select y from public.sohbet_yasaklari y
   where y.ogrenci_id = p_ogr and y.kaldirildi is null and (y.bitis is null or y.bitis > now())
   order by y.bitis desc nulls first limit 1
  );
end $f$;

create or replace function public.grup_uyesi_mi(p_grup uuid, p_ogr uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return exists (select 1 from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
                   join public.ogrenciler g on g.id = u.ogrenci_id and g.aktif and g.sube_id = r.sube_id
                  where u.grup_id = p_grup and u.ogrenci_id = p_ogr and u.durum = 'uye');
end $f$;

create or replace function public.grup_okunmamis(p_ogr uuid)
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (select count(*) from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
            join public.grup_mesajlari m on m.grup_id = u.grup_id and m.kaldirildi is null and m.gonderen_id <> p_ogr
                                        and m.olusturma >= u.katildi and m.olusturma > coalesce(u.son_okuma, '-infinity')
           where u.ogrenci_id = p_ogr and public.grup_uyesi_mi(u.grup_id, p_ogr))::int
       + (select count(*) from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id and r.kapandi is null
            join public.ogrenciler g on g.id = p_ogr and g.aktif and g.sube_id = r.sube_id
           where u.ogrenci_id = p_ogr and u.durum = 'davetli')::int;
end $f$;

create or replace function public.grup_sahibi(p_grup uuid)
 returns uuid
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select u.ogrenci_id from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
   where u.grup_id = p_grup and public.grup_uyesi_mi(p_grup, u.ogrenci_id)
   order by (u.ogrenci_id = r.kuran_id) desc nulls last, u.katildi, u.ogrenci_id limit 1
  );
end $f$;

create or replace function public.ogr_mesaj_okunmamis(p_token text)
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.mesajlar
   where ogrenci_id = public.ogr_token_bul(p_token) and yon = 'ogt' and okundu is null
  );
end $f$;

create or replace function public.ogr_arkadas_okunmamis(p_token text)
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select (select count(*)::int from public.arkadas_mesajlar where alici_id = t.o and okundu is null and kaldirildi is null) + public.grup_okunmamis(t.o)
    from (select public.ogr_token_bul(p_token) o) t
  );
end $f$;

create or replace function public.konu_gecmisi(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  with g as (select id, sube_id from public.ogrenciler where id = p_ogr),
  k as (
    select o.id, o.no, o.kod, o.baslik,
           min(y.tarih) as ilk,
           jsonb_agg(distinct y.tarih) as tarihler,
           bool_or(r.durum in ('var', 'gec')) as geldi,
           bool_or(r.durum in ('yok', 'izinli')) as gelmedi
      from g
      join public.yoklamalar y on y.sube_id = g.sube_id and y.oturum_id is not null
      join public.oturumlar o on o.id = y.oturum_id
      left join public.yoklama_kayit r on r.yoklama_id = y.id and r.ogrenci_id = g.id
     group by o.id, o.no, o.kod, o.baslik
  ),
  satir as (
    select k.*, case when k.geldi then 'katildi' when k.gelmedi then 'kacirdi' else 'kayit_yok' end as durum,
           kz.seviye, coalesce(kz.otomatik, false) as otomatik
      from k left join public.kazanimlar kz on kz.oturum_id = k.id and kz.ogrenci_id = p_ogr
  )
  select jsonb_build_object(
    'islenen', (select count(*) from satir)::int,
    'katildi', (select count(*) from satir where durum = 'katildi')::int,
    'kacirdi', (select count(*) from satir where durum = 'kacirdi')::int,
    'konular', coalesce((select jsonb_agg(jsonb_build_object('oturum_id', id, 'no', no, 'kod', kod, 'baslik', baslik,
        'tarihler', tarihler, 'durum', durum, 'seviye', seviye, 'otomatik', otomatik) order by ilk, no) from satir), '[]'::jsonb))
  );
end $f$;

create or replace function public.ortak_bilgisi(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return jsonb_build_object(
    'gun', (public.proje_ortak_ayar()->>'gun')::int,
    'arkadaslar', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ad', public.ogrenci_adi(b)) order by public.ogrenci_adi(b))
        from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
       where a.id = p_ogr), '[]'::jsonb),
    'projelerim', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'durum', o.durum, 'silme', public.silme_bilgisi(p.id, p_ogr),
          'ortak', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = o.ogrenci_id),
          'istenebilir', coalesce(o.durum, 'reddedildi') = 'reddedildi' and p.sube_id = a.sube_id
             and p.olusturma > now() - make_interval(days => (public.proje_ortak_ayar()->>'gun')::int)))
        from public.ogrenci_projeleri p join public.ogrenciler a on a.id = p.ogrenci_id
        left join public.proje_ortaklari o on o.proje_id = p.id
       where p.ogrenci_id = p_ogr), '[]'::jsonb),
    'ortak', coalesce((select jsonb_agg(jsonb_build_object(
          'id', p.id, 'oturum_id', p.oturum_id, 'oturum_kod', ot.kod, 'oturum_no', ot.no, 'oturum_baslik', ot.baslik,
          'baslik', p.baslik, 'dosya_adi', p.dosya_adi, 'tur', p.tur, 'boyut', p.boyut, 'ozet', p.ozet, 'link', p.link,
          'seviye', case when o.durum = 'onayli' then p.seviye end, 'ogretmen_notu', case when o.durum = 'onayli' then p.ogretmen_notu end,
          'rozet', case when o.durum = 'onayli' then p.rozet end, 'puan', case when o.durum = 'onayli' then p.puan end,
          'ortak_durum', o.durum, 'silme', public.silme_bilgisi(p.id, p_ogr),
          'olusturma', p.olusturma, 'guncelleme', p.guncelleme,
          'sahip', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = p.ogrenci_id)) order by p.olusturma desc)
        from public.proje_ortaklari o join public.ogrenci_projeleri p on p.id = o.proje_id
        left join public.oturumlar ot on ot.id = p.oturum_id
       where o.ogrenci_id = p_ogr and o.durum in ('onayli', 'bekliyor')), '[]'::jsonb));
end $f$;

create or replace function public.proje_ortak_mi(p_proje uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return exists (select 1 from public.proje_ortaklari where proje_id = p_proje and durum in ('onayli', 'bekliyor'));
end $f$;

create or replace function public.silme_bilgisi(p_proje uuid, p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select jsonb_build_object('durum', i.durum, 'benim', i.isteyen = p_ogr,
         'kim', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = i.isteyen))
    from public.proje_silme_istekleri i where i.proje_id = p_proje and public.proje_ortak_mi(p_proje)
  );
end $f$;

create or replace function public.sertifikalar(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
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
  );
end $f$;

create or replace function public.yarisma_ogrenci_bilgisi(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select jsonb_build_object('dogum_tarihi', g.dogum_tarihi, 'okul_sinifi', g.okul_sinifi, 'ogretmen', s.ogretmen_id is not null,
    'istekler', (select coalesce(jsonb_agg(jsonb_build_object('kod', i.kod, 'durum', i.durum, 'neden', i.neden, 'cevap', i.cevap,
        'zaman', i.olusturma) order by i.olusturma desc), '[]') from public.yarisma_istekleri i where i.ogrenci_id = g.id and i.durum <> 'vazgecti'),
    'takimlar', (select coalesce(jsonb_agg(jsonb_build_object('kod', y.katalog_kod, 'yarisma', y.ad, 'takim', t.ad, 'sonuc', t.sonuc) order by t.olusturma desc), '[]')
      from public.yarisma_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id join public.yarismalar y on y.id = t.yarisma_id where u.ogrenci_id = g.id),
    'davetler', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'kod', y.katalog_kod, 'yarisma', y.ad, 'takim', t.ad, 'durum', d.durum, 'not', d.notu,
        'son_basvuru', y.son_basvuru, 'tarih', y.tarih, 'baglanti', y.baglanti,
        'takimda', public.yarisma_takimda_mi(y.id, g.id, null)) order by d.olusturma desc), '[]')
      from public.yarisma_davetleri d join public.yarismalar y on y.id = d.yarisma_id left join public.yarisma_takimlari t on t.id = d.takim_id
      where d.ogrenci_id = g.id and d.durum <> 'geri' and y.durum <> 'tamamlandi'),
    'secim', (select coalesce(jsonb_object_agg(k.kod, k.karar), '{}') from public.yarisma_takip k where k.kisi = s.ogretmen_id))
  from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr
  );
end $f$;

create or replace function public.sinav_ozetleri(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  with d as (
    select d.*, public.sinav_bitmis(d) as bt,
           round(100.0 * d.dogru / nullif(d.toplam, 0))::int as yuzde
      from public.konu_sinav_deneme d where d.ogrenci_id = p_ogr
  ),
  k as (
    select d.oturum_id,
           count(*) filter (where bt)::int as deneme,
           (array_agg(yuzde order by deneme_no) filter (where bt))[1] as ilk,
           (array_agg(dogru order by deneme_no) filter (where bt))[1] as ilk_dogru,
           (array_agg(toplam order by deneme_no) filter (where bt))[1] as ilk_toplam,
           max(yuzde) filter (where bt) as eniyi,
           max(puan) filter (where bt) as eniyi_puan,
           max(basladi) as son,
           bool_or(not bt) as devam
      from d group by d.oturum_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'kod', o.kod, 'no', o.no, 'konu', o.baslik, 'deneme', k.deneme, 'ilk', k.ilk,
           'ilk_dogru', k.ilk_dogru, 'ilk_toplam', k.ilk_toplam, 'eniyi', k.eniyi, 'eniyi_puan', k.eniyi_puan,
           'son', k.son, 'devam', k.devam) order by o.kod), '[]'::jsonb)
    from k join public.oturumlar o on o.id = k.oturum_id
  );
end $f$;

create or replace function public.ogrenci_profil_bilgisi(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select jsonb_build_object('ad', public.ogrenci_adi(g), 'sinif_kodu', s.sinif_kodu, 'pin', g.pin,
         'foto', (select f.foto from public.ogrenci_foto f where f.ogrenci_id = g.id))
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr
  );
end $f$;

create or replace function public.etkinlik_portfolyo(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select coalesce(jsonb_agg(jsonb_build_object('kod', o.kod, 'no', o.no, 'baslik', o.baslik, 'kagit', e.kagit, 'puan', e.puan, 'toplam', e.toplam,
           'teslim', e.teslim, 'not', nullif(btrim(e.ogretmen_notu), ''), 'son', e.son) order by o.no desc, e.kagit), '[]'::jsonb)
    from public.etkinlik_kagitlari e join public.oturumlar o on o.id = e.oturum_id where e.ogrenci_id = p_ogr
  );
end $f$;

create or replace function public.anlama_kayitlari(p_ogrenci uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select coalesce(jsonb_agg(jsonb_build_object(
           'kod', o.kod, 'no', o.no, 'konu', o.baslik, 'parca', a.parca, 'baslik', a.baslik,
           'durum', a.durum, 'tur', a.tur, 'yanlis', a.yanlis, 'son', a.son)
         order by o.kod, a.parca), '[]'::jsonb)
    from public.konu_anlama a
    join public.oturumlar o on o.id = a.oturum_id
   where a.ogrenci_id = p_ogrenci
  );
end $f$;

create or replace function public.tanima_cevaplari(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select coalesce(jsonb_object_agg(soru, to_jsonb(cevap)), '{}'::jsonb)
    from (select distinct on (t.soru) t.soru, t.cevap from public.ogrenci_tanima t
           where t.ogrenci_id in (select public.tanima_kayitlari(p_ogr)) order by t.soru, t.zaman desc) x
  );
end $f$;

create or replace function public.tanima_bilgisi(p_ogr uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select jsonb_build_object('okul_sinifi', g.okul_sinifi, 'cevaplar', public.tanima_cevaplari(g.id)) from public.ogrenciler g where g.id = p_ogr
  );
end $f$;

create or replace function public.mesaj_satiri(m mesajlar)
 returns jsonb
 language plpgsql
 stable
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return jsonb_build_object('id', m.id, 'yon', m.yon, 'metin', m.metin,
    'dosya_ad', m.dosya_ad, 'dosya_tur', m.dosya_tur, 'dosya_boyut', m.dosya_boyut,
    'okundu', m.okundu, 'zaman', m.olusturma);
end $f$;

-- ---------- Personel yetkisi ve menü sayaçları (satır izinleri de bunları çağırır)

create or replace function public.yetkim(k text)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce((select durum = 'aktif' and k = any(yetkiler) from public.profiller where id = auth.uid()), false);
end $f$;

create or replace function public.aktif_mi()
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce((select durum = 'aktif' from public.profiller where id = auth.uid()), false);
end $f$;

create or replace function public.tam_yetkili()
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.yetkim('yetki_yonet');
end $f$;

create or replace function public.ders_zumresi(d uuid)
 returns uuid
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select zumre_id from public.dersler where id = d
  );
end $f$;

create or replace function public.zumrede_yetkim(k text, z uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.yetkim(k) and (public.tam_yetkili() or z = public.benim_zumrem());
end $f$;

create or replace function public.zumreyi_gorur_mu(z uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.yetkim('tum_gor') or public.zumrede_yetkim('zumre_gor', z);
end $f$;

create or replace function public.kurumu_gorur_mu(k uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.yetkim('tum_gor') or public.tam_yetkili()
      or (public.yetkim('kurum_gor') and public.kurumda_mi(k, 'yonetici'));
end $f$;

create or replace function public.kurumda_sube_kurar_mi(k uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return k is not null and public.aktif_mi() and (
    public.tam_yetkili() or public.yetkim('kurum_yonet') or public.yetkim('sube_yonet')
    or (public.yetkim('sube_kur') and public.kurumda_mi(k, 'yonetici')));
end $f$;

create or replace function public.subeyi_gorur_mu(s uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return exists (
    select 1 from public.subeler sb
    where sb.id = s and not public.sube_arsivde_mi(s) and (
      (sb.ogretmen_id = auth.uid() and public.aktif_mi())
      or public.zumreyi_gorur_mu(public.ders_zumresi(sb.ders_id))
      or (sb.kurum_id is not null and public.kurumu_gorur_mu(sb.kurum_id))));
end $f$;

create or replace function public.subeyi_kurar_mi(s uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce((select public.kurumda_sube_kurar_mi(kurum_id) from public.subeler where id = s and not public.sube_arsivde_mi(s)), false);
end $f$;

create or replace function public.subede_yetkim(k text, s uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.yetkim(k) and exists (select 1 from public.subeler where id = s and ogretmen_id = auth.uid());
end $f$;

create or replace function public.sube_sahibi_mi(p_sube uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.aktif_mi() and exists (select 1 from public.subeler where id = p_sube and ogretmen_id = auth.uid());
end $f$;

create or replace function public.sube_onaylar_mi(p_ders uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce(public.aktif_mi() and (public.tam_yetkili() or public.zumrede_yetkim('sube_yonet', public.ders_zumresi(p_ders))), false);
end $f$;

create or replace function public.sube_mufredati(p_sube uuid)
 returns uuid
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select m.id from public.subeler s join public.mufredatlar m on m.kurum_id = s.kurum_id and m.ders_id = s.ders_id
   where s.id = p_sube and public.modul_acik('mufredat')
     and (m.ogretmen_id is null or m.ogretmen_id = s.ogretmen_id)
   order by (m.ogretmen_id is not null) desc
   limit 1
  );
end $f$;

create or replace function public.sube_donem_id(p_donem uuid, p_baslangic date)
 returns uuid
 language plpgsql
 stable
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce(
    (select d.id from public.donemler d where d.id = p_donem),
    (select d.id from public.donemler d where p_baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1),
    (select d.id from public.donemler d where d.aktif order by d.bitis desc nulls last limit 1),
    (select d.id from public.donemler d order by d.bitis desc nulls last limit 1));
end $f$;

create or replace function public.program_donemi()
 returns uuid
 language plpgsql
 stable
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  with b as (select (now() at time zone 'Europe/Istanbul')::date as gun)
  select coalesce(
    (select d.id from public.donemler d where b.gun between d.baslangic and d.bitis order by d.aktif desc, d.baslangic desc limit 1),
    (select d.id from public.donemler d where d.baslangic > b.gun order by d.baslangic limit 1),
    (select d.id from public.donemler d order by d.aktif desc, d.bitis desc nulls last limit 1))
  from b
  );
end $f$;

create or replace function public.ders_turu_uyar(d uuid, k uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return coalesce((select x.kurum_turu is null or y.tur not in ('bilgi_evi','cocuk_universitesi') or x.kurum_turu = y.tur
                     from public.dersler x, public.kurumlar y where x.id = d and y.id = k), true);
end $f$;

create or replace function public.ders_bana_acik(d uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return auth.uid() is null
      or exists (select 1 from public.dersler x where x.id = d and x.kurum_turu is null)
      or public.tam_yetkili()
      or exists (select 1 from public.profiller p where p.id = auth.uid() and p.durum = 'aktif' and p.yetkiler &&
           array['zumre_gor','tum_gor','kurum_gor','ozet_gor','kurum_yonet','sube_yonet','sube_kur','ders_onayla','uye_onayla',
                 'katalog_duzenle','mufredat_yonet','yetki_yonet','gelistirici']::text[])
      or exists (select 1 from public.subeler s where s.ders_id = d and s.ogretmen_id = auth.uid())
      or exists (select 1 from public.kurum_uyeleri u where u.kisi_id = auth.uid() and public.ders_turu_uyar(d, u.kurum_id));
end $f$;

create or replace function public.pm_okunmamis()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() then
    (select count(*)::int from public.personel_mesajlar where alici = auth.uid() and okundu is null) else 0 end;
end $f$;

create or replace function public.ogt_ornek_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() then (
    select count(*)::int from public.ornek_izinleri i
      join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif
      join public.subeler s on s.id = g.sube_id and s.ogretmen_id = auth.uid()
     where i.durum = 'bekliyor') else 0 end;
end $f$;

create or replace function public.ogt_ortak_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.proje_ortaklari o where o.durum = 'bekliyor' and public.sube_sahibi_mi(o.sube_id)
  );
end $f$;

create or replace function public.ogt_silme_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.proje_silme_istekleri i join public.ogrenci_projeleri p on p.id = i.proje_id
   where i.durum = 'bekliyor' and public.sube_sahibi_mi(p.sube_id)
  );
end $f$;

create or replace function public.kurum_istek_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.kurum_istekleri_bekleyen() b where b.hesap = 'aktif'
  );
end $f$;

create or replace function public.sube_istek_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.sube_istekleri i where i.durum = 'bekliyor' and public.sube_onaylar_mi(i.ders_id)
  );
end $f$;

create or replace function public.sube_devir_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select count(*)::int from public.sube_istekleri i join public.subeler s on s.id = i.sube_id and s.ogretmen_id = auth.uid()
   where public.aktif_mi() and i.tur = 'devir' and i.durum = 'onaylandi' and i.hedef_id = auth.uid() and i.goruldu is null and i.karar_tarihi > now() - interval '30 days'
  );
end $f$;

create or replace function public.ogt_yarisma_istek_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() and public.modul_acik('yarisma_istek') then (select count(*)::int from public.yarisma_istekleri i
    join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif join public.subeler s on s.id = g.sube_id
    where i.durum = 'bekliyor' and s.ogretmen_id = auth.uid()) else 0 end;
end $f$;

create or replace function public.ogt_yarisma_davet_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() then (select count(*)::int from public.yarisma_davetleri d join public.ogrenciler g on g.id = d.ogrenci_id and g.aktif
    where d.davet_eden = auth.uid() and not d.goruldu and d.durum in ('kabul','red') and public.yarisma_ogrencim_mi(g.id)) else 0 end;
end $f$;

create or replace function public.is_yeni_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() then (
    select count(*)::int from public.isler i where i.tur <> 'kendi' and auth.uid() in (i.veren, i.alan)
       and ((i.alan = auth.uid() and i.alan_gordu is null)
            or exists (select 1 from public.is_hareketleri h where h.is_id = i.id and h.kisi is distinct from auth.uid()
                        and h.zaman > coalesce(case when i.alan = auth.uid() then i.alan_gordu else i.veren_gordu end, '-infinity')))) else 0 end;
end $f$;

create or replace function public.is_gunu_sayi()
 returns integer
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return case when public.aktif_mi() then (
    select count(*)::int from public.isler where alan = auth.uid() and durum in ('acik','suruyor') and son_gun <= public.is_bugun()) else 0 end;
end $f$;

create or replace function public.benim_zumrem()
 returns uuid
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return (
  select zumre_id from public.profiller where id = auth.uid()
  );
end $f$;

create or replace function public.kurumda_mi(k uuid, g text)
 returns boolean
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  return public.aktif_mi() and exists (
    select 1 from public.kurum_uyeleri u where u.kurum_id = k and u.kisi_id = auth.uid() and u.gorev = g);
end $f$;

-- ---------- Öğretmenin yazışma özeti: 90 saniyede bir, her açık öğretmen sayfasından sorulur
create or replace function public.ogt_mesaj_ozet()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
#variable_conflict use_column
begin
  if not public.aktif_mi() then return '[]'::jsonb; end if;
  return (
  select coalesce(jsonb_agg(x order by x->>'son_zaman' desc nulls last), '[]'::jsonb) from (
    select jsonb_build_object(
      'ogrenci_id', g.id, 'etiket', g.etiket,
      'ad', coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket),
      'sube_id', s.id, 'sube_ad', s.ad,
      'son_metin', m.son_metin, 'son_yon', m.son_yon, 'son_zaman', m.son_zaman, 'okunmamis', coalesce(m.okunmamis, 0)) x
      from public.ogrenciler g join public.subeler s on s.id = g.sube_id
      left join (
        select y.ogrenci_id, max(y.olusturma) as son_zaman,
               (array_agg(coalesce(y.metin, '📎 ' || y.dosya_ad) order by y.olusturma desc))[1] as son_metin,
               (array_agg(y.yon order by y.olusturma desc))[1] as son_yon,
               count(*) filter (where y.yon = 'ogr' and y.okundu is null) as okunmamis
          from public.mesajlar y
         where y.ogrenci_id in (select o.id from public.ogrenciler o join public.subeler b on b.id = o.sube_id where b.ogretmen_id = auth.uid())
         group by y.ogrenci_id) m on m.ogrenci_id = g.id
     where s.ogretmen_id = auth.uid() and g.aktif
  ) t
  );
end $f$;

-- ---------- Arkadaş listesi: arkadaş başına iki alt sorgu yerine öğrencinin yazışmaları bir kez okunur
create or replace function public.ogr_arkadaslar(p_token text)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path = public
as $f$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_sube uuid; v_modul boolean; v_yazi text;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  v_modul := public.modul_acik('arkadas_mesaj'); v_yazi := public.sohbet_engeli(v_ogr, 'yazi');
  return jsonb_build_object(
    'acik', v_modul and v_yazi is null,
    'neden', v_yazi,
    'ses', v_modul and public.sohbet_engeli(v_ogr, 'ses') is null,
    'arama', v_modul and public.sohbet_engeli(v_ogr, 'arama') is null,
    'arkadaslar', coalesce((
      with m as (
        select a.alici_id as kisi, a.metin, true as benden, a.olusturma, false as yeni from public.arkadas_mesajlar a where a.gonderen_id = v_ogr and a.kaldirildi is null
        union all
        select a.gonderen_id, a.metin, false, a.olusturma, a.okundu is null from public.arkadas_mesajlar a where a.alici_id = v_ogr and a.kaldirildi is null),
      son as (select distinct on (kisi) kisi, metin, benden, olusturma from m order by kisi, olusturma desc),
      okn as (select kisi, count(*)::int as n from m where yeni group by kisi),
      s as materialized (select b.id, public.ogrenci_adi(b) as ad from public.ogrenciler b where b.sube_id = v_sube and b.id <> v_ogr and b.aktif)
      select jsonb_agg(x order by (x->>'son_zaman') desc nulls last, x->>'ad') from (
        select jsonb_build_object(
          'id', s.id, 'ad', s.ad, 'cevrimici', public.cevrimici_mi(s.id),
          'son_metin', son.metin, 'son_benden', son.benden, 'son_zaman', son.olusturma,
          'okunmamis', coalesce(okn.n, 0)) x
          from s left join son on son.kisi = s.id left join okn on okn.kisi = s.id
         offset 0) t), '[]'::jsonb));
end $f$;
