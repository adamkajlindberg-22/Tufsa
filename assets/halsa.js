/* Tufsa – Vikt och mat, och vaktkortet som länk.
   Viktdagboken sparas på husdjurets pass (pet.vikt = [{ d: "2026-01-31", kg: 14.2 }]). Den senaste vikten blir passets vikt.
   Matguiden räknar energibehovet som veterinärer brukar göra: 70 × kg^0,75, gånger en faktor för ålder, kastrering och aktivitet.
   Vaktlänken bär uppgifterna i själva länken, efter #, så att de aldrig skickas till någon server. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, ON = T.ON, V = T.V, A = T.A, om = T.om, toast = T.toast, gen = T.gen;
  var MON = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"], TMP = {}, MT = {}, DAG = 864e5;
  function num(v) { return parseFloat(String(v == null ? "" : v).replace(",", ".")) || 0; }
  function sv(n, d) { return Number(n).toLocaleString("sv-SE", { maximumFractionDigits: d == null ? 1 : d }); }
  function dt(s) { var d = om.parse(s); return d ? d.getDate() + " " + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "") : ""; }
  function idag() { return om.iso(om.today()); }

  /* ---------- dagboken ---------- */
  function logg(pet) {
    if (pet.ex) {
      if (!TMP[pet.id]) { var t = om.today(), w = pet.weight, f = pet.species === "katt" ? [0.96, 0.98, 1.02, 1.03, 1.01, 1] : [0.97, 0.99, 1.02, 1.04, 1.02, 1]; TMP[pet.id] = f.map(function (k, i) { var d = new Date(t); d.setDate(d.getDate() - (5 - i) * 56); return { d: om.iso(d), kg: Math.round(w * k * 10) / 10 }; }); }
      return TMP[pet.id];
    }
    if (!Array.isArray(pet.vikt)) pet.vikt = [];
    return pet.vikt;
  }
  function spar(pet, kg, dag) {
    kg = Math.round(num(kg) * 100) / 100; if (!(kg > 0)) return;
    var l = logg(pet), d = dag || idag(), h = l.filter(function (x) { return x.d === d; })[0];
    if (!dag && l.length && l[l.length - 1].kg === kg) return;
    if (h) h.kg = kg; else l.push({ d: d, kg: kg });
    l.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); if (l.length > 400) l.splice(0, l.length - 400);
  }
  T.viktSpar = spar;
  function manader(pet, at) { var b = pet.born && new Date(pet.born); return b && !isNaN(b) ? ((at || Date.now()) - b) / (DAG * 30.44) : null; }
  function vuxen(w) { return w >= 25 ? 18 : w >= 10 ? 14 : 11; }
  /* ungefärlig tillväxt: storleken följer samma kurva som "växer ur", och vikten ökar med storleken i tre ledder */
  function forvantad(W, am) { var tau = W >= 25 ? 4.2 : W >= 10 ? 3.4 : 2.6, g = 0.38 + 0.62 * (1 - Math.exp(-am / tau)); return W * g * g * g; }

  function viktPanel(pet) {
    var l = logg(pet), sist = l[l.length - 1], forr = l[l.length - 2], b = A.ras(pet.species, pet.breed), kg = sist ? sist.kg : pet.weight, n = esc(pet.name), am = manader(pet), valp = pet.species === "hund" && pet.breed !== "blandras" && am != null && am < vuxen(b.w); /* en blandras har ingen riktkurva */
    var diff = sist && forr ? Math.round((sist.kg - forr.kg) * 100) / 100 : null, mv = pet.mv || 0, skev = mv && Math.abs(kg - mv) / mv >= 0.08;
    return '<section class="panel stack vi" aria-labelledby="viH"><div class="vi-top"><div><h2 id="viH">' + esc(gen(pet.name)) + ' vikt</h2><p class="vi-num"><b>' + sv(kg) + "</b> kg</p></div>" +
      '<p class="vi-d">' + (diff == null ? "Från Djurpasset" : (diff === 0 ? "Oförändrad" : (diff > 0 ? "+" : "−") + sv(Math.abs(diff), 2) + " kg") + " sedan " + dt(forr.d)) + "</p></div>" +
      (l.length > 1 ? '<div class="vi-plot" id="viPlot" data-pet="' + esc(pet.id) + '"></div>' : '<p class="vi-tom">' + (l.length ? "Väg " + n + " igen om några veckor, så ritas kurvan upp här." : "Skriv in dagens vikt. Efter två vägningar ser du kurvan här.") + "</p>") +
      '<form class="vi-form" data-act="viktLagg" novalidate><label class="f" for="viKg">Vikt, kg<input class="field" id="viKg" inputmode="decimal" autocomplete="off" placeholder="' + sv(kg) + '"></label><label class="f" for="viD">Datum<input class="field" id="viD" type="date" max="' + idag() + '" value="' + idag() + '"></label><button class="btn pri">Spara vikten</button></form>' +
      (skev ? '<p class="vi-tips">Vikten har ändrats ' + Math.round(Math.abs(kg - mv) / mv * 100) + " % sedan måtten togs. <a href=\"#storleksguiden\">Mät om bröst och hals</a>, så stämmer storlekarna.</p>" : "") +
      (valp ? '<p class="note">Den streckade linjen är en uppskattning för en ' + esc(b.n.toLowerCase()) + " som väger runt " + sv(b.w) + " kg som vuxen. Alla valpar växer i sin egen takt.</p>" : "") +
      (l.length ? '<details class="vi-tab"><summary>Alla vägningar (' + l.length + ")</summary><table><thead><tr><th>Datum</th><th>Vikt</th><th><span class=\"sr\">Ta bort</span></th></tr></thead><tbody>" + l.slice().reverse().map(function (x) { return "<tr><td>" + dt(x.d) + "</td><td>" + sv(x.kg, 2) + ' kg</td><td><button class="linkbtn" data-act="viktBort" data-d="' + x.d + '" aria-label="Ta bort vägningen ' + dt(x.d) + '">Ta bort</button></td></tr>'; }).join("") + "</tbody></table></details>" : "") +
      '<p class="note">' + (pet.species === "katt" ? "Så väger du enklast: ställ dig på vågen med katten i famnen och dra bort din egen vikt." : "Små hundar väger du enklast i famnen. Dra bort din egen vikt. Till en stor hund kan du fråga kliniken om du får låna vågen.") + " Går vikten upp eller ner utan att du vet varför, prata med veterinären.</p>" +
      (pet.ex ? '<p class="note">' + n + " är ett exempeldjur. Ändringar sparas bara tills sidan laddas om.</p>" : "") + "</section>";
  }
  ACT.viktLagg = function () {
    var pet = T.cur(), kg = num($("#viKg").value), d = $("#viD").value || idag(), max = pet.species === "katt" ? 20 : 120;
    if (!(kg >= 0.05 && kg <= max)) { T.felVid($("#viKg"), "Skriv vikten i kilo, till exempel " + sv(pet.weight) + "."); return; }
    if (!om.parse(d) || d > idag() || d < "1990") { T.felVid($("#viD"), "Välj ett datum som har varit."); return; }
    var l0 = logg(pet); if (!pet.ex && !l0.length) pet.v0 = pet.weight; /* tas första vägningen bort gäller vikten från Djurpasset igen */
    spar(pet, kg, d); efter(pet); toast("Vikten är sparad");
  };
  ACT.viktBort = function (el) {
    var pet = T.cur(), l = logg(pet), i = l.map(function (x) { return x.d; }).indexOf(el.dataset.d); if (i < 0) return; var x = l.splice(i, 1)[0]; efter(pet);
    toast("Vägningen är borttagen", function () { l.push(x); l.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); efter(pet); });
  };
  function efter(pet) { var l = logg(pet); if (!pet.ex && (l.length || pet.v0)) pet.weight = l.length ? l[l.length - 1].kg : pet.v0; om.persist(); om.paint(); T.chrome(); }

  /* ---------- kurvan ---------- */
  function rita() {
    var box = $("#viPlot"); if (!box) return; var pet = T.cur(), l = logg(pet), W = Math.max(260, Math.round(box.clientWidth)), H = W < 460 ? 210 : 240, L = 38, R = 14, To = 16, B = 28; if (l.length < 2) return;
    var b = A.ras(pet.species, pet.breed), x0 = +om.parse(l[0].d), x1 = +om.parse(l[l.length - 1].d), am = manader(pet), hund = pet.species === "hund" && pet.breed !== "blandras", vaxer = hund && am != null && manader(pet, x0) < vuxen(b.w) && manader(pet, x0) > 1.5;
    var kv = []; if (vaxer) for (var i = 0; i <= 24; i++) { var tt = x0 + (x1 - x0) * i / 24; kv.push([tt, forvantad(b.w, manader(pet, tt))]); }
    var v = l.map(function (p) { return p.kg; }).concat(kv.map(function (p) { return p[1]; })), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), sp = Math.max(hi - lo, hi * 0.08), visRas = !vaxer && pet.breed !== "blandras" && b.w > lo - sp * 1.2 && b.w < hi + sp * 1.2; if (visRas) { lo = Math.min(lo, b.w); hi = Math.max(hi, b.w); sp = Math.max(hi - lo, sp); }
    var st = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].filter(function (s) { return sp * 1.3 / s <= 4.5; })[0] || 20; lo = Math.max(0, Math.floor((lo - sp * 0.12) / st) * st); hi = Math.ceil((hi + sp * 0.12) / st) * st;
    var X = function (t) { return L + (t - x0) / (x1 - x0) * (W - L - R); }, Y = function (k) { return To + (hi - k) / (hi - lo) * (H - To - B); }, r = function (n) { return Math.round(n * 10) / 10; }, P = l.map(function (p) { return [r(X(+om.parse(p.d))), r(Y(p.kg))]; });
    var s = ""; for (var k = lo; k <= hi + st / 100; k += st) s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + r(Y(k)) + '" y2="' + r(Y(k)) + '"/><text x="' + (L - 8) + '" y="' + r(Y(k) + 4) + '" text-anchor="end">' + sv(k) + "</text>";
    s += '<text x="' + L + '" y="' + (H - 7) + '">' + dt(l[0].d) + '</text><text x="' + (W - R) + '" y="' + (H - 7) + '" text-anchor="end">' + dt(l[l.length - 1].d) + "</text>";
    if (visRas) { var ry = r(Y(b.w)); s += '<line class="ref" x1="' + L + '" x2="' + (W - R) + '" y1="' + ry + '" y2="' + ry + '"/><text class="rt" x="' + (L + 6) + '" y="' + (ry + 20 < H - B ? ry + 17 : ry - 8) + '">' + (pet.breed === "huskatt" ? "Vanligt för huskatter, " : "Riktvärde för rasen, ") + sv(b.w) + " kg</text>"; }
    if (kv.length) { s += '<polyline class="ref" points="' + kv.map(function (p) { return r(X(p[0])) + "," + r(Y(p[1])); }).join(" ") + '"/>'; var m = kv[14]; s += '<text class="rt" x="' + r(X(m[0])) + '" y="' + r(Y(m[1]) + 20) + '">Uppskattad tillväxt</text>'; }
    s += '<polyline class="ln" points="' + P.map(function (p) { return p.join(","); }).join(" ") + '"/>' + P.map(function (p, i) { return P.length <= 24 || i === P.length - 1 ? '<circle class="pt" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === P.length - 1 ? 6 : 4.5) + '"/>' : ""; }).join("") + '<g class="hv" hidden><line y1="' + To + '" y2="' + (H - B) + '"/><circle r="7"/></g>';
    box.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" tabindex="0" aria-label="' + esc("Viktkurva för " + pet.name + ": " + sv(l[0].kg) + " kg " + dt(l[0].d) + ", " + sv(l[l.length - 1].kg) + " kg " + dt(l[l.length - 1].d) + ". Alla vägningar finns i listan under.") + '">' + s + '</svg><div class="vi-tip" hidden></div>';
    var svg = box.firstChild, hv = $(".hv", svg), tip = box.lastChild, cur = -1;
    function visa(i) { cur = Math.max(0, Math.min(l.length - 1, i)); var p = P[cur]; hv.removeAttribute("hidden"); hv.firstChild.setAttribute("x1", p[0]); hv.firstChild.setAttribute("x2", p[0]); hv.lastChild.setAttribute("cx", p[0]); hv.lastChild.setAttribute("cy", p[1]); tip.hidden = false; tip.innerHTML = "<b>" + sv(l[cur].kg, 2) + " kg</b> " + dt(l[cur].d); var tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - tw, p[0] - tw / 2)) + "px"; tip.style.top = Math.max(0, p[1] - 48) + "px"; }
    function dolj() { cur = -1; hv.setAttribute("hidden", ""); tip.hidden = true; }
    svg.addEventListener("pointermove", function (e) { var x = e.clientX - svg.getBoundingClientRect().left, bi = 0; P.forEach(function (p, i) { if (Math.abs(p[0] - x) < Math.abs(P[bi][0] - x)) bi = i; }); visa(bi); });
    svg.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { var x = e.clientX - svg.getBoundingClientRect().left, bi = 0; P.forEach(function (p, i) { if (Math.abs(p[0] - x) < Math.abs(P[bi][0] - x)) bi = i; }); visa(bi); } });
    svg.addEventListener("pointerleave", dolj); svg.addEventListener("blur", dolj);
    svg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); visa(cur < 0 ? l.length - 1 : cur + (e.key === "ArrowRight" ? 1 : -1)); } });
  }
  var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(rita, 160); });
  T.halsaMount = rita;

  /* ---------- maten ---------- */
  function ksStd(p) { return p.species === "katt" ? 1 : 0; }
  function mat(pet) {
    if (pet.ex) { if (!MT[pet.id]) MT[pet.id] = { ks: 1, typ: "torr", kc: 370, pase: 12 }; return MT[pet.id]; }
    if (!pet.mat || typeof pet.mat !== "object") pet.mat = { ks: ksStd(pet), typ: "torr", kc: 370, pase: 0 };
    return pet.mat;
  }
  function faktor(pet, m) {
    var am = manader(pet), W = Math.max(pet.weight, A.ras(pet.species, pet.breed).w), a = pet.activity === "låg" ? 0 : pet.activity === "hög" ? 2 : 1;
    if (pet.species === "katt") return am != null && am < 12 ? [2.3, 2.6, "kattunge"] : (m.ks ? [[1, 1.2], [1.2, 1.4], [1.3, 1.5]] : [[1.2, 1.4], [1.4, 1.6], [1.5, 1.7]])[a];
    if (am != null && am < 4) return [2.8, 3.1, "valp"]; if (am != null && am < vuxen(W)) return [1.8, 2.1, "valp"];
    return (m.ks ? [[1.2, 1.4], [1.4, 1.6], [1.6, 2]] : [[1.4, 1.6], [1.6, 1.8], [1.8, 2.2]])[a];
  }
  function rakna(pet) {
    var m = mat(pet), f = faktor(pet, m), rer = 70 * Math.pow(pet.weight, 0.75), lo = rer * f[0], hi = rer * f[1], kc = Math.min(900, Math.max(30, num(m.kc) || 370)), g = function (k) { var x = k / kc * 100; return x < 60 ? Math.round(x) : Math.round(x / 5) * 5; };
    var mitt = g((lo + hi) / 2), mal = f[2] ? 3 : 2; return { lo: Math.round(lo / 5) * 5, hi: Math.round(hi / 5) * 5, g: mitt, gl: g(lo), gh: g(hi), mal: mal, godis: Math.round((lo + hi) / 20 / 5) * 5, unge: f[2], dagar: num(m.pase) > 0 && mitt ? Math.floor(num(m.pase) * 1000 / mitt) : 0 };
  }
  /* svaret i Nosa när AI-modellen inte är tillgänglig */
  T.matSvar = function (p) {
    var r = rakna(Object.assign({}, p, { ex: 0, mat: { ks: p.mat ? p.mat.ks : ksStd(p), typ: "torr", kc: 370, pase: 0 } })), n = p.namn || p.name;
    return n + " på " + sv(p.weight) + " kg behöver ungefär " + sv(r.lo) + "–" + sv(r.hi) + " kcal om dagen. Med ett vanligt torrfoder (runt 370 kcal per 100 g) blir det cirka " + r.g + " g per dag, delat på " + r.mal + " mål" + (r.unge ? "" : ", räknat på " + "en " + ((p.mat ? p.mat.ks : ksStd(p)) ? "kastrerad " : "okastrerad ") + p.species) + ". Godiset ska rymmas i det. Det är ett startvärde: följ vikten och justera, och fråga veterinären om vikten ändras utan att du vet varför. Räkna med ditt eget foder här: {{omsorg/vikt}}";
  };
  /* på fodrets produktsida: vad husdjuret behöver, hur länge förpackningen räcker och vad det kostar om dagen */
  function foderR(p, w, size) { var m = T.mangd(size) || T.mangd(p.n), kg = m && m[1] === "kg" ? m[0] : 0; return [rakna(Object.assign({}, w, { ex: 0, mat: { ks: mat(w).ks, typ: p.kcal < 200 ? "vat" : "torr", kc: p.kcal, pase: kg } })), kg]; }
  T.foderGram = function (w) { return rakna(Object.assign({}, w, { ex: 0, mat: { ks: mat(w).ks, typ: "torr", kc: 370, pase: 0 } })).g; };
  T.foderDagar = function (p, w, size) { return p.kind === "foder" && p.kcal && w && w.weight ? foderR(p, w, size)[0].dagar : 0; };
  T.foderKort = function (p, w, f, size, pris) {
    if (!w || f.no || f.annan) return ""; var n = esc(w.name), l = [], al = w.allergy || [];
    if (p.kind === "foder" && p.kcal && w.weight) {
      var x = foderR(p, w, size), r = x[0]; l.push("<li><b>Ungefär " + sv(r.g) + " g om dagen</b><span>" + n + " väger " + sv(w.weight) + " kg och behöver " + sv(r.lo) + "–" + sv(r.hi) + " kcal.</span></li>");
      if (r.dagar) l.push("<li><b>Räcker i " + r.dagar + (r.dagar === 1 ? " dag" : " dagar") + "</b><span>" + (pris ? "Det blir ungefär " + T.kr(Math.round(pris / r.dagar * 10) / 10) + " om dagen." : "Räknat på " + sv(x[1], 2) + " kg.") + "</span></li>");
      else if (p.sizes && p.sizes.length > 1 && !size) l.push("<li><b>Hur länge räcker det?</b><span>Välj förpackning, så räknar vi.</span></li>");
    }
    if (p.sam && T.innehall) {
      var i = T.innehall(p.sam, w), d = i.dolt[0];
      if (i.niva === "l" && d) l.push('<li class="obs"><b>Fråga tillverkaren om ' + esc(d.a) + "</b><span>" + esc(d.t.charAt(0).toUpperCase() + d.t.slice(1)) + " är ett samlingsnamn som kan innehålla det.</span></li>");
      else if (al.length && i.niva !== "a" && i.niva !== "n") l.push("<li><b>Fritt från det " + n + " inte tål</b><span>Vi har jämfört innehållet med Djurpasset: " + esc(al.join(", ")) + ".</span></li>");
    }
    return l.length ? '<div class="fk"><ul>' + l.join("") + "</ul>" + (p.kind === "foder" && p.kcal ? '<p class="note">Ett startvärde. <a href="#omsorg/vikt">Räkna noggrannare</a> med aktivitet och kastrering.</p>' : "") + "</div>" : "";
  };
  function matUt(pet) {
    var m = mat(pet), r = rakna(pet), sort = m.typ === "vat" ? "våtfoder" : "torrfoder", slut = "";
    if (r.dagar) { var d = new Date(om.today()); d.setDate(d.getDate() + r.dagar); slut = '<div class="ma-slut"><div><b>' + (m.typ === "vat" ? "Det räcker" : "Påsen räcker") + " i " + r.dagar + (r.dagar === 1 ? " dag" : " dagar") + "</b><span>Öppnar du den i dag tar den slut " + dt(om.iso(d)) + ".</span></div>" + (r.dagar > 5 ? '<button type="button" class="btn sm ghost" data-act="matKal">Påminn mig i tid</button>' : "") + "</div>"; }
    return '<p class="ma-g"><b>' + sv(r.g) + "</b> g " + sort + ' per dag</p><p class="ma-s">Fördela på ' + r.mal + " mål, ungefär " + sv(Math.round(r.g / r.mal)) + " g per gång. Rimligt spann är " + sv(r.gl) + "–" + sv(r.gh) + " g.</p>" +
      '<dl class="ma-dl"><div><dt>Energi per dag</dt><dd>' + sv(r.lo) + "–" + sv(r.hi) + ' kcal</dd></div><div><dt>Godis, som mest</dt><dd>' + sv(r.godis) + " kcal</dd></div></dl>" + slut +
      '<p class="note">Räknat på ' + sv(pet.weight) + " kg, " + (r.unge ? r.unge + " som växer" : (m.ks ? "kastrerad, " : "okastrerad, ") + "aktivitet " + esc(pet.activity)) + ". Godiset ska rymmas i dagsmängden.</p>";
  }
  function matPanel(pet) {
    var m = mat(pet), n = esc(pet.name);
    return '<section class="panel stack ma" aria-labelledby="maH"><h2 id="maH">Hur mycket mat behöver ' + n + '?</h2><form class="ma-form" onsubmit="return false"><div class="ma-typ" role="group" aria-label="Typ av foder">' + [["torr", "Torrfoder"], ["vat", "Våtfoder"]].map(function (x) { return '<button type="button" class="chip" data-act="matTyp" data-v="' + x[0] + '" aria-pressed="' + (m.typ === x[0]) + '">' + x[1] + "</button>"; }).join("") + '</div><label class="check"><input type="checkbox" data-ch="matKs"' + (m.ks ? " checked" : "") + "> " + n + " är kastrerad</label>" +
      '<div class="row"><label class="f" for="maKc">Kcal per 100 g<input class="field" id="maKc" inputmode="numeric" data-on="matKc" value="' + sv(m.kc, 0).replace(/\s/g, "") + '"></label><label class="f" for="maPa">' + (m.typ === "vat" ? "Du har hemma, kg" : "Påsens storlek, kg") + '<input class="field" id="maPa" inputmode="decimal" data-on="matPa" placeholder="Till exempel ' + (pet.species === "katt" ? "3" : "12") + '" value="' + (m.pase ? sv(m.pase, 2) : "") + '"></label></div><p class="note">Energin står på förpackningen, ofta som kcal eller ME. Står det per kilo delar du med tio.</p></form>' +
      '<div class="ma-ut" id="maUt" aria-live="polite">' + matUt(pet) + '</div><div class="acts"><button type="button" class="btn ghost sm" data-act="matVakt">Skriv in i Vaktkortet</button></div>' +
      '<p class="note">Det här är ett startvärde, inte ett recept. Behovet skiljer sig mellan individer, så följ kurvan och justera. Ska ' + n + " gå upp eller ner i vikt, är dräktig eller har en sjukdom ska veterinären bestämma mängden.</p></section>";
  }
  function matNy() { om.persist(); var u = $("#maUt"); if (u) u.innerHTML = matUt(T.cur()); }
  ON.matKs = function (el) { mat(T.cur()).ks = el.checked ? 1 : 0; matNy(); };
  ON.matKc = function (el) { var v = num(el.value); if (v >= 30 && v <= 900) { mat(T.cur()).kc = v; matNy(); } };
  ON.matPa = function (el) { mat(T.cur()).pase = Math.min(100, Math.max(0, num(el.value))); matNy(); };
  ACT.matTyp = function (el) { var m = mat(T.cur()); if (m.typ === el.dataset.v) return; m.typ = el.dataset.v; m.kc = m.typ === "vat" ? 90 : 370; m.pase = 0; om.persist(); om.paint(); var b = $('[data-act="matTyp"][data-v="' + m.typ + '"]'); if (b) b.focus({ preventScroll: true }); };
  ACT.matVakt = function () {
    var pet = T.cur(), r = rakna(pet), c = om.care(pet), t = r.g + " g " + (mat(pet).typ === "vat" ? "våtfoder" : "torrfoder") + " per dag, delat på " + r.mal + " mål.", re = /\d+ g (torr|våt)foder per dag, delat på \d mål\./;
    c.mat = re.test(c.mat || "") ? c.mat.replace(re, t) : (t + (c.mat ? " " + c.mat : "")).slice(0, 240); om.persist(); toast("Mängden står nu i " + gen(pet.name) + " vaktkort", function () { ACT.omGo({ dataset: { t: "vakt" } }); }, "Visa vaktkortet");
  };
  ACT.matKal = function () { var pet = T.cur(), r = rakna(pet), d = new Date(om.today()); d.setDate(d.getDate() + r.dagar - 5); T.kalender("tufsa-foder-" + pet.id, "Fodret till " + pet.name + " tar snart slut", "Räknat på " + r.g + " g per dag. Ungefär fem dagar kvar.", om.iso(d), "FREQ=DAILY;INTERVAL=" + Math.max(1, r.dagar)); };

  T.halsa = function (pet) { return '<div class="om-grid hl-grid">' + viktPanel(pet) + matPanel(pet) + "</div>" + (T.lekKort ? T.lekKort() : "") + (T.matkollKort ? T.matkollKort() : ""); };

  /* ---------- vaktkortet som länk ---------- */
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  var CK = ["mat", "rutin", "med", "mer", "vet", "vetTel", "nod", "nodTel", "fors", "chip"], VL = "tufsa-vakt";
  function paket(pet) { var c = om.care(pet); return { n: pet.name, s: pet.species === "katt" ? 1 : 0, r: pet.breed, f: pet.coat || "", b: pet.born || "", w: pet.weight, a: pet.allergy || [], c: CK.map(function (k) { return c[k] || ""; }) }; }
  function lank(l) { return window.TUFSA_ADR.abs("vakt/" + enc(l.length > 1 ? l.map(paket) : paket(l[0]))); }
  function harKort(pet) { var c = om.care(pet); return CK.some(function (k) { return c[k]; }); }
  function och(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " och " + l[l.length - 1]; }
  /* har kunden flera husdjur passar oftast samma person alla: då får alla kort plats i en länk */
  ACT.vaktLank = function () {
    var pet = T.cur(), alla = T.S.pets; if (!harKort(pet)) { toast("Fyll i minst en uppgift först, till exempel maten"); return; }
    if (pet.ex || alla.length < 2) return skicka([pet]);
    T.modal('<h2>Vem ska passas?</h2><p>Alla du kryssar i hamnar i samma länk.</p><div class="vf-l">' + alla.map(function (p) { var h = harKort(p); return '<label class="check vf-r"><input type="checkbox" name="vf" value="' + esc(p.id) + '"' + (h ? " checked" : "") + ">" + T.avatar(p) + "<span><b>" + T.petNamn(p) + "</b><small>" + (h ? "Vaktkortet är ifyllt" : "Inget ifyllt än, bara uppgifterna i Djurpasset") + "</small></span></label>"; }).join("") + '</div><div class="acts"><button type="button" class="btn pri" data-act="vaktSkicka">Skicka länken</button><button type="button" class="btn ghost" data-act="close">Avbryt</button></div>', "vf");
  };
  ACT.vaktSkicka = function () {
    var v = $$('#modal [name="vf"]:checked').map(function (x) { return x.value; }), l = T.S.pets.filter(function (p) { return v.indexOf(p.id) >= 0; }); if (!l.length) { toast("Kryssa i minst ett husdjur"); return; }
    skicka(l, 1);
  };
  async function skicka(l, ruta) {
    var url = lank(l), namn = och(l.map(function (p) { return p.name; }));
    if (navigator.share) { try { await navigator.share({ title: "Vaktkort för " + namn, text: "Här är allt du behöver veta om " + namn + ".", url: url }); if (ruta) T.closeAll(); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); if (ruta) T.closeAll(); toast("Länken är kopierad. Skicka den till den som passar " + namn + "."); }
    catch (e) { T.modal('<h2>Länk till vaktkortet</h2><p>Markera och kopiera länken.</p><input class="field" readonly value="' + esc(url) + '" aria-label="Länk till vaktkortet" onfocus="this.select()">'); }
  };
  ACT.vaktSe = function () { T.go("vakt/" + lank([T.cur()]).split("vakt/").pop()); };
  function lasAlla(arg) { var o; try { o = dec(arg); } catch (e) { return []; } return (Array.isArray(o) ? o.slice(0, 12) : [o]).map(las).filter(Boolean); }
  function las(o) {
    if (!o || typeof o.n !== "string" || !o.n.trim() || !Array.isArray(o.c)) return null;
    var sp = o.s ? "katt" : "hund", c = {}; CK.forEach(function (k, i) { c[k] = typeof o.c[i] === "string" ? o.c[i].slice(0, 240) : ""; });
    return { name: o.n.slice(0, 20), species: sp, breed: (sp === "katt" ? A.CATS : A.BREEDS)[o.r] ? o.r : sp === "katt" ? "huskatt" : "blandras", coat: /^#[0-9a-f]{6}$/i.test(o.f) ? o.f : "", born: /^\d{4}-\d\d-\d\d$/.test(o.b) ? o.b : "", weight: +o.w > 0 && +o.w < 150 ? +o.w : 0, allergy: Array.isArray(o.a) ? o.a.filter(function (x) { return typeof x === "string"; }).map(function (x) { return x.slice(0, 20); }).slice(0, 6) : [], c: c };
  }
  function gjort(k) { try { var j = JSON.parse(localStorage.getItem(VL) || "{}"); return j.d !== idag() ? {} : j.l && j.l[k] || (j.k === k && j.g) || {}; } catch (e) { return {}; } }
  function nyckel(p) { return p.name + p.species + p.breed; }
  var vp = null, vi = { arg: "", i: 0 };
  ACT.vaktByt = function (el) { vi.i = +el.dataset.id || 0; var y = scrollY; T.render(); scrollTo(0, y); var b = $('.pr-b[data-id="' + vi.i + '"]'); if (b) b.focus({ preventScroll: true }); };
  /* numren brukar bara stå på det ena kortet. Vakten ska se dem oavsett vem hen tittar på. */
  function numren(p, l) { [["nod", "nodTel"], ["vet", "vetTel"]].forEach(function (k) { if (p.c[k[0]] || p.c[k[1]]) return; var q = l.filter(function (x) { return x.c[k[0]] || x.c[k[1]]; })[0]; if (q) k.forEach(function (x) { p.c[x] = q.c[x]; }); }); return p; }
  function att(p) { var h = p.species === "hund", l = [["mat1", "Mat på morgonen"], [h ? "ute" : "lada", h ? "Promenader" : "Kattlådan"], ["vatten", "Friskt vatten"], ["mat2", "Mat på kvällen"]]; if (p.c.med && !/^(inga|inget|nej)\b/i.test(p.c.med)) l.push(["med", "Medicin, enligt kortet"]); return l; }
  function ring(namn, tel, t, cls) { var r = tel.replace(/[^0-9+]/g, ""); return namn || r ? '<div class="vl-r ' + cls + '"><small>' + t + "</small><b>" + esc(namn || t) + "</b>" + (r.length > 4 ? '<a class="btn pri wide" href="tel:' + esc(r) + '">Ring ' + esc(tel) + "</a>" : "") + "</div>" : ""; }
  V.vakt = function (arg) {
    if (vi.arg !== arg) vi = { arg: arg, i: 0 }; var alla = lasAlla(arg || ""), p = vp = alla.length ? numren(alla[vi.i] || alla[0], alla) : null;
    if (!p) return '<div class="wrap"><header class="page-head bruten"><span class="eyebrow">Vaktkort</span><h1>Länken gick inte att läsa.</h1><p class="lead">Be om en ny länk. Ibland klipps långa länkar av när de skickas.</p><div class="acts"><a class="btn pri" href="#hem">Till startsidan</a></div></header></div>';
    var n = esc(p.name), g = gjort(nyckel(p)), l = att(p), nr = l.filter(function (x) { return g[x[0]]; }).length, rad = function (k, h) { return p.c[k] ? '<div class="vk-row"><dt>' + h + "</dt><dd>" + esc(p.c[k]) + "</dd></div>" : ""; };
    return '<div class="wrap vl"><header class="vl-h"><span class="vl-av">' + A.pet({ species: p.species, breed: p.breed, coat: p.coat }, { noShadow: 1 }) + '</span><div><span class="eyebrow">Vaktkort</span><h1>Du passar ' + n + ".</h1><p>" + [A.ras(p.species, p.breed).n, p.born ? T.age(p) : "", p.weight ? sv(p.weight) + "\u00a0kg" : ""].filter(Boolean).map(esc).join(", ") + "</p></div></header>" +
      (alla.length > 1 ? '<div class="pr-rad lk-pets" role="group" aria-label="Du passar ' + esc(och(alla.map(function (x) { return x.name; }))) + '">' + alla.map(function (x, i) { var k = att(x), d = gjort(nyckel(x)), kl = k.every(function (y) { return d[y[0]]; }); return '<button type="button" class="pr-b" data-act="vaktByt" data-id="' + i + '" aria-pressed="' + (x === p) + '">' + T.avatar({ species: x.species, breed: x.breed, coat: x.coat, name: x.name }) + "<span>" + esc(x.name) + (kl ? " <small>klart i dag</small>" : "") + "</span></button>"; }).join("") + "</div>" : "") +
      (p.allergy.length ? '<p class="vk-al vl-al">Tål inte ' + esc(p.allergy.join(", ")) + ".</p>" : "") +
      '<div class="vl-g"><section class="panel vl-i"><h2>Bra att veta</h2><dl class="vk-dl">' + (rad("mat", "Mat") + rad("rutin", "Rutiner") + rad("med", "Mediciner") + rad("mer", "Övrigt") || '<p class="note">Inget är ifyllt här än.</p>') + (p.c.fors ? rad("fors", "Försäkring") : "") + (p.c.chip ? rad("chip", "ID-nummer") : "") + "</dl></section>" +
      '<div class="stack"><section class="panel vl-b"><h2>I dag</h2><ul>' + l.map(function (x) { return '<li><label><input type="checkbox" data-ch="vaktBock" data-k="' + x[0] + '"' + (g[x[0]] ? " checked" : "") + "><span>" + x[1] + "</span></label></li>"; }).join("") + '</ul><p class="note" id="vlN" aria-live="polite">' + vlN(nr, l.length, p) + "</p></section>" + ring(p.c.nod, p.c.nodTel, "Nödkontakt", "t0") + ring(p.c.vet, p.c.vetTel, "Veterinär", "t1") + "</div></div>" +
      '<p class="note vl-f">Uppgifterna ligger i länken och skickas inte till Tufsa. Det du bockar av sparas bara här och börjar om i morgon.</p></div>';
  };
  function vlN(a, b, p) { return a === b ? "Allt är gjort. " + esc(p.name) + " är nöjd." : a + " av " + b + " gjort. Listan börjar om i morgon."; }
  ON.vaktBock = function (el) { if (!vp) return; var k = nyckel(vp), g = gjort(k); if (el.checked) g[el.dataset.k] = 1; else delete g[el.dataset.k]; try { var j0 = {}; try { j0 = JSON.parse(localStorage.getItem(VL) || "{}"); } catch (e) { } var l0 = j0.d === idag() && j0.l || {}; l0[k] = g; localStorage.setItem(VL, JSON.stringify({ d: idag(), l: l0 })); } catch (e) { } var l = att(vp), e2 = $("#vlN"); if (e2) e2.textContent = vlN(l.filter(function (x) { return g[x[0]]; }).length, l.length, { name: vp.name }).replace(/&amp;/g, "&"); };
})();

/* ---------- Hälsodagboken: det veterinären frågar om ----------
   Sparas på husdjurets pass (pet.dagbok = [{ id, d: "2026-01-31", t: "klada", n: "text" }]). Ställer ingen diagnos: den räknar och visar. */
(function () {
  "use strict";
  var $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, om = T.om, toast = T.toast, gen = T.gen, TMP = {}, DAG = 864e5;
  var TYP = [["krak", "Kräkning", 1], ["mage", "Lös mage", 1], ["klada", "Klåda", 1], ["halta", "Hälta", 1], ["mat", "Äter dåligt", 1], ["trott", "Trött", 1], ["med", "Medicin", 0], ["vet", "Veterinärbesök", 0], ["vacc", "Vaccin", 0], ["and", "Andning i vila", 0], ["annat", "Annat", 0]];
  var MON = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"], st = { t: "", alla: false, n: "", d: "", pet: "", id: "" };
  function typ(k) { return TYP.filter(function (x) { return x[0] === k; })[0] || TYP[10]; }
  function idag() { return om.iso(om.today()); }
  function sedan(d) { return Math.round((om.today() - om.parse(d)) / DAG); }
  function datum(d) { var x = om.parse(d), n = sedan(d); return n === 0 ? "I dag" : n === 1 ? "I går" : x.getDate() + " " + MON[x.getMonth()] + (x.getFullYear() !== new Date().getFullYear() ? " " + x.getFullYear() : ""); }
  function bak(n) { var d = new Date(om.today()); d.setDate(d.getDate() - n); return om.iso(d); }
  function lista(pet) {
    if (!pet.ex) { if (!Array.isArray(pet.dagbok)) pet.dagbok = []; return pet.dagbok; }
    if (!TMP[pet.id]) TMP[pet.id] = (pet.species === "katt" ? [[64, "vacc", "Årlig vaccination."], [23, "krak", "Hårboll på morgonen."], [9, "mat", "Lämnade halva våtfodret."], [3, "krak", "Strax efter maten."]] : [[71, "vacc", "Årlig vaccination, allt såg bra ut."], [30, "halta", "Höger fram efter lång skogstur. Borta dagen efter."], [12, "klada", "Kliar sig bakom öronen på kvällen."], [6, "klada", "Slickar tassarna."], [1, "klada", "Tassarna igen, lite röda."]]).map(function (x, i) { return { id: "x" + i, d: bak(x[0]), t: x[1], n: x[2] }; });
    return TMP[pet.id];
  }
  function sorterad(pet) { return lista(pet).slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }); }
  function rakna(pet, dagar) { var o = {}; lista(pet).forEach(function (x) { if (sedan(x.d) <= dagar) o[x.t] = (o[x.t] || 0) + 1; }); return o; }
  /* mönster som är värda ett samtal */
  function monster(pet) {
    var tre = rakna(pet, 2), tva = rakna(pet, 14), n = pet.name, l = TYP.filter(function (x) { return x[2] && tva[x[0]] >= 3; }).map(function (x) { return x[1].toLowerCase() + " " + tva[x[0]] + " gånger"; });
    if ((tre.krak || 0) + (tre.mage || 0) >= 3) return ["r", "Ring veterinären i dag.", "Kräkningar eller lös mage flera gånger på kort tid kan torka ut " + n + "."];
    var hog = lista(pet).filter(function (x) { return x.t === "and" && x.v > 30 && sedan(x.d) <= 7; }).length;
    if (hog >= 2) return ["r", "Andningen i vila har varit över 30 flera gånger.", "Ring veterinären och berätta vad du har räknat."];
    return l.length ? ["g", l.join(" och ").replace(/^./, function (m) { return m.toUpperCase(); }) + " på två veckor.", "Det är värt att fråga veterinären om. Ta med dagboken."] : null;
  }
  function grund(pet) { return [T.breedName(pet), String(pet.weight).replace(".", ",") + " kg", T.age(pet)].filter(Boolean).join(", ") + "."; }
  function text(pet) { return gen(pet.name) + " hälsodagbok\n" + grund(pet) + "\n" + vetrad(pet).map(function (x) { return x[0] + ": " + x[1] + "\n"; }).join("") + "\n" + sorterad(pet).map(function (x) { return x.d + "  " + typ(x.t)[1] + (x.n ? ": " + x.n : ""); }).join("\n"); }

  /* det veterinären frågar efter: allergier, mediciner, vikten över tid och chipnumret */
  function vetrad(pet) {
    var c = om.care(pet), v = (pet.vikt || []).slice(-8), ut = [];
    if (pet.allergy && pet.allergy.length) ut.push(["Tål inte", pet.allergy.join(", ")]); if (c.med) ut.push(["Mediciner", c.med]); if (c.chip) ut.push(["Chipnummer", c.chip]);
    if (v.length > 1) ut.push(["Vikt", v.map(function (x) { return String(x.kg).replace(".", ",") + " kg (" + datum(x.d).toLowerCase() + ")"; }).join(", ")]);
    var an = lista(pet).filter(function (x) { return x.t === "and" && x.v; }).slice(-5); if (an.length) ut.push(["Andning i vila", an.map(function (x) { return x.v + " (" + datum(x.d).toLowerCase() + ")"; }).join(", ")]);
    return ut;
  }

  /* andetag i vila: tryck vid varje andetag i 30 sekunder. 15–30 i minuten är normalt i vila för både hund och katt (VCA Animal Hospitals). */
  var TAG = '<svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + "</svg>", TID = 30, an = { l: "", n: 0, act: "", ur: 0 };
  function anSvar(v, n) { return v > 30 ? "Det är högt i vila. Räkna igen om en stund, när " + n + " har sovit. Är det fortfarande över 30 ringer du veterinären." : v < 15 ? "Det är lågt. Räkna en gång till, så att du inte missade något andetag." : "Det är inom det normala. I vila tar hundar och katter 15–30 andetag i minuten."; }
  function anInne(pet) {
    var n = esc(pet.name), v = an.n * (60 / TID); if (an.act !== pet.id) { clearInterval(an.ur); an = { l: "", n: 0, act: pet.id, ur: 0 }; }
    if (an.l === "gar") return '<div class="an-r"><button type="button" class="an-k" data-act="anTryck" aria-label="Ett andetag"><span class="an-t">' + TAG + '<b id="anN">' + an.n + '</b></span></button></div><p class="an-s"><b id="anS">' + TID + "</b> sekunder kvar. Tryck varje gång bröstkorgen höjs.</p>" + '<button type="button" class="linkbtn" data-act="anStopp">Avbryt</button>';
    if (an.l === "klar") return '<p class="an-v' + (v > 30 ? " hog" : "") + '"><b>' + v + "</b> andetag i minuten</p><p>" + anSvar(v, n) + '</p><div class="acts"><button type="button" class="btn pri" data-act="anSpar">Spara i dagboken</button><button type="button" class="btn ghost" data-act="anBorja">Räkna igen</button></div>';
    return "<p>Snabb andning i vila kan vara ett tidigt tecken på att något är fel med hjärtat eller lungorna. Vänta tills " + n + ' sover eller ligger stilla. Det tar en halv minut.</p><button type="button" class="btn pri" data-act="anBorja">Börja räkna</button>';
  }
  function anPanel(pet) { return '<section class="panel stack an" id="anP" aria-labelledby="anH"><h2 id="anH">Räkna andetagen</h2><div class="an-in" id="anI">' + anInne(pet) + '</div><p class="note">Andas ' + esc(pet.name) + ' tungt eller ansträngt ringer du direkt, oavsett siffran. Fakta från <a href="https://vcahospitals.com/know-your-pet/home-breathing-rate-evaluation" target="_blank" rel="noopener">VCA Animal Hospitals</a>.</p></section>'; }
  function anRita(f) { var b = $("#anI"); if (!b) return; b.innerHTML = anInne(T.cur()); var e = f && $(f, b); if (e) e.focus({ preventScroll: true }); }
  ACT.anBorja = function () {
    clearInterval(an.ur); an.l = "gar"; an.n = 0; an.t0 = Date.now(); anRita("[data-act=anTryck]");
    an.ur = setInterval(function () {
      var kvar = Math.max(0, TID - (Date.now() - an.t0) / 1000), s = $("#anS"), k = $(".an-k"); if (!s) { clearInterval(an.ur); an.l = ""; return; }
      s.textContent = Math.ceil(kvar); k.style.setProperty("--p", ((1 - kvar / TID) * 100).toFixed(1) + "%"); if (kvar <= 0) { clearInterval(an.ur); an.l = "klar"; if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (e) { } anRita("[data-act=anSpar]"); }
    }, 200);
  };
  ACT.anTryck = function (el) { if (an.l !== "gar") return; an.n++; $("#anN").textContent = an.n; if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } el.classList.remove("ny"); void el.offsetWidth; el.classList.add("ny"); };
  ACT.anStopp = function () { clearInterval(an.ur); an.l = ""; anRita("[data-act=anBorja]"); };
  ACT.anSpar = function () { var pet = T.cur(), v = an.n * (60 / TID), x = { id: "d" + Date.now().toString(36), d: idag(), t: "and", n: v + " andetag i minuten.", v: v }; if (!an.n) { toast("Inga andetag räknade än"); return; } lista(pet).push(x); an.l = ""; an.n = 0; efter(); toast("Andningen är sparad i dagboken", function () { ut(pet, x.id); efter(); }); };
  /* det som är halvskrivet ligger kvar när sidan ritas om, men följer inte med till ett annat husdjur */
  T.ON.dbUt = function (el) { st[el.id === "dbD" ? "d" : "n"] = el.value; };
  T.dagbok = function (pet) {
    if (st.pet !== pet.id) st = { t: "", alla: false, n: "", d: "", pet: pet.id, id: "" }; if (st.id && !lista(pet).some(function (x) { return x.id === st.id; })) st.id = st.t = st.n = st.d = "";
    var l = sorterad(pet), vr = vetrad(pet), n = esc(pet.name), m = monster(pet), r = rakna(pet, 90), vis = st.alla ? l : l.slice(0, 8), man = "";
    return '<div class="om-grid db"><div class="stack"><form class="panel stack db-form" data-act="dbSpar" novalidate>' + (st.id ? "<h2>Ändra anteckningen</h2>" : '<h2>Vad har hänt?</h2><p class="note">Skriv upp det när det händer. Nästa gång veterinären frågar hur länge och hur ofta har du svaret.</p>') +
      '<div class="chips db-typ" role="group" aria-label="Vad det gäller">' + TYP.filter(function (x) { return x[0] !== "and"; }).map(function (x) { return '<button type="button" class="chip" data-act="dbTyp" data-v="' + x[0] + '" aria-pressed="' + (st.t === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<label class="f" for="dbD">Datum<input class="field" type="date" id="dbD" data-ch="dbUt" min="1990-01-01" max="' + idag() + '" value="' + esc(st.d || idag()) + '"></label><label class="f" for="dbN">Anteckning, om du vill<textarea class="field" id="dbN" data-on="dbUt" rows="3" maxlength="300" placeholder="Till exempel när på dygnet, hur länge och vad ' + n + ' åt innan">' + esc(st.n) + '</textarea></label>' +
      (st.id ? '<div class="acts"><button type="submit" class="btn pri">Spara ändringen</button><button type="button" class="btn ghost" data-act="dbAvbryt">Avbryt</button></div>' : '<button type="submit" class="btn pri">Spara i dagboken</button>') + (pet.ex ? '<p class="note">' + n + " är ett exempeldjur. Ändringar sparas bara tills sidan laddas om.</p>" : "") + "</form>" + anPanel(pet) + "</div>" +
      '<div class="stack"><section class="panel stack db-rap" id="dbRap" aria-labelledby="dbH"><div><h2 id="dbH">' + esc(gen(pet.name)) + ' hälsodagbok</h2><p class="note">' + esc(grund(pet)) + "</p></div>" + (vr.length ? '<dl class="db-vet">' + vr.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" : "") +
      (m ? '<div class="db-m ' + m[0] + '" role="status"><b>' + esc(m[1]) + "</b><p>" + esc(m[2]) + "</p></div>" : "") +
      (l.length ? '<div class="db-ax" aria-hidden="true"><p><span>90 dagar sedan</span><span>i dag</span></p>' + TYP.filter(function (x) { return r[x[0]]; }).map(function (x) { return "<div><b>" + x[1] + '</b><span class="db-l' + (x[2] ? "" : " h") + '">' + l.filter(function (y) { return y.t === x[0] && sedan(y.d) <= 90; }).map(function (y) { return '<i style="left:' + (100 - sedan(y.d) / 90 * 100).toFixed(1) + '%"></i>'; }).join("") + "</span><small>" + r[x[0]] + "</small></div>"; }).join("") + "</div>" +
        '<ol class="db-lista">' + vis.map(function (x) { return '<li><span class="db-p' + (typ(x.t)[2] ? "" : " h") + '"></span><div><b>' + typ(x.t)[1] + "</b><time datetime=\"" + x.d + '">' + datum(x.d) + "</time>" + (x.n ? "<p>" + esc(x.n) + "</p>" : "") + '</div><span class="db-kn">' + (x.t === "and" ? "" : '<button type="button" class="linkbtn" data-act="dbAndra" data-id="' + esc(x.id) + '" aria-label="Ändra ' + typ(x.t)[1].toLowerCase() + " " + datum(x.d).toLowerCase() + '">Ändra</button>') + '<button type="button" class="linkbtn" data-act="dbBort" data-id="' + esc(x.id) + '" aria-label="Ta bort ' + typ(x.t)[1].toLowerCase() + " " + datum(x.d).toLowerCase() + '">Ta bort</button></span></li>'; }).join("") + "</ol>" + (l.length > vis.length ? '<button type="button" class="btn ghost sm" data-act="dbAlla">Visa alla ' + l.length + "</button>" : "") : '<p class="db-tom">Dagboken är tom. Välj vad som har hänt, så hamnar det här.</p>') + "</section>" +
      (l.length ? '<div class="acts"><button type="button" class="btn pri" data-act="dbDela">' + (navigator.share ? "Dela med veterinären" : "Kopiera till veterinären") + '</button><button type="button" class="btn ghost" data-act="omPrint">Skriv ut</button></div>' : "") + '<p class="note">Dagboken ersätter inte veterinären. Är ' + n + " tydligt sjuk eller har ont ringer du direkt.</p></div></div>";
  };
  ACT.dbTyp = function (el) { st.t = st.t === el.dataset.v ? "" : el.dataset.v; $$("[data-act=dbTyp]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === st.t); }); };
  ACT.dbSpar = function () {
    var pet = T.cur(), d = $("#dbD").value || idag(), n = $("#dbN").value.trim().slice(0, 300);
    if (!st.t) { if (n) st.t = "annat"; else { toast("Välj vad som har hänt"); var f = $("[data-act=dbTyp]"); if (f) f.focus(); return; } }
    if (!om.parse(d) || d > idag() || d < "1990") { T.felVid($("#dbD"), "Välj ett datum som har varit."); return; }
    var g = st.id && lista(pet).filter(function (x) { return x.id === st.id; })[0];
    if (g) { var f0 = { d: g.d, t: g.t, n: g.n }; g.d = d; g.t = st.t; g.n = n; st.id = st.t = st.n = st.d = ""; efter(); toast("Ändringen är sparad", function () { Object.assign(g, f0); efter(); }); return; }
    var x = { id: "d" + Date.now().toString(36), d: d, t: st.t, n: n }; lista(pet).push(x); st.t = st.n = st.d = ""; efter(); toast(typ(x.t)[1] + " är sparat i dagboken", function () { ut(pet, x.id); efter(); });
  };
  ACT.dbAndra = function (el) {
    var x = lista(T.cur()).filter(function (y) { return y.id === el.dataset.id; })[0]; if (!x) return; st.id = x.id; st.t = x.t; st.d = x.d; st.n = x.n || ""; om.paint();
    var f = $(".db-form"), n = $("#dbN"); if (f && (f.getBoundingClientRect().top < 70 || f.getBoundingClientRect().bottom > innerHeight)) scrollTo({ top: Math.max(0, scrollY + f.getBoundingClientRect().top - 90), behavior: "smooth" }); if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(n.value.length, n.value.length); }
  };
  ACT.dbAvbryt = function () { st.id = st.t = st.n = st.d = ""; om.paint(); };
  function ut(pet, id) { var l = lista(pet), i = l.map(function (x) { return x.id; }).indexOf(id); return i < 0 ? null : l.splice(i, 1)[0]; }
  function efter() { om.persist(); om.paint(); }
  ACT.dbBort = function (el) { var pet = T.cur(), x = ut(pet, el.dataset.id); if (!x) return; efter(); toast("Anteckningen är borttagen", function () { lista(pet).push(x); efter(); }); };
  ACT.dbAlla = function () { st.alla = true; om.paint(); };
  ACT.dbDela = async function () {
    var t = text(T.cur());
    if (navigator.share) { try { await navigator.share({ title: gen(T.cur().name) + " hälsodagbok", text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(t); toast("Dagboken är kopierad som text"); } catch (e) { om.visaText("Hälsodagboken som text", t); }
  };
  T.dagbokMonster = monster;
})();
