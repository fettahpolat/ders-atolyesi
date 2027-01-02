-- 104 · Öğrenci sunucusu: arkadaşlarıyla aynı haritada oynar (docs/MIMARI.md 6.58.7). Tekrar çalıştırılabilir. 103'ten sonra, siteden ÖNCE.
--
-- Fettah'ın isteği (2027-01-02): "Öğrenciler kendi sınıfları içinde sunucu açıp aynı haritada oynayabilsin, sunucu süresi belirleyip arkadaş davet etsin."
-- Kural:
--   * Sunucu, sınıf dünyasının (65) aynısıdır; farkı kuranı öğrencidir (pc_oyun.kuran). Öğrenci başına bir sunucu; süre bitse de içindekiler durur.
--   * Süreyi öğrenci seçer (20, 40, 60 dakika). Yalnız kendi şubesinden çağırdığı arkadaşları girer; çağrıyı geri alınca arkadaşı çıkar.
--   * Öğretmen oyunu kapattıysa ya da ders sürüyorsa (103) sunucu açılmaz, açık olan kapanır. Öğretmen açık sunucuları görür, girer, kapatır.
--   * Yazışma yoktur, sunucuya ad yazılmaz; yalnız kuranın adı görünür.
--   * Ücretsiz sunucu payı: aylık payın (65, pc_ayar) %60'ı dolunca öğrenci sunucusu açılmaz; kalan, öğretmenin açtığı sınıf dünyalarınındır.
--     Bir şubede aynı anda en çok 10 sunucu açık olur. Sunucuda tek başına olan 2,5 saniyede bir eşlenir.
-- Yeni tablo (doğrudan erişim yok): pc_davet. Yeni sütun: pc_oyun.kuran. pc_oyun.sube_id artık yalnız sınıf dünyasında tektir.
-- Yeni işlevler: pc_temizle, pc_sunucum, pc_oyun_is, ogr_pc_sunucu, ogr_pc_s, ogt_pc_s, ogt_pc_sunucu_kapat.
-- Değişen (imzaları aynı): pc_ogrenci, pc_ogretmen, ogr_pc_durum, ogr_pc_izin, ogt_pc_subeler, ogt_pc_ac.

begin;

-- ================================================================ 1. TABLOLAR
alter table public.pc_oyun add column if not exists kuran uuid references public.ogrenciler(id) on delete cascade;   -- boş: sınıf dünyası
alter table public.pc_oyun drop constraint if exists pc_oyun_sube_id_key;
create unique index if not exists pc_oyun_sinif on public.pc_oyun (sube_id) where kuran is null;
create unique index if not exists pc_oyun_kuran on public.pc_oyun (kuran) where kuran is not null;
create index if not exists pc_oyun_sube on public.pc_oyun (sube_id);
create table if not exists public.pc_davet (
  oyun_id int not null references public.pc_oyun(id) on delete cascade,
  kisi    uuid not null references public.ogrenciler(id) on delete cascade,
  an      timestamptz not null default now(),
  primary key (oyun_id, kisi)
);
create index if not exists pc_davet_kisi on public.pc_davet (kisi);
alter table public.pc_davet enable row level security;
revoke all on public.pc_davet from public, anon, authenticated;

-- ================================================================ 2. SINIF DÜNYASI ARAMALARI: yalnız kuranı olmayan
create or replace function public.pc_ogrenci(p_token text, out o_kisi uuid, out o_ad text, out o_oyun int, out o_sube uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  o_kisi := public.ogr_token_bul(p_token);
  if o_kisi is null then raise exception 'Oturumun bitti. Yeniden giriş yap.'; end if;
  select public.ogrenci_adi(g), g.sube_id, o.id into o_ad, o_sube, o_oyun from public.ogrenciler g left join public.pc_oyun o on o.sube_id = g.sube_id and o.kuran is null where g.id = o_kisi;
end $$;

create or replace function public.pc_ogretmen(p_sube uuid)   -- şubenin oyunu; yoksa kurulur
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  if not public.sube_sahibi_mi(p_sube) then raise exception 'Bu dünyayı yalnız şubenin öğretmeni yönetir.'; end if;
  select id into v from public.pc_oyun where sube_id = p_sube and kuran is null;
  if v is null then
    insert into public.pc_oyun (sube_id) values (p_sube) on conflict (sube_id) where kuran is null do nothing;
    select id into v from public.pc_oyun where sube_id = p_sube and kuran is null;
  end if;
  return v;
end $$;

-- 74'te ogt_pc_ac'nin içindeydi; öğrenci sunucusu açılırken de çalışır
create or replace function public.pc_temizle()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.pc_gunluk where an < now() - case when pg_total_relation_size('public.pc_gunluk') > 80000000 then interval '2 days' else interval '7 days' end;
  delete from public.pc_kisi where son < now() - interval '1 day' and yapim;
  delete from public.pc_canta c where c.an < now() - interval '1 year' or not (exists (select 1 from public.ogrenciler g where g.id = c.kisi) or exists (select 1 from public.profiller p where p.id = c.kisi));   -- silinen öğrencinin çantası ve arsası da gider
  delete from public.pc_arsa a where not exists (select 1 from public.ogrenciler g where g.id = a.kisi);
  delete from public.pc_kullanim where ay < date_trunc('month', now())::date - interval '1 year';
end $$;

create or replace function public.ogt_pc_ac(p_sube uuid, p_dk int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v int := public.pc_ogretmen(p_sube);
begin
  if coalesce(p_dk, 0) = 0 then update public.pc_oyun set bitis = now(), cagri = null where id = v;
  else
    if not public.pc_ayar()->'sure' @> to_jsonb(p_dk) then raise exception 'Süreyi listeden seç.'; end if;
    if public.pc_ay_bayt() > (public.pc_ayar()->>'ay_bayt')::bigint then raise exception 'Oyun bu ayki ücretsiz veri payını doldurdu. Gelecek ayın başında yeniden açılır.'; end if;
    update public.pc_oyun set bitis = now() + make_interval(mins => p_dk), cagri = null where id = v;
    perform public.pc_temizle();
  end if;
  return public.ogt_pc_subeler();
end $$;

-- ================================================================ 3. ÖĞRENCİNİN SUNUCUSU
-- {benim: {oyun, kalan, icerde, davetli} ya da null, gelen: [{oyun, ad, kalan, icerde}]}: gelen yalnız açık olanlar
create or replace function public.pc_sunucum(p_kisi uuid, p_sube uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'benim', (select jsonb_build_object('oyun', o.id, 'kalan', greatest(0, extract(epoch from o.bitis - now()))::int,
        'icerde', (select count(*) from public.pc_kisi k where k.oyun_id = o.id and k.son > now() - interval '15 seconds'),
        'davetli', (select count(*) from public.pc_davet d where d.oyun_id = o.id)) from public.pc_oyun o where o.kuran = p_kisi),
    'gelen', (select coalesce(jsonb_agg(jsonb_build_object('oyun', o.id, 'ad', public.ogrenci_adi(g), 'kalan', extract(epoch from o.bitis - now())::int,
        'icerde', (select count(*) from public.pc_kisi k where k.oyun_id = o.id and k.son > now() - interval '15 seconds')) order by o.bitis desc), '[]')
      from public.pc_davet d join public.pc_oyun o on o.id = d.oyun_id and o.bitis > now() and o.sube_id = p_sube join public.ogrenciler g on g.id = o.kuran and g.aktif and g.sube_id = p_sube
     where d.kisi = p_kisi))
$$;

-- p_is: bak; ac (p_dk dakika; p_kisiler verilirse çağrılanlar o listedir); davet (çağrılanlar tam bu listedir, boş liste kimse); kapat
create or replace function public.ogr_pc_sunucu(p_token text, p_is text default 'bak', p_dk int default null, p_kisiler uuid[] default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; v int; v_ayar jsonb := public.pc_ayar();
begin
  select * into k from public.pc_ogrenci(p_token);
  if p_is not in ('bak', 'ac', 'davet', 'kapat') then raise exception 'Bilinmeyen işlem.'; end if;
  select id into v from public.pc_oyun where kuran = k.o_kisi;
  if p_is in ('ac', 'davet') then
    if not (public.pc_izni(k.o_sube)->>'acik')::boolean then raise exception 'Oyun şu an kapalı. Sunucu açılamaz.'; end if;
    if cardinality(p_kisiler) > 39 then raise exception 'Bir sunucuya en çok 39 arkadaş çağrılır.'; end if;
    if exists (select 1 from unnest(p_kisiler) x where x is null or not public.arkadas_mi(k.o_kisi, x)) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarını çağırabilirsin.'; end if;
  end if;
  if p_is = 'ac' then
    if p_dk is null or p_dk not in (20, 40, 60) then raise exception 'Süreyi listeden seç.'; end if;
    if public.pc_ay_bayt() > (v_ayar->>'ay_bayt')::bigint * 6 / 10 then raise exception 'Öğrenci sunucularının bu ayki payı doldu. Gelecek ayın başında yeniden açılır.'; end if;
    perform pg_advisory_xact_lock(8266, hashtext(k.o_sube::text));   -- aynı anda açanlar sınırı aşmasın
    if (select count(*) from public.pc_oyun o where o.sube_id = k.o_sube and o.kuran is not null and o.kuran <> k.o_kisi and o.bitis > now()) >= 10 then raise exception 'Sınıfında 10 sunucu açık. Birine katıl ya da biri kapanınca aç.'; end if;
    insert into public.pc_oyun as o (sube_id, kuran, bitis) values (k.o_sube, k.o_kisi, now() + make_interval(mins => p_dk))
    on conflict (kuran) where kuran is not null do update set bitis = excluded.bitis, sube_id = excluded.sube_id returning o.id into v;
    perform public.pc_temizle();
  elsif p_is = 'kapat' then
    update public.pc_oyun set bitis = now() where id = v;
  elsif p_is = 'davet' and v is null then raise exception 'Önce sunucunu aç.';
  end if;
  if p_is in ('ac', 'davet') and p_kisiler is not null then
    delete from public.pc_davet d where d.oyun_id = v and not d.kisi = any(p_kisiler);
    insert into public.pc_davet (oyun_id, kisi) select distinct v, x from unnest(p_kisiler) x on conflict do nothing;
    delete from public.pc_kisi x where x.oyun_id = v and not x.ogretmen and x.kisi <> k.o_kisi and not x.kisi = any(p_kisiler);
  end if;
  return public.pc_sunucum(k.o_kisi, k.o_sube) || jsonb_build_object('arkadas', (
    select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'burada', public.cevrimici_mi(g.id), 'davetli', exists (select 1 from public.pc_davet d where d.oyun_id = v and d.kisi = g.id)) order by public.ogrenci_adi(g)), '[]')
      from public.ogrenciler g where g.sube_id = k.o_sube and g.aktif and g.id <> k.o_kisi));
end $$;

-- Sunucudaki oyunun bütün istekleri: p_is sınıf dünyasındaki işlevin adıdır, p_v onun değişkenleri. Kimin girebildiğini ogr_pc_s ve ogt_pc_s denetler.
create or replace function public.pc_oyun_is(p_oyun int, p_kisi uuid, p_ad text, p_ogretmen boolean, p_is text, p_v jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; v_d int[];
begin
  if p_is = 'es' then
    if jsonb_typeof(p_v->'p_d') = 'array' then select coalesce(array_agg(x.v::int order by x.n), '{}') into v_d from jsonb_array_elements_text(p_v->'p_d') with ordinality x(v, n); end if;
    r := public.pc_es(p_oyun, p_kisi, p_ogretmen, (p_v->>'p_sira')::bigint, (p_v->>'p_t')::bigint, p_v->>'p_yol', coalesce((p_v->>'p_isaret')::int, 0), coalesce(v_d, '{}'), (p_v->>'p_yildiz')::int, coalesce((p_v->>'p_yn')::int, 0));
    if (r->>'kac')::int <= 1 then r := r || '{"a": 2500}'::jsonb; end if;   -- yalnızken seyrek eşlenir
    return r;
  elsif p_is = 'gir' then return public.pc_gir(p_oyun, p_kisi, p_ad, p_ogretmen, p_v->>'p_gor', (p_v->>'p_dunya')::int);
  elsif p_is = 'bolge' then
    select coalesce(array_agg(x.v::int order by x.n), '{}') into v_d from jsonb_array_elements_text(p_v->'p_b') with ordinality x(v, n);
    return public.pc_bolge(p_oyun, p_kisi, v_d);
  elsif p_is = 'kisiler' then return public.pc_kisiler(p_oyun);
  elsif p_is = 'sandik' then return public.pc_sandik_is(p_oyun, p_kisi, p_ogretmen, (p_v->>'p_x')::int, (p_v->>'p_y')::int, (p_v->>'p_z')::int, coalesce(p_v->>'p_is', 'bak'), (p_v->>'p_goz')::int, (p_v->>'p_esya')::int, (p_v->>'p_adet')::int);
  elsif p_is = 'arsa' then return public.pc_arsa_is(p_oyun, p_kisi, p_ogretmen, p_v->>'p_is', (p_v->>'p_arsa')::int, (p_v->>'p_ortak')::boolean);
  elsif p_is = 'canta' then perform public.pc_canta_yaz(p_oyun, p_kisi, p_v->'p_veri'); return null;
  elsif p_is = 'sabah' then return to_jsonb(public.pc_sabah(p_oyun, p_kisi, p_ogretmen));
  end if;
  raise exception 'Bilinmeyen işlem.';
end $$;

create or replace function public.ogr_pc_s(p_token text, p_oyun int, p_is text, p_v jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare k record; o public.pc_oyun;
begin
  select * into k from public.pc_ogrenci(p_token);
  select * into o from public.pc_oyun where id = p_oyun and kuran is not null and sube_id = k.o_sube;
  if o.id is null or (o.kuran <> k.o_kisi and not exists (select 1 from public.pc_davet d where d.oyun_id = o.id and d.kisi = k.o_kisi)) then raise exception 'Bu sunucuya davetli değilsin.'; end if;
  if not (public.pc_izni(k.o_sube)->>'acik')::boolean then raise exception 'Dünya şu an kapalı.'; end if;
  return public.pc_oyun_is(o.id, k.o_kisi, k.o_ad, false, p_is, p_v);
end $$;

-- ================================================================ 4. ÖĞRETMEN: kendi şubesindeki sunucuya girer, kapatır
create or replace function public.pc_sunucu_sahibi(p_oyun int)
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not public.modul_acik('polatcraft') then raise exception 'PolatCraft şu an kapalı.'; end if;
  if not exists (select 1 from public.pc_oyun o where o.id = p_oyun and o.kuran is not null and public.sube_sahibi_mi(o.sube_id)) then raise exception 'Bu sunucuyu yalnız şubenin öğretmeni yönetir.'; end if;
end $$;

create or replace function public.ogt_pc_s(p_oyun int, p_is text, p_v jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.pc_sunucu_sahibi(p_oyun);
  return public.pc_oyun_is(p_oyun, auth.uid(), coalesce((select nullif(btrim(ad_soyad), '') from public.profiller where id = auth.uid()), 'Öğretmen'), true, p_is, p_v);
end $$;

create or replace function public.ogt_pc_sunucu_kapat(p_oyun int)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.pc_sunucu_sahibi(p_oyun);
  update public.pc_oyun set bitis = now() where id = p_oyun;
  return public.ogt_pc_subeler();
end $$;

-- ================================================================ 5. DURUMLAR
-- 103'teki işlev; eklenen: sunucu (oyun açıkken)
create or replace function public.ogr_pc_durum(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record; v_izin jsonb;
begin
  select * into k from public.pc_ogrenci(p_token);
  v_izin := public.pc_izni(k.o_sube);
  return jsonb_build_object('ad', k.o_ad, 'sube', (select ad from public.subeler where id = k.o_sube),
    'kalan', (select greatest(0, extract(epoch from bitis - now()))::int from public.pc_oyun where id = k.o_oyun),
    'icerde', (select count(*) from public.pc_kisi where oyun_id = k.o_oyun and son > now() - interval '15 seconds'),
    'yildiz', (select coalesce(sum(cardinality(yildiz)), 0) from public.pc_dunya where oyun_id = k.o_oyun),
    'izin', v_izin, 'sunucu', case when (v_izin->>'acik')::boolean then public.pc_sunucum(k.o_kisi, k.o_sube) end);
end $$;

-- 103'teki işlev; eklenen: gelen çağrılar, tek başına oynarken de haber verilsin
create or replace function public.ogr_pc_izin(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record; v_izin jsonb;
begin
  select * into k from public.pc_ogrenci(p_token);
  v_izin := public.pc_izni(k.o_sube);
  return v_izin || case when (v_izin->>'acik')::boolean then jsonb_build_object('gelen', public.pc_sunucum(k.o_kisi, k.o_sube)->'gelen') else '{}'::jsonb end;
end $$;

-- 103'teki işlev; eklenen: açık öğrenci sunucuları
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
        'yildiz', (select coalesce(sum(cardinality(yildiz)), 0) from public.pc_dunya d where d.oyun_id = o.id),
        'izin', coalesce(i.durum, 'acik'), 'derste', public.pc_ders_sonu(s.id) is not null,
        'saatli', exists (select 1 from public.program_dersleri d join public.program_gunleri g on g.id = d.gun_id where d.sube_id = s.id and g.donem_id = public.program_donemi()),
        'sunucular', (select coalesce(jsonb_agg(jsonb_build_object('oyun', x.id, 'ad', public.ogrenci_adi(g), 'kalan', extract(epoch from x.bitis - now())::int,
              'icerde', (select count(*) from public.pc_kisi y where y.oyun_id = x.id and y.son > now() - interval '15 seconds')) order by public.ogrenci_adi(g)), '[]')
            from public.pc_oyun x join public.ogrenciler g on g.id = x.kuran where x.sube_id = s.id and x.bitis > now())) order by s.ad), '[]')
      from public.subeler s left join public.kurumlar k on k.id = s.kurum_id left join public.pc_oyun o on o.sube_id = s.id and o.kuran is null left join public.pc_izin i on i.sube_id = s.id where s.ogretmen_id = auth.uid()));
end $$;

-- ================================================================ YETKİLER
revoke all on function public.pc_ogrenci(text), public.pc_ogretmen(uuid), public.pc_temizle(), public.pc_sunucum(uuid, uuid), public.pc_oyun_is(int, uuid, text, boolean, text, jsonb), public.pc_sunucu_sahibi(int),
  public.ogt_pc_ac(uuid, int), public.ogr_pc_sunucu(text, text, int, uuid[]), public.ogr_pc_s(text, int, text, jsonb), public.ogt_pc_s(int, text, jsonb), public.ogt_pc_sunucu_kapat(int),
  public.ogr_pc_durum(text), public.ogr_pc_izin(text), public.ogt_pc_subeler() from public, anon, authenticated;
grant execute on function public.ogr_pc_sunucu(text, text, int, uuid[]), public.ogr_pc_s(text, int, text, jsonb), public.ogr_pc_durum(text), public.ogr_pc_izin(text) to anon, authenticated;
grant execute on function public.ogt_pc_ac(uuid, int), public.ogt_pc_s(int, text, jsonb), public.ogt_pc_sunucu_kapat(int), public.ogt_pc_subeler() to authenticated;

commit;

notify pgrst, 'reload schema';
