-- Ders Atölyesi · 62: Öğretmen kendi öğrencisiyle satranç oynar (49'un üstüne)
-- Fettah'ın isteği (2026-12-26): "satrançda öğretmen öğrenciyle oynayabilsin online".
-- Kural:
--   * Öğretmen yalnız kendi şubesindeki (subeler.ogretmen_id) öğrenciyi çağırır; öğrenci kabul edince oyun başlar. Öğrenci öğretmeni çağıramaz.
--   * Öğretmenin de aynı anda tek oyunu ve tek çağrısı olur. Süreler 49'daki gibi: çağrı 5 dakika, hamlesiz oyun 45 dakika.
--   * Hamle, sıra, şah, mat aynı motorla (satranc_oyna) sunucuda denetlenir. Şubeyi gören öbür personel yalnız izler.
-- Tablo: satranc_oyunlari.ogretmen_id. Öğretmenli oyunda öğretmenin oturduğu taraf (beyaz_id ya da siyah_id) boş kalır.
--   davet_eden ve teklif iki türde de kişinin kimliğidir. Eski satırlar değişmez.
-- Yeni tablo (yalnız RPC): satranc_ogretmen_salon. Değişen işlevler 49'dakilerdir; 49 yeniden çalışırsa ardından bu da çalışmalı.
-- Tekrar çalıştırılabilir.

begin;

-- ================================================================ 1. TABLOLAR
alter table public.satranc_oyunlari add column if not exists ogretmen_id uuid references public.profiller(id) on delete cascade;
alter table public.satranc_oyunlari alter column beyaz_id drop not null;
alter table public.satranc_oyunlari alter column siyah_id drop not null;
alter table public.satranc_oyunlari drop constraint if exists satranc_oyunlari_davet_eden_fkey;   -- öğretmen de çağırabilir; öğrenci silinince satır beyaz_id/siyah_id ile gider
alter table public.satranc_oyunlari drop constraint if exists satranc_taraflar;
alter table public.satranc_oyunlari add constraint satranc_taraflar check (num_nonnulls(beyaz_id, siyah_id) = case when ogretmen_id is null then 2 else 1 end);
create index if not exists satranc_ogretmen_idx on public.satranc_oyunlari (ogretmen_id) where durum <> 'bitti';

create table if not exists public.satranc_ogretmen_salon (    -- satranç sayfası açık olan öğretmenler
  ogretmen_id uuid primary key references public.profiller(id) on delete cascade,
  son         timestamptz not null default now()
);
alter table public.satranc_ogretmen_salon enable row level security;
revoke all on public.satranc_ogretmen_salon from public, anon, authenticated;

update public.sistem_modulleri set aciklama = 'Aynı sınıftan iki öğrenci ya da öğretmen ile öğrencisi kendi ekranlarından satranç oynar; öğretmen izler.' where kod = 'satranc';

-- ================================================================ 2. ORTAK YARDIMCILAR (dışarı kapalı). p_ben: öğrencinin ya da öğretmenin kimliği
create or replace function public.satranc_taraf(g public.satranc_oyunlari, p_ben uuid)   -- 'w', 'b' ya da oyuncu değilse boş
returns text language sql immutable set search_path = public as $$
  select case when g.beyaz_id = p_ben then 'w' when g.siyah_id = p_ben then 'b'
    when g.ogretmen_id = p_ben then case when g.beyaz_id is null then 'w' else 'b' end end
$$;

create or replace function public.satranc_rakip(g public.satranc_oyunlari, p_ben uuid)
returns uuid language sql immutable set search_path = public as $$
  select case public.satranc_taraf(g, p_ben) when 'w' then coalesce(g.siyah_id, g.ogretmen_id) when 'b' then coalesce(g.beyaz_id, g.ogretmen_id) end
$$;

create or replace function public.satranc_ogretmen_adi(p_kisi uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(btrim(ad_soyad), ''), 'Öğretmen') from public.profiller where id = p_kisi
$$;

create or replace function public.satranc_ogretmen()   -- girişli, onaylı personel
returns uuid language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  if not public.modul_acik('satranc') then raise exception 'Satranç şu an kapalı.'; end if;
  return auth.uid();
end $$;

create or replace function public.satranc_ogretmen_burada(p_kisi uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.satranc_ogretmen_salon as s (ogretmen_id, son) values (p_kisi, now())
  on conflict (ogretmen_id) do update set son = now() where s.son < now() - interval '8 seconds'
$$;

create or replace function public.satranc_son_gorulme(p_kisi uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  select greatest((select son from public.satranc_salon where ogrenci_id = p_kisi), (select son from public.satranc_ogretmen_salon where ogretmen_id = p_kisi))
$$;

create or replace function public.satranc_burada_mi(p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.satranc_son_gorulme(p_ogr) > now() - interval '30 seconds', false)
$$;

create or replace function public.satranc_oyunu(p_ogr uuid)   -- süren oyunu
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.satranc_oyunlari where durum = 'oyun' and (beyaz_id = p_ogr or siyah_id = p_ogr or ogretmen_id = p_ogr) and guncelleme > now() - interval '45 minutes'
   order by guncelleme desc limit 1
$$;

create or replace function public.satranc_json(g public.satranc_oyunlari, p_ben uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'durum', g.durum, 'tahta', g.tahta, 'sira', g.sira, 'rok', g.rok, 'gecerken', g.gecerken,
    'hamleler', to_jsonb(g.hamleler), 'surum', g.surum, 'sonuc', g.sonuc, 'sebep', g.sebep,
    'teklif', case when g.teklif is null then null when g.teklif = p_ben then 'benden' when p_ben is null then 'var' else 'bana' end,
    'renk', public.satranc_taraf(g, p_ben),
    'ogretmen', public.satranc_taraf(g, g.ogretmen_id),
    'beyaz', case when g.beyaz_id is null then public.satranc_ogretmen_adi(g.ogretmen_id) else (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.beyaz_id) end,
    'siyah', case when g.siyah_id is null then public.satranc_ogretmen_adi(g.ogretmen_id) else (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.siyah_id) end)
$$;

-- ================================================================ 3. OYUN: öğrenci ve öğretmen aynı işlevlerden geçer (dışarı kapalı)
-- Oyunun hali; p_surum değişmediyse yalnız rakibin sayfada olup olmadığı döner
create or replace function public.satranc_hal(p_ben uuid, p_oyun uuid, p_surum int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.satranc_oyunlari; v_b boolean;
begin
  select * into g from public.satranc_oyunlari x where x.id = p_oyun and x.durum <> 'davet' and public.satranc_taraf(x, p_ben) is not null;
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  if g.ogretmen_id = p_ben then perform public.satranc_ogretmen_burada(p_ben); else perform public.satranc_buradayim(p_ben); end if;
  v_b := public.satranc_burada_mi(public.satranc_rakip(g, p_ben));
  if g.surum = p_surum then return jsonb_build_object('surum', g.surum, 'rakip_burada', v_b); end if;
  return public.satranc_json(g, p_ben) || jsonb_build_object('rakip_burada', v_b);
end $$;

create or replace function public.satranc_hamle_isle(p_ben uuid, p_oyun uuid, p_surum int, p_hamle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.satranc_oyunlari;
begin
  select * into g from public.satranc_oyunlari x where x.id = p_oyun and public.satranc_taraf(x, p_ben) is not null for update;
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  if g.durum <> 'oyun' then raise exception 'Bu oyun bitti.'; end if;
  if g.sira <> public.satranc_taraf(g, p_ben) then raise exception 'Sıra rakibinde.'; end if;
  if g.surum is distinct from p_surum then raise exception 'Tahta değişti, yeniden dene.'; end if;
  g := public.satranc_oyna(g, p_hamle);
  update public.satranc_oyunlari set durum = g.durum, tahta = g.tahta, sira = g.sira, rok = g.rok, gecerken = g.gecerken, yarim = g.yarim,
    hamleler = g.hamleler, gecmis = g.gecmis, surum = g.surum, sonuc = g.sonuc, sebep = g.sebep, teklif = g.teklif, guncelleme = g.guncelleme
   where id = g.id;
  return public.satranc_json(g, p_ben);
end $$;

-- cekil: teslim ol · teklif / kabul / ret: beraberlik · birak: rakip sayfada değilse oyunu yarıda bitir
create or replace function public.satranc_islem_isle(p_ben uuid, p_oyun uuid, p_islem text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.satranc_oyunlari; v_diger uuid;
begin
  select * into g from public.satranc_oyunlari x where x.id = p_oyun and public.satranc_taraf(x, p_ben) is not null for update;
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  if g.durum <> 'oyun' then raise exception 'Bu oyun bitti.'; end if;
  v_diger := public.satranc_rakip(g, p_ben);
  if p_islem = 'cekil' then g.durum := 'bitti'; g.sonuc := case public.satranc_taraf(g, p_ben) when 'w' then 'b' else 'w' end; g.sebep := 'teslim';
  elsif p_islem = 'teklif' then g.teklif := case when g.teklif = v_diger then null else p_ben end;
    if g.teklif is null then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'anlasma'; end if;
  elsif p_islem = 'kabul' and g.teklif = v_diger then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'anlasma'; g.teklif := null;
  elsif p_islem = 'ret' and g.teklif = v_diger then g.teklif := null;
  elsif p_islem = 'birak' then
    if public.satranc_son_gorulme(v_diger) > now() - interval '90 seconds' then
      raise exception 'Rakibin az önce buradaydı. Biraz bekle ya da teslim ol.'; end if;
    g.durum := 'bitti'; g.sonuc := 'yarida'; g.sebep := 'ayrildi';
  else raise exception 'Bu işlem şu an yapılamaz.'; end if;
  g.surum := g.surum + 1;
  update public.satranc_oyunlari set durum = g.durum, sonuc = g.sonuc, sebep = g.sebep, teklif = g.teklif, surum = g.surum, guncelleme = now() where id = g.id;
  return public.satranc_json(g, p_ben);
end $$;

-- ================================================================ 4. ÖĞRENCİ (jetonla)
create or replace function public.ogr_satranc_bak(p_token text, p_oyun uuid, p_surum int default -1)
returns jsonb language sql security definer set search_path = public as $$ select public.satranc_hal(public.satranc_ogrenci(p_token), p_oyun, p_surum) $$;

create or replace function public.ogr_satranc_hamle(p_token text, p_oyun uuid, p_surum int, p_hamle text)
returns jsonb language sql security definer set search_path = public as $$ select public.satranc_hamle_isle(public.satranc_ogrenci(p_token), p_oyun, p_surum, p_hamle) $$;

create or replace function public.ogr_satranc_islem(p_token text, p_oyun uuid, p_islem text)
returns jsonb language sql security definer set search_path = public as $$ select public.satranc_islem_isle(public.satranc_ogrenci(p_token), p_oyun, p_islem) $$;

-- Salon: sınıf arkadaşları, çağrılar, süren oyun; 'ogretmen': öğretmeninin bekleyen çağrısı
create or replace function public.ogr_satranc_salon(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token);
begin
  perform public.satranc_buradayim(v_ogr);
  return jsonb_build_object('oyun', public.satranc_oyunu(v_ogr),
    'ogretmen', (select jsonb_build_object('davet', g.id, 'ad', public.satranc_ogretmen_adi(g.ogretmen_id)) from public.satranc_oyunlari g
      where g.durum = 'davet' and g.ogretmen_id is not null and v_ogr in (g.beyaz_id, g.siyah_id) and g.olusturma > now() - interval '5 minutes'
      order by g.olusturma desc limit 1),
    'arkadaslar', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ad', public.ogrenci_adi(b),
        'burada', public.satranc_burada_mi(b.id), 'sitede', public.cevrimici_mi(b.id), 'oyunda', public.satranc_oyunu(b.id) is not null,
        'davet', d.id, 'davet_benden', d.davet_eden = v_ogr) order by public.ogrenci_adi(b))
      from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
      left join lateral (select x.id, x.davet_eden from public.satranc_oyunlari x
         where x.durum = 'davet' and x.olusturma > now() - interval '5 minutes'
           and ((x.beyaz_id = v_ogr and x.siyah_id = b.id) or (x.beyaz_id = b.id and x.siyah_id = v_ogr)) limit 1) d on true
     where a.id = v_ogr), '[]'::jsonb));
end $$;

-- Çağrılan: kabul ya da ret. Çağıran: p_kabul=false ile vazgeçer. Kilit sırası hep aynıdır: şube, sonra öğretmen, sonra satır.
create or replace function public.ogr_satranc_yanit(p_token text, p_oyun uuid, p_kabul boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); g public.satranc_oyunlari; v_sube uuid; v_ogt uuid; v_diger uuid;
begin
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  perform pg_advisory_xact_lock(hashtextextended('satranc' || v_sube::text, 0));
  select ogretmen_id into v_ogt from public.satranc_oyunlari where id = p_oyun;
  if v_ogt is not null then perform pg_advisory_xact_lock(hashtextextended('satranc' || v_ogt::text, 0)); end if;
  select * into g from public.satranc_oyunlari where id = p_oyun and v_ogr in (beyaz_id, siyah_id) and durum = 'davet' for update;
  if g.id is null then
    if not coalesce(p_kabul, false) then return jsonb_build_object('oyun', null); end if;
    raise exception 'Bu çağrı artık geçerli değil.';
  end if;
  if not coalesce(p_kabul, false) then
    delete from public.satranc_oyunlari where id = g.id; return jsonb_build_object('oyun', null);
  end if;
  if g.davet_eden = v_ogr then raise exception 'Arkadaşının kabul etmesini bekle.'; end if;
  v_diger := g.davet_eden;
  if g.olusturma < now() - interval '5 minutes'
     or (g.ogretmen_id is null and not public.arkadas_mi(v_ogr, v_diger))
     or (g.ogretmen_id is not null and not exists (select 1 from public.subeler s join public.profiller p on p.id = s.ogretmen_id
           where s.id = v_sube and s.ogretmen_id = g.ogretmen_id and p.durum = 'aktif')) then
    raise exception 'Bu çağrı artık geçerli değil.'; end if;
  if public.satranc_oyunu(v_ogr) is not null then raise exception 'Önce süren oyununu bitir.'; end if;
  if public.satranc_oyunu(v_diger) is not null then raise exception 'Seni çağıran başka bir oyuna başlamış.'; end if;
  update public.satranc_oyunlari set durum = 'oyun', guncelleme = now(), surum = 1 where id = g.id;
  delete from public.satranc_oyunlari where durum = 'davet' and (beyaz_id in (v_ogr, v_diger) or siyah_id in (v_ogr, v_diger) or ogretmen_id = v_diger);
  return jsonb_build_object('oyun', g.id);
end $$;

-- ================================================================ 5. ÖĞRETMEN: kendi öğrencisiyle oynar
-- Salon: kendi şubelerinde şu an sitede olan öğrenciler, süren oyunu; 'sitede_yok': o an sitede olmayanların sayısı
create or replace function public.ogt_satranc_salon()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ben uuid := public.satranc_ogretmen(); v_oyun uuid := public.satranc_oyunu(v_ben);
begin
  perform public.satranc_ogretmen_burada(v_ben);
  return (with o as (
    select b.id, public.ogrenci_adi(b) ad, s.ad sube, public.satranc_burada_mi(b.id) burada, public.cevrimici_mi(b.id) sitede,
        (select x.id from public.satranc_oyunlari x where x.durum = 'davet' and x.davet_eden = v_ben and b.id in (x.beyaz_id, x.siyah_id)
            and x.olusturma > now() - interval '5 minutes' limit 1) davet
      from public.subeler s join public.ogrenciler b on b.sube_id = s.id and b.aktif where s.ogretmen_id = v_ben)
    select jsonb_build_object('oyun', v_oyun,
      'rakip', (select coalesce(public.ogrenci_adi(b), '') from public.satranc_oyunlari g join public.ogrenciler b on b.id in (g.beyaz_id, g.siyah_id) where g.id = v_oyun),
      'sitede_yok', count(*) filter (where not (burada or sitede or davet is not null)),
      'ogrenciler', coalesce(jsonb_agg(jsonb_build_object('id', id, 'ad', ad, 'sube', sube, 'burada', burada, 'sitede', sitede,
          'oyunda', public.satranc_oyunu(id) is not null, 'davet', davet) order by ad) filter (where burada or sitede or davet is not null), '[]'::jsonb)) from o);
end $$;

create or replace function public.ogt_satranc_davet(p_ogrenci uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ben uuid := public.satranc_ogretmen(); v_sube uuid; v_id uuid; v_beyaz boolean := random() < 0.5;
begin
  select o.sube_id into v_sube from public.ogrenciler o join public.subeler s on s.id = o.sube_id where o.id = p_ogrenci and o.aktif and s.ogretmen_id = v_ben;
  if v_sube is null then raise exception 'Yalnız kendi öğrencinle oynayabilirsin.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('satranc' || v_sube::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('satranc' || v_ben::text, 0));
  if public.satranc_oyunu(v_ben) is not null then raise exception 'Önce süren oyununu bitir.'; end if;
  if public.satranc_oyunu(p_ogrenci) is not null then raise exception 'Öğrencin şu an başka bir oyunda.'; end if;
  delete from public.satranc_oyunlari where durum = 'davet' and (davet_eden = v_ben or (sube_id = v_sube and olusturma < now() - interval '5 minutes'));
  update public.satranc_oyunlari set durum = 'bitti', sonuc = 'yarida', sebep = 'sure', surum = surum + 1
   where durum = 'oyun' and (sube_id = v_sube or ogretmen_id = v_ben) and guncelleme < now() - interval '45 minutes';
  insert into public.satranc_oyunlari (sube_id, beyaz_id, siyah_id, ogretmen_id, davet_eden)
  values (v_sube, case when v_beyaz then null else p_ogrenci end, case when v_beyaz then p_ogrenci end, v_ben, v_ben)
  returning id into v_id;
  return jsonb_build_object('davet', v_id);
end $$;

create or replace function public.ogt_satranc_vazgec(p_oyun uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ben uuid := public.satranc_ogretmen();
begin
  delete from public.satranc_oyunlari where id = p_oyun and durum = 'davet' and ogretmen_id = v_ben;
  return jsonb_build_object('oyun', public.satranc_oyunu(v_ben));
end $$;

create or replace function public.ogt_satranc_hamle(p_oyun uuid, p_surum int, p_hamle text)
returns jsonb language sql security definer set search_path = public as $$ select public.satranc_hamle_isle(public.satranc_ogretmen(), p_oyun, p_surum, p_hamle) $$;

create or replace function public.ogt_satranc_islem(p_oyun uuid, p_islem text)
returns jsonb language sql security definer set search_path = public as $$ select public.satranc_islem_isle(public.satranc_ogretmen(), p_oyun, p_islem) $$;

-- ================================================================ 6. İZLEME (öğretmenli oyunlar da listede)
create or replace function public.ogt_satranc()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  return jsonb_build_object('kapali', not public.modul_acik('satranc'), 'oyunlar', coalesce((select jsonb_agg(x order by (x->>'suruyor') desc, x->>'zaman' desc) from (
    select jsonb_build_object('id', g.id, 'sube', s.ad, 'ders', d.ad, 'suruyor', g.durum = 'oyun' and g.guncelleme > now() - interval '45 minutes',
        'benim', coalesce(g.ogretmen_id = auth.uid(), false), 'sonuc', g.sonuc, 'sebep', g.sebep, 'hamle', cardinality(g.hamleler), 'zaman', g.guncelleme,
        'beyaz', case when g.beyaz_id is null then public.satranc_ogretmen_adi(g.ogretmen_id) else public.ogrenci_adi(b) end,
        'siyah', case when g.siyah_id is null then public.satranc_ogretmen_adi(g.ogretmen_id) else public.ogrenci_adi(k) end) x
      from public.satranc_oyunlari g join public.subeler s on s.id = g.sube_id left join public.dersler d on d.id = s.ders_id
      left join public.ogrenciler b on b.id = g.beyaz_id left join public.ogrenciler k on k.id = g.siyah_id
     where g.durum <> 'davet' and g.guncelleme > now() - interval '1 day' and public.subeyi_gorur_mu(s.id)
     order by g.guncelleme desc limit 60) q), '[]'::jsonb));
end $$;

-- Kendi oyunuysa oyuncu olarak (renk, rakibin sayfada olup olmadığı), değilse izleyici olarak
create or replace function public.ogt_satranc_bak(p_oyun uuid, p_surum int default -1)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare g public.satranc_oyunlari;
begin
  select * into g from public.satranc_oyunlari where id = p_oyun and durum <> 'davet';
  if g.id is null or not public.aktif_mi() or not (coalesce(g.ogretmen_id = auth.uid(), false) or public.subeyi_gorur_mu(g.sube_id)) then raise exception 'Oyun bulunamadı.'; end if;
  if g.ogretmen_id = auth.uid() then return public.satranc_hal(auth.uid(), p_oyun, p_surum); end if;
  if g.surum = p_surum then return jsonb_build_object('surum', g.surum); end if;
  return public.satranc_json(g, null);
end $$;

-- ================================================================ 7. NABIZ: öğretmenin çağrısı da bütün sayfalarda duyulur
create or replace function public.ogr_nabiz(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then return jsonb_build_object('ok', false); end if;
  insert into public.ogrenci_nabiz (ogrenci_id, son) values (v_ogr, now())
  on conflict (ogrenci_id) do update set son = now();
  return jsonb_build_object('ok', true, 'satranc', case when public.modul_acik('satranc') then (
    select case when g.ogretmen_id is not null then 'Öğretmenin ' || public.satranc_ogretmen_adi(g.ogretmen_id)
        else (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.davet_eden) end
      from public.satranc_oyunlari g
     where g.durum = 'davet' and g.davet_eden <> v_ogr and v_ogr in (g.beyaz_id, g.siyah_id) and g.olusturma > now() - interval '5 minutes'
     order by g.ogretmen_id is null, g.olusturma desc limit 1) end);
end $$;

-- ================================================================ YETKİLER
revoke all on function public.satranc_taraf(public.satranc_oyunlari, uuid), public.satranc_rakip(public.satranc_oyunlari, uuid), public.satranc_ogretmen_adi(uuid),
  public.satranc_ogretmen(), public.satranc_ogretmen_burada(uuid), public.satranc_son_gorulme(uuid), public.satranc_burada_mi(uuid), public.satranc_oyunu(uuid),
  public.satranc_json(public.satranc_oyunlari, uuid), public.satranc_hal(uuid, uuid, int), public.satranc_hamle_isle(uuid, uuid, int, text),
  public.satranc_islem_isle(uuid, uuid, text),
  public.ogt_satranc_salon(), public.ogt_satranc_davet(uuid), public.ogt_satranc_vazgec(uuid), public.ogt_satranc_hamle(uuid, int, text),
  public.ogt_satranc_islem(uuid, text), public.ogt_satranc(), public.ogt_satranc_bak(uuid, int) from public, anon, authenticated;
grant execute on function public.ogt_satranc_salon(), public.ogt_satranc_davet(uuid), public.ogt_satranc_vazgec(uuid), public.ogt_satranc_hamle(uuid, int, text),
  public.ogt_satranc_islem(uuid, text), public.ogt_satranc(), public.ogt_satranc_bak(uuid, int) to authenticated;

commit;
