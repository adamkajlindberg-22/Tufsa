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
  var VER = CFG.apiVersion || "2026-10", NS = "tufsa";
  var country = CFG.country || "SE", language = CFG.language || "SV";
  var api = { on: on, test: !!CFG.test, domain: CFG.domain || "", currency: "SEK", name: "", count: 0, utanBild: [], fel: [], error: null };
  if (!on) { api.ready = Promise.resolve(false); return api; }
  /* skarp butik: exempelprodukterna plockas undan direkt, så att de aldrig hinner visas */
  if (!api.test) { D.PX = D.P.slice(); D.P.length = 0; }

  function endpoint() { return /^https:\/\//.test(CFG.domain) ? CFG.domain : "https://" + CFG.domain + "/api/" + VER + "/graphql.json"; }
  /* svarar inte Shopify i tid avbryts frågan, så att sidan aldrig blir hängande */
  function gql(query, variables, ms) {
    var av = window.AbortController ? new AbortController() : null, t = av && setTimeout(function () { av.abort(); }, ms || 12000), h = { "Content-Type": "application/json", "Accept": "application/json" };
    if (CFG.token) h["X-Shopify-Storefront-Access-Token"] = CFG.token;
    return fetch(endpoint(), { method: "POST", headers: h, signal: av ? av.signal : undefined, body: JSON.stringify({ query: query, variables: variables || {} }) })
      .then(function (r) { if (!r.ok) throw new Error("Butiken svarade " + r.status); return r.json(); })
      .then(function (j) { if (j.errors && j.errors.length) throw new Error(j.errors[0].message); return j.data; })
      .then(function (d) { clearTimeout(t); return d; }, function (e) { clearTimeout(t); if (e && e.name === "AbortError") { e = new Error("Butiken svarar inte"); e.tid = 1; } else if (e instanceof TypeError) e.nat = 1; throw e; });
  }

  /* ---------- fält som läses från varje produkt ---------- */
  var KEYS = ["djur", "typ", "kategori", "matt", "storlekstabell", "verkliga_matt", "frilagda_bilder", "sitter_pa", "allergener", "material", "ursprung", "manader", "basta", "prenumeration", "lagsta_pris_30", "tillverkare", "varningar", "sammansattning", "analys", "utfodring", "kcal", "leveranstid"];
  /* Betyg från en omdömesapp (till exempel Judge.me eller Okendo) i Shopifys standardfält reviews.rating och reviews.rating_count.
     Utan dem visas inga omdömen alls: exempelomdömena hör bara till exempelsortimentet. */
  var REVIEWS = [{ namespace: "reviews", key: "rating" }, { namespace: "reviews", key: "rating_count" }];
  var IMGF = "... on MediaImage { image { url width height } }";
  var VARF = "id sku availableForSale price { amount } unitPrice { amount } unitPriceMeasurement { referenceValue referenceUnit } selectedOptions { name value } image { url }";
  /* en vara med fler än 100 varianter: resten hämtas för sig */
  var FLER = "query Varianter($id: ID!, $after: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) { product(id: $id) { variants(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { " + VARF + " } } } }";
  var PRODUCTS = "query Sortiment($first: Int!, $after: String, $ids: [HasMetafieldsIdentifier!]!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {" +
    " shop { name paymentSettings { currencyCode } }" +
    " products(first: $first, after: $after) { pageInfo { hasNextPage endCursor } nodes {" +
    " id handle title vendor descriptionHtml productType tags availableForSale isGiftCard" +
    " options { name optionValues { name swatch { color } } }" +
    " priceRange { minVariantPrice { amount currencyCode } }" +
    " featuredImage { url width height altText }" +
    " images(first: 10) { nodes { url width height altText } }" +
    " variants(first: 100) { pageInfo { hasNextPage endCursor } nodes { " + VARF + " } }" +
    " metafields(identifiers: $ids) { namespace key type value reference { " + IMGF + " } references(first: 12) { nodes { " + IMGF + " } } }" +
    " } } }";
  var CART = "mutation Kassa($input: CartInput!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {" +
    " cartCreate(input: $input) { cart { id checkoutUrl lines(first: 250) { nodes { quantity merchandise { ... on ProductVariant { id } } } } } userErrors { field message } warnings { message } } }";

  /* ---------- tolkning ---------- */
  var COLOR = { gran: "#1F5C4A", grön: "#2F6B4A", gron: "#2F6B4A", green: "#2F6B4A", "moss green": "#5C6B3A", mossgrön: "#5C6B3A", lingon: "#C8432F", röd: "#C8432F", rod: "#C8432F", red: "#C8432F", "red clay": "#A8553A", rost: "#B5562B", hav: "#2F6C8F", blå: "#2F6C8F", bla: "#2F6C8F", blue: "#2F6C8F", navy: "#23324F", marin: "#23324F", sand: "#C9A77A", beige: "#D8C9A8", havre: "#D8C9A8", oat: "#D8C9A8", natt: "#23262B", svart: "#23262B", black: "#23262B", charcoal: "#3A3D42", grafit: "#3A3D42", grå: "#A7A9A4", gra: "#A7A9A4", grey: "#A7A9A4", gray: "#A7A9A4", senap: "#D9A52B", mustard: "#D9A52B", gul: "#F2C230", yellow: "#F2C230", ljung: "#8E5A8C", lila: "#8E5A8C", purple: "#8E5A8C", rosa: "#E5A0A8", pink: "#E5A0A8", vit: "#F2EFE8", white: "#F2EFE8", ivory: "#F1E9D6", elfenben: "#F1E9D6", brun: "#7A4B2A", brown: "#7A4B2A", cognac: "#A9652F", oliv: "#6B7A3A", olive: "#6B7A3A", orange: "#FF8A2A", silver: "#C9CED3", guld: "#D9B44A", gold: "#D9B44A" };
  Object.assign(COLOR, { rött: "#C8432F", blått: "#2F6C8F", grönt: "#2F6B4A", gult: "#F2C230", grått: "#A7A9A4", vitt: "#F2EFE8", brunt: "#7A4B2A", rosé: "#E5A0A8", vinröd: "#7B2436", vinrött: "#7B2436", bordeaux: "#7B2436", burgundy: "#7B2436", turkos: "#2E9C9A", turquoise: "#2E9C9A", petrol: "#1D5A66", mint: "#A9D3BD", salvia: "#9DB08F", sage: "#9DB08F", khaki: "#8F8A5C", kaki: "#8F8A5C", camel: "#B98A55", karamell: "#B98A55", konjak: "#A9652F", tan: "#B98A55", kräm: "#F1E9D6", creme: "#F1E9D6", cream: "#F1E9D6", offwhite: "#F1EDE2", terrakotta: "#BF6242", terracotta: "#BF6242", korall: "#EE7D67", coral: "#EE7D67", aprikos: "#F0B27F", persika: "#F3BC9C", taupe: "#9A8B7C", greige: "#B9AE98", antracit: "#33373C", anthracite: "#33373C", koppar: "#B36B43", copper: "#B36B43", mässing: "#C29A47", brons: "#8C6A3C", lavendel: "#A79BC9", plommon: "#5E2F4C", aubergine: "#46263F", violett: "#6D4C93", cerise: "#CF2F6E", neongul: "#D9F03A", neonorange: "#FF6A1F", natur: "#D8C3A0", natural: "#D8C3A0", ek: "#C79B65", valnöt: "#6B4428", björk: "#E2CDA6", denim: "#4B6785", mossa: "#5C6B3A", skog: "#2A4B36", tegel: "#A8553A", honung: "#D9992E", gräddvit: "#F1E9D6" });
  /* färgnamn i fri text: "Mörkblå", "Svart/vit", "Röd rutig". Okända namn ger tomt, och då visas namnet i stället för en påhittad kulör. */
  function ton(h, k) { var n = parseInt(h.slice(1), 16), m = k < 1 ? 0 : 255, f = k < 1 ? k : 2 - k, r = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (x) { return Math.round(x * f + m * (1 - f)); }); return "#" + (1 << 24 | r[0] << 16 | r[1] << 8 | r[2]).toString(16).slice(1).toUpperCase(); }
  var GRUND = ["grön", "röd", "blå", "gul", "lila", "grå", "brun", "rosa", "vit", "svart", "beige", "orange"];
  function farg(n) {
    var s = String(n).toLowerCase().normalize("NFC").trim(), ut = ""; if (COLOR[s]) return COLOR[s];
    s.split(/[^a-zåäöé]+/).some(function (w, i, l) {
      if (!w) return false; if (/^(mörk|ljus|dark|light)$/.test(w) && COLOR[l[i + 1]]) { ut = ton(COLOR[l[i + 1]], /mörk|dark/.test(w) ? .62 : 1.45); return true; }
      if (COLOR[w]) { ut = COLOR[w]; return true; }
      return GRUND.some(function (g) { if (w.length <= g.length || (w.slice(-g.length) !== g && w.slice(-g.length - 1) !== g + "a" && w.slice(-g.length - 1) !== g + "t")) return false; ut = /^mörk/.test(w) ? ton(COLOR[g], .62) : /^ljus/.test(w) ? ton(COLOR[g], 1.45) : COLOR[g]; return true; });
    });
    return ut;
  }
  api.farg = farg;
  /* Svenska ord skrivs ihop (hundsele, matskål, klöstunna), så mönstren söker i slutet av ord lika väl som i början.
     Ordningen avgör: det som är smalast står först, så att "fästinghalsband" inte blir ett halsband och "bilbur" inte en bur till bilen i fel hylla. */
  var KIND = [
    ["tillskott", /tillskott|(?:lax|fisk|hamp|krill)olja|omega|glukosamin|glucosamin|probioti|vitamin|\bmineral|biotin|ledstöd|för leder|supplement|bryggerijäst/],
    ["fasting", /fästing|\bloppor|loppmedel|\bflea|\btick\b/], ["lugn", /feromon|lugnande(?!.*(?:bädd|säng))|adaptil|feliway/],
    ["traning", /klicker|visselpipa|whistle|(?:godis|belönings)(?:väska|påse)|agility|dummy|apport|träningsväst|målpinne|treat pouch/],
    ["bil", /bil(?:sele|bälte|skydd|bur|stol|ramp|matta)|säkerhetsbälte|baksäte|lastrum|\bramp|ramp\b|cykel(?:korg|vagn|häng)|(?:hund|barn)vagn|stroller|car seat|seat cover/],
    ["bur", /\bbur\b|burar\b|(?:hund|katt|valp|transport|res|flyg)bur|transport(?:väska|låda|box)|bärväska|bärsele|carrier|\bcrate(?! cover)|kennel/],
    ["lucka", /(?:katt|hund|djur)lucka|cat flap|pet door/], ["nat", /(?:katt|balkong|skydds)nät/], ["grind", /grind|(?:valp|hund|kompost)hage|\bhage\b|playpen|\bgate\b/],
    ["koja", /hundkoj|(?:ute|utomhus|vinter)koj|koja.*(?:utomhus|ute)|hundhus|outdoor house/], ["trappa", /(?:hund|katt|djur)trappa|trappsteg|pet stairs/],
    ["lada", /kattlåd|kattoalett|sandlåd|sandskopa|litter ?box|litter scoop/], ["sack", /kattsand|\bströ\b|litter/],
    ["underlag", /(?:valp|kiss|tränings|tiss)underlägg|kissmatt|blöj|diaper|pee pad|(?:löp|tik|hanhunds)skydd/],
    ["klo", /klo(?:sax|tång|fil|slip|vård|klipp)|nail/], ["tand", /tand(?:borst|kräm|vård|spray|gel)|munvård|toothbrush|toothpaste/],
    ["pals", /borste|karda|(?:man|päls|lopp|trim)?kam\b|underull|furminator|trimsax|trimm|klippmaskin|päls(?:vård|spray|vax)|\bbrush|\bcomb\b|grooming/],
    ["tvatt", /schampo|shampoo|(?:päls)?balsam(?!.*tass)|bad(?:handduk|rock)|handduk|(?:fläck|lukt|urin)(?:bort|ta)|tasstvätt|tassrengör|våtservett|rengöringsspray|stain|odou?r/],
    ["oga", /öron(?:rengör|vård|dropp|tvätt)|ögon(?:rengör|vård|tvätt)|ear clean/], ["burk", /tass(?:vax|balsam|salva|kräm|vård)|\bvax|balm|\bwax/],
    ["rulle", /bajs|hundpås|\bpåsar|pasar\b|\bwaste|poop/],
    ["skor", /hundsko|\bskor\b|\btossor|strump|tass?skydd|\bboots?\b/], ["op", /\bbody\b|pyjamas|halskrage|\btratt|operation|kastrer|recovery/], ["flyt", /flytväst|life ?(?:vest|jacket)/],
    ["munkorg", /munkorg|nosgrimma|\bgrimma|muzzle|halti/], ["gps", /\bgps|tracker|spårare/],
    ["automat", /automat|fontän|fountain|(?:auto)?feeder(?!.*(?:bowl|skål))/], ["forvaring", /(?:foder|mat|godis)(?:tunna|burk|låda|förvar|behåll|skopa|sked|mått)|(?:mat|skål|matplats)s?underlägg|matmatta|matställ|food storage/],
    ["foder", /foder|(?:hund|katt|valp|kattunge)mat\b|\bkonserv|dog food|cat food|kibble/],
    ["matta", /slick(?:matta|is|platta)|lick ?mat|snusmatt|snuffle|nosework/],
    ["badd", /bädd|\bbadd|(?:hund|katt|djur|valp)(?:säng|korg|kudde|madrass)|\bbed\b|\bmat\b|madrass|blanket|filt(?!er)|cushion|liggdyna|\bdyna|dyna\b|crate cover|fårskinn|(?:kyl|värme|ligg)matta|kattkoj|\bigloo?\b/],
    ["regn", /regn(?!båg)|\brain|raincoat/], ["kyl", /kylv|kyltäcke|kyltröja|cooling/], ["sele", /sele(?![a-zåäö])|selen(?![a-zåäö])|selar|harness/], ["bandana", /bandana|snood|\bruff\b|\bscarf\b|halsduk/],
    ["halsband", /halsband|strypstopp|collar/], ["koppel", /koppel|spårlina|långlina|draglina|släplina|leash|long ?line|\blead\b/], ["tacke", /täcke|tacke|jacka|jackor|tröja|tröjor|troja|overall|fleece|\bcoat|jacket|sweater|tabard|\bcape\b|kappa/],
    ["vast", /väst(?!an)|\bvast\b|\bvest\b|reflex|saddlebag|backpack|ryggsäck/], ["lampa", /lampa|lampor|\blamp|\blight\b|\bled\b/],
    ["hylla", /hylla|hyllor|\bshelf|väggsteg|hängmatt/], ["klostrad", /klösträd|klostrad|klöstunna|klösbräd|klösmöb|klöspelare|klösmatt|klätterträd|cat tree|scratch/],
    ["skal", /skål(?!under)|skal\b|\bbowl|bottle|(?:vatten|drick|res)flaska/], ["bricka", /bricka|brickor|\bid tag|\btag\b|namnmärke/],
    ["boll", /boll|\bball|bumper|fetch/], ["rep", /\brep\b|repleksak|\brope|\btug\b/], ["vippa", /vippa|vippor|\bwand|teaser|fjäder/],
    ["ben", /tugg|(?:oxhuds|hud|ox|ren|älg|vilt)ben|\bchew|(?:hjort|märg|gris|nöt|kalv)ben|\bben\b|(?:gris|kanin|lamm|nöt)[a-zåäö]*öron|hjorthorn|oxmuskel|råhud/], ["pase", /godis|\btreats?\b|snack|frystorka|adventskalender|kattgräs|jerky/],
    ["leksak", /leksak|aktivering|\btoy|plush|gosedjur|\bmus\b|möss|frisbee|laser|tunnel|kattmynta|catnip|pipdjur/]
  ];
  var CAT = { sele: "selar", halsband: "halsband", bandana: "halsband", munkorg: "halsband", gps: "halsband", koppel: "koppel", tacke: "tacken", regn: "tacken", kyl: "tacken", flyt: "tacken", skor: "tacken", op: "tacken", vast: "reflex", lampa: "reflex", klostrad: "kattmobler", "klostrad-liten": "kattmobler", hylla: "kattmobler", badd: "baddar", skal: "skalar", automat: "skalar", forvaring: "skalar", boll: "leksaker", rep: "leksaker", vippa: "leksaker", matta: "leksaker", leksak: "leksaker", bricka: "personligt", pase: "godis", ben: "godis",
    burk: "skotsel", sack: "skotsel", lada: "skotsel", rulle: "skotsel", underlag: "skotsel", pals: "skotsel", klo: "skotsel", tand: "skotsel", tvatt: "skotsel", oga: "skotsel", fasting: "skotsel", lugn: "skotsel", foder: "foder", tillskott: "foder", bur: "resa", bil: "resa", grind: "hemma", lucka: "hemma", nat: "hemma", koja: "hemma", trappa: "hemma", traning: "traning", poster: "personligt", canvas: "personligt", mugg: "personligt", paket: "personligt", ovrigt: "ovrigt" };
  /* personliga produkter känns igen på sitt handtag i Shopify och får då verktyget Gör det personligt */
  var STUDIO = { "id-bricka": "bricka", namnskal: "skal", "portratt-poster": "portratt", "portratt-canvas": "portratt", "portratt-mugg": "portratt", fodelsedagspaket: "paket" };
  var WEAR = { sele: 1, halsband: 1, bandana: 1, koppel: 1, tacke: 1, regn: 1, kyl: 1, vast: 1, lampa: 1 };
  var ROOM = { badd: 1, klostrad: 1, "klostrad-liten": 1, hylla: 1, skal: 1 };
  var MEAS = [["chest", /bröst|brost|chest|girth/], ["neck", /hals|neck/], ["back", /rygg|back length|\bback\b/], ["weight", /vikt|weight|\bkg\b/]];
  var COLOPT = /^\s*(?:välj |main )?(?:färg(?:er|val)?|farg|colou?rs?|kulör)(?:\s*[\/&(].*| name)?\s*$/i, SIZEOPT = /storlek|size|omfång|omfang|girth|circumference|längd|langd|length|vikt|weight/i;

  function num(s) { return parseFloat(String(s).replace(",", ".")); }
  function range(v) { var m = /(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)/.exec(v); return m ? [num(m[1]), num(m[2])] : null; }
  function json(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function measOf(s) { s = String(s).toLowerCase(); for (var i = 0; i < MEAS.length; i++) if (MEAS[i][1].test(s)) return MEAS[i][0]; return null; }
  /* namnet väger tyngst, sedan produkttypen och sist taggarna. Det som står efter "till" eller "för" beskriver något annat: "lampa till halsband" är en lampa. */
  function guess(sp) {
    var k = kindOf(String(sp.title).toLowerCase().split(/\s(?:till|för|for|med|with)\s/)[0]); if (k !== "ovrigt") return k;
    k = kindOf(String(sp.productType || "").toLowerCase()); if (k !== "ovrigt") return k;
    k = kindOf((sp.tags || []).join(" ").toLowerCase()); return k !== "ovrigt" ? k : kindOf(String(sp.title).toLowerCase());
  }
  /* beskrivningen från Shopify är HTML. Den görs om till rena stycken, rubriker och punkter, så att inget annat följer med. */
  var ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ouml: "ö", auml: "ä", aring: "å", Ouml: "Ö", Auml: "Ä", Aring: "Å", eacute: "é", ndash: "–", mdash: "–", hellip: "…", deg: "°", times: "×", frac12: "½", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", bull: "•", reg: "®", trade: "™", copy: "©", euro: "€" };
  function ent(s) { return s.replace(/&(#x?[0-9a-f]+|[a-z]+[0-9]*);/gi, function (m, e) { if (e.charAt(0) === "#") { var n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 31 && n < 1114111 ? String.fromCodePoint(n) : ""; } return ENT[e] || ENT[e.toLowerCase()] || ""; }); }
  function stycken(html) {
    var ut = [], typ = "p", buf = "";
    function klar() { var s = ent(buf).replace(/\s+/g, " ").trim(); buf = ""; if (s) ut.push([typ, s]); }
    String(html || "").replace(/<(script|style|iframe|template|svg)[\s\S]*?<\/\1\s*>/gi, " ").replace(/<!--[\s\S]*?-->/g, "").split(/(<\/?[a-z][^>]*>)/i).forEach(function (d) {
      var m = /^<(\/?)([a-z][a-z0-9]*)/i.exec(d); if (!m) { buf += d; return; }
      var t = m[2].toLowerCase(), slut = !!m[1];
      if (t === "br" || /^(p|div|section|article|blockquote|ul|ol|table|tr|hr|figure|header|footer)$/.test(t)) { klar(); if (t !== "br") typ = "p"; }
      else if (t === "li") { klar(); typ = slut ? "p" : "li"; }
      else if (/^h[1-6]$/.test(t)) { klar(); typ = slut ? "p" : "h"; }
      else if ((t === "td" || t === "th") && slut && buf.trim()) buf += " · ";
    });
    klar(); return ut.map(function (x) { return [x[0], x[1].replace(/(?: ·)+$/, "").replace(/^[•·*–-]\s+/, "")]; }).filter(function (x) { return x[1]; });
  }
  function kort(s, n) { if (s.length <= n) return s; var c = s.slice(0, n), i = Math.max(c.lastIndexOf(". "), c.lastIndexOf("! "), c.lastIndexOf("? ")); return i > n * .4 ? c.slice(0, i + 1) : c.replace(/\s\S*$/, "") + " …"; }
  function kindOf(s) { for (var i = 0; i < KIND.length; i++) if (KIND[i][1].test(s)) return KIND[i][0]; return "ovrigt"; }
  function slug(h) { return String(h).toLowerCase().replace(/[^a-z0-9-]/g, "-"); } /* Shopifys handtag är unika: korta aldrig av dem */
  function imgUrl(u, w) { if (!u) return ""; if (!/cdn\.shopify\.com|\/cdn\/shop\//.test(u)) return u; return u + (u.indexOf("?") < 0 ? "?" : "&") + "width=" + w; }
  var BLANK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#EFE7D8"/></svg>');

  /* jämförpris från Shopify: pris per kilo, liter eller styck */
  var ENH = { KG: "kg", G: "g", MG: "mg", L: "l", ML: "ml", CL: "cl", M3: "m³", M: "m", CM: "cm", MM: "mm", M2: "m²", ITEM: "st", UNKNOWN: "" };
  function jfrOf(v) { var u = v.unitPrice, m = v.unitPriceMeasurement; if (!u || !m || !(num(u.amount) > 0) || !ENH[m.referenceUnit]) return null; return [num(u.amount), (m.referenceValue > 1 ? m.referenceValue + " " : "") + ENH[m.referenceUnit]]; }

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
    var variants = (sp.variants.nodes || []).map(function (v) { var o = {}; v.selectedOptions.forEach(function (s) { o[s.name] = s.value; }); return { id: v.id, o: o, sku: v.sku || "", ok: v.availableForSale, img: v.image && v.image.url, pr: num(v.price.amount), jfr: jfrOf(v) }; });
    var p = { id: id, ext: 1, gid: sp.id, handle: sp.handle, n: sp.title, d: "", m: val("material") || "Se beskrivningen", pr: num(sp.priceRange.minVariantPrice.amount), t: (sp.tags || []).map(function (t) { return t.toLowerCase(); }), variants: variants, colOpt: colOpt && colOpt.name, sizeOpt: sizeOpt && sizeOpt.name, soldOut: !sp.availableForSale };
    var st = stycken(sp.descriptionHtml), br = st.filter(function (x) { return x[0] === "p"; })[0] || st[0], hel = st.map(function (x) { return x[1]; }).join(" ");
    p.d = br ? kort(br[1], 320) : ""; if (hel.length > p.d.length + 8) { p.dl = st; if (br && p.d === br[1] && st[0] === br) p.dl = st.slice(1); } p.dt = kort(hel, 1500);
    if (sp.vendor && String(sp.vendor).toLowerCase() !== String(api.name || "").toLowerCase()) p.marke = String(sp.vendor).trim();
    /* olika pris på olika varianter: korten visar "från", produktsidan priset på det kunden valt */
    /* det lägsta priset ska gå att köpa för: varianter som är slut räknas bara om allt är slut */
    var fin = variants.filter(function (v) { return v.ok; }), vp = (fin.length ? fin : variants).map(function (v) { return v.pr; }); if (vp.length) p.pr = Math.min.apply(null, vp); if (Math.max.apply(null, vp) > p.pr) p.fr = 1;
    if (sp.isGiftCard) p.gc = 1;
    if (STUDIO[id]) { p.studio = STUDIO[id]; p.cat = "personligt"; }
    if (val("tillverkare")) p.maker = val("tillverkare"); if (val("varningar")) p.varn = val("varningar");
    /* djur */
    var dj = (val("djur") || "").toLowerCase();
    if (!/^(hund|katt|alla)$/.test(dj)) { var isK = /katt|\bcat|kitten|kattunge/.test(text), isH = /hund|\bdog|valp|puppy/.test(text); dj = isK && !isH ? "katt" : isH && !isK ? "hund" : "alla"; if (!isK && !isH) p.artOkand = 1; }
    p.a = dj;
    /* lägsta pris de senaste 30 dagarna: ett tal, eller ett per storlek som {"S": 449, "L": 749}. compareAtPrice används inte. */
    var lo = json(val("lagsta_pris_30")), low = 0; if (lo && typeof lo === "object" && !Array.isArray(lo)) { p.lows = {}; Object.keys(lo).forEach(function (k) { var n = num(lo[k]); if (n > 0) p.lows[k] = n; }); var bil = variants.filter(function (v) { return v.pr === p.pr; })[0], sk = bil && Object.keys(bil.o).map(function (k) { return bil.o[k]; }).filter(function (x) { return p.lows[x]; })[0]; low = sk ? p.lows[sk] : 0; } else low = num(val("lagsta_pris_30")); if (low > p.pr) p.low30 = low;
    var ty = String(val("typ") || "").toLowerCase().trim(); p.kind = CAT[ty] ? ty : guess(sp); /* okänd typ i fältet: gissa */
    var kv = String(val("kategori") || "").toLowerCase().trim(); /* felskriven kategori: gissa hellre än att produkten försvinner */
    p.cat = (D.CATS.some(function (c) { return c.id === kv; }) && kv) || (p.studio ? "personligt" : /^(halsband|sele)$/.test(p.kind) && /reflex|\blys|led\b/.test(sp.title.toLowerCase()) ? "reflex" : CAT[p.kind]) || "ovrigt";
    if (WEAR[p.kind]) p.wear = 1;
    /* färger och foto per färg */
    var cols = colOpt ? colOpt.optionValues : [{ name: "En färg" }];
    p.col = cols.map(function (c) { var hex = (c.swatch && c.swatch.color) || (colOpt ? farg(c.name) : ""); return hex ? { n: c.name, hex: hex } : { n: c.name, hex: "#B9AE98", okand: 1 }; });
    p.alt = {}; (sp.images.nodes || []).forEach(function (i) { if (i.altText) p.alt[i.url] = i.altText; });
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
      /* täcken säljs ofta efter rygglängd i ett enda tal, "35 cm": närmaste storlek gäller */
      var cm = p.sizes.map(function (s) { var m = /^\s*(\d+(?:[.,]\d+)?)\s*cm\s*$/i.exec(s); return m ? num(m[1]) : 0; });
      if (!okT && cm.length > 1 && cm.every(Boolean) && (meas === "back" || (!meas && /^(tacke|regn|kyl)$/.test(p.kind)))) {
        var ord = cm.slice().sort(function (a, b) { return a - b; }); meas = "back"; okT = true;
        cm.forEach(function (c, i) { var k = ord.indexOf(c), f = ord[k - 1], n = ord[k + 1]; t2[p.sizes[i]] = [c - (f ? (c - f) / 2 : Math.min(4, (n - c) / 2)), c + (n ? (n - c) / 2 : Math.min(4, (c - f) / 2))]; });
      }
      if (meas && okT && p.sizes.length) { p.sz = meas + "@" + id; D.SIZES[p.sz] = t2; p.sizes.sort(function (a, b) { return t2[a][0] - t2[b][0]; }); }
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
    /* foder och godis: innehåll, analys och foderråd som lagen kräver före köpet */
    if (val("sammansattning")) p.sam = String(val("sammansattning")).trim(); if (val("analys")) p.analys = String(val("analys")).trim(); if (val("utfodring")) p.rad = String(val("utfodring")).trim();
    var kc = num(val("kcal")); if (kc >= 20 && kc <= 900) p.kcal = kc;
    var lv = /(\d+)(?:\s*[–—-]\s*(\d+))?/.exec(val("leveranstid") || ""); if (lv) p.lev = [+lv[1], +(lv[2] || lv[1])];
    var mo = json(val("manader")); if (Array.isArray(mo) && mo.length) p.mo = mo.map(num);
    var ur = json(val("ursprung")); if (ur && ur.land) p.orig = ur;
    if (val("basta") === "true" || (!mf.basta && idx < 4)) p.best = 1;
    /* utan prenumerationsapp är Påfyllning en påminnelse, och då räcker det att varan tar slut */
    if (val("prenumeration") === "true" || (!mf.prenumeration && !(window.TUFSA_TJANSTER || {}).pafyllning && /^(foder|tillskott|pase|ben|sack|rulle|underlag|tand|burk)$/.test(p.kind))) p.sub = 1;
    var rt = json(val("reviews.rating")), rc = parseInt(val("reviews.rating_count"), 10);
    if (rt && rt.value != null && rc > 0) p.rating = { v: num(rt.value), max: num(rt.scale_max) || 5, n: rc };
    return p;
  }

  /* ---------- hämta sortimentet ---------- */
  /* Hela katalogen hämtas sida för sida (upp till MAX produkter). Blir en sökning för tung för Shopify
     görs sidorna mindre. Katalogen sparas i webbläsaren (IndexedDB) i FRESH minuter, så att nästa sidvisning
     startar direkt, och används också om nätet är borta. Priset i kassan kommer alltid direkt från Shopify. */
  var MAX = CFG.maxProducts || 5000, FRESH = (CFG.cacheMinutes || 10) * 6e4;
  function load(vidSida) {
    var out = [], forsok = 0, ids = KEYS.map(function (k) { return { namespace: NS, key: k }; }).concat(REVIEWS), size = 100;
    function page(after) {
      return gql(PRODUCTS, { first: size, after: after, ids: ids, country: country, language: language }).then(function (d) {
        api.name = d.shop.name; api.currency = d.shop.paymentSettings.currencyCode || "SEK";
        var fran = out.length, mer = d.products.pageInfo.hasNextPage; d.products.nodes.forEach(function (sp) { out.push(sp); });
        if (vidSida) vidSida(d.products.nodes, fran, mer);
        if (mer && out.length < MAX) return page(d.products.pageInfo.endCursor);
        if (d.products.pageInfo.hasNextPage) api.truncated = true;
        return out;
      }, function (err) {
        if (err.tid && !forsok) { forsok = 1; size = Math.max(10, Math.floor(size / 2)); return page(after); }
        if (size > 10 && /complex|cost|too large|throttl|timeout|Butiken svarade 5/i.test(err.message)) { size = Math.max(10, Math.floor(size / 2)); return page(after); }
        throw err;
      });
    }
    return page(null).then(function (l) {
      var kvar = l.filter(function (sp) { return sp.variants.pageInfo && sp.variants.pageInfo.hasNextPage; });
      function mer(sp, efter) { return gql(FLER, { id: sp.id, after: efter, country: country, language: language }).then(function (d) { var v = d.product && d.product.variants; if (!v) return; sp.variants.nodes = sp.variants.nodes.concat(v.nodes); if (v.pageInfo.hasNextPage) return mer(sp, v.pageInfo.endCursor); }); }
      return kvar.reduce(function (k, sp) { return k.then(function () { return mer(sp, sp.variants.pageInfo.endCursor).catch(function () { }); }); }, Promise.resolve()).then(function () { return l; });
    });
  }
  function retry(err, vidSida) {
    /* en butik som inte stöder svenska eller Sverige: försök igen utan språk och land */
    if (/inContext|language|country|LanguageCode|CountryCode/i.test(err.message) && (language || country)) { language = null; country = null; return load(vidSida); }
    throw err;
  }
  var DBN = "tufsa-katalog", KEY = CFG.domain + "|" + VER + "|5";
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

  function hamta(vidSida) { return load(vidSida).catch(function (e) { return retry(e, vidSida); }).then(function (list) { store(list); return list; }); }

  /* Sortimentet visas så fort den första sidan är här och fylls på medan resten hämtas.
     klar: det finns varor att visa. hel: hela sortimentet är inne, och varukorg och listor kan rensas. */
  var sagTill = null, sedda = {};
  api.klar = false; api.hel = false;
  api.vidNytt = function (f) { sagTill = f; };
  function nytt(lika) { if (sagTill) try { sagTill(lika); } catch (e) { api.fel.push(e.message); } }
  function lagg(list, fran) {
    list.forEach(function (sp, i) {
      var p = null; try { p = mapProduct(sp, fran + i); } catch (e) { api.fel.push(sp.title + ": " + e.message); }
      if (!p || !p.n) return; if (!p.imgs[0] && !p.gc) { api.utanBild.push(p.n); return; }
      if (sedda[p.id]) return; sedda[p.id] = 1; if (p.gc) { if (!api.gift) api.gift = p; return; } D.P.push(p);
    });
    api.count = D.P.length;
  }
  function borja(list, hel) {
    if (!D.PX) D.PX = D.P.slice(); /* exempelprodukterna finns kvar för exempelinnehåll, men visas inte i butiken */
    sedda = {}; api.gift = null; api.utanBild.length = 0; api.fel.length = 0; D.P.length = 0; lagg(list, 0);
    if (hel && !D.P.length) throw new Error("Butiken har inga publicerade produkter");
    api.klar = api.klar || D.P.length > 0; api.hel = hel;
  }
  api.ready = new Promise(function (ok) {
    var svarat = false;
    function klart(v) { if (!svarat) { svarat = true; ok(v); } else nytt(); }
    function fel(e) {
      api.error = e.message;
      if (api.klar) { api.hel = api.delvis = true; nytt(); return; } /* en del av sortimentet hann komma: behåll det och rensa inget */
      /* testläge: exempelsortimentet visas. Skarp butik: aldrig exempelprodukter, sidan säger som det är och varukorgen ligger kvar. */
      if (api.test) { if (D.PX) { D.P.length = 0; D.PX.forEach(function (p) { D.P.push(p); }); } api.on = false; klart(false); return; }
      api.down = true; D.P.length = 0; klart(false);
    }
    cached().then(function (c) {
      var har = !!(c && c.list && c.list.length), alder = har ? Date.now() - c.at : 0;
      function urLager() { api.name = c.name; api.currency = c.currency || "SEK"; api.cached = true; borja(c.list, true); }
      if (har && alder < FRESH) { urLager(); klart(true); return; }
      if (har && alder < 7 * 864e5) {
        /* en något äldre kopia visas direkt och byts mot den färska när den kommit */
        urLager(); api.stale = true; klart(true);
        return hamta().then(function (l) { var lika = JSON.stringify(l) === JSON.stringify(c.list); api.stale = false; if (!lika) borja(l, true); nytt(lika); }, function () { });
      }
      return hamta(function (nya, fran, mer) { if (!mer && !fran) return; if (!fran) { borja(nya, false); if (api.klar) klart(true); } else { lagg(nya, fran); if (!api.klar && D.P.length) { api.klar = true; klart(true); } } })
        .then(function (l) { borja(l, true); klart(true); }, function (e) { if (!har) throw e; urLager(); api.stale = true; klart(true); });
    }).catch(fel);
  });
  /* hämtar om sortimentet, till exempel när kassan säger att en vara inte längre finns */
  api.uppdatera = function () { return hamta().then(function (l) { borja(l, true); nytt(); return true; }, function () { return false; }); };

  /* ---------- varianter och kassa ---------- */
  function score(val, meas, pet) {
    var r = range(val), v = pet && meas ? (meas === "chest" ? pet.chest : meas === "neck" ? pet.neck : meas === "back" ? pet.back : pet.weight) : null;
    if (!r && v != null && meas === "back" && num(val) > 5) return Math.abs(num(val) - v); /* rygglängd anges ofta som ett enda tal */
    if (!r || v == null) return 1e3;
    return v < r[0] ? r[0] - v : v > r[1] ? v - r[1] : 0;
  }
  api.variant = function (p, ci, size, pet, val) {
    if (!p || !p.ext) return null;
    var col = p.colOpt ? p.col[ci || 0].n : null;
    var l = p.variants.filter(function (v) { return (!p.colOpt || v.o[p.colOpt] === col) && (!p.sizeOpt || !size || v.o[p.sizeOpt] === size); });
    if (!l.length) return null;
    p.other.forEach(function (o) {
      var egen = val && val[o.name], best = egen || o.vals.slice().sort(function (a, b) { return score(a, o.meas, pet) - score(b, o.meas, pet); })[0];
      if (!egen && score(best, o.meas, pet) >= 1e3) return; /* inget mått att välja efter: första som finns i lager */
      var m = l.filter(function (v) { return v.o[o.name] === best; }); if (m.length || egen) l = m;
    });
    if (!l.length) return null;
    return l.filter(function (v) { return v.ok; })[0] || l[0];
  };
  /* alla val utöver färg och storlek: kundens egna, och resten ur den variant som annars hade valts */
  api.val = function (p, ci, size, pet, val) {
    if (!p || !p.other || !p.other.length) return null; var v = api.variant(p, ci, size, pet, val) || api.variant(p, ci, size, pet), ut = {}; if (!v) return val || null;
    p.other.forEach(function (o) { ut[o.name] = (val && val[o.name]) || v.o[o.name]; }); return ut;
  };
  api.extra = function (p, ci, size, pet) {
    var v = api.variant(p, ci, size, pet); if (!v || !p.other.length) return "";
    return p.other.map(function (o) { return o.name.toLowerCase() + " " + v.o[o.name]; }).join(", ");
  };
  /* Presentkort. Med mottagarens e-post skickar Shopify kortet direkt dit, annars till köparen.
     Nycklarna är Shopifys egna för presentkort till en mottagare. */
  function kortAttr(g) {
    var a = [], l = function (k, v) { if (v) a.push({ key: k, value: String(v) }); }, hej = [g.msg, g.from ? "Från " + g.from : ""].filter(Boolean).join("\n").slice(0, 200);
    if (g.mail) { l("Recipient email", g.mail); l("Recipient name", String(g.to || "").slice(0, 255)); l("Message", hej); l("__shopify_send_gift_card_to_recipient", "true"); }
    else { l("Till", g.to); l("Från", g.from); l("Hälsning", String(g.msg || "").slice(0, 200)); }
    return a;
  }
  /* true när köpet är betalt: Shopify svarar med en tom varukorg när kassan är avslutad */
  api.betald = function (id) { return gql("query Korg($id: ID!) { cart(id: $id) { id } }", { id: id }, 8000).then(function (d) { return !!d && d.cart === null; }, function () { return false; }); };
  api.checkout = function (cart, pet) {
    var lines = [], skipped = [], vill = {}, namn = {};
    cart.forEach(function (i) {
      var p = i.p, v = p && (p.gc ? p.variants.filter(function (x) { return x.pr === i.amt; })[0] : api.variant(p, i.ci, i.size, pet, i.val));
      if (!v || !v.ok) { skipped.push(p ? p.n : i.id); return; }
      vill[v.id] = (vill[v.id] || 0) + i.qty; namn[v.id] = p.n;
      lines.push({ merchandiseId: v.id, quantity: i.qty, attributes: p.gc && i.gk ? kortAttr(i.gk) : i.note ? [{ key: p.studio ? "Text och val" : "Hälsning", value: String(i.note).slice(0, 200) }] : [] });
    });
    if (!lines.length) return Promise.reject(new Error("Inget i varukorgen finns i butiken."));
    var input = { lines: lines };
    if (country) input.buyerIdentity = { countryCode: country };
    return gql(CART, { input: input, country: country, language: language }, 20000).then(function (d) {
      var r = d.cartCreate; if ((r.userErrors && r.userErrors.length) || !r.cart) { var ue = (r.userErrors || [])[0] || {}, e = new Error(ue.message || "Kassan svarade inte"); e.vara = /merchandise|lines/i.test((ue.field || []).join(".") + " " + (ue.message || "")); throw e; }
      /* Shopify sänker antalet när lagret inte räcker. Kunden ska få veta det innan betalningen, inte upptäcka det i kassan. */
      var fick = {}, kn = r.cart.lines && r.cart.lines.nodes; (kn || []).forEach(function (l) { var id = l.merchandise && l.merchandise.id; if (id) fick[id] = (fick[id] || 0) + l.quantity; });
      return { url: r.cart.checkoutUrl, id: r.cart.id, skipped: skipped, kort: !kn ? [] : Object.keys(vill).filter(function (id) { return (fick[id] || 0) < vill[id]; }).map(function (id) { return { id: id, n: namn[id], vill: vill[id], fick: fick[id] || 0 }; }) };
    });
  };
  api.img = function (u, w) { return u ? imgUrl(u, w) : BLANK; };
  api.BLANK = BLANK;
  return api;
})();
