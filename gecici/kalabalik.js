// 22 taklit oyuncu gerçek API'ye (PostgREST) saniyede bir yazar; süre ve hata ölçülür. Bir de gerçek tarayıcı onları izler.
const fs=require('fs'),{execFileSync}=require('child_process'),A=JSON.parse(fs.readFileSync('/tmp/da-gercek/ayar.json')),N=+process.env.N||22,SN=+process.env.SN||45;
const sql=q=>execFileSync('psql',['-X','-At',A.db,'-c',q],{encoding:'utf8'}).trim();
const rpc=async(f,b)=>{const t=performance.now(),r=await fetch(A.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:A.key,Authorization:'Bearer '+A.key,'content-type':'application/json','accept-encoding':'gzip'},body:JSON.stringify(b)}),m=await r.text();return[r.status,performance.now()-t,m.length,m?JSON.parse(m):null]};
(async()=>{
 const s=sql("select id from subeler where ad='Deneme 1' or true order by (select count(*) from ogrenciler o where o.sube_id=subeler.id) desc limit 1");
 sql(`insert into ogrenciler(sube_id,etiket,ad_soyad,pin) select '${s}','K'||n,'Taklit '||n,'4'||lpad(n::text,3,'0') from generate_series(1,${N}) n`);
 sql(`insert into ogrenci_oturumlari(anahtar,ogrenci_id) select 'kal'||substr(etiket,2),id from ogrenciler where etiket like 'K%' and sube_id='${s}'`);
 sql(`insert into pc_oyun(sube_id,bitis) values('${s}',now()+interval '40 minutes') on conflict(sube_id) do update set bitis=excluded.bitis`);
 const g=await Promise.all([...Array(N)].map((_,i)=>rpc('ogr_pc_gir',{p_token:'kal'+(i+1),p_dunya:0,p_gor:`${i%10}-${i%7}-${i%8}-${i%8}`})));console.log(' SONUC giriş ms',g.map(x=>Math.round(x[1])).join(),'durum',[...new Set(g.map(x=>x[0]))]);
 const L=[],B=[];let hata=0,blok=0;const son=Date.now()+SN*1000,gor=[];
 const oyuncu=async i=>{let sira=g[i][3].sira,t=g[i][3].t,a=i*.7,x=0,z=0;await new Promise(k=>setTimeout(k,i*45));while(Date.now()<son){const t0=Date.now(),y=[];for(let k=0;k<4;k++){a+=.06;x=Math.round((40+Math.cos(a)*14+i)*10);z=Math.round((40+Math.sin(a)*14)*10);y.push([x,460,z,Math.round((a*40)%255)])}
   const yol=y.map((p,k)=>k?[p[0]-y[k-1][0],0,p[2]-y[k-1][2],p[3]].join():p.join()).join(';'),d=[];for(let k=0;k<1+i%3;k++){d.push(Math.round(x/10)+k,50+(blok%30),Math.round(z/10),48+i%12);blok++}
   const r=await rpc('ogr_pc_es',{p_token:'kal'+(i+1),p_sira:sira,p_t:t,p_yol:yol,p_isaret:0,p_d:d,p_yildiz:null,p_yn:0}).catch(e=>[0,0,0,null]);if(r[0]!==200||!r[3]||!r[3].t){hata++;if(hata<4)console.log(' SONUC hata',r[0],JSON.stringify(r[3]).slice(0,200))}else{L.push(r[1]);B.push(r[2]);sira=r[3].s;t=r[3].t;gor.push(r[3].n.length)}
   await new Promise(k=>setTimeout(k,Math.max(20,1000-(Date.now()-t0))))}};
 await Promise.all([...Array(N)].map((_,i)=>oyuncu(i)));L.sort((a,b)=>a-b);B.sort((a,b)=>a-b);const q=(l,p)=>Math.round(l[Math.floor(l.length*p)]);
 console.log(` SONUC ${N} oyuncu ${SN} sn: ${L.length} istek, hata ${hata}, ms orta ${q(L,.5)} %95 ${q(L,.95)} en çok ${q(L,.999)}; yanıt bayt orta ${q(B,.5)} %95 ${q(B,.95)}; görülen ${Math.min(...gor)}-${Math.max(...gor)}`);
 console.log(' SONUC blok',sql("select count(*)||' günlük '||pg_size_pretty(pg_total_relation_size('pc_gunluk'))||', parça '||(select count(*)||' '||pg_size_pretty(pg_total_relation_size('pc_parca')) from pc_parca) from pc_gunluk"),'pay bayt',sql('select coalesce(sum(bayt),0) from pc_kullanim'));process.exit()})();
