-- =====================================================================
-- Ders Atölyesi · 04: Şube, öğrenci, yoklama ve kazanım
-- NOT: 05_yetkiler.sql çalıştırıldıktan sonra bu dosyayı yeniden ÇALIŞTIRMA;
--      buradaki rol kurallarının yerini 05'teki yetki kuralları aldı. Bkz. docs/MIMARI.md
-- 01_sema.sql'den sonra çalıştırılır. Tekrar çalıştırılabilir.
--
-- KVKK: Öğrencilerin adı soyadı veritabanına yazılmaz. Her öğrenci bir
-- kısa etiketle tutulur: otomatik kod (Ö01) ya da baş harfler (A.Y.).
-- Etiket en çok 8 karakter, yalnızca büyük harf, rakam, nokta, tire, boşluk.
--
-- Kim ne görür:
--   Öğretmen      : yalnızca kendi açtığı şubeleri görür ve düzenler.
--   Zümre başkanı : kendi şubelerini düzenler, zümresindeki bütün şubeleri görür.
--   Koordinatör   : bütün şubeleri görür, düzenlemez.
--   Yönetici      : bütün şubeleri görür.
-- =====================================================================

create table if not exists public.subeler (
  id          uuid primary key default gen_random_uuid(),
  ders_id     uuid not null references public.dersler(id) on delete cascade,
  ogretmen_id uuid not null default auth.uid() references public.profiller(id) on delete cascade,
  donem_id    uuid references public.donemler(id) on delete set null,
  ad          text not null check (char_length(btrim(ad)) between 1 and 40),
  olusturma   timestamptz not null default now(),
  unique (ogretmen_id, ders_id, ad)
);

-- Öğretmenin kendi ilerlemesi: şube şu an hangi oturumda, ders hangi tarihte başladı.
-- Plan: başlangıçtan itibaren haftada bir oturum. Gecikme = plandaki oturum - şu anki oturum.
alter table public.subeler add column if not exists guncel_oturum_id uuid references public.oturumlar(id) on delete set null;
alter table public.subeler add column if not exists baslangic date;

create table if not exists public.ogrenciler (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  etiket      text not null check (etiket ~ '^[A-ZÇĞİÖŞÜ0-9][A-ZÇĞİÖŞÜ0-9. -]{0,7}$'),
  aktif       boolean not null default true,
  olusturma   timestamptz not null default now(),
  unique (sube_id, etiket)
);

create table if not exists public.yoklamalar (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  tarih       date not null default current_date,
  oturum_id   uuid references public.oturumlar(id) on delete set null,
  olusturma   timestamptz not null default now(),
  unique (sube_id, tarih)
);

create table if not exists public.yoklama_kayit (
  yoklama_id  uuid not null references public.yoklamalar(id) on delete cascade,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  durum       text not null check (durum in ('var','yok','gec','izinli')),
  katilim     smallint check (katilim between 1 and 3),
  primary key (yoklama_id, ogrenci_id)
);

create table if not exists public.kazanimlar (
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  seviye      smallint not null check (seviye between 1 and 3),
  guncelleme  timestamptz not null default now(),
  primary key (ogrenci_id, oturum_id)
);

create index if not exists ogrenciler_sube on public.ogrenciler(sube_id);
create index if not exists yoklamalar_sube on public.yoklamalar(sube_id);
create index if not exists yoklama_kayit_ogr on public.yoklama_kayit(ogrenci_id);
create index if not exists kazanimlar_oturum on public.kazanimlar(oturum_id);

-- ---------------------------------------------------------------- YARDIMCI İŞLEVLER
create or replace function public.sube_dersi(s uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select ders_id from public.subeler where id = s
$$;

create or replace function public.ogrenci_subesi(o uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select sube_id from public.ogrenciler where id = o
$$;

create or replace function public.yoklama_subesi(y uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select sube_id from public.yoklamalar where id = y
$$;

-- Şubeyi açan öğretmen (hesabı etkinse) yazabilir.
create or replace function public.sube_yazar_mi(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.subeler where id = s and ogretmen_id = auth.uid())
     and coalesce(public.benim_rolum() in ('ogretmen','zumre_baskani'), false)
$$;

-- Şubeyi kim görebilir: sahibi, o dersin zümre başkanı, koordinatör, yönetici.
create or replace function public.sube_okur_mu(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.sube_yazar_mi(s) or public.koordinator_mu() or public.yonetici_mi()
      or public.zumre_baskani_mi(public.ders_zumresi(public.sube_dersi(s)))
$$;

-- Konu (oturum) bu şubenin dersine mi ait?
create or replace function public.oturum_subenin_mi(ot uuid, s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.oturumlar o where o.id = ot and o.ders_id = public.sube_dersi(s))
$$;

-- Oturum bu derse mi ait? (şubenin "şu an" oturumu yalnızca kendi dersinden seçilir)
create or replace function public.oturum_dersin_mi(ot uuid, d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select ot is null or exists (select 1 from public.oturumlar o where o.id = ot and o.ders_id = d)
$$;
revoke execute on function public.oturum_dersin_mi(uuid, uuid) from public, anon;
grant execute on function public.oturum_dersin_mi(uuid, uuid) to authenticated;

revoke execute on function public.sube_dersi(uuid), public.ogrenci_subesi(uuid), public.yoklama_subesi(uuid),
  public.sube_yazar_mi(uuid), public.sube_okur_mu(uuid), public.oturum_subenin_mi(uuid, uuid) from public, anon;
grant execute on function public.sube_dersi(uuid), public.ogrenci_subesi(uuid), public.yoklama_subesi(uuid),
  public.sube_yazar_mi(uuid), public.sube_okur_mu(uuid), public.oturum_subenin_mi(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------- İZİNLER
revoke all on public.subeler, public.ogrenciler, public.yoklamalar, public.yoklama_kayit, public.kazanimlar from anon;
grant select, insert, update, delete on public.subeler, public.ogrenciler, public.yoklamalar, public.yoklama_kayit, public.kazanimlar to authenticated;

alter table public.subeler       enable row level security;
alter table public.ogrenciler    enable row level security;
alter table public.yoklamalar    enable row level security;
alter table public.yoklama_kayit enable row level security;
alter table public.kazanimlar    enable row level security;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('subeler','ogrenciler','yoklamalar','yoklama_kayit','kazanimlar')
  loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- Şubeler: öğretmen yalnızca onaylı verdiği derse şube açar.
-- Okuma kuralı satırın kendi sütunlarına bakar (yeni açılan şube kaydedilirken de görülebilsin diye).
create policy sube_oku on public.subeler for select to authenticated using (
  (ogretmen_id = auth.uid() and coalesce(public.benim_rolum() in ('ogretmen','zumre_baskani'), false))
  or public.koordinator_mu() or public.yonetici_mi()
  or public.zumre_baskani_mi(public.ders_zumresi(ders_id)));
create policy sube_ekle on public.subeler for insert to authenticated with check (
  ogretmen_id = auth.uid() and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id));
create policy sube_duzenle on public.subeler for update to authenticated
  using (public.sube_yazar_mi(id))
  with check (ogretmen_id = auth.uid() and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id));
create policy sube_sil on public.subeler for delete to authenticated using (public.sube_yazar_mi(id));

-- Öğrenciler
create policy ogr_oku on public.ogrenciler for select to authenticated using (public.sube_okur_mu(sube_id));
create policy ogr_yaz on public.ogrenciler for all to authenticated
  using (public.sube_yazar_mi(sube_id)) with check (public.sube_yazar_mi(sube_id));

-- Yoklama (gün)
create policy yok_oku on public.yoklamalar for select to authenticated using (public.sube_okur_mu(sube_id));
create policy yok_yaz on public.yoklamalar for all to authenticated
  using (public.sube_yazar_mi(sube_id))
  with check (public.sube_yazar_mi(sube_id) and (oturum_id is null or public.oturum_subenin_mi(oturum_id, sube_id)));

-- Yoklama satırı: öğrenci aynı şubeden olmalı
create policy ykay_oku on public.yoklama_kayit for select to authenticated
  using (public.sube_okur_mu(public.yoklama_subesi(yoklama_id)));
create policy ykay_yaz on public.yoklama_kayit for all to authenticated
  using (public.sube_yazar_mi(public.yoklama_subesi(yoklama_id)))
  with check (public.sube_yazar_mi(public.yoklama_subesi(yoklama_id))
              and public.ogrenci_subesi(ogrenci_id) = public.yoklama_subesi(yoklama_id));

-- Kazanım: konu, şubenin dersine ait olmalı
create policy kaz_oku on public.kazanimlar for select to authenticated
  using (public.sube_okur_mu(public.ogrenci_subesi(ogrenci_id)));
create policy kaz_yaz on public.kazanimlar for all to authenticated
  using (public.sube_yazar_mi(public.ogrenci_subesi(ogrenci_id)))
  with check (public.sube_yazar_mi(public.ogrenci_subesi(ogrenci_id))
              and public.oturum_subenin_mi(oturum_id, public.ogrenci_subesi(ogrenci_id)));

-- =====================================================================
-- Öneri ve istekler (geri bildirim)
-- Her kullanıcı öneri gönderir ve yalnızca kendi gönderdiklerini görür.
-- Yönetici hepsini görür; durumu ve yanıtı yalnızca işlevle değiştirir.
-- =====================================================================
create table if not exists public.geri_bildirim (
  id          uuid primary key default gen_random_uuid(),
  gonderen    uuid not null default auth.uid() references public.profiller(id) on delete cascade,
  konu        text not null check (char_length(btrim(konu)) between 2 and 120),
  aciklama    text not null default '' check (char_length(aciklama) <= 2000),
  sayfa       text not null default '' check (char_length(sayfa) <= 200),
  durum       text not null default 'yeni' check (durum in ('yeni','inceleniyor','yapildi')),
  yanit       text not null default '' check (char_length(yanit) <= 1000),
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now()
);

revoke all on public.geri_bildirim from anon, authenticated;
grant select on public.geri_bildirim to authenticated;
grant insert (konu, aciklama, sayfa) on public.geri_bildirim to authenticated;

alter table public.geri_bildirim enable row level security;
do $$ declare r record; begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = 'geri_bildirim'
  loop execute format('drop policy %I on public.geri_bildirim', r.policyname); end loop;
end $$;

create policy gb_oku on public.geri_bildirim for select to authenticated
  using (gonderen = auth.uid() or public.yonetici_mi());
create policy gb_ekle on public.geri_bildirim for insert to authenticated
  with check (gonderen = auth.uid() and coalesce(public.benim_rolum() <> 'pasif', false));

create or replace function public.geri_bildirim_yanitla(gb uuid, yeni_durum text, yeni_yanit text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.yonetici_mi() then raise exception 'Bu işlem için yetkin yok'; end if;
  if yeni_durum not in ('yeni','inceleniyor','yapildi') then raise exception 'Geçersiz durum'; end if;
  update public.geri_bildirim
     set durum = yeni_durum, yanit = left(coalesce(yeni_yanit, ''), 1000), guncelleme = now()
   where id = gb;
end $$;
revoke execute on function public.geri_bildirim_yanitla(uuid, text, text) from public, anon;
grant execute on function public.geri_bildirim_yanitla(uuid, text, text) to authenticated;
