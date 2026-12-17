-- 13_takvim_ve_paneller.sql  (12'den sonra çalıştırılır)
-- 1. Kurum türü (Bilgi Evi / Çocuk Üniversitesi / okul / diğer, public.kurum_tur_ayarla) + şube ders günü
--    + public.sube_yonet: zümre başkanı şubenin kurumunu, öğretmenini, gününü değiştirir.
-- 2. Akademik takvim: public.takvim_olaylari (tatil, yağış, zorunlu hal, şube iptali)
--    + public.takvim_durumu(şubeler): müfredatın hangi hafta hangi oturumda olması gerektiğini,
--    kaybedilen haftaları ve nedenlerini hesaplayan çekirdek.
-- 3. Paneller ve modüller: public.paneller, public.sistem_modulleri, özel yetki tanımlama,
--    public.yetki_dagit (zümre başkanı / geliştirici kendi zümresine yetki verir, alır).
-- Yeni yetkiler: sube_yonet, takvim_yonet, yetki_dagit, ozet_gor, modul_yonet. Yeni unvan: Şef.

begin;

-- ================================================================ 1. KURUM TÜRÜ VE ŞUBE ATAMA
alter table public.kurumlar add column if not exists tur text not null default 'diger'
  check (tur in ('bilgi_evi', 'cocuk_universitesi', 'okul', 'diger'));
update public.kurumlar set tur = 'cocuk_universitesi' where tur = 'diger' and ad ilike '%niversite%';
update public.kurumlar set tur = 'bilgi_evi' where tur = 'diger' and ad ilike '%bilgi%ev%';

-- Ders günü (1 = pazartesi ... 7 = pazar). Boşsa derse başlama tarihinin günü kullanılır.
alter table public.subeler add column if not exists ders_gunu smallint check (ders_gunu is null or ders_gunu between 1 and 7);

-- Kurum türünü değiştir (kurum_kaydet 07'deki haliyle kalır; tür ayrı kaydedilir).
create or replace function public.kurum_tur_ayarla(p_id uuid, p_tur text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.yetkim('kurum_yonet') or public.tam_yetkili()) then raise exception 'Bu işlem için yetkin yok'; end if;
  if p_tur not in ('bilgi_evi', 'cocuk_universitesi', 'okul', 'diger') then raise exception 'Geçersiz kurum türü'; end if;
  update public.kurumlar set tur = p_tur where id = p_id;
  if not found then raise exception 'Kurum bulunamadı'; end if;
  perform public.kayit_ekle('kurum_tur', p_id::text, jsonb_build_object('tur', p_tur));
end $$;

-- Şubeyi başka kuruma / öğretmene taşı, ders gününü ya da başlangıcını değiştir.
-- Tam yetkili ve kurum_yonet: her şube. sube_yonet: kendi zümresinin derslerindeki şubeler.
-- Yeni öğretmen kurumun ve dersin listesinde yoksa eklenir (aksi halde şubesini düzenleyemezdi).
create or replace function public.sube_yonet(
  p_sube uuid, p_kurum uuid default null, p_ogretmen uuid default null, p_ad text default null,
  p_ders_gunu smallint default null, p_baslangic date default null)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler; o public.profiller; v_kurum uuid; v_ogr uuid; v_ad text := nullif(btrim(coalesce(p_ad, '')), '');
begin
  select * into s from public.subeler where id = p_sube;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not (public.tam_yetkili() or public.yetkim('kurum_yonet')
          or public.zumrede_yetkim('sube_yonet', public.ders_zumresi(s.ders_id))) then
    raise exception 'Bu şubeyi değiştirme yetkin yok' using errcode = '42501';
  end if;
  if v_ad is not null and char_length(v_ad) > 60 then raise exception 'Şube adı en çok 60 karakter'; end if;
  v_kurum := coalesce(p_kurum, s.kurum_id);
  v_ogr := coalesce(p_ogretmen, s.ogretmen_id);
  if not exists (select 1 from public.kurumlar where id = v_kurum) then raise exception 'Kurum bulunamadı'; end if;
  if v_ogr <> s.ogretmen_id then
    select * into o from public.profiller where id = v_ogr;
    if o.id is null or o.durum <> 'aktif' then raise exception 'Öğretmen bulunamadı ya da hesabı aktif değil'; end if;
    insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
    values (v_ogr, s.ders_id, 'onaylandi', auth.uid(), now())
    on conflict (ogretmen_id, ders_id) do update set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now();
  end if;
  insert into public.kurum_uyeleri (kurum_id, kisi_id, gorev) values (v_kurum, v_ogr, 'ogretmen') on conflict do nothing;
  update public.subeler
     set kurum_id = v_kurum, ogretmen_id = v_ogr, ad = coalesce(v_ad, ad),
         ders_gunu = coalesce(p_ders_gunu, ders_gunu), baslangic = coalesce(p_baslangic, baslangic)
   where id = p_sube;
  perform public.kayit_ekle('sube_yonet', p_sube::text, jsonb_build_object(
    'eski_kurum', s.kurum_id, 'kurum', v_kurum, 'eski_ogretmen', s.ogretmen_id, 'ogretmen', v_ogr,
    'ad', coalesce(v_ad, s.ad), 'ders_gunu', p_ders_gunu, 'baslangic', p_baslangic));
end $$;

-- ================================================================ 2. AKADEMİK TAKVİM
update public.donemler set baslangic = date '2026-09-14' where ad = '2026-2027' and baslangic is null;
update public.donemler set bitis = date '2027-06-25' where ad = '2026-2027' and bitis is null;

create table if not exists public.takvim_olaylari (
  id         uuid primary key default gen_random_uuid(),
  donem_id   uuid references public.donemler(id) on delete set null,
  baslangic  date not null,
  bitis      date not null,
  tur        text not null default 'diger'
             check (tur in ('resmi_tatil', 'ara_tatil', 'yariyil', 'hava', 'zorunlu', 'etkinlik', 'diger')),
  ad         text not null check (char_length(btrim(ad)) between 2 and 80),
  ders_yok   boolean not null default true,
  kurum_id   uuid references public.kurumlar(id) on delete cascade,
  sube_id    uuid references public.subeler(id) on delete cascade,
  aciklama   text check (aciklama is null or char_length(aciklama) <= 300),
  ekleyen    uuid default auth.uid() references public.profiller(id) on delete set null,
  olusturma  timestamptz not null default now(),
  check (bitis >= baslangic and bitis - baslangic <= 120)
);
create index if not exists takvim_olaylari_tarih on public.takvim_olaylari (baslangic, bitis);

-- Kim takvime olay ekler? takvim_yonet (genel), kurum yöneticisi (kendi kurumu),
-- şubenin öğretmeni (yalnızca kendi şubesi: o hafta ders yapılamadı gibi).
create or replace function public.takvim_yazabilir(k uuid, s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (
    public.tam_yetkili() or public.yetkim('takvim_yonet')
    or (s is null and k is not null and public.yetkim('kurum_gor') and public.kurumda_mi(k, 'yonetici'))
    or (s is not null and public.subede_yetkim('sinif_yonet', s)))
$$;

alter table public.takvim_olaylari enable row level security;
revoke all on public.takvim_olaylari from public, anon;
grant select, insert, update, delete on public.takvim_olaylari to authenticated;
create policy takvim_oku on public.takvim_olaylari for select to authenticated
  using (public.aktif_mi() and (sube_id is null or public.subeyi_gorur_mu(sube_id)));
create policy takvim_ekle on public.takvim_olaylari for insert to authenticated
  with check (public.takvim_yazabilir(kurum_id, sube_id));
create policy takvim_duzenle on public.takvim_olaylari for update to authenticated
  using (public.takvim_yazabilir(kurum_id, sube_id)) with check (public.takvim_yazabilir(kurum_id, sube_id));
create policy takvim_sil on public.takvim_olaylari for delete to authenticated
  using (public.takvim_yazabilir(kurum_id, sube_id));

-- 2026-2027 resmi tatilleri ve MEB ara tatilleri (bütün kurumlar için; kurum devam ediyorsa silinebilir).
insert into public.takvim_olaylari (donem_id, baslangic, bitis, tur, ad, ders_yok, ekleyen)
select (select id from public.donemler where ad = '2026-2027' limit 1), v.b, v.s, v.t, v.a, v.y, null
  from (values
    (date '2026-10-28', date '2026-10-28', 'resmi_tatil', 'Cumhuriyet Bayramı arifesi (yarım gün)', false),
    (date '2026-10-29', date '2026-10-29', 'resmi_tatil', 'Cumhuriyet Bayramı', true),
    (date '2026-11-16', date '2026-11-20', 'ara_tatil',   '1. dönem ara tatili', true),
    (date '2027-01-01', date '2027-01-01', 'resmi_tatil', 'Yılbaşı', true),
    (date '2027-01-25', date '2027-02-05', 'yariyil',     'Yarıyıl tatili', true),
    (date '2027-03-08', date '2027-03-12', 'ara_tatil',   '2. dönem ara tatili', true),
    (date '2027-03-09', date '2027-03-11', 'resmi_tatil', 'Ramazan Bayramı', true),
    (date '2027-04-23', date '2027-04-23', 'resmi_tatil', 'Ulusal Egemenlik ve Çocuk Bayramı', true),
    (date '2027-05-01', date '2027-05-01', 'resmi_tatil', 'Emek ve Dayanışma Günü', true),
    (date '2027-05-16', date '2027-05-19', 'resmi_tatil', 'Kurban Bayramı', true),
    (date '2027-05-19', date '2027-05-19', 'resmi_tatil', 'Atatürk''ü Anma, Gençlik ve Spor Bayramı', true)
  ) as v(b, s, t, a, y)
 where not exists (select 1 from public.takvim_olaylari o where o.baslangic = v.b and o.ad = v.a);

-- Çekirdek: her şube için haftalık ders tarihleri, tatil/yağış haftaları, plana göre oturum.
-- Çağıranın yetkisiyle çalışır (security invoker): yalnızca görebildiği şubeler döner.
-- Dönen değer: { "<şube id>": { plan_no, guncel_no, fark, toplam, kayip, kayip_liste, kayitsiz,
--                bu_hafta, tahmini_bitis, yetmiyor, donem_sonu, gun, haftalar } }
-- fark > 0 : şube plana göre o kadar oturum geride; fark < 0 : önde.
create or replace function public.takvim_durumu(p_subeler uuid[], p_tarih date default null)
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare
  bugun date := coalesce(p_tarih, (now() at time zone 'Europe/Istanbul')::date);
  bu_pzt date;
  s record; olay record;
  sonuc jsonb := '{}'::jsonb;
  gun int; d date; pzt date; son date;
  n int; no int; plan int; guncel int; kayip int; kayitsiz int; i int;
  isl boolean; bitis date; bu jsonb; hafta jsonb; haftalar jsonb; kayip_l jsonb;
begin
  bu_pzt := bugun - (extract(isodow from bugun)::int - 1);
  for s in
    select sb.id, sb.ders_id, sb.kurum_id, sb.baslangic, sb.ders_gunu, sb.guncel_oturum_id,
           coalesce(dn.bitis, (select x.bitis from public.donemler x where x.aktif and x.bitis is not null
                                order by x.bitis desc limit 1)) as donem_bitis
      from public.subeler sb left join public.donemler dn on dn.id = sb.donem_id
     where sb.id = any(coalesce(p_subeler, '{}'))
  loop
    select count(*)::int into n from public.oturumlar where ders_id = s.ders_id;
    guncel := (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id);
    if s.baslangic is null then
      sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object('baslangic_yok', true, 'toplam', n, 'guncel_no', guncel));
      continue;
    end if;
    gun := coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int);
    d := s.baslangic + ((gun - extract(isodow from s.baslangic)::int + 7) % 7);
    son := coalesce(s.donem_bitis, s.baslangic + 300);
    no := 0; plan := 0; kayip := 0; kayitsiz := 0; i := 0; bitis := null; bu := null;
    haftalar := '[]'::jsonb; kayip_l := '[]'::jsonb;
    while d <= son and i < 60 loop
      i := i + 1;
      pzt := d - (extract(isodow from d)::int - 1);
      select o.ad, o.tur into olay from public.takvim_olaylari o
       where o.ders_yok and d between o.baslangic and o.bitis
         and (o.kurum_id is null or o.kurum_id = s.kurum_id)
         and (o.sube_id is null or o.sube_id = s.id)
       order by (o.sube_id is not null) desc, (o.kurum_id is not null) desc, o.baslangic limit 1;
      if found then
        hafta := jsonb_build_object('tarih', d, 'durum', 'tatil', 'neden', olay.ad, 'tur', olay.tur);
        kayip_l := kayip_l || jsonb_build_array(jsonb_build_object('tarih', d, 'neden', olay.ad, 'tur', olay.tur, 'gecti', d <= bugun));
        if d <= bugun then kayip := kayip + 1; end if;
      else
        no := no + 1;
        isl := exists (select 1 from public.yoklamalar y where y.sube_id = s.id and y.tarih between pzt and pzt + 6);
        hafta := jsonb_build_object('tarih', d, 'no', case when no <= n then no end, 'durum',
          case when isl then 'islendi' when pzt < bu_pzt then 'kayitsiz' when pzt = bu_pzt then 'bu_hafta' else 'planli' end);
        if not isl and pzt < bu_pzt and no <= n then kayitsiz := kayitsiz + 1; end if;
        if pzt <= bu_pzt then plan := no; end if;
        if no = n then bitis := d; end if;
      end if;
      if pzt = bu_pzt then bu := hafta; end if;
      haftalar := haftalar || jsonb_build_array(hafta);
      d := d + 7;
    end loop;
    plan := least(plan, n);
    sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object(
      'gun', gun, 'plan_no', plan, 'guncel_no', guncel, 'fark', case when guncel is null or plan = 0 then null else plan - guncel end,
      'toplam', n, 'kayip', kayip, 'kayip_liste', kayip_l, 'kayitsiz', kayitsiz, 'bu_hafta', bu,
      'tahmini_bitis', bitis, 'yetmiyor', case when bitis is null and n > no then n - no else 0 end,
      'donem_sonu', son, 'haftalar', haftalar));
  end loop;
  return sonuc;
end $$;

-- ================================================================ 3. YETKİLER, PANELLER, MODÜLLER
alter table public.yetkiler add column if not exists yerlesik boolean not null default true;

insert into public.yetkiler (kod, ad, aciklama, grup, sira, yerlesik) values
  ('ozet_gor',     'Kurumlar özetini görür (Şef)', 'Bütün kurumların şube, öğretmen ve ilerleme özetini gösteren Şef panelini açar.', 'yonetim', 155, true),
  ('yetki_dagit',  'Zümresine yetki verir / alır', 'Kendi zümresindeki öğretmenlere, kendisinde olan yetkileri verip geri alabilir.', 'yonetim', 171, true),
  ('sube_yonet',   'Şubeleri kurum ve öğretmene atar', 'Zümresinin şubelerinin kurumunu, öğretmenini, ders gününü değiştirir.', 'yonetim', 172, true),
  ('takvim_yonet', 'Akademik takvimi yönetir', 'Tatil, yağış ve zorunlu halleri bütün kurumlar için takvime ekler.', 'yonetim', 178, true),
  ('modul_yonet',  'Modül ve panelleri yönetir', 'Modül tanımlar, açar, kapatır; panel ve yeni yetki tanımlar.', 'gelistirici', 230, true)
on conflict (kod) do nothing;

-- Unvan şablonları (kişilerin mevcut yetkileri değişmez; tam yetkililer aşağıda ayrıca güncellenir)
insert into public.unvanlar (kod, ad, yetkiler, sira) values ('sef', 'Şef', array['tum_gor','ozet_gor','kayit_gor'], 35)
  on conflict (kod) do nothing;
update public.unvanlar u set yetkiler = (select array_agg(y.kod order by y.sira) from public.yetkiler y
   where y.kod = any(u.yetkiler || case u.kod
     when 'zumre_baskani' then array['sube_yonet','takvim_yonet','yetki_dagit','kurum_yonet','modul_yonet']
     when 'koordinator' then array['takvim_yonet','ozet_gor']
     when 'yazilim_gelistirici' then array['modul_yonet','yetki_dagit']
     else array[]::text[] end))
 where u.kod in ('zumre_baskani', 'koordinator', 'yazilim_gelistirici');
-- Tam yetkili (yetki_yonet) kişiler yeni yetkilerin hepsini alır.
update public.profiller p set yetkiler = (select array_agg(y.kod order by y.sira) from public.yetkiler y
   where y.kod = any(p.yetkiler || array['ozet_gor','yetki_dagit','sube_yonet','takvim_yonet','modul_yonet']))
 where 'yetki_yonet' = any(p.yetkiler);

create table if not exists public.paneller (
  kod      text primary key check (kod ~ '^[a-z][a-z0-9_]{1,30}$'),
  ad       text not null check (char_length(btrim(ad)) between 2 and 40),
  aciklama text check (aciklama is null or char_length(aciklama) <= 200),
  yetkiler text[] not null default '{}',   -- bu yetkilerden biri olan paneli görür
  aktif    boolean not null default true,
  sira     int not null default 100,
  yerlesik boolean not null default false
);
insert into public.paneller (kod, ad, aciklama, yetkiler, sira, yerlesik) values
  ('ogretmen',    'Öğretmen', 'Derslerim, kurumlarım ve şubelerim, bu haftam.', array['ders_sec','sinif_yonet','yoklama_al','kazanim_gir'], 10, true),
  ('zumre',       'Zümre başkanı', 'Onaylar, şube ve kurum atama, yetki verme, müfredat.', array['uye_onayla','ders_onayla','katalog_duzenle','zumre_gor','sube_yonet','yetki_dagit'], 20, true),
  ('kurum',       'Kurum yöneticisi', 'Kurumun şubeleri, öğretmenleri ve kurum takvimi.', array['kurum_gor','kurum_yonet'], 30, true),
  ('koordinator', 'Koordinatör', 'Bütün şubeler, akademik takvim, işlem kaydı.', array['tum_gor','takvim_yonet','kayit_gor'], 40, true),
  ('sef',         'Şef', 'Bütün kurumların özeti.', array['ozet_gor'], 50, true),
  ('gelistirici', 'Yazılım geliştirici', 'Modüller, paneller, yetki tanımları, öneriler, sistem durumu.', array['gelistirici','oneri_yonet','modul_yonet'], 60, true)
on conflict (kod) do nothing;

create table if not exists public.sistem_modulleri (
  kod       text primary key check (kod ~ '^[a-z][a-z0-9_]{1,30}$'),
  ad        text not null check (char_length(btrim(ad)) between 2 and 60),
  aciklama  text check (aciklama is null or char_length(aciklama) <= 200),
  panel     text references public.paneller(kod) on delete set null,
  yetki     text references public.yetkiler(kod) on delete set null,
  aktif     boolean not null default true,
  baglanti  text check (baglanti is null or baglanti ~ '^https://[^\s"<>]+$'),
  sira      int not null default 100,
  yerlesik  boolean not null default false
);
insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('takvim',        'Akademik takvim', 'Tatil, yağış ve zorunlu halleri müfredat planına katar.', 'koordinator', null, 10, true),
  ('ogrenci_hesap', 'Öğrenci Scratch/Tinkercad bilgileri', 'Öğrenci kendi giriş bilgisini sitede saklar, Scratch''i yeni sekmede açar.', 'ogretmen', null, 20, true),
  ('portfolyo',     'Öğrenci portfolyosu', 'Öğrenci projelerini yükler, öğretmen değerlendirir.', 'ogretmen', null, 30, true),
  ('sunumlar',      'PDF sunumlar', 'Öğretmen PDF sunum yükler, tahtada gösterir.', 'ogretmen', null, 40, true),
  ('oneri',         'Öneri ve istekler', 'Öğretmenler sisteme öneri gönderir.', 'gelistirici', null, 50, true),
  ('sef_ozet',      'Kurumlar özeti', 'Şef panelindeki bütün kurumlar tablosu.', 'sef', 'ozet_gor', 60, true)
on conflict (kod) do nothing;

alter table public.paneller enable row level security;
alter table public.sistem_modulleri enable row level security;
revoke all on public.paneller, public.sistem_modulleri from public, anon, authenticated;
grant select on public.paneller, public.sistem_modulleri to anon, authenticated;
create policy panel_oku on public.paneller for select using (true);
create policy sismodul_oku on public.sistem_modulleri for select using (true);

create or replace function public.modul_acik(k text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select aktif from public.sistem_modulleri where kod = k), true)
$$;

create or replace function public.modul_yoneticisi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.tam_yetkili() or public.yetkim('modul_yonet')
$$;

-- Modül kapalıysa öğrenci hesap bilgisi yazılamaz (öğrenci de öğretmen de).
create or replace function public.ogr_hesap_modul_kontrol() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.modul_acik('ogrenci_hesap') then raise exception 'Öğrenci hesap bilgileri modülü şu an kapalı'; end if;
  return new;
end $$;
create trigger ogr_hesap_modul before insert or update on public.ogrenci_hesaplari
  for each row execute function public.ogr_hesap_modul_kontrol();

create or replace function public.panel_kaydet(p_kod text, p_ad text, p_aciklama text default null,
  p_yetkiler text[] default '{}', p_aktif boolean default true, p_sira int default null)
returns void language plpgsql security definer set search_path = public as $$
declare temiz text[]; bilinmeyen text;
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  select k into bilinmeyen from unnest(coalesce(p_yetkiler, '{}')) k where k not in (select kod from public.yetkiler) limit 1;
  if bilinmeyen is not null then raise exception 'Bilinmeyen yetki: %', bilinmeyen; end if;
  select coalesce(array_agg(y.kod order by y.sira), '{}') into temiz from public.yetkiler y where y.kod = any(coalesce(p_yetkiler, '{}'));
  insert into public.paneller (kod, ad, aciklama, yetkiler, aktif, sira)
  values (p_kod, btrim(p_ad), nullif(btrim(coalesce(p_aciklama, '')), ''), temiz, coalesce(p_aktif, true),
          coalesce(p_sira, (select max(sira) + 10 from public.paneller), 100))
  on conflict (kod) do update set ad = excluded.ad, aciklama = excluded.aciklama, yetkiler = excluded.yetkiler,
    aktif = excluded.aktif, sira = coalesce(p_sira, public.paneller.sira);
  perform public.kayit_ekle('panel_kaydet', p_kod, jsonb_build_object('ad', btrim(p_ad), 'yetkiler', temiz, 'aktif', coalesce(p_aktif, true)));
end $$;

create or replace function public.panel_sil(p_kod text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if exists (select 1 from public.paneller where kod = p_kod and yerlesik) then raise exception 'Yerleşik panel silinmez; kapatabilirsin'; end if;
  delete from public.paneller where kod = p_kod;
  perform public.kayit_ekle('panel_sil', p_kod, '{}'::jsonb);
end $$;

create or replace function public.modul_kaydet(p_kod text, p_ad text, p_aciklama text default null,
  p_panel text default null, p_yetki text default null, p_aktif boolean default true,
  p_baglanti text default null, p_sira int default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_bag text := nullif(btrim(coalesce(p_baglanti, '')), '');
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if p_panel is not null and not exists (select 1 from public.paneller where kod = p_panel) then raise exception 'Panel bulunamadı'; end if;
  if p_yetki is not null and not exists (select 1 from public.yetkiler where kod = p_yetki) then raise exception 'Yetki bulunamadı'; end if;
  if v_bag is not null and v_bag !~ '^https://[^\s"<>]+$' then raise exception 'Bağlantı https:// ile başlamalı'; end if;
  insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, aktif, baglanti, sira)
  values (p_kod, btrim(p_ad), nullif(btrim(coalesce(p_aciklama, '')), ''), p_panel, p_yetki, coalesce(p_aktif, true), v_bag,
          coalesce(p_sira, (select max(sira) + 10 from public.sistem_modulleri), 100))
  on conflict (kod) do update set ad = excluded.ad, aciklama = excluded.aciklama, panel = excluded.panel,
    yetki = excluded.yetki, aktif = excluded.aktif,
    baglanti = case when public.sistem_modulleri.yerlesik then public.sistem_modulleri.baglanti else excluded.baglanti end,
    sira = coalesce(p_sira, public.sistem_modulleri.sira);
  perform public.kayit_ekle('modul_kaydet', p_kod, jsonb_build_object('ad', btrim(p_ad), 'aktif', coalesce(p_aktif, true), 'panel', p_panel));
end $$;

create or replace function public.modul_sil(p_kod text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if exists (select 1 from public.sistem_modulleri where kod = p_kod and yerlesik) then raise exception 'Yerleşik modül silinmez; kapatabilirsin'; end if;
  delete from public.sistem_modulleri where kod = p_kod;
  perform public.kayit_ekle('modul_sil', p_kod, '{}'::jsonb);
end $$;

-- Yeni yetki tanımla (ör. "robotik_set": robot setlerini ödünç verir). Yerleşik yetkilerin yalnızca adı değişir.
create or replace function public.yetki_tanimla(p_kod text, p_ad text, p_aciklama text default null, p_grup text default 'ogretmen')
returns void language plpgsql security definer set search_path = public as $$
declare y public.yetkiler;
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if p_kod !~ '^[a-z][a-z0-9_]{1,30}$' then raise exception 'Kod küçük harf, rakam ve _ olmalı (ör. robot_set)'; end if;
  if char_length(btrim(coalesce(p_ad, ''))) not between 2 and 60 then raise exception 'Yetki adı 2 ile 60 karakter olmalı'; end if;
  if p_grup not in ('ogretmen', 'yonetim', 'gelistirici') then raise exception 'Grup öğretmen, yönetim ya da geliştirici olmalı'; end if;
  select * into y from public.yetkiler where kod = p_kod;
  if y.kod is null then
    insert into public.yetkiler (kod, ad, aciklama, grup, sira, yerlesik)
    values (p_kod, btrim(p_ad), nullif(btrim(coalesce(p_aciklama, '')), ''), p_grup,
            (select coalesce(max(sira), 0) + 10 from public.yetkiler), false);
  elsif y.yerlesik then
    if not public.tam_yetkili() then raise exception 'Yerleşik yetkinin adını yalnızca tam yetkili değiştirir'; end if;
    update public.yetkiler set ad = btrim(p_ad), aciklama = coalesce(nullif(btrim(coalesce(p_aciklama, '')), ''), aciklama) where kod = p_kod;
  else
    update public.yetkiler set ad = btrim(p_ad), aciklama = nullif(btrim(coalesce(p_aciklama, '')), ''), grup = p_grup where kod = p_kod;
  end if;
  perform public.kayit_ekle('yetki_tanimla', p_kod, jsonb_build_object('ad', btrim(p_ad), 'grup', p_grup));
end $$;

create or replace function public.yetki_sil(p_kod text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.modul_yoneticisi() then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if not exists (select 1 from public.yetkiler where kod = p_kod and not yerlesik) then raise exception 'Yalnızca sonradan tanımlanan yetkiler silinir'; end if;
  update public.profiller set yetkiler = array_remove(yetkiler, p_kod) where p_kod = any(yetkiler);
  update public.unvanlar set yetkiler = array_remove(yetkiler, p_kod) where p_kod = any(yetkiler);
  update public.paneller set yetkiler = array_remove(yetkiler, p_kod) where p_kod = any(yetkiler);
  delete from public.yetkiler where kod = p_kod;
  perform public.kayit_ekle('yetki_sil', p_kod, '{}'::jsonb);
end $$;

-- Yetki ver / al. Tam yetkili: herkese (kendisi hariç; kendisi için yetki_ver).
-- yetki_dagit: kendi zümresindeki ya da onay bekleyen, üst yetkisi olmayan kişiye;
-- yalnızca kendisinde olan yetkileri verir/alır; tam yetki, yetki dağıtma ve modül yönetme hariç.
create or replace function public.yetki_dagit(p_kisi uuid, p_yetkiler text[], p_unvan text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  o public.profiller; ben public.profiller; tam boolean := public.tam_yetkili();
  temiz text[]; degisen text[]; bilinmeyen text; u public.unvanlar;
  korunan text[] := array['yetki_yonet', 'yetki_dagit', 'modul_yonet'];
begin
  if not (tam or public.yetkim('yetki_dagit')) then raise exception 'Bu işlem için yetkin yok' using errcode = '42501'; end if;
  if p_kisi = auth.uid() then raise exception 'Kendi yetkini bu yolla değiştiremezsin'; end if;
  select * into o from public.profiller where id = p_kisi;
  if o.id is null then raise exception 'Kişi bulunamadı'; end if;
  select * into ben from public.profiller where id = auth.uid();
  select k into bilinmeyen from unnest(coalesce(p_yetkiler, '{}')) k where k not in (select kod from public.yetkiler) limit 1;
  if bilinmeyen is not null then raise exception 'Bilinmeyen yetki: %', bilinmeyen; end if;
  select coalesce(array_agg(y.kod order by y.sira), '{}') into temiz from public.yetkiler y where y.kod = any(coalesce(p_yetkiler, '{}'));
  select coalesce(array_agg(k), '{}') into degisen from (
    select k from unnest(temiz) k where not k = any(o.yetkiler)
    union select k from unnest(o.yetkiler) k where not k = any(temiz)) x;
  if p_unvan is not null then
    select * into u from public.unvanlar where kod = p_unvan;
    if u.kod is null then raise exception 'Unvan bulunamadı'; end if;
  end if;
  if not tam then
    if 'yetki_yonet' = any(o.yetkiler) then raise exception 'Tam yetkili kişinin yetkisi değiştirilemez'; end if;
    if o.durum <> 'beklemede' and o.zumre_id is distinct from ben.zumre_id then raise exception 'Bu kişi senin zümrende değil'; end if;
    select k into bilinmeyen from unnest(degisen) k where k = any(korunan) or not k = any(ben.yetkiler) limit 1;
    if bilinmeyen is not null then raise exception 'Bu yetkiyi veremez ya da alamazsın: %', bilinmeyen; end if;
    if u.kod is not null and 'yetki_yonet' = any(u.yetkiler) then raise exception 'Bu unvanı yalnızca tam yetkili verir'; end if;
  end if;
  update public.profiller set yetkiler = temiz, unvan = coalesce(p_unvan, unvan) where id = p_kisi;
  perform public.kayit_ekle('yetki_dagit', p_kisi::text, jsonb_build_object('ad', o.ad_soyad, 'unvan', coalesce(p_unvan, o.unvan),
    'eklenen', (select coalesce(array_agg(k), '{}') from unnest(temiz) k where not k = any(o.yetkiler)),
    'cikan',   (select coalesce(array_agg(k), '{}') from unnest(o.yetkiler) k where not k = any(temiz))));
end $$;

-- ================================================================ İZİNLER
revoke execute on function
  public.kurum_tur_ayarla(uuid, text),
  public.sube_yonet(uuid, uuid, uuid, text, smallint, date),
  public.takvim_yazabilir(uuid, uuid),
  public.takvim_durumu(uuid[], date),
  public.modul_yoneticisi(),
  public.ogr_hesap_modul_kontrol(),
  public.panel_kaydet(text, text, text, text[], boolean, int),
  public.panel_sil(text),
  public.modul_kaydet(text, text, text, text, text, boolean, text, int),
  public.modul_sil(text),
  public.yetki_tanimla(text, text, text, text),
  public.yetki_sil(text),
  public.yetki_dagit(uuid, text[], text)
from public, anon;
grant execute on function
  public.kurum_tur_ayarla(uuid, text),
  public.sube_yonet(uuid, uuid, uuid, text, smallint, date),
  public.takvim_yazabilir(uuid, uuid),
  public.takvim_durumu(uuid[], date),
  public.modul_yoneticisi(),
  public.panel_kaydet(text, text, text, text[], boolean, int),
  public.panel_sil(text),
  public.modul_kaydet(text, text, text, text, text, boolean, text, int),
  public.modul_sil(text),
  public.yetki_tanimla(text, text, text, text),
  public.yetki_sil(text),
  public.yetki_dagit(uuid, text[], text)
to authenticated;
revoke execute on function public.modul_acik(text) from public;
grant execute on function public.modul_acik(text) to anon, authenticated;

commit;
