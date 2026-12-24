/* Tufsa – verktygsvyer: sök, meny, Djurpasset, Storleksguiden, Gör det personligt med flera. */
(function () {
  "use strict";
  var A = T.A, D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON;
  var save = T.save, render = T.render, toast = T.toast, modal = T.modal, cur = T.cur, prod = T.prod, gen = T.gen, art = T.art, card = T.card;
  var num = function (v) { return parseFloat(String(v).replace(",", ".")) || 0; };
  var sv = function (n) { return String(Math.round(n * 10) / 10).replace(".", ","); };
  var dstr = function (d) { return new Date(d).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }); };
  function head(eb, h, lead, extra) { return '<header class="page-head"><span class="eyebrow">' + eb + "</span><h1>" + h + "</h1>" + (lead ? '<p class="lead">' + lead + "</p>" : "") + (extra || "") + "</header>"; }
  function chips(act, list, sel, key) { return '<div class="chips">' + list.map(function (o) { return '<button type="button" class="chip" data-act="' + act + '" data-' + (key || "v") + '="' + o[0] + '" aria-pressed="' + (String(sel) === String(o[0])) + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
  function dots(act, p, ci) { return '<div class="dots">' + p.col.map(function (k, i) { return '<button type="button" class="dot" style="--c:' + k.hex + '" data-act="' + act + '" data-i="' + i + '" aria-pressed="' + (i === ci) + '" aria-label="' + k.n + '"></button>'; }).join("") + "</div>"; }
  function est(species, breed, w) { var b = A.ras(species, breed), f = Math.pow((w || b.w) / b.w, 1 / 3); return { chest: Math.round(b.ch * f), neck: Math.round(b.nk * f), back: Math.round(b.bk * f) }; }
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) { toast("Välj en bildfil"); return; }
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var m = 720 / Math.max(im.width, im.height), c = document.createElement("canvas"); m = Math.min(1, m); c.width = im.width * m; c.height = im.height * m; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", 0.8)); }; im.src = r.result; }; r.readAsDataURL(file);
  }
  /* ---------- SÖK och MENY ---------- */
  /* Sök: produkter, kategorier och sidor. Alla ord måste finnas med; tomt fält visar förslag. */
  var PAGES = [["sniffa", "Sniffa", "svep swipe gilla spara favoriter tinder önskelista"], ["djurpasset", "Djurpasset", "mått vikt allergi pass storlek mitt husdjur"], ["provrummet", "Provrummet: på husdjuret", "studion prova kläder sele färg foto bild modell ai före efter"], ["provrummet/rummet", "Provrummet: i rummet", "prova hemma rum bild säng bädd klösträd plats mått kamera"], ["storleksguiden", "Storleksguiden", "storlek mäta måttband bröst hals rygg"], ["matkollen", "Matkollen: får husdjuret äta det?", "matkollen äta giftigt farligt choklad vindruvor lök får hunden äta katten mat växter förgiftning"], ["journal", "Guider i Journalen", "guide råd tips valp kattunge fästing värme klor resa bil nyår täcke märka registrera journalen"], ["omsorg/vikt", "Vikt och mat", "vikt viktkurva våg väga foder fodermängd kalori kcal hur mycket mat gram påse"], ["omsorg", "Omsorg", "vaktkort hundvakt kattvakt påminnelse kalender vaccin klor efterlysning borta försvunnen borttappad id register"], ["personligt", "Gör det personligt", "studion gravyr id-bricka namnskål porträtt födelsedag present"], ["nosa", "Nosa, AI-assistenten", "fråga råd tips chatt ai hjälp kost mat foder skötsel träning"], ["kundservice", "Kundservice", "hjälp kontakt mejl e-post support retur reklamation"], ["ordrar", "Ordrar och byten", "order spåra paket byta storlek retur"], ["pafyllning", "Påfyllning", "prenumeration godis bajspåsar kattsand automatiskt"], ["sasong", "Säsongskalendern", "säsong vinter sommar fästing nyår månad"], ["start", "Valpstart", "valp kattunge ny första"], ["presentkort", "Presentkort", "present gåva"], ["villkor", "Villkor", "köp leverans frakt ångerrätt integritet"]];
  var SUGG = ["Sele", "Bädd", "Klösträd", "Regnjacka", "Valp", "Vaktkort"];
  var COLW = { Gran: "grön", Lingon: "röd", Hav: "blå", Senap: "gul", Ljung: "lila", Natt: "svart blå", Brun: "brun", Cognac: "brun", Rost: "röd orange brun", Havre: "beige", Regngul: "gul", Oliv: "grön", Is: "blå", Rosa: "rosa", Neongul: "gul", Orange: "orange", Varmvit: "vit", Röd: "röd", Blå: "blå", Sand: "beige", Grå: "grå", Vit: "vit", Silver: "grå", Guld: "gul", Roséguld: "rosa" };
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  ACT.search = function () { modal('<h2>Sök i Tufsa</h2><label class="f" for="sq">Produkt, kategori eller behov<input class="field" id="sq" type="search" enterkeyhint="search" data-on="searchQ" placeholder="Till exempel sele, regn eller vaktkort" autocomplete="off"></label><div id="sres" class="plist">' + suggest() + "</div>"); var i = $("#sq"); if (i) i.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = $("#sres a"); if (a) { e.preventDefault(); a.click(); } } }); };
  function suggest() { return '<div class="s-sugg"><span class="note">Vanliga sökningar</span><div class="chips">' + SUGG.map(function (w) { return '<button class="chip" data-act="searchSet" data-q="' + w + '">' + w + "</button>"; }).join("") + "</div></div>"; }
  ACT.searchSet = function (el) { var i = $("#sq"); if (!i) return; i.value = el.dataset.q; ON.searchQ(i); i.focus(); };
  ON.searchQ = function (el) {
    var q = norm(el.value.trim()), words = q.split(/\s+/).filter(Boolean);
    if (q.length < 2) { $("#sres").innerHTML = suggest(); return; }
    var has = function (txt) { txt = norm(txt); return words.every(function (w) { return txt.indexOf(w) >= 0; }); };
    var hit = D.P.filter(function (p) { return has(p.n + " " + p.t.join(" ") + " " + p.cat + " " + p.kind + " " + p.d + " " + p.m + " " + p.col.map(function (c) { return c.n + " " + (COLW[c.n] || ""); }).join(" ") + " " + (p.a === "alla" ? "hund katt" : p.a)); });
    /* träffar i namn, typ och färg går före träffar som bara finns i beskrivningen */
    var strong = function (p) { var t = norm(p.n + " " + p.kind + " " + p.cat + " " + p.col.map(function (c) { return c.n + " " + (COLW[c.n] || ""); }).join(" ")); return words.filter(function (w) { return t.indexOf(w) >= 0; }).length; };
    hit = hit.map(function (p) { return [p, strong(p)]; }).sort(function (x, y) { return y[1] - x[1]; }).map(function (x) { return x[0]; }).slice(0, 8);
    var pages = PAGES.filter(function (g) { return has(g[1] + " " + g[2]); }).slice(0, 3);
    var cats = D.CATS.filter(function (k) { return has(k.n + " " + k.id); }).slice(0, 2);
    var links = cats.map(function (k) { return '<a class="pick s-pg" href="#butik/' + k.id + '"><span><b>' + esc(k.n) + "</b><small>Kategori i butiken</small></span></a>"; }).concat(pages.map(function (g) { return '<a class="pick s-pg" href="#' + g[0] + '"><span><b>' + esc(g[1]) + "</b><small>Sida och verktyg</small></span></a>"; })).join("");
    $("#sres").innerHTML = (links ? '<div class="s-links">' + links + "</div>" : "") + hit.map(function (p) { return '<a class="pick" href="#p-' + p.id + '" style="text-decoration:none"><span class="th">' + T.thumb(p) + "</span><span><b>" + esc(p.n) + "</b><small>" + esc(T.fit(p, T.who(p)).msg) + "</small></span><b>" + kr(p.pr) + "</b></a>"; }).join("") || '<p class="note">Inga träffar på "' + esc(el.value.trim()) + '". Prova ett annat ord eller <button class="linkbtn" data-act="nosaAskQ" data-q="' + esc(el.value.trim()) + '">fråga Nosa</button>.</p>' + suggest();
  };
  ACT.menu = function () {
    var g = [["Handla", [["butik", "Butiken", "Hela sortimentet"], ["sniffa", "Sniffa", "Svep fram favoriter"], ["pafyllning", "Påfyllning", T.has("pafyllning") ? "Det som tar slut, automatiskt" : "Bli påmind innan det tar slut"], ["start", "Valpstart", "Första månaden, även för kattungar"]]], ["Prova", [["provrummet", "På husdjuret", "Plagg och färger på ditt foto"], ["provrummet/rummet", "I rummet", "Bäddar och klösträd i rätt skala"], ["storleksguiden", "Storleksguiden", "Hitta rätt storlek"], ["personligt", "Gör det personligt", "ID-bricka, namnskål, porträtt"]]], [T.isEx() ? "Mitt husdjur" : cur().name, [["djurpasset", "Djurpasset", "Mått och allergier"], ["omsorg", "Omsorg", "Vaktkort, vikt, mat och påminnelser"], ["onskelista", "Önskelista", "Sparat och bevakat"], ["ordrar", "Ordrar och byten", "Spåra paket, byt storlek"]]]];
    if (!T.has("personligt")) g[1][1] = g[1][1].filter(function (x) { return x[0] !== "personligt"; });
    var small = [["matkollen", "Matkollen"], ["journal", "Guider"], ["kundservice", "Kundservice"], ["presentkort", "Presentkort"], ["om", "Om Tufsa"]].filter(function (x) { return T.has("presentkort") || x[0] !== "presentkort"; });
    modal('<h2>Meny</h2><div class="menu-grid m3">' + g.map(function (c, i) { return '<div class="t' + i + '"><h3>' + esc(c[0]) + "</h3>" + c[1].map(function (l) { return '<a href="#' + l[0] + '">' + l[1] + "<small>" + l[2] + "</small></a>"; }).join("") + "</div>"; }).join("") + '</div><nav class="menu-sm" aria-label="Hjälp och mer">' + small.map(function (l) { return '<a href="#' + l[0] + '">' + l[1] + "</a>"; }).join("") + "</nav>");
    $("#menuBtn").setAttribute("aria-expanded", "true");
  };

  /* ---------- rasfältet: skriv några bokstäver och välj ---------- */
  function rasFalt(id, sp, val, lbl) {
    return '<div class="ras" data-sp="' + sp + '" data-id="' + id + '"><label class="f" for="' + id + 'Q">' + lbl + '<input class="field" id="' + id + 'Q" type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="' + id + 'L" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="done" placeholder="Skriv ras" data-on="rasSok" value="' + esc(A.ras(sp, val).n) + '"></label><input type="hidden" id="' + id + '" name="breed" value="' + esc(val) + '"><ul class="ras-l" id="' + id + 'L" role="listbox" aria-label="Raser" hidden></ul></div>';
  }
  function rasLista(w, q) {
    var sp = w.dataset.sp, ul = $(".ras-l", w), inp = $("input[role=combobox]", w), v = $("input[type=hidden]", w).value, l = A.sokRas(sp, q), no = !l.length;
    if (no) l = A.sokRas(sp, "").slice(0, sp === "katt" ? 5 : 3);
    ul.innerHTML = (no ? '<li class="ras-no" role="presentation">Den rasen finns inte i listan. Välj det som liknar mest och fyll i egna mått.</li>' : "") + l.map(function (k, i) {
      var b = A.ras(sp, k); return '<li role="option" id="' + w.dataset.id + "o" + i + '" data-k="' + k + '" aria-selected="' + (k === v) + '"><span class="ras-i" aria-hidden="true">' + A.pet({ species: sp, breed: k }, { noShadow: 1 }) + "</span><b>" + esc(b.n) + "</b><small>" + sv(b.w) + " kg</small></li>";
    }).join("");
    ul.hidden = false; inp.setAttribute("aria-expanded", "true"); rasMark(w, q ? $("[role=option]", ul) : $('[aria-selected="true"]', ul));
  }
  function rasMark(w, li) {
    var inp = $("input[role=combobox]", w), ul = $(".ras-l", w); $$(".on", ul).forEach(function (x) { x.classList.remove("on"); });
    if (!li) { inp.removeAttribute("aria-activedescendant"); return; }
    li.classList.add("on"); inp.setAttribute("aria-activedescendant", li.id);
    if (li.offsetTop < ul.scrollTop || li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop - ul.clientHeight / 2 + li.offsetHeight / 2;
  }
  function rasStang(w) { var ul = $(".ras-l", w), inp = $("input[role=combobox]", w); ul.hidden = true; ul.innerHTML = ""; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); inp.value = A.ras(w.dataset.sp, $("input[type=hidden]", w).value).n; }
  function rasVal(w, k) {
    var h = $("input[type=hidden]", w), ny = h.value !== k; h.value = k; rasStang(w); if (!ny) return;
    if (dp.d && w.closest("#petForm")) {
      var d = dp.d; grab();
      /* uppskattade värden följer med till den nya rasen; det kunden själv har mätt rörs inte */
      if (d.typ) d.chest = d.neck = d.back = ""; if (d.wtyp) d.weight = "";
      ON.pfLive();
    }
  }
  ON.rasSok = function (el) { rasLista(el.closest(".ras"), el.value.trim()); };
  document.addEventListener("focusin", function (e) { var w = e.target.closest && e.target.closest(".ras"); if (w && e.target.getAttribute("role") === "combobox") { e.target.select(); rasLista(w, ""); } });
  document.addEventListener("focusout", function (e) {
    var w = e.target.closest && e.target.closest(".ras"); if (!w || e.target.getAttribute("role") !== "combobox" || $(".ras-l", w).hidden) return;
    var q = A.platt(e.target.value), l = q ? A.sokRas(w.dataset.sp, q) : []; if (l.length === 1 || (l[0] && A.platt(A.ras(w.dataset.sp, l[0]).n) === q)) rasVal(w, l[0]); else rasStang(w);
  });
  document.addEventListener("mousedown", function (e) { if (e.target.closest && e.target.closest(".ras-l")) e.preventDefault(); });
  document.addEventListener("click", function (e) {
    var li = e.target.closest && e.target.closest(".ras-l [role=option]"); if (li) { rasVal(li.closest(".ras"), li.dataset.k); return; }
    var i = e.target.closest && e.target.closest(".ras input[role=combobox]"); if (i && $(".ras-l", i.closest(".ras")).hidden) rasLista(i.closest(".ras"), "");
  });
  document.addEventListener("keydown", function (e) {
    var w = e.target.closest && e.target.closest(".ras"); if (!w || e.target.getAttribute("role") !== "combobox") return;
    var ul = $(".ras-l", w), op = $$("[role=option]", ul), i = op.indexOf($(".on", ul));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (ul.hidden) { rasLista(w, ""); return; } rasMark(w, op[Math.max(0, Math.min(op.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]); }
    else if (e.key === "Enter" && !ul.hidden) { e.preventDefault(); if (op[i]) rasVal(w, op[i].dataset.k); else rasStang(w); }
    else if (e.key === "Escape" && !ul.hidden) { e.stopPropagation(); rasStang(w); }
  }, true);

  /* ---------- DJURPASSET ---------- */
  var dp = { d: null };
  function blank(sp) { return { id: "p" + Date.now(), species: sp || "hund", name: "", breed: sp === "katt" ? "huskatt" : "blandras", coat: "", born: "", weight: "", chest: "", neck: "", back: "", allergy: [], activity: "medel", home: "lägenhet" }; }
  ACT.petSel = function (el) { S.act = el.dataset.v; save(); dp.d = null; render(); };
  ACT.petNew = function () { dp.d = blank(); dp.step = dp.max = 1; render(); scrollTo(0, 0); };
  ACT.petEdit = function () { dp.d = JSON.parse(JSON.stringify(cur())); dp.step = 1; dp.max = 3; render(); };
  ACT.petCancel = function () { dp.d = null; render(); };
  ACT.petDel = function () { var c = cur(), i = S.pets.indexOf(c); if (i < 0) return; S.pets.splice(i, 1); S.act = null; save(); dp.d = null; render(); toast(c.name + " togs bort", function () { S.pets.splice(i, 0, c); S.act = c.id; save(); render(); }); };
  function grab() { var d = dp.d, f = $("#petForm"); if (!f || !d) return; ["name", "breed", "born", "activity", "home"].forEach(function (k) { if (f.elements[k]) d[k] = f.elements[k].value; }); ["weight", "chest", "neck", "back"].forEach(function (k) { if (f.elements[k]) { if (String(d[k]) !== f.elements[k].value) { if (k === "weight") d.wtyp = false; else d.typ = false; } d[k] = f.elements[k].value; } }); if ($("input[name=al]", f)) d.allergy = $$("input[name=al]:checked", f).map(function (i) { return i.value; }); }
  ACT.petSpecies = function (el) { grab(); dp.d.species = el.dataset.v; dp.d.breed = el.dataset.v === "katt" ? "huskatt" : "blandras"; if (dp.d.typ) dp.d.chest = dp.d.neck = dp.d.back = ""; if (dp.d.wtyp) dp.d.weight = ""; render(); };
  ACT.petCoat = function (el) { grab(); dp.d.coat = el.dataset.c; render(); };
  ACT.petTyp = function () { grab(); var d = dp.d, e = est(d.species, d.breed, num(d.weight)); if (!num(d.weight)) d.weight = A.ras(d.species, d.breed).w; d.chest = e.chest; d.neck = e.neck; d.back = e.back; d.typ = true; render(); toast("Måtten är uppskattade från ras och vikt"); };
  ACT.petSave = function () {
    grab(); var d = dp.d; if (!d.name.trim()) { toast("Skriv husdjurets namn"); return; }
    var e = est(d.species, d.breed, num(d.weight)), b = A.ras(d.species, d.breed);
    d.name = d.name.trim().slice(0, 20); d.weight = num(d.weight) || b.w; d.chest = num(d.chest) || e.chest; d.neck = num(d.neck) || e.neck; d.back = num(d.back) || e.back; if (!d.typ) d.mv = d.weight; if (T.viktSpar && !d.wtyp) T.viktSpar(d, d.weight); d.ex = undefined; d.typ = undefined; d.wtyp = undefined;
    var i = S.pets.map(function (p) { return p.id; }).indexOf(d.id); if (i >= 0) S.pets[i] = d; else { S.pets.push(d); dp.fresh = d.id; }
    S.act = d.id; dp.d = null; save(); render(); toast(gen(d.name) + " Djurpass är sparat");
  };
  ON.petPhoto = function (el) { if (!$("#petOk").checked) { el.value = ""; toast("Kryssa i samtycket först"); return; } grab(); readPhoto(el.files[0], function (u) { dp.d.photo = u; dp.d.photoAt = Date.now(); render(); }); };
  ACT.petPhotoDel = function () { grab(); delete dp.d.photo; delete dp.d.photoAt; render(); };
  ACT.petScan = async function (el) {
    grab(); var d = dp.d; el.disabled = true; el.textContent = "Läser av bilden …";
    try {
      var sample = window.claude && await claude.use("sample"); if (!sample) throw 0;
      var lim = await sample.limits(); if (!lim || !lim.images) throw 0;
      var blob = await (await fetch(d.photo)).blob();
      var r = await sample('Du ser ett foto av ett husdjur. Svara ENDAST med JSON: {"species":"hund"|"katt","breed":KEY,"coat":"#RRGGBB"}. KEY för hund ska vara en av: ' + Object.keys(A.BREEDS).join(", ") + ". KEY för katt ska vara en av: " + Object.keys(A.CATS).join(", ") + ". coat är pälsens huvudfärg. Inget annat än JSON.", { images: [blob], cache: false });
      var j = JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1));
      if (j.species === "hund" || j.species === "katt") d.species = j.species;
      d.breed = (d.species === "katt" ? A.CATS : A.BREEDS)[j.breed] ? j.breed : (d.species === "katt" ? "huskatt" : "blandras");
      if (/^#[0-9a-f]{6}$/i.test(j.coat)) d.coat = j.coat;
      render(); toast("AI-förslag ifyllt. Kontrollera att det stämmer.");
    } catch (e) { el.disabled = false; el.textContent = "Läs av foto med AI"; toast("Bilden kunde inte läsas av här. Fyll i uppgifterna själv."); }
  };
  function petTmp() {
    var d = dp.d, b = A.ras(d.species, d.breed), w = num(d.weight) || b.w, e = est(d.species, d.breed, w);
    return Object.assign({}, d, { name: d.name.trim() || "Ditt husdjur", weight: w, chest: num(d.chest) || e.chest, neck: num(d.neck) || e.neck, back: num(d.back) || e.back });
  }
  function petSizes() {
    var t = petTmp(), hund = t.species === "hund";
    var l = hund ? [["Selar och täcken", T.sizeOf("chest", t.chest)], ["Halsband", T.sizeOf("neck", t.neck)]] : [["Kattsele", T.sizeOf("catchest", t.chest)]];
    return l.map(function (s) { return '<span class="pill ' + (s[1] ? "ok" : "warn") + '">' + s[0] + ": " + (s[1] ? "storlek " + s[1] : "utanför tabellen") + "</span>"; }).join("");
  }
  var WZ = ["Vem är det?", "Mått", "Bra att veta"];
  ON.pfLive = function () { grab(); var c = $("#pfCard"), s = $("#pfSizes"); if (c) c.innerHTML = T.passCard(petTmp(), 9); if (s) s.innerHTML = petSizes(); };
  function wzGo(n) { dp.step = n; dp.max = Math.max(dp.max || 1, n); render(); var t = $("#wzT"); if (t) t.focus({ preventScroll: true }); var f = $("#petForm"); if (f && f.getBoundingClientRect().top < 70) f.scrollIntoView({ block: "start" }); }
  function wzFill() { var d = dp.d, b = A.ras(d.species, d.breed); if (!num(d.weight)) { d.weight = b.w; d.wtyp = true; } var e = est(d.species, d.breed, num(d.weight)); if (!num(d.chest) && !num(d.neck) && !num(d.back)) { d.chest = e.chest; d.neck = e.neck; d.back = e.back; d.typ = true; } }
  ACT.wzStep = function (el) { grab(); var n = +el.dataset.n; if (n > 1 && !dp.d.name.trim()) { toast("Skriv husdjurets namn"); return; } if (n > dp.step) wzFill(); wzGo(n); };
  ACT.wzBack = function () { grab(); wzGo(dp.step - 1); };
  ACT.petNext = function () {
    grab(); var d = dp.d;
    if (!d.name.trim()) { toast("Skriv husdjurets namn"); if (dp.step !== 1) wzGo(1); var n = $("#pfN"); if (n) n.focus(); return; }
    if (dp.step < 3) { wzFill(); wzGo(dp.step + 1); return; }
    ACT.petSave();
  };
  function petForm() {
    var d = dp.d, cat = d.species === "katt", isNew = S.pets.map(function (p) { return p.id; }).indexOf(d.id) < 0, st = dp.step || 1, max = isNew ? dp.max || 1 : 3, body;
    if (st === 1) body = '<div><b style="font-size:13.5px">Art</b>' + chips("petSpecies", [["hund", "Hund"], ["katt", "Katt"]], d.species) + '</div><div class="row"><label class="f" for="pfN">Namn<input class="field" id="pfN" name="name" maxlength="20" autocomplete="off" data-on="pfLive" value="' + esc(d.name) + '"></label>' + rasFalt("pfB", d.species, d.breed, cat ? "Typ eller ras" : "Ras") + '</div><div><b style="font-size:13.5px">Pälsfärg</b><div class="swatches" style="margin-top:6px"><button type="button" class="chip" data-act="petCoat" data-c="" aria-pressed="' + !d.coat + '">Rasens</button>' + A.COATS.map(function (c) { return '<button type="button" class="dot" style="--c:' + c[1] + '" data-act="petCoat" data-c="' + c[1] + '" aria-pressed="' + (d.coat === c[1]) + '" aria-label="' + c[0] + '"></button>'; }).join("") + '</div></div><label class="f" for="pfD">Födelsedag eller adoptionsdag<input class="field" id="pfD" name="born" type="date" data-ch="pfLive" value="' + esc(d.born || "") + '"></label><p class="note">Dagen behövs inte, men med den kan vi räkna ut åldern och påminna om födelsedagen.</p>';
    else if (st === 2) body = (d.typ ? '<p class="pill warn">Måtten är uppskattade från ras och vikt. Ändra dem om du har måttband.</p>' : "") + '<label class="f" for="pfW">Vikt, kg<input class="field" id="pfW" name="weight" inputmode="decimal" data-on="pfLive" value="' + esc(d.weight) + '"></label><div class="row"><label class="f" for="pfH">Hals, cm<input class="field" id="pfH" name="neck" inputmode="decimal" data-on="pfLive" value="' + esc(d.neck) + '"></label><label class="f" for="pfC">Bröst, cm<input class="field" id="pfC" name="chest" inputmode="decimal" data-on="pfLive" value="' + esc(d.chest) + '"></label><label class="f" for="pfR">Rygg, cm<input class="field" id="pfR" name="back" inputmode="decimal" data-on="pfLive" value="' + esc(d.back) + '"></label></div><div class="acts" id="pfSizes">' + petSizes() + '</div><div class="acts"><button type="button" class="linkbtn" data-act="petTyp">Räkna om måtten från vikten</button><a class="linkbtn" href="#storleksguiden">Se var du mäter</a></div>';
    else body = '<fieldset style="border:0;padding:0;margin:0"><legend style="font-size:13.5px;font-weight:600;margin-bottom:6px">Tål inte</legend><div class="acts">' + ["kyckling", "nöt", "fisk", "spannmål"].map(function (a) { return '<label class="check"><input type="checkbox" name="al" value="' + a + '" data-ch="pfLive"' + (d.allergy.indexOf(a) >= 0 ? " checked" : "") + "> " + a + "</label>"; }).join("") + '</div></fieldset><p class="note">Vi varnar på produkter som innehåller det du kryssar i.</p><div class="row"><label class="f" for="pfA">Aktivitet<select class="field" id="pfA" name="activity">' + ["låg", "medel", "hög"].map(function (a) { return "<option" + (a === d.activity ? " selected" : "") + ">" + a + "</option>"; }).join("") + '</select></label><label class="f" for="pfHo">Boende<select class="field" id="pfHo" name="home">' + ["lägenhet", "hus", "lantligt"].map(function (a) { return "<option" + (a === d.home ? " selected" : "") + ">" + a + "</option>"; }).join("") + "</select></label></div>";
    var photo = '<div class="panel stack" style="background:var(--soft);border:0"><b>Foto, om du vill</b>' + (d.photo ? '<div class="acts"><span class="av" style="width:72px;height:72px"><img src="' + d.photo + '" alt="Uppladdat foto"></span><button type="button" class="btn sm ghost" data-act="petScan">Läs av foto med AI</button><button type="button" class="linkbtn" data-act="petPhotoDel">Ta bort fotot</button></div><p class="note">Fotot sparas i din webbläsare och raderas automatiskt efter 30 dagar. Avläsningen skickar bilden till en AI-modell och fyller i art, ras och pälsfärg som förslag.</p>' : '<label class="check"><input type="checkbox" id="petOk"> Jag samtycker till att fotot sparas i den här webbläsaren i 30 dagar.</label><div class="acts"><label class="btn ghost hm-file">Välj ett foto<input type="file" accept="image/*" data-ch="petPhoto" aria-label="Välj foto"></label></div><p class="note">Fotot blir profilbild och används i Provrummet. AI:n kan läsa av art, ras och pälsfärg åt dig.</p>') + "</div>";
    return '<form class="panel stack wz wz-s' + st + '" id="petForm" data-act="petNext" novalidate><div class="wz-head"><h2>' + (isNew ? "Nytt Djurpass" : "Redigera " + esc(d.name)) + '</h2><ol class="wz-steps">' + WZ.map(function (t, i) { var n = i + 1; return '<li class="' + (n < st ? "done" : n === st ? "now" : "") + '"><button type="button" data-act="wzStep" data-n="' + n + '"' + (n === st ? ' aria-current="step"' : "") + (n > max && n !== st + 1 ? " disabled" : "") + "><i>" + n + "</i><span>" + t + "</span></button></li>"; }).join("") + '</ol></div><div class="two even"><div class="stack wz-body"><h3 id="wzT" tabindex="-1">' + WZ[st - 1] + "</h3>" + body + '</div><div class="stack wz-side"><div id="pfCard">' + T.passCard(petTmp(), 9) + '</div><p class="note pass-hint">Kortet fylls i medan du skriver. Vänd det för att se måtten.</p>' + (st === 1 ? photo : "") + '</div></div><div class="acts wz-nav">' + (st > 1 ? '<button type="button" class="btn ghost" data-act="wzBack">Tillbaka</button>' : "") + '<button class="btn pri">' + (st === 1 ? "Nästa: mått" : st === 2 ? "Nästa: bra att veta" : "Spara Djurpasset") + "</button>" + (!isNew && st < 3 ? '<button type="button" class="btn ghost" data-act="petSave">Spara nu</button>' : "") + '<button type="button" class="linkbtn" data-act="petCancel">Avbryt</button></div></form>';
  }
  function tips(c) {
    var t = [], b = T.bday(c);
    if (c.species === "hund") { t.push(c.weight > 20 ? "Y-sele fördelar trycket över bröstbenet och passar hundar som drar." : "Lätta hundar behöver smala band och små spännen. Välj XS eller S i halsband."); t.push(c.activity === "hög" ? "Hög aktivitet: en slickmatta eller ett tuggben ger vila mellan passen." : "Fem minuters nosarbete tröttar ut mer än en lång promenad."); if (c.weight < 8) t.push("Små hundar fryser fortare. Täcke under nollan är ingen lyx."); }
    else { t.push("Katter vill klösa högt och stadigt. Välj ett klösträd som är högre än katten är lång."); t.push(c.home === "lägenhet" ? "Innekatt: vägghyllor ger nya vägar utan att ta golvyta." : "Utekatt: halsband ska alltid ha säkerhetsspänne som löser ut."); }
    if (c.allergy && c.allergy.length) t.push("Allergi mot " + c.allergy.join(" och ") + ": vi varnar på produkter som innehåller det.");
    if (b) t.push(b.days === 0 ? c.name + " fyller " + b.age + " år i dag." : b.days === 1 ? c.name + " fyller " + b.age + " år i morgon." : c.name + " fyller " + b.age + " år om " + b.days + " dagar.");
    return t;
  }
  /* Efter ett nytt Djurpass: fyra tydliga nästa steg i stället för en tom sida. */
  function nextSteps(c) {
    var hund = c.species === "hund", s = [
      ["#butik", "Se butiken i rätt storlek", "Varje produkt visar om den passar " + c.name + ".", "t0"],
      ["#provrummet", "Prova på " + c.name, (c.photo ? "Fotot från Djurpasset är redan inlagt." : "Lägg in ett foto") + (c.photo ? " Välj plagg och färg." : " i Provrummet och välj plagg och färg."), "t1"],
      ["#omsorg", "Vaktkort och påminnelser", (hund ? "Hundvakt" : "Kattvakt") + ", klor, vaccin och ID-registret.", "t2"],
      ["#provrummet/rummet", "Prova i rummet", "Se bädden eller " + (hund ? "skålen" : "klösträdet") + " i ditt eget rum.", "t3"]
    ];
    return '<section class="nx" aria-label="Nästa steg"><div class="nx-h"><span class="eyebrow">Klart</span><h2>' + esc(gen(c.name)) + ' Djurpass är sparat.</h2><p>Det här kan du göra nu.</p><button class="linkbtn" data-act="nxClose">Stäng</button></div><div class="nx-g">' +
      s.map(function (x) { return '<a class="nx-c ' + x[3] + '" href="' + x[0] + '"' + (x[0] === "#omsorg" ? ' data-act="omGo" data-t="vakt"' : "") + "><b>" + esc(x[1]) + "</b><span>" + esc(x[2]) + '</span><i aria-hidden="true">' + T.ARROW + "</i></a>"; }).join("") + "</div></section>";
  }
  ACT.nxClose = function () { dp.fresh = null; render(); };
  V.djurpasset = function () {
    if (dp.d) return '<div class="wrap wz-page">' + head("Djurpasset", S.pets.some(function (q) { return q.id === dp.d.id; }) ? "Uppdatera Djurpasset." : "Skapa ett Djurpass.", "") + petForm() + '<div class="block tight"></div></div>';
    var c = cur(), ex = T.isEx(), hund = c.species === "hund";
    var sz = hund ? [["Sele och täcke", T.sizeOf("chest", c.chest)], ["Halsband", T.sizeOf("neck", c.neck)], ["Väst efter vikt", T.sizeOf("weight", c.weight)]] : [["Kattsele", T.sizeOf("catchest", c.chest)], ["Halsband", T.sizeOf("catneck", c.neck) ? "En" : null]];
    var looks = S.looks.filter(function (l) { return l.pet === c.id && prod(l.pid); }), favs = S.fav.map(prod).filter(Boolean);
    return '<div class="wrap">' + (ex ? head("Djurpasset", "Ett pass. Allt blir rätt.", "Mått, allergier och foto på ett ställe. Butiken visar rätt storlek, varnar för fel innehåll och visar produkterna på ditt husdjur.") : head("Djurpasset", esc(gen(c.name)) + " Djurpass.", "Måtten väljer storlek i hela butiken, och allergierna varnar för fel innehåll.")) +
      '<div class="tabs">' + T.pets().map(function (p) { return '<button class="chip" data-act="petSel" data-v="' + p.id + '" aria-pressed="' + (p.id === c.id) + '">' + esc(p.name) + (p.ex ? " <small>exempel</small>" : "") + "</button>"; }).join("") + '<button class="chip" data-act="petNew">+ Lägg till husdjur</button></div>' +
      (dp.fresh === c.id ? nextSteps(c) : "") + (ex ? '<div class="ex-note" style="margin-bottom:16px"><span><b>' + esc(c.name) + " är ett exempeldjur.</b> Så här ser ett ifyllt Djurpass ut. Skapa ditt eget på en minut.</span><button class=\"btn sm pri\" data-act=\"petNew\">Skapa Djurpass</button></div>" : "") +
      '<div class="two"><div class="stack">' + T.passCard(c, 9) + '<p class="note pass-hint">Kortet går att vända. Baksidan visar måtten som väljer storlek åt dig.</p>' +
      '<div class="panel stack"><h3>' + esc(gen(c.name)) + ' storlekar</h3><div class="sizegrid">' + sz.map(function (s) { return "<div><b>" + (s[1] || "–") + "</b>" + s[0] + "</div>"; }).join("") + '</div><div class="acts">' + (ex ? "" : '<button class="btn sm ghost" data-act="petEdit">Redigera</button>') + '<a class="btn sm ghost" href="#storleksguiden">Mät om i Storleksguiden</a>' + (ex ? "" : '<button class="linkbtn" data-act="petDel">Ta bort Djurpasset</button>') + '</div></div><div class="panel stack tint-sage"><h3>Tips för ' + esc(c.name) + '</h3><ul class="ticks">' + tips(c).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" +
      '<div class="stack">' + mmPanel(c) + (T.omsorgPanel ? T.omsorgPanel(c) : "") + (!T.has("poang") ? "" : '<div class="panel stack"><span class="eyebrow">Tufspoäng</span><p class="bignum">' + S.points + '</p><p class="note">1 poäng per 10 kronor. 500 poäng ger ett porträtt på köpet. Poängen sparas i visningsversionen bara i din webbläsare.</p></div>') + (T.growthPanel ? T.growthPanel(ex ? [] : [c]) : "") + '<a class="panel kjump" href="#konto"><span><b>Sparade bilder, provningar och önskelistan</b><small>' + (looks.length + favs.length ? looks.length + " provningar och " + favs.length + " produkter i önskelistan. " : "") + 'Allt finns samlat i Mitt konto.</small></span><span class="go">Öppna</span></a></div></div>' +
      '<div class="block tight"></div></div>';
  };

  function mmPanel(c) {
    var ex = c.species === "katt" ? "ai-sixten-tur-kattsele" : "ai-doris-nord-sele";
    return '<a class="panel mm-pp" href="#provrummet"><span class="mm-pp-img"><img src="' + T.IMG + ex + '.webp" alt="" loading="lazy"></span><span class="stack"><span class="eyebrow">Provrummet</span><b>Prova på ' + esc(c.name) + "</b><small>" + (c.ex ? "Byt plagg och färg, och spara före och efter." : c.photo ? "Fotot är inlagt. Välj plagg och färg, och spara före och efter." : "Lägg in ett foto av " + esc(c.name) + " och se plaggen innan du köper.") + '</small><span class="go">Öppna Provrummet</span></span></a>';
  }

  /* ---------- STORLEKSGUIDEN ---------- */
  var sg = null;
  function sgInit() { var c = cur(); sg = { species: c.species, breed: c.breed, w: c.weight, chest: c.chest, neck: c.neck, back: c.back, ok: !c.ex }; }
  function sgGrab() { ["w", "chest", "neck", "back"].forEach(function (k) { var e = $("#sg_" + k); if (e) sg[k] = num(e.value); }); var b = $("#sg_breed"); if (b) sg.breed = b.value; }
  ACT.sgSpecies = function (el) { sgGrab(); sg.species = el.dataset.v; sg.breed = sg.species === "katt" ? "huskatt" : "blandras"; sg.w = A.ras(sg.species, sg.breed).w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); };
  ACT.sgEst = function () { sgGrab(); var t = A.ras(sg.species, sg.breed); if (!sg.w) sg.w = t.w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); toast("Uppskattning klar. Bekräfta med måttband."); };
  ON.sgLive = function (el) { var t = $("#ml_" + el.dataset.k); if (t) t.textContent = el.value.trim() || "–"; };
  ACT.sgOk = function () { sgGrab(); sg.ok = true; render(); };
  ACT.sgSave = function () {
    sgGrab(); var c = cur();
    if (c.ex || c.species !== sg.species) { var d = blank(sg.species); Object.assign(d, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back }); dp.d = d; T.go("djurpasset"); toast("Ge husdjuret ett namn, så sparas måtten"); return; }
    Object.assign(c, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back, mv: sg.w }); if (T.viktSpar) T.viktSpar(c, sg.w); save(); render(); toast("Måtten är sparade i " + gen(c.name) + " Djurpass");
  };
  function sgRow(label, key, v, unit) {
    var t = D.SIZES[key], s = T.sizeOf(key, v), near = "";
    if (s) { var keys = Object.keys(t), i = keys.indexOf(s); if (i < keys.length - 1 && t[s][1] - v <= 2) near = "Nära gränsen till " + keys[i + 1] + ". Välj " + keys[i + 1] + " om husdjuret växer eller har tjock päls."; else if (i > 0 && v - t[s][0] <= 1) near = "Nära gränsen till " + keys[i - 1] + "."; }
    return "<tr><td>" + label + "</td><td>" + sv(v) + " " + unit + "</td><td><b>" + (s || "Utanför tabellen") + '</b></td><td class="note">' + (near || (s ? "Mitt i storleken." : "Hör av dig, så hjälper vi dig.")) + "</td></tr>";
  }
  V.storleksguiden = function () {
    if (!sg) sgInit(); var cat = sg.species === "katt", e = est(sg.species, sg.breed, sg.w), c = cur();
    var M = cat ? { img: "m-katt", alt: "Grå katt i profil", neck: [410, 350, 22, 86, 22, 37, 17], chest: [600, 480, 24, 124, 2, 45, 72] } : { img: "m-hund", alt: "Gul labrador i profil", neck: [446, 376, 24, 96, 36, 36, 14], chest: [630, 494, 26, 160, 3, 47, 73], back: "M606 300 Q 850 286 1086 366", backAt: [67, 22] };
    function ring(a) { var e = 'cx="' + a[0] + '" cy="' + a[1] + '" rx="' + a[2] + '" ry="' + a[3] + '" transform="rotate(' + a[4] + " " + a[0] + " " + a[1] + ')"'; return "<ellipse class=\"h\" " + e + "/><ellipse class=\"d\" " + e + "/>"; }
    function mlab(k, name, v, at) { return '<span class="mlab" style="left:' + at[0] + "%;top:" + at[1] + '%"><b>' + name + '</b> <span id="ml_' + k + '">' + sv(v) + "</span> cm</span>"; }
    var measure = '<div class="stage mstage lift" data-tilt="3"><img src="' + T.IMG + M.img + '.webp" srcset="' + T.IMG + M.img + "-800.webp 800w, " + T.IMG + M.img + '.webp 1536w" sizes="(max-width:900px) 100vw, 45vw" alt="' + M.alt + '. Streckade linjer visar var du mäter hals, bröst' + (cat ? "" : " och rygg") + '."><svg class="mlines" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ring(M.neck) + ring(M.chest) + (M.back ? '<path class="h" d="' + M.back + '"/><path class="d" d="' + M.back + '"/>' : "") + "</svg>" + mlab("neck", "Hals", sg.neck, M.neck.slice(5)) + mlab("chest", "Bröst", sg.chest, M.chest.slice(5)) + (M.back ? mlab("back", "Rygg", sg.back, M.backAt) : "") + '</div>';
    return '<div class="wrap">' + head("Storleksguiden", "Rätt storlek första gången.", "Vi uppskattar måtten från ras och vikt. Du bekräftar med måttband. Blir det ändå fel byter du storlek utan kostnad.") +
      '<div class="two"><div class="stack"><div class="panel stack"><span class="eyebrow">Steg 1 · Uppskatta</span><div>' + chips("sgSpecies", [["hund", "Hund"], ["katt", "Katt"]], sg.species) + '</div><div class="row">' + rasFalt("sg_breed", sg.species, sg.breed, cat ? "Typ eller ras" : "Ras") + '<label class="f" for="sg_w">Vikt, kg<input class="field" id="sg_w" inputmode="decimal" value="' + sv(sg.w) + '"></label></div><div><button class="btn ghost" data-act="sgEst">Uppskatta måtten</button></div><p class="note">Uppskattningen bygger på typmått för rasen, skalade efter vikten.</p></div>' +
      '<div class="panel stack"><span class="eyebrow">Steg 2 · Bekräfta med måttband</span><div class="row"><label class="f" for="sg_neck">Hals, cm<input class="field" id="sg_neck" inputmode="decimal" data-on="sgLive" data-k="neck" value="' + sv(sg.neck) + '"></label><label class="f" for="sg_chest">Bröst, cm<input class="field" id="sg_chest" inputmode="decimal" data-on="sgLive" data-k="chest" value="' + sv(sg.chest) + '"></label><label class="f" for="sg_back">Rygg, cm<input class="field" id="sg_back" inputmode="decimal" data-on="sgLive" data-k="back" value="' + sv(sg.back) + '"></label></div><ul class="ticks"><li>Hals: där halsbandet sitter. Två fingrar ska få plats.</li><li>Bröst: runt det bredaste stället, strax bakom frambenen.</li>' + (cat ? "" : "<li>Rygg: från manken till svansroten.</li>") + '</ul><div class="acts"><button class="btn pri" data-act="sgOk">Måtten stämmer</button><span class="note">Typmått för ' + esc(A.ras(sg.species, sg.breed).n.toLowerCase()) + " på " + sv(sg.w) + " kg: hals " + e.neck + ", bröst " + e.chest + ", rygg " + e.back + " cm.</span></div></div></div>" +
      '<div class="stack sg-side">' + measure + '<div class="panel stack"><span class="eyebrow">Steg 3 · Resultat</span>' + (sg.ok ? '<span class="pill ok">Bekräftat med måttband</span>' : '<span class="pill warn">Uppskattning. Bekräfta måtten för säker passform.</span>') + '<div class="tscroll"><table class="t"><thead><tr><th>Produkt</th><th>Mått</th><th>Storlek</th><th></th></tr></thead><tbody>' + (cat ? sgRow("Kattsele", "catchest", sg.chest, "cm") + sgRow("Katthalsband", "catneck", sg.neck, "cm") : sgRow("Selar, täcken och jackor", "chest", sg.chest, "cm") + sgRow("Halsband och bandana", "neck", sg.neck, "cm") + sgRow("Efter vikt", "weight", sg.w, "kg")) + '</tbody></table></div><div class="acts"><button class="btn pri" data-act="sgSave">Spara i Djurpasset</button><a class="btn ghost" href="#butik">Se det som passar</a></div></div><div class="panel stack"><h3>Passformsgaranti</h3><p>Första storleksbytet är gratis. Du får en returetikett via mejl och vi skickar den nya storleken när returen skannas in hos ombudet.</p></div></div></div><div class="block tight"></div></div>';
  };


  /* ---------- GÖR DET PERSONLIGT ---------- */
  var st = { tab: "bricka", shape: "ben", ci: 0, text: null, text2: "", style: "renassans", medium: "portratt-poster" };
  var STY = [["renassans", "Renässans"], ["akvarell", "Akvarell"], ["superhjalte", "Superhjälte"]];
  ACT.studioThis = function (el) { st.tab = el.dataset.tab; st.ci = 0; st.text = null; T.go("personligt"); };
  ACT.stTab = function (el) { st.tab = el.dataset.v; st.ci = 0; st.text = null; st.flip = false; render(); };
  var STABS = [["bricka", "ID-bricka"], ["skal", "Namnskål"], ["portratt", "Porträtt"], ["paket", "Födelsedagspaket"]];
  function stTabs() { return '<div class="tabs st-tabs">' + STABS.map(function (t) { return '<button class="chip" data-act="stTab" data-v="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>"; }
  ACT.stCol = function (el) { st.ci = +el.dataset.i; render(); };
  ON.stText = function (el) {
    var k = el.dataset.k, box = $("#stPrev"); st[k] = el.value;
    var live = $$("[data-live=" + k + "]", box); if (!live.length) { box.innerHTML = stPrev(); return; }
    var t = k === "text2" ? (st.text2 || "070-000 00 00") : (stTxt() || " ").toUpperCase();
    live.forEach(function (n) { n.textContent = t; if (st.tab === "bricka" && k === "text") n.setAttribute("font-size", tagFs(t)); });
    if (st.tab === "bricka") { var b = $(".tag3d", box), want = k === "text2"; if (b && st.flip !== want) T.ACT.tagFlip(b); }
  };
  ACT.tagFlip = function (el) { st.flip = !st.flip; el.setAttribute("aria-pressed", st.flip); el.classList.add("flipping"); setTimeout(function () { el.classList.remove("flipping"); }, 950); };
  function stProd() { return stP(st.tab === "bricka" ? "id-bricka" : st.tab === "skal" ? "namnskal" : st.tab === "paket" ? "fodelsedagspaket" : st.medium); }
  function stP(id) { return prod(id) || T.exProd(id); }
  function stPet() { return st.tab === "skal" || st.tab === "portratt" || st.tab === "paket" ? cur() : T.petFor("hund"); }
  function stTxt() { return st.text === null ? stPet().name : st.text; }
  /* ID-brickan: en bricka i metall som svävar, lutar sig mot pekaren och går att vända */
  var TAGM = [
    ["#F6F8F9", "#C9CED3", "#98A1A9", "#E6EAEC", "#B1B9C0", "#454C53", "rgba(255,255,255,.7)"],
    ["#FBEBB0", "#DDB84E", "#A57C24", "#F3D680", "#C29636", "#5E4410", "rgba(255,246,214,.75)"],
    ["#FBE0D4", "#DBA48F", "#B47763", "#F1C6B5", "#C88D78", "#6F3E30", "rgba(255,236,228,.75)"],
    ["#5B626C", "#2D3138", "#14171B", "#474E57", "#22262C", "#D5DADF", "rgba(0,0,0,.6)"]
  ];
  function tagFs(t) { var n = String(t).trim().length; return n <= 5 ? 31 : n <= 7 ? 26 : n <= 9 ? 21 : 18.5; }
  function tagShape(sp) {
    if (sp === "ben") return ['<path d="M96 134H204A31 31 0 1 1 234 173V179A31 31 0 1 1 204 218H96A31 31 0 1 1 66 179V173A31 31 0 1 1 96 134Z"/>', 149, 187];
    if (sp === "hjarta") return ['<path d="M150 262C56 200 40 140 74 106C104 78 140 96 150 122C160 96 196 78 226 106C260 140 244 200 150 262Z"/>', 142, 178];
    return ['<circle cx="150" cy="172" r="92"/>', 100, 180];
  }
  function tagFace(back, sp, m, txt) {
    var s = tagShape(sp), id = back ? "tgb" : "tgf", hy = s[1], ty = s[2];
    var body = back
      ? '<g font-family="var(--body)" text-anchor="middle"><text x="150" y="' + (ty - 22) + '" font-size="11.5" letter-spacing="2.2" font-weight="600" fill="' + m[5] + '" opacity=".7">HITTAD? RING</text><text x="150" y="' + (ty + 9.2) + '" font-size="19" font-weight="600" letter-spacing="1" fill="' + m[6] + '" data-live="text2">' + esc(txt) + '</text><text x="150" y="' + (ty + 8) + '" font-size="19" font-weight="600" letter-spacing="1" fill="' + m[5] + '" data-live="text2">' + esc(txt) + "</text></g>"
      : '<g font-family="var(--body)" text-anchor="middle" font-weight="700" letter-spacing="3"><text x="151.5" y="' + (ty + 11.3) + '" font-size="' + tagFs(txt) + '" fill="' + m[6] + '" data-live="text">' + esc(txt) + '</text><text x="151.5" y="' + (ty + 10) + '" font-size="' + tagFs(txt) + '" fill="' + m[5] + '" data-live="text">' + esc(txt) + "</text></g>";
    return '<svg viewBox="0 0 300 300" aria-hidden="true"><defs><linearGradient id="' + id + 'm" gradientUnits="userSpaceOnUse" x1="40" y1="70" x2="260" y2="270"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".3" stop-color="' + m[1] + '"/><stop offset=".52" stop-color="' + m[2] + '"/><stop offset=".7" stop-color="' + m[3] + '"/><stop offset="1" stop-color="' + m[4] + '"/></linearGradient><radialGradient id="' + id + 's"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="' + id + 'c">' + s[0] + "</clipPath></defs>" +
      '<ellipse cx="150" cy="' + (hy - 15) + '" rx="12" ry="17" fill="none" stroke="' + m[2] + '" stroke-width="5"/><ellipse cx="150" cy="' + (hy - 15) + '" rx="12" ry="17" fill="none" stroke="' + m[0] + '" stroke-width="1.6" opacity=".8"/>' +
      '<g fill="' + m[2] + '" stroke="' + m[2] + '" stroke-width="5" stroke-linejoin="round">' + s[0] + '</g><g fill="url(#' + id + 'm)">' + s[0] + "</g>" +
      '<g clip-path="url(#' + id + 'c)"><g fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="2.4" transform="translate(150 172) scale(.94) translate(-150 -172)">' + s[0] + '</g><circle class="tag-sheen" cx="150" cy="150" r="150" fill="url(#' + id + 's)"/></g>' +
      '<circle cx="150" cy="' + hy + '" r="7.5" fill="#10241B"/><circle cx="150" cy="' + hy + '" r="7.5" fill="none" stroke="' + m[2] + '" stroke-width="2.2"/>' + body + "</svg>";
  }
  function stPrev() {
    var p = stProd(), c = stPet(); if (st.ci >= p.col.length) st.ci = 0;
    if (st.tab === "bricka") {
      var m = TAGM[st.ci] || TAGM[0], name = (stTxt() || " ").toUpperCase();
      return '<button type="button" class="tag3d" data-act="tagFlip" aria-pressed="' + !!st.flip + '" aria-label="ID-bricka med texten ' + esc(name) + '. Vänd brickan för att se telefonnumret."><span class="tag3d-in"><span class="tface">' + tagFace(0, st.shape, m, name) + '</span><span class="tface tback">' + tagFace(1, st.shape, m, st.text2 || "070-000 00 00") + '</span></span></button><i class="tag-sh"></i><span class="tag-hint">Tryck på brickan för att vända den</span>';
    }
    if (st.tab === "skal") {
      var b = T.exProd("sten-skal"), ink = st.ci ? "rgba(255,249,236,.66)" : "rgba(78,66,54,.7)", hi = st.ci ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.4)", t = (stTxt() || " ").toUpperCase();
      return '<img src="' + T.psrc(b, st.ci, 1) + '" alt="Namnskål i ' + esc(p.col[st.ci].n) + '"><svg class="bowl-txt" viewBox="0 0 900 900" aria-hidden="true"><path id="bowlArc" d="M250 508 Q448 546 646 508" fill="none"/><g font-family="var(--body)" font-weight="600" font-size="34" letter-spacing="9" text-anchor="middle"><text fill="' + hi + '" dy="1"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text><text fill="' + ink + '"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text></g></svg><span class="ai-stamp">Förhandsvisning av namnet på skålen</span>';
    }
    if (st.tab === "paket") return '<img src="' + T.psrc(p, st.ci, 1) + '" alt="' + esc(p.n) + " i " + esc(p.col[st.ci].n) + '"><span class="ai-stamp">Innehållet väljs efter ' + esc(gen(c.name)) + " Djurpass</span>";
    if (st.tab === "portratt") { var sn = STY.filter(function (s) { return s[0] === st.style; })[0][1].toLowerCase(); return '<img src="' + T.psrc(p, 0, 1) + '" alt="' + esc(p.n) + ', exempelbild"><span class="ai-stamp">Exempelbild. Ditt porträtt görs i ' + sn + "</span>"; }
    return art(p, st.ci, c, { label: "Förhandsvisning av " + p.n }, { text: stTxt() || " ", text2: st.text2, shape: st.shape, style: st.style });
  }
  ACT.stAdd = function () { var p = stProd(), n = st.tab === "bricka" ? "Text: " + (stTxt() || "").toUpperCase() + (st.text2 ? " · " + st.text2 : "") : st.tab === "skal" ? "Text: " + stTxt() : st.tab === "portratt" ? STY.filter(function (s) { return s[0] === st.style; })[0][1] + " · " + cur().name : "För " + cur().name; T.addCart(p.id, st.ci, null, n); };
  V.personligt = function () {
    var p = stProd(), c = stPet(), ctrl;
    if (st.tab === "bricka") ctrl = "<div><b style=\"font-size:13.5px\">Form</b>" + chips("stSet\" data-k=\"shape", [["ben", "Ben"], ["rund", "Rund"], ["hjarta", "Hjärta"]], st.shape) + '</div><div class="row"><label class="f" for="stT">Namn, högst 10 tecken<input class="field" id="stT" maxlength="10" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"></label><label class="f" for="stT2">Telefon på baksidan<input class="field" id="stT2" maxlength="14" inputmode="tel" data-on="stText" data-k="text2" value="' + esc(st.text2) + '" placeholder="070-000 00 00"></label></div>';
    else if (st.tab === "skal") ctrl = '<label class="f" for="stT">Namn på skålen, högst 12 tecken<input class="field" id="stT" maxlength="12" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"></label>';
    else if (st.tab === "portratt") ctrl = "<div><b style=\"font-size:13.5px\">Stil</b>" + chips("stSet\" data-k=\"style", STY, st.style) + "</div><div><b style=\"font-size:13.5px\">Format</b>" + chips("stSet\" data-k=\"medium", [["portratt-poster", "Poster · " + kr(stP("portratt-poster").pr)], ["portratt-canvas", "Canvas · " + kr(stP("portratt-canvas").pr)], ["portratt-mugg", "Mugg · " + kr(stP("portratt-mugg").pr)]], st.medium) + '</div><p class="note">Porträttet skapas av en bildmodell från ditt foto av ' + esc(c.name) + ". Du får tre förslag och godkänner bilden innan vi trycker.</p>";
    else ctrl = '<ul class="ticks"><li>Godis utan ' + (c.allergy.length ? esc(c.allergy.join(" och ")) : "vanliga allergener om du anger dem i Djurpasset") + '.</li><li>Leksak i rätt storlek för ' + sv(c.weight) + ' kg.</li><li>Bandana och partyhatt.</li><li>En bild på ' + esc(c.name) + " i partyhatt att dela.</li></ul>";
    return '<div class="wrap">' + head("Gör det personligt", "Gör den till " + esc(gen(cur().name)) + ".", "Gravera, designa och se resultatet direkt. Allt tillverkas efter beställning inom EU.") + stTabs() +
      '<div class="two even"><div class="stage ' + (st.tab === "bricka" ? 'st3d" data-tilt="16' : st.tab === "portratt" ? 'stphoto lift" data-tilt="4' : 'stphoto lift" data-tilt="4') + '" id="stPrev" style="--c:' + p.col[st.ci].hex + '">' + stPrev() + '</div><div class="panel stack"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap"><h2>' + esc(p.n) + '</h2><b class="price">' + kr(p.pr) + "</b></div><p>" + esc(p.d) + "</p>" + ctrl + (p.col.length > 1 ? "<div><b style=\"font-size:13.5px\">Färg: " + p.col[st.ci].n + "</b>" + dots("stCol", p, st.ci) + "</div>" : "") + '<button class="btn pri" data-act="stAdd">Lägg i varukorgen</button><p class="note">Tillverkas inom 3 vardagar. Framme om 5–8 vardagar. Personliga produkter omfattas inte av ångerrätten, men vi gör om dem om något blivit fel.</p></div></div><div class="block tight"></div></div>';
  };

  /* ---------- PÅFYLLNING ---------- */
  var subW = {};
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  ON.subW = function (el) { subW[el.dataset.id] = +el.value; };
  ACT.subStart = function (el) { var id = el.dataset.id, w = subW[id] || 4; S.subs.push({ id: id, w: w, next: addDays(new Date(), w * 7), paused: false }); save(); render(); toast("Påfyllning startad. Första leveransen " + dstr(S.subs[S.subs.length - 1].next) + "."); };
  ACT.subSkip = function (el) { var s = S.subs[+el.dataset.n]; s.next = addDays(s.next, s.w * 7); save(); render(); toast("Leveransen är överhoppad"); };
  ACT.subPause = function (el) { var s = S.subs[+el.dataset.n]; s.paused = !s.paused; if (!s.paused && new Date(s.next) < new Date()) s.next = addDays(new Date(), 7); save(); render(); toast(s.paused ? "Pausad. Inget skickas förrän du startar igen." : "Påfyllningen är igång igen"); };
  ACT.subEnd = function (el) { var n = +el.dataset.n, s = S.subs.splice(n, 1)[0]; save(); render(); toast("Påfyllningen är avslutad", function () { S.subs.splice(n, 0, s); save(); render(); }); };
  /* Bara det som är till kundens egna djurslag visas först. */
  var pfAlla = false;
  function pfSp() { return S.pets.length ? S.pets.map(function (p) { return p.species; }) : [cur().species]; }
  T.pfList = function (l) { var sp = pfSp(); return pfAlla ? l : l.filter(function (p) { return p.a === "alla" || sp.indexOf(p.a) >= 0; }); };
  T.pfMer = function (l) { return !pfAlla && T.pfList(l).length < l.length ? '<div class="acts pf-mer"><button type="button" class="btn ghost sm" data-act="pfAlla">Visa även till ' + (pfSp()[0] === "katt" ? "hund" : "katt") + "</button></div>" : ""; };
  ACT.pfAlla = function () { pfAlla = true; var y = scrollY; render(); scrollTo(0, y); };
  V.pafyllning = function () {
    var c = cur(), active = S.subs.map(function (s) { return s.id; }), alla = D.P.filter(function (p) { return p.sub && active.indexOf(p.id) < 0; }), list = T.pfList(alla);
    return '<div class="wrap">' + head("Påfyllning", "Det som tar slut kommer av sig självt.", "Bajspåsar, godis, tuggben och kattsand på det intervall du väljer. Ingen bindningstid.") +
      '<div class="steps"><div><b>Välj intervall</b><span class="note">Varannan, var fjärde, var sjätte eller var åttonde vecka.</span></div><div><b>Mejl tre dagar före</b><span class="note">Hoppa över eller ändra med ett klick i mejlet.</span></div><div><b>Pausa eller avsluta</b><span class="note">Ett klick här. Ingen uppsägningstid och inga frågor.</span></div></div>' +
      (!S.subs.length ? "" : '<section class="block tight"><div class="head"><div><span class="eyebrow">Dina påfyllningar</span><h2>Aktiva just nu.</h2></div></div>' + (S.subs.length ? '<div class="panel">' + S.subs.map(function (s, n) { var p = prod(s.id); return '<div class="sub"><div class="th">' + T.thumb(p) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + kr(p.pr) + " · var " + s.w + ":e vecka</p><p>" + (s.paused ? '<span class="pill warn">Pausad</span>' : "Nästa leverans <b>" + dstr(s.next) + "</b>. Påminnelse " + dstr(addDays(s.next, -3)) + ".") + '</p></div><div class="acts">' + (s.paused ? "" : '<button class="btn sm ghost" data-act="subSkip" data-n="' + n + '">Hoppa över</button>') + '<button class="btn sm ghost" data-act="subPause" data-n="' + n + '">' + (s.paused ? "Starta igen" : "Pausa") + '</button><button class="btn sm ghost" data-act="subEnd" data-n="' + n + '">Avsluta</button></div></div>'; }).join("") + '<p class="note" style="padding-top:12px">Visningsversion: inga leveranser eller mejl skickas.</p></div>' : '<p class="lead">Välj något nedan för att se hur det fungerar.</p>') + "</section>") +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Går att fylla på</span><h2>Lägg till.</h2></div></div><div class="panel">' + (list.length ? list.map(function (p) { var f = T.fit(p, T.who(p)); return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + T.thumb(p) + "</a><div><b>" + esc(p.n) + '</b><p class="note">' + kr(p.pr) + " per leverans</p>" + (f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : "") + '</div><div class="acts"><label class="note" for="sw-' + p.id + '">Intervall <select class="field" id="sw-' + p.id + '" data-ch="subW" data-id="' + p.id + '" style="width:auto;min-height:40px;padding:6px 10px">' + [2, 4, 6, 8].map(function (w) { return '<option value="' + w + '"' + (w === 4 ? " selected" : "") + ">" + w + " veckor</option>"; }).join("") + '</select></label><button class="btn sm pri" data-act="subStart" data-id="' + p.id + '">Starta</button></div></div>'; }).join("") : '<p class="note">' + (alla.length ? "Allt till " + esc(c.name) + " är redan igång." : "Allt som går att fylla på är redan igång.") + "</p>") + "</div>" + T.pfMer(alla) + "</section></div>";
  };

  /* ---------- SÄSONG, START, PORTION, JOURNAL, OM, VILLKOR ---------- */
  var mon = new Date().getMonth();
  AFTER.sasong = function () { var r = $(".months"), b = r && $('[aria-pressed="true"]', r); if (b) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; };
  ACT.month = function (el) { mon = +el.dataset.v; render(); };
  V.sasong = function () { var now = new Date().getMonth(); return '<div class="wrap">' + head("Svensk säsongskalender", "Rätt sak i rätt månad.", "Fästingar i april, värme i juli, mörker i november och raketer på nyår. Här står vad som är klokt att tänka på.") + '<div class="months">' + D.MONTHS.map(function (m, i) { return '<button class="chip" data-act="month" data-v="' + i + '" aria-pressed="' + (i === mon) + '">' + m + (i === now ? " <small>nu</small>" : "") + "</button>"; }).join("") + '</div><div class="panel" style="margin-top:14px">' + T.seasonPanel(mon, true) + '</div><div class="block tight"></div></div>'; };

  var sp = { species: "hund", size: "M", home: "lägenhet", off: {} };
  var KIT = {
    hund: [["stig-sele", "Fördelar trycket bättre än ett halsband."], ["fjall-halsband", "Halsband för ID-brickan."], ["led-koppel", "Till de första korta turerna."], ["id-bricka", "Namn och telefon, om valpen smiter."], ["moln-badd", "Egen plats att sova på."], ["sten-skal", "Mat och vatten på samma plats varje dag."], ["hjort-tuggben", "Något annat än möblerna att tugga på."], ["knut-rep", "Dragkamp och apport."], ["lax-godis", "Små belöningar till träningen."], ["bajspasar", "Går åt fortare än du tror."]],
    katt: [["stubbe-klostrad", "Något att klösa på från dag ett."], ["bulle-badd", "En egen plats som känns trygg."], ["sten-skal", "En låg, bred skål är skönast för morrhåren."], ["klump-kattsand", "Samma sand som hos uppfödaren gör flytten lättare."], ["fjader-vippa", "Jaktlek varje kväll."], ["pling-halsband", "Välj alltid ett med säkerhetsspänne."], ["tonfisk-kattgodis", "För att bygga tillit."]]
  };
  ON.spTog = function (el) { sp.off[el.value] = !el.checked; render(); };
  function spItems() { var k = KIT[sp.species].slice(); if (sp.species === "katt" && sp.home !== "lägenhet") k[0] = ["tall-klostrad", "Högt klösträd med plats att blicka ut från."]; if (sp.species === "katt" && sp.home === "lägenhet") k.push(["klatter-hylla", "Vägghyllor ger höjd utan att ta golvyta."]); if (sp.species === "hund" && sp.home !== "lägenhet") k.push(["syns-vast", "Syns på grusvägen i skymningen."]); return k.map(function (i) { var p = T.lik(i[0]); return p && [p.id, i[1]]; }).filter(function (i, n, l) { return i && l.map(function (q) { return q && q[0]; }).indexOf(i[0]) === n; }); }
  function spSize(p) { if (!p.sizes) return null; if (p.sz === "weight") return sp.size; var m = { S: "XS", M: "S", L: "M" }[sp.size]; return p.sizes.indexOf(m) >= 0 ? m : p.sizes[0]; }
  ACT.spAdd = function () { var n = 0; spItems().forEach(function (i) { if (!sp.off[i[0]]) { var p = prod(i[0]); T.addCart(p.id, 0, spSize(p), null, true); n++; } }); toast(n + " produkter ligger i varukorgen"); };
  V.start = function () {
    var items = spItems(), hund = sp.species === "hund", tot = items.reduce(function (a, i) { return a + (sp.off[i[0]] ? 0 : prod(i[0]).pr); }, 0);
    function ch(k, list) { return chips("spSet\" data-k=\"" + k, list, sp[k]); }
    if (!items.length) return '<div class="wrap">' + head(hund ? "Valpstart" : "Kattungestart", "Allt till första månaden.", "Startpaketet fylls på när varorna är i lager. Så länge hittar du allt i butiken.") + '<div class="ctas"><a class="btn pri" href="#butik/' + sp.species + '">Till butiken</a><a class="btn ghost" href="#journal/valp">Läs guiden om första veckan</a></div><div class="block tight"></div></div>';
    return '<div class="wrap">' + head(hund ? "Valpstart" : "Kattungestart", "Allt till första månaden.", "Svara på tre frågor. Vi sätter ihop det som behövs och hoppar över resten.") +
      '<div class="two"><div class="panel stack"><div><b style="font-size:13.5px">Vem flyttar in?</b>' + ch("species", [["hund", "Valp"], ["katt", "Kattunge"]]) + "</div>" + (hund ? "<div><b style=\"font-size:13.5px\">Hur stor blir hunden som vuxen?</b>" + ch("size", [["S", "Liten, under 10 kg"], ["M", "Mellan, 10–25 kg"], ["L", "Stor, över 25 kg"]]) + "</div>" : "") + "<div><b style=\"font-size:13.5px\">Hur bor ni?</b>" + ch("home", [["lägenhet", "Lägenhet"], ["hus", "Hus"], ["lantligt", "Lantligt"]]) + '</div><hr style="border:0;border-top:1px solid var(--line);width:100%">' +
      items.map(function (i) { var p = prod(i[0]), s = spSize(p); return '<label class="check" style="align-items:center"><input type="checkbox" value="' + p.id + '" data-ch="spTog"' + (sp.off[p.id] ? "" : " checked") + '><span style="flex:1"><b>' + esc(p.n) + (s && s !== "En storlek" ? " · " + s : "") + '</b><br><span class="note">' + i[1] + "</span></span><b>" + kr(p.pr) + "</b></label>"; }).join("") + "</div>" +
      '<div class="stack"><div class="panel stack"><span class="eyebrow">Ditt paket</span><p class="bignum">' + kr(tot) + '</p><p class="note">' + (tot >= 499 ? "Fri frakt ingår." : "Frakt 49 kr.") + (hund ? " Selen är vald en storlek mindre än vuxenstorleken. Första storleksbytet är gratis när valpen växer." : "") + '</p><button class="btn pri" data-act="spAdd">Lägg allt i varukorgen</button><a class="linkbtn" href="#journal">Läs guiden om första veckan</a></div></div></div><div class="block tight"></div></div>';
  };

  var JGO = { mata: ["storleksguiden", "Öppna Storleksguiden"], valp: ["start", "Bygg ett valppaket"], kattunge: ["start", "Bygg ett kattungepaket"], idmark: ["personligt", "Gör en ID-bricka"], klor: ["omsorg/paminnelser", "Slå på påminnelsen"], fasting: ["omsorg/paminnelser", "Slå på påminnelsen"], varme: ["sasong", "Se säsongskalendern"], resa: ["omsorg", "Gör ett vaktkort"], nyar: ["sasong", "Se säsongskalendern"], klostrad: ["provrummet/rummet", "Prova klösträdet i ditt rum"], vinter: ["butik/hund/tacken", "Se täcken och jackor"], foder: ["omsorg/vikt", "Räkna ut dagsmängden"] };
  /* Bocklistan i en guide. Sparas i webbläsaren så att man kan fortsätta senare. */
  var jf = "", GK = "tufsa-guider";
  function gHar() { try { var o = JSON.parse(localStorage.getItem(GK) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function gKlar(j) { var a = gHar()[j.id]; return (Array.isArray(a) ? a : []).filter(function (n) { return n >= 0 && n < j.c.length; }); }
  function gLista(j) {
    var k = gKlar(j), alla = k.length === j.c.length;
    return '<section class="jp-c' + (alla ? " klar" : "") + '"><header><h2>' + (alla ? "Allt är klart." : "Bocka av.") + '</h2><span class="note">' + k.length + " av " + j.c.length + '</span></header><i class="jp-p" aria-hidden="true"><b style="width:' + k.length / j.c.length * 100 + '%"></b></i>' + j.c.map(function (t, n) { return '<label class="check"><input type="checkbox" data-ch="jBock" data-id="' + j.id + '" value="' + n + '"' + (k.indexOf(n) >= 0 ? " checked" : "") + "> <span>" + esc(t) + "</span></label>"; }).join("") + (k.length ? '<button type="button" class="linkbtn" data-act="jNolla" data-id="' + j.id + '">Börja om</button>' : "") + "</section>";
  }
  function gSpara(id, a, fokus) {
    var o = gHar(); o[id] = a; try { localStorage.setItem(GK, JSON.stringify(o)); } catch (e) { }
    var j = D.JOURNAL.filter(function (x) { return x.id === id; })[0], b = $("#jpC"); if (!j || !b) return; b.innerHTML = gLista(j);
    var f = b.querySelector('input[value="' + (fokus || 0) + '"]'); if (f) f.focus({ preventScroll: true });
  }
  ON.jBock = function (el) { var j = D.JOURNAL.filter(function (x) { return x.id === el.dataset.id; })[0], n = +el.value, a = gKlar(j).filter(function (x) { return x !== n; }); if (el.checked) a.push(n); gSpara(j.id, a, n); };
  ACT.jNolla = function (el) { gSpara(el.dataset.id, [], 0); };
  ACT.jFilter = function (el) { jf = el.dataset.v; var y = scrollY; render(); scrollTo(0, y); var b = $('[data-act="jFilter"][data-v="' + jf + '"]'); if (b) b.focus({ preventScroll: true }); };
  V.journal = function (id) {
    var j = id && D.JOURNAL.filter(function (x) { return x.id === id; })[0], g = j && JGO[id];
    if (!j) return '<div class="wrap">' + head("Journalen", "Korta guider som gör skillnad.", "Läs på några minuter, bocka av och använd samma dag.") + (T.matkollKort ? T.matkollKort() : "") + '<div class="chips jf" role="group" aria-label="Visa guider">' + [["", "Alla"], ["hund", "För hund"], ["katt", "För katt"]].map(function (x) { return '<button type="button" class="chip" data-act="jFilter" data-v="' + x[0] + '" aria-pressed="' + (jf === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" + T.journalCards(0, D.JOURNAL.filter(function (x) { return !jf || !x.sp || x.sp === jf; })) + '<div class="block tight"></div></div>';
    var more = D.JOURNAL.filter(function (x) { return x !== j && (!j.sp || !x.sp || x.sp === j.sp); }), at = D.JOURNAL.indexOf(j); more = more.filter(function (x) { return D.JOURNAL.indexOf(x) > at; }).concat(more).slice(0, 3);
    return '<div class="wrap jp"><article><p class="crumb"><a href="#journal">Journalen</a> / ' + esc(j.k) + '</p><header class="jp-h"><h1>' + esc(j.h) + '</h1><p class="lead">' + esc(j.p) + '</p></header><div class="jp-b">' + j.b.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" + (j.s ? '<div class="jp-s">' + j.s.map(function (x) { return '<section' + (/^(Ring|Tecken på värme)/.test(x[0]) ? ' class="vet"' : "") + "><h2>" + esc(x[0]) + "</h2><p>" + esc(x[1]) + "</p></section>"; }).join("") + "</div>" : "") + (j.c ? '<div id="jpC">' + gLista(j) + "</div>" : "") + (j.l ? '<p class="note">Källor: ' + j.l.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener">' + esc(x[0]) + "</a>"; }).join(", ") + ".</p>" : "") + '<div class="acts">' + (g ? '<a class="btn pri" href="#' + g[0] + '">' + g[1] + "</a>" : "") + '<a class="btn ghost" href="#nosa" data-act="nosaOpen">Fråga Nosa</a></div></article><section class="block tight"><div class="head"><div><h2>Läs mer.</h2></div><a class="btn ghost sm" href="#journal">Alla guider</a></div>' + T.journalCards(0, more) + "</section></div>";
  };
  /* Adressen finns inte, eller produkten har tagits bort. */
  V.saknas = function (what) {
    var c = T.cur(), l = D.P.filter(function (p) { return T.inShop(p.id) && !p.gift && !T.fit(p, c).no; }).slice(0, 4);
    return '<div class="wrap">' + head(what === "produkt" ? "Produkten är slut" : "Sidan finns inte", what === "produkt" ? "Den här har lämnat butiken." : "Här tappade vi spåret.", what === "produkt" ? "Produkten säljs inte längre. Här är några andra som passar " + esc(c.name) + "." : "Länken är gammal eller felskriven. Sök, eller börja om från butiken.", '<div class="acts"><button class="btn pri" data-act="search">Sök på Tufsa</button><a class="btn ghost" href="#butik">Hela butiken</a><a class="btn ghost" href="#hem">Till startsidan</a></div>') + '<div class="grid">' + l.map(T.card).join("") + '</div><div class="block tight"></div></div>';
  };
  V.om = function () {
    return '<div class="wrap">' + head("Om Tufsa", "Den personliga husdjurs­butiken.", "Vi säljer saker som ska sitta bra, se bra ut och hålla. Därför börjar vi med ditt husdjur och inte med en hylla full av produkter.") +
      '<div class="two even om-g"><div class="panel stack tint-sage"><h2>Så jobbar vi</h2><ul class="ticks"><li>Du ser produkten på ditt eget husdjur innan du köper.</li><li>Storleken räknas ut från mått, inte från gissningar.</li><li>Första storleksbytet är gratis.</li><li>Vi säger var varan skickas ifrån och när den kommer.</li><li>Påfyllning avslutas med ett klick.</li><li>Nosa svarar dygnet runt, och support@tufs.se svarar inom ett dygn på vardagar.</li></ul></div><div class="panel stack tint-blush"><h2>Det här lovar vi inte</h2><ul class="ticks no"><li>Vi kallar inget veterinärgodkänt utan att kunna visa det.</li><li>Vi gör inga hälsopåståenden om godis och foder.</li><li>Vi låtsas inte att AI-bilder är fotografier.</li><li>Vi visar inga omdömen som inte kommer från verifierade köp.</li></ul></div></div>' +
      '<section class="om-s"><div class="two even om-g"><div class="panel stack tint-sky"><h2>Tillgänglighet</h2><p>Butiken ska gå att använda med tangentbord, skärmläsare och förstorad text. Färger har kontrast som går att läsa, bilder har textbeskrivningar och inget kräver att du drar med fingret. Hittar du något som inte fungerar vill vi veta det.</p><p><a href="#tillganglighet">Så arbetar vi med tillgänglighet</a></p></div><div class="panel stack tint-sun"><h2>Kontakt</h2><p>Tufsa AB (under bildande)<br><a href="mailto:support@tufs.se">support@tufs.se</a><br>Exempelgatan 1, 111 11 Stockholm</p><p>Snabbast svar får du av <a href="#nosa" data-act="nosaOpen">Nosa</a>, dygnet runt.</p><p class="note">Adressen är ett exempel i visningsversionen.</p></div></div></section>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + "</section></div>";
  };
  V.villkor = function () {
    var s = [["Köp och betalning", "Priser anges i kronor inklusive moms. Du betalar med Swish, Klarna eller kort. Avtalet ingås när du får orderbekräftelsen."], ["Leverans", "Lagervaror skickas från lager inom EU och levereras inom 2–4 vardagar. Personliga produkter tillverkas efter beställning och levereras inom 5–8 vardagar. Frakt kostar 49 kr och är fri över 499 kr."], ["Ångerrätt och öppet köp", "Du har 14 dagars ångerrätt enligt lag och 30 dagars öppet köp hos oss. Personliga produkter som tillverkats efter dina anvisningar omfattas inte av ångerrätten. Öppnat godis och foder kan inte returneras av hygienskäl."], ["Passformsgaranti", "Första storleksbytet per produkt är kostnadsfritt. Varan ska vara oanvänd utomhus och fri från hår så långt det går."], ["Påfyllning", "Påfyllning har ingen bindningstid. Du pausar, hoppar över eller avslutar med ett klick under Mitt konto eller i påminnelsemejlet, som skickas tre dagar före varje leverans."], ["AI på Tufsa", "Bilderna på exempeldjuren i Provrummet är AI-genererade. På egna foton och i rummet visas ett montage. De visar utseende, inte exakt passform. Nosa är en AI-assistent och ingen veterinär. Nosa ger inga diagnoser eller doser, och när ett svar hämtas från webben visas källorna."], ["Integritet", "Foton du laddar upp används bara för dina förhandsvisningar och raderas efter 30 dagar. Samtal med Nosa sparas bara om du väljer det. Vi säljer inga personuppgifter. Du kan när som helst begära utdrag eller radering."], ["Produktsäkerhet", "Varje produktsida anger tillverkare, ansvarig aktör inom EU, artikelnummer och varningar. Upptäcker du en säkerhetsbrist: sluta använda produkten och mejla support@tufs.se."], ["Reklamation och tvist", "Du har tre års reklamationsrätt. Kan vi inte lösa en tvist följer vi Allmänna reklamationsnämndens rekommendation."]];
    return '<div class="wrap">' + head("Villkor", "Köp, retur och integritet.", "", '<p class="ex-note">Utkast i visningsversionen. Texterna ska granskas av jurist innan butiken öppnar.</p>') + '<div class="stack" style="max-width:760px">' + s.map(function (x) { return '<section class="panel stack"><h2 style="font-size:24px">' + x[0] + "</h2><p>" + x[1] + "</p></section>"; }).join("") + '</div><div class="block tight"></div></div>';
  };

})();
