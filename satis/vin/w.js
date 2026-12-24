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
async function detect(im,mx){const k=Math.min(1.5,mx/Math.max(im.width,im.height)),W=Math.max(32,Math.round(im.width*k/32)*32),H=Math.max(32,Math.round(im.height*k/32)*32);
  const t=new ort.Tensor('float32',small(im,W,H),[1,3,H,W]),r=await D.run({[D.inputNames[0]]:t}),p=r[D.outputNames[0]].data;
  const seen=new Uint8Array(W*H),st=new Int32Array(W*H),B=[],fx=im.width/W,fy=im.height/H;
  for(let s=0;s<W*H;s++){if(seen[s]||p[s]<.3)continue;let n=0,e=1,sx=0,sy=0,xx=0,yy=0,xy=0,sp=0;st[0]=s;seen[s]=1;
    while(n<e){const q=st[n++],x=q%W,y=q/W|0;sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;sp+=p[q];
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const z=Y*W+X;if(!seen[z]&&p[z]>=.3){seen[z]=1;st[e++]=z}}}
    if(n<20||sp/n<.5)continue;const cx=sx/n,cy=sy/n,a=.5*Math.atan2(2*(xy/n-cx*cy),xx/n-cx*cx-(yy/n-cy*cy)),c=Math.cos(a),d=Math.sin(a);
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<n;i++){const x=st[i]%W-cx,y=(st[i]/W|0)-cy,u=x*c+y*d,v=y*c-x*d;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}
    const w=u1-u0+1,h=v1-v0+1,g=w*h*1.6/(2*(w+h));if(w<h*2.2)continue;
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
const WM=/^(WBA|WBS|WBY|WBX|5UX|WMW|WDB|WDC|WDD|WDF|W1K|W1N|W1V|WMX|4JG|55S|WVW|WV1|WV2|WVG|3VW|1VW|WAU|WUA|WA1|TRU|WP0|WP1|W0L|W0V|WF0|VF1|VF3|VF7|VF8|VR1|VR3|VR7|VNK|VSS|VSK|VV1|TMB|TMA|TSM|TW0|UU1|SAL|SAJ|SHH|SHS|SB1|SJN|YV1|YV4|YS2|YS3|ZFA|ZAR|ZFF|ZAM|ZAC|XTA|XTT|XTB|XW[A-Z0-9]|X[4579][A-Z0-9]{1}|Z94|Z8[A-Z]|JT[A-Z0-9]|JN[A-Z0-9]|JH[A-Z0-9]|JM[A-Z0-9]|JF[A-Z0-9]|JS[A-Z0-9]|JA[A-Z0-9]|JMB|KMH|KM8|KMF|KMJ|KNA|KNB|KNC|KND|KNE|KL[A-Z0-9]|KPT|5YJ|7SA|L[A-Z0-9]{2}|1[A-Z0-9]{2}|2[A-Z0-9]{2}|3[A-Z0-9]{2}|4[A-Z0-9]{2}|5[A-Z0-9]{2}|MAL|MA3|NMT|NM0|NLH|NM4|8A[A-Z0-9]|9B[A-Z0-9])/;
function cands(s,cf){const t=[],c=[],br=[],bad=[];const up=s.toUpperCase();for(let i=0;i<up.length;i++){let h=up[i];if(!/[A-Z0-9]/.test(h)){br.push(t.length);continue}h=h==='O'||h==='Q'?'0':h==='I'?'1':h;bad.push((h!==up[i]?1:0)+(/[a-z]/.test(s[i])?1:0));t.push(h);c.push(cf[i])}
  const O=[],n=t.length;for(let i=0;i+17<=n;i++){const v=t.slice(i,i+17).join(''),dg=(v.match(/\d/g)||[]).length,al=17-dg;if(dg<5||al<2||!/\d{3}$/.test(v))continue;
    const q=c.slice(i,i+17),av=q.reduce((a,b)=>a+b,0)/17,mn=Math.min(...q);if(av<.72)continue;const ck=chk(v),wm=WM.test(v),st=i===0||br.includes(i),en=i+17===n||br.includes(i+17);
    const sc=av+mn*.5+(ck?1:0)+(wm?.8:0)+(st?.35:0)+(en?.35:0);const ib=br.filter(b=>b>i&&b<i+17).length,bd=bad.slice(i,i+17).reduce((a,b)=>a+b,0);if(ib>3||bd>5)continue;if(!ck&&(bd>2||ib>2))continue;if(!ck&&!wm&&!(st&&en&&!ib&&bd<2&&dg>6))continue;O.push({v,sc,av,mn,ck,wm,ex:st&&en})}return O}
/* yoxlama rəqəmi məcburi olan maşınlarda (ABŞ, Kanada, Çin) bir oxşar simvolu düzəldir */
const SM={'0':'D','D':'0','8':'B','B':'8','5':'S','S':'5','2':'Z','Z':'2','6':'G','G':'6','1':'L','L':'1','4':'A','A':'4','7':'T','T':'7','V':'Y','Y':'V','U':'V','M':'N','N':'M','E':'F','F':'E','C':'G'};
function fix(o){if(o.ck||!/^[1-5L]/.test(o.v)||!o.ex)return o;let f=[];for(let i=0;i<17;i++){const s=SM[o.v[i]];if(!s)continue;const v=o.v.slice(0,i)+s+o.v.slice(i+1);if(chk(v)&&WM.test(v))f.push(v)}return f.length===1&&o.mn<.9?{...o,v:f[0],ck:true,fx:1}:o}
async function run(im,o){await init();const B=await detect(im,o.mx||960),L=[];
  B.sort((a,b)=>b.w/b.h-a.w/a.h);let O=[];const lim=o.lim||40;
  const go=async(b,rot)=>{const r=await read(crop(im,b,rot));O.push(...cands(r.s,r.cf));return r};
  for(const b of B.slice(0,lim)){const vert=Math.abs(Math.sin(b.a))>.7;const r=await go(b,false);L.push({b,...r});if(vert||o.flip)await go(b,true);
    if(O.some(x=>x.ck&&x.wm&&x.mn>.8))break}
  if(!O.length){/* bir sətir iki hissəyə bölünübsə, birləşdir */const S=L.filter(l=>l.s.length>1).sort((a,b)=>a.b.x-b.b.x);for(const a of S)for(const b of S){if(a===b||b.b.x<=a.b.x)continue;const h=Math.min(a.b.h,b.b.h),gap=b.b.x-b.b.w/2-(a.b.x+a.b.w/2);if(Math.abs(a.b.y-b.b.y)<h*.6&&gap<h*2&&gap>-h)O.push(...cands(a.s+b.s,[...a.cf,...b.cf]))}}
  O=O.map(fix).sort((a,b)=>b.sc-a.sc);return{best:O[0]||null,n:B.length,txt:o.dbg?L.map(l=>l.s):undefined}}
let q=Promise.resolve();
onmessage=e=>{const {id,im,o}=e.data;q=q.then(async()=>{try{if(!im){await init();postMessage({id,ok:1});return}postMessage({id,ok:1,r:await run(im,o||{})})}catch(x){postMessage({id,err:String(x&&x.message||x)})}})};
