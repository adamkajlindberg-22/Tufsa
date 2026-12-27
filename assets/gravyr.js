/* Namnet på brickan och skålen: den som har ett eget Djurpass ser sitt husdjurs namn graverat på bilderna,
   inte exempelhundens. Bilden finns i en version utan text (-tom) och namnet ritas på den. */
(function () {
  "use strict";
  var T = window.T, RE = /(?:^|\/)([pc])-(id-bricka|namnskal)(-c[1-3])?(-480|-1400|-320|-tom)?\.webp(?:$|\?)/, minne = {}, vantar = {};
  /* mitt x, mitt y, versalhöjd, största bredd: som andel av bildens bredd och höjd */
  var PLATS = { "p-id-bricka": [.4843, .496, .034, .158, .1], "c-id-bricka": [.499, .582, .058, .64, .1], "p-namnskal": [.501, .5675, .0165, .2, .3], "c-namnskal": [.505, .534, .064, .4, .3] };
  function namn(typ) { var c = T.cur(); return c && !c.ex ? T.kortNamn(c.name, typ === "id-bricka" ? 10 : 12).toUpperCase() : ""; }
  /* bilden packas upp utanför sidans egen tråd när webbläsaren kan det */
  function bild(src) { return window.createImageBitmap && window.fetch ? fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return createImageBitmap(b); }).catch(function () { return bildEl(src); }) : bildEl(src); }
  function bildEl(src) { return new Promise(function (ok, nej) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(i); }, function () { ok(i); }); }; i.onerror = nej; i.src = src; }); }
  /* packas i bakgrunden, så att sidan aldrig stannar medan namnet graveras */
  function url(k) { return new Promise(function (ok, nej) { k.toBlob(function (b) { if (!b) { nej(); return; } var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = nej; f.readAsDataURL(b); }, "image/webp", .92); }); }
  async function rita(m, n) {
    var nyc = m[1] + "-" + m[2], P = PLATS[nyc], c = m[3] || "", i = await bild(T.IMG + nyc + c + "-tom.webp"), mork = c === "-c3";
    var fam = (getComputedStyle(document.body).fontFamily || "sans-serif"); try { await document.fonts.load("600 40px " + fam, n); } catch (e) { }
    var liten = m[4] === "-480" || m[4] === "-320", W = m[1] === "p" ? (liten ? 560 : 1400) : liten ? 360 : i.naturalWidth || i.width, H = Math.round(W * (i.naturalHeight || i.height) / (i.naturalWidth || i.width)), k = document.createElement("canvas"); k.width = W; k.height = H;
    var g = k.getContext("2d"), fs = P[2] * H / .7, x = P[0] * W; g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, W, H); if (i.close) i.close(); g.textBaseline = "alphabetic"; g.textAlign = "left";
    function matt() { g.font = "600 " + fs + "px " + fam; var w = 0; for (var j = 0; j < n.length; j++) w += g.measureText(n[j]).width + (j ? fs * P[4] : 0); return w; }
    var b = matt(), mx = P[3] * W; if (b > mx) { fs *= mx / b; b = matt(); }
    var y = P[1] * H + fs * .35, d = Math.max(.7, fs * .035);
    function skriv(dx, dy, f) { g.fillStyle = f; var q = x - b / 2; for (var j = 0; j < n.length; j++) { g.fillText(n[j], q + dx, y + dy); q += g.measureText(n[j]).width + fs * P[4]; } }
    if (m[2] === "id-bricka" && mork) { skriv(-d, -d, "rgba(0,0,0,.6)"); skriv(0, 0, "#C9CED3"); }
    else if (m[2] === "namnskal" && c) { skriv(-d, -d, "rgba(0,0,0,.4)"); skriv(0, 0, "rgba(255,249,236,.82)"); }
    else { skriv(d, d, "rgba(255,255,255,.62)"); skriv(0, 0, m[2] === "id-bricka" ? "rgba(46,38,28,.9)" : "rgba(60,48,36,.82)"); }
    return url(k);
  }
  function byt(im) {
    var ram = im.closest("[data-namn]"); if (ram && !im.dataset.text) im.dataset.text = ram.dataset.namn.trim().slice(0, 12);
    var src = im.getAttribute("src") || "", m = src.match(RE), n, nyckel; if (!m || im.closest("[data-exempel]") || !(n = im.dataset.text ? im.dataset.text.toUpperCase() : namn(m[2]))) return;
    nyckel = m[1] + m[2] + (m[3] || "") + (m[4] === "-480" || m[4] === "-320" ? "s" : "") + n; im.removeAttribute("srcset"); if (im.alt && /DORIS/i.test(im.alt)) im.alt = im.alt.replace(/DORIS/i, n);
    if (minne[nyckel]) { im.src = minne[nyckel]; return; }
    im.setAttribute("data-gv", nyckel); im.src = T.IMG + m[1] + "-" + m[2] + (m[3] || "") + "-tom.webp";
    im._gv = [m, n, nyckel]; if (nara) nara.observe(im); else gravera(m, n, nyckel);
  }
  /* den frilagda brickan med valfritt namn, till Provrummet */
  T.brickBild = function (ci, n) { n = String(n || "").trim().slice(0, 12).toUpperCase(); if (!n) return Promise.resolve(T.IMG + "c-id-bricka" + (ci ? "-c" + ci : "") + "-tom.webp"); var c = ci ? "-c" + ci : "", k = "cid-bricka" + c + n; return minne[k] ? Promise.resolve(minne[k]) : rita(["", "c", "id-bricka", c, ""], n).then(function (u) { return (minne[k] = u); }); };
  /* bilder långt ner på sidan graveras först när man närmar sig dem */
  var nara = window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (!x.isIntersecting) return; nara.unobserve(x.target); var g = x.target._gv; if (g) gravera(g[0], g[1], g[2]); }); }, { rootMargin: "500px" }) : null;
  function gravera(m, n, nyckel) {
    if (minne[nyckel]) { klar(nyckel); return; }
    if (!vantar[nyckel]) vantar[nyckel] = rita(m, n).then(function (u) {
      minne[nyckel] = u; klar(nyckel);
    }).catch(function () { }).then(function () { delete vantar[nyckel]; });
  }
  function klar(nyckel) { document.querySelectorAll('img[data-gv="' + nyckel + '"]').forEach(function (e) { e.removeAttribute("data-gv"); e.src = minne[nyckel]; }); }
  function sok(e) { if (e.nodeType !== 1) return; if (e.tagName === "IMG") byt(e); else e.querySelectorAll('img[src*="id-bricka"],img[src*="namnskal"]').forEach(byt); }
  new MutationObserver(function (l) { l.forEach(function (r) { if (r.type === "attributes") { if (!r.target.hasAttribute("data-gv")) byt(r.target); } else r.addedNodes.forEach(sok); }); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  sok(document.body);
})();
