-- Ders Atölyesi · 49: Satranç (aynı sınıftan iki öğrenci, kendi ekranlarından canlı oynar)
-- Fettah'ın isteği (2026-12-24): "aynı anda iki kişi aynı sınıfta satranç oynasın".
-- Kural:
--   * Öğrenci yalnız kendi sınıfındaki (şubesindeki) arkadaşını oyuna çağırır; arkadaşı kabul edince oyun başlar.
--   * Bir öğrencinin aynı anda tek oyunu olur. Çağrı 5 dakika geçerlidir. 45 dakika hamlesiz kalan oyun yarıda bitmiş sayılır.
--   * Hamleyi sunucu denetler: sıra, taşın gidişi, şah altında kalma, rok, geçerken alma, terfi; mat, pat ve beraberliği
--     da sunucu bulur. Tarayıcıdan gelen tahta ya da sonuç kabul edilmez.
--   * Yazışma yoktur. Sıralama ve puan yoktur; not yerine geçmez.
--   * Şubeyi gören personel sınıfının oyunlarını izler, oynayamaz.
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC): satranc_oyunlari, satranc_salon.
-- Değişen: ogr_nabiz yanıtına 'satranc' (bekleyen çağrıyı yapanın adı) eklendi. Modül: satranc.
-- Tahta: 64 harf, a8'den h1'e; BÜYÜK beyaz, küçük siyah (P N B R Q K), boş kare nokta. Kare numarası 0-63.
-- js/satranc.js'teki daSatranc motoru aynı kuralı uygular; ikisi birlikte değişir. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('satranc', 'Satranç', 'Aynı sınıftan iki öğrenci kendi ekranlarından satranç oynar; öğretmen izler.', 'ogretmen', null, 86, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.satranc_oyunlari (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  beyaz_id    uuid not null references public.ogrenciler(id) on delete cascade,
  siyah_id    uuid not null references public.ogrenciler(id) on delete cascade,
  davet_eden  uuid not null references public.ogrenciler(id) on delete cascade,
  durum       text not null default 'davet' check (durum in ('davet', 'oyun', 'bitti')),
  tahta       text not null default 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR' check (char_length(tahta) = 64),
  sira        text not null default 'w' check (sira in ('w', 'b')),
  rok         text not null default 'KQkq',
  gecerken    smallint,
  yarim       smallint not null default 0,          -- piyon oynamadan ve taş alınmadan geçen yarım hamle
  hamleler    text[] not null default '{}',         -- e2e4, e7e8q
  gecmis      text[] not null default '{}',         -- konum tekrarı için
  surum       int not null default 0,
  sonuc       text check (sonuc in ('w', 'b', 'berabere', 'yarida')),
  sebep       text,
  teklif      uuid,                                 -- berabere teklif eden
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now(),
  check (beyaz_id <> siyah_id)
);
create index if not exists satranc_beyaz_idx on public.satranc_oyunlari (beyaz_id) where durum <> 'bitti';
create index if not exists satranc_siyah_idx on public.satranc_oyunlari (siyah_id) where durum <> 'bitti';
create index if not exists satranc_sube_idx on public.satranc_oyunlari (sube_id, guncelleme desc);
create index if not exists satranc_davet_eden_idx on public.satranc_oyunlari (davet_eden);

create table if not exists public.satranc_salon (    -- satranç sayfası açık olanlar
  ogrenci_id uuid primary key references public.ogrenciler(id) on delete cascade,
  son        timestamptz not null default now()
);
alter table public.satranc_oyunlari enable row level security;
alter table public.satranc_salon    enable row level security;
revoke all on public.satranc_oyunlari, public.satranc_salon from public, anon, authenticated;

-- ================================================================ 2. KURALLAR (dışarı kapalı)
-- p_kare karesine p_renk ('w'/'b') saldırıyor mu
create or replace function public.satranc_saldiri(t text, p_kare int, p_renk text)
returns boolean language plpgsql immutable set search_path = public as $$
declare s int := p_kare / 8; k int := p_kare % 8; y int; x int; i int; c text; w boolean := p_renk = 'w';
  ds int[] := array[-1,-1,1,1,-1,1,0,0]; dk int[] := array[-1,1,-1,1,0,0,-1,1];
  as_ int[] := array[-2,-2,-1,-1,1,1,2,2]; ak int[] := array[-1,1,-2,2,-2,2,-1,1];
begin
  -- piyon: beyaz piyon yukarı (satır azalır) vurur
  y := s + case when w then 1 else -1 end;
  if y between 0 and 7 then
    if k > 0 and substr(t, y * 8 + k, 1) = (case when w then 'P' else 'p' end) then return true; end if;
    if k < 7 and substr(t, y * 8 + k + 2, 1) = (case when w then 'P' else 'p' end) then return true; end if;
  end if;
  for i in 1..8 loop
    y := s + as_[i]; x := k + ak[i];
    if y between 0 and 7 and x between 0 and 7 and substr(t, y * 8 + x + 1, 1) = (case when w then 'N' else 'n' end) then return true; end if;
  end loop;
  for i in 1..8 loop
    y := s + ds[i]; x := k + dk[i];
    if y between 0 and 7 and x between 0 and 7 and substr(t, y * 8 + x + 1, 1) = (case when w then 'K' else 'k' end) then return true; end if;
    while y between 0 and 7 and x between 0 and 7 loop
      c := substr(t, y * 8 + x + 1, 1);
      if c <> '.' then
        if upper(c) = any (array['Q', (case when i <= 4 then 'B' else 'R' end)]) and (c = upper(c)) = w then return true; end if;
        exit;
      end if;
      y := y + ds[i]; x := x + dk[i];
    end loop;
  end loop;
  return false;
end $$;

create or replace function public.satranc_sahta(t text, p_renk text)   -- p_renk'in şahı tehdit altında mı
returns boolean language sql immutable set search_path = public as $$
  select public.satranc_saldiri(t, strpos(t, case when p_renk = 'w' then 'K' else 'k' end) - 1, case when p_renk = 'w' then 'b' else 'w' end)
$$;

-- Hamleden sonraki tahta (kuralı denetlemez)
create or replace function public.satranc_uygula(t text, f int, h int, p_terfi text)
returns text language plpgsql immutable set search_path = public as $$
declare c text := substr(t, f + 1, 1); v text;
begin
  v := overlay(overlay(t placing '.' from f + 1 for 1) placing c from h + 1 for 1);
  if upper(c) = 'P' then
    if f % 8 <> h % 8 and substr(t, h + 1, 1) = '.' then v := overlay(v placing '.' from (f / 8) * 8 + h % 8 + 1 for 1); end if;
    if h / 8 in (0, 7) then v := overlay(v placing case when c = 'P' then upper(coalesce(p_terfi, 'q')) else lower(coalesce(p_terfi, 'q')) end from h + 1 for 1); end if;
  elsif upper(c) = 'K' and abs(f - h) = 2 then
    if h > f then v := overlay(overlay(v placing '.' from f + 4 for 1) placing substr(t, f + 4, 1) from f + 2 for 1);
    else v := overlay(overlay(v placing '.' from f - 3 for 1) placing substr(t, f - 3, 1) from f for 1); end if;
  end if;
  return v;
end $$;

-- f → h bu renk için kurallı mı (şahını tehdit altında bırakmak dahil)
create or replace function public.satranc_yasal(t text, p_sira text, p_rok text, p_gec int, f int, h int)
returns boolean language plpgsql immutable set search_path = public as $$
declare c text := substr(t, f + 1, 1); d text := substr(t, h + 1, 1); p text := upper(substr(t, f + 1, 1));
  w boolean := p_sira = 'w'; ds int := h / 8 - f / 8; dk int := h % 8 - f % 8; yon int; bas int; i int; adim int; dus text := case when p_sira = 'w' then 'b' else 'w' end;
begin
  if f = h or c = '.' or (c = p) <> w then return false; end if;
  if d <> '.' and (d = upper(d)) = w then return false; end if;
  if p = 'P' then
    yon := case when w then -1 else 1 end; bas := case when w then 6 else 1 end;
    if dk = 0 then
      if d <> '.' then return false; end if;
      if ds <> yon and not (ds = 2 * yon and f / 8 = bas and substr(t, f + 8 * yon + 1, 1) = '.') then return false; end if;
    elsif abs(dk) <> 1 or ds <> yon or (d = '.' and h is distinct from p_gec) then return false; end if;
  elsif p = 'N' then
    if abs(ds * dk) <> 2 then return false; end if;
  elsif p = 'K' then
    if ds = 0 and abs(dk) = 2 then
      if strpos(p_rok, case when dk > 0 then case when w then 'K' else 'k' end else case when w then 'Q' else 'q' end end) = 0 then return false; end if;
      if dk > 0 then if substr(t, f + 2, 2) <> '..' then return false; end if;
      elsif substr(t, f - 2, 3) <> '...' then return false; end if;
      return not (public.satranc_saldiri(t, f, dus) or public.satranc_saldiri(t, f + sign(dk)::int, dus) or public.satranc_saldiri(t, h, dus));
    end if;
    if abs(ds) > 1 or abs(dk) > 1 then return false; end if;
  else
    if ds = 0 or dk = 0 then if p = 'B' then return false; end if;
    elsif abs(ds) = abs(dk) then if p = 'R' then return false; end if;
    else return false; end if;
    adim := sign(ds)::int * 8 + sign(dk)::int; i := f + adim;
    while i <> h loop
      if substr(t, i + 1, 1) <> '.' then return false; end if;
      i := i + adim;
    end loop;
  end if;
  return not public.satranc_sahta(public.satranc_uygula(t, f, h, 'q'), p_sira);
end $$;

create or replace function public.satranc_hamle_var(t text, p_sira text, p_rok text, p_gec int)
returns boolean language plpgsql immutable set search_path = public as $$
declare f int; h int; c text;
begin
  for f in 0..63 loop
    c := substr(t, f + 1, 1);
    if c <> '.' and (c = upper(c)) = (p_sira = 'w') then
      for h in 0..63 loop
        if public.satranc_yasal(t, p_sira, p_rok, p_gec, f, h) then return true; end if;
      end loop;
    end if;
  end loop;
  return false;
end $$;

-- Mat edecek taş kalmadı: yalnız şahlar, şah+at, şah+fil ya da hepsi aynı renk karedeki filler
create or replace function public.satranc_yetersiz(t text)
returns boolean language plpgsql immutable set search_path = public as $$
declare v text := upper(translate(t, '.Kk', '')); i int; r int := -1;
begin
  if v in ('', 'N', 'B') then return true; end if;
  if v ~ '[^B]' then return false; end if;
  for i in 0..63 loop
    if upper(substr(t, i + 1, 1)) = 'B' then
      if r >= 0 and r <> (i / 8 + i % 8) % 2 then return false; end if;
      r := (i / 8 + i % 8) % 2;
    end if;
  end loop;
  return true;
end $$;

create or replace function public.satranc_kare(p text)   -- 'e2' → 52
returns int language sql immutable set search_path = public as $$ select (8 - substr(p, 2, 1)::int) * 8 + ascii(p) - 97 $$;

create or replace function public.satranc_oyna(g public.satranc_oyunlari, p_hamle text)
returns public.satranc_oyunlari language plpgsql stable set search_path = public as $$
declare f int; h int; c text; v_alma boolean; v_konum text; v_diger text; e int;
begin
  if p_hamle is null or p_hamle !~ '^[a-h][1-8][a-h][1-8][qrbn]?$' then raise exception 'Hamle okunamadı.'; end if;
  f := public.satranc_kare(substr(p_hamle, 1, 2)); h := public.satranc_kare(substr(p_hamle, 3, 2));
  c := substr(g.tahta, f + 1, 1);
  if not public.satranc_yasal(g.tahta, g.sira, g.rok, g.gecerken, f, h) then raise exception 'Bu hamle kurala uymuyor.'; end if;
  if (upper(c) = 'P' and h / 8 in (0, 7)) <> (char_length(p_hamle) = 5) then raise exception 'Piyon son sıraya gelince yeni taşını seç.'; end if;
  v_alma := substr(g.tahta, h + 1, 1) <> '.'; v_diger := case when g.sira = 'w' then 'b' else 'w' end;
  if g.gecmis = '{}' then g.gecmis := array[g.tahta || g.sira || g.rok || coalesce(g.gecerken::text, '-')]; end if;
  g.tahta := public.satranc_uygula(g.tahta, f, h, substr(p_hamle, 5, 1));
  if c = 'K' then g.rok := translate(g.rok, 'KQ', ''); elsif c = 'k' then g.rok := translate(g.rok, 'kq', ''); end if;
  if 63 in (f, h) then g.rok := replace(g.rok, 'K', ''); end if;
  if 56 in (f, h) then g.rok := replace(g.rok, 'Q', ''); end if;
  if 7 in (f, h) then g.rok := replace(g.rok, 'k', ''); end if;
  if 0 in (f, h) then g.rok := replace(g.rok, 'q', ''); end if;
  g.gecerken := null;
  if upper(c) = 'P' and abs(f - h) = 16 then   -- yalnız yanında rakip piyon varsa
    e := case when c = 'P' then ascii('p') else ascii('P') end;
    if (h % 8 > 0 and ascii(substr(g.tahta, h, 1)) = e) or (h % 8 < 7 and ascii(substr(g.tahta, h + 2, 1)) = e) then g.gecerken := (f + h) / 2; end if;
  end if;
  g.yarim := case when upper(c) = 'P' or v_alma then 0 else g.yarim + 1 end;
  g.sira := v_diger; g.hamleler := g.hamleler || p_hamle; g.surum := g.surum + 1; g.teklif := null; g.guncelleme := now();
  v_konum := g.tahta || g.sira || g.rok || coalesce(g.gecerken::text, '-');
  g.gecmis := case when g.yarim = 0 then array[v_konum] else g.gecmis || v_konum end;
  if not public.satranc_hamle_var(g.tahta, g.sira, g.rok, g.gecerken) then
    g.durum := 'bitti';
    if public.satranc_sahta(g.tahta, g.sira) then g.sonuc := case when v_diger = 'w' then 'b' else 'w' end; g.sebep := 'mat';
    else g.sonuc := 'berabere'; g.sebep := 'pat'; end if;
  elsif public.satranc_yetersiz(g.tahta) then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'tas';
  elsif cardinality(array_positions(g.gecmis, v_konum)) >= 3 then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'tekrar';
  elsif g.yarim >= 100 or cardinality(g.hamleler) >= 600 then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'elli'; end if;
  return g;
end $$;

-- ================================================================ 3. ORTAK YARDIMCILAR (dışarı kapalı)
create or replace function public.satranc_ogrenci(p_token text)
returns uuid language plpgsql stable security definer set search_path = public as $$
declare v uuid := public.ogr_token_bul(p_token);
begin
  if v is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('satranc') then raise exception 'Satranç şu an kapalı.'; end if;
  return v;
end $$;

create or replace function public.satranc_buradayim(p_ogr uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.satranc_salon as s (ogrenci_id, son) values (p_ogr, now())
  on conflict (ogrenci_id) do update set son = now() where s.son < now() - interval '8 seconds'
$$;

create or replace function public.satranc_burada_mi(p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.satranc_salon where ogrenci_id = p_ogr and son > now() - interval '30 seconds')
$$;

create or replace function public.satranc_oyunu(p_ogr uuid)   -- süren oyunu
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.satranc_oyunlari where durum = 'oyun' and (beyaz_id = p_ogr or siyah_id = p_ogr) and guncelleme > now() - interval '45 minutes'
   order by guncelleme desc limit 1
$$;

create or replace function public.satranc_json(g public.satranc_oyunlari, p_ben uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'durum', g.durum, 'tahta', g.tahta, 'sira', g.sira, 'rok', g.rok, 'gecerken', g.gecerken,
    'hamleler', to_jsonb(g.hamleler), 'surum', g.surum, 'sonuc', g.sonuc, 'sebep', g.sebep,
    'teklif', case when g.teklif is null then null when g.teklif = p_ben then 'benden' when p_ben is null then 'var' else 'bana' end,
    'renk', case when g.beyaz_id = p_ben then 'w' when g.siyah_id = p_ben then 'b' end,
    'beyaz', (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.beyaz_id),
    'siyah', (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.siyah_id))
$$;

-- ================================================================ 4. ÖĞRENCİ (jetonla)
-- Salon: sınıf arkadaşları, çağrılar, süren oyun
create or replace function public.ogr_satranc_salon(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token);
begin
  perform public.satranc_buradayim(v_ogr);
  return jsonb_build_object('oyun', public.satranc_oyunu(v_ogr),
    'arkadaslar', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ad', public.ogrenci_adi(b),
        'burada', public.satranc_burada_mi(b.id), 'sitede', public.cevrimici_mi(b.id), 'oyunda', public.satranc_oyunu(b.id) is not null,
        'davet', d.id, 'davet_benden', d.davet_eden = v_ogr) order by public.ogrenci_adi(b))
      from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
      left join lateral (select x.id, x.davet_eden from public.satranc_oyunlari x
         where x.durum = 'davet' and x.olusturma > now() - interval '5 minutes'
           and ((x.beyaz_id = v_ogr and x.siyah_id = b.id) or (x.beyaz_id = b.id and x.siyah_id = v_ogr)) limit 1) d on true
     where a.id = v_ogr), '[]'::jsonb));
end $$;

create or replace function public.ogr_satranc_davet(p_token text, p_arkadas uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); v_sube uuid; v_id uuid; v_ben_beyaz boolean := random() < 0.5;
begin
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşınla oynayabilirsin.'; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  perform pg_advisory_xact_lock(hashtextextended('satranc' || v_sube::text, 0));
  if public.satranc_oyunu(v_ogr) is not null then raise exception 'Önce süren oyununu bitir.'; end if;
  if public.satranc_oyunu(p_arkadas) is not null then raise exception 'Arkadaşın şu an başka bir oyunda.'; end if;
  -- o da beni çağırdıysa oyun hemen başlar
  select id into v_id from public.satranc_oyunlari where durum = 'davet' and davet_eden = p_arkadas and v_ogr in (beyaz_id, siyah_id)
     and olusturma > now() - interval '5 minutes' limit 1;
  if v_id is not null then return public.ogr_satranc_yanit(p_token, v_id, true); end if;
  if (select count(*) from public.satranc_oyunlari where davet_eden = v_ogr and olusturma > now() - interval '1 day') >= 60 then
    raise exception 'Bugün çok oyun açtın. Yarın yine oyna.'; end if;
  delete from public.satranc_oyunlari where durum = 'davet' and (davet_eden = v_ogr or (sube_id = v_sube and olusturma < now() - interval '5 minutes'));
  update public.satranc_oyunlari set durum = 'bitti', sonuc = 'yarida', sebep = 'sure', surum = surum + 1
   where durum = 'oyun' and sube_id = v_sube and guncelleme < now() - interval '45 minutes';
  insert into public.satranc_oyunlari (sube_id, beyaz_id, siyah_id, davet_eden)
  values (v_sube, case when v_ben_beyaz then v_ogr else p_arkadas end, case when v_ben_beyaz then p_arkadas else v_ogr end, v_ogr)
  returning id into v_id;
  return jsonb_build_object('davet', v_id);
end $$;

-- Çağrılan: kabul ya da ret. Çağıran: p_kabul=false ile vazgeçer.
create or replace function public.ogr_satranc_yanit(p_token text, p_oyun uuid, p_kabul boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); g public.satranc_oyunlari; v_diger uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('satranc' || (select sube_id::text from public.ogrenciler where id = v_ogr), 0));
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
  if g.olusturma < now() - interval '5 minutes' or not public.arkadas_mi(v_ogr, v_diger) then raise exception 'Bu çağrı artık geçerli değil.'; end if;
  if public.satranc_oyunu(v_ogr) is not null then raise exception 'Önce süren oyununu bitir.'; end if;
  if public.satranc_oyunu(v_diger) is not null then raise exception 'Arkadaşın başka bir oyuna başlamış.'; end if;
  update public.satranc_oyunlari set durum = 'oyun', guncelleme = now(), surum = 1 where id = g.id;
  delete from public.satranc_oyunlari where durum = 'davet' and (v_ogr in (beyaz_id, siyah_id) or v_diger in (beyaz_id, siyah_id));
  return jsonb_build_object('oyun', g.id);
end $$;

-- Oyunun hali; p_surum değişmediyse yalnız rakibin sayfada olup olmadığı döner
create or replace function public.ogr_satranc_bak(p_token text, p_oyun uuid, p_surum int default -1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); g public.satranc_oyunlari; v_b boolean;
begin
  select * into g from public.satranc_oyunlari where id = p_oyun and v_ogr in (beyaz_id, siyah_id) and durum <> 'davet';
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  perform public.satranc_buradayim(v_ogr);
  v_b := public.satranc_burada_mi(case when g.beyaz_id = v_ogr then g.siyah_id else g.beyaz_id end);
  if g.surum = p_surum then return jsonb_build_object('surum', g.surum, 'rakip_burada', v_b); end if;
  return public.satranc_json(g, v_ogr) || jsonb_build_object('rakip_burada', v_b);
end $$;

create or replace function public.ogr_satranc_hamle(p_token text, p_oyun uuid, p_surum int, p_hamle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); g public.satranc_oyunlari;
begin
  select * into g from public.satranc_oyunlari where id = p_oyun and v_ogr in (beyaz_id, siyah_id) for update;
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  if g.durum <> 'oyun' then raise exception 'Bu oyun bitti.'; end if;
  if (g.sira = 'w') <> (g.beyaz_id = v_ogr) then raise exception 'Sıra arkadaşında.'; end if;
  if g.surum is distinct from p_surum then raise exception 'Tahta değişti, yeniden dene.'; end if;
  g := public.satranc_oyna(g, p_hamle);
  update public.satranc_oyunlari set durum = g.durum, tahta = g.tahta, sira = g.sira, rok = g.rok, gecerken = g.gecerken, yarim = g.yarim,
    hamleler = g.hamleler, gecmis = g.gecmis, surum = g.surum, sonuc = g.sonuc, sebep = g.sebep, teklif = g.teklif, guncelleme = g.guncelleme
   where id = g.id;
  return public.satranc_json(g, v_ogr);
end $$;

-- cekil: teslim ol · teklif / kabul / ret: beraberlik · birak: rakip sayfada değilse oyunu yarıda bitir
create or replace function public.ogr_satranc_islem(p_token text, p_oyun uuid, p_islem text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.satranc_ogrenci(p_token); g public.satranc_oyunlari; v_diger uuid;
begin
  select * into g from public.satranc_oyunlari where id = p_oyun and v_ogr in (beyaz_id, siyah_id) for update;
  if g.id is null then raise exception 'Oyun bulunamadı.'; end if;
  if g.durum <> 'oyun' then raise exception 'Bu oyun bitti.'; end if;
  v_diger := case when g.beyaz_id = v_ogr then g.siyah_id else g.beyaz_id end;
  if p_islem = 'cekil' then g.durum := 'bitti'; g.sonuc := case when g.beyaz_id = v_ogr then 'b' else 'w' end; g.sebep := 'teslim';
  elsif p_islem = 'teklif' then g.teklif := case when g.teklif = v_diger then null else v_ogr end;
    if g.teklif is null then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'anlasma'; end if;
  elsif p_islem = 'kabul' and g.teklif = v_diger then g.durum := 'bitti'; g.sonuc := 'berabere'; g.sebep := 'anlasma'; g.teklif := null;
  elsif p_islem = 'ret' and g.teklif = v_diger then g.teklif := null;
  elsif p_islem = 'birak' then
    if exists (select 1 from public.satranc_salon where ogrenci_id = v_diger and son > now() - interval '90 seconds') then
      raise exception 'Arkadaşın hâlâ oyunda. Bitirmek istersen teslim olabilirsin.'; end if;
    g.durum := 'bitti'; g.sonuc := 'yarida'; g.sebep := 'ayrildi';
  else raise exception 'Bu işlem şu an yapılamaz.'; end if;
  g.surum := g.surum + 1;
  update public.satranc_oyunlari set durum = g.durum, sonuc = g.sonuc, sebep = g.sebep, teklif = g.teklif, surum = g.surum, guncelleme = now() where id = g.id;
  return public.satranc_json(g, v_ogr);
end $$;

-- ================================================================ 5. PERSONEL: izleme (salt okunur)
create or replace function public.ogt_satranc()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  return jsonb_build_object('kapali', not public.modul_acik('satranc'), 'oyunlar', coalesce((select jsonb_agg(x order by (x->>'suruyor') desc, x->>'zaman' desc) from (
    select jsonb_build_object('id', g.id, 'sube', s.ad, 'ders', d.ad, 'suruyor', g.durum = 'oyun' and g.guncelleme > now() - interval '45 minutes',
        'sonuc', g.sonuc, 'sebep', g.sebep, 'hamle', cardinality(g.hamleler), 'zaman', g.guncelleme,
        'beyaz', public.ogrenci_adi(b), 'siyah', public.ogrenci_adi(k)) x
      from public.satranc_oyunlari g join public.subeler s on s.id = g.sube_id left join public.dersler d on d.id = s.ders_id
      join public.ogrenciler b on b.id = g.beyaz_id join public.ogrenciler k on k.id = g.siyah_id
     where g.durum <> 'davet' and g.guncelleme > now() - interval '1 day' and public.subeyi_gorur_mu(s.id)
     order by g.guncelleme desc limit 60) q), '[]'::jsonb));
end $$;

create or replace function public.ogt_satranc_bak(p_oyun uuid, p_surum int default -1)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare g public.satranc_oyunlari;
begin
  select * into g from public.satranc_oyunlari where id = p_oyun and durum <> 'davet';
  if g.id is null or not public.aktif_mi() or not public.subeyi_gorur_mu(g.sube_id) then raise exception 'Oyun bulunamadı.'; end if;
  if g.surum = p_surum then return jsonb_build_object('surum', g.surum); end if;
  return public.satranc_json(g, null);
end $$;

-- ================================================================ 6. NABIZ: bekleyen satranç çağrısı bütün sayfalarda duyulsun
create or replace function public.ogr_nabiz(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then return jsonb_build_object('ok', false); end if;
  insert into public.ogrenci_nabiz (ogrenci_id, son) values (v_ogr, now())
  on conflict (ogrenci_id) do update set son = now();
  return jsonb_build_object('ok', true, 'satranc', case when public.modul_acik('satranc') then (
    select public.ogrenci_adi(o) from public.satranc_oyunlari g join public.ogrenciler o on o.id = g.davet_eden
     where g.durum = 'davet' and g.davet_eden <> v_ogr and v_ogr in (g.beyaz_id, g.siyah_id) and g.olusturma > now() - interval '5 minutes'
     order by g.olusturma desc limit 1) end);
end $$;

-- ================================================================ YETKİLER
revoke all on function public.satranc_saldiri(text, int, text), public.satranc_sahta(text, text), public.satranc_uygula(text, int, int, text),
  public.satranc_yasal(text, text, text, int, int, int), public.satranc_hamle_var(text, text, text, int), public.satranc_yetersiz(text),
  public.satranc_kare(text), public.satranc_oyna(public.satranc_oyunlari, text), public.satranc_ogrenci(text), public.satranc_buradayim(uuid),
  public.satranc_burada_mi(uuid), public.satranc_oyunu(uuid), public.satranc_json(public.satranc_oyunlari, uuid),
  public.ogr_satranc_salon(text), public.ogr_satranc_davet(text, uuid), public.ogr_satranc_yanit(text, uuid, boolean),
  public.ogr_satranc_bak(text, uuid, int), public.ogr_satranc_hamle(text, uuid, int, text), public.ogr_satranc_islem(text, uuid, text),
  public.ogt_satranc(), public.ogt_satranc_bak(uuid, int) from public, anon, authenticated;
grant execute on function public.ogr_satranc_salon(text), public.ogr_satranc_davet(text, uuid), public.ogr_satranc_yanit(text, uuid, boolean),
  public.ogr_satranc_bak(text, uuid, int), public.ogr_satranc_hamle(text, uuid, int, text), public.ogr_satranc_islem(text, uuid, text) to anon, authenticated;
grant execute on function public.ogt_satranc(), public.ogt_satranc_bak(uuid, int) to authenticated;

commit;
