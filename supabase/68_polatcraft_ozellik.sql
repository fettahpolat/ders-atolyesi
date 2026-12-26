-- Ders Atölyesi · 68: PolatCraft'a tarla, düzenek, ray, asansör, tablo ve macera eşyası
-- Fettah'ın isteği (2026-12-26): "minecrafta ne kadar özellik varsa ekle". Canavar, silah, can ve ölüm yoktur; serbest yazı yoktur.
-- Kural:
--   * Yeni blok numaraları 212-249; 250-254 boştur, 255 doğal hal demektir. Yeni tablo ve yeni istek yok.
--   * Düzenekte çift numara kapalı, bir fazlası açıktır. Yapım kapalıyken kapı gibi kol, düğme, levha ve bağlı lambalar da çalışır; bir seferde en çok 80 blok.
--   * Taşıt ve evcil hayvan, yolun (p_yol) ilk örneğine eklenen iki sayıyla gider; sunucu onu zaten yalnız rakam olarak saklar.
--   * Giriş yanıtına "k" eklenir: tarayıcıdaki çantanın kime ait olduğunu ayıran, kimliği açığa vurmayan özet. Aynı bilgisayarı kullanan iki öğrencinin çantası karışmaz.
-- Değişen işlevler: pc_blok_olur, pc_esya_olur, pc_cevrilir, pc_hepsi_cevrilir, pc_gir (imzaları aynı). Tekrar çalıştırılabilir. Önce 65, 66, 67.

begin;

create or replace function public.pc_blok_olur(b int)   -- js/pc-dunya.js koyulur() ile aynı
returns boolean language sql immutable set search_path = public as $$
  select b = 0 or (b between 2 and 249 and b not between 41 and 47)
$$;

create or replace function public.pc_esya_olur(e int)   -- sandığa girebilen: çantadaki bloklar ve eldeki eşya (js/pc-dunya.js E)
returns boolean language sql immutable set search_path = public as $$
  select e between 301 and 329 or (e between 2 and 76 and e not between 41 and 47 and e not between 70 and 73)
    or e = any(array[77,93,109,113,117,121,125,126,134,138,143,144,148,156,160,161,162,163,164,168,172,180,184,188,192,200,201,202,203,204,205,206,207,211,
      212,213,216,219,222,223,224,226,228,230,232,234,237,238,239,240,244,248,249])
$$;

create or replace function public.pc_cevrilir(a int, b int)   -- a ile b aynı eşyanın açık ve kapalı hali mi
returns boolean language sql immutable set search_path = public as $$
  select exists (select 1 from (values (77, 92), (93, 108), (126, 133), (172, 179), (192, 199)) v(i, s) where a between i and s and b = i + ((a - i) # 4))
    or (a between 70 and 73 and b = (a # 1))              -- 66'nın kapısı
    or (a between 224 and 237 and b = (a # 1))            -- kablo, kol, düğme, levha, lamba, VE, DEĞİL
$$;

create or replace function public.pc_hepsi_cevrilir(p_dunya int, p_d int[])
returns boolean language sql stable security definer set search_path = public as $$
  select cardinality(p_d) between 4 and 320 and coalesce((select bool_and(public.pc_cevrilir(public.pc_oku(p_dunya, p_d[g * 4 - 3], p_d[g * 4 - 2], p_d[g * 4 - 1]), p_d[g * 4]))
    from generate_series(1, cardinality(p_d) / 4) g), false)
$$;

-- 65'teki işlev; eklenen: "k"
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
    'kalan', extract(epoch from o.bitis - now())::int, 't', (extract(epoch from now()) * 1000)::bigint, 'k', left(md5('pc:' || p_oyun || ':' || p_kisi), 12));
end $$;

revoke all on function public.pc_blok_olur(int), public.pc_esya_olur(int), public.pc_cevrilir(int, int), public.pc_hepsi_cevrilir(int, int[]), public.pc_gir(int, uuid, text, boolean, text, int) from public, anon, authenticated;

commit;
