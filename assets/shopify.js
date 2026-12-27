/* Tufsa – koppling till Shopify via Storefront API.
   Aktiv bara när window.TUFSA_SHOP har en butiksdomän (config.js) och sidan inte körs i Claude.
   Produkterna mappas till samma format som exempelsortimentet i data.js, så att butiken, Djurpasset,
   storleksberäkningen och Provrummet fungerar som förut. Fälten beskrivs i shopify/METAFALT.md.
   Utan butik: exempelsortimentet visas som i dag. */
window.TS = (function () {
  "use strict";
  var D = window.TD, CFG = window.TUFSA_SHOP || {};
  var inClaude = !!(window.claude && window.claude.use);
  /* Testläge: ?butik=<namn>.mock.shop visar Shopifys öppna testbutiker. Bara mock.shop tillåts via adressen. */
  try {
    var q = new URLSearchParams(location.search).get("butik");
    if (q && /^[a-z0-9-]+\.mock\.shop$/.test(q)) { CFG = { domain: q, test: true }; sessionStorage.setItem("tufsa-butik", q); }
    else if (q === "av") sessionStorage.removeItem("tufsa-butik");
    else if (!CFG.domain) { var s = sessionStorage.getItem("tufsa-butik"); if (s && /^[a-z0-9-]+\.mock\.shop$/.test(s)) CFG = { domain: s, test: true }; }
  } catch (e) { }
  var on = !!CFG.domain && !inClaude;
  var VER = CFG.apiVersion || "2026-07", NS = "tufsa";
  var country = CFG.country || "SE", language = CFG.language || "SV";
  var api = { on: on, test: !!CFG.test, domain: CFG.domain || "", currency: "SEK", name: "", count: 0, utanBild: [], error: null };
  if (!on) { api.ready = Promise.resolve(false); return api; }

  function endpoint() { return /^https:\/\//.test(CFG.domain) ? CFG.domain : "https://" + CFG.domain + "/api/" + VER + "/graphql.json"; }
  function gql(query, variables) {
    var h = { "Content-Type": "application/json", "Accept": "application/json" };
    if (CFG.token) h["X-Shopify-Storefront-Access-Token"] = CFG.token;
    return fetch(endpoint(), { method: "POST", headers: h, body: JSON.stringify({ query: query, variables: variables || {} }) })
      .then(function (r) { if (!r.ok) throw new Error("Butiken svarade " + r.status); return r.json(); })
      .then(function (j) { if (j.errors && j.errors.length) throw new Error(j.errors[0].message); return j.data; });
  }

  /* ---------- fält som läses från varje produkt ---------- */
  var KEYS = ["djur", "typ", "kategori", "matt", "storlekstabell", "verkliga_matt", "frilagda_bilder", "sitter_pa", "allergener", "material", "ursprung", "manader", "basta", "prenumeration", "lagsta_pris_30", "tillverkare", "varningar"];
  /* Betyg från en omdömesapp (till exempel Judge.me eller Okendo) i Shopifys standardfält reviews.rating och reviews.rating_count.
     Utan dem visas inga omdömen alls: exempelomdömena hör bara till exempelsortimentet. */
  var REVIEWS = [{ namespace: "reviews", key: "rating" }, { namespace: "reviews", key: "rating_count" }];
  var IMGF = "... on MediaImage { image { url width height } }";
  var PRODUCTS = "query Sortiment($first: Int!, $after: String, $ids: [HasMetafieldsIdentifier!]!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {" +
    " shop { name paymentSettings { currencyCode } }" +
    " products(first: $first, after: $after) { pageInfo { hasNextPage endCursor } nodes {" +
    " id handle title description productType tags availableForSale isGiftCard" +
    " options { name optionValues { name swatch { color } } }" +
    " priceRange { minVariantPrice { amount currencyCode } }" +
    " featuredImage { url width height altText }" +
    " images(first: 10) { nodes { url width height altText } }" +
    " variants(first: 100) { nodes { id sku availableForSale price { amount } selectedOptions { name value } image { url } } }" +
    " metafields(identifiers: $ids) { namespace key type value reference { " + IMGF + " } references(first: 12) { nodes { " + IMGF + " } } }" +
    " } } }";
  var CART = "mutation Kassa($input: CartInput!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {" +
    " cartCreate(input: $input) { cart { id checkoutUrl } userErrors { field message } warnings { message } } }";

  /* ---------- tolkning ---------- */
  var COLOR = { gran: "#1F5C4A", grön: "#2F6B4A", gron: "#2F6B4A", green: "#2F6B4A", "moss green": "#5C6B3A", mossgrön: "#5C6B3A", lingon: "#C8432F", röd: "#C8432F", rod: "#C8432F", red: "#C8432F", "red clay": "#A8553A", rost: "#B5562B", hav: "#2F6C8F", blå: "#2F6C8F", bla: "#2F6C8F", blue: "#2F6C8F", navy: "#23324F", marin: "#23324F", sand: "#C9A77A", beige: "#D8C9A8", havre: "#D8C9A8", oat: "#D8C9A8", natt: "#23262B", svart: "#23262B", black: "#23262B", charcoal: "#3A3D42", grafit: "#3A3D42", grå: "#A7A9A4", gra: "#A7A9A4", grey: "#A7A9A4", gray: "#A7A9A4", senap: "#D9A52B", mustard: "#D9A52B", gul: "#F2C230", yellow: "#F2C230", ljung: "#8E5A8C", lila: "#8E5A8C", purple: "#8E5A8C", rosa: "#E5A0A8", pink: "#E5A0A8", vit: "#F2EFE8", white: "#F2EFE8", ivory: "#F1E9D6", elfenben: "#F1E9D6", brun: "#7A4B2A", brown: "#7A4B2A", cognac: "#A9652F", oliv: "#6B7A3A", olive: "#6B7A3A", orange: "#FF8A2A", silver: "#C9CED3", guld: "#D9B44A", gold: "#D9B44A" };
  /* Svenska ord skrivs ihop (hundsele, matskål, klöstunna), så mönstren söker i slutet av ord lika väl som i början. */
  var KIND = [
    ["regn", /regn(?!båg)|\brain|raincoat/], ["kyl", /kylv|kyltäcke|cooling/], ["sele", /sele(?![a-zåäö])|selen(?![a-zåäö])|selar|harness/], ["bandana", /bandana|snood|\bruff\b|\bscarf\b|halsduk/],
    ["halsband", /halsband|collar/], ["koppel", /koppel|spårlina|långlina|leash|long ?line|\blead\b/], ["tacke", /täcke|tacke|jacka|jackor|tröja|tröjor|troja|fleece|\bcoat|jacket|sweater|tabard|\bcape\b|kappa/],
    ["vast", /väst(?!an)|\bvast\b|\bvest\b|reflex|saddlebag|backpack|ryggsäck/], ["lampa", /lampa|lampor|\blamp|\blight\b|\bled\b/], ["klostrad", /klösträd|klostrad|klöstunna|klösbräd|klösmöb|klöspelare|klösmatt|cat tree|scratch/],
    ["hylla", /hylla|hyllor|\bshelf|väggsteg/], ["badd", /bädd|\bbadd|(?:hund|katt|djur|valp)säng|\bbed\b|\bmat\b|madrass|blanket|filt(?!er)|cushion|liggdyna|\bdyna|crate cover/], ["skal", /skål(?!under)|skal\b|\bbowl|feeder|bottle|vattenflaska|vattenfontän|foderautomat/],
    ["bricka", /bricka|brickor|\bid tag|\btag\b|namnmärke/], ["boll", /boll|\bball|bumper|fetch/], ["rep", /\brep\b|repleksak|\brope|\btug\b/], ["vippa", /vippa|vippor|\bwand|teaser|fjäder/],
    ["pase", /godis|\btreats?\b|snack/], ["ben", /tugg|\bchew|(?:hjort|märg|gris)ben|\bben\b/], ["burk", /tassvax|\bvax|balm|\bwax|schampo|shampoo|balsam/], ["sack", /kattsand|litter/], ["rulle", /påsar|pasar|\bwaste|bajs/],
    ["leksak", /leksak|slickmatt|aktivering|\btoy|plush|gosedjur|\bmus\b/]
  ];
  var CAT = { sele: "selar", halsband: "halsband", bandana: "halsband", koppel: "koppel", tacke: "tacken", regn: "tacken", kyl: "tacken", vast: "reflex", lampa: "reflex", klostrad: "kattmobler", "klostrad-liten": "kattmobler", hylla: "kattmobler", badd: "baddar", skal: "skalar", boll: "leksaker", rep: "leksaker", vippa: "leksaker", matta: "leksaker", leksak: "leksaker", bricka: "personligt", pase: "godis", ben: "godis", burk: "skotsel", sack: "skotsel", rulle: "skotsel" };
  /* personliga produkter känns igen på sitt handtag i Shopify och får då verktyget Gör det personligt */
  var STUDIO = { "id-bricka": "bricka", namnskal: "skal", "portratt-poster": "portratt", "portratt-canvas": "portratt", "portratt-mugg": "portratt", fodelsedagspaket: "paket" };
  var WEAR = { sele: 1, halsband: 1, bandana: 1, koppel: 1, tacke: 1, regn: 1, kyl: 1, vast: 1, lampa: 1 };
  var ROOM = { badd: 1, klostrad: 1, "klostrad-liten": 1, hylla: 1, skal: 1 };
  var MEAS = [["chest", /bröst|brost|chest|girth/], ["neck", /hals|neck/], ["back", /rygg|back length|\bback\b/], ["weight", /vikt|weight|\bkg\b/]];
  var COLOPT = /^(färg|farg|colou?r|kulör)$/i, SIZEOPT = /storlek|size|omfång|omfang|girth|circumference|längd|langd|length|vikt|weight/i;

  function num(s) { return parseFloat(String(s).replace(",", ".")); }
  function range(v) { var m = /(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)/.exec(v); return m ? [num(m[1]), num(m[2])] : null; }
  function json(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function measOf(s) { s = String(s).toLowerCase(); for (var i = 0; i < MEAS.length; i++) if (MEAS[i][1].test(s)) return MEAS[i][0]; return null; }
  /* namnet väger tyngst, sedan produkttypen och sist taggarna. Det som står efter "till" eller "för" beskriver något annat: "lampa till halsband" är en lampa. */
  function guess(sp) {
    var k = kindOf(String(sp.title).toLowerCase().split(/\s(?:till|för|for|med|with)\s/)[0]); if (k !== "ovrigt") return k;
    k = kindOf(String(sp.productType || "").toLowerCase()); return k !== "ovrigt" ? k : kindOf((sp.tags || []).join(" ").toLowerCase());
  }
  function kindOf(s) { for (var i = 0; i < KIND.length; i++) if (KIND[i][1].test(s)) return KIND[i][0]; return "ovrigt"; }
  function slug(h) { return String(h).toLowerCase().replace(/[^a-z0-9-]/g, "-"); } /* Shopifys handtag är unika: korta aldrig av dem */
  function imgUrl(u, w) { if (!u) return ""; if (!/cdn\.shopify\.com|\/cdn\/shop\//.test(u)) return u; return u + (u.indexOf("?") < 0 ? "?" : "&") + "width=" + w; }
  var BLANK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#EFE7D8"/></svg>');

  function mapProduct(sp, idx) {
    var mf = {};
    (sp.metafields || []).forEach(function (m) { if (m) mf[m.namespace === "reviews" ? "reviews." + m.key : m.key] = m; });
    var val = function (k) { return mf[k] ? mf[k].value : null; };
    var text = (sp.title + " " + sp.productType + " " + (sp.tags || []).join(" ")).toLowerCase();
    var id = slug(sp.handle);
    var opts = sp.options || [];
    var colOpt = opts.filter(function (o) { return COLOPT.test(o.name); })[0] || null;
    var rest = opts.filter(function (o) { return o !== colOpt && !(o.optionValues.length === 1 && /^(title|titel)$/i.test(o.name)); });
    /* vilket mått storleken gäller: fältet tufsa.matt, annars namnet på alternativet */
    var meas = val("matt") || null, sizeOpt = null;
    if (meas) sizeOpt = rest.filter(function (o) { return measOf(o.name) === meas; })[0] || rest.filter(function (o) { return SIZEOPT.test(o.name); })[0] || null;
    else {
      ["chest", "neck", "back", "weight"].some(function (m) { var o = rest.filter(function (x) { return measOf(x.name) === m; })[0]; if (o) { sizeOpt = o; meas = m; } return !!o; });
      if (!sizeOpt) sizeOpt = rest.filter(function (o) { return SIZEOPT.test(o.name) && o.optionValues.length > 1; })[0] || rest.filter(function (o) { return o.optionValues.length > 1; })[0] || null;
    }
    var variants = (sp.variants.nodes || []).map(function (v) { var o = {}; v.selectedOptions.forEach(function (s) { o[s.name] = s.value; }); return { id: v.id, o: o, sku: v.sku || "", ok: v.availableForSale, img: v.image && v.image.url, pr: num(v.price.amount) }; });
    var p = { id: id, ext: 1, gid: sp.id, handle: sp.handle, n: sp.title, d: (sp.description || "").slice(0, 600), m: val("material") || "Se beskrivningen", pr: num(sp.priceRange.minVariantPrice.amount), t: (sp.tags || []).map(function (t) { return t.toLowerCase(); }), variants: variants, colOpt: colOpt && colOpt.name, sizeOpt: sizeOpt && sizeOpt.name, soldOut: !sp.availableForSale };
    /* olika pris på olika varianter: korten visar "från", produktsidan priset på det kunden valt */
    var vp = variants.map(function (v) { return v.pr; }); if (Math.max.apply(null, vp) > p.pr) p.fr = 1;
    if (sp.isGiftCard) p.gc = 1;
    if (STUDIO[id]) { p.studio = STUDIO[id]; p.cat = "personligt"; }
    if (val("tillverkare")) p.maker = val("tillverkare"); if (val("varningar")) p.varn = val("varningar");
    /* djur */
    var dj = (val("djur") || "").toLowerCase();
    if (!/^(hund|katt|alla)$/.test(dj)) { var isK = /katt|\bcat|kitten|kattunge/.test(text), isH = /hund|\bdog|valp|puppy/.test(text); dj = isK && !isH ? "katt" : isH && !isK ? "hund" : "alla"; }
    p.a = dj;
    var low = num(val("lagsta_pris_30")); if (low > p.pr) p.low30 = low; /* jämförpris enligt 30-dagarsregeln; compareAtPrice används inte */
    p.kind = val("typ") || guess(sp);
    var kv = String(val("kategori") || "").toLowerCase().trim(); /* felskriven kategori: gissa hellre än att produkten försvinner */
    p.cat = (D.CATS.some(function (c) { return c.id === kv; }) && kv) || (p.studio ? "personligt" : CAT[p.kind]) || "ovrigt";
    if (WEAR[p.kind]) p.wear = 1;
    /* färger och foto per färg */
    var cols = colOpt ? colOpt.optionValues : [{ name: "En färg" }];
    p.col = cols.map(function (c) { var hex = (c.swatch && c.swatch.color) || COLOR[c.name.toLowerCase()] || COLOR[c.name.toLowerCase().split(" ").pop()] || "#B9AE98"; return { n: c.name, hex: hex }; });
    var all = (sp.images.nodes || []).map(function (i) { return i.url; }), feat = sp.featuredImage ? sp.featuredImage.url : all[0];
    p.imgs = cols.map(function (c) { if (!colOpt) return feat; var v = variants.filter(function (x) { return x.o[colOpt.name] === c.name && x.img; })[0]; return v ? v.img : null; });
    if (!p.imgs[0]) p.imgs[0] = feat || "";
    p.gallery = all;
    /* frilagda bilder per färg, i samma ordning som färgerna */
    var cuts = mf.frilagda_bilder && mf.frilagda_bilder.references ? mf.frilagda_bilder.references.nodes.map(function (n) { return n && n.image; }) : [];
    if (cuts.length && cuts[0]) {
      p.cuts = cuts.map(function (c) { return c ? c.url : null; });
      D.CUT[id] = [cuts[0].width, cuts[0].height];
      cuts.forEach(function (c, i) { if (c && i) D.CUT[id + "-c" + i] = [c.width, c.height]; });
    }
    /* plagget som det sitter på mallfotot, en bild per färg: formas efter kundens eget husdjur i Provrummet */
    var pa = mf.sitter_pa && mf.sitter_pa.references ? mf.sitter_pa.references.nodes.map(function (n) { return n && n.image ? n.image.url : null; }) : [];
    if (pa[0]) p.pa = pa;
    /* storlekar och storlekstabell */
    if (sizeOpt) {
      p.sizes = sizeOpt.optionValues.map(function (v) { return v.name; });
      var tab = json(val("storlekstabell")), t2 = {}, okT = true;
      p.sizes.forEach(function (s) { var r = tab && tab[s] ? tab[s] : range(s); if (r && r.length === 2) t2[s] = [num(r[0]), num(r[1])]; else okT = false; });
      if (meas && okT && p.sizes.length) { p.sz = meas + "@" + id; D.SIZES[p.sz] = t2; }
      if (p.sizes.length === 1 && !p.sz) p.sizes = null;
    }
    /* andra alternativ (t.ex. rygglängd när storleken gäller bröstet) väljs efter djurets mått */
    p.other = rest.filter(function (o) { return o !== sizeOpt && o.optionValues.length > 1; }).map(function (o) { return { name: o.name, meas: measOf(o.name), vals: o.optionValues.map(function (v) { return v.name; }) }; });
    /* verkliga mått för rummet: {"S":[b,h,d]} eller {"*":[b,h,d]} i cm */
    var dim = json(val("verkliga_matt"));
    if (dim && typeof dim === "object") {
      var dd = {};
      if (dim["*"]) dd[p.sizes && p.sizes.length ? p.sizes[0] : "En storlek"] = dim["*"];
      Object.keys(dim).forEach(function (k) { if (k !== "*" && Array.isArray(dim[k]) && dim[k].length === 3) dd[k] = dim[k].map(num); });
      if (dim["*"] && p.sizes) p.sizes.forEach(function (s) { if (!dd[s]) dd[s] = dim["*"]; });
      if (Object.keys(dd).length) { p.dim = dd; if (ROOM[p.kind] || val("typ")) p.room = 1; }
    }
    var al = json(val("allergener")); if (Array.isArray(al) && al.length) p.ing = al.map(function (a) { return String(a).toLowerCase(); });
    var mo = json(val("manader")); if (Array.isArray(mo) && mo.length) p.mo = mo.map(num);
    var ur = json(val("ursprung")); if (ur && ur.land) p.orig = ur;
    if (val("basta") === "true" || (!mf.basta && idx < 4)) p.best = 1;
    if (val("prenumeration") === "true") p.sub = 1;
    var rt = json(val("reviews.rating")), rc = parseInt(val("reviews.rating_count"), 10);
    if (rt && rt.value != null && rc > 0) p.rating = { v: num(rt.value), max: num(rt.scale_max) || 5, n: rc };
    return p;
  }

  /* ---------- hämta sortimentet ---------- */
  /* Hela katalogen hämtas sida för sida (upp till MAX produkter). Blir en sökning för tung för Shopify
     görs sidorna mindre. Katalogen sparas i webbläsaren (IndexedDB) i FRESH minuter, så att nästa sidvisning
     startar direkt, och används också om nätet är borta. Priset i kassan kommer alltid direkt från Shopify. */
  var MAX = CFG.maxProducts || 5000, FRESH = (CFG.cacheMinutes || 10) * 6e4;
  function load() {
    var out = [], ids = KEYS.map(function (k) { return { namespace: NS, key: k }; }).concat(REVIEWS), size = 100;
    function page(after) {
      return gql(PRODUCTS, { first: size, after: after, ids: ids, country: country, language: language }).then(function (d) {
        api.name = d.shop.name; api.currency = d.shop.paymentSettings.currencyCode || "SEK";
        d.products.nodes.forEach(function (sp) { out.push(sp); });
        if (d.products.pageInfo.hasNextPage && out.length < MAX) return page(d.products.pageInfo.endCursor);
        if (d.products.pageInfo.hasNextPage) api.truncated = true;
        return out;
      }, function (err) {
        if (size > 10 && /complex|cost|too large|throttl|timeout|Butiken svarade 5/i.test(err.message)) { size = Math.max(10, Math.floor(size / 2)); return page(after); }
        throw err;
      });
    }
    return page(null);
  }
  function retry(err) {
    /* en butik som inte stöder svenska eller Sverige: försök igen utan språk och land */
    if (/inContext|language|country|LanguageCode|CountryCode/i.test(err.message) && (language || country)) { language = null; country = null; return load(); }
    throw err;
  }
  var DBN = "tufsa-katalog", KEY = CFG.domain + "|" + VER + "|4";
  function idb(mode, fn) {
    return new Promise(function (ok) {
      try {
        var r = indexedDB.open(DBN, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("k"); };
        r.onsuccess = function () { try { var tx = r.result.transaction("k", mode), q = fn(tx.objectStore("k")); tx.oncomplete = function () { ok(q && q.result); r.result.close(); }; tx.onerror = tx.onabort = function () { ok(null); r.result.close(); }; } catch (e) { ok(null); } };
        r.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
  }
  function cached() { return idb("readonly", function (st) { return st.get(KEY); }); }
  function store(list) { return idb("readwrite", function (st) { return st.put({ at: Date.now(), name: api.name, currency: api.currency, list: list }, KEY); }); }
  api.clearCache = function () { return idb("readwrite", function (st) { return st.clear(); }); };

  function fetchFresh() { return load().catch(retry).then(function (list) { store(list); return list; }); }
  function catalog() {
    return cached().then(function (c) {
      if (c && c.list && c.list.length && Date.now() - c.at < FRESH) { api.name = c.name; api.currency = c.currency || "SEK"; api.cached = true; return c.list; }
      return fetchFresh().catch(function (e) {
        /* nätet eller butiken svarar inte: visa den senast sparade katalogen hellre än ingenting */
        if (c && c.list && c.list.length) { api.name = c.name; api.currency = c.currency || "SEK"; api.cached = true; api.stale = true; return c.list; }
        throw e;
      });
    });
  }

  api.ready = catalog().then(function (list) {
    var ps = list.map(function (sp, i) { try { return mapProduct(sp, i); } catch (e) { return null; } }).filter(function (p) { if (p && p.n && !p.imgs[0] && !p.gc) api.utanBild.push(p.n); return p && p.n && (p.imgs[0] || p.gc); });
    var seen = {}; ps = ps.filter(function (p) { if (seen[p.id]) return false; seen[p.id] = 1; if (p.gc) { if (!api.gift) api.gift = p; return false; } return true; });
    if (!ps.length) throw new Error("Butiken har inga publicerade produkter");
    /* exempelprodukterna finns kvar för exempelinnehåll (Doris och Provrummets exempel), men visas inte i butiken */
    D.PX = D.P.slice();
    D.P.length = 0; ps.forEach(function (p) { D.P.push(p); });
    if (ps.some(function (p) { return p.cat === "ovrigt"; }) && !D.CATS.some(function (c) { return c.id === "ovrigt"; })) D.CATS.push({ id: "ovrigt", n: "Övrigt", k: "bajspasar" });
    api.count = ps.length;
    return true;
  }).catch(function (e) {
    api.error = e.message;
    /* testläge: exempelsortimentet visas. Skarp butik: aldrig exempelprodukter, sidan säger som det är och varukorgen ligger kvar. */
    if (api.test) { api.on = false; return false; }
    api.down = true; D.PX = D.P.slice(); D.P.length = 0; return false;
  });

  /* ---------- varianter och kassa ---------- */
  function score(val, meas, pet) {
    var r = range(val), v = pet && meas ? (meas === "chest" ? pet.chest : meas === "neck" ? pet.neck : meas === "back" ? pet.back : pet.weight) : null;
    if (!r || v == null) return 1e3;
    return v < r[0] ? r[0] - v : v > r[1] ? v - r[1] : 0;
  }
  api.variant = function (p, ci, size, pet) {
    if (!p || !p.ext) return null;
    var col = p.colOpt ? p.col[ci || 0].n : null;
    var l = p.variants.filter(function (v) { return (!p.colOpt || v.o[p.colOpt] === col) && (!p.sizeOpt || !size || v.o[p.sizeOpt] === size); });
    if (!l.length) return null;
    p.other.forEach(function (o) {
      var best = o.vals.slice().sort(function (a, b) { return score(a, o.meas, pet) - score(b, o.meas, pet); })[0];
      var m = l.filter(function (v) { return v.o[o.name] === best; }); if (m.length) l = m;
    });
    return l.filter(function (v) { return v.ok; })[0] || l[0];
  };
  api.extra = function (p, ci, size, pet) {
    var v = api.variant(p, ci, size, pet); if (!v || !p.other.length) return "";
    return p.other.map(function (o) { return o.name.toLowerCase() + " " + v.o[o.name]; }).join(", ");
  };
  api.checkout = function (cart, pet) {
    var lines = [], skipped = [];
    cart.forEach(function (i) {
      var p = i.p, v = p && (p.gc ? p.variants.filter(function (x) { return x.pr === i.amt; })[0] : api.variant(p, i.ci, i.size, pet));
      if (!v || !v.ok) { skipped.push(p ? p.n : i.id); return; }
      lines.push({ merchandiseId: v.id, quantity: i.qty, attributes: i.note ? [{ key: p.studio ? "Text och val" : "Hälsning", value: String(i.note).slice(0, 200) }] : [] });
    });
    if (!lines.length) return Promise.reject(new Error("Inget i varukorgen finns i butiken."));
    var input = { lines: lines };
    if (country) input.buyerIdentity = { countryCode: country };
    return gql(CART, { input: input, country: country, language: language }).then(function (d) {
      var r = d.cartCreate; if (r.userErrors && r.userErrors.length) throw new Error(r.userErrors[0].message);
      return { url: r.cart.checkoutUrl, skipped: skipped };
    });
  };
  api.img = function (u, w) { return u ? imgUrl(u, w) : BLANK; };
  api.BLANK = BLANK;
  return api;
})();
