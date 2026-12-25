-- 58 · Toplantı akışı: zümre başkanının şef, koordinatör ve eğitim danışmanıyla toplantıları (docs/MIMARI.md 6.45)
--
-- İki yeni tablo ve işlevlerini ekler; mevcut tablo, satır, kural ve işlevlere dokunmaz. Tekrar çalıştırılabilir.
--   toplantilar           kiminle, ne zaman, gündem maddeleri (sıra, süre, not); kapanınca o günün verisi de saklanır
--   toplanti_kararlari    karar, sorumlu, son gün, durum; kapanana kadar sonraki toplantıya taşınır
-- Yalnız o zümrenin başkanı (zumre_gor) ve tam yetkili okur, yazar: idari_yetkim (39). Tablolara doğrudan erişim yok.
-- Öğrenci adı hiçbir işlevden dönmez; toplantıya yalnız sayı gider.

begin;

create table if not exists public.toplantilar (
  id          uuid primary key default gen_random_uuid(),
  zumre_id    uuid not null references public.zumreler(id) on delete cascade,
  donem_id    uuid references public.donemler(id) on delete set null,
  kime        text not null check (kime in ('sef','koordinator','danisman')),
  tarih       date not null,
  saat        time,
  yer         text check (char_length(yer) <= 80),
  durum       text not null default 'hazirlik' check (durum in ('hazirlik','yapildi')),
  maddeler    jsonb not null default '[]'::jsonb check (jsonb_typeof(maddeler) = 'array' and char_length(maddeler::text) <= 60000),
  veri        jsonb check (veri is null or (jsonb_typeof(veri) = 'object' and char_length(veri::text) <= 400000)),
  olusturan   uuid default auth.uid() references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now(),
  guncelleme  timestamptz not null default now()
);
create index if not exists toplantilar_zumre on public.toplantilar (zumre_id, tarih desc);

create table if not exists public.toplanti_kararlari (
  id           uuid primary key default gen_random_uuid(),
  toplanti_id  uuid not null references public.toplantilar(id) on delete cascade,
  metin        text not null check (char_length(btrim(metin)) between 1 and 300),
  sorumlu      text check (char_length(sorumlu) <= 80),
  son_gun      date,
  durum        text not null default 'acik' check (durum in ('acik','tamam','iptal')),
  kapanis      date,
  olusturma    timestamptz not null default now()
);
create index if not exists toplanti_kararlari_toplanti on public.toplanti_kararlari (toplanti_id);

alter table public.toplantilar enable row level security;
alter table public.toplanti_kararlari enable row level security;
revoke all on public.toplantilar, public.toplanti_kararlari from public, anon, authenticated;

-- ---------------------------------------------------------------- OKUMA
create or replace function public.toplanti_listesi(p_zumre uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Toplantı akışını zümre başkanı görür' using errcode = '42501'; end if;
  return jsonb_build_object(
    'toplantilar', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kime', t.kime, 'donem_id', t.donem_id, 'tarih', t.tarih,
                'saat', to_char(t.saat, 'HH24:MI'), 'yer', t.yer, 'durum', t.durum, 'maddeler', t.maddeler, 'veri', t.veri)
              order by t.tarih desc, t.olusturma desc) from public.toplantilar t where t.zumre_id = p_zumre), '[]'::jsonb),
    'kararlar', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'toplanti_id', k.toplanti_id, 'metin', k.metin, 'sorumlu', k.sorumlu,
                'son_gun', k.son_gun, 'durum', k.durum, 'kapanis', k.kapanis) order by k.son_gun nulls last, k.olusturma)
              from public.toplanti_kararlari k join public.toplantilar t on t.id = k.toplanti_id where t.zumre_id = p_zumre), '[]'::jsonb));
end $$;

-- Sitedeki kayıtlardan toplantı verisi. Kayıt, grup ve sınav sayıları idari işlerden (js/idari.js daIdariOzet), plan
-- durumu takvim_durumu'ndan ekranda eklenir.
create or replace function public.toplanti_veri(p_zumre uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_bugun date := (now() at time zone 'Europe/Istanbul')::date; v_sube uuid[];
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Toplantı akışını zümre başkanı görür' using errcode = '42501'; end if;
  select coalesce(array_agg(s.id), '{}') into v_sube
    from public.subeler s left join public.dersler d on d.id = s.ders_id
   where public.subeyi_gorur_mu(s.id) and (d.zumre_id = p_zumre or s.ders_id is null);
  return jsonb_build_object(
    'bugun', v_bugun,
    'subeler', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum', k.ad, 'ders', d.ad,
        'ogretmen', (select coalesce(nullif(btrim(p.ad_soyad), ''), p.eposta) from public.profiller p where p.id = s.ogretmen_id),
        'guncel_no', (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id),
        'baslangic', s.baslangic, 'gun', s.ders_gunu,
        'son30', (select count(*) from public.yoklamalar y where y.sube_id = s.id and y.tarih > v_bugun - 30 and y.tarih <= v_bugun),
        -- son iki dersin ikisinde de "yok" yazılan öğrenci sayısı
        'kopan', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif and 2 = (
            select count(*) filter (where x.durum = 'yok') from (select r.durum from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id
              where r.ogrenci_id = g.id and y.sube_id = s.id and y.tarih > v_bugun - 70 order by y.tarih desc, y.olusturma desc limit 2) x)))
        || (select jsonb_build_object('ogrenci', t.v->'ogrenci', 'kontenjan', t.v->'kontenjan', 'katilim', t.v->'katilim', 'son_yoklama', t.v->'son_yoklama',
              'ders_sayisi', t.v->'ders_sayisi', 'toplam_konu', t.v->'toplam_konu', 'sinav', t.v->'sinav', 'sinav_ort', t.v->'sinav_ort')
              from (select public.takip_sube_sayilari(s.id) as v) t)
      order by k.ad, s.ad)
      from public.subeler s left join public.kurumlar k on k.id = s.kurum_id left join public.dersler d on d.id = s.ders_id
     where s.id = any(v_sube)), '[]'::jsonb),
    'kazanim', coalesce((select jsonb_agg(x order by x.ders) from (
        select d.ad as ders, count(*) filter (where z.seviye = 1)::int as s1, count(*) filter (where z.seviye = 2)::int as s2, count(*) filter (where z.seviye = 3)::int as s3
          from public.kazanimlar z join public.ogrenciler g on g.id = z.ogrenci_id and g.aktif join public.oturumlar o on o.id = z.oturum_id join public.dersler d on d.id = o.ders_id
         where g.sube_id = any(v_sube) group by d.ad) x), '[]'::jsonb),
    'zor', coalesce((select jsonb_agg(x order by x.zorlanan desc, x.konu) from (
        select d.ad as ders, o.no, o.baslik as konu, count(distinct a.ogrenci_id) filter (where a.durum in ('anlamadi','ogrenemedi'))::int as zorlanan, count(distinct a.ogrenci_id)::int as bakan
          from public.konu_anlama a join public.ogrenciler g on g.id = a.ogrenci_id and g.aktif join public.oturumlar o on o.id = a.oturum_id join public.dersler d on d.id = o.ders_id
         where g.sube_id = any(v_sube) group by d.ad, o.no, o.baslik
        having count(*) filter (where a.durum in ('anlamadi','ogrenemedi')) > 0 order by 4 desc, 3 limit 5) x), '[]'::jsonb),
    'konu_sinavi', (select jsonb_build_object('deneme', count(*), 'ogrenci', count(distinct n.ogrenci_id), 'basari', round(avg(100.0 * n.dogru / n.toplam))::int)
          from public.konu_sinav_deneme n where n.sube_id = any(v_sube) and n.bitti is not null),
    'program', (select jsonb_build_object('ogretmen', count(*), 'girmeyen', count(*) filter (where not exists (
              select 1 from public.program_gunleri pg where pg.ogretmen_id = p.id and pg.donem_id = public.program_donemi())))
          from public.profiller p where p.durum = 'aktif' and p.zumre_id = p_zumre
           and exists (select 1 from public.kurum_uyeleri u where u.kisi_id = p.id and u.gorev = 'ogretmen')),
    'onay', jsonb_build_object(
        'hesap', (select count(*) from public.profiller p where p.durum = 'beklemede' and (p.zumre_id is null or p.zumre_id = p_zumre)),
        'ders', (select count(*) from public.ogretmen_ders o join public.dersler d on d.id = o.ders_id where o.durum = 'beklemede' and d.zumre_id = p_zumre),
        'kurum', (select count(*) from public.kurum_istekleri i join public.profiller p on p.id = i.kisi_id where i.durum = 'beklemede' and p.zumre_id = p_zumre)),
    'yarisma', coalesce((select jsonb_agg(jsonb_build_object('ad', y.ad, 'son_basvuru', y.son_basvuru, 'tarih', y.tarih, 'durum', y.durum,
          'takim', (select count(*) from public.yarisma_takimlari t where t.yarisma_id = y.id),
          'ogrenci', (select count(distinct u.ogrenci_id) from public.yarisma_uyeleri u join public.yarisma_takimlari t on t.id = u.takim_id where t.yarisma_id = y.id))
          order by coalesce(y.son_basvuru, y.tarih) nulls last, y.ad) from public.yarismalar y), '[]'::jsonb),
    'takvim', coalesce((select jsonb_agg(jsonb_build_object('ad', o.ad, 'bas', o.baslangic, 'bit', o.bitis, 'ders_yok', o.ders_yok,
          'kurum', (select k.ad from public.kurumlar k where k.id = o.kurum_id)) order by o.baslangic, o.ad)
        from public.takvim_olaylari o where o.sube_id is null and o.bitis >= v_bugun and o.baslangic <= v_bugun + 60), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------- YAZMA
-- p yalnız değişen alanları taşır: tarih, saat, yer, durum, maddeler, veri. Yeni toplantıda (p_id boş) kime ve tarih gerekir.
create or replace function public.toplanti_kaydet(p_id uuid, p_zumre uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare t public.toplantilar; v_id uuid;
begin
  if p_id is null then
    if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
      raise exception 'Toplantı akışını zümre başkanı hazırlar' using errcode = '42501'; end if;
    insert into public.toplantilar (zumre_id, donem_id, kime, tarih, saat, yer, maddeler)
      values (p_zumre, nullif(p->>'donem_id', '')::uuid, p->>'kime', (p->>'tarih')::date, nullif(p->>'saat', '')::time, nullif(btrim(p->>'yer'), ''), coalesce(p->'maddeler', '[]'::jsonb))
      returning id into v_id;
    return v_id;
  end if;
  select * into t from public.toplantilar where id = p_id for update;
  if t.id is null then raise exception 'Toplantı bulunamadı' using errcode = 'P0002'; end if;
  if not coalesce(public.aktif_mi() and public.idari_yetkim(t.zumre_id), false) then
    raise exception 'Toplantı akışını zümre başkanı hazırlar' using errcode = '42501'; end if;
  if t.durum = 'yapildi' and coalesce(p->>'durum', '') <> 'hazirlik' then
    raise exception 'Bu toplantı kapandı. Değiştirmek için önce yeniden aç.'; end if;
  update public.toplantilar set
      tarih = case when p ? 'tarih' then (p->>'tarih')::date else tarih end,
      saat = case when p ? 'saat' then nullif(p->>'saat', '')::time else saat end,
      yer = case when p ? 'yer' then nullif(btrim(p->>'yer'), '') else yer end,
      durum = coalesce(p->>'durum', durum),
      maddeler = coalesce(p->'maddeler', maddeler),
      veri = case when p->>'durum' = 'hazirlik' then null when p->>'durum' = 'yapildi' then p->'veri' else veri end,
      guncelleme = now()
   where id = p_id;
  return p_id;
end $$;

create or replace function public.toplanti_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.toplantilar t where t.id = p_id and public.aktif_mi() and public.idari_yetkim(t.zumre_id);
  if not found then raise exception 'Toplantı bulunamadı' using errcode = 'P0002'; end if;
end $$;

create or replace function public.toplanti_karar_kaydet(p_id uuid, p_toplanti uuid, p_metin text, p_sorumlu text default null,
  p_son_gun date default null, p_durum text default 'acik') returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid := p_id; v_t uuid := p_toplanti;
begin
  if p_id is not null then select k.toplanti_id into v_t from public.toplanti_kararlari k where k.id = p_id; end if;
  if not coalesce(public.aktif_mi() and public.idari_yetkim((select t.zumre_id from public.toplantilar t where t.id = v_t)), false) then
    raise exception 'Bu karar için yetkin yok' using errcode = '42501'; end if;
  if nullif(btrim(p_metin), '') is null then raise exception 'Kararı yaz'; end if;
  if p_id is null then
    insert into public.toplanti_kararlari (toplanti_id, metin, sorumlu, son_gun) values (v_t, btrim(p_metin), nullif(btrim(p_sorumlu), ''), p_son_gun) returning id into v_id;
  else
    update public.toplanti_kararlari set metin = btrim(p_metin), sorumlu = nullif(btrim(p_sorumlu), ''), son_gun = p_son_gun, durum = p_durum,
        kapanis = case when p_durum = 'acik' then null when durum = p_durum then kapanis else (now() at time zone 'Europe/Istanbul')::date end
     where id = p_id;
  end if;
  return v_id;
end $$;

create or replace function public.toplanti_karar_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.toplanti_kararlari k using public.toplantilar t
   where k.id = p_id and t.id = k.toplanti_id and public.aktif_mi() and public.idari_yetkim(t.zumre_id);
  if not found then raise exception 'Karar bulunamadı' using errcode = 'P0002'; end if;
end $$;

revoke all on function public.toplanti_listesi(uuid), public.toplanti_veri(uuid), public.toplanti_kaydet(uuid, uuid, jsonb), public.toplanti_sil(uuid),
  public.toplanti_karar_kaydet(uuid, uuid, text, text, date, text), public.toplanti_karar_sil(uuid) from public, anon, authenticated;
grant execute on function public.toplanti_listesi(uuid), public.toplanti_veri(uuid), public.toplanti_kaydet(uuid, uuid, jsonb), public.toplanti_sil(uuid),
  public.toplanti_karar_kaydet(uuid, uuid, text, text, date, text), public.toplanti_karar_sil(uuid) to authenticated;

commit;
