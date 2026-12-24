/* yağın əvəzini tələbə görə seçmək: eyni özlülük + eyni standart (ACEA/ILSAC) + maşının markasının öz tələbi (BMW LL, MB, VW, dexos…).
   Məlumat spec.json-dandır; yağın məlumatı yoxdursa, heç nə təklif edilmir. */
(() => {
  const cl = s => { const o = new Set(), t = ' ' + String(s || '').toUpperCase() + ' ';
    for (const m of t.matchAll(/ACEA ([^;]*)/g)) { const a = m[1]; if (/A3\/B4/.test(a)) o.add('ACEA A3/B4'); if (/A[15]\/B[15]/.test(a)) o.add('ACEA A5/B5'); if (/\bC2\b/.test(a)) o.add('ACEA C2'); if (/\bC3\b/.test(a)) o.add('ACEA C3'); if (/\bC[56]\b/.test(a)) o.add('ACEA C5/C6'); }
    for (const m of t.matchAll(/ILSAC GF-?(\d)/g)) if (+m[1] >= 6) o.add('ILSAC GF-6/GF-7'); return o; };
  /* marka tələbləri; daha yüksək tələb aşağını da ödəyir */
  const UP = { 'BMW LL-01': ['BMW LL-98'], 'MB 229.5': ['MB 229.3', 'MB 229.1'], 'MB 229.3': ['MB 229.1'], 'MB 229.52': ['MB 229.51', 'MB 229.31'], 'MB 229.51': ['MB 229.31'], 'MB 229.72': ['MB 229.71'], 'VW 504/507': [], 'dexos1 Gen 3': ['dexos1 Gen 2'] };
  const tk = s => { const o = new Set(), t = String(s || ''), add = x => { if (!o.has(x)) { o.add(x); (UP[x] || []).forEach(add); } };
    for (const m of t.matchAll(/(?:BMW\s+)?(?:Longlife|LL)-(\d\d)( ?FE\+?)?/g)) if (/BMW/.test(m[0]) || !/GM/.test(t.slice(Math.max(0, m.index - 3), m.index))) { if (m[1] === '14' || m[1] === '17') add('BMW LL-17 FE+'); else if (/^(98|01|04)$/.test(m[1])) add('BMW LL-' + m[1]); }
    if (/BMW Special Oil/.test(t)) add('BMW Special Oil');
    for (const m of t.matchAll(/\b22[69]\.\d+\b/g)) if (/^229/.test(m[0])) add('MB ' + m[0]);
    if (/502 00/.test(t)) add('VW 502 00'); if (/505 01/.test(t)) add('VW 505 01'); if (/50[47] 00/.test(t)) add('VW 504/507'); if (/501 01/.test(t) && !/502 00/.test(t)) add('VW 501 01');
    if (/\bA40\b/.test(t)) add('Porsche A40'); if (/\bC30\b/.test(t)) add('Porsche C30');
    if (/dexos ?1/i.test(t)) add(/dexos ?1 Gen 2/i.test(t) ? 'dexos1 Gen 2' : 'dexos1 Gen 3'); if (/dexos ?(2|D)\b/.test(t)) add('dexos2');
    if (/RN07[01]0/.test(t)) add('Renault RN0700/0710'); if (/RN17/.test(t)) add('Renault RN17');
    for (const m of t.matchAll(/(?:WSS-M2C|-)(9\d\d)-[A-D]\d?/g)) add('Ford ' + m[1]);
    if (/STJLR|Jaguar|Land Rover/.test(t)) add('JLR'); for (const m of t.matchAll(/B71 (\d{4})/g)) add('PSA ' + m[1]); return o; };
  const MK = [[/bmw|mini\b/i, /^BMW/], [/merc|benz/i, /^MB/], [/volks|\bvw\b|audi|skoda|seat/i, /^VW/], [/porsche/i, /^(Porsche|VW)/], [/chevr|cadil|buick|gmc|opel|daewoo|ravon/i, /^dexos/], [/renault|dacia|\blada\b/i, /^Renault/], [/ford|lincoln/i, /^Ford/], [/jaguar|land ?rover|range/i, /^JLR/], [/peug|citro/i, /^PSA/]];
  const EU = /bmw|mini\b|merc|benz|volks|\bvw\b|audi|skoda|seat|porsche|volvo|jaguar|land ?rover|range|peug|citro/i;
  const nm = n => String(n || '').toUpperCase().replace(/\s+/g, ' ').trim(), vis = n => { const m = nm(n).match(/\b(\d{1,2})W-?(\d{2})\b/); return m ? m[1] + 'W-' + m[2] : ''; };
  const lit = n => { const m = [...nm(n).matchAll(/(\d+(?:[.,]\d+)?)\s*(ML|LITR|LTR|LT|L)\b/g)].pop(); return m ? +m[1].replace(',', '.') / (m[2] === 'ML' ? 1000 : 1) : 0; };
  /* köhnə qısa adlar ("TOTAL MC3 5W-30 5+1+1L"): bütün sözləri olan yeganə yağ; bir neçəsi uyğundursa, yalnız tələbləri eynidirsə */
  const wd = x => nm(x).replace(/\([^)]*\)/g, ' ').replace(/(\d+(?:[.,]\d+)?\s*\+\s*)*\d+(?:[.,]\d+)?\s*(?:ML|LITR|LTR|LT|L)(?![A-Z0-9])/g, ' ').replace(/(\d{1,2}W)-?(\d{2})/g, '$1$2').replace(/LL-0?1\b/g, 'LL01').split(/[^A-Z0-9]+/).filter(Boolean), GEN = /^(QUARTZ|SYNTIUM|HELIX|KRYPTON|ENGINE|OIL|MOTOR|FUTURE|SERIES)$/;
  const sig = s => [s.st, s.ap, s.rc].join('|'), mem = new Map();
  const find = (S, n) => { const u = nm(n) + ' '; let k = Object.keys(S).filter(x => u.startsWith(x + ' ')).sort((a, b) => b.length - a.length)[0]; if (k) return k; if (mem.has(u)) return mem.get(u);
    const w = wd(n).filter(x => !GEN.test(x)), v = w.find(x => /^\d{1,2}W\d\d$/.test(x)); k = ''; if (v && w.length > (w[0] === 'AMSOIL' ? 2 : 1)) { const C = Object.keys(S).filter(x => { const t = new Set(wd(x)); return w.every(y => t.has(y)); }); const q = new Set(C.map(x => sig(S[x]))); if (C.length && q.size === 1) k = C[0]; }
    mem.set(u, k); return k; };
  const one = (S, k, n) => { const s = S[k]; return { k, v: vis(k) || vis(n), c: cl([s.st, s.ap].join('; ')), t: tk([s.st, s.ap, s.rc].join('; ')) }; };
  /* ad tam yazılmayıb ("RAVENOL 0W-20") və bir neçə yağa uyğundursa: yalnız onların hamısında olan tələblər götürülür */
  const amb = new Map(), some = (S, n) => { const u = nm(n); if (amb.has(u)) return amb.get(u); const w = wd(n).filter(x => !GEN.test(x)); let r = null;
    if (w.length > 1 && w[0] !== 'AMSOIL' && w.some(x => /^\d{1,2}W\d\d$/.test(x))) { const C = Object.keys(S).filter(x => { const t = new Set(wd(x)); return w.every(y => t.has(y)); }).map(k => one(S, k, n)); if (C.length > 1) { const all = q => new Set([...C[0][q]].filter(x => C.every(o => o[q].has(x)))); r = { k: '', v: vis(n), c: all('c'), t: all('t') }; if (!r.c.size) r = null; } }
    amb.set(u, r); return r; };
  const spec = (S, n) => { const k = find(S, n); return k ? one(S, k, n) : some(S, n); };
  /* tökülən litrə uyğun qab: 5 L → yalnız 5 L, 4 L → yalnız 4 L (3,78 də); 8 L → 4 L; başqa böyük həcm → 5 L və 1 L */
  const fits = (L, v) => !L || L < 2.5 || !v ? true : L <= 4.3 ? v > 3.5 && v < 4.4 : L <= 5.5 ? v >= 4.4 && v < 5.5 : L > 7.5 && L < 8.5 ? v > 3.5 && v < 4.4 : (v >= 4.4 && v < 5.5) || v < 1.3;
  /* BMW/MB/VW/Porsche-nin öz təsdiqi eynidirsə, 5W-30 ilə 5W-40 (0W-30, 0W-40) bir-birini əvəz edir; başqa özlülüklər yox */
  const XV = /^[05]W-[34]0$/, XT = /^(BMW LL-0[14]|MB 229\.[35]\d?|VW 50|Porsche)/;
  /* a: tökülən yağın adı, b: namizədin adı, mk: maşının markası → uyğun gələn tələblərin yazısı və ya '' */
  function match(S, a, b, mk) { const A = spec(S, a), B = spec(S, b); if (!A || !B || !A.v || !B.v || !A.c.size) return ''; const other = A.v !== B.v; if (other && !(XV.test(A.v) && XV.test(B.v))) return '';
    let c = [...A.c].filter(x => B.c.has(x)); const eu = EU.test(mk || ''); if (eu && A.c.has('ACEA C5/C6')) c = c.filter(x => x === 'ACEA C5/C6'); if (!c.length) return '';
    const r = (MK.find(x => x[0].test(mk || '')) || [])[1]; let need = r ? [...A.t].filter(x => r.test(x)) : [];
    if (need.length) { const ok = /Ford|PSA/.test(need[0]) ? need.some(x => B.t.has(x)) : need.every(x => B.t.has(x)); if (!ok) return ''; need = need.filter(x => B.t.has(x) && !need.some(y => (UP[y] || []).includes(x))); }
    if (other && !need.some(x => XT.test(x))) return '';
    return [...need.slice(0, 2), ...c.slice(0, 1)].join(' · '); }
  const same = (S, a, b) => { const x = find(S, a); return !!x && x === find(S, b); };
  /* tələbi bilinən ən son yağ: axırıncısı tanınmırsa, ondan əvvəlkinə baxılır */
  const known = (S, L) => L.find(n => { const x = spec(S, n); return x && x.v && x.c.size; }) || '';
  const api = { match, lit, fits, spec, vis, same, known }; if (typeof module !== 'undefined') module.exports = api; else window.LZUY = api;
})();
