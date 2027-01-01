/* Tufsa – skarpt läge. Gäller när en riktig Shopify-butik är inkopplad (T.live()).
   Raden överst, ordersidan, ångerblanketten och Påfyllning byts då mot versioner som fungerar på riktigt,
   och svarar inte butiken visas ett ärligt besked i stället för exempelprodukter.
   Utan butik gör filen ingenting. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, esc = T.esc, V = T.V, ACT = T.ACT, ON = T.ON, AFTER = T.AFTER, toast = T.toast, prod = T.prod;
  if (!T.live()) return;
  var F = window.TUFSA_FIRMA || {}, MAIL = F.epost || "support@tufs.se";

  /* ---------- raden överst ---------- */
  var bar = $(".demo-bar"); if (bar) { bar.innerHTML = "Fri frakt över " + T.FREE + " kr. Första storleksbytet är gratis.<span> 30 dagars öppet köp.</span>"; bar.classList.add("usp"); }

  /* ---------- frågor och svar: bara det som stämmer i en skarp butik ---------- */
  var FQ = T.D.FAQ.filter(function (q) { return T.has("pafyllning") || !/påfyllning/.test(q[0]); }).map(function (q) { return [q[0], q[1].replace(/ I visningsversionen stannar fotot[^.]*\./, "")]; });
  T.D.FAQ = FQ;

  /* ---------- butiken svarar inte ---------- */
  V.nere = function () {
    return '<div class="wrap nere"><header class="page-head"><span class="eyebrow">Butiken</span><h1>Butiken vilar en stund.</h1><p class="lead">Vi når inte sortimentet just nu. Det du har sparat och lagt i varukorgen ligger kvar.</p><div class="ctas"><button class="btn pri" data-act="reload">Försök igen</button><a class="btn ghost" href="#djurpasset">Till Djurpasset</a><a class="btn ghost" href="#journal">Läs i Journalen</a></div></header><div class="block tight"></div></div>';
  };

  /* ---------- ordrar: finns hos Shopify, inte på den här sidan ---------- */
  function kund() { return /^https:\/\//.test(F.kundsida || "") ? F.kundsida : "https://" + TS.domain.replace(/^https:\/\/|\/.*$/g, "") + "/account"; }
  T.orderHjalp = function () {
    var c = T.cur();
    return '<div class="ks-self sk-ord"><a href="' + esc(kund()) + '" rel="noopener"><b>Se mina ordrar</b><small>Logga in med e-posten du handlade med, så ser du alla ordrar och var paketen är.</small><span class="go">Öppna</span></a>' +
      '<button type="button" data-act="skByt"><b>Byt storlek</b><small>Första bytet är gratis. Vi föreslår storleken efter ' + esc(T.gen(c.name)) + ' mått och skickar en returetikett.</small><span class="go">Skriv till oss</span></button>' +
      '<a href="#angra"><b>Ångra ett köp</b><small>14 dagars ångerrätt och 30 dagars öppet köp på oanvända varor.</small><span class="go">Öppna</span></a></div>';
  };
  V.ordrar = function () {
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Ordrar och byten</span><h1>Följ paketet. Byt storlek.</h1><p class="lead">Länken i orderbekräftelsen visar alltid var paketet är. Här är genvägarna till allt annat.</p></header>' + T.orderHjalp() +
      '<section class="block"><div class="steps"><div><b>Välj ny storlek</b><span class="note">Storleksguiden räknar ut den från husdjurets mått.</span></div><div><b>Lämna paketet hos ombud</b><span class="note">Returetiketten kommer via mejl och kostar inget första gången.</span></div><div><b>Den nya storleken skickas</b><span class="note">Samma dag som returen skannas in hos ombudet.</span></div></div></section></div>';
  };
  ACT.skByt = function () {
    var c = T.cur(), m = c.ex ? "" : "\n\nHusdjur: " + c.name + ", " + T.breedName(c) + "\nBröst " + c.chest + " cm, hals " + c.neck + " cm, rygg " + c.back + " cm";
    T.mejla("Byta storlek", "Hej!\n\nJag vill byta storlek.\n\nOrdernummer: \nVara: \nStorlek jag fick: \nStorlek jag vill ha: " + m); toast("Ett färdigt mejl öppnas. Fyll i ordernumret och skicka.");
  };

  /* ---------- ångerblanketten: skickas som ett mejl, så att kunden har en egen kopia ---------- */
  var ag = null;
  function dag(d) { return d.toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" }); }
  V.angra = function () {
    var a = S.acct || {}, v = ag ? ag.v : {}, val = function (k, d) { return esc(v[k] || d || ""); };
    var top = ag && ag.sent === "sidan" ? '<section class="panel stack rg-sent" tabindex="-1"><span class="eyebrow">Skickat</span><h2>Vi har fått ditt ångermeddelande.</h2><p>En bekräftelse med datum och allt du skrev kommer till ' + esc(ag.v.e) + ', tillsammans med returadressen. Spara den som ditt kvitto.</p><p class="note">Skickat ' + esc(ag.nar) + ' för order ' + esc(ag.v.o) + '. Kom ingen bekräftelse? Titta i skräpposten, eller mejla ' + esc(MAIL) + '.</p><div class="acts"><button class="btn ghost sm" data-act="skAngKop">Kopiera texten</button><button class="btn ghost sm" data-act="rgPrint">Skriv ut kvittot</button></div></section>' : ag && ag.sent ? '<section class="panel stack rg-sent" tabindex="-1"><span class="eyebrow">Ett steg kvar</span><h2>Skicka mejlet, så är köpet ångrat.</h2><p>Blanketten ligger färdig i ditt mejlprogram. Datumet då du skickar den räknas. Spara mejlet som ditt kvitto.</p><div class="acts"><button class="btn pri sm" data-act="skAngIgen">Öppna mejlet igen</button><button class="btn ghost sm" data-act="skAngKop">Kopiera texten</button></div><p class="note">Öppnades inget mejl? Kopiera texten och skicka den till ' + esc(MAIL) + ".</p></section>" : "";
    return '<div class="wrap rg"><header class="page-head"><span class="eyebrow">Ångerblankett</span><h1>Ångra ett köp.</h1><p class="lead">Fyll i blanketten och skicka den till oss. Du behöver inte ange något skäl.</p></header>' + top +
      '<div class="rg-two"><form class="panel stack rg-form" data-act="skAng"><p>Jag meddelar härmed att jag frånträder mitt avtal om köp av följande varor:</p>' +
      '<label class="f" for="saO">Ordernummer<input class="field" id="saO" required maxlength="30" value="' + val("o") + '"><small class="note">Står i orderbekräftelsen.</small></label>' +
      '<label class="f" for="saV">Varor du ångrar<textarea class="field" id="saV" rows="3" required maxlength="600" placeholder="Till exempel: sele i storlek M, 1 st">' + val("w") + "</textarea></label>" +
      '<label class="f" for="saM">Mottagen den<input class="field" id="saM" type="date" value="' + val("m") + '"></label>' +
      '<div class="row"><label class="f" for="saN">Ditt namn<input class="field" id="saN" required maxlength="80" autocomplete="name" value="' + val("n", a.name) + '"></label><label class="f" for="saE">E-post<input class="field" id="saE" type="email" required maxlength="120" autocomplete="email" value="' + val("e", a.mail) + '"></label></div>' +
      '<label class="f" for="saA"><span>Din adress <small class="note">valfritt</small></span><input class="field" id="saA" maxlength="160" autocomplete="street-address" value="' + val("a") + '"></label>' +
      '<div class="acts"><button class="btn pri" id="saGo">Bekräfta ånger</button><button type="button" class="btn ghost" data-act="rgPrint">Skriv ut blanketten</button></div></form>' +
      '<aside class="stack rg-side"><div class="panel stack tint-sun"><h3>Bara fel storlek?</h3><p>Första storleksbytet är gratis, och du slipper betala returfrakten.</p><a class="btn pri sm" href="#ordrar">Byt storlek i stället</a></div>' +
      '<div class="panel stack tint-sage"><h3>Så går det till</h3><ol class="rg-ol"><li>Skicka blanketten. Vi svarar med returadressen.</li><li>Skicka tillbaka varan inom 14 dagar.</li><li>Pengarna kommer tillbaka på samma sätt som du betalade.</li></ol><p class="note">Läs mer om ångerrätt, returfrakt och undantag i <a href="#villkor/anger">villkoren</a>.</p></div></aside></div><div class="block tight"></div></div>';
  };
  AFTER.angra = function () { };
  ACT.skAng = function (f) {
    var g = function (id) { return $("#" + id, f).value.trim(); }, v = { o: g("saO"), w: g("saV"), m: g("saM"), n: g("saN"), e: g("saE"), a: g("saA") };
    ag = { v: v, sent: 1, t: "Till " + (F.namn || "Tufsa AB") + ", " + MAIL + "\n\nJag meddelar härmed att jag frånträder mitt avtal om köp av följande varor:\n" + v.w + "\n\nOrdernummer: " + v.o + (v.m ? "\nMottagen den: " + v.m : "") + "\nNamn: " + v.n + (v.a ? "\nAdress: " + v.a : "") + "\nE-post: " + v.e + "\nDatum: " + dag(new Date()) };
    var nu = new Date(); ag.nar0 = dag(nu) + " kl. " + nu.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" }); var klar = function (satt) { ag.sent = satt; ag.nar = ag.nar0; if (T.view().name !== "angra") return; T.render(); window.scrollTo(0, 0); var s = $(".rg-sent"); if (s) s.focus({ preventScroll: true }); };
    var brev = function () { klar("mejl"); T.mejla("Ånger av köp, order " + v.o, ag.t); };
    if (!T.mailOn()) { brev(); return; }
    var b = $("#saGo", f); if (b) { b.disabled = true; b.textContent = "Skickar…"; }
    T.track("Ångrade köp", { OrderNumber: v.o, ReturnBy: dag(new Date(nu.getTime() + 14 * 864e5)), Items: [{ ProductName: v.w, Quantity: "", ImageURL: "" }], Text: ag.t, Name: v.n, Address: v.a, Received: v.m, SentAt: nu.toISOString(), Sent: ag.nar0, OrderURL: window.TUFSA_ADR.abs("villkor/anger"), ReturnAddress: F.retur || F.adress || "" }, { service: true, mail: v.e })
      .then(function (ok) { if (ok) { klar("sidan"); return; } toast("Det gick inte att skicka härifrån. Skicka mejlet som öppnas i stället."); brev(); });
  };
  ACT.skAngIgen = function () { if (ag) T.mejla("Ånger av köp, order " + ag.v.o, ag.t); };
  ACT.skAngKop = function () { if (ag && navigator.clipboard) navigator.clipboard.writeText(ag.t).then(function () { toast("Texten är kopierad"); }, function () { toast("Det gick inte att kopiera här"); }); };

  /* ---------- Påfyllning utan prenumerationsapp: en påminnelse i kundens egen kalender ---------- */
  if (T.has("pafyllning")) return;
  function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dstr(d) { return new Date(d).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }); }
  function rulla(s) { var t = iso(new Date()); while (s.next < t) s.next = iso(plus(s.next, s.w * 7)); return s; }
  ACT.skStart = function (el) { var id = el.dataset.id, p = prod(id), w = T.fyll.vecka(p); S.subs.push({ id: id, w: w, sz: T.fyll.stl(p), next: iso(plus(new Date(), w * 7)), paused: false }); T.save(); T.render(); toast("Påminnelsen är sparad. Lägg den i kalendern också."); };
  ACT.skSlut = function (el) { var n = +el.dataset.n, s = S.subs.splice(n, 1)[0]; T.save(); T.render(); toast("Påminnelsen är borttagen här. Ta bort den i kalendern också.", function () { S.subs.splice(n, 0, s); T.save(); T.render(); }); };
  ACT.skKal = function (el) { var s = S.subs[+el.dataset.n], p = prod(s.id); T.kalender("tufsa-fyll-pa-" + s.id, p.n + ": dags att fylla på", "Beställ igen: " + window.TUFSA_ADR.abs("pafyllning"), s.next, "FREQ=WEEKLY;INTERVAL=" + s.w); };
  V.pafyllning = function () {
    var on = S.subs.map(function (s) { return s.id; }), alla = T.D.P.filter(function (p) { return p.sub && on.indexOf(p.id) < 0; }), list = T.pfList(alla), mina = S.subs.map(function (s, n) { return [s, n, prod(s.id)]; }).filter(function (x) { return x[2]; });
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Påfyllning</span><h1>Fyll på innan det tar slut.</h1><p class="lead">Välj hur ofta godis, tuggben, påsar eller kattsand brukar ta slut. Du får en påminnelse i din egen kalender och beställer igen med ett klick.</p></header>' + T.petRad({ cls: "lk-pets" }) +
      (mina.length ? '<section class="block tight"><div class="head"><div><span class="eyebrow">Dina påminnelser</span><h2>Aktiva just nu.</h2></div></div><div class="panel">' + mina.map(function (x) { var s = rulla(x[0]), p = x[2]; return '<div class="sub"><div class="th">' + T.thumb(p) + "</div><div><b>" + esc(p.n) + '</b><p class="note">' + [s.sz && s.sz !== "En storlek" ? esc(s.sz) : "", p.soldOut ? "slut i lager just nu" : T.fyll.pris(p, s.sz), T.fyll.varje(s.w)].filter(Boolean).join(", ") + "</p><p>Nästa påminnelse <b>" + dstr(s.next) + '</b>.</p></div><div class="acts">' + T.fyll.byt(s, x[1]) + (p.soldOut ? "" : '<button class="btn sm pri" data-act="cartPlus" data-id="' + p.id + '"' + (s.sz ? ' data-size="' + esc(s.sz) + '"' : "") + ">Beställ igen</button>") + '<button class="btn sm ghost" data-act="skKal" data-n="' + x[1] + '">Lägg i kalendern</button><button class="btn sm ghost" data-act="skSlut" data-n="' + x[1] + '">Ta bort</button></div></div>'; }).join("") + "</div></section>" : "") +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Går att fylla på</span><h2>Lägg till.</h2></div></div><div class="panel">' + (list.length ? list.map(function (p) { var f = T.fit(p, T.who(p)); return '<div class="sub"><a class="th" href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + T.thumb(p) + "</a><div><b>" + esc(p.n) + '</b><p class="note">' + T.fyll.pris(p, T.fyll.stl(p)) + "</p>" + (f.warn ? '<p class="fit warn">' + esc(f.warn) + "</p>" : T.fyll.racker(p)) + '</div><div class="acts">' + T.fyll.val(p) + '<button class="btn sm pri" data-act="skStart" data-id="' + p.id + '">Påminn mig</button></div></div>'; }).join("") : '<p class="note">' + (on.length ? "Du har påminnelser på allt som går att fylla på." : "Inget i butiken går att fylla på just nu.") + "</p>") + "</div>" + T.pfMer(alla) + "</section>" +
      '<div class="steps"><div><b>Välj intervall</b><span class="note">Från varje vecka till var åttonde.</span></div><div><b>Lägg i kalendern</b><span class="note">Fungerar i telefonen, Google Kalender och Outlook.</span></div><div><b>Beställ igen</b><span class="note">Ett klick. Inget skickas och inget dras utan att du beställer.</span></div></div>' + "</div>";
  };
})();
