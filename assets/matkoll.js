/* Tufsa – Matkollen och Promenadkollen (längre ner).
   Matkollen: får husdjuret äta det här?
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
  V.matkollen = function (arg) {
    var c = djur(), sp = c.species, inn = arg === "innehall", seg = '<div class="seg mk-sp" role="group" aria-label="Djurslag">' + ["hund", "katt"].map(function (s) { return '<button type="button" data-act="mkSp" data-v="' + s + '" aria-pressed="' + (s === sp) + '">' + (s === "hund" ? "Hund" : "Katt") + "</button>"; }).join("") + "</div>",
      flik = '<nav class="mk-flik" aria-label="Matkollen">' + [["matkollen", "En sak"], ["matkollen/innehall", "Hela innehållet"]].map(function (x, i) { return '<a href="#' + x[0] + '"' + (!!i === inn ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join("") + "</nav>";
    if (inn) return '<div class="wrap mk"><header class="page-head"><span class="eyebrow">Matkollen</span><h1>Passar maten ' + esc(c.name) + '?</h1><p class="lead">Klistra in innehållet från påsen eller burken. Vi letar efter det som ' + esc(c.name) + " inte tål och efter det som är farligt.</p></header>" + '<div class="mk-rad">' + flik + seg + "</div>" + inVy(c) + '<p class="note mk-k">Innehållskollen läser bara det som står i listan. Den är en vägledning och ersätter inte veterinären.</p></div>';
    return '<div class="wrap mk"><header class="page-head"><span class="eyebrow">Matkollen</span><h1>Får ' + esc(c.name) + " äta det?</h1><p class=\"lead\">Skriv vad det gäller, så får du svar direkt. Fungerar även utan internet i appen.</p></header>" +
      '<div class="mk-rad">' + flik + seg + '</div><div class="mk-s"><label class="mk-q" for="mkQ"><span class="sr">Mat, växt eller annat</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="mkQ" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Till exempel banan eller lilja" data-on="mkQ" value="' + esc(mk.q) + '"></label></div>' +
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
  T.matkollKort = function () { return '<a class="mk-kn" href="#matkollen"><span class="mk-kn-i" aria-hidden="true">' + ico("j") + ico("a") + "</span><span><b>Får " + esc(T.cur().name) + " äta det?</b><small>Sök bland " + L.length + ' livsmedel och växter i Matkollen.</small></span></a><a class="mk-kn mk-kn2" href="#matkollen/innehall"><span class="mk-kn-i" aria-hidden="true"><svg class="mk-i" viewBox="0 0 24 24"><path d="M7 4h10v16H7zM10 8.5h4M10 12h4M10 15.5h2.5"/></svg></span><span><b>Passar maten ' + esc(T.cur().name) + "?</b><small>Klistra in innehållet från foderpåsen, så markeras det som inte passar.</small></span></a>"; };
  T.matkollL = L;

  /* ---------- Innehållskollen: en hel innehållsförteckning mot Djurpasset ----------
     [id, sort, nivå, hund, katt, uttryck, text]. sort: fara = ge inte, tal = det husdjuret inte tål, dolt = kan innehålla det, obs = bra att veta.
     Uttrycken prövas på en ingrediens i taget, så att "jordnöt" inte blir nöt och "spannmålsfri" inte blir spannmål. */
  var FARA = [
    ["xylitol", /xylitol|björksocker|birkesukker|\be ?967\b/, "sänker blodsockret snabbt och är livsfarligt för hundar även i små mängder."],
    ["lok", /lök(?!s?fri)|\blök|løk|\bløg|hvidløg|onion|garlic|\bleek\b|chives/, "skadar de röda blodkropparna. Pulver är starkare än färsk lök."],
    ["druvor", /russin|vindruv|druvextrakt|druvkärn|korint|raisin|\bgrape|rosin/, "kan ge njurskador, och ingen säker mängd är känd."],
    ["choklad", /choklad|kakao|cocoa|chocolate|sjokolade/, "innehåller teobromin, som påverkar hjärtat."],
    ["koffein", /koffein|kaffe|guarana|caffeine|coffee/, "verkar på hjärtat på samma sätt som choklad."],
    ["macadamia", /macadamia|bittermandel/, "är giftigt redan i små mängder."],
    ["alkohol", /\balkohol|\betanol|\bethanol|\bjäsdeg/, "ska inte finnas i mat till husdjur."]
  ];
  var KATTFARA = [["propylenglykol", /propylenglykol|propylene ?glycol|\be ?1520\b/, "skadar kattens röda blodkroppar."]];
  var OBS = [
    [/\bsocker|\bsirap|karamell|glukos|\bsukker|\bsugar|syrup|sackaros|dextros/, "Socker gör ingen nytta och sliter på tänderna."],
    [/(?:hassel|val|pecan|cashew|pistage)nöt|\bnötter|peanut|jordnöt|mandel/, "Nötter är feta. Kontrollera att de är osaltade och aldrig macadamia."],
    [/avokado|avocado/, "Avokado är omdiskuterat. Fråga veterinären om husdjuret har känslig mage."]
  ];
  /* vad varje allergi heter på påsen, och samlingsnamn som kan dölja den */
  var TAL = {
    "kyckling": [/kyckling|\bhöns|\bhöna|\btupp|fjäderfä|fjærkre|kylling|chicken|poultry|broiler/, /kalkon|\banka|\bfågel|animalisk|\bkött och|köttmjöl|\bbuljong|turkey|\bduck\b|meat and animal|hydrolyserat (?:animal|protein|lever)/],
    "nöt": [/\bnöt(?:kött|kreatur|talg|lever|lung|hjärt|fett|protein|buljong|mage|våm|skinn|hud|ben|färs|njur|köttmjöl|)(?![a-zåäö]*ter)|\box(?:e|en|kött|filé|hud|svans|lever|märg)?(?![a-zåäöé])|\bkalv|\bbiff|\btalg|\bbeef|bovin|\bveal|\bokse|storfe|\brind/, /animalisk|\bkött och|köttmjöl|gelatin|\bbuljong|\bmjölk|vassle|\bost\b|ostpulver|kasein|meat and animal|\bmilk|\bwhey/],
    "fisk": [/fisk|\blax|torsk|\bsej\b|sill\b|\bsill|strömming|makrill|ansjovis|öring|sardin|vitling|\bfish|salmon|\btuna|herring|\blaks|\bcod\b/, /animalisk|omega.?3|marin|\bkrill|räk|skaldjur|\balgolja/],
    "spannmål": [/spannmål|\bvete|vete(?:mjöl|kli|gluten|stärkelse|)\b|\bkorn(?!blom)|(?:hel|full)korn|\bråg|\bhavre|\bmajs|\bris(?:gryn|mjöl|protein|kli|stärkelse|)\b|(?:bryggeri?|bruten|bryggar)ris\b|\bspelt|\bdinkel|\bhirs|\bdurra|sorghum|\bmalt|\bwheat|\bbarley|\boats?\b|\brye\b|\bcorn\b|\bmaize|\brice\b|\bcereal|\bhvede|\bhvete|\bbyg\b|\bbygg/, /\bstärkelse|\bmjöl\b|vegetabilisk|\bbageri|\bgluten|växtprotein/]
  };
  function delar(s) { return String(s || "").replace(/\s+/g, " ").split(/([,;•·\n()[\]]|\.(?=\s|$)|:\s)/); }
  function utan(d) { return /fri(?:tt|a)?\s*$|\bfri(?:tt)? från|\butan\b|\bno\b|\bfree\b|\binga?\b/.test(d); }
  function innehall(s, c) {
    var ut = { d: [], fara: [], tal: [], dolt: [], obs: [], n: 0, forst: "" }, al = (c.allergy || []).filter(function (a) { return TAL[a]; }), sett = {};
    function lagg(l, o) { var k = l + o.t + (o.a || o.id || ""); if (!sett[k]) { sett[k] = 1; ut[l].push(o); } }
    delar(s).forEach(function (d) {
      if (!d) return; var t = d.toLowerCase().normalize("NFC"), ren = d.trim().replace(/\s*\d+([.,]\d+)?\s*%/, "").replace(/^[-–*\s]+|[-–*\s]+$/g, ""), k = "";
      if (!/[a-zåäöéæø]{2}/.test(t)) { ut.d.push([d, ""]); return; }
      if (!/^(innehåll|ingredienser|ingredients|sammansättning|composition|innehållsförteckning)\s*$/.test(t.trim())) { ut.n++; if (!ut.forst && !utan(t)) ut.forst = ren; }
      if (!utan(t)) {
        FARA.concat(c.species === "katt" ? KATTFARA : []).forEach(function (f) { if (f[1].test(t)) { k = "a"; lagg("fara", { t: ren, id: f[0], x: f[2] }); } });
        al.forEach(function (a) { if (TAL[a][0].test(t)) { k = k || "t"; lagg("tal", { t: ren, a: a }); } });
        if (!k) al.forEach(function (a) { if (TAL[a][1].test(t)) { k = "d"; lagg("dolt", { t: ren, a: a }); } });
        if (!k) OBS.forEach(function (o) { if (o[0].test(t)) { k = "o"; lagg("obs", { t: ren, x: o[1] }); } });
      }
      ut.d.push([d, k]);
    });
    ut.niva = ut.fara.length ? "a" : ut.tal.length ? "n" : ut.dolt.length ? "l" : ut.n > 1 ? "j" : ""; return ut;
  }
  T.innehall = innehall;
  var EXEMPEL = { hund: "Färsk kyckling 26 %, ris, majs, kycklingfett, kött och animaliska biprodukter, betmassa, laxolja 1 %, mineraler, vitlökspulver", katt: "Lax 30 %, animaliskt protein, majsgluten, kycklingfett, ärtor, betmassa, jäst, mineraler, taurin" };
  function stor(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function uppr(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " och " + l[l.length - 1]; }
  function rubrik(r, c) {
    var n = c.name; if (r.niva === "a") return "Ge inte det här till " + n + ".";
    if (r.niva === "n") return n + " tål inte det här.";
    if (r.niva === "l") return "Fråga tillverkaren först.";
    return "Inget att varna för.";
  }
  function inSvar() {
    var c = djur(), s = (mk.inn || "").trim(), al = (c.allergy || []).filter(function (a) { return TAL[a]; }); if (s.length < 3) return "";
    var r = innehall(s, c), rad2 = [], unik = function (l) { return l.map(function (o) { return "<b>" + esc(o.t) + "</b>"; }).map(function (x, i) { return i ? x : "<b>" + stor(x.slice(3)); }); };
    if (!r.niva) return '<p class="note">Fyll på med fler ingredienser, åtskilda med komma.</p>';
    r.fara.forEach(function (o) { rad2.push(["a", "<b>" + esc(stor(o.t)) + "</b> " + esc(o.x)]); });
    al.forEach(function (a) {
      var t = r.tal.filter(function (o) { return o.a === a; }), d = r.dolt.filter(function (o) { return o.a === a; });
      if (t.length) rad2.push(["n", uppr(unik(t)) + " innehåller " + esc(a) + ", som " + esc(c.name) + " inte tål enligt Djurpasset."]);
      if (d.length) rad2.push(["l", uppr(unik(d)) + " kan innehålla " + esc(a) + (t.length ? " också." : ". Det är ett samlingsnamn, så tillverkaren måste svara.")]);
    });
    r.obs.forEach(function (o) { rad2.push(["l", "<b>" + esc(stor(o.t)) + "</b>: " + esc(o.x)]); });
    if (r.niva === "j") rad2.push(["j", al.length ? "Inget i listan innehåller " + esc(al.join(" eller ")) + ", och vi hittar inget giftigt." : "Vi hittar inget giftigt i listan."]);
    return '<article class="mk-kort mk-' + r.niva + '"><header>' + ico(r.niva) + "<div><small>" + r.n + (r.n === 1 ? " ingrediens" : " ingredienser") + " kontrollerade</small><h2>" + esc(rubrik(r, c)) + '</h2></div></header><ul class="in-rad">' + rad2.map(function (x) { return '<li class="mk-' + x[0] + '">' + ico(x[0]) + "<span>" + x[1] + "</span></li>"; }).join("") + "</ul>" +
      '<p class="in-text">' + r.d.map(function (d) { var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(d[0]); return d[1] ? m[1] + '<mark class="in-' + d[1] + '">' + esc(m[2]) + "</mark>" + m[3] : esc(d[0]); }).join("") + "</p>" +
      (r.niva === "a" ? '<p>Har ' + esc(c.name) + " redan ätit det? Ring veterinären och ha påsen framme.</p>" : "") +
      (r.forst && r.n > 2 ? '<p class="note">Ingredienserna står i viktordning. Här finns det mest av <b>' + esc(r.forst.toLowerCase()) + "</b>. Vid konstaterad foderallergi följer du veterinärens råd.</p>" : "") + "</article>";
  }
  function inVy(c) {
    var al = (c.allergy || []).filter(function (a) { return TAL[a]; });
    return '<div class="in-vy"><section class="panel stack in-form"><label class="f" for="inT">Innehållsförteckningen<textarea class="field" id="inT" rows="6" maxlength="3000" spellcheck="false" data-on="inT" placeholder="Till exempel: ' + esc(EXEMPEL[c.species]) + '">' + esc(mk.inn || "") + '</textarea></label><div class="acts"><button type="button" class="btn ghost sm" data-act="inEx">Visa ett exempel</button>' + (mk.inn ? '<button type="button" class="linkbtn" data-act="inTom">Töm rutan</button>' : "") + "</div>" +
      '<p class="note">Skriv av påsen eller kopiera texten från butikens sida. Med kamerans textläsning på telefonen kan du kopiera den direkt från påsen.</p>' +
      '<p class="in-al">' + (al.length ? "Vi letar efter <b>" + esc(uppr(al)) + "</b>, som " + esc(c.name) + " inte tål, och efter det som är giftigt." : esc(c.name) + " har inga allergier i Djurpasset, så vi letar efter det som är giftigt.") + ' <a href="#djurpasset">' + (c.ex ? "Skapa ett Djurpass" : "Ändra i Djurpasset") + "</a></p></section>" + '<div id="inSvar" aria-live="polite">' + inSvar() + "</div></div>";
  }
  ON.inT = function (el) { mk.inn = el.value; clearTimeout(mk.ti); mk.ti = setTimeout(function () { var b = $("#inSvar"); if (b) b.innerHTML = inSvar(); }, 250); };
  function inNy(s) { mk.inn = s; T.render(); var b = $("#inSvar"); if (s && b && b.getBoundingClientRect().top > innerHeight * .6) scrollTo({ top: scrollY + b.getBoundingClientRect().top - 110, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  ACT.inEx = function () { inNy(EXEMPEL[djur().species]); };
  ACT.inTom = function () { var g = mk.inn; inNy(""); $("#inT").focus(); T.toast("Rutan är tömd", function () { inNy(g); }); };
  /* Till Nosa: en inklistrad innehållsförteckning */
  T.innehallNosa = function (q, sp) {
    if ((q.match(/[,;]/g) || []).length < 4) return null; var c = T.petFor(sp), r = innehall(q, c); if (r.n < 5) return null;
    mk.inn = q; var l = r.fara.map(function (o) { return o.t + " " + o.x; });
    (c.allergy || []).forEach(function (a) { var t = r.tal.filter(function (o) { return o.a === a; }).map(function (o) { return o.t.toLowerCase(); }), d = r.dolt.filter(function (o) { return o.a === a; }).map(function (o) { return o.t.toLowerCase(); }); if (t.length) l.push(uppr(t) + " innehåller " + a + ", som " + c.name + " inte tål."); if (d.length) l.push(uppr(d) + " kan innehålla " + a + "."); });
    return { a: r.niva === "a", t: rubrik(r, c) + " " + (l.length ? l.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(" ") : "Jag hittar inget giftigt" + ((c.allergy || []).length ? " och inget som " + c.name + " inte tål" : "") + " i listan.") };
  };
})();

/* ---------- Promenadkollen: dagens väder möter Djurpasset ----------
   Väder: SMHI:s öppna prognos (CC BY 4.0), hämtas bara för en ort som kunden själv har valt. Utan nät går vädret att ställa in för hand.
   Gränserna: känsliga hundar kan frysa från 7 grader, små, unga, gamla och tunnpälsade är i riskzonen vid noll och alla hundar vid 7 minus
   (PetMD, Chewy). Värme: 27 grader för trubbnosar, 29 och 32 för övriga (AKC). Se KALLA. Råden är vägledande, vid tvekan väljs det försiktigare. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, esc = T.esc, ACT = T.ACT, ON = T.ON, V = T.V, AFTER = T.AFTER, A = T.A, TZ = "Europe/Stockholm", SK = "tufsa-vader";
  var ORT = "Stockholm 59.33 18.07|Göteborg 57.71 11.97|Malmö 55.60 13.00|Uppsala 59.86 17.64|Linköping 58.41 15.62|Örebro 59.27 15.21|Västerås 59.61 16.54|Helsingborg 56.05 12.69|Norrköping 58.59 16.19|Jönköping 57.78 14.16|Umeå 63.83 20.26|Lund 55.70 13.19|Borås 57.72 12.94|Eskilstuna 59.37 16.51|Gävle 60.67 17.14|Södertälje 59.20 17.63|Halmstad 56.67 12.86|Sundsvall 62.39 17.31|Växjö 56.88 14.81|Karlstad 59.38 13.50|Kristianstad 56.03 14.16|Trollhättan 58.28 12.29|Luleå 65.58 22.15|Östersund 63.18 14.64|Kalmar 56.66 16.36|Falun 60.61 15.63|Borlänge 60.48 15.44|Skövde 58.39 13.85|Karlskrona 56.16 15.59|Nyköping 58.75 17.01|Visby 57.64 18.30|Kiruna 67.86 20.23|Skellefteå 64.75 20.95|Varberg 57.11 12.25|Uddevalla 58.35 11.94|Örnsköldsvik 63.29 18.72|Norrtälje 59.76 18.70|Mora 61.01 14.54|Hudiksvall 61.73 17.11|Ystad 55.43 13.82|Västervik 57.76 16.64|Motala 58.54 15.04|Piteå 65.32 21.48|Åre 63.40 13.08|Härnösand 62.63 17.94|Lidköping 58.50 13.16|Enköping 59.64 17.08|Katrineholm 59.00 16.21|Karlskoga 59.33 14.52|Haparanda 65.84 24.14".split("|").map(function (r) { var x = r.split(" "); return { n: x[0], la: +x[1], lo: +x[2] }; }).sort(function (a, b) { return a.n.localeCompare(b.n, "sv"); });
  var KORT = " amstaff bully basenji bostont boxer bullt bullmastiff cane chihuahua dalmatin dvtax tax dobermann dvpinscher engbull fransk galgo gardshund gdanois greyhound ital jack mops pointer rhode saluki staffe vorsteh vizsla weimar whippet kines siames orient rex devon sphynx burma abess ocicat ";
  var TJOCK = " malamute husky berner newf samojed bernhard leonberger collie schafer groen tervueren eurasier fintax lapphund svlapp jspets nlund nbuhund karelsk norrbotten akita shiba hovawart vita pom bearded briard pomsky vallhund skogkatt mainecoon sibirisk ragdoll birma perser langhar kattblandstor ";
  var TRUBB = " fransk mops engbull bostont peking shihtzu griffon boxer bullmastiff perser exotic ";
  var KALLA = [["Studiefrämjandet", "https://www.studieframjandet.se/globalassets/ovrigt-qbank/2025/08/faktablad-8-om-varme--kyla-27684c51ce410c124a10e0db5e4b97fc2af39.pdf"], ["PetMD", "https://www.petmd.com/dog/care/how-cold-too-cold-dog"], ["Cornell University", "https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/winter-safety-tips"], ["American Kennel Club", "https://www.akc.org/expert-advice/health/dog-paws-hot-pavement/"], ["Vier Pfoten", "https://www.four-paws.org/our-stories/publications-guides/hot-asphalt-a-danger-to-your-dogs-paws"]];
  var PALS = [["kort", "Kort och tunn"], ["vanlig", "Vanlig"], ["tjock", "Tjock"]], EXP = {};
  var pk = { h: 0, egen: false, t: null, v: 3, n: "", m: null, d: null, ort: "", fel: 0, tar: 0, rort: 0 };

  /* ---------- husdjuret ---------- */
  function ar(l, k) { return l.indexOf(" " + k + " ") >= 0; }
  function pals(c) { return (c.ex ? EXP[c.id] : c.pals) || (ar(KORT, c.breed) ? "kort" : ar(TJOCK, c.breed) ? "tjock" : "vanlig"); }
  function manader(c) { var b = c.born && new Date(c.born); return b && !isNaN(b) ? (Date.now() - b) / 2.63e9 : null; }
  function drag(c) { /* det som gör just det här husdjuret känsligt */
    var m = manader(c), hund = c.species !== "katt", f = { pals: pals(c), liten: hund && c.weight < 10, ung: m != null && m < 12, gammal: m != null && m >= (hund && c.weight >= 25 ? 84 : hund ? 108 : 132), trubb: ar(TRUBB, c.breed) };
    f.kall = (f.pals === "kort" ? 1 : 0) + (f.liten ? 1 : 0) + (f.ung || f.gammal ? 1 : 0); f.varm = f.trubb || f.pals === "tjock" || f.ung || f.gammal; return f;
  }
  function kansla(t, v) { return t <= 10 && v >= 2 ? 13.12 + .6215 * t - 13.956 * Math.pow(v, .16) + .48669 * t * Math.pow(v, .16) : t; } /* SMHI:s vindkyleformel, m/s */

  /* ---------- bedömningen: 0 bra, 1 tänk på, 2 korta ner, 3 bara en rast ---------- */
  function dom(c, w) {
    /* pälsen stoppar en del av vinden: formeln är gjord för bar hud */
    var f = drag(c), t = w.t, te = t + (kansla(t, w.v) - t) * { kort: .8, vanlig: .5, tjock: .3 }[f.pals], regn = w.n === "r" || w.n === "b", nk = te - (regn && t <= 10 && f.pals !== "tjock" ? 3 : 0);
    var g = f.pals === "tjock" ? (f.kall ? [-7, -12, -18] : [-15, -20, -25]) : f.kall > 1 ? [7, 0, -7] : f.kall ? [3, -5, -12] : [-7, -12, -20];
    var k = nk <= g[2] ? 3 : nk <= g[1] ? 2 : nk <= g[0] ? 1 : 0, v = t >= 32 || (f.trubb && t >= 27) ? 3 : t >= 29 || (f.varm && t >= 25) ? 2 : t >= 25 || (f.varm && t >= 22) ? 1 : 0;
    var hard = w.a ? 2 : (w.by || w.v * 1.5) >= 18 ? 2 : 0, n = Math.max(k, v, hard);
    return { n: n, typ: v && v >= k ? "varm" : k ? "kall" : hard ? "hard" : "", k: k, v: v, te: te, f: f, regn: regn, sno: w.n === "s", w: w, hard: hard };
  }
  function rubrik(c, d) {
    var n = c.name, katt = c.species === "katt";
    if (d.w.a) return "Vänta ut åskan.";
    if (d.typ === "varm") return ["", "Ta det lugnt i värmen.", katt ? "Håll " + n + " i skuggan." : "Kort runda i skuggan.", katt ? "Stanna inne i svalkan." : "För varmt för en promenad."][d.v];
    if (d.typ === "kall") return katt ? ["", "En kort tur räcker.", "Håll " + n + " inne mest.", "Stanna inne i värmen."][d.k] : ["", d.regn && d.w.t > -1 ? "Regnjacka på." : "Täcke på.", "Täcke på och kort runda.", "Bara en snabb rast."][d.k];
    if (d.typ === "hard") return "Hårda vindar ute.";
    if (d.regn) return katt ? "Blött ute i dag." : d.f.kall ? "Ta på regnjackan." : "Blött, men inget hinder.";
    return d.sno ? "Fint väder för snölek." : d.w.m ? "Gå ut, men ta med reflexen." : "Skönt att gå ut.";
  }
  function gr(x) { x = Math.round(x); return (x < 0 ? "−" : "") + Math.abs(x) + (Math.abs(x) === 1 ? " grad" : " grader"); }
  function lista(l) { return l.length > 1 ? l.slice(0, -1).join(", ") + " och " + l[l.length - 1] : l[0]; }
  function varfor(c, d) {
    var f = d.f, l = [], s = "Det är " + gr(d.w.t); if (Math.round(d.te) <= Math.round(d.w.t) - 2) s += ", men känns mer som " + gr(d.te) + " i vinden"; s += ".";
    if (d.typ === "varm") { if (f.trubb) l.push("har kort nos"); if (f.pals === "tjock") l.push("har tjock päls"); if (f.ung) l.push("är ung"); if (f.gammal) l.push("är till åren"); return s + " " + esc(c.name) + (l.length ? " " + lista(l) + ", så värmen tar fortare." : c.species === "katt" ? " behöver skugga och friskt vatten." : " svalkar sig mest genom att hässja, så värmen tar fortare än hos dig."); }
    if (d.typ === "kall" || (d.regn && f.kall)) { if (f.pals === "kort") l.push("har kort päls"); if (f.liten) l.push("är liten"); if (f.ung) l.push("är ung"); if (f.gammal) l.push("är till åren"); return s + " " + esc(c.name) + (l.length ? " " + lista(l) + ", så " + (d.regn ? "väta och kyla" : "kylan") + " tar fortare." : d.k ? " klarar kyla bra, men det här är kallt för alla." : ""); }
    if (f.pals === "tjock" && d.w.t < 5) return s + " " + esc(c.name) + " har päls som klarar det här utan täcke.";
    return s + (d.w.t < 8 ? " " + esc(c.name) + " håller värmen så länge ni rör på er." : "");
  }
  function rad(c, d, sol) {
    var w = d.w, n = esc(c.name), l = [], ute = c.species === "katt" ? "turen" : "promenaden";
    if (d.v >= 2) l.push("<b>Hässjar " + n + " häftigt, vinglar eller kräks?</b> Svalka med ljummet vatten och ring veterinären direkt.");
    if (w.t >= 24 && !w.m && !d.regn && c.species !== "katt") l.push("<b>Känn på asfalten.</b> Håll handryggen mot den i sju sekunder. Vid 25 grader i luften kan asfalt i sol bli runt 50.");
    if (d.v) l.push("<b>Ta med vatten</b> och vila i skuggan. Lämna aldrig " + n + " i bilen, inte ens en kort stund.");
    if (d.k) l.push("<b>Vänd hem</b> om " + n + " darrar, lyfter på tassarna eller kryper ihop.");
    if (w.m) l.push("<b>Det är mörkt.</b> " + (sol ? sol + " " : "") + "Reflex och lampa gör att andra ser er i tid.");
    if (w.t <= 2 && w.t >= -12 && c.species !== "katt") l.push("<b>Vägsalt och is:</b> smörj tassarna före och skölj dem efter " + ute + ".");
    if (d.regn || d.sno) l.push("<b>Torka torrt</b> när ni kommer hem, särskilt under magen och mellan tårna.");
    if (d.hard && !w.a) l.push("<b>Undvik skog och höga träd</b> så länge det blåser som värst.");
    if (w.a) l.push("<b>Håll er inne tills åskan har passerat.</b> Dra för gardinerna och låt " + n + " välja en trygg plats.");
    if (!l.length) l.push("<b>Ingen extra utrustning behövs.</b> Låt " + n + " nosa i sin egen takt.");
    return l.slice(0, 4);
  }
  function plagg(c, d) {
    var w = d.w, l = []; if (c.species === "katt") { if (!d.n) l.push("tur-kattsele"); if (d.k) l.push("bulle-badd"); }
    else {
      if (d.regn && (d.k || d.f.kall)) { l.push("skur-regnjacka"); if (d.k > 1) l.push("mys-fleece"); } else if (d.k) l.push("rimfrost-tacke");
      if (d.v && !d.regn) l.push("sval-kylvast"); if (w.m) l.push("syns-vast", "blink-lampa"); if (w.t <= 2 && w.t >= -12) l.push("tassvax");
    }
    var har = {}; (S.orders || []).forEach(function (o) { (o.items || []).forEach(function (i) { har[i.id] = 1; }); });
    return l.map(function (id) { return T.lik(id); }).filter(function (p, i, a) { if (!p || a.indexOf(p) !== i) return false; var x = T.fit(p, c); return !x.no && !x.none; }).slice(0, 3).map(function (p) { return { p: p, s: T.fit(p, c).size, har: !!har[p.id] }; });
  }

  /* ---------- vädret ---------- */
  function solhojd(la, lo, ts) { var d = new Date(ts), n = (ts - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, r = Math.PI / 180, b = 2 * Math.PI * (n - 81) / 364, eq = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), dek = 23.44 * Math.sin(b) * r, st = (d.getUTCHours() * 60 + d.getUTCMinutes() + eq + 4 * lo) / 4 - 180; return Math.asin(Math.sin(la * r) * Math.sin(dek) + Math.cos(la * r) * Math.cos(dek) * Math.cos(st * r)) / r; }
  function kl(ts) { return new Date(ts).toLocaleTimeString("sv-SE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).replace(":", "."); }
  function tim(ts) { return +new Date(ts).toLocaleString("sv-SE", { timeZone: TZ, hour: "numeric", hour12: false }).replace(/\D/g, ""); }
  function dag(ts) { return new Date(ts).toLocaleDateString("sv-SE", { timeZone: TZ }); }
  function solTxt(o, ts) {
    var s = Date.parse(dag(ts) + "T00:00:00Z"), upp = 0, ner = 0, f = solhojd(o.la, o.lo, s - 36e5) > -.83, i, h, t;
    for (i = -60; i <= 1440; i += 2) { t = s + i * 6e4; h = solhojd(o.la, o.lo, t) > -.83; if (h && !f && !upp) upp = t; if (!h && f && upp) ner = t; f = h; }
    return upp && ner ? "Solen går upp " + kl(upp) + " och ner " + kl(ner) + "." : "";
  }
  var ORD = { 1: "Klart", 2: "Mest klart", 3: "Växlande moln", 4: "Halvklart", 5: "Molnigt", 6: "Mulet", 7: "Dimma", 8: "Lätta skurar", 9: "Regnskurar", 10: "Kraftiga skurar", 11: "Åskskurar", 12: "Snöblandat", 13: "Snöblandat", 14: "Snöblandat", 15: "Lätta snöbyar", 16: "Snöbyar", 17: "Kraftiga snöbyar", 18: "Lätt regn", 19: "Regn", 20: "Kraftigt regn", 21: "Åska", 22: "Snöblandat", 23: "Snöblandat", 24: "Snöblandat", 25: "Lätt snöfall", 26: "Snöfall", 27: "Kraftigt snöfall" };
  function typ(k) { return k === 11 || k === 21 ? "a" : (k >= 8 && k <= 10) || (k >= 18 && k <= 20) ? "r" : (k >= 12 && k <= 14) || (k >= 22 && k <= 24) ? "b" : (k >= 15 && k <= 17) || k >= 25 ? "s" : ""; }
  function tolka(j, o) {
    var nu = Date.now() - 36e5;
    return (j.timeSeries || []).map(function (x) { var d = x.data || {}, ts = Date.parse(x.time), y = typ(d.symbol_code); return { ts: ts, t: +d.air_temperature, v: +d.wind_speed || 0, by: +d.wind_speed_of_gust || 0, n: y === "a" ? "r" : y, a: y === "a" ? 1 : 0, k: +d.symbol_code || 0, m: solhojd(o.la, o.lo, ts) < -3 }; })
      .filter(function (x) { return x.ts > nu && isFinite(x.t); }).slice(0, 30);
  }
  function sparat(o) { try { var x = JSON.parse(sessionStorage.getItem(SK) || "null"); if (x && x.n === o.n && x.la === o.la && Date.now() - x.at < 27e5) { var l = x.d.filter(function (h) { return h.ts > Date.now() - 36e5; }); return l.length > 6 ? l : null; } } catch (e) { } return null; }
  function hamta(f) {
    var o = S.ort; if (!o) return; var id = o.n + o.la, l = sparat(o); if (l) { pk.d = l; pk.ort = id; pk.fel = 0; if (f) f(); return; }
    if (pk.tar === id) return; pk.tar = id; pk.fel = 0;
    var ab = window.AbortController ? new AbortController() : null, tid = setTimeout(function () { if (ab) ab.abort(); }, 9000);
    fetch("https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/" + o.lo + "/lat/" + o.la + "/data.json", { signal: ab ? ab.signal : undefined, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { var d = tolka(j, o); if (d.length < 3) throw new Error("tom"); if (!S.ort || S.ort.n + S.ort.la !== id) return; pk.d = d; pk.ort = id; pk.h = 0; try { sessionStorage.setItem(SK, JSON.stringify({ n: o.n, la: o.la, at: Date.now(), d: d })); } catch (e) { } })
      .catch(function () { if (S.ort && S.ort.n + S.ort.la === id) { pk.d = null; pk.fel = 1; } }).then(function () { clearTimeout(tid); if (pk.tar === id) pk.tar = 0; if (f) f(); });
  }
  var NORM = [-2, -2, 1, 6, 11, 16, 18, 17, 12, 7, 3, 0];
  function egetVader() { var o = S.ort || { la: 59.33, lo: 18.07 }; if (pk.t == null) pk.t = NORM[new Date().getMonth()]; return { ts: Date.now(), t: pk.t, v: pk.v, by: pk.v * 1.5, n: pk.n, a: 0, k: pk.n === "r" ? 19 : pk.n === "s" ? 26 : 4, m: pk.m == null ? solhojd(o.la, o.lo, Date.now()) < -3 : pk.m }; }
  function harData() { return !pk.egen && S.ort && pk.d && pk.ort === S.ort.n + S.ort.la; }
  function nuVader() { return harData() ? pk.d[Math.min(pk.h, pk.d.length - 1)] : egetVader(); }
  function bast(c) { /* skönaste timmen mellan sex och tio det närmaste dygnet */
    if (!harData()) return -1; var b = -1, bp = 1e9;
    pk.d.slice(0, 24).forEach(function (w, i) { var h = tim(w.ts); if (h < 6 || h > 21) return; var d = dom(c, w), p = d.n * 100 + (w.n ? 25 : 0) + (w.m ? 12 : 0) + Math.abs(d.te - 14) + i * .15; if (p < bp - .01) { bp = p; b = i; } });
    return b;
  }

  /* ---------- bilderna ---------- */
  function ico(w) {
    var k = w.k, y = w.n, sol = w.m ? '<path d="M20 5.5a7.6 7.6 0 1 0 7.2 10.2A6.2 6.2 0 0 1 20 5.5z" class="pk-ma"/>' : '<circle cx="16" cy="13" r="5.6" class="pk-so"/>', moln = '<path d="M10.5 22.5a4.6 4.6 0 0 1 .5-9.1 6.2 6.2 0 0 1 11.8 1.2 4 4 0 0 1-.6 7.9z" class="pk-mo"/>';
    var ner = w.a ? '<path d="M17 21l-3.4 5h3.2L15 30" class="pk-bl"/>' : y === "r" ? '<path d="M12 25l-1.2 3M17 25l-1.2 3M22 25l-1.2 3" class="pk-re"/>' : y ? '<path d="M12 26h.01M16.5 28.6h.01M21 26h.01" class="pk-sn"/>' : "";
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' + (k <= 2 ? sol : k <= 4 && !y ? '<g transform="translate(3 -3) scale(.9)">' + sol + "</g>" + moln : moln + ner) + "</svg>";
  }
  function scen(c, d, pl) {
    var w = d.w, kl2 = "pk-scen " + (w.m ? "natt " : "") + (w.n === "s" ? "sno" : w.n ? "regn" : w.k <= 2 ? "sol" : "moln"), x = pl.map(function (q) { return q.p; }).filter(function (p) { return p.wear; })[0], bit = "", i;
    if (w.n) for (i = 0; i < 16; i++) bit += '<i style="--x:' + (i * 61 % 100) + "%;--d:" + (-(i * 37 % 40) / 10) + "s;--z:" + (.6 + (i * 29 % 50) / 100) + '"></i>';
    var foto = x && T.egenOK && T.egenOK(x) ? T.egenBild(x, 0, 1200, function () { if (T.view().name === "promenadkollen") rita(); }) : "";
    return '<div class="' + kl2 + (foto ? " foto" : "") + '" aria-hidden="true">' + (foto ? '<img src="' + foto + '" alt="" style="object-position:' + T.egenMitt(x) + '">' : '<b class="pk-disk"></b><b class="pk-mln a"></b><b class="pk-mln b"></b><b class="pk-mark"></b><span class="pk-djur">' + (x ? T.art(x, 0, c, { noShadow: 1 }) : A.pet(Object.assign({}, c, { photo: null }), { noShadow: 1 })) + "</span>") + '<span class="pk-ner">' + bit + "</span></div>";
  }

  /* ---------- sidan ---------- */
  function svar(c) {
    var w = nuVader(), d = dom(c, w), pl = plagg(c, d), o = S.ort, hd = harData(), n = esc(c.name);
    return '<article class="pk-kort n' + d.n + (d.typ === "varm" ? " varm" : "") + '"><div class="pk-txt"><p class="pk-vad"><span class="pk-ic">' + ico(w) + "</span><b>" + gr(w.t) + "</b><span>" + (hd ? esc(ORD[w.k] || "") + " i " + esc(o.n) + ", " + (pk.h ? (dag(w.ts) === dag(Date.now()) ? "i dag kl. " : "i morgon kl. ") + kl(w.ts) : "just nu") : pk.rort || pk.egen ? "Inställt av dig" : "Vanligt i " + T.D.MONTHS[new Date().getMonth()].toLowerCase() + ". Välj ort för dagens väder.") + "</span></p><h2>" + esc(rubrik(c, d)) + "</h2><p>" + varfor(c, d) + "</p>" +
      '<ul class="pk-rad">' + rad(c, d, hd ? solTxt(o, w.ts) : "").map(function (x) { return "<li><span>" + x + "</span></li>"; }).join("") + "</ul></div>" + scen(c, d, pl) + "</article>" +
      (pl.length ? '<section class="pk-pl" aria-label="Till promenaden"><h3>' + (c.species === "katt" ? "Till " + n : "Ta med i dag") + '</h3><div class="pk-pg">' + pl.map(function (q) { return '<a class="pk-p" href="#p-' + q.p.id + '"><span class="pk-pi">' + (T.cut(q.p, 0) ? '<img src="' + T.cut(q.p, 0) + '" alt="" loading="lazy">' : T.thumb(q.p)) + "</span><span><b>" + esc(q.p.n) + "</b><small>" + (q.har ? "Du har den redan" : T.pris(q.p) + (q.s && q.p.sizes ? " · storlek " + esc(q.s) : "")) + "</small></span></a>"; }).join("") + "</div></section>" : "");
  }
  function timmar(c) {
    if (!harData()) return ""; var b = bast(c), l = pk.d.slice(0, 24), bw = l[b];
    return '<section class="pk-tim" aria-label="Närmaste dygnet"><div class="pk-th"><h3>Närmaste dygnet</h3>' + (b > 0 ? '<button type="button" class="linkbtn" data-act="pkTim" data-i="' + b + '">Bästa stunden: ' + (dag(bw.ts) === dag(Date.now()) ? "i dag" : "i morgon") + " kl. " + kl(bw.ts) + "</button>" : b === 0 ? '<span class="note">Bästa stunden är nu.</span>' : "") + '</div><div class="pk-tl" role="group" aria-label="Välj timme">' +
      l.map(function (w, i) { var d = dom(c, w); return '<button type="button" class="pk-t n' + d.n + (w.m ? " m" : "") + '" data-act="pkTim" data-i="' + i + '" aria-pressed="' + (i === pk.h) + '"><small>' + (i ? '<span class="sr">Klockan </span>' + kl(w.ts).slice(0, 2) : "Nu") + "</small>" + ico(w) + "<b>" + (Math.round(w.t) < 0 ? "−" : "") + Math.abs(Math.round(w.t)) + '°</b><i></i><span class="sr">, ' + (ORD[w.k] || "").toLowerCase() + ": " + ["bra", "tänk på", "kort runda", "bara en rast"][d.n] + "</span>" + (i === b ? "<em>Bäst</em>" : "") + "</button>"; }).join("") +
      '</div><p class="pk-farg note"><span class="n0"><i></i>Bra</span><span class="n1"><i></i>Tänk på</span><span class="n2"><i></i>Kort runda</span><span class="n3"><i></i>Bara en rast</span></p></section>';
  }
  function eget() {
    var w = egetVader(), seg = function (a, l, v) { return '<div class="seg" role="group" aria-label="' + a[1] + '">' + l.map(function (x) { return '<button type="button" data-act="pkVal" data-k="' + a[0] + '" data-v="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(v)) + '">' + x[1] + "</button>"; }).join("") + "</div>"; };
    return '<div class="panel pk-eget"><label class="pk-g" for="pkT"><span>Temperatur <output id="pkTo">' + gr(w.t) + '</output></span><input id="pkT" type="range" min="-30" max="35" step="1" value="' + w.t + '" data-on="pkT" aria-valuetext="' + gr(w.t) + '"></label>' + seg(["v", "Vind"], [[1, "Stilla"], [4, "Lite vind"], [9, "Blåsigt"]], w.v <= 2 ? 1 : w.v <= 5 ? 4 : 9) + seg(["n", "Nederbörd"], [["", "Uppehåll"], ["r", "Regn"], ["s", "Snö"]], w.n) + seg(["m", "Ljus"], [["", "Dagsljus"], [1, "Mörkt"]], w.m ? 1 : "") + "</div>";
  }
  function plats() {
    var o = S.ort, i = o ? ORT.map(function (x) { return x.n; }).indexOf(o.n) : -1;
    return '<div class="pk-ort"><label class="f" for="pkOrt"><span>Var går ni ut?</span><select class="field" id="pkOrt" data-ch="pkOrt"><option value="">Välj ort</option>' + (o && i < 0 ? '<option value="har" selected>' + esc(o.n) + "</option>" : "") + ORT.map(function (x, k) { return '<option value="' + k + '"' + (k === i ? " selected" : "") + ">" + x.n + "</option>"; }).join("") + "</select></label>" +
      (window.isSecureContext && navigator.geolocation && !window.claude ? '<button type="button" class="btn ghost sm" data-act="pkHar">Där jag är</button>' : "") + (!pk.fel || pk.egen ? '<button type="button" class="linkbtn" data-act="pkEget" aria-pressed="' + pk.egen + '">' + (pk.egen ? o ? "Använd prognosen" : "Dölj reglagen" : "Ställ in vädret själv") + "</button>" : "") + "</div>";
  }
  function kropp(c) {
    var visaEget = pk.egen || pk.fel, laddar = S.ort && !pk.egen && !harData() && !pk.fel;
    return (laddar ? '<div class="pk-kort pk-lad" role="status"><p>Hämtar vädret i ' + esc(S.ort.n) + "…</p></div>" : (pk.fel && !pk.egen ? '<p class="pk-fel" role="status">Prognosen gick inte att hämta just nu. Ställ in vädret själv, så får du samma råd. <button type="button" class="linkbtn" data-act="pkIgen">Försök igen</button></p>' : "") + (visaEget ? eget() : "") + '<div id="pkSvar" aria-live="polite">' + svar(c) + "</div>" + timmar(c));
  }
  V.promenadkollen = function () {
    var c = T.cur(), n = esc(c.name), katt = c.species === "katt", p0 = pals(c), fl = S.pets.length > 1 ? S.pets : [];
    if (S.ort && !pk.egen && !harData()) { var l = sparat(S.ort); if (l) { pk.d = l; pk.ort = S.ort.n + S.ort.la; } }
    return '<div class="wrap pk"><header class="page-head"><span class="eyebrow">Promenadkollen</span><h1>' + (katt ? "Ska " + n + " ut i dag?" : "Behöver " + n + " täcke i dag?") + '</h1><p class="lead">Dagens väder möter Djurpasset. Du ser vad ' + n + " behöver, vad ni ska tänka på och när det är skönast att gå ut.</p></header>" +
      (fl.length ? '<div class="chips lk-pets" role="group" aria-label="Husdjur">' + fl.map(function (p) { return '<button type="button" class="chip" data-act="pkPet" data-id="' + esc(p.id) + '" aria-pressed="' + (p.id === c.id) + '">' + esc(p.name) + "</button>"; }).join("") + "</div>" : "") +
      '<div class="pk-topp">' + plats() + '</div><div id="pkKropp">' + kropp(c) + "</div>" +
      '<div class="pk-pals"><p id="pkPl"><b>Stämmer ' + esc(T.gen(c.name)) + ' päls?</b> Vi utgår från rasen. Är ' + n + ' nyklippt eller har extra underull ändrar du här.</p><div class="seg" role="group" aria-labelledby="pkPl">' + PALS.map(function (x) { return '<button type="button" data-act="pkPals" data-v="' + x[0] + '" aria-pressed="' + (x[0] === p0) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      '<p class="note mk-k">Råden är vägledande. Du känner ' + n + ' bäst, och är du osäker frågar du veterinären. Väder: <a href="https://www.smhi.se/data" target="_blank" rel="noopener">SMHI</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>. Råd om kyla och värme från ' + KALLA.map(function (k) { return '<a href="' + k[1] + '" target="_blank" rel="noopener">' + k[0] + "</a>"; }).join(", ") + ".</p></div>";
  };
  AFTER.promenadkollen = function () { if (S.ort && !pk.egen && !harData() && !pk.fel) hamta(function () { if (T.view().name === "promenadkollen") rita(); }); visaVald(); };
  function visaVald() { var t = $(".pk-t[aria-pressed=true]"), l = $(".pk-tl"); if (t && l) l.scrollLeft = Math.max(0, t.offsetLeft - l.clientWidth / 2 + t.offsetWidth / 2); }
  function rita() { var b = $("#pkKropp"), a = document.activeElement, sel = a && b && b.contains(a) ? a.id ? "#" + a.id : a.dataset.act ? '[data-act="' + a.dataset.act + '"]' + (a.dataset.i ? '[data-i="' + a.dataset.i + '"]' : "") + (a.dataset.k ? '[data-k="' + a.dataset.k + '"][data-v="' + a.dataset.v + '"]' : "") : "" : "", l = $(".pk-tl"), sl = l ? l.scrollLeft : 0; if (!b) return; b.innerHTML = kropp(T.cur()); l = $(".pk-tl"); if (l) l.scrollLeft = sl; var x = sel && $(sel, b); if (x) x.focus({ preventScroll: true }); }
  function satt(o) { S.ort = o; pk.egen = false; pk.fel = 0; pk.h = 0; pk.d = null; T.save(); T.render(); }
  ON.pkOrt = function (el) { var o = ORT[el.value]; if (el.value === "") { S.ort = null; pk.d = null; T.save(); T.render(); } else if (o) satt({ n: o.n, la: o.la, lo: o.lo }); var s = $("#pkOrt"); if (s) s.focus({ preventScroll: true }); };
  ACT.pkHar = function (el) {
    el.disabled = true; navigator.geolocation.getCurrentPosition(function (p) { var la = Math.round(p.coords.latitude * 10) / 10, lo = Math.round(p.coords.longitude * 10) / 10; /* en tiondels grad räcker för vädret och säger inte var du bor */
      if (la < 54.5 || la > 69.5 || lo < 9.5 || lo > 25) { el.disabled = false; T.toast("Prognosen gäller bara i Sverige. Ställ in vädret själv."); return; } satt({ n: "Där du är", la: la, lo: lo }); },
      function () { el.disabled = false; T.toast("Platsen gick inte att läsa av. Välj ort i listan i stället."); }, { maximumAge: 6e5, timeout: 9000 });
  };
  ACT.pkEget = function () { if (!pk.egen && harData()) { var w = nuVader(); pk.t = Math.round(w.t); pk.v = w.v <= 2 ? 1 : w.v <= 5 ? 4 : 9; pk.n = w.n === "b" ? "r" : w.n; pk.m = w.m; } pk.egen = !pk.egen; T.render(); var b = $("[data-act=pkEget]"); if (b) b.focus({ preventScroll: true }); };
  ACT.pkIgen = function () { pk.fel = 0; T.render(); };
  ACT.pkTim = function (el) { pk.h = +el.dataset.i; rita(); if (el.classList.contains("linkbtn")) visaVald(); };
  ACT.pkVal = function (el) { pk.rort = 1; var v = el.dataset.v; if (el.dataset.k === "v") pk.v = +v; else if (el.dataset.k === "n") { pk.n = v; if (v === "s" && pk.t > 2) pk.t = 0; if (v === "r" && pk.t < 0) pk.t = 2; } else pk.m = !!v; rita(); };
  ON.pkT = function (el) { pk.rort = 1; pk.t = +el.value; if (pk.n === "s" && pk.t > 3) { pk.n = "r"; rita(); return; } if (pk.n === "r" && pk.t < -2) { pk.n = "s"; rita(); return; } $("#pkTo").textContent = gr(pk.t); el.setAttribute("aria-valuetext", gr(pk.t)); $("#pkSvar").innerHTML = svar(T.cur()); };
  ACT.pkPals = function (el) { var c = T.cur(); if (c.ex) EXP[c.id] = el.dataset.v; else { c.pals = el.dataset.v; T.save(); } T.render(); var b = $('[data-act=pkPals][data-v="' + el.dataset.v + '"]'); if (b) b.focus({ preventScroll: true }); };
  ACT.pkPet = function (el) { S.act = el.dataset.id; T.save(); T.render(); };

  /* ---------- ingångar på andra sidor ---------- */
  function kortrad(c) { if (!harData()) return null; var w = pk.d[0], d = dom(c, w); var h = rubrik(c, d).replace(/\.$/, ""); return { h: c.name + " i dag: " + h.charAt(0).toLowerCase() + h.slice(1), p: gr(w.t) + " och " + (ORD[w.k] || "").toLowerCase() + " i " + S.ort.n + ".", n: d.n, w: w }; }
  function radHtml(c) { var r = kortrad(c), n = esc(c.name); return '<span class="pk-ki" aria-hidden="true">' + ico(r ? r.w : { k: 3, n: "", m: 0 }) + "</span><span><b>" + (r ? esc(r.h) : c.species === "katt" ? "Ska " + n + " ut i dag?" : "Behöver " + n + " täcke i dag?") + "</b><small>" + (r ? esc(r.p) + " Se hela dygnet i Promenadkollen." : "Promenadkollen väger vädret mot " + esc(T.gen(c.name)) + " päls, storlek och ålder.") + "</small></span>"; }
  T.promenadKort = function () { var c = T.cur(); setTimeout(function () { if (S.ort && !harData() && !pk.fel) hamta(function () { var k = $(".pk-kn"); if (k) { k.innerHTML = radHtml(T.cur()); var r = kortrad(T.cur()); if (r) k.classList.add("n" + r.n); } }); }, 0); var r = kortrad(c); return '<a class="mk-kn pk-kn' + (r ? " n" + r.n : "") + '" href="#promenadkollen">' + radHtml(c) + "</a>"; };
  /* till Nosa: råd för en temperatur som nämns i frågan */
  T.promenadSvar = function (t, c) { var d = dom(c, { t: t, v: 1, n: "", a: 0, k: 3, m: 0 }); return c.name + " vid " + gr(t) + ": " + rubrik(c, d) + " " + varfor(c, d).replace(/^Det är [^.]*\. ?/, "").replace(/&amp;/g, "&"); };
  T.promenad = { dom: dom, pals: pals, solTxt: solTxt, tolka: tolka, bast: bast, st: pk };
})();
