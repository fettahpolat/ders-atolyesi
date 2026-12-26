-- Ders Atölyesi · 61: Öğrencinin yarışmaları ve katılma isteği (docs/MIMARI.md 6.52)
-- Fettah'ın isteği (2026-12-26): şartını sağlayan öğrenciye yarışmalar düşsün, öğrenci inceleyip katılma isteği göndersin.
-- Kural:
--   * Yarışma bilgisi js/yarisma-katalog.js'tedir; hangi öğrenciye uyduğunu sayfa hesaplar, son sözü öğretmen söyler.
--   * Öğrenci yalnız kendi isteğini görür, gönderir, vazgeçer. En çok 5 bekleyen isteği olur.
--   * İsteği öğrenciyi görebilen personel okur (51'deki yarisma_ogrencim_mi); şubenin öğretmeni ya da tam yetkili yanıtlar.
--   * Öğretmenin takvimde gizlediği yarışma (52) kendi şubelerinin öğrencilerine de çıkmaz.
--   * Yanıt öğrenciye öğretmenin mesajı olarak da düşer (mesaj modülü açıksa).
-- Yeni tablo yarisma_istekleri (doğrudan erişim yok, yalnız RPC). Modül: yarisma_istek. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('yarisma_istek', 'Öğrenciye yarışmalar', 'Öğrenci yaşına ve sınıfına uyan yarışmaları görür, katılma isteği gönderir; öğretmen yanıtlar.', 'ogretmen', null, 88, true)
on conflict (kod) do nothing;

create table if not exists public.yarisma_istekleri (
  id          uuid primary key default gen_random_uuid(),
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  kod         text not null check (kod ~ '^[a-z0-9-]{2,60}$'),
  neden       text not null check (char_length(neden) between 3 and 300),
  kiminle     text not null check (kiminle in ('tek','arkadas','farketmez')),
  aile        boolean not null default false,                       -- ailesine söyledi mi (öğrencinin beyanı)
  sinif       smallint check (sinif between 1 and 12),              -- bilgisi eksik öğrencinin kendi yazdığı okul sınıfı
  durum       text not null default 'bekliyor' check (durum in ('bekliyor','onay','olmaz','vazgecti')),
  cevap       text check (char_length(cevap) <= 300),
  cevaplayan  uuid references public.profiller(id) on delete set null,
  cevap_zaman timestamptz,
  olusturma   timestamptz not null default now(),
  unique (ogrenci_id, kod)
);
create index if not exists yarisma_istekleri_cevaplayan_idx on public.yarisma_istekleri (cevaplayan);
create index if not exists yarisma_istekleri_bekleyen_idx on public.yarisma_istekleri (olusturma) where durum = 'bekliyor';
alter table public.yarisma_istekleri enable row level security;
revoke all on public.yarisma_istekleri from public, anon, authenticated;

-- ================================================================ ÖĞRENCİ
-- Dışarı kapalı: öğrencinin eşleştirme bilgisi, istekleri, takımları ve öğretmeninin takip/gizle seçimi
create or replace function public.yarisma_ogrenci_bilgisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dogum_tarihi', g.dogum_tarihi, 'okul_sinifi', g.okul_sinifi, 'ogretmen', s.ogretmen_id is not null,
    'istekler', (select coalesce(jsonb_agg(jsonb_build_object('kod', i.kod, 'durum', i.durum, 'neden', i.neden, 'cevap', i.cevap,
        'zaman', i.olusturma) order by i.olusturma desc), '[]') from public.yarisma_istekleri i where i.ogrenci_id = g.id and i.durum <> 'vazgecti'),
    'takimlar', (select coalesce(jsonb_agg(jsonb_build_object('kod', y.katalog_kod, 'yarisma', y.ad, 'takim', t.ad, 'sonuc', t.sonuc) order by t.olusturma desc), '[]')
      from public.yarisma_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id join public.yarismalar y on y.id = t.yarisma_id where u.ogrenci_id = g.id),
    'secim', (select coalesce(jsonb_object_agg(k.kod, k.karar), '{}') from public.yarisma_takip k where k.kisi = s.ogretmen_id))
  from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr
$$;

-- Modül kapalıysa null
create or replace function public.ogr_yarismalarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('yarisma_istek') then return null; end if;
  return public.yarisma_ogrenci_bilgisi(v_ogr);
end $$;

-- Öğretmenin öğrenci görünümü (6.13), salt okunur
create or replace function public.ogt_ogrenci_yarismalar(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci_id is null or not coalesce(public.mesaj_ogretmeni_mi(p_ogrenci_id), false) then raise exception 'Bu öğrencinin sayfasını açamazsın.'; end if;
  if not public.modul_acik('yarisma_istek') then return null; end if;
  return public.yarisma_ogrenci_bilgisi(p_ogrenci_id);
end $$;

create or replace function public.ogr_yarisma_iste(p_token text, p_kod text, p_neden text, p_kiminle text, p_aile boolean default false, p_sinif int default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_s public.subeler;
  v_neden text := left(btrim(coalesce(p_neden, '')), 300);
  v_uy text;
  v_id uuid;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('yarisma_istek') then raise exception 'Yarışma istekleri şu an kapalı.'; end if;
  if p_kod is null or p_kod !~ '^[a-z0-9-]{2,60}$' then raise exception 'Yarışma bulunamadı.'; end if;
  if char_length(v_neden) < 3 then raise exception 'Neden katılmak istediğini kısaca yaz.'; end if;
  if p_kiminle is null or p_kiminle not in ('tek','arkadas','farketmez') then raise exception 'Kiminle katılmak istediğini seç.'; end if;
  if p_sinif is not null and p_sinif not between 1 and 12 then raise exception 'Okul sınıfını seç.'; end if;
  -- Aynı öğrencinin aynı anda gelen istekleri sıraya girer; 5 sınırı aşılmaz
  perform 1 from public.ogrenciler where id = v_ogr for update;
  select s.* into v_s from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = v_ogr;
  if v_s.ogretmen_id is null then raise exception 'Sınıfının henüz öğretmeni atanmamış.'; end if;
  if exists (select 1 from public.yarisma_takip where kisi = v_s.ogretmen_id and kod = p_kod and karar = 'gizle') then
    raise exception 'Bu yarışma şu an sınıfına açık değil.';
  end if;
  v_uy := public.ogr_mesaj_denetle(v_neden, false);
  if v_uy is not null then
    insert into public.mesaj_engelleri (sube_id, ogrenci_id, kanal, neden, metin) values (v_s.id, v_ogr, 'ogretmen', v_uy, v_neden);
    return jsonb_build_object('engellendi', true, 'hata', v_uy);
  end if;
  if (select count(*) from public.yarisma_istekleri where ogrenci_id = v_ogr and durum = 'bekliyor' and kod <> p_kod) >= 5 then
    raise exception 'Yanıt bekleyen 5 isteğin var. Önce onların yanıtını bekle ya da birinden vazgeç.';
  end if;
  -- Yeniden istenebilir: vazgeçilmişse ya da yanıtı 6 aydan eskiyse (yeni sezon)
  insert into public.yarisma_istekleri as i (ogrenci_id, kod, neden, kiminle, aile, sinif)
  values (v_ogr, p_kod, v_neden, p_kiminle, coalesce(p_aile, false), p_sinif::smallint)
  on conflict (ogrenci_id, kod) do update set neden = excluded.neden, kiminle = excluded.kiminle, aile = excluded.aile, sinif = excluded.sinif,
    durum = 'bekliyor', cevap = null, cevaplayan = null, cevap_zaman = null, olusturma = now()
   where i.durum = 'vazgecti' or (i.durum in ('onay','olmaz') and i.cevap_zaman < now() - interval '180 days')
  returning i.id into v_id;
  if v_id is null then raise exception 'Bu yarışma için zaten istek gönderdin.'; end if;
  return public.yarisma_ogrenci_bilgisi(v_ogr);
end $$;

create or replace function public.ogr_yarisma_vazgec(p_token text, p_kod text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  update public.yarisma_istekleri set durum = 'vazgecti' where ogrenci_id = v_ogr and kod = p_kod and durum = 'bekliyor';
  if not found then raise exception 'Bu istek yanıtlanmış. Vazgeçtiysen öğretmenine söyle.'; end if;
  return public.yarisma_ogrenci_bilgisi(v_ogr);
end $$;

-- ================================================================ PERSONEL
-- Yanıtlayabilir mi: şubenin öğretmeni ya da tam yetkili. Dışarı kapalı.
create or replace function public.yarisma_istek_yanitlar_mi(p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select public.sube_sahibi_mi(g.sube_id) or public.tam_yetkili() from public.ogrenciler g where g.id = p_ogr), false)
$$;

-- Son bir yılın istekleri. Modül kapalıysa null.
create or replace function public.ogt_yarisma_istekleri()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() or not public.modul_acik('yarisma_istek') then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'ogrenci_id', g.id, 'ad', public.ogrenci_adi(g), 'sube', s.ad, 'kurum', k.ad,
      'dogum_tarihi', g.dogum_tarihi, 'okul_sinifi', g.okul_sinifi, 'kod', i.kod, 'neden', i.neden, 'kiminle', i.kiminle, 'aile', i.aile, 'sinif', i.sinif,
      'durum', i.durum, 'cevap', i.cevap, 'zaman', i.olusturma, 'yanitlar', public.yarisma_istek_yanitlar_mi(g.id)) order by i.olusturma), '[]')
    from public.yarisma_istekleri i join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif join public.subeler s on s.id = g.sube_id
      left join public.kurumlar k on k.id = s.kurum_id
    where i.durum <> 'vazgecti' and i.olusturma > now() - interval '1 year' and public.yarisma_ogrencim_mi(g.id));
end $$;

-- Zil: yalnız kendi şubelerinden bekleyenler
create or replace function public.ogt_yarisma_istek_sayi()
returns integer language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() and public.modul_acik('yarisma_istek') then (select count(*)::int from public.yarisma_istekleri i
    join public.ogrenciler g on g.id = i.ogrenci_id and g.aktif join public.subeler s on s.id = g.sube_id
    where i.durum = 'bekliyor' and s.ogretmen_id = auth.uid()) else 0 end
$$;

-- p_ad: yarışmanın katalogdaki adı, öğrenciye giden mesajda geçer
create or replace function public.ogt_yarisma_istek_yanit(p_id uuid, p_durum text, p_cevap text default null, p_ad text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v public.yarisma_istekleri;
  v_sube uuid;
  v_cevap text := nullif(left(btrim(coalesce(p_cevap, '')), 300), '');
begin
  if p_durum is null or p_durum not in ('onay','olmaz') then raise exception 'Yanıt seçilmedi.'; end if;
  select * into v from public.yarisma_istekleri where id = p_id for update;
  if not found or not public.yarisma_istek_yanitlar_mi(v.ogrenci_id) then raise exception 'Bu isteği yalnız şubenin öğretmeni yanıtlar.'; end if;
  if v.durum = 'vazgecti' then raise exception 'Öğrenci bu istekten vazgeçti.'; end if;
  if v.durum = p_durum and v.cevap is not distinct from v_cevap then return true; end if;
  update public.yarisma_istekleri set durum = p_durum, cevap = v_cevap, cevaplayan = auth.uid(), cevap_zaman = now() where id = p_id;
  if public.modul_acik('mesaj') then
    select sube_id into v_sube from public.ogrenciler where id = v.ogrenci_id;
    insert into public.mesajlar (sube_id, ogrenci_id, ogretmen_id, yon, metin) values (v_sube, v.ogrenci_id, auth.uid(), 'ogt',
      'Yarışma isteğin' || coalesce(' (' || nullif(left(btrim(p_ad), 120), '') || ')', '') || ': ' ||
      case p_durum when 'onay' then 'Kabul edildi. Sıradaki adımı derste konuşalım.' else 'Bu sefer olmadı.' end || coalesce(' ' || v_cevap, ''));
  end if;
  return true;
end $$;

-- ================================================================ YETKİ
do $$
declare f text;
begin
  foreach f in array array['yarisma_ogrenci_bilgisi(uuid)','ogr_yarismalarim(text)','ogr_yarisma_iste(text,text,text,text,boolean,int)','ogr_yarisma_vazgec(text,text)',
    'ogt_ogrenci_yarismalar(uuid)','yarisma_istek_yanitlar_mi(uuid)','ogt_yarisma_istekleri()','ogt_yarisma_istek_sayi()','ogt_yarisma_istek_yanit(uuid,text,text,text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['ogr_yarismalarim(text)','ogr_yarisma_iste(text,text,text,text,boolean,int)','ogr_yarisma_vazgec(text,text)'] loop
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
  foreach f in array array['ogt_ogrenci_yarismalar(uuid)','ogt_yarisma_istekleri()','ogt_yarisma_istek_sayi()','ogt_yarisma_istek_yanit(uuid,text,text,text)'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

commit;
