/* Tufsa – Leklådan: dra ett kort och hitta på något med husdjuret.
   Korten väljs efter art, ålder och hur mycket tid man har. Allt fungerar utan internet och nästan allt med saker som finns hemma.
   Det man har gjort sparas på husdjurets pass (pet.lek = [{ id: "rulle", d: "2026-01-31" }], pet.lekFav = ["rulle"]). */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, V = T.V, A = T.A, om = T.om, toast = T.toast, gen = T.gen, DAG = 864e5;
  /* § byts mot husdjurets namn. t: typ (n nos, k fart, i trick, l lugn). v: var (i inne, u ute, b båda).
     x: passar inte (v valp eller kattunge, s äldre, r ryggkänslig ras). g: godis används. p: produkt som hjälper till. */
  var HUND = [
    { id: "rulle", n: "Godisrullen", m: 5, t: "n", v: "i", g: 1, h: "En handduk och lite godis", s: ["Lägg handduken platt och strö ut godiset.", "Rulla ihop den löst.", "Låt § nosa och rulla upp den på egen hand."], q: "För lätt? Vik in kanterna eller knyt en lös knut." },
    { id: "muggar", n: "Tre muggar", m: 5, t: "n", v: "i", g: 1, h: "Tre plastmuggar och lite godis", s: ["Ställ muggarna upp och ner på golvet. Göm godis under en av dem medan § tittar.", "Säg ”sök” och lyft muggen som § markerar med nosen.", "Byt plats på muggarna när § har förstått leken."], q: "Hitta rätt ska alltid löna sig. Lyft hellre fel mugg och försök igen än att säga nej." },
    { id: "kartong", n: "Kartongjakten", m: 15, t: "n", v: "i", g: 1, h: "Fyra eller fem kartonger utan tejp och klamrar", s: ["Ställ ut kartongerna i ett rum och lägg godis i två av dem.", "Släpp in § och låt nosen göra jobbet. Säg så lite som möjligt.", "Lägg nytt godis i andra kartonger och kör en runda till."], q: "Äter § kartong? Välj Tre muggar i stället." },
    { id: "regn", n: "Godisregn i gräset", m: 5, t: "n", v: "u", g: 1, h: "En näve torrfoder", s: ["Välj en plats med lite högre gräs, långt från vägen.", "Strö ut fodret på ett par kvadratmeter.", "Säg ”sök” och låt § leta i sin egen takt."], q: "Några minuters sök gör många hundar lugnare än en lång löptur." },
    { id: "gomma", n: "Kurragömma", m: 15, t: "n", v: "i", g: 1, h: "Någon som håller i §, eller ett säkert ”stanna kvar”", s: ["Göm dig bakom en dörr eller ett draperi.", "Ropa en gång och var sedan tyst.", "Fira ordentligt när § hittar dig. Göm dig svårare nästa gång."], q: "Det här tränar inkallning utan att det känns som träning." },
    { id: "spar", n: "Första spåret", m: 15, t: "n", v: "u", g: 1, h: "Sele, lång lina och godis", s: ["Trampa ett rakt spår på tjugo steg i gräset. Lägg en godisbit i vartannat fotspår och en liten hög sist.", "Vänta fem minuter.", "Låt § följa spåret i sele, med nosen i marken och dig bakom."], q: "Nästa gång lägger du en sväng i spåret.", p: "nord-sele" },
    { id: "nosprom", n: "Nospromenaden", m: 30, t: "l", v: "u", h: "Sele och ett långt koppel", s: ["Den här promenaden bestämmer § vägen, så länge det är säkert.", "Stanna varje gång § stannar, och låt nosen bli klar.", "Lägg undan telefonen. Räkna i stället hur många saker § vill undersöka."], q: "Det gör inget om ni bara kommer ett kvarter." },
    { id: "tass", n: "High five", m: 5, t: "i", v: "b", g: 1, h: "Små godisbitar", s: ["Håll en godisbit i stängd hand, i höjd med §s bröst.", "Beröm och ge godiset i samma stund som tassen rör handen.", "Byt till öppen handflata när det sitter, och lägg till orden ”high five”."], q: "Fem lyckade försök räcker. Sluta medan det är roligt." },
    { id: "snurra", n: "Snurra ett varv", m: 5, t: "i", v: "b", g: 1, x: "r", h: "Små godisbitar", s: ["Håll en godisbit vid nosen och rita en stor, långsam cirkel.", "Belöna när § har gått hela varvet.", "Träna åt båda hållen, men max tre varv i taget."], q: "Välj ett underlag som inte är halt." },
    { id: "stada", n: "Städa leksakerna", m: 15, t: "i", v: "i", g: 1, h: "En låda och två leksaker", s: ["Belöna när § tar en leksak i munnen.", "Håll lådan under hakan och byt leksaken mot godis, så att den ramlar i.", "Flytta lådan ett litet steg bort när det går bra."], q: "Det tar några dagar att lära sig. Sedan städar § åt dig." },
    { id: "namn", n: "Leksaken med namn", m: 15, t: "i", v: "i", g: 1, h: "En favoritleksak", s: ["Säg leksakens namn precis när § tar den. Upprepa fem gånger.", "Lägg den på golvet och fråga efter den.", "Lägg en annan sak bredvid och se om § väljer rätt."], q: "Välj ett kort namn som inte liknar något annat du brukar säga." },
    { id: "nosihand", n: "Nosen i handen", m: 5, t: "i", v: "b", g: 1, h: "Små godisbitar", s: ["Håll fram en öppen hand, en decimeter från nosen.", "Beröm och belöna när nosen nuddar handen.", "Flytta handen lite i taget, så att § följer efter."], q: "Praktiskt på riktigt: hos veterinären, på vågen och förbi andra hundar." },
    { id: "matta", n: "Gå till mattan", m: 15, t: "l", v: "i", g: 1, h: "En liten matta eller filt", s: ["Lägg ut mattan och belöna allt intresse för den.", "Belöna sedan bara när § ligger på den, lugnt och flera gånger i rad.", "Säg ”matta” precis innan § går dit."], q: "Ta med mattan till kaféet, så vet § vad som gäller där också." },
    { id: "slicka", n: "Slickstunden", m: 15, t: "l", v: "i", g: 1, h: "En slickmatta eller en tallrik med mönster", s: ["Blöt upp lite av §s vanliga foder och mosa det.", "Bred ut det tunt på mattan.", "Ställ den på ett lugnt ställe och låt § hålla på ifred."], q: "Att slicka gör de flesta hundar lugna. Bra inför besök, klippning av klor och åska.", p: "slick-matta" },
    { id: "massage", n: "Massagen", m: 5, t: "l", v: "b", h: "Bara dina händer", s: ["Sätt dig bredvid § och låt handen vila på bogen.", "Stryk långsamt längs ryggens sidor, aldrig på själva ryggraden.", "Sluta efter en minut och se vad § gör. Kommer § närmare fortsätter du."], q: "Känn efter knölar, fästingar och ömma ställen på samma gång." },
    { id: "kamp", n: "Kamplek med regler", m: 5, t: "k", v: "b", x: "vsr", h: "Ett rep eller en mjuk kampleksak", s: ["Säg ”ta” och dra mjukt i sidled, aldrig uppåt.", "Säg ”tack” och håll repet stilla mot benet tills § släpper.", "Belöna med att leken börjar igen."], q: "Hamnar tänderna på handen tar ni paus en halv minut.", p: "knut-rep" },
    { id: "hamta", n: "Hämta och byt", m: 15, t: "k", v: "u", g: 1, h: "Två likadana leksaker", s: ["Kasta den ena lågt, så att § springer och inte hoppar.", "Visa den andra när § är på väg tillbaka.", "Kasta den när § släpper den första. Fem kast räcker."], q: "Värm upp med några minuters promenad först." },
    { id: "bana", n: "Hinderbana i vardagsrummet", m: 15, t: "k", v: "i", g: 1, h: "En stol, en handduk och två flaskor", s: ["Bygg en slinga: under stolen, över handduken och runt flaskorna.", "Led § genom banan med en godisbit i handen.", "Ta tid när ni kan den. Slå ert eget rekord."], q: "Allt ska gå att göra med alla fyra tassarna på golvet." },
    { id: "parkour", n: "Stadsparkour", m: 30, t: "k", v: "u", g: 1, x: "vsr", h: "Sele och vanliga promenadvägen", s: ["Leta upp tre saker att använda: en låg stubbe, en bänk och en stolpe.", "Framtassarna upp på stubben, under bänken och ett varv runt stolpen.", "Belöna varje gång och välj nya saker i morgon."], q: "Högst i höjd med armbågen, och aldrig hopp ner på asfalt." },
    { id: "stoppdans", n: "Spring och stanna", m: 5, t: "k", v: "u", g: 1, x: "s", h: "En öppen plats och koppel", s: ["Spring tio steg tillsammans med §.", "Tvärstanna och var helt tyst.", "Belöna när § stannar och tittar på dig. Upprepa fem gånger."], q: "Bra när § har för mycket fart för att lyssna." },
    { id: "smyg", n: "Smygjakten", m: 5, t: "k", v: "b", h: "En mjuk leksak på ett snöre", s: ["Dra leksaken långsamt längs marken, bort från §.", "Stanna ibland, så att § får smyga ikapp.", "Låt § fånga den och bära runt på den en stund."], q: "Lugn jakt med tassarna på marken passar hundar i alla åldrar. Lägg undan snöret efteråt." },
    { id: "tarning", n: "Promenadtärningen", m: 30, t: "l", v: "u", g: 1, h: "En tärning, eller en i telefonen", s: ["Slå tärningen vid varje korsning. Udda är vänster, jämnt är höger.", "Slår du en sexa får § välja väg.", "Gör ett trick vid varje sväng."], q: "Ni hittar garanterat en gata ni aldrig har gått på." },
    { id: "nytt", n: "Fem nya saker", m: 15, t: "l", v: "i", g: 1, h: "Fem ofarliga saker hemifrån", s: ["Lägg ut till exempel ett paraply, en skopa, en folieform, en korg och en väska.", "Låt § gå fram själv. Locka inte och tryck inte på.", "Belöna varje gång nosen vågar sig fram."], q: "Särskilt bra för unga och försiktiga hundar." },
    { id: "vante", n: "Hitta vanten", m: 15, t: "n", v: "u", g: 1, h: "En vante som luktar du", s: ["Lägg vanten i gräset medan § ser på. Säg ”sök” och belöna fyndet.", "Göm den några meter bort medan § väntar.", "Tappa den i smyg på promenaden och be § leta."], q: "En dag kommer du att ha nytta av det på riktigt." },
    { id: "fika", n: "Utefikat", m: 30, t: "l", v: "u", g: 1, h: "En filt, en termos och ett tuggben", s: ["Leta upp en lugn plats med utsikt.", "Lägg ut filten och ge § tuggbenet.", "Sitt en kvart och gör ingenting alls."], q: "Att bara vara tillsammans är också en aktivitet.", p: "hjort-tuggben" }
  ];
  var KATT = [
    { id: "fjader", n: "Fjäderjakten", m: 5, t: "k", v: "i", h: "En vippa eller ett snöre på en pinne", s: ["Låt fjädern smyga bort från §, som ett byte gör.", "Göm den bakom en kudde och låt den röra sig lite.", "Låt § fånga den på riktigt, minst var tredje gång."], q: "Lägg undan vippan efteråt. Snören är farliga att svälja.", p: "fjader-vippa" },
    { id: "slott", n: "Kartongslottet", m: 15, t: "k", v: "i", h: "Två eller tre kartonger", s: ["Ta bort tejp och klamrar och skär ut dörrar i olika storlek.", "Ställ kartongerna intill varandra, så att det blir gångar.", "Dra en leksak förbi öppningarna."], q: "Byt plats på kartongerna om en vecka, så är slottet nytt igen." },
    { id: "godisspar", n: "Godisspåret", m: 5, t: "n", v: "i", g: 1, h: "Tio små godisbitar eller lite torrfoder", s: ["Lägg ut bitarna på olika höjd: på golvet, en stol och klösträdet.", "Visa den första för §.", "Dra dig undan och låt § jaga resten."], q: "Använd en del av kvällsmaten, så blir det inget extra." },
    { id: "agg", n: "Äggkartongen", m: 5, t: "n", v: "i", g: 1, h: "En ren äggkartong av papp", s: ["Lägg några torrfoderkulor i varannan grop.", "Ställ den öppen första gången.", "Lägg på locket löst när § har förstått."], q: "Tassarna får jobba precis som vid ett råtthål." },
    { id: "toarulle", n: "Toarullen", m: 5, t: "n", v: "i", g: 1, h: "En tom toarulle", s: ["Klipp några hål som är större än godiset.", "Vik igen ena änden, fyll på och vik igen den andra.", "Rulla den mot § och se vad som händer."], q: "Gör hålen större om § tröttnar." },
    { id: "badkar", n: "Bollen i badkaret", m: 5, t: "k", v: "i", h: "En lätt boll och ett torrt badkar", s: ["Lägg bollen i badkaret. En stor låda går också bra.", "Snurra igång den med handen.", "Lyft i § eller låt § hoppa i själv."], q: "Kontrollera att badkaret är helt torrt, annars blir det halt." },
    { id: "tunnel", n: "Papperstunneln", m: 5, t: "k", v: "i", h: "En stor papperskasse", s: ["Klipp av handtagen, så att § inte kan fastna.", "Klipp upp botten och lägg kassen på sidan.", "Rassla med en leksak på andra sidan."], q: "Använd aldrig plastpåsar." },
    { id: "tass", n: "High five", m: 5, t: "i", v: "i", g: 1, h: "Små godisbitar", s: ["Håll en godisbit mellan fingrarna, strax ovanför §s nos.", "Ge den när tassen rör din hand.", "Byt till öppen handflata när det sitter."], q: "Tre försök åt gången är lagom. Katter lär sig bäst i korta pass." },
    { id: "nosihand", n: "Nosen i handen", m: 5, t: "i", v: "i", g: 1, h: "Små godisbitar", s: ["Håll fram ett finger, en decimeter från nosen.", "Belöna när § nosar på det.", "Flytta fingret lite i taget, så att § följer efter."], q: "Bra när § ska gå in i transportburen utan att bli buren." },
    { id: "bur", n: "Mysburen", m: 15, t: "l", v: "i", g: 1, h: "Transportburen och en filt", s: ["Ställ buren öppen med en mjuk filt i.", "Lägg en godisbit vid öppningen och en längst in.", "Låt den stå framme. Stäng aldrig dörren i dag."], q: "Nästa veterinärbesök blir mycket lugnare." },
    { id: "tv", n: "Fågel-tv", m: 15, t: "l", v: "i", h: "Ett fönster med utsikt", s: ["Ställ en stol, bädd eller hylla vid fönstret.", "Häng fågelmat utanför, på säkert avstånd.", "Sätt dig bredvid och titta tillsammans."], q: "Kontrollera att fönstret är stängt eller har nät." },
    { id: "borst", n: "Borststunden", m: 5, t: "l", v: "i", h: "En mjuk borste", s: ["Vänta tills § redan ligger och vilar.", "Borsta kinderna och under hakan först.", "Sluta när svansen börjar slå, även om du inte är klar."], q: "Kort och ofta är bättre än länge och sällan." },
    { id: "topptur", n: "Toppturen", m: 15, t: "k", v: "i", g: 1, x: "vs", h: "Klösträd eller hyllor och lite godis", s: ["Lägg en godisbit på varje våningsplan.", "Peka eller knacka på den lägsta.", "Låt § klättra till toppen och få den bästa biten där."], q: "Kontrollera först att trädet står stadigt.", p: "tall-klostrad" },
    { id: "skatt", n: "Skattlådan", m: 15, t: "n", v: "i", g: 1, h: "En låg låda och silkespapper", s: ["Skrynkla pappret till bollar och fyll lådan.", "Göm några godisbitar och en leksak bland bollarna.", "Låt § gräva fram skatten."], q: "Ta bort tejp och snören från pappret." },
    { id: "kvall", n: "Jaga, fånga, äta", m: 15, t: "k", v: "i", g: 1, h: "En vippa och kvällsmaten", s: ["Lek jaktlek i fem till tio minuter.", "Gör leken långsammare på slutet och låt § fånga bytet.", "Ställ fram kvällsmaten direkt efteråt."], q: "Så ser en katts naturliga kväll ut, och sedan kommer sömnen.", p: "fjader-vippa" },
    { id: "doft", n: "Doftbiblioteket", m: 15, t: "n", v: "i", h: "Tre saker utifrån", s: ["Ta in till exempel en kotte, en pinne och en sten.", "Lägg dem på en handduk på golvet.", "Låt § läsa dagens nyheter med nosen."], q: "Ta aldrig in växter eller blommor. Många är giftiga för katter." },
    { id: "isbit", n: "Isbiten", m: 5, t: "k", v: "i", x: "v", h: "En isbit och ett hårt golv", s: ["Lägg en isbit på köksgolvet.", "Putta på den, så att den glider.", "Torka upp när jakten är över."], q: "Extra roligt en varm dag." },
    { id: "utflykt", n: "Upptäcktsfärd i sele", m: 30, t: "l", v: "u", g: 1, x: "v", h: "Kattsele som sitter bra, och koppel", s: ["Vänj § vid selen inne först, några minuter i taget.", "Välj en lugn plats utan hundar och bilar.", "Följ efter §, inte tvärtom."], q: "Ta med buren, så finns det en trygg plats att gå in i.", p: "tur-kattsele" }
  ];
  var TYP = { n: ["Nosen", "nos"], k: ["Fart", "fart"], i: ["Trick", "trick"], l: ["Lugnt", "lugn"] };
  var IKON = {
    n: '<path d="M5 16c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/><path d="M5 22c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/><circle cx="14" cy="6.5" r="2.6"/>',
    k: '<circle cx="14" cy="14" r="9"/><path d="M7 8.5c4 2 6 6 5.500 14M21 8.500c-4 2-6 6-5.500 14"/>',
    i: '<path d="m14 4 3 6.600 7.200.8-5.400 4.800 1.500 7.100L14 19.700 7.700 23.300l1.500-7.100L3.800 11.400l7.200-.8z"/>',
    l: '<path d="M22 16.500A9 9 0 1 1 11.500 6a7.200 7.200 0 0 0 10.500 10.500z"/>'
  };
  var lk = { tid: 15, typ: "", kort: null, sett: [], act: null, vand: false }, TMP = {};

  function reducerad() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function lista(c) { return c.species === "katt" ? KATT : HUND; }
  function hitta(c, id) { return lista(c).filter(function (x) { return x.id === id; })[0]; }
  function man(c) { var b = c.born && new Date(c.born); return b && !isNaN(b) ? (Date.now() - b) / (DAG * 30.44) : null; }
  function grupp(c) { var m = man(c); return m == null ? "" : m < 12 ? "v" : m >= (c.species === "katt" ? 132 : 96) ? "s" : ""; }
  function rygg(c) { return /tax|basset|corgi|dachs/i.test(String(c.breed) + " " + T.breedName(c)); }
  function passar(x, c) { var no = x.x || ""; return no.indexOf(grupp(c) || "-") < 0 && !(no.indexOf("r") >= 0 && rygg(c)); }
  function mina(c) {
    var o = c.ex ? (TMP[c.id] = TMP[c.id] || { lek: [], lekFav: [] }) : c;
    if (!Array.isArray(o.lek)) o.lek = []; if (!Array.isArray(o.lekFav)) o.lekFav = [];
    return o;
  }
  function spara(c) { if (!c.ex) T.save(); }
  function pool(c, tid, typ) {
    var l = lista(c).filter(function (x) { return passar(x, c); }), f = l.filter(function (x) { return x.m <= tid && (!typ || x.t === typ); });
    return f.length ? f : l.filter(function (x) { return x.m <= tid; });
  }
  /* Dagens lek är densamma hela dagen, och ny i morgon. */
  function dagens(c) {
    var l = pool(c, 15, ""), t = om.iso(om.today()) + c.id, h = 7;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
    return l[h % l.length];
  }
  function dra(c) {
    var l = pool(c, lk.tid, lk.typ), nu = lk.kort && lk.kort.id, g = mina(c).lek, gr = om.iso(new Date(Date.now() - 10 * DAG));
    var ny = l.filter(function (x) { return x.id !== nu && lk.sett.indexOf(x.id) < 0; });
    if (!ny.length) { lk.sett = []; ny = l.filter(function (x) { return x.id !== nu; }); }
    if (!ny.length) ny = l;
    var ogjort = ny.filter(function (x) { return !g.some(function (y) { return y.id === x.id && y.d >= gr; }); });
    if (ogjort.length) ny = ogjort;
    return ny[Math.floor(Math.random() * ny.length)];
  }
  function med(s, c) { return esc(s).replace(/§s\b/g, esc(gen(c.name))).replace(/§/g, esc(c.name)); }
  function ico(t) { return '<svg class="lk-i" viewBox="0 0 28 28" aria-hidden="true">' + IKON[t] + "</svg>"; }
  function plats(x) { return x.v === "i" ? "inne" : x.v === "u" ? "ute" : "inne eller ute"; }

  function fram(c) {
    var x = lk.kort; if (!x) return "";
    var o = mina(c), idag = om.iso(om.today()), gjort = o.lek.some(function (y) { return y.id === x.id && y.d === idag; }), fav = o.lekFav.indexOf(x.id) >= 0, ggr = o.lek.filter(function (y) { return y.id === x.id; }).length;
    var pr = x.p && T.prod(x.p), al = x.g && c.allergy && c.allergy.length;
    return '<article class="lk-f lk-' + TYP[x.t][1] + '" id="lkFram" tabindex="-1"><header>' + ico(x.t) + "<span>" + TYP[x.t][0] + " · " + x.m + " min · " + plats(x) + '</span><button type="button" class="lk-fav" data-act="lekFav" aria-pressed="' + fav + '" aria-label="Spara ' + esc(x.n) + ' bland favoriterna">' + T.HEART + "</button></header><h2>" + esc(x.n) + '</h2><p class="lk-b"><b>Ta fram</b> ' + med(x.h, c) + ".</p><ol>" + x.s.map(function (s) { return "<li>" + med(s, c) + "</li>"; }).join("") + '</ol><p class="lk-q">' + med(x.q, c) + (grupp(c) === "s" && x.t === "k" ? " Ta det i " + esc(gen(c.name)) + " egen takt." : "") + "</p>" +
      (al ? '<p class="lk-al">Välj godis utan ' + esc(c.allergy.join(" och ")) + ".</p>" : "") +
      '<div class="acts"><button type="button" class="btn pri" data-act="lekGjort"' + (gjort ? " disabled" : "") + ">" + (gjort ? "Gjort i dag" : "Vi gjorde det!") + '</button><button type="button" class="btn ghost" data-act="lekDra">Nytt kort</button></div>' +
      (ggr ? '<p class="note">Ni har gjort den ' + (ggr === 1 ? "en gång" : ggr + " gånger") + ".</p>" : pr ? '<p class="note">Hjälper till: <a href="#p-' + pr.id + '">' + esc(pr.n) + "</a></p>" : "") + "</article>";
  }
  function bak(c) {
    var paw = '<svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + "</svg>";
    return '<button type="button" class="lk-bak" data-act="lekDra" data-dag="1"><span class="lk-mon" aria-hidden="true">' + paw + paw + paw + paw + paw + paw + '</span><span class="lk-av" aria-hidden="true">' + T.avatar(c) + '</span><b>Dagens lek för ' + esc(c.name) + '</b><span class="btn sun">Vänd kortet</span></button>';
  }
  function vecka(c) {
    var o = mina(c), t = om.today(), m = new Date(t); m.setDate(m.getDate() - (m.getDay() + 6) % 7);
    var d = ["M", "T", "O", "T", "F", "L", "S"].map(function (b, i) { var x = new Date(m); x.setDate(x.getDate() + i); var k = om.iso(x), n = o.lek.filter(function (y) { return y.d === k; }).length; return [b, n, k === om.iso(t), x.toLocaleDateString("sv-SE", { weekday: "long" })]; });
    var sum = d.reduce(function (a, x) { return a + x[1]; }, 0);
    var fav = o.lekFav.map(function (id) { return hitta(c, id); }).filter(Boolean), sen = [];
    o.lek.slice().reverse().forEach(function (y) { if (sen.indexOf(y.id) < 0 && hitta(c, y.id)) sen.push(y.id); });
    return '<section class="panel stack lk-v"><h2>' + esc(gen(c.name)) + ' vecka</h2><ol class="lk-dag">' + d.map(function (x) { return '<li class="' + (x[1] ? "on" : "") + (x[2] ? " nu" : "") + '"><i aria-hidden="true">' + (x[1] ? '<svg viewBox="0 0 48 48">' + T.PAW + "</svg>" : "") + '</i><span aria-hidden="true">' + x[0] + '</span><span class="sr">' + x[3] + ": " + (x[1] ? x[1] + (x[1] === 1 ? " lek" : " lekar") : "ingen lek") + "</span></li>"; }).join("") + "</ol><p>" + (sum ? "<b>" + (sum === 1 ? "En stund" : sum + " stunder") + " tillsammans den här veckan.</b> " + (sum >= 3 ? "Det märker " + esc(c.name) + "." : "Några korta stunder i veckan gör stor skillnad.") : "Några korta stunder i veckan gör stor skillnad. Gör en lek och tryck på <b>Vi gjorde det!</b>") + "</p>" +
      (fav.length ? '<div><b class="lk-l">Favoriter</b><div class="chips">' + fav.map(knapp).join("") + "</div></div>" : "") +
      (sen.length ? '<div><b class="lk-l">Gjort senast</b><div class="chips">' + sen.slice(0, 5).map(function (id) { return knapp(hitta(c, id)); }).join("") + "</div></div>" : "") + (c.ex ? '<p class="note">' + esc(c.name) + ' är ett exempeldjur. <a href="#djurpasset">Skapa ett Djurpass</a>, så sparas era stunder och lekarna väljs efter ålder.</p>' : "") + "</section>";
  }
  function knapp(x) { return '<button type="button" class="chip" data-act="lekVisa" data-id="' + x.id + '">' + esc(x.n) + "</button>"; }
  function alla(c) {
    var l = lista(c).filter(function (x) { return passar(x, c); });
    return '<details class="panel lk-alla"><summary><h2>Alla ' + l.length + " lekar för " + esc(c.name) + "</h2></summary>" + ["n", "k", "i", "l"].map(function (t) { return '<div><b class="lk-l">' + ico(t) + TYP[t][0] + '</b><div class="chips">' + l.filter(function (x) { return x.t === t; }).map(knapp).join("") + "</div></div>"; }).join("") + "</details>";
  }
  function val(act, l, v) { return '<div class="chips">' + l.map(function (x) { return '<button type="button" class="chip" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(v)) + '">' + x[1] + "</button>"; }).join("") + "</div>"; }
  function kort(c) { return lk.kort ? fram(c) : bak(c); }

  V.lek = function () {
    var c = T.cur(); if (lk.act !== c.id || (lk.kort && lista(c).indexOf(lk.kort) < 0)) { lk.act = c.id; lk.kort = null; lk.sett = []; }
    var g = grupp(c), fl = S.pets.length > 1 ? S.pets : [];
    return '<div class="wrap lk"><header class="page-head"><span class="eyebrow">Leklådan</span><h1>Vad hittar vi på, ' + esc(c.name) + '?</h1><p class="lead">Dra ett kort och ha roligt en stund. Det mesta har du redan hemma.</p></header>' +
      (fl.length ? '<div class="chips lk-pets" role="group" aria-label="Husdjur">' + fl.map(function (p) { return '<button type="button" class="chip" data-act="lekPet" data-id="' + esc(p.id) + '" aria-pressed="' + (p.id === c.id) + '">' + esc(p.name) + "</button>"; }).join("") + "</div>" : "") +
      '<div class="lk-g"><div class="lk-h"><div class="lk-kort" id="lkKort" aria-live="polite">' + kort(c) + '</div></div><div class="stack"><section class="panel stack lk-val"><div><b class="lk-l">Hur lång tid har ni?</b>' + val("lekTid", [[5, "5 min"], [15, "En kvart"], [30, "Gott om tid"]], lk.tid) + '</div><div><b class="lk-l">Vad är ni sugna på?</b>' + val("lekTyp", [["", "Överraska oss"], ["n", "Nosen"], ["k", "Fart"], ["i", "Trick"], ["l", "Lugnt"]], lk.typ) + "</div>" + (g ? '<p class="note">' + (g === "v" ? "Lekar som är för tunga för en växande " + (c.species === "katt" ? "kattunge" : "valp") + " är borttagna." : "Lekar med hopp och tvära vändningar är borttagna, eftersom " + esc(c.name) + " är senior.") + "</p>" : "") + '</section><div id="lkVecka">' + vecka(c) + "</div></div></div>" + alla(c) +
      '<p class="note lk-k">Räkna in godiset i dagsmängden. <a href="#omsorg/vikt">Räkna ut dagsmängden</a>. Är ' + esc(c.name) + " skadad, sjuk eller ovanligt trött frågar du veterinären först. Var alltid med när ni leker.</p></div>";
  };
  T.AFTER.lek = function () { lk.vand = false; };

  function visa(x, tyst) {
    var c = T.cur(), b = $("#lkKort"); lk.kort = x; if (lk.sett.indexOf(x.id) < 0) lk.sett.push(x.id);
    if (!b) return;
    function in2() { b.innerHTML = kort(c); var f = $("#lkFram"); if (f && !tyst) f.focus({ preventScroll: true }); var y = b.getBoundingClientRect(); if (y.top < 60 || y.top > innerHeight * .45) scrollTo({ top: scrollY + y.top - 86, behavior: reducerad() ? "auto" : "smooth" }); }
    if (reducerad() || lk.vand) { in2(); return; }
    lk.vand = true; b.classList.add("ut");
    setTimeout(function () { b.classList.remove("ut"); b.classList.add("in"); in2(); setTimeout(function () { b.classList.remove("in"); lk.vand = false; }, 420); }, 230);
  }
  ACT.lekDra = function (el) { var c = T.cur(); visa(el.dataset.dag && lk.tid >= dagens(c).m && !lk.typ ? dagens(c) : dra(c)); };
  ACT.lekVisa = function (el) { var x = hitta(T.cur(), el.dataset.id); if (x) visa(x); };
  function satt(k, v, act) {
    lk[k] = v; lk.sett = [];
    $$('[data-act="' + act + '"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === String(v))); });
    if (!lk.kort || lk.kort.m > lk.tid || (lk.typ && lk.kort.t !== lk.typ)) visa(dra(T.cur()), true);
  }
  ACT.lekTid = function (el) { satt("tid", +el.dataset.v, "lekTid"); };
  ACT.lekTyp = function (el) { satt("typ", el.dataset.v, "lekTyp"); };
  ACT.lekPet = function (el) { S.act = el.dataset.id; T.save(); T.render(); };
  function rita() { var c = T.cur(), v = $("#lkVecka"), b = $("#lkKort"); if (b) b.innerHTML = kort(c); if (v) v.innerHTML = vecka(c); }
  ACT.lekGjort = function (el) {
    var c = T.cur(), x = lk.kort, o = mina(c), d = om.iso(om.today()); if (!x || o.lek.some(function (y) { return y.id === x.id && y.d === d; })) return;
    var r = el.getBoundingClientRect(); if (T.burst) T.burst(r.left + r.width / 2, r.top);
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) { }
    o.lek.push({ id: x.id, d: d }); if (o.lek.length > 300) o.lek.splice(0, o.lek.length - 300); spara(c); rita();
    var f = $("#lkFram"); if (f) f.focus({ preventScroll: true });
    toast("Bra jobbat, " + c.name + "!", function () { var i = o.lek.map(function (y) { return y.id + y.d; }).lastIndexOf(x.id + d); if (i >= 0) o.lek.splice(i, 1); spara(c); rita(); });
  };
  ACT.lekFav = function () {
    var c = T.cur(), x = lk.kort, l = mina(c).lekFav, i = x ? l.indexOf(x.id) : -1; if (!x) return;
    if (i >= 0) l.splice(i, 1); else l.push(x.id); spara(c); rita(); var b = $(".lk-fav"); if (b) b.focus({ preventScroll: true });
  };

  /* Till startsidan, Djurpasset, Omsorg och Nosa */
  T.lekDagens = function (c) { c = c || T.cur(); var x = dagens(c); return { n: x.n, p: x.m + " minuter, " + plats(x) + "." }; };
  T.lekKort = function () { var c = T.cur(), x = dagens(c); return '<a class="mk-kn lk-kn" href="#lek"><span class="lk-kn-i" aria-hidden="true">' + ico(x.t) + "</span><span><b>Vad hittar vi på i dag?</b><small>Dagens lek för " + esc(c.name) + ": " + esc(x.n) + ", " + x.m + " min.</small></span></a>"; };
  T.lekNosa = function (sp, kort5) {
    var c = T.petFor(sp), l = pool(c, kort5 ? 5 : 15, ""), a = dagens(c), b = l.filter(function (x) { return x.id !== a.id && x.t !== a.t; })[0] || l[0];
    function rad(x) { return x.n + ", " + x.m + " min " + plats(x) + ": " + x.s.map(function (s) { return s.replace(/§s\b/g, gen(c.name)).replace(/§/g, c.name); }).join(" "); }
    return "Här är två lekar för " + c.name + ".\n\n" + rad(a) + "\n\n" + rad(b) + "\n\nI Leklådan drar du ett nytt kort när du vill, och lekarna väljs efter ålder. {{lek}}";
  };
  T.lekL = { hund: HUND, katt: KATT };
})();
