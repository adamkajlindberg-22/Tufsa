/* Tufsa – Provrummet, "På husdjuret": prova plaggen på ett eget foto eller på exempeldjuren.
   Kunden lägger in ett foto, väljer plagg och färg och ser det på husdjuret. Exempeldjuren har färdiga bilder som visas direkt.
   Före- och efterbilderna sparas under Mitt konto. "I rummet" ligger i hemma.js och delar bildserver med den här filen.
   AI-bilder på egna foton skapas av Tufsas bildserver (window.TUFSA_AI). Utan den görs ett märkt montage i webbläsaren. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, prod = T.prod, render = T.render, IMG = T.IMG;
  var CFG = window.TUFSA_AI || {};
  function live() { return !!(CFG.url && CFG.key) && !(window.claude && claude.use); }

  /* exempelbilderna och de färdiga bilder som är skapade för dem */
  var EXP = [
    { id: "ex-doris", name: "Doris", sp: "hund", src: IMG + "ai-doris-fore.webp", w: 1600, h: 1067, ex: 1 },
    { id: "ex-sixten", name: "Sixten", sp: "katt", src: IMG + "ai-sixten-fore.webp", w: 1197, h: 1600, ex: 1 }
  ];
  var DONE = {};
  [["ex-doris", "doris", "nord-sele", [0, 1, 2, 3]], ["ex-doris", "doris", "rimfrost-tacke", [0, 1]], ["ex-doris", "doris", "skur-regnjacka", [0, 1]], ["ex-doris", "doris", "stig-sele", [0]], ["ex-doris", "doris", "fjall-halsband", [0]], ["ex-doris", "doris", "mys-fleece", [0]], ["ex-doris", "doris", "sval-kylvast", [0]], ["ex-doris", "doris", "syns-vast", [0]], ["ex-doris", "doris", "glad-bandana", [0]],
   ["ex-sixten", "sixten", "tur-kattsele", [0, 1]], ["ex-sixten", "sixten", "pling-halsband", [0]],
   ["ex-rum", "rum", "tall-klostrad", [0, 1]], ["ex-rum", "rum", "moln-badd", [0, 1]], ["ex-rum", "rum", "klatter-hylla", [0]], ["ex-rum", "rum", "stubbe-klostrad", [0]], ["ex-rum", "rum", "bulle-badd", [0]], ["ex-rum", "rum", "sten-skal", [0]]
  ].forEach(function (r) { r[3].forEach(function (ci) { DONE[r[0] + "|" + r[2] + "|" + ci] = "ai-" + r[1] + "-" + r[2] + (ci ? "-c" + ci : ""); }); });
  /* samma färdiga bilder används på produktsidan, startsidan och i rummet */
  T.aiShot = function (sp, pid, ci) { var n = DONE[(sp === "rum" ? "ex-rum" : sp === "katt" ? "ex-sixten" : "ex-doris") + "|" + pid + "|" + (ci || 0)]; return n ? IMG + n + ".webp" : ""; };
  T.aiCols = function (sp, pid) { return exFor({ id: sp === "rum" ? "ex-rum" : sp === "katt" ? "ex-sixten" : "ex-doris" }, pid).sort(function (a, b) { return a - b; }); };
  function exFor(ph, pid) { return Object.keys(DONE).filter(function (k) { return k.indexOf(ph.id + "|" + pid + "|") === 0; }).map(function (k) { return +k.split("|")[2]; }); }
  var STEPS = ["Läser ljuset i bilden", "Hittar husdjuret", "Anpassar storlek och passform", "Lägger skuggor och veck", "Putsar detaljerna"];
  var MAXP = 12, MAXI = 3;

  var ai = { ph: "", items: [], sel: 0, q: "", cat: "", sort: "bast", res: null, cmp: false, busy: false, step: 0, slide: 50, who: null, err: "", pet: null };
  var UP = [], SH = [], BEF = {}, loaded = false, dl = null, timer = 0;
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dl = d; }, function () { }); } catch (e) { }

  /* ---------- lagring: IndexedDB i webbläsaren, annars bara i minnet ---------- */
  var dbp = null, mem = false;
  function idb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try {
        var r = indexedDB.open("tufsa-studio", 1);
        r.onupgradeneeded = function () { var d = r.result; d.createObjectStore("photos", { keyPath: "id" }); d.createObjectStore("shots", { keyPath: "id" }); };
        r.onsuccess = function () { res(r.result); }; r.onerror = function () { mem = true; res(null); };
      } catch (e) { mem = true; res(null); }
    });
    return dbp;
  }
  function tx(store, mode, fn) { return idb().then(function (d) { if (!d) return null; return new Promise(function (res) { try { var q = fn(d.transaction(store, mode).objectStore(store)); q.onsuccess = function () { if (mode === "readonly") res(q.result); }; q.onerror = function () { res(null); }; if (mode !== "readonly") { q.transaction.oncomplete = function () { res(true); }; q.transaction.onabort = q.transaction.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); res(null); }; } } catch (e) { res(null); } }); }); }
  function agare() { return S.acct ? "k" + S.acct.since : ""; }
  /* före utloggning: det som är gjort som gäst eller på kontot märks med kontot, och döljs tills man loggar in igen */
  T.studioUt = function () {
    var a = agare(); if (!a) return;
    UP.forEach(function (p) { if (!p.ag) { p.ag = a; putP(p); } }); SH.forEach(function (x) { if (!x.ag) { x.ag = a; putS(x); } });
    Object.keys(BEF).forEach(function (k) { if (!BEF[k].ag) { BEF[k].ag = a; putS(BEF[k]); } });
  };
  T.studioLas = function (tom) {
    if (tom) { ai.ph = ""; ai.res = null; ai.items = []; ai.cmp = false; if (mem) { UP = []; SH = []; BEF = {}; } }
    return mem ? Promise.resolve() : load();
  };
  function load() {
    return Promise.all([tx("photos", "readonly", function (s) { return s.getAll(); }), tx("shots", "readonly", function (s) { return s.getAll(); })]).then(function (r) {
      /* nya foton (se finns) räknas från senaste besöket, äldre från när de lades in */
      var nu = Date.now(), ute = function (p) { return Math.max(p.ts, +p.se || 0) < nu - 30 * 864e5; }; (r[0] || []).forEach(function (p) { if (ute(p)) delX("photos", p.id); });
      /* på en delad dator ser man bara sina egna bilder: det som hör till ett konto syns när man är inloggad på det */
      var a = agare(), min = function (x) { return !x.ag || x.ag === a; };
      BEF = {}; (r[1] || []).forEach(function (x) { if (x.mode === "bef" && min(x)) BEF[x.id.slice(4)] = x; });
      UP = (r[0] || []).filter(function (p) { return !ute(p) && min(p); }).sort(function (a, b) { return a.ts - b.ts; }); SH = (r[1] || []).filter(function (x) { return x.mode !== "bef" && min(x); }).map(function (x) { x.before = window.TUFSA_ADR.asset(x.before); x.after = window.TUFSA_ADR.asset(x.after); return x; }).sort(function (a, b) { return b.ts - a.ts; }); loaded = true;
      UP.forEach(function (p) { if (p.se && nu - p.se > 432e5) { p.se = nu; putP(p); } });
      var v = T.view().name; if (v === "konto") render(); else fotoKlart(true);
    });
  }
  function putP(p) { if (UP.indexOf(p) < 0) return Promise.resolve(null); /* borttaget under tiden */ return tx("photos", "readwrite", function (s) { return s.put(p); }); }
  function putS(x) { return tx("shots", "readwrite", function (s) { return s.put(x); }); }
  function delX(store, id) { return tx(store, "readwrite", function (s) { return s.delete(id); }); }
  load();
  T.studioWipe = function (allt) {
    if (T.passUt) T.passUt(); document.dispatchEvent(new Event("tufsa-foton-bort"));
    if (allt) { tx("photos", "readwrite", function (s) { return s.clear(); }); tx("shots", "readwrite", function (s) { return s.clear(); }); }
    Object.keys(BEF).forEach(function (k) { delX("shots", BEF[k].id); }); BEF = {};
    UP.forEach(function (p) { delX("photos", p.id); }); SH.forEach(function (x) { delX("shots", x.id); }); UP = []; SH = []; ai.ph = ""; ai.res = null; ai.items = []; };

  /* ---------- foton och plagg ---------- */
  /* fotot i Djurpasset går att prova på direkt. Måtten läses in en gång per foto. */
  var DIM = {};
  /* måtten står i början av jpeg-filen, så fotot kan visas direkt utan att vänta på att bilden läses in */
  function jpgMatt(src) {
    if (src.slice(0, 23) !== "data:image/jpeg;base64,") return null;
    try {
      var b = atob(src.slice(23, 23 + 65536)), i = 2, k, u = function (n) { return b.charCodeAt(n) * 256 + b.charCodeAt(n + 1); };
      while (i < b.length - 9 && b.charCodeAt(i) === 255) { k = b.charCodeAt(i + 1); if (k >= 192 && k <= 207 && k !== 196 && k !== 200 && k !== 204) return u(i + 7) && u(i + 5) ? { w: u(i + 7), h: u(i + 5) } : null; i += 2 + u(i + 2); }
    } catch (e) { }
    return null;
  }
  /* ett foto som blev klart först efter att sidan ritades: byt från exempelhusdjuret, om kunden inte själv valt det */
  function fotoKlart(las) {
    var v = T.view().name, y = scrollY; if (ai.auto && mine(T.cur())) { ai.ph = ""; ai.res = null; }
    if (v === "provrummet" || (las && v === "hem") || (/^(butik|produkt|hem)$/.test(v) && !S.egenAv && T.egenNagon())) { render(); scrollTo(0, y); }
  }
  function passPhotos() {
    return S.pets.filter(function (p) { return p.photo; }).map(function (p) {
      var k = p.id + p.photo.length, d = DIM[k] || (DIM[k] = jpgMatt(p.photo) || undefined);
      if (!d) { DIM[k] = { wait: 1 }; var im = new Image(); im.onload = function () { DIM[k] = { w: im.naturalWidth, h: im.naturalHeight }; fotoKlart(); }; im.src = p.photo; return null; }
      return d.wait ? null : { id: "pass-" + p.id, pass: 1, src: p.photo, w: d.w, h: d.h, name: p.name, pet: p.id, sp: p.species };
    }).filter(Boolean);
  }
  function own() { return passPhotos().concat(UP.filter(function (p) { return p.mode !== "rum"; })); }
  function photos() { var c = T.cur(); return own().concat(EXP.slice().sort(function (a, b) { return (b.sp === c.species) - (a.sp === c.species); })); }
  function mine(c) { var l = own().filter(function (p) { return p.pet === c.id; }); return l[l.length - 1]; }
  function dflt() { var c = T.cur(), m = mine(c) || (T.isEx() ? own().pop() : null); return m ? m.id : c.species === "katt" ? "ex-sixten" : "ex-doris"; }
  function photo() {
    var c = T.cur(); if (ai.pet !== c.id) { ai.pet = c.id; ai.ph = ""; ai.res = null; ai.cmp = false; }
    var l = photos(), p = l.filter(function (x) { return x.id === ai.ph; })[0];
    if (!p) { ai.ph = dflt(); ai.auto = true; p = l.filter(function (x) { return x.id === ai.ph; })[0]; ai.items = ai.items.filter(function (it) { return fits(prod(it.pid), p); }); ready(p); }
    return p;
  }
  function spOf(ph) { if (ph.sp) return ph.sp; var pet = T.pets().filter(function (x) { return x.id === ph.pet; })[0]; return pet ? pet.species : "hund"; }
  function annan(ph) { return !ph.ex && ph.annan ? { id: "", name: spOf(ph) === "katt" ? "katten" : "hunden", species: spOf(ph), breed: "", allergy: [], annan: 1 } : null; }
  function petOf(ph) { return annan(ph) || T.pets().concat(T.EX).filter(function (x) { return x.id === (ph.ex ? ph.id : ph.pet); })[0] || T.petFor(spOf(ph)); }
  function demoEx(ph) { return !live() && !T.live() && !!ph.ex; }
  /* storleken gäller alltid kundens eget husdjur, även när bilden visar ett exempeldjur */
  /* eget foto utan Djurpass: då vet vi inga mått, och exempeldjurets storlek får aldrig hamna i varukorgen */
  function noPass(ph) { return !!annan(ph) || (!ph.ex || T.S.pets.length > 0) && !T.S.pets.some(function (x) { return x.id === ph.pet || x.species === spOf(ph); }); }
  function sizeFor(p, ph) { return p.sizes && !noPass(ph) ? T.fit(p, sizePet(ph)).size : ""; }
  function sizePet(ph) { return ph.ex ? T.petFor(ph.sp) : petOf(ph); }
  /* utan frilagd bild går en produkt från Shopify ändå att prova när AI:n är påkopplad: AI:n ritar in den från produktfotot */
  function cutOK(p) { return !!D.CUT[p.id] || (live() && !!p.ext && !!(p.imgs && p.imgs[0])); }
  /* med AI:n påkopplad och en Shopify-butik inkopplad provas butikens riktiga produkter, annars verktygens vanliga lista */
  function list() { return live() && T.shopOn() && D.PX ? D.P : T.toolList(); }
  function noCut(p) { return !T.cut(p, 0); }
  function pim(p, ci) { return T.cut(p, ci) || T.psrc(p, ci); }
  function refOf(p, ci) { if (!p.ext) return null; var u = T.cut(p, ci) || T.psrc(p, ci, true); return /^https:\/\//.test(u) ? u : null; }
  function fits(p, ph) { return T.wearable(p) && !!p && p.kind !== "koppel" && (p.kind !== "bricka" || (!ph.ex && !live())) && (p.a === "alla" || p.a === spOf(ph)); }
  /* passformen på eget foto (passa.js): prickarna och vinkeln sparas med fotot, för passfotot i Djurpasset */
  function pkPet(ph) { return ph.pass && S.pets.filter(function (x) { return x.id === ph.pet; })[0]; }
  /* v: 1 = framifrån (katt: från sidan). n utan prickar är från förr, då provar vi igen. */
  function pk(ph) { var o = pkPet(ph) || ph, m = o.pk; return !m || (m.v && m.n && !Object.keys(m.p || {}).length) ? { f: 0, p: {} } : m; }
  function vyn(ph) { return T.passa ? T.passa.vy(spOf(ph), pk(ph).v) : spOf(ph); }
  function setPk(ph, v) { var c = pkPet(ph); if (c) { c.pk = v; T.save(); } else { ph.pk = v; putP(ph); } if (T.passaNy) T.passaNy(); }
  function pa(ph, it) { return !ph.ex && !!T.passa && T.passa.har(prod(it.pid), vyn(ph)); }
  /* täcken och jackor syns inte framifrån, och kattens sele inte från sidan: då ber vi om ett annat foto */
  function ejVy(ph, p) { return !ph.ex && !!T.passa && !!pk(ph).v && !live() && !T.passa.har(p, vyn(ph)) && (/tacke|regn|kyl|vast/.test(p.kind) || spOf(ph) === "katt"); }
  function vinkelOrd(ph) { return spOf(ph) === "katt" ? "framifrån" : "från sidan"; }
  function paIts(ph) { return ai.items.filter(function (it) { return pa(ph, it); }); }
  function paKvar(ph) { var p = pk(ph).p; return T.passa.prickar(paIts(ph).map(function (it) { return it.pid; }), vyn(ph)).filter(function (k) { return !p[k]; }); }
  function done(ph, it) { return ph.ex && it ? DONE[ph.id + "|" + it.pid + "|" + it.ci] || "" : ""; }
  /* exempeldjuren har färdiga bilder: de visas direkt, utan väntan */
  function ready(ph) {
    var n = ai.items.length === 1 && done(ph, ai.items[0]);
    ai.res = n ? { src: IMG + n + ".webp", kind: "exempel", stamp: "AI-genererat exempel", label: label(ph) } : null;
  }
  function catalogue(all) {
    var ph = photo(), q = ai.q.trim(), now = ai.items[0] && ai.items[0].pid;
    var l = list().filter(function (p) { return cutOK(p) && fits(p, ph) && (!demoEx(ph) || exFor(ph, p.id).length || p.id === now); });
    if (all) return l;
    l = l.filter(function (p) { return !ai.cat || p.cat === ai.cat; });
    if (q) { var so = T.sokIds(ai.q); l = l.filter(function (p) { return so[p.id]; }); }
    var plats = {}; list().forEach(function (p, i) { plats[p.id] = i + (exFor(ph, p.id).length ? 0 : 1e5); });
    var key = { bast: function (p) { return plats[p.id]; }, billig: function (p) { return p.pr; }, dyr: function (p) { return -p.pr; }, namn: null }[ai.sort];
    return l.slice().sort(function (a, b) { return ejVy(ph, a) - ejVy(ph, b) || (key ? key(a) - key(b) : a.n.localeCompare(b.n, "sv")); });
  }
  function cats() { var seen = {}; catalogue(true).forEach(function (p) { seen[p.cat] = 1; }); return D.CATS.filter(function (c) { return seen[c.id]; }); }

  /* ---------- vyn ---------- */
  function box(ph) { return "aspect-ratio:" + ph.w + "/" + ph.h + ";--r:" + (ph.w / ph.h).toFixed(4); }
  function uteQ(q) { return q[0] < -.01 || q[0] > 1.01 || q[1] < -.01 || q[1] > 1.01; }
  /* en prick som kunden själv ska dra ligger alltid i bilden, även när gissningen hamnar utanför */
  function lagen(ph, sp) { var m = pk(ph), L = T.passa.lagen(sp, ph.w, ph.h, m); if (!m.a) Object.keys(L).forEach(function (k) { if (!m.p[k]) L[k] = [Math.min(.95, Math.max(.05, L[k][0])), Math.min(.93, Math.max(.05, L[k][1]))]; }); return L; }
  function paHtml(ph) {
    var l = paIts(ph); if (!l.length) return "";
    var sp = vyn(ph), m = pk(ph), L = lagen(ph, sp), kvar = paKvar(ph);
    return '<canvas class="pa-duk" aria-hidden="true"></canvas>' + T.passa.prickar(l.map(function (it) { return it.pid; }), sp).map(function (k) {
      return '<button type="button" class="pa-p' + (uteQ(L[k]) ? " ute" : "") + (m.p[k] ? " satt" : k === kvar[0] ? " nu" : "") + '" data-pa="' + k + '" style="left:' + (L[k][0] * 100).toFixed(2) + "%;top:" + (L[k][1] * 100).toFixed(2) + '%" aria-label="' + T.passa.NAMN[k] + ': dra pricken till ' + T.passa.ORD[k] + ", eller flytta den med piltangenterna" + '"><span>' + T.passa.NAMN[k] + "</span></button>";
    }).join("") + '<canvas class="pa-lupp" width="220" height="220" hidden aria-hidden="true"></canvas>';
  }
  function itemsHtml() {
    var ph0 = photo();
    return paHtml(ph0) + ai.items.map(function (it, i) {
      var p = prod(it.pid); if (pa(ph0, it) || ejVy(ph0, p)) return "";
      return '<button type="button" class="ai-it' + (i === ai.sel ? " on" : "") + (noCut(p) ? " ph" : "") + '" data-drag="it" data-n="' + i + '" style="left:' + it.x * 100 + "%;top:" + it.y * 100 + "%;width:" + it.s * 100 + "%;--rot:" + (it.r || 0) + 'deg" aria-label="Flytta ' + esc(p.n) + '. Dra eller använd piltangenterna."><img src="' + pim(p, it.ci) + '" alt="" draggable="false"' + (it.f ? ' class="flip"' : "") + ">" + (i === ai.sel ? '<i class="ai-grip" data-grip aria-hidden="true"></i>' : "") + (ai.items.length > 1 ? '<i class="ai-num">' + (i + 1) + "</i>" : "") + "</button>";
    }).join("");
  }
  /* plagget går inte att visa på det här fotot: säg vilket foto som behövs, och låt kunden lägga in det direkt */
  function ejHtml(ph) {
    var l = ai.items.filter(function (it) { return ejVy(ph, prod(it.pid)); }), it = l[0], p = it && prod(it.pid), an = !p ? 0 : own().filter(function (x) { return x.id !== ph.id && x.pet === ph.pet && spOf(x) === spOf(ph) && !pk(x).v && Object.keys(pk(x).p).length; })[0];
    return !p || ai.busy || ai.who === ph.id || (ai.hit && ai.hit.id === ph.id) ? "" : '<div class="pa-ejvy"><img src="' + pim(p, it.ci) + '" alt=""><div><b>' + esc(p.n) + " syns " + vinkelOrd(ph) + "</b><span>" + (an ? "Du har redan ett sådant foto." : "Lägg in ett foto där " + esc(petOf(ph).name || "husdjuret") + " syns " + vinkelOrd(ph) + ".") + "</span>" + (an ? '<button type="button" class="btn sun sm" data-act="aiPh" data-id="' + esc(an.id) + '">Visa på det fotot</button>' : '<label class="btn sun sm">' + CAM + '<span>Lägg in foto</span><input type="file" accept="image/*" data-ch="aiUp" class="sr"></label>') + "</div></div>";
  }
  function stage(ph) {
    var it = ai.items[0], p = it && prod(it.pid), who = petOf(ph).name || "Husdjuret";
    var tag = ph.ex ? '<span class="pv-on">' + (T.cur().id === ph.id ? "" : "Visas på ") + esc(ph.name) + "</span>" : "";
    if (ph.ex && ai.cmp && p) return '<div class="pv-cmp ' + ph.sp + '" id="aiStage">' + exFor(ph, p.id).sort().map(function (i) { return '<button type="button" data-act="aiCol" data-n="0" data-i="' + i + '" aria-label="Visa ' + esc(p.n) + " i " + esc(p.col[i].n.toLowerCase()) + '"><img src="' + IMG + DONE[ph.id + "|" + p.id + "|" + i] + '.webp" alt=""><span>' + esc(p.col[i].n) + "</span></button>"; }).join("") + "</div>";
    if (ai.res) {
      return '<div class="ai-stage ai-cmp" id="aiStage" style="' + box(ph) + ";--s:" + ai.slide + '%"><img class="ai-before" src="' + ph.src + '" alt="Före: ' + esc(who) + '"><img class="ai-after" src="' + ai.res.src + '" alt="Efter: ' + esc(ai.res.label) + '"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i>' +
        '<input class="ai-range" type="range" min="0" max="100" value="' + ai.slide + '" data-on="aiSlide" aria-label="Jämför före och efter">' + tag + (ai.res.kind === "exempel" || !ai.res.stamp ? "" : '<span class="ai-stamp">' + esc(ai.res.stamp) + "</span>") + "</div>";
    }
    /* exempeldjuret har ingen bild av plagget: visa produkten i stället för ett klistrat montage */
    if (demoEx(ph) && p) return '<div class="ai-stage pv-prod" id="aiStage" style="' + box(ph) + '"><img src="' + T.psrc(p, it.ci, 1) + '" alt="' + esc(p.n + " i " + p.col[it.ci].n.toLowerCase()) + '"><span class="pv-on">Produktbild</span></div>';
    return '<div class="ai-stage' + (ai.who === ph.id || (hitVisa(ph) && paIts(ph).length) ? " pa-vantar" + (ai.who === ph.id ? " vem" : "") : "") + '" id="aiStage" style="' + box(ph) + '"><img class="ai-photo" src="' + ph.src + '" alt="' + esc(who) + '" draggable="false">' + itemsHtml() + ejHtml(ph) + (ai.busy || ai.who === ph.id ? "" : ai.hit && ai.hit.id === ph.id ? hitHtml() : hitVisa(ph) ? '<button type="button" class="btn sun pa-auto" data-act="paHitta">' + STJ + 'Låt Tufsa hitta rätt</button><button type="button" class="linkbtn pa-sj2" data-act="paSjalv">Jag drar prickarna själv</button>' : paIts(ph).length ? (paKvar(ph).length ? '<span class="ai-tip pa-tip">' + esc(paTip(ph)) + "</span>" : '<span class="ai-tip pa-tip' + (ai.inn ? ' klar">' + esc(paTip(ph)) : '" hidden>') + "</span>") : ai.items.some(function (x) { return !ejVy(ph, prod(x.pid)); }) && !ai.moved ? '<span class="ai-tip">Dra på plats. Hörnet ändrar storlek.</span>' : "") +
      (ai.items.length || (ai.hit && ai.hit.id === ph.id) || ai.who === ph.id ? "" : '<div class="ai-hint"><b>Välj något ' + esc(who) + " ska prova.</b><span>" + (T.passa && T.passa.kan() && !ph.ex ? "Plagget formas efter kroppen." : "Det hamnar i bilden, och du drar det på plats.") + "</span></div>").replace(/^<div class="ai-hint">.*$/, function (m) { return catalogue(true).length ? m : ""; }) +
      (ai.busy ? '<div class="ai-busy" role="status"><i class="ai-scan" aria-hidden="true"></i><b>' + (live() ? STEPS[ai.step % STEPS.length] : "Sätter ihop bilden") + "…</b>" + (live() ? "<span>Det tar oftast 10–30 sekunder.</span>" : "") + "</div>" : "") + "</div>";
  }
  /* en sak i taget: nästa prick som ska på plats */
  function paTip(ph) { var k = paKvar(ph), alla = Object.keys(pk(ph).p).length; return !k.length ? alla ? ai.nyHit === ph.id ? "Klart! Dra i en prick om den ligger fel." : "Klart! Byt plagg, så sitter det rätt direkt." : "" : (alla ? "Dra nästa prick till " : "Dra pricken till ") + T.passa.ORD[k[0]] + "."; }
  /* ritad hund framifrån, i samma mått som mallen "fram" */
  var FRAM = '<svg viewBox="0 0 1000 1300" aria-hidden="true"><path d="M318 330C190 560 150 850 196 1210h608c46-360 6-650-122-880z" fill="#E3C594"/><path d="M430 640c-30 190-34 380-22 570h184c12-190 8-380-22-570z" fill="#F0DDB8"/><path d="M500 900v310" stroke="#C39A62" stroke-width="14"/><path d="M330 70C200 60 150 210 190 380c60 20 120-60 130-150zM670 70c130-10 180 140 140 310-60 20-120-60-130-150z" fill="#B98A52"/><ellipse cx="500" cy="205" rx="215" ry="195" fill="#E3C594"/><ellipse cx="500" cy="288" rx="118" ry="92" fill="#F0DDB8"/><circle cx="415" cy="180" r="24" fill="#2A211A"/><circle cx="585" cy="180" r="24" fill="#2A211A"/><ellipse cx="500" cy="250" rx="42" ry="30" fill="#2A211A"/><path d="M455 318q45 34 90 0" fill="none" stroke="#2A211A" stroke-width="12" stroke-linecap="round"/></svg>';
  function paTune(ph) {
    var l = paIts(ph), katt = spOf(ph) === "katt", sp = vyn(ph), v = !!pk(ph).v, vinkel = !ph.ex && ai.items.some(function (it) { var p = prod(it.pid); return T.passa && (T.passa.har(p, spOf(ph)) || T.passa.har(p, sp)); });
    if (!vinkel) return "";
    var M = T.passa.MALL[sp], vis = T.passa.prickar(l.map(function (it) { return it.pid; }), sp), satt = Object.keys(pk(ph).p).length;
    return '<div class="pa-tune">' + (hitVisa(ph) ? '<div class="pa-ej">' + STJ + '<p class="note">' + (ai.lager ? "Tryck på <b>Låt Tufsa hitta rätt</b>, så hamnar prickarna på plats. Fotot stannar i din webbläsare." : "Tryck på <b>Låt Tufsa hitta rätt</b>, så hamnar prickarna på plats. Första gången hämtas 16 MB. Fotot stannar i din webbläsare.") + "</p></div>" : "") + '<div class="seg pa-seg" role="group" aria-label="Hur är fotot taget?"><button type="button" data-act="paVinkel" data-v="" aria-pressed="' + !v + '">' + (katt ? "Framifrån" : "Från sidan") + '</button><button type="button" data-act="paVinkel" data-v="1" aria-pressed="' + v + '">' + (katt ? "Från sidan" : "Framifrån") + "</button></div>" +
      (l.length ? '<div class="pa-hur">' + (sp === "kattsida" ? "" : '<span class="pa-mall ' + sp + '" aria-hidden="true">' + (sp === "fram" ? FRAM : '<img src="' + IMG + (katt ? "ai-sixten-fore" : "ai-doris-fore") + '.webp" alt="" loading="lazy">') + vis.map(function (k) { return '<i style="left:' + M.pkt[k][0] / M.w * 100 + "%;top:" + M.pkt[k][1] / M.h * 100 + '%"></i>'; }).join("") + "</span>") + '<p class="note">' + (sp === "kattsida" ? "Dra prickarna till nacken och strupen. De sparas med fotot." : "Så ska prickarna sitta. De sparas med fotot, så nästa plagg sitter rätt direkt.") + '</p></div><div class="chips">' + (v ? "" : '<button type="button" class="chip" data-act="paVand">Vänd åt andra hållet</button>') + (hitKan(ph) && !hitVisa(ph) && pk(ph).a ? '<button type="button" class="chip" data-act="paHitta">Låt Tufsa hitta rätt' + (satt ? " igen" : "") + "</button>" : "") + (satt ? '<button type="button" class="chip" data-act="paOm">Börja om med prickarna</button>' : "") + "</div>" : "") + "</div>";
  }
  function addName() { return T.isEx() ? "ditt husdjur" : T.cur().name; }
  function strip(ph) {
    var has = own().length;
    return '<div class="pv-strip"><div class="ai-strip" role="list" aria-label="Bilder att prova på">' + photos().map(function (p) {
      return '<span class="ai-th-w" role="listitem"><button type="button" class="ai-th" data-act="aiPh" data-id="' + esc(p.id) + '" aria-pressed="' + (p.id === ph.id) + '"><img src="' + p.src + '" alt="' + (p.ex ? "Exempeldjuret " : "") + '"><small>' + esc(p.name) + "</small></button>" + (p.ex || p.pass ? "" : '<button type="button" class="ai-x" data-act="aiPhDel" data-id="' + p.id + '" aria-label="Ta bort bilden av ' + esc(p.name) + '">×</button>') + "</span>";
    }).join("") + '</div><label class="btn sun pv-add">' + CAM + "<span>" + (has ? "Nytt foto" : "Lägg in ett foto av " + esc(addName())) + '</span><input type="file" accept="image/*" multiple data-ch="aiUp" class="sr"></label></div>' +
      (has ? "" : '<p class="note pv-tip">Ta fotot från sidan i bra ljus, så går alla plagg att prova. Framifrån fungerar för selar, halsband och bandana. Det sparas i din webbläsare och raderas om du inte har varit här på 30 dagar.</p>');
  }
  var CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>';
  function colours(ph, it, n) {
    var p = prod(it.pid), have = demoEx(ph) ? exFor(ph, p.id) : [];
    return p.col.length < 2 ? "" : '<div><b class="pv-l">Färg: ' + esc(p.col[it.ci].n) + '</b><div class="dots">' + p.col.map(function (k, j) { var off = have.length && have.indexOf(j) < 0; return '<button type="button" class="dot' + (k.okand ? " txt" : "") + '" style="--c:' + k.hex + '" data-act="aiCol" data-n="' + n + '" data-i="' + j + '" aria-pressed="' + (j === it.ci) + '" aria-label="' + esc(k.n) + (off ? ", ingen bild på " + esc(ph.name) : "") + '"' + (off ? " disabled" : "") + ">" + (k.okand ? esc(k.n) : "") + "</button>"; }).join("") + "</div></div>";
  }
  function sizeTxt(ph) { if (ai.items.length !== 1) return ""; var f = sizeFor(prod(ai.items[0].pid), ph); return f && f !== "En storlek" ? " · " + f : ""; }
  /* ett plagg: namn, pris, passform, färg och köp. Samma ruta för exempel och egna foton. */
  function buyPanel(ph) {
    if (!ai.items.length) return "";
    var r = ai.res, one = ai.items.length === 1, it = ai.items[ai.sel] || ai.items[0], p = prod(it.pid), n = ai.items.indexOf(it), sum = ai.items.reduce(function (a, x) { return a + prod(x.pid).pr; }, 0), ex = exFor(ph, p.id);
    var rows = one ? "" : '<div class="ai-sel">' + ai.items.map(function (x, i) { var q = prod(x.pid); return '<div class="ai-row' + (i === n ? " on" : "") + '"><button type="button" class="ai-row-h" data-act="aiSel" data-n="' + i + '" aria-pressed="' + (i === n) + '"><i class="ai-num">' + (i + 1) + '</i><img src="' + pim(q, x.ci) + '" alt=""><span><b>' + esc(q.n) + "</b><small>" + esc(q.col[x.ci].n) + " · " + kr(q.pr) + "</small></span></button></div>"; }).join("") + "</div>";
    var make = ph.ex && done(ph, ai.items[0]) && one ? "" : demoEx(ph) ? '<p class="note">Vi har ingen bild av ' + esc(p.n) + " på " + esc(ph.name) + ". Lägg in ett eget foto, så ser du plagget på " + esc(addName()) + ".</p>"
      : r ? '<p class="note">' + (r.kind === "montage" ? paIts(ph).length === ai.items.length ? "Plagget är format efter prickarna på ditt foto. Det visar färg och hur det sitter. Storleken räknas från måtten, inte från bilden." : "Det här är ett montage av produktbilden på " + (ph.ex ? "exempelfotot" : "ditt foto") + ". Det visar färg och ungefärlig storlek, inte hur plagget faller." : "Skapad av AI från ditt foto. Passform och färg kan skilja något mot verkligheten.") + "</p>"
      : paTune(ph) + (pa(ph, it) || ejVy(ph, p) ? "" : '<div class="ai-tune"><label class="ai-scale">Storlek<input type="range" min="8" max="90" value="' + Math.round(it.s * 100) + '" data-on="aiScale" data-n="' + n + '"></label><label class="ai-scale">Lutning<input type="range" min="-60" max="60" value="' + Math.round(it.r || 0) + '" data-on="aiRot" data-n="' + n + '"></label><button type="button" class="chip" data-act="aiFlip" data-n="' + n + '" aria-pressed="' + !!it.f + '">Spegelvänd</button></div>') + (ai.items.every(function (x) { return ejVy(ph, prod(x.pid)); }) ? "" : '<div class="ai-go"><button class="btn sun big" data-act="aiMake"' + (ai.busy ? " disabled" : "") + ">" + (ai.busy ? "Ett ögonblick…" : live() ? "Skapa bilden med AI" : "Visa före och efter") + '</button><p class="note">' + (live() ? "Fotot skickas till vår bildserver för att skapa bilden och sparas inte där." : T.live() ? "Produktbilden läggs in på fotot i rätt färg. Bilden stannar i din webbläsare." : pa(ph, it) ? "Plagget formas efter dina prickar. Färg och passform är ungefärliga, och bilden stannar i din webbläsare." : "Produktbilden läggs på fotot där du drar den. Bilden stannar i din webbläsare.") + "</p></div>");
    var spar = r ? '<div class="hm-share pv-spar"><button class="btn sun sm" data-act="aiSave"' + (r.sparad ? " disabled>Sparad" : ">Spara bilden") + "</button>" + (kanDela() ? '<button class="btn ghost sm" data-act="aiDela">' + IDELA + "Dela</button>" : "") + '<button class="btn ghost sm" data-act="aiDl">' + INER + "Ladda ner</button></div>" : "";
    return '<div class="panel stack pv-buy">' + rows + '<div class="pv-h"><h2>' + esc(p.n) + '</h2><b class="price">' + kr(p.pr) + "</b></div>" + (noPass(ph) && p.sizes ? '<p class="fit no">' + (annan(ph) ? 'Vi har inga mått på ' + petOf(ph).name + '. Välj storlek på produktsidan, eller <a href="#djurpasset">skapa ett Djurpass</a>.' : '<a href="#djurpasset">Skapa ett Djurpass</a>, så räknar vi ut storleken.') + '</p>' : T.fitLine(p, sizePet(ph))) + colours(ph, it, n) + make +
      (ai.err ? '<p class="ai-err" role="alert">' + esc(ai.err) + "</p>" : "") +
      '<div class="acts"><button class="btn pri" data-act="aiCart">' + (one && noPass(ph) && p.sizes ? "Välj storlek" : one && p.kind === "bricka" ? "Skriv texten" : one ? "Lägg i varukorgen" + sizeTxt(ph) : "Lägg allt i varukorgen · " + kr(sum)) + "</button>" + (ph.ex && ex.length > 1 ? '<button class="btn ghost" data-act="aiCmp" aria-pressed="' + ai.cmp + '">' + (ai.cmp ? "Visa en färg" : "Jämför färgerna") + "</button>" : "") + '</div>' + spar + '<div class="acts pv-more">' +
      (r && r.kind !== "exempel" ? '<button class="linkbtn" data-act="aiBack">Ändra placeringen</button>' : "") + (ph.ex ? "" : '<button class="linkbtn" data-act="aiRm" data-n="' + n + '">Ta bort plagget</button>') + '<a class="linkbtn" href="#p-' + p.id + '">Till produktsidan</a></div></div>';
  }
  function grid() {
    var l = catalogue(), ph = photo(), tot = catalogue(true).length, cs = cats();
    return '<div class="ai-cat panel stack"><div class="ai-cat-h"><h2>Välj plagg</h2><span class="note">' + (tot ? tot + " till " + (spOf(ph) === "katt" ? "katt" : "hund") : "") + "</span></div>" +
      (tot > 8 ? '<div class="ai-cat-f"><input class="field" type="search" placeholder="Sök plagg" value="' + esc(ai.q) + '" data-on="aiQ" aria-label="Sök bland plaggen"><select class="field" data-ch="aiSort" aria-label="Sortera">' + [["bast", "Passar bäst"], ["billig", "Lägsta pris"], ["dyr", "Högsta pris"], ["namn", "Namn"]].map(function (o) { return '<option value="' + o[0] + '"' + (ai.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>" : "") +
      (cs.length > 1 && tot > 8 ? '<div class="chips ai-cats"><button type="button" class="chip" data-act="aiCat" data-v="" aria-pressed="' + !ai.cat + '">Alla</button>' + cs.map(function (c) { return '<button type="button" class="chip" data-act="aiCat" data-v="' + c.id + '" aria-pressed="' + (ai.cat === c.id) + '">' + esc(c.n) + "</button>"; }).join("") + "</div>" : "") +
      (l.length ? '<div class="ai-grid" id="aiGrid">' + T.merLista("plagg", [ph && ph.id, ai.q, ai.cat, ai.sort].join("|"), l.length, { auto: 1e4, minst: l.map(function (p) { return p.id; }).indexOf(ai.items[0] && ai.items[0].pid) + 1, html: function (a, z) { return l.slice(a, z).map(function (p) {
        var inn = ai.items.some(function (it) { return it.pid === p.id; }), f = sizeFor(p, ph);
        return '<button type="button" class="ai-pc' + (inn ? " in" : "") + '" data-act="aiPick" data-id="' + p.id + '" aria-pressed="' + inn + '"><span class="ai-pc-i"><img src="' + pim(p, 0) + '" alt="" loading="lazy"></span><b>' + esc(p.n) + "</b><small>" + kr(p.pr) + (f && f !== "En storlek" ? " · storlek " + esc(f) : "") + "</small>" + (ejVy(ph, p) ? '<small class="ai-pc-ej">Behöver foto ' + vinkelOrd(ph) + "</small>" : "") + "</button>";
      }).join(""); } }) + "</div>" : (tot ? '<p class="note">Inget plagg matchar sökningen.</p>' : '<p class="note">Just nu finns inga plagg att prova här. Rätt storlek står på varje produkt i butiken.</p><div class="acts"><a class="btn ghost" href="#butik/' + spOf(ph) + '">Till butiken</a></div>')) +
      (demoEx(ph) ? '<p class="note">På ett eget foto provar du alla plagg i butiken.</p>' : "") + "</div>";
  }
  function whoPanel() {
    if (!ai.who) return "";
    var ex = T.isEx();
    return '<div class="ai-who panel stack" role="group" aria-label="Vem är på bilden?"><b>' + (ex ? "Är det en hund eller katt?" : "Vem är på bilden?") + '</b><div class="chips">' + (ex ? "" : S.pets.map(function (p) { return '<button type="button" class="chip" data-act="aiWho" data-id="' + p.id + '">' + esc(p.name) + "</button>"; }).join("")) + '<button type="button" class="chip" data-act="aiWho" data-sp="hund">' + (ex ? "Hund" : "En annan hund") + '</button><button type="button" class="chip" data-act="aiWho" data-sp="katt">' + (ex ? "Katt" : "En annan katt") + "</button></div></div>";
  }
  function djur() {
    var ph = photo();
    ai.items = ai.items.filter(function (it) { return prod(it.pid); });
    /* eget foto: ett plagg ligger på direkt, så att man ser vad prickarna gör */
    if (!ph.ex && !ai.items.length && !ai.tom) { var e1 = catalogue(true).filter(function (p) { return pa(ph, { pid: p.id }); }), e0 = e1.filter(function (p) { return p.a === spOf(ph); })[0] || e1[0]; if (e0) addItem(e0.id, 0); }
    if (ph.ex && !ai.items.length) { var f = T.live() ? (catalogue(true)[0] || {}).id : ph.sp === "katt" ? "tur-kattsele" : "nord-sele"; if (f) { addItem(f, 0); ready(ph); } }
    return T.petRad({ on: petOf(ph) && !ph.ex ? petOf(ph).id : T.cur().id, cls: "lk-pets", lbl: "Vem ska prova?" }) + '<div class="ai-main"><div class="stack ai-left">' + whoPanel() + stage(ph) + strip(ph) + buyPanel(ph) + "</div>" + grid() + "</div>";
  }

  /* Provrummet: en plats, två sätt. Husdjuret (#provrummet) eller rummet (#provrummet/rummet). */
  V.provrummet = function (arg) {
    var rum = arg === "rummet", c = T.cur(), ph = rum ? null : photo(), h, lead;
    if (rum) { h = "Se den hemma hos dig."; lead = "Lägg ett A4-papper på golvet, ta en bild och se bädden eller klösträdet stå där i rätt storlek."; }
    else if (noPass(ph)) { h = annan(ph) ? "Prova på " + petOf(ph).name + "." : "Prova på ditt husdjur."; lead = T.passa.kan() ? "Välj plagg och färg, så formas det efter kroppen." : "Välj plagg och färg, och dra det på plats."; }
    else if (!ph.ex) { h = "Prova på " + petOf(ph).name + "."; lead = T.passa.kan() ? "Välj ett plagg, så formas det efter " + petOf(ph).name + ". Storleken räknas från måtten i Djurpasset." : "Välj plagg och dra prickarna på plats, så formar det sig efter " + petOf(ph).name + ". Storleken räknas från måtten i Djurpasset."; }
    else { h = T.isEx() ? "Prova på ditt husdjur." : "Prova på " + c.name + "."; lead = !catalogue(true).length ? "Lägg in ett foto, så är det klart när plaggen finns här." : T.isEx() ? "Byt plagg och färg på " + ph.name + ", eller lägg in ett foto av ditt eget husdjur." : "Lägg in ett foto av " + c.name + ". Så länge visar " + ph.name + " hur plaggen sitter, och storleken gäller " + (sizePet(ph).id === c.id ? c.name : ph.name) + "."; }
    /* inga plagg med provbild i butiken än: lova inget som inte går */
    if (!rum && !ph.ex && !catalogue(true).length) lead = "Fotot är sparat. När det finns plagg att prova ligger de här, i storleken som måtten i Djurpasset visar.";
    var tab = function (k, t, on) { return '<a href="#' + k + '"' + (on ? ' aria-current="page"' : "") + ">" + t + "</a>"; };
    return '<div class="wrap pv"><header class="page-head pv-head"><span class="eyebrow">Provrummet</span><h1>' + esc(h) + '</h1><p class="lead">' + esc(lead) + '</p><nav class="seg" aria-label="Vad vill du prova?">' + tab("provrummet", "På husdjuret", !rum) + tab("provrummet/rummet", "I rummet", rum) + "</nav></header>" + (rum ? T.hemma.view() : djur()) + '<div class="block tight"></div></div>';
  };

  /* ---------- händelser ---------- */
  function addItem(pid, ci) {
    var p = prod(pid), ph = photo(); if (!p) return;
    var have = ai.items.map(function (it) { return it.pid; }).indexOf(pid);
    if (have >= 0) { ai.sel = have; return; }
    ai.items = ai.items.filter(function (it) { return !ejVy(ph, prod(it.pid)); });
    if (ph.ex) { ai.items = []; var exs = exFor(ph, pid); if (!live() && exs.length && exs.indexOf(ci || 0) < 0) ci = exs[0]; }
    /* på eget foto byts plagget av samma slag: ny sele i stället för den förra, men halsbandet sitter kvar */
    var hals = function (x) { return /halsband|bandana/.test(prod(x).kind) ? 1 : prod(x).kind === "lampa" ? 2 : prod(x).kind === "bricka" ? 3 : 0; };
    if (pa(ph, { pid: pid }) || ejVy(ph, p)) ai.items = ai.items.filter(function (it) { return (!pa(ph, it) && !ejVy(ph, prod(it.pid))) || hals(it.pid) !== hals(pid); });
    if (ai.items.length >= MAXI) { toast("Högst tre plagg i samma bild. Ta bort ett först."); return; }
    var n = ai.items.length, ny = { pid: pid, ci: ci || 0, x: Math.min(0.85, 0.5 + (n ? (n % 2 ? -0.26 : 0.2) : 0)), y: 0.62, s: 0.3 }; framPlats(ny, ph);
    ai.items.push(ny); ai.sel = n;
    /* brickan och lampan behöver något att hänga i */
    if (/^(bricka|lampa)$/.test(p.kind) && pa(ph, ny) && !ai.items.some(function (it) { return /^(halsband|sele|bandana)$/.test(prod(it.pid).kind); })) {
      var hb = catalogue(true).filter(function (q) { return q.kind === "halsband" && pa(ph, { pid: q.id }); }).sort(function (a, b) { return a.pr - b.pr; })[0];
      if (hb && ai.items.length < MAXI) { ai.items.unshift({ pid: hb.id, ci: 0, x: .5, y: .62, s: .3 }); ai.sel = ai.items.length - 1; toast(hb.n + " ligger på, så att " + (p.kind === "bricka" ? "brickan" : "lampan") + " har något att hänga i", function () { ai.items = ai.items.filter(function (it) { return it.pid !== hb.id; }); ai.sel = 0; changed(); keepY(); }, "Ta bort"); }
    }
  }
  function changed() { ai.err = ""; ready(photo()); }
  function keepY() {
    var y = scrollY, R = [".ai-grid", ".ai-cats", ".ai-strip"], k = R.map(function (q) { var e = $(q); return e ? e.scrollLeft : 0; }), c = ai.cat;
    render(); scrollTo(0, y); /* raderna står kvar där man var, utom plaggen när man byter kategori */
    R.forEach(function (q, i) { var e = $(q); if (e && k[i] && (i || c === keepY.c)) e.scrollLeft = k[i]; }); keepY.c = c;
  }
  /* mobilen, efter "Visa före och efter": bilden ligger kvar överst och knapparna för köp, spara och dela syns under den */
  function toSpar() {
    var s = $("#aiStage"), b = $(".pv-buy .pv-spar"); if (!s || !b || getComputedStyle(s).position !== "sticky") return toStage();
    var y = scrollY + b.getBoundingClientRect().bottom - (innerHeight - 112); setTimeout(function () { scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }, 40);
  }
  function toStage() { var s = $(".ai-who") || $("#aiStage"), q = s && s.getBoundingClientRect(); if (!s || (innerWidth >= 900 && q.top > 60 && q.bottom < innerHeight + 40) || (getComputedStyle(s).position === "sticky" && q.top > 40 && q.bottom < innerHeight - 90)) return; var y = scrollY + s.getBoundingClientRect().top - Math.max(84, (innerHeight - 90 - s.offsetHeight) / 2); setTimeout(function () { scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }, 40); }
  ACT.aiPh = function (el) { ai.auto = false; if (ai.ph === el.dataset.id) return; ai.tom = false; ai.ph = el.dataset.id; ai.cmp = false; ai.who = null; var ph = photo(); ai.items = ai.items.filter(function (it) { return fits(prod(it.pid), ph); }).slice(0, ph.ex ? 1 : MAXI); ai.sel = 0; if (demoEx(ph) && ai.items[0]) { var it = ai.items[0], exs = exFor(ph, it.pid); if (!exs.length) ai.items = []; else if (exs.indexOf(it.ci) < 0) it.ci = exs[0]; } changed(); keepY(); };
  ACT.aiPhDel = function (el) { var id = el.dataset.id, x = UP.filter(function (p) { return p.id === id; })[0], pl = UP.indexOf(x), vald = ai.ph === id; if (!x) return; if (ai.hit && ai.hit.id === id) ai.hit = null; UP = UP.filter(function (p) { return p.id !== id; }); delX("photos", id); if (ai.ph === id) { ai.ph = ""; ai.res = null; ai.who = null; } keepY(); toast("Bilden är borttagen", function () { UP.splice(Math.min(pl, UP.length), 0, x); putP(x); if (vald) { ai.ph = id; ai.auto = false; ai.res = null; } render(); }); };
  ACT.aiPick = function (el) {
    var id = el.dataset.id, i = ai.items.map(function (it) { return it.pid; }).indexOf(id), ph = photo(); ai.cmp = false;
    if (i >= 0 && !ph.ex && i === ai.sel) { ai.tom = true; ai.items.splice(i, 1); ai.sel = Math.max(0, ai.items.length - 1); } else addItem(id, 0);
    changed(); keepY(); toStage();
  };
  ACT.aiSel = function (el) { ai.sel = +el.dataset.n; keepY(); };
  ACT.aiRm = function (el) { var k = +el.dataset.n, y = scrollY, foto = ai.ph, x = ai.items.splice(k, 1)[0], n = x && T.prod(x.pid); ai.tom = true; ai.sel = Math.max(0, ai.items.length - 1); changed(); keepY(); var st = $("#aiStage"), r = st && st.getBoundingClientRect(); if (r && (r.bottom < 200 || r.top > innerHeight - 200)) toStage(); if (x) toast((n ? n.n : "Plagget") + " är borttagen", function () { if (ai.ph !== foto || ai.items.length >= MAXI || ai.items.some(function (i) { return i.pid === x.pid; })) return; ai.items.splice(Math.min(k, ai.items.length), 0, x); ai.sel = ai.items.indexOf(x); changed(); keepY(); scrollTo(0, y); }); };
  ACT.aiCol = function (el) { ai.items[+el.dataset.n].ci = +el.dataset.i; ai.cmp = false; changed(); keepY(); };
  ACT.aiCmp = function () { ai.cmp = !ai.cmp; keepY(); toStage(); };
  ACT.aiCat = function (el) { ai.cat = el.dataset.v; keepY(); };
  ON.aiSort = function (el) { ai.sort = el.value; keepY(); };
  ON.aiQ = function (el) { ai.q = el.value; T.snart("plagg", aiSkriv); };
  function aiSkriv() { var g = $(".ai-cat"); if (!g) return; var tmp = document.createElement("div"); tmp.innerHTML = grid(); var ng = tmp.querySelector(".ai-grid, .ai-cat > p.note"), old = g.querySelector(".ai-grid, .ai-cat > p.note"); if (old && ng) old.replaceWith(ng); T.merSe(); }
  ON.aiScale = function (el) { var it = ai.items[+el.dataset.n]; it.s = +el.value / 100; var b = $('.ai-it[data-n="' + el.dataset.n + '"]'); if (b) b.style.width = it.s * 100 + "%"; };
  ON.aiRot = function (el) { var it = ai.items[+el.dataset.n]; it.r = +el.value; var b = $('.ai-it[data-n="' + el.dataset.n + '"]'); if (b) b.style.setProperty("--rot", it.r + "deg"); };
  ACT.aiFlip = function (el) { var it = ai.items[+el.dataset.n]; it.f = !it.f; keepY(); var b = $("[data-act=aiFlip]"); if (b) b.focus({ preventScroll: true }); };
  ON.aiSlide = function (el) { ai.slide = +el.value; var s = $("#aiStage"); if (s) s.style.setProperty("--s", ai.slide + "%"); };
  ACT.aiBack = function () { ai.res = null; keepY(); };
  ACT.aiWho = function (el) { var ph = UP.filter(function (p) { return p.id === ai.who; })[0]; ai.who = null; if (ph) { var pet = S.pets.filter(function (x) { return x.id === el.dataset.id; })[0]; ph.pet = pet ? pet.id : ""; ph.annan = !pet && S.pets.length ? 1 : 0; ph.sp = pet ? pet.species : el.dataset.sp || "hund"; ph.name = pet ? pet.name : ph.sp === "katt" ? "Din katt" : "Din hund"; putP(ph); var nasta = (ai.ko || []).filter(function (id) { return id !== ph.id && UP.some(function (p) { return p.id === id; }); }); ai.ko = nasta.slice(1); if (nasta[0]) { ai.who = nasta[0]; ai.ph = nasta[0]; ph = photo(); } ai.items = ai.items.filter(function (it) { return fits(prod(it.pid), ph); }); changed(); } keepY(); };

  /* uppladdning: krymps till högst 1600 px och sparas i webbläsaren */
  ON.aiUp = function (el) {
    var files = [].slice.call(el.files || []); el.value = "";
    if (!files.length) return;
    var room = MAXP - UP.length; if (room <= 0) { toast("Du har " + MAXP + " bilder. Ta bort någon först."); return; }
    var c = T.cur(), ex = T.isEx(); /* fotona gäller det husdjur som var valt när de valdes */
    Promise.all(files.slice(0, room).map(function (f) { return T.lasFoto(f, 1600).then(function (r) { return r.fel ? null : Math.min(r.w, r.h) < 120 || Math.max(r.w / r.h, r.h / r.w) > 4 ? { fel: 1 } : { src: r.c.toDataURL("image/jpeg", 0.86), w: r.w, h: r.h }; }); })).then(function (l) {
      var ok = l.filter(function (x) { return x && x.src; }), last = null, smal = l.filter(function (x) { return x && x.fel; }).length, trasig = l.length - ok.length - smal, over = files.length - l.length;
      if (!ok.length) { toast(smal ? "Bilden är för liten eller för smal. Prova en större bild där hela husdjuret syns." : "Bilden gick inte att läsa. Prova en jpeg eller png."); return; }
      var ej = [trasig ? trasig + (trasig === 1 ? " bild gick inte att läsa" : " bilder gick inte att läsa") : "", smal ? smal + (smal === 1 ? " bild var för liten" : " bilder var för små") : "", over ? "bara " + MAXP + " bilder får plats, så " + over + " lades inte till" : ""].filter(Boolean).join(", ");
      if (c.id && !ex && S.pets.indexOf(c) < 0) c = S.pets.filter(function (p) { return p.id === c.id; })[0] || T.cur();
      ok.forEach(function (x, i) {
        var p = { id: "u" + Date.now().toString(36) + i, ts: Date.now() + i, se: Date.now(), mode: "djur", src: x.src, w: x.w, h: x.h, name: ex ? (c.species === "katt" ? "Din katt" : "Din hund") : c.name, pet: ex ? "" : c.id, sp: c.species };
        UP.push(p); last = p; putP(p).then(function (r) { if (!r && !mem) toast("Bilden kunde inte sparas i webbläsaren. Den finns kvar tills sidan laddas om."); });
      });
      ai.ph = last.id; ai.auto = false; ai.pet = c.id; ai.cmp = false; ai.items.forEach(function (it) { it.x = 0.5; it.y = 0.62; });
      var fraga = ex || S.pets.length > 1; ai.tom = false; ai.ko = fraga ? UP.slice(-ok.length).map(function (p) { return p.id; }).reverse().slice(1) : [];
      ai.who = fraga ? last.id : null; changed();
      if (T.view().name !== "provrummet") { toast(ok.length > 1 ? ok.length + " bilder är tillagda i Provrummet" : "Bilden är tillagd i Provrummet", function () { T.go("provrummet"); }, "Visa"); return; }
      render(); if (ej) toast(ej.charAt(0).toUpperCase() + ej.slice(1) + "."); else if (ok.length > 1 || mem || !ai.who) toast(ok.length > 1 ? ok.length + " bilder är tillagda" : "Bilden är tillagd" + (mem ? ". Den sparas tills sidan laddas om." : "")); toStage();
    });
  };

  /* dra plaggen på plats */
  AFTER.provrummet = function (arg) {
    if (arg === "rummet") { T.hemma.after(); return; }
    var s = $("#aiStage"), pw = photo(), p0 = ai.items[0]; if (s && ai.res) { cmpEdge(s, ai.slide); if (ai.slide !== 50) s.setAttribute("data-rort", ""); }
    /* övriga färger hämtas i förväg, så att färgbytet sker direkt */
    if (pw.ex && p0) setTimeout(function () { exFor(pw, p0.pid).forEach(function (i) { warm(IMG + DONE[pw.id + "|" + p0.pid + "|" + i] + ".webp"); }); }, 500);
    if (!s || ai.res || ai.cmp) return;
    paStart(s, pw); if (ai.inn) s.classList.add("pa-in"); hitSjalv(pw);
    s.addEventListener("pointerdown", function (e) {
      var t = e.target.closest("[data-drag]"); if (!t) return;
      e.preventDefault(); t.setPointerCapture(e.pointerId);
      var n = +t.dataset.n, it = ai.items[n], r = s.getBoundingClientRect(), dx = e.clientX - r.left - it.x * r.width, dy = e.clientY - r.top - it.y * r.height, was = ai.sel; ai.sel = n;
      $$(".ai-it").forEach(function (b) { b.classList.toggle("on", +b.dataset.n === n); }); ai.moved = true; var tip = $(".ai-tip", s); if (tip) tip.remove();
      /* hörnet: avståndet till plaggets mitt ger storleken, vinkeln ger lutningen */
      var ar = t.offsetHeight / t.offsetWidth, cx = r.left + it.x * r.width, cy = r.top + it.y * r.height - t.offsetHeight / 2, d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1, a0 = Math.atan2(e.clientY - cy, e.clientX - cx), s0 = it.s, r0 = it.r || 0, grip = !!e.target.closest("[data-grip]");
      function mv(ev) {
        if (grip) {
          it.s = Math.min(0.9, Math.max(0.08, s0 * Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0));
          var g = r0 + (Math.atan2(ev.clientY - cy, ev.clientX - cx) - a0) * 180 / Math.PI; g = ((g + 540) % 360) - 180; it.r = Math.abs(g) < 3 ? 0 : Math.round(Math.max(-60, Math.min(60, g)));
          it.y = (cy - r.top + it.s * r.width * ar / 2) / r.height; t.style.top = it.y * 100 + "%"; t.style.width = it.s * 100 + "%"; t.style.setProperty("--rot", it.r + "deg");
          var q = $("[data-on=aiScale]"), z = $("[data-on=aiRot]"); if (q) q.value = it.s * 100; if (z) z.value = it.r; return;
        }
        it.x = Math.min(1, Math.max(0, (ev.clientX - dx - r.left) / r.width)); it.y = Math.min(1, Math.max(0, (ev.clientY - dy - r.top) / r.height)); t.style.left = it.x * 100 + "%"; t.style.top = it.y * 100 + "%"; }
      function up() { t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); if (was !== n) keepY(); }
      t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
    });
    s.addEventListener("keydown", function (e) {
      var t = e.target.closest(".ai-it"); if (!t) return; var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); var it = ai.items[+t.dataset.n]; it.x = Math.min(1, Math.max(0, it.x + d[0] * 0.02)); it.y = Math.min(1, Math.max(0, it.y + d[1] * 0.02)); t.style.left = it.x * 100 + "%"; t.style.top = it.y * 100 + "%";
    });
  };

  /* ---------- plagget formas efter prickarna ---------- */
  var paFoto = {}, paKo = 0;
  function fotoFor(ph) { return paFoto[ph.id] && paFoto[ph.id].src === ph.src ? paFoto[ph.id].im : (paFoto[ph.id] = { src: ph.src, im: loadImg(ph.src) }).im; }
  function paRita(s, ph, snabb) {
    var c = $(".pa-duk", s), l = paIts(ph); if (!c || !l.length) return Promise.resolve();
    var k = ++paKo, sp = vyn(ph);
    return Promise.all([fotoFor(ph)].concat(l.map(function (it) { return T.passa.lager(it.pid, it.ci, sp); }))).then(function (r) {
      if (k !== paKo || !c.isConnected) return; var im = r.shift(), d = snabb ? 1 : Math.min(2, window.devicePixelRatio || 1), w = Math.round(s.clientWidth * d), h = Math.round(s.clientWidth * ph.h / ph.w * d);
      if (!w) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } T.passa.rita(c, r, sp, pk(ph), T.passa.ljus(im, sp)); s.setAttribute("data-pa", "klar");
    }, function () { toast("Plagget gick inte att hämta. Kontrollera uppkopplingen och prova igen."); });
  }
  /* åt vilket håll husdjuret står läses av prickarna själva */
  function hall(sp, p, f) { var M = T.passa.MALL[sp].pkt, k = Object.keys(p).filter(function (x) { return M[x]; }), n = k.length, a = 0, b = 0, c = 0; if (sp !== "hund" || n < 2) return f; k.forEach(function (x) { a += M[x][0] / n; b += p[x][0] / n; }); k.forEach(function (x) { c += (M[x][0] - a) * (p[x][0] - b); }); return Math.abs(c) < 1 ? f : c < 0 ? 1 : 0; }
  function paStart(s, ph) {
    if (!paIts(ph).length) return; paRita(s, ph); s.classList.toggle("pa-klar", !paKvar(ph).length);
    var sp = vyn(ph), lp = $(".pa-lupp", s);
    function flytta() { var L = lagen(ph, sp); $$(".pa-p", s).forEach(function (b) { var q = L[b.dataset.pa]; b.style.left = q[0] * 100 + "%"; b.style.top = q[1] * 100 + "%"; b.classList.toggle("ute", uteQ(q)); }); }
    function satt(k, x, y, spara) {
      var m = pk(ph), n = Object.assign({}, m, { p: Object.assign({}, m.p) }); n.p[k] = [Math.min(1, Math.max(0, +x.toFixed(4))), Math.min(1, Math.max(0, +y.toFixed(4)))]; n.f = hall(sp, n.p, m.f);
      if (spara) setPk(ph, n); else (pkPet(ph) || ph).pk = n;
      flytta();
    }
    function visaKvar() { var kv = paKvar(ph); $$(".pa-p", s).forEach(function (b) { b.classList.toggle("satt", !!pk(ph).p[b.dataset.pa]); b.classList.toggle("nu", b.dataset.pa === kv[0]); }); var t = $(".pa-tip", s); if (t) { t.hidden = false; t.textContent = paTip(ph); t.classList.toggle("klar", !kv.length); } s.classList.toggle("pa-klar", !kv.length); }
    /* luppen visar det som fingret täcker */
    function lupp(x, y) {
      if (!lp) return; var z = lp.getContext("2d"), R = 110; lp.hidden = false; lp.classList.toggle("h", x < .5); fotoFor(ph).then(function (im) { var q = ph.w * .17; z.save(); z.clearRect(0, 0, 220, 220); z.beginPath(); z.arc(R, R, R - 3, 0, 7); z.clip(); z.fillStyle = "#10211A"; z.fillRect(0, 0, 220, 220); z.drawImage(im, x * ph.w - q / 2, y * ph.h - q / 2, q, q, 0, 0, 220, 220); var dk = $(".pa-duk", s); if (dk && dk.width) z.drawImage(dk, x * dk.width - q * dk.width / ph.w / 2, y * dk.height - q * dk.width / ph.w / 2, q * dk.width / ph.w, q * dk.width / ph.w, 0, 0, 220, 220); z.restore(); z.strokeStyle = "#F7BE38"; z.lineWidth = 3; z.beginPath(); z.moveTo(R - 16, R); z.lineTo(R + 16, R); z.moveTo(R, R - 16); z.lineTo(R, R + 16); z.stroke(); });
    }
    $$(".pa-p", s).forEach(function (b) {
      b.addEventListener("pointerdown", function (e) {
        if (e.button) return; e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); b.focus({ preventScroll: true }); b.classList.add("drar");
        var r = s.getBoundingClientRect(), k = b.dataset.pa, L = lagen(ph, sp)[k], dx = e.clientX - r.left - L[0] * r.width, dy = e.clientY - r.top - L[1] * r.height, ram = 0, x = L[0], y = L[1];
        lupp(x, y);
        function mv(ev) { x = (ev.clientX - dx - r.left) / r.width; y = (ev.clientY - dy - r.top) / r.height; satt(k, x, y); if (!ram) ram = requestAnimationFrame(function () { ram = 0; paRita(s, ph, true); lupp(Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))); }); }
        function up() { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up); b.classList.remove("drar"); if (lp) lp.hidden = true; satt(k, x, y, true); visaKvar(); if (ram) cancelAnimationFrame(ram); paRita(s, ph); }
        b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      });
      b.addEventListener("keydown", function (e) {
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation();
        var k = b.dataset.pa, L = lagen(ph, sp)[k], st = e.shiftKey ? .03 : .008; satt(k, L[0] + d[0] * st, L[1] + d[1] * st * ph.w / ph.h, true); visaKvar(); paRita(s, ph);
      });
    });
    if (!paStart.r) { paStart.r = 1; var to; addEventListener("resize", function () { clearTimeout(to); to = setTimeout(function () { var q = $("#aiStage"); if (q && T.view().name === "provrummet" && $(".pa-duk", q)) paRita(q, photo()); }, 200); }); }
  }
  /* ---------- Tufsa hittar rätt: prickarna sätts av sig själva (passa.js) ---------- */
  var STJ = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14l.9 2.6 2.6.9-2.6.9L18 21l-.9-2.6-2.6-.9 2.6-.9z" fill="currentColor"/></svg>';
  function hitKan(ph) { return !!(ph && !ph.ex && T.passa && T.passa.kan() && !ai.hit); }
  function hitVisa(ph) { return hitKan(ph) && ai.who !== ph.id && !pk(ph).a && !Object.keys(pk(ph).p).length && !ai.hitFel; }
  function hitTxt() { var h = ai.hit; return !h ? "" : h.st === "hamtar" && h.del >= .995 ? "Startar hjälpen" : h.st === "hamtar" ? "Hämtar hjälpen " + Math.round(h.del * 100) + " %" : h.st === "letar" ? "Letar upp nacke och bröst" : "Förbereder"; }
  function hitHtml() { return '<div class="ai-busy pa-letar" role="status"><i class="ai-scan" aria-hidden="true"></i><b>' + hitTxt() + '…</b><progress class="pa-del" max="1" value="' + (ai.hit.del || 0) + '" aria-hidden="true"></progress><button type="button" class="linkbtn pa-sj" data-act="paSjalv">Jag drar prickarna själv</button></div>'; }
  /* framifrån: produktbilden läggs på bröstet eller runt halsen, lika bred som husdjuret */
  function framPlats(it, ph) {
    var m = pk(ph), n = m.n, p = prod(it.pid); if (ph.ex || !m.v || !n || !p) return;
    var K = { sele: [1.3, .95], halsband: [.82, .62], bandana: [1, .86], lampa: [.22, 1.15], koppel: [1, 1] }[p.kind] || [1.6, .9], d = T.cutDim(p, it.ci), ar = d ? d[1] / d[0] : 1;
    it.s = Math.max(.06, Math.min(.95, n.w * K[0])); it.x = Math.max(.02, Math.min(.98, n.x)); it.y = Math.max(.05, Math.min(1.2, n.y + it.s * ph.w * ar / ph.h * K[1])); it.r = n.r; ai.moved = true;
  }
  /* sökningen kan bli klar när kunden är någon annanstans: rita bara om sidor som visar bilden, och aldrig medan någon skriver */
  function visaHit() {
    var v = T.view().name, a = document.activeElement; if (v === "provrummet") { keepY(); return; }
    if (/^(hem|butik|produkt|onskelista|promenadkollen)$/.test(v) && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && $("#modal").hidden) keepY();
  }
  function hittaRatt(ph, text) {
    if (!hitKan(ph)) return Promise.resolve(false);
    var gam = pk(ph), namn = petOf(ph).name || "husdjuret", sp = spOf(ph), vis = function () { var b = $(".pa-letar b"), q = $(".pa-del"); if (b) b.textContent = hitTxt() + "…"; if (q) q.value = ai.hit ? ai.hit.del || 0 : 1; if (text) text(hitTxt()); };
    var nu = ai.hit = { id: ph.id, st: "", del: 0 }; ai.res = null; if (T.view().name === "provrummet") keepY(); vis();
    return fotoFor(ph).then(function (im) { return T.passa.hitta(im, sp, function (m) { if (ai.hit !== nu) return; if (m.typ === "hamtar") { if (m.del >= 1 || m.del - ai.hit.del > .01 || !ai.hit.st) { ai.hit.st = "hamtar"; ai.hit.del = m.del; vis(); } } else { ai.hit.st = "letar"; vis(); } }); }).then(function (r) {
      if (ai.hit !== nu) return false; ai.hit = null; ai.lager = true; var v = T.view().name, katt = sp === "katt";
      if (!r.ok) { setPk(ph, Object.assign({}, gam, { a: 1 })); visaHit(); toast("Det gick inte att se hela " + namn + ". Dra prickarna själv, eller prova ett annat foto."); return false; }
      setPk(ph, { f: r.f, v: r.v ? 1 : 0, p: r.p, n: r.n, a: 1 }); if (photo().id === ph.id) ai.items.forEach(function (it) { framPlats(it, ph); }); ai.nyHit = ph.id; ai.inn = true;
      S.egenAv = false; T.save(); visaHit(); ai.inn = false;
      if (ai.sen === nu) { ai.sen = null; if (v === "provrummet" && photo().id === ph.id) setTimeout(function () { ACT.aiMake(); }, 0); }
      if (v !== "provrummet") toast(!r.v ? "Nu visas plaggen på " + namn : katt ? "Nu visas halsbandet på " + namn + ". För selen behövs ett foto framifrån." : "Nu visas selar och halsband på " + namn + ". För täcken och jackor behövs ett foto från sidan.");
      return true;
    }).catch(function () { if (ai.hit !== nu) return false; ai.hit = null; ai.hitFel = 1; visaHit(); toast("Hjälpen gick inte att hämta. Dra prickarna själv, det går lika bra."); return false; });
  }
  ACT.paSjalv = function () { var ph = photo(); ai.hit = null; setPk(ph, Object.assign({}, pk(ph), { a: 1 })); keepY(); };
  ACT.paHitta = function () { ai.hitFel = 0; hittaRatt(photo()); };
  T.hittaRatt = hittaRatt;
  /* av sig själv på dator, och överallt när modellen redan är hämtad. På mobilnät frågar vi först. */
  function hitSjalv(ph) {
    if (!hitVisa(ph)) return; var spar = navigator.connection && navigator.connection.saveData;
    var stor = innerWidth >= 900 && matchMedia("(pointer:fine)").matches && !spar;
    if (stor) { hittaRatt(ph); return; }
    if (ai.lagerKoll) return; ai.lagerKoll = 1; T.passa.hamtad().then(function (j) { ai.lagerKoll = 0; ai.lager = j; if (j && T.view().name === "provrummet" && photo().id === ph.id && hitVisa(ph)) hittaRatt(ph); });
  }
  T.hittaSjalv = function () { var ph = mine(T.cur()); if (T.isEx() || !hitVisa(ph)) return; T.passa.hamtad().then(function (j) { if (j && hitVisa(ph)) hittaRatt(ph); }); };
  /* fotot finns men ingen har satt prickarna: strömbrytaren i butiken gör det */
  T.egenKan = function () { if (T.isEx()) return false; var ph = mine(T.cur()); return !!ph && hitVisa(ph) && D.P.some(function (p) { return T.passa.har(p, T.cur().species); }); };

  /* ---------- kundens eget husdjur i butiken: varorna visas på fotot som prickarna är satta på ---------- */
  var EG = {}, EGL = [], egKo = Promise.resolve();
  /* det senaste fotot där plagget går att visa: från sidan i första hand, annars framifrån */
  function egenFoto(p) {
    var c = T.cur(); if (c.ex || !T.passa || /^(lampa|bricka)$/.test(p.kind)) return null;
    var l = own().filter(function (x) { return x.pet === c.id && T.passa.har(p, vyn(x)); }), i, v, m;
    for (v = 0; v < 2; v++) for (i = l.length - 1; i >= 0; i--) {
      if ((pk(l[i]).v ? 1 : 0) !== v) continue; m = pk(l[i]).p; var k = T.passa.prickar([p.id], vyn(l[i])), kvar = k.filter(function (q) { return !m[q]; }).length;
      if (!kvar || (!v && kvar === 1 && Object.keys(m).length >= 3)) return l[i];
    }
    return null;
  }
  T.egenOK = function (p) { return !!(p && egenFoto(p)); };
  T.egenNagon = function () { return D.P.some(T.egenOK); };
  T.egenMitt = function (p) { return egenMittAv(egenFoto(p), p.id); };
  function egenMittAv(ph, id) { var p = prod(id), sp = vyn(ph), L = T.passa.lagen(sp, ph.w, ph.h, pk(ph)), k = T.passa.prickar([p.id], sp); return k.reduce(function (a, q) { return [a[0] + L[q][0] / k.length, a[1] + L[q][1] / k.length]; }, [0, 0]).map(function (v) { return Math.round(Math.min(100, Math.max(0, v * 100))) + "%"; }).join(" "); };
  /* ger bildens adress direkt om den finns, annars räknas den ut och f anropas */
  T.egenBild = function (p, ci, max, f) {
    var ph = egenFoto(p); if (!ph) return ""; var key = [ph.id, ph.src.length, JSON.stringify(pk(ph)), p.id, ci || 0, max].join("|"); if (EG[key]) { if (!EG[key].u && f) EG[key].v.push(f); return EG[key].u || ""; }
    var eg = EG[key] = { v: f ? [f] : [] }; EGL.push(key); /* v: alla som väntar på samma bild, även kort som ritats om under tiden */
    egKo = egKo.then(function () { return fotoFor(ph); }).then(function (im) { return T.passa.bild(im, [{ pid: p.id, ci: ci || 0 }], vyn(ph), pk(ph), max); }).then(function (c) { return new Promise(function (r) { c.toBlob(r, "image/jpeg", .88); }); }).then(function (b) {
      eg.u = URL.createObjectURL(b); while (EGL.length > 60) { var o = EGL.shift(); if (EG[o] && EG[o].u) URL.revokeObjectURL(EG[o].u); delete EG[o]; } eg.v.splice(0).forEach(function (g) { try { g(eg.u); } catch (e) { } });
    }).catch(function () { delete EG[key]; EGL = EGL.filter(function (x) { return x !== key; }); });
    return "";
  };
  /* korten i butiken fylls i när de syns */
  var egIO = "IntersectionObserver" in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (!x.isIntersecting) return; egIO.unobserve(x.target); var a = x.target, p = prod(a.dataset.egen); if (!p || !egenFoto(p)) return; var satt = function (u) { if (!a.isConnected) return; var i = $("img", a); i.removeAttribute("srcset"); i.src = u; i.style.objectPosition = T.egenMitt(p); a.classList.add("egen"); var on = $(".pc-on", a); if (on) on.textContent = "På " + T.cur().name; }, u = T.egenBild(p, 0, 760, satt); if (u) satt(u); }); }, { rootMargin: "300px" }) : null;
  T.egenKort = function () { if (egIO) $$("[data-egen]").forEach(function (a) { if (!a.dataset.egSett) { a.dataset.egSett = 1; egIO.observe(a); } }); };
  if (egIO) new MutationObserver(function () { if (T.egenKort.t) return; T.egenKort.t = setTimeout(function () { T.egenKort.t = 0; T.egenKort(); }, 60); }).observe($("#main") || document.body, { childList: true, subtree: true });
  ACT.shopEgen = function (el) {
    if (!T.egenNagon() && T.egenKan()) { S.egenAv = false; el.setAttribute("aria-busy", "true"); hittaRatt(mine(T.cur()), function (m) { var b = $("[data-act=shopEgen]"); if (b) b.textContent = m; }); return; } S.egenAv = !S.egenAv; T.save(); render(); var b = $("[data-act=shopEgen]"); if (b) b.focus({ preventScroll: true }); };

  ACT.paVinkel = function (el) { var ph = photo(), m = Object.assign({}, pk(ph)); m.v = el.dataset.v ? 1 : 0; setPk(ph, m); ai.items.forEach(function (it) { it.x = .5; it.y = .62; framPlats(it, ph); }); keepY(); toStage(); };
  ACT.paVand = function () { var ph = photo(); setPk(ph, { f: pk(ph).f ? 0 : 1, p: {}, a: 1 }); keepY(); };
  ACT.paOm = function () { var ph = photo(), f = pk(ph), n = { f: f.f, v: f.v, p: {}, a: 1 }; setPk(ph, n); keepY(); toast("Prickarna är tillbaka på start", function () { setPk(ph, f); keepY(); }); };

  /* ---------- skapa bilden ---------- */
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) i.crossOrigin = "anonymous"; i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
  function label(ph) { ph = ph || photo(); var n = ai.items.map(function (it) { var p = prod(it.pid); return p.n + " i " + p.col[it.ci].n.toLowerCase(); }); return (ph.ex || ph.pet ? petOf(ph).name : ph.name) + " med " + (n.length > 1 ? n.slice(0, -1).join(", ") + " och " + n[n.length - 1] : n[0]); }
  /* montage i webbläsaren: produktbilderna på fotot, med en mjuk skugga. Märks som montage. */
  async function montage(ph) {
    var c = document.createElement("canvas"), k = Math.min(1, 1600 / Math.max(ph.w, ph.h)); c.width = Math.round(ph.w * k); c.height = Math.round(ph.h * k);
    var x = c.getContext("2d"); x.drawImage(await loadImg(ph.src), 0, 0, c.width, c.height);
    /* Produkten får fotots ljus: färgton och ljushet från platsen, och samma fördelning av ljus och skugga.
       Ritas utan canvas-filter, som Safari saknar. */
    function tone(l, t, w, h) { var sx = Math.max(0, Math.round(l - w * .1)), sy = Math.max(0, Math.round(t - h * .1)), sw = Math.max(1, Math.min(c.width - sx, Math.round(w * 1.2))), sh = Math.max(1, Math.min(c.height - sy, Math.round(h * 1.2))), q = document.createElement("canvas"), z = q.getContext("2d"), R = 0, G = 0, B = 0, i, n = 64; q.width = q.height = 8; z.drawImage(c, sx, sy, sw, sh, 0, 0, 8, 8); var d = z.getImageData(0, 0, 8, 8).data; for (i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; } R /= n; G /= n; B /= n; var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255; return { map: q, br: Math.min(1, Math.max(0.66, 0.56 + lum * 0.62)), warm: Math.min(0.3, Math.max(-0.12, (R - B) / 255)) }; }
    var paL = paIts(ph); if (paL.length) x.drawImage(await T.passa.bild(await fotoFor(ph), paL, vyn(ph), pk(ph), 1600), 0, 0, c.width, c.height);
    for (var i = 0; i < ai.items.length; i++) {
      if (pa(ph, ai.items[i]) || ejVy(ph, prod(ai.items[i].pid))) continue;
      var it = ai.items[i], p = prod(it.pid), im = await loadImg(T.cut(p, it.ci)), w = Math.max(2, Math.round(it.s * c.width)), h = Math.max(2, Math.round(w * im.naturalHeight / im.naturalWidth)), l = it.x * c.width - w / 2, tp = it.y * c.height - h, tn = tone(l, tp, w, h);
      var o = document.createElement("canvas"), y = o.getContext("2d"), u = function (v) { return Math.max(0, Math.min(255, Math.round(v * 255))); }; o.width = w; o.height = h;
      y.drawImage(im, 0, 0, w, h); y.globalCompositeOperation = "multiply"; y.fillStyle = "rgb(" + u(tn.br * (1 + tn.warm * .3)) + "," + u(tn.br) + "," + u(tn.br * (1 - tn.warm * .7)) + ")"; y.fillRect(0, 0, w, h);
      y.globalCompositeOperation = "soft-light"; y.globalAlpha = .38; y.imageSmoothingQuality = "high"; y.drawImage(tn.map, 0, 0, w, h); y.globalAlpha = 1; y.globalCompositeOperation = "destination-in"; y.drawImage(im, 0, 0, w, h);
      x.save(); x.translate(it.x * c.width, tp + h / 2); x.rotate((it.r || 0) * Math.PI / 180); if (it.f) x.scale(-1, 1);
      x.shadowColor = "rgba(30,20,10,.42)"; x.shadowBlur = Math.max(4, w * .05); x.shadowOffsetY = Math.max(2, w * .018); x.drawImage(o, -w / 2, -h / 2); x.restore();
    }
    return c.toDataURL("image/jpeg", 0.88);
  }
  async function toData(src, max) { var im = await loadImg(src), k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.86); }
  async function post(body) {
    body.device = dev();
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 150000);
    try {
      var r = await fetch(CFG.url, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", apikey: CFG.key, Authorization: "Bearer " + CFG.key }, body: JSON.stringify(body) }), j = await r.json().catch(function () { return {}; });
      if (!r.ok || !j.image) throw new Error(j.error || "server");
      return j.image;
    } finally { clearTimeout(to); }
  }
  async function server(ph) {
    var c = petOf(ph);
    return post({
      mode: "djur", ex: ph.ex ? ph.id : null, photo: ph.ex ? null : await toData(ph.src, 1600), known: null,
      animal: { species: spOf(ph), breed: T.breedName(c) || "", weight: c.weight || null },
      items: ai.items.map(function (it) { var p = prod(it.pid); return { id: p.id, ci: it.ci, colour: p.col[it.ci].n, name: p.n, kind: p.kind, x: +it.x.toFixed(3), y: +it.y.toFixed(3), w: +it.s.toFixed(3), size: null, ref: refOf(p, it.ci), wear: true }; })
    });
  }
  /* i rummet: hemma.js skickar bilden, måttet och produkternas verkliga storlek */
  T.aiLive = live;
  T.aiRoom = async function (src, items, known) {
    try { return await post({ mode: "rum", ex: null, photo: await toData(src, 1600), animal: null, known: known, items: items.map(function (x) { var p = prod(x.pid); return { id: p.id, ci: x.ci, colour: p.col[x.ci].n, name: p.n, kind: p.kind, x: x.x, y: x.y, w: x.w, size: x.size, ref: refOf(p, x.ci), wear: false }; }) }); }
    catch (e) { throw new Error(errTxt(e)); }
  };
  function dev() { try { var k = localStorage.getItem("tufsa-dev"); if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("tufsa-dev", k); } return k; } catch (e) { return "x"; } }
  var ERR = { daily_cap: "Du har skapat dagens AI-bilder. Fler i morgon.", global_cap: "AI-bilderna är slut för i dag. Prova igen i morgon.", too_large: "Bilden är för stor. Prova en mindre bild.", bad_request: "Något i bilden eller placeringen gick inte att använda. Prova igen.", provider_failed: "AI:n kunde inte skapa bilden den här gången. Prova igen om en stund." };
  function errTxt(e) { return ERR[e && e.message] || (e && e.name === "AbortError" ? "Det tog för lång tid. Prova igen." : "Bilden gick inte att skapa. Kontrollera nätet och prova igen."); }
  ACT.aiMake = async function () {
    if (!ai.items.length || ai.busy) return;
    /* prickarna är inte satta: Tufsa hittar dem först, så att plagget aldrig hamnar i luften */
    if (!live() && !ai.hit && hitVisa(photo())) { var ofix = photo().id; hittaRatt(photo()).then(function (ja) { if (ja && T.view().name === "provrummet" && photo().id === ofix) ACT.aiMake(); }); toStage(); return; }
    if (ai.hit) { ai.sen = ai.hit; toStage(); return; } /* sökningen pågår: bilden görs så fort den är klar */
    var ph = photo(), vad = function () { return photo().id + JSON.stringify(ai.items.map(function (it) { return [it.pid, it.ci]; })); }, da = vad(); ai.busy = true; ai.err = ""; ai.step = 0; keepY(); toStage();
    clearInterval(timer); if (live()) timer = setInterval(function () { ai.step++; var b = $(".ai-busy b"); if (b) b.textContent = STEPS[ai.step % STEPS.length] + "…"; }, 1800);
    var res = null;
    try { res = live() ? { src: await server(ph), kind: "ai", stamp: "AI-genererad förhandsvisning" } : { src: await montage(ph), kind: "montage", stamp: ai.items.every(function (it) { return pa(ph, it); }) ? "" : "Montage" }; }
    catch (e) { ai.err = errTxt(e); }
    clearInterval(timer); ai.busy = false; if (da !== vad()) { res = null; ai.err = ""; }
    if (res) { res.label = label(ph); ai.res = res; ai.slide = 50; var l1 = paIts(ph); if (l1.length === 1) { var mx = parseInt(egenMittAv(ph, l1[0].pid), 10); if (mx < 50) ai.slide = Math.max(10, mx - 24); } }
    if (T.view().name !== "provrummet") return;
    keepY(); var s = $("#aiStage"); if (res && s) { s.classList.add("ai-reveal"); toSpar(); }
  };
  /* sparar före och efter under Mina bilder. Används också av "I rummet". */
  T.studioSave = async function (x, el, res) {
    if (res && (res.sparad || res.spar)) return; if (res) res.spar = 1; /* samma bild sparas bara en gång, även om sidan ritats om */
    el.disabled = true;
    var shot = { id: "s" + Date.now().toString(36), ts: Date.now(), mode: x.mode, label: x.label, kind: x.kind, stamp: x.stamp, w: x.w, h: x.h, items: x.items, pet: x.pet || "" };
    try { shot.before = x.ex ? x.before : await toData(x.before, 1200); shot.after = x.kind === "exempel" ? x.after : await toData(x.after, 1400); } catch (e) { if (res) res.spar = 0; el.disabled = false; toast("Bilden gick inte att spara"); return; }
    SH.unshift(shot); if (!await putS(shot) && !mem) { SH = SH.filter(function (s) { return s !== shot; }); if (res) res.spar = 0; el.disabled = false; toast("Webbläsarens lagring är full. Ta bort några bilder i Mina bilder, eller ladda ner den här.", T.visaBilder, "Mina bilder"); return; } if (res) res.sparad = 1; if (!el.isConnected) el = $('[data-act="' + el.dataset.act + '"]') || el; el.disabled = true; el.textContent = "Sparad";
    toast(mem ? "Sparad i Mina bilder tills sidan laddas om" : "Bilden är sparad i Mina bilder", T.visaBilder, "Visa");
  };
  T.studioDl = async function (x, el) { el.disabled = true; try { await saveBlob(await pair(x.before, x.after, x.label, x.stamp), "tufsa-fore-efter.jpg"); } catch (e) { toast("Bilden gick inte att skapa"); } el.disabled = false; };
  function shotOf() { var ph = photo(), r = ai.res; return r && { mode: "djur", ex: ph.ex, before: ph.src, after: r.src, label: r.label, kind: r.kind, stamp: r.stamp, w: ph.w, h: ph.h, items: ai.items.map(function (it) { return { id: it.pid, ci: it.ci }; }), pet: petOf(ph).id }; }
  ACT.aiSave = function (el) { var x = shotOf(); if (x) T.studioSave(x, el, ai.res); };
  ACT.aiDl = function (el) { var x = shotOf(); if (x) T.studioDl(x, el); };
  ACT.aiDela = function (el) { var x = shotOf(); if (x) T.studioDela(x, el); };
  ACT.aiCart = function () {
    var ph = photo(), c = sizePet(ph), un = noPass(ph) && ai.items.filter(function (it) { return prod(it.pid).sizes; })[0];
    if (un) { if (ai.items.length > 1) toast("Välj storlek på " + prod(un.pid).n + " först, eller skapa ett Djurpass."); T.go("p-" + un.pid); return; }
    var no = ai.items.filter(function (it) { var p = prod(it.pid); return p.sizes && !T.fit(p, c).size; })[0];
    var br = ai.items.length > 1 && ai.items.some(function (it) { return prod(it.pid).kind === "bricka"; }) && T.bricka(c);
    if (br && br.fel) { toast(br.fel); ACT.studioThis({ dataset: { tab: "bricka" } }); return; }
    if (no) { toast(prod(no.pid).n + " finns inte i " + T.gen(c.name) + " storlek. Välj storlek på produktsidan."); return; }
    ai.items.forEach(function (it, i) { var p = prod(it.pid); T.addCart(p.id, it.ci, p.sizes ? T.fit(p, c).size : null, p.kind === "bricka" && ai.items.length > 1 ? T.bricka(c).not : null, i < ai.items.length - 1); });
  };

  /* före och efter som ett kort att spara eller skicka: liggande bilder under varandra, stående sida vid sida */
  var PAWP = "M26 74C23.5 64.5 28.500 55.500 36.500 51.500 38 47 41.500 43.500 46.500 41.500 45.300 44.500 45.600 47.200 47.500 49.600 49.500 45 53 41.200 58 38.600 56.400 42.400 56.600 45.600 58.600 48.600 61 45.600 64.200 43.800 68.600 43.200 67 47 68.600 50.600 71.600 54.400 76 60 78.400 67.600 75.400 76 72.800 83.400 65.800 88 59.400 85.600 56 84.300 53.600 83 50.600 83 47.600 83 45.200 84.300 41.800 85.600 35.200 88 28.200 82.600 26 74Z";
  function tass(x, px, py, s, col) {
    x.save(); x.translate(px, py); x.scale(s / 100, s / 100); x.fillStyle = col;
    [[15.5, 43, 6.6, 8.8, -26], [33.5, 23.5, 7.2, 9.8, -9], [60.5, 20.5, 7.2, 9.8, 9], [81, 37, 6.6, 8.8, 26]].forEach(function (e) { x.beginPath(); x.ellipse(e[0], e[1], e[2], e[3], e[4] * Math.PI / 180, 0, 6.3); x.fill(); });
    x.fill(new Path2D(PAWP)); x.restore();
  }
  function rund(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  async function pair(before, after, title, stamp) {
    var a = before ? await loadImg(before) : null, b = await loadImg(after), ar = b.naturalWidth / b.naturalHeight, W = 1600, P = 56, G = 28, top = 188, bot = stamp ? 128 : 56;
    try { await Promise.all([document.fonts.load('400 72px "Young Serif"'), document.fonts.load('600 46px "Instrument Sans"')]); } catch (e) { }
    var under = !a || ar > 1.05, iw = under ? W - P * 2 : (W - P * 2 - G) / 2, ih = Math.round(iw / ar), c = document.createElement("canvas");
    c.width = W; c.height = top + bot + (a && under ? ih * 2 + G : ih); var x = c.getContext("2d"), D = '"Young Serif",Georgia,serif', T1 = '"Instrument Sans",system-ui,sans-serif';
    x.fillStyle = "#FBF6EC"; x.fillRect(0, 0, W, c.height); x.fillStyle = "#1A4A36"; x.fillRect(0, 0, W, 12);
    var bild = function (im, px, py, namn) {
      x.save(); rund(x, px, py, iw, ih, 34); x.clip(); var k = Math.max(iw / im.naturalWidth, ih / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, px + (iw - w) / 2, py + (ih - h) / 2, w, h); x.restore();
      if (!namn) return; x.font = "600 46px " + T1; var tw = x.measureText(namn).width; x.fillStyle = "rgba(251,246,236,.94)"; rund(x, px + 28, py + 28, tw + 68, 84, 42); x.fill(); x.fillStyle = "#10211A"; x.textBaseline = "middle"; x.fillText(namn, px + 62, py + 72);
    };
    if (a) bild(a, P, top, "Före"); bild(b, a && !under ? P + iw + G : P, a && under ? top + ih + G : top, a ? "Efter" : "");
    x.textBaseline = "middle"; x.font = "400 66px " + D; var mw = x.measureText("tufsa").width; x.fillStyle = "#10211A"; x.fillText("tufsa", W - P - mw, 102); tass(x, W - P - mw - 94, 60, 78, "#BE3328");
    var fs = 72; do { x.font = "400 " + fs + "px " + D; fs -= 2; } while (fs > 34 && x.measureText(title).width > W - P * 2 - mw - 150);
    var rader = [title], mx = W - P * 2 - mw - 150; if (x.measureText(title).width > mx) { rader = [""]; title.split(" ").forEach(function (o) { var n = rader.length - 1, t = (rader[n] + " " + o).trim(); if (x.measureText(t).width <= mx || !rader[n]) rader[n] = t; else rader.push(o); }); if (rader.length > 3) { rader = rader.slice(0, 3); rader[2] = rader[2].replace(/,?\s*$/, "…"); } }
    rader.forEach(function (r, i) { x.fillText(r, P, 102 + (i - (rader.length - 1) / 2) * 42); });
    x.font = "500 42px " + T1; x.fillStyle = "#56645B"; if (stamp) x.fillText(stamp, P, c.height - bot / 2);
    return new Promise(function (r) { c.toBlob(r, "image/jpeg", 0.9); });
  }
  var IDELA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>', INER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>';
  function kanDela() { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } }
  T.studioDela = async function (x, el) {
    if (el) el.disabled = true; var b = null; try { b = await pair(x.before, x.after, x.label, x.stamp); } catch (e) { toast("Bilden gick inte att skapa"); }
    if (b) { try { await navigator.share({ files: [new File([b], "tufsa-fore-efter.jpg", { type: "image/jpeg" })], title: x.label, text: "Vad tycker du? " + x.label + "." }); } catch (e) { if (!e || e.name !== "AbortError") await saveBlob(b, "tufsa-fore-efter.jpg"); } }
    if (el) el.disabled = false;
  };
  async function saveBlob(blob, name) {
    try {
      if (dl) { await dl.save({ filename: name, data: blob }); toast("Bilden är sparad"); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast("Bilden är sparad");
    } catch (e) { if (e && (e.code === "declined" || e.name === "AbortError")) return; toast("Bilden gick inte att spara här. Öppna sidan i en webbläsare och försök igen."); }
  }

  /* ---------- in i Provrummet från andra sidor ---------- */
  T.aiTry = function (pid, ci) {
    var p = prod(pid); if (!p) return;
    if (p.room && p.dim) { ACT.homeThis({ dataset: { id: pid, ci: ci || 0 } }); return; }
    ai.pet = T.cur().id; ai.cmp = false; ai.err = ""; ai.items = []; ai.cat = ""; ai.q = "";
    var ok = function (x) { return p.a === "alla" || spOf(x) === p.a; }, m = mine(T.cur()), l = own().filter(ok);
    ai.ph = m && ok(m) ? m.id : l.length ? l[l.length - 1].id : p.a === "katt" || (p.a === "alla" && T.cur().species === "katt") ? "ex-sixten" : "ex-doris";
    addItem(pid, ci || 0); ready(photo()); T.go("provrummet");
  };
  T.egetFoto = function () { return !T.isEx() && !!mine(T.cur()); };
  /* brickan på fotot bär namnet på den som är på fotot */
  T.brickNamn = function () { var ph = own().filter(function (x) { return x.id === ai.ph; })[0], c = ph ? petOf(ph) : T.cur(); return c.ex || c.annan ? "" : T.bricka(c).txt; };
  ACT.aiTry = function (el) { T.aiTry(el.dataset.id, +(el.dataset.ci || 0)); };

  /* ---------- Mitt konto: alla sparade bilder i ett galleri ---------- */
  var bf = "alla";
  /* rummet före produkten sparas på enheten, så att även rumsbilder går att jämföra */
  T.befSpara = async function (id, src, ar) { try { var o = { id: "bef-" + id, mode: "bef", src: await toData(src, 1200), ar: ar || 0, ts: Date.now() }; BEF[id] = o; putS(o); if (T.view().name === "konto") render(); } catch (e) { } };
  function bilder() {
    var l = SH.map(function (x) { return { id: x.id, typ: "s", mode: x.mode === "rum" ? "rum" : "djur", before: x.before, after: x.after, ar: x.w / x.h || 1.33, label: x.label, stamp: x.kind === "exempel" ? "" : x.stamp, ts: x.ts, items: (x.items || []).filter(function (i) { return prod(i.id); }), pet: x.pet }; });
    (T.acct ? T.acct.shots() : []).forEach(function (x) { var b = BEF[x.id]; l.push({ id: x.id, typ: "r", mode: "rum", before: b ? b.src : "", after: x.img, ar: b && b.ar || 1.33, label: x.label, stamp: "", not: "montage i skala", ts: x.ts, items: x.items }); });
    return l.sort(function (a, b) { return b.ts - a.ts; });
  }
  function bildAv(id) { return bilder().filter(function (x) { return x.id === id; })[0]; }
  function summa(x) { return x.items.reduce(function (a, i) { return a + prod(i.id).pr; }, 0); }
  function scen(x, stor) {
    var lab = stor ? '<span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span>' : "", st = x.stamp ? '<span class="ai-stamp">' + esc(x.stamp) + "</span>" : "", v = 'style="aspect-ratio:' + x.ar.toFixed(4) + ";--r:" + x.ar.toFixed(4) + ';--s:50%"';
    var zoom = stor ? "" : '<button type="button" class="bg-z" data-act="bildStor" data-id="' + x.id + '" aria-label="Visa stort: ' + esc(x.label) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/></svg></button>';
    if (!x.before) return '<div class="ai-stage sm bg-en" ' + v + '><img src="' + x.after + '" alt="' + esc(x.label) + '">' + st + zoom + "</div>";
    return '<div class="ai-stage ai-cmp sm" ' + v + '><img class="ai-before" src="' + x.before + '" alt="Före"><img class="ai-after" src="' + x.after + '" alt="Efter: ' + esc(x.label) + '">' + lab + '<i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter: ' + esc(x.label) + '">' + st + zoom + "</div>";
  }
  function knappar(x) {
    return (x.items.length ? '<button class="btn sm pri bg-kop" data-act="bildKop" data-id="' + x.id + '">Lägg ' + (x.items.length > 1 ? "allt " : "") + "i varukorgen · " + kr(summa(x)) + "</button>" : "") +
      '<span class="hm-share">' + (kanDela() ? '<button class="btn sm ghost" data-act="bildDela" data-id="' + x.id + '">' + IDELA + "Dela</button>" : "") + '<button class="btn sm ghost" data-act="bildNer" data-id="' + x.id + '">' + INER + 'Ladda ner</button><button class="linkbtn" data-act="bildBort" data-id="' + x.id + '">Ta bort</button></span>';
  }
  ACT.bildStor = function (el) { var x = bildAv(el.dataset.id); if (x) T.modal('<span class="eyebrow">' + (x.before ? "Före och efter" : "Sparad bild") + "</span><h2>" + esc(x.label) + "</h2>" + scen(x, 1) + '<div class="bg-acts">' + knappar(x) + "</div>", "bild-box"); };
  ACT.bildNer = function (el) { var x = bildAv(el.dataset.id); if (x) T.studioDl(x, el); };
  ACT.bildDela = function (el) { var x = bildAv(el.dataset.id); if (x) T.studioDela(x, el); };
  ACT.bildBort = function (el) {
    var id = el.dataset.id, x = bildAv(id), angra; if (!x) return; T.closeAll();
    if (x.typ === "s") { var i = SH.map(function (q) { return q.id; }).indexOf(id), s = SH.splice(i, 1)[0]; delX("shots", id); angra = function () { SH.splice(i, 0, s); putS(s); render(); }; }
    else { var b = BEF[id], u = T.acct.taBort(id); delete BEF[id]; if (b) delX("shots", b.id); angra = function () { if (b) { BEF[id] = b; putS(b); } u(); render(); }; }
    render(); toast("Bilden är borttagen", angra);
  };
  ACT.bildKop = function (el) {
    var x = bildAv(el.dataset.id); if (!x) return;
    var pet = S.pets.filter(function (p) { return p.id === x.pet; })[0], l = x.items.map(function (i) { var p = prod(i.id); return { p: p, ci: i.ci, sz: !p.sizes ? null : i.sz && p.sizes.indexOf(i.sz) >= 0 ? i.sz : T.fit(p, pet || T.who(p)).size || (p.sizes.length === 1 ? p.sizes[0] : "") }; }), utan = l.filter(function (i) { return i.sz === ""; })[0];
    T.closeAll(); if (utan) { toast("Välj storlek på " + utan.p.n + " först"); T.go("p-" + utan.p.id); return; }
    l.forEach(function (i, n) { T.addCart(i.p.id, i.ci, i.sz, null, n < l.length - 1); });
  };
  ACT.bildVal = function (el) { bf = el.dataset.v; keepY(); var b = $('[data-act=bildVal][data-v="' + bf + '"]'); if (b) b.focus({ preventScroll: true }); };
  ON.shotSlide = function (el) { var b = el.closest(".ai-cmp"); if (b) b.style.setProperty("--s", el.value + "%"); };
  T.bildGalleri = function () {
    var l = bilder(), nd = l.filter(function (x) { return x.mode === "djur"; }).length, nr = l.length - nd, val = nd && nr ? bf : "alla", c = T.cur();
    if (!l.length) return '<div class="panel acct-empty bg-tom"><div><h3>' + (loaded ? "Inga sparade bilder än." : "Hämtar bilderna …") + "</h3><p>Prova ett plagg på ditt husdjur eller ställ en bädd i ditt rum. Tryck på Spara bilden, så ligger före och efter här. Sedan kan du jämföra, dela och köpa i lugn och ro.</p></div>" + '<div class="acts"><a class="btn pri" href="#provrummet">Prova på ' + (T.isEx() ? "ett husdjur" : esc(c.name)) + '</a><a class="btn ghost" href="#provrummet/rummet">Prova i rummet</a></div></div>';
    var vis = l.filter(function (x) { return val === "alla" || x.mode === val; });
    return '<section class="stack bg"><div class="ai-shots-h"><div><h3>' + l.length + (l.length === 1 ? " sparad bild" : " sparade bilder") + '</h3><p class="note">Dra i mitten för att jämföra före och efter.</p></div>' + (nd && nr ? '<div class="chips" role="group" aria-label="Visa bilder">' + [["alla", "Alla"], ["djur", "På husdjuret"], ["rum", "I rummet"]].map(function (v) { return '<button class="chip" data-act="bildVal" data-v="' + v[0] + '" aria-pressed="' + (val === v[0]) + '">' + v[1] + "</button>"; }).join("") + "</div>" : "") + '</div><div class="ai-shot-grid">' +
      vis.map(function (x) { return '<figure class="panel ai-shot">' + scen(x) + "<figcaption><b>" + esc(x.label) + "</b><small>" + new Date(x.ts).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }) + (x.not ? ", " + x.not : "") + "</small>" + knappar(x) + "</figcaption></figure>"; }).join("") +
      '</div><div class="acts"><a class="btn ghost sm" href="#provrummet">Prova fler plagg</a><a class="btn ghost sm" href="#provrummet/rummet">Prova i rummet</a></div><p class="note">' + (mem ? "Bilderna sparas bara tills sidan laddas om i den här vyn." : "Bilderna sparas på den här enheten. Ladda ner dem du vill ha kvar om du byter telefon.") + "</p></section>";
  };

  /* Före/efter-reglaget. Musen drar direkt. Ett finger måste dra i sidled: den som skrollar förbi ska varken
     fastna i bilden eller råka flytta reglaget. Ett tryck glider dit. Piltangenterna styr det dolda reglaget. */
  var cmp = null, calmC = matchMedia("(prefers-reduced-motion: reduce)");
  function cmpPct(st, x) { var r = st.getBoundingClientRect(); return Math.max(0, Math.min(100, Math.round((x - r.left) / r.width * 100))); }
  function cmpSet(st, v) { var i = $(".ai-range", st); if (!i) return; i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); cmpEdge(st, v); }
  function cmpEdge(st, v) { st.classList.toggle("no-l", v < 17); st.classList.toggle("no-r", v > 83); }
  function cmpGlide(st, v) { st.classList.add("glide"); cmpSet(st, v); setTimeout(function () { st.classList.remove("glide"); }, 480); }
  document.addEventListener("input", function (e) { if (e.target.classList && e.target.classList.contains("ai-range")) { var st = e.target.closest(".ai-cmp"); st.setAttribute("data-rort", ""); cmpEdge(st, +e.target.value); } });
  document.addEventListener("pointerdown", function (e) {
    var st = e.target.closest && e.target.closest(".ai-cmp"); if (!st || e.button > 0 || !e.isPrimary || e.target.closest("a,button")) return;
    st.setAttribute("data-rort", ""); cmp = { st: st, x: e.clientX, y: e.clientY, id: e.pointerId, on: e.pointerType === "mouse", touch: e.pointerType !== "mouse" };
    if (cmp.on) { cmpGlide(st, cmpPct(st, e.clientX)); try { st.setPointerCapture(e.pointerId); } catch (x) { } }
  });
  document.addEventListener("pointermove", function (e) {
    if (!cmp || e.pointerId !== cmp.id) return;
    if (!cmp.on) { var dx = Math.abs(e.clientX - cmp.x), dy = Math.abs(e.clientY - cmp.y); if (dx < 5 || dx < dy) return; cmp.on = true; try { cmp.st.setPointerCapture(e.pointerId); } catch (x) { } }
    if (Math.abs(e.clientX - cmp.x) > 2) cmp.st.classList.remove("glide");
    cmpSet(cmp.st, cmpPct(cmp.st, e.clientX));
  });
  function cmpEnd(e) {
    if (!cmp || e.pointerId !== cmp.id) return; var c = cmp; cmp = null;
    if (e.type === "pointerup" && !c.on && Math.abs(e.clientX - c.x) < 8 && Math.abs(e.clientY - c.y) < 8) cmpGlide(c.st, cmpPct(c.st, e.clientX));
    if (!c.touch) { var i = $(".ai-range", c.st); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 0); }
  }
  document.addEventListener("pointerup", cmpEnd); document.addEventListener("pointercancel", cmpEnd);
  /* Första gången en bild syns gungar reglaget till en gång, så att det märks att den går att dra i. */
  var hinted = {}, cmpIO = "IntersectionObserver" in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { cmpIO.unobserve(x.target); cmpHint(x.target); } }); }, { threshold: .7 }) : null;
  function cmpHint(st) {
    var k = st.id; if (hinted[k] || calmC.matches) return; hinted[k] = 1; var t0 = 0, D0 = 1900;
    function step(t) {
      if (st.hasAttribute("data-rort") || !st.isConnected) return; t0 = t0 || t; var p = Math.min(1, (t - t0) / D0);
      st.style.setProperty("--s", (50 + Math.sin(p * Math.PI * 2) * 17 * Math.sin(p * Math.PI)).toFixed(2) + "%"); if (p < 1) requestAnimationFrame(step); else st.style.setProperty("--s", "50%");
    }
    setTimeout(function () { requestAnimationFrame(step); }, 350);
  }
  function cmpWatch() { if (cmpIO) $$(".ai-cmp[id]").forEach(function (st) { if (!hinted[st.id]) cmpIO.observe(st); }); }
  document.addEventListener("tufsa-sida", function () { setTimeout(cmpWatch, 60); });
  T.cmpWatch = cmpWatch;
  /* byt bild först när den nya är laddad, så att efterbilden aldrig försvinner ett ögonblick */
  function warm(u, f) { var im = new Image(), d = 0, go = function () { if (!d) { d = 1; if (f) f(); } }; im.src = u; if (im.decode) im.decode().then(go, go); else im.onload = im.onerror = go; if (f) setTimeout(go, 1500); }

  /* ---------- startsidan: före och efter med riktiga AI-bilder ---------- */
  var HOME = [["doris", "nord-sele", "Nord Y-sele"], ["doris", "rimfrost-tacke", "Rimfrost vintertäcke"], ["doris", "skur-regnjacka", "Skur regnjacka"], ["rum", "tall-klostrad", "Tall klösträd"], ["rum", "moln-badd", "Moln hundbädd"]];
  var GEN = ["Sele", "Vintertäcke", "Regnjacka", "Klösträd", "Hundbädd"]; /* exempelprodukternas namn används inte i en riktig butik */
  /* kattägare får se kattens saker först */
  var HOMEK = [["rum", "tall-klostrad", "Tall klösträd"], ["rum", "klatter-hylla", "Klätter vägghylla"], ["rum", "bulle-badd", "Bulle kattbädd"], ["rum", "stubbe-klostrad", "Stubbe klösträd"]], GENK = ["Klösträd", "Vägghylla", "Kattbädd", "Litet klösträd"];
  function hkatt() { return !T.isEx() && T.cur().species === "katt"; }
  function hegen() { if (T.isEx()) return null; var l = (T.cur().species === "katt" ? ["tur-kattsele", "pling-halsband"] : ["rimfrost-tacke", "skur-regnjacka", "nord-sele", "fjall-halsband"]).map(prod).filter(T.egenOK); return l.length ? ["egen", l[0].id, "På " + T.cur().name] : null; }
  function hlista() { var l = hkatt() ? HOMEK : HOME, e = hegen(); return e ? [e].concat(l) : l; }
  function hnamn(i) { var l = hlista(); if (l[i][0] === "egen") return l[i][2]; return T.live() ? (hkatt() ? GENK : GEN)[i - (l[0][0] === "egen" ? 1 : 0)] : l[i][2]; }
  var hk = 0;
  function homeFig() {
    var h = hlista()[hk] || hlista()[hk = 0];
    if (h[0] === "egen") {
      var ep = prod(h[1]), eu = T.egenBild(ep, 0, 1200, function () { var f = $("#aihFig"); if (f && hk === 0) { var t = document.createElement("div"); t.innerHTML = homeFig(); f.replaceWith(t.firstChild); } }), ef = egenFoto(ep);
      if (eu) return '<div class="ai-stage ai-cmp" id="aihFig" style="aspect-ratio:1600/1067;--s:50%;--op:' + T.egenMitt(ep) + '"><img class="ai-before" src="' + ef.src + '" alt="Före"><img class="ai-after" src="' + eu + '" alt="Efter: ' + esc(T.cur().name) + " i " + esc(ep.n) + '"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter"></div>';
      h = hlista()[1];
    }
    return '<div class="ai-stage ai-cmp" id="aihFig" style="aspect-ratio:1600/1067;--s:50%"><img class="ai-before" src="' + IMG + "ai-" + h[0] + '-fore.webp" alt="Före"><img class="ai-after" src="' + IMG + "ai-" + h[0] + "-" + h[1] + '.webp" alt="Efter: ' + esc(hnamn(hk)) + ' inlagd med AI"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter"></div>'; }
  ACT.aihPick = function (el) { hk = +el.dataset.n; var me = hk, h = hlista()[me]; if (h[0] === "egen") { var f0 = $("#aihFig"), t0 = document.createElement("div"); t0.innerHTML = homeFig(); f0.replaceWith(t0.firstChild); } else warm(IMG + "ai-" + h[0] + "-fore.webp", function () { warm(IMG + "ai-" + h[0] + "-" + h[1] + ".webp", function () { var f = $("#aihFig"); if (!f || me !== hk) return; var t = document.createElement("div"); t.innerHTML = homeFig(); t = t.firstChild; t.setAttribute("data-rort", ""); f.replaceWith(t); if (!calmC.matches) t.classList.add("ai-reveal"); }); }); $$("[data-act=aihPick]").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.n === hk); }); };
  T.aiHome = function () {
    var c = T.cur();
    return '<section class="block aih" aria-label="Provrummet"><div class="wrap"><div class="aih-in rv"><div class="aih-fig">' + homeFig() + '</div><div class="aih-txt stack"><span class="eyebrow">Provrummet</span><h2>Se skillnaden innan du köper.</h2><p class="lead">Dra i bilden. I Provrummet byter du plagg och färg, lägger in ett foto av ' + esc(T.isEx() ? "ditt eget husdjur" : c.name) + " och ställer " + (hkatt() ? "klösträdet" : "bädden") + " i ditt eget rum, i rätt storlek.</p>" +
      '<div class="chips">' + hlista().map(function (h, i) { return '<button type="button" class="chip" data-act="aihPick" data-n="' + i + '" aria-pressed="' + (i === hk) + '">' + esc(hnamn(i)) + "</button>"; }).join("") + '</div><div class="acts"><a class="btn pri" href="#provrummet">Prova på husdjuret</a><a class="btn ghost" href="#provrummet/rummet">Prova i rummet</a></div></div></div></div></section>';
  };
  T.aiHas = function (c) { return !!c.photo || UP.some(function (p) { return p.pet === c.id; }); };
  T.aiCount = function () { return SH.length; };
})();
