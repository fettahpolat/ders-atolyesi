-- Ders Atölyesi · 20: Akademik takvimin tamamı panelden yönetilir (19'dan sonra çalıştırılır)
-- Koordinatör (takvim_yonet) ya da tam yetkili:
--   * eğitim yılı açar, adını, başlangıç ve bitiş tarihini değiştirir, etkin yılı seçer, kullanılmayan yılı siler
--     (RPC takvim_donem_kaydet, takvim_donem_sil);
--   * olay türlerini ekler, adını/rengini/varsayılan "ders yok" bilgisini değiştirir, yerleşik olmayanı siler
--     (tablo takvim_turleri, RPC takvim_tur_kaydet, takvim_tur_sil);
--   * telafi / ek ders günü girer: o tarihte ders yapılır, istenirse yalnız belli gün şubeleri için
--     ("Cumartesi pazartesi programı") (takvim_olaylari.ders_var, yerine_gun).
-- Ders planı (takvim_durumu) yeni kurallarla hesaplanır:
--   * şubenin eğitim yılı: kendi donem_id'si, yoksa başlama tarihini kapsayan yıl, yoksa etkin yıl;
--   * ilk ders, şubenin başlama tarihi ile yılın başlangıcından hangisi geçse ondan sonraki ders günüdür;
--   * yıl bitişi son ders tarihidir; telafi günleri plana ek ders olarak girer.
-- Hiçbir olay ya da şube silinmez, taşınmaz. Tekrar çalıştırılabilir.

begin;

-- ================================================================ 1. OLAY TÜRLERİ
create table if not exists public.takvim_turleri (
  kod       text primary key check (kod ~ '^[a-z0-9_]{2,30}$'),
  ad        text not null check (char_length(btrim(ad)) between 2 and 40),
  renk      text not null default '#64748b' check (renk ~ '^#[0-9a-fA-F]{6}$'),
  ders_yok  boolean not null default true,   -- yeni olayda "ders yapılmaz" kutusu bununla gelir
  sira      int not null default 100,
  yerlesik  boolean not null default false
);
insert into public.takvim_turleri (kod, ad, renk, ders_yok, sira, yerlesik) values
  ('resmi_tatil', 'Resmî tatil',      '#d93025', true,  10, true),
  ('ara_tatil',   'Ara tatil',        '#e8710a', true,  20, true),
  ('yariyil',     'Yarıyıl tatili',   '#c2410c', true,  30, true),
  ('hava',        'Yağış / hava',     '#1a73e8', true,  40, true),
  ('zorunlu',     'Zorunlu hal',      '#8e44d8', true,  50, true),
  ('etkinlik',    'Etkinlik',         '#1e8e3e', false, 60, true),
  ('telafi',      'Telafi / ek ders', '#0f766e', false, 70, true),
  ('diger',       'Diğer',            '#94a3b8', true,  90, true)
on conflict (kod) do nothing;

alter table public.takvim_turleri enable row level security;
revoke all on public.takvim_turleri from public, anon;
grant select on public.takvim_turleri to authenticated;
drop policy if exists takvim_tur_oku on public.takvim_turleri;
create policy takvim_tur_oku on public.takvim_turleri for select to authenticated using (true);

-- ================================================================ 2. OLAYLAR: tür tabloya bağlı, telafi günü, uzun olay
do $$
declare c record;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.takvim_olaylari'::regclass and contype = 'c'
              and (pg_get_constraintdef(oid) like '%resmi_tatil%' or pg_get_constraintdef(oid) like '%<= 120%')
  loop
    execute format('alter table public.takvim_olaylari drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.takvim_olaylari add column if not exists ders_var boolean not null default false;
alter table public.takvim_olaylari add column if not exists yerine_gun smallint;

alter table public.takvim_olaylari drop constraint if exists takvim_olay_sure;
alter table public.takvim_olaylari add constraint takvim_olay_sure check (bitis >= baslangic and bitis - baslangic <= 370);
alter table public.takvim_olaylari drop constraint if exists takvim_olay_telafi;
alter table public.takvim_olaylari add constraint takvim_olay_telafi check (not ders_var or (not ders_yok and bitis = baslangic));
alter table public.takvim_olaylari drop constraint if exists takvim_olay_yerine;
alter table public.takvim_olaylari add constraint takvim_olay_yerine
  check (yerine_gun is null or (ders_var and yerine_gun between 1 and 7));
alter table public.takvim_olaylari drop constraint if exists takvim_olaylari_tur_fk;
alter table public.takvim_olaylari add constraint takvim_olaylari_tur_fk
  foreign key (tur) references public.takvim_turleri(kod) on update cascade;

-- Olay hangi eğitim yılına ait? Boş bırakılırsa başlangıç tarihini kapsayan yıl yazılır (yıl silinirken kullanılır).
create or replace function public.takvim_olay_donem() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.donem_id is null or (tg_op = 'UPDATE' and new.baslangic is distinct from old.baslangic and new.donem_id = old.donem_id) then
    new.donem_id := (select d.id from public.donemler d
                      where new.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1);
  end if;
  return new;
end $$;
drop trigger if exists takvim_olay_donem on public.takvim_olaylari;
create trigger takvim_olay_donem before insert or update on public.takvim_olaylari
  for each row execute function public.takvim_olay_donem();

-- ================================================================ 3. EĞİTİM YILI (donemler)
create or replace function public.takvim_yoneticisi() returns boolean
language sql stable security definer set search_path = public as $$
  select public.aktif_mi() and (public.tam_yetkili() or public.yetkim('takvim_yonet'))
$$;

-- Şubenin eğitim yılı: kendi donem_id'si, yoksa başlama tarihini kapsayan yıl, yoksa etkin yıl, yoksa en son yıl.
create or replace function public.sube_donem_id(p_donem uuid, p_baslangic date) returns uuid
language sql stable set search_path = public as $$
  select coalesce(
    (select d.id from public.donemler d where d.id = p_donem),
    (select d.id from public.donemler d where p_baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1),
    (select d.id from public.donemler d where d.aktif order by d.bitis desc nulls last limit 1),
    (select d.id from public.donemler d order by d.bitis desc nulls last limit 1))
$$;

create or replace function public.takvim_donem_kaydet(p_id uuid, p_ad text, p_baslangic date, p_bitis date, p_aktif boolean default false)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_ad text := btrim(coalesce(p_ad, '')); eski public.donemler;
begin
  if not public.takvim_yoneticisi() then
    raise exception 'Akademik takvimi değiştirme yetkin yok' using errcode = '42501';
  end if;
  if char_length(v_ad) not between 2 and 40 then raise exception 'Eğitim yılının adını yaz (ör. 2027-2028).'; end if;
  if p_baslangic is null or p_bitis is null then raise exception 'Başlangıç ve bitiş tarihini gir.'; end if;
  if p_bitis <= p_baslangic then raise exception 'Bitiş tarihi başlangıçtan sonra olmalı.'; end if;
  if p_bitis - p_baslangic > 400 then raise exception 'Bir eğitim yılı en çok 400 gün olabilir.'; end if;
  if exists (select 1 from public.donemler where lower(ad) = lower(v_ad) and id is distinct from p_id) then
    raise exception 'Bu adla bir eğitim yılı zaten var.';
  end if;
  if exists (select 1 from public.donemler d where d.id is distinct from p_id
               and d.baslangic is not null and d.bitis is not null
               and p_baslangic <= d.bitis and p_bitis >= d.baslangic) then
    raise exception 'Bu tarihler başka bir eğitim yılıyla çakışıyor.';
  end if;
  if p_id is null then
    insert into public.donemler (ad, baslangic, bitis, aktif) values (v_ad, p_baslangic, p_bitis, false) returning id into v_id;
  else
    select * into eski from public.donemler where id = p_id for update;
    if eski.id is null then raise exception 'Eğitim yılı bulunamadı.'; end if;
    if eski.aktif and not coalesce(p_aktif, false) then
      raise exception 'Etkin yıl kapatılamaz; önce başka bir yılı etkin yap.';
    end if;
    update public.donemler set ad = v_ad, baslangic = p_baslangic, bitis = p_bitis where id = p_id;
    v_id := p_id;
  end if;
  if coalesce(p_aktif, false) or not exists (select 1 from public.donemler where aktif) then
    update public.donemler set aktif = (id = v_id) where aktif or id = v_id;  -- WHERE şart: canlıda safeupdate WHERE'siz UPDATE'i reddeder
  end if;
  -- Yeni tarihlere göre olayların yılı yeniden bağlanır.
  update public.takvim_olaylari o set donem_id = (select d.id from public.donemler d
           where o.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1)
   where o.donem_id is distinct from (select d.id from public.donemler d
           where o.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1);
  perform public.kayit_ekle('takvim_donem', v_id::text, jsonb_build_object(
    'ad', v_ad, 'baslangic', p_baslangic, 'bitis', p_bitis, 'aktif', coalesce(p_aktif, false),
    'eski_baslangic', eski.baslangic, 'eski_bitis', eski.bitis, 'yeni', p_id is null));
  return v_id;
end $$;

-- Kullanılmayan yıl silinir: etkin olmayan, şubesi/ders seçimi bağlı olmayan, tarihleri içinde yoklama olmayan.
-- O yıla ait takvim olayları da silinir; dönüş: silinen olay sayısı.
create or replace function public.takvim_donem_sil(p_id uuid)
returns int language plpgsql security definer set search_path = public as $$
declare d public.donemler; n int;
begin
  if not public.takvim_yoneticisi() then
    raise exception 'Akademik takvimi değiştirme yetkin yok' using errcode = '42501';
  end if;
  select * into d from public.donemler where id = p_id for update;
  if d.id is null then raise exception 'Eğitim yılı bulunamadı.'; end if;
  if d.aktif then raise exception 'Etkin yıl silinemez; önce başka bir yılı etkin yap.'; end if;
  if exists (select 1 from public.subeler where donem_id = p_id)
     or exists (select 1 from public.ogretmen_ders where donem_id = p_id) then
    raise exception 'Bu yıla bağlı şube ya da ders seçimi var, silinemez.';
  end if;
  if d.baslangic is not null and exists (select 1 from public.yoklamalar y where y.tarih between d.baslangic and coalesce(d.bitis, d.baslangic + 400)) then
    raise exception 'Bu yılın tarihlerinde ders kaydı (yoklama) var, silinemez.';
  end if;
  delete from public.takvim_olaylari where donem_id = p_id;
  get diagnostics n = row_count;
  delete from public.donemler where id = p_id;
  perform public.kayit_ekle('takvim_donem_sil', p_id::text, jsonb_build_object('ad', d.ad, 'baslangic', d.baslangic, 'bitis', d.bitis, 'olay', n));
  return n;
end $$;

-- ================================================================ 4. OLAY TÜRÜ RPC'LERİ
create or replace function public.takvim_tur_kaydet(p_kod text, p_ad text, p_renk text, p_ders_yok boolean, p_sira int default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_ad text := btrim(coalesce(p_ad, ''));
begin
  if not public.takvim_yoneticisi() then
    raise exception 'Akademik takvimi değiştirme yetkin yok' using errcode = '42501';
  end if;
  if p_kod is null or p_kod !~ '^[a-z0-9_]{2,30}$' then raise exception 'Tür kodu geçersiz.'; end if;
  if char_length(v_ad) not between 2 and 40 then raise exception 'Türün adını yaz.'; end if;
  if p_renk is null or p_renk !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Renk geçersiz.'; end if;
  if exists (select 1 from public.takvim_turleri where lower(ad) = lower(v_ad) and kod <> p_kod) then
    raise exception 'Bu adla bir tür zaten var.';
  end if;
  insert into public.takvim_turleri (kod, ad, renk, ders_yok, sira)
  values (p_kod, v_ad, lower(p_renk), coalesce(p_ders_yok, true), coalesce(p_sira, 100))
  on conflict (kod) do update set ad = excluded.ad, renk = excluded.renk, ders_yok = excluded.ders_yok,
    sira = coalesce(p_sira, public.takvim_turleri.sira);
  perform public.kayit_ekle('takvim_tur', p_kod, jsonb_build_object('ad', v_ad, 'renk', p_renk, 'ders_yok', p_ders_yok));
end $$;

-- Yerleşik türler silinmez. Silinen türdeki olaylar "Diğer" olur; dönüş: taşınan olay sayısı.
create or replace function public.takvim_tur_sil(p_kod text)
returns int language plpgsql security definer set search_path = public as $$
declare t public.takvim_turleri; n int;
begin
  if not public.takvim_yoneticisi() then
    raise exception 'Akademik takvimi değiştirme yetkin yok' using errcode = '42501';
  end if;
  select * into t from public.takvim_turleri where kod = p_kod;
  if t.kod is null then raise exception 'Tür bulunamadı.'; end if;
  if t.yerlesik then raise exception 'Yerleşik tür silinemez; adını ve rengini değiştirebilirsin.'; end if;
  update public.takvim_olaylari set tur = 'diger' where tur = p_kod;
  get diagnostics n = row_count;
  delete from public.takvim_turleri where kod = p_kod;
  perform public.kayit_ekle('takvim_tur_sil', p_kod, jsonb_build_object('ad', t.ad, 'tasinan', n));
  return n;
end $$;

-- ================================================================ 5. PLAN ÇEKİRDEĞİ (13'teki takvim_durumu'nun yeni sürümü)
-- Dönüş yapısı aynı; haftalara telafi satırları ("telafi": true) girer, dönüşe donem_bas eklenir.
create or replace function public.takvim_durumu(p_subeler uuid[], p_tarih date default null)
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare
  bugun date := coalesce(p_tarih, (now() at time zone 'Europe/Istanbul')::date);
  bu_pzt date;
  s record; r record; o_ad text; o_tur text;
  sonuc jsonb := '{}'::jsonb;
  gun int; ilk date; d0 date; pzt date; son date; hafta_pzt date;
  n int; no int; plan int; guncel int; kayip int; kayitsiz int;
  k_hafta int; y_hafta int;
  isl boolean; bitis date; bu jsonb; hafta jsonb; haftalar jsonb; kayip_l jsonb;
begin
  bu_pzt := bugun - (extract(isodow from bugun)::int - 1);
  for s in
    select sb.id, sb.ders_id, sb.kurum_id, sb.baslangic, sb.ders_gunu, sb.guncel_oturum_id,
           dn.baslangic as donem_bas, dn.bitis as donem_bitis
      from public.subeler sb
      left join public.donemler dn on dn.id = public.sube_donem_id(sb.donem_id, sb.baslangic)
     where sb.id = any(coalesce(p_subeler, '{}'))
  loop
    select count(*)::int into n from public.oturumlar where ders_id = s.ders_id;
    guncel := (select o.no from public.oturumlar o where o.id = s.guncel_oturum_id);
    if s.baslangic is null then
      sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object('baslangic_yok', true, 'toplam', n, 'guncel_no', guncel));
      continue;
    end if;
    gun := coalesce(s.ders_gunu, extract(isodow from s.baslangic)::int);
    ilk := greatest(s.baslangic, coalesce(s.donem_bas, s.baslangic));
    d0 := ilk + ((gun - extract(isodow from ilk)::int + 7) % 7);
    son := coalesce(s.donem_bitis, s.baslangic + 300);
    no := 0; plan := 0; kayip := 0; kayitsiz := 0; bitis := null; bu := null; hafta_pzt := null;
    k_hafta := 0; y_hafta := 0;
    haftalar := '[]'::jsonb; kayip_l := '[]'::jsonb;
    for r in
      select t.d, bool_or(t.telafi) as telafi, max(t.neden) as neden
        from (select g::date as d, false as telafi, null::text as neden
                from generate_series(d0, greatest(son, d0 - 1), interval '7 days') g
              union all
              select o.baslangic, true, o.ad from public.takvim_olaylari o
               where o.ders_var and o.baslangic between ilk and son
                 and (o.kurum_id is null or o.kurum_id = s.kurum_id)
                 and (o.sube_id is null or o.sube_id = s.id)
                 and (o.yerine_gun is null or o.yerine_gun = gun)) t
       where t.d <= son
       group by t.d order by t.d limit 80
    loop
      pzt := r.d - (extract(isodow from r.d)::int - 1);
      if hafta_pzt is distinct from pzt then
        hafta_pzt := pzt; k_hafta := 0;
        select count(distinct y.tarih)::int into y_hafta from public.yoklamalar y
         where y.sube_id = s.id and y.tarih between pzt and pzt + 6;
      end if;
      o_ad := null; o_tur := null;
      if not r.telafi then
        select o.ad, o.tur into o_ad, o_tur from public.takvim_olaylari o
         where o.ders_yok and r.d between o.baslangic and o.bitis
           and (o.kurum_id is null or o.kurum_id = s.kurum_id)
           and (o.sube_id is null or o.sube_id = s.id)
         order by (o.sube_id is not null) desc, (o.kurum_id is not null) desc, o.baslangic limit 1;
      end if;
      if o_ad is not null then
        hafta := jsonb_build_object('tarih', r.d, 'durum', 'tatil', 'neden', o_ad, 'tur', o_tur);
        kayip_l := kayip_l || jsonb_build_array(jsonb_build_object('tarih', r.d, 'neden', o_ad, 'tur', o_tur, 'gecti', r.d <= bugun));
        if r.d <= bugun then kayip := kayip + 1; end if;
      else
        no := no + 1; k_hafta := k_hafta + 1;
        isl := y_hafta >= k_hafta;
        hafta := jsonb_build_object('tarih', r.d, 'no', case when no <= n then no end, 'durum',
          case when isl then 'islendi' when pzt < bu_pzt then 'kayitsiz' when pzt = bu_pzt then 'bu_hafta' else 'planli' end);
        if r.telafi then hafta := hafta || jsonb_build_object('telafi', true, 'neden', r.neden); end if;
        if not isl and pzt < bu_pzt and no <= n then kayitsiz := kayitsiz + 1; end if;
        if pzt <= bu_pzt then plan := no; end if;
        if no = n then bitis := r.d; end if;
      end if;
      -- Bu hafta: haftanın ilk işlenmemiş dersi; yoksa son satırı.
      if pzt = bu_pzt and (bu is null or bu->>'durum' in ('tatil', 'islendi')) then bu := hafta; end if;
      haftalar := haftalar || jsonb_build_array(hafta);
    end loop;
    plan := least(plan, n);
    sonuc := sonuc || jsonb_build_object(s.id::text, jsonb_build_object(
      'gun', gun, 'plan_no', plan, 'guncel_no', guncel, 'fark', case when guncel is null or plan = 0 then null else plan - guncel end,
      'toplam', n, 'kayip', kayip, 'kayip_liste', kayip_l, 'kayitsiz', kayitsiz, 'bu_hafta', bu,
      'tahmini_bitis', bitis, 'yetmiyor', case when bitis is null and n > no then n - no else 0 end,
      'donem_bas', s.donem_bas, 'donem_sonu', son, 'haftalar', haftalar));
  end loop;
  return sonuc;
end $$;

-- Mevcut olayların yılı (boş olanlar) doldurulur.
update public.takvim_olaylari o set donem_id = (select d.id from public.donemler d
         where o.baslangic between d.baslangic and d.bitis order by d.baslangic desc limit 1)
 where o.donem_id is null;

-- Yetki tanımının açıklaması genişledi.
update public.yetkiler set aciklama = 'Eğitim yılının başlangıç ve bitişini, tatilleri, telafi günlerini, olay türlerini bütün kurumlar için yönetir.'
 where kod = 'takvim_yonet';

revoke all on function public.takvim_yoneticisi(), public.takvim_olay_donem(),
  public.takvim_donem_kaydet(uuid, text, date, date, boolean), public.takvim_donem_sil(uuid),
  public.takvim_tur_kaydet(text, text, text, boolean, int), public.takvim_tur_sil(text) from public, anon;
grant execute on function public.takvim_yoneticisi(),
  public.takvim_donem_kaydet(uuid, text, date, date, boolean), public.takvim_donem_sil(uuid),
  public.takvim_tur_kaydet(text, text, text, boolean, int), public.takvim_tur_sil(text) to authenticated;
revoke all on function public.sube_donem_id(uuid, date) from public, anon;
grant execute on function public.sube_donem_id(uuid, date) to authenticated;

commit;
