/* Barkod: USB/Bluetooth skaner və kamera. index.html-də BARKOD=false edilsə, hamısı yox olur; p.b (barkod) məlumatı qalır.
   Bir malın bir neçə barkodu ola bilər: "4100420012345, 4100420054321" */
(()=>{const x$=window.BCX;if(!x$||!BARKOD)return;const $=i=>document.getElementById(i),{esc,toast,r2,pn,avail,save,findP,add,grid,rGrid,rPick,rPkAdd,rPkClose,sPick,sPkAdd,pEdOpen,vcSay,vcStop,vcOpen,vwIm}=x$;
/* zavod etiketləri: "90915YZZE2  5" (kod, boşluq, partiya rəqəmi) → 90915YZZE2; "17220 RNA A00" → 17220RNAA00 */
const cln=v=>{v=String(v==null?'':v).replace(/[\u0000-\u001f\u00a0]/g,' ').replace(/^[\s*]+|[\s*]+$/g,'');const a=v.split(/\s{2,}/);if(a.length>1&&a[0].replace(/\s/g,'').length>=6)v=a[0];return v.replace(/\s+/g,'')};
const nm=v=>{v=String(v||'').trim().toUpperCase().replace(/\s+/g,'');return /^\d{8,14}$/.test(v)?v.replace(/^0+/,'')||v:v};
const codesB=p=>String(p&&p.b||'').split(/[\s,;]+/).filter(Boolean).map(nm);
/* EAN/UPC yoxlama rəqəmi */
const gt=v=>{if(!/^(\d{8}|\d{12,14})$/.test(v)||/^0+$/.test(v))return false;let s=0;for(let i=v.length-2,k=3;i>=0;i--,k=4-k)s+=+v[i]*k;return (10-s%10)%10===+v[v.length-1]};
const good=v=>/^\d{8}$|^\d{12,14}$/.test(v)?gt(v):/^[A-Z0-9][A-Z0-9.\-_\/+]{5,47}$/i.test(v);
const hits=v=>{const n=nm(v);return n?Object.entries(x$.P).filter(([,p])=>p&&p.b&&codesB(p).includes(n)).map(([i])=>i):[]};
const beep=ok=>{try{navigator.vibrate&&navigator.vibrate(ok?60:[60,60,60])}catch(_){}};
const at=()=>x$.curView==='rec'?'rec':x$.curView==='sale'&&x$.slMode==='new'?'sale':'';

/* ---- tapılan mal ---- */
function pick(id){const w=at();beep(true);
  if(w==='rec'){if(x$.rPkId===id){const q=$('rPkQ');q.value=r2((+q.value||0)+1);q.focus();q.select();return}
    if(x$.rPkId){rPkAdd();if(x$.rPkId)return}
    $('rq').value='';rGrid();rPick(id);return}
  if(w==='sale'){if(x$.swL){sPick(id);return}
    if(x$.sPkId){sPkAdd();if(x$.sPkId)return}
    $('q').value='';grid();add(id);const l=x$.cart.find(x=>x.id===id&&x.lit==null&&!x.um);if(l&&!(avail(id)-l.q<0))toast(l.n+' · '+l.q+' ədəd');$('q').focus()}}
function go(code){code=cln(code);const w=at();if(!w)return;
  if(!good(code)){beep(false);return toast('Bu, malın barkodu deyil')}
  const H=hits(code);
  if(w==='rec'&&!$('rNewF').hidden){if(H.length)return toast('Bu barkod artıq var: '+pn(x$.P[H[0]]));$('nB').value=code;beep(true);return}
  if(H.length===1)return pick(H[0]);
  ask(code,H)}

/* ---- tanış olmayan barkod: bir dəfə soruşulur ---- */
const D=document.createElement('div');D.className='dlg';D.id='bcD';D.setAttribute('role','dialog');D.setAttribute('aria-modal','true');D.setAttribute('aria-labelledby','bcH');
D.innerHTML=`<div class="box" style="width:min(560px,100%)"><h3 id="bcH" style="margin-top:0">Yeni barkod</h3><p class="note" id="bcT" style="margin:0 0 8px"></p>
<div id="bcA"><input id="bcQ" type="search" autocomplete="off" aria-label="Malı axtarın" placeholder="Malın adını və ya kodunu yazın" style="width:100%"><div id="bcL" class="bcl"></div></div>
<div id="bcY" hidden><p style="margin:0 0 4px">Bu barkod bu malındır?</p><b id="bcN" style="display:block;font-size:18px;margin-bottom:12px"></b><div class="row" style="gap:8px;justify-content:flex-start"><button type="button" class="pri" id="bcOk">Bəli, yadda saxla</button><button type="button" id="bcNo">Yox, başqasıdır</button></div></div>
<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" id="bcNew">+ Yeni məhsul yarat</button><button type="button" id="bcX">Bağla</button></div></div>`;
document.body.append(D);
const st=document.createElement('style');st.textContent='.bcl{max-height:min(46vh,360px);overflow:auto;margin-top:8px;display:grid;gap:4px}.bcl button{text-align:left;min-height:44px;white-space:normal;padding:8px 12px}.bcl small{display:block;opacity:.75}#v-rec>div>.bar .vcam,#v-sale .slnew>.bar .vcam{min-height:40px!important;height:auto}';document.head.append(st);
let cod='',sel=null,many=false;
const row=([i,p])=>`<button type="button" data-bci="${esc(i)}">${esc(pn(p))}<small>${esc([p.br,p.c].filter(Boolean).join(' · '))}${p.b?' · barkodu var':''}</small></button>`;
function list(){const q=$('bcQ').value.trim(),o=!q&&!many?own(cod):[];$('bcL').innerHTML=o.length?'<small style="display:block;margin:2px 0">Bu kodla tapılanlar:</small>'+o.map(row).join(''):many&&!q?hits(cod).map(i=>row([i,x$.P[i]])).join(''):q?findP(q).slice(0,30).map(row).join('')||'<div class="empty">Tapılmadı</div>':''}
/* barkodda malın öz kodu yazılıbsa, həmin mallar dərhal göstərilir (seçimi yenə sahib edir) */
const own=c=>/[A-Z]/i.test(c)||c.length<12&&!gt(c)?findP(c).sort((x,y)=>(nm(pn(y[1]).replace(/[^A-Z0-9]/gi,'')).includes(nm(c.replace(/[^A-Z0-9]/gi,''))))-(nm(pn(x[1]).replace(/[^A-Z0-9]/gi,'')).includes(nm(c.replace(/[^A-Z0-9]/gi,''))))).slice(0,8):[];
function ask(c,H){cod=c;sel=null;many=H.length>1;beep(false);$('bcH').textContent=many?'Bu barkod bir neçə maldadır':'Yeni barkod';
  $('bcT').innerHTML=many?`<b>${esc(c)}</b> — hansını istəyirsiniz?`:`<b>${esc(c)}</b> hələ tanış deyil. Hansı maldır? Bir dəfə seçin, sonra proqram özü tanıyacaq.`;
  $('bcA').hidden=false;$('bcY').hidden=true;$('bcQ').value='';$('bcNew').hidden=at()!=='rec'||many;list();D.classList.add('on');$('bcQ').focus()}
const shut=()=>{D.classList.remove('on');const e=$(at()==='rec'?'rq':'q');if(e)e.focus()};
$('bcQ').addEventListener('input',list);
D.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();shut()}else if(e.key==='Enter'&&e.target.id==='bcQ')e.preventDefault()});
D.addEventListener('click',async e=>{if(e.target===D||e.target.closest('#bcX'))return shut();
  const b=e.target.closest('[data-bci]');if(b){const i=b.dataset.bci;if(!x$.P[i])return;if(many&&hits(cod).includes(i)){shut();return pick(i)}sel=i;$('bcN').textContent=pn(x$.P[i]);$('bcA').hidden=true;$('bcY').hidden=false;$('bcT').innerHTML='<b>'+esc(cod)+'</b>';$('bcNew').hidden=true;$('bcOk').focus();return}
  if(e.target.closest('#bcNo')){sel=null;return ask(cod,hits(cod))}
  if(e.target.closest('#bcOk')){const i=sel;if(!i||!x$.P[i])return;sel=null;const o=x$.P[i];if(!codesB(o).includes(nm(cod)))await save('products',i,{...o,b:[String(o.b||'').trim(),cod].filter(Boolean).join(', ')});D.classList.remove('on');pick(i);toast('Barkod yazıldı: '+pn(x$.P[i]));return}
  if(e.target.closest('#bcNew')){D.classList.remove('on');if(x$.rPkId){rPkAdd();if(x$.rPkId)return}$('rNewF').reset();$('rAnB').hidden=true;$('rNewF').hidden=false;$('nB').value=cod;$('nN').focus()}});

/* ---- skaner: klaviatura kimi çox sürətli yazır və Enter basır. Rəqəmlər başqa xanaya düşməsin deyə xana əvvəlki halına qaytarılır ---- */
let bf='',t1=0,tl=0,el=null,ov='';
const ch=e=>{const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code||'');if(m&&!e.shiftKey)return m[1];if(e.key.charCodeAt(0)>127){const k=/^Key([A-Z])$/.exec(e.code||'');return k?k[1]:e.key}return e.key};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  const a=document.activeElement,now=e.timeStamp;
  if(e.key&&e.key.length===1){if(!bf||now-tl>80||a!==el){bf='';t1=now;el=a;ov=a&&'value' in a?a.value:''}bf+=ch(e);tl=now;return}
  if(e.key!=='Enter'&&e.key!=='Tab')return;
  const c=bf,fast=c.length>=8&&now-tl<=120&&(tl-t1)/(c.length-1)<=45,bx=el;bf='';
  if(!$('lk').hidden||(a&&a.type==='password'))return;
  const back=v=>{if(bx&&'value' in bx&&bx.tagName!=='BUTTON'){bx.value=v;bx.dispatchEvent(new Event('input',{bubbles:true}))}};
  if(fast){
    if(a&&(a.id==='sPkU'||a.id==='nB'||a.id==='bcQ'&&!good(cln(c))))return;
    if(a&&a.id==='fb'){e.preventDefault();e.stopImmediatePropagation();const o=ov.trim();{const k=cln(c);back(o&&!codesB({b:o}).includes(nm(k))?o+', '+k:o||k)};return}
    if(D.classList.contains('on')){e.preventDefault();e.stopImmediatePropagation();back(ov);if(nm(cln(c))!==nm(cod))toast('Əvvəl bu barkodu bitirin');return}
    if(document.querySelector('.dlg.on'))return;
    if(at()){e.preventDefault();e.stopImmediatePropagation();back(a&&(a.id==='q'||a.id==='rq')?'':ov);go(c);return}
    return}
  /* əllə yazılan barkod */
  if(e.key==='Enter'&&a&&(a.id==='q'&&at()==='sale'||a.id==='rq'&&at()==='rec')){const v=a.value.trim(),H=hits(v);
    if(H.length||/^\d{12,13}$/.test(v)&&gt(v)&&!findP(v).length){e.preventDefault();e.stopImmediatePropagation();a.value='';a.dispatchEvent(new Event('input',{bubbles:true}));go(v)}}
},true);

/* skan edilən axırıncı mal hələ yuxarıdakı çərçivədədirsə, qəbul onsuz bağlanmasın */
document.addEventListener('submit',e=>{if(e.target.id==='rf'&&x$.rPkId){e.preventDefault();e.stopImmediatePropagation();const n=pn(x$.P[x$.rPkId]);rPkAdd();if(!x$.rPkId)toast(n+' siyahıya əlavə olundu. Məbləğə baxın və düyməni bir də basın.');return}
  /* bir barkod iki malda olmasın */
  const nf=e.target.id==='rNewF',f=nf?$('nB'):e.target.id==='pf'?$('fb'):null;if(!f||!f.value.trim())return;
  for(const c of f.value.split(/[\s,;]+/).filter(Boolean)){const x=hits(c).find(i=>nf||i!==x$.editId);if(x){e.preventDefault();e.stopImmediatePropagation();f.focus();toast('Bu barkod artıq bu maldadır: '+pn(x$.P[x]));return}}},true);

/* ---- kamera ---- */
const ic='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6v12M8 6v12M11 6v12M15 6v12M17.5 6v12M20 6v12"/></svg>';
for(const q of ['rq','q']){const b=document.createElement('button');b.type='button';b.className='vcam';b.id=q+'Bc';b.title='Barkodu kamera ilə oxu';b.setAttribute('aria-label',b.title);b.innerHTML=ic;b.onclick=()=>vcOpen('bc');$(q).after(b)}
let zx=null;const zxL=()=>zx||(zx=new Promise((ok,no)=>{const s=document.createElement('script');s.src='bar/zx.js?v=1';s.onload=()=>window.barRead?ok():no(Error('zx'));s.onerror=()=>{zx=null;no(Error('zx'))};document.head.append(s)}));
/* kadrın ortası tam keyfiyyətlə: kiçik barkodlar üçün */
const mc=document.createElement('canvas'),mid=v=>{const w=v.videoWidth,h=v.videoHeight,a=Math.round(w*.6),b=Math.round(h*.6);mc.width=a;mc.height=b;const x=mc.getContext('2d',{willReadFrequently:true});x.drawImage(v,(w-a)/2,(h-b)/2,a,b,0,0,a,b);return x.getImageData(0,0,a,b)};
/* telefonun öz oxuyucusu (Android Chrome): bulanıq kadrda daha güclüdür; yoxdursa, zx.js */
let bd=null,bdT=0;const nat=async src=>{if(!bdT){bdT=1;try{if('BarcodeDetector' in window){const f=await BarcodeDetector.getSupportedFormats(),w=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','data_matrix'].filter(x=>f.includes(x));if(w.length)bd=new BarcodeDetector({formats:w})}}catch(_){bd=null}}if(!bd)return[];try{return(await bd.detect(src)).map(x=>x.rawValue)}catch(_){return[]}};
const cv=im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').putImageData(im,0,0);return c};
/* zəif şəkil üçün: kontrastı artırır */
const cst=im=>{const d=im.data,h=new Uint32Array(256);for(let i=0;i<d.length;i+=16)h[d[i+1]]++;let n=d.length/16,a=0,b=255,c=0;for(;a<255;a++){c+=h[a];if(c>n*.03)break}c=0;for(;b>0;b--){c+=h[b];if(c>n*.03)break}const k=255/Math.max(20,b-a),o=new ImageData(im.width,im.height);for(let i=0;i<d.length;i+=4){const v=((d[i]+2*d[i+1]+d[i+2])/4-a)*k;o.data[i]=o.data[i+1]=o.data[i+2]=v;o.data[i+3]=255}return o};
const best=L=>{L=L.map(cln);return L.find(gt)||L.find(good)||''};
const done=c=>{vcStop();go(c)};
const tip='Kameranı malın barkoduna tutun. Düymə basmaq lazım deyil, özü oxuyacaq.';
window.bcLoop=async()=>{const my=++x$.vcR,v=$('vcV'),live=()=>my===x$.vcR&&x$.vcS;let er=0,pr='',k=0;vcSay('Oxuyan hazırlanır…');
  await nat(mc);let z=true;try{await zxL()}catch(_){z=false;if(!bd){if(live())vcSay('Oxuyan yüklənmədi. İnterneti yoxlayın və ya barkodun rəqəmlərini axtarışa yazın.');return}}
  if(!live())return;vcSay(tip);const t0=Date.now();let hn=0;
  while(live()){if(v.readyState>=2)try{let c=best(await nat(v));if(!c&&z){const j=k++%4,im=j%2?mid(v):vwIm(v,v.videoWidth,v.videoHeight,1280);c=best(await barRead(j>1?cst(im):im))}if(!live())return;if(!c&&!hn&&Date.now()-t0>9000){hn=1;vcSay('Oxunmur? Bir az uzaqlaşdırın (15–20 sm), işığa tutun. Alınmasa, aşağıdan şəkil çəkin: daha dəqiq oxuyur.')}er=0;if(c){if(c===pr)return done(c);pr=c}}catch(_){if(++er>5){if(live())vcSay('Oxumaq alınmadı. Barkodun rəqəmlərini axtarışa yazın.');return}}
    await new Promise(r=>setTimeout(r,pr?20:90))}};
window.bcFile=async im=>{vcSay('Şəkil oxunur…');let c=best(await nat(im));if(!c){await zxL();for(const x of [1600,1000,2600,700]){const a=vwIm(im,im.width,im.height,x);c=best(await barRead(a))||best(await barRead(cst(a)));if(c)break}}
  /* hissə-hissə: barkod şəkildə kiçikdirsə */if(!c)for(const f of [.5,.34]){const w=im.width*f,h=im.height*f;for(let y=0;!c&&y<=im.height-h+1;y+=h/2)for(let x=0;!c&&x<=im.width-w+1;x+=w/2){const k=Math.min(1,1300/Math.max(w,h));mc.width=w*k;mc.height=h*k;const g=mc.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,w,h,0,0,mc.width,mc.height);c=best(await barRead(g.getImageData(0,0,mc.width,mc.height)))}if(c)break}if(c){done(c);return}vcSay('Bu şəkildə barkod tapılmadı. Yaxından və aydın çəkin.')};
})();
