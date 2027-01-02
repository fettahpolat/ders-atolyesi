// PolatCraft'ın gerçek oyun kodunu tarayıcısız çalıştırır: taklit sayfa, taklit çizim, sanal saat (MIMARI 6.58.4).
// kur({depo, rpc, gercek}): depo localStorage, rpc sunucu yerine geçen işlev, gercek: true ise gerçek saat. polatcraft-sayfasiz.js ve polatcraft-iki-sayfasiz.js kullanır.
const fs=require('fs'),vm=require('vm'),K=require('path').join(__dirname,'../../../..');
module.exports=function(o={}){
let t=o.gercek?Date.now():1.75e12, sira=[], no=0; const depo=o.depo||{};
const D=class extends Date{constructor(...a){a.length?super(...a):super(t)} static now(){return t}};
function st(f,ms){sira.push({id:++no,an:t+(ms||0),f});return no} function ct(id){sira=sira.filter(s=>s.id!==id)}
let raf=[];
function islet(){for(let g=0;g<2000;g++){sira.sort((a,b)=>a.an-b.an||a.id-b.id);if(!sira.length||sira[0].an>t)break;const s=sira.shift();s.f()}}
const ctx2=()=>new Proxy({canvas:{},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(200)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:9}),createPattern:()=>({})},{get:(o,k)=>k in o?o[k]:(typeof k==='string'?()=>{}:undefined),set:(o,k,v)=>{o[k]=v;return true}});
const gl=new Proxy({getShaderPrecisionFormat:()=>({precision:23}),getShaderParameter:()=>true,getProgramParameter:(p,a)=>a==='ACTIVE'?0:1,getActiveUniform:()=>({name:'x'}),getExtension:()=>null,createBuffer:()=>({}),createProgram:()=>({}),createShader:()=>({}),createTexture:()=>({}),getUniformLocation:()=>({}),ACTIVE_UNIFORMS:'ACTIVE'},{get:(o,k)=>k in o?o[k]:/^[A-Z_0-9]+$/.test(String(k))?String(k):()=>{}});
function El(tag,cls){const L={},c={};const e={tagName:(tag||'DIV').toUpperCase(),_cls:cls||'',style:{},dataset:{},hidden:false,innerHTML:'',textContent:'',clientWidth:900,clientHeight:600,offsetWidth:9,children:[],attrs:{},
 classList:{s:new Set(),add(x){this.s.add(x)},remove(x){this.s.delete(x)},toggle(x,a){a===undefined&&(a=!this.s.has(x));a?this.s.add(x):this.s.delete(x)},contains(x){return this.s.has(x)}},
 get className(){return this._cls},set className(v){this._cls=v}, get firstChild(){return this._f||(this._f=El('i'))}, 
 querySelector(s){return c[s]||(c[s]=El('div',s))},querySelectorAll(){return []},addEventListener(a,f){(L[a]=L[a]||[]).push(f)},removeEventListener(a,f){L[a]=(L[a]||[]).filter(x=>x!==f)},
 _ol(a,v){(L[a]||[]).slice().forEach(f=>f(Object.assign({type:a,preventDefault(){},stopPropagation(){},target:e},v)))},appendChild(x){this.children.push(x)},remove(){this.yok=true},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(){},focus(){},click(){},closest(){return null},
 getContext:(k)=>/webgl/.test(k)?gl:ctx2(),toDataURL:()=>'data:,',toBlob:f=>f(null),getBoundingClientRect:()=>({left:0,top:0,width:900,height:600}),setPointerCapture(){},requestPointerLock(){document.pointerLockElement=e;document._ol('pointerlockchange')}};return e}
const document=El('document');Object.assign(document,{body:El('body'),documentElement:El('html'),hidden:false,createElement:t=>El(t),getElementById:id=>id==='da-canli'?null:(document['#'+id]=document['#'+id]||El('div')),pointerLockElement:null,exitPointerLock(){document.pointerLockElement=null},fullscreenElement:null});
document.querySelector=s=>/script/.test(s)?{src:'x'}:El('div');
const window=El('window');const hata=[];
const g={document,window,Date:D,performance:{now:()=>t-1.75e12},setTimeout:st,clearTimeout:ct,setInterval:()=>0,clearInterval(){},requestAnimationFrame:f=>{raf.push(f)},navigator:{hardwareConcurrency:4,deviceMemory:8},localStorage:{getItem:k=>k in depo?depo[k]:null,setItem:(k,v)=>{depo[k]=String(v)},removeItem:k=>{delete depo[k]}},atob:s=>Buffer.from(s,'base64').toString('latin1'),URL,console,Math,JSON,Promise,Image:function(){},
 daHx:s=>String(s),daGeriEk:()=>'',daSg:()=>'<svg>',daAcik:()=>!!o.rpc,daSupa:()=>Promise.resolve({rpc:o.rpc}),daBen:()=>Promise.resolve({ben:o.ogt,profil:{durum:'aktif'}}),DA:{_sb:{rpc:o.rpc}},matchMedia:()=>({matches:false}),daHaftaKonum:()=>o.hafta||null};
Object.assign(window,{DA_DENE:1,matchMedia:g.matchMedia,devicePixelRatio:1,scrollTo(){},addEventListener:window.addEventListener});
const c=vm.createContext(g);
['pc-dunya','pc-motor','pc-macera','pc-yasam','pc-guc','pc-carsi','pc-tus','hafta-dizin','pc-gorev','polatcraft'].forEach(f=>vm.runInContext(fs.readFileSync(K+'/js/'+f+'.js','utf8'),c,{filename:f+'.js'}));
const S={g,window,document,depo,hata,El,
 async kos(sn,f){if(o.gercek){const b=Date.now();for(let i=0;Date.now()-b<sn*1000;i++){t=Date.now();islet();const r=raf;raf=[];r.forEach(q=>q(t-1.75e12));if(f&&f(i)===false)return i;await new Promise(q=>setTimeout(q,12))}return}const n=Math.ceil(sn*60);for(let i=0;i<n;i++){t+=1000/60;islet();const r=raf;raf=[];r.forEach(q=>q(t-1.75e12));if(f&&f(i)===false)return i;await null;if(i%6===0)await new Promise(q=>setImmediate(q))}return n},
 get O(){return window.DA_PC},tikla(kap,ds){const b={dataset:ds,disabled:false,textContent:'',classList:{add(){}},closest:()=>b};kap._ol('click',{target:{closest:s=>b}});return b},
 pan(){return S.kap().querySelector('.pc-pan')},kap(){return document.body.children[document.body.children.length-1]},haber(){return S.kap().querySelector('.pc-hbr').textContent},ic(){return S.pan().innerHTML},
 tus(code,bas=true,ek){document._ol(bas?'keydown':'keyup',Object.assign({code,key:code.replace('Key','')},ek))}};
vm.runInContext('initPolatcraft()',c);return S};
