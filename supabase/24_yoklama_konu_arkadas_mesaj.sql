-- 24 · Yoklamada kaçırılan konu, aynı gün/haftada birden çok oturum, öğrencinin konu geçmişi,
--      öğrenciler arası (şube içi) mesajlaşma.
--
-- 1. Derste olmayan öğrenci (yoklamada "yok" ya da "izinli") o oturumun konusunu kendiliğinden
--    "henüz değil" (kazanım seviye 1) olarak alır. Bu işaret `kazanimlar.otomatik = true` ile ayrılır:
--    öğrenci aynı oturumun başka bir dersinde "var/geç" olursa ya da yoklaması "var"a çevrilirse
--    otomatik işaret kalkar. Öğretmenin elle verdiği seviyeye hiç dokunulmaz (otomatik = false).
-- 2. Yoklama artık şube + tarih + oturum ile tekildir: öğretmen konuları yetiştirmek için aynı gün ya da
--    aynı hafta iki oturum işleyebilir; ikinci oturumun yoklaması birincinin üstüne yazılmaz.
--    `ders_bitti` buna göre yenilenir (imza ve dönüş aynı).
-- 3. Öğrenci kendi panelinde işlenen konuları ve kaçırdıklarını görür: `ogr_konularim(token)`;
--    öğretmen/yönetici öğrenci görünümünde aynısı: `ogt_ogrenci_konularim(ogrenci)`.
-- 4. Öğrenciler arası mesaj: öğrenci yalnız kendi şubesindeki aktif arkadaşına yazı ile yazar
--    (dosya yok). Şubenin öğretmeni bu mesajları görür ve uygunsuz olanı kaldırır; zümre başkanı,
--    koordinatör ve kurum yöneticisi görmez (KVKK). Modül `arkadas_mesaj` panelden kapatılabilir.
--
-- Hiçbir satır silinmez ya da değiştirilmez: yeni sütunun varsayılanı false, mevcut yoklamalar
-- yeni tekillik kuralına zaten uyar. Eski yoklamalara otomatik işaret bu dosyada KONMAZ.
-- Tekrar çalıştırılabilir. Supabase SQL Editor'de ya da apply_migration ile (begin/commit dahil) çalışır.

begin;

-- ================================================================ 1. OTOMATİK "HENÜZ DEĞİL"
alter table public.kazanimlar add column if not exists otomatik boolean not null default false;

-- Her yazımda bayrak yeniden belirlenir: yalnız aşağıdaki eşitleme işlevi true yazar,
-- öğretmenin (ders_bitti, Konu kazanımı ekranı, proje değerlendirme) her yazımı false olur.
create or replace function public.kazanim_oto_bayrak()
returns trigger language plpgsql set search_path = public as $$
begin
  new.otomatik := coalesce(current_setting('da.oto_kazanim', true), '') = '1';
  return new;
end $$;

drop trigger if exists kazanimlar_oto_bayrak on public.kazanimlar;
create trigger kazanimlar_oto_bayrak before insert or update on public.kazanimlar
  for each row execute function public.kazanim_oto_bayrak();

-- Bir öğrencinin bir oturumdaki otomatik işaretini yoklamalardan yeniden hesaplar:
--   herhangi bir derste var/geç  → otomatik işaret kalkar
--   yalnız yok/izinli kayıtları  → işaret yoksa "henüz değil" (1, otomatik) konur
--   hiç kaydı yok                → otomatik işaret kalkar
create or replace function public.yoklama_kazanim_esitle(p_ogr uuid, p_oturum uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_ogr is null or p_oturum is null then return; end if;
  if exists (select 1 from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id
              where r.ogrenci_id = p_ogr and y.oturum_id = p_oturum and r.durum in ('var', 'gec')) then
    delete from public.kazanimlar where ogrenci_id = p_ogr and oturum_id = p_oturum and otomatik;
  elsif exists (select 1 from public.yoklama_kayit r join public.yoklamalar y on y.id = r.yoklama_id
              where r.ogrenci_id = p_ogr and y.oturum_id = p_oturum and r.durum in ('yok', 'izinli')) then
    perform set_config('da.oto_kazanim', '1', true);
    insert into public.kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    values (p_ogr, p_oturum, 1, now())
    on conflict (ogrenci_id, oturum_id) do nothing;
    perform set_config('da.oto_kazanim', '0', true);
  else
    delete from public.kazanimlar where ogrenci_id = p_ogr and oturum_id = p_oturum and otomatik;
  end if;
end $$;

create or replace function public.yoklama_kayit_kazanim()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_ot uuid;
begin
  if tg_op = 'DELETE' then
    select oturum_id into v_ot from public.yoklamalar where id = old.yoklama_id;
    perform public.yoklama_kazanim_esitle(old.ogrenci_id, v_ot);
    return old;
  end if;
  select oturum_id into v_ot from public.yoklamalar where id = new.yoklama_id;
  perform public.yoklama_kazanim_esitle(new.ogrenci_id, v_ot);
  if tg_op = 'UPDATE' and old.ogrenci_id is distinct from new.ogrenci_id then
    perform public.yoklama_kazanim_esitle(old.ogrenci_id, v_ot);
  end if;
  return new;
end $$;

drop trigger if exists yoklama_kayit_kazanim on public.yoklama_kayit;
create trigger yoklama_kayit_kazanim after insert or update or delete on public.yoklama_kayit
  for each row execute function public.yoklama_kayit_kazanim();

-- Yoklamanın oturumu değişirse ya da yoklama silinirse eski/yeni oturumdaki işaretler yeniden hesaplanır.
create or replace function public.yoklama_oturum_kazanim()
returns trigger language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if tg_op = 'UPDATE' then
    if old.oturum_id is distinct from new.oturum_id then
      for r in select ogrenci_id from public.yoklama_kayit where yoklama_id = new.id loop
        perform public.yoklama_kazanim_esitle(r.ogrenci_id, old.oturum_id);
        perform public.yoklama_kazanim_esitle(r.ogrenci_id, new.oturum_id);
      end loop;
    end if;
    return new;
  end if;
  -- DELETE: kayıtlar (cascade) gitmiş olur; o oturumda otomatik işareti olan şube öğrencileri yeniden hesaplanır
  if old.oturum_id is not null then
    for r in select k.ogrenci_id from public.kazanimlar k join public.ogrenciler g on g.id = k.ogrenci_id
              where k.oturum_id = old.oturum_id and k.otomatik and g.sube_id = old.sube_id loop
      perform public.yoklama_kazanim_esitle(r.ogrenci_id, old.oturum_id);
    end loop;
  end if;
  return old;
end $$;

drop trigger if exists yoklama_oturum_kazanim on public.yoklamalar;
create trigger yoklama_oturum_kazanim after update of oturum_id or delete on public.yoklamalar
  for each row execute function public.yoklama_oturum_kazanim();

-- ================================================================ 2. AYNI TARİHTE BİRDEN ÇOK OTURUM
-- Eski kural: şube + tarih tekil. Yeni kural: şube + tarih + oturum tekil (oturumsuz kayıt da tek).
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.yoklamalar'::regclass
                  and conname = 'yoklamalar_sube_tarih_oturum_key') then
    alter table public.yoklamalar add constraint yoklamalar_sube_tarih_oturum_key
      unique nulls not distinct (sube_id, tarih, oturum_id);
  end if;
  if exists (select 1 from pg_constraint where conrelid = 'public.yoklamalar'::regclass
              and conname = 'yoklamalar_sube_id_tarih_key') then
    alter table public.yoklamalar drop constraint yoklamalar_sube_id_tarih_key;
  end if;
end $$;

-- ders_bitti: 06'daki ile aynı; yalnız yoklama satırı şube + tarih + oturum ile bulunur.
create or replace function public.ders_bitti(p_sube uuid, p_tarih date, p_oturum uuid,
  p_kayit jsonb default '[]'::jsonb, p_kazanim jsonb default '[]'::jsonb, p_islendi boolean default false)
returns jsonb language plpgsql security invoker set search_path = public as $$
declare
  v_yid uuid; v_sonraki uuid; v_sno int; v_simdi int; n int; v_ilerledi boolean := false;
begin
  if p_sube is null or p_tarih is null then raise exception 'Şube ve tarih gerekli' using errcode = '22023'; end if;

  if jsonb_array_length(coalesce(p_kayit, '[]'::jsonb)) > 0 then
    insert into yoklamalar (sube_id, tarih, oturum_id, islendi)
    values (p_sube, p_tarih, p_oturum, coalesce(p_islendi, false))
    on conflict (sube_id, tarih, oturum_id) do update set islendi = excluded.islendi or yoklamalar.islendi
    returning id into v_yid;

    insert into yoklama_kayit (yoklama_id, ogrenci_id, durum, katilim)
    select v_yid, r.ogrenci_id, r.durum, r.katilim
    from jsonb_to_recordset(p_kayit) as r(ogrenci_id uuid, durum text, katilim smallint)
    on conflict (yoklama_id, ogrenci_id) do update set durum = excluded.durum, katilim = excluded.katilim;
  end if;

  if p_oturum is not null and jsonb_array_length(coalesce(p_kazanim, '[]'::jsonb)) > 0 then
    insert into kazanimlar (ogrenci_id, oturum_id, seviye, guncelleme)
    select r.ogrenci_id, p_oturum, r.seviye, now()
    from jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where r.seviye between 1 and 3
    on conflict (ogrenci_id, oturum_id) do update set seviye = excluded.seviye, guncelleme = now();

    delete from kazanimlar k
    using jsonb_to_recordset(p_kazanim) as r(ogrenci_id uuid, seviye smallint)
    where k.oturum_id = p_oturum and k.ogrenci_id = r.ogrenci_id and coalesce(r.seviye, 0) = 0;
  end if;

  if coalesce(p_islendi, false) and p_oturum is not null then
    select o2.id, o2.no into v_sonraki, v_sno
    from oturumlar o1 join oturumlar o2 on o2.ders_id = o1.ders_id and o2.no > o1.no
    where o1.id = p_oturum order by o2.no limit 1;
    if v_sonraki is not null then
      select o.no into v_simdi from subeler s join oturumlar o on o.id = s.guncel_oturum_id where s.id = p_sube;
      if v_simdi is null or v_simdi < v_sno then
        update subeler set guncel_oturum_id = v_sonraki where id = p_sube;
        get diagnostics n = row_count;
        v_ilerledi := n > 0;
      end if;
    end if;
  end if;

  return jsonb_build_object('yoklama_id', v_yid, 'ilerledi', v_ilerledi, 'sonraki_no', v_sno);
end $$;

-- ================================================================ 3. ÖĞRENCİNİN KONU GEÇMİŞİ
-- Şubede işlenen (yoklaması alınan) her oturum: tarihleri, öğrencinin durumu, kazanımı.
--   durum: katildi (en az bir derste var/geç) · kacirdi (yalnız yok/izinli) · kayit_yok (o derste listede yoktu)
create or replace function public.konu_gecmisi(p_ogr uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with g as (select id, sube_id from public.ogrenciler where id = p_ogr),
  k as (
    select o.id, o.no, o.kod, o.baslik,
           min(y.tarih) as ilk,
           jsonb_agg(distinct y.tarih) as tarihler,
           bool_or(r.durum in ('var', 'gec')) as geldi,
           bool_or(r.durum in ('yok', 'izinli')) as gelmedi
      from g
      join public.yoklamalar y on y.sube_id = g.sube_id and y.oturum_id is not null
      join public.oturumlar o on o.id = y.oturum_id
      left join public.yoklama_kayit r on r.yoklama_id = y.id and r.ogrenci_id = g.id
     group by o.id, o.no, o.kod, o.baslik
  ),
  satir as (
    select k.*, case when k.geldi then 'katildi' when k.gelmedi then 'kacirdi' else 'kayit_yok' end as durum,
           kz.seviye, coalesce(kz.otomatik, false) as otomatik
      from k left join public.kazanimlar kz on kz.oturum_id = k.id and kz.ogrenci_id = p_ogr
  )
  select jsonb_build_object(
    'islenen', (select count(*) from satir)::int,
    'katildi', (select count(*) from satir where durum = 'katildi')::int,
    'kacirdi', (select count(*) from satir where durum = 'kacirdi')::int,
    'konular', coalesce((select jsonb_agg(jsonb_build_object('oturum_id', id, 'no', no, 'kod', kod, 'baslik', baslik,
        'tarihler', tarihler, 'durum', durum, 'seviye', seviye, 'otomatik', otomatik) order by ilk, no) from satir), '[]'::jsonb))
$$;

create or replace function public.ogr_konularim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return public.konu_gecmisi(v_ogr);
end $$;

-- Öğrenci görünümü (18/21): şubenin öğretmeni ya da şubeyi gören yönetici, salt okunur.
create or replace function public.ogt_ogrenci_konularim(p_ogrenci_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.ogrenciyi_gorur_mu(p_ogrenci_id) then raise exception 'Bu öğrenciyi göremezsin.'; end if;
  return public.konu_gecmisi(p_ogrenci_id);
end $$;

-- ================================================================ 4. ÖĞRENCİLER ARASI MESAJ
create table if not exists public.arkadas_mesajlar (
  id          uuid primary key default gen_random_uuid(),
  sube_id     uuid not null references public.subeler(id) on delete cascade,
  gonderen_id uuid not null references public.ogrenciler(id) on delete cascade,
  alici_id    uuid not null references public.ogrenciler(id) on delete cascade,
  metin       text not null check (char_length(metin) between 1 and 1000),
  okundu      timestamptz,
  kaldirildi  timestamptz,                                              -- öğretmen kaldırdıysa
  kaldiran    uuid references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now(),
  check (gonderen_id <> alici_id)
);
create index if not exists arkadas_mesajlar_alici_idx on public.arkadas_mesajlar (alici_id, olusturma);
create index if not exists arkadas_mesajlar_gonderen_idx on public.arkadas_mesajlar (gonderen_id, olusturma);
create index if not exists arkadas_mesajlar_sube_idx on public.arkadas_mesajlar (sube_id, olusturma);

alter table public.arkadas_mesajlar enable row level security;
revoke all on public.arkadas_mesajlar from anon, authenticated;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, aktif, baglanti, sira, yerlesik)
values ('arkadas_mesaj', 'Öğrenciler arası mesaj', 'Öğrenci kendi şubesindeki arkadaşlarına yazı ile mesaj atar. Şubenin öğretmeni bu mesajları Öğrenci mesajları sayfasından görür ve uygunsuz olanı kaldırır.', 'ogretmen', null, true, null, 8, true)
on conflict (kod) do nothing;

-- İki öğrenci aynı şubede ve ikisi de aktif mi?
create or replace function public.arkadas_mi(p_a uuid, p_b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_a is not null and p_b is not null and p_a <> p_b and exists (
    select 1 from public.ogrenciler a join public.ogrenciler b on b.sube_id = a.sube_id
     where a.id = p_a and b.id = p_b and a.aktif and b.aktif)
$$;

create or replace function public.arkadas_mesaj_satiri(m public.arkadas_mesajlar, p_ben uuid)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('id', m.id, 'benden', m.gonderen_id = p_ben, 'metin', m.metin,
    'okundu', m.okundu, 'zaman', m.olusturma)
$$;

-- Sınıf arkadaşları: ad, son mesaj, okunmamış sayısı
create or replace function public.ogr_arkadaslar(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return jsonb_build_object(
    'acik', public.modul_acik('arkadas_mesaj'),
    'arkadaslar', coalesce((select jsonb_agg(x order by (x->>'son_zaman') desc nulls last, x->>'ad') from (
      select jsonb_build_object(
        'id', b.id, 'ad', public.ogrenci_adi(b),
        'son_metin', sm.metin, 'son_benden', sm.gonderen_id = v_ogr, 'son_zaman', sm.olusturma,
        'okunmamis', (select count(*) from public.arkadas_mesajlar m
                       where m.alici_id = v_ogr and m.gonderen_id = b.id and m.okundu is null and m.kaldirildi is null)::int) x
        from public.ogrenciler a
        join public.ogrenciler b on b.sube_id = a.sube_id and b.id <> a.id and b.aktif
        left join lateral (select m.metin, m.gonderen_id, m.olusturma from public.arkadas_mesajlar m
                            where m.kaldirildi is null
                              and ((m.gonderen_id = v_ogr and m.alici_id = b.id) or (m.gonderen_id = b.id and m.alici_id = v_ogr))
                            order by m.olusturma desc limit 1) sm on true
       where a.id = v_ogr) t), '[]'::jsonb));
end $$;

create or replace function public.ogr_arkadas_okunmamis(p_token text)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.arkadas_mesajlar
   where alici_id = public.ogr_token_bul(p_token) and okundu is null and kaldirildi is null
$$;

-- Bir arkadaşla yazışma (son 200); gelenler okundu olur
create or replace function public.ogr_arkadas_mesajlar(p_token text, p_arkadas uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v jsonb;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarınla yazışabilirsin.'; end if;
  update public.arkadas_mesajlar set okundu = now()
   where alici_id = v_ogr and gonderen_id = p_arkadas and okundu is null;
  select coalesce(jsonb_agg(public.arkadas_mesaj_satiri(m, v_ogr) order by m.olusturma), '[]'::jsonb) into v
    from (select * from public.arkadas_mesajlar
           where kaldirildi is null
             and ((gonderen_id = v_ogr and alici_id = p_arkadas) or (gonderen_id = p_arkadas and alici_id = v_ogr))
           order by olusturma desc limit 200) m;
  return v;
end $$;

create or replace function public.ogr_arkadas_mesaj_gonder(p_token text, p_arkadas uuid, p_metin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_m public.arkadas_mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarına yazabilirsin.'; end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '1 day') >= 200 then
    raise exception 'Bugün yeterince mesaj gönderdin. Yarın devam edebilirsin.';
  end if;
  insert into public.arkadas_mesajlar (sube_id, gonderen_id, alici_id, metin)
  select g.sube_id, v_ogr, p_arkadas, left(v_metin, 1000) from public.ogrenciler g where g.id = v_ogr
  returning * into v_m;
  return public.arkadas_mesaj_satiri(v_m, v_ogr);
end $$;

-- Öğretmen: şubesindeki öğrenciler arası mesajlar (son 300), salt okunur; okundu bilgisi değişmez.
create or replace function public.ogt_arkadas_mesajlar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sube_sahibi_mi(p_sube) then raise exception 'Bu şubenin mesajlarını yalnız şubenin öğretmeni görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'metin', m.metin, 'zaman', m.olusturma, 'okundu', m.okundu,
      'kaldirildi', m.kaldirildi,
      'gonderen_id', m.gonderen_id, 'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id),
      'alici_id', m.alici_id, 'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.alici_id))
    order by m.olusturma desc)
    from (select * from public.arkadas_mesajlar where sube_id = p_sube order by olusturma desc limit 300) m), '[]'::jsonb);
end $$;

-- Öğretmen uygunsuz mesajı kaldırır (p_kaldir = false geri getirir). İşlem kaydına düşer.
create or replace function public.ogt_arkadas_mesaj_kaldir(p_id uuid, p_kaldir boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid;
begin
  select sube_id into v_sube from public.arkadas_mesajlar where id = p_id;
  if v_sube is null or not public.sube_sahibi_mi(v_sube) then raise exception 'Bu mesajı kaldıramazsın.'; end if;
  update public.arkadas_mesajlar
     set kaldirildi = case when coalesce(p_kaldir, true) then now() else null end,
         kaldiran = case when coalesce(p_kaldir, true) then auth.uid() else null end
   where id = p_id;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), case when coalesce(p_kaldir, true) then 'arkadas_mesaj_kaldir' else 'arkadas_mesaj_geri' end, p_id::text,
          jsonb_build_object('sube_id', v_sube));
end $$;

-- ================================================================ 5. YETKİLER
revoke all on function public.kazanim_oto_bayrak(), public.yoklama_kazanim_esitle(uuid, uuid),
  public.yoklama_kayit_kazanim(), public.yoklama_oturum_kazanim(), public.konu_gecmisi(uuid),
  public.arkadas_mi(uuid, uuid), public.arkadas_mesaj_satiri(public.arkadas_mesajlar, uuid)
  from public, anon, authenticated;
revoke all on function public.ogr_konularim(text), public.ogt_ogrenci_konularim(uuid),
  public.ogr_arkadaslar(text), public.ogr_arkadas_okunmamis(text), public.ogr_arkadas_mesajlar(text, uuid),
  public.ogr_arkadas_mesaj_gonder(text, uuid, text), public.ogt_arkadas_mesajlar(uuid),
  public.ogt_arkadas_mesaj_kaldir(uuid, boolean) from public, anon;
grant execute on function public.ogr_konularim(text), public.ogr_arkadaslar(text), public.ogr_arkadas_okunmamis(text),
  public.ogr_arkadas_mesajlar(text, uuid), public.ogr_arkadas_mesaj_gonder(text, uuid, text) to anon, authenticated;
grant execute on function public.ogt_ogrenci_konularim(uuid), public.ogt_arkadas_mesajlar(uuid),
  public.ogt_arkadas_mesaj_kaldir(uuid, boolean) to authenticated;

commit;
