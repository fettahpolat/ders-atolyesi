-- 91 · İş takibinde kişi rehberi (docs/MIMARI.md 6.84). İki kez çalıştırılabilir, mevcut kayda dokunmaz. 82'den sonra.
--
-- Kişinin iş yürüttüğü insanların e-postası ve telefonu. Rehberi yalnız sahibi görür; koordinatör, zümre başkanı, tam yetkili başkasınınkini göremez.
-- İşe ad üzerinden bağlanır (isler.ilgili); ad değişince kişinin kendi listesindeki işlerde de değişir. Tabloya doğrudan erişim yok.

begin;

-- Aynı adın büyük küçük harf ve boşluk farkı yok sayılır (js/isler.js kucuk ile aynı kural)
create or replace function public.is_rehber_anahtar(p_ad text) returns text
language sql immutable set search_path = public as $$ select lower(translate(btrim(regexp_replace(p_ad, '\s+', ' ', 'g')), 'Iİ', 'ıi')) $$;

create table if not exists public.is_rehber (
  id        uuid primary key default gen_random_uuid(),
  sahip     uuid not null references public.profiller(id) on delete cascade,
  ad        text not null check (char_length(ad) between 2 and 80),
  gorev     text check (char_length(gorev) <= 80),
  eposta    text check (char_length(eposta) <= 160 and eposta ~ '^[^\s@<>"'',;:]+@[^\s@<>"'',;:]+\.[^\s@<>"'',;:.]{2,}$'),
  telefon   text check (telefon ~ '^[0-9+() -]{7,20}$' and char_length(regexp_replace(telefon, '\D', '', 'g')) >= 7),
  olusturma timestamptz not null default now(),
  guncelleme timestamptz not null default now(),
  check (eposta is not null or telefon is not null)
);
create unique index if not exists is_rehber_ad on public.is_rehber (sahip, public.is_rehber_anahtar(ad));

alter table public.is_rehber enable row level security;
revoke all on public.is_rehber from public, anon, authenticated;

create or replace function public.is_rehber_listesi() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'ad', r.ad, 'gorev', r.gorev, 'eposta', r.eposta, 'telefon', r.telefon) order by r.ad)
                     from public.is_rehber r where r.sahip = auth.uid()), '[]'::jsonb);
end $$;

create or replace function public.is_rehber_kaydet(p_id uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_eski text;
        v_ad text := btrim(regexp_replace(coalesce(p->>'ad', ''), '\s+', ' ', 'g')); v_gorev text := nullif(btrim(p->>'gorev'), '');
        v_eposta text := nullif(btrim(p->>'eposta'), ''); v_tel text := nullif(btrim(p->>'telefon'), '');
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  if char_length(v_ad) < 2 then raise exception 'Kişinin adını yaz.'; end if;
  if v_eposta is null and v_tel is null then raise exception 'E-posta ya da telefon yaz.'; end if;
  if p_id is null then
    if (select count(*) from public.is_rehber where sahip = auth.uid()) >= 500 then raise exception 'Rehberde en çok 500 kişi olabilir.'; end if;
    insert into public.is_rehber (sahip, ad, gorev, eposta, telefon) values (auth.uid(), v_ad, v_gorev, v_eposta, v_tel) returning id into v_id;
    return v_id;
  end if;
  select ad into v_eski from public.is_rehber where id = p_id and sahip = auth.uid() for update;
  if v_eski is null then raise exception 'Kişi bulunamadı.' using errcode = '42501'; end if;
  update public.is_rehber set ad = v_ad, gorev = v_gorev, eposta = v_eposta, telefon = v_tel, guncelleme = now() where id = p_id;
  if v_eski <> v_ad then
    update public.isler set ilgili = v_ad where tur = 'kendi' and alan = auth.uid() and public.is_rehber_anahtar(ilgili) = public.is_rehber_anahtar(v_eski);
  end if;
  return p_id;
exception
  when unique_violation then raise exception 'Bu adla bir kişi rehberinde zaten var.';
  when check_violation then
    if v_eposta is not null and v_eposta !~ '^[^\s@<>"'',;:]+@[^\s@<>"'',;:]+\.[^\s@<>"'',;:.]{2,}$' then raise exception 'E-posta adresi eksik ya da hatalı.'; end if;
    if v_tel is not null and (v_tel !~ '^[0-9+() -]{7,20}$' or char_length(regexp_replace(v_tel, '\D', '', 'g')) < 7) then raise exception 'Telefon numarası eksik ya da hatalı. Örnek: 0500 000 00 00'; end if;
    raise exception 'Bir alan çok uzun. Kısaltıp yeniden dene.';
end $$;

-- Yalnız iletişim bilgisi silinir; işlerdeki ad durur.
create or replace function public.is_rehber_sil(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.aktif_mi() then raise exception 'Hesabın aktif değil.' using errcode = '42501'; end if;
  delete from public.is_rehber where id = p_id and sahip = auth.uid();
  if not found then raise exception 'Kişi bulunamadı.' using errcode = '42501'; end if;
end $$;

revoke all on function public.is_rehber_anahtar(text), public.is_rehber_listesi(), public.is_rehber_kaydet(uuid, jsonb), public.is_rehber_sil(uuid) from public, anon, authenticated;
grant execute on function public.is_rehber_listesi(), public.is_rehber_kaydet(uuid, jsonb), public.is_rehber_sil(uuid) to authenticated;

commit;
