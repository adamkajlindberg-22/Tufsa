/* Tufsa: enkel offline-cache. Filmer hämtas alltid från nätet (spolning kräver byte-intervall). */
var V = "tufsa-v58";
var SHELL = ["./", "index.html", "manifest.webmanifest", "assets/site.css", "assets/fonts/serif.woff2", "assets/fonts/sans.woff2", "404.html", "assets/art.js", "assets/adress.js", "assets/data.js", "assets/app.js", "assets/views.js", "assets/konto.js", "assets/hemma.js", "assets/config.js", "assets/shopify.js", "assets/passa.js", "assets/studio.js", "assets/omsorg.js", "assets/halsa.js", "assets/matkoll.js", "assets/lek.js", "assets/rita.js", "assets/skala.js", "assets/nosa.js", "assets/skarp.js", "assets/sok.js", "assets/sniffa.js", "assets/lista.js", "assets/regler.js", "assets/brev.js", "assets/gravyr.js", "assets/extra.js", "assets/wow.js", "assets/web.js", "icons/icon-192.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k.indexOf("tufsa-pose-") !== 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname) || /\/assets\/pose\/.*\.bin$/.test(u.pathname) || r.headers.has("range")) return;
  if (/\/assets\/img\//.test(u.pathname) || /\/icons\//.test(u.pathname)) {
    e.respondWith(caches.open(V).then(function (c) { return c.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { if (res.ok) c.put(r, res.clone()); return res; }); }); }));
    return;
  }
  e.respondWith(fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return caches.match(r).then(function (hit) { return hit || (r.mode === "navigate" ? caches.match("404.html") : Response.error()); }); }));
});
