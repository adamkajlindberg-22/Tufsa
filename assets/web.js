/* Webbversionen: registrera offline-cache och erbjud installation som app. */
(function () {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register(window.TUFSA_ADR.base + "sw.js").catch(function () {});
  var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;
  var KEY = "tufsa-install-dismissed", deferred = null;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  function show(text, btn) {
    if (document.getElementById("installCard")) return;
    var d = document.createElement("div"); d.id = "installCard"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Installera Tufsa");
    d.innerHTML = '<img src="' + window.TUFSA_ADR.base + 'icons/icon-192.png" alt="" width="44" height="44"><div><b>Tufsa som app</b><p>' + text + '</p></div>' +
      (btn ? '<button class="btn sm" data-i="go">' + btn + '</button>' : '') + '<button class="ib" data-i="x" aria-label="Stäng">✕</button>';
    document.body.appendChild(d);
    d.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-i]"); if (!t) return;
      if (t.dataset.i === "go" && deferred) { deferred.prompt(); deferred.userChoice.then(function (v) { if (v && v.outcome === "dismissed") try { localStorage.setItem(KEY, "1"); } catch (e) {} }).finally(function () { deferred = null; d.remove(); }); return; }
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      d.remove();
    });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; setTimeout(function () { show("Öppna butiken direkt från hemskärmen eller skrivbordet.", "Installera"); }, 4000); });
  window.addEventListener("appinstalled", function () { var c = document.getElementById("installCard"); if (c) c.remove(); });
  if (ios) setTimeout(function () { show('Tryck på <b>Dela</b> i Safari och välj <b>Lägg till på hemskärmen</b>.'); }, 5000);
})();
