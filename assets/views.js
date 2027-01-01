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
    var heic = file && /\.hei[cf]$/i.test(file.name || "") || file && /hei[cf]/.test(file.type), nej = function () { toast(heic ? "HEIC-bilder går inte att läsa i den här webbläsaren. Spara bilden som jpg och försök igen." : "Bilden gick inte att läsa. Prova en annan bild, helst jpg eller png."); };
    if (!file || (!heic && !/^image\//.test(file.type))) { toast("Välj en bildfil"); return; }
    var r = new FileReader(); r.onerror = nej; r.onload = function () { var im = new Image(); im.onerror = nej; im.onload = function () { var m = 1000 / Math.max(im.width, im.height), c = document.createElement("canvas"); m = Math.min(1, m); c.width = im.width * m; c.height = im.height * m; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", 0.8)); }; im.src = r.result; }; r.readAsDataURL(file);
  }
  /* ---------- MENY (söket ligger i sok.js) ---------- */
  ACT.menu = function () {
    var g = [["Handla", [["butik", "Butiken", "Hela sortimentet"], ["sniffa", "Sniffa", "Svep fram favoriter"], ["pafyllning", "Påfyllning", T.has("pafyllning") ? "Det som tar slut, automatiskt" : "Bli påmind innan det tar slut"], ["start", "Valpstart", "Första månaden, även för kattungar"]]], ["Prova", [["provrummet", "På husdjuret", "Plagg och färger på ditt foto"], ["provrummet/rummet", "I rummet", "Bäddar och klösträd i rätt skala"], ["storleksguiden", "Storleksguiden", "Hitta rätt storlek"], ["personligt", "Gör det personligt", "ID-bricka, namnskål, porträtt"]]], [T.isEx() ? "Mitt husdjur" : cur().name, [["djurpasset", "Djurpasset", "Mått och allergier"], ["lek", "Leklådan", "Dagens lek och över 40 till"], ["promenadkollen", "Promenadkollen", "Täcke, reflex eller svalka i dag"], ["omsorg", "Omsorg", "Vaktkort, vikt och hälsodagbok"]]]];
    if (!T.has("personligt")) g[1][1] = g[1][1].filter(function (x) { return x[0] !== "personligt"; });
    var small = [["ordrar", "Ordrar och byten"], ["matkollen", "Matkollen"], ["onskelista", "Önskelista"], ["journal", "Guider"], ["kundservice", "Kundservice"], ["presentkort", "Presentkort"]].filter(function (x) { return T.has("presentkort") || x[0] !== "presentkort"; });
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
  var dp = { d: null, o: null }; /* d är formulärets kopia, o är hur husdjuret såg ut när formuläret öppnades */
  T.passUt = function () { dp.d = dp.o = null; dp.vila = 0; };
  /* lämnar kunden ett halvfyllt formulär finns det kvar tills det sparas eller avbryts */
  AFTER.djurpasset = function () { if (!dp.d) return; T.onLeave(function () { if (T.view().name !== "djurpasset" && dp.d) { grab(); dp.vila = 1; } }); };
  /* rimliga gränser fångar skrivfel, till exempel vikten i gram */
  var MAXV = { katt: 20, hund: 120 };
  function viktFel(sp, v) { var w = num(v); return w >= 0.05 && w <= MAXV[sp] ? "" : w > MAXV[sp] ? "Skriv vikten i kilo. " + sv(w) + (w >= 500 ? " gram är " + sv(w / 1000) + " kg." : " kg är för mycket för en " + sp + ".") : "Skriv vikten i kilo, till exempel " + (sp === "katt" ? "4,5" : "12,5") + "."; }
  function mattFel(v) { var m = num(v); return m >= 5 && m <= 160 ? "" : "Skriv måttet i centimeter, till exempel 42."; }
  function idagIso() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function ifyllt(v) { return String(v == null ? "" : v).trim() !== ""; }
  /* första felet i formuläret: [steg, fält, text] */
  function pfFel(d, till) {
    if (d.born && (d.born < "1985" || d.born > idagIso())) return [1, "#pfD", "Välj en dag som har varit."];
    if (till < 2) return null; if (ifyllt(d.weight) && viktFel(d.species, d.weight)) return [2, "#pfW", viktFel(d.species, d.weight)];
    var m = [["neck", "#pfH"], ["chest", "#pfC"], ["back", "#pfR"]].filter(function (x) { return ifyllt(d[x[0]]) && mattFel(d[x[0]]); })[0]; return m ? [2, m[1], mattFel(d[m[0]])] : null;
  }
  function pfStopp(till) { var f = pfFel(dp.d, till); if (!f) return false; if (dp.step !== f[0]) wzGo(f[0]); T.felVid($(f[1]), f[2]); return true; }
  function blank(sp) { return { id: "p" + Date.now(), species: sp || "hund", name: "", breed: sp === "katt" ? "huskatt" : "blandras", coat: "", born: "", weight: "", chest: "", neck: "", back: "", allergy: [], activity: "medel", home: "lägenhet" }; }
  ACT.petSel = function (el) { S.act = el.dataset.v; save(); T.passUt(); render(); };
  ACT.petNew = function () { T.passUt(); dp.d = blank(); dp.step = dp.max = 1; render(); scrollTo(0, 0); };
  ACT.petEdit = function () { T.passUt(); dp.d = JSON.parse(JSON.stringify(cur())); dp.o = JSON.parse(JSON.stringify(cur())); dp.step = 1; dp.max = 3; render(); };
  ACT.petCancel = function () { T.passUt(); render(); };
  ACT.petDel = function () { var c = cur(), i = S.pets.indexOf(c); if (i < 0) return; S.pets.splice(i, 1); S.act = null; save(); T.passUt(); render(); toast(c.name + " togs bort", function () { S.pets.splice(i, 0, c); S.act = c.id; save(); render(); }); };
  function grab() { var d = dp.d, f = $("#petForm"); if (!f || !d) return; ["name", "breed", "born", "activity", "home"].forEach(function (k) { if (f.elements[k]) d[k] = f.elements[k].value; }); ["weight", "chest", "neck", "back"].forEach(function (k) { if (f.elements[k]) { if (String(d[k]) !== f.elements[k].value) { if (k === "weight") d.wtyp = false; else d.typ = false; } d[k] = f.elements[k].value; } }); if ($("input[name=al]", f)) d.allergy = $$("input[name=al]:checked", f).map(function (i) { return i.value; }); }
  ACT.petSpecies = function (el) { grab(); dp.d.species = el.dataset.v; dp.d.breed = el.dataset.v === "katt" ? "huskatt" : "blandras"; dp.d.chest = dp.d.neck = dp.d.back = dp.d.weight = ""; dp.d.typ = dp.d.wtyp = false; dp.d.coat = ""; render(); }; /* en hunds mått säger inget om en katt */
  ACT.petCoat = function (el) { grab(); dp.d.coat = el.dataset.c; render(); };
  ACT.petTyp = function () { grab(); var d = dp.d, e = est(d.species, d.breed, num(d.weight)); if (!num(d.weight)) d.weight = A.ras(d.species, d.breed).w; d.chest = e.chest; d.neck = e.neck; d.back = e.back; d.typ = true; render(); toast("Måtten är uppskattade från ras och vikt"); };
  ACT.petSave = function () {
    grab(); var d = dp.d, o = dp.o; if (!d.name.trim()) { if (dp.step !== 1) wzGo(1); T.felVid($("#pfN"), "Skriv husdjurets namn."); return; }
    if (pfStopp(3)) return; var gissat = d.typ, gissadVikt = d.wtyp;
    var e = est(d.species, d.breed, num(d.weight)), b = A.ras(d.species, d.breed);
    d.name = d.name.trim().slice(0, 20); d.weight = num(d.weight) || b.w; d.chest = num(d.chest) || e.chest; d.neck = num(d.neck) || e.neck; d.back = num(d.back) || e.back; delete d.ex; delete d.typ; delete d.wtyp;
    var q = S.pets.filter(function (p) { return p.id === d.id; })[0], ny = function (k) { return !q || !o || JSON.stringify(d[k]) !== JSON.stringify(o[k]); };
    if (!gissat && (ny("chest") || ny("neck") || ny("back"))) d.mv = d.weight; /* vikten när måtten togs */
    /* bara det som ändrats i formuläret skrivs in, så att dagbok, vikt och vaktkort som fyllts i under tiden finns kvar */
    if (q) { if (!o) o = {}; Object.keys(Object.assign({}, o, d)).forEach(function (k) { if (JSON.stringify(d[k]) === JSON.stringify(o[k])) return; if (d[k] === undefined) delete q[k]; else q[k] = d[k]; }); d = q; } else { S.pets.push(d); dp.fresh = d.id; }
    if (T.viktSpar && !gissadVikt) T.viktSpar(d, d.weight);
    S.act = d.id; T.passUt(); save(); render(); if (dp.fresh !== d.id) toast(gen(d.name) + " Djurpass är sparat"); if (d.photo && T.hittaSjalv) T.hittaSjalv();
  };
  ON.petPhoto = function (el) { if (!$("#petOk").checked) { el.value = ""; toast("Kryssa i samtycket först"); return; } grab(); readPhoto(el.files[0], function (u) { dp.d.photo = u; dp.d.photoAt = dp.d.photoSe = Date.now(); delete dp.d.pk; render(); }); };
  ACT.petPhotoDel = function () { grab(); delete dp.d.photo; delete dp.d.photoAt; delete dp.d.photoSe; render(); };
  /* bildläsningen finns bara där en AI-modell är påkopplad: visa inte knappen annars */
  function kanLasa() { return !!(window.claude && typeof window.claude.use === "function"); }
  ACT.petScan = async function (el) {
    grab(); var d = dp.d; el.disabled = true; el.textContent = "Läser av bilden …";
    try {
      var sample = window.claude && await claude.use("sample"); if (!sample) throw 0;
      var lim = await sample.limits(); if (!lim || !lim.images) throw 0;
      var blob = await (await fetch(d.photo)).blob();
      var r = await sample('Du ser ett foto av ett husdjur. Svara ENDAST med JSON: {"species":"hund"|"katt","breed":KEY,"coat":"#RRGGBB"}. KEY för hund ska vara en av: ' + Object.keys(A.BREEDS).join(", ") + ". KEY för katt ska vara en av: " + Object.keys(A.CATS).join(", ") + ". coat är pälsens huvudfärg. Inget annat än JSON.", { images: [blob], cache: false });
      var j = JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1));
      if ((j.species === "hund" || j.species === "katt") && j.species !== d.species) { d.species = j.species; d.chest = d.neck = d.back = d.weight = ""; d.typ = d.wtyp = false; }
      d.breed = (d.species === "katt" ? A.CATS : A.BREEDS)[j.breed] ? j.breed : (d.species === "katt" ? "huskatt" : "blandras");
      if (/^#[0-9a-f]{6}$/i.test(j.coat)) d.coat = j.coat;
      render(); toast("AI-förslag ifyllt. Kontrollera att det stämmer.");
    } catch (e) { el.disabled = false; el.textContent = "Läs av foto med AI"; toast("Bilden kunde inte läsas av här. Fyll i uppgifterna själv."); }
  };
  function pos(v) { return Math.max(0, num(v)); }
  function petTmp() {
    var d = dp.d, b = A.ras(d.species, d.breed), w = pos(d.weight) || b.w, e = est(d.species, d.breed, w);
    return Object.assign({}, d, { name: d.name.trim() || "Ditt husdjur", weight: w, chest: pos(d.chest) || e.chest, neck: pos(d.neck) || e.neck, back: pos(d.back) || e.back });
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
  ACT.wzStep = function (el) { grab(); var n = +el.dataset.n; if (n > 1 && !dp.d.name.trim()) { T.felVid($("#pfN"), "Skriv husdjurets namn."); return; } if (n > dp.step && pfStopp(n - 1)) return; if (n > dp.step) wzFill(); wzGo(n); };
  ACT.wzBack = function () { grab(); wzGo(dp.step - 1); };
  ACT.petNext = function () {
    grab(); var d = dp.d;
    if (!d.name.trim()) { if (dp.step !== 1) wzGo(1); T.felVid($("#pfN"), "Skriv husdjurets namn."); return; }
    if (pfStopp(dp.step)) return;
    if (dp.step < 3) { wzFill(); wzGo(dp.step + 1); return; }
    ACT.petSave();
  };
  function petForm() {
    var d = dp.d, cat = d.species === "katt", isNew = S.pets.map(function (p) { return p.id; }).indexOf(d.id) < 0, st = dp.step || 1, max = isNew ? dp.max || 1 : 3, body;
    if (st === 1) body = '<div><b style="font-size:13.5px">Art</b>' + chips("petSpecies", [["hund", "Hund"], ["katt", "Katt"]], d.species) + '</div><div class="row"><label class="f" for="pfN">Namn<input class="field" id="pfN" name="name" maxlength="20" autocomplete="off" data-on="pfLive" value="' + esc(d.name) + '"></label>' + rasFalt("pfB", d.species, d.breed, cat ? "Typ eller ras" : "Ras") + '</div><div><b style="font-size:13.5px">Pälsfärg</b><div class="swatches" style="margin-top:6px"><button type="button" class="chip" data-act="petCoat" data-c="" aria-pressed="' + !d.coat + '">Rasens</button>' + A.COATS.map(function (c) { return '<button type="button" class="dot" style="--c:' + c[1] + '" data-act="petCoat" data-c="' + c[1] + '" aria-pressed="' + (d.coat === c[1]) + '" aria-label="' + c[0] + '"></button>'; }).join("") + '</div></div><label class="f" for="pfD">Födelsedag eller adoptionsdag<input class="field" id="pfD" name="born" type="date" min="1985-01-01" max="' + idagIso() + '" data-ch="pfLive" value="' + esc(d.born || "") + '"></label><p class="note">Dagen behövs inte, men med den kan vi räkna ut åldern och påminna om födelsedagen.</p>';
    else if (st === 2) body = (d.typ ? '<p class="pill warn">Måtten är uppskattade från ras och vikt. Ändra dem om du har måttband.</p>' : "") + '<label class="f" for="pfW">Vikt, kg<input class="field" id="pfW" name="weight" inputmode="decimal" data-on="pfLive" value="' + esc(d.weight) + '"></label><div class="row tre"><label class="f" for="pfH">Hals, cm<input class="field" id="pfH" name="neck" inputmode="decimal" data-on="pfLive" value="' + esc(d.neck) + '"></label><label class="f" for="pfC">Bröst, cm<input class="field" id="pfC" name="chest" inputmode="decimal" data-on="pfLive" value="' + esc(d.chest) + '"></label><label class="f" for="pfR">Rygg, cm<input class="field" id="pfR" name="back" inputmode="decimal" data-on="pfLive" value="' + esc(d.back) + '"></label></div><div class="acts" id="pfSizes">' + petSizes() + '</div><div class="acts"><button type="button" class="linkbtn" data-act="petTyp">Räkna om måtten från vikten</button><a class="linkbtn" href="#storleksguiden">Se var du mäter</a></div>';
    else body = '<fieldset style="border:0;padding:0;margin:0"><legend style="font-size:13.5px;font-weight:600;margin-bottom:6px">Tål inte</legend><div class="acts">' + ["kyckling", "nöt", "fisk", "spannmål"].map(function (a) { return '<label class="check"><input type="checkbox" name="al" value="' + a + '" data-ch="pfLive"' + (d.allergy.indexOf(a) >= 0 ? " checked" : "") + "> " + a + "</label>"; }).join("") + '</div></fieldset><p class="note">Vi varnar på produkter som innehåller det du kryssar i.</p><div class="row"><label class="f" for="pfA">Aktivitet<select class="field" id="pfA" name="activity">' + ["låg", "medel", "hög"].map(function (a) { return "<option" + (a === d.activity ? " selected" : "") + ">" + a + "</option>"; }).join("") + '</select></label><label class="f" for="pfHo">Boende<select class="field" id="pfHo" name="home">' + ["lägenhet", "hus", "lantligt"].map(function (a) { return "<option" + (a === d.home ? " selected" : "") + ">" + a + "</option>"; }).join("") + "</select></label></div>";
    var photo = '<div class="panel stack" style="background:var(--soft);border:0"><b>Foto, om du vill</b>' + (d.photo ? '<div class="acts"><span class="av" style="width:72px;height:72px"><img src="' + d.photo + '" alt="Uppladdat foto"></span>' + (kanLasa() ? '<button type="button" class="btn sm ghost" data-act="petScan">Läs av foto med AI</button>' : "") + '<button type="button" class="linkbtn" data-act="petPhotoDel">Ta bort fotot</button></div><p class="note">Fotot sparas i din webbläsare och raderas om du inte har varit här på 30 dagar.' + (kanLasa() ? " Avläsningen skickar bilden till en AI-modell och fyller i art, ras och pälsfärg som förslag." : " Nu kan du prova plagg på " + esc(d.name || "ditt husdjur") + " i Provrummet.") + "</p>" : '<label class="check"><input type="checkbox" id="petOk"> Jag samtycker till att fotot sparas i den här webbläsaren. Det raderas om jag inte har varit här på 30 dagar, eller när jag själv tar bort det.</label><div class="acts"><label class="btn ghost hm-file">Välj ett foto<input type="file" accept="image/*" data-ch="petPhoto" aria-label="Välj foto"></label></div><p class="note">Fotot blir profilbild och används i Provrummet. Tar du det från sidan går alla plagg att prova.' + (kanLasa() ? " AI:n kan läsa av art, ras och pälsfärg åt dig." : "") + "</p>") + "</div>";
    return '<form class="panel stack wz wz-s' + st + '" id="petForm" data-act="petNext" novalidate><div class="wz-head"><h2>' + (isNew ? "Nytt Djurpass" : "Redigera " + esc(d.name)) + '</h2><ol class="wz-steps">' + WZ.map(function (t, i) { var n = i + 1; return '<li class="' + (n < st ? "done" : n === st ? "now" : "") + '"><button type="button" data-act="wzStep" data-n="' + n + '"' + (n === st ? ' aria-current="step"' : "") + (n > max && n !== st + 1 ? " disabled" : "") + "><i>" + n + "</i><span>" + t + "</span></button></li>"; }).join("") + '</ol></div>' + (dp.vila ? '<p class="ex-note wz-vila"><span><b>Du hade inte sparat klart.</b> Det du fyllde i finns kvar.</span><button type="button" class="btn sm ghost" data-act="petCancel">Börja om</button></p>' : "") + '<div class="two even"><div class="stack wz-body"><h3 id="wzT" tabindex="-1">' + WZ[st - 1] + "</h3>" + body + '</div><div class="stack wz-side"><div id="pfCard">' + T.passCard(petTmp(), 9) + '</div><p class="note pass-hint">Kortet fylls i medan du skriver. Vänd det för att se måtten.</p>' + (st === 1 ? photo : "") + '</div></div><div class="acts wz-nav">' + (st > 1 ? '<button type="button" class="btn ghost" data-act="wzBack">Tillbaka</button>' : "") + '<button class="btn pri">' + (st === 1 ? "Nästa: mått" : st === 2 ? "Nästa: bra att veta" : "Spara Djurpasset") + "</button>" + (!isNew && st < 3 ? '<button type="button" class="btn ghost" data-act="petSave">Spara nu</button>' : "") + '<button type="button" class="linkbtn" data-act="petCancel">Avbryt</button></div></form>';
  }
  function tips(c) {
    var t = [], b = T.bday(c);
    if (c.species === "hund") { t.push(c.weight > 20 ? "Y-sele fördelar trycket över bröstbenet och passar hundar som drar." : "Lätta hundar behöver smala band och små spännen. Välj XS eller S i halsband."); t.push(c.activity === "hög" ? "Hög aktivitet: en slickmatta eller ett tuggben ger vila mellan passen." : "Fem minuters nosarbete tröttar ut mer än en lång promenad."); if (c.weight < 8) t.push("Små hundar fryser fortare. Täcke under nollan är ingen lyx."); }
    else { t.push("Katter vill klösa högt och stadigt. Välj ett klösträd som är högre än katten är lång."); t.push(c.home === "lägenhet" ? "Innekatt: vägghyllor ger nya vägar utan att ta golvyta." : "Utekatt: halsband ska alltid ha säkerhetsspänne som löser ut."); }
    if (c.allergy && c.allergy.length) t.push("Allergi mot " + c.allergy.join(" och ") + ": vi varnar på produkter som innehåller det.");
    if (b) t.push(b.days === 0 ? c.name + " fyller " + b.age + " år i dag." : b.days === 1 ? c.name + " fyller " + b.age + " år i morgon." : c.name + " fyller " + b.age + " år " + (b.days > 60 ? "den " + new Date(Date.now() + b.days * 864e5).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }) + "." : "om " + b.days + " dagar."));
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
    return '<div class="wrap">' + (ex ? head("Djurpasset", "Ett pass. Allt rätt.", "Mått, allergier och foto på ett ställe. Butiken visar rätt storlek, varnar för fel innehåll och visar produkterna på ditt husdjur.") : head("Djurpasset", esc(gen(c.name)) + " Djurpass.", "Måtten väljer storlek i hela butiken, och allergierna varnar för fel innehåll.")) +
      '<div class="tabs">' + T.pets().map(function (p) { return '<button class="chip" data-act="petSel" data-v="' + p.id + '" aria-pressed="' + (p.id === c.id) + '">' + T.petNamn(p) + "</button>"; }).join("") + '<button class="chip" data-act="petNew">+ Lägg till husdjur</button></div>' +
      (dp.fresh === c.id ? nextSteps(c) + (T.fargval ? '<div style="margin-bottom:16px">' + T.fargval(c) + "</div>" : "") : "") + (ex ? '<div class="ex-note" style="margin-bottom:16px"><span><b>' + esc(c.name) + " är ett exempeldjur.</b> Så här ser ett ifyllt Djurpass ut. Skapa ditt eget på en minut.</span><button class=\"btn sm pri\" data-act=\"petNew\">Skapa Djurpass</button></div>" + (T.iosApp && T.flyttBox ? '<div style="margin-bottom:16px">' + T.flyttBox(1) + "</div>" : "") : dp.fresh === c.id && T.sparHjalp && T.sparHjalp() ? '<div style="margin-bottom:16px">' + T.sparHjalp() + "</div>" : "") +
      '<div class="two"><div class="stack">' + T.passCard(c, 9) + '<p class="note pass-hint">Kortet går att vända. Baksidan visar måtten som väljer storlek åt dig.</p>' + (T.fargval && dp.fresh !== c.id ? T.fargval(c) : "") +
      '<div class="panel stack"><h3>' + esc(gen(c.name)) + ' storlekar</h3><div class="sizegrid">' + sz.map(function (s) { return "<div><b>" + (s[1] || "–") + "</b>" + s[0] + "</div>"; }).join("") + '</div><div class="acts">' + (ex ? "" : '<button class="btn sm ghost" data-act="petEdit">Redigera</button>') + '<a class="btn sm ghost" href="#storleksguiden">Mät om i Storleksguiden</a>' + (ex ? "" : '<button class="linkbtn" data-act="petDel">Ta bort Djurpasset</button>') + '</div></div><div class="panel stack tint-sage"><h3>Tips för ' + esc(c.name) + '</h3><ul class="ticks">' + tips(c).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" +
      '<div class="stack">' + (T.resaKort ? T.resaKort(1) : "") + (T.promenadKort ? T.promenadKort() : "") + (T.lekKort ? T.lekKort() : "") + mmPanel(c) + (T.omsorgPanel ? T.omsorgPanel(c) : "") + (!T.has("poang") ? "" : '<div class="panel stack"><span class="eyebrow">Tufspoäng</span><p class="bignum">' + S.points + '</p><p class="note">1 poäng per 10 kronor. 500 poäng ger ett porträtt på köpet. Poängen sparas i visningsversionen bara i din webbläsare.</p></div>') + (T.growthPanel ? T.growthPanel(ex ? [] : [c]) : "") + '<a class="panel kjump" href="#konto"><span><b>Sparade bilder, provningar och önskelistan</b><small>' + (looks.length + favs.length ? looks.length + " provningar och " + favs.length + " produkter i önskelistan. " : "") + 'Allt finns samlat i Mitt konto.</small></span><span class="go">Öppna</span></a></div></div>' +
      '<div class="block tight"></div></div>';
  };

  function mmPanel(c) {
    var ex = c.species === "katt" ? "ai-sixten-tur-kattsele" : "ai-doris-nord-sele";
    return '<a class="panel mm-pp" href="#provrummet"><span class="mm-pp-img"><img src="' + T.IMG + ex + '.webp" alt="" loading="lazy"></span><span class="stack"><span class="eyebrow">Provrummet</span><b>Prova på ' + esc(c.name) + "</b><small>" + (c.ex ? "Byt plagg och färg, och spara före och efter." : c.photo ? "Fotot är inlagt. Välj plagg och färg, och spara före och efter." : "Lägg in ett foto av " + esc(c.name) + " och se plaggen innan du köper.") + '</small><span class="go">Öppna Provrummet</span></span></a>';
  }

  /* ---------- STORLEKSGUIDEN ---------- */
  var sg = null;
  function sgInit() { var c = cur(); sg = { nyck: sgNyck(), species: c.species, breed: c.breed, w: c.weight, chest: c.chest, neck: c.neck, back: c.back, ok: !c.ex }; }
  function sgNyck() { var c = cur(); return [c.id, c.species, c.breed, c.weight, c.chest, c.neck, c.back].join(); }
  function sgGrab() { ["w", "chest", "neck", "back"].forEach(function (k) { var e = $("#sg_" + k); if (e) sg[k] = num(e.value); }); var b = $("#sg_breed"); if (b) sg.breed = b.value; }
  ACT.sgSpecies = function (el) { sgGrab(); sg.species = el.dataset.v; sg.breed = sg.species === "katt" ? "huskatt" : "blandras"; sg.w = A.ras(sg.species, sg.breed).w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); };
  ACT.sgEst = function () { sgGrab(); var t = A.ras(sg.species, sg.breed); if (!sg.w) sg.w = t.w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); toast("Uppskattning klar. Bekräfta med måttband."); };
  ON.sgLive = function (el) { var t = $("#ml_" + el.dataset.k); if (t) t.textContent = el.value.trim() || "–"; sgGrab(); var b = $("#sgRes"), v = $("#sgVarn"), k = sgKoll(); if (b) b.innerHTML = sgRows(); if (v) { v.textContent = k; v.hidden = !k; } };
  ACT.sgOk = function () { sgGrab(); var t = ["neck", "chest", "back"].filter(function (k) { return !(sg[k] > 0); })[0]; if (t) { toast(sgKoll()); var f = $("#sg_" + t); if (f) f.focus(); return; } sg.ok = true; render(); };
  ACT.sgSave = function () {
    sgGrab(); if (viktFel(sg.species, sg.w)) { T.felVid($("#sg_w"), viktFel(sg.species, sg.w)); return; }
    var gal = ["neck", "chest", "back"].filter(function (k) { return sg[k] > 0 && mattFel(sg[k]); })[0]; if (gal) { T.felVid($("#sg_" + gal), mattFel(sg[gal])); return; }
    var c = cur(), t = ["neck", "chest", "back"].filter(function (k) { return !(sg[k] > 0); })[0]; if (t) { toast(sgKoll()); var f = $("#sg_" + t); if (f) f.focus(); return; }
    if (c.ex || c.species !== sg.species) { var d = blank(sg.species); Object.assign(d, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back }); T.passUt(); dp.d = d; dp.step = 1; dp.max = 3; T.go("djurpasset"); toast("Ge husdjuret ett namn, så sparas måtten"); return; }
    Object.assign(c, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back, mv: sg.w }); if (T.viktSpar) T.viktSpar(c, sg.w); save(); render(); toast("Måtten är sparade i " + gen(c.name) + " Djurpass");
  };
  function sgRow(label, key, v, unit) {
    var t = D.SIZES[key], s = T.sizeOf(key, v), near = "";
    if (s) { var keys = Object.keys(t), i = keys.indexOf(s); if (i < keys.length - 1 && t[s][1] - v <= 2) near = "Nära gränsen till " + keys[i + 1] + ". Välj " + keys[i + 1] + " om husdjuret växer eller har tjock päls."; else if (i > 0 && v - t[s][0] <= 1) near = "Nära gränsen till " + keys[i - 1] + "."; }
    return "<tr><td>" + label + "</td><td>" + sv(v) + " " + unit + "</td><td><b>" + (s || (v > 0 ? "Utanför tabellen" : "–")) + '</b></td><td class="note">' + (near || (s ? "Mitt i storleken." : v > 0 ? "Hör av dig, så hjälper vi dig." : "Fyll i måttet.")) + "</td></tr>";
  }
  function sgRows() { var cat = sg.species === "katt"; return cat ? sgRow("Kattsele", "catchest", sg.chest, "cm") + sgRow("Katthalsband", "catneck", sg.neck, "cm") : sgRow("Selar, täcken och jackor", "chest", sg.chest, "cm") + sgRow("Halsband och bandana", "neck", sg.neck, "cm") + sgRow("Efter vikt", "weight", sg.w, "kg"); }
  /* måttet jämförs med det typiska för rasen och vikten, så att ett skrivfel syns direkt */
  function sgKoll() {
    var e = est(sg.species, sg.breed, sg.w), l = [["neck", "Hals"], ["chest", "Bröst"], ["back", "Rygg"]];
    var tom = l.filter(function (x) { return !(sg[x[0]] > 0); })[0]; if (tom) return "Fyll i " + tom[1].toLowerCase() + "måttet, så räknar vi ut storleken.";
    var x = l.filter(function (x) { var k = sg[x[0]] / e[x[0]]; return k > 1.45 || k < 0.65; })[0]; if (!x) return "";
    return x[1] + " " + sv(sg[x[0]]) + " cm är mycket " + (sg[x[0]] > e[x[0]] ? "mer" : "mindre") + " än vanligt för " + sv(sg.w) + " kg. Typmåttet är " + e[x[0]] + " cm. Mät en gång till.";
  }
  V.storleksguiden = function () {
    if (!sg || sg.nyck !== sgNyck()) sgInit(); var cat = sg.species === "katt", e = est(sg.species, sg.breed, sg.w), c = cur();
    var M = cat ? { img: "m-katt", alt: "Grå katt i profil", neck: [410, 350, 22, 86, 22, 37, 17], chest: [600, 480, 24, 124, 2, 45, 72] } : { img: "m-hund", alt: "Gul labrador i profil", neck: [446, 376, 24, 96, 36, 36, 14], chest: [630, 494, 26, 160, 3, 47, 73], back: "M606 300 Q 850 286 1086 366", backAt: [67, 22] };
    function ring(a) { var e = 'cx="' + a[0] + '" cy="' + a[1] + '" rx="' + a[2] + '" ry="' + a[3] + '" transform="rotate(' + a[4] + " " + a[0] + " " + a[1] + ')"'; return "<ellipse class=\"h\" " + e + "/><ellipse class=\"d\" " + e + "/>"; }
    function mlab(k, name, v, at) { return '<span class="mlab" style="left:' + at[0] + "%;top:" + at[1] + '%"><b>' + name + '</b> <span id="ml_' + k + '">' + sv(v) + "</span> cm</span>"; }
    var measure = '<div class="stage mstage lift" data-tilt="3"><img src="' + T.IMG + M.img + '.webp" srcset="' + T.IMG + M.img + "-800.webp 800w, " + T.IMG + M.img + '.webp 1536w" sizes="(max-width:900px) 100vw, 45vw" alt="' + M.alt + '. Streckade linjer visar var du mäter hals, bröst' + (cat ? "" : " och rygg") + '."><svg class="mlines" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ring(M.neck) + ring(M.chest) + (M.back ? '<path class="h" d="' + M.back + '"/><path class="d" d="' + M.back + '"/>' : "") + "</svg>" + mlab("neck", "Hals", sg.neck, M.neck.slice(5)) + mlab("chest", "Bröst", sg.chest, M.chest.slice(5)) + (M.back ? mlab("back", "Rygg", sg.back, M.backAt) : "") + '</div>';
    return '<div class="wrap">' + head("Storleksguiden", "Rätt storlek första gången.", "Vi uppskattar måtten från ras och vikt. Du bekräftar med måttband. Blir det ändå fel byter du storlek utan kostnad.") +
      '<div class="two"><div class="stack"><div class="panel stack"><span class="eyebrow">Steg 1 · Uppskatta</span><div>' + chips("sgSpecies", [["hund", "Hund"], ["katt", "Katt"]], sg.species) + '</div><div class="row">' + rasFalt("sg_breed", sg.species, sg.breed, cat ? "Typ eller ras" : "Ras") + '<label class="f" for="sg_w">Vikt, kg<input class="field" id="sg_w" inputmode="decimal" value="' + sv(sg.w) + '"></label></div><div><button class="btn ghost" data-act="sgEst">Uppskatta måtten</button></div><p class="note">Uppskattningen bygger på typmått för rasen, skalade efter vikten.</p></div>' +
      '<div class="panel stack"><span class="eyebrow">Steg 2 · Bekräfta med måttband</span><div class="row tre"><label class="f" for="sg_neck">Hals, cm<input class="field" id="sg_neck" inputmode="decimal" data-on="sgLive" data-k="neck" value="' + sv(sg.neck) + '"></label><label class="f" for="sg_chest">Bröst, cm<input class="field" id="sg_chest" inputmode="decimal" data-on="sgLive" data-k="chest" value="' + sv(sg.chest) + '"></label><label class="f" for="sg_back">Rygg, cm<input class="field" id="sg_back" inputmode="decimal" data-on="sgLive" data-k="back" value="' + sv(sg.back) + '"></label></div><ul class="ticks"><li>Hals: där halsbandet sitter. Två fingrar ska få plats.</li><li>Bröst: runt det bredaste stället, strax bakom frambenen.</li>' + (cat ? "" : "<li>Rygg: från manken till svansroten.</li>") + '</ul><p class="sg-varn" id="sgVarn" role="status"' + (sgKoll() ? "" : " hidden") + ">" + sgKoll() + '</p><div class="acts"><button class="btn pri" data-act="sgOk">Måtten stämmer</button><span class="note">Typmått för ' + esc(A.ras(sg.species, sg.breed).n.toLowerCase()) + " på " + sv(sg.w) + " kg: hals " + e.neck + ", bröst " + e.chest + ", rygg " + e.back + " cm.</span></div></div></div>" +
      '<div class="stack sg-side">' + measure + '<div class="panel stack"><span class="eyebrow">Steg 3 · Resultat</span>' + (sg.ok ? '<span class="pill ok">Bekräftat med måttband</span>' : '<span class="pill warn">Uppskattning. Bekräfta måtten för säker passform.</span>') + '<div class="tscroll"><table class="t"><thead><tr><th>Produkt</th><th>Mått</th><th>Storlek</th><th><span class="sr">Länk</span></th></tr></thead><tbody id="sgRes">' + sgRows() + '</tbody></table></div><div class="acts"><button class="btn pri" data-act="sgSave">Spara i Djurpasset</button><a class="btn ghost" href="#butik/' + sg.species + '">Se det som passar</a></div></div><div class="panel stack"><h2 class="h3">Passformsgaranti</h2><p>Första storleksbytet är gratis. Du får en returetikett via mejl och vi skickar den nya storleken när returen skannas in hos ombudet.</p></div></div></div><div class="block tight"></div></div>';
  };


  /* ---------- GÖR DET PERSONLIGT ---------- */
  /* texten och formen sparas per husdjur, så att ett namn aldrig hamnar på fel bricka */
  var st = { tab: "bricka", form: {}, ci: 0, txt: {}, text2: "", style: "renassans", medium: "portratt-poster" };
  var STY = [["renassans", "Renässans"], ["akvarell", "Akvarell"], ["superhjalte", "Superhjälte"]];
  ACT.studioThis = function (el) { st.tab = el.dataset.tab; st.ci = +el.dataset.ci || 0; if (/^portratt-/.test(el.dataset.medium || "")) st.medium = el.dataset.medium; T.go("personligt"); };
  ACT.stSet = function (el) { var k = el.dataset.k, v = el.dataset.v; if (k === "shape") st.form[stPet().id] = v; else st[k] = v; if (k === "medium") st.ci = 0; render(); };
  ACT.stTab = function (el) { st.tab = el.dataset.v; st.ci = 0; st.flip = false; render(); };
  var STABS = [["bricka", "ID-bricka"], ["skal", "Namnskål"], ["portratt", "Porträtt"], ["paket", "Födelsedagspaket"]];
  function stTabs() { return '<div class="tabs st-tabs">' + STABS.map(function (t) { return '<button class="chip" data-act="stTab" data-v="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>"; }
  ACT.stCol = function (el) { st.ci = +el.dataset.i; render(); };
  ON.stText = function (el) {
    var k = el.dataset.k, box = $("#stPrev"); if (k === "text2") st.text2 = el.value; else st.txt[stKey()] = el.value;
    var live = $$("[data-live=" + k + "]", box); if (!live.length) { box.innerHTML = stPrev(); return; }
    var t = k === "text2" ? (st.text2.trim() || "070-000 00 00") : stVis();
    live.forEach(function (n) { n.textContent = t; if (st.tab === "bricka") n.setAttribute("font-size", k === "text" ? tagFs(t) : telFs(t)); });
    if (st.tab === "skal") { var g = live[0].closest("g"), f = skalFs(t); g.setAttribute("font-size", f); g.setAttribute("letter-spacing", f * .26); }
    if (st.tab === "bricka") { var b = $(".tag3d", box), want = k === "text2"; if (b && st.flip !== want) T.ACT.tagFlip(b); }
  };
  ACT.tagFlip = function (el) { st.flip = !st.flip; el.setAttribute("aria-pressed", st.flip); el.classList.add("flipping"); setTimeout(function () { el.classList.remove("flipping"); }, 950); };
  function stProd() { return stP(st.tab === "bricka" ? "id-bricka" : st.tab === "skal" ? "namnskal" : st.tab === "paket" ? "fodelsedagspaket" : st.medium); }
  function stP(id) { return prod(id) || T.exProd(id); }
  function stPet() { return cur(); }
  /* ett ben till hunden, en rund bricka till katten, tills kunden väljer själv */
  function formAv(c) { return st.form[c.id] || (c.species === "katt" ? "rund" : "ben"); }
  function stForm() { return formAv(stPet()); }
  function stKey(tab, c) { return (tab || st.tab) + "|" + (c || stPet()).id; }
  /* utan Djurpass är fältet tomt: exempeldjurets namn får aldrig graveras av misstag */
  function txtAv(tab, c) { var t = st.txt[stKey(tab, c)]; return t !== undefined ? t : c.ex || T.isEx() ? "" : T.kortNamn(c.name, tab === "skal" ? 12 : 10); }
  function stTxt() { return txtAv(st.tab, stPet()); }
  function stVis() { return (stTxt().trim() || (T.isEx() ? stPet().name : " ")).toUpperCase(); }
  var FORMN = { ben: "ben", rund: "rund", hjarta: "hjärta" };
  /* det som graveras på ett visst husdjurs bricka. Samma uppgifter i Personligt, Provrummet, varukorgen och butiken. */
  T.bricka = function (c) {
    var txt = txtAv("bricka", c).trim().toUpperCase(), tel = st.text2.trim(), fel = !txt ? "Skriv namnet som ska stå på brickan" : tel && (tel.replace(/\D/g, "").length < 7 || /[^+()\d\s\/-]/.test(tel)) ? "Kontrollera telefonnumret" : "";
    return { txt: txt, tel: tel, form: formAv(c), fel: fel, not: "Text: " + txt + (tel ? " · " + tel : "") + " · form: " + FORMN[formAv(c)] };
  };
  /* breda bokstäver får mindre stil, så att hela namnet ryms */
  var mc = null;
  function rymsI(t, px, ls, mx) { mc = mc || document.createElement("canvas").getContext("2d"); mc.font = "700 " + px + 'px "Instrument Sans",system-ui,sans-serif'; var b = mc.measureText(t).width + ls * t.length; return b > mx ? Math.floor(px * mx / b * 10) / 10 : px; }
  var TAGB = { ben: 172, rund: 158, hjarta: 150 };
  function telFs(t) { return rymsI(t, 19, 1.4, TAGB[stForm()]); }
  function skalFs(t) { return rymsI(t, 34, 9, 372); }
  /* ID-brickan: en bricka i metall som svävar, lutar sig mot pekaren och går att vända */
  var TAGM = [
    ["#F6F8F9", "#C9CED3", "#98A1A9", "#E6EAEC", "#B1B9C0", "#454C53", "rgba(255,255,255,.7)"],
    ["#FBEBB0", "#DDB84E", "#A57C24", "#F3D680", "#C29636", "#5E4410", "rgba(255,246,214,.75)"],
    ["#FBE0D4", "#DBA48F", "#B47763", "#F1C6B5", "#C88D78", "#6F3E30", "rgba(255,236,228,.75)"],
    ["#5B626C", "#2D3138", "#14171B", "#474E57", "#22262C", "#D5DADF", "rgba(0,0,0,.6)"]
  ];
  function tagFs(t) { t = String(t).trim(); var n = t.length; return rymsI(t, n <= 5 ? 31 : n <= 7 ? 26 : n <= 9 ? 21 : 18.5, 3.4, TAGB[stForm()]); }
  function tagShape(sp) {
    if (sp === "ben") return ['<path d="M96 134H204A31 31 0 1 1 234 173V179A31 31 0 1 1 204 218H96A31 31 0 1 1 66 179V173A31 31 0 1 1 96 134Z"/>', 149, 187];
    if (sp === "hjarta") return ['<path d="M150 262C56 200 40 140 74 106C104 78 140 96 150 122C160 96 196 78 226 106C260 140 244 200 150 262Z"/>', 142, 178];
    return ['<circle cx="150" cy="172" r="92"/>', 100, 180];
  }
  function tagFace(back, sp, m, txt) {
    var s = tagShape(sp), id = back ? "tgb" : "tgf", hy = s[1], ty = s[2];
    var body = back
      ? '<g font-family="var(--body)" text-anchor="middle"><text x="150" y="' + (ty - 22) + '" font-size="11.5" letter-spacing="2.2" font-weight="600" fill="' + m[5] + '" opacity=".7">HITTAD? RING</text><text x="150" y="' + (ty + 9.2) + '" font-size="' + telFs(txt) + '" font-weight="600" letter-spacing="1" fill="' + m[6] + '" data-live="text2">' + esc(txt) + '</text><text x="150" y="' + (ty + 8) + '" font-size="' + telFs(txt) + '" font-weight="600" letter-spacing="1" fill="' + m[5] + '" data-live="text2">' + esc(txt) + "</text></g>"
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
      var m = TAGM[st.ci] || TAGM[0], name = stVis();
      return '<button type="button" class="tag3d" data-act="tagFlip" aria-pressed="' + !!st.flip + '" aria-label="ID-bricka med texten ' + esc(name) + '. Vänd brickan för att se telefonnumret."><span class="tag3d-in"><span class="tface">' + tagFace(0, stForm(), m, name) + '</span><span class="tface tback">' + tagFace(1, stForm(), m, st.text2.trim() || "070-000 00 00") + '</span></span></button><i class="tag-sh"></i><span class="tag-hint">Tryck på brickan för att vända den</span>';
    }
    if (st.tab === "skal") {
      var b = T.exProd("sten-skal"), ink = st.ci ? "rgba(255,249,236,.66)" : "rgba(78,66,54,.7)", hi = st.ci ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.4)", t = stVis(), fz = skalFs(t);
      return '<img src="' + T.psrc(b, st.ci, 1) + '" alt="Namnskål i ' + esc(p.col[st.ci].n) + '"><svg class="bowl-txt" viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path id="bowlArc" d="M250 508 Q448 546 646 508" fill="none"/><g font-family="var(--body)" font-weight="600" font-size="' + fz + '" letter-spacing="' + fz * .26 + '" text-anchor="middle"><text fill="' + hi + '" dy="1"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text><text fill="' + ink + '"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text></g></svg><span class="ai-stamp">Förhandsvisning av namnet på skålen</span>';
    }
    if (st.tab === "paket") return '<img src="' + T.psrc(p, st.ci, 1) + '" alt="' + esc(p.n) + " i " + esc(p.col[st.ci].n) + '"><span class="ai-stamp">Innehållet väljs efter ' + esc(gen(c.name)) + " Djurpass</span>";
    if (st.tab === "portratt") { var sn = STY.filter(function (s) { return s[0] === st.style; })[0][1].toLowerCase(); return '<img src="' + T.psrc(p, 0, 1) + '" alt="' + esc(p.n) + ', exempelbild"><span class="ai-stamp">Exempelbild. Ditt porträtt görs i ' + sn + "</span>"; }
    return art(p, st.ci, c, { label: "Förhandsvisning av " + p.n }, { text: stVis(), text2: st.text2, shape: stForm(), style: st.style });
  }
  ACT.stAdd = function () {
    var p = stProd(), c = stPet(), ex = T.isEx(), n;
    function nej(id, t) { T.felVid($(id), t); }
    if (st.tab === "bricka") { var b = T.bricka(c); if (b.fel) return nej(b.txt ? "#stT2" : "#stT", b.fel); n = b.not; }
    else if (st.tab === "skal") { n = stTxt().trim(); if (!n) return nej("#stT", "Skriv namnet som ska stå på skålen"); n = "Text: " + n.toUpperCase(); }
    else if (st.tab === "portratt") n = STY.filter(function (s) { return s[0] === st.style; })[0][1] + (ex ? "" : " · " + c.name) + " · foto skickas efter köpet";
    else {
      if (ex) { toast("Skapa ett Djurpass först, så att godis och leksak passar", function () { T.go("djurpasset"); }, "Till Djurpasset"); return; }
      n = "För " + c.name + " · " + c.species + (c.weight ? ", " + sv(c.weight) + " kg" : "") + (c.allergy && c.allergy.length ? " · tål inte " + c.allergy.join(", ") : "");
    }
    T.addCart(p.id, st.ci, null, n);
  };
  ACT.stPa = function () { ACT.aiTry({ dataset: { id: "id-bricka", ci: st.ci } }); };
  V.personligt = function () {
    if (!T.has("personligt")) return '<div class="wrap">' + head("Gör det personligt", "Graverat och porträtt säljs inte just nu.", "Under tiden kan du göra Djurpasset personligt med eget foto och egen färg, eller hitta något som passar " + esc(cur().name) + " i butiken.") + '<div class="btnrow" style="padding-bottom:clamp(48px,8vw,96px)"><a class="btn" href="#butik">Till butiken</a><a class="btn ghost" href="#djurpasset">Öppna Djurpasset</a></div></div>';
    var p = stProd(), c = stPet(), ctrl, stPh = ' placeholder="Till exempel ' + esc(T.isEx() ? c.name : "Doris") + '" autocomplete="off"';
    if (st.tab === "bricka") ctrl = "<div><b style=\"font-size:13.5px\">Form</b>" + chips("stSet\" data-k=\"shape", [["ben", "Ben"], ["rund", "Rund"], ["hjarta", "Hjärta"]], stForm()) + '</div><div class="row"><label class="f" for="stT">Namn, högst 10 tecken<input class="field" id="stT" maxlength="10" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"' + stPh + '></label><label class="f" for="stT2">Telefon på baksidan<input class="field" id="stT2" maxlength="17" inputmode="tel" autocomplete="tel" data-on="stText" data-k="text2" value="' + esc(st.text2) + '" placeholder="070-000 00 00"></label></div>';
    else if (st.tab === "skal") ctrl = '<label class="f" for="stT">Namn på skålen, högst 12 tecken<input class="field" id="stT" maxlength="12" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"' + stPh + '></label>';
    else if (st.tab === "portratt") ctrl = "<div><b style=\"font-size:13.5px\">Stil</b>" + chips("stSet\" data-k=\"style", STY, st.style) + "</div><div><b style=\"font-size:13.5px\">Format</b>" + chips("stSet\" data-k=\"medium", [["portratt-poster", "Poster · " + kr(stP("portratt-poster").pr)], ["portratt-canvas", "Canvas · " + kr(stP("portratt-canvas").pr)], ["portratt-mugg", "Mugg · " + kr(stP("portratt-mugg").pr)]], st.medium) + '</div><ol class="rg-ol st-por"><li>Beställ. Välj stil och format här.</li><li>Svara på orderbekräftelsen med ett foto av ' + esc(T.isEx() ? "ditt husdjur" : c.name) + ', där hela ansiktet syns.</li><li>Du får tre förslag via mejl och väljer ett. Först då trycker vi.</li></ol><p class="note">Förslagen skapas av en bildmodell från ditt foto.</p>';
    else ctrl = '<ul class="ticks"><li>Godis utan ' + (c.allergy.length ? esc(c.allergy.join(" och ")) : "vanliga allergener om du anger dem i Djurpasset") + '.</li><li>Leksak i rätt storlek för ' + sv(c.weight) + ' kg.</li><li>Bandana och partyhatt.</li><li>En bild på ' + esc(c.name) + " i partyhatt att dela.</li></ul>";
    return '<div class="wrap">' + head("Gör det personligt", "Gör den till " + esc(gen(cur().name)) + ".", "Gravera, designa och se resultatet direkt. Allt tillverkas efter beställning inom EU.") + stTabs() +
      '<div class="two even st-two"><div class="stage ' + (st.tab === "bricka" ? 'st3d" data-tilt="16' : st.tab === "portratt" ? 'stphoto lift" data-tilt="4' : 'stphoto lift" data-tilt="4') + '" id="stPrev" style="--c:' + p.col[st.ci].hex + '">' + stPrev() + '</div><div class="panel stack"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap"><h2>' + esc(p.n) + '</h2><b class="price">' + kr(p.pr) + "</b></div><p>" + esc(p.d) + "</p>" + ctrl + (p.col.length > 1 ? "<div><b style=\"font-size:13.5px\">Färg: " + p.col[st.ci].n + "</b>" + dots("stCol", p, st.ci) + "</div>" : "") + '<div class="acts"><button class="btn pri" data-act="stAdd">Lägg i varukorgen</button>' + (st.tab === "bricka" && !T.live() && T.egetFoto && T.egetFoto() ? '<button type="button" class="btn ghost" data-act="stPa">Se den på ' + esc(cur().name) + "</button>" : "") + '</div><p class="note">Tillverkas inom 3 vardagar' + (st.tab === "portratt" ? " från att du har godkänt förslaget" : "") + '. Framme om 5–8 vardagar. Personliga produkter omfattas inte av ångerrätten, men vi gör om dem om något blivit fel.</p></div></div><div class="block tight"></div></div>';
  };

  /* ---------- PÅFYLLNING ---------- */
  /* Samma rader för visningsbutiken och för den riktiga butiken (skarp.js): storlek, intervall och hur länge påsen räcker. */
  var VAR = { 1: "varje vecka", 2: "varannan vecka", 4: "var fjärde vecka", 6: "var sjätte vecka", 8: "var åttonde vecka" }, fyW = {}, fyS = {}, VECK = [1, 2, 4, 6, 8];
  function fyV(w) { return [w, w === 1 ? "1 vecka" : w + " veckor"]; }
  function fyStl(p) { var l = p.sizes || []; return l.length < 2 ? l[0] || null : l.indexOf(fyS[p.id]) >= 0 ? fyS[p.id] : T.fit(p, T.who(p)).size || T.stdSize(p, 0); }
  function fyDagar(p) { return T.foderDagar ? T.foderDagar(p, T.who(p), fyStl(p) || "") : 0; }
  function fyVecka(p) { if (fyW[p.id]) return fyW[p.id]; var d = fyDagar(p); return d ? [8, 6, 4, 2].filter(function (w) { return w * 7 <= d; })[0] || 1 : 4; }
  function fyPris(p, sz) { var v = p.ext && sz && window.TS && TS.variant ? TS.variant(p, 0, sz, T.who(p)) : null; return v ? kr(v.pr) : T.pris(p); }
  function fySel(id, ch, attr, l, vald, txt) { return '<label class="note" for="' + id + '">' + txt + ' <select class="field" id="' + id + '" data-ch="' + ch + '" ' + attr + ' style="width:auto;min-height:40px;padding:6px 10px">' + l.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === vald ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select></label>"; }
  T.fyll = {
    varje: function (w) { return VAR[w] || "var " + w + ":e vecka"; }, vecka: fyVecka, stl: fyStl, pris: fyPris,
    val: function (p) { var l = p.sizes || []; return (l.length > 1 ? fySel("ss-" + p.id, "fyS", 'data-id="' + p.id + '"', l.map(function (s) { return [s, s]; }), fyStl(p), T.szLbl(p).charAt(0).toUpperCase() + T.szLbl(p).slice(1)) : "") + fySel("sw-" + p.id, "fyW", 'data-id="' + p.id + '"', VECK.map(fyV), fyVecka(p), "Intervall"); },
    byt: function (s, n) { return fySel("sn-" + n, "fyNy", 'data-n="' + n + '"', VECK.map(fyV), s.w, "Intervall"); },
    racker: function (p) { var d = fyDagar(p), w = T.who(p); return d ? '<p class="note">' + (p.sizes && p.sizes.length ? esc(fyStl(p)) : "Förpackningen") + " räcker ungefär " + d + (d === 1 ? " dag" : " dagar") + " till " + esc(w.name) + "." + (d < 7 ? " Välj hellre en större förpackning till påfyllning." : "") + "</p>" : ""; }
  };
  ON.fyW = function (el) { fyW[el.dataset.id] = +el.value; };
  ON.fyS = function (el) { var id = el.dataset.id; fyS[id] = el.value; delete fyW[id]; render(); var f = document.getElementById("ss-" + id); if (f) f.focus(); };
  /* nytt intervall räknas från förra leveransen, men aldrig bakåt i tiden */
  ON.fyNy = function (el) { var s = S.subs[+el.dataset.n], ny = +el.value, d = addDays(s.next, (ny - s.w) * 7), i = addDays(new Date(), 1); s.w = ny; s.next = d < i ? i : d; save(); render(); toast("Ändrat till " + T.fyll.varje(ny) + ". Nästa gång är " + dstr(s.next) + "."); var f = document.getElementById("sn-" + el.dataset.n); if (f) f.focus(); };
  function addDays(d, n) { var x = new Date(d); if (/^\d{4}-\d\d-\d\d$/.test(d)) { d = String(d).split("-"); x = new Date(+d[0], +d[1] - 1, +d[2]); } x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  ACT.subStart = function (el) { var id = el.dataset.id, p = prod(id), w = fyVecka(p); S.subs.push({ id: id, w: w, sz: fyStl(p), next: addDays(new Date(), w * 7), paused: false }); save(); render(); toast("Påfyllning startad. Första leveransen " + dstr(S.subs[S.subs.length - 1].next) + "."); };
  ACT.subSkip = function (el) { var s = S.subs[+el.dataset.n]; s.next = addDays(s.next, s.w * 7); save(); render(); toast("Leveransen är överhoppad"); };
  ACT.subPause = function (el) { var s = S.subs[+el.dataset.n]; s.paused = !s.paused; if (!s.paused && new Date(s.next) < new Date()) s.next = addDays(new Date(), 7); save(); render(); toast(s.paused ? "Pausad. Inget skickas förrän du startar igen." : "Påfyllningen är igång igen"); };
  ACT.subEnd = function (el) { var n = +el.dataset.n, s = S.subs.splice(n, 1)[0]; save(); render(); toast("Påfyllningen är avslutad", function () { S.subs.splice(n, 0, s); save(); render(); }); };
  /* Bara det som är till kundens egna djurslag visas först. */
  var pfAlla = false;
  function pfSp() { return S.pets.length ? S.pets.map(function (p) { return p.species; }) : [cur().species]; }
  T.pfList = function (l) { var sp = pfSp(), ut = pfAlla ? l : l.filter(function (p) { return p.a === "alla" || sp.indexOf(p.a) >= 0; }), varn = function (p) { return T.fit(p, T.who(p)).warn ? 1 : 0; }; return ut.map(function (p, i) { return [varn(p), i, p]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }); };
  T.pfMer = function (l) { return !pfAlla && T.pfList(l).length < l.length ? '<div class="acts pf-mer"><button type="button" class="btn ghost sm" data-act="pfAlla">Visa även till ' + (pfSp()[0] === "katt" ? "hund" : "katt") + "</button></div>" : ""; };
  ACT.pfAlla = function () { pfAlla = true; var y = scrollY; render(); scrollTo(0, y); };
  V.pafyllning = function () {
    var c = cur(), active = S.subs.map(function (s) { return s.id; }), alla = D.P.filter(function (p) { return p.sub && active.indexOf(p.id) < 0; }), list = T.pfList(alla);
    return '<div class="wrap">' + head("Påfyllning", "Det som tar slut kommer av sig självt.", "Bajspåsar, godis, tuggben och kattsand på det intervall du väljer. Ingen bindningstid.") +
      (!S.subs.length ? "" : '<section class="block tight"><div class="head"><div><span class="eyebrow">Dina påfyllningar</span><h2>Aktiva just nu.</h2></div></div>' + (S.subs.length ? '<div class="panel">' + S.subs.map(function (s, n) { var p = prod(s.id); if (!p) return ""; return '<div class="sub"><div class="th">' + T.thumb(p) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + [s.sz && s.sz !== "En storlek" ? esc(s.sz) : "", fyPris(p, s.sz), T.fyll.varje(s.w)].filter(Boolean).join(", ") + "</p><p>" + (s.paused ? '<span class="pill warn">Pausad</span>' : "Nästa leverans <b>" + dstr(s.next) + "</b>. Påminnelse " + dstr(addDays(s.next, -3)) + ".") + '</p></div><div class="acts">' + T.fyll.byt(s, n) + (s.paused ? "" : '<button class="btn sm ghost" data-act="subSkip" data-n="' + n + '">Hoppa över</button>') + '<button class="btn sm ghost" data-act="subPause" data-n="' + n + '">' + (s.paused ? "Starta igen" : "Pausa") + '</button><button class="btn sm ghost" data-act="subEnd" data-n="' + n + '">Avsluta</button></div></div>'; }).join("") + '<p class="note" style="padding-top:12px">Visningsversion: inga leveranser eller mejl skickas.</p></div>' : '<p class="lead">Välj något nedan för att se hur det fungerar.</p>') + "</section>") +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Går att fylla på</span><h2>Lägg till.</h2></div></div><div class="panel">' + (list.length ? list.map(function (p) { var f = T.fit(p, T.who(p)); return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + T.thumb(p) + "</a><div><b>" + esc(p.n) + '</b><p class="note">' + fyPris(p, fyStl(p)) + " per leverans</p>" + (f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : T.fyll.racker(p)) + '</div><div class="acts">' + T.fyll.val(p) + '<button class="btn sm pri" data-act="subStart" data-id="' + p.id + '">Starta</button></div></div>'; }).join("") : '<p class="note">' + (alla.length ? "Allt till " + esc(c.name) + " är redan igång." : "Allt som går att fylla på är redan igång.") + "</p>") + "</div>" + T.pfMer(alla) + "</section>" +
      '<div class="steps"><div><b>Välj intervall</b><span class="note">Från varje vecka till var åttonde.</span></div><div><b>Mejl tre dagar före</b><span class="note">Hoppa över eller ändra med ett klick i mejlet.</span></div><div><b>Pausa eller avsluta</b><span class="note">Ett klick här. Ingen uppsägningstid och inga frågor.</span></div></div>' + "</div>";
  };

  /* ---------- SÄSONG, START, PORTION, JOURNAL, OM, VILLKOR ---------- */
  var mon = new Date().getMonth();
  AFTER.sasong = function () { var r = $(".months"), b = r && $('[aria-pressed="true"]', r); if (b) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; };
  ACT.month = function (el) { mon = +el.dataset.v; render(); };
  V.sasong = function () { var now = new Date().getMonth(); return '<div class="wrap">' + head("Svensk säsongskalender", "Rätt sak i rätt månad.", "Fästingar i april, värme i juli, mörker i november och raketer på nyår. Här står vad som är klokt att tänka på.") + '<div class="months">' + D.MONTHS.map(function (m, i) { return '<button class="chip" data-act="month" data-v="' + i + '" aria-pressed="' + (i === mon) + '">' + m + (i === now ? " <small>nu</small>" : "") + "</button>"; }).join("") + '</div><div class="panel sa-p" style="margin-top:14px">' + T.seasonPanel(mon, true) + "</div>" + (T.promenadKort ? T.promenadKort() : "") + '<div class="block tight"></div></div>'; };

  var sp = { species: "hund", size: "M", home: "lägenhet", off: {} };
  var KIT = {
    hund: [["stig-sele", "Fördelar trycket bättre än ett halsband."], ["fjall-halsband", "Halsband för ID-brickan."], ["led-koppel", "Till de första korta turerna."], ["id-bricka", "Namn och telefon, om valpen smiter."], ["moln-badd", "Egen plats att sova på."], ["sten-skal", "Mat och vatten på samma plats varje dag."], ["hjort-tuggben", "Något annat än möblerna att tugga på."], ["knut-rep", "Dragkamp och apport."], ["lax-godis", "Små belöningar till träningen."], ["bajspasar", "Går åt fortare än du tror."]],
    katt: [["stubbe-klostrad", "Något att klösa på från dag ett."], ["bulle-badd", "En egen plats som känns trygg."], ["sten-skal", "En låg, bred skål är skönast för morrhåren."], ["klump-kattsand", "Samma sand som hos uppfödaren gör flytten lättare."], ["fjader-vippa", "Jaktlek varje kväll."], ["pling-halsband", "Välj alltid ett med säkerhetsspänne."], ["tonfisk-kattgodis", "För att bygga tillit."]]
  };
  ACT.spSet = function (el) { sp[el.dataset.k] = el.dataset.v; sp.off = {}; render(); };
  /* färgen och priset på den storlek som läggs i, och bara det som finns i lager */
  function spRad(p) { var r = { id: p.id, size: spSize(p), ci: 0 }; for (var i = 0; i < p.col.length; i++) { r.ci = i; if (T.buyable(r)) return r; } return null; }
  ON.spTog = function (el) { sp.off[el.value] = !el.checked; render(); };
  function spItems() { var k = KIT[sp.species].slice(); if (sp.species === "katt" && sp.home !== "lägenhet") k[0] = ["tall-klostrad", "Högt klösträd med plats att blicka ut från."]; if (sp.species === "katt" && sp.home === "lägenhet") k.push(["klatter-hylla", "Vägghyllor ger höjd utan att ta golvyta."]); if (sp.species === "hund" && sp.home !== "lägenhet") k.push(["syns-vast", "Syns på grusvägen i skymningen."]); return k.map(function (i) { var p = T.lik(i[0]); var o = (D.PX || D.P).filter(function (x) { return x.id === i[0]; })[0]; return p && (!o || p.kind === o.kind) && spRad(p) && [p.id, i[1]]; }).filter(function (i, n, l) { return i && l.map(function (q) { return q && q[0]; }).indexOf(i[0]) === n; }); }
  function spSize(p) { if (!p.sizes) return null; if (p.sz === "weight") return sp.size; var m = { S: "XS", M: "S", L: "M" }[sp.size]; return p.sizes.indexOf(m) >= 0 ? m : p.sizes[0]; }
  ACT.spAdd = function () { var n = 0; spItems().forEach(function (i) { if (!sp.off[i[0]]) { var r = spRad(prod(i[0])); if (r && T.addCart(r.id, r.ci, r.size, null, true) !== false) n++; } }); if (!n) { toast("Kryssa i minst en produkt"); return; } toast(n === 1 ? "En produkt ligger i varukorgen" : n + " produkter ligger i varukorgen", function () { ACT.cart(); }, "Visa varukorgen"); };
  V.start = function (arg) {
    if ((arg === "katt" || arg === "hund") && sp.arg !== arg) { sp.arg = arg; sp.vald = 1; sp.species = arg; sp.off = {}; }
    /* har kunden bara katt börjar sidan med kattungen */
    if (!sp.vald) { sp.vald = 1; if (S.pets.length && cur().species === "katt") sp.species = "katt"; }
    var items = spItems(), hund = sp.species === "hund", tot = items.reduce(function (a, i) { return a + (sp.off[i[0]] ? 0 : T.price(spRad(prod(i[0])))); }, 0);
    function ch(k, list) { return chips("spSet\" data-k=\"" + k, list, sp[k]); }
    if (!items.length) return '<div class="wrap">' + head(hund ? "Valpstart" : "Kattungestart", "Allt till första månaden.", "Startpaketet fylls på när varorna är i lager. Så länge hittar du allt i butiken.") + '<div class="ctas"><a class="btn pri" href="#butik/' + sp.species + '">Till butiken</a><a class="btn ghost" href="#journal/' + (hund ? "valp" : "kattunge") + '">Läs guiden om första veckan</a></div><div class="block tight"></div></div>';
    return '<div class="wrap">' + head(hund ? "Valpstart" : "Kattungestart", "Allt till första månaden.", "Svara på tre frågor. Vi sätter ihop det som behövs och hoppar över resten.") +
      '<div class="two"><div class="panel stack"><div><b style="font-size:13.5px">Vem flyttar in?</b>' + ch("species", [["hund", "Valp"], ["katt", "Kattunge"]]) + "</div>" + (hund ? "<div><b style=\"font-size:13.5px\">Hur stor blir hunden som vuxen?</b>" + ch("size", [["S", "Liten, under 10 kg"], ["M", "Mellan, 10–25 kg"], ["L", "Stor, över 25 kg"]]) + "</div>" : "") + "<div><b style=\"font-size:13.5px\">Hur bor ni?</b>" + ch("home", [["lägenhet", "Lägenhet"], ["hus", "Hus"], ["lantligt", "Lantligt"]]) + '</div><hr style="border:0;border-top:1px solid var(--line);width:100%">' +
      items.map(function (i) { var p = prod(i[0]), s = spSize(p); return '<label class="check" style="align-items:center"><input type="checkbox" value="' + p.id + '" data-ch="spTog"' + (sp.off[p.id] ? "" : " checked") + '><span style="flex:1"><b>' + esc(p.n) + (s && s !== "En storlek" ? " · " + s : "") + '</b><br><span class="note">' + i[1] + "</span></span><b>" + kr(T.price(spRad(p))) + "</b></label>"; }).join("") + "</div>" +
      '<div class="stack"><div class="panel stack"><span class="eyebrow">Ditt paket</span><p class="bignum">' + kr(tot) + '</p><p class="note">' + (tot >= T.FREE ? "Fri frakt ingår." : "Frakt " + kr(T.SHIP) + ".") + (hund ? " Selen är vald en storlek mindre än vuxenstorleken. Mät valpen när den har kommit hem. Passar inte selen är första storleksbytet gratis." : "") + '</p><button class="btn pri" data-act="spAdd">Lägg allt i varukorgen</button><a class="linkbtn" href="#journal">Läs guiden om första veckan</a></div></div></div><div class="block tight"></div></div>';
  };

  var JGO = { mata: ["storleksguiden", "Öppna Storleksguiden"], valp: ["start", "Bygg ett valppaket"], kattunge: ["start", "Bygg ett kattungepaket"], idmark: ["personligt", "Gör en ID-bricka"], klor: ["omsorg/paminnelser", "Slå på påminnelsen"], fasting: ["omsorg/paminnelser", "Slå på påminnelsen"], varme: ["sasong", "Se säsongskalendern"], resa: ["resekollen", "Räkna ut er resa"], nyar: ["sasong", "Se säsongskalendern"], klostrad: ["provrummet/rummet", "Prova klösträdet i ditt rum"], vinter: ["butik/hund/tacken", "Se täcken och jackor"], foder: ["omsorg/vikt", "Räkna ut dagsmängden"] };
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
    return '<div class="wrap jp"><article><p class="crumb"><a href="#journal">Journalen</a> / ' + esc(j.k) + '</p><header class="jp-h"><div><h1>' + esc(j.h) + '</h1><p class="lead">' + esc(j.p) + '</p></div>' + (T.rita ? '<span class="jp-i">' + T.rita(j.id) + "</span>" : "") + '</header><div class="jp-b">' + j.b.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" + (j.s ? '<div class="jp-s">' + j.s.map(function (x) { return '<section' + (/^(Ring|Tecken på värme)/.test(x[0]) ? ' class="vet"' : "") + "><h2>" + esc(x[0]) + "</h2><p>" + esc(x[1]) + "</p></section>"; }).join("") + "</div>" : "") + (j.c ? '<div id="jpC">' + gLista(j) + "</div>" : "") + (j.l ? '<p class="note">Källor: ' + j.l.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener">' + esc(x[0]) + "</a>"; }).join(", ") + ".</p>" : "") + '<div class="acts">' + (g ? '<a class="btn pri" href="#' + g[0] + '">' + g[1] + "</a>" : "") + '<a class="btn ghost" href="#nosa" data-act="nosaOpen">Fråga Nosa</a></div></article><section class="block tight"><div class="head"><div><h2>Läs mer.</h2></div><a class="btn ghost sm" href="#journal">Alla guider</a></div>' + T.journalCards(0, more) + "</section></div>";
  };
  /* Adressen finns inte, eller produkten har tagits bort. */
  V.saknas = function (what) {
    var c = T.cur(), l = D.P.filter(function (p) { return T.inShop(p.id) && !p.gift && !T.fit(p, c).no; }).slice(0, 4);
    return '<div class="wrap">' + head(what === "produkt" ? "Produkten är slut" : "Sidan finns inte", what === "produkt" ? "Den här har lämnat butiken." : "Här tappade vi spåret.", what === "produkt" ? "Produkten säljs inte längre. Här är några andra som passar " + esc(c.name) + "." : "Länken är gammal eller felskriven. Sök, eller börja om från butiken.", '<div class="acts"><button class="btn pri" data-act="search">Sök på Tufsa</button><a class="btn ghost" href="#butik">Hela butiken</a><a class="btn ghost" href="#hem">Till startsidan</a></div>') + '<div class="grid">' + l.map(T.card).join("") + '</div><div class="block tight"></div></div>';
  };
  function omFirma() { var f = window.TUFSA_FIRMA || {}, m = f.epost || "support@tufs.se"; return [esc(f.namn || "Tufsa AB") + (f.orgnr ? ", org.nr " + esc(f.orgnr) : ""), '<a href="mailto:' + esc(m) + '">' + esc(m) + "</a>", esc(f.adress || "")].filter(Boolean).join("<br>"); }
  V.om = function () {
    return '<div class="wrap">' + head("Om Tufsa", "Den personliga husdjurs­butiken.", "Vi säljer saker som ska sitta bra, se bra ut och hålla. Därför börjar vi med ditt husdjur och inte med en hylla full av produkter.").replace("page-head", "page-head om-hd") +
      '<div class="two even om-g"><div class="panel stack tint-sage"><h2>Så jobbar vi</h2><ul class="ticks"><li>Du ser produkten på ditt eget husdjur innan du köper.</li><li>Storleken räknas ut från mått, inte från gissningar.</li><li>Första storleksbytet är gratis.</li><li>Vi säger var varan skickas ifrån och när den kommer.</li>' + (T.has("pafyllning") ? "<li>Påfyllning avslutas med ett klick.</li>" : "<li>Inget skickas eller dras automatiskt. Du beställer själv varje gång.</li>") + '<li>Nosa svarar dygnet runt, och på ' + esc((window.TUFSA_FIRMA || {}).epost || "support@tufs.se") + ' får du svar inom ett dygn på vardagar.</li></ul></div><div class="panel stack tint-blush"><h2>Det här lovar vi inte</h2><ul class="ticks no"><li>Vi kallar inget veterinärgodkänt utan att kunna visa det.</li><li>Vi gör inga hälsopåståenden om godis och foder.</li><li>Vi låtsas inte att AI-bilder är fotografier.</li><li>Vi visar inga omdömen som inte kommer från verifierade köp.</li></ul></div></div>' +
      '<section class="om-s"><div class="two even om-g"><div class="panel stack tint-sky"><h2>Tillgänglighet</h2><p>Butiken ska gå att använda med tangentbord, skärmläsare och förstorad text. Färger har kontrast som går att läsa, bilder har textbeskrivningar och inget kräver att du drar med fingret. Hittar du något som inte fungerar vill vi veta det.</p><p><a href="#tillganglighet">Så arbetar vi med tillgänglighet</a></p></div><div class="panel stack tint-sun"><h2>Kontakt</h2><p>' + omFirma() + '</p><p>Snabbast svar får du av <a href="#nosa" data-act="nosaOpen">Nosa</a>, dygnet runt.</p>' + ((window.TUFSA_FIRMA || {}).exempel ? '<p class="note">Adressen är ett exempel' + (T.live() ? "" : " i visningsversionen") + ".</p>" : "") + '</div></div></section>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + "</section></div>";
  };
  V.villkor = function () {
    var s = [["Köp och betalning", "Priser anges i kronor inklusive moms. Du betalar med Swish, Klarna eller kort. Avtalet ingås när du får orderbekräftelsen."], ["Leverans", "Vi levererar bara till adresser i Sverige. Lagervaror skickas från lager inom EU och levereras inom " + T.LEVT + " vardagar. Personliga produkter tillverkas efter beställning och levereras inom 5–8 vardagar. Frakt kostar " + T.kr(T.SHIP) + " och är fri över " + T.kr(T.FREE) + "."], ["Ångerrätt och öppet köp", "Du har 14 dagars ångerrätt enligt lag och 30 dagars öppet köp hos oss. Personliga produkter som tillverkats efter dina anvisningar omfattas inte av ångerrätten. Öppnat godis och foder kan inte returneras av hygienskäl."], ["Passformsgaranti", "Första storleksbytet per produkt är kostnadsfritt. Varan ska vara oanvänd utomhus och fri från hår så långt det går."], ["Påfyllning", "Påfyllning har ingen bindningstid. Du pausar, hoppar över eller avslutar med ett klick under Mitt konto eller i påminnelsemejlet, som skickas tre dagar före varje leverans."], ["AI på Tufsa", "Bilderna på exempeldjuren i Provrummet är AI-genererade. På egna foton och i rummet visas ett montage. De visar utseende, inte exakt passform. Nosa är en AI-assistent och ingen veterinär. Nosa ger inga diagnoser eller doser, och när ett svar hämtas från webben visas källorna."], ["Integritet", "Foton du laddar upp används bara för dina förhandsvisningar och sparas i din egen webbläsare. De raderas om du inte har varit här på 30 dagar, eller när du själv tar bort dem. Samtal med Nosa sparas bara om du väljer det. Vi säljer inga personuppgifter. Du kan när som helst begära utdrag eller radering."], ["Produktsäkerhet", "Varje produktsida anger tillverkare, ansvarig aktör inom EU, artikelnummer och varningar. Upptäcker du en säkerhetsbrist: sluta använda produkten och mejla support@tufs.se."], ["Reklamation och tvist", "Du har tre års reklamationsrätt. Kan vi inte lösa en tvist följer vi Allmänna reklamationsnämndens rekommendation."]];
    return '<div class="wrap">' + head("Villkor", "Köp, retur och integritet.", "", '<p class="ex-note">Utkast i visningsversionen. Texterna ska granskas av jurist innan butiken öppnar.</p>') + '<div class="stack" style="max-width:760px">' + s.map(function (x) { return '<section class="panel stack"><h2 style="font-size:24px">' + x[0] + "</h2><p>" + x[1] + "</p></section>"; }).join("") + '</div><div class="block tight"></div></div>';
  };

})();
