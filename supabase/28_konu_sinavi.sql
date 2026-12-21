-- Ders Atölyesi · 28: Konu sınavı (Kahoot gibi, öğrenci konuyu ne kadar anladı)
-- Fettah'ın isteği (2026-12-20): "Her konu ile ilgili sınav da koyalım, Kahoot gibi; öğrenci ne kadar anlamış konuyu
-- ölçelim." Öğrenci işlenen konunun sonunda süreli, puanlı, dört renkli şıklı bir sınava girer; her sorudan sonra doğru
-- mu yanlış mı ve nedenini görür. Öğretmen ve yöneticiler ilk deneme yüzdesini (anlama ölçüsü), en iyi denemeyi ve en çok
-- yanlış yapılan soruları görür.
--
-- Cevap anahtarı yalnız veritabanındadır: soru tablosuna doğrudan erişim yoktur; öğrenci RPC'si soruyu şıkları karışık
-- verir, doğru şıkkı ancak öğrenci cevapladıktan sonra o soru için söyler. Doğru/yanlış ve puan sunucuda hesaplanır
-- (süre sunucunun saatiyle ölçülür), öğrenci sonucu değiştiremez. Sorular herkese açık depoda yoktur; gizli dosyadan
-- (öğretmen notlarındaki 20'şer Kahoot sorusu + öbür konular için 10'ar ek soru) ayrı bir SQL ile yüklenir.
--
-- Hiçbir mevcut tablo ya da satır değişmez, silinmez. Tekrar çalıştırılabilir.
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC):
--   * sinav_sorulari     : oturum × sıra; soru, şıklar (2-4), doğru şık, açıklama, kaynak, aktif
--   * konu_sinav_deneme  : öğrenci × oturum × deneme no; şube, soru sayısı, süre, başlangıç/bitiş, doğru, puan
--   * konu_sinav_cevap   : deneme × sıra; soru, gösterilen şık dizilişi, verildiği/cevaplandığı an, seçim, doğru, puan
-- Kural: öğrenci bir konunun sınavına, o konu kendi şubesinde işlendiyse (yoklaması alındıysa) girer. Her denemede en çok
--   10 soru rastgele seçilir; süre soru başına 30 sn; puan Kahoot gibi hızlı doğruya daha çok (500-1000).
--   Yarıda bırakılan deneme 3 saat içinde kaldığı yerden sürer; sonra kapanır (cevaplanmayanlar yanlış sayılır).
--   "Anlama" ölçüsü ilk denemenin doğru yüzdesidir (sonraki denemelerde sorular tanıdık olabilir).
-- RPC'ler:
--   Öğrenci (jetonla): ogr_sinav_durum, ogr_sinav_basla, ogr_sinav_soru, ogr_sinav_cevap, ogr_sinavlarim
--   Personel: ogt_sinav_sube(p_sube), ogt_ogrenci_sinav(p_ogrenci), ogt_sinav_onizle(p_kod), ogt_sinav_var()
-- Kim görür: öğrenci kendi sonuçlarını; şubeyi gören herkes (subeyi_gorur_mu) şubenin sonuçlarını; soruları ve cevap
--   anahtarını yalnız öğretmen notunu okuyabilen (dersi veren öğretmen, zümresini gören, katalog düzenleyen).
-- Modül: konu_sinavi (panelden kapatılabilir; kapalıyken öğrenci sınava giremez, raporlar boş döner).
-- Kural: her UPDATE/DELETE'te WHERE var (Supabase safeupdate).

begin;

-- ================================================================ 0. MODÜL
insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('konu_sinavi', 'Konu sınavı', 'Öğrenci işlenen konunun sonunda Kahoot gibi süreli, puanlı sınava girer; öğretmen ne kadar anlaşıldığını görür.', 'ogretmen', null, 101, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.sinav_sorulari (
  id          uuid primary key default gen_random_uuid(),
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  sira        smallint not null check (sira between 1 and 200),
  soru        text not null check (char_length(soru) between 3 and 300),
  siklar      jsonb not null check (jsonb_typeof(siklar) = 'array' and jsonb_array_length(siklar) between 2 and 4),
  dogru       smallint not null,
  aciklama    text not null default '' check (char_length(aciklama) <= 400),
  kaynak      text not null default 'kahoot' check (kaynak in ('kahoot', 'ek', 'ogretmen')),
  aktif       boolean not null default true,
  guncellendi timestamptz not null default now(),
  unique (oturum_id, sira),
  check (dogru >= 0 and dogru < jsonb_array_length(siklar))
);

create table if not exists public.konu_sinav_deneme (
  id          uuid primary key default gen_random_uuid(),
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  sube_id     uuid references public.subeler(id) on delete set null,
  deneme_no   int not null check (deneme_no between 1 and 9999),
  toplam      smallint not null check (toplam between 1 and 50),
  sure        smallint not null default 30 check (sure between 5 and 300),
  basladi     timestamptz not null default now(),
  bitti       timestamptz,
  dogru       smallint not null default 0,
  puan        int not null default 0,
  unique (ogrenci_id, oturum_id, deneme_no)
);
create index if not exists konu_sinav_deneme_oturum_idx on public.konu_sinav_deneme (oturum_id);
create index if not exists konu_sinav_deneme_sube_idx on public.konu_sinav_deneme (sube_id);

create table if not exists public.konu_sinav_cevap (
  deneme_id   uuid not null references public.konu_sinav_deneme(id) on delete cascade,
  sira        smallint not null check (sira between 1 and 50),
  soru_id     uuid not null references public.sinav_sorulari(id),
  dizilis     smallint[] not null,          -- gösterilen sıra (1..n) -> asıl şık (0..n-1)
  verildi     timestamptz,                  -- soru ekrana geldiği an (sunucu saati)
  cevap       timestamptz,                  -- cevaplandığı ya da süresi bittiği an
  secim       smallint,                     -- asıl şık; null = süre bitti
  dogru       boolean,
  sure_ms     int,
  puan        int not null default 0,
  primary key (deneme_id, sira)
);
create index if not exists konu_sinav_cevap_soru_idx on public.konu_sinav_cevap (soru_id);

alter table public.sinav_sorulari    enable row level security;
alter table public.konu_sinav_deneme enable row level security;
alter table public.konu_sinav_cevap  enable row level security;
revoke all on public.sinav_sorulari, public.konu_sinav_deneme, public.konu_sinav_cevap from public, anon, authenticated;

-- ================================================================ 2. YARDIMCILAR (dışarı kapalı)
-- Denemenin bitmiş sayılması: bitti dolu ya da 3 saatten eski.
create or replace function public.sinav_bitmis(d public.konu_sinav_deneme)
returns boolean language sql stable as $$
  select d.bitti is not null or d.basladi < now() - interval '3 hours'
$$;

-- Öğrenci bu konunun sınavına girebilir mi: konu şubesinde işlendi ya da daha önce girdi.
create or replace function public.sinav_acik_mi(p_ogr uuid, p_otr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ogrenciler g
                   join public.yoklamalar y on y.sube_id = g.sube_id and y.oturum_id = p_otr
                  where g.id = p_ogr)
      or exists (select 1 from public.konu_sinav_deneme d where d.ogrenci_id = p_ogr and d.oturum_id = p_otr)
$$;

-- Denemeyi kapatır: doğru sayısı ve puanı cevaplardan yeniden hesaplanır.
create or replace function public.sinav_kapat(p_deneme uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.konu_sinav_deneme d
     set bitti = coalesce(d.bitti, now()),
         dogru = (select count(*) from public.konu_sinav_cevap c where c.deneme_id = d.id and c.dogru),
         puan  = (select coalesce(sum(c.puan), 0) from public.konu_sinav_cevap c where c.deneme_id = d.id)
   where d.id = p_deneme;
end $$;

-- Öğrencinin konu konu sınav özeti (ilk deneme = anlama ölçüsü, en iyi, deneme sayısı).
create or replace function public.sinav_ozetleri(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with d as (
    select d.*, public.sinav_bitmis(d) as bt,
           round(100.0 * d.dogru / nullif(d.toplam, 0))::int as yuzde
      from public.konu_sinav_deneme d where d.ogrenci_id = p_ogr
  ),
  k as (
    select d.oturum_id,
           count(*) filter (where bt)::int as deneme,
           (array_agg(yuzde order by deneme_no) filter (where bt))[1] as ilk,
           (array_agg(dogru order by deneme_no) filter (where bt))[1] as ilk_dogru,
           (array_agg(toplam order by deneme_no) filter (where bt))[1] as ilk_toplam,
           max(yuzde) filter (where bt) as eniyi,
           max(puan) filter (where bt) as eniyi_puan,
           max(basladi) as son,
           bool_or(not bt) as devam
      from d group by d.oturum_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'kod', o.kod, 'no', o.no, 'konu', o.baslik, 'deneme', k.deneme, 'ilk', k.ilk,
           'ilk_dogru', k.ilk_dogru, 'ilk_toplam', k.ilk_toplam, 'eniyi', k.eniyi, 'eniyi_puan', k.eniyi_puan,
           'son', k.son, 'devam', k.devam) order by o.kod), '[]'::jsonb)
    from k join public.oturumlar o on o.id = k.oturum_id
$$;

-- Öğrencinin bu denemesi mi (jeton sahibi, bitmemiş)?
create or replace function public.sinav_deneme_al(p_token text, p_deneme uuid)
returns public.konu_sinav_deneme language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid; v public.konu_sinav_deneme;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  select * into v from public.konu_sinav_deneme where id = p_deneme and ogrenci_id = v_ogr;
  if v.id is null then raise exception 'Sınav bulunamadı.'; end if;
  return v;
end $$;

-- ================================================================ 3. ÖĞRENCİ RPC'LERİ (jetonla)
-- Konunun sınav durumu: soru var mı, girebilir mi, önceki denemeler, yarım kalan deneme.
create or replace function public.ogr_sinav_durum(p_token text, p_kod text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid; v_otr uuid; v_say int; v_devam uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_sinavi') then return jsonb_build_object('kapali', true); end if;
  select id into v_otr from public.oturumlar where kod = p_kod;
  if v_otr is null then return jsonb_build_object('kapali', false, 'var', false); end if;
  select count(*) into v_say from public.sinav_sorulari where oturum_id = v_otr and aktif;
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

-- Sınava başlar (yarım kalan varsa onu döndürür). En çok 10 soru rastgele, şıklar her soruda karışık.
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

  -- 3 saatten eski yarım denemeleri kapat.
  for r in select d.id from public.konu_sinav_deneme d
            where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and d.bitti is null and d.basladi < now() - interval '3 hours' loop
    perform public.sinav_kapat(r.id);
  end loop;

  select * into v_d from public.konu_sinav_deneme d
   where d.ogrenci_id = v_ogr and d.oturum_id = v_otr and d.bitti is null order by d.deneme_no desc limit 1;
  if v_d.id is not null then
    return jsonb_build_object('deneme', v_d.id, 'no', v_d.deneme_no, 'toplam', v_d.toplam, 'sure', v_d.sure, 'devam', true);
  end if;

  select count(*) into v_say from public.sinav_sorulari where oturum_id = v_otr and aktif;
  if v_say = 0 then raise exception 'Bu konunun sınavı henüz hazır değil.'; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  select coalesce(max(deneme_no), 0) + 1 into v_no from public.konu_sinav_deneme where ogrenci_id = v_ogr and oturum_id = v_otr;

  insert into public.konu_sinav_deneme (ogrenci_id, oturum_id, sube_id, deneme_no, toplam, sure)
  values (v_ogr, v_otr, v_sube, v_no, least(v_say, 10), 30) returning * into v_d;

  for r in select s.id, jsonb_array_length(s.siklar) as n from public.sinav_sorulari s
            where s.oturum_id = v_otr and s.aktif order by random() limit 10 loop
    i := i + 1;
    insert into public.konu_sinav_cevap (deneme_id, sira, soru_id, dizilis)
    values (v_d.id, i, r.id, (select array_agg(g::smallint order by random()) from generate_series(0, r.n - 1) g));
  end loop;

  return jsonb_build_object('deneme', v_d.id, 'no', v_d.deneme_no, 'toplam', v_d.toplam, 'sure', v_d.sure, 'devam', false);
end $$;

-- Sıradaki soruyu verir (doğru şık yok). Soru ilk kez gösterilince süre başlar; sayfa yenilense de süre sıfırlanmaz.
-- Süresi çoktan geçmiş soru (sekme kapatılmış) süre bitti sayılır ve sıradakine geçilir.
create or replace function public.ogr_sinav_soru(p_token text, p_deneme uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_d public.konu_sinav_deneme; c public.konu_sinav_cevap; s public.sinav_sorulari; v_kalan int; v_seri int;
begin
  v_d := public.sinav_deneme_al(p_token, p_deneme);
  loop
    if public.sinav_bitmis(v_d) then
      perform public.sinav_kapat(v_d.id);
      select * into v_d from public.konu_sinav_deneme where id = p_deneme;
      return jsonb_build_object('bitti', true, 'dogru', v_d.dogru, 'toplam', v_d.toplam, 'puan', v_d.puan,
                                'yuzde', round(100.0 * v_d.dogru / nullif(v_d.toplam, 0))::int);
    end if;
    select * into c from public.konu_sinav_cevap where deneme_id = v_d.id and cevap is null order by sira limit 1;
    if c.sira is null then
      perform public.sinav_kapat(v_d.id);
      select * into v_d from public.konu_sinav_deneme where id = p_deneme;
      continue;
    end if;
    if c.verildi is null then
      update public.konu_sinav_cevap set verildi = now() where deneme_id = c.deneme_id and sira = c.sira returning * into c;
    end if;
    v_kalan := (v_d.sure * 1000 - extract(epoch from (now() - c.verildi)) * 1000)::int;
    if v_kalan < -10000 then
      update public.konu_sinav_cevap set cevap = now(), secim = null, dogru = false, puan = 0, sure_ms = v_d.sure * 1000
       where deneme_id = c.deneme_id and sira = c.sira;
      continue;
    end if;
    exit;
  end loop;

  select * into s from public.sinav_sorulari where id = c.soru_id;
  select count(*) into v_seri from (
    select sum(case when dogru then 0 else 1 end) over (order by sira desc) as kirik
      from public.konu_sinav_cevap where deneme_id = v_d.id and cevap is not null) x where kirik = 0;
  return jsonb_build_object(
    'bitti', false, 'sira', c.sira, 'toplam', v_d.toplam, 'sure', v_d.sure, 'kalan_ms', greatest(v_kalan, 0),
    'soru', s.soru,
    'siklar', (select jsonb_agg(s.siklar -> (x.asil)::int order by x.ord) from unnest(c.dizilis) with ordinality x(asil, ord)),
    'puan', (select coalesce(sum(puan), 0) from public.konu_sinav_cevap where deneme_id = v_d.id),
    'dogru_sayisi', (select count(*) from public.konu_sinav_cevap where deneme_id = v_d.id and dogru),
    'seri', v_seri);
end $$;

-- Cevabı değerlendirir. p_secim: gösterilen şıkkın sırası (0'dan), null = süre bitti.
create or replace function public.ogr_sinav_cevap(p_token text, p_deneme uuid, p_sira int, p_secim int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_d public.konu_sinav_deneme; c public.konu_sinav_cevap; s public.sinav_sorulari;
        v_ms int; v_asil smallint; v_dogru boolean; v_puan int; v_son boolean; v_seri int;
begin
  v_d := public.sinav_deneme_al(p_token, p_deneme);
  if v_d.bitti is not null then raise exception 'Bu sınav bitti.'; end if;
  select * into c from public.konu_sinav_cevap where deneme_id = v_d.id and sira = p_sira;
  if c.sira is null or c.verildi is null then raise exception 'Soru bulunamadı.'; end if;
  select * into s from public.sinav_sorulari where id = c.soru_id;
  if c.cevap is null then
    v_ms := greatest(0, (extract(epoch from (now() - c.verildi)) * 1000)::int);
    if p_secim is not null and p_secim >= 0 and p_secim < array_length(c.dizilis, 1) and v_ms <= v_d.sure * 1000 + 2500 then
      v_asil := c.dizilis[p_secim + 1];
    end if;
    v_dogru := v_asil is not null and v_asil = s.dogru;
    v_puan := case when v_dogru then round(1000 * (1 - least(v_ms, v_d.sure * 1000)::numeric / (v_d.sure * 1000) / 2))::int else 0 end;
    update public.konu_sinav_cevap
       set cevap = now(), secim = v_asil, dogru = v_dogru, puan = v_puan, sure_ms = least(v_ms, v_d.sure * 1000)
     where deneme_id = c.deneme_id and sira = c.sira
    returning * into c;
    update public.konu_sinav_deneme
       set dogru = (select count(*) from public.konu_sinav_cevap x where x.deneme_id = v_d.id and x.dogru),
           puan  = (select coalesce(sum(x.puan), 0) from public.konu_sinav_cevap x where x.deneme_id = v_d.id)
     where id = v_d.id;
  end if;
  v_son := not exists (select 1 from public.konu_sinav_cevap where deneme_id = v_d.id and cevap is null);
  if v_son then perform public.sinav_kapat(v_d.id); end if;
  select count(*) into v_seri from (
    select sum(case when dogru then 0 else 1 end) over (order by sira desc) as kirik
      from public.konu_sinav_cevap where deneme_id = v_d.id and cevap is not null) x where kirik = 0;
  return jsonb_build_object(
    'dogru', coalesce(c.dogru, false),
    'secim', case when c.secim is null then null else array_position(c.dizilis, c.secim) - 1 end,
    'dogru_sik', array_position(c.dizilis, s.dogru) - 1,
    'aciklama', s.aciklama, 'puan', c.puan,
    'toplam_puan', (select coalesce(sum(puan), 0) from public.konu_sinav_cevap where deneme_id = v_d.id),
    'seri', v_seri, 'son', v_son);
end $$;

-- Bütün konulardaki kendi sınav özetleri (portfolyo "Konu sınavlarım").
create or replace function public.ogr_sinavlarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid;
begin
  v_ogr := public.ogr_token_bul(p_token);
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('konu_sinavi') then return jsonb_build_object('kapali', true, 'sinavlar', '[]'::jsonb); end if;
  return jsonb_build_object('kapali', false, 'sinavlar', public.sinav_ozetleri(v_ogr),
    'hazir', coalesce((select jsonb_agg(distinct o.kod) from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id where s.aktif), '[]'::jsonb));
end $$;

-- ================================================================ 4. PERSONEL RPC'LERİ
-- Şubenin konu sınavları: öğrenci başına konu özetleri ve konu başına en çok yanlış yapılan sorular (ilk denemeler).
create or replace function public.ogt_sinav_sube(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_sube is null or not public.aktif_mi() or not public.subeyi_gorur_mu(p_sube) then
    raise exception 'Bu şubeyi göremezsin.';
  end if;
  return jsonb_build_object(
    'kapali', not public.modul_acik('konu_sinavi'),
    'ogrenciler', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'etiket', g.etiket, 'ad', coalesce(nullif(g.ad_soyad, ''), g.gorunen_ad, g.etiket),
               'sinavlar', public.sinav_ozetleri(g.id))
             order by g.etiket)
        from public.ogrenciler g
       where g.sube_id = p_sube and g.aktif = true), '[]'::jsonb),
    'islenen', coalesce((
      select jsonb_agg(distinct o.kod) from public.yoklamalar y join public.oturumlar o on o.id = y.oturum_id
       where y.sube_id = p_sube), '[]'::jsonb),
    'sorular', coalesce((
      with ilk as (
        select distinct on (d.ogrenci_id, d.oturum_id) d.id
          from public.konu_sinav_deneme d join public.ogrenciler g on g.id = d.ogrenci_id
         where g.sube_id = p_sube and g.aktif and public.sinav_bitmis(d)
         order by d.ogrenci_id, d.oturum_id, d.deneme_no
      ), st as (
        select c.soru_id, count(*)::int as cevap, count(*) filter (where c.dogru)::int as dogru
          from public.konu_sinav_cevap c join ilk on ilk.id = c.deneme_id
         where c.cevap is not null
         group by c.soru_id
      )
      select jsonb_agg(jsonb_build_object('kod', o.kod, 'sira', s.sira, 'soru', s.soru, 'cevap', st.cevap, 'dogru', st.dogru)
                       order by o.kod, (st.dogru::numeric / st.cevap), s.sira)
        from st join public.sinav_sorulari s on s.id = st.soru_id join public.oturumlar o on o.id = s.oturum_id), '[]'::jsonb));
end $$;

-- Tek öğrencinin konu sınavları (öğrenci görünümü ve denetim; öğrenciyi gören herkes).
create or replace function public.ogt_ogrenci_sinav(p_ogrenci uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then
    raise exception 'Bu öğrenciyi göremezsin.';
  end if;
  return jsonb_build_object('kapali', not public.modul_acik('konu_sinavi'), 'sinavlar', public.sinav_ozetleri(p_ogrenci),
    'hazir', coalesce((select jsonb_agg(distinct o.kod) from public.sinav_sorulari s join public.oturumlar o on o.id = s.oturum_id where s.aktif), '[]'::jsonb));
end $$;

-- Öğretmen önizlemesi: sorular ve cevap anahtarı (öğretmen notunu okuyabilen; tahtada sınıfça oynamak için de).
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
      from public.sinav_sorulari s where s.oturum_id = o.id and s.aktif), '[]'::jsonb));
end $$;

-- Hangi konuların sınavı hazır (soru sayısı); yalnız sayı, soru yok.
create or replace function public.ogt_sinav_var()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(o.kod, x.n), '{}'::jsonb)
    from (select oturum_id, count(*)::int as n from public.sinav_sorulari where aktif group by oturum_id) x
    join public.oturumlar o on o.id = x.oturum_id
   where public.aktif_mi()
$$;

-- ================================================================ 5. YETKİLER
revoke all on function
  public.sinav_bitmis(public.konu_sinav_deneme), public.sinav_acik_mi(uuid, uuid), public.sinav_kapat(uuid),
  public.sinav_ozetleri(uuid), public.sinav_deneme_al(text, uuid),
  public.ogr_sinav_durum(text, text), public.ogr_sinav_basla(text, text), public.ogr_sinav_soru(text, uuid),
  public.ogr_sinav_cevap(text, uuid, int, int), public.ogr_sinavlarim(text),
  public.ogt_sinav_sube(uuid), public.ogt_ogrenci_sinav(uuid), public.ogt_sinav_onizle(text), public.ogt_sinav_var()
  from public, anon, authenticated;

grant execute on function
  public.ogr_sinav_durum(text, text), public.ogr_sinav_basla(text, text), public.ogr_sinav_soru(text, uuid),
  public.ogr_sinav_cevap(text, uuid, int, int), public.ogr_sinavlarim(text)
  to anon, authenticated;

grant execute on function
  public.ogt_sinav_sube(uuid), public.ogt_ogrenci_sinav(uuid), public.ogt_sinav_onizle(text), public.ogt_sinav_var()
  to authenticated;

commit;
