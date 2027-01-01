/* Webbversionen: registrera offline-cache och erbjud installation som app. */
(function () {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register(window.TUFSA_ADR.base + "sw.js").catch(function () {});
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  var KEY = "tufsa-install-dismissed", deferred = null;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  /* rutan väntar när kunden betalar, läser kvittot, ångrar ett köp eller är mitt i ett verktyg, och när något annat ligger öppet */
  var UPPTAGEN = /^(kassa|tack|angra|provrummet|sniffa|nosa|vakt|konto|personligt)$/;
  function upptagen() { var T = window.T, v = T && T.view && T.view(); return !v || UPPTAGEN.test(v.name) || !!document.querySelector("#modal:not([hidden]),#drawer:not([hidden]),body.nosa-open,.fs-on,.zm-on"); }
  function show(text, btn) {
    if (upptagen()) { setTimeout(function () { show(text, btn); }, 1500); return; }
    if (document.getElementById("installCard")) return;
    var d = document.createElement("div"); d.id = "installCard"; if (text.length > 80) d.className = "har"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Installera Tufsa");
    d.innerHTML = '<img src="' + window.TUFSA_ADR.base + 'icons/icon-192.png" alt="" width="44" height="44"><div><b>Tufsa som app</b><p>' + text + '</p></div>' +
      (btn ? '<button class="btn sun sm" data-i="go">' + btn + '</button>' : '') + '<button class="ib" data-i="x" aria-label="Stäng">✕</button>';
    document.body.appendChild(d); var vakt = setInterval(function () { if (!d.isConnected) { clearInterval(vakt); return; } d.hidden = upptagen(); }, 300);
    d.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-i]"); if (!t) return;
      if (t.dataset.i === "go" && deferred) { deferred.prompt(); deferred.userChoice.then(function (v) { if (v && v.outcome === "dismissed") try { localStorage.setItem(KEY, "1"); } catch (e) {} }).finally(function () { deferred = null; d.remove(); }); return; }
      if (t.dataset.i === "go" && window.T && T.ACT.rgExport) { T.ACT.rgExport(); t.remove(); var pt = d.querySelector("p"); pt.setAttribute("role", "status"); pt.innerHTML = "Filen är sparad. Tryck nu på <b>Dela</b> och välj <b>Lägg till på hemskärmen</b>. Öppna appen och välj <b>Läs in filen</b>."; return; }
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      d.remove();
    });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; setTimeout(function () { show("Öppna butiken direkt från hemskärmen eller skrivbordet.", "Installera"); }, 4000); });
  window.addEventListener("appinstalled", function () { var c = document.getElementById("installCard"); if (c) c.remove(); });
  /* appen på iPhone har ett eget lager och börjar tom: har kunden ett Djurpass sparas det i en fil först */
  if (ios) setTimeout(function () { var har = window.T && T.S.pets.length; show(har ? 'Spara filen med ditt Djurpass, tryck på <b>Dela</b> och välj <b>Lägg till på hemskärmen</b>. Läs in filen i appen.' : 'Tryck på <b>Dela</b> i Safari och välj <b>Lägg till på hemskärmen</b>.', har ? "Spara filen" : ""); }, 5000);
})();
