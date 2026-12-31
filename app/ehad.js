/* Ehtiyat hissələri: müştəriyə Azərbaycan dilində ad (satış proqramındakı növ dəyişmir). Köhnə ad p.k-da qalır ki, axtarış onu da tapsın.
   Tətbiq və sayt birgə istifadə edir. Yeni növ yaranarsa, bura əlavə et; siyahıda olmayan növ olduğu kimi görünür. */
(() => {
const A = {
  'Nakladka qabaq': 'Ön əyləc bəndi', 'Nakladka arxa': 'Arxa əyləc bəndi', 'Datçik nakladka': 'Əyləc bəndi sensoru', 'Opornı qabaq': 'Ön əyləc diski', 'Tormoz silindri arxa': 'Arxa əyləc silindri', 'Jitkost': 'Əyləc mayesi',
  'Stabilizator link ön': 'Ön stabilizator dayağı', 'Stabilizator link arxa': 'Arxa stabilizator dayağı', 'Stabilizator rezin ön': 'Ön stabilizator oymağı', 'Stabilizator rezin arxa': 'Arxa stabilizator oymağı',
  'Remen dinamo': 'Generator qayışı', 'Şkif dinamo': 'Generator qasnağı', 'Dinamo rele': 'Generator relesi', 'Dinamo podşipnik': 'Generator diyircəkli yastığı', 'Kompressor podşipnik': 'Kompressor diyircəkli yastığı',
  'Rolik': 'Qayış diyircəyi', 'Natyajitel remen': 'Qayış gərici', 'QRM remen dəsti': 'Qazpaylama qayışı dəsti', 'Sep dəsti': 'Qazpaylama zənciri dəsti',
  'Almacıq': 'Sükan dartqısı', 'Nakoneçnik sol': 'Sol sükan ucluğu', 'Nakoneçnik sağ': 'Sağ sükan ucluğu', 'Nakoneçnik sağ/sol': 'Sükan ucluğu (sağ/sol)', 'Pılnik rulevoy': 'Sükan tozluğu', 'Rulevoy yağı': 'Sükan gücləndiricisi yağı', 'Lenta rul': 'Sükan spiral kabeli', 'Mayatnik': 'Sükan aralıq qolu',
  'Şarovoy alt çaşka': 'Alt kürəvi dayaq', 'Şarovoy üst çaşka': 'Üst kürəvi dayaq', 'Üst çaşka': 'Üst asqı qolu', 'Qol arxa': 'Arxa asqı qolu', 'Alüminium qol': 'Alüminium asqı qolu', 'Vtulka qol': 'Asqı qolu oymağı',
  'Razvalni böyük ön': 'Ön asqı qolu oymağı (böyük)', 'Razvalni ön balaca': 'Ön asqı qolu oymağı (kiçik)', 'Razvalni qol arxa': 'Arxa tənzimləmə qolu', 'Razvalni qabaq dəst': 'Ön asqı qolu oymağı dəsti',
  'Stupitsa ön': 'Ön təkər topu yastığı', 'Stupitsa arxa': 'Arxa təkər topu yastığı', 'Flans ön stupitsa': 'Ön təkər topu', 'İqrayşı arxa': 'Arxa təkər topu', 'Stupitsa yağı': 'Təkər topu yağı',
  'Pılnik qranat': 'Yarımox oynağının tozluğu', 'Çöl qranat ön': 'Ön xarici yarımox oynağı', 'İç qranat': 'Daxili yarımox oynağı', 'Qranat yağı': 'Yarımox oynağı yağı', 'Pılnik': 'Sükan tozluğu',
  'Paduşka amortizator': 'Amortizator yastığı', 'Amortizator podşipnik': 'Amortizator diyircəyi', 'Paduşka motor': 'Mühərrik yastığı', 'Paduşka korobka': 'Sürət qutusu yastığı',
  'Sveça': 'Alışdırma şamı', 'Babin sveça': 'Alışdırma sarğacı', 'Müştük babin': 'Alışdırma sarğacının ucluğu', 'Datçik kolenval': 'Dirsəkli val sensoru', 'Şotka starter': 'Starter fırçası', 'Siqnal': 'Səs siqnalı', 'Lampa': 'Lampa', 'Akkumulyator': 'Akkumulyator',
  'Prokladka üst krışka': 'Klapan qapağı araqatı', 'Prokladka qalovka': 'Silindr başlığı araqatı', 'Prokladka karter': 'Karter araqatı', 'Prokladka korobka': 'Sürət qutusu araqatı', 'Prokladka TNVD nasos': 'Yüksək təzyiqli nasosun araqatı', 'Prokladka kitabça': 'Yağ soyuducusunun araqatı', 'Prokladka kitabça zbor': 'Yağ soyuducusunun araqat dəsti', 'Prokladka yağ filtri korpus': 'Yağ filtri gövdəsinin araqatı',
  'Salnik sveça': 'Şam yuvasının kipləşdiricisi', 'Salnik kitabça': 'Yağ soyuducusunun kipləşdiricisi', 'Salnik klapan': 'Klapan kipləşdiricisi', 'Salnik motor qabaq': 'Mühərrikin ön kipləşdiricisi', 'Salnik forsunka': 'Forsunka kipləşdiricisi', 'Forsunka şayba': 'Forsunka şaybası', 'Germetik': 'Kipləşdirici (germetik)',
  'Benzin filtri': 'Yanacaq filtri', 'Benzin nasosu': 'Yanacaq nasosu', 'Pompa': 'Su nasosu', 'Baçok antifriz': 'Antifriz çəni', 'Patrubka antifriz': 'Antifriz borusu', 'Patrubka hava': 'Hava borusu', 'Radiator qapağı': 'Radiator qapağı', 'Krışka yağ filtri': 'Yağ filtri qapağı', 'Yağ qapağı': 'Yağ qapağı', 'Şup yuvası': 'Yağ ölçən çubuğun yuvası',
  'Şüşə silən şotka': 'Şüşə silən fırça', 'Dəmir xamut': 'Metal sıxac', 'Zajim xamut': 'Plastik sıxac', 'Plastmas knopka': 'Plastik bərkidici', 'Plastmas qaraldıcı': 'Plastik qaraldıcı', 'Ana-bala kley': 'İkili yapışqan', 'İzolent': 'İzolyasiya lenti', 'İzolent parça': 'Parça izolyasiya lenti', 'Zaslonka yuyan': 'Drossel təmizləyici'
};
/* eyni növdə fərqli hissə olanlar */
const B = { eh0728: 'Amortizator tozluğu', eh0553: 'Arxa asqı oynağı' };
/* axtarışda işlənən başqa yazılışlar */
const S = [[/nakladka/i, 'naklatka naklad kolodka tormoz'], [/link/i, 'stoyka tyaga'], [/remen/i, 'kəmər'], [/podşipnik/i, 'padşipnik podshipnik'], [/sveça/i, 'sveca şam'], [/babin/i, 'bobin katuşka'], [/paduşka/i, 'poduşka'], [/stupitsa/i, 'supitsa'], [/prokladka/i, 'praklatka'], [/pılnik/i, 'pilnik pıynik'], [/qranat/i, 'şrus'], [/patrubka/i, 'patrupka'], [/pompa/i, 'nasos'], [/şotka/i, 'şyotka dvornik'], [/xamut/i, 'xomut'], [/benzin/i, 'yanacaq'], [/almacıq/i, 'yabloko rulevoy tyaga'], [/dinamo/i, 'generator']];
window.ehAd = p => { const c = B[p.i] || A[p.c], t = String(p.n || '').replace(/^Plastmas knopka\s*/i, 'Plastik bərkidici ').replace(/^Zajim xamut\s*/i, 'Plastik sıxac ').replace(/^İzolent parça$/i, 'Parça izolyasiya lenti').replace(/^İzolent$/i, 'İzolyasiya lenti').replace(/BALACA RAZVALNI/i, 'KİÇİK OYMAQ').replace(/BÖYÜK RAZVALNI/i, 'BÖYÜK OYMAQ');
  const y = c || p.c; return { ...p, n: t.toLocaleLowerCase('az').includes(y.toLocaleLowerCase('az')) ? t : y + ' ' + t, c: y, kc: p.c, k: [p.c, p.n !== t ? p.n : '', ...S.filter(x => x[0].test(p.c)).map(x => x[1])].filter(Boolean).join(' ') }; };
window.ehAd.A = A;
})();
/* axtarışsız siyahının sırası: əvvəl öz şəkli olan və stokda olan mallar, növlər bir-bir növbə ilə (eyni şəkillər yan-yana düşməsin) */
/* 2: markalı öz şəkli, 1: OEM kodu ilə tapılan şəkil, 0: təxmini */
window.ehPx = (E, i) => { const n = E && E.i && E.i[i]; return n ? /b$/.test(n) ? 2 : 1 : 0; };
window.ehDuz = (L, sk) => { const T = [[], [], []]; for (const p of L) T[!p.v ? 2 : sk(p) ? 0 : 1].push(p);
  return T.flatMap(A => { const M = new Map(); for (const p of A) (M.get(p.c) || M.set(p.c, []).get(p.c)).push(p); const G = [...M.values()].map(g => g.sort((a, b) => sk(b) - sk(a))).sort((a, b) => sk(b[0]) - sk(a[0]) || b.length - a.length), o = []; for (let i = 0; o.length < A.length; i++) for (const g of G) if (g[i]) o.push(g[i]); return o; }); };
