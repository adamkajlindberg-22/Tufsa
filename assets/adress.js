/* Tufsa: adresser. Varje sida har en nyckel ("butik/hund/selar", "p-nord-sele", "journal/valp").
   På hemsidan blir nyckeln en riktig adress (/butik/hund/selar/), i Claude-versionen ett #-fragment.
   Gamla #-länkar fungerar på båda. Filen används också av verktyg/bygg-sidor.mjs, som skriver en egen
   HTML-fil per sida, så att sökmotorer och delade länkar får rätt rubrik, text och bild. */
window.TUFSA_ADR = (function () {
  var el = typeof document !== "undefined" ? document.documentElement : null;
  var rot = el && location.protocol !== "file:" ? el.getAttribute("data-rot") : null, path = rot != null, base = "";
  if (path) base = new URL(rot || "./", location.href).pathname;
  /* Koder i delade länkar (önskelistor, matchningar) och ordernummer stannar efter #, så att de aldrig skickas till servern. */
  var PRIV = /^(lista|rosta|sniffa|angra|vakt)\//, last = "hem";
  function pathOf(k) { return k === "hem" ? "" : k.indexOf("p-") === 0 ? "p/" + encodeURIComponent(k.slice(2)) + "/" : k.split("/").map(encodeURIComponent).join("/") + "/"; }
  function test() { var m = path && /[?&](butik=[^&#]+)/.exec(location.search); return m ? "?" + m[1] : ""; }
  function url(k) { if (!path) return "#" + k; return PRIV.test(k) ? base + test() + "#" + k : base + pathOf(k) + test(); }
  function abs(k) { return path ? location.origin + url(k) : location.href.split("#")[0] + "#" + k; }
  function parse(p) {
    if (p.indexOf(base) !== 0) return null;
    p = p.slice(base.length).replace(/(^|\/)index\.html$/, "").replace(/^\/+|\/+$/g, "");
    try { p = decodeURIComponent(p); } catch (e) { }
    return p === "" ? "hem" : p.indexOf("p/") === 0 ? "p-" + p.slice(2) : p;
  }
  function key() {
    var h = location.hash.slice(1);
    if (h === "main") return last;
    return last = h || (path ? parse(location.pathname) || "hem" : "hem");
  }
  /* nyckeln för en länk, eller null om den inte leder till en sida i butiken */
  function keyOf(a) {
    var h = a.getAttribute("href") || "";
    if (h.charAt(0) === "#") return h.length < 2 || h === "#main" ? null : h.slice(1);
    if (!path) return null;
    var u; try { u = new URL(a.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.pathname.indexOf(base) !== 0) return null;
    if (u.hash.length > 1) return u.hash === "#main" ? null : u.hash.slice(1);
    return /\.\w+$/.test(u.pathname) && !/index\.html$/.test(u.pathname) || /^(mejl|shopify|server|verktyg)\b/.test(u.pathname.slice(base.length)) ? null : parse(u.pathname);
  }
  function set(k, replace) { last = k; try { var lager = path && history.state && history.state.lager; /* en öppen ruta lämnar sin plats till nästa sida, se app.js */ history[replace || lager ? "replaceState" : "pushState"](replace && lager ? { lager: 1 } : null, "", path ? url(k) : location.href.split("#")[0] + "#" + k); } catch (e) { } }
  function asset(u) { return path ? String(u || "").replace(/^(?:\/[^:]*?)?(assets\/img\/)/, base + "$1") : u; }

  /* ---------- rubrik, beskrivning, bild och uppgifter för sökmotorer ---------- */
  var M = {
    hem: ["Tufsa – den personliga husdjursbutiken", "Se selen, täcket eller klösträdet på ditt eget husdjur innan du köper. Rätt storlek från början, och första storleksbytet är gratis."],
    butik: ["Butik för hund och katt", "Selar, täcken, bäddar, kattmöbler, leksaker och godis. Under varje produkt ser du om den passar ditt husdjur."],
    provrummet: ["Provrummet: prova på ditt husdjur", "Prova selar, täcken och halsband på ett foto av ditt husdjur. Jämför färger och se rätt storlek innan du köper."],
    "provrummet/rummet": ["Prova i rummet", "Lägg ett A4-papper på golvet och ta en bild. Se bädden eller klösträdet stå i ditt rum i rätt storlek."],
    personligt: ["Gör det personligt", "ID-bricka med gravyr, namnskål, porträtt och födelsedagspaket. Se resultatet direkt innan du beställer."],
    storleksguiden: ["Storleksguide för hund och katt", "Hitta rätt storlek på sele, halsband och täcke från ras, vikt och mått. Med bilder som visar var du mäter."],
    djurpasset: ["Djurpasset", "Mått, allergier och foto på ett ställe. Butiken visar rätt storlek och varnar för fel innehåll."],
    omsorg: ["Omsorg: vaktkort och påminnelser", "Gör ett kort till den som passar ditt husdjur, få påminnelser i kalendern och en efterlysning på en minut."],
    "omsorg/vikt": ["Vikt och mat för hund och katt", "Följ vikten i en kurva och räkna ut hur mycket mat ditt husdjur behöver per dag. Se också när påsen tar slut."],
    "omsorg/dagbok": ["Hälsodagbok för hund och katt", "Skriv upp klåda, kräkningar, medicin och veterinärbesök. Se hur ofta det händer och visa dagboken för veterinären."],
    "omsorg/paminnelser": ["Påminnelser för hund och katt", "Klor, mått, fästingar, vaccin och ID-registret. Lägg allt i din egen kalender med ett klick."],
    "omsorg/borta": ["Om hunden eller katten försvinner", "Fem steg att göra direkt, och en efterlysning med foto som är klar på en minut."],
    matkollen: ["Får hunden eller katten äta det?", "Sök på mat, växter och annat och se direkt om det är farligt, i lagom mängd eller ofarligt för hund och katt."],
    "matkollen/innehall": ["Innehållskollen: kolla foder och godis", "Klistra in innehållsförteckningen och se direkt om maten innehåller något farligt eller något som ditt husdjur inte tål."],
    promenadkollen: ["Behöver hunden täcke i dag?", "Promenadkollen väger dagens väder mot husdjurets päls, storlek och ålder. Se vad ni behöver ta med och när det är skönast att gå ut."],
    resekollen: ["Resa utomlands med hund eller katt", "Välj land och datum. Resekollen räknar baklänges och visar när chip, rabiesvaccin, EU-pass och avmaskning ska vara klara."],
    djurogon: ["Så ser hundar och katter färger", "Dra i bilden och se världen med hundens eller kattens ögon. Prova bollar i gräs, snö och löv, eller ta en egen bild."],
    lek: ["Leklådan: lekar för hund och katt", "Dra ett kort och hitta på något roligt med hunden eller katten. Över 40 lekar för inne och ute, valda efter ålder och tid."],
    nosa: ["Nosa, AI-assistenten", "Fråga om produkter, storlekar, frakt, kost och skötsel. Nosa svarar dygnet runt."],
    sniffa: ["Sniffa: svep fram favoriter", "Svep mellan produkter som passar ditt husdjur. Det du gillar sparas i önskelistan."],
    sasong: ["Säsongskalendern", "Fästingar i april, värme i juli, mörker i november och raketer på nyår. Se vad som är klokt att tänka på varje månad."],
    start: ["Valpstart och kattungestart", "Det som behövs första månaden med valp eller kattunge, valt efter storlek och boende."],
    pafyllning: ["Påfyllning utan bindningstid", "Bajspåsar, godis, tuggben och kattsand med det intervall du väljer. Pausa eller avsluta med ett klick."],
    presentkort: ["Presentkort", "Ge bort ett presentkort på valfritt belopp till någon med hund eller katt. Det kommer via e-post direkt."],
    journal: ["Journalen: guider om hund och katt", "Korta guider med bocklistor om valp, kattunge, mått, fästingar, värme, resa och nyår. Läs på några minuter och använd samma dag."],
    kundservice: ["Kundservice", "Följ en order, byt storlek eller ångra ett köp själv. Nosa svarar direkt på övriga frågor."],
    om: ["Om Tufsa", "Vi börjar med ditt husdjur och inte med en hylla full av produkter. Så jobbar vi, och det här lovar vi inte."],
    villkor: ["Villkor och integritet", "Köp, retur, ångerrätt, integritet och AI, sagt så enkelt som möjligt."],
    tillganglighet: ["Tillgänglighet", "Så arbetar vi för att alla ska kunna använda Tufsa, och det här återstår."],
    angra: ["Ångra köp", "Fyll i ångerblanketten på en minut. Du behöver inte ange något skäl."],
    konto: ["Mitt konto", "Djurpass, bilder, önskelista och ordrar på ett ställe.", 1], onskelista: ["Önskelista", "Det du har sparat och bevakar.", 1], ordrar: ["Ordrar och byten", "Följ paket och byt storlek.", 1],
    kassa: ["Kassa", "Din varukorg och betalning.", 1], tack: ["Tack", "Din order är mottagen.", 1], vakt: ["Vaktkort", "Allt du behöver veta när du passar ett husdjur.", 1], lista: ["Delad önskelista", "En önskelista som någon har delat med dig.", 1], rosta: ["Hjälp till att välja", "Tryck på din favorit och skicka svaret.", 1], saknas: ["Sidan finns inte", "Den sidan finns inte.", 1]
  };
  var ALIAS = { studion: "provrummet", "provrummet/djuret": "provrummet", "provrummet/husdjuret": "provrummet", modell: "provrummet", provahemma: "provrummet/rummet", rumsprovning: "provrummet/rummet", "p-presentkort": "presentkort", kontakt: "kundservice", djurguiden: "nosa", hjalp: "nosa", promenad: "promenadkollen", utomlands: "resekollen", ogon: "djurogon", fargsyn: "djurogon", resa: "resekollen", vader: "promenadkollen", dagbok: "omsorg/dagbok", halsodagbok: "omsorg/dagbok", innehallskollen: "matkollen/innehall", leklada: "lek", lekladan: "lek" };
  function cut(s, n) { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, n).replace(/\s\S*$/, "") + " …"; }
  function cat(D, id) { return D.CATS.filter(function (c) { return c.id === id; })[0]; }
  /* butik/hund/selar -> { a, cat } eller null om någon del är okänd */
  function shop(D, arg) {
    var o = { a: "", cat: "" }, ok = true;
    (arg ? arg.split("/") : []).forEach(function (x, i) { if (i === 0 && (x === "hund" || x === "katt")) o.a = x; else if (!o.cat && cat(D, x)) o.cat = x; else ok = false; });
    return ok ? o : null;
  }
  function forWho(a) { return a === "hund" ? " till hund" : a === "katt" ? " till katt" : ""; }
  function meta(k, D) {
    k = ALIAS[k] || k; var i = k.indexOf("/"), name = k.indexOf("p-") === 0 ? "p" : i < 0 ? k : k.slice(0, i), arg = name === "p" ? k.slice(2) : i < 0 ? "" : k.slice(i + 1), x;
    var o = { k: k, canon: k, t: "", d: "", img: "", type: "website", hide: false };
    if (name === "p" && (x = D.P.filter(function (p) { return p.id === arg; })[0])) {
      o.p = x; o.type = "product"; o.t = x.n + (/hund|katt/i.test(x.n) ? "" : forWho(x.a)); o.d = cut(x.d, 155); o.img = x.ext ? x.imgs[0] : "assets/og/" + x.id + ".jpg"; return o;
    }
    if (name === "butik" && (x = shop(D, arg))) {
      if (!arg) { o.t = M.butik[0]; o.d = M.butik[1]; return o; }
      var c = cat(D, x.cat); o.shop = x;
      o.t = (c ? c.n : "Allt") + forWho(x.a);
      o.d = (c ? c.n + forWho(x.a) : "Allt" + forWho(x.a)) + " hos Tufsa. Se produkten på ditt eget husdjur och få rätt storlek från början. Första storleksbytet är gratis.";
      /* en kategori som bara har ett djurslag är samma sida med och utan djurslaget i adressen */
      if (c && x.a && !D.P.some(function (p) { return p.cat === x.cat && p.a !== x.a && p.a !== "alla"; })) o.canon = "butik/" + x.cat;
      return o;
    }
    if (name === "journal" && arg && (x = D.JOURNAL.filter(function (j) { return j.id === arg; })[0])) { o.j = x; o.type = "article"; o.t = x.h; o.d = cut(x.p + " " + x.b[0], 155); return o; }
    if (name === "villkor" && arg) o.canon = "villkor";
    if ((name === "lista" || name === "rosta" || name === "sniffa" || name === "angra" || name === "vakt") && arg) o.canon = name;
    if (M[k]) { name = k; arg = ""; }
    if (!M[name] || (arg && !/^(villkor|lista|rosta|sniffa|angra|vakt)$/.test(name))) { name = "saknas"; o.canon = ""; }
    o.t = M[name][0]; o.d = M[name][1]; o.hide = !!M[name][2]; return o;
  }
  function title(o) { return o.k === "hem" ? o.t : o.t + " · Tufsa"; }
  /* Strukturerade uppgifter (schema.org). full(k) ger hela adressen till en sida, file(u) till en fil. Bara uppgifter som syns på sidan. */
  function ld(o, D, full, file) {
    var g = [], crumbs = function (l) { return { "@type": "BreadcrumbList", itemListElement: l.map(function (c, i) { return { "@type": "ListItem", position: i + 1, name: c[0], item: full(c[1]) }; }) }; };
    if (o.k === "hem") g.push({ "@type": "OnlineStore", "@id": full("hem") + "#butik", name: "Tufsa", url: full("hem"), logo: file("icons/icon-512.png") }, { "@type": "WebSite", name: "Tufsa", url: full("hem"), inLanguage: "sv" });
    if (o.p) {
      var p = o.p, c = cat(D, p.cat), ok = !p.ext || (p.variants || []).some(function (v) { return v.ok; });
      var q = { "@type": "Product", name: p.n, description: cut(p.d, 600), image: [file(p.ext ? o.img : "assets/img/p-" + p.id + ".webp")], sku: p.id, category: c ? c.n : undefined, color: p.col.length > 1 ? p.col.map(function (x) { return x.n; }).join(", ") : undefined,
        offers: { "@type": "Offer", url: full(o.k), price: Number(p.pr).toFixed(2), priceCurrency: (window.TS && TS.on && TS.currency) || "SEK", availability: "https://schema.org/" + (ok ? "InStock" : "OutOfStock"), itemCondition: "https://schema.org/NewCondition",
          hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "SE", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 30 } } };
      /* bara riktiga betyg från omdömesappen i Shopify, aldrig exempel */
      if (p.ext && p.rating && p.rating.n > 0) q.aggregateRating = { "@type": "AggregateRating", ratingValue: p.rating.v, bestRating: p.rating.max, reviewCount: p.rating.n };
      g.push(q, crumbs([["Butik", "butik"]].concat(c ? [[c.n, "butik/" + c.id]] : [], [[p.n, o.k]])));
    }
    if (o.shop) g.push(crumbs([["Butik", "butik"], [o.t, o.canon]]));
    if (o.j) g.push({ "@type": "Article", headline: o.j.h, description: o.j.p, inLanguage: "sv", mainEntityOfPage: full(o.k), publisher: { "@type": "Organization", name: "Tufsa" } }, crumbs([["Journalen", "journal"], [o.j.h, o.k]]));
    return g.length ? { "@context": "https://schema.org", "@graph": g } : null;
  }
  /* Exempelprodukter ska aldrig hamna i sökmotorer: sidan visas där bara när TUFSA_SOK.visa är true OCH en riktig butik är inkopplad. */
  function open() { var a = window.TUFSA_SOK || {}, b = window.TUFSA_SHOP || {}; return !!(a.visa && b.domain && !/mock\.shop$/.test(b.domain)); }

  /* Håller rubrik och uppgifter rätt när man går mellan sidor utan omladdning. */
  function head(k, D) {
    var o = meta(k, D); document.title = title(o); if (!path) return o;
    var full = function (x) { return location.origin + base + pathOf(x); };
    var put = function (sel, at, v) { var e = document.head.querySelector(sel); if (e) e.setAttribute(at, v); };
    /* en sida som inte finns pekar aldrig ut startsidan som sin original */
    put('meta[name="description"]', "content", o.d); put('link[rel="canonical"]', "href", full(o.canon || (o.hide ? k : "hem")));
    put('meta[name="robots"]', "content", open() && !o.hide ? "index,follow,max-image-preview:large" : "noindex,follow");
    var s = document.getElementById("ld"), j = ld(o, D, full, function (u) { return /^https?:/.test(u) ? u : location.origin + base + u; });
    if (s) s.textContent = j ? JSON.stringify(j).replace(/</g, "\\u003c") : "";
    return o;
  }

  /* På hemsidan skrivs alla #-länkar om till riktiga adresser i samma stund som de ritas. */
  function fix(root) {
    var l = root.matches && root.matches('a[href^="#"]') ? [root] : []; if (root.querySelectorAll) l = l.concat([].slice.call(root.querySelectorAll('a[href^="#"]')));
    l.forEach(function (a) { var k = keyOf(a); if (k) a.setAttribute("href", url(ALIAS[k] || k)); });
  }
  if (path) {
    /* de färdiga filerna har relativa länkar. De görs absoluta direkt, för de skulle annars peka fel när adressen byts utan omladdning */
    [].forEach.call(document.querySelectorAll("a[href]"), function (a) { var k = keyOf(a); if (k) a.setAttribute("href", url(k)); });
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "attributes") fix(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) fix(n); }); }); })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  }
  return { path: path, base: base, url: url, abs: abs, key: key, keyOf: keyOf, set: set, asset: asset, meta: meta, title: title, ld: ld, head: head, shop: shop, open: open, pathOf: pathOf, ALIAS: ALIAS, PRIV: PRIV, PAGES: M };
})();
