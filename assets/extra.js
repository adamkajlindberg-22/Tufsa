/* Tufsa – kundservice, presentkort och appmenyns provaval. Laddas sist och startar routern. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, modal = T.modal, render = T.render;

  /* ---------- appmenyn: Prova öppnar ett val ---------- */
  ACT.provaSheet = function () {
    modal('<span class="eyebrow">Prova innan du köper</span><h2>Vad vill du prova?</h2><div class="prova-pick">' +
      '<a href="#studion" data-act="aiOpen" data-v="djur" class="pp-ai"><img src="' + T.IMG + 'ai-doris-nord-sele.webp" alt="" loading="lazy"><span><b>Studion med AI</b><small>Ditt eget foto av djuret eller rummet. AI:n lägger in produkten, och du sparar före och efter.</small></span></a>' +
      '<a href="#provrummet"><img class="cut" src="' + T.IMG + 'c-nord-sele.webp" alt="" loading="lazy"><span><b>Provrummet</b><small>Selar, täcken och halsband på ditt djur, i alla färger.</small></span></a>' +
      '<a href="#provahemma"><img class="cut" src="' + T.IMG + 'c-moln-badd.webp" alt="" loading="lazy"><span><b>Prova hemma</b><small>Bäddar och klösträd i din egen bild, i rätt storlek.</small></span></a></div>', "prova-box");
  };

  /* ---------- KUNDSERVICE ---------- */
  function hours(d) { var w = d.getDay(), h = d.getHours() + d.getMinutes() / 60; return w % 6 ? h >= 8 && h < 20 : h >= 10 && h < 16; }
  function openText() {
    var d = new Date(); if (hours(d)) return ["ok", "Öppet nu, svarar oftast inom 5 minuter"];
    var w = d.getDay(), h = d.getHours(), wk = function (x) { return x % 6; };
    if (wk(w) && h < 8) return ["sun", "Öppnar kl. 8 i dag"]; if (!wk(w) && h < 10) return ["sun", "Öppnar kl. 10 i dag"];
    return ["sun", "Öppnar kl. " + (wk((w + 1) % 7) ? "8" : "10") + " i morgon"];
  }
  var ks = { sent: false, chat: [] };
  V.kundservice = function () {
    var o = openText(), c = T.cur();
    var self = [["ordrar", "Var är mitt paket?", "Följ ordern steg för steg."], ["ordrar", "Byta storlek", "Första bytet är gratis. Gör det själv på ett par klick."], ["storleksguiden", "Hitta rätt storlek", "Måttband och ras räcker."], ["villkor", "Retur och öppet köp", "30 dagars öppet köp, 14 dagars ångerrätt."]];
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kundservice</span><h1>Vi hjälper dig gärna.</h1><p class="lead">Människor som kan djur svarar i chatt och telefon. Vardagar 8–20, helger 10–16.</p><p class="ex-note">Visningsversion: chatt, telefon och e-post är exempel. Ingen kundtjänst är kopplad, så ingen svarar här.</p></header>' +
      '<div class="ks-cards"><button class="ks-card pine" data-act="ksChat"><span class="pill ' + o[0] + '">' + o[1] + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H10l-5 4z"/><path d="M9 10.5h6M9 13h4"/></svg><b>Chatta med oss</b><small>En person svarar, inte en robot.</small></button>' +
      '<div class="ks-card"><span class="pill sun">Exempelnummer</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h3l1.500 4-2 1.200a10 10 0 0 0 5.800 5.800L16 13l4 1.500v3A2.500 2.500 0 0 1 17.500 20 14 14 0 0 1 4 6.500 2.500 2.500 0 0 1 6.500 4z"/></svg><b>08-000 00 00</b><small>Vardagar 8–20, helger 10–16. Ingen köavgift.</small></div>' +
      '<a class="ks-card" href="#kundservice" data-act="ksJump"><span class="pill sun">Svar inom ett dygn</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg><b>Skriv till oss</b><small>Bifoga ordernumret, så går det fortare.</small></a></div>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Fixa det själv</span><h2>Det vanligaste löser du på en minut.</h2></div></div><div class="ks-self">' + self.map(function (x) { return '<a href="#' + x[0] + '"><b>' + x[1] + "</b><small>" + x[2] + '</small><span class="go">Öppna</span></a>'; }).join("") + "</div></section>" +
      '<section class="block tight"><div class="two even"><div><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + '</div><div class="panel stack" id="ksForm" tabindex="-1">' + (ks.sent ? '<span class="eyebrow">Skickat</span><h2>Tack, så här ser kvittot ut.</h2><p>I butiken får du ett mejl med ärendenummer och svar inom ett dygn. Visningsversion: meddelandet skickades inte.</p><div><button class="btn ghost sm" data-act="ksNew">Skriv ett nytt meddelande</button></div>' :
      '<span class="eyebrow">Skriv till oss</span><h2>Berätta vad det gäller.</h2><form class="stack" data-act="ksSend"><label class="f" for="ksAm">Ämne<select class="field" id="ksAm"><option>En order eller leverans</option><option>Storlek och passform</option><option>En produkt</option><option>Mitt konto</option><option>Något annat</option></select></label><div class="row"><label class="f" for="ksMail">E-post<input class="field" id="ksMail" type="email" required autocomplete="email" value="' + esc(S.acct ? S.acct.mail : S.mail || "") + '"></label><label class="f" for="ksNr">Ordernummer, om du har<input class="field" id="ksNr" maxlength="20" placeholder="TU-123456" value="' + esc(S.orders[0] ? S.orders[0].nr : "") + '"></label></div><label class="f" for="ksTx">Meddelande<textarea class="field" id="ksTx" rows="4" required maxlength="1500" placeholder="Hej! Selen till ' + esc(c.name) + ' …"></textarea></label><button class="btn pri">Skicka meddelandet</button><p class="note">Visningsversion: inget skickas.</p></form>') + "</div></div></section>" +
      '<section class="block tight"><a class="panel kjump" href="#djurguiden"><span><b>Snabba produktfrågor dygnet runt</b><small>AI-djurguiden känner sortimentet och ' + esc(T.gen(c.name)) + ' mått. Den är en AI och kan ha fel.</small></span><span class="go">AI-djurguiden</span></a></section></div>';
  };
  ACT.ksJump = function () { var b = $("#ksForm"); if (!b) return; b.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); try { b.focus({ preventScroll: true }); } catch (e) { } };
  ACT.ksSend = function (f) { ks.sent = true; render(); var b = $("#ksForm"); if (b) b.focus(); toast("Meddelandet är klart. Visningsversion: inget skickades."); };
  ACT.ksNew = function () { ks.sent = false; render(); };
  function chatHtml() {
    return '<div class="ks-chat"><div class="ks-top"><span class="ks-av">' + '<svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg></span><span><b>Tufsa kundservice</b><small>' + esc(openText()[1]) + '</small></span></div><div class="msgs" id="ksMsgs" aria-live="polite"><div class="msg ai">Hej! Vad kan vi hjälpa dig och ' + esc(T.cur().name) + " med?</div>" +
      ks.chat.map(function (m) { return '<div class="msg ' + (m[0] === "me" ? "me" : "alert") + '">' + esc(m[1]) + "</div>"; }).join("") + '</div><form class="chat-in" data-act="ksMsg"><input class="field" id="ksIn" aria-label="Ditt meddelande" placeholder="Skriv ett meddelande" maxlength="500" autocomplete="off"><button class="btn pri">Skicka</button></form><p class="note">Visningsversion: ingen kundtjänst är kopplad, så ingen person svarar här.</p></div>';
  }
  ACT.ksChat = function () { modal('<span class="eyebrow">Chatt</span><h2>Prata med oss.</h2>' + chatHtml(), "ks-box"); var i = $("#ksIn"); if (i) i.focus(); };
  ACT.ksMsg = function (f) {
    var i = $("#ksIn", f), v = (i.value || "").trim(); if (!v) return;
    ks.chat.push(["me", v]);
    if (ks.chat.filter(function (m) { return m[0] === "me"; }).length === 1) ks.chat.push(["sys", "Visningsversion: här skulle en person på kundservice svara, oftast inom fem minuter. Ingen kundtjänst är kopplad i den här versionen. För snabba produktfrågor kan du använda AI-djurguiden."]);
    var box = $(".ks-chat"); if (box) { box.outerHTML = chatHtml(); var n = $("#ksIn"); if (n) n.focus(); var m = $("#ksMsgs"); if (m) m.scrollTop = m.scrollHeight; }
  };

  /* ---------- PRESENTKORT ---------- */
  var AMTS = [200, 300, 500, 1000], gc = { amt: 500, own: "", to: "", from: "", msg: "" };
  function amt() { var o = Math.round(parseFloat(String(gc.own).replace(",", ".")) || 0); return gc.own !== "" ? o : gc.amt; }
  function okAmt(a) { return a >= 100 && a <= 5000; }
  function gcCard() {
    var a = amt();
    return '<div class="gcard" data-tilt="10"><i class="gc-sun"></i><i class="gc-rib"></i><svg class="gc-paw" viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg><span class="gc-wm">tufsa</span><span class="gc-l">Presentkort</span><span class="gc-a" id="gcA">' + (okAmt(a) ? kr(a) : "– kr") + '</span><span class="gc-to" id="gcTo">' + (gc.to ? "Till " + esc(gc.to) : "Till någon som har ett djur") + '</span><span class="gc-msg" id="gcMsg">' + esc(gc.msg || "") + '</span><span class="gc-from" id="gcFrom">' + (gc.from ? "Från " + esc(gc.from) : "") + "</span></div>";
  }
  V.presentkort = function () {
    var a = amt();
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Presentkort</span><h1>Låt dem välja själva.</h1><p class="lead">Ett presentkort på valfritt belopp, med din egen hälsning. Gäller i två år i hela butiken, även porträtt och graverade ID-brickor från Studion.</p></header>' +
      '<div class="two gc-two"><div class="gc-stage float-scene">' + gcCard() + '<p class="note" style="text-align:center">Kortet uppdateras medan du skriver.</p></div><div class="panel stack"><div><b class="hm-l">Belopp</b><div class="chips">' + AMTS.map(function (x) { return '<button class="chip" data-act="gcAmt" data-v="' + x + '" aria-pressed="' + (gc.own === "" && gc.amt === x) + '">' + kr(x) + "</button>"; }).join("") + '</div></div><label class="f" for="gcOwn">Eget belopp, 100–5 000 kr<input class="field" id="gcOwn" inputmode="numeric" data-on="gcIn" value="' + esc(gc.own) + '" placeholder="Till exempel 750"></label>' +
      '<div class="row"><label class="f" for="gcToIn">Till<input class="field" id="gcToIn" data-on="gcIn" maxlength="30" value="' + esc(gc.to) + '" placeholder="Mottagarens namn"></label><label class="f" for="gcFromIn">Från<input class="field" id="gcFromIn" data-on="gcIn" maxlength="30" value="' + esc(gc.from) + '" placeholder="Ditt namn"></label></div>' +
      '<label class="f" for="gcMsgIn">Hälsning<textarea class="field" id="gcMsgIn" data-on="gcIn" rows="3" maxlength="140" placeholder="Grattis! Nu får Doris välja en ny bädd.">' + esc(gc.msg) + '</textarea></label>' +
      '<button class="btn pri" data-act="gcAdd" id="gcGo"' + (okAmt(a) ? "" : " disabled") + ">Lägg i varukorgen · " + (okAmt(a) ? kr(a) : "välj belopp") + '</button><p class="note">Du får presentkortet som pdf med e-post direkt efter köpet, så du kan skicka eller skriva ut det själv. Ingen frakt. Visningsversion: inget skickas.</p></div></div>' +
      '<section class="block tight"><div class="steps"><div><b>Välj belopp och skriv en hälsning</b><span class="note">Kortet visar exakt hur det kommer att se ut.</span></div><div><b>Du får en pdf med e-post</b><span class="note">Skicka den vidare eller skriv ut den.</span></div><div><b>Mottagaren handlar fritt</b><span class="note">Koden dras av i kassan. Resten finns kvar till nästa gång.</span></div></div></section></div>';
  };
  ACT.gcAmt = function (el) { gc.amt = +el.dataset.v; gc.own = ""; render(); };
  ON.gcIn = function (el) {
    var k = { gcOwn: "own", gcToIn: "to", gcFromIn: "from", gcMsgIn: "msg" }[el.id]; if (!k) return; gc[k] = el.value;
    var a = amt(), ok = okAmt(a);
    $("#gcA").textContent = ok ? kr(a) : "– kr"; $("#gcTo").textContent = gc.to ? "Till " + gc.to : "Till någon som har ett djur"; $("#gcMsg").textContent = gc.msg; $("#gcFrom").textContent = gc.from ? "Från " + gc.from : "";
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
