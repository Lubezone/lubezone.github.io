/* Mal siyahısı satış proqramından canlı gəlir (katalog_aciq: ad, qiymət, var/yoxdur; say və maya yoxdur) */
(() => {
const U = 'https://firestore.googleapis.com/v1/projects/lubezone-4aeb1/databases/(default)/documents/', K = '?key=AIzaSyD_QzAItO-O6zAludXfAsSfINKRwwPXtKM';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nb = s => esc(s).replace(/\d{1,2}W-?\d{2}|\d+(?:[.,]\d+)?\s*(?:ML|LT|L|KQ)\b/gi, '<span style="white-space:nowrap">$&</span>');
const val = v => v.mapValue ? obj(v.mapValue.fields) : v.arrayValue ? (v.arrayValue.values || []).map(val) : Object.values(v)[0], obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
const get = async p => { const r = await fetch(U + p + K); if (!r.ok) throw r.status; return obj((await r.json()).fields); };
/* yağlar və yağ dəyişmə: 051 848 44 44; ehtiyat hissələri: 050 999 44 99 */
const wa = (t, e) => 'https://wa.me/' + (e ? '994509994499' : '994518484444') + '?text=' + encodeURIComponent(t), ZNG = '<a class="d" href="tel:+994509994499">Zəng edin: 050 999 44 99</a>', waE = t => `<a class="d d2" target="_blank" rel="noopener" href="${wa(t, 1)}">WhatsApp-da yazın</a>`;
const OIL = 'Mühərrik yağı', isF = p => /filtr|prokladka/i.test(p.c || ''), ORD = [OIL, 'Sürət qutusu yağı', 'Antifriz', 'Yağ filtri', 'Hava filtri', 'Salon filtri', 'Yanacaq filtri', 'Sürət qutusu filtri'], ord = c => { const i = ORD.indexOf(c); return i < 0 ? 99 : i; };
const vRe = /\s*\(?(\d+(?:[.,]\d+)?)\s*(ML|LT|L|KQ)\b\)?/i, lit = p => { const x = p.n.match(vRe); return x ? +x[1].replace(',', '.') / (/ml/i.test(x[2]) ? 1000 : 1) : 0; }, litT = p => String(+lit(p).toFixed(3)).replace('.', ',') + (/\d\s*KQ\b/i.test(p.n) ? ' kq' : ' L');
const norm = s => String(s || '').toLocaleUpperCase('az').replace(/[İI]/g, 'I').replace(/Ə/g, 'E').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ğ/g, 'G').replace(/Ş/g, 'S').replace(/Ç/g, 'C'), pack = s => norm(s).replace(/[^A-Z0-9]/g, '');
const qm = p => { const x = +(p && p.p); return x > 0 ? x.toLocaleString('de-DE', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace('.', ' ') + ' ₼' : ''; };
/* kartda qiymət: ən böyük həcmin (var olanın) qiyməti */
const qk = g => { const p = g.L.find(x => x.v && +x.p > 0) || g.L.find(x => +x.p > 0); return p ? `<span class="qm">${qm(p)}${g.h && g.L.length > 1 ? `<small> / ${litT(p)}</small>` : ''}</span>` : ''; };
let FL = {}, G = [], PH = {}, SP = null, B = 'yag', Q = '', C = '', R = '', N = 24;
/* hər malın (hər həcmin) öz kartı var; eyni malın təkrar yazısı bir kartdır */
function grp(L) {
  const M = new Map();
  for (const p of L) { if (!p.n || !p.c) continue; const v = !p.e && !isF(p) && vRe.test(p.n), ad = v ? p.n.replace(new RegExp(vRe, 'gi'), ' ').replace(/\s+/g, ' ').trim() : p.n, k = v ? p.c + '|' + ad.toUpperCase() + '|' + lit(p) : p.i; const g = M.get(k) || M.set(k, { ad: p.n, b0: ad, l: v ? lit(p) : 0, c: p.c, br: p.br || '', m: p.m || '', f: !p.e && isF(p), e: !!p.e, h: false, L: [] }).get(k); g.L.push(p); }
  const H = new Set(), hk = g => g.c + '|' + g.b0.toUpperCase();
  return [...M.values()].map(g => { if (g.L.length > 1) g.L = [g.L.find(p => p.v) || g.L[0]]; g.ad = g.L[0].n; g.v = g.L.some(p => p.v); if (g.v) H.add(hk(g)); g.w = norm([g.ad, g.br, g.c, g.m, g.L[0].k].join(' ')); g.z = pack(g.L.map(p => p.n + ' ' + (p.o || '')).join(' ')); return g; })
    /* bir həcmi olan mal irəlidədir; eyni malın həcmləri yan-yana, böyükdən kiçiyə: 5, 4, 1 */
    .map(g => (g.hv = H.has(hk(g)), g)).sort((a, b) => a.f - b.f || b.hv - a.hv || ord(a.c) - ord(b.c) || (a.e && b.e ? a.c.localeCompare(b.c, 'az') : 0) || a.br.localeCompare(b.br) || a.b0.localeCompare(b.b0, 'az', { numeric: true }) || b.l - a.l);
}
const pic = g => g.L.find(p => p.v && PH[p.i]) || g.L.find(p => PH[p.i]);
/* filtrlərin şəkli OEM koduna görədir: app/img/f/l.json {malın kodu: şəklin adı}; qutusuz filtr, eyni OEM kodlu bütün mallarda eyni şəkil */
let EP = {}; const EB = 'https://lubezone.github.io/app/img/eh/', FB = 'https://lubezone.github.io/app/img/f/', fsU = g => { if (pic(g)) return ''; const p = g.L.find(p => FL[p.i]); if (p) return FB + FL[p.i] + '.webp'; const e = g.e && EP.i && (EP.i[g.L[0].i] || EP.t && EP.t[g.L[0].i] || EP.c[g.L[0].kc]); return e ? EB + e + '.webp' : ''; };
const qeyd = g => `<p class="qs">${!pic(g) && fsU(g) && !/\/f\/o-|\/eh\d+[de]\.webp/.test(fsU(g)) ? 'Şəkil nümunədir. ' : ''}${g.e ? 'Hissəni OEM koduna görə yoxlayın.' : 'Məhsulun qablaşdırması fərqli zamanlarda fərqli ola bilər.'}</p>`;
const fqoy = (el, u, ad) => { const i = new Image(); i.alt = ad; i.onerror = () => { el.innerHTML = '<span>Şəkli yoxdur</span>'; }; i.src = u; el.replaceChildren(i); };
async function sekil(p) { const t = PH[p.i], key = 'sk/' + p.i + '/' + t; let c = null; try { c = await caches.open('sekil'); const h = await c.match(key); if (h) return await h.text(); } catch (e) { }
  const d = (await get('katalog/s_' + p.i)).d || ''; if (!/^data:image\/(jpeg|png|webp);base64,/.test(d)) throw 0; try { c && await c.put(key, new Response(d)); } catch (e) { } return d; }
function qoy(el, p, ad) { sekil(p).then(d => { const i = new Image(); i.alt = ad; i.src = d; el.replaceChildren(i); }, () => { el.innerHTML = '<span>Şəkli yoxdur</span>'; }); }
const io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { io.unobserve(e.target); const g = G[+e.target.dataset.g], p = pic(g), u = fsU(g); p ? qoy(e.target, p, g.ad) : u && fqoy(e.target, u, g.ad); } }, { rootMargin: '300px' });
const bol = g => g.e ? 'hisse' : 'yag', stT = v => `<span class="st${v ? '' : ' no'}">${v ? 'Var' : 'Hazırda yoxdur'}</span>`;
/* Yağ, filtr və mayelər bölməsinin menyusu */
const QN = { yaglar: 'Yağlar', filtrler: 'Filtrlər', mayeler: 'Mayelər' }, qg = g => g.f ? 'filtrler' : /yağı$/i.test(g.c) ? 'yaglar' : 'mayeler';
const menyu = v => { $('yw').classList.toggle('aq', v); $('yb').setAttribute('aria-expanded', v); };
const mrk = m => String(m || '').replace(/\([^)]*\)/g, x => x.replace(/,/g, ' ')).split(',').map(x => x.trim().replace(/ {2,}/g, ', ')).filter(Boolean); let M = ''; // avtomarka
function sec() { const L = sec0(Q); return L.length || !Q ? L : sec0(''); } // seçilən növdə tapılmasa, hamısında axtarır
function sec0(k) { const q = $('q').value.trim(), W = norm(q).split(/\s+/).filter(Boolean), z = pack(q); return G.filter(g => (q ? W.every(w => g.w.includes(w)) || (z.length > 3 && g.z.includes(z)) : true) && bol(g) === B && (!k || qg(g) === k) && (!C || g.c === C) && (!R || g.br === R) && (!M || !g.e || mrk(g.m).includes(M))); }
function ciz() {
  document.querySelectorAll('.tb [data-b]').forEach(b => b.setAttribute('aria-selected', b.dataset.b === B));
  $('hb').textContent = B === 'yag' && Q ? QN[Q] : 'Məhsullar'; document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-current', B === 'yag' && b.dataset.q === Q));
  const h = B === 'hisse', yx = h && !G.some(g => g.e); $('ax').hidden = $('say').hidden = $('gr').hidden = $('gf').hidden = yx; $('bos').hidden = !yx; $('dh').hidden = true; $('ehn').hidden = !h || yx; $('q').placeholder = h ? 'Ad, avtomarka və ya OEM kodu' : 'Ad, marka və ya OEM kodu';
  if (h && !yx) { const nv = L => { const M = {}; L.forEach(x => { if (x) M[x] = (M[x] || 0) + 1; }); return Object.keys(M).sort((a, b) => a.localeCompare(b, 'az')); }, E = G.filter(g => g.e), sel = (id, t, L, v) => { $(id).innerHTML = `<option value="">${t}</option>` + L.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join(''); };
    sel('ehm', 'Bütün markalar', nv(E.flatMap(g => mrk(g.m))), M); }
  if (yx) { $('bos').innerHTML = `<h2>Hissəni bizdən soruşun</h2><p>Əyləc, asqı, sükan, stupitsa, kəmər, şam və digər hissələrin siyahısı hazırlanır. Maşının VIN nömrəsini və ya hissənin OEM kodunu yazın, olub-olmadığını və qiymətini deyək.</p><a class="d" target="_blank" rel="noopener" href="${wa('Salam! Bu hissəni axtarıram: ', 1)}">WhatsApp-da soruşun</a>`; return; }
  let L = sec(); if (h && !$('q').value.trim() && window.ehDuz) L = ehDuz(L.map(g => (g.i = g.L[0].i, g)), g => ehPx(EP, g.i)); const S = L.slice(0, N); $('dh').hidden = L.length <= N;
  $('say').textContent = '';
  if (!L.length) { const q = $('q').value.trim(), o = h ? 'yag' : 'hisse', b = B; B = o; const c = C, r = R; C = R = ''; const n = sec().length; B = b; C = c; R = r;
    $('bos').hidden = false; $('bos').innerHTML = `<h2>Tapılmadı</h2><p>${n ? `Bu axtarışla "${o === 'yag' ? 'Yağ, filtr və mayelər' : 'Ehtiyat hissələri'}" bölməsində ${n} məhsul var.` : 'Siyahıda yoxdursa da, bizə yazın, baxıb deyək.'}</p>${n ? `<button class="d" style="border:0" data-b="${o}">Oraya keçin</button>` : h ? ZNG + waE('Salam! Bu hissəni axtarıram: ' + q) : `<a class="d" target="_blank" rel="noopener" href="${wa('Salam! Bu məhsulu axtarıram: ' + q)}">WhatsApp-da soruşun</a>`}`; }
  const kr = A => A.map(g => { const i = G.indexOf(g); return `<li><button class="k" data-k="${i}"><span class="sk" data-g="${i}">${pic(g) || fsU(g) ? '' : '<span>Şəkli yoxdur</span>'}</span>${g.e && !pic(g) && fsU(g) && !(EP.i && EP.i[g.L[0].i]) ? '<span class="tx">Təxmini şəkil</span>' : ''}<span class="ad">${nb(g.ad)}</span><span class="br">${esc([!g.e && g.c, (g.f || g.e) && g.m].filter(Boolean).join(', '))}</span>${qk(g)}${g.h ? `<span class="hc">${g.L.map(p => `<span${p.v ? '' : ' class="yx"'}>${litT(p)}</span>`).join('')}</span>` : stT(g.v)}</button></li>`; }).join('');
  /* şəkilli mallar kartdır, şəkli olmayan filtrlər altında siyahı */
  const sy = g => (g.f || g.e) && !pic(g) && !fsU(g), Y = S.filter(g => !sy(g)), F = S.filter(sy); $('gr').innerHTML = kr(Y); $('gf').innerHTML = kr(F); $('gr').hidden = !Y.length; $('gf').hidden = !F.length;
  $('gr').querySelectorAll('.sk').forEach(e => { const g = G[+e.dataset.g]; (pic(g) || fsU(g)) && io.observe(e); });
}
const yaz = () => { try { history.replaceState(history.state, '', '#' + (B === 'yag' && Q || B)); } catch (e) { } };
const oxu = () => { let b = location.hash.slice(1).split('/')[0]; if (b === 'filtr') b = 'filtrler'; if (QN[b]) { B = 'yag'; Q = b; } else if (/^(yag|hisse)$/.test(b)) { B = b; Q = ''; } };
/* mal pəncərəsi */
async function ac(g, k) {
  if (!SP) try { SP = await (await fetch('https://lubezone.github.io/app/spec.json')).json(); } catch (e) { }
  let i = k ?? Math.max(0, g.L.findIndex(p => p.v)); const D = $('dg');
  const put = () => { const p = g.L[i], n = p.n.toUpperCase(), s = SP && SP.s[Object.keys(SP.s).filter(x => n.startsWith(x + ' ')).sort((a, b) => b.length - a.length)[0]] || {}, md = SP && (SP.m || {})[p.i], r = (l, v) => v ? `<div><dt>${l}</dt><dd>${String(v).split('; ').map(esc).join('<br>')}</dd></div>` : '', a = PH[p.i] ? p : pic(g), u = a ? '' : fsU(g);
    D.innerHTML = `<div class="pn"><button class="x" aria-label="Bağla">✕</button>${a || u ? '<div class="sk"></div>' : ''}<h2 id="dgA">${nb(g.ad)}</h2>${g.e ? '' : `<p class="br">${esc(g.c)}</p>`}${a || u ? qeyd(g) : ''}${g.h ? `<div class="hc">${g.L.map((x, j) => `<button data-j="${j}" aria-pressed="${j === i}">${litT(x)}</button>`).join('')}</div>` : ''}${qm(p) ? `<p class="qb">${qm(p)}</p>` : ''}<p class="st${p.v ? '' : ' no'}">${p.v ? 'Var' : 'Hazırda yoxdur'}</p>${g.e ? ZNG + waE((qm(p) ? 'Salam! Bu hissəni almaq istəyirəm: ' : 'Salam! Bu hissənin qiymətini soruşmaq istəyirəm: ') + p.n + (qm(p) ? ' (' + qm(p) + ')' : '')) : `${p.v && qm(p) ? '<button class="d" type="button" data-at>Səbətə at</button>' : ''}<a class="d${p.v && qm(p) ? ' d2' : ''}" target="_blank" rel="noopener" href="${wa(qm(p) ? 'Salam! Bu məhsulu almaq istəyirəm: ' + p.n + ' (' + qm(p) + ')' : 'Salam! Bu məhsulun qiymətini soruşmaq istəyirəm: ' + p.n)}">${qm(p) ? 'WhatsApp-da yazın' : 'Qiyməti soruşun'}</a>`}${s.x ? `<p class="ac">${esc(s.x)}</p>` : ''}<dl>${r('Brend', g.br)}${r('Uyğun marka', p.m)}${r('Uyğun model', md)}${r('OEM kodları', p.o)}${r('Tərkibi', s.t)}${r('Yanacaq', s.f)}${r('Standart', s.st)}${r('Rəsmi icazələr', s.ap)}</dl>${g.e ? '<p class="qy">Hissənin maşınınıza uyğunluğunu OEM kodu ilə yoxlayın. Əmin deyilsinizsə, VIN kodunuzu bizə yazın.</p>' : g.f ? '<p class="qy">Filtrin maşınınıza uyğunluğunu OEM kodu ilə yoxlayın. Əmin deyilsinizsə, VIN kodunuzu bizə yazın.</p>' : s.st ? '<p class="qy">Yağ seçəndə maşınınızın kitabçasındakı tələbə baxın.</p>' : ''}</div>`;
    if (a) qoy(D.querySelector('.sk'), a, g.ad); else if (u) fqoy(D.querySelector('.sk'), u, g.ad); };
  put(); D.onclick = e => { if (e.target.closest('[data-at]')) return dispatchEvent(new CustomEvent('lz-at', { detail: g.L[i] })); const j = e.target.closest('[data-j]'); if (j) { i = +j.dataset.j; put(); D.querySelector(`[data-j="${i}"]`).focus(); } else if (e.target === D || e.target.closest('.x')) D.close(); };
  if (!D.open) { D.showModal(); D.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; history.pushState({ d: 1 }, ''); }
}
$('dg').addEventListener('close', () => { document.documentElement.style.overflow = ''; if (history.state && history.state.d) history.back(); });
addEventListener('popstate', () => { if ($('dg').open) $('dg').close(); });
addEventListener('hashchange', () => { oxu(); N = 24; ciz(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-b]'), k = e.target.closest('[data-k]');
  const qb = e.target.closest('[data-q]'), acq = $('yw').classList.contains('aq'); if (!(b && b.id === 'yb')) menyu(false);
  if (qb) { B = 'yag'; Q = qb.dataset.q; $('q').value = ''; N = 24; yaz(); ciz(); qb.blur(); $('yw').classList.add('bg'); setTimeout(() => $('yw').classList.remove('bg'), 400); } else if (b) { if (b.id === 'yb' && (e.detail === 0 || !matchMedia('(hover:hover)').matches)) menyu(!acq); B = b.dataset.b; Q = ''; C = R = M = ''; N = 24; yaz(); ciz(); } else if (k) ac(G[+k.dataset.k]); });
$('dh').onclick = () => { N += 24; ciz(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('yw').classList.contains('aq')) { menyu(false); $('yb').focus(); } });
let T; $('q').oninput = () => { clearTimeout(T); T = setTimeout(() => { C = R = M = ''; N = 24; ciz(); }, 150); };
$('ehm').onchange = e => { M = e.target.value; N = 24; ciz(); };
oxu(); document.querySelectorAll('.tb [data-b]').forEach(b => b.setAttribute('aria-selected', b.dataset.b === B));
Promise.all([get('katalog_aciq/hamisi'), get('katalog_aciq/ehtiyat').catch(() => ({})), get('katalog/sekiller').catch(() => ({})), fetch(FB + 'l.json?v=4').then(r => r.json()).catch(() => ({})), fetch(EB + 'l.json?v=11').then(r => r.json()).catch(() => ({}))]).then(([k, eh, s, f, ep]) => { FL = f || {}; EP = ep || {}; PH = s.ids || {}; G = grp([...(k.items || []), ...(eh.items || []).map(p => ({ ...(window.ehAd ? ehAd(p) : p), e: 1 }))]); ciz(); dispatchEvent(new CustomEvent('lz-mal', { detail: new Map((k.items || []).map(p => [p.i, p])) })); }, () => { $('say').textContent = 'Siyahı açılmadı. İnterneti yoxlayıb səhifəni yeniləyin.'; });
})();
