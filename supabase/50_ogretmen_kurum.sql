-- 50 · Öğretmen kurumunu kendi seçer, zümre başkanı onaylar (docs/MIMARI.md 6.35)
--
-- Öğretmen "Hangi kurumlarda ders veriyorsun?" sorusunda kurumlarını işaretler. İşaretlediği kurum
-- istek olarak bekler; zümre başkanı onaylayınca kurum_uyeleri satırı açılır. Onaya kadar öğretmen o kurumun
-- boş şubelerini göremez ve alamaz (19_ogretmen_sube_al.sql yalnız üyeliğe bakar). Yöneticinin panelden
-- eklediği kurum onay beklemez. Üyelik olunca istek satırı kendiliğinden silinir; geçmişi işlem kaydındadır.
-- Tekrar çalıştırılabilir. Var olan üyeliklere dokunmaz.

begin;

create table if not exists public.kurum_istekleri (
  id            uuid primary key default gen_random_uuid(),
  kisi_id       uuid not null references public.profiller(id) on delete cascade,
  kurum_id      uuid not null references public.kurumlar(id) on delete cascade,
  durum         text not null default 'beklemede' check (durum in ('beklemede','reddedildi')),
  olusturma     timestamptz not null default now(),
  karar_tarihi  timestamptz,
  unique (kisi_id, kurum_id)
);
create index if not exists kurum_istekleri_kurum on public.kurum_istekleri (kurum_id);
-- Tabloya doğrudan erişim yok; her şey aşağıdaki işlevlerden geçer.
alter table public.kurum_istekleri enable row level security;
revoke all on public.kurum_istekleri from public, anon, authenticated;

-- ---------------------------------------------------------------- Üye olunca istek kapanır (hangi yoldan eklenirse eklensin)
create or replace function public.kurum_istek_kapat() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.gorev = 'ogretmen' then
    delete from public.kurum_istekleri where kisi_id = new.kisi_id and kurum_id = new.kurum_id;
  end if;
  return new;
end $$;
drop trigger if exists kurum_uyeleri_istek_kapat on public.kurum_uyeleri;
create trigger kurum_uyeleri_istek_kapat after insert on public.kurum_uyeleri
  for each row execute function public.kurum_istek_kapat();

-- ---------------------------------------------------------------- Bu kişinin kurum isteğine karar verebilir mi? (kurum_uyelik ile aynı kural)
create or replace function public.kurum_istek_yetkim(p_kisi uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.tam_yetkili() or public.yetkim('kurum_yonet')
    or (public.yetkim('uye_onayla') and exists (
      select 1 from public.profiller p where p.id = p_kisi
         and (p.zumre_id = public.benim_zumrem() or p.durum = 'beklemede')))
$$;

-- ---------------------------------------------------------------- Öğretmenin kurumları: üyelik, bekleyen istek, şube sayısı, ders günleri
-- Hesabı henüz onaylanmamış kişi de kurum adlarını görür ve seçebilir (öğrenci girişinde de aynı adlar vardır).
create or replace function public.kurumlarim() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiller where id = auth.uid() and durum in ('aktif','beklemede')) then
    raise exception 'Bu işlem için giriş yapmalısın' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', k.id, 'ad', k.ad, 'tur', k.tur, 'aktif', k.aktif,
             'uye', u.kisi_id is not null, 'istek', i.durum, 'sube', s.say, 'gunler', s.gunler) order by k.ad)
      from public.kurumlar k
      left join public.kurum_uyeleri u on u.kurum_id = k.id and u.kisi_id = auth.uid() and u.gorev = 'ogretmen'
      left join public.kurum_istekleri i on i.kurum_id = k.id and i.kisi_id = auth.uid()
      cross join lateral (
        select count(*)::int as say,
               coalesce(jsonb_agg(distinct coalesce(x.ders_gunu, extract(isodow from x.baslangic)::int))
                 filter (where coalesce(x.ders_gunu, extract(isodow from x.baslangic)::int) is not null), '[]'::jsonb) as gunler
          from public.subeler x where x.kurum_id = k.id and x.ogretmen_id = auth.uid()) s
     where k.aktif or u.kisi_id is not null or s.say > 0), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------- Seçimi kaydet: p_kurumlar öğretmenin ders verdiği BÜTÜN kurumlardır
-- Yeni işaretlenen → istek (karar yetkisi kendisindeyse doğrudan üyelik). İşareti kalkan bekleyen istek geri çekilir,
-- işareti kalkan üyelikten ayrılınır; o kurumda şubesi varsa ayrılamaz.
create or replace function public.kurumlarimi_sec(p_kurumlar uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ben uuid := auth.uid(); v_durum text; v_liste uuid[] := coalesce(p_kurumlar, '{}'); r record; v_dogrudan boolean;
begin
  select durum into v_durum from public.profiller where id = v_ben for update;
  if v_durum is null or not (v_durum = 'beklemede'
       or (v_durum = 'aktif' and (public.yetkim('sinif_yonet') or public.yetkim('ders_sec')))) then
    raise exception 'Kurum seçme yetkin yok' using errcode = '42501';
  end if;
  if exists (select 1 from unnest(v_liste) x where not exists (select 1 from public.kurumlar k where k.id = x)) then
    raise exception 'Kurum bulunamadı';
  end if;

  -- Ayrılma
  for r in select k.id, k.ad from public.kurum_uyeleri u join public.kurumlar k on k.id = u.kurum_id
            where u.kisi_id = v_ben and u.gorev = 'ogretmen' and not (u.kurum_id = any(v_liste)) loop
    if exists (select 1 from public.subeler where kurum_id = r.id and ogretmen_id = v_ben) then
      raise exception '% kurumunda şuben var; önce şubeni bırakman gerekir', r.ad;
    end if;
    delete from public.kurum_uyeleri where kurum_id = r.id and kisi_id = v_ben and gorev = 'ogretmen';
    perform public.kayit_ekle('kurumdan_ayril', v_ben::text, jsonb_build_object('kurum', r.id));
  end loop;
  delete from public.kurum_istekleri where kisi_id = v_ben and durum = 'beklemede' and not (kurum_id = any(v_liste));

  -- Yeni seçilenler
  v_dogrudan := v_durum = 'aktif' and public.kurum_istek_yetkim(v_ben);
  for r in select k.id from public.kurumlar k where k.id = any(v_liste) and k.aktif
              and not exists (select 1 from public.kurum_uyeleri u where u.kurum_id = k.id and u.kisi_id = v_ben and u.gorev = 'ogretmen')
              and not exists (select 1 from public.kurum_istekleri i where i.kurum_id = k.id and i.kisi_id = v_ben and i.durum = 'beklemede') loop
    if v_dogrudan then
      perform public.kurum_uyelik(r.id, v_ben, 'ogretmen', true);
    else
      insert into public.kurum_istekleri (kisi_id, kurum_id) values (v_ben, r.id)
        on conflict (kisi_id, kurum_id) do update set durum = 'beklemede', olusturma = now(), karar_tarihi = null;
      perform public.kayit_ekle('kurum_istegi', v_ben::text, jsonb_build_object('kurum', r.id));
    end if;
  end loop;
  return public.kurumlarim();
end $$;

-- ---------------------------------------------------------------- Zümre başkanı: bekleyen istekler, sayı, karar
create or replace function public.kurum_istekleri_bekleyen()
returns table (id uuid, kisi_id uuid, ad_soyad text, eposta text, hesap text, kurum_id uuid, kurum text, olusturma timestamptz)
language sql stable security definer set search_path = public as $$
  select i.id, p.id, p.ad_soyad, p.eposta, p.durum, k.id, k.ad, i.olusturma
    from public.kurum_istekleri i
    join public.profiller p on p.id = i.kisi_id and p.durum in ('aktif','beklemede')
    join public.kurumlar k on k.id = i.kurum_id
   where i.durum = 'beklemede' and public.kurum_istek_yetkim(p.id)
   order by i.olusturma
$$;

create or replace function public.kurum_istek_sayi() returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.kurum_istekleri_bekleyen() b where b.hesap = 'aktif'
$$;

create or replace function public.kurum_istek_karar(p_istek uuid, p_onay boolean) returns void
language plpgsql security definer set search_path = public as $$
declare i public.kurum_istekleri;
begin
  select * into i from public.kurum_istekleri where id = p_istek for update;
  -- Yetkisi olmayana isteğin varlığı da söylenmez
  if i.id is null or not public.kurum_istek_yetkim(i.kisi_id) then
    raise exception 'İstek bulunamadı ya da karar yetkin yok' using errcode = '42501';
  end if;
  if i.durum <> 'beklemede' then raise exception 'Bu istek zaten karara bağlanmış'; end if;
  if coalesce(p_onay, false) then
    if not exists (select 1 from public.profiller where id = i.kisi_id and durum = 'aktif') then
      raise exception 'Önce öğretmenin hesabını onayla';
    end if;
    perform public.kurum_uyelik(i.kurum_id, i.kisi_id, 'ogretmen', true);
    delete from public.kurum_istekleri where id = i.id;
  else
    update public.kurum_istekleri set durum = 'reddedildi', karar_tarihi = now() where id = i.id;
    perform public.kayit_ekle('kurum_istegi_red', i.kisi_id::text, jsonb_build_object('kurum', i.kurum_id));
  end if;
end $$;

-- ---------------------------------------------------------------- Yetkiler
revoke all on function public.kurum_istek_kapat(), public.kurum_istek_yetkim(uuid), public.kurumlarim(), public.kurumlarimi_sec(uuid[]),
  public.kurum_istekleri_bekleyen(), public.kurum_istek_sayi(), public.kurum_istek_karar(uuid, boolean) from public, anon, authenticated;
grant execute on function public.kurumlarim(), public.kurumlarimi_sec(uuid[]), public.kurum_istekleri_bekleyen(),
  public.kurum_istek_sayi(), public.kurum_istek_karar(uuid, boolean) to authenticated;

commit;
