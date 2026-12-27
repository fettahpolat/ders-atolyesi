-- 71 · Ders ve teneffüs zili (docs/MIMARI.md 6.65). İki kez çalıştırılabilir, kayıt silmez.
-- Saatler ders programından gelir (56): dersin başı giriş zili, sonu ve ders içindeki teneffüsler çıkış zili.
-- Öğretmen zili kendi hesabında açar, istemediği dersi kapatır. Öğrenci yalnız kendi şubesinin o günkü zilini görür.
-- Tablolara doğrudan erişim yok; her şey aşağıdaki işlevlerden geçer. Zaman damgaları milisaniyedir (tarayıcının saati yanlış olabilir).

begin;

create table if not exists public.zil_ayar (
  kisi_id    uuid primary key references public.profiller(id) on delete cascade,
  acik       boolean  not null default false,
  ogrenci    boolean  not null default true,                                    -- öğrenci bilgisayarında da çalsın
  soyle      boolean  not null default true,                                    -- "Teneffüs" diye seslensin
  giris      text     not null default 'klasik' check (giris ~ '^[a-z]{2,20}$'),  -- ses kodu; liste js/ders-zili.js SES
  cikis      text     not null default 'klasik' check (cikis ~ '^[a-z]{2,20}$'),
  seviye     smallint not null default 70 check (seviye between 5 and 100),
  guncelleme timestamptz not null default now()
);

-- Satırı olmayan dersin zili açıktır ve içinde teneffüs yoktur.
create table if not exists public.zil_ders (
  ders_id uuid primary key references public.program_dersleri(id) on delete cascade,
  acik    boolean not null default true,
  aralar  jsonb   not null default '[]' check (jsonb_typeof(aralar) = 'array')  -- [{"bas":"16:40","bit":"16:50"}]
);

alter table public.zil_ayar enable row level security;
alter table public.zil_ders enable row level security;
revoke all on public.zil_ayar, public.zil_ders from public, anon, authenticated;

-- ---------------------------------------------------------------- Bir öğretmenin o günkü dersleri (yalnız diğer işlevler çağırır)
-- Tatil ve telafi günü akademik takvimden gelir, takvim_durumu ile aynı kural: kapsamdaki "ders yok" olayı dersi düşürür;
-- telafi günü (ders_var) o güne "yerine_gun" programını getirir ve tatile denk gelse de ders sayılır.
create or replace function public.zil_gunluk(p_ogretmen uuid, p_gun date)
returns table (ders_id uuid, sube_id uuid, kurum_id uuid, kurum text, ad text, bas time, bitis time, acik boolean, aralar jsonb, neden text)
language sql stable set search_path = public as $$
  select d.id, d.sube_id, g.kurum_id, k.ad, coalesce(s.ad, d.ad), d.bas, d.bit, coalesce(z.acik, true),
         coalesce((select jsonb_agg(x order by x->>'bas') from jsonb_array_elements(z.aralar) x
                    where (x->>'bas')::time > d.bas and (x->>'bit')::time < d.bit), '[]'::jsonb),   -- ders saati sonradan değiştiyse dışarıda kalan sayılmaz
         case when t.var then null else y.ad end
    from public.program_gunleri g
    join public.program_dersleri d on d.gun_id = g.id
    join public.kurumlar k on k.id = g.kurum_id
    join public.donemler dn on dn.id = g.donem_id and p_gun between dn.baslangic and dn.bitis
    left join public.subeler s on s.id = d.sube_id
    left join public.zil_ders z on z.ders_id = d.id
    cross join lateral (select exists (
      select 1 from public.takvim_olaylari o
       where o.ders_var and o.baslangic = p_gun
         and (o.kurum_id is null or o.kurum_id = g.kurum_id) and (o.sube_id is null or o.sube_id = d.sube_id)
         and (o.yerine_gun = g.gun or (o.yerine_gun is null and (o.sube_id is not null or g.gun = extract(isodow from p_gun)::int)))) as var) t
    left join lateral (
      select o.ad from public.takvim_olaylari o
       where o.ders_yok and p_gun between o.baslangic and o.bitis
         and (o.kurum_id is null or o.kurum_id = g.kurum_id) and (o.sube_id is null or o.sube_id = d.sube_id)
       order by (o.sube_id is not null) desc, (o.kurum_id is not null) desc, o.baslangic limit 1) y on true
   where g.ogretmen_id = p_ogretmen and g.donem_id = public.program_donemi()
     and (t.var or g.gun = extract(isodow from p_gun)::int)
     and (s.baslangic is null or s.baslangic <= p_gun)
$$;

create or replace function public.zil_ms(p_gun date, p_saat time) returns bigint
language sql stable set search_path = public as $$ select (extract(epoch from (p_gun + p_saat) at time zone 'Europe/Istanbul') * 1000)::bigint $$;

-- Ekrana giden ders satırı. sonraki: aynı kurumda sıradaki dersin başı (en çok 30 dakika sonraysa); teneffüsün ne kadar süreceği buradan bilinir.
create or replace function public.zil_satirlari(p_ogretmen uuid, p_gun date, p_sube uuid default null) returns jsonb
language sql stable set search_path = public as $$
  with l as (select * from public.zil_gunluk(p_ogretmen, p_gun))
  select coalesce(jsonb_agg(jsonb_build_object('bas', public.zil_ms(p_gun, l.bas), 'bit', public.zil_ms(p_gun, l.bitis), 'ad', l.ad, 'acik', l.acik,
           'aralar', (select coalesce(jsonb_agg(jsonb_build_array(public.zil_ms(p_gun, (x->>'bas')::time), public.zil_ms(p_gun, (x->>'bit')::time)) order by x->>'bas'), '[]'::jsonb)
                        from jsonb_array_elements(l.aralar) x),
           'sonraki', (select public.zil_ms(p_gun, min(n.bas)) from l n where n.neden is null and n.kurum_id = l.kurum_id and n.bas >= l.bitis and n.bas <= l.bitis + interval '30 minutes'))
         order by l.bas), '[]'::jsonb)
    from l where l.neden is null and (p_sube is null or l.sube_id = p_sube)
$$;

create or replace function public.zil_yetkim() returns void
language plpgsql stable set search_path = public as $$
begin
  if not (public.aktif_mi() and (public.yetkim('sinif_yonet') or public.yetkim('ders_sec'))) then
    raise exception 'Ders zili yetkin yok' using errcode = '42501'; end if;
end $$;

-- ---------------------------------------------------------------- Öğretmen: ayar, bugünün zilleri, ders ders açık/kapalı
create or replace function public.ders_zilim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_gun date := (now() at time zone 'Europe/Istanbul')::date; a public.zil_ayar;
begin
  perform public.zil_yetkim();
  select * into a from public.zil_ayar where kisi_id = auth.uid();
  return jsonb_build_object('simdi', (extract(epoch from clock_timestamp()) * 1000)::bigint, 'gun', v_gun,
    'ayar', jsonb_build_object('acik', coalesce(a.acik, false), 'ogrenci', coalesce(a.ogrenci, true), 'soyle', coalesce(a.soyle, true),
      'giris', coalesce(a.giris, 'klasik'), 'cikis', coalesce(a.cikis, 'klasik'), 'seviye', coalesce(a.seviye, 70)),
    'bugun', public.zil_satirlari(auth.uid(), v_gun),
    'tatil', coalesce((select jsonb_agg(distinct x.neden) from public.zil_gunluk(auth.uid(), v_gun) x where x.neden is not null), '[]'::jsonb),
    'dersler', coalesce((select jsonb_object_agg(d.id, jsonb_build_object('acik', z.acik, 'aralar', z.aralar))
        from public.program_gunleri g join public.program_dersleri d on d.gun_id = g.id join public.zil_ders z on z.ders_id = d.id
       where g.ogretmen_id = auth.uid() and g.donem_id = public.program_donemi()), '{}'::jsonb));
end $$;

create or replace function public.ders_zili_kaydet(p_acik boolean, p_ogrenci boolean, p_soyle boolean, p_giris text, p_cikis text, p_seviye integer) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.zil_yetkim();
  if coalesce(p_giris, '') !~ '^[a-z]{2,20}$' or coalesce(p_cikis, '') !~ '^[a-z]{2,20}$' then raise exception 'Zil sesini listeden seç'; end if;
  insert into public.zil_ayar as a (kisi_id, acik, ogrenci, soyle, giris, cikis, seviye)
    values (auth.uid(), coalesce(p_acik, false), coalesce(p_ogrenci, true), coalesce(p_soyle, true), p_giris, p_cikis, least(100, greatest(5, coalesce(p_seviye, 70))))
    on conflict (kisi_id) do update set acik = excluded.acik, ogrenci = excluded.ogrenci, soyle = excluded.soyle, giris = excluded.giris,
      cikis = excluded.cikis, seviye = excluded.seviye, guncelleme = now();
  return public.ders_zilim();
end $$;

-- Bir dersin zilini açar/kapatır, ders içindeki teneffüsleri yazar (en çok 4, dersin içinde, üst üste binmez)
create or replace function public.ders_zili_ders(p_ders uuid, p_acik boolean, p_aralar jsonb default '[]') returns jsonb
language plpgsql security definer set search_path = public as $$
declare d public.program_dersleri; x jsonb; b time; e time; son time; temiz jsonb := '[]';
begin
  perform public.zil_yetkim();
  select pd.* into d from public.program_dersleri pd join public.program_gunleri g on g.id = pd.gun_id where pd.id = p_ders and g.ogretmen_id = auth.uid();
  if d.id is null then raise exception 'Ders bulunamadı' using errcode = 'P0002'; end if;
  if jsonb_typeof(coalesce(p_aralar, '[]')) <> 'array' then raise exception 'Teneffüs saati okunamadı'; end if;
  if jsonb_array_length(coalesce(p_aralar, '[]')) > 4 then raise exception 'Bir dersin içine en çok 4 teneffüs yazılır'; end if;
  for x in select v from jsonb_array_elements(coalesce(p_aralar, '[]')) v order by v->>'bas' loop
    if coalesce(x->>'bas', '') !~ '^([01]\d|2[0-3]):[0-5]\d$' or coalesce(x->>'bit', '') !~ '^([01]\d|2[0-3]):[0-5]\d$' then raise exception 'Teneffüsün başlangıç ve bitiş saatini yaz'; end if;
    b := (x->>'bas')::time; e := (x->>'bit')::time;
    if e <= b then raise exception 'Teneffüsün bitişi başlangıcından sonra olmalı'; end if;
    if b <= d.bas or e >= d.bit then raise exception 'Teneffüs dersin içinde olmalı (%–%)', to_char(d.bas, 'HH24.MI'), to_char(d.bit, 'HH24.MI'); end if;
    if b <= son then raise exception 'Teneffüsler üst üste geliyor'; end if;
    son := e; temiz := temiz || jsonb_build_array(jsonb_build_object('bas', x->>'bas', 'bit', x->>'bit'));
  end loop;
  insert into public.zil_ders (ders_id, acik, aralar) values (d.id, coalesce(p_acik, true), temiz)
    on conflict (ders_id) do update set acik = excluded.acik, aralar = excluded.aralar;
  return public.ders_zilim();
end $$;

-- ---------------------------------------------------------------- Öğrenci: kendi şubesinin bugünkü zilleri. Öğretmenin adı, başka şube ve diğer günler dönmez.
create or replace function public.ogr_zil(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_gun date := (now() at time zone 'Europe/Istanbul')::date; v_ogr uuid := public.ogr_token_bul(p_token); s public.subeler; a public.zil_ayar; v jsonb;
begin
  v := jsonb_build_object('simdi', (extract(epoch from clock_timestamp()) * 1000)::bigint, 'gun', v_gun, 'bugun', '[]'::jsonb);
  if v_ogr is null then return null; end if;  -- oturum bitmiş: sayfa o gün için bildiği listeyle sürer
  select sb.* into s from public.subeler sb join public.ogrenciler o on o.sube_id = sb.id where o.id = v_ogr;
  select * into a from public.zil_ayar where kisi_id = s.ogretmen_id;
  if a.kisi_id is null or not a.acik or not a.ogrenci or not exists (select 1 from public.profiller p where p.id = s.ogretmen_id and p.durum = 'aktif') then return v; end if;
  return v || jsonb_build_object('ayar', jsonb_build_object('acik', true, 'soyle', a.soyle, 'giris', a.giris, 'cikis', a.cikis, 'seviye', a.seviye),
    'bugun', public.zil_satirlari(s.ogretmen_id, v_gun, s.id));
end $$;

-- ---------------------------------------------------------------- Yetkiler
revoke all on function public.zil_gunluk(uuid, date), public.zil_ms(date, time), public.zil_satirlari(uuid, date, uuid), public.zil_yetkim(), public.ders_zilim(),
  public.ders_zili_kaydet(boolean, boolean, boolean, text, text, integer), public.ders_zili_ders(uuid, boolean, jsonb), public.ogr_zil(text) from public, anon, authenticated;
grant execute on function public.ders_zilim(), public.ders_zili_kaydet(boolean, boolean, boolean, text, text, integer), public.ders_zili_ders(uuid, boolean, jsonb) to authenticated;
grant execute on function public.ogr_zil(text) to anon, authenticated;

commit;
