/* Tufsa – regler: villkor, ångerblankett, integritet och lagring, tillgänglighet,
   prisvisning enligt 30-dagarsregeln och samtycke till statistik.
   Företagsuppgifterna hämtas från window.TUFSA_FIRMA i config.js. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, ACT = T.ACT, AFTER = T.AFTER, toast = T.toast, prod = T.prod;
  var CK = "tufsa-samtycke", AK = "tufsa-anger";

  /* ---------- företagsuppgifter ---------- */
  function F() {
    var f = window.TUFSA_FIRMA || {};
    return { namn: f.namn || "Tufsa AB", orgnr: f.orgnr || "", adress: f.adress || "", epost: f.epost || "support@tufs.se", telefon: f.telefon || "", exempel: f.exempel !== false };
  }
  function firmaRad() {
    var f = F();
    return esc(f.namn) + ", " + (f.orgnr ? "org.nr " + esc(f.orgnr) : "org.nr fylls i före lansering") + (f.adress ? ", " + esc(f.adress) : "") + ", " + esc(f.epost) + (f.telefon ? ", tel. " + esc(f.telefon) : "") + "." + (f.exempel ? " Adressen är ett exempel i visningsversionen." : "");
  }
  T.firma = F;
  function foot() {
    var n = $(".foot .foot-in > div > .note"); if (n) n.innerHTML = firmaRad();
  }

  /* ---------- pris: sänkta priser visar lägsta pris de senaste 30 dagarna ---------- */
  /* p.low30 är det lägsta pris produkten haft de 30 dagarna före sänkningen (prisinformationslagen 7 a §).
     Utan det visas bara priset, aldrig ett överstruket jämförpris. */
  /* lägsta pris för just den storlek som visas; är det okänt för storleken visas bara priset */
  function sankt(p, v, sz) {
    var pr = p && (v || p.pr), l = !p ? 0 : p.lows && sz && p.lows[sz] ? p.lows[sz] : !p.fr || !v || v === p.pr ? p.low30 : 0;
    return l > pr ? l : 0;
  }
  T.prisHtml = function (p, v, sz) {
    var l = sankt(p, v, sz); if (!l) return v ? kr(v) : T.pris(p);
    return '<span class="pr-now">' + (v ? kr(v) : T.pris(p)) + '</span><span class="pr-low">Lägsta pris de senaste 30 dagarna: ' + kr(l) + "</span>";
  };
  T.prisKort = function (p) { return sankt(p) ? '<span class="pr-sale" title="Sänkt. Lägsta pris de senaste 30 dagarna: ' + kr(p.low30) + '">' + T.pris(p) + "</span>" : T.pris(p); };
  T.prisEx = function () { return '<span class="pd-ex"><b>399 kr</b> <span>lägsta pris de senaste 30 dagarna: 449 kr</span></span>'; };

  /* ---------- reklamationsrätten ----------
     EU:s gemensamma meddelande, enligt förordning (EU) 2025/1960. Filen är EU:s original och får inte beskäras, färgas om
     eller göras om till ett annat format. Den ska gå att läsa i den storlek den visas, och länken under ska alltid finnas. */
  function reklBild() {
    return '<figure class="eu-rekl"><div class="eu-r" tabindex="0" role="region" aria-label="EU:s meddelande om reklamationsrätten"><img src="' + window.TUFSA_ADR.asset("assets/img/reklamationsratt-eu.svg") + '" width="595" height="842" loading="lazy" alt="Reklamationsrätt. Du har minst två års reklamationsrätt för en vara du köpt i EU. Du kan reklamera en vara som inte motsvarar beskrivningen eller inte fungerar som avsett. Säljaren är ansvarig för brister som fanns när varan levererades och måste då erbjuda gratis reparation eller gratis byte av varan, och i vissa fall prisavdrag eller alla pengarna tillbaka. Kontakta säljaren så snart som möjligt och visa upp bevis på köpet."></div><figcaption><a href="https://europa.eu/youreurope/reklamationsr%C3%A4tt" target="_blank" rel="noopener">europa.eu/youreurope/reklamationsrätt</a></figcaption></figure>';
  }
  ACT.rekl = function () {
    T.modal('<span class="eyebrow">När något är fel</span><h2>Din reklamationsrätt.</h2><p>I Sverige har du tre år på dig att reklamera fel som fanns när du fick varan. Mejla ' + esc(F().epost) + ' med en bild och ditt ordernummer, så löser vi det.</p>' + reklBild() + '<div class="acts"><button class="btn pri" data-act="close">Stäng</button><a class="btn ghost" href="#villkor/tvist">Läs villkoren</a></div>', "rekl-box");
  };

  /* ---------- villkoren ---------- */
  function personlig(p) { return p && p.cat === "personligt" && p.studio; }
  function secs() {
    var f = F();
    return [
      ["foretag", "Företaget", "<p>Tufsa drivs av " + firmaRad() + "</p><p>Frågor om köp, retur och dina uppgifter mejlar du till " + esc(f.epost) + ". Vi svarar inom ett dygn på vardagar.</p>"],
      ["kop", "Köp och betalning", "<p>Priser anges i kronor inklusive moms. Frakten visas innan du betalar, och priset i kassan är det du betalar. Du betalar med Swish, Klarna eller kort. Avtalet ingås när du får orderbekräftelsen.</p>"],
      ["leverans", "Leverans", "<p>Vi levererar bara till adresser i Sverige. Lagervaror skickas från lager inom EU och levereras inom " + T.LEVT + " vardagar, om inget annat står vid varan. Personliga produkter tillverkas efter beställning och levereras inom 5–8 vardagar. Frakt kostar " + kr(T.SHIP) + " och är fri över " + kr(T.FREE) + ". Blir en leverans försenad hör vi av oss, och du kan häva köpet om den dröjer mer än 30 dagar.</p>"],
      ["anger", "Ångerrätt och öppet köp", "<p>Du har 14 dagars ångerrätt från dagen du tog emot varan. Hos oss har du dessutom 30 dagars öppet köp på oanvända varor.</p><ul class=\"ticks\"><li>Ångra köpet med <a href=\"#angra\">ångerblanketten</a>, eller mejla " + esc(f.epost) + ". Det räcker att du tydligt skriver att du ångrar köpet.</li><li>Skicka tillbaka varan inom 14 dagar från att du meddelat oss. Returfrakten betalar du, utom vid första storleksbytet.</li><li>Vi betalar tillbaka inom 14 dagar från att vi fått ditt meddelande, men får vänta tills varan är tillbaka hos oss. Pengarna kommer på samma sätt som du betalade.</li><li>Du får undersöka varan som i en butik. Har den använts mer än så kan vi dra av för värdeminskningen.</li></ul><p><b>Undantag:</b> produkter som tillverkats efter dina anvisningar, som graverade ID-brickor, namnskålar och porträtt, omfattas inte av ångerrätten. Godis och tugg i förseglad förpackning kan inte returneras om förseglingen är bruten, av hygienskäl.</p><div class=\"acts\"><a class=\"btn pri sm\" href=\"#angra\">Öppna ångerblanketten</a></div>"],
      ["garanti", "Passformsgaranti", "<p>Första storleksbytet per produkt är kostnadsfritt, och vi skickar returetiketten. Varan ska vara oanvänd utomhus och fri från hår så långt det går.</p>"],
      T.has("pafyllning") && ["pafyllning", "Påfyllning", "<p>Påfyllning har ingen bindningstid. Du pausar, hoppar över eller avslutar med ett klick under Mitt konto eller i påminnelsemejlet, som skickas tre dagar före varje leverans.</p>"],
      T.has("presentkort") && ["presentkort", "Presentkort", "<p>Ett presentkort gäller i två år från köpet och kan användas i hela butiken, i flera köp. Det som är kvar finns kvar till nästa gång. Presentkort kan inte lösas in mot pengar. Förlorar du koden skickar vi den igen till e-posten den köptes med.</p>"],
      T.has("poang") && ["poang", "Tufspoäng", "<p>Med ett konto får du 1 tufspoäng per 10 kronor du handlar för, räknat på det du betalar för varorna. 500 poäng ger ett AI-porträtt av ditt husdjur. Poängen gäller i 24 månader från köpet. Returnerar du en vara dras poängen för den av. Poängen kan inte bytas mot pengar och vi kan ändra programmet med 30 dagars varsel.</p>"],
      ["priser", "Priser och prisfall", "<p>Sänker vi ett pris visar vi bredvid det lägsta pris varan har haft de senaste 30 dagarna före sänkningen, så att du ser vad sänkningen är värd. Bevakar du en produkt säger vi till när priset sjunker. Det ser ut så här: " + T.prisEx() + "</p>"],
      ["omdomen", "Omdömen", "<p>Omdömen på Tufsa kommer bara från kunder som har köpt varan, och vi visar både bra och dåliga. Vi betalar inte för omdömen." + (T.shopOn && T.shopOn() ? "" : " Omdömena i visningsversionen är exempel.") + "</p>"],
      ["ai", "AI på Tufsa", "<p>Bilderna på exempeldjuren i Provrummet är AI-genererade förhandsvisningar. På egna foton formas produktbilden efter prickar på kroppen, och i rummet visas ett montage i skala. A4-pappret letas upp i din egen webbläsare. Det står vid bilden vad det är. De visar utseendet, inte exakt passform eller färg. Välj storlek efter måtten i Djurpasset.</p>" + (T.passa && T.passa.kan() ? "<p><b>Låt Tufsa hitta rätt.</b> En liten bildmodell letar upp ansikte, nacke, skuldror och svansrot på fotot och sätter prickarna åt dig. Den körs i din egen webbläsare, så fotot skickas ingenstans. Modellen är cirka 16 MB och hämtas en gång. Den bygger på RTMPose och datamängden AP-10K (CC BY 4.0). <a href=\"" + window.TUFSA_ADR.base + "assets/pose/LICENSER.txt\" target=\"_blank\" rel=\"noopener\">Licenser</a></p>" : "") + "<p>Nosa är en AI-assistent och ingen veterinär. Nosa ställer inga diagnoser och ger inga doser, och när ett svar hämtas från webben visas källorna. Är du orolig för ditt husdjur ska du ringa en veterinär.</p>"],
      ["integritet", "Integritet", integritet()],
      ["lagring", "Cookies och lagring", lagring()],
      ["sakerhet", "Produktsäkerhet", "<p>Varje produktsida anger tillverkare, ansvarig aktör inom EU, artikelnummer och varningar. Upptäcker du en säkerhetsbrist: sluta använda produkten och mejla " + esc(f.epost) + ".</p>"],
      ["tvist", "Reklamation och tvist", "<p>Du har tre års reklamationsrätt för fel som fanns när du fick varan. Reklamera inom skälig tid, och inom två månader räknas alltid som skälig tid. Visar sig felet inom två år räknas det som att det fanns från början, om vi inte kan visa något annat. Vi lagar eller byter varan utan kostnad. Går det inte får du prisavdrag eller pengarna tillbaka.</p><p>Mejla " + esc(f.epost) + " med en bild och ditt ordernummer. Kan vi inte komma överens kan du vända dig till Allmänna reklamationsnämnden, arn.se. Vi följer nämndens rekommendationer.</p>" + reklBild()],
      ["tillganglighet", "Tillgänglighet", "<p>Sidan ska gå att använda med tangentbord, skärmläsare och förstoring. <a href=\"#tillganglighet\">Läs hur vi arbetar med tillgänglighet</a>.</p>"]
    ].filter(Boolean);
  }
  function integritet() {
    var f = F();
    return "<p>" + esc(f.namn) + " är personuppgiftsansvarig. Vi sparar bara det som behövs, och vi säljer aldrig personuppgifter.</p>" +
      '<table class="t rg-t"><thead><tr><th scope="col">Vad</th><th scope="col">Varför</th><th scope="col">Hur länge</th></tr></thead><tbody>' +
      [["Namn, e-post och adress", "För att leverera och ge service. Avtal.", "Så länge du har kontot"],
        ["Ordrar och kvitton", "Bokföringslagen kräver det.", "7 år"],
        ["Djurpass med vikt, hälsodagbok och vaktkort, önskelista, omröstningar och svep i Sniffa", "För att visa rätt storlek och förslag. Avtal.", "Tills du raderar dem eller kontot"],
        ["Foton du lägger in i Provrummet och Djurpasset", "För att visa produkterna på ditt husdjur och i ditt rum. Ditt samtycke.", "Tills du tar bort dem, eller tills du inte har varit här på 30 dagar. Hos bildtjänsten högst 30 dagar"],
        ["Bilder du sparar i Mina bilder", "För att du ska kunna se dem igen. Ditt samtycke.", "Tills du raderar dem"],
        ["Tufsabrevet: e-post och husdjurets namn, art, födelsedag och mått", "För att breven ska passa ditt husdjur. Bara om du kryssar i det. Ditt samtycke.", "Tills du avregistrerar dig"],
        ["Händelser som prisbevakning och ånger", "För att skicka besked du bett om, som prisfall och ångerbekräftelse. Avtal.", "Så länge bevakningen eller ärendet gäller"],
        ["Orten du väljer i Promenadkollen", "För att visa dagens väder. Avtal.", "Tills du byter eller tar bort orten"],
        ["Samtal med Nosa", "För att svara på din fråga. Sparas bara om du själv väljer det.", "Tills du raderar det"]].map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("") + "</tbody></table>" +
      "<p><b>Foton.</b> Foton du lägger in i Provrummet och Djurögon stannar i din webbläsare. Det gäller både när ett plagg provas på husdjuret, när ett rum mäts och när färgerna räknas om. Där du kan välja en AI-bild skickas fotot först när du trycker på knappen. Då går det till vår bildtjänst, som lägger in produkten och skickar tillbaka bilden. Tjänsten behandlar bilden åt oss och får inte använda den till något annat, inte heller för att träna AI. Ta gärna bilder där inga personer syns.</p>" +
      "<p><b>Vilka som får uppgifter.</b> Betaltjänsten när du betalar, fraktbolaget när vi skickar, e-posttjänsten när vi mejlar och Google om du loggar in med Google. När du hämtar vädret i Promenadkollen får SMHI ortens ungefärliga läge och din IP-adress, men inget om dig eller ditt husdjur. Om en tjänst behandlar uppgifter utanför EU sker det med EU:s standardavtalsklausuler.</p>" +
      "<p><b>Dina rättigheter.</b> Du kan få ut, rätta, flytta och radera dina uppgifter, och invända mot behandlingen. Det mesta gör du själv nedan eller under Mitt konto. Är du missnöjd kan du klaga hos Integritetsskyddsmyndigheten, imy.se.</p>" +
      '<div class="acts"><button class="btn ghost sm" data-act="rgExport">Ladda ner mina uppgifter</button><button class="btn ghost sm" data-act="rgFotoAsk">Radera mina foton</button>' + (S.acct ? '<a class="btn ghost sm" href="#konto">Radera kontot under Mitt konto</a>' : '<button class="btn ghost sm" data-act="rgAllAsk">Radera allt på den här enheten</button>') + "</div>";
  }
  function lagring() {
    return "<p>Vi använder inga cookies för spårning eller annonser. Sidan sparar bara det som behövs för att den ska fungera, i din webbläsare:</p>" +
      '<table class="t rg-t"><thead><tr><th scope="col">Vad</th><th scope="col">Varför</th></tr></thead><tbody>' +
      [["Varukorg, Djurpass, önskelista och inställningar", "Nödvändigt för att butiken ska komma ihåg dina val."],
        ["Inloggning", "Nödvändigt för att du ska förbli inloggad."],
        ["Foton och bilder i Provrummet", "Sparas bara när du själv laddar upp eller sparar en bild."],
        ["Svep i Sniffa och presentmarkeringar", "Nödvändigt för att funktionerna ska fungera."],
        ["Ort och senaste väderprognos i Promenadkollen", "Sparas bara när du själv väljer en ort. Prognosen glöms när du stänger sidan."],
        ["Sidan för användning utan nät", "Gör att appen startar snabbt och fungerar utan uppkoppling."]].map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "</tbody></table>" +
      "<p>Lägger vi till statistik eller annonsmätning frågar vi först, och du kan säga nej lika enkelt som ja.</p>" + (stats() ? '<div class="acts"><button class="btn ghost sm" data-act="rgConsent">Ändra mitt val om statistik</button></div>' : "");
  }

  V.villkor = function (arg) {
    var s = secs();
    return '<div class="wrap rg"><header class="page-head"><span class="eyebrow">Villkor och integritet</span><h1>Villkor.</h1><p class="lead">Köp, retur, integritet och AI, sagt så enkelt som möjligt.</p>' + ((window.TUFSA_FIRMA || {}).granskad ? "" : '<p class="ex-note">Utkast. Texterna ska granskas av jurist innan butiken öppnar.</p>') + "</header>" +
      '<div class="rg-in"><nav class="rg-toc" aria-label="Innehåll i villkoren"><b>Innehåll</b>' + s.map(function (x) { return '<a href="#villkor/' + x[0] + '">' + x[1] + "</a>"; }).join("") + "</nav>" +
      '<div class="stack rg-body">' + s.map(function (x) { return '<section class="panel stack" id="rg-' + x[0] + '" tabindex="-1"><h2>' + x[1] + "</h2>" + x[2] + "</section>"; }).join("") + "</div></div></div>";
  };
  AFTER.villkor = function (arg) {
    if (!arg) return; var el = $("#rg-" + arg); if (!el) return;
    setTimeout(function () { el.scrollIntoView({ block: "start" }); try { el.focus({ preventScroll: true }); } catch (e) { } }, 60);
  };

  /* ---------- ångerblanketten ---------- */
  var ag = { nr: "", sel: {}, sent: null, who: {} };
  function ordrar() { return T.orders ? T.orders() : S.orders; }
  function order() { var l = ordrar(); return l.filter(function (o) { return o.nr === ag.nr; })[0] || l[0]; }
  function dstr(t) { return new Date(t).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" }); }
  function iso(t) { var d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  V.angra = function (arg) {
    var l = ordrar(); if (arg && l.some(function (o) { return o.nr === arg; })) ag.nr = arg;
    var o = order(), f = F(), a = S.acct || {}, ad = S.addr || {};
    if (!ag.nr || ag.nr !== o.nr) { ag.nr = o.nr; ag.sel = {}; }
    var days = Math.floor((Date.now() - o.at) / 864e5);
    var items = o.items.map(function (it, i) {
      var p = prod(it.id); if (!p) return "";
      var pers = personlig(p), done = it.ang;
      return '<label class="rg-it' + (pers ? " no" : "") + '"><input type="checkbox" data-i="' + i + '"' + (pers || done ? " disabled" : ag.sel[i] ? " checked" : "") + '><span class="th">' + T.thumbI(p, it) + "</span><span><b>" + it.qty + " × " + esc(p.n) + "</b><small>" + (done ? "Ånger skickad " + dstr(done) : pers ? "Tillverkad efter dina anvisningar. Omfattas inte av ångerrätten." : p.cat === "godis" ? "Kan bara returneras med obruten försegling." : kr(T.price(it) * it.qty)) + "</small></span></label>";
    }).join("");
    var sent = ag.sent ? '<section class="panel stack rg-sent" role="status"><span class="eyebrow">Skickat</span><h2>Vi har fått ditt ångermeddelande.</h2><p>Du får en bekräftelse till ' + esc(ag.sent.mail) + ' med returadressen. Skicka tillbaka varorna inom 14 dagar. Returfrakten betalar du själv. Pengarna kommer inom 14 dagar från i dag, men vi får vänta tills varorna är tillbaka hos oss.</p>' + (ag.sent.p ? "<p>" + ag.sent.p + " tufspoäng är dragna för varorna du lämnar tillbaka.</p>" : "") + '<p class="note">Visningsversion: inget skickades. I den riktiga butiken kommer bekräftelsen via e-post.</p><div class="acts"><a class="btn pri sm" href="#ordrar">Till mina ordrar</a><button class="btn ghost sm" data-act="rgPrint">Skriv ut kvittot</button></div></section>' : "";
    return '<div class="wrap rg"><header class="page-head"><span class="eyebrow">Ångerblankett</span><h1>Ångra ett köp.</h1><p class="lead">Fyll i blanketten och skicka den till oss. Du behöver inte ange något skäl.</p>' + (o.ex ? '<p class="ex-note">Det här är en exempelorder. Gör ett provköp i kassan, så kan du prova att ångra det här.</p>' : "") + "</header>" + sent +
      '<div class="rg-two"><form class="panel stack rg-form" data-act="rgSend" novalidate>' +
      '<p class="rg-to">Till: ' + firmaRad() + "</p>" +
      "<p>Jag meddelar härmed att jag frånträder mitt avtal om köp av följande varor:</p>" +
      (l.length > 1 ? '<label class="f" for="rgO">Order<select class="field" id="rgO" data-ch="rgOrder">' + l.map(function (x) { return '<option value="' + esc(x.nr) + '"' + (x.nr === o.nr ? " selected" : "") + ">" + esc(x.nr) + ", " + dstr(x.at) + "</option>"; }).join("") + "</select></label>" : '<p class="note">Order ' + esc(o.nr) + ", beställd " + dstr(o.at) + ".</p>") +
      '<fieldset class="rg-items"><legend>Varor jag ångrar</legend>' + items + "</fieldset>" +
      (days > 35 ? '<p class="note">Det har gått mer än 30 dagar sedan leveransen, så både ångerfristen och det öppna köpet har troligen gått ut. Är det fel på varan har du tre år på dig att reklamera. Mejla då ' + esc(f.epost) + ".</p>" : days > 16 ? '<p class="note">Det har gått mer än 14 dagar sedan leveransen, så ångerfristen kan ha gått ut. Oanvända varor kan du ändå lämna tillbaka med 30 dagars öppet köp.</p>' : "") +
      '<div class="row"><label class="f" for="rgB">Beställd den<input class="field" id="rgB" type="date" max="' + iso(Date.now()) + '" value="' + iso(o.at) + '" required></label><label class="f" for="rgM">Mottagen den' + (days < 3 ? ", om du har fått den" : "") + '<input class="field" id="rgM" type="date" max="' + iso(Date.now()) + '" value="' + (days < 3 ? "" : iso(o.at + 3 * 864e5)) + '"' + (days < 3 ? "" : " required") + "></label>"+'</div>' +
      '<div class="row"><label class="f" for="rgN">Ditt namn<input class="field" id="rgN" required maxlength="80" autocomplete="name" value="' + esc(a.name || ag.who.n || "") + '"></label><label class="f" for="rgE">E-post<input class="field" id="rgE" type="email" required maxlength="120" autocomplete="email" value="' + esc(a.mail || S.mail || ag.who.e || "") + '"></label></div>' +
      '<label class="f" for="rgA"><span>Din adress <small class="note">valfritt</small></span><input class="field" id="rgA" maxlength="160" autocomplete="street-address" value="' + esc(ad.adr ? ad.adr + ", " + ad.post + " " + ad.ort : ag.who.a || "") + '"></label>' +
      '<label class="f" for="rgW">Vill du berätta varför? Frivilligt<textarea class="field" id="rgW" rows="2" maxlength="400"></textarea></label>' +
      '<p class="note">Datum: ' + dstr(Date.now()) + ". Du kan också mejla " + esc(f.epost) + " eller skriva ut blanketten och skicka den med posten.</p>" +
      '<div class="acts"><button class="btn pri">Bekräfta ånger</button><button type="button" class="btn ghost" data-act="rgPrint">Skriv ut blanketten</button></div></form>' +
      '<aside class="stack rg-side"><div class="panel stack tint-sun"><h3>Bara fel storlek?</h3><p>Första storleksbytet är gratis, och du slipper betala returfrakten.</p><a class="btn pri sm" href="#ordrar">Byt storlek i stället</a></div>' +
      '<div class="panel stack tint-sage"><h3>Så går det till</h3><ol class="rg-ol"><li>Skicka blanketten. Du får en bekräftelse via e-post.</li><li>Skicka tillbaka varan inom 14 dagar.</li><li>Pengarna kommer tillbaka på samma sätt som du betalade.</li></ol><p class="note">Läs mer om ångerrätt, returfrakt och undantag i <a href="#villkor/anger">villkoren</a>.</p></div></aside></div><div class="block tight"></div></div>';
  };
  AFTER.angra = function () {
    T.onLeave(function () { if (T.view().name !== "angra") ag.sent = null; });
    $$(".rg-items input").forEach(function (x) { x.addEventListener("change", function () { ag.sel[x.dataset.i] = x.checked; }); });
  };
  T.ON.rgOrder = function (el) { ag.nr = el.value; ag.sel = {}; ag.sent = null; T.render(); };
  ACT.rgSend = function (fm) {
    var o = order(), pick = Object.keys(ag.sel).filter(function (k) { return ag.sel[k]; }).map(Number);
    var need = [["#rgN", "Skriv ditt namn"], ["#rgE", "Skriv din e-post"]];
    for (var i = 0; i < need.length; i++) { var el = $(need[i][0], fm); if (!el.value.trim() || !el.checkValidity()) { el.focus(); toast(need[i][1]); return; } }
    if (!pick.length) { var c = $(".rg-items input:not(:disabled)", fm); if (c) c.focus(); toast("Kryssa i vilka varor du ångrar"); return; }
    var now = Date.now(), mail = $("#rgE", fm).value.trim();
    pick.forEach(function (i) { if (o.items[i]) o.items[i].ang = now; });
    /* poängen för varor som lämnas tillbaka dras av, som det står i villkoren */
    var summa = pick.reduce(function (a, i) { var it = o.items[i]; return a + (it && it.id !== "presentkort" && prod(it.id) ? T.price(it) * it.qty : 0); }, 0), drag = o.ex || !T.has("poang") ? 0 : Math.min(S.points, Math.round(summa / 10));
    if (!o.ex) { S.points -= drag; T.save(); }
    try { var log = JSON.parse(localStorage.getItem(AK) || "[]"); log.push({ nr: o.nr, at: now, items: pick }); localStorage.setItem(AK, JSON.stringify(log.slice(-20))); } catch (e) { }
    ag.who = { n: $("#rgN", fm).value.trim(), e: mail, a: $("#rgA", fm).value.trim() };
    if (T.track) T.track("Ångrade köp", { OrderNumber: o.nr, OrderURL: window.TUFSA_ADR.abs("ordrar"), ReturnAddress: (window.TUFSA_FIRMA || {}).retur || (window.TUFSA_FIRMA || {}).adress || "", Sent: new Date(now).toLocaleString("sv-SE", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }), ReturnBy: new Date(now + 14 * 864e5).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" }), Items: pick.map(function (i) { var it = o.items[i], p = prod(it.id); return { ProductName: p ? p.n : it.id, Quantity: it.qty, ImageURL: p ? new URL(T.psrc(p, it.ci || 0), location.href).href : "" }; }) }, { service: true, mail: mail });
    ag.sent = { mail: mail, p: S.acct ? drag : 0 }; ag.sel = {}; T.render(); window.scrollTo(0, 0);
    var s = $(".rg-sent"); if (s) { s.setAttribute("tabindex", "-1"); s.focus(); }
    toast("Ångermeddelandet är skickat");
  };
  ACT.rgPrint = function () { window.print(); };

  /* ---------- tillgänglighet ---------- */
  V.tillganglighet = function () {
    var f = F();
    return '<div class="wrap rg"><header class="page-head"><span class="eyebrow">Tillgänglighet</span><h1>Alla ska kunna handla här.</h1><p class="lead">Vi vill att Tufsa ska gå att använda med tangentbord, skärmläsare, förstoring och röststyrning.</p></header>' +
      '<div class="stack" style="max-width:760px">' +
      '<section class="panel stack"><h2>Så har vi byggt sidan</h2><ul class="ticks"><li>Allt går att nå med tangentbordet, och du ser alltid var du är.</li><li>Bilder har textbeskrivningar, och knappar och fält har namn som skärmläsare läser upp.</li><li>Texten har god kontrast och går att förstora till 200 procent utan att något försvinner.</li><li>Rörelser stängs av om du har valt minskade rörelser i din enhet. Då visas en stillbild i stället för filmen på startsidan.</li><li>Svepen i Sniffa går också att göra med knappar, och produkter i Provrummet flyttar du med piltangenterna.</li></ul></section>' +
      '<section class="panel stack"><h2>Så testar vi</h2><p>Varje sida granskas automatiskt mot kraven i WCAG 2.1 nivå AA vid varje ändring, och vi testar de viktigaste flödena med tangentbord. Senast granskad i december 2026.</p></section>' +
      '<section class="panel stack"><h2>Det vi vet inte fungerar fullt ut</h2><ul class="ticks no"><li>Vi har inte testat hela sidan med skärmläsare än.</li><li>Filmen på startsidan har inget ljud och ingen text att missa, men den har ingen pausknapp.</li><li>Bilder som du skapar i Provrummet får en kort, automatisk beskrivning.</li></ul></section>' +
      '<section class="panel stack"><h2>Säg till om något inte fungerar</h2><p>Mejla ' + esc(f.epost) + ", så hjälper vi dig och rättar felet. Får du inget svar, eller är du inte nöjd med svaret, kan du anmäla det till Post- och telestyrelsen, pts.se.</p></section></div></div>";
  };

  /* ---------- dina uppgifter: ladda ner och radera ---------- */
  ACT.rgExport = function () {
    var keys = ["acct", "pets", "fav", "looks", "subs", "orders", "points", "watch", "addr", "sniff"], d = { skapad: new Date().toISOString(), foretag: F().namn, uppgifter: {} };
    keys.forEach(function (k) { d.uppgifter[k] = S[k]; });
    var txt = JSON.stringify(d, function (k, v) { return k === "model" ? undefined : v; }, 2);
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = "tufsa-mina-uppgifter.json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast("Dina uppgifter är nedladdade");
  };
  ACT.rgFotoAsk = function () { T.modal('<span class="eyebrow">Radera foton</span><h2>Ska alla dina foton raderas?</h2><p>Foton på husdjur och rum, och bilder du har sparat i Mina bilder, raderas från den här enheten och kontot. Djurpasset och allt annat finns kvar.</p><div class="acts"><button class="btn pri" data-act="rgFoto" style="background:var(--berry)">Radera foton</button><button class="btn ghost" data-act="close">Avbryt</button></div>'); };
  ACT.rgFoto = function () {
    S.pets.forEach(function (p) { delete p.photo; delete p.photoAt; delete p.photoSe; delete p.model; }); T.save();
    if (T.studioWipe) T.studioWipe(); if (T.shotsWipe) T.shotsWipe();
    T.closeAll(); T.render(); toast("Alla foton är raderade");
  };
  ACT.rgAllAsk = function () { T.modal('<span class="eyebrow">Radera allt</span><h2>Ska allt på den här enheten raderas?</h2><p>Djurpass, varukorg, önskelista, svep, foton och inställningar tas bort från den här webbläsaren och går inte att få tillbaka.</p><div class="acts"><button class="btn pri" data-act="rgAll" style="background:var(--berry)">Radera allt</button><button class="btn ghost" data-act="close">Avbryt</button></div>'); };
  ACT.rgAll = function () {
    if (T.studioWipe) T.studioWipe(true);
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("tufsa") === 0) localStorage.removeItem(k); }); } catch (e) { }
    T.closeAll(); toast("Allt är raderat"); setTimeout(function () { window.TUFSA_ADR.set("hem", true); location.reload(); }, 700);
  };

  /* ---------- samtycke till statistik: visas bara om statistik slås på i config.js ---------- */
  function stats() { return !!(window.TUFSA_STATS && window.TUFSA_STATS.on); }
  function choice() { try { return localStorage.getItem(CK); } catch (e) { return null; } }
  T.consent = function () { return choice() === "ja"; };
  function banner() {
    if (!stats() || choice() || $(".rg-cookie")) return;
    var d = document.createElement("div"); d.className = "rg-cookie"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Val om statistik");
    d.innerHTML = '<p><b>Får vi mäta hur sidan används?</b> Vi vill se vilka sidor som används för att göra butiken bättre. Inga annonser. <a href="#villkor/lagring">Läs mer</a></p><div class="acts"><button class="btn pri sm" data-act="rgYes">Ja, det går bra</button><button class="btn pri sm" data-act="rgNo">Nej tack</button></div>';
    document.body.appendChild(d);
  }
  function set(v) { try { localStorage.setItem(CK, v); } catch (e) { } var b = $(".rg-cookie"); if (b) b.remove(); document.dispatchEvent(new CustomEvent("tufsa-samtycke", { detail: v })); }
  ACT.rgYes = function () { set("ja"); toast("Tack. Du kan ändra dig under Villkor."); };
  ACT.rgNo = function () { set("nej"); toast("Inget mäts. Du kan ändra dig under Villkor."); };
  ACT.rgConsent = function () { try { localStorage.removeItem(CK); } catch (e) { } banner(); var b = $(".rg-cookie button"); if (b) b.focus(); };

  foot(); banner();
})();
