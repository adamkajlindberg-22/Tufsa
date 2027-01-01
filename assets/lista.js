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
  function me() { return S.acct && S.acct.name ? String(S.acct.name).trim().split(/\s+/)[0] : ""; }
  function catName(id) { return (T.D.CATS.filter(function (x) { return x.id === id; })[0] || { n: "" }).n; }
  function ciOf(id) { for (var i = S.sniff.length - 1; i >= 0; i--) if (S.sniff[i].id === id) return S.sniff[i].ci || 0; return 0; }

  /* ---------- avsändaren: länken ---------- */
  function wishLink() {
    var c = T.cur(), alla = S.fav.map(prod).filter(function (p) { return p && !p.gift && T.inShop(p.id); });
    /* varje vara får storleken för det husdjur den passar; det någon inte tål följer inte med */
    var ok = alla.filter(function (p) { return !/allergisk/.test(T.fit(p, T.who(p)).warn || ""); }), items = ok.slice(-30).reverse().map(function (p) { return [p.id, ciOf(p.id), T.fit(p, T.who(p)).size || ""]; });
    wishLink.bort = alla.length - ok.length; wishLink.fler = ok.length - items.length;
    return items.length ? window.TUFSA_ADR.abs("lista/" + enc({ w: me(), p: c.name, s: c.species, i: items })) : "";
  }
  T.wishBox = function () { if (link) link = wishLink(); return link ? '<label class="sn-link wish-link"><span class="sr">Länk till önskelistan</span><input readonly value="' + esc(link) + '" onfocus="this.select()"></label>' : ""; };
  ACT.wishShare = async function () {
    var url = wishLink(), c = T.cur();
    if (!url) { toast(S.fav.length ? "Inget i önskelistan går att dela just nu" : "Spara något i önskelistan först"); return; }
    var kvar = wishLink.bort ? " " + (wishLink.bort === 1 ? "En sak" : wishLink.bort + " saker") + " som husdjuret inte tål är inte med." : wishLink.fler ? " De 30 senaste är med." : "";
    if (navigator.share) { try { await navigator.share({ title: T.gen(c.name) + " önskelista", text: "Här är " + T.gen(c.name) + " önskelista på Tufsa. Storlekarna är redan valda.", url: url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    var ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { }
    link = url; T.render(); var i = $(".wish-link input"); if (i) i.focus();
    toast((ok ? "Länken är kopierad. Skicka den till familj och vänner." : "Kopiera länken och skicka den.") + kvar);
  };

  /* ---------- mottagaren: listan ---------- */
  function clean(o) {
    if (!o || !Array.isArray(o.i)) return null;
    var seen = {}, items = o.i.filter(function (x) { return Array.isArray(x) && typeof x[0] === "string" && prod(x[0]) && !prod(x[0]).gift && !seen[x[0]] && (seen[x[0]] = 1); }).slice(0, 30)
      .map(function (x) { var p = prod(x[0]), ci = Math.max(0, Math.min((p.col || []).length - 1, Math.floor(+x[1] || 0))); return { p: p, ci: ci, size: typeof x[2] === "string" ? x[2].slice(0, 24) : "" }; });
    if (!items.length) return Object.keys(o.i).length ? { slut: 1 } : null;
    return { who: String(o.w || "").slice(0, 30), pet: String(o.p || "").slice(0, 30) || "husdjuret", items: items };
  }
  /* mottagaren ser husdjurets namn på brickan och skålen, och en vara ur listan i sidhuvudet */
  function graverat(o) { return o.pet && o.pet !== "husdjuret" ? ' data-namn="' + esc(o.pet) + '"' : ""; }
  function huvud(o, id) { var l = o.items.filter(function (x) { return x.p && window.TD.CUT[x.p.id] && (!id || x.p.id === id); })[0]; return l ? ' data-cut="' + l.p.id + ":" + (l.ci || 0) + '"' : ""; }
  function gifts() { try { return JSON.parse(localStorage.getItem(GK) || "{}") || {}; } catch (e) { return {}; } }
  function setGift(k, on) { var g = gifts(); if (on) g[k] = Date.now(); else delete g[k]; try { localStorage.setItem(GK, JSON.stringify(g)); } catch (e) { } }
  function note() { return "Present till " + list.pet; }
  V.lista = function (arg) {
    var o = null; try { o = clean(dec(arg || "")); } catch (e) { o = null; }
    list = o; key = hash(String(arg || ""));
    if (o && o.slut) { list = null; return '<div class="wrap"><header class="page-head"><span class="eyebrow">Önskelista</span><h1>Sakerna på listan säljs inte längre.</h1><p class="lead">Be om en ny länk, eller ge ett ' + (T.has("presentkort") ? "presentkort, så väljer de själva" : "något annat ur butiken") + '.</p><div class="acts">' + (T.has("presentkort") ? '<a class="btn pri" href="#presentkort">Ge ett presentkort</a>' : "") + '<a class="btn ghost" href="#butik">Till butiken</a></div></header></div>'; }
    if (!o) return '<div class="wrap"><header class="page-head bruten"><span class="eyebrow">Önskelista</span><h1>Länken gick inte att läsa.</h1><p class="lead">Be om en ny länk, eller titta runt i butiken så länge.</p><div class="acts"><a class="btn pri" href="#butik">Till butiken</a></div></header></div>';
    var g = gifts(), n = o.items.filter(function (it) { return g[key + ":" + it.p.id]; }).length, pg = esc(T.gen(o.pet));
    return '<div class="wrap lista"' + graverat(o) + '><header class="page-head"' + huvud(o) + '><span class="eyebrow">Önskelista</span><h1>' + pg + " önskelista.</h1>" +
      '<p class="lead">' + (o.who ? esc(o.who) + " har sparat" : "Här är") + " det " + esc(o.pet) + " önskar sig. Storleken är redan vald efter " + pg + " mått, så det passar.</p>" +
      (n ? '<p class="gl-count">' + n + (n === 1 ? " sak" : " saker") + " köper du redan</p>" : "") + "</header>" +
      '<div class="gl-grid">' + o.items.map(function (it, i) {
        var p = it.p, on = !!g[key + ":" + p.id], col = p.col[it.ci], meta = [p.col.length > 1 && col ? col.n : "", it.size && it.size !== "En storlek" ? T.szLbl(p) + " " + it.size : it.size ? "en storlek" : ""].filter(Boolean).join(", ");
        return '<article class="gl-item' + (on ? " on" : "") + '"><a class="gl-img" href="#p-' + p.id + '" style="--tint:' + TINT[i % 5] + '" aria-label="' + esc(p.n) + '"><img src="' + T.psrc(p, it.ci) + '" alt="" loading="lazy">' + (on ? '<span class="gl-badge">Du köper den här</span>' : "") + "</a>" +
          '<div class="gl-b"><small>' + esc(catName(p.cat)) + "</small><h2>" + esc(p.n) + "</h2>" + (meta ? "<p>" + esc(meta.charAt(0).toUpperCase() + meta.slice(1)) + "</p>" : "") + "<b>" + kr(p.pr) + "</b>" +
          '<div class="acts">' + (on ? '<button class="btn ghost sm" data-act="glUndo" data-i="' + i + '">Ångra</button>' : '<button class="btn sun sm" data-act="glBuy" data-i="' + i + '">Köp som present</button>') + "</div></div></article>";
      }).join("") + "</div>" +
      '<div class="panel gl-foot"><div><h3>Så fungerar det</h3><p>Det du väljer läggs i varukorgen i rätt storlek och märks som present. Kryssa i <b>Det här är en present</b> i kassan, så skriver vi din hälsning på ett kort i paketet.</p>' +
      '<p class="note">Markeringen ”Du köper den här” syns bara på den här enheten. Är ni flera som handlar, säg till varandra vem som köper vad.</p></div>' +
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
    toast(c ? it.p.n + " är borttagen ur varukorgen" : "Markeringen är borttagen");
  };

  /* ---------- Låt familjen rösta ----------
     Kunden väljer två till fyra sparade saker och skickar en länk. Den som får länken trycker på sin favorit och
     skickar svaret tillbaka som en ny länk. När kunden öppnar svaret läggs rösten till. Allt ligger i länkarna. */
  var RK = "tufsa-rost", poll = null, pick = [], rlink = "";
  function polls() { try { return JSON.parse(localStorage.getItem(RK) || "{}") || {}; } catch (e) { return {}; } }
  function keepPolls(o) { var k = Object.keys(o).sort(function (a, b) { return o[b].t - o[a].t; }).slice(0, 8), n = {}; k.forEach(function (x) { n[x] = o[x]; }); try { localStorage.setItem(RK, JSON.stringify(n)); } catch (e) { } }
  function rid() { return Math.random().toString(36).slice(2, 9); }
  function txt(x, n) { return String(x || "").replace(/\s+/g, " ").trim().slice(0, n); }
  function pollable() { var c = T.cur(); return S.fav.map(prod).filter(function (p) { return p && !p.gift && T.inShop(p.id) && !T.fit(p, c).no; }).reverse(); }
  function pollUrl(o) { return window.TUFSA_ADR.abs("rosta/" + enc(o)); }
  function latest() { var o = polls(), k = Object.keys(o).sort(function (a, b) { return o[b].t - o[a].t; })[0]; return k ? o[k] : null; }
  async function send(url, title, text, ok) {
    if (navigator.share) { try { await navigator.share({ title: title, text: text, url: url }); return true; } catch (e) { if (e && e.name === "AbortError") return false; } }
    var done = false; try { await navigator.clipboard.writeText(url); done = true; } catch (e) { }
    rlink = url; toast(done ? ok : "Kopiera länken och skicka den."); return true;
  }
  /* dela en enskild produkt: telefonens delningsmeny, annars kopieras länken */
  T.ACT.pdDela = async function (el) {
    var p = prod(el.dataset.id); if (!p) return; var url = window.TUFSA_ADR.abs("p-" + p.id), text = "Titta på " + p.n + " hos Tufsa.";
    if (navigator.share) { try { await navigator.share({ title: p.n, text: text, url: url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); toast("Länken till " + p.n + " är kopierad."); } catch (e) { toast("Kopiera adressen i webbläsaren och skicka den."); }
  };
  T.pollBtn = function () { return pollable().length > 1 ? '<button class="btn sun sm" data-act="roNew">Låt familjen rösta</button>' : ""; };
  T.pollBox = function () {
    var o = latest(); if (!o) return ""; var n = o.v.length, top = lead(o);
    return '<a class="ro-line" href="#rosta/' + esc(o.c) + '"><span class="ro-mini">' + o.i.map(prod).filter(Boolean).slice(0, 3).map(function (p) { return '<img src="' + T.psrc(p, 0) + '" alt="">'; }).join("") + "</span><span><b>Din omröstning</b><small>" + (n ? n + (n === 1 ? " röst" : " röster") + (top ? ", " + esc(prod(top).n) + " leder" : ", oavgjort") : "Inga röster än") + '</small></span><span class="linkbtn">Visa</span></a>';
  };
  function lead(o) { var c = {}; o.v.forEach(function (x) { c[x.id] = (c[x.id] || 0) + 1; }); var k = Object.keys(c).filter(prod).sort(function (a, b) { return c[b] - c[a]; }); return k.length && (k.length < 2 || c[k[0]] > c[k[1]]) ? k[0] : ""; }
  function pickHtml() {
    var l = pollable().slice(0, 12), full = pick.length >= 4;
    return '<span class="eyebrow">Omröstning</span><h2>Vad ska de välja mellan?</h2><p>Välj två till fyra saker ur ' + esc(T.gen(T.cur().name)) + ' önskelista.</p><div class="ro-pick">' + l.map(function (p) { var on = pick.indexOf(p.id) >= 0; return '<button type="button" data-act="roPick" data-id="' + p.id + '" aria-pressed="' + on + '"' + (!on && full ? " disabled" : "") + '><img src="' + T.psrc(p, ciOf(p.id)) + '" alt=""><b>' + esc(p.n) + "</b><small>" + kr(p.pr) + "</small></button>"; }).join("") + "</div>" +
      '<div class="acts"><button class="btn pri" data-act="roSend"' + (pick.length < 2 ? " disabled" : "") + ">" + (pick.length < 2 ? "Välj minst två" : "Skicka omröstningen") + '</button><button type="button" class="btn ghost" data-act="close">Avbryt</button></div>';
  }
  ACT.roNew = function () { pick = pollable().slice(0, 2).map(function (p) { return p.id; }); T.modal(pickHtml(), "ro-box"); };
  ACT.roPick = function (el) {
    var id = el.dataset.id, i = pick.indexOf(id); if (i >= 0) pick.splice(i, 1); else if (pick.length < 4) pick.push(id);
    var b = $(".ro-box"), x = $(".ib.x", b), y = $(".ro-pick", b).scrollTop; b.innerHTML = ""; b.appendChild(x); b.insertAdjacentHTML("beforeend", pickHtml()); $(".ro-pick", b).scrollTop = y;
    var f = $('.ro-pick [data-id="' + id + '"]', b); if (f) f.focus({ preventScroll: true });
  };
  ACT.roSend = async function () {
    if (pick.length < 2) return;
    var fr = T.view(), c = T.cur(), o = { k: rid(), w: me(), p: c.name, i: pick.map(function (id) { return [id, ciOf(id)]; }) }, code = enc(o), all = polls();
    all[o.k] = { t: Date.now(), c: code, p: c.name, i: pick.slice(), v: [] }; keepPolls(all); T.closeAll();
    await send(pollUrl(o), "Vad ska " + c.name + " få?", "Hjälp mig att välja till " + c.name + ". Tryck på din favorit.", "Länken är kopierad. Skicka den till familjen.");
    var v = T.view(); if (v.name === fr.name && v.arg === fr.arg) T.go("rosta/" + code); /* har kunden gått vidare under tiden får hen vara där */
  };
  function cleanPoll(o) {
    if (!o || typeof o.k !== "string" || !/^[a-z0-9]{4,12}$/.test(o.k) || !Array.isArray(o.i)) return null;
    var seen = {}, it = o.i.filter(function (x) { return Array.isArray(x) && typeof x[0] === "string" && prod(x[0]) && !seen[x[0]] && (seen[x[0]] = 1); }).slice(0, 4).map(function (x) { var p = prod(x[0]); return { p: p, ci: Math.max(0, Math.min(p.col.length - 1, Math.floor(+x[1] || 0))) }; });
    if (it.length < 2) return null;
    return { k: o.k, who: txt(o.w, 30), pet: txt(o.p, 30) || "husdjuret", items: it, v: typeof o.v === "string" && seen[o.v] ? o.v : "", n: txt(o.n, 24), r: /^[a-z0-9]{4,12}$/.test(o.r || "") ? o.r : "" };
  }
  function tile(it, i, mode, votes, max) {
    var p = it.p, n = votes ? votes.length : 0, on = mode === "val" && poll.pick === p.id;
    var inner = '<span class="ro-img" style="--tint:' + TINT[i % 5] + '"><img src="' + T.psrc(p, it.ci) + '" alt=""></span><span class="ro-b"><b>' + esc(p.n) + "</b><small>" + (p.col.length > 1 ? esc(p.col[it.ci].n) + " · " : "") + kr(p.pr) + "</small></span>";
    if (mode === "val") return '<button type="button" class="ro-t' + (on ? " on" : "") + '" data-act="roVote" data-id="' + p.id + '" aria-pressed="' + on + '">' + inner + '<span class="ro-ok" aria-hidden="true">' + (on ? "Din favorit" : "Välj den här") + "</span></button>";
    return '<article class="ro-t res' + (n && n === max ? " on" : "") + '"><a href="#p-' + p.id + '" aria-label="' + esc(p.n) + '">' + inner + '</a><span class="ro-bar" aria-hidden="true"><i style="--w:' + (max ? n / max * 100 : 0) + '%"></i></span><p><b>' + n + (n === 1 ? " röst" : " röster") + "</b>" + (n ? " från " + esc(votes.map(function (x) { return x.n || "någon"; }).join(", ")) : "") + '</p><button class="btn ' + (n && n === max ? "pri" : "ghost") + ' sm" data-act="roBuy" data-id="' + p.id + '">' + "Välj den här</button></article>";
  }
  V.rosta = function (arg) {
    var o = null; try { o = cleanPoll(dec(arg || "")); } catch (e) { o = null; }
    if (!o) { poll = null; return '<div class="wrap"><header class="page-head bruten"><span class="eyebrow">Omröstning</span><h1>Länken gick inte att läsa.</h1><p class="lead">Be om en ny länk, eller titta runt i butiken så länge.</p><div class="acts"><a class="btn pri" href="#butik">Till butiken</a></div></header></div>'; }
    var all = polls(), own = all[o.k], fresh = false, g = esc(T.gen(o.pet));
    if (own && o.v && o.r && !own.v.some(function (x) { return x.r === o.r; })) { own.v.push({ r: o.r, id: o.v, n: o.n }); keepPolls(all); fresh = true; }
    if (own) {
      var by = function (id) { return own.v.filter(function (x) { return x.id === id; }); }, max = Math.max.apply(null, o.items.map(function (it) { return by(it.p.id).length; })), last = fresh || o.v ? own.v.filter(function (x) { return x.r === o.r; })[0] : null;
      poll = o;
      return '<div class="wrap ro"' + graverat(o) + '><header class="page-head"' + huvud(o) + '><span class="eyebrow">Din omröstning</span><h1>' + (last ? esc(last.n || "Någon") + " röstar på " + esc(prod(last.id).n) + "." : own.v.length ? "Så har de röstat." : "Nu väntar vi på rösterna.") + '</h1><p class="lead">' + (own.v.length ? own.v.length + (own.v.length === 1 ? " röst" : " röster") + " hittills." : "När någon svarar får du en länk tillbaka. Öppna den på den här enheten, så räknas rösten in.") + "</p></header>" +
        '<div class="ro-g n' + o.items.length + '">' + o.items.map(function (it, i) { return tile(it, i, "res", by(it.p.id), max); }).join("") + "</div>" +
        '<div class="acts ro-foot"><button class="btn sun" data-act="roAgain">Skicka länken igen</button><a class="btn ghost" href="#onskelista">Till önskelistan</a><button class="linkbtn" data-act="roDel">Ta bort omröstningen</button></div>' + linkBox() + "</div>";
    }
    if (o.v) { poll = null; return '<div class="wrap ro"' + graverat(o) + '><header class="page-head"' + huvud(o, o.v) + '><span class="eyebrow">Omröstning</span><h1>' + esc(o.n || "Någon") + " röstar på " + esc(prod(o.v).n) + '.</h1><p class="lead">Rösten räknas in när ' + (o.who ? esc(o.who) : "den som startade omröstningen") + ' öppnar länken på sin egen enhet.</p><div class="acts"><a class="btn pri" href="#p-' + o.v + '">Titta på ' + esc(prod(o.v).n) + "</a></div></header></div>"; }
    if (!poll || poll.k !== o.k) { poll = o; poll.pick = ""; rlink = ""; }
    var pk = poll.pick && prod(poll.pick);
    return '<div class="wrap ro"' + graverat(o) + '><header class="page-head"' + huvud(o) + '><span class="eyebrow">' + (o.who ? esc(o.who) + " behöver din röst" : "Din röst behövs") + "</span><h1>Vad ska " + esc(o.pet) + ' få?</h1><p class="lead">Tryck på din favorit och skicka svaret.</p></header>' +
      '<div class="ro-g n' + o.items.length + '">' + o.items.map(function (it, i) { return tile(it, i, "val"); }).join("") + "</div>" +
      '<form class="panel ro-send" data-act="roReply"' + (pk ? "" : " hidden") + '><label class="f" for="roN">Ditt namn<input class="field" id="roN" maxlength="24" autocomplete="given-name" placeholder="Så att de vet vem som röstat" value="' + esc(poll.name || me()) + '"></label><button class="btn pri big">Skicka rösten' + (pk ? " på " + esc(pk.n) : "") + "</button></form>" + linkBox() +
      '<p class="note">Du behöver inget konto. Rösten ligger i länken du skickar tillbaka.</p></div>';
  };
  function linkBox() { return rlink ? '<label class="sn-link ro-link"><span class="sr">Länk att skicka</span><input readonly value="' + esc(rlink) + '" onfocus="this.select()"></label>' : ""; }
  function again(f) { var y = scrollY; T.render(); scrollTo(0, y); var e = f && $(f); if (e) e.focus({ preventScroll: true }); }
  ACT.roVote = function (el) {
    if (!poll) return; var n = $("#roN"); if (n) poll.name = n.value; poll.pick = el.dataset.id; again('.ro-t[data-id="' + el.dataset.id + '"]');
    var b = $(".ro-t.on"), r = b && b.getBoundingClientRect(); if (r && T.burst) T.burst(r.left + r.width / 2, r.top + r.height * .4);
    var fm = $(".ro-send"), q = fm && fm.getBoundingClientRect(); if (q && q.bottom > innerHeight - 100) fm.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  ACT.roReply = async function () {
    if (!poll || !poll.pick) return; var n = txt($("#roN").value, 24), p = prod(poll.pick); poll.name = n; poll.r = poll.r || rid();
    var u = pollUrl({ k: poll.k, w: poll.who, p: poll.pet, i: poll.items.map(function (it) { return [it.p.id, it.ci]; }), v: p.id, n: n, r: poll.r });
    if (await send(u, "Min röst: " + p.n, "Jag röstar på " + p.n + " till " + poll.pet + ".", "Svaret är kopierat. Skicka länken tillbaka" + (poll.who ? " till " + poll.who : "") + ".")) again();
  };
  ACT.roAgain = async function () { if (!poll) return; await send(pollUrl({ k: poll.k, w: poll.who, p: poll.pet, i: poll.items.map(function (it) { return [it.p.id, it.ci]; }) }), "Vad ska " + poll.pet + " få?", "Hjälp mig att välja till " + poll.pet + ". Tryck på din favorit.", "Länken är kopierad. Skicka den till familjen."); again(); };
  ACT.roDel = function () { if (!poll) return; var all = polls(), k = poll.k, old = all[k]; delete all[k]; keepPolls(all); rlink = ""; T.go("onskelista"); toast("Omröstningen är borttagen", function () { var a = polls(); a[k] = old; keepPolls(a); T.render(); }); };
  ACT.roBuy = function (el) { var it = poll && poll.items.filter(function (x) { return x.p.id === el.dataset.id; })[0]; if (!it) return; if (it.p.sizes && it.p.sizes.length > 1) { var f = T.fit(it.p, T.cur()); if (!f.size) { T.go("p-" + it.p.id); return; } T.addCart(it.p.id, it.ci, f.size); } else T.addCart(it.p.id, it.ci, it.p.sizes ? it.p.sizes[0] : null); };
})();
