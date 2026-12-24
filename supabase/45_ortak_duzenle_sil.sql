-- Ders Atölyesi · 45: Ortak projeyi iki öğrenci de düzenler; silmek öğretmen izniyle (docs/MIMARI.md 6.26)
-- Fettah'ın isteği (2026-12-24): "ortak scratch projesi yapan 2 kişi de projeyi düzenleyip devam edip silebilsin, ama silmek
-- için öğretmene izin bildirimi gitsin, öğretmen onaylarsa silebilsin".
--   * Ortak proje = proje_ortaklari satırı onaylı ya da onay bekliyor (44). İki öğrenci de aynı projenin üstüne kaydeder.
--   * İkisi aynı anda çalışırsa sonra kaydeden diğerinin işini ezemez: her kayıtta surum artar, eski sürümle gelen kayıt
--     DA409 ile reddedilir; sayfa kendi çalışmasını ayrı proje olarak kaydetmeyi önerir. Sürüm p_ozet._surum ile gelir (imza aynı).
--   * Silme: isteyen öğrenci izin ister, şubenin öğretmeni yanıtlar, izin çıkınca YALNIZ isteyen siler; proje ikisinden de gider.
--     Ortak olmayan proje eskisi gibi izinsiz silinir. Ortaklık biter ya da değişirse istek de silinir.
--   * Arkadaşı çalışıp kaydettiyse yükleyen ortaklık isteğinden vazgeçemez (izinsiz silmenin arka kapısı olmasın).
-- Mevcut satırların içeriği değişmez. Tekrar çalıştırılabilir. Önce 44; 09, 37 ya da 44 yeniden çalışırsa ardından bu da çalışmalı.

begin;

alter table public.ogrenci_projeleri add column if not exists surum int not null default 1;
alter table public.ogrenci_projeleri add column if not exists duzenleyen uuid references public.ogrenciler(id) on delete set null;
create index if not exists ogrenci_projeleri_duzenleyen_idx on public.ogrenci_projeleri (duzenleyen);
alter table public.proje_ortaklari add column if not exists calisti boolean not null default false;

create table if not exists public.proje_silme_istekleri (
  id           uuid primary key default gen_random_uuid(),
  proje_id     uuid not null unique references public.ogrenci_projeleri(id) on delete cascade,
  isteyen      uuid not null references public.ogrenciler(id) on delete cascade,
  durum        text not null default 'bekliyor' check (durum in ('bekliyor', 'onayli', 'reddedildi')),
  istek_zaman  timestamptz not null default now(),
  yanit_zaman  timestamptz,
  yanitlayan   uuid references public.profiller(id) on delete set null
);
create index if not exists proje_silme_isteyen_idx on public.proje_silme_istekleri (isteyen);
create index if not exists proje_silme_yanitlayan_idx on public.proje_silme_istekleri (yanitlayan);
-- Yalnız aşağıdaki işlevlerle okunur ve yazılır
alter table public.proje_silme_istekleri enable row level security;
revoke all on public.proje_silme_istekleri from public, anon, authenticated;

-- ------------------------------------------------------------------ YARDIMCILAR
create or replace function public.proje_ortak_mi(p_proje uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.proje_ortaklari where proje_id = p_proje and durum in ('onayli', 'bekliyor'))
$$;

create or replace function public.silme_bilgisi(p_proje uuid, p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('durum', i.durum, 'benim', i.isteyen = p_ogr,
         'kim', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = i.isteyen))
    from public.proje_silme_istekleri i where i.proje_id = p_proje and public.proje_ortak_mi(p_proje)
$$;

-- Ortaklık biterse ya da ortak değişirse silme isteği ve "çalıştı" bilgisi geçersizdir
create or replace function public.ortak_degisti()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    delete from public.proje_silme_istekleri where proje_id = old.proje_id;
    return old;
  end if;
  if new.ogrenci_id is distinct from old.ogrenci_id then new.calisti := false; end if;
  if new.durum = 'reddedildi' or new.ogrenci_id is distinct from old.ogrenci_id then
    delete from public.proje_silme_istekleri where proje_id = new.proje_id;
  end if;
  return new;
end $$;
drop trigger if exists proje_ortak_degisti on public.proje_ortaklari;
create trigger proje_ortak_degisti before update or delete on public.proje_ortaklari
  for each row execute function public.ortak_degisti();

-- 44'teki işlev; tek ek: silme isteğinin durumu
create or replace function public.ortak_bilgisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'gun', (public.proje_ortak_ayar()->>'gun')::int,
    'arkadaslar', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ad', public.ogrenci_adi(b)) order by public.ogrenci_adi(b))
        from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
       where a.id = p_ogr), '[]'::jsonb),
    'projelerim', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'durum', o.durum, 'silme', public.silme_bilgisi(p.id, p_ogr),
          'ortak', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = o.ogrenci_id),
          'istenebilir', coalesce(o.durum, 'reddedildi') = 'reddedildi' and p.sube_id = a.sube_id
             and p.olusturma > now() - make_interval(days => (public.proje_ortak_ayar()->>'gun')::int)))
        from public.ogrenci_projeleri p join public.ogrenciler a on a.id = p.ogrenci_id
        left join public.proje_ortaklari o on o.proje_id = p.id
       where p.ogrenci_id = p_ogr), '[]'::jsonb),
    'ortak', coalesce((select jsonb_agg(jsonb_build_object(
          'id', p.id, 'oturum_id', p.oturum_id, 'oturum_kod', ot.kod, 'oturum_no', ot.no, 'oturum_baslik', ot.baslik,
          'baslik', p.baslik, 'dosya_adi', p.dosya_adi, 'tur', p.tur, 'boyut', p.boyut, 'ozet', p.ozet, 'link', p.link,
          'seviye', case when o.durum = 'onayli' then p.seviye end, 'ogretmen_notu', case when o.durum = 'onayli' then p.ogretmen_notu end,
          'rozet', case when o.durum = 'onayli' then p.rozet end, 'puan', case when o.durum = 'onayli' then p.puan end,
          'ortak_durum', o.durum, 'silme', public.silme_bilgisi(p.id, p_ogr),
          'olusturma', p.olusturma, 'guncelleme', p.guncelleme,
          'sahip', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = p.ogrenci_id)) order by p.olusturma desc)
        from public.proje_ortaklari o join public.ogrenci_projeleri p on p.id = o.proje_id
        left join public.oturumlar ot on ot.id = p.oturum_id
       where o.ogrenci_id = p_ogr and o.durum in ('onayli', 'bekliyor')), '[]'::jsonb))
$$;

-- ------------------------------------------------------------------ KAYDETME
-- 09'daki işlev; fark: ortak da kaydeder, sürüm denetlenir
create or replace function public.ogr_proje_kaydet(
  p_token text,
  p_oturum_kod text,
  p_baslik text,
  p_dosya_adi text,
  p_tur text,
  p_boyut int,
  p_ozet jsonb,
  p_icerik_b64 text,
  p_link text default null,
  p_proje_id uuid default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_sube_id uuid;
  v_ders_id uuid;
  v_oturum_id uuid := null;
  v_pid uuid;
  v_surum int;
  v_acilan text := p_ozet->>'_surum';
  v_sayi int;
  v_baslik text := btrim(coalesce(p_baslik, ''));
  v_tur text := coalesce(nullif(btrim(p_tur), ''), 'sb3');
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select g.sube_id, s.ders_id into v_sube_id, v_ders_id
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id
   where g.id = v_ogr_id;

  if char_length(v_baslik) < 2 or char_length(v_baslik) > 120 then
    raise exception 'Proje başlığı 2 ile 120 karakter arasında olmalıdır.';
  end if;
  if v_tur not in ('sb3','stl','tinkercad','diger') then
    raise exception 'Desteklenmeyen proje türü.';
  end if;
  if coalesce(p_boyut, 0) > 4194304 or char_length(coalesce(p_icerik_b64, '')) > 5600000 then
    raise exception 'Dosya boyutu en çok 4 MB olabilir.';
  end if;
  if v_tur <> 'tinkercad' and (p_icerik_b64 is null or char_length(p_icerik_b64) < 8) then
    raise exception 'Yüklenecek dosya boş görünüyor.';
  end if;
  if v_tur = 'tinkercad' and (p_link is null or btrim(p_link) = '') then
    raise exception 'Tinkercad proje bağlantısı gerekli.';
  end if;

  if p_oturum_kod is not null and btrim(p_oturum_kod) <> '' then
    select id into v_oturum_id from public.oturumlar where kod = btrim(p_oturum_kod) and ders_id = v_ders_id limit 1;
  end if;

  if p_proje_id is not null then
    -- Ortak projeyi iki öğrenci de kaydeder; açtığı sürüm eskidiyse üstüne yazılmaz
    select surum into v_surum from public.ogrenci_projeleri
     where id = p_proje_id and (ogrenci_id = v_ogr_id or public.proje_ortagi_mi(id, v_ogr_id)) for update;
    if v_surum is not null and v_acilan ~ '^[0-9]{1,9}$' and v_acilan::int <> v_surum and public.proje_ortak_mi(p_proje_id) then
      raise exception 'Sen açtıktan sonra bu ortak proje değişti. Arkadaşın yeni hâlini kaydetmiş olabilir.' using errcode = 'DA409';
    end if;
    update public.ogrenci_projeleri
       set oturum_id = coalesce(v_oturum_id, oturum_id),
           baslik = v_baslik,
           dosya_adi = coalesce(nullif(btrim(p_dosya_adi), ''), dosya_adi),
           tur = v_tur,
           boyut = coalesce(p_boyut, 0),
           ozet = coalesce(p_ozet, '{}'::jsonb) - '_surum',
           link = nullif(btrim(coalesce(p_link, '')), ''),
           surum = surum + 1,
           duzenleyen = v_ogr_id,
           guncelleme = now()
     where id = p_proje_id and v_surum is not null
    returning id, surum into v_pid, v_surum;

    if v_pid is null then
      raise exception 'Güncellenecek proje bulunamadı.';
    end if;
  else
    select count(*)::int into v_sayi from public.ogrenci_projeleri where ogrenci_id = v_ogr_id;
    if v_sayi >= 60 then
      raise exception 'Portfolyonda en fazla 60 proje saklayabilirsin. Eski bir projeyi silip tekrar dene.';
    end if;

    insert into public.ogrenci_projeleri (ogrenci_id, sube_id, oturum_id, baslik, dosya_adi, tur, boyut, ozet, link)
    values (v_ogr_id, v_sube_id, v_oturum_id, v_baslik, nullif(btrim(coalesce(p_dosya_adi, '')), ''),
            v_tur, coalesce(p_boyut, 0), coalesce(p_ozet, '{}'::jsonb) - '_surum', nullif(btrim(coalesce(p_link, '')), ''))
    returning id, surum into v_pid, v_surum;
  end if;

  update public.proje_ortaklari set calisti = true
   where proje_id = v_pid and ogrenci_id = v_ogr_id and not calisti;

  if p_icerik_b64 is not null and char_length(p_icerik_b64) >= 8 then
    insert into public.ogrenci_proje_dosya (proje_id, icerik_b64)
    values (v_pid, p_icerik_b64)
    on conflict (proje_id) do update set icerik_b64 = excluded.icerik_b64;
  end if;

  return jsonb_build_object('id', v_pid, 'ok', true, 'surum', v_surum);
end $$;

-- 37'deki işlev; tek ek: surum
create or replace function public.ogr_proje_indir(p_token text, p_proje_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_ogr_id uuid;
  v_p record;
begin
  v_ogr_id := public.ogr_token_bul(p_token);
  if v_ogr_id is null then
    raise exception 'Oturum geçersiz. Tekrar giriş yap.';
  end if;

  select p.id, p.baslik, p.dosya_adi, p.tur, p.boyut, p.ozet, p.surum, d.icerik_b64
    into v_p
    from public.ogrenci_projeleri p
    left join public.ogrenci_proje_dosya d on d.proje_id = p.id
   where p.id = p_proje_id and (p.ogrenci_id = v_ogr_id or public.proje_ortagi_mi(p.id, v_ogr_id));

  if v_p.id is null then
    raise exception 'Proje bulunamadı.';
  end if;

  return jsonb_build_object(
    'id', v_p.id,
    'baslik', v_p.baslik,
    'dosya_adi', v_p.dosya_adi,
    'tur', v_p.tur,
    'boyut', v_p.boyut,
    'ozet', v_p.ozet,
    'surum', v_p.surum,
    'icerik_b64', v_p.icerik_b64
  );
end $$;

-- 37'deki işlev; tek ek: arkadaş çalıştıysa vazgeçilemez
create or replace function public.ogr_ortak_vazgec(p_token text, p_proje uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if exists (select 1 from public.proje_ortaklari o join public.ogrenci_projeleri p on p.id = o.proje_id
              where p.id = p_proje and p.ogrenci_id = v_ogr and o.durum = 'bekliyor' and o.calisti) then
    raise exception 'Arkadaşın bu projede çalışıp kaydetti. Ortaklığı ancak öğretmenin kaldırabilir.';
  end if;
  delete from public.proje_ortaklari o using public.ogrenci_projeleri p
   where o.proje_id = p_proje and o.durum = 'bekliyor' and p.id = o.proje_id and p.ogrenci_id = v_ogr;
  return public.ortak_bilgisi(v_ogr);
end $$;

-- ------------------------------------------------------------------ SİLME (ÖĞRENCİ)
create or replace function public.ogr_proje_sil(p_token text, p_proje_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_ogr_id uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr_id is null then raise exception 'Oturum geçersiz.'; end if;
  perform 1 from public.ogrenci_projeleri where id = p_proje_id for update;
  if public.proje_ortak_mi(p_proje_id) then
    if not exists (select 1 from public.proje_silme_istekleri i join public.ogrenci_projeleri p on p.id = i.proje_id
                    where i.proje_id = p_proje_id and i.isteyen = v_ogr_id and i.durum = 'onayli'
                      and (p.ogrenci_id = v_ogr_id or public.proje_ortagi_mi(p.id, v_ogr_id))) then
      raise exception 'Ortak projeyi silmek için önce öğretmeninin izin vermesi gerekir.';
    end if;
    delete from public.ogrenci_projeleri where id = p_proje_id;
  else
    delete from public.ogrenci_projeleri where id = p_proje_id and ogrenci_id = v_ogr_id;
  end if;
end $$;

create or replace function public.ogr_silme_iste(p_token text, p_proje uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_sube uuid;
  v_i public.proje_silme_istekleri;
  v_dk int := (public.proje_ortak_ayar()->>'bekle_dk')::int;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  select sube_id into v_sube from public.ogrenci_projeleri
   where id = p_proje and (ogrenci_id = v_ogr or public.proje_ortagi_mi(id, v_ogr)) for update;
  if v_sube is null or not public.proje_ortak_mi(p_proje) then raise exception 'Ortak proje bulunamadı.'; end if;
  if not exists (select 1 from public.subeler where id = v_sube and ogretmen_id is not null) then
    raise exception 'Bu proje için istek gönderilemiyor. Öğretmenine söyle.';
  end if;
  select * into v_i from public.proje_silme_istekleri where proje_id = p_proje;
  if v_i.durum = 'bekliyor' then raise exception 'Bu proje için silme isteği zaten öğretmeninizde.'; end if;
  if v_i.durum = 'onayli' then raise exception 'Öğretmeniniz bu projenin silinmesine zaten izin verdi.'; end if;
  if v_i.durum = 'reddedildi' and v_i.yanit_zaman > now() - make_interval(mins => v_dk) then
    raise exception 'Öğretmenin az önce yanıtladı. % dakika sonra yeniden isteyebilirsin.', v_dk;
  end if;
  insert into public.proje_silme_istekleri (proje_id, isteyen) values (p_proje, v_ogr)
  on conflict (proje_id) do update
    set isteyen = excluded.isteyen, durum = 'bekliyor', istek_zaman = now(), yanit_zaman = null, yanitlayan = null;
  return public.ortak_bilgisi(v_ogr);
end $$;

-- İsteyen, yanıtlanmamış isteğini ya da aldığı izni geri bırakır
create or replace function public.ogr_silme_vazgec(p_token text, p_proje uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  delete from public.proje_silme_istekleri where proje_id = p_proje and isteyen = v_ogr and durum in ('bekliyor', 'onayli');
  return public.ortak_bilgisi(v_ogr);
end $$;

-- ------------------------------------------------------------------ SİLME (ÖĞRETMEN)
create or replace function public.ogt_silme_sayi()
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.proje_silme_istekleri i join public.ogrenci_projeleri p on p.id = i.proje_id
   where i.durum = 'bekliyor' and public.sube_sahibi_mi(p.sube_id)
$$;

create or replace function public.ogt_silme_istekler()
returns jsonb language sql stable security definer set search_path = public as $$
  with x as (
    select i.id, i.durum, i.istek_zaman, i.yanit_zaman, p.baslik, p.ogrenci_id, s.id as sube_id, s.ad as sube_ad, ot.no,
           public.ogrenci_adi(a) as ad,
           (select public.ogrenci_adi(g) from public.ogrenciler g
             where g.id = case when i.isteyen = p.ogrenci_id then o.ogrenci_id else p.ogrenci_id end) as ortak
      from public.proje_silme_istekleri i
      join public.ogrenci_projeleri p on p.id = i.proje_id
      join public.proje_ortaklari o on o.proje_id = p.id
      join public.ogrenciler a on a.id = i.isteyen
      join public.subeler s on s.id = p.sube_id
      left join public.oturumlar ot on ot.id = p.oturum_id
     where public.sube_sahibi_mi(p.sube_id)
  ), son as (
    select * from x where durum <> 'bekliyor' and yanit_zaman > now() - interval '14 days' order by yanit_zaman desc limit 40
  )
  select jsonb_build_object(
    'bekleyen', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ad, 'ortak', ortak, 'baslik', baslik, 'no', no,
        'ogrenci_id', ogrenci_id, 'sube_id', sube_id, 'sube_ad', sube_ad, 'zaman', istek_zaman) order by sube_ad, istek_zaman) from x where durum = 'bekliyor'), '[]'::jsonb),
    'son', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'ad', ad, 'ortak', ortak, 'baslik', baslik, 'no', no,
        'ogrenci_id', ogrenci_id, 'sube_id', sube_id, 'sube_ad', sube_ad, 'zaman', yanit_zaman, 'durum', durum) order by yanit_zaman desc) from son), '[]'::jsonb))
$$;

-- İzin ver / reddet / izni kaldır. Proje burada silinmez; izin alan öğrenci siler.
create or replace function public.ogt_silme_yanitla(p_idler uuid[], p_onay boolean)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_onay is null or coalesce(cardinality(p_idler), 0) not between 1 and 200 then raise exception 'Geçersiz istek.'; end if;
  update public.proje_silme_istekleri i
     set durum = case when p_onay then 'onayli' else 'reddedildi' end, yanit_zaman = now(), yanitlayan = auth.uid()
    from public.ogrenci_projeleri p
   where i.id = any (p_idler) and p.id = i.proje_id and public.sube_sahibi_mi(p.sube_id);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Bu isteği yalnız şubenin öğretmeni yanıtlar (öğrenci vazgeçmiş ya da projeyi silmiş de olabilir).'; end if;
  return n;
end $$;

-- ------------------------------------------------------------------ YETKİLER
revoke all on function public.proje_ortak_mi(uuid), public.silme_bilgisi(uuid, uuid), public.ortak_degisti(), public.ortak_bilgisi(uuid),
  public.ogr_silme_iste(text, uuid), public.ogr_silme_vazgec(text, uuid),
  public.ogt_silme_sayi(), public.ogt_silme_istekler(), public.ogt_silme_yanitla(uuid[], boolean) from public, anon, authenticated;
grant execute on function public.ogr_silme_iste(text, uuid), public.ogr_silme_vazgec(text, uuid) to anon, authenticated;
grant execute on function public.ogt_silme_sayi(), public.ogt_silme_istekler(), public.ogt_silme_yanitla(uuid[], boolean) to authenticated;

notify pgrst, 'reload schema';

commit;
