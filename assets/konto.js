/* Tufsa – konto: skapa konto, logga in, synk mellan enheter och sparade bilder.
   På den publicerade sidan används besökarens inloggning och en privat lagring per person.
   Saknas den (till exempel lokalt) sparas kontot i webbläsaren. */
(function () {
  "use strict";
  var ON = T.ON, S = T.S, $ = T.$, esc = T.esc, kr = T.kr, V = T.V, ACT = T.ACT, toast = T.toast, modal = T.modal, prod = T.prod;
  var SK = "tufsa-bilder", VK = "tufsa-valv", KEYS = ["pets", "act", "fav", "looks", "subs", "orders", "points", "watch", "addr", "sniff"], MAXB = 12;
  var IMGRE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  var cloud = { db: null, uid: null, state: "vantar", sure: false, busy: false, err: false, n: 0 };
  var shots = [], after = null, timer = null, pushing = false, again = false, lastSig = "";
  function shotLas(raw) { try { return (JSON.parse(raw || "[]") || []).filter(function (x) { return x && IMGRE.test(x.img || ""); }); } catch (e) { return []; } }
  function shotRa() { try { return localStorage.getItem(SK); } catch (e) { return undefined; } }
  var shotSist = shotRa(); shots = shotLas(shotSist);
  /* bilder som sparats eller tagits bort i en annan flik, även om den här har vilat under tiden */
  function shotFatt() { var nu = shotRa(); if (nu === undefined || nu === shotSist) return false; shots = T.vagIhop(shotLas(shotSist), shotLas(nu), shots); shotSist = nu; return true; }

  /* bilder som sparas i en annan flik */
  function shotVakna() { if (shotFatt() && T.view().name === "konto") paint(); }
  addEventListener("storage", function (e) { if (e.key === SK || e.key === null) shotVakna(); }); addEventListener("pageshow", function (e) { if (e.persisted) shotVakna(); }); document.addEventListener("visibilitychange", function () { if (!document.hidden) shotVakna(); });
  T.shotsWipe = function () { shots = []; keepShots(); if (cloud.state === "moln" && cloud.sure) setTimeout(sync, 300); };
  function keepShots() {
    shotFatt();
    /* ryms inte alla sparas så många som går, nyast först. Svaret är hur många som ligger kvar i webbläsaren. */
    for (var n = shots.length; n >= 0; n--) try { var r = JSON.stringify(shots.slice(0, n)); localStorage.setItem(SK, r); shotSist = r; return n; } catch (e) { }
    return 0;
  }
  function sig() { return JSON.stringify([KEYS.map(function (k) { return S[k]; }), S.acct && [S.acct.name, S.acct.mail, S.acct.news]], function (k, v) { return k === "photo" || k === "photoAt" || k === "photoSe" || k === "model" ? undefined : v; }); }
  function payload() {
    var o = JSON.parse(JSON.stringify({ k: KEYS.map(function (k) { return S[k]; }) }, function (k, v) { return k === "photo" || k === "photoAt" || k === "photoSe" || k === "model" ? undefined : v; })), d = { v: 1, at: S.acct.at || Date.now(), acct: { name: S.acct.name, mail: S.acct.mail, news: !!S.acct.news, since: S.acct.since } };
    KEYS.forEach(function (k, i) { d[k] = o.k[i]; }); return d;
  }
  function str(v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }
  function cleanAcct(a, at) { a = a || {}; return { name: str(a.name, 40) || "Kund", mail: str(a.mail, 120), news: !!a.news, since: +a.since || Date.now(), at: +at || Date.now(), via: a.via === "google" ? "google" : "" }; }
  function okPet(p) { return p && typeof p === "object" && typeof p.id === "string" && typeof p.name === "string" && (p.species === "hund" || p.species === "katt"); }
  function val(d, k) {
    var v = d[k];
    if (k === "points") return Math.max(0, +v || 0);
    if (k === "act") return typeof v === "string" ? v : null;
    if (k === "addr") return v && typeof v === "object" && !Array.isArray(v) ? { adr: str(v.adr, 80), post: str(v.post, 10), ort: str(v.ort, 40) } : null;
    if (!Array.isArray(v)) return [];
    v = JSON.parse(JSON.stringify(v));
    if (k === "pets") v = v.filter(okPet).map(T.tidyPet);
    if (k === "fav" || k === "watch") v = v.filter(function (x) { return typeof x === "string" && prod(x); });
    if (k === "looks") v = v.filter(function (x) { return x && prod(x.pid); });
    if (k === "sniff") v = v.filter(function (x) { return x && prod(x.id) && (x.v === 1 || x.v === -1 || x.v === 2 || x.v === 3) && (x.sp === "hund" || x.sp === "katt"); }).map(function (x) { var o = { id: x.id, ci: +x.ci || 0, v: x.v, sp: x.sp, at: +x.at || 0 }; if (x.d) o.d = 1; if (x.m) o.m = 1; if (typeof x.dd === "string" && /^\d{4}-\d\d-\d\d$/.test(x.dd)) o.dd = x.dd; return o; }).slice(-600);
    if (k === "subs") v = v.filter(function (x) { return x && prod(x.id); });
    if (k === "orders") v = v.filter(function (x) { return x && Array.isArray(x.items) && x.items.every(function (i) { return i && prod(i.id); }); });
    return v;
  }
  function photos() { var ph = {}; S.pets.forEach(function (p) { if (p.photo) ph[p.id] = [p.photo, p.photoAt, p.photoSe]; }); return ph; }
  function putPhotos(ph) { S.pets.forEach(function (p) { if (ph[p.id] && !p.photo) { p.photo = ph[p.id][0]; p.photoAt = ph[p.id][1]; if (ph[p.id][2]) p.photoSe = ph[p.id][2]; } }); }
  /* ersätt det lokala med det som finns på kontot (det är nyare) */
  function adopt(d) {
    var ph = photos(); KEYS.forEach(function (k) { S[k] = val(d, k); }); putPhotos(ph);
    S.acct = cleanAcct(d.acct, d.at); S.mail = S.acct.mail; lastSig = sig(); T.save(); paint(); T.visaNytt();
  }
  /* alla svep behålls i tidsordning, för svit, märken och dueller räknas ur dem */
  function nyaste(l) { var o = {}; return l.filter(function (e) { var k = [e.sp, e.id, e.at, e.v].join(); return e && !o[k] && (o[k] = 1); }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).slice(-600); }
  /* vid inloggning: lägg ihop kontots innehåll med det som gjorts på den här enheten som gäst */
  function merge(d) {
    var ph = photos(), loc = {}; KEYS.forEach(function (k) { loc[k] = S[k]; });
    KEYS.forEach(function (k) { S[k] = val(d, k); });
    loc.pets.forEach(function (p) { if (!S.pets.some(function (q) { return q.id === p.id; })) S.pets.push(p); });
    loc.fav.forEach(function (f) { if (S.fav.indexOf(f) < 0) S.fav.push(f); });
    (loc.watch || []).forEach(function (f) { if (S.watch.indexOf(f) < 0) S.watch.push(f); }); if (!S.addr) S.addr = loc.addr || null;
    loc.orders.forEach(function (o) { if (!S.orders.some(function (q) { return q.nr === o.nr; })) S.orders.unshift(o); });
    loc.looks.forEach(function (l) { if (!S.looks.some(function (q) { return q.pet === l.pet && q.pid === l.pid && q.ci === l.ci; })) S.looks.push(l); });
    loc.subs.forEach(function (s) { if (!S.subs.some(function (q) { return q.id === s.id; })) S.subs.push(s); });
    S.sniff = nyaste(S.sniff.concat(loc.sniff || []));
    S.points = S.points + (loc.points || 0); if (!S.act || !S.pets.some(function (p) { return p.id === S.act; })) S.act = loc.act;
    putPhotos(ph); T.fotoStad(S.pets, 1); S.acct = cleanAcct(d.acct, d.at); S.mail = S.acct.mail; lastSig = ""; T.save();
  }
  /* Läser in filen från "Ladda ner mina uppgifter". Det som redan finns här vinner över filen. */
  var FOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/, ALG = ["kyckling", "nöt", "fisk", "spannmål"], flytt = null;
  function rent(v, k) {
    if (typeof v === "string") return (k === "photo" || k === "av") && FOTO.test(v) ? v : v.replace(/[<>"`]/g, "").slice(0, 1200);
    if (Array.isArray(v)) return v.slice(0, 800).map(function (x) { return rent(x, ""); });
    if (v && typeof v === "object") { var o = {}; Object.keys(v).slice(0, 60).forEach(function (n) { if (/^[\wåäö]{1,20}$/i.test(n) && n !== "__proto__") o[n] = rent(v[n], n); }); return o; }
    return typeof v === "number" || typeof v === "boolean" ? v : null;
  }
  function lasFil(txt) {
    var j = JSON.parse(txt), u = j && j.uppgifter; if (!u || typeof u !== "object") throw 0;
    u = rent(u, ""); var d = {}; ["pets", "fav", "looks", "subs", "orders", "watch", "sniff"].forEach(function (k) { d[k] = Array.isArray(u[k]) ? val(u, k) : []; });
    d.pets = d.pets.filter(function (p) { return p.name.trim(); }).slice(0, 20).map(function (p) { p.id = /^[\w-]{1,40}$/.test(p.id) ? p.id : "p" + Date.now() + Math.floor(Math.random() * 1e4); p.name = p.name.slice(0, 24); p.allergy = p.allergy.filter(function (a) { return ALG.indexOf(a) >= 0; }); delete p.model; delete p.ex; delete p.av; if (!FOTO.test(p.photo || "")) { delete p.photo; delete p.photoAt; } return p; });
    d.addr = val(u, "addr"); d.points = val(u, "points"); return d;
  }
  function lasIn(d) {
    var nyP = d.pets.filter(function (p) { return !S.pets.some(function (q) { return q.id === p.id; }); }), nyF = d.fav.filter(function (f) { return S.fav.indexOf(f) < 0; });
    S.pets = S.pets.concat(nyP); S.fav = nyF.concat(S.fav); d.watch.forEach(function (f) { if (S.watch.indexOf(f) < 0) S.watch.push(f); });
    d.orders.forEach(function (o) { if (!S.orders.some(function (q) { return q.nr === o.nr; })) S.orders.push(o); });
    d.looks.forEach(function (l) { if (!S.looks.some(function (q) { return q.pet === l.pet && q.pid === l.pid && q.ci === l.ci; })) S.looks.push(l); });
    d.subs.forEach(function (s) { if (!S.subs.some(function (q) { return q.id === s.id; })) S.subs.push(s); });
    S.sniff = nyaste(S.sniff.concat(d.sniff));
    if (!S.addr && d.addr && d.addr.adr) S.addr = d.addr; if (!S.orders.length || !S.points) S.points = Math.max(S.points, d.points);
    if (!S.act && S.pets.length) S.act = S.pets[0].id; T.tidy(S); T.save(); return [nyP.length, nyF.length];
  }
  /* Safari, och alla webbläsare på iPhone, raderar det en sida har sparat när det har gått sju dagar utan besök (webkit.org/tracking-prevention).
     Ligger Tufsa på hemskärmen gäller det inte, men appen har ett eget lager och börjar tom. */
  var UA = navigator.userAgent, APP = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, IOS = /iphone|ipad|ipod/i.test(UA) || (/macintosh/i.test(UA) && navigator.maxTouchPoints > 1),
    SAF = IOS || (/macintosh/i.test(UA) && /version\/[\d.]+.*safari/i.test(UA) && !/chrome|firefox|edg/i.test(UA));
  T.iosApp = APP && IOS;
  function behall() { try { if (S.pets.length && !/firefox/i.test(UA) && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { }); } catch (e) { } }
  setTimeout(behall, 3000);
  T.sparHjalp = function () {
    if (!SAF || APP || !S.pets.length || cloud.state === "moln") return "";
    return '<section class="panel stack spar"><h3>Behåll det du har sparat</h3><p>' + (IOS ? "Webbläsaren på iPhone och iPad" : "Safari") + " raderar det du har sparat på en sida om du inte öppnar den på sju dagar. Lägg Tufsa " + (IOS ? "på hemskärmen" : "i Dock") + ', så ligger allt kvar.</p><ol class="spar-l"><li>Spara dina uppgifter i en fil.</li><li>' + (IOS ? "Tryck på <b>Dela</b> och välj <b>Lägg till på hemskärmen</b>." : "Välj <b>Arkiv</b> och <b>Lägg till i Dock</b>.") + '</li><li>Öppna appen, gå till <b>Konto</b> och läs in filen.</li></ol><div class="acts"><button type="button" class="btn sun sm" data-act="rgExport">Spara filen</button></div></section>';
  };
  function flyttBox(app) {
    if (app) return '<section class="panel stack spar"><h3>Har du redan ett Djurpass i webbläsaren?</h3><p>Appen börjar tom. Öppna Tufsa i webbläsaren, gå till <b>Konto</b>, välj <b>Spara filen</b> och läs sedan in den här.</p><div class="acts flytt-in"><label class="btn ghost sm" for="flyttF">Läs in filen<input class="sr" id="flyttF" type="file" accept=".json,application/json" data-ch="flyttF"></label></div></section>';
    return '<details class="fold flytt"><summary>Byter du telefon eller webbläsare?</summary><div class="stack"><p>Spara dina uppgifter i en fil, skicka den till den nya enheten och läs in den där. Djurpass med foto, viktdagbok, vaktkort, önskelista och ordrar följer med. Bilderna från Provrummet laddar du ner under Mina bilder.</p><div class="acts"><button type="button" class="btn ghost sm" data-act="rgExport">1. Spara filen</button><label class="btn ghost sm" for="flyttF">2. Läs in filen<input class="sr" id="flyttF" type="file" accept=".json,application/json" data-ch="flyttF"></label></div><p class="note">Filen innehåller personliga uppgifter. Skicka den bara till dig själv, och radera den när du är klar.</p></div></details>';
  }
  T.flyttBox = flyttBox;
  T.ON.flyttF = function (el) {
    var f = el.files && el.files[0]; if (!f) return; el.value = "";
    if (f.size > 25e6) { toast("Filen är för stor för att komma från Tufsa"); return; }
    f.text().then(function (t) {
      flytt = lasFil(t); var n = [];
      if (flytt.pets.length) n.push("Djurpass: " + flytt.pets.map(function (p) { return p.name; }).join(", ")); if (flytt.fav.length) n.push("Sparade i önskelistan: " + flytt.fav.length); if (flytt.orders.length) n.push("Ordrar: " + flytt.orders.length);
      if (!n.length) { toast("Filen innehåller inga uppgifter att läsa in"); return; }
      T.modal('<span class="eyebrow">Läs in uppgifter</span><h2>Det här finns i filen.</h2><ul class="ticks">' + n.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="note">Det läggs till det som redan finns här. Inget tas bort.</p><div class="acts"><button class="btn pri" data-act="flyttJa">Läs in</button><button class="btn ghost" data-act="close">Avbryt</button></div>');
    }).catch(function () { toast("Det gick inte att läsa filen. Välj filen som du sparade från Tufsa."); });
  };
  ACT.flyttJa = function () { if (!flytt) return; var r = lasIn(flytt); flytt = null; T.closeAll(); T.chrome(); T.render(); toast(r[0] ? (r[0] === 1 ? "1 Djurpass är inläst" : r[0] + " Djurpass är inlästa") : r[1] ? "Önskelistan är inläst" : "Allt i filen fanns redan här"); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function limit(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej({ code: "timeout" }); }, ms); })]); }
  function fail(e) { var c = e && e.code; cloud.err = true; if (c && c !== "unavailable" && c !== "timeout" && c !== "resource_exhausted" && c !== "quota_exceeded") cloud.state = "lokal"; }
  function ref() { return cloud.db.doc("data/users/" + cloud.uid + "/konto"); }
  function col() { return ref().collection("bilder"); }
  var cloudP = null;
  function ensureCloud() {
    if (!cloudP) cloudP = (async function () {
      await null; /* låt cloudP sättas innan något ritas om */
      try {
        if (!window.claude || typeof window.claude.use !== "function") throw 0;
        var r = await Promise.all([window.claude.use("db"), window.claude.use("user")]); if (!r[0] || !r[1]) throw 0;
        var id = await r[1].id(); if (!id) throw 0;
        cloud.db = r[0]; cloud.uid = id; cloud.state = "moln";
      } catch (e) { cloud.state = "lokal"; }
      if (T.view().name === "konto") T.render();
    })();
    return cloudP;
  }
  async function read() { var s = await limit(ref().get(), 10000); return { d: s.exists ? s.data() : null, sure: !(s.metadata && s.metadata.fromCache) }; }
  /* kontots innehåll som det såg ut när enheten och servern senast var överens. Med det som grund går det att se vad som ändrats på var sida. */
  var BK = "tufsa-synk";
  function basLas() { try { var b = JSON.parse(localStorage.getItem(BK) || "null"); return b && b.uid === cloud.uid && b.d ? b.d : null; } catch (e) { return null; } }
  function basSatt(d) { try { if (d) localStorage.setItem(BK, JSON.stringify({ uid: cloud.uid, d: d })); else localStorage.removeItem(BK); } catch (e) { try { localStorage.removeItem(BK); } catch (e2) { } } }
  function slaIhop(bas, d) {
    var p = (S.points || 0) - val(bas, "points"); KEYS.forEach(function (k) { S[k] = T.vagIhop(val(bas, k), val(d, k), S[k]); });
    S.points = Math.max(0, val(d, "points") + p); S.sniff = nyaste(S.sniff); if (!S.pets.some(function (x) { return x.id === S.act; })) S.act = S.pets[0] ? S.pets[0].id : null;
    ["name", "mail", "news"].forEach(function (k) { if (S.acct[k] === (bas.acct || {})[k] && d.acct[k] != null) S.acct[k] = d.acct[k]; }); S.mail = S.acct.mail;
    S.acct.at = Math.max(Date.now(), (+d.at || 0) + 1); T.tidy(S); lastSig = sig(); T.save(); paint(); if (T.visaNytt) T.visaNytt();
  }
  /* skickar det som ändrats här. Har en annan enhet hunnit före läggs bådas ändringar ihop först, så att ingen skriver över den andra. */
  async function push() {
    if (cloud.state !== "moln" || !S.acct || !cloud.sure) return;
    if (pushing) { again = true; return; } pushing = true;
    try { await skicka(); cloud.err = false; } catch (e) { fail(e); }
    pushing = false; if (again) { again = false; push(); }
  }
  async function skicka() {
    var bas = basLas(), r = bas ? await read() : null; if (!S.acct) return;
    if (r && r.d && r.d.acct && (+r.d.at || 0) !== (+bas.at || 0)) slaIhop(bas, r.d);
    var o = payload(); await ref().set(o); basSatt(o);
  }
  async function sync() {
    if (cloud.state !== "moln" || !S.acct || cloud.busy) return; cloud.busy = true;
    try {
      var r = await read();
      var bas = basLas(), egna = bas && (S.acct.at || 0) > (+bas.at || 0), nya = r.d && r.d.acct && (!bas || (+r.d.at || 0) !== (+bas.at || 0));
      if (nya && egna && r.sure) { cloud.sure = true; await push(); }
      else if (r.d && r.d.acct && (+r.d.at || 0) > (S.acct.at || 0)) { if (r.sure) cloud.sure = true; adopt(r.d); basSatt(r.d); }
      else if (r.sure) { cloud.sure = true; if (!r.d || (S.acct.at || 0) > (+r.d.at || 0)) await push(); }
      if (r.sure) { cloud.err = false; await syncShots(); } else if (cloud.n++ < 5) setTimeout(sync, 6000);
    } catch (e) { fail(e); if (cloud.state === "moln" && cloud.n++ < 5) setTimeout(sync, 6000); }
    cloud.busy = false; if (T.view().name === "konto") T.render();
  }
  function more(l) { return (Array.isArray(l) ? l : []).filter(function (m) { return m && prod(m.pid); }).slice(0, 4).map(function (m) { return { pid: m.pid, ci: +m.ci || 0, sz: str(m.sz, 20) || null }; }); }
  function bare(x) { return { img: x.img, pid: x.pid, ci: x.ci, sz: x.sz || null, cm: x.cm || 0, at: x.at, more: more(x.more) }; }
  async function syncShots() {
    var q = await limit(col().get(), 10000); if (q.metadata && q.metadata.fromCache) return;
    var seen = {};
    q.docs.forEach(function (s) {
      var d = s.data() || {}; seen[s.id] = 1;
      if (!shots.some(function (x) { return x.id === s.id; }) && IMGRE.test(d.img || "") && prod(d.pid)) shots.push({ id: s.id, img: d.img, pid: d.pid, ci: +d.ci || 0, sz: str(d.sz, 20) || null, cm: +d.cm || 0, at: +d.at || 0, more: more(d.more), up: 1 });
    });
    shots = shots.filter(function (x) { return !x.up || seen[x.id]; });
    for (var i = 0; i < shots.length; i++) if (!shots[i].up) { await col().doc(shots[i].id).set(bare(shots[i])); shots[i].up = 1; }
    shots.sort(function (a, b) { return b.at - a.at; }); keepShots();
  }

  /* varje gång något sparas: har kontots innehåll ändrats, skicka det vidare efter en kort paus */
  T.onSave(function () {
    if (!S.acct) return; var s = sig(); if (s === lastSig) return;
    lastSig = s; S.acct.at = Date.now(); clearTimeout(timer); timer = setTimeout(push, 1500);
  });

  /* appen har legat i bakgrunden: hämta det som ändrats på en annan enhet */
  var synkTid = Date.now();
  document.addEventListener("visibilitychange", function () { if (document.hidden || cloud.state !== "moln" || !S.acct || Date.now() - synkTid < 20000) return; synkTid = Date.now(); cloud.n = 0; sync(); });
  addEventListener("online", function () { if (cloud.state === "moln" && S.acct && cloud.err) { cloud.n = 0; sync(); } });

  function initial() { return esc((S.acct.name || "K").trim().charAt(0).toUpperCase() || "K"); }
  function paint() {
    if (T.chrome) T.chrome(); var b = $("#acctBtn"); if (!b) return;
    b.classList.toggle("in", !!S.acct);
    b.innerHTML = S.acct ? '<span class="acct-i">' + initial() + "</span>" : '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.6-3.8 3.4-6 7-6s6.400 2.200 7 6"/></svg>';
    b.setAttribute("aria-label", S.acct ? "Mitt konto, " + S.acct.name : "Logga in eller skapa konto");
  }


  /* ---------- Fortsätt med Google ----------
     Googles inloggning (Google Identity Services) körs på den riktiga hemsidan när ett klient-id finns i config.js.
     I Claude-versionen behövs den inte: där är besökaren redan inloggad hos Claude.
     Obs: utan egen server kontrolleras Googles intyg bara i webbläsaren. När butiken kopplas till Shopify eller en server
     ska intyget kontrolleras där innan kontot öppnas. */
  var GID = ((window.TUFSA_GOOGLE || {}).clientId || "").trim(), gLoad = null;
  var GLOGO = '<svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  function inClaude() { return !!(window.claude && typeof window.claude.use === "function"); }
  function ssoHtml() {
    if (T.live() && !GID) return ""; /* ingen Google-knapp i skarp butik förrän klient-id:t är ifyllt */
    if (inClaude()) return "";
    return '<div class="sso"><div id="gBtn" class="g-wrap"><button type="button" class="btn gbtn" data-act="acctGoogle">' + GLOGO + '<span>Fortsätt med Google</span></button></div>' +
      '<p class="note g-note" id="gNote" role="status"></p><p class="or" aria-hidden="true"><span>eller med e-post</span></p></div>';
  }
  function gScript() {
    if (!gLoad) gLoad = new Promise(function (ok, no) {
      if (window.google && google.accounts && google.accounts.id) { ok(); return; }
      var sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client?hl=sv"; sc.async = true; sc.onload = ok; sc.onerror = function () { gLoad = null; no(); };
      document.head.appendChild(sc);
    });
    return gLoad;
  }
  function jwt(t) {
    try {
      var b = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(u));
    } catch (e) { return null; }
  }
  function gCred(res) {
    var d = jwt(res && res.credential || "");
    var ok = d && d.aud === GID && /^(https:\/\/)?accounts\.google\.com$/.test(d.iss || "") && d.exp * 1000 > Date.now() && d.email && d.email_verified !== false;
    if (!ok) { toast("Det gick inte att logga in med Google. Försök igen eller använd e-post."); return; }
    enter({ name: (d.given_name || d.name || "").trim() || "Kund", mail: String(d.email).toLowerCase(), news: false, since: Date.now(), via: "google" });
  }
  function gMount() {
    if (!GID || inClaude()) return;
    gScript().then(function () {
      var box = $("#gBtn"); if (!box) return;
      google.accounts.id.initialize({ client_id: GID, callback: gCred, ux_mode: "popup", context: "signin", itp_support: true });
      var w = Math.max(220, Math.min(400, box.clientWidth || 320));
      box.innerHTML = ""; google.accounts.id.renderButton(box, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "pill", logo_alignment: "center", width: w, locale: "sv" });
    }, function () { var n = $("#gNote"); if (n) n.textContent = "Googles inloggning laddade inte. Kontrollera nätet eller använd e-post."; });
  }
  ACT.acctGoogle = function () {
    if (GID) { gMount(); return; }
    var n = $("#gNote"); if (n) n.textContent = "Google-inloggningen kopplas på när butiken öppnar. Skapa kontot med e-post så länge. Använder du samma adress som på Google hittar vi kontot när du loggar in med Google senare.";
    var f = $("#akN"); if (f) f.focus();
  };

  /* ---------- logga in och skapa konto ---------- */
  function where() { return cloud.state === "moln" ? "Du är redan inloggad hos Claude, så du behöver inget lösenord. Kontot följer med till dina andra enheter." : T.live() ? "Kontot sparas i den här webbläsaren. Dina ordrar och kvitton får du via e-post från kassan." : "Visningsversion: kontot sparas i den här webbläsaren. I butiken loggar du in med Google eller med en engångskod till din e-post, utan lösenord. Fortsätter du med Google godkänner du villkoren."; }
  function sheet(why) {
    modal('<span class="eyebrow">Tufsa-konto</span><h2>' + (why || "Skapa konto på en halv minut.") + '</h2><ul class="ticks"><li>Spara före och efter från ditt rum, jämför och dela.</li><li>Prova i så många rum du vill.</li><li>Djurpasset, önskelistan och ordrarna samlade på ett ställe.</li></ul>' + ssoHtml() +
      '<form class="stack" data-act="acctCreate"><div class="row"><label class="f" for="akN">Förnamn<input class="field" id="akN" required maxlength="40" autocomplete="given-name" value="' + esc(T.gastNamn || "") + '"></label><label class="f" for="akM">E-post<input class="field" id="akM" type="email" required maxlength="120" autocomplete="email" value="' + esc(S.mail || "") + '"></label></div>' +
      '<label class="check"><input type="checkbox" id="akV" required> Jag godkänner villkoren och att Tufsa sparar mina uppgifter och mitt husdjurs mått.</label><label class="check"><input type="checkbox" id="akNy"> Skicka gärna tips och erbjudanden som passar mitt husdjur.</label>' +
      '<div class="acts"><button class="btn pri" id="akGo">Skapa konto</button><button type="button" class="btn ghost" data-act="acctLogin">Jag har redan ett konto</button></div></form><p class="note" id="akWhere">' + where() + ' <a href="#villkor">Läs villkoren</a></p>', "acct-box");
    ensureCloud().then(function () { var w = $("#akWhere"); if (w) w.firstChild.textContent = where() + " "; });
    gMount();
  }
  /* logga in: bara e-post (eller Google). Finns inget konto går det att skapa ett med samma adress */
  function sheetIn(why) {
    modal('<span class="eyebrow">Tufsa-konto</span><h2>' + (why || "Välkommen tillbaka.") + "</h2>" + ssoHtml() +
      '<form class="stack" data-act="acctInGo"><label class="f" for="akM">E-post<input class="field" id="akM" type="email" required maxlength="120" autocomplete="email" value="' + esc(S.mail || "") + '"></label>' +
      '<div class="acts"><button class="btn pri" id="akGo" data-t="Logga in">Logga in</button><button type="button" class="btn ghost" data-act="acctOpen">Skapa konto</button></div></form><p class="note" id="akWhere">' + where() + "</p>", "acct-box");
    ensureCloud().then(function () { var w = $("#akWhere"); if (w) w.firstChild.textContent = where(); });
    gMount();
  }
  function noAcct(mail) { if (mail) S.mail = mail; sheet("Vi hittar inget konto än. Skapa ett på en halv minut."); }
  function done(msg) {
    egetTillbaka(); paint(); T.closeAll(); toast(msg); if (T.studioLas) T.studioLas();
    var f = after; after = null; if (f) f(); else if (T.view().name === "konto") T.render(); else T.go("konto");
  }
  function busy(on) { var b = $("#akGo"); if (b) { b.disabled = on; b.textContent = on ? "Ett ögonblick …" : b.dataset.t || "Skapa konto"; } }
  /* utan server ligger utloggade konton kvar i webbläsaren, ett per e-postadress */
  function valv() { try { var v = JSON.parse(localStorage.getItem(VK) || "null") || {}, o = {}; if (v.acct) { o[String(v.acct.mail).toLowerCase()] = v; return o; } return v; } catch (e) { return {}; } }
  function vault(mail) { var v = valv()[String(mail || "").trim().toLowerCase()]; return v && v.acct ? v : null; }
  function valvSatt(mail, v) { var o = valv(), k = String(mail || "").trim().toLowerCase(); if (v) o[k] = v; else delete o[k]; try { localStorage.setItem(VK, JSON.stringify(o)); return true; } catch (e) { return false; } }
  /* foton på utloggade konton räknas från den kontots eget senaste besök, så de blir inte kvar på en delad dator */
  (function () { var o = valv(), n = 0; Object.keys(o).forEach(function (k) { n += T.fotoStad(o[k] && o[k].pets); }); if (n) try { localStorage.setItem(VK, JSON.stringify(o)); } catch (e) { } })();
  /* rumsbilderna följer kontot: undan vid utloggning, tillbaka vid inloggning */
  function undan() { if (!S.acct) return; var l = shots; try { localStorage.removeItem(SK); if (l.length) localStorage.setItem(SK + "-" + S.acct.since, JSON.stringify(l)); } catch (e) { } shots = []; shotSist = shotRa(); /* undanlagda, inte raderade: annars ser inloggningen dem som borttagna */ }
  function tillbaka() {
    if (!S.acct) return; shotFatt(); var k = SK + "-" + S.acct.since; try { var l = JSON.parse(localStorage.getItem(k) || "[]"); localStorage.removeItem(k); l.forEach(function (x) { if (x && IMGRE.test(x.img || "") && !shot(x.id)) shots.push(x); }); } catch (e) { }
    shots.sort(function (a, b) { return b.at - a.at; }); keepShots();
  }
  /* annat som hör till en person: omröstningar, senaste sökningar, bocklistor, ångerärenden och brevet */
  var EGET = ["tufsa-rost", "tufsa-sok", "tufsa-guider", "tufsa-anger", "tufsa-brev", "tufsa-vakt", "tufsa-kom"];
  var EG = ["cart", "chat", "seen", "ort"], EK = "tufsa-eget";
  function egetUndan() { if (!S.acct) return; try { var o = {}; EG.forEach(function (k) { o[k] = S[k]; }); localStorage.setItem(EK + "-" + S.acct.since, JSON.stringify(o)); } catch (e) { } EGET.forEach(function (k) { try { var v = localStorage.getItem(k); if (v !== null) { localStorage.setItem(k + "-" + S.acct.since, v); localStorage.removeItem(k); } } catch (e) { } }); }
  function egetTillbaka() {
    if (!S.acct) return; var ek = EK + "-" + S.acct.since;
    try { var o = JSON.parse(localStorage.getItem(ek) || "null"); localStorage.removeItem(ek); if (o) { EG.forEach(function (k) { if (k === "cart") { if (Array.isArray(o.cart)) S.cart = S.cart.concat(o.cart.filter(function (x) { return !S.cart.some(function (y) { return JSON.stringify(Object.assign({}, x, { qty: 0 })) === JSON.stringify(Object.assign({}, y, { qty: 0 })); }); })); } else if (Array.isArray(S[k]) ? !S[k].length : !S[k]) S[k] = o[k]; }); T.tidy(S); T.save(); T.chrome(); } } catch (e) { }
    EGET.forEach(function (k) { try { var n = k + "-" + S.acct.since, v = localStorage.getItem(n); if (v !== null) { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); localStorage.removeItem(n); } } catch (e) { } }); }
  /* finns kontot redan (på en annan enhet eller sedan förra inloggningen) hämtas det, annars skapas det */
  async function enter(fresh) {
    busy(true); await Promise.race([ensureCloud(), wait(8000)]);
    if (cloud.state === "moln") {
      try {
        var r = await read();
        if (r.d && r.d.acct) { merge(r.d); cloud.sure = r.sure; if (r.sure) { S.acct.at = Date.now(); T.save(); push(); syncShots().then(function () { if (T.view().name === "konto") T.render(); }, fail); } else setTimeout(sync, 4000); done("Välkommen tillbaka, " + S.acct.name + "."); return; }
        cloud.sure = r.sure;
      } catch (e) { fail(e); }
    } else { var m0 = fresh ? fresh.mail : S.mail, v = vault(m0); if (v) { if (fresh && fresh.via) v.acct.via = fresh.via; merge(v); valvSatt(m0, null); tillbaka(); done("Välkommen tillbaka, " + S.acct.name + "."); return; } }
    if (!fresh) { busy(false); noAcct(); return; }
    S.acct = cleanAcct(fresh, Date.now()); S.mail = S.acct.mail; lastSig = ""; T.save();
    if (cloud.state === "moln" && !cloud.sure) setTimeout(sync, 4000);
    done("Välkommen, " + S.acct.name + ". Kontot är skapat.");
  }
  ACT.acctOpen = function () { sheet(); };
  ACT.acctCreate = function (f) { if (!$("#akV", f).checked) { toast("Godkänn villkoren först"); return; } return enter({ name: $("#akN", f).value.trim(), mail: $("#akM", f).value.trim(), news: $("#akNy", f).checked, since: Date.now() }); };
  ACT.acctLogin = function () { sheetIn(); };
  ACT.acctInGo = async function (f) {
    var mail = $("#akM", f).value.trim(); busy(true); await Promise.race([ensureCloud(), wait(8000)]);
    if (cloud.state !== "moln") { if (!vault(mail)) { busy(false); noAcct(mail); return; } }
    S.mail = mail; enter(null);
  };
  function wipe() {
    S.acct = null; S.mail = ""; S.notifyMail = ""; S.pets = []; S.act = null; S.fav = []; S.looks = []; S.subs = []; S.orders = []; S.points = 0; S.watch = []; S.addr = null; S.sniff = []; S.seen = []; S.chat = []; S.cart = []; S.ort = null; S.kassa = null; lastSig = ""; if (T.passUt) T.passUt();
    T.save(); paint(); T.chrome(); if (T.studioLas) T.studioLas(1);
  }
  ACT.acctOut = async function () {
    clearTimeout(timer); if (T.studioUt) T.studioUt();
    if (cloud.state === "moln" && cloud.sure) { try { await limit(skicka(), 8000); } catch (e) { fail(e); toast("Det gick inte att nå kontot, så det senaste är inte sparat där. Kontrollera uppkopplingen och logga ut igen."); return; } basSatt(null); shots = []; keepShots(); }
    else { var v = payload(); v.pets = JSON.parse(JSON.stringify(S.pets)); if (!valvSatt(S.acct.mail, v)) { toast("Det finns inte plats att spara kontot här. Ladda ner dina uppgifter innan du loggar ut."); return; } undan(); }
    egetUndan(); wipe(); toast("Du är utloggad. Allt finns kvar på kontot."); T.go("hem");
  };
  ACT.acctDelAsk = function () { modal('<span class="eyebrow">Radera konto</span><h2>Ska kontot och allt innehåll tas bort?</h2><p>Dina uppgifter, Djurpass, sparade bilder och ordrar raderas och går inte att få tillbaka.</p><div class="acts"><button class="btn pri" data-act="acctDel" style="background:var(--berry)">Radera kontot</button><button class="btn ghost" data-act="close">Behåll kontot</button></div>'); };
  ACT.acctDel = async function () {
    clearTimeout(timer);
    if (cloud.state === "moln") {
      try { var q = await limit(col().get(), 10000); for (var i = 0; i < q.docs.length; i++) await col().doc(q.docs[i].id).delete(); await ref().delete(); basSatt(null); } catch (e) { fail(e); toast("Det gick inte att nå kontot. Försök igen om en stund."); return; }
    }
    valvSatt(S.acct && S.acct.mail, null);
    EGET.concat(S.acct ? [EK + "-" + S.acct.since] : []).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
    shots = []; keepShots(); if (T.studioWipe) T.studioWipe(); cloud.sure = cloud.state === "moln"; wipe(); T.closeAll(); toast("Kontot och allt innehåll är raderat"); T.go("hem");
  };
  ACT.acctSave = function (f) {
    var n = $("#koN", f).value.trim(), m = $("#koM", f).value.trim(); if (!n || !m) { toast("Fyll i namn och e-post"); return; }
    if (cloud.state !== "moln" && m.toLowerCase() !== String(S.acct.mail).toLowerCase() && vault(m)) { T.felVid($("#koM", f), "Det finns redan ett konto med den e-posten här. Logga ut och logga in på det i stället."); return; }
    S.acct.name = n.slice(0, 40); S.acct.mail = m.slice(0, 120); S.acct.news = $("#koNy", f).checked; S.mail = S.acct.mail; T.save(); paint(); T.render(); toast("Uppgifterna är sparade");
  };

  /* ---------- sparade bilder ---------- */
  function shot(id) { return shots.filter(function (x) { return x.id === id; })[0]; }
  function shotLabel(x) { var p = prod(x.pid), m = more(x.more).length; return p ? p.n + (x.sz && x.sz !== "En storlek" ? ", " + x.sz : "") + (p.col[x.ci] ? ", " + p.col[x.ci].n : "") + (m ? " och " + m + (m === 1 ? " produkt till" : " produkter till") : "") : "Sparad bild"; }
  function all(x) { return [{ pid: x.pid, ci: x.ci, sz: x.sz }].concat(more(x.more)); }
  function saveShot(x, fore, ar) {
    if (!S.acct) return false; shotFatt();
    var s = { id: "b" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), img: x.img, pid: x.pid, ci: x.ci || 0, sz: x.sz || null, cm: x.cm || 0, at: Date.now(), more: more(x.more) };
    if (!IMGRE.test(s.img)) return false;
    if (shots.length >= MAXB) { toast("Du har " + MAXB + " sparade rumsbilder. Ta bort en i Mina bilder först, eller ladda ner den här.", T.visaBilder, "Mina bilder"); return null; }
    shots.unshift(s); var out = [], fick = keepShots(); if (fick < shots.length && !(cloud.state === "moln" && cloud.sure)) { shots.shift(); keepShots(); toast("Webbläsarens lagring är full. Ta bort några bilder i Mina bilder först.", T.visaBilder, "Mina bilder"); return null; }
    if (cloud.state === "moln" && cloud.sure) {
      col().doc(s.id).set(bare(s)).then(function () { s.up = 1; keepShots(); }, fail);
      out.forEach(function (o) { if (o.up) col().doc(o.id).delete().catch(fail); });
    }
    if (fore && T.befSpara) T.befSpara(s.id, fore, ar);
    return true;
  }
  /* ---------- kontosidan ---------- */
  var kt = "djur";
  var KT = [["djur", "Mina husdjur"], ["bilder", "Mina bilder"], ["fav", "Önskelista"], ["ordrar", "Ordrar"], ["uppg", "Uppgifter"]];
  ACT.kTab = function (el) { kt = el.dataset.t; if (T.view().name !== "konto") T.go("konto"); else { T.render(); var b = $('[data-act=kTab][data-t="' + kt + '"]'); if (b) b.focus(); } };
  ACT.watch = function (el) {
    var id = el.dataset.id, i = S.watch.indexOf(id); if (i >= 0) S.watch.splice(i, 1); else S.watch.push(id); T.save(); T.render();
    toast(i < 0 ? "Vi säger till när priset sjunker eller din storlek är tillbaka" : "Bevakningen är avslutad");
  };
  /* växande djur: valpar och kattungar byter storlek, så de får en påminnelse om att mäta om */
  function growth(p) {
    if (!p || !p.born) return null; var m = T.manSedan(p.born), lim = p.species === "hund" ? (+p.weight > 25 ? 18 : 12) : 12;
    if (m < 0 || m >= lim) return null; var n = new Date(Date.now() + 28 * 864e5);
    return { m: m, next: n.getDate() + " " + T.D.MONTHS[n.getMonth()].toLowerCase(), txt: p.name + " är " + (m < 1 ? "under en månad" : m === 1 ? "en månad" : m + " månader") + " och växer fortfarande. Mät " + (p.species === "hund" ? "bröstomfånget" : "kroppen") + " var fjärde vecka, så byter du till nästa storlek i tid." };
  }
  T.visaBilder = function () {
    kt = "bilder"; if (T.view().name === "konto") T.render(); else T.go("konto");
    /* landa vid bilderna, inte högst upp på kontot */
    setTimeout(function () { var k = $(".ktabs"), n = $("#nav"); if (k && T.view().name === "konto") window.scrollTo(0, k.getBoundingClientRect().top + scrollY - (n ? n.offsetHeight : 0) - 14); }, 60);
  };
  /* nytt konto: tre små steg i stället för fyra nollor. Försvinner när allt är gjort eller när man stänger rutan. */
  function kom() {
    var dold = false; try { dold = !!localStorage.getItem("tufsa-kom"); } catch (e) { }
    if (!S.acct || dold) return "";
    var egen = S.pets[0], bild = T.acct.shots().length + (T.aiCount ? T.aiCount() : 0), l = [
      [S.pets.length, "Skapa ett Djurpass", "Måtten väljer rätt storlek åt dig.", 'href="#djurpasset" data-act="petAdd"'],
      [bild, "Prova på " + (egen ? esc(egen.name) : "ett foto"), "Spara före och efter i Mina bilder.", 'href="#provrummet"'],
      [S.fav.length, "Hitta en favorit", "Svep i Sniffa, så hamnar den i önskelistan.", 'href="#sniffa"']], n = l.filter(function (x) { return x[0]; }).length;
    if (n === 3) return "";
    return '<section class="kom" aria-label="Kom igång"><div class="kom-h"><div><h2>Kom igång</h2><p class="note">' + n + ' av 3 klart</p></div><button class="linkbtn" data-act="komDolj">Dölj</button></div><ol>' + l.map(function (x, i) {
      return '<li class="' + (x[0] ? "klar" : "") + '"><a ' + x[3] + '><i aria-hidden="true">' + (x[0] ? '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : i + 1) + "</i><span><b>" + x[1] + "</b><small>" + (x[0] ? "Klart" : x[2]) + "</small></span></a></li>"; }).join("") + "</ol></section>";
  }
  ACT.komDolj = function () { try { localStorage.setItem("tufsa-kom", "1"); } catch (e) { } T.render(); };
  function growthPanel(list) {
    var g = list.map(function (p) { return [p, growth(p)]; }).filter(function (x) { return x[1]; });
    if (!g.length) return "";
    return g.map(function (x) { var p = x[0], gr = x[1]; return '<section class="panel stack grow"><span class="eyebrow">Växer just nu</span><h3>' + esc(gr.txt) + '</h3><p class="note">Valpar och kattungar växer fort. Mät om var fjärde vecka, så stämmer storleken i hela butiken.</p><div class="acts"><a class="btn sm pri" href="#omsorg" data-act="omGo" data-t="pamin">Påminn mig i kalendern</a><a class="btn sm ghost" href="#storleksguiden">Mät nu</a></div></section>'; }).join("");
  }
  T.growthPanel = growthPanel;
  function looksGrid() {
    var l = S.looks.filter(function (x) { return prod(x.pid); }); if (!l.length) return "";
    return '<div class="acct-h"><h3>Sparade plagg</h3><a class="btn ghost sm" href="#provrummet">Prova fler</a></div><div class="looks">' + l.map(function (x) { var p = prod(x.pid), pet = T.pets().filter(function (q) { return q.id === x.pet; })[0] || T.cur(); return '<a class="look" href="#p-' + p.id + '">' + (T.aiShot && T.aiShot(pet.species, p.id, x.ci) ? '<img src="' + T.aiShot(pet.species, p.id, x.ci) + '" alt="" loading="lazy">' : T.thumb(p, 0, x.ci)) + "<span>" + esc(p.n) + " · " + esc(p.col[x.ci] ? p.col[x.ci].n : "") + "</span></a>"; }).join("") + "</div>";
  }
  var fsort = "nya";
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  function favPane() {
    var favs = S.fav.map(prod).filter(Boolean), c = T.cur(), loved = {};
    if (!favs.length && S.fav.length && window.TS && TS.down) return '<div class="panel acct-empty"><div><h3>Butiken svarar inte just nu.</h3><p>' + (S.fav.length === 1 ? "Produkten du har sparat finns" : "Dina " + S.fav.length + " sparade produkter finns") + ' kvar och visas igen när butiken svarar.</p></div><div class="acts"><button class="btn pri" data-act="reload">Försök igen</button></div></div>';
    if (!favs.length) return '<div class="panel acct-empty"><div><h3>Önskelistan är tom.</h3><p>Tryck på hjärtat på en produkt eller svep höger i Sniffa, så sparas den här. Bevaka den, så säger vi till när priset sjunker.</p></div><div class="acts"><a class="btn pri" href="#sniffa">Börja sniffa</a><a class="btn ghost" href="#butik">Till butiken</a></div></div>';
    (S.sniff || []).forEach(function (e) { if (e.v === 3) loved[e.id] = 1; });
    var l = favs.slice().reverse();
    if (fsort === "pris") l.sort(function (a, b) { return a.pr - b.pr; });
    else if (fsort === "alskade") l.sort(function (a, b) { return (loved[b.id] ? 1 : 0) - (loved[a.id] ? 1 : 0); });
    var nl = favs.filter(function (p) { return loved[p.id]; }).length, nw = favs.filter(function (p) { return S.watch.indexOf(p.id) >= 0; }).length;
    var sorts = [["nya", "Senast sparat"], ["pris", "Lägst pris"], ["alskade", "Älskade först"]];
    return '<div class="fav-head"><div><h3>' + favs.length + (favs.length === 1 ? " sparad" : " sparade") + '</h3>' + (nl || nw ? '<p class="note">' + [nl ? nl + (nl === 1 ? " älskad" : " älskade") : "", nw ? nw + (nw === 1 ? " bevakad" : " bevakade") : ""].filter(Boolean).join(" och ") + "</p>" : "") + "</div>" +
      '<div class="acts"><button class="btn pri sm" data-act="wishShare">Dela önskelistan</button>' + (T.pollBtn ? T.pollBtn() : "") + '</div></div>' + (T.wishBox ? T.wishBox() : "") + (T.pollBox ? T.pollBox() : "") +
      (favs.length < 4 ? "" : '<div class="chips fav-sort" role="group" aria-label="Sortera önskelistan">' + sorts.map(function (x) { var on = fsort === x[0]; return '<button class="chip' + (on ? " on" : "") + '" data-act="favSort" data-v="' + x[0] + '" aria-pressed="' + on + '">' + x[1] + "</button>"; }).join("") + "</div>") + 
      '<div class="grid">' + l.map(function (p) { var on = S.watch.indexOf(p.id) >= 0; return '<div class="favwrap' + (loved[p.id] ? " lv" : "") + '">' + (loved[p.id] ? '<span class="fav-love">' + STAR + "Älskad</span>" : "") + T.card(p) + kopKnapp(p) + (!T.mailOn() ? "" : '<button class="watch" data-act="watch" data-id="' + p.id + '" aria-pressed="' + on + '" aria-label="Bevaka pris och lager: ' + esc(p.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>' + (on ? "Bevakas" : "Bevaka") + "</button>") + "</div>"; }).join("") + "</div>" + '<div class="acts fav-fler"><a class="btn ghost" href="#sniffa">Sniffa fram fler</a></div>' +
      (T.mailOn() ? '<p class="note fav-note">Bevakar du en produkt säger vi till när priset sjunker eller när ' + esc(T.gen(c.name)) + ' storlek är tillbaka i lager. Ett prisfall ser ut så här: ' + (T.prisEx ? T.prisEx() : "") + (T.live() ? ".</p>" : ". Visningsversion: inga mejl skickas.</p>") : "");
  }
  ACT.favSort = function (el) { fsort = el.dataset.v; var y = scrollY; T.render(); scrollTo(0, y); var b = $('[data-act="favSort"][data-v="' + fsort + '"]'); if (b) b.focus({ preventScroll: true }); };
  function ordPane() {
    if (T.live()) return T.orderHjalp();
    if (!S.orders.length) return '<div class="panel acct-empty"><div><h3>Inga ordrar än.</h3><p>När du har handlat följer du paketet och byter storlek härifrån.</p></div><div class="acts"><a class="btn ghost" href="#ordrar">Se en exempelorder</a><a class="btn pri" href="#butik">Till butiken</a></div></div>';
    return '<div class="olist">' + S.orders.map(function (o) { var d = new Date(o.at), st = Math.min(3, Math.floor((Date.now() - o.at) / 864e5)); return '<a class="orow" href="#ordrar"><span class="oth">' + o.items.slice(0, 3).map(function (i) { var p = prod(i.id); return p ? '<span class="th">' + T.thumb(p, 0, i.ci) + "</span>" : ""; }).join("") + "</span><span><b>Order " + esc(o.nr) + "</b><small>" + d.getDate() + " " + T.D.MONTHS[d.getMonth()].toLowerCase() + " · " + kr(o.total) + (o.gift ? " · present" : "") + '</small></span><span class="pill ' + (st === 3 ? "ok" : "sun") + '">' + ["Beställd", "Packas", "Skickad", "Hos ombudet"][st] + "</span></a>"; }).join("") + '</div><div class="acts"><a class="btn ghost" href="#ordrar">Följ paket och byt storlek</a></div>';
  }
  function uppgPane() {
    var a = S.acct;
    if (!a) return '<div class="panel acct-empty"><div><h3>Du är inte inloggad.</h3><p>Allt du gör sparas bara i den här webbläsaren. Med ett konto finns det kvar på mobilen och datorn, och du kan radera allt med ett klick.</p></div><div class="acts"><button class="btn sun" data-act="acctOpen">Skapa konto</button><button class="btn ghost" data-act="acctLogin">Logga in</button></div></div>';
    var ad = S.addr;
    return '<div class="two even acct-two"><section class="panel stack"><h3>Mina uppgifter</h3><form class="stack" data-act="acctSave"><div class="row"><label class="f" for="koN">Förnamn<input class="field" id="koN" required maxlength="40" autocomplete="given-name" value="' + esc(a.name) + '"></label><label class="f" for="koM">E-post<input class="field" id="koM" type="email" required maxlength="120" autocomplete="email" value="' + esc(a.mail) + '"></label></div><label class="check"><input type="checkbox" id="koNy"' + (a.news ? " checked" : "") + '> Skicka tips och erbjudanden som passar mitt husdjur.</label><div class="acts"><button class="btn pri sm">Spara</button></div></form>' + (a.via === "google" ? '<p class="g-via">' + GLOGO + "<span>Du loggar in med Google.</span></p>" : "") + '<p class="note">Medlem sedan ' + new Date(a.since).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" }) + ".</p></section>" +
      '<section class="panel stack">' + (T.live() ? '<h3>Leveransadress</h3><p class="note">Adressen fyller du i när du betalar.</p>' : '<h3>Leveransadress</h3>' + (ad && ad.adr ? "<p>" + esc(ad.adr) + "<br>" + esc(ad.post) + " " + esc(ad.ort) + '</p><div class="acts"><button class="linkbtn" data-act="addrDel">Ta bort adressen</button></div>' : '<p class="note">Ingen sparad adress. Kryssa i ”Spara adressen” i kassan, så fylls den i nästa gång.</p>')) +
      '<h3 style="margin-top:12px">Integritet</h3><p class="note">Bara du kan läsa det som sparas på kontot. Foton du laddar upp raderas om du inte har varit här på 30 dagar. <a href="#villkor/integritet">Så hanterar vi dina uppgifter</a>.</p><div class="acts"><button class="btn ghost sm" data-act="rgExport">Ladda ner mina uppgifter</button><button class="btn ghost sm" data-act="rgFotoAsk">Radera mina foton</button></div><div class="acts"><button class="btn ghost sm" data-act="acctOut">Logga ut</button><button class="linkbtn" data-act="acctDelAsk">Radera konto och allt innehåll</button></div></section></div>';
  }
  ACT.addrDel = function () { var a = S.addr; S.addr = null; T.save(); T.render(); toast("Adressen är borttagen", function () { S.addr = a; T.save(); T.render(); }); };
  /* önskelistan: köp direkt i rätt storlek; saknas måtten väljs storleken på produktsidan */
  function kopKnapp(p) {
    var f = T.fit(p, T.who(p)), sz = p.sizes ? f.size || (p.sizes.length === 1 ? p.sizes[0] : null) : null;
    if (f.no || (p.sizes && !sz) || !T.buyable({ id: p.id, ci: 0, size: sz })) return '<a class="btn pri sm wide fav-kop" href="#p-' + p.id + '">' + (p.sizes && !sz ? "Välj storlek" : "Visa varan") + "</a>";
    return '<button class="btn pri sm wide fav-kop" data-act="add" data-id="' + p.id + '" data-size="' + esc(sz || "") + '" aria-label="Lägg ' + esc(p.n) + ' i varukorgen">' + (p.studio ? "Gör den personlig" : "Lägg i varukorgen") + "</button>";
  }
  V.konto = function (lista) {
    var a = S.acct, own = S.pets, c = T.cur();
    if (!a) ensureCloud(); else if (cloud.state === "vantar") ensureCloud().then(sync);
    if (!a && kt === "uppg") kt = "djur";
    var st = !a ? "" : cloud.state === "moln" ? (cloud.err ? "Kontot nås inte just nu. Ändringar sparas här och skickas när det går." : cloud.sure ? "Kontot är synkat. Logga in på en annan enhet, så finns allt där." : "Hämtar kontot …") : cloud.state === "vantar" ? "Kontrollerar inloggningen …" : T.live() ? "Kontot finns i den här webbläsaren." : "Visningsversion: kontot finns i den här webbläsaren.";
    var head = a ? '<header class="page-head"><span class="eyebrow">Mitt konto</span><h1>Hej, ' + esc(String(a.name).trim().split(/\s+/)[0]) + '.</h1><p class="lead">' + st + "</p></header>"
      : '<div class="acct-hero"><header class="page-head"><span class="eyebrow">Mitt konto</span><h1>Allt om ' + esc(c.name) + ' på ett ställe.</h1><p class="lead">' + (T.live() && cloud.state !== "moln" ? "Djurpasset, bilderna från Provrummet och önskelistan, samlade i den här webbläsaren. Det tar en halv minut att skapa ett konto." : "Djurpasset, bilderna från Provrummet, önskelistan och ordrarna, samlade på ett ställe. Det tar en halv minut att skapa ett konto.") + '</p><div class="acts"><button class="btn sun" data-act="acctOpen">Skapa konto</button><button class="btn ghost" data-act="acctLogin">Logga in</button></div><p class="note">' + where() + '</p></header><div class="acct-card">' + T.passCard(c, 12) + "</div></div>";
    /* den som öppnar önskelistan ska se önskelistan, inte kontots presentation */
    if (lista === 1) head = '<header class="page-head kt-l"><span class="eyebrow">Mitt konto</span><h1>Önskelistan.</h1></header>';
    var nb = shots.length + S.looks.filter(function (x) { return prod(x.pid); }).length + (T.aiCount ? T.aiCount() : 0);
    /* fyra nollor säger ingenting: rutorna kommer när det finns något att räkna */
    var tiles = !S.orders.length && !S.fav.length && !nb && !S.points ? "" : '<div class="acct-tiles">' + [["ordrar", S.orders.length, "Ordrar och byten"], ["fav", S.fav.length, "I önskelistan"], ["bilder", nb, "Sparade bilder"], ["", S.points, "Tufspoäng"]].filter(function (x) { return !(T.live() && x[0] === "ordrar") && (x[0] || T.has("poang")); }).map(function (x) { return x[0] ? '<button data-act="kTab" data-t="' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></button>" : "<div><b>" + x[1] + "</b><span>" + x[2] + "</span></div>"; }).join("") + "</div>";
    var tabs = '<div class="ktabs" role="tablist" aria-label="Mitt konto">' + KT.filter(function (t) { return a || t[0] !== "uppg"; }).map(function (t) { return '<button role="tab" id="kt-' + t[0] + '" aria-controls="kpane" aria-selected="' + (kt === t[0]) + '" tabindex="' + (kt === t[0] ? 0 : -1) + '" data-act="kTab" data-t="' + t[0] + '">' + t[1] + (t[0] === "fav" && S.fav.length ? " <small>" + S.fav.length + "</small>" : "") + "</button>"; }).join("") + "</div>";
    var pane;
    if (kt === "djur") {
      var petsH = own.length ? own.map(function (p) { return '<a class="acct-pet" href="#djurpasset" data-act="petGo" data-id="' + esc(p.id) + '">' + T.avatar(p) + "<span><b>" + esc(p.name) + "</b><small>" + esc(T.breedName(p)) + " · " + String(p.weight).replace(".", ",") + " kg" + (T.age(p) ? " · " + esc(T.age(p)) : "") + '</small></span><span class="go">Öppna</span></a>'; }).join("") + '<a class="acct-pet add" href="#djurpasset" data-act="petAdd">Lägg till ett husdjur</a>'
        : '<div class="acct-empty"><p>Du har inget eget Djurpass än. Skapa ett, så visar hela butiken rätt storlek för ditt husdjur.</p><a class="btn pri sm" href="#djurpasset" data-act="petAdd">Skapa Djurpass</a></div>';
      pane = '<div class="kdjur' + (a && own.length ? "" : " nocard") + '">' + (a && own.length ? '<div class="kd-card">' + T.passCard(c, 9) + '<p class="note pass-hint">' + (T.isEx() ? esc(c.name) + " är ett exempeldjur." : "Kortet går att vända.") + "</p></div>" : "") + '<div class="stack"><section class="panel stack"><h3>Mina husdjur</h3><div class="acct-pets">' + petsH + "</div></section>" + growthPanel(own) + (T.omsorgPanel && (own.length || !a) ? T.omsorgPanel(c) : "") + T.sparHjalp() + flyttBox(T.iosApp && !own.length) + "</div></div>";
    } else if (kt === "bilder") pane = (T.bildGalleri ? T.bildGalleri() : "") + looksGrid();
    else if (kt === "fav") pane = favPane();
    else if (kt === "ordrar") pane = ordPane();
    else pane = uppgPane();
    return '<div class="wrap">' + head + (lista === 1 ? "" : kt === "djur" && kom() || tiles) + tabs + '<div class="kpane" id="kpane" role="tabpanel" aria-labelledby="kt-' + kt + '">' + pane + '</div><div class="block tight"></div></div>';
  };
  V.onskelista = function () { kt = "fav"; return V.konto(1); };
  ACT.petAdd = function () { ACT.petNew(); T.go("djurpasset"); };
  /* piltangenter mellan flikarna */
  document.addEventListener("keydown", function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches(".ktabs [role=tab]")) return;
    var l = [].slice.call(t.parentNode.children), i = l.indexOf(t), n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : -2;
    if (n === -2) return; e.preventDefault(); n = (n + l.length) % l.length; l[n].click();
  });
  ACT.petGo = function (el) { T.passUt(); S.act = el.dataset.id; T.save(); T.go("djurpasset"); };

  T.acct = {
    isIn: function () { return !!S.acct; },
    open: function (f, why) { after = f || null; sheet(why); },
    login: function (f, why) { after = f || null; sheetIn(why); },
    saveShot: saveShot, harShot: function (u) { return shots.some(function (x) { return x.img === u; }); }, count: function () { return shots.length; },
    shots: function () { return shots.filter(function (x) { return prod(x.pid); }).map(function (x) { return { id: x.id, img: x.img, ts: x.at, label: shotLabel(x), items: all(x).filter(function (i) { return prod(i.pid); }).map(function (i) { return { id: i.pid, ci: i.ci, sz: i.sz }; }) }; }); },
    /* tar bort en rumsbild och ger tillbaka en ångra-funktion */
    taBort: function (id) {
      var x = shot(id), i = shots.indexOf(x); if (!x) return function () { }; shots.splice(i, 1); keepShots();
      if (x.up && cloud.state === "moln") col().doc(x.id).delete().catch(fail);
      return function () { delete x.up; shots.splice(i, 0, x); keepShots(); if (cloud.state === "moln" && cloud.sure) col().doc(x.id).set(bare(x)).then(function () { x.up = 1; keepShots(); }, fail); };
    }
  };
  lastSig = sig(); paint();
  if (S.acct) ensureCloud().then(sync);
})();
