// Veritabanı isteklerinin sırası, toplanması, yeniden denenmesi ve sunucunun haline uyması (MIMARI 6.90, 6.92, 6.93). Kullanım: node ag-sira.js
// En çok 3 istek birlikte, sayaç en sonda ve tek, hata gelince sayaç susar, giriş beklemez; okumalar tek istekte toplanır; üst üste tıklama tek istek olur.
const fs=require('fs'),vm=require('vm'),s=fs.readFileSync(require('path').join(__dirname,'../../../../js/site.js'),'utf8');const kod=s.slice(s.indexOf('var DA_AG ='),s.indexOf('function daSupa()'));
let giden=0,enCok=0,log=[],son=[],durum=200,simdi=1e6,toplu='var',gec=10,bozuk=0,bozukKod='PGRST003';const bek=ms=>new Promise(r=>setTimeout(r,ms));
const cev=(v,st)=>new Response(JSON.stringify(v),{status:st||200});
const c=vm.createContext({Promise,Math,Response,Headers,JSON,setTimeout:(f,ms)=>setTimeout(f,ms>900?ms/100:ms),clearTimeout,setInterval:()=>1,navigator:{onLine:true},document:{hidden:false,getElementById:()=>null,body:null},Date:{now:()=>simdi},fetch:(u,o)=>{const ad=u.split('/').pop();giden++;enCok=Math.max(enCok,giden);log.push(ad);son.push(o);
 return bek(gec).then(()=>{giden--;if(bozuk>0){bozuk--;if(bozukKod==='kop')throw new Error('kopuk');return cev({code:bozukKod},504)}if(durum===0)throw new Error('kopuk');if(/_toplu$/.test(ad)){if(toplu==='yok')return cev({code:'PGRST202'},404);if(toplu==='dolu')return cev({code:'57014'},500);
  const x={};JSON.parse(o.body).p_adlar.forEach(a=>x[a]=a==='ogr_tanima'?{h:{code:'42883',message:'function x does not exist'}}:a==='ogr_profil'?{h:{code:'P0001',message:'Oturum bitti'}}:{d:{ben:a}});return cev(x)}return cev({a:1,ad},durum)})}});vm.runInContext(kod,c);
const AG=()=>vm.runInContext('DA_AG',c),g=(ad,b,auth)=>vm.runInContext('daAg',c)('https://x/rest/v1/rpc/'+ad,{body:b||'{}',method:'POST',headers:{Authorization:auth||'Bearer a'}});let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}},T='{"p_token":"t1"}',T2='{"p_token":"t2"}',sifir=()=>{log=[];son=[];enCok=0};
(async()=>{let r=[g('orn_okunmamis'),...Array.from({length:12},(_,i)=>g('is'+i)),g('orn_okunmamis'),g('son_sayi'),g('is12')];r=await Promise.all(r);ol(enCok===3,'en çok 3 istek birlikte: '+enCok);ol(log.length===15,'aynı sayaç bir kez gitti: '+log.length);ol(log[14]==='son_sayi','sayaç en sonda');
ol((await r[0].json()).a===1&&(await r[13].json()).a===1,'iki soran da cevabı okur');
sifir();const y=Array.from({length:6},(_,i)=>g('is'+i));g('ogr_giris','{"p":1}');ol(log.includes('ogr_giris'),'giriş sıra beklemez');await Promise.all(y);
// üst üste tıklama
sifir();gec=60;let t=[];for(let i=0;i<8;i++){t.push(g('ogr_sube_dogrula','{"p_sinif_kodu":"K"}'));await bek(4)}t=await Promise.all(t);ol(log.length===1,'sınıf listesine 8 tıklama tek istek: '+log.length);ol((await t[7].json()).a===1,'son tıklayan da cevabı alır');
sifir();await Promise.all([1,2,3].map(()=>g('ogr_giris','{"p_pin":"1"}')));ol(log.length===1,'girişe 3 tıklama tek istek');
sifir();await Promise.all([g('ogr_giris','{"p_pin":"1"}'),g('ogr_giris','{"p_pin":"2"}')]);ol(log.length===2,'farklı PIN ayrı istektir');
sifir();{const a=g('ogt_liste');await bek(5);const z=g('ogt_kaydet','{"x":1}');await bek(5);const d=g('ogt_liste');await Promise.all([a,z,d]);ol(log.filter(x=>x==='ogt_liste').length===2,'kayıttan sonra liste yeniden sorulur, eski cevap verilmez')}
sifir();await Promise.all([g('ogr_kaydet','{"b":"'+'x'.repeat(3000)+'"}'),g('ogr_canli',T),g('ogr_canli',T)]);ol(log.length===3,'canlı ders paylaşılmaz');gec=10;
// toplama
sifir();let p=await Promise.all([g('ogr_zil',T),g('ogr_konularim',T),g('ogr_nabiz',T),g('ogr_konularim',T),g('ogr_tanima',T),g('ogr_profil',T),g('ogr_gruplarim',T2),g('pm_okunmamis'),g('ogt_ornek_sayi'),g('is_yeni_sayi','{}','Bearer b')]);
ol(log.filter(x=>x==='ogr_toplu').length===1&&log.filter(x=>x==='ogt_toplu').length===1,'öğrenci ve öğretmen soruları birer istekte: '+log);ol(log.includes('ogr_zil')&&log.includes('ogr_gruplarim')&&log.includes('is_yeni_sayi')&&log.length===5,'başka oturumun sorusu karışmaz: '+log);
{const b=JSON.parse(son[log.indexOf('ogr_toplu')].body);ol(b.p_token==='t1'&&b.p_adlar.length===4,'her ad bir kez: '+JSON.stringify(b))}
ol((await p[1].json()).ben==='ogr_konularim'&&(await p[3].json()).ben==='ogr_konularim'&&(await p[2].json()).ben==='ogr_nabiz','her soran kendi cevabını alır');
ol(p[4].status===404&&(await p[4].json()).code==='PGRST202','olmayan işlev eskisi gibi görünür');ol(p[5].status===400&&(await p[5].json()).message==='Oturum bitti','hata yalnız sahibine gider');
sifir();await g('ogr_konularim',T);ol(log[0]==='ogr_konularim','tek soru doğrudan gider');
sifir();toplu='dolu';p=await Promise.all([g('ogr_konularim',T),g('ogr_nabiz',T)]);ol(p[0].status===200&&p[1].status===500&&log.join()==='ogr_toplu,ogr_konularim','sığmayan toplu istek: asıl iş tek başına yeniden sorulur, sayaç sorulmaz: '+log);AG().sus=0;
sifir();toplu='yok';p=await Promise.all([g('ogr_konularim',T),g('ogr_nabiz',T)]);ol(p.every(x=>x.status===200)&&log.length===3,'SQL 108 yoksa eski yol: '+log);sifir();await Promise.all([g('ogr_konularim',T),g('ogr_nabiz',T)]);ol(!log.includes('ogr_toplu'),'olmayan işlev bir daha denenmez');toplu='var';AG().tekSon=0;
// hata
sifir();durum=504;await g('is1');log=[];const z=await g('ogt_ornek_sayi');ol(z.status===503&&!log.length,'hata gelince sayaç sunucuya gitmez');await g('is2');ol(log.length===1,'asıl iş yine gider');simdi+=121000;durum=200;ol((await g('ogt_ornek_sayi')).status===200,'iki dakika sonra sayaç döner');
durum=0;let h=0;const ht=x=>x.catch(()=>h++);await Promise.all([ht(g('a')),ht(g('pm_okunmamis')),ht(g('b')),ht(g('ogr_konularim',T)),ht(g('ogr_profil',T))]);ol(h===5,'internet kopunca hata iletilir: '+h);durum=200;ol((await g('e')).status===200,'kopmadan sonra sıra tıkanmaz');ol(!Object.keys(AG().ayni).length,'biten istek bellekte kalmaz');
// yeniden deneme (6.93)
const Y=()=>vm.runInContext('DA_YUK',c),ara=(ms,en)=>vm.runInContext('daAra',c)(ms,en);AG().sus=0;
sifir();bozuk=3;r=await g('ogt_kaydet','{"x":2}');ol(r.status===200&&log.length===4,'sunucu dolu: kayıt kendiliğinden yeniden gönderilir: '+r.status+' '+log.length);ol(Y().k>=2,'hata gelince yoğun sayılır: '+Y().k);ol(AG().bekleyen===0,'bekleyen kalmaz');
sifir();bozukKod='kop';bozuk=1;r=await g('ogt_kaydet','{"x":3}').catch(()=>null);ol(!r&&log.length===1,'kayıt giderken bağlantı koptu: ikinci kez gönderilmez (iki kayıt olmasın)');
sifir();bozuk=2;r=await g('ogr_konularim',T);ol(r.status===200&&log.length===3,'okuma kopmada yeniden sorulur: '+log.length);
sifir();bozukKod='57014';bozuk=9;r=await g('ogt_agir');ol(r.status===504&&log.length===3,'süresi dolan ağır sorgu en çok iki kez daha: '+log.length);bozuk=0;bozukKod='PGRST003';
sifir();bozuk=99;r=await g('ogt_kaydet','{"x":4}');ol(r.status===504&&log.length===8,'sunucu hiç açılmazsa 7 denemeden sonra söylenir: '+log.length);bozuk=0;AG().sus=0;
sifir();bozuk=1;r=await Promise.all([g('ogr_nabiz',T),g('ogr_mesaj_okunmamis',T)]);ol(r[0].status===504&&log.length===1,'sayaç yeniden sorulmaz');AG().sus=0;
// sunucunun hali (6.93)
Y().k=8;ol(ara(10000)>=80000&&ara(10000,20000)<=26000,'yoğunken aralık açılır, üst sınırı aşmaz');for(let i=0;i<12;i++)await g('hizli'+i);ol(Y().k<1.3,'sunucu rahatlayınca (ya da paket yükselince) kendiliğinden sıklaşır: '+Y().k);ol(ara(10000)<17000,'rahatken eski aralık');
// istemcinin topladıkları ile SQL 108'in tanıdıkları aynı liste
{const q=fs.readFileSync(require('path').join(__dirname,'../../../../supabase/108_toplu_istek.sql'),'utf8'),[a,b]=q.split('function public.ogt_toplu(').slice(0,2).map(x=>[...x.matchAll(/when '([a-z_]+)'/g)].map(m=>m[1])),say=r=>r.source.replace(/[^|]/g,'').length;
ol(a.length===16&&a.every(x=>AG().OGR.test(x))&&say(AG().OGR)===15,'öğrenci listesi SQL ile aynı');ol(b.length===15&&b.every(x=>AG().OGT.test(x)),'öğretmen listesi SQL ile aynı')}
console.log(n+' denetim, '+k+' kusur');process.exit(k||n<20?1:0)})();
