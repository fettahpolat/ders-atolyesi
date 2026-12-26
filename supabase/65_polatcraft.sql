-- Ders Atölyesi · 65: PolatCraft (sınıfça oynanan blok dünyası)
-- Fettah'ın isteği (2026-12-26): öğrenciler Minecraft benzeri, adı PolatCraft olan bir oyun istedi; haritası büyük olsun,
-- bütün sınıf aynı haritada, birden çok dünyada, birden çok özellikle oynasın.
-- Kural:
--   * Dünya şubenindir. Şubenin kendi öğretmeni süreli açar; öğrenci yalnız kendi şubesinin açık dünyasına girer.
--   * Dünya tohumdan üretilir (js/pc-dunya.js); burada yalnız değişen bloklar durur. Oturum ya da süre bitince dünya kaybolmaz.
--   * Yazışma yoktur; yalnız 6 hazır işaret vardır. Not ve sıralama yoktur.
--   * Her blok değişikliği kimin yaptığıyla 7 gün saklanır; öğretmen bir öğrencinin ya da herkesin son yaptıklarını geri alır.
--   * Ücretsiz sunucu payı korunur: oyuncu sayısı artınca eşleşme seyrekleşir; bütün şubelerin aylık verisi pc_ayar'daki sınırı
--     geçince yeni dünya açılmaz. Realtime kullanılmaz (saniyede 100 mesaj sınırını canlı ders ve satranç da paylaşır).
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC): pc_oyun, pc_dunya, pc_parca, pc_gunluk, pc_kisi, pc_kullanim.
-- Modül: polatcraft. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('polatcraft', 'PolatCraft', 'Sınıfça oynanan blok dünyası. Öğretmen açar, bütün sınıf aynı haritada yapı kurar ve keşfeder.', 'ogretmen', null, 88, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.pc_oyun (
  id        int generated always as identity primary key,
  sube_id   uuid not null unique references public.subeler(id) on delete cascade,
  bitis     timestamptz not null default now(),          -- bu ana kadar açık
  yapim     boolean not null default true,               -- blok koyma ve kırma açık mı
  cagri     jsonb,                                       -- öğretmenin "yanıma gelin" çağrısı: {no, dunya, x, y, z, an}
  olusturma timestamptz not null default now()
);
create table if not exists public.pc_dunya (
  id      int generated always as identity primary key,
  oyun_id int not null references public.pc_oyun(id) on delete cascade,
  no      smallint not null check (no between 0 and 4),
  tohum   int not null default floor(random() * 1000000000)::int,
  sira    bigint not null default 0,                     -- son değişikliğin numarası
  yildiz  smallint[] not null default '{}',              -- sınıfın bulduğu yıldız taşları
  unique (oyun_id, no)
);
create table if not exists public.pc_parca (             -- 16x16x16 blokluk bölüm; 255 = doğal hali (değişmemiş)
  dunya_id int not null references public.pc_dunya(id) on delete cascade,
  cx smallint not null, cz smallint not null, cy smallint not null,
  dolu smallint not null default 0,
  veri bytea not null,
  primary key (dunya_id, cx, cz, cy)
);
create table if not exists public.pc_gunluk (            -- kim neyi değiştirdi (7 gün)
  dunya_id int not null references public.pc_dunya(id) on delete cascade,
  sira bigint not null,
  kisi uuid not null,
  x smallint not null, y smallint not null, z smallint not null,
  eski smallint not null, yeni smallint not null,
  an timestamptz not null default now(),
  primary key (dunya_id, sira)
);
create unlogged table if not exists public.pc_kisi (     -- o an oynayanlar; saniyede bir yazılır, diske yazılması gerekmez
  oyun_id int not null references public.pc_oyun(id) on delete cascade,
  kisi uuid not null,
  no smallint not null,
  ad text not null,
  ogretmen boolean not null default false,
  gor text not null default '',
  dunya smallint not null default 0,
  yol text not null default '',
  isaret smallint not null default 0, isaret_an timestamptz,
  degisti timestamptz not null default now(),
  son timestamptz not null default now(),
  yapim boolean not null default true,                   -- öğretmen bu öğrencinin yapımını kapattıysa false
  kota int not null default 0, kota_an timestamptz not null default now(),
  bayt int not null default 0, bayt_an timestamptz not null default now(),
  primary key (oyun_id, kisi)
);
create table if not exists public.pc_kullanim (          -- aylık veri payı, şube başına
  ay date not null, oyun_id int not null references public.pc_oyun(id) on delete cascade,
  bayt bigint not null default 0,
  primary key (ay, oyun_id)
);
alter table public.pc_oyun enable row level security;
alter table public.pc_dunya enable row level security;
alter table public.pc_parca enable row level security;
alter table public.pc_gunluk enable row level security;
alter table public.pc_kisi enable row level security;
alter table public.pc_kullanim enable row level security;
revoke all on public.pc_oyun, public.pc_dunya, public.pc_parca, public.pc_gunluk, public.pc_kisi, public.pc_kullanim from public, anon, authenticated;

-- ================================================================ 2. AYAR VE YARDIMCILAR (dışarı kapalı)
create or replace function public.pc_ayar()
returns jsonb language sql immutable set search_path = public as $$
  select jsonb_build_object('sure', jsonb_build_array(20, 40, 60, 120), 'ay_bayt', 2000000000::bigint, 'yari', 1024, 'koru', 14, 'kisi', 40)
$$;

create or replace function public.pc_blok_olur(b int)   -- js/pc-dunya.js koyulur() ile aynı
returns boolean language sql immutable set search_path = public as $$
  select b = 0 or (b between 2 and 65 and b not between 41 and 47)
$$;

create or replace function public.pc_ay_bayt()
returns bigint language sql stable security definer set search_path = public as $$
  select coalesce(sum(bayt), 0)::bigint from public.pc_kullanim where ay = date_trunc('month', now())::date
$$;

create or replace function public.pc_dunyasi(p_oyun int, p_no int)   -- ilk girişte dünya açılır
returns public.pc_dunya language plpgsql security definer set search_path = public as $$
declare d public.pc_dunya;
begin
  select * into d from public.pc_dunya where oyun_id = p_oyun and no = p_no;
  if d.id is null then
    insert into public.pc_dunya (oyun_id, no) values (p_oyun, p_no) on conflict (oyun_id, no) do nothing;
    select * into d from public.pc_dunya where oyun_id = p_oyun and no = p_no;
  end if;
  return d;
end $$;

-- Değişiklikleri işler. p_d düz dizi: x, y, z, blok, … Dönen: kabul edilmeyenlerin şimdiki hali (aynı biçimde).
-- Dünya satırı kilitlenir: numaralar işlem sırasıyla görünür, arada kaçan değişiklik olmaz.
create or replace function public.pc_yaz(p_dunya int, p_kisi uuid, p_d int[], p_serbest boolean default false)
returns int[] language plpgsql security definer set search_path = public as $$
declare v_n int := coalesce(cardinality(p_d), 0) / 4; v_bas bigint; r record; v_veri bytea; v_dolu int; v_yeni boolean; v_ret int[] := '{}';
  kx int; kz int; ky int; v_i int; v_eski int;
begin
  if v_n = 0 then return v_ret; end if;
  update public.pc_dunya set sira = sira + v_n where id = p_dunya returning sira - v_n into v_bas;
  for r in
    select g as no, p_d[g * 4 - 3] x, p_d[g * 4 - 2] y, p_d[g * 4 - 1] z, p_d[g * 4] b from generate_series(1, v_n) g
     order by p_d[g * 4 - 3] >> 4, p_d[g * 4 - 1] >> 4, p_d[g * 4 - 2] >> 4, g
  loop
    if r.x is null or r.y is null or r.z is null or r.b is null or r.x < -1024 or r.x > 1023 or r.z < -1024 or r.z > 1023 or r.y < 1 or r.y > 94 then continue; end if;
    if kx is distinct from (r.x >> 4) or kz is distinct from (r.z >> 4) or ky is distinct from (r.y >> 4) then
      if kx is not null then perform public.pc_parca_yaz(p_dunya, kx, kz, ky, v_veri, v_dolu, v_yeni); end if;
      kx := r.x >> 4; kz := r.z >> 4; ky := r.y >> 4;
      select veri, dolu into v_veri, v_dolu from public.pc_parca where dunya_id = p_dunya and cx = kx and cz = kz and cy = ky;
      v_yeni := not found; if v_yeni then v_veri := decode(repeat('ff', 4096), 'hex'); v_dolu := 0; end if;
    end if;
    v_i := (r.y & 15) * 256 + (r.z & 15) * 16 + (r.x & 15); v_eski := get_byte(v_veri, v_i);
    if not p_serbest and (not public.pc_blok_olur(r.b) or (r.x between -14 and 14 and r.z between -14 and 14)) then
      v_ret := v_ret || array[r.x, r.y, r.z, v_eski]; continue;
    end if;
    if v_eski = r.b then continue; end if;
    v_veri := set_byte(v_veri, v_i, r.b); v_dolu := v_dolu + (case when r.b = 255 then 0 else 1 end) - (case when v_eski = 255 then 0 else 1 end);
    insert into public.pc_gunluk (dunya_id, sira, kisi, x, y, z, eski, yeni) values (p_dunya, v_bas + r.no, p_kisi, r.x, r.y, r.z, v_eski, r.b);
  end loop;
  if kx is not null then perform public.pc_parca_yaz(p_dunya, kx, kz, ky, v_veri, v_dolu, v_yeni); end if;
  return v_ret;
end $$;

create or replace function public.pc_parca_yaz(p_dunya int, p_cx int, p_cz int, p_cy int, p_veri bytea, p_dolu int, p_yeni boolean)
returns void language sql security definer set search_path = public as $$
  insert into public.pc_parca (dunya_id, cx, cz, cy, dolu, veri) select p_dunya, p_cx, p_cz, p_cy, p_dolu, p_veri where p_dolu > 0 or not p_yeni
  on conflict (dunya_id, cx, cz, cy) do update set dolu = excluded.dolu, veri = excluded.veri
$$;

-- ================================================================ 3. ORTAK OYUN (dışarı kapalı). Kim olduğunu ogr_/ogt_ işlevleri doğrular.
-- Giriş: oyuncunun numarası, dünyanın tohumu, bulunan yıldızlar
create or replace function public.pc_gir(p_oyun int, p_kisi uuid, p_ad text, p_ogretmen boolean, p_gor text, p_no int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; d public.pc_dunya; k public.pc_kisi; v_gor text := left(regexp_replace(coalesce(p_gor, ''), '[^0-9-]', '', 'g'), 12);
begin
  if p_no is null or p_no not between 0 and 4 then raise exception 'Böyle bir dünya yok.'; end if;
  select * into o from public.pc_oyun where id = p_oyun;
  if o.bitis <= now() then raise exception 'Dünya şu an kapalı.'; end if;
  d := public.pc_dunyasi(p_oyun, p_no);
  perform pg_advisory_xact_lock(8265, p_oyun);           -- oyuncu numaraları çakışmasın
  if (select count(*) from public.pc_kisi where oyun_id = p_oyun and kisi <> p_kisi and son > now() - interval '15 seconds') >= 40 then raise exception 'Dünya dolu (40 kişi).'; end if;
  insert into public.pc_kisi as x (oyun_id, kisi, no, ad, ogretmen, gor, dunya)
  values (p_oyun, p_kisi, (select coalesce(max(no), 0) + 1 from public.pc_kisi where oyun_id = p_oyun), left(p_ad, 60), p_ogretmen, v_gor, p_no)
  on conflict (oyun_id, kisi) do update set ad = excluded.ad, gor = excluded.gor, dunya = excluded.dunya, yol = '', son = now(), degisti = now()
  returning * into k;
  return jsonb_build_object('no', k.no, 'dunya', p_no, 'tohum', d.tohum, 'sira', d.sira, 'yildiz', to_jsonb(d.yildiz), 'yapim', k.yapim and (o.yapim or p_ogretmen),
    'kalan', extract(epoch from o.bitis - now())::int, 't', (extract(epoch from now()) * 1000)::bigint);
end $$;

-- Bölgeler (128x128 blok): değişmiş bölümler. p_b düz dizi: bx, bz, … En çok 9 bölge.
create or replace function public.pc_bolge(p_oyun int, p_kisi uuid, p_b int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare k public.pc_kisi; v_d int; v_s bigint; r jsonb;
begin
  select * into k from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi;
  if k.no is null then raise exception 'Önce dünyaya gir.'; end if;
  select id, sira into v_d, v_s from public.pc_dunya where oyun_id = p_oyun and no = k.dunya;
  select jsonb_build_object('sira', v_s, 'p', coalesce(jsonb_agg(jsonb_build_array(p.cx, p.cz, p.cy,
      case when p.dolu > 640 then translate(encode(p.veri, 'base64'), E'\n', '')
        else (select string_agg(i || ',' || get_byte(p.veri, i), ',') from generate_series(0, 4095) i where get_byte(p.veri, i) <> 255) end)), '[]'))
    into r from (select distinct p_b[g * 2 - 1] bx, p_b[g * 2] bz from generate_series(1, least(cardinality(p_b) / 2, 9)) g) b
    join public.pc_parca p on p.dunya_id = v_d and p.cx between b.bx * 8 and b.bx * 8 + 7 and p.cz between b.bz * 8 and b.bz * 8 + 7 and p.dolu > 0;
  update public.pc_kisi set bayt = bayt + octet_length(r::text) + 500 where oyun_id = p_oyun and kisi = p_kisi;
  return r;
end $$;

-- Eşleşme, oyuncu başına saniyede bir: kendi yolu ve değişiklikleri gider; başkalarının yolu, değişiklikler ve durum gelir.
-- p_t: bir önceki yanıttaki sunucu saati. k: [no, kaç ms önce, yol, işaret]; n: bu dünyada olanların numaraları.
create or replace function public.pc_es(p_oyun int, p_kisi uuid, p_ogretmen boolean, p_sira bigint, p_t bigint, p_yol text, p_isaret int, p_d int[], p_yildiz int, p_yn int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; d public.pc_dunya; v_ret int[] := '{}'; r jsonb; v_yapim boolean; v_n int := coalesce(cardinality(p_d), 0) / 4;
  v_once timestamptz := to_timestamp(greatest(coalesce(p_t, 0) - 600, 0) / 1000.0);  -- 0,6 sn pay: aynı anda süren işlemlerin yazdığı kaçmasın, sayfa aynısını iki kez işlemez
  v_yol text := left(regexp_replace(coalesce(p_yol, ''), '[^0-9,;-]', '', 'g'), 400);
  v_x int; v_z int; v_kac int; v_yuk int;
begin
  select * into o from public.pc_oyun where id = p_oyun;
  if o.id is null or o.bitis <= now() then return jsonb_build_object('kapali', true); end if;
  select * into k from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi;
  if k.no is null then return jsonb_build_object('gir', true); end if;
  select * into d from public.pc_dunya where oyun_id = p_oyun and no = k.dunya;
  v_yapim := k.yapim and (o.yapim or p_ogretmen);
  if v_n > 0 then
    if v_n > 80 then p_d := p_d[1:320]; v_n := 80; end if;
    if k.kota_an < now() - interval '10 seconds' then k.kota := 0; k.kota_an := now(); end if;
    k.kota := k.kota + v_n;
    -- elin yetişmediği yere blok konmaz: bildirdiği yere 40 bloktan uzak değişiklik kabul edilmez
    if v_yol ~ '^-?[0-9]{1,6},-?[0-9]{1,6},-?[0-9]{1,6}' then v_x := split_part(v_yol, ',', 1)::int / 10; v_z := split_part(v_yol, ',', 3)::int / 10; end if;
    if not v_yapim or k.kota > 500 or v_x is null
       or exists (select 1 from generate_series(1, v_n) g where abs(p_d[g * 4 - 3] - v_x) > 40 or abs(p_d[g * 4 - 1] - v_z) > 40) then
      select coalesce(array_agg(e.v order by g.g, e.s), '{}') into v_ret from generate_series(1, v_n) g(g)
        left join public.pc_parca p on p.dunya_id = d.id and p.cx = p_d[g.g * 4 - 3] >> 4 and p.cz = p_d[g.g * 4 - 1] >> 4 and p.cy = p_d[g.g * 4 - 2] >> 4,
        lateral (values (1, p_d[g.g * 4 - 3]), (2, p_d[g.g * 4 - 2]), (3, p_d[g.g * 4 - 1]),
          (4, coalesce(get_byte(p.veri, (p_d[g.g * 4 - 2] & 15) * 256 + (p_d[g.g * 4 - 1] & 15) * 16 + (p_d[g.g * 4 - 3] & 15)), 255))) e(s, v);
    else
      v_ret := public.pc_yaz(d.id, p_kisi, p_d);
    end if;
  end if;
  if p_yildiz between 0 and 19 and not p_yildiz = any(d.yildiz) then
    update public.pc_dunya set yildiz = yildiz || p_yildiz::smallint where id = d.id and not p_yildiz = any(yildiz);
  end if;
  select * into d from public.pc_dunya where id = d.id;
  update public.pc_kisi set son = now(), kota = k.kota, kota_an = k.kota_an,
      degisti = case when yol is distinct from v_yol or (p_isaret between 1 and 6) then now() else degisti end, yol = v_yol,
      isaret = case when p_isaret between 1 and 6 then p_isaret else isaret end, isaret_an = case when p_isaret between 1 and 6 then now() else isaret_an end
   where oyun_id = p_oyun and kisi = p_kisi;
  if d.sira - coalesce(p_sira, 0) > 4000 then r := jsonb_build_object('tazele', true, 's', d.sira);
  else r := jsonb_build_object('s', d.sira, 'd', (select coalesce(jsonb_agg(v order by g.sira, e.s), '[]') from public.pc_gunluk g, lateral (values (1, g.x), (2, g.y), (3, g.z), (4, g.yeni)) e(s, v)
      where g.dunya_id = d.id and g.sira > p_sira)); end if;
  select count(*) filter (where oyun_id = p_oyun), count(*) into v_kac, v_yuk from public.pc_kisi where son > now() - interval '6 seconds';
  r := r || jsonb_build_object('t', (extract(epoch from now()) * 1000)::bigint, 'y', v_yapim, 'b', extract(epoch from o.bitis - now())::int, 'kac', v_kac,
    'a', case when v_yuk <= 45 then 1000 when v_yuk <= 90 then 1800 when v_yuk <= 160 then 3000 else 5000 end,
    'n', (select coalesce(jsonb_agg(x.no), '[]') from public.pc_kisi x where x.oyun_id = p_oyun and x.dunya = k.dunya and x.kisi <> p_kisi and x.son > now() - interval '12 seconds'),
    'k', (select coalesce(jsonb_agg(jsonb_build_array(x.no, greatest(0, extract(epoch from now() - x.degisti) * 1000)::int, x.yol, case when x.isaret_an > greatest(v_once, now() - interval '5 seconds') then x.isaret else 0 end)), '[]')
      from public.pc_kisi x where x.oyun_id = p_oyun and x.dunya = k.dunya and x.kisi <> p_kisi and x.son > now() - interval '12 seconds' and x.degisti > v_once));
  if cardinality(v_ret) > 0 then r := r || jsonb_build_object('r', to_jsonb(v_ret)); end if;
  if cardinality(d.yildiz) <> coalesce(p_yn, -1) then r := r || jsonb_build_object('yl', to_jsonb(d.yildiz)); end if;
  if o.cagri is not null and (o.cagri->>'an')::timestamptz > greatest(v_once, now() - interval '20 seconds') and (o.cagri->>'no')::int <> k.no then r := r || jsonb_build_object('c', o.cagri); end if;
  -- veri payı: kendi satırında birikir, yarım dakikada bir şubenin sayacına eklenir
  k.bayt := k.bayt + octet_length(r::text) + 500;
  if k.bayt_an < now() - interval '30 seconds' then
    insert into public.pc_kullanim as u (ay, oyun_id, bayt) values (date_trunc('month', now())::date, p_oyun, k.bayt) on conflict (ay, oyun_id) do update set bayt = u.bayt + excluded.bayt;
    update public.pc_kisi set bayt = 0, bayt_an = now() where oyun_id = p_oyun and kisi = p_kisi;
  else update public.pc_kisi set bayt = k.bayt where oyun_id = p_oyun and kisi = p_kisi; end if;
  return r;
end $$;

-- Dünyadakiler: adı, görünüşü, hangi dünyada olduğu, son yeri
create or replace function public.pc_kisiler(p_oyun int)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('no', no, 'ad', ad, 'ogretmen', ogretmen, 'gor', gor, 'dunya', dunya, 'yapim', yapim,
      'yer', split_part(yol, ';', 1)) order by ogretmen desc, ad), '[]')
  from public.pc_kisi where oyun_id = p_oyun and son > now() - interval '15 seconds'
$$;

-- ================================================================ 4. ÖĞRENCİ (jetonla; yalnız kendi şubesi)
create or replace function public.pc_ogrenci(p_token text, out o_kisi uuid, out o_ad text, out o_oyun int, out o_sube uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  o_kisi := public.ogr_token_bul(p_token);
  if o_kisi is null then raise exception 'Oturumun bitti. Yeniden giriş yap.'; end if;
  select public.ogrenci_adi(g), g.sube_id, o.id into o_ad, o_sube, o_oyun from public.ogrenciler g left join public.pc_oyun o on o.sube_id = g.sube_id where g.id = o_kisi;
end $$;

create or replace function public.ogr_pc_durum(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record;
begin
  select * into k from public.pc_ogrenci(p_token);
  return jsonb_build_object('ad', k.o_ad, 'sube', (select ad from public.subeler where id = k.o_sube),
    'kalan', (select greatest(0, extract(epoch from bitis - now()))::int from public.pc_oyun where id = k.o_oyun),
    'icerde', (select count(*) from public.pc_kisi where oyun_id = k.o_oyun and son > now() - interval '15 seconds'),
    'yildiz', (select coalesce(sum(cardinality(yildiz)), 0) from public.pc_dunya where oyun_id = k.o_oyun));
end $$;

create or replace function public.ogr_pc_gir(p_token text, p_dunya int, p_gor text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record;
begin
  select * into k from public.pc_ogrenci(p_token);
  if k.o_oyun is null then raise exception 'Dünya şu an kapalı.'; end if;
  return public.pc_gir(k.o_oyun, k.o_kisi, k.o_ad, false, p_gor, p_dunya);
end $$;

create or replace function public.ogr_pc_bolge(p_token text, p_b int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_bolge(k.o_oyun, k.o_kisi, p_b); end $$;

create or replace function public.ogr_pc_kisiler(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_kisiler(k.o_oyun); end $$;

create or replace function public.ogr_pc_es(p_token text, p_sira bigint, p_t bigint, p_yol text, p_isaret int default 0, p_d int[] default '{}', p_yildiz int default null, p_yn int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_es(k.o_oyun, k.o_kisi, false, p_sira, p_t, p_yol, p_isaret, p_d, p_yildiz, p_yn); end $$;

-- ================================================================ 5. ÖĞRETMEN (yalnız kendi şubesi)
create or replace function public.pc_ogretmen(p_sube uuid)   -- şubenin oyunu; yoksa kurulur
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  if not public.sube_sahibi_mi(p_sube) then raise exception 'Bu dünyayı yalnız şubenin öğretmeni yönetir.'; end if;
  select id into v from public.pc_oyun where sube_id = p_sube;
  if v is null then
    insert into public.pc_oyun (sube_id) values (p_sube) on conflict (sube_id) do nothing;
    select id into v from public.pc_oyun where sube_id = p_sube;
  end if;
  return v;
end $$;

create or replace function public.ogt_pc_subeler()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  return jsonb_build_object('ayar', public.pc_ayar(), 'ay_bayt', public.pc_ay_bayt(), 'subeler', (
    select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum', k.ad, 'yapim', coalesce(o.yapim, true),
        'ogrenci', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif),
        'kalan', coalesce(greatest(0, extract(epoch from o.bitis - now()))::int, 0),
        'icerde', (select count(*) from public.pc_kisi x where x.oyun_id = o.id and x.son > now() - interval '15 seconds'),
        'yildiz', (select coalesce(sum(cardinality(yildiz)), 0) from public.pc_dunya d where d.oyun_id = o.id)) order by s.ad), '[]')
      from public.subeler s left join public.kurumlar k on k.id = s.kurum_id left join public.pc_oyun o on o.sube_id = s.id where s.ogretmen_id = auth.uid()));
end $$;

-- Dünyayı p_dk dakika açar (0: kapatır). Açarken eski kayıtlar temizlenir.
create or replace function public.ogt_pc_ac(p_sube uuid, p_dk int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  if coalesce(p_dk, 0) = 0 then update public.pc_oyun set bitis = now(), cagri = null where id = v;
  else
    if not public.pc_ayar()->'sure' @> to_jsonb(p_dk) then raise exception 'Süreyi listeden seç.'; end if;
    if public.pc_ay_bayt() > (public.pc_ayar()->>'ay_bayt')::bigint then raise exception 'PolatCraft bu ayki ücretsiz veri payını doldurdu. Gelecek ayın başında yeniden açılır.'; end if;
    update public.pc_oyun set bitis = now() + make_interval(mins => p_dk), cagri = null where id = v;
    delete from public.pc_gunluk where an < now() - case when pg_total_relation_size('public.pc_gunluk') > 80000000 then interval '2 days' else interval '7 days' end;
    delete from public.pc_kisi where son < now() - interval '1 day' and yapim;
    delete from public.pc_kullanim where ay < date_trunc('month', now())::date - interval '1 year';
  end if;
  return public.ogt_pc_subeler();
end $$;

create or replace function public.ogt_pc_gir(p_sube uuid, p_dunya int, p_gor text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  return public.pc_gir(v, auth.uid(), coalesce((select nullif(btrim(ad_soyad), '') from public.profiller where id = auth.uid()), 'Öğretmen'), true, p_gor, p_dunya);
end $$;

create or replace function public.ogt_pc_bolge(p_sube uuid, p_b int[])
returns jsonb language sql security definer set search_path = public as $$ select public.pc_bolge(public.pc_ogretmen(p_sube), auth.uid(), p_b) $$;

create or replace function public.ogt_pc_es(p_sube uuid, p_sira bigint, p_t bigint, p_yol text, p_isaret int default 0, p_d int[] default '{}', p_yildiz int default null, p_yn int default 0)
returns jsonb language sql security definer set search_path = public as $$ select public.pc_es(public.pc_ogretmen(p_sube), auth.uid(), true, p_sira, p_t, p_yol, p_isaret, p_d, p_yildiz, p_yn) $$;

-- Öğretmenin listesi: içeridekiler ve son bir günde blok değiştirenler, kaç blok
create or replace function public.ogt_pc_kisiler(p_sube uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('no', x.no, 'ad', x.ad, 'ogretmen', x.ogretmen, 'gor', x.gor, 'dunya', x.dunya, 'yapim', x.yapim, 'yer', split_part(x.yol, ';', 1),
      'burada', x.son > now() - interval '15 seconds', 'blok', coalesce(g.n, 0)) order by x.ogretmen desc, x.ad), '[]')
    from public.pc_kisi x left join (select kisi, count(*) n from public.pc_gunluk where dunya_id in (select id from public.pc_dunya where oyun_id = v) and an > now() - interval '1 hour' group by kisi) g on g.kisi = x.kisi
   where x.oyun_id = v and x.son > now() - interval '1 day');
end $$;

-- Yapım izni: p_no boşsa bütün sınıf, doluysa tek öğrenci
create or replace function public.ogt_pc_yapim(p_sube uuid, p_no int, p_acik boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  if p_no is null then update public.pc_oyun set yapim = coalesce(p_acik, true) where id = v;
  else update public.pc_kisi set yapim = coalesce(p_acik, true) where oyun_id = v and no = p_no and not ogretmen; end if;
end $$;

-- Sınıfı yanına çağırır: herkes bir sonraki eşleşmede bu noktaya gelir
create or replace function public.ogt_pc_cagir(p_sube uuid, p_dunya int, p_x int, p_y int, p_z int)
returns void language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  update public.pc_oyun set cagri = jsonb_build_object('no', (select no from public.pc_kisi where oyun_id = v and kisi = auth.uid()), 'dunya', least(4, greatest(0, p_dunya)),
    'x', least(1023, greatest(-1024, p_x)), 'y', least(200, greatest(1, p_y)), 'z', least(1023, greatest(-1024, p_z)), 'an', now()) where id = v;
end $$;

-- Geri alma: p_no (boşsa herkes) son p_dk dakikada (en çok 7 gün) değiştirdiği yerler, ilk değişiklikten önceki haline döner.
-- Tek öğrencide, sonradan başkasının değiştirdiği yere dokunulmaz.
create or replace function public.ogt_pc_geri(p_sube uuid, p_no int, p_dk int)
returns int language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube); v_kisi uuid; v_bas timestamptz := now() - make_interval(mins => least(10080, greatest(1, coalesce(p_dk, 10)))); r record; v_top int := 0; v_l int[];
begin
  if p_no is not null then
    select kisi into v_kisi from public.pc_kisi where oyun_id = v and no = p_no;
    if v_kisi is null then raise exception 'Öğrenci bulunamadı.'; end if;
  end if;
  for r in select id from public.pc_dunya where oyun_id = v loop
    select array_agg(e.v order by q.y, q.x, q.z, e.s) into v_l from (
      select g.x, g.y, g.z, (array_agg(g.eski order by g.sira))[1] eski, max(g.sira) sira from public.pc_gunluk g
       where g.dunya_id = r.id and g.an >= v_bas and (v_kisi is null or g.kisi = v_kisi) group by g.x, g.y, g.z) q,
      lateral (values (1, q.x::int), (2, q.y::int), (3, q.z::int), (4, q.eski::int)) e(s, v)
     where v_kisi is null or not exists (select 1 from public.pc_gunluk h where h.dunya_id = r.id and h.x = q.x and h.y = q.y and h.z = q.z and h.sira > q.sira and h.kisi <> v_kisi and h.an >= v_bas);
    if v_l is not null then perform public.pc_yaz(r.id, auth.uid(), v_l, true); v_top := v_top + cardinality(v_l) / 4; end if;
  end loop;
  return v_top;
end $$;

-- ================================================================ YETKİLER
revoke all on function public.pc_ayar(), public.pc_blok_olur(int), public.pc_ay_bayt(), public.pc_dunyasi(int, int), public.pc_yaz(int, uuid, int[], boolean),
  public.pc_parca_yaz(int, int, int, int, bytea, int, boolean), public.pc_gir(int, uuid, text, boolean, text, int), public.pc_bolge(int, uuid, int[]),
  public.pc_es(int, uuid, boolean, bigint, bigint, text, int, int[], int, int), public.pc_kisiler(int), public.pc_ogrenci(text), public.pc_ogretmen(uuid),
  public.ogr_pc_durum(text), public.ogr_pc_gir(text, int, text), public.ogr_pc_bolge(text, int[]), public.ogr_pc_kisiler(text),
  public.ogr_pc_es(text, bigint, bigint, text, int, int[], int, int),
  public.ogt_pc_subeler(), public.ogt_pc_ac(uuid, int), public.ogt_pc_gir(uuid, int, text), public.ogt_pc_bolge(uuid, int[]),
  public.ogt_pc_es(uuid, bigint, bigint, text, int, int[], int, int), public.ogt_pc_kisiler(uuid), public.ogt_pc_yapim(uuid, int, boolean),
  public.ogt_pc_cagir(uuid, int, int, int, int), public.ogt_pc_geri(uuid, int, int) from public, anon, authenticated;
grant execute on function public.ogr_pc_durum(text), public.ogr_pc_gir(text, int, text), public.ogr_pc_bolge(text, int[]), public.ogr_pc_kisiler(text),
  public.ogr_pc_es(text, bigint, bigint, text, int, int[], int, int) to anon, authenticated;
grant execute on function public.ogt_pc_subeler(), public.ogt_pc_ac(uuid, int), public.ogt_pc_gir(uuid, int, text), public.ogt_pc_bolge(uuid, int[]),
  public.ogt_pc_es(uuid, bigint, bigint, text, int, int[], int, int), public.ogt_pc_kisiler(uuid), public.ogt_pc_yapim(uuid, int, boolean),
  public.ogt_pc_cagir(uuid, int, int, int, int), public.ogt_pc_geri(uuid, int, int) to authenticated;

commit;
