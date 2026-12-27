-- 78_polatcraft_guc.sql · PolatCraft: yay, seviye, güç masası, iksir ve sınıfça uyuma (docs/MIMARI.md 6.58.5)
--   * İki yeni blok (250 güç masası, 251 iksir kazanı) ve on iki yeni eşya (341-352) dünyaya konur, sandığa girer.
--   * Seviye ve güçler çantanın içinde sayı olarak durur (pc_canta); yeni tablo yoktur.
--   * Gece yatağa yatılır. O dünyadakilerin en az yarısı yatınca o dünyanın saati sabaha alınır (pc_dunya.kayma). Öğretmen geceyi tek başına da bitirebilir.
-- Değişen işlevler: pc_blok_olur, pc_esya_olur, pc_es, pc_gir (imzaları aynı; eski sayfa yeni işlevlerle çalışır). Yeni: pc_sabah, ogr_pc_sabah, ogt_pc_sabah.
-- Tekrar çalıştırılabilir. Önce 65, 66, 67, 69, 74.
begin;

alter table public.pc_dunya add column if not exists kayma int not null default 0;   -- saat kaç saniye ileri alındı

create or replace function public.pc_blok_olur(b int)   -- js/pc-dunya.js koyulur() ile aynı
returns boolean language sql immutable set search_path = public as $$
  select b = 0 or (b between 2 and 251 and b not between 41 and 47)
$$;

create or replace function public.pc_esya_olur(e int)   -- sandığa girebilen: çantadaki bloklar ve eldeki eşya (js/pc-dunya.js E)
returns boolean language sql immutable set search_path = public as $$
  select e between 301 and 352 or (e between 2 and 76 and e not between 41 and 47 and e not between 70 and 73)
    or e = any(array[77,93,109,113,117,121,125,126,134,138,143,144,148,156,160,161,162,163,164,168,172,180,184,188,192,200,201,202,203,204,205,206,207,211,
      212,213,216,219,222,223,224,226,228,230,232,234,237,238,239,240,244,248,249,250,251])
$$;

-- 74'teki işlev; eklenen: ky (bu dünyanın saat kayması)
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
  r := r || jsonb_build_object('t', (extract(epoch from now()) * 1000)::bigint, 'y', v_yapim, 'b', extract(epoch from o.bitis - now())::int, 'kac', v_kac, 'ku', o.kural, 'ky', d.kayma,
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

-- 74'teki işlev; eklenen: ky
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
    'kalan', extract(epoch from o.bitis - now())::int, 't', (extract(epoch from now()) * 1000)::bigint, 'k', left(md5('pc:' || p_oyun || ':' || p_kisi), 12), 'ku', o.kural, 'ky', d.kayma, 'arsa', case when p_no = 5 then public.pc_arsalar(d.id) else '[]'::jsonb end)
    || case when v_canta is null then '{}'::jsonb else jsonb_build_object('c', v_canta) end;
end $$;

/* Sabah: gün 1200 saniyedir, gece 762-1038 arasıdır (js/polatcraft.js geceMi). Yatanlar yolun ilk örneğinin 5. sayısındadır (PCKural.durumYaz, 8 biti).
   Dönen: dünyanın saat kayması; gece değilse ya da yeterli kişi yatmadıysa değişmez. */
create or replace function public.pc_sabah(p_oyun int, p_kisi uuid, p_zorla boolean)
returns int language plpgsql security definer set search_path = public as $$
declare o public.pc_oyun; k public.pc_kisi; d public.pc_dunya; v_g int; v_kisi int; v_yatan int; v_ben boolean;
begin
  select * into o from public.pc_oyun where id = p_oyun;
  if o.id is null or o.bitis <= now() then raise exception 'Dünya şu an kapalı.'; end if;
  select * into k from public.pc_kisi where oyun_id = p_oyun and kisi = p_kisi;
  if k.no is null then raise exception 'Önce dünyaya gir.'; end if;
  select * into d from public.pc_dunya where oyun_id = p_oyun and no = k.dunya for update;
  v_g := ((extract(epoch from now())::bigint + d.kayma) % 1200)::int;
  if d.no = 4 or v_g not between 755 and 1045 then return d.kayma; end if;
  if not p_zorla then
    select count(*), count(*) filter (where x.uyur), coalesce(bool_or(x.uyur and x.kisi = p_kisi), false) into v_kisi, v_yatan, v_ben from (
      select kisi, split_part(yol, ';', 1) ~ '^-?[0-9]+,-?[0-9]+,-?[0-9]+,-?[0-9]+,[0-9]{1,6}(,|$)' and (coalesce(nullif(substring(split_part(yol, ';', 1) from '^(?:-?[0-9]+,){4}([0-9]{1,6})(?:,|$)'), ''), '0')::int / 4000) & 8 = 8 as uyur
        from public.pc_kisi where oyun_id = p_oyun and dunya = k.dunya and son > now() - interval '12 seconds') x;
    if not v_ben or v_yatan * 2 < v_kisi then return d.kayma; end if;
  end if;
  update public.pc_dunya set kayma = (d.kayma + 1260 - v_g) % 1200000 where id = d.id returning kayma into v_g;
  return v_g;
end $$;

create or replace function public.ogr_pc_sabah(p_token text)
returns int language plpgsql security definer set search_path = public as $$
declare k record; begin select * into k from public.pc_ogrenci(p_token); return public.pc_sabah(k.o_oyun, k.o_kisi, false); end $$;

create or replace function public.ogt_pc_sabah(p_sube uuid)
returns int language sql security definer set search_path = public as $$ select public.pc_sabah(public.pc_ogretmen(p_sube), auth.uid(), true) $$;

-- ================================================================ YETKİLER
revoke all on function public.pc_blok_olur(int), public.pc_esya_olur(int), public.pc_es(int, uuid, boolean, bigint, bigint, text, int, int[], int, int), public.pc_gir(int, uuid, text, boolean, text, int),
  public.pc_sabah(int, uuid, boolean), public.ogr_pc_sabah(text), public.ogt_pc_sabah(uuid) from public, anon, authenticated;
grant execute on function public.ogr_pc_sabah(text) to anon, authenticated;
grant execute on function public.ogt_pc_sabah(uuid) to authenticated;

commit;
