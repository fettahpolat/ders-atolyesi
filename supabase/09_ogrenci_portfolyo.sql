-- =====================================================================
-- Ders Atölyesi · 09: Öğrenci Profili, Portfolyo ve Otomatik Giriş Yoklaması
-- 08_sunumlar.sql'den sonra çalıştırılır. Tekrar çalıştırılabilir (idempotent).
--
-- KVKK ve Güvenlik Tasarımı:
--   * Öğrencilerin e-posta hesabı yoktur; siteye "Kurum > Sınıf Kodu >
--     Ad + Soyad Baş Harfi (örn. Ahmet Y.) > 4 Haneli PIN" ile girerler.
--   * anon rolünün ogrenciler, subeler, yoklamalar, ogrenci_projeleri ve
--     ogrenci_oturumlari tablolarına doğrudan erişimi YOKTUR.
--   * Öğrenci işlemleri yalnızca SECURITY DEFINER RPC'ler üzerinden,
--     sınıf kodu + PIN + oturum anahtarı doğrulanarak yapılır.
--   * Öğretmenler kendi şubelerinin sınıf kodunu, PIN'lerini, öğrenci
--     projelerini ve giriş yoklamalarını mevcut yetki/RLS kurallarıyla görür.
-- =====================================================================

-- ---------------------------------------------------------------- 1. ŞUBE SINIF KODU
alter table public.subeler add column if not exists sinif_kodu text;

create or replace function public.sinif_kodu_uret()
returns text language plpgsql security definer set search_path = public as $$
declare
  alfabe text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  kod text;
  i int;
  deneme int := 0;
begin
  loop
    kod := '';
    for i in 1..6 loop
      kod := kod || substr(alfabe, 1 + floor(random() * length(alfabe))::int, 1);
    end loop;
    exit when not exists (select 1 from public.subeler where upper(sinif_kodu) = kod);
    deneme := deneme + 1;
    if deneme > 50 then
      kod := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      exit;
    end if;
  end loop;
  return kod;
end $$;

update public.subeler set sinif_kodu = public.sinif_kodu_uret() where sinif_kodu is null or btrim(sinif_kodu) = '';

alter table public.subeler alter column sinif_kodu set not null;
alter table public.subeler alter column sinif_kodu set default public.sinif_kodu_uret();

do $$ begin
  alter table public.subeler add constraint subeler_sinif_kodu_kontrol
    check (sinif_kodu ~ '^[A-Z0-9]{4,10}$');
exception when duplicate_object then null; end $$;

create unique index if not exists subeler_sinif_kodu_uniq on public.subeler (upper(sinif_kodu));

create or replace function public.sube_sinif_kodu_hazirla()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sinif_kodu is null or btrim(new.sinif_kodu) = '' then
    new.sinif_kodu := public.sinif_kodu_uret();
  else
    new.sinif_kodu := upper(btrim(new.sinif_kodu));
  end if;
  return new;
end $$;

drop trigger if exists sube_sinif_kodu_tg on public.subeler;
create trigger sube_sinif_kodu_tg
before insert or update of sinif_kodu on public.subeler
for each row execute function public.sube_sinif_kodu_hazirla();

-- ---------------------------------------------------------------- 2. ÖĞRENCİ GÖRÜNEN AD & 4 HANELİ PIN
-- KVKK uyumlu görünen ad: Ad ve soyadın baş harfi (ör. "Ahmet Y."), isteğe bağlı.
alter table public.ogrenciler add column if not exists gorunen_ad text;
alter table public.ogrenciler add column if not exists pin text;

update public.ogrenciler
   set pin = lpad(((floor(random() * 9000))::int + 1000)::text, 4, '0')
 where pin is null or pin !~ '^[0-9]{4}$';

alter table public.ogrenciler alter column pin set not null;
alter table public.ogrenciler alter column pin set default lpad(((floor(random() * 9000))::int + 1000)::text, 4, '0');

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_gorunen_ad_kontrol
    check (gorunen_ad is null or (char_length(btrim(gorunen_ad)) between 2 and 24));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_pin_kontrol
    check (pin ~ '^[0-9]{4}$');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- 3. ÖĞRENCİ OTURUMLARI (GİZLİ TOKEN TABLOSU)
create table if not exists public.ogrenci_oturumlari (
  anahtar    text primary key,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  olusturma  timestamptz not null default now(),
  bitis      timestamptz not null default (now() + interval '14 days')
);

create index if not exists ogrenci_oturumlari_ogr_idx on public.ogrenci_oturumlari (ogrenci_id);

revoke all on public.ogrenci_oturumlari from public, anon, authenticated;
alter table public.ogrenci_oturumlari enable row level security;

-- ---------------------------------------------------------------- 4. ÖĞRENCİ GİRİŞ YOKLAMASI (OTOMATİK CHECK-IN)
create table if not exists public.ogrenci_giris_yoklama (
  id           uuid primary key default gen_random_uuid(),
  sube_id      uuid not null references public.subeler(id) on delete cascade,
  ogrenci_id   uuid not null references public.ogrenciler(id) on delete cascade,
  tarih        date not null default ((now() at time zone 'Europe/Istanbul')::date),
  oturum_id    uuid references public.oturumlar(id) on delete set null,
  giris_zamani timestamptz not null default now(),
  onaylandi    boolean not null default false,
  unique (sube_id, ogrenci_id, tarih)
);

create index if not exists ogrenci_giris_sube_tarih_idx on public.ogrenci_giris_yoklama (sube_id, tarih);

revoke all on public.ogrenci_giris_yoklama from public, anon, authenticated;
grant select, update, delete on public.ogrenci_giris_yoklama to authenticated;
alter table public.ogrenci_giris_yoklama enable row level security;

drop policy if exists ogy_oku on public.ogrenci_giris_yoklama;
create policy ogy_oku on public.ogrenci_giris_yoklama for select to authenticated
  using (public.subeyi_gorur_mu(sube_id));

drop policy if exists ogy_yaz on public.ogrenci_giris_yoklama;
create policy ogy_yaz on public.ogrenci_giris_yoklama for update to authenticated
  using (public.subede_yetkim('yoklama_al', sube_id))
  with check (public.subede_yetkim('yoklama_al', sube_id));

drop policy if exists ogy_sil on public.ogrenci_giris_yoklama;
create policy ogy_sil on public.ogrenci_giris_yoklama for delete to authenticated
  using (public.subede_yetkim('yoklama_al', sube_id));

-- ---------------------------------------------------------------- 5. ÖĞRENCİ PORTFOLYO PROJELERİ
create table if not exists public.ogrenci_projeleri (
  id                   uuid primary key default gen_random_uuid(),
  ogrenci_id           uuid not null references public.ogrenciler(id) on delete cascade,
  sube_id              uuid not null references public.subeler(id) on delete cascade,
  oturum_id            uuid references public.oturumlar(id) on delete set null,
  baslik               text not null check (char_length(btrim(baslik)) between 2 and 120),
  dosya_adi            text,
  tur                  text not null default 'sb3' check (tur in ('sb3','stl','tinkercad','diger')),
  boyut                int  not null default 0 check (boyut between 0 and 4194304),
  ozet                 jsonb not null default '{}'::jsonb,
  link                 text check (link is null or char_length(link) <= 400),
  seviye               smallint check (seviye between 1 and 3),
  ogretmen_notu        text check (ogretmen_notu is null or char_length(ogretmen_notu) <= 500),
  rozet                text check (rozet is null or char_length(rozet) <= 40),
  degerlendiren        uuid references public.profiller(id) on delete set null,
  degerlendirme_tarihi timestamptz,
  olusturma            timestamptz not null default now(),
  guncelleme           timestamptz not null default now()
);

create index if not exists ogrenci_projeleri_sube_idx on public.ogrenci_projeleri (sube_id, olusturma desc);
create index if not exists ogrenci_projeleri_ogr_idx on public.ogrenci_projeleri (ogrenci_id, olusturma desc);

create table if not exists public.ogrenci_proje_dosya (
  proje_id   uuid primary key references public.ogrenci_projeleri(id) on delete cascade,
  icerik_b64 text not null check (char_length(icerik_b64) <= 5600000)
);

revoke all on public.ogrenci_projeleri, public.ogrenci_proje_dosya from public, anon, authenticated;
grant select, update, delete on public.ogrenci_projeleri to authenticated;
grant select on public.ogrenci_proje_dosya to authenticated;

alter table public.ogrenci_projeleri enable row level security;
alter table public.ogrenci_proje_dosya enable row level security;

drop policy if exists op_oku on public.ogrenci_projeleri;
create policy op_oku on public.ogrenci_projeleri for select to authenticated
  using (public.subeyi_gorur_mu(sube_id));

drop policy if exists op_guncelle on public.ogrenci_projeleri;
create policy op_guncelle on public.ogrenci_projeleri for update to authenticated
  using (public.subede_yetkim('kazanim_gir', sube_id))
  with check (public.subede_yetkim('kazanim_gir', sube_id));

drop policy if exists op_sil on public.ogrenci_projeleri;
create policy op_sil on public.ogrenci_projeleri for delete to authenticated
  using (public.subede_yetkim('sinif_yonet', sube_id));

drop policy if exists opd_oku on public.ogrenci_proje_dosya;
create policy opd_oku on public.ogrenci_proje_dosya for select to authenticated
  using (exists (
    select 1 from public.ogrenci_projeleri p
    where p.id = proje_id and public.subeyi_gorur_mu(p.sube_id)));

-- ---------------------------------------------------------------- 6. YARDIMCI TOKEN DOĞRULAMA
create or replace function public.ogr_token_bul(p_token text)
returns uuid language sql stable security definer set search_path = public as $$
  select o.ogrenci_id
    from public.ogrenci_oturumlari o
    join public.ogrenciler g on g.id = o.ogrenci_id
   where o.anahtar = p_token
     and o.bitis > now()
     and g.aktif = true
   limit 1
$$;

-- ---------------------------------------------------------------- 7. ÖĞRENCİ RPC'LERİ (anon + authenticated)

-- Aktif kurumlar listesi (Bilgi Evi / Okul seçimi için)
create or replace function public.ogr_kurumlar()
returns table (id uuid, ad text)
language sql stable security definer set search_path = public as $$
  select k.id, k.ad
    from public.kurumlar k
   where k.aktif = true
   order by k.ad
$$;

-- Sınıf kodu doğrulama: kodu bilen öğrenciye yalnızca o şubenin aktif öğrenci listesini döner (PIN DÖNMEZ)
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
    'gorunen_ad', coalesce(nullif(btrim(g.gorunen_ad), ''), g.etiket)
  ) order by coalesce(nullif(btrim(g.gorunen_ad), ''), g.etiket), g.etiket), '[]'::jsonb)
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

-- Öğrenci profil verisi + otomatik günlük giriş kaydı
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

  select g.id, g.sube_id, g.etiket, coalesce(nullif(btrim(g.gorunen_ad), ''), g.etiket) as ad,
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

  -- Bugün derse giriş yaptıysa check-in kaydını oluştur/güncelle
  insert into public.ogrenci_giris_yoklama (sube_id, ogrenci_id, tarih, oturum_id, giris_zamani)
  values (v_ogr.sube_id, v_ogr.id, v_bugun, v_ogr.guncel_oturum_id, now())
  on conflict (sube_id, ogrenci_id, tarih) do update
    set giris_zamani = now(),
        oturum_id = coalesce(excluded.oturum_id, public.ogrenci_giris_yoklama.oturum_id);

  -- Yoklama özeti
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

  -- Konu kazanımları + oturum bazlı proje sayıları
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

  -- Öğrencinin portfolyo projeleri (ağır dosya verisi hariç)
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
      'gorunen_ad', v_ogr.ad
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

-- Öğrenci PIN ile giriş yap: oturum anahtarı üretir ve profili döner
create or replace function public.ogr_giris(p_ogrenci_id uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr public.ogrenciler;
  v_token text;
begin
  select * into v_ogr from public.ogrenciler where id = p_ogrenci_id and aktif = true;
  if v_ogr.id is null then
    raise exception 'Öğrenci kaydı bulunamadı.';
  end if;
  if v_ogr.pin <> btrim(coalesce(p_pin, '')) then
    raise exception 'PIN kodu hatalı. Öğretmeninin verdiği 4 haneli PIN kodunu kontrol et.';
  end if;

  -- Süresi dolmuş oturumları temizle
  delete from public.ogrenci_oturumlari where ogrenci_id = v_ogr.id and bitis <= now();

  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.ogrenci_oturumlari (anahtar, ogrenci_id) values (v_token, v_ogr.id);

  return jsonb_build_object(
    'token', v_token,
    'profil', public.ogr_profil(v_token)
  );
end $$;

-- Öğrenci çıkış (oturumu sil)
create or replace function public.ogr_cikis(p_token text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.ogrenci_oturumlari where anahtar = p_token;
end $$;

-- Öğrenci proje yükle / güncelle (.sb3, .stl veya Tinkercad linki)
create or replace function public.ogr_proje_kaydet(
  p_token text,
  p_oturum_kod text,
  p_baslik text,
  p_dosya_adi text,
  p_tur text,
  p_boyut int,
  p_ozet jsonb,
  p_icerik_b64 text,
  p_link text default null,
  p_proje_id uuid default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_sube_id uuid;
  v_ders_id uuid;
  v_oturum_id uuid := null;
  v_pid uuid;
  v_sayi int;
  v_baslik text := btrim(coalesce(p_baslik, ''));
  v_tur text := coalesce(nullif(btrim(p_tur), ''), 'sb3');
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select g.sube_id, s.ders_id into v_sube_id, v_ders_id
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id
   where g.id = v_ogr_id;

  if char_length(v_baslik) < 2 or char_length(v_baslik) > 120 then
    raise exception 'Proje başlığı 2 ile 120 karakter arasında olmalıdır.';
  end if;
  if v_tur not in ('sb3','stl','tinkercad','diger') then
    raise exception 'Desteklenmeyen proje türü.';
  end if;
  if coalesce(p_boyut, 0) > 4194304 or char_length(coalesce(p_icerik_b64, '')) > 5600000 then
    raise exception 'Dosya boyutu en çok 4 MB olabilir.';
  end if;
  if v_tur <> 'tinkercad' and (p_icerik_b64 is null or char_length(p_icerik_b64) < 8) then
    raise exception 'Yüklenecek dosya boş görünüyor.';
  end if;
  if v_tur = 'tinkercad' and (p_link is null or btrim(p_link) = '') then
    raise exception 'Tinkercad proje bağlantısı gerekli.';
  end if;

  if p_oturum_kod is not null and btrim(p_oturum_kod) <> '' then
    select id into v_oturum_id from public.oturumlar where kod = btrim(p_oturum_kod) and ders_id = v_ders_id limit 1;
  end if;

  if p_proje_id is not null then
    update public.ogrenci_projeleri
       set oturum_id = coalesce(v_oturum_id, oturum_id),
           baslik = v_baslik,
           dosya_adi = coalesce(nullif(btrim(p_dosya_adi), ''), dosya_adi),
           tur = v_tur,
           boyut = coalesce(p_boyut, 0),
           ozet = coalesce(p_ozet, '{}'::jsonb),
           link = nullif(btrim(coalesce(p_link, '')), ''),
           guncelleme = now()
     where id = p_proje_id and ogrenci_id = v_ogr_id
    returning id into v_pid;

    if v_pid is null then
      raise exception 'Güncellenecek proje bulunamadı.';
    end if;
  else
    select count(*)::int into v_sayi from public.ogrenci_projeleri where ogrenci_id = v_ogr_id;
    if v_sayi >= 60 then
      raise exception 'Portfolyonda en fazla 60 proje saklayabilirsin. Eski bir projeyi silip tekrar dene.';
    end if;

    insert into public.ogrenci_projeleri (ogrenci_id, sube_id, oturum_id, baslik, dosya_adi, tur, boyut, ozet, link)
    values (v_ogr_id, v_sube_id, v_oturum_id, v_baslik, nullif(btrim(coalesce(p_dosya_adi, '')), ''),
            v_tur, coalesce(p_boyut, 0), coalesce(p_ozet, '{}'::jsonb), nullif(btrim(coalesce(p_link, '')), ''))
    returning id into v_pid;
  end if;

  if p_icerik_b64 is not null and char_length(p_icerik_b64) >= 8 then
    insert into public.ogrenci_proje_dosya (proje_id, icerik_b64)
    values (v_pid, p_icerik_b64)
    on conflict (proje_id) do update set icerik_b64 = excluded.icerik_b64;
  end if;

  return jsonb_build_object('id', v_pid, 'ok', true);
end $$;

-- Öğrenci kendi projesini indirir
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
   where p.id = p_proje_id and p.ogrenci_id = v_ogr_id;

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

-- Öğrenci kendi projesini siler
create or replace function public.ogr_proje_sil(p_token text, p_proje_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz.';
  end if;
  delete from public.ogrenci_projeleri where id = p_proje_id and ogrenci_id = v_ogr_id;
end $$;

-- ---------------------------------------------------------------- 8. ÖĞRETMEN RPC'LERİ (authenticated)

-- Öğretmen sınıf kodunu yeniler veya özel kod atar
create or replace function public.sube_sinif_kodu_guncelle(p_sube_id uuid, p_yeni_kod text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_kod text;
begin
  if not public.subede_yetkim('sinif_yonet', p_sube_id) then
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

-- Öğretmen öğrenci projesini değerlendirir (seviye 1-3 + not + rozet) ve oturum kazanımını otomatik eşitler
create or replace function public.ogretmen_proje_degerlendir(
  p_proje_id uuid,
  p_seviye smallint,
  p_not text default null,
  p_rozet text default null
) returns void language plpgsql security definer set search_path = public as $$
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

  update public.ogrenci_projeleri
     set seviye = p_seviye,
         ogretmen_notu = left(nullif(btrim(coalesce(p_not, '')), ''), 500),
         rozet = left(nullif(btrim(coalesce(p_rozet, '')), ''), 40),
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
  end if;
end $$;

-- ---------------------------------------------------------------- 9. İŞLEV İZİNLERİ
revoke execute on function
  public.sinif_kodu_uret(),
  public.ogr_token_bul(text),
  public.ogr_kurumlar(),
  public.ogr_sube_dogrula(text, uuid),
  public.ogr_giris(uuid, text),
  public.ogr_cikis(text),
  public.ogr_profil(text),
  public.ogr_proje_kaydet(text, text, text, text, text, int, jsonb, text, text, uuid),
  public.ogr_proje_indir(text, uuid),
  public.ogr_proje_sil(text, uuid),
  public.sube_sinif_kodu_guncelle(uuid, text),
  public.ogretmen_proje_degerlendir(uuid, smallint, text, text)
from public, anon, authenticated;

grant execute on function
  public.ogr_kurumlar(),
  public.ogr_sube_dogrula(text, uuid),
  public.ogr_giris(uuid, text),
  public.ogr_cikis(text),
  public.ogr_profil(text),
  public.ogr_proje_kaydet(text, text, text, text, text, int, jsonb, text, text, uuid),
  public.ogr_proje_indir(text, uuid),
  public.ogr_proje_sil(text, uuid)
to anon, authenticated;

grant execute on function
  public.sinif_kodu_uret(),
  public.sube_sinif_kodu_guncelle(uuid, text),
  public.ogretmen_proje_degerlendir(uuid, smallint, text, text)
to authenticated;
