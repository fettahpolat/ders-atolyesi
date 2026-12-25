-- 53 · Bilgi Evi ve Çocuk Üniversitesi dersleri ayrı (docs/MIMARI.md 6.38)
--
-- Öğretmen yalnız ders verdiği kurum türünün derslerini görür ve seçer. Zümre başkanı ve yönetim rolleri hepsini görür.
-- Bir şubeye ya da kurum müfredatına öbür kurum türünün dersi verilemez. Kayıt silmez. Tekrar çalıştırılabilir.
--   dersler.kurum_turu     'bilgi_evi' | 'cocuk_universitesi' | boş = iki kurumda da verilir
--   ders_turu_uyar(d, k)   bu ders bu kurumda verilebilir mi
--   ders_bana_acik(d)      girişli kişi bu dersi görebilir mi (girişsiz ziyaretçide doğru: tanıtım sayfası ve öğrenci)
--   ders_turu_ayarla(d, t) panelden eklenen dersin türünü ders yöneticisi seçer

alter table public.dersler add column if not exists kurum_turu text;
do $$ begin
  alter table public.dersler add constraint dersler_kurum_turu_kontrol check (kurum_turu in ('bilgi_evi','cocuk_universitesi'));
exception when duplicate_object then null; end $$;
update public.dersler set kurum_turu = 'cocuk_universitesi' where kod in ('tasarim','dijital') and kurum_turu is null;
update public.dersler set kurum_turu = 'bilgi_evi' where kod = 'robotik' and kurum_turu is null;

create or replace function public.ders_turu_uyar(d uuid, k uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select x.kurum_turu is null or y.tur not in ('bilgi_evi','cocuk_universitesi') or x.kurum_turu = y.tur
                     from public.dersler x, public.kurumlar y where x.id = d and y.id = k), true)
$$;

create or replace function public.ders_bana_acik(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is null
      or exists (select 1 from public.dersler x where x.id = d and x.kurum_turu is null)
      or public.tam_yetkili()
      or exists (select 1 from public.profiller p where p.id = auth.uid() and p.durum = 'aktif' and p.yetkiler &&
           array['zumre_gor','tum_gor','kurum_gor','ozet_gor','kurum_yonet','sube_yonet','sube_kur','ders_onayla','uye_onayla',
                 'katalog_duzenle','mufredat_yonet','yetki_yonet','gelistirici']::text[])
      or exists (select 1 from public.subeler s where s.ders_id = d and s.ogretmen_id = auth.uid())
      or exists (select 1 from public.kurum_uyeleri u where u.kisi_id = auth.uid() and public.ders_turu_uyar(d, u.kurum_id))
$$;

create or replace function public.ders_turu_ayarla(p_ders uuid, p_tur text) returns void
language plpgsql security definer set search_path = public as $$
declare v_tur text := nullif(btrim(coalesce(p_tur, '')), '');
begin
  perform public.ders_yazma_izni(p_ders);
  if v_tur is not null and v_tur not in ('bilgi_evi','cocuk_universitesi') then raise exception 'Kurum türü geçersiz.' using errcode = '22023'; end if;
  if v_tur is not null and exists (select 1 from public.subeler s join public.kurumlar k on k.id = s.kurum_id
       where s.ders_id = p_ders and k.tur in ('bilgi_evi','cocuk_universitesi') and k.tur <> v_tur) then
    raise exception 'Bu dersin öbür kurum türünde şubesi var; türü değiştirilemez.';
  end if;
  update public.dersler set kurum_turu = v_tur where id = p_ders;
  perform public.kayit_ekle('ders_turu', p_ders::text, jsonb_build_object('tur', v_tur));
end $$;

-- Şube ve kurum müfredatı: ders ile kurum türü uymalı
create or replace function public.ders_turu_denetle() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.ders_id is not null and new.kurum_id is not null and not public.ders_turu_uyar(new.ders_id, new.kurum_id) then
    raise exception '%', (select case when d.kurum_turu = 'bilgi_evi' then 'Bu bir Bilgi Evi dersi; Çocuk Üniversitesinde verilemez.'
                                      else 'Bu bir Çocuk Üniversitesi dersi; Bilgi Evinde verilemez.' end from public.dersler d where d.id = new.ders_id);
  end if;
  return new;
end $$;
drop trigger if exists sube_ders_turu on public.subeler;
create trigger sube_ders_turu before insert or update of ders_id, kurum_id on public.subeler
  for each row execute function public.ders_turu_denetle();
drop trigger if exists mufredat_ders_turu on public.mufredatlar;
create trigger mufredat_ders_turu before insert or update of ders_id, kurum_id on public.mufredatlar
  for each row execute function public.ders_turu_denetle();

-- Onaylı ders, kurumu artık uymuyorsa sayılmaz
create or replace function public.dersi_veriyor_mu(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and exists (
    select 1 from public.ogretmen_ders od
    where od.ogretmen_id = auth.uid() and od.ders_id = d and od.durum = 'onaylandi') and public.ders_bana_acik(d)
$$;

-- Okuma kuralları (önceki: herkes hepsini okur). Konu ve bölüm, görülen derse bağlıdır.
drop policy if exists ders_oku on public.dersler;
create policy ders_oku on public.dersler for select using (public.ders_bana_acik(id));
drop policy if exists oturum_oku on public.oturumlar;
create policy oturum_oku on public.oturumlar for select using (ders_id in (select x.id from public.dersler x));
drop policy if exists modul_oku on public.moduller;
create policy modul_oku on public.moduller for select using (ders_id in (select x.id from public.dersler x));
drop policy if exists secim_ekle on public.ogretmen_ders;
create policy secim_ekle on public.ogretmen_ders for insert to authenticated
  with check (ogretmen_id = auth.uid() and durum = 'beklemede' and karar_veren is null and public.yetkim('ders_sec')
              and (public.ders_zumresi(ders_id) = public.benim_zumrem() or public.tam_yetkili()) and public.ders_bana_acik(ders_id));

-- Müfredat sayfası: kurumun altında yalnız o kurum türünün dersleri (30'daki işlevin aynısı, bir koşul eklendi)
create or replace function public.mufredat_kapsam()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_yonetici boolean;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  v_yonetici := public.tam_yetkili() or public.yetkim('mufredat_yonet');
  return jsonb_build_object(
    'yonetici', v_yonetici,
    'modul', public.modul_acik('mufredat'),
    'kurumlar', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur, 'dersler', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'id', d.id, 'kod', d.kod, 'ad', d.ad, 'sinif', d.sinif, 'renk', d.renk,
                   'duzenler', public.mufredati_duzenler_mu(k.id, d.id),
                   'kendim', public.mufredat_kendim_olusturur(k.id, d.id),
                   'verilen', exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'sube', (select count(*)::int from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id),
                   'katalog', (select count(*)::int from public.oturumlar o where o.ders_id = d.id),
                   'mufredat', (select jsonb_build_object('id', m.id, 'guncelleme', m.guncelleme,
                        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif))
                      from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id and m.ogretmen_id is null),
                   'benim', (select jsonb_build_object('id', m.id, 'guncelleme', m.guncelleme,
                        'hafta', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id),
                        'aktif', (select count(*)::int from public.mufredat_haftalari h where h.mufredat_id = m.id and h.aktif))
                      from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id and m.ogretmen_id = auth.uid()))
                 order by d.sira, d.ad)
            from public.dersler d
           where d.aktif and not coalesce(d.arsiv, false)
             and public.ders_turu_uyar(d.id, k.id)
             and (public.mufredati_gorur_mu(k.id, d.id) or public.mufredat_kendim_olusturur(k.id, d.id))
             and (public.mufredati_duzenler_mu(k.id, d.id) and (v_yonetici or public.dersi_veriyor_mu(d.id))
                  or public.mufredat_kendim_olusturur(k.id, d.id)
                  or exists (select 1 from public.subeler s where s.kurum_id = k.id and s.ders_id = d.id)
                  or exists (select 1 from public.mufredatlar m where m.kurum_id = k.id and m.ders_id = d.id))), '[]'::jsonb))
        order by k.ad)
        from public.kurumlar k
       where k.aktif and (v_yonetici or public.kurumu_gorur_mu(k.id) or public.kurumda_mi(k.id, 'ogretmen')
              or exists (select 1 from public.subeler s where s.kurum_id = k.id and public.subeyi_gorur_mu(s.id)))), '[]'::jsonb));
end $$;

revoke all on function public.ders_turu_uyar(uuid, uuid), public.ders_turu_ayarla(uuid, text), public.ders_turu_denetle() from public, anon;
grant execute on function public.ders_turu_uyar(uuid, uuid), public.ders_turu_ayarla(uuid, text) to authenticated;
revoke all on function public.ders_bana_acik(uuid) from public;
grant execute on function public.ders_bana_acik(uuid) to anon, authenticated;
