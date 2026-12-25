-- Ders Atölyesi · 60: Canlı ders (öğretmenin tahtası öğrencilerin ekranında, çevrim içi)
-- Fettah'ın isteği (2026-12-25): öğretmen ders anlatımını başlatınca konu öğrencilerin ekranında açılsın, ders sürerken
-- öğrenci sitede başka bir şey yapamasın, tam ekranda kalsın.
-- Kural:
--   * Dersi yalnız şubenin kendi öğretmeni başlatır, ilerletir, bitirir ve kimin derste olduğunu görür.
--   * Konu şubenin dersinden olur. Panelden eklenen konu "hazır" değilse başlatılmaz (öğrenci göremez).
--   * Öğretmenin aynı anda tek canlı dersi olur; yenisini başlatınca öbürü biter.
--   * Öğretmenin ekranından 3 dakika ses gelmezse ders bitmiş sayılır: öğrenci kilitli kalmaz.
--   * Ders sürerken öğrencinin oturum süresi dolmaz (en az 10 dakika kalır).
-- Yeni tablolar (doğrudan erişim yok, yalnız RPC): canli_dersler (şube başına tek satır), canli_katilim (yalnız son ders).
-- Anlık haber Realtime 'ders:<şube id>' kanalıyla gider; kanalda yalnız "yeni hal var" denir, hal buradan okunur.
-- Modül: canli_ders. Tekrar çalıştırılabilir.

begin;

insert into public.sistem_modulleri (kod, ad, aciklama, panel, yetki, sira, yerlesik) values
  ('canli_ders', 'Canlı ders', 'Öğretmen tahtadan dersi başlatır; konu öğrencilerin ekranında açılır ve birlikte ilerler.', 'ogretmen', null, 87, true)
on conflict (kod) do nothing;

-- ================================================================ 1. TABLOLAR
create table if not exists public.canli_dersler (
  sube_id     uuid primary key references public.subeler(id) on delete cascade,
  id          uuid not null default gen_random_uuid() unique,
  ogretmen_id uuid not null references public.profiller(id) on delete cascade,
  oturum_id   uuid not null references public.oturumlar(id) on delete cascade,
  slayt       smallint not null default 0 check (slayt between 0 and 500),
  video_oynar boolean,                                  -- null: video açılmadı
  video_sn    real not null default 0,
  video_an    timestamptz not null default now(),
  basladi     timestamptz not null default now(),
  son         timestamptz not null default now(),       -- öğretmenin ekranından gelen son ses
  bitti       timestamptz
);
create index if not exists canli_dersler_ogretmen_idx on public.canli_dersler (ogretmen_id);
create index if not exists canli_dersler_oturum_idx on public.canli_dersler (oturum_id);

create table if not exists public.canli_katilim (
  ders_id    uuid not null references public.canli_dersler(id) on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  durum      text not null check (durum in ('katildi', 'pencere', 'arka', 'kapatti')),
  son        timestamptz not null default now(),
  primary key (ders_id, ogrenci_id)
);
create index if not exists canli_katilim_ogrenci_idx on public.canli_katilim (ogrenci_id);
alter table public.canli_dersler enable row level security;
alter table public.canli_katilim enable row level security;
revoke all on public.canli_dersler, public.canli_katilim from public, anon, authenticated;

-- ================================================================ 2. YARDIMCILAR (dışarı kapalı)
create or replace function public.canli_suruyor(c public.canli_dersler)
returns boolean language sql stable set search_path = public as $$
  select c.bitti is null and c.son > now() - interval '3 minutes'
$$;

create or replace function public.canli_json(c public.canli_dersler)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', c.id, 'sube_id', c.sube_id, 'sube', s.ad, 'kod', o.kod, 'baslik', o.baslik, 'slayt', c.slayt,
    'video', case when c.video_oynar is not null then jsonb_build_object('oynar', c.video_oynar,
      'sn', c.video_sn + case when c.video_oynar then extract(epoch from now() - c.video_an) else 0 end) end)
  from public.subeler s, public.oturumlar o where s.id = c.sube_id and o.id = c.oturum_id
$$;

-- ================================================================ 3. ÖĞRETMEN
-- Bu konuyu anlatabileceği kendi şubeleri ve (varsa) süren dersi. Modül kapalıysa null döner, düğme çıkmaz.
create or replace function public.ogt_canli_subeler(p_kod text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() or not public.modul_acik('canli_ders') then return null; end if;
  return jsonb_build_object(
    'subeler', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'ad', s.ad, 'kurum', k.ad,
        'ogrenci', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif),
        'acik', (select count(*) from public.ogrenciler g where g.sube_id = s.id and g.aktif and public.cevrimici_mi(g.id))) order by s.ad), '[]')
      from public.subeler s join public.oturumlar o on o.ders_id = s.ders_id and o.kod = p_kod left join public.kurumlar k on k.id = s.kurum_id
      where s.ogretmen_id = auth.uid()),
    'ders', (select public.canli_json(c) from public.canli_dersler c where c.ogretmen_id = auth.uid() and public.canli_suruyor(c)
      and public.sube_sahibi_mi(c.sube_id) order by c.basladi desc limit 1));
end $$;

-- Başlatır; aynı şubede ders sürüyorsa konuyu değiştirir, katılanlar derste kalır.
create or replace function public.ogt_canli_baslat(p_sube uuid, p_kod text, p_slayt int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_o public.oturumlar; c public.canli_dersler;
begin
  if not public.sube_sahibi_mi(p_sube) then raise exception 'Dersi yalnız şubenin öğretmeni başlatabilir.'; end if;
  if not public.modul_acik('canli_ders') then raise exception 'Canlı ders kapalı.'; end if;
  select o.* into v_o from public.oturumlar o join public.subeler s on s.ders_id = o.ders_id where s.id = p_sube and o.kod = p_kod;
  if not found then raise exception 'Bu konu şubenin dersinde yok.'; end if;
  if p_kod like 'ozel%' and v_o.durum <> 'hazir' then raise exception 'Bu konu henüz hazır değil; öğrenciler göremez. Müfredat sayfasından "hazır" yap.'; end if;
  update public.canli_dersler set bitti = now() where ogretmen_id = auth.uid() and sube_id <> p_sube and bitti is null;
  select * into c from public.canli_dersler where sube_id = p_sube for update;
  if found and c.ogretmen_id = auth.uid() and public.canli_suruyor(c) then
    update public.canli_dersler set oturum_id = v_o.id, slayt = greatest(0, least(500, coalesce(p_slayt, 0))), video_oynar = null, son = now()
     where sube_id = p_sube returning * into c;
  else
    delete from public.canli_dersler where sube_id = p_sube;      -- eski dersin katılım kaydı da silinir
    insert into public.canli_dersler (sube_id, ogretmen_id, oturum_id, slayt)
    values (p_sube, auth.uid(), v_o.id, greatest(0, least(500, coalesce(p_slayt, 0)))) returning * into c;
  end if;
  return public.canli_json(c);
end $$;

-- Sayfa ya da video değişti. p_oynar null: bu sayfada video açılmadı.
create or replace function public.ogt_canli_slayt(p_ders uuid, p_slayt int, p_oynar boolean default null, p_sn real default 0)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.canli_dersler c set slayt = greatest(0, least(500, coalesce(p_slayt, 0))), video_oynar = p_oynar,
    video_sn = greatest(0, coalesce(p_sn, 0)), video_an = now(), son = now()
   where c.id = p_ders and c.ogretmen_id = auth.uid() and public.sube_sahibi_mi(c.sube_id) and public.canli_suruyor(c);
  return found;
end $$;

-- Kim derste. Öğretmenin "buradayım" sesi de budur. Ders bittiyse null.
create or replace function public.ogt_canli_durum(p_ders uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.canli_dersler;
begin
  update public.canli_dersler x set son = now()
   where x.id = p_ders and x.ogretmen_id = auth.uid() and public.sube_sahibi_mi(x.sube_id) and public.canli_suruyor(x) returning * into c;
  if not found then return null; end if;
  return public.canli_json(c) || jsonb_build_object('ogrenciler', (
    select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'durum', case
        when k.durum is null then case when public.cevrimici_mi(g.id) then 'bekliyor' else 'yok' end
        when k.son < now() - case when k.durum = 'arka' then interval '100 seconds' else interval '30 seconds' end then 'kapatti'
        else k.durum end) order by public.ogrenci_adi(g)), '[]')
    from public.ogrenciler g left join public.canli_katilim k on k.ders_id = c.id and k.ogrenci_id = g.id
    where g.sube_id = c.sube_id and g.aktif));
end $$;

create or replace function public.ogt_canli_bitir(p_ders uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.canli_dersler c set bitti = now() where c.id = p_ders and c.ogretmen_id = auth.uid() and c.bitti is null;
  return found;
end $$;

-- ================================================================ 4. ÖĞRENCİ
-- Sınıfının süren dersi. p_durum verilirse (derse katıldıysa) kendi durumunu da bildirir. Giriş geçersizse null.
create or replace function public.ogr_canli(p_token text, p_durum text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_sube uuid; c public.canli_dersler; v_kalan int;
begin
  if v_ogr is null or not public.modul_acik('canli_ders') then return null; end if;
  select sube_id into v_sube from public.ogrenciler where id = v_ogr;
  select * into c from public.canli_dersler x where x.sube_id = v_sube and public.canli_suruyor(x);
  if not found then return jsonb_build_object('kanal', v_sube, 'ders', null); end if;
  if p_durum in ('katildi', 'pencere', 'arka', 'kapatti') then
    insert into public.canli_katilim (ders_id, ogrenci_id, durum) values (c.id, v_ogr, p_durum)
    on conflict (ders_id, ogrenci_id) do update set durum = excluded.durum, son = now();
    if p_durum <> 'kapatti' then
      update public.ogrenci_oturumlari set bitis = now() + interval '10 minutes' where anahtar = p_token and bitis < now() + interval '10 minutes';
    end if;
  end if;
  select extract(epoch from bitis - now())::int into v_kalan from public.ogrenci_oturumlari where anahtar = p_token;
  return jsonb_build_object('kanal', v_sube, 'kalan_sn', v_kalan, 'ders', public.canli_json(c));
end $$;

-- ================================================================ YETKİLER
revoke all on function public.canli_suruyor(public.canli_dersler), public.canli_json(public.canli_dersler),
  public.ogt_canli_subeler(text), public.ogt_canli_baslat(uuid, text, int), public.ogt_canli_slayt(uuid, int, boolean, real),
  public.ogt_canli_durum(uuid), public.ogt_canli_bitir(uuid), public.ogr_canli(text, text) from public, anon, authenticated;
grant execute on function public.ogt_canli_subeler(text), public.ogt_canli_baslat(uuid, text, int), public.ogt_canli_slayt(uuid, int, boolean, real),
  public.ogt_canli_durum(uuid), public.ogt_canli_bitir(uuid) to authenticated;
grant execute on function public.ogr_canli(text, text) to anon, authenticated;

commit;
