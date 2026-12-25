-- 55 · Yeni şube eğitim öğretim yılına göre açılır (docs/MIMARI.md 6.40). İki kez çalıştırılabilir.
-- Şubeye ders ilk kez verildiğinde (ya da dersi değiştiğinde):
--   başlangıç boşsa ya da geçen yıldan kalmışsa eğitim yılının ilk günü yazılır,
--   şu anki konu, akademik takvime göre bu haftanın konusu olur.
-- Elle verilen (bu yılın içindeki) başlangıç korunur. Açık şubelere dokunulmaz.

-- Bugünü kapsayan yıl, yoksa sıradaki yıl. İkisi de yoksa bugün.
create or replace function public.egitim_yili_basi(p_tarih date default null) returns date
language sql stable set search_path = public as $$
  with b as (select coalesce(p_tarih, (now() at time zone 'Europe/Istanbul')::date) as gun)
  select coalesce(
    (select d.baslangic from public.donemler d where b.gun between d.baslangic and d.bitis order by d.aktif desc, d.baslangic desc limit 1),
    (select d.baslangic from public.donemler d where d.baslangic > b.gun order by d.baslangic limit 1),
    b.gun)
  from b
$$;

create or replace function public.sube_yil_basi_once() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_bas date;
begin
  if new.ders_id is null then return new; end if;
  if tg_op = 'UPDATE' then
    if new.ders_id is not distinct from old.ders_id and new.baslangic is not null then return new; end if;
  end if;
  v_bas := public.egitim_yili_basi();
  if new.baslangic is null or new.baslangic < v_bas then new.baslangic := v_bas; end if;
  return new;
end $$;

create or replace function public.sube_yil_basi_sonra() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_no int; v_konu uuid;
begin
  if new.ders_id is null then return null; end if;
  if tg_op = 'UPDATE' then
    if new.ders_id is not distinct from old.ders_id then return null; end if;
  end if;
  v_no := (public.takvim_durumu(array[new.id]) -> new.id::text ->> 'plan_no')::int;
  if coalesce(v_no, 0) > 0 then
    select id into v_konu from public.oturumlar where ders_id = new.ders_id and no = v_no;
    if v_konu is not null then
      update public.subeler set guncel_oturum_id = v_konu where id = new.id and guncel_oturum_id is distinct from v_konu;
    end if;
  end if;
  return null;
end $$;

revoke all on function public.egitim_yili_basi(date), public.sube_yil_basi_once(), public.sube_yil_basi_sonra() from public, anon, authenticated;

drop trigger if exists sube_yil_basi_once on public.subeler;
create trigger sube_yil_basi_once before insert or update of ders_id on public.subeler
  for each row execute function public.sube_yil_basi_once();
drop trigger if exists sube_yil_basi_sonra on public.subeler;
create trigger sube_yil_basi_sonra after insert or update of ders_id on public.subeler
  for each row execute function public.sube_yil_basi_sonra();

-- 19'daki sürümle aynı; yalnız "başlangıç = bugün" satırı kalktı (başlangıcı yukarıdaki tetikleyici yazar).
create or replace function public.ogretmen_sube_al(p_sube uuid, p_ders uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.subeler; d public.dersler; v_ilk uuid;
begin
  if not (public.aktif_mi() and public.yetkim('sinif_yonet')) then
    raise exception 'Şube yetkin yok' using errcode = '42501';
  end if;
  select * into s from public.subeler where id = p_sube for update;
  if s.id is null then raise exception 'Şube bulunamadı'; end if;
  if not public.kurumda_mi(s.kurum_id, 'ogretmen') then
    raise exception 'Bu kurumda öğretmen olarak kayıtlı değilsin' using errcode = '42501';
  end if;
  if s.ogretmen_id is not null then
    if s.ogretmen_id = auth.uid() then raise exception 'Bu şube zaten sende'; end if;
    raise exception 'Bu şubeyi başka bir öğretmen almış';
  end if;
  select * into d from public.dersler where id = p_ders;
  if d.id is null or coalesce(d.arsiv, false) then raise exception 'Ders bulunamadı'; end if;
  if not public.dersi_veriyor_mu(p_ders) then
    raise exception 'Bu ders onaylı derslerin arasında değil' using errcode = '42501';
  end if;
  if s.ders_id is not null and s.ders_id <> p_ders and exists (select 1 from public.yoklamalar where sube_id = p_sube) then
    raise exception 'Bu şubede başka derse ait ders kaydı var; bu dersle alınamaz';
  end if;
  if s.ders_id is distinct from p_ders then
    select id into v_ilk from public.oturumlar where ders_id = p_ders order by no limit 1;
  end if;
  update public.subeler
     set ogretmen_id = auth.uid(), ders_id = p_ders,
         guncel_oturum_id = case when s.ders_id is distinct from p_ders then v_ilk else guncel_oturum_id end
   where id = p_sube;
  perform public.kayit_ekle('ogretmen_sube_al', p_sube::text, jsonb_build_object('kurum', s.kurum_id, 'ders', p_ders));
end $$;
