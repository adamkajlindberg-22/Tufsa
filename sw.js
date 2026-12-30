/* Tufsa: enkel offline-cache. Filmer hämtas alltid från nätet (spolning kräver byte-intervall). */
var V = "tufsa-v64";
var SHELL = ["./", "index.html", "manifest.webmanifest", "assets/site.css", "assets/fonts/serif.woff2", "assets/fonts/sans.woff2", "404.html", "assets/art.js", "assets/adress.js", "assets/data.js", "assets/app.js", "assets/views.js", "assets/konto.js", "assets/hemma.js", "assets/config.js", "assets/shopify.js", "assets/passa.js", "assets/studio.js", "assets/omsorg.js", "assets/halsa.js", "assets/matkoll.js", "assets/lek.js", "assets/rita.js", "assets/skala.js", "assets/nosa.js", "assets/skarp.js", "assets/sok.js", "assets/sniffa.js", "assets/lista.js", "assets/regler.js", "assets/brev.js", "assets/gravyr.js", "assets/extra.js", "assets/wow.js", "assets/web.js", "icons/icon-192.png"];
/* visas i stället för en bild som inte har hunnit sparas när nätet är borta */
var TOM = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#EFE7D6"/><g fill="#CFC3A8"><ellipse cx="200" cy="228" rx="46" ry="38"/><ellipse cx="140" cy="184" rx="18" ry="25"/><ellipse cx="180" cy="150" rx="18" ry="26"/><ellipse cx="222" cy="150" rx="18" ry="26"/><ellipse cx="261" cy="184" rx="18" ry="25"/></g></svg>';
var minne = 0;
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k.indexOf("tufsa-pose-") !== 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname) || /\/assets\/pose\/.*\.bin$/.test(u.pathname) || r.headers.has("range")) return;
  if (/\/assets\/img\//.test(u.pathname) || /\/icons\//.test(u.pathname)) {
    e.respondWith(caches.open(V).then(function (c) { return c.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { if (res.ok) c.put(r, res.clone()); return res; }); }); }).catch(function () { return new Response(TOM, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" } }); }));
    return;
  }
  /* Nätet först, men högst några sekunder. Kom sidan från minnet tas även dess filer därifrån, så att gammalt och nytt aldrig blandas. */
  var sida = r.mode === "navigate", lagra = null, ny = fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); lagra = caches.open(V).then(function (c) { return c.put(r, cp); }); } return res; });
  if (sida) minne = 0;
  e.waitUntil(ny.then(function () { return lagra; }).catch(function () {}));
  e.respondWith(new Promise(function (klar, fel) {
    var spara = function (sist) { return caches.match(r).then(function (hit) { if (hit) { if (sida) minne = Date.now(); klar(hit); } else if (sist) { if (sida) caches.match("404.html").then(function (h) { minne = Date.now(); klar(h || Response.error()); }); else klar(Response.error()); } }); };
    if (!sida && Date.now() - minne < 2e4) spara();
    var t = setTimeout(spara, sida ? 4000 : 8000);
    ny.then(function (res) { clearTimeout(t); klar(res); }, function () { clearTimeout(t); spara(1); });
  }));
});
