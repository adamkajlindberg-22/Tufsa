/* Tufsa – kärna: tillstånd, router, butik, produktsida, varukorg, kassa, startsida. */
window.T = (function () {
  "use strict";
  var A = TA, D = TD, esc = A.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var LS = "tufsa-v1", LV = window.TUFSA_LEVERANS || {}, FREE = LV.fri != null ? LV.fri : 499, SHIP = LV.frakt != null ? LV.frakt : 49, LEV = [LV.min || 2, LV.max || 4];
  var EX = [
    { id: "ex-doris", ex: 1, av: window.TUFSA_ADR.asset("assets/img/av-doris.webp"), species: "hund", name: "Doris", breed: "labrador", born: "2023-12-28", weight: 28, chest: 78, neck: 46, back: 58, allergy: ["kyckling"], activity: "hög", home: "hus" },
    { id: "ex-sixten", ex: 1, av: window.TUFSA_ADR.asset("assets/img/av-sixten.webp"), species: "katt", name: "Sixten", breed: "huskatt", born: "2022-05-14", weight: 4.6, chest: 36, neck: 22, back: 40, allergy: [], activity: "medel", home: "hus" }
  ];
  /* ett husdjurs pass: rätt typer, känd ras och en viktdagbok utan trasiga rader */
  function tidyPet(p) {
    var ob = function (x) { return x && typeof x === "object" && !Array.isArray(x); }, st = function (x) { return typeof x === "string" && x; }, num = function (v, f) { v = +v; return v > 0 && isFinite(v) ? v : f; };
      if (p.species !== "katt") p.species = "hund"; var h = p.species === "hund", l = (h ? window.TA.BREEDS : window.TA.CATS) || {};
      if (!Object.prototype.hasOwnProperty.call(l, p.breed)) p.breed = h ? "blandras" : "huskatt";
      p.weight = num(p.weight, h ? 15 : 4.5); p.chest = num(p.chest, h ? 60 : 36); p.neck = num(p.neck, h ? 38 : 22); p.back = num(p.back, h ? 48 : 38);
      p.allergy = (Array.isArray(p.allergy) ? p.allergy : []).filter(st); p.activity = st(p.activity) || "medel"; p.home = st(p.home) || "hus"; if (!st(p.born) || isNaN(new Date(p.born))) p.born = "";
      if (p.vikt !== undefined) p.vikt = (Array.isArray(p.vikt) ? p.vikt : []).filter(function (x) { return ob(x) && /^\d{4}-\d\d-\d\d$/.test(x.d) && +x.kg > 0 && +x.kg < 150; }).map(function (x) { return { d: x.d, kg: +x.kg }; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      if (p.mat !== undefined) { if (!ob(p.mat)) delete p.mat; else p.mat = { ks: p.mat.ks ? 1 : 0, typ: p.mat.typ === "vat" ? "vat" : "torr", kc: num(p.mat.kc, 370), pase: num(p.mat.pase, 0) }; }
      if (p.mv !== undefined) p.mv = num(p.mv, 0);
      if (p.resa !== undefined) { if (!ob(p.resa)) delete p.resa; else { ["land", "ut", "hem", "vac", "v1", "g", "chip", "chipD", "maskD"].forEach(function (k) { if (typeof p.resa[k] !== "string") delete p.resa[k]; }); if (!ob(p.resa.done)) p.resa.done = {}; } }
      if (p.lek !== undefined) p.lek = (Array.isArray(p.lek) ? p.lek : []).filter(function (x) { return ob(x) && st(x.id) && /^\d{4}-\d\d-\d\d$/.test(x.d); }).map(function (x) { return { id: x.id, d: x.d }; }).slice(-300);
      if (p.lekFav !== undefined) p.lekFav = (Array.isArray(p.lekFav) ? p.lekFav : []).filter(st);
      if (p.farg !== undefined && !/^(sol|persika|hallon|lavendel|himmel|mynta)$/.test(p.farg)) delete p.farg;
      if (p.pk !== undefined) { if (!ob(p.pk) || !ob(p.pk.p)) delete p.pk; else { Object.keys(p.pk.p).forEach(function (k) { var q = p.pk.p[k]; if (!Array.isArray(q) || !(q[0] >= 0 && q[0] <= 1) || !(q[1] >= 0 && q[1] <= 1)) delete p.pk.p[k]; }); var pn = p.pk.n, pa = p.pk.a; p.pk = { f: p.pk.f ? 1 : 0, v: p.pk.v ? 1 : 0, p: p.pk.p }; if (pa) p.pk.a = 1; if (ob(pn) && [pn.x, pn.y, pn.w, pn.r].every(function (z) { return typeof z === "number" && isFinite(z); })) p.pk.n = { x: pn.x, y: pn.y, w: pn.w, r: pn.r }; } }
      if (p.pals !== undefined && !/^(kort|vanlig|tjock)$/.test(p.pals)) delete p.pals;
      if (p.dagbok !== undefined) p.dagbok = (Array.isArray(p.dagbok) ? p.dagbok : []).filter(function (x) { return ob(x) && st(x.t) && /^\d{4}-\d\d-\d\d$/.test(x.d); }).map(function (x, i) { var y = { id: st(x.id) || "d" + i, d: x.d, t: x.t, n: (st(x.n) || "").slice(0, 300) }; if (x.t === "and" && +x.v > 0 && +x.v < 400) y.v = +x.v; return y; });
      if (p.care !== undefined && !ob(p.care)) delete p.care; if (p.rem !== undefined && !ob(p.rem)) delete p.rem;
      return p;
  }
  /* Skadad eller gammal sparad data får aldrig stoppa sidan: det som är helt behålls, resten faller bort. */
  function tidy(d) {
    var ob = function (x) { return x && typeof x === "object" && !Array.isArray(x); }, st = function (x) { return typeof x === "string" && x; }, num = function (v, f) { v = +v; return v > 0 && isFinite(v) ? v : f; };
    ["pets", "cart", "fav", "seen", "looks", "subs", "chat", "orders", "watch", "sniff"].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    ["fav", "seen", "watch"].forEach(function (k) { d[k] = d[k].filter(st); });
    d.pets = d.pets.filter(function (p) { return ob(p) && st(p.id) && st(p.name); }).map(tidyPet);
    var item = function (i) { if (!ob(i) || !st(i.id) || !(i.qty > 0)) return false; i.qty = Math.min(99, Math.round(i.qty)) || 1; i.ci = i.ci > 0 ? Math.floor(i.ci) : 0; if (i.amt !== undefined && !(+i.amt > 0)) { if (i.id === "presentkort") return false; delete i.amt; } if (i.val && !ob(i.val)) delete i.val; if (i.gk && !ob(i.gk)) delete i.gk; if (i.note && !st(i.note)) i.note = null; return true; };
    if (!ob(d.kassa) || !st(d.kassa.id) || !Array.isArray(d.kassa.rader) || !(Date.now() - d.kassa.at < 7 * 864e5)) d.kassa = null;
    d.cart = d.cart.filter(item);
    d.orders = d.orders.filter(function (o) { return ob(o) && st(o.nr) && Array.isArray(o.items); }); d.orders.forEach(function (o) { o.items = o.items.filter(item); o.at = num(o.at, Date.now()); o.total = +o.total || 0; });
    d.looks = d.looks.filter(function (x) { return ob(x) && st(x.pid); }); d.sniff = d.sniff.filter(function (x) { return ob(x) && st(x.id); }); d.chat = d.chat.filter(function (x) { return ob(x) && typeof x.t === "string"; });
    d.subs = d.subs.filter(function (x) { return ob(x) && st(x.id) && !isNaN(new Date(x.next)); }); d.subs.forEach(function (x) { x.w = num(x.w, 4); });
    if (!ob(d.acct) || !st(d.acct.mail)) d.acct = null; else if (!st(d.acct.name)) d.acct.name = "Kund";
    if (!ob(d.ort) || !st(d.ort.n) || typeof d.ort.la !== "number" || typeof d.ort.lo !== "number") d.ort = null;
    if (!ob(d.addr)) d.addr = null; d.points = Math.max(0, +d.points || 0); if (typeof d.mail !== "string") d.mail = ""; if (typeof d.notifyMail !== "string") d.notifyMail = ""; if (!ob(d.watchSize)) d.watchSize = {};
  }
  /* Djurpassets foto raderas när kunden inte har varit här på 30 dagar (photoSe = senaste besöket).
     Foton utan photoSe lades in med löftet "raderas efter 30 dagar" och följer det. */
  function fotoStad(pets, besok) {
    var now = Date.now(), n = 0;
    (pets || []).forEach(function (p) {
      if (p.photo && p.photoAt) { if (now - Math.max(p.photoAt, +p.photoSe || 0) > 30 * 864e5) { delete p.photo; delete p.photoAt; delete p.photoSe; n++; } else if (besok && p.photoSe) p.photoSe = now; }
      if (p.model && p.model.at && now - p.model.at > 30 * 864e5) { delete p.model; n++; }
    });
    return n;
  }
  function load() {
    var d = { pets: [], act: null, cart: [], fav: [], seen: [], looks: [], subs: [], tries: 0, mail: "", chat: [], chatSave: false, points: 0, wait: false, orders: [], acct: null, watch: [], addr: null, sniff: [], watchSize: {}, notifyMail: "", egenAv: false, ort: null, kassa: null };
    try { var j = JSON.parse(localStorage.getItem(LS) || "null"); if (j) for (var k in d) if (j[k] !== undefined) d[k] = j[k]; } catch (e) { }
    tidy(d);
    fotoStad(d.pets, 1);
    return d;
  }
  var S = load();
  if (S.pets.some(function (p) { return p.photoSe; })) setTimeout(function () { save(); }, 0);
  var saveHooks = [];
  function save() {
    saveHooks.forEach(function (f) { f(); });
    var c = JSON.parse(JSON.stringify(S)); if (!c.chatSave) c.chat = [];
    try { localStorage.setItem(LS, JSON.stringify(c)); } catch (e) { try { c.pets.forEach(function (p) { delete p.photo; delete p.model; }); localStorage.setItem(LS, JSON.stringify(c)); } catch (e2) { } }
  }
  var kr = function (n) { var c = window.TS && TS.on && TS.currency; if (c && c !== "SEK") return Number(n).toLocaleString("sv-SE", { style: "currency", currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }); /* 79,90 visas som 79,90 och inte avrundat: det är priset kunden betalar */
    var h = Math.round(n * 100) / 100, d = h % 1 ? "," + h.toFixed(2).split(".")[1] : ""; return String(Math.floor(h)).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + d + " kr"; };
  /* kategorierna som det finns varor i */
  var cats = function () { return D.CATS.filter(function (k) { return D.P.some(function (p) { return p.cat === k.id; }); }); };
  /* leveranstid i vardagar: varans egen, annars den vanliga */
  var levOf = function (p) { return p && p.studio ? [5, 8] : p && p.lev || LEV; };
  /* Jämförpris. Shopifys eget om det är ifyllt, annars räknat ur mängden i storleken eller namnet: "12 kg", "12x85 g", "300 st". */
  var JFK = { foder: 1, tillskott: 1, pase: 1, ben: 1, sack: 1, rulle: 1, underlag: 1, tvatt: 1, burk: 1 };
  function mangd(s) {
    s = String(s || "").toLowerCase().replace(/,(?=\d)/g, ".").replace(/\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?)+\s*(?:cm|mm|m)(?![a-zåäö0-9])/g, " ").replace(/\d+(?:\.\d+)?\s*[–—-]\s*\d+(?:\.\d+)?\s*(?:kg|cm|g|m)\b/g, " ").replace(/\d+(?:\.\d+)?\s*(?:cm|mm)(?![a-zåäö0-9])/g, " ");
    var g = 1, m = /(\d+)\s*[x×]\s*(?=\d)/.exec(s); if (m) { g = +m[1]; s = s.replace(m[0], ""); }
    m = /(\d+(?:\.\d+)?)\s*(kg|hg|gram|g|liter|l|dl|cl|ml)(?![a-zåäö0-9])/.exec(s); var E = { kg: [1, "kg"], hg: [.1, "kg"], gram: [.001, "kg"], g: [.001, "kg"], liter: [1, "l"], l: [1, "l"], dl: [.1, "l"], cl: [.01, "l"], ml: [.001, "l"] };
    if (m) { var pk = g === 1 && /(\d+)\s*-?\s?(?:pack|p)(?![a-zåäö])|(\d+)\s*(?:st|styck)\s*(?:à|á|x|×)/.exec(s.replace(m[0], " ")); if (pk) g = +(pk[1] || pk[2]) || 1; return [Math.round(g * +m[1] * E[m[2]][0] * 1e6) / 1e6, E[m[2]][1]]; }
    m = /(\d+)\s*(?:st\b|styck|-?\s?pack|-?p\b)/.exec(s); return m && +m[1] > 1 ? [g * +m[1], "st"] : null;
  }
  function jfr(p, size, v) {
    if (v && v.jfr) return kr(v.jfr[0]) + "/" + v.jfr[1]; if (!JFK[p.kind]) return "";
    if (!v && p.ext && p.variants.length && p.variants[0].jfr) return (p.fr ? "från " : "") + kr(Math.min.apply(null, p.variants.map(function (x) { return x.jfr ? x.jfr[0] : 1e9; }))) + "/" + p.variants[0].jfr[1];
    if (p.fr && !v) return ""; var m = mangd(size) || mangd(p.n), pr = v ? v.pr : p.pr; return m && m[0] > 0 ? kr(pr / m[0]) + "/" + m[1] : "";
  }
  var pets = function () { return S.pets.length ? S.pets : EX; };
  var cur = function () { var l = pets(); return l.filter(function (p) { return p.id === S.act; })[0] || l[0]; };
  var isEx = function () { return !S.pets.length; };
  function petFor(sp) { var c = cur(); if (c.species === sp) return c; return pets().filter(function (p) { return p.species === sp; })[0] || EX[sp === "katt" ? 1 : 0]; }
  var GIFT = { id: "presentkort", gift: 1, n: "Presentkort", pr: 500, a: "alla", cat: "present", t: [], col: [{ n: "Digitalt", hex: "#1A4A36" }], d: "Ett presentkort på valfritt belopp, med en egen hälsning.", m: "Digitalt, skickas via e-post" };
  var prod = function (id) { if (id === "presentkort") return GIFT; return D.P.filter(function (p) { return p.id === id; })[0] || (live() ? undefined : exProd(id)); };
  /* exempelprodukterna. I en riktig butik används de bara till bilden på "Gör det personligt", aldrig som varor. */
  function exProd(id) { return (D.PX || D.P).filter(function (p) { return p.id === id; })[0]; }
  /* Startpaket, säsongstips och Nosas svar pekar på exempelprodukter. I en riktig butik blir det motsvarande vara i lager, eller ingen alls. */
  function lik(id) {
    if (!live()) return prod(id);
    var x = D.P.filter(function (p) { return p.id === id; })[0], m = exProd(id); if (x || !m) return x;
    var l = D.P.filter(function (p) { return p.kind === m.kind && p.kind !== "ovrigt" && (p.a === m.a || p.a === "alla" || m.a === "alla") && p.variants.some(function (v) { return v.ok; }); });
    return l.filter(function (p) { return p.a === m.a; })[0] || l[0];
  }
  var shopOn = function () { return !!(window.TS && TS.on); };
  /* Provrummet behöver frilagda bilder. Saknar butikens produkter sådana visas exemplen i verktygen. */
  function toolList() { return live() || D.P.some(function (p) { return D.CUT[p.id]; }) || !D.PX ? D.P : D.PX; }
  function inShop(id) { return !shopOn() || id === "presentkort" || D.P.some(function (p) { return p.id === id; }); }
  /* Skarpt läge: en riktig Shopify-butik är inkopplad. Då visas inga exempel, och bara det som verkligen fungerar utlovas. */
  var live = function () { return shopOn() && !TS.test; };
  var has = function (k) { if (!live()) return true; if (k === "presentkort") return !!TS.gift; if (k === "personligt") return D.P.some(function (p) { return p.studio; }); return !!(window.TUFSA_TJANSTER || {})[k]; };
  var mailOn = function () { return !live() || !!(window.TUFSA_KLAVIYO || {}).publicKey; };
  var mejla = function (amne, text) { var u = "mailto:" + ((window.TUFSA_FIRMA || {}).epost || "support@tufs.se") + "?subject=" + encodeURIComponent(amne) + "&body=" + encodeURIComponent(text); location.href = u; return u; };
  var variantOf = function (i) { var p = prod(i.id); return p && p.ext && !p.gc && shopOn() ? TS.variant(p, i.ci, i.size, who(p), i.val) : null; };
  /* vad storleksalternativet heter i butiken: "storlek", "vikt", "smak" … */
  var szLbl = function (p) { var n = p && p.sizeOpt; return !n || /storlek|size/i.test(n) ? "storlek" : n.toLowerCase(); };
  var stor1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  /* raden under namnet i varukorg, kassa och order */
  var radTxt = function (p, i, utanSz) { return [p.col.length > 1 && p.col[i.ci] ? p.col[i.ci].n : "", !utanSz && i.size && i.size !== "En storlek" ? szLbl(p) + " " + i.size : ""].concat(i.val ? Object.keys(i.val).map(function (k) { return k.toLowerCase() + " " + i.val[k]; }) : []).concat(i.note).filter(Boolean).join(" · "); };
  /* storleksbyte gäller sådant som ska passa, inte förpackningar */
  var FORP = { foder: 1, tillskott: 1, pase: 1, ben: 1, sack: 1, rulle: 1, underlag: 1, tvatt: 1, burk: 1, tand: 1, fasting: 1 };
  var passform = function (p) { return !!(p && p.sizes && !FORP[p.kind]); };
  /* går raden att köpa just nu? */
  var buyable = function (i) { var p = prod(i.id); if (!p) return false; if (!shopOn()) return true; if (i.id === "presentkort") return !!TS.gift && TS.gift.variants.some(function (v) { return v.pr === i.amt && v.ok; }); var v = variantOf(i); return !!(v && v.ok); };
  var price = function (i) { var v = i.amt ? null : variantOf(i), p = prod(i.id); return i.amt || (v ? v.pr : p ? p.pr : 0); };
  var pris = function (p) { return (p.fr ? "från " : "") + kr(p.pr); };
  var giftOnly = function () { return S.cart.length && S.cart.every(function (i) { return i.id === "presentkort"; }); };
  /* leveransdatum i vardagar, med brytpunkt kl. 15 och röda dagar */
  var WDS = ["sön", "mån", "tis", "ons", "tors", "fre", "lör"], RED = {};
  /* röda dagar och aftnar: de fasta, de som följer påsken och midsommarafton */
  function rod(d) {
    var y = d.getFullYear(), r = RED[y];
    if (!r) {
      r = RED[y] = {}; ["1-1", "1-6", "5-1", "6-6", "12-24", "12-25", "12-26", "12-31"].forEach(function (k) { r[k] = 1; });
      var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
      [-2, 1, 39].forEach(function (n) { var x = new Date(y, Math.floor(q / 31) - 1, q % 31 + 1 + n); r[(x.getMonth() + 1) + "-" + x.getDate()] = 1; });
      for (var i = 19; i < 26; i++) if (new Date(y, 5, i).getDay() === 5) r["6-" + i] = 1;
    }
    return r[(d.getMonth() + 1) + "-" + d.getDate()];
  }
  /* packas i dag bara på vardagar före kl. 15, annars nästa vardag */
  function packasIdag(at) { var d = at ? new Date(at) : new Date(); return d.getHours() < 15 && !!(d.getDay() % 6) && !rod(d); }
  function biz(n, at) { var d = at ? new Date(at) : new Date(); if (!packasIdag(at)) n++; while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !rod(d)) n--; } return d; }
  function dfmt(d) { return WDS[d.getDay()] + " " + d.getDate() + " " + D.MONTHS[d.getMonth()].slice(0, 3).toLowerCase(); }
  function eta(a, b, at) { return a === b ? dfmt(biz(a, at)) : dfmt(biz(a, at)) + "–" + dfmt(biz(b, at)); }
  /* I december: hinner paketet fram till julafton? Annars express, och sist presentkortet som kommer direkt. */
  function julNote(p) {
    var d = new Date(), f = function (x) { return x.getMonth() === 11 && x.getDate() < 24 && x.getFullYear() === d.getFullYear(); };
    if (d.getMonth() !== 11 || d.getDate() > 24) return "";
    var pk = has("presentkort") ? 'Behöver du något till julafton kommer ett <a href="#presentkort">presentkort</a> via e-post direkt.' : "Hinner tyvärr inte fram till julafton.";
    if (p.studio) return '<span class="jul">' + (f(biz(8)) ? "Hinner fram till julafton." : pk) + "</span>";
    return '<span class="jul">' + (f(biz(levOf(p)[1])) ? "Hinner fram till julafton." : express() && levOf(p)[1] <= LEV[1] && f(biz(1)) ? "Till julafton? Välj express i kassan, så är paketet framme <b>" + dfmt(biz(1)) + "</b>." : pk) + "</span>";
  }
  /* express utlovas bara när butiken har slagit på det (config.js), och bara för varor med vanlig leveranstid */
  function express() { return !live() || !!LV.express; }
  function cutoff() { return packasIdag() ? "före kl. 15 i dag" : "i dag"; }
  /* varor som inte längre finns tas bort. Med en Shopify-butik görs det i extra.js när sortimentet är hämtat. */
  if (!shopOn()) { S.cart = S.cart.filter(function (i) { return prod(i.id); }); S.fav = S.fav.filter(prod); S.subs = S.subs.filter(function (x) { return prod(x.id); }); S.watch = S.watch.filter(prod); }
  [S.cart, S.looks].forEach(function (l) { l.forEach(function (i) { var p = prod(i.id || i.pid); if (p && i.ci >= p.col.length) i.ci = 0; }); });
  var gen = function (n) { return /[sxz]$/i.test(n) ? n : n + "s"; };
  function sizeOf(key, v, list) { var t = D.SIZES[key], hit = null; (list || Object.keys(t)).forEach(function (s) { if (t[s] && v >= t[s][0] && v <= t[s][1]) hit = s; }); return hit; }
  function who(p) { var c = cur(); return (p.a === "alla" || p.a === c.species) ? c : petFor(p.a); }
  var INK = {};
  function innK(p, pet) { var k = p.id + "|" + pet.species + "|" + (pet.allergy || []).join(); return INK[k] || (INK[k] = window.T.innehall(p.sam, pet)); }
  function fit(p, pet) {
    if (p.a !== "alla" && p.a !== pet.species) return { no: 1, msg: "För " + p.a };
    /* har kunden bara en katt gissar vi aldrig en hundstorlek från exempelhunden */
    if (pet.ex && S.pets.length && p.a !== "alla") return { annan: 1, msg: "Till " + p.a };
    var r = {};
    if (p.ing && pet.allergy) { var hit = p.ing.filter(function (i) { return pet.allergy.indexOf(i) >= 0; }); if (hit.length) r.warn = "Innehåller " + hit.join(", ") + ". " + pet.name + " är allergisk."; }
    if (p.sam && !r.warn && window.T && window.T.innehall) { var ih = innK(p, pet); if (ih.fara.length) r.warn = "Innehåller " + ih.fara[0].t.toLowerCase() + ", som inte är bra för " + pet.name + "."; else if (ih.tal.length) r.warn = "Innehåller " + ih.tal[0].a + ". " + pet.name + " är allergisk."; else if (ih.dolt.length) r.kan = ih.dolt[0]; }
    if (p.kind === "foder" && !r.warn && pet.born && !pet.ex) { var fl = foderLiv(p, pet); if (fl) r.warn = fl; }
    if (p.sz) {
      var key = p.sz; if (pet.species === "katt" && key === "chest") key = "catchest";
      var v = /chest/.test(key) ? pet.chest : /neck/.test(key) ? pet.neck : /back/.test(key) ? pet.back : pet.weight;
      r.size = sizeOf(key, v, p.sizes);
      r.msg = r.size ? "Passar " + pet.name + " · " + (r.size === "En storlek" ? "en storlek" : "storlek\u00a0" + r.size) : "Finns inte i " + gen(pet.name) + " storlek";
      if (!r.size) r.none = 1;
      else if (pet.species === "hund" && /chest|neck/.test(key)) { var g = grow(pet, key, v, p.sizes, r.size); if (g) r.grow = g.stays ? "Räcker även när " + pet.name + " är fullvuxen" : "Växer ur den runt " + g.when + (g.next ? ", sedan storlek " + g.next : ""); }
    } else r.msg = p.ext && p.sizes && p.sizes.length > 1 ? "Flera storlekar" : p.artOkand ? "" : "Passar " + pet.name; /* lova aldrig att något passar när butiken saknar storlekstabell eller art */
    return r;
  }
  /* valpfoder till en vuxen hund, eller vuxenfoder till en valp, är fel foder även om arten stämmer */
  function foderLiv(p, pet) {
    var n = p.n.toLowerCase(), ar = (Date.now() - new Date(pet.born)) / 315576e5, katt = pet.species === "katt", u = katt ? "kattungar" : "valpar", har = " " + pet.name + " är " + (ar < 1 ? Math.max(1, Math.round(ar * 12)) + " mån." : Math.floor(ar) + " år."), slut = katt ? 1.25 : (pet.weight || 0) >= 25 ? 2 : 1.5;
    if (/valp|puppy|junior|kattung|kitten/.test(n)) return ar > slut ? "Fodret är gjort för " + u + "." + har : "";
    if (/senior|äldre/.test(n)) return ar < 6 ? "Fodret är gjort för äldre " + (katt ? "katter." : "hundar.") + har : "";
    return /adult|vuxen/.test(n) && ar < (katt ? .9 : 1) ? "Fodret är gjort för vuxna " + (katt ? "katter." : "hundar.") + har : "";
  }
  /* Valpar växer. Tillväxten följer en mättnadskurva efter rasens vikt; dagens mått räknas fram till vuxen storlek. Ungefärligt. */
  var MON = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
  function grow(pet, key, v, list, size) {
    if (!pet.born) return null;
    var am = (Date.now() - new Date(pet.born)) / (864e5 * 30.44), b = A.BREEDS[pet.breed] || A.BREEDS.blandras, w = pet.ex ? b.w : Math.max(pet.weight || 0, b.w);
    var lim = w >= 25 ? 18 : w >= 10 ? 14 : 11; if (am >= lim || am < 1.5) return null;
    var tau = w >= 25 ? 4.2 : w >= 10 ? 3.4 : 2.6, g = function (a) { return 0.38 + 0.62 * (1 - Math.exp(-a / tau)); }, adult = v / g(am);
    for (var wk = 2; wk <= 70; wk++) { var s2 = sizeOf(key, adult * g(am + wk / 4.35), list); if (s2 !== size) { var d = new Date(Date.now() + wk * 7 * 864e5); return { weeks: wk, when: MON[d.getMonth()], next: s2 }; } }
    return { stays: 1 };
  }
  function fitLine(p, pet) { var f = fit(p, pet); return f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : !f.msg ? "" : '<p class="fit' + (f.none || f.no ? " no" : "") + '">' + esc(f.msg) + "</p>" + (f.grow ? '<p class="fit grow">' + esc(f.grow) + "</p>" : ""); }
  function petArt(pet, o) { return A.pet(pet, o); }
  function avatar(pet, cls) { return '<span class="av ' + pet.species + " " + (cls || "") + '">' + (pet.photo || pet.av ? '<img src="' + (pet.photo || pet.av) + '" alt="">' : A.pet(pet, { noShadow: 1 }).replace(/viewBox="[^"]*"/, 'viewBox="' + A.mitt(pet) + '" class="port"')) + "</span>"; }
  function art(p, ci, pet, o, x) {
    var c = p.col[ci || 0].hex; pet = pet || who(p); x = x || {};
    if (p.wear && p.kind !== "bricka") return A.pet(Object.assign({}, pet, { photo: null, wear: { kind: p.kind, color: c } }), o);
    if (p.kind === "bricka") return A.object("bricka", c, { text: (x.text || pet.name).toUpperCase(), text2: x.text2, shape: x.shape }, o);
    if (p.kind === "poster" || p.kind === "canvas" || p.kind === "mugg") { var st = x.style || "renassans"; return A.object(p.kind, c, { style: st, petSvg: A.pet(Object.assign({}, pet, { wear: st === "renassans" ? { kind: "ruff" } : st === "superhjalte" ? { kind: "cape", color: "#D9483B" } : null }), { inner: 1 }) }, o); }
    if (p.kind === "skal" && p.studio) return A.object("skal", c, { text: x.text || pet.name }, o);
    return A.object(p.kind, c, x, o);
  }
  var ADR = window.TUFSA_ADR, IMG = ADR.asset("assets/img/");
  /* ---------- MIN MODELL: produkten på djurets eget foto ----------
     Kunden pekar ut tre punkter på fotot. Ritningens tre punkter räknas om till dem (affin avbildning),
     så plagget hamnar rätt även om djuret står åt andra hållet. Fotots ljus och skuggor läggs över plagget. */
  var EXM = { "ex-doris": { img: IMG + "mm-doris.webp", w: 1024, h: 688, pts: [[762, 236], [660, 213], [664, 402], [250, 250]], bg: "#E9DCCB", ex: 1 }, "ex-sixten": { img: IMG + "mm-sixten.webp", w: 880, h: 1168, pts: [[442, 455], [305, 560], [580, 560]], bg: "#E7D9C6", ex: 1 } };
  var TMPM = {}, BLOB = {};
  function model(pet) { return pet ? (TMPM[pet.id] || pet.model || EXM[pet.id] || null) : null; }
  function setModel(pet, m) {
    var own = S.pets.filter(function (q) { return q.id === pet.id; })[0];
    if (own) { if (m) own.model = m; else delete own.model; save(); } else { if (m) TMPM[pet.id] = m; else delete TMPM[pet.id]; }
  }
  function wearable(p) { return !!(p && p.wear); }
  function aff(s, d) {
    var x1 = s[0][0], y1 = s[0][1], x2 = s[1][0], y2 = s[1][1], x3 = s[2][0], y3 = s[2][1];
    var det = x1 * (y2 - y3) - x2 * (y1 - y3) + x3 * (y1 - y2);
    if (Math.abs(det) < 1e-6) return null;
    function sol(u1, u2, u3) { return [(u1 * (y2 - y3) - u2 * (y1 - y3) + u3 * (y1 - y2)) / det, (x1 * (u2 - u3) - x2 * (u1 - u3) + x3 * (u1 - u2)) / det, (x1 * (y2 * u3 - y3 * u2) - x2 * (y1 * u3 - y3 * u1) + x3 * (y1 * u2 - y2 * u1)) / det]; }
    var u = sol(d[0][0], d[1][0], d[2][0]), v = sol(d[0][1], d[1][1], d[2][1]);
    return [u[0], v[0], u[1], v[1], u[2], v[2]];
  }
  /* egna foton ligger som data-URL; i bilderna används en blob-adress så samma foto inte kopieras in i sidan många gånger */
  function msrc(m) {
    if (!/^data:/.test(m.img)) return m.img;
    var k = m.img.length + ":" + m.img.slice(-40);
    if (!BLOB[k]) { try { var b = atob(m.img.split(",")[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); BLOB[k] = URL.createObjectURL(new Blob([a], { type: "image/jpeg" })); } catch (e) { return m.img; } }
    return BLOB[k];
  }
  /* hund: kroppen passas in efter manke, bröst och svansrot; halsband och annat runt halsen följer kroppens skala men sitter på halspunkten */
  var NECK = { halsband: 1, koppel: 1, lampa: 1, bricka: 1, bandana: 1, ruff: 1 };
  function fitM(pet, p, pts) {
    var c = A.anchors(pet);
    if (c.length === 3 || pts.length === 3) return aff(c.slice(-3), pts.slice(-3));
    var M = aff(c.slice(1), pts.slice(1)); if (!M || !NECK[p.kind]) return M;
    var h = c[0], q = pts[0];
    return [M[0], M[1], M[2], M[3], q[0] - (M[0] * h[0] + M[2] * h[1]), q[1] - (M[1] * h[0] + M[3] * h[1])];
  }
  /* Plagg ritade direkt i fotots koordinater för hund i profil. Kroppen beskrivs av manke W, bröst C och svansrot R:
     P(u, v) = W + u·(R − W) + v·(C − W). Halsen beskrivs av halspunkten och en halsriktning som lutar framåt och uppåt. */
  function dogWear(p, hex, pts) {
    var H = pts[0], W = pts[1], C = pts[2], R = pts[3], U = [R[0] - W[0], R[1] - W[1]], Vv = [C[0] - W[0], C[1] - W[1]];
    var d = Math.hypot(Vv[0], Vv[1]), L = Math.hypot(U[0], U[1]); if (d < 4 || L < 4) return "";
    function P(u, v) { return [W[0] + u * U[0] + v * Vv[0], W[1] + u * U[1] + v * Vv[1]]; }
    function f(q) { return Math.round(q[0] * 10) / 10 + " " + Math.round(q[1] * 10) / 10; }
    function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k]; }
    function nrm(a) { var l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }
    var fwd = nrm([-U[0], -U[1]]), up = nrm([-Vv[0], -Vv[1]]), k = p.kind, dk = A.sh(hex, A.lum(hex) > 0.6 ? -0.3 : -0.35), lt = A.sh(hex, 0.35), sw = function (x) { return Math.round(x * d * 10) / 10; };
    var out = "";
    if (k === "tacke" || k === "kyl" || k === "regn" || k === "vast") {
      var e = k === "vast" ? 0.58 : k === "regn" ? 1.02 : 0.95, lo = k === "regn" ? 0.08 : 0;
      var path = "M" + f(P(-0.17, -0.05)) + " Q" + f(P(e * 0.45, -0.12)) + " " + f(P(e - 0.04, -0.05)) + " Q" + f(P(e + 0.05, 0.16)) + " " + f(P(e - 0.06, 0.4 + lo)) +
        " C" + f(P(e * 0.7, 0.52 + lo)) + " " + f(P(0.42, 0.62 + lo)) + " " + f(P(0.2, 0.76 + lo)) + " Q" + f(P(0.05, 0.9 + lo)) + " " + f(P(-0.1, 0.84)) + " Q" + f(P(-0.27, 0.62)) + " " + f(P(-0.25, 0.26)) + " Q" + f(P(-0.24, 0.02)) + " " + f(P(-0.17, -0.05)) + "Z";
      var id = "dw" + (++mmN);
      out += '<line x1="' + f(P(0.42, 0.66)).replace(" ", '" y1="') + '" x2="' + f(P(0.44, 0.97)).replace(" ", '" y2="') + '" stroke="' + dk + '" stroke-width="' + sw(0.07) + '" stroke-linecap="round"/>';
      out += '<clipPath id="' + id + '"><path d="' + path + '"/></clipPath><path d="' + path + '" fill="' + hex + '"/>';
      var g0 = P(0.4, -0.12), g1 = P(0.4, 0.85);
      out += '<linearGradient id="' + id + 'v" gradientUnits="userSpaceOnUse" x1="' + g0[0] + '" y1="' + g0[1] + '" x2="' + g1[0] + '" y2="' + g1[1] + '"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>';
      out += '<g clip-path="url(#' + id + ')" fill="none">';
      if (k === "tacke" && p.id !== "mys-fleece") for (var i = 1; i < 6; i++) { var vv = -0.12 + i * 0.16; out += '<path d="M' + f(P(-0.3, vv)) + " Q" + f(P(0.45, vv - 0.04)) + " " + f(P(1.1, vv + 0.02)) + '" stroke="' + dk + '" stroke-width="' + sw(0.022) + '" opacity=".5"/><path d="M' + f(P(-0.3, vv + 0.02)) + " Q" + f(P(0.45, vv - 0.02)) + " " + f(P(1.1, vv + 0.04)) + '" stroke="#fff" stroke-width="' + sw(0.012) + '" opacity=".22"/>'; }
      if (p.id === "mys-fleece") out += '<path d="' + path + '" stroke="' + lt + '" stroke-width="' + sw(0.06) + '" opacity=".35"/>';
      if (k === "kyl") for (var j = 0; j < 4; j++) { var y = 0.12 + j * 0.16, w = ""; for (var t = -0.2; t <= 1.05; t += 0.05) w += (w ? " L" : "M") + f(P(t, y + Math.sin(t * 28) * 0.025)); out += '<path d="' + w + '" stroke="' + lt + '" stroke-width="' + sw(0.018) + '" opacity=".9"/>'; }
      if (k === "regn") out += '<path d="M' + f(P(-0.2, 0.62)) + " Q" + f(P(0.2, 0.86)) + " " + f(P(e - 0.06, 0.52)) + '" stroke="#EEF2F4" stroke-width="' + sw(0.045) + '"/>';
      if (k === "vast") out += '<path d="M' + f(P(0.06, -0.2)) + " L" + f(P(0.06, 1.1)) + " M" + f(P(0.34, -0.2)) + " L" + f(P(0.34, 1.1)) + '" stroke="#D3D8DC" stroke-width="' + sw(0.07) + '"/>';
      out += '<path d="' + path + '" fill="url(#' + id + 'v)" stroke="none"/></g>';
      out += '<path d="' + path + '" fill="none" stroke="' + dk + '" stroke-width="' + sw(0.03) + '" stroke-linejoin="round"/>';
      if (k === "regn") out += '<path d="M' + f(P(-0.16, -0.07)) + " Q" + f(P(-0.3, -0.2)) + " " + f(P(-0.22, 0.12)) + '" fill="none" stroke="' + dk + '" stroke-width="' + sw(0.05) + '" stroke-linecap="round"/>';
      return out;
    }
    if (k === "sele") {
      var st = ' fill="none" stroke="' + hex + '" stroke-width="' + sw(0.105) + '" stroke-linecap="round" stroke-linejoin="round"';
      var a0 = P(-0.09, -0.03), a1 = P(-0.25, 0.56), g0 = P(0.15, -0.05), g1 = P(0.14, 1.0);
      var straps = "M" + f(a0) + " Q" + f(P(-0.24, 0.12)) + " " + f(a1) + " M" + f(g0) + " Q" + f(P(0.19, 0.48)) + " " + f(g1) + " M" + f(a0) + " L" + f(g0) + " M" + f(a1) + " Q" + f(P(-0.14, 0.97)) + " " + f(g1);
      out += '<path d="' + straps + '"' + st + "/>";
      out += '<path d="' + straps + '" fill="none" stroke="' + lt + '" stroke-width="' + sw(0.012) + '" stroke-dasharray="' + sw(0.03) + " " + sw(0.025) + '" opacity=".75"/>';
      var bk = P(0.175, 0.5), ring = P(0.03, -0.09);
      out += '<rect x="' + (bk[0] - sw(0.06)) + '" y="' + (bk[1] - sw(0.05)) + '" width="' + sw(0.12) + '" height="' + sw(0.1) + '" rx="' + sw(0.02) + '" fill="#A9AFB3" stroke="#6F767A" stroke-width="' + sw(0.012) + '"/>';
      out += '<circle cx="' + ring[0] + '" cy="' + ring[1] + '" r="' + sw(0.055) + '" fill="none" stroke="#B9BFC3" stroke-width="' + sw(0.022) + '"/>';
      return out;
    }
    /* halsen */
    var n = nrm([0.55 * fwd[0] + 0.85 * up[0], 0.55 * fwd[1] + 0.85 * up[1]]), s = [-n[1], n[0]];
    if (s[0] * (fwd[0] - up[0]) + s[1] * (fwd[1] - up[1]) < 0) s = [-s[0], -s[1]];
    var r = 0.36 * d, A0 = add(H, s, -r), B0 = add(H, s, r), cc = add(H, n, -0.08 * d), col = k === "lampa" ? "#2B2B2E" : k === "bricka" ? "#7A4B2A" : hex;
    var band = '<path d="M' + f(A0) + " Q" + f(cc) + " " + f(B0) + '" fill="none" stroke="' + col + '" stroke-width="' + sw(k === "bandana" ? 0.075 : 0.1) + '" stroke-linecap="round"/>';
    if (k === "koppel") { var e0 = add(add(A0, up, 3.2 * d), fwd, -1.4 * d), c1 = add(add(A0, up, 0.2 * d), fwd, -0.9 * d); out += '<path d="M' + f(A0) + " Q" + f(c1) + " " + f(e0) + '" fill="none" stroke="' + hex + '" stroke-width="' + sw(0.05) + '" stroke-linecap="round"/>'; }
    if (k === "bandana") {
      var tip = add(add(B0, fwd, 0.04 * d), [0, 1], 0.42 * d), back = add(add(H, s, 0.05 * d), [0, 1], 0.22 * d), a2 = add(H, s, -0.55 * r);
      out += '<path d="M' + f(a2) + " Q" + f(back) + " " + f(tip) + " L" + f(B0) + " Q" + f(cc) + " " + f(a2) + 'Z" fill="' + hex + '" stroke="' + dk + '" stroke-width="' + sw(0.012) + '"/>';
      for (var q = 0; q < 5; q++) { var dt = add(add(a2, [tip[0] - a2[0], tip[1] - a2[1]], 0.25 + q * 0.12), s, 0.1 * d * (q % 2 ? 1 : -0.2)); out += '<circle cx="' + dt[0] + '" cy="' + dt[1] + '" r="' + sw(0.018) + '" fill="' + lt + '"/>'; }
    }
    out += band + '<path d="M' + f(add(A0, s, 0.05 * d)) + " Q" + f(cc) + " " + f(add(B0, s, -0.05 * d)) + '" fill="none" stroke="' + lt + '" stroke-width="' + sw(0.012) + '" stroke-dasharray="' + sw(0.025) + " " + sw(0.02) + '" opacity=".6"/>';
    var rg = add(B0, s, 0.02 * d);
    if (k === "halsband" || k === "koppel" || k === "bricka" || k === "bandana") out += '<circle cx="' + rg[0] + '" cy="' + (rg[1] + sw(0.04)) + '" r="' + sw(0.035) + '" fill="none" stroke="#D9B44A" stroke-width="' + sw(0.016) + '"/>';
    if (k === "bricka") out += '<circle cx="' + rg[0] + '" cy="' + (rg[1] + sw(0.12)) + '" r="' + sw(0.075) + '" fill="' + hex + '" stroke="' + A.sh(hex, -0.3) + '" stroke-width="' + sw(0.012) + '"/>';
    if (k === "lampa") out += '<circle cx="' + rg[0] + '" cy="' + (rg[1] + sw(0.08)) + '" r="' + sw(0.22) + '" fill="' + hex + '" opacity=".28"/><circle cx="' + rg[0] + '" cy="' + (rg[1] + sw(0.08)) + '" r="' + sw(0.07) + '" fill="' + hex + '" stroke="#2B2B2E" stroke-width="' + sw(0.015) + '"/>';
    return out;
  }
  var mmN = 0;
  function r2(n) { return Math.round(n * 1000) / 1000; }
  function onModel(pet, p, ci, o) {
    o = o || {}; var m = o.m || model(pet); if (!m || !wearable(p)) return "";
    var col = p.col[ci || 0], dogp = pet.species !== "katt" && m.pts.length === 4, M = dogp ? [1, 0, 0, 1, 0, 0] : fitM(pet, p, m.pts); if (!M) return "";
    var g = dogp ? dogWear(p, col.hex, m.pts) : A.pet(Object.assign({}, pet, { photo: null, wear: { kind: p.kind, color: col.hex } }), { only: "wear", inner: 1 });
    if (!g || !/<(path|rect|circle|line|ellipse)/.test(g)) return "";
    var id = "mm" + (++mmN), k = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), src = o.src || msrc(m), W = m.w, H = m.h, box = "0 0 " + W + " " + H;
    /* beskärning runt plagget: halsplagg kring halsen, kroppsplagg kring bålen */
    if (o.ar) {
      var pt = m.pts, fc = dogp ? (NECK[p.kind] ? [pt[0][0] - (pt[1][0] - pt[0][0]) * 0.15, (pt[0][1] + pt[2][1]) / 2] : [(pt[1][0] + pt[3][0]) / 2, (pt[1][1] + pt[2][1]) / 2]) : [(pt[0][0] + pt[1][0] + pt[2][0]) / 3, (pt[0][1] + pt[1][1] + pt[2][1]) / 3];
      var z = o.z || 0.92, ch = H * z, cw = ch * o.ar;
      if (cw > W) { cw = W; ch = cw / o.ar; } if (ch > H) { ch = H; cw = ch * o.ar; }
      var x0 = Math.min(W - cw, Math.max(0, fc[0] - cw / 2)), y0 = Math.min(H - ch, Math.max(0, fc[1] - ch * 0.48));
      box = r2(x0) + " " + r2(y0) + " " + r2(cw) + " " + r2(ch);
    }
    var tf = '<feFuncR type="linear" slope="1.9" intercept="-.3"/><feFuncG type="linear" slope="1.9" intercept="-.3"/><feFuncB type="linear" slope="1.9" intercept="-.3"/>';
    return '<svg class="mm-svg" xmlns="http://www.w3.org/2000/svg"' + (o.size ? ' width="' + W + '" height="' + H + '"' : "") + ' viewBox="' + box + '" preserveAspectRatio="' + (o.par || "xMidYMid meet") + '" style="background:' + (m.bg || "#E9DCCB") + '" role="img" aria-label="' + esc(o.label || pet.name + " i " + p.n + ", " + col.n) + '"><defs>' +
      '<g id="' + id + 'g" transform="matrix(' + M.map(r2).join(" ") + ')">' + g + "</g>" +
      '<filter id="' + id + 'w"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>' +
      '<mask id="' + id + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><use href="#' + id + 'g" filter="url(#' + id + 'w)"/></mask>' +
      '<filter id="' + id + 's" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="' + r2(2.2 * k) + '" stdDeviation="' + r2(2 * k) + '" flood-color="#2A1A0A" flood-opacity=".4"/></filter>' +
      '<filter id="' + id + 't" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="' + r2(W / 110) + '"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer>' + tf + "</feComponentTransfer></filter>" +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#FFF6E6" stop-opacity=".3"/><stop offset=".5" stop-color="#FFF" stop-opacity="0"/><stop offset="1" stop-color="#1C120A" stop-opacity=".22"/></linearGradient></defs>' +
      '<image href="' + src + '" width="' + W + '" height="' + H + '"/>' +
      '<use href="#' + id + 'g" filter="url(#' + id + 's)" opacity=".97"/>' +
      '<image href="' + src + '" width="' + W + '" height="' + H + '" mask="url(#' + id + 'm)" filter="url(#' + id + 't)" style="mix-blend-mode:multiply" opacity=".6"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'l)" mask="url(#' + id + 'm)"/>' + (o.extra || "") + "</svg>";
  }
  function mmStamp(pet) { var m = model(pet); return m && m.ex ? "Montage på AI-genererat exempelfoto" : "Montage på ditt foto av " + pet.name; }
  function hasCP(p, ci) { if (p.ext) return !ci || !!p.imgs[ci]; return !ci || (D.CP[p.id] || []).indexOf(ci) >= 0; }
  function psrc(p, ci, big) { if (p.ext) return TS.img(p.imgs[ci || 0] || p.imgs[0], big ? 1400 : 560); return IMG + "p-" + p.id + (ci && hasCP(p, ci) ? "-c" + ci : "") + (big ? "" : "-480") + ".webp"; }
  /* stora produktbilder finns i två storlekar; skarpa skärmar hämtar den större */
  function pset(p, ci, sizes) { if (p.ext) return ""; var b = IMG + "p-" + p.id + (ci && hasCP(p, ci) ? "-c" + ci : ""); return ' srcset="' + b + ".webp 900w, " + b + '-1400.webp 1400w" sizes="' + (sizes || "(max-width:900px) 100vw, 46vw") + '"'; }
  function thumb(p, big, ci) { return '<img src="' + psrc(p, ci, big) + '" alt="" loading="lazy" decoding="async">' + (ci && p.col && p.col[ci] && p.col[ci].hex && !hasCP(p, ci) ? '<i class="th-c" style="background:' + esc(p.col[ci].hex) + '" title="' + esc(p.col[ci].n) + '"></i>' : ""); }
  /* frilagda produktbilder: samma foto utan bakgrund */
  /* en graverad vara visas med den text som kunden skrev */
  function gText(i) { var m = /^Text: ([^·]+)/.exec(i.note || ""); return m ? m[1].trim() : ""; }
  function thumbI(p, i) { var t = gText(i), h = thumb(p, 0, i.ci); return t ? h.replace("<img ", '<img data-text="' + esc(t) + '" ') : h; }
  function cut(p, ci) { if (p.ext) return p.cuts ? p.cuts[ci || 0] || p.cuts[0] : ""; return D.CUT[p.id] ? IMG + "c-" + p.id + (ci && hasCP(p, ci) ? "-c" + ci : "") + ".webp" : ""; }
  function cutDim(p, ci) { return D.CUT[p.id + "-c" + ci] || D.CUT[p.id]; }
  function limg(name, alt, sizes, big) { return '<img src="' + IMG + name + '.webp" srcset="' + IMG + name + "-800.webp 800w, " + IMG + name + ".webp 1536w" + (big ? ", " + IMG + name + "-2560.webp 2560w" : "") + '" sizes="' + (sizes || "(max-width:860px) 150vw, 50vw") + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async">'; }
  function picksFor(n) { var c = cur(); return D.P.filter(function (p) { var f = fit(p, c); return !p.gift && !p.soldOut && !f.no && !f.none && !f.warn; }).sort(function (a, b) { return (b.best || 0) - (a.best || 0); }).slice(0, n); }
  function emptyCart(small) {
    if (small) return '<div class="cart-empty"><p class="lead">Varukorgen är tom.</p><p class="note">Det här passar ' + esc(cur().name) + ':</p><div class="ce-list">' + picksFor(3).map(function (p) { return '<a class="ce-it" href="#p-' + p.id + '"><span class="th">' + thumb(p) + '</span><span><b>' + esc(p.n) + '</b><small>' + pris(p) + '</small></span></a>'; }).join("") + '</div><div class="ctas"><a class="btn pri" href="#butik">Till butiken</a><a class="btn ghost" href="#onskelista">Önskelistan</a></div></div>';
    return '<div class="grid ce-grid">' + picksFor(8).map(card).join("") + '</div><div class="ctas" style="margin-top:28px"><a class="btn pri" href="#butik">Hela butiken</a><a class="btn ghost" href="#provrummet">Öppna Provrummet</a><a class="btn ghost" href="#onskelista">Önskelistan</a></div>';
  }
  var HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  /* fler färger än prickarna, eller färger utan känd kulör: antalet i ord */
  function flerF(p) { var o = p.col.some(function (k) { return k.okand; }), n = p.col.length; return n > 1 && o ? "<small>" + n + " färger</small>" : n > 5 ? "<small>+" + (n - 5) + "</small>" : ""; }
  function jfrKort(p) { var j = jfr(p); return j ? '<small class="jfr">' + j + "</small>" : ""; }
  function card(p) {
    var w = who(p), fav = S.fav.indexOf(p.id) >= 0;
    var cu = cut(p), tn = 0; for (var k = 0; k < p.id.length; k++) tn = (tn + p.id.charCodeAt(k)) % 5;
    return '<article class="pc' + (cu ? " has-cut t" + tn : "") + '" data-tilt="7"><a class="pc-img"' + (!S.egenAv && window.T && T.egenOK && T.egenOK(p) ? ' data-egen="' + p.id + '"' : "") + ' href="#p-' + p.id + '" tabindex="-1" aria-hidden="true">' + thumb(p) + (cu ? '<i class="pc-tint"></i><img class="pc-cut" src="' + cu + '" alt="" loading="lazy" decoding="async">' : "") + (p.soldOut ? '<span class="pc-slut">Slut i lager</span>' : p.wear && p.kind !== "bricka" && !(w.ex && S.pets.length) ? '<span class="pc-on">Prova på ' + esc(w.name) + "</span>" : "") + "</a>" +
      '<button class="fav" data-act="fav" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="Spara ' + esc(p.n) + ' i önskelistan">' + HEART + "</button>" +
      '<div class="pc-b"><h3><a href="#p-' + p.id + '">' + esc(p.n) + "</a></h3>" + fitLine(p, w) +
      '<div class="pc-f"><b>' + (T.prisKort ? T.prisKort(p) : pris(p)) + jfrKort(p) + '</b><span class="minidots" role="img" aria-label="' + p.col.length + (p.col.length === 1 ? " färg" : " färger") + '">' + p.col.slice(0, 5).map(function (c, i) { return c.okand ? "" : '<i style="--c:' + c.hex + '"' + (hasCP(p, i) && p.col.length > 1 && p.id !== "nord-sele" ? ' data-act="cardCol" data-id="' + p.id + '" data-ci="' + i + '" title="' + esc(c.n) + '"' : "") + "></i>"; }).join("") + flerF(p) + "</span></div></div></article>";
  }
  var PAW = '<g transform="scale(.48)"><g transform="rotate(-8 50 52)"><ellipse cx="15.5" cy="43" rx="6.6" ry="8.8" transform="rotate(-26 15.5 43)"/><ellipse cx="33.5" cy="23.5" rx="7.2" ry="9.8" transform="rotate(-9 33.5 23.5)"/><ellipse cx="60.5" cy="20.5" rx="7.2" ry="9.8" transform="rotate(9 60.5 20.5)"/><ellipse cx="81" cy="37" rx="6.6" ry="8.8" transform="rotate(26 81 37)"/><path d="M26 74C23.5 64.5 28.5 55.5 36.5 51.5 38 47 41.5 43.5 46.5 41.5 45.3 44.5 45.6 47.2 47.5 49.6 49.5 45 53 41.2 58 38.6 56.4 42.4 56.6 45.6 58.6 48.6 61 45.6 64.2 43.8 68.6 43.2 67 47 68.6 50.6 71.6 54.4 76 60 78.4 67.6 75.4 76 72.8 83.4 65.8 88 59.4 85.6 56 84.3 53.6 83 50.6 83 47.6 83 45.2 84.3 41.8 85.6 35.2 88 28.2 82.6 26 74Z"/></g></g>';
  function num1(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  /* Djurpasset som ett svävande kort med fram- och baksida */
  function passCard(c, tilt) {
    var hund = c.species === "hund", sz = sizeOf(hund ? "chest" : "catchest", c.chest), al = (c.allergy || []).join(", "), code = "";
    for (var i = 0; i < 30; i++) code += '<i style="--w:' + (1 + (c.name.charCodeAt(i % c.name.length) + i * 7) % 4) + '"></i>';
    return '<div class="pass3d"' + (tilt ? ' data-tilt="' + tilt + '"' : "") + ' data-act="passFlip" role="button" tabindex="0" aria-pressed="false" aria-label="Djurpass för ' + esc(c.name) + '. Vänd kortet för att se måtten."><div class="pass3d-in">' +
      '<div class="pass face front">' + avatar(c) + '<div><span class="eyebrow">Djurpass · ' + (hund ? "Hund" : "Katt") + "</span><h2>" + esc(c.name) + "</h2><dl><div><dt>Ras</dt><dd>" + esc(breedName(c)) + "</dd></div><div><dt>Ålder</dt><dd>" + (age(c) || "–") + "</dd></div><div><dt>Vikt</dt><dd>" + num1(c.weight) + ' kg</dd></div></dl></div><i class="holo"></i><span class="turn">Vänd kortet</span></div>' +
      '<div class="pass face back"><div class="pass-top"><span class="eyebrow">Mått och storlek</span><svg viewBox="0 0 48 48" aria-hidden="true">' + PAW + "</svg></div><dl><div><dt>Hals</dt><dd>" + num1(c.neck) + " cm</dd></div><div><dt>Bröst</dt><dd>" + num1(c.chest) + " cm</dd></div><div><dt>Rygg</dt><dd>" + num1(c.back) + " cm</dd></div>" + (sz ? "<div><dt>Selar</dt><dd>Storlek " + sz + "</dd></div>" : "") + '</dl><p class="pass-al">' + (al ? "Tål inte " + esc(al) : "Inga allergier sparade") + '</p><div class="pass-code" aria-hidden="true">' + code + '</div><i class="holo"></i></div>' +
      "</div></div>";
  }
  function bday(pet) {
    if (!pet.born) return null; var b = new Date(pet.born), n = new Date(), t = new Date(n.getFullYear(), b.getMonth(), b.getDate());
    if (t < new Date(n.getFullYear(), n.getMonth(), n.getDate())) t.setFullYear(t.getFullYear() + 1);
    if (t.getFullYear() <= b.getFullYear()) t = new Date(b.getFullYear() + 1, b.getMonth(), b.getDate()); /* född i år: första födelsedagen är nästa år */
    if (isNaN(t) || b > n) return null; return { days: Math.round((t - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5), age: t.getFullYear() - b.getFullYear() };
  }
  /* namnet på knappar: heter två husdjur likadant står rasen med */
  function petNamn(p) { var lika = pets().filter(function (q) { return q.name.trim().toLowerCase() === p.name.trim().toLowerCase(); }).length > 1; return esc(p.name) + (p.ex ? " <small>exempel</small>" : lika ? " <small>" + esc(breedName(p).toLowerCase()) + "</small>" : ""); }
  /* hela månader efter kalendern, så att åldern byter på själva födelsedagen */
  function manSedan(born, at) { var b = new Date(born), n = at ? new Date(at) : new Date(), d = b.getDate(), m = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth(), sist = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(); return Math.max(0, m - (n.getDate() < Math.min(d, sist) ? 1 : 0)) || 0; }
  function age(pet) { if (!pet.born) return ""; var m = manSedan(pet.born); return m < 12 ? m + " mån" : Math.floor(m / 12) + " år"; }
  function breedName(pet) { return A.ras(pet.species, pet.breed).n; }

  /* ---------- router och händelser ---------- */
  var V = {}, AFTER = {}, ACT = {}, ON = {}, view = { name: "hem", arg: null }, main = $("#main");
  var cleanups = [], io = null, lastVK = "", toastAct = false;
  var PH = { ordrar: ["l-paket", "Labrador som nosar på ett paket"], storleksguiden: ["l-matt", "Händer som mäter en hunds bröstomfång med måttband"], personligt: ["l-portratt", "Inramat hundporträtt i renässansstil på en grön vägg"], pafyllning: ["l-leverans", "Katt bredvid en kartong vid en grön ytterdörr"], sasong: ["l-vinter", "Tax i grönt täcke i snön"], start: ["l-valp", "Valp som sover i en havrefärgad bädd"], journal: ["l-regn", "Terrier i gul regnjacka på en skogsväg"], om: ["l-skog", "En person och en labrador på en skogsstig"] };
  function reveal() {
    var els = $$(".rv", main); if (io) io.disconnect();
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    io = new IntersectionObserver(function (list) { list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  /* första besöket: startbilden får hela nätet först, bilderna längre ner hämtas när den är framme eller när man skrollar */
  function startbildFore() {
    var im = $(".sf-a", main), klar = false;
    var slapp = function () { if (klar) return; klar = true; removeEventListener("scroll", slapp); $$("img[data-vs]", main).forEach(function (e) { if (e.dataset.vss) e.srcset = e.dataset.vss; e.src = e.dataset.vs; e.removeAttribute("data-vs"); e.removeAttribute("data-vss"); }); };
    if (!im || im.complete) return slapp();
    im.addEventListener("load", slapp); im.addEventListener("error", slapp); addEventListener("scroll", slapp, { passive: true }); setTimeout(slapp, 6000);
  }
  /* Medan Shopify svarar visas startfilmen och informationssidorna direkt. Butiken väntar på de första varorna,
     och varukorg, konto och listor på hela sortimentet, så att inget ser borttaget ut som bara inte har hunnit fram. */
  var INFO = /^(journal|villkor|om|tillganglighet|kundservice|nosa)$/, HELA = /^(konto|onskelista|kassa|tack|ordrar|pafyllning|lista|rosta|sniffa|angra|djurpasset|omsorg|start|presentkort|personligt)$/, vantR = false, hall = null;
  function vantar(n, arg) { if (!shopOn() || TS.down || INFO.test(n)) return false; if (!TS.klar) return true; return !TS.hel && (HELA.test(n) || (n === "produkt" && !prod(arg))); }
  function korgVantar() { return shopOn() && !TS.down && (!TS.klar || (!TS.hel && S.cart.some(function (i) { return i.id !== "presentkort" && !prod(i.id); }))); }
  /* sortimentet har kommit, helt eller delvis: rita det som väntade och uppdatera det som ändrats */
  function omstart() {
    var n = view.name, y = scrollY; chrome(); if (!drawer.hidden) drawCart();
    if (!igang || vantR || TS.down || !TS.on) { if (igang && INFO.test(n)) return; if (igang && n === "hem") { hall = $("#sf"); render(); scrollTo(0, y); hall = null; return; } if (igang) { view = { name: "", arg: null }; } first = true; route(); if (y) scrollTo(0, y); return; }
    if (!modalEl.hidden) return;
    if (n === "butik" || n === "kassa" || (n === "produkt" && (!prod(view.arg) || varSig(prod(view.arg)) !== pd.sig))) { var a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && main.contains(a)) return; if (n === "produkt" && !prod(view.arg)) { first = true; route(); } else render(); scrollTo(0, y); }
  }
  function varSig(p) { return p.ext ? JSON.stringify([p.pr, p.low30, p.variants]) : ""; }
  var igang = false; /* inget ritas förrän adressen är läst, annars hämtas startsidans bilder i onödan */
  /* tilltalsnamnet som får plats på brickan: hela ord så långt det går */
  function kortNamn(n, max) { n = String(n || "").trim(); if (n.length <= max) return n; var ut = ""; n.split(/(?=[ -])/).some(function (d) { if ((ut + d).length > max) return true; ut += d; }); return ut.trim() || n.slice(0, max); }
  /* Skärmläsare: rubrikerna får nivåer utan hopp, och ikoner som bara är prydnad läses inte upp */
  function tyst(rot) { $$("svg:not([role]):not([aria-label]):not([aria-hidden])", rot).forEach(function (s) { s.setAttribute("aria-hidden", "true"); }); }
  /* långa ord i rubriker, som ett långt namn: texten krymper så att ordet ryms på raden i stället för att brytas mitt i */
  var matCx = null;
  function ryms(rot) {
    try {
      matCx = matCx || document.createElement("canvas").getContext("2d"); var l = $$("h1,h2,h3,.fs b,.bk-t b,.om-tabs b,.lk-bak b,.mk-kn b,.rk-namn b,.vd-t b", rot || main), m = [];
      l.forEach(function (e) { if (e.dataset.ryms) { e.style.fontSize = ""; delete e.dataset.ryms; } });
      l.forEach(function (e) {
        if (!e.getClientRects().length || e.closest(".sr,.pc-b")) return; var c = getComputedStyle(e); if ((c.hyphens || c.webkitHyphens) === "auto") return;
        var b = e; while (b && getComputedStyle(b).display === "inline") b = b.parentElement; var bc = b === e ? c : getComputedStyle(b), w = b.clientWidth - parseFloat(bc.paddingLeft) - parseFloat(bc.paddingRight); if (!(w > 20)) return;
        matCx.font = c.fontStyle + " " + c.fontWeight + " " + c.fontSize + " " + c.fontFamily; var sp = parseFloat(c.letterSpacing) || 0, max = 0;
        e.textContent.split(/[\s\u00ad]+|[-–/]/).forEach(function (o) { if (o.length > 4) max = Math.max(max, matCx.measureText(o).width + sp * o.length); });
        if (max > w) m.push([e, Math.max(13, Math.floor(parseFloat(c.fontSize) * w / max * 9.8) / 10)]);
      });
      m.forEach(function (x) { x[0].style.fontSize = x[1] + "px"; x[0].dataset.ryms = 1; });
    } catch (e) { }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ryms(); });
  var rymsT = 0, rymsW = innerWidth; addEventListener("resize", function () { if (innerWidth === rymsW) return; rymsW = innerWidth; clearTimeout(rymsT); rymsT = setTimeout(function () { ryms(); }, 160); });
  function rubriker() {
    var st = []; $$("h1,h2,h3,h4,h5", main).filter(function (h) { return h.getClientRects().length && !h.closest('[aria-hidden="true"],[role=button]') && getComputedStyle(h).visibility !== "hidden"; }).forEach(function (h) { var n = +h.tagName.charAt(1); while (st.length && st[st.length - 1][0] >= n) st.pop(); var l = Math.min(6, st.length ? st[st.length - 1][1] + 1 : n === 1 ? 1 : 2); st.push([n, l]); if (l !== n) h.setAttribute("aria-level", l); else if (h.hasAttribute("aria-level")) h.removeAttribute("aria-level"); });
  }
  function render() {
    if (!igang) return; var fok = view.name + "|" + (view.arg || "") === lastVK ? fokTag(document.body) : null;
    cleanups.forEach(function (f) { f(); }); cleanups = [];
    var vk = view.name + "|" + (view.arg || ""); if (vk !== lastVK) { if (toastAct && lastVK) toastOff(); lastVK = vk; }
    document.documentElement.setAttribute("data-utan", ["presentkort", "personligt"].filter(function (k) { return !has(k); }).join(" "));
    vantR = vantar(view.name, view.arg); var hamtar = '<div class="wrap hamtar" role="status"><header class="page-head"><span class="eyebrow">Butiken</span><h1>Hämtar sortimentet…</h1></header></div>';
    var ut = vantR ? (view.name === "hem" ? V.hem().split("<!--sort-->")[0] + hamtar : hamtar) : window.TS && TS.down && /^(butik|produkt|kassa|provrummet|sniffa|start|pafyllning|personligt|presentkort)$/.test(view.name) ? V.nere() : V[view.name](view.arg), vanta = !document.documentElement.hasAttribute("data-klar") && view.name === "hem";
    main.innerHTML = vanta ? ut.replace(/<img [^>]*loading="lazy"[^>]*>/g, function (t) { return t.replace(/ src="/, ' data-vs="').replace(/ srcset="/, ' data-vss="'); }) : ut; if (hall && $("#sf", main)) $("#sf", main).replaceWith(hall); /* startfilmen fortsätter där den var */
    if (vanta) startbildFore();
    /* filterarket ligger direkt i body, så att inga animerade föräldrar flyttar det */
    $$("body > .fsheet, body > .fs-scrim").forEach(function (e) { e.remove(); });
    var fsh = $(".fsheet.on", main); if (fsh) { var fsc = $(".fs-scrim", main); document.body.appendChild(fsh); if (fsc) document.body.appendChild(fsc); }
    document.documentElement.classList.toggle("fs-on", view.name === "butik" && shop.sheet);
    var ph = PH[view.name], hd = $(".page-head", main);
    if (ph && hd) { hd.classList.add("has-ph"); hd.insertAdjacentHTML("beforeend", '<div class="ph-img">' + limg(ph[0], ph[1]) + "</div>"); }
    if (!vantR) phx(hd, view.name);
    if (window.T.vidare && !vantR && !$(".nere", main)) main.insertAdjacentHTML("beforeend", window.T.vidare(view.name));
    if (AFTER[view.name] && !$(".nere", main) && (!vantR || view.name === "hem")) AFTER[view.name](view.arg); chrome(); reveal(); merSe(); arc(); rubriker(); ryms(); tyst(document.body); document.documentElement.setAttribute("data-klar", ""); fokTill(document.body, fok);
  }
  /* Sidhuvudet på varje undersida: ett färgat kort med en stor sol och en produkt som svävar. */
  var HX = { saknas: [3, "studs-boll"], omsorg: [2, "id-bricka"], modell:[1,"nord-sele"], butik: [0, "stig-sele"], djurpasset: [2, "pet-hund"], nosa: [3, "", "nosa"], kassa: [1], tack: [0, "sten-skal"], kundservice: [2, "knut-rep"], presentkort: [0, "fodelsedagspaket"], villkor: [4, "tassvax"], ordrar: [2], storleksguiden: [1], personligt: [4], pafyllning: [3], sasong: [3], matkollen: [2, "", "matkoll"], promenadkollen: [1, "", "vader"], resekollen: [2, "", "resa"], djurogon: [3, "", "ogon"], lek: [0, "", "kort"], start: [0], journal: [0], om: [1], konto: [1], onskelista: [2, "fjader-vippa"], angra: [0, "jogg-koppel"], lista: [2], rosta: [3] };
  var STK = '<svg class="stk" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="stkP" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs><circle cx="60" cy="60" r="58"/><text><textPath href="#stkP" textLength="262" lengthAdjust="spacing">se det på ditt eget husdjur · tufsa · </textPath></text><g transform="translate(43 42) scale(.85)">' + '<ellipse cx="9" cy="17" rx="3.6" ry="4.8" transform="rotate(-24 9 17)"/><ellipse cx="16" cy="9" rx="3.8" ry="5.2" transform="rotate(-8 16 9)"/><ellipse cx="25" cy="9" rx="3.8" ry="5.2" transform="rotate(8 25 9)"/><ellipse cx="32" cy="17" rx="3.6" ry="4.8" transform="rotate(24 32 17)"/><path d="M20.5 18c5.5 0 10 5.6 10 10.2 0 3.6-2.8 5.3-5.6 5.3-2 0-3-1-4.4-1s-2.4 1-4.4 1c-2.8 0-5.6-1.7-5.6-5.3C10.5 23.6 15 18 20.5 18z"/></g></svg>';
  function pet0(p) { return Object.assign({}, p, { photo: null }); }
  function phx(hd, name) {
    if (hd && hd.classList.contains("bruten")) name = "saknas";
    var x = HX[name]; if (!hd || !x || hd.classList.contains("phx") || hd.closest(".acct-hero")) return;
    hd.classList.add("phx", "t" + x[0]);
    if (/^(storleksguiden|personligt|pafyllning|sasong|start|ordrar)$/.test(name)) hd.classList.add("phx-v"); /* verktyg: lågt sidhuvud på mobilen */
    if (hd.classList.contains("has-ph")) { hd.insertAdjacentHTML("beforeend", STK); return; }
    if (/^(djurpasset|omsorg|matkollen|promenadkollen|resekollen|djurogon|lek|nosa|kundservice|presentkort|konto|onskelista|angra|lista|rosta)$/.test(name)) hd.classList.add("phx-k");
    /* på husdjurets egna sidor är det kundens eget husdjur som syns i solen */
    if (x[2] && window.T.rita) { hd.classList.add("has-art", "ritad"); hd.insertAdjacentHTML("beforeend", '<div class="phx-art" data-tilt="8" aria-hidden="true">' + window.T.rita(x[2]) + "</div>"); return; }
    if (name === "djurpasset" || name === "omsorg" || name === "konto") {
      var pt = cur(), ck = pt.ex ? "pet-" + pt.species : ""; hd.classList.add("has-art");
      hd.insertAdjacentHTML("beforeend", '<div class="phx-art" data-tilt="10" aria-hidden="true"><i class="phx-disc"></i><i class="phx-ring"></i>' + (ck && D.CUT[ck] ? '<img class="phx-cut" src="' + IMG + "c-" + ck + '.webp" alt="" draggable="false">' : pt.photo || pt.av ? '<img class="phx-foto" src="' + esc(pt.photo || pt.av) + '" alt="">' : '<span class="phx-pet">' + A.pet(pet0(pt), { noShadow: 1 }) + "</span>") + STK + "</div>"); return;
    }
    var bild = x[1] && D.CUT[x[1]] ? IMG + "c-" + x[1] + ".webp" : "";
    /* delade länkar: sidhuvudet visar en vara ur listan */
    if (hd.dataset.cut) { var dc = hd.dataset.cut.split(":"), dp = prod(dc[0]); if (dp && cut(dp, +dc[1] || 0)) bild = cut(dp, +dc[1] || 0); }
    if (name === "onskelista") { var fv = S.fav.map(prod).filter(function (p) { return p && cut(p); })[0]; if (fv) bild = cut(fv); else if (cur().species !== "katt" && D.CUT["glad-bandana"]) bild = IMG + "c-glad-bandana.webp"; }
    if (name === "angra" && view.arg) { var ao = S.orders.filter(function (o) { return o.nr === view.arg; })[0], ai = ao && ao.items.filter(function (i) { return prod(i.id) && !prod(i.id).studio && cut(prod(i.id), i.ci); })[0]; if (ai) bild = cut(prod(ai.id), ai.ci); }
    /* tacksidan visar det som just köptes */
    if (name === "tack" && S.orders[0]) { var kopt = S.orders[0].items.filter(function (i) { return prod(i.id) && cut(prod(i.id), i.ci); })[0]; if (kopt) { bild = cut(prod(kopt.id), kopt.ci); var gt = gText(kopt); } }
    /* i en kategori visar sidhuvudet en vara därifrån */
    if (name === "butik" && (shop.cat || shop.a)) { var egen = D.P.filter(function (p) { return !p.gift && (!shop.cat || p.cat === shop.cat) && (!shop.a || p.a === shop.a) && cut(p); })[0]; if (egen) bild = cut(egen); }
    if (name === "butik" && shopOn() && !(egen && bild)) { var rik = D.P.filter(function (p) { return !p.gift && !p.soldOut && p.imgs && p.imgs[0] && (!shop.cat || p.cat === shop.cat) && (!shop.a || p.a === shop.a || p.a === "alla"); }).sort(function (a, b) { return (b.best || 0) - (a.best || 0); })[0]; if (rik) { hd.classList.add("has-art"); hd.insertAdjacentHTML("beforeend", '<div class="phx-art" data-tilt="10" aria-hidden="true"><i class="phx-disc"></i><i class="phx-ring"></i><img class="phx-foto" src="' + TS.img(rik.imgs[0], 700) + '" alt="" draggable="false">' + STK + "</div>"); return; } }
    if (bild) { hd.classList.add("has-art"); hd.insertAdjacentHTML("beforeend", '<div class="phx-art" data-tilt="10" aria-hidden="true"><i class="phx-disc"></i><i class="phx-ring"></i><img class="phx-cut"' + (gt ? ' data-text="' + esc(gt) + '"' : "") + ' src="' + bild + '" alt="" draggable="false">' + STK + "</div>"); }
  }
  function navh() { document.documentElement.style.setProperty("--navh", $("#nav").offsetHeight + "px"); }
  navh(); addEventListener("resize", navh);
  var inneT = 0, pos = {}, here = ADR.key(), viaLink = false, first = true;
  try { history.scrollRestoration = "manual"; } catch (e) { }
  addEventListener("scroll", function () { pos[here] = scrollY; }, { passive: true });
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, VT = !calm && !!document.startViewTransition;
  function vtClear() { $$("[data-vt]").forEach(function (e) { e.style.viewTransitionName = ""; e.removeAttribute("data-vt"); }); }
  function vtName(e, n) { if (e) { e.style.viewTransitionName = n; e.setAttribute("data-vt", ""); } }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]"), k = a && ADR.keyOf(a); if (!k) return; viaLink = true;
    var pc = a.closest(".pc");
    if (VT && pc && k.indexOf("p-") === 0) { vtClear(); vtName($(".pdp-stage", main), "none"); vtName($(".pc-img", pc), "pimg"); }
  }, true);
  /* stängs en ruta och kunden går vidare i samma ögonblick väntar den nya sidan tills rutans plats i historiken är borta. Annars hamnar man på den förra sidan. */
  var bak = { egen: false, till: null };
  /* innan alla skript är inlästa får adressen inte bytas: resten letas då på fel plats. Webbläsaren laddar sidan på vanligt sätt i stället. */
  function go(h) { if (!igang && ADR.path) { location.assign(ADR.url(h)); return; } viaLink = true; if (bak.egen) { bak.till = h; return; } if (ADR.key() === h) route(); else if (ADR.path) { ADR.set(h); route(); } else location.hash = h; }
  function route() {
    var h = ADR.key(), raw = h; h = ALIAS[h] || h; var name = h, arg = null;
    /* en gammal #-länk eller ett gammalt namn byts mot den riktiga adressen */
    if (ADR.path && !ADR.PRIV.test(h) && (raw !== h || location.hash.length > 1)) ADR.set(h, true);
        if (h.indexOf("sniffa/") === 0) { name = "sniffa"; arg = h.slice(7); }
    if (h === "start/katt" || h === "start/hund") { name = "start"; arg = h.slice(6); }
    if (h.indexOf("vakt/") === 0) { name = "vakt"; arg = h.slice(5); }
    if (h.indexOf("omsorg/") === 0) { arg = h.slice(7); name = ADR.PAGES[h] ? "omsorg" : "saknas"; }
    if (h.indexOf("matkollen/") === 0) { arg = h.slice(10); name = ADR.PAGES[h] ? "matkollen" : "saknas"; }
    if (h.indexOf("lista/") === 0) { name = "lista"; arg = h.slice(6); }
    if (h.indexOf("rosta/") === 0) { name = "rosta"; arg = h.slice(6); }
    if (h.indexOf("villkor/") === 0) { name = "villkor"; arg = h.slice(8); }
    if (h.indexOf("angra/") === 0) { name = "angra"; arg = h.slice(6); }
    if (h.indexOf("p-") === 0) { name = "produkt"; arg = h.slice(2); if (!prod(arg) && !vantar("produkt", arg) && !(window.TS && TS.down)) { name = "saknas"; arg = "produkt"; } }
    if (h.indexOf("provrummet/") === 0) { name = h === "provrummet/rummet" ? "provrummet" : "saknas"; arg = "rummet"; }
    if (h.indexOf("butik/") === 0) { name = "butik"; arg = h.slice(6); }
    if (h.indexOf("journal/") === 0) { name = "journal"; arg = h.slice(8); if (!D.JOURNAL.some(function (j) { return j.id === arg; })) name = "saknas"; }
    if (name === "butik") { var sh = ADR.shop(D, arg); if (sh) { if (shop.cat !== sh.cat || shop.a !== sh.a) { nyKat(); shop.q = ""; shop.hit = false; } shop.a = sh.a; shop.cat = sh.cat; } else name = "saknas"; }
    if (!V[name]) { name = "saknas"; arg = null; }
    if (shop.hit && name !== "butik" && name !== "produkt") { shop.hit = false; shop.q = ""; }
    igang = true;
    var trav = !viaLink && !first, back = trav ? pos[h] || 0 : 0, prev = view, was = first; viaLink = false; first = false;
    if (!trav && name === "butik") delete MER.butik;
    var swap = function () {
      view = { name: name, arg: arg }; closeAll(); toastBort(); render(); here = ADR.key(); window.scrollTo(0, back);
      if (VT && trav && prev.name === "produkt" && name !== "produkt") { var im = $('.pc-img[href="#p-' + prev.arg + '"],.pc-img[href="' + ADR.url("p-" + prev.arg) + '"]', main), r = im && im.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) vtName(im, "pimg"); }
      if (!was) { try { main.focus({ preventScroll: true }); } catch (e) { } }
      ADR.head(name === "saknas" ? "saknas" : ADR.key(), D); document.dispatchEvent(new Event("tufsa-sida"));
    };
    if (was || !VT) { document.documentElement.classList.add("inne"); swap(); clearTimeout(inneT); inneT = setTimeout(function () { document.documentElement.classList.remove("inne"); }, 700); return; }
    /* sidbyten tonar över, och produktbilden följer med från kortet till produktsidan */
    var root = document.documentElement, t; root.classList.add("vt");
    try { t = document.startViewTransition(function () { swap(); $$(".popin", main).forEach(function (e) { e.classList.add("still"); }); }); } catch (e) { root.classList.remove("vt"); swap(); return; }
    t.ready.catch(function () { });
    t.finished.catch(function () { }).then(function () { root.classList.remove("vt"); vtClear(); });
  }
  /* Felrutor i formulär på svenska, även när webbläsaren är inställd på ett annat språk. */
  function fieldMsg(e) {
    var v = e.validity;
    if (v.valueMissing) return e.type === "checkbox" ? "Kryssa i rutan för att fortsätta." : e.type === "email" ? "Fyll i din e-post." : e.tagName === "SELECT" ? "Välj ett alternativ." : { name: "Fyll i ditt namn.", "given-name": "Fyll i ditt förnamn.", "street-address": "Fyll i din gatuadress.", "postal-code": "Fyll i postnumret.", "address-level2": "Fyll i orten.", tel: "Fyll i ditt mobilnummer." }[e.getAttribute("autocomplete")] || "Fyll i det här fältet.";
    if (v.typeMismatch) return e.type === "email" ? "Skriv en hel e-postadress, till exempel anna@exempel.se." : "Kontrollera att det är rätt skrivet.";
    if (v.rangeUnderflow) return "Lägsta värdet är " + e.min + "."; if (v.rangeOverflow) return "Högsta värdet är " + e.max + ".";
    if (v.patternMismatch) return e.getAttribute("data-msg") || "Kontrollera att det är rätt skrivet.";
    if (v.badInput) return "Skriv ett tal."; return "";
  }
  function fieldOk(e) { if (e && e.hasAttribute && e.hasAttribute("data-fel")) { e.setCustomValidity(""); e.removeAttribute("data-fel"); } }
  /* felet står kvar under rutan tills det är rättat, i stället för webbläsarens bubbla som försvinner */
  var felT = 0, felN = 0;
  function felBort(e) { var b = e && e.getAttribute && e.getAttribute("data-felid"), x = b && document.getElementById(b); if (!b) return; if (x) x.remove(); e.removeAttribute("data-felid"); e.removeAttribute("aria-invalid"); var d = (e.getAttribute("aria-describedby") || "").split(" ").filter(function (k) { return k && k !== b; }).join(" "); if (d) e.setAttribute("aria-describedby", d); else e.removeAttribute("aria-describedby"); }
  document.addEventListener("invalid", function (ev) {
    var e = ev.target; fieldOk(e); var m = fieldMsg(e); if (!m) return; e.setCustomValidity(m); e.setAttribute("data-fel", ""); ev.preventDefault();
    felVid(e, m);
    if (!felT) { var f = e.form; felT = setTimeout(function () { felT = 0; var a = f ? $$("[data-felid]", f)[0] : e; if (a) { a.focus({ preventScroll: true }); a.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); } }, 0); }
  }, true);
  /* felet skrivs under rutan och läses upp med den */
  function felVid(e, m) {
    felBort(e); var id = "fel" + ++felN, s = document.createElement("small"), l = e.closest("label.f"), ch = e.closest("label.check"); s.className = "fel"; s.id = id; s.setAttribute("aria-hidden", "true"); s.textContent = m;
    if (ch) ch.insertAdjacentElement("afterend", s); else if (l) e.insertAdjacentElement("afterend", s); else (e.closest(".nl-r,.row,.acts") || (e.parentNode.tagName === "FORM" ? e.form.lastElementChild : e.parentNode)).insertAdjacentElement("afterend", s);
    e.setAttribute("data-felid", id); e.setAttribute("aria-invalid", "true"); e.setAttribute("aria-describedby", ((e.getAttribute("aria-describedby") || "") + " " + id).trim());
  }
  document.addEventListener("input", function (ev) { fieldOk(ev.target); felBort(ev.target); }, true); document.addEventListener("change", function (ev) { fieldOk(ev.target); felBort(ev.target); }, true);
  document.addEventListener("click", function (ev) { var b = ev.target.closest && ev.target.closest("button,input[type=submit]"); if (b && b.form) $$("[data-fel]", b.form).forEach(fieldOk); }, true);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.form) $$("[data-fel]", ev.target.form).forEach(fieldOk); }, true);
  var ALIAS = ADR.ALIAS;
  /* Husdjurets egen färg: namn, färg, ljus ton, ljusaste ton. Mörk text ska gå att läsa på alla. */
  var FARG = [["sol", "Solgul", "#F7BE38", "#F9D47B", "#FFF4D6"], ["persika", "Persika", "#FFA776", "#FFCFB2", "#FFEEE3"], ["hallon", "Hallon", "#F59AA8", "#F9C6CE", "#FDECEE"], ["lavendel", "Lavendel", "#C0AEEB", "#DCD1F5", "#F2EEFC"], ["himmel", "Himmel", "#8FC9E8", "#BFE0F1", "#E6F4FA"], ["mynta", "Mynta", "#8FD3AC", "#BFE5CE", "#E6F6EC"]];
  function chrome() {
    var c = cur(), fg = FARG.filter(function (f) { return f[0] === c.farg; })[0] || FARG[0], rs = document.documentElement.style;
    if (fg[0] === "sol") ["--sun", "--sun-l", "--sun-xl"].forEach(function (k) { rs.removeProperty(k); }); else { rs.setProperty("--sun", fg[2]); rs.setProperty("--sun-l", fg[3]); rs.setProperty("--sun-xl", fg[4]); }
    var ini = S.acct ? esc((S.acct.name || "K").trim().charAt(0).toUpperCase() || "K") : "";
    $("#passPill").innerHTML = avatar(c) + '<span class="nm">' + esc(c.name) + "</span>" + (ini ? '<span class="pp-i" aria-hidden="true">' + ini + "</span>" : "");
    $("#passPill").setAttribute("aria-label", S.acct ? c.name + " och Mitt konto, inloggad som " + S.acct.name : c.name + ", Djurpass och Mitt konto");
    var n = S.cart.reduce(function (a, i) { return a + (prod(i.id) ? i.qty : 0); }, 0), cb = $("#cartBadge"), fb = $("#favBadge");
    cb.hidden = !n; cb.textContent = n; fb.hidden = !S.fav.length; fb.textContent = S.fav.length;
    $$(".links a, .tabbar a").forEach(function (a) { var on = (a.dataset.tabs || ADR.keyOf(a) || "").split(" ").indexOf(view.name) >= 0; if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el || el.tagName === "FORM") return;
    var f = ACT[el.dataset.act]; if (f) { if (el.tagName === "A") e.preventDefault(); lastEl = el; f(el, e); }
  });
  ["input", "change"].forEach(function (ev) { document.addEventListener(ev, function (e) { var k = e.target.dataset && e.target.dataset[ev === "input" ? "on" : "ch"]; if (k && ON[k]) ON[k](e.target, e); }); });
  document.addEventListener("submit", function (e) { var f = e.target.closest("form[data-act]"); if (f) { e.preventDefault(); ACT[f.dataset.act](f, e); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=button][data-act]")) { e.preventDefault(); e.target.click(); } if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); ACT.search(); } });
  /* webbläsarens framåt och bakåt, och länkar som skrivs in för hand */
  function nav() { if (igang && location.hash !== "#main" && ADR.key() !== here) route(); }
  window.addEventListener("hashchange", nav);
  if (ADR.path) {
    window.addEventListener("popstate", nav);
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest("a[href]"); if (!a || a.target || a.hasAttribute("download") || !igang) return;
      var k = ADR.keyOf(a); if (k) { e.preventDefault(); go(k); }
    });
  }

  /* ---------- djup: ytor som lutar sig mot pekaren ---------- */
  var lastEl = null, tiltEl = null;
  function untilt() { if (!tiltEl) return; tiltEl.classList.remove("tilting"); ["--rx", "--ry", "--px", "--py"].forEach(function (p) { tiltEl.style.removeProperty(p); }); tiltEl = null; }
  if (!calm && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var z = e.target.closest ? e.target.closest("[data-tilt]") : null;
      if (z !== tiltEl) { untilt(); tiltEl = z; if (z) z.classList.add("tilting"); }
      if (!z) return;
      var r = z.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = +z.dataset.tilt || 8;
      z.style.setProperty("--ry", ((x - .5) * 2 * k).toFixed(2) + "deg"); z.style.setProperty("--rx", ((.5 - y) * 2 * k).toFixed(2) + "deg");
      z.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); z.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      z.style.setProperty("--px", (x - .5).toFixed(3)); z.style.setProperty("--py", (y - .5).toFixed(3));
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", untilt);
  }
  ACT.passFlip = function (el) { el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"); el.classList.add("flipping"); setTimeout(function () { el.classList.remove("flipping"); }, 950); };
  /* raden med kort böjer sig som en båge runt mitten */
  function arc() {
    if (calm) return;
    $$(".scroller.arc", main).forEach(function (sc) {
      var raf = 0, kids = [].slice.call(sc.children);
      var upd = function () { raf = 0; var half = sc.clientWidth / 2; kids.forEach(function (k) { var d = Math.max(-1.25, Math.min(1.25, (k.offsetLeft + k.offsetWidth / 2 - sc.scrollLeft - half) / half)); k.style.setProperty("--k", d.toFixed(3)); k.style.setProperty("--ka", Math.abs(d).toFixed(3)); }); };
      var on = function () { if (!raf) raf = requestAnimationFrame(upd); };
      sc.addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); cleanups.push(function () { removeEventListener("resize", on); cancelAnimationFrame(raf); }); upd();
    });
  }
  /* produkten flyger till varukorgen */
  function fly(id, ci) {
    var cb = $("#cartBadge"), bump = function () { cb.classList.remove("bump"); void cb.offsetWidth; cb.classList.add("bump"); };
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { }
    var from = lastEl && document.contains(lastEl) ? lastEl : null, to = $$('[data-act="cart"]').filter(function (b) { return b.offsetParent; })[0];
    if (calm || !from || !to || !document.body.animate) { bump(); return; }
    var st = $(".pdp-stage", main), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (from.id === "pdMain" && st) { var sr = st.getBoundingClientRect(); if (sr.bottom > 80 && sr.top < innerHeight - 80) a = sr; }
    var s = Math.min(132, Math.max(60, a.width * .32)), cx = a.left + a.width / 2, cy = a.top + a.height / 2, dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy, im = document.createElement("img");
    var cu = hasCP(prod(id), ci) ? cut(prod(id), ci) : "";
    im.alt = ""; im.className = "flyer" + (cu ? " cutf" : ""); im.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (cx - s / 2) + "px;top:" + (cy - s / 2) + "px";
    im.onerror = function () { im.remove(); }; im.src = cu || psrc(prod(id), ci); document.body.appendChild(im);
    im.animate([{ transform: "translate(0,0) scale(.6)", opacity: 0 }, { transform: "translate(0,-16px) scale(1)", opacity: 1, offset: .2 }, { transform: "translate(" + dx * .55 + "px," + (dy * .45 - 60) + "px) scale(.72) rotate(-10deg)", opacity: 1, offset: .62 }, { transform: "translate(" + dx + "px," + dy + "px) scale(.14) rotate(10deg)", opacity: .35 }], { duration: 850, easing: "cubic-bezier(.35,.05,.2,1)" }).onfinish = function () { im.remove(); bump(); };
  }
  /* färgprickarna på korten byter kortets foto */
  function dotSwap(e, back) {
    var d = e.target.closest && e.target.closest(".minidots i[data-ci]"); if (!d) return;
    var im = $(".pc-img img", d.closest(".pc")), p = prod(d.dataset.id); if (!im || !p) return;
    if (back && e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".minidots") === d.parentNode) return;
    im.src = psrc(p, back ? 0 : +d.dataset.ci);
  }
  document.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse") dotSwap(e); });
  document.addEventListener("pointerout", function (e) { if (e.pointerType === "mouse") dotSwap(e, 1); });
  (function () { var el = $("#intro"); if (!el) return; var seen = false; try { seen = sessionStorage.getItem("tufsa-intro"); sessionStorage.setItem("tufsa-intro", "1"); } catch (e) { } if (seen || calm) el.remove(); else setTimeout(function () { el.remove(); }, 2400); })();

  /* ---------- lager: varukorg, modal, toast ---------- */
  var scrim = $("#scrim"), drawer = $("#drawer"), modalEl = $("#modal"), toastEl = $("#toast"), toastT, lastFocus;
  function closeAll() { if (shop.sheet && view.name === "butik") { ACT.fsClose(); return; } scrim.hidden = drawer.hidden = modalEl.hidden = true; modalEl.innerHTML = ""; $("#menuBtn").setAttribute("aria-expanded", "false"); if (lastFocus && document.contains(lastFocus)) { lastFocus.focus(); } lastFocus = null; }
  /* öppnas en ruta från en annan ruta går fokus ändå tillbaka till knappen på sidan när allt stängs */
  function minns() { var a = document.activeElement; if (!(a && a.closest && a.closest("#modal,#drawer") && lastFocus && document.contains(lastFocus))) lastFocus = a; }
  /* Tab stannar i den ruta som är öppen, så att fokus aldrig hamnar på sidan bakom */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return; var r = !modalEl.hidden ? modalEl : !drawer.hidden ? drawer : shop.sheet ? $("#fsheet.on") : null; if (!r) return;
    var l = $$("a[href],button,input,select,textarea,summary,[tabindex]", r).filter(function (x) { return !x.disabled && x.tabIndex >= 0 && x.getClientRects().length && getComputedStyle(x).visibility !== "hidden"; }); if (!l.length) return;
    var a = document.activeElement, f = l[0], s = l[l.length - 1]; if (r.contains(a) && a !== (e.shiftKey ? f : s)) return; e.preventDefault(); (e.shiftKey ? s : f).focus();
  });
  function modal(html, cls) { toastBort(); minns(); drawer.hidden = true; modalEl.innerHTML = '<div class="box ' + (cls || "") + '"><button class="ib x" data-act="close" aria-label="Stäng"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + html + "</div>"; scrim.hidden = modalEl.hidden = false; tyst(modalEl); var mh = $("h1,h2,h3", modalEl); if (mh) { mh.id = mh.id || "mdH"; modalEl.setAttribute("aria-labelledby", mh.id); modalEl.removeAttribute("aria-label"); } else { modalEl.removeAttribute("aria-labelledby"); modalEl.setAttribute("aria-label", "Ruta"); } var f = $("input,button:not(.x),a", modalEl); if (f) f.focus(); }
  /* en gammal notis hänger inte kvar på nästa sida eller ovanpå ett fönster; en Ångra-knapp får stå tiden ut */
  var toastAt = 0, toastKvar = false;
  function toastBort() { if (toastEl.classList.contains("on") && !toastKvar && Date.now() - toastAt > 500) toastOff(); }
  function toastOff() { clearTimeout(toastT); toastEl.classList.remove("on"); toastAct = false; }
  function toast(msg, undo, label) { clearTimeout(toastT); toastAct = !!undo; toastAt = Date.now(); toastKvar = !!undo && !label; toastEl.classList.remove("kop"); toastEl.textContent = msg; if (undo) { var b = document.createElement("button"); b.textContent = label || "Ångra"; b.onclick = function () { undo(); toastEl.classList.remove("on"); }; toastEl.appendChild(b); } toastEl.classList.add("on"); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, undo ? 4500 : 2800); }
  /* vid ett köp visar bekräftelsen varan, och på datorn hänger den under varukorgen */
  function toastKop(id, ci, size) {
    var p = prod(id), i = document.createElement("span"); if (!p) return; i.className = "toast-i"; i.setAttribute("aria-hidden", "true"); i.innerHTML = thumb(p, 0, ci || 0);
    toastEl.insertBefore(i, toastEl.firstChild); toastEl.classList.add("kop");
  }
  scrim.addEventListener("click", closeAll);
  modalEl.addEventListener("click", function (e) { if (e.target === modalEl) closeAll(); });
  ACT.close = closeAll;
  /* Bakåt stänger det som ligger överst (varukorg, sökning, meny, Nosa, filter, stor bild) i stället för att lämna sidan.
     En öppen ruta får en egen plats i webbläsarens historik, och den platsen tas bort när rutan stängs på annat sätt. */
  if (ADR.path) (function () {
    var rot = document.documentElement, vantar = 0;
    function oppen() { return !drawer.hidden || !modalEl.hidden || document.body.classList.contains("nosa-open") || rot.classList.contains("fs-on") || rot.classList.contains("zm-on"); }
    function lager() { return !!(history.state && history.state.lager); }
    function kolla() {
      vantar = 0; if (bak.egen) return;
      try { if (oppen() && !lager()) history.pushState({ lager: 1 }, "", location.href); else if (!oppen() && lager()) { bak.egen = true; history.back(); setTimeout(klar, 600); } } catch (e) { }
    }
    function klar() { if (!bak.egen) return; var h = bak.till; bak.egen = false; bak.till = null; if (h) go(h); else kolla(); }
    if (lager()) try { history.replaceState(null, "", location.href); } catch (e) { }
    var mo = new MutationObserver(function () { if (!vantar) vantar = setTimeout(kolla, 0); });
    [drawer, modalEl].forEach(function (e) { mo.observe(e, { attributes: true, attributeFilter: ["hidden"] }); });
    [document.body, rot].forEach(function (e) { mo.observe(e, { attributes: true, attributeFilter: ["class"] }); });
    window.addEventListener("popstate", function () {
      if (bak.egen) { klar(); return; }
      if (!oppen() || lager() || ADR.key() !== here) return;
      if (document.body.classList.contains("nosa-open")) ACT.nosaClose(); else closeAll();
    });
  })();
  /* Två flikar: det som ändras i den ena syns i den andra. Annars skrev den senaste fliken över varukorgen från den första. */
  window.addEventListener("storage", function (e) {
    if (e.key !== LS && e.key !== null) return;
    var d = load(), spara = S.chatSave && d.chatSave, k; for (k in d) if (k !== "chat" || spara) S[k] = d[k];
    chrome(); if (!drawer.hidden) drawCart();
    var skriver = $$("input,textarea", main).some(function (i) { return i.type !== "checkbox" && i.type !== "radio" && i.type !== "range" && i.value !== i.defaultValue; });
    if (igang && !skriver && modalEl.hidden && /^(hem|butik|produkt|onskelista|konto|djurpasset|ordrar|pafyllning|kassa)$/.test(view.name)) render();
  });
  function cartTotal() { return S.cart.reduce(function (a, i) { return a + (buyable(i) ? price(i) * i.qty : 0); }, 0); }
  /* summan som räknas mot fri frakt: presentkort skickas via e-post och räknas inte */
  function varuTot() { return S.cart.reduce(function (a, i) { return a + (i.id !== "presentkort" && buyable(i) ? price(i) * i.qty : 0); }, 0); }
  /* öppet köp gäller inte sådant som graverats eller tryckts åt kunden, och inte presentkort */
  function oppetKop() { return S.cart.some(function (i) { var p = prod(i.id); return p && !p.studio && i.id !== "presentkort"; }); }
  /* storleken när kunden inte har valt själv: den första som finns i lager */
  function stdSize(p, ci) { if (!p.sizes || !p.sizes.length) return null; return p.sizes.filter(function (s) { if (!p.ext) return true; var v = TS.variant(p, ci || 0, s, who(p)); return v && v.ok; })[0] || p.sizes[0]; }
  /* färgen när kunden inte har valt själv: den första som finns i lager i storleken */
  function ledigCi(p, size) { if (p && p.ext && p.col.length > 1) for (var i = 0; i < p.col.length; i++) { var v = TS.variant(p, i, size || null, who(p)); if (v && v.ok) return i; } return 0; }
  function addCart(id, ci, size, note, quiet, amt, val, gk) {
    if (!inShop(id)) { toast("Det här är en exempelprodukt som inte finns i butiken"); return; }
    /* graverade och tryckta saker behöver en text eller stil: öppna verktyget i stället för att lägga till en tom beställning */
    var sp = prod(id); if (sp && sp.studio && !note) { if (!quiet) { ACT.studioThis({ dataset: { tab: sp.studio, ci: ci || 0, medium: id } }); return; } note = (/^(bricka|skal)$/.test(sp.studio) ? "Text: " : "För ") + (sp.studio === "bricka" ? cur().name.toUpperCase() : cur().name); }
    if (ci == null) ci = ledigCi(sp, size);
    var auto = sp && !size && sp.sizes && sp.sizes.length && (size = stdSize(sp, ci)), vk = function (v) { return v ? JSON.stringify(v) : ""; };
    if (sp && sp.ext && sp.other && sp.other.length) val = TS.val(sp, ci, size, who(sp), val);
    if (sp && sp.ext && !buyable({ id: id, ci: ci || 0, size: size || null, val: val, amt: amt })) { var har = !sp.soldOut && size && size !== "En storlek"; toast(sp.n + " är slut i lager" + (har ? " i " + size : "") + " just nu", view.name === "produkt" && view.arg === id ? null : function () { go("p-" + id); }, har ? "Se andra storlekar" : "Öppna produkten"); return false; }
    var k = S.cart.filter(function (i) { return i.id === id && i.ci === (ci || 0) && i.size === (size || null) && i.note === (note || null) && (i.amt || 0) === (amt || 0) && vk(i.val) === vk(val) && vk(i.gk) === vk(gk); })[0];
    if (k) k.qty++; else { var it = { id: id, ci: ci || 0, size: size || null, note: note || null, qty: 1 }; if (amt) it.amt = amt; if (val) it.val = val; if (gk) it.gk = gk; if (sp && sp.col.length > 1 && sp.col[it.ci]) it.cn = sp.col[it.ci].n; S.cart.push(it); }
    save(); chrome(); if (!quiet) { fly(id, ci); toast(prod(id).n + (auto && size !== "En storlek" ? ", " + size + "," : "") + " ligger i varukorgen", function () { ACT.cart(); }, "Visa varukorgen"); toastKop(id, ci, size); }
  }
  /* Passar bra ihop: saker som inte ligger i varukorgen, passar djuret och gärna tar ordern över gränsen för fri frakt */
  function cartAdds() {
    if (giftOnly()) return "";
    var has = {}, cats = {}; S.cart.forEach(function (i) { has[i.id] = 1; var q = prod(i.id); if (q) cats[q.cat] = 1; });
    var left = FREE - varuTot(), c = cur();
    /* färgen som finns i lager i storleken som läggs i, och priset på just den */
    function rad(p) { var f = p.sizes ? fit(p, who(p)).size || null : null, r = { id: p.id, size: f, ci: 0 }; for (var k = 0; k < p.col.length; k++) { r.ci = k; if (buyable(r)) return r; } return null; }
    var l = D.P.filter(function (p) { if (has[p.id] || p.id === "presentkort" || p.studio || p.dim || p.soldOut) return false; var w = who(p), f = fit(p, w); if (p.sizes && p.sizes.length > 1 && !f.size) return false; return !f.no && !f.none && !f.warn && (p.a === "alla" || p.a === c.species); })
      .map(function (p) { return [p, (cats[p.cat] ? 0 : 2) + (p.best ? 1 : 0) + (left > 0 && p.pr >= left && p.pr <= left + 160 ? 2 : 0) + (p.pr <= 260 ? 1 : 0)]; })
      .sort(function (x, y) { return y[1] - x[1] || x[0].pr - y[0].pr; });
    var seenCat = {}, kvar = []; l.some(function (x) { if (seenCat[x[0].cat]) return false; var r = rad(x[0]); if (!r) return false; seenCat[x[0].cat] = 1; kvar.push([x[0], r]); return kvar.length === 3; }); l = kvar;
    if (!l.length) return "";
    return '<div class="ca"><b class="ca-h">Passar bra ihop</b>' + l.map(function (x) { var p = x[0], r = x[1]; return '<div class="ca-i"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + thumb(p, 0, r.ci) + '</a><span><b>' + esc(p.n) + '</b><small>' + kr(price(r)) + (r.size && r.size !== "En storlek" ? " · " + esc(szLbl(p) + " " + r.size) : "") + '</small></span><button class="btn sm ghost" data-act="cartPlus" data-id="' + p.id + '" data-ci="' + r.ci + '" aria-label="Lägg till ' + esc(p.n) + '">Lägg till</button></div>'; }).join("") + "</div>";
  }
  ACT.reload = function () { location.reload(); };
  ACT.cartPlus = function (el) { var p = prod(el.dataset.id); if (!p) return; var b = $(".items", drawer), y = b ? b.scrollTop : 0; addCart(p.id, +el.dataset.ci || 0, el.dataset.size || (p.sizes ? fit(p, who(p)).size || null : null), null, true); drawCart(); b = $(".items", drawer); if (b) b.scrollTop = y; };
  /* den vara som tar längst tid avgör när allt är framme */
  function korgLev() { return S.cart.reduce(function (a, i) { var p = i.id === "presentkort" ? null : prod(i.id); if (!p) return a; var l = levOf(p); return [Math.max(a[0], l[0]), Math.max(a[1], l[1])]; }, LEV.slice()); }
  function szVal(p, i, n) {
    var f = fit(p, who(p));
    return '<label class="ci-sz"><span>' + esc(stor1(szLbl(p))) + '</span><select data-ch="cartSz" data-n="' + n + '" aria-label="' + esc(stor1(szLbl(p)) + " på " + p.n) + '">' + p.sizes.map(function (s) { var ut = p.ext && !buyable({ id: p.id, ci: i.ci, size: s, val: i.val }); return '<option value="' + esc(s) + '"' + (s === i.size ? " selected" : "") + (ut && s !== i.size ? " disabled" : "") + ">" + esc(s) + (ut ? " (slut)" : f.size === s && !isEx() ? " (för " + esc(who(p).name) + ")" : "") + "</option>"; }).join("") + "</select></label>";
  }
  ON.cartSz = function (el) {
    var n = +el.dataset.n, i = S.cart[n]; if (!i) return; i.size = el.value;
    /* samma vara fanns redan i den storleken: slå ihop raderna */
    var q = S.cart.filter(function (x) { return x !== i && x.id === i.id && x.ci === i.ci && x.size === i.size && (x.note || "") === (i.note || "") && JSON.stringify(x.val || 0) === JSON.stringify(i.val || 0) && JSON.stringify(x.gk || 0) === JSON.stringify(i.gk || 0); })[0];
    if (q) { q.qty = Math.min(99, q.qty + i.qty); S.cart.splice(n, 1); n = S.cart.indexOf(q); }
    var b = $(".items", drawer), y = b ? b.scrollTop : 0; save(); chrome(); drawCart(); b = $(".items", drawer); if (b) b.scrollTop = y; var s = $('.ci-sz select[data-n="' + n + '"]', drawer); if (s) s.focus({ preventScroll: true });
    if (view.name === "kassa") render();
  };
  /* När en del av sidan ritas om står tangentbordsfokus kvar på samma knapp i stället för att hoppa till sidans början */
  function fokTag(rot) {
    var a = document.activeElement; if (!a || a === document.body || !rot.contains(a) || !/^(BUTTON|A|SELECT|SUMMARY|INPUT)$/.test(a.tagName) || a.closest(".modal")) return null;
    if (a.tagName === "INPUT" && !/^(checkbox|radio|range)$/.test(a.type) && !matchMedia("(hover:hover)").matches) return null; /* öppna inte telefonens tangentbord igen */
    var s = a.tagName.toLowerCase(), q = a.id ? "#" + CSS.escape(a.id) : s + [].filter.call(a.attributes, function (x) { return /^(data-(?!tilt|egen|i18n)[a-z-]+|href)$/.test(x.name); }).map(function (x) { return "[" + x.name + '="' + x.value.replace(/["\\]/g, "\\$&") + '"]'; }).join("");
    if (q === s) return null; try { return { q: q, n: Math.max(0, $$(q, rot).indexOf(a)) }; } catch (e) { return null; }
  }
  function fokTill(rot, f, annars) { if (!f || (document.activeElement && document.activeElement !== document.body)) return; var l = $$(f.q, rot), e = l[f.n] || l[0] || (annars && $(annars, rot)); if (e) e.focus({ preventScroll: true }); }
  function drawCart() {
    var t = cartTotal(), vt = varuTot(), left = FREE - vt, fok = fokTag(drawer);
    if (korgVantar()) { drawer.innerHTML = '<header><h2 style="font-size:26px">Varukorg</h2><button class="ib" data-act="close" aria-label="Stäng varukorgen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="items"><p class="lead">Hämtar sortimentet…</p></div>'; return; }
    drawer.innerHTML = '<header><h2 style="font-size:26px">Varukorg</h2><button class="ib" data-act="close" aria-label="Stäng varukorgen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="items">' +
      (window.TS && TS.down ? '<p class="lead">Butiken går inte att nå just nu. Det du har lagt i varukorgen ligger kvar.</p><div class="acts"><button class="btn pri" data-act="reload">Försök igen</button></div>' : S.cart.length ? S.cart.map(function (i, n) {
        var p = prod(i.id); if (!p) return ""; var szV = !p.studio && p.sizes && p.sizes.length > 1 && i.size;
        return '<div class="ci"><div class="th">' + thumbI(p, i) + '</div><div><b>' + esc(p.n) + '</b><p class="note">' + esc(radTxt(p, i, szV)) + '</p>' + (szV ? szVal(p, i, n) : "") + (buyable(i) ? "" : '<p class="fit warn">Slut i lager just nu</p>') + '<span class="qty"><button data-act="qty" data-n="' + n + '" data-d="-1" aria-label="Minska antal">−</button><span>' + i.qty + '</span><button data-act="qty" data-n="' + n + '" data-d="1" aria-label="Öka antal">+</button></span></div><b>' + kr(price(i) * i.qty) + "</b></div>";
      }).join("") + cartAdds() : emptyCart(true)) + "</div>" +
      (S.cart.length && !(window.TS && TS.down) ? '<footer><div><div class="meter"><i style="width:' + (FREE ? Math.min(100, vt / FREE * 100) : 100) + '%"></i></div><p class="note" style="margin-top:6px">' + (giftOnly() ? "Presentkort skickas via e-post, utan frakt" : left > 0 ? kr(left) + " kvar till fri frakt" : "Du har fri frakt") + '</p>' + (giftOnly() ? "" : '<p class="note eta">Framme <b>' + eta.apply(null, korgLev()) + "</b> om du beställer " + cutoff() + ".</p>") + '</div><div style="display:flex;justify-content:space-between"><span>Summa</span><b class="price" style="font-size:24px">' + kr(t) + '</b></div><a class="btn pri wide" href="#kassa">Till kassan</a><p class="note">' + (S.cart.some(function (i) { return i.size && passform(prod(i.id)); }) ? "Fritt storleksbyte första gången. " : "") + (oppetKop() ? "30 dagars öppet köp. " : "") + (giftOnly() ? "" : 'Tre års <a href="#villkor/tvist" data-act="rekl" aria-haspopup="dialog">reklamationsrätt</a>.') + '</p></footer>' : "");
    fokTill(drawer, fok, "header button");
  }
  ACT.cart = function () { if (toastAct) toastOff(); minns(); drawCart(); modalEl.hidden = true; scrim.hidden = drawer.hidden = false; $("button", drawer).focus(); };
  ACT.qty = function (el) { var i = S.cart[+el.dataset.n]; if (!i) return; i.qty = Math.min(99, i.qty + +el.dataset.d); if (i.qty < 1) S.cart.splice(+el.dataset.n, 1); save(); chrome(); drawCart(); if (view.name === "kassa") render(); };
  ACT.fav = function (el) { var id = el.dataset.id, i = S.fav.indexOf(id); if (i >= 0) S.fav.splice(i, 1); else S.fav.push(id); el.setAttribute("aria-pressed", i < 0); save(); chrome(); toast(i < 0 ? "Sparad i " + gen(cur().name) + " önskelista" : "Borttagen ur önskelistan"); };
  ACT.add = function (el) { addCart(el.dataset.id, el.dataset.ci ? +el.dataset.ci : null, el.dataset.size || null); };

  /* ---------- START ---------- */
  var DK = ["gran", "lingon", "hav", "senap"];
  function exNote() { return isEx() ? '<div class="ex-note"><span><b>' + esc(cur().name) + " är ett exempeldjur.</b> Skapa ett Djurpass, så anpassas storlekar, tips och bilder efter ditt eget husdjur.</span><a class=\"btn sm pri\" href=\"#djurpasset\">Skapa Djurpass</a></div>" : ""; }
  /* efter julafton handlar december om nyår, inte om julklappar */
  function sasongen(m) {
    var s = D.SEASON[m], d = new Date();
    if (m !== 11 || d.getMonth() !== 11 || d.getDate() < 25) return s;
    return { h: "Snart smäller det", p: "Raketer på nyårsafton skrämmer många husdjur. Förbered en lugn plats inne redan nu, och prata med veterinären om husdjuret brukar bli mycket rädd.", tips: s.tips, pr: ["slick-matta", "hjort-tuggben", "bulle-badd", "studs-boll"] };
  }
  /* månadens varor till de djurslag kunden har, och påfyllda från månaderna intill när listan blir kort */
  function sasVaror(m, s) {
    var har = isEx() ? null : S.pets.map(function (p) { return p.species; }), l = [];
    [s, D.SEASON[(m + 11) % 12], D.SEASON[(m + 1) % 12]].forEach(function (x, n) { if (n && l.length >= 4) return; x.pr.map(lik).forEach(function (p) { if (p && l.indexOf(p) < 0 && (!har || (p.a !== "hund" && p.a !== "katt") || har.indexOf(p.a) >= 0)) l.push(p); }); });
    return l;
  }
  function seasonPanel(m, full) {
    var s = sasongen(m), egna = isEx() ? [] : S.pets.map(function (p) { return p.species; }), bort = !egna.length ? null : egna.indexOf("hund") < 0 ? /\bhund|valp|\bselen?\b|koppel|bogen|täcket|reflexväst/i : egna.indexOf("katt") < 0 ? /\bkatt/i : null, rad = bort ? s.tips.filter(function (t) { return !bort.test(t); }) : s.tips;
    if (!rad.length) rad = s.tips; /* råd om hunden är inget för den som bara har katt */
    return '<div class="two even"><div class="stack"><span class="eyebrow">' + D.MONTHS[m] + (m === new Date().getMonth() ? ", just nu" : "") + "</span><h2>" + esc(s.h) + '</h2><p class="lead">' + esc(s.p) + '</p><ul class="ticks">' + rad.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" + (full ? (T.arshjul ? T.arshjul(m) : "") : '<div><a class="btn ghost" href="#sasong">Hela säsongskalendern</a></div>') + '</div><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + sasVaror(m, s).slice(0, 4).map(card).join("") + "</div></div>";
  }
  /* svaret om foder följer det som faktiskt finns i butiken */
  function faq(list) { if (D.P.some(function (p) { return p.kind === "foder"; })) list = list.map(function (q) { return /säljer ni foder/i.test(q[0]) ? [q[0], "Ja. Skriv in allergierna i Djurpasset, så varnar vi på foder med fel innehåll. Under Vikt och mat räknar du ut hur mycket ditt husdjur behöver per dag."] : q; }); return '<div class="faq">' + list.map(function (q) { return "<details><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>"; }).join("") + "</div>"; }
  function journalCards(n, list) { return '<div class="jr">' + (list || D.JOURNAL.slice(0, n || 99)).map(function (j) { return '<a class="jc" href="#journal/' + j.id + '"><span class="jc-i">' + (T.rita ? T.rita(j.id) : "") + '</span><span class="eyebrow">' + j.k + "</span><h3>" + esc(j.h) + "</h3><p>" + esc(j.p) + '</p><span class="linkbtn">Läs guiden</span></a>'; }).join("") + "</div>"; }
  var TRUST = '<ul class="trust"><li><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>Fri frakt över ' + FREE + ' kr</li><li><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>Fritt storleksbyte första gången</li><li><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.4-3 8.3-7 10-4-1.7-7-5.6-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>30 dagars öppet köp</li><li><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>Swish, Klarna och kort</li></ul>';
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  /* senast tittat: produkterna kunden har öppnat, nyast först */
  function seenShelf(skip) {
    var l = S.seen.filter(function (x) { return x !== skip; }).map(function (x) { return D.P.filter(function (p) { return p.id === x; })[0]; }).filter(Boolean).slice(0, 8);
    if (l.length < 2) return "";
    return '<section class="block tight seen"><div class="wrap"><div class="head rv"><div><span class="eyebrow">Du tittade på</span><h2>Senast tittat.</h2></div><button class="btn ghost sm" data-act="seenClear">Rensa listan</button></div></div><div class="shelf rv" data-drag>' + l.map(pop).join("") + "</div></section>";
  }
  ACT.seenClear = function () { var old = S.seen.slice(); S.seen = []; save(); render(); toast("Listan är rensad", function () { S.seen = old; save(); render(); }); };
  function pop(p, i) {
    var w = who(p), fav = S.fav.indexOf(p.id) >= 0;
    return '<article class="pop t' + (i % 5) + '" data-tilt="6"><a class="pop-a" href="#p-' + p.id + '"><span class="sr">' + esc(p.n) + '</span></a><span class="pop-disc" aria-hidden="true"></span><img class="pop-im' + (cut(p, 0) ? "" : " photo") + '" src="' + (cut(p, 0) || psrc(p, 0)) + '" alt="" loading="lazy" decoding="async" draggable="false">' +
      '<button class="fav" data-act="fav" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="Spara ' + esc(p.n) + ' i önskelistan">' + HEART + '</button>' +
      '<div class="pop-b"><h3>' + esc(p.n) + '</h3>' + fitLine(p, w) + '<div class="pop-f"><b>' + pris(p) + '</b><span class="pop-go">' + ARROW + '</span></div></div></article>';
  }
  /* kategorier utan egen bild får den första varans foto, i en rund bricka */
  function kinBild(k) {
    if (k.k) return '<img src="' + IMG + "c-" + k.k + '-320.webp" alt="" loading="lazy" decoding="async" draggable="false">';
    var p = D.P.filter(function (x) { return x.cat === k.id && x.imgs && x.imgs[0]; })[0]; return p ? '<img class="kin-f" src="' + TS.img(p.imgs[0], 320) + '" alt="" loading="lazy" decoding="async" draggable="false">' : "";
  }
  /* har kunden bara katt eller bara hund kommer det som är gjort för den arten först, och det som inte passar sist */
  function katFor(sp) {
    if (S.pets.some(function (p) { return p.species !== sp; })) return cats();
    return cats().map(function (k, i) { var l = D.P.filter(function (p) { return p.cat === k.id; }), e = l.filter(function (p) { return p.a === sp; }).length, a = l.filter(function (p) { return p.a === "alla"; }).length; return [k, sp === "hund" ? (e || a ? 0 : 3) : e ? (e / l.length > .6 ? 0 : 1) : a ? 2 : 3, i]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
  }
  function kinRow(list, dir) {
    var one = function (hide) { return list.map(function (k) { return '<a class="kin-it" href="#butik/' + k.id + '"' + (hide ? ' aria-hidden="true" tabindex="-1"' : "") + '><span>' + k.n + "</span>" + kinBild(k) + "</a>"; }).join(""); };
    return '<div class="kin" data-dir="' + dir + '"><div class="kin-in">' + one(false) + one(true) + one(true) + "</div></div>";
  }
  V.hem = function () {
    var c = cur(), b = bday(c), m = new Date().getMonth(), d = EX[0], nord = exProd("nord-sele"), s = sasongen(m), egen = !isEx();
    var forYou = D.P.filter(function (p) { var f = fit(p, c); return !f.no && !f.none && !f.warn && !p.gift && !p.soldOut; }).sort(function (a, b2) { return (b2.best || 0) - (a.best || 0); }).slice(0, 8), nere = window.TS && TS.down, kat = egen ? katFor(c.species) : cats();
    var sz = c.species === "hund" ? sizeOf("chest", c.chest) : sizeOf("catchest", c.chest), winter = m > 9 || m < 3;
    var chips = [sz ? ["ok", "Storlek " + sz + " är förvald"] : ["ok", "Storleken väljs från måtten"], c.allergy && c.allergy.length ? ["warn", "Varnar för " + esc(c.allergy.join(", "))] : ["warn", "Varnar för det ditt husdjur inte tål"], b && b.days <= 120 ? ["sun", "Fyller " + b.age + " år " + (b.days === 0 ? "i dag" : b.days === 1 ? "i morgon" : "om " + b.days + " dagar")] : ["sun", "Födelsedagen kommer vi ihåg"]];
    var passHow = '<section class="block passhow-b"><div class="wrap"><div class="passhow"><div class="stack rv"><span class="eyebrow">Djurpasset</span><h2>Ett pass som hela butiken rättar sig efter.</h2><p class="lead">Måtten väljer storlek, allergierna varnar i tid och födelsedagen kommer vi ihåg. Vänd på kortet, så ser du baksidan.</p><div class="ctas"><a class="btn pri" href="#djurpasset">' + (isEx() ? "Skapa Djurpass" : "Öppna Djurpasset") + '</a><a class="btn ghost" href="#storleksguiden">Så mäter du</a></div>' + (isEx() ? '<p class="note">' + esc(c.name) + " är ett exempeldjur. Kortet fylls med ditt husdjur när du skapar ett Djurpass.</p>" : "") + '</div><div class="float-scene rv" data-tilt="9">' + passCard(c) + chips.map(function (k, i) { return '<span class="fchip f' + (i + 1) + " " + k[0] + '"><i></i>' + k[1] + "</span>"; }).join("") + '</div></div><div class="pawtrail rv" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<i style="--i:' + i + '"></i>'; }).join("") + "</div></div></section>";
    return '<section class="sf" id="sf" aria-label="Tufsa i korthet"><div class="sf-stage"><div class="sf-media"><picture><source media="(orientation: portrait)" srcset="' + IMG + 'hero-start-m.webp"><img class="sf-a" fetchpriority="high" src="' + IMG + 'hero-start.webp" srcset="' + IMG + 'hero-start.webp 1920w, ' + IMG + 'hero-start-1440.webp 2560w, ' + IMG + 'hero-start-4k.webp 3840w" sizes="100vw" alt="En golden retriever i en bädd, en whippet i grön stickad tröja och två katter i ett soligt vardagsrum med tallgrön vägg" fetchpriority="high"></picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div><div class="sf-scrim"></div><div class="wrap sf-bands">' +
      '<div class="band" data-in="-1" data-out=".24"><h1>Se det på ditt eget husdjur innan du köper.</h1><p class="lead">Selar, täcken, bäddar och kattmöbler som du provar hemma i soffan. Rätt storlek är redan förvald.</p><div class="ctas"><a class="btn sun" href="#provrummet">Prova på ' + (egen ? esc(c.name) : "ditt husdjur") + '</a><a class="btn ghost" href="#butik">Se butiken</a></div></div>' +
      '<div class="band" data-in=".34" data-out=".6"><span class="eyebrow">Provrummet</span><h2>Prova varje färg innan du bestämmer dig.</h2><div class="sf-swatches" aria-hidden="true">' + nord.col.map(function (k) { return '<i style="--c:' + k.hex + '"></i>'; }).join("") + '</div><p class="lead">Samma husdjur, samma ljus, ny färg.</p></div>' +
      '<div class="band" data-in=".7" data-out="2"><span class="eyebrow">Djurpasset</span><h2>Måtten väljer storleken åt dig.</h2><p class="lead">Ett Djurpass tar en minut. Sedan visar butiken rätt storlek och varnar för det ditt husdjur inte tål.</p><div class="ctas"><a class="btn sun" href="#djurpasset">' + (egen ? "Öppna Djurpasset" : "Skapa Djurpass") + '</a><a class="btn ghost" href="#butik">Till butiken</a></div></div>' +
      '</div><span class="sf-cue">Skrolla</span><i class="sf-prog"></i></div></section>' +
      '<div class="trustband tick"><div class="tick-in">' + TRUST + TRUST.replace('<ul class="trust"', '<ul class="trust" aria-hidden="true"') + "</div></div><!--sort-->" +
      (egen ? petHome(c, b) : '<section class="block tight"><div class="wrap"><div class="head rv"><div><span class="eyebrow">' + esc(breedName(c)) + ", " + String(c.weight).replace(".", ",") + " kg" + (sz ? ", storlek " + sz + " i selar" : "") + "</span><h2>" + (nere ? "Butiken vilar en stund." : (forYou.length ? "Utvalt för " : "Handla till ") + esc(c.name) + ".") + '</h2></div>' + (nere ? "" : '<a class="btn ghost sm" href="#butik">Hela butiken</a>') + '</div>') +
      (egen ? "" : "</div>") + (forYou.length ? '<div class="shelf rv" data-drag>' + forYou.map(pop).join("") + "</div>" : nere ? '<div class="wrap"><div class="panel stack"><p>Vi når inte sortimentet just nu. Det du har sparat och lagt i varukorgen ligger kvar.</p><div class="acts"><button class="btn pri" data-act="reload">Försök igen</button></div></div></div>' : "") + (egen ? "" : '<div class="wrap">' + exNote() + "</div>") + "</section>" + (nere ? "" :
      '<section class="block tight kin-b"><div class="wrap"><div class="head rv"><div><span class="eyebrow">Kategorier</span><h2>Handla efter behov.</h2></div><a class="btn ghost sm" href="#butik">Alla produkter</a></div></div>' + kinRow(kat.slice(0, 6), 1) + (kat.length > 6 ? kinRow(kat.slice(6), -1) : "") + "</section>") +
      (T.aiHome ? T.aiHome() : "") + (egen ? "" : passHow) + (T.vardag ? T.vardag() : "") + (T.sniffHome ? T.sniffHome() : "") + seenShelf(null) +
      '<section class="block"><div class="wrap"><div class="banner rv"><div class="stack"><span class="eyebrow">' + D.MONTHS[m] + ", just nu</span><h2>" + esc(s.h) + '</h2><p class="lead">' + esc(s.p) + '</p><div class="ctas"><a class="btn sun" href="#sasong">Öppna säsongskalendern</a></div></div><div class="bimg">' + limg(winter ? "hem-vinter" : "hem-regn", winter ? "Samojed i lingonrött täcke i en snöig björkskog" : "Springerspaniel i marinblå regnjacka som hoppar över en vattenpöl") + '</div></div></div></section>' +
      '<section class="block sage wave"><div class="wrap"><div class="split rv"><div class="split-img">' + limg("hem-garanti", "Person som kontrollerar passformen på en grön sele på en whippet") + '</div><div class="stack"><span class="eyebrow">Passformsgaranti</span><h2>Fel storlek? Byt utan kostnad.</h2><p class="lead">Första storleksbytet är alltid gratis. Du får en returetikett via mejl, och den nya storleken skickas samma dag som ombudet skannar in returen.</p><ul class="ticks"><li>Storleken räknas ut från måtten i Djurpasset.</li><li>Hamnar du mellan två storlekar säger vi det.</li><li>Ångerrätt i 14 dagar enligt lag, öppet köp i 30 dagar.</li></ul><div class="ctas"><a class="btn pri" href="#storleksguiden">Öppna Storleksguiden</a><a class="btn ghost" href="#ordrar">Byt storlek på en order</a></div></div></div></div></section>' +
      '<section class="final' + (egen && c.species === "katt" ? " f-katt" : "") + '">' + (egen && c.species === "katt" ? limg("l-katt", "En katt högst upp i sitt klösträd i ett grönt vardagsrum", "(max-width:860px) 290vw, 100vw") : limg("hem-final", "En person och en golden retriever på en brygga vid en sjö i solnedgången", "(max-width:860px) 290vw, 100vw", 1)) + '<div class="wrap"><h2>Gjort för just ' + (egen ? esc(c.name) : "ditt husdjur") + '.</h2><div class="ctas"><a class="btn pri" href="#provrummet">Prova på ' + (egen ? esc(c.name) : "ditt husdjur") + '</a>' + (S.acct ? '<a class="btn ghost" href="#konto">Till Mitt konto</a>' : '<button class="btn ghost" data-act="acctOpen">Skapa konto</button>') + "</div></div></section>";
  };
  /* "Tures butik": det som är värt att veta om kundens eget husdjur just nu, överst på startsidan */
  function dayTxt(n) { return n <= 0 ? "i dag" : n === 1 ? "i morgon" : "om " + n + " dagar"; }
  function daysTo(at) { var t = new Date(); t.setHours(0, 0, 0, 0); var x = new Date(at); x.setHours(0, 0, 0, 0); return Math.round((x - t) / 864e5); }
  function refill() {
    var l = S.subs.filter(function (x) { return !x.paused && prod(x.id); }).sort(function (x, y) { return new Date(x.next) - new Date(y.next); })[0];
    if (l) return { k: "Påfyllning", h: prod(l.id).n + (has("pafyllning") ? " kommer " : ": fyll på ") + dayTxt(Math.max(0, daysTo(l.next))), p: has("pafyllning") ? "Hoppa över eller ändra när du vill." : "Beställ igen med ett klick.", href: "#pafyllning" };
    var best = null; S.orders.forEach(function (o) { o.items.forEach(function (i) { var p = prod(i.id); if (p && p.sub && (!best || o.at > best.at)) best = { p: p, at: o.at }; }); });
    if (best) { var n = -daysTo(best.at); return { k: n >= 21 ? "Tar kanske snart slut" : "Senast köpt", h: best.p.n, p: (n < 1 ? "Köpt i dag." : n === 1 ? "Köpt i går." : "Köpt för " + n + " dagar sedan.") + " Lägg i varukorgen igen.", act: 'data-act="add" data-id="' + best.p.id + '"' }; }
    return { k: "Påfyllning", h: "Fyll på i tid", p: "Godis, tuggben och kattsand när du behöver dem.", href: "#pafyllning" };
  }
  ACT.petShop = function () { shop.fit = true; go("butik/" + cur().species); };
  function petHome(c, b) {
    var hund = c.species === "hund", z = hund ? [["Sele", sizeOf("chest", c.chest)], ["Halsband", sizeOf("neck", c.neck)]] : [["Sele", sizeOf("catchest", c.chest)], ["Halsband", sizeOf("catneck", c.neck) ? "en storlek" : ""]];
    z = z.filter(function (x) { return x[1]; }).map(function (x) { return x[0] + "\u00a0" + x[1]; }).join(", ");
    var r = refill(), o = T.omsorgNext ? T.omsorgNext(c, b && b.days <= 45) : null, seen = T.aiHas && T.aiHas(c);
    var cards = [
      { k: "Storlekar", h: z || "Lägg in måtten", p: z ? "Räknade från Djurpasset. Se allt som passar." : "Då väljer butiken storlek åt dig.", act: z ? 'data-act="petShop"' : "", href: z ? "#butik/" + c.species : "#storleksguiden", t: 0 },
      Object.assign(r, { t: 1 }),
      b && b.days <= 45 ? { k: "Födelsedag", h: "Fyller " + b.age + " år " + dayTxt(b.days), p: inShop("fodelsedagspaket") ? "Se födelsedagspaketet." : "Hitta något att fira med.", href: inShop("fodelsedagspaket") ? "#p-fodelsedagspaket" : "#butik/leksaker", t: 2 } : seen ? { k: "Provrummet", h: "Prova nästa plagg", p: "Fotot av " + c.name + " är inlagt.", href: "#provrummet", t: 2 } : { k: "Provrummet", h: "Lägg in ett foto", p: "Se plaggen på " + c.name + " innan du köper.", href: "#provrummet", t: 2 },
      { k: "Nästa påminnelse", h: o ? o.h : "Ingen påslagen", p: o ? o.when.charAt(0).toUpperCase() + o.when.slice(1) + "." : "Klor, vaccin och ID-registret i din kalender.", href: "#omsorg", act: 'data-act="omGo" data-t="pamin"', t: 3 }
    ];
    var lek = T.lekDagens && T.lekDagens(c); if (lek) cards.splice(1, 0, { k: "Dagens lek", h: lek.n, p: lek.p, href: "#lek", t: 4 });
    return '<section class="block tight ph"><div class="wrap"><div class="ph-h rv"><a class="ph-av" href="#djurpasset" aria-label="Öppna ' + esc(gen(c.name)) + ' Djurpass">' + avatar(c) + "</a><div><h2>" + esc(gen(c.name)) + ' butik.</h2><p class="note">' + esc(breedName(c)) + ", " + String(c.weight).replace(".", ",") + " kg" + (age(c) ? ", " + esc(age(c)) : "") + (c.allergy && c.allergy.length ? ". Vi varnar för " + esc(c.allergy.join(" och ")) : "") + '.</p></div><a class="btn ghost sm" href="#butik/' + c.species + '" data-act="petShop">Allt som passar</a></div><div class="ph-g rv">' +
      cards.map(function (x) { var tag = x.href ? "a" : "button"; return "<" + tag + ' class="ph-c t' + x.t + '" ' + (x.href ? 'href="' + x.href + '" ' : "") + (x.act || "") + "><small>" + esc(x.k) + "</small><b>" + esc(x.h) + "</b><span>" + esc(x.p) + '</span><i aria-hidden="true">' + ARROW + "</i></" + tag + ">"; }).join("") + "</div>" + (T.promenadKort ? T.promenadKort() : "") + "</div>";
  }

  /* Startfilmen: en sömlös loop som spelas som vanlig video, så att webbläsaren avkodar den jämnt på grafikkortet.
     Skrollningen styr bara texterna ovanpå och en lätt inzoomning. Stående skärmar får en stående version, stora skärmar 4K. */
  AFTER.hem = function () {
    var sf = $("#sf"); if (!sf) return;
    var vid = $("video", sf), media = $(".sf-media", sf), bands = $$(".band", sf), prog = $(".sf-prog", sf), cue = $(".sf-cue", sf), fin = $(".final>img"), finBox = $(".final");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, lite = (navigator.connection || {}).saveData, dead = false, raf = 0, io = null;
    function play() { var q = vid.play(); if (q && q.catch) q.catch(function () { }); }
    if (reduce || lite) sf.classList.add("static");
    else {
      /* Filmen finns i flera upplösningar. Skärmen får den minsta som är minst lika stor som den (med marginal för
         inzoomningen vid skrollning). AV1 ger samma skärpa med hälften så stor fil och används bara när webbläsaren
         säger att den spelar den mjukt och strömsnålt, annars H.264. */
      var pick = function () {
        var tall = matchMedia("(orientation: portrait)").matches, px = Math.max(innerWidth, innerHeight) * (devicePixelRatio || 1) * 1.07;
        if (tall) return Promise.resolve("hero-mobil.mp4");
        var big = px > 2700, h264 = big ? "hero-4k.mp4" : px > 1500 ? "hero-1440.mp4" : "hero-1080.mp4";
        var mc = navigator.mediaCapabilities;
        if (!mc || !mc.decodingInfo) return Promise.resolve(h264);
        return mc.decodingInfo({ type: "file", video: { contentType: 'video/mp4; codecs="av01.0.12M.10"', width: big ? 3840 : 2560, height: big ? 2160 : 1440, bitrate: big ? 11e6 : 5.5e6, framerate: 24 } })
          .then(function (r) { return r.supported && r.smooth && r.powerEfficient ? (big ? "hero-2160-av1.mp4" : "hero-1440-av1.mp4") : h264; }, function () { return h264; });
      };
      /* Filmen hämtas först när sidan har laddat klart: stillbilden syns direkt och resten av sidan går före. */
      var load = function () { if (dead) return; pick().then(function (f) { if (dead) return; var u = ADR.base + "assets/video/" + f; if (vid.getAttribute("src") !== u) vid.src = u; play(); }); };
      vid.addEventListener("playing", function () { vid.classList.add("ready"); }, { once: true });
      if (document.readyState === "complete") load(); else addEventListener("load", function () { setTimeout(load, 120); }, { once: true });
      /* Filmen pausar när den inte syns, så att den inte drar batteri längre ner på sidan. */
      if (window.IntersectionObserver) { io = new IntersectionObserver(function (e) { if (dead) return; if (e[0].isIntersecting) play(); else vid.pause(); }); io.observe(sf); }
    }
    /* läget mäts en gång och efter storleksändringar; när filmen är passerad görs inget alls förrän den syns igen */
    var topp = 0, hojd = 1, slut = false, finSyns = false, finIo = null;
    function mat() { topp = sf.getBoundingClientRect().top + scrollY; hojd = sf.offsetHeight; slut = false; read(); }
    if (fin && !reduce && window.IntersectionObserver) { finIo = new IntersectionObserver(function (e) { finSyns = e[0].isIntersecting; read(); }); finIo.observe(finBox); }
    function paint() {
      raf = 0; if (dead) return;
      var y = scrollY, bot = topp + hojd - y, p = Math.max(0, Math.min(1, (y - topp) / Math.max(1, hojd - innerHeight)));
      if (finSyns) { var fr = finBox.getBoundingClientRect(); fin.style.transform = "translateY(" + (-(fr.top / innerHeight) * 6 - 6) + "%)"; }
      if (bot < 0 && slut) return; slut = bot < 0;
      document.body.classList.toggle("over", bot > 80);
      document.body.classList.toggle("over-glass", bot > 80 && bot < innerHeight - 4);
      bands.forEach(function (b) {
        var a = +b.dataset.in, z = +b.dataset.out, o = Math.max(0, Math.min(1, (p - a) / .05, (z - p) / .05));
        if (b._o === o && (!o || o === 1)) return; b._o = o;
        b.style.opacity = o; b.style.visibility = o ? "visible" : "hidden"; b.style.transform = reduce ? "" : "translateY(" + (1 - o) * (p < a + .05 ? 26 : -26) + "px)";
      });
      prog.style.transform = "scaleX(" + p + ")"; cue.style.opacity = p > .02 ? 0 : 1;
      if (!reduce) media.style.transform = "scale(" + (1 + p * .07).toFixed(4) + ")";
    }
    function read() { if (!raf && !dead) raf = requestAnimationFrame(paint); }
    addEventListener("scroll", read, { passive: true }); addEventListener("resize", mat); topp = sf.getBoundingClientRect().top + scrollY; hojd = sf.offsetHeight;
    cleanups.push(function () { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); if (finIo) finIo.disconnect(); removeEventListener("scroll", read); removeEventListener("resize", mat); document.body.classList.remove("over", "over-glass"); try { vid.pause(); } catch (e) { } });
    if (document.documentElement.hasAttribute("data-klar")) paint(); else read(); /* första gången: låt sidan läggas ut en gång, inte två */
  };

  /* ---------- BUTIK ---------- */
  var shop = { a: "", cat: "", typ: "", marke: "", lager: false, fit: false, sort: "rek", q: "", sz: "", fam: "", mt: "chest", mv: 0, pmin: null, pmax: null, sheet: false, mm: true };
  /* färgprick på ett modellkort: byt färg direkt på djuret utan att lämna butiken */
  /* ---------- FILTER: storlek, färg och pris. Byggda för ett stort sortiment från Shopify. ---------- */
  var FAM = [["gron", "Grönt", "#2F6B4A", ["Gran", "Oliv", "Mossa", "Salvia", "Skog"]], ["rod", "Rött och rosa", "#C8432F", ["Lingon", "Rost", "Röd", "Ljung", "Rosa", "Bär"]], ["bla", "Blått", "#2F6C8F", ["Hav", "Is", "Blå", "Natthimmel"]], ["gul", "Gult och orange", "#E0A92B", ["Senap", "Regngul", "Neongul", "Orange", "Varmvit"]], ["mork", "Svart och grått", "#3A3D42", ["Natt", "Grå", "Silver", "Grafit"]], ["neu", "Naturfärger", "#C9A77A", ["Sand", "Havre", "Brun", "Cognac", "Ek", "Björk", "Natur", "Kalk", "Vit", "Guld", "Roséguld"]]];
  /* färger som inte har ett känt namn sorteras efter kulören */
  function famHex(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return "neu";
    var n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, hue = 0;
    if (d) { hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hue *= 60; if (hue < 0) hue += 360; }
    if (sat < .2 || d < .12) return l < .62 ? "mork" : "neu";
    if (hue < 18 || hue >= 280) return "rod";
    if (hue < 62) return l > .55 && sat < .45 ? "neu" : "gul";
    return hue < 170 ? "gron" : "bla";
  }
  function famOf(k) { if (k.okand) return ""; var f = FAM.filter(function (x) { return x[3].indexOf(k.n) >= 0; })[0]; return f ? f[0] : famHex(k.hex); }
  var MT = [["chest", "Bröstomfång", "cm"], ["neck", "Halsomfång", "cm"], ["back", "Rygglängd", "cm"], ["weight", "Vikt", "kg"]];
  var LET = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  function measOfKey(k) { return /chest/.test(k) ? "chest" : /neck/.test(k) ? "neck" : /back/.test(k) ? "back" : "weight"; }
  function fitsMeasure(p, mt, v) {
    if (!p.sz || measOfKey(p.sz) !== mt) return false;
    var t = D.SIZES[p.sz === "chest" && p.a === "katt" ? "catchest" : p.sz] || {};
    return (p.sizes || Object.keys(t)).some(function (z) { return t[z] && v >= t[z][0] && v <= t[z][1]; });
  }
  function petVal(c, mt) { return mt === "chest" ? c.chest : mt === "neck" ? c.neck : mt === "back" ? c.back : c.weight; }
  function passes(p, c, q, skip) {
    if (shop.a && p.a !== shop.a && p.a !== "alla") return false;
    if (shop.cat && p.cat !== shop.cat) return false;
    if (skip !== "typ" && shop.typ && D.SORT[p.kind] !== shop.typ) return false;
    if (skip !== "marke" && shop.marke && p.marke !== shop.marke) return false;
    if (shop.lager && p.soldOut) return false;
    if (skip !== "fit" && shop.fit) { var f = fit(p, c); if (f.no || f.none || f.warn) return false; }
    if (skip !== "sz" && shop.sz && !(p.sizes && p.sizes.indexOf(shop.sz) >= 0)) return false;
    if (skip !== "mt" && shop.mt && shop.mv > 0 && !fitsMeasure(p, shop.mt, shop.mv)) return false;
    if (skip !== "fam" && shop.fam && !p.col.some(function (k) { return famOf(k) === shop.fam; })) return false;
    if (skip !== "pris" && ((shop.pmin != null && p.pr < shop.pmin) || (shop.pmax != null && p.pr > shop.pmax))) return false;
    if (q && !q[p.id]) return false;
    return true;
  }
  function shopList(skip) {
    var c = cur(), q = shop.q.trim() && T.sokIds ? T.sokIds(shop.q) : null; /* {id: placering} */
    var list = D.P.filter(function (p) { return passes(p, c, q, skip); });
    if (skip) return list;
    if (shop.sort === "low") list.sort(function (a, b) { return a.pr - b.pr; });
    if (shop.sort === "high") list.sort(function (a, b) { return b.pr - a.pr; });
    if (shop.sort === "rek" && q) list.sort(function (a, b) { return q[a.id] - q[b.id]; });
    else if (shop.sort === "rek") list.sort(function (a, b) { var fa = fit(a, c), fb = fit(b, c); return (fa.no || fa.none ? 1 : 0) - (fb.no || fb.none ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0) || (fa.warn ? 1 : 0) - (fb.warn ? 1 : 0) || (b.best || 0) - (a.best || 0); });
    return list;
  }
  function nFilters() { return (shop.fit ? 1 : 0) + (shop.typ ? 1 : 0) + (shop.marke ? 1 : 0) + (shop.lager ? 1 : 0) + (shop.sz ? 1 : 0) + (shop.mt && shop.mv > 0 ? 1 : 0) + (shop.fam ? 1 : 0) + (shop.pmin != null || shop.pmax != null ? 1 : 0); }
  function priceBounds() {
    var l = D.P.filter(function (p) { return (!shop.a || p.a === shop.a || p.a === "alla") && (!shop.cat || p.cat === shop.cat); }), st = (!window.TS || !TS.on || TS.currency === "SEK") ? 10 : 1;
    if (!l.length) return { lo: 0, hi: 1000, st: st };
    var lo = Math.min.apply(null, l.map(function (p) { return p.pr; })), hi = Math.max.apply(null, l.map(function (p) { return p.pr; }));
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi <= lo) hi = lo + st;
    return { lo: lo, hi: hi, st: st };
  }
  function nProd(n) { return n + (n === 1 ? " produkt" : " produkter"); }
  function shopGrid(list) {
    /* i en lång lista bryter ett verktyg av rutnätet då och då */
    var paus = list.length > 11 && !shop.q && !nFilters() && T.butikKort ? { 4: 0, 15: 1, 26: 2 } : {};
    if (list.length) return '<div class="grid">' + merLista("butik", [shop.a, shop.cat, shop.typ, shop.marke, shop.lager, shop.fit, shop.sort, shop.q, shop.sz, shop.fam, shop.mv && shop.mt, shop.mv, shop.pmin, shop.pmax, cur().id].join("|"), list.length, { html: function (a, z) { return list.slice(a, z).map(function (p, k) { var i = a + k; return (paus[i + 1] != null && i + 3 < list.length ? card(p) + T.butikKort(paus[i + 1]) : card(p)); }).join(""); } }) + "</div>";
    var c = cur(), any = shop.q || nFilters(), q = esc(shop.q.trim()), ids = q && T.sokIds ? T.sokIds(shop.q) || {} : {}, alla = D.P.filter(function (p) { return ids[p.id] != null; }).length;
    if (alla) return '<div class="panel acct-empty"><div><h3>Inte här, men i resten av butiken.</h3><p>”' + q + "” ger " + (alla === 1 ? "en träff" : alla + " träffar") + ' om du söker i hela sortimentet.</p></div><button class="btn pri sm" data-act="shopAlla">Visa ' + (alla === 1 ? "träffen" : "alla " + alla) + "</button></div>";
    if (q) return '<div class="panel acct-empty"><div><h3>Inga träffar på ”' + q + '”.</h3><p>Prova ett annat ord, eller fråga Nosa om du är osäker på vad det heter.</p></div><div class="acts"><button class="btn pri sm" data-act="shopClear">Rensa sökningen</button><a class="btn ghost sm" href="#nosa">Fråga Nosa</a></div></div>';
    if (shop.a && shop.cat && !harKat(shop.a, shop.cat)) { var an = shop.a === "hund" ? "katt" : "hund", kn = esc((D.CATS.filter(function (k) { return k.id === shop.cat; })[0] || { n: "Varorna" }).n); if (harKat(an, shop.cat)) return '<div class="panel acct-empty"><div><h3>' + kn + " finns bara till " + an + '.</h3><p>Här är allt annat som finns till ' + shop.a + '.</p></div><div class="acts"><a class="btn pri sm" href="#butik/' + shop.a + '">Allt till ' + shop.a + '</a><a class="btn ghost sm" href="#butik/' + an + "/" + shop.cat + '">Visa till ' + an + "</a></div></div>"; }
    return '<div class="panel acct-empty"><div><h3>Inget matchar just nu.</h3><p>' + (any ? "Ta bort ett filter, så visas fler produkter." : "Inget i den här kategorin passar " + esc(c.name) + " just nu.") + "</p></div>" + (any ? '<button class="btn ghost sm" data-act="shopClear">Rensa filtren</button>' : "") + "</div>";
  }
  /* Långa listor fylls på i omgångar, så att ett stort sortiment öppnas lika snabbt som ett litet.
     Nästa omgång hämtas innan man når den; efter några omgångar tar en knapp över, så att sidfoten går att nå. */
  var MER = {}, merIo = null;
  function merLista(id, key, tot, o) {
    var m = MER[id]; if (!m || m.key !== key) m = MER[id] = { key: key, n: o.steg || 24 };
    m.tot = tot; m.html = o.html; m.steg = o.steg || 24; m.auto = o.auto || 96; if (o.minst > m.n) m.n = o.minst;
    return o.html(0, Math.min(m.n, tot)) + merRad(id);
  }
  function merRad(id) { var m = MER[id]; return m.n >= m.tot ? "" : '<div class="mer" data-mer="' + id + '"><p class="note">' + m.n + " av " + m.tot + ' visas</p><button type="button" class="btn ghost" data-act="mer" data-id="' + id + '">Visa fler</button></div>'; }
  function merFyll(id, hand) {
    var row = $('.mer[data-mer="' + id + '"]', main), m = MER[id], a = m && m.n, first; if (!row || !m) return;
    m.n = Math.min(m.tot, a + m.steg); row.insertAdjacentHTML("beforebegin", m.html(a, m.n)); if (hand) { first = row.parentNode.children[[].indexOf.call(row.parentNode.children, row) - (m.n - a)]; }
    row.outerHTML = merRad(id); if (first) { var f = first.matches("button,a") ? first : $("h3 a, button, a", first); if (f) f.focus({ preventScroll: true }); } merSe();
  }
  function merSe() {
    if (merIo) merIo.disconnect(); if (!window.IntersectionObserver) return;
    merIo = new IntersectionObserver(function (l) { l.forEach(function (x) { var id = x.target.dataset.mer, m = MER[id]; if (x.isIntersecting && m && m.n < m.auto) merFyll(id); }); }, { rootMargin: "900px 0px" });
    $$(".mer", main).forEach(function (e) { merIo.observe(e); });
  }
  ACT.mer = function (el) { merFyll(el.dataset.id, true); };
  ACT.shopAlla = function () { shopSok(shop.q); };
  function liveCount(l) { var t = nProd(l.length); $("#shopN").textContent = t; var sb = $("#fsShow"); if (sb) sb.textContent = "Visa " + t; }
  /* "Visa alla" i sökrutan: butiken med sökordet ifyllt och inga andra filter */
  function shopSok(q) { shop.a = shop.cat = shop.typ = shop.marke = shop.sz = shop.fam = ""; shop.fit = shop.lager = false; shop.mv = 0; shop.pmin = shop.pmax = null; shop.sort = "rek"; shop.q = String(q || "").slice(0, 60); shop.hit = true; closeAll(); if (view.name === "butik" && !view.arg) { render(); scrollTo(0, 0); } else go("butik"); }
  /* den skrivna bokstaven ritas först, träffarna strax efter; skriver man vidare hoppas mellanlägena över */
  var snartT = {};
  function snart(k, f) { clearTimeout(snartT[k]); snartT[k] = setTimeout(function () { requestAnimationFrame(function () { snartT[k] = setTimeout(f, 0); }); }, 0); }
  ON.shopQ = function (el) { shop.q = el.value; snart("butik", function () { if (view.name === "butik" && $("#shopRes")) shopSkriv(); }); };
  function shopSkriv() { var hh = $(".shop-hit h1"); if (hh && shop.q.trim()) hh.textContent = "”" + shop.q.trim() + "”"; var l = shopList(); $("#shopRes").innerHTML = shopGrid(l); liveCount(l); reveal(); merSe(); }
  /* filter som hör till den förra kategorin ger annars en tom lista i den nya */
  function nyKat() { shop.sz = shop.typ = shop.marke = shop.fam = ""; shop.mv = 0; shop.pmin = shop.pmax = null; }
  ACT.shopClear = function () { shop.hit = false; shop.q = ""; shop.typ = shop.marke = shop.sz = ""; shop.fam = ""; shop.fit = shop.lager = false; shop.mv = 0; shop.pmin = shop.pmax = null; render(); };
  /* kategorier utan varor till det valda husdjuret visas inte */
  function harKat(a, k) { return D.P.some(function (p) { return p.cat === k && (!a || p.a === a || p.a === "alla"); }); }
  ACT.shopSet = function (el) { var k = el.dataset.k; if (k === "a" && shop.cat && !harKat(el.dataset.v, shop.cat)) shop.cat = ""; shop[k] = shop[k] === el.dataset.v && /sz|fam|typ/.test(k) ? "" : el.dataset.v; if (k === "a" || k === "cat") { nyKat(); shop.push = 1; } render(); };
  ACT.shopOff = function (el) { var k = el.dataset.k; if (k === "pris") shop.pmin = shop.pmax = null; else if (k === "mt") shop.mv = 0; else if (k === "fit" || k === "lager") shop[k] = false; else shop[k] = ""; render(); };
  ON.shopLager = function (el) { shop.lager = el.checked; render(); };
  ON.shopMarke = function (el) { shop.marke = el.value; render(); };
  ON.shopFit = function (el) { shop.fit = el.checked; render(); };
  ON.shopSort = function (el) { shop.sort = el.value; render(); };
  ON.shopMt = function (el) { shop.mt = el.value; render(); };
  ON.shopMv = function (el) { var v = parseFloat(String(el.value).replace(",", ".")); shop.mv = v > 0 && v < 300 ? v : 0; render(); var f = $("#shopMv"); if (f) f.focus(); };
  ACT.shopMine = function () { var v = petVal(cur(), shop.mt); if (v) { shop.mv = v; render(); } };
  /* prisreglaget: resultatet följer med medan man drar, räknarna uppdateras när man släpper */
  ON.shopP = function (el) {
    var a = $("#pMin"), b = $("#pMax"), lo = +a.min, hi = +a.max, x = +a.value, y = +b.value;
    if (x > y) { if (el === a) a.value = x = y; else b.value = y = x; }
    shop.pmin = x > lo ? x : null; shop.pmax = y < hi ? y : null;
    var w = $(".prange"); w.style.setProperty("--a", (x - lo) / (hi - lo) * 100 + "%"); w.style.setProperty("--b", (y - lo) / (hi - lo) * 100 + "%");
    $("#prOut").textContent = kr(x) + " – " + kr(y);
    var l = shopList(); $("#shopRes").innerHTML = shopGrid(l); liveCount(l); reveal();
  };
  ON.shopPc = function () { render(); var f = $(lastP); if (f) f.focus(); };
  var lastP = null;
  document.addEventListener("pointerdown", function (e) { if (e.target.id === "pMin" || e.target.id === "pMax") lastP = "#" + e.target.id; });
  document.addEventListener("keydown", function (e) { if (e.target.id === "pMin" || e.target.id === "pMax") lastP = "#" + e.target.id; });
  /* på mobilen ligger filtren i ett ark som glider upp */
  ACT.fsOpen = function () { shop.sheet = true; lastFocus = document.activeElement; render(); var f = $("#fsheet button, #fsheet input"); if (f) f.focus(); };
  matchMedia("(min-width:821px)").addEventListener("change", function (e) { if (e.matches && shop.sheet) ACT.fsClose(); });
  ACT.fsClose = function () { shop.sheet = false; render(); var t = $("#fsTog"); if (t) t.focus(); };
  /* valt djurslag och kategori syns i adressen, så att urvalet går att dela och hitta i sökmotorer */
  AFTER.butik = function () {
    /* den valda kategorin ska synas i raden på mobilen */
    $$(".shop-page .facets .col").forEach(function (r) { var b = $('[aria-pressed="true"]', r); if (b && r.scrollWidth > r.clientWidth + 4) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; });
    var k = "butik" + (shop.a ? "/" + shop.a : "") + (shop.cat ? "/" + shop.cat : ""); if (k === here || here.indexOf("butik") !== 0 || ADR.key().indexOf("butik") !== 0) return;
    ADR.set(k, !shop.push); shop.push = 0; here = k; ADR.head(k, D);
  };
  /* en mening om vad som är bra att veta i kategorin */
  var LED = { koppel: "Kort i stan, långt i skogen. Bredden väljer du efter hur mycket {n} drar.", kattmobler: "Höjd, tyngd och riktig sisal gör skillnad. Ställ den i ditt eget rum innan du köper.", baddar: "Välj efter hur {n} sover: hoprullad eller utsträckt. Prova storleken i ditt eget rum.", skalar: "Rätt höjd och rätt djup gör maten lättare för {n}.", leksaker: "Färger som syns, material som håller och lekar att prova hemma.", personligt: "Gravera, designa och se resultatet direkt.", godis: "Vi jämför innehållet med det {n} inte tål enligt Djurpasset.", skotsel: "Tassar, päls, tänder och allt som behövs i vardagen.", foder: "Vi jämför innehållet med Djurpasset och räknar ut hur länge påsen räcker för {n}.", resa: "Tryggt i bilen, på tåget och hos veterinären.", hemma: "Mät öppningen eller fönstret först, så blir det rätt från början.", traning: "Korta pass och tydlig belöning. Det mesta får plats i fickan." };
  function ledText(k, n) { return (LED[k] || "Under varje produkt ser du om den passar {n}. Storleken räknas ut från Djurpasset.").replace(/\{n\}/g, n); }
  V.butik = function () {
    var c = cur(), list = shopList(), n = nFilters();
    function fb(k, v, label) { return '<button data-act="shopSet" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (shop[k] === v) + '">' + label + "</button>"; }
    var catN = shop.cat ? (D.CATS.filter(function (k) { return k.id === shop.cat; })[0] || { n: "Kategori" }).n + (shop.a ? " till " + shop.a : "") : shop.a ? "Allt till " + shop.a + "en" : "Hela butiken";
    /* storlek: bokstavsstorlekar som finns i urvalet, och mått */
    var sb = shopList("sz"), lets = LET.filter(function (z) { return sb.some(function (p) { return p.sizes && p.sizes.indexOf(z) >= 0; }); });
    var mts = MT.filter(function (m) { return D.P.some(function (p) { return p.sz && measOfKey(p.sz) === m[0]; }); });
    if (!mts.some(function (m) { return m[0] === shop.mt; })) shop.mt = mts.length ? mts[0][0] : "";
    var mt = MT.filter(function (m) { return m[0] === shop.mt; })[0], pv = mt ? petVal(c, mt[0]) : null;
    var mtBase = shopList("mt"), mtN = mt && shop.mv > 0 ? mtBase.filter(function (p) { return fitsMeasure(p, mt[0], shop.mv); }).length : null;
    var szSec = '<section class="fsec"><h2>Storlek</h2><label class="check fit-check"><input type="checkbox" id="shopFit" data-ch="shopFit"' + (shop.fit ? " checked" : "") + '> <span><b>Bara det som passar ' + esc(c.name) + "</b><small>Rätt husdjur, en storlek som passar måtten och inget " + esc(c.name) + " inte tål.</small></span></label>" +
      (mt ? '<div class="mtf"><span class="mtf-l">Eller ange ett mått</span><div class="mtf-row"><select class="field" id="shopMt" data-ch="shopMt" aria-label="Vilket mått">' + mts.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === shop.mt ? " selected" : "") + ">" + m[1] + "</option>"; }).join("") + '</select><span class="mtf-v"><input class="field" id="shopMv" type="number" inputmode="decimal" min="1" max="299" step="0.5" data-ch="shopMv" aria-label="' + mt[1] + " i " + mt[2] + '" value="' + (shop.mv || "") + '" placeholder="' + (pv || "") + '"><span aria-hidden="true">' + mt[2] + "</span></span></div>" + (pv && shop.mv !== pv ? '<button class="linkbtn" data-act="shopMine">Använd ' + esc(gen(c.name)) + " mått, " + String(pv).replace(".", ",") + " " + mt[2] + "</button>" : "") + (mtN != null ? '<p class="note" aria-live="polite">' + nProd(mtN) + " finns i en storlek för " + String(shop.mv).replace(".", ",") + " " + mt[2] + ".</p>" : "") + "</div>" : "") +
      (lets.length > 1 ? '<div class="chips szchips" role="group" aria-label="Storleksbeteckning">' + lets.map(function (z) { return '<button class="chip" data-act="shopSet" data-k="sz" data-v="' + z + '" aria-pressed="' + (shop.sz === z) + '">' + z + "</button>"; }).join("") + "</div>" : "") + "</section>";
    /* färg: bara färgfamiljer som finns i urvalet, med antal */
    var fbList = shopList("fam");
    var famSec = '<section class="fsec"><h2>Färg</h2><div class="famrow">' + FAM.map(function (f) { var k = fbList.filter(function (p) { return p.col.some(function (x) { return famOf(x) === f[0]; }); }).length; if (!k && shop.fam !== f[0]) return ""; return '<button class="fam" data-act="shopSet" data-k="fam" data-v="' + f[0] + '" aria-pressed="' + (shop.fam === f[0]) + '" style="--c:' + f[2] + '"><i></i><span>' + f[1] + '</span><small aria-label="' + nProd(k) + '">' + k + "</small></button>"; }).join("") + "</div></section>";
    /* sort inom kategorin, märke och lager: visas när urvalet har mer än en */
    var tl = [], tb = shopList("typ"); if (shop.cat || shop.q) tb.forEach(function (p) { var n = D.SORT[p.kind]; if (n && tl.indexOf(n) < 0) tl.push(n); });
    var typRow = tl.length > 1 && tl.length < 25 ? '<div class="typrow" role="group" aria-label="Sort">' + tl.map(function (t) { return '<button class="chip" data-act="shopSet" data-k="typ" data-v="' + esc(t) + '" aria-pressed="' + (shop.typ === t) + '">' + esc(t) + "</button>"; }).join("") + "</div>" : "";
    var mk = {}; shopList("marke").forEach(function (p) { if (p.marke) mk[p.marke] = (mk[p.marke] || 0) + 1; }); var ml = Object.keys(mk).sort(function (a, b) { return a.localeCompare(b, "sv"); }), slutN = D.P.some(function (p) { return p.soldOut; });
    var mkSec = ml.length > 1 || shop.marke ? '<section class="fsec"><h2>Märke</h2><select class="field" id="shopMarke" data-ch="shopMarke" aria-label="Märke"><option value="">Alla märken</option>' + ml.map(function (m) { return '<option value="' + esc(m) + '"' + (m === shop.marke ? " selected" : "") + ">" + esc(m) + " (" + mk[m] + ")</option>"; }).join("") + "</select></section>" : "";
    var laSec = slutN ? '<section class="fsec"><h2>Lager</h2><label class="check"><input type="checkbox" id="shopLager" data-ch="shopLager"' + (shop.lager ? " checked" : "") + "> <span>Visa bara det som finns i lager</span></label></section>" : "";
    /* pris: ett reglage med två handtag inom urvalets prisspann */
    var pb = priceBounds(), x = shop.pmin != null ? Math.max(pb.lo, Math.min(shop.pmin, pb.hi)) : pb.lo, y = shop.pmax != null ? Math.min(pb.hi, Math.max(shop.pmax, pb.lo)) : pb.hi;
    var pct = function (v) { return (v - pb.lo) / (pb.hi - pb.lo) * 100 + "%"; };
    var prSec = '<section class="fsec"><h2>Pris</h2><p class="pr-out" id="prOut" aria-live="polite">' + kr(x) + " – " + kr(y) + '</p><div class="prange" style="--a:' + pct(x) + ";--b:" + pct(y) + '"><i class="pr-track" aria-hidden="true"><i></i></i><input type="range" id="pMin" min="' + pb.lo + '" max="' + pb.hi + '" step="' + pb.st + '" value="' + x + '" aria-label="Lägsta pris" data-on="shopP" data-ch="shopPc"><input type="range" id="pMax" min="' + pb.lo + '" max="' + pb.hi + '" step="' + pb.st + '" value="' + y + '" aria-label="Högsta pris" data-on="shopP" data-ch="shopPc"></div><div class="pr-ends" aria-hidden="true"><span>' + kr(pb.lo) + "</span><span>" + kr(pb.hi) + "</span></div></section>";
    /* aktiva filter som chips över resultatet */
    var act = [];
    if (shop.fit) act.push(["fit", "Passar " + c.name]);
    if (shop.mt && shop.mv > 0) act.push(["mt", mt[1] + " " + String(shop.mv).replace(".", ",") + " " + mt[2]]);
    if (shop.sz) act.push(["sz", "Storlek " + shop.sz]); if (shop.typ && !typRow) act.push(["typ", shop.typ]); if (shop.marke) act.push(["marke", shop.marke]); if (shop.lager) act.push(["lager", "I lager"]);
    if (shop.fam) act.push(["fam", FAM.filter(function (f) { return f[0] === shop.fam; })[0][1]]);
    if (shop.pmin != null || shop.pmax != null) act.push(["pris", kr(x) + " – " + kr(y)]);
    var actRow = act.length ? '<div class="factive" role="group" aria-label="Valda filter">' + act.map(function (a) { return '<button class="fpick" data-act="shopOff" data-k="' + a[0] + '" aria-label="Ta bort filtret ' + esc(a[1]) + '">' + esc(a[1]) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>'; }).join("") + (act.length > 1 ? '<button class="linkbtn" data-act="shopClear">Rensa alla</button>' : "") + "</div>" : "";
    var sheet = '<div class="fsheet' + (shop.sheet ? " on" : "") + '" id="fsheet"' + (shop.sheet ? ' role="dialog" aria-modal="true" aria-label="Filter"' : "") + '><div class="fs-head"><h2>Filter</h2><button class="ib" data-act="fsClose" aria-label="Stäng filtren"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="fs-body">' + szSec + famSec + prSec + mkSec + laSec + '</div><div class="fs-foot"><button class="btn ghost" data-act="shopClear"' + (n ? "" : " disabled") + '>Rensa</button><button class="btn pri" data-act="fsClose" id="fsShow">Visa ' + nProd(list.length) + "</button></div></div>" + (shop.sheet ? '<div class="fs-scrim" data-act="fsClose" aria-hidden="true"></div>' : "");
    /* kommer kunden från sökrutan visas träffarna direkt, utan det stora sidhuvudet */
    var topp = shop.hit && shop.q ? '<header class="shop-hit"><div><span class="eyebrow">Sökresultat</span><h1>”' + esc(shop.q) + '”</h1></div><button class="btn ghost sm" data-act="shopClear">Rensa sökningen</button></header>' : '<header class="page-head"><span class="eyebrow">Butik</span><h1>' + catN + '.</h1><p class="lead">' + ledText(shop.cat, esc(c.name)) + "</p>" + exNote() + '<a class="mm-tog" href="#provrummet"><span class="mm-sw on" aria-hidden="true"></span><span><b>Prova på ' + (isEx() ? "ditt husdjur" : esc(c.name)) + "</b><small>" + (!isEx() && window.T && T.aiHas && T.aiHas(c) ? "Byt plagg och färg i Provrummet" : "Lägg in ett foto i Provrummet") + "</small></span></a>" + (T.sniffShop ? T.sniffShop() : "") + '</header>';
    return '<div class="wrap shop-page">' + topp + '<div class="shop"><aside class="facets" aria-label="Filter"><label class="f shop-q" for="shopQ"><span class="sr">Sök i butiken</span><input class="field" id="shopQ" type="search" data-on="shopQ" value="' + esc(shop.q) + '" placeholder="Sök i butiken" autocomplete="off"></label><div><h2>Husdjur</h2><div class="col">' + fb("a", "", "Alla") + fb("a", "hund", "Hund") + fb("a", "katt", "Katt") + '</div></div><div><h2>Kategori</h2><div class="col">' + fb("cat", "", "Alla kategorier") + cats().filter(function (k) { return shop.cat === k.id || harKat(shop.a, k.id); }).map(function (k) { return fb("cat", k.id, k.n); }).join("") + "</div></div>" + sheet + '</aside><div><div class="bar' + (window.T && T.egenNagon && (T.egenNagon() || T.egenKan()) ? " bar-egen" : "") + '"><span id="shopN" aria-live="polite">' + nProd(list.length) + '</span><button class="btn sm ghost ftog" id="fsTog" data-act="fsOpen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Filter' + (n ? ' <span class="pill ok">' + n + "</span>" : "") + '</button>' + (window.T && T.egenNagon && (T.egenNagon() || T.egenKan()) ? '<button type="button" class="chip egen-v" data-act="shopEgen" aria-pressed="' + (T.egenNagon() && !S.egenAv) + '">Visa på ' + esc(c.name) + "</button>" : "") + '<label class="note" for="shopSort">Sortera <select class="field" id="shopSort" data-ch="shopSort" style="width:auto;min-height:40px;padding:6px 10px"><option value="rek"' + (shop.sort === "rek" ? " selected" : "") + ">Passar " + esc(c.name) + ' först</option><option value="low"' + (shop.sort === "low" ? " selected" : "") + '>Lägst pris</option><option value="high"' + (shop.sort === "high" ? " selected" : "") + ">Högst pris</option></select></label></div>" + typRow + actRow + '<div id="shopRes">' + shopGrid(list) + '</div><a class="giftteaser" href="#presentkort"><span><b>Presentkort</b> Låt mottagaren välja själv. Valfritt belopp, med en egen hälsning.</span><span class="go">Ge bort</span></a></div></div></div>';
  };

  /* ---------- PRODUKTSIDA ---------- */
  var pd = { id: null, ci: 0, size: null, like: false, v: "foto" };
  var WARN = { foder: "Följ foderrådet på förpackningen och byt foder gradvis under en vecka. Ha alltid färskt vatten framme.", resa: "Kontrollera spärrar och fästen före varje resa. Lämna aldrig husdjuret ensamt i bilen.", hemma: "Montera enligt anvisningen och kontrollera fästen och spärrar regelbundet.", traning: "Ge inte små delar till husdjuret att bära runt på utan uppsikt.", leksaker: "Lämna inte husdjuret ensamt med leksaken. Byt ut den när den är sliten.", godis: "Ge under uppsikt och ha alltid färskt vatten framme. Räkna av godis från dagsgivan.", kattmobler: "Montera enligt anvisningen och kontrollera skruvarna var tredje månad. Vägghyllor ska fästas i regel eller med rätt plugg.", selar: "Kontrollera passformen regelbundet, särskilt på växande husdjur. Lämna inte husdjuret utan tillsyn med selen på.", halsband: "Två fingrar ska få plats mellan halsband och hals. Katthalsband ska ha säkerhetsspänne.", reflex: "Reflexer syns bara när ljus träffar dem. Lampan innehåller laddbart batteri och får inte tuggas på." };
  ACT.pdCol = function (el) {
    pd.ci = +el.dataset.i; var p = prod(pd.id), TT = window.T || {};
    var keep = ["modell", "svav", "doris", "pa", "rum"].indexOf(pd.v) >= 0 || (pd.v === "first" && (pd.id === "nord-sele" || (p.wear && TT.aiCols && TT.aiCols(who(p).species, p.id).length)));
    if (!keep) pd.v = hasCP(p, pd.ci) || p.col[pd.ci].okand ? "foto" : "skiss"; render();
  };
  var preCol = null;
  ACT.cardCol = function (el) { preCol = { id: el.dataset.id, ci: +el.dataset.ci }; lastFocus = null; go("p-" + el.dataset.id); };
  ACT.pdView = function (el) { pd.v = el.dataset.v; render(); };
  ACT.pdSize = function (el) { pd.size = el.dataset.s; render(); };
  ACT.pdVal = function (el) { pd.val = Object.assign({}, pd.val); pd.val[el.dataset.k] = el.dataset.v; render(); };
  /* fler val än färg och storlek, till exempel smak eller längd. Mått väljs efter husdjuret, resten väljer kunden. */
  function valRader(p, w) {
    if (!p.ext || !p.other || !p.other.length) return ""; var nu = TS.val(p, pd.ci, pd.size, w, pd.val) || {}, eg = TS.val(p, pd.ci, pd.size, w, null) || {};
    return p.other.map(function (o) {
      return '<div class="stack" style="gap:8px"><b>' + esc(o.name) + '</b><div class="chips" role="group" aria-label="' + esc(o.name) + '">' + o.vals.map(function (v) {
        var t = Object.assign({}, nu); t[o.name] = v; var x = TS.variant(p, pd.ci, pd.size, w, t), ut = !x || !x.ok;
        return '<button class="chip' + (ut ? " out" : "") + '" data-act="pdVal" data-k="' + esc(o.name) + '" data-v="' + esc(v) + '" aria-pressed="' + (nu[o.name] === v) + '">' + esc(v) + (ut ? " <small>" + (x ? "slut just nu" : "finns inte") + "</small>" : o.meas && eg[o.name] === v && !w.ex ? " <small>för " + esc(w.name) + "</small>" : "") + "</button>";
      }).join("") + "</div></div>";
    }).join("");
  }
  ACT.pdLike = function () { pd.like = !pd.like; render(); };
  var ORIG = { selar: ["Portugal", "Sys i ett familjeägt textilföretag. Spännen i aluminium som inte rostar."], halsband: ["Portugal", "Sys av samma band som selarna, med spännen som inte rostar."], koppel: ["Portugal", "Samma band och spännen som selarna, så de håller lika länge."], tacken: ["Litauen", "Sys i liten serie. Tvättas i 30 grader och torkar fort."], reflex: ["Portugal", "Reflexmaterialet behåller sin effekt efter tvätt."], kattmobler: ["Sverige", "Stomme i svensk furu. Sisalrepet kan bytas när det är slitet."], baddar: ["Polen", "Överdraget går att ta av och tvätta. Fyllningen går att köpa separat."], skalar: ["Sverige", "Stengods från en keramikverkstad. Tål diskmaskin."], leksaker: ["Danmark", "Naturgummi och bomull, utan PVC och ftalater."], personligt: ["Sverige", "Tillverkas efter beställning."], godis: ["Sverige", "Ett enda protein, torkat. Varje påse visar råvarans ursprung."], skotsel: ["Sverige", "Tillverkas i Sverige."] };
  function origin(p) {
    if (p.ext) { var u = p.orig; return u ? "<p><b>Tillverkad i " + esc(u.land) + ".</b> " + esc(u.text || "") + "</p>" + (p.m ? "<p><b>Material:</b> " + esc(p.m) + ".</p>" : "") + (u.sortering ? "<p><b>När den är uttjänt:</b> " + esc(u.sortering) + "</p>" : "") : "<p>" + (p.m ? "<b>Material:</b> " + esc(p.m) + ". " : "") + "Tillverkningsland och sortering finns på förpackningen.</p>"; }
    var o = ORIG[p.cat] || ["EU", "Uppgiften finns på förpackningen."];
    return "<p><b>Tillverkad i " + o[0] + ".</b> " + esc(o[1]) + "</p><p><b>Material:</b> " + esc(p.m) + ".</p>" + (/godis|skotsel/.test(p.cat) ? "<p><b>Förpackningen:</b> sortera den efter märkningen.</p>" : "<p><b>När den är uttjänt:</b> " + (/baddar/.test(p.cat) ? "lämna tyget till textilinsamling." : /selar|halsband|koppel|tacken|reflex/.test(p.cat) ? "lämna tyget till textilinsamling och spännen till metallåtervinningen." : "sortera den efter materialet.") + "</p>") + "<p class=\"note\">Exempeluppgifter i visningsversionen. I butiken står den riktiga fabriken och dess land här.</p>";
  }
  function safety(p) {
    if (!p.ext) return "Tillverkare: Exempeltillverkare AB, Exempelgatan 1, 111 11 Stockholm. Ansvarig i EU: Tufsa AB. Artikelnummer TU-" + p.id.toUpperCase().slice(0, 8) + ". Uppgifterna är exempel i visningsversionen.";
    var v = variantOf({ id: p.id, ci: pd.ci, size: pd.size, val: pd.val }), f = window.TUFSA_FIRMA || {};
    return (p.maker ? "Tillverkare: " + esc(p.maker) + (/[.]$/.test(p.maker) ? "" : ".") : "Tillverkarens namn och adress står på förpackningen. Fråga gärna " + esc(f.epost || "support@tufs.se") + ".") + (v && v.sku ? " Artikelnummer " + esc(v.sku) + "." : "");
  }
  /* Flera djur i hushållet: samma produkt till alla djur den passar, med var sin storlek. */
  function flockList(p) {
    if (p.gift || p.studio || p.kind === "paket") return [];
    return pets().map(function (q) { return { q: q, f: fit(p, q) }; }).filter(function (x) { return !x.f.no && !x.f.none && (!p.sizes || x.f.size); });
  }
  function flock(p) {
    var l = flockList(p); if (l.length < 2) return "";
    return '<div class="flock"><div class="fl-avs" aria-hidden="true">' + l.map(function (x) { return avatar(x.q); }).join("") + '</div><div><b>Till hela flocken</b><span>' + l.map(function (x) { return esc(x.q.name) + (x.f.size && x.f.size !== "En storlek" ? " " + esc(x.f.size) : "") + (flockOk(p, x) ? "" : " (slut)"); }).join(", ") + '</span></div>' + (function (n) { return n ? '<button class="btn sm sun" data-act="pdFlock">Lägg i ' + n + " st</button>" : ""; })(l.filter(function (x) { return flockOk(p, x); }).length) + "</div>";
  }
  function flockVal(p, x) { return p.ext && p.other && p.other.length ? TS.val(p, pd.ci, x.f.size || null, x.q, null) : null; }
  function flockOk(p, x) { return buyable({ id: p.id, ci: pd.ci, size: x.f.size || null, val: flockVal(p, x) }); }
  ACT.pdFlock = function () {
    var p = prod(pd.id), l = flockList(p), ok = l.filter(function (x) { return flockOk(p, x); }), slut = l.filter(function (x) { return !flockOk(p, x); }); if (!ok.length) return;
    ok.forEach(function (x) { addCart(p.id, pd.ci, x.f.size || null, "till " + x.q.name, true, 0, flockVal(p, x)); }); fly(p.id, pd.ci);
    toast((ok.length === 1 ? p.n + " till " + ok[0].q.name : ok.length + " st " + p.n) + " ligger i varukorgen" + (slut.length ? ". Storleken till " + slut.map(function (x) { return x.q.name; }).join(" och ") + " är slut" : ""), function () { ACT.cart(); }, "Visa varukorgen");
  };
  /* betyg från omdömesappen i Shopify, bara när det finns riktiga omdömen */
  function rating(p) {
    var r = p.rating; if (!r || !r.n) return "";
    var v = Math.round(r.v / r.max * 50) / 10, full = Math.floor(v + 0.25);
    return '<p class="pd-rate"><span class="stars" aria-hidden="true">' + "★★★★★".slice(0, full) + '<span>' + "★★★★★".slice(full) + "</span></span><span><b>" + String(v).replace(".", ",") + "</b> av 5 · " + r.n + (r.n === 1 ? " omdöme" : " omdömen") + " från verifierade köp</span></p>";
  }
  /* slut i lager: knappen blir en bevakning, så att kunden får ett mejl när storleken finns igen */
  function soldOut(p, w) {
    if (!p.ext) return false;
    if (p.sizes && !pd.size) return !p.variants.some(function (v) { return v.ok; });
    var v = TS.variant(p, pd.ci, pd.size, w, pd.val); return !(v && v.ok);
  }
  /* priset på den variant kunden har valt. Utan vald storlek: null, och då visas "från". */
  function pdPris(p) { if (!p.fr || (p.sizes && p.sizes.length > 1 && !pd.size)) return p.fr ? null : p.pr; var v = variantOf({ id: p.id, ci: pd.ci, size: pd.size, val: pd.val }); return v ? v.pr : null; }
  var STX = { bricka: "Skriv namnet på brickan", skal: "Skriv namnet på skålen", portratt: "Välj stil på porträttet", paket: "Anpassa paketet" };
  function buyBtn(p, w) {
    if (!soldOut(p, w)) return '<button class="btn pri" style="flex:1" data-act="pdAdd" id="pdMain">' + (p.studio ? STX[p.studio] || "Gör den personlig" : "Lägg i varukorgen") + "</button>";
    if (p.ext && (!p.sizes || pd.size) && !TS.variant(p, pd.ci, pd.size, w, pd.val)) return '<button class="btn ghost" style="flex:1" id="pdMain" disabled>Finns inte i den kombinationen</button>';
    if (!mailOn()) return '<button class="btn ghost" style="flex:1" id="pdMain" disabled>Slut i lager just nu</button>';
    var on = S.watch.indexOf(p.id) >= 0, sz = pd.size ? " i " + esc(pd.size) : "";
    return '<button class="btn ' + (on ? "ghost" : "pri") + '" style="flex:1" data-act="pdNotify" id="pdMain" aria-pressed="' + on + '">' + (on ? "Vi säger till när den finns" + sz : "Säg till när den finns" + sz) + "</button>";
  }
  function notifyForm(p, w) {
    if (!pd.ask || S.watch.indexOf(p.id) >= 0 || !soldOut(p, w)) return "";
    return '<form class="pd-notify" data-act="pdNotifySend" novalidate><label for="pdNm">Din e-post, så mejlar vi när den finns igen</label><div class="pd-nrow"><input class="field" id="pdNm" type="email" autocomplete="email" required maxlength="120" placeholder="namn@exempel.se"><button class="btn pri">Bevaka</button></div><p class="note">Ett mejl, bara om den här produkten. Inget nyhetsbrev.</p></form>';
  }
  function notifyOn(p, mail) {
    if (S.watch.indexOf(p.id) < 0) S.watch.push(p.id);
    S.watchSize = S.watchSize || {}; if (pd.size) S.watchSize[p.id] = pd.size;
    if (mail) S.notifyMail = mail;
    pd.ask = false; save(); render();
    var b = $("#pdMain"); if (b) b.focus();
    toast("Vi mejlar dig när " + p.n + (pd.size ? " i " + pd.size : "") + " finns igen");
  }
  ACT.pdNotify = function () {
    var p = prod(pd.id), i = S.watch.indexOf(p.id);
    if (i >= 0) { S.watch.splice(i, 1); save(); render(); toast("Bevakningen är avslutad"); return; }
    var m = (S.acct && S.acct.mail) || (T.brev && T.brev() && T.brev().mail) || S.notifyMail;
    if (m) { notifyOn(p, null); return; }
    pd.ask = true; render(); var f = $("#pdNm"); if (f) f.focus();
  };
  ACT.pdNotifySend = function (f) {
    var m = $("input", f); if (!m.value.trim() || !m.checkValidity()) { m.focus(); toast("Skriv en giltig e-postadress"); return; }
    notifyOn(prod(pd.id), m.value.trim().toLowerCase());
  };
  ACT.pdAdd = function () { var p = prod(pd.id); if (p.sizes && !pd.size) { toast("Välj " + szLbl(p) + " först"); var g = $("#pdSz"); if (g) { g.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); var fk = $("button:not(.out)", g); if (fk) fk.focus({ preventScroll: true }); } return; } if (p.ext) { var v = TS.variant(p, pd.ci, pd.size, who(p), pd.val); if (!v || !v.ok) { toast(v ? "Den här finns inte i lager just nu" : "Den kombinationen finns inte"); return; } } addCart(p.id, pd.ci, pd.size, null, false, 0, pd.val); };
  /* butikens egna foton visas alltid hela. Ytan runt om fylls av fotots egna kanter, utdragna åt sidorna, så att vit bakgrund förblir vit och en miljöbild inte får en ram. */
  function helBild(u) { return '<i class="pg-b" aria-hidden="true" style="--b:url(' + esc(TS.img(u, 80)) + ')"></i>'; }
  function gallery(p, w, c, onPet) {
    var nord = p.id === "nord-sele", skiss = art(p, pd.ci, w, { label: p.n + " i " + c.n + (onPet ? " på " + w.name : "") }), items = [];
    if (nord) items.push(["doris", '<img src="' + IMG + "doris-" + DK[pd.ci] + '-900.webp" alt="">', '<img fetchpriority="high" src="' + IMG + "doris-" + DK[pd.ci] + '.webp" alt="Exempelhunden Doris i ' + esc(p.n) + ", färg " + esc(c.n) + '">' + (w.id !== "ex-doris" ? '<span class="shot-on">Visas på Doris</span>' : "") + '<span class="wm">tufsa</span>']);
    var mo = false;
    if (mo) items.push(["modell", onModel(w, p, pd.ci, { ar: 1, z: 0.8 }), onModel(w, p, pd.ci, { ar: 1, z: 0.98, label: w.name + " i " + p.n + ", " + c.n }) + '<span class="ai-stamp">' + mmStamp(w) + '</span><a class="mm-fix" href="#modell">Byt foto</a>']);
    var own = hasCP(p, pd.ci) && !nord, TT = window.T || {}, mN = w.species === "katt" ? "Sixten" : "Doris", sh = onPet && !nord && TT.aiShot ? TT.aiShot(w.species, p.id, pd.ci) : "", rs = !onPet && p.room && TT.aiShot ? TT.aiShot("rum", p.id, pd.ci) : "";
    /* kundens eget foto med plagget på kommer först */
    var eg = onPet && TT.egenOK && TT.egenOK(p) ? TT.egenBild(p, pd.ci, 1400, function () { if (view.name === "produkt" && pd.id === p.id && modalEl.hidden) { var y = scrollY; render(); scrollTo(0, y); } }) : "";
    if (eg) items.unshift(["egen", '<img src="' + eg + '" alt="" style="object-position:' + TT.egenMitt(p) + '">', '<img src="' + eg + '" alt="' + esc(cur().name) + " i " + esc(p.n) + ", färg " + esc(c.n) + '" style="object-position:' + TT.egenMitt(p) + '"><span class="shot-on">På ' + esc(cur().name) + "</span>"]);
    if (sh) items.push(["pa", '<img src="' + sh + '" alt="" loading="lazy">', '<img fetchpriority="high" src="' + sh + '" alt="' + mN + " i " + esc(p.n) + ", färg " + esc(c.n) + '">' + (w.name !== mN ? '<span class="shot-on">Visas på ' + mN + "</span>" : "") + '<span class="wm">tufsa</span>']);
    items.push(["foto", thumb(p, 0, own ? pd.ci : 0), (p.ext ? helBild(p.imgs[own ? pd.ci : 0] || p.imgs[0]) : "") + '<img ' + (p.ext ? 'class="hel" ' : "") + 'fetchpriority="high" src="' + psrc(p, own ? pd.ci : 0, 1) + '"' + pset(p, own ? pd.ci : 0) + ' alt="' + esc(p.n) + (own && p.col.length > 1 ? ", färg " + esc(c.n) : "") + '">' + (pd.ci && !nord && !own ? '<span class="ai-stamp">Bilden visar färgen ' + esc(p.col[0].n) + "</span>" : "")]);
    /* resten av varans foton från Shopify. Foton som hör till en annan färg visas när kunden väljer den färgen. */
    if (p.ext) { var visas = p.imgs[own ? pd.ci : 0] || p.imgs[0], andra = p.imgs.filter(function (u, i) { return u && i !== pd.ci; }); (p.gallery || []).filter(function (u) { return u !== visas && andra.indexOf(u) < 0; }).slice(0, 9).forEach(function (u, i) { items.push(["g" + i, '<img src="' + TS.img(u, 200) + '" alt="" loading="lazy" decoding="async">', helBild(u) + '<img class="hel" src="' + TS.img(u, 1400) + '" alt="' + esc((p.alt && p.alt[u]) || p.n + ", bild " + (i + 2)) + '">', u]); }); }
    if (rs) items.push(["rum", '<img src="' + rs + '" alt="" loading="lazy">', '<img src="' + rs + '" alt="' + esc(p.n) + " i " + esc(c.n) + ' i ett vardagsrum"><span class="shot-on">I vårt exempelrum</span><span class="wm">tufsa</span>']);
    if (p.col.length > 1 && !nord && !own && !mo && !sh && !c.okand) items.push(["skiss", art(p, pd.ci, w, { noShadow: 1 }), skiss + (onPet ? "" : '<span class="ai-stamp">Ritad färgskiss, ' + esc(c.n) + "</span>") + (onPet ? '<span class="wm">tufsa</span>' : "")]);
    var cu = hasCP(p, pd.ci) ? cut(p, pd.ci) : "";
    if (cu) items.push(["svav", '<img class="cut-th" src="' + cu + '" alt="" loading="lazy">', '<div class="fv"><i class="fv-sun"></i><img class="fv-img" src="' + cu + '" alt="' + esc(p.n) + (p.col.length > 1 ? ", färg " + esc(c.n) : "") + ', frilagd"><i class="fv-sh"></i></div>']);
    var on = items.filter(function (i) { return i[0] === pd.v; })[0] || items[0];
    var tn = p.id.split("").reduce(function (a, ch) { return a + ch.charCodeAt(0); }, 0) % 5;
    /* bilderna i helskärm, i samma ordning som miniatyrerna */
    var foton = { egen: eg, doris: IMG + "doris-" + DK[pd.ci] + ".webp", pa: sh, rum: rs, foto: p.ext ? psrc(p, pd.ci, 1) : IMG + "p-" + p.id + (own && pd.ci ? "-c" + pd.ci : "") + "-1400.webp", svav: cu }, gal = items.filter(function (i) { if (i[3]) foton[i[0]] = TS.img(i[3], 1800); return foton[i[0]]; });
    window.T.galleri = gal.map(function (i) { return { src: foton[i[0]], fri: i[0] === "svav", alt: esc(p.n + (p.col.length > 1 ? ", färg " + esc(c.n) : "")) }; });
    var zi = gal.indexOf(on), zoom = zi >= 0 ? '<button type="button" class="zm-b" data-act="pdZoom" data-i="' + zi + '" data-n="' + esc(p.n) + '" aria-label="Förstora bilden"><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/></svg></span></button>' : "";
    return '<div class="pdp-gal t' + tn + '"><i class="pg-disc" aria-hidden="true"></i>' + STK + '<div class="stage pdp-stage lift popin' + (on[0] === "doris" ? " wide real" : on[0] === "pa" || on[0] === "egen" ? " real shot " + w.species : on[0] === "rum" ? " real shot rum" : on[0] === "modell" ? " mmstage" : on[0] === "svav" ? " fvs" : "") + '" data-tilt="4" style="--c:' + c.hex + '">' + on[2] + zoom + "</div>" + (items.length > 1 ? '<div class="thumbs" role="group" aria-label="Bilder">' + items.map(function (i) { return '<button style="--c:' + c.hex + '" data-act="pdView" data-v="' + i[0] + '" aria-pressed="' + (i === on) + '" aria-label="' + ({ egen: "På " + esc(cur().name), doris: "På Doris", pa: "På " + mN, rum: "I ett rum", modell: "På " + esc(w.name) + "s foto", foto: "Produktbild", svav: "Frilagd, svävande", skiss: onPet ? "På " + esc(w.name) : "Färgskiss" }[i[0]] || "Bild " + (+i[0].slice(1) + 2)) + '">' + i[1] + "</button>"; }).join("") + "</div>" : "") + "</div>";
  }
  function T0() { return window.T || {}; }
  V.produkt = function (id) {
    var p = prod(id), w = who(p), f = fit(p, w), c0 = cur();
    if (S.seen[0] !== id) { S.seen = [id].concat(S.seen.filter(function (x) { return x !== id; })).slice(0, 12); save(); }
    if (pd.id !== id) pd = { id: id, ci: preCol && preCol.id === id ? preCol.ci : ledigCi(p, f.size || (p.sizes && p.sizes.length === 1 ? p.sizes[0] : null)), size: f.size || (p.sizes && p.sizes.length === 1 ? p.sizes[0] : null), like: false, v: "first" };
    /* byter kunden husdjur, eller ändrar måtten, gäller den nya storleken */
    var pk = w.id + "|" + (f.size || ""); if (pd.pk && pd.pk !== pk) { pd.size = f.size || (p.sizes && p.sizes.length === 1 ? p.sizes[0] : null); pd.val = null; } pd.pk = pk; pd.sig = varSig(p);
    preCol = null;
    var c = p.col[pd.ci], fav = S.fav.indexOf(id) >= 0, onPet = p.wear && p.kind !== "bricka";
    var tKey = p.sz === "chest" && w.species === "katt" ? "catchest" : p.sz, tab = p.sz ? D.SIZES[tKey] : null;
    var unit = /chest/.test(p.sz || "") ? "Bröstomfång" : /neck/.test(p.sz || "") ? "Halsomfång" : /back/.test(p.sz || "") ? "Rygglängd" : "Vikt", u2 = /weight/.test(p.sz || "") ? "kg" : "cm";
    var sim = D.P.filter(function (q) { return q.id !== id && (q.cat === p.cat || (q.a === p.a && q.t.some(function (t) { return p.t.indexOf(t) >= 0; }))); })
      .map(function (q, i) { return [fit(q, who(q)).warn || (p.a !== "alla" && q.a !== "alla" && q.a !== p.a) ? 2 : q.cat === p.cat ? 0 : 1, i, q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }).slice(0, 8);
    var simH = sim.filter(function (q) { return q.cat === p.cat; }).length > 2 ? "Liknande produkter." : "Det här passar också.";
    var revs = D.REV.filter(function (r) { return !pd.like || Math.abs(A.BREEDS[r[2]].w - w.weight) < 9; });
    var can = window.T.hemma && window.T.hemma.can(id);
    var brk = p.kind === "bricka" && !isEx() && !live() && T.egetFoto && T.egetFoto();
    var tool = brk ? '<a class="btn sun wide ai-cta" href="#provrummet" data-act="aiTry" data-id="' + id + '" data-ci="' + pd.ci + '"><span class="ai-spark" aria-hidden="true"></span>Se den på ' + esc(w.name) + "</a>" : onPet && wearable(p) && p.kind !== "koppel" && (!live() || cut(p, 0) || (T.aiLive && T.aiLive())) ? '<a class="btn sun wide ai-cta" href="#provrummet" data-act="aiTry" data-id="' + id + '" data-ci="' + pd.ci + '"><span class="ai-spark" aria-hidden="true"></span>' + (isEx() ? "Prova på ditt husdjur" : f.annan ? "Prova i Provrummet" : "Prova på " + esc(w.name)) + "</a>"
      : can ? '<a class="btn sun wide ai-cta" href="#provrummet/rummet" data-act="homeThis" data-id="' + id + '" data-ci="' + pd.ci + '" data-sz="' + esc(pd.size || "") + '"><span class="ai-spark" aria-hidden="true"></span>Se den i ditt rum</a>'
      : "";
    var matk = T.foderKort ? T.foderKort(p, w, f, pd.size, pdPris(p)) : "";
    return '<div class="wrap"><nav class="note" style="padding-top:18px" aria-label="Brödsmulor"><a href="#butik">Butik</a> / <a href="#butik/' + p.cat + '">' + esc((D.CATS.filter(function (k) { return k.id === p.cat; })[0] || { n: "Övrigt" }).n) + '</a></nav><div class="pdp">' + gallery(p, w, c, onPet) +
      '<div class="pdp-info"><div class="stack" style="gap:10px"><span class="eyebrow">' + (p.marke ? '<b class="pd-mk">' + esc(p.marke) + "</b> · " : "") + (p.artOkand ? esc((cats().filter(function (k) { return k.id === p.cat; })[0] || {}).n || "Tufsa") : p.a === "alla" ? "Hund och katt" : p.a === "hund" ? "Hund" : "Katt") + "</span><h1 style=\"font-size:clamp(30px,4vw,46px)\">" + esc(p.n) + '</h1><p class="price">' + (T.prisHtml ? T.prisHtml(p, pdPris(p), pd.size) : kr(p.pr)) + "</p>" + jfrRad(p, w) + rating(p) + (f.warn ? '<span class="pill warn">' + esc(f.warn) + "</span>" : '<span class="pill ' + (f.no || f.none ? "no" : "ok") + '">' + esc(f.msg) + "</span>") + "</div>" + (p.d ? "<p>" + esc(p.d) + "</p>" : "") + matk +
      (p.col.length > 1 ? '<div class="stack" style="gap:8px"><b>Färg: ' + esc(c.n) + '</b><div class="dots">' + p.col.map(function (k, i) { var vf = p.ext ? TS.variant(p, i, pd.size, w, pd.val) : null, ute = p.ext && !(vf && vf.ok); return '<button class="dot' + (k.okand ? " txt" : "") + (ute ? " out" : "") + '" style="--c:' + k.hex + '" data-act="pdCol" data-i="' + i + '" aria-pressed="' + (i === pd.ci) + '" aria-label="' + esc(k.n) + (ute ? ", slut just nu" : "") + '">' + (k.okand ? esc(k.n) : "") + "</button>"; }).join("") + "</div></div>" : "") + (T0().synTips ? T0().synTips(p, pd.ci, w) : "") +
      (p.sizes && p.sizes.length > 1 ? '<div class="stack" style="gap:8px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b id="pdSzN">' + esc(stor1(szLbl(p))) + "</b>" + (p.sz || (p.wear && passform(p)) ? '<a class="linkbtn note" href="#storleksguiden">Osäker? Öppna Storleksguiden</a>' : "") + '</div><div class="chips" id="pdSz" role="group" aria-labelledby="pdSzN">' + p.sizes.map(function (s) { var v = p.ext ? TS.variant(p, pd.ci, s, w, pd.val) : null, out = p.ext && !(v && v.ok); return '<button class="chip' + (out ? " out" : "") + '" data-act="pdSize" data-s="' + esc(s) + '" aria-pressed="' + (pd.size === s) + '">' + esc(s) + (out ? " <small>" + (v ? "slut just nu" : "finns inte") + "</small>" : f.size === s ? " <small>rekommenderad för " + esc(w.name) + "</small>" : "") + "</button>"; }).join("") + "</div>" + (f.annan ? '<p class="note">Har du en ' + p.a + ' också? <a href="#djurpasset" data-act="petAdd">Skapa ett Djurpass</a>, så räknar vi ut storleken.</p>' : "") + "</div>" : "") + valRader(p, w) +
      '<div class="stack" style="gap:10px"><div style="display:flex;gap:10px">' + buyBtn(p, w) + '<button class="fav" style="position:static;border:1.5px solid var(--line);width:48px;height:48px" data-act="fav" data-id="' + id + '" aria-pressed="' + fav + '" aria-label="Spara i önskelistan">' + HEART + '</button><button class="fav pd-dela" data-act="pdDela" data-id="' + id + '" aria-label="Dela ' + esc(p.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.5 12 3.5l4 4M6 11.5v7a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-7"/></svg></button></div>' + notifyForm(p, w) + flock(p) + tool + '<a class="askus" href="#nosa" data-act="nosaOpen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H10l-5 4z"/></svg><span>' + (/^(godis|foder)$/.test(p.cat) ? "Undrar du något om innehållet?" : p.sizes || p.dim ? "Osäker på storlek eller material?" : "Undrar du något om produkten?") + ' <b>Fråga Nosa</b>, som svarar direkt.</span></a></div>' +
      '<dl class="kv"><dt>Leverans</dt><dd>' + (p.studio ? "Tillverkas efter beställning inom EU. Framme <b>" + eta(5, 8) + "</b>." : "Framme <b>" + eta(levOf(p)[0], levOf(p)[1]) + "</b> om du beställer " + cutoff() + ". Skickas från " + esc(LV.fran || "lager i EU") + ".") + julNote(p) + "</dd><dt>" + (/^(godis|foder)$/.test(p.cat) || p.sam ? "Innehåll" : "Material") + "</dt><dd>" + (p.ext && p.m === "Se beskrivningen" ? (p.sam ? "Hela listan står längre ner" : "Står i beskrivningen") : esc(p.m)) + "</dd>" + (p.dim ? "<dt>Mått</dt><dd>" + Object.keys(p.dim).map(function (k) { var d = p.dim[k]; return esc(k) + ": " + d[0] + " × " + d[1] + " × " + d[2] + " cm <span style=\"white-space:nowrap\">(b × h × d)</span>"; }).join("<br>") + "</dd>" : "") + "<dt>Byte</dt><dd>" + (p.studio ? "Personliga produkter kan inte ångras, men vi gör om dem om något blivit fel." : passform(p) ? "Fritt storleksbyte första gången." : FORP[p.kind] ? "30 dagars öppet köp på obruten förpackning." : "30 dagars öppet köp.") + '</dd><dt>Fel på varan</dt><dd>Du har tre års <a href="#villkor/tvist" data-act="rekl" aria-haspopup="dialog">reklamationsrätt</a>.</dd></dl>' +
      '<div class="faq">' + besk(p) + foderInfo(p) + (tab ? "<details><summary>Storlekstabell</summary><div class=\"tscroll\"><table class=\"t\" style=\"margin-top:10px\"><thead><tr><th>Storlek</th><th>" + unit + "</th></tr></thead><tbody>" + p.sizes.map(function (s) { return '<tr class="' + (f.size === s ? "me" : "") + '"><td>' + esc(s) + (f.size === s ? " · " + esc(w.name) : "") + "</td><td>" + String(tab[s][0] + "–" + tab[s][1]).replace(/\./g, ",") + " " + u2 + "</td></tr>"; }).join("") + "</tbody></table></div></details>" : "") + "<details><summary>Ursprung, material och återvinning</summary>" + origin(p) + "</details><details><summary>Produktsäkerhet</summary><p>" + esc(p.varn || WARN[p.cat] || "Använd produkten som den är avsedd och kontrollera den regelbundet.") + '</p><p>' + safety(p) + "</p></details></div></div>" + (T.skala ? T.skala(p, f.annan ? c0 : w, pd.size, pd.ci, f) : "") + "</div>" +
      (onPet && !p.ext ? '<section class="block"><div class="head"><div><span class="eyebrow">Omdömen med kundernas egna husdjur</span><h2>Så sitter den på andra.</h2><p class="note">Exempelomdömen i visningsversionen. I butiken visas bara verifierade köp.</p></div>' + (f.annan ? "" : '<button class="chip" data-act="pdLike" aria-pressed="' + pd.like + '">Hundar som liknar ' + esc(petFor("hund").name) + "</button>") + '</div><div class="rev">' + (revs.length ? revs.map(function (r, i) { return '<article class="t' + (i % 5) + '"><span class="av">' + A.dog({ breed: r[2], wear: { kind: p.kind, color: c.hex } }, { noShadow: 1 }) + "</span><div><b>" + r[1] + '</b> <span class="note">· ' + A.BREEDS[r[2]].n + ", " + String(A.BREEDS[r[2]].w).replace(".", ",") + " kg</span><p>" + r[0] + "</p></div></article>"; }).join("") : '<p class="note">Inga exempelomdömen från liknande hundar.</p>') + "</div></section>" : "") +
      '<div class="trustband tick pd-tick"><div class="tick-in">' + TRUST + TRUST.replace('<ul class="trust"', '<ul class="trust" aria-hidden="true"') + "</div></div>" +
      (sim.length ? '<section class="block' + (onPet ? " tight" : "") + '"><div class="head"><div><span class="eyebrow">Mer som passar</span><h2>' + simH + '</h2></div><a class="btn ghost" href="#butik">Hela butiken</a></div></section></div><div class="shelf pd-shelf rv" data-drag>' + sim.map(pop).join("") + "</div>" : "</div>") + seenShelf(id) + '<div class="block tight"></div><div class="buybar" id="buybar" hidden><span class="bb-th">' + thumb(p, 0, pd.ci) + '</span><div><b>' + esc(p.n) + "</b><span>" + (p.fr && !pdPris(p) ? pris(p) : kr(pdPris(p) || p.pr)) + (p.col.length > 1 ? " · " + esc(c.n) : "") + (pd.size && pd.size !== "En storlek" ? " · " + esc(pd.size) : "") + '</span></div><button class="btn pri sm" data-act="pdAdd"' + (soldOut(p, w) ? " disabled>Slut i lager" : ">" + (p.studio ? "Gör den personlig" : "Lägg i varukorgen")) + "</button></div>";
  };

  /* hela beskrivningen från Shopify, med rubriker och punkter */
  function besk(p) {
    if (!p.dl || !p.dl.length) return ""; var ut = "", lista = false;
    p.dl.forEach(function (x) { if (x[0] === "li") { ut += (lista ? "" : "<ul>") + "<li>" + esc(x[1]) + "</li>"; lista = true; return; } if (lista) { ut += "</ul>"; lista = false; } ut += x[0] === "h" ? "<h3>" + esc(x[1]) + "</h3>" : "<p>" + esc(x[1]) + "</p>"; });
    return '<details class="besk"' + (ut.length < 1800 ? " open" : "") + "><summary>Om produkten</summary>" + ut + (lista ? "</ul>" : "") + "</details>";
  }
  function rader(s) { return String(s).split(/\n+/).filter(function (x) { return x.trim(); }).map(function (x) { return "<p>" + esc(x.trim()) + "</p>"; }).join(""); }
  function foderInfo(p) {
    if (!p.sam && !p.analys && !p.rad) return "";
    return '<details class="besk" open><summary>Innehåll och foderråd</summary>' + (p.sam ? "<h3>Sammansättning</h3>" + rader(p.sam) : "") + (p.analys ? "<h3>Analytiska beståndsdelar</h3>" + rader(p.analys) : "") + (p.kcal ? "<h3>Energi</h3><p>" + String(p.kcal).replace(".", ",") + " kcal per 100 g</p>" : "") + (p.rad ? "<h3>Foderråd</h3>" + rader(p.rad) : "") + "</details>";
  }
  function jfrRad(p, w) { var v = p.ext && (!p.fr || pd.size || !p.sizes) ? variantOf({ id: p.id, ci: pd.ci, size: pd.size, val: pd.val }) : null, j = jfr(p, pd.size, v); return j ? '<p class="note pd-jfr">Jämförpris ' + j + "</p>" : ""; }

  AFTER.produkt = function () {
    var m = $("#pdMain"), bar = $("#buybar"); if (!m || !bar) return;
    function chk() { bar.hidden = m.getBoundingClientRect().bottom > 60; }
    addEventListener("scroll", chk, { passive: true }); cleanups.push(function () { removeEventListener("scroll", chk); }); requestAnimationFrame(chk);
  };

  /* ---------- KASSA ---------- */
  var pay = "swish", del = "ombud", guest = false, ko = {};
  var DEL = [["ombud", "Ombud eller paketbox", 0, LEV[0], LEV[1]], ["hem", "Hem till dörren, kvällstid", 39, LEV[0], Math.max(LEV[0], LEV[1] - 1)], ["express", "Express, nästa vardag", 89, 1, 1]];
  /* leveranssätten för just den här varukorgen: den långsammaste varan bestämmer, och express finns bara för lagervaror */
  function dels() { var l = korgLev(), snabb = l[1] <= LEV[1]; return DEL.filter(function (d) { return d[0] !== "express" || (snabb && express()); }).map(function (d) { return d[0] === "express" ? d : [d[0], d[1], d[2], l[0], l[1]]; }); }
  function delOf() { var l = dels(); return l.filter(function (d) { return d[0] === del; })[0] || l[0]; }
  function shipFor() { return giftOnly() ? 0 : (varuTot() >= FREE ? 0 : SHIP) + delOf()[2]; }
  function kv(id, def) { return esc(ko[id] !== undefined ? ko[id] : def || ""); }
  ON.ko = function (el) { ko[el.id] = el.type === "checkbox" ? el.checked : el.value; if (el.id === "kGift") render(); };
  ON.koPost = function (el) { var n = el.value.replace(/\D/g, ""); if (n.length === 5) el.value = n.slice(0, 3) + " " + n.slice(3); ON.ko(el); };
  ACT.pay = function (el) { pay = el.dataset.v; render(); };
  ACT.del = function (el) { del = el.dataset.v; render(); };
  ACT.koGuest = function () { guest = true; render(); var f = $("#kNamn"); if (f) f.focus(); };
  ACT.koLogin = function () { T.acct.login(function () { ko = {}; render(); }, "Logga in, så fylls uppgifterna i."); };
  ACT.order = function (f) {
    if (!S.cart.length) return; /* dubbelklick ska inte ge två ordrar */
    var t = cartTotal(), ship = shipFor(t), g = $("#kGift"), sv = $("#kSpara");
    if (S.acct && sv && sv.checked) S.addr = { adr: $("#kAdr").value.slice(0, 80), post: $("#kPost").value.slice(0, 10), ort: $("#kOrt").value.slice(0, 40), tel: $("#kTel") ? $("#kTel").value.slice(0, 20) : "" };
    if (!S.acct) { S.mail = $("#kMail").value; window.T.gastNamn = $("#kNamn").value.trim().split(/\s+/)[0].slice(0, 40); }
    var poang = Math.round(varuTot() / 10); S.points += poang; /* presentkort ger poäng först när de används */
    var o = { p: poang, nr: "TU-" + String(Date.now()).slice(-6), at: Date.now(), total: t + ship, del: giftOnly() ? "mejl" : delOf()[0], lev: giftOnly() ? null : [delOf()[3], delOf()[4]], items: JSON.parse(JSON.stringify(S.cart)) };
    if (g && g.checked) o.gift = ($("#kMsg").value || "").slice(0, 200) || "Present";
    S.orders.unshift(o); S.orders = S.orders.slice(0, 5); S.cart = []; ko = {}; save(); go("tack");
  };
  /* Med en Shopify-butik inkopplad: varukorgen går till Shopifys säkra kassa. */
  function shopKassa() {
    var t = cartTotal(), gifts = !TS.gift && S.cart.some(function (i) { return i.id === "presentkort"; }), slut = S.cart.filter(function (i) { return prod(i.id) && i.id !== "presentkort" && !buyable(i); }).length;
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kassa</span><h1>Nästan klart.</h1><p class="lead">Du betalar i ' + esc(TS.name ? gen(TS.name) : "butikens") + ' säkra kassa. Där väljer du leverans och betalsätt. Vi levererar till adresser i Sverige.</p>' + (TS.test ? '<p class="ex-note">Testbutik från Shopify: kassan är på låtsas, ingen betalning görs.</p>' : "") + '</header><div class="two even"><div class="panel stack ko-sum"><h3>Din order</h3>' + S.cart.map(function (i) { var p = prod(i.id); if (!p) return ""; var x = p.ext ? TS.extra(p, i.ci, i.size, who(p)) : ""; return '<div class="ko-row"><span class="th">' + thumbI(p, i) + '</span><span>' + i.qty + " × " + esc(p.n) + '<br><span class="note">' + esc([radTxt(p, i), i.val ? "" : x].filter(Boolean).join(" · ")) + "</span></span><b>" + (buyable(i) ? kr(price(i) * i.qty) : "Slut i lager") + "</b></div>"; }).join("") + '<hr style="border:0;border-top:1px solid var(--line);width:100%"><div style="display:flex;justify-content:space-between"><span>Summa varor</span><b class="price">' + kr(t) + '</b></div><p class="note">' + (giftOnly() ? "Presentkortet kommer via e-post, utan frakt." : t - S.cart.reduce(function (a, i) { return a + (i.id === "presentkort" && buyable(i) ? i.amt * i.qty : 0); }, 0) >= FREE ? "Du har fri frakt till ombud." : "Frakt från " + kr(SHIP) + ". Fri frakt över " + kr(FREE) + ".") + '</p></div><div class="stack ko-go">' + (gifts ? '<p class="note">Presentkort säljs inte i butiken än och följer inte med till kassan.</p>' : "") + (slut ? '<p class="ex-note"><span><b>' + (slut === 1 ? "En vara är slut" : slut + " varor är slut") + " i lager.</b> " + (slut === 1 ? "Den" : "De") + ' följer inte med till kassan.</span><button class="btn sm ghost" data-act="cartDrop">Ta bort ' + (slut === 1 ? "den" : "dem") + "</button></p>" : "") + '<button class="btn pri wide" data-act="shopPay" id="shopPay"' + (t ? "" : " disabled") + '>Gå till betalningen · ' + kr(t) + '</button><p class="note">Genom att gå vidare godkänner du <a href="#villkor">villkoren</a>. Du har 14 dagars <a href="#villkor/anger">ångerrätt</a> och tre års <a href="#villkor/tvist" data-act="rekl" aria-haspopup="dialog">reklamationsrätt</a>.</p><div class="panel stack tint-sage"><h3>Tryggt att handla</h3><ul class="ticks"><li>Fel storlek? Första bytet är gratis.</li><li>30 dagars öppet köp på oanvända varor.</li><li>Orderbekräftelsen kommer via e-post, med en länk som visar var paketet är.</li></ul></div></div></div><div class="block tight"></div></div>';
  }
  ACT.cartDrop = function () { S.cart = S.cart.filter(buyable); save(); chrome(); render(); toast("Varukorgen är uppdaterad"); };
  var kortUrl = "", kortId = "";
  ACT.shopFort = function () { if (kortUrl) tillKassan(kortUrl, kortId); };
  var betNr = 0;
  function varId(i) { if (i.id === "presentkort") { var g = TS.gift && TS.gift.variants.filter(function (v) { return v.pr === i.amt; })[0]; return g && g.id; } var v = variantOf(i); return v && v.id; }
  /* varukorgens id sparas, så att den kan tömmas när köpet är betalt */
  function tillKassan(url, id) { S.kassa = { id: id, at: Date.now(), rader: JSON.parse(JSON.stringify(S.cart)) }; save(); location.assign(url); }
  function betaldKoll() {
    var k = S.kassa; if (!k || !shopOn() || !TS.betald || TS.down) return;
    TS.betald(k.id).then(function (ja) {
      if (!ja || !S.kassa || S.kassa.id !== k.id) return;
      k.rader.forEach(function (r) { var nyck = function (i) { return JSON.stringify([i.id, i.ci, i.size || null, i.note || null, i.amt || 0, i.val || 0, i.gk || 0]); }, i = S.cart.filter(function (x) { return nyck(x) === nyck(r); })[0]; if (i) i.qty -= r.qty; });
      S.cart = S.cart.filter(function (i) { return i.qty > 0; }); S.kassa = null; save(); chrome(); if (!drawer.hidden) drawCart();
      if (view.name === "kassa") go("tack"); toast("Tack för ditt köp. Orderbekräftelsen kommer via e-post.");
    });
  }
  addEventListener("pageshow", function (e) { if (e.persisted && shopOn()) { if (view.name === "kassa") render(); betaldKoll(); } });
  function kassaFel(e) { return e.tid ? "Kassan svarar inte just nu. Prova igen om en stund." : e.nat ? "Ingen kontakt med butiken. Kontrollera nätet och prova igen." : "Kassan gick inte att öppna. Prova igen, eller mejla " + ((window.TUFSA_FIRMA || {}).epost || "support@tufs.se") + "."; }
  ACT.shopPay = function (el) {
    var nr = ++betNr; el.disabled = true; el.textContent = "Öppnar kassan…";
    TS.checkout(S.cart.filter(function (i) { return prod(i.id); }).map(function (i) { return { p: i.id === "presentkort" ? TS.gift : prod(i.id).ext ? prod(i.id) : null, amt: i.amt, id: i.id, ci: i.ci, size: i.size, val: i.val, qty: i.qty, note: i.note, gk: i.gk }; }), cur()).then(function (r) {
      if (nr !== betNr || view.name !== "kassa") return; /* kunden har gått vidare: dra inte tillbaka den till kassan */
      if (!r.kort || !r.kort.length) { tillKassan(r.url, r.id); return; }
      /* lagret räcker inte till allt: rätta varukorgen och låt kunden bestämma */
      kortUrl = r.url; kortId = r.id; r.kort.forEach(function (k) { var kvar = k.fick; S.cart.forEach(function (i) { if (varId(i) !== k.id) return; i.qty = Math.min(i.qty, kvar); kvar -= i.qty; }); }); S.cart = S.cart.filter(function (i) { return i.qty > 0; }); save(); chrome(); render();
      T.modal('<h2>Lagret räcker inte till allt.</h2><ul class="lager-l">' + r.kort.map(function (k) { return "<li>" + (k.fick ? "Vi har bara " + k.fick + " av " + esc(k.n) + ", inte " + k.vill + "." : esc(k.n) + " tog precis slut.") + "</li>"; }).join("") + "</ul><p>Varukorgen är ändrad efter det som finns.</p><div class=\"acts\">" + (S.cart.length ? '<button class="btn pri" data-act="shopFort">Fortsätt till kassan</button>' : "") + '<button class="btn ghost" data-act="close">Tillbaka till varukorgen</button></div>');
    }).catch(function (e) {
      if (nr !== betNr || view.name !== "kassa") return; el.disabled = false; el.textContent = "Försök igen";
      /* en vara har tagits bort i butiken sedan sidan öppnades: hämta om sortimentet, så rättas varukorgen */
      if (e.vara) { var n0 = S.cart.length; el.disabled = true; el.textContent = "Uppdaterar varukorgen…"; TS.uppdatera().then(function (ok) { if (view.name === "kassa") render(); if (!ok || S.cart.length === n0) toast(kassaFel(e)); }); return; }
      toast(kassaFel(e));
    });
  };
  function koRad(i) { var p = prod(i.id); return '<div class="ko-row"><span class="th">' + thumbI(p, i) + '</span><span>' + i.qty + " × " + esc(p.n) + '<br><span class="note">' + esc(radTxt(p, i)) + "</span></span><b>" + kr(price(i) * i.qty) + "</b></div>"; }
  V.kassa = function () {
    if (shopOn() && S.cart.length) return shopKassa();
    if (!S.cart.length) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Varukorg</span><h1>Varukorgen är tom.</h1><p class="lead">Här är några saker som passar ' + esc(cur().name) + ', med rätt storlek redan vald.</p></header>' + emptyCart(false) + '<div class="block tight"></div></div>';
    var t = cartTotal(), ship = shipFor(t), sized = S.cart.some(function (i) { return i.size && passform(prod(i.id)); }), a = S.acct, ad = S.addr || {}, go1 = giftOnly(), d = delOf();
    var who = a ? '<div class="ko-who"><span class="pp-i">' + esc((a.name || "K").charAt(0).toUpperCase()) + "</span><span><b>Inloggad som " + esc(a.name) + "</b><small>Ordern sparas på ditt konto.</small></span></div>"
      : guest ? "" : '<div class="ex-note ko-in"><span><b>Har du ett konto?</b> Logga in, så fylls namn och adress i och ordern sparas på kontot.</span><span class="acts"><button type="button" class="btn sm pri" data-act="koLogin">Logga in</button><button type="button" class="btn sm ghost" data-act="koGuest">Fortsätt som gäst</button></span></div>';
    var gift = ko.kGift;
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kassa</span><h1>Nästan klart.</h1><p class="ex-note">Visningsversion: ingen betalning görs och inga uppgifter skickas.</p></header><div class="two"><form class="stack" data-act="order"><details class="ko-mini"><summary><span class="ko-tn">' + S.cart.slice(0, 3).map(function (i) { return '<span class="th">' + thumbI(prod(i.id), i) + "</span>"; }).join("") + "</span><span><b>Din order</b><small>" + (function (n) { return n === 1 ? "1 vara" : n + " varor"; })(S.cart.reduce(function (n, i) { return n + i.qty; }, 0)) + "</small></span><b>" + kr(t + ship) + "</b></summary>" + S.cart.map(koRad).join("") + '<a class="linkbtn" href="#butik" data-act="cart">Ändra i varukorgen</a></details>' + who +
      '<div class="panel stack"><h3>' + (go1 ? "Dina uppgifter" : "Leverans") + '</h3><div class="row"><label class="f" for="kNamn">Namn<input class="field" id="kNamn" data-on="ko" autocomplete="name" required value="' + kv("kNamn", a ? a.name : "") + '"></label><label class="f" for="kMail">E-post<input class="field" id="kMail" data-on="ko" type="email" autocomplete="email" required value="' + kv("kMail", a ? a.mail : S.mail) + '"></label></div>' +
      (go1 ? '<p class="note">Presentkortet skickas via e-post direkt efter köpet. Ingen frakt.</p>' :
      '<p class="note">Vi levererar till adresser i Sverige.</p><label class="f" for="kAdr">Gatuadress<input class="field" id="kAdr" data-on="ko" autocomplete="street-address" required value="' + kv("kAdr", ad.adr) + '"></label><div class="row"><label class="f" for="kPost">Postnummer<input class="field" id="kPost" data-on="ko" inputmode="numeric" autocomplete="postal-code" required maxlength="9" pattern="\\s*(SE?-?\\s?)?[1-9][0-9]{2}\\s?[0-9]{2}\\s*" data-ch="koPost" data-msg="Skriv ett svenskt postnummer med fem siffror. Vi levererar bara inom Sverige." value="' + kv("kPost", ad.post) + '"></label><label class="f" for="kOrt">Ort<input class="field" id="kOrt" data-on="ko" autocomplete="address-level2" required value="' + kv("kOrt", ad.ort) + '"></label></div><label class="f" for="kTel">Mobilnummer<input class="field" id="kTel" data-on="ko" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" aria-describedby="kTelN" value="' + kv("kTel", ad.tel) + '"><small class="note" id="kTelN">Så att du får ett sms när paketet är framme.</small></label>' + (a ? '<label class="check"><input type="checkbox" id="kSpara" data-ch="ko"' + (ko.kSpara === false ? "" : " checked") + "> Spara adressen på mitt konto till nästa gång</label>" : "") +
      '<div class="stack" style="gap:8px"><b>Leveranssätt</b><div class="delopts" role="radiogroup" aria-label="Leveranssätt">' + dels().map(function (x) { var c2 = (varuTot() >= FREE ? 0 : SHIP) + x[2]; return '<button type="button" role="radio" class="delopt" data-act="del" data-v="' + x[0] + '" aria-checked="' + (d[0] === x[0]) + '"><span><b>' + x[1] + "</b><small>Framme " + eta(x[3], x[4]) + "</small></span><b>" + (c2 ? kr(c2) : "Fri frakt") + "</b></button>"; }).join("") + '</div><p class="note">' + (varuTot() >= FREE ? "Fri frakt till ombud, eftersom varorna kostar minst " + FREE + " kr." : "Fri frakt till ombud över " + FREE + " kr.") + (S.cart.some(function (i) { return prod(i.id).studio; }) ? " Personliga produkter tar 5–8 vardagar. Allt skickas tillsammans när de är klara." : "") + "</p></div>" +
      '<label class="check"><input type="checkbox" id="kGift" data-ch="ko"' + (gift ? " checked" : "") + '> Det här är en present</label>' + (gift ? '<label class="f" for="kMsg">Hälsning på kortet i paketet<textarea class="field" id="kMsg" data-on="ko" rows="2" maxlength="200" placeholder="Grattis på födelsedagen, Doris!">' + kv("kMsg") + '</textarea></label><p class="note">Vi slår in paketet och skickar ingen prislapp. Det kostar inget.</p>' : "")) +
      '</div><div class="panel stack"><h3>Betalning</h3><div class="chips" role="group" aria-label="Betalsätt">' + [["swish", "Swish"], ["klarna", "Klarna"], ["kort", "Kort"]].map(function (k) { return '<button type="button" class="chip" data-act="pay" data-v="' + k[0] + '" aria-pressed="' + (pay === k[0]) + '">' + k[1] + "</button>"; }).join("") + '</div><p class="note">' + { swish: "Du godkänner köpet i Swish-appen.", klarna: "Betala direkt, om 30 dagar eller dela upp hos Klarna.", kort: "Visa, Mastercard och American Express. Kortuppgifterna hanteras av betalväxeln." }[pay] + '</p></div><button class="btn pri">Slutför köpet · ' + kr(t + ship) + '</button><p class="note">Genom att slutföra köpet godkänner du <a href="#villkor">villkoren</a>. Du har 14 dagars <a href="#villkor/anger">ångerrätt</a> och tre års <a href="#villkor/tvist" data-act="rekl" aria-haspopup="dialog">reklamationsrätt</a>.</p></form><div class="panel stack ko-sum"><h3>Din order</h3>' + S.cart.map(koRad).join("") + '<hr style="border:0;border-top:1px solid var(--line);width:100%"><div style="display:flex;justify-content:space-between"><span>' + (go1 ? "Frakt" : esc(d[1])) + "</span><span>" + (ship ? kr(ship) : "Fri frakt") + '</span></div><div style="display:flex;justify-content:space-between"><b>Att betala</b><b class="price" style="font-size:24px">' + kr(t + ship) + '</b></div><p class="note">' + (go1 ? "Momsen räknas när presentkortet används." : "Varav moms " + kr((varuTot() + ship) * 0.2) + ".") + (go1 ? "" : " Framme " + eta(d[3], d[4]) + ".") + "</p>" + (sized ? '<p class="pill ok">Fritt storleksbyte ingår</p>' : "") + '' + (go1 || !has("poang") ? "" : '<p class="note">Du tjänar ' + Math.round(varuTot() / 10) + " tufspoäng på köpet.</p>") + '<a class="askus" href="#kundservice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H10l-5 4z"/></svg><span>Frågor om ordern? Mejla <b>support@tufs.se</b>, vi svarar inom ett dygn på vardagar.</span></a></div></div><div class="block tight"></div></div>';
  };
  V.tack = function () {
    if (live()) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Beställning</span><h1>Tack för ditt köp.</h1><p class="lead">Orderbekräftelsen kommer via e-post, och ett nytt mejl med spårning när paketet är på väg.</p><div class="ctas"><a class="btn pri" href="#ordrar">Ordrar och byten</a><a class="btn ghost" href="#butik">Fortsätt handla</a></div></header><div class="block tight"></div></div>';
    if (!S.orders.length) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Beställning</span><h1>Här finns ingen order ännu.</h1><p class="lead">När du har beställt visas bekräftelsen här och under Ordrar och byten.</p><div class="ctas"><a class="btn pri" href="#butik">Till butiken</a><a class="btn ghost" href="#ordrar">Ordrar och byten</a></div></header><div class="block tight"></div></div>';
    var c = cur(), o = S.orders[0], rows = "", od = (o && DEL.filter(function (x) { return x[0] === o.del; })[0]) || DEL[0];
    if (o) rows = '<div class="panel stack tk-order"><div class="tk-h"><h2>Din order</h2><span class="note">Ordernummer <b>' + esc(o.nr) + "</b></span></div>" + o.items.map(function (i) { var p = prod(i.id); if (!p) return ""; return '<div class="ci"><div class="th">' + thumbI(p, i) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + esc([radTxt(p, i), i.qty > 1 ? i.qty + " st" : ""].filter(Boolean).join(" · ")) + "</p></div><b>" + kr(price(i) * i.qty) + "</b></div>"; }).join("") +
      '<div class="tk-sum"><span>Summa med frakt</span><b class="price">' + kr(o.total) + '</b></div><p class="note">' + (o.del === "mejl" ? "Presentkortet skickas via e-post." : "Beräknas vara framme <b>" + (o.lev ? eta(o.lev[0], o.lev[1], o.at) : eta(od[3], od[4], o.at)) + "</b>." + (o.items.some(function (i) { return i.size && passform(prod(i.id)); }) ? " Första storleksbytet är gratis." : "")) + "</p></div>";
    var next = '<div class="tk-next"><a class="omh-c t0" href="#omsorg" data-act="omGo" data-t="vakt"><b>Gör ett vaktkort</b><span>Mat, rutiner och nödkontakt på ett kort till den som passar ' + esc(c.name) + '.</span><i aria-hidden="true">' + ARROW + '</i></a><a class="omh-c t1" href="#provrummet"><b>Prova nästa plagg</b><span>Se hur det sitter i Provrummet innan du köper.</span><i aria-hidden="true">' + ARROW + '</i></a><a class="omh-c t2" href="#omsorg" data-act="omGo" data-t="pamin"><b>Slå på påminnelser</b><span>Klor, mått och vaccin i din egen kalender.</span><i aria-hidden="true">' + ARROW + "</i></a></div>";
    /* porträtt: fotot skickas som svar på orderbekräftelsen */
    var por = o && o.items.some(function (i) { return /^portratt-/.test(i.id); }) ? '<div class="panel stack tint-sun tk-foto"><h2 class="h3">Skicka fotot till porträttet</h2><p>Svara på orderbekräftelsen med ett foto där hela ansiktet syns i bra ljus. Du får tre förslag via mejl och väljer ett innan vi trycker.</p></div>' : "";
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Visningsversion</span><h1>Tack. Så här ser bekräftelsen ut.</h1><p class="lead">Inget köp gjordes. I den riktiga butiken får du ett mejl med spårning för varje paket och en länk för storleksbyte.</p>' + (o && has("poang") ? "<p>" + (S.acct ? "Du har nu " + S.points + " tufspoäng på Mitt konto." : 'Köpet ger ' + (o.p || S.points) + ' tufspoäng. <button class="linkbtn" data-act="acctOpen">Skapa ett konto</button>, så sparas de.') + "</p>" : "") + '<div class="ctas"><a class="btn pri" href="#ordrar">Följ ordern</a><a class="btn ghost" href="#butik">Fortsätt handla</a></div></header>' + (rows ? '<div class="tk">' + rows + '<div class="stack">' + por + '<h2 class="tk-t">Medan du väntar</h2>' + next + "</div></div>" : "") + '<div class="block tight"></div></div>';
  };

  /* ---------- ORDRAR OCH STORLEKSBYTE ---------- */
  var EXO = { nr: "TU-EXEMPEL", ex: 1, at: Date.now() - 2.2 * 864e5, total: 528, items: [{ id: "nord-sele", ci: 1, size: "M", qty: 1 }, { id: "lax-godis", ci: 0, size: null, qty: 1 }] }, sw = null;
  var STEPS = ["Beställd", "Packas", "Skickad", "Hos ombudet"];
  function orders() { return live() ? [] : S.orders.length ? S.orders : [EXO]; }
  V.ordrar = function () {
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Ordrar och byten</span><h1>Följ paketet. Byt storlek.</h1><p class="lead">Här ser du var paketet är och byter storlek utan att mejla någon. Första storleksbytet är gratis.</p>' + (S.orders.length ? "" : '<div class="ex-note"><span><b>Det här är en exempelorder.</b> Gör ett provköp i kassan, så dyker din egen order upp här.</span><a class="btn sm pri" href="#butik">Till butiken</a></div>') + "</header>" +
      orders().map(function (o, n) {
        var st = Math.min(3, Math.floor((Date.now() - o.at) / 864e5)), d = new Date(o.at);
        return '<section class="panel stack order"><div class="order-top"><div><span class="eyebrow">Order ' + o.nr + '</span><h2>' + (st === 3 ? "Paketet väntar hos ombudet." : st === 2 ? "Paketet är på väg." : st === 1 ? "Vi packar din order." : "Tack, vi har fått din order.") + '</h2></div><div class="order-r"><p class="note">Beställd ' + d.getDate() + " " + D.MONTHS[d.getMonth()].toLowerCase() + " · " + kr(o.total) + '</p><a class="linkbtn" href="#angra/' + esc(o.nr) + '">Ångra köp</a></div></div><ol class="track">' + STEPS.map(function (t, i) { return '<li class="' + (i < st ? "done" : i === st ? "now" : "") + '"' + (i === st ? ' aria-current="step"' : "") + "><i></i><span>" + t + "</span></li>"; }).join("") + "</ol>" +
          o.items.map(function (it, i) {
            var p = prod(it.id); if (!p) return "";
            var can = it.size && passform(p) && p.sizes.length > 1;
            return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + thumbI(p, it) + "</a><div><b>" + it.qty + " × " + esc(p.n) + '</b><p class="note">' + esc(radTxt(p, it)) + "</p></div><div class=\"acts\">" + (it.ang ? '<span class="pill">Ånger skickad</span>' : it.swap ? '<span class="pill ok">Byte till ' + esc(it.swap) + " registrerat</span>" : can ? '<button class="btn sm ghost" data-act="swapOpen" data-o="' + n + '" data-i="' + i + '">Byt storlek</button>' : '<span class="note">' + (p.studio ? "Gjord för dig. Är något fel gör vi om den." : p.gift ? "Gäller i två år" : "30 dagars öppet köp") + "</span>") + "</div></div>";
          }).join("") + '<p class="note">Visningsversion: spårningen är ett exempel och inget paket skickas.</p></section>';
      }).join("") +
      '<section class="block"><div class="steps"><div><b>Välj ny storlek</b><span class="note">Vi föreslår storleken utifrån måtten i Djurpasset.</span></div><div><b>Lämna paketet hos ombud</b><span class="note">Returetiketten kommer via mejl och kostar inget första gången.</span></div><div><b>Den nya storleken skickas</b><span class="note">Samma dag som returen skannas in hos ombudet.</span></div></div></section></div>';
  };
  var WHY = [["liten", "För liten"], ["stor", "För stor"], ["konstig", "Satt konstigt"]];
  function swapForslag(p, it, f) { var i = p.sizes.indexOf(it.size), z = sw.why === "liten" ? p.sizes[i + 1] : sw.why === "stor" ? p.sizes[i - 1] : f.size; return z && z !== it.size ? z : null; }
  function swapModal() {
    var o = orders()[sw.o], it = o.items[sw.i], p = prod(it.id), w = who(p), f = fit(p, w), z = swapForslag(p, it, f), rad = "";
    if (sw.why === "liten" || sw.why === "stor") rad = z ? "Ta storlek <b>" + esc(z) + "</b>, ett steg " + (sw.why === "liten" ? "större" : "mindre") + "." + (f.size && f.size !== z && (p.sizes.indexOf(f.size) - p.sizes.indexOf(it.size)) * (sw.why === "liten" ? 1 : -1) > 1 ? " Måtten i Djurpasset pekar på <b>" + esc(f.size) + "</b>." : "") : "Du har redan den " + (sw.why === "liten" ? "största" : "minsta") + " storleken. " + '<a href="#angra/' + esc(o.nr) + '">Lämna tillbaka varan</a> i stället, så får du pengarna tillbaka.';
    else if (sw.why) rad = z ? "Måtten i Djurpasset pekar på <b>" + esc(z) + "</b> för " + esc(w.name) + "." : "Storleken stämmer med måtten i Djurpasset. Prova att justera remmarna, eller fråga Nosa om hur den ska sitta.";
    modal('<span class="eyebrow">Storleksbyte · order ' + o.nr + "</span><h2>Byt storlek på " + esc(p.n) + '.</h2><p>Du har storlek <b>' + esc(it.size) + '</b>.</p><div class="stack" style="gap:8px"><b id="swW">Vad var fel?</b><div class="chips" role="group" aria-labelledby="swW">' + WHY.map(function (x) { return '<button class="chip" data-act="swapWhy" data-v="' + x[0] + '" aria-pressed="' + (sw.why === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" + (rad ? '<p class="sw-rad" role="status">' + rad + "</p>" : "") +
      '<div class="stack" style="gap:8px"><b id="swN">Ny storlek</b><div class="chips" role="group" aria-labelledby="swN">' + p.sizes.filter(function (q) { return q !== it.size; }).map(function (q) { return '<button class="chip" data-act="swapSize" data-s="' + esc(q) + '" aria-pressed="' + (sw.size === q) + '">' + esc(q) + (z === q ? " <small>vårt förslag</small>" : "") + "</button>"; }).join("") + '</div></div><button class="btn pri" data-act="swapDo"' + (sw.size ? "" : " disabled") + ">" + (sw.size ? "Byt till " + esc(sw.size) : "Välj en storlek först") + '</button><p class="note">Första bytet är gratis. Returetiketten kommer via mejl.</p>');
    var on = $('[data-act="' + (sw.fok || "swapWhy") + '"][aria-pressed=true]', modalEl) || $('[data-act="swapWhy"]', modalEl); if (on) on.focus();
  }
  ACT.swapOpen = function (el) { var it = orders()[+el.dataset.o].items[+el.dataset.i], p = prod(it.id), rest = p.sizes.filter(function (q) { return q !== it.size; }); sw = { o: +el.dataset.o, i: +el.dataset.i, why: "", size: rest.length === 1 ? rest[0] : null }; swapModal(); };
  ACT.swapWhy = function (el) { var it = orders()[sw.o].items[sw.i], p = prod(it.id); sw.why = el.dataset.v; sw.fok = "swapWhy"; sw.size = swapForslag(p, it, fit(p, who(p))) || (sw.man ? sw.size : null); swapModal(); };
  ACT.swapSize = function (el) { sw.man = 1; sw.size = el.dataset.s; sw.fok = "swapSize"; swapModal(); };
  ACT.swapDo = function () { orders()[sw.o].items[sw.i].swap = sw.size; save(); closeAll(); render(); toast("Storleksbytet till " + sw.size + " är registrerat"); };

  return { manSedan: manSedan, petNamn: petNamn, fokTag: fokTag, fokTill: fokTill, omstart: omstart, betaldKoll: betaldKoll, variantOf: variantOf, varuTot: varuTot, express: express, felVid: function (e, m) { if (!e) { toast(m); return; } felVid(e, m); e.focus({ preventScroll: true }); e.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); }, stdSize: stdSize, FORP: FORP, passform: passform, szLbl: szLbl, radTxt: radTxt, cats: cats, jfr: jfr, mangd: mangd, levOf: levOf, LEVT: LEV[0] === LEV[1] ? String(LEV[0]) : LEV[0] + "–" + LEV[1], fotoStad: fotoStad, kortNamn: kortNamn, FARG: FARG, shopSok: shopSok, tidy: tidy, tidyPet: tidyPet, live: live, lik: lik, exProd: exProd, snart: snart, merLista: merLista, merSe: merSe, thumbI: thumbI, has: has, mailOn: mailOn, mejla: mejla, pris: pris, buyable: buyable, toolList: toolList, inShop: inShop, shopOn: shopOn, model: model, setModel: setModel, onModel: onModel, mmStamp: mmStamp, wearable: wearable, aff: aff, EXM: EXM, STK: STK, eta: eta, cutoff: cutoff, price: price, FREE: FREE, SHIP: SHIP, DEL: DEL, cartTotal: cartTotal, chrome: chrome, reveal: reveal, HEART: HEART, onSave: function (f) { saveHooks.push(f); }, onLeave: function (f) { cleanups.push(f); }, passCard: passCard, PAW: PAW, A: A, D: D, S: S, $: $, $$: $$, esc: esc, kr: kr, V: V, AFTER: AFTER, ACT: ACT, ON: ON, save: save, render: render, go: go, route: route, modal: modal, toast: toast, closeAll: closeAll, pets: pets, cur: cur, isEx: isEx, petFor: petFor, prod: prod, gen: gen, sizeOf: sizeOf, fit: fit, fitLine: fitLine, art: art, card: card, avatar: avatar, who: who, bday: bday, age: age, breedName: breedName, addCart: addCart, thumb: thumb, cut: cut, cutDim: cutDim, hasCP: hasCP, psrc: psrc, pset: pset, limg: limg, IMG: IMG, exNote: exNote, seasonPanel: seasonPanel, faq: faq, journalCards: journalCards, EX: EX, view: function () { return view; }, orders: function () { return orders(); }, ARROW: ARROW };
})();
