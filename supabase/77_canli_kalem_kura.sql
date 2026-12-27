-- Ders Atölyesi · 77: Canlı derste tahtadaki kalem ve kura öğrencinin ekranında
-- Fettah'ın isteği (2026-12-27): "Öğretmen tahta sunumunda kalemle çizdikleri öğrencide görünsün ve kura aynı anda öğretmen
-- çeker öğrencide de ekranda görünsün, öğretmen kapattığında onlarda kapansın."
-- Kural:
--   * Çizimi ve kurayı yalnız dersin sahibi öğretmen yazar; öğrenci yalnız kendi şubesinin süren dersini okur.
--   * Realtime kanalından çizim ya da ad gitmez, yalnız "değişti" haberi gider; kanala yazan biri öğrencinin ekranını değiştiremez.
--   * Kurada öğretmen ad değil öğrenci kimliği yollar; adı bu dosya dersin şubesinden bulur, başka şubenin adı hiçbir zaman çıkmaz.
--   * Hiçbiri saklanmaz: ders bitince ya da konu değişince silinir.
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC): canli_tahta (ders başına tek satır), canli_cizim (çizgi, şekil, yazı başına satır).
-- 60 gerekir. Tekrar çalıştırılabilir.

begin;

create sequence if not exists public.canli_tahta_surum;
revoke all on sequence public.canli_tahta_surum from public, anon, authenticated;

create table if not exists public.canli_tahta (
  ders_id uuid primary key references public.canli_dersler(id) on delete cascade,
  surum   bigint not null default nextval('public.canli_tahta_surum'),
  slayt   smallint not null default 0,       -- çizimin yapıldığı sayfa
  ekran   jsonb,                             -- öğretmenin ekran ölçüsü; öğrencide slayt aynı dizilsin
  sira    bigint[] not null default '{}',    -- çizim sırası (canli_cizim.no)
  kura    jsonb,                             -- null: kura kapalı
  kura_an timestamptz                        -- son çekilişin başladığı an
);
create table if not exists public.canli_cizim (
  ders_id uuid not null references public.canli_tahta(ders_id) on delete cascade,
  no      bigint not null,
  nesne   jsonb not null,
  primary key (ders_id, no)
);
alter table public.canli_tahta enable row level security;
alter table public.canli_cizim enable row level security;
revoke all on public.canli_tahta, public.canli_cizim from public, anon, authenticated;

-- Ders bitince ya da konu değişince çizim ve kura silinir
create or replace function public.canli_tahta_sil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.canli_tahta where ders_id = new.id;
  return null;
end $$;
drop trigger if exists canli_dersler_tahta_sil on public.canli_dersler;
create trigger canli_dersler_tahta_sil after update of bitti, oturum_id on public.canli_dersler
  for each row when (new.bitti is not null or new.oturum_id is distinct from old.oturum_id) execute function public.canli_tahta_sil();

-- 60'taki hâline 'tahta' eklendi: kalemin ve kuranın sürümü (0: ikisi de yok). Haber ulaşmazsa öğrenci değişikliği buradan anlar.
create or replace function public.canli_json(c public.canli_dersler)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', c.id, 'sube_id', c.sube_id, 'sube', s.ad, 'kod', o.kod, 'baslik', o.baslik, 'slayt', c.slayt,
    'video', case when c.video_oynar is not null then jsonb_build_object('oynar', c.video_oynar,
      'sn', c.video_sn + case when c.video_oynar then extract(epoch from now() - c.video_an) else 0 end) end,
    'tahta', coalesce((select t.surum from public.canli_tahta t where t.ders_id = c.id), 0))
  from public.subeler s, public.oturumlar o where s.id = c.sube_id and o.id = c.oturum_id
$$;

-- Kendi süren dersi mi
create or replace function public.canli_benim(p_ders uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.canli_dersler c where c.id = p_ders and c.ogretmen_id = auth.uid()
    and public.sube_sahibi_mi(c.sube_id) and public.canli_suruyor(c))
$$;

-- ================================================================ ÖĞRETMEN
-- p_sira: tahtadaki bütün nesnelerin numaraları, çizim sırasıyla. p_yeni: yalnız yeni olanlar ({no, t, …}).
-- Döner: 'tamam'; 'eksik' (sırada olup burada olmayan var, hepsi yeniden yollanmalı); null (ders sürmüyor).
create or replace function public.ogt_canli_cizim(p_ders uuid, p_slayt int, p_ekran jsonb, p_sira bigint[], p_yeni jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_sira bigint[] := coalesce(p_sira, '{}'); v_yeni jsonb := coalesce(p_yeni, '[]'); v_e jsonb;
begin
  if not public.canli_benim(p_ders) then return null; end if;
  if jsonb_typeof(v_yeni) <> 'array' or cardinality(v_sira) > 3000 or length(v_yeni::text) > 1500000 then raise exception 'Çizim çok büyük.'; end if;
  if cardinality(v_sira) > 0 then
    select jsonb_object_agg(k, greatest(0, least(10000, coalesce((p_ekran->>k)::numeric, 0)))) into v_e from unnest(array['g', 'h', 'sy', 'sg', 'sh', 'g0', 'h0']) k;
    if exists (select 1 from unnest(array['g', 'h', 'sg', 'sh', 'g0', 'h0']) k where (v_e->>k)::numeric < 1) then raise exception 'Ekran ölçüsü eksik.'; end if;
  end if;
  insert into public.canli_tahta as t (ders_id, slayt, ekran, sira) values (p_ders, greatest(0, least(500, coalesce(p_slayt, 0))), v_e, v_sira)
  on conflict (ders_id) do update set slayt = excluded.slayt, ekran = excluded.ekran, sira = excluded.sira, surum = nextval('public.canli_tahta_surum');
  delete from public.canli_cizim where ders_id = p_ders and no <> all (v_sira);
  insert into public.canli_cizim (ders_id, no, nesne)
  select p_ders, (n->>'no')::bigint, n from jsonb_array_elements(v_yeni) n where (n->>'no')::bigint = any (v_sira)
  on conflict (ders_id, no) do nothing;
  return case when (select count(*) from public.canli_cizim where ders_id = p_ders) = cardinality(v_sira) then 'tamam' else 'eksik' end;
end $$;

-- p_kura null: kutu kapandı. İsimli kura: {havuz: [kimlik], cekilen: [kimlik], goster: kimlik|null, cek, gecen}; numara kurasında
-- havuz yerine n. cek: çekilişi ayırt eden sayı (0: çekilmedi), gecen: çekiliş başlayalı kaç ms oldu.
create or replace function public.ogt_canli_kura(p_ders uuid, p_kura jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare v jsonb := case when jsonb_typeof(p_kura) = 'object' then p_kura end;
begin
  if not public.canli_benim(p_ders) then return false; end if;
  if length(v::text) > 60000 then raise exception 'Kura çok büyük.'; end if;
  insert into public.canli_tahta (ders_id, kura, kura_an)
  values (p_ders, v - 'gecen', now() - make_interval(secs => greatest(0, least(86400, coalesce((v->>'gecen')::numeric, 0) / 1000))::double precision))
  on conflict (ders_id) do update set kura = excluded.kura, kura_an = excluded.kura_an, surum = nextval('public.canli_tahta_surum');
  return true;
end $$;

-- ================================================================ ÖĞRENCİ
-- p_bilinen: elindeki en büyük çizim numarası; yalnız sonrakiler döner. Sayfa tahtadakiyle aynı değilse çizim boş gelir.
create or replace function public.ogr_canli_tahta(p_token text, p_bilinen bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); c public.canli_dersler; t public.canli_tahta; v_sira bigint[] := '{}'; v_kura jsonb; v_ad jsonb;
begin
  if v_ogr is null or not public.modul_acik('canli_ders') then return null; end if;
  select x.* into c from public.canli_dersler x join public.ogrenciler g on g.sube_id = x.sube_id where g.id = v_ogr and public.canli_suruyor(x);
  if not found then return null; end if;
  select * into t from public.canli_tahta where ders_id = c.id;
  if t.slayt = c.slayt then v_sira := t.sira; end if;
  if t.kura is not null then
    if jsonb_typeof(t.kura->'havuz') = 'array' then
      select coalesce(jsonb_object_agg(g.id, public.ogrenci_adi(g)), '{}') into v_ad from public.ogrenciler g where g.sube_id = c.sube_id;
      v_kura := jsonb_build_object('isim', true, 'goster', v_ad->(t.kura->>'goster'),
        'havuz', (select coalesce(jsonb_agg(v_ad->x), '[]') from jsonb_array_elements_text(t.kura->'havuz') x where v_ad ? x),
        'cekilen', (select coalesce(jsonb_agg(v_ad->x order by s), '[]') from jsonb_array_elements_text(t.kura->'cekilen') with ordinality z(x, s) where v_ad ? x));
    else
      v_kura := jsonb_build_object('isim', false, 'goster', t.kura->'goster', 'cekilen', t.kura->'cekilen',
        'havuz', (select jsonb_agg(x) from generate_series(1, greatest(2, least(60, coalesce((t.kura->>'n')::int, 20)))) x));
    end if;
    v_kura := v_kura || jsonb_build_object('cek', coalesce(t.kura->'cek', '0'), 'gecen', round(extract(epoch from now() - t.kura_an) * 1000));
  end if;
  return jsonb_build_object('surum', coalesce(t.surum, 0), 'slayt', c.slayt, 'ekran', t.ekran, 'sira', to_jsonb(v_sira), 'kura', v_kura,
    'yeni', (select coalesce(jsonb_agg(z.nesne order by z.no), '[]') from public.canli_cizim z where z.ders_id = c.id and z.no > coalesce(p_bilinen, 0) and z.no = any (v_sira)));
end $$;

-- ================================================================ YETKİLER
revoke all on function public.canli_tahta_sil(), public.canli_json(public.canli_dersler), public.canli_benim(uuid), public.ogt_canli_cizim(uuid, int, jsonb, bigint[], jsonb),
  public.ogt_canli_kura(uuid, jsonb), public.ogr_canli_tahta(text, bigint) from public, anon, authenticated;
grant execute on function public.ogt_canli_cizim(uuid, int, jsonb, bigint[], jsonb), public.ogt_canli_kura(uuid, jsonb) to authenticated;
grant execute on function public.ogr_canli_tahta(text, bigint) to anon, authenticated;

commit;
