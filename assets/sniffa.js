/* Tufsa – Sniffa: svep fram favoriter.
   Korten är produkter som passar husdjuret: rätt art, en storlek som passar måtten och inget det inte tål.
   Höger sparar i önskelistan, vänster betyder nej tack, uppåt lägger produkten i varukorgen i rätt storlek
   och dubbeltryck (eller stjärnan) betyder Älskar: sparad och bevakad.
   Fyra lägen: Fritt, Dagens 10 (en ny kortlek varje dag), Duell (vinnaren stannar kvar) och Med en vän
   (en länk med ens favoriter som vännen sveper, så att ni ser var ni håller med).
   Varje svep sparas på profilen (S.sniff) och följer med kontot. Av svepen räknas smak, stil, svit och märken. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, D = T.D;
  var cur = T.cur, fit = T.fit, prod = T.prod, toast = T.toast, save = T.save;
  var HK = "tufsa-sniff-hint2", MK = "tufsa-sniff-match", MAXLOG = 600, ROUND = 7;
  if (!Array.isArray(S.sniff)) S.sniff = [];
  var sn = { mode: "fri", cat: "alla", price: "alla", undo: [], busy: false, duel: null, match: null, res: null, link: "" };
  try { var mm = JSON.parse(sessionStorage.getItem(MK) || "null"); if (mm && Array.isArray(mm.ids)) sn.match = mm; } catch (e) { }
  var TINT = ["var(--sage)", "var(--sky)", "var(--blush)", "#F7E6B5", "var(--soft)"];
  var SV = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>"; };
  var I = {
    no: SV('<path d="M6 6l12 12M18 6L6 18"/>'),
    yes: SV('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    cart: SV('<path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    undo: SV('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
    love: SV('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'),
    info: SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
    swap: SV('<path d="M7 7h12l-3-3M17 17H5l3 3"/>'),
    share: SV('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/>')
  };
  var PAWI = '<svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + "</svg>";
  var MODES = [["fri", "Fritt"], ["dag", "Dagens 10"], ["duell", "Duell"], ["van", "Med en vän"]];
  var PRICES = [["alla", "Alla priser"], ["lag", "Under 200 kr"], ["mid", "200–500 kr"], ["hog", "Över 500 kr"]];
  var FAM = { skog: ["gran", "oliv", "brun", "cognac", "rost"], hav: ["hav", "is", "blå", "silver"], sol: ["senap", "regngul", "guld", "orange", "neongul", "varmvit"], natt: ["natt", "grå"], mjuk: ["havre", "sand", "vit", "rosa", "roséguld", "ljung"], lingon: ["lingon", "röd"] };
  var STY = {
    skog: ["Skogsklassiker", "Gröna, bruna och rostiga toner. {n} passar lika bra i skogen som i stan, och det mesta håller i många år."],
    hav: ["Havsbris", "Blått, isigt och friskt. {n} gillar klara färger som syns på håll vid vattnet."],
    sol: ["Solstråle", "Senap, guld och regngult. {n} lyser upp varje promenad, också i novembermörkret."],
    natt: ["Stadsflanör", "Svart, grått och stilrent. {n} väljer det diskreta som passar till allt."],
    mjuk: ["Mjukis", "Havre, sand och mjuka pasteller. {n} gillar det ljusa, lugna och ombonade."],
    lingon: ["Lingonhjärta", "Rött och kaxigt. {n} vill synas, och gör det med stil."]
  };
  var STYK = {
    skog: "Gröna, bruna och rostiga toner. {n} passar lika bra i fönsterkarmen som högst upp i klösträdet, och det mesta håller i många år.",
    hav: "Blått, isigt och friskt. {n} gillar svala färger som får solfläcken på golvet att lysa.",
    sol: "Senap, guld och regngult. {n} lyser upp hela vardagsrummet, också i novembermörkret.",
    natt: "Svart, grått och stilrent. {n} väljer det diskreta som passar till allt.",
    mjuk: "Havre, sand och mjuka pasteller. {n} gillar det ljusa, lugna och ombonade.",
    lingon: "Rött och kaxigt. {n} vill synas, och gör det med stil."
  };
  var FLAV = [[["baddar", "tacken", "kattmobler", "hemma"], "som älskar mys"], [["selar", "koppel", "reflex", "halsband", "resa", "traning"], "med äventyrslust"], [["leksaker", "godis", "foder"], "med lekfull nos"], [["personligt", "skotsel", "skalar"], "med sinne för detaljer"]];
  var BADGES = [
    ["forsta", "Första nosen", "Ditt första svep", function (s) { return s.sw >= 1; }],
    ["samlare", "Samlaren", "10 sparade favoriter", function (s) { return s.lk >= 10; }],
    ["karlek", "Kärlek vid första nos", "Första Älskar", function (s) { return s.lv >= 1; }],
    ["dagens", "Dagens 10", "Klarade dagens kortlek", function (s) { return s.dayDone; }],
    ["duell", "Duellanten", "10 avgjorda dueller", function (s) { return s.du >= 10; }],
    ["sparhund", "Spårhund", "50 svep", function (s) { return s.sw >= 50; }],
    ["svit", "Veckosviten", "Sniffat 7 dagar i rad", function (s) { return s.max >= 7; }],
    ["match", "Matchmakaren", "Första matchen med en vän", function (s) { return s.mt >= 1; }],
    ["blodhund", "Blodhund", "200 svep", function (s) { return s.sw >= 200; }]
  ];
  function catName(id) { return (D.CATS.filter(function (x) { return x.id === id; })[0] || { n: id }).n; }
  function lower(s) { return String(s || "").toLowerCase(); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function dayKey(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayStart() { var d = new Date(); d.setHours(0, 0, 0, 0); return +d; }
  function priceOk(p) { var x = p.pr; return sn.price === "alla" || (sn.price === "lag" ? x < 200 : sn.price === "mid" ? x >= 200 && x <= 500 : x > 500); }
  function calm() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function buzz(v) { try { if (navigator.vibrate) navigator.vibrate(v === 3 ? [12, 50, 12] : 10); } catch (e) { } }
  function family(cn) { for (var k in FAM) if (FAM[k].indexOf(cn) >= 0) return k; return ""; }

  /* ---------- smak: vad kunden har gillat för den här arten ---------- */
  function mitt(e, c) { return e.sp === c.species && (!e.pet || e.pet === c.id || !S.pets.some(function (p) { return p.id === e.pet; })); }
  function post(id, ci, v, c, m) { var r = { id: id, ci: ci, v: v, sp: c.species, at: Date.now() }; if (!c.ex) r.pet = c.id; for (var k in m) r[k] = m[k]; return r; }
  function taste(pet) {
    var cat = {}, col = {}, n = 0;
    S.sniff.forEach(function (e) {
      if (!mitt(e, pet) || e.a) return; var p = prod(e.id); if (!p) return;
      var w = (e.v === 3 ? 2 : e.v > 0 ? 1 : -0.4) * (e.d ? 0.5 : 1), c = p.col && p.col[e.ci || 0];
      cat[p.cat] = (cat[p.cat] || 0) + w * 2;
      if (c) col[lower(c.n)] = (col[lower(c.n)] || 0) + w;
      if (e.v > 0 && !e.d) n++;
    });
    return { cat: cat, col: col, n: n };
  }
  function bestColor(p, t) {
    var best = 0, bs = -1e9;
    (p.col || []).forEach(function (c, i) { if (i && !T.hasCP(p, i)) return; var s = t.col[lower(c.n)] || 0; if (s > bs) { bs = s; best = i; } });
    return best;
  }
  /* e.a: kortet är tillbaka i leken efter "Sniffa igen" */
  function done(c, before) { var m = {}; S.sniff.forEach(function (e) { if (mitt(e, c) && !e.d && !e.a && (!before || (e.at || 0) < before)) m[e.id] = 1; }); return m; }
  function pool(c) {
    return D.P.filter(function (p) {
      if (p.gift || p.studio || !T.inShop(p.id)) return false;
      var f = fit(p, c); return !p.soldOut && !f.no && !f.warn && !f.none;
    });
  }
  function score(p, t, ci) { return (t.cat[p.cat] || 0) + (t.col[lower((p.col[ci] || {}).n)] || 0) + (p.best ? 1 : 0); }
  function freeDeck(c) {
    c = c || cur(); var t = taste(c), seen = done(c), day = dayKey();
    return pool(c).filter(function (p) { return !seen[p.id] && (sn.cat === "alla" || p.cat === sn.cat) && priceOk(p); })
      .map(function (p) { var ci = bestColor(p, t); return { p: p, ci: ci, s: score(p, t, ci) + (hash(p.id + day) % 100) / 60 }; })
      .sort(function (a, b) { return b.s - a.s; });
  }
  /* Dagens 10 väljs av det som fanns före i dag: samma tio kort hela dagen, helst sådant kunden inte har sett. */
  function dailyAll(c) {
    c = c || cur(); var t = taste(c), seen = done(c, dayStart()), day = dayKey();
    return pool(c).map(function (p) { return { p: p, ci: bestColor(p, t), s: (seen[p.id] ? 1000 : 0) + hash(p.id + day + c.species) % 997 }; })
      .sort(function (a, b) { return a.s - b.s; }).slice(0, 10);
  }
  function dailySwiped(c) { var m = {}, day = dayKey(); c = c || cur(); S.sniff.forEach(function (e) { if (e.dd === day && mitt(e, c)) m[e.id] = e.v; }); return m; }
  function dailyLeft(c) { var sw = dailySwiped(c); return dailyAll(c).filter(function (it) { return sw[it.p.id] === undefined; }); }
  function dailyComplete(c) { var a = dailyAll(c); return a.length > 0 && !dailyLeft(c).length; }
  function matchLeft() {
    if (!sn.match) return []; var t = taste(cur());
    return sn.match.ids.map(prod).filter(function (p) { return p && sn.match.res[p.id] === undefined; }).map(function (p) { return { p: p, ci: bestColor(p, t) }; });
  }
  function deck() { return sn.mode === "dag" ? dailyLeft() : sn.mode === "van" ? matchLeft() : freeDeck(); }
  function why(p, ci, c) {
    var t = taste(c), cn = lower((p.col[ci] || {}).n);
    if ((t.col[cn] || 0) >= 1) return "Du har gillat " + cn + " förut";
    if ((t.cat[p.cat] || 0) >= 2) return "Du har sparat fler " + lower(catName(p.cat));
    return "";
  }

  /* ---------- statistik, svit och märken: räknas ur svepen, inget extra sparas ---------- */
  function stats() {
    var s = { sw: 0, lk: 0, lv: 0, du: 0, mt: 0, days: {}, dd: {} };
    S.sniff.forEach(function (e) {
      s.days[dayKey(e.at || 0)] = 1;
      if (e.d) { if (e.v > 0) s.du++; return; }
      s.sw++; if (e.v > 0) s.lk++; if (e.v === 3) s.lv++; if (e.m && e.v > 0) s.mt++;
      if (e.dd) s.dd[e.dd] = (s.dd[e.dd] || 0) + 1;
    });
    var d = new Date(), st = 0; if (!s.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (s.days[dayKey(d)]) { st++; d.setDate(d.getDate() - 1); }
    var mx = 0, run = 0, prev = 0;
    Object.keys(s.days).sort().forEach(function (k) { var t = +new Date(k + "T12:00:00"); run = prev && t - prev < 1.5 * 864e5 ? run + 1 : 1; prev = t; if (run > mx) mx = run; });
    s.streak = st; s.max = mx;
    s.dayDone = Object.keys(s.dd).some(function (k) { return s.dd[k] >= 10; }) || dailyComplete();
    return s;
  }
  function earned() { var s = stats(); return BADGES.filter(function (b) { return b[3](s); }).map(function (b) { return b[0]; }); }

  /* ---------- stil: färgfamilj och kategori blir en stilprofil ---------- */
  function styleOf(c) {
    var t = taste(c); if (t.n < 6) return null;
    var fs = {}; Object.keys(t.col).forEach(function (k) { var f = family(k); if (f && t.col[k] > 0) fs[f] = (fs[f] || 0) + t.col[k]; });
    var f = Object.keys(fs).sort(function (a, b) { return fs[b] - fs[a]; })[0] || "mjuk";
    var gs = FLAV.map(function (g) { return g[0].reduce(function (a, k) { return a + Math.max(0, t.cat[k] || 0); }, 0); });
    var g = gs.indexOf(Math.max.apply(null, gs));
    return { key: f, name: STY[f][0], flav: FLAV[g][1], text: (c.species === "katt" ? STYK[f] : STY[f][1]).replace("{n}", c.name) };
  }
  /* bara sådant som fortfarande gillas: ett senare nej tar bort kortet */
  function likedFor(c, n) { var sist = {}; S.sniff.forEach(function (e, i) { if (mitt(e, c) && !e.d) sist[e.id] = i; }); return S.sniff.filter(function (e, i) { return mitt(e, c) && e.v > 0 && !e.d && prod(e.id) && sist[e.id] === i; }).slice(-(n || 6)).reverse(); }

  /* ---------- länkar för Med en vän ---------- */
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function clean(o) {
    if (!o || !Array.isArray(o.i)) return null;
    var ids = o.i.filter(function (id, k, a) { return typeof id === "string" && prod(id) && a.indexOf(id) === k; }).slice(0, 20);
    if (!ids.length) return null;
    return { who: String(o.w || "").slice(0, 30), pet: String(o.p || "").slice(0, 30), ids: ids, res: {} };
  }
  function whoName(m) { return m.who && m.pet ? m.who + " och " + m.pet : m.pet ? T.gen(m.pet) + " familj" : m.who || "Din vän"; }
  function me() { return S.acct && S.acct.name ? String(S.acct.name).trim().split(/\s+/)[0] : ""; }
  function inviteLink(c) { var ids = likedFor(c, 15).map(function (e) { return e.id; }); return ids.length >= 3 ? window.TUFSA_ADR.abs("sniffa/m=" + enc({ w: me(), p: c.ex ? "" : c.name, i: ids })) : ""; }
  function keepMatch() { try { if (sn.match) sessionStorage.setItem(MK, JSON.stringify(sn.match)); else sessionStorage.removeItem(MK); } catch (e) { } }
  function readArg(arg) {
    if (!arg) return;
    var a = String(arg); if (/%[0-9a-f]{2}/i.test(a)) try { a = decodeURIComponent(a); } catch (e) { }
    if (a === "dag" || a === "duell" || a === "van" || a === "fri") { sn.mode = a; return; }
    var code = a.slice(2), o = null;
    try { o = clean(dec(code)); } catch (e) { o = null; }
    if (a.indexOf("m=") === 0) { sn.mode = "van"; sn.res = null; if (o) { sn.match = o; keepMatch(); } else toast("Länken gick inte att läsa. Be om en ny."); }
    else if (a.indexOf("r=") === 0) { sn.mode = "van"; if (o) { sn.match = null; keepMatch(); sn.res = o; } else toast("Länken gick inte att läsa. Be om en ny."); }
    T.view().arg = null; window.TUFSA_ADR.set(sn.mode === "van" ? "sniffa/van" : "sniffa", true);
  }

  /* ---------- kort ---------- */
  function cardHtml(it, i) {
    var p = it.p, c = cur(), f = fit(p, c), ci = it.ci, w = sn.mode === "van" ? "" : why(p, ci, c);
    var size = f.size && !f.no ? (f.size === "En storlek" ? "en storlek" : "storlek " + f.size) : "";
    var line = sn.mode === "van" ? "Sparad av " + esc(whoName(sn.match)) : size ? "Passar " + esc(c.name) + " · " + size : "Passar " + esc(c.name);
    return '<article class="sn-card' + (i ? " back b" + i : " top") + '" data-id="' + p.id + '" data-ci="' + ci + '" style="--tint:' + TINT[hash(p.id) % 5] + '"' +
      (i ? " inert" : ' tabindex="0" aria-label="' + esc(p.n + ", " + kr(p.pr) + (size ? ", " + size + " för " + c.name : "")) + '. Höger sparar, vänster hoppar över, uppåt lägger i varukorgen, nedåt betyder älskar. Enter visar mer."') + ">" +
      '<div class="sn-img"><img src="' + T.psrc(p, ci, true) + '"' + T.pset(p, ci, "390px") + ' alt="" draggable="false" decoding="async"' + (i > 1 ? ' loading="lazy"' : "") + "></div>" +
      '<span class="sn-stamp s-yes" aria-hidden="true">Spara</span><span class="sn-stamp s-no" aria-hidden="true">Nej tack</span><span class="sn-stamp s-cart" aria-hidden="true">I varukorgen</span><span class="sn-stamp s-love" aria-hidden="true">Älskar</span>' +
      (i ? "" : '<button class="sn-ib" data-act="snInfo" aria-expanded="false" aria-label="Mer om ' + esc(p.n) + '">' + I.info + "</button>") +
      '<div class="sn-b"><span class="sn-cat">' + esc(catName(p.cat)) + "</span><h2>" + esc(p.n) + "</h2>" +
      '<p class="sn-fit">' + line + "</p>" +
      '<div class="sn-f"><b>' + kr(p.pr) + '</b><span class="minidots" role="img" aria-label="' + p.col.length + (p.col.length === 1 ? " färg" : " färger") + '">' + p.col.slice(0, 5).map(function (x, k) { return x.okand ? "" : '<i style="--c:' + x.hex + '"' + (k === ci ? ' class="on"' : "") + "></i>"; }).join("") + "</span></div>" +
      (w ? '<p class="sn-why">' + PAWI + "<span>" + esc(w) + "</span></p>" : "") + "</div>" +
      (i ? "" : '<div class="sn-info" hidden><span class="sn-cat">' + esc(catName(p.cat)) + "</span><h3>" + esc(p.n) + "</h3>" + (p.d ? "<p>" + esc(p.d) + "</p>" : "") +
        (p.m ? '<p class="sn-mat"><b>Material</b> ' + esc(p.m) + "</p>" : "") + (size ? '<p class="sn-mat"><b>Storlek</b> ' + esc(size.charAt(0).toUpperCase() + size.slice(1)) + " för " + esc(c.name) + "</p>" : "") +
        (p.t && p.t.length ? '<div class="sn-tags">' + p.t.slice(0, 5).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>" : "") +
        '<div class="acts"><a class="btn pri sm" href="#p-' + p.id + '">Se produkten</a><button class="btn ghost sm" data-act="snInfo">Tillbaka till kortet</button></div></div>') +
      "</article>";
  }
  function petsHtml(c) {
    var l = T.pets(); if (l.length < 2) return "";
    return '<div class="sn-pets" role="group" aria-label="Sniffa för">' + l.map(function (p) { var on = p.id === c.id; return '<button class="sn-pet' + (on ? " on" : "") + '" data-act="snPet" data-id="' + esc(p.id) + '" aria-pressed="' + on + '">' + T.avatar(p) + "<span>" + esc(p.name) + "</span></button>"; }).join("") + "</div>";
  }
  function modesHtml() {
    var dot = !dailyComplete() ? '<i class="sn-dot" aria-hidden="true"></i>' : "";
    return '<div class="sn-modes" role="group" aria-label="Läge">' + MODES.map(function (m) { var on = sn.mode === m[0]; return '<button class="' + (on ? "on" : "") + '" data-act="snMode" data-v="' + m[0] + '" aria-pressed="' + on + '">' + m[1] + (m[0] === "dag" ? dot : "") + "</button>"; }).join("") + "</div>";
  }
  function chips(c) {
    var have = {}; pool(c).forEach(function (p) { have[p.cat] = (have[p.cat] || 0) + 1; });
    var cats = D.CATS.filter(function (x) { return have[x.id]; });
    if (sn.cat !== "alla" && !have[sn.cat]) sn.cat = "alla";
    return '<div class="chips sn-cats" role="group" aria-label="Kategori"><button class="chip' + (sn.cat === "alla" ? " on" : "") + '" data-act="snCat" data-v="alla" aria-pressed="' + (sn.cat === "alla") + '">Allt</button>' +
      cats.map(function (x) { return '<button class="chip' + (sn.cat === x.id ? " on" : "") + '" data-act="snCat" data-v="' + x.id + '" aria-pressed="' + (sn.cat === x.id) + '">' + esc(x.n) + "</button>"; }).join("") + "</div>" +
      '<div class="chips sn-cats sn-price" role="group" aria-label="Pris">' + PRICES.map(function (x) { var on = sn.price === x[0]; return '<button class="chip' + (on ? " on" : "") + '" data-act="snPrice" data-v="' + x[0] + '" aria-pressed="' + on + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  var HEAD = {
    fri: ["Svep fram favoriter.", function (c) { return "Bara sådant som passar " + esc(c.name) + ", i rätt storlek. Höger sparar, vänster hoppar över, uppåt lägger i varukorgen och dubbeltryck betyder Älskar."; }],
    dag: ["Dagens 10.", function (c) { return "Tio kort om dagen, utvalda för " + esc(c.name) + ". Klara dem och håll sviten vid liv. I morgon väntar tio nya."; }],
    duell: ["Det här eller det här?", function (c) { return "Två produkter, ett val. Vinnaren stannar kvar och möter nästa" + (sn.duel ? ", och efter " + (sn.duel.max === 1 ? "en duell" : (["", "", "två", "tre", "fyra", "fem", "sex", "sju"][sn.duel.max] || sn.duel.max) + " dueller") + " har " + esc(c.name) + " en mästare." : "."); }],
    van: ["Matcha med en vän.", function () { return "Skicka dina favoriter till någon du handlar med. Ni sveper samma kort och ser vad ni båda gillar."; }]
  };

  /* ---------- spelplanen ---------- */
  function emptyHtml(c) {
    var all = pool(c).length, saved = S.fav.filter(function (id) { var p = prod(id); return p && !fit(p, c).no; }).length, filt = sn.cat !== "alla" || sn.price !== "alla";
    return '<div class="sn-empty"><span class="sn-empty-ic">' + PAWI + "</span><h2>" + (all ? "Allt är sniffat." : "Inget att sniffa här än.") + "</h2><p>" +
      (all ? "Du har gått igenom allt " + (filt ? "i det här urvalet " : "") + "som passar " + esc(c.name) + ". " + (saved ? "Det du sparade finns i önskelistan." + (all > 1 ? " Prova en duell medan du väntar på nya produkter." : "") : all > 1 ? "Börja om, eller prova en duell." : "Vill du se kortet igen väljer du Sniffa igen.") : "Lägg in " + esc(c.name) + " i Djurpasset, så hittar vi det som passar.") + "</p>" +
      '<div class="acts">' + (all ? (all > 1 ? '<button class="btn pri" data-act="snMode" data-v="duell">Starta en duell</button>' : "") + '<button class="btn ghost" data-act="snAgain">Sniffa igen</button>' : '<a class="btn pri" href="#djurpasset">Öppna Djurpasset</a>') + "</div></div>";
  }
  function ensamHtml(c) {
    var l = pool(c), p = l[0]; return '<div class="sn-empty"><span class="sn-empty-ic">' + PAWI + "</span><h2>En duell behöver två.</h2><p>" + (p ? "Just nu är det bara " + esc(p.n) + " som passar " + esc(c.name) + ". Kom tillbaka när det finns fler." : "Just nu finns det inget som passar " + esc(c.name) + ".") + '</p><div class="acts">' + (p ? '<a class="btn pri" href="#p-' + p.id + '">Se ' + esc(p.n) + "</a>" : '<a class="btn pri" href="#djurpasset">Öppna Djurpasset</a>') + '<a class="btn ghost" href="#butik">Till butiken</a></div></div>';
  }
  function dailyDoneHtml(c) {
    var sw = dailySwiped(c), ids = Object.keys(sw), s = stats();
    var sv = ids.filter(function (id) { return sw[id] === 1 || sw[id] === 3; }).length, ca = ids.filter(function (id) { return sw[id] === 2; }).length, lv = ids.filter(function (id) { return sw[id] === 3; }).length;
    return '<div class="sn-empty sn-done"><span class="sn-empty-ic">' + PAWI + "</span><h2>Dagens 10 är klar.</h2>" +
      '<p class="sn-streak-big"><b>' + s.streak + "</b> " + (s.streak === 1 ? "dag" : "dagar") + " i rad</p>" +
      '<ul class="sn-sum"><li><b>' + sv + "</b> sparade</li><li><b>" + lv + "</b> älskade</li><li><b>" + ca + "</b> i varukorgen</li></ul>" +
      "<p>Nästa kortlek kommer i morgon. Fortsätt i Fritt läge eller avgör en duell under tiden.</p>" +
      '<div class="acts"><button class="btn pri" data-act="snMode" data-v="duell">Starta en duell</button><button class="btn ghost" data-act="snMode" data-v="fri">Fritt läge</button></div></div>';
  }
  function tileHtml(it, side, d) {
    var p = it.p, champ = d.champ === side && d.w > 0;
    return '<button class="sn-dt' + (champ ? " champ" : "") + '" data-act="snPick" data-side="' + side + '" aria-label="Välj ' + esc(p.n) + ", " + kr(p.pr) + '">' +
      '<span class="sn-dt-img" style="--tint:' + TINT[hash(p.id) % 5] + '"><img src="' + T.psrc(p, it.ci, true) + '" alt="" decoding="async"></span>' +
      (champ ? '<em class="sn-crown">' + d.w + (d.w === 1 ? " vinst" : " vinster i rad") + "</em>" : "") +
      '<span class="sn-dt-b"><small>' + esc(catName(p.cat)) + "</small><b>" + esc(p.n) + "</b><span>" + kr(p.pr) + "</span></span></button>";
  }
  function duelHtml(c) {
    var d = sn.duel;
    if (!d) return "";
    if (d.end) {
      var w = d[d.champ], p = w.p;
      return '<div class="sn-final"><span class="sn-final-img" style="--tint:' + TINT[hash(p.id) % 5] + '"><img src="' + T.psrc(p, w.ci, true) + '" alt=""></span><div class="sn-final-b">' +
        '<span class="eyebrow">' + esc(T.gen(c.name)) + " mästare</span><h2>" + esc(p.n) + "</h2><p>Vann " + d.w + (d.w === 1 ? " duell" : " dueller i rad") + ". " + kr(p.pr) + ".</p>" +
        '<div class="acts"><button class="btn pri" data-act="snSave" data-id="' + p.id + '" data-ci="' + w.ci + '">' + (S.fav.indexOf(p.id) >= 0 ? "Sparad i önskelistan" : "Spara i önskelistan") + '</button><button class="btn sun" data-act="snCartId" data-id="' + p.id + '" data-ci="' + w.ci + '">Lägg i varukorgen</button><button class="btn ghost" data-act="snDuelNew">Ny duell</button></div></div></div>';
    }
    return '<div class="sn-duel">' + tileHtml(d.a, "a", d) + '<span class="sn-vs" aria-hidden="true">eller</span>' + tileHtml(d.b, "b", d) + "</div>";
  }
  function matchDoneHtml(c) {
    var m = sn.match, both = m.ids.filter(function (id) { return m.res[id] > 0; }), n = m.ids.length;
    return '<div class="sn-empty sn-done"><span class="sn-empty-ic">' + I.yes + "</span><h2>Ni gillar båda " + both.length + " av " + n + ".</h2>" +
      (both.length ? '<div class="sn-mgrid">' + both.slice(0, 8).map(function (id) { var p = prod(id); return '<a href="#p-' + id + '" title="' + esc(p.n) + '"><img src="' + T.psrc(p, 0) + '" alt="' + esc(p.n) + '" loading="lazy"></a>'; }).join("") + "</div>" : "<p>Ingen match den här gången. Smaker skiljer sig, och det är helt i sin ordning.</p>") +
      "<p>Skicka svaret till " + esc(whoName(m)) + ", så ser de var ni håller med. Det du gillade ligger redan i din önskelista.</p>" +
      '<div class="acts"><button class="btn pri" data-act="snReply">Skicka svaret</button><button class="btn ghost" data-act="snMatchEnd">Avsluta matchningen</button></div>' + (sn.link ? linkBox() : "") + "</div>";
  }
  function resHtml(c) {
    var r = sn.res, mine = r.ids.filter(function (id) { return S.fav.indexOf(id) >= 0; });
    return '<div class="sn-empty sn-done"><span class="sn-empty-ic">' + I.yes + "</span><h2>" + esc(r.who || r.pet || "Din vän") + " gillar " + r.ids.length + " av dina favoriter.</h2>" +
      '<div class="sn-mgrid">' + r.ids.slice(0, 8).map(function (id) { var p = prod(id); return '<a href="#p-' + id + '" title="' + esc(p.n) + '"><img src="' + T.psrc(p, 0) + '" alt="' + esc(p.n) + '" loading="lazy"></a>'; }).join("") + "</div>" +
      "<p>" + (mine.length ? "Ni är överens om " + mine.length + (mine.length === 1 ? " sak" : " saker") + ". Lägg dem i varukorgen i " + esc(T.gen(c.name)) + " storlek med ett tryck." : "Lägg dem i varukorgen i " + esc(T.gen(c.name)) + " storlek med ett tryck.") + "</p>" +
      '<div class="acts"><button class="btn sun" data-act="snResCart">Lägg ' + (mine.length || r.ids.length) + ' i varukorgen</button><button class="btn ghost" data-act="snResEnd">Tillbaka till Sniffa</button></div></div>';
  }
  function linkBox() { return '<label class="sn-link"><span class="sr">Länk att skicka</span><input readonly value="' + esc(sn.link) + '" onfocus="this.select()"></label>'; }
  function inviteScreen(c) {
    var link = inviteLink(c), n = likedFor(c, 15).length;
    return '<div class="sn-empty sn-invite"><span class="sn-empty-ic">' + I.share + "</span><h2>Handla tillsammans.</h2>" +
      "<p>Skicka en länk med upp till 15 av dina favoriter till din sambo, en vän eller hundvakten. De sveper samma kort, och ni ser direkt vad ni båda gillar.</p>" +
      (link ? '<div class="acts"><button class="btn pri" data-act="snInvite">Skicka länk</button></div>' + (sn.link ? linkBox() : "")
        : '<p class="note">Spara minst tre favoriter först. Du har sparat ' + n + ".</p>" + '<div class="acts"><button class="btn pri" data-act="snMode" data-v="fri">Börja sniffa</button></div>') + "</div>";
  }
  function playHtml(c) {
    if (sn.mode === "duell") { if (sn.duel && sn.duel.pet !== c.id) sn.duel = null; if (!sn.duel && !hamtaDuel(c)) newDuel(c); return sn.duel ? duelHtml(c) : ensamHtml(c); }
    if (sn.mode === "van") { if (sn.res) return resHtml(c); if (!sn.match) return inviteScreen(c); if (!matchLeft().length) return matchDoneHtml(c); }
    if (sn.mode === "dag" && dailyComplete(c)) return dailyDoneHtml(c);
    var d = deck(); if (!d.length) return emptyHtml(c);
    return d.slice(0, 3).map(cardHtml).reverse().join("");
  }
  function countHtml(c) {
    if (sn.mode === "dag") {
      var all = dailyAll(c), sw = dailySwiped(c), n = all.length; if (!n) return "";
      var k = all.filter(function (it) { return sw[it.p.id] !== undefined; }).length;
      return '<span class="sn-prog" aria-hidden="true">' + all.map(function (it) { var v = sw[it.p.id]; return "<i" + (v === undefined ? "" : ' class="' + (v > 0 ? "y" : "n") + '"') + "></i>"; }).join("") + "</span>" + k + " av " + n + " klara";
    }
    if (sn.mode === "duell") { var d = sn.duel; return d && !d.end ? "Duell " + (d.n + 1) + " av " + d.max + ". Vinnaren stannar kvar." : ""; }
    if (sn.mode === "van") { if (!sn.match || sn.res) return ""; var l = matchLeft().length; return l ? l + " av " + sn.match.ids.length + " kvar från " + esc(whoName(sn.match)) : ""; }
    var n2 = freeDeck(c).length; return n2 ? n2 + " kort kvar som passar " + esc(c.name) : "";
  }
  function btnsHtml() {
    if (sn.mode === "duell") return sn.duel && !sn.duel.end ? '<button class="btn ghost sm sn-swap" data-act="snSwap">' + I.swap + "Ingen av dem</button>" : "";
    if (sn.mode === "van" && (sn.res || !sn.match)) return "";
    var top = !!$(".sn-card.top");
    if (!top && !sn.undo.length) return "";
    var dis = top ? "" : " disabled";
    return '<button class="sn-b-undo" id="snUndo" data-act="snUndo" aria-label="Ångra senaste svepet" title="Ångra (Z)"' + (sn.undo.length ? "" : " disabled") + ">" + I.undo + "</button>" +
      '<button class="sn-b-no" data-act="snDo" data-v="-1" aria-label="Nej tack" title="Nej tack (vänsterpil)"' + dis + ">" + I.no + "</button>" +
      '<button class="sn-b-love" data-act="snDo" data-v="3" aria-label="Älskar: spara och bevaka priset" title="Älskar (nedåtpil eller dubbeltryck)"' + dis + ">" + I.love + "</button>" +
      '<button class="sn-b-cart" data-act="snDo" data-v="2" aria-label="Lägg i varukorgen" title="Lägg i varukorgen (uppåtpil)"' + dis + ">" + I.cart + "</button>" +
      '<button class="sn-b-yes" data-act="snDo" data-v="1" aria-label="Spara i önskelistan" title="Spara (högerpil)"' + dis + ">" + I.yes + "</button>";
  }

  /* ---------- sidopanelen ---------- */
  function styleHtml(c) {
    var st = styleOf(c), n = taste(c).n;
    if (!st) return '<div class="sn-style panel pending"><span class="eyebrow">Stilprofil</span><h3>' + esc(T.gen(c.name)) + " stil</h3><p>Spara " + (6 - n) + (6 - n === 1 ? " favorit till" : " favoriter till") + ", så tar vi fram " + esc(T.gen(c.name)) + ' stil.</p><span class="sn-bar" aria-hidden="true"><i style="width:' + Math.round(n / 6 * 100) + '%"></i></span></div>';
    return '<div class="sn-style panel sty-' + st.key + '"><span class="eyebrow">' + esc(T.gen(c.name)) + " stil</span><h3>" + esc(st.name) + " <em>" + esc(st.flav) + "</em></h3><p>" + esc(st.text) + "</p>" +
      '<div class="acts"><button class="btn sun sm" data-act="snStyleCard">Spara stilkortet</button></div></div>';
  }
  function badgesHtml() {
    var s = stats(), got = earned(), li = function (b) { var on = got.indexOf(b[0]) >= 0; return '<li class="' + (on ? "on" : "") + '"><span class="sn-bi">' + PAWI + "</span><b>" + esc(b[1]) + "</b><small>" + esc(b[2]) + (on ? "" : '<span class="sr"> (inte klart än)</span>') + "</small></li>"; };
    /* de tre som är närmast visas; resten ligger bakom en knapp så att sidan handlar om att svepa */
    var kvar = BADGES.filter(function (b) { return got.indexOf(b[0]) < 0; }), klara = BADGES.filter(function (b) { return got.indexOf(b[0]) >= 0; }).reverse(), forst = klara.slice(0, 1).concat(kvar).concat(klara.slice(1)).slice(0, 3), rest = BADGES.filter(function (b) { return forst.indexOf(b) < 0; });
    return '<div class="sn-badges panel"><div class="sn-bh"><h3>Märken</h3><span class="sn-streak">' + (s.streak ? "<b>" + s.streak + "</b> " + (s.streak === 1 ? "dag" : "dagar") + " i rad" : got.length + " av " + BADGES.length) + "</span></div>" +
      '<ul class="sn-bl">' + forst.map(li).join("") + '</ul><details class="sn-alla"><summary>Visa alla ' + BADGES.length + ' märken</summary><ul class="sn-bl">' + rest.map(li).join("") + "</ul></details></div>";
  }
  function tasteHtml(c) {
    var t = taste(c);
    var top = function (o, n) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return o[b] - o[a]; }).slice(0, n); };
    var cats = top(t.cat, 3), cols = top(t.col, 4), liked = likedFor(c, 6);
    if (!liked.length) return '<div class="sn-taste panel"><h3>Din smak</h3><p class="note">Svep några kort, så lär sig Tufsa vad ' + esc(c.name) + " och du gillar. Korten sorteras efter det, och allt du sparar hamnar i önskelistan på din profil.</p></div>";
    return '<div class="sn-taste panel"><h3>Din smak för ' + esc(c.name) + "</h3>" +
      (cats.length ? '<p class="sn-tl">Mest sparat</p><div class="chips">' + cats.map(function (k) { return '<a class="chip" href="#butik/' + k + '">' + esc(catName(k)) + "</a>"; }).join("") + "</div>" : "") +
      (cols.length ? '<p class="sn-tl">Färger du gillar</p><div class="sn-cols">' + cols.map(function (k) { var hex = ""; D.P.some(function (p) { return (p.col || []).some(function (x) { if (lower(x.n) === k) { hex = x.hex; return true; } }); }); return '<span><i style="--c:' + hex + '"></i>' + esc(k.charAt(0).toUpperCase() + k.slice(1)) + "</span>"; }).join("") + "</div>" : "") +
      '<p class="sn-tl">Senast sparat</p><div class="sn-saved">' + liked.map(function (e) { var p = prod(e.id); return '<a href="#p-' + p.id + '" title="' + esc(p.n) + (e.v === 3 ? ', älskad"' + ' class="lv"' : '"') + '><img src="' + T.psrc(p, e.ci || 0) + '" alt="' + esc(p.n) + '" loading="lazy"></a>'; }).join("") + "</div>" +
      '<div class="acts"><a class="btn ghost sm" href="#onskelista">Önskelistan</a><button class="linkbtn" data-act="snReset">Glöm min smak</button></div></div>';
  }
  function invitePanel() {
    if (sn.mode === "van") return "";
    return '<div class="sn-inv panel"><h3>Matcha med en vän</h3><p class="note">Skicka dina favoriter till någon du handlar med och se vad ni båda gillar.</p><div class="acts"><button class="btn ghost sm" data-act="snMode" data-v="van">Så fungerar det</button></div></div>';
  }
  function sideHtml(c) { return styleHtml(c) + badgesHtml() + tasteHtml(c) + invitePanel() + T.exNote(); }

  function paint() {
    var d = $("#snDeck"); if (!d) return; var c = cur();
    d.className = "sn-deck m-" + sn.mode;
    d.innerHTML = playHtml(c);
    $("#snCount").innerHTML = countHtml(c);
    $("#snBtns").innerHTML = btnsHtml();
    var sd = $("#snSide"); if (sd) sd.innerHTML = sideHtml(c);
    var md = $(".sn-modes .sn-dot"); if (md && dailyComplete(c)) md.remove();
    wire();
  }

  /* ---------- sidan ---------- */
  V.sniffa = function (arg) {
    readArg(arg);
    var c = cur(), h = HEAD[sn.mode] || HEAD.fri;
    return '<div class="wrap sniffa"><div class="sn-grid' + (sn.mode === "fri" ? " has-f" : "") + '"><div class="sn-intro"><header class="page-head sn-head"><span class="eyebrow">Sniffa</span><h1>' + h[0] + '</h1><p class="lead">' + h[1](c) + "</p></header>" +
      petsHtml(c) + modesHtml() + "</div>" + (sn.mode === "fri" ? '<div class="sn-filt">' + chips(c) + "</div>" : "") +
      '<section class="sn-play" aria-label="Sniffa bland produkter"><div class="sn-keys" aria-hidden="true"><span><kbd>←</kbd>Nej tack</span><span><kbd>→</kbd>Spara</span></div><div class="sn-deck" id="snDeck"></div><p class="sn-count" id="snCount" aria-live="polite"></p>' +
      '<div class="sn-btns" id="snBtns"></div><p class="sr" id="snLive" aria-live="polite"></p></section><aside class="sn-side" id="snSide" aria-label="Smak, stil och märken"></aside></div></div>';
  };
  AFTER.sniffa = function () {
    paint();
    var seen = 0; try { seen = localStorage.getItem(HK); } catch (e) { }
    if (!seen && $(".sn-card.top")) {
      var h = document.createElement("div"); h.className = "sn-hint"; h.setAttribute("role", "note");
      h.innerHTML = '<div><span class="sn-hand" aria-hidden="true"></span><p><b>Svep höger</b> för att spara, <b>vänster</b> för nej tack och <b>uppåt</b> för varukorgen. <b>Dubbeltryck</b> när du älskar något. Tryck en gång för att läsa mer.</p><button class="btn sun sm" data-act="snHint">Jag fattar</button></div>';
      $("#snDeck").appendChild(h);
    }
  };
  function rerender() { var y = scrollY; T.render(); scrollTo(0, y); }
  function lage(m) { sn.mode = m; T.view().arg = null; window.TUFSA_ADR.set(m === "fri" ? "sniffa" : "sniffa/" + m, true); }
  ACT.snHint = function () { try { localStorage.setItem(HK, "1"); } catch (e) { } var h = $(".sn-hint"); if (!h) return; var had = h.contains(document.activeElement); h.remove(); var t = $(".sn-card.top"); if (t && had) t.focus({ preventScroll: true }); };
  ACT.snMode = function (el) { var inTabs = !!el.closest(".sn-modes"); lage(el.dataset.v); if (sn.mode !== "van") sn.res = null; sn.link = ""; rerender(); var f = inTabs ? $(".sn-modes .on") : $(".sn-card.top, .sn-dt, .sn-deck .btn"); if (f) f.focus({ preventScroll: true }); };
  ACT.snPet = function (el) { S.act = el.dataset.id; save(); sn.duel = null; keepDuel(); sn.undo = []; T.chrome(); rerender(); var f = $(".sn-pet.on"); if (f) f.focus({ preventScroll: true }); };
  ACT.snCat = function (el) { sn.cat = el.dataset.v; $$(".sn-cats:not(.sn-price) .chip").forEach(function (b) { var on = b.dataset.v === sn.cat; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); paint(); };
  ACT.snPrice = function (el) { sn.price = el.dataset.v; $$(".sn-price .chip").forEach(function (b) { var on = b.dataset.v === sn.price; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); paint(); };
  ACT.snAgain = function () {
    var c = cur(), n = 0; S.sniff.forEach(function (e) { if (mitt(e, c) && e.v < 0 && !e.d && !e.a && (sn.cat === "alla" || (prod(e.id) || {}).cat === sn.cat)) { e.a = 1; n++; } });
    save(); sn.undo = []; paint(); toast(n ? "Korten du hoppade över är tillbaka" : "Du har inte hoppat över några kort här. Det du sparade finns i önskelistan.");
  };
  ACT.snReset = function () {
    var c = cur(), old = S.sniff.slice(), mina = S.sniff.filter(function (e) { return mitt(e, c); }); if (!mina.length) return;
    S.sniff = S.sniff.filter(function (e) { return !mitt(e, c); }); save(); sn.undo = []; sn.duel = null; keepDuel(); paint(); toast("Smaken är nollställd. Önskelistan är kvar.", function () { S.sniff = old; save(); if (T.view().name === "sniffa") paint(); });
  };

  /* ---------- svep ---------- */
  function burst(v) {
    if (calm()) return; var d = $("#snDeck"); if (!d || !d.animate) return;
    var n = v === 3 ? 10 : 7;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"); s.className = "sn-burst" + (v === 3 ? " lv" : ""); s.innerHTML = v === 3 ? I.love : PAWI; d.appendChild(s);
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.6, r = 120 + Math.random() * 110;
      s.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: "translate(calc(-50% + " + Math.round(Math.cos(a) * r) + "px),calc(-50% + " + Math.round(Math.sin(a) * r) + "px)) rotate(" + Math.round(Math.random() * 80 - 40) + "deg) scale(1)", opacity: 0 }], { duration: 760 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = (function (x) { return function () { x.remove(); }; })(s);
    }
  }
  function badgeToast(before) {
    var nb = earned().filter(function (b) { return before.indexOf(b) < 0; });
    if (!nb.length) return false; var b = BADGES.filter(function (x) { return x[0] === nb[0]; })[0]; toast("Nytt märke: " + b[1] + ". " + b[2] + "."); return true;
  }
  function commit(v, card) {
    var id = card.dataset.id, ci = +card.dataset.ci || 0, p = prod(id), c = cur(), before = earned();
    if (v === 2) { var f = fit(p, c); if (T.addCart(id, ci, f.size || null, null, true) === false) return; }
    var rec = post(id, ci, v, c), u = { rec: rec };
    if (sn.mode === "dag") rec.dd = dayKey();
    if (sn.mode === "van" && sn.match) { rec.m = 1; sn.match.res[id] = v; keepMatch(); u.match = 1; }
    if ((v === 1 || v === 3) && S.fav.indexOf(id) < 0) { S.fav.push(id); u.fav = 1; }
    if (v === 3 && S.watch.indexOf(id) < 0) { S.watch.push(id); u.watch = 1; }
    if (v === 2) u.cart = { id: id, ci: ci, size: f.size || null };
    S.sniff.push(rec); if (S.sniff.length > MAXLOG) S.sniff = S.sniff.slice(-MAXLOG);
    sn.undo.push(u); if (sn.undo.length > 20) sn.undo.shift();
    save(); T.chrome(); buzz(v); if (v === 1 || v === 3) burst(v);
    var live = $("#snLive"); if (live) live.textContent = (v === 1 ? "Sparad i önskelistan: " : v === 3 ? "Älskar, sparad och bevakad: " : v === 2 ? "Lagd i varukorgen: " : "Hoppade över: ") + p.n;
    if (sn.mode === "dag" && dailyComplete(c)) { var st = stats().streak; toast("Dagens 10 är klar. Du har sniffat " + st + (st === 1 ? " dag" : " dagar") + " i rad."); return; }
    if (badgeToast(before)) return;
    if (v === 2) toast(p.n + " ligger i varukorgen" + (u.cart.size && u.cart.size !== "En storlek" ? ", storlek " + u.cart.size : ""));
    else if (v === 3) toast("Älskar! " + p.n + " är sparad, och vi säger till om priset sjunker.");
    else if (v === 1 && S.sniff.filter(function (e) { return e.v > 0 && !e.d; }).length === 1) toast("Sparad i önskelistan på din profil");
  }
  function fly(card, v, dx, dy) {
    if (sn.busy) return; sn.busy = true; ACT.snHint();
    var tx = v === 2 || v === 3 ? 0 : (v > 0 ? 1 : -1) * (innerWidth * 0.9 + 200), ty = v === 2 ? -(innerHeight * 0.8) : v === 3 ? innerHeight * 0.7 : (dy || 0) * 1.5;
    card.classList.add(v === 1 ? "go-yes" : v === 2 ? "go-cart" : v === 3 ? "go-love" : "go-no");
    var end = function () { sn.busy = false; commit(v, card); paint(); var n = $(".sn-card.top"); if (n && document.activeElement && document.activeElement.closest && document.activeElement.closest(".sn-play")) n.focus({ preventScroll: true }); };
    if (calm() || !card.animate) { end(); return; }
    var kf = v === 3 ? [{ transform: card.style.transform || "none", opacity: 1 }, { transform: "scale(1.06)", opacity: 1, offset: 0.35 }, { transform: "translateY(" + Math.round(ty) + "px) scale(.8)", opacity: 0 }]
      : [{ transform: card.style.transform || "none", opacity: 1 }, { transform: "translate(" + Math.round(tx) + "px," + Math.round(ty) + "px) rotate(" + (v === 2 ? 0 : v * 24) + "deg)", opacity: 0.2 }];
    var a = card.animate(kf, { duration: v === 3 ? 520 : 380, easing: "cubic-bezier(.3,.6,.3,1)", fill: "forwards" });
    a.onfinish = end;
  }
  ACT.snDo = function (el) { var card = $(".sn-card.top"); if (card) fly(card, +el.dataset.v); };
  ACT.snUndo = function () {
    var u = sn.undo.pop(); if (!u) return;
    var i = S.sniff.lastIndexOf(u.rec); if (i >= 0) S.sniff.splice(i, 1);
    if (u.fav) { var k = S.fav.indexOf(u.rec.id); if (k >= 0) S.fav.splice(k, 1); }
    if (u.watch) { var w = S.watch.indexOf(u.rec.id); if (w >= 0) S.watch.splice(w, 1); }
    if (u.match && sn.match) { delete sn.match.res[u.rec.id]; keepMatch(); }
    if (u.cart) { var it = S.cart.filter(function (x) { return x.id === u.cart.id && x.ci === u.cart.ci && x.size === u.cart.size && !x.note; })[0]; if (it) { it.qty--; if (it.qty <= 0) S.cart.splice(S.cart.indexOf(it), 1); } }
    save(); T.chrome(); paint(); var live = $("#snLive"); if (live) live.textContent = "Ångrade: " + (prod(u.rec.id) || {}).n;
  };
  function toggleInfo(card, open) {
    var inf = $(".sn-info", card), b = $(".sn-ib", card); if (!inf) return;
    var on = open === undefined ? inf.hidden : open; if (on === !inf.hidden) return;
    var had = card.contains(document.activeElement);
    inf.hidden = !on; card.classList.toggle("info", on); if (b) b.setAttribute("aria-expanded", on);
    if (on && had) { var a = $(".sn-info .btn", card); if (a) a.focus({ preventScroll: true }); }
    else if (!on && had) card.focus({ preventScroll: true });
  }
  ACT.snInfo = function (el) { var card = el.closest(".sn-card"); if (card) toggleInfo(card); };
  function wire() {
    var card = $(".sn-card.top"); if (!card || card.dataset.w) return; card.dataset.w = 1;
    var x0 = 0, y0 = 0, dx = 0, dy = 0, on = false, moved = false, pid = null, last = 0, tapT = 0;
    card.addEventListener("pointerdown", function (e) {
      if (e.button || sn.busy || e.target.closest("a, button, .sn-info")) return;
      on = true; moved = false; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
      card.setPointerCapture(pid); card.classList.add("drag");
    });
    card.addEventListener("pointermove", function (e) {
      if (!on || e.pointerId !== pid) return;
      dx = e.clientX - x0; dy = e.clientY - y0; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      card.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + dx / 18 + "deg)";
      var vert = Math.abs(dy) > Math.abs(dx), up = dy < -40 && vert, down = dy > 40 && vert;
      card.style.setProperty("--yes", vert ? 0 : Math.max(0, Math.min(1, dx / 110)));
      card.style.setProperty("--no", vert ? 0 : Math.max(0, Math.min(1, -dx / 110)));
      card.style.setProperty("--cart", up ? Math.min(1, -dy / 130) : 0);
      card.style.setProperty("--love", down ? Math.min(1, dy / 130) : 0);
    });
    function reset() { card.style.transform = ""; ["--yes", "--no", "--cart", "--love"].forEach(function (k) { card.style.setProperty(k, 0); }); }
    function release(e) {
      if (!on || (e && e.pointerId !== pid)) return; on = false; card.classList.remove("drag");
      var vert = Math.abs(dy) > Math.abs(dx);
      if (dy < -120 && vert) fly(card, 2, dx, dy);
      else if (dy > 120 && vert) fly(card, 3, dx, dy);
      else if (Math.abs(dx) > 110) fly(card, dx > 0 ? 1 : -1, dx, dy);
      else {
        reset();
        if (!moved && e && e.type === "pointerup") {
          var now = Date.now();
          if (now - last < 320) { clearTimeout(tapT); last = 0; toggleInfo(card, false); fly(card, 3); }
          else { last = now; tapT = setTimeout(function () { if (card.isConnected && !sn.busy) toggleInfo(card); }, 300); }
        }
      }
    }
    card.addEventListener("pointerup", release); card.addEventListener("pointercancel", function () { on = false; card.classList.remove("drag"); reset(); });
  }

  /* ---------- duell: vinnaren stannar kvar ---------- */
  function newDuel(c) {
    var t = taste(c), seen = done(c);
    var l = pool(c).map(function (p) { var ci = bestColor(p, t); return { p: p, ci: ci, s: score(p, t, ci) * 0.5 + (seen[p.id] ? 0 : 1.5) + Math.random() * 3 }; }).sort(function (a, b) { return b.s - a.s; });
    if (l.length < 2) { sn.duel = null; keepDuel(); return; }
    sn.duel = { pet: c.id, a: l[0], b: l[1], q: l.slice(2), n: 0, max: Math.min(ROUND, l.length - 1), champ: "", w: 0, end: false }; keepDuel();
  }
  /* duellen ligger kvar om sidan laddas om */
  function keepDuel() { try { var d = sn.duel, k = function (x) { return [x.p.id, x.ci]; }; if (d) sessionStorage.setItem("tufsa-duell", JSON.stringify({ pet: d.pet, a: k(d.a), b: k(d.b), q: d.q.map(k), n: d.n, max: d.max, champ: d.champ, w: d.w, end: d.end })); else sessionStorage.removeItem("tufsa-duell"); } catch (e) { } }
  function hamtaDuel(c) {
    try {
      var o = JSON.parse(sessionStorage.getItem("tufsa-duell") || "null"); if (!o || o.pet !== c.id || !Array.isArray(o.q)) return false; var ok = {}; pool(c).forEach(function (p) { ok[p.id] = p; });
      var k = function (x) { return ok[x[0]] ? { p: ok[x[0]], ci: +x[1] || 0, s: 0 } : null; }, a = k(o.a), b = k(o.b); if (!a || !b) return false;
      sn.duel = { pet: o.pet, a: a, b: b, q: o.q.map(k).filter(Boolean), n: +o.n || 0, max: +o.max || 1, champ: o.champ === "a" || o.champ === "b" ? o.champ : "", w: +o.w || 0, end: !!o.end && !!o.champ }; return true;
    } catch (e) { return false; }
  }
  function pick(side) {
    var d = sn.duel; if (!d || d.end || sn.busy) return;
    var c = cur(), lose = side === "a" ? "b" : "a", W = d[side], L = d[lose], before = earned(), now = Date.now();
    S.sniff.push(post(W.p.id, W.ci, 1, c, { d: 1, at: now }), post(L.p.id, L.ci, -1, c, { d: 1, at: now }));
    if (S.sniff.length > MAXLOG) S.sniff = S.sniff.slice(-MAXLOG);
    save(); buzz(1);
    d.w = d.champ === side ? d.w + 1 : 1; d.champ = side; d.n++;
    var live = $("#snLive"); if (live) live.textContent = W.p.n + " vann över " + L.p.n;
    badgeToast(before);
    var nxt = d.q.shift();
    var go = function () { sn.busy = false; if (d.n >= d.max || !nxt) d.end = true; else d[lose] = nxt; keepDuel(); var had = document.activeElement && document.activeElement.closest && document.activeElement.closest(".sn-play"); paint(); var f = $(".sn-dt") || $(".sn-final .btn"); if (f && had) f.focus({ preventScroll: true }); };
    var tile = $('.sn-dt[data-side="' + lose + '"]'), win = $('.sn-dt[data-side="' + side + '"]');
    if (calm() || !tile || !tile.animate) { go(); return; }
    sn.busy = true; win.classList.add("won"); tile.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(30px) scale(.9) rotate(" + (lose === "a" ? -6 : 6) + "deg)", opacity: 0 }], { duration: 300, easing: "ease-in", fill: "forwards" }).onfinish = go;
  }
  ACT.snPick = function (el) { pick(el.dataset.side); };
  ACT.snSwap = function () { var d = sn.duel; if (!d || d.end) return; if (d.q.length < 2) { toast("Det finns inga fler att byta till."); return; } /* de två som valdes bort läggs sist, så att alla ronder blir av */
    d.q.push(d.a, d.b); d.a = d.q.shift(); d.b = d.q.shift(); d.champ = ""; d.w = 0; keepDuel(); paint(); var f = $(".sn-swap"); if (f) f.focus({ preventScroll: true }); };
  ACT.snDuelNew = function () { newDuel(cur()); paint(); var f = $(".sn-dt"); if (f) f.focus({ preventScroll: true }); };
  ACT.snSave = function (el) { var id = el.dataset.id; if (S.fav.indexOf(id) < 0) { S.fav.push(id); save(); T.chrome(); } el.textContent = "Sparad i önskelistan"; toast((prod(id) || {}).n + " är sparad i önskelistan"); };
  ACT.snCartId = function (el) { var id = el.dataset.id, p = prod(id), f = fit(p, cur()); if (T.addCart(id, +el.dataset.ci || 0, f.size || null, null, true) === false) return; T.chrome(); toast(p.n + " ligger i varukorgen" + (f.size && f.size !== "En storlek" ? ", storlek " + f.size : "")); };

  /* ---------- med en vän ---------- */
  async function shareLink(url, title, text) {
    if (navigator.share) { try { await navigator.share({ title: title, text: text, url: url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    var ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { }
    sn.link = url; paint();
    toast(ok ? "Länken är kopierad. Klistra in den i ett meddelande." : "Kopiera länken nedan och skicka den.");
  }
  ACT.snInvite = function () { var c = cur(), url = inviteLink(c); if (!url) return; shareLink(url, "Sniffa med mig", "Svep mina favoriter " + (c.ex ? "" : "för " + c.name + " ") + "på Tufsa, så ser vi vad vi båda gillar."); };
  ACT.snReply = function () {
    var m = sn.match; if (!m) return; var ids = m.ids.filter(function (id) { return m.res[id] > 0; });
    if (!ids.length) { toast("Du gillade inget av korten, så det finns inget att skicka."); return; }
    var url = window.TUFSA_ADR.abs("sniffa/r=" + enc({ w: me(), p: cur().ex ? "" : cur().name, i: ids }));
    shareLink(url, "Det här gillar jag också", "Jag gillar " + ids.length + " av dina favoriter på Tufsa.");
  };
  ACT.snMatchEnd = function () { sn.match = null; sn.link = ""; keepMatch(); lage("fri"); rerender(); };
  ACT.snResEnd = function () { sn.res = null; lage("fri"); rerender(); };
  ACT.snResCart = function () {
    var r = sn.res; if (!r) return; var c = cur(), mine = r.ids.filter(function (id) { return S.fav.indexOf(id) >= 0; }), l = mine.length ? mine : r.ids, n = 0;
    l.forEach(function (id) { var p = prod(id), f = fit(p, c); if (!f.no && T.addCart(id, 0, f.size || null, null, true) !== false) n++; });
    T.chrome(); toast(n ? n + (n === 1 ? " produkt ligger" : " produkter ligger") + " i varukorgen" : "Inget av det finns i " + T.gen(c.name) + " storlek");
  };

  /* ---------- stilkortet: en bild att spara eller dela ---------- */
  function loadImg(src) { return new Promise(function (ok) { var i = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) i.crossOrigin = "anonymous"; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function wrapText(x, t, X, Y, W, lh, max) { var w = t.split(" "), l = "", n = 0; for (var i = 0; i < w.length; i++) { var s = l ? l + " " + w[i] : w[i]; if (x.measureText(s).width > W && l) { x.fillText(l, X, Y + n * lh); n++; l = w[i]; if (n >= max) return n; } else l = s; } if (l) { x.fillText(l, X, Y + n * lh); n++; } return n; }
  ACT.snStyleCard = async function (el) {
    var c = cur(), st = styleOf(c); if (!st) return;
    el.disabled = true; var old = el.textContent; el.textContent = "Skapar bilden…";
    try {
      var cs = getComputedStyle(document.documentElement), col = function (v, d) { return (cs.getPropertyValue(v) || "").trim() || d; };
      var disp = '"Young Serif", Georgia, serif', body = (cs.getPropertyValue("--body") || "").trim() || "system-ui, sans-serif";
      try { await document.fonts.load('80px "Young Serif"'); } catch (e) { }
      var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x = cv.getContext("2d");
      x.fillStyle = col("--pine", "#12382A"); x.fillRect(0, 0, W, H);
      x.fillStyle = "rgba(247,190,56,.14)"; x.beginPath(); x.arc(W - 120, 160, 360, 0, Math.PI * 2); x.fill();
      var av = c.photo || c.av, avi = av ? await loadImg(av) : null, tx0 = 80;
      if (avi) { var r2 = Math.max(150 / avi.width, 150 / avi.height); x.save(); x.beginPath(); x.arc(155, 135, 75, 0, Math.PI * 2); x.clip(); x.drawImage(avi, 155 - avi.width * r2 / 2, 135 - avi.height * r2 / 2, avi.width * r2, avi.height * r2); x.restore(); x.strokeStyle = col("--sun", "#F7BE38"); x.lineWidth = 7; x.beginPath(); x.arc(155, 135, 77, 0, Math.PI * 2); x.stroke(); tx0 = 260; }
      x.fillStyle = col("--sun", "#F7BE38"); x.font = "48px " + disp; x.fillText(T.gen(c.name) + " stil", tx0, 152);
      x.fillStyle = "#FFFDF8"; x.font = "112px " + disp; var n1 = wrapText(x, st.name, 80, 340, 920, 118, 2);
      x.font = "56px " + disp; x.fillStyle = col("--sun", "#F7BE38"); wrapText(x, st.flav, 80, 340 + n1 * 118, 920, 66, 2);
      x.fillStyle = "rgba(255,253,248,.82)"; x.font = "36px " + body; wrapText(x, st.text, 80, 340 + n1 * 118 + 120, 900, 52, 4);
      var liked = likedFor(c, 3), imgs = await Promise.all(liked.map(function (e) { return loadImg(T.psrc(prod(e.id), e.ci || 0)); }));
      var sz = 288, gap = 28, y = 860;
      imgs.forEach(function (im, i) {
        var X = 80 + i * (sz + gap); x.save(); x.beginPath(); if (x.roundRect) x.roundRect(X, y, sz, sz, 36); else x.rect(X, y, sz, sz); x.clip();
        x.fillStyle = "#EFE7D6"; x.fillRect(X, y, sz, sz);
        if (im) { var r = Math.max(sz / im.width, sz / im.height), w = im.width * r, h = im.height * r; x.drawImage(im, X + (sz - w) / 2, y + (sz - h) / 2, w, h); }
        x.restore();
      });
      x.fillStyle = "rgba(255,253,248,.7)"; x.font = "32px " + body; x.fillText("Framtaget i Sniffa på Tufsa", 80, H - 80);
      var blob = await new Promise(function (ok) { cv.toBlob(ok, "image/png"); });
      var name = lower(c.name).replace(/[^a-z0-9åäö]+/g, "-") + "-stil.png", file = new File([blob], name, { type: "image/png" });
      var shared = false;
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: T.gen(c.name) + " stil", text: T.gen(c.name) + " stil: " + st.name + " " + st.flav + "." }); shared = true; } } catch (e) { if (e && e.name === "AbortError") shared = true; }
      if (!shared) { var u = URL.createObjectURL(blob), a2 = document.createElement("a"); a2.href = u; a2.download = name; document.body.appendChild(a2); a2.click(); a2.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); toast("Stilkortet är sparat som bild"); }
    } catch (e) { toast("Det gick inte att skapa bilden. Försök igen."); }
    el.disabled = false; el.textContent = old;
  };

  /* ---------- tangentbordet ---------- */
  document.addEventListener("keydown", function (e) {
    if (T.view().name !== "sniffa" || e.altKey || e.ctrlKey || e.metaKey || !$("#modal").hidden || document.body.classList.contains("nosa-open")) return;
    var t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || (t.closest && t.closest(".sn-cats, .sn-modes, .sn-pets, .acts, .sn-side, .sn-info")))) return;
    var k = e.key, spel = !!(t && t.closest && t.closest(".sn-play")), fri = !t || t === document.body || t.id === "main", syns = function () { var r = $("#snDeck"), y = r && r.getBoundingClientRect(); return y && y.bottom > 80 && y.top < innerHeight - 80; };
    /* upp och ner skrollar sidan som vanligt tills man står på kortet, och en nedtryckt tangent sveper bara en gång */
    if (/^Arrow/.test(k) && (e.repeat || !(spel || (fri && (k === "ArrowLeft" || k === "ArrowRight") && syns())))) { if (e.repeat && spel) e.preventDefault(); return; }
    if (sn.mode === "duell" && sn.duel && !sn.duel.end) { if (k === "ArrowLeft") { e.preventDefault(); pick("a"); } else if (k === "ArrowRight") { e.preventDefault(); pick("b"); } return; }
    var card = $(".sn-card.top");
    if (card && (k === "Enter" || k === " ") && t === card) { e.preventDefault(); toggleInfo(card); return; }
    if (card && k === "Escape" && card.classList.contains("info")) { toggleInfo(card, false); return; }
    if (k === "ArrowRight" && card) { e.preventDefault(); fly(card, 1); }
    else if (k === "ArrowLeft" && card) { e.preventDefault(); fly(card, -1); }
    else if (k === "ArrowUp" && card) { e.preventDefault(); fly(card, 2); }
    else if (k === "ArrowDown" && card) { e.preventDefault(); fly(card, 3); }
    else if ((k === "Backspace" || k === "z") && sn.undo.length) { e.preventDefault(); ACT.snUndo(); }
  });

  /* ---------- ingångar: startsidan och butiken ---------- */
  T.sniffHome = function () {
    var c = cur(), d = freeDeck(c).slice(0, 3);
    if (d.length < 3) d = dailyAll(c).slice(0, 3);
    if (d.length < 3) return "";
    var s = stats(), dd = dailyComplete(c);
    var meta = (dd ? "Dagens 10 är klar" : "Dagens 10 väntar") + (s.streak ? ". Du har sniffat " + s.streak + (s.streak === 1 ? " dag" : " dagar") + " i rad" : "");
    return '<section class="block tight sn-home"><div class="wrap"><div class="sn-promo rv"><div class="sn-promo-t stack"><span class="eyebrow">Sniffa</span><h2>Svep fram ' + esc(T.gen(c.name)) + " favoriter.</h2><p>Höger sparar, vänster hoppar över. Allt passar " + esc(c.name) + ", och det du sparar hamnar på din profil. Spela dagens kortlek, avgör en duell eller matcha med en vän.</p>" +
      '<p class="sn-meta">' + PAWI + "<span>" + meta + ".</span></p>" +
      '<div class="acts"><a class="btn sun" href="#sniffa/' + (dd ? "fri" : "dag") + '">' + (dd ? "Börja sniffa" : "Spela dagens 10") + '</a><a class="btn ghost" href="#sniffa/duell">Starta en duell</a></div></div><a class="sn-mini" href="#sniffa" aria-hidden="true" tabindex="-1">' +
      d.map(function (it, i) { return '<span class="m' + i + '" style="--tint:' + TINT[hash(it.p.id) % 5] + '"><img src="' + T.psrc(it.p, it.ci) + '" alt="" loading="lazy"></span>'; }).reverse().join("") + "</a></div></div></section>";
  };
  T.sniffShop = function () {
    return '<a class="mm-tog sn-tog" href="#sniffa"><span class="sn-tog-ic" aria-hidden="true">' + I.yes + "</span><span><b>Sniffa: svep fram favoriter</b><small>Bara det som passar " + esc(cur().name) + "</small></span></a>";
  };
})();
