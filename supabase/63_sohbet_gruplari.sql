-- Ders Atölyesi · 63: Öğrencinin kendi sohbet grubu (docs/MIMARI.md 6.55)
-- Fettah'ın isteği (2026-12-26): "öğrenciler kendi sınıfı içinde mesajlaşmak için kendi grubunu kurup arkadaşlarını davet edebilsin.
-- ilgili grup dışında başka öğrenci grubu görmesin."
--   * Grubu öğrenci kurar, yalnız kendi şubesinden arkadaşını davet eder. Davet edilen kabul etmeden üye olmaz, mesaj göremez.
--   * Üye olmayan öğrenci grubun adını, üyelerini, mesajlarını hiçbir işlevden okuyamaz. Davetli yalnız adını ve kimin çağırdığını görür.
--   * Denetim arkadaş mesajıyla (29, 47) aynı: süzgeç, yasak, şube ayarı, hız sınırı. Mesajların hepsini yalnız zümre başkanı,
--     öğretmen yalnız bildirileni okur. Öğretmen grubun adını ve üyelerini görür, grubu kapatır ya da açar.
--   * Öğrenci başka şubeye geçince ya da pasif olunca grup ona kapanır; aynı şubeye dönerse yine açılır.
-- Mevcut mesaj, öğrenci, ayar değişmez. Tekrar çalıştırılabilir. 24, 29 ya da 47 yeniden çalışırsa ardından bu da çalışmalı
-- (ogr_arkadas_okunmamis, zb_arkadas_subeler ve zb_mesaj_engelleri burada genişler).

begin;

-- ================================================================ 1. TABLOLAR (yalnız işlevlerle okunur, yazılır)
create table if not exists public.sohbet_gruplari (
  id        uuid primary key default gen_random_uuid(),
  sube_id   uuid not null references public.subeler(id) on delete cascade,
  ad        text not null check (char_length(ad) between 2 and 30),
  kuran_id  uuid references public.ogrenciler(id) on delete set null,
  olusturma timestamptz not null default now(),
  kapandi   timestamptz,
  kapatan   uuid references public.profiller(id) on delete set null     -- boşsa grup, son üye çıkınca kendiliğinden kapandı
);
create index if not exists sohbet_gruplari_sube_idx on public.sohbet_gruplari (sube_id, olusturma);
create index if not exists sohbet_gruplari_kuran_idx on public.sohbet_gruplari (kuran_id, olusturma);
create table if not exists public.sohbet_grup_uyeleri (
  grup_id    uuid not null references public.sohbet_gruplari(id) on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  durum      text not null default 'davetli' check (durum in ('davetli', 'uye', 'istemedi', 'ayrildi')),
  davet_eden uuid references public.ogrenciler(id) on delete set null,
  zaman      timestamptz not null default now(),                         -- durumun son değiştiği an
  katildi    timestamptz,                                                -- üye yalnız bundan sonraki mesajları görür
  son_okuma  timestamptz,
  primary key (grup_id, ogrenci_id)
);
create index if not exists sohbet_grup_uyeleri_ogr_idx on public.sohbet_grup_uyeleri (ogrenci_id, durum);
create table if not exists public.grup_mesajlari (
  id          uuid primary key default gen_random_uuid(),
  grup_id     uuid not null references public.sohbet_gruplari(id) on delete cascade,
  gonderen_id uuid not null references public.ogrenciler(id) on delete cascade,
  metin       text not null check (char_length(metin) between 1 and 1000),
  sikayet     timestamptz,
  bildirenler uuid[] not null default '{}',
  kaldirildi  timestamptz,
  kaldiran    uuid references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now()
);
create index if not exists grup_mesajlari_grup_idx on public.grup_mesajlari (grup_id, olusturma);
create index if not exists grup_mesajlari_gonderen_idx on public.grup_mesajlari (gonderen_id, olusturma);
alter table public.mesaj_engelleri add column if not exists grup_ad text;
do $$ declare t text; begin
  foreach t in array array['sohbet_gruplari', 'sohbet_grup_uyeleri', 'grup_mesajlari'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- ================================================================ 2. KURALLAR
-- Grubun şu anki üyesi mi: üye, aktif ve hâlâ grubun şubesinde
create or replace function public.grup_uyesi_mi(p_grup uuid, p_ogr uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
                   join public.ogrenciler g on g.id = u.ogrenci_id and g.aktif and g.sube_id = r.sube_id
                  where u.grup_id = p_grup and u.ogrenci_id = p_ogr and u.durum = 'uye')
$$;

-- Davet edebilen kişi: grubu kuran; gruptan ya da şubeden ayrıldıysa en eski üye
create or replace function public.grup_sahibi(p_grup uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select u.ogrenci_id from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
   where u.grup_id = p_grup and public.grup_uyesi_mi(p_grup, u.ogrenci_id)
   order by (u.ogrenci_id = r.kuran_id) desc nulls last, u.katildi, u.ogrenci_id limit 1
$$;

create or replace function public.grup_okunmamis(p_ogr uuid)
returns integer language sql stable security definer set search_path = public as $$
  select (select count(*) from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
            join public.grup_mesajlari m on m.grup_id = u.grup_id and m.kaldirildi is null and m.gonderen_id <> p_ogr
                                        and m.olusturma >= u.katildi and m.olusturma > coalesce(u.son_okuma, '-infinity')
           where u.ogrenci_id = p_ogr and public.grup_uyesi_mi(u.grup_id, p_ogr))::int
       + (select count(*) from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id and r.kapandi is null
            join public.ogrenciler g on g.id = p_ogr and g.aktif and g.sube_id = r.sube_id
           where u.ogrenci_id = p_ogr and u.durum = 'davetli')::int
$$;

-- Metni süzer. Takılırsa denemeyi yazar, sınır dolduysa sohbeti kapatır (47) ve nedeni döner; uygunsa null.
create or replace function public.grup_metin_denetle(p_ogr uuid, p_metin text, p_grup_ad text)
returns text language plpgsql security definer set search_path = public as $$
declare v_neden text := public.ogr_mesaj_denetle(p_metin, true);
begin
  if v_neden is null and public.sube_ek_soz(p_ogr, p_metin) then
    v_neden := 'Mesajında uygun olmayan bir söz var. Lütfen kibar bir dille yaz.';
  end if;
  if v_neden is null then return null; end if;
  insert into public.mesaj_engelleri (sube_id, ogrenci_id, kanal, neden, metin, grup_ad)
  select g.sube_id, p_ogr, 'arkadas', v_neden, left(p_metin, 300), p_grup_ad from public.ogrenciler g where g.id = p_ogr;
  if public.sohbet_oto_yasak(p_ogr) then v_neden := v_neden || ' ' || public.sohbet_engeli(p_ogr, 'yazi'); end if;
  return v_neden;
end $$;

-- Davetleri yazar; dönüş: çağrılan kişi sayısı. İstemeyen ya da ayrılan 24 saat geçmeden yeniden çağrılamaz.
create or replace function public.grup_davet_yaz(p_grup uuid, p_ogr uuid, p_arkadaslar uuid[])
returns integer language plpgsql security definer set search_path = public as $$
declare v_ark uuid; v_n int := 0; v_u public.sohbet_grup_uyeleri;
begin
  if coalesce(cardinality(p_arkadaslar), 0) = 0 then raise exception 'Gruba çağırmak için en az bir arkadaşını seç.'; end if;
  if cardinality(p_arkadaslar) > 40 then raise exception 'Bir grupta en çok 20 kişi olabilir.'; end if;
  for v_ark in select distinct x from unnest(p_arkadaslar) x loop
    if not public.arkadas_mi(p_ogr, v_ark) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarını çağırabilirsin.'; end if;
    select * into v_u from public.sohbet_grup_uyeleri where grup_id = p_grup and ogrenci_id = v_ark;
    if v_u.durum in ('uye', 'davetli') then continue; end if;
    if v_u.zaman > now() - interval '24 hours' then
      raise exception '% şu an bu gruba katılmak istemiyor. Yarın yeniden çağırabilirsin.', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = v_ark);
    end if;
    insert into public.sohbet_grup_uyeleri as u (grup_id, ogrenci_id, davet_eden) values (p_grup, v_ark, p_ogr)
    on conflict (grup_id, ogrenci_id) do update set durum = 'davetli', davet_eden = excluded.davet_eden, zaman = now(), katildi = null, son_okuma = null;
    v_n := v_n + 1;
  end loop;
  if (select count(*) from public.sohbet_grup_uyeleri where grup_id = p_grup and durum in ('uye', 'davetli')) > 20 then
    raise exception 'Bir grupta en çok 20 kişi olabilir.'; end if;
  return v_n;
end $$;

-- Öğrencinin gördüğü grup mesajı. Kimin bildirdiği başka üyeye görünmez.
create or replace function public.grup_mesaj_satiri(m public.grup_mesajlari, p_ben uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', m.id, 'benden', m.gonderen_id = p_ben, 'metin', m.metin, 'zaman', m.olusturma,
    'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id), 'sikayet', p_ben = any(m.bildirenler))
$$;

-- ================================================================ 3. ÖĞRENCİ
create or replace function public.ogr_gruplarim(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return jsonb_build_object(
    'gruplar', coalesce((select jsonb_agg(x order by coalesce(x->>'son_zaman', x->>'zaman') desc) from (
      select jsonb_build_object('id', r.id, 'ad', r.ad, 'zaman', r.olusturma, 'kapali', r.kapandi is not null, 'sahibi_ben', public.grup_sahibi(r.id) = v_ogr,
        'uyeler', (select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'ben', g.id = v_ogr, 'cevrimici', public.cevrimici_mi(g.id)) order by a.katildi)
                     from public.sohbet_grup_uyeleri a join public.ogrenciler g on g.id = a.ogrenci_id where a.grup_id = r.id and public.grup_uyesi_mi(r.id, g.id)),
        'davetliler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g)) order by a.zaman)
                     from public.sohbet_grup_uyeleri a join public.ogrenciler g on g.id = a.ogrenci_id and g.aktif and g.sube_id = r.sube_id
                    where a.grup_id = r.id and a.durum = 'davetli'), '[]'::jsonb),
        'son_metin', s.metin, 'son_zaman', s.olusturma, 'son_benden', s.gonderen_id = v_ogr,
        'son_gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = s.gonderen_id),
        'okunmamis', (select count(*)::int from public.grup_mesajlari m where m.grup_id = r.id and m.kaldirildi is null and m.gonderen_id <> v_ogr
                         and m.olusturma >= u.katildi and m.olusturma > coalesce(u.son_okuma, '-infinity'))) x
        from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id
        left join lateral (select m.metin, m.olusturma, m.gonderen_id from public.grup_mesajlari m
                            where m.grup_id = r.id and m.kaldirildi is null and m.olusturma >= u.katildi order by m.olusturma desc limit 1) s on true
       where u.ogrenci_id = v_ogr and public.grup_uyesi_mi(r.id, v_ogr)) t), '[]'::jsonb),
    'davetler', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'ad', r.ad,
        'davet_eden', (select public.ogrenci_adi(d) from public.ogrenciler d where d.id = u.davet_eden),
        'uye_sayisi', (select count(*)::int from public.sohbet_grup_uyeleri a where a.grup_id = r.id and public.grup_uyesi_mi(r.id, a.ogrenci_id))) order by u.zaman desc)
        from public.sohbet_grup_uyeleri u join public.sohbet_gruplari r on r.id = u.grup_id and r.kapandi is null
        join public.ogrenciler g on g.id = v_ogr and g.aktif and g.sube_id = r.sube_id
       where u.ogrenci_id = v_ogr and u.durum = 'davetli'), '[]'::jsonb));
end $$;

create or replace function public.ogr_grup_kur(p_token text, p_ad text, p_arkadaslar uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_ad text := btrim(regexp_replace(coalesce(p_ad, ''), '\s+', ' ', 'g'));
  v_neden text; v_id uuid;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  v_neden := public.sohbet_engeli(v_ogr, 'yazi');
  if v_neden is not null then return jsonb_build_object('engellendi', true, 'hata', v_neden); end if;
  if char_length(v_ad) not between 2 and 30 then raise exception 'Grubun adı 2 ile 30 harf arasında olmalı.'; end if;
  if coalesce(cardinality(p_arkadaslar), 0) = 0 then raise exception 'Gruba çağırmak için en az bir arkadaşını seç.'; end if;
  perform pg_advisory_xact_lock(hashtext('grup' || v_ogr::text));
  if (select count(*) from public.sohbet_gruplari r where r.kuran_id = v_ogr and r.kapandi is null and public.grup_uyesi_mi(r.id, v_ogr)) >= 3 then
    raise exception 'En çok 3 grubun olabilir. Yeni grup için kurduğun gruplardan birinden çık.'; end if;
  if (select count(*) from public.sohbet_gruplari where kuran_id = v_ogr and olusturma > now() - interval '1 day') >= 5 then
    raise exception 'Bugün yeterince grup kurdun. Yarın yeniden kurabilirsin.'; end if;
  v_neden := public.grup_metin_denetle(v_ogr, v_ad, 'yeni grubun adı');
  if v_neden is not null then return jsonb_build_object('engellendi', true, 'hata', replace(v_neden, 'Mesajında uygun', 'Grubun adında uygun')); end if;
  insert into public.sohbet_gruplari (sube_id, ad, kuran_id) select g.sube_id, v_ad, v_ogr from public.ogrenciler g where g.id = v_ogr returning id into v_id;
  insert into public.sohbet_grup_uyeleri (grup_id, ogrenci_id, durum, katildi, son_okuma) values (v_id, v_ogr, 'uye', now(), now());
  perform public.grup_davet_yaz(v_id, v_ogr, p_arkadaslar);
  return jsonb_build_object('id', v_id);
end $$;

create or replace function public.ogr_grup_davet(p_token text, p_grup uuid, p_arkadaslar uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_yasak text;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.grup_uyesi_mi(p_grup, v_ogr) then raise exception 'Bu grupta değilsin.'; end if;
  perform 1 from public.sohbet_gruplari where id = p_grup and kapandi is null for update;
  if not found then raise exception 'Öğretmenin bu grubu kapattı.'; end if;
  if public.grup_sahibi(p_grup) is distinct from v_ogr then raise exception 'Gruba yalnız grubu kuran kişi arkadaş çağırabilir.'; end if;
  v_yasak := public.sohbet_engeli(v_ogr, 'yazi');
  if v_yasak is not null then return jsonb_build_object('engellendi', true, 'hata', v_yasak); end if;
  return jsonb_build_object('davet', public.grup_davet_yaz(p_grup, v_ogr, p_arkadaslar));
end $$;

create or replace function public.ogr_grup_cevap(p_token text, p_grup uuid, p_kabul boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_yasak text;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  perform 1 from public.sohbet_gruplari r join public.ogrenciler g on g.id = v_ogr and g.aktif and g.sube_id = r.sube_id
    join public.sohbet_grup_uyeleri u on u.grup_id = r.id and u.ogrenci_id = v_ogr and u.durum = 'davetli'
   where r.id = p_grup and r.kapandi is null for update of r;
  if not found then raise exception 'Bu davet artık geçerli değil.'; end if;
  if coalesce(p_kabul, false) then
    if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
    v_yasak := public.sohbet_engeli(v_ogr, 'yazi');
    if v_yasak is not null then return jsonb_build_object('engellendi', true, 'hata', v_yasak); end if;
    update public.sohbet_grup_uyeleri set durum = 'uye', zaman = now(), katildi = now(), son_okuma = now() where grup_id = p_grup and ogrenci_id = v_ogr;
  else
    update public.sohbet_grup_uyeleri set durum = 'istemedi', zaman = now() where grup_id = p_grup and ogrenci_id = v_ogr;
  end if;
  return jsonb_build_object('id', p_grup, 'uye', coalesce(p_kabul, false));
end $$;

-- Son üye de çıkınca grup kapanır, bekleyen davetler düşer
create or replace function public.ogr_grup_ayril(p_token text, p_grup uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.grup_uyesi_mi(p_grup, v_ogr) then raise exception 'Bu grupta değilsin.'; end if;
  perform 1 from public.sohbet_gruplari where id = p_grup for update;
  update public.sohbet_grup_uyeleri set durum = 'ayrildi', zaman = now(), katildi = null, son_okuma = null where grup_id = p_grup and ogrenci_id = v_ogr;
  if public.grup_sahibi(p_grup) is null then
    update public.sohbet_gruplari set kapandi = coalesce(kapandi, now()) where id = p_grup;
  end if;
end $$;

-- Grubun yazışması (katıldığından beri, son 200); okundu olur
create or replace function public.ogr_grup_mesajlar(p_token text, p_grup uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_bas timestamptz; v jsonb;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.grup_uyesi_mi(p_grup, v_ogr) then raise exception 'Bu grupta değilsin.'; end if;
  select katildi into v_bas from public.sohbet_grup_uyeleri where grup_id = p_grup and ogrenci_id = v_ogr;
  select coalesce(jsonb_agg(public.grup_mesaj_satiri(m, v_ogr) order by m.olusturma), '[]'::jsonb) into v
    from (select * from public.grup_mesajlari where grup_id = p_grup and kaldirildi is null and olusturma >= v_bas order by olusturma desc limit 200) m;
  update public.sohbet_grup_uyeleri set son_okuma = now() where grup_id = p_grup and ogrenci_id = v_ogr;
  return v;
end $$;

create or replace function public.ogr_grup_mesaj_gonder(p_token text, p_grup uuid, p_metin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_neden text; v_r public.sohbet_gruplari; v_m public.grup_mesajlari;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.grup_uyesi_mi(p_grup, v_ogr) then raise exception 'Bu grupta değilsin.'; end if;
  select * into v_r from public.sohbet_gruplari where id = p_grup;
  if v_r.kapandi is not null then return jsonb_build_object('engellendi', true, 'hata', 'Öğretmenin bu grubu kapattı.'); end if;
  v_neden := public.sohbet_engeli(v_ogr, 'yazi');
  if v_neden is not null then return jsonb_build_object('engellendi', true, 'hata', v_neden); end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  -- Hız sınırı arkadaş mesajıyla ortak: 10 dakikada 20, günde 200
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes')
     + (select count(*) from public.grup_mesajlari where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.'; end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '1 day')
     + (select count(*) from public.grup_mesajlari where gonderen_id = v_ogr and olusturma > now() - interval '1 day') >= 200 then
    raise exception 'Bugün yeterince mesaj gönderdin. Yarın devam edebilirsin.'; end if;
  v_neden := public.grup_metin_denetle(v_ogr, v_metin, v_r.ad);
  if v_neden is not null then return jsonb_build_object('engellendi', true, 'hata', v_neden); end if;
  insert into public.grup_mesajlari (grup_id, gonderen_id, metin) values (p_grup, v_ogr, left(v_metin, 1000)) returning * into v_m;
  return public.grup_mesaj_satiri(v_m, v_ogr);
end $$;

create or replace function public.ogr_grup_sikayet(p_token text, p_mesaj uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_m public.grup_mesajlari;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  update public.grup_mesajlari m set sikayet = coalesce(m.sikayet, now()), bildirenler = array_append(array_remove(m.bildirenler, v_ogr), v_ogr)
   where m.id = p_mesaj and m.gonderen_id <> v_ogr and m.kaldirildi is null and public.grup_uyesi_mi(m.grup_id, v_ogr)
     and m.olusturma >= (select u.katildi from public.sohbet_grup_uyeleri u where u.grup_id = m.grup_id and u.ogrenci_id = v_ogr)
  returning * into v_m;
  if v_m.id is null then raise exception 'Yalnız sana gelen mesajı bildirebilirsin.'; end if;
  return public.grup_mesaj_satiri(v_m, v_ogr);
end $$;

-- 24'teki rozet sayısı; artık okunmamış grup mesajı ve bekleyen davet de sayılır
create or replace function public.ogr_arkadas_okunmamis(p_token text)
returns integer language sql stable security definer set search_path = public as $$
  select (select count(*)::int from public.arkadas_mesajlar where alici_id = t.o and okundu is null and kaldirildi is null) + public.grup_okunmamis(t.o)
    from (select public.ogr_token_bul(p_token) o) t
$$;

-- ================================================================ 4. ÖĞRETMEN VE ZÜMRE BAŞKANI
-- Şubenin öğretmeni ve zümre başkanı: gruplar, üyeleri, mesaj sayısı ve yalnız bildirilen mesajlar
create or replace function public.ogt_sohbet_gruplar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sohbet_yoneticisi_mi(p_sube) then raise exception 'Bu şubenin sohbetini yönetemezsin.'; end if;
  return jsonb_build_object(
    'gruplar', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'ad', r.ad, 'zaman', r.olusturma, 'kapali', r.kapandi is not null,
        'kuran', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = r.kuran_id),
        'uyeler', (select jsonb_agg(public.ogrenci_adi(g) order by u.katildi) from public.sohbet_grup_uyeleri u join public.ogrenciler g on g.id = u.ogrenci_id
                    where u.grup_id = r.id and public.grup_uyesi_mi(r.id, g.id)),
        'davetliler', coalesce((select jsonb_agg(public.ogrenci_adi(g) order by u.zaman) from public.sohbet_grup_uyeleri u join public.ogrenciler g on g.id = u.ogrenci_id and g.aktif and g.sube_id = r.sube_id
                    where u.grup_id = r.id and u.durum = 'davetli'), '[]'::jsonb),
        'mesaj', (select count(*)::int from public.grup_mesajlari m where m.grup_id = r.id)) order by r.olusturma desc)
        from public.sohbet_gruplari r where r.sube_id = p_sube and public.grup_sahibi(r.id) is not null), '[]'::jsonb),
    'sikayetler', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'zaman', m.olusturma, 'metin', m.metin, 'kaldirildi', m.kaldirildi, 'grup', m.grup_ad,
        'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id)) order by m.sikayet desc)
        from (select x.*, r.ad grup_ad from public.grup_mesajlari x join public.sohbet_gruplari r on r.id = x.grup_id
               where r.sube_id = p_sube and x.sikayet is not null order by x.sikayet desc limit 50) m), '[]'::jsonb));
end $$;

create or replace function public.ogt_grup_kapat(p_grup uuid, p_kapat boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid; v_kapat boolean := coalesce(p_kapat, true);
begin
  select sube_id into v_sube from public.sohbet_gruplari where id = p_grup;
  if v_sube is null or not public.sohbet_yoneticisi_mi(v_sube) then raise exception 'Bu grubu yönetemezsin.'; end if;
  update public.sohbet_gruplari set kapandi = case when v_kapat then now() end, kapatan = case when v_kapat then auth.uid() end
   where id = p_grup and (kapandi is null) = v_kapat;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), case when v_kapat then 'sohbet_grup_kapat' else 'sohbet_grup_ac' end, p_grup::text, jsonb_build_object('sube_id', v_sube));
end $$;

-- Bütün grup mesajları (son 300): arkadaş mesajları gibi yalnız zümre başkanı
create or replace function public.ogt_grup_mesajlar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.arkadas_denetcisi_mi(p_sube) then raise exception 'Öğrencilerin birbirine yazdığı mesajları yalnız zümre başkanı görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'metin', m.metin, 'zaman', m.olusturma, 'kaldirildi', m.kaldirildi, 'sikayet', m.sikayet, 'grup', m.grup_ad,
      'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id)) order by m.olusturma desc)
    from (select x.*, r.ad grup_ad from public.grup_mesajlari x join public.sohbet_gruplari r on r.id = x.grup_id
           where r.sube_id = p_sube order by x.olusturma desc limit 300) m), '[]'::jsonb);
end $$;

create or replace function public.ogt_grup_mesaj_kaldir(p_id uuid, p_kaldir boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid; v_sik timestamptz; v_kal boolean := coalesce(p_kaldir, true);
begin
  select r.sube_id, m.sikayet into v_sube, v_sik from public.grup_mesajlari m join public.sohbet_gruplari r on r.id = m.grup_id where m.id = p_id;
  if v_sube is null or not (public.arkadas_denetcisi_mi(v_sube) or (v_sik is not null and public.sohbet_yoneticisi_mi(v_sube))) then
    raise exception 'Bu mesajı yalnız zümre başkanı kaldırabilir.'; end if;
  update public.grup_mesajlari set kaldirildi = case when v_kal then now() end, kaldiran = case when v_kal then auth.uid() end where id = p_id;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), case when v_kal then 'grup_mesaj_kaldir' else 'grup_mesaj_geri' end, p_id::text, jsonb_build_object('sube_id', v_sube));
end $$;

-- 29'daki gövde; mesaj sayılarına grup mesajları da girer
create or replace function public.zb_arkadas_subeler()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by (x->>'engel7')::int desc, (x->>'mesaj7')::int desc, x->>'kurum_ad', x->>'ad'), '[]'::jsonb) from (
    select jsonb_build_object('id', s.id, 'ad', s.ad,
      'kurum_ad', (select k.ad from public.kurumlar k where k.id = s.kurum_id),
      'ders_ad', (select d.ad from public.dersler d where d.id = s.ders_id),
      'ogretmen_ad', (select p.ad_soyad from public.profiller p where p.id = s.ogretmen_id),
      'mesaj7', (select count(*) from public.arkadas_mesajlar m where m.sube_id = s.id and m.olusturma > now() - interval '7 days')
              + (select count(*) from public.grup_mesajlari m join public.sohbet_gruplari r on r.id = m.grup_id where r.sube_id = s.id and m.olusturma > now() - interval '7 days'),
      'toplam', (select count(*) from public.arkadas_mesajlar m where m.sube_id = s.id)
              + (select count(*) from public.grup_mesajlari m join public.sohbet_gruplari r on r.id = m.grup_id where r.sube_id = s.id),
      'engel7', (select count(*) from public.mesaj_engelleri e where e.sube_id = s.id and e.olusturma > now() - interval '7 days'),
      'cevrimici', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif and public.cevrimici_mi(g.id))) x
      from public.subeler s
     where public.arkadas_denetcisi_mi(s.id)
       and exists (select 1 from public.ogrenciler g where g.sube_id = s.id and g.aktif)
  ) t
$$;

-- 29'daki gövde; grupta takılan denemede grubun adı da gelir
create or replace function public.zb_mesaj_engelleri(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.arkadas_denetcisi_mi(p_sube) then raise exception 'Bu kaydı yalnız zümre başkanı görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'zaman', e.olusturma, 'kanal', e.kanal, 'neden', e.neden, 'metin', e.metin, 'grup', e.grup_ad,
      'ogrenci', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = e.ogrenci_id),
      'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = e.alici_id)) order by e.olusturma desc)
    from (select * from public.mesaj_engelleri where sube_id = p_sube order by olusturma desc limit 200) e), '[]'::jsonb);
end $$;

update public.sistem_modulleri
   set aciklama = 'Öğrenci sınıf arkadaşlarına yazar, grup kurar; öğretmen açarsa ses de olur. Mesajları zümre başkanı görür; öğretmen sohbeti ve grubu kapatır, öğrenciyi yasaklar. Kaba söz engellenir.'
 where kod = 'arkadas_mesaj';

-- ================================================================ 5. YETKİLER
do $$
declare f record;
begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in (
    'grup_uyesi_mi','grup_sahibi','grup_okunmamis','grup_metin_denetle','grup_davet_yaz','grup_mesaj_satiri',
    'ogr_gruplarim','ogr_grup_kur','ogr_grup_davet','ogr_grup_cevap','ogr_grup_ayril','ogr_grup_mesajlar','ogr_grup_mesaj_gonder','ogr_grup_sikayet',
    'ogt_sohbet_gruplar','ogt_grup_kapat','ogt_grup_mesajlar','ogt_grup_mesaj_kaldir') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n like 'ogr\_%' then execute format('grant execute on function %s to anon, authenticated', f.s);
    elsif f.n like 'ogt\_%' then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop;
end $$;

notify pgrst, 'reload schema';

commit;
