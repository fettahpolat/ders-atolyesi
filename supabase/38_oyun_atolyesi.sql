-- Ders Atölyesi · 38: Oyun atölyesi (öğretmen içeriği bir kez girer, öğrenci aynı içeriği farklı oyunlarla oynar)
-- Fettah'ın isteği (2026-12-23): "wordwall.net gibi bir sistemi kendi sitemize çocuklar için kuralım".
-- Kural:
--   * Öğretmen bir oyun içeriği hazırlar. Dört tür var: cift (kelime ve anlamı), soru (şıklı soru), grup (gruplara
--     ayırma), sira (adımları sıralama). Türüne uyan bütün oyunlar aynı içerikle oynanır (oyun_uygun).
--   * İçeriği kendi şubesine verir; isterse son gün koyar, hangi oyunların açık olacağını seçer.
--   * Öğrenci yalnız kendi şubesine, o şubenin öğretmeninin verdiği açık oyunları görür ve oynar.
--   * Sonucu yalnız öğrencinin kendisi ve şubenin öğretmeni görür. Öğrenciler arasında sıralama yoktur.
--   * Oyun bir alıştırmadır: doğru sayısı tarayıcıda hesaplanır, not yerine geçmez; kazanimlar, konu_anlama ve
--     konu sınavına yazmaz (6.16 kuralı).
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC): oyun_setleri, oyun_atamalari, oyun_sonuclari.
-- Modül: oyun (panelden kapatılabilir). Mevcut hiçbir tablo, satır ya da işlev değişmez. Tekrar çalıştırılabilir.
-- Her UPDATE/DELETE'te WHERE var (Supabase safeupdate).

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('oyun', 'Oyun atölyesi', 'Öğretmen soruları ya da kelimeleri bir kez girer, öğrenciler aynı içeriği farklı oyunlarla oynar; öğretmen sonuçları görür.', 'ogretmen', null, 85, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.oyun_setleri (
  id          uuid primary key default gen_random_uuid(),
  ogretmen_id uuid not null references public.profiller(id) on delete cascade,
  ders_id     uuid references public.dersler(id) on delete set null,
  baslik      text not null check (char_length(baslik) between 2 and 80),
  tur         text not null check (tur in ('cift', 'soru', 'grup', 'sira')),
  icerik      jsonb not null,
  madde       smallint not null check (madde between 1 and 60),
  surum       int not null default 1,          -- içerik her değişince artar (madde sıraları sonuçla karışmasın)
  aktif       boolean not null default true,   -- false: öğretmen sildi
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now()
);
create index if not exists oyun_setleri_ogretmen_idx on public.oyun_setleri (ogretmen_id) where aktif;
create index if not exists oyun_setleri_ders_idx on public.oyun_setleri (ders_id);

create table if not exists public.oyun_atamalari (
  id         uuid primary key default gen_random_uuid(),
  set_id     uuid not null references public.oyun_setleri(id) on delete cascade,
  sube_id    uuid not null references public.subeler(id) on delete cascade,
  oyunlar    text[] not null,
  son_tarih  date,
  aktif      boolean not null default true,
  olusturma  timestamptz not null default now(),
  unique (set_id, sube_id)
);
create index if not exists oyun_atamalari_sube_idx on public.oyun_atamalari (sube_id) where aktif;

create table if not exists public.oyun_sonuclari (
  id         bigint generated always as identity primary key,
  atama_id   uuid not null references public.oyun_atamalari(id) on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  oyun       text not null,
  dogru      smallint not null,               -- ilk denemede doğru yapılan madde
  toplam     smallint not null check (toplam between 1 and 60),
  hamle      smallint,                        -- yalnız hafıza kartlarında
  sure       int not null check (sure between 0 and 7200),
  yanlis     smallint[] not null default '{}', -- yanlış yapılan maddelerin sırası (0'dan)
  surum      int not null default 1,
  zaman      timestamptz not null default now(),
  check (dogru between 0 and toplam)
);
create index if not exists oyun_sonuclari_atama_idx on public.oyun_sonuclari (atama_id, ogrenci_id);
create index if not exists oyun_sonuclari_ogrenci_idx on public.oyun_sonuclari (ogrenci_id, zaman);

alter table public.oyun_setleri   enable row level security;
alter table public.oyun_atamalari enable row level security;
alter table public.oyun_sonuclari enable row level security;
revoke all on public.oyun_setleri, public.oyun_atamalari, public.oyun_sonuclari from public, anon, authenticated;

-- ================================================================ 2. YARDIMCILAR (dışarı kapalı)
-- İçerik türüne uyan oyunlar. Yeni oyun eklenince burası ve js/oyun-motor.js DA_OYUN_TUR birlikte değişir.
create or replace function public.oyun_uygun(p_tur text)
returns text[] language sql immutable set search_path = public as $$
  select case p_tur
    when 'cift' then array['eslestir', 'yaris', 'balon', 'hafiza', 'kelime', 'kutu']
    when 'soru' then array['yaris', 'balon', 'kutu']
    when 'grup' then array['grup', 'yaris', 'balon', 'kutu']
    when 'sira' then array['sira', 'yaris']
    else array[]::text[] end
$$;

create or replace function public.oyun_metin(p jsonb, p_en int, p_ne text)
returns text language plpgsql immutable set search_path = public as $$
declare v text;
begin
  if p is null or jsonb_typeof(p) <> 'string' then raise exception '% boş olamaz.', p_ne; end if;
  v := btrim(regexp_replace(p #>> '{}', '\s+', ' ', 'g'));
  if v = '' then raise exception '% boş olamaz.', p_ne; end if;
  if char_length(v) > p_en then raise exception '% en çok % harf olabilir: "%…"', p_ne, p_en, left(v, 30); end if;
  return v;
end $$;

-- İçeriği denetler ve yalnız bilinen alanlarla yeniden kurar.
create or replace function public.oyun_icerik(p_tur text, p jsonb)
returns jsonb language plpgsql immutable set search_path = public as $$
declare m jsonb; l jsonb := '[]'; g jsonb := '[]'; x jsonb; c jsonb; i int := 0; n int; v_g int; a text; b text; v_a text[] := '{}'; v_b text[] := '{}'; v_say int[];
begin
  if p is null or jsonb_typeof(p) <> 'object' or jsonb_typeof(p->'maddeler') is distinct from 'array' then raise exception 'İçerik okunamadı.'; end if;
  if public.oyun_uygun(p_tur) = '{}' then raise exception 'İçerik türünü seç.'; end if;
  m := p->'maddeler'; n := jsonb_array_length(m);
  if n < 3 then raise exception 'En az 3 madde yaz.'; end if;
  if n > 40 then raise exception 'En çok 40 madde olabilir.'; end if;

  if p_tur = 'grup' then
    if jsonb_typeof(p->'gruplar') is distinct from 'array' or jsonb_array_length(p->'gruplar') not between 2 and 5 then
      raise exception 'Grup sayısı 2 ile 5 arasında olmalı.';
    end if;
    for x in select value from jsonb_array_elements(p->'gruplar') loop
      a := public.oyun_metin(x, 40, 'Grup adı');
      if a = any (v_a) then raise exception 'Aynı grup adı iki kez yazılmış: %', a; end if;
      v_a := v_a || a; g := g || to_jsonb(a);
    end loop;
    v_say := array_fill(0, array[cardinality(v_a)]);
  end if;

  for x in select value from jsonb_array_elements(m) loop
    i := i + 1;
    if jsonb_typeof(x) <> 'object' then raise exception '%. madde okunamadı.', i; end if;
    if p_tur = 'cift' then
      a := public.oyun_metin(x->'a', 80, i || '. kelime'); b := public.oyun_metin(x->'b', 160, i || '. karşılık');
      if a = any (v_a) then raise exception 'Aynı kelime iki kez yazılmış: %', a; end if;
      if b = any (v_b) then raise exception 'Aynı karşılık iki kez yazılmış: %', b; end if;
      v_a := v_a || a; v_b := v_b || b;
      l := l || jsonb_build_object('a', a, 'b', b);
    elsif p_tur = 'soru' then
      a := public.oyun_metin(x->'s', 200, i || '. soru');
      if jsonb_typeof(x->'c') is distinct from 'array' or jsonb_array_length(x->'c') not between 2 and 4 then
        raise exception '%. soruda 2 ile 4 arasında şık olmalı.', i;
      end if;
      select jsonb_agg(public.oyun_metin(value, 100, i || '. sorunun şıkkı') order by ordinality) into c
        from jsonb_array_elements(x->'c') with ordinality;
      if (select count(distinct value) from jsonb_array_elements(c)) < jsonb_array_length(c) then raise exception '%. soruda aynı şık iki kez yazılmış.', i; end if;
      if jsonb_typeof(x->'d') is distinct from 'number' or (x->>'d') !~ '^[0-3]$' or (x->>'d')::int >= jsonb_array_length(c) then
        raise exception '%. sorunun doğru şıkkını işaretle.', i;
      end if;
      l := l || jsonb_build_object('s', a, 'c', c, 'd', (x->>'d')::int);
    elsif p_tur = 'grup' then
      b := public.oyun_metin(x->'m', 80, i || '. madde');
      if b = any (v_b) then raise exception 'Aynı madde iki kez yazılmış: %', b; end if;
      if jsonb_typeof(x->'g') is distinct from 'number' or (x->>'g') !~ '^[0-4]$' or (x->>'g')::int >= cardinality(v_a) then
        raise exception '%. maddenin grubunu seç.', i;
      end if;
      v_b := v_b || b; v_g := (x->>'g')::int; v_say[v_g + 1] := v_say[v_g + 1] + 1;
      l := l || jsonb_build_object('m', b, 'g', v_g);
    else
      l := l || jsonb_build_object('m', public.oyun_metin(x->'m', 120, i || '. adım'));
    end if;
  end loop;
  if p_tur = 'grup' then
    if 0 = any (v_say) then raise exception 'Her grupta en az bir madde olmalı: "%" boş.', v_a[array_position(v_say, 0)]; end if;
    return jsonb_build_object('gruplar', g, 'maddeler', l);
  end if;
  return jsonb_build_object('maddeler', l);
end $$;

create or replace function public.oyun_bugun()
returns date language sql stable set search_path = public as $$ select (now() at time zone 'Europe/Istanbul')::date $$;

-- Atama öğrenciye açık mı: kendi şubesi, şubenin şimdiki öğretmeninin içeriği, silinmemiş, son günü geçmemiş.
create or replace function public.oyun_acik_mi(p_atama uuid, p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.oyun_atamalari a
      join public.oyun_setleri t on t.id = a.set_id and t.aktif
      join public.subeler s on s.id = a.sube_id and s.ogretmen_id = t.ogretmen_id
      join public.ogrenciler g on g.sube_id = s.id and g.aktif
     where a.id = p_atama and g.id = p_ogr and a.aktif and (a.son_tarih is null or a.son_tarih >= public.oyun_bugun()))
$$;

-- Öğrencinin açık oyunları ve kendi en iyi sonuçları
create or replace function public.oyun_ogrenci_listesi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', a.id, 'baslik', t.baslik, 'tur', t.tur, 'madde', t.madde, 'oyunlar', to_jsonb(a.oyunlar),
           'son_tarih', a.son_tarih, 'verildi', a.olusturma,
           'sonuc', coalesce((select jsonb_object_agg(r.oyun, jsonb_build_object('kez', r.kez, 'yuzde', r.yuzde, 'hamle', r.hamle))
              from (select oyun, count(*)::int as kez, max(round(100.0 * dogru / toplam))::int as yuzde, min(hamle)::int as hamle
                      from public.oyun_sonuclari where atama_id = a.id and ogrenci_id = p_ogr group by oyun) r), '{}'::jsonb))
         order by a.olusturma desc), '[]'::jsonb)
    from public.oyun_atamalari a join public.oyun_setleri t on t.id = a.set_id
   where public.oyun_acik_mi(a.id, p_ogr)
$$;

-- Öğretmenin kendi içeriği (silinmemiş)
create or replace function public.oyun_benim(p_set uuid)
returns public.oyun_setleri language plpgsql stable security definer set search_path = public as $$
declare t public.oyun_setleri;
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  select * into t from public.oyun_setleri where id = p_set and ogretmen_id = auth.uid() and aktif;
  if t.id is null then raise exception 'Oyun bulunamadı.'; end if;
  return t;
end $$;

-- ================================================================ 3. ÖĞRENCİ (jetonla)
create or replace function public.ogr_oyunlarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('oyun') then return jsonb_build_object('kapali', true, 'oyunlar', '[]'::jsonb); end if;
  return jsonb_build_object('kapali', false, 'oyunlar', public.oyun_ogrenci_listesi(v_ogr));
end $$;

create or replace function public.ogr_oyun_ac(p_token text, p_atama uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('oyun') or not public.oyun_acik_mi(p_atama, v_ogr) then raise exception 'Bu oyun şu an açık değil.'; end if;
  return (select jsonb_build_object('id', a.id, 'baslik', t.baslik, 'tur', t.tur, 'icerik', t.icerik, 'surum', t.surum, 'oyunlar', to_jsonb(a.oyunlar))
            from public.oyun_atamalari a join public.oyun_setleri t on t.id = a.set_id where a.id = p_atama);
end $$;

-- Oyun bitti. Günde en çok 300 kayıt; fazlası sessizce yazılmaz.
create or replace function public.ogr_oyun_bitti(p_token text, p_atama uuid, p_oyun text, p_dogru int, p_toplam int, p_sure int,
  p_yanlis int[] default '{}', p_hamle int default null, p_surum int default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_en int; v_yuzde int;
begin
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('oyun') or not public.oyun_acik_mi(p_atama, v_ogr) then raise exception 'Bu oyun şu an açık değil.'; end if;
  if not exists (select 1 from public.oyun_atamalari where id = p_atama and p_oyun = any (oyunlar)) then raise exception 'Bu oyun şu an açık değil.'; end if;
  if p_toplam is null or p_toplam not between 1 and 60 or p_dogru is null or p_dogru not between 0 and p_toplam then raise exception 'Sonuç okunamadı.'; end if;
  select max(round(100.0 * dogru / toplam))::int into v_en from public.oyun_sonuclari where atama_id = p_atama and ogrenci_id = v_ogr and oyun = p_oyun;
  if (select count(*) from public.oyun_sonuclari where ogrenci_id = v_ogr and zaman > now() - interval '1 day') >= 300 then
    return jsonb_build_object('kaydedildi', false, 'eniyi', v_en);
  end if;
  insert into public.oyun_sonuclari (atama_id, ogrenci_id, oyun, dogru, toplam, hamle, sure, yanlis, surum)
  values (p_atama, v_ogr, p_oyun, p_dogru, p_toplam, case when p_oyun = 'hafiza' then greatest(0, least(9999, p_hamle)) end,
          greatest(0, least(7200, coalesce(p_sure, 0))),
          coalesce((select array_agg(distinct y::smallint) from (select unnest(p_yanlis[1:60]) as y) z where y between 0 and 39), '{}'),
          greatest(1, coalesce(p_surum, 1)));
  v_yuzde := round(100.0 * p_dogru / p_toplam)::int;
  return jsonb_build_object('kaydedildi', true, 'rekor', v_en is not null and v_yuzde > v_en, 'eniyi', greatest(coalesce(v_en, 0), v_yuzde));
end $$;

-- ================================================================ 4. ÖĞRETMEN
create or replace function public.ogt_oyunlar()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  return jsonb_build_object(
    'kapali', not public.modul_acik('oyun'),
    'subeler', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'ders_id', s.ders_id, 'ders', d.ad, 'kurum', k.ad,
          'ogrenci', (select count(*)::int from public.ogrenciler g where g.sube_id = s.id and g.aktif)) order by d.ad, s.ad)
        from public.subeler s left join public.dersler d on d.id = s.ders_id left join public.kurumlar k on k.id = s.kurum_id
       where s.ogretmen_id = auth.uid()), '[]'::jsonb),
    'setler', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'baslik', t.baslik, 'tur', t.tur, 'madde', t.madde, 'ders_id', t.ders_id,
          'guncelleme', t.guncelleme,
          'atamalar', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'sube_id', s.id, 'sube', s.ad, 'oyunlar', to_jsonb(a.oyunlar),
                'son_tarih', a.son_tarih, 'aktif', a.aktif, 'bitti', a.son_tarih is not null and a.son_tarih < public.oyun_bugun(),
                'ogrenci', (select count(*)::int from public.ogrenciler g where g.sube_id = s.id and g.aktif),
                'oynayan', (select count(distinct r.ogrenci_id)::int from public.oyun_sonuclari r join public.ogrenciler g on g.id = r.ogrenci_id
                             where r.atama_id = a.id and g.sube_id = s.id and g.aktif)) order by s.ad)
              from public.oyun_atamalari a join public.subeler s on s.id = a.sube_id
             where a.set_id = t.id and s.ogretmen_id = auth.uid()), '[]'::jsonb)) order by t.guncelleme desc)
        from public.oyun_setleri t where t.ogretmen_id = auth.uid() and t.aktif), '[]'::jsonb));
end $$;

create or replace function public.ogt_oyun_getir(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t public.oyun_setleri := public.oyun_benim(p_id);
begin
  return jsonb_build_object('id', t.id, 'baslik', t.baslik, 'tur', t.tur, 'icerik', t.icerik, 'surum', t.surum, 'ders_id', t.ders_id);
end $$;

create or replace function public.ogt_oyun_kaydet(p_id uuid, p_baslik text, p_tur text, p_icerik jsonb, p_ders uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare t public.oyun_setleri; v_ic jsonb; v_b text := btrim(regexp_replace(coalesce(p_baslik, ''), '\s+', ' ', 'g')); v_id uuid;
begin
  if not public.aktif_mi() or not (public.yetkim('sinif_yonet') or public.yetkim('ders_sec')) then raise exception 'Oyun hazırlama yetkin yok.'; end if;
  if not public.modul_acik('oyun') then raise exception 'Oyun atölyesi şu an kapalı.'; end if;
  if char_length(v_b) not between 2 and 80 then raise exception 'Oyuna 2 ile 80 harf arasında bir ad ver.'; end if;
  if p_ders is not null and not exists (select 1 from public.dersler where id = p_ders) then raise exception 'Ders bulunamadı.'; end if;
  v_ic := public.oyun_icerik(p_tur, p_icerik);
  if p_id is null then
    if (select count(*) from public.oyun_setleri where ogretmen_id = auth.uid() and aktif) >= 300 then raise exception 'En çok 300 oyunun olabilir. Kullanmadıklarını sil.'; end if;
    insert into public.oyun_setleri (ogretmen_id, ders_id, baslik, tur, icerik, madde)
    values (auth.uid(), p_ders, v_b, p_tur, v_ic, jsonb_array_length(v_ic->'maddeler')) returning id into v_id;
    return v_id;
  end if;
  t := public.oyun_benim(p_id);
  if t.tur <> p_tur then raise exception 'Kayıtlı oyunun içerik türü değişmez. Yeni oyun hazırla.'; end if;
  update public.oyun_setleri
     set baslik = v_b, ders_id = p_ders, icerik = v_ic, madde = jsonb_array_length(v_ic->'maddeler'),
         surum = surum + case when icerik is distinct from v_ic then 1 else 0 end, guncelleme = now()
   where id = t.id;
  return t.id;
end $$;

-- Sil: listeden ve öğrencilerden kalkar; satır ve sonuçlar veritabanında durur.
create or replace function public.ogt_oyun_sil(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare t public.oyun_setleri := public.oyun_benim(p_id);
begin
  update public.oyun_setleri set aktif = false, guncelleme = now() where id = t.id;
end $$;

-- Şubelere ver (zaten verildiyse oyun seçimi ve son gün yenilenir)
create or replace function public.ogt_oyun_ver(p_set uuid, p_subeler uuid[], p_oyunlar text[] default null, p_son date default null)
returns int language plpgsql security definer set search_path = public as $$
declare t public.oyun_setleri := public.oyun_benim(p_set); v_o text[]; v_s uuid; n int := 0;
begin
  if not public.modul_acik('oyun') then raise exception 'Oyun atölyesi şu an kapalı.'; end if;
  if coalesce(cardinality(p_subeler), 0) not between 1 and 50 then raise exception 'En az bir şube seç.'; end if;
  select array_agg(x order by o) into v_o from unnest(public.oyun_uygun(t.tur)) with ordinality u(x, o) where p_oyunlar is null or x = any (p_oyunlar);
  if v_o is null then raise exception 'En az bir oyun seç.'; end if;
  if p_son is not null and p_son < public.oyun_bugun() then raise exception 'Son gün geçmiş bir tarih olamaz.'; end if;
  foreach v_s in array p_subeler loop
    if not public.sube_sahibi_mi(v_s) then raise exception 'Yalnız kendi şubene oyun verebilirsin.'; end if;
    insert into public.oyun_atamalari (set_id, sube_id, oyunlar, son_tarih) values (t.id, v_s, v_o, p_son)
    on conflict (set_id, sube_id) do update set oyunlar = excluded.oyunlar, son_tarih = excluded.son_tarih, aktif = true;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.ogt_oyun_geri_al(p_atama uuid)
returns void language plpgsql security definer set search_path = public as $$
declare a public.oyun_atamalari; t public.oyun_setleri;
begin
  select * into a from public.oyun_atamalari where id = p_atama;
  if a.id is null then raise exception 'Oyun bulunamadı.'; end if;
  t := public.oyun_benim(a.set_id);
  update public.oyun_atamalari set aktif = false where id = a.id;
end $$;

-- Şubenin sonuçları: öğrenci başına oyun oyun en iyi ve ilk deneme; en çok zorlanılan maddeler (içeriğin son hâliyle).
create or replace function public.ogt_oyun_sonuc(p_atama uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare a public.oyun_atamalari; t public.oyun_setleri;
begin
  select * into a from public.oyun_atamalari where id = p_atama;
  if a.id is null or not public.sube_sahibi_mi(a.sube_id) then raise exception 'Oyun bulunamadı.'; end if;
  t := public.oyun_benim(a.set_id);
  return jsonb_build_object('id', a.id, 'baslik', t.baslik, 'tur', t.tur, 'icerik', t.icerik,
    'sube', (select ad from public.subeler where id = a.sube_id),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g),
          'son', (select max(r.zaman) from public.oyun_sonuclari r where r.atama_id = a.id and r.ogrenci_id = g.id),
          'oyunlar', coalesce((select jsonb_object_agg(q.oyun, jsonb_build_object('kez', q.kez, 'ilk', q.ilk, 'eniyi', q.eniyi, 'hamle', q.hamle))
              from (select r.oyun, count(*)::int as kez, (array_agg(round(100.0 * r.dogru / r.toplam)::int order by r.id))[1] as ilk,
                           max(round(100.0 * r.dogru / r.toplam))::int as eniyi, min(r.hamle)::int as hamle
                      from public.oyun_sonuclari r where r.atama_id = a.id and r.ogrenci_id = g.id group by r.oyun) q), '{}'::jsonb))
          order by public.ogrenci_adi(g))
        from public.ogrenciler g where g.sube_id = a.sube_id and g.aktif), '[]'::jsonb),
    'zor', coalesce((select jsonb_agg(jsonb_build_object('i', z.i, 'kisi', z.kisi) order by z.kisi desc, z.i)
        from (select y as i, count(distinct r.ogrenci_id)::int as kisi
                from public.oyun_sonuclari r join public.ogrenciler g on g.id = r.ogrenci_id and g.aktif and g.sube_id = a.sube_id, unnest(r.yanlis) y
               where r.atama_id = a.id and r.surum = t.surum and y < t.madde group by y order by 2 desc, 1 limit 5) z), '[]'::jsonb));
end $$;

-- Öğretmenin öğrenci görünümü (18): öğrencinin oyun listesi, salt okunur
create or replace function public.ogt_ogrenci_oyunlar(p_ogrenci uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_ogrenci is null or not public.ogrenciyi_gorur_mu(p_ogrenci) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  return jsonb_build_object('kapali', not public.modul_acik('oyun'), 'oyunlar', public.oyun_ogrenci_listesi(p_ogrenci));
end $$;

-- ================================================================ 5. YETKİLER
revoke all on function
  public.oyun_uygun(text), public.oyun_metin(jsonb, int, text), public.oyun_icerik(text, jsonb), public.oyun_bugun(),
  public.oyun_acik_mi(uuid, uuid), public.oyun_ogrenci_listesi(uuid), public.oyun_benim(uuid),
  public.ogr_oyunlarim(text), public.ogr_oyun_ac(text, uuid), public.ogr_oyun_bitti(text, uuid, text, int, int, int, int[], int, int),
  public.ogt_oyunlar(), public.ogt_oyun_getir(uuid), public.ogt_oyun_kaydet(uuid, text, text, jsonb, uuid), public.ogt_oyun_sil(uuid),
  public.ogt_oyun_ver(uuid, uuid[], text[], date), public.ogt_oyun_geri_al(uuid), public.ogt_oyun_sonuc(uuid), public.ogt_ogrenci_oyunlar(uuid)
  from public, anon, authenticated;

grant execute on function
  public.ogr_oyunlarim(text), public.ogr_oyun_ac(text, uuid), public.ogr_oyun_bitti(text, uuid, text, int, int, int, int[], int, int)
  to anon, authenticated;

grant execute on function
  public.ogt_oyunlar(), public.ogt_oyun_getir(uuid), public.ogt_oyun_kaydet(uuid, text, text, jsonb, uuid), public.ogt_oyun_sil(uuid),
  public.ogt_oyun_ver(uuid, uuid[], text[], date), public.ogt_oyun_geri_al(uuid), public.ogt_oyun_sonuc(uuid), public.ogt_ogrenci_oyunlar(uuid)
  to authenticated;

commit;
