-- Ders Atölyesi · 72: Yarışmada birden çok takım, şubesi olmayan öğrenci ve davet (docs/MIMARI.md 6.66)
-- Fettah'ın isteği (2026-12-27): "yarışma takviminde yarışmalarda birden çok takım seçmemi ve kurmamı sağla, şubelerde olmayan öğrenci
-- eklememe izin ver, seçtiğim öğrencileri yarışmaya davet etmeme izin ver".
-- Kural:
--   * Takımlar tek seferde kurulur; kişinin yönettiği başka yarışmadaki takım öğrencileriyle birlikte getirilebilir.
--   * Dışarıdan öğrenci: sitede hesabı, PIN'i yoktur. Yalnız ad soyad, okul sınıfı, istenirse doğum tarihi ve okulu yazılır; telefon, adres,
--     kimlik numarası sütunu bilerek yoktur. Kaydı yalnız ekleyen ve tam yetkili görür, düzeltir, siler. Öğrenci ve ziyaretçi hiçbir yoldan göremez.
--   * Davet: sitedeki öğrenci daveti kendi sayfasında görür ve yanıtlar. Dışarıdaki öğrenciye site bir şey göndermez; yanıtını öğretmen işaretler.
--   * Öğrenci o yarışmaya katılma isteği (61) göndermişse davet beklemez: istek kabul edilir.
-- 51, 52, 61'deki tablolar, satırlar ve kurallar değişmez; yalnız yarisma_ogrenci_bilgisi'ne 'davetler' eklenir. Tekrar çalıştırılabilir.

begin;

create table if not exists public.yarisma_dis_ogrenciler (
  id           uuid primary key default gen_random_uuid(),
  ad_soyad     text not null check (char_length(btrim(ad_soyad)) between 3 and 80),
  okul_sinifi  smallint check (okul_sinifi between 1 and 12),
  dogum_tarihi date,
  okul         text check (char_length(okul) <= 80),
  ekleyen      uuid not null references public.profiller(id) on delete cascade,
  olusturma    timestamptz not null default now()
);
create index if not exists yarisma_dis_ogrenciler_ekleyen on public.yarisma_dis_ogrenciler (ekleyen);

create table if not exists public.yarisma_dis_uyeleri (
  takim_id uuid not null references public.yarisma_takimlari(id) on delete cascade,
  dis_id   uuid not null references public.yarisma_dis_ogrenciler(id) on delete cascade,
  eklenme  timestamptz not null default now(),
  primary key (takim_id, dis_id)
);
create index if not exists yarisma_dis_uyeleri_dis on public.yarisma_dis_uyeleri (dis_id);

create table if not exists public.yarisma_davetleri (
  id          uuid primary key default gen_random_uuid(),
  yarisma_id  uuid not null references public.yarismalar(id) on delete cascade,
  takim_id    uuid references public.yarisma_takimlari(id) on delete set null,      -- boş: takım sonra belli olacak
  ogrenci_id  uuid references public.ogrenciler(id) on delete cascade,
  dis_id      uuid references public.yarisma_dis_ogrenciler(id) on delete cascade,
  durum       text not null default 'bekliyor' check (durum in ('bekliyor','kabul','red','geri')),
  notu        text check (char_length(notu) <= 300),
  aile        boolean not null default false,                                       -- ailesine söyledi mi (öğrencinin beyanı)
  davet_eden  uuid references public.profiller(id) on delete set null,
  goruldu     boolean not null default false,                                       -- davet eden yanıtı gördü mü (zil)
  olusturma   timestamptz not null default now(),
  yanit_zaman timestamptz,
  check (num_nonnulls(ogrenci_id, dis_id) = 1),
  unique (yarisma_id, ogrenci_id),
  unique (yarisma_id, dis_id)
);
create index if not exists yarisma_davetleri_ogrenci on public.yarisma_davetleri (ogrenci_id);
create index if not exists yarisma_davetleri_dis on public.yarisma_davetleri (dis_id);
create index if not exists yarisma_davetleri_takim on public.yarisma_davetleri (takim_id);
create index if not exists yarisma_davetleri_eden on public.yarisma_davetleri (davet_eden);

-- Üç tabloya da kimse doğrudan erişemez; yalnız aşağıdaki işlevler
do $$
declare t text;
begin
  foreach t in array array['yarisma_dis_ogrenciler','yarisma_dis_uyeleri','yarisma_davetleri'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- ================================================================ YARDIMCILAR (dışarı kapalı)
create or replace function public.yarisma_dis_gorur_mu(p_dis uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (select 1 from public.yarisma_dis_ogrenciler where id = p_dis and (ekleyen = auth.uid() or public.tam_yetkili()))
$$;

-- Kişi bu yarışmanın herhangi bir takımında mı
create or replace function public.yarisma_takimda_mi(p_yarisma uuid, p_ogr uuid, p_dis uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.yarisma_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id where t.yarisma_id = p_yarisma and u.ogrenci_id = p_ogr)
      or exists (select 1 from public.yarisma_dis_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id where t.yarisma_id = p_yarisma and u.dis_id = p_dis)
$$;

-- Daveti kabul eden takıma yazılır; takım yoksa, dolmuşsa ya da kişi başka takımdaysa yazılmaz, öğretmen elle ekler.
create or replace function public.yarisma_takima_yaz(p_takim uuid, p_ogr uuid, p_dis uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_y uuid; v_en int; v_n int;
begin
  if p_takim is null then return false; end if;
  select yarisma_id into v_y from public.yarisma_takimlari where id = p_takim for update; -- son yer için aynı anda gelen iki yanıt sıraya girer
  if not found or public.yarisma_takimda_mi(v_y, p_ogr, p_dis) then return false; end if;
  select en_cok into v_en from public.yarismalar where id = v_y;
  select (select count(*) from public.yarisma_uyeleri where takim_id = p_takim) + (select count(*) from public.yarisma_dis_uyeleri where takim_id = p_takim) into v_n;
  if v_en is not null and v_n >= v_en then return false; end if;
  if p_ogr is not null then insert into public.yarisma_uyeleri (takim_id, ogrenci_id) values (p_takim, p_ogr);
  else insert into public.yarisma_dis_uyeleri (takim_id, dis_id) values (p_takim, p_dis); end if;
  return true;
end $$;

-- Öğrenciye öğretmen mesajı: yalnız şubenin öğretmeni ya da tam yetkili adına, mesaj modülü açıksa (61'deki yanıtla aynı kural)
create or replace function public.yarisma_mesaj_yaz(p_ogr uuid, p_metin text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.modul_acik('mesaj') and public.yarisma_istek_yanitlar_mi(p_ogr) then
    insert into public.mesajlar (sube_id, ogrenci_id, ogretmen_id, yon, metin)
      select sube_id, id, auth.uid(), 'ogt', left(p_metin, 2000) from public.ogrenciler where id = p_ogr;
  end if;
end $$;

-- ================================================================ TAKIM
-- p_adlar: yeni takım adları · p_kopya: kişinin yönettiği başka yarışmalardaki takımlar (öğrencileriyle getirilir)
-- Bu yarışmada zaten takımı olan öğrenci getirilmez; sayısı 'atlanan' olarak döner.
create or replace function public.ogt_yarisma_takim_kur(p_yarisma uuid, p_adlar text[] default '{}', p_kopya uuid[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_adlar text[]; v_kopya uuid[]; v_ad text; v_k uuid; v_t uuid; v_n int; v_top int; v_ek int := 0; v_at int := 0; v_ids uuid[] := '{}';
begin
  if not public.yarisma_acar_mi() then raise exception 'Takım kurma yetkin yok.'; end if;
  perform 1 from public.yarismalar where id = p_yarisma for update;
  if not found then raise exception 'Yarışma bulunamadı.'; end if;
  select coalesce(array_agg(a order by s), '{}') into v_adlar from (
    select regexp_replace(btrim(x), '\s+', ' ', 'g') a, s from unnest(coalesce(p_adlar, '{}')) with ordinality u(x, s)) z where a <> '';
  select coalesce(array_agg(distinct x), '{}') into v_kopya from unnest(coalesce(p_kopya, '{}')) x where x is not null;
  if cardinality(v_adlar) + cardinality(v_kopya) = 0 then raise exception 'Takımın adını yaz.'; end if;
  if cardinality(v_adlar) + cardinality(v_kopya) > 20 then raise exception 'Tek seferde en çok 20 takım kurulur.'; end if;
  foreach v_ad in array v_adlar loop
    if char_length(v_ad) > 60 then raise exception 'Takım adı en çok 60 harf olabilir.'; end if;
    if exists (select 1 from public.yarisma_takimlari where yarisma_id = p_yarisma and olusturan = auth.uid() and lower(ad) = lower(v_ad)) then
      raise exception 'Bu yarışmada “%” adında takımın zaten var.', v_ad;
    end if;
    insert into public.yarisma_takimlari (yarisma_id, ad, olusturan, olusturma) values (p_yarisma, v_ad, auth.uid(), clock_timestamp()) returning id into v_t;
    v_ids := v_ids || v_t;
  end loop;
  foreach v_k in array v_kopya loop
    if not public.takimi_yonetir_mi(v_k) then raise exception 'Yalnız kendi kurduğun takımı getirebilirsin.'; end if;
    select ad into v_ad from public.yarisma_takimlari where id = v_k and yarisma_id <> p_yarisma;
    if not found then raise exception 'Bu takım zaten bu yarışmada.'; end if;
    if exists (select 1 from public.yarisma_takimlari where yarisma_id = p_yarisma and olusturan = auth.uid() and lower(ad) = lower(v_ad)) then
      raise exception 'Bu yarışmada “%” adında takımın zaten var.', v_ad;
    end if;
    insert into public.yarisma_takimlari (yarisma_id, ad, olusturan, olusturma) values (p_yarisma, v_ad, auth.uid(), clock_timestamp()) returning id into v_t;
    v_ids := v_ids || v_t;
    select (select count(*) from public.yarisma_uyeleri where takim_id = v_k) + (select count(*) from public.yarisma_dis_uyeleri where takim_id = v_k) into v_top;
    insert into public.yarisma_uyeleri (takim_id, ogrenci_id)
      select v_t, u.ogrenci_id from public.yarisma_uyeleri u join public.ogrenciler g on g.id = u.ogrenci_id and g.aktif
      where u.takim_id = v_k and public.yarisma_ogrencim_mi(u.ogrenci_id) and not public.yarisma_takimda_mi(p_yarisma, u.ogrenci_id, null);
    get diagnostics v_n = row_count; v_ek := v_ek + v_n; v_top := v_top - v_n;
    insert into public.yarisma_dis_uyeleri (takim_id, dis_id)
      select v_t, u.dis_id from public.yarisma_dis_uyeleri u
      where u.takim_id = v_k and public.yarisma_dis_gorur_mu(u.dis_id) and not public.yarisma_takimda_mi(p_yarisma, null, u.dis_id);
    get diagnostics v_n = row_count; v_ek := v_ek + v_n; v_at := v_at + v_top - v_n;
  end loop;
  return jsonb_build_object('takimlar', to_jsonb(v_ids), 'eklenen', v_ek, 'atlanan', v_at);
end $$;

-- ================================================================ DIŞARIDAN ÖĞRENCİ
create or replace function public.ogt_yarisma_dis_yaz(p_id uuid, p_ad text, p_sinif int default null, p_dogum date default null, p_okul text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_ad text := regexp_replace(btrim(coalesce(p_ad, '')), '\s+', ' ', 'g'); v_okul text := nullif(btrim(coalesce(p_okul, '')), ''); v_id uuid; v_ekleyen uuid := auth.uid();
begin
  if not public.yarisma_acar_mi() then raise exception 'Öğrenci ekleme yetkin yok.'; end if;
  if char_length(v_ad) not between 3 and 80 then raise exception 'Öğrencinin adını ve soyadını yaz.'; end if;
  if v_ad ~ '\d' then raise exception 'Ada numara yazma. Telefon ve kimlik numarası burada tutulmaz.'; end if;
  if v_okul ~ '\d{7}' then raise exception 'Okul kutusuna numara yazma. Telefon ve kimlik numarası burada tutulmaz.'; end if;
  if char_length(v_okul) > 80 then raise exception 'Okulun adı en çok 80 harf olabilir.'; end if;
  if p_sinif is not null and p_sinif not between 1 and 12 then raise exception 'Okul sınıfını seç.'; end if;
  if p_dogum is not null and (p_dogum > current_date - 365 * 4 or p_dogum < current_date - 366 * 21) then raise exception 'Doğum tarihini kontrol et.'; end if;
  if p_id is not null then
    select ekleyen into v_ekleyen from public.yarisma_dis_ogrenciler where id = p_id for update;
    if not found or not public.yarisma_dis_gorur_mu(p_id) then raise exception 'Bu öğrenciyi yalnız ekleyen değiştirebilir.'; end if;
  end if;
  if exists (select 1 from public.yarisma_dis_ogrenciler where ekleyen = v_ekleyen and lower(ad_soyad) = lower(v_ad) and okul_sinifi is not distinct from p_sinif and id is distinct from p_id) then
    raise exception 'Bu öğrenciyi zaten eklemişsin. Listeden seç.';
  end if;
  if p_id is null then
    insert into public.yarisma_dis_ogrenciler (ad_soyad, okul_sinifi, dogum_tarihi, okul, ekleyen) values (v_ad, p_sinif::smallint, p_dogum, v_okul, v_ekleyen) returning id into v_id;
  else
    update public.yarisma_dis_ogrenciler set ad_soyad = v_ad, okul_sinifi = p_sinif::smallint, dogum_tarihi = p_dogum, okul = v_okul where id = p_id returning id into v_id;
  end if;
  return v_id;
end $$;

-- Kayıt, takımlardan ve davetlerden de çıkar
create or replace function public.ogt_yarisma_dis_sil(p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.yarisma_dis_gorur_mu(p_id) then raise exception 'Bu öğrenciyi yalnız ekleyen silebilir.'; end if;
  delete from public.yarisma_dis_ogrenciler where id = p_id;
  return true;
end $$;

-- p_ekle false: takımdan çıkar. Dönen: değişen satır sayısı
create or replace function public.ogt_yarisma_dis_takim(p_takim uuid, p_dis uuid[], p_ekle boolean default true)
returns integer language plpgsql security definer set search_path = public as $$
declare v_y uuid; v_n int;
begin
  if not public.takimi_yonetir_mi(p_takim) then raise exception 'Bu takımı yalnız kuran değiştirebilir.'; end if;
  if p_ekle then
    select yarisma_id into v_y from public.yarisma_takimlari where id = p_takim for update;
    insert into public.yarisma_dis_uyeleri (takim_id, dis_id)
      select distinct p_takim, x from unnest(p_dis) x where public.yarisma_dis_gorur_mu(x) and not public.yarisma_takimda_mi(v_y, null, x);
  else
    delete from public.yarisma_dis_uyeleri where takim_id = p_takim and dis_id = any(p_dis);
  end if;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- ================================================================ DAVET
create or replace function public.ogt_yarisma_davet(p_yarisma uuid, p_takim uuid default null, p_ogrenciler uuid[] default '{}', p_dis uuid[] default '{}', p_not text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_y public.yarismalar; v_takim text; v_not text := nullif(left(btrim(coalesce(p_not, '')), 300), '');
  v_o uuid; v_id uuid; v_ist uuid; v_dav int := 0; v_kat int := 0; v_at int := 0; v_yaz boolean;
begin
  if not public.yarisma_acar_mi() then raise exception 'Davet etme yetkin yok.'; end if;
  select * into v_y from public.yarismalar where id = p_yarisma;
  if not found then raise exception 'Yarışma bulunamadı.'; end if;
  if v_y.durum = 'tamamlandi' then raise exception 'Bu yarışma tamamlandı, davet gönderilmez.'; end if;
  if p_takim is not null then
    select ad into v_takim from public.yarisma_takimlari where id = p_takim and yarisma_id = p_yarisma;
    if not found or not public.takimi_yonetir_mi(p_takim) then raise exception 'Bu takımı yalnız kuran değiştirebilir.'; end if;
  end if;
  if coalesce(cardinality(p_ogrenciler), 0) + coalesce(cardinality(p_dis), 0) = 0 then raise exception 'Önce öğrenci seç.'; end if;
  if coalesce(cardinality(p_ogrenciler), 0) + coalesce(cardinality(p_dis), 0) > 100 then raise exception 'Tek seferde en çok 100 öğrenci davet edilir.'; end if;
  if coalesce(cardinality(p_ogrenciler), 0) > 0 and not public.modul_acik('yarisma_istek') then raise exception 'Öğrencilerin Yarışmalar sayfası şu an kapalı.'; end if;

  for v_o in select distinct x from unnest(p_ogrenciler) x order by x loop
    if not public.yarisma_ogrencim_mi(v_o) or not exists (select 1 from public.ogrenciler where id = v_o and aktif) then raise exception 'Seçtiğin öğrencilerden biri listende yok. Sayfayı yenile.'; end if;
    if public.yarisma_takimda_mi(p_yarisma, v_o, null) then v_at := v_at + 1; continue; end if;
    v_ist := null; v_id := null;
    if v_y.katalog_kod is not null then -- öğrenci zaten istemişse yeniden sorulmaz
      select id into v_ist from public.yarisma_istekleri where ogrenci_id = v_o and kod = v_y.katalog_kod and olusturma > now() - interval '1 year'
         and (durum = 'onay' or (durum = 'bekliyor' and public.yarisma_istek_yanitlar_mi(v_o))) for update;
    end if;
    insert into public.yarisma_davetleri as d (yarisma_id, takim_id, ogrenci_id, durum, notu, davet_eden, goruldu, yanit_zaman)
      values (p_yarisma, p_takim, v_o, case when v_ist is null then 'bekliyor' else 'kabul' end, v_not, auth.uid(), v_ist is not null, case when v_ist is not null then now() end)
      on conflict (yarisma_id, ogrenci_id) do update set takim_id = excluded.takim_id, durum = excluded.durum, notu = excluded.notu, aile = false, davet_eden = excluded.davet_eden,
        goruldu = excluded.goruldu, olusturma = now(), yanit_zaman = excluded.yanit_zaman
       where d.durum in ('red','geri')
      returning id into v_id;
    if v_id is null then v_at := v_at + 1; continue; end if;
    if v_ist is not null then
      v_kat := v_kat + 1;
      v_yaz := public.yarisma_takima_yaz(p_takim, v_o, null);
      update public.yarisma_istekleri set durum = 'onay', cevap = coalesce(v_not, cevap), cevaplayan = auth.uid(), cevap_zaman = now() where id = v_ist and durum = 'bekliyor';
      if found or v_yaz then perform public.yarisma_mesaj_yaz(v_o, 'Yarışma isteğin (' || v_y.ad || '): Kabul edildi.' || case when v_yaz then ' Takımın: ' || v_takim || '.' else '' end || coalesce(' ' || v_not, '')); end if;
    else
      v_dav := v_dav + 1;
      perform public.yarisma_mesaj_yaz(v_o, 'Seni “' || v_y.ad || '” yarışmasına davet ediyorum.' || coalesce(' Takım: ' || v_takim || '.', '') || coalesce(' ' || v_not, '') || ' Yanıtlamak için menüden Yarışmalar sayfasını aç.');
    end if;
  end loop;

  for v_o in select distinct x from unnest(p_dis) x order by x loop
    if not public.yarisma_dis_gorur_mu(v_o) then raise exception 'Seçtiğin öğrencilerden biri listende yok. Sayfayı yenile.'; end if;
    if public.yarisma_takimda_mi(p_yarisma, null, v_o) then v_at := v_at + 1; continue; end if;
    v_id := null;
    insert into public.yarisma_davetleri as d (yarisma_id, takim_id, dis_id, notu, davet_eden) values (p_yarisma, p_takim, v_o, v_not, auth.uid())
      on conflict (yarisma_id, dis_id) do update set takim_id = excluded.takim_id, durum = 'bekliyor', notu = excluded.notu, davet_eden = excluded.davet_eden, olusturma = now(), yanit_zaman = null
       where d.durum in ('red','geri')
      returning id into v_id;
    if v_id is null then v_at := v_at + 1; else v_dav := v_dav + 1; end if;
  end loop;
  return jsonb_build_object('davet', v_dav, 'katildi', v_kat, 'atlanan', v_at);
end $$;

-- Daveti geri çekme (ikisi de) ve dışarıdaki öğrencinin yanıtını işaretleme (yalnız dış öğrenci). Dönen: takıma yazıldı mı
create or replace function public.ogt_yarisma_davet_degis(p_id uuid, p_durum text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v public.yarisma_davetleri;
begin
  if p_durum is null or p_durum not in ('kabul','red','geri') then raise exception 'Yanıt seçilmedi.'; end if;
  select * into v from public.yarisma_davetleri where id = p_id for update;
  if not found or not public.aktif_mi() or not (v.davet_eden is not distinct from auth.uid() or public.tam_yetkili()) then raise exception 'Bu daveti yalnız gönderen değiştirebilir.'; end if;
  if v.ogrenci_id is not null and p_durum <> 'geri' then raise exception 'Bu daveti öğrencinin kendisi yanıtlar.'; end if;
  if v.durum <> 'bekliyor' then raise exception 'Bu davet yanıtlanmış. Sayfayı yenile.'; end if;
  update public.yarisma_davetleri set durum = p_durum, goruldu = true, yanit_zaman = now() where id = p_id;
  return p_durum = 'kabul' and public.yarisma_takima_yaz(v.takim_id, null, v.dis_id);
end $$;

-- Yarışmalar ve takvim sayfasının ek verisi. Dışarıdaki öğrencinin adı yalnız onu görebilene döner.
create or replace function public.ogt_yarisma_ek()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then jsonb_build_object(
    'ogrenci_davet', public.modul_acik('yarisma_istek'),
    'dis', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'ad_soyad', x.ad_soyad, 'okul_sinifi', x.okul_sinifi, 'dogum_tarihi', x.dogum_tarihi, 'okul', x.okul,
        'ekleyen', case when x.ekleyen <> auth.uid() then p.ad_soyad end)), '[]')
      from public.yarisma_dis_ogrenciler x join public.profiller p on p.id = x.ekleyen where x.ekleyen = auth.uid() or public.tam_yetkili()),
    'uye', (select coalesce(jsonb_agg(jsonb_build_object('takim_id', u.takim_id, 'dis_id', u.dis_id)), '[]')
      from public.yarisma_dis_uyeleri u join public.yarisma_dis_ogrenciler x on x.id = u.dis_id where x.ekleyen = auth.uid() or public.tam_yetkili()),
    'davet', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'yarisma_id', d.yarisma_id, 'takim_id', d.takim_id, 'ogrenci_id', d.ogrenci_id, 'dis_id', d.dis_id,
        'ad', coalesce(public.ogrenci_adi(g), x.ad_soyad), 'sube', s.ad, 'kurum', k.ad, 'durum', d.durum, 'notu', d.notu, 'aile', d.aile, 'zaman', d.olusturma, 'yanit_zaman', d.yanit_zaman,
        'benim', d.davet_eden is not distinct from auth.uid() or public.tam_yetkili(),
        'yeni', d.davet_eden = auth.uid() and not d.goruldu and d.durum in ('kabul','red')) order by d.olusturma), '[]')
      from public.yarisma_davetleri d left join public.ogrenciler g on g.id = d.ogrenci_id left join public.subeler s on s.id = g.sube_id left join public.kurumlar k on k.id = s.kurum_id
        left join public.yarisma_dis_ogrenciler x on x.id = d.dis_id
      where d.durum <> 'geri' and case when d.ogrenci_id is not null then g.aktif and public.yarisma_ogrencim_mi(d.ogrenci_id) else x.ekleyen = auth.uid() or public.tam_yetkili() end)
  ) end
$$;

-- Zil: kendi davetlerine öğrenciden gelen, henüz görülmemiş yanıtlar
create or replace function public.ogt_yarisma_davet_sayi()
returns integer language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then (select count(*)::int from public.yarisma_davetleri d join public.ogrenciler g on g.id = d.ogrenci_id and g.aktif
    where d.davet_eden = auth.uid() and not d.goruldu and d.durum in ('kabul','red') and public.yarisma_ogrencim_mi(g.id)) else 0 end
$$;

create or replace function public.ogt_yarisma_davet_gordum()
returns integer language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  update public.yarisma_davetleri set goruldu = true where davet_eden = auth.uid() and not goruldu and durum in ('kabul','red');
  get diagnostics v_n = row_count; return v_n;
end $$;

-- ================================================================ ÖĞRENCİ
-- 61'deki gövde aynen; yalnız 'davetler' eklendi
create or replace function public.yarisma_ogrenci_bilgisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dogum_tarihi', g.dogum_tarihi, 'okul_sinifi', g.okul_sinifi, 'ogretmen', s.ogretmen_id is not null,
    'istekler', (select coalesce(jsonb_agg(jsonb_build_object('kod', i.kod, 'durum', i.durum, 'neden', i.neden, 'cevap', i.cevap,
        'zaman', i.olusturma) order by i.olusturma desc), '[]') from public.yarisma_istekleri i where i.ogrenci_id = g.id and i.durum <> 'vazgecti'),
    'takimlar', (select coalesce(jsonb_agg(jsonb_build_object('kod', y.katalog_kod, 'yarisma', y.ad, 'takim', t.ad, 'sonuc', t.sonuc) order by t.olusturma desc), '[]')
      from public.yarisma_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id join public.yarismalar y on y.id = t.yarisma_id where u.ogrenci_id = g.id),
    'davetler', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'kod', y.katalog_kod, 'yarisma', y.ad, 'takim', t.ad, 'durum', d.durum, 'not', d.notu,
        'son_basvuru', y.son_basvuru, 'tarih', y.tarih, 'baglanti', y.baglanti,
        'takimda', public.yarisma_takimda_mi(y.id, g.id, null)) order by d.olusturma desc), '[]')
      from public.yarisma_davetleri d join public.yarismalar y on y.id = d.yarisma_id left join public.yarisma_takimlari t on t.id = d.takim_id
      where d.ogrenci_id = g.id and d.durum <> 'geri' and y.durum <> 'tamamlandi'),
    'secim', (select coalesce(jsonb_object_agg(k.kod, k.karar), '{}') from public.yarisma_takip k where k.kisi = s.ogretmen_id))
  from public.ogrenciler g join public.subeler s on s.id = g.sube_id where g.id = p_ogr
$$;

create or replace function public.ogr_yarisma_davet_yanit(p_token text, p_id uuid, p_kabul boolean, p_aile boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v public.yarisma_davetleri; v_y public.yarismalar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('yarisma_istek') then raise exception 'Yarışmalar şu an kapalı.'; end if;
  if p_kabul is null then raise exception 'Yanıtını seç.'; end if;
  select * into v from public.yarisma_davetleri where id = p_id and ogrenci_id = v_ogr for update;
  if not found or v.durum <> 'bekliyor' then raise exception 'Bu davet artık geçerli değil. Fikrin değiştiyse öğretmenine söyle.'; end if;
  select * into v_y from public.yarismalar where id = v.yarisma_id;
  if v_y.durum = 'tamamlandi' then raise exception 'Bu yarışma bitti.'; end if;
  update public.yarisma_davetleri set durum = case when p_kabul then 'kabul' else 'red' end, aile = coalesce(p_aile, false), yanit_zaman = now(), goruldu = false where id = p_id;
  if p_kabul then
    perform public.yarisma_takima_yaz(v.takim_id, v_ogr, null);
    update public.yarisma_istekleri set durum = 'onay', cevaplayan = v.davet_eden, cevap_zaman = now() where ogrenci_id = v_ogr and kod = v_y.katalog_kod and durum = 'bekliyor';
  end if;
  return public.yarisma_ogrenci_bilgisi(v_ogr);
end $$;

-- ================================================================ YETKİ
do $$
declare f text;
begin
  foreach f in array array['yarisma_dis_gorur_mu(uuid)','yarisma_takimda_mi(uuid,uuid,uuid)','yarisma_takima_yaz(uuid,uuid,uuid)','yarisma_mesaj_yaz(uuid,text)','yarisma_ogrenci_bilgisi(uuid)',
    'ogt_yarisma_takim_kur(uuid,text[],uuid[])','ogt_yarisma_dis_yaz(uuid,text,int,date,text)','ogt_yarisma_dis_sil(uuid)','ogt_yarisma_dis_takim(uuid,uuid[],boolean)',
    'ogt_yarisma_davet(uuid,uuid,uuid[],uuid[],text)','ogt_yarisma_davet_degis(uuid,text)','ogt_yarisma_ek()','ogt_yarisma_davet_sayi()','ogt_yarisma_davet_gordum()',
    'ogr_yarisma_davet_yanit(text,uuid,boolean,boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['ogt_yarisma_takim_kur(uuid,text[],uuid[])','ogt_yarisma_dis_yaz(uuid,text,int,date,text)','ogt_yarisma_dis_sil(uuid)','ogt_yarisma_dis_takim(uuid,uuid[],boolean)',
    'ogt_yarisma_davet(uuid,uuid,uuid[],uuid[],text)','ogt_yarisma_davet_degis(uuid,text)','ogt_yarisma_ek()','ogt_yarisma_davet_sayi()','ogt_yarisma_davet_gordum()'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  grant execute on function public.ogr_yarisma_davet_yanit(text,uuid,boolean,boolean) to anon, authenticated;
end $$;

notify pgrst, 'reload schema';

commit;
