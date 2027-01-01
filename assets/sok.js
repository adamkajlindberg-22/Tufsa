/* Söket. En motor för sökrutan, butikens sökfält och plaggen i Provrummet.
   Förstår synonymer, sammansatta ord, böjningar, stavfel, färg, husdjur och pris. */
(function () {
  var T = window.T, D = window.TD, A = window.TA, V = T.V, ACT = T.ACT, ON = T.ON, esc = T.esc, kr = T.kr, $ = T.$;
  function platt(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  var COLW = { Gran: "grön", Lingon: "röd", Hav: "blå", Senap: "gul", Ljung: "lila", Natt: "svart blå", Brun: "brun", Cognac: "brun", Rost: "röd orange brun", Havre: "beige", Regngul: "gul", Oliv: "grön", Is: "blå", Rosa: "rosa", Neongul: "gul", Orange: "orange", Varmvit: "vit", Röd: "röd", Blå: "blå", Sand: "beige", Grå: "grå", Vit: "vit", Silver: "grå silver", Guld: "gul guld", Roséguld: "rosa guld" };
  /* det kunden skriver -> orden som finns i sortimentet */
  var SYN = {}, FAR = /^(gron|rod|bla|gul|lila|svart|brun|orange|beige|rosa|vit|gra|silver|guld)(a|t|tt)?$/;
  [["badd", "sang sovplats korg kudde madrass sovkorg liggplats filt"], ["skal", "matskal vattenskal matkopp fat tallrik"], ["tacken", "klader kladesplagg plagg overall vinterklader regnklader"], ["tacke", "vinterjacka vinterkappa varmtacke"], ["regnjacka", "regnkappa regnrock regnklader regntacke regn"], ["fleecetroja", "troja stickat pullover"],
    ["koppel", "lina snore kopplet"], ["midjekoppel", "canicross lopning jogging joggingkoppel springa cykel"], ["klostrad", "klatterstege klosmobel klosstolpe klosbrada klospelare klattertrad klatterstallning kattrad klos"], ["vagghylla", "hylla catwalk klattervagg"], ["bajspasar", "bajspase hundpasar hundpase pasar skitpasar"],
    ["lampa", "ljus belysning blinkljus ficklampa led"], ["reflexvast", "varselvast syns reflex morker"], ["tassvax", "tassalva tassbalsam potatossa tassar trampdynor salva"], ["godis", "snacks beloning kex"], ["tuggben", "ben tugg marben"], ["leksak", "leksaker leka leksaken"], ["boll", "foderboll aktiveringsleksak hjarngympa"], ["slickmatta", "slickis slowfeeder"],
    ["bricka", "adresslapp adressbricka namnbricka namnskylt brickan idbricka skylt"], ["gravera", "gravyr graverat"], ["portratt", "tavla poster konst foto bild canvas"], ["mugg", "kopp"], ["present", "julklapp julklappar julafton jul gava fodelsedag presenttips"], ["fodelsedagspaket", "fodelsedag kalas fest"], ["kattsand", "stro sand kattlada kattoa"], ["pingla", "klocka bjallra"], ["kylvast", "svalka sommar varme hetta"], ["kattvippa", "vippa spo fiskespo jakt"], ["halsband", "krage"], ["sele", "selar brostsele antidrag drar kattvast"], ["lader", "skinn"]
  ].forEach(function (r) { r[1].split(" ").forEach(function (w) { w = platt(w); (SYN[w] = SYN[w] || []).push(r[0]); }); });
  /* vardagsord för sorter som bara finns i ett större sortiment. Gäller när butiken har minst en sådan vara. */
  var SORTORD = {};
  Object.entries({ foder: "foder torrfoder vatfoder hundmat kattmat mat valpfoder kattfoder hundfoder blotmat", tillskott: "tillskott vitaminer omega laxolja leder glukosamin", bur: "bur transportbur resebur flygbur hundbur kattbur transportvaska barvaska", bil: "bilbalte bilsele bilbur bilskydd bilramp ramp cykelkorg", grind: "grind hundgrind trappgrind hage valphage kompostgrind", lucka: "kattlucka hundlucka lucka", nat: "balkongnat kattnat nat", koja: "hundkoja kattkoja koja", trappa: "hundtrappa trappa", traning: "traning klicker visselpipa apport dummy agility godisvaska", lada: "kattlada kattoa kattoalett sandlada", underlag: "kissunderlag valpunderlag underlagg bloja blojor tikskydd", klo: "klotang klosax klofil kloklippare klippare", tand: "tandborste tandkram tandvard tander", pals: "borste karda kam palsvard underull furminator trimsax", tvatt: "schampo shampoo balsam badrock handduk tvatt urinlukt flackborttagare", oga: "oronrengoring ogonrengoring oron", fasting: "fasting fastingar fastingplockare fastingmedel fastinghalsband loppor", lugn: "lugnande feromon smallradd", skor: "skor tossor tasskydd strumpor", op: "krage halskrage tratt body operation", flyt: "flytvast livvast simvast", munkorg: "munkorg nosgrimma grimma", gps: "gps tracker sparare", automat: "foderautomat vattenfontan fontan automat", forvaring: "fodertunna foderburk matunderlagg" }).forEach(function (e) { e[1].split(" ").forEach(function (w) { (SORTORD[w] = SORTORD[w] || []).push(e[0]); }); });
  var SORTSTAM = null;
  function sortord(w) { if (!SORTSTAM) { SORTSTAM = {}; Object.keys(SORTORD).forEach(function (k) { if (k.length > 4) SORTSTAM[stam(k)] = SORTORD[k]; }); } return SORTORD[w] || SORTORD[stam(w)] || (w.length > 5 && SORTSTAM[stam(w)]) || []; }
  function synord(w) { var l = sortord(w).filter(function (k) { return D.P.some(function (p) { return p.kind === k; }); }); if (!l.length) l = SYN[w] || SYN[stam(w)] || []; return l.length ? l : null; }
  /* färgen kunden bad om, som plats i produktens färglista */
  T.fargord = COLW;
  function fargI(p, t) { var ci = 0; t.ord.some(function (w) { var m = w.match(FAR); if (!m) return false; return (p.col || []).some(function (c, i) { if (platt(c.n + " " + (COLW[c.n] || "")).split(" ").indexOf(m[1]) < 0) return false; ci = i; return true; }); }); return ci; }
  /* sidor och verktyg: adress, namn, sökord */
  var SIDOR = [
    ["sniffa", "Sniffa", "svep swipe gilla spara favoriter tinder"], ["djurpasset", "Djurpasset", "mått vikt allergi pass storlek mitt husdjur lägga in profil"],
    ["provrummet", "Provrummet: på husdjuret", "studion prova kläder foto bild ai före efter montage"], ["provrummet/rummet", "Provrummet: i rummet", "prova hemma rum bild plats mått kamera inredning a4 papper får plats möbel"],
    ["storleksguiden", "Storleksguiden", "storlek storlekar mäta måttband bröst hals rygg storlekstabell"], ["matkollen", "Matkollen: får husdjuret äta det?", "matkollen giftigt farligt får äta växter förgiftning mat"], ["matkollen/innehall", "Innehållskollen: kolla foderpåsen", "innehållskollen innehåll innehållsförteckning ingrediens ingredienser foderpåse allergi allergisk tål allergen spannmålsfri fodret"], ["promenadkollen", "Promenadkollen: dagens väder", "promenadkollen promenad väder vädret temperatur grader kallt varmt kyla asfalt regn snö mörkt fryser behöver täcke idag"], ["djurogon", "Djurögon: se som ditt husdjur", "djurögon ögon syn färg färger färgblind färgseende se som hund katt mörkerseende skymning boll syns bäst gräs snö kamera"], ["resekollen", "Resekollen: med husdjuret utomlands", "resekollen resa utomlands semester pass eu-pass hundpass rabies vaccin avmaskning tull karantän norge danmark finland tyskland spanien frankrike england storbritannien flyga flyg gräns"], ["omsorg/dagbok", "Hälsodagboken", "andning andas andetag andningsfrekvens räkna hälsodagbok dagbok hälsa journal symtom klåda kräkning kräks hälta medicin veterinärbesök anteckningar sjuk"],
    ["djurpasset", "Husdjurets färg", "färgtema temafärg byta färg på sidan egen färg tema utseende"],
    ["lek", "Leklådan: lekar och aktivering", "lek leka lekar leklåda aktivera aktivering aktivitet hitta på uttråkad tricks träna nosarbete regnig dag inomhus roligt ensam ensamhet separationsångest"],
    ["omsorg/vikt", "Vikt och mat", "vikt viktkurva våg väga foder fodermängd kalori kcal gram påse övervikt banta"], ["omsorg", "Omsorg: vaktkort och påminnelser", "vaktkort hundvakt kattvakt djurvakt påminnelse kalender vaccin vaccination avmaskning hundpassning"],
    ["omsorg/borta", "Om husdjuret försvinner", "efterlysning borta försvunnen försvunnit borttappad rymt sprungit"], ["personligt", "Gör det personligt", "gravyr id-bricka namnskål porträtt födelsedag present"], ["nosa", "Nosa, AI-assistenten", "fråga råd tips chatt ai hjälp veterinär ensam ensamhet separationsångest"],
    ["butik", "Hela butiken", "butik butiken sortiment nyheter nytt alla produkter"], ["villkor/foretag", "Företaget", "org nr orgnr organisationsnummer företag företaget adress bolag"], ["kundservice", "Appen på hemskärmen", "app appen installera ladda ner hemskärm iphone android telefon"], ["kundservice", "Kundservice", "hjälp kontakt kontakta mejl mail e-post support telefon telefonnummer ringa nummer öppettider reklamation klagomål"], ["ordrar", "Ordrar och byten", "order beställning spåra spårning paket paketet mitt leverans försändelse kvitto byta byte storlek returetikett"], ["angra", "Ångra köp", "ångra ångerrätt retur returnera returer öppet köp pengarna tillbaka ångerblankett"],
    ["pafyllning", "Påfyllning", "prenumeration prenumerera godis bajspåsar kattsand automatiskt abonnemang"], ["sasong", "Säsongskalendern", "säsong vinter sommar månad kalender"], ["start", "Valpstart", "valp kattunge ny första startpaket valppaket"], ["presentkort", "Presentkort", "present gåva julklapp"], ["kassa", "Varukorg och kassa", "kassa kassan kundvagn varukorg varukorgen betala checka ut"], ["konto", "Mitt konto", "konto logga in inloggning registrera medlem medlemskap poäng tufspoäng bonus rabatt rabattkod uppgifter"], ["onskelista", "Önskelista", "önskelista favoriter sparat bevaka prissänkning rea rean"],
    ["villkor", "Villkor och frakt", "köp leverans leveranstid frakt fraktkostnad betalning betala klarna swish faktura kort delbetalning garanti moms"], ["villkor", "Integritet och cookies", "integritet gdpr personuppgifter cookies radera"], ["om", "Om Tufsa", "om oss företaget vilka svenskt"], ["tillganglighet", "Tillgänglighet", "skärmläsare tangentbord kontrast"], ["journal", "Alla guider", "journalen guider råd tips blogg"]
  ];
  /* extra ord för guiderna, så att vardagsord hittar rätt */
  var GORD = { mata: "mäta mått måttband", valp: "valpen rumsren kissar inne bits ny hund", kattunge: "kattungen ny katt", idmark: "chip chippa märkning register lag id-märkning ägarbyte", foder: "mat utfodring torrfoder våtfoder", klostrad: "klöser soffan möbler", klor: "klippa klor kloklippning klotång klosax tassar", fasting: "fästingar fästingmedel fästingplockare", varme: "värmeslag sommar het asfalt", resa: "bil bilbälte bilbur transportbur åksjuk semester", vinter: "fryser kallt täcke", nyar: "fyrverkerier raketer smällare rädd" };
  /* sådant många söker men som inte finns: säg det rakt ut i stället för "inga träffar" */
  var SAKNAS = { kloklippare: "klotänger", klippare: "klotänger", tassskydd: "tasskydd", tasskydd: "tasskydd", tossor: "tasskydd", fontan: "vattenfontäner", gps: "gps-spårare", rosett: "rosetter", fluga: "rosetter", badrock: "badrockar", handduk: "handdukar", kylmatta: "kylmattor", pals: "pälsvårdsprodukter", palsvard: "pälsvårdsprodukter", schampo: "schampo", balsam: "balsam", borste: "borstar", kam: "kammar", foder: "foder", torrfoder: "foder", vatfoder: "foder", hundmat: "foder", kattmat: "foder", mat: "foder", transportbur: "transportburar", bur: "burar", bilbalte: "bilbälten", bilbur: "bilburar", klotang: "klotänger", klosax: "klotänger", kattlucka: "kattluckor", munkorg: "munkorgar", vattenfontan: "vattenfontäner", grind: "grindar", ramp: "ramper", trappa: "trappor", fastingmedel: "fästingmedel", tandborste: "tandborstar", tandkram: "tandkräm", skor: "skor", strumpor: "strumpor", kaninbur: "saker till kaniner", kanin: "saker till kaniner", fagel: "saker till fåglar", hamster: "saker till smådjur", marsvin: "saker till smådjur", akvarium: "akvarier", hundbur: "burar", hundbil: "bilburar", hundtrappa: "trappor", foderautomat: "foderautomater", halskrage: "halskragar", tratt: "halskragar" };
  var STOPP = /^(i|pa|mot|till|for|med|och|eller|en|ett|den|det|de|min|mitt|mina|din|jag|ni|har|finns|som|kan|vill|ha|kopa|kop|av|att|om|nagot|nagon|bra|basta|bast|stor|stora|fin|fina|snygg|snygga|ny|nya|stl|kr|kronor|st|vuxen|haller|hallbar|hallbara|slitstark|slitstarka|liten|lilla|litet|sma)$/;
  /* vardagsord för väder: den som skriver "mot kyla" vill ha något varmt, inte en kylväst */
  var VADER = { kyla: 1, kylan: 1, kallt: 1, kall: 1, fryser: 1, frysa: 1, varmt: 1, varma: 1, minusgrader: 1 };
  var DJUR = { hund: "hund", hunden: "hund", hundar: "hund", valp: "hund", valpen: "hund", vovve: "hund", katt: "katt", katten: "katt", katter: "katt", kattunge: "katt", kattungen: "katt", kisse: "katt" };

  function stam(w) { return w.length < 5 ? w : w.replace(/(arnas|ernas|ornas|arna|erna|orna|aren|ande|ens|ets|en|et|ar|er|or|na|a|e|n|s|t)$/, function (m) { return w.length - m.length >= 3 ? "" : m; }); }
  function avst(a, b, max) { /* antal stavfel, omkastade bokstäver räknas som ett */
    if (Math.abs(a.length - b.length) > max) return 9; var p2, p = [], c, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { c = [i]; var lag = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); lag = Math.min(lag, c[j]); } if (lag > max) return 9; p2 = p; p = c; }
    return p[b.length];
  }
  /* hur väl ett sökord stämmer med ett ord i registret. 10 exakt, 0 inte alls. */
  function lika(q, w) {
    if (q === w) return 10; if (/^\d+$/.test(q)) return 0;
    if (w.indexOf(q) === 0) return q.length > 1 ? 8 : 0;
    var a = stam(q), b = stam(w); if (a === b) return 9;
    if ((a.length > 3 || (a.length === 3 && w.length < 6)) && b.indexOf(a) === 0) return 7;
    if (a.length > 3 && w.length > a.length && w.slice(-q.length) === q) return 7;
    if (b.length > 3 && q.length - w.length <= 14 && (q.slice(-w.length) === w || a.slice(-b.length) === b)) return 5;
    return a.length > 3 && w.indexOf(a) > 0 ? 4 : 0;
  }
  function fel(q, w) { var m = q.length > 7 ? 2 : q.length > 3 ? 1 : 0; if (!m || w.length < 4) return 0; var d = avst(q, w, m); if (d > m && q.length > 5 && w.length > q.length) d = avst(q, w.slice(0, q.length), 1); return d <= m ? 4 - d : 0; }

  var reg = null, regP = null, regF = null, regN = -1;
  function register() {
    if (reg && regP === D.P && regF === D.P[0] && regN === D.P.length) return reg;
    var kn = {}; D.CATS.forEach(function (k) { kn[k.id] = k.n; });
    regP = D.P; regF = D.P[0]; regN = D.P.length;
    reg = D.P.map(function (p) {
      var o = {}, las = function (t, v) { platt(t).split(" ").forEach(function (w) { if (w.length > 1 && !(o[w] >= v)) o[w] = v; }); };
      var nd = String(p.n).split(/ (?:med|och|för|till|utan) /i); las(nd[0], 3); las(nd.slice(1).join(" "), 1.8); las(p.kind, 2.5); las(kn[p.cat], 2.5); (p.t || []).forEach(function (t) { las(t, 2); });
      (p.col || []).forEach(function (c) { las(c.n + " " + (COLW[c.n] || ""), 2); }); las(p.m, 1); las(p.dt || p.d, .8); if (p.ext) { las(p.marke, 3); las((D.SORT || {})[p.kind], 2); }
      return { p: p, o: o };
    });
    return reg;
  }
  function harStl(p, z) { return (p.sizes || []).some(function (x) { return String(x).toUpperCase() === z; }); }
  /* "bur" ska hitta "transportbur" men inte "burk": för ord vi vet kan saknas räcker det inte att början stämmer */
  function strikt(a, b) { var v = lika(a, b); return v >= 9 ? v : b.length > a.length && b.slice(-a.length) === a ? 8 : 0; }
  function tolka(q) {
    var r = { lo: null, hi: null, sort: "", sp: "", ord: [], ras: null }, s = " " + String(q || "").toLowerCase().replace(/(\d)[\s\u00a0](\d{3})\b/g, "$1$2") + " ";
    /* priser. Ett tal med en annan enhet efter sig (30 kg, 50 cm, 2 år) är inget pris. */
    var KR = "\\s*(?:kronor|kr\\.?|:-|sek)(?![a-zåäö])", EJ = "(?!\\d|[.,]\\d|\\s*(?:kg|kilo|gram|g|cm|mm|m|meter|ml|cl|dl|l|liter|år|mån|mån\\w+|vecko?r|dagar|timm\\w+|minut\\w*|km|gånger|grader|°|%|st|pack)(?![a-zåäö]))", pris = function (re, fn) { s = s.replace(new RegExp(re), function (m, a, b) { fn(+a, +b); return " "; }); }, spann = function (a, b) { r.lo = Math.min(a, b); r.hi = Math.max(a, b); };
    pris("(?:mellan |från )?(\\d{2,5})(?:" + KR + ")?\\s*(?:-|–|till|och)\\s*(\\d{2,5})" + KR, spann);
    pris("mellan (\\d{2,5})\\s*(?:-|–|till|och)\\s*(\\d{2,5})" + EJ, spann);
    pris("(?:under|max|högst|upp till|billigare än|mindre än)\\s*(\\d{2,5})(?:" + KR + "|" + EJ + ")", function (a) { r.hi = a; });
    pris("(?:över|minst|dyrare än|mer än|från)\\s*(\\d{2,5})(?:" + KR + "|" + EJ + ")", function (a) { r.lo = a; });
    pris("(?:runt|kring|omkring|cirka|ca\\.?)\\s*(\\d{2,5})" + KR, function (a) { spann(Math.round(a * 0.7), Math.round(a * 1.3)); });
    pris("(?: för)?\\s(\\d{2,5})" + KR, function (a) { if (r.hi == null && r.lo == null) r.hi = a; });
    /* "sele till hund under 30 kg": husdjurets vikt är inget sökord. "Hundfoder 12 kg" är det däremot. */
    if (!/foder|mat |mat$|säck|strö|sand/.test(s)) s = s.replace(/ (?:(?:som )?väger|på|under|över|om|ca|cirka|runt) (?:ca |cirka |under |över |runt )?\d{1,3}(?:[.,]\d)?(?:\s*(?:-|–|till)\s*\d{1,3})?\s*(?:kg|kilo)(?= )/, " ");
    s = s.replace(/ (\d{1,3})\s*(?:-|–|till)\s*(\d{1,3})\s*(?:cm|centimeter)(?= )/, function (m, a, b) { r.cm = (+a + +b) / 2; return " "; });
    /* "halsband 40 cm": måttet blir en storlek i stället för ett sökord */
    s = s.replace(/ (\d{1,3})(?:[.,](\d))?\s*(cm|centimeter|m|meter|mm)(?= )/, function (m, a, b, e) { var v = +(a + "." + (b || 0)); if (/^mm/.test(e)) return m; r.cm = /^m/.test(e) ? v * 100 : v; return " "; });
    /* "utan kyckling", "kycklingfritt": det som står efter utan ska bort, inte fram */
    r.utan = []; var MAT = "kyckling|nöt|nötkött|lamm|lax|fisk|vete|spannmål|ägg|majs|soja|gris|fläsk|anka|kalkon|mjölk|laktos|gluten|socker|ris|vilt|ren";
    s = s.replace(new RegExp(" (?:utan|ej|inte|fri från|fritt från) (" + MAT + ")(?: (?:och|eller) (" + MAT + "))?(?= )", "g"), function (m, a, b) { r.utan.push(a); if (b) r.utan.push(b); return " "; });
    s = s.replace(/ (kyckling|nöt|lamm|fisk|ägg|soja|gris|mjölk|laktos|spannmål|gluten|majs|vete)s?fri(tt|a)?(?= )/g, function (m, a) { r.utan.push(a); return " "; }).replace(/ utan (?=[a-zåäö])/g, " ");
    s = s.replace(/ kat(?=(sele|sand|lada|låda|bur|träd|hylla|leksak|mat|säng|bädd|skål))/g, " katt").replace(/ billig(a|t|ast|aste|are)?(?![a-zåäö])/, function () { r.sort = "low"; return " "; }).replace(/ dyr(a|t|ast|aste|are)?(?![a-zåäö])/, function () { r.sort = "high"; return " "; });
    r.ras = A.rasIText(s); var rw = {}; if (r.ras) { r.sp = r.ras.sp; [r.ras.b.n].concat(r.ras.b.a || []).forEach(function (n) { platt(n).split(" ").forEach(function (w) { rw[stam(w)] = 1; }); }); }
    s = s.replace(/ (?:storlek|stl\.?) (xxs|xs|s|m|l|xl|xxl)(?= )| (xxs|xs|m|l|xl|xxl)(?= )/, function (m, a, b) { var z = (a || b).toUpperCase(); if (!D.P.some(function (p) { return harStl(p, z); })) { r.xStl = z; return " "; } r.stl = z; return " "; });
    platt(s).split(" ").forEach(function (w) { if (!w || STOPP.test(w) || rw[stam(w)]) return; if (DJUR[w]) { r.sp = DJUR[w]; if (/^valp|^kattung/.test(w)) r.unge = w; return; } r.ord.push(w.replace(/([dt])ret$/, "$1er")); });
    return r;
  }
  /* poäng för ett sökord mot alla poster. Stavfel provas bara när ordet annars inte finns. */
  function traffa(w, poster) {
    var m = w.match(FAR), f = m ? [m[1]] : [w], ut, bast = 0;
    var kor = function (ord, fn, vikt, min) { return poster.map(function (x) { var s = 0; for (var k in x.o) if (!min || x.o[k] >= min) ord.forEach(function (q) { var v = fn(q, k); if (v) s = Math.max(s, v * x.o[k] * vikt); }); bast = Math.max(bast, s); return s; }); };
    var ihop = function (a, b) { return a ? a.map(function (v, i) { return Math.max(v, b[i]); }) : b; };
    if (VADER[w]) return { s: poster.map(function (x) { return x.p && x.p.cat === "tacken" && !x.o.regnjacka && !x.o.kylvast ? 25 : 0; }), sp: "", n: 25 };
    ut = kor(f, m ? function (a, b) { return a === b ? 10 : 0; } : SAKNAS[w] ? strikt : lika, 1);
    var sy = synord(w); if (sy) ut = ihop(ut, kor(sy, function (a, b) { return a === b ? 10 : stam(a) === stam(b) ? 9 : 0; }, 1.05));
    var de = w.match(/^(hund|katt|valp)([a-z]{3,})$/), sp = "";
    if (de && bast < 20) [de[2], de[2].replace(/^s/, "")].some(function (rest) { if (rest.length < 3) return false; var a2 = kor([rest], SAKNAS[rest] || SAKNAS[w] ? strikt : function (a, b) { var v = lika(a, b); return v >= 7 ? v : 0; }, 1, 2); if (SYN[rest]) a2 = ihop(a2, kor(SYN[rest], function (a, b) { return a === b ? 10 : stam(a) === stam(b) ? 9 : 0; }, 1)); if (!Math.max.apply(0, a2.concat(0))) return false; ut = ihop(ut, a2); sp = de[1] === "katt" ? "katt" : "hund"; return true; });
    if (de && bast < 20) { var rest = de[2], a2 = kor([rest], SAKNAS[rest] || SAKNAS[w] ? strikt : lika, 1); if (SYN[rest]) a2 = ihop(a2, kor(SYN[rest], function (a, b) { return a === b ? 10 : stam(a) === stam(b) ? 9 : 0; }, 1)); if (Math.max.apply(0, a2.concat(0))) { ut = ihop(ut, a2); sp = de[1] === "katt" ? "katt" : "hund"; } }
    if (!bast && !SAKNAS[w]) { ut = kor(f, fel, 1, 2); if (!bast) { var ns = Object.keys(SYN).filter(function (k) { return k.length > 4 && fel(w, k) > 2; }); if (ns.length) ut = kor([].concat.apply([], ns.map(function (k) { return SYN[k]; })), function (a, b) { return a === b ? 9 : 0; }, 1); } }
    /* nämns ordet bara i förbifarten räknas det inte när andra produkter heter så */
    return { s: ut.map(function (v) { return v < bast * .35 ? 0 : v; }), sp: sp, n: bast };
  }
  /* produkter i ordning efter träff. nara = alla ord fanns inte i samma produkt */
  function produkter(q, lista) {
    var t = typeof q === "string" ? tolka(q) : q, R = register(), sp = t.sp, alla = R.map(function () { return 0; }), antal = R.map(function () { return 0; }), giltiga = 0;
    t.ord.forEach(function (w) { var h = traffa(w, R); if (h.sp && !sp) sp = h.sp; if (h.n) giltiga++; h.s.forEach(function (v, i) { if (v) { alla[i] += v; antal[i]++; } }); });
    if (t.unge) R.forEach(function (x, i) { if (x.o[platt(t.unge).replace(/en$/, "")] || (t.unge.indexOf("valp") === 0 && x.o.valp)) alla[i] += 12; });
    /* måttet mot varje produkts egen storlekstabell */
    var iMatt = function (p) { if (!t.cm || t.cm > 140 || !(p.wear || /halsband|selar|tacken/.test(p.cat))) return ""; var f = T.fit(p, { name: "", species: p.a === "katt" ? "katt" : "hund", breed: p.a === "katt" ? "huskatt" : "blandras", chest: t.cm, neck: t.cm, back: t.cm, weight: 15, allergy: [] }); return f && f.size && !f.none ? f.size : ""; };
    var harUtan = function (p) { return t.utan.some(function (a) { var ing = String(p.sam || ""), txt = T.utanOrd ? T.utanOrd((p.n + " . " + (p.sam ? "" : (p.d || "") + " . " + (p.m || "") + " . " + (p.t || []).join(" . "))).toLowerCase()) : ""; return (ing && T.innehall ? T.innehall(ing, { species: "hund", allergy: [a === "nötkött" ? "nöt" : a === "lax" ? "fisk" : a === "vete" || a === "gluten" || a === "majs" ? "spannmål" : a], name: "" }).tal.length > 0 || T.utanOrd(ing.toLowerCase()).indexOf(a) >= 0 : false) || txt.indexOf(a) >= 0; }); };
    var ram = function (x) { var p = x.p; if (t.utan.length && harUtan(p)) return false; return (!lista || lista.indexOf(p) >= 0) && (!sp || p.a === "alla" || p.a === sp) && (!t.stl || harStl(p, t.stl)) && (t.lo == null || p.pr >= t.lo) && (t.hi == null || p.pr <= t.hi); };
    var tom = !t.ord.length, filter = sp || t.stl || t.lo != null || t.hi != null || t.sort, valj = function (n) { return R.map(function (x, i) { return [x.p, alla[i], antal[i], x]; }).filter(function (r) { return ram(r[3]) && (tom ? filter && (!t.unge || r[1]) : r[2] >= n); }); };
    var ut = valj(t.ord.length), nara = false, stlSaknas = "";
    if (!ut.length && t.unge) { var ung = t.unge; t.unge = ""; ut = valj(t.ord.length); t.unge = ung; }
    /* storleken finns inte: visa varorna ändå och säg det */
    if (!ut.length && t.stl) { stlSaknas = t.stl; t.stl = ""; ut = valj(t.ord.length); if (!ut.length) stlSaknas = ""; }
    if (t.cm) { var pm = ut.filter(function (r) { return iMatt(r[0]); }); if (pm.length) { ut = pm; t.mz = {}; pm.forEach(function (r) { t.mz[r[0].id] = iMatt(r[0]); }); } }
    if (!ut.length && giltiga && t.ord.length > 1) { ut = valj(Math.max(1, giltiga)).filter(function (r) { return r[1] >= 16; }); if (!ut.length) ut = valj(1).filter(function (r) { return r[1] >= 18; }); nara = !!ut.length; }
    /* har något en riktig träff i namnet visas inte sådant som bara nämner ordet i förbifarten */
    var topp = Math.max.apply(0, ut.map(function (r) { return r[1]; }).concat(0)); if (!tom && !t.sort) ut = ut.filter(function (r) { return r[1] >= topp * .6; });
    ut.sort(function (a, b) { return t.sort ? (a[0].pr - b[0].pr) * (t.sort === "low" ? 1 : -1) : b[1] - a[1] || (b[0].best || 0) - (a[0].best || 0); });
    return { p: ut.map(function (r) { return r[0]; }), nara: nara, t: t, sp: sp, stlSaknas: stlSaknas || t.xStl || "", topp: tom ? 99 : topp / t.ord.length };
  }
  var sreg = null, sregP = null;
  function sidreg() {
    if (sreg && sregP === D.JOURNAL) return sreg; sregP = D.JOURNAL;
    var mk = function (h, n, typ, s, v) { var o = {}; platt(n).split(" ").forEach(function (w) { if (w.length > 1 && !STOPP.test(w)) o[w] = 3; }); platt(s).split(" ").forEach(function (w) { if (w.length > 1 && !(o[w] >= v)) o[w] = v; }); return { h: h, n: n, typ: typ, o: o }; };
    sreg = SIDOR.map(function (s) { return mk(s[0], s[1], "Sida och verktyg", s[2], 2.6); }).concat(D.JOURNAL.map(function (j) { return mk("journal/" + j.id, j.h, "Guide", (GORD[j.id] || "") + " " + j.k + " " + j.id, 2.6); }));
    return sreg;
  }
  function sidor(t) {
    var R = sidreg(), ord = t.ord.slice(); if (t.unge) ord.push(t.unge); if (!ord.length) return [];
    var s = R.map(function () { return 0; }), n = s.slice();
    ord.forEach(function (w) { var ex = function (f) { var b = 0; R.forEach(function (x, i) { var v = 0; for (var k in x.o) v = Math.max(v, f(w, k) * x.o[k]); if (v) { s[i] += v; n[i]++; b = 1; } }); return b; }; ex(function (a, b) { var l = lika(a, b); return l >= 7 ? l : 0; }) || ex(fel); });
    return R.map(function (x, i) { return [x, s[i], n[i]]; }).filter(function (r) { return r[1] >= 14 && r[2] >= Math.ceil(ord.length / 2); }).sort(function (a, b) { return b[2] - a[2] || b[1] - a[1]; }).slice(0, 3).map(function (r) { return r[0]; });
  }
  T.sokP = produkter; T.sokTolka = tolka;
  function saknad(t) { var x = null; t.ord.some(function (w) { return !sortord(w).some(function (k) { return D.P.some(function (p) { return p.kind === k; }); }) && (x = SAKNAS[w] || SAKNAS[stam(w)] || SAKNAS[w.replace(/^(hund|katt)/, "")] || SAKNAS[stam(w.replace(/^(hund|katt)/, ""))]); }); return x; }
  T.sokSaknas = function (q) { var r = produkter(q); return r.topp < 20 || r.nara ? saknad(r.t) : null; };
  T.sokSidor = function (q) { return sidor(tolka(q)).map(function (g) { return g.h; }); };
  T.sokIds = function (q, lista) { var o = {}; produkter(q, lista).p.forEach(function (p, i) { o[p.id] = i + 1; }); return o; };

  /* ---------- rutan ---------- */
  var FORSLAG = ["Sele", "Hundsäng", "Klösträd", "Regnkläder", "Under 200 kr", "Får hunden äta ost?"], SIST = "tufsa-sok";
  function sist() { try { var l = JSON.parse(localStorage.getItem(SIST) || "[]"); return Array.isArray(l) ? l.filter(function (x) { return typeof x === "string"; }).slice(0, 5) : []; } catch (e) { return []; } }
  function minns(q) { q = q.trim().slice(0, 60); if (q.length < 3) return; var l = [q].concat(sist().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 5); try { localStorage.setItem(SIST, JSON.stringify(l)); } catch (e) {} }
  function chips(l) { return '<div class="chips">' + l.map(function (w) { return '<button type="button" class="chip" data-act="searchSet" data-q="' + esc(w) + '">' + esc(w) + "</button>"; }).join("") + "</div>"; }
  function forslag() { var s = sist(); return (s.length ? '<div class="s-sugg"><span class="note">Dina senaste <button type="button" class="linkbtn" data-act="sokGlom">Rensa</button></span>' + chips(s) + "</div>" : "") + '<div class="s-sugg"><span class="note">Prova till exempel</span>' + chips(FORSLAG) + "</div>"; }
  ACT.sokGlom = function () { try { localStorage.removeItem(SIST); } catch (e) {} $("#sres").innerHTML = forslag(); $("#sq").focus(); };
  ACT.search = function () {
    T.modal('<h2>Sök i Tufsa</h2><label class="f" for="sq">Produkt, sida eller fråga<input class="field" id="sq" type="search" enterkeyhint="search" data-on="searchQ" placeholder="Till exempel röd sele under 500 kr" autocomplete="off" maxlength="120" aria-describedby="sqN"></label><p class="sr" id="sqN" aria-live="polite"></p><div id="sres" class="s-res">' + forslag() + "</div>", "sokruta");
    var i = $("#sq"); if (!i) return;
    i.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var a = $("#sres a"); if (a) { e.preventDefault(); a.click(); } }
      if (e.key === "ArrowDown") { var f = $("#sres a, #sres button"); if (f) { e.preventDefault(); f.focus(); } }
    });
    $("#sres").addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; minns(i.value); if (a.dataset.ci && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); ACT.cardCol(a); } });
    $("#sres").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; var l = [].slice.call($("#sres").querySelectorAll("a,button")), n = l.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      e.preventDefault(); if (n < 0) i.focus(); else if (l[n]) l[n].focus();
    });
  };
  ACT.searchSet = function (el) { var i = $("#sq"); if (!i) return; i.value = el.dataset.q; ON.searchQ(i); i.focus(); };
  function rubrik(t) { return '<h3 class="s-h">' + t + "</h3>"; }
  function kortSvar(q, t) {
    var l = q.toLowerCase(), fraga = /\?\s*$|^(hur|vad|var|när|varför|kan|får|vilken|vilket|vilka|behöver|måste|ska|är|tål|min|mitt)\s/.test(l) && /\s/.test(l.trim()), ren = function (x) { return x.replace(/\s*(\[\[|\{\{)[^\]}]*(\]\]|\}\})/g, "").replace(/\s+([.,])/g, "$1").split("\n")[0].trim(); };
    var sp = t.sp || T.cur().species, mk = T.matkoll && !t.utan.length && !(!fraga && /(^|\s)(hund|katt)?(godis|snacks|tuggben|tugg)(\s|$)/.test(l)) && ((/(får|kan|tål|farlig|giftig)/.test(l) && T.matkoll(l, sp)) || (t.ord.length === 1 && !D.P.some(function (p) { return (p.col || []).some(function (c) { return platt(c.n) === t.ord[0]; }); }) && T.matkollL.some(function (x) { return x[8] !== "h" && x[2].split(" ").some(function (w) { return platt(w) === t.ord[0]; }); }) && T.matkoll(l, sp)));
    if (mk) return { k: "Matkollen", x: ren(mk.t), h: "matkollen", l: "Öppna Matkollen", a: mk.a, sak: !fraga, fraga: fraga };
    if (fraga && T.nosaLocal) { var n = T.nosaLocal(q); if (n && n.t && !n.plain) { var x = ren(n.t); if (x.length > 260) x = x.slice(0, 260).replace(/\s\S*$/, "") + " …"; return { k: "Nosa svarar", x: x, a: n.alert, nosa: 1 }; } return { k: "Fråga Nosa", x: "Det här vill Nosa gärna titta närmare på.", nosa: 1 }; }
    if (t.ras) { var b = t.ras.b, h = t.ras.sp === "hund", s = [T.sizeOf(h ? "chest" : "catchest", b.ch), T.sizeOf(h ? "neck" : "catneck", b.nk)]; return { k: b.n, x: "En vuxen " + b.n.toLowerCase() + " väger ofta runt " + String(b.w).replace(".", ",") + " kg." + (s[0] ? " Det brukar bli storlek " + s[0] + " i selar och täcken" + (s[1] && s[1] !== "En storlek" ? " och " + s[1] + " i halsband" : "") + "." : "") + " Mät gärna innan du köper.", h: "storleksguiden", l: "Så mäter du" }; }
    return null;
  }
  ON.searchQ = function (el) { T.snart("sok", function () { if (el.isConnected) sokSkriv(el); }); };
  function sokSkriv(el) {
    var q = el.value.trim(); if (platt(q).length < 2) { $("#sres").innerHTML = forslag(); $("#sqN").textContent = ""; return; }
    /* är något fel med husdjuret kommer rådet om veterinären före allt annat */
    var la = T.nosaLarm ? T.nosaLarm(q) : 0;
    if (la === 2) { $("#sres").innerHTML = '<div class="s-svar s-akut"><b>Ring veterinären nu.</b><p>Det här kan vara akut, så vänta inte för att se om det går över. På kvällar, nätter och helger ringer du ett djursjukhus med akutmottagning.</p><button type="button" class="linkbtn" data-act="nosaAskQ" data-q="' + esc(q) + '">Läs mer hos Nosa</button></div>'; $("#sqN").textContent = "Ring veterinären nu."; return; }
    var r = produkter(q), t = r.t, sv = la ? { k: "Fråga veterinären", x: "Är husdjuret sjukt eller har ont ska en veterinär bedöma det. Ring din veterinär, en digital veterinärtjänst eller närmaste djursjukhus.", a: 1, nosa: 1 } : kortSvar(q, t), lang = /\?\s*$/.test(q) || (sv && sv.nosa), pg = sidor(t), tot, visa, ut = "", sak = null;
    if (r.topp < 10 && pg.length || r.topp < 5 || /spåra|(mitt|min|mina) (paket|order|ordrar|beställning|köp)|paketet/.test(q.toLowerCase())) r.p = []; /* ordet nämns bara i en beskrivning, sidan är det rätta svaret */
    tot = r.p.length; visa = r.p.slice(0, lang ? 3 : 6);
    if ((lang && r.nara) || (sv && sv.a && sv.fraga) || (sv && sv.k === "Matkollen" && sv.fraga)) visa = [];
    if (r.topp < 20 || r.nara) sak = saknad(t);
    var fi = {}; visa.forEach(function (p) { fi[p.id] = fargI(p, t); });
    if (sak) { r.p = visa = []; tot = 0; if (sv && sv.sak) sv = null; }
    var svar = sv ? '<div class="s-svar' + (sv.a ? " s-akut" : "") + '"><b>' + esc(sv.k) + "</b><p>" + esc(sv.x) + "</p>" + (sv.h ? '<a href="#' + sv.h + '">' + esc(sv.l) + "</a>" : '<button type="button" class="linkbtn" data-act="nosaAskQ" data-q="' + esc(q) + '">Fråga vidare i chatten</button>') + "</div>" : "";
    var prod = visa.length ? rubrik(r.nara ? "Närmaste träffar" : "Produkter") + visa.map(function (p) { return '<a class="pick" href="#p-' + p.id + '"' + (fi[p.id] ? ' data-id="' + p.id + '" data-ci="' + fi[p.id] + '"' : "") + '><span class="th">' + T.thumb(p, 0, fi[p.id]) + "</span><span><b>" + esc(p.n) + "</b><small>" + esc(t.mz && t.mz[p.id] ? (t.mz[p.id] === "En storlek" ? "En storlek passar " : "Storlek " + t.mz[p.id] + " passar ") + String(t.cm).replace(".", ",") + " cm" : T.fit(p, T.who(p)).msg) + "</small></span><b>" + kr(p.pr) + "</b></a>"; }).join("") + (tot > visa.length && !r.nara ? '<button type="button" class="btn ghost sm s-alla" data-act="sokAlla">Visa alla ' + tot + " i butiken</button>" : "") : "";
    var lank = pg.length ? rubrik("Sidor och guider") + '<div class="s-links">' + pg.map(function (g) { return '<a class="pick s-pg" href="#' + g.h + '"><span><b>' + esc(g.n) + "</b></span></a>"; }).join("") + "</div>" : "";
    if (r.stlSaknas && tot) ut += '<p class="s-tom">Inget i storlek ' + esc(r.stlSaknas) + ". De här finns i andra storlekar.</p>";
    if (sak) ut += '<p class="s-tom">Vi säljer inte ' + esc(sak) + " just nu.</p>";
    ut += sv && sv.sak ? prod + svar + lank : svar + (pg.length && t.ord.length && !tot || r.nara ? lank + prod : prod + lank);
    if (!sv && !tot && !pg.length && !sak) ut = '<p class="s-tom">Inga träffar på ”' + esc(q) + "”.</p>";
    if (!sv && !tot && !pg.length || sak) ut += '<div class="s-nosa"><button type="button" class="btn pri sm" data-act="nosaAskQ" data-q="' + esc(q) + '">Fråga Nosa om det</button></div>' + (pg.length ? "" : forslag());
    $("#sres").innerHTML = ut; $("#sqN").textContent = tot ? tot + (tot === 1 ? " produkt" : " produkter") : pg.length || sv ? "Svar och sidor hittades" : "Inga träffar";
  }
  ACT.sokAlla = function () { var q = $("#sq").value.trim(); minns(q); T.shopSok(q); };
})();
