-- 106 · Öğretmen bütün oyunları kendi şubesinde açar, kapatır (docs/MIMARI.md 6.58.9). Tekrar çalıştırılabilir. 105'ten sonra.
--
-- Fettah'ın isteği (2027-01-02): "ve tüm oyunları kapatıp açmayı ekle".
-- Kural 103'tekiyle aynıdır (acik / ders / kapali, ders saati, aynı sınıfın öbür dersi); artık her oyun için ayrı durum tutulur.
-- Blok oyununun durumu pc_izin'de kalır, ötekiler oyun_izin'dedir. Kayıt yoksa oyun açıktır.
-- Sunucuda da durdurulan: satranç (davet, hamle, bulmaca kaydı) ve öğretmenin verdiği oyunu açmak. Ötekiler tarayıcıda çalışır, sayfa 10 saniyede bir sorar.
-- Yeni tablo (doğrudan erişim yok): oyun_izin. Yeni işlevler: oyun_kodlari, oyun_izni, ogr_oyun_izni, ogt_oyun_izinleri, ogt_oyun_izin. Değişen: pc_izni, satranc_ogrenci, ogr_oyun_ac (imzaları aynı).

begin;

create or replace function public.oyun_kodlari()
returns text[] language sql immutable set search_path = public as $$
  select array['polatcraft', 'oyun', 'satranc', 'klavye', 'tuval', 'saha', 'orman', 'turnuva']
$$;

create table if not exists public.oyun_izin (
  sube_id uuid not null references public.subeler(id) on delete cascade,
  oyun    text not null check (oyun in ('oyun', 'satranc', 'klavye', 'tuval', 'saha', 'orman', 'turnuva')),
  durum   text not null check (durum in ('acik', 'ders', 'kapali')),
  kim     uuid,
  an      timestamptz not null default now(),
  primary key (sube_id, oyun)
);
alter table public.oyun_izin enable row level security;
revoke all on public.oyun_izin from public, anon, authenticated;

-- 103'teki pc_izni'nin her oyun için olanı: {acik, neden: 'kapali' | 'ders', son: dersin bitişi (ms) ya da null}
create or replace function public.oyun_izni(p_sube uuid, p_oyun text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_son timestamptz; v_kapali boolean; v_ders boolean;
begin
  with i as materialized (
    select b.sube_id, b.durum from public.pc_izin b where p_oyun = 'polatcraft' and b.durum <> 'acik'
    union all select b.sube_id, b.durum from public.oyun_izin b where b.oyun = p_oyun and b.durum <> 'acik'),
  y as (
    select i.durum, x.id = p_sube as kendi, x.ogretmen_id = s.ogretmen_id as ayni, public.pc_ders_sonu(x.id) as son
      from public.subeler s
      join public.subeler x on x.id = s.id or x.id in (select public.sinif_kardesleri(s.id))
      join i on i.sube_id = x.id
     where s.id = p_sube)
  select bool_or(durum = 'kapali' and (kendi or ayni)), bool_or(son is not null), max(son) into v_kapali, v_ders, v_son from y;
  if coalesce(v_kapali, false) then return jsonb_build_object('acik', false, 'neden', 'kapali', 'son', null); end if;
  if coalesce(v_ders, false) then
    return jsonb_build_object('acik', false, 'neden', 'ders', 'son', case when v_son < 'infinity' then (extract(epoch from v_son) * 1000)::bigint end);
  end if;
  return jsonb_build_object('acik', true);
end $$;

create or replace function public.pc_izni(p_sube uuid)
returns jsonb language sql stable security definer set search_path = public as $$ select public.oyun_izni(p_sube, 'polatcraft') $$;

-- Oyun sayfası açılırken ve 10 saniyede bir sorar
create or replace function public.ogr_oyun_izni(p_token text, p_oyun text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v uuid := public.ogr_token_bul(p_token);
begin
  if v is null then raise exception 'Oturumun bitti. Yeniden giriş yap.'; end if;
  if p_oyun is null or p_oyun <> all(public.oyun_kodlari()) then raise exception 'Bilinmeyen oyun.'; end if;
  return public.oyun_izni((select g.sube_id from public.ogrenciler g where g.id = v), p_oyun);
end $$;

-- 49'daki işlev; eklenen: öğretmen kapattıysa satrancın bütün öğrenci işlemleri durur
create or replace function public.satranc_ogrenci(p_token text)
returns uuid language plpgsql stable security definer set search_path = public as $$
declare v uuid := public.ogr_token_bul(p_token);
begin
  if v is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('satranc') then raise exception 'Satranç şu an kapalı.'; end if;
  if not (public.oyun_izni((select g.sube_id from public.ogrenciler g where g.id = v), 'satranc')->>'acik')::boolean then raise exception 'Öğretmenin satrancı kapattı.'; end if;
  return v;
end $$;

-- 38'deki işlev; eklenen: öğretmen kapattıysa verilen oyun da açılmaz. Bitmiş oyunun sonucu yine kaydedilir (ogr_oyun_bitti).
create or replace function public.ogr_oyun_ac(p_token text, p_atama uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturum süresi doldu.'; end if;
  if not public.modul_acik('oyun') or not public.oyun_acik_mi(p_atama, v_ogr) then raise exception 'Bu oyun şu an açık değil.'; end if;
  if not (public.oyun_izni((select g.sube_id from public.ogrenciler g where g.id = v_ogr), 'oyun')->>'acik')::boolean then raise exception 'Öğretmenin oyunları kapattı.'; end if;
  return (select jsonb_build_object('id', a.id, 'baslik', t.baslik, 'tur', t.tur, 'icerik', t.icerik, 'surum', t.surum, 'oyunlar', to_jsonb(a.oyunlar))
            from public.oyun_atamalari a join public.oyun_setleri t on t.id = a.set_id where a.id = p_atama);
end $$;

-- Öğretmenin kendi şubeleri: her oyunun durumu, şu an ders var mı, ders saati programda var mı
create or replace function public.ogt_oyun_izinleri()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum', k.ad, 'derste', public.pc_ders_sonu(s.id) is not null,
      'saatli', exists (select 1 from public.program_dersleri d join public.program_gunleri g on g.id = d.gun_id where d.sube_id = s.id and g.donem_id = public.program_donemi()),
      'izin', (select jsonb_object_agg(o, coalesce(case when o = 'polatcraft' then (select p.durum from public.pc_izin p where p.sube_id = s.id)
                                                       else (select i.durum from public.oyun_izin i where i.sube_id = s.id and i.oyun = o) end, 'acik')) from unnest(public.oyun_kodlari()) o)) order by s.ad), '[]')
    from public.subeler s left join public.kurumlar k on k.id = s.kurum_id where s.ogretmen_id = auth.uid());
end $$;

-- Bir ya da birkaç şubede, bir ya da birkaç oyun. Blok oyunu kapanınca açık sınıf dünyası ve öğrenci sunucuları da kapanır (103, 104).
create or replace function public.ogt_oyun_izin(p_subeler uuid[], p_oyunlar text[], p_durum text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  if p_durum is null or p_durum not in ('acik', 'ders', 'kapali') then raise exception 'Durumu listeden seç.'; end if;
  if coalesce(cardinality(p_oyunlar), 0) = 0 or exists (select 1 from unnest(p_oyunlar) o where o is null or o <> all(public.oyun_kodlari())) then raise exception 'Oyunu listeden seç.'; end if;
  if coalesce(cardinality(p_subeler), 0) not between 1 and 100 then raise exception 'Şube seç.'; end if;
  if exists (select 1 from unnest(p_subeler) x where x is null or not public.sube_sahibi_mi(x)) then raise exception 'Oyunu yalnız şubenin öğretmeni açıp kapatır.'; end if;
  if 'polatcraft' = any(p_oyunlar) then
    insert into public.pc_izin as i (sube_id, durum, kim) select distinct x, p_durum, auth.uid() from unnest(p_subeler) x
    on conflict (sube_id) do update set durum = excluded.durum, kim = excluded.kim, an = now() where i.durum <> excluded.durum;
    if p_durum = 'kapali' then update public.pc_oyun set bitis = now(), cagri = null where sube_id = any(p_subeler) and bitis > now(); end if;
  end if;
  insert into public.oyun_izin as i (sube_id, oyun, durum, kim) select distinct x, o, p_durum, auth.uid() from unnest(p_subeler) x, unnest(p_oyunlar) o where o <> 'polatcraft'
  on conflict (sube_id, oyun) do update set durum = excluded.durum, kim = excluded.kim, an = now() where i.durum <> excluded.durum;
  return public.ogt_oyun_izinleri();
end $$;

revoke all on function public.oyun_kodlari(), public.oyun_izni(uuid, text), public.pc_izni(uuid), public.ogr_oyun_izni(text, text), public.ogt_oyun_izinleri(), public.ogt_oyun_izin(uuid[], text[], text) from public, anon, authenticated;
grant execute on function public.ogr_oyun_izni(text, text) to anon, authenticated;
grant execute on function public.ogt_oyun_izinleri(), public.ogt_oyun_izin(uuid[], text[], text) to authenticated;

commit;

notify pgrst, 'reload schema';
