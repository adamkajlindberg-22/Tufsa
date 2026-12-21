/* Tufsa – kundservice med e-post, presentkort och appmenyns provaval. Laddas sist och startar routern. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, modal = T.modal, render = T.render;

  /* ---------- appmenyn: Prova öppnar ett val ---------- */
  ACT.provaSheet = function () {
    modal('<span class="eyebrow">Prova innan du köper</span><h2>Vad vill du prova?</h2><div class="prova-pick">' +
      '<a href="#studion" data-act="aiOpen" data-v="djur" class="pp-ai"><img src="' + T.IMG + 'ai-doris-nord-sele.webp" alt="" loading="lazy"><span><b>Studion med AI</b><small>Ditt eget foto av husdjuret eller rummet. AI:n lägger in produkten, och du sparar före och efter.</small></span></a>' +
      '<a href="#provrummet"><img class="cut" src="' + T.IMG + 'c-nord-sele.webp" alt="" loading="lazy"><span><b>Provrummet</b><small>Selar, täcken och halsband på ditt husdjur, i alla färger.</small></span></a>' +
      '<a href="#provahemma"><img class="cut" src="' + T.IMG + 'c-moln-badd.webp" alt="" loading="lazy"><span><b>Prova hemma</b><small>Bäddar och klösträd i din egen bild, i rätt storlek.</small></span></a></div>', "prova-box");
  };

  /* ---------- KUNDSERVICE ---------- */
  var ks = { sent: false }, MAIL = "support@tufs.se";
  V.kundservice = function () {
    var c = T.cur();
    var self = [["ordrar", "Var är mitt paket?", "Följ ordern steg för steg."], ["ordrar", "Byta storlek", "Första bytet är gratis. Gör det själv på ett par klick."], ["storleksguiden", "Hitta rätt storlek", "Måttband och ras räcker."], ["villkor", "Retur och öppet köp", "30 dagars öppet köp, 14 dagars ångerrätt."]];
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kundservice</span><h1>Vi hjälper dig gärna.</h1><p class="lead">Nosa, vår AI-assistent, svarar direkt och dygnet runt på frågor om produkter, storlekar, frakt och husdjur. Gäller det en order mejlar du oss, så svarar vi inom ett dygn på vardagar.</p><p class="ex-note">Visningsversion: e-postadressen är inte aktiv än och formuläret skickar ingenting.</p></header>' +
      '<div class="ks-cards"><button class="ks-card pine" data-act="nosaOpen"><span class="pill ok">Svarar direkt</span><span class="ks-av"><svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg></span><b>Fråga Nosa</b><small>AI-assistent för produkter, verktyg, kost och skötsel.</small></button>' +
      '<a class="ks-card" href="mailto:' + MAIL + '"><span class="pill sun">Svar inom en vardag</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg><b>' + MAIL + '</b><small>Om ordrar, leveranser och reklamationer. Skriv gärna ordernumret.</small></a>' +
      '<a class="ks-card" href="#kundservice" data-act="ksJump"><span class="pill sun">Formulär</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 13.5h8M8 17h5"/></svg><b>Skriv till oss här</b><small>Samma sak som ett mejl, fast direkt på sidan.</small></a></div>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Fixa det själv</span><h2>Det vanligaste löser du på en minut.</h2></div></div><div class="ks-self">' + self.map(function (x) { return '<a href="#' + x[0] + '"><b>' + x[1] + "</b><small>" + x[2] + '</small><span class="go">Öppna</span></a>'; }).join("") + "</div></section>" +
      '<section class="block tight"><div class="two even"><div><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + '</div><div class="panel stack" id="ksForm" tabindex="-1">' + (ks.sent ? '<span class="eyebrow">Skickat</span><h2>Tack, så här ser kvittot ut.</h2><p>I butiken får du ett mejl från ' + MAIL + ' med ärendenummer, och svar inom ett dygn. Visningsversion: meddelandet skickades inte.</p><div><button class="btn ghost sm" data-act="ksNew">Skriv ett nytt meddelande</button></div>' :
      '<span class="eyebrow">Skriv till oss</span><h2>Berätta vad det gäller.</h2><form class="stack" data-act="ksSend"><label class="f" for="ksAm">Ämne<select class="field" id="ksAm"><option>En order eller leverans</option><option>Storlek och passform</option><option>En produkt</option><option>Mitt konto</option><option>Något annat</option></select></label><div class="row"><label class="f" for="ksMail">E-post<input class="field" id="ksMail" type="email" required autocomplete="email" value="' + esc(S.acct ? S.acct.mail : S.mail || "") + '"></label><label class="f" for="ksNr">Ordernummer, om du har<input class="field" id="ksNr" maxlength="20" placeholder="TU-123456" value="' + esc(S.orders[0] ? S.orders[0].nr : "") + '"></label></div><label class="f" for="ksTx">Meddelande<textarea class="field" id="ksTx" rows="4" required maxlength="1500" placeholder="Hej! Selen till ' + esc(c.name) + ' …"></textarea></label><button class="btn pri">Skicka meddelandet</button><p class="note">Visningsversion: inget skickas.</p></form>') + "</div></div></section>" +
      '<section class="block tight"><a class="panel kjump" href="#nosa"><span><b>Undrar du något annat?</b><small>Nosa känner sortimentet och ' + esc(T.gen(c.name)) + ' mått, och svarar på frågor om kost, skötsel och träning. Nosa är en AI och kan ha fel.</small></span><span class="go">Fråga Nosa</span></a></section></div>';
  };
  ACT.ksJump = function () { var b = $("#ksForm"); if (!b) return; b.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); try { b.focus({ preventScroll: true }); } catch (e) { } };
  ACT.ksSend = function (f) { ks.sent = true; render(); var b = $("#ksForm"); if (b) b.focus(); toast("Meddelandet är klart. Visningsversion: inget skickades."); };
  ACT.ksNew = function () { ks.sent = false; render(); };

  /* ---------- PRESENTKORT ---------- */
  var AMTS = [200, 300, 500, 1000], gc = { amt: 500, own: "", to: "", from: "", msg: "" };
  function amt() { var o = Math.round(parseFloat(String(gc.own).replace(",", ".")) || 0); return gc.own !== "" ? o : gc.amt; }
  function okAmt(a) { return a >= 100 && a <= 5000; }
  function gcCard() {
    var a = amt();
    return '<div class="gcard" data-tilt="10"><i class="gc-sun"></i><i class="gc-rib"></i><svg class="gc-paw" viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg><span class="gc-wm">tufsa</span><span class="gc-l">Presentkort</span><span class="gc-a" id="gcA">' + (okAmt(a) ? kr(a) : "– kr") + '</span><span class="gc-to" id="gcTo">' + (gc.to ? "Till " + esc(gc.to) : "Till någon som har ett husdjur") + '</span><span class="gc-msg" id="gcMsg">' + esc(gc.msg || "") + '</span><span class="gc-from" id="gcFrom">' + (gc.from ? "Från " + esc(gc.from) : "") + "</span></div>";
  }
  V.presentkort = function () {
    var a = amt();
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Presentkort</span><h1>Låt dem välja själva.</h1><p class="lead">Ett presentkort på valfritt belopp, med din egen hälsning. Gäller i två år i hela butiken, även porträtt och graverade ID-brickor från Studion.</p></header>' +
      '<div class="two gc-two"><div class="gc-stage float-scene">' + gcCard() + '<p class="note" style="text-align:center">Kortet uppdateras medan du skriver.</p></div><div class="panel stack"><div><b class="hm-l">Belopp</b><div class="chips">' + AMTS.map(function (x) { return '<button class="chip" data-act="gcAmt" data-v="' + x + '" aria-pressed="' + (gc.own === "" && gc.amt === x) + '">' + kr(x) + "</button>"; }).join("") + '</div></div><label class="f" for="gcOwn">Eget belopp, 100–5 000 kr<input class="field" id="gcOwn" inputmode="numeric" data-on="gcIn" value="' + esc(gc.own) + '" placeholder="Till exempel 750"></label>' +
      '<div class="row"><label class="f" for="gcToIn">Till<input class="field" id="gcToIn" data-on="gcIn" maxlength="30" value="' + esc(gc.to) + '" placeholder="Mottagarens namn"></label><label class="f" for="gcFromIn">Från<input class="field" id="gcFromIn" data-on="gcIn" maxlength="30" value="' + esc(gc.from) + '" placeholder="Ditt namn"></label></div>' +
      '<label class="f" for="gcMsgIn">Hälsning<textarea class="field" id="gcMsgIn" data-on="gcIn" rows="3" maxlength="140" placeholder="Grattis! Nu får Doris välja en ny bädd.">' + esc(gc.msg) + '</textarea></label>' +
      '<button class="btn pri" data-act="gcAdd" id="gcGo"' + (okAmt(a) ? "" : " disabled") + ">Lägg i varukorgen · " + (okAmt(a) ? kr(a) : "välj belopp") + '</button><p class="note">Du får presentkortet som pdf via e-post direkt efter köpet, så du kan skicka eller skriva ut det själv. Ingen frakt. Visningsversion: inget skickas.</p></div></div>' +
      '<section class="block tight"><div class="steps"><div><b>Välj belopp och skriv en hälsning</b><span class="note">Kortet visar exakt hur det kommer att se ut.</span></div><div><b>Du får en pdf via e-post</b><span class="note">Skicka den vidare eller skriv ut den.</span></div><div><b>Mottagaren handlar fritt</b><span class="note">Koden dras av i kassan. Resten finns kvar till nästa gång.</span></div></div></section></div>';
  };
  ACT.gcAmt = function (el) { gc.amt = +el.dataset.v; gc.own = ""; render(); };
  ON.gcIn = function (el) {
    var k = { gcOwn: "own", gcToIn: "to", gcFromIn: "from", gcMsgIn: "msg" }[el.id]; if (!k) return; gc[k] = el.value;
    var a = amt(), ok = okAmt(a);
    $("#gcA").textContent = ok ? kr(a) : "– kr"; $("#gcTo").textContent = gc.to ? "Till " + gc.to : "Till någon som har ett husdjur"; $("#gcMsg").textContent = gc.msg; $("#gcFrom").textContent = gc.from ? "Från " + gc.from : "";
    var b = $("#gcGo"); b.disabled = !ok; b.textContent = "Lägg i varukorgen · " + (ok ? kr(a) : "välj belopp");
    if (k === "own") T.$$("[data-act=gcAmt]").forEach(function (x) { x.setAttribute("aria-pressed", String(gc.own === "" && gc.amt === +x.dataset.v)); });
  };
  ACT.gcAdd = function () {
    var a = amt(); if (!okAmt(a)) { toast("Välj ett belopp mellan 100 och 5 000 kr"); return; }
    var note = [gc.to ? "Till " + gc.to.trim() : "", gc.from ? "från " + gc.from.trim() : ""].filter(Boolean).join(", ") || null;
    T.addCart("presentkort", 0, null, note, false, a);
  };

  /* sista skriptet: nu finns alla vyer. Med en Shopify-butik väntar vi in sortimentet först. */
  if (window.TS && TS.on) {
    var mainEl = document.getElementById("main");
    if (mainEl) mainEl.innerHTML = '<div class="wrap"><header class="page-head"><span class="eyebrow">Butiken</span><h1>Hämtar sortimentet…</h1></header></div>';
    TS.ready.then(function (ok) {
      var S = T.S;
      if (ok) {
        /* varor och önskemål som inte finns i butiken tas bort */
        S.cart = S.cart.filter(function (i) { return i.id === "presentkort" || T.D.P.some(function (p) { return p.id === i.id; }); });
        S.fav = S.fav.filter(function (id) { return T.D.P.some(function (p) { return p.id === id; }); });
        T.chrome();
      } else T.toast("Butiken gick inte att nå. Exempelsortimentet visas i stället.");
      T.route();
    });
  } else T.route();
})();
