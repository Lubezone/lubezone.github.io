// Lubezone — müştəri tətbiqi (1-ci mərhələ: giriş, maşın tarixçəsi, məhsul kataloqu)
import { firebaseConfig } from './config.js';

const DEMO = new URLSearchParams(location.search).has('demo') || sessionStorage.getItem('demoMode') === '1';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WA = '994518484444'; // yağlar və yağ dəyişmə
const EHN = '994509994499', EHT = '050 999 44 99'; // ehtiyat hissələri
const m = n => (Math.round((+n || 0) * 100) / 100).toFixed(2) + ' ₼';
// servis tarixçəsi: məhsullar, qiymətlər, işçilik, endirim, cəmi (ustaya verilən pul yoxdur)
const visBody = v => {
  const L = (v.items || []).map(x => { if (typeof x === 'string') x = { n: x }; const nm = x.c ? (x.m || x.n) : x.n;
    return `<tr>${x.c ? `<td class="ct">${esc(x.c)}</td><td>` : '<td colspan="2">'}${esc(nm)}${x.x ? ` <small class="mut">${esc(x.x)}</small>` : ''}</td><td class="num">${x.s != null ? m(x.s) : ''}</td></tr>`; });
  if (v.lab) L.push(`<tr><td colspan="2">İşçilik</td><td class="num">${m(v.lab)}</td></tr>`);
  if (v.dm && v.tot != null) L.push(`<tr><td colspan="2">Cəm məbləğ</td><td class="num">${m(+v.tot + +v.dm)}</td></tr>`);
  if (v.dm) L.push(`<tr class="dsc"><td colspan="2">Endirim</td><td class="num">− ${m(v.dm)}</td></tr>`);
  if (v.tot != null) L.push(`<tr class="tot"><td colspan="2">Yekun məbləğ</td><td class="num">${m(v.tot)}</td></tr>`);
  return `<table class="vt">${L.join('')}</table>`;
};
const fmtD = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); };
const fmtKm = (k, u) => k == null || k === '' ? '' : (IOS ? Number(k).toLocaleString('az-AZ', { maximumFractionDigits: 0 }).replace(/[.,]/g, ' ') : Number(k).toLocaleString('az-AZ').replace(/,/g, ' ')) + (u === 'mi' ? ' mil' : ' km');
const koL = k => k === 'hev' ? 'HEV ' : k === 'odo' ? 'ODO ' : ''; // sahib seçibsə göstərilir
const ssG = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, ssS = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { } };
const show = id => { ['vLogin', 'vMain', 'vOwner'].forEach(v => $(v).hidden = v !== id); $('load').hidden = true; };

/* ---------- axtarış: satış proqramındakı qayda ilə eyni ---------- */
const pLo = x => String(x || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLocaleLowerCase('az').replace(/ı/g, 'i').replace(/\s+/g, ' ');
const VRX = /(\d+(?:[.,]\d+)?)\s*(ml|мл|l|lt|ltr|litr|litrlik|л)(?![a-zəöüğışç])/i;
function pVolB(n) { n = String(n || ''); const mt = n.match(VRX); if (!mt) return [n, null]; const v = +mt[1].replace(',', '.') / (/^(ml|мл)$/i.test(mt[2]) ? 1000 : 1); return [(n.slice(0, mt.index) + ' ' + n.slice(mt.index + mt[0].length)).replace(/\s+/g, ' ').trim(), v]; }
const pVis = n => { const mt = String(n || '').match(/(?:^|[^\d])(\d{1,2})\s*W\s*-?\s*(\d{2})(?!\d)/i); return mt ? (+mt[1]) * 1000 + (+mt[2]) : 1e9; };
function pCmp(a, b) { const [x, u] = pVolB(a.n), [y, w] = pVolB(b.n); return pVis(a.n) - pVis(b.n) || x.localeCompare(y, 'az') || (u == null ? 1 : w == null ? -1 : w - u) || String(a.n).localeCompare(String(b.n), 'az'); }
// siyahı: əvvəl yağlar; firma → özlülük (0W-16, 0W-20, 5W-20…) → yağın adı → 5L, 4L, 1L
const OIL = 'Mühərrik yağı', CORD = [OIL, 'Yağ filtri', 'Hava filtri', 'Salon filtri', 'Yanacaq filtri'], cOrd = p => { const i = CORD.indexOf(p.c); return i < 0 ? 99 : i; };
function lCmp(a, b) {
  const k = cOrd(a) - cOrd(b) || String(a.c || '').localeCompare(String(b.c || ''), 'az') || String(a.br || 'yyy').localeCompare(String(b.br || 'yyy'), 'az'); if (k) return k;
  const vb = n => { const [x, v] = pVolB(n); return [x.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), v]; }, [x, u] = vb(a.n), [y, w] = vb(b.n);
  return pVis(a.n) - pVis(b.n) || x.localeCompare(y, 'az', { numeric: true }) || (u == null ? 1 : w == null ? -1 : w - u);
}
const nc = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function search(q, all) {
  const ql = pLo(q).replace(/^\s+/, ''); if (!ql.trim()) return all;
  const sh = ql.replace(/\s/g, '').length <= 3, e = ql.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = sh ? new RegExp('(^|[^\\p{L}\\p{N}])' + e + '|' + e + '($|[^\\p{L}\\p{N}])', 'u') : null;
  const txt = p => pLo([p.n, p.br, p.c, p.m, p.k].filter(Boolean).join(' | ')) + ' ';
  let r = all.filter(p => re ? re.test(txt(p)) : txt(p).includes(ql));
  if (!r.length) { const qn = nc(q); if (qn.length >= 4 && /\d/.test(qn)) r = all.filter(p => nc(p.n).includes(qn)); if (!r.length && qn.length >= 6) r = all.filter(p => p.o && p.o.split(',').some(x => nc(x).includes(qn))); }
  // bir neçə söz istənilən ardıcıllıqla ("ravenol 5w30", "5 litr shell"); rəqəmlə başlayan söz addakı sözün əvvəli ilə tutulur ki, "5l" 1.5L-i göstərməsin
  if (!r.length) { const W = ql.replace(/(\d)\s*(litr|lt|l)(?![a-zəöüğışç])/g, '$1l').replace(/(\d+w)[\s-]*(\d+)/g, '$1$2').split(/\s+/).filter(Boolean); if (W.length > 1 || /^\d/.test(W[0] || '')) r = all.filter(p => { const t = txt(p).replace(/(\d+w)[\s-]*(\d+)/g, '$1$2'), T = t.split(/[\s|()]+/); return W.every(w => /^\d/.test(w) ? T.some(x => x.startsWith(w)) : t.includes(w)); }); }
  // hərf səhvi: 1 hərf fərqli brend ("ravenon" → RAVENOL)
  if (!r.length && !/\d/.test(ql)) { const w = ql.trim(), d1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = a.length, k = b.length; while (i < j && i < k && a[i] === b[i]) i++; while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; } return Math.max(j - i, k - i) <= 1; }; if (w.length >= 5) r = all.filter(p => d1(pLo(p.br || ''), w)); }
  const rk = p => { const n = pLo(p.n) + ' '; return n.startsWith(ql) ? 0 : n.includes(ql) ? 1 : 2; };
  return r.sort((a, b) => rk(a) - rk(b) || lCmp(a, b));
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
    async signIn() {
      // Telefonda (Android) Google girişi telefonun öz Google hissəsi ilə, brauzerdə pəncərə ilə
      const FA = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.FirebaseAuthentication;
      if (FA) { let r; try { r = await FA.signInWithGoogle(); } catch (e1) { if (/cancel/i.test(String(e1?.message || e1?.code || ''))) throw e1; r = await FA.signInWithGoogle({ useCredentialManager: false }); } const t = r?.credential?.idToken; if (!t) throw { code: 'auth/no-token' }; await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(t)); return; }
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await A.signInWithPopup(auth, p); }
      catch (e) { if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) await A.signInWithRedirect(auth, p); else throw e; }
    },
    // iPhone-da Apple ilə giriş (App Store tələbi 4.8)
    async signInApple() { const FA = window.Capacitor.Plugins.FirebaseAuthentication, r = await FA.signInWithApple({ skipNativeAuth: true }), c = r?.credential; if (!c?.idToken) throw { code: 'auth/no-token' };
      const u = await A.signInWithCredential(auth, new A.OAuthProvider('apple.com').credential({ idToken: c.idToken, rawNonce: c.nonce })); if (!u.user.displayName && r.user?.displayName) { try { await A.updateProfile(u.user, { displayName: r.user.displayName }); } catch (e) { } } },
    /* hesabı tətbiqin içindən silmək: əvvəl giriş təzədən təsdiqlənir, sonra şəxsi məlumatlar, axırda hesab silinir */
    async delAcc(yzT, blk) { const u = auth.currentUser, ap = u.providerData.some(p => p.providerId === 'apple.com'), FA = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.FirebaseAuthentication; let code = '';
      if (FA && ap) { const r = await FA.signInWithApple({ skipNativeAuth: true }); code = r?.credential?.authorizationCode || ''; await A.reauthenticateWithCredential(u, new A.OAuthProvider('apple.com').credential({ idToken: r.credential.idToken, rawNonce: r.credential.nonce })); }
      else if (FA) { const r = await FA.signInWithGoogle(); await A.reauthenticateWithCredential(u, A.GoogleAuthProvider.credential(r?.credential?.idToken)); }
      else await A.reauthenticateWithPopup(u, ap ? new A.OAuthProvider('apple.com') : new A.GoogleAuthProvider());
      if (yzT) { const b = F.writeBatch(db); b.delete(F.doc(db, 'yazilma', String(yzT))); b.delete(F.doc(db, 'yz_dolu', String(yzT))); b.set(F.doc(db, 'yz_me', u.uid), { t: 0 }); await b.commit(); }
      // köhnə yazılmalar da (ad, telefon, nişan) silinir
      for (const d of (await F.getDocs(F.query(F.collection(db, 'yazilma'), F.where('uid', '==', u.uid)))).docs) { const b = F.writeBatch(db); b.delete(d.ref); b.delete(F.doc(db, 'yz_dolu', d.id)); await b.commit(); }
      const b = F.writeBatch(db); for (const c of ['mm', 'mfoto', 'mfotob', 'cihaz', 'yz_me']) b.delete(F.doc(db, c, u.uid)); if (!blk) b.delete(F.doc(db, 'musteri', u.uid)); await b.commit();
      /* Apple icazəsinin ləğvi: plagin bunu yalnız telefonun öz Firebase girişi olanda edir (bizdə yoxdur), ona görə Firebase-in həmin ünvanı birbaşa çağırılır (firebase-ios-sdk: RevokeTokenRequest, tokenType 3 = authorizationCode). Alınmasa da hesab silinir */
      let apl = false; if (FA && ap) { apl = true; try { if (code) { const r = await fetch('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key=' + encodeURIComponent(firebaseConfig.apiKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ providerId: 'apple.com', tokenType: '3', token: code, idToken: await u.getIdToken() }), signal: AbortSignal.timeout(15000) }); apl = !r.ok; } } catch (e) { } if (apl) console.warn('apple revoke'); }
      await A.deleteUser(u); try { await FA?.signOut?.(); } catch (e) { } return { apl }; }, // apl: Apple icazəsi ləğv olunmadı, müştəri özü silməlidir
    watchMe(uid, cb) { return F.onSnapshot(F.doc(db, 'musteri', uid), d => cb(d.exists() ? d.data() : null), () => cb(undefined)); },
    async request(u, ph) { await F.setDoc(F.doc(db, 'musteri', u.uid), { ph, email: u.email || '', ad: u.displayName || '', st: 'gozleyir', t: Date.now(), pl: [] }); },
    /* profil şəkli: servis də görsün (mfoto kiçik, mfotob böyük); yalnız müştəri özü və sahib oxuyur */
    async foto(uid, k, d) { const b = F.writeBatch(db), t = Date.now(); if (k) { b.set(F.doc(db, 'mfoto', uid), { k, t }); b.set(F.doc(db, 'mfotob', uid), { d, t }); } else { b.delete(F.doc(db, 'mfoto', uid)); b.delete(F.doc(db, 'mfotob', uid)); } await b.commit(); },
    async setName(n) { await A.updateProfile(auth.currentUser, { displayName: n }); USER.displayName !== n && (USER = auth.currentUser); },
    async cars(uid) { const d = await F.getDoc(F.doc(db, 'mm', uid)); return d.exists() ? (d.data().cars || []) : null; }, // null: dükan maşınları hələ göndərməyib
    watchCars(uid, cb) { return F.onSnapshot(F.doc(db, 'mm', uid), d => { if (d.exists()) cb((d.data().cars || []).map(c => normPl(c.plate)).sort().join()); }, () => { }); },
    async savePl(uid, pl) { await F.updateDoc(F.doc(db, 'musteri', uid), { pl }); },
    /* sahib: maşının parkı birbaşa bazadan (müştərilərdə satış proqramı göndərir) */
    async parkMap() { const [a, b] = await Promise.all([F.getDocs(F.collection(db, 'parks')), F.getDocs(F.collection(db, 'parkcar'))]), n = {}, o = {}; a.docs.forEach(d => { n[d.id] = d.data().n || ''; }); b.docs.forEach(d => { o[d.id] = n[d.data().pk] || ''; }); return o; },
    async carByPlate(pl) { try { const d = await F.getDoc(F.doc(db, 'masinlar', pl)); return d.exists() ? d.data() : null; } catch (e) { if (e && e.code === 'permission-denied') return null; throw e; } },
    async catalog() { const d = await F.getDoc(F.doc(db, 'katalog', 'hamisi')); return d.exists() ? d.data() : { items: [] }; },
    async openCat() { const d = await F.getDoc(F.doc(db, 'katalog_aciq', 'hamisi')); return d.exists() ? d.data() : { items: [] }; }, // hesabsız: qiymətsiz siyahı
    async ehCat() { const d = await F.getDoc(F.doc(db, 'katalog_aciq', 'ehtiyat')); return d.exists() ? (d.data().items || []) : []; }, // ehtiyat hissələri
    async photos() { try { const d = await F.getDoc(F.doc(db, 'katalog', 'sekiller')); return d.exists() ? (d.data().ids || {}) : {}; } catch (e) { return {}; } },
    async photo(id) { const d = await F.getDoc(F.doc(db, 'katalog', 's_' + id)); return d.exists() ? (d.data().d || '') : ''; },
    // sahib yoxlaması: bazanın qaydası yalnız sahibə icazə verir
    async isOwner() { try { await F.getDocFromServer(F.doc(db, '_kocurme', 'son')); return true; } catch (e) { return e && e.code === 'permission-denied' ? false : null; } },
    // onlayn yazılma: yazilma/{ms}, yz_dolu/{ms} (hamı görür: yalnız vaxt), yz_me/{uid}
    async yzOn() { const d = await F.getDoc(F.doc(db, 'dukan', 'yazilma')); return !d.exists() || d.data().on !== false; },
    async yzBusy() { const s = await F.getDocsFromServer(F.query(F.collection(db, 'yz_dolu'), F.where('t', '>=', Date.now()))); return s.docs.map(x => x.data().t); },
    async yzMine(uid) { const m = await F.getDocFromServer(F.doc(db, 'yz_me', uid)); const t = m.exists() ? m.data().t : 0; if (!(t > Date.now() - 36e5)) return null;
      try { const b = await F.getDocFromServer(F.doc(db, 'yazilma', String(t))); return b.exists() ? b.data() : { t, off: 1 }; } catch (e) { if (e && e.code === 'permission-denied') return { t, off: 1 }; throw e; } },
    // sahibin cavabı: st 'ok' = təsdiq; sənəd yoxdursa = imtina
    yzWatch(t, cb) { return F.onSnapshot(F.doc(db, 'yazilma', String(t)), { includeMetadataChanges: true }, d => { if (!d.metadata.fromCache && !d.metadata.hasPendingWrites) cb(d.exists() ? d.data() : { t, off: 1 }); }, e => { if (e && e.code === 'permission-denied') cb({ t, off: 1 }); }); },
    async yzBook(o) { const b = F.writeBatch(db), id = String(o.t); b.set(F.doc(db, 'yazilma', id), o); b.set(F.doc(db, 'yz_dolu', id), { t: o.t }); b.set(F.doc(db, 'yz_me', o.uid), { t: o.t }); await b.commit(); },
    async yzCancel(uid, t) { const b = F.writeBatch(db); if (t) { b.delete(F.doc(db, 'yazilma', String(t))); b.delete(F.doc(db, 'yz_dolu', String(t))); } b.set(F.doc(db, 'yz_me', uid), { t: 0 }); await b.commit(); },
    async kmp() { const d = await F.getDoc(F.doc(db, 'dukan', 'kampaniya')); return d.exists() ? (d.data().L || []) : []; },
    async kmpPic(id) { const d = await F.getDoc(F.doc(db, 'dukan', 'kmp_' + id)); return d.exists() ? (d.data().d || '') : ''; },
    // telefon bildirişləri: sahib cihaz_s/{cihaz}, müştəri cihaz/{uid}
    async tokSave(own, tk) { await F.setDoc(own ? F.doc(db, 'cihaz_s', tk.slice(-60)) : F.doc(db, 'cihaz', auth.currentUser.uid), own ? { k: tk, e: auth.currentUser.email, c: Date.now() } : { k: tk, c: Date.now() }); },
    async tokDel(own, tk) { await F.deleteDoc(own ? F.doc(db, 'cihaz_s', tk.slice(-60)) : F.doc(db, 'cihaz', auth.currentUser.uid)); },
    async bonus() { const d = await F.getDoc(F.doc(db, 'dukan', 'bonus')); return d.exists() ? d.data() : null; },
    async shop() { const d = await F.getDoc(F.doc(db, 'dukan', 'info')); return d.exists() ? d.data() : {}; },
    signOut: async () => { try { await window.Capacitor?.Plugins?.FirebaseAuthentication?.signOut?.(); } catch (x) { } await A.signOut(auth); }
  };
}

function demoApi() {
  const day = 864e5, now = Date.now();
  return {
    onUser: cb => cb(sessionStorage.getItem('demoIn') ? { uid: 'demo', email: 'musteri@gmail.com', displayName: 'Sınaq Müştəri' } : null),
    async signIn() { sessionStorage.setItem('demoIn', 1); location.reload(); },
    async delAcc() { window.demoDel = 1; },
    watchMe(uid, cb) { const v = sessionStorage.getItem('demoReq'); cb(v ? { ph: v, st: window.demoSt || 'tesdiq' } : null); return () => { }; },
    async carByPlate(pl) { const c = (await this.cars()).find(x => normPl(x.plate) === pl); return c || null; },
    async setName(n) { USER.displayName = n; },
    async request(u, ph) { sessionStorage.setItem('demoReq', ph); location.reload(); },
    async cars() {
      if (window.demoCars) return window.demoCars;
      return [
        { id: '10-AA-001', plate: '10-AA-001', mk: 'Toyota', md: 'Camry', uy: [{ c: 'Mühərrik yağı', m: 'RAVENOL FO 5W-30 4L', t: now - 20 * day, i: ['d2'] }, { c: 'Yağ filtri', m: 'MANN W 712/75', t: now - 20 * day, i: ['d5'] }, { c: 'Hava filtri', m: 'BOSCH F 026 400 220', t: now - 20 * day, i: ['d6'] }], yr: 2018, vin: 'NUMUNE00000000001', visits: [
          { t: now - 20 * day, km: 128400, nx: 138400, items: [{ c: 'Mühərrik yağı', n: 'Mühərrik yağı: RAVENOL HLS 5W-30', m: 'RAVENOL HLS 5W-30', x: '4.5 L', s: 83 }, { c: 'Yağ filtri', n: 'Yağ filtri: MANN W 712/75', m: 'MANN W 712/75', s: 15 }, { c: 'Hava filtri', n: 'Hava filtri: BOSCH F 026 400 220', m: 'BOSCH F 026 400 220', s: 20 }], lab: 10, dm: 8, tot: 120 },
          { t: now - 190 * day, km: 118650, nx: 128650, items: ['Mühərrik yağı 5W-30 — 4.5 L', 'Yağ filtri', 'Salon filtri'] },
          { t: now - 380 * day, km: 108900, nx: 118900, items: ['Mühərrik yağı 5W-30 — 4.5 L', 'Yağ filtri'] }] },
        { id: '90-BB-002', plate: '90-BB-002', mk: 'Hyundai', md: 'Elantra', yr: 2020, pk: 'Taksi park', visits: [
          { t: now - 75 * day, km: 64200, nx: 71200, items: ['Mühərrik yağı 5W-20 — 4 L', 'Yağ filtri', 'Əyləc mayesi'] }] }
      ];
    },
    async catalog() {
      const L = [['TOTAL QUARTZ INEO MC3 5W-30 5L', 'Mühərrik yağı', 'TOTAL', 92.4, 1], ['TOTAL QUARTZ INEO MC3 5W-30 1L', 'Mühərrik yağı', 'TOTAL', 22, 1],
        ['RAVENOL FO 5W-30 4L', 'Mühərrik yağı', 'RAVENOL', 95, 1], ['PETRONAS SYNTIUM 7000 0W-20 4L', 'Mühərrik yağı', 'PETRONAS', 88, 0],
        ['SHELL HELIX ULTRA 5W-40 4L', 'Mühərrik yağı', 'SHELL', 79, 1], ['MANN W 712/75', 'Yağ filtri', 'MANN', 14, 1],
        ['BOSCH F 026 400 220', 'Hava filtri', 'BOSCH', 22, 0], ['MANN CUK 2939', 'Salon filtri', 'MANN', 28, 1]];
      return { items: L.map(([n, c, br, p, v], i) => ({ i: 'd' + i, n, c, br, p, v })) };
    },
    async ehCat() { return window.demoEh || []; },
    async openCat() { return { items: (await this.catalog()).items.map(({ i, n, c, br, v }) => ({ i, n, c, br, v: !!v })) }; },
    async foto(uid, k, d) { window.demoFoto = k ? { k, d } : null; },
    async photos() { return {}; }, ...(window.demoPark ? { parkMap: async () => window.demoPark } : {}),
    async isOwner() { await new Promise(r => setTimeout(r, window.demoOwnMs || 0)); return sessionStorage.getItem('demoOwner') === '1'; },
    async photo() { return ''; },
    async kmp() { return window.demoKmp || []; }, async kmpPic() { return window.demoPic || ''; }, async tokSave(own, tk) { window.demoTok = [own, tk]; }, async tokDel() { window.demoTok = null; }, async yzOn() { return true; }, async yzBusy() { return (window.demoBusy || []).concat(this._b ? [this._b.t] : []); }, async yzMine() { return this._b || null; }, yzWatch(t, cb) { window.demoYz = cb; return () => { }; }, async yzBook(o) { if (window.demoTaken) throw { code: 'permission-denied' }; this._b = o; }, async yzCancel() { this._b = null; },
    async bonus() { return window.demoBonus || { on: false, n: 3, t: '10% endirim', pc: 10, from: Date.now() - 200 * 864e5 }; },
    async shop() { return { ad: 'Lubezone', unvan: 'Bakı, Azərbaycan', tel: '+994 51 848 44 44', saat: 'Hər gün 09:00–19:00', xerite: 'https://maps.google.com/?q=Lubezone' }; },
    async signOut() { sessionStorage.removeItem('demoIn'); sessionStorage.removeItem('demoReq'); sessionStorage.removeItem('demoMode'); }
  };
}

/* ---------- giriş ---------- */
let phone = '';
const normPhone = v => { let d = String(v).replace(/\D/g, ''); if (d.startsWith('994')) d = d.slice(3); if (d.startsWith('0')) d = d.slice(1); return /^(10|50|51|55|60|70|77|99)\d{7}$/.test(d) && !/^(\d)\1{6}$|^1234567$|^2345678$|^7654321$|^123456/.test(d.slice(2)) ? '+994' + d : ''; }; // yalnız mobil operator kodları; 1234567, 0000000 kimi uydurma nömrələr keçmir
const normPl = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const nice = p => p.replace(/^\+994(\d{2})(\d{3})(\d{2})(\d{2})$/, '+994 $1 $2 $3 $4');
const ERR = {
  'auth/popup-closed-by-user': 'Giriş pəncərəsi bağlandı. Yenidən basın.',
  'auth/cancelled-popup-request': 'Giriş pəncərəsi bağlandı. Yenidən basın.',
  'auth/network-request-failed': 'İnternet yoxdur. Yoxlayıb yenidən cəhd edin.',
  'auth/too-many-requests': 'Çox cəhd edildi. Bir az sonra yenidən yoxlayın.'
};
const errTxt = e => ERR[e && e.code] || ('Xəta baş verdi. İnterneti yoxlayıb yenidən cəhd edin.' + (e && (e.code || e.message) ? ' [' + String(e.code || '') + ' ' + String(e.message || e.errorMessage || '').slice(0, 140) + ']' : ''));

/* uydurma məlumatlı nümunə müştəriyə görünmür; App Store / Google Play yoxlayıcısı üçün loqoya 7 dəfə basanda düyməsi çıxır */
{ let n = 0; document.querySelector('#vLogin .logo').addEventListener('click', () => { if (++n > 6) $('bDemo').hidden = false; }); }
$('bDemo').onclick = () => { sessionStorage.setItem('demoMode', '1'); sessionStorage.setItem('demoIn', 1); location.reload(); };
$('bGoogle').onclick = async () => {
  const b = $('bGoogle'), er = $('eLogin'); er.hidden = true; b.disabled = true;
  try { await api.signIn(); } catch (x) { er.textContent = errTxt(x); er.hidden = false; } finally { b.disabled = false; }
};
if (window.Capacitor?.getPlatform?.() === 'ios') { $('bApple').hidden = false; document.querySelector('[data-m=pin]').textContent = 'PIN və Face ID'; { for (const x of document.querySelectorAll('#vLogin p.mut')) if (/^Google hesabınızla/.test(x.textContent)) x.textContent = x.textContent.replace('Google hesabınızla', 'Google və ya Apple hesabınızla'); } $('kilF').setAttribute('aria-label', 'Face ID ilə aç'); $('bApple').onclick = async () => { const b = $('bApple'), er = $('eLogin'); er.hidden = true; b.disabled = true; try { await api.signInApple(); } catch (x) { if (!/cancel|1001/i.test(String(x?.message || x?.code || ''))) { er.textContent = errTxt(x); er.hidden = false; } } finally { b.disabled = false; } }; }
$('fReq').addEventListener('submit', async e => {
  e.preventDefault(); const p = normPhone($('inPhone').value), er = $('ePhone'); er.hidden = true;
  if (!p) { er.textContent = 'Nömrəni 9 rəqəmlə yazın. Məsələn: 50 123 45 67'; er.hidden = false; return; }
  const b = $('bReq'); b.disabled = true;
  try { await api.request(USER, p); if (!DEMO) oyat(); closeM(); } catch (x) { er.textContent = errTxt(x); er.hidden = false; } finally { b.disabled = false; }
});
$('goShop').onclick = e => { e.preventDefault(); document.querySelector('.bar [data-t=tShop]').click(); };
$('bOut').onclick = async () => { lsS('lzPin', null); lsS('lzPinAsk', null); lsS('lzFp', null); $('kil').hidden = true; if (tokNow) { try { await api.tokDel(...tokNow); } catch (e) { } tokNow = null; } await pushOff(); await api.signOut(); if (DEMO) location.reload(); };

/* ---------- bölmələr ---------- */
document.querySelector('.bar').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  { const o = document.querySelector('.bar .on')?.dataset.t; if (!tabN && o && o !== b.dataset.t) { tabY.push(o); if (tabY.length > 20) tabY.shift(); } }
  document.querySelectorAll('.bar button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(t => t.hidden = t.id !== b.dataset.t);
  window.scrollTo({ top: 0 });
  if (b.dataset.t === 'tShop') { if (!$('cats').children.length) loadShop(); else { const o = catAt; catLoad().then(() => { if (catAt !== o) drawShop(); }).catch(() => { }); } }
  if (b.dataset.t === 'tInfo') loadInfo();
});
/* telefonun geriyə düyməsi (tətbiqdə): açıq pəncərə → əvvəlki bölmə → ana səhifə → (sahibdə) seçim pəncərəsi. false = tətbiq arxa plana keçir */
const tabY = []; let tabN = false;
let evC = false; /* geriyə iki dəfə basıb çıxıb */ let geriT = 0; const geriX = () => { if (Date.now() - geriT < 2500) { evC = true; return false; } geriT = Date.now(); let d = $('geriM'); if (!d) { d = document.createElement('div'); d.id = 'geriM'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#10201c;color:#fff;border:1px solid #f4b400;padding:12px 18px;border-radius:12px;font-size:16px;z-index:999;white-space:nowrap'; d.textContent = 'Çıxmaq üçün bir də geriyə basın'; document.body.append(d); } d.hidden = false; clearTimeout(geriX.h); geriX.h = setTimeout(() => d.hidden = true, 2200); return true; };
window.lzGeri = () => {
  if (!$('kil').hidden) return geriX();
  if (avK || avB || kNow || pOpen || cOpen || mOpen) { history.back(); return true; }
  if ($('vMain').hidden) return geriX();
  const c = document.querySelector('.bar .on')?.dataset.t;
  if (c === 'tCars' && carSel !== null) { history.back(); return true; }
  while (tabY.length) { const t = tabY.pop(); if (t !== c) { tabN = true; goT(t); tabN = false; return true; } }
  if (c !== 'tHome') { tabN = true; goT('tHome'); tabN = false; return true; }
  if (!$('bSale').hidden) { $('bSale').click(); return true; }
  return geriX();
};
/* brauzerdə (tətbiqdən kənar) telefonun geriyə düyməsi də eyni qayda ilə işləyir: hər toxunuşda ehtiyat addım qoyulur, geriyə basanda lzGeri() həll edir */
if(!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())){let n=0,bye=false;const arm=()=>{if(n<4&&!bye){n++;try{history.pushState({g:1},'')}catch(e){}}};
  addEventListener('pointerup',arm,true);addEventListener('keydown',e=>{if(e.key!=='Escape')arm()},true);
  window.lzTrap=()=>{if(bye){history.back();return}n=Math.max(0,n-1);if(window.lzGeri()){if(n<2)arm()}else{bye=true;setTimeout(()=>{bye=false;n=0},1500);history.back()}}}

const goT = t => document.querySelector('.bar [data-t=' + t + ']').click();

/* xidmətlərimiz (ana səhifə): c = Məhsullar bölməsindəki kateqoriya */
const XID = [
  { i: '🛢️', t: 'Mühərrik yağının dəyişilməsi', x: 'Yağ və yağ filtri birlikdə dəyişilir. Maşınınıza uyğun yağı seçməyə kömək edirik.', c: 'Mühərrik yağı' },
  { i: '⚙️', t: 'Sürətlər qutusunun yağının dəyişilməsi', x: 'Qutunun yağı və filtri. Maşınınıza hansı yağın uyğun olduğunu deyirik.', c: 'Sürət qutusu yağı' },
  { i: '🌬️', t: 'Filtrlərin dəyişilməsi', x: 'Hava, salon və yanacaq filtrləri.', c: 'Hava filtri' },
  { i: '❄️', t: 'Antifrizin dəyişilməsi', x: 'Mühərrik yayda qızmasın, qışda donmasın.', c: 'Antifriz' },
  { i: '🔩', t: 'Ehtiyat hissələrinin satışı', x: 'Əyləc, asqı, sükan, stupitsa, kəmər və digər hissələr. Axtardığınızı tapmasanız, zəng edin: 050 999 44 99', c: 'Hamısı', e: 1, w: 'Salam! Maşınıma ehtiyat hissəsi axtarıram: ' },
];
function xidDraw() {
  $('xid').innerHTML = XID.map((s, i) => `<div class="card xd"><span class="xi" aria-hidden="true">${s.i}</span><div><h3>${s.t}</h3><p>${s.x}</p><div class="xb">${!s.w ? '' : `<a class="wa" href="${waUrl(s.w, 1)}" target="_blank" rel="noopener">WhatsApp</a>`}<button type="button" class="ghost" data-xc="${i}">Məhsullara bax</button></div></div></div>`).join('');
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goT(b.dataset.go); });
const homeTip = () => { $('hTip').hidden = !!(ME && ME.st !== 'redd' && CARS.length); };
$('xid').addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if ((b = q('[data-xc]'))) { const c = XID[+b.dataset.xc].c; bolQoy(XID[+b.dataset.xc].e ? 'eh' : 'yag'); cat = c; N = 40; $('q').value = ''; const had = $('cats').children.length; goT('tShop'); if (had) { [...$('cats').children].forEach(x => x.classList.toggle('on', x.dataset.c === c)); drawShop(); } } });

/* yağ dəyişmə vaxtının təxmini: əvvəlki gəlişlərə görə gündəlik yürüş (azı 20 gün fərqli iki gəliş), yoxdursa gündə 77 km (köhnə tarixçənin medianı); müştəri indiki yürüşü yazıbsa, ondan */
const DAY = 864e5, toKm = (v, u) => v == null || v === '' ? null : +v * (u === 'mi' ? 1.609344 : 1);
const kmAll = () => { try { return JSON.parse(localStorage.getItem('lzKm_' + USER.uid) || '{}'); } catch (e) { return {}; } };
const kmMy = (c, v) => { const x = USER && kmAll()[normPl(c.plate || c.id)]; return x && x.v === v.t ? x : null; }; // yalnız həmin gəlişdən sonrakı yürüş sayılır
function due(c) {
  const V = [...(c.visits || [])].sort((a, b) => b.t - a.t), v = V.find(x => x.km && x.nx); if (!v || v !== V.find(x => x.nx) || (v.ko === 'hev') !== (v.nko === 'hev') || V.some(x => x.t > v.t && (x.items || []).some(i => (i.c || '') === 'Mühərrik yağı' || /^Mühərrik yağı/.test(i.n || i)))) return null; // sonra yağ dəyişilib, amma növbəti yazılmayıb: köhnə rəqəmlə xatırlatma getməsin
  const k = toKm(v.km, v.ku), n = toKm(v.nx, v.nu || v.ku); if (!(n > k) || n - k > 40000) return null;
  const o = V.find(x => x.km && (x.ko === 'hev') === (v.ko === 'hev') && toKm(x.km, x.ku) < k && v.t - x.t >= 20 * DAY && v.t - x.t < 730 * DAY);
  let q = o ? (k - toKm(o.km, o.ku)) / ((v.t - o.t) / DAY) : 0; if (!(q >= 8 && q <= 300)) q = 77;
  const my = kmMy(c, v); let t = v.t, from = k; // müştərinin yazdığı indiki yürüş
  if (my) { const w = toKm(my.km, v.ku), dd = (my.t - v.t) / DAY; if (dd >= 10 && (w - k) / dd >= 3) q = Math.min(300, (w - k) / dd); t = my.t; from = w; }
  const left = n - from;
  return { at: t + Math.min(365, Math.max(0, left) / q) * DAY, warn: t + Math.min(350, Math.max(0, left - 500) / q) * DAY, key: normPl(c.plate || c.id) + '_' + v.t + (my ? '_' + my.t : ''), plate: c.plate || c.id, nx: koL(v.nko) + fmtKm(v.nx, v.nu || v.ku), v, my, left: Math.round(v.ku === 'mi' ? left / 1.609344 : left) };
}
/* telefonda xatırlatma: tətbiq bağlı olanda da gəlir, internet lazım deyil */
const LN = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.LocalNotifications;
const at11 = t => { const d = new Date(t); d.setHours(11, 0, 0, 0); return d.getTime(); };
const nid = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h) % 2e9 + 1; };
const remOff = () => { try { return localStorage.getItem('lzRemOff') === '1'; } catch (e) { return false; } };
const remClear = async () => { try { const p = (await LN.getPending()).notifications || []; if (p.length) await LN.cancel({ notifications: p.map(x => ({ id: x.id })) }); } catch (e) { } };
const remSet = async on => { try { on ? localStorage.removeItem('lzRemOff') : localStorage.setItem('lzRemOff', '1'); } catch (e) { } if (!on) { $('rem').hidden = true; await remClear(); } else { await iosAsk(); await remind(true); } if (mOpen === 'rem') await remDraw(on); };
async function remDraw(asked, kAsk) {
  let p = 'denied'; try { p = (await LN.checkPermissions()).display; } catch (e) { } if (mOpen !== 'rem') return;
  const on = p === 'granted' && !remOff(), kO = kOff() || p !== 'granted';
  $('mInfo').innerHTML = `<p style="margin:0">Yağ dəyişmə xatırlatması: <b>${on ? 'açıqdır' : 'bağlıdır'}</b></p><p class="mut">${on ? 'Yağ dəyişmə vaxtı yaxınlaşanda bildiriş gələcək. Ayda bir dəfə də yürüşə baxmağı xatırladacağıq.' : 'Bildiriş gəlmir. Açsanız, yağ dəyişmə vaxtı yaxınlaşanda sizə xəbər verəcəyik.'}</p>${asked && !on ? '<p class="err">Telefon icazə vermədi. Telefonun ayarlarında Lubezone üçün bildirişləri açın.</p>' : ''}<button type="button" class="${on ? 'ghost wide' : 'pri'}" data-rem="${on ? 0 : 1}">${on ? 'Xatırlatmanı bağla' : 'Xatırlatmanı aç'}</button>${FM && (IOS || p === 'granted') ? `<p style="margin:22px 0 0">Kampaniya xəbərləri: <b>${kO ? 'bağlıdır' : 'açıqdır'}</b></p>${IOS ? `<p class="mut">${kO ? 'Razısınızsa, Lubezone-un endirim və kampaniya xəbərlərini telefonunuza bildiriş kimi göndərəcəyik. İstədiyiniz vaxt burada bağlaya bilərsiniz.' : 'Endirim və kampaniya xəbərləri bildiriş kimi gəlir. İstəməsəniz, bağlayın.'}</p>${kAsk ? '<p class="err">Telefon icazə vermədi. Telefonun ayarlarında Lubezone üçün bildirişləri açın.</p>' : ''}` : ''}<button type="button" class="ghost wide" data-koff="${kO ? 0 : 1}">${kO ? (IOS ? 'Razıyam, kampaniya xəbərlərini aç' : 'Kampaniya xəbərlərini aç') : 'Kampaniya xəbərlərini bağla'}</button>` : ''}`;
}
async function remind(ask) {
  const box = $('rem'); $('mRem').hidden = !LN; if (!LN || remOff()) { box.hidden = true; return; }
  const D = CARS.map(due).filter(Boolean); if (!CARS.length) { box.hidden = true; return; }
  let p = 'denied'; try { p = (await LN.checkPermissions()).display; if (ask && p !== 'granted') p = (await LN.requestPermissions()).display; } catch (e) { box.hidden = true; return; }
  if (p !== 'granted') { box.hidden = true; if (ask) return; box.innerHTML = '<p><b>Yağ dəyişmə vaxtını xatırladaq?</b></p><p class="mut">Vaxt yaxınlaşanda telefonunuza bildiriş gələcək.</p><button class="pri" type="button" id="bRem">Xatırlat</button><button class="lnk" type="button" id="bRemNo">Lazım deyil</button>'; box.hidden = false; $('bRem').onclick = async () => { await iosAsk(); remind(true); }; $('bRemNo').onclick = () => remSet(false); return; }
  let done = {}; try { done = JSON.parse(localStorage.getItem('lzRem') || '{}'); } catch (e) { }
  const now = Date.now(), N = [];
  for (const d of D) {
    const add = (k, t, body) => { let w = at11(t); if (w <= now) { if (done[k]) return; w = at11(now + DAY); done[k] = w; } N.push({ id: nid(k), title: 'Yağ dəyişmə vaxtı yaxınlaşır', body, isExactNotification: false, schedule: { at: new Date(w), allowWhileIdle: true } }); };
    if (now < d.at) { add(d.key + 'a', d.warn, d.plate + ': növbəti yağ dəyişmə ' + d.nx + '. Təxminən 500 km qalıb, spidometrə baxın.'); add(d.key + 'b', d.at, d.plate + ': yağ dəyişmə vaxtı çatıb (' + d.nx + '). Lubezone sizi gözləyir.'); }
    else add(d.key + 'b', d.at, d.plate + ': yağ dəyişmə vaxtı keçmiş ola bilər (' + d.nx + '). Spidometrə baxın.');
  }
  if (YZ && !YZ.off && YZ.st === 'ok' && YZ.t - 72e5 > now) N.push({ id: nid('yz' + YZ.t), title: 'Bu gün servisə yazılmısınız', body: yzTx(YZ.t) + '. ' + YZ.pl + ' · Lubezone', isExactNotification: false, schedule: { at: new Date(YZ.t - 72e5), allowWhileIdle: true } });
  // ayda bir: yürüşə baxmağı xatırlat (başqa bildirişə 7 gündən yaxındırsa, həmin ay getmir)
  let mon = 0; try { mon = +localStorage.getItem('lzMon') || 0; if (!mon) { mon = now; localStorage.setItem('lzMon', String(mon)); } } catch (e) { mon = now; }
  for (let i = Math.floor((now - mon) / (30 * DAY)) + 1, e = i + 6; i < e; i++) { const w = at11(mon + i * 30 * DAY); if (w <= now || N.some(x => Math.abs(x.schedule.at.getTime() - w) < 7 * DAY)) continue; N.push({ id: nid('mon' + i), title: 'Yürüşə baxdınız?', body: CARS.length > 1 ? 'Maşınlarınızın yağ dəyişmə vaxtını unutmayın. Spidometrə baxın, indiki yürüşü tətbiqdə yazın.' : (CARS[0].plate || CARS[0].id) + ': yağ dəyişmə vaxtını unutmayın. Spidometrə baxın, indiki yürüşü tətbiqdə yazın.', isExactNotification: false, schedule: { at: new Date(w), allowWhileIdle: true } }); }
  try { const old = (await LN.getPending()).notifications || []; const keep = new Set(Object.entries(done).filter(([, w]) => w > now).map(([k]) => nid(k))); const rm = old.filter(x => !keep.has(x.id)).map(x => ({ id: x.id })); if (rm.length) await LN.cancel({ notifications: rm }); if (N.length) await LN.schedule({ notifications: N }); localStorage.setItem('lzRem', JSON.stringify(done)); } catch (e) { box.hidden = true; return; }
  box.hidden = true;
}

/* serverdən gələn bildirişlər (tətbiq bağlı olanda da): sahibə yeni yazılma, müştəriyə cavab */
const FM = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.FirebaseMessaging; let tokNow = null;
/* iPhone: çıxanda və hesab silinəndə kampaniya mövzusundan çıxılır, bildiriş kodu silinir; internet yoxdursa gözlətmir */
async function pushOff() { if (!IOS) return; lsS('lzKmpOff', null); if (!FM) return; const q = f => Promise.race([Promise.resolve().then(f).catch(() => { }), new Promise(z => setTimeout(z, 2500))]); await q(() => FM.unsubscribeFromTopic({ topic: 'hami' })); await q(() => FM.deleteToken()); }
/* iPhone: bildiriş icazəsi girişdə yox, yalnız müştəri xatırlatmanı və ya kampaniyanı açanda soruşulur */
async function iosAsk() { if (!IOS || !LN) return false; try { if ((await LN.requestPermissions()).display !== 'granted') return false; } catch (e) { return false; } pushReg(OWNR(), false); return true; }
async function pushReg(own, ask) {
  if (!FM) return; if (IOS && ask && !$('kil').hidden) { while (!$('kil').hidden) await new Promise(z => setTimeout(z, 500)); if (!USER) return; } // iPhone-da icazə pəncərəsi PIN ekranını örtməsin
  try {
    let p = (await FM.checkPermissions()).receive; if (p !== 'granted' && ask) p = (await FM.requestPermissions()).receive; if (p !== 'granted') return;
    if (window.Capacitor.getPlatform() === 'android') await FM.createChannel({ id: 'yazilma', name: 'Servisə yazılma', description: 'Yeni sorğular və cavablar', importance: 5, vibration: true, visibility: 1 });
    const { token } = await FM.getToken(); if (!token) return; await api.tokSave(own, token); tokNow = [own, token];
  } catch (e) { console.warn('push', e); }
}
if (FM) {
  FM.addListener('notificationActionPerformed', e => { const d = e.notification?.data || {}; if (['yazilma', 'musteri', 'sifaris'].includes(d.sehife)) location.href = '../satis/#' + d.sehife; else if (d.sehife === 'kampaniya') { const go = () => $('vMain').hidden ? setTimeout(go, 600) : kLoad(d.id); go(); } else if (d.sehife === 'cavab') { goT('tHome'); if (USER) yzLoad().then(yzDraw); } });
  FM.addListener('notificationReceived', e => { const n = e.notification || {}; if (LN && n.title) LN.schedule({ notifications: [{ id: nid('fm' + Date.now()), title: n.title, body: n.body || '', channelId: 'yazilma', isExactNotification: false, extra: n.data || {}, schedule: { at: new Date(Date.now() + 500), allowWhileIdle: true } }] }).catch(() => { }); if (USER) yzLoad().then(yzDraw); });
  if (LN) LN.addListener('localNotificationActionPerformed', e => { const h = e.notification?.extra?.sehife; if (['yazilma', 'musteri', 'sifaris'].includes(h)) location.href = '../satis/#' + h; });
}

/* kampaniyalar: tətbiq açılanda oxunmayan kampaniya ekrana çıxır, ✕ basılanda bir də çıxmır; hamısı ⋮ → Kampaniyalar */
let KMP = [], kNow = null;
const kSeen = () => { try { return JSON.parse(localStorage.getItem('lzKmp') || '[]'); } catch (e) { return []; } }, kKey = k => k.id + ':' + (k.v || 1);
const kFmt = t => { const x = new Date(t + 144e5); return String(x.getUTCDate()).padStart(2, '0') + '.' + String(x.getUTCMonth() + 1).padStart(2, '0') + '.' + x.getUTCFullYear(); };
function kShow(k) {
  kNow = k; $('kT').textContent = k.t; $('kX').textContent = k.x || ''; $('kU').textContent = k.u ? kFmt(k.u) + ' tarixinədək' : ''; const p = $('kP'); p.hidden = true; p.replaceChildren();
  $('kW').href = waUrl('Salam! "' + k.t + '" kampaniyası haqqında soruşmaq istəyirəm.');
  $('kD').hidden = false; document.body.style.overflow = 'hidden'; $('kC').focus(); history.pushState({ k: 1 }, '');
  if (k.p) api.kmpPic(k.id).then(d => { if (kNow === k && /^data:image\/(jpeg|png|webp);base64,/.test(d)) { const im = new Image(); im.alt = ''; im.src = d; p.replaceChildren(im); p.hidden = false; } }).catch(() => { });
}
const hideK = () => { const k = kNow; kNow = null; $('kD').hidden = true; if (!cOpen && !mOpen && !pOpen) document.body.style.overflow = ''; if (k) try { localStorage.setItem('lzKmp', JSON.stringify([...new Set([...kSeen(), kKey(k)])].slice(-60))); } catch (e) { } setTimeout(kNext, 350); };
const closeK = () => { if (kNow) history.back(); };
function kNext() { if (!$('kil').hidden) { setTimeout(kNext, 800); return; } if (kNow || cOpen || mOpen || pOpen || $('vMain').hidden) return; const S = new Set(kSeen()), k = KMP.find(x => !S.has(kKey(x))); if (k) kShow(k); }
async function kLoad(id) { if (GUEST) return; try { const now = Date.now(); KMP = (await api.kmp()).filter(k => k.on && k.t && (!k.f || k.f <= now) && (!k.u || k.u + DAY > now)); } catch (e) { return; } $('mKmp').hidden = $('bKmp').hidden = !KMP.length; const k = id && KMP.find(x => x.id === id); if (k && !kNow) kShow(k); else kNext(); }
$('bKmp').onclick = () => KMP.length === 1 ? kShow(KMP[0]) : openM('kmp');
$('kC').onclick = closeK; $('kD').addEventListener('click', e => { if (e.target.id === 'kD') closeK(); });
/* kampaniya bildirişləri: "hami" mövzusuna yazılma; iPhone-da yalnız müştəri özü açanda (Apple 4.5.4) */
const kOff = () => { try { const v = localStorage.getItem('lzKmpOff'); return IOS ? v !== '0:' + USER?.uid : v === '1'; } catch (e) { return false; } };
async function kSub() { if (!FM || iosDemo) return; try { if ((await FM.checkPermissions()).receive !== 'granted') return; if (window.Capacitor.getPlatform() === 'android') await FM.createChannel({ id: 'kampaniya', name: 'Kampaniyalar', description: 'Endirim və kampaniya xəbərləri', importance: 4 }); if (kOff()) await FM.unsubscribeFromTopic({ topic: 'hami' }); else await FM.subscribeToTopic({ topic: 'hami' }); } catch (e) { console.warn('topic', e); } }

/* tətbiqin kilidi: 4 rəqəmli PIN + telefonun barmaq izi / üz tanıması. PIN yalnız bu telefonda, qarışdırılmış (hash) saxlanır; unudulsa, yenidən Google ilə girilir */
const KLD = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Kilid;
const bio = t => window.Capacitor?.getPlatform?.() === 'ios' ? t.replace(/[Bb]armaq izi və ya üz tanıma(?= ilə)|[Bb]armaq izi və ya üz(?= ilə)|[Bb]armaq izi(?!ni)/g, 'Face ID').replace(/[Bb]armaq izini/g, 'Face ID-ni') : t; // iPhone-da "barmaq izi" əvəzinə
const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
const pinH = async (salt, p) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + p)))].map(x => x.toString(16).padStart(2, '0')).join('');
const IOS = window.Capacitor?.getPlatform?.() === 'ios', iosDemo = IOS && DEMO; // iPhone-da hesabsız nümunə PIN və bildiriş icazəsi istəmir
const kilMust = !!window.Capacitor?.isNativePlatform?.() && !IOS; // Android tətbiqində PIN məcburidir; iPhone-da girişdən sonra bir dəfə təklif olunur, saytda istəyə bağlı
let kilM = '', kilP = '', kil1 = '', kilB = false, kilT = 0, kilX = 0, kilTil = 0, kilFp = false;
const kilMsg = (t, e) => { $('kilE').textContent = t; $('kilE').className = e ? 'err' : 'mut'; };
const kilDots = () => { [...$('kilD').children].forEach((x, i) => x.className = i < kilP.length ? 'on' : ''); };
const kilUn = () => { $('kil').hidden = true; kilP = ''; try { sessionStorage.setItem('lzUn', '1'); } catch (e) { } };
// barmaq izi yalnız istifadəçi razı olanda işləyir (lzFp: 1 = bəli, 0 = xeyr, yoxdur = hələ soruşulmayıb); PIN yazılandan sonra bir dəfə soruşulur
const fpOn = () => !!KLD && lsG('lzFp') === '1';
async function kilFin() { if (KLD && lsG('lzFp') == null) { let v = false; try { v = !!(await KLD.yoxla()).var; } catch (e) { } if (v) { kilView('sual'); return; } } kilUn(); if (mOpen === 'pin') pinDraw(); }
async function fpAns(y) { if (kilB) return; if (y) { kilB = true; try { await KLD.ac({ basliq: 'Lubezone', metn: bio('Barmaq izi və ya üz ilə təsdiqləyin') }); } catch (e) { kilMsg('Alınmadı. Yenidən basın və ya "Xeyr" seçin.', 1); return; } finally { setTimeout(() => kilB = false, 500); } } lsS('lzFp', y ? '1' : '0'); kilUn(); if (mOpen === 'pin') pinDraw(); }
async function kilBio() { if (kilB || !KLD || kilM !== 'ac' || $('kil').hidden) return; kilB = true; try { await KLD.ac({ basliq: 'Lubezone', metn: bio('Barmaq izi və ya üz ilə girin') }); kilUn(); } catch (e) { } finally { setTimeout(() => kilB = false, 500); } }
function kilView(m) { // ac = giriş, yeni = PIN qoy, tekrar = bir də yaz, sual = barmaq izi olsunmu
  { const q = m === 'sual'; $('kilS').hidden = !q; $('kilD').hidden = $('kilK').hidden = q; if (q) { kilM = m; kilP = ''; $('kilH').textContent = bio('Barmaq izi ilə giriş olsun?'); kilMsg(bio('Növbəti dəfə PIN yazmadan, barmaq izi və ya üz tanıma ilə girəcəksiniz. PIN kodunuz da qalır.')); $('kilN').hidden = true; $('kil').hidden = false; return; } }
  kilM = m; kilP = ''; kilDots(); $('kilH').textContent = m === 'ac' ? 'PIN kodu yazın' : m === 'yeni' ? (lsG('lzPin') ? 'Yeni PIN seçin' : 'PIN kod seçin') : 'PIN-i bir də yazın'; kilMsg(m !== 'yeni' ? '' : IOS && !lsG('lzPin') ? 'İstəsəniz, tətbiqi PIN ilə qoruyun. 4 rəqəm seçin.' : 'Tətbiqə girmək üçün 4 rəqəm seçin');
  $('kilF').style.visibility = m === 'ac' && KLD && kilFp ? 'visible' : 'hidden'; $('kilN').textContent = m === 'ac' ? 'PIN-i unutdum' : IOS && !lsG('lzPin') ? 'İndi yox' : 'Ləğv et'; $('kilN').hidden = m !== 'ac' && kilMust && !lsG('lzPin'); $('kilN').dataset.s = ''; $('kil').hidden = false;
}
async function kilKey(k) {
  if (kilM === 'sual' || kilTil > Date.now()) return; if (k === 'x') { kilP = kilP.slice(0, -1); kilDots(); return; } if (kilP.length >= 4) return; kilP += k; kilDots(); if (kilP.length < 4) return;
  const p = kilP; await new Promise(z => setTimeout(z, 120));
  if (kilM === 'yeni') { kil1 = p; kilView('tekrar'); return; }
  if (kilM === 'tekrar') { if (p !== kil1) { kilView('yeni'); kilMsg('Eyni olmadı. Yenidən seçin.', 1); return; } const s = Math.random().toString(36).slice(2) + Date.now(); lsS('lzPin', s + '.' + await pinH(s, p)); lsS('lzPinAsk', '1'); kil1 = ''; await kilFin(); return; }
  const [s, h] = String(lsG('lzPin') || '.').split('.'); if (await pinH(s, p) === h) { kilX = 0; await kilFin(); return; }
  kilX++; kilP = ''; kilDots(); $('kilD').classList.add('sh'); setTimeout(() => $('kilD').classList.remove('sh'), 450);
  if (kilX % 5 === 0) { kilTil = Date.now() + 3e4; kilMsg('Çox səhv oldu. 30 saniyə gözləyin.', 1); setTimeout(() => kilMsg(''), 3e4); } else kilMsg('PIN səhvdir', 1);
}
const kilShow = () => { if (!lsG('lzPin')) return; try { if (sessionStorage.getItem('lzUn')) return; } catch (e) { } if (!$('kil').hidden && kilM !== 'sual') return; kilFp = false; kilView('ac'); if (fpOn()) KLD.yoxla().then(x => { kilFp = !!x.var; $('kilF').style.visibility = kilFp ? 'visible' : 'hidden'; if (kilFp) setTimeout(kilBio, 250); }).catch(() => { }); };
const pinDraw = () => { const on = !!lsG('lzPin'); $('mInfo').innerHTML = bio(`<p style="margin:0">Vəziyyət: <b>${on ? 'qoşulub' : 'qoşulmayıb'}</b></p><p class="mut">${on ? 'Tətbiq açılanda PIN' + (fpOn() ? ' və ya barmaq izi' : '') + ' istəyir.' : 'Tətbiqi yalnız siz açın: 4 rəqəmli PIN seçin' + (KLD ? ', sonra barmaq izi və ya üz tanıma ilə də girə bilərsiniz' : '') + '.'}</p><button type="button" class="pri" data-pin="yeni">${on ? 'PIN-i dəyiş' : 'PIN qoy'}</button>${KLD && on ? `<p style="margin:22px 0 0">Barmaq izi ilə giriş: <b>${fpOn() ? 'açıqdır' : 'bağlıdır'}</b></p><button type="button" class="ghost wide" data-pin="fp">${fpOn() ? 'Barmaq izini söndür' : 'Barmaq izini aç'}</button>` : ''}${kilMust ? '' : `<button type="button" class="${on ? 'ghost wide' : 'lnk'}" data-pin="${on ? 'sil' : 'sonra'}">${on ? 'PIN-i söndür' : 'Sonra'}</button>`}`); };
const pinOffer = () => setTimeout(() => { if (kilMust || IOS || lsG('lzPin') || lsG('lzPinAsk') || !$('bSale').hidden || kNow || mOpen || cOpen || pOpen || $('vMain').hidden || !CARS.length) return; lsS('lzPinAsk', '1'); openM('pin'); }, 2500);
$('kilK').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) b.dataset.k === 'f' ? kilBio() : kilKey(b.dataset.k); });
document.addEventListener('keydown', e => { if ($('kil').hidden) return; if (/^\d$/.test(e.key)) kilKey(e.key); else if (e.key === 'Backspace') kilKey('x'); });
$('kilS').addEventListener('click', e => { const b = e.target.closest('[data-fp]'); if (b) fpAns(b.dataset.fp === '1'); });
$('kilN').onclick = async () => { if (kilM !== 'ac') { if (IOS) lsS('lzPinAsk', '1'); $('kil').hidden = true; return; } const b = $('kilN'); if (!b.dataset.s) { b.dataset.s = '1'; b.textContent = IOS ? 'PIN silinsin, hesabımla yenidən girim' : 'PIN silinsin, Google ilə yenidən girim'; return; } await $('bOut').onclick(); };
kilShow();
document.addEventListener('visibilitychange', () => { if (document.hidden) { kilT = Date.now(); return; } if (kilT && Date.now() - kilT > 6e4 && !kilB) { try { sessionStorage.removeItem('lzUn'); } catch (e) { } kilShow(); } });

/* maşınlar */
let CARS = [], BON = null, YZ = null, YZON = false;
/* onlayn yazılma: hər 30 dəqiqəyə bir maşın, 09:00-17:30, Bakı vaxtı (UTC+4) */
const BK = 144e5, HALF = 18e5, GUN = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
const yzD = t => { const d = new Date(t + BK); return { g: GUN[d.getUTCDay()], d: String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'), h: String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') }; };
const yzTx = t => { const x = yzD(t); return x.g + ', ' + x.d + ', saat ' + x.h; };
function yzDraw() {
  const b = $('yz'); if (!b) return; b.hidden = !YZ; if (!YZ) return;
  const wa = (t, l) => `<a class="wa" href="${waUrl(t)}" target="_blank" rel="noopener">${l}</a>`, inf = esc([YZ.pl, YZ.is].filter(Boolean).join(' · ')), ok = YZ.st === 'ok';
  b.className = 'card yzc ' + (YZ.off ? 'no' : ok ? 'ok' : 'gz');
  b.innerHTML = YZ.off ? `<b>✕ İmtina olundu</b><p>${esc(yzTx(YZ.t))}. Bu vaxta gəlməyin. Başqa vaxt seçin və ya bizə yazın.</p><div class="yza">${wa('Salam! ' + yzTx(YZ.t) + ' üçün yazılmam qəbul olunmadı. Nə vaxt gələ bilərəm?', 'WhatsApp ilə yaz')}<button type="button" class="ghost" data-yzok>Bağla</button></div>`
    : ok ? `<b>✓ Təsdiqləndi: ${esc(yzTx(YZ.t))}</b><p>${inf}. Sizi gözləyirik.</p><button type="button" class="ghost" data-yzx>Ləğv et</button>`
    : `<b>⏳ Təsdiq gözlənilir</b><p>${esc(yzTx(YZ.t))}. ${inf}. Biz təsdiqləməyincə gəlməyin. Cavab burada görünəcək.</p><button type="button" class="ghost" data-yzx>Ləğv et</button>`;
}
let yzUn = null;
const yzOnv = () => { if (yzUn) yzUn(); yzUn = null; if (YZ && !YZ.off) { const t = YZ.t; yzUn = api.yzWatch(t, x => { if (!YZ || YZ.t !== t) return; YZ = x; yzDraw(); remind().catch(() => { }); }); } };
async function yzLoad() { try { YZON = await api.yzOn(); YZ = await api.yzMine(USER.uid); yzOnv(); } catch (e) { } }
const oyat = () => { try { fetch('https://script.google.com/macros/s/AKfycbySUHkih-kw8ORXdLa7mXv8R1PzuJVhaU4WWcKmp4-Ovznh_Doi2k_sIeZq0X7rFFyamw/exec?t=' + Date.now(), { mode: 'no-cors', keepalive: true, cache: 'no-store' }).catch(() => { }); } catch (e) { } }; // bildiriş göndərəni dərhal oyadır (yoxsa dəqiqədə bir baxır)
let yzS = null; const YZI = ['Yağ dəyişmə', 'Filtr dəyişmə', 'Sürətlər qutusu yağı', 'Antifriz', 'Əyləc', 'Baxış', 'Digər'];
// servisdə hələ olmamış müştəri: maşını özü yazır, sahib təsdiqləyir
$('cars').addEventListener('submit', e => { if (e.target.id !== 'fNw') return; e.preventDefault(); const pl = $('nwPl').value.toUpperCase().replace(/\s+/g, '').trim(), md = $('nwMd').value.replace(/\s+/g, ' ').trim(), er = $('nwE'); er.hidden = true;
  if (normPl(pl).length < 4 || normPl(pl) === '10AA123') { er.textContent = 'Nömrə nişanını yazın. Məsələn: 10-AA-123'; er.hidden = false; $('nwPl').focus(); return; } if (md.length < 2) { er.textContent = 'Maşının markasını və modelini yazın.'; er.hidden = false; $('nwMd').focus(); return; }
  openYz({ plate: pl, id: pl, nw: md }); });
async function openYz(c) {
  const head = `<div class="cplate"><span class="plate" id="cName">${esc(c.plate || c.id)}</span></div><div class="vhd"><b>Servisə yazıl</b></div>`;
  $('cBody').innerHTML = head + '<div class="empty">Yüklənir…</div>'; cOpen = c; $('cD').hidden = false; document.body.style.overflow = 'hidden'; $('cX').focus(); history.pushState({ c: 1 }, '');
  if (YZ && !YZ.off && YZ.t > Date.now()) { $('cBody').innerHTML = head + `<p>Sizin yazılmanız var: <b>${esc(yzTx(YZ.t))}</b> (${YZ.st === 'ok' ? 'təsdiqlənib' : 'təsdiq gözləyir'}). Vaxtı dəyişmək üçün əvvəlcə onu ləğv edin.</p>`; return; }
  let busy; try { busy = new Set(await api.yzBusy()); } catch (x) { if (cOpen === c) $('cBody').innerHTML = head + '<div class="empty">Məlumat yüklənmədi. İnterneti yoxlayın.</div>'; return; }
  if (cOpen !== c) return; const d0 = Math.floor((Date.now() + BK) / DAY) * DAY - BK, days = [];
  for (let i = 0; i < 14; i++) { const S = []; for (let k = 18; k < 36; k++) { const t = d0 + i * DAY + k * HALF; if (t > Date.now() + 36e5) S.push({ t, b: busy.has(t) }); } if (S.length) days.push(S); }
  yzS = { c, head, days, di: Math.max(0, days.findIndex(S => S.some(x => !x.b))), t: 0, is: YZI[0] }; yzForm();
}
function yzForm(err) {
  const { days, di, t, is, head } = yzS;
  $('cBody').innerHTML = head + `<h3>Gün</h3><div class="chips yzd">${days.map((S, i) => { const x = yzD(S[0].t), f = S.filter(y => !y.b).length; return `<button type="button" data-yd="${i}" class="${i === di ? 'on' : ''}"${f ? '' : ' disabled'}>${x.g}<small>${x.d}${f ? '' : ' · dolu'}</small></button>`; }).join('')}</div>
    <h3>Saat</h3><div class="yzt">${days[di].map(y => `<button type="button" data-yt="${y.t}" class="${y.t === t ? 'on' : ''}"${y.b ? ' disabled aria-label="' + yzD(y.t).h + ' doludur"' : ''}>${yzD(y.t).h}</button>`).join('')}</div>
    <h3>Nə edək?</h3><div class="chips yzi">${YZI.map(n => `<button type="button" data-yi="${n}" class="${n === is ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${err ? `<p class="err">${esc(err)}</p>` : ''}<p class="mut" style="margin:14px 0 0">Sorğunu biz təsdiqləyəndən sonra gəlin.</p><button type="button" class="pri" id="yzGo"${t ? '' : ' disabled'}>${t ? esc(yzTx(t)) + ' — sorğu göndər' : 'Saat seçin'}</button>`;
  const on = $('cBody').querySelector('.yzd .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
}
async function yzGo() {
  const { c, t, is } = yzS, o = { t, uid: USER.uid, ph: ME.ph, ad: String(USER.displayName || '').slice(0, 60), pl: String(c.plate || c.id).slice(0, 15), is: c.nw ? [is, c.nw, 'yeni müştəri'].join(' · ').slice(0, 120) : is, c: Date.now() }; $('yzGo').disabled = true; $('yzGo').textContent = 'Göndərilir…';
  try { await api.yzBook(o); if (!DEMO) oyat(); YZ = o; yzOnv(); closeCar(); yzDraw(); if ($('tHome').hidden) goT('tHome'); { const q = $('bSale').hidden && !iosDemo ? pushReg(false, true) : null; if (IOS && q) await q; } remind().catch(() => { }); window.scrollTo({ top: 0 }); }
  catch (x) { try { const b = new Set(await api.yzBusy()); yzS.days.forEach(S => S.forEach(y => y.b = b.has(y.t))); } catch (e) { } const tk = yzS.days.some(S => S.some(y => y.t === t && y.b)); yzS.t = 0; yzForm(tk ? 'Bu saatı indicə başqası götürdü. Başqa saat seçin.' : 'Yazılmaq alınmadı. İnterneti yoxlayıb yenidən cəhd edin.'); }
}
/* bonus: ayarlanan tarixdən bəri yağ dəyişilən gəlişlər (gündə bir dəfə) */
const BON0 = { on: false, n: 3, t: '10% endirim', pc: 10, from: new Date(2026, 11, 23).getTime() };
const ordN = n => n + '-' + (n % 10 === 0 ? { 10: 'cu', 30: 'cu', 40: 'cı' }[n] || 'ci' : ['', 'ci', 'ci', 'cü', 'cü', 'ci', 'cı', 'ci', 'ci', 'cu'][n % 10]);
function bonHtml(c) {
  const B = BON; if (!B || !B.on || !(B.n >= 2) || !B.t) return '';
  const D = new Set((c.visits || []).filter(v => v.t >= B.from && (v.items || []).some(i => /^Mühərrik yağı/.test(i.c || i.n || i))).map(v => fmtD(v.t))), k = D.size % B.n, left = B.n - k;
  return `<div class="bon"><b>🎁 ${left === 1 ? 'Növbəti gəlişdə' : left + ' gəlişdən sonra'}: ${esc(B.t)}</b><span class="bd" aria-hidden="true">${Array.from({ length: B.n }, (_, i) => `<i class="${i < k ? 'on' : ''}">${i === B.n - 1 ? '🎁' : i + 1}</i>`).join('')}</span><small>Hər ${ordN(B.n)} yağ dəyişmədə. İndi: ${k} / ${B.n}</small></div>`;
}
function drawCars(L) {
  CARS = L; homeTip(); remind().catch(() => { }); if (mOpen !== 'cars') $('tCars').insertBefore($('fPl'), $('cars')); $('fPl').hidden = mOpen !== 'cars' && (L.length > 0 || ME?.st !== 'tesdiq'); if (mOpen === 'cars') carList();
  const box = $('cars'); yzDraw();
  $('plH').hidden = !!L.length || !YZON; if (!L.length && !YZON && ME?.st !== 'tesdiq') { box.innerHTML = ''; return; }
  if (!L.length && YZON) { if ($('fNw')) return; box.innerHTML = `<form id="fNw" class="card login" novalidate><h3>İlk dəfə gəlirsiniz?</h3><p class="mut">Maşınınızı yazın və sizə uyğun günü, saatı seçin.</p><label for="nwPl">Nömrə nişanı</label><input id="nwPl" type="text" autocomplete="off" autocapitalize="characters" placeholder="10-AA-123" maxlength="12"><label for="nwMd" style="margin-top:12px">Marka və model</label><input id="nwMd" type="text" autocomplete="off" placeholder="Məsələn: Toyota Camry 2018" maxlength="40"><p class="err" id="nwE" hidden></p><button class="pri" type="submit">📅 Servisə yazıl</button></form>`; return; }
  if (!L.length) { box.innerHTML = '<div class="card empty">Sizin nömrənizə bağlı maşın hələ yoxdur.<br>Yuxarıda maşınınızın nömrə nişanını yazın. Hələ servisimizdə olmamısınızsa, ilk xidmətdən sonra tarixçə burada görünəcək.</div>'; return; }
  if (L.length < 2) carSel = null; const si = carSel === null ? -1 : L.findIndex(c => (c.id || c.plate) === carSel);
  if (L.length > 1 && si < 0) { carSel = null; box.innerHTML = clHtml(); return; }
  const ci = Math.max(0, si); box.innerHTML = (L.length > 1 ? `<button type="button" class="cback" data-cb>‹ Bütün maşınlar (${L.length})</button>` : '') + carHtml(L[ci], ci);
}
/* bir neçə maşını olan müştəri (park): əvvəl siyahı, basanda maşının tarixçəsi */
let carSel = null, carQ = '', visOp = null, carTb = ''; // carTb: 's' şəxsi, 'p' park
const vSort = c => [...(c.visits || [])].sort((a, b) => b.t - a.t);
const carBoth = () => CARS.some(c => c.pk) && CARS.some(c => !c.pk);
const clRows = () => { const q = normPl(carQ), bt = carBoth(), R = CARS.map((c, i) => ({ c, i, V: vSort(c) })).filter(x => !bt || q || (carTb === 'p') === !!x.c.pk).filter(x => !q || normPl([x.c.plate || x.c.id, x.c.mk, x.c.md, x.c.pk].join('')).includes(q)).sort((a, b) => (b.V[0]?.t || 0) - (a.V[0]?.t || 0));
  return R.map(({ c, i, V }) => { const v = V[0]; return `<button type="button" class="clr" data-cs="${i}"><span class="plate">${esc(c.plate || c.id)}</span><span class="ct"><b>${esc([c.mk, c.md].filter(Boolean).join(' ') || '—')}</b><small>${v ? `Son: ${fmtD(v.t)} · ${V.length} gəliş` : 'Hələ xidmət yoxdur'}</small>${c.pk ? `<small>🚚 ${esc(c.pk)}</small>` : ''}${v && v.nx ? `<small>Növbəti: <b>${koL(v.nko)}${fmtKm(v.nx, v.nu)}</b></small>` : ''}</span></button>`; }).join('') || '<div class="empty">Belə maşın tapılmadı</div>'; };
const clTabs = () => { const p = CARS.filter(c => c.pk).length; if (!carTb) carTb = 's'; return `<div class="seg" role="group">${[['s', '🚗 Şəxsi', CARS.length - p], ['p', '🚚 Park', p]].map(([k, l, n]) => `<button type="button" data-ct="${k}" aria-pressed="${carTb === k}">${l} <b>${n}</b></button>`).join('')}</div>`; };
const clHtml = () => `${carBoth() ? clTabs() : `<p class="mut clh">${CARS.every(c => c.pk) ? 'Park: ' : ''}${CARS.length} maşın. Tarixçəni görmək üçün maşına basın.</p>`}${CARS.length > 6 ? `<input id="clQ" type="search" autocomplete="off" placeholder="Nömrə və ya marka ilə axtar" value="${esc(carQ)}">` : ''}<div class="cll" id="clL">${clRows()}</div>`;
const carGo = id => { carSel = id; visOp = null; drawCars(CARS); scrollTo(0, 0); };
function carHtml(c, ci) {
  const V = vSort(c), last = V[0], first = V[V.length - 1], du = due(c), uyB = (c.uy || []).length ? `<button type="button" class="uyb" data-uy="${ci}"><span>Maşınıma uyğun məhsullar</span><i>›</i></button>` : '';
  const kv = V.find(v => v.km), sum = V.reduce((a, v) => a + (+v.tot || 0), 0), KP = V.length ? [['Gəliş sayı', V.length + ' dəfə'], ['İlk gəliş', fmtD(first.t)], ['Son gəliş', fmtD(last.t)], kv && ['Son yürüş', koL(kv.ko) + fmtKm(kv.km, kv.ku)], last.nx && ['Növbəti dəyişmə', koL(last.nko) + fmtKm(last.nx, last.nu)], sum > 0 && ['Ümumi xərc', m(sum)]].filter(Boolean) : [];
  return `<div class="card car"><button type="button" class="hd" data-car="${ci}" aria-label="Maşının bütün məlumatları"><span class="plate">${esc(c.plate || c.id)}</span><span class="md">${esc([c.mk, c.md].filter(Boolean).join(' '))}<small>Məlumatlara bax ›</small></span></button>
      ${KP.length ? `<div class="cks">${KP.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>` : ''}
      ${last && last.nx && du ? `<div class="kmw"><button type="button" class="kmb" data-km="${ci}">✎ İndiki yürüşü yaz</button></div>` : ''}
      ${YZON ? `<button type="button" class="yzb" data-yz="${ci}">📅 Servisə yazıl</button>` : ''}${uyB}${bonHtml(c)}
      ${V.length ? `<div class="vh"><b>Servis tarixçəsi</b><small>Gəlişə basın</small></div><div class="vl">${V.map((v, k) => { const p = V[k + 1], df = v.km && p && p.km && (p.ku || 'km') === (v.ku || 'km') && (p.ko === 'hev') === (v.ko === 'hev') && v.km > p.km ? v.km - p.km : 0, op = visOp === v.t, g = [...new Set((v.items || []).map(i => i.c || String(i.n || i).split(/:|—/)[0].trim()).filter(Boolean))].join(', ');
    return `<div class="vis${op ? ' op' : ''}"${k > 14 ? ' hidden' : ''}><button type="button" data-vis="${ci}|${v.t}" aria-expanded="${op}"><span class="vn">${ordN(V.length - k)} gəliş</span><span class="am">${v.tot != null ? m(v.tot) : ''}</span><span class="d">${fmtD(v.t)}</span><span class="km">${[v.km ? koL(v.ko) + fmtKm(v.km, v.ku) + (df ? ` (əvvəlkindən +${fmtKm(df, v.ku)})` : '') : '', esc(g)].filter(Boolean).join(' · ')}</span></button>${op ? `<div class="vb">${visBody(v)}</div>` : ''}</div>`; }).join('')}${V.length > 15 ? `<button type="button" class="lnk" data-all>Bütün gəlişlər (${V.length}) ›</button>` : ''}</div>` : '<div class="empty">Hələ xidmət yoxdur</div>'}
    </div>`;
}
$('cars').addEventListener('input', e => { if (e.target.id === 'clQ') { carQ = e.target.value; $('clL').innerHTML = clRows(); } });

/* maşının pəncərəsi: bütün məlumatlar */
let cOpen = false;
function openCar(c) {
  const row = (l, v, w) => v ? `<div class="${w ? 'w' : ''}"><span>${l}</span><b>${esc(v)}</b></div>` : ''; // boş xana göstərilmir
  $('cBody').innerHTML = `<div class="cplate"><span class="plate" id="cName">${esc(c.plate || c.id)}</span></div><h3>Maşın məlumatı</h3><div class="cg">${row('Marka', c.mk)}${row('Model', c.md)}${row('VIN kodu', c.vin, 1)}${row('Buraxılış ili', c.yr)}${row('Telefon', ME && ME.ph ? nice(ME.ph) : '')}</div>`;
  cOpen = true; $('cD').hidden = false; document.body.style.overflow = 'hidden'; $('cX').focus(); history.pushState({ c: 1 }, '');
}
const hideCar = () => { cOpen = false; $('cD').hidden = true; document.body.style.overflow = ''; };
const closeCar = () => { if (cOpen) history.back(); };
$('cars').addEventListener('click', e => { const all = e.target.closest('[data-all]'); if (all) { all.parentElement.querySelectorAll('.vis').forEach(x => x.hidden = false); all.remove(); return; }
  const yb = e.target.closest('[data-yz]'); if (yb) { openYz(CARS[+yb.dataset.yz]); return; }
  const ub = e.target.closest('[data-uy]'); if (ub) { openUy(CARS[+ub.dataset.uy]); return; }
  const kb = e.target.closest('[data-km]'); if (kb) { kmCar = CARS[+kb.dataset.km]; openM('km'); return; }
  const h = e.target.closest('[data-vis]');
  if (h) { const t = +h.dataset.vis.split('|')[1], y = h.getBoundingClientRect().top; visOp = visOp === t ? null : t; drawCars(CARS); const n = $('cars').querySelector(`[data-vis$="|${t}"]`); if (n) { n.parentElement.hidden = false; scrollBy(0, n.getBoundingClientRect().top - y); } return; }
  const ct = e.target.closest('[data-ct]'); if (ct) { carTb = ct.dataset.ct; carQ = ''; drawCars(CARS); return; }
  const cs = e.target.closest('[data-cs]'); if (cs) { const c = CARS[+cs.dataset.cs]; carGo(c.id || c.plate); history.pushState({ s: 1 }, ''); return; }
  if (e.target.closest('[data-cb]')) { history.back(); return; }
  const b = e.target.closest('[data-car]'); if (b) openCar(CARS[+b.dataset.car]); });
$('cX').onclick = closeCar; $('cD').addEventListener('click', e => { if (e.target.id === 'cD') closeCar(); });

/* hesabsız qonaq: ana səhifə, xidmətlər, mallar (qiymətsiz, katalog_aciq) və əlaqə; PIN, bildiriş, kampaniya yoxdur. Qiymət, tarixçə, yazılma və profil üçün giriş istənir */
let GUEST = false;
const qReset = () => { CAT = null; catAt = 0; SHOWN = []; $('cats').innerHTML = $('prods').innerHTML = ''; $('more').hidden = true; KMP = []; $('pPrice').textContent = $('kT').textContent = $('kX').textContent = $('cBody').innerHTML = ''; $('pWa').removeAttribute('href'); }; // qiymətli siyahı qonağa, qiymətsiz siyahı müştəriyə keçməsin
const qUi = g => { GUEST = g; ssS('lzQonaq', g ? '1' : null); $('bGir').hidden = !g; $('bMenu').hidden = g; qReset(); };
function qonaq() { qUi(true); $('bSale').hidden = $('mKmp').hidden = $('bKmp').hidden = true; $('fReq').hidden = $('fPl').hidden = $('wait').hidden = $('rem').hidden = true; $('who').textContent = 'Xoş gəldiniz'; $('bAv').textContent = '👤';
  $('cars').innerHTML = '<div class="card"><p style="margin:0">Servis tarixçəniz və servisə yazılmaq üçün daxil olun.</p><button type="button" class="pri" data-gir>Daxil ol</button></div>'; homeTip(); show('vMain'); if (reT) { goT(reT); reT = ''; } else if (!$('tShop').hidden) loadShop(); }
const qLog = () => { if (pOpen) closeP(); qUi(false); show('vLogin'); window.scrollTo({ top: 0 }); };
$('bQonaq').onclick = qonaq;
document.addEventListener('click', e => { if (GUEST && e.target.closest('[data-gir]')) qLog(); });
const GIR = 'Qiymət üçün daxil olun';
/* kataloq */
let BL = 'yag', HAM = null; // BL: yag — yağ, filtr və mayelər, eh — ehtiyat hissələri; HAM: hər ikisi
let reY = 0; // yenilənmədən sonra siyahının qaldığı yer
let CAT = null, cat = 'Hamısı', N = 40, PH = {}, SHOWN = [];
let catAt = 0; // qiymət və stok: 1 dəqiqədən köhnədirsə yenidən oxunur
const bolQoy = v => { if (BL === v) return; BL = v; if (HAM) CAT = HAM[v]; $('cats').innerHTML = ''; $('bolS').querySelectorAll('[data-bl]').forEach(x => x.setAttribute('aria-pressed', x.dataset.bl === v)); $('q').placeholder = v === 'eh' ? 'Axtar: ad, avtomarka, OEM kodu…' : 'Axtar: ad, marka, özlülük (5W-30)…'; };
const catLoad = async () => { if (CAT && Date.now() - catAt < 6e4) return; const g = GUEST, [k, eh, ph, ys, fl, ep] = await Promise.all([g ? api.openCat() : api.catalog(), api.ehCat().catch(() => HAM ? HAM.eh : []), api.photos(), Object.keys(YSL).length ? YSL : fetch('img/ys/l.json').then(r => r.json()).catch(() => ({})), Object.keys(FLT).length ? FLT : fetch('img/f/l.json?v=4').then(r => r.json()).catch(() => ({})), EHP.i ? EHP : fetch('img/eh/l.json?v=11').then(r => r.json()).catch(() => ({}))]); YSL = ys; FLT = fl; EHP = ep; if (g !== GUEST) return catLoad(); HAM = { yag: k.items || [], eh: eh.map(p => ({ ...(window.ehAd ? ehAd(p) : p), e: 1 })) }; CAT = HAM[BL]; PH = ph; catAt = Date.now(); };
/* maşına uyğun mallar: son servisdə qoyulan mal, stokda olan özü və ya OEM kodu eyni olan əvəzi */
let UYL = []; const r2u = x => Math.round(x * 10) / 10, SPU = 'spec.json?v=19';
async function openUy(c) {
  const head = `<div class="cplate"><span class="plate" id="cName">${esc(c.plate || c.id)}</span></div><div class="vhd"><b>Uyğun məhsullar</b><span>${esc([c.mk, c.md].filter(Boolean).join(' '))}</span></div>`;
  $('cBody').innerHTML = head + '<div class="empty">Yüklənir…</div>'; cOpen = c; $('cD').hidden = false; document.body.style.overflow = 'hidden'; $('cX').focus(); history.pushState({ c: 1 }, '');
  try { await catLoad(); } catch (x) { if (cOpen === c) $('cBody').innerHTML = head + '<div class="empty">Məlumat yüklənmədi. İnterneti yoxlayın.</div>'; return; }
  if (!SPEC) try { SPEC = await (await fetch(SPU)).json(); } catch (x) { }
  if (cOpen !== c) return; const by = new Map(HAM.yag.map(p => [p.i, p])); UYL = [];
  const row = (p, w) => `<button type="button" class="pr" data-up="${UYL.push(p) - 1}"><div><div class="n">${esc(p.n).replace(/\d{1,2}W-\d{2}/, x => `<span class="nb">${x}</span>`)}</div>${w || PH[p.i] ? `<small>${[w && '✓ ' + esc(w), PH[p.i] && '📷 şəkil'].filter(Boolean).join(' · ')}</small>` : ''}</div><div class="r"><div class="p">${m(p.p)}</div></div></button>`;
  $('cBody').innerHTML = head + c.uy.map(u => { let L = (u.i || []).map(i => by.get(i)).filter(p => p && p.v), H = L.map(p => row(p)).join(''), n = L.length, tk = '';
    if (u.c === OIL && window.LZUY) { const U = LZUY, vL = v => (v.items || []).filter(x => (x.c || '') === OIL || /^Mühərrik yağı/.test(x.n || '')).reduce((a, x) => { const nm = x.m || x.n, q = String(x.x || ''), k = parseFloat(q.replace(',', '.')) || 0; return a + (/L/.test(q) ? k : (/əd/.test(q) ? k : 1) * U.lit(nm)); }, 0),
        /* son gəlişdə tökülən litr; yazılmayıbsa, adındakı həcm, o da yoxdursa əvvəlki gəlişlərdən */
        vol = [...vSort(c).filter(v => v.t <= u.t).map(vL)].find(x => x >= 2.5) || U.lit(u.m), /* siyahıda yalnız ad; həcm malın pəncərəsində seçilir, tökülən litrə uyğun qab birinci açılır */
        pick = A => { const M = new Map(); for (const x of A) { const p = x[0] || x, k = vKey(p), o = M.get(k); if (!o || (!U.fits(vol, vLit(o[0] || o)) && U.fits(vol, vLit(p)))) M.set(k, x); } return [...M.values()]; }, has = new Set(L.map(p => p.i));
      const old = vSort(c).filter(v => v.t <= u.t).flatMap(v => (v.items || []).filter(x => (x.c || '') === OIL || /^Mühərrik yağı/.test(x.n || '')).map(x => x.m || String(x.n).replace(/^[^:]*:\s*/, ''))),
        bs = SPEC ? U.known(SPEC.s, [u.m, ...old]) || u.m : u.m, W = SPEC ? HAM.yag.filter(p => p.v && p.c === OIL && !has.has(p.i)).map(p => [p, U.match(SPEC.s, bs, p.n, c.mk)]).filter(x => x[1]) : [], v0 = U.vis(bs), g = v => W.filter(x => U.vis(x[0].n) === v).sort((a, b) => a[0].p - b[0].p).map(x => row(...x)).join('');
      if (SPEC) for (const x of W.filter(x => U.same(SPEC.s, u.m, x[0].n))) { L.push(x[0]); W.splice(W.indexOf(x), 1); } /* köhnə adla yazılmış həmin yağ */
      L = pick(L); { const K = new Set(L.map(vKey)), Z = pick(W).filter(x => !K.has(vKey(x[0]))); W.length = 0; W.push(...Z); }
      const vs = [v0, ...[...new Set(W.map(x => U.vis(x[0].n)))].filter(v => v !== v0).sort()];
      H = L.map(p => row(p)).join('') + vs.map(v => { const h = g(v); return h ? `<h5>Eyni tələbə uyğun · ${esc(v)}</h5>${h}` : ''; }).join(''); n = L.length + W.length; if (vol) tk = ' · ' + String(r2u(vol)).replace('.', ',') + ' L'; }
    return `<details class="uy" name="uy"><summary><b>${esc(u.c)}</b><span>${n || 'yoxdur'}</span></summary><p class="mut">Son dəfə: ${esc(u.m)}${tk} · ${fmtD(u.t)}</p>${H || `<p class="uyn">Hazırda stokda yoxdur. <a href="${waUrl('Salam! ' + (c.plate || c.id) + ' nömrəli maşınım üçün soruşuram: ' + u.c + ' (son dəfə: ' + u.m + '). Varmı?')}" target="_blank" rel="noopener">WhatsApp ilə soruş</a></p>`}</details>`; }).join('') + '<p class="mut uyf">Siyahı əvvəlki servislərinizə görə hazırlanıb. Dəqiq uyğunluğu quraşdırmadan əvvəl servisdə yoxlayırıq.</p>';
}
$('cBody').addEventListener('click', e => { const q = s => e.target.closest(s); let x;
  if ((x = q('[data-yd]'))) { yzS.di = +x.dataset.yd; yzS.t = 0; yzForm(); } else if ((x = q('[data-yt]'))) { yzS.t = +x.dataset.yt; yzForm(); } else if ((x = q('[data-yi]'))) { yzS.is = x.dataset.yi; yzForm(); } else if (q('#yzGo')) yzGo(); });
$('yz').addEventListener('click', async e => { const x = e.target.closest('[data-yzx]'), k = e.target.closest('[data-yzok]'); if (!x && !k) return;
  if (x && !x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Əminsiniz? Bir də basın'; return; } (x || k).disabled = true;
  const old = YZ; YZ = null; yzOnv();
  try { await api.yzCancel(USER.uid, x ? old.t : 0); yzDraw(); remind().catch(() => { }); } catch (er) { YZ = old; yzOnv(); (x || k).disabled = false; (x || k).textContent = 'Alınmadı, yenidən basın'; } });
$('cBody').addEventListener('click', e => { const b = e.target.closest('[data-up]'); if (b) openP(UYL[+b.dataset.up]); });
async function loadShop() {
  $('prods').innerHTML = '<div class="empty">Yüklənir…</div>';
  try { await catLoad(); } catch (x) { $('prods').innerHTML = '<div class="empty">Məlumat yüklənmədi.</div>'; CAT = null; return; }
  const cs = ['Hamısı', ...[...new Set(CAT.map(p => p.c).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'az'))];
  if (BL === 'eh') { cat = 'Hamısı'; $('cats').innerHTML = ''; } /* hissələrdə növ siyahısı yoxdur, axtarışla tapılır */
  else $('cats').innerHTML = cs.map(c => `<button type="button" data-c="${esc(c)}" class="${c === cat ? 'on' : ''}">${esc(c)}</button>`).join('');
  drawShop(); if (reY) { const y = reY; reY = 0; requestAnimationFrame(() => { $('cats').querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'center' }); scrollTo(0, y); }); }
}
/* hər həcm ayrıca kartdır; eyni malın həcmləri yan-yana, böyükdən kiçiyə: 5 L, 4 L, 1 L */
const vRe = /\s*\(?(\d+(?:[.,]\d+)?)\s*(ML|LT|L|KQ)\b\)?/i, vBase = p => vRe.test(p.n) && !/filtri?$/i.test(p.c || '') ? String(p.n).replace(new RegExp(vRe, 'gi'), ' ').replace(/\s+/g, ' ').trim() : '',
  vLit = p => { const x = String(p.n).match(vRe); return x ? +x[1].replace(',', '.') / (/ml/i.test(x[2]) ? 1000 : 1) : 0; }, vTx = p => String(+vLit(p).toFixed(3)).replace('.', ',') + (/\d\s*KQ\b/i.test(p.n) ? ' kq' : ' L'), vKey = p => (p.c || '') + '|' + vBase(p).toUpperCase();
const vAll = p => [p];
/* malın yeri birinci tapılan həcminə görədir; eyni həcm iki dəfə yazılıbsa, stokda olanı qalır */
const vGrp = L => { const M = new Map(); for (const p of L) { const k = vBase(p) ? vKey(p) : 'i|' + p.i, G = M.get(k) || M.set(k, []).get(k), i = vBase(p) ? G.findIndex(x => vLit(x) === vLit(p)) : -1; if (i < 0) G.push(p); else if (!G[i].v && p.v) G[i] = p; } return [...M.values()].flatMap(G => G.sort((a, b) => vLit(b) - vLit(a))); };
/* şəkilli kartlar. Yağların kiçik şəkilləri img/ys-dədir (l.json: id → ad; ad fərqlidirsə, işlənmir), qalanları bazadan, yalnız ekrana yaxınlaşanda oxunur */
let EHP = {} /* ehtiyat hissələri: i — malın kodu → img/eh şəkli, c — növün ümumi şəkli */, KART0 = true, YSL = {}, FLT = {} /* filtrlər: malın kodu → img/f şəkli (OEM koduna görə, qutusuz) */, kIO = null; try { KART0 = localStorage.getItem('lzGor') !== 's'; } catch (e) { }
const nmU = x => String(x || '').replace(/\s+/g, ' ').trim().toUpperCase(), nmS = x => nmU(x).split(' ').sort().join(' '), /* sözlərin sırası dəyişibsə də eyni maldır */ ysP = p => YSL[p.i] && nmS(YSL[p.i]) === nmS(p.n) ? 'img/ys/' + p.i + '.webp' : FLT[p.i] ? 'img/f/' + FLT[p.i] + '.webp' : p.e && EHP.i && EHP.i[p.i] ? 'img/eh/' + EHP.i[p.i] + '.webp' : '';
/* öz şəkli olmayan mal: kateqoriyanın ümumi şəkli (markasız), üstündə "Təxmini şəkil" */
const KSV = {
  can: (c, d, t) => `<path fill-rule="evenodd" d="M24 40Q24 26 36 24V16H56V24L88 20Q100 20 100 34V122Q100 132 90 132H30Q20 132 20 122V56Q20 48 24 40ZM68 36Q64 37 66 43L76 62Q86 64 86 54V42Q86 34 78 35Z" fill="${c}"/><path d="M90 62Q100 62 100 50V122Q100 132 90 132H82Q90 126 90 116Z" fill="${d}"/><rect x="34" y="8" width="24" height="10" rx="3" fill="#1c2422"/><rect x="27" y="70" width="60" height="46" rx="6" fill="#fff"/><text x="57" y="98" text-anchor="middle" font-weight="800" font-size="${t.length > 6 ? 12 : 15}" fill="#10201c">${esc(t)}</text>`,
  qf: '<path d="M22 46Q22 34 34 34H78Q104 40 100 66L92 104Q90 112 80 112H34Q22 112 22 100Z" fill="#39433f"/><path d="M30 50Q30 42 38 42H76Q95 46 92 66L85 98Q84 104 77 104H38Q30 104 30 96Z" fill="#56625d"/><circle cx="54" cy="66" r="15" fill="#232b28"/><circle cx="54" cy="66" r="9" fill="#0f1513"/><path d="M42 90H78M42 97H74" stroke="#39433f" stroke-width="3"/>',
  pr: '<path fill-rule="evenodd" d="M24 26H96Q106 26 106 36V104Q106 114 96 114H40L14 92V36Q14 26 24 26ZM32 40Q28 40 28 44V86L45 100H88Q92 100 92 96V44Q92 40 88 40Z" fill="#2f3936"/><g fill="#fff"><circle cx="21" cy="33" r="3"/><circle cx="60" cy="33" r="3"/><circle cx="99" cy="33" r="3"/><circle cx="99" cy="70" r="3"/><circle cx="99" cy="107" r="3"/><circle cx="60" cy="107" r="3"/><circle cx="21" cy="66" r="3"/></g>',
  qt: '<path d="M60 22L104 44V98L60 120L16 98V44Z" fill="#d9b98a"/><path d="M60 66L104 44V98L60 120Z" fill="#b99463"/><path d="M60 66L16 44L60 22L104 44Z" fill="#ead0a8"/><path d="M38 33L82 55V70L74 66V51L30 29Z" fill="#f7ead2"/>' };
const kSek = p => { const c = p.c || '', v = (String(p.n).match(/\b\d{1,2}W-?\d{2}\b/i) || [])[0], im = n => `<img src="img/kat/${n}.webp" alt="" loading="lazy" decoding="async">`; if (p.e && EHP.c && (EHP.t && EHP.t[p.i] || EHP.c[p.kc])) return im('../eh/' + (EHP.t && EHP.t[p.i] || EHP.c[p.kc]));
  if (/^yağ filtri/i.test(c)) return im('yag'); if (/^hava filtri/i.test(c)) return im('hava'); if (/^(salon|mikro) filtri?/i.test(c)) return im('salon'); if (/^yanacaq filtri/i.test(c)) return im('yanacaq');
  const s = /qutusu filtri/i.test(c) ? KSV.qf : /prokladka/i.test(c) ? KSV.pr : /adblue/i.test(c) ? KSV.can('#e8eef2', '#c3d0d9', 'AdBlue') : /antifriz/i.test(c) ? KSV.can('#2b6fc0', '#1d5191', 'Antifriz') : /su$/i.test(c) ? KSV.can('#dfeef7', '#b9d3e3', 'Su') : /^rul yağı/i.test(c) ? KSV.can('#a8241b', '#7d1811', 'Rul yağı') : /qutusu yağı/i.test(c) ? KSV.can('#48545c', '#2f393f', 'ATF') : /yağı/i.test(c) ? KSV.can('#0d6b57', '#00463c', v || 'Yağ') : KSV.qt;
  return `<svg class="ks2" viewBox="0 0 120 140" aria-hidden="true">${s}</svg>`; }, kTx = '<small class="tx">Təxmini şəkil</small>';
function kartDraw() {
  if (kIO) kIO.disconnect(); const VA = SHOWN.map(vAll);
  $('prods').innerHTML = SHOWN.map((p, i) => { const A = VA[i], r = A.find(x => x.v) || A[0], f = [r, ...A.filter(x => x !== r)], q = f.find(ysP), d = !q && f.find(x => PH[x.i]);
    return (p.c === OIL && p.br && (!i || SHOWN[i - 1].br !== p.br || SHOWN[i - 1].c !== p.c) ? `<h3 class="brh">${esc(p.br)}</h3>` : '') + `<button type="button" class="pk" data-p="${i}"><span class="pi"${d ? ` data-ph="${esc(d.i)}"` : ''}>${q ? `<img src="${ysP(q)}" alt="" loading="lazy" decoding="async">` : d ? '' : kSek(p) + kTx}</span><span class="n">${esc(p.n).replace(/\d{1,2}W-\d{2}/, x => `<span class="nb">${x}</span>`)}</span><span class="s">${esc(p.e ? p.m || '' : p.c || '')}${A.length > 1 ? ' · ' + A.map(vTx).join(', ') : ''}</span>${GUEST ? `<span class="qg" data-gir>${GIR}</span>` : `<span class="p">${m(r.p)}</span>`}${A.some(x => x.v) ? '' : '<span class="yx">Stokda yoxdur</span>'}</button>`; }).join('') || `<div class="empty">${BL === 'eh' ? 'Siyahıda tapılmadı. Zəng edin, baxıb deyək.' : 'Heç nə tapılmadı'}</div>`;
  const alt = el => { const p = SHOWN[+el.closest('[data-p]')?.dataset.p]; if (p) el.innerHTML = kSek(p) + kTx; }; $('prods').querySelectorAll('.pi img[src^="img/ys"]').forEach(x => x.onerror = () => alt(x.parentNode));
  const get = async el => { const id = el.dataset.ph; try { const d = PIC[id] || (PIC[id] = await api.photo(id)); if (el.isConnected && /^data:image\/(jpeg|png|webp);base64,/.test(d)) { const im = new Image(); im.alt = ''; im.src = d; el.replaceChildren(im); } else throw 0; } catch (e) { if (el.isConnected) alt(el); } };
  const W = $('prods').querySelectorAll('[data-ph]'); if (!window.IntersectionObserver) { W.forEach(alt); return; }
  kIO = new IntersectionObserver(E => E.forEach(x => { if (x.isIntersecting) { kIO.unobserve(x.target); get(x.target); } }), { rootMargin: '200px' }); W.forEach(x => kIO.observe(x));
}
const gorSet = k => { KART0 = k; try { localStorage.setItem('lzGor', k ? 'k' : 's'); } catch (e) { } if (CAT) drawShop(); };
$('bolS').addEventListener('click', e => { const b = e.target.closest('[data-bl]'); if (!b || b.dataset.bl === BL) return; bolQoy(b.dataset.bl); cat = 'Hamısı'; catT = false; N = 40; $('q').value = ''; loadShop(); });
$('vK').onclick = () => gorSet(true); $('vS').onclick = () => gorSet(false);
/* mallar bölməsini istənilən kateqoriya ilə açır (bannerlər) */
const katGo = c => { bolQoy('yag'); cat = c; catT = true; N = 40; $('q').value = ''; const had = $('cats').children.length; goT('tShop'); if (had) { [...$('cats').children].forEach(x => x.classList.toggle('on', x.dataset.c === c)); drawShop(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (b) katGo(b.dataset.kat); });
function drawShop() {
  const q = $('q').value; if (q.trim() && cat !== 'Hamısı' && !catT) { cat = 'Hamısı'; [...$('cats').children].forEach(x => x.classList.toggle('on', x.dataset.c === cat)); $('cats').scrollLeft = 0; }
  const base = CAT.filter(p => cat === 'Hamısı' || p.c === cat), L = (BL === 'eh' ? x => x : vGrp)(q.trim() ? search(q, base) : BL === 'eh' && window.ehDuz ? ehDuz([...base].sort(lCmp), p => ehPx(EHP, p.i)) : [...base].sort(lCmp));
  SHOWN = L.slice(0, N);
  const KART = KART0 && (BL !== 'eh' || !!EHP.i); $('sgv').hidden = BL === 'eh' && !EHP.i;
  $('prods').className = KART ? 'pgr' : ''; $('vK').setAttribute('aria-pressed', KART); $('vS').setAttribute('aria-pressed', !KART);
  if (KART) { kartDraw(); $('more').hidden = L.length <= N; return; }
  $('prods').innerHTML = SHOWN.map((p, i) => (p.c === OIL && p.br && (!i || SHOWN[i - 1].br !== p.br || SHOWN[i - 1].c !== p.c) ? `<h3 class="brh">${esc(p.br)}</h3>` : '') + `<button type="button" class="pr" data-p="${i}"><div><div class="n">${esc(p.n).replace(/\d{1,2}W-\d{2}/, x => `<span class="nb">${x}</span>`)}</div><small>${esc(p.e ? p.m || '' : p.c || '')}${vAll(p).some(x => PH[x.i]) ? ' · 📷 şəkil' : ''}</small></div><div class="r">${GUEST ? `<div class="qg" data-gir>${GIR}</div>` : `<div class="p">${p.p > 0 ? m(p.p) : ''}</div>`}${p.v ? '' : '<span class="yx">Stokda yoxdur</span>'}</div></button>`).join('') || `<div class="empty">${BL !== 'eh' ? 'Heç nə tapılmadı' : HAM.eh.length ? 'Siyahıda tapılmadı. Zəng edin, baxıb deyək.' : 'Siyahı hazırlanır. Zəng edin, baxıb deyək.'}</div>`;
  $('more').hidden = L.length <= N;
}
let qT = 0, catT = false; // yazılanda bütün bölmələrdə axtarır; yazıdan sonra bölmə seçilsə, həmin bölmədə
$('q').addEventListener('input', () => { N = 40; catT = false; clearTimeout(qT); qT = setTimeout(drawShop, 120); });
$('cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; catT = true; N = 40; [...$('cats').children].forEach(x => x.classList.toggle('on', x === b)); drawShop(); });
$('more').onclick = () => { N += 40; drawShop(); };

/* məhsulun pəncərəsi: şəkil, ad, satış qiyməti */
const waUrl = (t, e) => 'https://wa.me/' + (e ? EHN : WA) + (t ? '?text=' + encodeURIComponent(t) : '');
xidDraw();
const PIC = {}; let pOpen = null;
/* məhsul haqqında: spec.json — b: brendin ölkəsi, s: ad başlanğıcına görə rəsmi məlumat (istehsalçının saytından) */
let SPEC = null;
/* tx: [sıxlıq kq/m³, ölçü temperaturu, özlülük 40°, 100°, indeks, HTHS, axma, alışma, TBN, kül, buxarlanma] — olmayan null */
const specTx = t => [['Sıxlıq, ' + t[1] + '°C', t[0], 'kq/m³'], ['Özlülük, 40°C', t[2], 'mm²/s'], ['Özlülük, 100°C', t[3], 'mm²/s'], ['Özlülük indeksi', t[4], ''], ['HTHS, 150°C', t[5], 'mPa·s'], ['Axma nöqtəsi', t[6], '°C'], ['Alışma nöqtəsi', t[7], '°C'], ['Qələvi ədədi (TBN)', t[8], 'mq KOH/q'], ['Sulfat külü', t[9], '%'], ['Buxarlanma (Noack)', t[10], '%']].filter(x => x[1] != null).map(([l, v, u]) => `<div><dt>${l}</dt><dd>${String(v).replace('.', ',').replace('-', '−')}${u && ' ' + u}</dd></div>`).join('');
async function specDraw(p) {
  const el = $('pSp'); el.hidden = true; el.innerHTML = '';
  if (!SPEC) try { SPEC = await (await fetch(SPU)).json(); } catch (e) { return; }
  if (!pOpen || !pL.includes(p)) return; const n = String(p.n).toUpperCase(), k = Object.keys(SPEC.s).filter(x => n.startsWith(x + ' ')).sort((a, b) => b.length - a.length)[0], s = k ? SPEC.s[k] : {}, br = String(p.br || '').trim(), c = SPEC.b[br.toUpperCase()];
  const FX = { 'Yağ filtri': 'Mühərrik yağını metal qırıntısından və çirkdən təmizləyir. Yağla birlikdə dəyişilir.', 'Hava filtri': 'Mühərrikə girən havanı tozdan təmizləyir.', 'Salon filtri': 'Salona girən havanı tozdan və tozcuqdan təmizləyir.', 'Yanacaq filtri': 'Yanacağı çirkdən təmizləyir, forsunkaları qoruyur.', 'Sürət qutusu filtri': 'Avtomat sürətlər qutusunun yağını təmizləyir.', 'AdBlue': 'Dizel maşınların işlənmiş qazını təmizləyən sistem üçün mayedir. Yanacaq çəninə tökülmür.', 'Distillə olunmuş su': 'Duzlardan təmizlənmiş sudur.' };
  const om = String(p.o || '').split(',').map(x => x.trim()).filter(Boolean).join(', '), flt = /filtri?$/i.test(p.c || '');
  const md = (SPEC.m || {})[p.i];
  if (!k && !c && !om && !p.m && !FX[p.c]) return; const oil = /yağı$/i.test(p.c || ''), liq = oil || /antifriz/i.test(p.c || ''), vis = oil && (n.match(/\b\d{1,2}W-?\d{1,2}\b/) || [])[0];
  const row = (l, v) => v ? `<div><dt>${l}</dt><dd>${String(v).split('; ').map(esc).join('<br>')}</dd></div>` : '';
  el.innerHTML = `${PH[p.i] || ysP(p) ? `<p class="mut" style="font-size:13px;margin:0 0 12px">${!PH[p.i] && (FLT[p.i] && !FLT[p.i].startsWith('o-') || p.e && !/[de]$/.test((EHP.i || {})[p.i] || 'x')) ? 'Şəkil nümunədir. ' : ''}${p.e ? 'Hissəni OEM koduna görə yoxlayın.' : 'Məhsulun qablaşdırması fərqli zamanlarda fərqli ola bilər.'}</p>` : ''}<h4>Məhsul haqqında</h4>${s.x || FX[p.c] ? `<p>${esc(s.x || FX[p.c])}</p>` : ''}<dl>${row('Brend', br)}${row('Brendin ölkəsi', c)}${row('Növü', p.c)}${row('Uyğun marka', p.m)}${row('Uyğun model', md)}${row('OEM kodları', om)}${row('Özlülük', vis)}${row('Tərkibi', s.t)}${row('Yanacaq', s.f)}${row('Uyğundur', s.uy)}${row(/\d\s*KQ\b/i.test(p.n) ? 'Çəkisi' : 'Həcmi', liq && vRe.test(p.n) ? vTx(p) : '')}${row('Standart', s.st)}${row('Rəsmi icazələr', s.ap)}${row('İstehsalçı tövsiyə edir', s.rc)}</dl>${s.tx ? `<details><summary>Texniki göstəricilər</summary><dl>${specTx(s.tx)}</dl><small>Tipik dəyərlərdir, partiyadan asılı olaraq bir az fərqlənə bilər.</small></details>` : ''}${s.u ? `<small>Mənbə: <a href="${esc(s.u)}" target="_blank" rel="noopener">${s.d === 2 ? 'satıcının səhifəsi' : s.d ? 'istehsalçının sənədi' : 'istehsalçının saytı'}</a>. ${s.cw ? 'Konsentrat və ya hazır qarışıq olduğu qabın üstündə yazılıb.' : 'Yağ seçəndə maşınınızın kitabçasındakı tələbə baxın.'}</small>` : ''}${flt && om ? '<small>' + (md ? 'Modellər servisimizdə bu filtrin qoyulduğu maşınlara görə yazılıb, başqa modellərə də uyğun ola bilər. ' : '') + 'Filtrin maşınınıza uyğunluğunu OEM kodu ilə yoxlayın. Əmin deyilsinizsə, VIN kodunuzu bizə yazın.</small>' : ''}`; el.hidden = false;
}
let pL = [];
/* həcmi seç: şəkil lentində sağa-sola çəkmək və ya düymə ilə */
function pSet(i) { const p = pL[i]; if (!p) return; pOpen = p; $('pWa').href = waUrl('Salam! Bu məhsul haqqında soruşmaq istəyirəm: ' + p.n + (GUEST || !(p.p > 0) ? '' : ' (' + m(p.p) + ')'), p.e); $('pZg').hidden = !p.e; if (GUEST) $('pPrice').innerHTML = `<button type="button" class="qg" data-gir>${GIR}</button>`; else $('pPrice').textContent = p.p > 0 ? m(p.p) : 'Qiyməti soruşun'; $('pSt').hidden = true; /* var/yoxdur yalnız siyahıdakı kartda yazılır */
  [...$('pVol').children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); }
const pGo = (i, fast) => { const b = $('pPic'); b.scrollTo({ left: i * b.clientWidth, behavior: fast ? 'instant' : 'smooth' }); pSet(i); };
function openP(p) {
  const L = pL = vAll(p), i0 = Math.max(0, L.findIndex(x => x.i === p.i || (vBase(p) && vLit(x) === vLit(p)))), b = $('pPic'), has = x => x.i && (PH[x.i] || ysP(x)), any = !p.e || !!EHP.i, own = L.some(has), g = L.length > 1;
  $('pName').textContent = p.n; $('pVol').innerHTML = ''; $('pVol').hidden = true;
  $('pD').hidden = false; document.body.style.overflow = 'hidden'; $('pX').focus(); history.pushState({ p: 1 }, '');
  b.hidden = !any; b.classList.toggle('car', g); $('pD').classList.toggle('nop', !any); // heç birinin şəkli yoxdursa, şəkil yeri görünmür
  b.innerHTML = L.map(x => `<div class="ps">${has(x) ? '<div class="spin"></div>' : own ? `<span class="pn">${vBase(x) ? vTx(x) : ''}<small>şəkli yoxdur</small></span>` : kSek(x) + kTx}</div>`).join('');
  pGo(i0, true); specDraw(L[i0]);
  L.forEach(async (x, k) => { if (!has(x)) return; const el = b.children[k];
    try { let d = ''; if (PH[x.i]) try { d = PIC[x.i] || (PIC[x.i] = await api.photo(x.i)); } catch (e) { if (!ysP(x)) throw e; } if (pL !== L) return; if (!d && ysP(x)) { const im = new Image(); im.alt = x.n; im.src = YSL[x.i] ? '../satis/img/ys/' + x.i + '.jpg' : ysP(x); im.onerror = () => { im.onerror = null; im.src = ysP(x); }; el.replaceChildren(im); if (YSL[x.i]) el.classList.add('lz'); return; } if (/^data:image\/(jpeg|png|webp);base64,/.test(d)) { const im = new Image(); im.alt = x.n; im.src = d; el.replaceChildren(im); el.classList.add('lz'); } else throw 0; }
    catch (e) { if (pL !== L) return; if (g) el.innerHTML = `<span class="pn">${vTx(x)}<small>şəkli yoxdur</small></span>`; else el.innerHTML = kSek(x) + kTx; } });
}
{ let t = 0; $('pPic').addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const b = $('pPic'), i = Math.round(b.scrollLeft / (b.clientWidth || 1)); if (pOpen && pL.length > 1 && pL[i] && pL[i] !== pOpen) pSet(i); }, 90); }); }
$('pVol').addEventListener('click', e => { const b = e.target.closest('[data-pv]'); if (b) pGo(+b.dataset.pv); });
const hideP = () => { pOpen = null; pL = []; $('pD').hidden = true; if (!cOpen) document.body.style.overflow = ''; };
const closeP = () => { if (pOpen) history.back(); };
window.addEventListener('popstate', () => { if (avK) { hideCr(); return; } if (avB) { hideAv(); return; } if (kNow) { hideK(); return; } if (pOpen) { hideP(); return; } if (cOpen) { hideCar(); return; } if (mOpen) { hideM(); return; } if (carSel !== null) { carGo(null); return; } if (window.lzTrap) lzTrap(); });
$('prods').addEventListener('click', e => { if (e.target.closest('[data-gir]')) return; const b = e.target.closest('[data-p]'); if (b) openP(SHOWN[+b.dataset.p]); });
$('pX').onclick = closeP; $('pD').addEventListener('click', e => { if (e.target.id === 'pD') closeP(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (kNow) closeK(); else if (pOpen) closeP(); else { closeCar(); closeM(); } menuOff(); } });

/* əlaqə */
async function loadInfo() {
  let s = {}; try { s = await api.shop(); } catch (x) { }
  const tel = String(s.tel || '').replace(/[^\d+]/g, '');
  $('shop').innerHTML = `<p><b>${esc(s.ad || 'Lubezone')}</b></p>${s.unvan ? `<p>📍 ${esc(s.unvan)}</p>` : ''}${s.saat ? `<p>🕘 ${esc(s.saat)}</p>` : ''}${tel ? `<h3 class="elh">Yağlar və yağ dəyişmə</h3><p>📞 <a href="tel:${esc(tel)}">${esc(s.tel)}</a></p>` : ''}<p><svg class="wai" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg> <a href="${waUrl('Salam!')}" target="_blank" rel="noopener">WhatsApp-a yaz</a></p><h3 class="elh">Ehtiyat hissələri</h3><p>📞 <a href="tel:+${EHN}">${EHT}</a></p><p><svg class="wai" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg> <a href="${waUrl('Salam!', 1)}" target="_blank" rel="noopener">WhatsApp-a yaz</a></p>${s.xerite ? '<hr class="elr">' : ''}${s.xerite ? `<p><svg class="wai" viewBox="-55 0 367 367" aria-hidden="true"><path fill="#34a853" d="M70.585 271.865a371 371 0 0 1 28.911 42.642c7.374 13.982 10.448 23.463 15.837 40.31c3.305 9.308 6.292 12.086 12.714 12.086c6.998 0 10.173-4.726 12.626-12.035c5.094-15.91 9.091-28.052 15.397-39.525c12.374-22.15 27.75-41.833 42.858-60.75c4.09-5.354 30.534-36.545 42.439-61.156c0 0 14.632-27.035 14.632-64.792c0-35.318-14.43-59.813-14.43-59.813l-41.545 11.126l-25.23 66.451l-6.242 9.163l-1.248 1.66l-1.66 2.078l-2.914 3.319l-4.164 4.163l-22.467 18.304l-56.17 32.432z"/><path fill="#fbbc04" d="M12.612 188.892c13.709 31.313 40.145 58.839 58.031 82.995l95.001-112.534s-13.384 17.504-37.662 17.504c-27.043 0-48.89-21.595-48.89-48.825c0-18.673 11.234-31.501 11.234-31.501l-64.489 17.28z"/><path fill="#4285f4" d="M166.705 5.787c31.552 10.173 58.558 31.53 74.893 63.023l-75.925 90.478s11.234-13.06 11.234-31.617c0-27.864-23.463-48.68-48.81-48.68c-23.969 0-37.735 17.475-37.735 17.475v-57z"/><path fill="#1a73e8" d="M30.015 45.765C48.86 23.218 82.02 0 127.736 0c22.18 0 38.89 5.823 38.89 5.823L90.29 96.516H36.205z"/><path fill="#ea4335" d="M12.612 188.892S0 164.194 0 128.414c0-33.817 13.146-63.377 30.015-82.649l60.318 50.759z"/></svg> <a href="${esc(s.xerite)}">Xəritədə aç</a></p>` : ''}`;
}

/* ---------- başla ---------- */
let USER = null, unMe = null, ME = null;
const myPl = () => { let L = []; try { L = JSON.parse(localStorage.getItem('lzPl_' + USER.uid) || '[]'); } catch (e) { } return [...new Set([...(ME && ME.pl || []), ...L])]; };
const setPl = L => { try { localStorage.setItem('lzPl_' + USER.uid, JSON.stringify(L)); } catch (e) { }
  if (ME && JSON.stringify(ME.pl || []) !== JSON.stringify(L) && api.savePl) api.savePl(USER.uid, L).catch(() => { }); };
/* təsdiq gözləyən müştəri: nömrənin onun olduğunu WhatsApp mesajı sübut edir (mesaj öz nömrəsindən gəlir) */
const waKod = () => String(Math.abs([...String(USER.uid + ME.ph)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)) % 9000 + 1000);
function waitUi() {
  const w = $('wait'), P = myPl(), tx = 'Lubezone tətbiqi: ' + nice(ME.ph) + ' nömrəsi mənimdir.' + (P.length ? ' Maşınım: ' + P.join(', ') + '.' : '') + ' Kod: ' + waKod(); w.hidden = false; $('fPl').hidden = true; $('plH').hidden = true;
  w.innerHTML = `<h3>Nömrənizi təsdiqləyin</h3><p>Nömrəniz: <b>${esc(nice(ME.ph))}</b></p><p class="mut">Tarixçənizi yalnız siz görəsiniz deyə nömrəni yoxlayırıq. Düyməyə basın və hazır mesajı <b>bu nömrədən</b> göndərin. Dükan təsdiqləyən kimi tarixçəniz burada açılacaq.</p><a class="wa" href="${waUrl(tx)}" target="_blank" rel="noopener">WhatsApp ilə təsdiqlə</a><p class="mut wn">Bu nömrədə WhatsApp yoxdur?</p><div class="w2"><a href="sms:+${WA}?body=${encodeURIComponent(tx)}">SMS göndər</a><a href="tel:+${WA}">Zəng et</a></div><button type="button" class="lnk" id="wPh">Nömrəni dəyiş</button>`;
}
$('wait').addEventListener('click', e => { if (e.target.id === 'wPh') { $('fReq').hidden = false; $('inPhone').focus(); } });
let ldT = 0;
/* təsdiqdən sonra dükanın göndərdiyi maşınlar gələn kimi siyahı özü açılır (müştəri nişan yazmır) */
let unCar = null, carU = '', carS = null, carBit = false;
function carWatch() { if (!api.watchCars || carU === USER.uid) return; if (unCar) unCar(); const u = carU = USER.uid; carS = null; carBit = false;
  unCar = api.watchCars(u, s => { const old = carS; carS = s; if (old === s) return; const have = new Set(CARS.map(c => normPl(c.plate))), hd = new Set(hidPl()); if (s.split(',').every(x => !x || have.has(x) || hd.has(x))) return;
    const go = () => { if (!USER || USER.uid !== u || ME?.st !== 'tesdiq') return; if (mOpen || cOpen || pOpen || carSel !== null) { setTimeout(go, 2000); return; } loadAll(); }; go(); }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && USER && ME && ME.st === 'tesdiq' && Date.now() - ldT > 6e4 && carSel === null && !mOpen && !cOpen && !pOpen) loadAll(); });
async function loadAll() {
  ldT = Date.now();
  const box = $('cars'); box.innerHTML = '<div class="empty">Yüklənir…</div>';
  let L = [];
  await yzLoad();
  try { const b = await api.bonus(); BON = b || BON0; } catch (x) { BON = null; }
  if (ME.st !== 'tesdiq') { CARS = []; drawCars([]); waitUi(); pinOffer(); return; }
  try {
    L = await api.cars(USER.uid); const yox = !L; L = L || [];
    const have = new Set(L.map(c => normPl(c.plate))), keep = [];
    for (const pl of myPl()) { if (have.has(pl)) { keep.push(pl); continue; } const c = await api.carByPlate(pl); if (c) { L.push(c); have.add(pl); keep.push(pl); } }
    if (api.parkMap && L.length > 1 && await api.isOwner()) try { const pm = await api.parkMap(); L.forEach(c => { const k = normPl(c.plate); if (k in pm) c.pk = pm[k]; }); } catch (e) { }
    setPl(keep); const hd = new Set(hidPl()); L = L.filter(c => !hd.has(normPl(c.plate)));
    if (yox && !L.length && !carBit) { CARS = []; homeTip(); if (mOpen !== 'cars') $('fPl').hidden = true; $('plH').hidden = true; box.innerHTML = '<div class="card empty"><b>Nömrəniz təsdiqləndi ✓</b><br>Maşınlarınız gətirilir, bir az gözləyin…</div>'; const u = USER.uid; setTimeout(() => { if (!USER || USER.uid !== u || carBit) return; carBit = true; if (!CARS.length && ME?.st === 'tesdiq' && !mOpen) loadAll(); }, 30000); return; }
  } catch (x) { box.innerHTML = '<div class="empty">Məlumat yüklənmədi. İnterneti yoxlayın.</div>'; return; }
  drawCars(L); pinOffer();
}
/* ⋮ menyusu: profil, nömrə, maşınlar */
const hidPl = () => { try { return JSON.parse(localStorage.getItem('lzHd_' + USER.uid) || '[]'); } catch (e) { return []; } };
const setHid = L => { try { localStorage.setItem('lzHd_' + USER.uid, JSON.stringify(L)); } catch (e) { } };
const menuOff = () => { $('menu').hidden = true; $('bMenu').setAttribute('aria-expanded', 'false'); };
$('bMenu').onclick = e => { e.stopPropagation(); const o = $('menu').hidden; $('menu').hidden = !o; $('bMenu').setAttribute('aria-expanded', String(o)); };
document.addEventListener('click', e => { if (!$('menu').hidden && (!e.target.closest('#menu') || e.target.closest('button'))) menuOff(); });
const carList = () => { $('mInfo').innerHTML = CARS.map((c, i) => `<div class="crow"><span class="plate">${esc(c.plate || c.id)}</span><span>${esc([c.mk, c.md].filter(Boolean).join(' '))}</span><button type="button" class="ghost" data-rm="${i}">Çıxart</button></div>`).join('') || '<p class="mut">Siyahıda maşın yoxdur.</p>'; };
/* profil şəkli: yalnız bu telefonda saxlanılır; seçilməyibsə Google hesabının şəkli */
const avGet = () => { try { return localStorage.getItem('lzAv_' + USER.uid) || ''; } catch (e) { return ''; } };
const avIn = b => { const t = String(USER.displayName || USER.email || '?').trim().charAt(0).toLocaleUpperCase('az'), src = avGet() || (/^https:\/\//.test(USER.photoURL || '') ? USER.photoURL : ''); b.textContent = t;
  if (src) { const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = () => b.replaceChildren(im); im.src = src; } };
const avDraw = () => { document.querySelectorAll('.av').forEach(avIn); const x = $('avQ'); if (x) x.hidden = true; };
/* profil şəklini basıb saxlayanda "Şəkil silinsin?" sualı çıxır (adi basış şəkil seçir) */
let avT = 0, avL = 0;
$('mInfo').addEventListener('pointerdown', e => { if (!e.target.closest('.av.big')) return; clearTimeout(avT); avL = 0; if (avGet()) avT = setTimeout(() => { avL = Date.now(); if ($('avQ')) $('avQ').hidden = false; if (navigator.vibrate) navigator.vibrate(30); }, 600); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('mInfo').addEventListener(t, () => { clearTimeout(avT); if (avL) avL = Date.now(); }));
$('mInfo').addEventListener('contextmenu', e => { if (e.target.closest('.av.big')) e.preventDefault(); });
$('bAv').onclick = () => GUEST ? qLog() : openM('prof');
/* profil şəklinə basanda böyük ekranda açılır (şəkil yoxdursa birbaşa seçim); qələm başqa şəkil seçir */
let avB = false;
const avBs = () => { let b = ''; try { b = localStorage.getItem('lzAvB_' + USER.uid) || ''; } catch (e) { } return b || avGet() || (/^https:\/\//.test(USER.photoURL || '') ? USER.photoURL.replace(/=s\d+(-c)?$/, '=s800') : ''); };
function avBig() { const src = avBs(); if (!src) { $('avF').click(); return; } let d = $('avBg');
  if (!d) { d = document.createElement('div'); d.id = 'avBg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Profil şəkli'); d.innerHTML = '<img alt="Profil şəkli" referrerpolicy="no-referrer"><button type="button" id="avBe" aria-label="Başqa şəkil seç">✏️</button><button type="button" id="avBx" aria-label="Bağla">✕</button>'; document.body.append(d);
    d.onclick = e => { if (e.target.closest('#avBe')) $('avF').click(); else if (avB) history.back(); }; }
  d.querySelector('img').src = src; d.hidden = false; $('avBx').focus(); if (!avB) { avB = true; history.pushState({ a: 1 }, ''); } }
const hideAv = () => { avB = false; if ($('avBg')) $('avBg').hidden = true; };
$('avF').onchange = async () => { const f = $('avF').files[0]; $('avF').value = ''; if (!f) return; const er = $('avE'); if (er) er.hidden = true;
  try { avCrop(await createImageBitmap(f)); } catch (x) { if (er) { er.textContent = 'Şəkil açılmadı. Başqa şəkil seçin.'; er.hidden = false; } } };
/* seçilən şəkli yumru çərçivəyə yerləşdirmək: barmaqla sürüşdür, iki barmaqla böyüt */
let avK = null;
const avPut = () => { const k = avK, w = k.im.width * k.b * k.z, h = k.im.height * k.b * k.z, R = k.D / 2; k.x = Math.max(R - w / 2, Math.min(w / 2 - R, k.x)); k.y = Math.max(R - h / 2, Math.min(h / 2 - R, k.y));
  k.c.style.width = w + 'px'; k.c.style.height = h + 'px'; k.c.style.transform = `translate(calc(-50% + ${k.x}px),calc(-50% + ${k.y}px))`; };
const avZm = z => { const k = avK, n = Math.max(1, Math.min(5, z)); k.x *= n / k.z; k.y *= n / k.z; k.z = n; avPut(); };
function avCrop(im) { let d = $('avC');
  if (!d) { d = document.createElement('div'); d.id = 'avC'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Şəkli yerləşdir'); d.innerHTML = '<div id="avS"><div id="avO"></div></div><button type="button" id="avCx" aria-label="Ləğv et">✕</button><button type="button" id="avCs">Hazır</button><small id="avP">Şəkli sürüşdürün. Onu servis də görəcək.</small>'; document.body.append(d);
    const P = new Map(), st = $('avS'), ds = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    st.addEventListener('pointerdown', e => { try { st.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    st.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q || !avK) return; const d0 = P.size === 2 ? ds() : 0, n = P.size; avK.x += (e.clientX - q.x) / n; avK.y += (e.clientY - q.y) / n; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (d0) avZm(avK.z * ds() / d0); else avPut(); });
    ['pointerup', 'pointercancel'].forEach(t => st.addEventListener(t, e => P.delete(e.pointerId)));
    st.addEventListener('wheel', e => { e.preventDefault(); if (avK) avZm(avK.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
    $('avCx').onclick = () => history.back(); $('avCs').onclick = avSave; }
  d.hidden = false; const st = $('avS'), D = Math.round(Math.min(st.clientWidth * .86, st.clientHeight * .86, 420)), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); st.querySelector('canvas')?.remove(); st.prepend(c); $('avO').style.width = $('avO').style.height = D + 'px';
  const first = !avK; avK = { im: { width: c.width, height: c.height }, c, D, b: D / Math.min(c.width, c.height), z: 1, x: 0, y: 0 }; avPut(); if (first) history.pushState({ c: 1 }, ''); }
/* yeni qoyulan (və ya silinən) şəkil servisə göndərilir; internet yoxdursa, növbəti açılışda təkrar edilir */
let fotoT = false;
async function fotoSync() { const u = USER; if (!u || !ME || ME.st === 'redd' || fotoT) return; const K = 'lzAvP_' + u.uid; let f = ''; try { f = localStorage.getItem(K) || ''; } catch (e) { } if (!f) return; fotoT = true;
  try { if (f === 'x') await api.foto(u.uid, ''); else { const im = new Image(); im.src = avGet(); await im.decode(); const bg = new Image(); bg.src = avBs(); await bg.decode();
      const J = (i, m, q) => { const r = Math.min(1, m / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * r); c.height = Math.round(i.naturalHeight * r); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
      let d = J(bg, 1000, .8); for (const m of [800, 600]) if (d.length > 6e5) d = J(bg, m, .7); await api.foto(u.uid, J(im, 128, .8), d); }
    if (localStorage.getItem(K) === f) localStorage.removeItem(K); } catch (e) { } finally { fotoT = false; } }
const hideCr = () => { avK = null; $('avC').hidden = true; };
function avSave() { const k = avK; if (!k) return; const er = $('avE'), f = k.b * k.z, S = k.D / f, sx = k.im.width / 2 - (k.x + k.D / 2) / f, sy = k.im.height / 2 - (k.y + k.D / 2) / f;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  try { const c = mk(320, 320); c.getContext('2d').drawImage(k.c, sx, sy, S, S, 0, 0, 320, 320); localStorage.removeItem('lzAvB_' + USER.uid); localStorage.setItem('lzAv_' + USER.uid, c.toDataURL('image/jpeg', .85));
    try { const r = Math.min(1, 1280 / Math.max(k.im.width, k.im.height)), d = mk(Math.round(k.im.width * r), Math.round(k.im.height * r)); d.getContext('2d').drawImage(k.c, 0, 0, d.width, d.height); localStorage.setItem('lzAvB_' + USER.uid, d.toDataURL('image/jpeg', .85)); } catch (x) { }
    lsS('lzAvP_' + USER.uid, '1'); fotoSync(); avDraw(); if (avB) avBig(); }
  catch (x) { if (er) { er.textContent = 'Şəkil yadda saxlanmadı.'; er.hidden = false; } } history.back(); }
/* Profilim → Hesabı sil */
const OWNR = () => !$('bSale').hidden;
$('mInfo').addEventListener('click', async e => { if (e.target.id === 'hsB') { $('hsD').innerHTML = `<div class="card hsq"><b>Hesabınız silinsin?</b><p class="mut">${ME?.st === 'redd' ? 'Hesabınız, profil şəkliniz və yazılmalarınız həmişəlik silinəcək. Nömrəniz təsdiqlənmədiyi üçün adınız, e-poçtunuz və telefon nömrəniz dükanın qeydində qalacaq. Onları da silmək üçün bizə yazın.' : 'Adınız, e-poçtunuz, telefon nömrəniz, profil şəkliniz və yazılmalarınız həmişəlik silinəcək.'} Servis tarixçəsi dükanın öz qeydlərində qalır, sizə daha görünməyəcək.${IOS ? ' Orada telefon nömrəniz də ola bilər.' : ''} Təsdiq üçün hesabınıza bir də daxil olmağınız istənəcək.</p><p class="err" id="hsE" hidden></p><button type="button" class="hsy" id="hsY">Bəli, həmişəlik sil</button><button type="button" class="ghost" id="hsN">Yox, qalsın</button></div>`; $('hsN').focus(); return; }
  if (e.target.id === 'hsN') { openM('prof', true); return; } if (e.target.id !== 'hsY') return;
  const b = e.target, u = USER.uid; b.disabled = $('hsN').disabled = true; b.textContent = 'Silinir…'; let sil = 'Hesabınız silindi.';
  try { if (LN) { try { const n = (await LN.getPending()).notifications; if (n.length) await LN.cancel({ notifications: n }); } catch (x) { } } await api.delAcc(YZ && !YZ.off && YZ.t > Date.now() ? YZ.t : 0, ME?.st === 'redd').then(async r => { await pushOff(); if (r?.apl) sil += ' Apple ilə bağlantını özünüz silin: iPhone-un ayarlarında adınıza basın, "Sign in with Apple" bölməsində Lubezone seçib silin.'; }); ['lzPin', 'lzPinAsk', 'lzFp', 'lzAv_' + u, 'lzAvB_' + u, 'lzAvP_' + u, 'lzKm_' + u].forEach(k => lsS(k, null)); tokNow = null; sessionStorage.clear(); alert(sil); location.reload(); }
  catch (x) { const er = $('hsE'); if (!er) return; b.disabled = $('hsN').disabled = false; b.textContent = 'Bəli, həmişəlik sil'; er.textContent = /cancel|1001|popup-closed/i.test(String(x?.message || x?.code || '')) ? 'Təsdiqlənmədi, hesab silinmədi.' : x?.code === 'auth/user-mismatch' ? 'Başqa hesab seçildi. Bu tətbiqə girdiyiniz hesabı seçin.' : errTxt(x); er.hidden = false; } });
let mOpen = '', kmCar = null;
function openM(k, in_) { // in_ = açıq pəncərənin içində keçid (profildən)
  const reg = ME && ME.st !== 'redd';
  if (k !== 'prof' && k !== 'rem' && k !== 'kmp' && k !== 'pin' && k !== 'km' && !reg) { document.querySelector('.bar [data-t=tCars]').click(); if (!$('fReq').hidden) $('inPhone').focus(); return; }
  mOpen = k; $('mInfo').innerHTML = ''; $('mT').textContent = { prof: 'Profilim', phone: 'Nömrəni dəyiş', cars: 'Maşınlarım', rem: 'Bildirişlər', kmp: 'Kampaniyalar', km: 'İndiki yürüş', pin: bio('PIN və barmaq izi') }[k]; if (k === 'pin') pinDraw();
  if (k === 'km') { const d = due(kmCar); $('mInfo').innerHTML = `<form id="fKm" class="login" novalidate><p class="mut">${esc(d.plate)}: spidometrdə yazılan rəqəm. Son servisdə ${fmtKm(d.v.km, d.v.ku)} idi.</p><label for="inKm">Yürüş, ${d.v.ku === 'mi' ? 'mil' : 'km'}</label><input id="inKm" type="text" inputmode="numeric" autocomplete="off" maxlength="9"><p class="err" id="eKm" hidden></p><button class="pri" type="submit">Yadda saxla</button></form>`; } if (k === 'rem') remDraw();
  if (k === 'prof') { const row = (l, v, k) => `<div class="w${k ? ' wed' : ''}"${k === 'ad' ? ' id="adR"' : ''}><span>${l}</span>${k ? `<button type="button" class="edb" data-ed="${k}" aria-label="${l}: dəyiş">✏️</button>` : ''}${v ? `<b>${esc(v)}</b>` : '<i>yazılmayıb</i>'}</div>`; $('mInfo').innerHTML = `<div class="avb"><button type="button" class="av big" data-av aria-label="Profil şəklini aç"></button><div><div id="avQ" hidden><b>Şəkil silinsin?</b> <button type="button" class="ghost" id="avX">Sil</button> <button type="button" class="ghost" id="avN">Yox</button></div></div></div><p class="err" id="avE" hidden></p><div class="cg">${row('Ad', USER.displayName, 'ad')}${row('E-poçt', USER.email)}${row('Telefon', ME && ME.ph ? nice(ME.ph) : '', 'phone')}</div><div id="hsD"><button type="button" class="lnk hsl" id="hsB">Hesabı sil</button></div><p class="mut" style="text-align:center"><a href="privacy.html" target="_blank" rel="noopener">Məxfilik siyasəti</a></p>`; avDraw(); if (OWNR()) $('hsD').remove(); }
  if (k === 'phone') { $('mInfo').innerHTML = `<p class="mut">İndiki nömrə: <b>${esc(nice(ME.ph))}</b></p>`; $('mForm').append($('fReq')); $('fReq').hidden = false; }
  if (k === 'kmp') $('mInfo').innerHTML = KMP.map((x, i) => `<button type="button" class="pr" data-kmp="${i}"><div><div class="n">${esc(x.t)}</div>${x.u ? `<small>${kFmt(x.u)} tarixinədək</small>` : ''}</div><div class="r">›</div></button>`).join('') || '<p class="mut">Hazırda kampaniya yoxdur.</p>';
  if (k === 'cars') { carList(); $('mForm').append($('fPl')); $('fPl').hidden = false; $('ePl').hidden = true; }
  $('mD').hidden = false; document.body.style.overflow = 'hidden'; $('mX').focus(); if (!in_) history.pushState({ m: 1 }, '');
}
const whoDraw = () => { const ad = String(USER && USER.displayName || '').trim().split(/\s+/)[0]; $('who').textContent = ad ? 'Salam, ' + ad : 'Salam!'; };
function profEd(k) { if (k === 'ad') { $('adR').outerHTML = `<form id="fAd" class="w ade" novalidate><label for="inAd">Ad</label><input id="inAd" type="text" maxlength="40" autocomplete="name" value="${esc(USER.displayName || '')}"><p class="err" id="eAd" hidden></p><button class="pri" type="submit">Yadda saxla</button></form>`; const i = $('inAd'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); return; }
  if (!ME || ME.st === 'redd') { closeM(); goT('tCars'); return; } openM(k, true); }
const hideM = () => { const k = mOpen; mOpen = ''; $('mD').hidden = true; document.body.style.overflow = '';
  if (k === 'phone') { $('tCars').prepend($('fReq')); $('fReq').hidden = !!(ME && ME.st !== 'redd'); }
  if (k === 'cars') { $('tCars').insertBefore($('fPl'), $('cars')); $('fPl').hidden = CARS.length > 0; } };
const closeM = () => { if (mOpen) history.back(); };
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) openM(b.dataset.m); });
$('mX').onclick = closeM; $('mD').addEventListener('click', e => { if (e.target.id === 'mD') closeM(); });
$('mInfo').addEventListener('click', e => { const b = e.target.closest('[data-ed]'); if (b) { e.stopImmediatePropagation(); profEd(b.dataset.ed); } });
$('mInfo').addEventListener('submit', async e => { if (e.target.id !== 'fAd') return; e.preventDefault(); const n = $('inAd').value.replace(/\s+/g, ' ').trim(), er = $('eAd'), b = e.target.querySelector('.pri');
  if (n.length < 2) { er.textContent = 'Adınızı yazın.'; er.hidden = false; return; } b.disabled = true;
  try { await api.setName(n); whoDraw(); avDraw(); if (mOpen === 'prof') openM('prof', true); } catch (x) { b.disabled = false; er.textContent = 'Yadda saxlanmadı. İnterneti yoxlayın.'; er.hidden = false; } });
$('mInfo').addEventListener('submit', e => { if (e.target.id !== 'fKm') return; e.preventDefault(); const d = due(kmCar), n = +$('inKm').value.replace(/\D/g, ''), er = $('eKm');
  if (!n || n < d.v.km) { er.textContent = 'Rəqəm son servisdəkindən (' + fmtKm(d.v.km, d.v.ku) + ') az ola bilməz.'; er.hidden = false; return; }
  if (n - d.v.km > 60000) { er.textContent = 'Rəqəm çox böyükdür. Yenidən yoxlayın.'; er.hidden = false; return; }
  const A = kmAll(); A[normPl(kmCar.plate || kmCar.id)] = { v: d.v.t, t: Date.now(), km: n }; try { localStorage.setItem('lzKm_' + USER.uid, JSON.stringify(A)); } catch (x) { } drawCars(CARS); kmRes(d, n); });
/* nəticə pəncərəsi: yazılan rəqəm ekranda saxlanmır, hər dəfə yenisi yazılır (yaddaşda yalnız xatırlatma vaxtı üçün qalır) */
function kmRes(d, n) { const L = Math.round(toKm(d.v.nx, d.v.nu || d.v.ku) / (d.v.ku === 'mi' ? 1.609344 : 1)) - n, F = x => fmtKm(x, d.v.ku);
  document.activeElement?.blur(); $('mT').textContent = 'Yağ dəyişmə';
  $('mInfo').innerHTML = `<div class="kmr ${L > 500 ? '' : L > 0 ? 'az' : 'son'}" role="status"><small>${esc(d.plate)}</small>${L > 0 ? `<b>${F(L)}</b><span>qalıb</span>` : `<b>Vaxtı çatıb</b>${L < 0 ? `<span>${F(-L)} keçib</span>` : ''}`}</div><p class="mut" style="text-align:center">Növbəti yağ dəyişmə: ${esc(d.nx)}</p><button type="button" class="pri" data-pin="bagla">Bağla</button>`; $('mInfo').querySelector('.pri').focus(); }
$('mInfo').addEventListener('click', e => { const pb = e.target.closest('[data-pin]'); if (pb) { const a = pb.dataset.pin; if (a === 'yeni') kilView('yeni'); else if (a === 'fp') { if (fpOn()) { lsS('lzFp', '0'); pinDraw(); } else KLD.ac({ basliq: 'Lubezone', metn: bio('Barmaq izi və ya üz ilə təsdiqləyin') }).then(() => { lsS('lzFp', '1'); pinDraw(); }).catch(() => { }); } else if (a === 'sil') { lsS('lzPin', null); pinDraw(); } else closeM(); return; }
  const kb = e.target.closest('[data-kmp]'); if (kb) { kShow(KMP[+kb.dataset.kmp]); return; }
  const ko = e.target.closest('[data-koff]'); if (ko && IOS) { const a = ko.dataset.koff === '0'; ko.disabled = true; (a ? iosAsk() : Promise.resolve(true)).then(ok => { lsS('lzKmpOff', a && ok ? '0:' + USER.uid : null); kSub(); if (mOpen === 'rem') remDraw(false, !ok); }); return; }
  if (ko) { try { ko.dataset.koff === '1' ? localStorage.setItem('lzKmpOff', '1') : localStorage.removeItem('lzKmpOff'); } catch (x) { } kSub(); remDraw(); return; }
  const rb = e.target.closest('[data-rem]'); if (rb) { rb.disabled = true; remSet(rb.dataset.rem === '1'); return; }
  if (e.target.closest('[data-av]')) { if (Date.now() - avL < 500) return; avBig(); return; } if (e.target.closest('#avN')) { $('avQ').hidden = true; return; } if (e.target.closest('#avX')) { localStorage.removeItem('lzAv_' + USER.uid); localStorage.removeItem('lzAvB_' + USER.uid); lsS('lzAvP_' + USER.uid, 'x'); fotoSync(); avDraw(); return; }
  const b = e.target.closest('[data-rm]'); if (!b) return; const pl = normPl(CARS[+b.dataset.rm].plate || CARS[+b.dataset.rm].id);
  setHid([...new Set([...hidPl(), pl])]); drawCars(CARS.filter((_, i) => i !== +b.dataset.rm)); });
/* sahib: satış proqramı və ya müştəri görünüşü */
$('oSale').onclick = () => { if (IOS) window.Capacitor.Plugins?.SystemBars?.setStyle({ style: 'DARK' }).catch(() => { }); location.href = '../satis/'; };
$('oCust').onclick = () => { ssS('lzView', 'm'); show('vMain'); kLoad(); };
$('bSale').onclick = () => { ssS('lzView', null); show('vOwner'); };
$('oOut').onclick = () => $('bOut').click();
let reT = ''; try { const a = JSON.parse(ssG('lzRe') || 'null'); if (a && $(a[0])) reT = a[0]; } catch (e) { }
function start(u) {
  if (GUEST || ssG('lzQonaq')) qUi(false); if (!CAT && !$('tShop').hidden) loadShop();
  USER = u; if ((kilMust || IOS && !iosDemo && !lsG('lzPinAsk')) && !lsG('lzPin') && $('kil').hidden) kilView('yeni'); whoDraw(); $('bSale').hidden = true; avDraw();
  // sahib bu telefonda yadda qalır: seçim pəncərəsi dərhal açılır, ana səhifə qabağa düşmür. Bilinmirsə, cavab gələnə qədər yükləmə görünür
  const h = lsG('lzOwn'), own = h === '1:' + u.uid ? 1 : h === '0:' + u.uid ? 0 : -1, must = ssG('lzView') === 'm'; let open = false;
  const ownUi = () => { $('bSale').hidden = false; $('oWho').textContent = u.email || ''; };
  const view = v => { open = true; show(v); if (reT) { goT(reT); reT = ''; } };
  if (own === 1) ownUi(); if (must || own === 0) view('vMain'); else if (own === 1) view('vOwner'); else { ['vLogin', 'vMain', 'vOwner'].forEach(v => $(v).hidden = true); $('load').hidden = false; setTimeout(() => { if (!open && USER === u) view('vMain'); }, 5000); }
  api.isOwner().then(o => { if (USER !== u) return; if (o === null) o = own === 1; else lsS('lzOwn', (o ? '1:' : '0:') + u.uid);
    if (o) ownUi(); else { $('bSale').hidden = true; if (!$('vOwner').hidden) show('vMain'); } if (!open) view(o ? 'vOwner' : 'vMain'); let ask = !!o; if (!o && !IOS) { try { ask = !localStorage.getItem('lzAsk'); localStorage.setItem('lzAsk', '1'); } catch (e) { } } pushReg(!!o, ask).then(() => { kSub(); if (!o) remind().catch(() => { }); }); if (!o) kLoad(); }); if (unMe) unMe();
  unMe = api.watchMe(u.uid, me => {
    const req = $('fReq'), w = $('wait'), box = $('cars'), add = $('fPl');
    if (me === undefined) { req.hidden = true; w.hidden = true; add.hidden = true; box.innerHTML = '<div class="empty">Məlumat yüklənmədi. İnterneti yoxlayın.</div>'; return; }
    ME = me; fotoSync();
    if (!me || me.st === 'redd') {
      box.innerHTML = ''; add.hidden = true; w.hidden = !me; if (me) w.innerHTML = '<p class="err">' + esc(nice(me.ph)) + ' nömrəsi təsdiqlənmədi. Düzgün nömrəni yazın və ya dükana zəng edin.</p>';
      req.hidden = false; CARS = []; homeTip(); return;
    }
    if (mOpen !== 'phone') req.hidden = true; w.hidden = true;
    if (me.st === 'tesdiq') carWatch(); loadAll();
  });
}
$('fPl').addEventListener('submit', async e => {
  e.preventDefault(); const pl = normPl($('inPl').value), er = $('ePl'); er.hidden = true;
  if (pl.length < 4 || pl === '10AA123') { er.textContent = 'Nömrə nişanını yazın. Məsələn: 10-AA-123'; er.hidden = false; return; }
  const b = $('bPl'); b.disabled = true;
  try {
    const c = await api.carByPlate(pl);
    if (!c) { er.textContent = 'Bu nişanlı maşın ' + nice(ME.ph) + ' nömrəsi ilə tapılmadı. Servisdə yazdırdığınız nömrəni yoxlayın. İlk dəfə gəlirsinizsə, aşağıdan yazılın.'; er.hidden = false; return; }
    const L = myPl(); if (!L.includes(pl)) L.push(pl); setPl(L); setHid(hidPl().filter(x => x !== pl)); $('inPl').value = ''; closeM(); loadAll();
  } catch (x) { er.textContent = errTxt(x); er.hidden = false; } finally { b.disabled = false; }
});
(async () => {
  try { api = DEMO ? demoApi() : await firebaseApi(); }
  catch (x) { if (IOS && window.lzTekrar) { lzTekrar(); return; } $('load').innerHTML = '<div class="empty">Tətbiq açılmadı. İnterneti yoxlayıb yenidən açın.</div>'; return; }
  if (DEMO) { const d = document.createElement('div'); d.className = 'demo'; d.textContent = 'SINAQ REJİMİ'; document.body.append(d); }
  api.onUser(u => { if (!u) { USER = null; CARS = []; if (unCar) unCar(); unCar = null; carU = ''; YZ = null; yzOnv(); yzDraw(); if (LN) LN.getPending().then(p => p.notifications.length && LN.cancel({ notifications: p.notifications.map(x => ({ id: x.id })) })).catch(() => { }); ME = null; menuOff(); if (ssG('lzQonaq') === '1') qonaq(); else show('vLogin'); return; } start(u); });
})();
/* özü yenilənmə: açılanda və ön plana qayıdanda yeni versiya varsa, açıq pəncərə yoxdursa səhifə təzələnir (hər versiya üçün bir dəfə) */
const verNow = +(new URL(import.meta.url).searchParams.get('v') || 0); let verT = 0, inT = 0; document.addEventListener('input', () => { inT = Date.now(); }, true);
async function verChk() {
  if (DEMO && !window.demoVer || !verNow || Date.now() - verT < 6e4) return; verT = Date.now();
  let n = 0; try { n = +((await (await fetch(location.pathname + '?t=' + Date.now(), { cache: 'no-store' })).text()).match(/app\.js\?v=(\d+)/) || [])[1] || 0; } catch (e) { return; }
  if (!(n > verNow)) return; try { if (sessionStorage.getItem('lzVer') === String(n)) return; } catch (e) { return; }
  const go = async () => {
    const idle = document.hidden || !$('vMain').contains(document.activeElement) || Date.now() - inT > 2e4; // axtarış yerində qalan kursor yenilənməni saxlamasın
    if (mOpen || cOpen || pOpen || kNow || !$('kil').hidden || (!idle && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''))) { setTimeout(go, 3000); return; }
    try { sessionStorage.setItem('lzVer', String(n)); await fetch(location.href, { cache: 'reload' }); } catch (e) { return; } ssS('lzRe', JSON.stringify([document.querySelector('.bar .on')?.dataset.t, $('q').value, BL, cat, catT, N, scrollY])); location.reload();
  }; go();
}
{ let a = null; try { a = JSON.parse(ssG('lzRe') || 'null'); } catch (e) { } ssS('lzRe', null); if (a) { if (a[2]) { bolQoy(a[2]); cat = a[3] || 'Hamısı'; catT = !!a[4]; N = a[5] || 40; reY = a[0] === 'tShop' ? a[6] || 0 : 0; } if (a[1]) $('q').value = a[1]; } } setTimeout(verChk, 300);
/* arxa fondan qayıdanda qaldığı yerdə açılır (bölmə, kateqoriya, axtarış, açıq pəncərə). Yalnız geriyə iki dəfə basıb çıxıbsa, ana səhifədən başlayır */
function evGo(n = 0) { if ((avK || avB || kNow || pOpen || cOpen || mOpen || carSel !== null && CARS.length > 1) && n < 8) { history.back(); setTimeout(evGo, 90, n + 1); return; }
  menuOff(); if ($('q').value || cat !== 'Hamısı') { $('q').value = ''; cat = 'Hamısı'; catT = false; N = 40; if ($('cats').children.length) { [...$('cats').children].forEach(x => x.classList.toggle('on', x.dataset.c === cat)); $('cats').scrollLeft = 0; drawShop(); } }
  document.activeElement?.blur?.(); goT('tHome'); tabY.length = 0; }
document.addEventListener('visibilitychange', () => { if (document.hidden) return; const c = evC; evC = false; if (c && !$('vMain').hidden) evGo(); verChk(); }); setInterval(verChk, 3e5);
/* iPhone: saat və batareya yazısı tünd yaşıl başlığın üstündə ağ, açıq fonda (giriş, PIN) sistemin öz rəngində */
if (IOS && window.Capacitor.Plugins?.SystemBars) { let son = ''; const f = () => { const st = !$('vMain').hidden && $('kil').hidden ? 'DARK' : 'DEFAULT'; if (st !== son) { son = st; window.Capacitor.Plugins.SystemBars.setStyle({ style: st }).catch(() => { }); } }, o = new MutationObserver(f); ['vMain', 'kil'].forEach(i => o.observe($(i), { attributes: true, attributeFilter: ['hidden'] })); f(); }
