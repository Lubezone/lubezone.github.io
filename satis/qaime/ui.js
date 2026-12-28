/* Qaimə oxuma: şəkil / PDF / Excel → siyahı → sahib yoxlayır → "Alınan mallar". Özü heç nəyi stoka yazmır. index.html-də QAIME=false edilsə, yox olur.
   Tanınan firma adları malda saxlanır: p.qn = ["k:18054019","a:SYNTIUM3000E5W404L"] */
(()=>{const x$=window.BCX;if(!x$||!window.QP)return;const $=i=>document.getElementById(i),{esc,toast,pn,save,uid,findP,rUI,vwIm,m}=x$,VR='2';
const key=s=>QP.fold(s).toUpperCase().replace(/[^A-Z0-9А-Я]/g,''),/* firma kodu varsa, rəqəmsiz ad ("Asakashi") təkcə markadır: ona görə mal tanınmır */
ks=x=>[x.code&&'k:'+key(x.code),x.n&&(!x.code||/\d/.test(x.n)&&key(x.n).length>8)&&'a:'+key(x.n)].filter(k=>k&&k.length>5);
const known=x=>{for(const k of ks(x)){const h=Object.entries(x$.P).filter(([,p])=>p&&Array.isArray(p.qn)&&p.qn.includes(k));if(h.length===1)return h[0][0]}return ''};
/* oxşar mal: yalnız təklifdir, sahib təsdiqləyir. Özlülük və litr fərqlidirsə, təklif etmir */
const vis=s=>{const r=/(\d{1,2})\s*W\s*-?\s*(\d{2})/i.exec(s);return r?+r[1]+'W'+r[2]:''};
const lit=s=>{const t=String(s).replace(/(\d{1,2})\s*W\s*-?\s*\d{2}/ig,'¦'),r=/(\d+(?:[.,]\d+)?)\s*(?:L\b|LT\b|LITR|LITER|Л\b)/i.exec(t);return r?+r[1].replace(',','.'):0};
/* "5W305 L" kimi bitişik oxunuş: 5W30 + 5 L */
const words=s=>QP.fold(s).toUpperCase().replace(/(\d{1,2})\s?W\s?(\d{2})(?=\d)/g,'$1W$2 ').replace(/([A-ZА-Я])(\d)/g,'$1 $2').replace(/(\d)([A-ZА-Я])/g,'$1 $2').split(/\s+/).filter(w=>w&&!/^(L|LT|LITR|LITER|W|SP|AD|OIL|MOTOR)$/.test(w));
const flat=s=>key(s);
/* kod üzrə tam uyğunluq: "Asakashi" + "OE117J" → "ASAKASHI OE117J". Marka da düz gəlməlidir; iki mal uyğun gəlsə, seçmir */
const UNI=/^(L|LT|AD|ED|ƏD|PCS)$/;
function exact(x){const T=((x.code||'')+' ¦ '+(x.n||'')).split(/\s+/),J=new Set();
  for(let i=0;i<T.length;i++){let a='';for(let j=i;j<Math.min(T.length,i+4);j++){if(T[j]==='¦')break;a+=key(T[j]);const z=T[j+1]&&T[j+1]!=='¦'?key(T[j+1]):'';if(a.length>=4&&/\d/.test(a)&&!(z.length&&z.length<=2&&!UNI.test(z)))J.add(a)}}
  if(!J.size)return '';const nk=key(x.n||''),E=Object.entries(x$.P).filter(([,p])=>p&&p.n),brs=new Set(E.map(([,p])=>key(p.br||'')).filter(b=>b.length>2)),fb=[...brs].filter(b=>nk.includes(b));let H=[];
  for(const [id,p] of E){if(vis(p.n))continue;const w=String(p.n).trim().split(/\s+/),b=key(p.br||'')||(w.length>1?key(w[0]):''),k=key(p.n),body=b&&k.startsWith(b)&&k.length>b.length?k.slice(b.length):k;
    if(!/\d/.test(body)||body.length<4||!(J.has(body)||J.has(k)))continue;const same=b&&nk.includes(b);if(!same&&fb.length)continue;H.push([body.length+(same?100:0),id])}
  H.sort((a,b)=>b[0]-a[0]);return H.length&&(H.length<2||H[0][0]>H[1][0])?H[0][1]:''}
/* qaimədə artıq söz varsa (DME, HKS…) və stokda başqa malı fərqləndirirsə, özü seçmir; FUTURE kimi heç yerdə olmayan söz maneə deyil */
function extra(W,id,v,l){const p=x$.P[id],o=new Set([...words(pn(p)),...words(p.br||''),...(v?v.split('W'):[]),String(l)]),all=new Set(Object.values(x$.P).filter(q=>q&&q.n&&(!v||vis(q.n))).flatMap(q=>words(q.n)));return[...W].some(t=>!o.has(t)&&!/^\d+$/.test(t)&&all.has(t))}
function guess(x){const s=x.n.replace(/(\d{1,2}W-?\d{2})(\d)/i,'$1 $2'),v=vis(s),l=lit(s),W=new Set(words(s)),fx=flat(s);let b=[],full=new Set;
  for(const [id,p] of Object.entries(x$.P)){if(!p||!p.n)continue;const n=pn(p);if(v!==vis(n)||l!==lit(n))continue;const w=[...new Set(words(n))].filter(t=>!(v&&(t===v.split('W')[0]||t===v.split('W')[1]))&&t!==String(l));if(!w.length)continue;
    let h=0,al=0;for(const t of w){const g=/\d/.test(t)?3:t.length>2?2:1;al+=g;if(W.has(t)||t.length>3&&fx.includes(t))h+=g}
    const br=new Set(words(p.br||'')),ms=w.some(t=>!br.has(t)&&t.length>1&&!W.has(t)&&!fx.includes(t)),nw=words(n).join(' ');let ex=0;for(const t of W)if(/\d/.test(t)&&!flat(n).includes(t))ex++;
    const al2=[...W].some(t=>/^[A-ZА-Я]{3,}$/.test(t)&&!nw.includes(t)&&!br.has(t)),sc=(h/al-ex*.25)*(ms&&al2?.4:1);if(sc>=.45){b.push([sc,id]);/* markadan başqa hər sözü qaimədə varsa — tam uyğundur */if(!ex&&w.some(t=>!br.has(t)&&/\d/.test(t)||v)&&w.every(t=>br.has(t)||W.has(t)||t.length>3&&fx.includes(t)))full.add(id)}}
  const cd=x.code&&x.code.length>4?key(x.code):'';if(cd)for(const [id,p] of Object.entries(x$.P))if(p&&(key(p.k||'')===cd||String(p.b||'').split(/[\s,;]+/).some(o=>key(o)===cd)))b.push([2,id]);else if(p&&String(p.oem||'').split(/[,;]+/).some(o=>key(o)===cd))b.push([.8,id]);
  b.sort((a,c)=>c[0]-a[0]);const one=b.length&&(b.length<2||b[0][0]-b[1][0]>.001);const au=one&&(b[0][0]>1.5||full.has(b[0][1])&&!extra(W,b[0][1],v,l));return one?{id:b[0][1],au}:{id:b.length&&b[0][0]>=.8?b[0][1]:'',au:false}}
/* oxşar mallar: ən azı bir tam söz (3+ hərf) və ya kod uyğun gəlməlidir; ən uyğunu yuxarıda */
function like(x){const s=((x.code||'')+' '+x.n).replace(/(\d{1,2}W-?\d{2})(\d)/i,'$1 $2'),v=vis(s),l=lit(s),tk=t=>QP.fold(t).toUpperCase().split(/\s+/).filter(w=>w.length>=3&&!/^\d{1,2}W?$/.test(w)&&!/^\d+(W\d+|L|LT|LITR)$/.test(w)&&!/^(LITR|LITER|OIL|MOTOR|QRUP)$/.test(w)),A=[...new Set(tk(s))],E=Object.entries(x$.P).filter(([,p])=>p&&p.n);if(!A.length)return[];
  const T=E.map(([id,p])=>[id,p,new Set(tk(pn(p)+' '+(p.br||'')))]),df=t=>T.reduce((a,[,,w])=>a+w.has(t),0),wt=new Map(A.map(t=>[t,1/Math.sqrt(1+df(t))])),R=[];
  for(const [id,p,w] of T){let sc=0,hit=0;for(const t of A){if(w.has(t)){sc+=wt.get(t);hit++}else if(t.length>4&&/\d/.test(t)&&[...w].some(q=>q.length>4&&/\d/.test(q)&&(q.startsWith(t)||t.startsWith(q)))){sc+=wt.get(t)*.7;hit++}}
    if(!hit)continue;const pv=vis(p.n),pl=lit(p.n);if(v)sc+=pv===v?.5:pv?-.3:-.4;if(l&&pl)sc+=pl===l?.3:-.1;sc+=hit*.1;R.push([sc,id])}
  return R.sort((a,b)=>b[0]-a[0]).slice(0,6).map(r=>r[1])}
/* sizdə olan mal özü seçilir; şübhəli olan yalnız təklif edilir */
const find=x=>{const k=known(x);if(k)return{pid:k,tn:true,gs:''};const e=exact(x);if(e)return{pid:e,tn:false,au:true,gs:''};const g=guess(x);return g.au?{pid:g.id,tn:false,au:true,gs:''}:{pid:'',tn:false,gs:g.id}};

const D=document.createElement('div');D.className='dlg';D.id='qmD';D.setAttribute('role','dialog');D.setAttribute('aria-modal','true');D.setAttribute('aria-labelledby','qmH');
D.innerHTML=`<div class="box qmx"><h3 id="qmH" style="margin:0 0 4px">Qaiməni oxut</h3><p class="note" id="qmT" aria-live="polite" style="margin:0 0 8px"></p><div class="qmp" id="qmPr" hidden><i></i></div>
<div id="qmS" class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-start"><button type="button" class="pri" id="qmC">📷 Şəkil çək</button><button type="button" id="qmG">🖼 Şəkil və ya fayl seç</button></div>
<div id="qmR" hidden><label id="qmK" hidden>Məzənnə: <span id="qmKc"></span> neçə manatdır?<input id="qmKv" type="number" step="any" min="0" inputmode="decimal"></label><div id="qmL"></div><p id="qmZ" class="qmz"></p></div>
<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="pri" id="qmA" hidden>Siyahıya at</button><button type="button" id="qmN" hidden>Başqa qaimə</button><button type="button" id="qmX">Bağla</button></div>
<input type="file" id="qmFc" accept="image/*" capture="environment" hidden><input type="file" id="qmFg" accept="image/*,application/pdf,.pdf,.xlsx" hidden></div>`;
document.body.append(D);
const st=document.createElement('style');st.textContent=`.qmx{width:min(860px,100%);max-height:92vh;overflow:auto}.qmp{height:8px;border-radius:8px;background:var(--line);overflow:hidden;margin:8px 0 12px}.qmp i{display:block;height:100%;width:4%;background:var(--g);transition:width .4s}
.qmi{border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;display:grid;grid-template-columns:minmax(0,1fr) 84px 110px 90px 36px;gap:4px 8px;align-items:end}.qmi.bad{border-color:var(--cor)}.qmi .f{grid-column:1/-1;font-size:14px}.qmi label{font-size:12px;margin:0}.qmi input{min-height:42px;padding:0 8px}.qmi .b{font-weight:700;align-self:center;text-align:right}.qmi .pk{text-align:left;min-height:42px;white-space:normal;padding:6px 10px;line-height:1.2}.qmi .pk small{display:block;font-weight:400}.qmi .pk.t{border:1.5px solid var(--g)}.qmi .pk.g{border:1.5px dashed #c98a00}.qmi .pk.no{border:1.5px solid var(--cor)}.qmi .w{grid-column:1/-1;color:var(--cor);font-size:13px;font-weight:700}.qmi .x{min-width:0!important;padding:0!important;min-height:42px}.qmi .sx{grid-column:1/-1}.qmi .qlk{display:grid;gap:4px;order:9}.qmi .qlk button{text-align:left;white-space:normal;min-height:42px;padding:6px 10px;border:1.5px solid var(--g)}.qmi .qlk .lx{border-color:var(--line);font-weight:400}.qmi .sl{max-height:220px;overflow:auto;display:grid;gap:4px;margin-top:4px}.qmi .sl button{text-align:left;white-space:normal;min-height:42px;padding:6px 10px}.qnw{margin-top:8px}.qnw summary{cursor:pointer;min-height:42px;display:flex;align-items:center;font-weight:700}.qnw label{display:grid;gap:2px;margin-bottom:6px}.qmz{font-weight:700;margin:8px 0 0}.qmz.no{color:var(--cor)}
@media(max-width:620px){.qmi{grid-template-columns:1fr 1fr 1fr 40px}.qmi .pk{grid-column:1/-1}}`;document.head.append(st);
const load=(()=>{const c={};return f=>c[f]||(c[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='qaime/'+f+'?v='+VR;s.onload=ok;s.onerror=()=>{delete c[f];no(Error('yükləmə'))};document.head.append(s)}))})();
let my=0,wk=null,D0=null,I=[],op=-1;
const say=(t,p)=>{$('qmT').textContent=t;$('qmPr').hidden=p==null;if(p!=null)$('qmPr').firstChild.style.width=Math.max(4,Math.round(p*100))+'%'};
const ocr=(im,n)=>new Promise((ok,no)=>{if(!wk){wk=new Worker('qaime/q.js?'+VR);wk.onerror=()=>{wk=null;no(Error('oxuyan'))}}wk.onmessage=e=>{const d=e.data;if(d.pr!=null&&!d.r&&!d.err){say('Qaimə oxunur… Bağlamayın.',d.pr);return}d.err?no(Error(d.err)):ok(d.r)};wk.postMessage({id:n,im},[im.data.buffer])});
const start=()=>{my++;I=[];D0=null;op=-1;$('qmS').hidden=false;$('qmR').hidden=true;$('qmA').hidden=$('qmN').hidden=true;say('Qaiməni düz, işıqlı yerdə, bütöv çəkin. Firma PDF və ya Excel göndəribsə, onu seçin: daha dəqiqdir.')};
const shut=()=>{my++;if(wk&&$('qmS').hidden&&$('qmR').hidden){wk.terminate();wk=null}D.classList.remove('on')};
async function file(f){if(!f)return;const t=++my,live=()=>t===my&&D.classList.contains('on');$('qmS').hidden=true;$('qmR').hidden=true;$('qmA').hidden=true;$('qmN').hidden=true;say('Qaimə açılır…',.02);
  try{const nm=(f.name||'').toLowerCase();let P=[];
    if(/\.xlsx$/.test(nm)||/spreadsheetml/.test(f.type)){await load('xl.js');const r=await qXls(await f.arrayBuffer());P=[QP.rows(r.rows)]}
    else if(/\.xls$/.test(nm))throw Error('xls');
    else if(/pdf/.test(f.type)||/\.pdf$/.test(nm)){await load('pdf.js');const r=await qPdf(await f.arrayBuffer());let y=0,sk=0;const L=[];for(const g of r.pages){let a=g.L,k=1;if(g.skipped)sk++;if(g.img){const o=await ocr(g.img,t);a=o.L;k=g.w/o.w}if(!live())return;for(const c of a||[])L.push({...c,x:c.x*k,y:c.y*k+y,w:c.w*k,h:c.h*k});y+=g.h}if(sk)toast('PDF çox uzundur: '+sk+' səhifə oxunmadı');P=[QP.parse(L)]}
    else{let im;try{im=await createImageBitmap(f,{imageOrientation:'from-image'})}catch(_){im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('şəkil'));i.src=URL.createObjectURL(f)})}
      const r=await ocr(vwIm(im,im.width,im.height,3000),t);P=[QP.parse(r.L)]}
    if(!live())return;show(P[0])}
  catch(e){if(!live())return;start();say(e.message==='password'?'Bu fayl şifrəlidir. Firmadan şifrəsiz istəyin və ya şəklini çəkin.':e.message==='xls'?'Köhnə .xls faylı oxunmur. Onu Excel-də .xlsx kimi saxlayın və ya PDF, şəkil seçin.':'Bu qaimə açılmadı. Şəkli yenidən çəkin və ya başqa fayl seçin.')}}
function show(d){D0=d;I=d.items.map(x=>{const y={...x,...find(x)};if(!y.pid)y.lk=[...new Set([y.gs,...like(y)].filter(Boolean))].slice(0,6);return y});if(!I.length){start();return say('Qaimədə mal siyahısı tapılmadı. Şəkli daha yaxından, düz və aydın çəkin.')}
  if(d.cur!=='M'){$('qmK').hidden=false;$('qmKc').textContent=d.cur==='E'?'1 euro':'1 dollar';$('qmKv').value=d.rate||'';$('qmK').hidden=!!d.rate&&I.every(x=>x.cost!=null)}else $('qmK').hidden=true;
  $('qmS').hidden=true;$('qmR').hidden=false;$('qmA').hidden=$('qmN').hidden=false;draw()}
const cs=x=>x.cost==null?'':Math.round(x.cost*1e4)/1e4;
function draw(){const c=D0.cur;$('qmL').innerHTML=I.map((x,i)=>{const p=x.pid&&x$.P[x.pid],w=[!x.ok&&!x.ed?'Rəqəmlər dəqiq oxunmadı, qaimə ilə tutuşdurun':'',x.ed||!x.ok||x.cost==null?'':''].filter(Boolean).join('. ');
    return `<div class="qmi${w||!p?' bad':''}" data-i="${i}"><div class="f">${x.code?`<b>${esc(x.code)}</b> · `:''}${esc(x.n)}</div>
<button type="button" class="pk ${p?'t':(x.lk||[]).length?'g':'no'}" data-pk>${p?`${esc(pn(p))}<small>${x.tn?'✓ tanınır':x.au?'✓ sizdə var · səhvdirsə, basıb dəyişin':'✓ seçilib'}</small>`:(x.lk||[]).length?'Malı dəqiqləşdirin<small>Aşağıdan düzünü basın</small>':'Bu mal sizdə tapılmadı<small>Basın: siyahıdan seçin və ya yeni yaradın</small>'}</button>
<label>Say<input data-k="q" type="number" min="0" step="any" inputmode="decimal" value="${x.q==null?'':esc(x.q)}"></label><label>Maya, 1 əd ₼<input data-k="cost" type="number" min="0" step="any" inputmode="decimal" value="${esc(cs(x))}"></label><span class="b">${x.q>0&&x.cost!=null?m(x.q*x.cost):'—'}</span><button type="button" class="dan x" data-rm aria-label="Sətri sil">×</button>
${w?`<div class="w">${w}</div>`:''}${x.g&&!x.ed?'<small style="grid-column:1/-1">Say məbləğ ÷ qiymətlə tapılıb</small>':''}${op===i?`<div class="sx"><input type="search" data-sq autocomplete="off" placeholder="Malın adını və ya kodunu yazın" aria-label="Malı axtarın"><div class="sl"></div><details class="qnw"><summary>+ Bu mal bizdə yoxdur, yeni yarat</summary><label>Malın adı<input data-w="n" value="${esc(x.code&&!/\d/.test(x.n)?(x.n+' '+x.code).trim().toUpperCase():x.n)}"></label><label>Kateqoriya<select data-w="c">${$('nC').innerHTML}</select></label><label>Brend<input data-w="br" list="brList" value="${esc(x.code&&/^[A-Za-zА-Яа-я]{3,}$/.test(x.n)?x.n.toUpperCase():'')}"></label><label>Satış qiyməti (₼)<input data-w="p" type="number" min="0" step="any" inputmode="decimal"></label><button type="button" class="pri" data-mk>Yarat</button></details></div>`:!p?`<div class="sx qlk">${(x.lk||[]).filter(k=>x$.P[k]).length?`<small>Oxşar mallar, düzünü basın:</small>${x.lk.filter(k=>x$.P[k]).map(k=>`<button type="button" data-ch="${esc(k)}">${esc(pn(x$.P[k]))}</button>`).join('')}`:''}<button type="button" class="lx" data-ot>🔍 Başqa mal axtar və ya yeni yarat</button></div>`:''}</div>`}).join('');tot()}
function tot(){const s=I.reduce((a,x)=>a+(x.q>0&&x.cost!=null?x.q*x.cost:0),0),Z=$('qmZ'),t=D0.total,fc=D0.cur==='M'?'₼':D0.cur==='E'?'€':'$',sy=Math.round(I.reduce((a,x)=>a+(x.sum||0),0)*100)/100;let msg='Cəmi maya: '+m(s),no=false;if(D0.part){$('qmZ').textContent=msg;$('qmZ').className='qmz';return say(D0.part+' mal siyahıya düşdü. Bu '+I.length+' mal dəqiq tapılmadı: oxşarını seçin və ya yeni yaradın, lazım deyilsə, × basın.')}
  if(D0.cur==='M'&&t!=null){const ok=Math.abs(t-s)<.02;msg+=ok?' · qaimənin yekunu ilə düz gəlir ✓':' · qaimədə yekun '+t.toFixed(2)+' ₼ yazılıb, FƏRQ VAR';no=!ok}
  else if(t!=null){const ok=Math.abs(t-sy)<.02;msg+=' · qaimə '+sy.toFixed(2)+' '+fc+(ok?' ✓':', yekunda '+t.toFixed(2)+' '+fc+' yazılıb, FƏRQ VAR');no=!ok}
  else msg+=' · qaimənin yekunu oxunmadı, özünüz tutuşdurun';
  const un=I.filter(x=>!x.pid).length;say(I.length+' mal oxundu'+(un?' · '+un+' malı dəqiqləşdirmək lazımdır':'')+(D0.cur!=='M'&&D0.rate?' · qiymətlər manatla, 1 '+fc+' = '+D0.rate+' ₼':'')+'. Qaimə ilə tutuşdurun.');Z.textContent=msg;Z.className='qmz'+(no?' no':'')}
D.addEventListener('input',e=>{const r=e.target.closest('.qmi');
  if(e.target.id==='qmKv'){const v=+e.target.value;if(v>0){D0.rate=v;D0.need='';I.forEach(x=>{if(!x.ed&&x.q>0&&x.sum!=null)x.cost=Math.round(x.sum/x.q*v*1e4)/1e4});draw()}return}
  if(!r)return;const x=I[+r.dataset.i];if(e.target.dataset.k){x[e.target.dataset.k]=e.target.value===''?null:+e.target.value;x.ed=true;r.querySelector('.b').textContent=x.q>0&&x.cost!=null?m(x.q*x.cost):'—';tot();return}
  if(e.target.matches('[data-sq]')){const q=e.target.value.trim();r.querySelector('.sl').innerHTML=q?findP(q).slice(0,25).map(([i,p])=>`<button type="button" data-ch="${esc(i)}">${esc(pn(p))}</button>`).join('')||'<div class="empty">Tapılmadı</div>':''}});
const seek=i=>{op=op===i?-1:i;draw();const q=D.querySelector('[data-sq]');if(q)q.focus()};
D.addEventListener('click',e=>{const t=e.target;if(t.closest('#qmX'))return shut();if(t.closest('#qmN'))return start();if(t.closest('#qmC')){$('qmFc').value='';return $('qmFc').click()}if(t.closest('#qmG')){$('qmFg').value='';return $('qmFg').click()}
  if(t.closest('#qmA'))return put();const r=t.closest('.qmi');if(!r)return;const i=+r.dataset.i,x=I[i],c=t.closest('[data-ch]');
  if(c){x.pid=c.dataset.ch;x.tn=false;x.gs='';op=-1;return draw()}
  if(t.closest('[data-mk]')){const v=k=>r.querySelector(`[data-w="${k}"]`).value.trim(),n=v('n');if(!n)return toast('Malın adını yazın');if(Object.values(x$.P).some(p=>p&&String(p.n).toLowerCase()===n.toLowerCase()))return toast('Bu adda məhsul artıq var');if(!(+v('p')>0))return toast('Satış qiymətini yazın');
    const id=uid();save('products',id,{...(x.cost!=null?{cost:x.cost}:{}),n,c:v('c'),p:+v('p'),s:0,b:'',br:v('br'),am:'',k:'',oem:''}).then(()=>{x.pid=id;x.tn=false;x.gs='';op=-1;draw();toast('Məhsul yaradıldı')});return}
  if(t.closest('[data-rm]')){I.splice(i,1);op=-1;return I.length?draw():start()}
  if(t.closest('[data-ot]')){return seek(i)}
  if(t.closest('[data-pk]')){return seek(i)}});
D.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();shut()}});
for(const i of ['qmFc','qmFg'])$(i).addEventListener('change',e=>file(e.target.files[0]));
let busy=false;async function put(){if(busy)return;const bad=(i,t)=>{toast(t);const r=D.querySelectorAll('.qmi')[i];if(r)r.scrollIntoView({block:'center',behavior:'smooth'})};
  const Y=I.filter(x=>x.pid&&x$.P[x.pid]),R=I.filter(x=>!Y.includes(x));if(!Y.length)return bad(0,'Oxşar malı seçin və ya yeni yaradın: '+(x=>[x.n,x.code].filter(Boolean).join(' '))(I[0]));
  for(let i=0;i<I.length;i++){const x=I[i];if(!Y.includes(x))continue;if(!(x.q>0))return bad(i,'Sayını yazın: '+x.n);if(x.cost==null||x.cost<0)return bad(i,D0.need==='rate'?'Məzənnəni yazın':'Maya dəyərini yazın: '+x.n)}
  const no=D0.doc,nt=no?'Qaimə № '+no:'';if(nt&&Object.values(x$.X.purchases).some(p=>String(p.note||'').includes(nt))&&!D.dataset.sure){D.dataset.sure=1;setTimeout(()=>delete D.dataset.sure,6000);return toast('DİQQƏT: № '+no+' qaiməsi artıq qəbul olunub. Yenə də istəyirsinizsə, bir də basın.')}
  busy=true;try{const M={};for(const x of Y){const nk=ks(x);(M[x.pid]=M[x.pid]||new Set);nk.forEach(k=>M[x.pid].add(k))}
    /* firma adı başqa mala bağlı idisə, oradan çıxarılır */
    for(const [id,p] of Object.entries(x$.P)){if(!p||!Array.isArray(p.qn))continue;const o=p.qn.filter(k=>!Object.entries(M).some(([j,s])=>j!==id&&s.has(k)));if(o.length!==p.qn.length)await save('products',id,{...p,qn:o})}
    for(const id in M){const p=x$.P[id],q=new Set(p.qn||[]),n=q.size;M[id].forEach(k=>q.add(k));if(q.size!==n)await save('products',id,{...p,qn:[...q].slice(-30)})}
    for(const x of Y){const r=x$.rr.find(r=>r.pid===x.pid);if(r){const a=(+r.q||0)*(+r.cost||0)+x.q*x.cost;r.q=Math.round((+r.q+x.q)*1e3)/1e3;r.cost=Math.round(a/r.q*1e4)/1e4}else x$.rr.push({pid:x.pid,q:x.q,cost:cs(x)})}
    if(nt&&!$('rNote').value.includes(nt))$('rNote').value=[$('rNote').value.trim(),nt].filter(Boolean).join(' · ');
    rUI();if(R.length){D0.part=(D0.part||0)+Y.length;I=R;op=-1;draw();D.querySelector('.qmx').scrollTop=0;return toast(Y.length+' mal siyahıya düşdü, '+R.length+' mal qaldı')}
    const n=Y.length+(D0.part||0);shut();start();toast(n+' mal siyahıya atıldı. Təchizatçını seçin, sonra "Malı aldım" basın.')}finally{busy=false}}
const b=document.createElement('button');b.type='button';b.id='rQm';b.textContent='📄 Qaiməni oxut';b.onclick=()=>{start();D.classList.add('on')};$('rNewB').after(b);
window.qmShow=show;
})();
