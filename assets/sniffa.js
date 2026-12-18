/* Tufsa – Sniffa: svep fram favoriter.
   Korten är produkter som passar husdjuret: rätt art, en storlek som passar måtten och inget det inte tål.
   Höger sparar i önskelistan, vänster betyder nej tack, uppåt lägger produkten i varukorgen i rätt storlek.
   Varje svep sparas på profilen (S.sniff) och följer med kontot. Ordningen lär sig vilka kategorier och färger
   kunden gillar för just den arten. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, D = T.D;
  var cur = T.cur, fit = T.fit, prod = T.prod, toast = T.toast, save = T.save;
  var HK = "tufsa-sniff-hint", MAXLOG = 400;
  if (!Array.isArray(S.sniff)) S.sniff = [];
  var sn = { cat: "alla", undo: [], busy: false };
  var TINT = ["var(--sage)", "var(--sky)", "var(--blush)", "#F7E6B5", "var(--soft)"];
  var I = {
    no: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    yes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };
  function catName(id) { return (D.CATS.filter(function (x) { return x.id === id; })[0] || { n: id }).n; }
  function lower(s) { return String(s || "").toLowerCase(); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  /* ---------- smak: vad kunden har gillat för den här arten ---------- */
  function taste(sp) {
    var cat = {}, col = {}, n = 0;
    S.sniff.forEach(function (e) {
      if (e.sp !== sp) return; var p = prod(e.id); if (!p) return;
      var w = e.v > 0 ? 1 : -0.4, c = p.col && p.col[e.ci || 0];
      cat[p.cat] = (cat[p.cat] || 0) + w * 2;
      if (c) col[lower(c.n)] = (col[lower(c.n)] || 0) + w;
      if (e.v > 0) n++;
    });
    return { cat: cat, col: col, n: n };
  }
  function bestColor(p, t) {
    var best = 0, bs = -1e9;
    (p.col || []).forEach(function (c, i) { if (i && !T.hasCP(p, i)) return; var s = t.col[lower(c.n)] || 0; if (s > bs) { bs = s; best = i; } });
    return best;
  }
  function done(sp) { var m = {}; S.sniff.forEach(function (e) { if (e.sp === sp) m[e.id] = 1; }); return m; }
  function pool(c) {
    return D.P.filter(function (p) {
      if (p.gift || p.studio || !T.inShop(p.id)) return false;
      var f = fit(p, c); return !f.no && !f.warn && !f.none;
    });
  }
  function deck() {
    var c = cur(), t = taste(c.species), seen = done(c.species), day = new Date().toDateString();
    return pool(c).filter(function (p) { return !seen[p.id] && (sn.cat === "alla" || p.cat === sn.cat); })
      .map(function (p) { var ci = bestColor(p, t); return { p: p, ci: ci, s: (t.cat[p.cat] || 0) + (t.col[lower((p.col[ci] || {}).n)] || 0) + (p.best ? 1 : 0) + (hash(p.id + day) % 100) / 60 }; })
      .sort(function (a, b) { return b.s - a.s; });
  }
  function why(p, ci, c) {
    var t = taste(c.species), cn = lower((p.col[ci] || {}).n);
    if ((t.col[cn] || 0) >= 1) return "Du har gillat " + cn + " förut";
    if ((t.cat[p.cat] || 0) >= 2) return "Du har sparat fler " + lower(catName(p.cat));
    return "";
  }

  /* ---------- kort ---------- */
  function cardHtml(it, i) {
    var p = it.p, c = cur(), f = fit(p, c), ci = it.ci, w = why(p, ci, c);
    var size = f.size ? (f.size === "En storlek" ? "en storlek" : "storlek " + f.size) : "";
    return '<article class="sn-card' + (i ? " back b" + i : " top") + '" data-id="' + p.id + '" data-ci="' + ci + '" style="--tint:' + TINT[hash(p.id) % 5] + '"' +
      (i ? ' inert' : ' tabindex="0" aria-label="' + esc(p.n + ", " + kr(p.pr) + (size ? ", " + size + " för " + c.name : "")) + '. Spara med högerpilen, hoppa över med vänsterpilen, lägg i varukorgen med uppåtpilen."') + ">" +
      '<div class="sn-img"><img src="' + T.psrc(p, ci, true) + '" alt="" draggable="false" decoding="async"' + (i > 1 ? ' loading="lazy"' : "") + "></div>" +
      '<span class="sn-stamp s-yes" aria-hidden="true">Spara</span><span class="sn-stamp s-no" aria-hidden="true">Nej tack</span><span class="sn-stamp s-cart" aria-hidden="true">I varukorgen</span>' +
      '<div class="sn-b"><span class="sn-cat">' + esc(catName(p.cat)) + "</span><h2>" + esc(p.n) + "</h2>" +
      '<p class="sn-fit">' + (size ? "Passar " + esc(c.name) + " · " + size : "Passar " + esc(c.name)) + "</p>" +
      '<div class="sn-f"><b>' + kr(p.pr) + '</b><span class="minidots" role="img" aria-label="' + p.col.length + (p.col.length === 1 ? " färg" : " färger") + '">' + p.col.slice(0, 5).map(function (x, k) { return '<i style="--c:' + x.hex + '"' + (k === ci ? ' class="on"' : "") + "></i>"; }).join("") + "</span></div>" +
      (w ? '<p class="sn-why">' + T.PAW + "<span>" + esc(w) + "</span></p>" : "") +
      '<a class="sn-more" href="#p-' + p.id + '">Se produkten</a></div></article>';
  }
  function chips(c) {
    var have = {}; pool(c).forEach(function (p) { have[p.cat] = (have[p.cat] || 0) + 1; });
    var cats = D.CATS.filter(function (x) { return have[x.id]; });
    if (sn.cat !== "alla" && !have[sn.cat]) sn.cat = "alla";
    return '<div class="chips sn-cats" role="group" aria-label="Kategori"><button class="chip' + (sn.cat === "alla" ? " on" : "") + '" data-act="snCat" data-v="alla" aria-pressed="' + (sn.cat === "alla") + '">Allt</button>' +
      cats.map(function (x) { return '<button class="chip' + (sn.cat === x.id ? " on" : "") + '" data-act="snCat" data-v="' + x.id + '" aria-pressed="' + (sn.cat === x.id) + '">' + esc(x.n) + "</button>"; }).join("") + "</div>";
  }
  function deckHtml() {
    var c = cur(), d = deck();
    if (!d.length) {
      var all = pool(c).length, saved = S.fav.filter(function (id) { var p = prod(id); return p && !fit(p, c).no; }).length;
      return '<div class="sn-empty"><span class="sn-empty-ic">' + T.PAW + "</span><h2>" + (all ? "Allt är sniffat." : "Inget att sniffa här än.") + "</h2><p>" +
        (all ? "Du har gått igenom allt " + (sn.cat === "alla" ? "" : "i " + lower(catName(sn.cat)) + " ") + "som passar " + esc(c.name) + ". " + (saved ? "Det du sparade finns i önskelistan." : "Börja om, eller titta i hela butiken.") : "Lägg in " + esc(c.name) + " i Djurpasset, så hittar vi det som passar.") + "</p>" +
        '<div class="acts">' + (saved ? '<a class="btn pri" href="#onskelista">Se önskelistan (' + saved + ")</a>" : "") + (all ? '<button class="btn ghost" data-act="snAgain">Sniffa igen</button>' : '<a class="btn pri" href="#djurpasset">Öppna Djurpasset</a>') + "</div></div>";
    }
    return d.slice(0, 3).map(cardHtml).reverse().join("");
  }
  function tasteHtml() {
    var c = cur(), t = taste(c.species);
    var top = function (o, n) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).sort(function (a, b) { return o[b] - o[a]; }).slice(0, n); };
    var cats = top(t.cat, 3), cols = top(t.col, 4);
    var liked = S.sniff.filter(function (e) { return e.sp === c.species && e.v > 0 && prod(e.id); }).slice(-6).reverse();
    if (!liked.length) return '<div class="sn-taste panel"><h3>Din smak</h3><p class="note">Svep några kort, så lär sig Tufsa vad ' + esc(c.name) + " och du gillar. Korten sorteras efter det, och allt du sparar hamnar i önskelistan på din profil.</p></div>";
    return '<div class="sn-taste panel"><h3>Din smak för ' + esc(c.name) + "</h3>" +
      (cats.length ? '<p class="sn-tl">Mest sparat</p><div class="chips">' + cats.map(function (k) { return '<a class="chip" href="#butik" data-act="shopCat" data-cat="' + k + '">' + esc(catName(k)) + "</a>"; }).join("") + "</div>" : "") +
      (cols.length ? '<p class="sn-tl">Färger du gillar</p><div class="sn-cols">' + cols.map(function (k) { var hex = ""; D.P.some(function (p) { return (p.col || []).some(function (x) { if (lower(x.n) === k) { hex = x.hex; return true; } }); }); return '<span><i style="--c:' + hex + '"></i>' + esc(k.charAt(0).toUpperCase() + k.slice(1)) + "</span>"; }).join("") + "</div>" : "") +
      '<p class="sn-tl">Senast sparat</p><div class="sn-saved">' + liked.map(function (e) { var p = prod(e.id); return '<a href="#p-' + p.id + '" title="' + esc(p.n) + '"><img src="' + T.psrc(p, e.ci || 0) + '" alt="' + esc(p.n) + '" loading="lazy"></a>'; }).join("") + "</div>" +
      '<div class="acts"><a class="btn ghost sm" href="#onskelista">Önskelistan</a><button class="linkbtn" data-act="snReset">Glöm min smak</button></div></div>';
  }
  function counter() { var n = deck().length, c = cur(); return n ? n + (n === 1 ? " kort kvar" : " kort kvar") + " som passar " + esc(c.name) : ""; }
  function paint() {
    var d = $("#snDeck"); if (!d) return;
    d.innerHTML = deckHtml(); $("#snCount").innerHTML = counter();
    var empty = !$(".sn-card.top", d); $$(".sn-btns button[data-act^='snDo']").forEach(function (b) { b.disabled = empty; });
    var u = $("#snUndo"); if (u) u.disabled = !sn.undo.length;
    var tp = $("#snTaste"); if (tp) tp.innerHTML = tasteHtml();
    wire();
  }

  /* ---------- sidan ---------- */
  V.sniffa = function () {
    var c = cur();
    return '<div class="wrap sniffa"><div class="sn-grid"><div class="sn-intro"><header class="page-head sn-head"><span class="eyebrow">Sniffa</span><h1>Svep fram favoriter.</h1><p class="lead">Bara sådant som passar ' + esc(c.name) + ", i rätt storlek. Höger sparar, vänster hoppar över och uppåt lägger i varukorgen.</p></header>" + chips(c) + "</div>" +
      '<section class="sn-play" aria-label="Sniffa bland produkter"><div class="sn-deck" id="snDeck"></div><p class="sn-count" id="snCount" aria-live="polite"></p>' +
      '<div class="sn-btns"><button class="sn-b-undo" id="snUndo" data-act="snUndo" aria-label="Ångra senaste svepet" title="Ångra">' + I.undo + '</button><button class="sn-b-no" data-act="snDo" data-v="-1" aria-label="Nej tack" title="Nej tack (vänsterpil)">' + I.no + '</button><button class="sn-b-cart" data-act="snDo" data-v="2" aria-label="Lägg i varukorgen" title="Lägg i varukorgen (uppåtpil)">' + I.cart + '</button><button class="sn-b-yes" data-act="snDo" data-v="1" aria-label="Spara i önskelistan" title="Spara (högerpil)">' + I.yes + "</button></div>" +
      '<p class="sr" id="snLive" aria-live="polite"></p></section><aside class="sn-side"><div id="snTaste"></div>' + T.exNote() + "</aside></div></div>";
  };
  AFTER.sniffa = function () {
    paint();
    var seen = 0; try { seen = localStorage.getItem(HK); } catch (e) { }
    if (!seen && $(".sn-card.top")) {
      var h = document.createElement("div"); h.className = "sn-hint"; h.setAttribute("role", "note");
      h.innerHTML = '<div><span class="sn-hand" aria-hidden="true"></span><p><b>Svep höger</b> för att spara, <b>vänster</b> för nej tack och <b>uppåt</b> för varukorgen. Knapparna under gör samma sak.</p><button class="btn sun sm" data-act="snHint">Jag fattar</button></div>';
      $("#snDeck").appendChild(h);
    }
  };
  ACT.snHint = function () { try { localStorage.setItem(HK, "1"); } catch (e) { } var h = $(".sn-hint"); if (h) h.remove(); };
  ACT.snCat = function (el) { sn.cat = el.dataset.v; $$(".sn-cats .chip").forEach(function (b) { var on = b.dataset.v === sn.cat; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); paint(); };
  ACT.snAgain = function () { var sp = cur().species; S.sniff = S.sniff.filter(function (e) { return !(e.sp === sp && e.v < 0 && (sn.cat === "alla" || (prod(e.id) || {}).cat === sn.cat)); }); save(); sn.undo = []; paint(); toast("Korten du hoppade över är tillbaka"); };
  ACT.snReset = function () { var sp = cur().species; S.sniff = S.sniff.filter(function (e) { return e.sp !== sp; }); save(); sn.undo = []; paint(); toast("Smaken är nollställd. Önskelistan är kvar."); };

  /* ---------- svep ---------- */
  function commit(v, card) {
    var id = card.dataset.id, ci = +card.dataset.ci || 0, p = prod(id), c = cur(), rec = { id: id, ci: ci, v: v, sp: c.species, at: Date.now() }, u = { rec: rec };
    if (v === 1 && S.fav.indexOf(id) < 0) { S.fav.push(id); u.fav = 1; }
    if (v === 2) { var f = fit(p, c); T.addCart(id, ci, f.size || null, null, true); u.cart = { id: id, ci: ci, size: f.size || null }; }
    S.sniff.push(rec); if (S.sniff.length > MAXLOG) S.sniff = S.sniff.slice(-MAXLOG);
    sn.undo.push(u); if (sn.undo.length > 20) sn.undo.shift();
    save(); T.chrome();
    var live = $("#snLive"); if (live) live.textContent = (v === 1 ? "Sparad i önskelistan: " : v === 2 ? "Lagd i varukorgen: " : "Hoppade över: ") + p.n;
    if (v === 2) toast(p.n + " ligger i varukorgen" + (u.cart.size && u.cart.size !== "En storlek" ? ", storlek " + u.cart.size : ""));
    else if (v === 1 && S.sniff.filter(function (e) { return e.v > 0; }).length === 1) toast("Sparad i önskelistan på din profil");
  }
  function fly(card, v, dx, dy) {
    if (sn.busy) return; sn.busy = true;
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tx = v === 2 ? 0 : (v > 0 ? 1 : -1) * (innerWidth * 0.9 + 200), ty = v === 2 ? -(innerHeight * 0.8) : (dy || 0) * 1.5;
    card.classList.add(v === 1 ? "go-yes" : v === 2 ? "go-cart" : "go-no");
    var end = function () { sn.busy = false; commit(v, card); paint(); var n = $(".sn-card.top"); if (n && document.activeElement && document.activeElement.closest && document.activeElement.closest(".sn-play")) n.focus({ preventScroll: true }); };
    if (calm || !card.animate) { end(); return; }
    var a = card.animate([{ transform: card.style.transform || "none", opacity: 1 }, { transform: "translate(" + tx + "px," + ty + "px) rotate(" + (v === 2 ? 0 : v * 24) + "deg)", opacity: 0.2 }], { duration: 380, easing: "cubic-bezier(.3,.6,.3,1)", fill: "forwards" });
    a.onfinish = end;
  }
  ACT.snDo = function (el) { var card = $(".sn-card.top"); if (card) fly(card, +el.dataset.v); };
  ACT.snUndo = function () {
    var u = sn.undo.pop(); if (!u) return;
    var i = S.sniff.lastIndexOf(u.rec); if (i >= 0) S.sniff.splice(i, 1);
    if (u.fav) { var k = S.fav.indexOf(u.rec.id); if (k >= 0) S.fav.splice(k, 1); }
    if (u.cart) { var it = S.cart.filter(function (x) { return x.id === u.cart.id && x.ci === u.cart.ci && x.size === u.cart.size && !x.note; })[0]; if (it) { it.qty--; if (it.qty <= 0) S.cart.splice(S.cart.indexOf(it), 1); } }
    save(); T.chrome(); paint(); var live = $("#snLive"); if (live) live.textContent = "Ångrade: " + (prod(u.rec.id) || {}).n;
  };
  function wire() {
    var card = $(".sn-card.top"); if (!card || card.dataset.w) return; card.dataset.w = 1;
    var x0 = 0, y0 = 0, dx = 0, dy = 0, on = false, moved = false, pid = null;
    card.addEventListener("pointerdown", function (e) {
      if (e.button || sn.busy || e.target.closest("a")) return;
      on = true; moved = false; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
      card.setPointerCapture(pid); card.classList.add("drag");
    });
    card.addEventListener("pointermove", function (e) {
      if (!on || e.pointerId !== pid) return;
      dx = e.clientX - x0; dy = e.clientY - y0; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      card.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + dx / 18 + "deg)";
      var up = dy < -40 && Math.abs(dy) > Math.abs(dx);
      card.style.setProperty("--yes", up ? 0 : Math.max(0, Math.min(1, dx / 110)));
      card.style.setProperty("--no", up ? 0 : Math.max(0, Math.min(1, -dx / 110)));
      card.style.setProperty("--cart", up ? Math.min(1, -dy / 130) : 0);
    });
    function release(e) {
      if (!on || (e && e.pointerId !== pid)) return; on = false; card.classList.remove("drag");
      var up = dy < -120 && Math.abs(dy) > Math.abs(dx);
      if (up) fly(card, 2, dx, dy);
      else if (Math.abs(dx) > 110) fly(card, dx > 0 ? 1 : -1, dx, dy);
      else { card.style.transform = ""; card.style.setProperty("--yes", 0); card.style.setProperty("--no", 0); card.style.setProperty("--cart", 0); if (!moved && e && e.type === "pointerup") T.go("p-" + card.dataset.id); }
    }
    card.addEventListener("pointerup", release); card.addEventListener("pointercancel", function () { on = false; card.classList.remove("drag"); card.style.transform = ""; });
  }
  document.addEventListener("keydown", function (e) {
    if (T.view().name !== "sniffa" || e.altKey || e.ctrlKey || e.metaKey || !$("#modal").hidden || document.body.classList.contains("nosa-open")) return;
    var t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || (t.closest && t.closest(".sn-cats, .acts, .sn-taste")))) return;
    var card = $(".sn-card.top"), k = e.key;
    if (k === "ArrowRight" && card) { e.preventDefault(); fly(card, 1); }
    else if (k === "ArrowLeft" && card) { e.preventDefault(); fly(card, -1); }
    else if (k === "ArrowUp" && card) { e.preventDefault(); fly(card, 2); }
    else if ((k === "Backspace" || k === "z") && sn.undo.length) { e.preventDefault(); ACT.snUndo(); }
  });

  /* ---------- ingångar: startsidan och butiken ---------- */
  T.sniffHome = function () {
    var c = cur(), d = deck().slice(0, 3);
    if (d.length < 3) return "";
    return '<section class="block tight sn-home"><div class="wrap"><div class="sn-promo rv"><div class="sn-promo-t stack"><span class="eyebrow">Sniffa</span><h2>Svep fram ' + esc(T.gen(c.name)) + " favoriter.</h2><p>Höger sparar, vänster hoppar över. Allt passar " + esc(c.name) + " och hamnar på din profil.</p>" +
      '<div class="acts"><a class="btn sun" href="#sniffa">Börja sniffa</a></div></div><a class="sn-mini" href="#sniffa" aria-hidden="true" tabindex="-1">' +
      d.map(function (it, i) { return '<span class="m' + i + '" style="--tint:' + TINT[hash(it.p.id) % 5] + '"><img src="' + T.psrc(it.p, it.ci) + '" alt="" loading="lazy"></span>'; }).reverse().join("") + "</a></div></div></section>";
  };
  T.sniffShop = function () {
    return '<a class="mm-tog sn-tog" href="#sniffa"><span class="sn-tog-ic" aria-hidden="true">' + I.yes + "</span><span><b>Sniffa: svep fram favoriter</b><small>Bara det som passar " + esc(cur().name) + "</small></span></a>";
  };
})();
