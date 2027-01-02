// Öğretmen oyunu kapatınca öğrencide ne olur, tarayıcısız, yerel deneme veritabanıyla (önce kur.sh; MIMARI 6.58.6). Kullanım: node oyun-izni-sayfasiz.js · V=1 hepsini yazar
const kur=require('./polatcraft-taklit.js'),{db}=require('./polatcraft-db.js');
const SU='00000000-0000-4000-8000-0000000000a1',OG='00000000-0000-4000-8000-000000000003';
(async()=>{let n=0,k=0;const ol=(a,b)=>{n++;if(!a){k++;console.log('KALDI',b)}else if(process.env.V)console.log('ok',b)};
const ay=()=>JSON.stringify({kalite:0,gordu:1}),ic=S=>S.document['#pc'].innerHTML;
const bekle=async(S,f,ad,sn=14)=>{const t0=Date.now();let ok=false;while(Date.now()-t0<sn*1000){await S.kos(0.2);if(f()){ok=true;break}}ol(ok,ad+(ok?' '+((Date.now()-t0)/1000).toFixed(1)+' sn':' | '+ic(S).replace(/<[^>]+>/g,' ').slice(0,160)));return ok};
const A=kur({gercek:1,rpc:db(),depo:{da_ogr_token:'jeton1',da_pc_ayar:ay()}}),T=kur({gercek:1,rpc:db(OG),ogt:{id:OG},depo:{da_pc_ayar:ay()}}),M=kur({gercek:1,rpc:db(),depo:{da_pc_ayar:ay()}});
// giriş yoksa oynanmaz
await bekle(M,()=>/Oynamak için giriş yap/.test(ic(M)),'girişsiz kişiye giriş kartı');ol(!/data-is="yerel"/.test(ic(M)),'girişsiz kişide oyun düğmesi yok');
// açıkken tek başına oynar
await bekle(A,()=>/data-is="yerel"/.test(ic(A)),'öğrencide Tek başına oyna');A.tikla(A.document['#pc'],{is:'yerel',d:'0'});await bekle(A,()=>A.O&&A.O.hazir,'tek başına dünya açıldı',30);
A.O.git({x:40,y:70,z:40});A.O.koy([40,70,44,16]);
// öğretmen kapatır
await bekle(T,()=>/data-is="izin"/.test(ic(T)),'öğretmende düğmeler');ol(/data-v="acik"[^>]*aria-pressed="true"/.test(ic(T)),'başta Açık seçili');
T.tikla(T.document['#pc'],{is:'izin',v:'kapali',s:SU});await bekle(T,()=>/data-v="kapali"[^>]*aria-pressed="true"/.test(ic(T)),'öğretmen kapattı');
await bekle(A,()=>!A.document.body.classList.contains('pc-acik'),'açık oyun kendiliğinden kapandı',14);ol(/Öğretmenin oyunu kapattı/.test(ic(A))&&/saklandı/.test(ic(A)),'nedeni yazıyor '+ic(A).replace(/<[^>]+>/g,' ').slice(150,300));
ol(JSON.parse(A.depo.da_pc_yerel_0).d['2,2'],'yaptıkları saklandı');await bekle(A,()=>/Oyun şu an kapalı/.test(ic(A))&&!/data-is="yerel"/.test(ic(A)),'kapalıyken tek başına düğmesi yok');
// öğretmenin açtığı sınıf dünyası yine açılır
T.tikla(T.document['#pc'],{is:'ac',dk:'20',s:SU});await bekle(A,()=>/data-is="sinif" data-d="5">Oyna/.test(ic(A))&&!/data-is="yerel"/.test(ic(A)),'kapalıyken öğretmenin açtığı sınıf dünyası var, tek başına yok');
T.tikla(T.document['#pc'],{is:'izin',v:'acik',s:SU});await bekle(A,()=>/data-is="yerel"/.test(ic(A)),'açınca tek başına düğmesi geri geldi');
T.tikla(T.document['#pc'],{is:'izin',v:'ders',s:SU});await bekle(T,()=>/ders saati programında yok/.test(ic(T)),'programsız şubede uyarı');
T.tikla(T.document['#pc'],{is:'izin',v:'acik',s:SU});await T.kos(0.6);T.tikla(T.document['#pc'],{is:'ac',dk:'0',s:SU});await T.kos(0.6);
console.log(n+' denetim, '+k+' kusur');process.exit(k||n<14?1:0)})().catch(e=>{console.log('HATA',e.stack.split('\n').slice(0,6).join('\n'));process.exit(1)});
