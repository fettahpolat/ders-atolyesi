-- 51 · Öğrencinin okul sınıfı ve yarışmalar (docs/MIMARI.md 6.36)
--
-- Bir boş sütun ve üç yeni tablo ekler; mevcut satır, kural ve işlevler değişmez. Tekrar çalıştırılabilir.
--   ogrenciler.okul_sinifi  okuldaki sınıfı (1-12), boş = yazılmadı. Okuma/yazma ogrenciler kurallarıyla.
--   yarismalar              yarışmanın kendisi; kişisel veri yok, etkin her personel görür
--   yarisma_takimlari       takım; kuran kişi yönetir
--   yarisma_uyeleri         takımdaki öğrenci; adını yalnız o öğrenciyi zaten görebilen görür

alter table public.ogrenciler add column if not exists okul_sinifi smallint;
do $$ begin
  alter table public.ogrenciler add constraint ogrenciler_okul_sinifi_kontrol check (okul_sinifi between 1 and 12);
exception when duplicate_object then null; end $$;

create table if not exists public.yarismalar (
  id          uuid primary key default gen_random_uuid(),
  ad          text not null check (char_length(btrim(ad)) between 2 and 120),
  duzenleyen  text check (char_length(duzenleyen) <= 120),
  son_basvuru date,
  tarih       date,
  baglanti    text check (baglanti ~* '^https?://' and char_length(baglanti) <= 500),
  en_az       smallint check (en_az between 1 and 50),
  en_cok      smallint check (en_cok between 1 and 50),
  durum       text not null default 'planlandi' check (durum in ('planlandi','basvuruldu','tamamlandi')),
  notlar      text check (char_length(notlar) <= 1000),
  olusturan   uuid default auth.uid() references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now(),
  check (en_az is null or en_cok is null or en_az <= en_cok)
);

-- Takımı olan yarışma silinmez (restrict): başka öğretmenin takımı da gitmesin.
create table if not exists public.yarisma_takimlari (
  id         uuid primary key default gen_random_uuid(),
  yarisma_id uuid not null references public.yarismalar(id) on delete restrict,
  ad         text not null check (char_length(btrim(ad)) between 1 and 60),
  sonuc      text check (char_length(sonuc) <= 120),
  olusturan  uuid default auth.uid() references public.profiller(id) on delete set null,
  olusturma  timestamptz not null default now()
);
create index if not exists yarisma_takimlari_yarisma on public.yarisma_takimlari (yarisma_id);

create table if not exists public.yarisma_uyeleri (
  takim_id   uuid not null references public.yarisma_takimlari(id) on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  eklenme    timestamptz not null default now(),
  primary key (takim_id, ogrenci_id)
);
create index if not exists yarisma_uyeleri_ogrenci on public.yarisma_uyeleri (ogrenci_id);

-- ---------------------------------------------------------------- YETKİ
create or replace function public.yarisma_acar_mi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.tam_yetkili() or public.yetkim('sinif_yonet') or public.yetkim('zumre_gor')
$$;

create or replace function public.yarisma_ogrencim_mi(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.subeyi_gorur_mu(sube_id) or public.subeyi_kurar_mi(sube_id) from public.ogrenciler where id = o), false)
$$;

create or replace function public.takimi_yonetir_mi(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (select 1 from public.yarisma_takimlari where id = t and (olusturan = auth.uid() or public.tam_yetkili()))
$$;

create or replace function public.takimda_ogrencim_var_mi(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.yarisma_uyeleri where takim_id = t and public.yarisma_ogrencim_mi(ogrenci_id))
$$;

do $$
declare f text;
begin
  foreach f in array array['yarisma_acar_mi()','yarisma_ogrencim_mi(uuid)','takimi_yonetir_mi(uuid)','takimda_ogrencim_var_mi(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['yarismalar','yarisma_takimlari','yarisma_uyeleri'] loop
    execute format('alter table public.%I enable row level security', f);
    execute format('revoke all on public.%I from public, anon, authenticated', f);
    execute format('grant select, insert, update, delete on public.%I to authenticated', f);
  end loop;
end $$;
revoke update on public.yarisma_uyeleri from authenticated;

-- ---------------------------------------------------------------- SATIR KURALLARI
drop policy if exists yar_oku on public.yarismalar;
create policy yar_oku on public.yarismalar for select to authenticated using (public.aktif_mi());
drop policy if exists yar_ekle on public.yarismalar;
create policy yar_ekle on public.yarismalar for insert to authenticated
  with check (public.yarisma_acar_mi() and olusturan = auth.uid());
drop policy if exists yar_degistir on public.yarismalar;
create policy yar_degistir on public.yarismalar for update to authenticated
  using (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()))
  with check (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()));
drop policy if exists yar_sil on public.yarismalar;
create policy yar_sil on public.yarismalar for delete to authenticated
  using (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()));

drop policy if exists tak_oku on public.yarisma_takimlari;
create policy tak_oku on public.yarisma_takimlari for select to authenticated
  using ((public.aktif_mi() and olusturan = auth.uid()) or public.tam_yetkili() or public.takimda_ogrencim_var_mi(id));
drop policy if exists tak_ekle on public.yarisma_takimlari;
create policy tak_ekle on public.yarisma_takimlari for insert to authenticated
  with check (public.yarisma_acar_mi() and olusturan = auth.uid());
drop policy if exists tak_degistir on public.yarisma_takimlari;
create policy tak_degistir on public.yarisma_takimlari for update to authenticated
  using (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()))
  with check (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()));
drop policy if exists tak_sil on public.yarisma_takimlari;
create policy tak_sil on public.yarisma_takimlari for delete to authenticated
  using (public.aktif_mi() and (olusturan = auth.uid() or public.tam_yetkili()));

drop policy if exists uye_oku on public.yarisma_uyeleri;
create policy uye_oku on public.yarisma_uyeleri for select to authenticated
  using (public.takimi_yonetir_mi(takim_id) or public.yarisma_ogrencim_mi(ogrenci_id));
drop policy if exists uye_ekle on public.yarisma_uyeleri;
create policy uye_ekle on public.yarisma_uyeleri for insert to authenticated
  with check (public.takimi_yonetir_mi(takim_id) and public.yarisma_ogrencim_mi(ogrenci_id));
drop policy if exists uye_sil on public.yarisma_uyeleri;
create policy uye_sil on public.yarisma_uyeleri for delete to authenticated
  using (public.takimi_yonetir_mi(takim_id));
