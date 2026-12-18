-- 16 · Tanıtım anasayfası (girişsiz ziyaretçinin gördüğü index.html)
--
-- Zümre başkanı (ya da tanitim_yonet yetkisi olan) panelden anasayfanın bölümlerini
-- yönetir: karşılama, tanıtım videosu, görseller, başarılar, verilen dersler, duyurular.
-- Her bölüm açılıp kapatılabilir ve sıralanabilir; bölümlerin içindeki öğeler eklenip silinir.
-- Herkes (anon dahil) yalnız açık bölümleri ve açık öğeleri okur.
-- Görsel ve video dosyaları herkese açık 'tanitim' kovasında durur (dosya başına en çok 50 MB).
-- Tekrar çalıştırılabilir; hiçbir şey silmez.

-- ---------------------------------------------------------------- YETKİ
insert into public.yetkiler (kod, ad, aciklama, grup, sira, yerlesik) values
  ('tanitim_yonet', 'Tanıtım anasayfasını yönetir',
   'Girişsiz ziyaretçinin gördüğü anasayfanın bölümlerini açar, kapatır; video, görsel, başarı ve duyuru ekler.',
   'yonetim', 173, true)
on conflict (kod) do nothing;

update public.unvanlar u set yetkiler = (select array_agg(y.kod order by y.sira) from public.yetkiler y
   where y.kod = any(u.yetkiler || array['tanitim_yonet']))
 where u.kod = 'zumre_baskani';
-- Tam yetkili (yetki_yonet) kişiler yeni yetkiyi de alır.
update public.profiller p set yetkiler = (select array_agg(y.kod order by y.sira) from public.yetkiler y
   where y.kod = any(p.yetkiler || array['tanitim_yonet']))
 where 'yetki_yonet' = any(p.yetkiler) and not ('tanitim_yonet' = any(p.yetkiler));
-- Zümre paneli bu yetkiyle de açılır.
update public.paneller set yetkiler = array_append(yetkiler, 'tanitim_yonet')
 where kod = 'zumre' and not ('tanitim_yonet' = any(yetkiler));

create or replace function public.tanitim_yoneticisi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.tam_yetkili() or public.yetkim('tanitim_yonet'));
$$;
revoke all on function public.tanitim_yoneticisi() from public;
-- anon da çağırabilmeli: okuma kuralı içinde geçiyor (girişsiz ziyaretçiye her zaman false döner).
grant execute on function public.tanitim_yoneticisi() to anon, authenticated;

-- ---------------------------------------------------------------- BÖLÜMLER
create table if not exists public.tanitim_bolumleri (
  kod         text primary key check (kod in ('karsilama','video','gorseller','basarilar','dersler','duyurular')),
  ad          text not null check (char_length(btrim(ad)) between 2 and 40),
  aktif       boolean not null default false,
  sira        int not null default 100,
  baslik      text check (baslik is null or char_length(baslik) <= 120),
  metin       text check (metin is null or char_length(metin) <= 2000),
  ayar        jsonb not null default '{}'::jsonb check (jsonb_typeof(ayar) = 'object' and octet_length(ayar::text) <= 4000),
  guncelleyen uuid references auth.users(id) on delete set null,
  guncellendi timestamptz not null default now()
);

insert into public.tanitim_bolumleri (kod, ad, aktif, sira, baslik, metin) values
  ('karsilama', 'Karşılama',          true,  10, 'Ders Atölyesi',
   'Küçükçekmece Belediyesi bilgisayar atölyelerinde verilen derslerin sunumları, etkinlikleri ve öğrenci çalışmaları.'),
  ('video',     'Tanıtım videosu',    false, 20, 'Atölyemizi tanıyın', null),
  ('gorseller', 'Görseller',          false, 30, 'Atölyeden kareler', null),
  ('basarilar', 'Başarılar',          false, 40, 'Başarılarımız', null),
  ('dersler',   'Verilen dersler',    true,  50, 'Verilen dersler', null),
  ('duyurular', 'Duyurular',          false, 60, 'Duyurular', null)
on conflict (kod) do nothing;

-- ---------------------------------------------------------------- ÖĞELER
create table if not exists public.tanitim_ogeleri (
  id         uuid primary key default gen_random_uuid(),
  bolum      text not null references public.tanitim_bolumleri(kod) on delete cascade
             check (bolum in ('gorseller','basarilar','duyurular')),
  baslik     text not null check (char_length(btrim(baslik)) between 1 and 120),
  metin      text check (metin is null or char_length(metin) <= 1000),
  tarih      date,
  gorsel     text check (gorsel is null or gorsel ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'),
  baglanti   text check (baglanti is null or baglanti ~ '^https://[^\s"<>]{3,500}$'),
  sira       int not null default 100,
  aktif      boolean not null default true,
  ekleyen    uuid references auth.users(id) on delete set null default auth.uid(),
  olusturma  timestamptz not null default now()
);
create index if not exists tanitim_ogeleri_bolum on public.tanitim_ogeleri (bolum, sira);

-- Bölümün ayarı yalnız bilinen anahtarları taşır (video: kaynak/yol/url; dersler: gizli kod listesi).
create or replace function public.tanitim_bolum_denetle() returns trigger
language plpgsql set search_path = public as $$
declare k text;
begin
  for k in select jsonb_object_keys(new.ayar) loop
    if k not in ('kaynak','yol','url','gizli') then raise exception 'Bilinmeyen ayar: %', k; end if;
  end loop;
  if new.ayar ? 'kaynak' and new.ayar->>'kaynak' not in ('dosya','youtube') then raise exception 'Video kaynağı dosya ya da youtube olmalı'; end if;
  if new.ayar ? 'yol' and coalesce(new.ayar->>'yol','') !~ '^([0-9a-f-]{36}\.(mp4|webm))?$' then raise exception 'Geçersiz video dosyası'; end if;
  if new.ayar ? 'url' and coalesce(new.ayar->>'url','') !~ '^(https://(www\.)?(youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/)[A-Za-z0-9_-]{6,20}[^\s"<>]*)?$' then
    raise exception 'YouTube bağlantısı geçersiz'; end if;
  if new.ayar ? 'gizli' and jsonb_typeof(new.ayar->'gizli') <> 'array' then raise exception 'gizli bir liste olmalı'; end if;
  new.kod := old.kod;  -- kod değişmez
  new.guncelleyen := auth.uid();
  new.guncellendi := now();
  return new;
end $$;
drop trigger if exists tanitim_bolum_denetle on public.tanitim_bolumleri;
create trigger tanitim_bolum_denetle before update on public.tanitim_bolumleri
  for each row execute function public.tanitim_bolum_denetle();

-- İşlem kaydı
create or replace function public.tanitim_kaydet() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'tanitim_bolumleri' then
    perform public.kayit_ekle('tanitim_bolum', new.kod, jsonb_build_object('aktif', new.aktif, 'sira', new.sira));
  elsif tg_op = 'DELETE' then
    perform public.kayit_ekle('tanitim_oge_sil', old.id::text, jsonb_build_object('bolum', old.bolum, 'baslik', old.baslik));
    return old;
  else
    perform public.kayit_ekle('tanitim_oge', new.id::text, jsonb_build_object('bolum', new.bolum, 'baslik', new.baslik, 'aktif', new.aktif));
  end if;
  return new;
end $$;
revoke all on function public.tanitim_kaydet() from public, anon, authenticated;
drop trigger if exists tanitim_bolum_kayit on public.tanitim_bolumleri;
create trigger tanitim_bolum_kayit after update on public.tanitim_bolumleri
  for each row execute function public.tanitim_kaydet();
drop trigger if exists tanitim_oge_kayit on public.tanitim_ogeleri;
create trigger tanitim_oge_kayit after insert or update or delete on public.tanitim_ogeleri
  for each row execute function public.tanitim_kaydet();

-- ---------------------------------------------------------------- RLS
alter table public.tanitim_bolumleri enable row level security;
alter table public.tanitim_ogeleri enable row level security;
revoke all on public.tanitim_bolumleri, public.tanitim_ogeleri from public, anon, authenticated;
grant select on public.tanitim_bolumleri, public.tanitim_ogeleri to anon, authenticated;
grant update (aktif, sira, baslik, metin, ayar) on public.tanitim_bolumleri to authenticated;
grant insert (bolum, baslik, metin, tarih, gorsel, baglanti, sira, aktif),
      update (baslik, metin, tarih, gorsel, baglanti, sira, aktif), delete
   on public.tanitim_ogeleri to authenticated;

drop policy if exists tanitim_bolum_oku on public.tanitim_bolumleri;
create policy tanitim_bolum_oku on public.tanitim_bolumleri for select to anon, authenticated
  using (aktif or (auth.uid() is not null and public.tanitim_yoneticisi()));
drop policy if exists tanitim_bolum_yaz on public.tanitim_bolumleri;
create policy tanitim_bolum_yaz on public.tanitim_bolumleri for update to authenticated
  using (public.tanitim_yoneticisi()) with check (public.tanitim_yoneticisi());

drop policy if exists tanitim_oge_oku on public.tanitim_ogeleri;
create policy tanitim_oge_oku on public.tanitim_ogeleri for select to anon, authenticated
  using ((aktif and exists (select 1 from public.tanitim_bolumleri b where b.kod = bolum and b.aktif))
         or (auth.uid() is not null and public.tanitim_yoneticisi()));
drop policy if exists tanitim_oge_ekle on public.tanitim_ogeleri;
create policy tanitim_oge_ekle on public.tanitim_ogeleri for insert to authenticated
  with check (public.tanitim_yoneticisi());
drop policy if exists tanitim_oge_degistir on public.tanitim_ogeleri;
create policy tanitim_oge_degistir on public.tanitim_ogeleri for update to authenticated
  using (public.tanitim_yoneticisi()) with check (public.tanitim_yoneticisi());
drop policy if exists tanitim_oge_sil on public.tanitim_ogeleri;
create policy tanitim_oge_sil on public.tanitim_ogeleri for delete to authenticated
  using (public.tanitim_yoneticisi());

-- ---------------------------------------------------------------- DOSYA KOVASI
-- Herkese açık kova (anasayfada gösterilir); yalnız görsel ve video; dosya başına en çok 50 MB.
-- Dosya adı rastgele uuid; klasör yok.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tanitim', 'tanitim', true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm'];

drop policy if exists tanitim_dosya_yukle on storage.objects;
create policy tanitim_dosya_yukle on storage.objects for insert to authenticated
  with check (bucket_id = 'tanitim' and public.tanitim_yoneticisi()
    and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp|mp4|webm)$');
drop policy if exists tanitim_dosya_sil on storage.objects;
create policy tanitim_dosya_sil on storage.objects for delete to authenticated
  using (bucket_id = 'tanitim' and public.tanitim_yoneticisi());
-- Okuma: kova herkese açık olduğu için /object/public/tanitim/... adresi doğrudan çalışır;
-- listeleme izni verilmez.
