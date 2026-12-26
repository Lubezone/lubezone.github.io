/* VIN oxuyan: PP-OCRv4 modelləri (Apache-2.0) onnxruntime-web ilə, hamısı cihazın özündə işləyir. Şəkil heç yerə göndərilmir. */
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads=1;ort.env.wasm.simd=true;
const CN='vin-model-1';
async function get(u){let c=null;try{c=await caches.open(CN);const h=await c.match(u);if(h)return await h.arrayBuffer()}catch(_){}
  const r=await fetch(u);if(!r.ok)throw Error('net '+u);const b=await r.arrayBuffer();try{if(c)await c.put(u,new Response(b.slice(0)))}catch(_){}return b}
let D,R,K,OK,rdy=null;
const init=()=>rdy||(rdy=(async()=>{const o={executionProviders:['wasm'],graphOptimizationLevel:'all'};
  const [d,r,k,w]=await Promise.all([get('det.onnx'),get('rec.onnx'),get('keys.txt'),get('ort-wasm-simd.wasm')]);ort.env.wasm.wasmBinary=w;
  D=await ort.InferenceSession.create(d,o);R=await ort.InferenceSession.create(r,o);
  K=['',...new TextDecoder().decode(k).replace(/\r/g,'').replace(/\n$/,'').split('\n'),' '];OK=[];K.forEach((c,i)=>{if(i===0||/^[0-9A-Za-z\-*.:\/ ]$/.test(c))OK.push(i)})})().catch(e=>{rdy=null;throw e}));
/* sahə ortalaması ilə kiçiltmə */
function small(im,W,H){const {data:a,width:w,height:h}=im,o=new Float32Array(3*W*H),n=W*H,M=[.485,.456,.406],S=[.229,.224,.225];
  for(let y=0;y<H;y++){const y0=y*h/H|0,y1=Math.max(y0+1,(y+1)*h/H|0);for(let x=0;x<W;x++){const x0=x*w/W|0,x1=Math.max(x0+1,(x+1)*w/W|0);let r=0,g=0,b=0,c=0;
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const p=(j*w+i)*4;r+=a[p];g+=a[p+1];b+=a[p+2];c++}
    const q=y*W+x;o[q]=(b/c/255-M[0])/S[0];o[n+q]=(g/c/255-M[1])/S[1];o[2*n+q]=(r/c/255-M[2])/S[2]}}return o}
async function detect(im,mx,ar){const k=Math.min(1.5,mx/Math.max(im.width,im.height)),W=Math.max(32,Math.round(im.width*k/32)*32),H=Math.max(32,Math.round(im.height*k/32)*32);
  const t=new ort.Tensor('float32',small(im,W,H),[1,3,H,W]),r=await D.run({[D.inputNames[0]]:t}),p=r[D.outputNames[0]].data;
  const seen=new Uint8Array(W*H),st=new Int32Array(W*H),B=[],fx=im.width/W,fy=im.height/H;
  for(let s=0;s<W*H;s++){if(seen[s]||p[s]<.3)continue;let n=0,e=1,sx=0,sy=0,xx=0,yy=0,xy=0,sp=0;st[0]=s;seen[s]=1;
    while(n<e){const q=st[n++],x=q%W,y=q/W|0;sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;sp+=p[q];
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const z=Y*W+X;if(!seen[z]&&p[z]>=.3){seen[z]=1;st[e++]=z}}}
    if(n<20||sp/n<.5)continue;const cx=sx/n,cy=sy/n,a=.5*Math.atan2(2*(xy/n-cx*cy),xx/n-cx*cx-(yy/n-cy*cy)),c=Math.cos(a),d=Math.sin(a);
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<n;i++){const x=st[i]%W-cx,y=(st[i]/W|0)-cy,u=x*c+y*d,v=y*c-x*d;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    const w=u1-u0+1,h=v1-v0+1,g=w*h*1.6/(2*(w+h));if(w<h*(ar||2.2))continue;
    const mu=(u0+u1)/2,mv=(v0+v1)/2;
    B.push({x:(cx+mu*c-mv*d+.5)*fx,y:(cy+mu*d+mv*c+.5)*fy,a:Math.atan2(d*fy,c*fx),w:(w+2*g)*fx,h:(h+2*g)*fy})}
  return B}
function crop(im,b,rot){const a=b.a+(rot?Math.PI:0),H=48,W=Math.min(960,Math.max(48,Math.round(H*b.w/b.h))),o=new Float32Array(3*W*H),n=W*H,c=Math.cos(a),d=Math.sin(a),{data:q,width:w,height:h}=im,sx=b.w/W,sy=b.h/H,S=Math.max(1,Math.min(4,Math.round(sy)));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let R=0,G=0,Bl=0;
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=(x+(i+.5)/S)*sx-b.w/2,v=(y+(j+.5)/S)*sy-b.h/2;let X=b.x+u*c-v*d-.5,Y=b.y+u*d+v*c-.5;X=Math.max(0,Math.min(w-1.001,X));Y=Math.max(0,Math.min(h-1.001,Y));
      const x0=X|0,y0=Y|0,f=X-x0,g=Y-y0,p=(y0*w+x0)*4,p2=p+w*4,A=(1-f)*(1-g),B=f*(1-g),C=(1-f)*g,E=f*g;
      R+=q[p]*A+q[p+4]*B+q[p2]*C+q[p2+4]*E;G+=q[p+1]*A+q[p+5]*B+q[p2+1]*C+q[p2+5]*E;Bl+=q[p+2]*A+q[p+6]*B+q[p2+2]*C+q[p2+6]*E}
    const z=y*W+x,m=S*S*127.5;o[z]=Bl/m-1;o[n+z]=G/m-1;o[2*n+z]=R/m-1}
  return new ort.Tensor('float32',o,[1,3,H,W])}
async function read(t){const r=await R.run({[R.inputNames[0]]:t}),o=r[R.outputNames[0]],[,T,C]=o.dims,d=o.data;let s='',l=0,cf=[];
  for(let i=0;i<T;i++){let m=0,v=-1;for(const k of OK){const x=d[i*C+k];if(x>v){v=x;m=k}}if(m&&m!==l){s+=K[m];cf.push(v)}l=m}return{s,cf}}
/* VIN qaydaları */
const TR={A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,J:1,K:2,L:3,M:4,N:5,P:7,R:9,S:2,T:3,U:4,V:5,W:6,X:7,Y:8,Z:9},WT=[8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];
const chk=v=>{let s=0;for(let i=0;i<17;i++)s+=(TR[v[i]]||+v[i]||0)*WT[i];s%=11;return v[8]===(s===10?'X':''+s)};
/* istehsalçı kodları. NA: ABŞ, Kanada, Meksika, Çin — orada 9-cu simvol yoxlama rəqəmidir, düz gəlməsə VIN sayılmır */
const NA=/^([1-3][A-HJ-NPR-Z][A-Z0-9]|4[A-HJ-NPR-Z][A-Z0-9]|5[A-HJ-NPR-Z][A-Z0-9]|55S|7SA|7FA|7MM|L[A-HJ-NPR-Z][A-HJ-NPR-Z0-9])/;
const WM=/^(WBA|WBS|WBY|WBX|WB1|WMW|WMA|WME|WDB|WDC|WDD|WDF|WDY|W1K|W1N|W1V|W1T|WMX|WVW|WV1|WV2|WV3|WVG|WAU|WUA|WA1|WAP|WP0|WP1|WJM|W0L|W0V|WF0|VF1|VF2|VF3|VF6|VF7|VF8|VF9|VR1|VR3|VR7|VNK|VNV|VSS|VSK|VSX|VS6|VS7|VWV|VV1|TMB|TMA|TMK|TSM|TSE|TRU|TW0|UU1|UU6|U5Y|U6Y|SAL|SAJ|SAD|SAR|SHH|SHS|SB1|SJN|SCA|SCB|SCC|SCF|SDB|YV1|YV2|YV3|YV4|YS2|YS3|YSM|YSR|Y6D|Y6L|ZFA|ZFF|ZAR|ZAM|ZAC|ZAS|ZHW|ZCF|ZLA|XTA|XTB|XTC|XTH|XTT|XTD|XTW|XUF|XUU|XW[78BEFZ]|XWN|XWV|XW0|X7L|X7M|X4X|X4E|X9F|X9L|X96|X89|X1M|XLR|XLB|XM[CGT]|Z94|Z8N|Z8T|Z8U|Z6F|Z7N|JT[A-Z0-9]|JN[A-Z0-9]|JH[A-Z0-9]|JM[A-Z0-9]|JF[12]|JS[A-Z0-9]|JA[A-Z0-9]|JB[A-Z0-9]|JD[A-Z0-9]|JW[A-Z0-9]|JK[A-Z0-9]|JYA|KMH|KM8|KMF|KMJ|KMT|KMU|KMC|KNA|KNB|KNC|KND|KNE|KNF|KNM|KLA|KLY|KL[1-8]|KPT|KPA|KPB|MAL|MAT|MA[13]|MBH|MEX|MM[BCTMS]|MNB|MNT|MR0|MR1|MR2|MRH|MPA|MP1|MHF|MHR|MDH|MZB|NMT|NM0|NM1|NM4|NLH|NLA|NLJ|NAA|NAS|NAP|XWP|RF[A-Z0-9]|RL[A-Z0-9]|PL1|8A[A-Z]|8AF|8AP|93[A-Z0-9]|94[A-Z0-9]|9B[A-Z]|AHT|AAV|ABM|ADM|AFA|6FP|6G1|6T1)/;
/* sure: əminik; maybe: 17 simvollu ayrıca kod, istifadəçi özü təsdiqləməlidir */
function cands(s,cf){const t=[],c=[],br=[],bad=[];const up=s.toUpperCase();for(let i=0;i<up.length;i++){let h=up[i];if(!/[A-Z0-9]/.test(h)){br.push(t.length);continue}const lo=/[a-z]/.test(s[i])&&!/[ovwxzsckup]/.test(s[i]);h=h==='O'||h==='Q'?'0':h==='I'?'1':h;bad.push((h!==up[i]?1:0)+(lo?1:0));t.push(h);c.push(cf?cf[i]:1)}
  const O=[],n=t.length,all=t.join('');for(let i=0;i+17<=n;i++){const v=all.slice(i,i+17),dg=(v.match(/\d/g)||[]).length;if(dg<6||dg>15||!/\d{4}$/.test(v))continue;
    const q=c.slice(i,i+17),av=q.reduce((a,b)=>a+b,0)/17,mn=Math.min(...q);if(av<.78)continue;
    const ib=br.filter(b=>b>i&&b<i+17).length,bd=bad.slice(i,i+17).reduce((a,b)=>a+b,0),st=i===0||br.includes(i)||/V1N$/.test(all.slice(0,i)),en=i+17===n||br.includes(i+17);
    const ck=chk(v),na=NA.test(v),wm=WM.test(v);let sure=false,may=false;
    if(na){if(ck&&(st||en)&&ib<2&&bd<4)sure=true;else if(st&&en&&!ib&&bd<3)may=true}
    else if(wm){if(ib<2&&bd<4&&(st||en)&&(st&&en||ck||bd<2))sure=true}
    else if(st&&en&&!ib&&bd<2&&!/[A-Z]{6}/.test(v)&&dg>6&&av>.9&&/[A-Z]/.test(v.slice(0,3))&&(v.match(/[A-Z]/g)||[]).length>3)may=true;
    if(sure||may)O.push({v,sc:av+mn*.5+(sure?2:0)+(ck?.6:0)+(st?.3:0)+(en?.3:0)-ib*.3-bd*.1,av,mn,ck,wm:wm||na,sure,ex:st&&en,na})}return O}
/* yoxlama rəqəmi məcburi olan maşınlarda (ABŞ, Kanada, Çin) bir oxşar simvolu düzəldir */
const SM={'0':'D','D':'0','8':'B','B':'8','5':'S','S':'5','2':'Z','Z':'2','6':'G','G':'6','1':'L','L':'1','4':'A','A':'4','7':'T','T':'7','V':'Y','Y':'V','U':'V','M':'N','N':'M','E':'F','F':'E','C':'G'};
function fix(o){if(o.sure||!o.na||!o.ex||o.mn>=.9)return o;const f=[];for(let i=0;i<17;i++){const s=SM[o.v[i]];if(!s)continue;const v=o.v.slice(0,i)+s+o.v.slice(i+1);if(chk(v)&&NA.test(v))f.push(v)}return f.length===1?{...o,v:f[0],ck:true,fx:1}:o}
/* şəkli 90/180/270 çevir, istəyə görə bir hissəsini kəs (bx: 0..1) */
function turn(im,deg,bx){const {width:w,height:h}=im,S=new Uint32Array(im.data.buffer,im.data.byteOffset,w*h),sw=deg%180!==0,W=sw?h:w,H=sw?w:h,x0=bx?bx[0]*W|0:0,y0=bx?bx[1]*H|0:0,cw=bx?bx[2]*W|0:W,ch=bx?bx[3]*H|0:H;if(!deg&&!bx)return im;
  const o=new Uint32Array(cw*ch);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const X=x+x0,Y=y+y0;let i,j;if(deg===90){i=Y;j=h-1-X}else if(deg===270){i=w-1-Y;j=X}else if(deg===180){i=w-1-X;j=h-1-Y}else{i=X;j=Y}o[y*cw+x]=S[j*w+i]}
  return{data:new Uint8ClampedArray(o.buffer),width:cw,height:ch}}
const LIKE=t=>{const u=t.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/[OQ]/g,'0').replace(/I/g,'1');if(u.length<10||u.length>26||(u.match(/\d/g)||[]).length<4)return false;for(let i=0;i<4;i++)if(WM.test(u.slice(i))||NA.test(u.slice(i))&&u.length>13)return true;return /^.?(TE|T[DNMH]|DD|BA|MH|VW)/.test(u)};
/* VIN-ə oxşayan sətri fərqli ölçüdə kəsib yenidən oxu, səs çoxluğu ilə seç */
async function refine(im,b,O){const V=[[1,1],[1.07,1],[1.14,1],[1.07,.84],[1.07,1.16],[1.2,.92]];for(const [kw,kh] of V){const r=await read(crop(im,{...b,w:b.w*kw,h:b.h*kh},false));O.push(...cands(r.s,r.cf))}}
function pick(O){const G={};for(const x of O.map(fix)){const g=G[x.v]||(G[x.v]={...x,k:0});g.k++;g.sc=Math.max(g.sc,x.sc);g.sure=g.sure||x.sure;g.mn=Math.max(g.mn,x.mn)}const A=Object.values(G);A.forEach(g=>g.rank=g.sc+Math.min(3,g.k)*.5);A.sort((a,b)=>b.rank-a.rank);
  const t=A[0];if(!t)return null;/* yoxlama rəqəmi düz deyilsə və oxunuşlar bir-birindən fərqlidirsə, əmin deyilik */if(t.sure&&!t.ck&&(t.k<2||A.some(x=>x!==t&&x.sure&&x.k>=t.k)))t.sure=false;return t}
async function pass(im,o,O){const B=await detect(im,o.mx||960);let L=[],vert=0,sc=0;B.sort((a,b)=>b.w/b.h-a.w/a.h);
  for(const b of B)if(Math.abs(Math.sin(b.a))>.7)vert++;
  const U=B.filter(b=>Math.abs(Math.sin(b.a))<=.7).slice(0,o.lim||28);
  for(const b of U){const r=await read(crop(im,b,false));L.push({b,...r});sc+=r.cf.filter(c=>c>.9).length;const n0=O.length;O.push(...cands(r.s,r.cf));if(LIKE(r.s)||O.length>n0)await refine(im,b,O);const t=pick(O);if(t&&t.sure&&t.ck&&t.k>1&&t.mn>.6)break}
  if(!O.some(x=>x.sure)){/* bir sətir iki hissəyə bölünübsə, birləşdir */const S=L.filter(l=>l.s.length>1).sort((a,b)=>a.b.x-b.b.x);for(const a of S)for(const b of S){if(a===b||b.b.x<=a.b.x)continue;const h=Math.min(a.b.h,b.b.h),gap=b.b.x-b.b.w/2-(a.b.x+a.b.w/2);if(Math.abs(a.b.y-b.b.y)<h*.6&&gap<h*2&&gap>-h&&LIKE(a.s+b.s)){const x0=a.b.x-a.b.w/2,x1=b.b.x+b.b.w/2;await refine(im,{x:(x0+x1)/2,y:(a.b.y+b.b.y)/2,a:Math.atan2(b.b.y-a.b.y,b.b.x-a.b.x),w:x1-x0,h:Math.max(a.b.h,b.b.h)},O)}}}
  return{n:B.length,vert,sc,L}}
async function run(im,o){await init();const O=[],J=turn(im,o.rot||0,o.bx),r=await pass(J,o,O);return{best:pick(O),like:O.length>0||r.L.some(l=>LIKE(l.s)),n:r.n,vert:r.vert,sc:r.sc,txt:o.dbg?r.L.map(l=>l.s):undefined}}
/* qaleriya şəkli: əvvəl olduğu kimi, sonra çevirərək, sonra hissə-hissə yaxınlaşdıraraq */
async function photo(im,o,say){await init();const O=[],R={};let i=0;const log=[];const T0=Date.now();const go=async(rot,mx,bx)=>{if(i>5&&Date.now()-T0>25e3)return null;say(++i);const r=await pass(turn(im,rot,bx),{mx},O);log.push([rot,mx,!!bx,r.n,r.vert,r.sc]);if(!bx)R[rot]=Math.max(R[rot]||0,r.sc);const t=pick(O);return t&&t.sure?t:null;},M=[1536,960];
  let t;const f=await (async()=>{let r=await pass(im,{mx:960},O);say(++i);R[0]=r.sc;log.push([0,960,false,r.n,r.vert,r.sc]);return r})();t=pick(O);if(t&&t.sure)return{best:t,log};
  if((t=await go(0,1536)))return{best:t,log};
  const side=f.vert>=2?[90,270]:[180,90,270];for(const d of side)if((t=await go(d,1536)))return{best:t,log};
  if(!(180 in R)&&(t=await go(180,960)))return{best:t,log};
  const D=Object.keys(R).map(Number).sort((a,b)=>R[b]-R[a]).slice(0,2);
  for(const d of D)for(const bx of [[.2,.2,.6,.6],[0,0,.56,.56],[.44,0,.56,.56],[0,.44,.56,.56],[.44,.44,.56,.56]])if((t=await go(d,1280,bx)))return{best:t,log};
  return{best:pick(O),log}}
/* maşın nömrəsi: 99 AA 999; rəqəm yerində hərfə, hərf yerində rəqəmə bənzəyən simvol düzəldilir */
const TD={O:'0',Q:'0',D:'0',I:'1',L:'1',Z:'2',S:'5',G:'6',B:'8',T:'7',A:'4'},TL={0:'O',1:'I',2:'Z',5:'S',6:'G',8:'B',4:'A',7:'T'};
function plc(s,cf,O){const u=[],c=[],br=new Set([0]);for(let i=0;i<s.length;i++){const h=s[i].toUpperCase();if(/[A-Z0-9]/.test(h)){u.push(h);c.push(cf[i])}else br.add(u.length)}br.add(u.length);const n=u.length;if(n>16)return;
  for(let i=0;i+7<=n;i++){let v='',f=0;for(let j=0;j<7;j++){const h=u[i+j],L=j===2||j===3;if(L?/[A-Z]/.test(h):/\d/.test(h))v+=h;else{const t=L?TL[h]:TD[h];if(!t){v='';break}v+=t;f++}}
    if(!v||f>1||f&&n>9||n>12||/^00/.test(v))continue;const st=br.has(i)||/AZ$/.test(u.slice(0,i).join('')),en=br.has(i+7);if(!st||!en)continue;const q=c.slice(i,i+7),av=q.reduce((a,b)=>a+b,0)/7;if(av<.7)continue;O.push({v,av,f,sc:av-f*.3})}}
async function plate(im,o){await init();const J=turn(im,o.rot||0,o.bx),B=(await detect(J,o.mx||960,1)).filter(b=>Math.abs(Math.sin(b.a))<.6).sort((a,b)=>b.h*b.w-a.h*a.w).slice(0,14),L=[],O=[];
  for(const b of B)for(const [w,h] of [[1,1],[1.1,1.1]]){const r=await read(crop(J,{...b,w:b.w*w,h:b.h*h},false));if(w===1)L.push({b,...r});plc(r.s,r.cf,O)}
  if(!O.length){const S=L.filter(l=>/[A-Za-z0-9]{2}/.test(l.s)&&l.s.length<9).sort((a,b)=>a.b.x-b.b.x);for(const a of S){/* yan-yana hissələr */let t=a.s,cf=[...a.cf],e=a;for(const b of S){if(b===e||b.b.x<=e.b.x)continue;const h=Math.max(e.b.h,b.b.h);if(Math.abs(b.b.y-e.b.y)<h*.45&&b.b.x-b.b.w/2-(e.b.x+e.b.w/2)<h*1.6&&Math.min(e.b.h,b.b.h)>h*.5){t+=b.s;cf.push(...b.cf);e=b;plc(t,cf,O)}}
    /* iki sətirli nömrə */for(const b of S)if(b!==a&&/^\W*\w{2}\W*\w{2}\W*$/.test(a.s)&&/^\W*\w{3}\W*$/.test(b.s)&&b.b.y>a.b.y&&b.b.y-a.b.y<a.b.h*2&&Math.abs(b.b.x-a.b.x)<a.b.w)plc(a.s.replace(/\W/g,'')+b.s.replace(/\W/g,''),[...a.cf,...b.cf],O)}}
  /* kvadrat nömrə: yuxarıda "90", aşağıda "BC 096" (aşağı sətir bir və ya iki hissə oxuna bilər; solda "AZ" yazısı qarışa bilər) */
  {const T=L.map(l=>({...l,t:l.s.toUpperCase().replace(/[^A-Z0-9]/g,'')})).filter(l=>l.t&&l.t.length===l.cf.length-(l.s.match(/[^A-Za-z0-9]/g)||[]).length).map(l=>({b:l.b,t:l.t,cf:l.cf.filter((_,i)=>/[A-Za-z0-9]/.test(l.s[i]))})),D='[0-9OQDILZSGBTA]';
    const U=T.filter(l=>new RegExp('^(AZ)?'+D+'{2}$').test(l.t)&&/\d/.test(l.t)).map(l=>l.t.length===4?{b:l.b,t:l.t.slice(2),cf:l.cf.slice(2)}:l),W=T.filter(l=>l.t.length===5);
    for(const a of T)if(a.t.length===2)for(const c of T)if(c!==a&&c.t.length===3&&c.b.x>a.b.x&&Math.abs(c.b.y-a.b.y)<Math.max(a.b.h,c.b.h)*.5&&c.b.x-c.b.w/2-(a.b.x+a.b.w/2)<Math.max(a.b.h,c.b.h)*1.2){const x0=a.b.x-a.b.w/2,x1=c.b.x+c.b.w/2;W.push({b:{x:(x0+x1)/2,y:(a.b.y+c.b.y)/2,w:x1-x0,h:Math.max(a.b.h,c.b.h)},t:a.t+c.t,cf:[...a.cf,...c.cf]})}
    for(const a of U)for(const c of W){const dy=c.b.y-a.b.y,h=Math.min(a.b.h,c.b.h),H=Math.max(a.b.h,c.b.h);if(a!==c&&h>H*.5&&dy>h*.5&&dy<H*2&&Math.abs(c.b.x-a.b.x)<c.b.w*.6)plc(a.t+c.t,[...a.cf,...c.cf],O)}}
  const G={};for(const x of O){const g=G[x.v]||(G[x.v]={...x,k:0});g.k++;g.sc=Math.max(g.sc,x.sc)}const A=Object.values(G).sort((a,b)=>b.sc+b.k*.2-a.sc-a.k*.2);return{best:A[0]||null,all:A.map(x=>x.v),n:B.length,txt:L.map(l=>l.s)}}
let q=Promise.resolve();
onmessage=e=>{const {id,im,o}=e.data;if(o&&o.txt!=null){/* ştrix-kod mətni */const r=cands(o.txt).filter(x=>x.sure).sort((a,b)=>b.sc-a.sc)[0];postMessage({id,ok:1,r:{best:r||null}});return}q=q.then(async()=>{try{if(!im){await init();postMessage({id,ok:1});return}postMessage({id,ok:1,r:o&&o.pl?await plate(im,o):o&&o.photo?await photo(im,o,n=>postMessage({pr:n})):await run(im,o||{})})}catch(x){postMessage({id,err:String(x&&x.message||x)})}})};
