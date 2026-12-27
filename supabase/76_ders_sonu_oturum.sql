-- 76 · Ders bitince o şubenin açık öğrenci oturumları kapanır (docs/MIMARI.md 6.70). İki kez çalıştırılabilir, kayıt silmez.
--
-- Fettah'ın isteği (2026-12-27): ders bitince oturumu açık kalan öğrencinin oturumu kapansın; her öğretmenin dersi yalnız
-- kendi şubesini ilgilendirsin.
--   * Ders saati öğretmenin ders programından gelir (56); tatil, iptal ve telafi günü zil ile aynı kuraldır (71, zil_gunluk).
--   * Ayar öğretmenindir (zil_ayar.oturum_kapat) ve kapalı başlar. Yalnız kendi şubelerini etkiler.
--   * Oturumun ders sonu, girişten sonraki ilk ders bitişidir. Aynı şubenin en çok 30 dakika arayla süren dersleri tek ders
--     sayılır. Ders bittikten sonra giren öğrencinin önünde ders sonu yoktur, oturumu kapanmaz.
--   * Sınır veritabanındadır: ogrenci_oturumlari.bitis hiçbir yoldan ders sonunu geçemez (tetikleyici). Bilgisayar uyusa da,
--     saati yanlış olsa da anahtar ders sonunda işe yaramaz.
--   * Canlı ders (60) sürüyorsa öğrenci dersin ortasında atılmaz: oturum canlı ders bitince en geç 3 dakikada kapanır.
begin;

alter table public.zil_ayar add column if not exists oturum_kapat boolean not null default false;
alter table public.ogrenci_oturumlari add column if not exists ders_sonu timestamptz;   -- bu oturumu kapatacak ders bitişi; boşsa yok

-- ---------------------------------------------------------------- Öğretmenin o gün şube şube ders bitişleri (peş peşe dersler birleşik)
create or replace function public.sube_ders_sonlari(p_ogretmen uuid, p_gun date) returns table (sube_id uuid, ad text, son timestamptz)
language sql stable set search_path = public as $$
  with l as (select * from public.zil_gunluk(p_ogretmen, p_gun) z where z.neden is null and z.sube_id is not null)
  select l.sube_id, l.ad, (p_gun + l.bitis) at time zone 'Europe/Istanbul'
    from l
   where not exists (select 1 from l n where n.sube_id = l.sube_id and n.bas >= l.bitis and n.bas <= l.bitis + interval '30 minutes')
$$;

-- Bu öğrencinin p_giris anında açılan oturumunu kapatacak ders bitişi (öğretmeni istemediyse ya da ders yoksa boş)
create or replace function public.oturum_ders_sonu(p_ogrenci uuid, p_giris timestamptz) returns timestamptz
language sql stable set search_path = public as $$
  select min(x.son)
    from public.ogrenciler o
    join public.subeler s on s.id = o.sube_id
    join public.profiller p on p.id = s.ogretmen_id and p.durum = 'aktif'
    join public.zil_ayar a on a.kisi_id = p.id and a.oturum_kapat
   cross join lateral public.sube_ders_sonlari(s.ogretmen_id, (p_giris at time zone 'Europe/Istanbul')::date) x
   where o.id = p_ogrenci and x.sube_id = s.id and x.son > p_giris
$$;

-- ---------------------------------------------------------------- Sınır: bitis ders sonunu geçemez
create or replace function public.oturum_ders_siniri() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_sinir timestamptz;
begin
  if tg_op = 'INSERT' then
    begin
      new.ders_sonu := public.oturum_ders_sonu(new.ogrenci_id, new.olusturma);
    exception when others then   -- program okunamadı diye öğrenci dışarıda kalmasın
      raise warning 'ders sonu bulunamadı: %', sqlerrm; new.ders_sonu := null;
    end;
  end if;
  if new.ders_sonu is null or new.bitis <= new.ders_sonu then return new; end if;
  v_sinir := new.ders_sonu;
  if v_sinir < now() + interval '3 minutes' and exists (
       select 1 from public.ogrenciler o join public.canli_dersler c on c.sube_id = o.sube_id where o.id = new.ogrenci_id and public.canli_suruyor(c)) then
    v_sinir := now() + interval '3 minutes';
  end if;
  new.bitis := least(new.bitis, v_sinir);
  return new;
end $$;
drop trigger if exists ogrenci_oturumlari_ders_siniri on public.ogrenci_oturumlari;
create trigger ogrenci_oturumlari_ders_siniri before insert or update of bitis on public.ogrenci_oturumlari
  for each row execute function public.oturum_ders_siniri();

-- Öğretmen programını ya da ayarını değiştirdiyse açık oturumun ders sonu da değişir. Eski ders sonunda kapanacak oturum girişteki
-- süresine (50 dakika, 27) döner. Geçmişte kalan yeni bir ders sonu uygulanmaz: öğrenci uyarısız çıkarılmaz.
create or replace function public.oturum_ders_yenile(p_anahtar text) returns void
language plpgsql set search_path = public as $$
declare o public.ogrenci_oturumlari; v timestamptz;
begin
  select * into o from public.ogrenci_oturumlari where anahtar = p_anahtar and bitis > now();
  if not found then return; end if;
  v := public.oturum_ders_sonu(o.ogrenci_id, o.olusturma);
  if v is not distinct from o.ders_sonu or v <= now() then return; end if;
  update public.ogrenci_oturumlari set ders_sonu = v,
         bitis = case when bitis = o.ders_sonu then greatest(bitis, olusturma + interval '50 minutes') else bitis end
   where anahtar = p_anahtar;
end $$;

-- ---------------------------------------------------------------- Öğretmenin ayarı
create or replace function public.ders_sonu_ayarim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.zil_yetkim();
  return jsonb_build_object(
    'acik', coalesce((select a.oturum_kapat from public.zil_ayar a where a.kisi_id = auth.uid()), false),
    'bugun', coalesce((select jsonb_agg(jsonb_build_object('ad', x.ad, 'saat', to_char(x.son at time zone 'Europe/Istanbul', 'HH24.MI'), 'gecti', x.son <= now()) order by x.son)
                         from public.sube_ders_sonlari(auth.uid(), (now() at time zone 'Europe/Istanbul')::date) x), '[]'::jsonb));
end $$;

create or replace function public.ders_sonu_kaydet(p_acik boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.zil_yetkim();
  insert into public.zil_ayar (kisi_id, oturum_kapat) values (auth.uid(), coalesce(p_acik, false))
    on conflict (kisi_id) do update set oturum_kapat = excluded.oturum_kapat, guncelleme = now();
  perform public.oturum_ders_yenile(o.anahtar)
    from public.ogrenci_oturumlari o join public.ogrenciler g on g.id = o.ogrenci_id join public.subeler s on s.id = g.sube_id
   where s.ogretmen_id = auth.uid() and o.bitis > now();
  return public.ders_sonu_ayarim();
end $$;

-- ---------------------------------------------------------------- Öğrenci: nabız kalan süreyi de söyler (62'deki gövde + kalan_sn, ders_sn, ders)
create or replace function public.ogr_nabiz(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_o public.ogrenci_oturumlari;
begin
  if v_ogr is null then   -- ders: oturumu dersin bitişi kapattı
    return jsonb_build_object('ok', false, 'ders', exists (select 1 from public.ogrenci_oturumlari x where x.anahtar = p_token and x.bitis <= now() and x.bitis >= x.ders_sonu));
  end if;
  insert into public.ogrenci_nabiz (ogrenci_id, son) values (v_ogr, now())
  on conflict (ogrenci_id) do update set son = now();
  perform public.oturum_ders_yenile(p_token);
  select * into v_o from public.ogrenci_oturumlari where anahtar = p_token;
  return jsonb_build_object('ok', true, 'kalan_sn', extract(epoch from v_o.bitis - now())::int, 'ders_sn', extract(epoch from v_o.ders_sonu - now())::int,
   'satranc', case when public.modul_acik('satranc') then (
    select case when g.ogretmen_id is not null then 'Öğretmenin ' || public.satranc_ogretmen_adi(g.ogretmen_id)
        else (select public.ogrenci_adi(o) from public.ogrenciler o where o.id = g.davet_eden) end
      from public.satranc_oyunlari g
     where g.durum = 'davet' and g.davet_eden <> v_ogr and v_ogr in (g.beyaz_id, g.siyah_id) and g.olusturma > now() - interval '5 minutes'
     order by g.ogretmen_id is null, g.olusturma desc limit 1) end);
end $$;

-- Uzatma seçenekleri ders sonunu geçmez (35'teki gövde + ders sonu)
create or replace function public.ogr_sure_durum(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_o public.ogrenci_oturumlari;
  v_azami int := (public.ogr_sure_ayar()->>'azami_dk')::int;
  v_bos int;   -- üst sınıra ya da ders sonuna kadar kalan dakika
  v_en int;    -- seçeneklerin en büyüğü
  v_sec jsonb;
begin
  if public.ogr_token_bul(p_token) is null then
    raise exception 'Oturumun kapanmış. Yeniden giriş yap.';
  end if;
  select * into v_o from public.ogrenci_oturumlari where anahtar = p_token;
  v_bos := floor(extract(epoch from (least(v_o.olusturma + make_interval(mins => v_azami), v_o.ders_sonu) - v_o.bitis)) / 60);
  select max(x::int) into v_en from jsonb_array_elements_text(public.ogr_sure_ayar()->'secenekler') x;
  -- Sığan seçenekler; en büyüğü sığmıyorsa kalan boşluğun tamamı da (5 dakikadan azsa sunulmaz; ders sonuna kadarsa azı da sunulur)
  select coalesce(jsonb_agg(d order by d), '[]'::jsonb) into v_sec from (
    select x::int d from jsonb_array_elements_text(public.ogr_sure_ayar()->'secenekler') x where x::int <= v_bos
    union
    select v_bos where v_bos >= case when v_o.ders_sonu < v_o.olusturma + make_interval(mins => v_azami) then 1 else 5 end and v_bos < v_en
  ) t;
  return jsonb_build_object(
    'kalan_sn', greatest(0, floor(extract(epoch from (v_o.bitis - now()))))::int,
    'ders_sn', extract(epoch from v_o.ders_sonu - now())::int,
    'azami_dk', v_azami,
    'secenekler', v_sec);
end $$;

-- ---------------------------------------------------------------- Yetkiler (ogr_nabiz ve ogr_sure_durum'unkiler 29 ve 35'teki gibi kalır)
revoke all on function public.sube_ders_sonlari(uuid, date), public.oturum_ders_sonu(uuid, timestamptz), public.oturum_ders_siniri(),
  public.oturum_ders_yenile(text), public.ders_sonu_ayarim(), public.ders_sonu_kaydet(boolean) from public, anon, authenticated;
grant execute on function public.ders_sonu_ayarim(), public.ders_sonu_kaydet(boolean) to authenticated;

commit;

notify pgrst, 'reload schema';
