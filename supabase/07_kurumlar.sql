-- =====================================================================
-- Ders Atölyesi · 07 · Çok kurumlu yapı
-- 06'dan sonra çalıştırılır; tekrar çalıştırılabilir.
--
-- Kurum: dersin verildiği yer (okul, merkez, şube binası). Bir öğretmen
-- birden çok kurumda ders verebilir; her şube tek bir kuruma bağlıdır.
-- Kurum yöneticisi yalnızca yöneticisi olduğu kurumun şubelerini,
-- öğretmen adlarını ve raporlarını görür; hiçbir şeyi değiştiremez.
-- Kurum açmak ve kişileri kuruma eklemek "kurum_yonet" yetkisiyledir.
-- =====================================================================

-- ---------------------------------------------------------------- TABLOLAR
create table if not exists public.kurumlar (
  id         uuid primary key default gen_random_uuid(),
  ad         text not null unique check (char_length(btrim(ad)) between 2 and 80),
  aktif      boolean not null default true,
  olusturma  timestamptz not null default now()
);

create table if not exists public.kurum_uyeleri (
  kurum_id  uuid not null references public.kurumlar(id) on delete cascade,
  kisi_id   uuid not null references public.profiller(id) on delete cascade,
  gorev     text not null check (gorev in ('ogretmen','yonetici')),
  eklenme   timestamptz not null default now(),
  primary key (kurum_id, kisi_id, gorev)
);
create index if not exists kurum_uyeleri_kisi on public.kurum_uyeleri (kisi_id);

alter table public.subeler add column if not exists kurum_id uuid references public.kurumlar(id) on delete restrict;
create index if not exists subeler_kurum on public.subeler (kurum_id);

-- ---------------------------------------------------------------- YETKİLER VE UNVAN
insert into public.yetkiler (kod, ad, aciklama, grup, sira) values
  ('kurum_gor',   'Kurumunu görür',   'Yöneticisi olduğu kurumların şubelerini, öğretmen adlarını ve raporlarını görür; değiştiremez.', 'yonetim', 145),
  ('kurum_yonet', 'Kurumları yönetir', 'Kurum açar, adını değiştirir; öğretmenleri ve kurum yöneticilerini kurumlara ekler.',          'yonetim', 175)
on conflict (kod) do update set ad = excluded.ad, aciklama = excluded.aciklama, grup = excluded.grup, sira = excluded.sira;

insert into public.unvanlar (kod, ad, yetkiler, sira) values
  ('kurum_yoneticisi', 'Kurum yöneticisi', '{kurum_gor}', 25)
on conflict (kod) do nothing;

-- Tam yetkililer yeni iki yetkiyi de alır (yalnızca ilk çalıştırmada eksik olana eklenir).
update public.profiller p
   set yetkiler = (select array_agg(y.kod order by y.sira) from public.yetkiler y
                   where y.kod = any(p.yetkiler) or y.kod in ('kurum_gor','kurum_yonet'))
 where 'yetki_yonet' = any(p.yetkiler) and not ('kurum_yonet' = any(p.yetkiler));

-- ---------------------------------------------------------------- İLK KURUM
-- Hiç kurum yoksa bir tane açılır; mevcut şubeler ve öğretmenler ona bağlanır.
-- Adı panelden değiştirilebilir.
do $$
declare k uuid;
begin
  if not exists (select 1 from public.kurumlar) then
    insert into public.kurumlar (ad) values ('Çocuk Üniversitesi') returning id into k;
    update public.subeler set kurum_id = k where kurum_id is null;
    insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev)
      select k, p.id, 'ogretmen' from public.profiller p where 'sinif_yonet' = any(p.yetkiler)
      on conflict do nothing;
    insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev)
      select distinct k, s.ogretmen_id, 'ogretmen' from public.subeler s
      on conflict do nothing;
  end if;
  if not exists (select 1 from public.subeler where kurum_id is null) then
    alter table public.subeler alter column kurum_id set not null;
  end if;
end $$;

-- ---------------------------------------------------------------- YARDIMCI İŞLEVLER
-- Giriş yapan kişi bu kurumda bu görevde mi? (hesabı aktif olmalı)
create or replace function public.kurumda_mi(k uuid, g text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.kurum_uyeleri u where u.kurum_id = k and u.kisi_id = auth.uid() and u.gorev = g)
$$;

-- Bu kurumun şubelerini ve raporlarını görebilir mi?
create or replace function public.kurumu_gorur_mu(k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim('tum_gor') or public.tam_yetkili()
      or (public.yetkim('kurum_gor') and public.kurumda_mi(k, 'yonetici'))
$$;

-- Şubeyi görebilir mi? (sahibi, zümresini gören, kurumunu gören, her şeyi gören)
create or replace function public.subeyi_gorur_mu(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subeler sb
    where sb.id = s and (
      (sb.ogretmen_id = auth.uid() and public.aktif_mi())
      or public.zumreyi_gorur_mu(public.ders_zumresi(sb.ders_id))
      or (sb.kurum_id is not null and public.kurumu_gorur_mu(sb.kurum_id))))
$$;

-- Kurumu boş gelen yeni şube: öğretmen tek bir kurumda ise o kuruma bağlanır.
create or replace function public.sube_kurum_doldur() returns trigger
language plpgsql security definer set search_path = public as $$
declare k uuid;
begin
  if new.kurum_id is null then
    select min(u.kurum_id::text)::uuid into k from public.kurum_uyeleri u
     where u.kisi_id = new.ogretmen_id and u.gorev = 'ogretmen'
    having count(*) = 1;
    new.kurum_id := k;
  end if;
  return new;
end $$;
revoke execute on function public.sube_kurum_doldur() from public, anon, authenticated;
drop trigger if exists sube_kurum_doldur on public.subeler;
create trigger sube_kurum_doldur before insert on public.subeler
  for each row execute function public.sube_kurum_doldur();

-- ---------------------------------------------------------------- RPC
-- Kurum ekle ya da değiştir (kurum_yonet). p_id boşsa yeni kurum açar.
create or replace function public.kurum_kaydet(p_id uuid, p_ad text, p_aktif boolean default true)
returns uuid language plpgsql security definer set search_path = public as $$
declare k uuid; temiz text := btrim(coalesce(p_ad, ''));
begin
  if not (public.yetkim('kurum_yonet') or public.tam_yetkili()) then raise exception 'Bu işlem için yetkin yok'; end if;
  if char_length(temiz) not between 2 and 80 then raise exception 'Kurum adı 2 ile 80 karakter arasında olmalı'; end if;
  if p_id is null then
    insert into public.kurumlar (ad, aktif) values (temiz, coalesce(p_aktif, true)) returning id into k;
  else
    update public.kurumlar set ad = temiz, aktif = coalesce(p_aktif, true) where id = p_id returning id into k;
    if k is null then raise exception 'Kurum bulunamadı'; end if;
  end if;
  perform public.kayit_ekle('kurum_kaydet', k::text, jsonb_build_object('ad', temiz, 'aktif', coalesce(p_aktif, true)));
  return k;
end $$;

-- Kişiyi kuruma ekle ya da çıkar.
-- kurum_yonet / tam yetki: her görev. uye_onayla: yalnızca "ogretmen" görevi,
-- kendi zümresindeki ya da onay bekleyen kişi için.
create or replace function public.kurum_uyelik(p_kurum uuid, p_kisi uuid, p_gorev text, p_ekle boolean)
returns void language plpgsql security definer set search_path = public as $$
declare o public.profiller;
begin
  if p_gorev not in ('ogretmen','yonetici') then raise exception 'Geçersiz görev'; end if;
  if not exists (select 1 from public.kurumlar where id = p_kurum) then raise exception 'Kurum bulunamadı'; end if;
  select * into o from public.profiller where id = p_kisi;
  if o.id is null then raise exception 'Kullanıcı bulunamadı'; end if;
  if not (public.tam_yetkili() or public.yetkim('kurum_yonet')
          or (p_gorev = 'ogretmen' and public.yetkim('uye_onayla')
              and (o.zumre_id = public.benim_zumrem() or o.durum = 'beklemede'))) then
    raise exception 'Bu işlem için yetkin yok';
  end if;
  if p_ekle then
    insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev) values (p_kurum, p_kisi, p_gorev) on conflict do nothing;
  else
    delete from public.kurum_uyeleri where kurum_id = p_kurum and kisi_id = p_kisi and gorev = p_gorev;
  end if;
  perform public.kayit_ekle(case when p_ekle then 'kuruma_ekle' else 'kurumdan_cikar' end, p_kisi::text,
    jsonb_build_object('kurum', p_kurum, 'gorev', p_gorev));
end $$;

-- Görebildiği şubelerin öğretmenlerinin yalnızca adı (unvan ve yetki görünmez).
-- Kurum yöneticisi ve koordinatör raporlarda öğretmen adını buradan alır.
create or replace function public.kisi_adlari(p_ids uuid[])
returns table (id uuid, ad_soyad text) language sql stable security definer set search_path = public as $$
  select p.id, p.ad_soyad from public.profiller p
  where p.id = any(coalesce(p_ids, '{}')) and (
    p.id = auth.uid()
    or exists (select 1 from public.subeler sb where sb.ogretmen_id = p.id and public.subeyi_gorur_mu(sb.id))
    or exists (select 1 from public.kurum_uyeleri u where u.kisi_id = p.id and public.kurumu_gorur_mu(u.kurum_id)))
$$;

revoke execute on function public.kurumda_mi(uuid, text), public.kurumu_gorur_mu(uuid),
  public.kurum_kaydet(uuid, text, boolean), public.kurum_uyelik(uuid, uuid, text, boolean),
  public.kisi_adlari(uuid[]) from public, anon;
grant execute on function public.kurumda_mi(uuid, text), public.kurumu_gorur_mu(uuid),
  public.kurum_kaydet(uuid, text, boolean), public.kurum_uyelik(uuid, uuid, text, boolean),
  public.kisi_adlari(uuid[]) to authenticated;

-- ---------------------------------------------------------------- SATIR KURALLARI
alter table public.kurumlar enable row level security;
alter table public.kurum_uyeleri enable row level security;
revoke all on public.kurumlar, public.kurum_uyeleri from anon, authenticated;
grant select on public.kurumlar, public.kurum_uyeleri to authenticated;

drop policy if exists kurum_oku on public.kurumlar;
create policy kurum_oku on public.kurumlar for select to authenticated using (public.aktif_mi());

drop policy if exists kuye_oku on public.kurum_uyeleri;
create policy kuye_oku on public.kurum_uyeleri for select to authenticated using (
  (kisi_id = auth.uid() and public.aktif_mi())
  or public.kurumu_gorur_mu(kurum_id)
  or public.yetkim('kurum_yonet') or public.yetkim('uye_onayla'));

-- Şubeler: kurum görünürlüğü eklenir; şube yalnızca öğretmenin üyesi olduğu kurumda açılır.
drop policy if exists sube_oku on public.subeler;
create policy sube_oku on public.subeler for select to authenticated using (
  (ogretmen_id = auth.uid() and public.aktif_mi())
  or public.zumreyi_gorur_mu(public.ders_zumresi(ders_id))
  or (kurum_id is not null and public.kurumu_gorur_mu(kurum_id)));

drop policy if exists sube_ekle on public.subeler;
create policy sube_ekle on public.subeler for insert to authenticated with check (
  ogretmen_id = auth.uid() and public.yetkim('sinif_yonet')
  and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id)
  and public.kurumda_mi(kurum_id, 'ogretmen'));

drop policy if exists sube_duzenle on public.subeler;
create policy sube_duzenle on public.subeler for update to authenticated
  using (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet'))
  with check (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet')
              and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id)
              and public.kurumda_mi(kurum_id, 'ogretmen'));
