-- Ders Atölyesi · 30: Öğretmenin kendi müfredatı, konu kaynakları, öğretmen soruları, "işledim" tiki
-- Fettah'ın isteği (2026-12-21): "Müfredat geliştirme yapmak için öğretmenin herşeyi ekleyebilmesi lazım.
-- Müfredatta olan her şeyin silinmesi, eklenmesi, aktif edilip edilmemesi ... ve her öğretmen ana müfredata
-- ilave ekleme yapıp kendine göre özelleştirmesi, sınav konu soruları ekleyebilmesi, video, resim, site linki,
-- uygulama linki, YouTube linki ekleyebilmesi. Her işlediği konuyu işledim diye seçip kaldırma tiki."
--
-- 1. Öğretmen müfredatı: mufredatlar.ogretmen_id. Boş = kurum müfredatı (26, kurum × ders tekil); dolu =
--    o öğretmenin kendi müfredatı (kurum × ders × öğretmen tekil). Öğretmen kurum müfredatını (yoksa ana
--    müfredatı) kendine kopyalar; sonra hafta ekler, siler, değiştirir, sıralar, açıp kapatır. Kurum
--    müfredatı ve diğer öğretmenler etkilenmez. Şubenin planı: şubenin öğretmeninin kendi müfredatı > kurum
--    müfredatı > ana müfredat (sube_mufredati; takvim_durumu ve ders_bitti bunu kullanır, değişmeden çalışır).
--    Kendi müfredatını yalnız sahibi değiştirir; yöneticiler (zümre, kurum, tam yetki) salt okur.
-- 2. Konu kaynakları (mufredat_kaynaklari): video, resim, site, uygulama, YouTube. Bağlantı ya da yüklenen
--    dosya (resim/video; özel "mufredat" kovası, dosya en çok 50 MB). Kaynak konuya bağlanır: ana müfredat
--    oturumuna (oturum_id; o oturum hangi listede olursa olsun görünür) ya da ek haftaya (hafta_anahtar).
--    Ekleyen görür; "herkes" işaretliyse o dersi veren bütün öğretmenler görür; zümresini gören ve tam yetkili
--    görür. Yalnız ekleyen değiştirir/siler.
-- 3. Öğretmen soruları: sinav_sorulari'na kaynak 'ogretmen' ve ekleyen ile (sıra 101-200; Kahoot ve ek sorular
--    1-100). Konu sınavında öğretmen sorusu yalnız o öğretmenin şubesindeki öğrencinin çekilişine girer.
-- 4. İşledim tiki (konu_islendi): şube × konu (oturum ya da ek hafta). Şubenin öğretmeni işaretler/kaldırır.
--    Yoklama ve kazanımdan ayrıdır (6.16 kuralı: onlara yazmaz).
-- Hafta anahtarı: oturuma bağlı hafta için oturum_id; ek hafta için kopyalandığı ilk haftanın id'si
--   (mufredat_haftalari.kopya_kaynagi) ya da kendi id'si. Böylece kurum müfredatından kopyalanan ek haftanın
--   kaynakları ve tikleri kopyada da görünür.
-- Hiçbir mevcut satır silinmez ya da değişmez. Yalnız sütun, tablo, kova ve işlev eklenir; mufredatlar'ın
-- "kurum × ders tekil" kuralı aynı anlamdaki iki kısmi tekil dizine çevrilir; mufredat_getir ve mufredat_olustur
-- yeni parametreyle yeniden tanımlanır (eskileri kaldırılır, veri değil). Tekrar çalıştırılabilir.
-- Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate).

begin;

-- ================================================================ 1. SÜTUNLAR VE TEKİLLİK
alter table public.mufredatlar add column if not exists ogretmen_id uuid references public.profiller(id) on delete cascade;
alter table public.mufredat_haftalari add column if not exists kopya_kaynagi uuid;
alter table public.mufredatlar drop constraint if exists mufredatlar_kurum_id_ders_id_key;
create unique index if not exists mufredatlar_kurum_tekil on public.mufredatlar (kurum_id, ders_id) where ogretmen_id is null;
create unique index if not exists mufredatlar_ogretmen_tekil on public.mufredatlar (kurum_id, ders_id, ogretmen_id) where ogretmen_id is not null;

alter table public.sinav_sorulari add column if not exists ekleyen uuid references public.profiller(id) on delete set null;
create index if not exists sinav_sorulari_ekleyen_idx on public.sinav_sorulari (ekleyen) where ekleyen is not null;

-- ================================================================ 2. YENİ TABLOLAR
create table if not exists public.mufredat_kaynaklari (
  id           uuid primary key default gen_random_uuid(),
  ders_id      uuid not null references public.dersler(id) on delete cascade,
  oturum_id    uuid references public.oturumlar(id) on delete cascade,
  hafta_anahtar uuid,
  ekleyen      uuid not null references public.profiller(id) on delete cascade,
  herkes       boolean not null default false,
  tur          text not null check (tur in ('video', 'resim', 'site', 'uygulama', 'youtube')),
  baslik       text not null check (char_length(btrim(baslik)) between 1 and 160),
  url          text check (url is null or (char_length(url) <= 1000 and url ~* '^https?://[^\s]+$')),
  dosya_yolu   text check (dosya_yolu is null or char_length(dosya_yolu) <= 300),
  dosya_tur    text check (dosya_tur is null or char_length(dosya_tur) <= 80),
  boyut        bigint check (boyut is null or boyut between 0 and 52428800),
  olusturma    timestamptz not null default now(),
  check ((oturum_id is null) <> (hafta_anahtar is null)),
  check (url is not null or dosya_yolu is not null)
);
create index if not exists mufredat_kaynaklari_ders_idx on public.mufredat_kaynaklari (ders_id);

create table if not exists public.konu_islendi (
  id            uuid primary key default gen_random_uuid(),
  sube_id       uuid not null references public.subeler(id) on delete cascade,
  oturum_id     uuid references public.oturumlar(id) on delete cascade,
  hafta_anahtar uuid,
  isaretleyen   uuid references public.profiller(id) on delete set null,
  zaman         timestamptz not null default now(),
  check ((oturum_id is null) <> (hafta_anahtar is null))
);
create unique index if not exists konu_islendi_oturum_tekil on public.konu_islendi (sube_id, oturum_id) where oturum_id is not null;
create unique index if not exists konu_islendi_hafta_tekil on public.konu_islendi (sube_id, hafta_anahtar) where hafta_anahtar is not null;

alter table public.mufredat_kaynaklari enable row level security;
alter table public.konu_islendi enable row level security;
revoke all on public.mufredat_kaynaklari, public.konu_islendi from public, anon, authenticated;
-- Politika yok: doğrudan erişim kapalı, her şey aşağıdaki RPC'lerle.

-- ================================================================ 3. YARDIMCILAR
-- Bu kurumda bu derse kendi müfredatını açabilir mi? (dersi onaylı veren öğretmen, kurumda çalışıyor ya da şubesi var)
create or replace function public.mufredat_kendim_olusturur(k uuid, d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and k is not null and d is not null and (
    public.tam_yetkili()
    or ((public.yetkim('mufredat_duzenle') or public.yetkim('sinif_yonet')) and public.dersi_veriyor_mu(d)
        and (public.kurumda_mi(k, 'ogretmen')
             or exists (select 1 from public.subeler s where s.kurum_id = k and s.ders_id = d and s.ogretmen_id = auth.uid()))))
$$;

-- Başka öğretmenlerin kendi müfredatlarını (salt okunur) görebilir mi?
create or replace function public.ogretmen_mufredatlarini_gorur_mu(k uuid, d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.tam_yetkili() or public.kurumu_gorur_mu(k) or public.zumreyi_gorur_mu(public.ders_zumresi(d)))
$$;

-- Şubenin müfredatı (modül açıksa): şubenin öğretmeninin kendi müfredatı, yoksa kurum müfredatı; yoksa null.
create or replace function public.sube_mufredati(p_sube uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select m.id from public.subeler s join public.mufredatlar m on m.kurum_id = s.kurum_id and m.ders_id = s.ders_id
   where s.id = p_sube and public.modul_acik('mufredat')
     and (m.ogretmen_id is null or m.ogretmen_id = s.ogretmen_id)
   order by (m.ogretmen_id is not null) desc
   limit 1
$$;

-- Değişiklik izni: kurum müfredatında 26'daki kural, öğretmen müfredatında yalnız sahibi.
create or replace function public.mufredat_yazma_izni(p_mufredat uuid) returns public.mufredatlar
language plpgsql stable security definer set search_path = public as $$
declare m public.mufredatlar;
begin
  if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
  select * into m from public.mufredatlar where id = p_mufredat;
  if m.id is null then raise exception 'Müfredat bulunamadı.' using errcode = 'P0002'; end if;
  if m.ogretmen_id is not null then
    if not (public.aktif_mi() and m.ogretmen_id = auth.uid()) then
      raise exception 'Bu müfredat başka bir öğretmenin; yalnız sahibi değiştirebilir.' using errcode = '42501';
    end if;
  elsif not public.mufredati_duzenler_mu(m.kurum_id, m.ders_id) then
    raise exception 'Bu müfredatı değiştirme yetkin yok.' using errcode = '42501';
  end if;
  return m;
end $$;

-- Konu kaynağını görebilir mi?
create or replace function public.kaynagi_gorur_mu(p_ekleyen uuid, p_herkes boolean, p_ders uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (p_ekleyen = auth.uid() or public.tam_yetkili()
    or public.zumreyi_gorur_mu(public.ders_zumresi(p_ders))
    or (coalesce(p_herkes, false) and public.dersi_veriyor_mu(p_ders)))
$$;

-- Bu derse kaynak ve soru ekleyebilir mi? (dersi veren öğretmen, zümrede müfredat/katalog yöneten, tam yetkili)
create or replace function public.ders_icerik_ekler_mu(p_ders uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and p_ders is not null and (public.tam_yetkili() or public.dersi_veriyor_mu(p_ders)
    or public.zumrede_yetkim('mufredat_yonet', public.ders_zumresi(p_ders))
    or public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(p_ders)))
$$;

-- Yüklenen dosyayı görebilir mi? (depolama okuma kuralı için)
create or replace function public.mufredat_dosya_gorur(p_yol text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.mufredat_kaynaklari k
     where k.dosya_yolu = p_yol and public.kaynagi_gorur_mu(k.ekleyen, k.herkes, k.ders_id))
$$;

-- Öğretmen sorusu bu öğrencinin çekilişine girer mi? (Kahoot ve ek sorular herkese; öğretmen sorusu yalnız o
-- öğretmenin şubesindeki öğrenciye.)
create or replace function public.sinav_soru_ogrenciye(p_kaynak text, p_ekleyen uuid, p_ogr uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p_kaynak is distinct from 'ogretmen'
      or (p_ekleyen is not null and p_ekleyen = (select s.ogretmen_id from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr))
$$;

-- Personel için: Kahoot/ek sorular herkese, öğretmen sorusu yalnız ekleyene.
create or replace function public.sinav_soru_bana(p_kaynak text, p_ekleyen uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p_kaynak is distinct from 'ogretmen' or p_ekleyen = auth.uid()
$$;

-- ================================================================ 4. MÜFREDAT OKUMA
create or replace function public.mufredat_kapsam()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_yonetici boolean;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  v_yonetici := public.tam_yetkili() or public.yetkim('mufredat_yonet');
  return jsonb_build_object(
    'yonetici', v_yonetici,
    'modul', public.modul_acik('mufredat'),
    'kurumlar', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur, 'dersler', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'renk', d.renk,
                   'duzenler', public.mufredati_duzenler_mu(k.id, d.id),
                   'kendim', public.mufredat_kendim_olusturur(k.id, d.id),
                   'verilen', exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'sube', (select count(*)::int from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'katalog', (select count(*)::int from public.oturumlar o where o.ders_id = d.id),
                   'mufredat', (select jsonb_build_object('id', m.id, 'guncelleme', m.guncelleme,
                        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif))
                      from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id and m.ogretmen_id is null),
                   'benim', (select jsonb_build_object('id', m.id, 'guncelleme', m.guncelleme,
                        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif))
                      from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id and m.ogretmen_id = auth.uid()))
                 order by d.sira, d.ad)
            from public.dersler d
           where d.aktif and not coalesce(d.arsiv, false)
             and (public.mufredati_gorur_mu(k.id, d.id) or public.mufredat_kendim_olusturur(k.id, d.id))
             and (public.mufredati_duzenler_mu(k.id, d.id) and (v_yonetici or public.dersi_veriyor_mu(d.id))
                  or public.mufredat_kendim_olusturur(k.id, d.id)
                  or exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id)
                  or exists (select 1 from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id))), '[]'::jsonb))
        order by k.ad)
        from public.kurumlar k
       where k.aktif and (v_yonetici or public.kurumu_gorur_mu(k.id) or public.kurumda_mi(k.id, 'ogretmen')
              or exists (select 1 from public.subeler s where s.kurum_id = k.id and public.subeyi_gorur_mu(s.id)))), '[]'::jsonb));
end $$;

drop function if exists public.mufredat_getir(uuid, uuid);
-- Bir kurumdaki bir dersin müfredatı. p_gorunum: 'kurum' (kurum müfredatı ya da ana), 'benim' (kendi müfredatım;
-- yoksa kopyalanacak liste salt okunur), başka bir öğretmen müfredatının id'si (yöneticiye salt okunur),
-- boş: kendi müfredatım varsa o, yoksa kurum.
create or replace function public.mufredat_getir(p_kurum uuid, p_ders uuid, p_gorunum text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  mk public.mufredatlar; mb public.mufredatlar; ms public.mufredatlar;
  v_g text := lower(btrim(coalesce(p_gorunum, ''))); v_gor text; v_liste uuid; v_duz boolean := false;
  v_haftalar jsonb; v_kayit jsonb := '[]'::jsonb;
begin
  if not (public.mufredati_gorur_mu(p_kurum, p_ders) or public.mufredat_kendim_olusturur(p_kurum, p_ders)) then
    raise exception 'Bu müfredatı görme yetkin yok.' using errcode = '42501';
  end if;
  select * into mk from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders and ogretmen_id is null;
  select * into mb from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders and ogretmen_id = auth.uid();
  if v_g ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select * into ms from public.mufredatlar where id = v_g::uuid and kurum_id = p_kurum and ders_id = p_ders and ogretmen_id is not null;
    if ms.id is null then raise exception 'Öğretmen müfredatı bulunamadı.' using errcode = 'P0002'; end if;
    if ms.ogretmen_id <> auth.uid() and not public.ogretmen_mufredatlarini_gorur_mu(p_kurum, p_ders) then
      raise exception 'Bu öğretmenin müfredatını göremezsin.' using errcode = '42501';
    end if;
    v_gor := case when ms.ogretmen_id = auth.uid() then 'benim' else 'ogretmen' end;
  elsif v_g = 'benim' or (v_g = '' and mb.id is not null) then
    v_gor := 'benim'; ms := mb;
  else
    v_gor := 'kurum'; ms := mk;
    if not public.mufredati_gorur_mu(p_kurum, p_ders) then v_gor := 'benim'; ms := mb; end if;
  end if;

  v_liste := ms.id;
  if v_liste is null and v_gor = 'benim' then v_liste := mk.id; end if;  -- henüz kendi müfredatı yok: kopyalanacak liste
  if ms.id is not null then
    v_duz := public.modul_acik('mufredat') and (case when ms.ogretmen_id is null then public.mufredati_duzenler_mu(p_kurum, p_ders)
                                                     else public.aktif_mi() and ms.ogretmen_id = auth.uid() end);
  elsif v_gor = 'kurum' then
    v_duz := public.modul_acik('mufredat') and public.mufredati_duzenler_mu(p_kurum, p_ders);
  end if;

  if v_liste is not null then
    select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'sira', h.sira, 'oturum_id', h.oturum_id,
             'oturum_no', o.no, 'oturum_kod', o.kod, 'oturum_baslik', o.baslik, 'baslik', h.baslik,
             'aciklama', h.aciklama, 'kazanim', h.kazanim, 'arac', h.arac, 'aktif', h.aktif, 'guncelleme', h.guncelleme,
             'anahtar', coalesce(h.oturum_id, h.kopya_kaynagi, h.id)) order by h.sira), '[]'::jsonb)
      into v_haftalar
      from public.mufredat_haftalari h left join public.oturumlar o on o.id = h.oturum_id
     where h.mufredat_id = v_liste;
  else
    select coalesce(jsonb_agg(jsonb_build_object('id', null, 'sira', o.rn, 'oturum_id', o.id, 'oturum_no', o.no,
             'oturum_kod', o.kod, 'oturum_baslik', o.baslik, 'baslik', o.baslik, 'aciklama', '', 'kazanim', '',
             'arac', o.arac, 'aktif', true, 'anahtar', o.id) order by o.no), '[]'::jsonb)
      into v_haftalar
      from (select o.*, row_number() over (order by o.no)::int as rn from public.oturumlar o where o.ders_id = p_ders) o;
  end if;
  if ms.id is not null then
    select coalesce(jsonb_agg(jsonb_build_object('zaman', x.zaman, 'kim', coalesce(nullif(btrim(p.ad_soyad), ''), 'Bir kullanıcı'),
             'ne', x.ne, 'ayrinti', x.ayrinti) order by x.zaman desc), '[]'::jsonb)
      into v_kayit
      from (select * from public.islem_kaydi where hedef = ms.id::text and ne like 'mufredat%' order by zaman desc limit 15) x
      left join public.profiller p on p.id = x.kim;
  end if;

  return jsonb_build_object(
    'kurum', (select jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur) from public.kurumlar k where k.id = p_kurum),
    'ders', (select jsonb_build_object('id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'renk', d.renk, 'renk_acik', d.renk_acik)
               from public.dersler d where d.id = p_ders),
    'gorunum', v_gor,
    'duzenler', v_duz,
    'kurum_duzenler', public.modul_acik('mufredat') and public.mufredati_duzenler_mu(p_kurum, p_ders),
    'kendim', public.modul_acik('mufredat') and public.mufredat_kendim_olusturur(p_kurum, p_ders),
    'icerik_ekler', public.ders_icerik_ekler_mu(p_ders),
    'modul', public.modul_acik('mufredat'),
    'mufredat', case when ms.id is null then null else jsonb_build_object('id', ms.id, 'aciklama', ms.aciklama,
        'olusturma', ms.olusturma, 'guncelleme', ms.guncelleme, 'ogretmen_id', ms.ogretmen_id,
        'sahip', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') from public.profiller p where p.id = ms.ogretmen_id),
        'guncelleyen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Bir kullanıcı') from public.profiller p where p.id = ms.guncelleyen)) end,
    'kurum_mufredat', case when mk.id is null then null else jsonb_build_object('id', mk.id, 'guncelleme', mk.guncelleme,
        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = mk.id),
        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = mk.id and h.aktif)) end,
    'benim', case when mb.id is null then null else jsonb_build_object('id', mb.id, 'guncelleme', mb.guncelleme,
        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = mb.id),
        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = mb.id and h.aktif)) end,
    'ogretmen_mufredatlari', case when public.ogretmen_mufredatlarini_gorur_mu(p_kurum, p_ders) then coalesce((
        select jsonb_agg(jsonb_build_object('id', m.id, 'sahip', coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen'), 'guncelleme', m.guncelleme,
                 'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                 'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif)) order by p.ad_soyad)
          from public.mufredatlar m left join public.profiller p on p.id = m.ogretmen_id
         where m.kurum_id = p_kurum and m.ders_id = p_ders and m.ogretmen_id is not null), '[]'::jsonb) else '[]'::jsonb end,
    'haftalar', v_haftalar,
    'katalog', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'no', o.no, 'kod', o.kod, 'baslik', o.baslik, 'arac', o.arac, 'durum', o.durum)
                  order by o.no), '[]'::jsonb) from public.oturumlar o where o.ders_id = p_ders),
    'subeler', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad,
                  'ogretmen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') from public.profiller p where p.id = s.ogretmen_id),
                  'benim', s.ogretmen_id = auth.uid(),
                  'kendi_mufredati', exists (select 1 from public.mufredatlar m where m.kurum_id = s.kurum_id and m.ders_id = s.ders_id and m.ogretmen_id = s.ogretmen_id),
                  'islendi', (select count(*)::int from public.konu_islendi i where i.sube_id = s.id),
                  'guncel_no', (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id)) order by s.ad), '[]'::jsonb)
                from public.subeler s where s.kurum_id = p_kurum and s.ders_id = p_ders),
    'isaretler', (select coalesce(jsonb_agg(jsonb_build_object('sube', i.sube_id, 'oturum', i.oturum_id, 'anahtar', i.hafta_anahtar, 'zaman', i.zaman)), '[]'::jsonb)
                from public.konu_islendi i join public.subeler s on s.id = i.sube_id
               where s.kurum_id = p_kurum and s.ders_id = p_ders and s.ogretmen_id = auth.uid()),
    'kaynaklar', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'oturum', k.oturum_id, 'anahtar', k.hafta_anahtar, 'tur', k.tur,
                  'baslik', k.baslik, 'url', k.url, 'dosya_yolu', k.dosya_yolu, 'dosya_tur', k.dosya_tur, 'boyut', k.boyut, 'herkes', k.herkes,
                  'benim', k.ekleyen = auth.uid(),
                  'ekleyen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') from public.profiller p where p.id = k.ekleyen)) order by k.olusturma), '[]'::jsonb)
                from public.mufredat_kaynaklari k where k.ders_id = p_ders and public.kaynagi_gorur_mu(k.ekleyen, k.herkes, k.ders_id)),
    'sorular', (select coalesce(jsonb_object_agg(x.oturum_id, jsonb_build_object('banka', x.banka, 'benim', x.benim)), '{}'::jsonb)
                from (select s.oturum_id, count(*) filter (where s.kaynak <> 'ogretmen')::int as banka,
                             count(*) filter (where s.kaynak = 'ogretmen' and s.ekleyen = auth.uid())::int as benim
                        from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id
                       where o.ders_id = p_ders and s.aktif group by s.oturum_id) x),
    'kayit', v_kayit);
end $$;

-- ================================================================ 5. MÜFREDAT OLUŞTURMA
drop function if exists public.mufredat_olustur(uuid, uuid, boolean);
-- Kurum müfredatı (p_kendim = false, 26 ile aynı) ya da öğretmenin kendi müfredatı (p_kendim = true).
-- Kendi müfredatı kurum müfredatından (yoksa ana müfredattan) kopyalanır; p_bos = true boş başlar.
create or replace function public.mufredat_olustur(p_kurum uuid, p_ders uuid, p_bos boolean default false, p_kendim boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_kaynak uuid;
begin
  if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
  if not exists (select 1 from public.kurumlar where id = p_kurum and aktif) then raise exception 'Kurum bulunamadı ya da kapalı.'; end if;
  if coalesce(p_kendim, false) then
    if not public.mufredat_kendim_olusturur(p_kurum, p_ders) then
      raise exception 'Bu kurumda bu dersi vermediğin için kendi müfredatını açamazsın.' using errcode = '42501';
    end if;
    if exists (select 1 from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders and ogretmen_id = auth.uid()) then
      raise exception 'Bu derste kendi müfredatın zaten var.' using errcode = '23505';
    end if;
    select id into v_kaynak from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders and ogretmen_id is null;
    insert into public.mufredatlar (kurum_id, ders_id, ogretmen_id, aciklama, olusturan, guncelleyen)
    values (p_kurum, p_ders, auth.uid(), '', auth.uid(), auth.uid()) returning id into v_id;
    if not coalesce(p_bos, false) then
      if v_kaynak is not null then
        insert into public.mufredat_haftalari (mufredat_id, sira, oturum_id, baslik, aciklama, kazanim, arac, aktif, kopya_kaynagi, guncelleyen)
        select v_id, h.sira, h.oturum_id, h.baslik, h.aciklama, h.kazanim, h.arac, h.aktif, coalesce(h.kopya_kaynagi, h.id), auth.uid()
          from public.mufredat_haftalari h where h.mufredat_id = v_kaynak order by h.sira;
      else
        insert into public.mufredat_haftalari (mufredat_id, sira, oturum_id, baslik, arac, guncelleyen)
        select v_id, row_number() over (order by o.no), o.id, left(o.baslik, 160), left(o.arac, 120), auth.uid()
          from public.oturumlar o where o.ders_id = p_ders order by o.no;
      end if;
    end if;
    perform public.kayit_ekle('mufredat_olustur', v_id::text, jsonb_build_object('kurum', p_kurum, 'ders', p_ders, 'bos', coalesce(p_bos, false),
      'kendim', true, 'kaynak', coalesce(v_kaynak::text, 'ana'), 'hafta', (select count(*) from public.mufredat_haftalari where mufredat_id = v_id)));
    return v_id;
  end if;

  if not public.mufredati_duzenler_mu(p_kurum, p_ders) then raise exception 'Bu kurumda bu dersin müfredatını oluşturma yetkin yok.' using errcode = '42501'; end if;
  if exists (select 1 from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders and ogretmen_id is null) then
    raise exception 'Bu kurumda bu dersin müfredatı zaten var.' using errcode = '23505';
  end if;
  insert into public.mufredatlar (kurum_id, ders_id, olusturan, guncelleyen) values (p_kurum, p_ders, auth.uid(), auth.uid())
  returning id into v_id;
  if not coalesce(p_bos, false) then
    insert into public.mufredat_haftalari (mufredat_id, sira, oturum_id, baslik, arac, guncelleyen)
    select v_id, row_number() over (order by o.no), o.id, left(o.baslik, 160), left(o.arac, 120), auth.uid()
      from public.oturumlar o where o.ders_id = p_ders order by o.no;
  end if;
  perform public.kayit_ekle('mufredat_olustur', v_id::text, jsonb_build_object('kurum', p_kurum, 'ders', p_ders, 'bos', coalesce(p_bos, false),
    'hafta', (select count(*) from public.mufredat_haftalari where mufredat_id = v_id)));
  return v_id;
end $$;

-- ================================================================ 6. KONU KAYNAKLARI
-- Ekler (p_id boş) ya da değiştirir (yalnız ekleyen). Konu: p_oturum (ana müfredat oturumu) ya da p_anahtar (ek hafta).
create or replace function public.mufredat_kaynak_kaydet(p_id uuid, p_ders uuid, p_oturum uuid, p_anahtar uuid, p_tur text,
  p_baslik text, p_url text default null, p_dosya_yolu text default null, p_dosya_tur text default null, p_boyut bigint default null,
  p_herkes boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_id uuid; v_tur text := lower(btrim(coalesce(p_tur, ''))); v_bas text := btrim(coalesce(p_baslik, ''));
  v_url text := nullif(btrim(coalesce(p_url, '')), ''); v_yol text := nullif(btrim(coalesce(p_dosya_yolu, '')), ''); v_eski public.mufredat_kaynaklari;
begin
  if not public.ders_icerik_ekler_mu(p_ders) then raise exception 'Bu derse kaynak ekleme yetkin yok.' using errcode = '42501'; end if;
  if v_tur not in ('video', 'resim', 'site', 'uygulama', 'youtube') then raise exception 'Kaynak türü geçersiz.' using errcode = '22023'; end if;
  if (p_oturum is null) = (p_anahtar is null) then raise exception 'Kaynağın hangi konuya ait olduğu belli değil.' using errcode = '22023'; end if;
  if p_oturum is not null and not exists (select 1 from public.oturumlar where id = p_oturum and ders_id = p_ders) then
    raise exception 'Seçilen oturum bu derse ait değil.' using errcode = '22023';
  end if;
  if p_anahtar is not null and not exists (
      select 1 from public.mufredat_haftalari h join public.mufredatlar m on m.id = h.mufredat_id
       where m.ders_id = p_ders and h.oturum_id is null and coalesce(h.kopya_kaynagi, h.id) = p_anahtar) then
    raise exception 'Ek hafta bulunamadı.' using errcode = '22023';
  end if;
  if v_bas = '' then raise exception 'Kaynağa bir ad yaz.' using errcode = '22023'; end if;
  if char_length(v_bas) > 160 then raise exception 'Ad en çok 160 harf olabilir.' using errcode = '22023'; end if;
  if v_url is not null and (char_length(v_url) > 1000 or v_url !~* '^https?://[^\s]+$') then
    raise exception 'Bağlantı http:// ya da https:// ile başlamalı.' using errcode = '22023';
  end if;
  if v_tur = 'youtube' and (v_url is null or v_url !~* '^https?://([a-z0-9-]+\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)/') then
    raise exception 'YouTube bağlantısı youtube.com ya da youtu.be adresi olmalı.' using errcode = '22023';
  end if;
  if v_yol is not null then
    if v_tur not in ('video', 'resim') then raise exception 'Dosya yalnız resim ve video için yüklenir.' using errcode = '22023'; end if;
    if v_yol !~ ('^' || auth.uid()::text || '/[0-9a-f-]{36}\.(jpe?g|png|webp|gif|mp4|webm)$') then
      raise exception 'Dosya yolu geçersiz.' using errcode = '22023';
    end if;
  end if;
  if v_url is null and v_yol is null then raise exception 'Bağlantı yaz ya da dosya yükle.' using errcode = '22023'; end if;

  if p_id is null then
    if (select count(*) from public.mufredat_kaynaklari where ders_id = p_ders and ekleyen = auth.uid()
          and oturum_id is not distinct from p_oturum and hafta_anahtar is not distinct from p_anahtar) >= 30 then
      raise exception 'Bir konuya en çok 30 kaynak eklenebilir.' using errcode = '22023';
    end if;
    insert into public.mufredat_kaynaklari (ders_id, oturum_id, hafta_anahtar, ekleyen, herkes, tur, baslik, url, dosya_yolu, dosya_tur, boyut)
    values (p_ders, p_oturum, p_anahtar, auth.uid(), coalesce(p_herkes, false), v_tur, v_bas, v_url, v_yol,
            left(nullif(btrim(coalesce(p_dosya_tur, '')), ''), 80), case when v_yol is null then null else least(greatest(coalesce(p_boyut, 0), 0), 52428800) end)
    returning id into v_id;
    perform public.kayit_ekle('mufredat_kaynak_ekle', v_id::text, jsonb_build_object('ders', p_ders, 'tur', v_tur, 'baslik', v_bas));
  else
    select * into v_eski from public.mufredat_kaynaklari where id = p_id;
    if v_eski.id is null then raise exception 'Kaynak bulunamadı.' using errcode = 'P0002'; end if;
    if v_eski.ekleyen <> auth.uid() and not public.tam_yetkili() then raise exception 'Bu kaynağı yalnız ekleyen değiştirebilir.' using errcode = '42501'; end if;
    update public.mufredat_kaynaklari set tur = v_tur, baslik = v_bas, url = v_url, herkes = coalesce(p_herkes, herkes),
           dosya_yolu = coalesce(v_yol, dosya_yolu), dosya_tur = case when v_yol is null then dosya_tur else left(nullif(btrim(coalesce(p_dosya_tur, '')), ''), 80) end,
           boyut = case when v_yol is null then boyut else least(greatest(coalesce(p_boyut, 0), 0), 52428800) end
     where id = p_id;
    v_id := p_id;
    perform public.kayit_ekle('mufredat_kaynak_degistir', v_id::text, jsonb_build_object('ders', v_eski.ders_id, 'tur', v_tur, 'baslik', v_bas));
  end if;
  return v_id;
end $$;

-- Siler (yalnız ekleyen ya da tam yetkili). Dosya başka kaynakta kullanılmıyorsa sayfa depodan da siler.
create or replace function public.mufredat_kaynak_sil(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k public.mufredat_kaynaklari;
begin
  select * into k from public.mufredat_kaynaklari where id = p_id;
  if k.id is null then raise exception 'Kaynak bulunamadı.' using errcode = 'P0002'; end if;
  if not public.aktif_mi() or (k.ekleyen <> auth.uid() and not public.tam_yetkili()) then
    raise exception 'Bu kaynağı yalnız ekleyen silebilir.' using errcode = '42501';
  end if;
  delete from public.mufredat_kaynaklari where id = p_id;
  perform public.kayit_ekle('mufredat_kaynak_sil', p_id::text, jsonb_build_object('ders', k.ders_id, 'baslik', k.baslik));
  return jsonb_build_object('dosya_yolu', k.dosya_yolu,
    'dosya_sil', k.dosya_yolu is not null and k.ekleyen = auth.uid()
                 and not exists (select 1 from public.mufredat_kaynaklari x where x.dosya_yolu = k.dosya_yolu));
end $$;

-- ================================================================ 7. ÖĞRETMEN SORULARI (konu sınavı)
-- Bir konunun soruları: bankadaki soru sayısı ve kişinin kendi soruları (cevap anahtarıyla).
create or replace function public.ogt_sorularim(p_oturum uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare o public.oturumlar;
begin
  select * into o from public.oturumlar where id = p_oturum;
  if o.id is null then raise exception 'Konu bulunamadı.' using errcode = 'P0002'; end if;
  if not public.ders_icerik_ekler_mu(o.ders_id) then raise exception 'Bu dersin sorularını göremezsin.' using errcode = '42501'; end if;
  return jsonb_build_object('oturum', o.id, 'kod', o.kod, 'konu', o.baslik,
    'banka', (select count(*)::int from public.sinav_sorulari s where s.oturum_id = o.id and s.aktif and s.kaynak <> 'ogretmen'),
    'sorular', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'sira', s.sira, 'soru', s.soru, 'siklar', s.siklar, 'dogru', s.dogru,
                 'aciklama', s.aciklama, 'guncellendi', s.guncellendi) order by s.sira)
               from public.sinav_sorulari s where s.oturum_id = o.id and s.aktif and s.kaynak = 'ogretmen' and s.ekleyen = auth.uid()), '[]'::jsonb));
end $$;

-- Soru ekler (p_id boş) ya da değiştirir (yalnız ekleyen). Öğrenciler cevaplamış bir soru değişirse eskisi
-- pasif olur, yenisi eklenir (raporlardaki eski cevaplar bozulmasın).
create or replace function public.ogt_soru_kaydet(p_id uuid, p_oturum uuid, p_soru text, p_siklar jsonb, p_dogru int, p_aciklama text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare
  o public.oturumlar; v_eski public.sinav_sorulari; v_id uuid; v_sira int; v_soru text := btrim(coalesce(p_soru, '')); v_sik jsonb; v_n int;
begin
  select * into o from public.oturumlar where id = p_oturum;
  if o.id is null then raise exception 'Konu bulunamadı.' using errcode = 'P0002'; end if;
  if not public.ders_icerik_ekler_mu(o.ders_id) then raise exception 'Bu derse soru ekleme yetkin yok.' using errcode = '42501'; end if;
  if char_length(v_soru) < 3 or char_length(v_soru) > 300 then raise exception 'Soru 3 ile 300 harf arasında olmalı.' using errcode = '22023'; end if;
  if p_siklar is null or jsonb_typeof(p_siklar) <> 'array' then raise exception 'Şıkları yaz.' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(to_jsonb(left(btrim(x), 120)) order by i), '[]'::jsonb) into v_sik
    from jsonb_array_elements_text(p_siklar) with ordinality as t(x, i) where btrim(x) <> '';
  v_n := jsonb_array_length(v_sik);
  if v_n < 2 or v_n > 4 then raise exception 'En az 2, en çok 4 şık yaz.' using errcode = '22023'; end if;
  if jsonb_array_length(p_siklar) <> v_n then raise exception 'Boş şık bırakma.' using errcode = '22023'; end if;
  if p_dogru is null or p_dogru < 0 or p_dogru >= v_n then raise exception 'Doğru şıkkı seç.' using errcode = '22023'; end if;

  if p_id is not null then
    select * into v_eski from public.sinav_sorulari where id = p_id;
    if v_eski.id is null or v_eski.kaynak <> 'ogretmen' then raise exception 'Soru bulunamadı.' using errcode = 'P0002'; end if;
    if v_eski.ekleyen is distinct from auth.uid() and not public.tam_yetkili() then raise exception 'Bu soruyu yalnız ekleyen değiştirebilir.' using errcode = '42501'; end if;
    if v_eski.oturum_id <> p_oturum then raise exception 'Soru bu konuya ait değil.' using errcode = '22023'; end if;
    if not exists (select 1 from public.konu_sinav_cevap c where c.soru_id = p_id) then
      update public.sinav_sorulari set soru = v_soru, siklar = v_sik, dogru = p_dogru, aciklama = left(btrim(coalesce(p_aciklama, '')), 400), guncellendi = now()
       where id = p_id;
      perform public.kayit_ekle('soru_degistir', p_id::text, jsonb_build_object('oturum', p_oturum));
      return p_id;
    end if;
    update public.sinav_sorulari set aktif = false, guncellendi = now() where id = p_id;
  end if;

  select greatest(100, coalesce(max(sira), 0)) + 1 into v_sira from public.sinav_sorulari where oturum_id = p_oturum;
  if v_sira > 200 then raise exception 'Bu konuya daha fazla öğretmen sorusu eklenemez (en çok 100).' using errcode = '22023'; end if;
  insert into public.sinav_sorulari (oturum_id, sira, soru, siklar, dogru, aciklama, kaynak, aktif, ekleyen)
  values (p_oturum, v_sira, v_soru, v_sik, p_dogru, left(btrim(coalesce(p_aciklama, '')), 400), 'ogretmen', true, auth.uid())
  returning id into v_id;
  perform public.kayit_ekle(case when p_id is null then 'soru_ekle' else 'soru_degistir' end, v_id::text, jsonb_build_object('oturum', p_oturum, 'eski', p_id));
  return v_id;
end $$;

-- Soruyu kaldırır: hiç cevaplanmadıysa siler, cevaplandıysa pasif yapar (raporlar bozulmaz).
create or replace function public.ogt_soru_sil(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.sinav_sorulari;
begin
  select * into s from public.sinav_sorulari where id = p_id;
  if s.id is null or s.kaynak <> 'ogretmen' then raise exception 'Soru bulunamadı.' using errcode = 'P0002'; end if;
  if not public.aktif_mi() or (s.ekleyen is distinct from auth.uid() and not public.tam_yetkili()) then
    raise exception 'Bu soruyu yalnız ekleyen kaldırabilir.' using errcode = '42501';
  end if;
  if exists (select 1 from public.konu_sinav_cevap c where c.soru_id = p_id) then
    update public.sinav_sorulari set aktif = false, guncellendi = now() where id = p_id;
  else
    delete from public.sinav_sorulari where id = p_id;
  end if;
  perform public.kayit_ekle('soru_sil', p_id::text, jsonb_build_object('oturum', s.oturum_id));
end $$;

-- 28'deki konu sınavı işlevleri: öğretmen sorusu yalnız o öğretmenin şubesindeki öğrenciye (gövdeler 28 ile aynı,
-- yalnız soru süzgeci eklendi).
create or replace function public.ogr_sinav_durum(p_token text, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid; v_otr uuid; v_say int; v_devam uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_sinavi') then return jsonb_build_object('kapali', true); end if;
  select id into v_otr from public.oturumlar where kod = p_kod;
  if v_otr is null then return jsonb_build_object('kapali', false, 'var', false); end if;
  select count(*) into v_say from public.sinav_sorulari s
   where s.oturum_id = v_otr and s.aktif and public.sinav_soru_ogrenciye(s.kaynak, s.ekleyen, v_ogr);
  select d.id into v_devam from public.konu_sinav_deneme d
   where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and not public.sinav_bitmis(d) order by d.deneme_no desc limit 1;
  return jsonb_build_object(
    'kapali', false, 'var', v_say > 0, 'acik', public.sinav_acik_mi(v_ogr, v_otr),
    'soru', least(v_say, 10), 'sure', 30, 'devam', v_devam,
    'denemeler', coalesce((select jsonb_agg(jsonb_build_object(
        'no', d.deneme_no, 'dogru', d.dogru, 'toplam', d.toplam, 'puan', d.puan, 'tarih', d.basladi,
        'yuzde', round(100.0 * d.dogru / nullif(d.toplam, 0))::int) order by d.deneme_no)
      from public.konu_sinav_deneme d
     where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and public.sinav_bitmis(d)), '[]'::jsonb));
end $$;

create or replace function public.ogr_sinav_basla(p_token text, p_kod text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid; v_otr uuid; v_sube uuid; v_d public.konu_sinav_deneme; v_no int; v_say int; r record; i int := 0;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_sinavi') then raise exception 'Konu sınavı şu an kapalı.'; end if;
  select id into v_otr from public.oturumlar where kod = p_kod;
  if v_otr is null then raise exception 'Konu bulunamadı.'; end if;
  if not public.sinav_acik_mi(v_ogr, v_otr) then raise exception 'Bu konu şubende henüz işlenmedi. Konu derste işlenince sınava girebilirsin.'; end if;

  for r in select d.id from public.konu_sinav_deneme d
            where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and d.bitti is null and d.basladi < now() - interval '3 hours' loop
    perform public.sinav_kapat(r.id);
  end loop;

  select * into v_d from public.konu_sinav_deneme d
   where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and d.bitti is null order by d.deneme_no desc limit 1;
  if v_d.id is not null then
    return jsonb_build_object('deneme', v_d.id, 'no', v_d.deneme_no, 'toplam', v_d.toplam, 'sure', v_d.sure, 'devam', true);
  end if;

  select count(*) into v_say from public.sinav_sorulari s
   where s.oturum_id = v_otr and s.aktif and public.sinav_soru_ogrenciye(s.kaynak, s.ekleyen, v_ogr);
  if v_say = 0 then raise exception 'Bu konunun sınavı henüz hazır değil.'; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  select coalesce(max(deneme_no), 0) + 1 into v_no from public.konu_sinav_deneme where ogrenci_id = v_ogr and oturum_id = v_otr;

  insert into public.konu_sinav_deneme (ogrenci_id, oturum_id, sube_id, deneme_no, toplam, sure)
  values (v_ogr, v_otr, v_sube, v_no, least(v_say, 10), 30) returning * into v_d;

  for r in select s.id, jsonb_array_length(s.siklar) as n from public.sinav_sorulari s
            where s.oturum_id = v_otr and s.aktif and public.sinav_soru_ogrenciye(s.kaynak, s.ekleyen, v_ogr)
            order by random() limit 10 loop
    i := i + 1;
    insert into public.konu_sinav_cevap (deneme_id, sira, soru_id, dizilis)
    values (v_d.id, i, r.id, (select array_agg(g::smallint order by random()) from generate_series(0, r.n - 1) g));
  end loop;

  return jsonb_build_object('deneme', v_d.id, 'no', v_d.deneme_no, 'toplam', v_d.toplam, 'sure', v_d.sure, 'devam', false);
end $$;

create or replace function public.ogr_sinavlarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_sinavi') then return jsonb_build_object('kapali', true, 'sinavlar', '[]'::jsonb); end if;
  return jsonb_build_object('kapali', false, 'sinavlar', public.sinav_ozetleri(v_ogr),
    'hazir', coalesce((select jsonb_agg(distinct o.kod) from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id
                        where s.aktif and public.sinav_soru_ogrenciye(s.kaynak, s.ekleyen, v_ogr)), '[]'::jsonb));
end $$;

create or replace function public.ogt_ogrenci_sinav(p_ogrenci uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then
    raise exception 'Bu öğrenciyi göremezsin.';
  end if;
  return jsonb_build_object('kapali', not public.modul_acik('konu_sinavi'), 'sinavlar', public.sinav_ozetleri(p_ogrenci),
    'hazir', coalesce((select jsonb_agg(distinct o.kod) from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id
                        where s.aktif and public.sinav_soru_ogrenciye(s.kaynak, s.ekleyen, p_ogrenci)), '[]'::jsonb));
end $$;

create or replace function public.ogt_sinav_onizle(p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare o public.oturumlar;
begin
  select * into o from public.oturumlar where kod = p_kod;
  if o.id is null then raise exception 'Konu bulunamadı.'; end if;
  if not public.aktif_mi() or not (public.tam_yetkili() or public.dersi_veriyor_mu(o.ders_id)
     or public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(o.ders_id))
     or public.zumreyi_gorur_mu(public.ders_zumresi(o.ders_id))) then
    raise exception 'Bu dersin sorularını göremezsin.';
  end if;
  return jsonb_build_object('kod', o.kod, 'konu', o.baslik, 'sure', 30, 'sorular', coalesce((
    select jsonb_agg(jsonb_build_object('sira', s.sira, 'soru', s.soru, 'siklar', s.siklar, 'dogru', s.dogru, 'aciklama', s.aciklama, 'kaynak', s.kaynak) order by s.sira)
      from public.sinav_sorulari s where s.oturum_id = o.id and s.aktif and public.sinav_soru_bana(s.kaynak, s.ekleyen)), '[]'::jsonb));
end $$;

create or replace function public.ogt_sinav_var()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(o.kod, x.n), '{}'::jsonb)
    from (select s.oturum_id, count(*)::int as n from public.sinav_sorulari s
           where s.aktif and public.sinav_soru_bana(s.kaynak, s.ekleyen) group by s.oturum_id) x
    join public.oturumlar o on o.id = x.oturum_id
   where public.aktif_mi()
$$;

-- ================================================================ 8. İŞLEDİM TİKİ
create or replace function public.konu_islendi_isaretle(p_sube uuid, p_oturum uuid, p_anahtar uuid, p_islendi boolean)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler;
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı.' using errcode = 'P0002'; end if;
  if not public.aktif_mi() or not (s.ogretmen_id = auth.uid() or public.tam_yetkili()) then
    raise exception 'Yalnız şubenin öğretmeni işaretleyebilir.' using errcode = '42501';
  end if;
  if (p_oturum is null) = (p_anahtar is null) then raise exception 'Konu belli değil.' using errcode = '22023'; end if;
  if p_oturum is not null and not exists (select 1 from public.oturumlar where id = p_oturum and ders_id = s.ders_id) then
    raise exception 'Konu bu şubenin dersine ait değil.' using errcode = '22023';
  end if;
  if p_anahtar is not null and not exists (
      select 1 from public.mufredat_haftalari h join public.mufredatlar m on m.id = h.mufredat_id
       where m.ders_id = s.ders_id and m.kurum_id = s.kurum_id and h.oturum_id is null and coalesce(h.kopya_kaynagi, h.id) = p_anahtar) then
    raise exception 'Ek hafta bu şubenin müfredatında yok.' using errcode = '22023';
  end if;
  if coalesce(p_islendi, true) then
    if not exists (select 1 from public.konu_islendi where sube_id = p_sube
                    and oturum_id is not distinct from p_oturum and hafta_anahtar is not distinct from p_anahtar) then
      insert into public.konu_islendi (sube_id, oturum_id, hafta_anahtar, isaretleyen) values (p_sube, p_oturum, p_anahtar, auth.uid());
    end if;
  else
    delete from public.konu_islendi where sube_id = p_sube and oturum_id is not distinct from p_oturum and hafta_anahtar is not distinct from p_anahtar;
  end if;
end $$;

-- Şubenin işaretli konuları (şubeyi gören herkes; Ders planı ve denetim için).
create or replace function public.konu_islendi_listesi(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_sube is null or not public.aktif_mi() or not public.subeyi_gorur_mu(p_sube) then raise exception 'Bu şubeyi göremezsin.' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('oturum', i.oturum_id, 'anahtar', i.hafta_anahtar, 'zaman', i.zaman) order by i.zaman)
                     from public.konu_islendi i where i.sube_id = p_sube), '[]'::jsonb);
end $$;

-- ================================================================ 9. DEPOLAMA: "mufredat" kovası (resim ve video)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mufredat', 'mufredat', false, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;

drop policy if exists mufredat_dosya_yukle on storage.objects;
create policy mufredat_dosya_yukle on storage.objects for insert to authenticated
  with check (bucket_id = 'mufredat' and (storage.foldername(name))[1] = auth.uid()::text and public.aktif_mi());
drop policy if exists mufredat_dosya_oku on storage.objects;
create policy mufredat_dosya_oku on storage.objects for select to authenticated
  using (bucket_id = 'mufredat' and (((storage.foldername(name))[1] = auth.uid()::text and public.aktif_mi())
                                      or public.mufredat_dosya_gorur(name)));
drop policy if exists mufredat_dosya_sil on storage.objects;
create policy mufredat_dosya_sil on storage.objects for delete to authenticated
  using (bucket_id = 'mufredat' and (storage.foldername(name))[1] = auth.uid()::text and public.aktif_mi());

-- ================================================================ 10. İZİNLER
revoke all on function public.mufredat_kendim_olusturur(uuid, uuid), public.ogretmen_mufredatlarini_gorur_mu(uuid, uuid),
  public.sube_mufredati(uuid), public.mufredat_yazma_izni(uuid), public.kaynagi_gorur_mu(uuid, boolean, uuid),
  public.ders_icerik_ekler_mu(uuid), public.mufredat_dosya_gorur(text), public.sinav_soru_ogrenciye(text, uuid, uuid),
  public.sinav_soru_bana(text, uuid), public.mufredat_kapsam(), public.mufredat_getir(uuid, uuid, text),
  public.mufredat_olustur(uuid, uuid, boolean, boolean), public.mufredat_kaynak_kaydet(uuid, uuid, uuid, uuid, text, text, text, text, text, bigint, boolean),
  public.mufredat_kaynak_sil(uuid), public.ogt_sorularim(uuid), public.ogt_soru_kaydet(uuid, uuid, text, jsonb, int, text),
  public.ogt_soru_sil(uuid), public.konu_islendi_isaretle(uuid, uuid, uuid, boolean), public.konu_islendi_listesi(uuid)
  from public, anon;
revoke all on function public.mufredat_yazma_izni(uuid), public.sinav_soru_ogrenciye(text, uuid, uuid) from authenticated;
grant execute on function public.mufredat_kendim_olusturur(uuid, uuid), public.ogretmen_mufredatlarini_gorur_mu(uuid, uuid),
  public.sube_mufredati(uuid), public.kaynagi_gorur_mu(uuid, boolean, uuid), public.ders_icerik_ekler_mu(uuid),
  public.mufredat_dosya_gorur(text), public.sinav_soru_bana(text, uuid), public.mufredat_kapsam(),
  public.mufredat_getir(uuid, uuid, text), public.mufredat_olustur(uuid, uuid, boolean, boolean),
  public.mufredat_kaynak_kaydet(uuid, uuid, uuid, uuid, text, text, text, text, text, bigint, boolean),
  public.mufredat_kaynak_sil(uuid), public.ogt_sorularim(uuid), public.ogt_soru_kaydet(uuid, uuid, text, jsonb, int, text),
  public.ogt_soru_sil(uuid), public.konu_islendi_isaretle(uuid, uuid, uuid, boolean), public.konu_islendi_listesi(uuid)
  to authenticated;
-- 28'deki öğrenci işlevleri jeton ile çalışır (anon'a açık kalır; 28 ile aynı izinler korunur).

commit;
