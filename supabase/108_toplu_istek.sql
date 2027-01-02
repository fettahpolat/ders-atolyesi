-- 108 · Tek istekte birkaç okuma (MIMARI 6.92)
-- Sayfa açılınca öğrenci 14, öğretmen 12 küçük soruyu ayrı ayrı sorardı; her biri ayrı bağlantı sırası, ayrı yetki ayarı demekti.
-- ogr_toplu ve ogt_toplu aynı işlevleri TEK istekte çağırır. Kendileri hiçbir tabloya bakmaz ve hiçbir yetki taşımaz:
--   * security INVOKER: çağıran kişi tek tek neyi çağırabiliyorsa burada da yalnız onu çağırabilir; her işlev kendi denetimini yapar.
--   * Yalnız aşağıda adı yazılı okuma işlevleri çağrılır; listede olmayan ad hata döner. Ad metinden sorguya çevrilmez (execute yok).
--   * Biri hata verirse yalnız onun cevabı hatadır, ötekiler gelir.
-- Cevap: {"ogr_zil": {"d": <cevap>}, "ogr_tanima": {"h": {"code": "...", "message": "..."}}}
-- Tablo, sütun, veri değişmez; tekrar çalıştırılabilir. Geri almak: iki işlevi düşürmek yeter, site eski yola kendiliğinden döner.

create or replace function public.ogr_toplu(p_token text, p_adlar text[])
 returns jsonb
 language plpgsql
 volatile security invoker
 set search_path = public
as $f$
declare ad text; v jsonb; c jsonb := '{}'; kod text; msj text; ay text; ip text;
begin
  if coalesce(cardinality(p_adlar), 0) > 30 then raise exception 'En çok 30 soru birlikte sorulur.'; end if;
  for ad in select distinct x from unnest(p_adlar) x where x is not null loop
    begin
      case ad
        when 'ogr_nabiz' then v := public.ogr_nabiz(p_token);
        when 'ogr_mesaj_okunmamis' then v := to_jsonb(public.ogr_mesaj_okunmamis(p_token));
        when 'ogr_arkadas_okunmamis' then v := to_jsonb(public.ogr_arkadas_okunmamis(p_token));
        when 'ogr_arkadaslar' then v := public.ogr_arkadaslar(p_token);
        when 'ogr_gruplarim' then v := public.ogr_gruplarim(p_token);
        when 'ogr_ortaklarim' then v := public.ogr_ortaklarim(p_token);
        when 'ogr_konularim' then v := public.ogr_konularim(p_token);
        when 'ogr_profil' then v := public.ogr_profil(p_token);
        when 'ogr_profilim' then v := public.ogr_profilim(p_token);
        when 'ogr_sinavlarim' then v := public.ogr_sinavlarim(p_token);
        when 'ogr_sertifikalarim' then v := public.ogr_sertifikalarim(p_token);
        when 'ogr_yarismalarim' then v := public.ogr_yarismalarim(p_token);
        when 'ogr_tanima' then v := public.ogr_tanima(p_token);
        when 'ogr_anlamalarim' then v := public.ogr_anlamalarim(p_token);
        when 'ogr_etkinlik_portfolyo' then v := public.ogr_etkinlik_portfolyo(p_token);
        when 'ogr_odevler' then v := public.ogr_odevler(p_token);
        else raise exception 'Bu soru birlikte sorulamaz: %', left(ad, 60) using errcode = '22023';
      end case;
      c := c || jsonb_build_object(ad, jsonb_build_object('d', v));
    exception when others then
      get stacked diagnostics kod = returned_sqlstate, msj = message_text, ay = pg_exception_detail, ip = pg_exception_hint;
      c := c || jsonb_build_object(ad, jsonb_build_object('h', jsonb_build_object('code', kod, 'message', msj, 'details', nullif(ay, ''), 'hint', nullif(ip, ''))));
    end;
  end loop;
  return c;
end $f$;

create or replace function public.ogt_toplu(p_adlar text[])
 returns jsonb
 language plpgsql
 volatile security invoker
 set search_path = public
as $f$
declare ad text; v jsonb; c jsonb := '{}'; kod text; msj text; ay text; ip text;
begin
  if coalesce(cardinality(p_adlar), 0) > 30 then raise exception 'En çok 30 soru birlikte sorulur.'; end if;
  for ad in select distinct x from unnest(p_adlar) x where x is not null loop
    begin
      case ad
        when 'pm_okunmamis' then v := to_jsonb(public.pm_okunmamis());
        when 'ogt_mesaj_ozet' then v := public.ogt_mesaj_ozet();
        when 'ogt_ornek_sayi' then v := to_jsonb(public.ogt_ornek_sayi());
        when 'ogt_ortak_sayi' then v := to_jsonb(public.ogt_ortak_sayi());
        when 'ogt_silme_sayi' then v := to_jsonb(public.ogt_silme_sayi());
        when 'kurum_istek_sayi' then v := to_jsonb(public.kurum_istek_sayi());
        when 'sube_istek_sayi' then v := to_jsonb(public.sube_istek_sayi());
        when 'sube_devir_sayi' then v := to_jsonb(public.sube_devir_sayi());
        when 'ogt_yarisma_istek_sayi' then v := to_jsonb(public.ogt_yarisma_istek_sayi());
        when 'ogt_yarisma_davet_sayi' then v := to_jsonb(public.ogt_yarisma_davet_sayi());
        when 'is_yeni_sayi' then v := to_jsonb(public.is_yeni_sayi());
        when 'is_gunu_sayi' then v := to_jsonb(public.is_gunu_sayi());
        when 'kurumlarim' then v := public.kurumlarim();
        when 'programim' then v := public.programim();
        when 'kura_dersim' then v := public.kura_dersim();
        else raise exception 'Bu soru birlikte sorulamaz: %', left(ad, 60) using errcode = '22023';
      end case;
      c := c || jsonb_build_object(ad, jsonb_build_object('d', v));
    exception when others then
      get stacked diagnostics kod = returned_sqlstate, msj = message_text, ay = pg_exception_detail, ip = pg_exception_hint;
      c := c || jsonb_build_object(ad, jsonb_build_object('h', jsonb_build_object('code', kod, 'message', msj, 'details', nullif(ay, ''), 'hint', nullif(ip, ''))));
    end;
  end loop;
  return c;
end $f$;

revoke all on function public.ogr_toplu(text, text[]) from public;
revoke all on function public.ogt_toplu(text[]) from public, anon;
grant execute on function public.ogr_toplu(text, text[]) to anon, authenticated;
grant execute on function public.ogt_toplu(text[]) to authenticated;

notify pgrst, 'reload schema';
