-- 108: toplu istek tek tek sormayla aynı cevabı veriyor, fazlasını vermiyor mu (6.92). Önce kur.sh. Sonunda geri alır.
\set ON_ERROR_STOP 1
begin;
create function pg_temp.olmali(ad text, ok boolean) returns void language plpgsql as $$begin if ok is distinct from true then raise exception 'TUTMADI: %', ad; end if; raise notice 'tamam: %', ad; end$$;
create function pg_temp.adlar(f text) returns text[] language sql as $$select array_agg(m[1]) from pg_proc, regexp_matches(prosrc, 'when ''([a-z_]+)''', 'g') m where proname = f and pronamespace = 'public'::regnamespace$$;
create function pg_temp.tek(c text) returns jsonb language plpgsql as $$declare v jsonb; begin execute 'select to_jsonb(' || c || ')' into v; return jsonb_build_object('d', v); exception when others then return jsonb_build_object('h', sqlerrm); end$$;
create function pg_temp.kisa(x jsonb) returns jsonb language sql as $$select case when x ? 'h' then jsonb_build_object('h', x->'h'->>'message') else x end$$;
select count(ogr_nabiz(j)) from unnest(array['jeton1', 'jeton2']) j; -- çevrimiçi bilgisi iki soruşta da aynı olsun
select pg_temp.olmali('öğrenci soruları tek tek sorulanla aynı', bool_and(pg_temp.kisa(t->a) is not distinct from pg_temp.tek(format('public.%I(%L)', a, j)) and t ? a))
  from unnest(array['jeton1', 'jeton2', 'yok', '']) j, lateral (select ogr_toplu(j, pg_temp.adlar('ogr_toplu')) t) s, unnest(pg_temp.adlar('ogr_toplu')) a;
select pg_temp.olmali('listede 16 öğrenci sorusu var', cardinality(pg_temp.adlar('ogr_toplu')) = 16);
select set_config('t.uid', '00000000-0000-4000-8000-000000000003', true);
set local role authenticated;
select pg_temp.olmali('öğretmen soruları tek tek sorulanla aynı', bool_and(pg_temp.kisa(t->a) is not distinct from pg_temp.tek(format('public.%I()', a)) and t ? a))
  from (select ogt_toplu(pg_temp.adlar('ogt_toplu')) t) s, unnest(pg_temp.adlar('ogt_toplu')) a;
reset role;
select set_config('t.uid', '', true);
select pg_temp.olmali('listede olmayan ad çalışmaz, yanındaki gelir', x->'ogr_cikis'->'h'->>'code' = '22023' and x->'ogr_nabiz' ? 'd' and ogr_token_bul('jeton1') is not null) from (select ogr_toplu('jeton1', array['ogr_cikis', 'ogr_nabiz', null]) x offset 0) s;
select pg_temp.olmali('boş liste', ogr_toplu('jeton1', null) = '{}' and ogr_toplu('jeton1', '{}') = '{}');
select pg_temp.olmali('işlevler kendi yetkisini taşımaz (invoker)', bool_and(not prosecdef) and count(*) = 2) from pg_proc where proname in ('ogr_toplu', 'ogt_toplu');
select pg_temp.olmali('girişsiz kişi personel sorusu soramaz', not has_function_privilege('anon', 'public.ogt_toplu(text[])', 'execute'));
do $$begin perform ogr_toplu('jeton1', array_fill('ogr_nabiz'::text, array[31])); raise exception 'TUTMADI: 30''dan çok soru'; exception when others then if sqlerrm like 'TUTMADI%' then raise; end if; raise notice 'tamam: 30''dan çok soru geri çevrilir'; end$$;
rollback;
