-- Ders Atölyesi · 48: Panelden yeni ders ve sıfırdan müfredat (docs/MIMARI.md 6.18.2)
-- Fettah'ın isteği (2026-12-24): zümre başkanı yeni bir ders ekleyip müfredatını sıfırdan kurabilsin.
--
-- Model: ders yine public.dersler, konuları yine public.oturumlar satırıdır; bu yüzden şube, yoklama, kazanım, takvim,
--   konu sınavı, kaynak ve portfolyo değişmeden çalışır. dersler.panelden = true olan ders sitenin dosyalarında yoktur;
--   sayfası ders.html?k=<kod> ile veritabanından çizilir. Kod her zaman "ozel" ile başlar: katalog_esitle (site dersleri)
--   bu satırlara dokunmaz ve ileride eklenecek site dersleriyle çakışmaz.
-- Taslak: yeni ders aktif = false açılır; yalnız yönetenler görür. En az bir konusu olunca yayına alınır.
-- Kim: mufredat_yonet yetkisi olan (zümre başkanı) kendi zümresinde; tam yetkili her zümrede. Site dersleri (panelden = false)
--   bu işlevlerle değiştirilemez.
-- Var olan hiçbir satır değişmez. Tekrar çalıştırılabilir.

begin;

alter table public.dersler add column if not exists panelden boolean not null default false;
alter table public.dersler add column if not exists konu_sayac int not null default 0;

-- ================================================================ YETKİ
create or replace function public.ders_yonetir_mu(z uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and z is not null and (public.tam_yetkili() or public.zumrede_yetkim('mufredat_yonet', z))
$$;

create or replace function public.ders_yazma_izni(p_ders uuid) returns public.dersler
language plpgsql security definer set search_path = public as $$
declare d public.dersler;
begin
  if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
  select * into d from public.dersler where id = p_ders for update;
  if d.id is null then raise exception 'Ders bulunamadı.' using errcode = 'P0002'; end if;
  if not public.ders_yonetir_mu(d.zumre_id) then raise exception 'Bu dersi değiştirme yetkin yok.' using errcode = '42501'; end if;
  if not d.panelden then raise exception 'Bu ders sitenin hazır dersi; konuları buradan değiştirilemez.' using errcode = '42501'; end if;
  return d;
end $$;

-- Kaydı olan konu silinmez: yoklama, kazanım, sınav, proje, tik ya da şubenin şu anki konusu
create or replace function public.konu_kullanildi_mi(p_konu uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.yoklamalar where oturum_id = p_konu)
      or exists (select 1 from public.kazanimlar where oturum_id = p_konu)
      or exists (select 1 from public.konu_anlama where oturum_id = p_konu)
      or exists (select 1 from public.konu_sinav_deneme where oturum_id = p_konu)
      or exists (select 1 from public.konu_islendi where oturum_id = p_konu)
      or exists (select 1 from public.sinavlar where oturum_id = p_konu)
      or exists (select 1 from public.ogrenci_projeleri where oturum_id = p_konu)
      or exists (select 1 from public.sunumlar where oturum_id = p_konu)
$$;

-- Konuları 1..n numaralar, boş bölümleri siler, bölümleri konu sırasına dizer.
create or replace function public.ders_duzenle_sira(p_ders uuid, p_sira uuid[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.oturumlar o set no = -x.n from unnest(p_sira) with ordinality x(id, n) where o.id = x.id and o.ders_id = p_ders;
  update public.oturumlar set no = -no, guncelleme = now() where ders_id = p_ders and no < 0;
  delete from public.moduller m where m.ders_id = p_ders and not exists (select 1 from public.oturumlar o where o.modul_id = m.id);
  update public.moduller set sira = -sira where ders_id = p_ders and sira > 0;
  update public.moduller m set sira = x.n
    from (select modul_id, row_number() over (order by min(no)) as n from public.oturumlar where ders_id = p_ders and modul_id is not null group by modul_id) x
   where m.id = x.modul_id and m.ders_id = p_ders;
end $$;

create or replace function public.ders_bolum_bul(p_ders uuid, p_ad text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_ad text := left(btrim(coalesce(p_ad, '')), 120);
begin
  if v_ad = '' then return null; end if;
  select id into v_id from public.moduller where ders_id = p_ders and lower(ad) = lower(v_ad) limit 1;
  if v_id is null then
    insert into public.moduller (ders_id, sira, ad)
    values (p_ders, (select coalesce(max(sira), 0) + 1 from public.moduller where ders_id = p_ders), v_ad) returning id into v_id;
  end if;
  return v_id;
end $$;

-- Konunun sayfada görünen alanları (hepsi düz yazı). notebook: Sınıflarım'daki defter metni.
create or replace function public.ders_konu_icerik(p jsonb) returns jsonb
language sql immutable set search_path = public as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'aim', nullif(left(btrim(coalesce(p->>'kazanim', '')), 2000), ''),
    'akis', nullif(left(btrim(coalesce(p->>'akis', '')), 4000), ''),
    'etkinlik', nullif(left(btrim(coalesce(p->>'etkinlik', '')), 4000), ''),
    'malzeme', nullif(left(btrim(coalesce(p->>'malzeme', '')), 1000), ''),
    'odev', nullif(left(btrim(coalesce(p->>'odev', '')), 2000), ''),
    'defter', nullif(left(btrim(coalesce(p->>'defter', '')), 1000), ''),
    'notebook', case when btrim(coalesce(p->>'kazanim', '')) <> '' then jsonb_build_object(
        'kazanim', left(btrim(p->>'kazanim'), 2000), 'etkinlik', left(btrim(coalesce(p->>'defter', '')), 1000)) end))
$$;

-- ================================================================ DERS
create or replace function public.ders_kaydet(p_id uuid, p_ad text, p_sinif text default '', p_tanitim text default '',
  p_renk text default null, p_zumre uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare d public.dersler; v_z uuid; v_ad text := btrim(coalesce(p_ad, '')); v_renk text := lower(coalesce(p_renk, '#0b4f8c')); v_kod text; v_kok text; v_id uuid; i int := 0;
  v_acik text;
begin
  if char_length(v_ad) not between 2 and 100 then raise exception 'Dersin adı 2 ile 100 harf arasında olmalı.' using errcode = '22023'; end if;
  if v_renk !~ '^#[0-9a-f]{6}$' then raise exception 'Renk geçersiz.' using errcode = '22023'; end if;
  -- açık renk: rengin beyazla %88 karışımı
  select '#' || string_agg(lpad(to_hex((255 - (255 - ('x' || substr(v_renk, g, 2))::bit(8)::int) * 0.12)::int), 2, '0'), '' order by g) into v_acik
    from unnest(array[2, 4, 6]) g;
  if p_id is not null then
    d := public.ders_yazma_izni(p_id);
    v_z := d.zumre_id;
  else
    if not public.modul_acik('mufredat') then raise exception 'Müfredat modülü kapalı.' using errcode = '42501'; end if;
    v_z := case when public.tam_yetkili() then coalesce(p_zumre, public.benim_zumrem()) else public.benim_zumrem() end;
    if v_z is null then raise exception 'Dersin hangi zümreye ait olduğunu seç.' using errcode = '22023'; end if;
    if not public.ders_yonetir_mu(v_z) then raise exception 'Yeni ders ekleme yetkin yok.' using errcode = '42501'; end if;
  end if;
  if exists (select 1 from public.dersler x where x.zumre_id = v_z and lower(btrim(x.ad)) = lower(v_ad)
              and lower(btrim(x.sinif)) = lower(btrim(coalesce(p_sinif, ''))) and x.id is distinct from p_id) then
    raise exception 'Bu ad ve sınıfla bir ders zaten var.' using errcode = '23505';
  end if;
  if p_id is not null then
    update public.dersler set ad = v_ad, sinif = left(btrim(coalesce(p_sinif, '')), 80), tanitim = left(btrim(coalesce(p_tanitim, '')), 1000),
           renk = v_renk, renk_acik = v_acik where id = p_id;
    perform public.kayit_ekle('ders_degistir', p_id::text, jsonb_build_object('ad', v_ad));
    return p_id;
  end if;
  if (select count(*) from public.dersler where panelden) >= 100 then raise exception 'En çok 100 ders eklenebilir.' using errcode = '22023'; end if;
  v_kok := 'ozel' || left(regexp_replace(translate(lower(translate(v_ad, 'IİÇĞÖŞÜ', 'iicgosu')), 'ıçğöşüâîû', 'icgosuaiu'), '[^a-z]', '', 'g'), 20);
  v_kod := v_kok;
  while v_kod = 'ozel' or exists (select 1 from public.dersler where kod = v_kod) loop
    i := i + 1; v_kod := v_kok || chr(97 + (i - 1) / 26 % 26) || chr(97 + (i - 1) % 26);
  end loop;
  insert into public.dersler (kod, zumre_id, ad, sinif, tanitim, renk, renk_acik, sira, aktif, panelden)
  values (v_kod, v_z, v_ad, left(btrim(coalesce(p_sinif, '')), 80), left(btrim(coalesce(p_tanitim, '')), 1000), v_renk, v_acik,
          (select coalesce(max(sira), 0) + 1 from public.dersler), false, true) returning id into v_id;
  perform public.kayit_ekle('ders_ekle', v_id::text, jsonb_build_object('ad', v_ad, 'kod', v_kod));
  return v_id;
end $$;

create or replace function public.ders_yayinla(p_ders uuid, p_yayin boolean) returns void
language plpgsql security definer set search_path = public as $$
declare d public.dersler := public.ders_yazma_izni(p_ders);
begin
  if coalesce(p_yayin, false) then
    if not exists (select 1 from public.oturumlar where ders_id = p_ders) then raise exception 'Önce en az bir konu ekle.' using errcode = '22023'; end if;
    update public.dersler set aktif = true, arsiv = false, arsiv_tarihi = null, arsiv_notu = null where id = p_ders;
  else
    if exists (select 1 from public.subeler where ders_id = p_ders) then raise exception 'Bu dersin şubesi var; taslağa alınamaz. İstersen arşive al.' using errcode = '22023'; end if;
    update public.dersler set aktif = false where id = p_ders;
  end if;
  perform public.kayit_ekle(case when coalesce(p_yayin, false) then 'ders_yayinla' else 'ders_taslak' end, p_ders::text, jsonb_build_object('ad', d.ad));
end $$;

create or replace function public.ders_sil(p_ders uuid) returns void
language plpgsql security definer set search_path = public as $$
declare d public.dersler := public.ders_yazma_izni(p_ders);
begin
  if exists (select 1 from public.subeler where ders_id = p_ders) then raise exception 'Bu dersin şubesi var; silinemez. Kayıtlar kaybolmasın diye arşive al.' using errcode = '22023'; end if;
  if exists (select 1 from public.oturumlar o where o.ders_id = p_ders and public.konu_kullanildi_mi(o.id))
     or exists (select 1 from public.sunumlar where ders_id = p_ders) then
    raise exception 'Bu derste kayıt ya da sunum var; silinemez. Arşive alabilirsin.' using errcode = '22023'; end if;
  if exists (select 1 from public.mufredat_kaynaklari where ders_id = p_ders and dosya_yolu is not null) then
    raise exception 'Önce konulara yüklenen resim ve videoları sil.' using errcode = '22023'; end if;
  delete from public.dersler where id = p_ders;
  perform public.kayit_ekle('ders_sil', p_ders::text, jsonb_build_object('ad', d.ad, 'kod', d.kod));
end $$;

-- ================================================================ KONULAR
create or replace function public.ders_konu_kaydet(p_ders uuid, p_id uuid, p jsonb, p_sira int default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare d public.dersler := public.ders_yazma_izni(p_ders); v_bas text := btrim(coalesce(p->>'baslik', '')); v_id uuid := p_id; v_l uuid[]; v_n int; v_s int;
  v_not text := left(btrim(coalesce(p->>'not', '')), 4000); v_modul uuid;
begin
  if char_length(v_bas) not between 1 and 160 then raise exception 'Konunun başlığını yaz (en çok 160 harf).' using errcode = '22023'; end if;
  select coalesce(array_agg(id order by no), '{}') into v_l from public.oturumlar where ders_id = p_ders;
  v_n := cardinality(v_l);
  if p_id is not null and not (p_id = any(v_l)) then raise exception 'Konu bulunamadı.' using errcode = 'P0002'; end if;
  v_modul := public.ders_bolum_bul(p_ders, p->>'bolum');
  if p_id is null then
    if v_n >= 200 then raise exception 'Bir derste en çok 200 konu olabilir.' using errcode = '22023'; end if;
    update public.dersler set konu_sayac = konu_sayac + 1 where id = p_ders returning konu_sayac into v_s;
    insert into public.oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
    values (d.kod || '-' || v_s, p_ders, v_modul, v_n + 1, v_bas, left(btrim(coalesce(p->>'arac', '')), 120),
            case when p->>'hazir' = 'false' then 'sirada' else 'hazir' end, public.ders_konu_icerik(p)) returning id into v_id;
  else
    v_l := array_remove(v_l, p_id);
    update public.oturumlar set modul_id = v_modul, baslik = v_bas, arac = left(btrim(coalesce(p->>'arac', '')), 120),
           durum = case when p->>'hazir' = 'false' then 'sirada' else 'hazir' end, icerik = public.ders_konu_icerik(p), guncelleme = now() where id = p_id;
    if p_sira is null then select no into p_sira from public.oturumlar where id = p_id; end if;
  end if;
  v_n := cardinality(v_l); v_s := least(greatest(coalesce(p_sira, v_n + 1), 1), v_n + 1);
  perform public.ders_duzenle_sira(p_ders, v_l[1:v_s - 1] || v_id || v_l[v_s:v_n]);
  if v_not = '' then delete from public.ogretmen_notlari where oturum_id = v_id;
  else
    insert into public.ogretmen_notlari (oturum_id, html, icerik, guncelleme)
    values (v_id, '<p>' || replace(replace(replace(replace(v_not, '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), E'\n', '<br>') || '</p>', jsonb_build_object('metin', v_not), now())
    on conflict (oturum_id) do update set html = excluded.html, icerik = excluded.icerik, guncelleme = now();
  end if;
  perform public.kayit_ekle(case when p_id is null then 'ders_konu_ekle' else 'ders_konu_degistir' end, p_ders::text, jsonb_build_object('baslik', v_bas, 'konu', v_id));
  return v_id;
end $$;

-- Toplu ekleme: [{bolum, baslik, arac, kazanim}] sona eklenir.
create or replace function public.ders_konu_toplu(p_ders uuid, p_liste jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare d public.dersler := public.ders_yazma_izni(p_ders); x jsonb; v_n int; v_s int; n int := 0; v_l uuid[];
begin
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' or jsonb_array_length(p_liste) = 0 then raise exception 'Eklenecek konu yok.' using errcode = '22023'; end if;
  select count(*)::int into v_n from public.oturumlar where ders_id = p_ders;
  if v_n + jsonb_array_length(p_liste) > 200 then raise exception 'Bir derste en çok 200 konu olabilir.' using errcode = '22023'; end if;
  for x in select e from jsonb_array_elements(p_liste) with ordinality t(e, i) order by i loop
    if char_length(btrim(coalesce(x->>'baslik', ''))) not between 1 and 160 then
      raise exception '%. konunun başlığı boş ya da 160 harften uzun.', n + 1 using errcode = '22023'; end if;
    n := n + 1;
    update public.dersler set konu_sayac = konu_sayac + 1 where id = p_ders returning konu_sayac into v_s;
    insert into public.oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
    values (d.kod || '-' || v_s, p_ders, public.ders_bolum_bul(p_ders, x->>'bolum'), v_n + n, btrim(x->>'baslik'),
            left(btrim(coalesce(x->>'arac', '')), 120), 'hazir', public.ders_konu_icerik(x));
  end loop;
  select array_agg(id order by no) into v_l from public.oturumlar where ders_id = p_ders;
  perform public.ders_duzenle_sira(p_ders, v_l);
  perform public.kayit_ekle('ders_konu_toplu', p_ders::text, jsonb_build_object('baslik', n || ' konu'));
  return n;
end $$;

create or replace function public.ders_konu_sirala(p_ders uuid, p_sira uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  perform public.ders_yazma_izni(p_ders);
  select count(*)::int into v_n from public.oturumlar where ders_id = p_ders;
  if coalesce(cardinality(p_sira), 0) <> v_n
     or (select count(distinct o.id) from public.oturumlar o where o.ders_id = p_ders and o.id = any(p_sira)) <> v_n then
    raise exception 'Sıra listesi eksik ya da hatalı. Sayfayı yenile.' using errcode = '22023'; end if;
  perform public.ders_duzenle_sira(p_ders, p_sira);
  perform public.kayit_ekle('ders_konu_sirala', p_ders::text, null);
end $$;

create or replace function public.ders_konu_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o public.oturumlar; v_l uuid[];
begin
  select * into o from public.oturumlar where id = p_id;
  if o.id is null then raise exception 'Konu bulunamadı.' using errcode = 'P0002'; end if;
  perform public.ders_yazma_izni(o.ders_id);
  if public.konu_kullanildi_mi(p_id) then
    raise exception 'Bu konuda yoklama, sınav, proje ya da sunum kaydı var; silinemez. Kurum müfredatında kapatabilirsin.' using errcode = '22023'; end if;
  if exists (select 1 from public.mufredat_kaynaklari where oturum_id = p_id and dosya_yolu is not null) then
    raise exception 'Önce bu konuya yüklenen resim ve videoları sil.' using errcode = '22023'; end if;
  -- şubenin şu anki konusuysa sonraki (yoksa önceki) konuya geçer
  update public.subeler set guncel_oturum_id = coalesce(
      (select id from public.oturumlar where ders_id = o.ders_id and no > o.no order by no limit 1),
      (select id from public.oturumlar where ders_id = o.ders_id and no < o.no order by no desc limit 1))
   where guncel_oturum_id = p_id;
  -- kurum/öğretmen listelerinde ek konu olarak kalmasın
  delete from public.mufredat_haftalari where oturum_id = p_id;
  update public.mufredat_haftalari h set sira = x.n
    from (select a.id, row_number() over (partition by a.mufredat_id order by a.sira) as n
            from public.mufredat_haftalari a join public.mufredatlar m on m.id = a.mufredat_id where m.ders_id = o.ders_id) x
   where h.id = x.id and h.sira <> x.n;
  delete from public.oturumlar where id = p_id;
  select coalesce(array_agg(id order by no), '{}') into v_l from public.oturumlar where ders_id = o.ders_id;
  perform public.ders_duzenle_sira(o.ders_id, v_l);
  perform public.kayit_ekle('ders_konu_sil', o.ders_id::text, jsonb_build_object('baslik', o.baslik));
end $$;

create or replace function public.ders_bolum_ad(p_modul uuid, p_ad text) returns void
language plpgsql security definer set search_path = public as $$
declare v_d uuid; v_ad text := btrim(coalesce(p_ad, ''));
begin
  select ders_id into v_d from public.moduller where id = p_modul;
  if v_d is null then raise exception 'Bölüm bulunamadı.' using errcode = 'P0002'; end if;
  perform public.ders_yazma_izni(v_d);
  if char_length(v_ad) not between 1 and 120 then raise exception 'Bölüm adını yaz (en çok 120 harf).' using errcode = '22023'; end if;
  if exists (select 1 from public.moduller where ders_id = v_d and id <> p_modul and lower(ad) = lower(v_ad)) then
    raise exception 'Bu adda bir bölüm zaten var.' using errcode = '23505'; end if;
  update public.moduller set ad = v_ad where id = p_modul;
end $$;

-- ================================================================ ÖĞRETMENLER
create or replace function public.ders_ogretmen_ata(p_ders uuid, p_kisiler uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare d public.dersler := public.ders_yazma_izni(p_ders); v_engel text;
begin
  if not public.zumrede_yetkim('ders_onayla', d.zumre_id) and not public.tam_yetkili() then
    raise exception 'Öğretmene ders verme yetkin yok.' using errcode = '42501'; end if;
  if not d.aktif then raise exception 'Önce dersi yayına al.' using errcode = '22023'; end if;
  p_kisiler := coalesce(p_kisiler, '{}');
  if exists (select 1 from unnest(p_kisiler) k where not exists (select 1 from public.profiller p where p.id = k and p.durum = 'aktif'
       and 'sinif_yonet' = any(p.yetkiler) and p.zumre_id = d.zumre_id)) then
    raise exception 'Seçilen kişi bu zümrenin aktif öğretmeni değil.' using errcode = '22023'; end if;
  select string_agg(distinct p.ad_soyad, ', ') into v_engel from public.subeler s join public.profiller p on p.id = s.ogretmen_id
   where s.ders_id = p_ders and not (s.ogretmen_id = any(p_kisiler));
  if v_engel is not null then raise exception '% bu derste şube yürütüyor. Önce şubeyi başka öğretmene ver.', v_engel using errcode = '22023'; end if;
  delete from public.ogretmen_ders where ders_id = p_ders and durum = 'onaylandi' and not (ogretmen_id = any(p_kisiler));
  update public.ogretmen_ders set durum = 'onaylandi', karar_veren = auth.uid(), karar_tarihi = now()
   where ders_id = p_ders and ogretmen_id = any(p_kisiler) and durum <> 'onaylandi';
  insert into public.ogretmen_ders (ogretmen_id, ders_id, durum, karar_veren, karar_tarihi)
  select distinct k, p_ders, 'onaylandi', auth.uid(), now() from unnest(p_kisiler) k
   where not exists (select 1 from public.ogretmen_ders x where x.ogretmen_id = k and x.ders_id = p_ders);
  perform public.kayit_ekle('ders_ogretmen_ata', p_ders::text, jsonb_build_object('ad', d.ad, 'sayi', cardinality(p_kisiler)));
end $$;

-- ================================================================ ORTAK SINAV SORULARI (dersin bütün öğrencilerine)
create or replace function public.ders_sorular(p_oturum uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o public.oturumlar; d public.dersler;
begin
  select * into o from public.oturumlar where id = p_oturum;
  select * into d from public.dersler where id = o.ders_id;
  if d.id is null or not d.panelden or not public.ders_yonetir_mu(d.zumre_id) then raise exception 'Bu dersin sorularını göremezsin.' using errcode = '42501'; end if;
  return jsonb_build_object('oturum', o.id, 'kod', o.kod, 'konu', o.baslik, 'banka', 0,
    'sorular', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'sira', s.sira, 'soru', s.soru, 'siklar', s.siklar, 'dogru', s.dogru, 'aciklama', s.aciklama) order by s.sira)
      from public.sinav_sorulari s where s.oturum_id = o.id and s.aktif and s.kaynak = 'ek'), '[]'::jsonb));
end $$;

create or replace function public.ders_soru_kaydet(p_id uuid, p_oturum uuid, p_soru text, p_siklar jsonb, p_dogru int, p_aciklama text default '') returns uuid
language plpgsql security definer set search_path = public as $$
declare o public.oturumlar; v_soru text := btrim(coalesce(p_soru, '')); v_sik jsonb; v_n int; v_sira int; v_id uuid;
begin
  select * into o from public.oturumlar where id = p_oturum;
  if o.id is null then raise exception 'Konu bulunamadı.' using errcode = 'P0002'; end if;
  perform public.ders_yazma_izni(o.ders_id);
  if char_length(v_soru) not between 3 and 300 then raise exception 'Soru 3 ile 300 harf arasında olmalı.' using errcode = '22023'; end if;
  if p_siklar is null or jsonb_typeof(p_siklar) <> 'array' then raise exception 'Şıkları yaz.' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(to_jsonb(left(btrim(x), 120)) order by i), '[]'::jsonb) into v_sik
    from jsonb_array_elements_text(p_siklar) with ordinality t(x, i) where btrim(x) <> '';
  v_n := jsonb_array_length(v_sik);
  if v_n not between 2 and 4 or jsonb_array_length(p_siklar) <> v_n then raise exception 'En az 2, en çok 4 dolu şık yaz.' using errcode = '22023'; end if;
  if p_dogru is null or p_dogru < 0 or p_dogru >= v_n then raise exception 'Doğru şıkkı seç.' using errcode = '22023'; end if;
  if p_id is not null then
    if not exists (select 1 from public.sinav_sorulari where id = p_id and oturum_id = p_oturum and kaynak = 'ek' and aktif) then
      raise exception 'Soru bulunamadı.' using errcode = 'P0002'; end if;
    if not exists (select 1 from public.konu_sinav_cevap where soru_id = p_id) then
      update public.sinav_sorulari set soru = v_soru, siklar = v_sik, dogru = p_dogru, aciklama = left(btrim(coalesce(p_aciklama, '')), 400), guncellendi = now() where id = p_id;
      return p_id;
    end if;
    update public.sinav_sorulari set aktif = false, guncellendi = now() where id = p_id;
  end if;
  select min(g) into v_sira from generate_series(1, 100) g where not exists (select 1 from public.sinav_sorulari where oturum_id = p_oturum and sira = g);
  if v_sira is null then raise exception 'Bir konuya en çok 100 ortak soru eklenebilir.' using errcode = '22023'; end if;
  insert into public.sinav_sorulari (oturum_id, sira, soru, siklar, dogru, aciklama, kaynak, aktif, ekleyen)
  values (p_oturum, v_sira, v_soru, v_sik, p_dogru, left(btrim(coalesce(p_aciklama, '')), 400), 'ek', true, auth.uid()) returning id into v_id;
  return v_id;
end $$;

create or replace function public.ders_soru_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_d uuid;
begin
  select o.ders_id into v_d from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id where s.id = p_id and s.kaynak = 'ek';
  if v_d is null then raise exception 'Soru bulunamadı.' using errcode = 'P0002'; end if;
  perform public.ders_yazma_izni(v_d);
  if exists (select 1 from public.konu_sinav_cevap where soru_id = p_id) then
    update public.sinav_sorulari set aktif = false, guncellendi = now() where id = p_id;
  else delete from public.sinav_sorulari where id = p_id; end if;
end $$;

-- ================================================================ OKUMA
-- Müfredat sayfası: yönettiğim eklenen dersler (taslak ve arşiv dahil), ders ekleyebilir miyim, hangi zümrelere
create or replace function public.ders_yonetim() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'ekler', public.modul_acik('mufredat') and public.aktif_mi() and (public.tam_yetkili() or public.ders_yonetir_mu(public.benim_zumrem())),
    'zumrem', public.benim_zumrem(),
    'zumreler', case when public.aktif_mi() and public.tam_yetkili() then (select jsonb_agg(jsonb_build_object('id', z.id, 'ad', z.ad) order by z.ad) from public.zumreler z) else '[]'::jsonb end,
    'dersler', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'renk', d.renk, 'aktif', d.aktif, 'arsiv', d.arsiv,
        'konu', (select count(*)::int from public.oturumlar o where o.ders_id = d.id),
        'sube', (select count(*)::int from public.subeler s where s.ders_id = d.id)) order by d.arsiv, d.sira)
      from public.dersler d where d.panelden and public.ders_yonetir_mu(d.zumre_id)), '[]'::jsonb))
$$;

create or replace function public.ders_getir(p_ders uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d public.dersler;
begin
  select * into d from public.dersler where id = p_ders;
  if d.id is null or not d.panelden then raise exception 'Ders bulunamadı.' using errcode = 'P0002'; end if;
  if not public.ders_yonetir_mu(d.zumre_id) then raise exception 'Bu dersi düzenleme yetkin yok.' using errcode = '42501'; end if;
  return jsonb_build_object('yapim', true, 'duzenler', public.modul_acik('mufredat'), 'icerik_ekler', public.modul_acik('mufredat'),
    'ders', jsonb_build_object('id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'tanitim', d.tanitim, 'renk', d.renk, 'aktif', d.aktif, 'arsiv', d.arsiv),
    'bolumler', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'ad', m.ad) order by m.sira) from public.moduller m where m.ders_id = d.id), '[]'::jsonb),
    'haftalar', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'oturum_id', o.id, 'oturum_no', o.no, 'oturum_kod', o.kod, 'sira', o.no, 'aktif', true,
        'baslik', o.baslik, 'arac', o.arac, 'hazir', o.durum = 'hazir', 'bolum', m.ad, 'bolum_id', m.id, 'icerik', coalesce(o.icerik, '{}'::jsonb),
        'not', coalesce(n.icerik->>'metin', ''), 'kullanildi', public.konu_kullanildi_mi(o.id)) order by o.no)
      from public.oturumlar o left join public.moduller m on m.id = o.modul_id left join public.ogretmen_notlari n on n.oturum_id = o.id where o.ders_id = d.id), '[]'::jsonb),
    'kaynaklar', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'oturum', k.oturum_id, 'tur', k.tur, 'baslik', k.baslik, 'url', k.url,
        'dosya_yolu', k.dosya_yolu, 'dosya_tur', k.dosya_tur, 'boyut', k.boyut, 'herkes', k.herkes, 'benim', k.ekleyen = auth.uid(),
        'ekleyen', (select coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen') from public.profiller p where p.id = k.ekleyen)) order by k.olusturma), '[]'::jsonb)
      from public.mufredat_kaynaklari k where k.ders_id = d.id and k.oturum_id is not null and public.kaynagi_gorur_mu(k.ekleyen, k.herkes, k.ders_id)),
    'sorular', (select coalesce(jsonb_object_agg(x.oturum_id, jsonb_build_object('benim', x.n)), '{}'::jsonb) from (select s.oturum_id, count(*)::int n
        from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id where o.ders_id = d.id and s.aktif and s.kaynak = 'ek' group by 1) x),
    'ogretmen_atar', public.tam_yetkili() or public.zumrede_yetkim('ders_onayla', d.zumre_id),
    'ogretmenler', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'ad', coalesce(nullif(btrim(p.ad_soyad), ''), 'Öğretmen'),
        'verir', exists (select 1 from public.ogretmen_ders x where x.ogretmen_id = p.id and x.ders_id = d.id and x.durum = 'onaylandi'),
        'sube', (select count(*)::int from public.subeler s where s.ders_id = d.id and s.ogretmen_id = p.id)) order by p.ad_soyad)
      from public.profiller p where p.durum = 'aktif' and p.zumre_id = d.zumre_id and 'sinif_yonet' = any(p.yetkiler)), '[]'::jsonb),
    'subeler', '[]'::jsonb,
    'sube_sayisi', (select count(*)::int from public.subeler s where s.ders_id = d.id),
    'kayit', coalesce((select jsonb_agg(jsonb_build_object('zaman', x.zaman, 'kim', coalesce(nullif(btrim(p.ad_soyad), ''), 'Bir kullanıcı'), 'ne', x.ne, 'ayrinti', x.ayrinti) order by x.zaman desc)
      from (select * from public.islem_kaydi where hedef = d.id::text and ne like 'ders\_%' order by zaman desc limit 15) x left join public.profiller p on p.id = x.kim), '[]'::jsonb));
end $$;

-- Öğretmenin konu sayfasında gördüğü kaynaklar (dosyalar Müfredat sayfasından açılır)
create or replace function public.ders_konu_kaynaklari(p_oturum uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('tur', k.tur, 'baslik', k.baslik, 'url', k.url) order by k.olusturma), '[]'::jsonb)
    from public.mufredat_kaynaklari k
   where k.oturum_id = p_oturum and public.modul_acik('mufredat') and public.aktif_mi() and public.kaynagi_gorur_mu(k.ekleyen, k.herkes, k.ders_id)
$$;

-- Öğrenci, kendi öğretmeninin kaynaklarına ek olarak panelden eklenen dersin ortak kaynaklarını da görür
-- (zümre başkanının "herkes" işaretli kaynağı). Site derslerinde kural aynen kalır.
create or replace function public.kaynak_ogrenciye_acik(p_kaynak uuid, p_ogr uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.modul_acik('mufredat') and exists (
    select 1 from public.mufredat_kaynaklari k
      join public.oturumlar o on o.id = k.oturum_id
      join public.dersler d on d.id = o.ders_id
      join public.ogrenciler g on g.id = p_ogr and g.aktif
      join public.subeler s on s.id = g.sube_id
      left join public.profiller p on p.id = k.ekleyen
     where k.id = p_kaynak and s.ders_id = o.ders_id
       and ((s.ogretmen_id is not null and k.ekleyen = s.ogretmen_id)
            or (d.panelden and k.herkes and p.durum = 'aktif'
                and ('yetki_yonet' = any(p.yetkiler) or ('mufredat_yonet' = any(p.yetkiler) and p.zumre_id = d.zumre_id)))))
$$;

-- ================================================================ YETKİLER
revoke all on function public.ders_yonetir_mu(uuid), public.ders_yazma_izni(uuid), public.konu_kullanildi_mi(uuid),
  public.ders_duzenle_sira(uuid, uuid[]), public.ders_bolum_bul(uuid, text), public.ders_konu_icerik(jsonb),
  public.ders_kaydet(uuid, text, text, text, text, uuid), public.ders_yayinla(uuid, boolean), public.ders_sil(uuid),
  public.ders_konu_kaydet(uuid, uuid, jsonb, int), public.ders_konu_toplu(uuid, jsonb), public.ders_konu_sirala(uuid, uuid[]),
  public.ders_konu_sil(uuid), public.ders_bolum_ad(uuid, text), public.ders_ogretmen_ata(uuid, uuid[]),
  public.ders_sorular(uuid), public.ders_soru_kaydet(uuid, uuid, text, jsonb, int, text), public.ders_soru_sil(uuid),
  public.ders_yonetim(), public.ders_getir(uuid), public.ders_konu_kaynaklari(uuid) from public, anon, authenticated;
grant execute on function
  public.ders_kaydet(uuid, text, text, text, text, uuid), public.ders_yayinla(uuid, boolean), public.ders_sil(uuid),
  public.ders_konu_kaydet(uuid, uuid, jsonb, int), public.ders_konu_toplu(uuid, jsonb), public.ders_konu_sirala(uuid, uuid[]),
  public.ders_konu_sil(uuid), public.ders_bolum_ad(uuid, text), public.ders_ogretmen_ata(uuid, uuid[]),
  public.ders_sorular(uuid), public.ders_soru_kaydet(uuid, uuid, text, jsonb, int, text), public.ders_soru_sil(uuid),
  public.ders_yonetim(), public.ders_getir(uuid), public.ders_konu_kaynaklari(uuid) to authenticated;

commit;
