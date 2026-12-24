-- Ders Atölyesi · 47: Açık oturumu kapatma, sesli mesaj, sesli arama, gelişmiş küfür filtresi, sohbet yasağı (docs/MIMARI.md 6.33)
-- Fettah'ın isteği (2026-12-24): "oturumu açık kalan öğrencilere kapatmayı da ekle öğretmen paneline; sohbete sesli konuşma, sesli arama
-- ve gelişmiş filtreleme koy, kimse kimseye küfür atmasın; banlama koy, açma ve aktifleşme öğretmen kontrol edebilsin".
--   * Şube başına sohbet ayarı: yazı açık, SESLİ MESAJ VE ARAMA KAPALI başlar; şubenin öğretmeni açar, kapatır.
--     (Ses kayıttan ve konuşmadan süzülemez; bu yüzden öğretmen açmadan çalışmaz.)
--   * Sohbet yasağı: öğretmen koyar, kaldırır; 24 saatte N kez filtreye takılan öğrenci 24 saat kendiliğinden yasaklanır (N ayarlanır, 0 kapalı).
--     Yasak yalnız arkadaş sohbetini kapatır; öğrenci öğretmenine her zaman yazar.
--   * Arama iki tarayıcı arasında doğrudan kurulur, KAYDEDİLMEZ; veritabanında yalnız kim, kiminle, ne zaman, kaç saniye durur.
--   * Arkadaşa giden ses kaydı 30 gün sonra silinir. Gizlilik (29) aynen: arkadaş mesajlarını zümre başkanı görür; öğretmen
--     yalnız öğrencinin "Öğretmenime bildir" dediği mesajı görür.
-- Mevcut satırlar değişmez. Tekrar çalıştırılabilir. 14, 24 ya da 29 yeniden çalışırsa ardından bu da çalışmalı.

begin;

-- ================================================================ 1. TABLOLAR (yalnız işlevlerle okunur, yazılır)
create table if not exists public.sohbet_ayar (
  sube_id    uuid primary key references public.subeler(id) on delete cascade,
  yazi       boolean not null default true,
  ses        boolean not null default false,
  arama      boolean not null default false,
  oto_yasak  smallint not null default 3 check (oto_yasak between 0 and 20),
  ek_sozler  text[] not null default '{}' check (cardinality(ek_sozler) <= 100),
  guncelleme timestamptz not null default now()
);
create table if not exists public.sohbet_yasaklari (
  id         uuid primary key default gen_random_uuid(),
  ogrenci_id uuid not null references public.ogrenciler(id) on delete cascade,
  bitis      timestamptz,                                              -- null: öğretmen açana kadar
  neden      text check (char_length(neden) <= 200),
  koyan      uuid references public.profiller(id) on delete set null,  -- null ve oto: filtre koydu
  oto        boolean not null default false,
  olusturma  timestamptz not null default now(),
  kaldirildi timestamptz
);
create index if not exists sohbet_yasaklari_ogr_idx on public.sohbet_yasaklari (ogrenci_id, olusturma);
alter table public.arkadas_mesajlar add column if not exists ses_sn smallint;
alter table public.arkadas_mesajlar add column if not exists sikayet timestamptz;
create table if not exists public.arkadas_ses (
  mesaj_id   uuid primary key references public.arkadas_mesajlar(id) on delete cascade,
  tur        text not null,
  icerik_b64 text not null,
  olusturma  timestamptz not null default now()
);
create index if not exists arkadas_ses_zaman_idx on public.arkadas_ses (olusturma);
create table if not exists public.sesli_aramalar (
  id        uuid primary key default gen_random_uuid(),
  sube_id   uuid not null references public.subeler(id) on delete cascade,
  arayan_id uuid not null references public.ogrenciler(id) on delete cascade,
  aranan_id uuid not null references public.ogrenciler(id) on delete cascade,
  durum     text not null default 'caliyor' check (durum in ('caliyor', 'suruyor', 'bitti', 'reddedildi', 'cevapsiz')),
  teklif    text, cevap text,                                          -- bağlantı bilgisi; arama bitince silinir
  neden     text,
  olusturma timestamptz not null default now(),
  basladi   timestamptz,
  bitti     timestamptz,
  nabiz_a   timestamptz not null default now(),
  nabiz_b   timestamptz not null default now(),
  check (arayan_id <> aranan_id)
);
create index if not exists sesli_aramalar_arayan_idx on public.sesli_aramalar (arayan_id, olusturma);
create index if not exists sesli_aramalar_aranan_idx on public.sesli_aramalar (aranan_id, olusturma);
create index if not exists sesli_aramalar_sube_idx on public.sesli_aramalar (sube_id, olusturma);
do $$ declare t text; begin
  foreach t in array array['sohbet_ayar', 'sohbet_yasaklari', 'arkadas_ses', 'sesli_aramalar'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- ================================================================ 2. KURALLAR
create or replace function public.sohbet_yoneticisi_mi(p_sube uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_sube is not null and public.aktif_mi() and (public.arkadas_denetcisi_mi(p_sube)
    or exists (select 1 from public.subeler s where s.id = p_sube and s.ogretmen_id = auth.uid()))
$$;

create or replace function public.sohbet_yasagi(p_ogr uuid)
returns public.sohbet_yasaklari language sql stable security definer set search_path = public as $$
  select y from public.sohbet_yasaklari y
   where y.ogrenci_id = p_ogr and y.kaldirildi is null and (y.bitis is null or y.bitis > now())
   order by y.bitis desc nulls first limit 1
$$;

-- p_tur: yazi, ses, arama. Dönüş: null (serbest) ya da öğrenciye gösterilecek neden
create or replace function public.sohbet_engeli(p_ogr uuid, p_tur text)
returns text language plpgsql stable security definer set search_path = public as $$
declare v_y public.sohbet_yasaklari := public.sohbet_yasagi(p_ogr); v_a public.sohbet_ayar;
begin
  if v_y.id is not null then
    return 'Arkadaş sohbetin kapatıldı' || case when v_y.bitis is null then '; öğretmenin açınca yeniden yazabilirsin.'
      else '. ' || to_char(v_y.bitis at time zone 'Europe/Istanbul', 'DD.MM HH24:MI') || ' itibarıyla kendiliğinden açılır; öğretmenin daha önce de açabilir.' end;
  end if;
  select a.* into v_a from public.sohbet_ayar a join public.ogrenciler g on g.sube_id = a.sube_id where g.id = p_ogr;
  if p_tur = 'yazi' and not coalesce(v_a.yazi, true) then return 'Öğretmenin arkadaş sohbetini şu an kapattı.'; end if;
  if p_tur = 'ses' and not (coalesce(v_a.ses, false) and coalesce(v_a.yazi, true)) then return 'Sesli mesaj bu sınıfta kapalı.'; end if;
  if p_tur = 'arama' and not (coalesce(v_a.arama, false) and coalesce(v_a.yazi, true)) then return 'Sesli arama bu sınıfta kapalı.'; end if;
  return null;
end $$;

-- Öğretmenin şubeye eklediği sözler (tam söz ya da birkaç sözlük kalıp olarak aranır)
create or replace function public.sube_ek_soz(p_ogr uuid, p_metin text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.ogrenciler g join public.sohbet_ayar a on a.sube_id = g.sube_id, unnest(a.ek_sozler) e
     where g.id = p_ogr and btrim(public.metin_sade(e)) <> ''
       and position(' ' || btrim(public.metin_sade(e)) || ' ' in ' ' || btrim(public.metin_sade(p_metin)) || ' ') > 0)
$$;

-- Kaba sözden 24 saatte sınıra ulaşan öğrenciye 24 saat yasak. Öğretmen yasağı kaldırırsa sayaç o andan başlar.
create or replace function public.sohbet_oto_yasak(p_ogr uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_sinir int; v_n int;
begin
  select coalesce((select a.oto_yasak from public.sohbet_ayar a where a.sube_id = g.sube_id), 3) into v_sinir from public.ogrenciler g where g.id = p_ogr;
  if coalesce(v_sinir, 0) = 0 then return false; end if;
  select count(*) into v_n from public.mesaj_engelleri e
   where e.ogrenci_id = p_ogr and e.kanal = 'arkadas' and e.neden like '%uygun olmayan bir söz%'
     and e.olusturma > greatest(now() - interval '24 hours', coalesce((select max(coalesce(y.kaldirildi, y.bitis)) from public.sohbet_yasaklari y where y.ogrenci_id = p_ogr), '-infinity'));
  if v_n < v_sinir then return false; end if;
  insert into public.sohbet_yasaklari (ogrenci_id, bitis, neden, oto) values (p_ogr, now() + interval '24 hours', 'Filtre: ' || v_n || ' kez kaba söz denedi', true);
  update public.sesli_aramalar set durum = 'bitti', bitti = now(), neden = 'Sohbet kapatıldı.', teklif = null, cevap = null
   where durum in ('caliyor', 'suruyor') and p_ogr in (arayan_id, aranan_id);
  return true;
end $$;

-- ================================================================ 3. FİLTRE (29'daki gövde, genişletilmiş liste)
-- metin_sade (29) ile aynı sonuç, hızlı: harf tekrarı geri başvuruyla (\1+) aranınca 2000 harflik boşluksuz yazı 7 saniye sürüyordu.
create or replace function public.metin_sade(p text)
returns text language plpgsql immutable set search_path = public as $$
declare v text; h text;
begin
  v := translate(lower(replace(replace(left(coalesce(p, ''), 2000), 'İ', 'i'), 'I', 'ı')), 'çğıöşüâîû013457@$€!|', 'cgiosuaiuoieastaseii');
  v := regexp_replace(regexp_replace(v, '[^a-z\s]', '', 'g'), '\s+', ' ', 'g');
  v := regexp_replace(v, '\m([a-z]) (?=[a-z]\M)', '\1', 'g');
  foreach h in array regexp_split_to_array('abcdefghijklmnopqrstuvwxyz', '') loop
    if position(h || h in v) > 0 then v := regexp_replace(v, h || '{2,}', h, 'g'); end if;
  end loop;
  return v;
end $$;

create or replace function public.metin_uygunsuz(p text)
returns text language plpgsql immutable set search_path = public as $$
declare
  h text := lower(replace(replace(coalesce(p, ''), 'İ', 'i'), 'I', 'ı'));
  -- Söz sonundaki ünlem harfe çevrilmesin ("amk!" → "amki" olup kaçıyordu)
  v text := public.metin_sade(regexp_replace(coalesce(p, ''), '[!|]+(?=\s|$)', '', 'g'));
  v_bitisik text := replace(v, ' ', '');
  t text;
  tam text[] := array['sik','sikik','sikim','sikis','siker','sikerim','sikeyim','sikiyim','sikecem','sikicem','siktir',
    'amk','aq','amq','mk','amina','amini','amcik','pic','got','gotu','gote','gotun','gotune','gotveren','oc','pust',
    'gavat','lavuk','yarak','tasak','ibne','kahpe','dangalak','salak','aptal','ahmak','embesil','beyinsiz','serefsiz',
    'haysiyetsiz','yavsak','kaltak','surtuk','fahise','orospu','dalama','angut','pezevenk','gerizekali',
    'fuck','fck','shit','bitch','ashole','dick',
    -- 47
    'sktir','siktr','sktr','skm','skerim','skeyim','sikdir','hasiktir','haskter','hastir','siktigimin','amcigi','amcigini','aminakoyim','aminako','amkoyim',
    'anani','avradini','piclik','picler','picsin','pickurusu','gotos','gotlek','bok','boktan','bokye','osuruk','sictim','sicayim','kancik','kevase','gerzek',
    'mankafa','ucube','malsin','ezik','eziksin','fuk','porno','seks','motherfucker','wtf','stfu','niga','niger','idiot','stupid'];
  kok text := '^(siktir|sikey|siker|orosp|orspu|ibne|pezev|kahpe|kahbe|serefsiz|salak|aptal|gerizek|dangalak|yavsak|kaltak|surtuk|fahise|amcik|aminak|yarak|gotver|gotlek|haysiyetsiz|embesil|beyinsiz|dalama|angut|fuck|bitch|pust|gavat|lavuk|hasikt|oruspu|orosbu|gerzek|kancik|geberti|pezo|tasak|porno|sikdir|amina[kgs])';
  bitisik text := '(aminakoy|aminakoya|ananisik|ananizisik|orospucoc|gerizekali|siktirgit|sikerim|sikeyim|ananiskm|ananisk|bacinisik|sulalenisik|agziniburnunu|agzinasic|kafanasic|bokye[a-z]|itoglu|esekoglu|esoglu|picoglu|oglum?amk)';
begin
  -- Harfi gizlenmiş yazım: s*k, a*k, s**tir, p*ç, o*ospu (asıl metinde aranır; "5*k" gibi hesaplara takılmaz)
  if h ~ '(^|[^a-zçğıöşü0-9])(s[*#]+k(t|er|ey|im|$|[^a-zçğıöşü0-9])|s[*#]+t[iı]r|a[*#]+k($|[^a-zçğıöşü0-9])|am[*#]+($|[^a-zçğıöşü0-9])|p[*#]+ç($|[^a-zçğıöşü0-9])|or?[*#]+(r|s)?[a-z*#]*spu|f[*#]+ck|[iı]b[*#]+e)' then
    return 'gizli yazım';
  end if;
  if v = '' then return null; end if;
  foreach t in array regexp_split_to_array(v, ' ') loop
    if t = any(tam) or t ~ kok then return t; end if;
  end loop;
  if v ~ '\mmal ?(misin|misiniz|herif)\M' then return 'mal misin'; end if;
  if v_bitisik ~ bitisik then return substring(v_bitisik from bitisik); end if;
  return null;
end $$;

-- 29'daki gövde; tek fark en çok 2000 harfe bakması
create or replace function public.ogr_mesaj_denetle(p_metin text, p_arkadas boolean default false)
returns text language plpgsql immutable set search_path = public as $$
declare
  m text[];
  v_host text;
begin
  p_metin := left(p_metin, 2000);
  if p_metin is null or btrim(p_metin) = '' then return null; end if;
  if public.metin_uygunsuz(p_metin) is not null then
    return 'Mesajında uygun olmayan bir söz var. Lütfen kibar bir dille yaz.';
  end if;
  -- Bağlantılar: yalnız Scratch, Tinkercad ve sitemiz
  for m in select regexp_matches(lower(p_metin), '((https?://)?(www\.)?([a-z0-9-]+\.)+(com|net|org|edu|gov|tr|io|me|xyz|ly|gg|co|app|link|site|info|biz|ru|tk)(/[^\s]*)?)', 'g') loop
    v_host := regexp_replace(regexp_replace(m[1], '^https?://', ''), '/.*$', '');
    if not (v_host ~ '(^|\.)scratch\.mit\.edu$' or v_host ~ '(^|\.)tinkercad\.com$' or v_host ~ '(^|\.)github\.io$') then
      return 'Mesajda yalnız Scratch ve Tinkercad bağlantıları paylaşılabilir.';
    end if;
  end loop;
  if p_arkadas and regexp_replace(p_metin, '[\s().-]', '', 'g') ~ '(\+?90|0)?5[0-9]{9}' then
    return 'Telefon numarası gibi kişisel bilgiler arkadaşlarla paylaşılamaz.';
  end if;
  return null;
end $$;

create or replace function public.mesaj_dosya_denetle(p_ad text, p_b64 text)
returns text language plpgsql immutable set search_path = public as $$
declare
  v_ad text := lower(btrim(coalesce(p_ad, '')));
  v_uz text := lower(substring(coalesce(p_ad, '') from '\.([A-Za-z0-9]{1,5})$'));
  v bytea;
  v_bas bytea;
  v_tamam boolean := false;
begin
  if p_ad is null or p_b64 is null then return null; end if;
  if v_uz is null or v_uz not in ('pdf','png','jpg','jpeg','gif','webp','sb3','sb2','stl','txt','docx','pptx','xlsx','webm','ogg','m4a') then
    raise exception 'Bu dosya türü gönderilemez. PDF, resim (png/jpg), Scratch (.sb3), .stl, Word, PowerPoint ya da Excel gönderebilirsin.';
  end if;
  if char_length(p_b64) > 4200000 then
    raise exception 'Dosya çok büyük. En çok 3 MB gönderebilirsin.';
  end if;
  if v_ad ~ '\.(exe|bat|cmd|com|scr|pif|js|jse|vbs|vbe|wsf|msi|apk|jar|ps1|sh|html?|svg|hta|lnk|docm|xlsm|pptm|dll)(\.|$)' then
    raise exception 'Güvenlik nedeniyle bu dosya gönderilemez (adında çalıştırılabilir dosya uzantısı var).';
  end if;
  begin
    v := decode(p_b64, 'base64');
  exception when others then
    raise exception 'Dosya bozuk görünüyor. Yeniden seçip dene.';
  end;
  if length(v) < 4 then raise exception 'Dosya boş görünüyor.'; end if;
  v_bas := substring(v from 1 for 16);
  if substring(v_bas from 1 for 2) = '\x4d5a'::bytea or substring(v_bas from 1 for 4) = '\x7f454c46'::bytea then
    raise exception 'Güvenlik nedeniyle bu dosya gönderilemez (programa benziyor).';
  end if;
  v_tamam := case v_uz
    when 'png'  then substring(v_bas from 1 for 4) = '\x89504e47'::bytea
    when 'jpg'  then substring(v_bas from 1 for 3) = '\xffd8ff'::bytea
    when 'jpeg' then substring(v_bas from 1 for 3) = '\xffd8ff'::bytea
    when 'gif'  then substring(v_bas from 1 for 4) = '\x47494638'::bytea
    when 'webp' then substring(v_bas from 1 for 4) = '\x52494646'::bytea and substring(v_bas from 9 for 4) = '\x57454250'::bytea
    when 'pdf'  then position('\x25504446'::bytea in substring(v from 1 for 1024)) > 0
    when 'stl'  then substring(v_bas from 1 for 5) = convert_to('solid', 'UTF8') or length(v) >= 84
    when 'webm' then substring(v_bas from 1 for 4) = '\x1a45dfa3'::bytea
    when 'ogg'  then substring(v_bas from 1 for 4) = '\x4f676753'::bytea
    when 'm4a'  then substring(v_bas from 5 for 4) = '\x66747970'::bytea
    when 'txt'  then position('\x00'::bytea in substring(v from 1 for 8192)) = 0
    else substring(v_bas from 1 for 4) = '\x504b0304'::bytea   -- sb3, sb2, docx, pptx, xlsx: zip
  end;
  if not v_tamam then
    raise exception 'Dosyanın içi, adındaki türle (.%) uyuşmuyor. Güvenlik nedeniyle gönderilemez.', v_uz;
  end if;
  if v_uz in ('docx','pptx','xlsx') and position(convert_to('vbaProject.bin', 'UTF8') in v) > 0 then
    raise exception 'Makro içeren Office dosyaları gönderilemez.';
  end if;
  if v_uz in ('sb3','sb2') and position(convert_to('project.json', 'UTF8') in v) = 0 then
    raise exception 'Bu bir Scratch projesine benzemiyor.';
  end if;
  if v_uz = 'docx' and position(convert_to('word/', 'UTF8') in v) = 0
     or v_uz = 'pptx' and position(convert_to('ppt/', 'UTF8') in v) = 0
     or v_uz = 'xlsx' and position(convert_to('xl/', 'UTF8') in v) = 0 then
    raise exception 'Dosyanın içi, adındaki türle (.%) uyuşmuyor. Güvenlik nedeniyle gönderilemez.', v_uz;
  end if;
  if v_uz = 'pdf' and (position(convert_to('/JavaScript', 'UTF8') in v) > 0 or position(convert_to('/JS', 'UTF8') in v) > 0
                       or position(convert_to('/Launch', 'UTF8') in v) > 0 or position(convert_to('/EmbeddedFile', 'UTF8') in v) > 0) then
    raise exception 'Bu PDF içinde çalışan kod ya da gömülü dosya var. Güvenlik nedeniyle gönderilemez.';
  end if;
  return v_uz;
end $$;

-- ================================================================ 4. ARKADAŞ MESAJI: yasak, şube ayarı, ses, şikâyet
create or replace function public.arkadas_mesaj_satiri(m public.arkadas_mesajlar, p_ben uuid)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('id', m.id, 'benden', m.gonderen_id = p_ben, 'metin', m.metin,
    'okundu', m.okundu, 'zaman', m.olusturma, 'ses_sn', m.ses_sn, 'sikayet', m.sikayet is not null and m.alici_id = p_ben)
$$;

create or replace function public.ogr_arkadas_mesaj_gonder(p_token text, p_arkadas uuid, p_metin text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_ogr uuid := public.ogr_token_bul(p_token);
  v_metin text := nullif(btrim(coalesce(p_metin, '')), '');
  v_neden text;
  v_yasak text;
  v_m public.arkadas_mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarına yazabilirsin.'; end if;
  v_yasak := public.sohbet_engeli(v_ogr, 'yazi');
  if v_yasak is not null then return jsonb_build_object('engellendi', true, 'hata', v_yasak); end if;
  if v_metin is null then raise exception 'Boş mesaj gönderilemez.'; end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '1 day') >= 200 then
    raise exception 'Bugün yeterince mesaj gönderdin. Yarın devam edebilirsin.';
  end if;
  v_neden := public.ogr_mesaj_denetle(v_metin, true);
  if v_neden is null and public.sube_ek_soz(v_ogr, v_metin) then
    v_neden := 'Mesajında uygun olmayan bir söz var. Lütfen kibar bir dille yaz.';
  end if;
  if v_neden is not null then
    insert into public.mesaj_engelleri (sube_id, ogrenci_id, kanal, alici_id, neden, metin)
    select g.sube_id, v_ogr, 'arkadas', p_arkadas, v_neden, left(v_metin, 300) from public.ogrenciler g where g.id = v_ogr;
    if public.sohbet_oto_yasak(v_ogr) then
      v_neden := v_neden || ' ' || public.sohbet_engeli(v_ogr, 'yazi');
    end if;
    return jsonb_build_object('engellendi', true, 'hata', v_neden);
  end if;
  insert into public.arkadas_mesajlar (sube_id, gonderen_id, alici_id, metin)
  select g.sube_id, v_ogr, p_arkadas, left(v_metin, 1000) from public.ogrenciler g where g.id = v_ogr
  returning * into v_m;
  return public.arkadas_mesaj_satiri(v_m, v_ogr);
end $$;

create or replace function public.ogr_arkadaslar(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  return jsonb_build_object(
    'acik', public.modul_acik('arkadas_mesaj') and public.sohbet_engeli(v_ogr, 'yazi') is null,
    'neden', public.sohbet_engeli(v_ogr, 'yazi'),
    'ses', public.modul_acik('arkadas_mesaj') and public.sohbet_engeli(v_ogr, 'ses') is null,
    'arama', public.modul_acik('arkadas_mesaj') and public.sohbet_engeli(v_ogr, 'arama') is null,
    'arkadaslar', coalesce((select jsonb_agg(x order by (x->>'son_zaman') desc nulls last, x->>'ad') from (
      select jsonb_build_object(
        'id', b.id, 'ad', public.ogrenci_adi(b), 'cevrimici', public.cevrimici_mi(b.id),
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

create or replace function public.ogr_arkadas_ses_gonder(p_token text, p_arkadas uuid, p_b64 text, p_tur text, p_sn integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_m public.arkadas_mesajlar; v_yasak text;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarına yazabilirsin.'; end if;
  v_yasak := public.sohbet_engeli(v_ogr, 'ses');
  if v_yasak is not null then return jsonb_build_object('engellendi', true, 'hata', v_yasak); end if;
  if p_sn is null or p_sn not between 1 and 61 then raise exception 'Sesli mesaj en çok 60 saniye olabilir.'; end if;
  if p_b64 is null or char_length(p_b64) > 1400000 then raise exception 'Ses kaydı çok büyük. Daha kısa kaydet.'; end if;
  if p_tur is null or p_tur not in ('webm', 'ogg', 'm4a') then raise exception 'Bu ses biçimi gönderilemez.'; end if;
  perform public.mesaj_dosya_denetle('ses.' || p_tur, p_b64);
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and olusturma > now() - interval '10 minutes') >= 20 then
    raise exception 'Çok hızlı mesaj gönderdin. Biraz bekleyip tekrar dene.';
  end if;
  if (select count(*) from public.arkadas_mesajlar where gonderen_id = v_ogr and ses_sn is not null and olusturma > now() - interval '1 day') >= 30 then
    raise exception 'Bugün en çok 30 sesli mesaj gönderebilirsin.';
  end if;
  delete from public.arkadas_ses where olusturma < now() - interval '30 days';
  insert into public.arkadas_mesajlar (sube_id, gonderen_id, alici_id, metin, ses_sn)
  select g.sube_id, v_ogr, p_arkadas, '🎤 Sesli mesaj', least(p_sn, 60) from public.ogrenciler g where g.id = v_ogr
  returning * into v_m;
  insert into public.arkadas_ses (mesaj_id, tur, icerik_b64) values (v_m.id, p_tur, p_b64);
  return public.arkadas_mesaj_satiri(v_m, v_ogr);
end $$;

create or replace function public.arkadas_ses_ver(p_mesaj uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v jsonb;
begin
  select jsonb_build_object('tur', s.tur, 'b64', s.icerik_b64) into v from public.arkadas_ses s
   where s.mesaj_id = p_mesaj and s.olusturma > now() - interval '30 days';
  if v is null then raise exception 'Bu ses kaydının süresi doldu (30 gün).'; end if;
  return v;
end $$;

create or replace function public.ogr_arkadas_ses(p_token text, p_mesaj uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not exists (select 1 from public.arkadas_mesajlar where id = p_mesaj and kaldirildi is null and v_ogr in (gonderen_id, alici_id)) then
    raise exception 'Bu ses kaydını dinleyemezsin.'; end if;
  return public.arkadas_ses_ver(p_mesaj);
end $$;

create or replace function public.ogt_arkadas_ses(p_mesaj uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.arkadas_mesajlar m where m.id = p_mesaj
      and (public.arkadas_denetcisi_mi(m.sube_id) or (m.sikayet is not null and public.sohbet_yoneticisi_mi(m.sube_id)))) then
    raise exception 'Bu ses kaydını dinleyemezsin.'; end if;
  return public.arkadas_ses_ver(p_mesaj);
end $$;

-- Öğrenci kendisine gelen mesajı öğretmenine bildirir
create or replace function public.ogr_arkadas_sikayet(p_token text, p_mesaj uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_m public.arkadas_mesajlar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  update public.arkadas_mesajlar set sikayet = coalesce(sikayet, now()) where id = p_mesaj and alici_id = v_ogr returning * into v_m;
  if v_m.id is null then raise exception 'Yalnız sana gelen mesajı bildirebilirsin.'; end if;
  return public.arkadas_mesaj_satiri(v_m, v_ogr);
end $$;

create or replace function public.ogt_arkadas_mesajlar(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.arkadas_denetcisi_mi(p_sube) then raise exception 'Öğrencilerin birbirine yazdığı mesajları yalnız zümre başkanı görür.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'metin', m.metin, 'zaman', m.olusturma, 'okundu', m.okundu,
      'kaldirildi', m.kaldirildi, 'ses_sn', m.ses_sn, 'sikayet', m.sikayet,
      'gonderen_id', m.gonderen_id, 'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id),
      'alici_id', m.alici_id, 'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.alici_id))
    order by m.olusturma desc)
    from (select * from public.arkadas_mesajlar where sube_id = p_sube order by olusturma desc limit 300) m), '[]'::jsonb);
end $$;

create or replace function public.ogt_arkadas_mesaj_kaldir(p_id uuid, p_kaldir boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_sube uuid; v_sik timestamptz;
begin
  select sube_id, sikayet into v_sube, v_sik from public.arkadas_mesajlar where id = p_id;
  -- Zümre başkanı her mesajı, şubenin öğretmeni yalnız öğrencinin şikâyet ettiği mesajı kaldırır
  if v_sube is null or not (public.arkadas_denetcisi_mi(v_sube) or (v_sik is not null and public.sohbet_yoneticisi_mi(v_sube))) then
    raise exception 'Bu mesajı yalnız zümre başkanı kaldırabilir.'; end if;
  update public.arkadas_mesajlar
     set kaldirildi = case when coalesce(p_kaldir, true) then now() else null end,
         kaldiran = case when coalesce(p_kaldir, true) then auth.uid() else null end
   where id = p_id;
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti)
  values (auth.uid(), case when coalesce(p_kaldir, true) then 'arkadas_mesaj_kaldir' else 'arkadas_mesaj_geri' end, p_id::text,
          jsonb_build_object('sube_id', v_sube));
end $$;

-- ================================================================ 5. SESLİ ARAMA
-- Tarayıcılar 2-3 saniyede bir ogr_arama_bak sorar; kurallar (yasak, ayar, süre, kopma) her soruşta yeniden uygulanır.
create or replace function public.arama_duzelt(p_ogr uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.sesli_aramalar c
     set durum = case when c.durum = 'caliyor' then 'cevapsiz' else 'bitti' end, bitti = now(), teklif = null, cevap = null,
         neden = case
           when public.sohbet_engeli(c.arayan_id, 'arama') is not null or public.sohbet_engeli(c.aranan_id, 'arama') is not null or not public.modul_acik('arkadas_mesaj')
             then 'Sesli arama kapatıldı.'
           when c.durum = 'caliyor' then 'Cevap verilmedi.'
           when c.basladi < now() - interval '10 minutes' then 'En uzun arama süresi (10 dakika) doldu.'
           else 'Bağlantı koptu.' end
   where c.durum in ('caliyor', 'suruyor') and p_ogr in (c.arayan_id, c.aranan_id)
     and (public.sohbet_engeli(c.arayan_id, 'arama') is not null or public.sohbet_engeli(c.aranan_id, 'arama') is not null
          or not public.modul_acik('arkadas_mesaj')
          or (c.durum = 'caliyor' and (c.olusturma < now() - interval '40 seconds' or c.nabiz_a < now() - interval '20 seconds'))
          or (c.durum = 'suruyor' and (c.basladi < now() - interval '10 minutes' or least(c.nabiz_a, c.nabiz_b) < now() - interval '25 seconds')));
end $$;

create or replace function public.arama_satiri(c public.sesli_aramalar, p_ben uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', c.id, 'durum', c.durum, 'arayan_ben', c.arayan_id = p_ben, 'neden', c.neden,
    'kisi', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = case when c.arayan_id = p_ben then c.aranan_id else c.arayan_id end),
    'teklif', case when c.aranan_id = p_ben and c.durum = 'caliyor' then c.teklif end,
    'cevap', case when c.arayan_id = p_ben and c.durum = 'suruyor' then c.cevap end,
    'sn', case when c.basladi is null then 0 else floor(extract(epoch from coalesce(c.bitti, now()) - c.basladi))::int end)
$$;

create or replace function public.ogr_arama_baslat(p_token text, p_arkadas uuid, p_teklif text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_c public.sesli_aramalar; v_e text;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if not public.modul_acik('arkadas_mesaj') then raise exception 'Arkadaşlarla mesajlaşma şu an kapalı.'; end if;
  if not public.arkadas_mi(v_ogr, p_arkadas) then raise exception 'Yalnız kendi sınıfındaki arkadaşlarını arayabilirsin.'; end if;
  v_e := public.sohbet_engeli(v_ogr, 'arama'); if v_e is not null then raise exception '%', v_e; end if;
  if public.sohbet_engeli(p_arkadas, 'arama') is not null then raise exception 'Bu arkadaşın şu an aranamıyor.'; end if;
  if p_teklif is null or char_length(p_teklif) not between 20 and 20000 then raise exception 'Arama başlatılamadı.'; end if;
  if not public.cevrimici_mi(p_arkadas) then raise exception 'Arkadaşın şu an sitede değil.'; end if;
  -- Aynı iki kişinin istekleri sırayla işlensin (iki taraf aynı anda ararsa tek arama açılır)
  perform pg_advisory_xact_lock(hashtext(x::text)) from unnest(array[least(v_ogr, p_arkadas), greatest(v_ogr, p_arkadas)]) x;
  perform public.arama_duzelt(v_ogr); perform public.arama_duzelt(p_arkadas);
  if exists (select 1 from public.sesli_aramalar where durum in ('caliyor', 'suruyor') and v_ogr in (arayan_id, aranan_id)) then
    raise exception 'Zaten bir araman var.'; end if;
  if exists (select 1 from public.sesli_aramalar where durum in ('caliyor', 'suruyor') and p_arkadas in (arayan_id, aranan_id)) then
    raise exception 'Arkadaşın şu an başka bir aramada.'; end if;
  if (select count(*) from public.sesli_aramalar where arayan_id = v_ogr and olusturma > now() - interval '1 hour') >= 10
     or (select count(*) from public.sesli_aramalar where arayan_id = v_ogr and aranan_id = p_arkadas and durum in ('reddedildi', 'cevapsiz') and olusturma > now() - interval '10 minutes') >= 3 then
    raise exception 'Çok sık aradın. Biraz bekleyip tekrar dene.'; end if;
  insert into public.sesli_aramalar (sube_id, arayan_id, aranan_id, teklif)
  select g.sube_id, v_ogr, p_arkadas, p_teklif from public.ogrenciler g where g.id = v_ogr returning * into v_c;
  return public.arama_satiri(v_c, v_ogr);
end $$;

-- p_id verilirse o aramanın son durumu, verilmezse bana gelen ya da süren arama (yoksa null)
create or replace function public.ogr_arama_bak(p_token text, p_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_c public.sesli_aramalar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if p_id is not null then
    update public.sesli_aramalar set nabiz_a = case when arayan_id = v_ogr then now() else nabiz_a end,
           nabiz_b = case when aranan_id = v_ogr then now() else nabiz_b end
     where id = p_id and durum in ('caliyor', 'suruyor') and v_ogr in (arayan_id, aranan_id);
  end if;
  perform public.arama_duzelt(v_ogr);
  select * into v_c from public.sesli_aramalar
   where v_ogr in (arayan_id, aranan_id) and case when p_id is null then durum = 'caliyor' and aranan_id = v_ogr else id = p_id end
   order by olusturma desc limit 1;
  if v_c.id is null then return null; end if;
  return public.arama_satiri(v_c, v_ogr);
end $$;

create or replace function public.ogr_arama_cevapla(p_token text, p_id uuid, p_cevap text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token); v_c public.sesli_aramalar;
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  if p_cevap is null or char_length(p_cevap) not between 20 and 20000 then raise exception 'Arama açılamadı.'; end if;
  perform public.arama_duzelt(v_ogr);
  update public.sesli_aramalar set durum = 'suruyor', cevap = p_cevap, basladi = now(), nabiz_a = now(), nabiz_b = now()
   where id = p_id and aranan_id = v_ogr and durum = 'caliyor' returning * into v_c;
  if v_c.id is null then raise exception 'Bu arama artık çalmıyor.'; end if;
  return public.arama_satiri(v_c, v_ogr);
end $$;

create or replace function public.ogr_arama_bitir(p_token text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_ogr uuid := public.ogr_token_bul(p_token);
begin
  if v_ogr is null then raise exception 'Oturumun bitmiş. Yeniden giriş yap.'; end if;
  update public.sesli_aramalar
     set durum = case when durum = 'suruyor' then 'bitti' when aranan_id = v_ogr then 'reddedildi' else 'cevapsiz' end,
         bitti = now(), teklif = null, cevap = null, neden = case when durum = 'suruyor' then 'Arama bitti.' when aranan_id = v_ogr then 'Arkadaşın aramayı açmadı.' else 'Arama iptal edildi.' end
   where id = p_id and durum in ('caliyor', 'suruyor') and v_ogr in (arayan_id, aranan_id);
end $$;

-- ================================================================ 6. ÖĞRETMEN: SOHBET YÖNETİMİ
create or replace function public.ogt_sohbet_durum(p_sube uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.sohbet_yoneticisi_mi(p_sube) then raise exception 'Bu şubenin sohbetini yönetemezsin.'; end if;
  return jsonb_build_object(
    'modul', public.modul_acik('arkadas_mesaj'),
    'ayar', coalesce((select to_jsonb(a) from public.sohbet_ayar a where a.sube_id = p_sube),
                     '{"yazi":true,"ses":false,"arama":false,"oto_yasak":3,"ek_sozler":[]}'::jsonb),
    'ogrenciler', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g),
        'yasak', (select jsonb_build_object('bitis', y.bitis, 'neden', y.neden, 'oto', y.oto, 'olusturma', y.olusturma) from public.sohbet_yasagi(g.id) y where y.id is not null),
        'engel7', (select count(*) from public.mesaj_engelleri e where e.ogrenci_id = g.id and e.kanal = 'arkadas' and e.olusturma > now() - interval '7 days'))
        order by public.ogrenci_adi(g)) from public.ogrenciler g where g.sube_id = p_sube and g.aktif), '[]'::jsonb),
    'sikayetler', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'zaman', m.olusturma, 'metin', m.metin, 'ses_sn', m.ses_sn, 'kaldirildi', m.kaldirildi,
        'gonderen_id', m.gonderen_id, 'gonderen', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.gonderen_id),
        'alici', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = m.alici_id)) order by m.sikayet desc)
        from (select * from public.arkadas_mesajlar where sube_id = p_sube and sikayet is not null order by sikayet desc limit 50) m), '[]'::jsonb),
    'aramalar', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'zaman', c.olusturma, 'durum', c.durum,
        'sn', case when c.basladi is null then 0 else floor(extract(epoch from coalesce(c.bitti, now()) - c.basladi))::int end,
        'arayan', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = c.arayan_id),
        'aranan', (select public.ogrenci_adi(g) from public.ogrenciler g where g.id = c.aranan_id)) order by c.olusturma desc)
        from (select * from public.sesli_aramalar where sube_id = p_sube order by olusturma desc limit 50) c), '[]'::jsonb));
end $$;

create or replace function public.ogt_sohbet_ayar(p_sube uuid, p_yazi boolean, p_ses boolean, p_arama boolean, p_oto integer, p_sozler text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_s text[];
begin
  if not public.sohbet_yoneticisi_mi(p_sube) then raise exception 'Bu şubenin sohbetini yönetemezsin.'; end if;
  if coalesce(p_oto, 3) not between 0 and 20 then raise exception 'Kendiliğinden kapatma sınırı 0 ile 20 arasında olmalı.'; end if;
  select coalesce(array_agg(distinct left(btrim(x), 40)), '{}') into v_s from unnest(p_sozler) x where char_length(btrim(public.metin_sade(x))) >= 2;
  if cardinality(v_s) > 100 then raise exception 'En çok 100 söz eklenebilir.'; end if;
  insert into public.sohbet_ayar as a (sube_id, yazi, ses, arama, oto_yasak, ek_sozler)
  values (p_sube, coalesce(p_yazi, true), coalesce(p_ses, false), coalesce(p_arama, false), coalesce(p_oto, 3), v_s)
  on conflict (sube_id) do update set yazi = excluded.yazi, ses = excluded.ses, arama = excluded.arama,
    oto_yasak = excluded.oto_yasak, ek_sozler = excluded.ek_sozler, guncelleme = now();
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti) values (auth.uid(), 'sohbet_ayar', p_sube::text,
    jsonb_build_object('yazi', p_yazi, 'ses', p_ses, 'arama', p_arama, 'oto_yasak', p_oto));
  return public.ogt_sohbet_durum(p_sube);
end $$;

-- p_saat null: öğretmen açana kadar. Yeni yasak eskisinin yerine geçer.
create or replace function public.ogt_sohbet_yasakla(p_ogrenci uuid, p_saat integer default null, p_neden text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select public.sohbet_yoneticisi_mi(g.sube_id) from public.ogrenciler g where g.id = p_ogrenci), false) then
    raise exception 'Bu öğrencinin sohbetini yönetemezsin.'; end if;
  if p_saat is not null and p_saat not between 1 and 8760 then raise exception 'Süre 1 saat ile 1 yıl arasında olmalı.'; end if;
  update public.sohbet_yasaklari set kaldirildi = now() where ogrenci_id = p_ogrenci and kaldirildi is null and (bitis is null or bitis > now());
  insert into public.sohbet_yasaklari (ogrenci_id, bitis, neden, koyan)
  values (p_ogrenci, now() + make_interval(hours => p_saat), nullif(left(btrim(coalesce(p_neden, '')), 200), ''), auth.uid());
  update public.sesli_aramalar set durum = 'bitti', bitti = now(), neden = 'Sesli arama kapatıldı.', teklif = null, cevap = null
   where durum in ('caliyor', 'suruyor') and p_ogrenci in (arayan_id, aranan_id);
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti) values (auth.uid(), 'sohbet_yasakla', p_ogrenci::text, jsonb_build_object('saat', p_saat));
end $$;

create or replace function public.ogt_sohbet_ac(p_ogrenci uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select public.sohbet_yoneticisi_mi(g.sube_id) from public.ogrenciler g where g.id = p_ogrenci), false) then
    raise exception 'Bu öğrencinin sohbetini yönetemezsin.'; end if;
  update public.sohbet_yasaklari set kaldirildi = now() where ogrenci_id = p_ogrenci and kaldirildi is null and (bitis is null or bitis > now());
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti) values (auth.uid(), 'sohbet_ac', p_ogrenci::text, '{}'::jsonb);
end $$;

create or replace function public.ogt_arama_bitir(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce((select public.sohbet_yoneticisi_mi(c.sube_id) from public.sesli_aramalar c where c.id = p_id), false) then
    raise exception 'Bu aramayı bitiremezsin.'; end if;
  update public.sesli_aramalar set durum = 'bitti', bitti = now(), neden = 'Öğretmenin aramayı bitirdi.', teklif = null, cevap = null
   where id = p_id and durum in ('caliyor', 'suruyor');
end $$;

-- ================================================================ 7. AÇIK OTURUMLAR
-- Kapsam cevrimici_ogrenciler (29) ile aynı; ama sayfayı kapatıp çıkış yapmayan öğrenciler de gelir ('sitede': false).
create or replace function public.oturum_yoneticisi_mi(p_sube uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.sohbet_yoneticisi_mi(p_sube)
$$;

create or replace function public.ogt_acik_oturumlar()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x->>'kurum_ad', x->>'sube_ad', x->>'ad'), '[]'::jsonb) from (
    select jsonb_build_object('id', g.id, 'ad', public.ogrenci_adi(g), 'sube_id', s.id, 'sube_ad', s.ad, 'kendi', s.ogretmen_id = auth.uid(),
      'ders_ad', (select d.ad from public.dersler d where d.id = s.ders_id),
      'kurum_ad', (select k.ad from public.kurumlar k where k.id = s.kurum_id),
      'ogretmen_ad', (select p.ad_soyad from public.profiller p where p.id = s.ogretmen_id),
      'sitede', public.cevrimici_mi(g.id), 'giris', o.giris, 'bitis', o.bitis, 'cihaz', o.n) x
      from (select ogrenci_id, min(olusturma) giris, max(bitis) bitis, count(*)::int n from public.ogrenci_oturumlari where bitis > now() group by 1) o
      join public.ogrenciler g on g.id = o.ogrenci_id and g.aktif
      join public.subeler s on s.id = g.sube_id
     where public.oturum_yoneticisi_mi(s.id)) t
$$;

-- Bir öğrencinin ya da şubenin bütün açık oturumlarını kapatır; dönüş: çıkarılan öğrenci sayısı
create or replace function public.ogt_oturum_kapat(p_ogrenci uuid default null, p_sube uuid default null)
returns integer language plpgsql security definer set search_path = public as $$
declare v_sube uuid; v_n int;
begin
  if (p_ogrenci is null) = (p_sube is null) then raise exception 'Öğrenci ya da şube seç.'; end if;
  v_sube := coalesce(p_sube, (select sube_id from public.ogrenciler where id = p_ogrenci));
  if v_sube is null or not public.oturum_yoneticisi_mi(v_sube) then raise exception 'Bu oturumu kapatamazsın.'; end if;
  with sil as (
    delete from public.ogrenci_oturumlari o using public.ogrenciler g
     where g.id = o.ogrenci_id and g.sube_id = v_sube and (p_ogrenci is null or g.id = p_ogrenci) returning o.ogrenci_id, o.bitis)
  select count(distinct ogrenci_id) into v_n from sil where bitis > now();
  delete from public.ogrenci_nabiz n using public.ogrenciler g where g.id = n.ogrenci_id and g.sube_id = v_sube and (p_ogrenci is null or g.id = p_ogrenci);
  insert into public.islem_kaydi (kim, ne, hedef, ayrinti) values (auth.uid(), 'oturum_kapat', coalesce(p_ogrenci, p_sube)::text, jsonb_build_object('ogrenci', v_n));
  return v_n;
end $$;

update public.sistem_modulleri
   set aciklama = 'Öğrenci sınıf arkadaşlarına yazar; öğretmen açarsa sesli mesaj ve arama da olur. Mesajları zümre başkanı görür; öğretmen sohbeti açar, kapatır, öğrenciyi yasaklar. Kaba söz engellenir.'
 where kod = 'arkadas_mesaj';

-- ================================================================ 8. YETKİLER
do $$
declare f record;
begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in (
    'sohbet_yoneticisi_mi','sohbet_yasagi','sohbet_engeli','sube_ek_soz','sohbet_oto_yasak','arkadas_ses_ver','arama_duzelt','arama_satiri','oturum_yoneticisi_mi',
    'ogr_arkadas_ses_gonder','ogr_arkadas_ses','ogr_arkadas_sikayet','ogr_arama_baslat','ogr_arama_bak','ogr_arama_cevapla','ogr_arama_bitir',
    'ogt_arkadas_ses','ogt_sohbet_durum','ogt_sohbet_ayar','ogt_sohbet_yasakla','ogt_sohbet_ac','ogt_arama_bitir','ogt_acik_oturumlar','ogt_oturum_kapat') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n like 'ogr\_%' then execute format('grant execute on function %s to anon, authenticated', f.s);
    elsif f.n like 'ogt\_%' then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop;
end $$;

notify pgrst, 'reload schema';

commit;
