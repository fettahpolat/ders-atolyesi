-- Çalışma kâğıtları portfolyoda (97, 6.88): öğrenci yalnız kendininkini, öğretmen yalnız kendi öğrencisininkini görür. Yaptığını geri alır.
begin;
do $$
declare K constant text := '00000000-0000-4000-8000-0000000000'; v_ders uuid; v_o uuid; v_sube uuid := (K||'a1')::uuid; r jsonb; hata boolean;
begin
  insert into dersler(kod,zumre_id,ad,sinif,renk,renk_acik,aktif,panelden,kurum_turu) select 'ozeldenemekagit',zumre_id,'Deneme Kâğıt','4. Sınıf','#2b6fab','#e6eef5',true,true,'bilgi_evi' from dersler where kod='robotik' returning id into v_ders;
  insert into oturumlar(kod,ders_id,no,baslik,arac,durum,icerik) values('ozeldenemekagit-13',v_ders,13,'Döngü (Loop) Kavramı','Kâğıt','hazir','{}') returning id into v_o;
  set local session_replication_role=replica; update subeler set ders_id=v_ders where id=v_sube; set local session_replication_role=origin;
  perform ogr_etkinlik_kaydet('jeton1','ozeldenemekagit-13','13-1','{"v":1,"k":[{"i":0,"x":330,"y":338,"s":1,"a":0,"z":0}],"c":[{"r":"#dc2626","k":2,"n":[10,10,60,60],"b":-1}]}'::jsonb,1,5,false);
  r := ogr_etkinlik_portfolyo('jeton1');
  assert jsonb_array_length(r)=1 and r->0->>'kagit'='13-1' and r->0->>'kod'='ozeldenemekagit-13' and (r->0->>'puan')::int=1 and (r->0->>'no')::int=13, 'öğrencinin listesi';
  assert not (r->0 ? 'veri'), 'çalışmanın kendisi listede gitmez';
  assert (ogr_etkinlik_al('jeton1','ozeldenemekagit-13','13-1')->'veri'->'c'->0->>'r')='#dc2626', 'çizim aynen durur';
  assert (ogr_etkinlik_al('jeton1','ozeldenemekagit-13','13-1')->'veri'->'k'->0->>'z')='0', 'yerleştirme aynen durur';
  assert jsonb_array_length(ogr_etkinlik_portfolyo('jeton2'))=0, 'başka öğrenci göremez';
  begin perform ogr_etkinlik_portfolyo('yanlis'); hata:=false; exception when others then hata:=true; end; assert hata, 'yanlış jeton';
  begin perform ogr_etkinlik_portfolyo(null); hata:=false; exception when others then hata:=true; end; assert hata, 'boş jeton';
  perform set_config('t.uid',K||'03',true); set local role authenticated;
  assert jsonb_array_length(ogt_ogrenci_etkinlik_portfolyo((K||'b1')::uuid))=1, 'kendi öğretmeni görür';
  begin perform etkinlik_portfolyo((K||'b1')::uuid); hata:=false; exception when insufficient_privilege then hata:=true; end; assert hata, 'yardımcı dışarı kapalı';
  reset role; perform set_config('t.uid',K||'09',true); set local role authenticated;
  begin perform ogt_ogrenci_etkinlik_portfolyo((K||'b1')::uuid); hata:=false; exception when others then hata:=true; end; assert hata, 'başka zümre göremez';
  begin perform ogt_ogrenci_etkinlik_portfolyo(null); hata:=false; exception when others then hata:=true; end; assert hata, 'boş öğrenci';
  reset role; set local role anon;
  begin perform ogt_ogrenci_etkinlik_portfolyo((K||'b1')::uuid); hata:=false; exception when insufficient_privilege then hata:=true; end; assert hata, 'girişsiz öğretmen kapısı kapalı';
  reset role; raise notice 'kâğıt portfolyosu: HEPSİ GEÇTİ';
end $$;
rollback;
