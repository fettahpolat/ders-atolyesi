-- 103 · Öğretmen blok oyununu kendi şubesinde açar, kapatır (docs/MIMARI.md 6.58.6). Tekrar çalıştırılabilir. 65, 71, 73, 74 ve 98'den sonra.
--
-- Fettah'ın isteği (2027-01-02): "Oyunu öğretmen kapatıp açabilsin kendi şubelerinde, çünkü derste ders dinlemeyip oynuyorlar."
-- Kural:
--   * Şubenin durumu üçten biridir: 'acik' (kayıt yoksa da böyledir), 'ders' (ders saatinde kapalı, teneffüste ve ders dışında açık), 'kapali'.
--   * Kapalıyken öğrenci "Tek başına" dünyaya da giremez; açık oyun birkaç saniyede kapanır, yapılanlar saklanır.
--     Öğretmenin süreyle açtığı sınıf dünyası bunun dışındadır: öğretmen bilerek açmıştır. 'kapali' seçilince açık sınıf dünyası da kapanır.
--   * Ders saati programdan gelir (zil_gunluk, 71; tatil ve iptal dahil). Canlı ders (60) sürüyorsa program olmasa da ders vardır.
--   * Aynı sınıfın öbür dersi (73): öğrenci öteki dersin koduyla girip kaçamasın diye kardeş şubenin yasağı o dersin saatinde geçerlidir;
--     iki dersin öğretmeni aynı kişiyse 'kapali' her zaman geçerlidir.
--   * Yalnız şubenin kendi öğretmeni değiştirir. Öğrenci yalnız kendi durumunu görür.
-- Yeni tablo (doğrudan erişim yok): pc_izin. Yeni işlevler: pc_ders_sonu, pc_izni, ogr_pc_izin, ogt_pc_izin. Değişen: ogr_pc_durum, ogt_pc_subeler (imzaları aynı).

begin;

create table if not exists public.pc_izin (
  sube_id uuid primary key references public.subeler(id) on delete cascade,
  durum   text not null default 'acik' check (durum in ('acik', 'ders', 'kapali')),
  kim     uuid,
  an      timestamptz not null default now()
);
alter table public.pc_izin enable row level security;
revoke all on public.pc_izin from public, anon, authenticated;

-- Şubenin şu an süren dersi ne zaman bitiyor; ders yoksa null. Uzun dersin içindeki teneffüs ders sayılmaz. Canlı ders programsızsa: 'infinity'.
create or replace function public.pc_ders_sonu(p_sube uuid)
returns timestamptz language sql stable security definer set search_path = public as $$
  with b as (select (now() at time zone 'Europe/Istanbul')::date gun, (now() at time zone 'Europe/Istanbul')::time saat)
  select coalesce(
    (select max((b.gun + z.bitis) at time zone 'Europe/Istanbul')
       from b, public.subeler s, public.zil_gunluk(s.ogretmen_id, b.gun) z
      where s.id = p_sube and z.sube_id = p_sube and z.neden is null and b.saat >= z.bas and b.saat < z.bitis
        and not exists (select 1 from jsonb_array_elements(z.aralar) x where b.saat >= (x->>'bas')::time and b.saat < (x->>'bit')::time)),
    (select 'infinity'::timestamptz from public.canli_dersler c where c.sube_id = p_sube and public.canli_suruyor(c) limit 1))
$$;

-- Öğrencinin şubesinde oyun şu an açık mı: {acik, neden: 'kapali' | 'ders', son: dersin bitişi (ms) ya da null}
create or replace function public.pc_izni(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_son timestamptz; v_kapali boolean; v_ders boolean;
begin
  with y as (
    select i.durum, x.id = p_sube as kendi, x.ogretmen_id = s.ogretmen_id as ayni, public.pc_ders_sonu(x.id) as son
      from public.subeler s
      join public.subeler x on x.id = s.id or x.id in (select public.sinif_kardesleri(s.id))
      join public.pc_izin i on i.sube_id = x.id and i.durum <> 'acik'
     where s.id = p_sube)
  select bool_or(durum = 'kapali' and (kendi or ayni)), bool_or(son is not null), max(son) into v_kapali, v_ders, v_son from y;
  if coalesce(v_kapali, false) then return jsonb_build_object('acik', false, 'neden', 'kapali', 'son', null); end if;
  if coalesce(v_ders, false) then
    return jsonb_build_object('acik', false, 'neden', 'ders', 'son', case when v_son < 'infinity' then (extract(epoch from v_son) * 1000)::bigint end);
  end if;
  return jsonb_build_object('acik', true);
end $$;

-- Tek başına oynayan sayfa 10 saniyede bir sorar
create or replace function public.ogr_pc_izin(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record;
begin
  select * into k from public.pc_ogrenci(p_token);
  return public.pc_izni(k.o_sube);
end $$;

-- 65'teki işlev; eklenen: izin
create or replace function public.ogr_pc_durum(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare k record;
begin
  select * into k from public.pc_ogrenci(p_token);
  return jsonb_build_object('ad', k.o_ad, 'sube', (select ad from public.subeler where id = k.o_sube),
    'kalan', (select greatest(0, extract(epoch from bitis - now()))::int from public.pc_oyun where id = k.o_oyun),
    'icerde', (select count(*) from public.pc_kisi where oyun_id = k.o_oyun and son > now() - interval '15 seconds'),
    'yildiz', (select coalesce(sum(cardinality(yildiz)), 0) from public.pc_dunya where oyun_id = k.o_oyun),
    'izin', public.pc_izni(k.o_sube));
end $$;

-- 65'teki işlev; eklenen: izin (şubenin durumu), derste (şu an ders var mı), saatli (ders saati programda var mı)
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
        'saatli', exists (select 1 from public.program_dersleri d join public.program_gunleri g on g.id = d.gun_id where d.sube_id = s.id and g.donem_id = public.program_donemi())) order by s.ad), '[]')
      from public.subeler s left join public.kurumlar k on k.id = s.kurum_id left join public.pc_oyun o on o.sube_id = s.id left join public.pc_izin i on i.sube_id = s.id where s.ogretmen_id = auth.uid()));
end $$;

-- Öğretmen, bir ya da birkaç şubesi için. 'kapali' açık sınıf dünyasını da kapatır.
create or replace function public.ogt_pc_izin(p_subeler uuid[], p_durum text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın onaylı değil.'; end if;
  if p_durum is null or p_durum not in ('acik', 'ders', 'kapali') then raise exception 'Durumu listeden seç.'; end if;
  if coalesce(cardinality(p_subeler), 0) not between 1 and 100 then raise exception 'Şube seç.'; end if;
  if exists (select 1 from unnest(p_subeler) x where x is null or not public.sube_sahibi_mi(x)) then raise exception 'Oyunu yalnız şubenin öğretmeni açıp kapatır.'; end if;
  insert into public.pc_izin as i (sube_id, durum, kim) select distinct x, p_durum, auth.uid() from unnest(p_subeler) x
  on conflict (sube_id) do update set durum = excluded.durum, kim = excluded.kim, an = now() where i.durum <> excluded.durum;
  if p_durum = 'kapali' then update public.pc_oyun set bitis = now(), cagri = null where sube_id = any(p_subeler) and bitis > now(); end if;
  return public.ogt_pc_subeler();
end $$;

revoke all on function public.pc_ders_sonu(uuid), public.pc_izni(uuid), public.ogr_pc_izin(text), public.ogr_pc_durum(text), public.ogt_pc_subeler(), public.ogt_pc_izin(uuid[], text) from public, anon, authenticated;
grant execute on function public.ogr_pc_izin(text), public.ogr_pc_durum(text) to anon, authenticated;
grant execute on function public.ogt_pc_subeler(), public.ogt_pc_izin(uuid[], text) to authenticated;

commit;

notify pgrst, 'reload schema';
