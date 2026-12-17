-- 14 · Öğrenci–öğretmen mesajlaşması (dosya ekiyle) ve öğrenci girişinde kurum kilidi
--
-- 1) Kurum kilidi: öğrenci girişte kurumunu seçmek ZORUNDA. Sınıf kodu doğru olsa bile
--    seçilen kurum şubenin kurumu değilse liste açılmaz; ogr_giris de kurumu yeniden denetler.
-- 2) Mesajlaşma: öğrenci yalnızca kendi şubesinin öğretmeniyle yazışır; öğretmen yalnızca
--    kendi şubelerinin öğrencileriyle. Tablolara doğrudan erişim yok, her şey RPC ile.
--    Dosya: en çok 3 MB, izinli uzantılar, öğrenci günde en çok 10 dosya.
--    Sınır: öğrenci 10 dakikada en çok 20 mesaj. Modül "mesaj" panelden kapatılabilir.
-- KVKK: mesajlar yalnızca iki tarafça okunur; telefon, e-posta gibi bilgi istenmez.

-- ---------------------------------------------------------------- 1. KURUM KİLİDİ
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
  if p_kurum_id is null and exists (select 1 from public.kurumlar where aktif) then
    raise exception 'Önce kurumunu (Bilgi Evi ya da Çocuk Üniversitesi) seç.';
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
    -- Kodun başka kurumda olup olmadığını söylemiyoruz (kod tahmini zorlaşsın)
    raise exception 'Seçtiğin kurumda bu sınıf kodu yok. Kurumunu ve öğretmeninin verdiği sınıf kodunu kontrol et.';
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
      'id', v_sube.id, 'ad', v_sube.ad, 'sinif_kodu', v_sube.sinif_kodu,
      'kurum_ad', coalesce(v_sube.kurum_ad, ''),
      'ders_kod', v_sube.ders_kod, 'ders_ad', v_sube.ders_ad, 'ders_sinif', v_sube.ders_sinif,
      'guncel_no', v_sube.guncel_no, 'guncel_kod', v_sube.guncel_kod, 'guncel_baslik', v_sube.guncel_baslik),
    'ogrenciler', v_ogr);
end $$;

-- ogr_giris artık kurumu da ister; eski iki parametreli sürüm kalkar
drop function if exists public.ogr_giris(uuid, text);
create or replace function public.ogr_giris(p_ogrenci_id uuid, p_pin text, p_kurum_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr public.ogrenciler;
  v_kurum uuid;
  v_token text;
begin
  select * into v_ogr from public.ogrenciler where id = p_ogrenci_id and aktif = true;
  if v_ogr.id is null then
    raise exception 'Öğrenci kaydı bulunamadı.';
  end if;
  select kurum_id into v_kurum from public.subeler where id = v_ogr.sube_id;
  if exists (select 1 from public.kurumlar where aktif)
     and (p_kurum_id is null or v_kurum is distinct from p_kurum_id) then
    raise exception 'Seçtiğin kurum bu sınıfın kurumu değil. Kurumunu kontrol et.';
  end if;
  if v_ogr.pin <> btrim(coalesce(p_pin, '')) then
    raise exception 'PIN kodu hatalı. Öğretmeninin verdiği 4 haneli PIN kodunu kontrol et.';
  end if;

  delete from public.ogrenci_oturumlari where ogrenci_id = v_ogr.id and bitis <= now();
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.ogrenci_oturumlari (anahtar, ogrenci_id) values (v_token, v_ogr.id);
  return jsonb_build_object('token', v_token, 'profil', public.ogr_profil(v_token));
end $$;

revoke all on function public.ogr_sube_dogrula(text, uuid) from public;
revoke all on function public.ogr_giris(uuid, text, uuid) from public;
grant execute on function public.ogr_sube_dogrula(text, uuid), public.ogr_giris(uuid, text, uuid) to anon, authenticated;

-- ---------------------------------------------------------------- 2. MESAJ TABLOLARI
create table if not exists public.mesajlar (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  ogretmen_id uuid references public.profiller(id) on delete set null,  -- öğretmen yazdıysa yazan
  yon         text not null check (yon in ('ogr', 'ogt')),                -- ogr: öğrenciden, ogt: öğretmenden
  metin       text check (metin is null or char_length(metin) between 1 and 2000),
  dosya_ad    text check (dosya_ad is null or char_length(dosya_ad) <= 120),
  dosya_tur   text,
  dosya_boyut integer,
  okundu      timestamptz,
  olusturma   timestamptz not null default now(),
  check (metin is not null or dosya_ad is not null)
);
create index if not exists mesajlar_ogrenci_idx on public.mesajlar (ogrenci_id, olusturma);
create index if not exists mesajlar_sube_idx on public.mesajlar (sube_id, olusturma);

create table if not exists public.mesaj_dosya (
  mesaj_id   uuid primary key references public.mesajlar(id) on delete cascade,
  icerik_b64 text not null
);

-- Doğrudan okuma/yazma yok: yalnızca aşağıdaki RPC'ler
alter table public.mesajlar enable row level security;
alter table public.mesaj_dosya enable row level security;
revoke all on public.mesajlar, public.mesaj_dosya from anon, authenticated;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, aktif, baglanti, sira, yerlesik)
values ('mesaj', 'Öğrenci–öğretmen mesajları', 'Öğrenci portfolyodan kendi öğretmenine yazar ve dosya gönderir; öğretmen Sınıflarım > Mesajlar''dan yanıtlar.', 'ogretmen', null, true, null, 7, true)
on conflict (kod) do nothing;

-- ---------------------------------------------------------------- 3. ORTAK DENETİM
-- Dosya adı ve içeriği: uzantı listesi, 3 MB sınırı. Dönüş: uzantı (küçük harf)
create or replace function public.mesaj_dosya_denetle(p_ad text, p_b64 text)
returns text language plpgsql immutable set search_path = public as $$
declare
  v_uz text := lower(substring(coalesce(p_ad, '') from '\.([A-Za-z0-9]{1,5})$'));
begin
  if p_ad is null or p_b64 is null then return null; end if;
  if v_uz is null or v_uz not in ('pdf','png','jpg','jpeg','gif','webp','sb3','sb2','stl','txt','docx','pptx','xlsx') then
    raise exception 'Bu dosya türü gönderilemez. PDF, resim (png/jpg), Scratch (.sb3), .stl, Word, PowerPoint ya da Excel gönderebilirsin.';
  end if;
  if char_length(p_b64) > 4200000 then
    raise exception 'Dosya çok büyük. En çok 3 MB gönderebilirsin.';
  end if;
  return v_uz;
end $$;

create or replace function public.mesaj_satiri(m public.mesajlar)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('id', m.id, 'yon', m.yon, 'metin', m.metin,
    'dosya_ad', m.dosya_ad, 'dosya_tur', m.dosya_tur, 'dosya_boyut', m.dosya_boyut,
    'okundu', m.okundu, 'zaman', m.olusturma)
$$;

-- ---------------------------------------------------------------- 4. ÖĞRENCİ RPC'LERİ (token ile)
create or replace function public.ogr_mesajlar(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_sube public.subeler;
  v_liste jsonb;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select s.* into v_sube from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = v_ogr;
  update public.mesajlar set okundu = now() where ogrenci_id = v_ogr and yon = 'ogt' and okundu is null;
  select coalesce(jsonb_agg(public.mesaj_satiri(m) order by m.olusturma), '[]'::jsonb) into v_liste
    from (select * from public.mesajlar where ogrenci_id = v_ogr order by olusturma desc limit 200) m;
  return jsonb_build_object(
    'acik', public.modul_acik('mesaj') and v_sube.ogretmen_id is not null,
    'ogretmen_ad', (select ad_soyad from public.profiller where id = v_sube.ogretmen_id),
    'mesajlar', v_liste);
end $$;

create or replace function public.ogr_mesaj_okunmamis(p_token text)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.mesajlar
   where ogrenci_id = public.ogr_token_bul(p_token) and yon = 'ogt' and okundu is null
$$;

create or replace function public.ogr_mesaj_gonder(p_token text, p_metin text default null,
  p_dosya_b64 text default null, p_dosya_ad text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_sube public.subeler;
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_uz text;
  v_m public.mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('mesaj') then raise exception 'Mesajlaşma şu an kapalı.'; end if;
  select s.* into v_sube from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = v_ogr;
  if v_sube.ogretmen_id is null then raise exception 'Sınıfının henüz öğretmeni atanmamış.'; end if;
  if v_metin is null and p_dosya_b64 is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if (select count(*) from public.mesajlar where ogrenci_id = v_ogr and yon = 'ogr'
        and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  v_uz := public.mesaj_dosya_denetle(p_dosya_ad, p_dosya_b64);
  if v_uz is not null and (select count(*) from public.mesajlar where ogrenci_id = v_ogr and yon = 'ogr'
        and dosya_ad is not null and olusturma > now() - interval '1 day') >= 10 then
    raise exception 'Bugün en çok 10 dosya gönderebilirsin.';
  end if;
  insert into public.mesajlar (sube_id, ogrenci_id, yon, metin, dosya_ad, dosya_tur, dosya_boyut)
  values (v_sube.id, v_ogr, 'ogr', left(v_metin, 2000),
          case when v_uz is null then null else left(btrim(p_dosya_ad), 120) end, v_uz,
          case when v_uz is null then null else (char_length(p_dosya_b64) * 3 / 4) end)
  returning * into v_m;
  if v_uz is not null then
    insert into public.mesaj_dosya (mesaj_id, icerik_b64) values (v_m.id, p_dosya_b64);
  end if;
  return public.mesaj_satiri(v_m);
end $$;

create or replace function public.ogr_mesaj_dosya(p_token text, p_mesaj_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v jsonb;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select jsonb_build_object('ad', m.dosya_ad, 'tur', m.dosya_tur, 'b64', d.icerik_b64) into v
    from public.mesajlar m join public.mesaj_dosya d on d.mesaj_id = m.id
   where m.id = p_mesaj_id and m.ogrenci_id = v_ogr;
  if v is null then raise exception 'Dosya bulunamadı.'; end if;
  return v;
end $$;

-- ---------------------------------------------------------------- 5. ÖĞRETMEN RPC'LERİ (girişli)
-- Öğretmen yalnızca kendi şubesinin öğrencisine yazar/okur
create or replace function public.mesaj_ogretmeni_mi(p_ogrenci uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.ogrenciler g join public.subeler s on s.id = g.sube_id
     where g.id = p_ogrenci and s.ogretmen_id = auth.uid())
$$;

create or replace function public.ogt_mesaj_ozet()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x->>'son_zaman' desc nulls last), '[]'::jsonb) from (
    select jsonb_build_object(
      'ogrenci_id', g.id, 'etiket', g.etiket,
      'ad', coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket),
      'sube_id', s.id, 'sube_ad', s.ad,
      'son_metin', (select coalesce(m.metin, '📎 ' || m.dosya_ad) from public.mesajlar m where m.ogrenci_id = g.id order by m.olusturma desc limit 1),
      'son_yon', (select m.yon from public.mesajlar m where m.ogrenci_id = g.id order by m.olusturma desc limit 1),
      'son_zaman', (select max(m.olusturma) from public.mesajlar m where m.ogrenci_id = g.id),
      'okunmamis', (select count(*) from public.mesajlar m where m.ogrenci_id = g.id and m.yon = 'ogr' and m.okundu is null)
    ) x
      from public.ogrenciler g join public.subeler s on s.id = g.sube_id
     where s.ogretmen_id = auth.uid() and public.aktif_mi() and g.aktif
  ) t
$$;

create or replace function public.ogt_mesajlar(p_ogrenci_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if not public.mesaj_ogretmeni_mi(p_ogrenci_id) then raise exception 'Bu öğrencinin mesajlarını göremezsin.'; end if;
  update public.mesajlar set okundu = now() where ogrenci_id = p_ogrenci_id and yon = 'ogr' and okundu is null;
  select coalesce(jsonb_agg(public.mesaj_satiri(m) order by m.olusturma), '[]'::jsonb) into v
    from (select * from public.mesajlar where ogrenci_id = p_ogrenci_id order by olusturma desc limit 200) m;
  return v;
end $$;

create or replace function public.ogt_mesaj_gonder(p_ogrenci_id uuid, p_metin text default null,
  p_dosya_b64 text default null, p_dosya_ad text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_uz text;
  v_m public.mesajlar;
begin
  if not public.mesaj_ogretmeni_mi(p_ogrenci_id) then raise exception 'Bu öğrenciye yazamazsın.'; end if;
  if not public.modul_acik('mesaj') then raise exception 'Mesajlaşma şu an kapalı.'; end if;
  if v_metin is null and p_dosya_b64 is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  v_uz := public.mesaj_dosya_denetle(p_dosya_ad, p_dosya_b64);
  insert into public.mesajlar (sube_id, ogrenci_id, ogretmen_id, yon, metin, dosya_ad, dosya_tur, dosya_boyut)
  select g.sube_id, g.id, auth.uid(), 'ogt', left(v_metin, 2000),
         case when v_uz is null then null else left(btrim(p_dosya_ad), 120) end, v_uz,
         case when v_uz is null then null else (char_length(p_dosya_b64) * 3 / 4) end
    from public.ogrenciler g where g.id = p_ogrenci_id
  returning * into v_m;
  if v_uz is not null then
    insert into public.mesaj_dosya (mesaj_id, icerik_b64) values (v_m.id, p_dosya_b64);
  end if;
  return public.mesaj_satiri(v_m);
end $$;

create or replace function public.ogt_mesaj_dosya(p_mesaj_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v jsonb; v_ogr uuid;
begin
  select ogrenci_id into v_ogr from public.mesajlar where id = p_mesaj_id;
  if v_ogr is null or not public.mesaj_ogretmeni_mi(v_ogr) then raise exception 'Dosya bulunamadı.'; end if;
  select jsonb_build_object('ad', m.dosya_ad, 'tur', m.dosya_tur, 'b64', d.icerik_b64) into v
    from public.mesajlar m join public.mesaj_dosya d on d.mesaj_id = m.id where m.id = p_mesaj_id;
  return v;
end $$;

-- ---------------------------------------------------------------- 6. YETKİLER
revoke all on function public.mesaj_dosya_denetle(text, text), public.mesaj_satiri(public.mesajlar),
  public.ogr_mesajlar(text), public.ogr_mesaj_okunmamis(text), public.ogr_mesaj_gonder(text, text, text, text),
  public.ogr_mesaj_dosya(text, uuid), public.mesaj_ogretmeni_mi(uuid), public.ogt_mesaj_ozet(),
  public.ogt_mesajlar(uuid), public.ogt_mesaj_gonder(uuid, text, text, text), public.ogt_mesaj_dosya(uuid) from public, anon;
grant execute on function public.ogr_mesajlar(text), public.ogr_mesaj_okunmamis(text),
  public.ogr_mesaj_gonder(text, text, text, text), public.ogr_mesaj_dosya(text, uuid) to anon, authenticated;
grant execute on function public.ogt_mesaj_ozet(), public.ogt_mesajlar(uuid),
  public.ogt_mesaj_gonder(uuid, text, text, text), public.ogt_mesaj_dosya(uuid) to authenticated;
