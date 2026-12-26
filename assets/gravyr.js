/* Namnet på brickan och skålen: den som har ett eget Djurpass ser sitt husdjurs namn graverat på bilderna,
   inte exempelhundens. Bilden finns i en version utan text (-tom) och namnet ritas på den. */
(function () {
  "use strict";
  var T = window.T, RE = /(?:^|\/)([pc])-(id-bricka|namnskal)(-c[1-3])?(-480|-1400|-320|-tom)?\.webp(?:$|\?)/, minne = {}, vantar = {};
  /* mitt x, mitt y, versalhöjd, största bredd: som andel av bildens bredd och höjd */
  var PLATS = { "p-id-bricka": [.4843, .496, .034, .158, .1], "c-id-bricka": [.499, .582, .058, .64, .1], "p-namnskal": [.501, .5675, .0165, .2, .3], "c-namnskal": [.505, .534, .064, .4, .3] };
  function namn(typ) { var c = typ === "id-bricka" ? T.petFor("hund") : T.cur(); return c && !c.ex ? String(c.name).trim().toUpperCase().slice(0, 12) : ""; }
  function bild(src) { return new Promise(function (ok, nej) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = nej; i.src = src; }); }
  async function rita(m, n) {
    var nyc = m[1] + "-" + m[2], P = PLATS[nyc], c = m[3] || "", i = await bild(T.IMG + nyc + c + "-tom.webp"), mork = c === "-c3";
    var fam = (getComputedStyle(document.body).fontFamily || "sans-serif"); try { await document.fonts.load("600 40px " + fam, n); } catch (e) { }
    var W = m[1] === "p" ? 1100 : i.naturalWidth, H = Math.round(W * i.naturalHeight / i.naturalWidth), k = document.createElement("canvas"); k.width = W; k.height = H;
    var g = k.getContext("2d"), fs = P[2] * H / .7, x = P[0] * W; g.drawImage(i, 0, 0, W, H); g.textBaseline = "alphabetic"; g.textAlign = "left";
    function matt() { g.font = "600 " + fs + "px " + fam; var w = 0; for (var j = 0; j < n.length; j++) w += g.measureText(n[j]).width + (j ? fs * P[4] : 0); return w; }
    var b = matt(), mx = P[3] * W; if (b > mx) { fs *= mx / b; b = matt(); }
    var y = P[1] * H + fs * .35, d = Math.max(.7, fs * .035);
    function skriv(dx, dy, f) { g.fillStyle = f; var q = x - b / 2; for (var j = 0; j < n.length; j++) { g.fillText(n[j], q + dx, y + dy); q += g.measureText(n[j]).width + fs * P[4]; } }
    if (m[2] === "id-bricka" && mork) { skriv(-d, -d, "rgba(0,0,0,.6)"); skriv(0, 0, "#C9CED3"); }
    else if (m[2] === "namnskal" && c) { skriv(-d, -d, "rgba(0,0,0,.4)"); skriv(0, 0, "rgba(255,249,236,.82)"); }
    else { skriv(d, d, "rgba(255,255,255,.62)"); skriv(0, 0, m[2] === "id-bricka" ? "rgba(46,38,28,.9)" : "rgba(60,48,36,.82)"); }
    return k.toDataURL("image/webp", .9);
  }
  function byt(im) {
    var src = im.getAttribute("src") || "", m = src.match(RE), n, nyckel; if (!m || im.closest("[data-exempel]") || !(n = im.dataset.text ? im.dataset.text.toUpperCase() : namn(m[2]))) return;
    nyckel = m[1] + m[2] + (m[3] || "") + n; im.removeAttribute("srcset"); if (im.alt && /DORIS/i.test(im.alt)) im.alt = im.alt.replace(/DORIS/i, n);
    if (minne[nyckel]) { im.src = minne[nyckel]; return; }
    im.setAttribute("data-gv", nyckel); im.src = T.IMG + m[1] + "-" + m[2] + (m[3] || "") + "-tom.webp";
    if (!vantar[nyckel]) vantar[nyckel] = rita(m, n).then(function (u) {
      minne[nyckel] = u; T.$$('img[data-gv="' + nyckel + '"]').forEach(function (e) { e.removeAttribute("data-gv"); e.src = u; });
    }).catch(function () { }).then(function () { delete vantar[nyckel]; });
  }
  function sok(e) { if (e.nodeType !== 1) return; if (e.tagName === "IMG") byt(e); else e.querySelectorAll('img[src*="id-bricka"],img[src*="namnskal"]').forEach(byt); }
  new MutationObserver(function (l) { l.forEach(function (r) { if (r.type === "attributes") { if (!r.target.hasAttribute("data-gv")) byt(r.target); } else r.addedNodes.forEach(sok); }); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  sok(document.body);
})();
