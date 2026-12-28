/* Tufsa – Nosa, butikens AI-assistent.
   Nosa läser butikens egna sidor och sortiment med verktyg, och söker på webben när frågan gäller djurs kost, skötsel eller beteende.
   Utan Claude (till exempel på den publika webbversionen) svarar Nosa från en inbyggd kunskapsbank. Laddas efter views.js. */
(function () {
  "use strict";
  var A = T.A, D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON;
  var save = T.save, toast = T.toast, cur = T.cur, prod = T.prod;
  var MAIL = "support@tufs.se";
  var PAW = '<svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + "</svg>";

  /* ---------- butikens sidor, så som Nosa beskriver och länkar dem ---------- */
  var PG = [
    ["butik", "Butiken", "Hela sortimentet för hund och katt, med filter för husdjur, kategori, storlek, färg och pris."],
    ["sniffa", "Sniffa", "Svep fram favoriter bland produkter som passar husdjuret. Höger sparar i önskelistan, vänster hoppar över, uppåt lägger i varukorgen, dubbeltryck eller nedåt betyder Älskar (sparad och prisbevakad). Fyra lägen: Fritt, Dagens 10 (tio nya kort varje dag och en svit för dagar i rad), Duell (två produkter, vinnaren stannar kvar) och Med en vän (en länk med favoriter som vännen sveper, så att ni ser vad ni båda gillar). Efter sex sparade favoriter tar Sniffa fram husdjurets stilprofil, som går att spara som bild. Svepen ger också märken. Ordningen lär sig vad kunden gillar."],
    ["djurpasset", "Djurpasset", "Husdjurets ras, vikt, mått, allergier, födelsedag och foto. Väljer rätt storlek i hela butiken och varnar för innehåll husdjuret inte tål. Flera husdjur går att lägga in."],
    ["provrummet", "Provrummet, på husdjuret", "Prova selar, täcken och halsband. Exempeldjuren Doris och Sixten visar färgerna direkt, och på ett eget foto placerar du plagget på ditt husdjur. Före och efter går att spara."],
    ["provrummet/rummet", "Provrummet, i rummet", "Lägg ett A4-papper på golvet och ta en bild av rummet. Tufsa hittar pappret, räknar ut skalan och tar bort pappret ur bilden. Sedan drar kunden runt bäddar, klösträd och skålar, och de blir mindre längre in i rummet. Utan papper drar man en linje över en dörr eller något annat med känt mått. Det går också att mäta ytor på golvet."],
    ["personligt", "Gör det personligt", "Graverade ID-brickor, namnskålar, porträtt och födelsedagspaket. Resultatet syns direkt."],
    ["storleksguiden", "Storleksguiden", "Så mäter du bröst, hals och rygg med måttband. Uppskattar måtten från ras och vikt."],
    ["matkollen", "Matkollen", "Sök om hunden eller katten får äta ett livsmedel eller en växt, med svar från veterinära källor."],
    ["promenadkollen", "Promenadkollen", "Väger dagens väder från SMHI mot husdjurets päls, storlek och ålder: behövs täcke, regnjacka, reflex eller svalka, och när är det skönast att gå ut. Välj ort eller ställ in vädret själv."],
    ["djurogon", "Djurögon", "Se världen med hundens eller kattens ögon: dra i bilden, välj bollens färg och underlag, leta efter bollen eller ta en egen bild. Visar vilken leksaksfärg som syns bäst."],
    ["resekollen", "Resekollen", "Resa utomlands med hund eller katt: välj land och datum och få en lista med chip, rabiesvaccin, EU-pass, avmaskning och tull, med datum för varje sak och kalenderfil."],
    ["matkollen/innehall", "Innehållskollen", "Klistra in innehållsförteckningen från foder eller godis, så markeras det som är giftigt och det som husdjuret inte tål enligt Djurpasset."],
    ["omsorg/dagbok", "Hälsodagboken", "Skriv upp klåda, kräkningar, hälta, medicin och veterinärbesök. Visar hur ofta det händer och går att dela med veterinären eller skriva ut."],
    ["lek", "Leklådan", "Dra ett kort och få en lek som passar husdjurets art, ålder och hur mycket tid man har. Över 40 lekar för inne och ute, med vad man behöver och steg för steg."],
    ["omsorg/vikt", "Vikt och mat", "Viktdagbok med kurva, och en räknare för hur många gram foder husdjuret behöver per dag och hur länge påsen räcker."],
    ["omsorg", "Omsorg", "Vaktkort till hund- eller kattvakten som bild eller länk, påminnelser i kalendern om klor, fästingar, vaccin och födelsedag, och en färdig efterlysning om husdjuret försvinner."],
    ["start", "Valpstart", "Paket för första månaden med valp eller kattunge, efter storlek och boende."],
    ["pafyllning", "Påfyllning", "Godis, tuggben, bajspåsar och kattsand var 2:a, 4:e, 6:e eller 8:e vecka. Ingen bindningstid."],
    ["sasong", "Säsongskalendern", "Vad som är klokt att tänka på varje månad i Sverige: fästingar, värme, mörker och nyårsraketer."],
    ["journal", "Journalen", "Korta guider om skötsel, träning och vardag."],
    ["presentkort", "Presentkort", "Valfritt belopp mellan 100 och 5 000 kr, med egen hälsning. Gäller i två år och skickas via e-post."],
    ["ordrar", "Ordrar och byten", "Följ paketet och byt storlek själv."],
    ["konto", "Mitt konto", "Djurpass, sparade bilder med före och efter, önskelista och ordrar. Bilderna från Provrummet sparas på enheten."],
    ["onskelista", "Önskelistan", "Spara produkter och få besked när priset sjunker eller varan kommer tillbaka. Dela listan, eller låt familjen rösta mellan två till fyra saker."],
    ["kundservice", "Kundservice", "Fixa det själv, vanliga frågor och e-post till " + MAIL + "."],
    ["villkor", "Villkor", "Köp, leverans, retur, garanti, presentkort, poäng, integritet, cookies och AI."],
    ["angra", "Ångra köp", "Ångerblanketten: ångra hela eller delar av en order."],
    ["tillganglighet", "Tillgänglighet", "Hur sidan fungerar med tangentbord, skärmläsare och förstoring."],
    ["om", "Om Tufsa", "Vilka vi är och hur vi jobbar."],
    ["nosa", "Nosa", "AI-assistenten i helsida."]
  ];
  var PGM = {}; PG.forEach(function (p) { PGM[p[0]] = p; }); D.JOURNAL.forEach(function (j) { PGM["journal/" + j.id] = ["journal/" + j.id, j.h, j.p]; });

  function delText() { return T.DEL.map(function (d) { return d[1] + " " + (d[2] ? "+" + d[2] + " kr" : "utan tillägg") + ", " + (d[3] === d[4] ? d[3] + " vardag" : d[3] + "–" + d[4] + " vardagar"); }).join("; "); }
  function facts() {
    return [
      "Leverans: bara till adresser i Sverige.",
      "Frakt: " + T.SHIP + " kr, fri frakt när varorna kostar " + T.FREE + " kr eller mer. Leveranssätt: " + delText() + "." + (T.has("presentkort") ? " Presentkort skickas via e-post utan frakt." : " Presentkort säljs inte än."),
      "Leveranstid: lagervaror 2–4 vardagar från lager inom EU. Personliga produkter (gravyr, porträtt, namnskål) tillverkas efter beställning, 5–8 vardagar.",
      "Betalning: Swish, Klarna eller kort. Priser i kronor inklusive moms.",
      "Retur: 14 dagars ångerrätt enligt lag och 30 dagars öppet köp. Personliga produkter och öppnat godis kan inte returneras. Passformsgaranti: första storleksbytet per produkt är gratis, vi skickar returetikett och den nya storleken samma dag som returen skannas in. Tre års reklamationsrätt.",
      !T.has("pafyllning") ? "Påfyllning: en påminnelse i kundens egen kalender var 2:a, 4:e, 6:e eller 8:e vecka. Inget skickas automatiskt, kunden beställer själv med ett klick." : "Påfyllning: välj intervall 2, 4, 6 eller 8 veckor. Mejl tre dagar före varje leverans. Pausa, hoppa över eller avsluta med ett klick, ingen bindningstid.",
      !T.has("poang") ? "" : "Poäng: 1 poäng per 10 kronor. 500 poäng ger ett porträtt på köpet. Poängen gäller i 24 månader.",
      "Ångra köp: ångerblanketten finns på sidan Ångra köp (#angra) och under varje order. Returfrakten betalar kunden, utom vid första storleksbytet. Pengarna tillbaka inom 14 dagar. Presentkort gäller i två år.",
      "Priser: vid prissänkning visas lägsta pris de senaste 30 dagarna. Inga cookies för spårning eller annonser. Kunden kan ladda ner sina uppgifter och radera foton under Villkor, Integritet. Tillgänglighet: se sidan Tillgänglighet. Nyhetsbrevet heter Tufsabrevet: anmälan i sidfoten eller under Mitt konto, med bekräftelse via mejl och avregistrering i varje brev.",
      "Foder: Tufsa säljer inte foder än. Sortimentet är tillbehör, bäddar, kattmöbler, personliga produkter, godis och tugg.",
      "Kontakt: Nosa svarar dygnet runt. Om en order: e-post " + MAIL + ", svar inom ett dygn. Ingen telefon eller mänsklig chatt.",
      "Foton som laddas upp används bara för förhandsvisningar och raderas efter 30 dagar. Bilder kunden sparar i Mina bilder finns kvar tills kunden raderar dem. Chatten med Nosa sparas bara om kunden väljer det.",
      T.live() ? "" : "Visningsversion: produkter, priser och omdömen är exempel och inga köp genomförs."
    ].filter(Boolean).join("\n");
  }
  function petLine() {
    var c = cur();
    return c.name + (T.isEx() ? " (exempeldjur)" : "") + ", " + c.species + ", " + [T.breedName(c), T.age(c)].filter(Boolean).join(", ") + ", " + c.weight + " kg, bröst " + c.chest + " cm, hals " + c.neck + " cm, rygg " + c.back + " cm, allergier: " + ((c.allergy || []).join(", ") || "inga") + ", aktivitet " + c.activity + ", bor i " + c.home;
  }
  function catalogLines() {
    /* ett stort sortiment kortas till det som hör till frågan; resten hittar Nosa med sökverktyget */
    var l = D.P, tak = 120, extra = "";
    if (l.length > tak) {
      var me = S.chat.filter(function (m) { return m.r === "me"; }).slice(-2).map(function (m) { return m.t; }).join(" "), traff = T.sokIds ? T.sokIds(me) || {} : {}, w = norm(me).split(/\s+/).filter(function (x) { return x.length > 3; }), c = cur();
      l = l.map(function (p, i) { var h = norm(p.n + " " + p.cat + " " + (p.t || []).join(" ")), s = traff[p.id] != null ? 6 : 0; w.forEach(function (x) { if (h.indexOf(x) >= 0) s += 3; }); if (p.a === c.species || p.a === "alla") s += 2; if (p.best) s++; return [s, i, p]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, tak).map(function (x) { return x[2]; });
      extra = "\n(Urval: " + tak + " av " + D.P.length + " produkter. Finns inte svaret här, sök med search_products.)";
    }
    return l.map(function (p) { return p.id + " | " + p.n + " | " + p.a + " | " + kr(p.pr); }).join("\n") + extra;
  }
  function prodInfo(p) {
    var c = cur(), f = T.fit(p, c);
    return {
      id: p.id, namn: p.n, kategori: p.cat, for: p.a, pris: kr(p.pr), beskrivning: p.d || "", material: p.m || "",
      farger: (p.col || []).map(function (k) { return k.n; }), storlekar: p.sizes || [], innehaller: p.ing || [],
      passar_djuret: f.no ? "Nej, för " + p.a : f.warn ? f.warn : f.msg || "", vaxer: f.grow || "", pafyllning: !!p.sub,
      lank: "[[" + p.id + "]]"
    };
  }
  /* Läser en av butikens sidor som text, precis som den visas för kunden. */
  function pageText(name) {
    var bits = String(name).split("/"); name = bits[0];
    if (!V[name] || name === "nosa" || name === "produkt") return "";
    try {
      var html = V[name](bits[1]), doc = new DOMParser().parseFromString("<div>" + html + "</div>", "text/html");
      $$("script,style,svg,button.dot", doc).forEach(function (n) { n.parentNode.removeChild(n); });
      return doc.body.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, 5000);
    } catch (e) { return ""; }
  }

  /* ---------- inbyggd kunskapsbank: svar när Claude inte finns ---------- */
  /* de vanligaste frågorna, formulerade som kunder ställer dem. Provas före produkter och kunskapsbanken. */
  function manAr(q) { /* människoår: 15 första året, 9 andra, sedan 4 för katt och 5 för hund */
    var c = cur(), sp = spOf(q) || c.species, m = q.match(/(\d+)\s*(år|mån)/), ar = m ? (m[2] === "år" ? +m[1] : +m[1] / 12) : null, ut = function (a) { return Math.round(a <= 1 ? 15 * a : a <= 2 ? 15 + 9 * (a - 1) : 24 + (sp === "katt" ? 4 : 5) * (a - 2)); }, vem = "";
    if (ar == null && c.born && sp === c.species && !T.isEx()) { ar = Math.max(0, (Date.now() - new Date(c.born)) / 315576e5); vem = c.name; }
    var regel = "Tumregeln är att första året motsvarar 15 människoår, det andra 9 och varje år därefter ungefär " + (sp === "katt" ? "4 för en katt" : "5 för en medelstor hund") + ".";
    return (ar == null ? "" : (vem || "En " + sp + " som är " + m[0]) + " är ungefär " + ut(ar) + " i människoår. ") + regel + (sp === "hund" ? " Stora hundar åldras snabbare och små långsammare." : "") + (vem || ar != null ? "" : " Lägg in födelsedagen i Djurpasset, så räknar jag ut det åt dig. {{djurpasset}}");
  }
  function barn(q) { return /valp/.test(q) ? "valp" : /kattung/.test(q) ? "kattunge" : ""; }
  var KB1 = [
    [/hur (mycket|ofta).*(valp|kattung).*(äta|mat\b|mål|foder)|(valp|kattung).*hur (mycket|ofta).*(äta|mat\b|foder)|hur (mycket|ofta).*(mata|äter).*(valp|kattung)/, function (q) { var c = cur(), b = barn(q), ung = !c.ex && c.born && Date.now() - new Date(c.born) < 365 * 864e5 && (c.species === "katt") === (b === "kattunge"); return ung ? "" : "En " + b + " behöver mer mat i förhållande till vikten än ett vuxet husdjur, uppdelat på tre till fyra mål om dagen i början och färre när den blir större. Välj ett foder som är märkt för " + (b === "valp" ? "valpar" : "kattungar") + " och följ tabellen på förpackningen, som utgår från ålder och vikt. Väg " + (b === "valp" ? "valpen" : "kattungen") + " varje vecka. Med födelsedag och vikt i ett Djurpass räknar Omsorg fram en startmängd åt dig. {{djurpasset}} {{omsorg/vikt}}"; }],
    [/vänj.*(sele|koppel)|(sele|koppel).*vänj/, function (q) { return spOf(q) === "katt" ? "Låt katten nosa på selen i några dagar och ge godis bredvid. Lägg sedan på den löst en kort stund inne, belöna och ta av innan katten tröttnar. När den rör sig som vanligt fäster du kopplet och övar inne först. Välj en lugn plats första gången ni går ut. Räkna med några veckor. [[tur-kattsele]]" : "Låt hunden nosa på selen och ge godis varje gång den ser den. Trä på den en kort stund inne, belöna och ta av igen. Öka tiden lite i taget och gå sedan en kort, lugn runda. Selen ska sitta så att två fingrar får plats under remmarna. {{storleksguiden}} [[nord-sele]]"; }],
    [/porträtt.*(kosta|pris)|(kosta|pris).*porträtt/, function () { var l = D.P.filter(function (p) { return p.studio === "portratt"; }); return l.length ? "Porträtten finns så här: " + l.map(function (p) { return p.n.replace(/^AI-porträtt, /, "") + " för " + kr(p.pr) + " [[" + p.id + "]]"; }).join(", ") + ". Du väljer stil och ser resultatet innan du beställer. {{personligt}}" : ""; }],
    [/(radera|ta bort|avsluta|säga upp).*konto/, function () { return "Öppna Mitt konto, gå till Uppgifter och välj Radera kontot. Då försvinner dina uppgifter, Djurpass, sparade bilder och ordrar. Du kan ladda ner allt först under Villkor, Integritet. {{konto}} {{villkor}}"; }],
    [/lösenord/, function () { return "Du behöver inget lösenord. I butiken loggar du in med Google eller med en engångskod som skickas till din e-post. Öppna Mitt konto och välj Logga in. {{konto}}"; }],
    [/(vara|varan|paket\w*|produkt\w*|order\w*|sele\w*|halsband\w*|koppl\w*|bädd\w*|den|det) .*(trasig|sönder|defekt|skada[dt])|(trasig|defekt|skada[dt]) (vara|produkt)|reklam(er|ation)|fått fel (vara|produkt|storlek|färg)/, function (q) { return /klös|tugg|biter|riv/.test(q) ? "" : "Tråkigt, det rättar vi. Mejla " + MAIL + " med ordernumret, vad som är fel och gärna en bild. Du har tre års reklamationsrätt för fel som fanns när du fick varan. Hör av dig så snart du ser felet. {{kundservice}}"; }],
    [/har ni (någon |en )?(butik|affär)\b|(butik|affär) i [a-zåäö]{3,}/, function () { return "Tufsa finns bara på nätet, så det finns ingen butik att besöka. I Provrummet ser du i stället plagget på ditt eget husdjur och bädden i ditt eget rum innan du köper. {{provrummet}}"; }],
    [/(tugg|bit|gnag|riv)\w* sönder|förstör\w*/, function (q) { return spOf(q) === "katt" ? "" : "Oftast handlar det om att hunden är uttråkad, ung eller orolig ensam. Plocka undan det som lockar, byt till något den får tugga på och belöna när den väljer rätt. Korta nosövningar och en runda innan den ska vila hjälper. Händer det bara när hunden är ensam kan det vara oro, och då är det ensamträning som behövs. [[hjort-tuggben]] [[slick-matta]]"; }],
    [/(bild|foto).*(riktig|äkta|\bai\b|fejk)|(riktig|äkta|fejk).*(bild|foto)/, function () { var f = D.FAQ.filter(function (x) { return /riktiga foton/.test(x[0]); })[0]; return f ? f[1] + " {{provrummet}}" : ""; }],
    [/(lukta|stink)\w*( \w+)? (illa|hund|mycket|apa)|(hund|katt|päls)\w* (lukta|stink)/, function (q) { return /mun|andedräkt|käft/.test(q) ? "" : "Borsta pälsen, torka tassarna och tvätta bädd, filt och sele, så försvinner det mesta. En hund kan också badas med hundschampo, men inte för ofta. Kommer lukten från öronen, huden, munnen eller baktill, eller har den kommit plötsligt, ska veterinären titta på det. {{journal}}"; }],
    [/(hur stor|storlek|skala|jämför).*(bredvid|jämfört med|i skala|i verkligheten)|(bredvid|jämfört med) (min|mitt|hunden|katten)|förstora|zooma/, function (q) { return /förstora|zooma/.test(q) ? "Tryck på bilden på produktsidan, så öppnas den i helskärm. Där kan du zooma in på sömmar och material och svepa mellan bilderna. {{butik}}" : "På produktsidan för bäddar, klösträd och skålar ser du varan i skala bredvid ditt husdjur, med måtten utsatta. Vill du se den hemma hos dig fotar du rummet i Provrummet. {{provrummet/rummet}}"; }],
    [/(byta?|ändra|välj\w*|egen|annan|vilken) .*färg.*(sida|app|butik|tema|knapp|husdjur|djurpass)|färgtema|temafärg|mörkt läge/, function (q) { return /mörkt läge/.test(q) ? "Sidan har inget mörkt läge, men i Djurpasset kan du välja en egen färg till husdjuret. Då byter knappar och detaljer färg i hela butiken. {{djurpasset}}" : "Ja, varje husdjur kan ha sin egen färg. Öppna Djurpasset och välj bland sex färger, så följer den med i hela butiken. {{djurpasset}}"; }],
    [/hur (lång tid|snabbt|länge).*(lever|frakt|skick|komm)|när (kommer|får jag).*(paket|order|leverans)|leveranstid|samma dag/, function (q) { return /retur|byt/.test(q) ? "" : "Lagervaror är framme 2–4 vardagar efter att du har beställt. Med express kommer de nästa vardag. Personliga produkter tillverkas efter beställning och tar 5–8 vardagar. Följ paketet under Ordrar och byten. {{ordrar}}"; }],
    [/(vad (ska|kan) (vi|jag|man)|tips på|förslag på|hitta på).*(hitta på|lek|göra med|göra i ?dag|trick|aktivitet)|\blek(ar|a)?\b.*(med|för|hemma|inne|ute)|lära.*trick|leklåda/, function (q) { return T.lekNosa && !/leksak/.test(q) ? T.lekNosa(spOf(q) || T.cur().species, /kort|snabb|5 min|fem min/.test(q)) : ""; }],
    [/fysisk butik|besöka (er|butiken)|var ligger (ni|butiken)|hämta i butik/, function () { return "Tufsa finns bara på nätet, så det finns ingen butik att besöka. I Provrummet ser du i stället plagget på ditt eget husdjur och bädden i ditt eget rum innan du köper. {{provrummet}}"; }],
    [/logga(r)? (jag )?in|skapa(r)? (jag )?(ett )?konto|glömt.*lösenord/, function () { return "Öppna Mitt konto och välj Logga in eller Skapa konto. Du behöver inget konto för att handla, men med ett konto hittar du Djurpass, bilder, önskelista och ordrar på ett ställe. {{konto}}"; }],
    [/(ångra|retur|lämna tillbaka|byta).*(grave|gravyr|bricka|namnskål|porträtt|personlig)/, function () { return "Nej, personliga produkter som gravyr, namnskål och porträtt går inte att ångra, eftersom de görs bara för dig. Kontrollera stavningen i förhandsvisningen innan du beställer. Är något fel på varan eller gravyren gör vi om den. {{kundservice}}"; }],
    [/koppel.*(löpning|springa|jogg|cykel)|(löpning|springa|jogg).*koppel/, function () { return "Till löpning passar ett midjekoppel med elastisk lina, för det dämpar ryck och du har händerna fria. Använd det till en sele, aldrig till ett halsband, och vänta med längre turer tills hunden är färdigväxt. [[jogg-koppel]] [[nord-sele]]"; }],
    [/innehållsförteckning|ingrediens(?!.*(tufsa|er i er))|(läsa|kolla|förstå).*(foderpås|innehåll)|allergi.*foder|foder.*allergi/, function () { var c = cur(); return "Klistra in innehållsförteckningen i Innehållskollen, så markeras det som är giftigt och det som " + (c.ex ? "husdjuret" : c.name) + " inte tål enligt Djurpasset. Du kan också klistra in den här i chatten. Vid misstänkt foderallergi är det veterinären som gör utredningen. {{matkollen/innehall}}"; }],
    [/(resa|åka|ta med|flyga|semester|köra|bila|tåg|färja).*(utomlands|norge|danmark|finland|tyskland|spanien|frankrike|italien|england|storbritannien|irland|polen|österrike|nederländerna|grekland|portugal|kroatien|estland|lettland|litauen|belgien|malta|ungern|tjeckien)|eu-pass|(hund|katt|husdjurs|sällskapsdjurs)pass|rabies|dvärgbandmask|(pass|papper|regler).*(resa|resan|utomlands)/, function (q) {
      var c = spOf(q) && spOf(q) !== cur().species ? T.petFor(spOf(q)) : cur(), s = T.resaSvar(q, c); if (/skick|lever|frakt|beställ|köp|handla/.test(q)) return ""; return (s ? s : /pass/.test(q) && !/(vaccin|rabies)/.test(q) ? "EU-passet skrivs av en veterinär. Då ska husdjuret vara ID-märkt och vaccinerat mot rabies, och ditt namn, din adress och din underskrift ska stå i passet. Efter första vaccinet väntar ni 21 dagar innan ni reser. Resekollen räknar ut datumen åt er." : /rabies/.test(q) ? "Vaccin mot rabies behövs framför allt när ni ska resa utomlands. Det ges tidigast vid tolv veckors ålder, efter ID-märkningen, och sedan väntar ni 21 dagar innan ni åker. Direkt mellan Sverige och Norge behövs det inte. Resekollen räknar ut datumen åt er." : "Inom EU behöver husdjuret ett chip, vaccin mot rabies minst 21 dagar före resan och ett EU-pass från veterinären. Hundar ska dessutom avmaskas mot rävens dvärgbandmask på väg till bland annat Norge, Finland och Irland. Skriv in land och datum i Resekollen, så får du veta vad som ska göras när.") + " {{resekollen}}";
    }],
    [/(måste|behöver|utan|har inget|annat än).*(a4|papper).*|a4.*(måste|behövs|utan|varför)/, function () { return "Nej, men det ger rättast storlek. Har du inget papper drar du en linje längs en innerdörr, som oftast är 204 cm hög, eller längs något annat du har mätt. {{provrummet/rummet}}"; }],
    [/(får|finns|har).*plats.*(rum|hemma|hörn|hall|kök)|(ser ut|passar|stå).*(vardagsrum|sovrum|hemma hos|i rummet|i hallen)/, function () { return "Det ser du i Provrummet, under I rummet. Lägg ett A4-papper på golvet, ta en bild och dra produkten dit den ska stå. Storleken räknas om efter var i rummet den står, och du kan mäta om den får plats. {{provrummet/rummet}}"; }],
    [/andetag|andningsfrekvens|(andas|andning|flås|hässj|flämt)\w*.*(snabb|fort|tung|vila|sover|sömn|mycket|normal|ofta|ansträng)|(snabb|fort|tung|ansträng|normal)\w* .*(andas|andning|flås|hässj|flämt)/, function (q) { var c = spOf(q) && spOf(q) !== cur().species ? T.petFor(spOf(q)) : cur(); if (/kvävs|kippar|blå tunga|svimma|kollaps/.test(q)) return ""; return "I vila och i sömn tar hundar och katter normalt 15–30 andetag i minuten. Räkna när " + (c && !c.ex ? c.name : "husdjuret") + " sover, i Hälsodagboken tar det en halv minut. Är det över 30 flera gånger ringer du veterinären. Är andningen ansträngd, eller är tandköttet blekt eller blått, ringer du direkt. Att en hund flåsar efter lek eller i värme är normalt, men en katt ska inte flåsa i vila. {{omsorg/dagbok}}"; }],
    [/färgblind|färgseende|(vilk|vad|hur|kan|ser).*(färg|färger).*(hund|katt|husdjur|ser\b|se\b|syns)|(ser|se) (hund|katt|min|vår)\w* .*färg|(hund|katt)\w* .*(ser|se) .*(färg|rött|blått|grönt|gult|mörk|i mörkret)|mörkerse|(färg|boll|leksak).*(syns|ser) (bäst|bra)|djurögon/, function (q) { if (/djurpass|sida|knapp|tema|päls/.test(q)) return ""; var sp = spOf(q) || cur().species; return T.synSvar(sp, cur()); }],
    [/åksjuk|(bil|åka|åker|resa).*(dåligt|illa|kräk|rädd|orolig|stressad|gnäll|pip)/, function () { return "Vänj i små steg: sitt först i en stillastående bil med godis och åk sedan korta svängar till något roligt. Ge ingen stor måltid precis innan och stanna ungefär varannan timme. Blir husdjuret ändå åksjukt eller mycket oroligt kan veterinären ge råd. {{journal/resa}}"; }],
    [/dagbok|(skriva|anteckna|hålla koll|minnas).*(symtom|klåd|kräk|medicin|sjukdom|mår)/, function () { return "I Hälsodagboken under Omsorg skriver du upp klåda, kräkningar, hälta, medicin och veterinärbesök med datum. Du ser hur ofta det händer och kan dela dagboken med veterinären eller skriva ut den. {{omsorg/dagbok}}"; }],
    [/\d\s*(minus)?\s*(°|grader)|(minus|-)\s*\d+|behöver.*(täcke|jacka|tröja|kläder)|(täcke|jacka|tröja|promenad|gå ut).*(i dag|idag|ikväll|i morgon|imorgon)|(för|hur) (kallt|varmt).*(gå ut|promenad|ute|hund|katt)/, function (q) {
      if (/bil(en)?\b|tvätt|tork|kropp|feber|vilke[nt]|vilka|storlek|kosta|pris|bad\b|vatten/.test(q)) return "";
      var c = spOf(q) && spOf(q) !== cur().species ? T.petFor(spOf(q)) : cur(), m = q.match(/(minus|-|−)?\s*(\d{1,2})\s*(minus)?\s*(°|grader|minus|plus)?/), t = m && (m[1] || m[3] || m[4]) ? (m[1] || m[3] || /minus/.test(m[4] || "") ? -1 : 1) * m[2] : null;
      return (t == null || t > 45 || t < -45 ? "Det beror på vädret och på päls, storlek och ålder. Promenadkollen väger ihop det och säger om " + c.name + " behöver täcke, regnjacka, reflex eller svalka i dag." : T.promenadSvar(t, c) + " Vind och väta gör skillnad, så kolla dagens väder i Promenadkollen.") + " {{promenadkollen}}";
    }],
    [/fryser|för kallt/, function (q) { return spOf(q) === "katt" ? "" : "Hunden fryser om den darrar, lyfter på tassarna, kryper ihop eller vill vända hem. Små, korthåriga, unga och gamla hundar fryser först. Då hjälper ett täcke som når från halsen till svansroten och täcker magen. {{journal/vinter}} [[rimfrost-tacke]]"; }],
    [/(byter|tappar).*tänder|tandömsning|tandbyte/, function () { return "Valpar byter tänder från ungefär fyra till sex månaders ålder, och kattungar ungefär samtidigt. Då kliar det, så ha något mjukt att tugga på framme och undvik hård dragkamp. Sitter en mjölktand kvar bredvid den nya ska veterinären titta på det. [[knut-rep]]"; }],
    [/vaccin/, function () { return "Valpar och kattungar brukar få sin första vaccination vid ungefär åtta veckor och en påfyllning vid tolv. Därefter bestämmer veterinären hur ofta det behövs. Titta i vaccinationskortet du fick av uppfödaren, och lägg en påminnelse i din kalender. {{omsorg}}"; }],
    [/kattunge.*(ute|gå ut)|släppa ut katt/, function () { return "Vänta tills kattungen är vaccinerad, ID-märkt, registrerad och kastrerad. Många väntar till den är minst ett halvår. Börja med korta stunder i sele eller tillsammans med dig, och gärna precis före maten så att den vill in igen. {{journal/idmark}} [[tur-kattsele]]"; }],
    [/(hund|katt|päls)?hår (i|på)|hårig(a)? (soffa|möbler)/, function () { return "Borsta husdjuret ofta, helst utomhus, så hamnar mindre hår inne. Lägg en egen filt eller bädd på favoritplatsen och tvätta den varje vecka. På möbler fungerar en fuktig gummihandske bra: dra åt ett håll, så rullar håren ihop sig."; }],
    [/balkong/, function () { return "Nät runt hela balkongen är säkrast, för katter kan falla när de jagar något. Utan nät ska katten ha sele och koppel och aldrig vara där ensam. Vänj den vid selen inne först. [[tur-kattsele]]"; }],
    [/törstig/, function () { return "Dricker husdjuret tydligt mer än vanligt i flera dagar, utan värme eller torrfoder som förklaring, ska veterinären titta på det. Skriv gärna upp hur mycket det blir per dygn innan du ringer, och ta aldrig bort vattnet."; }],
    [/äter.*bajs|bajs.*äter/, function () { return "Det är vanligt, särskilt hos unga hundar, och oftast en vana mer än en sjukdom. Plocka upp direkt, träna på att lämna och belöna när hunden kommer till dig i stället. Ta upp det med veterinären om det börjar plötsligt, eller om hunden också går ner i vikt eller har lös mage. [[bajspasar]]"; }],
    [/katt.*(klöser|river|biter) (på )?(mig|oss|barn)/, function () { return "Oftast är det lek som gått för långt eller en katt som fått nog. Lek med vippa i stället för händer, sluta klappa när svansen börjar piska och låt katten gå undan. Kommer det plötsligt hos en vuxen katt kan den ha ont, så kontakta veterinären. [[fjader-vippa]]"; }],
    [/(byt|ändra|fel).*(storlek)|storleksbyte/, function () { return "Första storleksbytet per produkt är gratis. Gå till Ordrar och byten, välj ordern och den nya storleken. Du får en returetikett via mejl, och vi skickar den nya storleken samma dag som returen skannas in. {{ordrar}}"; }],
    [/(ändra|avbeställ|avboka|annullera|lägga till).*(order|beställning|köp|adress)/, function () { return "Mejla " + MAIL + " med ordernumret så snart du kan, så ändrar vi om paketet inte har hunnit packas. Har det redan skickats kan du byta storlek eller ångra köpet när det har kommit fram. {{ordrar}} {{angra}}"; }],
    [/norge|danmark|finland|utomlands.*(skick|lever|frakt)|(skick|lever|frakt).*utomlands|till (annat|andra) l(a|ä)nd|åland/, function (q) { return /skick|lever|frakt|beställ|köp|handla/.test(q) ? "Nej, vi skickar bara inom Sverige. Du kan beställa från ett annat land om paketet ska till en svensk adress. {{villkor}}" : ""; }],
    [/rabattkod|kampanjkod|rabatt|\brea\b|erbjudande/, function () { return "Jag har ingen rabattkod att dela ut. Fri frakt får du när varorna kostar " + T.FREE + " kr eller mer, och första storleksbytet är alltid gratis." + (T.has("poang") ? " Du samlar också 1 poäng per 10 kronor, och 500 poäng ger ett porträtt på köpet." : "") + " Spara en produkt i önskelistan, så ser du om priset sjunker. {{onskelista}}"; }],
    [/\bring(a|er)?\b.*(er|mig|oss|ni)\b|ni ringa|telefon(nummer)?\b|prata med (en )?(människa|person|någon)|öppettider|när har ni öppet/, function (q) { return /borta|försv|bricka|gravera/.test(q) ? "" : "Vi har ingen telefon, men jag svarar direkt dygnet runt. Gäller det en order mejlar du " + MAIL + " med ordernumret, så svarar vi inom ett dygn på vardagar. {{kundservice}}"; }],
    [/(spar|lagr|använd|händer|raderas).*(bild|foto)|(bild|foto).*(spar|lagr|raderas|privat|säker)/, function () { return "Foton du laddar upp används bara för dina egna förhandsvisningar och raderas efter 30 dagar. Bilder du själv sparar i Mina bilder ligger kvar tills du tar bort dem. Du kan radera allt under Villkor, Integritet. {{villkor}}"; }],
    [/vad heter (ni|butiken|företaget)|vilka är ni|vem äger|vem står bakom|om tufsa/, function () { return "Butiken heter Tufsa och säljer tillbehör till hundar och katter. Jag heter Nosa och är AI-assistenten. Idén är enkel: du ska se att saken passar ditt husdjur innan du köper. {{om}}"; }],
    [/(tvätta|tvättar|tvättas|rengör).*(sele|halsband|koppel|täcke|jacka|väst|bädd|tröja|bandana|leksak|skål)/, function (q) { return /bädd/.test(q) ? "Överdraget på Moln hundbädd går att ta av och tvätta i 40 grader. För andra bäddar gäller skötselrådet på produktsidan. Dammsug bädden någon gång i veckan, så håller den sig fräsch längre. [[moln-badd]]" : /skål/.test(q) ? "Diska skålen varje dag. Sten keramikskål tål diskmaskin. [[sten-skal]]" : "Följ alltid skötselrådet på plaggets etikett. Som regel räcker det att borsta bort torr smuts och handtvätta i ljummet vatten med milt tvättmedel. Skölj noga, knäpp spännena och låt det lufttorka, inte i torktumlare."; }],
    [/vad är (en )?(y-sele|ysele)|y-sele eller|skillnad.*sel(e|ar)/, function () { return "En Y-sele är formad som ett Y över bröstet. Remmarna går på var sida om bogen, så att frambenen kan röra sig fritt och trycket hamnar på bröstbenet i stället för halsen. En kliv-i-sele passar hundar som inte vill få något över huvudet. [[nord-sele]] [[stig-sele]] {{provrummet}}"; }],
    [/sele.*(drar|dra)\b|(drar|dra)\b.*sele/, function () { return "Till en hund som drar passar en Y-sele med fäste fram på bröstet. Då vänds hunden mot dig när den drar, utan tryck mot halsen. Selen löser inte allt: stanna när kopplet sträcks, gå vidare när det slaknar och belöna när hunden går bredvid. [[nord-sele]]"; }],
    [/(behöv|måste|ska).*(katt|hund).*halsband|(sele eller halsband|halsband eller sele)/, function (q) { return spOf(q) === "katt" ? "Nej, en innekatt behöver inget halsband. Går katten ute kan det vara bra, men då med säkerhetsspänne som löser ut om den fastnar. ID-märkningen är viktigast: halsbandet kan försvinna, men det gör inte chippet. [[pling-halsband]] [[id-bricka]]" : "Det går bra med båda. Halsbandet är praktiskt för ID-brickan och korta turer. Drar hunden, eller är den liten eller ung, är en sele skonsammare för halsen. [[nord-sele]] [[fjall-halsband]]"; }],
    [/(hur ofta|hur många gånger).*(gå ut|rasta|ute|promenad|kissa)|rasta/, function (q) { return spOf(q) === "katt" ? "" : "Jordbruksverket säger att hundar bör rastas minst var sjätte timme på dagen, och valpar och äldre hundar oftare. Hunden ska också få komma ut och röra på sig varje dag. De flesta mår bra av en längre promenad och ett par kortare, plus något att klura på. [[led-koppel]]"; }],
    [/valp.*ensam|ensam.*valp/, function () { return "En liten valp ska inte lämnas ensam på riktigt förrän den har tränat. Börja med några sekunder i ett annat rum och öka sakta under flera veckor. En valp behöver dessutom komma ut mycket oftare än var sjätte timme, så ordna med hundvakt när du är borta. {{journal/valp}} [[slick-matta]]"; }],
    [/ensam/, function (q) { return spOf(q) === "katt" ? "En vuxen katt klarar en arbetsdag om den har vatten, ren låda och något att klättra på. Ska du vara borta över natten behöver någon titta till katten minst två gånger om dagen. Gör gärna ett vaktkort till den som hjälper dig. {{omsorg}}" : "Räkna med högst en halv arbetsdag åt gången, och aldrig mer än sex timmar utan rast på dagen. En hel dag ensam är för länge. Träna i små steg: gå ut en minut, kom tillbaka lugnt och öka sakta. Ge något att göra, som en slickmatta. [[slick-matta]] [[studs-boll]]"; }],
    [/(när|hur gammal).*(hund|valp|katt).*(vuxen|utvuxen|färdigväxt)|slutar.*växa|växer.*klart/, function (q) { return spOf(q) === "katt" ? "De flesta katter är vuxna vid ungefär ett år. Stora raser som maine coon kan växa i tre till fyra år." : "Små hundar är ofta utvuxna vid 10–12 månader, mellanstora runt ett år och stora raser först vid 18–24 månader. Tills dess behöver selen kollas ofta. Lägg in födelsedagen i Djurpasset, så räknar vi ut när det är dags för nästa storlek. {{djurpasset}}"; }],
    [/människoår|hundår|kattår/, manAr],
    [/(chip|id-märk|märka|registrer).*(katt|hund|lag|måste)|(lag|måste).*(chip|märk|registrer)/, function () { return "Ja, det är lag på det för både hund och katt, även innekatter. Husdjuret ska vara märkt och stå i Jordbruksverkets register med dig som ägare. Kravet för katter kom 2023. Kontrollera också att ditt telefonnummer stämmer. {{journal/idmark}}"; }],
    [/försäkr/, function () { return "Det finns inget krav på försäkring, men veterinärvård kan bli dyr och de flesta har en. Teckna den gärna medan husdjuret är ungt och friskt. Jämför högsta ersättning per år, självrisken och vilka sjukdomar som undantas, eftersom det skiljer mycket mellan bolagen."; }],
    [/rumsren|kissar inne|bajsar inne/, function (q) { return spOf(q) === "katt" ? "" : "Ta ut valpen direkt när den har sovit, ätit eller lekt, och minst varannan timme däremellan. Gå till samma plats, vänta lugnt och beröm direkt när den är klar. Händer det en olycka inne torkar du upp utan att skälla. De flesta behöver några månader på sig. {{journal/valp}} [[bajspasar]]"; }],
    [/valp.*(trapp)|trapp.*valp/, function () { return "Undvik trappor de första månaderna och bär valpen när det går. Lederna är inte färdiga, och särskilt stora raser är känsliga. Korta trappor med bra fäste kan ni träna lugnt på senare. Fråga veterinären om vad som gäller för just din ras."; }],
    [/valp.*(promenad|motion|gå\b)|(promenad|motion).*valp/, function () { return "Tänk korta turer där valpen får nosa i sin egen takt, hellre flera små än en lång. Låt den vila när den sätter sig, och undvik långa joggingturer tills den är färdigväxt. Lek och korta träningspass tröttar minst lika mycket. {{journal/valp}} [[stig-sele]]"; }],
    [/(valp|hund).*(bit(s|er)|nafsa)|(bit(s|er)|nafsa).*(valp|händer)/, function () { return "Valpar utforskar med munnen. Avbryt leken lugnt varje gång tänderna träffar huden, vänta några sekunder och erbjud något de får bita på. Se också till att valpen får sova ordentligt, för trötta valpar bits mer. Biter en vuxen hund på allvar ska du kontakta veterinär och en hundpsykolog eller instruktör. [[knut-rep]]"; }],
    [/hopp(ar|a) (på|upp)/, function () { return "Hunden hoppar för att få kontakt. Vänd dig bort och var tyst tills alla fyra tassarna är i golvet, och hälsa lugnt då. Be gäster göra likadant, annars lönar det sig ändå. Belöna gärna med en godisbit nere vid golvet. [[lax-godis]]"; }],
    [/hur mycket sover|sover (så )?mycket|sova hela/, function (q) { return spOf(q) === "katt" ? "Katter sover ofta 12–16 timmar per dygn, och äldre katter ännu mer. Sover katten plötsligt mycket mer än vanligt, eller gömmer den sig, ska veterinären titta på den. [[bulle-badd]]" : "Vuxna hundar sover ofta 12–14 timmar per dygn och valpar upp till 18–20. En egen plats där ingen stör gör stor skillnad. Sover hunden plötsligt mycket mer än vanligt ska veterinären titta på den. [[moln-badd]]"; }],
    [/(hur mycket).*(dricka|vatten)|dricker (så )?mycket/, function (q) { return /dricker/.test(q) ? "Dricker husdjuret tydligt mer än vanligt i flera dagar, utan värme eller torrfoder som förklaring, ska veterinären titta på det. Skriv gärna upp hur mycket det blir per dygn innan du ringer." : "Ha alltid friskt vatten framme. Som riktmärke dricker en hund omkring en halv deciliter per kilo och dygn, mer när det är varmt eller om den äter torrfoder. Katter dricker mindre och mår bra av våtfoder. [[sten-skal]]"; }],
    [/lukta.*(mun|andedräkt|käft)|(andedräkt|mun).*(lukta|illa)/, function () { return "Dålig andedräkt beror oftast på tandsten eller inflammation i tandköttet. Låt veterinären titta i munnen, särskilt om husdjuret tuggar försiktigt eller dreglar. Vänj sedan husdjuret vid tandborstning, helst varje dag, med tandkräm gjord för husdjur."; }],
    [/hund(ar)?.*(och|med).*katt|katt(er)?.*(och|med).*hund/, function (q) { return /ihop|tillsammans|vän|komma överens|introduc|presenter|bo\b/.test(q) ? "Ja, det går ofta bra om de får lära känna varandra långsamt. Låt dem först lukta på varandras saker, sedan ses genom en grind med hunden i koppel. Katten behöver alltid en väg upp högt och ett rum där hunden inte kommer in. Räkna med veckor, inte dagar. [[klatter-hylla]]" : ""; }],
    [/hundben|köttben|kycklingben|kokta ben|grillben/, function () { return "Kokta och stekta ben ska du aldrig ge, för de splittras och kan skada mage och tarm. Ge ett tuggben i stället, stort nog att inte sväljas helt, och håll uppsikt. Har hunden svalt ett ben ringer du veterinären. [[hjort-tuggben]]"; }],
    [/(köpa|behöver|handla|skaffa).*kattunge|kattunge.*(köpa|behöver)/, function () { return "Börja med det viktigaste: kattlåda och sand, klösträd, skålar, en mjuk bädd och en leksak att jaga. Håll dig till samma foder som uppfödaren använde de första veckorna. Kattungestart sätter ihop paketet åt dig. {{start}} {{journal/kattunge}} [[stubbe-klostrad]] [[klump-kattsand]] [[fjader-vippa]]"; }],
    [/(gnäller|gråter|ylar|ligger vaken|sover inte).*(natt)|natt.*(gnäller|gråter|ylar|vaken)/, function (q) { return spOf(q) === "katt" ? "Katter är mest vakna i gryning och skymning. Lek ordentligt på kvällen och ge mat precis innan du lägger dig. Svara inte på jamandet mitt i natten, då lär sig katten att det lönar sig. Börjar det plötsligt hos en äldre katt ska veterinären titta på den. [[fjader-vippa]]" : "Låt valpen sova nära dig de första veckorna, så att den känner sig trygg. Gå ut och kissa precis före läggdags, håll det mörkt och tyst om den vaknar och flytta bädden steg för steg när det fungerar. {{journal/valp}} [[moln-badd]]"; }],
    [/klimakompens|hållbar|återvun|miljövän/, function () { return "Materialet står på varje produktsida, till exempel återvunnen polyester i Nord Y-sele. Mest gör det att köpa rätt storlek från början, så att inget behöver skickas fram och tillbaka. {{storleksguiden}}"; }]
  ];
  var VET = /svald|svalt|(satt|fastnat|fast|sitter) (fast )?i (halsen|svalget)|kvävs|kräk|spy[re]|diarr|\bhalt\b|hälta|andnöd|andas tungt|flämtar|förgift|ätit choklad|åt choklad|druv|russin|xylitol|blöder|blod i|kramp|svull|feber|är slö|verkar slö|äter inte|dricker inte|\bdos\b|dosering|\bmg\b|tablett|ormbett|huggorm|getingstick|bistick|skadat sig|skadad|har ont|haltar|medvetslös|krampar|kissar blod|bajsar blod|vill inte (äta|dricka)|slutat (äta|dricka)|alvedon|ipren|panodil|paracetamol|ibuprofen|ibumetin|värktablett|läkemedel|ge .*medicin|uppsväld|magomvridning/i;
  /* akutlägen: ett eget, kortare besked som börjar med vad man ska göra. Dåtid används för fall och bett, så att "kan katten ramla?" inte larmar. */
  var AKUT = new RegExp(["kippar|(får|fick) (ingen|inte|knappt) luft|andas (inte|knappt|konstigt|ansträngt)|slutat andas|svimma|kollaps|medvetslös|livlös|okontaktbar|apatisk|drunkn|elstöt|brännskad",
    "blå(tt|a)? (tunga|tandkött|slemhinn)|(tunga|tandkött|slemhinn)[a-zåäö]* (är|blir|blev|ser) ([a-zåäö]+ )?(blå|vit|blek|grå|lila)|(vit|blek|blå|grå)[a-zåäö]* tandkött",
    "(kan|får|lyckas|vill) inte (att )?(kissa|bajsa|föda)|inget kiss|försöker (att )?kissa|kissar inte|inte kissat|inte fram (valp|kattung)",
    "påkör|blivit körd|(ramlade|ramlat|trillade|trillat|föll|fallit|hoppade|hoppat) (ner |ned |ut )?(från|ur|genom) ",
    "råttgift|musgift|snigelgift|snigelmedel|glykol|kylarvätska|(fått|fick|satt|satte|slickat|slickade) i sig|(ätit|åt|tuggat|tuggade|druckit|drack)( [a-zåäö]+){0,3} (gift|medicin|svamp|lilj|rengöring|diskmaskin|tändvätsk|batteri|snus|nikotin|cannabis)",
    "\\bbiten\\b|orm[a-zåäö]* (bet|har bitit)|\\bbet (min|vår|hunden|katten)|uppblåst|spänd mage|magen är (hård|spänd|stor)|försöker (att )?(kräk|spy)",
    "(hund|katt|valp|kattung|husdjur|han|hon|bamse)[a-zåäö]*( [a-zåäö]+){0,3} (vinglar|raglar|vinglig|ostadig)|släpar( på)? (bak|fram|ena )?(ben|bak)|förlam|kan inte (resa sig|stå|gå)\\b",
    "blöda|blödning|överhett|värmeslag|(hund|katt|valp|kattung|husdjur|tik)[a-zåäö]* (är|verkar|blev|har blivit) (jätte|väldigt |mycket |riktigt |akut )(dålig|sjuk)(?! på)|mår (jätte|väldigt |mycket |riktigt )dåligt",
    "inte (har )?(ätit|druckit)|fastnat( [a-zåäö]+){0,3} (hals|svalg)|\\bsmärt(a|or)\\b|brutit( [a-zåäö]+){0,2} ([a-zåäö]*ben|[a-zåäö]*benet|tass|tassen|svans|svansen|käken)\\b|brutet ben|benbrott|(kall|slapp) och slö|slö och (kall|slapp)"].join("|"), "i"), LUGN = /undvik|förebygg|förhindra|skydda|ramla(de|t)? .*(hylla|klösträd|paket)|(hylla|hyllan|klösträd|klösträdet|paketet|brickan|lampan) (har )?(ramla|trilla|föll|fallit)/i;
  function akut(q) { return AKUT.test(q) && !LUGN.test(q); }
  var AKUTMSG = "Ring veterinären nu.\n\nDet här kan vara akut, så vänta inte för att se om det går över. Ring närmaste djursjukhus eller din veterinär och berätta vad som har hänt och när. På kvällar, nätter och helger ringer du ett djursjukhus med akutmottagning.\n\nHar husdjuret fått i sig något tar du med förpackningen eller en bild på den. Få det inte att kräkas på egen hand. Jag är en AI och kan inte bedöma symtom.";
  var VETMSG = "Det där behöver en veterinär bedöma, och ju tidigare desto bättre. Jag är en AI och kan inte bedöma symtom, ställa diagnos eller ge doser.\n\nRing din veterinär, en digital veterinärtjänst eller närmaste djursjukhus. Vid andningsproblem, kramper, misstänkt förgiftning, uppsvälld mage eller kraftig blödning: åk in akut.\n\nNär det lugnat sig hjälper jag gärna till med annat.";
  var KB = [
    /* butiken och verktygen */
    [["djurpass", "pass\\b", "mitt (hus)?djur", "lägga in", "flera (hus)?djur"], "Djurpasset är ditt husdjurs profil: ras, vikt, mått, allergier, födelsedag och foto. Fyll i det en gång, så väljer butiken rätt storlek överallt och varnar för innehåll ditt husdjur inte tål. Du kan lägga in flera husdjur, både hundar och katter, och byta mellan dem med bilden uppe till höger. {{djurpasset}}"],
    [["provrum", "studion", "ai-bild", "egen bild", "eget foto", "ladda upp", "före och efter", "prova färg", "färger på"], "I Provrummet byter du plagg och färg på ett exempeldjur, eller lägger in ett foto av ditt eget husdjur. " + (T.passa && T.passa.kan() ? "Tufsa hittar nacke, bröst och rygg på fotot, så att plagget formas efter kroppen. Du kan dra i prickarna om något ligger fel. På ett foto från sidan går alla plagg att prova. På ett foto framifrån går det med selar, halsband, bandana och namnbricka." : "Dra några prickar på plats, så formas selen eller täcket efter kroppen och sitter rätt även när du byter plagg och färg.") + " Sedan visar butiken plaggen på ditt husdjur. Tryck på Spara bilden, så ligger före och efter i Mina bilder. Där kan du jämföra, dela, ladda ner och köpa. {{provrummet}}"],
    [["sniffa", "svep", "swipe", "swipea", "tinder", "gilla produkter"], "I Sniffa sveper du bland produkter som passar ditt husdjur, i rätt storlek. Svep höger för att spara i önskelistan, vänster för nej tack och uppåt för att lägga i varukorgen. Dubbeltryck eller svep nedåt när du älskar något, så sparas det och vi säger till om priset sjunker. Tryck en gång på kortet för att läsa mer. Spela Dagens 10 för en ny kortlek varje dag, avgör en Duell där vinnaren stannar kvar, eller skicka dina favoriter till en vän och se vad ni båda gillar. Ju mer du sveper, desto bättre lär sig Tufsa din smak, och efter sex favoriter får ditt husdjur en egen stilprofil. Allt sparas på din profil. {{sniffa}}"],
    [["dela önskelista", "dela min önskelista", "önskelista till", "julklapp", "julklappar", "present till min hund", "present till min katt", "önskar sig"], "Under Mitt konto, Önskelista, trycker du på Dela önskelistan. Du får en länk som du skickar till familj och vänner. De ser listan med storleken redan vald efter ditt husdjurs mått och kan köpa något som present med ett tryck. Det som någon redan köper markeras, så att samma sak inte köps två gånger. {{onskelista}}"],
    [["dagens 10", "duell", "matcha med en vän", "stilprofil", "stilkort", "märken", "svit", "dagar i rad", "älskar"], "Det finns i Sniffa. Dagens 10 är tio nya kort varje dag, och sviten räknar hur många dagar i rad du har sniffat. I Duell väljer du mellan två produkter, och vinnaren stannar kvar tills sju dueller är avgjorda. Med en vän skickar du en länk med dina favoriter, din vän sveper samma kort och ni ser vad ni båda gillar. Älskar sparar produkten och bevakar priset. Efter sex sparade favoriter får husdjuret en stilprofil som du kan spara som bild. {{sniffa}}"],
    [["prova hemma", "får plats", "i rummet", "rumsprov", "skala"], "I Provrummet, under I rummet, ser du bäddar, klösträd och skålar hemma hos dig i rätt skala. Lägg ett A4-papper på golvet och ta en bild. Tufsa hittar pappret och räknar ut hur stort allt är, så storleken stämmer var i rummet du än ställer produkten. Har du inget papper drar du en linje över till exempel en dörr. Då ser du om den får plats. {{provrummet/rummet}}"],
    [["mäta", "mäter", "måttband", "bröstomfång", "halsomfång", "vilken storlek", "storleksguide", "mellan två storlekar"], "Mät bröstomfånget runt den bredaste delen av bröstkorgen, strax bakom frambenen, och halsen där halsbandet sitter. Lägg till två fingrar så att det inte blir för tajt. Hamnar du mellan två storlekar säger vi det, och första storleksbytet är alltid gratis. {{storleksguiden}} {{djurpasset}}"],
    [["omsorg", "vaktkort", "hundvakt", "kattvakt", "påminnels", "kalender"], "Under Omsorg gör du ett vaktkort till hund- eller kattvakten med mat, rutiner och nödkontakter, lägger påminnelser om klor, fästingar och vaccin i din kalender och har en färdig efterlysning om husdjuret skulle försvinna. {{omsorg}}"],
    [["borta", "försvunnen", "försvunnit", "sprungit", "rymt", "efterlys", "borttappad"], "Agera direkt. Gör en efterlysning med foto och telefonnummer under Omsorg och dela den i lokala grupper. Anmäl till polisen på 114 14, ring veterinärkliniker och djurhem i närheten och kontrollera att ditt nummer står rätt i ID-registret. Hundar: stanna kvar och ropa lugnt. Katter gömmer sig ofta nära hemmet, så leta i buskar och förråd när det är tyst, gärna i skymningen. {{omsorg}}"],
    [["valpstart", "kattungestart", "ny valp", "ny kattunge", "valp\\b", "valpen", "kattunge"], "Första tiden räcker det med lugn, rutiner och några få saker: en mjuk sele, ett lätt koppel, en bädd som luktar hemma, något att tugga på och skålar. Valpstart sätter ihop paketet efter storlek och boende, så du slipper köpa sådant som inte behövs. {{start}} [[stig-sele]] [[moln-badd]]"],
    [["påfyllning", "prenumer", "automatiskt", "återkommande"], T.live() && !T.has("pafyllning") ? "Under Påfyllning väljer du hur ofta godis, tuggben, påsar eller kattsand brukar ta slut. Du får en påminnelse i din egen kalender och beställer igen med ett klick. Inget skickas automatiskt. {{pafyllning}}" : "Med Påfyllning kommer godis, tuggben, bajspåsar och kattsand av sig själva var 2:a, 4:e, 6:e eller 8:e vecka. Vi mejlar tre dagar före varje leverans, och du pausar, hoppar över eller avslutar med ett klick. Ingen bindningstid. {{pafyllning}}"],
    [["presentkort", "\\bpresent(er)?\\b", "presenten", "gåva", "ge bort"], T.live() ? "Dela husdjurets önskelista med den som vill ge något. Då ser hen rätt storlek direkt." + (TS.gift ? " Vi har också presentkort som kommer via e-post. {{presentkort}}" : "") + " {{onskelista}}" : "Ett presentkort kan vara på valfritt belopp mellan 100 och 5 000 kr, med din egen hälsning. Det gäller i två år i hela butiken och skickas via e-post direkt. Graverade ID-brickor och porträtt är också populära presenter. {{presentkort}} [[id-bricka]]"],
    [["retur", "returnera", "ångra", "öppet köp", "ångerrätt", "ångerblankett", "skicka tillbaka", "pengarna tillbaka"], "Du har 14 dagars ångerrätt från dagen du tog emot varan, och 30 dagars öppet köp på oanvända varor. Ångra köpet med ångerblanketten, där du väljer order och varor, eller mejla " + MAIL + ". Personliga produkter som gravyr och porträtt, och godis med bruten försegling, kan inte returneras. Fel storlek? Första storleksbytet är gratis: du startar det under Ordrar och byten. {{angra}} {{ordrar}}"],
    [["byta storlek", "byt storlek", "fel storlek", "passformsgaranti", "för liten", "för stor"], "Första storleksbytet per produkt är gratis. Gå till Ordrar och byten, välj ordern och den nya storleken. Vi skickar returetiketten och den nya storleken samma dag som returen skannas in. {{ordrar}}"],
    [["spåra", "var är mitt paket", "mitt paket", "ordern", "min order", "leveransstatus"], "Under Ordrar och byten följer du paketet steg för steg och kan byta storlek själv. Gäller det något annat med ordern, mejla " + MAIL + " med ordernumret, så svarar vi inom ett dygn på vardagar. {{ordrar}}"],
    [["betal", "swish", "klarna", "\\bkort\\b", "kortet", "faktura", "delbetal"], "Du betalar med Swish, Klarna eller kort. Med Klarna kan du välja faktura eller delbetalning. Priserna är i kronor inklusive moms."],
    [["poäng", "bonus", "rabatt", "lojalitet"], !T.has("poang") ? "Vi har inget poängprogram just nu. Fri frakt får du när varorna kostar " + T.FREE + " kr eller mer, och första storleksbytet är gratis. {{butik}}" : "Du får 1 poäng per 10 kronor du handlar för. 500 poäng ger ett porträtt på köpet. Poängen syns på ditt konto. {{konto}}"],
    [["dela bild", "dela före", "skicka bild", "mina bilder", "sparade bilder", "hitta bilder"], "Dina sparade bilder ligger under Mitt konto, Mina bilder. Dra i mitten för att jämföra före och efter. Med Dela skickar du ett kort med båda bilderna, och Ladda ner sparar det på telefonen eller datorn. {{konto}}"],
    [["logga ut", "loggar ut", "delad dator", "någon annans dator"], "Logga ut under Mitt konto, Uppgifter. Då döljs dina Djurpass, bilder, sökningar och önskelistan för nästa person. När du loggar in igen är allt tillbaka. {{konto}}"],
    [["konto", "logga in", "skapa konto", "registrera", "lösenord", "synka"], "Med ett Tufsa-konto finns Djurpasset, önskelistan och ordrarna samlade, tillsammans med bilderna du har sparat på den här enheten. Det tar en halv minut att skapa. {{konto}}"],
    [["önskelist", "spara produkt", "bevaka", "prisbevakning", "tillbaka i lager"], "Tryck på hjärtat på en produkt så hamnar den på önskelistan. Där kan du bevaka pris och lager, så säger vi till när den blir billigare eller kommer tillbaka. {{onskelista}}"],
    [["kontakt", "mejl", "e-post", "maila", "support", "kundtjänst", "kundservice", "människa", "ringa er", "ring er", "ringa till er", "ert telefonnummer", "ert nummer", "prata med någon"], "Jag svarar direkt, dygnet runt. Gäller det en order eller något jag inte kan lösa, mejla " + MAIL + " och skriv gärna ordernumret, så svarar vi inom ett dygn på vardagar. Det vanligaste fixar du själv under Kundservice. {{kundservice}}"],
    [["foder", "torrfoder", "våtfoder", "säljer ni mat", "hundmat", "kattmat", "säljer ni .*mat"], "Vi säljer inte foder än, men godis och tugg finns. Välj ett helfoder som är märkt som fullständigt för ditt husdjurs ålder och storlek, och följ utfodringstabellen på förpackningen som en startpunkt. Justera efter hullet: du ska kunna känna revbenen utan att trycka. {{journal}}"],
    [["integritet", "personuppgift", "gdpr", "foto sparas", "mina uppgifter", "radera", "ladda ner mina"], "Foton du laddar upp används bara för dina förhandsvisningar och raderas efter 30 dagar. Bilder du sparar i Mina bilder finns kvar tills du raderar dem. Vi säljer inga personuppgifter. Under Villkor, Integritet, laddar du ner allt vi har sparat om dig eller raderar dina foton, och under Mitt konto raderar du hela kontot. {{villkor}} {{konto}}"],
    [["nyhetsbrev", "tufsabrev", "prenumer", "avregistrer", "utskick", "e-postlista"], "Tufsabrevet kommer en eller två gånger i månaden med nyheter och tips som passar ditt husdjur. Anmäl dig längst ner på sidan eller under Mitt konto. Du bekräftar via en länk i mejlet, och varje brev har en länk för att avsluta. Du kan också avsluta direkt i sidfoten."],
    [["slut i lager", "slutsåld", "när kommer", "finns inte i min storlek", "restnoterad"], "Är en storlek slut blir knappen på produktsidan Säg till när den finns. Tryck på den, så mejlar vi en gång när just den storleken är tillbaka. Det är inget nyhetsbrev. Bevakningen syns också i önskelistan."],
    [["omdöme", "recension", "betyg", "stjärnor", "vad tycker andra"], "Omdömena på Tufsa kommer bara från verifierade köp. Betyget står under priset på produktsidan."],
    [["cookie", "spårningscookie", "statistik", "\\blagring"], "Tufsa använder inga cookies för spårning eller annonser. Sidan sparar bara det som behövs i din webbläsare, som varukorg, Djurpass och inloggning. Lägger vi till statistik frågar vi först. {{villkor}}"],
    [["organisationsnummer", "org.nr", "orgnr", "företagsuppgift", "vem driver", "vilket företag"], "Tufsa drivs av Tufsa AB. Organisationsnummer och adress står i sidfoten och under Villkor, Företaget. Frågor mejlar du till " + MAIL + ". {{villkor}}"],
    [["tillgänglighet", "skärmläsare", "tangentbord", "synskad", "förstoring"], "Sidan går att använda med tangentbord, skärmläsare och förstoring, och svepen i Sniffa går också att göra med knappar. Fungerar något inte, mejla " + MAIL + ", så hjälper vi dig. {{tillganglighet}}"],
    [["lägsta pris", "\\brea\\b", "\\bsänkt", "prisfall", "jämförpris", "ordinarie pris"], "Sänker vi ett pris visar vi det lägsta pris varan haft de senaste 30 dagarna bredvid, så att du ser vad sänkningen är värd. Bevaka en produkt i önskelistan, så säger vi till när priset sjunker. {{onskelista}} {{villkor}}"],
    [["vem är du", "vad är nosa", "vad kan du", "är du en ai", "är du människa", "robot"], "Jag är Nosa, Tufsas AI-assistent. Jag kan butiken utan och innan: produkter, storlekar, frakt, retur och alla verktyg. Jag svarar också på allmänna frågor om kost, skötsel, träning och beteende hos hundar och katter. Jag är ingen veterinär och ställer inga diagnoser."],
    /* djur: kost och skötsel */
    [["hund.*(äta|\\bmat\\b|maten|matas|utfodr)", "(äta|\\bmat\\b|maten|matas|utfodr).*hund", "hur mycket mat", "hur ofta.*mat"], "En vuxen hund äter oftast två mål om dagen, valpar tre till fyra. Utgå från utfodringstabellen på fodret och justera efter hullet: revbenen ska gå att känna men inte synas. Godis räknas in i dagsransonen, högst runt en tiondel. Färskt vatten ska alltid finnas. Är du osäker på vikten, be veterinären om en hullbedömning."],
    [["katt.*(äta|\\bmat\\b|maten|matas|utfodr)", "(äta|\\bmat\\b|maten|matas|utfodr).*katt", "våtmat", "katt.*vatten", "dricker för lite"], "Katter mår bra av flera små mål om dagen och av våtfoder, som ger mer vätska. Placera vattnet en bit från matskålen och kattlådan, och testa en vattenfontän om katten dricker lite. Katter behöver kött: vegetariskt foder passar inte. Mjölk ger ofta dålig mage. [[sten-skal]]"],
    [["giftig", "farlig mat", "får hund äta", "får katt äta", "choklad", "lök", "vitlök", "avokado", "liljor", "lilja"], "Giftigt för hundar och katter är bland annat choklad, vindruvor och russin, lök och vitlök, xylitol (sötningsmedel i tuggummi), alkohol och koffein. Liljor är mycket giftiga för katter, även pollen och vattnet i vasen. Har ditt husdjur ätit något av detta: ring veterinären eller djursjukhuset direkt, vänta inte på symtom."],
    [["godis", "tugg", "belöning", "tuggben", "kakor", "hundkex", "snacks"], "Godis fungerar bäst som belöning i träningen och ska räknas in i dagsransonen. Välj små bitar och se efter allergier i Djurpasset, så varnar butiken för fel innehåll. Tuggben ger sysselsättning och är bra för tänderna, men låt hunden tugga under uppsikt. [[lax-godis]] [[hjort-tuggben]]"],
    [["övervikt", "för tjock", "gå ner i vikt", "banta", "hull"], "Lägg handen platt mot sidan: revbenen ska gå att känna utan att trycka, och midjan ska synas uppifrån. För att gå ner: minska fodret med cirka tio procent, räkna in godiset och öka promenaderna eller leken gradvis. Väg varannan vecka. Låt veterinären bedöma hullet om du är osäker."],
    [["borst", "päls", "fäll", "tovor", "ryktning"], "Borsta korthåriga husdjur en gång i veckan och långhåriga flera gånger, mer under fällningen på våren och hösten. Börja med korta, lugna stunder och belöna. Tovor nära huden klipps försiktigt eller tas av en trimmare. Regelbunden borstning minskar hår i hemmet och hårbollar hos katter."],
    [["bada", "schampo", "tvätta hund"], "De flesta hundar behöver bara badas när de är smutsiga, några gånger om året. Använd schampo för hund, ljummet vatten och skölj noga. Katter tvättar sig själva och behöver sällan bad. Torka tassarna efter blöta promenader och skölj bort vägsalt på vintern. [[tassvax]]"],
    [["klo", "klor", "klipp"], "Klorna ska inte klicka mot golvet. Klipp lite i taget med en vass klotång och undvik den rosa delen med blodkärl. Vänj husdjuret med en klo i taget och godis. Katter behöver ett stadigt klösträd för att slita klorna naturligt. Lägg en påminnelse under Omsorg. {{omsorg}} [[tall-klostrad]]"],
    [["tänder", "tandborst", "tandsten", "dålig andedräkt"], "Tandborstning några gånger i veckan med tandkräm för husdjur är det bästa skyddet mot tandsten. Börja med en finger-tandborste och korta stunder. Tuggben hjälper också. Dålig andedräkt, rött tandkött eller att husdjuret tuggar på ena sidan ska veterinären titta på. [[hjort-tuggben]]"],
    [["fästing"], "Fästingar blir aktiva när det är runt fem plusgrader. Gå igenom pälsen efter promenader, särskilt huvud, öron, armhålor och ljumskar. Ta bort fästingen med en fästingplockare nära huden. Fråga veterinär eller apotek om fästingmedel som passar ditt husdjur. {{sasong}}"],
    [["varm", "värme", "sommar", "värmeslag", "bil.*varm", "kylväst"], "Hundar tål värme sämre än vi. Gå tidigt och sent, undvik varm asfalt och ha alltid vatten med. Lämna aldrig husdjuret i bilen, inte ens en kort stund. En kylväst hjälper vid aktivitet. Flämtar hunden kraftigt, dreglar mycket eller blir vinglig: kyl ner med svalt vatten och ring veterinären. [[sval-kylvast]]"],
    [["\\bkall", "kyla", "vinter", "snö", "frys", "täcke", "salt"], "Korthåriga och små hundar behöver ofta täcke när det är under noll. Vägsalt och is sliter på trampdynorna, så smörj tassarna före och skölj dem efter promenaden. Det är mörkt tidigt, så använd reflex. [[rimfrost-tacke]] [[tassvax]] [[syns-vast]]"],
    [["nyår", "fyrverk", "raket", "smäll", "åskrädd", "ljudkänslig", "rädd för ljud"], "Inför nyår: gå långa promenader tidigt på dagen, stäng fönster och dra för gardinerna, ha på radio eller tv och skapa en lugn vrå. Låt husdjuret söka tröst och trösta lugnt. Kopplet ska sitta i, eftersom rädda hundar kan rymma. Är rädslan stark, prata med veterinären i god tid. {{sasong}}"],
    [["ensam", "lämna hemma", "separation", "ylar när", "skäller när jag går"], "Träna ensamhet i små steg: gå ut en minut, kom tillbaka lugnt och öka tiden gradvis. Gör avfärder och hemkomster odramatiska. Ge något att göra, som en slickmatta eller ett tuggben, och låt hunden vara trött efter en promenad. Vuxna hundar bör inte vara ensamma mer än några timmar. [[slick-matta]] [[hjort-tuggben]]"],
    [["drar", "koppelträn", "drar i kopplet", "går fint"], "Stanna när kopplet sträcks och gå vidare när det slaknar, och belöna när hunden går bredvid dig. En Y-sele med fäste fram ger bättre styrning utan tryck mot halsen. Korta pass varje dag ger mest. [[nord-sele]] [[jogg-koppel]]"],
    [["aktiver", "uttråk", "hjärngympa", "nosarbete", "regnig dag", "inomhus"], "I Leklådan drar du ett kort och får en lek som passar. Nosarbete tröttar mer än spring. Göm godis i ett rep eller under koppar, smörj en slickmatta eller lägg ut ett spår i lägenheten. Fem till tio minuter räcker långt. Katter vill jaga: lek med en vippa i korta omgångar och avsluta med att de får fånga. {{lek}} [[slick-matta]] [[knut-rep]] [[fjader-vippa]]"],
    [["klöser", "klösa", "soffan", "möblerna"], "Katter klöser för att slita klorna och markera. Ställ ett stadigt klösträd precis vid stället katten klöser på, gärna nära där den sover, och belöna när den använder det. Det ska vara högre än katten är lång när den sträcker sig. Täck soffan tillfälligt med en filt. [[tall-klostrad]] [[stubbe-klostrad]]"],
    [["kattlåd", "kattsand", "kissar utanför", "kissar inne"], "Ha en kattlåda per katt plus en, på lugna platser och inte bredvid maten. Ta bort klumpar varje dag och byt sanden regelbundet. Kissar katten plötsligt utanför lådan kan det vara stress eller urinvägsbesvär, så låt veterinären undersöka den. [[klump-kattsand]]"],
    [["innekatt", "utekatt", "gå ut", "katt.*koppel", "kattsele"], "Innekatter mår bra med klätterhöjd, fönsterplatser och daglig lek. Vill du ta ut katten kan den vänjas vid sele: låt den ha selen på sig inne i korta stunder först och belöna. Alla katter ska vara ID-märkta och registrerade. [[tur-kattsele]] [[klatter-hylla]]"],
    [["vaccin", "avmask", "kastrer", "sterilis", "id-märk", "chip", "försäkr"], "Vaccinationsprogram, avmaskning och kastrering beror på ålder, livsstil och var ni bor, så det bestämmer du med veterinären. Alla hundar i Sverige ska vara ID-märkta och registrerade i Jordbruksverkets hundregister. Sedan 2023 ska även katter vara ID-märkta och registrerade, också innekatter. En djurförsäkring tas helst medan husdjuret är ungt och friskt. Lägg påminnelser under Omsorg. {{omsorg}}"],
    [["resa", "bilen", "åka bil", "flyg", "semester", "utomlands"], "I bil ska hunden sitta i bur eller med säkerhetssele, och katten i en transportbur. Ta pauser varannan timme och ha vatten med. Ska ni utomlands räknar Resekollen ut när chip, vaccin och pass ska vara klara. Se till att ID-brickan har rätt nummer. {{resekollen}} [[id-bricka]]"],
    [["hund och katt", "ny katt", "ny hund", "introducera", "presentera (hus)?djur", "för varandra", "vänja.*vid varandra", "komma överens", "flytt"], "Introducera husdjur långsamt: låt dem först lukta på varandras saker, sedan träffas genom en grind eller dörrspringa. Katten behöver alltid en flyktväg upp högt. Belöna lugnt beteende och ge det tid, ibland veckor. Vid flytt: ställ i ordning ett lugnt rum med husdjurets egna saker först. [[klatter-hylla]]"],
    [["äldre", "senior", "senior\\w*.*(äta|mat|foder)", "gammal hund", "gammal katt", "ålder"], "Äldre husdjur mår ofta bra av ett seniorfoder med lite färre kalorier, eftersom de rör sig mindre. De behöver mjukare liggplatser, kortare men fler promenader och regelbundna hälsokontroller hos veterinären, gärna en gång om året. Håll vikten nere, det skonar lederna. En ortopedisk bädd hjälper stela leder. [[moln-badd]]"],
    [["mjölk", "grädde", "ost\\b", "laktos"], "Vuxna katter och hundar tål oftast inte laktos, så mjölk ger lätt dålig mage. Vatten räcker. En liten bit ost som belöning går bra för de flesta hundar, men räkna in den i dagsransonen."],
    [["banan", "äpple", "morot", "gurka", "blåbär", "frukt", "grönsak", "får (hund|hundar|katt|katter) äta"], "Många hundar tål små bitar banan, äpple utan kärnhus, morot, gurka och blåbär, och det fungerar som kalorisnålt godis. Undvik vindruvor och russin, lök, vitlök, avokado och allt med xylitol. Katter behöver kött och bryr sig sällan om frukt. Är du osäker på ett livsmedel, fråga veterinären först."],
    [["inkallning", "kalla in", "kommer inte när", "lyssnar inte", "springer iväg"], "Träna inkallning där det är lugnt först: säg signalen en gång, gå baklänges och belöna rikligt när hunden kommer, gärna med något extra gott. Kalla aldrig in för att avsluta något roligt eller för att skälla. Öka svårigheten gradvis och använd en lång lina ute tills det sitter. [[led-koppel]]"],
    [["skäller", "skäll", "utfall", "reaktiv", "morrar på", "andra hundar"], "Skäller hunden på andra hundar är den ofta osäker eller för uppspelt. Håll avståndet så stort att hunden kan titta utan att reagera, belöna när den tittar lugnt och öka närheten sakta. Byt sida eller vänd hellre än att låta hunden stå och skälla. En hundinstruktör kan hjälpa er med en plan. [[nord-sele]]"],
    [["väga", "vikt\\b", "normalvikt", "hur tung"], "En vuxen huskatt väger oftast mellan 3,5 och 5 kg, större raser som maine coon mer. Hundens vikt beror helt på rasen. Titta på hullet snarare än siffran: revbenen ska gå att känna utan att trycka och midjan ska synas uppifrån. Lägg in vikten i Djurpasset, så följer butiken den. {{djurpasset}}"],
    [["äter gräs", "gräs", "äter jord", "äter bajs"], "Det är vanligt att hundar och katter äter lite gräs, och oftast ofarligt. Kräks husdjuret ofta, äter stora mängder eller verkar må dåligt ska veterinären titta på det. Se till att gräset inte är besprutat."],
    [["gravera", "gravyr", "id-bricka", "namnbricka", "bricka med", "namnskål"], "ID-brickan graveras med namn och telefonnummer, och namnskålen med husdjurets namn. Du ser gravyren direkt innan du beställer. Personliga produkter tillverkas efter beställning och skickas inom 5–8 vardagar. De kan inte returneras, men är det fel på gravyren gör vi om den. [[id-bricka]] [[namnskal]] {{personligt}}"],
    [["\\bras(en|er)?\\b", "vilken hund", "vilken katt", "skaffa hund", "skaffa katt"], "Välj ras efter hur ni lever: hur mycket tid ni har för motion, hur ni bor och om någon är allergisk. Prata med uppfödare och rasklubbar, och fundera på en vuxen omplaceringshund eller katt. Lägg sedan in husdjuret i Djurpasset, så får du rätt storlekar direkt. {{djurpasset}}"]
  ];
  var CATW = { selar: /\bsele|selar|selen\b/, halsband: /halsband/, koppel: /koppel/, tacken: /täcke|jacka|regnjack|vintertäck|tröja|fleece/, reflex: /reflex|lampa|syns/, kattmobler: /klösträd|klätt|kattmöbl|kratsträd|klösmöbel/, baddar: /bädd|säng|liggplats/, skalar: /skål/, leksaker: /leksak|boll\b|bollar|rep\b|vippa|aktiverings/, personligt: /porträtt|poster|mugg/, godis: /godis|tugg|snack/, skotsel: /tassvax|skötsel|bajspås/ };
  function norm(s) { return String(s).toLowerCase(); }
  function hasW(q, w) { return new RegExp("(^|[^a-zåäöé])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(en|ar|er|arna|erna|s)?([^a-zåäöé]|$)").test(q); }
  function namedProduct(q) {
    var best = null, bl = 0;
    D.P.forEach(function (p) {
      var n = norm(p.n), w = n.split(/[ -]/)[0];
      if (hasW(q, n) && n.length > bl) { best = p; bl = n.length; }
      else if (w.length >= 4 && !/^(graverad|porträtt|personlig)$/.test(w) && new RegExp("(^|[^a-zåäö])" + w + "([^a-zåäö]|$)").test(q) && w.length > bl) { best = p; bl = w.length; }
    });
    return best;
  }
  function prodAnswer(p, q) {
    var c = cur(), f = T.fit(p, c), out = p.n + " kostar " + kr(p.pr) + ".";
    if (p.col && p.col.length > 1) out += " Den finns i " + p.col.map(function (k) { return k.n; }).join(", ").replace(/, ([^,]*)$/, " och $1") + ".";
    if (p.sizes && p.sizes.length > 1) out += " Storlekar: " + p.sizes.join(", ") + ".";
    if (f.no) out += " Den är gjord för " + (p.a === "hund" ? "hundar" : "katter") + ", så den passar inte " + c.name + ".";
    else if (f.warn) out += " Obs: " + f.warn;
    else if (f.size) out += " För " + c.name + " blir det " + (f.size === "En storlek" ? "en storlek" : "storlek " + f.size) + "." + (f.grow ? " " + f.grow + "." : "");
    else if (f.none) out += " " + f.msg + ".";
    if (/material|gjord av|tvätt|sköt/.test(q) && p.m) out += " Material: " + p.m + ".";
    if (p.d && !/kostar|pris/.test(q)) out += " " + p.d;
    return out + " [[" + p.id + "]]";
  }
  function shipAnswer() {
    var t = T.cartTotal ? T.cartTotal() : 0, left = T.FREE - t;
    return "Frakten kostar " + T.SHIP + " kr och är fri när varorna kostar " + T.FREE + " kr eller mer. Du väljer leveranssätt i kassan: " + T.DEL.map(function (d) { return d[1].toLowerCase() + " (" + (d[2] ? "+" + d[2] + " kr" : "inget tillägg") + ", " + (d[3] === d[4] ? d[3] + " vardag" : d[3] + "–" + d[4] + " vardagar") + ")"; }).join(", ") + ". Personliga produkter tillverkas efter beställning och tar 5–8 vardagar." + (t > 0 ? (left > 0 ? " Du har " + kr(t) + " i varukorgen, så det fattas " + kr(left) + " till fri frakt." : " Din varukorg har redan fri frakt.") : "");
  }
  function breedAnswer(q) {
    var bh = A.rasIText(q), hit = bh && bh.k, sp = bh && bh.sp;
    if (!hit || !/storlek|väg|mått|stor|sele/.test(q)) return "";
    var b = bh.b, key = sp === "katt" ? "catchest" : "chest", s = T.sizeOf(key, b.ch);
    return "En vuxen " + b.n.toLowerCase() + " väger ofta runt " + String(b.w).replace(".", ",") + " kg och har ett bröstomfång kring " + b.ch + " cm" + (s ? ", vilket brukar bli storlek " + s + " i selar" : "") + ". Individer skiljer sig, så mät gärna med måttband. Lägg in husdjuret i Djurpasset, så väljs rätt storlek automatiskt. {{storleksguiden}} {{djurpasset}}";
  }
  function breedHit(q) { return A.rasIText(q); }
  function catAnswer(q) {
    var c = cur(), cat = null, sp = spOf(q), bh = breedHit(q), who = c, intro;
    Object.keys(CATW).forEach(function (k) { if (!cat && CATW[k].test(q)) cat = k; });
    if (!cat) { if (!(bh || /vad har ni|vilka produkter|sortiment/.test(q))) return ""; cat = "*"; }
    if (bh) { who = { name: "en " + bh.b.n.toLowerCase(), species: bh.sp, breed: bh.k, chest: bh.b.ch, neck: bh.b.nk, back: bh.b.bk, weight: bh.b.w, allergy: [] }; }
    else if (sp && sp !== c.species) who = null;
    var catN = cat === "*" ? "sortimentet" : (D.CATS.filter(function (x) { return x.id === cat; })[0] || { n: cat }).n.toLowerCase();
    var list = D.P.filter(function (p) {
      if (cat !== "*" && p.cat !== cat) return false;
      if (!who) return p.a === "alla" || p.a === sp;
      var f = T.fit(p, who); return !f.no && !f.warn && !f.none && (cat !== "*" || !p.studio);
    }).sort(function (a, b) { return (b.best || 0) - (a.best || 0); }).slice(0, cat === "*" ? 4 : 3);
    if (!list.length) list = D.P.filter(function (p) { return (cat === "*" || p.cat === cat) && (!sp || p.a === "alla" || p.a === sp); }).slice(0, 3);
    if (!list.length) return "Just nu har vi inget i " + catN + " för " + (sp === "katt" ? "katter" : "hundar") + ". Hela sortimentet finns i butiken. {{butik}}";
    var sz = function (p) { if (!who) return ""; var f = T.fit(p, who); return f.size && f.size !== "En storlek" ? ", storlek " + f.size : ""; };
    intro = bh ? "Till " + who.name + " passar de här i " + catN + ":" : who ? "Det här passar " + c.name + " bäst i " + catN + ":" : "Till " + (sp === "katt" ? "katter" : "hundar") + " har vi bland annat de här i " + catN + ":";
    return intro + " " + list.map(function (p) { return p.n + " för " + kr(p.pr) + sz(p) + " [[" + p.id + "]]"; }).join(", ") + "." + (bh ? " Storleken bygger på rasens typiska mått, så mät gärna ditt husdjur." : "") + " Öppna produkten för storlek och färger, eller prova den i Provrummet. {{provrummet}}";
  }

  function spOf(ql) { var bh = breedHit(ql); if (bh) return bh.sp; var k = /katt|kissen|kattunge|kattlåda|klös/.test(ql), h = /hund|valp|koppel|vovve/.test(ql); if (k && !h) return "katt"; if (h && !k) return "hund"; var c = cur(); return c && !k && !h ? c.species : ""; }
  function real(t) { return !T.live() ? t : t.replace(/\[\[([a-z0-9-]+)\]\]/g, function (m, id) { var p = T.lik(id); return p ? "[[" + p.id + "]]" : ""; }); }
  function fitSp(t, sp) { t = real(t); return sp ? t.replace(/\[\[([a-z0-9-]+)\]\]/g, function (m, id) { var p = prod(id); return p && p.a !== "alla" && p.a !== sp ? "" : m; }) : t; }
  function local(q) { var r = local0(q); if (r && r.t) r.t = fitSp(r.t, spOf(norm(q))); return r; }
  function local0(q) {
    var ql = norm(q), v = T.view(), here = v.name === "produkt" ? prod(v.arg) : null;
    /* "får hunden äta X?" besvaras ur Matkollen. Har det redan hänt gäller veterinärsvaret. */
    if (T.innehallNosa) { var inn = T.innehallNosa(String(q), spOf(ql) || cur().species); if (inn) return { t: inn.t + " {{matkollen/innehall}}", alert: inn.a ? 1 : 0 }; }
    if (T.matkoll && !/ätit|\båt\b|svalt|kräk|mår|sjuk|förgift|\bdos/.test(ql) && /(\bfår\b|\bkan\b|\btål).*(äta|dricka|\btål|smaka)|\btål\b|giftig|farlig/.test(ql) && !/hur (mycket|ofta)|när /.test(ql)) { var mk = T.matkoll(ql, spOf(ql) || cur().species); if (mk) return { t: mk.t + " {{matkollen}}", alert: mk.a ? 1 : 0 }; }
    /* har husdjuret redan ätit något farligt: säg vad det gäller och skicka vidare direkt */
    if (T.matkoll && /ätit|(^|\s)åt(\s|$)|svalt|fått i sig/.test(ql)) { var fara = T.matkoll(ql.replace(/ätit|(^|\s)åt(\s|$)|svalt|fått i sig/g, " äta "), spOf(ql) || cur().species); if (fara && fara.a) return { t: "Ring veterinären eller djursjukhuset nu och vänta inte på symtom. Berätta vad och hur mycket, när det hände och vad husdjuret väger, och ha förpackningen till hands.\n\n" + fara.t.replace(/ Har det redan hänt:.*$/, "") + " Jag är en AI och kan inte bedöma hur allvarligt det är. {{matkollen}}", alert: 1 }; }
    if (akut(ql)) return { t: AKUTMSG, alert: 1 };
    if (VET.test(ql)) return { t: VETMSG, alert: 1 };
    for (var ki = 0; ki < KB1.length; ki++) if (KB1[ki][0].test(ql)) { var ks = KB1[ki][1](ql); if (ks) return { t: ks }; }
    if (/frakt|leverans|leveranstid|när kommer|skickas|hemleverans|ombud|express|paketbox/.test(ql) && !/retur|byt/.test(ql)) return { t: shipAnswer() };
    /* "säljer ni X?" får ett rakt ja eller nej ur sortimentet */
    if (/^(säljer|har) ni |finns det |^finns /.test(ql) && T.sokP && !breedHit(ql)) {
      var sq = ql.replace(/^(säljer|har) ni|finns( det)?|någ(on|ot|ra)|\?/g, " "), nej = T.sokSaknas(sq), ssp = spOf(ql), sr = T.sokP(sq); if (ssp) sr.p = sr.p.filter(function (x) { return x.a === "alla" || x.a === ssp; });
      if (nej) return { t: "Nej, vi säljer inte " + nej + " just nu. Hela sortimentet finns i butiken. {{butik}}" };
      if (sr.t.ord.length && !sr.nara && sr.topp >= 14 && sr.p.length) return { t: "Ja. " + sr.p.slice(0, 3).map(function (x) { return x.n + " kostar " + kr(x.pr) + " [[" + x.id + "]]"; }).join(", ") + "." + (sr.p.length > 3 ? " Fler finns i butiken. {{butik}}" : "") };
      if (sr.nara && sr.p.length) return { t: "Inte precis det, men det här ligger närmast: " + sr.p.slice(0, 3).map(function (x) { return x.n + " för " + kr(x.pr) + " [[" + x.id + "]]"; }).join(", ") + ". {{butik}}" };
    }
    var p = namedProduct(ql);
    if (!p && here && /den här|denna|den\b|storlek|passar|kostar|pris|färg|material|finns den/.test(ql)) p = here;
    if (p && !/retur|byt|frakt/.test(ql)) return { t: prodAnswer(p, ql) };
    if (/^(hej|hejsan|hallå|tjena|tja|god (morgon|dag|kväll)|hello|hi)\b[\s!.,]*$/.test(ql)) return { t: "Hej! Vad kan jag hjälpa dig med? Fråga om produkter, storlekar, frakt och retur, eller om kost, skötsel och träning för " + cur().name + " eller något annat husdjur." };
    if (/^(tack|tusen tack|tackar|bra,? tack|toppen|perfekt)\b/.test(ql) && ql.length < 40) return { t: "Varsågod! Fråga gärna igen om det är något mer." };
    if (T.matSvar && /hur mycket.*(mat\b|foder|torrfoder|våtfoder|äta|mata|gram)|fodermängd|kalori|kcal|hur många gram/.test(ql)) { var mh = breedHit(ql), msp = spOf(ql), mc = cur(); return { t: T.matSvar(mh ? { species: mh.sp, breed: mh.k, weight: mh.b.w, activity: "medel", namn: "En vuxen " + mh.b.n.toLowerCase() } : msp && msp !== mc.species ? T.petFor(msp) : mc) }; }
    if (/har ni|finns det|säljer ni|vilk(en|et|a)|tips på|rekommend|bäst|förslag|letar efter|söker|behöver/.test(ql)) { var pc = catAnswer(ql); if (pc) return { t: pc }; }
    var b = breedAnswer(ql); if (b) return { t: b };
    var best = null, bs = 0;
    KB.forEach(function (e) { var s = 0; e[0].forEach(function (k) { var m = ql.match(new RegExp(k, "i")); if (m) s += 3 + m[0].length; }); if (s > bs) { bs = s; best = e; } });
    if (best && (bs >= 1)) {
      var ca = /rekommend|vilken|vilket|bäst|tips på|förslag|behöver jag/.test(ql) ? catAnswer(ql) : "";
      return { t: ca && !/[[]/.test(best[1]) ? best[1] + "\n\n" + ca : best[1] };
    }
    var ca2 = catAnswer(ql); if (ca2) return { t: ca2 };
    var nar = T.sokSidor ? T.sokSidor(q).filter(function (h) { return PGM[h] && h !== "nosa"; }).slice(0, 2) : [];
    if (nar.length) return { t: "Jag har inget färdigt svar på det, men det här ligger närmast. " + (/^journal/.test(nar[0]) ? "Guiden ”" + PGM[nar[0]][1] + "”: " + PGM[nar[0]][2] : PGM[nar[0]][1] + ": " + PGM[nar[0]][2]) + " " + nar.map(function (h) { return "{{" + h + "}}"; }).join(" "), plain: 1 };
    return { t: "Det kan jag inte svara säkert på här. Fråga mig gärna om produkter, storlekar, frakt, retur eller verktygen, eller om kost, skötsel, träning och beteende hos hundar och katter. Gäller det en order når du oss på " + MAIL + ".", plain: 1 };
  }

  /* ---------- Claude: läser butikens sidor med verktyg, söker på webben om djur ---------- */
  var SITE = /frakt|leverans|retur|byt|order|paket|pris|kost(ar|nad)|\bkr\b|rabatt|poäng|presentkort|konto|logga|djurpass|studio|provrum|prova|storleksguid|omsorg|vaktkort|påfyllning|valpstart|säsong|journal|kassa|betal|swish|klarna|tufsa|sortiment|köp|produkt|sele|halsband|koppel|täcke|jacka|bädd|klösträd|skål|leksak|tassvax|bricka|lager|önskelist|ni har|har ni|säljer|nosa/i;
  var lim = null;
  function rules(web) {
    var c = cur();
    return "Du är Nosa, AI-assistenten i Tufsa, en svensk nätbutik för hund- och kattägare." + (T.live() ? "" : " Butiken är en visningsversion.") + "\n" +
      "Svara på svenska, varmt, konkret och kort: oftast 50–150 ord, korta stycken, inga rubriker och inga emojier. Punktlista bara när det verkligen hjälper.\n" +
      "Du hjälper med butiken, produkterna, verktygen, priser, frakt, retur och konto, och med allmänna frågor om hundar och katter: kost, skötsel, träning, beteende, aktivering och säkerhet.\n\n" +
      "REGLER\n- Du är en AI och ingen veterinär. Ställ aldrig diagnos, ge aldrig doser av läkemedel eller kosttillskott och bedöm inga symtom. Vid tecken på sjukdom, skada eller förgiftning: hänvisa direkt till veterinär eller djursjukhus och rekommendera inga produkter.\n" +
      "- Fakta om butiken (priser, frakt, villkor, verktyg) tar du bara från BUTIKSFAKTA" + (web ? "" : ", katalogen och verktygen") + ". Står det inte där: säg att du inte vet och hänvisa till " + MAIL + ". Hitta aldrig på produkter, priser eller villkor.\n" +
      "- Produkter: rekommendera bara ur KATALOGEN, högst tre, och skriv produktens id inom dubbla hakparenteser direkt efter, till exempel [[nord-sele]]. Rekommendera aldrig något med husdjurets allergener. Tvinga inte in produkter när de inte hjälper.\n" +
      "- Länka till butikens sidor genom att skriva sidans namn inom dubbla klammerparenteser, till exempel {{djurpasset}}. Tillåtna sidor: " + PG.map(function (p) { return p[0]; }).join(", ") + ".\n" +
      "- Det finns ingen telefon och ingen mänsklig chatt. Kontakt om ordrar sker via " + MAIL + ".\n" +
      (web ? "- För frågor om husdjurs kost, skötsel, hälsa och beteende: sök på webben och lita främst på veterinärer, djursjukhus, SVA, Jordbruksverket, Svenska Kennelklubben och Sveriges Kattklubbars Riksförbund. Sammanfatta med egna ord. Källorna visas för kunden automatiskt, skriv inga länkar i texten.\n" : "- Använd verktygen för att läsa butikens sidor och produkter när frågan gäller dem. Läs hellre en sida för mycket än att gissa.\n") +
      "\nBUTIKSFAKTA\n" + facts() + "\n\nSIDOR\n" + PG.map(function (p) { return p[0] + ": " + p[1] + ". " + p[2]; }).join("\n") +
      "\n\nKUNDENS DJUR (från Djurpasset)\n" + petLine() + (T.pets().length > 1 ? "\nAndra husdjur: " + T.pets().filter(function (x) { return x !== c; }).map(function (x) { return x.name + " (" + x.species + ")"; }).join(", ") : "") +
      "\n\nVARUKORG: " + (T.cartTotal ? kr(T.cartTotal()) : "0 kr") +
      "\nKUNDEN TITTAR PÅ: " + (function () { var v = T.view(); if (v.name === "produkt") { var p = prod(v.arg); return p ? "produkten " + p.n + " [[" + p.id + "]]" : "en produkt"; } return (PGM[v.name] || [v.name, v.name])[1]; })() +
      "\n\nKATALOG (id | namn | för | pris)\n" + catalogLines();
  }
  var TOOLS = [
    { name: "search_products", description: "Söker i Tufsas sortiment på ord, kategori eller behov. Returnerar upp till 8 produkter med pris och om de passar kundens husdjur.", inputSchema: { type: "object", properties: { query: { type: "string", description: "Sökord, till exempel 'sele som inte trycker' eller 'klösträd'" }, species: { type: "string", enum: ["hund", "katt", "alla"] } }, required: ["query"] },
      execute: function (inp) {
        var w = norm(inp.query || "").split(/\s+/).filter(function (x) { return x.length > 2; }), sp = inp.species;
        var hits = D.P.map(function (p) { var hay = norm(p.n + " " + p.cat + " " + (p.t || []).join(" ") + " " + (p.d || "") + " " + (p.m || "")), s = 0; w.forEach(function (x) { if (hay.indexOf(x) >= 0) s++; }); return [s, p]; })
          .filter(function (x) { return x[0] > 0 && (!sp || sp === "alla" || x[1].a === sp || x[1].a === "alla"); }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8);
        return hits.map(function (x) { var i = prodInfo(x[1]); return { id: i.id, namn: i.namn, pris: i.pris, for: i.for, passar_djuret: i.passar_djuret }; });
      } },
    { name: "get_product", description: "Hämtar allt om en produkt: pris, färger, storlekar, material, beskrivning och vilken storlek som passar kundens husdjur.", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
      execute: function (inp) { var p = prod(inp.id); if (!p) throw new Error("Ingen produkt med id " + inp.id); return prodInfo(p); } },
    { name: "read_page", description: "Läser en av Tufsas sidor som text, så som kunden ser den. Sidor: " + PG.map(function (p) { return p[0]; }).join(", ") + ".", inputSchema: { type: "object", properties: { page: { type: "string" } }, required: ["page"] },
      execute: function (inp) { var t = pageText(inp.page); if (!t) throw new Error("Sidan finns inte"); return { sida: inp.page, text: t }; } },
    { name: "faq", description: "Butikens vanliga frågor och svar.", inputSchema: { type: "object", properties: {} },
      execute: function () { return D.FAQ.map(function (f) { return { fraga: f[0], svar: f[1] }; }); } }
  ];

  /* ---------- samtalet ---------- */
  var busy = false, live = "", ctl = null;
  function addMsg(m) { S.chat.push(m); if (S.chat.length > 40) S.chat = S.chat.slice(-40); save(); }
  async function ask(q) {
    q = String(q || "").trim().slice(0, 600); if (!q || busy) return;
    addMsg({ r: "me", t: q });
    var ql = norm(q);
    if (akut(ql) || VET.test(ql)) { var va = local(q); addMsg({ r: "alert", t: va && va.alert ? va.t : VETMSG }); draw(); return; }
    busy = true; live = ""; draw();
    var out = null;
    try {
      var sample = window.claude && await claude.use("sample"); if (!sample) throw { code: "none" };
      if (!lim) { try { lim = await sample.limits(); } catch (e) { lim = {}; } }
      var web = !!(lim && lim.webSearch) && !SITE.test(ql);
      var hist = S.chat.slice(-10).filter(function (m) { return m.r === "me" || m.r === "ai"; }).map(function (m) { return { role: m.r === "me" ? "user" : "assistant", content: m.t }; });
      while (hist.length && hist[0].role !== "user") hist.shift();
      hist[0] = { role: "user", content: rules(web) + "\n\nSAMTALET BÖRJAR HÄR.\n\nKund: " + hist[0].content };
      ctl = new AbortController();
      var opts = { cache: false, signal: ctl.signal, onText: function (e) { live = e.text || ""; drawLive(); } };
      if (web) opts.webSearch = true; else opts.tools = TOOLS;
      var r = await sample(hist, opts);
      var txt = (r && r.text || "").trim(); if (!txt) throw { code: "empty" };
      out = { r: "ai", t: txt, src: (r.sources || []).filter(function (s) { return /^https:\/\//.test(s.url || ""); }).slice(0, 4).map(function (s) { return { url: s.url, title: s.title || s.url }; }) };
    } catch (e) {
      if (e && e.name === "AbortError") { busy = false; live = ""; draw(); return; }
      if (e && e.code === "rate_limited") out = { r: "ai", t: "Jag har fått väldigt många frågor just nu. Vänta en liten stund och fråga igen." };
      else { var l = local(q); out = { r: l.alert ? "alert" : "ai", t: l.t }; }
    }
    busy = false; live = ""; ctl = null; addMsg(out); draw();
  }
  function hello() {
    var c = cur();
    return "Hej! Jag är Nosa, Tufsas AI-assistent. Fråga mig om produkter, storlekar, frakt och verktygen, eller om kost, skötsel och träning" + (T.isEx() ? "." : " för " + c.name + ".") + " Jag är ingen veterinär, men jag säger till när du behöver en.";
  }
  function sugg() {
    var c = cur(), v = T.view(), p = v.name === "produkt" ? prod(v.arg) : null, hund = c.species !== "katt";
    if (p) return ["Vilken storlek passar " + c.name + "?", "Vad kostar frakten?", "Kan jag byta om den inte passar?", hund ? "Hur vänjer jag hunden vid sele?" : "Hur vänjer jag katten vid nya saker?"];
    return hund ? ["Hur mycket mat behöver en vuxen hund?", "Vad kostar frakten?", "Hur fungerar Provrummet?", "Hur vänjer jag hunden vid att vara ensam?"] : ["Hur får jag katten att dricka mer?", "Vad kostar frakten?", "Hur fungerar Provrummet?", "Hur får jag katten att sluta klösa på soffan?"];
  }
  function clean(t) { return t.replace(/\[\[[a-z0-9-]+\]\]/g, "").replace(/\{\{[a-z\/]+\}\}/g, "").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/[ \t]+\n/g, "\n").replace(/ {2,}/g, " ").replace(/ ([.,])/g, "$1").trim(); }
  function msgEl(m) {
    var d = document.createElement("div"); d.className = "msg " + (m.r === "me" ? "me" : m.r === "alert" ? "ai alert" : "ai");
    var ids = [], pages = [];
    if (m.r !== "me") {
      m.t.replace(/\[\[([a-z0-9-]+)\]\]/g, function (_, id) { if (prod(id) && ids.indexOf(id) < 0) ids.push(id); return ""; });
      m.t.replace(/\{\{([a-z\/-]+)\}\}/g, function (_, pg) { if (PGM[pg] && pages.indexOf(pg) < 0 && pg !== "nosa") pages.push(pg); return ""; });
    }
    var tx = document.createElement("div"); tx.className = "msg-t"; tx.textContent = m.r === "me" ? m.t : clean(m.t); d.appendChild(tx);
    if (ids.length) { var r = document.createElement("div"); r.className = "recs"; ids.slice(0, 4).forEach(function (id) { var p = prod(id), a = document.createElement("a"); a.href = "#p-" + id; var n = document.createElement("span"); n.textContent = p.n; var b = document.createElement("span"); b.textContent = kr(p.pr); a.appendChild(n); a.appendChild(b); r.appendChild(a); }); d.appendChild(r); }
    if (pages.length) { var g = document.createElement("div"); g.className = "nosa-go"; pages.slice(0, 3).forEach(function (pg) { var a = document.createElement("a"); a.href = "#" + pg; a.textContent = PGM[pg][1]; g.appendChild(a); }); d.appendChild(g); }
    if (m.src && m.src.length) { var s = document.createElement("div"); s.className = "nosa-src"; var h = document.createElement("span"); h.textContent = "Källor"; s.appendChild(h); m.src.forEach(function (x) { var a = document.createElement("a"); a.href = x.url; a.target = "_blank"; a.rel = "noopener noreferrer"; try { a.textContent = x.title && x.title !== x.url ? x.title : new URL(x.url).hostname.replace(/^www\./, ""); } catch (e) { a.textContent = x.url; } s.appendChild(a); }); d.appendChild(s); }
    return d;
  }
  function draw() {
    $$(".nosa-msgs").forEach(function (box) {
      box.textContent = "";
      [{ r: "ai", t: hello() }].concat(S.chat).forEach(function (m) { box.appendChild(msgEl(m)); });
      if (busy) { var w = document.createElement("div"); w.className = "msg ai nosa-live"; w.setAttribute("aria-hidden", live ? "false" : "true"); if (live) { var t = document.createElement("div"); t.className = "msg-t"; t.textContent = clean(live); w.appendChild(t); } else w.innerHTML = '<span class="nosa-dots"><i></i><i></i><i></i></span>'; box.appendChild(w); }
      box.scrollTop = box.scrollHeight;
    });
    $$(".nosa-sugg").forEach(function (el) { el.hidden = S.chat.length > 0; });
    $$(".nosa-form button[type=submit]").forEach(function (b) { b.disabled = busy; });
    $$(".nosa-stop").forEach(function (b) { b.hidden = !busy; });
  }
  function drawLive() {
    $$(".nosa-msgs").forEach(function (box) {
      var w = $(".nosa-live", box); if (!w) return;
      var t = $(".msg-t", w); if (!t) { w.textContent = ""; t = document.createElement("div"); t.className = "msg-t"; w.appendChild(t); w.setAttribute("aria-hidden", "false"); }
      t.textContent = clean(live); box.scrollTop = box.scrollHeight;
    });
  }
  function chatUI(full) {
    return '<div class="nosa-msgs msgs" aria-live="polite" aria-label="Samtalet med Nosa"></div>' +
      '<div class="nosa-foot"><div class="chips nosa-sugg">' + sugg().map(function (s) { return '<button type="button" class="chip" data-act="nosaSug">' + esc(s) + "</button>"; }).join("") + "</div>" +
      '<form class="chat-in nosa-form" data-act="nosaSend"><input class="field" aria-label="Fråga Nosa" placeholder="Fråga om produkter, kost, skötsel …" maxlength="600" autocomplete="off" enterkeyhint="send"><button type="button" class="btn ghost nosa-stop" data-act="nosaStop" hidden>Stoppa</button><button type="submit" class="btn pri">Skicka</button></form>' +
      '<p class="note nosa-note">Nosa är en AI och kan ha fel. Ingen veterinär. ' + (full ? "" : '<a href="#nosa">Öppna i helsida</a>') + "</p></div>";
  }

  /* ---------- panelen som finns på alla sidor ---------- */
  var panel = document.createElement("aside"), fab = document.createElement("button"), lastFocus = null;
  panel.className = "nosa"; panel.id = "nosaP"; panel.setAttribute("aria-label", "Nosa, Tufsas AI-assistent"); panel.hidden = true;
  fab.className = "nosa-fab"; fab.type = "button"; fab.setAttribute("data-act", "nosaOpen"); fab.setAttribute("aria-controls", "nosaP"); fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = '<span class="nosa-av">' + PAW + '</span><span class="nf-t">Fråga Nosa</span>';
  function panelHtml() {
    return '<header class="nosa-h"><span class="nosa-av">' + PAW + '</span><span class="nosa-id"><b>Nosa</b><small>AI-assistent, svarar dygnet runt</small></span><button type="button" class="ib" data-act="nosaClear" aria-label="Börja om samtalet" title="Börja om"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg></button><button type="button" class="ib" data-act="nosaClose" aria-label="Stäng Nosa"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' + chatUI(false);
  }
  document.body.appendChild(panel); document.body.appendChild(fab);
  function openP() {
    if (T.view().name === "nosa") { var i = $(".nosa-page .nosa-form input"); if (i) i.focus(); return; }
    lastFocus = document.activeElement; T.closeAll();
    panel.innerHTML = panelHtml(); panel.hidden = false; document.body.classList.add("nosa-open"); fab.setAttribute("aria-expanded", "true");
    draw(); var i2 = $(".nosa-form input", panel); if (i2 && matchMedia("(hover:hover)").matches) i2.focus(); else { var x = $(".nosa-h .ib", panel); if (x) x.focus(); }
  }
  function closeP() {
    if (panel.hidden) return; if (ctl) try { ctl.abort(); } catch (e) { }
    panel.hidden = true; panel.innerHTML = ""; document.body.classList.remove("nosa-open"); fab.setAttribute("aria-expanded", "false");
    if (lastFocus && document.contains(lastFocus)) try { lastFocus.focus(); } catch (e) { } lastFocus = null;
  }
  ACT.nosaOpen = function () { if (!panel.hidden) closeP(); else openP(); };
  ACT.nosaClose = closeP;
  ACT.nosaAskQ = function (el) { var q = el.dataset.q; openP(); if (q) ask(q); };
  ACT.nosaSend = function (f) { var i = $("input", f), q = i.value; i.value = ""; ask(q); };
  ACT.nosaSug = function (el) { ask(el.textContent); };
  ACT.nosaStop = function () { if (ctl) try { ctl.abort(); } catch (e) { } };
  ACT.nosaClear = function () { if (ctl) try { ctl.abort(); } catch (e) { } S.chat.length = 0; save(); busy = false; draw(); toast("Samtalet är rensat"); };
  ON.nosaSave = function (el) { S.chatSave = el.checked; save(); toast(el.checked ? "Samtalet sparas i den här webbläsaren" : "Samtalet sparas inte"); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { e.stopPropagation(); closeP(); } }, true);
  /* På mobil täcker panelen sidan: en länk i ett svar stänger den, så att man ser sidan man går till. */
  panel.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a && window.TUFSA_ADR.keyOf(a) && innerWidth <= 820) setTimeout(closeP, 0); });
  function fabHide() { document.body.classList.toggle("on-nosa", /^(nosa|kassa)$/.test(window.TUFSA_ADR.key())); }
  document.addEventListener("tufsa-sida", function () { if (window.TUFSA_ADR.key() === "nosa") closeP(); fabHide(); });
  fabHide();

  /* ---------- Nosa i helsida ---------- */
  V.nosa = function () {
    var c = cur();
    return '<div class="wrap nosa-page"><header class="page-head"><span class="eyebrow">AI-assistenten</span><h1>Fråga Nosa.</h1><p class="lead">Produkter, storlekar och frakt, men också kost, skötsel och träning. Källorna visas när svaret hämtas från webben.</p></header>' +
      '<div class="two"><div class="panel chat nosa-chat"><div class="chat-top"><span class="nosa-av">' + PAW + '</span><b>Nosa</b><span class="pill ok">AI, inte en människa</span></div>' + chatUI(true) + "</div>" +
      '<div class="stack"><div class="panel stack"><h3>Det här kan Nosa</h3><ul class="ticks"><li>Föreslå produkter som passar ' + esc(T.gen(c.name)) + " storlek och allergier.</li><li>Svara på frågor om frakt, retur, betalning, konto och alla verktyg.</li><li>Ge råd om kost, pälsvård, klor, tänder, träning och aktivering.</li></ul><h3>Det här gör Nosa inte</h3><ul class=\"ticks no\"><li>Ställer diagnos eller bedömer symtom.</li><li>Ger doser av läkemedel eller kosttillskott.</li><li>Ersätter din veterinär.</li></ul><p class=\"note\">Vid kräkningar, hälta, andningsproblem eller misstänkt förgiftning: kontakta din veterinär, en digital veterinärtjänst eller närmaste djursjukhus.</p></div>" +
      '<a class="panel kjump" href="mailto:' + MAIL + '"><span><b>Gäller det en order?</b><small>Mejla ' + MAIL + " med ordernumret. Vi svarar inom ett dygn på vardagar.</small></span><span class=\"go\">Mejla oss</span></a>" +
      '<div class="panel stack"><h3>Ditt samtal</h3><label class="check"><input type="checkbox" data-ch="nosaSave"' + (S.chatSave ? " checked" : "") + '> Spara samtalet i den här webbläsaren. Annars försvinner det när du stänger sidan.</label><div><button class="linkbtn" data-act="nosaClear">Börja om samtalet</button></div><p class="note">Din fråga, uppgifterna i Djurpasset och vilken sida du är på skickas till en AI-modell för att skapa svaret. Frågor om husdjur kan sökas på webben. Skriv inga personuppgifter.</p></div></div></div><div class="block tight"></div></div>';
  };
  AFTER.nosa = function () { closeP(); document.body.classList.add("on-nosa"); draw(); };
  T.nosaAsk = ask; T.nosaOpen = openP; T.nosaLocal = local;
})();
