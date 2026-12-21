/* Tufsa – kärna: tillstånd, router, butik, produktsida, varukorg, kassa, startsida. */
window.T = (function () {
  "use strict";
  var A = TA, D = TD, esc = A.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var LS = "tufsa-v1", FREE = 499, SHIP = 49;
  var EX = [
    { id: "ex-doris", ex: 1, av: "assets/img/av-doris.webp", species: "hund", name: "Doris", breed: "labrador", born: "2023-12-28", weight: 28, chest: 78, neck: 46, back: 58, allergy: ["kyckling"], activity: "hög", home: "hus" },
    { id: "ex-sixten", ex: 1, av: "assets/img/av-sixten.webp", species: "katt", name: "Sixten", breed: "huskatt", born: "2022-05-14", weight: 4.6, chest: 36, neck: 22, back: 40, allergy: [], activity: "medel", home: "hus" }
  ];
  function load() {
    var d = { filmOff: false, pets: [], act: null, cart: [], fav: [], seen: [], looks: [], subs: [], tries: 0, mail: "", chat: [], chatSave: false, points: 0, wait: false, orders: [], acct: null, watch: [], addr: null, sniff: [] };
    try { var j = JSON.parse(localStorage.getItem(LS) || "null"); if (j) for (var k in d) if (j[k] !== undefined) d[k] = j[k]; } catch (e) { }
    var now = Date.now();
    d.pets.forEach(function (p) { if (p.photo && p.photoAt && now - p.photoAt > 30 * 864e5) { delete p.photo; delete p.photoAt; } if (p.model && p.model.at && now - p.model.at > 30 * 864e5) delete p.model; });
    return d;
  }
  var S = load();
  var saveHooks = [];
  function save() {
    saveHooks.forEach(function (f) { f(); });
    var c = JSON.parse(JSON.stringify(S)); if (!c.chatSave) c.chat = [];
    try { localStorage.setItem(LS, JSON.stringify(c)); } catch (e) { try { c.pets.forEach(function (p) { delete p.photo; delete p.model; }); localStorage.setItem(LS, JSON.stringify(c)); } catch (e2) { } }
  }
  var kr = function (n) { var c = window.TS && TS.on && TS.currency; if (c && c !== "SEK") return Number(n).toLocaleString("sv-SE", { style: "currency", currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }); return Math.round(n).toLocaleString("sv-SE") + " kr"; };
  var pets = function () { return S.pets.length ? S.pets : EX; };
  var cur = function () { var l = pets(); return l.filter(function (p) { return p.id === S.act; })[0] || l[0]; };
  var isEx = function () { return !S.pets.length; };
  function petFor(sp) { var c = cur(); if (c.species === sp) return c; return pets().filter(function (p) { return p.species === sp; })[0] || EX[sp === "katt" ? 1 : 0]; }
  var GIFT = { id: "presentkort", gift: 1, n: "Presentkort", pr: 500, a: "alla", cat: "present", t: [], col: [{ n: "Digitalt", hex: "#1A4A36" }], d: "Ett presentkort på valfritt belopp, med en egen hälsning.", m: "Digitalt, skickas via e-post" };
  var prod = function (id) { if (id === "presentkort") return GIFT; return D.P.filter(function (p) { return p.id === id; })[0] || (D.PX || []).filter(function (p) { return p.id === id; })[0]; };
  var shopOn = function () { return !!(window.TS && TS.on); };
  /* Verktygen (Studion, Prova hemma) behöver frilagda bilder. Saknar butikens produkter sådana visas exemplen i verktygen. */
  function toolList() { return D.P.some(function (p) { return D.CUT[p.id]; }) || !D.PX ? D.P : D.PX; }
  function inShop(id) { return !shopOn() || id === "presentkort" || D.P.some(function (p) { return p.id === id; }); }
  var price = function (i) { return i.amt || prod(i.id).pr; };
  var giftOnly = function () { return S.cart.length && S.cart.every(function (i) { return i.id === "presentkort"; }); };
  /* leveransdatum i vardagar, med brytpunkt kl. 15 och röda dagar */
  var WDS = ["sön", "mån", "tis", "ons", "tor", "fre", "lör"], RED = { "12-24": 1, "12-25": 1, "12-26": 1, "12-31": 1, "1-1": 1, "1-6": 1, "6-6": 1 };
  function biz(n) { var d = new Date(); if (d.getHours() >= 15) n++; while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !RED[(d.getMonth() + 1) + "-" + d.getDate()]) n--; } return d; }
  function dfmt(d) { return WDS[d.getDay()] + " " + d.getDate() + " " + D.MONTHS[d.getMonth()].slice(0, 3).toLowerCase(); }
  function eta(a, b) { return a === b ? dfmt(biz(a)) : dfmt(biz(a)) + "–" + dfmt(biz(b)); }
  /* I december: hinner paketet fram till julafton? Annars express, och sist presentkortet som kommer direkt. */
  function julNote(p) {
    var d = new Date(), f = function (x) { return x.getMonth() === 11 && x.getDate() < 24 && x.getFullYear() === d.getFullYear(); };
    if (d.getMonth() !== 11 || d.getDate() > 24) return "";
    var pk = 'Behöver du något till julafton kommer ett <a href="#presentkort">presentkort</a> via e-post direkt.';
    if (p.studio) return '<span class="jul">' + (f(biz(8)) ? "Hinner fram till julafton." : pk) + "</span>";
    return '<span class="jul">' + (f(biz(4)) ? "Hinner fram till julafton." : f(biz(1)) ? "Till julafton? Välj express i kassan, så är paketet framme <b>" + dfmt(biz(1)) + "</b>." : pk) + "</span>";
  }
  function cutoff() { return new Date().getHours() < 15 ? "före kl. 15 i dag" : "i dag"; }
  [S.cart, S.looks].forEach(function (l) { l.forEach(function (i) { var p = prod(i.id || i.pid); if (p && i.ci >= p.col.length) i.ci = 0; }); });
  var gen = function (n) { return /[sxz]$/i.test(n) ? n : n + "s"; };
  function sizeOf(key, v, list) { var t = D.SIZES[key], hit = null; (list || Object.keys(t)).forEach(function (s) { if (t[s] && v >= t[s][0] && v <= t[s][1]) hit = s; }); return hit; }
  function who(p) { var c = cur(); return (p.a === "alla" || p.a === c.species) ? c : petFor(p.a); }
  function fit(p, pet) {
    if (p.a !== "alla" && p.a !== pet.species) return { no: 1, msg: "För " + p.a };
    var r = {};
    if (p.ing && pet.allergy) { var hit = p.ing.filter(function (i) { return pet.allergy.indexOf(i) >= 0; }); if (hit.length) r.warn = "Innehåller " + hit.join(", ") + ". " + pet.name + " är allergisk."; }
    if (p.sz) {
      var key = p.sz; if (pet.species === "katt" && key === "chest") key = "catchest";
      var v = /chest/.test(key) ? pet.chest : /neck/.test(key) ? pet.neck : /back/.test(key) ? pet.back : pet.weight;
      r.size = sizeOf(key, v, p.sizes);
      r.msg = r.size ? "Passar " + pet.name + " · " + (r.size === "En storlek" ? "en storlek" : "storlek\u00a0" + r.size) : "Finns inte i " + gen(pet.name) + " storlek";
      if (!r.size) r.none = 1;
      else if (pet.species === "hund" && /chest|neck/.test(key)) { var g = grow(pet, key, v, p.sizes, r.size); if (g) r.grow = g.stays ? "Räcker även när " + pet.name + " är fullvuxen" : "Växer ur den runt " + g.when + (g.next ? ", sedan storlek " + g.next : ""); }
    } else r.msg = "Passar " + pet.name;
    return r;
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
  function fitLine(p, pet) { var f = fit(p, pet); return f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : '<p class="fit' + (f.none || f.no ? " no" : "") + '">' + esc(f.msg) + "</p>" + (f.grow ? '<p class="fit grow">' + esc(f.grow) + "</p>" : ""); }
  function petArt(pet, o) { return A.pet(pet, o); }
  function avatar(pet, cls) { return '<span class="av ' + pet.species + " " + (cls || "") + '">' + (pet.photo || pet.av ? '<img src="' + (pet.photo || pet.av) + '" alt="">' : A.pet(pet, { noShadow: 1 })) + "</span>"; }
  function art(p, ci, pet, o, x) {
    var c = p.col[ci || 0].hex; pet = pet || who(p); x = x || {};
    if (p.wear && p.kind !== "bricka") return A.pet(Object.assign({}, pet, { photo: null, wear: { kind: p.kind, color: c } }), o);
    if (p.kind === "bricka") return A.object("bricka", c, { text: (x.text || pet.name).toUpperCase(), text2: x.text2, shape: x.shape }, o);
    if (p.kind === "poster" || p.kind === "canvas" || p.kind === "mugg") { var st = x.style || "renassans"; return A.object(p.kind, c, { style: st, petSvg: A.pet(Object.assign({}, pet, { wear: st === "renassans" ? { kind: "ruff" } : st === "superhjalte" ? { kind: "cape", color: "#D9483B" } : null }), { inner: 1 }) }, o); }
    if (p.kind === "skal" && p.studio) return A.object("skal", c, { text: x.text || pet.name }, o);
    return A.object(p.kind, c, x, o);
  }
  var IMG = "assets/img/";
  /* ---------- MIN MODELL: produkten på djurets eget foto ----------
     Kunden pekar ut tre punkter på fotot. Ritningens tre punkter räknas om till dem (affin avbildning),
     så plagget hamnar rätt även om djuret står åt andra hållet. Fotots ljus och skuggor läggs över plagget. */
  var EXM = { "ex-doris": { img: "assets/img/mm-doris.webp", w: 1024, h: 688, pts: [[762, 236], [660, 213], [664, 402], [250, 250]], bg: "#E9DCCB", ex: 1 }, "ex-sixten": { img: "assets/img/mm-sixten.webp", w: 880, h: 1168, pts: [[442, 455], [305, 560], [580, 560]], bg: "#E7D9C6", ex: 1 } };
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
  function thumb(p, big, ci) { return '<img src="' + psrc(p, ci, big) + '" alt="" loading="lazy" decoding="async">'; }
  /* frilagda produktbilder: samma foto utan bakgrund */
  function cut(p, ci) { if (p.ext) return p.cuts ? p.cuts[ci || 0] || p.cuts[0] : ""; return D.CUT[p.id] ? IMG + "c-" + p.id + (ci && hasCP(p, ci) ? "-c" + ci : "") + ".webp" : ""; }
  function cutDim(p, ci) { return D.CUT[p.id + "-c" + ci] || D.CUT[p.id]; }
  function limg(name, alt) { return '<img src="' + IMG + name + '.webp" srcset="' + IMG + name + "-800.webp 800w, " + IMG + name + '.webp 1536w" sizes="(max-width:860px) 100vw, 50vw" alt="' + esc(alt || "") + '" loading="lazy" decoding="async">'; }
  function picksFor(n) { var c = cur(); return D.P.filter(function (p) { var f = fit(p, c); return !p.gift && !f.no && !f.none && !f.warn; }).sort(function (a, b) { return (b.best || 0) - (a.best || 0); }).slice(0, n); }
  function emptyCart(small) {
    if (small) return '<div class="cart-empty"><p class="lead">Varukorgen är tom.</p><p class="note">Det här passar ' + esc(cur().name) + ':</p><div class="ce-list">' + picksFor(3).map(function (p) { return '<a class="ce-it" href="#p-' + p.id + '"><span class="th">' + thumb(p) + '</span><span><b>' + esc(p.n) + '</b><small>' + kr(p.pr) + '</small></span></a>'; }).join("") + '</div><div class="ctas"><a class="btn pri" href="#butik">Till butiken</a><a class="btn ghost" href="#onskelista">Önskelistan</a></div></div>';
    return '<div class="grid ce-grid">' + picksFor(8).map(card).join("") + '</div><div class="ctas" style="margin-top:28px"><a class="btn pri" href="#butik">Hela butiken</a><a class="btn ghost" href="#provrummet">Öppna Provrummet</a><a class="btn ghost" href="#onskelista">Önskelistan</a></div>';
  }
  var HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function card(p) {
    var w = who(p), fav = S.fav.indexOf(p.id) >= 0;
    var cu = cut(p), tn = 0; for (var k = 0; k < p.id.length; k++) tn = (tn + p.id.charCodeAt(k)) % 5;
    var mv = "";
    if (mv) return '<article class="pc mmc-card" data-tilt="7"><a class="pc-img mmv" href="#p-' + p.id + '" tabindex="-1" aria-hidden="true">' + mv + '<span class="pc-on">På ' + esc(w.name) + "</span></a>" +
      '<button class="fav" data-act="fav" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="Spara ' + esc(p.n) + ' i önskelistan">' + HEART + "</button>" +
      '<div class="pc-b"><h3><a href="#p-' + p.id + '">' + esc(p.n) + "</a></h3>" + fitLine(p, w) +
      '<div class="pc-f"><b>' + (T.prisKort ? T.prisKort(p) : kr(p.pr)) + '</b><span class="minidots" role="img" aria-label="' + p.col.length + (p.col.length === 1 ? " färg" : " färger") + '">' + p.col.slice(0, 5).map(function (c, i) { return '<i style="--c:' + c.hex + '" data-act="mmCardCol" data-id="' + p.id + '" data-ci="' + i + '" title="' + c.n + ' på ' + esc(w.name) + '"></i>'; }).join("") + "</span></div></div></article>";
    return '<article class="pc' + (cu ? " has-cut t" + tn : "") + '" data-tilt="7"><a class="pc-img" href="#p-' + p.id + '" tabindex="-1" aria-hidden="true">' + thumb(p) + (cu ? '<i class="pc-tint"></i><img class="pc-cut" src="' + cu + '" alt="" loading="lazy" decoding="async">' : "") + (p.wear && p.kind !== "bricka" ? '<span class="pc-on">Prova på ' + esc(w.name) + "</span>" : "") + "</a>" +
      '<button class="fav" data-act="fav" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="Spara ' + esc(p.n) + ' i önskelistan">' + HEART + "</button>" +
      '<div class="pc-b"><h3><a href="#p-' + p.id + '">' + esc(p.n) + "</a></h3>" + fitLine(p, w) +
      '<div class="pc-f"><b>' + (T.prisKort ? T.prisKort(p) : kr(p.pr)) + '</b><span class="minidots" role="img" aria-label="' + p.col.length + (p.col.length === 1 ? " färg" : " färger") + '">' + p.col.slice(0, 5).map(function (c, i) { return '<i style="--c:' + c.hex + '"' + (hasCP(p, i) && p.col.length > 1 && p.id !== "nord-sele" ? ' data-act="cardCol" data-id="' + p.id + '" data-ci="' + i + '" title="' + c.n + '"' : "") + "></i>"; }).join("") + "</span></div></div></article>";
  }
  var PAW = '<g transform="scale(.48)"><g transform="rotate(-8 50 52)"><ellipse cx="15.5" cy="43" rx="6.6" ry="8.8" transform="rotate(-26 15.5 43)"/><ellipse cx="33.5" cy="23.5" rx="7.2" ry="9.8" transform="rotate(-9 33.5 23.5)"/><ellipse cx="60.5" cy="20.5" rx="7.2" ry="9.8" transform="rotate(9 60.5 20.5)"/><ellipse cx="81" cy="37" rx="6.6" ry="8.8" transform="rotate(26 81 37)"/><path d="M26 74C23.5 64.5 28.5 55.5 36.5 51.5 38 47 41.5 43.5 46.5 41.5 45.3 44.5 45.6 47.2 47.5 49.6 49.5 45 53 41.2 58 38.6 56.4 42.4 56.6 45.6 58.6 48.6 61 45.6 64.2 43.8 68.6 43.2 67 47 68.6 50.6 71.6 54.4 76 60 78.4 67.6 75.4 76 72.8 83.4 65.8 88 59.4 85.6 56 84.3 53.6 83 50.6 83 47.6 83 45.2 84.3 41.8 85.6 35.2 88 28.2 82.6 26 74Z"/></g></g>';
  function num1(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  /* Djurpasset som ett svävande kort med fram- och baksida */
  function passCard(c, tilt) {
    var hund = c.species === "hund", sz = sizeOf(hund ? "chest" : "catchest", c.chest), al = (c.allergy || []).join(", "), code = "";
    for (var i = 0; i < 30; i++) code += '<i style="--w:' + (1 + (c.name.charCodeAt(i % c.name.length) + i * 7) % 4) + '"></i>';
    return '<div class="pass3d"' + (tilt ? ' data-tilt="' + tilt + '"' : "") + ' data-act="passFlip" role="button" tabindex="0" aria-pressed="false" aria-label="Djurpass för ' + esc(c.name) + '. Vänd kortet för att se måtten."><div class="pass3d-in">' +
      '<div class="pass face front">' + avatar(c) + '<div><span class="eyebrow">Djurpass · ' + (hund ? "Hund" : "Katt") + "</span><h2>" + esc(c.name) + "</h2><dl><div><dt>Ras</dt><dd>" + esc(breedName(c)) + "</dd></div><div><dt>Ålder</dt><dd>" + age(c) + "</dd></div><div><dt>Vikt</dt><dd>" + num1(c.weight) + ' kg</dd></div></dl></div><i class="holo"></i><span class="turn">Vänd kortet</span></div>' +
      '<div class="pass face back"><div class="pass-top"><span class="eyebrow">Mått och storlek</span><svg viewBox="0 0 48 48" aria-hidden="true">' + PAW + "</svg></div><dl><div><dt>Hals</dt><dd>" + num1(c.neck) + " cm</dd></div><div><dt>Bröst</dt><dd>" + num1(c.chest) + " cm</dd></div><div><dt>Rygg</dt><dd>" + num1(c.back) + " cm</dd></div>" + (sz ? "<div><dt>Selar</dt><dd>Storlek " + sz + "</dd></div>" : "") + '</dl><p class="pass-al">' + (al ? "Tål inte " + esc(al) : "Inga allergier sparade") + '</p><div class="pass-code" aria-hidden="true">' + code + '</div><i class="holo"></i></div>' +
      "</div></div>";
  }
  function bday(pet) {
    if (!pet.born) return null; var b = new Date(pet.born), n = new Date(), t = new Date(n.getFullYear(), b.getMonth(), b.getDate());
    if (t < new Date(n.getFullYear(), n.getMonth(), n.getDate())) t.setFullYear(t.getFullYear() + 1);
    return { days: Math.round((t - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5), age: t.getFullYear() - b.getFullYear() };
  }
  function age(pet) { if (!pet.born) return "–"; var m = Math.max(0, Math.floor((Date.now() - new Date(pet.born)) / (864e5 * 30.44))); return m < 12 ? m + " mån" : Math.floor(m / 12) + " år"; }
  function breedName(pet) { var t = pet.species === "katt" ? A.CATS : A.BREEDS; return (t[pet.breed] || {}).n || "Okänd ras"; }

  /* ---------- router och händelser ---------- */
  var V = {}, AFTER = {}, ACT = {}, ON = {}, view = { name: "hem", arg: null }, main = $("#main");
  var cleanups = [], io = null, lastVK = "", toastAct = false;
  var PH = { ordrar: ["l-paket", "Labrador som nosar på ett paket"], storleksguiden: ["l-matt", "Händer som mäter en hunds bröstomfång med måttband"], studion: ["l-portratt", "Inramat hundporträtt i renässansstil på en grön vägg"], pafyllning: ["l-leverans", "Katt bredvid en kartong vid en grön ytterdörr"], sasong: ["l-vinter", "Tax i grönt täcke i snön"], start: ["l-valp", "Valp som sover i en havrefärgad bädd"], journal: ["l-regn", "Terrier i gul regnjacka på en skogsväg"], om: ["l-skog", "En person och en labrador på en skogsstig"] };
  function reveal() {
    var els = $$(".rv", main); if (io) io.disconnect();
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    io = new IntersectionObserver(function (list) { list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  function render() {
    cleanups.forEach(function (f) { f(); }); cleanups = [];
    var vk = view.name + "|" + (view.arg || ""); if (vk !== lastVK) { if (toastAct && lastVK) toastOff(); lastVK = vk; }
    main.innerHTML = V[view.name](view.arg);
    /* filterarket ligger direkt i body, så att inga animerade föräldrar flyttar det */
    $$("body > .fsheet, body > .fs-scrim").forEach(function (e) { e.remove(); });
    var fsh = $(".fsheet.on", main); if (fsh) { var fsc = $(".fs-scrim", main); document.body.appendChild(fsh); if (fsc) document.body.appendChild(fsc); }
    document.documentElement.classList.toggle("fs-on", view.name === "butik" && shop.sheet);
    var ph = PH[view.name], hd = $(".page-head", main);
    if (ph && hd) { hd.classList.add("has-ph"); hd.insertAdjacentHTML("beforeend", '<div class="ph-img">' + limg(ph[0], ph[1]) + "</div>"); }
    phx(hd, view.name);
    if (AFTER[view.name]) AFTER[view.name](view.arg); chrome(); reveal(); arc();
  }
  /* Sidhuvudet på varje undersida: ett färgat kort med en stor sol och en produkt som svävar. */
  var HX = { omsorg: [2, "id-bricka"], modell:[1,"nord-sele"], butik: [0, "stig-sele"], provrummet: [1, "nord-sele"], provahemma: [3, "moln-badd"], djurpasset: [2, "pet-hund"], nosa: [3, "studs-boll"], kassa: [1], tack: [0, "sten-skal"], kundservice: [2, "knut-rep"], presentkort: [0, "fodelsedagspaket"], villkor: [4, "tassvax"], ordrar: [2], storleksguiden: [1], studion: [4], pafyllning: [3], sasong: [3], start: [0], journal: [0], om: [1] };
  var STK = '<svg class="stk" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="stkP" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs><circle cx="60" cy="60" r="58"/><text><textPath href="#stkP" textLength="262" lengthAdjust="spacing">se det på ditt eget husdjur · tufsa · </textPath></text><g transform="translate(43 42) scale(.85)">' + '<ellipse cx="9" cy="17" rx="3.6" ry="4.8" transform="rotate(-24 9 17)"/><ellipse cx="16" cy="9" rx="3.8" ry="5.2" transform="rotate(-8 16 9)"/><ellipse cx="25" cy="9" rx="3.8" ry="5.2" transform="rotate(8 25 9)"/><ellipse cx="32" cy="17" rx="3.6" ry="4.8" transform="rotate(24 32 17)"/><path d="M20.5 18c5.5 0 10 5.6 10 10.2 0 3.6-2.8 5.3-5.6 5.3-2 0-3-1-4.4-1s-2.4 1-4.4 1c-2.8 0-5.6-1.7-5.6-5.3C10.5 23.6 15 18 20.5 18z"/></g></svg>';
  function phx(hd, name) {
    var x = HX[name]; if (!hd || !x || hd.classList.contains("phx")) return;
    hd.classList.add("phx", "t" + x[0]);
    if (hd.classList.contains("has-ph")) { hd.insertAdjacentHTML("beforeend", STK); return; }
    if (x[1] && D.CUT[x[1]]) { hd.classList.add("has-art"); hd.insertAdjacentHTML("beforeend", '<div class="phx-art" data-tilt="10" aria-hidden="true"><i class="phx-disc"></i><i class="phx-ring"></i><img class="phx-cut" src="' + IMG + "c-" + x[1] + '.webp" alt="" draggable="false">' + STK + "</div>"); }
  }
  function navh() { document.documentElement.style.setProperty("--navh", $("#nav").offsetHeight + "px"); }
  navh(); addEventListener("resize", navh);
  var pos = {}, here = location.hash || "#hem", viaLink = false, first = true;
  try { history.scrollRestoration = "manual"; } catch (e) { }
  addEventListener("scroll", function () { pos[here] = scrollY; }, { passive: true });
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, VT = !calm && !!document.startViewTransition;
  function vtClear() { $$("[data-vt]").forEach(function (e) { e.style.viewTransitionName = ""; e.removeAttribute("data-vt"); }); }
  function vtName(e, n) { if (e) { e.style.viewTransitionName = n; e.setAttribute("data-vt", ""); } }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return; viaLink = true;
    var pc = a.closest(".pc");
    if (VT && pc && a.getAttribute("href").indexOf("#p-") === 0) { vtClear(); vtName($(".pdp-stage", main), "none"); vtName($(".pc-img", pc), "pimg"); }
  }, true);
  function go(h) { viaLink = true; if (location.hash === "#" + h) route(); else location.hash = h; }
  function route() {
    var h = (location.hash || "#hem").slice(1); h = ALIAS[h] || h; var name = h, arg = null;
    var miss = "";
    if (h.indexOf("sniffa/") === 0) { name = "sniffa"; arg = h.slice(7); }
    if (h.indexOf("lista/") === 0) { name = "lista"; arg = h.slice(6); }
    if (h.indexOf("villkor/") === 0) { name = "villkor"; arg = h.slice(8); }
    if (h.indexOf("angra/") === 0) { name = "angra"; arg = h.slice(6); }
    if (h.indexOf("p-") === 0) { name = "produkt"; arg = h.slice(2); if (!prod(arg)) { name = "butik"; arg = null; miss = "Den produkten finns inte längre. Här är hela butiken."; } }
    if (!V[name]) { name = "hem"; miss = "Den sidan finns inte. Du är på startsidan."; }
    var trav = !viaLink && !first, back = trav ? pos[location.hash || "#hem"] || 0 : 0, prev = view, was = first; viaLink = false; first = false;
    var swap = function () {
      view = { name: name, arg: arg }; closeAll(); render(); here = location.hash || "#hem"; window.scrollTo(0, back);
      if (VT && trav && prev.name === "produkt" && name !== "produkt") { var im = $('.pc-img[href="#p-' + prev.arg + '"]', main), r = im && im.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) vtName(im, "pimg"); }
      if (!was) { try { main.focus({ preventScroll: true }); } catch (e) { } }
      if (miss) toast(miss);
      document.title = (TITLES[name] ? TITLES[name] + " · " : name === "produkt" ? prod(arg).n + " · " : "") + "Tufsa";
    };
    if (was || !VT) { swap(); return; }
    /* sidbyten tonar över, och produktbilden följer med från kortet till produktsidan */
    var root = document.documentElement, t; root.classList.add("vt");
    try { t = document.startViewTransition(swap); } catch (e) { root.classList.remove("vt"); swap(); return; }
    t.ready.catch(function () { });
    t.finished.catch(function () { }).then(function () { root.classList.remove("vt"); vtClear(); });
  }
  var ALIAS = { modell: "studion", rumsprovning: "provahemma", "p-presentkort": "presentkort", kontakt: "kundservice", djurguiden: "nosa", hjalp: "nosa" };
  var TITLES = { angra: "Ångra köp", tillganglighet: "Tillgänglighet", lista: "Önskelista", sniffa: "Sniffa", omsorg: "Omsorg", modell: "Studion", kundservice: "Kundservice", presentkort: "Presentkort", onskelista: "Önskelista", konto: "Mitt konto", provahemma: "Prova hemma", ordrar: "Ordrar och byten", butik: "Butik", djurpasset: "Djurpasset", provrummet: "Provrummet", rumsprovning: "Rumsprovning", storleksguiden: "Storleksguiden", nosa: "Nosa", studion: "Studion", pafyllning: "Påfyllning", sasong: "Säsongskalendern", start: "Valpstart", journal: "Journalen", om: "Om Tufsa", villkor: "Villkor", kassa: "Kassa" };
  function chrome() {
    var c = cur();
    var ini = S.acct ? esc((S.acct.name || "K").trim().charAt(0).toUpperCase() || "K") : "";
    $("#passPill").innerHTML = avatar(c) + '<span class="nm">' + esc(c.name) + "</span>" + (ini ? '<span class="pp-i" aria-hidden="true">' + ini + "</span>" : "");
    $("#passPill").setAttribute("aria-label", S.acct ? "Mitt konto, " + S.acct.name + ", med " + gen(c.name) + " Djurpass" : "Mitt konto och " + gen(c.name) + " Djurpass");
    var n = S.cart.reduce(function (a, i) { return a + i.qty; }, 0), cb = $("#cartBadge"), fb = $("#favBadge");
    cb.hidden = !n; cb.textContent = n; fb.hidden = !S.fav.length; fb.textContent = S.fav.length;
    $$(".links a, .tabbar a").forEach(function (a) { var on = (a.dataset.tabs || a.getAttribute("href").slice(1)).split(" ").indexOf(view.name) >= 0; if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el || el.tagName === "FORM") return;
    var f = ACT[el.dataset.act]; if (f) { if (el.tagName === "A") e.preventDefault(); lastEl = el; f(el, e); }
  });
  ["input", "change"].forEach(function (ev) { document.addEventListener(ev, function (e) { var k = e.target.dataset && e.target.dataset[ev === "input" ? "on" : "ch"]; if (k && ON[k]) ON[k](e.target, e); }); });
  document.addEventListener("submit", function (e) { var f = e.target.closest("form[data-act]"); if (f) { e.preventDefault(); ACT[f.dataset.act](f, e); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=button][data-act]")) { e.preventDefault(); e.target.click(); } if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); ACT.search(); } });
  window.addEventListener("hashchange", route);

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
  function modal(html, cls) { lastFocus = document.activeElement; drawer.hidden = true; modalEl.innerHTML = '<div class="box ' + (cls || "") + '"><button class="ib x" data-act="close" aria-label="Stäng"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + html + "</div>"; scrim.hidden = modalEl.hidden = false; var f = $("input,button:not(.x),a", modalEl); if (f) f.focus(); }
  function toastOff() { clearTimeout(toastT); toastEl.classList.remove("on"); toastAct = false; }
  function toast(msg, undo, label) { clearTimeout(toastT); toastAct = !!undo; toastEl.textContent = msg; if (undo) { var b = document.createElement("button"); b.textContent = label || "Ångra"; b.onclick = function () { undo(); toastEl.classList.remove("on"); }; toastEl.appendChild(b); } toastEl.classList.add("on"); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, undo ? 4500 : 2800); }
  scrim.addEventListener("click", closeAll);
  modalEl.addEventListener("click", function (e) { if (e.target === modalEl) closeAll(); });
  ACT.close = closeAll;
  function cartTotal() { return S.cart.reduce(function (a, i) { return a + price(i) * i.qty; }, 0); }
  function addCart(id, ci, size, note, quiet, amt) {
    if (!inShop(id)) { toast("Det här är en exempelprodukt som inte finns i butiken"); return; }
    var k = S.cart.filter(function (i) { return i.id === id && i.ci === (ci || 0) && i.size === (size || null) && i.note === (note || null) && (i.amt || 0) === (amt || 0); })[0];
    if (k) k.qty++; else { var it = { id: id, ci: ci || 0, size: size || null, note: note || null, qty: 1 }; if (amt) it.amt = amt; S.cart.push(it); }
    save(); chrome(); if (!quiet) { fly(id, ci); toast(prod(id).n + " ligger i varukorgen", function () { ACT.cart(); }, "Visa varukorgen"); }
  }
  /* Passar bra ihop: saker som inte ligger i varukorgen, passar djuret och gärna tar ordern över gränsen för fri frakt */
  function cartAdds() {
    if (giftOnly()) return "";
    var has = {}, cats = {}; S.cart.forEach(function (i) { has[i.id] = 1; var q = prod(i.id); if (q) cats[q.cat] = 1; });
    var left = FREE - cartTotal(), c = cur();
    var l = D.P.filter(function (p) { if (has[p.id] || p.id === "presentkort" || p.studio || p.dim) return false; var w = who(p), f = fit(p, w); return !f.no && !f.none && !f.warn && (p.a === "alla" || p.a === c.species); })
      .map(function (p) { return [p, (cats[p.cat] ? 0 : 2) + (p.best ? 1 : 0) + (left > 0 && p.pr >= left && p.pr <= left + 160 ? 2 : 0) + (p.pr <= 260 ? 1 : 0)]; })
      .sort(function (x, y) { return y[1] - x[1] || x[0].pr - y[0].pr; });
    var seenCat = {}; l = l.filter(function (x) { if (seenCat[x[0].cat]) return false; seenCat[x[0].cat] = 1; return true; }).slice(0, 3);
    if (!l.length) return "";
    return '<div class="ca"><b class="ca-h">Passar bra ihop</b>' + l.map(function (x) { var p = x[0], f = fit(p, who(p)); return '<div class="ca-i"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + thumb(p, 0, 0) + '</a><span><b>' + esc(p.n) + '</b><small>' + kr(p.pr) + (f.size && f.size !== "En storlek" ? " · storlek " + f.size : "") + '</small></span><button class="btn sm ghost" data-act="cartPlus" data-id="' + p.id + '" aria-label="Lägg till ' + esc(p.n) + '">Lägg till</button></div>'; }).join("") + "</div>";
  }
  ACT.cartPlus = function (el) { var p = prod(el.dataset.id); if (!p) return; var b = $(".items", drawer), y = b ? b.scrollTop : 0; addCart(p.id, 0, p.sizes ? fit(p, who(p)).size || null : null, null, true); drawCart(); b = $(".items", drawer); if (b) b.scrollTop = y; };
  function drawCart() {
    var t = cartTotal(), left = FREE - t;
    drawer.innerHTML = '<header><h2 style="font-size:26px">Varukorg</h2><button class="ib" data-act="close" aria-label="Stäng varukorgen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="items">' +
      (S.cart.length ? S.cart.map(function (i, n) {
        var p = prod(i.id);
        return '<div class="ci"><div class="th">' + thumb(p, 0, i.ci) + '</div><div><b>' + esc(p.n) + '</b><p class="note">' + esc([p.col.length > 1 ? p.col[i.ci].n : "", i.size && i.size !== "En storlek" ? "storlek " + i.size : "", i.note].filter(Boolean).join(" · ")) + '</p><span class="qty"><button data-act="qty" data-n="' + n + '" data-d="-1" aria-label="Minska antal">−</button><span>' + i.qty + '</span><button data-act="qty" data-n="' + n + '" data-d="1" aria-label="Öka antal">+</button></span></div><b>' + kr(price(i) * i.qty) + "</b></div>";
      }).join("") + cartAdds() : emptyCart(true)) + "</div>" +
      (S.cart.length ? '<footer><div><div class="meter"><i style="width:' + Math.min(100, t / FREE * 100) + '%"></i></div><p class="note" style="margin-top:6px">' + (giftOnly() ? "Presentkort skickas via e-post, utan frakt" : left > 0 ? kr(left) + " kvar till fri frakt" : "Du har fri frakt") + '</p>' + (giftOnly() ? "" : '<p class="note eta">Framme <b>' + eta(2, 4) + "</b> om du beställer " + cutoff() + ".</p>") + '</div><div style="display:flex;justify-content:space-between"><span>Summa</span><b class="price" style="font-size:24px">' + kr(t) + '</b></div><a class="btn pri wide" href="#kassa">Till kassan</a><p class="note">Fritt storleksbyte första gången. 30 dagars öppet köp.</p></footer>' : "");
  }
  ACT.cart = function () { if (toastAct) toastOff(); lastFocus = document.activeElement; drawCart(); modalEl.hidden = true; scrim.hidden = drawer.hidden = false; $("button", drawer).focus(); };
  ACT.qty = function (el) { var i = S.cart[+el.dataset.n]; i.qty += +el.dataset.d; if (i.qty < 1) S.cart.splice(+el.dataset.n, 1); save(); chrome(); drawCart(); if (view.name === "kassa") render(); };
  ACT.fav = function (el) { var id = el.dataset.id, i = S.fav.indexOf(id); if (i >= 0) S.fav.splice(i, 1); else S.fav.push(id); el.setAttribute("aria-pressed", i < 0); save(); chrome(); toast(i < 0 ? "Sparad i " + gen(cur().name) + " önskelista" : "Borttagen ur önskelistan"); };
  ACT.add = function (el) { addCart(el.dataset.id, +(el.dataset.ci || 0), el.dataset.size || null); };

  /* ---------- START ---------- */
  var DK = ["gran", "lingon", "hav", "senap"], swx = 1;
  function dimg(k, alt, on) { return '<img src="' + IMG + "doris-" + k + '.webp" srcset="' + IMG + "doris-" + k + "-900.webp 900w, " + IMG + "doris-" + k + '.webp 1800w" sizes="100vw" alt="' + esc(alt) + '"' + (on ? ' class="on"' : ' loading="lazy"') + ' decoding="async">'; }
  function exNote() { return isEx() ? '<div class="ex-note"><span><b>' + esc(cur().name) + " är ett exempeldjur.</b> Skapa ett Djurpass, så anpassas storlekar, tips och bilder efter ditt eget husdjur.</span><a class=\"btn sm pri\" href=\"#djurpasset\">Skapa Djurpass</a></div>" : ""; }
  function seasonPanel(m, full) {
    var s = D.SEASON[m];
    return '<div class="two even"><div class="stack"><span class="eyebrow">' + D.MONTHS[m] + (m === new Date().getMonth() ? ", just nu" : "") + "</span><h2>" + esc(s.h) + '</h2><p class="lead">' + esc(s.p) + '</p><ul class="ticks">' + s.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" + (full ? "" : '<div><a class="btn ghost" href="#sasong">Hela säsongskalendern</a></div>') + '</div><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + s.pr.slice(0, 4).map(function (id) { return card(prod(id)); }).join("") + "</div></div>";
  }
  function faq(list) { return '<div class="faq">' + list.map(function (q) { return "<details><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>"; }).join("") + "</div>"; }
  function journalCards(n) { return '<div class="jr">' + D.JOURNAL.slice(0, n || 99).map(function (j) { return '<button class="jc" data-act="article" data-id="' + j.id + '"><span class="eyebrow">' + j.k + "</span><h3>" + esc(j.h) + "</h3><p>" + esc(j.p) + '</p><span class="linkbtn">Läs guiden</span></button>'; }).join("") + "</div>"; }
  ACT.article = function (el) { var j = D.JOURNAL.filter(function (a) { return a.id === el.dataset.id; })[0]; modal('<span class="eyebrow">' + j.k + "</span><h2>" + esc(j.h) + "</h2>" + j.b.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("")); };
  var TOOLS = [
    ["provrummet", "Provrummet", "Se selen, täcket eller halsbandet på just ditt husdjur. Jämför färger sida vid sida.", "Prova nu", "hem-provrum-800", "Border collie som får en mossgrön sele på sig i hallen"],
    ["provahemma", "Prova hemma", "Fota rummet, visa ett mått och se bädden eller klösträdet på plats i rätt storlek.", "Ta en bild", "l-katt-800", "Katt på ett klösträd i ett vardagsrum"],
    ["storleksguiden", "Storleksguiden", "Vi uppskattar storleken från ras och vikt. Du bekräftar med måttband.", "Hitta storlek", "hem-matt-800", "Grå katt som mäts runt halsen med måttband"],
    ["nosa", "Nosa", "AI-assistent för produkter, frakt, kost och skötsel.", "Fråga Nosa", "l-sixten-800", "Randig katt med rött halsband"],
    ["studion", "Studion", "Lägg in ett foto, så visar AI:n plagget på ditt husdjur eller bädden i ditt rum.", "Prova på ett foto", "hem-studio-800", "Mässingsbricka med graverad tass på ett rött halsband"],
    ["start", "Valpstart", "Det som behövs första månaden, efter storlek och boende.", "Bygg paketet", "hem-valp-800", "Beaglevalp som drar i ett repleksak på en ullmatta"]
  ];
  var TRUST = '<ul class="trust"><li><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>Fri frakt över ' + FREE + ' kr</li><li><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>Fritt storleksbyte första gången</li><li><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.4-3 8.3-7 10-4-1.7-7-5.6-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>30 dagars öppet köp</li><li><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>Swish, Klarna och kort</li></ul>';
  function swxMeta() { var p = prod("nord-sele"), d = EX[0]; return "<span><b>" + esc(p.n) + "</b> i " + p.col[swx].n.toLowerCase() + "</span><span>" + kr(p.pr) + "</span><span>Storlek " + sizeOf("chest", d.chest, p.sizes) + " för Doris</span>"; }
  ACT.swx = function (el) {
    swx = +el.dataset.i; var s = $("#swx"), p = prod("nord-sele");
    $$(".swx-media img", s).forEach(function (im, i) { im.classList.toggle("on", i === swx); });
    $$(".dot", s).forEach(function (b, i) { b.setAttribute("aria-pressed", i === swx); });
    $(".swx-name", s).textContent = p.col[swx].n; $(".swx-meta", s).innerHTML = swxMeta();
  };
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
      '<div class="pop-b"><h3>' + esc(p.n) + '</h3>' + fitLine(p, w) + '<div class="pop-f"><b>' + kr(p.pr) + '</b><span class="pop-go">' + ARROW + '</span></div></div></article>';
  }
  function kinRow(list, dir) {
    var one = function (hide) { return list.map(function (k) { return '<a class="kin-it" href="#butik" data-act="shopCat" data-cat="' + k.id + '"' + (hide ? ' aria-hidden="true" tabindex="-1"' : "") + '><span>' + k.n + '</span><img src="' + IMG + 'c-' + k.k + '.webp" alt="" loading="lazy" decoding="async" draggable="false"></a>'; }).join(""); };
    return '<div class="kin" data-dir="' + dir + '"><div class="kin-in">' + one(false) + one(true) + one(true) + "</div></div>";
  }
  /* startsidan: djurets eget foto som provdocka, med några plagg att byta mellan */
  var mmh = { pid: null, ci: 0 };
  function mmPicks(pet) { var ids = pet.species === "katt" ? ["tur-kattsele", "pling-halsband", "glad-bandana"] : ["rimfrost-tacke", "nord-sele", "skur-regnjacka", "fjall-halsband", "glad-bandana"]; return ids.map(prod).filter(function (p) { return p && (p.a === pet.species || p.a === "alla"); }); }
  function mmFig(pet) { var l = mmPicks(pet), p = prod(mmh.pid); if (!p || l.indexOf(p) < 0) { p = l[0]; mmh.pid = p.id; mmh.ci = 0; } return { p: p, l: l }; }
  function mmHome(pet) {
    var m = model(pet); if (!m) return "";
    var x = mmFig(pet), p = x.p, own = !m.ex;
    return '<section class="block mmh" aria-label="Ditt husdjur som modell"><div class="wrap"><div class="mmh-in rv"><div class="mmh-fig"><div class="mmh-photo" data-tilt="3" id="mmhFig">' + onModel(pet, p, mmh.ci, { ar: 1.2, z: 1 }) + '<span class="ai-stamp">' + mmStamp(pet) + '</span></div><div class="mmh-picks" role="group" aria-label="Välj plagg">' + x.l.map(function (q) { return '<button data-act="mmh" data-id="' + q.id + '" aria-label="' + esc(q.n) + '" aria-pressed="' + (q.id === p.id) + '"><img src="' + cut(q, 0) + '" alt="" loading="lazy"><span>' + esc(q.n) + "</span></button>"; }).join("") + '</div></div><div class="mmh-copy"><span class="eyebrow">Min modell</span><h2>' + esc(pet.name) + " bär hela butiken.</h2><p class=\"lead\">" + (own ? "Det här är ditt eget foto. Varje plagg i butiken visas på " + esc(pet.name) + ", i varje färg." : "Ett foto och fyra punkter, sedan visas varje plagg i butiken på ditt eget husdjur. I varje färg, i rätt vinkel.") + '</p><div class="mmh-dots" role="group" aria-label="Färg">' + p.col.map(function (k, i) { return '<button class="dot" style="--c:' + k.hex + '" data-act="mmhCol" data-i="' + i + '" aria-pressed="' + (i === mmh.ci) + '" aria-label="' + k.n + '"></button>'; }).join("") + '<span class="mmh-n">' + esc(p.n) + ", " + p.col[mmh.ci].n.toLowerCase() + " · " + kr(p.pr) + '</span></div><div class="ctas"><a class="btn pri" href="#modell">' + (own ? "Öppna garderoben" : "Gör ditt husdjur till modell") + '</a><a class="btn ghost" href="#butik">Se butiken på ' + esc(pet.name) + "</a></div></div></div></div></section>";
  }
  function mmhPaint() { var pet = cur(), f = $("#mmhFig"), x = mmFig(pet); if (!f) return; var st = f.querySelector(".ai-stamp"); f.innerHTML = onModel(pet, x.p, mmh.ci, { ar: 1.2, z: 1 }); if (st) f.appendChild(st); }
  ACT.mmh = function (el) { mmh.pid = el.dataset.id; mmh.ci = 0; var sec = el.closest(".mmh"), pet = cur(); if (!sec) return; var tmp = document.createElement("div"); tmp.innerHTML = mmHome(pet); var n = tmp.firstChild; n.querySelector(".mmh-in").classList.add("in"); sec.replaceWith(n); };
  ACT.mmhCol = function (el) { mmh.ci = +el.dataset.i; mmhPaint(); var p = prod(mmh.pid); $$(".mmh-dots .dot").forEach(function (d, i) { d.setAttribute("aria-pressed", i === mmh.ci); }); var n = $(".mmh-n"); if (n) n.textContent = p.n + ", " + p.col[mmh.ci].n.toLowerCase() + " · " + kr(p.pr); };
  V.hem = function () {
    var c = cur(), b = bday(c), m = new Date().getMonth(), d = EX[0], nord = prod("nord-sele"), s = D.SEASON[m];
    var forYou = D.P.filter(function (p) { var f = fit(p, c); return !f.no && !f.none && !f.warn; }).sort(function (a, b2) { return (b2.best || 0) - (a.best || 0); }).slice(0, 8);
    var sz = c.species === "hund" ? sizeOf("chest", c.chest) : sizeOf("catchest", c.chest), winter = m > 9 || m < 3;
    var passCta = '<a class="btn ghost" href="#djurpasset">' + (isEx() ? "Skapa Djurpass" : "Öppna Djurpasset") + "</a>";
    var chips = [sz ? ["ok", "Storlek " + sz + " är förvald"] : ["ok", "Storleken väljs från måtten"], c.allergy && c.allergy.length ? ["warn", "Varnar för " + esc(c.allergy.join(", "))] : ["warn", "Varnar för det ditt husdjur inte tål"], b && b.days <= 120 ? ["sun", "Fyller " + b.age + " år " + (b.days === 0 ? "i dag" : b.days === 1 ? "i morgon" : "om " + b.days + " dagar")] : ["sun", "Födelsedagen kommer vi ihåg"]];
    var passHow = '<section class="block passhow-b"><div class="wrap"><div class="passhow"><div class="stack rv"><span class="eyebrow">Djurpasset</span><h2>Ett pass som hela butiken rättar sig efter.</h2><p class="lead">Måtten väljer storlek, allergierna varnar i tid och födelsedagen kommer vi ihåg. Vänd på kortet, så ser du baksidan.</p><div class="ctas"><a class="btn pri" href="#djurpasset">' + (isEx() ? "Skapa Djurpass" : "Öppna Djurpasset") + '</a><a class="btn ghost" href="#storleksguiden">Så mäter du</a></div>' + (isEx() ? '<p class="note">' + esc(c.name) + " är ett exempeldjur. Kortet fylls med ditt husdjur när du skapar ett Djurpass.</p>" : "") + '</div><div class="float-scene rv" data-tilt="9">' + passCard(c) + chips.map(function (k, i) { return '<span class="fchip f' + (i + 1) + " " + k[0] + '"><i></i>' + k[1] + "</span>"; }).join("") + '</div></div><div class="pawtrail rv" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<i style="--i:' + i + '"></i>'; }).join("") + "</div></div></section>";
    return '<section class="sf" id="sf" aria-label="Tufsa i korthet"><div class="sf-stage"><div class="sf-media"><picture><source media="(orientation: portrait)" srcset="' + IMG + 'hero-start-m.webp"><img class="sf-a" src="' + IMG + 'hero-start.webp" srcset="' + IMG + 'hero-start.webp 1920w, ' + IMG + 'hero-start-1440.webp 2560w, ' + IMG + 'hero-start-4k.webp 3840w" sizes="100vw" alt="En golden retriever i en bädd, en whippet i grön stickad tröja och två katter i ett soligt vardagsrum med tallgrön vägg" fetchpriority="high"></picture><video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div><div class="sf-scrim"></div><div class="wrap sf-bands">' +
      '<div class="band" data-in="-1" data-out=".2"><h1>Se det på ditt eget husdjur innan du köper.</h1><p class="lead">Selar, täcken, bäddar och kattmöbler som du provar hemma i soffan. Rätt storlek är redan förvald.</p><div class="ctas"><a class="btn sun" href="#studion">Prova på ditt husdjur</a><a class="btn ghost" href="#butik">Se butiken</a></div></div>' +
      '<div class="band" data-in=".27" data-out=".47"><span class="eyebrow">Djurpasset</span><h2>Måtten väljer storleken åt dig.</h2><dl class="spec"><div><dt>Vikt</dt><dd>' + d.weight + ' kg</dd></div><div><dt>Bröst</dt><dd>' + d.chest + ' cm</dd></div><div><dt>Storlek</dt><dd>' + sizeOf("chest", d.chest, nord.sizes) + '</dd></div></dl><p class="lead">Siffrorna gäller exempelhunden Doris. Lägg in ditt husdjurs mått en gång, så är rätt storlek förvald i hela butiken.</p></div>' +
      '<div class="band" data-in=".54" data-out=".74"><span class="eyebrow">Provrummet</span><h2>Prova varje färg innan du bestämmer dig.</h2><div class="sf-swatches" aria-hidden="true">' + nord.col.map(function (k) { return '<i style="--c:' + k.hex + '"></i>'; }).join("") + '</div><p class="lead">Samma husdjur, samma ljus, ny färg.</p></div>' +
      '<div class="band" data-in=".81" data-out="2"><h2>Börja med ditt eget husdjur.</h2><p class="lead">Ett Djurpass tar en minut. Sedan visar butiken rätt storlek och varnar för det ditt husdjur inte tål.</p><div class="ctas"><a class="btn sun" href="#djurpasset">' + (isEx() ? "Skapa Djurpass" : "Öppna Djurpasset") + '</a><a class="btn ghost" href="#butik">Till butiken</a></div></div>' +
      '</div><button type="button" class="sf-pause" data-act="filmPause" hidden></button><span class="sf-cue">Skrolla</span><i class="sf-prog"></i></div></section>' +
      '<div class="trustband tick"><div class="tick-in">' + TRUST + TRUST.replace('<ul class="trust"', '<ul class="trust" aria-hidden="true"') + "</div></div>" +
      '<section class="swx" id="swx" aria-label="Samma hund i fyra färger"><div class="swx-media">' + DK.map(function (k, i) { return dimg(k, "Doris i Nord Y-sele, färg " + nord.col[i].n, i === swx); }).join("") + '</div><div class="swx-copy"><div class="wrap"><div class="in rv"><span class="eyebrow">Så fungerar Provrummet</span><h2>Samma Doris, fyra färger.</h2><p class="lead">Byt färg och se selen på samma hund i samma ljus. I Provrummet gör du det med ditt eget husdjur.</p><div class="swx-row" role="group" aria-label="Välj färg">' + nord.col.map(function (k, i) { return '<button class="dot" style="--c:' + k.hex + '" data-act="swx" data-i="' + i + '" aria-pressed="' + (i === swx) + '" aria-label="' + k.n + '"></button>'; }).join("") + '<span class="swx-name" aria-live="polite">' + nord.col[swx].n + '</span></div><div class="swx-meta">' + swxMeta() + '</div><div class="ctas"><a class="btn pri" href="#provrummet">Prova på ditt husdjur</a><a class="btn ghost" href="#p-nord-sele">Se selen</a></div></div></div></div></section>' +
      (T.aiHome ? T.aiHome() : "") + passHow +
      '<section class="block tight"><div class="wrap"><div class="head rv"><div><span class="eyebrow">' + esc(breedName(c)) + ", " + String(c.weight).replace(".", ",") + " kg" + (sz ? ", storlek " + sz + " i selar" : "") + "</span><h2>Utvalt för " + esc(c.name) + '.</h2></div><a class="btn ghost sm" href="#butik">Hela butiken</a></div>' + exNote() + '</div><div class="shelf rv" data-drag>' + forYou.map(pop).join("") + "</div></section>" + seenShelf(null) +
      (T.sniffHome ? T.sniffHome() : "") + '<section class="block tight kin-b"><div class="wrap"><div class="head rv"><div><span class="eyebrow">Kategorier</span><h2>Handla efter behov.</h2></div><a class="btn ghost sm" href="#butik">Alla produkter</a></div></div>' + kinRow(D.CATS.slice(0, 6), 1) + kinRow(D.CATS.slice(6), -1) + "</section>" +
      '<section class="block dark wave"><div class="wrap"><div class="head rv"><div><span class="eyebrow">Verktygen</span><h2>Slipp gissa.</h2><p class="lead">Sex sätt att veta att det passar innan paketet kommer.</p></div></div><div class="bento rv">' + TOOLS.map(function (t) { return '<a class="tool" data-tilt="3.5" href="#' + t[0] + '"><img src="' + IMG + t[4] + '.webp" alt="' + t[5] + '" loading="lazy" decoding="async"><h3>' + t[1] + "</h3><p>" + t[2] + '</p><span class="go">' + t[3] + "</span></a>"; }).join("") + "</div></div></section>" +
      '<section class="block"><div class="wrap"><div class="banner rv"><div class="stack"><span class="eyebrow">' + D.MONTHS[m] + ", just nu</span><h2>" + esc(s.h) + '</h2><p class="lead">' + esc(s.p) + '</p><div class="ctas"><a class="btn sun" href="#sasong">Öppna säsongskalendern</a></div></div><div class="bimg">' + limg(winter ? "hem-vinter" : "hem-regn", winter ? "Samojed i lingonrött täcke i en snöig björkskog" : "Springerspaniel i marinblå regnjacka som hoppar över en vattenpöl") + '</div></div></div></section>' +
      '<section class="block sage wave"><div class="wrap"><div class="split rv"><div class="split-img">' + limg("hem-garanti", "Person som kontrollerar passformen på en grön sele på en whippet") + '</div><div class="stack"><span class="eyebrow">Passformsgaranti</span><h2>Fel storlek? Byt utan kostnad.</h2><p class="lead">Första storleksbytet är alltid gratis. Vi skickar returetiketten och den nya storleken samma dag som returen skannas in.</p><ul class="ticks"><li>Storleken räknas ut från måtten i Djurpasset.</li><li>Hamnar du mellan två storlekar säger vi det.</li><li>Ångerrätt i 14 dagar enligt lag, öppet köp i 30.</li></ul><div class="ctas"><a class="btn pri" href="#storleksguiden">Öppna Storleksguiden</a><a class="btn ghost" href="#ordrar">Byt storlek på en order</a></div></div></div></div></section>' +
      (b && b.days <= 45 ? '<section class="block tight"><div class="wrap"><div class="banner berry rv"><div class="stack"><span class="eyebrow">Födelsedag</span><h2>' + esc(c.name) + " fyller&nbsp;" + b.age + "&nbsp;år " + (b.days === 0 ? "i&nbsp;dag" : b.days === 1 ? "i&nbsp;morgon" : "om&nbsp;" + b.days + "&nbsp;dagar") + '.</h2><p class="lead">Födelsedagspaketet väljs efter storlek och allergier i Djurpasset. Eller ge bort ett porträtt som håller längre än tårtan.</p><div class="ctas"><a class="btn sun" href="#p-fodelsedagspaket">Se födelsedagspaketet</a><a class="btn ghost" href="#studion">Beställ ett porträtt</a></div></div><div class="bimg">' + limg("hem-fodelse", "Corgi i röd bandana framför en liten födelsedagstårta med ett ljus") + "</div></div></div></section>" : "") +
      (window.T && window.T.omsorgHome ? window.T.omsorgHome(c) : "") + acctBlock() +
      '<section class="final">' + limg("hem-final", "En person och en golden retriever på en brygga vid en sjö i solnedgången") + '<div class="wrap"><h2>Gjort för just ditt husdjur.</h2><div class="ctas"><a class="btn pri" href="#studion">Prova på ditt husdjur</a>' + passCta + "</div></div></section>";
  };
  function acctBlock() {
    var a = S.acct, c = cur();
    return '<section class="block tight"><div class="wrap"><div class="acctband rv"><div class="stack"><span class="eyebrow">' + (a ? "Mitt konto" : "Tufsa-konto") + "</span><h2>" + (a ? "Hej, " + esc(a.name) + ". Allt finns kvar." : "Spara " + esc(c.name) + ", dina bilder och önskelistan.") + '</h2><p class="lead">' + (a ? "Djurpasset, bilderna från Prova hemma, önskelistan och ordrarna ligger på kontot, på mobilen och på datorn." : "Ett konto tar en halv minut. Då finns Djurpasset, bilderna du provat hemma och önskelistan kvar på alla dina enheter.") + '</p><div class="ctas">' + (a ? '<a class="btn pri" href="#konto">Till Mitt konto</a><a class="btn ghost" href="#onskelista">Önskelistan</a>' : '<button class="btn pri" data-act="acctOpen">Skapa konto</button><a class="btn ghost" href="#kundservice">Frågor och kundservice</a>') + '</div></div><ul class="acctband-l">' + [["Rätt storlek överallt", "Måtten i Djurpasset väljer storlek i hela butiken."], ["Bilder i din egen miljö", "Spara före och efter från Studion och Prova hemma och jämför i lugn och ro."], ["Bevaka pris och lager", "Vi säger till när något på önskelistan blir billigare."], ["Byt storlek själv", "Följ paketet och byt storlek utan att mejla någon."]].map(function (x) { return "<li><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") + "</ul></div></div></section>";
  }
  ACT.wait = function (f) { S.wait = true; S.mail = $("input", f).value; save(); render(); toast("Du står på väntelistan"); };

  /* Startfilmen: en sömlös loop som spelas som vanlig video, så att webbläsaren avkodar den jämnt på grafikkortet.
     Skrollningen styr bara texterna ovanpå och en lätt inzoomning. Stående skärmar får en stående version, stora skärmar 4K. */
  function pauseBtn() {
    var b = $(".sf-pause"); if (!b) return;
    b.hidden = !!($("#sf") && matchMedia("(prefers-reduced-motion: reduce)").matches) || !!(navigator.connection || {}).saveData;
    b.setAttribute("aria-label", S.filmOff ? "Spela filmen" : "Pausa filmen");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (S.filmOff ? '<path d="M8 5.5v13l11-6.5z"/>' : '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>') + "</svg>";
  }
  ACT.filmPause = function () {
    var v = $("#sf video"); if (!v) return; S.filmOff = !S.filmOff; save(); pauseBtn();
    if (S.filmOff) v.pause(); else { var q = v.play(); if (q && q.catch) q.catch(function () { }); }
  };
  AFTER.hem = function () {
    var sf = $("#sf"); if (!sf) return;
    var vid = $("video", sf), media = $(".sf-media", sf), bands = $$(".band", sf), prog = $(".sf-prog", sf), cue = $(".sf-cue", sf), fin = $(".final>img"), finBox = $(".final");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, lite = (navigator.connection || {}).saveData, dead = false, raf = 0, io = null;
    function play() { if (S.filmOff) return; var q = vid.play(); if (q && q.catch) q.catch(function () { }); }
    pauseBtn();
    if (reduce || lite) sf.classList.add("static");
    else {
      var tall = matchMedia("(orientation: portrait)").matches, px = Math.max(innerWidth, innerHeight) * (devicePixelRatio || 1) * 1.07;
      /* Filmen finns i flera upplösningar. Skärmen får den minsta som är minst lika stor som den (med marginal för
         inzoomningen vid skrollning). AV1 ger samma skärpa med hälften så stor fil och används bara när webbläsaren
         säger att den spelar den mjukt och strömsnålt, annars H.264. */
      var pick = function () {
        if (tall) return Promise.resolve("hero-mobil.mp4");
        var big = px > 2700, h264 = big ? "hero-4k.mp4" : px > 1500 ? "hero-1440.mp4" : "hero-1080.mp4";
        var mc = navigator.mediaCapabilities;
        if (!mc || !mc.decodingInfo) return Promise.resolve(h264);
        return mc.decodingInfo({ type: "file", video: { contentType: 'video/mp4; codecs="av01.0.12M.10"', width: big ? 3840 : 2560, height: big ? 2160 : 1440, bitrate: big ? 11e6 : 5.5e6, framerate: 24 } })
          .then(function (r) { return r.supported && r.smooth && r.powerEfficient ? (big ? "hero-2160-av1.mp4" : "hero-1440-av1.mp4") : h264; }, function () { return h264; });
      };
      /* Filmen hämtas först när sidan har laddat klart: stillbilden syns direkt och resten av sidan går före. */
      var load = function () { if (dead) return; pick().then(function (f) { if (dead) return; vid.src = "assets/video/" + f; play(); }); };
      vid.addEventListener("playing", function () { vid.classList.add("ready"); }, { once: true });
      if (document.readyState === "complete") load(); else addEventListener("load", function () { setTimeout(load, 120); }, { once: true });
      /* Filmen pausar när den inte syns, så att den inte drar batteri längre ner på sidan. */
      if (window.IntersectionObserver) { io = new IntersectionObserver(function (e) { if (dead) return; if (e[0].isIntersecting) play(); else vid.pause(); }); io.observe(sf); }
    }
    function paint() {
      raf = 0; if (dead) return;
      var r = sf.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, sf.offsetHeight - innerHeight)));
      document.body.classList.toggle("over", r.bottom > 80);
      document.body.classList.toggle("over-glass", r.bottom > 80 && r.bottom < innerHeight - 4);
      bands.forEach(function (b) {
        var a = +b.dataset.in, z = +b.dataset.out, o = Math.max(0, Math.min(1, (p - a) / .05, (z - p) / .05));
        b.style.opacity = o; b.style.visibility = o ? "visible" : "hidden"; b.style.transform = reduce ? "" : "translateY(" + (1 - o) * (p < a + .05 ? 26 : -26) + "px)";
      });
      prog.style.transform = "scaleX(" + p + ")"; cue.style.opacity = p > .02 ? 0 : 1;
      if (!reduce) media.style.transform = "scale(" + (1 + p * .07).toFixed(4) + ")";
      if (fin && !reduce) { var fr = finBox.getBoundingClientRect(); if (fr.top < innerHeight && fr.bottom > 0) fin.style.transform = "translateY(" + (-(fr.top / innerHeight) * 6 - 6) + "%)"; }
    }
    function read() { if (!raf && !dead) raf = requestAnimationFrame(paint); }
    addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    cleanups.push(function () { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); removeEventListener("scroll", read); removeEventListener("resize", read); document.body.classList.remove("over", "over-glass"); try { vid.pause(); } catch (e) { } });
    paint();
  };

  /* ---------- BUTIK ---------- */
  var shop = { a: "", cat: "", fit: false, sort: "rek", q: "", sz: "", fam: "", mt: "chest", mv: 0, pmin: null, pmax: null, sheet: false, mm: true };
  ACT.shopMM = function () { shop.mm = !shop.mm; render(); };
  /* färgprick på ett modellkort: byt färg direkt på djuret utan att lämna butiken */
  ACT.mmCardCol = function (el) { var p = prod(el.dataset.id), ci = +el.dataset.ci, a = el.closest(".pc"), w = who(p), box = a && a.querySelector(".mmv"); if (!box) return; var on = box.querySelector(".pc-on"); box.innerHTML = onModel(w, p, ci, { ar: 0.8, z: 1 }); if (on) box.appendChild(on); a.querySelectorAll(".minidots i").forEach(function (i, n) { i.classList.toggle("on", n === ci); }); };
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
  function famOf(k) { var f = FAM.filter(function (x) { return x[3].indexOf(k.n) >= 0; })[0]; return f ? f[0] : famHex(k.hex); }
  var MT = [["chest", "Bröstomfång", "cm"], ["neck", "Halsomfång", "cm"], ["back", "Rygglängd", "cm"], ["weight", "Vikt", "kg"]];
  var LET = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  function measOfKey(k) { return /chest/.test(k) ? "chest" : /neck/.test(k) ? "neck" : /back/.test(k) ? "back" : "weight"; }
  function fitsMeasure(p, mt, v) {
    if (!p.sz || measOfKey(p.sz) !== mt) return false;
    var t = D.SIZES[p.sz === "chest" && p.a === "katt" ? "catchest" : p.sz] || {};
    return (p.sizes || Object.keys(t)).some(function (z) { return t[z] && v >= t[z][0] && v <= t[z][1]; });
  }
  function petVal(c, mt) { return mt === "chest" ? c.chest : mt === "neck" ? c.neck : mt === "back" ? c.back : c.weight; }
  function norm(t) { return String(t || "").toLowerCase(); }
  function passes(p, c, q, skip) {
    if (shop.a && p.a !== shop.a && p.a !== "alla") return false;
    if (shop.cat && p.cat !== shop.cat) return false;
    if (skip !== "fit" && shop.fit) { var f = fit(p, c); if (f.no || f.none || f.warn) return false; }
    if (skip !== "sz" && shop.sz && !(p.sizes && p.sizes.indexOf(shop.sz) >= 0)) return false;
    if (skip !== "mt" && shop.mt && shop.mv > 0 && !fitsMeasure(p, shop.mt, shop.mv)) return false;
    if (skip !== "fam" && shop.fam && !p.col.some(function (k) { return famOf(k) === shop.fam; })) return false;
    if (skip !== "pris" && ((shop.pmin != null && p.pr < shop.pmin) || (shop.pmax != null && p.pr > shop.pmax))) return false;
    if (q && q.split(/\s+/).some(function (w) { return norm([p.n, p.d, p.t.join(" "), p.m, p.col.map(function (k) { return k.n; }).join(" "), (D.CATS.filter(function (k) { return k.id === p.cat; })[0] || {}).n].join(" ")).indexOf(w) < 0; })) return false;
    return true;
  }
  function shopList(skip) {
    var c = cur(), q = norm(shop.q).trim();
    var list = D.P.filter(function (p) { return passes(p, c, q, skip); });
    if (skip) return list;
    if (shop.sort === "low") list.sort(function (a, b) { return a.pr - b.pr; });
    if (shop.sort === "high") list.sort(function (a, b) { return b.pr - a.pr; });
    if (shop.sort === "rek") list.sort(function (a, b) { var fa = fit(a, c), fb = fit(b, c); return (fa.no || fa.none ? 1 : 0) - (fb.no || fb.none ? 1 : 0) || (b.best || 0) - (a.best || 0); });
    return list;
  }
  function nFilters() { return (shop.fit ? 1 : 0) + (shop.sz ? 1 : 0) + (shop.mt && shop.mv > 0 ? 1 : 0) + (shop.fam ? 1 : 0) + (shop.pmin != null || shop.pmax != null ? 1 : 0); }
  function priceBounds() {
    var l = D.P.filter(function (p) { return (!shop.a || p.a === shop.a || p.a === "alla") && (!shop.cat || p.cat === shop.cat); }), st = (!window.TS || !TS.on || TS.currency === "SEK") ? 10 : 1;
    if (!l.length) return { lo: 0, hi: 1000, st: st };
    var lo = Math.min.apply(null, l.map(function (p) { return p.pr; })), hi = Math.max.apply(null, l.map(function (p) { return p.pr; }));
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi <= lo) hi = lo + st;
    return { lo: lo, hi: hi, st: st };
  }
  function nProd(n) { return n + (n === 1 ? " produkt" : " produkter"); }
  function shopGrid(list) { var c = cur(), any = shop.q || nFilters(); return list.length ? '<div class="grid">' + list.map(card).join("") + "</div>" : '<div class="panel acct-empty"><div><h3>Inget matchar just nu.</h3><p>' + (shop.q ? "Inget i sortimentet matchar ”" + esc(shop.q) + "”. " : "") + (any ? "Ta bort ett filter, så visas fler produkter." : "Inget i den här kategorin passar " + esc(c.name) + " just nu.") + '</p></div>' + (any ? '<button class="btn ghost sm" data-act="shopClear">Rensa filtren</button>' : "") + "</div>"; }
  function liveCount(l) { var t = nProd(l.length); $("#shopN").textContent = t; var sb = $("#fsShow"); if (sb) sb.textContent = "Visa " + t; }
  ON.shopQ = function (el) { shop.q = el.value; var l = shopList(); $("#shopRes").innerHTML = shopGrid(l); liveCount(l); reveal(); };
  ACT.shopClear = function () { shop.q = ""; shop.sz = ""; shop.fam = ""; shop.fit = false; shop.mv = 0; shop.pmin = shop.pmax = null; render(); };
  ACT.shopCat = function (el) { shop.cat = el.dataset.cat; shop.a = ""; go("butik"); };
  ACT.shopSet = function (el) { var k = el.dataset.k; shop[k] = shop[k] === el.dataset.v && /sz|fam/.test(k) ? "" : el.dataset.v; if (k === "a" || k === "cat") shop.sz = ""; render(); };
  ACT.shopOff = function (el) { var k = el.dataset.k; if (k === "pris") shop.pmin = shop.pmax = null; else if (k === "mt") shop.mv = 0; else if (k === "fit") shop.fit = false; else shop[k] = ""; render(); };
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
  V.butik = function () {
    var c = cur(), list = shopList(), n = nFilters();
    function fb(k, v, label) { return '<button data-act="shopSet" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (shop[k] === v) + '">' + label + "</button>"; }
    var catN = shop.cat ? D.CATS.filter(function (k) { return k.id === shop.cat; })[0].n : "Hela butiken";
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
    /* pris: ett reglage med två handtag inom urvalets prisspann */
    var pb = priceBounds(), x = shop.pmin != null ? Math.max(pb.lo, Math.min(shop.pmin, pb.hi)) : pb.lo, y = shop.pmax != null ? Math.min(pb.hi, Math.max(shop.pmax, pb.lo)) : pb.hi;
    var pct = function (v) { return (v - pb.lo) / (pb.hi - pb.lo) * 100 + "%"; };
    var prSec = '<section class="fsec"><h2>Pris</h2><p class="pr-out" id="prOut" aria-live="polite">' + kr(x) + " – " + kr(y) + '</p><div class="prange" style="--a:' + pct(x) + ";--b:" + pct(y) + '"><i class="pr-track" aria-hidden="true"><i></i></i><input type="range" id="pMin" min="' + pb.lo + '" max="' + pb.hi + '" step="' + pb.st + '" value="' + x + '" aria-label="Lägsta pris" data-on="shopP" data-ch="shopPc"><input type="range" id="pMax" min="' + pb.lo + '" max="' + pb.hi + '" step="' + pb.st + '" value="' + y + '" aria-label="Högsta pris" data-on="shopP" data-ch="shopPc"></div><div class="pr-ends" aria-hidden="true"><span>' + kr(pb.lo) + "</span><span>" + kr(pb.hi) + "</span></div></section>";
    /* aktiva filter som chips över resultatet */
    var act = [];
    if (shop.fit) act.push(["fit", "Passar " + c.name]);
    if (shop.mt && shop.mv > 0) act.push(["mt", mt[1] + " " + String(shop.mv).replace(".", ",") + " " + mt[2]]);
    if (shop.sz) act.push(["sz", "Storlek " + shop.sz]);
    if (shop.fam) act.push(["fam", FAM.filter(function (f) { return f[0] === shop.fam; })[0][1]]);
    if (shop.pmin != null || shop.pmax != null) act.push(["pris", kr(x) + " – " + kr(y)]);
    var actRow = act.length ? '<div class="factive" role="group" aria-label="Valda filter">' + act.map(function (a) { return '<button class="fpick" data-act="shopOff" data-k="' + a[0] + '" aria-label="Ta bort filtret ' + esc(a[1]) + '">' + esc(a[1]) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>'; }).join("") + (act.length > 1 ? '<button class="linkbtn" data-act="shopClear">Rensa alla</button>' : "") + "</div>" : "";
    var sheet = '<div class="fsheet' + (shop.sheet ? " on" : "") + '" id="fsheet"' + (shop.sheet ? ' role="dialog" aria-modal="true" aria-label="Filter"' : "") + '><div class="fs-head"><h2>Filter</h2><button class="ib" data-act="fsClose" aria-label="Stäng filtren"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="fs-body">' + szSec + famSec + prSec + '</div><div class="fs-foot"><button class="btn ghost" data-act="shopClear"' + (n ? "" : " disabled") + '>Rensa</button><button class="btn pri" data-act="fsClose" id="fsShow">Visa ' + nProd(list.length) + "</button></div></div>" + (shop.sheet ? '<div class="fs-scrim" data-act="fsClose" aria-hidden="true"></div>' : "");
    return '<div class="wrap shop-page"><header class="page-head"><span class="eyebrow">Butik</span><h1>' + catN + '.</h1><p class="lead">Under varje produkt ser du om den passar ' + esc(c.name) + ". Storleken räknas ut från Djurpasset.</p>" + exNote() + '<a class="mm-tog" href="#studion" data-act="aiOpen" data-v="djur"><span class="mm-sw on" aria-hidden="true"></span><span><b>Prova på ett foto av ' + esc(c.name) + "</b><small>I Studion lägger AI:n in plaggen</small></span></a>" + (T.sniffShop ? T.sniffShop() : "") + '</header><div class="shop"><aside class="facets" aria-label="Filter"><label class="f shop-q" for="shopQ"><span class="sr">Sök i butiken</span><input class="field" id="shopQ" type="search" data-on="shopQ" value="' + esc(shop.q) + '" placeholder="Sök i butiken" autocomplete="off"></label><div><h2>Husdjur</h2><div class="col">' + fb("a", "", "Alla") + fb("a", "hund", "Hund") + fb("a", "katt", "Katt") + '</div></div><div><h2>Kategori</h2><div class="col">' + fb("cat", "", "Alla kategorier") + D.CATS.map(function (k) { return fb("cat", k.id, k.n); }).join("") + "</div></div>" + sheet + '</aside><div><div class="bar"><span id="shopN" aria-live="polite">' + nProd(list.length) + '</span><button class="btn sm ghost ftog" id="fsTog" data-act="fsOpen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Filter' + (n ? ' <span class="pill ok">' + n + "</span>" : "") + '</button><label class="note" for="shopSort">Sortera <select class="field" id="shopSort" data-ch="shopSort" style="width:auto;min-height:40px;padding:6px 10px"><option value="rek"' + (shop.sort === "rek" ? " selected" : "") + ">Passar " + esc(c.name) + ' först</option><option value="low"' + (shop.sort === "low" ? " selected" : "") + '>Lägst pris</option><option value="high"' + (shop.sort === "high" ? " selected" : "") + ">Högst pris</option></select></label></div>" + actRow + '<div id="shopRes">' + shopGrid(list) + '</div><a class="giftteaser" href="#presentkort"><span><b>Presentkort</b> Låt mottagaren välja själv. Valfritt belopp, med en egen hälsning.</span><span class="go">Ge bort</span></a></div></div></div>';
  };

  /* ---------- PRODUKTSIDA ---------- */
  var pd = { id: null, ci: 0, size: null, like: false, v: "foto" };
  var WARN = { leksaker: "Lämna inte husdjuret ensamt med leksaken. Byt ut den när den är sliten.", godis: "Ge under uppsikt och ha alltid färskt vatten framme. Räkna av godis från dagsgivan.", kattmobler: "Montera enligt anvisningen och kontrollera skruvarna var tredje månad. Vägghyllor ska fästas i regel eller med rätt plugg.", selar: "Kontrollera passformen regelbundet, särskilt på växande husdjur. Lämna inte husdjuret utan tillsyn med selen på.", halsband: "Två fingrar ska få plats mellan halsband och hals. Katthalsband ska ha säkerhetsspänne.", reflex: "Reflexer syns bara när ljus träffar dem. Lampan innehåller laddbart batteri och får inte tuggas på." };
  ACT.pdCol = function (el) {
    pd.ci = +el.dataset.i; var p = prod(pd.id), TT = window.T || {};
    var keep = ["modell", "svav", "doris", "pa", "rum"].indexOf(pd.v) >= 0 || (pd.v === "first" && (pd.id === "nord-sele" || (p.wear && TT.aiCols && TT.aiCols(who(p).species, p.id).length)));
    if (!keep) pd.v = hasCP(p, pd.ci) ? "foto" : "skiss"; render();
  };
  var preCol = null;
  ACT.cardCol = function (el) { preCol = { id: el.dataset.id, ci: +el.dataset.ci }; lastFocus = null; go("p-" + el.dataset.id); };
  ACT.pdView = function (el) { pd.v = el.dataset.v; render(); };
  ACT.pdSize = function (el) { pd.size = el.dataset.s; render(); };
  ACT.pdLike = function () { pd.like = !pd.like; render(); };
  var ORIG = { selar: ["Portugal", "Sys i ett familjeägt textilföretag. Spännen i aluminium som inte rostar."], halsband: ["Portugal", "Sys av samma band som selarna, med spännen som inte rostar."], koppel: ["Portugal", "Samma band och spännen som selarna, så de håller lika länge."], tacken: ["Litauen", "Sys i liten serie. Tvättas i 30 grader och torkar fort."], reflex: ["Portugal", "Reflexmaterialet behåller sin effekt efter tvätt."], kattmobler: ["Sverige", "Stomme i svensk furu. Sisalrepet kan bytas när det är slitet."], baddar: ["Polen", "Överdraget går att ta av och tvätta. Fyllningen går att köpa separat."], skalar: ["Sverige", "Stengods från en keramikverkstad. Tål diskmaskin."], leksaker: ["Danmark", "Naturgummi och bomull, utan PVC och ftalater."], personligt: ["Sverige", "Tillverkas efter beställning."], godis: ["Sverige", "Ett enda protein, torkat. Varje påse visar råvarans ursprung."], skotsel: ["Sverige", "Tillverkas i Sverige."] };
  function origin(p) {
    if (p.ext) { var u = p.orig; return u ? "<p><b>Tillverkad i " + esc(u.land) + ".</b> " + esc(u.text || "") + "</p>" + (p.m ? "<p><b>Material:</b> " + esc(p.m) + ".</p>" : "") + (u.sortering ? "<p><b>När den är uttjänt:</b> " + esc(u.sortering) + "</p>" : "") : "<p>" + (p.m ? "<b>Material:</b> " + esc(p.m) + ". " : "") + "Tillverkningsland och sortering finns på förpackningen.</p>"; }
    var o = ORIG[p.cat] || ["EU", "Uppgiften finns på förpackningen."];
    return "<p><b>Tillverkad i " + o[0] + ".</b> " + esc(o[1]) + "</p><p><b>Material:</b> " + esc(p.m) + ".</p><p><b>När den är uttjänt:</b> " + (/selar|halsband|koppel|tacken|reflex|baddar/.test(p.cat) ? "lämna tyget till textilinsamling och spännen till metallåtervinningen." : "sortera den efter materialet på förpackningen.") + "</p><p class=\"note\">Exempeluppgifter i visningsversionen. I butiken står den riktiga fabriken och dess land här.</p>";
  }
  /* Flera djur i hushållet: samma produkt till alla djur den passar, med var sin storlek. */
  function flockList(p) {
    if (p.gift || p.studio || p.kind === "paket") return [];
    return pets().map(function (q) { return { q: q, f: fit(p, q) }; }).filter(function (x) { return !x.f.no && !x.f.none && (!p.sizes || x.f.size); });
  }
  function flock(p) {
    var l = flockList(p); if (l.length < 2) return "";
    return '<div class="flock"><div class="fl-avs" aria-hidden="true">' + l.map(function (x) { return avatar(x.q); }).join("") + '</div><div><b>Till hela flocken</b><span>' + l.map(function (x) { return esc(x.q.name) + (x.f.size && x.f.size !== "En storlek" ? " " + x.f.size : ""); }).join(", ") + '</span></div><button class="btn sm sun" data-act="pdFlock">Lägg i ' + l.length + " st</button></div>";
  }
  ACT.pdFlock = function () { var p = prod(pd.id), l = flockList(p); l.forEach(function (x, i) { addCart(p.id, pd.ci, x.f.size || null, "till " + x.q.name, i < l.length - 1); }); };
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
    var v = TS.variant(p, pd.ci, pd.size, w); return !(v && v.ok);
  }
  function buyBtn(p, w) {
    if (!soldOut(p, w)) return '<button class="btn pri" style="flex:1" data-act="pdAdd" id="pdMain">Lägg i varukorgen</button>';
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
  ACT.pdAdd = function () { var p = prod(pd.id); if (p.sizes && !pd.size) { toast("Välj storlek först"); return; } if (p.ext) { var v = TS.variant(p, pd.ci, pd.size, who(p)); if (!v || !v.ok) { toast(v ? "Den här finns inte i lager just nu" : "Den kombinationen finns inte"); return; } } addCart(p.id, pd.ci, pd.size); };
  function gallery(p, w, c, onPet) {
    var nord = p.id === "nord-sele", skiss = art(p, pd.ci, w, { label: p.n + " i " + c.n + (onPet ? " på " + w.name : "") }), items = [];
    if (nord) items.push(["doris", '<img src="' + IMG + "doris-" + DK[pd.ci] + '-900.webp" alt="">', '<img src="' + IMG + "doris-" + DK[pd.ci] + '.webp" alt="Exempelhunden Doris i ' + esc(p.n) + ", färg " + c.n + '">' + (w.id !== "ex-doris" ? '<span class="shot-on">Visas på Doris</span>' : "") + '<span class="wm">tufsa</span>']);
    var mo = false;
    if (mo) items.push(["modell", onModel(w, p, pd.ci, { ar: 1, z: 0.8 }), onModel(w, p, pd.ci, { ar: 1, z: 0.98, label: w.name + " i " + p.n + ", " + c.n }) + '<span class="ai-stamp">' + mmStamp(w) + '</span><a class="mm-fix" href="#modell">Byt foto</a>']);
    var own = hasCP(p, pd.ci) && !nord, TT = window.T || {}, mN = w.species === "katt" ? "Sixten" : "Doris", sh = onPet && !nord && TT.aiShot ? TT.aiShot(w.species, p.id, pd.ci) : "", rs = !onPet && p.room && TT.aiShot ? TT.aiShot("rum", p.id, pd.ci) : "";
    if (sh) items.push(["pa", '<img src="' + sh + '" alt="" loading="lazy">', '<img src="' + sh + '" alt="' + mN + " i " + esc(p.n) + ", färg " + esc(c.n) + '">' + (w.name !== mN ? '<span class="shot-on">Visas på ' + mN + "</span>" : "") + '<span class="wm">tufsa</span>']);
    items.push(["foto", thumb(p, 0, own ? pd.ci : 0), '<img src="' + psrc(p, own ? pd.ci : 0, 1) + '" alt="' + esc(p.n) + (own && p.col.length > 1 ? ", färg " + c.n : "") + '">' + (pd.ci && !nord && !own ? '<span class="ai-stamp">Bilden visar färgen ' + p.col[0].n + "</span>" : "")]);
    if (rs) items.push(["rum", '<img src="' + rs + '" alt="" loading="lazy">', '<img src="' + rs + '" alt="' + esc(p.n) + " i " + esc(c.n) + ' i ett vardagsrum"><span class="shot-on">I vårt exempelrum</span><span class="wm">tufsa</span>']);
    if (p.col.length > 1 && !nord && !own && !mo && !sh) items.push(["skiss", art(p, pd.ci, w, { noShadow: 1 }), skiss + (onPet ? "" : '<span class="ai-stamp">Ritad färgskiss, ' + esc(c.n) + "</span>") + (onPet ? '<span class="wm">tufsa</span>' : "")]);
    var cu = hasCP(p, pd.ci) ? cut(p, pd.ci) : "";
    if (cu) items.push(["svav", '<img class="cut-th" src="' + cu + '" alt="" loading="lazy">', '<div class="fv"><i class="fv-sun"></i><img class="fv-img" src="' + cu + '" alt="' + esc(p.n) + (p.col.length > 1 ? ", färg " + c.n : "") + ', frilagd"><i class="fv-sh"></i></div>']);
    var on = items.filter(function (i) { return i[0] === pd.v; })[0] || items[0];
    var tn = p.id.split("").reduce(function (a, ch) { return a + ch.charCodeAt(0); }, 0) % 5;
    return '<div class="pdp-gal t' + tn + '"><i class="pg-disc" aria-hidden="true"></i>' + STK + '<div class="stage pdp-stage lift popin' + (on[0] === "doris" ? " wide real" : on[0] === "pa" ? " real shot " + w.species : on[0] === "rum" ? " real shot rum" : on[0] === "modell" ? " mmstage" : on[0] === "svav" ? " fvs" : "") + '" data-tilt="4" style="--c:' + c.hex + '">' + on[2] + "</div>" + (items.length > 1 ? '<div class="thumbs" role="group" aria-label="Bilder">' + items.map(function (i) { return '<button style="--c:' + c.hex + '" data-act="pdView" data-v="' + i[0] + '" aria-pressed="' + (i === on) + '" aria-label="' + { doris: "På Doris", pa: "På " + mN, rum: "I ett rum", modell: "På " + esc(w.name) + "s foto", foto: "Produktbild", svav: "Frilagd, svävande", skiss: onPet ? "På " + esc(w.name) : "Färgskiss" }[i[0]] + '">' + i[1] + "</button>"; }).join("") + "</div>" : "") + "</div>";
  }
  V.produkt = function (id) {
    var p = prod(id), w = who(p), f = fit(p, w);
    if (S.seen[0] !== id) { S.seen = [id].concat(S.seen.filter(function (x) { return x !== id; })).slice(0, 12); save(); }
    if (pd.id !== id) pd = { id: id, ci: preCol && preCol.id === id ? preCol.ci : 0, size: f.size || (p.sizes && p.sizes.length === 1 ? p.sizes[0] : null), like: false, v: "first" };
    preCol = null;
    var c = p.col[pd.ci], fav = S.fav.indexOf(id) >= 0, onPet = p.wear && p.kind !== "bricka";
    var tKey = p.sz === "chest" && w.species === "katt" ? "catchest" : p.sz, tab = p.sz ? D.SIZES[tKey] : null;
    var unit = /chest/.test(p.sz || "") ? "Bröstomfång" : /neck/.test(p.sz || "") ? "Halsomfång" : /back/.test(p.sz || "") ? "Rygglängd" : "Vikt", u2 = /weight/.test(p.sz || "") ? "kg" : "cm";
    var sim = D.P.filter(function (q) { return q.id !== id && (q.cat === p.cat || (q.a === p.a && q.t.some(function (t) { return p.t.indexOf(t) >= 0; }))); })
      .map(function (q, i) { return [fit(q, who(q)).warn || (p.a !== "alla" && q.a !== "alla" && q.a !== p.a) ? 2 : q.cat === p.cat ? 0 : 1, i, q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }).slice(0, 8);
    var simH = sim.filter(function (q) { return q.cat === p.cat; }).length > 2 ? "Liknande produkter." : "Det här passar också.";
    var revs = D.REV.filter(function (r) { return !pd.like || Math.abs(A.BREEDS[r[2]].w - w.weight) < 9; });
    var ai = (onPet && wearable(p)) || (p.room && p.dim) ? '<a class="btn sun wide ai-cta" href="#studion" data-act="aiTry" data-id="' + id + '" data-ci="' + pd.ci + '"><span class="ai-spark" aria-hidden="true"></span>' + (p.room ? "Se den i ditt rum med AI" : "Se den på " + esc(w.name) + " med AI") + "</a>" : "";
    var tool = ai + (onPet ? '<a class="linkbtn pd-alt" href="#provrummet" data-act="tryThis" data-id="' + id + '" data-ci="' + pd.ci + '">Jämför med fler plagg i Provrummet</a>' : p.room ? '<a class="linkbtn pd-alt" href="#provahemma" data-act="homeThis" data-id="' + id + '" data-ci="' + pd.ci + '" data-sz="' + esc(pd.size || "") + '">Eller mät platsen själv i Prova hemma</a>' : p.studio ? '<a class="btn ghost wide" href="#studion" data-act="studioThis" data-tab="' + p.studio + '">Designa i Studion</a>' : "");
    return '<div class="wrap"><nav class="note" style="padding-top:18px" aria-label="Brödsmulor"><a href="#butik">Butik</a> / ' + esc(D.CATS.filter(function (k) { return k.id === p.cat; })[0].n) + '</nav><div class="pdp">' + gallery(p, w, c, onPet) +
      '<div class="pdp-info"><div class="stack" style="gap:10px"><span class="eyebrow">' + (p.a === "alla" ? "Hund och katt" : p.a === "hund" ? "Hund" : "Katt") + "</span><h1 style=\"font-size:clamp(30px,4vw,46px)\">" + esc(p.n) + '</h1><p class="price">' + (T.prisHtml ? T.prisHtml(p) : kr(p.pr)) + "</p>" + rating(p) + (f.warn ? '<span class="pill warn">' + esc(f.warn) + "</span>" : '<span class="pill ' + (f.no || f.none ? "no" : "ok") + '">' + esc(f.msg) + "</span>") + "</div><p>" + esc(p.d) + "</p>" +
      (p.col.length > 1 ? '<div class="stack" style="gap:8px"><b>Färg: ' + c.n + '</b><div class="dots">' + p.col.map(function (k, i) { return '<button class="dot" style="--c:' + k.hex + '" data-act="pdCol" data-i="' + i + '" aria-pressed="' + (i === pd.ci) + '" aria-label="' + k.n + '"></button>'; }).join("") + "</div></div>" : "") +
      (p.sizes && p.sizes.length > 1 ? '<div class="stack" style="gap:8px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>Storlek</b><a class="linkbtn note" href="#storleksguiden">Osäker? Öppna Storleksguiden</a></div><div class="chips">' + p.sizes.map(function (s) { var v = p.ext ? TS.variant(p, pd.ci, s, w) : null, out = v && !v.ok; return '<button class="chip' + (out ? " out" : "") + '" data-act="pdSize" data-s="' + esc(s) + '" aria-pressed="' + (pd.size === s) + '">' + esc(s) + (out ? " <small>slut just nu</small>" : f.size === s ? " <small>rekommenderad för " + esc(w.name) + "</small>" : "") + "</button>"; }).join("") + "</div></div>" : "") +
      '<div class="stack" style="gap:10px"><div style="display:flex;gap:10px">' + buyBtn(p, w) + '<button class="fav" style="position:static;border:1.5px solid var(--line);width:48px;height:48px" data-act="fav" data-id="' + id + '" aria-pressed="' + fav + '" aria-label="Spara i önskelistan">' + HEART + "</button></div>" + notifyForm(p, w) + flock(p) + tool + '<a class="askus" href="#nosa" data-act="nosaOpen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H10l-5 4z"/></svg><span>' + (p.cat === "godis" ? "Undrar du något om innehållet?" : p.sizes || p.dim ? "Osäker på storlek eller material?" : "Undrar du något om produkten?") + ' <b>Fråga Nosa</b>, som svarar direkt.</span></a></div>' +
      '<dl class="kv"><dt>Leverans</dt><dd>' + (p.studio ? "Tillverkas efter beställning inom EU. Framme <b>" + eta(5, 8) + "</b>." : "Framme <b>" + eta(2, 4) + "</b> om du beställer " + cutoff() + ". Skickas från lager i EU.") + julNote(p) + "</dd><dt>" + (p.cat === "godis" ? "Innehåll" : "Material") + "</dt><dd>" + esc(p.m) + "</dd>" + (p.dim ? "<dt>Mått</dt><dd>" + Object.keys(p.dim).map(function (k) { var d = p.dim[k]; return k + ": " + d[0] + " × " + d[1] + " × " + d[2] + " cm (b × h × d)"; }).join("<br>") + "</dd>" : "") + "<dt>Byte</dt><dd>" + (p.studio ? "Personliga produkter kan inte ångras, men vi gör om dem om något blivit fel." : p.sizes ? "Fritt storleksbyte första gången." : "30 dagars öppet köp.") + "</dd></dl>" +
      '<div class="faq">' + (tab ? "<details><summary>Storlekstabell</summary><div class=\"tscroll\"><table class=\"t\" style=\"margin-top:10px\"><thead><tr><th>Storlek</th><th>" + unit + "</th></tr></thead><tbody>" + p.sizes.map(function (s) { return '<tr class="' + (f.size === s ? "me" : "") + '"><td>' + s + (f.size === s ? " · " + esc(w.name) : "") + "</td><td>" + tab[s][0] + "–" + tab[s][1] + " " + u2 + "</td></tr>"; }).join("") + "</tbody></table></div></details>" : "") + "<details><summary>Ursprung och hållbarhet</summary>" + origin(p) + "</details><details><summary>Produktsäkerhet</summary><p>" + esc(WARN[p.cat] || "Använd produkten som den är avsedd och kontrollera den regelbundet.") + '</p><p>Tillverkare: Exempeltillverkare AB, Exempelgatan 1, 111 11 Stockholm. Ansvarig i EU: Tufsa AB. Artikelnummer TU-' + p.id.toUpperCase().slice(0, 8) + ". Uppgifterna är exempel i visningsversionen.</p></details></div></div></div>" +
      (onPet && !p.ext ? '<section class="block"><div class="head"><div><span class="eyebrow">Omdömen med kundernas egna husdjur</span><h2>Så sitter den på andra.</h2><p class="note">Exempelomdömen i visningsversionen. I butiken visas bara verifierade köp.</p></div><button class="chip" data-act="pdLike" aria-pressed="' + pd.like + '">Hundar som liknar ' + esc(petFor("hund").name) + '</button></div><div class="rev">' + (revs.length ? revs.map(function (r, i) { return '<article class="t' + (i % 5) + '"><span class="av">' + A.dog({ breed: r[2], wear: { kind: p.kind, color: c.hex } }, { noShadow: 1 }) + "</span><div><b>" + r[1] + '</b> <span class="note">· ' + A.BREEDS[r[2]].n + ", " + String(A.BREEDS[r[2]].w).replace(".", ",") + " kg</span><p>" + r[0] + "</p></div></article>"; }).join("") : '<p class="note">Inga exempelomdömen från liknande hundar.</p>') + "</div></section>" : "") +
      '<div class="trustband tick pd-tick"><div class="tick-in">' + TRUST + TRUST.replace('<ul class="trust"', '<ul class="trust" aria-hidden="true"') + "</div></div>" +
      (sim.length ? '<section class="block' + (onPet ? " tight" : "") + '"><div class="head"><div><span class="eyebrow">Mer som passar</span><h2>' + simH + '</h2></div><a class="btn ghost" href="#butik">Hela butiken</a></div></section></div><div class="shelf pd-shelf rv" data-drag>' + sim.map(pop).join("") + "</div>" : "</div>") + seenShelf(id) + '<div class="block tight"></div><div class="buybar" id="buybar" hidden><span class="bb-th">' + thumb(p, 0, pd.ci) + '</span><div><b>' + esc(p.n) + "</b><span>" + kr(p.pr) + (p.col.length > 1 ? " · " + c.n : "") + (pd.size && pd.size !== "En storlek" ? " · " + pd.size : "") + '</span></div><button class="btn pri sm" data-act="pdAdd">Lägg i varukorgen</button></div>';
  };

  AFTER.produkt = function () {
    var m = $("#pdMain"), bar = $("#buybar"); if (!m || !bar) return;
    function chk() { bar.hidden = m.getBoundingClientRect().bottom > 60; }
    addEventListener("scroll", chk, { passive: true }); cleanups.push(function () { removeEventListener("scroll", chk); }); chk();
  };

  /* ---------- KASSA ---------- */
  var pay = "swish", del = "ombud", guest = false, ko = {};
  var DEL = [["ombud", "Ombud eller paketbox", 0, 2, 4], ["hem", "Hem till dörren, kvällstid", 39, 2, 3], ["express", "Express, nästa vardag", 89, 1, 1]];
  function delOf() { return DEL.filter(function (d) { return d[0] === del; })[0]; }
  function shipFor(t) { return giftOnly() ? 0 : (t >= FREE ? 0 : SHIP) + delOf()[2]; }
  function kv(id, def) { return esc(ko[id] !== undefined ? ko[id] : def || ""); }
  ON.ko = function (el) { ko[el.id] = el.type === "checkbox" ? el.checked : el.value; if (el.id === "kGift") render(); };
  ACT.pay = function (el) { pay = el.dataset.v; render(); };
  ACT.del = function (el) { del = el.dataset.v; render(); };
  ACT.koGuest = function () { guest = true; render(); var f = $("#kNamn"); if (f) f.focus(); };
  ACT.koLogin = function () { T.acct.open(function () { ko = {}; render(); }, "Logga in, så fylls uppgifterna i."); };
  ACT.order = function (f) {
    var t = cartTotal(), ship = shipFor(t), g = $("#kGift"), sv = $("#kSpara");
    if (S.acct && sv && sv.checked) S.addr = { adr: $("#kAdr").value.slice(0, 80), post: $("#kPost").value.slice(0, 10), ort: $("#kOrt").value.slice(0, 40), tel: $("#kTel") ? $("#kTel").value.slice(0, 20) : "" };
    if (!S.acct) S.mail = $("#kMail").value;
    S.points += Math.round(t / 10);
    var o = { nr: "TU-" + String(Date.now()).slice(-6), at: Date.now(), total: t + ship, del: giftOnly() ? "mejl" : del, items: JSON.parse(JSON.stringify(S.cart)) };
    if (g && g.checked) o.gift = ($("#kMsg").value || "").slice(0, 200) || "Present";
    S.orders.unshift(o); S.orders = S.orders.slice(0, 5); S.cart = []; ko = {}; save(); go("tack");
  };
  /* Med en Shopify-butik inkopplad: varukorgen går till Shopifys säkra kassa. */
  function shopKassa() {
    var t = cartTotal(), gifts = S.cart.filter(function (i) { return prod(i.id).gift; }).length;
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kassa</span><h1>Nästan klart.</h1><p class="lead">Du betalar i ' + esc(TS.name || "butikens") + ' säkra kassa. Där väljer du leverans och betalsätt.</p>' + (TS.test ? '<p class="ex-note">Testbutik från Shopify: kassan är på låtsas, ingen betalning görs.</p>' : "") + '</header><div class="two"><div class="stack"><div class="panel stack ko-sum"><h3>Din order</h3>' + S.cart.map(function (i) { var p = prod(i.id), x = p.ext ? TS.extra(p, i.ci, i.size, who(p)) : ""; return '<div class="ko-row"><span class="th">' + thumb(p, 0, i.ci) + '</span><span>' + i.qty + " × " + esc(p.n) + '<br><span class="note">' + esc([p.col.length > 1 ? p.col[i.ci].n : "", i.size && i.size !== "En storlek" ? "storlek " + i.size : "", x].filter(Boolean).join(" · ")) + "</span></span><b>" + kr(price(i) * i.qty) + "</b></div>"; }).join("") + '<hr style="border:0;border-top:1px solid var(--line);width:100%"><div style="display:flex;justify-content:space-between"><span>Summa varor</span><b class="price">' + kr(t) + '</b></div><p class="note">Frakt räknas i kassan.</p></div>' + (gifts ? '<p class="note">Presentkort säljs inte i butiken än och följer inte med till kassan.</p>' : "") + '<button class="btn pri wide" data-act="shopPay" id="shopPay">Gå till betalningen · ' + kr(t) + '</button><p class="note">Genom att gå vidare godkänner du <a href="#villkor">villkoren</a>.</p></div></div></div>';
  }
  ACT.shopPay = function (el) {
    el.disabled = true; el.textContent = "Öppnar kassan…";
    TS.checkout(S.cart.map(function (i) { return { p: prod(i.id).ext ? prod(i.id) : null, id: i.id, ci: i.ci, size: i.size, qty: i.qty, note: i.note }; }), cur()).then(function (r) {
      location.assign(r.url);
    }).catch(function (e) { el.disabled = false; el.textContent = "Försök igen"; toast("Kassan gick inte att öppna: " + e.message); });
  };
  V.kassa = function () {
    if (shopOn() && S.cart.length) return shopKassa();
    if (!S.cart.length) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Varukorg</span><h1>Varukorgen är tom.</h1><p class="lead">Här är några saker som passar ' + esc(cur().name) + ', med rätt storlek redan vald.</p></header>' + emptyCart(false) + '<div class="block tight"></div></div>';
    var t = cartTotal(), ship = shipFor(t), sized = S.cart.some(function (i) { return i.size; }), a = S.acct, ad = S.addr || {}, go1 = giftOnly(), d = delOf();
    var who = a ? '<div class="ko-who"><span class="pp-i">' + esc((a.name || "K").charAt(0).toUpperCase()) + "</span><span><b>Inloggad som " + esc(a.name) + "</b><small>Ordern sparas på ditt konto.</small></span></div>"
      : guest ? "" : '<div class="ex-note ko-in"><span><b>Har du ett konto?</b> Logga in, så fylls namn och adress i och ordern sparas på kontot.</span><span class="acts"><button type="button" class="btn sm pri" data-act="koLogin">Logga in</button><button type="button" class="btn sm ghost" data-act="koGuest">Fortsätt som gäst</button></span></div>';
    var gift = ko.kGift;
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kassa</span><h1>Nästan klart.</h1><p class="ex-note">Visningsversion: ingen betalning görs och inga uppgifter skickas.</p></header><div class="two"><form class="stack" data-act="order">' + who +
      '<div class="panel stack"><h3>' + (go1 ? "Dina uppgifter" : "Leverans") + '</h3><div class="row"><label class="f" for="kNamn">Namn<input class="field" id="kNamn" data-on="ko" autocomplete="name" required value="' + kv("kNamn", a ? a.name : "") + '"></label><label class="f" for="kMail">E-post<input class="field" id="kMail" data-on="ko" type="email" autocomplete="email" required value="' + kv("kMail", a ? a.mail : S.mail) + '"></label></div>' +
      (go1 ? '<p class="note">Presentkortet skickas via e-post direkt efter köpet. Ingen frakt.</p>' :
      '<label class="f" for="kAdr">Gatuadress<input class="field" id="kAdr" data-on="ko" autocomplete="street-address" required value="' + kv("kAdr", ad.adr) + '"></label><div class="row"><label class="f" for="kPost">Postnummer<input class="field" id="kPost" data-on="ko" inputmode="numeric" autocomplete="postal-code" required value="' + kv("kPost", ad.post) + '"></label><label class="f" for="kOrt">Ort<input class="field" id="kOrt" data-on="ko" autocomplete="address-level2" required value="' + kv("kOrt", ad.ort) + '"></label></div><label class="f" for="kTel">Mobilnummer<input class="field" id="kTel" data-on="ko" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" aria-describedby="kTelN" value="' + kv("kTel", ad.tel) + '"><small class="note" id="kTelN">Så att du får ett sms när paketet är framme.</small></label>' + (a ? '<label class="check"><input type="checkbox" id="kSpara" data-ch="ko"' + (ko.kSpara === false ? "" : " checked") + "> Spara adressen på mitt konto till nästa gång</label>" : "") +
      '<div class="stack" style="gap:8px"><b>Leveranssätt</b><div class="delopts" role="radiogroup" aria-label="Leveranssätt">' + DEL.map(function (x) { var c2 = (t >= FREE ? 0 : SHIP) + x[2]; return '<button type="button" role="radio" class="delopt" data-act="del" data-v="' + x[0] + '" aria-checked="' + (del === x[0]) + '"><span><b>' + x[1] + "</b><small>Framme " + eta(x[3], x[4]) + "</small></span><b>" + (c2 ? kr(c2) : "Fri frakt") + "</b></button>"; }).join("") + '</div><p class="note">' + (t >= FREE ? "Fri frakt till ombud, eftersom ordern är över " + FREE + " kr." : "Fri frakt till ombud över " + FREE + " kr.") + (S.cart.some(function (i) { return prod(i.id).studio; }) ? " Personliga produkter tar 5–8 vardagar och kommer i ett eget paket." : "") + "</p></div>" +
      '<label class="check"><input type="checkbox" id="kGift" data-ch="ko"' + (gift ? " checked" : "") + '> Det här är en present</label>' + (gift ? '<label class="f" for="kMsg">Hälsning på kortet i paketet<textarea class="field" id="kMsg" data-on="ko" rows="2" maxlength="200" placeholder="Grattis på födelsedagen, Doris!">' + kv("kMsg") + '</textarea></label><p class="note">Vi slår in paketet och skickar ingen prislapp. Det kostar inget.</p>' : "")) +
      '</div><div class="panel stack"><h3>Betalning</h3><div class="chips" role="group" aria-label="Betalsätt">' + [["swish", "Swish"], ["klarna", "Klarna"], ["kort", "Kort"]].map(function (k) { return '<button type="button" class="chip" data-act="pay" data-v="' + k[0] + '" aria-pressed="' + (pay === k[0]) + '">' + k[1] + "</button>"; }).join("") + '</div><p class="note">' + { swish: "Du godkänner köpet i Swish-appen.", klarna: "Betala direkt, om 30 dagar eller dela upp hos Klarna.", kort: "Visa, Mastercard och American Express. Kortuppgifterna hanteras av betalväxeln." }[pay] + '</p></div><button class="btn pri">Slutför köpet · ' + kr(t + ship) + '</button><p class="note">Genom att slutföra köpet godkänner du <a href="#villkor">villkoren</a>.</p></form><div class="panel stack ko-sum"><h3>Din order</h3>' + S.cart.map(function (i) { var p = prod(i.id); return '<div class="ko-row"><span class="th">' + thumb(p, 0, i.ci) + '</span><span>' + i.qty + " × " + esc(p.n) + '<br><span class="note">' + esc([p.col.length > 1 ? p.col[i.ci].n : "", i.size, i.note].filter(Boolean).join(" · ")) + "</span></span><b>" + kr(price(i) * i.qty) + "</b></div>"; }).join("") + '<hr style="border:0;border-top:1px solid var(--line);width:100%"><div style="display:flex;justify-content:space-between"><span>' + (go1 ? "Frakt" : esc(d[1])) + "</span><span>" + (ship ? kr(ship) : "Fri frakt") + '</span></div><div style="display:flex;justify-content:space-between"><b>Att betala</b><b class="price" style="font-size:24px">' + kr(t + ship) + '</b></div><p class="note">Varav moms ' + kr((t + ship) * 0.2) + "." + (go1 ? "" : " Framme " + eta(d[3], d[4]) + ".") + "</p>" + (sized ? '<p class="pill ok">Fritt storleksbyte ingår</p>' : "") + '<p class="note">Du tjänar ' + Math.round(t / 10) + " tufspoäng på köpet.</p>" + '<a class="askus" href="#kundservice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H10l-5 4z"/></svg><span>Frågor om ordern? Mejla <b>support@tufs.se</b>, vi svarar inom ett dygn på vardagar.</span></a></div></div><div class="block tight"></div></div>';
  };
  V.tack = function () {
    var c = cur(), o = S.orders[0], rows = "", od = (o && DEL.filter(function (x) { return x[0] === o.del; })[0]) || DEL[0];
    if (o) rows = '<div class="panel stack tk-order"><div class="tk-h"><h2>Din order</h2><span class="note">Ordernummer <b>' + esc(o.nr) + "</b></span></div>" + o.items.map(function (i) { var p = prod(i.id); if (!p) return ""; return '<div class="ci"><div class="th">' + thumb(p, 0, i.ci) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + esc([p.col.length > 1 && p.col[i.ci] ? p.col[i.ci].n : "", i.size && i.size !== "En storlek" ? "storlek " + i.size : "", i.note, i.qty > 1 ? i.qty + " st" : ""].filter(Boolean).join(" · ")) + "</p></div><b>" + kr(price(i) * i.qty) + "</b></div>"; }).join("") +
      '<div class="tk-sum"><span>Summa med frakt</span><b class="price">' + kr(o.total) + '</b></div><p class="note">' + (o.del === "mejl" ? "Presentkortet skickas via e-post." : "Beräknas vara framme <b>" + eta(od[3], od[4]) + "</b>. Första storleksbytet är gratis.") + "</p></div>";
    var next = '<div class="tk-next"><a class="omh-c t0" href="#omsorg" data-act="omGo" data-t="vakt"><b>Gör ett vaktkort</b><span>Mat, rutiner och nödkontakt på ett kort till den som passar ' + esc(c.name) + '.</span><i aria-hidden="true">' + ARROW + '</i></a><a class="omh-c t1" href="#studion"><b>Prova nästa plagg</b><span>Lägg in ett foto i Studion och se hur det sitter innan du köper.</span><i aria-hidden="true">' + ARROW + '</i></a><a class="omh-c t2" href="#omsorg" data-act="omGo" data-t="pamin"><b>Slå på påminnelser</b><span>Klor, mått och vaccin i din egen kalender.</span><i aria-hidden="true">' + ARROW + "</i></a></div>";
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Visningsversion</span><h1>Tack. Så här ser bekräftelsen ut.</h1><p class="lead">Inget köp gjordes. I den riktiga butiken får du ett mejl med spårning för varje paket och en länk för storleksbyte.</p>' + (o ? "<p>Du har nu " + S.points + " tufspoäng på Mitt konto.</p>" : "") + '<div class="ctas"><a class="btn pri" href="#ordrar">Följ ordern</a><a class="btn ghost" href="#butik">Fortsätt handla</a></div></header>' + (rows ? '<div class="tk">' + rows + '<div class="stack"><h2 class="tk-t">Medan du väntar</h2>' + next + "</div></div>" : "") + '<div class="block tight"></div></div>';
  };

  /* ---------- ORDRAR OCH STORLEKSBYTE ---------- */
  var EXO = { nr: "TU-EXEMPEL", ex: 1, at: Date.now() - 2.2 * 864e5, total: 528, items: [{ id: "nord-sele", ci: 1, size: "M", qty: 1 }, { id: "lax-godis", ci: 0, size: null, qty: 1 }] }, sw = null;
  var STEPS = ["Beställd", "Packas", "Skickad", "Hos ombudet"];
  function orders() { return S.orders.length ? S.orders : [EXO]; }
  V.ordrar = function () {
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Ordrar och byten</span><h1>Följ paketet. Byt storlek.</h1><p class="lead">Här ser du var paketet är och byter storlek utan att mejla någon. Första storleksbytet är gratis.</p>' + (S.orders.length ? "" : '<div class="ex-note"><span><b>Det här är en exempelorder.</b> Gör ett provköp i kassan, så dyker din egen order upp här.</span><a class="btn sm pri" href="#butik">Till butiken</a></div>') + "</header>" +
      orders().map(function (o, n) {
        var st = Math.min(3, Math.floor((Date.now() - o.at) / 864e5)), d = new Date(o.at);
        return '<section class="panel stack order"><div class="order-top"><div><span class="eyebrow">Order ' + o.nr + '</span><h2>' + (st === 3 ? "Paketet väntar hos ombudet." : st === 2 ? "Paketet är på väg." : st === 1 ? "Vi packar din order." : "Tack, vi har fått din order.") + '</h2></div><div class="order-r"><p class="note">Beställd ' + d.getDate() + " " + D.MONTHS[d.getMonth()].toLowerCase() + " · " + kr(o.total) + '</p><a class="linkbtn" href="#angra/' + esc(o.nr) + '">Ångra köp</a></div></div><ol class="track">' + STEPS.map(function (t, i) { return '<li class="' + (i < st ? "done" : i === st ? "now" : "") + '"' + (i === st ? ' aria-current="step"' : "") + "><i></i><span>" + t + "</span></li>"; }).join("") + "</ol>" +
          o.items.map(function (it, i) {
            var p = prod(it.id); if (!p) return "";
            var can = it.size && p.sizes && p.sizes.length > 1;
            return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + thumb(p, 0, it.ci) + "</a><div><b>" + it.qty + " × " + esc(p.n) + '</b><p class="note">' + esc([p.col.length > 1 ? p.col[it.ci].n : "", it.size && it.size !== "En storlek" ? "storlek " + it.size : ""].filter(Boolean).join(" · ")) + "</p></div><div class=\"acts\">" + (it.ang ? '<span class="pill">Ånger skickad</span>' : it.swap ? '<span class="pill ok">Byte till ' + it.swap + " registrerat</span>" : can ? '<button class="btn sm ghost" data-act="swapOpen" data-o="' + n + '" data-i="' + i + '">Byt storlek</button>' : '<span class="note">30 dagars öppet köp</span>') + "</div></div>";
          }).join("") + '<p class="note">Visningsversion: spårningen är ett exempel och inget paket skickas.</p></section>';
      }).join("") +
      '<section class="block"><div class="steps"><div><b>Välj ny storlek</b><span class="note">Vi föreslår storleken utifrån måtten i Djurpasset.</span></div><div><b>Lämna paketet hos ombud</b><span class="note">Returetiketten kommer via mejl och kostar inget första gången.</span></div><div><b>Den nya storleken skickas</b><span class="note">Samma dag som returen skannas in hos ombudet.</span></div></div></section></div>';
  };
  function swapModal() {
    var o = orders()[sw.o], it = o.items[sw.i], p = prod(it.id), w = who(p), f = fit(p, w);
    modal('<span class="eyebrow">Storleksbyte · order ' + o.nr + "</span><h2>Byt storlek på " + esc(p.n) + '.</h2><p>Du har storlek <b>' + it.size + "</b>." + (f.size && f.size !== it.size ? " Måtten i Djurpasset pekar på <b>" + f.size + "</b> för " + esc(w.name) + "." : "") + '</p><div class="stack" style="gap:8px"><b>Ny storlek</b><div class="chips">' + p.sizes.filter(function (z) { return z !== it.size; }).map(function (z) { return '<button class="chip" data-act="swapSize" data-s="' + z + '" aria-pressed="' + (sw.size === z) + '">' + z + (f.size === z ? " <small>rekommenderad</small>" : "") + "</button>"; }).join("") + '</div></div><label class="f" for="swWhy">Vad var fel?<select class="field" id="swWhy"><option>För liten</option><option>För stor</option><option>Satt konstigt</option></select></label><button class="btn pri" data-act="swapDo"' + (sw.size ? "" : " disabled") + '>Bekräfta bytet</button><p class="note">Första storleksbytet är gratis. Visningsversion: ingen etikett skickas.</p>');
  }
  ACT.swapOpen = function (el) { var it = orders()[+el.dataset.o].items[+el.dataset.i], p = prod(it.id), f = fit(p, who(p)); sw = { o: +el.dataset.o, i: +el.dataset.i, size: f.size && f.size !== it.size ? f.size : null }; swapModal(); };
  ACT.swapSize = function (el) { sw.size = el.dataset.s; swapModal(); };
  ACT.swapDo = function () { orders()[sw.o].items[sw.i].swap = sw.size; save(); closeAll(); render(); toast("Storleksbytet till " + sw.size + " är registrerat"); };

  return { toolList: toolList, inShop: inShop, shopOn: shopOn, model: model, setModel: setModel, onModel: onModel, mmStamp: mmStamp, wearable: wearable, aff: aff, EXM: EXM, STK: STK, eta: eta, cutoff: cutoff, price: price, FREE: FREE, SHIP: SHIP, DEL: DEL, cartTotal: cartTotal, chrome: chrome, reveal: reveal, HEART: HEART, onSave: function (f) { saveHooks.push(f); }, onLeave: function (f) { cleanups.push(f); }, passCard: passCard, PAW: PAW, A: A, D: D, S: S, $: $, $$: $$, esc: esc, kr: kr, V: V, AFTER: AFTER, ACT: ACT, ON: ON, save: save, render: render, go: go, route: route, modal: modal, toast: toast, closeAll: closeAll, pets: pets, cur: cur, isEx: isEx, petFor: petFor, prod: prod, gen: gen, sizeOf: sizeOf, fit: fit, fitLine: fitLine, art: art, card: card, avatar: avatar, who: who, bday: bday, age: age, breedName: breedName, addCart: addCart, thumb: thumb, cut: cut, cutDim: cutDim, hasCP: hasCP, psrc: psrc, limg: limg, IMG: IMG, DK: DK, exNote: exNote, seasonPanel: seasonPanel, faq: faq, journalCards: journalCards, EX: EX, TOOLS: TOOLS, view: function () { return view; }, orders: function () { return orders(); }, ARROW: ARROW };
})();
