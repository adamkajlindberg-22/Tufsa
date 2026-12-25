/* Tufsa – Matkollen: får husdjuret äta det här?
   Fakta: SLU Universitetsdjursjukhuset, AniCura, Agria, ASPCA och AKC (länkar längst ner på sidan).
   Nivåer: a = ring veterinären, n = ge inte, l = lite går bra, j = går bra. Vid tvekan väljs alltid den strängare nivån. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, ON = T.ON, V = T.V, AFTER = T.AFTER;
  var KATTGRONT = "Inte giftigt, men katten är köttätare och behöver det inte.";
  /* [id, namn, sökord, hund, katt, text, text till katt, allergi] */
  var L = [
    ["choklad", "Choklad och kakao", "choklad kakao nougat nutella brownie chokladboll praliner geisha", "a", "a", "Innehåller teobromin, som påverkar hjärtat och nerverna. Mörk choklad och kakao är farligast."],
    ["druvor", "Vindruvor och russin", "vindruva vindruvor druva druvor russin korinter sultanrussin lussekatt lussebulle", "a", "a", "Kan ge livshotande njurskador. Det finns ingen säker gräns, även enstaka druvor och russin har gett förgiftning."],
    ["xylitol", "Xylitol (björksocker)", "xylitol björksocker tuggummi halstablett halstabletter sockerfritt tandkräm sötningsmedel", "a", "a", "Sänker blodsockret snabbt. Tre tuggummin kan räcka för att förgifta en hund på tio kilo. Ge en portion kolhydratrik mat, till exempel vitt bröd, och ring direkt."],
    ["lok", "Lök och vitlök", "lök vitlök purjolök gräslök rödlök schalottenlök salladslök löksås lökpulver ramslök", "a", "a", "Alla lökar skadar de röda blodkropparna, både råa, torkade och tillagade. Symtomen kan komma först efter flera dagar."],
    ["alkohol", "Alkohol", "alkohol öl vin sprit glögg cider", "a", "a", "Tas upp snabbt i kroppen och kan ge andningssvårigheter och kramper."],
    ["koffein", "Kaffe, te och energidryck", "kaffe te koffein energidryck espresso kaffesump cola", "a", "a", "Koffein verkar på samma sätt som chokladens teobromin och kan ge hjärtrusning och kramper."],
    ["deg", "Jäsdeg", "deg jäsdeg bulldeg pizzadeg jäst bröddeg", "a", "a", "Fortsätter att jäsa i magen. Det ger gaser och bildar alkohol, och kan i värsta fall leda till magomvridning."],
    ["macadamia", "Macadamianötter och bittermandel", "macadamia macadamianöt macadamianötter bittermandel", "a", "a", "Små mängder räcker för en allvarlig förgiftning."],
    ["svamp", "Vild svamp", "svamp flugsvamp kantarell kantareller karljohan", "a", "a", "Svamp som är giftig för oss är också giftig för husdjur. Ta med en bit eller en bild av svampen."],
    ["medicin", "Medicin för människor", "medicin alvedon ipren paracetamol ibuprofen treo tablett värktablett värktabletter penicillin", "a", "a", "Vanliga värktabletter kan vara livsfarliga. Ge bara läkemedel som veterinären har ordinerat."],
    ["snus", "Snus och nikotin", "snus nikotin cigarett tobak fimp vape", "a", "a", "Nikotin är giftigt, och en del snus innehåller dessutom xylitol."],
    ["liljor", "Liljor", "lilja liljor bukett snittblommor blommor blomma", "a", "a", "Flera liljor är giftiga. Ring veterinären om någon del av växten är uppäten.", "Äkta liljor kan ge akut njursvikt hos katter. Även pollen och vattnet i vasen är farligt. Ha dem inte hemma."],
    ["julvaxter", "Tulpaner, julstjärna och andra växter", "tulpan tulpaner påsklilja hyacint julstjärna amaryllis mistel julros idegran murgröna krukväxt växt", "a", "a", "Många växter är giftiga, och hos lökväxter sitter mest gift i själva löken. Ta med namnet eller en bild på växten."],
    ["alger", "Vatten med blågröna alger", "alger algblomning blågröna sjövatten badvatten", "a", "a", "Kan vara mycket giftigt och verka inom minuter. Låt inte husdjuret bada eller dricka vid algblomning."],
    ["kastanj", "Ekollon och kastanjer", "ekollon kastanj kastanjer", "a", "a", "Kan fastna i tarmen och innehåller ämnen som är giftiga för husdjur."],
    ["ben", "Kokta ben och revben", "ben revben kycklingben kotlettben fläskben grillben skinkben", "n", "n", "Benen splittras och kan skada tarmen eller orsaka stopp. Har det redan hänt: ring veterinären och fråga."],
    ["skinka", "Julskinka, bacon och annat fett", "skinka julskinka bacon fläsk fett svål grillat prinskorv", "n", "n", "Mycket fett kan ge inflammation i bukspottkörteln, och skinka är dessutom salt."],
    ["kottbullar", "Köttbullar och färdigmat", "köttbullar köttbulle pannbiff hamburgare kebab pizza lasagne sås gryta färdigmat falafel hummus", "n", "n", "Innehåller nästan alltid lök, salt och kryddor. Läs på förpackningen: är det lök i, ring veterinären.", null, "nöt"],
    ["avokado", "Avokado", "avokado guacamole", "n", "n", "Farligast för fåglar och hästar. Hos hund och katt kan fettet ge ont i magen och kärnan fastna i tarmen."],
    ["notter", "Nötter", "nötter nöt valnöt valnötter cashew hasselnöt pistage jordnöt jordnötter pekannöt paranöt mandel mandlar", "n", "n", "Mycket fett, och hårda skal kan fastna i tarmen. Macadamia och bittermandel är direkt giftiga."],
    ["chips", "Chips och salta snacks", "chips snacks salt ostbågar saltpinnar popcorn", "n", "n", "För mycket salt ger törst och kräkningar, och i stora mängder kramper. Smaksatta sorter innehåller ofta lök."],
    ["godis", "Godis, glass och kakor", "godis glass kaka kakor bulle kanelbulle tårta pepparkaka pepparkakor socker lakrits", "n", "n", "Socker och fett gör ingen nytta. Kontrollera alltid om det finns choklad, russin eller xylitol i."],
    ["ramat", "Rått kött och råa ägg", "rått råa rå köttfärs färs tartar råbiff färskfoder sushi", "n", "n", "Kan innehålla salmonella och andra bakterier som även du kan bli sjuk av. Vill du ge färskfoder, planera det med veterinären."],
    ["karnor", "Körsbär, plommon och persika", "körsbär plommon persika nektarin aprikos kärna kärnor fruktkärna", "n", "n", "Kärnorna kan fastna i tarmen och är skadliga om de tuggas sönder."],
    ["mjolk", "Mjölk och grädde", "mjölk grädde fil filmjölk gräddfil laktos", "l", "l", "Många får lös mage av laktosen. Vatten är alltid bättre.", "Många vuxna katter får lös mage av laktosen. Vatten är alltid bättre."],
    ["ost", "Ost", "ost keso cheddar halloumi", "l", "l", "En liten bit går bra för de flesta, men osten är fet och salt. Undvik ost med lök, vitlök eller mögel."],
    ["yoghurt", "Naturell yoghurt", "yoghurt kvarg turkisk", "l", "l", "En sked naturell går bra om magen tål det. Aldrig lättprodukter med sötningsmedel."],
    ["leverpastej", "Leverpastej", "leverpastej lever pastej", "l", "l", "En klick fungerar när en tablett ska slinka ner. Kontrollera att det inte är lök i."],
    ["korv", "Korv", "korv falukorv grillkorv varmkorv wienerkorv medwurst salami", "l", "n", "Några små bitar som belöning går bra ibland. Korv är salt och fet, och en del sorter innehåller lök.", "För salt och fet för en katt."],
    ["jordnotssmor", "Jordnötssmör", "jordnötssmör peanut", "l", "n", "En liten klick naturell går bra. Läs alltid på burken: vissa märken innehåller xylitol, som är giftigt.", "Fett och svårt att svälja. Hoppa över det."],
    ["brod", "Bröd", "bröd rostat knäckebröd limpa macka smörgås pasta", "l", "n", "En liten bit vanligt bröd eller kokt pasta är inte farligt. Inte bröd med russin, nötter eller lök.", "Ger ingen näring en katt behöver.", "spannmål"],
    ["potatis", "Kokt potatis", "potatis potatismos pommes frites", "l", "n", "Bara kokt, utan salt och smör. Rå och grön potatis innehåller solanin och ska inte ätas.", "Ger ingen näring en katt behöver. Rå och grön potatis är skadlig."],
    ["tomat", "Mogen tomat", "tomat tomater ketchup", "l", "l", "Moget fruktkött är inte farligt. Omogna tomater, blad och stjälkar innehåller solanin.", KATTGRONT + " Blad och omogna tomater är skadliga."],
    ["citrus", "Apelsin och clementin", "apelsin clementin mandarin citron lime grapefrukt citrus", "l", "n", "En klyfta gör sällan skada men kan ge ont i magen. Inte skal, blad eller kärnor.", "Citrus irriterar magen, och de flesta katter skyr doften."],
    ["tonfisk", "Tonfisk på burk", "tonfisk", "l", "l", "I vatten, inte i olja eller saltlake, och bara ibland.", "I vatten och bara ibland. Det ersätter inte kattens vanliga mat.", "fisk"],
    ["kattmat", "Kattmat", "kattmat kattfoder", "l", "j", "Inte farligt, men för fett och energirikt för att ges varje dag.", "Precis vad katten ska ha."],
    ["hundmat", "Hundmat", "hundmat hundfoder", "j", "n", "Precis vad hunden ska ha.", "En tugga är inte farlig, men hundmat saknar taurin i den mängd en katt behöver."],
    ["banan", "Banan", "banan", "l", "l", "Några skivor går bra. Banan innehåller mycket socker, så håll det till ibland.", KATTGRONT],
    ["applen", "Äpple och päron", "äpple äpplen päron äppelmos", "j", "l", "Bra som knaprigt godis. Ta bort kärnhuset först.", KATTGRONT],
    ["bar", "Blåbär, jordgubbar och hallon", "blåbär jordgubbe jordgubbar hallon bär lingon", "j", "l", "Några bär är ett bra och kalorisnålt godis.", KATTGRONT],
    ["melon", "Vattenmelon", "melon vattenmelon", "j", "l", "Svalkande på sommaren. Ta bort kärnor och skal.", KATTGRONT],
    ["morot", "Morot", "morot morötter", "j", "l", "Ett av de bästa grönsaksgodisen. Skär i bitar som inte kan fastna i halsen.", KATTGRONT],
    ["gurka", "Gurka", "gurka", "j", "l", "Nästan bara vatten, så den passar när hunden ska gå ner i vikt. Inte inlagd gurka.", KATTGRONT],
    ["bonor", "Haricots verts och ärtor", "bönor haricots ärtor ärter ärta sockerärtor", "j", "l", "Kokta och osaltade. Inte bönor i sås.", KATTGRONT],
    ["broccoli", "Broccoli", "broccoli blomkål", "l", "l", "Små mängder, helst kokt. Mycket broccoli kan ge ont i magen.", KATTGRONT],
    ["pumpa", "Pumpa och sötpotatis", "pumpa sötpotatis squash zucchini", "j", "l", "Kokt och utan kryddor.", KATTGRONT],
    ["kyckling", "Kokt kyckling", "kyckling höna kalkon", "j", "j", "Kokt, utan ben, skinn och kryddor.", null, "kyckling"],
    ["kott", "Kokt nötkött", "nötkött oxfilé biff kött kalv vilt älg", "j", "j", "Genomstekt eller kokt, utan salt, kryddor och lök.", null, "nöt"],
    ["fisk", "Kokt fisk", "fisk lax torsk sej räkor räka", "j", "j", "Kokt, utan ben och kryddor.", null, "fisk"],
    ["agg", "Kokt ägg", "ägg äggröra omelett", "j", "j", "Ett kokt ägg ibland är bra protein. Inte rått."],
    ["ris", "Kokt ris", "ris risgryn havregryn havregrynsgröt gröt", "j", "l", "Milt för magen. Koka utan salt.", "Inte farligt, men ger ingen näring en katt behöver.", "spannmål"]
  ];
  var NIV = {
    a: ["Ring veterinären", "Farligt", '<path d="M12 8v5M12 16.6v.1M10.3 4.4 2.9 17.2A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.8L13.7 4.4a2 2 0 0 0-3.4 0z"/>'],
    n: ["Ge inte", "Ge inte", '<path d="M7 7l10 10M17 7 7 17"/>'],
    l: ["Lite går bra", "Lite går bra", '<path d="M6 12h12"/>'],
    j: ["Ja, det går bra", "Går bra", '<path d="m5 12.5 4.6 4.6L19 7.6"/>']
  }, ORD = { a: 0, n: 1, l: 2, j: 3 };
  var POP = ["Choklad", "Vindruvor", "Lök", "Banan", "Ägg", "Ost", "Räkor", "Jordnötssmör"];
  var mk = { q: "", id: "", sp: "" };
  function ico(n) { return '<svg class="mk-i" viewBox="0 0 24 24" aria-hidden="true">' + NIV[n][2] + "</svg>"; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFC").replace(/[^a-zåäöéü\s-]/g, " ").replace(/\s+/g, " ").trim(); }
  function nara(a, b) { /* högst ett stavfel */
    if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, f = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++f > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return f + (a.length - i) + (b.length - j) <= 1;
  }
  var FYLL = /^(får|kan|min|mitt|hund|hunden|hundar|katt|katten|katter|valp|valpen|äta|äter|ätit|ät|åt|en|ett|och|med|på|i|av|är|det|farligt|giftigt|giftig|för|lite|litet|bit|the|har|ge|jag|som|om|tål|dricka|dricker|druckit|ha|den|han|hon|hen|kattunge|kattungen)$/;
  function traff(x, ord, hela) {
    var bra = 0;
    x[2].split(" ").forEach(function (k) {
      if (k === ord) bra = Math.max(bra, 5);
      else if (!hela && ord.length > 1 && k.indexOf(ord) === 0) bra = Math.max(bra, 4);
      else if (k.length > 3 && ord.indexOf(k) === 0 && ord.length - k.length <= 3) bra = Math.max(bra, 4);
      else if (k.length > 2 && ORD[x[3]] === 0 && ord.length > k.length && ord.indexOf(k) >= 0 && (k.length > 4 || /lök$/.test(ord))) bra = Math.max(bra, 3);
      else if (ord.length > 4 && k.length > 4 && nara(ord, k)) bra = Math.max(bra, 2);
    });
    return bra;
  }
  /* Alla livsmedel som nämns i frågan, det farligaste först. */
  function sok(q, sp, hela) {
    var ut = [], pg = {}, i = sp === "katt" ? 4 : 3;
    norm(q).split(/[\s-]+/).filter(function (o) { return o && !FYLL.test(o); }).forEach(function (o) {
      var l = L.map(function (x) { return [x, traff(x, o, hela)]; }).filter(function (r) { return r[1]; }), topp = Math.max.apply(0, l.map(function (r) { return r[1]; }).concat(0));
      l.forEach(function (r) { pg[r[0][0]] = Math.max(pg[r[0][0]] || 0, r[1]); if ((topp < 5 || r[1] === 5 || ORD[r[0][i]] === 0) && ut.indexOf(r[0]) < 0) ut.push(r[0]); });
    });
    return ut.sort(function (a, b) { return ORD[a[i]] - ORD[b[i]] || pg[b[0]] - pg[a[0]]; });
  }
  function art(x, sp) { return x[sp === "katt" ? 4 : 3]; }
  function txt(x, sp) { return sp === "katt" && x[6] ? x[6] : x[5]; }
  function djur() { var c = T.cur(); if (mk.act !== c.id) { mk.act = c.id; mk.sp = ""; } return mk.sp && mk.sp !== c.species ? T.petFor(mk.sp) : c; }
  function allergi(x, c) { return x[7] && (c.allergy || []).indexOf(x[7]) >= 0; }
  function akut(c, x) {
    var k = c.care || {}, tel = !c.ex && k.vetTel ? String(k.vetTel).replace(/[^\d+]/g, "") : "";
    return '<div class="mk-akut"><b>Gör så här nu</b><ol><li>Ring veterinären eller närmaste djursjukhus. Vänta inte på symtom.</li><li>Berätta vad ' + esc(c.name) + " har ätit, hur mycket och när." + (c.ex ? "" : " Säg att " + esc(c.name) + " väger <b>" + String(c.weight).replace(".", ",") + " kg</b>.") + '</li><li>Försök inte framkalla kräkning hemma. Det kan göra skadan värre.</li></ol><div class="acts">' +
      (tel ? '<a class="btn pri" href="tel:' + esc(tel) + '">Ring ' + esc(k.vet || "veterinären") + "</a>" : c.ex ? "" : '<a class="btn ghost" href="#omsorg">Spara veterinärens nummer</a>') + "</div></div>";
  }
  function kort(x, c) {
    var sp = c.species, n = art(x, sp), al = allergi(x, c) && n !== "a", nn = al && ORD[n] > 1 ? "n" : n;
    return '<article class="mk-kort mk-' + nn + '"><header>' + ico(nn) + "<div><small>" + esc(x[1]) + "</small><h2>" + (al && nn !== n ? "Inte till " + esc(c.name) : NIV[nn][0]) + "</h2></div></header>" +
      (al ? '<p class="mk-al"><b>' + esc(c.name) + " tål inte " + esc(x[7]) + "</b> enligt Djurpasset.</p>" : "") + "<p>" + esc(txt(x, sp)) + "</p>" + (nn === "a" ? akut(c, x) : nn === "l" || nn === "j" ? '<p class="note">Allt extra ska rymmas i dagsmängden, högst en tiondel. <a href="#omsorg/vikt">Räkna ut dagsmängden</a></p>' : "") + "</article>";
  }
  function svar() {
    var c = djur(), sp = c.species, q = mk.q.trim(), l = mk.id ? L.filter(function (x) { return x[0] === mk.id; }) : q.length > 1 ? sok(q, sp) : [];
    if (l.length) return kort(l[0], c) + (l.length > 1 ? '<div class="mk-mer"><span class="note">Fler träffar</span>' + l.slice(1, 7).map(function (x) { return rad(x, sp); }).join("") + "</div>" : "");
    if (q.length > 1) return '<article class="mk-kort mk-0"><h2>”' + esc(q) + '” finns inte i listan.</h2><p>Ge det inte förrän du vet. Har ' + esc(c.name) + ' redan ätit det och mår dåligt ringer du veterinären direkt.</p><div class="acts"><button class="btn pri" data-act="mkNosa">Fråga Nosa</button></div></article>';
    return "";
  }
  function rad(x, sp) { var n = art(x, sp); return '<button type="button" class="mk-r mk-' + n + '" data-act="mkVal" data-id="' + x[0] + '">' + ico(n) + "<span>" + esc(x[1]) + "</span></button>"; }
  function listor(sp) {
    return ["a", "n", "l", "j"].map(function (n) {
      var l = L.filter(function (x) { return art(x, sp) === n; });
      return '<section class="mk-g mk-' + n + '"><h3>' + ico(n) + NIV[n][1] + " <small>" + l.length + "</small></h3><div>" + l.map(function (x) { return '<button type="button" data-act="mkVal" data-id="' + x[0] + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></section>";
    }).join("");
  }
  var KALLOR = [["SLU Universitetsdjursjukhuset", "https://www.slu.se/universitetsdjursjukhuset/om-oss/faror-runt-jul-och-andra-hogtider/"], ["AniCura, hund", "https://www.anicura.se/for-djuragare/hund/fakta-och-rad/farligt-for-hunden-att-ata/"], ["AniCura, katt", "https://www.anicura.se/for-djuragare/katt/fakta-och-rad/farligt-for-katter-att-ata/"], ["ASPCA", "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets"], ["American Kennel Club", "https://www.akc.org/expert-advice/nutrition/fruits-vegetables-dogs-can-and-cant-eat/"]];
  V.matkollen = function () {
    var c = djur(), sp = c.species;
    return '<div class="wrap mk"><header class="page-head"><span class="eyebrow">Matkollen</span><h1>Får ' + esc(c.name) + " äta det?</h1><p class=\"lead\">Skriv vad det gäller, så får du svar direkt. Fungerar även utan internet i appen.</p></header>" +
      '<div class="mk-s"><label class="mk-q" for="mkQ"><span class="sr">Mat, växt eller annat</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="mkQ" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Till exempel banan, ost eller lilja" data-on="mkQ" value="' + esc(mk.q) + '"></label>' +
      '<div class="seg mk-sp" role="group" aria-label="Djurslag">' + ["hund", "katt"].map(function (s) { return '<button type="button" data-act="mkSp" data-v="' + s + '" aria-pressed="' + (s === sp) + '">' + (s === "hund" ? "Hund" : "Katt") + "</button>"; }).join("") + "</div></div>" +
      '<div class="chips mk-pop">' + POP.map(function (p) { return '<button type="button" class="chip" data-act="mkPop" data-v="' + p + '">' + p + "</button>"; }).join("") + "</div>" +
      '<div id="mkSvar" aria-live="polite">' + svar() + '</div><h2 class="sr">Livsmedel och växter</h2><div class="mk-lista" id="mkLista">' + listor(sp) + "</div>" +
      '<p class="note mk-k">Matkollen är en vägledning och ersätter inte veterinären. Ditt husdjur kan vara känsligare än andra. Fakta från ' + KALLOR.map(function (k) { return '<a href="' + k[1] + '" target="_blank" rel="noopener">' + k[0] + "</a>"; }).join(", ") + ".</p></div>";
  };
  function rita(ner) { var b = $("#mkSvar"); if (!b) return; b.innerHTML = svar(); if (ner && b.firstChild) { var y = b.getBoundingClientRect().top; if (y < 90 || y > innerHeight * .55) scrollTo({ top: scrollY + y - 110, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }
  ON.mkQ = function (el) { mk.q = el.value; mk.id = ""; rita(); };
  ACT.mkPop = function (el) { mk.q = el.dataset.v; mk.id = ""; $("#mkQ").value = mk.q; rita(1); };
  ACT.mkVal = function (el) { var x = L.filter(function (y) { return y[0] === el.dataset.id; })[0]; if (!x) return; mk.id = x[0]; mk.q = x[1]; $("#mkQ").value = x[1]; rita(1); };
  ACT.mkSp = function (el) { mk.sp = el.dataset.v; T.render(); };
  ACT.mkNosa = function () { var q = "Får " + (djur().species === "katt" ? "katter" : "hundar") + " äta " + mk.q.trim() + "?"; if (T.nosaAsk) T.nosaAsk(q); else T.go("nosa"); };

  /* Till Nosa: svaret på "får hunden äta X?" ur samma lista. */
  T.matkoll = function (q, sp) {
    var l = sok(q, sp, true); if (!l.length) return null;
    var x = l[0], n = art(x, sp), c = T.petFor(sp), vem = sp === "katt" ? "katter" : "hundar", al = allergi(x, c);
    return { a: n === "a", t: x[1] + " till " + vem + ": " + { a: "Nej, det är farligt.", n: "Nej, ge inte det.", l: "Ja, lite går bra.", j: "Ja, det går bra." }[n] + " " + txt(x, sp) + (al ? " " + c.name + " tål inte " + x[7] + " enligt Djurpasset." : "") + (n === "a" ? " Har det redan hänt: ring veterinären eller djursjukhuset direkt, vänta inte på symtom." : "") };
  };
  T.matkollKort = function () { return '<a class="mk-kn" href="#matkollen"><span class="mk-kn-i" aria-hidden="true">' + ico("j") + ico("a") + "</span><span><b>Får " + esc(T.cur().name) + " äta det?</b><small>Sök bland " + L.length + " livsmedel och växter i Matkollen.</small></span></a>"; };
  T.matkollL = L;
})();
