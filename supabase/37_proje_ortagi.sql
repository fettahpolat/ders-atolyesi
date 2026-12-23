-- Ders Atölyesi · 37: Arkadaşla yapılan proje, öğretmen onayıyla
-- Fettah'ın isteği (2026-12-23): "öğrenci aynı hafta içinde projeyi arkadaşıyla birlikte yapabilir; yüklediği projeyi
-- arkadaşımla yaptım diye seçip arkadaşının ismini seçip onay için öğretmene göndersin".
-- Kural:
--   * Projeyi yükleyen öğrenci kendi sınıfından BİR arkadaş seçer; istek o şubenin öğretmenine gider.
--   * İstek, proje portfolyoya ilk kaydedildikten sonra 7 gün içinde gönderilir (gün sayısı: proje_ortak_ayar).
--   * Onaya kadar hiçbir şey değişmez, arkadaş bir şey görmez. Onaylanınca proje arkadaşın portfolyosunda da görünür
--     (salt okunur: oynatır ve indirir, değiştiremez ve silemez); puan, not ve rozet ikisi için aynıdır.
--   * Kazanım: projeye verilen seviye arkadaşa da işlenir; arkadaşın kendi çalışmasıyla aldığı daha yüksek seviye düşmez.
--   * Reddedilirse proje yalnız yükleyenin kalır; öğrenci 5 dakika sonra yeniden (ya da başka arkadaşla) isteyebilir.
--   * İsteği yalnız şubenin öğretmeni görür ve yanıtlar; verdiği onayı sonradan kaldırabilir.
-- Değişen işlevler: ogr_proje_indir, ogt_ogrenci_proje_indir (onaylı ortak da indirir), ogretmen_proje_degerlendir (ortağa
-- kazanım), yon_ogretmen_detay ve yon_ogrenci_detay (proje sayısı ve listesi ortak projeleri de kapsar).
-- Mevcut hiçbir satır değişmez. Tekrar çalıştırılabilir. Her UPDATE'te WHERE var (Supabase safeupdate).

begin;

create table if not exists public.proje_ortaklari (
  id           uuid primary key default gen_random_uuid(),
  proje_id     uuid not null unique references public.ogrenci_projeleri(id) on delete cascade,
  ogrenci_id   uuid not null references public.ogrenciler(id) on delete cascade,   -- seçilen arkadaş
  sube_id      uuid not null references public.subeler(id) on delete cascade,
  durum        text not null default 'bekliyor' check (durum in ('bekliyor', 'onayli', 'reddedildi')),
  istek_zaman  timestamptz not null default now(),
  yanit_zaman  timestamptz,
  yanitlayan   uuid references public.profiller(id) on delete set null
);
create index if not exists proje_ortaklari_ogrenci_idx on public.proje_ortaklari (ogrenci_id);
create index if not exists proje_ortaklari_sube_idx on public.proje_ortaklari (sube_id, durum);
create index if not exists proje_ortaklari_yanitlayan_idx on public.proje_ortaklari (yanitlayan);

alter table public.proje_ortaklari enable row level security;
revoke all on public.proje_ortaklari from public, anon, authenticated;
grant select on public.proje_ortaklari to authenticated;
-- Onaylı ortaklığı projeyi zaten görebilen personel okur (kart, rapor); bekleyeni ve reddi yalnız şubenin öğretmeni
drop policy if exists po_oku on public.proje_ortaklari;
create policy po_oku on public.proje_ortaklari for select to authenticated
  using (public.subeyi_gorur_mu(sube_id) and (durum = 'onayli' or exists (
    select 1 from public.subeler s where s.id = proje_ortaklari.sube_id and s.ogretmen_id = auth.uid())));

-- ------------------------------------------------------------------ AYAR VE YARDIMCILAR
-- Kural değişirse yalnız burası değişir: istek kaç gün içinde gönderilir, retten sonra kaç dakika beklenir
create or replace function public.proje_ortak_ayar()
returns jsonb language sql immutable set search_path = public as $$
  select '{"gun": 7, "bekle_dk": 5}'::jsonb
$$;

create or replace function public.proje_ortagi_mi(p_proje uuid, p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.proje_ortaklari where proje_id = p_proje and ogrenci_id = p_ogr and durum = 'onayli')
$$;

-- Ortağa kazanım: elle verilmiş daha yüksek seviye korunur. p_eski, projenin önceki seviyesi: ortağın seviyesi
-- oradan geldiyse öğretmenin yeni değerlendirmesini izler (düşse de).
create or replace function public.ortak_kazanim_isle(p_ogr uuid, p_oturum uuid, p_yeni smallint, p_eski smallint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_ogr is null or p_oturum is null or p_yeni is null then return; end if;
  insert into public.kazanimlar as k (ogrenci_id, oturum_id, seviye, guncelleme)
  values (p_ogr, p_oturum, p_yeni, now())
  on conflict (ogrenci_id, oturum_id) do update
    set seviye = excluded.seviye, guncelleme = now()
    where k.otomatik or excluded.seviye > k.seviye or k.seviye = p_eski;
end $$;

-- ------------------------------------------------------------------ ÖĞRENCİ
-- Bir öğrencinin ortaklık bilgisi: seçebileceği arkadaşlar, kendi projelerinin durumu, onaylanmış ortak projeler.
-- Arkadaş listesi Sınıf Arkadaşlarım'dakiyle aynı adları verir, başka bilgi yok.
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
          'seviye', p.seviye, 'ogretmen_notu', p.ogretmen_notu, 'rozet', p.rozet, 'puan', p.puan,
          'olusturma', p.olusturma, 'guncelleme', p.guncelleme,
          'sahip', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = p.ogrenci_id)) order by p.olusturma desc)
        from public.proje_ortaklari o join public.ogrenci_projeleri p on p.id = o.proje_id
        left join public.oturumlar ot on ot.id = p.oturum_id
       where o.ogrenci_id = p_ogr and o.durum = 'onayli'), '[]'::jsonb))
$$;

create or replace function public.ogr_ortaklarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return public.ortak_bilgisi(v_ogr);
end $$;

-- "Bu projeyi arkadaşımla yaptım": istek öğretmene gider
create or replace function public.ogr_ortak_iste(p_token text, p_proje uuid, p_arkadas uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_p public.ogrenci_projeleri;
  v_o public.proje_ortaklari;
  v_ayar jsonb := public.proje_ortak_ayar();
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select * into v_p from public.ogrenci_projeleri where id = p_proje and ogrenci_id = v_ogr for update;
  if v_p.id is null then raise exception 'Proje bulunamadı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfından bir arkadaşını seçebilirsin.'; end if;
  if not exists (select 1 from public.ogrenciler g join public.subeler s on s.id = g.sube_id
                  where g.id = v_ogr and s.id = v_p.sube_id and s.ogretmen_id is not null) then
    raise exception 'Bu proje için istek gönderilemiyor. Öğretmenine söyle.';
  end if;
  if v_p.olusturma <= now() - make_interval(days => (v_ayar->>'gun')::int) then
    raise exception 'Ortaklık isteği, projeyi kaydettikten sonra % gün içinde gönderilir.', v_ayar->>'gun';
  end if;
  select * into v_o from public.proje_ortaklari where proje_id = p_proje for update;
  if v_o.durum = 'onayli' then raise exception 'Bu projenin ortağı zaten onaylandı.'; end if;
  if v_o.durum = 'bekliyor' then raise exception 'Bu proje için isteğin zaten öğretmeninde. Değiştirmek için önce vazgeç.'; end if;
  if v_o.durum = 'reddedildi' and v_o.yanit_zaman > now() - make_interval(mins => (v_ayar->>'bekle_dk')::int) then
    raise exception 'Öğretmenin az önce yanıtladı. % dakika sonra yeniden isteyebilirsin.', v_ayar->>'bekle_dk';
  end if;
  insert into public.proje_ortaklari (proje_id, ogrenci_id, sube_id) values (p_proje, p_arkadas, v_p.sube_id)
  on conflict (proje_id) do update
    set ogrenci_id = excluded.ogrenci_id, sube_id = excluded.sube_id, durum = 'bekliyor',
        istek_zaman = now(), yanit_zaman = null, yanitlayan = null;
  return public.ortak_bilgisi(v_ogr);
end $$;

-- Yanıtlanmamış isteği geri al (yanlış arkadaş seçildiyse)
create or replace function public.ogr_ortak_vazgec(p_token text, p_proje uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  delete from public.proje_ortaklari o using public.ogrenci_projeleri p
   where o.proje_id = p_proje and o.durum = 'bekliyor' and p.id = o.proje_id and p.ogrenci_id = v_ogr;
  return public.ortak_bilgisi(v_ogr);
end $$;

-- Öğretmenin öğrenci görünümü (18): aynı bilgi, salt okunur
create or replace function public.ogt_ogrenci_ortaklar(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci_id is null or not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    raise exception 'Bu öğrencinin projelerini açamazsın.';
  end if;
  return public.ortak_bilgisi(p_ogrenci_id);
end $$;

-- Proje dosyası: yükleyen öğrenci ya da onaylı ortağı
create or replace function public.ogr_proje_indir(p_token text, p_proje_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_p record;
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select p.id, p.baslik, p.dosya_adi, p.tur, p.boyut, p.ozet, d.icerik_b64
    into v_p
    from public.ogrenci_projeleri p
    left join public.ogrenci_proje_dosya d on d.proje_id = p.id
   where p.id = p_proje_id and (p.ogrenci_id = v_ogr_id or public.proje_ortagi_mi(p.id, v_ogr_id));

  if v_p.id is null then
    raise exception 'Proje bulunamadı.';
  end if;

  return jsonb_build_object(
    'id', v_p.id,
    'baslik', v_p.baslik,
    'dosya_adi', v_p.dosya_adi,
    'tur', v_p.tur,
    'boyut', v_p.boyut,
    'ozet', v_p.ozet,
    'icerik_b64', v_p.icerik_b64
  );
end $$;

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
   where p.id = p_proje_id and (p.ogrenci_id = p_ogrenci_id or public.proje_ortagi_mi(p.id, p_ogrenci_id));
  if v_p.id is null then raise exception 'Proje bulunamadı.'; end if;
  return jsonb_build_object('id', v_p.id, 'baslik', v_p.baslik, 'dosya_adi', v_p.dosya_adi, 'tur', v_p.tur,
    'boyut', v_p.boyut, 'ozet', v_p.ozet, 'icerik_b64', v_p.icerik_b64);
end $$;

-- ------------------------------------------------------------------ ÖĞRETMEN
create or replace function public.ogt_ortak_sayi()
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.proje_ortaklari o where o.durum = 'bekliyor' and public.sube_sahibi_mi(o.sube_id)
$$;

-- Bekleyen istekler ve son 14 günde yanıtlananlar (en çok 40)
create or replace function public.ogt_ortak_istekler()
returns jsonb language sql stable security definer set search_path = public as $$
  with x as (
    select o.id, o.durum, o.istek_zaman, o.yanit_zaman, p.baslik, p.ogrenci_id, s.id as sube_id, s.ad as sube_ad, ot.no,
           public.ogrenci_adi(a) as ad, public.ogrenci_adi(b) as ortak
      from public.proje_ortaklari o
      join public.ogrenci_projeleri p on p.id = o.proje_id
      join public.ogrenciler a on a.id = p.ogrenci_id
      join public.ogrenciler b on b.id = o.ogrenci_id
      join public.subeler s on s.id = o.sube_id
      left join public.oturumlar ot on ot.id = p.oturum_id
     where public.sube_sahibi_mi(o.sube_id)
  ), son as (
    select * from x where durum <> 'bekliyor' and yanit_zaman > now() - interval '14 days' order by yanit_zaman desc limit 40
  )
  select jsonb_build_object(
    'bekleyen', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ad, 'ortak', ortak, 'baslik', baslik, 'no', no,
        'ogrenci_id', ogrenci_id, 'sube_id', sube_id, 'sube_ad', sube_ad, 'zaman', istek_zaman) order by sube_ad, istek_zaman) from x where durum = 'bekliyor'), '[]'::jsonb),
    'son', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ad, 'ortak', ortak, 'baslik', baslik, 'no', no,
        'ogrenci_id', ogrenci_id, 'sube_id', sube_id, 'sube_ad', sube_ad, 'zaman', yanit_zaman, 'durum', durum) order by yanit_zaman desc) from son), '[]'::jsonb))
$$;

-- Onayla / reddet / onayı kaldır: yalnız şubenin öğretmeni. Döner: değişen istek sayısı.
create or replace function public.ogt_ortak_yanitla(p_idler uuid[], p_onay boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int := 0; r record;
begin
  if p_onay is null or coalesce(cardinality(p_idler), 0) not between 1 and 200 then raise exception 'Geçersiz istek.'; end if;
  for r in
    update public.proje_ortaklari o
       set durum = case when p_onay then 'onayli' else 'reddedildi' end, yanit_zaman = now(), yanitlayan = auth.uid()
      from public.ogrenci_projeleri p
     where o.id = any (p_idler) and p.id = o.proje_id and public.sube_sahibi_mi(o.sube_id)
    returning o.ogrenci_id, p.oturum_id, p.seviye
  loop
    n := n + 1;
    if p_onay then perform public.ortak_kazanim_isle(r.ogrenci_id, r.oturum_id, r.seviye, null); end if;
  end loop;
  if n = 0 then raise exception 'Bu isteği yalnız şubenin öğretmeni yanıtlar (öğrenci vazgeçmiş de olabilir).'; end if;
  return n;
end $$;

-- 34'teki işlev; tek ek: projenin seviyesi onaylı ortağa da işlenir
create or replace function public.ogretmen_proje_degerlendir(
  p_proje_id uuid, p_seviye smallint, p_not text default null, p_rozet text default null,
  p_puan smallint default null, p_puan_ayrinti jsonb default null)
returns void
language plpgsql security definer set search_path = public as $function$
declare
  v_p public.ogrenci_projeleri;
begin
  select * into v_p from public.ogrenci_projeleri where id = p_proje_id;
  if v_p.id is null then
    raise exception 'Proje bulunamadı.';
  end if;
  if not public.subede_yetkim('kazanim_gir', v_p.sube_id) then
    raise exception 'Bu şubede değerlendirme yapma yetkin yok.';
  end if;
  if p_seviye is not null and p_seviye not between 1 and 3 then
    raise exception 'Seviye 1 ile 3 arasında olmalıdır.';
  end if;
  if p_puan is not null and p_puan not between 0 and 100 then
    raise exception 'Puan 0 ile 100 arasında olmalıdır.';
  end if;
  if p_puan_ayrinti is not null and octet_length(p_puan_ayrinti::text) > 20000 then
    raise exception 'Puan ayrıntısı çok uzun.';
  end if;

  update public.ogrenci_projeleri
     set seviye = p_seviye,
         ogretmen_notu = left(nullif(btrim(coalesce(p_not, '')), ''), 500),
         rozet = left(nullif(btrim(coalesce(p_rozet, '')), ''), 40),
         puan = coalesce(p_puan, puan),
         puan_ayrinti = case when p_puan is not null then p_puan_ayrinti else puan_ayrinti end,
         degerlendiren = auth.uid(),
         degerlendirme_tarihi = now(),
         guncelleme = now()
   where id = p_proje_id;

  -- Projenin bağlı olduğu oturum varsa kazanımlar tablosuna da işle
  if v_p.oturum_id is not null and p_seviye between 1 and 3 then
    insert into public.kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    values (v_p.ogrenci_id, v_p.oturum_id, p_seviye, now())
    on conflict (ogrenci_id, oturum_id) do update
      set seviye = excluded.seviye,
          guncelleme = now();
    perform public.ortak_kazanim_isle(o.ogrenci_id, v_p.oturum_id, p_seviye, v_p.seviye)
       from public.proje_ortaklari o where o.proje_id = p_proje_id and o.durum = 'onayli';
  end if;
end $function$;

-- Denetim ekranı: öğrencinin proje sayısı ve listesi onaylı ortak projeleri de kapsar (işlevin geri kalanı aynı kalır)
do $$
declare d text; k record;
begin
  for k in select * from (values
    ('public.yon_ogretmen_detay(uuid,uuid)', 'public.ogrenci_projeleri pr where pr.ogrenci_id = g.id)',
     'public.ogrenci_projeleri pr where pr.ogrenci_id = g.id or pr.id in (select po.proje_id from public.proje_ortaklari po where po.ogrenci_id = g.id and po.durum = ''onayli''))'),
    ('public.yon_ogrenci_detay(uuid)', 'public.ogrenci_projeleri p where p.ogrenci_id = g.id)',
     'public.ogrenci_projeleri p where p.ogrenci_id = g.id or p.id in (select po.proje_id from public.proje_ortaklari po where po.ogrenci_id = g.id and po.durum = ''onayli''))'),
    ('public.yon_ogrenci_detay(uuid)', 'jsonb_build_object(''id'', p.id, ''baslik'', p.baslik,',
     'jsonb_build_object(''ortak'', p.ogrenci_id <> g.id, ''id'', p.id, ''baslik'', p.baslik,')) v(islev, eski, yeni)
  loop
    d := pg_get_functiondef(k.islev::regprocedure);
    if position(k.yeni in d) = 0 then
      if position(k.eski in d) = 0 then raise exception '% içinde beklenen satır bulunamadı', k.islev; end if;
      execute replace(d, k.eski, k.yeni);
    end if;
  end loop;
end $$;

-- ------------------------------------------------------------------ YETKİLER
revoke all on function public.proje_ortak_ayar(), public.proje_ortagi_mi(uuid, uuid), public.ortak_kazanim_isle(uuid, uuid, smallint, smallint),
  public.ortak_bilgisi(uuid), public.ogr_ortaklarim(text), public.ogr_ortak_iste(text, uuid, uuid), public.ogr_ortak_vazgec(text, uuid),
  public.ogt_ogrenci_ortaklar(uuid), public.ogt_ortak_sayi(), public.ogt_ortak_istekler(), public.ogt_ortak_yanitla(uuid[], boolean)
  from public, anon, authenticated;
grant execute on function public.ogr_ortaklarim(text), public.ogr_ortak_iste(text, uuid, uuid), public.ogr_ortak_vazgec(text, uuid)
  to anon, authenticated;
grant execute on function public.ogt_ogrenci_ortaklar(uuid), public.ogt_ortak_sayi(), public.ogt_ortak_istekler(),
  public.ogt_ortak_yanitla(uuid[], boolean) to authenticated;

notify pgrst, 'reload schema';

commit;
