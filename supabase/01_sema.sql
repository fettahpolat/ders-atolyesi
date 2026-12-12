-- =====================================================================
-- Ders Atölyesi · Veritabanı şeması ve yetki kuralları (Aşama 1)
-- NOT: 05_yetkiler.sql çalıştırıldıktan sonra bu dosyayı yeniden ÇALIŞTIRMA;
--      buradaki rol kurallarının yerini 05'teki yetki kuralları aldı. Bkz. docs/MIMARI.md
-- Supabase > SQL Editor içinde bir kez çalıştırılır. Tekrar çalıştırmak
-- güvenlidir: var olan tablo ve kurallar korunur ya da yenilenir.
-- =====================================================================

-- ---------------------------------------------------------------- TÜRLER
do $$ begin
  create type public.rol_turu as enum ('beklemede','ogretmen','zumre_baskani','koordinator','pasif');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- TABLOLAR
create table if not exists public.zumreler (
  id          uuid primary key default gen_random_uuid(),
  ad          text not null unique,
  olusturma   timestamptz not null default now()
);

create table if not exists public.profiller (
  id          uuid primary key references auth.users(id) on delete cascade,
  ad_soyad    text not null default '',
  eposta      text not null default '',
  rol         public.rol_turu not null default 'beklemede',
  yonetici    boolean not null default false,
  zumre_id    uuid references public.zumreler(id) on delete set null,
  olusturma   timestamptz not null default now()
);

create table if not exists public.donemler (
  id          uuid primary key default gen_random_uuid(),
  ad          text not null unique,
  baslangic   date,
  bitis       date,
  aktif       boolean not null default false
);

create table if not exists public.dersler (
  id          uuid primary key default gen_random_uuid(),
  kod         text not null unique,
  zumre_id    uuid not null references public.zumreler(id) on delete restrict,
  ad          text not null,
  sinif       text not null default '',
  renk        text not null default '#004891',
  renk_acik   text not null default '#e8f0fa',
  tanitim     text not null default '',
  sira        int  not null default 0,
  aktif       boolean not null default true,
  olusturma   timestamptz not null default now()
);

create table if not exists public.moduller (
  id          uuid primary key default gen_random_uuid(),
  ders_id     uuid not null references public.dersler(id) on delete cascade,
  sira        int  not null,
  ad          text not null,
  unique (ders_id, sira)
);

create table if not exists public.oturumlar (
  id          uuid primary key default gen_random_uuid(),
  kod         text not null unique,
  ders_id     uuid not null references public.dersler(id) on delete cascade,
  modul_id    uuid references public.moduller(id) on delete set null,
  no          int  not null,
  baslik      text not null,
  arac        text not null default '',
  durum       text not null default 'sirada' check (durum in ('hazir','anlatildi','sirada','eksik')),
  icerik      jsonb,
  guncelleme  timestamptz not null default now(),
  unique (ders_id, no)
);

create table if not exists public.ogretmen_notlari (
  oturum_id   uuid primary key references public.oturumlar(id) on delete cascade,
  html        text not null default '',
  icerik      jsonb,
  guncelleme  timestamptz not null default now()
);

create table if not exists public.ogretmen_ders (
  id           uuid primary key default gen_random_uuid(),
  ogretmen_id  uuid not null references public.profiller(id) on delete cascade,
  ders_id      uuid not null references public.dersler(id) on delete cascade,
  donem_id     uuid references public.donemler(id) on delete set null,
  durum        text not null default 'beklemede' check (durum in ('beklemede','onaylandi','reddedildi')),
  karar_veren  uuid references public.profiller(id) on delete set null,
  karar_tarihi timestamptz,
  olusturma    timestamptz not null default now(),
  unique nulls not distinct (ogretmen_id, ders_id, donem_id)
);

create table if not exists public.islem_kaydi (
  id          bigint generated always as identity primary key,
  kim         uuid,
  ne          text not null,
  hedef       text,
  ayrinti     jsonb,
  zaman       timestamptz not null default now()
);

-- ---------------------------------------------------------------- YARDIMCI İŞLEVLER
-- Kuralların içinde kullanılır. "security definer" sayesinde profiller
-- tablosuna kendi kuralları dolanmadan bakabilirler.
create or replace function public.benim_rolum() returns public.rol_turu
language sql stable security definer set search_path = public as $$
  select rol from public.profiller where id = auth.uid()
$$;

create or replace function public.benim_zumrem() returns uuid
language sql stable security definer set search_path = public as $$
  select zumre_id from public.profiller where id = auth.uid()
$$;

create or replace function public.yonetici_mi() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select yonetici and rol <> 'pasif' from public.profiller where id = auth.uid()), false)
$$;

create or replace function public.koordinator_mu() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select rol = 'koordinator' from public.profiller where id = auth.uid()), false)
$$;

create or replace function public.zumre_baskani_mi(z uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.yonetici_mi() or coalesce(
    (select rol = 'zumre_baskani' and zumre_id = z from public.profiller where id = auth.uid()), false)
$$;

create or replace function public.ders_zumresi(d uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select zumre_id from public.dersler where id = d
$$;

create or replace function public.dersi_veriyor_mu(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.ogretmen_ders od join public.profiller p on p.id = od.ogretmen_id
    where od.ogretmen_id = auth.uid() and od.ders_id = d and od.durum = 'onaylandi'
      and p.rol in ('ogretmen','zumre_baskani'))
$$;

create or replace function public.kayit_ekle(p_ne text, p_hedef text, p_ayrinti jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti) values (auth.uid(), p_ne, p_hedef, p_ayrinti)
$$;

-- ---------------------------------------------------------------- YENİ ÜYE
-- Siteden hesap açan herkes "beklemede" rolüyle başlar ve hiçbir veriyi
-- göremez. Rolünü zümre başkanı ya da yönetici verir.
create or replace function public.yeni_uye() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiller (id, eposta, ad_soyad)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'ad_soyad', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists yeni_uye_tetik on auth.users;
create trigger yeni_uye_tetik after insert on auth.users
  for each row execute function public.yeni_uye();

-- ---------------------------------------------------------------- YETKİ İŞLEMLERİ
-- Rol değiştirme yalnızca bu işlevlerle yapılır; tablo doğrudan değiştirilemez.
create or replace function public.rol_ver(hedef uuid, yeni_rol public.rol_turu, yeni_zumre uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  ben public.profiller; o public.profiller;
begin
  select * into ben from public.profiller where id = auth.uid();
  select * into o   from public.profiller where id = hedef;
  if ben.id is null or o.id is null then raise exception 'Kullanıcı bulunamadı'; end if;

  if public.yonetici_mi() then
    if hedef = ben.id and yeni_rol = 'pasif' then raise exception 'Kendi hesabını pasif yapamazsın'; end if;
    update public.profiller set rol = yeni_rol, zumre_id = coalesce(yeni_zumre, o.zumre_id, ben.zumre_id) where id = hedef;
  elsif ben.rol = 'zumre_baskani' then
    if hedef = ben.id then raise exception 'Kendi rolünü değiştiremezsin'; end if;
    if o.yonetici or o.rol in ('zumre_baskani','koordinator') then raise exception 'Bu kişinin rolünü yalnızca yönetici değiştirebilir'; end if;
    if not (o.rol = 'beklemede' or o.zumre_id = ben.zumre_id) then raise exception 'Bu kişi senin zümrende değil'; end if;
    if yeni_rol not in ('ogretmen','beklemede','pasif') then raise exception 'Zümre başkanı yalnızca öğretmen rolü verebilir'; end if;
    update public.profiller set rol = yeni_rol, zumre_id = ben.zumre_id where id = hedef;
  else
    raise exception 'Bu işlem için yetkin yok';
  end if;

  perform public.kayit_ekle('rol_ver', hedef::text,
    jsonb_build_object('eski', o.rol, 'yeni', yeni_rol, 'zumre', coalesce(yeni_zumre, o.zumre_id, ben.zumre_id)));
end $$;

create or replace function public.yonetici_yap(hedef uuid, deger boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.yonetici_mi() then raise exception 'Bu işlem için yetkin yok'; end if;
  if hedef = auth.uid() and not deger then raise exception 'Kendi yöneticiliğini kaldıramazsın'; end if;
  update public.profiller set yonetici = deger where id = hedef;
  perform public.kayit_ekle('yonetici_yap', hedef::text, jsonb_build_object('deger', deger));
end $$;

create or replace function public.ders_secimi_karar(secim uuid, onay boolean)
returns void language plpgsql security definer set search_path = public as $$
declare s public.ogretmen_ders;
begin
  select * into s from public.ogretmen_ders where id = secim;
  if s.id is null then raise exception 'Seçim bulunamadı'; end if;
  if not public.zumre_baskani_mi(public.ders_zumresi(s.ders_id)) then raise exception 'Bu işlem için yetkin yok'; end if;
  update public.ogretmen_ders
     set durum = case when onay then 'onaylandi' else 'reddedildi' end,
         karar_veren = auth.uid(), karar_tarihi = now()
   where id = secim;
  perform public.kayit_ekle('ders_secimi_karar', secim::text, jsonb_build_object('onay', onay, 'ders', s.ders_id, 'ogretmen', s.ogretmen_id));
end $$;

-- Kurulumda bir kez, SQL Editor'den çalıştırılır. Siteden çağrılamaz.
create or replace function public.ilk_yoneticiyi_ata(p_eposta text)
returns text language plpgsql security definer set search_path = public as $$
declare z uuid; n int;
begin
  select id into z from public.zumreler where ad = 'Bilişim';
  update public.profiller set rol = 'zumre_baskani', yonetici = true, zumre_id = z
   where lower(eposta) = lower(trim(p_eposta));
  get diagnostics n = row_count;
  if n = 0 then return 'Bu e-postayla açılmış hesap yok. Önce sitede hesap aç.'; end if;
  insert into public.islem_kaydi (kim, ne, hedef) values (null, 'ilk_yonetici', lower(trim(p_eposta)));
  return 'Tamam: yönetici ve Bilişim zümre başkanı yapıldı.';
end $$;

-- ---------------------------------------------------------------- İZİNLER
grant usage on schema public to anon, authenticated;

grant select on public.dersler, public.moduller, public.oturumlar, public.zumreler, public.donemler to anon, authenticated;
grant insert, update, delete on public.dersler, public.moduller, public.oturumlar, public.donemler, public.zumreler to authenticated;
grant select, insert, update, delete on public.ogretmen_notlari to authenticated;
-- Ders seçimi: kararı kimin verdiği (karar_veren) öğretmenlere gösterilmez;
-- böylece zümre başkanının kim olduğu veriden de anlaşılmaz.
revoke select on public.ogretmen_ders from authenticated;
grant select (id, ogretmen_id, ders_id, donem_id, durum, karar_tarihi, olusturma) on public.ogretmen_ders to authenticated;
grant insert, delete on public.ogretmen_ders to authenticated;
grant select on public.profiller, public.islem_kaydi to authenticated;

-- Profil: kişi yalnızca kendi adını değiştirebilir; rol ve zümre işlevlerle değişir.
revoke insert, update, delete on public.profiller from anon, authenticated;
grant update (ad_soyad) on public.profiller to authenticated;
revoke update on public.ogretmen_ders from anon, authenticated;
revoke insert, update, delete on public.islem_kaydi from anon, authenticated;
revoke all on public.ogretmen_notlari, public.ogretmen_ders, public.profiller, public.islem_kaydi from anon;

revoke execute on function public.ilk_yoneticiyi_ata(text) from public, anon, authenticated;
revoke execute on function public.kayit_ekle(text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.yeni_uye() from public, anon, authenticated;
revoke execute on function public.rol_ver(uuid, public.rol_turu, uuid) from public, anon;
revoke execute on function public.yonetici_yap(uuid, boolean) from public, anon;
revoke execute on function public.ders_secimi_karar(uuid, boolean) from public, anon;
grant execute on function public.rol_ver(uuid, public.rol_turu, uuid) to authenticated;
grant execute on function public.yonetici_yap(uuid, boolean) to authenticated;
grant execute on function public.ders_secimi_karar(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------- SATIR KURALLARI (RLS)
alter table public.zumreler          enable row level security;
alter table public.profiller         enable row level security;
alter table public.donemler          enable row level security;
alter table public.dersler           enable row level security;
alter table public.moduller          enable row level security;
alter table public.oturumlar         enable row level security;
alter table public.ogretmen_notlari  enable row level security;
alter table public.ogretmen_ders     enable row level security;
alter table public.islem_kaydi       enable row level security;

-- Eski kuralları temizle (tekrar çalıştırılabilsin diye)
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('zumreler','profiller','donemler','dersler','moduller','oturumlar','ogretmen_notlari','ogretmen_ders','islem_kaydi')
  loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- Zümreler ve dönemler: herkes okur, yönetici (dönemde zümre başkanı da) yazar
create policy zumre_oku on public.zumreler for select using (true);
create policy zumre_yaz on public.zumreler for all to authenticated
  using (public.yonetici_mi()) with check (public.yonetici_mi());

create policy donem_oku on public.donemler for select using (true);
create policy donem_yaz on public.donemler for all to authenticated
  using (public.yonetici_mi() or public.benim_rolum() = 'zumre_baskani')
  with check (public.yonetici_mi() or public.benim_rolum() = 'zumre_baskani');

-- Profiller: kendini görürsün; zümre başkanı zümresini ve onay bekleyenleri,
-- koordinatör ve yönetici herkesi görür. Öğretmen başka kimsenin profilini
-- (rolünü) göremez; zümre başkanı öğretmenlere sıradan öğretmen gibi görünür.
create policy profil_oku on public.profiller for select to authenticated using (
  id = auth.uid() or public.yonetici_mi() or public.koordinator_mu()
  or (public.benim_rolum() = 'zumre_baskani' and (zumre_id = public.benim_zumrem() or rol = 'beklemede')));
create policy profil_kendi_adi on public.profiller for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Ders kataloğu: sunumlar herkese açık; yalnız o zümrenin başkanı değiştirir.
create policy ders_oku on public.dersler for select using (true);
create policy ders_yaz on public.dersler for all to authenticated
  using (public.zumre_baskani_mi(zumre_id)) with check (public.zumre_baskani_mi(zumre_id));

create policy modul_oku on public.moduller for select using (true);
create policy modul_yaz on public.moduller for all to authenticated
  using (public.zumre_baskani_mi(public.ders_zumresi(ders_id)))
  with check (public.zumre_baskani_mi(public.ders_zumresi(ders_id)));

create policy oturum_oku on public.oturumlar for select using (true);
create policy oturum_yaz on public.oturumlar for all to authenticated
  using (public.zumre_baskani_mi(public.ders_zumresi(ders_id)))
  with check (public.zumre_baskani_mi(public.ders_zumresi(ders_id)));

-- Öğretmen notları: dersi onaylı veren öğretmen, zümre başkanı, koordinatör
create policy not_oku on public.ogretmen_notlari for select to authenticated using (
  exists (select 1 from public.oturumlar o where o.id = oturum_id and (
    public.dersi_veriyor_mu(o.ders_id) or public.zumre_baskani_mi(public.ders_zumresi(o.ders_id))
    or public.koordinator_mu())));
create policy not_yaz on public.ogretmen_notlari for all to authenticated using (
  exists (select 1 from public.oturumlar o where o.id = oturum_id and public.zumre_baskani_mi(public.ders_zumresi(o.ders_id))))
  with check (
  exists (select 1 from public.oturumlar o where o.id = oturum_id and public.zumre_baskani_mi(public.ders_zumresi(o.ders_id))));

-- Öğretmen–ders eşleşmesi
create policy secim_oku on public.ogretmen_ders for select to authenticated using (
  ogretmen_id = auth.uid() or public.koordinator_mu()
  or public.zumre_baskani_mi(public.ders_zumresi(ders_id)));
create policy secim_ekle on public.ogretmen_ders for insert to authenticated with check (
  ogretmen_id = auth.uid() and durum = 'beklemede' and karar_veren is null
  and public.benim_rolum() in ('ogretmen','zumre_baskani')
  and (public.ders_zumresi(ders_id) = public.benim_zumrem() or public.yonetici_mi()));
create policy secim_sil on public.ogretmen_ders for delete to authenticated using (
  (ogretmen_id = auth.uid() and durum = 'beklemede')
  or public.zumre_baskani_mi(public.ders_zumresi(ders_id)));

-- İşlem kaydı: yönetici, koordinatör ve zümre başkanları okur
create policy kayit_oku on public.islem_kaydi for select to authenticated using (
  public.yonetici_mi() or public.koordinator_mu() or public.benim_rolum() = 'zumre_baskani');

-- ---------------------------------------------------------------- BAŞLANGIÇ VERİSİ
insert into public.zumreler (ad) values ('Bilişim') on conflict (ad) do nothing;
insert into public.donemler (ad, aktif) values ('2026-2027', true) on conflict (ad) do nothing;
