-- 56 · Öğretmenin haftalık ders programı (docs/MIMARI.md 6.41). İki kez çalıştırılabilir, kayıt silmez.
-- Yapı: eğitim yılı → gün + kurum (program_gunleri) → ders saati (program_dersleri) → isteğe bağlı şube.
-- Şube eşleşince şubenin ders günü programdaki gün olur; akademik takvim de o güne göre hesaplanır.
-- Haftalık plan şube başına tek gün olduğundan bir şube programda yalnız bir günde bulunabilir (aynı gün birkaç saat olabilir).
-- Tablolara doğrudan erişim yok; her şey aşağıdaki işlevlerden geçer.

begin;

create table if not exists public.program_gunleri (
  id           uuid primary key default gen_random_uuid(),
  ogretmen_id  uuid not null references public.profiller(id) on delete cascade,
  donem_id     uuid not null references public.donemler(id) on delete cascade,
  kurum_id     uuid not null references public.kurumlar(id) on delete cascade,
  gun          smallint not null check (gun between 1 and 7),   -- 1 pazartesi … 7 pazar
  olusturma    timestamptz not null default now(),
  unique (ogretmen_id, donem_id, gun, kurum_id)
);
create index if not exists program_gunleri_kurum on public.program_gunleri (kurum_id, donem_id);

create table if not exists public.program_dersleri (
  id         uuid primary key default gen_random_uuid(),
  gun_id     uuid not null references public.program_gunleri(id) on delete cascade,
  bas        time not null,
  bit        time not null,
  ad         text not null check (char_length(btrim(ad)) between 1 and 60),  -- şube silinse de satır anlamlı kalır
  sube_id    uuid references public.subeler(id) on delete set null,
  olusturma  timestamptz not null default now(),
  check (bit > bas)
);
create index if not exists program_dersleri_gun on public.program_dersleri (gun_id);
create index if not exists program_dersleri_sube on public.program_dersleri (sube_id);

alter table public.program_gunleri enable row level security;
alter table public.program_dersleri enable row level security;
revoke all on public.program_gunleri, public.program_dersleri from public, anon, authenticated;

-- ---------------------------------------------------------------- Programın eğitim yılı: bugünü kapsayan, yoksa sıradaki, yoksa etkin yıl
create or replace function public.program_donemi() returns uuid
language sql stable set search_path = public as $$
  with b as (select (now() at time zone 'Europe/Istanbul')::date as gun)
  select coalesce(
    (select d.id from public.donemler d where b.gun between d.baslangic and d.bitis order by d.aktif desc, d.baslangic desc limit 1),
    (select d.id from public.donemler d where d.baslangic > b.gun order by d.baslangic limit 1),
    (select d.id from public.donemler d order by d.aktif desc, d.bitis desc nulls last limit 1))
  from b
$$;

-- ---------------------------------------------------------------- Bir öğretmenin günleri ve dersleri (yalnız diğer işlevler çağırır)
create or replace function public.program_gun_listesi(p_kisi uuid, p_donem uuid) returns table (gun_id uuid, kurum_id uuid, veri jsonb)
language sql stable set search_path = public as $$
  select g.id, g.kurum_id, jsonb_build_object('id', g.id, 'gun', g.gun, 'kurum_id', g.kurum_id, 'kurum', k.ad,
    'uye', exists (select 1 from public.kurum_uyeleri u where u.kurum_id = g.kurum_id and u.kisi_id = p_kisi and u.gorev = 'ogretmen'),
    'dersler', coalesce((
      select jsonb_agg(jsonb_build_object('id', d.id, 'bas', to_char(d.bas, 'HH24:MI'), 'bit', to_char(d.bit, 'HH24:MI'),
               'ad', coalesce(s.ad, d.ad), 'sube_id', d.sube_id, 'ders', dr.ad, 'renk', dr.renk,
               'sube_gun', coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int)) order by d.bas, d.bit)
        from public.program_dersleri d
        left join public.subeler s on s.id = d.sube_id
        left join public.dersler dr on dr.id = s.ders_id
       where d.gun_id = g.id), '[]'::jsonb))
    from public.program_gunleri g join public.kurumlar k on k.id = g.kurum_id
   where g.ogretmen_id = p_kisi and g.donem_id = p_donem
$$;

-- ---------------------------------------------------------------- Kendi programım
create or replace function public.programim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ben uuid := auth.uid(); v_donem uuid := public.program_donemi();
begin
  if not (public.aktif_mi() and (public.yetkim('sinif_yonet') or public.yetkim('ders_sec'))) then
    raise exception 'Ders programı yetkin yok' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'donem', (select jsonb_build_object('id', d.id, 'ad', d.ad) from public.donemler d where d.id = v_donem),
    'gunler', coalesce((select jsonb_agg(x.veri order by (x.veri->>'gun')::int, x.veri->>'kurum')
                          from public.program_gun_listesi(v_ben, v_donem) x), '[]'::jsonb),
    'subeler', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum_id', s.kurum_id, 'ders', d.ad, 'renk', d.renk,
                           'gun', coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int)) order by s.ad)
                          from public.subeler s join public.dersler d on d.id = s.ders_id
                         where s.ogretmen_id = v_ben), '[]'::jsonb));
end $$;

create or replace function public.program_gun_kaydet(p_kurum uuid, p_gun smallint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_donem uuid := public.program_donemi();
begin
  if not (public.yetkim('sinif_yonet') or public.yetkim('ders_sec')) then
    raise exception 'Ders programı yetkin yok' using errcode = '42501'; end if;
  if p_gun is null or p_gun not between 1 and 7 then raise exception 'Geçersiz gün'; end if;
  if v_donem is null then raise exception 'Akademik takvimde eğitim yılı yok. Zümre başkanın eklemeli.'; end if;
  if not public.kurumda_mi(p_kurum, 'ogretmen') then
    raise exception 'Bu kurumda öğretmen olarak kayıtlı değilsin' using errcode = '42501'; end if;
  insert into public.program_gunleri (ogretmen_id, donem_id, kurum_id, gun) values (auth.uid(), v_donem, p_kurum, p_gun)
    on conflict (ogretmen_id, donem_id, gun, kurum_id) do nothing;
  return public.programim();
end $$;

-- Günü kaldırır; o günün dersleri de programdan çıkar. Şubelere dokunmaz.
create or replace function public.program_gun_sil(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Ders programı yetkin yok' using errcode = '42501'; end if;
  delete from public.program_gunleri where id = p_id and ogretmen_id = auth.uid();
  if not found then raise exception 'Gün bulunamadı' using errcode = 'P0002'; end if;
  return public.programim();
end $$;

-- Ders ekler / düzeltir. p_gun_degis: şubenin ders günü farklıysa programdaki güne çekilmesine izin (ekranda sorulur).
create or replace function public.program_ders_kaydet(p_id uuid, p_gun_id uuid, p_bas time, p_bit time, p_ad text,
  p_sube uuid default null, p_gun_degis boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g public.program_gunleri; s public.subeler; r record; v_ad text := nullif(btrim(coalesce(p_ad, '')), ''); v_gun int;
        gunler text[] := array['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
begin
  if not (public.yetkim('sinif_yonet') or public.yetkim('ders_sec')) then
    raise exception 'Ders programı yetkin yok' using errcode = '42501'; end if;
  perform 1 from public.profiller where id = auth.uid() for update;  -- aynı anda iki sekmeden çakışan ders eklenmesin
  select * into g from public.program_gunleri where id = p_gun_id and ogretmen_id = auth.uid();
  if g.id is null then raise exception 'Gün bulunamadı' using errcode = 'P0002'; end if;
  if p_bas is null or p_bit is null then raise exception 'Başlangıç ve bitiş saatini yaz'; end if;
  if p_bit <= p_bas then raise exception 'Bitiş saati başlangıçtan sonra olmalı'; end if;

  if p_sube is not null then
    select * into s from public.subeler where id = p_sube and ogretmen_id = auth.uid() and ders_id is not null;
    if s.id is null then raise exception 'Bu şube sende değil' using errcode = '42501'; end if;
    if s.kurum_id is distinct from g.kurum_id then raise exception 'Bu şube başka bir kurumun şubesi'; end if;
    select x.gun into v_gun from public.program_dersleri d join public.program_gunleri x on x.id = d.gun_id
     where d.sube_id = p_sube and x.ogretmen_id = auth.uid() and x.donem_id = g.donem_id and x.gun <> g.gun and d.id is distinct from p_id limit 1;
    if v_gun is not null then
      raise exception '% şubesi programda % gününde var. Bir şubenin haftalık dersi tek gündür; önce oradakini kaldır.', s.ad, gunler[v_gun]; end if;
    v_ad := s.ad;
    v_gun := coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int);
    if s.ders_gunu is not null and v_gun <> g.gun and not coalesce(p_gun_degis, false) then
      raise exception '% şubesinin ders günü %. Programdaki güne çekilmesi için onay ver.', s.ad, gunler[v_gun]; end if;
  end if;
  if v_ad is null then raise exception 'Şube seç ya da dersin adını yaz'; end if;
  if char_length(v_ad) > 60 then raise exception 'Ders adı en çok 60 karakter'; end if;

  select d.bas, d.bit, coalesce(sb.ad, d.ad) as ad, k.ad as kurum into r
    from public.program_dersleri d join public.program_gunleri x on x.id = d.gun_id join public.kurumlar k on k.id = x.kurum_id
    left join public.subeler sb on sb.id = d.sube_id
   where x.ogretmen_id = auth.uid() and x.donem_id = g.donem_id and x.gun = g.gun and d.id is distinct from p_id
     and d.bas < p_bit and d.bit > p_bas order by d.bas limit 1;
  if found then
    raise exception 'Bu saatte başka dersin var: % (%, %–%)', r.ad, r.kurum, to_char(r.bas, 'HH24.MI'), to_char(r.bit, 'HH24.MI'); end if;

  if p_id is null then
    if (select count(*) from public.program_dersleri where gun_id = g.id) >= 20 then raise exception 'Bir güne en çok 20 ders eklenir'; end if;
    insert into public.program_dersleri (gun_id, bas, bit, ad, sube_id) values (g.id, p_bas, p_bit, v_ad, p_sube);
  else
    update public.program_dersleri d set gun_id = g.id, bas = p_bas, bit = p_bit, ad = v_ad, sube_id = p_sube
     where d.id = p_id and exists (select 1 from public.program_gunleri x where x.id = d.gun_id and x.ogretmen_id = auth.uid());
    if not found then raise exception 'Ders bulunamadı' using errcode = 'P0002'; end if;
  end if;

  if p_sube is not null and s.ders_gunu is distinct from g.gun then
    update public.subeler set ders_gunu = g.gun where id = p_sube;
    perform public.kayit_ekle('program_ders_gunu', p_sube::text, jsonb_build_object('eski', s.ders_gunu, 'yeni', g.gun));
  end if;
  return public.programim();
end $$;

create or replace function public.program_ders_sil(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Ders programı yetkin yok' using errcode = '42501'; end if;
  delete from public.program_dersleri d using public.program_gunleri g
   where d.id = p_id and g.id = d.gun_id and g.ogretmen_id = auth.uid();
  if not found then raise exception 'Ders bulunamadı' using errcode = 'P0002'; end if;
  return public.programim();
end $$;

-- ---------------------------------------------------------------- Ekip programı (salt okunur)
-- Zümre başkanı kendi zümresini, kurum yöneticisi yalnız kendi kurumundaki günleri, her şeyi gören hepsini görür.
create or replace function public.program_ekip() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_donem uuid := public.program_donemi(); v_hep boolean := public.tam_yetkili() or public.yetkim('tum_gor');
        v_zumre uuid := case when public.yetkim('zumre_gor') then public.benim_zumrem() end;
begin
  if not (public.aktif_mi() and (v_hep or public.yetkim('zumre_gor') or public.yetkim('kurum_gor'))) then
    raise exception 'Ekip programını görme yetkin yok' using errcode = '42501'; end if;
  return jsonb_build_object(
    'donem', (select jsonb_build_object('id', d.id, 'ad', d.ad) from public.donemler d where d.id = v_donem),
    'kisiler', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta, 'Adı yazılmamış'), 'gunler', coalesce((
               select jsonb_agg(x.veri order by (x.veri->>'gun')::int, x.veri->>'kurum') from public.program_gun_listesi(p.id, v_donem) x
                where v_hep or p.zumre_id = v_zumre or public.kurumu_gorur_mu(x.kurum_id)), '[]'::jsonb)) order by coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta, 'Adı yazılmamış'))
        from public.profiller p
       where p.durum = 'aktif' and exists (select 1 from public.kurum_uyeleri u where u.kisi_id = p.id and u.gorev = 'ogretmen'
               and (v_hep or p.zumre_id = v_zumre or public.kurumu_gorur_mu(u.kurum_id)))), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------- Şube el değiştirince eski öğretmenin programındaki bağ kopar (ders satırı adıyla kalır)
create or replace function public.program_sube_ayril() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.ogretmen_id is distinct from old.ogretmen_id or new.kurum_id is distinct from old.kurum_id then
    update public.program_dersleri d set sube_id = null, ad = left(old.ad, 60) from public.program_gunleri g
     where g.id = d.gun_id and d.sube_id = new.id and (g.ogretmen_id is distinct from new.ogretmen_id or g.kurum_id is distinct from new.kurum_id);
  end if;
  return null;
end $$;
drop trigger if exists subeler_program_ayril on public.subeler;
create trigger subeler_program_ayril after update of ogretmen_id, kurum_id on public.subeler
  for each row execute function public.program_sube_ayril();

-- ---------------------------------------------------------------- kurumlarim (50): günlere programdaki günler de girer,
-- böylece sol menüdeki "Kurumum" o gün gidilen kurumla açılır. Gerisi aynıdır.
create or replace function public.kurumlarim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiller where id = auth.uid() and durum in ('aktif','beklemede')) then
    raise exception 'Bu işlem için giriş yapmalısın' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur, 'aktif', k.aktif,
             'uye', u.kisi_id is not null, 'istek', i.durum, 'sube', s.say, 'gunler', gn.gunler) order by k.ad)
      from public.kurumlar k
      left join public.kurum_uyeleri u on u.kurum_id = k.id and u.kisi_id = auth.uid() and u.gorev = 'ogretmen'
      left join public.kurum_istekleri i on i.kurum_id = k.id and i.kisi_id = auth.uid()
      cross join lateral (select count(*)::int as say from public.subeler x where x.kurum_id = k.id and x.ogretmen_id = auth.uid()) s
      cross join lateral (
        select coalesce(jsonb_agg(distinct t.g) filter (where t.g is not null), '[]'::jsonb) as gunler from (
          select coalesce(x.ders_gunu, extract(isodow from x.baslangic)::int)::int as g
            from public.subeler x where x.kurum_id = k.id and x.ogretmen_id = auth.uid()
          union
          select pg.gun::int from public.program_gunleri pg
           where pg.kurum_id = k.id and pg.ogretmen_id = auth.uid() and pg.donem_id = public.program_donemi()) t) gn
     where k.aktif or u.kisi_id is not null or s.say > 0), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------- Yetkiler
revoke all on function public.program_donemi(), public.program_gun_listesi(uuid, uuid), public.program_sube_ayril(), public.programim(),
  public.program_gun_kaydet(uuid, smallint), public.program_gun_sil(uuid), public.program_ders_kaydet(uuid, uuid, time, time, text, uuid, boolean),
  public.program_ders_sil(uuid), public.program_ekip() from public, anon, authenticated;
grant execute on function public.programim(), public.program_gun_kaydet(uuid, smallint), public.program_gun_sil(uuid),
  public.program_ders_kaydet(uuid, uuid, time, time, text, uuid, boolean), public.program_ders_sil(uuid), public.program_ekip() to authenticated;

commit;
