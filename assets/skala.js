/* Tufsa: produktsidans hjälp att välja rätt. Varan i rätt skala bredvid husdjuret, husdjurets mått
   på storleksskalan, och bilden i helskärm. */
(function () {
  "use strict";
  var T = window.T, A = T.A, D = T.D, S = T.S, ACT = T.ACT, esc = T.esc, gen = T.gen;
  var sv = function (v) { return String(Math.round(v * 10) / 10).replace(".", ","); };

  /* ---------- varan bredvid husdjuret, ritat i centimeter ---------- */
  /* husdjurets yta följer vikten, så att en tax blir låg och lång och en vinthund hög */
  function yta(w) { var kg = +w.weight || (w.species === "katt" ? 4.5 : 20); return (w.species === "katt" ? 22 : 27) * Math.cbrt(kg); }
  /* husdjuret som bild, beskuret till sin egen form så att skalan stämmer: exempelhusdjurens foto eller kundens ritade ras */
  var minne = {};
  T.djurBild = function (w) {
    var y = yta(w), k = [w.species, w.breed, w.coat, w.coat2].join("|"), m = minne[k];
    if (w.ex) { var cd = D.CUT["pet-" + w.species]; m = { src: T.IMG + "c-pet-" + w.species + ".webp", ar: cd[0] / cd[1] }; }
    if (!m) {
      var h = document.createElement("div"); h.setAttribute("aria-hidden", "true"); h.style.cssText = "position:absolute;left:-9999px;top:0;width:400px;height:320px;visibility:hidden";
      var rit = A.pet({ species: w.species, breed: w.breed, coat: w.coat, coat2: w.coat2 }, { inner: 1, noShadow: 1 }); h.innerHTML = '<svg viewBox="0 0 400 320" width="400" height="320"><g>' + rit + "</g></svg>"; document.body.appendChild(h);
      var b = null; try { b = h.querySelector("g").getBBox(); } catch (e) { } h.remove();
      if (!b || b.width < 20) b = { x: 60, y: 60, width: 300, height: 226 };
      m = minne[k] = { ar: b.width / b.height, src: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [b.x, b.y, b.width, b.height].join(" ") + '" width="' + Math.round(b.width * 3) + '" height="' + Math.round(b.height * 3) + '">' + rit + "</svg>") };
    }
    return { src: m.src, w: y * Math.sqrt(m.ar), h: y / Math.sqrt(m.ar) };
  };
  function mattLinje(x1, y1, x2, y2, t, f, sida) {
    var lod = x1 === x2, k = f * 0.45, a = lod ? "M" + (x1 - k) + " " + y1 + "h" + 2 * k + "M" + (x1 - k) + " " + y2 + "h" + 2 * k : "M" + x1 + " " + (y1 - k) + "v" + 2 * k + "M" + x2 + " " + (y1 - k) + "v" + 2 * k;
    return '<path class="sk-l" d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + a + '" stroke-width="' + f * 0.1 + '"/><text x="' + (lod ? x1 + (sida || 1) * f * 0.75 : (x1 + x2) / 2) + '" y="' + (lod ? (y1 + y2) / 2 + f * 0.34 : y1 - f * 0.6) + '" font-size="' + f + '" text-anchor="' + (lod ? (sida < 0 ? "end" : "start") : "middle") + '">' + t + "</text>";
  }
  function scen(p, w, sz, ci) {
    var g = T.hemma.matt(p.id, ci, sz), y = yta(w), d = T.djurBild(w), ph = d.h, pw = d.w;
    var over = g.hung ? ph * 0.75 : 0, hojd = Math.max(ph, g.h + over), glapp = Math.max(pw, g.w) * 0.12, bredd = pw + g.w + glapp;
    var W = Math.max(bredd * 1.36, hojd * 1.62), f = W * 0.036, H = Math.max(g.h + over + f * 5.4, y * 1.1 + f * 3, W * 0.48), mark = H - f * 1.9, x0 = (W - bredd - f * 3.6) / 2, ox = x0 + pw + glapp, oy = mark - over - g.h;
    var djur = '<image href="' + d.src + '" x="' + x0 + '" y="' + (mark - ph) + '" width="' + pw + '" height="' + ph + '"/>';
    var lagt = g.h < f * 2.2;
    return '<svg class="sk-s" viewBox="0 0 ' + W.toFixed(1) + " " + H.toFixed(1) + '" role="img" aria-label="' + esc(p.n + ", " + sv(g.d[0]) + " gånger " + sv(g.d[1]) + " centimeter, i skala bredvid " + w.name) + '">' +
      '<circle cx="' + (x0 + pw / 2) + '" cy="' + (mark - y * 0.48) + '" r="' + y * 0.6 + '" class="sk-sol"/><rect class="sk-golv" y="' + mark + '" width="' + W + '" height="' + (H - mark) + '"/>' +
      '<ellipse class="sk-sku" cx="' + (x0 + pw / 2) + '" cy="' + mark + '" rx="' + pw * 0.46 + '" ry="' + f * 0.32 + '"/>' + (g.hung ? "" : '<ellipse class="sk-sku" cx="' + (ox + g.w / 2) + '" cy="' + mark + '" rx="' + g.w * 0.5 + '" ry="' + f * 0.32 + '"/>') +
      djur + '<image href="' + T.cut(p, ci) + '" x="' + ox + '" y="' + oy + '" width="' + g.w + '" height="' + g.h + '" preserveAspectRatio="xMidYMax meet"/>' +
      mattLinje(ox, oy - f * 0.9, ox + g.w, oy - f * 0.9, sv(g.d[0]) + " cm", f) + (lagt ? "" : mattLinje(ox + g.w + f * 0.8, oy, ox + g.w + f * 0.8, mark - over, sv(g.d[1]) + " cm", f)) + "</svg>";
  }

  /* ---------- husdjurets mått på storleksskalan ---------- */
  /* heter storleken redan "40–52 cm" skrivs måttet en gång */
  function zon(s, r, u) { var m = /^([\d.,\s–—-]+)\s*(cm|kg)$/i.exec(s), tal = sv(r[0]) + "–" + sv(r[1]); return m ? '<b class="tal">' + esc(m[1].trim().replace(/\s*[—-]\s*/, "–")) + "</b><small>" + esc(m[2]) + "</small>" : "<b" + (s.length > 4 ? ' class="tal"' : "") + ">" + esc(s) + "</b><small>" + tal + "</small>"; }
  function skalan(p, w, vald, f) {
    var k = p.sz === "chest" && w.species === "katt" ? "catchest" : p.sz, t = D.SIZES[k], lista = p.sizes || [];
    if (!t || lista.length < 2 || !lista.every(function (s) { return t[s]; })) return "";
    var v = +(/chest/.test(k) ? w.chest : /neck/.test(k) ? w.neck : /back/.test(k) ? w.back : w.weight) || 0, u = /weight/.test(k) ? "kg" : "cm", vad = /chest/.test(k) ? "runt bröstet" : /neck/.test(k) ? "runt halsen" : /back/.test(k) ? "i rygglängd" : "";
    if (!v) return "";
    var i = lista.indexOf(f.size), txt;
    if (i < 0) return '<h2>' + esc(gen(w.name)) + ' mått</h2><p>' + sv(v) + " " + u + " " + vad + ' ligger utanför den här varans storlekar. <a href="#storleksguiden">Mät en gång till</a> eller välj en annan vara.</p>';
    /* många storlekar: visa de närmaste, så att skalan får plats på telefonen */
    if (lista.length > 5) { var fr = Math.min(Math.max(0, i - 2), lista.length - 5); lista = lista.slice(fr, fr + 5); i -= fr; }
    var r = t[lista[i]], pos = (i + Math.min(0.94, Math.max(0.06, (v - r[0]) / (r[1] - r[0])))) / lista.length * 100, upp = lista[i + 1], ner = lista[i - 1], nara = u === "kg" ? 1 : 2;
    if (vald && vald !== f.size) txt = "Du har valt " + esc(vald) + ", men " + esc(gen(w.name)) + " mått ligger i <b>" + esc(f.size) + "</b>.";
    else if (upp && r[1] - v <= nara) txt = "Nära gränsen till " + esc(upp) + ". Välj " + esc(upp) + " om " + esc(w.name) + " växer eller har tjock päls.";
    else if (ner && v - r[0] <= 1) txt = "Nära gränsen till " + esc(ner) + ", men " + esc(f.size) + " ger bäst plats.";
    else txt = "Inom storlek " + esc(f.size) + ", med plats att justera åt båda hållen.";
    if (u === "kg" && !vald) txt = "";
    return "<h2>" + esc(w.name) + ": " + sv(v) + " " + u + (vad ? " " + vad : "") + '</h2><div class="sk-b" style="--n:' + lista.length + '"><span class="sk-m" style="left:' + pos.toFixed(1) + '%">' + T.avatar(w) + "</span>" + lista.map(function (s) { return '<span class="sk-z' + (s === f.size ? " on" : "") + (s === vald ? " vald" : "") + '">' + zon(s, t[s], u) + "</span>"; }).join("") + "</div><p>" + txt + "</p>";
  }

  T.skala = function (p, w, vald, ci, f) {
    if (f.no) return "";
    if (p.dim && T.hemma.can(p.id) && T.cut(p, ci)) {
      var ks = Object.keys(p.dim), sz = ks.indexOf(vald) >= 0 ? vald : ks.indexOf(f.size) >= 0 ? f.size : ks[0], d = p.dim[sz];
      return '<section class="pdp-sk sk-rum"><div class="sk-h"><h2>Så stor är den bredvid ' + esc(w.name) + "</h2><p>" + (ks.length > 1 ? "Storlek " + esc(sz) + ": " : "") + d.map(sv).join(" × ") + ' cm.</p></div>' + scen(p, w, sz, ci) + '<p class="note">' + esc(w.name) + " är ritad efter sin vikt, " + sv(+w.weight || 0) + " kg, så höjden är ungefärlig.</p></section>";
    }
    var s = (p.wear || p.sz) && !f.annan ? skalan(p, w, vald, f) : "";
    return s ? '<section class="pdp-sk sk-mat">' + s + "</section>" : "";
  };
  /* ---------- bilden i helskärm ---------- */
  var dl = null, z = { l: [], i: 0, s: 1, x: 0, y: 0 }, pek = {}, start = null;
  function $(q) { return dl.querySelector(q); }
  function flytta(mjukt) {
    var im = $("img.zm-im"), b = $(".zm-y").getBoundingClientRect(), mx = Math.max(0, (im.offsetWidth * z.s - b.width) / 2), my = Math.max(0, (im.offsetHeight * z.s - b.height) / 2);
    if (z.s <= 1) { z.s = 1; z.x = 0; z.y = 0; } else { z.x = Math.min(mx, Math.max(-mx, z.x)); z.y = Math.min(my, Math.max(-my, z.y)); }
    im.style.transition = mjukt ? "transform .35s cubic-bezier(.2,.8,.2,1)" : "none"; im.style.transform = "translate(" + z.x + "px," + z.y + "px) scale(" + z.s + ")";
    dl.classList.toggle("in", z.s > 1); $(".zm-z").setAttribute("aria-pressed", z.s > 1); $(".zm-z").setAttribute("aria-label", z.s > 1 ? "Zooma ut" : "Zooma in");
  }
  function zooma(s, cx, cy, mjukt) { var b = $(".zm-y").getBoundingClientRect(), px = (cx === undefined ? b.left + b.width / 2 : cx) - b.left - b.width / 2, py = (cy === undefined ? b.top + b.height / 2 : cy) - b.top - b.height / 2, n = Math.min(4, Math.max(1, s)), k = n / z.s; z.x = px - (px - z.x) * k; z.y = py - (py - z.y) * k; z.s = n; flytta(mjukt); }
  function visa(i) {
    var n = z.l.length; z.i = (i + n) % n; z.s = 1; z.x = z.y = 0; var b = z.l[z.i];
    $(".zm-y").innerHTML = '<img class="zm-im' + (b.fri ? " fri" : "") + '" src="' + b.src + '" alt="' + b.alt + '" draggable="false">';
    $(".zm-n").textContent = n > 1 ? z.i + 1 + " av " + n : ""; dl.querySelectorAll(".zm-p").forEach(function (e) { e.hidden = n < 2; }); flytta();
  }
  function bygg() {
    dl = document.createElement("dialog"); dl.className = "zm"; dl.setAttribute("aria-label", "Bilden i helskärm");
    var pil = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    dl.innerHTML = '<div class="zm-t"><b></b><span class="zm-n" aria-live="polite"></span><button type="button" class="zm-z" aria-pressed="false" aria-label="Zooma in">' + pil("M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20M10.5 7.8v5.4M7.8 10.5h5.4") + '</button><button type="button" class="zm-x" aria-label="Stäng">' + pil("M6 6l12 12M18 6L6 18") + '</button></div><div class="zm-y"></div><button type="button" class="zm-p" data-d="-1" aria-label="Föregående bild">' + pil("M15 5l-7 7 7 7") + '</button><button type="button" class="zm-p zm-nx" data-d="1" aria-label="Nästa bild">' + pil("M9 5l7 7-7 7") + "</button>";
    document.body.appendChild(dl);
    dl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.classList.contains("zm-x")) dl.close(); else if (b.classList.contains("zm-z")) zooma(z.s > 1 ? 1 : 2.4, undefined, undefined, true); else visa(z.i + +b.dataset.d); });
    dl.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" && z.l.length > 1) visa(z.i + 1); else if (e.key === "ArrowLeft" && z.l.length > 1) visa(z.i - 1); else if (e.key === "+") zooma(z.s * 1.5, undefined, undefined, true); else if (e.key === "-") zooma(z.s / 1.5, undefined, undefined, true); else return; e.preventDefault(); });
    dl.addEventListener("close", function () { document.documentElement.classList.remove("zm-on"); pek = {}; });
    var y = $(".zm-y");
    y.addEventListener("wheel", function (e) { e.preventDefault(); zooma(z.s * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY); }, { passive: false });
    y.addEventListener("pointerdown", function (e) { y.setPointerCapture(e.pointerId); pek[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(pek); if (k.length === 2) { start.two = 1; start.d = avst(k); start.s = z.s; } else start = { x: e.clientX, y: e.clientY, zx: z.x, zy: z.y, t: Date.now() }; });
    y.addEventListener("pointermove", function (e) {
      if (!pek[e.pointerId] || !start) return; pek[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(pek);
      if (k.length === 2) { var a = pek[k[0]], b = pek[k[1]]; zooma(start.s * avst(k) / start.d, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
      if (start.two) return; if (z.s > 1) { z.x = start.zx + e.clientX - start.x; z.y = start.zy + e.clientY - start.y; flytta(); }
    });
    function slut(e) {
      if (!pek[e.pointerId]) return; delete pek[e.pointerId]; if (!start || Object.keys(pek).length) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y, s = start; start = null; if (s.two || e.type === "pointercancel") return;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) { if (e.target.closest && !e.target.closest(".zm-y")) return; zooma(z.s > 1 ? 1 : 2.4, e.clientX, e.clientY, true); }
      else if (z.s === 1 && z.l.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) visa(z.i + (dx < 0 ? 1 : -1));
      else if (z.s === 1 && dy > 90 && dy > Math.abs(dx) * 1.4) dl.close();
    }
    y.addEventListener("pointerup", slut); y.addEventListener("pointercancel", slut);
  }
  function avst(k) { var a = pek[k[0]], b = pek[k[1]]; return Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)); }
  ACT.pdZoom = function (el) {
    var g = T.galleri || []; if (!g.length) return; if (!dl) bygg(); if (!dl.showModal) return;
    z.l = g; $(".zm-t b").textContent = el.dataset.n || ""; document.documentElement.classList.add("zm-on"); dl.showModal(); visa(Math.max(0, +el.dataset.i || 0));
  };
  addEventListener("hashchange", function () { if (dl && dl.open) dl.close(); }); addEventListener("popstate", function () { if (dl && dl.open) dl.close(); });
})();
