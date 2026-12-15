/* Tufsa – verktygsvyer: Djurpasset, Provrummet, Rumsprovning, Storleksguiden, Djurguiden, Studion med flera. */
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
  function est(species, breed, w) { var b = (species === "katt" ? A.CATS : A.BREEDS)[breed] || (species === "katt" ? A.CATS.huskatt : A.BREEDS.blandras), f = Math.pow((w || b.w) / b.w, 1 / 3); return { chest: Math.round(b.ch * f), neck: Math.round(b.nk * f), back: Math.round(b.bk * f) }; }
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) { toast("Välj en bildfil"); return; }
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var m = 720 / Math.max(im.width, im.height), c = document.createElement("canvas"); m = Math.min(1, m); c.width = im.width * m; c.height = im.height * m; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", 0.8)); }; im.src = r.result; }; r.readAsDataURL(file);
  }
  function drag(el, box, st, done) {
    function place() { el.style.left = st.x * 100 + "%"; el.style.top = st.y * 100 + "%"; el.style.width = st.s * 100 + "%"; el.style.transform = "translate(-50%,-50%)"; }
    place(); var on = false;
    el.addEventListener("pointerdown", function (e) { on = true; el.setPointerCapture(e.pointerId); e.preventDefault(); });
    el.addEventListener("pointermove", function (e) { if (!on) return; var r = box.getBoundingClientRect(); st.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); st.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); place(); });
    el.addEventListener("pointerup", function () { on = false; if (done) done(); });
    return place;
  }

  /* ---------- SÖK och MENY ---------- */
  /* Sök: produkter, kategorier och sidor. Alla ord måste finnas med; tomt fält visar förslag. */
  var PAGES = [["djurpasset", "Djurpasset", "mått vikt allergi pass storlek mitt djur"], ["modell", "Min modell", "foto modell prova på mitt djur bild"], ["provrummet", "Provrummet", "prova kläder sele färg på djuret"], ["provahemma", "Prova hemma", "rum bild säng bädd klösträd plats mått kamera"], ["storleksguiden", "Storleksguiden", "storlek mäta måttband bröst hals rygg"], ["omsorg", "Omsorg", "vaktkort hundvakt kattvakt påminnelse kalender vaccin klor efterlysning borta försvunnen borttappad id register"], ["studion", "Studion", "gravyr id-bricka namnskål porträtt födelsedag present"], ["djurguiden", "AI-djurguiden", "fråga råd tips chatt"], ["kundservice", "Kundservice", "hjälp kontakt telefon chatt retur reklamation"], ["ordrar", "Ordrar och byten", "order spåra paket byta storlek retur"], ["pafyllning", "Påfyllning", "prenumeration godis bajspåsar kattsand automatiskt"], ["sasong", "Säsongskalendern", "säsong vinter sommar fästing nyår månad"], ["start", "Valpstart", "valp kattunge ny första"], ["presentkort", "Presentkort", "present gåva"], ["villkor", "Villkor", "köp leverans frakt ångerrätt integritet"]];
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
    var hit = D.P.filter(function (p) { return has(p.n + " " + p.t.join(" ") + " " + p.cat + " " + p.kind + " " + p.d + " " + p.m + " " + p.col.map(function (c) { return c.n + " " + (COLW[c.n] || ""); }).join(" ") + " " + (p.a === "alla" ? "hund katt" : p.a)); }).slice(0, 8);
    var pages = PAGES.filter(function (g) { return has(g[1] + " " + g[2]); }).slice(0, 3);
    var cats = D.CATS.filter(function (k) { return has(k.n + " " + k.id); }).slice(0, 2);
    var links = cats.map(function (k) { return '<a class="pick s-pg" href="#butik" data-act="shopCat" data-cat="' + k.id + '"><span><b>' + esc(k.n) + "</b><small>Kategori i butiken</small></span></a>"; }).concat(pages.map(function (g) { return '<a class="pick s-pg" href="#' + g[0] + '"><span><b>' + esc(g[1]) + "</b><small>Sida och verktyg</small></span></a>"; })).join("");
    $("#sres").innerHTML = (links ? links : "") + hit.map(function (p) { return '<a class="pick" href="#p-' + p.id + '" style="text-decoration:none"><span class="th">' + T.thumb(p) + "</span><span><b>" + esc(p.n) + "</b><small>" + esc(T.fit(p, T.who(p)).msg) + "</small></span><b>" + kr(p.pr) + "</b></a>"; }).join("") || '<p class="note">Inga träffar på "' + esc(el.value.trim()) + '". Prova ett annat ord eller <a href="#djurguiden">fråga Djurguiden</a>.</p>' + suggest();
  };
  ACT.menu = function () {
    var g = [["Handla", [["butik", "Butik", "Hela sortimentet"], ["sasong", "Säsong", "Rätt saker för månaden"], ["start", "Valpstart", "Paket för första månaden"], ["pafyllning", "Påfyllning", "Pausa när du vill"]]], ["Prova", [["modell", "Min modell", "Ditt djur som modell"], ["provrummet", "Provrummet", "Se det på ditt djur"], ["provahemma", "Prova hemma", "Din bild eller vårt exempelrum"], ["storleksguiden", "Storleksguiden", "Hitta rätt storlek"], ["studion", "Studion", "Gravyr och porträtt"]]], ["Mitt", [["konto", "Mitt konto", "Djur, bilder och ordrar"], ["djurpasset", "Djurpasset", "Mått och allergier"], ["omsorg", "Omsorg", "Vaktkort, påminnelser, efterlysning"], ["onskelista", "Önskelista", "Sparat och bevakat"], ["ordrar", "Ordrar och byten", "Spåra paket, byt storlek"]]], ["Hjälp", [["kundservice", "Kundservice", "Chatt, telefon och frågor"], ["djurguiden", "AI-djurguiden", "Fråga om produkter"], ["presentkort", "Presentkort", "Valfritt belopp"]]], ["Tufsa", [["om", "Om oss", "Så jobbar vi"], ["journal", "Journalen", "Korta guider"], ["villkor", "Villkor", "Köp, retur och integritet"]]]];
    modal('<h2>Meny</h2><div class="menu-grid">' + g.map(function (c) { return '<div><span class="eyebrow">' + c[0] + "</span>" + c[1].map(function (l) { return '<a href="#' + l[0] + '">' + l[1] + "<small>" + l[2] + "</small></a>"; }).join("") + "</div>"; }).join("") + "</div>");
    $("#menuBtn").setAttribute("aria-expanded", "true");
  };

  /* ---------- DJURPASSET ---------- */
  var dp = { d: null };
  function blank(sp) { return { id: "p" + Date.now(), species: sp || "hund", name: "", breed: sp === "katt" ? "huskatt" : "blandras", coat: "", born: "", weight: "", chest: "", neck: "", back: "", allergy: [], activity: "medel", home: "lägenhet" }; }
  ACT.petSel = function (el) { S.act = el.dataset.v; save(); dp.d = null; render(); };
  ACT.petNew = function () { dp.d = blank(); dp.step = dp.max = 1; render(); };
  ACT.petEdit = function () { dp.d = JSON.parse(JSON.stringify(cur())); dp.step = 1; dp.max = 3; render(); };
  ACT.petCancel = function () { dp.d = null; render(); };
  ACT.petDel = function () { var c = cur(), i = S.pets.indexOf(c); if (i < 0) return; S.pets.splice(i, 1); S.act = null; save(); dp.d = null; render(); toast(c.name + " togs bort", function () { S.pets.splice(i, 0, c); S.act = c.id; save(); render(); }); };
  function grab() { var d = dp.d, f = $("#petForm"); if (!f || !d) return; ["name", "breed", "born", "activity", "home"].forEach(function (k) { if (f.elements[k]) d[k] = f.elements[k].value; }); ["weight", "chest", "neck", "back"].forEach(function (k) { if (f.elements[k]) { if (k !== "weight" && String(d[k]) !== f.elements[k].value) d.typ = false; d[k] = f.elements[k].value; } }); if ($("input[name=al]", f)) d.allergy = $$("input[name=al]:checked", f).map(function (i) { return i.value; }); }
  ACT.petSpecies = function (el) { grab(); dp.d.species = el.dataset.v; dp.d.breed = el.dataset.v === "katt" ? "huskatt" : "blandras"; render(); };
  ACT.petCoat = function (el) { grab(); dp.d.coat = el.dataset.c; render(); };
  ACT.petTyp = function () { grab(); var d = dp.d, e = est(d.species, d.breed, num(d.weight)); if (!num(d.weight)) d.weight = (d.species === "katt" ? A.CATS : A.BREEDS)[d.breed].w; d.chest = e.chest; d.neck = e.neck; d.back = e.back; d.typ = true; render(); toast("Måtten är uppskattade från ras och vikt"); };
  ACT.petSave = function () {
    grab(); var d = dp.d; if (!d.name.trim()) { toast("Skriv djurets namn"); return; }
    var e = est(d.species, d.breed, num(d.weight)), b = (d.species === "katt" ? A.CATS : A.BREEDS)[d.breed];
    d.name = d.name.trim().slice(0, 20); d.weight = num(d.weight) || b.w; d.chest = num(d.chest) || e.chest; d.neck = num(d.neck) || e.neck; d.back = num(d.back) || e.back; d.ex = undefined; d.typ = undefined;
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
    var d = dp.d, b = (d.species === "katt" ? A.CATS : A.BREEDS)[d.breed], w = num(d.weight) || b.w, e = est(d.species, d.breed, w);
    return Object.assign({}, d, { name: d.name.trim() || "Ditt djur", weight: w, chest: num(d.chest) || e.chest, neck: num(d.neck) || e.neck, back: num(d.back) || e.back });
  }
  function petSizes() {
    var t = petTmp(), hund = t.species === "hund";
    var l = hund ? [["Selar och täcken", T.sizeOf("chest", t.chest)], ["Halsband", T.sizeOf("neck", t.neck)]] : [["Kattsele", T.sizeOf("catchest", t.chest)]];
    return l.map(function (s) { return '<span class="pill ' + (s[1] ? "ok" : "warn") + '">' + s[0] + ": " + (s[1] ? "storlek " + s[1] : "utanför tabellen") + "</span>"; }).join("");
  }
  var WZ = ["Vem är det?", "Mått", "Bra att veta"];
  ON.pfLive = function () { grab(); var c = $("#pfCard"), s = $("#pfSizes"); if (c) c.innerHTML = T.passCard(petTmp(), 9); if (s) s.innerHTML = petSizes(); };
  function wzGo(n) { dp.step = n; dp.max = Math.max(dp.max || 1, n); render(); var t = $("#wzT"); if (t) t.focus({ preventScroll: true }); var f = $("#petForm"); if (f && f.getBoundingClientRect().top < 70) f.scrollIntoView({ block: "start" }); }
  function wzFill() { var d = dp.d, b = (d.species === "katt" ? A.CATS : A.BREEDS)[d.breed]; if (!num(d.weight)) d.weight = b.w; var e = est(d.species, d.breed, num(d.weight)); if (!num(d.chest) && !num(d.neck) && !num(d.back)) { d.chest = e.chest; d.neck = e.neck; d.back = e.back; d.typ = true; } }
  ACT.wzStep = function (el) { grab(); var n = +el.dataset.n; if (n > 1 && !dp.d.name.trim()) { toast("Skriv djurets namn"); return; } if (n > dp.step) wzFill(); wzGo(n); };
  ACT.wzBack = function () { grab(); wzGo(dp.step - 1); };
  ACT.petNext = function () {
    grab(); var d = dp.d;
    if (!d.name.trim()) { toast("Skriv djurets namn"); if (dp.step !== 1) wzGo(1); var n = $("#pfN"); if (n) n.focus(); return; }
    if (dp.step < 3) { wzFill(); wzGo(dp.step + 1); return; }
    ACT.petSave();
  };
  function petForm() {
    var d = dp.d, cat = d.species === "katt", tab = cat ? A.CATS : A.BREEDS, isNew = S.pets.map(function (p) { return p.id; }).indexOf(d.id) < 0, st = dp.step || 1, max = isNew ? dp.max || 1 : 3, body;
    if (st === 1) body = '<div><b style="font-size:13.5px">Art</b>' + chips("petSpecies", [["hund", "Hund"], ["katt", "Katt"]], d.species) + '</div><div class="row"><label class="f" for="pfN">Namn<input class="field" id="pfN" name="name" maxlength="20" autocomplete="off" data-on="pfLive" value="' + esc(d.name) + '"></label><label class="f" for="pfB">' + (cat ? "Typ eller ras" : "Ras") + '<select class="field" id="pfB" name="breed" data-ch="pfLive">' + Object.keys(tab).map(function (k) { return '<option value="' + k + '"' + (k === d.breed ? " selected" : "") + ">" + tab[k].n + "</option>"; }).join("") + '</select></label></div><div><b style="font-size:13.5px">Pälsfärg</b><div class="swatches" style="margin-top:6px"><button type="button" class="chip" data-act="petCoat" data-c="" aria-pressed="' + !d.coat + '">Rasens</button>' + A.COATS.map(function (c) { return '<button type="button" class="dot" style="--c:' + c[1] + '" data-act="petCoat" data-c="' + c[1] + '" aria-pressed="' + (d.coat === c[1]) + '" aria-label="' + c[0] + '"></button>'; }).join("") + '</div></div><label class="f" for="pfD">Födelsedag eller adoptionsdag<input class="field" id="pfD" name="born" type="date" data-ch="pfLive" value="' + esc(d.born || "") + '"></label><p class="note">Dagen behövs inte, men med den kan vi räkna ut åldern och påminna om födelsedagen.</p>';
    else if (st === 2) body = (d.typ ? '<p class="pill warn">Måtten är uppskattade från ras och vikt. Ändra dem om du har måttband.</p>' : "") + '<label class="f" for="pfW">Vikt, kg<input class="field" id="pfW" name="weight" inputmode="decimal" data-on="pfLive" value="' + esc(d.weight) + '"></label><div class="row"><label class="f" for="pfH">Hals, cm<input class="field" id="pfH" name="neck" inputmode="decimal" data-on="pfLive" value="' + esc(d.neck) + '"></label><label class="f" for="pfC">Bröst, cm<input class="field" id="pfC" name="chest" inputmode="decimal" data-on="pfLive" value="' + esc(d.chest) + '"></label><label class="f" for="pfR">Rygg, cm<input class="field" id="pfR" name="back" inputmode="decimal" data-on="pfLive" value="' + esc(d.back) + '"></label></div><div class="acts" id="pfSizes">' + petSizes() + '</div><div class="acts"><button type="button" class="linkbtn" data-act="petTyp">Räkna om måtten från vikten</button><a class="linkbtn" href="#storleksguiden">Se var du mäter</a></div>';
    else body = '<fieldset style="border:0;padding:0;margin:0"><legend style="font-size:13.5px;font-weight:600;margin-bottom:6px">Tål inte</legend><div class="acts">' + ["kyckling", "nöt", "fisk", "spannmål"].map(function (a) { return '<label class="check"><input type="checkbox" name="al" value="' + a + '" data-ch="pfLive"' + (d.allergy.indexOf(a) >= 0 ? " checked" : "") + "> " + a + "</label>"; }).join("") + '</div></fieldset><p class="note">Vi varnar på produkter som innehåller det du kryssar i.</p><div class="row"><label class="f" for="pfA">Aktivitet<select class="field" id="pfA" name="activity">' + ["låg", "medel", "hög"].map(function (a) { return "<option" + (a === d.activity ? " selected" : "") + ">" + a + "</option>"; }).join("") + '</select></label><label class="f" for="pfHo">Boende<select class="field" id="pfHo" name="home">' + ["lägenhet", "hus", "lantligt"].map(function (a) { return "<option" + (a === d.home ? " selected" : "") + ">" + a + "</option>"; }).join("") + "</select></label></div>";
    var photo = '<div class="panel stack" style="background:var(--soft);border:0"><b>Foto, om du vill</b>' + (d.photo ? '<div class="acts"><span class="av" style="width:72px;height:72px"><img src="' + d.photo + '" alt="Uppladdat foto"></span><button type="button" class="btn sm ghost" data-act="petScan">Läs av foto med AI</button><button type="button" class="linkbtn" data-act="petPhotoDel">Ta bort fotot</button></div><p class="note">Fotot sparas i din webbläsare och raderas automatiskt efter 30 dagar. Avläsningen skickar bilden till en AI-modell och fyller i art, ras och pälsfärg som förslag.</p>' : '<label class="check"><input type="checkbox" id="petOk"> Jag samtycker till att fotot sparas i den här webbläsaren i 30 dagar.</label><input class="field" type="file" accept="image/*" data-ch="petPhoto" aria-label="Välj foto"><p class="note">Fotot blir profilbild och används i Provrummet. AI:n kan läsa av art, ras och pälsfärg åt dig.</p>') + "</div>";
    return '<form class="panel stack wz" id="petForm" data-act="petNext" novalidate><div class="wz-head"><h2>' + (isNew ? "Nytt Djurpass" : "Redigera " + esc(d.name)) + '</h2><ol class="wz-steps">' + WZ.map(function (t, i) { var n = i + 1; return '<li class="' + (n < st ? "done" : n === st ? "now" : "") + '"><button type="button" data-act="wzStep" data-n="' + n + '"' + (n === st ? ' aria-current="step"' : "") + (n > max && n !== st + 1 ? " disabled" : "") + "><i>" + n + "</i><span>" + t + "</span></button></li>"; }).join("") + '</ol></div><div class="two even"><div class="stack wz-body"><h3 id="wzT" tabindex="-1">' + WZ[st - 1] + "</h3>" + body + '</div><div class="stack wz-side"><div id="pfCard">' + T.passCard(petTmp(), 9) + '</div><p class="note pass-hint">Kortet fylls i medan du skriver. Vänd det för att se måtten.</p>' + (st === 1 ? photo : "") + '</div></div><div class="acts wz-nav">' + (st > 1 ? '<button type="button" class="btn ghost" data-act="wzBack">Tillbaka</button>' : "") + '<button class="btn pri">' + (st === 1 ? "Nästa: mått" : st === 2 ? "Nästa: bra att veta" : "Spara Djurpasset") + "</button>" + (!isNew && st < 3 ? '<button type="button" class="btn ghost" data-act="petSave">Spara nu</button>' : "") + '<button type="button" class="linkbtn" data-act="petCancel">Avbryt</button></div></form>';
  }
  function tips(c) {
    var t = [], b = T.bday(c);
    if (c.species === "hund") { t.push(c.weight > 20 ? "Y-sele fördelar trycket över bröstbenet och passar hundar som drar." : "Lätta hundar behöver smala band och små spännen. Välj XS eller S i halsband."); t.push(c.activity === "hög" ? "Hög aktivitet: en slickmatta eller ett tuggben ger vila mellan passen." : "Fem minuters nosarbete tröttar ut mer än en lång promenad."); if (c.weight < 8) t.push("Små hundar fryser fortare. Täcke under nollan är ingen lyx."); }
    else { t.push("Katter vill klösa högt och stadigt. Välj ett klösträd som är högre än katten är lång."); t.push(c.home === "lägenhet" ? "Innekatt: vägghyllor ger nya vägar utan att ta golvyta." : "Utekatt: halsband ska alltid ha säkerhetsspänne som löser ut."); }
    if (c.allergy && c.allergy.length) t.push("Allergi mot " + c.allergy.join(" och ") + ": vi varnar på produkter som innehåller det.");
    if (b) t.push(b.days === 0 ? c.name + " fyller " + b.age + " i dag." : c.name + " fyller " + b.age + " om " + b.days + " dagar.");
    return t;
  }
  /* Efter ett nytt Djurpass: fyra tydliga nästa steg i stället för en tom sida. */
  function nextSteps(c) {
    var hund = c.species === "hund", s = [
      ["#butik", "Se butiken i rätt storlek", "Varje produkt visar om den passar " + c.name + ".", "t0"],
      ["#modell", "Gör " + c.name + " till modell", "Ett foto, några punkter. Sedan bär " + c.name + " hela butiken.", "t1"],
      ["#omsorg", "Vaktkort och påminnelser", (hund ? "Hundvakt" : "Kattvakt") + ", klor, vaccin och ID-registret.", "t2"],
      ["#provahemma", "Prova hemma", "Se bädden eller " + (hund ? "skålen" : "klösträdet") + " i ditt eget rum.", "t3"]
    ];
    return '<section class="nx" aria-label="Nästa steg"><div class="nx-h"><span class="eyebrow">Klart</span><h2>' + esc(gen(c.name)) + ' Djurpass är sparat.</h2><p>Det här kan du göra nu.</p><button class="linkbtn" data-act="nxClose">Stäng</button></div><div class="nx-g">' +
      s.map(function (x) { return '<a class="nx-c ' + x[3] + '" href="' + x[0] + '"' + (x[0] === "#omsorg" ? ' data-act="omGo" data-t="vakt"' : "") + "><b>" + esc(x[1]) + "</b><span>" + esc(x[2]) + '</span><i aria-hidden="true">' + T.ARROW + "</i></a>"; }).join("") + "</div></section>";
  }
  ACT.nxClose = function () { dp.fresh = null; render(); };
  V.djurpasset = function () {
    if (dp.d) return '<div class="wrap">' + head("Djurpasset", "Ett pass. Allt blir rätt.", "") + petForm() + '<div class="block tight"></div></div>';
    var c = cur(), ex = T.isEx(), hund = c.species === "hund";
    var sz = hund ? [["Sele och täcke", T.sizeOf("chest", c.chest)], ["Halsband", T.sizeOf("neck", c.neck)], ["Väst efter vikt", T.sizeOf("weight", c.weight)]] : [["Kattsele", T.sizeOf("catchest", c.chest)], ["Halsband", T.sizeOf("catneck", c.neck) ? "En" : null]];
    var looks = S.looks.filter(function (l) { return l.pet === c.id && prod(l.pid); }), favs = S.fav.map(prod).filter(Boolean);
    return '<div class="wrap">' + head("Djurpasset", "Ett pass. Allt blir rätt.", "Mått, allergier och foto på ett ställe. Butiken visar rätt storlek, varnar för fel innehåll och ritar produkterna på ditt djur.") +
      '<div class="tabs">' + T.pets().map(function (p) { return '<button class="chip" data-act="petSel" data-v="' + p.id + '" aria-pressed="' + (p.id === c.id) + '">' + esc(p.name) + (p.ex ? " <small>exempel</small>" : "") + "</button>"; }).join("") + '<button class="chip" data-act="petNew">+ Lägg till djur</button></div>' +
      (dp.fresh === c.id ? nextSteps(c) : "") + (ex ? '<div class="ex-note" style="margin-bottom:16px"><span><b>' + esc(c.name) + " är ett exempeldjur.</b> Så här ser ett ifyllt Djurpass ut. Skapa ditt eget på en minut.</span><button class=\"btn sm pri\" data-act=\"petNew\">Skapa Djurpass</button></div>" : "") +
      '<div class="two"><div class="stack">' + T.passCard(c, 9) + '<p class="note pass-hint">Kortet går att vända. Baksidan visar måtten som väljer storlek åt dig.</p>' +
      '<div class="panel stack"><h3>' + esc(gen(c.name)) + ' storlekar</h3><div class="sizegrid">' + sz.map(function (s) { return "<div><b>" + (s[1] || "–") + "</b>" + s[0] + "</div>"; }).join("") + '</div><div class="acts">' + (ex ? "" : '<button class="btn sm ghost" data-act="petEdit">Redigera</button>') + '<a class="btn sm ghost" href="#storleksguiden">Mät om i Storleksguiden</a>' + (ex ? "" : '<button class="linkbtn" data-act="petDel">Ta bort Djurpasset</button>') + "</div></div>" + "</div>" +
      '<div class="stack">' + mmPanel(c) + (T.omsorgPanel ? T.omsorgPanel(c) : "") + '<div class="panel stack"><h3>Tips för ' + esc(c.name) + '</h3><ul class="ticks">' + tips(c).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul></div><div class="panel stack"><span class="eyebrow">Tufspoäng</span><p class="bignum">' + S.points + '</p><p class="note">1 poäng per 10 kronor. 500 poäng ger ett porträtt på köpet. Poängen sparas i visningsversionen bara i din webbläsare.</p></div>' + (T.growthPanel ? T.growthPanel(ex ? [] : [c]) : "") + '<a class="panel kjump" href="#konto"><span><b>Sparade bilder, provningar och önskelistan</b><small>' + (looks.length + favs.length ? looks.length + " provningar och " + favs.length + " produkter i önskelistan. " : "") + 'Allt finns samlat i Mitt konto.</small></span><span class="go">Öppna</span></a></div></div>' +
      '<div class="block tight"></div></div>';
  };

  function mmPanel(c) {
    var m = T.model(c), q = D.P.filter(function (p) { return p.wear && (p.a === c.species || p.a === "alla") && p.kind !== "koppel"; })[0];
    if (m && q) return '<a class="panel mm-pp" href="#modell"><span class="mm-pp-img">' + T.onModel(c, q, 0, { ar: 1.4, z: 1 }) + '</span><span class="stack"><span class="eyebrow">Min modell</span><b>' + (m.ex ? "Exempelfoto på " + esc(c.name) : "Fotot av " + esc(c.name) + " är sparat") + "</b><small>" + (m.ex ? "Byt till ett eget foto när du vill." : "Raderas " + new Date(m.at + 30 * 864e5).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }) + ".") + ' Hela butiken visas på fotot.</small><span class="go">Öppna garderoben</span></span></a>';
    return '<a class="panel mm-pp none" href="#modell"><span class="stack"><span class="eyebrow">Min modell</span><b>Gör ' + esc(c.name) + ' till modell</b><small>Ett foto och några punkter. Sedan visas varje plagg på ' + esc(c.name) + '.</small><span class="go">Lägg in ett foto</span></span></a>';
  }
  /* ---------- PROVRUMMET ---------- */
  var CATK = { sele: 1, halsband: 1, bandana: 1 };
  var SCENES = [["Studio", "", ""], ["Parken", "#DCEBD3", '<path d="M0 232q100-34 200-12t200-16v116H0z" fill="#A9CE8E"/><circle cx="334" cy="62" r="26" fill="#F6D469"/><path d="M52 232v-60" stroke="#6B4A2E" stroke-width="7"/><circle cx="52" cy="150" r="34" fill="#5E9A62"/>'], ["Snö", "#DDE8EF", '<path d="M0 240q110-22 210-8t190-12v100H0z" fill="#F7FAFC"/><g fill="#fff"><circle cx="60" cy="60" r="4"/><circle cx="140" cy="110" r="3"/><circle cx="320" cy="50" r="4"/><circle cx="360" cy="130" r="3"/><circle cx="230" cy="40" r="3"/></g>'], ["Hallen", "#EFE3D2", '<rect y="236" width="400" height="84" fill="#C9A77A"/><rect x="28" y="60" width="74" height="176" rx="4" fill="#E0CDB2"/><circle cx="92" cy="150" r="4" fill="#8A6B45"/><rect x="290" y="70" width="70" height="90" rx="6" fill="#F8F4EC" stroke="#B89B72" stroke-width="4"/>']];
  var fr = { pid: null, ci: 0, cmp: false, seed: 0, mode: null, photo: null, ov: { x: 0.5, y: 0.55, s: 0.7 } };
  function frPet() { return cur(); }
  function frList() { var c = frPet(); return D.P.filter(function (p) { return p.wear && p.kind !== "bricka" && (p.a === c.species || p.a === "alla") && (c.species === "hund" || CATK[p.kind]); }); }
  function quota() { return S.acct || S.mail ? 25 : 3; }
  function useTry() { if (S.tries >= quota()) return false; S.tries++; save(); return true; }
  ACT.tryThis = function (el) { fr.pid = el.dataset.id; fr.ci = 0; T.go("provrummet"); };
  ACT.frPick = function (el) { if (el.dataset.id === fr.pid) return; if (fr.mode !== "foto" && !useTry()) { render(); return; } fr.pid = el.dataset.id; fr.ci = 0; render(); if (el.closest(".mm-ward")) { var st = $(".fitroom"); if (st) st.scrollIntoView({ behavior: "smooth", block: "start" }); } };
  ACT.frCol = function (el) { fr.ci = +el.dataset.i; render(); };
  ACT.frCmp = function () { fr.cmp = !fr.cmp; render(); };
  ACT.frMode = function (el) { fr.mode = el.dataset.v; fr.auto = false; fr.cmp = false; render(); };
  ACT.frRegen = function () { if (!useTry()) { render(); return; } fr.seed = (fr.seed + 1) % SCENES.length; render(); toast("Ny förhandsvisning: " + SCENES[fr.seed][0].toLowerCase()); };
  ACT.frSave = function () { var c = frPet(); S.looks = S.looks.filter(function (l) { return !(l.pet === c.id && l.pid === fr.pid && l.ci === fr.ci); }); S.looks.unshift({ pet: c.id, pid: fr.pid, ci: fr.ci }); S.looks = S.looks.slice(0, 24); save(); toast("Sparad i " + gen(c.name) + " Djurpass"); };
  ACT.frShare = function () { var p = prod(fr.pid), t = frPet().name + " provar " + p.n + " i " + p.col[fr.ci].n + (fr.mode === "foto" ? ". Montage från Tufsa." : ". AI-genererad förhandsvisning från Tufsa.") + " tufsa.se"; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast("Delningstexten är kopierad"); }, function () { toast(t); }); else toast(t); };
  ACT.frAdd = function () { var p = prod(fr.pid), f = T.fit(p, frPet()); if (p.sizes && !f.size) { toast("Finns inte i " + gen(frPet().name) + " storlek. Välj storlek på produktsidan."); return; } T.addCart(p.id, fr.ci, f.size || null); };
  ACT.frMail = function (f) { S.mail = $("input", f).value; save(); render(); toast("Du har fått fler provningar"); };
  ON.frPhoto = function (el) { if (!$("#frOk").checked) { el.value = ""; toast("Kryssa i samtycket först"); return; } readPhoto(el.files[0], function (u) { fr.photo = u; render(); }); };
  ACT.frPhotoDel = function () { fr.photo = null; render(); };
  ON.frScale = function (el) { fr.ov.s = +el.value; var o = $("#frOv"); if (o) o.style.width = fr.ov.s * 100 + "%"; };
  V.provrummet = function () {
    var c = frPet(), list = frList(); if (!prod(fr.pid) || list.indexOf(prod(fr.pid)) < 0) { fr.pid = list[0].id; fr.ci = 0; }
    if (!fr.mode || fr.auto) { fr.mode = T.model(c) ? "foto" : "ritad"; fr.auto = true; }
    var p = prod(fr.pid), f = T.fit(p, c), sc = SCENES[fr.seed], left = quota() - S.tries, out = left <= 0, photo = fr.photo || c.photo;
    var o = { label: c.name + " med " + p.n + " i " + p.col[fr.ci].n, bg: sc[1], under: sc[2] };
    var stage, real = c.id === "ex-doris" && p.id === "nord-sele" && fr.mode !== "foto";
    if (fr.mode === "foto") stage = T.MMS.stage(c, p, fr.ci, fr.cmp);
    else if (real && fr.cmp) stage = '<div class="cmp">' + p.col.map(function (k, i) { return '<div class="stage real"><img src="' + T.IMG + "doris-" + T.DK[i] + '-900.webp" alt="Doris i ' + esc(p.n) + ", " + k.n + '"><span>' + k.n + "</span></div>"; }).join("") + '</div><p class="note">AI-genererade förhandsvisningar. Färger kan skilja något mot verkligheten.</p>';
    else if (real) stage = '<div class="stage real popin lift" data-tilt="3"><img src="' + T.IMG + "doris-" + T.DK[fr.ci] + '.webp" alt="' + esc(o.label) + '"><span class="ai-stamp">AI-genererad förhandsvisning</span><span class="wm">tufsa.se</span></div>';
    else if (fr.cmp) stage = '<div class="cmp">' + p.col.map(function (k, i) { return '<div class="stage">' + art(p, i, c, { bg: sc[1], under: sc[2], label: p.n + " i " + k.n }) + "<span>" + k.n + "</span></div>"; }).join("") + '</div><p class="note">AI-genererade förhandsvisningar. Färger kan skilja något mot verkligheten.</p>';
    else stage = '<div class="stage popin lift" data-tilt="3" style="--c:' + p.col[fr.ci].hex + '">' + art(p, fr.ci, c, o) + '<span class="ai-stamp">AI-genererad förhandsvisning</span><span class="wm">tufsa.se</span></div>';
    var gate = '<div class="panel stack" style="background:var(--sun);color:var(--on-sun);border:0"><h3>De fria provningarna är slut.</h3><p>Du har provat ' + S.tries + " gånger. Skapa ett konto, så får du fler. Det tar en halv minut och färgbyten räknas inte.</p>" + (S.acct || S.mail ? "<p><b>Visningsversion:</b> gränsen för inloggade är nådd.</p>" : '<div class="acts"><button class="btn pri" data-act="acctOpen">Skapa konto</button><button class="btn ghost" data-act="acctOpen">Logga in</button></div>') + "</div>";
    return '<div class="wrap">' + head("Provrummet", "Prova på " + esc(c.name) + ".", fr.mode === "foto" ? "Ett foto och några punkter, sedan bär " + esc(c.name) + " hela butiken. Storleken räknas fortfarande från Djurpasset." : "Välj plagg och färg. Bilden visar " + esc(c.name) + " med rätt ras, päls och storlek från Djurpasset.", T.exNote()) +
      '<div class="fitroom"><div class="stack"><div class="acts">' + chips("frMode", [["foto", "Min modell"], ["ritad", "Ritad förhandsvisning"]], fr.mode) + "</div>" + (fr.mode === "ritad" && !T.model(c) ? '<button class="mm-cta" data-act="frMode" data-v="foto"><b>Gör ' + esc(c.name) + ' till modell</b><span>Lägg in ett foto, så visas varje plagg på ' + esc(c.name) + " i stället för på en ritning.</span></button>" : "") + '<div class="frx" style="--c:' + p.col[fr.ci].hex + '"><i class="frx-disc" aria-hidden="true"></i>' + (fr.cmp || fr.mode === "foto" ? "" : T.STK) + stage + "</div>" + (out && fr.mode === "ritad" ? gate : "") +
      '<div class="panel stack fr-buy"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline"><h3>' + esc(p.n) + '</h3><b class="price" style="font-size:28px">' + kr(p.pr) + "</b></div>" + T.fitLine(p, c) + "<div><b style=\"font-size:13.5px\">Färg: " + p.col[fr.ci].n + "</b>" + dots("frCol", p, fr.ci) + '</div><div class="acts"><button class="btn pri" data-act="frAdd">Lägg i varukorgen' + (f.size && f.size !== "En storlek" ? " · " + f.size : "") + "</button>" + (fr.mode === "ritad" || T.model(c) ? '<button class="btn ghost" data-act="frCmp" aria-pressed="' + fr.cmp + '">' + (fr.cmp ? "Visa en färg" : "Jämför alla färger") + "</button>" : "") + (fr.mode === "ritad" ? '<button class="btn ghost" data-act="frRegen"' + (out ? " disabled" : "") + ">Generera om</button>" : "") + '</div><div class="acts"><button class="linkbtn" data-act="frSave">Spara i Djurpasset</button><button class="linkbtn" data-act="frShare">Kopiera delningstext</button><a class="linkbtn" href="#p-' + p.id + '">Till produktsidan</a></div></div></div>' +
      '<div class="stack"><div class="panel stack"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Välj plagg</h3>' + (fr.mode === "foto" ? '<span class="note">Fritt att prova</span>' : '<span class="note">' + Math.max(0, left) + " provningar kvar</span>") + '</div><div class="plist">' + list.map(function (q, i) { var cu = D.CUT[q.id] ? T.cut(q, 0) : ""; return '<button class="pick t' + (i % 5) + (cu ? " has-cu" : "") + '" data-act="frPick" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '"><span class="th">' + (cu ? '<img src="' + cu + '" alt="" loading="lazy">' : T.thumb(q)) + "</span><span><b>" + esc(q.n) + "</b><small>" + esc(T.fit(q, c).msg) + "</small></span><b>" + kr(q.pr) + "</b></button>"; }).join("") + '</div></div><div class="panel stack tint-sage"><h3>Så fungerar det</h3><ul class="ticks">' + (fr.mode === "foto" ? "<li>Plagget läggs på ditt foto i webbläsaren. Fotot lämnar inte enheten.</li><li>Passformen avgörs av måtten, inte av bilden.</li><li>Fotot raderas efter 30 dagar.</li></ul><p class=\"note\">Bilden är ett montage för att se färg och stil. Veck och exakt passform kan skilja mot verkligheten.</p>" : "<li>Bilden är en förhandsvisning och alltid märkt som AI-genererad.</li><li>Passformen avgörs av måtten, inte av bilden.</li><li>Uppladdade foton raderas efter 30 dagar.</li></ul><p class=\"note\">Visningsversion: förhandsvisningen ritas direkt i webbläsaren.</p>") + '</div></div></div></div>' + (fr.mode === "foto" ? T.MMS.wardrobe(c, list, p.id, fr.ci) : "") + '<div class="block tight"></div></div>';
  };
  AFTER.provrummet = function () { var o = $("#frOv"); if (o) drag(o, $("#frBox"), fr.ov); T.MMS.after(); };
  V.modell = function () { fr.mode = "foto"; fr.auto = false; fr.cmp = false; return V.provrummet(); };
  AFTER.modell = AFTER.provrummet;

  /* ---------- RUMSPROVNING ---------- */
  /* Rummet är ett foto: väggen är takhöjden, golvet börjar vid 80 %. Möblerna är frilagda produktfoton i centimeter. */
  var RBY = { klostrad: "h", "klostrad-liten": "h", hylla: "w", badd: "w", skal: "w" };
  var rm = { pid: "tall-klostrad", ci: 0, sz: null, x: 0.62, ceil: 240, pet: true, mode: "rum", photo: null, ov: { x: 0.5, y: 0.6, s: 0.4 } };
  function rmDim(p) { var k = Object.keys(p.dim); if (!p.dim[rm.sz]) rm.sz = k[0]; return p.dim[rm.sz]; }
  function rmGeo() {
    var p = prod(rm.pid), d = rmDim(p), cd = T.cutDim(p, rm.ci), byH = RBY[p.kind] === "h";
    return { p: p, d: d, byH: byH, w: byH ? d[1] * cd[0] / cd[1] : d[0], h: byH ? d[1] : d[0] * cd[1] / cd[0], lift: p.kind === "hylla" ? 55 : 0 };
  }
  function rmSide() { return rm.x > 0.56 ? -1 : 1; }
  function rmVars() { var el = $("#rmSvg"); if (!el) return; el.style.setProperty("--x", rm.x); el.style.setProperty("--side", rmSide()); el.classList.toggle("pl", rmSide() < 0); }
  ACT.roomThis = function (el) { rm.pid = el.dataset.id; rm.ci = +el.dataset.ci || 0; rm.sz = el.dataset.sz || null; rm.mode = "rum"; T.go("rumsprovning"); };
  ACT.rmPick = function (el) { rm.pid = el.dataset.id; rm.ci = 0; rm.sz = null; render(); };
  ACT.rmCol = function (el) { rm.ci = +el.dataset.i; render(); };
  ACT.rmSz = function (el) { rm.sz = el.dataset.v; render(); };
  ACT.rmMode = function (el) { if (el.dataset.v === "foto") { ACT.homeThis({ dataset: { id: rm.pid, ci: rm.ci, sz: rm.sz || "" } }); return; } rm.mode = "rum"; render(); };
  ACT.rmAdd = function () { var p = prod(rm.pid); T.addCart(p.id, rm.ci, Object.keys(p.dim).length > 1 ? rm.sz : null); };
  ON.rmCeil = function (el) { rm.ceil = +el.value; $("#rmSvg").outerHTML = roomSvg(); $("#rmRead").innerHTML = readout(); $("#rmCeilV").textContent = rm.ceil + " cm"; };
  ON.rmX = function (el) { rm.x = +el.value; rmVars(); };
  ON.rmPet = function (el) { rm.pet = el.checked; $("#rmSvg").outerHTML = roomSvg(); };
  ON.rmPhoto = function (el) { readPhoto(el.files[0], function (u) { rm.photo = u; render(); }); };
  ACT.rmPhotoDel = function () { rm.photo = null; render(); };
  ON.rmScale = function (el) { rm.ov.s = +el.value; var o = $("#rmOv"); if (o) o.style.width = rm.ov.s * 100 + "%"; };
  function roomSvg() {
    var g = rmGeo(), p = g.p, kh = 85 / rm.ceil, c = T.petFor(p.a === "hund" ? "hund" : "katt"), dog = c.species !== "katt";
    var pc = D.CUT[dog ? "pet-hund" : "pet-katt"], ph = (dog ? 23 : 18) * Math.pow(c.weight || (dog ? 20 : 4.5), 1 / 3), pw = ph * pc[0] / pc[1];
    var ticks = "", over = g.h + g.lift > rm.ceil;
    for (var t = 50; t < rm.ceil - 12; t += 50) ticks += '<i style="bottom:' + (15 + t * kh).toFixed(2) + '%"><b>' + t + "</b></i>";
    return '<div id="rmSvg" class="room diorama room3' + (rmSide() < 0 ? " pl" : "") + (over ? " over" : "") + '" role="img" aria-label="Rum med ' + esc(p.n) + " i skala, takhöjd " + rm.ceil + ' cm" style="--x:' + rm.x + ";--side:" + rmSide() + ";--kh:" + kh.toFixed(4) + ";--w:" + g.w.toFixed(1) + ";--h:" + g.h.toFixed(1) + ";--lift:" + g.lift + ";--pw:" + pw.toFixed(1) + '">' +
      '<div class="ly l1"><img class="rm-bg" src="' + T.IMG + 'room.webp" alt="" draggable="false"><div class="rm-rule" aria-hidden="true">' + ticks + "<span>" + rm.ceil + " cm i tak</span></div></div>" +
      '<div class="ly l3">' + (g.lift ? "" : '<i class="rm-sh"></i>') + '<img class="rm-f' + (g.lift ? " hung" : "") + '" src="' + T.cut(p, rm.ci) + '" alt="" draggable="false">' +
      '<span class="rm-dim ' + (g.byH ? "v" : "h") + '" aria-hidden="true"><b>' + (g.byH ? g.d[1] : g.d[0]) + " cm</b></span>" +
      (rm.pet ? '<i class="rm-sh pet"></i><img class="rm-pet' + (c.ex ? "" : " sil") + '" src="' + T.IMG + (dog ? "c-pet-hund" : "c-pet-katt") + '.webp" alt="" draggable="false">' : "") +
      (over ? '<span class="rm-over">Når över taket</span>' : "") + "</div></div>";
  }
  function readout() { var p = prod(rm.pid), d = rmDim(p), free = rm.ceil - d[1] - (p.kind === "hylla" ? 55 : 0); return "<b>" + esc(p.n) + "</b>: " + d[0] + " × " + d[1] + " × " + d[2] + " cm (bredd × höjd × djup). " + (free < 0 ? '<span class="pill warn">Får inte plats under taket</span>' : "Fri höjd till taket: " + free + " cm.") + " Golvyta: " + sv(d[0] * d[2] / 10000) + " m²."; }
  V.rumsprovning = function () {
    var list = D.P.filter(function (p) { return p.room && RBY[p.kind] && D.CUT[p.id]; }); if (!prod(rm.pid) || !prod(rm.pid).room) rm.pid = list[0].id;
    var p = prod(rm.pid), d = rmDim(p), szs = Object.keys(p.dim), c = T.petFor(p.a === "hund" ? "hund" : "katt");
    if (rm.ovFor !== p.id) { var cd = T.cutDim(p, 0); rm.ov.s = Math.min(0.5, 0.4 * cd[0] / cd[1]); rm.ovFor = p.id; }
    var stage = rm.mode === "rum" ? '<div class="stage dio-stage" data-tilt="4">' + roomSvg() + '<span class="ai-stamp">Förhandsvisning i skala<span class="wide-only">· dra möbeln i sidled</span></span></div><div class="row"><label class="f" for="rmX">Flytta möbeln<input id="rmX" type="range" min="0" max="1" step="0.01" value="' + rm.x + '" data-on="rmX"></label><label class="f" for="rmC">Takhöjd: <span id="rmCeilV">' + rm.ceil + ' cm</span><input id="rmC" type="range" min="210" max="320" step="5" value="' + rm.ceil + '" data-on="rmCeil"></label></div><label class="check"><input type="checkbox" data-ch="rmPet"' + (rm.pet ? " checked" : "") + "> Visa " + (c.ex ? esc(c.name) : "en silhuett i " + esc(gen(c.name)) + " storlek") + " bredvid, i ungefärlig skala</label>"
      : rm.photo ? '<div class="stage photo-stage" id="rmBox"><img src="' + rm.photo + '" alt="Ditt foto av rummet"><div class="ov" id="rmOv"><img src="' + T.cut(p, rm.ci) + '" alt="" draggable="false"></div><span class="ai-stamp">Förhandsvisning · dra möbeln på plats</span></div><label class="f" for="rmS">Storlek i bilden<input id="rmS" type="range" min="0.05" max="1.2" step="0.01" value="' + rm.ov.s + '" data-on="rmScale"></label><p class="note">Jämför mot något du vet måttet på, till exempel en dörr på 205 cm. I den färdiga tjänsten läser appen av skalan med mobilens kamera.</p><div><button class="linkbtn" data-act="rmPhotoDel">Byt foto</button></div>'
        : '<div class="panel stack"><h3>Ladda upp ett foto av rummet</h3><p>Fota rakt framifrån med golvet i bild. Fotot stannar i webbläsaren och sparas inte.</p><input class="field" type="file" accept="image/*" data-ch="rmPhoto" aria-label="Välj foto av rummet"></div>';
    return '<div class="wrap">' + head("Rumsprovning", "Får klösträdet plats?", "Se kattmöbler, bäddar och skålar i rätt skala innan du beställer. Ställ in takhöjden och flytta runt.") +
      '<div class="fitroom"><div class="stack"><div class="acts">' + chips("rmMode", [["rum", "Exempelrum"], ["foto", "Min egen bild"]], rm.mode) + "</div>" + stage + '<p class="panel" id="rmRead">' + readout() + "</p></div>" +
      '<div class="stack"><div class="panel stack"><h3>Välj möbel</h3><div class="plist">' + list.map(function (q) { return '<button class="pick" data-act="rmPick" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '"><span class="th">' + T.thumb(q) + "</span><span><b>" + esc(q.n) + "</b><small>" + (q.a === "katt" ? "Katt" : q.a === "hund" ? "Hund" : "Hund och katt") + "</small></span><b>" + kr(q.pr) + "</b></button>"; }).join("") + '</div></div><div class="panel stack"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h3>' + esc(p.n) + '</h3><b class="price" style="font-size:24px">' + kr(p.pr) + "</b></div>" + (p.col.length > 1 ? "<div><b style=\"font-size:13.5px\">Färg: " + p.col[rm.ci].n + "</b>" + dots("rmCol", p, rm.ci) + "</div>" : "") + (szs.length > 1 ? "<div><b style=\"font-size:13.5px\">Storlek</b>" + chips("rmSz", szs.map(function (s) { return [s, s + " · " + p.dim[s][0] + " cm"]; }), rm.sz) + "</div>" : "") + '<button class="btn pri" data-act="rmAdd">Lägg i varukorgen</button><a class="linkbtn" href="#p-' + p.id + '">Till produktsidan</a></div></div></div><div class="block tight"></div></div>';
  };
  AFTER.rumsprovning = function () {
    var o = $("#rmOv"); if (o) drag(o, $("#rmBox"), rm.ov);
    var stg = $(".dio-stage"); if (!stg) return;
    var on = false, off = 0;
    stg.addEventListener("pointerdown", function (e) { if (!e.target.closest || !e.target.closest(".rm-f")) return; var r = stg.getBoundingClientRect(); on = true; off = (e.clientX - r.left) / r.width - (0.17 + rm.x * 0.66); try { stg.setPointerCapture(e.pointerId); } catch (x) { } stg.classList.add("grabbing"); e.preventDefault(); });
    stg.addEventListener("pointermove", function (e) { if (!on) return; var r = stg.getBoundingClientRect(); rm.x = Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width - off - 0.17) / 0.66)); rmVars(); var s = $("#rmX"); if (s) s.value = rm.x; });
    ["pointerup", "pointercancel"].forEach(function (n) { stg.addEventListener(n, function () { on = false; stg.classList.remove("grabbing"); }); });
  };

  /* ---------- STORLEKSGUIDEN ---------- */
  var sg = null;
  function sgInit() { var c = cur(); sg = { species: c.species, breed: c.breed, w: c.weight, chest: c.chest, neck: c.neck, back: c.back, ok: !c.ex }; }
  function sgGrab() { ["w", "chest", "neck", "back"].forEach(function (k) { var e = $("#sg_" + k); if (e) sg[k] = num(e.value); }); var b = $("#sg_breed"); if (b) sg.breed = b.value; }
  ACT.sgSpecies = function (el) { sgGrab(); sg.species = el.dataset.v; sg.breed = sg.species === "katt" ? "huskatt" : "blandras"; sg.w = (sg.species === "katt" ? A.CATS : A.BREEDS)[sg.breed].w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); };
  ACT.sgEst = function () { sgGrab(); var t = (sg.species === "katt" ? A.CATS : A.BREEDS)[sg.breed]; if (!sg.w) sg.w = t.w; Object.assign(sg, est(sg.species, sg.breed, sg.w)); sg.ok = false; render(); toast("Uppskattning klar. Bekräfta med måttband."); };
  ON.sgLive = function (el) { var t = $("#ml_" + el.dataset.k); if (t) t.textContent = el.value.trim() || "–"; };
  ACT.sgOk = function () { sgGrab(); sg.ok = true; render(); };
  ACT.sgSave = function () {
    sgGrab(); var c = cur();
    if (c.ex || c.species !== sg.species) { var d = blank(sg.species); Object.assign(d, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back }); dp.d = d; T.go("djurpasset"); toast("Ge djuret ett namn, så sparas måtten"); return; }
    Object.assign(c, { breed: sg.breed, weight: sg.w, chest: sg.chest, neck: sg.neck, back: sg.back }); save(); render(); toast("Måtten är sparade i " + gen(c.name) + " Djurpass");
  };
  function sgRow(label, key, v, unit) {
    var t = D.SIZES[key], s = T.sizeOf(key, v), near = "";
    if (s) { var keys = Object.keys(t), i = keys.indexOf(s); if (i < keys.length - 1 && t[s][1] - v <= 2) near = "Nära gränsen till " + keys[i + 1] + ". Välj " + keys[i + 1] + " om djuret växer eller har tjock päls."; else if (i > 0 && v - t[s][0] <= 1) near = "Nära gränsen till " + keys[i - 1] + "."; }
    return "<tr><td>" + label + "</td><td>" + sv(v) + " " + unit + "</td><td><b>" + (s || "Utanför tabellen") + '</b></td><td class="note">' + (near || (s ? "Mitt i storleken." : "Hör av dig, så hjälper vi dig.")) + "</td></tr>";
  }
  V.storleksguiden = function () {
    if (!sg) sgInit(); var cat = sg.species === "katt", tab = cat ? A.CATS : A.BREEDS, e = est(sg.species, sg.breed, sg.w), c = cur();
    var M = cat ? { img: "m-katt", alt: "Grå katt i profil", neck: [410, 350, 22, 86, 22, 37, 17], chest: [600, 480, 24, 124, 2, 45, 72] } : { img: "m-hund", alt: "Gul labrador i profil", neck: [446, 376, 24, 96, 36, 36, 14], chest: [630, 494, 26, 160, 3, 47, 73], back: "M606 300 Q 850 286 1086 366", backAt: [55, 19] };
    function ring(a) { var e = 'cx="' + a[0] + '" cy="' + a[1] + '" rx="' + a[2] + '" ry="' + a[3] + '" transform="rotate(' + a[4] + " " + a[0] + " " + a[1] + ')"'; return "<ellipse class=\"h\" " + e + "/><ellipse class=\"d\" " + e + "/>"; }
    function mlab(k, name, v, at) { return '<span class="mlab" style="left:' + at[0] + "%;top:" + at[1] + '%"><b>' + name + '</b> <span id="ml_' + k + '">' + sv(v) + "</span> cm</span>"; }
    var measure = '<div class="stage mstage lift" data-tilt="3"><img src="assets/img/' + M.img + '.webp" srcset="assets/img/' + M.img + "-800.webp 800w, assets/img/" + M.img + '.webp 1536w" sizes="(max-width:900px) 100vw, 45vw" alt="' + M.alt + '. Streckade linjer visar var du mäter hals, bröst' + (cat ? "" : " och rygg") + '."><svg class="mlines" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + ring(M.neck) + ring(M.chest) + (M.back ? '<path class="h" d="' + M.back + '"/><path class="d" d="' + M.back + '"/>' : "") + "</svg>" + mlab("neck", "Hals", sg.neck, M.neck.slice(5)) + mlab("chest", "Bröst", sg.chest, M.chest.slice(5)) + (M.back ? mlab("back", "Rygg", sg.back, M.backAt) : "") + '<span class="ai-stamp">AI-genererad bild</span></div>';
    return '<div class="wrap">' + head("Storleksguiden", "Rätt storlek första gången.", "Vi uppskattar måtten från ras och vikt. Du bekräftar med måttband. Blir det ändå fel byter du storlek utan kostnad.") +
      '<div class="two"><div class="stack"><div class="panel stack"><span class="eyebrow">Steg 1 · Uppskatta</span><div>' + chips("sgSpecies", [["hund", "Hund"], ["katt", "Katt"]], sg.species) + '</div><div class="row"><label class="f" for="sg_breed">' + (cat ? "Typ eller ras" : "Ras") + '<select class="field" id="sg_breed">' + Object.keys(tab).map(function (k) { return '<option value="' + k + '"' + (k === sg.breed ? " selected" : "") + ">" + tab[k].n + "</option>"; }).join("") + '</select></label><label class="f" for="sg_w">Vikt, kg<input class="field" id="sg_w" inputmode="decimal" value="' + sv(sg.w) + '"></label></div><div><button class="btn ghost" data-act="sgEst">Uppskatta måtten</button></div><p class="note">Uppskattningen bygger på typmått för rasen, skalade efter vikten. I den färdiga tjänsten läser AI:n också av ett foto.</p></div>' +
      '<div class="panel stack"><span class="eyebrow">Steg 2 · Bekräfta med måttband</span><div class="row"><label class="f" for="sg_neck">Hals, cm<input class="field" id="sg_neck" inputmode="decimal" data-on="sgLive" data-k="neck" value="' + sv(sg.neck) + '"></label><label class="f" for="sg_chest">Bröst, cm<input class="field" id="sg_chest" inputmode="decimal" data-on="sgLive" data-k="chest" value="' + sv(sg.chest) + '"></label><label class="f" for="sg_back">Rygg, cm<input class="field" id="sg_back" inputmode="decimal" data-on="sgLive" data-k="back" value="' + sv(sg.back) + '"></label></div><ul class="ticks"><li>Hals: där halsbandet sitter. Två fingrar ska få plats.</li><li>Bröst: runt det bredaste stället, strax bakom frambenen.</li>' + (cat ? "" : "<li>Rygg: från manken till svansroten.</li>") + '</ul><div class="acts"><button class="btn pri" data-act="sgOk">Måtten stämmer</button><span class="note">Typmått för ' + esc(tab[sg.breed].n.toLowerCase()) + " på " + sv(sg.w) + " kg: hals " + e.neck + ", bröst " + e.chest + ", rygg " + e.back + " cm.</span></div></div></div>" +
      '<div class="stack sg-side">' + measure + '<div class="panel stack"><span class="eyebrow">Steg 3 · Resultat</span>' + (sg.ok ? '<span class="pill ok">Bekräftat med måttband</span>' : '<span class="pill warn">Uppskattning. Bekräfta måtten för säker passform.</span>') + '<div class="tscroll"><table class="t"><thead><tr><th>Produkt</th><th>Mått</th><th>Storlek</th><th></th></tr></thead><tbody>' + (cat ? sgRow("Kattsele", "catchest", sg.chest, "cm") + sgRow("Katthalsband", "catneck", sg.neck, "cm") : sgRow("Selar, täcken och jackor", "chest", sg.chest, "cm") + sgRow("Halsband och bandana", "neck", sg.neck, "cm") + sgRow("Efter vikt", "weight", sg.w, "kg")) + '</tbody></table></div><div class="acts"><button class="btn pri" data-act="sgSave">Spara i Djurpasset</button><a class="btn ghost" href="#butik">Se det som passar</a></div></div><div class="panel stack"><h3>Passformsgaranti</h3><p>Första storleksbytet är gratis. Du får en returetikett i mejlen och vi skickar den nya storleken när returen skannas in hos ombudet.</p></div></div></div><div class="block tight"></div></div>';
  };

  /* ---------- AI-DJURGUIDEN ---------- */
  var busy = false;
  var VET = /kräk|spy|diarr|\bhalt|hälta|andn|andas|flämt|förgift|choklad|druv|russin|xylitol|blod|kramp|svull|feber|\bslö\b|äter inte|dricker inte|\bdos|medicin|tablett|\bmg\b|\bsår|klåda|\bont\b|smärt|sjuk|skad|veterinär|avmask|vaccin|orm|geting/i;
  var VETMSG = "Det där ska en veterinär bedöma. Jag är en AI och kan inte bedöma symtom, ställa diagnos eller ge doser.\n\nKontakta din veterinär, en digital veterinärtjänst eller närmaste djursjukhus. Vid andningsproblem, kramper, misstänkt förgiftning eller kraftig blödning: åk in akut.\n\nJag hjälper gärna till med produkter, storlekar och aktivering.";
  var SUG = ["Vilken sele passar en hund som drar?", "Vad behöver valpen första veckan?", "Tips på aktivering en regnig dag", "Hur högt klösträd behöver min katt?"];
  var RULES = [[/drar|sele/i, "En Y-sele med fäste fram ger dig bättre styrning utan tryck mot halsen. [[nord-sele]] har fäste både fram och på ryggen. Ett koppel med expander tar upp ryck. [[jogg-koppel]]"], [/valp/i, "Första veckan räcker det med lugn, rutiner och några få saker: en mjuk sele, ett lätt koppel, en bädd som luktar hemma och något att tugga på. [[stig-sele]] [[led-koppel]] [[moln-badd]] [[hjort-tuggben]] Valpstart bygger hela paketet åt dig."], [/regn|blöt/i, "En regnjacka med öppen buk håller ryggen torr utan att hindra rörelsen. [[skur-regnjacka]] Inomhus funkar slickmatta eller nosarbete med godis i ett rep. [[slick-matta]] [[knut-rep]]"], [/vinter|kall|frys|snö/i, "Korthåriga och små hundar behöver täcke under nollan. [[rimfrost-tacke]] Tassvax skyddar mot salt och is. [[tassvax]] Glöm inte reflex när det är mörkt. [[syns-vast]]"], [/aktiver|uttråk|trött|ensam|leka/i, "Nosarbete tröttar ut mer än spring. Smörj en slickmatta, göm godis i ett rep eller kör fem minuters sök. [[slick-matta]] [[knut-rep]] [[studs-boll]]"], [/klös|katt/i, "Ett klösträd ska vara stadigt och högre än katten är lång när den sträcker sig. [[tall-klostrad]] passar de flesta vuxna katter. I en liten lägenhet tar vägghyllor ingen golvyta. [[klatter-hylla]] Prova båda i Rumsprovning."], [/storlek|mät|mått/i, "Mät bröstomfånget strax bakom frambenen och halsen där halsbandet sitter. Storleksguiden räknar ut storleken och sparar den i Djurpasset."], [/födelse|present|gåva/i, "En graverad bricka eller ett porträtt brukar bli uppskattat. [[id-bricka]] [[portratt-poster]] [[fodelsedagspaket]]"], [/mörk|reflex|syn/i, "Reflexväst på hunden och lampa i halsbandet gör er synliga på långt håll. [[syns-vast]] [[blink-lampa]]"]];
  function addMsg(r, t) { S.chat.push({ r: r, t: t }); if (S.chat.length > 40) S.chat = S.chat.slice(-40); save(); }
  function drawMsgs() {
    var box = $("#msgs"); if (!box) return; box.textContent = "";
    var hello = "Hej! Jag är Tufsas AI-guide. Jag är ingen människa och ingen veterinär. Fråga mig om produkter, storlekar och aktivering" + (T.isEx() ? "." : " för " + cur().name + ".");
    [{ r: "ai", t: hello }].concat(S.chat).forEach(function (m) {
      var d = document.createElement("div"); d.className = "msg " + (m.r === "me" ? "me" : m.r === "alert" ? "ai alert" : "ai");
      var ids = []; d.textContent = m.t.replace(/\[\[([a-z0-9-]+)\]\]/g, function (_, id) { if (prod(id) && ids.indexOf(id) < 0) ids.push(id); return ""; }).replace(/[ \t]+\n/g, "\n").replace(/ {2,}/g, " ").trim();
      if (ids.length) { var r = document.createElement("div"); r.className = "recs"; ids.forEach(function (id) { var p = prod(id), a = document.createElement("a"); a.href = "#p-" + id; var n = document.createElement("span"); n.textContent = p.n; var b = document.createElement("span"); b.textContent = kr(p.pr); a.appendChild(n); a.appendChild(b); r.appendChild(a); }); d.appendChild(r); }
      box.appendChild(d);
    });
    if (busy) { var w = document.createElement("div"); w.className = "msg ai"; w.textContent = "Skriver …"; box.appendChild(w); }
    box.scrollTop = box.scrollHeight;
  }
  function fallback(q) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(q)) return RULES[i][1]; return "Det kan jag inte svara säkert på här. Jag kan hjälpa till med selar, halsband, täcken, kattmöbler, aktivering och storlekar. Prova att beskriva vad du vill lösa, till exempel att hunden drar eller att katten klöser på soffan."; }
  async function ask(q) {
    q = q.trim().slice(0, 500); if (!q || busy) return;
    addMsg("me", q);
    if (VET.test(q)) { addMsg("alert", VETMSG); drawMsgs(); return; }
    busy = true; drawMsgs(); var out;
    try {
      var sample = window.claude && await claude.use("sample"); if (!sample) throw 0;
      var c = cur(), cat = D.P.map(function (p) { return p.id + " | " + p.n + " | " + p.a + " | " + kr(p.pr) + " | " + p.t.join(", ") + (p.ing ? " | innehåller " + p.ing.join(", ") : "") + (p.sizes ? " | storlekar " + p.sizes.join("/") : ""); }).join("\n");
      var prompt = "Du är Tufsas AI-djurguide i en svensk nätbutik för hund- och kattägare. Svara på svenska, varmt och kort (högst 120 ord), utan rubriker, listor eller emojier.\n\nREGLER:\n- Du är en AI och ingen veterinär. Ställ aldrig diagnos, ge aldrig doser och gör inga hälsopåståenden.\n- Vid minsta tecken på symtom eller sjukdom: hänvisa direkt till veterinär och rekommendera inga produkter.\n- Rekommendera bara produkter ur KATALOGEN och förklara kort varför de passar. Skriv produktens id inom dubbla hakparenteser efter rekommendationen, till exempel [[nord-sele]]. Högst tre produkter.\n- Rekommendera aldrig något som innehåller djurets allergener.\n- Hitta inte på produkter, priser eller fakta. Säg att du inte vet om du inte vet.\n- Verktyg du kan hänvisa till i text: Storleksguiden, Provrummet, Rumsprovning, Valpstart.\n\nDJURET: " + c.name + ", " + c.species + ", " + T.breedName(c) + ", " + T.age(c) + ", " + c.weight + " kg, bröst " + c.chest + " cm, hals " + c.neck + " cm, allergier: " + (c.allergy.join(", ") || "inga") + ", aktivitet " + c.activity + ", bor i " + c.home + ".\n\nKATALOG (id | namn | djur | pris | egenskaper):\n" + cat + "\n\nSAMTAL:\n" + S.chat.slice(-8).map(function (m) { return (m.r === "me" ? "Kund: " : "Guide: ") + m.t; }).join("\n") + "\nGuide:";
      var r = await sample(prompt, { cache: false }); out = (r && r.text || "").trim(); if (!out) throw 0;
    } catch (e) { out = fallback(q); }
    busy = false; addMsg("ai", out); drawMsgs();
  }
  ACT.chatSend = function (f) { var i = $("input", f), q = i.value; i.value = ""; ask(q); };
  ACT.chatSug = function (el) { ask(el.textContent); };
  ACT.chatClear = function () { S.chat.length = 0; save(); drawMsgs(); };
  ON.chatSave = function (el) { S.chatSave = el.checked; save(); toast(el.checked ? "Chatten sparas i den här webbläsaren" : "Chatten sparas inte"); };
  V.djurguiden = function () {
    return '<div class="wrap">' + head("AI-djurguiden", "Fråga innan du köper.", "Guiden känner till sortimentet och måtten i Djurpasset. Den rekommenderar bara produkter som finns i lager och förklarar varför.") +
      '<div class="two"><div class="panel chat"><div class="chat-top"><span class="pill ok">Du pratar med en AI</span><span class="note">Inte en veterinär. Kan ha fel.</span></div><div class="msgs" id="msgs" aria-live="polite"></div><div><div class="chips" style="padding:0 12px 10px">' + SUG.map(function (s) { return '<button class="chip" data-act="chatSug">' + s + "</button>"; }).join("") + '</div><form class="chat-in" data-act="chatSend"><input class="field" aria-label="Din fråga" placeholder="Skriv din fråga" maxlength="500" autocomplete="off"><button class="btn pri">Skicka</button></form></div></div>' +
      '<div class="stack"><div class="panel stack"><h3>Det här gör guiden</h3><ul class="ticks"><li>Föreslår produkter som passar ditt djurs storlek och allergier.</li><li>Förklarar storlekar, material och skötsel.</li><li>Ger idéer för aktivering och vardagsträning.</li></ul><h3>Det här gör den inte</h3><ul class="ticks no"><li>Ställer diagnos eller bedömer symtom.</li><li>Ger doser av läkemedel eller kosttillskott.</li><li>Ersätter din veterinär.</li></ul><p class="note">Vid kräkningar, hälta, andningsproblem eller misstänkt förgiftning: kontakta din veterinär, en digital veterinärtjänst eller närmaste djursjukhus.</p></div><a class="panel kjump" href="#kundservice"><span><b>Hellre prata med en människa?</b><small>Kundservice svarar i chatt och telefon, vardagar 8–20.</small></span><span class="go">Kundservice</span></a><div class="panel stack"><h3>Din chatt</h3><label class="check"><input type="checkbox" data-ch="chatSave"' + (S.chatSave ? " checked" : "") + '> Spara chatten i den här webbläsaren. Annars försvinner den när du stänger sidan.</label><div><button class="linkbtn" data-act="chatClear">Rensa chatten</button></div><p class="note">Frågan och uppgifterna i Djurpasset skickas till en AI-modell för att skapa svaret. Skriv inga personuppgifter.</p></div></div></div><div class="block tight"></div></div>';
  };
  AFTER.djurguiden = drawMsgs;

  /* ---------- STUDION ---------- */
  var st = { tab: "bricka", shape: "ben", ci: 0, text: null, text2: "", style: "renassans", medium: "portratt-poster" };
  var STY = [["renassans", "Renässans"], ["akvarell", "Akvarell"], ["superhjalte", "Superhjälte"]];
  ACT.studioThis = function (el) { st.tab = el.dataset.tab; st.ci = 0; T.go("studion"); };
  ACT.stTab = function (el) { st.tab = el.dataset.v; st.ci = 0; st.text = null; st.flip = false; render(); };
  ACT.stSet = function (el) { st[el.dataset.k] = el.dataset.v; if (el.dataset.k === "medium") st.ci = 0; render(); };
  ACT.stCol = function (el) { st.ci = +el.dataset.i; render(); };
  ON.stText = function (el) {
    var k = el.dataset.k, box = $("#stPrev"); st[k] = el.value;
    var live = $$("[data-live=" + k + "]", box); if (!live.length) { box.innerHTML = stPrev(); return; }
    var t = k === "text2" ? (st.text2 || "070-000 00 00") : (stTxt() || " ").toUpperCase();
    live.forEach(function (n) { n.textContent = t; if (st.tab === "bricka" && k === "text") n.setAttribute("font-size", tagFs(t)); });
    if (st.tab === "bricka") { var b = $(".tag3d", box), want = k === "text2"; if (b && st.flip !== want) T.ACT.tagFlip(b); }
  };
  ACT.tagFlip = function (el) { st.flip = !st.flip; el.setAttribute("aria-pressed", st.flip); el.classList.add("flipping"); setTimeout(function () { el.classList.remove("flipping"); }, 950); };
  function stProd() { return prod(st.tab === "bricka" ? "id-bricka" : st.tab === "skal" ? "namnskal" : st.tab === "paket" ? "fodelsedagspaket" : st.medium); }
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
      var b = prod("sten-skal"), ink = st.ci ? "rgba(255,249,236,.66)" : "rgba(78,66,54,.7)", hi = st.ci ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.4)", t = (stTxt() || " ").toUpperCase();
      return '<img src="' + T.psrc(b, st.ci, 1) + '" alt="Namnskål i ' + esc(p.col[st.ci].n) + '"><svg class="bowl-txt" viewBox="0 0 900 900" aria-hidden="true"><path id="bowlArc" d="M250 508 Q448 546 646 508" fill="none"/><g font-family="var(--body)" font-weight="600" font-size="34" letter-spacing="9" text-anchor="middle"><text fill="' + hi + '" dy="1"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text><text fill="' + ink + '"><textPath href="#bowlArc" startOffset="50%" data-live="text">' + esc(t) + '</textPath></text></g></svg><span class="ai-stamp">Förhandsvisning av namnet på skålen</span>';
    }
    if (st.tab === "paket") return '<img src="' + T.psrc(p, st.ci, 1) + '" alt="' + esc(p.n) + " i " + esc(p.col[st.ci].n) + '"><span class="ai-stamp">Innehållet väljs efter ' + esc(gen(c.name)) + " Djurpass</span>";
    return art(p, st.ci, c, { label: "Förhandsvisning av " + p.n }, { text: stTxt() || " ", text2: st.text2, shape: st.shape, style: st.style });
  }
  ACT.stAdd = function () { var p = stProd(), n = st.tab === "bricka" ? "Text: " + (stTxt() || "").toUpperCase() + (st.text2 ? " · " + st.text2 : "") : st.tab === "skal" ? "Text: " + stTxt() : st.tab === "portratt" ? STY.filter(function (s) { return s[0] === st.style; })[0][1] + " · " + cur().name : "För " + cur().name; T.addCart(p.id, st.ci, null, n); };
  V.studion = function () {
    var p = stProd(), c = stPet(), ctrl;
    if (st.tab === "bricka") ctrl = "<div><b style=\"font-size:13.5px\">Form</b>" + chips("stSet\" data-k=\"shape", [["ben", "Ben"], ["rund", "Rund"], ["hjarta", "Hjärta"]], st.shape) + '</div><div class="row"><label class="f" for="stT">Namn, högst 10 tecken<input class="field" id="stT" maxlength="10" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"></label><label class="f" for="stT2">Telefon på baksidan<input class="field" id="stT2" maxlength="14" inputmode="tel" data-on="stText" data-k="text2" value="' + esc(st.text2) + '" placeholder="070-000 00 00"></label></div>';
    else if (st.tab === "skal") ctrl = '<label class="f" for="stT">Namn på skålen, högst 12 tecken<input class="field" id="stT" maxlength="12" data-on="stText" data-k="text" value="' + esc(stTxt()) + '"></label>';
    else if (st.tab === "portratt") ctrl = "<div><b style=\"font-size:13.5px\">Stil</b>" + chips("stSet\" data-k=\"style", STY, st.style) + "</div><div><b style=\"font-size:13.5px\">Format</b>" + chips("stSet\" data-k=\"medium", [["portratt-poster", "Poster · " + kr(prod("portratt-poster").pr)], ["portratt-canvas", "Canvas · " + kr(prod("portratt-canvas").pr)], ["portratt-mugg", "Mugg · " + kr(prod("portratt-mugg").pr)]], st.medium) + '</div><p class="note">Porträttet skapas av en bildmodell från ditt foto av ' + esc(c.name) + ". Du får tre förslag och godkänner bilden innan vi trycker. Här visas en ritad skiss.</p>";
    else ctrl = '<ul class="ticks"><li>Godis utan ' + (c.allergy.length ? esc(c.allergy.join(" och ")) : "vanliga allergener om du anger dem i Djurpasset") + '.</li><li>Leksak i rätt storlek för ' + sv(c.weight) + ' kg.</li><li>Bandana och partyhatt.</li><li>En bild på ' + esc(c.name) + " i partyhatt att dela, märkt som AI-genererad.</li></ul>";
    return '<div class="wrap">' + head("Personliga studion", "Gör den till " + esc(gen(cur().name)) + ".", "Gravera, designa och se resultatet direkt. Allt tillverkas efter beställning inom EU.") +
      '<div class="tabs">' + [["bricka", "ID-bricka"], ["skal", "Namnskål"], ["portratt", "Porträtt"], ["paket", "Födelsedagspaket"]].map(function (t) { return '<button class="chip" data-act="stTab" data-v="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<div class="two even"><div class="stage ' + (st.tab === "bricka" ? 'st3d" data-tilt="16' : st.tab === "portratt" ? 'sun lift float" data-tilt="5' : 'stphoto lift" data-tilt="4') + '" id="stPrev" style="--c:' + p.col[st.ci].hex + '">' + stPrev() + '</div><div class="panel stack"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap"><h2>' + esc(p.n) + '</h2><b class="price">' + kr(p.pr) + "</b></div><p>" + esc(p.d) + "</p>" + ctrl + (p.col.length > 1 ? "<div><b style=\"font-size:13.5px\">Färg: " + p.col[st.ci].n + "</b>" + dots("stCol", p, st.ci) + "</div>" : "") + '<button class="btn pri" data-act="stAdd">Lägg i varukorgen</button><p class="note">Tillverkas inom 3 vardagar. Hemma om 5–8 vardagar. Personliga produkter omfattas inte av ångerrätten, men vi gör om dem om något blivit fel.</p></div></div><div class="block tight"></div></div>';
  };

  /* ---------- PÅFYLLNING ---------- */
  var subW = {};
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  ON.subW = function (el) { subW[el.dataset.id] = +el.value; };
  ACT.subStart = function (el) { var id = el.dataset.id, w = subW[id] || 4; S.subs.push({ id: id, w: w, next: addDays(new Date(), w * 7), paused: false }); save(); render(); toast("Påfyllning startad. Första leveransen " + dstr(S.subs[S.subs.length - 1].next) + "."); };
  ACT.subSkip = function (el) { var s = S.subs[+el.dataset.n]; s.next = addDays(s.next, s.w * 7); save(); render(); toast("Leveransen är överhoppad"); };
  ACT.subPause = function (el) { var s = S.subs[+el.dataset.n]; s.paused = !s.paused; if (!s.paused && new Date(s.next) < new Date()) s.next = addDays(new Date(), 7); save(); render(); toast(s.paused ? "Pausad. Inget skickas förrän du startar igen." : "Påfyllningen är igång igen"); };
  ACT.subEnd = function (el) { var n = +el.dataset.n, s = S.subs.splice(n, 1)[0]; save(); render(); toast("Påfyllningen är avslutad", function () { S.subs.splice(n, 0, s); save(); render(); }); };
  V.pafyllning = function () {
    var c = cur(), active = S.subs.map(function (s) { return s.id; }), list = D.P.filter(function (p) { return p.sub && active.indexOf(p.id) < 0; });
    return '<div class="wrap">' + head("Påfyllning", "Det som tar slut kommer av sig självt.", "Bajspåsar, godis, tuggben och kattsand på det intervall du väljer. Ingen bindningstid.") +
      '<div class="steps"><div><b>Välj intervall</b><span class="note">Varannan, var fjärde, var sjätte eller var åttonde vecka.</span></div><div><b>Mejl tre dagar före</b><span class="note">Hoppa över eller ändra med ett klick i mejlet.</span></div><div><b>Pausa eller avsluta</b><span class="note">Ett klick här. Ingen uppsägningstid och inga frågor.</span></div></div>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Dina påfyllningar</span><h2>' + (S.subs.length ? "Aktiva just nu." : "Inga aktiva än.") + "</h2></div></div>" + (S.subs.length ? '<div class="panel">' + S.subs.map(function (s, n) { var p = prod(s.id); return '<div class="sub"><div class="th">' + T.thumb(p) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + kr(p.pr) + " · var " + s.w + ":e vecka</p><p>" + (s.paused ? '<span class="pill warn">Pausad</span>' : "Nästa leverans <b>" + dstr(s.next) + "</b>. Påminnelse " + dstr(addDays(s.next, -3)) + ".") + '</p></div><div class="acts">' + (s.paused ? "" : '<button class="btn sm ghost" data-act="subSkip" data-n="' + n + '">Hoppa över</button>') + '<button class="btn sm ghost" data-act="subPause" data-n="' + n + '">' + (s.paused ? "Starta igen" : "Pausa") + '</button><button class="btn sm ghost" data-act="subEnd" data-n="' + n + '">Avsluta</button></div></div>'; }).join("") + '<p class="note" style="padding-top:12px">Visningsversion: inga leveranser eller mejl skickas.</p></div>' : '<p class="lead">Välj något nedan för att se hur det fungerar.</p>') + "</section>" +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Går att fylla på</span><h2>Lägg till.</h2></div></div><div class="panel">' + (list.length ? list.map(function (p) { var f = T.fit(p, T.who(p)); return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + T.thumb(p) + "</a><div><b>" + esc(p.n) + '</b><p class="note">' + kr(p.pr) + " per leverans</p>" + (f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : "") + '</div><div class="acts"><label class="note" for="sw-' + p.id + '">Intervall <select class="field" id="sw-' + p.id + '" data-ch="subW" data-id="' + p.id + '" style="width:auto;min-height:40px;padding:6px 10px">' + [2, 4, 6, 8].map(function (w) { return '<option value="' + w + '"' + (w === 4 ? " selected" : "") + ">" + w + " veckor</option>"; }).join("") + '</select></label><button class="btn sm pri" data-act="subStart" data-id="' + p.id + '">Starta</button></div></div>'; }).join("") : '<p class="note">Allt som går att fylla på är redan igång.</p>') + "</div></section></div>";
  };

  /* ---------- SÄSONG, START, PORTION, JOURNAL, OM, VILLKOR ---------- */
  var mon = new Date().getMonth();
  ACT.month = function (el) { mon = +el.dataset.v; render(); };
  V.sasong = function () { var now = new Date().getMonth(); return '<div class="wrap">' + head("Svensk säsongskalender", "Rätt sak i rätt månad.", "Fästingar i april, värme i juli, mörker i november och raketer på nyår. Här står vad som är klokt att tänka på.") + '<div class="months">' + D.MONTHS.map(function (m, i) { return '<button class="chip" data-act="month" data-v="' + i + '" aria-pressed="' + (i === mon) + '">' + m + (i === now ? " <small>nu</small>" : "") + "</button>"; }).join("") + '</div><div class="panel" style="margin-top:14px">' + T.seasonPanel(mon, true) + '</div><div class="block tight"></div></div>'; };

  var sp = { species: "hund", size: "M", home: "lägenhet", off: {} };
  var KIT = {
    hund: [["stig-sele", "Mjuk sele som inte trycker mot halsen."], ["fjall-halsband", "Halsband för ID-brickan."], ["led-koppel", "Lätt koppel för korta turer."], ["id-bricka", "Namn och telefon, om valpen smiter."], ["moln-badd", "Egen plats att sova på."], ["sten-skal", "Tung skål som står kvar."], ["hjort-tuggben", "Något annat än möblerna att tugga på."], ["knut-rep", "Dragkamp och apport."], ["lax-godis", "Små belöningar till träningen."], ["bajspasar", "Går åt fortare än du tror."]],
    katt: [["stubbe-klostrad", "Stadig plats att klösa på från dag ett."], ["bulle-badd", "Trång och varm bädd som känns trygg."], ["sten-skal", "Låg skål som inte trycker mot morrhåren."], ["klump-kattsand", "Samma sand som hos uppfödaren gör flytten lättare."], ["fjader-vippa", "Jaktlek varje kväll."], ["pling-halsband", "Säkerhetsspänne som löser ut."], ["tonfisk-kattgodis", "För att bygga tillit."]]
  };
  ACT.spSet = function (el) { sp[el.dataset.k] = el.dataset.v; sp.off = {}; render(); };
  ON.spTog = function (el) { sp.off[el.value] = !el.checked; render(); };
  function spItems() { var k = KIT[sp.species].slice(); if (sp.species === "katt" && sp.home !== "lägenhet") k[0] = ["tall-klostrad", "Högt klösträd med plats att blicka ut från."]; if (sp.species === "katt" && sp.home === "lägenhet") k.push(["klatter-hylla", "Vägghyllor ger höjd utan att ta golvyta."]); if (sp.species === "hund" && sp.home !== "lägenhet") k.push(["syns-vast", "Syns på grusvägen i skymningen."]); return k; }
  function spSize(p) { if (!p.sizes) return null; if (p.sz === "weight") return sp.size; var m = { S: "XS", M: "S", L: "M" }[sp.size]; return p.sizes.indexOf(m) >= 0 ? m : p.sizes[0]; }
  ACT.spAdd = function () { var n = 0; spItems().forEach(function (i) { if (!sp.off[i[0]]) { var p = prod(i[0]); T.addCart(p.id, 0, spSize(p), null, true); n++; } }); toast(n + " produkter ligger i varukorgen"); };
  V.start = function () {
    var items = spItems(), hund = sp.species === "hund", tot = items.reduce(function (a, i) { return a + (sp.off[i[0]] ? 0 : prod(i[0]).pr); }, 0);
    function ch(k, list) { return chips("spSet\" data-k=\"" + k, list, sp[k]); }
    return '<div class="wrap">' + head(hund ? "Valpstart" : "Kattungestart", "Allt till första månaden.", "Svara på tre frågor. Vi sätter ihop det som behövs och hoppar över resten.") +
      '<div class="two"><div class="panel stack"><div><b style="font-size:13.5px">Vem flyttar in?</b>' + ch("species", [["hund", "Valp"], ["katt", "Kattunge"]]) + "</div>" + (hund ? "<div><b style=\"font-size:13.5px\">Hur stor blir hunden som vuxen?</b>" + ch("size", [["S", "Liten, under 10 kg"], ["M", "Mellan, 10–25 kg"], ["L", "Stor, över 25 kg"]]) + "</div>" : "") + "<div><b style=\"font-size:13.5px\">Hur bor ni?</b>" + ch("home", [["lägenhet", "Lägenhet"], ["hus", "Hus"], ["lantligt", "Lantligt"]]) + '</div><hr style="border:0;border-top:1px solid var(--line);width:100%">' +
      items.map(function (i) { var p = prod(i[0]), s = spSize(p); return '<label class="check" style="align-items:center"><input type="checkbox" value="' + p.id + '" data-ch="spTog"' + (sp.off[p.id] ? "" : " checked") + '><span style="flex:1"><b>' + esc(p.n) + (s && s !== "En storlek" ? " · " + s : "") + '</b><br><span class="note">' + i[1] + "</span></span><b>" + kr(p.pr) + "</b></label>"; }).join("") + "</div>" +
      '<div class="stack"><div class="panel stack"><span class="eyebrow">Ditt paket</span><p class="bignum">' + kr(tot) + '</p><p class="note">' + (tot >= 499 ? "Fri frakt ingår." : "Frakt 49 kr.") + (hund ? " Selen är vald en storlek mindre än vuxenstorleken. Första storleksbytet är gratis när valpen växer." : "") + '</p><button class="btn pri" data-act="spAdd">Lägg allt i varukorgen</button><a class="linkbtn" href="#journal">Läs guiden om första veckan</a></div></div></div><div class="block tight"></div></div>';
  };

  V.journal = function () { return '<div class="wrap">' + head("Journalen", "Korta guider som gör skillnad.", "Skrivna för att kunna läsas på fem minuter och användas samma dag.") + T.journalCards() + '<div class="block tight"></div></div>'; };
  V.om = function () {
    return '<div class="wrap">' + head("Om Tufsa", "Den personliga djurbutiken.", "Vi säljer saker som ska sitta bra, se bra ut och hålla. Därför börjar vi med ditt djur och inte med en hylla full av produkter.") +
      '<div class="two even"><div class="panel stack"><h2>Så jobbar vi</h2><ul class="ticks"><li>Du ser produkten på ditt eget djur innan du köper.</li><li>Storleken räknas ut från mått, inte från gissningar.</li><li>Första storleksbytet är gratis.</li><li>Vi säger var varan skickas ifrån och när den kommer.</li><li>Påfyllning avslutas med ett klick.</li><li>Support på svenska, vardagar 9–17.</li></ul></div><div class="panel stack"><h2>Det här lovar vi inte</h2><ul class="ticks no"><li>Vi kallar inget veterinärgodkänt utan att kunna visa det.</li><li>Vi gör inga hälsopåståenden om godis och foder.</li><li>Vi låtsas inte att AI-bilder är fotografier.</li><li>Vi visar inga omdömen som inte kommer från verifierade köp.</li></ul></div></div>' +
      '<section class="block tight"><div class="two even"><div class="panel stack"><h2>Tillgänglighet</h2><p>Butiken ska gå att använda med tangentbord, skärmläsare och förstorad text. Färger har kontrast som går att läsa, bilder har textbeskrivningar och inget kräver att du drar med fingret. Hittar du något som inte fungerar vill vi veta det.</p></div><div class="panel stack"><h2>Kontakt</h2><p>Tufsa AB (under bildande)<br>hej@tufsa.example<br>Exempelgatan 1, 111 11 Stockholm</p><p class="note">Uppgifterna är exempel i visningsversionen.</p></div></div></section>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + "</section></div>";
  };
  V.villkor = function () {
    var s = [["Köp och betalning", "Priser anges i kronor inklusive moms. Du betalar med Swish, Klarna eller kort. Avtalet ingås när du får orderbekräftelsen."], ["Leverans", "Lagervaror skickas från lager inom EU och levereras inom 2–4 vardagar. Personliga produkter tillverkas efter beställning och levereras inom 5–8 vardagar. Frakt kostar 49 kr och är fri över 499 kr."], ["Ångerrätt och öppet köp", "Du har 14 dagars ångerrätt enligt lag och 30 dagars öppet köp hos oss. Personliga produkter som tillverkats efter dina anvisningar omfattas inte av ångerrätten. Öppnat godis och foder kan inte returneras av hygienskäl."], ["Passformsgaranti", "Första storleksbytet per produkt är kostnadsfritt. Varan ska vara oanvänd utomhus och fri från hår så långt det går."], ["Påfyllning", "Påfyllning har ingen bindningstid. Du pausar, hoppar över eller avslutar med ett klick i Mina sidor eller i påminnelsemejlet, som skickas tre dagar före varje leverans."], ["AI på Tufsa", "Förhandsvisningar i Provrummet, Rumsprovning och Studion är AI-genererade och märkta som det. De visar utseende, inte exakt passform. AI-djurguiden är ett automatiskt system och ingen veterinär. Den ger inga diagnoser eller doser."], ["Integritet", "Foton du laddar upp används bara för dina förhandsvisningar och raderas efter 30 dagar. Chattar sparas bara om du väljer det. Vi säljer inga personuppgifter. Du kan när som helst begära utdrag eller radering."], ["Produktsäkerhet", "Varje produktsida anger tillverkare, ansvarig aktör inom EU, artikelnummer och varningar. Upptäcker du en säkerhetsbrist: sluta använda produkten och kontakta oss."], ["Reklamation och tvist", "Du har tre års reklamationsrätt. Kan vi inte lösa en tvist följer vi Allmänna reklamationsnämndens rekommendation."]];
    return '<div class="wrap">' + head("Villkor", "Köp, retur och integritet.", "", '<p class="ex-note">Utkast i visningsversionen. Texterna ska granskas av jurist innan butiken öppnar.</p>') + '<div class="stack" style="max-width:760px">' + s.map(function (x) { return '<section class="panel stack"><h2 style="font-size:24px">' + x[0] + "</h2><p>" + x[1] + "</p></section>"; }).join("") + '</div><div class="block tight"></div></div>';
  };

})();
