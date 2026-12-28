-- 81 · Veli girişi ve izinleri (docs/MIMARI.md 6.74). 80'den sonra. Tekrar çalıştırılabilir.
-- Veli, öğretmenin verdiği kendi koduyla girer (öğrencinin PIN'iyle girilmez), bilgilendirmeyi okur, her izne ayrı "evet" ya da "hayır" der.
-- Öğrenci dosyası Drive'a yalnız velisi izin verdiyse gider; izin geri alınırsa veritabanına döner.
-- Metin taslaktır: kurum onaylayıp [DOLDUR] yerleri tamamlanmadan yayınlanamaz, yayınlanmadan veli girişi açılmaz.
begin;

-- ================================================================ 1. TABLOLAR
create table if not exists public.veli_metinleri (
  surum       int primary key check (surum > 0),
  metin       jsonb not null,
  yayin       timestamptz,
  yayinlayan  uuid references public.profiller(id) on delete set null
);
create table if not exists public.veli_kodlari (
  ogrenci_id  uuid primary key references public.ogrenciler(id) on delete cascade,
  ozet        text not null unique,          -- kodun kendisi saklanmaz; mektup yazdırılırken bir kez görünür
  veren       uuid references public.profiller(id) on delete set null,
  olusturma   timestamptz not null default now()
);
create table if not exists public.veli_oturumlari (
  ozet        text primary key,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  bitis       timestamptz not null default now() + interval '2 hours'
);
-- Her kayıt yeni satırdır, eskisi değişmez: kim, neye, hangi metne, ne zaman dedi. Geçerli olan son satırdır.
create table if not exists public.veli_izinleri (
  id          bigint generated always as identity primary key,
  ogrenci_id  uuid not null references public.ogrenciler(id) on delete cascade,
  surum       int not null references public.veli_metinleri(surum),
  ad          text not null check (char_length(ad) between 3 and 80),
  yakinlik    text not null check (yakinlik in ('anne', 'baba', 'vasi')),
  izinler     jsonb not null,
  zaman       timestamptz not null default now()
);
create index if not exists veli_izinleri_son on public.veli_izinleri (ogrenci_id, id desc);
alter table public.veli_metinleri enable row level security;
alter table public.veli_kodlari enable row level security;
alter table public.veli_oturumlari enable row level security;
alter table public.veli_izinleri enable row level security;
revoke all on public.veli_metinleri, public.veli_kodlari, public.veli_oturumlari, public.veli_izinleri from public, anon, authenticated;

-- ================================================================ 2. METİN (sürüm 1, taslak)
insert into public.veli_metinleri (surum, metin) values (1, $m${
  "kurum_notu": [
    "Aydınlatma ve açık rıza ayrı alınır: sayfada önce bilgilendirme, sonra ayrı ayrı izinler vardır (Aydınlatma Tebliği m. 5/1-f).",
    "Hukuki sebep açıkça yazılmalıdır; genel ifade yetmez (Aydınlatma Tebliği m. 5/1-g ve h).",
    "Velinin izni, belediyenin öğrenci bilgilerini düzenli olarak yurt dışında saklaması için tek başına dayanak olmaz: açık rıza yalnız arızi aktarımda geçerlidir (Kanun m. 9/6) ve kamu kurumlarının kamu hukukuna tabi faaliyetlerinde uygulanmaz (m. 9/7). Standart sözleşme (m. 9/4-c, imzadan sonra beş iş günü içinde Kuruma bildirim) ya da maddedeki başka bir güvence gerekir. Bu yalnız Google Drive için değil, sitenin veritabanı için de geçerlidir.",
    "Drive sorusu bu dayanağın yerine geçmez; dayanak sağlandıktan sonra veliye bırakılan ek bir tercihtir."
  ],
  "sorumlu": "[DOLDUR: kurumun tam adı, adresi ve başvuru e-postası]",
  "bolumler": [
    {"b": "Ders Atölyesi nedir?", "p": "Ders Atölyesi, çocuğunuzun kursta kullandığı ders sitesidir. Çocuğunuz burada ders sayfalarını açar, ödevini ve projesini yükler, öğretmenine yazar."},
    {"b": "Hangi bilgiler tutulur?", "p": "Bilgiler, öğretmenin siteye girdiği kayıtlardan ve çocuğunuzun siteyi kullanmasından otomatik yollarla toplanır: çocuğunuzun adı soyadı, doğum tarihi, sınıfı, sizin telefon numaranız, derse katılımı, sınav ve ödev sonuçları, yüklediği projeler, öğretmeniyle ve sınıf arkadaşlarıyla yazışmaları, sesli mesajları ve yüklediyse profil fotoğrafı."},
    {"b": "Ne için kullanılır?", "p": "Dersi yürütmek, çocuğunuzun ilerlemesini izlemek ve size bilgi vermek için. Reklam için kullanılmaz, satılmaz."},
    {"b": "Hukuki dayanağı nedir?", "p": "[DOLDUR: 6698 sayılı Kanun 5. maddedeki hangi şarta dayanıldığı]"},
    {"b": "Nerede durur, kimlere aktarılır?", "p": "Site; veritabanı için Supabase, dosya iletimi için Cloudflare, izin verirseniz dosya saklamak için Google Drive hizmetini kullanır. Bu hizmetlerin sunucuları yurt dışındadır. [DOLDUR: 6698 sayılı Kanun 9. maddeye göre yurt dışına aktarımın dayanağı]"},
    {"b": "Kimler görür?", "p": "Çocuğunuzun öğretmeni ve kurumun yetkili yöneticileri kendi görevleri kadarını görür. Öğretmenle yazışmayı yöneticiler göremez. Arkadaşlar arası mesajları zümre başkanı denetleyebilir."},
    {"b": "Ne kadar saklanır?", "p": "Arkadaşlar arası sesli mesajlar 30 gün sonra silinir. Öteki bilgiler için: [DOLDUR: saklama süresi]"},
    {"b": "Haklarınız", "p": "Kanunun 11. maddesine göre: çocuğunuzun bilgilerinin işlenip işlenmediğini, ne amaçla işlendiğini ve amacına uygun kullanılıp kullanılmadığını öğrenebilir; yurt içinde ve yurt dışında kimlere aktarıldığını sorabilir; yanlışsa düzeltilmesini, gerekmiyorsa silinmesini ve bunun aktarılan kişilere bildirilmesini isteyebilir; yalnız otomatik sistemlerin ürettiği aleyhte bir sonuca itiraz edebilir; zarara uğrarsanız giderilmesini isteyebilirsiniz. Başvurunuzu yukarıdaki adrese yazın; en geç 30 gün içinde yanıtlanır."}
  ],
  "izinler": [
    {"kod": "drive", "ad": "Dosyaların Google Drive'da saklanması", "p": "Çocuğumun projeleri, mesaj ekleri ve sesli mesajları şifrelenerek, yurt dışındaki Google Drive'da saklanabilir.", "hayir": "Hayır derseniz dosyalar sitenin veritabanında kalır. Çocuğunuz hepsini aynı şekilde kullanır."},
    {"kod": "foto", "ad": "Profil fotoğrafı", "p": "Çocuğum siteye kendi profil fotoğrafını yükleyebilir. Fotoğrafı yalnız kendisi ve öğretmeni görür.", "hayir": "Hayır derseniz yüklenmiş fotoğraf silinir, yerine adının baş harfleri görünür."},
    {"kod": "ses", "ad": "Arkadaşlarına sesli mesaj", "p": "Çocuğum sınıf arkadaşlarına en çok 60 saniyelik sesli mesaj gönderebilir. Kayıtlar 30 gün sonra silinir.", "hayir": "Hayır derseniz yeni sesli mesaj gönderemez, yazılı mesaj göndermeye devam eder."}
  ]
}$m$::jsonb)
on conflict (surum) do update set metin = excluded.metin where veli_metinleri.yayin is null;

create or replace function public.veli_surum() returns int
language sql stable security definer set search_path = public as $$ select max(surum) from public.veli_metinleri where yayin is not null $$;

-- Geliştirici: taslağı gör, yayınla. Yayınlanan metin değişmez; değişiklik yeni sürümdür.
create or replace function public.veli_metni() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu bilgi için yetkin yok.' using errcode = '42501'; end if;
  return (select jsonb_build_object('surum', surum, 'metin', metin, 'yayin', yayin, 'eksik', (select count(*) from regexp_matches(metin::text, '\[DOLDUR', 'g')))
    from public.veli_metinleri order by surum desc limit 1);
end $$;
create or replace function public.veli_metin_yayinla(p_surum int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.yetkim('gelistirici') or public.tam_yetkili()) then raise exception 'Bu işlem için yetkin yok.' using errcode = '42501'; end if;
  if exists (select 1 from public.veli_metinleri where surum = p_surum and metin::text like '%[DOLDUR%') then raise exception 'Metinde doldurulacak yerler var. Tamamlanmadan yayınlanamaz.'; end if;
  update public.veli_metinleri set yayin = now(), yayinlayan = auth.uid() where surum = p_surum and yayin is null;
  if not found then raise exception 'Bu sürüm yok ya da zaten yayında.'; end if;
  perform public.kayit_ekle('veli_metin_yayinla', p_surum::text, null);
end $$;

-- ================================================================ 3. İZİN SORGUSU (true, false ya da hiç yanıt yoksa null)
create or replace function public.veli_izni(p_ogrenci uuid, p_kod text) returns boolean
language sql stable security definer set search_path = public as $$
  select (izinler ->> p_kod)::boolean from public.veli_izinleri where ogrenci_id = p_ogrenci order by id desc limit 1
$$;
-- Ortak projede iki öğrencinin de velisi izin vermiş olmalı
create or replace function public.drive_izinli(p_tur text, p_kayit uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(case p_tur
    when 'proje' then (select public.veli_izni(p.ogrenci_id, 'drive') and not exists (select 1 from public.proje_ortaklari o
                        where o.proje_id = p.id and o.durum <> 'reddedildi' and public.veli_izni(o.ogrenci_id, 'drive') is not true) from public.ogrenci_projeleri p where p.id = p_kayit)
    when 'mesaj' then (select public.veli_izni(m.ogrenci_id, 'drive') from public.mesajlar m where m.id = p_kayit)
    when 'ses'   then (select public.veli_izni(a.gonderen_id, 'drive') from public.arkadas_mesajlar a where a.id = p_kayit) end, false)
$$;

create or replace function public.veli_engeli() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'ogrenci_foto' then
    if public.veli_izni(new.ogrenci_id, 'foto') = false then raise exception 'Velin profil fotoğrafına izin vermemiş.'; end if;
  elsif public.veli_izni((select gonderen_id from public.arkadas_mesajlar where id = new.mesaj_id), 'ses') = false then
    raise exception 'Velin sesli mesaja izin vermemiş. Yazılı mesaj gönderebilirsin.';
  end if;
  return new;
end $$;
drop trigger if exists veli_engel on public.ogrenci_foto;
create trigger veli_engel before insert or update on public.ogrenci_foto for each row execute function public.veli_engeli();
drop trigger if exists veli_engel on public.arkadas_ses;
create trigger veli_engel before insert on public.arkadas_ses for each row execute function public.veli_engeli();

-- ================================================================ 4. ÖĞRETMEN: kod üret, durumu gör
create or replace function public.veli_kodu_uret(p_idler uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_b bytea; v_kod text; v jsonb := '[]'::jsonb;
begin
  if public.veli_surum() is null then raise exception 'Veli formu henüz yayında değil.'; end if;
  if coalesce(cardinality(p_idler), 0) not between 1 and 60 then raise exception 'En çok 60 öğrenci seçilebilir.'; end if;
  foreach v_id in array p_idler loop
    if not exists (select 1 from public.ogrenciler g where g.id = v_id and g.aktif and public.subede_yetkim('sinif_yonet', g.sube_id)) then -- yalnız şubenin öğretmeni; kodu alan veli yerine yanıt verebilir
      raise exception 'Bu öğrenci için kod veremezsin.' using errcode = '42501';
    end if;
    v_b := substr(uuid_send(gen_random_uuid()), 1, 6) || substr(uuid_send(gen_random_uuid()), 1, 6); -- uuid'nin yalnız ilk 6 baytı tümüyle rastgeledir
    select string_agg(substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', (get_byte(v_b, i) & 31) + 1, 1), '') into v_kod from generate_series(0, 9) i;
    insert into public.veli_kodlari (ogrenci_id, ozet, veren) values (v_id, encode(sha256(convert_to(v_kod, 'utf8')), 'hex'), auth.uid())
    on conflict (ogrenci_id) do update set ozet = excluded.ozet, veren = excluded.veren, olusturma = now();
    delete from public.veli_oturumlari where ogrenci_id = v_id;
    v := v || jsonb_build_object('id', v_id, 'kod', substr(v_kod, 1, 5) || '-' || substr(v_kod, 6));
  end loop;
  perform public.kayit_ekle('veli_kodu', null, jsonb_build_object('adet', cardinality(p_idler)));
  return v;
end $$;
create or replace function public.ogt_veli_durum(p_sube uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.subeyi_gorur_mu(p_sube) then raise exception 'Bu şubeyi göremezsin.' using errcode = '42501'; end if;
  return jsonb_build_object('yayinda', public.veli_surum() is not null, 'yazar', public.subede_yetkim('sinif_yonet', p_sube), 'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id,
      'kod', exists (select 1 from public.veli_kodlari k where k.ogrenci_id = g.id), 'zaman', z.zaman, 'izinler', z.izinler))
    from public.ogrenciler g left join lateral (select zaman, izinler from public.veli_izinleri where ogrenci_id = g.id order by id desc limit 1) z on true
    where g.sube_id = p_sube and g.aktif), '[]'::jsonb));
end $$;

-- ================================================================ 5. VELİ (girişsiz çağrılır; kod ya da oturum jetonu ister)
create or replace function public.veli_token_bul(p_token text) returns uuid
language sql stable security definer set search_path = public as $$
  select o.ogrenci_id from public.veli_oturumlari o join public.ogrenciler g on g.id = o.ogrenci_id
   where o.ozet = encode(sha256(convert_to(p_token, 'utf8')), 'hex') and o.bitis > now() and g.aktif
$$;
create or replace function public.veli_giris(p_kod text) returns text
language plpgsql security definer set search_path = public as $$
declare v_ogr uuid; v_t text;
begin
  if public.veli_surum() is null then raise exception 'Veli formu henüz açılmadı.'; end if;
  select k.ogrenci_id into v_ogr from public.veli_kodlari k join public.ogrenciler g on g.id = k.ogrenci_id
   where g.aktif and k.ozet = encode(sha256(convert_to(regexp_replace(upper(coalesce(p_kod, '')), '[^A-Z0-9]', '', 'g'), 'utf8')), 'hex');
  if v_ogr is null then raise exception 'Kod tanınmadı. Mektuptaki 10 harf ve rakamı kontrol edin; olmazsa öğretmenden yeni mektup isteyin.'; end if;
  delete from public.veli_oturumlari where bitis <= now();
  v_t := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.veli_oturumlari (ozet, ogrenci_id) values (encode(sha256(convert_to(v_t, 'utf8')), 'hex'), v_ogr);
  return v_t;
end $$;
create or replace function public.veli_form(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.veli_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Süre doldu. Kodla yeniden girin.' using errcode = '28000'; end if;
  return (select jsonb_build_object('ogrenci', coalesce(nullif(btrim(g.ad_soyad), ''), g.gorunen_ad, g.etiket), 'sube', s.ad, 'surum', m.surum, 'metin', m.metin - 'kurum_notu',
      'son', (select jsonb_build_object('ad', z.ad, 'yakinlik', z.yakinlik, 'izinler', z.izinler, 'zaman', z.zaman, 'surum', z.surum) from public.veli_izinleri z where z.ogrenci_id = g.id order by z.id desc limit 1))
    from public.ogrenciler g join public.subeler s on s.id = g.sube_id join public.veli_metinleri m on m.surum = public.veli_surum() where g.id = v_ogr);
end $$;
create or replace function public.veli_kaydet(p_token text, p_surum int, p_ad text, p_yakinlik text, p_izinler jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.veli_token_bul(p_token); v_ad text := regexp_replace(btrim(coalesce(p_ad, '')), '\s+', ' ', 'g'); v_temiz jsonb := '{}'::jsonb; v_kod text;
begin
  if v_ogr is null then raise exception 'Süre doldu. Kodla yeniden girin.' using errcode = '28000'; end if;
  if p_surum is distinct from public.veli_surum() then raise exception 'Metin yenilendi. Sayfayı yenileyip yeni metni okuyun.'; end if;
  if char_length(v_ad) not between 3 and 80 then raise exception 'Adınızı ve soyadınızı yazın.'; end if;
  if p_yakinlik is null or p_yakinlik not in ('anne', 'baba', 'vasi') then raise exception 'Yakınlığınızı seçin.'; end if;
  for v_kod in select x ->> 'kod' from public.veli_metinleri m, jsonb_array_elements(m.metin -> 'izinler') x where m.surum = p_surum loop
    if jsonb_typeof(p_izinler -> v_kod) is distinct from 'boolean' then raise exception 'Her soruya evet ya da hayır deyin.'; end if;
    v_temiz := v_temiz || jsonb_build_object(v_kod, p_izinler -> v_kod);
  end loop;
  if (select count(*) from public.veli_izinleri where ogrenci_id = v_ogr and zaman > now() - interval '1 day') >= 20 then raise exception 'Bugün çok fazla değişiklik yapıldı. Yarın yeniden deneyin.'; end if;
  insert into public.veli_izinleri (ogrenci_id, surum, ad, yakinlik, izinler) values (v_ogr, p_surum, v_ad, p_yakinlik, v_temiz);
  if v_temiz -> 'foto' = 'false'::jsonb then delete from public.ogrenci_foto where ogrenci_id = v_ogr; end if;
  return public.veli_form(p_token);
end $$;
create or replace function public.veli_cikis(p_token text) returns void
language sql security definer set search_path = public as $$
  delete from public.veli_oturumlari where ozet = encode(sha256(convert_to(p_token, 'utf8')), 'hex')
$$;

-- ================================================================ 6. KURYE: yalnız izinliyi taşı, izni kalmayanı geri getir (80'deki işlevin yenisi)
create or replace function public.kurye_isler(p_anahtar text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_acik boolean; v_tasi jsonb;
begin
  perform public.kurye_denetle(p_anahtar);
  select acik into v_acik from public.dosya_ayar where tek;
  if v_acik then
    select jsonb_agg(jsonb_build_object('tur', x.tur, 'kayit', x.kayit, 'boyut', x.boyut)) into v_tasi from (
      select * from (
        select 'proje' as tur, d.proje_id as kayit, octet_length(d.icerik_b64) as boyut from public.ogrenci_proje_dosya d
          join public.ogrenci_projeleri p on p.id = d.proje_id where d.icerik_b64 is not null and p.guncelleme < now() - interval '1 day'
        union all
        select 'mesaj', d.mesaj_id, octet_length(d.icerik_b64) from public.mesaj_dosya d
          join public.mesajlar m on m.id = d.mesaj_id where d.icerik_b64 is not null and m.olusturma < now() - interval '1 day'
        union all
        select 'ses', s.mesaj_id, octet_length(s.icerik_b64) from public.arkadas_ses s
         where s.icerik_b64 is not null and s.olusturma < now() - interval '1 day' and s.olusturma > now() - interval '29 days'
      ) b where boyut > 0 and public.drive_izinli(b.tur, b.kayit) order by random() limit 8) x;
  end if;
  return jsonb_build_object('tasi', coalesce(v_tasi, '[]'::jsonb),
    'geri', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'drive_id', drive_id, 'imza', imza, 'boyut', boyut)) from
      (select * from public.gizli_dosyalar where not public.drive_izinli(tur, kayit) order by random() limit 4) g), '[]'::jsonb),
    'sil', coalesce((select jsonb_agg(drive_id) from (select drive_id from public.dosya_cop order by random() limit 10) c), '[]'::jsonb));
end $$;
create or replace function public.kurye_geri(p_anahtar text, p_id uuid, p_icerik text) returns void
language plpgsql security definer set search_path = public as $$
declare g public.gizli_dosyalar;
begin
  perform public.kurye_denetle(p_anahtar);
  if coalesce(p_icerik, '') = '' then raise exception 'İçerik boş.'; end if;
  select * into g from public.gizli_dosyalar where id = p_id for update;
  if g.id is null then return; end if;
  if g.tur = 'proje' then update public.ogrenci_proje_dosya set icerik_b64 = p_icerik where proje_id = g.kayit and icerik_b64 is null;
  elsif g.tur = 'mesaj' then update public.mesaj_dosya set icerik_b64 = p_icerik where mesaj_id = g.kayit and icerik_b64 is null;
  else update public.arkadas_ses set icerik_b64 = p_icerik where mesaj_id = g.kayit and icerik_b64 is null; end if;
  delete from public.gizli_dosyalar where id = p_id; -- projede 80'in tetikleyicisi zaten silmiştir
  insert into public.dosya_cop (drive_id) values (g.drive_id) on conflict do nothing;
end $$;

revoke all on function public.veli_surum(), public.veli_metni(), public.veli_metin_yayinla(int), public.veli_izni(uuid, text), public.drive_izinli(text, uuid), public.veli_engeli(),
  public.veli_kodu_uret(uuid[]), public.ogt_veli_durum(uuid), public.veli_token_bul(text), public.veli_giris(text), public.veli_form(text),
  public.veli_kaydet(text, int, text, text, jsonb), public.veli_cikis(text), public.kurye_isler(text), public.kurye_geri(text, uuid, text) from public, anon, authenticated;
grant execute on function public.veli_giris(text), public.veli_form(text), public.veli_kaydet(text, int, text, text, jsonb), public.veli_cikis(text) to anon, authenticated;
grant execute on function public.kurye_isler(text), public.kurye_geri(text, uuid, text) to anon;
grant execute on function public.veli_metni(), public.veli_metin_yayinla(int), public.veli_kodu_uret(uuid[]), public.ogt_veli_durum(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;
