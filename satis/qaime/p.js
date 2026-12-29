/* Qaimə: oxunan xanalardan (L:[{t,x,y,w,h}]) və ya Excel sətirlərindən malları çıxarır. Heç nə uydurmur: hesabı düz gəlməyən sətir ok=false qalır */
(function(G){
const NUM=/^[^\d]{0,2}(\d[\d\s.,'’]*\d|\d)\s*(%|₼|€|\$|azn|man\.?|manat|eur|euro|usd|əd|ed|ad|adəd|ədəd|eded|dən|шт\.?|pcs)?\.?$/i;
/* "9 300,68" "1.250,00" "1,250.00" "12,75" "0.99" → ədəd */
function num(t){t=String(t==null?'':t).trim();const m=NUM.exec(t);if(!m)return null;let s=m[1].replace(/[\s'’]/g,'');const d=s.lastIndexOf('.'),c=s.lastIndexOf(',');
  if(d>=0&&c>=0)s=d>c?s.replace(/,/g,''):s.replace(/\./g,'').replace(',','.');
  else{const k=d>=0?'.':c>=0?',':'';if(k){const p=s.split(k);if(p.length>2)s=p.slice(-1)[0].length===3?p.join(''):p.slice(0,-1).join('')+'.'+p.slice(-1);else s=p.join('.')}}
  const v=+s;return isFinite(v)?{v,pc:/%/.test(t),dec:(s.split('.')[1]||'').length,dig:s.replace(/\D/g,'').length,cur:/€|eur/i.test(t)?'E':/₼|azn|man/i.test(t)?'M':/\$|usd/i.test(t)?'U':''}:null}
const fold=s=>String(s||'').toLowerCase().replace(/i̇/g,'i').replace(/ə/g,'e').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ö/g,'o').replace(/ü/g,'u').replace(/[^a-zа-я0-9%€₼$]+/g,' ').trim();
const LB=[['cur_E',/€|\beur|\bavro|\bevro/],['cur_M',/₼|\bazn\b|\bman(at|\.)?/],['cur_U',/\$|\busd|\bdollar/],['disc',/^%$|endirim|discount|skidka|скидка/],['qty',/\bsay[ii]?\b|m[il]?[iq]qdar|\bmiq|\bqty|\bquant|количеств|кол во|\beded sayi/],['amt',/m[eoa]bl|\bcem\b|\bcemi\b|\bsumma?\b|\bamount\b|\btotal\b|сумм|yekun|\btutar/],['pr',/qiym|\bprice|\bцена|\bfiyat/],['net',/\bson\b|endirimli|\bnet\b/],['name',/mal(in|larin)?\b.*ad|m[eoa]hsul|\bad[ii]\b|наимен|товар|descr|product|item/],['code',/\bkod|\bcode|artikul|артикул/],['no',/^(no|n|s n|sn|№|sira)$/]];
const lab=t=>{const f=fold(t),o={};for(const [k,r] of LB)if(r.test(f))o[k]=1;return o};
/* xanaları sətirlərə yığır */
function lines(L){const A=L.filter(c=>c.t&&String(c.t).trim()).map(c=>({...c,t:String(c.t).trim(),cy:c.y+c.h/2})).sort((a,b)=>a.cy-b.cy),R=[];if(!A.length)return[];
  const hs=A.map(c=>c.h).sort((a,b)=>a-b),H=hs[hs.length>>1];
  for(const c of A){let b=null;for(let i=R.length-1;i>=0&&i>R.length-5;i--){const r=R[i];if(Math.abs(r.cy-c.cy)<H*.5&&(!b||Math.abs(r.cy-c.cy)<Math.abs(b.cy-c.cy)))b=r}
    if(b){b.c.push(c);b.cy=b.c.reduce((a,x)=>a+x.cy,0)/b.c.length}else R.push({cy:c.cy,c:[c]})}
  R.sort((a,b)=>a.cy-b.cy).forEach(r=>r.c.sort((a,b)=>a.x-b.x));return R.map(r=>({cy:r.cy,h:H,c:r.c}))}
/* "2 AD" kimi bir xanada say+vahid; "SYNTIUM 3000 E 4 L 2 156.00" kimi bitişik xanaları ayırmır */
const near=(a,b,t)=>Math.abs(a-b)<=t;
/* əyilmiş kağız: sətir sağa getdikcə qalxır və ya enir. Hər xana özündən əvvəlki QONŞU xananın hündürlüyünə görə sətrinə bağlanır (dir=-1: sağdan sola) */
function chain(L,dir){const A=L.filter(c=>c.t&&String(c.t).trim()).map(c=>({...c,t:String(c.t).trim(),cy:c.y+c.h/2})),hs=A.map(c=>c.h).sort((a,b)=>a-b),H=hs[hs.length>>1]||10,E=c=>dir>0?c.x+c.w:-c.x,S=c=>dir>0?c.x:-c.x-c.w,R=[];
  /* hündür qutu iki sətri birdən tutur və ya səhv oxunub: sətir qurmur */
  const X=A.filter(c=>c.h<=H*2.2).sort((a,b)=>S(a)-S(b));
  for(const c of X){let b=null,bd=H*.72;for(const r of R){const l=r.c[r.c.length-1];if(S(c)<E(l)-H*.6)continue;/* yaxın qonşu daha etibarlıdır */const d=Math.abs(l.cy-c.cy)+Math.min(H*.25,(S(c)-E(l))*.01);if(d<bd){b=r;bd=d}}
    if(b)b.c.push(c);else R.push({c:[c]})}
  return R.map(r=>({cy:r.c.reduce((a,x)=>a+x.cy,0)/r.c.length,h:H,c:r.c.sort((a,b)=>a.x-b.x)})).sort((a,b)=>a.cy-b.cy)}
/* adi üsul hesabı tam bağlamırsa, əyri kağız üsulları yoxlanır; yalnız daha yaxşı nəticə (yekunla düz gələn, səhvsiz) götürülür */
const mark=o=>(o.totalOk&&o.items.every(x=>x.ok)?100:0)+o.items.filter(x=>x.ok).length*3-o.items.filter(x=>!x.ok).length*4;
function parse(L){let o=core(lines(L));if(o.totalOk&&o.items.length&&o.items.every(x=>x.ok))return o;
  const full=z=>z.totalOk&&z.items.length>0&&z.items.every(x=>x.ok),tr=(f,q)=>{try{const z=core(f());if(q?full(z)&&z.tl&&z.items.length>=o.items.filter(x=>x.ok).length:mark(z)>mark(o)&&z.items.length>=o.items.length)o=z;return full(o)}catch(e){return false}};
  if(tr(()=>chain(L,1))||tr(()=>chain(L,-1)))return o;
  if(o.items.length&&o.total==null&&o.items.every(x=>x.ok)&&!L.some(c=>/yek[uo]n|toplam|\bcem[i]?\b|cam |итог|всего|\btotal azn/.test(fold(c.t))))return o;
  /* əyrilik böyükdürsə: səhifə müxtəlif maillik və qövslə düzəldilib sınanır, kiçikdən böyüyə; hesab yekunla tam bağlananda dayanır */
  const A=L.filter(c=>c.t&&String(c.t).trim());if(A.length<8||A.length>600)return o;const hs=A.map(c=>c.h).sort((a,b)=>a-b),H=hs[hs.length>>1]||10,x0=Math.min(...A.map(c=>c.x)),W=Math.max(...A.map(c=>c.x+c.w))-x0||1,P=[],t0=Date.now();
  for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)for(let k=-2;k<=2;k++)if(i||j||k)P.push([i*.5,j*.5,k*.5,Math.abs(i)+Math.abs(j)+Math.abs(k)*2.5]);P.sort((a,b)=>a[3]-b[3]);
  for(const [i,j,k] of P){if(Date.now()-t0>2500)break;if(tr(()=>lines(L.map(c=>{const u=(c.x+c.w/2-x0)/W;return{...c,y:c.y-H*(i*u+j*Math.sin(Math.PI*u)+k*Math.sin(2*Math.PI*u))}})),1))break}
  return o}
function rows(X){return core(X.map((r,i)=>({cy:i*10,h:10,c:r.map((t,j)=>({t:String(t==null?'':t).trim(),x:j*100,y:i*10,w:80,h:10,cy:i*10+5})).filter(c=>c.t)})).filter(r=>r.c.length),true)}
function core(R,grid){const W=Math.max(1,...R.flatMap(r=>r.c.map(c=>c.x+c.w)));
  R.forEach(r=>r.c.forEach(c=>{c.n=num(c.t)}));
  /* rəqəm sütunları: sağ kənar, sol kənar və ya orta üzrə ən yaxşı düzülən */
  const N=[];R.forEach((r,i)=>r.c.forEach(c=>{if(c.n)N.push({r:i,c,m:c.x+c.w/2,e:c.x+c.w,b:c.x})}));
  const T=grid?10:Math.max(R[0]?R[0].h*1.1:10,W*.016),C=[];
  for(const n of N.sort((a,b)=>a.m-b.m)){let g=null,bd=1e9;for(const k of C){if(k.r[n.r])continue;const d=Math.min(Math.abs(k.m-n.m),Math.abs(k.e-n.e),Math.abs(k.b-n.b));if(d<=T&&d<bd){g=k;bd=d}}
    if(g){g.r[n.r]=n.c;const v=Object.values(g.r),md=f=>{const s=v.map(f).sort((a,b)=>a-b);return s[s.length>>1]};g.m=md(c=>c.x+c.w/2);g.e=md(c=>c.x+c.w);g.b=md(c=>c.x)}else C.push({m:n.m,e:n.e,b:n.b,r:{[n.r]:n.c}})}
  C.sort((a,b)=>a.m-b.m);
  /* başlıq: ən çox açar söz olan 1–3 qonşu sətir */
  let hb=-1,hs=0;const sc=r=>r?r.c.reduce((a,c)=>a+Math.min(2,Object.keys(lab(c.t)).filter(k=>/qty|amt|pr|name|disc/.test(k)).length),0):0;
  R.forEach((r,i)=>{const s=sc(r);if(s>hs&&s>1){hs=s;hb=i}});
  let h0=hb,h1=hb;if(hb>=0){while(h0>0&&hb-h0<2&&sc(R[h0-1])>0&&!R[h0-1].c.some(c=>c.n&&c.n.dig>3))h0--;while(h1<R.length-1&&h1-hb<2&&sc(R[h1+1])>0&&!R[h1+1].c.some(c=>c.n))h1++}
  const HL=hb<0?[]:R.slice(h0,h1+1).flatMap(r=>r.c);
  for(const k of C){k.l={};const vs=Object.entries(k.r).filter(([i])=>+i>h1).map(([,c])=>c);if(!vs.length)continue;const lo=Math.min(...vs.map(c=>c.x)),hi=Math.max(...vs.map(c=>c.x+c.w));
    let best=null;for(const c of HL){const ov=Math.min(hi,c.x+c.w)-Math.max(lo,c.x),d=ov>0?0:-ov;if(d<=T*(grid?0:2)&&(!best||d<best.d||d===best.d&&Math.abs(c.x+c.w/2-k.m)<best.q))best={d,q:Math.abs(c.x+c.w/2-k.m)};}
    if(best)for(const c of HL){const ov=Math.min(hi,c.x+c.w)-Math.max(lo,c.x);if((ov>0?0:-ov)<=best.d+1)Object.assign(k.l,lab(c.t))}
    if(vs.some(c=>c.n.cur))k.l['cur_'+vs.find(c=>c.n.cur).n.cur]=1;if(vs.filter(c=>c.n.pc).length*2>vs.length)k.pc=1}
  const V=(k,i)=>k&&k.r[i]&&k.r[i].n?k.r[i].n.v:null,eq=(a,b)=>Math.abs(a-b)<=Math.max(.021,Math.abs(b)*.0012);
  const ix=R.map((_,i)=>i).filter(i=>i>h1);
  /* say × qiymət (± endirim) = məbləğ: ən çox sətirdə düz gələn üçlük */
  let B=null;const F={n:(q,u,d)=>q*u,p:(q,u,d)=>q*u*(1-d/100),a:(q,u,d)=>q*u-d,s:(q,u,d)=>q*(u-d)};
  for(const q of C)for(const u of C)for(const a of C){if(q===u||q===a||u===a||q.pc||u.pc||a.pc)continue;
    const I=ix.filter(i=>V(q,i)>0&&V(u,i)>0&&V(a,i)>0);if(!I.length)continue;
    for(const f in F){const D=f==='n'?[null]:C.filter(d=>d!==q&&d!==u&&d!==a&&(f!=='p'||!d.l.pr));for(const d of D){
      const ok=I.filter(i=>{const dv=f==='n'?0:V(d,i);if(dv==null)return false;if(f!=='n'&&!dv)return eq(V(q,i)*V(u,i),V(a,i));return eq(F[f](V(q,i),V(u,i),dv),V(a,i))});if(!ok.length)continue;
      const tr=ok.filter(i=>V(q,i)!==1&&V(u,i)!==1).length,intq=ok.filter(i=>V(q,i)===Math.round(V(q,i))).length;
      let s=ok.length*10+tr*6+intq*2-(I.length-ok.length)*3+(q.l.qty?9:0)+(a.l.amt?8:0)+(u.l.pr?5:0)-(u.l.amt&&!u.l.pr?5:0)-(q.l.pr||q.l.amt?9:0)-(a.l.qty?9:0)-(q.l.no?9:0)-(a.l.pr&&!a.l.amt?7:0)-(u.m>a.m?4:0)-(q.m>a.m?4:0);
      if(f!=='n')s+=(d.l.disc||d.pc&&f==='p'?6:-8)-1;if(f==='n'&&u.l.net)s+=3;
      if(!B||s>B.s)B={s,q,u,a,d,f,ok}}}}
  /* say oxunmayıbsa: məbləğ ÷ qiymət tam ədəddirsə, sayı hesabla tapılır (g=1) */
  const whole=(a,u)=>{if(!(a>0)||!(u>0))return 0;const k=Math.round(a/u);return k>=1&&k<=999&&Math.abs(k*u-a)<=.0051*k+.006&&Math.abs(k*u-a)<=.02+a*.0003?k:0};
  if(!B||B.ok.length<2){let b2=null;for(const u of C)for(const a of C){if(u===a||u.pc||a.pc||u.m>a.m||u.l.no||u.l.qty)continue;const I=ix.filter(i=>V(u,i)>0&&V(a,i)>0&&(u.r[i].n.dec||a.r[i].n.dec));const ok=I.filter(i=>whole(V(a,i),V(u,i)));if(ok.length<2||ok.length<I.length*.8)continue;
      const dif=ok.filter(i=>whole(V(a,i),V(u,i))>1).length;const sc=ok.length*10+(u.l.pr?8:0)+(u.l.net?6:0)+(a.l.amt?8:0)+dif;if(dif&&(!b2||sc>b2.s))b2={s:sc,u,a,ok}}
    if(b2&&(!B||b2.ok.length>B.ok.length)){const q=C.find(k=>k!==b2.u&&k!==b2.a&&(k.l.qty||B&&k===B.q)&&!k.l.pr&&!k.l.amt)||{m:b2.u.m-1,l:{},r:{},v:1};B={s:b2.s,q,u:b2.u,a:b2.a,d:null,f:'n',ok:b2.ok}}}
  if(B)for(const i of ix){if(V(B.q,i)!=null||B.f!=='n')continue;const k=whole(V(B.a,i),V(B.u,i));if(k&&!B.q.r[i]){B.q.r[i]={t:String(k),x:B.q.m,w:0,g:1,n:{v:k,dec:0,dig:1,cur:''}};if(!B.ok.includes(i))B.ok.push(i)}}
  const out={items:[],cur:'M',rate:null,sum:0,total:null,totalOk:null,doc:'',need:''};
  const all=R.map(r=>r.c.map(c=>c.t).join('  '));
  {const m=all.slice(0,12).join('\n').match(/(?:№|N[oe°º]\.?|qaim[əeo]\w*|q[əeo]bz[iİı]\S*|invoice)\s*[:№#]?\s*([A-Z]{0,4}[-\/]?\d{3,}[-\/\d]*)/i);if(m)out.doc=m[1].replace(/^0+(?=\d)/,'')}
  if(!B)return out;
  const rb=ix.filter(i=>V(B.q,i)>0&&V(B.a,i)!=null||B.ok.includes(i)),lft=Math.min(B.q.m,B.u.m,B.a.m);
  /* cəm sətirləri: malın adı yerinə yekun sözü olanlar */
  /* TOTAL həm də yağ markasıdır: yalnız sətirdə başqa söz yoxdursa, yekundur */
  const isT=r=>/^(grand )?total( (azn|eur|euro|usd|man|manat|sum|amount))?$/.test(fold(r.c.filter(c=>!c.n).map(c=>c.t).join(' ')))||/yekun|\bcemi?\b|toplam|итог|всего|\bborc|odedi|odenil|endirim|qaliq/.test(fold(r.c.filter(c=>!c.n).map(c=>c.t).join(' ').replace(/ə/g,'e')))||/yek[uo]n|\bc[aeo]m\b|\bod[ae]di|borc/.test(fold(r.c.filter(c=>!c.n).map(c=>c.t).join(' ')));
  const nameOf=r=>r.c.filter(c=>c!==B.q.r[r.i]&&c.x+c.w/2<lft&&(!c.n||c.n.dig>=5||c.n.dig<5&&false));
  let last=null;const firstItem=Math.min(...B.ok),lastItem=Math.max(...B.ok);
  /* valyuta */
  const nu=C.filter(k=>![B.q,B.u,B.a,B.d].includes(k)&&!k.pc&&!k.l.qty&&!k.l.no&&!k.l.disc),eurL=!!(B.u.l.cur_E||B.a.l.cur_E),usdL=!!(B.u.l.cur_U||B.a.l.cur_U),man=!!(B.u.l.cur_M||B.a.l.cur_M);
  /* qaimədə yazılan məzənnə: "1 EUR = 1,84 AZN"; "1 AZN = 1 AZN" → qaimə manatladır */
  const rx=/\b1\s*(azn|man|eur|usd|€|\$)\w*\s*=\s*(\d+(?:[.,]\d+)?)\s*(?:azn|man|₼)/i.exec(all.join('\n')),rc=rx?(/^(azn|man)/i.test(rx[1])?'M':/^(usd|\$)/i.test(rx[1])?'U':'E'):'',rv=rx&&rc!=='M'?+rx[2].replace(',','.'):0;
  const unitNet=i=>V(B.a,i)/V(B.q,i);let M=null;
  if(rc!=='M')for(const k of nu){if(B.ok.every(i=>V(k,i)==null||V(k,i)===V(B.u,i)))continue;const I=B.ok.filter(i=>V(k,i)>0);if(!I.length||I.length<B.ok.length*.6)continue;
    for(const [per,g] of [['u',i=>V(B.u,i)],['n',unitNet],['a',i=>V(B.a,i)]]){const r=I.map(i=>V(k,i)/g(i)).sort((a,b)=>a-b),md=r[r.length>>1];
      const near=r.filter(x=>Math.abs(x/md-1)<.012).length;if(near<r.length*.8||md<1.55||md>2.35)continue;
      let s=near*2+(k.l.cur_M?20:0)+(eurL||usdL?6:0)+(k.l.pr||k.l.amt?2:0)-(k.l.cur_E||k.l.cur_U?30:0)-Math.abs(md-(usdL?1.7:1.95))*4-(per==='u'&&B.f==='n'?0:per==='a'?.5:.2);
      if(rv)s+=Math.abs(md/rv-1)<.012?25:-25;if(I.length<2&&!k.l.cur_M&&!eurL&&!usdL)s-=20;if(s>0&&(!M||s>M.s))M={k,per,md,s}}}
  const txt=all.join('\n'),fx=/(?:kurs|m[əeao]z[əeao]nn[əeao]|\brate\b|курс)\D{0,14}(\d[.,]\d{2,4})/i.exec(txt);
  if(M){out.cur=usdL||rc==='U'?'U':'E';out.rate=+M.md.toFixed(4)}
  else if(rc==='M')out.cur='M';else if(rv>1.2&&rv<3){out.cur=rc;out.rate=rv}
  else if((eurL||usdL)&&!man||!man&&!eurL&&!usdL&&/€|\beuro?\b|\bavro\b/i.test(txt)&&!/₼|\bazn\b|manat/i.test(txt)){out.cur=usdL?'U':'E';if(fx)out.rate=+fx[1].replace(',','.');else out.need='rate'}
  const costM=i=>{const q=V(B.q,i),a=V(B.a,i);if(!(q>0)||a==null)return null;if(out.cur==='M')return a/q;
    if(M){const v=V(M.k,i);if(v>0)return M.per==='u'?v*(a/(q*V(B.u,i)||a)):M.per==='n'?v:v/q}
    return out.rate?a/q*out.rate:null};
  R.forEach((r,i)=>{r.i=i;if(i<=h1&&hb>=0)return;const it=rb.includes(i);
    if(it&&!isT(r)){let nm=r.c.filter(c=>c!==B.q.r[i]&&c!==B.u.r[i]&&c!==B.a.r[i]&&c.x+c.w/2<Math.max(lft,B.q.m)),code='',seq=null;
      if(nm.length&&nm[0].n&&nm[0].n.dig<=3&&!nm[0].n.dec&&nm.length>1){seq=nm[0].n.v;nm=nm.slice(1)}
      const ci=nm.findIndex(c=>/^[A-Z0-9][A-Z0-9.\-\/]{4,24}$/i.test(c.t)&&(c.t.match(/\d/g)||[]).length>=3&&!/^\d{1,2}w-?\d{2}/i.test(c.t)&&!/(^|\D)\d{1,2}w-?\d{2}(\D|$)/i.test(c.t)&&(c.t.match(/[a-z]{4,}/gi)||[]).length<2);
      if(ci>=0&&nm.length>1){code=nm[ci].t;nm=nm.filter((_,j)=>j!==ci)}
      const UN=/^(ad|ed|əd|ədəd|eded|adad|odod|шт|pcs|litr|lt|l|kq|dəst|dest|komplekt)\.?$/i;nm=nm.filter(c=>!UN.test(c.t)&&!(c.n&&c.n.dig<5&&nm.length>1));
      const n=nm.map(c=>c.t).join(' ').replace(/\s+/g,' ').trim();if(!n&&!code)return;
      const q=V(B.q,i),cs=costM(i);out.items.push(last={n,code,q,sum:V(B.a,i),cost:cs==null?null:Math.round(cs*1e4)/1e4,g:B.q.r[i]&&B.q.r[i].g?1:0,ok:B.ok.includes(i)&&(cs!=null||out.need==='rate'),y:r.cy,i})}
    else if(last&&!isT(r)&&i-last.i<=2&&i<=lastItem+1&&!r.c.some(c=>c.n&&(c.n.dec||c.x>lft))){/* adın ikinci sətri */const t=r.c.filter(c=>c.x+c.w/2<lft).map(c=>c.t).join(' ');if(t&&r.c.every(c=>c.x+c.w/2<lft)&&r.cy-last.y<r.h*2.2){last.n+=' '+t;last.i=i;last.y=r.cy}}});
  /* sətir var, amma sayı/məbləği oxunmayıb: gizlətmirik */
  ix.filter(i=>!rb.includes(i)&&!isT(R[i])&&(i>firstItem-2&&i<lastItem+2||R[i].c.filter(c=>c.n&&c.n.dec&&[B.u,B.a,B.d,...C.filter(k=>k.l.pr||k.l.amt)].some(k=>k&&k.r[i]===c)).length>1)).forEach(i=>{const r=R[i],ns=r.c.filter(c=>c.n&&(c.n.dec||[B.q,B.u,B.a].some(k=>k.r[i]===c))),tx=r.c.filter(c=>!c.n&&c.x<lft&&c.t.length>5);if(ns.length&&tx.length&&!out.items.some(x=>x.i===i))out.items.push({n:tx.map(c=>c.t).join(' '),code:'',q:V(B.q,i),sum:V(B.a,i),cost:null,ok:false,y:r.cy,i})});
  out.items.sort((a,b)=>a.y-b.y);
  out.sum=Math.round(out.items.reduce((a,x)=>a+(x.sum||0),0)*100)/100;
  /* yekun: cəmə bərabər olan böyük rəqəm varsa, düzdür; yoxsa "yekun" yazılan */
  const after=R.slice(lastItem+1).flatMap((r,j)=>r.c.filter(c=>c.n).map(c=>({v:c.n.v,t:fold(r.c.filter(x=>!x.n).map(x=>x.t).join(' '))})));
  const hit=after.find(x=>Math.abs(x.v-out.sum)<.011&&out.sum>0),y=after.filter(x=>/yek[uo]n|toplam|итог|всего/.test(x.t)).pop()||after.filter(x=>/\bc[aeo]m/.test(x.t)&&!/miqdar|say/.test(x.t)).pop();
  if(hit){out.total=hit.v;out.tl=/yek[uo]n|toplam|total|amount|sum|\bc[aeo]m|итог|всего|m[eoa]bl|borc/.test(hit.t);out.totalOk=true}else if(y){out.total=y.v;out.totalOk=false}
  return out}
const Q={num,fold,parse,rows};if(typeof module!=='undefined')module.exports=Q;else G.QP=Q;
})(typeof window!=='undefined'?window:globalThis);
