/* Hesab (telefon + SMS kodu), səbət və sifariş. Firebase yalnız lazım olanda yüklənir */
const CFG = { apiKey: 'AIzaSyD_QzAItO-O6zAludXfAsSfINKRwwPXtKM', authDomain: 'lubezone-4aeb1.firebaseapp.com', projectId: 'lubezone-4aeb1', messagingSenderId: '337262683354', appId: '1:337262683354:web:6dd8f051a5a3b2426d71e3' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ls = { g: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, s: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };
const mn = x => (+x || 0).toLocaleString('de-DE', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace('.', ' ') + ' ₼', wa = t => 'https://wa.me/994518484444?text=' + encodeURIComponent(t);
const normPh = v => { let d = String(v).replace(/\D/g, ''); if (d.startsWith('994')) d = d.slice(3); if (d.startsWith('0')) d = d.slice(1); return /^(10|50|51|55|60|70|77|99)\d{7}$/.test(d) ? '+994' + d : ''; }, nice = p => String(p).replace(/^\+994(\d{2})(\d{3})(\d{2})(\d{2})$/, '0$1 $2 $3 $4');
const ST = { yeni: 'Göndərildi, zəng gözləyin', ok: 'Qəbul olundu', hazir: 'Hazırdır, gəlib götürə bilərsiniz', bitdi: 'Təhvil verildi', redd: 'Ləğv olundu', legv: 'Siz ləğv etdiniz' };

let api = null, U = null, ME = null, after = null, cur = '', ph = '', conf = null, wT = 0;
let S = []; try { S = JSON.parse(ls.g('lzSebet') || '[]').filter(x => x && x.i && x.q > 0); } catch (e) { }

async function fbApi() {
  const B = 'https://www.gstatic.com/firebasejs/11.0.2/', [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore'].map(x => import(B + 'firebase-' + x + '.js')));
  const app = initializeApp(CFG, 'sayt'), au = A.getAuth(app), db = F.getFirestore(app), d = (...p) => F.doc(db, ...p); au.languageCode = 'az'; let rc = null;
  return {
    onUser: cb => A.onAuthStateChanged(au, u => cb(u && u.phoneNumber ? { uid: u.uid, ph: u.phoneNumber } : null)),
    async kod(p) { if (!rc) rc = new A.RecaptchaVerifier(au, 'hsRc', { size: 'invisible' }); try { return await A.signInWithPhoneNumber(au, p, rc); } catch (e) { try { rc.clear(); } catch (x) { } rc = null; const o = document.getElementById('hsRc'); if (o) o.replaceWith(Object.assign(document.createElement('div'), { id: 'hsRc' })); throw e; } },
    async me(uid) { const x = await F.getDoc(d('musteri', uid)); return x.exists() ? x.data() : null; },
    async meYaz(u, ad, var_) { if (var_) await F.updateDoc(d('musteri', u.uid), { ad }); else await F.setDoc(d('musteri', u.uid), { ph: u.ph, email: '', ad, st: 'tesdiq', t: Date.now(), pl: [] }); },
    async sebet(uid) { const x = await F.getDoc(d('sebet', uid)); return x.exists() ? x.data().L || [] : []; },
    async sebetYaz(uid, L) { await F.setDoc(d('sebet', uid), { L, t: Date.now() }); },
    async sifaris(o) { const id = (await F.addDoc(F.collection(db, 'sifaris'), o)).id; fetch('https://script.google.com/macros/s/AKfycbySUHkih-kw8ORXdLa7mXv8R1PzuJVhaU4WWcKmp4-Ovznh_Doi2k_sIeZq0X7rFFyamw/exec?t=' + Date.now(), { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(() => { }); return id; }, // dükana bildiriş dərhal getsin
    async sifarisler(uid) { return (await F.getDocs(F.query(F.collection(db, 'sifaris'), F.where('uid', '==', uid)))).docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => b.t - a.t).slice(0, 20); },
    izle: (uid, cb) => F.onSnapshot(F.query(F.collection(db, 'sifaris'), F.where('uid', '==', uid)), s => { if (!s.metadata.fromCache) cb(s.docs.map(x => ({ id: x.id, ...x.data() }))); }, () => { }),
    async legv(id) { await F.updateDoc(d('sifaris', id), { st: 'legv' }); },
    cix: () => A.signOut(au)
  };
}
const ERR = { 'auth/invalid-phone-number': 'Nömrə düzgün deyil. Məsələn: 50 123 45 67', 'auth/too-many-requests': 'Çox cəhd edildi. Bir az sonra yenidən yoxlayın.', 'auth/invalid-verification-code': 'Kod düzgün deyil. SMS-dəki 6 rəqəmi yazın.', 'auth/code-expired': 'Kodun vaxtı bitib. Yenisini istəyin.', 'auth/network-request-failed': 'İnternet yoxdur. Yoxlayıb yenidən cəhd edin.', 'permission-denied': 'Hesabınız bağlıdır. Dükana zəng edin: 051 848 44 44' };
const errT = e => ERR[e && e.code] || (/billing|operation-not-allowed|quota|region|-39/.test(e && e.code || '') ? 'SMS hazırda göndərilmir. Bizə WhatsApp-da yazın və ya zəng edin: 051 848 44 44' : 'Alınmadı. Bir az sonra yenidən cəhd edin.');
let apP = null; const apiGet = () => apP || (apP = (window.LZ_API ? Promise.resolve(window.LZ_API) : fbApi()).then(a => new Promise(ok => { api = a; let ilk = true; a.onUser(async u => { await girdi(u); if (ilk) { ilk = false; ok(a); } }); })).catch(e => { apP = null; throw e; }));

async function girdi(u) {
  if ((u && u.uid) === (U && U.uid) && (U || !u)) { if (!u) { U = ME = null; ls.s('lzGiris', null); izle(); } return bas(); }
  U = u; ME = null; ls.s('lzGiris', u ? '1' : null);
  if (u) { try { ME = await api.me(u.uid); } catch (e) { }
    /* başqa cihazdakı səbətlə birləşir: eyni malda çox olan say qalır */
    try { const K = await api.sebet(u.uid), n = S.length; for (const x of K) { const y = S.find(z => z.i === x.i); y ? y.q = Math.max(y.q, x.q) : S.push(x); } if (S.length || K.length) saxla(n > 0); } catch (e) { } }
  bas(); if (cur) ciz(cur); izle();
}
let sT = 0; function saxla(yaz = true) { ls.s('lzSebet', JSON.stringify(S)); bas(); if (yaz && U && api) { clearTimeout(sT); const u = U.uid; sT = setTimeout(() => api.sebetYaz(u, S.map(({ i, n, p, q }) => ({ i, n, p, q }))).catch(() => { }), 600); } }
const cem = () => S.reduce((a, x) => a + x.p * x.q, 0), say = () => S.reduce((a, x) => a + x.q, 0);

/* başlıqdakı düymələr */
const sv = p => `<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
document.head.insertAdjacentHTML('beforeend', `<style>
.hb{display:flex;gap:4px;margin:0 -8px 0 -8px}.hb button,.hb a{position:relative;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:10px;background:none;color:var(--g);cursor:pointer}.hb :is(button,a):hover{background:#dbe7e2}.hb :focus-visible,#hs :focus-visible{outline:3px solid var(--y);outline-offset:2px}
.hb i{position:absolute;top:1px;right:0;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:var(--y);color:#1d1600;font:800 13px/20px Archivo,sans-serif;text-align:center}.hb .z{display:none}.hb .on::after{content:"";position:absolute;right:8px;bottom:8px;width:9px;height:9px;border-radius:50%;background:#12a05c;border:2px solid var(--ag)}
@media(max-width:759px){.bas .tl{display:none}.hb .z{display:grid}}
#hs{border:0;padding:0;border-radius:16px;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);color:var(--ink);background:#fff}#hs::backdrop{background:#002f28b8}#hs>div{padding:20px}
#hs .x{float:right;width:46px;height:46px;margin:-6px -6px 0 8px;border:0;border-radius:50%;background:var(--ag);font-size:20px;cursor:pointer}#hs h2{font-size:26px;line-height:1.15;margin:4px 0 8px}#hs p{color:var(--mut);margin:0 0 14px}#hs label{display:block;font-weight:700;margin:14px 0 6px}
#hs input,#hs textarea{width:100%;min-height:54px;border:2px solid #00463c66;border-radius:10px;padding:0 14px;font:600 19px Archivo,sans-serif;color:inherit;background:#fff}#hs textarea{padding:12px 14px;font-size:17px;font-weight:500;resize:vertical}#hs .tn{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px}#hs .tn b{font-size:19px}#hs .kd{letter-spacing:.35em;text-align:center;font-size:26px}
#hs .d{width:100%;border:0;margin-top:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:10px;font:700 17px Archivo,sans-serif;background:var(--y);color:#1d1600;text-decoration:none}#hs .d:disabled{opacity:.55}#hs .d.a{background:none;border:2px solid var(--g);color:var(--g)}
#hs .er{color:#b3261e;font-weight:600;margin:10px 0 0}#hs .lk{border:0;background:none;padding:12px 0;color:var(--g2);font:600 16px Archivo,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#hs ul{list-style:none;margin:8px 0 0;padding:0}#hs li{display:grid;grid-template-columns:1fr auto;gap:8px 12px;padding:14px 0;border-top:1px solid #dfe8e4}#hs li b{line-height:1.3;overflow-wrap:anywhere}#hs li small{grid-column:1/-1;font-size:15px;color:var(--mut)}#hs li strong{white-space:nowrap;color:var(--g)}
#hs .sy{display:flex;align-items:center;gap:4px}#hs .sy button{width:44px;height:44px;border:2px solid #00463c40;border-radius:9px;background:none;color:var(--g);font:700 22px/1 Archivo,sans-serif;cursor:pointer}#hs .sy span{min-width:36px;text-align:center;font-weight:700}#hs .sl{border:0;background:none;color:#b3261e;font:600 15px Archivo,sans-serif;min-height:44px;cursor:pointer;justify-self:end}
#hs .cm{display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid var(--g);padding-top:14px;font-weight:700;font-size:18px}#hs .cm b{font-size:26px;color:var(--g)}
#hsT{width:max-content;max-width:calc(100vw - 32px);position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9;display:flex;gap:14px;align-items:center;max-width:calc(100vw - 32px);padding:12px 18px;border-radius:12px;background:#002f28;color:#fff;font-weight:600;box-shadow:0 8px 24px #0004}#hsT button{border:0;background:none;color:var(--y);font:700 16px Archivo,sans-serif;white-space:nowrap;cursor:pointer;min-height:32px}
</style>`);
const en = document.querySelector('.bas .en'); en.querySelector('.tl').insertAdjacentHTML('afterend', `<div class="hb"><a class="z" href="tel:+994518484444" aria-label="Zəng edin">${sv('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>')}</a><button type="button" id="hbH" aria-label="Hesabım">${sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}</button><button type="button" id="hbS" aria-label="Səbət">${sv('<path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>')}<i hidden></i></button></div>`);
document.body.insertAdjacentHTML('beforeend', '<dialog id="hs" aria-labelledby="hsB"><div></div></dialog><div id="hsRc"></div>');
const D = document.getElementById('hs'), W = D.firstElementChild, $ = q => W.querySelector(q);
function bas() { const n = U ? say() : 0, i = document.querySelector('#hbS i'); i.textContent = n > 99 ? '99+' : n; i.hidden = !n; document.getElementById('hbS').setAttribute('aria-label', 'Səbət' + (n ? ': ' + n + ' məhsul' : '')); document.getElementById('hbH').classList.toggle('on', !!U); }
/* dükan sifarişin vəziyyətini dəyişəndə (qəbul, hazır, ləğv) saytda yazı çıxır; sayt bağlı idisə, növbəti girişdə */
const SX = { ok: 'Sifarişiniz qəbul olundu', hazir: 'Sifarişiniz hazırdır, gəlib götürə bilərsiniz', redd: 'Sifarişiniz ləğv olundu. Sualınız varsa, zəng edin: 051 848 44 44' };
let izS = null;
function izle() { if (izS) { izS(); izS = null; } if (!U || !api || !api.izle) return; const k = 'lzSfSt' + U.uid;
  izS = api.izle(U.uid, L => { let o = {}; try { o = JSON.parse(ls.g(k) || '{}'); } catch (e) { } const n = {}; let son = null; for (const x of L.sort((a, b) => a.t - b.t).slice(-30)) { n[x.id] = x.st; if (o[x.id] && o[x.id] !== x.st && SX[x.st]) son = x.st; } ls.s(k, JSON.stringify(n)); if (son) bildir(SX[son], 'sif', 15000); if (cur === 'sif' && D.open && JSON.stringify(o) !== JSON.stringify(n)) ciz('sif'); }); }
function bildir(t, v = 'sebet', ms = 5000) { document.getElementById('hsT')?.remove(); const o = document.createElement('div'); o.id = 'hsT'; o.setAttribute('role', 'status'); o.innerHTML = `<span>${esc(t)}</span><button type="button">${v === 'sif' ? 'Bax' : 'Səbətə bax'}</button>`; (document.querySelector('dialog[open]') || document.body).append(o); o.querySelector('button').onclick = () => { o.remove(); ac(v); }; setTimeout(() => o.remove(), ms); }

const bsl = t => `<button class="x" type="button" data-x aria-label="Bağla">✕</button><h2 id="hsB">${t}</h2>`, er = '<p class="er" role="alert" hidden></p>';
const xeta = t => { const e = $('.er'); if (e) { e.textContent = t; e.hidden = !t; } };
function ac(v) { document.querySelectorAll('dialog[open]').forEach(x => x !== D && x.close()); cur = v; ciz(v); if (!D.open) { D.showModal(); document.documentElement.style.overflow = 'hidden'; } }
D.addEventListener('close', () => { cur = ''; clearInterval(wT); document.documentElement.style.overflow = ''; }); D.addEventListener('click', e => { if (e.target === D || e.target.closest('[data-x]')) { after = null; D.close(); } });
async function basla(v) { W.innerHTML = bsl(v === 'sebet' ? 'Səbət' : 'Hesabım') + '<p>Yüklənir…</p>'; }

function ciz(v) {
  cur = v; clearInterval(wT);
  if ((v === 'sebet' || v === 'hesab' || v === 'sif') && !U) { if (!api) { basla(v); apiGet().then(() => { if (cur === v) ciz(v); }, () => { W.innerHTML = bsl('Alınmadı') + '<p>İnterneti yoxlayıb yenidən cəhd edin.</p>'; }); return; } return ciz('giris'); }
  if (U && !(ME && ME.ad) && v !== 'ad' && v !== 'giris' && v !== 'kod') return ciz('ad');
  if (v === 'giris') {
    W.innerHTML = bsl('Giriş və qeydiyyat') + `<p>Telefon nömrənizi yazın, SMS ilə kod göndərək. Səbətə məhsul atmaq və sifariş vermək üçün lazımdır.</p><form novalidate><label for="hsN">Telefon nömrəsi</label><div class="tn"><b>+994</b><input id="hsN" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="50 123 45 67" maxlength="14" value="${esc(ph ? nice(ph).slice(1) : '')}"></div>${er}<button class="d">Kod göndər</button></form><p style="margin:14px 0 0;font-size:15px">Davam etməklə <a href="https://lubezone.github.io/app/sertler.html" target="_blank" rel="noopener">istifadə şərtlərini</a> və <a href="https://lubezone.github.io/app/privacy.html" target="_blank" rel="noopener">məxfilik siyasətini</a> qəbul edirsiniz.</p>`;
    $('form').onsubmit = e => { e.preventDefault(); const p = normPh($('#hsN').value); if (!p) return xeta(ERR['auth/invalid-phone-number']); ph = p; kodIste($('.d')); }; $('#hsN').focus();
  } else if (v === 'kod') {
    let s = 60; W.innerHTML = bsl('Kodu yazın') + `<p><b>${esc(nice(ph))}</b> nömrəsinə SMS göndərdik.</p><form novalidate><label for="hsK">SMS-dəki 6 rəqəm</label><input id="hsK" class="kd" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">${er}<button class="d">Təsdiqlə</button></form><button class="lk" type="button" id="hsY" disabled></button><br><button class="lk" type="button" id="hsG">Nömrəni dəyiş</button>`;
    const y = $('#hsY'), t = () => { y.disabled = s > 0; y.textContent = s > 0 ? `Yeni kod: ${s--} saniyə sonra` : 'Kod gəlmədi, yenidən göndər'; }; t(); wT = setInterval(t, 1000); y.onclick = () => kodIste(y); $('#hsG').onclick = () => ciz('giris');
    const k = $('#hsK'), g = async () => { const c = k.value.replace(/\D/g, ''); if (c.length !== 6) return xeta('SMS-dəki 6 rəqəmi yazın.'); const b = $('.d'); if (b.disabled) return; b.disabled = true; xeta(''); try { const r = await conf.confirm(c); if (r && r.user && !U) await girdi({ uid: r.user.uid, ph: r.user.phoneNumber }); davam(); } catch (e) { if (cur === 'kod') { xeta(errT(e)); b.disabled = false; k.select(); } } };
    $('form').onsubmit = e => { e.preventDefault(); g(); }; k.oninput = () => { if (k.value.replace(/\D/g, '').length === 6) g(); }; k.focus();
  } else if (v === 'ad') {
    W.innerHTML = bsl('Adınız nədir?') + `<p>Sifarişinizi kimin adına hazırlayaq?</p><form novalidate><label for="hsA">Ad və soyad</label><input id="hsA" type="text" autocomplete="name" maxlength="60" value="${esc(ME && ME.ad || '')}">${er}<button class="d">Davam et</button></form>`;
    $('form').onsubmit = async e => { e.preventDefault(); const ad = $('#hsA').value.trim().replace(/\s+/g, ' '); if (ad.length < 2) return xeta('Adınızı yazın.'); const b = $('.d'); b.disabled = true; try { await api.meYaz(U, ad, !!ME); ME = { ...(ME || { ph: U.ph, st: 'tesdiq' }), ad }; davam(); } catch (x) { xeta(errT(x)); b.disabled = false; } }; $('#hsA').focus();
  } else if (v === 'hesab') {
    W.innerHTML = bsl('Hesabım') + `<p><b style="color:var(--ink)">${esc(ME.ad)}</b><br>${esc(nice(U.ph))}</p><button class="d" type="button" data-v="sif" style="justify-content:space-between;padding:0 18px"><span>Sifarişlərim</span><span aria-hidden="true">›</span></button><button class="d a" type="button" data-v="sebet">Səbətə bax</button><button class="lk" type="button" data-v="ad">Adı dəyiş</button><br><button class="lk" type="button" id="hsC">Hesabdan çıx</button>`;
    $('#hsC').onclick = async () => { await api.cix(); S = []; ls.s('lzSebet', null); U = ME = null; bas(); D.close(); };
  } else if (v === 'sif') {
    W.innerHTML = bsl('Sifarişlərim') + `<button class="lk" type="button" data-v="hesab" style="padding-top:4px">‹ Hesabıma qayıt</button><div id="hsL"><p>Yüklənir…</p></div>`;
    const o = $('#hsL'); api.sifarisler(U.uid).then(L => { o.innerHTML = L.length ? '<ul>' + L.map(x => `<li><b>${new Date(x.t).toLocaleDateString('ru-RU')}</b><strong>${mn(x.tot)}</strong><small>${x.L.map(y => esc(y.n) + ' × ' + y.q).join('<br>')}</small><small><b>${ST[x.st] || esc(x.st)}</b></small>${['yeni', 'ok', 'hazir'].includes(x.st) ? `<button class="sl" type="button" data-lg="${esc(x.id)}" style="grid-column:1/-1;justify-self:start">Sifarişi ləğv et</button>` : ''}</li>`).join('') + '</ul>' : '<p>Hələ sifarişiniz yoxdur.</p>'; }, () => { o.innerHTML = '<p>Sifarişlər yüklənmədi. İnterneti yoxlayın.</p>'; });
  } else if (v === 'sebet') {
    if (!S.length) { W.innerHTML = bsl('Səbət') + `<p>Səbətiniz boşdur.</p><a class="d" href="mallar.html">Məhsullara bax</a>`; return; }
    W.innerHTML = bsl('Səbət') + `<ul>${S.map((x, k) => `<li><b>${esc(x.n)}</b><strong>${mn(x.p * x.q)}</strong>${x.y ? '<small style="grid-column:1/-1;color:#b3261e;font-weight:600">Bu məhsul artıq bitib. Səbətdən silin.</small>' : ''}<div class="sy"><button type="button" data-m="${k}" aria-label="Azalt">−</button><span>${x.q}</span><button type="button" data-a="${k}" aria-label="Artır">+</button></div><button class="sl" type="button" data-s="${k}">Sil</button></li>`).join('')}</ul><div class="cm"><span>Cəmi</span><b>${mn(cem())}</b></div><label for="hsQ">Qeyd (istəyə görə)</label><textarea id="hsQ" rows="2" maxlength="500" placeholder="Məsələn: Toyota Camry 2018, saat 15:00-da gələcəm">${esc(ls.g('lzQeyd') || '')}</textarea>${er}<button class="d" type="button" id="hsO">Sifariş ver</button><p style="margin:12px 0 0;font-size:15px">Dükan sizə zəng edib sifarişi və qiyməti təsdiqləyəcək. İndi heç nə ödəmirsiniz.</p><p style="margin:10px 0 0;font-size:15px"><b>Ödəniş mağazada:</b> nağd, bank kartı və ya TamKart və Birkart ilə 6 aya qədər faizsiz taksit. <b>Çatdırılma:</b> taksi ilə, 5 ₼-dan.</p>`;
    $('#hsQ').oninput = e => ls.s('lzQeyd', e.target.value);
    $('#hsO').onclick = async e => { if (S.some(x => x.y)) return xeta('Səbətdə bitmiş məhsul var. Onu silib sifariş verin.'); const b = e.currentTarget; b.disabled = true; xeta(''); try { await api.sifaris({ uid: U.uid, ph: U.ph, ad: ME.ad, L: S.map(({ i, n, p, q }) => ({ i, n, p, q })), tot: Math.round(cem() * 100) / 100, q: $('#hsQ').value.trim().slice(0, 500), t: Date.now(), st: 'yeni' }); S = []; ls.s('lzQeyd', null); saxla(); ciz('oldu'); } catch (x) { xeta(errT(x)); b.disabled = false; } };
  } else if (v === 'oldu') W.innerHTML = bsl('Sifarişiniz göndərildi ✓') + `<p>Dükan <b>${esc(nice(U.ph))}</b> nömrəsinə zəng edib təsdiqləyəcək. İş saatları: hər gün 09:00-18:00.</p><button class="d" type="button" data-v="sif">Sifarişlərimə bax</button>`;
}
async function kodIste(b) { b.disabled = true; xeta(''); try { await apiGet(); conf = await api.kod(ph); ciz('kod'); } catch (e) { console.warn('[hesab]', e && e.code || e); xeta(errT(e)); b.disabled = false; } }
function davam() { if (!(ME && ME.ad)) return ciz('ad'); if (after) { const f = after; after = null; D.close(); f(); } else ciz(cur === 'ad' || cur === 'kod' || cur === 'giris' ? 'hesab' : cur); }
W.addEventListener('click', async e => { const g = k => e.target.closest(`[data-${k}]`), v = g('v'), m = g('m'), a = g('a'), s = g('s'), l = g('lg');
  if (v) return ciz(v.dataset.v); if (m || a || s) { const k = +(m || a || s).dataset[m ? 'm' : a ? 'a' : 's'], x = S[k]; if (!x) return; if (a) x.q = Math.min(99, x.q + 1); else if (m && x.q > 1) x.q--; else if (s) S.splice(k, 1); else return; saxla(); const y = D.scrollTop; ciz('sebet'); D.scrollTop = y; const f = !s && W.querySelector(`[data-${m ? 'm' : 'a'}="${k}"]`); f && f.focus(); }
  if (l) { if (!l.dataset.b) { l.dataset.b = 1; l.textContent = 'Ləğv edilsin? Təsdiq üçün bir də basın'; return; } l.disabled = true; try { await api.legv(l.dataset.lg); ciz('sif'); } catch (x) { l.textContent = 'Alınmadı. Dükana zəng edin.'; } } });
document.getElementById('hbH').onclick = () => ac('hesab'); document.getElementById('hbS').onclick = () => ac('sebet');

/* mallar.js: "Səbətə at". Hesab yoxdursa, əvvəl giriş açılır, sonra mal özü səbətə düşür */
function at(p) { const x = S.find(y => y.i === p.i); if (x) { x.q = Math.min(99, x.q + 1); x.p = +p.p; x.y = 0; } else { if (S.length >= 50) return bildir('Səbətdə ən çoxu 50 məhsul ola bilər'); S.push({ i: p.i, n: p.n, p: +p.p, q: 1 }); } saxla(); bildir('Səbətə əlavə olundu'); }
addEventListener('lz-at', async e => { const p = e.detail; if (U && ME && ME.ad) return at(p); if (ls.g('lzGiris') && !api) try { await apiGet(); } catch (x) { } if (U && ME && ME.ad) return at(p); after = () => at(p); ac(U ? 'ad' : 'giris'); });
/* siyahı gələndə səbətdəki qiymətlər təzələnir */
addEventListener('lz-mal', e => { const M = e.detail; let d = false; for (const x of S) { const p = M.get(x.i); if (p && +p.p > 0 && +p.p !== x.p) { x.p = +p.p; d = true; } const y = !p || !p.v ? 1 : 0; if ((x.y || 0) !== y) { x.y = y; d = true; } } if (d) saxla(); });
if (ls.g('lzGiris')) apiGet().catch(() => { }); else bas();
