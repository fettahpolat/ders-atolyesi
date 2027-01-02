// Sahte Google Drive ve Supabase (yerel psql): kurye.js ve kurye-ekran.js denemelerinin dış dünyası.
const {spawn}=require('child_process');
const {Response}=require('miniflare');
const sql=q=>new Promise(k=>{const c=spawn('psql',['-h','/tmp','-p','5499','-U','postgres','-d','deneme','-Atq','-f','-']);let o='',x='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>x+=d);c.on('close',()=>k([/ERROR/.test(x)?x.split('ERROR:')[1].split('\n')[0].trim():'',o.trim()]));c.stdin.end(q+';')});
const EK=require('crypto').randomBytes(5).toString('hex'); // kimlikler önceki denemeden kalanla çakışmasın
const G={f:{},s:{},n:0,kop:0,dolu:false,bozuk:false,yetim:0,log:[]};
const lit=v=>v===null?'null':Array.isArray(v)?`'{${v.join(',')}}'`:typeof v==='number'?v:`'${String(v).replace(/'/g,"''")}'`;
const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json',...h}});
async function dis(r){
  const u=new URL(r.url);
  if(u.hostname.endsWith('supabase.co')){
    const f=u.pathname.split('/').pop(),d=JSON.parse(await r.text());
    const uid=(r.headers.get('authorization')||'').replace('Bearer ','');let id='';
    if(uid)id=JSON.parse(Buffer.from(uid.split('.')[1],'base64url')).sub;
    const [e,o]=await sql(`${id?`set t.uid='${id}'; set role authenticated; `:'set role anon; '}select coalesce(to_json(x),'null') from public.${f}(${Object.entries(d).map(([k,v])=>k+'=>'+lit(v)).join(',')}) x`);
    return e?J({message:e},400):J(o?JSON.parse(o):null);
  }
  if(u.hostname==='oauth2.googleapis.com'){const p=new URLSearchParams(await r.text());if(G.bozuk)return J({error:'invalid_grant'},400);return J({access_token:'izin',expires_in:3600,refresh_token:p.get('code')?'yen':undefined,scope:'https://www.googleapis.com/auth/drive.file'})}
  if(u.pathname.includes('/about'))return J({storageQuota:{usage:'1000000000',limit:'16106127360'},user:{permissionId:'77',emailAddress:'deneme@ornek.test'}});
  if(u.pathname==='/upload/drive/v3/files'&&u.searchParams.get('uploadType')==='multipart'){ // öğrenci dosyası (80)
    if(G.dolu)return J({error:{errors:[{reason:'storageQuotaExceeded'}]}},403);
    const g=Buffer.from(await r.arrayBuffer()),sn='--'+/boundary=(.+)$/.exec(r.headers.get('content-type'))[1],i=g.indexOf('\r\n\r\n')+4,j=g.indexOf('\r\n'+sn,i),k=g.indexOf('\r\n\r\n',j)+4,l=g.lastIndexOf('\r\n'+sn+'--');
    let b=g.subarray(k,l);if(G.kirp)b=b.subarray(1);const id='dosya'+EK+(++G.n);G.f[id]={...JSON.parse(g.subarray(i,j)),b};if(G.arada){await G.arada();G.arada=null}
    return J({id,md5Checksum:require('crypto').createHash('md5').update(b).digest('hex')});
  }
  if(u.pathname==='/upload/drive/v3/files'&&r.method==='POST'){if(G.dolu)return J({error:{errors:[{reason:'storageQuotaExceeded'}]}},403);const m=await r.json(),id='s'+(++G.n);G.s[id]={m,n:+r.headers.get('x-upload-content-length'),b:Buffer.alloc(0)};return new Response('',{status:200,headers:{location:'https://www.googleapis.com/upload/oturum/'+id}})}
  if(u.pathname.startsWith('/upload/oturum/')){
    const s=G.s[u.pathname.split('/').pop()],cr=r.headers.get('content-range'),m=/bytes (\d+)-(\d+)\/(\d+)/.exec(cr);
    if(m){const b=Buffer.from(await r.arrayBuffer());G.log.push(cr+' cl='+r.headers.get('content-length')+' '+b.length);
      if(G.kop===1){G.kop=0;s.b=Buffer.concat([s.b,b.subarray(0,262144*2)]);return new Response('',{status:503})} // yarım aldı, sonra koptu
      if(+m[1]!==s.b.length)return new Response('',{status:400});s.b=Buffer.concat([s.b,b])}
    if(s.b.length<s.n)return new Response(null,{status:308,headers:s.b.length?{range:'bytes=0-'+(s.b.length-1)}:{}});
    if(!s.id){s.id='dosya'+EK+(++G.n);G.f[s.id]={...s.m,b:s.b}}
    if(G.kop===2){G.kop=0;return new Response('',{status:502})} // bitti ama yanıt kayboldu
    return J({id:s.id,size:String(s.b.length)});
  }
  if(u.pathname==='/drive/v3/files'&&r.method==='GET'){const i=/value='(\w+)'/.exec(u.searchParams.get('q'))[1];return J({files:Object.entries(G.f).filter(([,f])=>f.appProperties.da===i).map(([id])=>({id}))})}
  if(u.pathname==='/drive/v3/files'&&r.method==='POST'){const id='klasor'+EK+(++G.n);G.f[id]=await r.json();return J({id})}
  const id=u.pathname.split('/').pop(),f=G.f[id];
  if(!f)return J({},404);
  if(r.method==='PATCH'){f.trashed=true;return J({id})}
  if(r.method==='DELETE'){delete G.f[id];G.yetim++;return new Response(null,{status:204})}
  const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');
  if(m){const a=+m[1],b=Math.min(m[2]?+m[2]:f.b.length-1,f.b.length-1);if(a>=f.b.length)return new Response('',{status:416});return new Response(f.b.subarray(a,b+1),{status:206,headers:{'content-range':`bytes ${a}-${b}/${f.b.length}`,'content-length':String(b-a+1)}})}
  return new Response(f.b,{headers:{'content-length':String(f.b.length)}});
}
module.exports={dis,G,sql};
