-- 93 · Girişte bilişim soruları: öğrenci cevaplamadığını görür, öğretmen yarışmaya kimin uygun olduğuna bakar (docs/MIMARI.md 6.86)
--
-- Fettah'ın isteği (2026-12-31): öğrenci her girişte cevaplamadığı soruları görsün (bilişimde neler biliyor, yapay zekâda ne
-- kullanıyor); hangi öğrencinin hangi yarışmaya uygun olduğuna buna bakarak karar verilsin.
--   * Sorular ve seçenekler js/tanima.js'tedir; veritabanı yalnız kodları tutar (serbest yazı yok), biçimi ve sınırı denetler.
--   * Öğrenci yalnız kendi cevabını görür, değiştirir, siler. Cevapları şubenin öğretmeni, zümresini ya da kurumunu gören yönetici okur (subeyi_gorur_mu);
--     yalnız şube kurma yetkisi olan, öğrencinin adını görse de cevabını görmez.
--   * Aynı sınıfın birden çok dersi varsa (73) öğrenciye bir kez sorulur: kardeş şubedeki aynı kodlu kaydın cevabı da sayılır.
--   * Modül ogrenci_tanima KAPALI gelir. Veli bilgilendirme metni bu soruları anlatmadan açılmamalıdır; taslak metne satırı burada eklenir.
-- Yeni tablo ogrenci_tanima (doğrudan erişim yok, yalnız RPC). Mevcut öğrenci kaydı değişmez. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, aktif, sira, yerlesik) values
  ('ogrenci_tanima', 'Girişte bilişim soruları', 'Öğrenci girişte cevaplamadığı üç soruyu görür; öğretmen yarışmaya uygun öğrenciyi cevaplara bakarak seçer.', 'ogretmen', null, false, 89, true)
on conflict (kod) do nothing;

create table if not exists public.ogrenci_tanima (
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  soru       text not null check (soru ~ '^[a-z][a-z0-9_]{1,29}$'),
  cevap      text[] not null check (cardinality(cevap) between 1 and 12),
  zaman      timestamptz not null default now(),
  primary key (ogrenci_id, soru)
);
alter table public.ogrenci_tanima enable row level security;
revoke all on public.ogrenci_tanima from public, anon, authenticated;

-- ================================================================ İÇ İŞLEVLER (dışarı kapalı)
-- Öğrencinin kendisi ve aynı sınıfın öbür derslerindeki kaydı (73'teki eşleşme: aynı sınıf, aynı öğrenci kodu)
create or replace function public.tanima_kayitlari(p_ogr uuid) returns setof uuid
language sql stable security definer set search_path = public as $$
  select p_ogr
  union
  select x.id from public.ogrenciler g join public.ogrenciler x on x.etiket = g.etiket and x.ad_soyad is not distinct from g.ad_soyad
   where g.id = p_ogr and x.sube_id in (select k.id from public.sinif_kardesleri(g.sube_id) k(id))
$$;

-- {soru: [cevap kodları]}; aynı soru iki kayıtta da varsa en yenisi
create or replace function public.tanima_cevaplari(p_ogr uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(soru, to_jsonb(cevap)), '{}'::jsonb)
    from (select distinct on (t.soru) t.soru, t.cevap from public.ogrenci_tanima t
           where t.ogrenci_id in (select public.tanima_kayitlari(p_ogr)) order by t.soru, t.zaman desc) x
$$;

create or replace function public.tanima_bilgisi(p_ogr uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('okul_sinifi', g.okul_sinifi, 'cevaplar', public.tanima_cevaplari(g.id)) from public.ogrenciler g where g.id = p_ogr
$$;

-- ================================================================ ÖĞRENCİ
-- Modül kapalıysa null
create or replace function public.ogr_tanima(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('ogrenci_tanima') then return null; end if;
  return public.tanima_bilgisi(v_ogr);
end $$;

-- Boş cevap o sorunun cevabını siler (soru yeniden sorulur)
create or replace function public.ogr_tanima_kaydet(p_token text, p_soru text, p_cevap text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_cevap text[];
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('ogrenci_tanima') then raise exception 'Sorular şu an kapalı.'; end if;
  if p_soru is null or p_soru !~ '^[a-z][a-z0-9_]{1,29}$' then raise exception 'Soru bulunamadı.'; end if;
  if exists (select 1 from unnest(coalesce(p_cevap, '{}')) c where c is null or c !~ '^[a-z0-9_]{1,30}$') then raise exception 'Cevap okunamadı.'; end if;
  select coalesce(array_agg(distinct c), '{}') into v_cevap from unnest(coalesce(p_cevap, '{}')) c;
  if cardinality(v_cevap) > 12 then raise exception 'Çok fazla seçenek işaretledin.'; end if;
  perform 1 from public.ogrenciler where id = v_ogr for update; -- aynı anda gelen iki kayıt sınırı aşmasın
  if cardinality(v_cevap) = 0 then
    delete from public.ogrenci_tanima where soru = p_soru and ogrenci_id in (select public.tanima_kayitlari(v_ogr));
  else
    if (select count(*) from public.ogrenci_tanima where ogrenci_id = v_ogr and soru <> p_soru) >= 40 then raise exception 'Daha fazla cevap kaydedilemez.'; end if;
    insert into public.ogrenci_tanima (ogrenci_id, soru, cevap, zaman) values (v_ogr, p_soru, v_cevap, clock_timestamp())
      on conflict (ogrenci_id, soru) do update set cevap = excluded.cevap, zaman = clock_timestamp();
  end if;
  return public.tanima_bilgisi(v_ogr);
end $$;

-- ================================================================ PERSONEL
-- Öğretmenin öğrenci görünümü (6.13), salt okunur
create or replace function public.ogt_ogrenci_tanima(p_ogrenci_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci_id is null or not coalesce(public.mesaj_ogretmeni_mi(p_ogrenci_id), false) then raise exception 'Bu öğrencinin sayfasını açamazsın.' using errcode = '42501'; end if;
  if not public.modul_acik('ogrenci_tanima') then return null; end if;
  return public.tanima_bilgisi(p_ogrenci_id);
end $$;

-- Görebildiği öğrencilerin cevapları: {ogrenci_id: {soru: [kod]}}. Cevabı olmayan öğrenci listede yoktur. Modül kapalıysa null.
create or replace function public.ogt_tanima_listesi() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.aktif_mi(), false) then raise exception 'Hesabın onaylı değil.' using errcode = '42501'; end if;
  if not public.modul_acik('ogrenci_tanima') then return null; end if;
  return (select coalesce(jsonb_object_agg(g.id, c.v), '{}'::jsonb)
    from public.ogrenciler g cross join lateral (select public.tanima_cevaplari(g.id) v) c
   where g.aktif and public.subeyi_gorur_mu(g.sube_id) and c.v <> '{}'::jsonb);
end $$;

-- ================================================================ YETKİ
do $$
declare f text;
begin
  foreach f in array array['tanima_kayitlari(uuid)','tanima_cevaplari(uuid)','tanima_bilgisi(uuid)','ogr_tanima(text)','ogr_tanima_kaydet(text,text,text[])',
    'ogt_ogrenci_tanima(uuid)','ogt_tanima_listesi()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  execute 'grant execute on function public.ogr_tanima(text), public.ogr_tanima_kaydet(text,text,text[]) to anon, authenticated';
  execute 'grant execute on function public.ogt_ogrenci_tanima(uuid), public.ogt_tanima_listesi() to authenticated';
end $$;

-- ================================================================ VELİ METNİ (81, 89): yalnız yayınlanmamış taslak
update public.veli_metinleri set metin = replace(replace(metin::text,
    'sınav ve ödev sonuçları, yüklediği projeler,',
    'sınav ve ödev sonuçları, girişte sorulan bilişim sorularına verdiği yanıtlar (okul sınıfı, kullandığı kodlama, robot ve yapay zekâ araçları, bildikleri, ilgisini çeken yarışmalar), yüklediği projeler,'),
    'Dersi yürütmek, çocuğunuzun ilerlemesini izlemek ve size bilgi vermek için.',
    'Dersi yürütmek, çocuğunuzun ilerlemesini izlemek, ona uygun bilişim yarışmalarını belirlemek ve size bilgi vermek için. Hangi yarışmaya katılacağına öğretmeni karar verir; site kendiliğinden karar vermez.')::jsonb
 where yayin is null and metin::text not like '%girişte sorulan bilişim sorularına%';

notify pgrst, 'reload schema';

commit;
