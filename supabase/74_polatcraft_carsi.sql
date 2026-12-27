-- Ders Atölyesi · 74: PolatCraft'a can, sınırlı blok, Çarşı Kasabası, ev arsası, buluşma ve sınıf kuralları
-- Fettah'ın isteği (2026-12-27): "Can ekle, kırma süresi ekle, … malzeme toplama ekle, arkadaşlarla buluşma, birbirine vurma, eşya kırma, çarşı meydan, ortak buluşma ev yapma, … bloklar sonsuz olmasın"; "Zombiler vs de ekle".
-- Kural:
--   * Yeni dünya 5, Çarşı Kasabası. Yol ve çarşı herkesindir, değiştirilmez. 48 arsa vardır, öğrenci başına bir tane; arsada yalnız sahibi (isterse bütün sınıf) kurar.
--     Kapıyı, kolu herkes açar. Sandıktan yalnız orada kurabilen alır. Öğretmen her yerde kurar, her arsayı boşaltır.
--   * Sınıf kuralı pc_oyun.kural, bit bit: 1 bloklar sınırsız, 2 vurma her yerde, 4 vurma kapalı, 8 gece yaratığı yok. Varsayılan 0: bloklar sınırlı, vurma yalnız oyun alanında, yaratık var.
--     Can, vuruş ve yaratıklar oyuncuların tarayıcısında yürür; sunucu yalnız kuralı söyler ve yolu taşır. Not ve sıralama yoktur.
--   * Çanta (eşya, can, başarı) pc_canta'da da durur: öğrenci başka bilgisayara geçince kaybolmaz. İçinde yazı yoktur, en çok 6000 karakterdir. Başkası okuyamaz.
--   * İşaret 7 "Meydanda buluşalım" ve 8 "Yanıma gelin" bütün dünyalarda görünür.
-- Yeni tablolar (doğrudan erişim yok): pc_arsa, pc_canta. Değişen işlevler: pc_esya_olur, pc_yaz, pc_es, pc_sandik_is, pc_gir, ogt_pc_cagir, ogt_pc_ac (imzaları aynı).
-- Yeni işlevler: ogr_pc_arsa, ogt_pc_arsa, ogr_pc_canta, ogt_pc_canta, ogt_pc_kural. Tekrar çalıştırılabilir. Önce 65, 66, 67, 69.

begin;

-- ================================================================ 1. TABLOLAR
alter table public.pc_oyun add column if not exists kural smallint not null default 0;
alter table public.pc_dunya add column if not exists arsa_an timestamptz not null default 'epoch';   -- arsa listesi en son ne zaman değişti
alter table public.pc_dunya drop constraint if exists pc_dunya_no_check;
alter table public.pc_dunya add constraint pc_dunya_no_check check (no between 0 and 5);
create table if not exists public.pc_arsa (
  dunya_id int not null references public.pc_dunya(id) on delete cascade,
  no smallint not null check (no between 1 and 64),
  kisi uuid not null, ad text not null,
  ortak boolean not null default false,                  -- bütün sınıf kurabilir mi
  an timestamptz not null default now(),
  primary key (dunya_id, no), unique (dunya_id, kisi)
);
create table if not exists public.pc_canta (
  oyun_id int not null references public.pc_oyun(id) on delete cascade,
  kisi uuid not null, veri jsonb not null, an timestamptz not null default now(),
  primary key (oyun_id, kisi)
);
alter table public.pc_arsa enable row level security;
alter table public.pc_canta enable row level security;
revoke all on public.pc_arsa, public.pc_canta from public, anon, authenticated;

-- ================================================================ 2. YARDIMCILAR (dışarı kapalı)
create or replace function public.pc_esya_olur(e int)   -- sandığa girebilen: çantadaki bloklar ve eldeki eşya (js/pc-dunya.js E)
returns boolean language sql immutable set search_path = public as $$
  select e between 301 and 340 or (e between 2 and 76 and e not between 41 and 47 and e not between 70 and 73)
    or e = any(array[77,93,109,113,117,121,125,126,134,138,143,144,148,156,160,161,162,163,164,168,172,180,184,188,192,200,201,202,203,204,205,206,207,211,
      212,213,216,219,222,223,224,226,228,230,232,234,237,238,239,240,244,248,249])
$$;

create or replace function public.pc_arsa_no(x int, z int)   -- js/pc-dunya.js arsaNo() ile aynı: 0 kasabanın dışı, -1 yol ve çarşı, 1-64 arsa
returns int language sql immutable set search_path = public as $$
  select case when x < -74 or z < -74 or x > 73 or z > 73 then 0
    when (x + 74) / 18 > 7 or (z + 74) / 18 > 7 or (x + 74) % 18 < 4 or (z + 74) % 18 < 4 or ((x + 74) / 18 between 2 and 5 and (z + 74) / 18 between 2 and 5) then -1
    else (z + 74) / 18 * 8 + (x + 74) / 18 + 1 end
$$;

create or replace function public.pc_arsalar(p_dunya int)   -- [arsa, sahibinin adı, ortak mı, sahibinin oyuncu numarası], …
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_array(a.no, a.ad, case when a.ortak then 1 else 0 end, coalesce(k.no, 0)) order by a.no), '[]')
    from public.pc_arsa a join public.pc_dunya d on d.id = a.dunya_id left join public.pc_kisi k on k.oyun_id = d.oyun_id and k.kisi = a.kisi where a.dunya_id = p_dunya
$$;

-- 67'deki işlev; eklenen: kasabada arsa kuralı
create or replace function public.pc_yaz(p_dunya int, p_kisi uuid, p_d int[], p_serbest boolean default false)
returns int[] language plpgsql security definer set search_path = public as $$
declare v_n int := coalesce(cardinality(p_d), 0) / 4; v_bas bigint; r record; v_veri bytea; v_dolu int; v_yeni boolean; v_ret int[] := '{}';
  kx int; kz int; ky int; v_i int; v_eski int; v_arsa int[]; v_kasaba boolean := false; v_a int;   -- v_arsa: kasabada bu kişinin kurabildiği arsalar
begin
  if v_n = 0 then return v_ret; end if;
  if not p_serbest then
    select d.no = 5 and not coalesce(k.ogretmen, false) into v_kasaba from public.pc_dunya d left join public.pc_kisi k on k.oyun_id = d.oyun_id and k.kisi = p_kisi where d.id = p_dunya;
    if v_kasaba then select coalesce(array_agg(a.no), '{}') into v_arsa from public.pc_arsa a where a.dunya_id = p_dunya and (a.kisi = p_kisi or a.ortak); end if;
  end if;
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
    if v_kasaba then                                      -- yol ve çarşı herkesin, arsa sahibinindir; kapıyı ve kolu herkes kullanır
      v_a := public.pc_arsa_no(r.x, r.z);
      if v_a <> 0 and not coalesce(v_a = any(v_arsa), false) and not (v_a > 0 and public.pc_cevrilir(v_eski, r.b)) then v_ret := v_ret || array[r.x, r.y, r.z, v_eski]; continue; end if;
    end if;
    if v_eski = r.b then continue; end if;
    if public.pc_kap_mi(v_eski) and not public.pc_kap_mi(r.b) then      -- dolu sandık kırılmaz; öğretmen geri alırsa içiyle kalkar
      if not p_serbest and exists (select 1 from public.pc_sandik s where s.dunya_id = p_dunya and s.x = r.x and s.z = r.z and (s.y = r.y or (v_eski between 188 and 191 and s.y = r.y - 1)) and cardinality(s.icerik) > 0) then
        v_ret := v_ret || array[r.x, r.y, r.z, v_eski]; continue;
      end if;
      delete from public.pc_sandik s where s.dunya_id = p_dunya and s.x = r.x and s.y = r.y and s.z = r.z;
    end if;
    v_veri := set_byte(v_veri, v_i, r.b); v_dolu := v_dolu + (case when r.b = 255 then 0 else 1 end) - (case when v_eski = 255 then 0 else 1 end);
    insert into public.pc_gunluk (dunya_id, sira, kisi, x, y, z, eski, yeni) values (p_dunya, v_bas + r.no, p_kisi, r.x, r.y, r.z, v_eski, r.b);
  end loop;
  if kx is not null then perform public.pc_parca_yaz(p_dunya, kx, kz, ky, v_veri, v_dolu, v_yeni); end if;
  return v_ret;
end $$;

-- 67'deki işlev; eklenen: sınıf kuralı, buluşma çağrısı, değişen arsalar
create or replace function public.pc_es(p_oyun int, p_kisi uuid, p_ogretmen boolean, p_sira bigint, p_t bigint, p_yol text, p_isaret int, p_d int[], p_yildiz int, p_yn int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; d public.pc_dunya; v_ret int[] := '{}'; r jsonb; v_yapim boolean; v_n int := coalesce(cardinality(p_d), 0) / 4;
  v_once timestamptz := to_timestamp(greatest(coalesce(p_t, 0) - 600, 0) / 1000.0);  -- 0,6 sn pay: aynı anda süren işlemlerin yazdığı kaçmasın, sayfa aynısını iki kez işlemez
  v_yol text := left(regexp_replace(coalesce(p_yol, ''), '[^0-9,;-]', '', 'g'), 400);
  v_x int; v_z int; v_kac int; v_yuk int; v_cg jsonb;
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
    if (not v_yapim and not public.pc_hepsi_cevrilir(d.id, p_d)) or k.kota > 500 or v_x is null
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
      degisti = case when yol is distinct from v_yol or (p_isaret between 1 and 8) then now() else degisti end, yol = v_yol,
      isaret = case when p_isaret between 1 and 8 then p_isaret else isaret end, isaret_an = case when p_isaret between 1 and 8 then now() else isaret_an end
   where oyun_id = p_oyun and kisi = p_kisi;
  if d.sira - coalesce(p_sira, 0) > 4000 then r := jsonb_build_object('tazele', true, 's', d.sira);
  else r := jsonb_build_object('s', d.sira, 'd', (select coalesce(jsonb_agg(v order by g.sira, e.s), '[]') from public.pc_gunluk g, lateral (values (1, g.x), (2, g.y), (3, g.z), (4, g.yeni)) e(s, v)
      where g.dunya_id = d.id and g.sira > p_sira)); end if;
  select count(*) filter (where oyun_id = p_oyun), count(*) into v_kac, v_yuk from public.pc_kisi where son > now() - interval '6 seconds';
  r := r || jsonb_build_object('t', (extract(epoch from now()) * 1000)::bigint, 'y', v_yapim, 'b', extract(epoch from o.bitis - now())::int, 'kac', v_kac, 'ku', o.kural,
    'a', case when v_yuk <= 45 then 1000 when v_yuk <= 90 then 1800 when v_yuk <= 160 then 3000 else 5000 end,
    'n', (select coalesce(jsonb_agg(x.no), '[]') from public.pc_kisi x where x.oyun_id = p_oyun and x.dunya = k.dunya and x.kisi <> p_kisi and x.son > now() - interval '12 seconds'),
    'k', (select coalesce(jsonb_agg(jsonb_build_array(x.no, greatest(0, extract(epoch from now() - x.degisti) * 1000)::int, x.yol, case when x.isaret_an > greatest(v_once, now() - interval '5 seconds') then x.isaret else 0 end)), '[]')
      from public.pc_kisi x where x.oyun_id = p_oyun and x.dunya = k.dunya and x.kisi <> p_kisi and x.son > now() - interval '12 seconds' and x.degisti > v_once));
  if cardinality(v_ret) > 0 then r := r || jsonb_build_object('r', to_jsonb(v_ret)); end if;
  if cardinality(d.yildiz) <> coalesce(p_yn, -1) then r := r || jsonb_build_object('yl', to_jsonb(d.yildiz)); end if;
  if o.cagri is not null and (o.cagri->>'an')::timestamptz > greatest(v_once, now() - interval '20 seconds') and (o.cagri->>'no')::int <> k.no then r := r || jsonb_build_object('c', o.cagri); end if;
  -- buluşma çağrısı (7 meydan, 8 yanıma): çağıran başka dünyada olsa da görünür. [no, ad, işaret, dünya, x, y, z, an]
  select jsonb_agg(jsonb_build_array(x.no, x.ad, x.isaret, x.dunya, split_part(x.yol, ',', 1)::int / 10, split_part(x.yol, ',', 2)::int / 10, split_part(x.yol, ',', 3)::int / 10, extract(epoch from x.isaret_an)::bigint)) into v_cg
    from public.pc_kisi x where x.oyun_id = p_oyun and x.kisi <> p_kisi and x.isaret in (7, 8) and x.isaret_an > greatest(v_once, now() - interval '20 seconds') and x.son > now() - interval '12 seconds' and x.yol ~ '^-?[0-9]{1,6},-?[0-9]{1,6},-?[0-9]{1,6}';
  if v_cg is not null then r := r || jsonb_build_object('cg', v_cg); end if;
  if d.arsa_an > v_once then r := r || jsonb_build_object('ar', public.pc_arsalar(d.id)); end if;
  -- veri payı: kendi satırında birikir, yarım dakikada bir şubenin sayacına eklenir
  k.bayt := k.bayt + octet_length(r::text) + 500;
  if k.bayt_an < now() - interval '30 seconds' then
    insert into public.pc_kullanim as u (ay, oyun_id, bayt) values (date_trunc('month', now())::date, p_oyun, k.bayt) on conflict (ay, oyun_id) do update set bayt = u.bayt + excluded.bayt;
    update public.pc_kisi set bayt = 0, bayt_an = now() where oyun_id = p_oyun and kisi = p_kisi;
  else update public.pc_kisi set bayt = k.bayt where oyun_id = p_oyun and kisi = p_kisi; end if;
  return r;
end $$;

-- 67'deki işlev; eklenen: arsadaki sandık sahibinindir
create or replace function public.pc_sandik_is(p_oyun int, p_kisi uuid, p_ogretmen boolean, p_x int, p_y int, p_z int, p_is text, p_goz int, p_esya int, p_adet int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; v_d int; v_ic int[]; v_ad text; v_yapim boolean; i int; v_e int; v_a int; r jsonb;
begin
  select * into o from public.pc_oyun where id = p_oyun;
  if o.id is null or o.bitis <= now() then raise exception 'Dünya şu an kapalı.'; end if;
  select * into k from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi;
  if k.no is null then raise exception 'Önce dünyaya gir.'; end if;
  select id into v_d from public.pc_dunya where oyun_id = p_oyun and no = k.dunya;
  if p_x is null or p_y is null or p_z is null or p_x not between -1024 and 1023 or p_z not between -1024 and 1023 or p_y not between 1 and 94
     or not public.pc_kap_mi(public.pc_oku(v_d, p_x, p_y, p_z)) then raise exception 'Burada sandık yok.'; end if;
  if k.yol !~ '^-?[0-9]{1,6},-?[0-9]{1,6},-?[0-9]{1,6}' or abs(split_part(k.yol, ',', 1)::int / 10 - p_x) > 12 or abs(split_part(k.yol, ',', 3)::int / 10 - p_z) > 12 then raise exception 'Sandığa biraz yaklaş.'; end if;
  v_yapim := k.yapim and (o.yapim or p_ogretmen);
  if k.dunya = 5 and not p_ogretmen then                  -- arsadaki sandıktan yalnız orada kurabilen alır
    v_a := public.pc_arsa_no(p_x, p_z); if v_a <> 0 and not exists (select 1 from public.pc_arsa a where a.dunya_id = v_d and a.no = v_a and (a.kisi = p_kisi or a.ortak)) then v_yapim := false; end if;
  end if;
  if p_is in ('koy', 'al') then
    if not v_yapim then raise exception '%', case when v_a <> 0 then 'Bu sandık arsanın sahibinin.' else 'Yapım şu an kapalı.' end; end if;
    if p_adet is null or p_adet not between 1 and 99 or p_esya is null then raise exception 'Adet geçersiz.'; end if;
    perform 1 from public.pc_dunya where id = v_d for update;   -- kırma ile aynı kilit: içi dolarken sandık kaybolmaz
    if not public.pc_kap_mi(public.pc_oku(v_d, p_x, p_y, p_z)) then raise exception 'Burada sandık yok.'; end if;
    select icerik into v_ic from public.pc_sandik where dunya_id = v_d and x = p_x and y = p_y and z = p_z for update; v_ic := coalesce(v_ic, '{}');
    if p_is = 'koy' then
      if not public.pc_esya_olur(p_esya) then raise exception 'Bu eşya sandığa konmaz.'; end if;
      for i in 1 .. cardinality(v_ic) / 2 loop
        if v_ic[i * 2 - 1] = p_esya and p_adet > 0 then v_e := least(p_adet, 99 - v_ic[i * 2]); v_ic[i * 2] := v_ic[i * 2] + v_e; p_adet := p_adet - v_e; end if;
      end loop;
      if p_adet > 0 then
        if cardinality(v_ic) >= 36 then raise exception 'Dolu. Önce bir şey al.'; end if;
        v_ic := v_ic || array[p_esya, p_adet];
      end if;
    else
      if p_goz is null or p_goz not between 0 and 17 or v_ic[p_goz * 2 + 1] is distinct from p_esya then raise exception 'Bunu az önce biri aldı.'; end if;
      if v_ic[p_goz * 2 + 2] > p_adet then v_ic[p_goz * 2 + 2] := v_ic[p_goz * 2 + 2] - p_adet;
      else v_ic := v_ic[1:p_goz * 2] || v_ic[p_goz * 2 + 3:]; end if;
    end if;
    insert into public.pc_sandik as s (dunya_id, x, y, z, icerik, kisi, ad) values (v_d, p_x, p_y, p_z, v_ic, p_kisi, k.ad)
    on conflict (dunya_id, x, y, z) do update set icerik = excluded.icerik, kisi = excluded.kisi, ad = excluded.ad, an = now();
  end if;
  select icerik, ad into v_ic, v_ad from public.pc_sandik where dunya_id = v_d and x = p_x and y = p_y and z = p_z;
  r := jsonb_strip_nulls(jsonb_build_object('ic', to_jsonb(coalesce(v_ic, '{}')), 'y', v_yapim, 'kim', v_ad));
  update public.pc_kisi set bayt = bayt + octet_length(r::text) + 500 where oyun_id = p_oyun and kisi = p_kisi;
  return r;
end $$;

-- 69'daki işlev; eklenen: 5. dünya, sınıf kuralı, arsalar ve çanta
create or replace function public.pc_gir(p_oyun int, p_kisi uuid, p_ad text, p_ogretmen boolean, p_gor text, p_no int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; d public.pc_dunya; k public.pc_kisi; v_canta jsonb; v_gor text := left(regexp_replace(coalesce(p_gor, ''), '[^0-9-]', '', 'g'), 12);
begin
  if p_no is null or p_no not between 0 and 5 then raise exception 'Böyle bir dünya yok.'; end if;
  select * into o from public.pc_oyun where id = p_oyun;
  if o.bitis <= now() then raise exception 'Dünya şu an kapalı.'; end if;
  d := public.pc_dunyasi(p_oyun, p_no);
  select c.veri into v_canta from public.pc_canta c where c.oyun_id = p_oyun and c.kisi = p_kisi;
  perform pg_advisory_xact_lock(8265, p_oyun);           -- oyuncu numaraları çakışmasın
  if (select count(*) from public.pc_kisi where oyun_id = p_oyun and kisi <> p_kisi and son > now() - interval '15 seconds') >= 40 then raise exception 'Dünya dolu (40 kişi).'; end if;
  insert into public.pc_kisi as x (oyun_id, kisi, no, ad, ogretmen, gor, dunya)
  values (p_oyun, p_kisi, (select coalesce(max(no), 0) + 1 from public.pc_kisi where oyun_id = p_oyun), left(p_ad, 60), p_ogretmen, v_gor, p_no)
  on conflict (oyun_id, kisi) do update set ad = excluded.ad, gor = excluded.gor, dunya = excluded.dunya, yol = '', son = now(), degisti = now()
  returning * into k;
  return jsonb_build_object('no', k.no, 'dunya', p_no, 'tohum', d.tohum, 'sira', d.sira, 'yildiz', to_jsonb(d.yildiz), 'yapim', k.yapim and (o.yapim or p_ogretmen),
    'kalan', extract(epoch from o.bitis - now())::int, 't', (extract(epoch from now()) * 1000)::bigint, 'k', left(md5('pc:' || p_oyun || ':' || p_kisi), 12), 'ku', o.kural, 'arsa', case when p_no = 5 then public.pc_arsalar(d.id) else '[]'::jsonb end)
    || case when v_canta is null then '{}'::jsonb else jsonb_build_object('c', v_canta) end;
end $$;

-- 65'teki işlevler; değişen: çağrı 5. dünyadan da yapılır; dünya açılırken silinmiş öğrencinin çantası temizlenir
create or replace function public.ogt_pc_cagir(p_sube uuid, p_dunya int, p_x int, p_y int, p_z int)
returns void language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  update public.pc_oyun set cagri = jsonb_build_object('no', (select no from public.pc_kisi where oyun_id = v and kisi = auth.uid()), 'dunya', least(5, greatest(0, p_dunya)),
    'x', least(1023, greatest(-1024, p_x)), 'y', least(200, greatest(1, p_y)), 'z', least(1023, greatest(-1024, p_z)), 'an', now()) where id = v;
end $$;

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
    delete from public.pc_canta c where c.an < now() - interval '1 year' or not (exists (select 1 from public.ogrenciler g where g.id = c.kisi) or exists (select 1 from public.profiller p where p.id = c.kisi));   -- silinen öğrencinin çantası ve arsası da gider
    delete from public.pc_arsa a where not exists (select 1 from public.ogrenciler g where g.id = a.kisi);
    delete from public.pc_kullanim where ay < date_trunc('month', now())::date - interval '1 year';
  end if;
  return public.ogt_pc_subeler();
end $$;

-- ================================================================ 3. ARSA, ÇANTA, KURAL
-- p_is: bak, al, birak, ortak. Dönen: bütün arsaların listesi. Öğretmen arsa almaz; istediği arsayı boşaltır.
create or replace function public.pc_arsa_is(p_oyun int, p_kisi uuid, p_ogretmen boolean, p_is text, p_arsa int, p_ortak boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; v_d int; v_n int;
begin
  select * into o from public.pc_oyun where id = p_oyun;
  if o.id is null or o.bitis <= now() then raise exception 'Dünya şu an kapalı.'; end if;
  select * into k from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi;
  if k.no is null then raise exception 'Önce dünyaya gir.'; end if;
  v_d := (public.pc_dunyasi(p_oyun, 5)).id;
  if p_is = 'al' then
    if p_ogretmen then raise exception 'Arsa öğrenciler içindir.'; end if;
    if p_arsa is null or p_arsa not between 1 and 64 or public.pc_arsa_no(-74 + (p_arsa - 1) % 8 * 18 + 4, -74 + (p_arsa - 1) / 8 * 18 + 4) <> p_arsa then raise exception 'Böyle bir arsa yok.'; end if;
    if exists (select 1 from public.pc_arsa where dunya_id = v_d and kisi = p_kisi) then raise exception 'Zaten bir arsan var. Yenisi için önce onu bırak.'; end if;
    insert into public.pc_arsa (dunya_id, no, kisi, ad) values (v_d, p_arsa, p_kisi, k.ad) on conflict do nothing;
    get diagnostics v_n = row_count; if v_n = 0 then raise exception 'Bu arsayı az önce biri aldı.'; end if;
  elsif p_is = 'birak' then
    delete from public.pc_arsa where dunya_id = v_d and no = p_arsa and (kisi = p_kisi or p_ogretmen);
    get diagnostics v_n = row_count; if v_n = 0 then raise exception 'Bu arsa senin değil.'; end if;
  elsif p_is = 'ortak' then
    update public.pc_arsa set ortak = coalesce(p_ortak, false) where dunya_id = v_d and no = p_arsa and kisi = p_kisi;
    get diagnostics v_n = row_count; if v_n = 0 then raise exception 'Bu arsa senin değil.'; end if;
  end if;
  if p_is in ('al', 'birak', 'ortak') then update public.pc_dunya set arsa_an = clock_timestamp() where id = v_d; end if;
  return public.pc_arsalar(v_d);
end $$;

create or replace function public.pc_canta_yaz(p_oyun int, p_kisi uuid, p_veri jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi) then raise exception 'Önce dünyaya gir.'; end if;
  if p_veri is null or jsonb_typeof(p_veri) <> 'object' or length(p_veri::text) > 6000 or p_veri::text !~ '^[a-z0-9_{}":,. \[\]-]*$' or p_veri::text ~ '[a-z]{9}' then raise exception 'Çanta kaydedilemedi.'; end if;   -- serbest yazı girmez: yalnız kısa anahtarlar ve sayılar
  insert into public.pc_canta as c (oyun_id, kisi, veri) values (p_oyun, p_kisi, p_veri)
  on conflict (oyun_id, kisi) do update set veri = excluded.veri, an = now() where c.an < now() - interval '3 seconds';
end $$;

create or replace function public.ogr_pc_arsa(p_token text, p_is text, p_arsa int default 0, p_ortak boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_arsa_is(k.o_oyun, k.o_kisi, false, p_is, p_arsa, p_ortak); end $$;

create or replace function public.ogt_pc_arsa(p_sube uuid, p_is text, p_arsa int default 0, p_ortak boolean default false)
returns jsonb language sql security definer set search_path = public as $$ select public.pc_arsa_is(public.pc_ogretmen(p_sube), auth.uid(), true, p_is, p_arsa, p_ortak) $$;

create or replace function public.ogr_pc_canta(p_token text, p_veri jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); perform public.pc_canta_yaz(k.o_oyun, k.o_kisi, p_veri); end $$;

create or replace function public.ogt_pc_canta(p_sube uuid, p_veri jsonb)
returns void language sql security definer set search_path = public as $$ select public.pc_canta_yaz(public.pc_ogretmen(p_sube), auth.uid(), p_veri) $$;

create or replace function public.ogt_pc_kural(p_sube uuid, p_kural int)
returns int language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  if p_kural is null or p_kural not between 0 and 15 or p_kural & 6 = 6 then raise exception 'Kural geçersiz.'; end if;
  update public.pc_oyun set kural = p_kural where id = v; return p_kural;
end $$;


-- ================================================================ YETKİLER
revoke all on function public.pc_esya_olur(int), public.pc_arsa_no(int, int), public.pc_arsalar(int), public.pc_yaz(int, uuid, int[], boolean), public.pc_es(int, uuid, boolean, bigint, bigint, text, int, int[], int, int),
  public.pc_sandik_is(int, uuid, boolean, int, int, int, text, int, int, int), public.pc_gir(int, uuid, text, boolean, text, int), public.pc_arsa_is(int, uuid, boolean, text, int, boolean), public.pc_canta_yaz(int, uuid, jsonb),
  public.ogr_pc_arsa(text, text, int, boolean), public.ogt_pc_arsa(uuid, text, int, boolean), public.ogr_pc_canta(text, jsonb), public.ogt_pc_canta(uuid, jsonb), public.ogt_pc_kural(uuid, int),
  public.ogt_pc_cagir(uuid, int, int, int, int), public.ogt_pc_ac(uuid, int) from public, anon, authenticated;
grant execute on function public.ogr_pc_arsa(text, text, int, boolean), public.ogr_pc_canta(text, jsonb) to anon, authenticated;
grant execute on function public.ogt_pc_arsa(uuid, text, int, boolean), public.ogt_pc_canta(uuid, jsonb), public.ogt_pc_kural(uuid, int), public.ogt_pc_cagir(uuid, int, int, int, int), public.ogt_pc_ac(uuid, int) to authenticated;

commit;
