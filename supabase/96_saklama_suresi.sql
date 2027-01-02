-- 96 · Saklama süresi (docs/MIMARI.md 6.87): kurstan ayrılan öğrencinin bilgileri 1 yıl, veli izin kayıtları 3 yıl sonra silinir. 95.ten sonra. Tekrar çalıştırılabilir.
-- Modül kapalı gelir ve kendiliğinden hiçbir şey silmez. Geliştirici önce listeyi görür, modülü açar, silmeyi kendisi başlatır. Zamanlanmış iş yoktur.
begin;

-- Ayrılma günü: öğrenci pasife alındığı an. Bu dosyadan önce pasif olanlar için bugün sayılır (gerçek günü bilinmiyor; erken silmektense geç silmek).
alter table public.ogrenciler add column if not exists ayrilma timestamptz;
update public.ogrenciler set ayrilma = now() where not aktif and ayrilma is null;
create or replace function public.ogrenci_ayrilma_yaz() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then new.ayrilma := case when new.aktif then null else coalesce(new.ayrilma, now()) end;
  elsif new.aktif is distinct from old.aktif then new.ayrilma := case when new.aktif then null else now() end;
  else new.ayrilma := old.ayrilma; end if;
  return new;
end $$;
revoke all on function public.ogrenci_ayrilma_yaz() from public, anon, authenticated;
drop trigger if exists ogrenciler_ayrilma on public.ogrenciler;
create trigger ogrenciler_ayrilma before insert or update on public.ogrenciler for each row execute function public.ogrenci_ayrilma_yaz();

-- Öğrenci silinince izin kayıtları (81, 89) 3 yıl dolana kadar burada durur: veli izni verdiğini gösterebilsin.
create table if not exists public.veli_izin_arsivi (
  id          bigint primary key,
  ogrenci_id  uuid not null,
  ogrenci     text,
  surum       int not null,
  ad          text,
  yakinlik    text not null,
  izinler     jsonb not null,
  zaman       timestamptz not null,
  ip          text,
  tarayici    text,
  silinme     timestamptz not null default now()
);
alter table public.veli_izin_arsivi enable row level security;
revoke all on public.veli_izin_arsivi from public, anon, authenticated;
-- 95: kanıtı Drive'da olan kaydın dosyası arşivde kalır, arşivden silinince Drive'dan da silinir
alter table public.veli_izin_arsivi alter column ad drop not null;
alter table public.veli_izin_arsivi add column if not exists kanit_id    uuid;
alter table public.veli_izin_arsivi add column if not exists kanit_drive text;
alter table public.veli_izin_arsivi add column if not exists kanit_imza  text;
create or replace function public.veli_arsiv_birak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.kanit_drive is not null then insert into public.dosya_cop (drive_id) values (old.kanit_drive) on conflict do nothing; end if;
  return null;
end $$;
revoke all on function public.veli_arsiv_birak() from public, anon, authenticated;
drop trigger if exists veli_izin_arsivi_sil on public.veli_izin_arsivi;
create trigger veli_izin_arsivi_sil after delete on public.veli_izin_arsivi for each row execute function public.veli_arsiv_birak();

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, aktif, sira, yerlesik) values
  ('saklama_silme', 'Saklama süresi dolanları silme', 'Kurstan ayrılalı 1 yılı geçen öğrencinin bilgileri ve 3 yılı geçen eski veli izin kayıtları silinebilir.', 'gelistirici', null, false, 95, true)
on conflict (kod) do nothing;

-- Ne silinecek: hiçbir şeyi değiştirmez
create or replace function public.saklama_listesi() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu bilgi için yetkin yok.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'acik', coalesce((select aktif from public.sistem_modulleri where kod = 'saklama_silme'), false),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'sube', s.ad, 'etiket', g.etiket, 'ayrilma', g.ayrilma) order by g.ayrilma)
       from public.ogrenciler g join public.subeler s on s.id = g.sube_id where not g.aktif and g.ayrilma < now() - interval '1 year'), '[]'::jsonb),
    'eski_izin', (select count(*) from public.veli_izinleri z where z.zaman < now() - interval '3 years'
       and exists (select 1 from public.veli_izinleri y where y.ogrenci_id = z.ogrenci_id and y.id > z.id)),
    'arsiv', (select count(*) from public.veli_izin_arsivi where silinme < now() - interval '3 years'));
end $$;

-- Silme: modül açıksa, geliştirici başlatır. Geçerli (son) veli izni silinmez; öğrenciyle giden izinler arşive alınır.
create or replace function public.saklama_sil() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ogr int; v_izin int; v_arsiv int;
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu işlem için yetkin yok.' using errcode = '42501'; end if;
  if not coalesce((select aktif from public.sistem_modulleri where kod = 'saklama_silme'), false) then raise exception 'Saklama süresi silmesi kapalı.'; end if;
  insert into public.veli_izin_arsivi (id, ogrenci_id, ogrenci, surum, ad, yakinlik, izinler, zaman, ip, tarayici, kanit_id, kanit_drive, kanit_imza)
  select z.id, z.ogrenci_id, coalesce(nullif(btrim(g.ad_soyad), ''), g.gorunen_ad, g.etiket), z.surum, z.ad, z.yakinlik, z.izinler, z.zaman, z.ip, z.tarayici,
         z.kanit_id, z.kanit_drive, z.kanit_imza
    from public.veli_izinleri z join public.ogrenciler g on g.id = z.ogrenci_id
   where not g.aktif and g.ayrilma < now() - interval '1 year'
  on conflict (id) do nothing;
  delete from public.ogrenciler where not aktif and ayrilma < now() - interval '1 year';
  get diagnostics v_ogr = row_count;
  delete from public.veli_izinleri z where z.zaman < now() - interval '3 years'
     and exists (select 1 from public.veli_izinleri y where y.ogrenci_id = z.ogrenci_id and y.id > z.id);
  get diagnostics v_izin = row_count;
  delete from public.veli_izin_arsivi where silinme < now() - interval '3 years';
  get diagnostics v_arsiv = row_count;
  perform public.kayit_ekle('saklama_sil', null, jsonb_build_object('ogrenci', v_ogr, 'eski_izin', v_izin, 'arsiv', v_arsiv));
  return jsonb_build_object('ogrenci', v_ogr, 'eski_izin', v_izin, 'arsiv', v_arsiv);
end $$;

revoke all on function public.saklama_listesi(), public.saklama_sil() from public, anon, authenticated;
grant execute on function public.saklama_listesi(), public.saklama_sil() to authenticated;

notify pgrst, 'reload schema';
commit;
