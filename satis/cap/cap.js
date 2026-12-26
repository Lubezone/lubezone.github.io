/* Çap (Xprinter XP-350B, USB, 203 dpi, kağız 20–82 mm): satış/servis kağızı və mal etiketi.
   Brauzerin öz çap pəncərəsi işlədilir. index.html-də CAP=false edilsə, hamısı yox olur. */
(()=>{const x$=window.BCX;if(!x$||!CAP)return;
const wv=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform();if(wv||!window.print||!matchMedia('(any-pointer:fine)').matches)return;/* printer kabelledir: yalnız kompüterdə */
document.documentElement.classList.add('capok');
const $=i=>document.getElementById(i),{esc,toast,pn,m,save}=x$;
const g=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},s=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---- Code 128 (rəqəmlər C dəsti ilə, qısa çıxsın) ---- */
const T='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
function c128(t){const o=[];let i=0,c=/^\d{4}|^\d\d$/.test(t);o.push(c?105:104);
  while(i<t.length){const n=/^\d*/.exec(t.slice(i))[0].length;
    if(c){if(n>=2){o.push(+t.substr(i,2));i+=2}else{o.push(100);c=false}}
    else if(n>=4&&n%2===0){o.push(99);c=true}else{o.push(t.charCodeAt(i)-32);i++}}
  let k=o[0];for(let j=1;j<o.length;j++)k+=j*o[j];o.push(k%103,106);return o.map(x=>T[x]).join('')}
const DOT=25.4/203.2;/* 1 nöqtə = 0,125 mm */
/* zolaqlar tam nöqtəyə düşür. Sığmırsa null */
function bars(t,wmm,hmm){if(!/^[\x20-\x7e]+$/.test(t))return null;const w=c128(t),n=[...w].reduce((a,x)=>a+ +x,0);let d=Math.min(3,Math.floor(wmm/(n+20)/DOT));if(d<1)return null;
  let x=0,r='';[...w].forEach((c,i)=>{if(i%2===0)r+=`<rect x="${x}" y="0" width="${c}" height="10"/>`;x+=+c});
  return{thin:d<2,svg:`<svg class="bc" viewBox="0 0 ${n} 10" preserveAspectRatio="none" shape-rendering="crispEdges" style="width:${n*d*DOT}mm;height:${hmm}mm">${r}</svg>`}}

/* ---- çap: ayrıca çərçivədə, proqramın öz səhifəsinə dəymir ---- */
let fr=null;
function frame(html,css,host){const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.tabIndex=-1;if(!host)f.style.cssText='position:fixed;left:-9999px;top:0;width:80mm;height:200mm;border:0;visibility:hidden';(host||document.body).append(f);
  const d=f.contentDocument;d.open();d.write('<!doctype html><html lang="az"><head><meta charset="utf-8"><title>Lubezone</title><style>*{box-sizing:border-box;margin:0;padding:0}html,body{background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif}'+css+'</style></head><body>'+html+'</body></html>');d.close();return f}
function go(f){if(fr&&fr!==f)fr.remove();fr=f;const w=f.contentWindow,a=document.activeElement;setTimeout(()=>{try{w.focus();w.print()}catch(e){toast('Çap pəncərəsi açılmadı')}window.focus();try{a&&a.focus&&a.focus()}catch(e){}},60)}

/* ---- satış / servis kağızı ---- */
/* Sürücüdə kağız 80 × 40-dır (uzun səhifəni Chrome yan çevirib kiçildir). Bütün çek yığcam formada BİR kağıza yazılır: yazı 13-dən 9,5 px-ə qədər kiçilir.
   Yenə sığmasa, bir neçə kağıza bölünür; kağız aşağıdan çıxdığı üçün sondan çap olunur ki, başlıq yuxarıda qalsın. */
const PW=80,PH=40,CSS=`@page{size:${PW}mm ${PH}mm;margin:0}body{width:${PW}mm;line-height:1.22}section{width:${PW}mm;height:${PH}mm;padding:1.2mm 3.5mm 1mm;overflow:hidden;break-after:page;break-inside:avoid}section:last-child{break-after:auto}
section>*{overflow-wrap:anywhere}.h{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #000;padding-bottom:.4mm;margin-bottom:.5mm}.h b{font-size:1.65em;font-weight:900;letter-spacing:.03em;line-height:1}.h span{text-align:right;font-weight:700;line-height:1.1}.h small{display:block;font-weight:400;font-size:.92em}
.i span{white-space:nowrap;margin-right:2.2mm;display:inline-block}.r{display:flex;justify-content:space-between;gap:2mm}.r span{min-width:0}.r small{font-size:.92em;white-space:nowrap;margin-left:1.5mm}.r>b{white-space:nowrap}.f{border-top:1px solid #000;margin-top:.5mm;padding-top:.3mm;align-items:baseline}.f big{font-size:1.5em;font-weight:900;white-space:nowrap;line-height:1.1}.f i{font-style:normal;white-space:nowrap;display:inline-block;margin-right:2mm}.n,.t{text-align:center}.n b{font-size:1.15em}`;
function parts(){const R=$('rc'),q=(e,s)=>{const x=e.querySelector(s);return x?x.textContent.trim():''},E=[],ad=(k,h)=>E.push(`<div class="${k}">${h}</div>`),H=R.querySelector('.rch');if(!H)return null;
  const dt=H.lastElementChild.textContent.trim().replace(/^(\d{4})-(\d\d)-(\d\d) (\d\d:\d\d).*$/,'$3.$2.$1 $4');ad('h',`<b>LUBEZONE</b><span>${esc(q(H,'.ty'))}<small>${esc(dt)}</small></span>`);
  const I=[...R.querySelectorAll('.rci>*')];let t='';for(let i=0;i+1<I.length;i+=2){const l=I[i].textContent.trim(),v=I[i+1].textContent.trim();t+=`<span>${/^(Nömrə|Maşın|Qaimə adı|Müştəri|Telefon)$/.test(l)?'':esc(l)+': '}<b>${esc(v)}</b></span> `}if(t)ad('i',t);
  R.querySelectorAll('.rct tr').forEach(r=>{const c=r.cells;if(c.length<2)return;const s=[...c[0].querySelectorAll('small')].map(x=>x.textContent.trim()).join(' '),n=[...c[0].childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join(' ').trim();ad('r',`<span>${esc(n)}${s?`<small>${esc(s)}</small>`:''}</span><b>${esc(c[1].textContent.trim())}</b>`)});
  let f='',tt='';const D=[...R.querySelectorAll('.rcs>div')],V=D.map(d=>[...d.children].map(x=>x.textContent.trim())),dm=V.some(v=>v[0]!=='Cəm'&&v[0]!=='Ödəniş'&&v[0]!=='CƏMİ');
  V.forEach(v=>{if(v[0]==='CƏMİ')tt=v[1];else if(v[0]!=='Cəm'||dm)f+=v[0]==='Ödəniş'?`<i><b>${esc(v[1])}</b></i> `:`<i>${esc(v[0])} ${esc(v[1])}</i> `});ad('r f',`<span>${f}</span><big>CƏMİ ${esc(tt)}</big>`);
  const N=R.querySelector('.rcn');if(N)ad('n',`Növbəti yağ dəyişmə: <b>${esc(q(N,'b'))}</b>`);ad('t','Təşəkkür edirik! Yenə gözləyirik.');return E}
function rcPrint(){const E=parts();if(!E)return;const f=frame('<section>'+E.join('')+'</section>',CSS),d=f.contentDocument,B=d.body,s0=B.firstChild,ok=s=>s.scrollHeight<=s.clientHeight;
  let z=13;const fit=()=>{for(z=13;z>=9.5;z-=.25){B.style.fontSize=z+'px';if(ok(s0))return true}return false};
  if(!fit()){const t=s0.querySelector('.t');t.remove();if(!fit()){s0.append(t);B.style.fontSize='11px';const L=[...s0.children];B.innerHTML='';let s;const nw=()=>{s=d.createElement('section');B.append(s)};nw();
    for(const b of L.reverse()){s.prepend(b);if(!ok(s)&&s.children.length>1){nw();s.prepend(b)}}s.style.cssText='display:flex;flex-direction:column;justify-content:flex-end'}}
  go(f)}
{const b=document.createElement('button');b.type='button';b.className='pri';b.id='capRc';b.textContent='Çap et';$('dlgB').prepend(b);b.onclick=rcPrint}

/* ---- mal etiketi ---- */
const SZ=['80x40','80x50','75x50','75x40','70x50','70x40','60x40','58x40','58x30','50x30','40x30'];
const gt=v=>{if(!/^(\d{8}|\d{12,14})$/.test(v)||/^0+$/.test(v))return false;let a=0;for(let i=v.length-2,k=3;i>=0;i--,k=4-k)a+=+v[i]*k;return(10-a%10)%10===+v[v.length-1]};
const codes=p=>String(p&&p.b||'').split(/[\s,;]+/).filter(Boolean);
const code=p=>{const L=codes(p);return L.find(gt)||L[0]||''};
/* mağazanın öz barkodu: 29 ilə başlayır (GS1-də mağaza daxili kodlar üçün ayrılıb), başqa malla üst-üstə düşmür */
function newCode(){const A=new Set(Object.values(x$.P).flatMap(codes));for(;;){let v='29';const r=crypto.getRandomValues(new Uint8Array(10));r.forEach(b=>v+=b%10);let a=0;for(let i=0;i<12;i++)a+=+v[i]*(i%2?3:1);v+=(10-a%10)%10;if(!A.has(v))return v}}
const D=document.createElement('div');D.className='dlg';D.id='capD';D.setAttribute('role','dialog');D.setAttribute('aria-modal','true');D.setAttribute('aria-labelledby','capH');
D.innerHTML=`<div class="box" style="width:min(520px,100%)"><h3 id="capH" style="margin-top:0">Mal etiketi</h3><div id="capV"></div><p class="note" id="capN" style="margin:8px 0 0"></p>
<button type="button" id="capB" style="margin-top:8px">Bu mala barkod yarat</button>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><label style="margin:0">Etiketin ölçüsü (eni × hündürlüyü)<select id="capS">${SZ.map(z=>`<option value="${z}">${z.replace('x',' × ')} mm</option>`).join('')}<option value="x">Başqa ölçü</option></select></label><label style="margin:0">Neçə ədəd<input id="capC" type="number" min="1" max="200" step="1" inputmode="numeric" value="1"></label></div>
<div id="capX" hidden style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><label style="margin:0">Eni, mm<input id="capW" type="number" min="30" max="82" inputmode="numeric"></label><label style="margin:0">Hündürlüyü, mm<input id="capHh" type="number" min="20" max="150" inputmode="numeric"></label></div>
<label style="display:flex;gap:8px;align-items:center;margin:10px 0 0"><input type="checkbox" id="capP" style="width:20px;height:20px;min-height:0"> Qiymət yazılsın</label>
<div class="row" style="gap:8px;margin-top:14px"><button type="button" id="capZ">Bağla</button><button type="button" class="pri" id="capG">Çap et</button></div></div>`;
document.body.append(D);
const st=document.createElement('style');st.textContent='#capV{background:#8883;border-radius:10px;padding:12px;display:grid;place-items:center;overflow:hidden}#capV>div{overflow:hidden;background:#fff;border-radius:4px}#capV iframe{border:0;transform-origin:0 0;pointer-events:none;display:block}#capX[hidden]{display:none!important}';document.head.append(st);
let id=null;
const size=()=>{const v=$('capS').value;if(v!=='x')return v.split('x').map(Number);const w=+$('capW').value,h=+$('capHh').value;return w>=30&&w<=82&&h>=20&&h<=150?[w,h]:null};
function label(p,w,h,pr){const c=code(p),bh=Math.max(6,Math.min(16,h*.3)),b=c?bars(c,w-(w>=70?6:4),bh):null;
  return{c,b,html:`<section><div class="n"><b>${esc(pn(p))}</b></div>${pr?`<div class="p">${esc(m(p.p))}</div>`:''}${b?`<div class="k">${b.svg}<i>${esc(c)}</i></div>`:''}</section>`,
  css:`@page{size:${w}mm ${h}mm;margin:0}body{width:${w}mm}section{width:${w}mm;height:${h}mm;padding:1.5mm ${w>=70?3:2}mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;break-after:page;break-inside:avoid}section:last-child{break-after:auto}.n{flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}.n b{line-height:1.12;overflow-wrap:anywhere;max-width:100%}.p{font-weight:900;font-size:${Math.max(4.5,Math.min(9,h*.17))}mm;line-height:1.1;white-space:nowrap}.k{line-height:1}.bc{display:block;margin:.8mm auto .4mm}.k i{font:700 ${h<35?2.4:3}mm Arial,sans-serif;letter-spacing:.06em}`}}
/* ad ən iri yazı ilə, amma tam sığsın */
function fit(f){f.contentDocument.querySelectorAll('.n').forEach(n=>{const b=n.firstChild;for(let z=26;z>=7;z-=.5){b.style.fontSize=z+'px';if(b.offsetHeight<=n.clientHeight&&b.scrollWidth<=n.clientWidth)break}})}
function view(){const p=x$.P[id],z=size();$('capV').innerHTML='';$('capX').hidden=$('capS').value!=='x';if(!p)return;const c=code(p);$('capB').hidden=!!c;$('capG').disabled=!z;
  if(!z){$('capN').textContent='Eni 30–82 mm, hündürlüyü 20–150 mm arasında yazın.';return}
  const [w,h]=z,L=label(p,w,h,$('capP').checked),o=document.createElement('div');$('capV').append(o);const f=frame(L.html,L.css,o),px=96/25.4,k=Math.min(1.5,($('capV').clientWidth-24)/(w*px));
  f.style.width=w+'mm';f.style.height=h+'mm';f.style.transform=`scale(${k})`;o.style.width=w*px*k+'px';o.style.height=h*px*k+'px';fit(f);
  $('capN').textContent=!c?'Bu malın barkodu yoxdur. Yaratsanız, satışda skanerlə oxudula bilər.':!L.b?'Barkod bu ölçüyə sığmır, etiketdə olmayacaq.':L.b.thin?'Barkod bu ölçüdə çox sıx çıxır, oxunmaya bilər. Daha enli etiket seçin.':'Görünən kimi çap olunacaq.'}
function open(i){id=i;const v=g('capL','80x40');if(SZ.includes(v))$('capS').value=v;else{$('capS').value='x';[$('capW').value,$('capHh').value]=v.split('x')}$('capP').checked=g('capQ','1')==='1';$('capC').value=1;D.classList.add('on');view();$('capG').focus()}
const keep=()=>{const z=size();if(z)s('capL',z.join('x'));s('capQ',$('capP').checked?'1':'0');view()};
for(const i of ['capS','capP'])$(i).onchange=()=>{if(i==='capS'&&$('capS').value==='x'&&!$('capW').value){[$('capW').value,$('capHh').value]=g('capL','80x40').split('x')}keep()};
for(const i of ['capW','capHh'])$(i).oninput=keep;
$('capZ').onclick=()=>D.classList.remove('on');D.addEventListener('keydown',e=>{if(e.key==='Escape')D.classList.remove('on')});D.addEventListener('click',e=>{if(e.target===D)D.classList.remove('on')});
let bz=false;$('capB').onclick=async()=>{const i=id,p=x$.P[i];if(bz||!p||code(p))return;bz=true;try{const c=newCode();await save('products',i,{...p,b:c});toast('Barkod yazıldı')}finally{bz=false;if(id===i)view()}};
$('capG').onclick=()=>{const p=x$.P[id],z=size();if(!p||!z)return;const n=Math.floor(+$('capC').value);if(!(n>=1&&n<=200)){toast('Sayı 1–200 arasında yazın');return $('capC').focus()}
  const L=label(p,z[0],z[1],$('capP').checked),f=frame(L.html.repeat(n),L.css);f.style.width=z[0]+'mm';f.style.height=z[1]+'mm';fit(f);go(f)};
/* qaimədən birbaşa çek */document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-capr]');if(!b)return;e.preventDefault();e.stopPropagation();const q=x$.S[b.dataset.capr];if(!q)return;x$.showRc(q);rcPrint()},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cap]');if(!b)return;e.preventDefault();e.stopPropagation();open(b.dataset.cap)},true);
})();
