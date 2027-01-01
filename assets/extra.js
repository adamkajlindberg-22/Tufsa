/* Tufsa – kundservice med e-post, och presentkort. Laddas sist och startar routern. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, modal = T.modal, render = T.render;

  /* ---------- KUNDSERVICE ---------- */
  var ks = { sent: false }, MAIL = "support@tufs.se";
  V.kundservice = function () {
    var c = T.cur();
    var self = [["ordrar", "Var är mitt paket?", "Följ ordern steg för steg."], ["ordrar", "Byta storlek", "Första bytet är gratis. Gör det själv på ett par klick."], ["storleksguiden", "Hitta rätt storlek", "Måttband och ras räcker."], ["villkor", "Retur och öppet köp", "30 dagars öppet köp, 14 dagars ångerrätt."]];
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Kundservice</span><h1>Vi hjälper dig gärna.</h1><p class="lead">Nosa, vår AI-assistent, svarar direkt och dygnet runt på frågor om produkter, storlekar, frakt och husdjur. Gäller det en order mejlar du oss, så svarar vi inom ett dygn på vardagar.</p>' + (T.live() ? "" : '<p class="ex-note">Visningsversion: e-postadressen är inte aktiv än och formuläret skickar ingenting.</p>') + '</header>' +
      '<div class="ks-cards"><button class="ks-card pine" data-act="nosaOpen"><span class="pill ok">Svarar direkt</span><span class="ks-av"><svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg></span><b>Fråga Nosa</b><small>AI-assistent för produkter, verktyg, kost och skötsel.</small></button>' +
      '<a class="ks-card" href="mailto:' + MAIL + '"><span class="pill sun">Svar inom ett dygn på vardagar</span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg><b>' + MAIL + '</b><small>Om ordrar, leveranser och reklamationer. Skriv gärna ordernumret.</small></a>' +
      '<a class="ks-card" href="#kundservice" data-act="ksJump"><span class="pill sun">Formulär</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 13.5h8M8 17h5"/></svg><b>Skriv till oss här</b><small>Samma sak som ett mejl, fast direkt på sidan.</small></a></div>' +
      '<section class="block tight"><div class="head"><div><span class="eyebrow">Fixa det själv</span><h2>Det vanligaste löser du på en minut.</h2></div></div><div class="ks-self">' + self.map(function (x) { return '<a href="#' + x[0] + '"><b>' + x[1] + "</b><small>" + x[2] + '</small><span class="go">Öppna</span></a>'; }).join("") + "</div></section>" +
      '<section class="block tight"><div class="two even"><div><div class="head"><div><span class="eyebrow">Frågor och svar</span><h2>Bra att veta.</h2></div></div>' + T.faq(D.FAQ) + '</div><div class="panel stack" id="ksForm" tabindex="-1">' + (ks.sent && T.live() ? '<span class="eyebrow">Ett steg kvar</span><h2>Skicka mejlet, så är det klart.</h2><p>Ditt meddelande ligger färdigt i ditt mejlprogram. Tryck på Skicka där, så svarar vi inom ett dygn på vardagar.</p><p class="note">Öppnades inget mejl? Skriv till <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p><div class="acts"><button class="btn pri sm" data-act="ksOpen">Öppna mejlet igen</button><button class="btn ghost sm" data-act="ksNew">Skriv ett nytt meddelande</button></div>' : ks.sent ? '<span class="eyebrow">Skickat</span><h2>Tack, så här ser kvittot ut.</h2><p>I butiken får du ett mejl från ' + MAIL + ' med ärendenummer, och svar inom ett dygn på vardagar. Visningsversion: meddelandet skickades inte.</p><div><button class="btn ghost sm" data-act="ksNew">Skriv ett nytt meddelande</button></div>' :
      '<span class="eyebrow">Skriv till oss</span><h2>Berätta vad det gäller.</h2><form class="stack" data-act="ksSend"><label class="f" for="ksAm">Ämne<select class="field" id="ksAm"><option>En order eller leverans</option><option>Storlek och passform</option><option>En produkt</option><option>Mitt konto</option><option>Något annat</option></select></label><div class="row"><label class="f" for="ksMail">E-post<input class="field" id="ksMail" type="email" required autocomplete="email" value="' + esc(S.acct ? S.acct.mail : S.mail || "") + '"></label><label class="f" for="ksNr"><span>Ordernummer <small class="note">valfritt</small></span><input class="field" id="ksNr" maxlength="20" placeholder="TU-123456" value="' + esc(S.orders[0] ? S.orders[0].nr : "") + '"></label></div><label class="f" for="ksTx">Meddelande<textarea class="field" id="ksTx" rows="4" required maxlength="1500" placeholder="Hej! Selen till ' + esc(c.name) + ' …"></textarea></label><button class="btn pri">' + (T.live() ? "Öppna som mejl" : "Skicka meddelandet") + '</button><p class="note">' + (T.live() ? "Meddelandet öppnas färdigt i ditt mejlprogram, så att du har en kopia." : "Visningsversion: inget skickas.") + '</p></form>') + "</div></div></section>" +
      '<section class="block tight"><a class="panel kjump" href="#nosa"><span><b>Undrar du något annat?</b><small>Nosa känner sortimentet och ' + esc(T.gen(c.name)) + ' mått, och svarar på frågor om kost, skötsel och träning. Nosa är en AI och kan ha fel.</small></span><span class="go">Fråga Nosa</span></a></section></div>';
  };
  ACT.ksJump = function () { var b = $("#ksForm"); if (!b) return; b.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); try { b.focus({ preventScroll: true }); } catch (e) { } };
  ACT.ksOpen = function () { if (ks.m) T.mejla(ks.m[0], ks.m[1]); };
  ACT.ksSend = function (f) {
    if (T.live()) {
      var g = function (id) { var e = $("#" + id, f); return e ? e.value.trim() : ""; };
      ks.m = [g("ksAm") + (g("ksNr") ? ", order " + g("ksNr") : ""), g("ksTx") + "\n\nE-post: " + g("ksMail") + (g("ksNr") ? "\nOrdernummer: " + g("ksNr") : "")];
      ks.sent = true; render(); var k = $("#ksForm"); if (k) k.focus(); T.mejla(ks.m[0], ks.m[1]); return;
    }
    ks.sent = true; render(); var b = $("#ksForm"); if (b) b.focus(); toast("Meddelandet är klart. Visningsversion: inget skickades."); };
  ACT.ksNew = function () { ks.sent = false; render(); };

  /* ---------- PRESENTKORT ---------- */
  var AMTS = [200, 300, 500, 1000], gc = { amt: 500, own: "", to: "", from: "", msg: "", mail: "" };
  function amts() { return T.live() && TS.gift ? TS.gift.variants.filter(function (v) { return v.ok; }).map(function (v) { return v.pr; }) : AMTS; }
  function amt() { if (T.live() && amts().indexOf(gc.amt) < 0) gc.amt = amts()[0] || 0; var s = String(gc.own).replace(/[\s\u00a0]|kr.*$/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."), o = Math.round(parseFloat(s) || 0); return gc.own !== "" ? o : gc.amt; }
  function okAmt(a) { return T.live() ? a > 0 : a >= 100 && a <= 5000; }
  function gcCard() {
    var a = amt();
    return '<div class="gcard" data-tilt="10"><i class="gc-sun"></i><i class="gc-rib"></i><svg class="gc-paw" viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + '</svg><span class="gc-wm">tufsa</span><span class="gc-l">Presentkort</span><span class="gc-a" id="gcA">' + (okAmt(a) ? kr(a) : "– kr") + '</span><span class="gc-to" id="gcTo">' + (gc.to ? "Till " + esc(gc.to) : "Till en djurvän") + '</span><span class="gc-msg" id="gcMsg">' + esc(gc.msg || "") + '</span><span class="gc-from" id="gcFrom">' + (gc.from ? "Från " + esc(gc.from) : "") + "</span></div>";
  }
  V.presentkort = function () {
    if (!T.has("presentkort")) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Presentkort</span><h1>Presentkort säljs inte just nu.</h1><p class="lead">Skicka en önskelista i stället, så ser den som ska ge bort något rätt storlek direkt.</p><div class="ctas"><a class="btn pri" href="#onskelista">Till önskelistan</a><a class="btn ghost" href="#butik">Till butiken</a></div></header><div class="block tight"></div></div>';
    var lv = T.live();
    var a = amt();
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Presentkort</span><h1>Låt dem välja själva.</h1><p class="lead">' + (lv ? "Ett presentkort" : "Ett presentkort på valfritt belopp") + ' med din egen hälsning. Gäller i två år i hela butiken' + (T.has("personligt") ? ", även porträtt och graverade ID-brickor" : "") + '.</p></header>' +
      '<div class="two gc-two"><div class="gc-stage float-scene">' + gcCard() + '<p class="note" style="text-align:center">Kortet uppdateras medan du skriver.</p></div><div class="panel stack"><div><b class="hm-l">Belopp</b><div class="chips">' + amts().map(function (x) { return '<button class="chip" data-act="gcAmt" data-v="' + x + '" aria-pressed="' + (gc.own === "" && gc.amt === x) + '">' + kr(x) + "</button>"; }).join("") + '</div></div>' + (lv ? "" : '<label class="f" for="gcOwn">Eget belopp, 100–5 000 kr<input class="field" id="gcOwn" inputmode="numeric" data-on="gcIn" value="' + esc(gc.own) + '" placeholder="Till exempel 750"></label>') +
      '<div class="row"><label class="f" for="gcToIn">Till<input class="field" id="gcToIn" data-on="gcIn" maxlength="30" value="' + esc(gc.to) + '" placeholder="Namn"></label><label class="f" for="gcFromIn">Från<input class="field" id="gcFromIn" data-on="gcIn" maxlength="30" value="' + esc(gc.from) + '" placeholder="Ditt namn"></label></div>' +
      '<label class="f" for="gcMsgIn">Hälsning<textarea class="field" id="gcMsgIn" data-on="gcIn" rows="3" maxlength="140" placeholder="Grattis! Nu får Doris välja en ny bädd.">' + esc(gc.msg) + '</textarea></label>' +
      '<label class="f" for="gcMailIn">Mottagarens e-post, om vi ska skicka kortet dit<input class="field" id="gcMailIn" type="email" data-on="gcIn" maxlength="120" value="' + esc(gc.mail) + '" placeholder="Lämna tomt om du vill ge det själv"></label>' +
      '<button class="btn pri" data-act="gcAdd" id="gcGo"' + (okAmt(a) ? "" : " disabled") + ">Lägg i varukorgen · " + (okAmt(a) ? kr(a) : "välj belopp") + '</button><p class="note">Presentkortet kommer via e-post direkt efter köpet, till dig eller till mottagaren. Ingen frakt.' + (lv ? "" : " Visningsversion: inget skickas.") + '</p></div></div>' +
      '<section class="block tight"><div class="steps"><div><b>Välj belopp och skriv en hälsning</b><span class="note">Hälsningen följer med i mejlet till mottagaren.</span></div><div><b>Kortet kommer via e-post</b><span class="note">Direkt till mottagaren, eller till dig om du vill ge det själv.</span></div><div><b>Mottagaren handlar fritt</b><span class="note">Koden dras av i kassan. Resten finns kvar till nästa gång.</span></div></div></section></div>';
  };
  ACT.gcAmt = function (el) { gc.amt = +el.dataset.v; gc.own = ""; render(); };
  ON.gcIn = function (el) {
    var k = { gcOwn: "own", gcToIn: "to", gcFromIn: "from", gcMsgIn: "msg", gcMailIn: "mail" }[el.id]; if (!k) return; gc[k] = el.value;
    var a = amt(), ok = okAmt(a);
    $("#gcA").textContent = ok ? kr(a) : "– kr"; $("#gcTo").textContent = gc.to ? "Till " + gc.to : "Till en djurvän"; $("#gcMsg").textContent = gc.msg; $("#gcFrom").textContent = gc.from ? "Från " + gc.from : "";
    var b = $("#gcGo"); b.disabled = !ok; b.textContent = "Lägg i varukorgen · " + (ok ? kr(a) : "välj belopp");
    if (k === "own") T.$$("[data-act=gcAmt]").forEach(function (x) { x.setAttribute("aria-pressed", String(gc.own === "" && gc.amt === +x.dataset.v)); });
  };
  ACT.gcAdd = function () {
    var a = amt(); if (!okAmt(a)) { toast("Välj ett belopp mellan 100 och 5 000 kr"); return; }
    var till = gc.to.trim(), fran = gc.from.trim(), msg = gc.msg.trim(), mail = gc.mail.trim(), falt = $("#gcMailIn");
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { T.felVid(falt, "Skriv hela e-postadressen, till exempel namn@exempel.se"); return; }
    var note = [[till ? "Till " + till : "", fran ? (till ? "från " : "Från ") + fran : ""].filter(Boolean).join(", "), msg ? "”" + msg + "”" : "", mail ? "Skickas till " + mail : ""].filter(Boolean).join(" · ") || null;
    T.addCart("presentkort", 0, null, note, false, a, undefined, note ? { to: till, from: fran, msg: msg, mail: mail } : undefined);
  };

  /* Varor som inte längre säljs tas bort ur varukorg och listor, men först när hela sortimentet är hämtat och färskt.
     Färgen följer namnet: byter butiken ordning på färgerna får kunden ändå den färg som valdes. */
  function stada() {
    if (!TS.on || TS.down || !TS.hel || TS.delvis || TS.stale) return;
    var n0 = S.cart.length, p0 = JSON.stringify(S.cart);
    S.cart = S.cart.filter(function (i) {
      if (i.id === "presentkort") return !T.live() || !!TS.gift && TS.gift.variants.some(function (v) { return v.pr === i.amt; });
      var p = T.prod(i.id); if (!p) return false;
      if (i.cn && (!p.col[i.ci] || p.col[i.ci].n !== i.cn)) { var k = p.col.map(function (c) { return c.n; }).indexOf(i.cn); if (k < 0) return false; i.ci = k; }
      if (i.ci >= p.col.length) return false;
      return !p.sizes || !i.size || p.sizes.indexOf(i.size) >= 0;
    });
    S.fav = S.fav.filter(T.prod); S.watch = S.watch.filter(T.prod);
    var bort = n0 - S.cart.length; if (bort || JSON.stringify(S.cart) !== p0) T.save();
    if (bort) toast(bort === 1 ? "En vara i varukorgen finns inte längre och är borttagen" : bort + " varor i varukorgen finns inte längre och är borttagna");
    T.chrome();
  }

  /* sista skriptet: nu finns alla vyer. Med en Shopify-butik ritas det som går direkt, och resten när varorna kommer. */
  if (window.TS && TS.on) {
    TS.vidNytt(function (lika) { stada(); if (!lika) T.omstart(); });
    TS.ready.then(function (ok) {
      if (ok) stada(); else if (!TS.down) toast("Butiken gick inte att nå. Exempelsortimentet visas i stället.");
      T.omstart(); T.betaldKoll();
    });
  }
  T.route();
})();
