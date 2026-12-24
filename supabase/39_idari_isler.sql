-- 39 · İdari işler: kayıt ve sınav sayıları, gruplar, zümre toplantısı saatleri (docs/MIMARI.md 6.30)
--
-- Üç yeni tablo ekler; mevcut tablo, satır ve işlevlere dokunmaz. Tekrar çalıştırılabilir.
--   idari_sayilar  bilgi evi + program başına tek sayı (online başvuru, kayıt, ÖDS, kontenjan, sınava giren…)
--   idari_gruplar  bilgi evindeki her grup: program, ad, öğretmen, kayıt, güncel sayı
--   idari_musait   toplantı için kişi başına haftalık uygun saatler
-- Toplam, yüzde ve grup sayısı saklanmaz; ekranda bu satırlardan hesaplanır (js/idari.js).
-- Okuma ve yazma yalnız o zümrenin başkanına (zumre_gor) ve tam yetkiliye açıktır.
-- Bu depo herkese açık: gerçek sayılar ve öğretmen adları bu dosyaya yazılmaz.

create or replace function public.idari_yetkim(z uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.tam_yetkili() or public.zumrede_yetkim('zumre_gor', z);
$$;
revoke all on function public.idari_yetkim(uuid) from public, anon;
grant execute on function public.idari_yetkim(uuid) to authenticated;

create table if not exists public.idari_sayilar (
  donem_id  uuid not null references public.donemler(id) on delete cascade,
  zumre_id  uuid not null references public.zumreler(id) on delete cascade,
  kurum_id  uuid not null references public.kurumlar(id) on delete cascade,
  program   text not null check (program in ('KRG','RK','RM','VEX','ALG')),
  alan      text not null check (alan in ('online','kayit','ods','kontenjan','mezun','sinav1','sinav2','kitapcik1','kitapcik2')),
  deger     integer not null check (deger between 0 and 99999),
  primary key (donem_id, zumre_id, kurum_id, program, alan)
);

create table if not exists public.idari_gruplar (
  id        uuid primary key default gen_random_uuid(),
  donem_id  uuid not null references public.donemler(id) on delete cascade,
  zumre_id  uuid not null references public.zumreler(id) on delete cascade,
  kurum_id  uuid not null references public.kurumlar(id) on delete cascade,
  program   text not null check (program in ('KRG','RK','RM','VEX','ALG')),
  ad        text not null check (char_length(btrim(ad)) between 1 and 40),
  ogretmen  text check (char_length(ogretmen) <= 60),
  kayit     integer check (kayit between 0 and 999),
  guncel    integer check (guncel between 0 and 999),
  olusturma timestamptz not null default now()
);
create index if not exists idari_gruplar_yer on public.idari_gruplar (donem_id, zumre_id, kurum_id);

create table if not exists public.idari_musait (
  id        uuid primary key default gen_random_uuid(),
  donem_id  uuid not null references public.donemler(id) on delete cascade,
  zumre_id  uuid not null references public.zumreler(id) on delete cascade,
  ad        text not null check (char_length(btrim(ad)) between 1 and 60),
  gunler    jsonb not null default '{}'::jsonb   -- {"3":"09.30-15.30","1":"izin","6":"yok"}; 1 pazartesi … 7 pazar
            check (jsonb_typeof(gunler) = 'object' and char_length(gunler::text) <= 600),
  olusturma timestamptz not null default now()
);
create index if not exists idari_musait_yer on public.idari_musait (donem_id, zumre_id);

-- ---------------------------------------------------------------- SATIR KURALLARI
do $$
declare t text;
begin
  foreach t in array array['idari_sayilar','idari_gruplar','idari_musait'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_yetkili', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.idari_yetkim(zumre_id)) with check (public.idari_yetkim(zumre_id))', t || '_yetkili', t);
  end loop;
end $$;
