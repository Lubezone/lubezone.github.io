/* Lubezone satış proqramı — Firebase adapteri.
   Proqramın öz kodu dəyişmir: o, window.claude.use('db' | 'downloads' | 'user' | 'sample') çağırır;
   bu fayl həmin çağırışları Firebase-ə (lubezone-4aeb1) yönləndirir. */
(function(){
  const OWNER='mammadovelshan25101986@gmail.com';
  const CFG={apiKey:"AIzaSyD_QzAItO-O6zAludXfAsSfINKRwwPXtKM",authDomain:"lubezone-4aeb1.firebaseapp.com",projectId:"lubezone-4aeb1",storageBucket:"lubezone-4aeb1.firebasestorage.app",messagingSenderId:"337262683354",appId:"1:337262683354:web:6dd8f051a5a3b2426d71e3"};
  const V='11.1.0',U=m=>`https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
  let F=null;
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
      g.querySelector('#fbGateB').onclick=async()=>{const f=await ready;try{await f.Au.signInWithPopup(f.auth,new f.Au.GoogleAuthProvider())}catch(e){gate('Giriş alınmadı ('+(e.code||e.message)+'). Yenidən basın.')}};
    }
    g.querySelector('#fbGateT').textContent=msg||'Davam etmək üçün dükanın Google hesabı ilə daxil olun.';
    g.style.display='grid';
  }
  const ungate=()=>{const g=document.getElementById('fbGate');if(g)g.style.display='none'};
  const authed=new Promise(res=>{ready.then(f=>{f.Au.onAuthStateChanged(f.auth,u=>{
    if(u&&u.email===OWNER&&u.emailVerified){ungate();res(f)}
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
  let pend=0;const bar=()=>{let b=document.getElementById('fbSync');if(!b){b=document.createElement('div');b.id='fbSync';b.style.cssText='position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:90;background:#b45309;color:#fff;padding:6px 14px;border-radius:999px;font:600 13px system-ui,sans-serif;display:none';document.body.appendChild(b)}b.textContent='⏳ '+pend+' dəyişiklik internet gələndə göndəriləcək';b.style.display=pend?'block':'none'};
  const wr=p=>{pend++;let late=false;const t=setTimeout(()=>{late=true;bar()},1500);p.then(()=>{},e=>{console.error('[fb]',e);alert('Bazaya yazılmadı: '+(e.code||e.message))}).finally(()=>{clearTimeout(t);pend--;if(late)bar()});return Promise.race([p,new Promise(r=>setTimeout(r,1500))])};
  const dbApi=f=>({
    collection:name=>({onSnapshot:(cb,err)=>f.Fs.onSnapshot(f.Fs.collection(f.db,name),snap=>{
      cb({metadata:{fromCache:snap.metadata.fromCache},docs:snap.docs.map(x=>{const [id,v]=dec(x.id,x.data());return {id,data:()=>v}})})},e=>{console.error('[fb]',name,e);err&&err(e)})}),
    doc:path=>{const i=path.indexOf('/'),c=path.slice(0,i),id=path.slice(i+1),s=sid(id),ref=f.Fs.doc(f.db,c,s);
      return {set:o=>{let d=enc(o);if(s!==id)d={...d,_id:id};return wr(f.Fs.setDoc(ref,d))},delete:()=>wr(f.Fs.deleteDoc(ref))}}
  });
  const dl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename||'fayl';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
  window.claude={use:async k=>{
    if(k==='db')return dbApi(await authed);
    if(k==='downloads')return dl;
    if(k==='user'){const f=await authed;return {isOwner:async()=>!!(f.auth.currentUser&&f.auth.currentUser.email===OWNER)}}
    return null; /* 'sample' (şəkildən VIN oxuma) bu versiyada yoxdur; ştrix-kod skaneri işləyir */
  }};
  /* keçidə qədər: sınaq versiyası xəbərdarlığı */
  const TEST=true;
  if(TEST){const tb=()=>{if(document.getElementById('fbTest'))return;const b=document.createElement('div');b.id='fbTest';b.textContent='SINAQ VERSİYASI — real satışları hələ köhnə proqramda yazın. Buradakı dəyişikliklər keçid günü silinəcək.';b.style.cssText='position:sticky;top:0;z-index:95;background:#b3261e;color:#fff;text-align:center;font:700 14px system-ui,sans-serif;padding:6px 10px';document.body.prepend(b)};document.body?tb():document.addEventListener('DOMContentLoaded',tb)}
  window.lzSignOut=async()=>{const f=await ready;await f.Au.signOut(f.auth);location.reload()};
})();
