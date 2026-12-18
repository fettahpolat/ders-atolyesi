-- Ders Atölyesi · 21: Ödev, klavye oyunu sonuçları, toplu ve ekip mesajları, istek/öneri, zümre denetimi
-- Fettah'ın el yazısı talimatları (2026-12-18). Hiçbir tablo ya da satır silinmez; mevcut veriler aynen kalır.
--
-- Yeni tablolar (hepsine yalnız RPC ile erişilir, doğrudan okuma/yazma izni yok):
--   * odevler, odev_teslim       : öğretmen şubesine ödev verir, öğrenci kendi girişiyle teslim eder.
--   * klavye_sonuc               : öğrencinin klavye (on parmak) dersi sonuçları.
--   * personel_mesajlar          : öğretmen ↔ öğretmen / yönetici yazışması (toplu gönderme dahil).
-- Değişen tablo:
--   * geri_bildirim              : tur (istek/oneri/sorun) ve ogrenci_id sütunları; öğrenci de istek gönderebilir.
-- Yeni RPC'ler:
--   istek_gonder, isteklerim, istek_listesi, ogr_istek_gonder, ogr_isteklerim
--   ogt_odev_kaydet, ogt_odev_kaldir, ogt_odevler, ogt_odev_teslimler, ogt_teslim_degerlendir, ogr_odevler, ogr_odev_teslim
--   ogr_klavye_kaydet, ogr_klavye_sonuclarim
--   ogt_toplu_mesaj
--   pm_kisiler, pm_yazisma, pm_gonder, pm_okunmamis
--   yon_kurumlar, yon_ogretmenler, yon_ogretmen_detay, yon_ogrenci_detay, ogrenciyi_gorur_mu
-- 18'deki ogt_ogrenci_profil ve ogt_ogrenci_proje_indir: şubeyi görebilen yönetici (zümre başkanı, kurum
-- yöneticisi, koordinatör) de salt okunur açabilir. ogt_ogrenci_mesajlar: mesajlar yalnız şubenin
-- öğretmenine görünür (KVKK); başkası açınca boş liste ve "gizli" bilgisi döner, hata vermez.
-- Tekrar çalıştırılabilir.

begin;

-- ================================================================ 0. MODÜLLER
insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('odev',           'Ödevler',            'Öğretmen şubesine ödev verir, öğrenci portfolyosundan teslim eder.', 'ogretmen', null, 70, true),
  ('klavye',         'Klavye oyunları',    'On parmak klavye dersleri ve oyunları; öğrenci sonuçları kaydedilir.', 'ogretmen', null, 80, true),
  ('personel_mesaj', 'Ekip mesajları',     'Öğretmenler ve yöneticiler birbirine mesaj yazar.', 'ogretmen', null, 90, true)
on conflict (kod) do nothing;

-- ================================================================ 1. YARDIMCI: öğrenciyi görebilir mi
-- Şubenin öğretmeni ya da şubeyi görebilen yönetici (zümre, kurum, tüm görme yetkisi).
create or replace function public.ogrenciyi_gorur_mu(p_ogrenci uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.ogrenciler g
     where g.id = p_ogrenci
       and (public.mesaj_ogretmeni_mi(g.id) or public.subeyi_gorur_mu(g.sube_id)))
$$;

-- 18'deki salt okunur öğrenci görünümü RPC'lerinin kapısını genişlet (gövde aynen kalır).
do $$
declare v text; f text;
begin
  foreach f in array array['public.ogt_ogrenci_profil(uuid)', 'public.ogt_ogrenci_proje_indir(uuid, uuid)'] loop
    v := pg_get_functiondef(f::regprocedure);
    if position('mesaj_ogretmeni_mi(p_ogrenci_id)' in v) > 0 then
      execute replace(v, 'not public.mesaj_ogretmeni_mi(p_ogrenci_id)', 'not public.ogrenciyi_gorur_mu(p_ogrenci_id)');
    end if;
  end loop;
end $$;

create or replace function public.ogt_ogrenci_mesajlar(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_sube public.subeler;
  v_liste jsonb;
begin
  if p_ogrenci_id is null or not public.ogrenciyi_gorur_mu(p_ogrenci_id) then
    raise exception 'Bu öğrencinin mesajlarını göremezsin.';
  end if;
  select s.* into v_sube from public.subeler s join public.ogrenciler g on g.sube_id = s.id where g.id = p_ogrenci_id;
  if not public.mesaj_ogretmeni_mi(p_ogrenci_id) then
    -- Öğrenci–öğretmen yazışması yalnız şubenin öğretmenine açıktır.
    return jsonb_build_object('acik', false, 'gizli', true,
      'ogretmen_ad', (select ad_soyad from public.profiller where id = v_sube.ogretmen_id),
      'okunmamis', 0, 'mesajlar', '[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(public.mesaj_satiri(m) order by m.olusturma), '[]'::jsonb) into v_liste
    from (select * from public.mesajlar where ogrenci_id = p_ogrenci_id order by olusturma desc limit 200) m;
  return jsonb_build_object(
    'acik', public.modul_acik('mesaj') and v_sube.ogretmen_id is not null,
    'ogretmen_ad', (select ad_soyad from public.profiller where id = v_sube.ogretmen_id),
    'okunmamis', (select count(*)::int from public.mesajlar
                   where ogrenci_id = p_ogrenci_id and yon = 'ogt' and okundu is null),
    'mesajlar', v_liste);
end $$;

-- ================================================================ 2. İSTEK VE ÖNERİ
alter table public.geri_bildirim add column if not exists tur text not null default 'oneri';
alter table public.geri_bildirim add column if not exists ogrenci_id uuid references public.ogrenciler(id) on delete set null;
alter table public.geri_bildirim alter column gonderen drop not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'geri_bildirim_tur_kontrol') then
    alter table public.geri_bildirim add constraint geri_bildirim_tur_kontrol check (tur in ('istek','oneri','sorun'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'geri_bildirim_kimden_kontrol') then
    alter table public.geri_bildirim add constraint geri_bildirim_kimden_kontrol check (gonderen is not null or ogrenci_id is not null);
  end if;
end $$;
create index if not exists geri_bildirim_ogrenci on public.geri_bildirim (ogrenci_id) where ogrenci_id is not null;

create or replace function public.istek_satiri(g public.geri_bildirim)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'tur', g.tur, 'konu', g.konu, 'aciklama', g.aciklama, 'sayfa', g.sayfa,
    'durum', g.durum, 'yanit', g.yanit, 'olusturma', g.olusturma, 'guncelleme', g.guncelleme)
$$;

-- Personel: aktif her hesap gönderebilir (eski oneri_gonder yetkisi şartı kalktı).
create or replace function public.istek_gonder(p_tur text, p_konu text, p_aciklama text default '', p_sayfa text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.geri_bildirim;
begin
  if not public.aktif_mi() then raise exception 'İstek göndermek için hesabının onaylı olması gerekir.'; end if;
  if coalesce(p_tur, '') not in ('istek','oneri','sorun') then raise exception 'Tür seçilmedi.'; end if;
  if char_length(btrim(coalesce(p_konu, ''))) < 2 then raise exception 'Konu en az 2 harf olmalı.'; end if;
  if (select count(*) from public.geri_bildirim where gonderen = auth.uid() and olusturma > now() - interval '1 day') >= 30 then
    raise exception 'Bugün çok sayıda istek gönderdin. Yarın tekrar dene.';
  end if;
  insert into public.geri_bildirim (gonderen, tur, konu, aciklama, sayfa)
  values (auth.uid(), p_tur, left(btrim(p_konu), 120), left(coalesce(p_aciklama, ''), 2000), left(coalesce(p_sayfa, ''), 200))
  returning * into v;
  return public.istek_satiri(v);
end $$;

create or replace function public.isteklerim()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(public.istek_satiri(g) order by g.olusturma desc), '[]'::jsonb)
    from public.geri_bildirim g where g.gonderen = auth.uid()
$$;

-- Yönetici (oneri_yonet): bütün istekler, gönderenin adıyla (öğrenciyse şube ve kurum).
create or replace function public.istek_listesi()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.yetkim('oneri_yonet') then raise exception 'Bu işlem için yetkin yok'; end if;
  return coalesce((
    select jsonb_agg(public.istek_satiri(g) || jsonb_build_object(
             'kimden', case when g.ogrenci_id is not null
                         then coalesce(nullif(btrim(o.gorunen_ad), ''), o.etiket) || ' (öğrenci, ' || coalesce(s.ad, '') || coalesce(', ' || k.ad, '') || ')'
                         else coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta, 'Personel') end,
             'ogrenci', g.ogrenci_id is not null)
           order by (g.durum = 'yapildi'), g.olusturma desc)
      from public.geri_bildirim g
      left join public.profiller p on p.id = g.gonderen
      left join public.ogrenciler o on o.id = g.ogrenci_id
      left join public.subeler s on s.id = o.sube_id
      left join public.kurumlar k on k.id = s.kurum_id), '[]'::jsonb);
end $$;

-- Öğrenci: kendi girişiyle (token) istek gönderir; günde en çok 10.
create or replace function public.ogr_istek_gonder(p_token text, p_tur text, p_konu text, p_aciklama text default '', p_sayfa text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid; v public.geri_bildirim;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu. Lütfen tekrar giriş yap.'; end if;
  if coalesce(p_tur, '') not in ('istek','oneri','sorun') then raise exception 'Tür seçilmedi.'; end if;
  if char_length(btrim(coalesce(p_konu, ''))) < 2 then raise exception 'Konu en az 2 harf olmalı.'; end if;
  if (select count(*) from public.geri_bildirim where ogrenci_id = v_ogr and olusturma > now() - interval '1 day') >= 10 then
    raise exception 'Bugün çok sayıda istek gönderdin. Yarın tekrar dene.';
  end if;
  insert into public.geri_bildirim (gonderen, ogrenci_id, tur, konu, aciklama, sayfa)
  values (null, v_ogr, p_tur, left(btrim(p_konu), 120), left(coalesce(p_aciklama, ''), 1000), left(coalesce(p_sayfa, ''), 200))
  returning * into v;
  return public.istek_satiri(v);
end $$;

create or replace function public.ogr_isteklerim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu. Lütfen tekrar giriş yap.'; end if;
  return coalesce((select jsonb_agg(public.istek_satiri(g) order by g.olusturma desc)
                     from public.geri_bildirim g where g.ogrenci_id = v_ogr), '[]'::jsonb);
end $$;

-- ================================================================ 3. ÖDEV
create table if not exists public.odevler (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  ogretmen_id uuid references public.profiller(id) on delete set null default auth.uid(),
  baslik      text not null check (char_length(btrim(baslik)) between 2 and 120),
  aciklama    text not null default '' check (char_length(aciklama) <= 4000),
  link        text check (link is null or (char_length(link) <= 400 and link ~ '^https?://')),
  son_tarih   date,
  aktif       boolean not null default true,
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now()
);
create index if not exists odevler_sube on public.odevler (sube_id, olusturma desc);

create table if not exists public.odev_teslim (
  odev_id       uuid not null references public.odevler(id) on delete cascade,
  ogrenci_id    uuid not null references public.ogrenciler(id) on delete cascade,
  metin         text check (metin is null or char_length(metin) <= 4000),
  link          text check (link is null or (char_length(link) <= 400 and link ~ '^https?://')),
  durum         text not null default 'teslim' check (durum in ('teslim','tamam','tekrar')),
  ogretmen_notu text check (ogretmen_notu is null or char_length(ogretmen_notu) <= 1000),
  seviye        smallint check (seviye between 1 and 3),
  teslim        timestamptz not null default now(),
  degerlendirme timestamptz,
  primary key (odev_id, ogrenci_id)
);
create index if not exists odev_teslim_ogr on public.odev_teslim (ogrenci_id);

alter table public.odevler enable row level security;
alter table public.odev_teslim enable row level security;
revoke all on public.odevler, public.odev_teslim from public, anon, authenticated;

create or replace function public.sube_sahibi_mi(p_sube uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (select 1 from public.subeler where id = p_sube and ogretmen_id = auth.uid())
$$;

create or replace function public.odev_satiri(o public.odevler)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', o.id, 'sube_id', o.sube_id, 'baslik', o.baslik, 'aciklama', o.aciklama, 'link', o.link,
    'son_tarih', o.son_tarih, 'aktif', o.aktif, 'olusturma', o.olusturma)
$$;

create or replace function public.ogt_odev_kaydet(p_id uuid, p_sube uuid, p_baslik text, p_aciklama text default '',
  p_link text default null, p_son_tarih date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.odevler; v_link text := nullif(btrim(coalesce(p_link, '')), '');
begin
  if not public.modul_acik('odev') then raise exception 'Ödev modülü şu an kapalı.'; end if;
  if char_length(btrim(coalesce(p_baslik, ''))) < 2 then raise exception 'Ödev başlığı en az 2 harf olmalı.'; end if;
  if v_link is not null and v_link !~ '^https?://' then raise exception 'Bağlantı http:// ya da https:// ile başlamalı.'; end if;
  if p_id is null then
    if not public.sube_sahibi_mi(p_sube) then raise exception 'Yalnız kendi şubene ödev verebilirsin.'; end if;
    insert into public.odevler (sube_id, ogretmen_id, baslik, aciklama, link, son_tarih)
    values (p_sube, auth.uid(), left(btrim(p_baslik), 120), left(coalesce(p_aciklama, ''), 4000), left(v_link, 400), p_son_tarih)
    returning * into v;
  else
    select * into v from public.odevler where id = p_id;
    if v.id is null or not public.sube_sahibi_mi(v.sube_id) then raise exception 'Bu ödevi değiştiremezsin.'; end if;
    update public.odevler set baslik = left(btrim(p_baslik), 120), aciklama = left(coalesce(p_aciklama, ''), 4000),
      link = left(v_link, 400), son_tarih = p_son_tarih, guncelleme = now()
     where id = p_id returning * into v;
  end if;
  return public.odev_satiri(v);
end $$;

-- Ödev silinmez, kaldırılır (öğrenci teslimleri korunur). p_aktif=true geri getirir.
create or replace function public.ogt_odev_kaldir(p_id uuid, p_aktif boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid;
begin
  select sube_id into v_sube from public.odevler where id = p_id;
  if v_sube is null or not public.sube_sahibi_mi(v_sube) then raise exception 'Bu ödevi değiştiremezsin.'; end if;
  update public.odevler set aktif = coalesce(p_aktif, false), guncelleme = now() where id = p_id;
end $$;

-- Şubenin ödevleri ve teslim sayıları (şubeyi gören herkes okur).
create or replace function public.ogt_odevler(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.aktif_mi() and public.subeyi_gorur_mu(p_sube)) then raise exception 'Bu şubeyi göremezsin.'; end if;
  return jsonb_build_object(
    'yazabilir', public.sube_sahibi_mi(p_sube),
    'ogrenci_sayisi', (select count(*)::int from public.ogrenciler where sube_id = p_sube and aktif),
    'odevler', coalesce((select jsonb_agg(public.odev_satiri(o) || jsonb_build_object(
        'teslim', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id),
        'bekleyen', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id and t.durum = 'teslim'))
      order by o.aktif desc, o.olusturma desc) from public.odevler o where o.sube_id = p_sube), '[]'::jsonb));
end $$;

create or replace function public.ogt_odev_teslimler(p_odev uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v public.odevler;
begin
  select * into v from public.odevler where id = p_odev;
  if v.id is null or not (public.aktif_mi() and public.subeyi_gorur_mu(v.sube_id)) then raise exception 'Bu ödevi göremezsin.'; end if;
  return jsonb_build_object('odev', public.odev_satiri(v), 'yazabilir', public.sube_sahibi_mi(v.sube_id),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object(
        'id', g.id, 'ad', coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket),
        'metin', t.metin, 'link', t.link, 'durum', t.durum, 'ogretmen_notu', t.ogretmen_notu, 'seviye', t.seviye, 'teslim', t.teslim)
      order by (t.ogrenci_id is null), coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket))
      from public.ogrenciler g left join public.odev_teslim t on t.odev_id = v.id and t.ogrenci_id = g.id
     where g.sube_id = v.sube_id and (g.aktif or t.ogrenci_id is not null)), '[]'::jsonb));
end $$;

create or replace function public.ogt_teslim_degerlendir(p_odev uuid, p_ogrenci uuid, p_durum text, p_not text default null, p_seviye smallint default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid;
begin
  select sube_id into v_sube from public.odevler where id = p_odev;
  if v_sube is null or not public.sube_sahibi_mi(v_sube) then raise exception 'Bu ödevi değerlendiremezsin.'; end if;
  if coalesce(p_durum, '') not in ('tamam','tekrar','teslim') then raise exception 'Geçersiz durum.'; end if;
  if p_seviye is not null and p_seviye not between 1 and 3 then raise exception 'Seviye 1-3 arası olmalı.'; end if;
  update public.odev_teslim set durum = p_durum, ogretmen_notu = nullif(left(btrim(coalesce(p_not, '')), 1000), ''),
    seviye = p_seviye, degerlendirme = now()
   where odev_id = p_odev and ogrenci_id = p_ogrenci;
  if not found then raise exception 'Bu öğrenci henüz teslim etmedi.'; end if;
end $$;

-- Öğrenci: şubesinin açık ödevleri ve kendi teslimi.
create or replace function public.ogr_odevler(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid; v_sube uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu. Lütfen tekrar giriş yap.'; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  return jsonb_build_object('acik', public.modul_acik('odev'),
    'odevler', coalesce((select jsonb_agg(public.odev_satiri(o) || jsonb_build_object(
        'teslim', case when t.odev_id is null then null else jsonb_build_object('metin', t.metin, 'link', t.link, 'durum', t.durum,
                  'ogretmen_notu', t.ogretmen_notu, 'seviye', t.seviye, 'teslim', t.teslim) end)
      order by (t.durum = 'tamam') nulls first, o.son_tarih nulls last, o.olusturma desc)
      from public.odevler o left join public.odev_teslim t on t.odev_id = o.id and t.ogrenci_id = v_ogr
     where o.sube_id = v_sube and o.aktif), '[]'::jsonb));
end $$;

create or replace function public.ogr_odev_teslim(p_token text, p_odev uuid, p_metin text default null, p_link text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid; v public.odevler; v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_link text := nullif(btrim(coalesce(p_link, '')), ''); v_durum text;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu. Lütfen tekrar giriş yap.'; end if;
  if not public.modul_acik('odev') then raise exception 'Ödevler şu an kapalı.'; end if;
  select o.* into v from public.odevler o join public.ogrenciler g on g.sube_id = o.sube_id
   where o.id = p_odev and g.id = v_ogr and o.aktif;
  if v.id is null then raise exception 'Ödev bulunamadı.'; end if;
  if v_metin is null and v_link is null then raise exception 'Bir cevap yaz ya da bağlantı ekle.'; end if;
  if v_link is not null and v_link !~ '^https?://' then raise exception 'Bağlantı http:// ya da https:// ile başlamalı.'; end if;
  select durum into v_durum from public.odev_teslim where odev_id = p_odev and ogrenci_id = v_ogr;
  if v_durum = 'tamam' then raise exception 'Bu ödev öğretmenin tarafından tamamlandı olarak işaretlendi.'; end if;
  insert into public.odev_teslim (odev_id, ogrenci_id, metin, link, durum, teslim)
  values (p_odev, v_ogr, left(v_metin, 4000), left(v_link, 400), 'teslim', now())
  on conflict (odev_id, ogrenci_id) do update set metin = excluded.metin, link = excluded.link, durum = 'teslim', teslim = now();
  return jsonb_build_object('tamam', true);
end $$;

-- ================================================================ 4. KLAVYE OYUNU SONUÇLARI
create table if not exists public.klavye_sonuc (
  id          bigint generated always as identity primary key,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  ders        text not null check (ders ~ '^[a-z0-9_-]{1,40}$'),
  wpm         smallint not null check (wpm between 0 and 300),
  dogruluk    smallint not null check (dogruluk between 0 and 100),
  sure        int not null default 0 check (sure between 0 and 7200),
  olusturma   timestamptz not null default now()
);
create index if not exists klavye_sonuc_ogr on public.klavye_sonuc (ogrenci_id, ders);
alter table public.klavye_sonuc enable row level security;
revoke all on public.klavye_sonuc from public, anon, authenticated;

create or replace function public.ogr_klavye_kaydet(p_token text, p_ders text, p_wpm int, p_dogruluk int, p_sure int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('klavye') then return jsonb_build_object('kaydedildi', false); end if;
  if (select count(*) from public.klavye_sonuc where ogrenci_id = v_ogr and olusturma > now() - interval '1 day') >= 300 then
    return jsonb_build_object('kaydedildi', false);
  end if;
  insert into public.klavye_sonuc (ogrenci_id, ders, wpm, dogruluk, sure)
  values (v_ogr, coalesce(nullif(left(regexp_replace(lower(coalesce(p_ders, '')), '[^a-z0-9_-]', '', 'g'), 40), ''), 'serbest'), greatest(0, least(300, coalesce(p_wpm, 0))),
          greatest(0, least(100, coalesce(p_dogruluk, 0))), greatest(0, least(7200, coalesce(p_sure, 0))));
  return jsonb_build_object('kaydedildi', true);
end $$;

create or replace function public.klavye_ozeti(p_ogrenci uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('ders', ders, 'en_iyi_wpm', mw, 'en_iyi_dogruluk', md, 'deneme', n, 'son', son) order by ders), '[]'::jsonb)
    from (select ders, max(wpm) mw, max(dogruluk) md, count(*) n, max(olusturma) son
            from public.klavye_sonuc where ogrenci_id = p_ogrenci group by ders) x
$$;

create or replace function public.ogr_klavye_sonuclarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  return public.klavye_ozeti(v_ogr);
end $$;

-- ================================================================ 5. TOPLU MESAJ (öğretmen → şubedeki öğrenciler)
create or replace function public.ogt_toplu_mesaj(p_sube uuid, p_metin text, p_ogrenciler uuid[] default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_metin text := nullif(btrim(coalesce(p_metin, '')), ''); v_n int;
begin
  if not public.sube_sahibi_mi(p_sube) then raise exception 'Yalnız kendi şubene toplu mesaj gönderebilirsin.'; end if;
  if not public.modul_acik('mesaj') then raise exception 'Mesajlaşma şu an kapalı.'; end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  insert into public.mesajlar (sube_id, ogrenci_id, ogretmen_id, yon, metin)
  select g.sube_id, g.id, auth.uid(), 'ogt', left(v_metin, 2000)
    from public.ogrenciler g
   where g.sube_id = p_sube and g.aktif and (p_ogrenciler is null or g.id = any(p_ogrenciler));
  get diagnostics v_n = row_count;
  return jsonb_build_object('gonderilen', v_n);
end $$;

-- ================================================================ 6. EKİP MESAJLARI (personel ↔ personel)
create table if not exists public.personel_mesajlar (
  id         uuid primary key default gen_random_uuid(),
  gonderen   uuid not null references public.profiller(id) on delete cascade,
  alici      uuid not null references public.profiller(id) on delete cascade,
  metin      text not null check (char_length(metin) between 1 and 2000),
  toplu      uuid,
  okundu     timestamptz,
  olusturma  timestamptz not null default now(),
  check (gonderen <> alici)
);
create index if not exists pm_alici on public.personel_mesajlar (alici, olusturma desc);
create index if not exists pm_gonderen on public.personel_mesajlar (gonderen, olusturma desc);
alter table public.personel_mesajlar enable row level security;
revoke all on public.personel_mesajlar from public, anon, authenticated;

-- Aktif personel listesi: ad, unvan, kurumlar, son mesaj ve okunmamış sayısı.
create or replace function public.pm_kisiler()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.'; end if;
  return coalesce((
    select jsonb_agg(x order by (x->>'son_zaman') desc nulls last, x->>'ad') from (
      select jsonb_build_object(
        'id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), split_part(p.eposta, '@', 1)),
        'unvan', (select u.ad from public.unvanlar u where u.kod = p.unvan),
        'kurumlar', coalesce((select jsonb_agg(distinct k.ad) from public.kurum_uyeleri ku join public.kurumlar k on k.id = ku.kurum_id
                                where ku.kisi_id = p.id), '[]'::jsonb),
        'foto', case when coalesce(p.foto, '') ~ '^data:image/(jpeg|png|webp);base64,' and char_length(p.foto) < 120000 then p.foto else null end,
        'son_zaman', (select max(m.olusturma) from public.personel_mesajlar m
                       where (m.gonderen = auth.uid() and m.alici = p.id) or (m.gonderen = p.id and m.alici = auth.uid())),
        'son_metin', (select left(m.metin, 80) from public.personel_mesajlar m
                       where (m.gonderen = auth.uid() and m.alici = p.id) or (m.gonderen = p.id and m.alici = auth.uid())
                       order by m.olusturma desc limit 1),
        'okunmamis', (select count(*)::int from public.personel_mesajlar m
                       where m.gonderen = p.id and m.alici = auth.uid() and m.okundu is null)) as x
      from public.profiller p
     where p.durum = 'aktif' and p.id <> auth.uid()) q), '[]'::jsonb);
end $$;

create or replace function public.pm_yazisma(p_kisi uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.'; end if;
  update public.personel_mesajlar set okundu = now() where gonderen = p_kisi and alici = auth.uid() and okundu is null;
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'ben', m.gonderen = auth.uid(), 'metin', m.metin,
           'okundu', m.okundu, 'olusturma', m.olusturma, 'toplu', m.toplu is not null) order by m.olusturma), '[]'::jsonb)
    into v
    from (select * from public.personel_mesajlar
           where (gonderen = auth.uid() and alici = p_kisi) or (gonderen = p_kisi and alici = auth.uid())
           order by olusturma desc limit 300) m;
  return v;
end $$;

create or replace function public.pm_gonder(p_alicilar uuid[], p_metin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_metin text := nullif(btrim(coalesce(p_metin, '')), ''); v_n int; v_toplu uuid;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.'; end if;
  if not public.modul_acik('personel_mesaj') then raise exception 'Ekip mesajları şu an kapalı.'; end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if p_alicilar is null or cardinality(p_alicilar) = 0 then raise exception 'Alıcı seçilmedi.'; end if;
  if cardinality(p_alicilar) > 300 then raise exception 'Tek seferde en çok 300 kişiye gönderilebilir.'; end if;
  if (select count(*) from public.personel_mesajlar where gonderen = auth.uid() and olusturma > now() - interval '1 hour') > 1500 then
    raise exception 'Çok sayıda mesaj gönderdin. Biraz sonra tekrar dene.';
  end if;
  if cardinality(p_alicilar) > 1 then v_toplu := gen_random_uuid(); end if;
  insert into public.personel_mesajlar (gonderen, alici, metin, toplu)
  select auth.uid(), p.id, left(v_metin, 2000), v_toplu
    from public.profiller p where p.id = any(p_alicilar) and p.durum = 'aktif' and p.id <> auth.uid();
  get diagnostics v_n = row_count;
  return jsonb_build_object('gonderilen', v_n);
end $$;

create or replace function public.pm_okunmamis()
returns int language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then
    (select count(*)::int from public.personel_mesajlar where alici = auth.uid() and okundu is null) else 0 end
$$;

-- ================================================================ 7. ZÜMRE / YÖNETİCİ DENETİMİ (salt okunur)
create or replace function public.denetci_mi()
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.yetkim('zumre_gor') or public.yetkim('tum_gor') or public.yetkim('kurum_gor') or public.tam_yetkili())
$$;

create or replace function public.ogrenci_adi(g public.ogrenciler)
returns text language sql immutable as $$
  select coalesce(nullif(btrim(g.ad_soyad), ''), nullif(btrim(g.gorunen_ad), ''), g.etiket)
$$;

-- Görebildiği kurumlar: öğretmen ve şube sayısıyla.
create or replace function public.yon_kurumlar()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.denetci_mi() then raise exception 'Bu sayfa için yetkin yok.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur,
             'sube', (select count(*)::int from public.subeler s where s.kurum_id = k.id and public.subeyi_gorur_mu(s.id)),
             'ogretmen', (select count(distinct x)::int from (
                 select s.ogretmen_id x from public.subeler s where s.kurum_id = k.id and s.ogretmen_id is not null and public.subeyi_gorur_mu(s.id)
                 union select ku.kisi_id from public.kurum_uyeleri ku where ku.kurum_id = k.id and ku.gorev = 'ogretmen' and public.kurumu_gorur_mu(k.id)) t))
           order by k.ad)
      from public.kurumlar k
     where k.aktif and (public.kurumu_gorur_mu(k.id)
        or exists (select 1 from public.subeler s where s.kurum_id = k.id and public.subeyi_gorur_mu(s.id)))), '[]'::jsonb);
end $$;

-- Kurumdaki öğretmenler: şube, öğrenci, ders ve son yoklama özeti.
create or replace function public.yon_ogretmenler(p_kurum uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.denetci_mi() then raise exception 'Bu sayfa için yetkin yok.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta), 'eposta', p.eposta,
             'unvan', (select u.ad from public.unvanlar u where u.kod = p.unvan), 'durum', p.durum,
             'sube', (select count(*)::int from public.subeler s where s.ogretmen_id = p.id and s.kurum_id = p_kurum and public.subeyi_gorur_mu(s.id)),
             'ogrenci', (select count(*)::int from public.ogrenciler g join public.subeler s on s.id = g.sube_id
                          where s.ogretmen_id = p.id and s.kurum_id = p_kurum and g.aktif and public.subeyi_gorur_mu(s.id)),
             'dersler', coalesce((select jsonb_agg(distinct d.ad) from public.subeler s join public.dersler d on d.id = s.ders_id
                          where s.ogretmen_id = p.id and s.kurum_id = p_kurum and public.subeyi_gorur_mu(s.id)), '[]'::jsonb),
             'son_yoklama', (select max(y.tarih) from public.yoklamalar y join public.subeler s on s.id = y.sube_id
                          where s.ogretmen_id = p.id and s.kurum_id = p_kurum and public.subeyi_gorur_mu(s.id)))
           order by coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta))
      from public.profiller p
     where p.id in (select s.ogretmen_id from public.subeler s where s.kurum_id = p_kurum and s.ogretmen_id is not null and public.subeyi_gorur_mu(s.id)
                    union select ku.kisi_id from public.kurum_uyeleri ku where ku.kurum_id = p_kurum and ku.gorev = 'ogretmen' and public.kurumu_gorur_mu(p_kurum))
  ), '[]'::jsonb);
end $$;

-- Bir öğretmenin şubeleri (kurum verilirse o kurumdaki): ders, plan, yoklamalar, öğrenciler, ödevler.
create or replace function public.yon_ogretmen_detay(p_ogretmen uuid, p_kurum uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.denetci_mi() then raise exception 'Bu sayfa için yetkin yok.'; end if;
  return jsonb_build_object(
    'ogretmen', (select jsonb_build_object('id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta), 'eposta', p.eposta,
                   'unvan', (select u.ad from public.unvanlar u where u.kod = p.unvan), 'durum', p.durum)
                   from public.profiller p where p.id = p_ogretmen),
    'ders_secimleri', coalesce((select jsonb_agg(jsonb_build_object('ders', d.ad, 'kod', d.kod, 'durum', od.durum) order by d.ad)
                   from public.ogretmen_ders od join public.dersler d on d.id = od.ders_id where od.ogretmen_id = p_ogretmen), '[]'::jsonb),
    'subeler', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.id, 'ad', s.ad, 'kurum', k.ad, 'ders_gunu', s.ders_gunu, 'baslangic', s.baslangic,
        'ders', jsonb_build_object('kod', d.kod, 'ad', d.ad, 'renk', d.renk, 'renk_acik', d.renk_acik, 'sinif', d.sinif),
        'toplam_oturum', (select count(*)::int from public.oturumlar o where o.ders_id = s.ders_id),
        'guncel', (select jsonb_build_object('no', o.no, 'baslik', o.baslik, 'kod', o.kod) from public.oturumlar o where o.id = s.guncel_oturum_id),
        'mufredat', coalesce((select jsonb_agg(jsonb_build_object('no', o.no, 'baslik', o.baslik, 'kod', o.kod,
                       'islendi', exists (select 1 from public.yoklamalar y where y.sube_id = s.id and y.oturum_id = o.id)) order by o.no)
                     from public.oturumlar o where o.ders_id = s.ders_id), '[]'::jsonb),
        'yoklamalar', coalesce((select jsonb_agg(jsonb_build_object('tarih', y.tarih, 'oturum', (select o.no from public.oturumlar o where o.id = y.oturum_id),
                       'var', (select count(*)::int from public.yoklama_kayit r where r.yoklama_id = y.id and r.durum = 'var'),
                       'gec', (select count(*)::int from public.yoklama_kayit r where r.yoklama_id = y.id and r.durum = 'gec'),
                       'yok', (select count(*)::int from public.yoklama_kayit r where r.yoklama_id = y.id and r.durum = 'yok'),
                       'izinli', (select count(*)::int from public.yoklama_kayit r where r.yoklama_id = y.id and r.durum = 'izinli'))
                       order by y.tarih desc)
                     from public.yoklamalar y where y.sube_id = s.id), '[]'::jsonb),
        'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'aktif', g.aktif,
                       'katilim', (select case when count(*) = 0 then null else round(100.0 * count(*) filter (where r.durum in ('var','gec')) / count(*))::int end
                                     from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id where r.ogrenci_id = g.id and y.sube_id = s.id),
                       'proje', (select count(*)::int from public.ogrenci_projeleri pr where pr.ogrenci_id = g.id),
                       'odev', (select count(*)::int from public.odev_teslim t where t.ogrenci_id = g.id))
                       order by g.aktif desc, public.ogrenci_adi(g))
                     from public.ogrenciler g where g.sube_id = s.id), '[]'::jsonb),
        'odevler', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'baslik', o.baslik, 'son_tarih', o.son_tarih, 'aktif', o.aktif,
                       'teslim', (select count(*)::int from public.odev_teslim t where t.odev_id = o.id)) order by o.olusturma desc)
                     from public.odevler o where o.sube_id = s.id), '[]'::jsonb))
      order by k.ad, d.ad, s.ad)
      from public.subeler s join public.dersler d on d.id = s.ders_id left join public.kurumlar k on k.id = s.kurum_id
     where s.ogretmen_id = p_ogretmen and (p_kurum is null or s.kurum_id = p_kurum) and public.subeyi_gorur_mu(s.id)), '[]'::jsonb));
end $$;

-- Bir öğrencinin her şeyi (mesajlar hariç): kimlik, yoklama geçmişi, kazanımlar, projeler, ödevler, klavye.
create or replace function public.yon_ogrenci_detay(p_ogrenci uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare g public.ogrenciler; s public.subeler;
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  select * into g from public.ogrenciler where id = p_ogrenci;
  select * into s from public.subeler where id = g.sube_id;
  return jsonb_build_object(
    'ogrenci', jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'etiket', g.etiket, 'gorunen_ad', g.gorunen_ad, 'aktif', g.aktif,
      'yas', case when g.dogum_tarihi is not null then extract(year from age(current_date, g.dogum_tarihi))::int end,
      'onceki_bilgiler', g.onceki_bilgiler, 'yarismalar', g.yarismalar),
    'sube', jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum', (select ad from public.kurumlar where id = s.kurum_id),
      'ders', (select ad from public.dersler where id = s.ders_id),
      'ogretmen', (select coalesce(nullif(btrim(ad_soyad), ''), eposta) from public.profiller where id = s.ogretmen_id)),
    'yoklama', coalesce((select jsonb_agg(jsonb_build_object('tarih', y.tarih, 'durum', r.durum, 'katilim', r.katilim,
                 'oturum', (select o.no || '. ' || o.baslik from public.oturumlar o where o.id = y.oturum_id)) order by y.tarih desc)
               from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id where r.ogrenci_id = g.id), '[]'::jsonb),
    'kazanimlar', coalesce((select jsonb_agg(jsonb_build_object('oturum', o.no, 'baslik', o.baslik, 'seviye', kz.seviye) order by o.no)
               from public.kazanimlar kz join public.oturumlar o on o.id = kz.oturum_id where kz.ogrenci_id = g.id), '[]'::jsonb),
    'projeler', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'baslik', p.baslik, 'tur', p.tur, 'link', p.link, 'seviye', p.seviye,
                 'ogretmen_notu', p.ogretmen_notu, 'rozet', p.rozet, 'olusturma', p.olusturma) order by p.olusturma desc)
               from public.ogrenci_projeleri p where p.ogrenci_id = g.id), '[]'::jsonb),
    'odevler', coalesce((select jsonb_agg(jsonb_build_object('baslik', o.baslik, 'son_tarih', o.son_tarih,
                 'durum', t.durum, 'teslim', t.teslim, 'ogretmen_notu', t.ogretmen_notu, 'seviye', t.seviye) order by o.olusturma desc)
               from public.odevler o left join public.odev_teslim t on t.odev_id = o.id and t.ogrenci_id = g.id
              where o.sube_id = g.sube_id and (o.aktif or t.ogrenci_id is not null)), '[]'::jsonb),
    'klavye', public.klavye_ozeti(g.id),
    'mesajlar_gizli', not public.mesaj_ogretmeni_mi(g.id));
end $$;


-- ================================================================ 7b. MEB 2026-2027 TAKVİMİ: EKSİKLER (silme yok)
-- Kaynak: MEB 2026-2027 çalışma takvimi (ders yılı 14 Eylül 2026 – 25 Haziran 2027; 1. dönem sonu 22 Ocak;
-- 2. dönem 8 Şubat) ve 2027 resmî tatiller (Kurban Bayramı arifesi 15 Mayıs, yarım gün).
-- Tatillerin hepsi zaten vardı; burada yalnız eksik işaretler eklenir. Aynı gün aynı adla olay varsa eklenmez.
insert into public.takvim_olaylari (baslangic, bitis, tur, ad, ders_yok)
select v.b, v.b, v.tur, v.ad, false
  from (values (date '2027-01-22', 'etkinlik', '1. dönem sonu (karne günü)'),
               (date '2027-02-08', 'etkinlik', '2. dönem başlangıcı'),
               (date '2027-05-15', 'resmi_tatil', 'Kurban Bayramı arifesi (yarım gün)')) v(b, tur, ad)
 where exists (select 1 from public.takvim_turleri t where t.kod = v.tur)
   and not exists (select 1 from public.takvim_olaylari o where o.baslangic = v.b and o.ad = v.ad and o.kurum_id is null and o.sube_id is null);

-- ================================================================ 8. YETKİLER
revoke all on function
  public.ogrenciyi_gorur_mu(uuid), public.istek_satiri(public.geri_bildirim), public.istek_gonder(text, text, text, text),
  public.isteklerim(), public.istek_listesi(), public.ogr_istek_gonder(text, text, text, text, text), public.ogr_isteklerim(text),
  public.sube_sahibi_mi(uuid), public.odev_satiri(public.odevler), public.ogt_odev_kaydet(uuid, uuid, text, text, text, date),
  public.ogt_odev_kaldir(uuid, boolean), public.ogt_odevler(uuid), public.ogt_odev_teslimler(uuid),
  public.ogt_teslim_degerlendir(uuid, uuid, text, text, smallint), public.ogr_odevler(text), public.ogr_odev_teslim(text, uuid, text, text),
  public.ogr_klavye_kaydet(text, text, int, int, int), public.klavye_ozeti(uuid), public.ogr_klavye_sonuclarim(text),
  public.ogt_toplu_mesaj(uuid, text, uuid[]), public.pm_kisiler(), public.pm_yazisma(uuid), public.pm_gonder(uuid[], text), public.pm_okunmamis(),
  public.denetci_mi(), public.ogrenci_adi(public.ogrenciler), public.yon_kurumlar(), public.yon_ogretmenler(uuid),
  public.yon_ogretmen_detay(uuid, uuid), public.yon_ogrenci_detay(uuid)
  from public, anon, authenticated;

-- Personel (giriş yapmış)
grant execute on function
  public.istek_gonder(text, text, text, text), public.isteklerim(), public.istek_listesi(),
  public.ogt_odev_kaydet(uuid, uuid, text, text, text, date), public.ogt_odev_kaldir(uuid, boolean), public.ogt_odevler(uuid),
  public.ogt_odev_teslimler(uuid), public.ogt_teslim_degerlendir(uuid, uuid, text, text, smallint),
  public.ogt_toplu_mesaj(uuid, text, uuid[]), public.pm_kisiler(), public.pm_yazisma(uuid), public.pm_gonder(uuid[], text), public.pm_okunmamis(),
  public.denetci_mi(), public.yon_kurumlar(), public.yon_ogretmenler(uuid), public.yon_ogretmen_detay(uuid, uuid), public.yon_ogrenci_detay(uuid)
  to authenticated;
-- Öğrenci (token ile; giriş yapmamış tarayıcı da çağırır)
grant execute on function
  public.ogr_istek_gonder(text, text, text, text, text), public.ogr_isteklerim(text), public.ogr_odevler(text),
  public.ogr_odev_teslim(text, uuid, text, text), public.ogr_klavye_kaydet(text, text, int, int, int), public.ogr_klavye_sonuclarim(text)
  to anon, authenticated;

commit;
