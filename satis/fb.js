/* Lubezone satış proqramı — Firebase adapteri.
   Proqramın öz kodu dəyişmir: o, window.claude.use('db' | 'downloads' | 'user' | 'sample') çağırır;
   bu fayl həmin çağırışları Firebase-ə (lubezone-4aeb1) yönləndirir. */
(function(){
  const OWNERS=['mammadovelshan25101986@gmail.com','rovsenproqram@gmail.com'];
  const CFG={apiKey:"AIzaSyD_QzAItO-O6zAludXfAsSfINKRwwPXtKM",authDomain:"lubezone-4aeb1.firebaseapp.com",projectId:"lubezone-4aeb1",storageBucket:"lubezone-4aeb1.firebasestorage.app",messagingSenderId:"337262683354",appId:"1:337262683354:web:6dd8f051a5a3b2426d71e3"};
  const V='11.1.0',U=m=>`https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
  let F=null;
  /* iki bölmə: EH = Ehtiyat hissələri. Oradan yalnız eh_* kolleksiyaları oxunur və yazılır; tək ortaq şey giriş parollarıdır (cfg/pw, rpw, spw) */
  const EH=!!window.EH,PWI=['pw','rpw','spw'],colN=(c,id)=>!EH?c:c==='cfg'&&PWI.includes(id)?'cfg':'eh_'+c;
  /* Android tətbiqinin içində: fayl yükləmə və "Paylaş" telefonun öz paylaşma pəncərəsi ilə */
  const NAT=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()&&window.Capacitor.Plugins;
  const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
  async function natShare(files,title){const u=[];for(const f of files){const w=await NAT.Filesystem.writeFile({path:(f.name||'fayl').replace(/[\\/:*?"<>|]/g,'-'),data:await b64(f),directory:'CACHE'});u.push(w.uri)}
    try{await NAT.Share.share({title:title||'Lubezone',files:u})}catch(e){if(!/cancel/i.test(String(e&&e.message)))throw e}}
  if(NAT&&NAT.Share&&NAT.Filesystem){navigator.canShare=()=>true;navigator.share=o=>natShare((o&&o.files)||[],o&&o.title)}
  const ready=(async()=>{
    const [A,Au,Fs]=await Promise.all([import(U('app')),import(U('auth')),import(U('firestore'))]);
    const app=A.initializeApp(CFG);
    let db;try{db=Fs.initializeFirestore(app,{localCache:Fs.persistentLocalCache({tabManager:Fs.persistentMultipleTabManager()})})}catch(e){db=Fs.getFirestore(app)}
    const auth=Au.getAuth(app);
    F={Au,Fs,db,auth};
    await auth.authStateReady();
    return F;
  })();
  /* giriş ekranı */
  function gate(msg){
    let g=document.getElementById('fbGate');
    if(!g){g=document.createElement('div');g.id='fbGate';
      g.innerHTML='<div style="background:#fff;color:#10201c;border-radius:18px;padding:28px 26px;width:min(400px,92vw);text-align:center;box-shadow:0 20px 60px #0006;font:16px system-ui,sans-serif"><h2 style="margin:0 0 6px;font-size:24px"><b style="color:#d9a400">Lubezone</b> satış proqramı</h2><p id="fbGateT" style="color:#5b6b66;margin:0 0 16px"></p><button id="fbGateB" style="width:100%;min-height:50px;border:0;border-radius:10px;background:#00463c;color:#fff;font:600 18px system-ui,sans-serif;cursor:pointer">Google ilə daxil ol</button></div>';
      g.style.cssText='position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:radial-gradient(120% 140% at 85% 0%,#0d6b57 0%,#00463c 45%,#00332c 100%)';
      (document.body||document.documentElement).appendChild(g);
      g.querySelector('#fbGateB').onclick=async()=>{const f=await ready;try{if(NAT){let r;const FA=NAT.FirebaseAuthentication;try{r=await FA.signInWithGoogle()}catch(e1){if(/cancel/i.test(String(e1&&(e1.message||e1.code)||'')))throw e1;r=await FA.signInWithGoogle({useCredentialManager:false})}await f.Au.signInWithCredential(f.auth,f.Au.GoogleAuthProvider.credential(r.credential.idToken))}else await f.Au.signInWithPopup(f.auth,new f.Au.GoogleAuthProvider())}catch(e){gate('Giriş alınmadı ('+(e.code||e.message)+'). Yenidən basın.')}};
    }
    g.querySelector('#fbGateT').textContent=msg||'Davam etmək üçün dükanın Google hesabı ilə daxil olun.';
    g.style.display='grid';
  }
  const ungate=()=>{const g=document.getElementById('fbGate');if(g)g.style.display='none'};
  const authed=new Promise(res=>{ready.then(f=>{f.Au.onAuthStateChanged(f.auth,u=>{
    if(u&&OWNERS.includes(u.email)&&u.emailVerified){ungate();res(f)}
    else if(u){gate(u.email+' hesabının bu proqrama icazəsi yoxdur.');f.Au.signOut(f.auth)}
    else{const go=()=>gate();document.body?go():document.addEventListener('DOMContentLoaded',go)}
  })}).catch(e=>{const go=()=>gate('Firebase yüklənmədi. İnterneti yoxlayıb səhifəni yeniləyin.');document.body?go():document.addEventListener('DOMContentLoaded',go)})});
  /* Firestore-un qəbul etmədiyi quruluşlar {_j:"JSON"} kimi; yolverilməz ID "_x_"+kod, əsl ID _id-də (köçürmə aləti ilə eyni qayda) */
  function bad(v,inArr){if(v===undefined||(typeof v==='number'&&!isFinite(v))||typeof v==='function')return true;if(Array.isArray(v)){if(inArr)return true;return v.some(x=>bad(x,true))}if(v&&typeof v==='object'){for(const k in v){if(k===''||/^__.*__$/.test(k)||bad(v[k],false))return true}}return false}
  const enc=v=>(v===null||typeof v!=='object'||Array.isArray(v)||bad(v,false))?{_j:JSON.stringify(v===undefined?null:v)}:v;
  const okId=id=>id&&id!=='.'&&id!=='..'&&!id.includes('/')&&!/^__.*__$/.test(id)&&new Blob([id]).size<1400;
  const sid=id=>okId(id)?id:'_x_'+encodeURIComponent(id).replace(/\./g,'%2E');
  const dec=(id,d)=>{let v=d;const oid=d&&d._id;if(d&&d._j!==undefined){try{v=JSON.parse(d._j)}catch(e){v=null}}else if(oid!==undefined){v={...d};delete v._id}return [oid!==undefined?oid:id,v]};
  /* yazma: serverin cavabını 1.5 san gözləyir, internet yoxdursa növbəyə qalır və sonra özü göndərilir */
  /* internet zəif olanda yazılar cihazda saxlanır və özü gedir; aşağıdakı ⏳ yazısı sahibin istəyi ilə götürülüb (28.12.2026) */
  const wr=p=>{p.catch(e=>{console.error('[fb]',e);alert('Bazaya yazılmadı: '+(e.code||e.message))});return Promise.race([p,new Promise(r=>setTimeout(r,1500))])};

  /* ---- Müştəri tətbiqi üçün məlumat: masinlar/{nömrə}, katalog/hamisi ----
     Maşını yalnız SONUNCU servisdə yazılan telefon və parkın sahibi görür; sahib "Müştəri tətbiqi" pəncərəsində telefonu əllə dəyişə bilər (masinph/{nömrə}).
     Müştəriyə maya, ustaya verilən pul, usta adı, ödəniş növü, qeyd GETMİR. */
  const LZ={};let csT=0,csBusy=false;
  const normPl=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const prettyPl=x=>{const n=normPl(x),m=n.match(/^(\d{2})([A-Z]{2})(\d{3})$/);return m?`${m[1]}-${m[2]}-${m[3]}`:String(x||'').trim().toUpperCase()};
  const normPh=v=>{let d=String(v||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('994'))d=d.slice(3);if(d.startsWith('0'))d=d.slice(1);return /^\d{9}$/.test(d)?'+994'+d:''};
  const r2=x=>Math.round((+x||0)*100)/100,LIQ=new Set(['oil','afr','gbo','bf']);
  const isLab=i=>!i.id&&/i̇?şçilik|iscilik/i.test(String(i.n||'').replace(/İ/g,'i'));
  const CATN={oil:'Mühərrik yağı',of:'Yağ filtri',af:'Hava filtri',cf:'Salon filtri',ff:'Yanacaq filtri',afr:'Antifriz',gbo:'Sürət qutusu yağı',gbf:'Sürət qutusu filtri',bf:'Əyləc mayesi'};
  /* müştəri nəyin dəyişdiyini görsün: c = kateqoriya, m = malın adı; n-in əvvəlinə də yazılır (tətbiqin köhnə versiyası n-i göstərir) */
  const itemRow=i=>{const o=itemRow0(i);if(!o)return o;const p=(LZ.products||{})[i.id],c=CATN[i.k]||(p&&p.c)||'';if(c&&c.toLocaleLowerCase('az')!==o.n.toLocaleLowerCase('az')){o.c=c;o.m=o.n;o.n=c+': '+o.n}return o};
  const itemRow0=i=>{const n=String(i.n||'').trim();if(!n||isLab(i))return null;
    if(!i.id&&(i.own||/^\+/.test(n))){const L={oil:'Mühərrik yağı',of:'Yağ filtri',af:'Hava filtri',cf:'Salon filtri',ff:'Yanacaq filtri'};return {n:n==='+'?(L[i.k]||'Məhsul'):n.replace(/^\+\s*/,''),x:'özünüz gətirmisiniz'}}
    const lit=i.lit!=null?+i.lit:null,q=+i.q||1,o={n,s:r2((+i.p||0)*q)};if(lit&&(LIQ.has(i.k)||/\d\s*(l|lt|ml)\b/i.test(n)))o.x=lit+' L';else if(q!==1)o.x=q+' əd';return o};
  function allSvc(){const o={};for(const d of Object.values(LZ.hist||{})){let L;try{L=JSON.parse(d.d||'[]')}catch(e){continue}
      for(const [no,t,pl,car,km,,tot,,dm,it] of L)o['ax'+no]={t,items:(it||[]).map(([k,n,p,lit])=>({k,n,p:+p||0,q:1,lit})),dm:+dm||0,total:tot,svc:{plate:pl,car:car||'',km}}}
    const del=new Set((LZ.cfg&&LZ.cfg.hdel&&LZ.cfg.hdel.ids)||[]);{const np=(LZ.cfg&&LZ.cfg.hpl&&LZ.cfg.hpl.ids)||{};for(const id in np)if(o[id])o[id].svc.plate=np[id]}for(const [id,s] of Object.entries(LZ.sales||{}))o[id]=s;for(const id of del)delete o[id];return o}
  /* maşına uyğun mallar: hər növ üzrə sonuncu qoyulan mal və kataloqdakı qarşılığı (filtr: eyni mal + ortaq OEM kodu; yağ: eyni yağ, istənilən həcm) */
  const UYK=['oil','of','af','cf','ff','gbf','gbo'],nk=x=>String(x||'').toLowerCase().replace(/İ/g,'i').replace(/[^a-z0-9]/g,''),
    oilK=n=>nk(String(n||'').replace(/\([^)]*\)/g,' ').replace(/\d+(?:[.,]\d+)?\s*(?:ml|litr|ltr|lt|l)(?![a-z])/gi,' ')),oemK=p=>[...String(p.oem||'').split(/[,;\n]+/),p.k].map(nk).filter(x=>x.length>=5);
  function uyMap(){const N={},O={},C={};for(const [id,p] of Object.entries(LZ.products||{})){if(!p||!p.n||!(+p.p>0))continue;N[nk(p.n)]=id;if(p.c===CATN.oil||p.c===CATN.gbo)(O[p.c+oilK(p.n)]=O[p.c+oilK(p.n)]||[]).push(id);else for(const x of oemK(p))(C[p.c+x]=C[p.c+x]||[]).push(id)}return {N,O,C}}
  function uyFor(k,i,M){const P=LZ.products||{},c=CATN[k],me=P[i.id]&&+P[i.id].p>0?i.id:M.N[nk(i.n)];let L=[];if(k==='oil'||k==='gbo')L=M.O[c+oilK(me?P[me].n:i.n)]||[];else if(me&&P[me].c===c)L=[me,...oemK(P[me]).flatMap(x=>M.C[c+x]||[])];
    L=[...new Set(L)].filter(x=>P[x]&&P[x].c===c);return L.sort((a,b)=>(b===me)-(a===me)||P[a].p-P[b].p).slice(0,12)}
  function csBuild(){const cars={},UM=uyMap();
    for(const s of Object.values(allSvc())){if(!s||!s.svc||!s.svc.plate)continue;const k=normPl(s.svc.plate);if(!k)continue;
      const c=cars[k]=cars[k]||{plate:prettyPl(s.svc.plate),mk:'',md:'',yr:null,visits:[],lt:0,pt:0,ph:'',pk:'',pkt:0};const v=s.svc,ph=normPh(v.ph);
      if(ph&&s.t>=c.pt){c.pt=s.t;c.ph=ph}
      if('park' in v&&s.t>=c.pkt){c.pkt=s.t;c.pk=v.park||''}
      if(s.t>=c.lt){c.lt=s.t;if(v.mk||v.md){c.mk=v.mk||'';c.md=v.md||''}else if(v.car&&!c.mk)c.mk=v.car;if(v.yr)c.yr=v.yr}
      if(v.vin&&s.t>=(c.vt||0)){c.vt=s.t;c.vin=v.vin}
      const its=s.items||[],lab=r2(its.filter(isLab).reduce((a,i)=>a+(+i.p||0)*(+i.q||1),0)),vis={t:s.t,items:its.map(itemRow).filter(Boolean)};
      for(const i of its)if(UYK.includes(i.k)&&!i.own&&nk(i.n).length>2&&!/^\+/.test(String(i.n))){const u=c.uy=c.uy||{};(u[i.k]=u[i.k]||[]).push({t:s.t,i})}
      if(lab>0)vis.lab=lab;if(+s.dm>0)vis.dm=r2(s.dm);if(s.total!=null)vis.tot=r2(s.total);if(v.km!=null&&v.km!=='')vis.km=+v.km;if(v.next!=null&&v.next!=='')vis.nx=+v.next;
      if(v.ku==='mi')vis.ku='mi';{const nu=('nu' in v)?v.nu:v.ku;if(nu==='mi')vis.nu='mi'}if(v.ko)vis.ko=v.ko;if(v.nko&&v.next)vis.nko=v.nko;c.visits.push(vis)}
    for(const [k,c] of Object.entries(cars)){const o=(LZ.cfg||{})['car_'+k];if(!o)continue;if((o.mk||o.md)&&o.t>=c.lt){c.mk=o.mk||'';c.md=o.md||''}else if(!c.mk){c.mk=o.mk||'';c.md=o.md||''}if(o.yr&&(o.t>=c.lt||!c.yr))c.yr=o.yr;if(o.vin&&o.t>=(c.vt||0))c.vin=o.vin;const p=normPh(o.ph);if(p&&o.t>=c.pt)c.ph=p}
    const out={},PC=LZ.parkcar||{},PK=LZ.parks||{},OV=LZ.masinph||{};
    for(const [k,c] of Object.entries(cars)){const a=PC[k];const pk=a&&a.t>=c.pkt?a.pk:c.pk;const pph=PK[pk]?normPh(PK[pk].ph):'';
      let ph=OV[k]&&Array.isArray(OV[k].ph)?OV[k].ph.map(normPh).filter(Boolean):[c.ph,pph].filter(Boolean);ph=[...new Set(ph)].sort();
      c.ph=ph;c.pkN=PK[pk]?PK[pk].n:'';if(!ph.length)continue;c.visits.sort((x,y)=>y.t-x.t);
      const uy=UYK.filter(x=>c.uy&&c.uy[x]).map(x=>{const A=c.uy[x].sort((a,b)=>b.t-a.t),L=A.map(a=>uyFor(x,a.i,UM));/* bütün gəlişlər: əvvəl qoyulan malların özü (yenidən köhnəyə), sonra əvəzləri */
        return {c:CATN[x],m:String(A[0].i.n).trim(),t:A[0].t,i:[...new Set([...(x==='oil'||x==='gbo'?L[0]:[...L.map(l=>l[0]).filter(Boolean),...L.flat()])])].slice(0,16)}}).filter(u=>u.i.length||(/\d/.test(u.m)&&u.c!==CATN.gbo));
      out['masinlar/'+k]={plate:c.plate,mk:c.mk,md:c.md,yr:c.yr,vin:c.vin||'',ph,visits:c.visits,uy,...(c.pkN?{pk:c.pkN}:{})}}
    const items=Object.entries(LZ.products||{}).filter(([,p])=>p&&p.n&&+p.p>0).map(([i,p])=>({i,n:p.n,c:p.c||'',br:p.br||'',p:r2(p.p),v:+p.s>.999/* bir tam qabdan az qalıq müştəriyə "yoxdur" görünür */,...(p.am?{m:String(p.am)}:{}),...(p.oem?{o:String(p.oem).slice(0,600)}:{})})).sort((a,b)=>a.n.localeCompare(b.n,'az'));
    for(const [uid,m] of Object.entries(LZ.musteri||{})){if(!m||m.st!=='tesdiq')continue;const ph=normPh(m.ph);if(!ph)continue;
      const L=Object.keys(out).filter(p=>p.startsWith('masinlar/')&&out[p].ph.includes(ph)).map(p=>{const c=out[p];return {plate:c.plate,mk:c.mk,md:c.md,yr:c.yr,vin:c.vin||'',visits:c.visits,uy:c.uy,...(c.pk?{pk:c.pk}:{})}});
      out['mm/'+uid]={ph,cars:L}}
    out['katalog/hamisi']={items};return {out,cars}}
  const hsh=o=>{const t=JSON.stringify(o);let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h+':'+t.length};
  function csKick(){if(EH)return;clearTimeout(csT);csT=setTimeout(csRun,5000)}
  const CSV=6; /* müştəri məlumatının forması; dəyişəndə artır: hamısı yenidən yazılır, köhnə versiyalı pəncərə isə yazmır */
  /* bir dəfəlik (sahib istədi, 24.12.2026): litrlə yazılan mallar qaba keçir: ad, maya və qiymət ×k, qalıq ÷k; u0 = köhnə ad və k. Köhnə alış-satışlara dəyilmir */
  const C5=/ 5L \(1L\)$/,CK={pm1084:['RAVENOL OTC 20L (1)','RAVENOL OTC 20L',20],pm1295:['IDEMITSU 0W-20 1L','IDEMITSU 0W-20 4L',4],pm1296:['IDEMITSU 5W-30 1L','IDEMITSU 5W-30 4L',4],pm1297:['IDEMITSU 5W-40 1L','IDEMITSU 5W-40 4L',4],
    pm1300:['G-ENERGY ACTIVE 5W-40 1L','G-ENERGY ACTIVE 5W-40 4L',4],pm1299:['G-ENERGY FAR EAST 5W-30 1L','G-ENERGY FAR EAST 5W-30 4L',4],pm1310:['G-ENERGY FAR EAST 0W-20 4L','G-ENERGY FAR EAST 0W-20 4L',4]};
  const cvK=(id,p)=>{if(!p||p.u0)return null;if(C5.test(p.n||''))return [p.n.replace(C5,' 5L'),5];const c=CK[id];return c&&p.n===c[0]&&(c[0]!==c[1]||+p.cost<15)?[c[1],c[2]]:null};
  async function cv5(){const ids=Object.entries(LZ.products||{}).filter(([id,p])=>cvK(id,p)).map(x=>x[0]);if(!ids.length)return false;
    await F.Fs.runTransaction(F.db,async t=>{const D=[];for(const k of ids)D.push(await t.get(F.Fs.doc(F.db,'products',k)));
      for(const s of D){if(!s.exists())continue;const v={...s.data()},c=cvK(s.id,v);if(!c)continue;const k=c[1];
        v.u0=v.n===c[0]?{n:'#',k:1}:{n:v.n,k};v.n=c[0];v.p=r2((+v.p||0)*k);if(v.cost!=null)v.cost=Math.round(+v.cost*k*1e4)/1e4;v.s=Math.round((+v.s||0)/k*1e4)/1e4;t.set(s.ref,v)}});return true}
  /* mallar serverdən gələn kimi işləyir (müştəri sinxronunu gözləmir); nəticə ekranda yazılır */
  let cvB=false,cvN=0;const cvMsg=(t,bad)=>{const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:98;max-width:92vw;padding:12px 18px;border-radius:12px;color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 6px 18px #0006;background:'+(bad?'#b3261e':'#0a7a45');document.body.appendChild(d);setTimeout(()=>d.remove(),bad?15000:7000)};
  async function cvGo(){if(EH||cvB||!F||cvN>3)return;const n=Object.entries(LZ.products||{}).filter(([id,p])=>cvK(id,p)).length;if(!n)return;cvB=true;cvN++;
    try{await cv5();cvMsg(n+' yağın adı, mayası, qiyməti və qalığı litrdən qaba keçirildi')}catch(e){console.error('[fb] cv5',e);cvMsg('Yağlar dəyişmədi: '+(e.code||e.message)+'. İnterneti yoxlayın, proqramı yenidən açın.',true)}finally{cvB=false}}
  /* bir dəfəlik (sahib rəfdə saydı, 24.12.2026): G-ENERGY FAR EAST 0W-20 4L 3 → 2 */
  let fxB=false;async function fxGo(){if(EH)return;const p=(LZ.products||{}).pm1310;if(fxB||!F||!p||!p.u0||Math.abs(+p.s-3)>1e-6)return;fxB=true;
    try{await F.Fs.runTransaction(F.db,async t=>{const a=F.Fs.doc(F.db,'products','pm1310'),b=F.Fs.doc(F.db,'sales','adj_pm1310_2412'),x=await t.get(a),y=await t.get(b);if(!x.exists()||y.exists())return;const v=x.data();if(!v.u0||Math.abs(+v.s-3)>1e-6)return;
      t.set(b,{t:Date.now(),adj:true,why:'Sayım fərqi',note:'Rəfdə 2 qab sayıldı',items:[{id:'pm1310',n:v.n,q:1,p:0,c:v.cost==null?null:+v.cost}],sub:0,d:0,total:0,pay:'—'});t.set(a,{...v,s:2})});cvMsg('G-ENERGY FAR EAST 0W-20 4L: qalıq 2 edildi')}catch(e){console.error('[fb] fx',e)}}
  /* bir dəfəlik (sahib istədi, 28.12.2026): bu mallar məhsullardan silinir. Adı eyni və qalığı 0 olmalıdır; 05.01.2027-dən sonra işləmir */
  const SLN={pm1020:'AMSOIL SYNTHETIC DIESEL OIL 5W-30 946 ML',pm1183:'SHELL ULTRA 0W-30 4L',pm1247:'CASTROL EDGE C5 0W-20 1L',pm1248:'CASTROL MAGNATEC A5 5W-30 4L',pm1249:'CASTROL MAGNATEC A5 5W-30 1L'};
  let slB=false;async function slGo(){if(EH||slB||!F||Date.now()>1799092800000)return;const ok=(id,v)=>v&&String(v.n||'').replace(/\s+/g,' ').trim().toUpperCase()===SLN[id]&&Math.abs(+v.s||0)<1e-6,L=Object.keys(SLN).filter(id=>ok(id,(LZ.products||{})[id]));if(!L.length)return;slB=true;
    try{for(const id of L){let y=false;await F.Fs.runTransaction(F.db,async t=>{const a=F.Fs.doc(F.db,'products',id),x=await t.get(a);if(!x.exists()||!ok(id,x.data()))return;t.delete(a);y=true});if(y)cvMsg(SLN[id]+' silindi')}}catch(e){console.error('[fb] sl',e)}finally{slB=false}}
  /* market botu (Chrome əlavəsi) üçün: yağların qalığı və mayası yalnız bu kompüterin yaddaşında saxlanır */
  let boT=0;function botOut(){clearTimeout(boT);boT=setTimeout(()=>{try{if(NAT||!LZ.products||!LZ.purchases)return;const Lc={};for(const u of Object.values(LZ.purchases).sort((a,b)=>a.t-b.t)){if(u.ret)continue;for(const i of u.items||[]){const p=LZ.products[i.id];if(!p||!(+i.cost>0))continue;const k=p.u0&&i.n===p.u0.n?+p.u0.k||1:C5.test(i.n||'')&&!C5.test(p.n||'')?5:1;Lc[i.id]=+i.cost*k}}
    /* rəfdə olmayan, amma proqramda qalığı görünən mal: bot üçün 0 sayılır; qalıq bu rəqəmdən çox olanda özü normal işləyir */
    const HB={pm1115:1.9};
    const o={};for(const [id,p] of Object.entries(LZ.products))if(p&&/ühərrik yağ/.test(p.c||''))o[id]=[p.n,HB[id]!=null&&(+p.s||0)<=HB[id]+1e-6?0:+p.s||0,+p.p||0,+p.cost||0,Lc[id]||0];localStorage.setItem('lz_bot',JSON.stringify({t:Date.now(),p:o}))}catch(e){}},1500)}
  setInterval(()=>{if(F&&navigator.onLine)botOut()},6e5);
  /* hesabsız qonaqlar üçün katalog_aciq/hamisi: ad, növ, brend, avtomarka, OEM kodları, satış qiyməti, var/yoxdur (say, maya, müştəri YOXDUR; qiymət sahibin sözü ilə 29.12.2026-dan, lubezone.az üçün). Ayrıca yazılır: alınmasa, yalnız jurnala düşür, qalan heç nəyi dayandırmır */
  let acB=false;function acRun(L){if(acB)return;try{const d={items:L.map(x=>({i:x.i,n:x.n,c:x.c,br:x.br,v:!!x.v,...(+x.p>0?{p:+x.p}:{}),...(x.m?{m:x.m}:{}),...(x.o?{o:x.o}:{})}))},h=hsh(d);if(localStorage.getItem('lz_ac')===h)return;acB=true;
    F.Fs.setDoc(F.Fs.doc(F.db,'katalog_aciq','hamisi'),d).then(()=>{try{localStorage.setItem('lz_ac',h)}catch(e){}},e=>console.warn('[fb] açıq kataloq',e&&e.code)).finally(()=>{acB=false})}catch(e){acB=false;console.warn('[fb] açıq kataloq',e)}}
  /* ehtiyat hissələri sayt və tətbiq üçün: katalog_aciq/ehtiyat (ad, növ, brend, avtomarka, OEM, qiymət, var/yoxdur; say, maya, rəf, qeyd YOXDUR) */
  let ehT=0;function ehKick(D){clearTimeout(ehT);ehT=setTimeout(()=>{try{if(!D.length)return;const items=D.map(x=>[x.id,x.data()]).filter(([,p])=>p&&p.n).map(([i,p])=>({i,n:String(p.n),c:p.c||'',br:p.br||'',v:+p.s>0,...(+p.p>0?{p:r2(p.p)}:{}),...(p.am?{m:String(p.am)}:{}),...(p.oem?{o:String(p.oem).slice(0,600)}:{})})).sort((a,b)=>a.n.localeCompare(b.n,'az')),h=hsh(items);if(localStorage.getItem('lz_ac_eh')===h)return;
    F.Fs.setDoc(F.Fs.doc(F.db,'katalog_aciq','ehtiyat'),{items,t:Date.now()}).then(()=>{try{localStorage.setItem('lz_ac_eh',h)}catch(e){}},e=>console.warn('[fb] ehtiyat siyahısı',e&&e.code))}catch(e){console.warn('[fb] ehtiyat siyahısı',e)}},4000)}
  async function csRun(){if(EH||csBusy||!F)return;if(!['sales','hist','products','parks','parkcar','cfg','masinph','musteri'].every(c=>LZ[c]))return;csBusy=true;
    try{if(cvB)return;
      /* bir dəfəlik düzəliş (sahib istədi, 23.12.2026): həcm "3.78 ML" yox, "3.78 L" */
      for(const [id,p] of Object.entries(LZ.products))if(p&&p.n==='AMSOIL EUROPEAN FS 5W-40 3.78 ML')await F.Fs.updateDoc(F.Fs.doc(F.db,'products',id),{n:'AMSOIL EUROPEAN FS 5W-40 3.78 L'});
      /* sahib istədi (30.12.2026): ad qabın üstündəki kimi yazılır: XL SERIES → EXTENDED LIFE, OE SERIES → OE MOTOR OIL. Köhnə alış-satışlara dəyilmir */
      for(const [id,p] of Object.entries(LZ.products)){const o=String(p&&p.n||''),n=o.replace(/^(\s*GREENCOOL\b.*\d)\s*(?:L|LT)\s*$/i,'$1 KQ')/* qabda kq yazılıb (sahib, 30.12.2026) */.replace(/^(\s*AMSOIL\s+)XL SERIES\b/i,'$1EXTENDED LIFE').replace(/^(\s*AMSOIL\s+)OE SERIES\b/i,'$1OE MOTOR OIL').replace(/^(\s*WOLF VITALTECH ATF) 3\b/i,'$1 D3').replace(/^(\s*SWAG) 1094196\b/i,'$1 10924196')/* qabda ATF D III (sahib, 31.12.2026) */;if(n!==o)await F.Fs.updateDoc(F.Fs.doc(F.db,'products',id),{n})}
      {const p=LZ.products.pm0853;if(p&&/GAFV-06/i.test(p.n||'')&&p.c==='Yanacaq filtri')await F.Fs.updateDoc(F.Fs.doc(F.db,'products','pm0853'),{c:'Hava filtri'})} /* sahib istədi (31.12.2026): GAFV-06 hava filtridir */
      /* sahib istədi (31.12.2026): bu günün sonuncu Umiko qaiməsində 2 ədəd malın mayası gözləyənə atılan günkü qalmışdı; hər birində 50 qəpik fərq. Yalnız tam bu təsvirə uyğun qaimə, bir dəfə */
      if(Date.now()<1799006400000){const nn=x=>String(x||'').replace(/\s+/g,' ').trim().toUpperCase(),U=Object.entries(LZ.sales||{}).filter(([,s])=>s&&s.um&&s.t>=1798660800000&&s.t<1798708214032).sort((a,b)=>b[1].t-a[1].t)[0];
        if(U){const I=U[1].items||[],pc=i=>{const p=LZ.products[i.id]||Object.values(LZ.products).find(x=>x&&nn(x.n)===nn(i.n));return p&&+p.cost>0?+p.cost:0},ok=I.length&&I.every(i=>i.id&&i.lit==null&&pc(i)>0&&+i.c-pc(i)>=.35&&+i.c-pc(i)<=.65)&&Math.abs(I.reduce((a,i)=>a+(+i.q||0),0)-2)<1e-9;
          if(ok)await F.Fs.updateDoc(F.Fs.doc(F.db,'sales',U[0]),{items:I.map(i=>({...i,c:Math.round(pc(i)*1e4)/1e4}))})}}
      /* sahib istədi (31.12.2026): RAVENOL VMP 5W-30 4L iki dəfə yazılıb: boş olan silinir, qalığı olan qalır */
      {const V=['pm1069','my8fzrzcwbo7b'],vk=v=>v&&/^RAVENOL VMP 5W-30 4L$/i.test(String(v.n||'').trim()),P=V.map(i=>LZ.products[i]);if(P.every(vk)){const z=P.findIndex(v=>Math.abs(+v.s||0)<1e-6),o=P[1-z];if(z>=0&&+o.s>=1)await F.Fs.runTransaction(F.db,async t=>{const R=V.map(i=>F.Fs.doc(F.db,'products',i)),a=await t.get(R[z]),b=await t.get(R[1-z]);if(a.exists()&&b.exists()&&vk(a.data())&&vk(b.data())&&Math.abs(+a.data().s||0)<1e-6&&+b.data().s>=1)t.delete(R[z])})}}
      {const S0='PETRONAS SYNTIUM ',AD={pm1205:['PRIME 5W-40 E 4L','3000 E 5W-40 4L'],pm1206:['PRIME 5W-40 E 1L','3000 E 5W-40 1L'],pm1204:['3000 E 5W-40 5L','PRIME 5W-40 E 5L'],pm1192:['5000 XS 5W-30 5L','PRIME 5W-30 XS 5L'],pm1185:['HYBRID 0W-20 5L','7000 HYBRID 0W-20 5L'],pm1207:['800 EU 10W-40 5L','PRIME 10W-40 5L']/* sahib istədi, 25.12.2026 */};
        for(const [id,[o,n]] of Object.entries(AD)){const p=LZ.products[id];if(p&&p.n===S0+o)await F.Fs.updateDoc(F.Fs.doc(F.db,'products',id),{n:S0+n})}
        for(const [uid,m] of Object.entries(LZ.musteri))if(m&&m.st==='tesdiq'&&m.ph==='+994501234567')await F.Fs.updateDoc(F.Fs.doc(F.db,'musteri',uid),{st:'redd',ok:Date.now()});
        /* sahib təsdiqlədi (23.12.2026): HYBRID 0W-20 1L stokdan həmişəlik silinir, yalnız qalıq 0 olanda */
        const hp=LZ.products.pm1186;if(hp&&/HYBRID 0W-20 1L$/.test(hp.n)&&!(+hp.s>0))await F.Fs.deleteDoc(F.Fs.doc(F.db,'products','pm1186'))} /* nümunə nömrə ilə girən yoxlama robotu */
      /* sahib istədi (29.12.2026): 77YX103 maşınının bütün köhnə tarixçəsi 99GD900 nömrəsinə keçir. Yalnız həmin günə qədər olan qeydlər, bir dəfə */
      {const A='77YX103',Y='99GD900',T1=1798560000000,D=(c,i)=>F.Fs.doc(F.db,c,i),C=LZ.cfg||{};
        for(const [id,s] of Object.entries(LZ.sales||{})){if(!s||!(s.t<T1))continue;const u={},nm=String(s.nm||'').split(' · ');if(s.svc&&normPl(s.svc.plate||'')===A)u.svc={...s.svc,plate:Y};if(s.cust&&normPl(s.cust.plate||'')===A)u.cust={...s.cust,plate:Y};if(nm[0]==='Servis'&&normPl(nm[1]||'')===A){nm[1]=Y;u.nm=nm.join(' · ')}if(Object.keys(u).length)await F.Fs.updateDoc(D('sales',id),u)}
        const h0=(C.hpl&&C.hpl.ids)||{},h={...h0};for(const d of Object.values(LZ.hist||{})){let L;try{L=JSON.parse(d.d||'[]')}catch(e){continue}for(const r of L)if(normPl(r[2]||'')===A&&!h['ax'+r[0]])h['ax'+r[0]]=Y}
        if(Object.keys(h).length>Object.keys(h0).length)await F.Fs.setDoc(D('cfg','hpl'),{ids:h});
        const c=C['car_'+A];if(c&&c.t<T1){if(!C['car_'+Y])await F.Fs.setDoc(D('cfg','car_'+Y),c);await F.Fs.deleteDoc(D('cfg','car_'+A))}
        const k=(LZ.parkcar||{})[A];if(k&&k.t<T1){if(!LZ.parkcar[Y])await F.Fs.setDoc(D('parkcar',Y),k);await F.Fs.deleteDoc(D('parkcar',A))}}
      const {out}=csBuild();let H={};try{H=JSON.parse(localStorage.getItem('lz_cs')||'{}')}catch(e){}
      const vr=F.Fs.doc(F.db,'dukan','csv'),vd=await F.Fs.getDocFromServer(vr),vv=vd.exists()?+vd.data().v||0:0;if(vv>CSV)return;if(vv<CSV)await F.Fs.setDoc(vr,{v:CSV});if(localStorage.getItem('lz_csv')!==String(CSV)){H={};localStorage.setItem('lz_csv',String(CSV))}
      const ops=[];for(const [p,d] of Object.entries(out)){const h=hsh(d);if(H[p]!==h)ops.push([p,d,h])}
      for(const p of Object.keys(H))if(!(p in out))ops.push([p,null,null]);
      for(let i=0;i<ops.length;i+=300){const b=F.Fs.writeBatch(F.db);ops.slice(i,i+300).forEach(([p,d])=>{const [c,id]=p.split('/');const r=F.Fs.doc(F.db,c,id);d?b.set(r,d):b.delete(r)});await b.commit();
        ops.slice(i,i+300).forEach(([p,,h])=>{if(h)H[p]=h;else delete H[p]});localStorage.setItem('lz_cs',JSON.stringify(H))}
      if(ops.length)console.log('[fb] müştəri məlumatı yeniləndi: '+ops.length);acRun(out['katalog/hamisi'].items)}catch(e){console.error('[fb] müştəri sinxronu',e)}finally{csBusy=false}}
  if(!EH)authed.then(f=>{f.Fs.onSnapshot(f.Fs.collection(f.db,'musteri'),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;const o={};s.docs.forEach(d=>o[d.id]=d.data());LZ.musteri=o;csKick();mtBadge();mqRing();const w=document.getElementById('mtW');if(w&&w.style.display!=='none')mtReq()});
    f.Fs.onSnapshot(f.Fs.collection(f.db,'masinph'),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;const o={};s.docs.forEach(d=>o[d.id]=d.data());LZ.masinph=o;csKick()});
    f.Fs.onSnapshot(f.Fs.doc(f.db,'katalog','sekiller'),d=>{LZ.pics=d.exists()?(d.data().ids||{}):{};mtPics()});
    setTimeout(()=>yeniSekil(f).catch(e=>console.warn('şəkil',e)),2500);
    f.Fs.onSnapshot(f.Fs.doc(f.db,'dukan','kampaniya'),d=>{KL=d.exists()?(d.data().L||[]):[];kpUI()});
    f.Fs.onSnapshot(f.Fs.doc(f.db,'dukan','info'),d=>{LZ.dukan=d.exists()?d.data():{}});
    const q=c=>f.Fs.query(f.Fs.collection(f.db,c),f.Fs.where('t','>=',Date.now()-864e5));
    f.Fs.onSnapshot(q('yazilma'),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;YZ=s.docs.map(d=>d.data()).sort((a,b)=>a.t-b.t);yzUI()},e=>console.warn('[fb] yazılma',e.code));
    f.Fs.onSnapshot(f.Fs.query(f.Fs.collection(f.db,'sifaris'),f.Fs.where('t','>=',Date.now()-45*864e5)),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;SF=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.t-a.t);sfUI()},e=>console.warn('[fb] sifariş',e.code));
    f.Fs.onSnapshot(q('yz_dolu'),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;YB=new Map(s.docs.map(d=>[d.data().t,!!d.data().b]));yzUI()},()=>{});
    f.Fs.onSnapshot(f.Fs.doc(f.db,'dukan','yazilma'),d=>{YON=!d.exists()||d.data().on!==false;yzUI()});
    f.Fs.onSnapshot(f.Fs.doc(f.db,'dukan','bonus'),d=>{setBon(d.exists()?d.data():null)})});

  /* ---- kampaniyalar (⋯ → 🎉 Kampaniyalar): dukan/kampaniya {L:[{id,t,x,f,u,on,v,p}]}, şəkil dukan/kmp_{id}, bildiriş sorğusu dukan/kmp_bild ---- */
  let KL=[],kpE=null,kpPic=null;const kd=t=>isoL(t),kpD=t=>{const d=new Date(t);return p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+d.getFullYear()},kpIn='min-height:42px;font:16px system-ui;padding:8px 10px;border:1px solid #ccc;border-radius:8px;width:100%;box-sizing:border-box',kpBt='min-height:42px;border-radius:9px;padding:0 14px;border:1px solid #cfdad6;background:#fff;color:#10201c;font:600 15px system-ui';
  const kpSt=k=>{const n=Date.now();return !k.on?'Dayandırılıb':k.f&&k.f>n?'Başlamayıb':k.u&&k.u+DY<=n?'Vaxtı bitib':'Müştərilər görür'};
  const kpSave=async L=>{const f=await authed;await f.Fs.setDoc(f.Fs.doc(f.db,'dukan','kampaniya'),{L})};
  const oyat = () => { try { fetch('https://script.google.com/macros/s/AKfycbySUHkih-kw8ORXdLa7mXv8R1PzuJVhaU4WWcKmp4-Ovznh_Doi2k_sIeZq0X7rFFyamw/exec?t=' + Date.now(), { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(() => { }); } catch (e) { } }; // bildiriş göndərəni dərhal oyadır (yoxsa dəqiqədə bir baxır)
  const kpPush=async k=>{const f=await authed;await f.Fs.setDoc(f.Fs.doc(f.db,'dukan','kmp_bild'),{n:Date.now(),id:k.id,t:k.t,x:String(k.x||'').slice(0,300)});oyat()};
  function kpOpen(){let w=document.getElementById('kpW');if(!w){w=document.createElement('div');w.id='kpW';w.style.cssText='position:fixed;inset:0;z-index:96;background:#0008;display:grid;place-items:center;padding:12px';w.innerHTML='<div id="kpB" style="background:#fff;color:#10201c;border-radius:16px;padding:18px;width:min(620px,100%);max-height:90vh;overflow:auto;font:15px system-ui,sans-serif;box-sizing:border-box"></div>';document.body.appendChild(w);
      w.addEventListener('click',kpClick);w.addEventListener('change',async e=>{if(e.target.id!=='kpF'||!e.target.files[0])return;try{kpPic=await picShrink(e.target.files[0],true);const i=w.querySelector('#kpI');i.src=kpPic;i.hidden=false;w.querySelector('#kpX').hidden=false}catch(er){alert('Şəkil açılmadı. Başqa şəkil seçin.')}})}
    kpE=null;w.style.display='grid';kpUI()}
  function kpUI(){const B=document.getElementById('kpB');if(!B||B.querySelector('#kpS'))return;
    B.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">🎉 Kampaniyalar</h3><button type="button" data-kp="x" style="${kpBt}">Bağla</button></div>
      <p style="color:#5b6b66;margin:6px 0 12px">Müştəri tətbiqi açanda kampaniya ekrana çıxır, ✕ basanda silinir. Sonra ⋮ → Kampaniyalar bölməsində qalır.</p><button type="button" data-kp="new" style="${kpBt};background:#00463c;color:#fff;width:100%">+ Yeni kampaniya</button>`+
      (KL.slice().reverse().map(k=>`<div style="border:1px solid #dde5e2;border-radius:12px;padding:12px;margin-top:10px"><b style="font-size:17px">${E(k.t)}</b><div style="white-space:pre-line;margin:4px 0">${E(k.x)}</div><small style="color:${kpSt(k)==='Müştərilər görür'?'#0a7a45':'#b3261e'};font-weight:700">${kpSt(k)}</small><small style="color:#5b6b66"> · ${kpD(k.f)}${k.u?' – '+kpD(k.u):''}${k.b?' · bildiriş: '+kpD(k.b):''}</small>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button type="button" data-kp="ed" data-id="${k.id}" style="${kpBt}">Düzəlt</button><button type="button" data-kp="on" data-id="${k.id}" style="${kpBt}">${k.on?'Dayandır':'Yenidən aç'}</button>${kpSt(k)==='Müştərilər görür'?`<button type="button" data-kp="psh" data-id="${k.id}" style="${kpBt}">📣 Bildiriş göndər</button>`:''}<button type="button" data-kp="del" data-id="${k.id}" style="${kpBt};color:#b3261e">Sil</button></div></div>`).join('')||'<p>Hələ kampaniya yoxdur.</p>')}
  const KPN=[['🎁 Hədiyyə','Yağ dəyişənə hədiyyə','Bu ay mühərrik yağını bizdə dəyişən hər müştəriyə sistem təmizləyici HƏDİYYƏ!\nSay məhduddur.'],
    ['% Endirim','Filtrlərə 10% endirim','Yalnız bu həftə bütün yağ və hava filtrlərinə 10% endirim.\nTətbiqdən yazılın, növbə gözləməyin.'],
    ['💰 Paket','Yağ + filtr bir qiymətə','Mühərrik yağı, yağ filtri və işçilik birlikdə cəmi ___ ₼.\nHansı maşın olduğunu yazın, dəqiq qiyməti deyək.'],
    ['❄️ Mövsüm','Qışa hazırsınız?','Antifriz və akkumulyator yoxlanışı PULSUZ.\nYağ dəyişməyə gələndə hamısına birdən baxırıq.'],
    ['👥 Dostunu gətir','Dostunu gətir, hər ikiniz qazanın','Dostunuz ilk dəfə bizdə yağ dəyişsin, həm ona, həm sizə 5 ₼ endirim.'],
    ['🆕 Yeni mal','Yeni yağlar gəldi','___ markası artıq Lubezone-da!\nQiymətlərə tətbiqin "Məhsullar" bölməsində baxın.']];
  function kpForm(k){kpE=k||{id:Date.now().toString(36),v:0,on:true,f:Date.now(),neu:1};kpPic=null;const B=document.getElementById('kpB'),L=(l,h)=>`<label style="display:grid;gap:4px;font-size:13px;color:#5b6b66">${l}${h}</label>`;
    B.innerHTML=`<h3 style="margin:0 0 12px">${k?'Kampaniyanı düzəlt':'Yeni kampaniya'}</h3><form id="kpS" style="display:grid;gap:10px" onsubmit="return false">${k?'':`<div><div style="font-size:13px;color:#5b6b66;margin-bottom:6px">Hazır nümunə seçin, sonra istədiyiniz kimi dəyişin:</div><div style="display:flex;flex-wrap:wrap;gap:8px">${KPN.map((x,i)=>`<button type="button" data-kp="tpl" data-i="${i}" style="${kpBt};background:#fff8e1;border-color:#e0a100">${x[0]}</button>`).join('')}</div></div>`}${L('Başlıq (məsələn: Yağ dəyişəndə filtr hədiyyə)',`<input id="kpT" maxlength="80" value="${E(kpE.t||'')}" style="${kpIn}">`)}${L('Mətn',`<textarea id="kpM" rows="4" maxlength="600" style="${kpIn}">${E(kpE.x||'')}</textarea>`)}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${L('Başlayır',`<input id="kpA" type="date" value="${kd(kpE.f)}" style="${kpIn}">`)}${L('Bitir (boş = müddətsiz)',`<input id="kpZ" type="date" value="${kpE.u?kd(kpE.u):''}" style="${kpIn}">`)}</div>
      ${L('Şəkil (istəsəniz)',`<input id="kpF" type="file" accept="image/*" style="${kpIn}">`)}<img id="kpI" alt="" hidden style="max-width:100%;max-height:220px;border-radius:10px"><button type="button" id="kpX" data-kp="nop" ${kpE.p?'':'hidden'} style="${kpBt}">Şəkli götür</button>
      <label style="display:flex;gap:10px;align-items:center;min-height:42px"><input type="checkbox" id="kpN" ${k?'':'checked'} style="width:22px;height:22px">Bütün müştərilərə bildiriş getsin</label>
      <div style="display:flex;gap:8px"><button type="button" data-kp="chk" style="${kpBt};flex:1;background:#00463c;color:#fff">Davam et</button><button type="button" data-kp="back" style="${kpBt}">Geri</button></div></form>`;
    if(kpE.p)authed.then(f=>f.Fs.getDoc(f.Fs.doc(f.db,'dukan','kmp_'+kpE.id))).then(d=>{const i=document.getElementById('kpI');if(i&&d.exists()&&!kpPic){i.src=d.data().d;i.hidden=false}}).catch(()=>{})}
  /* təsdiqdən sonra: "Kampaniya getdi" + salyut */
  function kpBoom(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:98;pointer-events:none;display:grid;place-items:center';d.innerHTML='<div style="background:#0a7a45;color:#fff;border-radius:18px;padding:18px 26px;font:800 20px system-ui;box-shadow:0 10px 40px #0006">🎉 Kampaniya getdi!</div>';document.body.appendChild(d);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let i=0;i<36;i++){const p=document.createElement('i'),a=i/36*6.283,r=140+i%5*45;p.style.cssText='position:absolute;left:50%;top:50%;width:11px;height:11px;border-radius:'+(i%2?'50%':'2px')+';background:'+['#f4b400','#b3261e','#0d6b57','#2f7de1'][i%4];d.appendChild(p);p.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+60}px) rotate(300deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.1,.7,.4,1)',fill:'forwards'})}setTimeout(()=>d.remove(),2200)}
  async function kpClick(e){const w=document.getElementById('kpW'),b=e.target.closest('[data-kp]');if(e.target===w){if(!w.querySelector('#kpS'))w.style.display='none';return}if(!b)return;const a=b.dataset.kp,k=KL.find(x=>x.id===b.dataset.id),back=()=>{kpE=null;document.getElementById('kpB').innerHTML='';kpUI()};
    if(a==='x')w.style.display='none';else if(a==='new')kpForm();else if(a==='ed'&&k)kpForm({...k});else if(a==='back')back();else if(a==='tpl'){const x=KPN[+b.dataset.i];w.querySelector('#kpT').value=x[1];w.querySelector('#kpM').value=x[2]}else if(a==='nop'){kpPic='';w.querySelector('#kpI').hidden=true;b.hidden=true}
    else try{
      if(a==='on'&&k)await kpSave(KL.map(x=>x===k?{...x,on:!x.on}:x));
      if(a==='del'&&k){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Əminsiniz?';return}await kpSave(KL.filter(x=>x!==k));const f=await authed;f.Fs.deleteDoc(f.Fs.doc(f.db,'dukan','kmp_'+k.id)).catch(()=>{})}
      if(a==='psh'&&k){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Hamıya getsin? Bir də basın';return}b.disabled=true;await kpPush(k);await kpSave(KL.map(x=>x===k?{...x,b:Date.now()}:x))}
      if(a==='no'){w.querySelector('#kpC').remove();return}
      if(a==='chk'||a==='save'){const v=i=>w.querySelector('#'+i).value.trim(),t=v('kpT'),fr=v('kpA')?new Date(v('kpA')+'T00:00').getTime():Date.now(),u=v('kpZ')?new Date(v('kpZ')+'T00:00').getTime():null,ps=w.querySelector('#kpN').checked;if(!t)return alert('Başlığı yazın.');if(/___/.test(t+v('kpM')))return alert('"___" olan yerə öz sözünüzü və ya qiyməti yazın.');if(u&&u<fr)return alert('Bitmə tarixi başlamadan əvvəl ola bilməz.');
        if(a==='chk'){const im=w.querySelector('#kpI'),go=ps&&kpSt({on:kpE.on!==false,f:fr,u})==='Müştərilər görür',d=document.createElement('div');d.id='kpC';d.style.cssText='position:fixed;inset:0;z-index:97;background:#000a;display:grid;place-items:center;padding:16px';
          d.innerHTML=`<div role="alertdialog" aria-label="Kampaniyanı təsdiq et" style="background:#fff;border-radius:18px;padding:18px;width:min(420px,100%);max-height:88vh;overflow:auto;box-sizing:border-box;border-top:8px solid #f4b400"><h3 style="margin:0 0 10px">Kampaniyanı təsdiq edirsiniz?</h3><div style="border:1px solid #dde5e2;border-radius:12px;padding:12px">${im.hidden?'':`<img alt="" src="${im.src}" style="display:block;max-width:100%;max-height:180px;margin:0 auto 8px">`}<b style="font-size:18px">${E(t)}</b><div style="white-space:pre-line;margin-top:4px">${E(v('kpM'))}</div><small style="color:#5b6b66">${kpD(fr)}${u?' – '+kpD(u):''}</small></div><p style="margin:12px 0">${go?'📣 Təsdiq edən kimi tətbiqi işlədən bütün müştərilərə bildiriş gedəcək.':ps?'Kampaniya hələ başlamayıb, bildiriş indi getməyəcək.':'Bildiriş getməyəcək, kampaniya yalnız tətbiq açılanda görünəcək.'}</p><div style="display:flex;gap:10px"><button type="button" data-kp="save" style="${kpBt};flex:1;min-height:50px;background:#0a7a45;color:#fff;border:0">✓ Təsdiq et</button><button type="button" data-kp="no" style="${kpBt};flex:1;min-height:50px;color:#b3261e">✕ İmtina et</button></div></div>`;w.appendChild(d);return}
        b.disabled=true;b.textContent='Göndərilir…';const f=await authed,n={id:kpE.id,t,x:v('kpM'),f:fr,u,on:kpE.on!==false,v:(kpE.v||0)+(kpE.neu||ps?1:0),p:kpPic===null?!!kpE.p:!!kpPic,b:kpE.b||null},go=ps&&kpSt(n)==='Müştərilər görür';
        if(kpPic)await f.Fs.setDoc(f.Fs.doc(f.db,'dukan','kmp_'+n.id),{d:kpPic});if(go)n.b=Date.now();await kpSave(KL.some(x=>x.id===n.id)?KL.map(x=>x.id===n.id?n:x):[...KL,n]);if(go)await kpPush(n);w.querySelector('#kpC')?.remove();if(go)kpBoom();else if(ps)alert('Saxlanıldı. Kampaniya hələ başlamayıb, başlayan gün "📣 Bildiriş göndər" basın.');back()}
    }catch(er){b.disabled=false;alert('Alınmadı: '+(er.code||er.message))}}

  /* ---- onlayn yazılanlar (Servis → 📅 Yazılanlar) ---- */
  let YZ=[],YB=new Map(),YON=true,yzDay=0;const BK=144e5,HF=18e5,DY=864e5,GN=['Bazar','Bazar ertəsi','Çərşənbə axşamı','Çərşənbə','Cümə axşamı','Cümə','Şənbə'],p2=n=>String(n).padStart(2,'0');
  const yh=t=>{const d=new Date(t+BK);return p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())},yd=t=>{const d=new Date(t+BK);return GN[d.getUTCDay()]+', '+p2(d.getUTCDate())+'.'+p2(d.getUTCMonth()+1)};
  /* yeni sorğuda zəng: cavab verilənə qədər hər 20 saniyədən bir; brauzer/telefon bildirişi də çıxır */
  let AC=null,rgT=0,rgN=new Set();const T0='Lubezone satış proqramı',acOn=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}};
  ['pointerdown','keydown'].forEach(e=>document.addEventListener(e,acOn,{capture:true,passive:true}));
  const sndOn=()=>{try{return localStorage.getItem('lz_yzsnd')!=='0'}catch(e){return true}};
  let yzB=0;function yzBell(){window.__bell=(window.__bell||0)+1;if(!AC||AC.state!=='running'){/* brauzer səsi yatırıb: oyanan kimi (ən çoxu 20 saniyə ərzində) dərhal çalınır, növbəti dövrəni gözləmir */acOn();if(!yzB){const son=Date.now()+19000;yzB=setInterval(()=>{if(AC&&AC.state==='running'){clearInterval(yzB);yzB=0;if(rgT||sfT||mqT)yzBell()}else if(Date.now()>son){clearInterval(yzB);yzB=0}else if(AC)AC.resume().catch(()=>{})},300)}return}if(yzB){clearInterval(yzB);yzB=0}const t0=AC.currentTime;[0,.22,.44,1,1.22,1.44].forEach((d,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=[880,1109,1319][i%3];g.gain.setValueAtTime(.0001,t0+d);g.gain.exponentialRampToValueAtTime(.9,t0+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+d+.3);o.connect(g).connect(AC.destination);o.start(t0+d);o.stop(t0+d+.32)})}
  /* maşının markası: əllə yazılan məlumat, yoxdursa son servis */
  function yzCar(pl){const k=normPl(pl),o=(LZ.cfg||{})['car_'+k];if(o&&(o.mk||o.md))return [o.mk,o.md].filter(Boolean).join(' ');let b=null;for(const s of Object.values(LZ.sales||{}))if(s&&s.svc&&normPl(s.svc.plate)===k&&(s.svc.mk||s.svc.car)&&(!b||s.t>b.t))b=s;return b?[b.svc.mk,b.svc.md].filter(Boolean).join(' ')||b.svc.car||'':''}
  /* tətbiqdə: bu telefon yazılma bildirişlərini alsın; bildirişə basanda "Yazılanlar" açılsın */
  /* bildirişə və ya qırmızı yazıya basanda: yağ bölməsi açıq deyilsə, ora keçir; proqram kilidlidirsə, açılan kimi göstərir */
  let acT=0;const acOk=()=>{const l=document.getElementById('lk'),g=document.getElementById('fbGate');return !!window.lzYzOpen&&(!l||getComputedStyle(l).display==='none')&&(!g||g.style.display==='none')};
  function acGo(h,ok,fn){clearTimeout(acT);if(window.lzBol!=='yd'){try{sessionStorage.setItem('lzBol','yd');const r=drCollect();if(r.L.length)localStorage.setItem(DRK,JSON.stringify(r.d))}catch(e){}location.hash=h;location.reload();return}
    if(!acOk()||!ok()){acT=setTimeout(()=>acGo(h,ok,fn),400);return}if(location.hash==='#'+h)history.replaceState(null,'',location.pathname+location.search);fn()}
  const yzOpen=()=>acGo('yazilma',()=>true,()=>{const w=document.getElementById('mtW');if(w)w.style.display='none';window.lzYzOpen()}),mtOpn=()=>acGo('musteri',()=>!!LZ.musteri,()=>mtOpen());
  const FM=NAT&&window.Capacitor.Plugins.FirebaseMessaging;
  if(FM){authed.then(async f=>{try{let p=(await FM.checkPermissions()).receive;if(p!=='granted')p=(await FM.requestPermissions()).receive;if(p!=='granted')return;await FM.createChannel({id:'yazilma',name:'Servisə yazılma',description:'Yeni sorğular və cavablar',importance:5,vibration:true,visibility:1});
      const {token}=await FM.getToken();if(token)await f.Fs.setDoc(f.Fs.doc(f.db,'cihaz_s',token.slice(-60)),{k:token,e:'satis',c:Date.now()})}catch(e){console.warn('[fb] push',e)}});
    FM.addListener('notificationActionPerformed',e=>{if(((e.notification||{}).data||{}).sehife==='yazilma')yzOpen();if(((e.notification||{}).data||{}).sehife==='musteri')mtOpn();if(((e.notification||{}).data||{}).sehife==='sifaris')sfAc()});
    /* proqram ekranda açıq olanda gələn bildirişi telefon özü göstərmir: yazılma və müştəri sorğusunu proqram özü göstərir, qalanını (sınaq) burada */
    const LP=window.Capacitor.Plugins.LocalNotifications;if(LP){FM.addListener('notificationReceived',e=>{const n=e.notification||{},d=n.data||{};if(!n.title||(d.t!=='sinaq'&&(d.sehife==='yazilma'||d.sehife==='musteri'||d.sehife==='sifaris')))return;LP.schedule({notifications:[{id:Date.now()%2e9+1,title:n.title,body:n.body||'',channelId:'yazilma',isExactNotification:false,schedule:{at:new Date(Date.now()+500),allowWhileIdle:true}}]}).catch(()=>{})});
      LP.addListener('localNotificationActionPerformed',e=>{const h=((e.notification||{}).extra||{}).sehife;if(h==='yazilma')yzOpen();if(h==='musteri')mtOpn();if(h==='sifaris')sfAc()})}}
  if(location.hash==='#yazilma')setTimeout(yzOpen,1500);if(location.hash==='#sifaris')setTimeout(sfAc,1500);
  if(!EH&&location.hash==='#musteri'){const go=()=>{const l=document.getElementById('lk'),g=document.getElementById('fbGate');if(LZ.musteri&&(!l||l.offsetParent===null&&getComputedStyle(l).display==='none')&&(!g||g.style.display==='none')){mtOpen();history.replaceState(null,'',location.pathname+location.search)}else setTimeout(go,700)};setTimeout(go,1500)}
  /* yeni müştəri sorğusu: səs + bildiriş, cavab verilənə qədər hər 20 saniyədən bir səs */
  let mqN=new Set(),mqT=0;
  function mqRing(){const L=Object.entries(LZ.musteri||{}).filter(([,m])=>m&&m.st==='gozleyir');
    for(const [id,m] of L){const k=id+':'+m.t;if(mqN.has(k))continue;mqN.add(k);if(FM&&document.hidden)continue;const ti='Yeni müştəri sorğusu',bo=[m.ad,m.ph].filter(Boolean).join(' · ')+'. Təsdiq gözləyir.',LN=NAT&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
      if(LN){LN.schedule({notifications:[{id:(+m.t||1)%2e9+1,title:ti,body:bo,channelId:'yazilma',isExactNotification:false,extra:{sehife:'musteri'},schedule:{at:new Date(Date.now()+1000),allowWhileIdle:true}}]}).catch(()=>{});continue}
      try{if('Notification' in window&&Notification.permission==='granted'){const n=new Notification(ti,{body:bo,tag:'mq'+id,requireInteraction:true});n.onclick=()=>{window.focus();mtOpn();n.close()}}}catch(e){}}
    if(L.length&&sndOn()){if(!mqT){yzBell();mqT=setInterval(yzBell,20000)}}else if(mqT){clearInterval(mqT);mqT=0}}
  function yzNotify(x){if(FM&&document.hidden)return;const ti='Yeni yazılma: '+yd(x.t)+', '+yh(x.t),bo=[x.pl,yzCar(x.pl),x.is].filter(Boolean).join(' · ')+(x.ad?' ('+x.ad+')':'')+'. Təsdiq gözləyir.';
    const LN=NAT&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;if(LN){LN.schedule({notifications:[{id:Math.floor(x.t/6e4)%2e9,title:ti,body:bo,channelId:'yazilma',isExactNotification:false,extra:{sehife:'yazilma'},schedule:{at:new Date(Date.now()+1000),allowWhileIdle:true}}]}).catch(()=>{});return}
    try{if('Notification' in window&&Notification.permission==='granted'){const n=new Notification(ti,{body:bo,tag:'yz'+x.t,requireInteraction:true});n.onclick=()=>{window.focus();yzOpen();n.close()}}}catch(e){}}
  function yzRing(pn){for(const x of pn)if(!rgN.has(x.t+':'+x.c)){rgN.add(x.t+':'+x.c);yzNotify(x)}document.title=pn.length?'🔴 ('+pn.length+') Yazılma · Lubezone':T0;
    if(pn.length&&sndOn()){if(!rgT){yzBell();rgT=setInterval(yzBell,20000)}}else if(rgT){clearInterval(rgT);rgT=0}}
  let yzR=[]; /* indicə imtina olunanlar: müştəriyə WhatsApp yazmaq üçün */
  const yw=(x,t)=>`<a class="wa" href="https://wa.me/${String(x.ph||'').replace(/\D/g,'')}?text=${encodeURIComponent('Salam'+(x.ad?', '+x.ad:'')+'! Lubezone-dan yazırıq. '+t)}" target="_blank" rel="noopener">WhatsApp</a>`;
  function yzUI(){const el=document.getElementById('sp-yz'),nb=document.getElementById('yzN');if(!el||!nb)return;const now=Date.now(),L=YZ.filter(x=>x.t>now-36e5);
    const pn=L.filter(x=>x.st!=='ok'&&x.t>now);yzRing(pn);nb.hidden=!pn.length;nb.textContent=pn.length;let p=document.getElementById('yzPill');
    if(pn.length&&el.offsetParent===null){if(!p){p=document.createElement('button');p.id='yzPill';p.type='button';p.style.cssText='position:fixed;left:16px;bottom:16px;z-index:94;background:#b3261e;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px #0005;cursor:pointer';p.onclick=yzOpen;document.body.appendChild(p)}p.textContent='📅 Təsdiq gözləyir: '+[pn[0].pl,yzCar(pn[0].pl)].filter(Boolean).join(' ')+', '+yd(pn[0].t)+' '+yh(pn[0].t)+(pn.length>1?' (+'+(pn.length-1)+')':'')}else if(p)p.remove();
    if(el.hidden)return;
    let last='';const d0=Math.floor((now+BK)/DY)*DY-BK+yzDay*DY;
    el.innerHTML=`<label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="yzO" ${YON?'checked':''} style="width:20px;height:20px">Müştərilər tətbiqdən yazıla bilsin</label><label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="yzS" ${sndOn()?'checked':''} style="width:20px;height:20px">Yeni yazılmada bu cihazda zəng çalsın</label><button type="button" id="yzT">🔔 Səsi yoxla</button>`+yzR.map(x=>`<div class="yzr"><span class="h">${yh(x.t)}</span><span><b>${E(x.pl)}</b><small>${yd(x.t)} · ✕ İmtina olundu, saat yenə açıqdır</small></span><span class="a">${yw(x,'Təəssüf ki, '+yd(x.t)+', saat '+yh(x.t)+' üçün yazılmanızı qəbul edə bilmədik. Başqa vaxt seçin, zəhmət olmasa.')}<button type="button" data-yzrx="${x.t}">Bağla</button></span></div>`).join('')+(L.map(x=>{const g=yd(x.t),h=g!==last?`<h3 class="yzh">${g}</h3>`:'';last=g;const ok=x.st==='ok';
      return h+`<div class="yzr${ok?'':' pn'}"><span class="h">${yh(x.t)}</span><span>${mfP(x.uid,x.ad)}<b>${E(x.pl)}</b>${yzCar(x.pl)?' · <b>'+E(yzCar(x.pl))+'</b>':''} · ${E(x.is)}<small>${E([x.ad,x.ph].filter(Boolean).join(' · '))}</small><small class="${ok?'yok':'ypn'}">${ok?'✓ Təsdiqlənib':'⏳ Təsdiq gözləyir'}</small></span><span class="a">${ok?`<button type="button" class="pri" data-yzq="${x.t}">Qəbul aç</button>${yw(x,'Servisə yazılmanız təsdiqləndi: '+g+', saat '+yh(x.t)+'. Sizi gözləyirik.')}<button type="button" class="dan" data-yzd="${x.t}">Ləğv et</button>`:`<button type="button" class="pri" data-yza="${x.t}">✓ Təsdiqlə</button><button type="button" class="dan" data-yzd="${x.t}">✕ İmtina</button>`}</span></div>`}).join('')||'<p class="note">Hələ yazılan yoxdur.</p>')+
      `<h3 class="yzh">Saatı bağla</h3><p class="note" style="margin:4px 0 8px">Məşğul olduğunuz saata basın, müştəri onu seçə bilməyəcək. Bir də bassanız, açılır.</p><select id="yzG" style="width:auto">${Array.from({length:14},(_,i)=>`<option value="${i}" ${i===yzDay?'selected':''}>${yd(d0+(i-yzDay)*DY+HF*18)}</option>`).join('')}</select>
      <div class="yzg">${Array.from({length:18},(_,i)=>d0+(i+18)*HF).map(t=>{const m=YZ.some(x=>x.t===t),b=YB.has(t);return `<button type="button" data-yzb="${t}" class="${b&&!m?'off':''}" ${m||t<now?'disabled':''}>${yh(t)}${m?' 🚗':b?' ✕':''}</button>`}).join('')}</div>`}
  document.addEventListener('lzyz',yzUI);
  document.addEventListener('change',async e=>{if(e.target.id==='yzG'){yzDay=+e.target.value;yzUI()}if(e.target.id==='yzS'){try{localStorage.setItem('lz_yzsnd',e.target.checked?'1':'0')}catch(x){}yzUI()}if(e.target.id==='yzO'){const f=await authed;f.Fs.setDoc(f.Fs.doc(f.db,'dukan','yazilma'),{on:e.target.checked}).catch(er=>alert('Saxlanmadı: '+er.code))}});
  document.addEventListener('click',async e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
    if(q('#yzT')){acOn();setTimeout(yzBell,150);try{if(!NAT&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(x){}return}
    if((b=q('[data-yzq]'))){const x=YZ.find(y=>y.t===+b.dataset.yzq);if(x&&window.lzYzNew)window.lzYzNew(x)}
    else if((b=q('[data-yzd]'))){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Əminsiniz?';return}const f=await authed,w=f.Fs.writeBatch(f.db),t=b.dataset.yzd;x=YZ.find(y=>y.t===+t);w.delete(f.Fs.doc(f.db,'yazilma',t));w.delete(f.Fs.doc(f.db,'yz_dolu',t));w.commit().then(()=>{oyat();if(x){yzR.push(x);yzUI()}}).catch(er=>alert('Alınmadı: '+er.code))}
    else if((b=q('[data-yza]'))){b.disabled=true;const f=await authed;f.Fs.updateDoc(f.Fs.doc(f.db,'yazilma',b.dataset.yza),{st:'ok'}).then(oyat).catch(er=>{b.disabled=false;alert('Alınmadı: '+er.code)})}
    else if((b=q('[data-yzrx]'))){yzR=yzR.filter(y=>y.t!==+b.dataset.yzrx);yzUI()}
    else if((b=q('[data-yzb]'))){const f=await authed,t=+b.dataset.yzb,r=f.Fs.doc(f.db,'yz_dolu',String(t));b.disabled=true;(YB.has(t)?f.Fs.deleteDoc(r):f.Fs.setDoc(r,{t,b:1})).catch(er=>alert('Alınmadı: '+er.code))}});
  const BON0={on:false,n:3,t:'10% endirim',pc:10,from:new Date(2026,11,23).getTime()};let BON=BON0;
  function setBon(b){BON=b||BON0;window.lzBonus=BON;document.dispatchEvent(new Event('lzbonus'))}window.lzBonus=BON;
  const isoL=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  /* ---- Sayt sifarişləri (lubezone.az): sifaris/{id} {uid,ph,ad,L:[{i,n,p,q}],tot,q,t,st,tks}. tks: taksi pulu (sahib əllə yazır). st: yeni → ok → hazir → bitdi; redd (dükan), legv (müştəri) ----
     Qiyməti müştərinin brauzeri göndərir, ona görə hər malın yanında bazadakı indiki qiymət və qalıq yoxlanır. Satış yazılmır: satışı sahib özü vurur */
  const sfTk=x=>String(x.q||'').startsWith('Taksi ilə göndərin.'),sfTx={};/* sfTx: yazılmaqda olan taksi pulu */
  let SF=[],sfN=new Set(),sfT=0,sfK=false,sfV=new Set(),sfX=[];/* sfV: bu açılışda aktiv görünən sifarişlər; sfX: müştərinin ləğv etdikləri (baxılana qədər) */
  const SFS={yeni:'⏳ Yeni',ok:'✓ Qəbul olunub',hazir:'📦 Hazırdır',bitdi:'Təhvil verilib',redd:'✕ Ləğv etmisiniz',legv:'✕ Müştəri ləğv edib'},sfP=x=>Math.round((+x||0)*100)/100,sfM=x=>sfP(x).toFixed(2).replace(/\.00$/,'').replace('.',',')+' ₼',sfTel=x=>'0'+String(x.ph||'').replace(/\D/g,'').replace(/^994/,'').replace(/^(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4');
  const sfL=x=>(Array.isArray(x.L)?x.L:[]).filter(Boolean).slice(0,50),sfAc=()=>acGo('sifaris',()=>true,()=>{const w=document.getElementById('mtW');if(w)w.style.display='none';sfOpen()});
  function sfBil(x,lg){if(FM&&document.hidden)return;const ti=lg?'Müştəri sifarişi ləğv etdi':'Yeni sifariş: '+sfM(x.tot),bo=[x.ad,sfTel(x),sfL(x).map(i=>i.n+' × '+i.q).join(', ')].filter(Boolean).join(' · ').slice(0,180),LN=NAT&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
    if(LN){LN.schedule({notifications:[{id:(Math.floor((+x.t||1)/1e3)+(lg?1e8:0))%2e9,title:ti,body:bo,channelId:'yazilma',isExactNotification:false,extra:{sehife:'sifaris'},schedule:{at:new Date(Date.now()+1000),allowWhileIdle:true}}]}).catch(()=>{});return}
    try{if('Notification' in window&&Notification.permission==='granted'){const n=new Notification(ti,{body:bo,tag:(lg?'sl':'sf')+x.id,requireInteraction:true});n.onclick=()=>{window.focus();sfAc();n.close()}}}catch(e){}}
  function sfUI(){const P=SF.filter(x=>x.st==='yeni'),b=document.getElementById('sfB');for(const x of P)if(!sfN.has(x.id)){sfN.add(x.id);sfBil(x)}
    for(const x of SF){if(['yeni','ok','hazir'].includes(x.st))sfV.add(x.id);else if(sfV.delete(x.id)&&x.st==='legv'){sfX.push(x);sfBil(x,1);if(sndOn())yzBell()}}
    if(b)b.innerHTML='<span class="mi" aria-hidden="true">🛒</span>Sayt sifarişləri'+(P.length?` (${P.length} yeni)`:'');
    if(P.length&&sndOn()){if(!sfT){yzBell();sfT=setInterval(yzBell,20000)}}else if(sfT){clearInterval(sfT);sfT=0}
    const w=document.getElementById('sfW'),ac=w&&w.style.display!=='none';let p=document.getElementById('sfPill');
    if(P.length&&!ac){if(!p){p=document.createElement('button');p.id='sfPill';p.type='button';p.style.cssText='position:fixed;left:16px;bottom:72px;z-index:94;background:#b3261e;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px #0005;cursor:pointer;max-width:calc(100vw - 32px)';p.onclick=sfAc;document.body.appendChild(p)}p.textContent='🛒 Yeni sifariş: '+(P[0].ad||sfTel(P[0]))+', '+sfM(P[0].tot)+(P.length>1?' (+'+(P.length-1)+')':'')}else if(p)p.remove();
    let l=document.getElementById('sfLg');if(ac)sfX=[];if(sfX.length){if(!l){l=document.createElement('button');l.id='sfLg';l.type='button';l.style.cssText='position:fixed;left:16px;bottom:126px;z-index:94;background:#10201c;color:#fff;border:2px solid #f4b400;border-radius:999px;padding:11px 18px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px #0005;cursor:pointer;max-width:calc(100vw - 32px)';l.onclick=()=>{sfK=true;sfAc()};document.body.appendChild(l)}const x=sfX[sfX.length-1];l.textContent='✕ Müştəri ləğv etdi: '+(x.ad||sfTel(x))+', '+sfM(x.tot)}else if(l)l.remove();
    if(ac)sfDraw()}
  function sfDraw(){const R=document.getElementById('sfR');if(!R)return;const A=SF.filter(x=>['yeni','ok','hazir'].includes(x.st)),K=SF.filter(x=>!['yeni','ok','hazir'].includes(x.st)),B='min-height:42px;border-radius:9px;padding:0 14px;font:600 15px system-ui,sans-serif;cursor:pointer;',pr=B+'background:#00463c;color:#fff;border:0',gh=B+'background:#eef3f1;color:#10201c;border:0',dn=B+'background:#fff;color:#b3261e;border:1.5px solid #b3261e';
    const kart=x=>{const L=sfL(x),tp=sfP(x.tks),tk=sfTk(x)||tp>0,ak=['yeni','ok','hazir'].includes(x.st);let cem=0;const S=L.map(i=>{const p=(LZ.products||{})[i.i],q=Math.max(0,+i.q||0),n=p?sfP(p.p):sfP(i.p),s=p?+p.s||0:0;cem+=n*q;const W=[!p?'bu mal proqramda yoxdur':'',p&&sfP(i.p)!==n?'müştəri '+sfM(i.p)+' görüb, indi '+sfM(n)+'-dır':'',p&&x.st!=='bitdi'&&s<q?(s>0?'stokda '+(Math.round(s*100)/100)+' var':'stokda yoxdur'):''].filter(Boolean);
        return `<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:7px 0;border-top:1px solid #e3eae7"><b>${E(p?p.n:i.n)}</b><span style="white-space:nowrap"><b>${q}</b> × ${sfM(n)}</span>${W.length?`<small style="grid-column:1/-1;color:#b3261e;font-weight:600;font-size:14px">⚠ ${E(W.join('; '))}</small>`:''}</div>`}).join(''),
      tel='+'+String(x.ph||'').replace(/\D/g,''),ws=t=>`https://wa.me/${tel.slice(1)}?text=${encodeURIComponent('Salam'+(x.ad?', '+x.ad:'')+'! Lubezone-dan yazırıq. '+t)}`,d=new Date(+x.t||0),z=n=>String(n).padStart(2,'0'),b=(s,t,c)=>`<button type="button" data-sf="${E(x.id)}|${s}" style="${c}">${t}</button>`;
      return `<div style="border:${x.st==='yeni'?'2px solid #b3261e':'1px solid #dde5e2'};border-radius:12px;padding:12px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-size:18px">${E(x.ad||'Ad yazılmayıb')}</b><b>${E(SFS[x.st]||x.st)}</b></div><div style="color:#5b6b66;margin:2px 0 8px"><b style="color:#10201c">${E(sfTel(x))}</b> · ${z(d.getDate())}.${z(d.getMonth()+1)}.${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}</div>${S}<div style="display:flex;justify-content:space-between;border-top:2px solid #00463c;padding-top:8px;font-weight:700"><span>${tk?'Məhsullar':'Cəmi'}</span><span style="font-size:${tk?16:19}px">${sfM(cem)}</span></div>${tk?`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0"><label for="sfI${E(x.id)}"><b>🚕 Taksi pulu, ₼</b></label>${ak?`<span style="display:flex;gap:8px"><input id="sfI${E(x.id)}" data-tkv="${E(x.id)}" inputmode="decimal" autocomplete="off" value="${E(sfTx[x.id]??(tp?String(tp).replace('.',','):''))}" style="width:90px;min-height:42px;border:1.5px solid #00463c;border-radius:9px;padding:0 10px;font:700 17px system-ui,sans-serif;text-align:right"><button type="button" data-tks="${E(x.id)}" style="${pr}">${tp?'Dəyiş':'Yaz'}</button></span>`:`<b>${tp?sfM(tp):'yazılmayıb'}</b>`}</div><div style="display:flex;justify-content:space-between;border-top:1px solid #e3eae7;padding-top:8px;font-weight:700"><span>Cəmi</span><span style="font-size:19px">${sfM(cem+tp)}</span></div>`:''}${x.q?`<div style="background:#fff7e0;border-radius:8px;padding:8px 10px;margin-top:8px">Qeyd: ${E(x.q)}</div>`:''}
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${x.st==='yeni'?b('ok','✓ Qəbul et',pr):x.st==='ok'?b('hazir','📦 Hazırdır',pr):x.st==='hazir'?b('bitdi','Təhvil verildi',pr):''}<a href="tel:${E(tel)}" style="${gh};display:inline-flex;align-items:center;text-decoration:none">Zəng et</a><a href="${E(ws(x.st==='hazir'?(tk?'Sifarişiniz hazırdır, taksi ilə göndəririk. Məhsullar: '+sfM(cem)+(tp?', taksi: '+sfM(tp)+', cəmi: '+sfM(cem+tp):'')+'.':'Sifarişiniz hazırdır, gəlib götürə bilərsiniz. Məbləğ: '+sfM(cem)+'.'):x.st==='redd'?'Təəssüf ki, sifarişinizi ləğv etməli olduq. Sualınız varsa, bura yazın.':tk&&tp?'Sifarişiniz: məhsullar '+sfM(cem)+', taksi '+sfM(tp)+', cəmi '+sfM(cem+tp)+'.':'Sifarişiniz barədə.'))}" target="_blank" rel="noopener" style="${gh};display:inline-flex;align-items:center;text-decoration:none">${x.st==='redd'?'WhatsApp-da xəbər ver':'WhatsApp'}</a>${['yeni','ok','hazir'].includes(x.st)?b('redd','✕ Ləğv et',dn):''}</div></div>`};
    const op=R.querySelector('details');if(op)sfK=op.open;R.innerHTML=(A.map(kart).join('')||'<p style="color:#5b6b66">Yeni sifariş yoxdur. Müştəri lubezone.az-da sifariş verəndə burada görünəcək.</p>')+(K.length?`<details ${sfK?'open':''}><summary style="cursor:pointer;min-height:40px;font-weight:600">Bitmiş sifarişlər (${K.length})</summary>${K.slice(0,40).map(kart).join('')}</details>`:'')}
  function sfOpen(){let w=document.getElementById('sfW');if(!w){w=document.createElement('div');w.id='sfW';w.style.cssText='position:fixed;inset:0;z-index:96;background:#0008;display:grid;place-items:center;padding:12px';
      w.innerHTML=`<div role="dialog" aria-label="Sayt sifarişləri" style="background:#fff;color:#10201c;border-radius:16px;padding:18px;width:min(640px,100%);max-height:90vh;overflow:auto;font:15px system-ui,sans-serif"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3 style="margin:0">🛒 Sayt sifarişləri</h3><button type="button" id="sfX" style="min-height:40px">Bağla</button></div><div id="sfR"></div></div>`;document.body.appendChild(w);
      w.addEventListener('input',e=>{if(e.target.dataset.tkv)sfTx[e.target.dataset.tkv]=e.target.value});const bg=()=>{w.style.display='none';sfUI()};w.addEventListener('click',async e=>{if(e.target===w||e.target.id==='sfX')return bg();const y=e.target.closest('[data-tks]');if(y){const id=y.dataset.tks,i=document.getElementById('sfI'+id),n=Number(i.value.trim().replace(',','.'));if(!i.value.trim()||!(n>=0&&n<=500)){i.style.borderColor='#b3261e';i.focus();return}y.disabled=true;const f=await authed;try{await f.Fs.updateDoc(f.Fs.doc(f.db,'sifaris',id),{tks:sfP(n)});delete sfTx[id];sfDraw()}catch(er){y.disabled=false;alert('Alınmadı: '+(er.code||er.message))}return}const b=e.target.closest('[data-sf]');if(!b)return;const [id,st]=b.dataset.sf.split('|');if(st==='redd'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Əminsiniz? Bir də basın';return}b.disabled=true;const f=await authed;try{await f.Fs.updateDoc(f.Fs.doc(f.db,'sifaris',id),{st});if(typeof oyat==='function')oyat()}catch(er){b.disabled=false;alert('Alınmadı: '+(er.code||er.message))}})}
    w.style.display='grid';sfUI()}
  /* ---- "Müştəri tətbiqi" pəncərəsi (⋯ menyusunda) ---- */
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mtOpen(){let w=document.getElementById('mtW');
    if(!w){w=document.createElement('div');w.id='mtW';w.style.cssText='position:fixed;inset:0;z-index:96;background:#0008;display:grid;place-items:center;padding:12px';
      w.innerHTML=`<div style="background:#fff;color:#10201c;border-radius:16px;padding:18px;width:min(640px,100%);max-height:90vh;overflow:auto;font:15px system-ui,sans-serif">
      <div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">📱 Müştəri tətbiqi</h3><button id="mtX" style="min-height:36px">Bağla</button></div>
      <p style="color:#5b6b66;margin:6px 0 12px">Müştəri telefon nömrəsini yazır və sizə WhatsApp və ya SMS ilə hazır mesaj göndərir. Mesaj <b>həmin nömrədən</b> gəlibsə, nömrə onundur, təsdiqləyin. Təsdiqdən əvvəl heç nə görmür. Maşını yalnız sonuncu servisdə yazılan telefon və parkın sahibi görür; maşın satılanda yeni sahibin nömrəsini aşağıda yazın.</p>
      <div id="mtRq"></div>
      <h4 style="margin:14px 0 6px">Maşının telefonunu dəyiş</h4>
      <input id="mtQ" type="search" placeholder="" aria-label="Maşının nömrəsi" style="width:100%;min-height:44px;font-size:17px;padding:0 12px;border:1px solid #ccc;border-radius:10px;text-transform:uppercase">
      <div id="mtR" style="margin-top:10px"></div>
      <h4 style="margin:18px 0 6px">Məhsul şəkilləri</h4>
      <input id="mtPq" type="search" placeholder="Məhsulun adı" aria-label="Məhsulun adı" style="width:100%;min-height:44px;font-size:17px;padding:0 12px;border:1px solid #ccc;border-radius:10px">
      <div id="mtPr" style="margin-top:10px"></div><input type="file" id="mtPf" accept="image/*" hidden>
      <h4 style="margin:18px 0 6px">🎁 Bonus</h4><p style="color:#5b6b66;margin:0 0 8px">Müştəri bunu tətbiqdə görür. Yağ dəyişilən hər gəliş bir dəfə sayılır.</p>
      <div style="display:grid;gap:8px"><label style="display:flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" id="bnO" style="width:22px;height:22px">Bonus işləsin</label>
      ${[['bnN','Neçənci gəlişdə','type="number" min="2" max="50"'],['bnT','Nə qazanır (məsələn: 10% endirim, Hədiyyə: sistem təmizləyici)','maxlength="80"'],['bnP','Endirim faizi (hədiyyədirsə, boş qoyun)','type="number" min="0" max="90"'],['bnF','Hansı tarixdən sayılsın','type="date"']].map(([i,l,a])=>`<label style="display:grid;gap:4px;font-size:13px;color:#5b6b66">${l}<input id="${i}" ${a} style="min-height:40px;font-size:16px;padding:0 10px;border:1px solid #ccc;border-radius:8px"></label>`).join('')}
      <button id="bnS" style="min-height:44px;background:#00463c;color:#fff;border:0;border-radius:10px;font-weight:700">Bonusu saxla</button></div>
      <h4 style="margin:18px 0 6px">Dükan məlumatı (tətbiqdə "Əlaqə")</h4>
      <div style="display:grid;gap:8px">${['ad:Ad','unvan:Ünvan','tel:Telefon','saat:İş saatları','xerite:Xəritə linki'].map(x=>{const [k,l]=x.split(':');return `<label style="display:grid;gap:4px;font-size:13px;color:#5b6b66">${l}<input data-dk="${k}" style="min-height:40px;font-size:16px;padding:0 10px;border:1px solid #ccc;border-radius:8px"></label>`}).join('')}
      <button id="mtDk" style="min-height:44px;background:#00463c;color:#fff;border:0;border-radius:10px;font-weight:700">Dükan məlumatını saxla</button></div></div>`;
      document.body.appendChild(w);w.addEventListener('click',e=>{if(e.target===w)w.style.display='none'});w.querySelector('#mtX').onclick=()=>w.style.display='none';
      w.querySelector('#mtQ').oninput=mtList;
      w.querySelector('#mtPq').oninput=mtPics;const pf=w.querySelector('#mtPf');let pfId='';
      w.querySelector('#mtPr').addEventListener('click',async e=>{const a=e.target.closest('[data-pf]'),x=e.target.closest('[data-px]');
        if(a){pfId=a.dataset.pf;pf.value='';pf.click()}
        if(x&&confirm('Şəkil silinsin?')){try{await picDel(x.dataset.px)}catch(er){alert('Silinmədi: '+(er.code||er.message))}mtPics()}});
      pf.onchange=async()=>{const fl=pf.files[0],id=pfId;if(!fl||!id)return;const b=w.querySelector(`[data-pf="${CSS.escape(id)}"]`);if(b){b.disabled=true;b.textContent='Yüklənir…'}
        try{await picSave(id,await picShrink(fl))}catch(er){alert('Şəkil saxlanmadı: '+(er.code||er.message||'fayl oxunmadı'))}mtPics()};
      w.querySelector('#mtRq').addEventListener('click',async e=>{const b=e.target.closest('[data-rq]');if(!b)return;const f=await authed,[uid,st]=b.dataset.rq.split('|');b.disabled=true;const B=f.Fs.writeBatch(f.db);B.update(f.Fs.doc(f.db,'musteri',uid),{st,ok:Date.now()});
        /* təsdiqlə birlikdə müştərinin bütün maşınları da dərhal gedir (tətbiq gözləməsin) */
        try{const m=LZ.musteri[uid];if(st==='tesdiq'&&!cvB&&['sales','hist','products','parks','parkcar','cfg','masinph'].every(c=>LZ[c])){let d;LZ.musteri[uid]={...m,st};try{d=csBuild().out['mm/'+uid]}finally{LZ.musteri[uid]=m}if(d)B.set(f.Fs.doc(f.db,'mm',uid),d)}else if(st==='redd')B.delete(f.Fs.doc(f.db,'mm',uid))}catch(er){console.error('[fb] maşınlar',er)}
        try{await B.commit()}catch(er){b.disabled=false;alert('Alınmadı: '+(er.code||er.message))}});
      w.querySelector('#bnS').onclick=async()=>{const v=i=>w.querySelector('#'+i).value.trim(),n=Math.round(+v('bnN')),t=v('bnT'),pc=+v('bnP')||0,from=v('bnF')?new Date(v('bnF')+'T00:00').getTime():0,on=w.querySelector('#bnO').checked;
        if(on&&(!(n>=2)||!t||!from))return alert('Neçənci gəliş (ən azı 2), nə qazanır və tarix yazılmalıdır.');const f=await authed;try{await f.Fs.setDoc(f.Fs.doc(f.db,'dukan','bonus'),{on,n:n||3,t,pc:pc>0&&pc<=90?pc:null,from:from||Date.now()});alert('Bonus saxlanıldı')}catch(er){alert('Saxlanmadı: '+(er.code||er.message))}};
      w.querySelector('#mtDk').onclick=async()=>{const f=await authed,o={};w.querySelectorAll('[data-dk]').forEach(i=>o[i.dataset.dk]=i.value.trim());await f.Fs.setDoc(f.Fs.doc(f.db,'dukan','info'),o);alert('Dükan məlumatı saxlanıldı')};
      w.querySelector('#mtR').addEventListener('click',async e=>{const b=e.target.closest('[data-mts]'),r=e.target.closest('[data-mtr]');const f=await authed;
        if(b){const pl=b.dataset.mts,inp=w.querySelector(`[data-mti="${pl}"]`),ph=inp.value.split(/[,;]/).map(normPh).filter(Boolean);if(inp.value.trim()&&!ph.length)return alert('Nömrə düzgün deyil. Məsələn: 50 123 45 67');
          await f.Fs.setDoc(f.Fs.doc(f.db,'masinph',pl),{ph,t:Date.now()});alert(ph.length?'Saxlanıldı. Maşını indi yalnız bu nömrə görür.':'Saxlanıldı. Maşın heç bir müştəriyə görünmür.')}
        if(r){await f.Fs.deleteDoc(f.Fs.doc(f.db,'masinph',r.dataset.mtr));alert('Avtomatik qaydaya qaytarıldı.')}})}
    w.querySelector('#bnO').checked=!!BON.on;w.querySelector('#bnN').value=BON.n;w.querySelector('#bnT').value=BON.t;w.querySelector('#bnP').value=BON.pc||'';w.querySelector('#bnF').value=isoL(BON.from);
    const D=LZ.dukan||{};w.querySelectorAll('[data-dk]').forEach(i=>i.value=D[i.dataset.dk]||'');w.style.display='grid';mtReq();mtList();mtPics();if(Object.values(LZ.musteri||{}).some(m=>m.st==='gozleyir'))w.firstElementChild.scrollTop=0;else w.querySelector('#mtQ').focus()}
  /* məhsul şəkilləri: katalog/s_{məhsul id} (JPEG, kiçildilmiş), siyahısı katalog/sekiller */
  async function picShrink(file,free){const im=await createImageBitmap(file),k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');W=Math.max(1,Math.round(im.width*k)),H=Math.max(1,Math.round(im.height*k)),S=Math.max(W,H),CW=free?W:S,CH=free?H:S;c.width=CW;c.height=CH; /* kvadrat: tətbiqdə kəsilməsin */
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,CW,CH);g.drawImage(im,(CW-W)/2,(CH-H)/2,W,H);let q=.82,d;do{d=c.toDataURL('image/jpeg',q);q-=.12}while(d.length>400000&&q>.3);return d}
  async function picSave(id,d,v){const f=await authed,b=f.Fs.writeBatch(f.db),t=Math.max(Date.now(),v||0);b.set(f.Fs.doc(f.db,'katalog','s_'+id),{d,t});b.set(f.Fs.doc(f.db,'katalog','sekiller'),{ids:{[id]:t}},{merge:true});await b.commit()}
  /* saytla gələn hazır şəkillər (img/ys/l.json {v,m:{id:ad}}): bir dəfə bazaya yazılır; v-dən sonra əl ilə qoyulan şəklə dəymir, ad uyğun gəlməsə yazmır */
  let ysOn=false;
  async function yeniSekil(f){if(ysOn)return;ysOn=true;try{await ysGo(f)}finally{ysOn=false}}
  async function ysGo(f){const l=await(await fetch('img/ys/l.json',{cache:'no-cache'})).json(),d=await f.Fs.getDocFromServer(f.Fs.doc(f.db,'katalog','sekiller')),x=d.exists()?d.data():{},I=x.ids||{};if((x.y||0)>=l.v)return;
    for(let i=0;i<20&&!Object.keys(LZ.products||{}).length;i++)await new Promise(r=>setTimeout(r,1500));
    const nn=s=>String(s||'').toUpperCase().replace(/ATF D3\b/,'ATF 3').replace('SWAG 1094196','SWAG 10924196').replace(/\(1 ?L\)/,'').replace(/\s+/g,' ').trim();if(!Object.keys(LZ.products||{}).length)return;
    for(const [id,n] of Object.entries(l.m)){const p=LZ.products[id];if(!p||nn(p.n)!==nn(n)||(I[id]||0)>=l.v||(I[id]&&l.n&&!l.n.includes(id)))continue;/* l.n: bu dəfəki yeni şəkillər; köhnələr təkrar yazılmır */const r=await fetch('img/ys/'+id+'.jpg?v='+l.v);if(!r.ok)throw 0;await picSave(id,await picShrink(await r.blob()),l.v)}
    await f.Fs.setDoc(f.Fs.doc(f.db,'katalog','sekiller'),{y:l.v},{merge:true})}
  async function picDel(id){const f=await authed,b=f.Fs.writeBatch(f.db);b.delete(f.Fs.doc(f.db,'katalog','s_'+id));b.set(f.Fs.doc(f.db,'katalog','sekiller'),{ids:{[id]:f.Fs.deleteField()}},{merge:true});await b.commit()}
  /* məhsulun redaktə pəncərəsində şəkil (hər iki bölmə) */
  window.lzPic={get:async id=>{const f=await authed,d=await f.Fs.getDoc(f.Fs.doc(f.db,'katalog','s_'+id));return d.exists()?d.data().d||'':''},save:async(id,file)=>{const d=await picShrink(file);await picSave(id,d);return d},del:picDel};
  function mtPics(){const w=document.getElementById('mtW');if(!w)return;const lw=s=>String(s).toLowerCase().replace(/ı|i\u0307/g,'i'),R=w.querySelector('#mtPr'),q=lw(w.querySelector('#mtPq').value).trim().split(/\s+/).filter(Boolean),I=LZ.pics||{},A=Object.entries(LZ.products||{}).filter(([,p])=>p&&p.n&&+p.p>0),n=A.filter(([i])=>I[i]).length;
    const L=q.length?A.filter(([,p])=>q.every(x=>lw(p.n).includes(x))).slice(0,20):[];
    R.innerHTML=`<p style="color:#5b6b66;margin:0 0 8px">Şəkli olan: ${n} / ${A.length}. Məhsulun adını yazın, sonra şəkil seçin və ya çəkin.</p>`+L.map(([i,p])=>`<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid #dde5e2;border-radius:10px;padding:8px 10px;margin-bottom:6px"><b style="flex:1 1 200px">${E(p.n)}</b><button data-pf="${E(i)}" style="min-height:38px;background:#00463c;color:#fff;border:0;border-radius:8px;padding:0 12px">${I[i]?'📷 Dəyiş':'📷 Şəkil əlavə et'}</button>${I[i]?`<button data-px="${E(i)}" style="min-height:38px;border-radius:8px;padding:0 12px">Sil</button>`:''}</div>`).join('')}
  /* müştərinin profil şəkli: siyahılarda kiçik yumru, basanda böyük açılır */
  LZ.mfoto={};if(!EH)authed.then(f=>f.Fs.onSnapshot(f.Fs.collection(f.db,'mfoto'),s=>{const o={};s.docs.forEach(d=>{const k=d.data().k;if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(k||''))o[d.id]=k});LZ.mfoto=o;const w=document.getElementById('mtW');if(w&&w.style.display!=='none')mtReq();document.dispatchEvent(new Event('lzyz'))},()=>{}));
  const mfP=(uid,n)=>LZ.mfoto[uid]?`<button type="button" class="mfP" data-mf="${E(uid)}" data-mfn="${E(n||'')}" aria-label="${E(n||'Müştəri')}: şəkli böyüt"><img src="${LZ.mfoto[uid]}" alt=""></button>`:'';
  function mfOpen(uid,n){let v=document.getElementById('mfV');if(!v){v=document.createElement('div');v.id='mfV';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Müştərinin şəkli');v.innerHTML='<img alt=""><b></b><button type="button" aria-label="Bağla">✕</button>';v.onclick=()=>{v.hidden=true};document.body.appendChild(v);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!v.hidden){v.hidden=true;e.stopImmediatePropagation()}},true)}
    const im=v.querySelector('img');v.dataset.u=uid;im.src=LZ.mfoto[uid]||'';v.querySelector('b').textContent=n||'';v.hidden=false;v.querySelector('button').focus();
    authed.then(f=>f.Fs.getDoc(f.Fs.doc(f.db,'mfotob',uid))).then(d=>{const s=d.exists()&&d.data().d;if(v.dataset.u===uid&&/^data:image\/jpeg;base64,/.test(s||''))im.src=s}).catch(()=>{})}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mf]');if(b){e.preventDefault();e.stopPropagation();mfOpen(b.dataset.mf,b.dataset.mfn)}},true);
  function mtReq(){const w=document.getElementById('mtW');if(!w)return;const R=w.querySelector('#mtRq'),M=Object.entries(LZ.musteri||{}),{cars}=csBuild();
    /* telefon → bu nömrənin yazıldığı maşınlar (köhnə gəlişlər də): sahib yadda saxlamasın */
    const PHM={};for(const s of Object.values(allSvc())){if(!s||!s.svc||!s.svc.plate)continue;const p=normPh(s.svc.ph);if(!p)continue;const k=normPl(s.svc.plate),o=PHM[p]=PHM[p]||{},x=o[k]=o[k]||{t:0,cn:''};if(s.t>=x.t){x.t=s.t;if(s.svc.cn)x.cn=s.svc.cn}}
    const dt=t=>{const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear()},n0=p=>'0'+String(p).replace('+994','').replace(/^(\d\d)(\d{3})(\d\d)(\d\d)$/,'$1 $2 $3 $4');
    const kod=(uid,ph)=>String(Math.abs([...String(uid+ph)].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7))%9000+1000);
    const chk=ph=>{const L=Object.entries(cars).filter(([,c])=>c.ph.includes(ph)),old=Object.entries(PHM[ph]||{}).filter(([k])=>!(cars[k]&&cars[k].ph.includes(ph)));
      const ln=(k,c,t,cn,x)=>`<div style="padding:3px 0"><b>${E(c.plate)}</b> ${E([c.mk,c.md].filter(Boolean).join(' '))}${t?` · son gəliş ${dt(t)}`:''}${cn?` · adı: <b>${E(cn)}</b>`:''}${x||''}</div>`;
      if(!L.length&&!old.length)return `<div style="background:#fff7e0;border-radius:8px;padding:8px 10px;margin-top:6px">Bu nömrə ilə servis qeydi yoxdur. Yeni müştəridir və ya servisdə başqa nömrə yazdırıb. Təsdiqləsəniz, heç kimin tarixçəsini görməyəcək.</div>`;
      return (L.length?`<div style="background:#e6f5ec;border-radius:8px;padding:8px 10px;margin-top:6px"><b style="color:#0a7a45">✓ Bu nömrə servisdə yazılıb. Təsdiqləsəniz, bunları görəcək:</b>${L.map(([k,c])=>ln(k,c,c.lt,((PHM[ph]||{})[k]||{}).cn,c.pkN?' · park: '+E(c.pkN):'')).join('')}</div>`:'')+(old.length?`<div style="background:#f3f5f4;border-radius:8px;padding:8px 10px;margin-top:6px">Əvvəl bu nömrə ilə gəlib, indi başqa nömrədədir (görməyəcək):${old.map(([k,x])=>ln(k,cars[k]||{plate:k},x.t,x.cn)).join('')}</div>`:'')};
    const P=M.filter(([,m])=>m.st==='gozleyir').sort((a,b)=>(b[1].t||0)-(a[1].t||0)),A=M.filter(([,m])=>m.st==='tesdiq');
    const row=([uid,m],btns,nw)=>{const ph=normPh(m.ph);return `<div style="border:1px solid #dde5e2;border-radius:10px;padding:10px;margin-bottom:8px">${mfP(uid,m.ad)}<div style="font-size:20px;font-weight:700">${E(ph?n0(ph):m.ph)}</div>Google adı: <b>${E(m.ad||'—')}</b> <small style="color:#5b6b66">${E(m.email)}</small>${chk(ph)}
      ${nw?`<div style="margin-top:8px"><b>Nömrə onundurmu?</b> <b>${E(n0(ph))}</b> nömrəsindən WhatsApp və ya SMS-də <b>Kod: ${kod(uid,m.ph)}</b> yazılan mesaj gəlibsə, bəli. Həmin nömrədən zəng edibsə də, bəli. Gəlməyibsə, aşağıdan özünüz soruşun.</div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><a href="https://wa.me/${ph.replace('+','')}?text=${encodeURIComponent('Salam! Lubezone tətbiqində '+n0(ph)+' nömrəsi ilə qeydiyyat sorğusu var. Siz göndərmisinizsə, "Bəli" yazın.')}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:38px;border-radius:8px;padding:0 14px;background:#128c4b;color:#fff;text-decoration:none;font-weight:600">WhatsApp ilə soruş</a><a href="tel:${ph}" style="display:inline-flex;align-items:center;min-height:38px;border-radius:8px;padding:0 14px;background:#eef3f1;color:#10201c;text-decoration:none">Zəng et</a></div>`:''}<div style="display:flex;gap:6px;margin-top:8px">${btns}</div></div>`};
    R.innerHTML=`<h4 style="margin:6px 0">Yeni sorğular ${P.length?`<span style="background:#b3261e;color:#fff;border-radius:99px;padding:0 8px">${P.length}</span>`:''}</h4>`+(P.map(x=>row(x,`<button data-rq="${x[0]}|tesdiq" style="min-height:38px;background:#00463c;color:#fff;border:0;border-radius:8px;padding:0 14px">✓ Təsdiqlə</button><button data-rq="${x[0]}|redd" style="min-height:38px;border-radius:8px;padding:0 14px">Rədd et</button>`,1)).join('')||'<p style="color:#5b6b66">Yeni sorğu yoxdur.</p>')+
      (A.length?`<details style="margin-top:6px"><summary style="cursor:pointer">Təsdiqlənmiş müştərilər (${A.length})</summary>${A.map(x=>row(x,`<button data-rq="${x[0]}|redd" style="min-height:34px;border-radius:8px;padding:0 12px">Girişi ləğv et</button>`)).join('')}</details>`:'')}
  let mtSeen=-1;
  function mtBadge(){if(EH)return;const n=Object.values(LZ.musteri||{}).filter(m=>m.st==='gozleyir').length;const b=document.getElementById('mtB');if(b)b.innerHTML='<span class="mi" aria-hidden="true">📱</span>Müştəri tətbiqi'+(n?` (${n} yeni)`:'');
    let p=document.getElementById('mtPill');if(!p&&document.body){p=document.createElement('button');p.id='mtPill';p.type='button';p.style.cssText='position:fixed;right:16px;bottom:16px;z-index:94;background:#b3261e;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px #0005;cursor:pointer';p.onclick=()=>mtOpen();document.body.appendChild(p)}
    if(!p)return;p.textContent='📱 '+n+' yeni müştəri sorğusu — bax';p.style.display=n?'block':'none';
    if(mtSeen>=0&&n>mtSeen){try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.25)}catch(e){}}mtSeen=n}
  function mtList(){const w=document.getElementById('mtW'),q=normPl(w.querySelector('#mtQ').value),R=w.querySelector('#mtR');
    if(q.length<2){R.innerHTML='<p style="color:#5b6b66">Maşının nömrəsini yazın (ən azı 2 simvol).</p>';return}
    const {cars}=csBuild(),OV=LZ.masinph||{},L=Object.entries(cars).filter(([k])=>k.includes(q)).slice(0,15);
    R.innerHTML=L.map(([k,c])=>`<div style="border:1px solid #dde5e2;border-radius:10px;padding:10px;margin-bottom:8px"><b>${E(c.plate)}</b> ${E([c.mk,c.md].filter(Boolean).join(' '))}${c.pkN?` · park: ${E(c.pkN)}`:''}<br><small style="color:#5b6b66">${OV[k]?'Əllə təyin edilib':'Avtomatik (son servis + park)'} — görən nömrələr: ${c.ph.length?E(c.ph.join(', ')):'heç kim'}</small>
      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><input data-mti="${k}" value="${E(c.ph.join(', '))}" style="flex:1 1 220px;min-height:38px;font-size:16px;padding:0 8px;border:1px solid #ccc;border-radius:8px"><button data-mts="${k}" style="min-height:38px;background:#00463c;color:#fff;border:0;border-radius:8px;padding:0 12px">Saxla</button>${OV[k]?`<button data-mtr="${k}" style="min-height:38px;border-radius:8px;padding:0 12px">Avtomatik</button>`:''}</div></div>`).join('')||'<p style="color:#5b6b66">Bu nömrə ilə maşın tapılmadı.</p>'}
  const mtBtn=()=>{const m=document.getElementById('moreM');if(!m||document.getElementById('mtB'))return;const b=document.createElement('button');b.id='mtB';b.type='button';b.setAttribute('role','menuitem');b.innerHTML='<span class="mi" aria-hidden="true">📱</span>Müştəri tətbiqi';b.onclick=()=>{m.hidden=true;mtOpen()};const v=m.querySelector('.ver');if(!EH)m.insertBefore(b,v);if(!EH){const s=document.createElement('button');s.id='sfB';s.type='button';s.setAttribute('role','menuitem');s.innerHTML='<span class="mi" aria-hidden="true">🛒</span>Sayt sifarişləri';s.onclick=()=>{m.hidden=true;sfOpen()};m.insertBefore(s,b);sfUI()}if(!EH){const k=document.createElement('button');k.type='button';k.setAttribute('role','menuitem');k.innerHTML='<span class="mi" aria-hidden="true">🎉</span>Kampaniyalar';k.onclick=()=>{m.hidden=true;kpOpen()};m.insertBefore(k,m.firstChild)}if(NAT){const h=document.createElement('button');h.type='button';h.setAttribute('role','menuitem');h.innerHTML='<span class="mi" aria-hidden="true">↩️</span>Tətbiqə qayıt';h.onclick=()=>{location.href='../app/index.html'};m.insertBefore(h,v)}mtBadge()};
  authed.then(()=>{document.body?mtBtn():document.addEventListener('DOMContentLoaded',mtBtn)});
  /* market botu bu pəncərəni işlədirsə, yağların qalığı təzə qalsın: yalnız OXUYUR */
  if(EH&&!NAT)authed.then(f=>{for(const c of ['products','purchases'])f.Fs.onSnapshot(f.Fs.collection(f.db,c),{includeMetadataChanges:true},s=>{if(s.metadata.fromCache)return;const o={};s.docs.forEach(x=>{const [id,v]=dec(x.id,x.data());o[id]=v});LZ[c]=o;botOut()},()=>{})});
  const snapOf=snap=>snap.docs.map(x=>{const [id,v]=dec(x.id,x.data());return {id,data:()=>v}});
  const dbApi=f=>({
    bol:EH?'eh':'yd',
    collection:name=>({onSnapshot:(cb,err)=>{const er=e=>{console.error('[fb]',name,e);err&&err(e)};
      if(EH){if(name!=='cfg')return f.Fs.onSnapshot(f.Fs.collection(f.db,colN(name)),{includeMetadataChanges:true},snap=>{const docs=snapOf(snap);if(name==='products'&&!snap.metadata.fromCache)ehKick(docs);cb({metadata:{fromCache:snap.metadata.fromCache},docs})},er);
        /* cfg: öz ayarları + ortaq parollar; hamısı gələndən sonra verilir ki, parolsuz açılmasın */
        let own=null;const pw={},go=()=>{if(!own||PWI.some(k=>!pw[k]))return;cb({metadata:{fromCache:own.c||PWI.some(k=>pw[k].c)},docs:[...own.d.filter(x=>!PWI.includes(x.id)),...PWI.filter(k=>pw[k].v).map(k=>({id:k,data:()=>pw[k].v}))]})};
        const u=[f.Fs.onSnapshot(f.Fs.collection(f.db,colN('cfg')),{includeMetadataChanges:true},snap=>{own={c:snap.metadata.fromCache,d:snapOf(snap)};go()},er)];
        for(const k of PWI)u.push(f.Fs.onSnapshot(f.Fs.doc(f.db,'cfg',k),{includeMetadataChanges:true},d=>{if(d.metadata.fromCache&&!d.exists())return;pw[k]={c:d.metadata.fromCache,v:d.exists()?dec(k,d.data())[1]:null};go()},er));return()=>u.forEach(x=>x())}
      return f.Fs.onSnapshot(f.Fs.collection(f.db,name),{includeMetadataChanges:true},snap=>{
      const docs=snapOf(snap);if(!snap.metadata.fromCache){const o={};docs.forEach(d=>o[d.id]=d.data());LZ[name]=o;csKick();if(name==='products'){setTimeout(cvGo,600);setTimeout(fxGo,4000);setTimeout(slGo,3000)}if(name==='products'||name==='purchases')botOut()}cb({metadata:{fromCache:snap.metadata.fromCache},docs})},er)}}),
    doc:path=>{const i=path.indexOf('/'),c=path.slice(0,i),id=path.slice(i+1),s=sid(id),ref=f.Fs.doc(f.db,colN(c,id),s);
      return {set:o=>{let d=enc(o);if(s!==id)d={...d,_id:id};return wr(f.Fs.setDoc(ref,d))},delete:()=>wr(f.Fs.deleteDoc(ref))}}
  });
  const dl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);if(NAT&&NAT.Share)return natShare([new File([b],filename||'fayl')],filename);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename||'fayl';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
  /* ---- tam ehtiyat nüsxə: müştəri tətbiqi, o biri bölmə, şəkillər (index.html bkSave/bkApply istifadə edir) ----
     cihaz (bildiriş açarları), mm, masinlar, katalog/hamisi yazılmır: birincisi başqa telefonda işləmir, qalanları proqram özü qurur */
  const BX=['musteri','masinph','mfoto','yazilma','yz_dolu','yz_me','dukan','sifaris'],BUID=['musteri','mfoto','yazilma','yz_dolu','yz_me','sifaris'];
  const EHC=['products','sales','suppliers','purchases','payments','masters','cats','expenses','cfg','nispay','parks','parkcar','hist'];
  const lim=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('vaxt')),ms))]);
  const all=(f,c)=>f.Fs.getDocsFromServer(f.Fs.collection(f.db,c));
  window.lzBk={nat:!!NAT,
    extra:()=>lim((async()=>{const f=await authed,o={pid:CFG.projectId,c:{},eh:{}};
      await Promise.all([...BX.map(async c=>{const r={};(await all(f,c)).docs.forEach(d=>r[d.id]=d.data());o.c[c]=r}),
        ...EHC.map(async c=>{const r={};(await all(f,'eh_'+c)).docs.forEach(d=>{const [id,v]=dec(d.id,d.data());r[id]=v});o.eh[c]=r})]);return o})(),30000),
    /* başqa layihəyə bərpada hesablar (uid) uyğun gəlmir: müştəri yenidən qeydiyyatdan keçir, yalnız maşın telefonları və dükan məlumatı yazılır */
    put:async o=>{const f=await authed,same=o.pid===CFG.projectId,L=[];for(const c of BX)if(same||!BUID.includes(c))for(const [id,v] of Object.entries(o.c[c]||{}))L.push([c,id,v]);
      for(let i=0;i<L.length;i+=25)await Promise.all(L.slice(i,i+25).map(([c,id,v])=>f.Fs.setDoc(f.Fs.doc(f.db,c,id),v)));return {n:L.length,same}},
    picSig:async()=>{const f=await authed,d=await lim(f.Fs.getDocFromServer(f.Fs.doc(f.db,'katalog','sekiller')),15000),I=(d.exists()&&d.data().ids)||{},m=Object.entries(LZ.mfoto||{}).map(([k,v])=>k+v.length);
      let h=0;for(const ch of JSON.stringify([Object.entries(I).sort(),m.sort()]))h=(h*31+ch.charCodeAt(0))|0;return {h:Object.keys(I).length+'_'+h,ids:I}},
    pics:async(ids,on)=>{const f=await authed,K=Object.keys(ids),o={mehsul:{},musteri:{}};
      for(let i=0;i<K.length;i+=15){await Promise.all(K.slice(i,i+15).map(async id=>{const d=await lim(f.Fs.getDocFromServer(f.Fs.doc(f.db,'katalog','s_'+id)),40000);if(d.exists()&&d.data().d)o.mehsul[id]=d.data().d}));on&&on(Math.min(K.length,i+15),K.length)}
      (await lim(all(f,'mfotob'),60000)).docs.forEach(d=>{if(d.data().d)o.musteri[d.id]=d.data().d});return {pid:CFG.projectId,...o}},
    putPics:async(o,on)=>{const f=await authed,K=Object.entries(o.mehsul||{}),same=o.pid===CFG.projectId;let n=0;
      for(const [id,d] of K){if((LZ.products||{})[id]){await picSave(id,d);n++}on&&on(n,K.length)}
      if(same)for(const [u,d] of Object.entries(o.musteri||{}))if((LZ.musteri||{})[u])await f.Fs.setDoc(f.Fs.doc(f.db,'mfotob',u),{d,t:Date.now()});return n}};
  window.claude={use:async k=>{
    if(k==='db')return dbApi(await authed);
    if(k==='downloads')return dl;
    if(k==='user'){const f=await authed;return {isOwner:async()=>!!(f.auth.currentUser&&f.auth.currentUser.email===OWNERS[0])}}
    return null; /* 'sample' (şəkildən VIN oxuma) bu versiyada yoxdur; ştrix-kod skaneri işləyir */
  }};
  /* keçidə qədər: sınaq versiyası xəbərdarlığı */
  const TEST=false;
  if(TEST){const tb=()=>{if(document.getElementById('fbTest'))return;const b=document.createElement('div');b.id='fbTest';b.textContent='SINAQ VERSİYASI — real satışları hələ köhnə proqramda yazın. Buradakı dəyişikliklər keçid günü silinəcək.';b.style.cssText='position:sticky;top:0;z-index:95;background:#b3261e;color:#fff;text-align:center;font:700 14px system-ui,sans-serif;padding:6px 10px';document.body.prepend(b)};document.body?tb():document.addEventListener('DOMContentLoaded',tb)}
  /* yeni versiya: səhifə açılanda köhnədirsə özü yenilənir; iş vaxtı çıxsa, zolaq göstərir */
  const verOf=t=>+((String(t).match(/Versiya: [\d.]+ · (\d+)/)||[])[1]||0);let upT=0;
  /* bölmə dəyişəndə yoxlama təkrarlanmasın (10 dəq), açılışı ləngidir */try{upT=+sessionStorage.getItem('lzUpT')||0}catch(e){}
  async function upChk(first){if(Date.now()-upT<(first?6e5:6e4))return;upT=Date.now();try{sessionStorage.setItem('lzUpT',upT)}catch(e){}const cur=verOf((document.querySelector('.menu .ver')||{}).textContent);if(!cur)return;
    let nw=0;try{nw=verOf(await (await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'})).text())}catch(e){return}if(!(nw>cur))return;
    const go=async()=>{try{await fetch(location.href,{cache:'reload'})}catch(e){}location.reload()};
    if(first&&sessionStorage.getItem('lzUp')!==String(nw)){sessionStorage.setItem('lzUp',String(nw));return go()}
    if(document.getElementById('lzUpB'))return;const b=document.createElement('button');b.id='lzUpB';b.type='button';b.textContent='Yeni versiya hazırdır — yeniləmək üçün basın';b.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:97;background:#00463c;color:#fff;border:2px solid #f4b400;border-radius:999px;padding:12px 20px;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px #0006;cursor:pointer;max-width:92vw';
    b.onclick=()=>{b.disabled=true;b.textContent='Yenilənir…';go()};document.body.appendChild(b)}
  const upGo=()=>upChk(true);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',upGo):upGo();
  setInterval(()=>upChk(false),300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)upChk(false)});
  window.lzSignOut=async()=>{const f=await ready;await f.Au.signOut(f.auth);location.reload()};
})();
