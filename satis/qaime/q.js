/* Qaimə oxuyan: çap olunmuş qaimənin bütün mətnini koordinatları ilə qaytarır. PP-OCRv4 (Apache-2.0) + onnxruntime-web, hamısı cihazda işləyir.
   giriş {id, im:ImageData} (im yoxdursa, yalnız modelləri yükləyir: {id,ok:1}) -> {id,pr:0..1}* , {id,r:{w,h,L:[{t,x,y,w,h,c}],rot,m}} (rot: saat əqrəbi üzrə düzəliş; m: 3x3, səhifə -> verilən şəkil) və ya {id,err} */
importScripts('../vin/ort.wasm.min.js');
ort.env.wasm.numThreads=1;ort.env.wasm.simd=true;
const CN='vin-model-1',DIR='../vin/';
async function get(u){let c=null;try{c=await caches.open(CN);const h=await c.match(u);if(h)return await h.arrayBuffer()}catch(_){}
  const r=await fetch(u);if(!r.ok)throw Error('net '+u);const b=await r.arrayBuffer();try{if(c)await c.put(u,new Response(b.slice(0)))}catch(_){}return b}
let D,R,K,OK,wb=null,rd=null,rr=null;const SO={executionProviders:['wasm'],graphOptimizationLevel:'all'};
/* ort 1.17 wasmBinary-ni tanımır: keşdəki fayl blob ünvanı ilə verilir */
const base=()=>wb||(wb=get(DIR+'ort-wasm-simd.wasm').then(w=>{ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':URL.createObjectURL(new Blob([w],{type:'application/wasm'}))}}).catch(e=>{wb=null;throw e}));
const initD=()=>rd||(rd=(async()=>{const d=await get(DIR+'det.onnx');await base();D=await ort.InferenceSession.create(d,SO)})().catch(e=>{rd=null;throw e}));
const initR=()=>rr||(rr=(async()=>{const [r,k]=await Promise.all([get(DIR+'rec.onnx'),get(DIR+'keys.txt')]);await base();R=await ort.InferenceSession.create(r,SO);
  /* model tək rəqəmləri tez-tez geniş (fullwidth) işarə kimi verir: ASCII-yə salınır */
  K=['',...new TextDecoder().decode(k).replace(/\r/g,'').replace(/\n$/,'').split('\n'),' '].map(c=>{const u=c.charCodeAt(0);return c.length===1&&u>0xff00&&u<0xff5f?String.fromCharCode(u-0xfee0):c==='。'?'.':c});
  OK=[];K.forEach((c,i)=>{if(i===0||/^[0-9A-Za-z\-*.,:;\/ ()%"'&+#=@№üÜäéɔ®°_]$/.test(c))OK.push(i)})})().catch(e=>{rr=null;throw e}));
const init=async()=>{await initR();await initD()};
const med=a=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
const lim=(v,a,b)=>v<a?a:v>b?b:v;

/* ---- boz şəkil və çevirmə ---- */
function gray(im){const {data:a,width:w,height:h}=im,g=new Uint8Array(w*h);for(let i=0,p=0;i<g.length;i++,p+=4)g[i]=(a[p]*77+a[p+1]*151+a[p+2]*28)>>8;return{g,w,h}}
function turn(I,deg){if(!deg)return I;const {g,w,h}=I,sw=deg!==180,W=sw?h:w,H=sw?w:h,o=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i,j;if(deg===90){i=y;j=h-1-x}else if(deg===270){i=w-1-y;j=x}else{i=w-1-x;j=h-1-y}o[y*W+x]=g[j*w+i]}return{g:o,w:W,h:H}}

/* ---- aşkarlama: [x0,y0,x1,y1] sahəsi, k miqyası ---- */
async function detect(I,z,k,th,sc,mn){const [X0,Y0,X1,Y1]=z,rw=X1-X0,rh=Y1-Y0,W=Math.max(32,Math.round(rw*k/32)*32),H=Math.max(32,Math.round(rh*k/32)*32),n=W*H,o=new Float32Array(3*n),{g,w:iw,h:ih}=I,fx=rw/W,fy=rh/H;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v;
    if(fx>1.2||fy>1.2){const a=X0+x*fx|0,b=Math.max(a+1,X0+(x+1)*fx|0),c=Y0+y*fy|0,d=Math.max(c+1,Y0+(y+1)*fy|0);let s=0,m=0;for(let j=c;j<d&&j<ih;j++)for(let i=a;i<b&&i<iw;i++){s+=g[j*iw+i];m++}v=m?s/m:235}
    else v=samp(I,X0+(x+.5)*fx-.5,Y0+(y+.5)*fy-.5);
    const q=y*W+x;v/=255;o[q]=(v-.485)/.229;o[n+q]=(v-.456)/.224;o[2*n+q]=(v-.406)/.225}
  const r=await D.run({[D.inputNames[0]]:new ort.Tensor('float32',o,[1,3,H,W])}),p=r[D.outputNames[0]].data,seen=new Uint8Array(n),st=new Int32Array(n),B=[];
  for(let s=0;s<n;s++){if(seen[s]||p[s]<th)continue;let c=0,e=1,sx=0,sy=0,xx=0,yy=0,xy=0,sp=0;st[0]=s;seen[s]=1;
    while(c<e){const q=st[c++],x=q%W,y=q/W|0;sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;sp+=p[q];
      if(x+1<W&&!seen[q+1]&&p[q+1]>=th){seen[q+1]=1;st[e++]=q+1}if(x&&!seen[q-1]&&p[q-1]>=th){seen[q-1]=1;st[e++]=q-1}
      if(y+1<H&&!seen[q+W]&&p[q+W]>=th){seen[q+W]=1;st[e++]=q+W}if(y&&!seen[q-W]&&p[q-W]>=th){seen[q-W]=1;st[e++]=q-W}}
    if(c<mn||sp/c<sc)continue;const cx=sx/c,cy=sy/c;let a=.5*Math.atan2(2*(xy/c-cx*cy),xx/c-cx*cx-(yy/c-cy*cy)),C=Math.cos(a),S=Math.sin(a),u0,u1,v0,v1;
    const ext=()=>{u0=v0=1e9;u1=v1=-1e9;for(let i=0;i<c;i++){const x=st[i]%W-cx,y=(st[i]/W|0)-cy,u=x*C+y*S,v=y*C-x*S;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v}};ext();
    let w=u1-u0+1,h=v1-v0+1;if(w<h*1.8&&Math.abs(S)>.05&&I.flat){a=0;C=1;S=0;ext();w=u1-u0+1;h=v1-v0+1}
    const gr=w*h*1.6/(2*(w+h)),mu=(u0+u1)/2,mv=(v0+v1)/2;
    B.push({x:X0+(cx+mu*C-mv*S+.5)*fx,y:Y0+(cy+mu*S+mv*C+.5)*fy,a:Math.atan2(S*fy,C*fx),w:(w+2*gr)*fx,h:(h+2*gr)*fy,s:sp/c})}
  return B}
function samp(I,X,Y){const {g,w,h}=I;X=X<0?0:X>w-1.001?w-1.001:X;Y=Y<0?0:Y>h-1.001?h-1.001:Y;const x=X|0,y=Y|0,f=X-x,e=Y-y,p=y*w+x;return(g[p]*(1-f)+g[p+1]*f)*(1-e)+(g[p+w]*(1-f)+g[p+w+1]*f)*e}

/* ---- oxuma ---- */
const PF={n:0,t:0,w:0};
function crop(I,b,px,rep){const H=48,W0=Math.max(8,Math.round(H*b.w/b.h*(px||1))),W=Math.min(1920,Math.max(64,W0)),n=W*H,o=new Float32Array(3*n),C=Math.cos(b.a),S=Math.sin(b.a),of=(W-Math.min(W0,W))/2,sx=b.w/Math.min(W0,W),sy=b.h/H,N=lim(Math.round(sy),1,3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=lim((x-of+(i+.5)/N)*sx,0,b.w)-b.w/2,v=(y+(j+.5)/N)*sy-b.h/2;s+=samp(I,b.x+u*C-v*S-.5,b.y+u*S+v*C-.5)}
    const v=s/(N*N*127.5)-1,z=y*W+x;o[z]=o[n+z]=o[2*n+z]=v}
  if(rep){const w=Math.min(W0,W),of=W-w>>1,g=Math.round(rep.g/sy),V=Math.max(96,rep.n*(w+g)+g),z=new Float32Array(3*V*H).fill(238/127.5-1);for(let c=0;c<3;c++)for(let y=0;y<H;y++)for(let r=0;r<rep.n;r++)for(let x=0;x<w;x++)z[(c*H+y)*V+g+r*(w+g)+x]=o[(c*H+y)*W+of+x];return new ort.Tensor('float32',z,[1,3,H,V])}
  return new ort.Tensor('float32',o,[1,3,H,W])}
async function read(t){const t0=performance.now(),r=await R.run({[R.inputNames[0]]:t}),o=r[R.outputNames[0]],[,T,C]=o.dims,d=o.data,A=OK;PF.n++;PF.t+=performance.now()-t0;PF.w+=t.dims[3];let s='',l='',cf=[],ps=[];
  for(let i=0;i<T;i++){let m=0,v=-1;const q=i*C;for(let j=0;j<A.length;j++){const x=d[q+A[j]];if(x>v){v=x;m=A[j]}}if(m&&K[m]!==l){s+=K[m];cf.push(v);ps.push((i+.5)/T)}else if(m)cf[cf.length-1]=Math.max(cf[cf.length-1],v);l=K[m]}
  /* kənardakı boşluqlar */while(s[0]===' '){s=s.slice(1);cf.shift();ps.shift()}while(s.endsWith(' ')){s=s.slice(0,-1);cf.pop();ps.pop()}
  return{s,cf,ps,c:cf.length?cf.reduce((a,b)=>a+b,0)/cf.length:0}}

/* ---- həndəsə ----
   Üfüqi sətirlər bir nöqtədə görüşür: meyl=(p-q*y)/(1-q*x). Çəkili, kənar qiymətlərə davamlı uyğunlaşdırma. */
function fit(P,qmax){let W=P.reduce((a,b)=>a+b.w,0);if(!P.length)return[0,0];const S=[...P].sort((a,b)=>a.s-b.s);let c=0,p=0,q=0;for(const e of S){c+=e.w;if(c>=W/2){p=e.s;break}}
  for(let it=0;it<25;it++){let a=1e-9,b=0,d=0,e=0,f=0;const sg=it<6?.05:.015;for(const r of P){const pr=(p-q*r.y)/(1-q*r.x),z=(r.s-pr)/sg;if(Math.abs(z)>2.5)continue;const w=r.w*(1-(z/2.5)**2)**2,k=r.x*r.s-r.y;a+=w;b+=w*k;d+=w*k*k;e+=w*r.s;f+=w*r.s*k}
    d+=a*.004;const dt=a*d-b*b;if(!(dt>0))break;p=(e*d-b*f)/dt;q=lim((a*f-b*e)/dt,-qmax,qmax)}
  return[p,q]}
const mul=(M,x,y)=>{const w=M[6]*x+M[7]*y+M[8];return[(M[0]*x+M[1]*y+M[2])/w,(M[3]*x+M[4]*y+M[5])/w]};
const m3=(A,B)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return o};
const inv=m=>{const [a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,t=a*A+b*B+c*C;return[A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d].map(v=>v/t)};
/* səhifə -> şəkil */
function homo(I,h,v){const S=Math.max(I.w,I.h),a=1/Math.hypot(1,h[0]),b=1/Math.hypot(1,v[0]);return m3([S,0,I.w/2,0,S,I.h/2,0,0,1],m3([a,v[0]*b,0,h[0]*a,b,0,h[1]*a,v[1]*b,1],[1/S,0,0,0,1/S,0,0,0,1]))}
function warp(I,M,W,H){const o=new Uint8Array(W*H),dx=Math.hypot(M[0],M[3])/M[8],N=lim(Math.round(dx),1,3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=x+(i+.5)/N,Y=y+(j+.5)/N,w=M[6]*X+M[7]*Y+M[8],a=(M[0]*X+M[1]*Y+M[2])/w-.5,b=(M[3]*X+M[4]*Y+M[5])/w-.5;s+=a<-2||b<-2||a>I.w+1||b>I.h+1?200:samp(I,a,b)}o[y*W+x]=s/(N*N)}
  return{g:o,w:W,h:H}}
/* işıq fərqini silir: yerli fon parlaqlığına bölür */
function flat(I,s){const {g,w,h}=I,gw=Math.ceil(w/s),gh=Math.ceil(h/s);let b=new Float32Array(gw*gh);const hs=new Int32Array(256);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){hs.fill(0);let n=0;for(let y=j*s;y<Math.min(h,(j+1)*s);y+=2)for(let x=i*s;x<Math.min(w,(i+1)*s);x+=2){hs[g[y*w+x]]++;n++}let c=0,v=255;for(;v>0;v--){c+=hs[v];if(c>n*.25)break}b[j*gw+i]=Math.max(v,40)}
  const t=new Float32Array(b.length);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)q.push(b[lim(j+y,0,gh-1)*gw+lim(i+x,0,gw-1)]);q.sort((a,c)=>a-c);t[j*gw+i]=q[5]}b=t;
  const o=new Uint8Array(w*h);for(let y=0;y<h;y++){const Y=lim(y/s-.5,0,gh-1.001),j=Y|0,f=Y-j,j2=Math.min(gh-1,j+1);for(let x=0;x<w;x++){const X=lim(x/s-.5,0,gw-1.001),i=X|0,e=X-i,i2=Math.min(gw-1,i+1),B=(b[j*gw+i]*(1-e)+b[j*gw+i2]*e)*(1-f)+(b[j2*gw+i]*(1-e)+b[j2*gw+i2]*e)*f,v=g[y*w+x]*240/B;o[y*w+x]=v>255?255:v}}
  return{g:o,w,h,flat:1}}
function ink(I,r,d){const {g,w,h}=I,S=new Float64Array((w+1)*(h+1)),o=new Uint8Array(w*h);for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=g[y*w+x];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+s}}
  for(let y=0;y<h;y++){const a=Math.max(0,y-r),b=Math.min(h,y+r+1);for(let x=0;x<w;x++){const c=Math.max(0,x-r),e=Math.min(w,x+r+1),m=(S[b*(w+1)+e]-S[a*(w+1)+e]-S[b*(w+1)+c]+S[a*(w+1)+c])/((b-a)*(e-c));if(g[y*w+x]<m-d)o[y*w+x]=1}}return o}
/* şaquli istiqamət: cizgi və hərf dirəklərinin proyeksiyası ən kəskin olan meyl */
function vert(P,k,H){const {w,h}=P,out=[],G=ink(P,Math.round(H*1.5),25),E=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=1;x<w;x++)if(G[y*w+x]&&!G[y*w+x-1])E[y*w+x]=1;
  const ny=Math.max(2,Math.min(6,Math.round(h/(H*9)))),nx=4;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x0=i*w/nx|0,x1=(i+1)*w/nx|0,y0=j*h/ny|0,y1=(j+1)*h/ny|0,X=[],Y=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(E[y*w+x]){X.push(x);Y.push(y-(y0+y1)/2)}
    if(X.length<H*12)continue;let best=0,bt=0,sm=0,c=0;const V=[];for(let t=-.2;t<=.2001;t+=.01){const p=new Float32Array(w+h);for(let q=0;q<X.length;q++)p[Math.round(X[q]-t*Y[q])+(h>>1)]++;let s=0;for(let q=1;q<p.length;q++)s+=(p[q]+p[q-1])**2;V.push(s);sm+=s;c++;if(s>best){best=s;bt=t}}
    const u=Math.round((bt+.2)/.01),a=V[u-1],b=V[u],d=V[u+1];let t=bt;if(a&&d&&a+d<2*b)t+=.005*(a-d)/(a+d-2*b);const g=best/(sm/c)-1;if(u>0&&u<V.length-1&&g>.12)out.push({x:(x0+x1)/2,y:(y0+y1)/2,t,w:Math.min(g,1.5)*Math.sqrt(X.length)})}
  return out}

/* ---- cədvəl xətləri: nazik və uzun xətləri mürəkkəbdən və şəkildən silir ---- */
function rules(I,G,H){const {g,w,h}=I,V=new Uint8Array(w*h),Z=new Uint8Array(w*h),th=Math.max(4,Math.round(H*.3));
  const hv=(x,y)=>G[y*w+x]||y&&G[y*w-w+x]||y+1<h&&G[y*w+w+x],vv=(x,y)=>G[y*w+x]||x&&G[y*w+x-1]||x+1<w&&G[y*w+x+1];
  const thick=(p,s,n)=>{let c=1;for(let i=1;i<=n&&G[p+i*s];i++)c++;for(let i=1;i<=n&&G[p-i*s];i++)c++;return c};
  /* əsl cizgi demək olar hər yerdə nazikdir; hərflərin alt kənarı isə yox */
  const mark=(A,p,s,t,r,f)=>{let c=0,n=0;for(let i=0;i<r;i++){let q=p+i*s;if(!G[q])q=G[q-t]?q-t:G[q+t]?q+t:-1;if(q<w*(th+1)||q>=w*(h-th-1))continue;c++;if(thick(q,t,th)<=th)n++}if(n>=c*f)for(let i=0;i<r;i++)A[p+i*s]=1};
  const L1=Math.round(H*3.2),L2=Math.round(H*1.4);
  for(let y=0;y<h;y++){let r=0,gap=0;for(let x=0;x<=w;x++){if(x<w&&hv(x,y)){r+=gap+1;gap=0}else if(x<w&&r&&gap<2)gap++;else{if(r>=L1)mark(Z,y*w+x-gap-r,1,w,r,r<H*7?.92:.72);r=gap=0}}}
  for(let x=0;x<w;x++){let r=0,gap=0;for(let y=0;y<=h;y++){if(y<h&&vv(x,y)){r+=gap+1;gap=0}else if(y<h&&r&&gap<2)gap++;else{if(r>=L2)mark(V,(y-gap-r)*w+x,w,1,r,.6);r=gap=0}}}
  const m=new Uint8Array(w*h),R=new Uint8Array(w*h);for(let p=w*(th+1);p<w*(h-th-1);p++){if(!G[p])continue;if(Z[p]&&thick(p,w,th)<=th)m[p]=1;if(V[p]&&thick(p,1,th)<=th){m[p]|=2}}
  /* təsadüfi parçalar xətt deyil: şaquli xətt nişanı sütunda kifayət qədər uzun olmalıdır */
  for(let x=0;x<w;x++){let r=0,gap=0,s=0;for(let y=0;y<=h;y++){const on=y<h&&((m[y*w+x]&2)||(x&&(m[y*w+x-1]&2))||(x+1<w&&(m[y*w+x+1]&2)));if(on){if(!r)s=y;r=y-s+1;gap=0}else if(r&&++gap>2||y===h){if(r>=L2*.9)for(let i=s;i<s+r;i++)if(m[i*w+x]&2)R[i*w+x]=1;r=gap=0}}}
  const C=G.slice(),o=g.slice();for(let p=0;p<w*h;p++)if((m[p]&1)||R[p])C[p]=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;if(C[p])continue;let k=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=p+j*w+i;if((m[q]&1)||R[q])k=1}if(k)o[p]=Math.max(o[p],238)}
  return{C,R,m,I:{g:o,w,h,flat:1}}}
function comps(C,w,h){const L=new Int32Array(w*h),st=new Int32Array(w*h),O=[null];for(let s=0;s<w*h;s++){if(!C[s]||L[s])continue;const id=O.length;let n=0,e=1,x0=w,x1=0,y0=h,y1=0;st[0]=s;L[s]=id;
    while(n<e){const q=st[n++],x=q%w,y=q/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;const z=Y*w+X;if(C[z]&&!L[z]){L[z]=id;st[e++]=z}}}
    O.push({x0,x1:x1+1,y0,y1:y1+1,n,w:x1-x0+1,h:y1-y0+1,x:(x0+x1+1)/2,y:(y0+y1+1)/2})}return O.slice(1)}

/* ---- rəqəmlərin səs çoxluğu ---- */
const fixn=s=>{const z=s.replace(/^['",;:]+|['",;:]+$/g,'').trim();if(/^\d[\d.,\s]*$/.test(z))s=z;const t=s.replace(/[OoQD]/g,'0').replace(/[lI!]/g,'1');return/^[+-]?\d[\d.,\s]*(%| %)?$/.test(t)&&(s.match(/\d/g)||[]).length*2>=t.replace(/\D/g,'').length?t:s};
const isn=s=>/^[^A-Za-z]*\d[^A-Za-z]*$/.test(s)&&s.length<=18;

/* bir xananı oxuyur. dl: bu vaxtdan sonra əlavə təkrar oxu yoxdur */
async function cell(I0,ch,c,dl,sub){const box=(c,px,py)=>({x:c.x,y:c.y,a:c.a,w:c.w+ch*px*2,h:Math.max(c.h,ch*.9)+ch*py*2});
  /* onluq işarələri mürəkkəbdən say: sətrin altında duran kiçik ləkələr */
  const dots=c=>{if(!c.q)return-1;let n=0;const S=Math.sin(c.a),t=c.q.filter(e=>e.h>ch*.6),b=t.length?med(t.map(e=>e.y1-(e.x-c.x)*S)):0;if(!t.length)return-1;for(const e of c.q)if(e.h<ch*.5&&e.w<ch*.4&&e.n>=3&&Math.abs(e.y0+e.w-(e.x-c.x)*S-b)<ch*.3&&e.x>c.q[0].x0+ch*.2)n++;return n};
  const seps=s=>(s.match(/[.,]/g)||[]).length;
  /* tək simvol: model tək rəqəmi buraxır, ona görə yan-yana təkrarlanır */
  const small=async(c,a)=>{const V={};for(const [n,g,py] of a){const r=await read(crop(I0,box(c,.08,py),1,{n,g:g*ch})),t=r.s.replace(/ /g,'');if(!t)continue;const G={};if(t.length%n===0){const k=t.length/n;for(let i=0;i<n;i++){const u=t.slice(i*k,i*k+k);G[u]=(G[u]||0)+1}}else if(c.w<ch*1.1)for(const u of t)G[u]=(G[u]||0)+1;const e=Object.entries(G).sort((a,b)=>b[1]-a[1])[0];if(e){const u=fixn(e[0]);V[u]=(V[u]||0)+r.c*Math.min(1,e[1]/n)}}return V};
  /* hərflər mürəkkəb ləkələri ilə bir-bir üst-üstə düşürsə, boşluqlar birbaşa şəkildən götürülür */
  const glyphs=c=>{const g=[];for(const e of c.q.filter(e=>e.n>5||e.h>ch*.12).sort((a,b)=>a.x0-b.x0)){const l=g[g.length-1];if(l&&Math.min(l[1],e.x1)-e.x0>Math.min(l[1]-l[0],e.w)*.5)l[1]=Math.max(l[1],e.x1);else g.push([e.x0,e.x1])}return g};
  const spaces=(c,r,s)=>{if(!c.q||s.length<3)return s;const g=glyphs(c),t=s.replace(/ /g,'');const ps=s.length===r.ps.length?r.ps.filter((_,i)=>s[i]!==' '):[],W=c.w+ch*.6,of=ps.length===g.length?ps.map((p,i)=>(g[i][0]+g[i][1])/2-c.x-p*W+W/2):[1e9],mo=med(of);if(g.length!==t.length||of.some(v=>Math.abs(v-mo)>ch*.62))return gapsp(c,r,s);const d=g.slice(1).map((e,i)=>e[0]-g[i][1]),T=Math.max(med(d.map(v=>Math.max(0,v)))+ch*.2,ch*.29);let o=t[0];for(let i=0;i<d.length;i++)o+=(d[i]>T?' ':'')+t[i+1];return o};
  const gapsp=(c,r,s)=>{if(!c.q||s.length<4||s.length!==r.ps.length)return s;const q=glyphs(c),g=[];for(let i=1;i<q.length;i++)g.push([q[i][0]-q[i-1][1],(q[i][0]+q[i-1][1])/2]);const m=med(g.map(v=>Math.max(0,v[0]))),x0=c.x-c.w/2-ch*.3,w=c.w+ch*.6,I=[];
    for(const [d,x] of g){if(d<m+ch*.2||d<ch*.29)continue;const u=(x-x0)/w;let k=0;while(k<s.length&&r.ps[k]<u)k++;if(k<1||k>=s.length)continue;if(s[k]===' '||s[k-1]===' '||s[k-2]===' '&&u-r.ps[k-1]<.2*ch/w||s[k+1]===' '&&r.ps[k]-u<.2*ch/w)continue;if(/[.,]/.test(s[k])||/\d[.,]$/.test(s.slice(0,k))&&/\d/.test(s[k]))continue;I.push(k)}
    for(const k of [...new Set(I)].sort((a,b)=>b-a))s=s.slice(0,k)+' '+s.slice(k);return s};
  /* itmiş onluq nöqtə: sondan iki rəqəm əvvəl yuxarısı boş, aşağısı qara olan dar yer */
  const lost=s=>{const d=s.replace(/ /g,'');if(!c.q||!/^\d{3,9}$/.test(d))return s;const t=c.q.filter(e=>e.h>ch*.6);if(!t.length)return s;const hc=med(t.map(e=>e.h)),C=Math.cos(c.a),S=Math.sin(c.a);if(c.w<hc*(d.length*.76+.08))return s;
    const b=med(t.map(e=>e.y1-(e.x-c.x)*S))-c.y,dk=(u,v0,v1)=>{let m=255;for(let v=v0;v<=v1;v+=1)m=Math.min(m,samp(I0,c.x+u*C-v*S-.5,c.y+u*S+v*C-.5));return m},mid=c.w/2-hc*1.7;let run=0,best=0,low=255;
    for(let u=mid-hc*.38;u<=mid+hc*.38;u++){if(dk(u,b-hc*.9,b-hc*.42)>195){run++;const l=dk(u,b-hc*.2,b-hc*.02);if(l<low)low=l;best=Math.max(best,run)}else run=0}
    if(best<hc*.2||low>(d.length>4?165:205))return s;const k=s.length-2;return s.slice(0,k).trimEnd()+'.'+s.slice(k)};
  /* vergül yoxsa nöqtə: işarənin sətrin altına nə qədər düşdüyü */
  const tail=s=>{if(!c.q||!/\d[.,]\d\d( ?%)?$/.test(s)||/%/.test(s))return-1;const t=c.q.filter(e=>e.h>ch*.6);if(!t.length)return-1;const hc=med(t.map(e=>e.h)),C=Math.cos(c.a),S=Math.sin(c.a),b=med(t.map(e=>e.y1-(e.x-c.x)*S))-c.y,P=(u,v)=>samp(I0,c.x+u*C-v*S-.5,c.y+u*S+v*C-.5),mid=c.w/2-hc*1.7;let low=255,um=0;
    for(let u=mid-hc*.3;u<=mid+hc*.3;u++){let up=255;for(let v=b-hc*.9;v<b-hc*.42;v++)up=Math.min(up,P(u,v));if(up<180)continue;let m=0,n=0;for(let v=b-hc*.14;v<=b;v++){m+=P(u,v);n++}if(m/n<low){low=m/n;um=u}}
    if(low>200)return-1;let bl=255;for(let u=um-hc*.12;u<=um+hc*.08;u++){let m=0,n=0;for(let v=b+hc*.08;v<=b+hc*.2;v++){m+=P(u,v);n++}bl=Math.min(bl,m/n)}return(240-bl)/(240-low)};
  let r,s='',cf=0,l='';const nd=dots(c),late=Date.now()>dl;if(late&&c.x2)return{s:'',cf:0,k:-1,l:''};
  if(c.w<ch*1.9){const V=await small(c,late||c.x2?[[3,0,.28]]:[[3,0,.28],[3,.25,.4]]);let E=Object.entries(V).sort((a,b)=>b[1]-a[1]);if(c.x2&&!(E.length&&E[0][1]>.6))return{s:'',cf:0,k:-1,l:''};
    if(!late&&!(E.length===1&&E[0][1]>(c.x2?.95:1.7))){const Q=await small(c,[[4,.08,.2],[2,.5,.5]]);for(const k in Q)V[k]=(V[k]||0)+Q[k];E=Object.entries(V).sort((a,b)=>b[1]-a[1]);if(E.length){s=E[0][0];cf=E[0][1]/(c.x2?3:4)}}else if(E.length){s=E[0][0];cf=E[0][1]/(late||c.x2?1:2)}r={s,v:V}}
  if(!s){r=await read(crop(I0,box(c,.3,.28)));s=fixn(r.s);cf=r.c;
    if(isn(s)){const mn=Math.min(...r.cf.filter((_,i)=>!/[.,\s]/.test(r.s[i]))),ok=nd<0||seps(s)===nd;if(!late&&(!ok||mn<.93)){const V={};const ad=(s,q)=>{if(s)V[s]=(V[s]||0)+q+(nd>0&&seps(s)===nd?.35:0)};ad(s,cf);const vs=[[.45,.4,1],[.2,.18,1],[.3,.28,1.25],[.3,.34,.88]];let n=1;for(const [px,py,sx] of vs){const q=await read(crop(I0,box(c,px,py),sx));ad(fixn(q.s),q.c);n++;if(n>=3&&Object.keys(V).length===1)break}
      const E=Object.entries(V).sort((a,b)=>b[1]-a[1])[0];cf=Math.min(1,E[1]/n);r.v=V;s=E[0]}l=lost(s);if(l===s)l='';if(/:/.test(s))s=spaces(c,r,s)}else{const s0=s;s=spaces(c,r,s);
    /* mətnin sonundakı ədəd ayrıca, rəqəm qaydaları ilə oxunur */const m=!late&&!sub&&c.q&&/^(.*[^\d.,\s])\s*(\d[\d.,\s]*)$/.exec(s0);if(m&&s0.length===r.ps.length&&m[2].replace(/\D/g,'').length>2&&/[\s:=]/.test(s0.slice(m[1].length-1,m[1].length+1))){const x=c.x-c.w/2-ch*.3+(r.ps[m[1].length-1]+r.ps[s0.length-m[2].length])/2*(c.w+ch*.6),q=c.q.filter(e=>e.x>x&&e.h<ch*2);if(q.some(e=>e.h>ch*.6)){const x0=Math.min(...q.map(e=>e.x0)),x1=Math.max(...q.map(e=>e.x1)),X=(x0+x1)/2,t=q.filter(e=>e.h>ch*.6),y0=med(t.map(e=>e.y0)),y1=med(t.map(e=>e.y1)),z=await cell(I0,ch,{x:X,y:(y0+y1)/2,a:c.a,w:x1-x0,h:y1-y0,q},dl,1),D=t=>t.replace(/\D/g,'');if(D(z.s)===D(m[2])&&isn(z.s)&&seps(z.s)>=seps(m[2]))s=m[1]+' '+(z.l||z.s)}}}}
  return{s,cf:Math.min(1,cf),v:r.v,k:tail(l||s),l}}
const tick=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
/* ikinci nüvə: eyni fayl köməkçi worker kimi. Alınmasa, hamısı burada oxunur */
let HW=null,HF=null;function helper(){if(HW||(navigator.hardwareConcurrency||1)<2||(navigator.deviceMemory||8)<=4||/iPhone|iPad|iPod/.test(navigator.userAgent||''))return;/* yaddaşı az telefonda bir nüsxə */try{HW=new Worker(self.location.href);HW.onmessage=e=>{if(HF)HF(e.data)};HW.onerror=e=>{if(e.preventDefault)e.preventDefault();HW=0};HW.postMessage({hp:0})}catch(_){HW=0}}
let hj=0;
async function run(im,say,dbg){const T0=Date.now(),lg={};PF.n=PF.t=PF.w=0;if(!(dbg&&dbg.one))helper();await init();lg.t0=Date.now()-T0;say(.05);let I=gray(im);
  /* 1. ilkin aşkarlama: istiqamət və həndəsə */
  const k0=I=>Math.min(1.5,1088/Math.max(I.w,I.h));let B=await detect(I,[0,0,I.w,I.h],k0(I),.3,.5,12),rot=0;const wt=b=>b.w>b.h*2.5?Math.min(b.w,b.h*15):0;
  let hz=0,vt=0;for(const b of B)if(Math.abs(Math.sin(b.a))>.707)vt+=wt(b);else hz+=wt(b);if(vt>hz){rot=90;I=turn(I,90);B=await detect(I,[0,0,I.w,I.h],k0(I),.3,.5,12)}
  say(.12);
  {const S=B.filter(b=>Math.abs(Math.sin(b.a))<.707&&b.w>b.h*2.5).sort((a,b)=>b.s*Math.min(b.w/b.h,12)-a.s*Math.min(a.w/a.h,12)).slice(0,8);let u=0,d=0,i=0;for(const b of S){const c={...b,w:Math.min(b.w,b.h*10)},p=await read(crop(I,c)),q=await read(crop(I,{...c,a:c.a+Math.PI}));u+=p.c*Math.min(8,p.s.length);d+=q.c*Math.min(8,q.s.length);if(++i>=4&&Math.max(u,d)>1.35*Math.min(u,d))break}
    lg.ud=[u,d];if(d>u*1.05){rot+=180;I=turn(I,180);for(const b of B){b.x=I.w-b.x;b.y=I.h-b.y}}}
  say(.16);
  const S=Math.max(I.w,I.h),nx=x=>(x-I.w/2)/S,ny=y=>(y-I.h/2)/S;
  const Q=B.filter(b=>b.w>b.h*2.5&&Math.abs(Math.sin(b.a))<.5),h0=med(Q.map(b=>b.h))||24;
  const hf=fit(Q.map(b=>({x:nx(b.x),y:ny(b.y),s:Math.tan(b.a),w:Math.min(b.w/b.h,20)})),.6);
  /* mətnin tutduğu sahə, səhifə koordinatlarında */
  const area=M=>{const J=inv(M);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;for(const b of B)for(const q of [-1,1]){const [x,y]=mul(J,b.x+q*b.w/2*Math.cos(b.a),b.y+q*b.w/2*Math.sin(b.a));x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    for(const [a,b] of [[0,0],[I.w,0],[0,I.h],[I.w,I.h]]){const [x,y]=mul(J,a,b);X0=Math.min(X0,x);X1=Math.max(X1,x);Y0=Math.min(Y0,y);Y1=Math.max(Y1,y)}
    if(!B.length)return[X0,Y0,X1,Y1];const m=h0*7;return[Math.max(X0,x0-m),Math.max(Y0,y0-m),Math.min(X1,x1+m),Math.min(Y1,y1+m)]};
  let M=homo(I,hf,[-hf[0],0]),A=area(M);
  {const k=Math.min(2,14/(h0*.62)),W=Math.min(2200,Math.round((A[2]-A[0])*k)),kk=W/(A[2]-A[0]),H=Math.round((A[3]-A[1])*kk),m=m3(M,[1/kk,0,A[0],0,1/kk,A[1],0,0,1]),P=flat(warp(I,m,W,H),48),V=vert(P,kk,h0*.62*kk).map(v=>{const a=mul(m,v.x-v.t*9,v.y-9),b=mul(m,v.x+v.t*9,v.y+9),c=mul(m,v.x,v.y);return{x:ny(c[1]),y:nx(c[0]),s:(b[0]-a[0])/(b[1]-a[1]),w:v.w}});
    lg.V=V.length;if(V.length>2){const vf=fit(V,.5);lg.vf=vf;if(Math.abs(vf[0]+hf[0])<.35){M=homo(I,hf,vf);A=area(M)}}}
  lg.hf=hf;lg.t1=Date.now()-T0;say(.22);
  /* 2. düzəldilmiş səhifə. Hərf hündürlüyü təxminən 22 piksel */
  let k=lim(22/(h0*.62),.4,3);const aw=A[2]-A[0],ah=A[3]-A[1];k=Math.min(k,3400/Math.max(aw,ah),Math.sqrt(7.5e6/(aw*ah)));const W=Math.round(aw*k),H=Math.round(ah*k);M=m3(M,[1/k,0,A[0],0,1/k,A[1],0,0,1]);
  const P=flat(warp(I,M,W,H),Math.max(32,Math.round(h0*k*2)));let ch=h0*.62*k;const G=ink(P,Math.round(ch*1.6),28);{/* böyük hərf hündürlüyü */const q=comps(G,W,H).filter(c=>c.h>ch*.5&&c.h<ch*1.45&&c.w<c.h*1.6&&c.w>c.h*.25&&c.n<c.w*c.h*.8).map(c=>c.h).sort((a,b)=>a-b);if(q.length>20)ch=lim(q[q.length*.72|0],ch*.7,ch*1.2)}const U=rules(P,G,ch);lg.t2=Date.now()-T0;say(.28);
  let CC=comps(U.C,W,H).filter(c=>{if(c.n<4)return false;if(c.w>ch*.5||c.h>ch*.5)return true;
    /* cizgilərin kəsişmə nöqtəsi mətn deyil */let a=0,b=0;for(let y=Math.max(0,c.y0-2);y<Math.min(H,c.y1+2);y++)for(let x=Math.max(0,c.x0-2);x<Math.min(W,c.x1+2);x++){if(U.m[y*W+x]&1)a=1;if(U.R[y*W+x])b=1}
    if(!a||!b)return true;for(let y=Math.max(0,c.y0-1);y<Math.min(H,c.y1+1);y++)for(let x=Math.max(0,c.x0-1);x<Math.min(W,c.x1+1);x++)U.I.g[y*W+x]=238;return false});
  /* 3. boş olmayan zolaqlarda dəqiq aşkarlama */
  const rowv=new Int32Array(H+1);for(const c of CC)if(c.h>ch*.45&&c.h<ch*3&&c.w<ch*4)for(let y=c.y0;y<c.y1;y++)rowv[y]++;
  const Zs=[];{const g=ch*5;let s=-1,l=-1;for(let y=0;y<=H;y++){if(y<H&&rowv[y]){if(s<0)s=y;l=y}else if(s>=0&&(y===H||y-l>g)){Zs.push([0,Math.max(0,s-ch*2|0),W,Math.min(H,l+ch*2|0)]);s=-1}}}
  const kd=o=>Math.min(dbg&&dbg.kd||1,Math.sqrt((dbg&&dbg.mp||2.6e6)/Zs.reduce((a,z)=>a+(z[2]-z[0])*(z[3]-z[1]),1)));let N=[];const tiles=[];for(const z of Zs){const mh=1100/kd();const n=Math.ceil((z[3]-z[1])/mh);for(let i=0;i<n;i++){const y0=z[1]+(z[3]-z[1])*i/n,y1=z[1]+(z[3]-z[1])*(i+1)/n;tiles.push([0,Math.max(0,y0-(i?ch*2.5:0))|0,W,Math.min(H,y1+(i<n-1?ch*2.5:0))|0,y0,y1])}}
  for(let i=0;i<tiles.length;i++){const z=tiles[i],q=await detect(U.I,z,kd(),.25,.4,8);for(const b of q)if(b.y>=z[4]&&b.y<z[5])N.push(b);say(.28+.27*(i+1)/tiles.length)}
  N=N.filter(b=>Math.abs(Math.sin(b.a))<.35&&b.h>ch*.5);lg.t3=Date.now()-T0;lg.kd=kd();lg.det=N.length;
  /* yerli meyl: qonşu uzun sətirlərdən */
  const Lg=N.filter(b=>b.w>ch*6);const ang=(x,y,b)=>{if(b&&b.w>ch*8)return b.a;let s=0,w=1e-6*1;for(const l of Lg){const d=Math.hypot((l.x-x)/6,l.y-y)/ch,q=Math.min(l.w/ch,20)*Math.exp(-d*d/18);s+=q*lim(l.a,-.06,.06);w+=q}return s/w};
  /* 4. xanalar: aşkarlanan qutunun içindəki hərflər, sütun boşluğuna və cizgiyə görə bölünür */
  const line=(xa,xb,y)=>{const a=Math.max(0,xa|0),b=Math.min(W-1,Math.ceil(xb));let best=0;for(let x=a;x<=b;x++){let c=0;for(let j=-(ch*.5|0);j<=ch*.5;j++){const Y=y+j|0;if(Y>=0&&Y<H&&(U.R[Y*W+x]||x&&U.R[Y*W+x-1]||x+1<W&&U.R[Y*W+x+1]))c++}if(c>best)best=c}return best>ch*.5};
  const near=(c,k=2.2)=>{let n=0;for(let y=Math.max(0,c.y0-ch*k|0);y<Math.min(H,c.y1+ch*k);y++){if(y>=c.y0&&y<c.y1)continue;for(let x=Math.max(0,c.x0-2);x<Math.min(W,c.x1+2);x++)if(U.R[y*W+x]){n++;break}}return n>ch*.8};
  const cells=[],used=new Uint8Array(CC.length);const mk=(q,a,s,b)=>{/* hündürlük yalnız hərf ölçülü ləkələrdən */const nq=q.filter(c=>c.h<ch*1.7),my=nq.some(c=>c.h>ch*.5);const C=Math.cos(a),Sn=Math.sin(a),o=q[0];let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const c of q){const dx=c.x-o.x,dy=c.y-o.y,u=dx*C+dy*Sn,v=dy*C-dx*Sn;u0=Math.min(u0,u-c.w/2);u1=Math.max(u1,u+c.w/2);if(!my||c.h<ch*1.7){v0=Math.min(v0,v-c.h/2);v1=Math.max(v1,v+c.h/2)}}
    const mu=(u0+u1)/2,mv=(v0+v1)/2;return{x:o.x+mu*C-mv*Sn,y:o.y+mu*Sn+mv*C,a,w:u1-u0,h:v1-v0,s,q}};
  const cuts=(q,a)=>{q.sort((x,y)=>x.x0-y.x0);const O=[];let cur=[q[0]],e=q[0].x1;for(let i=1;i<q.length;i++){const c=q[i],g=c.x0-e;if(g>ch*1.35||g>-1&&line(e-1,c.x0+1,c.y))O.push(cur),cur=[];cur.push(c);e=cur.length===1?c.x1:Math.max(e,c.x1)}O.push(cur);return O};
  const ord=N.map((b,i)=>i).sort((i,j)=>N[j].s-N[i].s);
  for(const i of ord){const b=N[i],a=ang(b.x,b.y,b),C=Math.cos(b.a),Sn=Math.sin(b.a),q=[];let cov=0;
    CC.forEach((c,j)=>{if(used[j]||Math.abs(c.x-b.x)>b.w/2+ch||c.h>b.h*1.35)return;const dx=c.x-b.x,dy=c.y-b.y,u=dx*C+dy*Sn,v=dy*C-dx*Sn;if(Math.abs(u)<b.w/2+ch*.1&&Math.abs(v)<b.h*.46){q.push(c);used[j]=1;cov+=c.w}});
    const big=q.filter(c=>c.h>ch*.4);if(!big.length||cov<b.w*.3){if(b.s>.55)cells.push({...b,h:b.h*.72,w:b.w-b.h*.4,raw:1});continue}
    for(const p of cuts(q,a)){/* xananın kənarında qalan cizgi parçası */for(const e of [0,1])if(p.length>1){const c=p[e?p.length-1:0];if(c.w<=ch*.24&&c.h>ch*.5&&near(c))e?p.pop():p.shift()}
      if(!p.some(c=>c.h>ch*.4||c.w>ch*.3))continue;cells.push(mk(p,a,b.s))}}
  /* aşkarlanmayan tək rəqəmlər: sahibsiz hərflər sətir boyu yığılır */
  let ex=0;{const F=[];CC.forEach((c,j)=>{if(!used[j]&&c.h>ch*.6&&c.h<ch*1.9&&c.w<ch*2.2&&c.w>ch*.12&&c.n>c.w*c.h*.12)F.push(c)});F.sort((a,b)=>a.x0-b.x0);const gr=[];for(const c of F){const g=gr.find(g=>{const l=g[g.length-1];return c.x0-l.x1<ch*.9&&c.x0-l.x1>-ch*.4&&Math.abs(c.y-l.y)<ch*.45&&!line(l.x1-1,c.x0+1,c.y)});if(g)g.push(c);else gr.push([c])}
    for(const g of gr){const y=g[0].y,x=g[0].x;/* həmin sətirdə artıq tanınan xana olmalıdır */if(!cells.some(b=>!b.x2&&Math.abs(b.y+(x-b.x)*Math.tan(b.a)-y)<ch*.7&&b.s>.5&&Math.abs(b.x-x)<W*.6))continue;const y0=Math.min(...g.map(c=>c.y0)),y1=Math.max(...g.map(c=>c.y1)),x0=g[0].x0,x1=Math.max(...g.map(c=>c.x1));CC.forEach((c,j)=>{if(!used[j]&&!g.includes(c)&&c.h<=ch*.6&&c.x>x0-ch*.3&&c.x<x1+ch*.3&&c.y>y0&&c.y<y1+ch*.3)g.push(c)});ex++;cells.push({...mk(g,ang(x,y),.3),x2:1})}}
  /* yan-yana parçaları birləşdir */
  cells.sort((a,b)=>a.x-b.x);for(let i=0;i<cells.length;i++){const a=cells[i];if(!a||!a.q)continue;for(let j=i+1;j<cells.length;j++){const b=cells[j];if(!b||!b.q)continue;const g=b.x-b.w/2-(a.x+a.w/2),dy=Math.abs(b.y-a.y-(b.x-a.x)*Math.tan(a.a));if(g<ch*.75&&g>-ch*.5&&dy<ch*.45&&!line(a.x+a.w/2-1,b.x-b.w/2+1,(a.y+b.y)/2)){const m=mk([...a.q,...b.q],a.w>b.w?a.a:b.a,Math.max(a.s,b.s));cells[i]=m;Object.assign(a,m);cells[j]=null;j=i}}}
  const X=cells.filter(Boolean);lg.ex=ex;lg.cells=X.length;say(.58);
  /* 5. oxuma */
  const L=[];
  const RS=new Array(X.length),dl=T0+17e3;let left=X.length,sid=0;const cc=X.map(({x,y,a,w,h,x2,q})=>({x,y,a,w,h,x2,q}));
  if(HW&&X.length>6){HF=d=>{if(d.id===sid&&!RS[d.i]){RS[d.i]=d.r;left--;lg.hn=(lg.hn||0)+1}};sid=++hj;HW.postMessage({hp:1,id:sid,I:U.I,ch,X:cc,dl})}
  for(let i=0;i<X.length&&left;i++){if(RS[i])continue;const r=await cell(U.I,ch,cc[i],dl);await tick();if(!RS[i]){RS[i]=r;left--}if(i%4===0)say(.58+.41*(1-left/X.length))}
  if(HW)HW.postMessage({hp:2});HF=null;
  /* itmiş nöqtənin bərpası yalnız uzun ədəddə və ya sütunun çoxu onluq olanda */
  RS.forEach((r,i)=>{if(!r.l)return;const c=X[i],d=r.s.replace(/ /g,'');let a=0,b=0;RS.forEach((q,j)=>{const e=X[j];if(i!==j&&/^[\d.,\s]+$/.test(q.s)&&(Math.abs(e.x+e.w/2-c.x-c.w/2)<ch||Math.abs(e.x-c.x)<ch*.6)){b++;if(/[.,]\d\d$/.test(q.s))a++}});if(d.length>4||/^0/.test(d)||a>1&&a>=b*.6)r.s=r.l});
  /* vergül/nöqtə: işarənin quyruğu və səhifədəki çoxluq */
  const KT=RS.filter(r=>r.k>=0),cm=KT.length>5&&KT.filter(r=>/,\d\d$/.test(r.s)).length>KT.length*.15&&KT.filter(r=>r.k>.28).length>KT.length*.75;for(const r of KT)if(cm&&r.k>.12)r.s=r.s.replace(/\.(\d\d)$/,',$1');
  for(let i=0;i<X.length;i++){const c=X[i],{v,k}=RS[i],r={v};let {s,cf}=RS[i];
    if(c.q&&c.w<ch*.3&&c.q.filter(e=>e.h>ch*.3).length<2&&near(c.q[0],8))continue;
    /* tək dik cizgi formalı işarə: yanında cədvəl xətti yoxdursa, 1-dir */if(c.w<ch*.45&&c.h>ch*.65&&!c.x2&&c.w>ch*.12&&(cf<.6||/^[Il|i]$/.test(s))&&!/^\d$/.test(s)&&!(c.q&&near(c.q[0],8))){s='1';cf=Math.max(.4,Math.min(cf,.6))}
    if(dbg&&!s||cf<.6)(lg.drop||(lg.drop=[])).push([Math.round(c.x),Math.round(c.y),Math.round(c.w),Math.round(c.h),s,cf,c.x2]);if(!s||cf<(c.x2?.6:/\d/.test(s)?.12:.35)||!/[0-9A-Za-zÜüɔ%№]/.test(s)&&!/^[-=*]+$/.test(s))continue;
    L.push({t:s,x:c.x-c.w/2,y:c.y-c.h/2,w:c.w,h:c.h,c:cf,...(dbg?{k,v:r.v,x2:c.x2,raw:c.raw}:{})})}
  L.sort((a,b)=>a.y+a.h/2-b.y-b.h/2);lg.t4=Date.now()-T0;
  /* m: səhifə -> verilən şəkil (çevrilmə daxil) */
  const w=im.width,h=im.height,t={0:[1,0,0,0,1,0,0,0,1],90:[0,1,0,-1,0,h,0,0,1],180:[-1,0,w,0,-1,h,0,0,1],270:[0,-1,w,1,0,0,0,0,1]}[rot];
  lg.PF={...PF};const o={w:W,h:H,L,rot,m:m3(t,M)};if(dbg){o.lg=lg;o.ch=ch;if(dbg.img)o.img=U.I}return o}

let q=Promise.resolve(),cur=0;
onmessage=e=>{const {id,im,o,hp}=e.data;
  if(hp!=null){if(hp===0)initR().catch(()=>{});else if(hp===2)cur=0;else{const {I,ch,X,dl}=e.data;cur=id;(async()=>{try{await initR();for(let i=X.length-1;i>=0&&cur===id;i--){const r=await cell(I,ch,X[i],dl);postMessage({id,i,r});await tick()}}catch(_){}})()}return}
  q=q.then(async()=>{try{if(!im){helper();await init();postMessage({id,ok:1});return}const r=await run(im,p=>postMessage({id,pr:Math.min(1,p)}),o);postMessage({id,pr:1});postMessage({id,r})}catch(x){postMessage({id,err:String(x&&x.message||x)})}})};
