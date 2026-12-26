-- 68 · İşlem ve Algoritma Atölyesi dersinin 32 oturumu (docs/MIMARI.md 6.61)
-- Bu dosyayı kaynak/etkinlik/atolye_uret.py yazar; metinleri kaynak/etkinlik/atolye_mufredat.py içinde değiştir.
--
-- Fettah'ın isteği (2026-12-26): açtığı derse 2. ve 3. sınıf müfredatı etkinlikleriyle aktarılsın, öğrenci etkinliği derste bilgisayarda yapsın.
-- Panelden açılan "ozelislemvealgoritmaatol" dersi hâlâ boşsa 2 bölüm, 32 konu ve öğretmen notları eklenir.
-- Derste tek bir konu bile varsa hiçbir şeye dokunulmaz. Ders taslak kalır; yayına Fettah alır. Tablo ve işlev eklenmez:
-- öğrencinin çalışması 54'teki etkinlik_kagitlari tablosuna yazılır. Hiçbir kayıt silinmez. Tekrar çalıştırılabilir.

begin;

do $ders$
declare v_ders uuid; v_modul uuid; v_id uuid; x jsonb; n int := 0;
  v_l constant jsonb := $konu$[
/*KONULAR*/
]$konu$;
begin
  select id into v_ders from public.dersler where kod = 'ozelislemvealgoritmaatol' for update;
  if v_ders is null then raise notice 'Ders bulunamadı; konular eklenmedi.'; return; end if;
  if exists (select 1 from public.oturumlar where ders_id = v_ders) or (select konu_sayac from public.dersler where id = v_ders) <> 0 then
    raise notice 'Derste konu var; hiçbir şeye dokunulmadı.'; return; end if;
  for x in select value from jsonb_array_elements(v_l) loop
    n := n + 1; v_modul := public.ders_bolum_bul(v_ders, x->>'bolum');
    insert into public.oturumlar (kod, ders_id, modul_id, no, baslik, arac, durum, icerik)
    values ('ozelislemvealgoritmaatol-' || n, v_ders, v_modul, n, x->>'baslik', x->>'arac', 'hazir', public.ders_konu_icerik(x)) returning id into v_id;
    insert into public.ogretmen_notlari (oturum_id, html, icerik, guncelleme)
    values (v_id, '<p>' || replace(replace(replace(x->>'not', '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>', jsonb_build_object('metin', x->>'not'), now());
  end loop;
  update public.dersler set konu_sayac = n where id = v_ders;
end $ders$;

commit;
