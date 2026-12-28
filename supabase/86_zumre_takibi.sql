-- 86 · Zümre takibi (docs/MIMARI.md 6.78). İki kez çalıştırılabilir, mevcut kayda dokunmaz.
--
-- zumre_defter: zümre başkanının dönem dönem tuttuğu kayıtlar. Tür: kurum (yönetici, program toplandı mı), gorev (hangi öğretmen
-- hangi gün hangi kurumda), malzeme (sayı ve dağıtım), etkinlik (yıl sonu), ilke (zümrenin ortak kuralları).
-- Her kayıt eğitim yılına ve yarıyıla bağlıdır: yeni dönem boş başlar, eskisi durur. Yalnız o zümrenin başkanı ve tam yetkili
-- okur, yazar (idari_yetkim, 39). Tabloya doğrudan erişim yok. Öğrenci bilgisi tutulmaz.
-- Ayrıca toplantı akışına (58) dördüncü muhatap eklenir: zümre öğretmenleri.

begin;

create table if not exists public.zumre_defter (
  id         uuid primary key default gen_random_uuid(),
  zumre_id   uuid not null references public.zumreler(id) on delete cascade,
  donem_id   uuid not null references public.donemler(id) on delete cascade,
  yari       smallint not null check (yari in (1,2)),
  tur        text not null check (tur in ('kurum','gorev','malzeme','etkinlik','ilke')),
  kurum_id   uuid references public.kurumlar(id) on delete cascade,
  veri       jsonb not null default '{}'::jsonb check (jsonb_typeof(veri) = 'object' and char_length(veri::text) <= 6000),
  olusturma  timestamptz not null default clock_timestamp(),
  check ((tur in ('kurum','gorev')) = (kurum_id is not null))
);
create index if not exists zumre_defter_yer on public.zumre_defter (zumre_id, donem_id, yari);
create unique index if not exists zumre_defter_kurum on public.zumre_defter (zumre_id, donem_id, yari, kurum_id) where tur = 'kurum';
alter table public.zumre_defter enable row level security;
revoke all on public.zumre_defter from public, anon, authenticated;

create or replace function public.zumre_defter_listesi(p_zumre uuid, p_donem uuid, p_yari int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Zümre takibini zümre başkanı görür' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(d.veri || jsonb_build_object('id', d.id, 'tur', d.tur, 'kurum_id', d.kurum_id) order by d.olusturma, d.id)
    from public.zumre_defter d where d.zumre_id = p_zumre and d.donem_id = p_donem and d.yari = p_yari), '[]'::jsonb);
end $$;

-- Yazı alanı: boşluk kırpılır, uzunsa reddedilir
create or replace function public.zumre_defter_yazi(p jsonb, p_alan text, p_en int, p_ad text default null) returns text
language plpgsql immutable set search_path = public as $$
declare v text := nullif(btrim(p->>p_alan), '');
begin
  if v is null and p_ad is not null then raise exception '% yaz.', p_ad; end if;
  if char_length(v) > p_en then raise exception 'Yazı çok uzun, en çok % harf olabilir.', p_en; end if;
  return v;
end $$;

-- Yeni kayıtta p: tur, donem_id, yari, kurum_id ve türün alanları. Düzeltmede tür ve dönem değişmez, alanların hepsi gönderilir.
create or replace function public.zumre_defter_kaydet(p_id uuid, p_zumre uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare e public.zumre_defter; v_id uuid := p_id; v_zumre uuid := p_zumre; v_tur text := p->>'tur'; v_kurum uuid := nullif(p->>'kurum_id', '')::uuid; v jsonb;
        v_bas time := nullif(p->>'bas', '')::time; v_bit time := nullif(p->>'bit', '')::time; v_gun int; v_top int; v_dag jsonb := '{}'; k text; n int; v_say int := 0;
begin
  if p_id is not null then
    select * into e from public.zumre_defter where id = p_id for update;
    v_zumre := e.zumre_id; v_tur := e.tur;
  end if;
  if not coalesce(public.aktif_mi() and public.idari_yetkim(v_zumre), false) then
    raise exception 'Zümre takibini zümre başkanı yazar' using errcode = '42501'; end if;

  if v_tur in ('kurum','gorev') and not exists (select 1 from public.kurumlar x where x.id = v_kurum) then raise exception 'Bilgi evini seç.'; end if;
  if v_tur = 'kurum' then
    if coalesce(p->>'program', '') not in ('toplanacak','istendi','geldi') then raise exception 'Program durumu geçersiz.'; end if;
    v := jsonb_build_object('yonetici', public.zumre_defter_yazi(p, 'yonetici', 80), 'program', p->>'program',
           'dersler', coalesce((p->>'dersler')::boolean, false), 'not', public.zumre_defter_yazi(p, 'not', 500));
  elsif v_tur = 'gorev' then
    v_gun := (p->>'gun')::int;
    if v_gun is null or v_gun not between 1 and 7 then raise exception 'Günü seç.'; end if;
    if (v_bas is null) <> (v_bit is null) then raise exception 'Başlangıç ve bitiş saatini birlikte yaz.'; end if;
    if v_bit <= v_bas then raise exception 'Bitiş saati başlangıçtan sonra olmalı.'; end if;
    v := jsonb_build_object('gun', v_gun, 'ogretmen', public.zumre_defter_yazi(p, 'ogretmen', 80, 'Öğretmenin adını'), 'ders', public.zumre_defter_yazi(p, 'ders', 80),
           'bas', to_char(v_bas, 'HH24:MI'), 'bit', to_char(v_bit, 'HH24:MI'));
  elsif v_tur = 'malzeme' then
    v_top := nullif(p->>'toplam', '')::int;
    if v_top not between 0 and 99999 then raise exception 'Toplam sayı geçersiz.'; end if;
    for k in select jsonb_object_keys(case when jsonb_typeof(p->'dagit') = 'object' then p->'dagit' else '{}'::jsonb end) loop
      n := nullif(p->'dagit'->>k, '')::int;
      if n is null or n = 0 then continue; end if;
      if n not between 1 and 99999 or not exists (select 1 from public.kurumlar x where x.id::text = k) then raise exception 'Dağıtım sayısı geçersiz.'; end if;
      v_dag := v_dag || jsonb_build_object(k, n); v_say := v_say + n;
    end loop;
    if v_top is not null and v_say > v_top then raise exception 'Dağıtılan sayı (%) toplamdan (%) fazla olamaz.', v_say, v_top; end if;
    v := jsonb_build_object('ad', public.zumre_defter_yazi(p, 'ad', 80, 'Malzemenin adını'), 'toplam', v_top, 'geldi', coalesce((p->>'geldi')::boolean, false),
           'dagit', v_dag, 'not', public.zumre_defter_yazi(p, 'not', 500));
  elsif v_tur = 'etkinlik' then
    if coalesce(p->>'durum', '') not in ('fikir','planlandi','hazir','yapildi') then raise exception 'Etkinlik durumu geçersiz.'; end if;
    v := jsonb_build_object('ad', public.zumre_defter_yazi(p, 'ad', 120, 'Etkinliğin adını'), 'ders', public.zumre_defter_yazi(p, 'ders', 80),
           'sorumlu', public.zumre_defter_yazi(p, 'sorumlu', 80), 'durum', p->>'durum', 'not', public.zumre_defter_yazi(p, 'not', 500));
  elsif v_tur = 'ilke' then
    v := jsonb_build_object('ad', public.zumre_defter_yazi(p, 'ad', 120, 'İlkenin başlığını'), 'not', public.zumre_defter_yazi(p, 'not', 1000));
  else raise exception 'Kayıt türü geçersiz.'; end if;
  v := jsonb_strip_nulls(v);
  if v_tur not in ('kurum','gorev') then v_kurum := null; end if;

  if p_id is not null then
    update public.zumre_defter set veri = v, kurum_id = case when v_tur = 'kurum' then kurum_id else v_kurum end where id = p_id;
    return p_id;
  end if;
  if not exists (select 1 from public.donemler d where d.id = nullif(p->>'donem_id', '')::uuid) then raise exception 'Eğitim yılı bulunamadı.'; end if;
  if (select count(*) from public.zumre_defter d where d.zumre_id = v_zumre) >= 5000 then raise exception 'Çok fazla kayıt var.'; end if;
  insert into public.zumre_defter as d (zumre_id, donem_id, yari, tur, kurum_id, veri) values (v_zumre, (p->>'donem_id')::uuid, (p->>'yari')::smallint, v_tur, v_kurum, v)
    on conflict (zumre_id, donem_id, yari, kurum_id) where tur = 'kurum' do update set veri = excluded.veri returning d.id into v_id;
  return v_id;
end $$;

create or replace function public.zumre_defter_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.zumre_defter d where d.id = p_id and public.aktif_mi() and public.idari_yetkim(d.zumre_id);
  if not found then raise exception 'Kayıt bulunamadı' using errcode = 'P0002'; end if;
end $$;

-- Boş döneme bir önceki dönemden taşır: yöneticiler (program yeniden toplanacak), malzeme, ilke ve yapılmamış etkinlik.
-- Haftalık görev dağılımı taşınmaz, her dönem yeniden yazılır. Dönüş: taşınan satır sayısı.
create or replace function public.zumre_defter_kopyala(p_zumre uuid, p_donem uuid, p_yari int) returns int
language plpgsql security definer set search_path = public as $$
declare v_donem uuid := p_donem; v_yari int := 1; n int;
begin
  if not coalesce(public.aktif_mi() and public.idari_yetkim(p_zumre), false) then
    raise exception 'Zümre takibini zümre başkanı yazar' using errcode = '42501'; end if;
  if exists (select 1 from public.zumre_defter d where d.zumre_id = p_zumre and d.donem_id = p_donem and d.yari = p_yari) then
    raise exception 'Bu dönemde kayıt var; yalnız boş döneme taşınır.'; end if;
  if p_yari = 1 then
    v_yari := 2;
    select x.id into v_donem from public.donemler x where x.baslangic < (select y.baslangic from public.donemler y where y.id = p_donem) order by x.baslangic desc limit 1;
  end if;
  insert into public.zumre_defter (zumre_id, donem_id, yari, tur, kurum_id, veri)
    select d.zumre_id, p_donem, p_yari, d.tur, d.kurum_id,
           case when d.tur = 'kurum' then (d.veri - 'not') || '{"program":"toplanacak","dersler":false}'::jsonb else d.veri end
      from public.zumre_defter d
     where d.zumre_id = p_zumre and d.donem_id = v_donem and d.yari = v_yari and d.tur <> 'gorev' and not (d.tur = 'etkinlik' and d.veri->>'durum' = 'yapildi')
     order by d.olusturma, d.id;
  get diagnostics n = row_count;
  return n;
end $$;

-- Toplantı akışı (58): zümre öğretmenleriyle toplantı
alter table public.toplantilar drop constraint if exists toplantilar_kime_check;
alter table public.toplantilar add constraint toplantilar_kime_check check (kime in ('sef','koordinator','danisman','zumre'));

revoke all on function public.zumre_defter_listesi(uuid, uuid, int), public.zumre_defter_yazi(jsonb, text, int, text), public.zumre_defter_kaydet(uuid, uuid, jsonb),
  public.zumre_defter_sil(uuid), public.zumre_defter_kopyala(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.zumre_defter_listesi(uuid, uuid, int), public.zumre_defter_kaydet(uuid, uuid, jsonb),
  public.zumre_defter_sil(uuid), public.zumre_defter_kopyala(uuid, uuid, int) to authenticated;

commit;
