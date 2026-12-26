-- Ders Atölyesi · 67: PolatCraft'a kapı, sandık ve ev eşyası
-- Fettah'ın isteği (2026-12-26): "Oyunda kapı sandık eşyalar gibi şeyler yok"; öğrencisi ocak, tezgâh, mutfak eşyası, yemek, koltuk istedi; masa da eklensin.
-- Kural:
--   * Kapı, çit kapısı, ocak ve televizyonun açık/kapalı hali blok numarasındadır; ötekilere blok değişikliği gibi gider (yeni istek yok).
--     Öğretmen yapımı durdurunca da kapı açılır, ama bir şey koyulup kırılamaz.
--   * Sandığın, buzdolabının ve üst dolabın içi pc_sandik'tedir: 18 göz, gözde en çok 99. Bütün şube ortak kullanır, son dokunanın adı görünür.
--     Koyma ve alma satır kilidiyle sırayla işler: aynı eşyayı iki öğrenci birden alamaz. Yapım kapalıyken yalnız bakılır.
--   * İçi dolu sandık kırılmaz. Öğretmen geri alırsa içindekiyle birlikte kalkar.
-- Yeni tablo (doğrudan erişim yok): pc_sandik. Değişen işlevler: pc_blok_olur, pc_yaz, pc_es (imzaları aynı). Tekrar çalıştırılabilir. Önce 65 ve 66.

begin;

create table if not exists public.pc_sandik (
  dunya_id int not null references public.pc_dunya(id) on delete cascade,
  x smallint not null, y smallint not null, z smallint not null,
  icerik int[] not null default '{}',                    -- eşya, adet, eşya, adet, …
  kisi uuid, ad text, an timestamptz not null default now(),   -- son dokunan
  primary key (dunya_id, x, y, z)
);
alter table public.pc_sandik enable row level security;
revoke all on public.pc_sandik from public, anon, authenticated;

create or replace function public.pc_blok_olur(b int)   -- js/pc-dunya.js koyulur() ile aynı
returns boolean language sql immutable set search_path = public as $$
  select b = 0 or (b between 2 and 211 and b not between 41 and 47)
$$;

create or replace function public.pc_esya_olur(e int)   -- sandığa girebilen: çantadaki bloklar ve eldeki eşya (js/pc-dunya.js E)
returns boolean language sql immutable set search_path = public as $$
  select e between 301 and 310 or (e between 2 and 76 and e not between 41 and 47 and e not between 70 and 73)
    or e = any(array[77,93,109,113,117,121,125,126,134,138,143,144,148,156,160,161,162,163,164,168,172,180,184,188,192,200,201,202,203,204,205,206,207,211])
$$;

create or replace function public.pc_kap_mi(b int)      -- içine eşya konan: sandık, buzdolabı, üst dolap
returns boolean language sql immutable set search_path = public as $$
  select b between 109 and 112 or b between 188 and 191 or b between 207 and 210
$$;

create or replace function public.pc_cevrilir(a int, b int)   -- a ile b aynı eşyanın açık ve kapalı hali mi
returns boolean language sql immutable set search_path = public as $$
  select exists (select 1 from (values (77, 92), (93, 108), (126, 133), (172, 179), (192, 199)) v(i, s) where a between i and s and b = i + ((a - i) # 4))
    or (a between 70 and 73 and b = (a # 1))              -- 66'nın kapısı
$$;

create or replace function public.pc_oku(p_dunya int, p_x int, p_y int, p_z int)   -- 255: doğal hali
returns int language sql stable security definer set search_path = public as $$
  select coalesce((select get_byte(veri, (p_y & 15) * 256 + (p_z & 15) * 16 + (p_x & 15)) from public.pc_parca
    where dunya_id = p_dunya and cx = p_x >> 4 and cz = p_z >> 4 and cy = p_y >> 4), 255)
$$;

create or replace function public.pc_hepsi_cevrilir(p_dunya int, p_d int[])
returns boolean language sql stable security definer set search_path = public as $$
  select cardinality(p_d) between 4 and 32 and coalesce((select bool_and(public.pc_cevrilir(public.pc_oku(p_dunya, p_d[g * 4 - 3], p_d[g * 4 - 2], p_d[g * 4 - 1]), p_d[g * 4]))
    from generate_series(1, cardinality(p_d) / 4) g), false)
$$;

-- 65'teki işlev; eklenen: dolu sandık kırılmaz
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

-- 65'teki işlev; eklenen: yapım kapalıyken yalnız aç/kapa değişikliği geçer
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

-- Sandık: p_is 'bak', 'koy' (p_esya'dan p_adet), 'al' (p_goz'daki p_esya'dan p_adet). Dönen: {ic: içerik, y: değiştirebilir mi, kim: son dokunan}
create or replace function public.pc_sandik_is(p_oyun int, p_kisi uuid, p_ogretmen boolean, p_x int, p_y int, p_z int, p_is text, p_goz int, p_esya int, p_adet int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; v_d int; v_ic int[]; v_ad text; v_yapim boolean; i int; v_e int; r jsonb;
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
  if p_is in ('koy', 'al') then
    if not v_yapim then raise exception 'Yapım şu an kapalı.'; end if;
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

create or replace function public.ogr_pc_sandik(p_token text, p_x int, p_y int, p_z int, p_is text default 'bak', p_goz int default 0, p_esya int default 0, p_adet int default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_sandik_is(k.o_oyun, k.o_kisi, false, p_x, p_y, p_z, p_is, p_goz, p_esya, p_adet); end $$;

create or replace function public.ogt_pc_sandik(p_sube uuid, p_x int, p_y int, p_z int, p_is text default 'bak', p_goz int default 0, p_esya int default 0, p_adet int default 1)
returns jsonb language sql security definer set search_path = public as $$ select public.pc_sandik_is(public.pc_ogretmen(p_sube), auth.uid(), true, p_x, p_y, p_z, p_is, p_goz, p_esya, p_adet) $$;

revoke all on function public.pc_blok_olur(int), public.pc_esya_olur(int), public.pc_kap_mi(int), public.pc_cevrilir(int, int), public.pc_oku(int, int, int, int), public.pc_hepsi_cevrilir(int, int[]),
  public.pc_yaz(int, uuid, int[], boolean), public.pc_es(int, uuid, boolean, bigint, bigint, text, int, int[], int, int),
  public.pc_sandik_is(int, uuid, boolean, int, int, int, text, int, int, int),
  public.ogr_pc_sandik(text, int, int, int, text, int, int, int), public.ogt_pc_sandik(uuid, int, int, int, text, int, int, int) from public, anon, authenticated;
grant execute on function public.ogr_pc_sandik(text, int, int, int, text, int, int, int) to anon, authenticated;
grant execute on function public.ogt_pc_sandik(uuid, int, int, int, text, int, int, int) to authenticated;

commit;
