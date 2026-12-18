/* Tufsa – delbar önskelista.
   Kunden skickar en länk med önskelistan, med storleken redan vald efter husdjurets mått. Den som får länken
   ser listan, köper något som present (läggs i varukorgen i rätt storlek, märkt som present) och markeras som
   "Du köper den här" så att samma sak inte köps två gånger från den enheten. Listan ligger i länken, så det
   behövs varken konto eller server. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, esc = T.esc, kr = T.kr, V = T.V, ACT = T.ACT, prod = T.prod, toast = T.toast;
  var GK = "tufsa-gavor", link = "", list = null, key = "";
  var TINT = ["var(--sage)", "var(--sky)", "var(--blush)", "#F7E6B5", "var(--soft)"];
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }
  function base() { return location.href.split("#")[0]; }
  function me() { return S.acct && S.acct.name ? String(S.acct.name).trim().split(/\s+/)[0] : ""; }
  function catName(id) { return (T.D.CATS.filter(function (x) { return x.id === id; })[0] || { n: "" }).n; }
  function ciOf(id) { for (var i = S.sniff.length - 1; i >= 0; i--) if (S.sniff[i].id === id) return S.sniff[i].ci || 0; return 0; }

  /* ---------- avsändaren: länken ---------- */
  function wishLink() {
    var c = T.cur();
    var items = S.fav.map(prod).filter(function (p) { return p && !p.gift && T.inShop(p.id) && !T.fit(p, c).no; }).slice(0, 30)
      .map(function (p) { var f = T.fit(p, c); return [p.id, ciOf(p.id), f.size || ""]; });
    return items.length ? base() + "#lista/" + enc({ w: me(), p: c.name, s: c.species, i: items }) : "";
  }
  T.wishBox = function () { return link ? '<label class="sn-link wish-link"><span class="sr">Länk till önskelistan</span><input readonly value="' + esc(link) + '" onfocus="this.select()"></label>' : ""; };
  ACT.wishShare = async function () {
    var url = wishLink(), c = T.cur();
    if (!url) { toast("Inget i önskelistan finns i " + T.gen(c.name) + " storlek att dela"); return; }
    if (navigator.share) { try { await navigator.share({ title: T.gen(c.name) + " önskelista", text: "Här är " + T.gen(c.name) + " önskelista på Tufsa. Storlekarna är redan valda.", url: url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    var ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { }
    link = url; T.render(); var i = $(".wish-link input"); if (i) i.focus();
    toast(ok ? "Länken är kopierad. Skicka den till familj och vänner." : "Kopiera länken och skicka den.");
  };

  /* ---------- mottagaren: listan ---------- */
  function clean(o) {
    if (!o || !Array.isArray(o.i)) return null;
    var seen = {}, items = o.i.filter(function (x) { return Array.isArray(x) && typeof x[0] === "string" && prod(x[0]) && !prod(x[0]).gift && !seen[x[0]] && (seen[x[0]] = 1); }).slice(0, 30)
      .map(function (x) { var p = prod(x[0]), ci = Math.max(0, Math.min((p.col || []).length - 1, Math.floor(+x[1] || 0))); return { p: p, ci: ci, size: typeof x[2] === "string" ? x[2].slice(0, 24) : "" }; });
    if (!items.length) return null;
    return { who: String(o.w || "").slice(0, 30), pet: String(o.p || "").slice(0, 30) || "husdjuret", items: items };
  }
  function gifts() { try { return JSON.parse(localStorage.getItem(GK) || "{}") || {}; } catch (e) { return {}; } }
  function setGift(k, on) { var g = gifts(); if (on) g[k] = Date.now(); else delete g[k]; try { localStorage.setItem(GK, JSON.stringify(g)); } catch (e) { } }
  function note() { return "Present till " + list.pet; }
  V.lista = function (arg) {
    var o = null; try { o = clean(dec(arg || "")); } catch (e) { o = null; }
    list = o; key = hash(String(arg || ""));
    if (!o) return '<div class="wrap"><header class="page-head"><span class="eyebrow">Önskelista</span><h1>Länken gick inte att läsa.</h1><p class="lead">Be om en ny länk, eller titta runt i butiken så länge.</p><div class="acts"><a class="btn pri" href="#butik">Till butiken</a></div></header></div>';
    var g = gifts(), n = o.items.filter(function (it) { return g[key + ":" + it.p.id]; }).length, pg = esc(T.gen(o.pet));
    return '<div class="wrap lista"><header class="page-head"><span class="eyebrow">Önskelista</span><h1>' + pg + " önskelista.</h1>" +
      '<p class="lead">' + (o.who ? esc(o.who) + " har sparat" : "Här är") + " det " + esc(o.pet) + " önskar sig. Storleken är redan vald efter " + pg + " mått, så det passar.</p>" +
      (n ? '<p class="gl-count">' + n + (n === 1 ? " sak" : " saker") + " köper du redan</p>" : "") + "</header>" +
      '<div class="gl-grid">' + o.items.map(function (it, i) {
        var p = it.p, on = !!g[key + ":" + p.id], col = p.col[it.ci], meta = [p.col.length > 1 && col ? col.n : "", it.size && it.size !== "En storlek" ? "storlek " + it.size : it.size ? "en storlek" : ""].filter(Boolean).join(", ");
        return '<article class="gl-item' + (on ? " on" : "") + '"><a class="gl-img" href="#p-' + p.id + '" style="--tint:' + TINT[i % 5] + '" aria-label="' + esc(p.n) + '"><img src="' + T.psrc(p, it.ci) + '" alt="" loading="lazy">' + (on ? '<span class="gl-badge">Du köper den här</span>' : "") + "</a>" +
          '<div class="gl-b"><small>' + esc(catName(p.cat)) + "</small><h2>" + esc(p.n) + "</h2>" + (meta ? "<p>" + esc(meta.charAt(0).toUpperCase() + meta.slice(1)) + "</p>" : "") + "<b>" + kr(p.pr) + "</b>" +
          '<div class="acts">' + (on ? '<button class="btn ghost sm" data-act="glUndo" data-i="' + i + '">Ångra</button>' : '<button class="btn sun sm" data-act="glBuy" data-i="' + i + '">Köp som present</button>') + "</div></div></article>";
      }).join("") + "</div>" +
      '<div class="panel gl-foot"><div><h3>Så fungerar det</h3><p>Det du väljer läggs i varukorgen i rätt storlek och märks som present. Kryssa i <b>Det här är en present</b> i kassan, så skriver vi din hälsning på ett kort i paketet.</p>' +
      '<p class="note">Visningsversion: markeringen "Du köper den här" syns bara på den här enheten. När butiken öppnar syns den för alla som har länken, men inte för den som har önskat, så att presenten förblir en överraskning.</p></div>' +
      '<div class="acts"><button class="btn pri" data-act="cart">Visa varukorgen</button><a class="btn ghost" href="#presentkort">Ge ett presentkort i stället</a></div></div></div>';
  };
  ACT.glBuy = function (el) {
    var it = list && list.items[+el.dataset.i]; if (!it) return;
    if (!T.inShop(it.p.id)) { toast("Den finns inte i butiken just nu"); return; }
    T.addCart(it.p.id, it.ci, it.size || null, note(), true); setGift(key + ":" + it.p.id, 1); T.chrome();
    var y = scrollY; T.render(); scrollTo(0, y); var b = $('[data-act="glUndo"][data-i="' + el.dataset.i + '"]'); if (b) b.focus({ preventScroll: true });
    toast(it.p.n + " ligger i varukorgen som present", function () { ACT.cart(); }, "Visa varukorgen");
  };
  ACT.glUndo = function (el) {
    var it = list && list.items[+el.dataset.i]; if (!it) return;
    var c = S.cart.filter(function (x) { return x.id === it.p.id && x.note === note(); })[0];
    if (c) { c.qty--; if (c.qty <= 0) S.cart.splice(S.cart.indexOf(c), 1); T.save(); }
    setGift(key + ":" + it.p.id, 0); T.chrome();
    var y = scrollY; T.render(); scrollTo(0, y); var b = $('[data-act="glBuy"][data-i="' + el.dataset.i + '"]'); if (b) b.focus({ preventScroll: true });
    toast(it.p.n + " är borttagen ur varukorgen");
  };
})();
