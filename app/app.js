// Lubezone — müştəri tətbiqi (1-ci mərhələ: giriş, maşın tarixçəsi, məhsul kataloqu)
import { firebaseConfig } from './config.js';

const DEMO = new URLSearchParams(location.search).has('demo');
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const m = n => (Math.round((+n || 0) * 100) / 100).toFixed(2) + ' ₼';
// servis tarixçəsi: məhsullar, qiymətlər, işçilik, endirim, cəmi (ustaya verilən pul yoxdur)
const visBody = v => {
  const L = (v.items || []).map(x => typeof x === 'string' ? `<tr><td>${esc(x)}</td><td></td></tr>`
    : `<tr><td>${esc(x.n)}${x.x ? ` <small class="mut">— ${esc(x.x)}</small>` : ''}</td><td class="num">${x.s != null ? m(x.s) : ''}</td></tr>`);
  if (v.lab) L.push(`<tr><td>İşçilik</td><td class="num">${m(v.lab)}</td></tr>`);
  if (v.dm) L.push(`<tr class="dsc"><td>Endirim</td><td class="num">− ${m(v.dm)}</td></tr>`);
  if (v.tot != null) L.push(`<tr class="tot"><td>Cəmi</td><td class="num">${m(v.tot)}</td></tr>`);
  return `<table class="vt">${L.join('')}</table>`;
};
const fmtD = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); };
const fmtKm = (k, u) => k == null || k === '' ? '' : Number(k).toLocaleString('az-AZ').replace(/,/g, ' ') + (u === 'mi' ? ' mil' : ' km');
const show = id => { ['vLogin', 'vMain'].forEach(v => $(v).hidden = v !== id); $('load').hidden = true; };

/* ---------- axtarış: satış proqramındakı qayda ilə eyni ---------- */
const pLo = x => String(x || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('az').replace(/ı/g, 'i').replace(/\s+/g, ' ');
const VRX = /(\d+(?:[.,]\d+)?)\s*(ml|мл|l|lt|ltr|litr|litrlik|л)(?![a-zəöüğışç])/i;
function pVolB(n) { n = String(n || ''); const mt = n.match(VRX); if (!mt) return [n, null]; const v = +mt[1].replace(',', '.') / (/^(ml|мл)$/i.test(mt[2]) ? 1000 : 1); return [(n.slice(0, mt.index) + ' ' + n.slice(mt.index + mt[0].length)).replace(/\s+/g, ' ').trim(), v]; }
const pVis = n => { const mt = String(n || '').match(/(?:^|[^\d])(\d{1,2})\s*W\s*-?\s*(\d{2})(?!\d)/i); return mt ? (+mt[1]) * 1000 + (+mt[2]) : 1e9; };
function pCmp(a, b) { const [x, u] = pVolB(a.n), [y, w] = pVolB(b.n); return pVis(a.n) - pVis(b.n) || x.localeCompare(y, 'az') || (u == null ? 1 : w == null ? -1 : w - u) || String(a.n).localeCompare(String(b.n), 'az'); }
const nc = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function search(q, all) {
  const ql = pLo(q).replace(/^\s+/, ''); if (!ql.trim()) return all;
  const sh = ql.replace(/\s/g, '').length <= 3, e = ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = sh ? new RegExp('(^|[^\\p{L}\\p{N}])' + e + '|' + e + '($|[^\\p{L}\\p{N}])', 'u') : null;
  const txt = p => pLo([p.n, p.br, p.c].filter(Boolean).join(' | ')) + ' ';
  let r = all.filter(p => re ? re.test(txt(p)) : txt(p).includes(ql));
  if (!r.length) { const qn = nc(q); if (qn.length >= 4 && /\d/.test(qn)) r = all.filter(p => nc(p.n).includes(qn)); }
  const rk = p => { const n = pLo(p.n) + ' '; return n.startsWith(ql) ? 0 : n.includes(ql) ? 1 : 2; };
  return r.sort((a, b) => rk(a) - rk(b) || pCmp(a, b));
}

/* ---------- məlumat mənbəyi ---------- */
let api = null; // {cars(phone), catalog(), shop(), signOut()}

async function firebaseApi() {
  const V = '11.0.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
  const { initializeApp } = await import(B + 'firebase-app.js');
  const A = await import(B + 'firebase-auth.js');
  const F = await import(B + 'firebase-firestore.js');
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app); auth.languageCode = 'az';
  const db = F.getFirestore(app);
  return {
    auth, A,
    onUser: cb => A.onAuthStateChanged(auth, cb),
    async sendCode(phone) {
      // Telefonda (Android) SMS-i telefonun öz Firebase hissəsi göndərir, brauzerdə isə reCAPTCHA ilə veb hissə
      const FA = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.FirebaseAuthentication;
      if (FA) {
        this.vid = null;
        await FA.removeAllListeners();
        const got = new Promise((ok, no) => {
          FA.addListener('phoneCodeSent', e => { this.vid = e.verificationId; ok(); });
          FA.addListener('phoneVerificationFailed', e => no({ code: 'auth/native', message: e.message }));
          FA.addListener('phoneVerificationCompleted', async e => { // bəzi telefonlarda kod özü oxunur
            const c = e?.verificationCode; if (c && this.vid) { try { await this.verify(c); } catch (x) { } } ok();
          });
        });
        await FA.signInWithPhoneNumber({ phoneNumber: phone });
        await got; return;
      }
      if (!this.rv) this.rv = new A.RecaptchaVerifier(auth, 'recap', { size: 'invisible' });
      this.conf = await A.signInWithPhoneNumber(auth, phone, this.rv);
    },
    async verify(code) {
      if (this.vid) { await A.signInWithCredential(auth, A.PhoneAuthProvider.credential(this.vid, code)); return; }
      await this.conf.confirm(code);
    },
    async cars(phone) {
      const s = await F.getDocs(F.query(F.collection(db, 'masinlar'), F.where('ph', 'array-contains', phone)));
      return s.docs.map(d => ({ id: d.id, ...d.data() }));
    },
    async catalog() { const d = await F.getDoc(F.doc(db, 'katalog', 'hamisi')); return d.exists() ? d.data() : { items: [] }; },
    async shop() { const d = await F.getDoc(F.doc(db, 'dukan', 'info')); return d.exists() ? d.data() : {}; },
    signOut: async () => { try { await window.Capacitor?.Plugins?.FirebaseAuthentication?.signOut?.(); } catch (x) { } await A.signOut(auth); }
  };
}

function demoApi() {
  const day = 864e5, now = Date.now();
  return {
    onUser: cb => cb(sessionStorage.getItem('demoIn') ? { phoneNumber: '+994501234567' } : null),
    async sendCode() { },
    async verify(code) { if (code !== '123456') throw { code: 'auth/invalid-verification-code' }; sessionStorage.setItem('demoIn', 1); },
    async cars() {
      return [
        { id: '10-AA-001', plate: '10-AA-001', mk: 'Toyota', md: 'Camry', yr: 2018, visits: [
          { t: now - 20 * day, km: 128400, nx: 138400, items: [{ n: 'Mühərrik yağı 5W-30', x: '4.5 L', s: 83 }, { n: 'Yağ filtri', s: 15 }, { n: 'Hava filtri', s: 20 }], lab: 10, dm: 8, tot: 120 },
          { t: now - 190 * day, km: 118650, nx: 128650, items: ['Mühərrik yağı 5W-30 — 4.5 L', 'Yağ filtri', 'Salon filtri'] },
          { t: now - 380 * day, km: 108900, nx: 118900, items: ['Mühərrik yağı 5W-30 — 4.5 L', 'Yağ filtri'] }] },
        { id: '90-BB-002', plate: '90-BB-002', mk: 'Hyundai', md: 'Elantra', yr: 2020, visits: [
          { t: now - 75 * day, km: 64200, nx: 71200, items: ['Mühərrik yağı 5W-20 — 4 L', 'Yağ filtri', 'Əyləc mayesi'] }] }
      ];
    },
    async catalog() {
      const L = [['TOTAL QUARTZ INEO MC3 5W-30 5L', 'Mühərrik yağı', 'TOTAL', 92.4, 1], ['TOTAL QUARTZ INEO MC3 5W-30 1L', 'Mühərrik yağı', 'TOTAL', 22, 1],
        ['RAVENOL FO 5W-30 4L', 'Mühərrik yağı', 'RAVENOL', 95, 1], ['PETRONAS SYNTIUM 7000 0W-20 4L', 'Mühərrik yağı', 'PETRONAS', 88, 0],
        ['SHELL HELIX ULTRA 5W-40 4L', 'Mühərrik yağı', 'SHELL', 79, 1], ['MANN W 712/75', 'Yağ filtri', 'MANN', 14, 1],
        ['BOSCH F 026 400 220', 'Hava filtri', 'BOSCH', 22, 0], ['MANN CUK 2939', 'Salon filtri', 'MANN', 28, 1]];
      return { items: L.map(([n, c, br, p, v]) => ({ n, c, br, p, v })) };
    },
    async shop() { return { ad: 'Lubezone', unvan: 'Ünvan burada yazılacaq', tel: '+994 50 000 00 00', saat: 'Hər gün 09:00–19:00', xerite: '' }; },
    async signOut() { sessionStorage.removeItem('demoIn'); }
  };
}

/* ---------- giriş ---------- */
let phone = '';
const normPhone = v => { let d = String(v).replace(/\D/g, ''); if (d.startsWith('994')) d = d.slice(3); if (d.startsWith('0')) d = d.slice(1); return d.length === 9 ? '+994' + d : ''; };
const nice = p => p.replace(/^\+994(\d{2})(\d{3})(\d{2})(\d{2})$/, '+994 $1 $2 $3 $4');
const ERR = {
  'auth/invalid-phone-number': 'Nömrə düzgün deyil. Məsələn: 50 123 45 67',
  'auth/too-many-requests': 'Çox cəhd edildi. Bir az sonra yenidən yoxlayın.',
  'auth/invalid-verification-code': 'Kod səhvdir. Yenidən yoxlayın.',
  'auth/code-expired': 'Kodun vaxtı bitib. Nömrəni yenidən yazıb kod alın.',
  'auth/quota-exceeded': 'Bu gün üçün SMS limiti bitib. Sabah yoxlayın və ya dükana zəng edin.'
};
const errTxt = e => ERR[e && e.code] || 'Xəta baş verdi. İnterneti yoxlayıb yenidən cəhd edin.';

$('fPhone').addEventListener('submit', async e => {
  e.preventDefault(); const p = normPhone($('inPhone').value), er = $('ePhone');
  er.hidden = true;
  if (!p) { er.textContent = 'Nömrəni 9 rəqəmlə yazın. Məsələn: 50 123 45 67'; er.hidden = false; return; }
  const b = $('bSend'); b.disabled = true; b.textContent = 'Göndərilir…';
  try { await api.sendCode(p); phone = p; $('codeInfo').textContent = nice(p) + ' nömrəsinə SMS ilə 6 rəqəmli kod göndərildi.' + (DEMO ? ' (Sınaq: 123456)' : ''); $('fPhone').hidden = true; $('fCode').hidden = false; $('inCode').value = ''; $('inCode').focus(); }
  catch (x) { er.textContent = errTxt(x); er.hidden = false; }
  finally { b.disabled = false; b.textContent = 'Kodu göndər'; }
});
$('fCode').addEventListener('submit', async e => {
  e.preventDefault(); const c = $('inCode').value.replace(/\D/g, ''), er = $('eCode'); er.hidden = true;
  if (c.length !== 6) { er.textContent = 'Kod 6 rəqəmdir.'; er.hidden = false; return; }
  try { await api.verify(c); if (DEMO) start({ phoneNumber: phone }); }
  catch (x) { er.textContent = errTxt(x); er.hidden = false; }
});
$('inCode').addEventListener('input', e => { if (e.target.value.replace(/\D/g, '').length === 6) $('fCode').requestSubmit(); });
$('bBack').onclick = () => { $('fCode').hidden = true; $('fPhone').hidden = false; $('inPhone').focus(); };
$('bOut').onclick = async () => { await api.signOut(); if (DEMO) location.reload(); };

/* ---------- bölmələr ---------- */
document.querySelector('.bar').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  document.querySelectorAll('.bar button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(t => t.hidden = t.id !== b.dataset.t);
  window.scrollTo({ top: 0 });
  if (b.dataset.t === 'tShop' && !CAT) loadShop();
  if (b.dataset.t === 'tInfo') loadInfo();
});

/* maşınlar */
async function loadCars(ph) {
  const box = $('cars'); box.innerHTML = '<div class="empty">Yüklənir…</div>';
  let L = [];
  try { L = await api.cars(ph); } catch (x) { box.innerHTML = '<div class="empty">Məlumat yüklənmədi. İnterneti yoxlayın.</div>'; return; }
  if (!L.length) { box.innerHTML = '<div class="card empty">Sizin nömrənizə bağlı maşın yoxdur.<br>Servisimizə gəlin — ilk xidmətdən sonra maşınınızın tarixçəsi burada görünəcək.</div>'; return; }
  box.innerHTML = L.map(c => {
    const V = [...(c.visits || [])].sort((a, b) => b.t - a.t), last = V[0];
    return `<div class="card car"><div class="hd"><span class="plate">${esc(c.plate || c.id)}</span><span class="md">${esc([c.mk, c.md].filter(Boolean).join(' '))}${c.yr ? '<br>' + esc(c.yr) : ''}</span></div>
      ${last && last.nx ? `<div class="nx">Növbəti yağ dəyişmə: <b>${fmtKm(last.nx, last.nu)}</b>${last.km ? `<br><small class="mut">Son dəyişmə ${fmtD(last.t)} — ${fmtKm(last.km, last.ku)}</small>` : ''}</div>` : ''}
      ${V.map((v, i) => `<details class="vis" ${i === 0 ? 'open' : ''}><summary><span><span class="d">${fmtD(v.t)}</span> <span class="km">${fmtKm(v.km, v.ku)}</span></span></summary>${visBody(v)}</details>`).join('') || '<div class="empty">Hələ xidmət yoxdur</div>'}
    </div>`;
  }).join('');
}

/* kataloq */
let CAT = null, cat = 'Hamısı', N = 40;
async function loadShop() {
  $('prods').innerHTML = '<div class="empty">Yüklənir…</div>';
  try { CAT = (await api.catalog()).items || []; } catch (x) { $('prods').innerHTML = '<div class="empty">Məlumat yüklənmədi.</div>'; CAT = null; return; }
  const cs = ['Hamısı', ...[...new Set(CAT.map(p => p.c).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'az'))];
  $('cats').innerHTML = cs.map(c => `<button type="button" data-c="${esc(c)}" class="${c === cat ? 'on' : ''}">${esc(c)}</button>`).join('');
  drawShop();
}
function drawShop() {
  const q = $('q').value, base = CAT.filter(p => cat === 'Hamısı' || p.c === cat);
  const L = q.trim() ? search(q, base) : [...base].sort(pCmp);
  $('prods').innerHTML = L.slice(0, N).map(p => `<div class="pr"><div><div class="n">${esc(p.n)}</div><small>${esc(p.c || '')}</small></div><div class="r"><div class="p">${m(p.p)}</div><div class="st ${p.v ? 'ok' : 'no'}">${p.v ? 'Stokda var' : 'Stokda yoxdur'}</div></div></div>`).join('') || '<div class="empty">Heç nə tapılmadı</div>';
  $('more').hidden = L.length <= N;
}
let qT = 0; $('q').addEventListener('input', () => { N = 40; clearTimeout(qT); qT = setTimeout(drawShop, 120); });
$('cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; N = 40; [...$('cats').children].forEach(x => x.classList.toggle('on', x === b)); drawShop(); });
$('more').onclick = () => { N += 40; drawShop(); };

/* əlaqə */
async function loadInfo() {
  let s = {}; try { s = await api.shop(); } catch (x) { }
  const tel = String(s.tel || '').replace(/[^\d+]/g, '');
  $('shop').innerHTML = `<p><b>${esc(s.ad || 'Lubezone')}</b></p>${s.unvan ? `<p>📍 ${esc(s.unvan)}</p>` : ''}${s.saat ? `<p>🕘 ${esc(s.saat)}</p>` : ''}${tel ? `<p>📞 <a href="tel:${esc(tel)}">${esc(s.tel)}</a></p><p>💬 <a href="https://wa.me/${esc(tel.replace('+', ''))}">WhatsApp ilə yazın</a></p>` : ''}${s.xerite ? `<p>🗺️ <a href="${esc(s.xerite)}">Xəritədə aç</a></p>` : ''}`;
}

/* ---------- başla ---------- */
function start(u) {
  $('who').textContent = nice(u.phoneNumber || '');
  show('vMain'); loadCars(u.phoneNumber);
}
(async () => {
  try { api = DEMO ? demoApi() : await firebaseApi(); }
  catch (x) { $('load').innerHTML = '<div class="empty">Tətbiq açılmadı. İnterneti yoxlayıb yenidən açın.</div>'; return; }
  if (DEMO) { const d = document.createElement('div'); d.className = 'demo'; d.textContent = 'SINAQ REJİMİ'; document.body.append(d); }
  api.onUser(u => u ? start(u) : show('vLogin'));
})();
