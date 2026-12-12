-- =====================================================================
-- Ders Atölyesi · 05: Unvan ve yetki sistemi
-- 01, 02 ve 04'ten sonra çalıştırılır. Tekrar çalıştırılabilir.
--
-- Bu dosya sabit rolleri (öğretmen, zümre başkanı, koordinatör, yönetici)
-- kaldırır. Yerine:
--   * yetkiler  : sistemdeki tek tek izinler (ör. yoklama_al, tum_gor)
--   * unvanlar  : hazır yetki setleri (Öğretmen, Zümre başkanı ...)
--   * profiller : her kişinin durumu (beklemede/aktif/pasif), unvanı,
--                 zümresi ve kendi yetki listesi
-- Kişiye unvan verilince o unvanın yetkileri kopyalanır; sonra tek tek
-- eklenip çıkarılabilir. Bütün satır kuralları (RLS) yetkilere bakar.
--
-- Not: 05 çalıştıktan sonra 01 ve 04 tekrar çalıştırılmaz; o dosyalardaki
-- eski rol kuralları bu dosyada yetki kurallarıyla değiştirilmiştir.
-- =====================================================================

-- ---------------------------------------------------------------- KATALOG
create table if not exists public.yetkiler (
  kod       text primary key,
  ad        text not null,
  aciklama  text not null default '',
  grup      text not null check (grup in ('ogretmen','yonetim','gelistirici')),
  sira      int  not null default 0
);

insert into public.yetkiler (kod, ad, aciklama, grup, sira) values
  ('ders_sec',        'Ders seçer ve verir',            'Zümresindeki dersleri seçer; onaylanınca dersi verir ve öğretmen notlarını görür.', 'ogretmen', 10),
  ('sinif_yonet',     'Şube ve öğrenci listesi',        'Verdiği derse şube açar, öğrenci kodlarını ekler, kendi haftasını ayarlar.',          'ogretmen', 20),
  ('yoklama_al',      'Yoklama alır',                   'Kendi şubelerinde yoklama ve derse katılım girer.',                                  'ogretmen', 30),
  ('kazanim_gir',     'Kazanım işaretler',              'Kendi öğrencilerinin konu kazanımlarını işaretler.',                                'ogretmen', 40),
  ('rapor_kendi',     'Kendi raporlarını görür',        'Kendi şubelerinin katılım ve kazanım raporları.',                                   'ogretmen', 50),
  ('oneri_gonder',    'Öneri / istek gönderir',         'Panelden öneri gönderir, kendi isteklerinin durumunu görür.',                       'ogretmen', 60),
  ('uye_onayla',      'Hesap onaylar',                  'Yeni hesapları onaylar ya da reddeder; zümresindeki öğretmeni pasif yapar.',         'yonetim', 110),
  ('ders_onayla',     'Ders seçimi onaylar',            'Zümresindeki öğretmenlerin ders seçimlerini onaylar.',                              'yonetim', 120),
  ('katalog_duzenle', 'Ders içeriğini düzenler',        'Zümresinin ders, oturum ve öğretmen notlarını düzenler.',                           'yonetim', 130),
  ('zumre_gor',       'Zümresini görür',                'Zümresindeki öğretmenleri, şubeleri ve raporları görür.',                           'yonetim', 140),
  ('tum_gor',         'Her şeyi görür',                 'Bütün zümrelerin öğretmenlerini, şubelerini ve raporlarını görür; değiştiremez.',   'yonetim', 150),
  ('kayit_gor',       'İşlem kaydını görür',            'Kim, ne zaman, ne değiştirdi listesini görür.',                                     'yonetim', 160),
  ('yetki_yonet',     'Unvan ve yetki verir',           'Herkese unvan, zümre ve yetki verir. Tam yetkidir; bütün zümrelerde geçerlidir.',   'yonetim', 170),
  ('oneri_yonet',     'Önerileri yanıtlar',             'Gelen bütün önerileri görür, durumunu değiştirir ve yanıt yazar.',                  'gelistirici', 210),
  ('gelistirici',     'Geliştirici paneli',             'Siteyi başka bir unvanın gözüyle önizler, sistem bilgisini görür.',                  'gelistirici', 220)
on conflict (kod) do update set ad = excluded.ad, aciklama = excluded.aciklama, grup = excluded.grup, sira = excluded.sira;

create table if not exists public.unvanlar (
  kod       text primary key check (kod ~ '^[a-z][a-z0-9_]{1,30}$'),
  ad        text not null check (char_length(btrim(ad)) between 2 and 40),
  yetkiler  text[] not null default '{}',
  sira      int  not null default 100
);

-- Hazır unvanlar. Sonradan panelden değiştirilebilir; tekrar çalıştırmak
-- yalnızca eksik olanı ekler, değiştirilmiş seti bozmaz.
insert into public.unvanlar (kod, ad, yetkiler, sira) values
  ('ogretmen',            'Öğretmen',            '{ders_sec,sinif_yonet,yoklama_al,kazanim_gir,rapor_kendi,oneri_gonder}', 10),
  ('zumre_baskani',       'Zümre başkanı',       '{ders_sec,sinif_yonet,yoklama_al,kazanim_gir,rapor_kendi,oneri_gonder,uye_onayla,ders_onayla,katalog_duzenle,zumre_gor,kayit_gor}', 20),
  ('koordinator',         'Koordinatör',         '{tum_gor,kayit_gor,oneri_gonder}', 30),
  ('yazilim_gelistirici', 'Yazılım geliştirici', '{oneri_yonet,gelistirici}', 40)
on conflict (kod) do nothing;

-- ---------------------------------------------------------------- PROFİL SÜTUNLARI
alter table public.profiller add column if not exists durum text not null default 'beklemede';
alter table public.profiller add column if not exists unvan text references public.unvanlar(kod) on update cascade on delete set null;
alter table public.profiller add column if not exists yetkiler text[] not null default '{}';
do $$ begin
  alter table public.profiller add constraint profiller_durum_kontrol check (durum in ('beklemede','aktif','pasif'));
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- ESKİ ROLLERDEN TAŞIMA
-- Yalnızca eski "rol" sütunu hâlâ varsa (ilk çalıştırmada) yapılır.
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiller' and column_name = 'rol') then
    execute $q$
      update public.profiller p set
        durum = case rol::text when 'beklemede' then 'beklemede' when 'pasif' then 'pasif' else 'aktif' end,
        unvan = case when rol::text in ('ogretmen','zumre_baskani','koordinator') then rol::text end,
        yetkiler = coalesce((select u.yetkiler from public.unvanlar u where u.kod = p.rol::text), '{}')
    $q$;
    -- Eski yönetici: bütün yetkiler
    execute $q$
      update public.profiller set durum = 'aktif',
        yetkiler = (select array_agg(kod order by sira) from public.yetkiler)
      where yonetici
    $q$;
  end if;
end $$;

-- ---------------------------------------------------------------- ESKİ KURALLARI KALDIR
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('zumreler','profiller','donemler','dersler','moduller','oturumlar','ogretmen_notlari',
                      'ogretmen_ders','islem_kaydi','subeler','ogrenciler','yoklamalar','yoklama_kayit',
                      'kazanimlar','geri_bildirim','yetkiler','unvanlar')
  loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

drop function if exists public.rol_ver(uuid, public.rol_turu, uuid);
drop function if exists public.yonetici_yap(uuid, boolean);
drop function if exists public.benim_rolum();
drop function if exists public.koordinator_mu();
drop function if exists public.zumre_baskani_mi(uuid);
drop function if exists public.yonetici_mi();
drop function if exists public.sube_yazar_mi(uuid);
drop function if exists public.sube_okur_mu(uuid);
alter table public.profiller drop column if exists rol;
alter table public.profiller drop column if exists yonetici;
drop type if exists public.rol_turu;

-- ---------------------------------------------------------------- YARDIMCI İŞLEVLER
-- Giriş yapan kişinin hesabı aktif mi ve bu yetkisi var mı?
create or replace function public.yetkim(k text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select durum = 'aktif' and k = any(yetkiler) from public.profiller where id = auth.uid()), false)
$$;

create or replace function public.aktif_mi() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select durum = 'aktif' from public.profiller where id = auth.uid()), false)
$$;

-- Tam yetkili: unvan ve yetki verebilen kişi (bütün zümrelerde geçerli).
create or replace function public.tam_yetkili() returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim('yetki_yonet')
$$;

-- Bu yetki bu zümrede geçerli mi? (kendi zümresi; tam yetkili için hepsi)
create or replace function public.zumrede_yetkim(k text, z uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim(k) and (public.tam_yetkili() or z = public.benim_zumrem())
$$;

-- Bu zümrenin öğretmen, şube ve raporlarını görebilir mi?
create or replace function public.zumreyi_gorur_mu(z uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim('tum_gor') or public.zumrede_yetkim('zumre_gor', z)
$$;

-- Dersi onaylı olarak veriyor mu? (hesabı aktif olmalı)
create or replace function public.dersi_veriyor_mu(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.ogretmen_ders od
    where od.ogretmen_id = auth.uid() and od.ders_id = d and od.durum = 'onaylandi')
$$;

-- Şubenin sahibi mi ve bu iş için yetkisi var mı?
create or replace function public.subede_yetkim(k text, s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.yetkim(k) and exists (select 1 from public.subeler where id = s and ogretmen_id = auth.uid())
$$;

-- Şubeyi görebilir mi? (sahibi, zümresini gören, her şeyi gören)
create or replace function public.subeyi_gorur_mu(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subeler sb
    where sb.id = s and (
      (sb.ogretmen_id = auth.uid() and public.aktif_mi())
      or public.zumreyi_gorur_mu(public.ders_zumresi(sb.ders_id))))
$$;

-- Bir kişiyi yalnızca tam yetkili mi değiştirebilir? (yönetim ya da geliştirici yetkisi olan)
create or replace function public.ust_yetkili_mi(hedef uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select exists (select 1 from public.yetkiler y where y.kod = any(p.yetkiler) and y.grup <> 'ogretmen')
                   from public.profiller p where p.id = hedef), false)
$$;

-- ---------------------------------------------------------------- HESAP VE YETKİ İŞLEMLERİ
-- Hesap onayı / pasif yapma (uye_onayla yetkisi).
-- Onaylanan hesap verilen unvanın yetkileriyle başlar (verilmezse Öğretmen).
create or replace function public.hesap_durumu(hedef uuid, yeni_durum text, p_unvan text default null, p_zumre uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare o public.profiller; tam boolean := public.tam_yetkili(); u public.unvanlar; z uuid;
begin
  if not (tam or public.yetkim('uye_onayla')) then raise exception 'Bu işlem için yetkin yok'; end if;
  if hedef = auth.uid() then raise exception 'Kendi hesabının durumunu değiştiremezsin'; end if;
  if yeni_durum not in ('beklemede','aktif','pasif') then raise exception 'Geçersiz durum'; end if;
  select * into o from public.profiller where id = hedef;
  if o.id is null then raise exception 'Kullanıcı bulunamadı'; end if;

  if not tam then
    if public.ust_yetkili_mi(hedef) then raise exception 'Bu kişiyi yalnızca tam yetkili değiştirebilir'; end if;
    if o.durum <> 'beklemede' and o.zumre_id is distinct from public.benim_zumrem() then
      raise exception 'Bu kişi senin zümrende değil'; end if;
    if coalesce(p_unvan, 'ogretmen') <> 'ogretmen' then raise exception 'Yalnızca Öğretmen unvanı verebilirsin'; end if;
    p_zumre := public.benim_zumrem();
  end if;

  z := coalesce(p_zumre, o.zumre_id, public.benim_zumrem());
  if yeni_durum = 'aktif' and (o.durum = 'beklemede' or o.unvan is null or p_unvan is not null) then
    select * into u from public.unvanlar where kod = coalesce(p_unvan, 'ogretmen');
    if u.kod is null then raise exception 'Unvan bulunamadı'; end if;
    update public.profiller set durum = 'aktif', unvan = u.kod, yetkiler = u.yetkiler, zumre_id = z where id = hedef;
  else
    update public.profiller set durum = yeni_durum, zumre_id = z where id = hedef;
  end if;

  perform public.kayit_ekle('hesap_durumu', hedef::text,
    jsonb_build_object('eski', o.durum, 'yeni', yeni_durum, 'unvan', coalesce(p_unvan, o.unvan)));
end $$;

-- Unvan, zümre ve yetki listesini birlikte ver (yalnızca tam yetkili).
create or replace function public.yetki_ver(hedef uuid, p_unvan text, p_yetkiler text[], p_zumre uuid, p_durum text default 'aktif')
returns void language plpgsql security definer set search_path = public as $$
declare o public.profiller; temiz text[]; bilinmeyen text;
begin
  if not public.tam_yetkili() then raise exception 'Bu işlem için yetkin yok'; end if;
  select * into o from public.profiller where id = hedef;
  if o.id is null then raise exception 'Kullanıcı bulunamadı'; end if;
  if p_durum not in ('beklemede','aktif','pasif') then raise exception 'Geçersiz durum'; end if;
  if p_unvan is not null and not exists (select 1 from public.unvanlar where kod = p_unvan) then raise exception 'Unvan bulunamadı'; end if;
  select k into bilinmeyen from unnest(coalesce(p_yetkiler, '{}')) k where k not in (select kod from public.yetkiler) limit 1;
  if bilinmeyen is not null then raise exception 'Bilinmeyen yetki: %', bilinmeyen; end if;
  select coalesce(array_agg(y.kod order by y.sira), '{}') into temiz from public.yetkiler y where y.kod = any(coalesce(p_yetkiler, '{}'));
  if hedef = auth.uid() and (p_durum <> 'aktif' or not ('yetki_yonet' = any(temiz))) then
    raise exception 'Kendi tam yetkini ya da hesabını kapatamazsın'; end if;

  update public.profiller set unvan = p_unvan, yetkiler = temiz, zumre_id = p_zumre, durum = p_durum where id = hedef;
  perform public.kayit_ekle('yetki_ver', hedef::text, jsonb_build_object(
    'eski_unvan', o.unvan, 'yeni_unvan', p_unvan, 'eski_durum', o.durum, 'yeni_durum', p_durum,
    'eklenen', (select coalesce(array_agg(k), '{}') from unnest(temiz) k where not k = any(o.yetkiler)),
    'cikan',   (select coalesce(array_agg(k), '{}') from unnest(o.yetkiler) k where not k = any(temiz))));
end $$;

-- Unvan şablonu ekle ya da değiştir (yalnızca tam yetkili). Kişilerin
-- mevcut yetkileri değişmez; şablon yalnızca yeni atamalarda kullanılır.
create or replace function public.unvan_kaydet(p_kod text, p_ad text, p_yetkiler text[])
returns void language plpgsql security definer set search_path = public as $$
declare temiz text[]; bilinmeyen text;
begin
  if not public.tam_yetkili() then raise exception 'Bu işlem için yetkin yok'; end if;
  select k into bilinmeyen from unnest(coalesce(p_yetkiler, '{}')) k where k not in (select kod from public.yetkiler) limit 1;
  if bilinmeyen is not null then raise exception 'Bilinmeyen yetki: %', bilinmeyen; end if;
  select coalesce(array_agg(y.kod order by y.sira), '{}') into temiz from public.yetkiler y where y.kod = any(coalesce(p_yetkiler, '{}'));
  insert into public.unvanlar (kod, ad, yetkiler, sira)
  values (p_kod, btrim(p_ad), temiz, coalesce((select max(sira) + 10 from public.unvanlar), 10))
  on conflict (kod) do update set ad = excluded.ad, yetkiler = excluded.yetkiler;
  perform public.kayit_ekle('unvan_kaydet', p_kod, jsonb_build_object('ad', btrim(p_ad), 'yetkiler', temiz));
end $$;

-- Ders seçimi kararı (ders_onayla, kendi zümresinde)
create or replace function public.ders_secimi_karar(secim uuid, onay boolean)
returns void language plpgsql security definer set search_path = public as $$
declare s public.ogretmen_ders;
begin
  select * into s from public.ogretmen_ders where id = secim;
  if s.id is null then raise exception 'Seçim bulunamadı'; end if;
  if not public.zumrede_yetkim('ders_onayla', public.ders_zumresi(s.ders_id)) then raise exception 'Bu işlem için yetkin yok'; end if;
  update public.ogretmen_ders
     set durum = case when onay then 'onaylandi' else 'reddedildi' end,
         karar_veren = auth.uid(), karar_tarihi = now()
   where id = secim;
  perform public.kayit_ekle('ders_secimi_karar', secim::text, jsonb_build_object('onay', onay, 'ders', s.ders_id, 'ogretmen', s.ogretmen_id));
end $$;

-- Öneri yanıtı (oneri_yonet)
create or replace function public.geri_bildirim_yanitla(gb uuid, yeni_durum text, yeni_yanit text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.yetkim('oneri_yonet') then raise exception 'Bu işlem için yetkin yok'; end if;
  if yeni_durum not in ('yeni','inceleniyor','yapildi') then raise exception 'Geçersiz durum'; end if;
  update public.geri_bildirim
     set durum = yeni_durum, yanit = left(coalesce(yeni_yanit, ''), 1000), guncelleme = now()
   where id = gb;
end $$;

-- Kurulumda bir kez, SQL Editor'den: ilk kişiye bütün yetkiler.
create or replace function public.ilk_yoneticiyi_ata(p_eposta text)
returns text language plpgsql security definer set search_path = public as $$
declare z uuid; n int;
begin
  select id into z from public.zumreler where ad = 'Bilişim';
  update public.profiller set durum = 'aktif', unvan = 'zumre_baskani', zumre_id = z,
         yetkiler = (select array_agg(kod order by sira) from public.yetkiler)
   where lower(eposta) = lower(trim(p_eposta));
  get diagnostics n = row_count;
  if n = 0 then return 'Bu e-postayla açılmış hesap yok. Önce sitede hesap aç.'; end if;
  insert into public.islem_kaydi (kim, ne, hedef) values (null, 'ilk_yonetici', lower(trim(p_eposta)));
  return 'Tamam: bütün yetkiler verildi, Bilişim zümre başkanı yapıldı.';
end $$;

-- ---------------------------------------------------------------- İŞLEV İZİNLERİ
revoke execute on function public.yetkim(text), public.aktif_mi(), public.tam_yetkili(), public.zumrede_yetkim(text, uuid),
  public.zumreyi_gorur_mu(uuid), public.dersi_veriyor_mu(uuid), public.subede_yetkim(text, uuid), public.subeyi_gorur_mu(uuid),
  public.ust_yetkili_mi(uuid), public.hesap_durumu(uuid, text, text, uuid), public.yetki_ver(uuid, text, text[], uuid, text),
  public.unvan_kaydet(text, text, text[]), public.ders_secimi_karar(uuid, boolean), public.geri_bildirim_yanitla(uuid, text, text)
  from public, anon;
grant execute on function public.yetkim(text), public.aktif_mi(), public.tam_yetkili(), public.zumrede_yetkim(text, uuid),
  public.zumreyi_gorur_mu(uuid), public.dersi_veriyor_mu(uuid), public.subede_yetkim(text, uuid), public.subeyi_gorur_mu(uuid),
  public.ust_yetkili_mi(uuid), public.hesap_durumu(uuid, text, text, uuid), public.yetki_ver(uuid, text, text[], uuid, text),
  public.unvan_kaydet(text, text, text[]), public.ders_secimi_karar(uuid, boolean), public.geri_bildirim_yanitla(uuid, text, text)
  to authenticated;
revoke execute on function public.ilk_yoneticiyi_ata(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- TABLO İZİNLERİ
revoke all on public.yetkiler, public.unvanlar from anon, authenticated;
grant select on public.yetkiler, public.unvanlar to authenticated;
-- profiller: kimse doğrudan durum/unvan/yetki yazamaz; yalnızca kendi adını
revoke insert, update, delete on public.profiller from anon, authenticated;
grant update (ad_soyad) on public.profiller to authenticated;

alter table public.yetkiler enable row level security;
alter table public.unvanlar enable row level security;

-- ---------------------------------------------------------------- SATIR KURALLARI
create policy yetki_oku on public.yetkiler for select to authenticated using (true);
create policy unvan_oku on public.unvanlar for select to authenticated using (true);

create policy zumre_oku on public.zumreler for select using (true);
create policy zumre_yaz on public.zumreler for all to authenticated
  using (public.tam_yetkili()) with check (public.tam_yetkili());

create policy donem_oku on public.donemler for select using (true);
create policy donem_yaz on public.donemler for all to authenticated
  using (public.tam_yetkili() or public.yetkim('katalog_duzenle'))
  with check (public.tam_yetkili() or public.yetkim('katalog_duzenle'));

-- Profiller: kişi kendini görür. Başkalarını yalnızca zümresini gören,
-- hesap onaylayan ya da her şeyi gören görür. Öğretmen kimsenin unvanını görmez.
create policy profil_oku on public.profiller for select to authenticated using (
  id = auth.uid() or public.tam_yetkili() or public.yetkim('tum_gor')
  or ((public.yetkim('zumre_gor') or public.yetkim('uye_onayla'))
      and (zumre_id = public.benim_zumrem() or durum = 'beklemede')));
create policy profil_kendi_adi on public.profiller for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy ders_oku on public.dersler for select using (true);
create policy ders_yaz on public.dersler for all to authenticated
  using (public.zumrede_yetkim('katalog_duzenle', zumre_id)) with check (public.zumrede_yetkim('katalog_duzenle', zumre_id));

create policy modul_oku on public.moduller for select using (true);
create policy modul_yaz on public.moduller for all to authenticated
  using (public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(ders_id)))
  with check (public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(ders_id)));

create policy oturum_oku on public.oturumlar for select using (true);
create policy oturum_yaz on public.oturumlar for all to authenticated
  using (public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(ders_id)))
  with check (public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(ders_id)));

create policy not_oku on public.ogretmen_notlari for select to authenticated using (
  exists (select 1 from public.oturumlar o where o.id = oturum_id and (
    public.dersi_veriyor_mu(o.ders_id)
    or public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(o.ders_id))
    or public.zumreyi_gorur_mu(public.ders_zumresi(o.ders_id)))));
create policy not_yaz on public.ogretmen_notlari for all to authenticated
  using (exists (select 1 from public.oturumlar o where o.id = oturum_id
                 and public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(o.ders_id))))
  with check (exists (select 1 from public.oturumlar o where o.id = oturum_id
                 and public.zumrede_yetkim('katalog_duzenle', public.ders_zumresi(o.ders_id))));

create policy secim_oku on public.ogretmen_ders for select to authenticated using (
  ogretmen_id = auth.uid()
  or public.zumreyi_gorur_mu(public.ders_zumresi(ders_id))
  or public.zumrede_yetkim('ders_onayla', public.ders_zumresi(ders_id)));
create policy secim_ekle on public.ogretmen_ders for insert to authenticated with check (
  ogretmen_id = auth.uid() and durum = 'beklemede' and karar_veren is null
  and public.yetkim('ders_sec')
  and (public.ders_zumresi(ders_id) = public.benim_zumrem() or public.tam_yetkili()));
create policy secim_sil on public.ogretmen_ders for delete to authenticated using (
  (ogretmen_id = auth.uid() and durum = 'beklemede')
  or public.zumrede_yetkim('ders_onayla', public.ders_zumresi(ders_id)));

create policy kayit_oku on public.islem_kaydi for select to authenticated using (public.yetkim('kayit_gor'));

-- Şubeler. Okuma kuralı satırın kendi sütunlarına bakar (yeni şube kaydedilirken de görülsün).
create policy sube_oku on public.subeler for select to authenticated using (
  (ogretmen_id = auth.uid() and public.aktif_mi())
  or public.zumreyi_gorur_mu(public.ders_zumresi(ders_id)));
create policy sube_ekle on public.subeler for insert to authenticated with check (
  ogretmen_id = auth.uid() and public.yetkim('sinif_yonet')
  and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id));
create policy sube_duzenle on public.subeler for update to authenticated
  using (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet'))
  with check (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet')
              and public.dersi_veriyor_mu(ders_id) and public.oturum_dersin_mi(guncel_oturum_id, ders_id));
create policy sube_sil on public.subeler for delete to authenticated
  using (ogretmen_id = auth.uid() and public.yetkim('sinif_yonet'));

create policy ogr_oku on public.ogrenciler for select to authenticated using (public.subeyi_gorur_mu(sube_id));
create policy ogr_yaz on public.ogrenciler for all to authenticated
  using (public.subede_yetkim('sinif_yonet', sube_id)) with check (public.subede_yetkim('sinif_yonet', sube_id));

create policy yok_oku on public.yoklamalar for select to authenticated using (public.subeyi_gorur_mu(sube_id));
create policy yok_yaz on public.yoklamalar for all to authenticated
  using (public.subede_yetkim('yoklama_al', sube_id))
  with check (public.subede_yetkim('yoklama_al', sube_id) and (oturum_id is null or public.oturum_subenin_mi(oturum_id, sube_id)));

create policy ykay_oku on public.yoklama_kayit for select to authenticated
  using (public.subeyi_gorur_mu(public.yoklama_subesi(yoklama_id)));
create policy ykay_yaz on public.yoklama_kayit for all to authenticated
  using (public.subede_yetkim('yoklama_al', public.yoklama_subesi(yoklama_id)))
  with check (public.subede_yetkim('yoklama_al', public.yoklama_subesi(yoklama_id))
              and public.ogrenci_subesi(ogrenci_id) = public.yoklama_subesi(yoklama_id));

create policy kaz_oku on public.kazanimlar for select to authenticated
  using (public.subeyi_gorur_mu(public.ogrenci_subesi(ogrenci_id)));
create policy kaz_yaz on public.kazanimlar for all to authenticated
  using (public.subede_yetkim('kazanim_gir', public.ogrenci_subesi(ogrenci_id)))
  with check (public.subede_yetkim('kazanim_gir', public.ogrenci_subesi(ogrenci_id))
              and public.oturum_subenin_mi(oturum_id, public.ogrenci_subesi(ogrenci_id)));

create policy gb_oku on public.geri_bildirim for select to authenticated
  using (gonderen = auth.uid() or public.yetkim('oneri_yonet'));
create policy gb_ekle on public.geri_bildirim for insert to authenticated
  with check (gonderen = auth.uid() and public.yetkim('oneri_gonder'));
