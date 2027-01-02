// Veritabanı isteklerinin sırası (MIMARI 6.90): en çok 3 birlikte, sayaç en sonda ve tek, hata gelince sayaç susar, giriş beklemez. Kullanım: node ag-sira.js
const fs=require('fs'),vm=require('vm'),s=fs.readFileSync(require('path').join(__dirname,'../../../../js/site.js'),'utf8');const kod=s.slice(s.indexOf('var DA_AG ='),s.indexOf('function daSupa()'));
let giden=0,enCok=0,log=[],durum=200,simdi=1e6;const bek=ms=>new Promise(r=>setTimeout(r,ms));
const c=vm.createContext({Promise,Math,Response,setTimeout,Date:{now:()=>simdi},fetch:(u)=>{const ad=u.split('/').pop();giden++;enCok=Math.max(enCok,giden);log.push(ad);return bek(10).then(()=>{giden--;if(durum===0)throw new Error('kopuk');return new Response('{"a":1}',{status:durum})})}});vm.runInContext(kod,c);
const g=(ad,b)=>vm.runInContext('daAg',c)('https://x/rest/v1/rpc/'+ad,{body:b||'{}'});let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}};
(async()=>{let r=[g('ogr_mesaj_okunmamis'),...Array.from({length:12},(_,i)=>g('is'+i)),g('ogr_mesaj_okunmamis'),g('ogr_nabiz')];r=await Promise.all(r);ol(enCok===3,'en çok 3 istek birlikte: '+enCok);ol(log.length===14,'aynı sayaç bir kez gitti: '+log.length);ol(log[13]==='ogr_nabiz','sayaç en sonda');
ol((await r[0].json()).a===1&&(await r[13].json()).a===1,'iki soran da cevabı okur');
log=[];enCok=0;const y=Array.from({length:6},(_,i)=>g('is'+i));g('ogr_giris');ol(log.includes('ogr_giris'),'giriş sıra beklemez');await Promise.all(y);
durum=504;await g('is1');log=[];const z=await g('ogt_ornek_sayi');ol(z.status===503&&!log.length,'hata gelince sayaç sunucuya gitmez');await g('is2');ol(log.length===1,'asıl iş yine gider');simdi+=121000;durum=200;ol((await g('ogt_ornek_sayi')).status===200,'iki dakika sonra sayaç döner');
durum=0;let h=0;await Promise.all([g('a').catch(()=>h++),g('pm_okunmamis').catch(()=>h++),g('b').catch(()=>h++),g('d').catch(()=>h++)]);ol(h===4,'internet kopunca hata iletilir');durum=200;ol((await g('e')).status===200,'kopmadan sonra sıra tıkanmaz');
console.log(n+' denetim, '+k+' kusur');process.exit(k||n<10?1:0)})();
