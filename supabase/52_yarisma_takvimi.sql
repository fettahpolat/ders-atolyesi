-- 52 · Yarışma takvimi: kişisel takip ve takımla bağ (docs/MIMARI.md 6.37)
--
-- Bir yeni tablo ve bir boş sütun ekler; mevcut satır, kural ve işlevler değişmez. Tekrar çalıştırılabilir.
--   yarisma_takip          kişinin takvimde takip ettiği ya da gizlediği yarışma; herkes yalnız kendininkini görür
--   yarismalar.katalog_kod takvimdeki yarışmanın kodu (js/yarisma-katalog.js), boş = elle eklenmiş yarışma

create table if not exists public.yarisma_takip (
  kisi  uuid not null default auth.uid() references public.profiller(id) on delete cascade,
  kod   text not null check (kod ~ '^[a-z0-9-]{2,60}$'),
  karar text not null check (karar in ('takip','gizle')),
  zaman timestamptz not null default now(),
  primary key (kisi, kod)
);
alter table public.yarisma_takip enable row level security;
revoke all on public.yarisma_takip from public, anon, authenticated;
grant select, insert, update, delete on public.yarisma_takip to authenticated;

drop policy if exists ytk_kendi on public.yarisma_takip;
create policy ytk_kendi on public.yarisma_takip for all to authenticated
  using (public.aktif_mi() and kisi = (select auth.uid()))
  with check (public.aktif_mi() and kisi = (select auth.uid()));

alter table public.yarismalar add column if not exists katalog_kod text;
do $$ begin
  alter table public.yarismalar add constraint yarismalar_katalog_kod_kontrol check (katalog_kod ~ '^[a-z0-9-]{2,60}$');
exception when duplicate_object then null; end $$;
