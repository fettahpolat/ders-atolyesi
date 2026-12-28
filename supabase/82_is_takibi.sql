-- 82 · İş takibi (docs/MIMARI.md 6.75). İki kez çalıştırılabilir, mevcut kayda dokunmaz.
--
-- Üç tür kayıt: iş (üst, alttakine verir), talep (alttaki, üstünden ister), kendi (kişinin kendi listesi).
-- Kaydı yalnız veren ve alan görür; kendi listesini yalnız sahibi. Tabloya doğrudan erişim yok, her şey işlevlerden geçer.

create table if not exists public.isler (
  id          uuid primary key default gen_random_uuid(),
  tur         text not null check (tur in ('is','talep','kendi')),
  veren       uuid references public.profiller(id) on delete set null,   -- boş = hesabı silinmiş
  alan        uuid not null references public.profiller(id) on delete cascade,
  liste       text not null default 'yonetim' check (liste in ('yonetim','ogretmen')),  -- kendi: hangi rolün listesi
  baslik      text not null check (char_length(baslik) between 2 and 160),
  aciklama    text check (char_length(aciklama) <= 2000),
  ilgili      text check (char_length(ilgili) <= 80),       -- kendi: işi isteyen, siteye girmeyen biri olabilir
  onemli      boolean not null default false,
  tanim       date not null,                                -- işin tanımlandığı gün
  son_gun     date check (son_gun >= tanim),                -- boş = süresiz
  durum       text not null default 'acik' check (durum in ('acik','suruyor','bitti','red','iptal')),
  bitis       date,
  veren_gordu timestamptz,
  alan_gordu  timestamptz,
  olusturma   timestamptz not null default now()
);
create index if not exists isler_alan on public.isler (alan, durum);
create index if not exists isler_veren on public.isler (veren, durum);

create table if not exists public.is_hareketleri (
  id     uuid primary key default gen_random_uuid(),
  is_id  uuid not null references public.isler(id) on delete cascade,
  kisi   uuid references public.profiller(id) on delete set null,
  ne     text not null check (ne in ('not','durum','sure','duzen')),
  deger  text check (char_length(deger) <= 40),
  metin  text check (char_length(metin) <= 1000),
  zaman  timestamptz not null default clock_timestamp()
);
create index if not exists is_hareketleri_is on public.is_hareketleri (is_id, zaman);

alter table public.isler enable row level security;
alter table public.is_hareketleri enable row level security;
revoke all on public.isler, public.is_hareketleri from public, anon, authenticated;

create or replace function public.is_bugun() returns date
language sql stable set search_path = public as $$ select (now() at time zone 'Europe/Istanbul')::date $$;

-- Sıra: şef, koordinatör, kurum yöneticisi, zümre başkanı, öğretmen. Listede olmayan unvan zincirin dışındadır.
create or replace function public.is_sira(p_unvan text) returns int
language sql immutable set search_path = public as $$
  select case p_unvan when 'sef' then 5 when 'koordinator' then 4 when 'kurum_yoneticisi' then 3 when 'zumre_baskani' then 2 when 'ogretmen' then 1 end
$$;

-- Zümre başkanı yalnız kendi zümresinin, kurum yöneticisi yalnız kendi kurumunun öğretmenine üsttür.
create or replace function public.is_ust_mu(p_ust uuid, p_alt uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select public.is_sira(u.unvan) > public.is_sira(a.unvan)
       and case when a.unvan <> 'ogretmen' then true
                when u.unvan = 'zumre_baskani' then u.zumre_id = a.zumre_id
                when u.unvan = 'kurum_yoneticisi' then exists (select 1 from public.kurum_uyeleri x join public.kurum_uyeleri y on y.kurum_id = x.kurum_id
                                                                where x.kisi_id = u.id and y.kisi_id = a.id)
                else true end
      from public.profiller u, public.profiller a
     where u.id = p_ust and a.id = p_alt and u.durum = 'aktif' and a.durum = 'aktif'), false)
$$;

create or replace function public.is_kisi_ad(p public.profiller) returns text
language sql stable set search_path = public as $$
  select coalesce(nullif(btrim(p.ad_soyad), ''), split_part(p.eposta, '@', 1))
$$;

-- Kime iş verebilirim (ust = false), kimden talepte bulunabilirim (ust = true)
create or replace function public.is_kisiler() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', p.id, 'ad', public.is_kisi_ad(p), 'unvan', (select u.ad from public.unvanlar u where u.kod = p.unvan), 'ust', k.ust)
                     order by public.is_sira(p.unvan) desc, public.is_kisi_ad(p))
      from public.profiller p
      cross join lateral (select public.is_ust_mu(p.id, auth.uid()) as ust, public.is_ust_mu(auth.uid(), p.id) as alt) k
     where p.id <> auth.uid() and p.durum = 'aktif' and (k.ust or k.alt)), '[]'::jsonb);
end $$;

-- Açık kayıtların hepsi, bitenlerin son bir yılı
create or replace function public.is_listesi() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'id', i.id, 'tur', i.tur, 'liste', i.liste, 'baslik', i.baslik, 'aciklama', i.aciklama, 'ilgili', i.ilgili, 'onemli', i.onemli,
        'tanim', i.tanim, 'son_gun', i.son_gun, 'durum', i.durum, 'bitis', i.bitis,
        'veren_ben', i.veren is not distinct from auth.uid(), 'alan_ben', i.alan = auth.uid(),
        'veren', coalesce(public.is_kisi_ad(v), 'Silinmiş hesap'), 'alan', public.is_kisi_ad(a),
        'veren_unvan', (select u.ad from public.unvanlar u where u.kod = v.unvan), 'alan_unvan', (select u.ad from public.unvanlar u where u.kod = a.unvan),
        'alan_gordu', i.alan_gordu is not null,
        'yeni', i.tur <> 'kendi' and (case when i.alan = auth.uid() then i.alan_gordu is null else false end
                 or exists (select 1 from public.is_hareketleri h where h.is_id = i.id and h.kisi is distinct from auth.uid()
                             and h.zaman > coalesce(case when i.alan = auth.uid() then i.alan_gordu else i.veren_gordu end, '-infinity'))),
        'hareketler', coalesce((select jsonb_agg(jsonb_build_object('ne', h.ne, 'deger', h.deger, 'metin', h.metin, 'zaman', h.zaman,
                                   'ben', h.kisi is not distinct from auth.uid(), 'kim', coalesce(public.is_kisi_ad(k), 'Silinmiş hesap')) order by h.zaman)
                                  from public.is_hareketleri h left join public.profiller k on k.id = h.kisi where h.is_id = i.id), '[]'::jsonb))
      order by i.son_gun nulls last, i.onemli desc, i.tanim, i.olusturma)
      from public.isler i
      left join public.profiller v on v.id = i.veren
      join public.profiller a on a.id = i.alan
     where auth.uid() in (i.veren, i.alan)
       and (i.durum in ('acik','suruyor') or i.bitis > public.is_bugun() - 366)), '[]'::jsonb);
end $$;

-- Yeni kayıt: p.tur, p.alanlar (iş birden çok kişiye verilebilir, herkes için ayrı kayıt açılır). Düzeltme: yalnız kaydı açan, kayıt açıkken.
create or replace function public.is_kaydet(p_id uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_alan uuid; v_alanlar uuid[]; v_tur text := p->>'tur'; e public.isler;
        v_bas text := btrim(coalesce(p->>'baslik', '')); v_ac text := nullif(btrim(p->>'aciklama'), ''); v_il text := nullif(btrim(p->>'ilgili'), '');
        v_tanim date := coalesce(nullif(p->>'tanim', '')::date, public.is_bugun()); v_son date := nullif(p->>'son_gun', '')::date;
        v_onem boolean := coalesce((p->>'onemli')::boolean, false);
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  if char_length(v_bas) < 2 then raise exception 'İşin adını yaz.'; end if;
  if p_id is not null then
    select * into e from public.isler where id = p_id and veren = auth.uid() for update;
    if e.id is null then raise exception 'Bunu yalnız ekleyen kişi değiştirebilir.' using errcode = '42501'; end if;
    if e.durum not in ('acik','suruyor') then raise exception 'Kapanmış iş değiştirilemez. Önce yeniden aç.'; end if;
    if e.tur <> 'kendi' then v_tanim := e.tanim; v_il := null; end if;
    if v_son < v_tanim then raise exception 'Son gün, tanımlandığı günden önce olamaz.'; end if;
    update public.isler set baslik = v_bas, aciklama = v_ac, ilgili = v_il, onemli = v_onem, tanim = v_tanim, son_gun = v_son where id = p_id;
    if e.tur <> 'kendi' and e.son_gun is distinct from v_son then
      insert into public.is_hareketleri (is_id, kisi, ne, deger) values (p_id, auth.uid(), 'sure', coalesce(v_son::text, ''));
    end if;
    if e.tur <> 'kendi' and (e.baslik, e.aciklama) is distinct from (v_bas, v_ac) then
      insert into public.is_hareketleri (is_id, kisi, ne) values (p_id, auth.uid(), 'duzen');
    end if;
    return p_id;
  end if;

  if v_tur is null or v_tur not in ('is','talep','kendi') then raise exception 'Kayıt türü geçersiz.'; end if;
  if v_tur = 'kendi' then v_alanlar := array[auth.uid()];
  else
    v_tanim := public.is_bugun(); v_il := null;
    select array_agg(distinct x::uuid) into v_alanlar from jsonb_array_elements_text(coalesce(p->'alanlar', '[]'::jsonb)) x;
    if v_alanlar is null then raise exception 'Kişi seç.'; end if;
    if v_tur = 'talep' and cardinality(v_alanlar) > 1 then raise exception 'Talep tek kişiye gönderilir.'; end if;
    if cardinality(v_alanlar) > 100 then raise exception 'Tek seferde en çok 100 kişi seçilebilir.'; end if;
    foreach v_alan in array v_alanlar loop
      if v_tur = 'is' and not public.is_ust_mu(auth.uid(), v_alan) then raise exception 'Bu kişiye iş veremezsin.' using errcode = '42501'; end if;
      if v_tur = 'talep' and not public.is_ust_mu(v_alan, auth.uid()) then raise exception 'Bu kişiye talep gönderemezsin.' using errcode = '42501'; end if;
    end loop;
  end if;
  if v_son < v_tanim then raise exception 'Son gün, tanımlandığı günden önce olamaz.'; end if;
  if (select count(*) from public.isler where veren = auth.uid() and olusturma > now() - interval '1 hour') > 500 then
    raise exception 'Çok sayıda kayıt açtın. Biraz sonra yeniden dene.'; end if;
  foreach v_alan in array v_alanlar loop
    insert into public.isler (tur, veren, alan, liste, baslik, aciklama, ilgili, onemli, tanim, son_gun, veren_gordu, alan_gordu)
    values (v_tur, auth.uid(), v_alan, case when v_tur = 'kendi' and p->>'liste' = 'ogretmen' then 'ogretmen' else 'yonetim' end,
            v_bas, v_ac, v_il, v_onem, v_tanim, v_son, now(), case when v_tur = 'kendi' then now() end) returning id into v_id;
  end loop;
  return v_id;
exception when check_violation then raise exception 'Bir alan çok uzun. Kısaltıp yeniden dene.';
end $$;

-- Alan: başladı, bitti; talepte ayrıca karşılanmadı (nedeni yazılır). Veren: vazgeçer ya da biteni yeniden açar.
create or replace function public.is_durum(p_id uuid, p_durum text, p_not text default null) returns void
language plpgsql security definer set search_path = public as $$
declare e public.isler; v_not text := nullif(btrim(p_not), ''); v_acik boolean;
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  select * into e from public.isler where id = p_id and auth.uid() in (veren, alan) for update;
  if e.id is null then raise exception 'Kayıt bulunamadı.' using errcode = '42501'; end if;
  if p_durum is null or p_durum not in ('acik','suruyor','bitti','red','iptal') then raise exception 'Durum geçersiz.'; end if;
  if e.durum = p_durum then return; end if;
  v_acik := e.durum in ('acik','suruyor');
  if e.tur = 'kendi' then
    if p_durum in ('red','iptal') then raise exception 'Durum geçersiz.'; end if;
  elsif e.alan = auth.uid() then
    if e.durum = 'iptal' then raise exception 'Bu kayıttan vazgeçilmiş.'; end if;
    if p_durum = 'iptal' or (p_durum = 'red' and e.tur <> 'talep') then raise exception 'Bunu yapma yetkin yok.' using errcode = '42501'; end if;
    if p_durum = 'red' and v_not is null then raise exception 'Neden karşılanmadığını yaz.'; end if;
  else
    if not ((v_acik and p_durum = 'iptal') or (not v_acik and p_durum = 'acik')) then
      raise exception 'Bunu yalnız işi yapan kişi işaretleyebilir.' using errcode = '42501'; end if;
  end if;
  update public.isler set durum = p_durum, bitis = case when p_durum in ('acik','suruyor') then null else public.is_bugun() end where id = p_id;
  insert into public.is_hareketleri (is_id, kisi, ne, deger, metin) values (p_id, auth.uid(), 'durum', p_durum, v_not);
exception when check_violation then raise exception 'Açıklama çok uzun. Kısaltıp yeniden dene.';
end $$;

create or replace function public.is_not_ekle(p_id uuid, p_metin text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  if nullif(btrim(p_metin), '') is null then raise exception 'Bir not yaz.'; end if;
  perform 1 from public.isler where id = p_id and auth.uid() in (veren, alan);
  if not found then raise exception 'Kayıt bulunamadı.' using errcode = '42501'; end if;
  if (select count(*) from public.is_hareketleri where kisi = auth.uid() and zaman > now() - interval '1 hour') > 500 then
    raise exception 'Çok sayıda not yazdın. Biraz sonra yeniden dene.'; end if;
  insert into public.is_hareketleri (is_id, kisi, ne, metin) values (p_id, auth.uid(), 'not', btrim(p_metin));
exception when check_violation then raise exception 'Not en çok 1000 harf olabilir.';
end $$;

create or replace function public.is_goruldu(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then return; end if;
  update public.isler set veren_gordu = case when veren = auth.uid() then clock_timestamp() else veren_gordu end,
                          alan_gordu = case when alan = auth.uid() then clock_timestamp() else alan_gordu end
   where id = p_id and auth.uid() in (veren, alan);
end $$;

-- Yalnız kendi listesinden silinir; verilen iş ve talep silinmez, vazgeçilir ve kaydı kalır.
create or replace function public.is_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  delete from public.isler where id = p_id and tur = 'kendi' and alan = auth.uid();
  if not found then raise exception 'Yalnız kendi listendeki iş silinir.' using errcode = '42501'; end if;
end $$;

-- Zil: karşı tarafın yaptığı, benim görmediğim değişiklikler
create or replace function public.is_yeni_sayi() returns int
language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then (
    select count(*)::int from public.isler i where i.tur <> 'kendi' and auth.uid() in (i.veren, i.alan)
       and ((i.alan = auth.uid() and i.alan_gordu is null)
            or exists (select 1 from public.is_hareketleri h where h.is_id = i.id and h.kisi is distinct from auth.uid()
                        and h.zaman > coalesce(case when i.alan = auth.uid() then i.alan_gordu else i.veren_gordu end, '-infinity')))) else 0 end
$$;
-- Zil: benim yapacağım, son günü gelmiş ya da geçmiş işler
create or replace function public.is_gunu_sayi() returns int
language sql stable security definer set search_path = public as $$
  select case when public.aktif_mi() then (
    select count(*)::int from public.isler where alan = auth.uid() and durum in ('acik','suruyor') and son_gun <= public.is_bugun()) else 0 end
$$;

do $$
declare f text;
begin
  foreach f in array array['is_bugun()','is_sira(text)','is_ust_mu(uuid,uuid)','is_kisi_ad(public.profiller)','is_kisiler()','is_listesi()','is_kaydet(uuid,jsonb)',
                           'is_durum(uuid,text,text)','is_not_ekle(uuid,text)','is_goruldu(uuid)','is_sil(uuid)','is_yeni_sayi()','is_gunu_sayi()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['is_kisiler()','is_listesi()','is_kaydet(uuid,jsonb)','is_durum(uuid,text,text)','is_not_ekle(uuid,text)','is_goruldu(uuid)',
                           'is_sil(uuid)','is_yeni_sayi()','is_gunu_sayi()'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
