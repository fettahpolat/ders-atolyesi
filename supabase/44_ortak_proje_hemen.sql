-- Ders Atölyesi · 44: Ortak proje yüklenir yüklenmez iki öğrencinin de portfolyosunda (docs/MIMARI.md 6.26)
-- Fettah'ın isteği (2026-12-24). 37'de proje arkadaşta ancak onaydan sonra görünüyordu. Artık istek gönderilince hemen görünür
-- (oynatır, indirir). Onay kalır: puan, not, rozet ve kazanım arkadaşa ancak öğretmen onaylayınca geçer; reddedilirse
-- ya da yükleyen vazgeçerse proje arkadaştan kalkar. Bekleyen istekler de bununla görünür olur.
-- Hiçbir satır değişmez. Tekrar çalıştırılabilir. Önce 37 çalışmış olmalı; 37 yeniden çalışırsa ardından bu da çalışmalı.

begin;

-- Dosyayı açma izni (ogr_proje_indir, ogt_ogrenci_proje_indir): onaylı ya da onay bekleyen ortak
create or replace function public.proje_ortagi_mi(p_proje uuid, p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.proje_ortaklari where proje_id = p_proje and ogrenci_id = p_ogr and durum in ('onayli', 'bekliyor'))
$$;

-- 37'deki işlev; fark: 'ortak' listesi bekleyenleri de verir, onlarda değerlendirme gizlidir
create or replace function public.ortak_bilgisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'gun', (public.proje_ortak_ayar()->>'gun')::int,
    'arkadaslar', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ad', public.ogrenci_adi(b)) order by public.ogrenci_adi(b))
        from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
       where a.id = p_ogr), '[]'::jsonb),
    'projelerim', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'durum', o.durum,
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
          'ortak_durum', o.durum,
          'olusturma', p.olusturma, 'guncelleme', p.guncelleme,
          'sahip', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = p.ogrenci_id)) order by p.olusturma desc)
        from public.proje_ortaklari o join public.ogrenci_projeleri p on p.id = o.proje_id
        left join public.oturumlar ot on ot.id = p.oturum_id
       where o.ogrenci_id = p_ogr and o.durum in ('onayli', 'bekliyor')), '[]'::jsonb))
$$;

revoke all on function public.proje_ortagi_mi(uuid, uuid), public.ortak_bilgisi(uuid) from public, anon, authenticated;

commit;
