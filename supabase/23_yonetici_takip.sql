-- Ders Atölyesi · 23: Yönetici ders takibi (koordinatör, kurum yöneticisi, zümre başkanı)
-- Fettah'ın isteği (2026-12-19): hangi öğretmen hangi şubede hangi dersi kaç saat işledi, konu ilerlemesi
-- (plana göre geride mi ileride mi), dersin kazanımları ve ödevleri, öğrencinin hangi konuda devamsızlık
-- yaptığı, katılım oranı, şube kontenjanı (yeni öğrenci alınmalı mı), şubeye yedek öğrenci, sınav puanları.
--
-- Hiçbir tablo ya da satır silinmez, mevcut veriler değişmez. Yeni sütunlar boş başlar.
-- Değişen tablo:
--   * subeler.kontenjan   : şubenin alabileceği öğrenci sayısı (boş = girilmedi).
--   * subeler.ders_saati  : bir dersin kaç ders saati sürdüğü (boş = girilmedi). İşlenen saat = işlenen ders × ders_saati.
-- Yeni tablolar (hepsine yalnız RPC ile erişilir, doğrudan okuma/yazma izni yok):
--   * yedek_ogrenciler    : şubenin bekleme listesi; "Şubeye al" ile öğrenci olur.
--   * sinavlar, sinav_puanlari : şubenin öğretmeni sınav açar, puanları girer.
-- Yeni RPC'ler:
--   takip_ozet, takip_sube, takip_sube_ayar, takip_yedek_kaydet, takip_yedek_durum, takip_yedek_al
--   ogt_sinav_kaydet, ogt_sinav_kaldir, ogt_sinavlar, ogt_sinav_puanlar, ogt_sinav_puan_kaydet
-- Kim görür: şubeyi görebilen herkes (subeyi_gorur_mu: şubenin öğretmeni, zümre başkanı, kurum yöneticisi,
--   koordinatör, tam yetkili). Kim yazar: kontenjan ve ders saati kurum şube yetkilisi (subeyi_kurar_mi);
--   yedek öğrenci kurum şube yetkilisi ya da şubenin öğretmeni; sınav yalnız şubenin öğretmeni.
-- KVKK: yedek öğrencinin veli telefonu ve doğum tarihi yalnız yazabilene döner. Öğrenci–öğretmen mesajlarına
--   dokunulmaz. Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate).
-- Tekrar çalıştırılabilir.

begin;

-- ================================================================ 0. MODÜL
insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('sinav', 'Sınavlar', 'Öğretmen şubesinde sınav açar, öğrenci puanlarını girer; yöneticiler takip panelinde görür.', 'ogretmen', null, 75, true)
on conflict (kod) do nothing;

-- ================================================================ 1. ŞUBE: KONTENJAN VE DERS SAATİ
alter table public.subeler add column if not exists kontenjan smallint;
alter table public.subeler add column if not exists ders_saati smallint;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'subeler_kontenjan_ck') then
    alter table public.subeler add constraint subeler_kontenjan_ck check (kontenjan is null or kontenjan between 1 and 200);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'subeler_ders_saati_ck') then
    alter table public.subeler add constraint subeler_ders_saati_ck check (ders_saati is null or ders_saati between 1 and 10);
  end if;
end $$;

-- ================================================================ 2. YEDEK ÖĞRENCİLER
create table if not exists public.yedek_ogrenciler (
  id            uuid primary key default gen_random_uuid(),
  sube_id       uuid not null references public.subeler(id) on delete cascade,
  ad_soyad      text not null check (char_length(btrim(ad_soyad)) between 2 and 80),
  dogum_tarihi  date check (dogum_tarihi is null or dogum_tarihi >= date '1995-01-01'),
  veli_telefon  text check (veli_telefon is null or char_length(btrim(veli_telefon)) between 7 and 25),
  notlar        text check (notlar is null or char_length(notlar) <= 500),
  durum         text not null default 'bekliyor' check (durum in ('bekliyor','alindi','vazgecti')),
  ogrenci_id    uuid references public.ogrenciler(id) on delete set null,
  ekleyen       uuid references public.profiller(id) on delete set null default auth.uid(),
  olusturma     timestamptz not null default now(),
  guncelleme    timestamptz not null default now()
);
create index if not exists yedek_ogrenciler_sube on public.yedek_ogrenciler (sube_id, durum, olusturma);
alter table public.yedek_ogrenciler enable row level security;
revoke all on public.yedek_ogrenciler from public, anon, authenticated;

-- ================================================================ 3. SINAVLAR
create table if not exists public.sinavlar (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  ogretmen_id uuid references public.profiller(id) on delete set null default auth.uid(),
  ad          text not null check (char_length(btrim(ad)) between 2 and 120),
  tarih       date not null default current_date,
  en_yuksek   numeric(6,1) not null default 100 check (en_yuksek > 0 and en_yuksek <= 1000),
  oturum_id   uuid references public.oturumlar(id) on delete set null,
  aktif       boolean not null default true,
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now()
);
create index if not exists sinavlar_sube on public.sinavlar (sube_id, tarih desc);

create table if not exists public.sinav_puanlari (
  sinav_id    uuid not null references public.sinavlar(id) on delete cascade,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  puan        numeric(6,1) check (puan is null or puan >= 0),
  girmedi     boolean not null default false,
  guncelleme  timestamptz not null default now(),
  primary key (sinav_id, ogrenci_id),
  check (not (girmedi and puan is not null))
);
create index if not exists sinav_puanlari_ogr on public.sinav_puanlari (ogrenci_id);
alter table public.sinavlar enable row level security;
alter table public.sinav_puanlari enable row level security;
revoke all on public.sinavlar, public.sinav_puanlari from public, anon, authenticated;

-- ================================================================ 4. YARDIMCILAR
-- Yedek öğrenci yazabilir: kurum şube yetkilisi ya da şubenin öğretmeni.
create or replace function public.yedek_yazar_mi(p_sube uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.subeyi_kurar_mi(p_sube) or public.sube_sahibi_mi(p_sube))
$$;

-- Bir sınavın şube ortalaması (yüzde, 0-100); puan girilmemişse null.
create or replace function public.sinav_ort(p_sinav uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select round(avg(p.puan * 100.0 / s.en_yuksek), 1)
    from public.sinav_puanlari p join public.sinavlar s on s.id = p.sinav_id
   where p.sinav_id = p_sinav and p.puan is not null
$$;

-- Bir şubenin sayısal özeti (takip_ozet ve takip_sube ortak kullanır). Yetki denetimi çağırandadır.
create or replace function public.takip_sube_sayilari(p_sube uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with s as (select * from public.subeler where id = p_sube),
  yk as (select count(*)::int n from public.yoklamalar y where y.sube_id = p_sube),
  isl as (select count(distinct y.oturum_id)::int n from public.yoklamalar y where y.sube_id = p_sube and y.oturum_id is not null),
  kat as (select count(*) filter (where r.durum in ('var','gec'))::int var_, count(*) filter (where r.durum in ('yok','izinli'))::int yok_, count(*)::int top
            from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id where y.sube_id = p_sube),
  og as (select count(*) filter (where aktif)::int aktif, count(*) filter (where not aktif)::int ayrilan from public.ogrenciler where sube_id = p_sube),
  od as (select count(*)::int n from public.odevler where sube_id = p_sube and aktif),
  odt as (select count(*)::int n from public.odev_teslim t join public.odevler o on o.id = t.odev_id
            join public.ogrenciler g on g.id = t.ogrenci_id where o.sube_id = p_sube and o.aktif and g.aktif),
  sn as (select count(*)::int n, round(avg(public.sinav_ort(id)), 1) ort from public.sinavlar where sube_id = p_sube and aktif),
  yd as (select count(*)::int n from public.yedek_ogrenciler where sube_id = p_sube and durum = 'bekliyor')
  select jsonb_build_object(
    'ders_sayisi', yk.n,
    'ders_saati', s.ders_saati,
    'saat', case when s.ders_saati is null then null else yk.n * s.ders_saati end,
    'islenen_konu', isl.n,
    'toplam_konu', (select count(*)::int from public.oturumlar o where o.ders_id = s.ders_id),
    'guncel', (select jsonb_build_object('no', o.no, 'baslik', o.baslik) from public.oturumlar o where o.id = s.guncel_oturum_id),
    'katilim', case when kat.top = 0 then null else round(100.0 * kat.var_ / kat.top)::int end,
    'devamsizlik', kat.yok_,
    'son_yoklama', (select max(tarih) from public.yoklamalar where sube_id = p_sube),
    'ogrenci', og.aktif, 'ayrilan', og.ayrilan,
    'kontenjan', s.kontenjan,
    'bos_yer', case when s.kontenjan is null then null else greatest(s.kontenjan - og.aktif, 0) end,
    'fazla', case when s.kontenjan is null then null else greatest(og.aktif - s.kontenjan, 0) end,
    'yedek', yd.n,
    'odev', od.n,
    'odev_teslim', case when od.n = 0 or og.aktif = 0 then null else least(100, round(100.0 * odt.n / (od.n * og.aktif)))::int end,
    'sinav', sn.n, 'sinav_ort', sn.ort)
  from s, yk, isl, kat, og, od, odt, sn, yd
$$;

-- ================================================================ 5. TAKİP RPC'LERİ (okuma)
-- Kurumdaki bütün şubeler tek tabloda. Plan durumu (geride/ileride) ekranda takvim_durumu ile eklenir.
create or replace function public.takip_ozet(p_kurum uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.denetci_mi() then raise exception 'Bu sayfa için yetkin yok.'; end if;
  return jsonb_build_object(
    'kurum', (select jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur) from public.kurumlar k where k.id = p_kurum),
    'yazabilir', public.kurumda_sube_kurar_mi(p_kurum),
    'subeler', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.id, 'ad', s.ad, 'ders_gunu', s.ders_gunu, 'baslangic', s.baslangic,
        'ders', case when d.id is null then null else jsonb_build_object('kod', d.kod, 'ad', d.ad, 'renk', d.renk) end,
        'ogretmen', case when s.ogretmen_id is null then null else jsonb_build_object('id', s.ogretmen_id,
                      'ad', (select coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta) from public.profiller p where p.id = s.ogretmen_id)) end,
        'guncel_no', (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id),
        'yazabilir', public.subeyi_kurar_mi(s.id),
        'yedek_yazar', public.yedek_yazar_mi(s.id)) || public.takip_sube_sayilari(s.id)
      order by coalesce((select coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta) from public.profiller p where p.id = s.ogretmen_id), 'zzz'), d.ad, s.ad)
      from public.subeler s left join public.dersler d on d.id = s.ders_id
     where s.kurum_id = p_kurum and public.subeyi_gorur_mu(s.id)), '[]'::jsonb));
end $$;

-- Bir şubenin ayrıntısı: konular (kazanım, işlendiği gün, o derste gelmeyenler), öğrenciler (katılım,
-- devamsız olduğu konular, ödev, sınav puanları), ödevler, sınavlar, yedek liste.
create or replace function public.takip_sube(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.subeler; v_yaz boolean; v_yedek boolean;
begin
  if p_sube is null or not (public.aktif_mi() and public.subeyi_gorur_mu(p_sube)) then raise exception 'Bu şubeyi göremezsin.'; end if;
  select * into s from public.subeler where id = p_sube;
  v_yaz := public.subeyi_kurar_mi(p_sube);
  v_yedek := public.yedek_yazar_mi(p_sube);
  return jsonb_build_object(
    'sube', jsonb_build_object('id', s.id, 'ad', s.ad, 'ders_gunu', s.ders_gunu, 'baslangic', s.baslangic,
      'kurum', (select jsonb_build_object('id', k.id, 'ad', k.ad) from public.kurumlar k where k.id = s.kurum_id),
      'ders', (select jsonb_build_object('kod', d.kod, 'ad', d.ad, 'renk', d.renk) from public.dersler d where d.id = s.ders_id),
      'ogretmen', (select jsonb_build_object('id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta)) from public.profiller p where p.id = s.ogretmen_id),
      'guncel_no', (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id)) || public.takip_sube_sayilari(p_sube),
    'yazabilir', v_yaz, 'yedek_yazar', v_yedek, 'sinav_yazar', public.sube_sahibi_mi(p_sube),
    'konular', coalesce((select jsonb_agg(jsonb_build_object(
        'id', o.id, 'no', o.no, 'baslik', o.baslik, 'kazanim', nullif(btrim(coalesce(o.icerik->>'aim', '')), ''),
        'tarihler', coalesce((select jsonb_agg(y.tarih order by y.tarih) from public.yoklamalar y where y.sube_id = s.id and y.oturum_id = o.id), '[]'::jsonb),
        'gelen', (select count(*)::int from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id
                   where y.sube_id = s.id and y.oturum_id = o.id and r.durum in ('var','gec')),
        'gelmeyen', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'durum', r.durum) order by public.ogrenci_adi(g))
                   from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id join public.ogrenciler g on g.id = r.ogrenci_id
                   where y.sube_id = s.id and y.oturum_id = o.id and r.durum in ('yok','izinli')), '[]'::jsonb),
        'kazanim_ort', (select round(avg(kz.seviye), 1) from public.kazanimlar kz join public.ogrenciler g on g.id = kz.ogrenci_id
                   where kz.oturum_id = o.id and g.sube_id = s.id and kz.seviye > 0))
      order by o.no) from public.oturumlar o where o.ders_id = s.ders_id), '[]'::jsonb),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object(
        'id', g.id, 'ad', public.ogrenci_adi(g), 'aktif', g.aktif,
        'katilim', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where r.durum in ('var','gec')) / count(*))::int end
                     from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id where r.ogrenci_id = g.id and y.sube_id = s.id),
        'devamsiz', coalesce((select jsonb_agg(jsonb_build_object('tarih', y.tarih, 'no', o.no, 'baslik', o.baslik, 'durum', r.durum) order by y.tarih)
                     from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id left join public.oturumlar o on o.id = y.oturum_id
                     where r.ogrenci_id = g.id and y.sube_id = s.id and r.durum in ('yok','izinli')), '[]'::jsonb),
        'odev_teslim', (select count(*)::int from public.odev_teslim t join public.odevler od on od.id = t.odev_id where t.ogrenci_id = g.id and od.sube_id = s.id and od.aktif),
        'odev_tamam', (select count(*)::int from public.odev_teslim t join public.odevler od on od.id = t.odev_id where t.ogrenci_id = g.id and od.sube_id = s.id and od.aktif and t.durum = 'tamam'),
        'puanlar', coalesce((select jsonb_object_agg(sp.sinav_id::text, jsonb_build_object('puan', sp.puan, 'girmedi', sp.girmedi))
                     from public.sinav_puanlari sp join public.sinavlar sn on sn.id = sp.sinav_id where sp.ogrenci_id = g.id and sn.sube_id = s.id and sn.aktif), '{}'::jsonb))
      order by g.aktif desc, public.ogrenci_adi(g)) from public.ogrenciler g where g.sube_id = s.id), '[]'::jsonb),
    'odevler', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'baslik', o.baslik, 'son_tarih', o.son_tarih, 'olusturma', o.olusturma,
        'teslim', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id),
        'tamam', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id and t.durum = 'tamam'),
        'bekleyen', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id and t.durum = 'teslim'))
      order by o.olusturma desc) from public.odevler o where o.sube_id = s.id and o.aktif), '[]'::jsonb),
    'sinavlar', coalesce((select jsonb_agg(jsonb_build_object('id', sn.id, 'ad', sn.ad, 'tarih', sn.tarih, 'en_yuksek', sn.en_yuksek,
        'konu', (select o.no || '. ' || o.baslik from public.oturumlar o where o.id = sn.oturum_id),
        'ort', public.sinav_ort(sn.id),
        'giren', (select count(*)::int from public.sinav_puanlari p where p.sinav_id = sn.id and p.puan is not null),
        'girmeyen', (select count(*)::int from public.sinav_puanlari p where p.sinav_id = sn.id and p.girmedi))
      order by sn.tarih, sn.olusturma) from public.sinavlar sn where sn.sube_id = s.id and sn.aktif), '[]'::jsonb),
    'yedekler', coalesce((select jsonb_agg(jsonb_build_object('id', y.id, 'ad', y.ad_soyad, 'notlar', y.notlar, 'durum', y.durum, 'olusturma', y.olusturma)
        || case when v_yedek then jsonb_build_object('dogum_tarihi', y.dogum_tarihi, 'veli_telefon', y.veli_telefon) else '{}'::jsonb end
      order by (y.durum <> 'bekliyor'), y.olusturma) from public.yedek_ogrenciler y where y.sube_id = s.id), '[]'::jsonb));
end $$;

-- ================================================================ 6. TAKİP RPC'LERİ (yazma)
create or replace function public.takip_sube_ayar(p_sube uuid, p_kontenjan smallint, p_ders_saati smallint)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.subeyi_kurar_mi(p_sube) then raise exception 'Bu şubenin kontenjanını yalnız kurumun şube yetkilisi değiştirir.'; end if;
  if p_kontenjan is not null and p_kontenjan not between 1 and 200 then raise exception 'Kontenjan 1 ile 200 arasında olmalı.'; end if;
  if p_ders_saati is not null and p_ders_saati not between 1 and 10 then raise exception 'Ders saati 1 ile 10 arasında olmalı.'; end if;
  update public.subeler set kontenjan = p_kontenjan, ders_saati = p_ders_saati where id = p_sube;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), 'sube_kontenjan', p_sube::text, jsonb_build_object('kontenjan', p_kontenjan, 'ders_saati', p_ders_saati));
  return public.takip_sube_sayilari(p_sube);
end $$;

create or replace function public.takip_yedek_kaydet(p_id uuid, p_sube uuid, p_ad text, p_dogum date default null,
  p_tel text default null, p_not text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_sube uuid := p_sube; v_id uuid; v_tel text := nullif(btrim(coalesce(p_tel, '')), '');
begin
  if p_id is not null then select sube_id into v_sube from public.yedek_ogrenciler where id = p_id; end if;
  if v_sube is null or not public.yedek_yazar_mi(v_sube) then raise exception 'Bu şubeye yedek öğrenci ekleyemezsin.'; end if;
  if char_length(btrim(coalesce(p_ad, ''))) < 2 then raise exception 'Ad soyad en az 2 harf olmalı.'; end if;
  if v_tel is not null and char_length(v_tel) not between 7 and 25 then raise exception 'Veli telefonu 7 ile 25 karakter arasında olmalı.'; end if;
  if p_dogum is not null and (p_dogum < date '1995-01-01' or p_dogum > current_date) then raise exception 'Doğum tarihi geçersiz.'; end if;
  if p_id is null then
    insert into public.yedek_ogrenciler (sube_id, ad_soyad, dogum_tarihi, veli_telefon, notlar)
    values (v_sube, left(btrim(p_ad), 80), p_dogum, v_tel, nullif(left(btrim(coalesce(p_not, '')), 500), ''))
    returning id into v_id;
  else
    update public.yedek_ogrenciler set ad_soyad = left(btrim(p_ad), 80), dogum_tarihi = p_dogum,
      veli_telefon = v_tel, notlar = nullif(left(btrim(coalesce(p_not, '')), 500), ''), guncelleme = now()
     where id = p_id returning id into v_id;
  end if;
  return v_id;
end $$;

-- bekliyor ↔ vazgecti. Alınan yedek geri çevrilmez (öğrenci kaydı Şubeler'den yönetilir).
create or replace function public.takip_yedek_durum(p_id uuid, p_durum text)
returns void language plpgsql security definer set search_path = public as $$
declare v public.yedek_ogrenciler;
begin
  select * into v from public.yedek_ogrenciler where id = p_id;
  if v.id is null or not public.yedek_yazar_mi(v.sube_id) then raise exception 'Bu yedek kaydını değiştiremezsin.'; end if;
  if coalesce(p_durum, '') not in ('bekliyor','vazgecti') then raise exception 'Geçersiz durum.'; end if;
  if v.durum = 'alindi' then raise exception 'Bu öğrenci şubeye alındı; kaydı Şubeler sayfasından yönetilir.'; end if;
  update public.yedek_ogrenciler set durum = p_durum, guncelleme = now() where id = p_id;
end $$;

-- Yedeği şubeye al: şubede yeni öğrenci kaydı açar (sıradaki kod Ö01, Ö02…; PIN kendiliğinden), yedeği "alındı" yapar.
create or replace function public.takip_yedek_al(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.yedek_ogrenciler; v_n int; v_kod text; v_ogr public.ogrenciler;
begin
  select * into v from public.yedek_ogrenciler where id = p_id for update;
  if v.id is null or not public.yedek_yazar_mi(v.sube_id) then raise exception 'Bu yedeği şubeye alamazsın.'; end if;
  if v.durum <> 'bekliyor' then raise exception 'Bu yedek bekleme listesinde değil.'; end if;
  select coalesce(max(substring(etiket from '^Ö([0-9]+)$')::int), 0) into v_n from public.ogrenciler where sube_id = v.sube_id and etiket ~ '^Ö[0-9]+$';
  loop
    v_n := v_n + 1;
    v_kod := 'Ö' || lpad(v_n::text, 2, '0');
    exit when not exists (select 1 from public.ogrenciler where sube_id = v.sube_id and etiket = v_kod);
  end loop;
  insert into public.ogrenciler (sube_id, etiket, ad_soyad, gorunen_ad, dogum_tarihi, veli_telefon, onceki_bilgiler)
  values (v.sube_id, v_kod, v.ad_soyad, left(v.ad_soyad, 24), v.dogum_tarihi, v.veli_telefon, v.notlar)
  returning * into v_ogr;
  update public.yedek_ogrenciler set durum = 'alindi', ogrenci_id = v_ogr.id, guncelleme = now() where id = p_id;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), 'yedek_subeye_alindi', v.sube_id::text, jsonb_build_object('yedek', p_id, 'ogrenci', v_ogr.id, 'kod', v_kod));
  return jsonb_build_object('ogrenci_id', v_ogr.id, 'etiket', v_kod);
end $$;

-- ================================================================ 7. SINAV RPC'LERİ (şubenin öğretmeni yazar)
create or replace function public.ogt_sinav_kaydet(p_id uuid, p_sube uuid, p_ad text, p_tarih date default null,
  p_en_yuksek numeric default 100, p_oturum uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_sube uuid := p_sube; v_id uuid;
begin
  if not public.modul_acik('sinav') then raise exception 'Sınav modülü şu an kapalı.'; end if;
  if p_id is not null then select sube_id into v_sube from public.sinavlar where id = p_id; end if;
  if v_sube is null or not public.sube_sahibi_mi(v_sube) then raise exception 'Yalnız kendi şubene sınav ekleyebilirsin.'; end if;
  if char_length(btrim(coalesce(p_ad, ''))) < 2 then raise exception 'Sınav adı en az 2 harf olmalı.'; end if;
  if coalesce(p_en_yuksek, 0) <= 0 or p_en_yuksek > 1000 then raise exception 'En yüksek puan 1 ile 1000 arasında olmalı.'; end if;
  if p_oturum is not null and not exists (select 1 from public.oturumlar o join public.subeler s on s.ders_id = o.ders_id where o.id = p_oturum and s.id = v_sube) then
    raise exception 'Konu bu şubenin dersinden olmalı.'; end if;
  if p_en_yuksek < coalesce((select max(puan) from public.sinav_puanlari where sinav_id = p_id), 0) then
    raise exception 'Girilmiş bir puan en yüksek puandan büyük.'; end if;
  if p_id is null then
    insert into public.sinavlar (sube_id, ogretmen_id, ad, tarih, en_yuksek, oturum_id)
    values (v_sube, auth.uid(), left(btrim(p_ad), 120), coalesce(p_tarih, current_date), p_en_yuksek, p_oturum) returning id into v_id;
  else
    update public.sinavlar set ad = left(btrim(p_ad), 120), tarih = coalesce(p_tarih, tarih), en_yuksek = p_en_yuksek,
      oturum_id = p_oturum, guncelleme = now() where id = p_id returning id into v_id;
  end if;
  return v_id;
end $$;

-- Sınav silinmez, kaldırılır (puanlar korunur). p_aktif=true geri getirir.
create or replace function public.ogt_sinav_kaldir(p_id uuid, p_aktif boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid;
begin
  select sube_id into v_sube from public.sinavlar where id = p_id;
  if v_sube is null or not public.sube_sahibi_mi(v_sube) then raise exception 'Bu sınavı değiştiremezsin.'; end if;
  update public.sinavlar set aktif = coalesce(p_aktif, false), guncelleme = now() where id = p_id;
end $$;

create or replace function public.ogt_sinavlar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.aktif_mi() and public.subeyi_gorur_mu(p_sube)) then raise exception 'Bu şubeyi göremezsin.'; end if;
  return jsonb_build_object(
    'yazabilir', public.sube_sahibi_mi(p_sube),
    'acik', public.modul_acik('sinav'),
    'ogrenci_sayisi', (select count(*)::int from public.ogrenciler where sube_id = p_sube and aktif),
    'konular', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'no', o.no, 'baslik', o.baslik) order by o.no)
                 from public.oturumlar o join public.subeler s on s.ders_id = o.ders_id where s.id = p_sube), '[]'::jsonb),
    'sinavlar', coalesce((select jsonb_agg(jsonb_build_object('id', sn.id, 'ad', sn.ad, 'tarih', sn.tarih, 'en_yuksek', sn.en_yuksek,
        'oturum_id', sn.oturum_id, 'aktif', sn.aktif, 'ort', public.sinav_ort(sn.id),
        'giren', (select count(*)::int from public.sinav_puanlari p where p.sinav_id = sn.id and p.puan is not null))
      order by sn.aktif desc, sn.tarih desc, sn.olusturma desc) from public.sinavlar sn where sn.sube_id = p_sube), '[]'::jsonb));
end $$;

create or replace function public.ogt_sinav_puanlar(p_sinav uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v public.sinavlar;
begin
  select * into v from public.sinavlar where id = p_sinav;
  if v.id is null or not (public.aktif_mi() and public.subeyi_gorur_mu(v.sube_id)) then raise exception 'Bu sınavı göremezsin.'; end if;
  return jsonb_build_object('sinav', jsonb_build_object('id', v.id, 'ad', v.ad, 'tarih', v.tarih, 'en_yuksek', v.en_yuksek, 'ort', public.sinav_ort(v.id)),
    'yazabilir', public.sube_sahibi_mi(v.sube_id),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'aktif', g.aktif,
        'puan', p.puan, 'girmedi', coalesce(p.girmedi, false)) order by g.aktif desc, public.ogrenci_adi(g))
      from public.ogrenciler g left join public.sinav_puanlari p on p.sinav_id = v.id and p.ogrenci_id = g.id
     where g.sube_id = v.sube_id and (g.aktif or p.ogrenci_id is not null)), '[]'::jsonb));
end $$;

-- p_puanlar: [{"ogrenci": uuid, "puan": sayı | null, "girmedi": bool}]. Puanı boş ve girmedi değilse kayıt kalkar.
create or replace function public.ogt_sinav_puan_kaydet(p_sinav uuid, p_puanlar jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.sinavlar; x jsonb; v_ogr uuid; v_puan numeric; v_gir boolean; v_n int := 0;
begin
  select * into v from public.sinavlar where id = p_sinav;
  if v.id is null or not public.sube_sahibi_mi(v.sube_id) then raise exception 'Bu sınava puan giremezsin.'; end if;
  if jsonb_typeof(coalesce(p_puanlar, '[]'::jsonb)) <> 'array' then raise exception 'Puan listesi geçersiz.'; end if;
  for x in select * from jsonb_array_elements(coalesce(p_puanlar, '[]'::jsonb)) loop
    v_ogr := nullif(x->>'ogrenci', '')::uuid;
    v_puan := nullif(x->>'puan', '')::numeric;
    v_gir := coalesce((x->>'girmedi')::boolean, false);
    if not exists (select 1 from public.ogrenciler where id = v_ogr and sube_id = v.sube_id) then raise exception 'Öğrenci bu şubede değil.'; end if;
    if v_puan is not null and (v_puan < 0 or v_puan > v.en_yuksek) then
      raise exception 'Puan 0 ile % arasında olmalı.', v.en_yuksek; end if;
    if v_gir then v_puan := null; end if;
    if v_puan is null and not v_gir then
      delete from public.sinav_puanlari where sinav_id = p_sinav and ogrenci_id = v_ogr;
    else
      insert into public.sinav_puanlari (sinav_id, ogrenci_id, puan, girmedi, guncelleme) values (p_sinav, v_ogr, round(v_puan, 1), v_gir, now())
      on conflict (sinav_id, ogrenci_id) do update set puan = excluded.puan, girmedi = excluded.girmedi, guncelleme = now();
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('kaydedilen', v_n, 'ort', public.sinav_ort(p_sinav));
end $$;

-- ================================================================ 8. YETKİLER
revoke all on function
  public.yedek_yazar_mi(uuid), public.sinav_ort(uuid), public.takip_sube_sayilari(uuid),
  public.takip_ozet(uuid), public.takip_sube(uuid), public.takip_sube_ayar(uuid, smallint, smallint),
  public.takip_yedek_kaydet(uuid, uuid, text, date, text, text), public.takip_yedek_durum(uuid, text), public.takip_yedek_al(uuid),
  public.ogt_sinav_kaydet(uuid, uuid, text, date, numeric, uuid), public.ogt_sinav_kaldir(uuid, boolean), public.ogt_sinavlar(uuid),
  public.ogt_sinav_puanlar(uuid), public.ogt_sinav_puan_kaydet(uuid, jsonb)
  from public, anon, authenticated;

grant execute on function
  public.takip_ozet(uuid), public.takip_sube(uuid), public.takip_sube_ayar(uuid, smallint, smallint),
  public.takip_yedek_kaydet(uuid, uuid, text, date, text, text), public.takip_yedek_durum(uuid, text), public.takip_yedek_al(uuid),
  public.ogt_sinav_kaydet(uuid, uuid, text, date, numeric, uuid), public.ogt_sinav_kaldir(uuid, boolean), public.ogt_sinavlar(uuid),
  public.ogt_sinav_puanlar(uuid), public.ogt_sinav_puan_kaydet(uuid, jsonb)
  to authenticated;

commit;
