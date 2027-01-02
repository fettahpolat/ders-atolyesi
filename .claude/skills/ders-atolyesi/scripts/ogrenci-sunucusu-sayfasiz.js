// Öğrenci sunucu açar, arkadaşını çağırır, aynı haritada oynarlar; öğretmen bakar, kapatır. Tarayıcısız, yerel deneme veritabanıyla (önce kur.sh; MIMARI 6.58.7). V=1 hepsini yazar
const kur=require('./polatcraft-taklit.js'),{db}=require('./polatcraft-db.js');
const SU='00000000-0000-4000-8000-0000000000a1',OG='00000000-0000-4000-8000-000000000003',B2='00000000-0000-4000-8000-0000000000b2',B3='00000000-0000-4000-8000-0000000000b3';
(async()=>{let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}else if(process.env.V)console.log('ok',b)};
const ay=()=>JSON.stringify({kalite:0,gordu:1}),ic=S=>S.document['#pc'].innerHTML,duz=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const O=(j)=>kur({gercek:1,rpc:db(),depo:{da_ogr_token:j,da_pc_ayar:ay()}}),A=O('jeton1'),B=O('jeton2'),C=O('jeton3'),T=kur({gercek:1,rpc:db(OG),ogt:{id:OG},depo:{da_pc_ayar:ay()}}),H=[A,B,C,T];
const kos=sn=>Promise.all(H.map(S=>S.kos(sn))),bekle=async(f,ad,sn=14)=>{const t0=Date.now();let ok=false;while(Date.now()-t0<sn*1000){await kos(0.2);if(f()){ok=true;break}}ol(ok,ad+' '+((Date.now()-t0)/1000).toFixed(1)+' sn'+(ok?'':' | '+H.map(S=>duz(ic(S)).slice(0,90)).join(' || ')));return ok},tik=(S,d)=>S.tikla(S.document['#pc'],d),acik=S=>S.document.body.classList.contains('pc-acik');
await bekle(()=>/Sunucu aç/.test(ic(A))&&/Oynarsın|Oyun/.test(ic(T)+'Oyun'),'öğrencide Sunucu aç');
tik(A,{is:'sn-form'});await bekle(()=>/İpek Örnek/.test(ic(A))&&!/Çınar/.test(ic(A)),'arkadaş listesi, kendisi yok');ol(/data-dk="40" aria-pressed="true"/.test(ic(A)),'süre 40 dakika seçili');
tik(A,{is:'sn-dk',dk:'20'});tik(A,{is:'sn-kisi',k:B2});ol(/data-dk="20" aria-pressed="true"/.test(ic(A))&&/\(1 arkadaş\)/.test(ic(A)),'süre ve arkadaş seçildi');
tik(A,{is:'sn-tamam'});await bekle(()=>acik(A)&&A.O&&A.O.hazir,'sunucu açıldı, kuran içeride',25);ol(A.O.ag.kuran&&A.O.kalan>1100&&A.O.kalan<=1200,'süresi 20 dakika '+A.O.kalan);
await bekle(()=>/Çınar Deneme seni sunucusuna çağırdı/.test(ic(B)),'çağrılan görüyor');ol(!/çağırdı/.test(ic(C)),'çağrılmayan görmüyor');
const no=ic(B).match(/data-is="sn-gir" data-o="(\d+)"/)[1];tik(B,{is:'sn-gir',o:no});await bekle(()=>B.O&&B.O.hazir&&B.O.M.eksik===0&&A.O.M.eksik===0,'çağrılan katıldı',30);
await bekle(()=>Object.values(A.O.kisiler).some(p=>p.ad==='İpek Örnek'),'birbirlerini görüyorlar');for(const S of [A,B])S.O.dunyaAc(0);await bekle(()=>[A,B].every(S=>S.O.hazir&&S.O.M.eksik===0),'ikisi Yeşil Vadi\'de',30);
for(const [S,x] of [[A,40],[B,43]])S.O.git({x:x,y:75,z:40});await kos(1.4);A.O.koy([41,70,41,16]);await bekle(()=>B.O.M.blok(41,70,41)===16,'birinin bloğu öbüründe');B.O.koy([42,70,41,18]);await bekle(()=>A.O.M.blok(42,70,41)===18,'öbürününki de onda');
await bekle(()=>/Senin sunucun/.test(A.kap().querySelector('.pc-bilgi').innerHTML)&&/Sunucu: Çınar/.test(B.kap().querySelector('.pc-bilgi').innerHTML),'bilgi kutusunda sunucu yazıyor');ol(/data-p="sunucu"/.test(A.kap().querySelector('.pc-dgm').innerHTML)&&!/data-p="sunucu"/.test(B.kap().querySelector('.pc-dgm').innerHTML),'Sunucu düğmesi yalnız kuranda');
// öğretmen
await bekle(()=>/Öğrencilerin açtığı sunucular/.test(ic(T))&&/içeride 2 kişi/.test(ic(T)),'öğretmen sunucuyu görüyor');T.tikla(T.document['#pc'],{is:'ogt-sn',o:no,ad:'Çınar Deneme'});await bekle(()=>T.O&&T.O.hazir,'öğretmen girdi',25);ol(!/data-p="kisi"/.test(T.kap().querySelector('.pc-dgm').innerHTML),'öğretmende sınıf yönetimi düğmesi yok');T.O.cik();await kos(0.6);
// tek başına oynayana haber; çağrıyı değiştirme
tik(C,{is:'yerel',d:'0'});await bekle(()=>C.O&&C.O.hazir,'üçüncü öğrenci tek başına oynuyor',20);
A.O.panel('sunucu');A.tikla(A.pan(),{is:'sn-form'});await bekle(()=>/Işık/.test(A.ic()),'oyun içinde arkadaş listesi');A.tikla(A.pan(),{is:'sn-kisi',k:B2});A.tikla(A.pan(),{is:'sn-kisi',k:B3});A.tikla(A.pan(),{is:'sn-tamam'});
await bekle(()=>!acik(B)&&/davetli değilsin/.test(ic(B)),'çağrısı geri alınan çıktı');await bekle(()=>/seni sunucusuna çağırdı/.test(C.haber()),'tek başına oynayana haber geldi',16);
C.O.cik();await bekle(()=>/Çınar Deneme seni sunucusuna çağırdı/.test(ic(C)),'çıkınca Katıl görünüyor');tik(C,{is:'sn-gir',o:no});await bekle(()=>C.O&&C.O.hazir,'üçüncü öğrenci katıldı',25);
A.tikla(A.pan(),{is:'sn-sure',dk:'60'});await bekle(()=>A.O.kalan>3500,'süre uzadı');
// öğretmen oyunu kapatınca sunucu da kapanır
tik(T,{is:'izin',v:'kapali',s:SU});await bekle(()=>!acik(A)&&!acik(C),'öğretmen oyunu kapatınca sunucudakiler çıktı');await bekle(()=>[A,C].every(S=>/Oyun şu an kapalı/.test(ic(S))&&!/Sunucu/.test(ic(S).replace(/Sunucu kapandı/,''))),'kapalıyken sunucu bölümü yok');
tik(T,{is:'izin',v:'acik',s:SU});await bekle(()=>/Sunucumu yeniden aç/.test(ic(A)),'açılınca yeniden açabiliyor');tik(A,{is:'sn-form'});await bekle(()=>/Işık[^<]*(<small>[^<]*<\/small>)?<\/button>/.test(ic(A))&&/\(1 arkadaş\)/.test(ic(A)),'eski çağrılar seçili');tik(A,{is:'sn-tamam'});await bekle(()=>A.O&&A.O.hazir,'yeniden açıldı',25);
A.O.dunyaAc(0);await bekle(()=>A.O.hazir&&A.O.M.eksik===0&&A.O.M.blok(41,70,41)===16,'yaptıkları duruyor',30);A.O.panel('sunucu');A.tikla(A.pan(),{is:'sn-kapa'});ol(acik(A),'bir basışta kapanmıyor');
await bekle(()=>/Öğrencilerin açtığı/.test(ic(T)),'öğretmende yine listede');T.tikla(T.document['#pc'],{is:'ogt-sn-kapat',o:no});await bekle(()=>!acik(A)&&/Sunucu kapandı/.test(ic(A)),'öğretmen sunucuyu kapattı');
console.log(n+' denetim, '+k+' kusur');process.exit(k||n<34?1:0)})().catch(e=>{console.log('HATA',e.stack.split('\n').slice(0,6).join('\n'));process.exit(1)});
