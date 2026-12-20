-- Ders Atölyesi · 26: Müfredat modülü (kurum × ders haftalık müfredat)
-- Fettah'ın isteği (2026-12-20): müfredata eklenecek, silinecek, güncellenecek ne varsa ve hangi hafta
-- aktif / deaktif olacaksa yeni bir modül olarak kurulsun; sol menüde erişim düğmesi olsun. Öğretmen
-- kendisine tanımlı derslerin müfredatına müdahale etsin; zümre başkanı kurum seçip o kurumdaki bütün
-- derslerin müfredatına müdahale etsin.
--
-- Model: ana müfredat (kaynak/data.py -> oturumlar) her kurumda aynıdır ve değişmez. Bir kurumda bir ders
-- için "kurum müfredatı" oluşturulunca o kurumun o dersi bu listeye göre işlenir:
--   * mufredatlar        : kurum × ders (tekil), açıklama, kim/ne zaman
--   * mufredat_haftalari : sıra (1..), isteğe bağlı ana müfredat oturumu (oturum_id: o oturumun sayfası,
--                          tahtası, yoklama ve kazanımı), başlık, açıklama, kazanım, araç, aktif
--   Aktif olmayan hafta plandan çıkar (atlanır). Ana müfredat oturumuna bağlı olmayan "ek hafta" plana
--   girer, başlığıyla görünür; yoklaması alınır ama oturum sayfası ve kazanımı yoktur.
-- Kim:
--   * Öğretmen: mufredat_duzenle yetkisi + dersi onaylı vermek (ogretmen_ders) + kurumun öğretmen üyesi
--     olmak ya da o kurumda o derse kendi şubesi olmak.
--   * Zümre başkanı: mufredat_yonet yetkisi; kendi zümresinin derslerinde, her kurumda. Tam yetkili hepsi.
--   * Görür (salt okunur): kurumu görenler (kurum yöneticisi, koordinatör), zümresini gören, düzenleyenler.
-- Plan: takvim_durumu kurum müfredatı varsa haftaları bu listeden dağıtır (aktif haftalar, sırasıyla);
--   ders_bitti "sonraki oturum"u bu listeden bulur. Kurum müfredatı yoksa her şey eskisi gibi çalışır.
-- Modül: mufredat (panelden kapatılabilir; kapalıyken yazma durur ve plan ana müfredata döner).
-- Hiçbir mevcut satır silinmez ya da değişmez (yalnız yeni yetkiler eklenir; aşağıda 0. bölüm).
-- Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate). Tekrar çalıştırılabilir.

begin;

-- ================================================================ 0. YETKİLER VE MODÜL
insert into public.yetkiler (kod, ad, aciklama, grup, sira, yerlesik) values
  ('mufredat_duzenle', 'Kendi dersinin müfredatını düzenler',
   'Verdiği derslerin, çalıştığı kurumdaki haftalık müfredatına hafta ekler, siler, değiştirir, açıp kapatır.', 'ogretmen', 65, true),
  ('mufredat_yonet', 'Kurumların müfredatını yönetir',
   'Kurum seçip zümresindeki bütün derslerin o kurumdaki haftalık müfredatını düzenler.', 'yonetim', 135, true)
on conflict (kod) do nothing;

-- Unvan şablonları (kişilerin yetkisi şablondan kendiliğinden değişmez; aşağıda ayrıca verilir)
update public.unvanlar set yetkiler = array_append(yetkiler, 'mufredat_duzenle')
 where (kod in ('ogretmen', 'zumre_baskani') or 'sinif_yonet' = any(yetkiler)) and not ('mufredat_duzenle' = any(yetkiler));
update public.unvanlar set yetkiler = array_append(yetkiler, 'mufredat_yonet')
 where (kod = 'zumre_baskani' or 'katalog_duzenle' = any(yetkiler)) and not ('mufredat_yonet' = any(yetkiler));
-- Şube yöneten her öğretmene mufredat_duzenle; ders içeriğini düzenleyen (zümre başkanı) ve tam yetkiliye mufredat_yonet
update public.profiller set yetkiler = array_append(yetkiler, 'mufredat_duzenle')
 where ('sinif_yonet' = any(yetkiler) or 'yetki_yonet' = any(yetkiler)) and not ('mufredat_duzenle' = any(yetkiler));
update public.profiller set yetkiler = array_append(yetkiler, 'mufredat_yonet')
 where ('katalog_duzenle' = any(yetkiler) or 'yetki_yonet' = any(yetkiler)) and not ('mufredat_yonet' = any(yetkiler));
-- Zümre başkanı paneli bu yetkiyle de açılır
update public.paneller set yetkiler = array_append(yetkiler, 'mufredat_yonet')
 where kod = 'zumre' and not ('mufredat_yonet' = any(yetkiler));

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('mufredat', 'Müfredat', 'Kurumdaki dersin haftalık müfredatı: hafta ekle, sil, değiştir, aç/kapat; plan buna göre hesaplanır.', 'ogretmen', null, 110, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.mufredatlar (
  id          uuid primary key default gen_random_uuid(),
  kurum_id    uuid not null references public.kurumlar(id) on delete cascade,
  ders_id     uuid not null references public.dersler(id) on delete cascade,
  aciklama    text not null default '' check (char_length(aciklama) <= 1000),
  olusturan   uuid references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now(),
  guncelleyen uuid references public.profiller(id) on delete set null,
  guncelleme  timestamptz not null default now(),
  unique (kurum_id, ders_id)
);

create table if not exists public.mufredat_haftalari (
  id          uuid primary key default gen_random_uuid(),
  mufredat_id uuid not null references public.mufredatlar(id) on delete cascade,
  sira        int  not null check (sira between 1 and 200),
  oturum_id   uuid references public.oturumlar(id) on delete set null,
  baslik      text not null check (char_length(btrim(baslik)) between 1 and 160),
  aciklama    text not null default '' check (char_length(aciklama) <= 2000),
  kazanim     text not null default '' check (char_length(kazanim) <= 2000),
  arac        text not null default '' check (char_length(arac) <= 120),
  aktif       boolean not null default true,
  guncelleyen uuid references public.profiller(id) on delete set null,
  guncelleme  timestamptz not null default now(),
  constraint mufredat_hafta_sira unique (mufredat_id, sira) deferrable initially deferred
);
create index if not exists mufredat_haftalari_oturum_idx on public.mufredat_haftalari (oturum_id);

alter table public.mufredatlar enable row level security;
alter table public.mufredat_haftalari enable row level security;
revoke all on public.mufredatlar, public.mufredat_haftalari from public, anon, authenticated;
-- Politika yok: doğrudan erişim kapalı, her şey aşağıdaki RPC'lerle.

-- ================================================================ 2. YARDIMCILAR
-- Bu kurumda bu dersin müfredatını değiştirebilir mi?
create or replace function public.mufredati_duzenler_mu(k uuid, d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and k is not null and d is not null and (
    public.tam_yetkili()
    or public.zumrede_yetkim('mufredat_yonet', public.ders_zumresi(d))
    or (public.yetkim('mufredat_duzenle') and public.dersi_veriyor_mu(d)
        and (public.kurumda_mi(k, 'ogretmen')
             or exists (select 1 from public.subeler s where s.kurum_id = k and s.ders_id = d and s.ogretmen_id = auth.uid()))))
$$;

-- Görebilir mi? (düzenleyen, kurumu gören, zümresini gören, o kurumda o dersi veren)
create or replace function public.mufredati_gorur_mu(k uuid, d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (
    public.mufredati_duzenler_mu(k, d)
    or public.kurumu_gorur_mu(k)
    or public.zumreyi_gorur_mu(public.ders_zumresi(d))
    or exists (select 1 from public.subeler s where s.kurum_id = k and s.ders_id = d and s.ogretmen_id = auth.uid()))
$$;

-- Şubenin kurum müfredatı (modül açıksa); yoksa null.
create or replace function public.sube_mufredati(p_sube uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select m.id from public.subeler s join public.mufredatlar m on m.kurum_id = s.kurum_id and m.ders_id = s.ders_id
   where s.id = p_sube and public.modul_acik('mufredat')
$$;

-- Şubenin kurum müfredatındaki aktif haftalar (sırasıyla, poz 1..). takvim_durumu ve ders_bitti (security invoker)
-- tabloyu doğrudan okuyamadığı için bunu kullanır. Yalnız şubeyi gören kişiye döner.
create or replace function public.sube_mufredat_haftalari(p_sube uuid)
returns table (poz int, oturum_id uuid, no int, baslik text, ozel boolean)
language sql stable security definer set search_path = public as $$
  select (row_number() over (order by h.sira))::int, h.oturum_id, o.no, h.baslik, h.oturum_id is null
    from public.mufredat_haftalari h left join public.oturumlar o on o.id = h.oturum_id
   where h.aktif and h.mufredat_id = public.sube_mufredati(p_sube) and public.subeyi_gorur_mu(p_sube)
   order by h.sira
$$;

-- Değişiklik izni (yazmadan önce): müfredat satırını getirir, izin yoksa hata verir.
create or replace function public.mufredat_yazma_izni(p_mufredat uuid) returns public.mufredatlar
language plpgsql stable security definer set search_path = public as $$
declare m public.mufredatlar;
begin
  if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
  select * into m from public.mufredatlar where id = p_mufredat;
  if m.id is null then raise exception 'Müfredat bulunamadı.' using errcode = 'P0002'; end if;
  if not public.mufredati_duzenler_mu(m.kurum_id, m.ders_id) then
    raise exception 'Bu müfredatı değiştirme yetkin yok.' using errcode = '42501';
  end if;
  return m;
end $$;

-- Sıraları 1'den başlayarak boşluksuz yeniden numaralar (mevcut sırayı korur).
create or replace function public.mufredat_numarala(p_mufredat uuid) returns void
language sql security definer set search_path = public as $$
  update public.mufredat_haftalari h set sira = t.yeni
    from (select id, row_number() over (order by sira, guncelleme) as yeni
            from public.mufredat_haftalari where mufredat_id = p_mufredat) t
   where h.id = t.id and h.mufredat_id = p_mufredat and h.sira is distinct from t.yeni::int;
$$;

create or replace function public.mufredat_dokundu(p_mufredat uuid) returns void
language sql security definer set search_path = public as $$
  update public.mufredatlar set guncelleme = now(), guncelleyen = auth.uid() where id = p_mufredat;
$$;

-- ================================================================ 3. OKUMA
-- Kişinin görebildiği kurumlar ve her kurumdaki dersler (düzenleyebilir mi, kurum müfredatı var mı).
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
                   'verilen', exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'sube', (select count(*)::int from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'katalog', (select count(*)::int from public.oturumlar o where o.ders_id = d.id),
                   'mufredat', (select jsonb_build_object('id', m.id, 'guncelleme', m.guncelleme,
                        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif))
                      from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id))
                 order by d.sira, d.ad)
            from public.dersler d
           where d.aktif and not coalesce(d.arsiv, false) and public.mufredati_gorur_mu(k.id, d.id)
             and (public.mufredati_duzenler_mu(k.id, d.id) and (v_yonetici or public.dersi_veriyor_mu(d.id))
                  or exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id)
                  or exists (select 1 from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id))), '[]'::jsonb))
        order by k.ad)
        from public.kurumlar k
       where k.aktif and (v_yonetici or public.kurumu_gorur_mu(k.id) or public.kurumda_mi(k.id, 'ogretmen')
              or exists (select 1 from public.subeler s where s.kurum_id = k.id and public.subeyi_gorur_mu(s.id)))), '[]'::jsonb));
end $$;

-- Bir kurumdaki bir dersin müfredatı: kurum müfredatı varsa onun haftaları, yoksa ana müfredat.
create or replace function public.mufredat_getir(p_kurum uuid, p_ders uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  m public.mufredatlar; v_haftalar jsonb; v_kayit jsonb;
begin
  if not public.mufredati_gorur_mu(p_kurum, p_ders) then raise exception 'Bu müfredatı görme yetkin yok.' using errcode = '42501'; end if;
  select * into m from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders;
  if m.id is not null then
    select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'sira', h.sira, 'oturum_id', h.oturum_id,
             'oturum_no', o.no, 'oturum_kod', o.kod, 'oturum_baslik', o.baslik, 'baslik', h.baslik,
             'aciklama', h.aciklama, 'kazanim', h.kazanim, 'arac', h.arac, 'aktif', h.aktif, 'guncelleme', h.guncelleme)
           order by h.sira), '[]'::jsonb)
      into v_haftalar
      from public.mufredat_haftalari h left join public.oturumlar o on o.id = h.oturum_id
     where h.mufredat_id = m.id;
    select coalesce(jsonb_agg(jsonb_build_object('zaman', x.zaman, 'kim', coalesce(nullif(btrim(p.ad_soyad), ''), 'Bir kullanıcı'),
             'ne', x.ne, 'ayrinti', x.ayrinti) order by x.zaman desc), '[]'::jsonb)
      into v_kayit
      from (select * from public.islem_kaydi where hedef = m.id::text and ne like 'mufredat%' order by zaman desc limit 15) x
      left join public.profiller p on p.id = x.kim;
  else
    select coalesce(jsonb_agg(jsonb_build_object('id', null, 'sira', o.rn, 'oturum_id', o.id, 'oturum_no', o.no,
             'oturum_kod', o.kod, 'oturum_baslik', o.baslik, 'baslik', o.baslik, 'aciklama', '', 'kazanim', '',
             'arac', o.arac, 'aktif', true) order by o.no), '[]'::jsonb)
      into v_haftalar
      from (select o.*, row_number() over (order by o.no)::int as rn from public.oturumlar o where o.ders_id = p_ders) o;
    v_kayit := '[]'::jsonb;
  end if;
  return jsonb_build_object(
    'kurum', (select jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur) from public.kurumlar k where k.id = p_kurum),
    'ders', (select jsonb_build_object('id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'renk', d.renk, 'renk_acik', d.renk_acik)
               from public.dersler d where d.id = p_ders),
    'duzenler', public.mufredati_duzenler_mu(p_kurum, p_ders) and public.modul_acik('mufredat'),
    'modul', public.modul_acik('mufredat'),
    'mufredat', case when m.id is null then null else jsonb_build_object('id', m.id, 'aciklama', m.aciklama,
        'olusturma', m.olusturma, 'guncelleme', m.guncelleme,
        'guncelleyen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Bir kullanıcı') from public.profiller p where p.id = m.guncelleyen)) end,
    'haftalar', v_haftalar,
    'katalog', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'no', o.no, 'kod', o.kod, 'baslik', o.baslik, 'arac', o.arac, 'durum', o.durum)
                  order by o.no), '[]'::jsonb) from public.oturumlar o where o.ders_id = p_ders),
    'subeler', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad,
                  'ogretmen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') from public.profiller p where p.id = s.ogretmen_id),
                  'guncel_no', (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id)) order by s.ad), '[]'::jsonb)
                from public.subeler s where s.kurum_id = p_kurum and s.ders_id = p_ders),
    'kayit', v_kayit);
end $$;

-- ================================================================ 4. YAZMA
-- Kurum müfredatı oluşturur. p_bos = false: ana müfredatın bütün oturumları sırasıyla kopyalanır.
create or replace function public.mufredat_olustur(p_kurum uuid, p_ders uuid, p_bos boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
  if not public.mufredati_duzenler_mu(p_kurum, p_ders) then raise exception 'Bu kurumda bu dersin müfredatını oluşturma yetkin yok.' using errcode = '42501'; end if;
  if not exists (select 1 from public.kurumlar where id = p_kurum and aktif) then raise exception 'Kurum bulunamadı ya da kapalı.'; end if;
  if exists (select 1 from public.mufredatlar where kurum_id = p_kurum and ders_id = p_ders) then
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

create or replace function public.mufredat_aciklama(p_mufredat uuid, p_aciklama text)
returns void language plpgsql security definer set search_path = public as $$
declare m public.mufredatlar;
begin
  m := public.mufredat_yazma_izni(p_mufredat);
  update public.mufredatlar set aciklama = left(btrim(coalesce(p_aciklama, '')), 1000), guncelleme = now(), guncelleyen = auth.uid()
   where id = m.id;
  perform public.kayit_ekle('mufredat_aciklama', m.id::text, '{}'::jsonb);
end $$;

-- Hafta ekler (p_id boş) ya da değiştirir. p_sira: eklerken araya koyma yeri (boşsa sona);
-- değiştirirken verilirse hafta o sıraya taşınır.
create or replace function public.mufredat_hafta_kaydet(p_mufredat uuid, p_id uuid, p_baslik text,
  p_aciklama text default '', p_kazanim text default '', p_arac text default '', p_oturum uuid default null,
  p_aktif boolean default true, p_sira int default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  m public.mufredatlar; v_id uuid; v_n int; v_sira int; v_eski int; v_bas text := btrim(coalesce(p_baslik, ''));
begin
  m := public.mufredat_yazma_izni(p_mufredat);
  if v_bas = '' and p_oturum is not null then select left(baslik, 160) into v_bas from public.oturumlar where id = p_oturum; end if;
  if char_length(coalesce(v_bas, '')) = 0 then raise exception 'Haftanın başlığını yaz.' using errcode = '22023'; end if;
  if char_length(v_bas) > 160 then raise exception 'Başlık en çok 160 harf olabilir.' using errcode = '22023'; end if;
  if p_oturum is not null and not exists (select 1 from public.oturumlar where id = p_oturum and ders_id = m.ders_id) then
    raise exception 'Seçilen oturum bu derse ait değil.' using errcode = '22023';
  end if;
  select count(*)::int into v_n from public.mufredat_haftalari where mufredat_id = m.id;
  if p_id is null then
    if v_n >= 200 then raise exception 'Bir müfredatta en çok 200 hafta olabilir.' using errcode = '22023'; end if;
    v_sira := least(greatest(coalesce(p_sira, v_n + 1), 1), v_n + 1);
    update public.mufredat_haftalari set sira = sira + 1 where mufredat_id = m.id and sira >= v_sira;
    insert into public.mufredat_haftalari (mufredat_id, sira, oturum_id, baslik, aciklama, kazanim, arac, aktif, guncelleyen)
    values (m.id, v_sira, p_oturum, v_bas, left(coalesce(p_aciklama, ''), 2000), left(coalesce(p_kazanim, ''), 2000),
            left(btrim(coalesce(p_arac, '')), 120), coalesce(p_aktif, true), auth.uid())
    returning id into v_id;
    perform public.kayit_ekle('mufredat_hafta_ekle', m.id::text, jsonb_build_object('hafta', v_id, 'sira', v_sira, 'baslik', v_bas));
  else
    select sira into v_eski from public.mufredat_haftalari where id = p_id and mufredat_id = m.id;
    if v_eski is null then raise exception 'Hafta bulunamadı.' using errcode = 'P0002'; end if;
    update public.mufredat_haftalari set baslik = v_bas, aciklama = left(coalesce(p_aciklama, ''), 2000),
           kazanim = left(coalesce(p_kazanim, ''), 2000), arac = left(btrim(coalesce(p_arac, '')), 120),
           oturum_id = p_oturum, aktif = coalesce(p_aktif, aktif), guncelleyen = auth.uid(), guncelleme = now()
     where id = p_id and mufredat_id = m.id;
    v_id := p_id;
    if p_sira is not null then
      v_sira := least(greatest(p_sira, 1), v_n);
      if v_sira <> v_eski then
        if v_sira < v_eski then
          update public.mufredat_haftalari set sira = sira + 1 where mufredat_id = m.id and sira >= v_sira and sira < v_eski;
        else
          update public.mufredat_haftalari set sira = sira - 1 where mufredat_id = m.id and sira > v_eski and sira <= v_sira;
        end if;
        update public.mufredat_haftalari set sira = v_sira where id = p_id and mufredat_id = m.id;
      end if;
    end if;
    perform public.kayit_ekle('mufredat_hafta_degistir', m.id::text, jsonb_build_object('hafta', v_id, 'sira', coalesce(v_sira, v_eski), 'baslik', v_bas));
  end if;
  perform public.mufredat_dokundu(m.id);
  return v_id;
end $$;

-- Haftayı aç / kapat (kapalı hafta plandan çıkar).
create or replace function public.mufredat_hafta_aktif(p_id uuid, p_aktif boolean)
returns void language plpgsql security definer set search_path = public as $$
declare m public.mufredatlar; v_muf uuid; v_bas text;
begin
  select mufredat_id, baslik into v_muf, v_bas from public.mufredat_haftalari where id = p_id;
  if v_muf is null then raise exception 'Hafta bulunamadı.' using errcode = 'P0002'; end if;
  m := public.mufredat_yazma_izni(v_muf);
  update public.mufredat_haftalari set aktif = coalesce(p_aktif, true), guncelleyen = auth.uid(), guncelleme = now()
   where id = p_id and mufredat_id = m.id;
  perform public.mufredat_dokundu(m.id);
  perform public.kayit_ekle(case when coalesce(p_aktif, true) then 'mufredat_hafta_ac' else 'mufredat_hafta_kapat' end, m.id::text,
    jsonb_build_object('hafta', p_id, 'baslik', v_bas));
end $$;

create or replace function public.mufredat_hafta_sil(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare m public.mufredatlar; v_muf uuid; v_bas text;
begin
  select mufredat_id, baslik into v_muf, v_bas from public.mufredat_haftalari where id = p_id;
  if v_muf is null then raise exception 'Hafta bulunamadı.' using errcode = 'P0002'; end if;
  m := public.mufredat_yazma_izni(v_muf);
  delete from public.mufredat_haftalari where id = p_id and mufredat_id = m.id;
  perform public.mufredat_numarala(m.id);
  perform public.mufredat_dokundu(m.id);
  perform public.kayit_ekle('mufredat_hafta_sil', m.id::text, jsonb_build_object('hafta', p_id, 'baslik', v_bas));
end $$;

-- Bütün haftaların yeni sırası (müfredattaki her hafta tam bir kez).
create or replace function public.mufredat_sirala(p_mufredat uuid, p_sira uuid[])
returns void language plpgsql security definer set search_path = public as $$
declare m public.mufredatlar; v_n int;
begin
  m := public.mufredat_yazma_izni(p_mufredat);
  select count(*)::int into v_n from public.mufredat_haftalari where mufredat_id = m.id;
  if coalesce(array_length(p_sira, 1), 0) <> v_n
     or (select count(distinct x) from unnest(p_sira) x) <> v_n
     or exists (select 1 from unnest(p_sira) x where not exists (select 1 from public.mufredat_haftalari h where h.id = x and h.mufredat_id = m.id)) then
    raise exception 'Sıra listesi müfredatın haftalarıyla uyuşmuyor. Sayfayı yenileyip tekrar dene.' using errcode = '22023';
  end if;
  update public.mufredat_haftalari h set sira = t.i::int
    from unnest(p_sira) with ordinality as t(id, i)
   where h.id = t.id and h.mufredat_id = m.id;
  perform public.mufredat_dokundu(m.id);
  perform public.kayit_ekle('mufredat_sirala', m.id::text, jsonb_build_object('hafta', v_n));
end $$;

-- Kurum müfredatını kaldırır: bu kurumda ders yeniden ana müfredatla işlenir.
create or replace function public.mufredat_sil(p_mufredat uuid)
returns void language plpgsql security definer set search_path = public as $$
declare m public.mufredatlar;
begin
  m := public.mufredat_yazma_izni(p_mufredat);
  perform public.kayit_ekle('mufredat_sil', m.id::text, jsonb_build_object('kurum', m.kurum_id, 'ders', m.ders_id,
    'hafta', (select count(*) from public.mufredat_haftalari where mufredat_id = m.id)));
  delete from public.mufredatlar where id = m.id;
end $$;

-- ================================================================ 5. PLAN: takvim_durumu (20'deki sürüm + kurum müfredatı)
-- Kurum müfredatı yoksa çıktı 20 ile birebir aynıdır. Varsa:
--   toplam = aktif hafta sayısı; her ders haftasına sırayla bir aktif hafta düşer.
--   hafta.no = o haftaya bağlı ana müfredat oturumunun no'su (ek haftada null), hafta.hafta_no = müfredattaki
--   sırası (aktifler içinde), hafta.baslik = müfredattaki başlık, hafta.ozel = ek hafta.
--   plan_no = plana göre bu haftaya kadarki son bağlı oturumun no'su (guncel_no ile karşılaştırılır),
--   plan_sira = aktif haftalar içindeki sıra; mufredat = true.
create or replace function public.takvim_durumu(p_subeler uuid[], p_tarih date default null)
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare
  bugun date := coalesce(p_tarih, (now() at time zone 'Europe/Istanbul')::date);
  bu_pzt date;
  s record; r record; o_ad text; o_tur text;
  sonuc jsonb := '{}'::jsonb;
  gun int; ilk date; d0 date; pzt date; son date; hafta_pzt date;
  n int; no int; plan int; guncel int; kayip int; kayitsiz int;
  k_hafta int; y_hafta int;
  isl boolean; bitis date; bu jsonb; hafta jsonb; haftalar jsonb; kayip_l jsonb;
  v_muf uuid; w_no int[]; w_bas text[]; w_ozel boolean[]; plan_no int; i int;
begin
  bu_pzt := bugun - (extract(isodow from bugun)::int - 1);
  for s in
    select sb.id, sb.ders_id, sb.kurum_id, sb.baslangic, sb.ders_gunu, sb.guncel_oturum_id,
           dn.baslangic as donem_bas, dn.bitis as donem_bitis
      from public.subeler sb
      left join public.donemler dn on dn.id = public.sube_donem_id(sb.donem_id, sb.baslangic)
     where sb.id = any(coalesce(p_subeler, '{}'))
  loop
    v_muf := public.sube_mufredati(s.id);
    if v_muf is not null then
      select coalesce(array_agg(w.no order by w.poz), '{}'), coalesce(array_agg(w.baslik order by w.poz), '{}'),
             coalesce(array_agg(w.ozel order by w.poz), '{}')
        into w_no, w_bas, w_ozel
        from public.sube_mufredat_haftalari(s.id) w;
      n := coalesce(array_length(w_bas, 1), 0);
    else
      select count(*)::int into n from public.oturumlar where ders_id = s.ders_id;
    end if;
    guncel := (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id);
    if s.baslangic is null then
      sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object('baslangic_yok', true, 'toplam', n, 'guncel_no', guncel,
        'mufredat', v_muf is not null));
      continue;
    end if;
    gun := coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int);
    ilk := greatest(s.baslangic, coalesce(s.donem_bas, s.baslangic));
    d0 := ilk + ((gun - extract(isodow from ilk)::int + 7) % 7);
    son := coalesce(s.donem_bitis, s.baslangic + 300);
    no := 0; plan := 0; kayip := 0; kayitsiz := 0; bitis := null; bu := null; hafta_pzt := null;
    k_hafta := 0; y_hafta := 0;
    haftalar := '[]'::jsonb; kayip_l := '[]'::jsonb;
    for r in
      select t.d, bool_or(t.telafi) as telafi, max(t.neden) as neden
        from (select g::date as d, false as telafi, null::text as neden
                from generate_series(d0, greatest(son, d0 - 1), interval '7 days') g
              union all
              select o.baslangic, true, o.ad from public.takvim_olaylari o
               where o.ders_var and o.baslangic between ilk and son
                 and (o.kurum_id is null or o.kurum_id = s.kurum_id)
                 and (o.sube_id is null or o.sube_id = s.id)
                 and (o.yerine_gun is null or o.yerine_gun = gun)) t
       where t.d <= son
       group by t.d order by t.d limit 80
    loop
      pzt := r.d - (extract(isodow from r.d)::int - 1);
      if hafta_pzt is distinct from pzt then
        hafta_pzt := pzt; k_hafta := 0;
        select count(distinct y.tarih)::int into y_hafta from public.yoklamalar y
         where y.sube_id = s.id and y.tarih between pzt and pzt + 6;
      end if;
      o_ad := null; o_tur := null;
      if not r.telafi then
        select o.ad, o.tur into o_ad, o_tur from public.takvim_olaylari o
         where o.ders_yok and r.d between o.baslangic and o.bitis
           and (o.kurum_id is null or o.kurum_id = s.kurum_id)
           and (o.sube_id is null or o.sube_id = s.id)
         order by (o.sube_id is not null) desc, (o.kurum_id is not null) desc, o.baslangic limit 1;
      end if;
      if o_ad is not null then
        hafta := jsonb_build_object('tarih', r.d, 'durum', 'tatil', 'neden', o_ad, 'tur', o_tur);
        kayip_l := kayip_l || jsonb_build_array(jsonb_build_object('tarih', r.d, 'neden', o_ad, 'tur', o_tur, 'gecti', r.d <= bugun));
        if r.d <= bugun then kayip := kayip + 1; end if;
      else
        no := no + 1; k_hafta := k_hafta + 1;
        isl := y_hafta >= k_hafta;
        if v_muf is not null then
          hafta := jsonb_build_object('tarih', r.d, 'no', case when no <= n then w_no[no] end,
            'durum', case when isl then 'islendi' when pzt < bu_pzt then 'kayitsiz' when pzt = bu_pzt then 'bu_hafta' else 'planli' end);
          if no <= n then
            hafta := hafta || jsonb_build_object('hafta_no', no, 'baslik', w_bas[no], 'ozel', w_ozel[no]);
          end if;
        else
          hafta := jsonb_build_object('tarih', r.d, 'no', case when no <= n then no end, 'durum',
            case when isl then 'islendi' when pzt < bu_pzt then 'kayitsiz' when pzt = bu_pzt then 'bu_hafta' else 'planli' end);
        end if;
        if r.telafi then hafta := hafta || jsonb_build_object('telafi', true, 'neden', r.neden); end if;
        if not isl and pzt < bu_pzt and no <= n then kayitsiz := kayitsiz + 1; end if;
        if pzt <= bu_pzt then plan := no; end if;
        if no = n then bitis := r.d; end if;
      end if;
      -- Bu hafta: haftanın ilk işlenmemiş dersi; yoksa son satırı.
      if pzt = bu_pzt and (bu is null or bu->>'durum' in ('tatil', 'islendi')) then bu := hafta; end if;
      haftalar := haftalar || jsonb_build_array(hafta);
    end loop;
    plan := least(plan, n);
    if v_muf is not null then
      plan_no := null; i := plan;
      while i >= 1 and plan_no is null loop plan_no := w_no[i]; i := i - 1; end loop;
      if plan = 0 then plan_no := 0; end if;
    else
      plan_no := plan;
    end if;
    sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object(
      'gun', gun, 'plan_no', plan_no, 'guncel_no', guncel,
      'fark', case when guncel is null or coalesce(plan_no, 0) = 0 then null else plan_no - guncel end,
      'toplam', n, 'kayip', kayip, 'kayip_liste', kayip_l, 'kayitsiz', kayitsiz, 'bu_hafta', bu,
      'tahmini_bitis', bitis, 'yetmiyor', case when bitis is null and n > no then n - no else 0 end,
      'donem_bas', s.donem_bas, 'donem_sonu', son, 'haftalar', haftalar)
      || case when v_muf is not null then jsonb_build_object('mufredat', true, 'plan_sira', plan) else '{}'::jsonb end);
  end loop;
  return sonuc;
end $$;

-- ================================================================ 6. DERS BİTTİ: sonraki oturum kurum müfredatından
-- 24'teki sürümle aynı; yalnız "işlendi" olunca şubenin ilerlediği oturum, kurum müfredatı varsa o listedeki
-- bir sonraki aktif ve oturuma bağlı haftadan alınır (kapalı hafta atlanır).
create or replace function public.ders_bitti(p_sube uuid, p_tarih date, p_oturum uuid,
  p_kayit jsonb default '[]'::jsonb, p_kazanim jsonb default '[]'::jsonb, p_islendi boolean default false)
returns jsonb language plpgsql security invoker set search_path = public as $$
declare
  v_yid uuid; v_sonraki uuid; v_sno int; v_simdi int; n int; v_ilerledi boolean := false;
  v_muf uuid; v_poz int; v_spoz int; v_gpoz int;
begin
  if p_sube is null or p_tarih is null then raise exception 'Şube ve tarih gerekli' using errcode = '22023'; end if;

  if jsonb_array_length(coalesce(p_kayit, '[]'::jsonb)) > 0 then
    insert into yoklamalar (sube_id, tarih, oturum_id, islendi)
    values (p_sube, p_tarih, p_oturum, coalesce(p_islendi, false))
    on conflict (sube_id, tarih, oturum_id) do update set islendi = excluded.islendi or yoklamalar.islendi
    returning id into v_yid;

    insert into yoklama_kayit (yoklama_id, ogrenci_id, durum, katilim)
    select v_yid, r.ogrenci_id, r.durum, r.katilim
    from jsonb_to_recordset(p_kayit) as r(ogrenci_id uuid, durum text, katilim smallint)
    on conflict (yoklama_id, ogrenci_id) do update set durum = excluded.durum, katilim = excluded.katilim;
  end if;

  if p_oturum is not null and jsonb_array_length(coalesce(p_kazanim, '[]'::jsonb)) > 0 then
    insert into kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    select r.ogrenci_id, p_oturum, r.seviye, now()
    from jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where r.seviye between 1 and 3
    on conflict (ogrenci_id, oturum_id) do update set seviye = excluded.seviye, guncelleme = now();

    delete from kazanimlar k
    using jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where k.oturum_id = p_oturum and k.ogrenci_id = r.ogrenci_id and coalesce(r.seviye, 0) = 0;
  end if;

  if coalesce(p_islendi, false) and p_oturum is not null then
    v_muf := public.sube_mufredati(p_sube);
    if v_muf is not null then
      -- Aktif haftalar içindeki sıra (1..). İşlenen oturumun haftası, sonraki bağlı hafta, şubenin şimdiki haftası.
      select min(t.poz) into v_poz from public.sube_mufredat_haftalari(p_sube) t where t.oturum_id = p_oturum;
    end if;
    if v_poz is not null then
      select t.oturum_id, t.poz into v_sonraki, v_spoz from public.sube_mufredat_haftalari(p_sube) t
       where t.poz > v_poz and t.oturum_id is not null and t.oturum_id <> p_oturum order by t.poz limit 1;
      if v_sonraki is not null then
        select o.no into v_sno from oturumlar o where o.id = v_sonraki;
        select min(t.poz) into v_gpoz from public.sube_mufredat_haftalari(p_sube) t
         where t.oturum_id = (select guncel_oturum_id from subeler where id = p_sube);
        if v_gpoz is null or v_gpoz < v_spoz then
          update subeler set guncel_oturum_id = v_sonraki where id = p_sube;
          get diagnostics n = row_count;
          v_ilerledi := n > 0;
        end if;
      end if;
    else
      select o2.id, o2.no into v_sonraki, v_sno
      from oturumlar o1 join oturumlar o2 on o2.ders_id = o1.ders_id and o2.no > o1.no
      where o1.id = p_oturum order by o2.no limit 1;
      if v_sonraki is not null then
        select o.no into v_simdi from subeler s join oturumlar o on o.id = s.guncel_oturum_id where s.id = p_sube;
        if v_simdi is null or v_simdi < v_sno then
          update subeler set guncel_oturum_id = v_sonraki where id = p_sube;
          get diagnostics n = row_count;
          v_ilerledi := n > 0;
        end if;
      end if;
    end if;
  end if;

  return jsonb_build_object('yoklama_id', v_yid, 'ilerledi', v_ilerledi, 'sonraki_no', v_sno);
end $$;

-- ================================================================ 7. İZİNLER
revoke all on function public.mufredati_duzenler_mu(uuid, uuid), public.mufredati_gorur_mu(uuid, uuid),
  public.sube_mufredati(uuid), public.sube_mufredat_haftalari(uuid), public.mufredat_yazma_izni(uuid), public.mufredat_numarala(uuid), public.mufredat_dokundu(uuid),
  public.mufredat_kapsam(), public.mufredat_getir(uuid, uuid), public.mufredat_olustur(uuid, uuid, boolean),
  public.mufredat_aciklama(uuid, text), public.mufredat_hafta_kaydet(uuid, uuid, text, text, text, text, uuid, boolean, int),
  public.mufredat_hafta_aktif(uuid, boolean), public.mufredat_hafta_sil(uuid), public.mufredat_sirala(uuid, uuid[]),
  public.mufredat_sil(uuid) from public, anon;
-- İç yardımcılar dışarı kapalı (sube_mufredati takvim_durumu ve ders_bitti için authenticated'a açık; yalnız id döner)
revoke all on function public.mufredat_yazma_izni(uuid), public.mufredat_numarala(uuid), public.mufredat_dokundu(uuid) from authenticated;
grant execute on function public.mufredati_duzenler_mu(uuid, uuid), public.mufredati_gorur_mu(uuid, uuid), public.sube_mufredati(uuid),
  public.sube_mufredat_haftalari(uuid), public.mufredat_kapsam(), public.mufredat_getir(uuid, uuid), public.mufredat_olustur(uuid, uuid, boolean),
  public.mufredat_aciklama(uuid, text), public.mufredat_hafta_kaydet(uuid, uuid, text, text, text, text, uuid, boolean, int),
  public.mufredat_hafta_aktif(uuid, boolean), public.mufredat_hafta_sil(uuid), public.mufredat_sirala(uuid, uuid[]),
  public.mufredat_sil(uuid) to authenticated;

commit;
