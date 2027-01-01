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
    if (!ny.length) { lk.sett = []; ny = l.filter(function (x) { return x.id !== nu; }); if (nu && l.length) toast(l.length === 1 ? "Det här är det enda kortet som passar valen. Välj mer tid eller en annan sort för fler." : "Du har sett alla " + l.length + " kort som passar valen. Nu börjar leken om."); }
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

/* ---------- Djurögon: se färgerna som husdjuret ser dem ----------
   Hundar och katter har två sorters tappar (cirka 429 och 555 nm hos hund, 450 och 555 nm hos katt), så rött och grönt blir
   nästan samma färg. Vi räknar om varje bildpunkt i linjärt ljus med matrisen för en människa som saknar de gröna tapparna
   (Viénot 1999), som ligger närmast. Skärpan följer 20/75 hos hund och 20/150 hos katt. Allt räknas i webbläsaren. */
(function () {
  "use strict";
  var T = window.T, $ = T.$, $$ = T.$$, esc = T.esc, V = T.V, ACT = T.ACT, ON = T.ON, S = T.S, D = T.D, gen = T.gen;
  var LIN = new Float32Array(256), GAM = new Uint8ClampedArray(4097), i;
  for (i = 0; i < 256; i++) LIN[i] = i <= 10 ? i / 255 / 12.92 : Math.pow((i / 255 + .055) / 1.055, 2.4);
  for (i = 0; i <= 4096; i++) GAM[i] = Math.round(255 * (i / 4096 <= .0031308 ? i / 4096 * 12.92 : 1.055 * Math.pow(i / 4096, 1 / 2.4) - .055));
  function gam(v) { return GAM[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096 + .5) | 0]; }
  function syn(r, g, b, sp) { var y = .29275 * r + .70725 * g, z = b - .02234 * (r - g); if (sp === "katt") { z = y + (z - y) * .8; } return [y, y, z]; }
  function rgb(h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); }
  function hexa(l) { return "#" + l.map(function (v) { return ("0" + gam(v).toString(16)).slice(-2); }).join(""); }
  function hex(h, sp) { var c = rgb(h); return hexa(syn(LIN[c[0]], LIN[c[1]], LIN[c[2]], sp)); }
  function lab(h) {
    var c = rgb(h).map(function (v) { return LIN[v]; }), f = function (t) { return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
    var x = f((.4124 * c[0] + .3576 * c[1] + .1805 * c[2]) / .9505), y = f(.2126 * c[0] + .7152 * c[1] + .0722 * c[2]), z = f((.0193 * c[0] + .1192 * c[1] + .9505 * c[2]) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  /* skillnaden mot underlaget. I gräs och löv väger ljusskillnaden lättare och mörka färger dras ner, eftersom skuggorna redan är mörka. VIKT: [ljusets vikt, grovt underlag] */
  function skillnad(a, b, vikt, grov) { var p = lab(a), q = lab(b), d = Math.sqrt(Math.pow(vikt * (p[0] - q[0]), 2) + Math.pow(p[1] - q[1], 2) + Math.pow(p[2] - q[2], 2)); return grov && p[0] < q[0] ? d * (.55 + .45 * p[0] / q[0]) : d; }
  var MARK = { gras: ["Gräs", "i gräs", "#5F8F3E"], lov: ["Höstlöv", "bland höstlöv", "#AF632C"], sno: ["Snö", "i snö", "#EDF2F6"], golv: ["Trägolv", "på ett trägolv", "#C4935A"] };
  var VIKT = { gras: [.5, 1], lov: [.5, 1], sno: [1, 0], golv: [.8, 0] };
  function synlig(h, m, sp) { var b = MARK[m][2], v = VIKT[m]; return sp ? skillnad(hex(h, sp), hex(b, sp), v[0], v[1]) : skillnad(h, b, v[0], v[1]); }
  function niva(v) { return v < 18 ? 0 : v < 34 ? 1 : 2; }
  var ORD = ["smälter in", "syns ganska bra", "syns tydligt"];

  /* räkna om en bild; läge "" = dag, "skym" = skymning */
  function bild(src, sp, skym) {
    var w = src.width || src.naturalWidth, h = src.height || src.naturalHeight, c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); c.width = w; c.height = h; x.drawImage(src, 0, 0, w, h);
    var im = x.getImageData(0, 0, w, h), d = im.data, n = w * h, R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), k, j, L = skym ? (sp ? .5 : .5 / 6) : 1;
    for (k = 0, j = 0; k < n; k++, j += 4) {
      var r = LIN[d[j]], g = LIN[d[j + 1]], b = LIN[d[j + 2]];
      if (sp) { var y = .29275 * r + .70725 * g, z = b - .02234 * (r - g); if (sp === "katt") z = y + (z - y) * .8; r = g = y; b = z; }
      if (skym) { var m = .3 * r + .59 * g + .11 * b, s = sp ? .35 : .15; r = (m + (r - m) * s) * L; g = (m + (g - m) * s) * L; b = (m + (b - m) * s) * L * 1.25; }
      R[k] = r; G[k] = g; B[k] = b;
    }
    if (sp) { /* en mobilbild täcker runt 65 grader: suddet i bildpunkter för 20/75 och 20/150 */
      var sig = w / 65 * .39 / (30 * 20 / (sp === "katt" ? 150 : 75)), pass = Math.max(1, Math.min(14, Math.round(sig * sig * 2))); [R, G, B].forEach(function (a) { mjuk(a, w, h, pass); });
    }
    for (k = 0, j = 0; k < n; k++, j += 4) { d[j] = gam(R[k]); d[j + 1] = gam(G[k]); d[j + 2] = gam(B[k]); }
    x.putImageData(im, 0, 0); return c;
  }
  function mjuk(a, w, h, pass) {
    var x, y, p, f, u, rad = new Float32Array(w), o;
    for (p = 0; p < pass; p++) {
      for (y = 0; y < h; y++) { o = y * w; f = a[o]; for (x = 0; x < w; x++) { u = a[o + x]; a[o + x] = (f + 2 * u + (x < w - 1 ? a[o + x + 1] : u)) / 4; f = u; } }
      for (x = 0; x < w; x++) rad[x] = a[x];
      for (y = 0; y < h; y++) { o = y * w; for (x = 0; x < w; x++) { u = a[o + x]; a[o + x] = (rad[x] + 2 * u + (y < h - 1 ? a[o + w + x] : u)) / 4; rad[x] = u; } }
    }
  }

  /* ---------- ängen, snön, löven och golvet: ritas med slump som alltid blir likadan ---------- */
  function slump(s) { return function () { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }
  function ton(h, f) { var c = rgb(h); return "rgb(" + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * f))); }).join(",") + ")"; }
  function boll(x, X, Y, r, f, skugga) {
    x.save(); x.fillStyle = skugga; x.beginPath(); x.ellipse(X + r * .1, Y + r * .92, r * 1.05, r * .28, 0, 0, 7); x.fill();
    var g = x.createRadialGradient(X - r * .38, Y - r * .45, r * .08, X, Y, r * 1.05); g.addColorStop(0, ton(f, 1.32)); g.addColorStop(.42, f); g.addColorStop(1, ton(f, .58)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
    x.clip(); x.strokeStyle = "rgba(255,255,255,.34)"; x.lineWidth = r * .09; x.beginPath(); x.arc(X - r * 1.05, Y - r * .1, r * 1.02, -1, 1); x.stroke(); x.beginPath(); x.arc(X + r * 1.12, Y + r * .1, r * 1.02, 2.2, 4.1); x.stroke(); x.restore();
  }
  function stra(x, q, X, Y, l, f) { var b = (q() - .5) * l * .9; x.strokeStyle = f; x.lineWidth = Math.max(1, l * .055); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + b * .2, Y - l * .6, X + b, Y - l); x.stroke(); }
  var GR = ["#5F8F3E", "#6E9E48", "#4F7C33", "#7DAA52", "#577F37", "#86A84E", "#466F2F"], LO = ["#B4602A", "#C98235", "#8E4A24", "#A8552B", "#D29A45", "#7A4626", "#9C6A35", "#B23F28"];
  function lovet(x, q, X, Y, s, f) { x.save(); x.translate(X, Y); x.rotate(q() * 6.3); x.scale(1, .5 + q() * .5); x.fillStyle = f; x.beginPath(); x.moveTo(0, -s); x.quadraticCurveTo(s * .95, -s * .35, 0, s); x.quadraticCurveTo(-s * .95, -s * .35, 0, -s); x.fill(); x.strokeStyle = "rgba(60,30,10,.28)"; x.lineWidth = Math.max(1, s * .07); x.beginPath(); x.moveTo(0, -s * .8); x.lineTo(0, s * 1.15); x.stroke(); x.restore(); }
  /* b = { x, y, r, f } i andelar av bredden; hel = bara mark (leken), annars himmel och skogsbryn överst */
  function scen(w, h, m, b, fro, hel) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), q = slump(fro || 71), H = hel ? 0 : h * .3, k = w / 1200, Y, X, n, i, t; c.width = w; c.height = h; x.lineCap = "round";
    var BY = b ? b.y * h : -1, br = b ? b.r * w : 0, lagt = !b;
    function lagg() { if (lagt) return; lagt = true; boll(x, b.x * w, BY, br, b.f, m === "sno" ? "rgba(90,110,140,.28)" : "rgba(20,25,10,.34)"); }
    if (!hel) {
      if (m === "golv") { var v = x.createLinearGradient(0, 0, w * .9, H); v.addColorStop(0, "#DDE3D6"); v.addColorStop(1, "#C9D3C3"); x.fillStyle = v; x.fillRect(0, 0, w, H); x.fillStyle = "rgba(255,250,225,.5)"; x.beginPath(); x.moveTo(w * .12, 0); x.lineTo(w * .3, 0); x.lineTo(w * .42, H); x.lineTo(w * .2, H); x.fill(); x.fillStyle = "#F6F4EE"; x.fillRect(0, H - 26 * k, w, 26 * k); x.fillStyle = "rgba(60,50,30,.18)"; x.fillRect(0, H - 2 * k, w, 4 * k); }
      else {
        var s = x.createLinearGradient(0, 0, 0, H); s.addColorStop(0, m === "lov" ? "#BFD0DA" : m === "sno" ? "#B9CDE0" : "#8FC0E2"); s.addColorStop(1, m === "lov" ? "#F0E4CF" : m === "sno" ? "#EAF1F6" : "#DCEDEE"); x.fillStyle = s; x.fillRect(0, 0, w, H + 4);
        for (i = 0; i < 46; i++) { X = i / 45 * w + (q() - .5) * 26 * k; t = H * (.42 + q() * .42); x.fillStyle = m === "lov" ? ["#A9703A", "#8C5A30", "#B98A45", "#6F6A3C"][(q() * 4) | 0] : m === "sno" ? ["#8FA39C", "#A5B6B0", "#B9C8C6"][(q() * 3) | 0] : ["#4C7040", "#5C8048", "#3F6238", "#6A8C50"][(q() * 4) | 0]; x.globalAlpha = .92; x.beginPath(); if (i % 3) x.ellipse(X, H - t * .42, 34 * k + q() * 26 * k, t * .56, 0, 0, 7); else { x.moveTo(X, H - t * 1.25); x.lineTo(X + 30 * k, H + 4); x.lineTo(X - 30 * k, H + 4); } x.fill(); } x.globalAlpha = 1;
      }
    }
    if (m === "golv") {
      var bas = ["#C4935A", "#BB8A52", "#CC9C64", "#B98650"], vp = -h * (hel ? 1.1 : .35), nx = 15, kant = function (X0, yy) { return w / 2 + (X0 - w / 2) * (yy - vp) / (h - vp); };
      for (i = -8; i < nx + 8; i++) { var a0 = i / nx * w, a1 = (i + 1) / nx * w; x.fillStyle = bas[(q() * 4) | 0]; x.beginPath(); x.moveTo(kant(a0, H), H); x.lineTo(kant(a1, H), H); x.lineTo(a1, h); x.lineTo(a0, h); x.fill(); x.strokeStyle = "rgba(70,40,15,.34)"; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(kant(a0, H), H); x.lineTo(a0, h); x.stroke(); for (n = 0; n < 5; n++) { var ax = a0 + q() * (a1 - a0), y0 = H + q() * (h - H) * .8, y1 = y0 + (h - H) * (.1 + q() * .25); x.strokeStyle = "rgba(90,50,20," + (.06 + q() * .12) + ")"; x.lineWidth = (1 + q() * 2) * k; x.beginPath(); x.moveTo(kant(ax, y0), y0); x.lineTo(kant(ax, Math.min(h, y1)), Math.min(h, y1)); x.stroke(); } var sk = H + (h - H) * q(); x.strokeStyle = "rgba(70,40,15,.3)"; x.beginPath(); x.moveTo(kant(a0, sk), sk); x.lineTo(kant(a1, sk), sk); x.stroke(); }
      var lj = x.createLinearGradient(0, H, w, h); lj.addColorStop(0, "rgba(255,240,205,.3)"); lj.addColorStop(.6, "rgba(255,240,205,0)"); lj.addColorStop(1, "rgba(50,28,8,.2)"); x.fillStyle = lj; x.fillRect(0, H, w, h - H); lagg();
    } else {
      var g = x.createLinearGradient(0, H, 0, h), ff = m === "sno" ? ["#DDE8F1", "#F7FAFC", "#E6EDF3"] : m === "lov" ? ["#8F7440", "#87582E", "#6E4322"] : ["#86AC57", "#5E8E3D", "#436B2C"]; g.addColorStop(0, ff[0]); g.addColorStop(.5, ff[1]); g.addColorStop(1, ff[2]); x.fillStyle = g; x.fillRect(0, H, w, h - H);
      var rad = m === "sno" ? 26 : hel ? 44 : 38;
      for (n = 0; n <= rad; n++) {
        t = n / rad; Y = H + (h - H) * (hel ? t * 1.04 : Math.pow(t, 1.45) * 1.05); var st = hel ? .85 : .2 + t * 1.05; if (!lagt && Y > BY + br * .62) lagg();
        if (m === "sno") { x.fillStyle = "rgba(150,175,200," + (.05 + .07 * q()) + ")"; x.beginPath(); x.ellipse(q() * w, Y, (120 + q() * 260) * k * st, (10 + q() * 16) * k * st, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.ellipse(q() * w, Y, (90 + q() * 200) * k * st, (8 + q() * 12) * k * st, 0, 0, 7); x.fill(); if (q() > .72) { X = q() * w; for (i = 0; i < 4; i++) stra(x, q, X + i * 5 * k, Y, (34 + q() * 40) * k * st, "#B9A777"); } }
        else if (m === "lov") { for (i = 0; i < (hel ? 62 : 74 - t * 26); i++) lovet(x, q, q() * w, Y + (q() - .5) * 22 * k, (11 + q() * 9) * k * st * 1.35, ton(LO[(q() * LO.length) | 0], .82 + q() * .36)); }
        else { var ant = hel ? 210 : 250 - t * 95; for (i = 0; i < ant; i++) stra(x, q, q() * w, Y + q() * 12 * k, (26 + q() * 34) * k * st * 1.15, ton(GR[(q() * GR.length) | 0], .8 + q() * .42)); if (!hel && q() > .45) for (i = 0; i < 3; i++) { X = q() * w; x.fillStyle = "#F7F5EC"; x.beginPath(); x.arc(X, Y - 26 * k * st, 5 * k * st, 0, 7); x.fill(); x.fillStyle = "#E9B93A"; x.beginPath(); x.arc(X, Y - 26 * k * st, 2 * k * st, 0, 7); x.fill(); } }
      } lagg();
      /* några strån eller löv framför bollen */
      if (b && m !== "sno") for (i = 0; i < 15; i++) { X = b.x * w + (q() - .5) * br * 2.7; Y = BY + br * (.95 + q() * .25); if (m === "lov") { if (i < 8) lovet(x, q, X, Y + br * .06, br * .34, ton(LO[(q() * LO.length) | 0], 1)); } else stra(x, q, X, Y + br * .1, br * (.6 + q() * .8), ton(GR[(q() * GR.length) | 0], .95 + q() * .3)); }
    }
    return c;
  }

  /* ---------- sidan ---------- */
  var FARG = [["röd", "#C8372D"], ["orange", "#E77D2C"], ["gul", "#F4C437"], ["grön", "#4B9647"], ["blå", "#2E6DB6"], ["rosa", "#E68CA8"], ["vit", "#F3F0E8"]];
  var st = { f: 0, m: "", act: "", eg: null, skym: 0, lek: null }, BAS = {};
  function mark(c) { if (st.act !== c.id) { st.act = c.id; st.m = c.species === "katt" ? "golv" : "gras"; st.f = 0; st.lek = null; } return st.m; }
  function bast(m, sp, l) { return l.map(function (x, i) { return [synlig(x[1], m, sp), i]; }).sort(function (a, b) { return b[0] - a[0]; })[0][1]; }
  function rita(el, c) { el.width = c.width; el.height = c.height; el.getContext("2d").drawImage(c, 0, 0); }
  function duk() {
    var a = $("#doDu"), b = $("#doHen"); if (!a) return; var c = T.cur(), m = mark(c), nk = m + st.f, k = Math.min(2, devicePixelRatio || 1) * a.clientWidth, w = k > 900 ? 1200 : 800;
    nk += w; if (!BAS[nk]) { if (Object.keys(BAS).length > 7) BAS = {}; BAS[nk] = scen(w, Math.round(w * .66), m, { x: .5, y: .69, r: .062, f: FARG[st.f][1] }, 71); }
    rita(a, BAS[nk]); rita(b, bild(BAS[nk], c.species)); var g = $("#doStage"); if (g) g.classList.add("klar");
  }
  function matare(v, l) { var p = Math.max(3, Math.min(100, v / 95 * 100)); return '<div class="do-m"><span>' + l + '</span><i><b style="width:' + p.toFixed(0) + '%"></b></i></div>'; }
  function svar(c) {
    var m = mark(c), f = FARG[st.f], vd = synlig(f[1], m), vh = synlig(f[1], m, c.species), n = niva(vh), bi = bast(m, c.species, FARG), n0 = esc(c.name), M = MARK[m][1];
    return '<div class="do-svar n' + n + '"><h2>En ' + f[0] + " boll " + M + " " + ORD[n] + " för " + n0 + ".</h2><p>" + (n === 0 ? (niva(vd) === 2 ? "Du ser den direkt, men " + n0 + " får leta med nosen." : "Den är svår att se för er båda.") : n === 1 ? n0 + " ser den, men får titta efter." : n0 + " ser den på långt håll.") + "</p>" + matare(vd, "Du") + matare(vh, n0) +
      (n < 2 && bi !== st.f ? '<button type="button" class="btn pri sm" data-act="doFarg" data-i="' + bi + '">Prova ' + FARG[bi][0] + " i stället</button>" : "") + "</div>";
  }
  function stage(id, a, b, namn, extra) {
    return '<div class="ai-stage ai-cmp do-st" id="' + id + '" style="--s:50%">' + a + b + '<span class="ai-lab l">Du</span><span class="ai-lab r">' + esc(namn) + '</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför vad du ser med vad ' + esc(namn) + ' ser">' + (extra || "") + "</div>";
  }
  var KAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>', OGA = '<svg class="do-oga" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
  function egen(c) {
    var n = esc(c.name), kn = '<label class="btn sun do-fil do-kam">' + KAM + 'Ta en bild<input type="file" accept="image/*" capture="environment" data-ch="doFil"></label><label class="btn ' + (st.eg ? "ghost" : "vit") + ' do-fil">' + (st.eg ? "Byt bild" : "Välj en bild") + '<input type="file" accept="image/*" data-ch="doFil"></label>';
    if (!st.eg) return '<div class="do-eg-t"><h2>Rikta kameran mot ert vardagsrum.</h2><p>Eller mot rastgården, leksakslådan eller dig själv. Bilden räknas om i din webbläsare och skickas ingenstans.</p><div class="acts">' + kn + '</div></div><div class="do-par2" aria-hidden="true"><figure><canvas></canvas><figcaption>Du</figcaption></figure><figure><canvas></canvas><figcaption>' + n + "</figcaption></figure></div>";
    var k = c.species === "katt";
    return stage("doEgen", '<canvas class="ai-before" id="doEgA" role="img" aria-label="Din bild"></canvas>', '<canvas class="ai-after" id="doEgB" role="img" aria-label="Så ungefär ser ' + n + ' bilden"></canvas>', c.name) + '<div class="do-eg-t"><h2>Så ser ' + n + " det.</h2><p>" + (k ? (st.skym ? "I skymningen räcker det med en sjättedel av ljuset för en katt." : "Färgerna blir svagare och detaljerna mjukare. Men se vad som händer i skymningen.") : "Blått och gult finns kvar. Rött och grönt blir gulbrunt, och detaljerna blir mjukare.") + "</p>" + (k ? '<div class="chips" role="group" aria-label="Ljus">' + [["0", "Dagsljus"], ["1", "Skymning"]].map(function (x) { return '<button type="button" class="chip" data-act="doSkym" data-v="' + x[0] + '" aria-pressed="' + (+x[0] === st.skym) + '">' + x[1] + "</button>"; }).join("") + "</div>" : "") +
      '<div class="acts"><button type="button" class="btn sun" data-act="doSpar">' + (kanDela() ? "Dela bilden" : "Spara bilden") + "</button>" + kn.replace(/<label class="btn sun do-fil do-kam">[\s\S]*?<\/label>/, "") + "</div></div>";
  }
  function egDuk() {
    var pr = $$(".do-par2 canvas"); if (pr.length) { var s0 = scen(520, 420, mark(T.cur()) === "golv" ? "lov" : "golv", { x: .56, y: .72, r: .1, f: "#E68CA8" }, 9); rita(pr[0], s0); rita(pr[1], bild(s0, T.cur().species)); }
    if (!st.eg || !$("#doEgA")) return; var c = T.cur(); rita($("#doEgA"), st.skym ? bild(st.eg, "", 1) : st.eg); rita($("#doEgB"), bild(st.eg, c.species, st.skym)); $("#doEgen").style.aspectRatio = st.eg.width + "/" + st.eg.height; $("#doEgen").classList.add("klar"); }
  function kanDela() { try { return matchMedia("(pointer:coarse)").matches && !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } }

  /* leken: hitta bollen med husdjurets ögon */
  function lek(c) {
    var n = esc(c.name), l = st.lek, m = mark(c), h = '<div class="do-lek-t"><h2>Hitta bollen med ' + esc(gen(c.name)) + " ögon.</h2>";
    if (l && l.klar) {
      var mx = Math.max.apply(null, l.tid.map(function (x) { return x[1]; })), s = l.tid.slice().sort(function (a, b) { return a[1] - b[1]; });
      return h + "<p>" + (s[0][1] < s[2][1] * .75 ? "Du hittade den " + bf(s[0][0]) + " bollen snabbast. Så är det för " + n + " varje gång ni leker." : "Ungefär lika snabbt den här gången. Prova igen, bollarna byter plats.") + '</p><ol class="do-tid">' + s.map(function (x) { return '<li><span class="do-pr" style="--c:' + FARG[x[0]][1] + '"></span><span>' + FARG[x[0]][0].replace(/^./, function (q) { return q.toUpperCase(); }) + '</span><i><b style="width:' + Math.max(6, x[1] / mx * 100).toFixed(0) + '%"></b></i><small>' + (x[2] ? "hittades inte" : String((x[1] / 1000).toFixed(1)).replace(".", ",") + " s") + "</small></li>"; }).join("") + '</ol><div class="acts"><button type="button" class="btn sun" data-act="doLek">Spela igen</button></div></div>' + '<div class="do-plan" id="doPlan"><canvas aria-hidden="true"></canvas></div>';
    }
    if (l) return h + '<p id="doLekP" role="status">Boll ' + (l.n + 1) + " av 3. Tryck på bollen när du ser den.</p>" + '<div class="acts"><button type="button" class="btn vit" data-act="doVisa">Visa den</button></div></div><div class="do-plan pa" id="doPlan"><canvas role="img" aria-label="' + MARK[m][0] + " så som " + n + ' ser det"></canvas><button type="button" class="do-traff" data-act="doTraff" aria-label="Bollen"></button></div>';
    return h + "<p>Tre bollar ligger gömda " + MARK[m][1] + ". Hur snabbt ser du dem när färgerna är " + esc(gen(c.name)) + '?</p><div class="acts"><button type="button" class="btn sun" data-act="doLek">Börja leta</button></div></div><div class="do-plan" id="doPlan"><canvas aria-hidden="true"></canvas></div>';
  }
  function bf(i) { return { "röd": "röda", "gul": "gula", "blå": "blå" }[FARG[i][0]] || FARG[i][0]; }
  function lekDuk() {
    var p = $("#doPlan"); if (!p) return; var c = T.cur(), l = st.lek, m = mark(c), B = l && !l.klar ? l.b : null, stor = p.clientWidth * Math.min(2, devicePixelRatio || 1) > 900, w = stor ? 1200 : 800, r = w / p.clientWidth < 1.6 ? .02 : .032;
    if (B) B.r = p.clientWidth < 560 ? .036 : .021;
    rita($("canvas", p), bild(scen(w, Math.round(w * (p.clientHeight / p.clientWidth || .6)), m, B, B ? B.fro : 233, true), c.species));
    var t = $(".do-traff", p); if (t && B) { var d = Math.max(48, B.r * 2.4 * p.clientWidth); t.style.cssText = "left:" + B.x * 100 + "%;top:" + B.y * 100 + "%;width:" + d + "px;height:" + d + "px"; }
  }
  function nyBoll() { var l = st.lek, p = $("#doPlan"); l.b = { x: .1 + Math.random() * .8, y: .16 + Math.random() * .68, r: .021, f: FARG[l.ord[l.n]][1], fro: 100 + Math.floor(Math.random() * 9e5) }; l.t0 = performance.now(); }
  function lekRita(fok) { var b = $("#doLekB"); if (!b) return; b.innerHTML = lek(T.cur()); lekDuk(); if (fok) { var e = $(fok, b); if (e) e.focus({ preventScroll: true }); } }
  ACT.doLek = function () { st.lek = { n: 0, tid: [], ord: [0, 2, 4].sort(function () { return Math.random() - .5; }) }; nyBoll(); lekRita("[data-act=doVisa]"); st.lek.t0 = performance.now(); var p = $("#doPlan"), y = p && p.getBoundingClientRect(); if (y && (y.top < 70 || y.bottom > innerHeight - 70)) scrollTo({ top: scrollY + y.top - Math.max(76, (innerHeight - y.height) / 2), behavior: lugn() ? "auto" : "smooth" }); };
  function lugn() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function vidare(miss) { var l = st.lek; l.tid.push([l.ord[l.n], miss ? 20000 : performance.now() - l.t0, miss]); l.n++; l.vantar = 0; if (l.n > 2) { l.klar = true; lekRita("[data-act=doLek]"); return; } nyBoll(); lekRita("[data-act=doVisa]"); st.lek.t0 = performance.now(); }
  ACT.doTraff = function (el) { var l = st.lek; if (!l || l.vantar) return; l.vantar = 1; var nu = performance.now() - l.t0, r = el.getBoundingClientRect(); l.t0 = performance.now() - nu; el.classList.add("ja"); if (T.burst) T.burst(r.left + r.width / 2, r.top + r.height / 2); if (navigator.vibrate) try { navigator.vibrate(14); } catch (e) { } var tid = nu; setTimeout(function () { if (st.lek !== l || !$("#doPlan")) return; l.t0 = performance.now() - tid; vidare(0); }, lugn() ? 60 : 620); };
  ACT.doVisa = function () { var l = st.lek, t = $(".do-traff"); if (!l || l.vantar || !t) return; l.vantar = 1; t.classList.add("hint"); setTimeout(function () { if (st.lek === l && $("#doPlan")) vidare(1); }, 1400); };

  function varor(c) {
    var m = mark(c), sp = c.species, l = D.P.filter(function (p) { return p.cat === "leksaker" && p.kind !== "matta" && (p.a === "alla" || p.a === sp) && p.col && p.col.length && !p.soldOut && !p.col.some(function (k) { return k.okand; }) && T.inShop(p.id); }).map(function (p) { var i = bast(m, sp, p.col.map(function (k) { return [k.n, k.hex]; })); return { p: p, i: i, v: synlig(p.col[i].hex, m, sp) }; }).filter(function (x) { return x.v >= 18; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 4);
    return l.length ? '<section class="do-v"><h2>Leksaker ' + esc(c.name) + " ser " + MARK[m][1] + '.</h2><div class="do-vg">' + l.map(function (x) { var k = x.p.col[x.i]; return '<a class="do-vk" href="#p-' + x.p.id + '" data-act="cardCol" data-id="' + x.p.id + '" data-ci="' + x.i + '"><span class="th">' + T.thumb(x.p, 0, x.i) + '</span><b>' + esc(x.p.n) + '</b><small><i style="--c:' + k.hex + '"></i>' + esc(k.n) + " " + ORD[niva(x.v)] + "</small></a>"; }).join("") + "</div></section>" : "";
  }
  var KALL = [["dvm360, syn hos hund och katt", "https://www.dvm360.com/view/vision-in-dogs-and-cats"], ["Neitz med flera, hundens färgseende", "https://www.cambridge.org/core/product/5A30E35A384D10B6A2B46B01C896D3D5"], ["Clark och Clark, kattens färgseende", "https://pubmed.ncbi.nlm.nih.gov/27720709/"]];
  V.djurogon = function () {
    var c = T.cur(), k = c.species === "katt", m = mark(c), n = esc(c.name), fl = T.pets().length > 1 ? T.pets() : [];
    return '<div class="wrap do"><header class="page-head"><span class="eyebrow">Djurögon</span><h1>Se världen som ' + n + '.</h1><p class="lead">' + (k ? "Katter" : "Hundar") + " ser blått och gult, men rött och grönt blir nästan samma färg. Dra i bilden, så märker du skillnaden.</p></header>" +
      (fl.length ? '<div class="chips lk-pets" role="group" aria-label="Husdjur">' + fl.map(function (p) { return '<button type="button" class="chip" data-act="doPet" data-v="' + esc(p.id) + '" aria-pressed="' + (p.id === c.id) + '">' + esc(p.name) + (p.ex ? " <small>exempel</small>" : "") + "</button>"; }).join("") + "</div>" : "") +
      '<div class="do-g">' + stage("doStage", '<canvas class="ai-before" id="doDu" role="img" aria-label="Bollen så som du ser den"></canvas>', '<canvas class="ai-after" id="doHen" role="img" aria-label="Bollen så som ' + n + ' ser den"></canvas>', c.name) +
      '<div class="do-val"><div><b class="lk-l" id="doFl">Bollens färg</b><div class="dots do-dots" role="group" aria-labelledby="doFl">' + FARG.map(function (f, i) { return '<button type="button" class="dot" style="--c:' + f[1] + '" data-act="doFarg" data-i="' + i + '" aria-pressed="' + (i === st.f) + '" aria-label="' + f[0] + '"></button>'; }).join("") + '</div></div><div><b class="lk-l" id="doMl">Var ligger den?</b><div class="chips" role="group" aria-labelledby="doMl">' + Object.keys(MARK).map(function (x) { return '<button type="button" class="chip" data-act="doMark" data-v="' + x + '" aria-pressed="' + (x === m) + '">' + MARK[x][0] + "</button>"; }).join("") + '</div></div><div id="doSvar" aria-live="polite">' + svar(c) + "</div></div></div>" +
      '<section class="do-lek" id="doLekB">' + lek(c) + '</section><section class="do-eg' + (st.eg ? " har" : "") + '" id="doEg">' + egen(c) + '</section><div id="doVaror">' + varor(c) + "</div>" +
      '<p class="note lk-k">Bilderna visar ungefär hur ' + (k ? "en katt" : "en hund") + " ser. Ingen vet exakt hur det känns att se som " + n + ". Skärpan är räknad på " + (k ? "20/150" : "20/75") + ", mot 20/20 hos en människa. Fakta från " + KALL.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener">' + x[0] + "</a>"; }).join(", ") + ".</p></div>";
  };
  T.AFTER.djurogon = function () { requestAnimationFrame(function () { duk(); setTimeout(function () { lekDuk(); egDuk(); }, 30); }); };
  function om() { var b = $("#doSvar"); if (!b) return; b.innerHTML = svar(T.cur()); duk(); $$("[data-act=doFarg].dot").forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.i === st.f); }); $$("[data-act=doMark]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === st.m); }); }
  ACT.doFarg = function (el) { var knapp = !el.classList.contains("dot"); st.f = +el.dataset.i; om(); if (knapp) { var d = $('.dot[data-i="' + st.f + '"]'); if (d) d.focus({ preventScroll: true }); } };
  ACT.doMark = function (el) { st.m = el.dataset.v; om(); $("#doVaror").innerHTML = varor(T.cur()); if (!st.lek || st.lek.klar) { st.lek = null; lekRita(); } };
  ACT.doPet = function (el) { S.act = el.dataset.v; T.save(); T.render(); };
  ACT.doSkym = function (el) { st.skym = +el.dataset.v; egRita('[data-act=doSkym][data-v="' + st.skym + '"]'); };
  function egRita(fok) { var b = $("#doEg"); if (!b) return; b.innerHTML = egen(T.cur()); b.classList.toggle("har", !!st.eg); egDuk(); var e = fok && $(fok, b); if (e) e.focus({ preventScroll: true }); if (T.cmpWatch) T.cmpWatch(); }
  ON.doFil = function (el) {
    var f = el.files && el.files[0]; el.value = ""; if (!f) return; if (!/^image\//.test(f.type)) { T.toast("Välj en bildfil"); return; }
    var u = URL.createObjectURL(f), im = new Image(); im.onerror = function () { URL.revokeObjectURL(u); T.toast("Bilden gick inte att läsa. Prova en annan."); };
    im.onload = function () { var k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); st.eg = c; st.skym = 0; egRita("[data-act=doSpar]"); var r = $("#doEg").getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .4) scrollTo({ top: scrollY + r.top - 84, behavior: lugn() ? "auto" : "smooth" }); }; im.src = u;
  };
  ACT.doSpar = async function (el) {
    var c = T.cur(), a = st.skym ? bild(st.eg, "", 1) : st.eg, b = bild(st.eg, c.species, st.skym), w = a.width, h = a.height, o = document.createElement("canvas"), x = o.getContext("2d"), lod = w >= h, fs = Math.round(Math.max(w, h) / 38);
    if (lod) { o.width = w; o.height = h; x.drawImage(a, 0, 0); x.drawImage(b, w / 2, 0, w / 2, h, w / 2, 0, w / 2, h); x.fillStyle = "#fff"; x.fillRect(w / 2 - 2, 0, 4, h); } else { o.width = w * 2 + 8; o.height = h; x.fillStyle = "#fff"; x.fillRect(0, 0, o.width, h); x.drawImage(a, 0, 0); x.drawImage(b, w + 8, 0); }
    x.font = "600 " + fs + "px 'Instrument Sans', sans-serif"; x.textBaseline = "middle";
    function lapp(t, X) { var bw = x.measureText(t).width + fs * 1.5; x.fillStyle = "rgba(255,253,248,.92)"; x.beginPath(); if (x.roundRect) x.roundRect(X, fs, bw, fs * 2, fs); else x.rect(X, fs, bw, fs * 2); x.fill(); x.fillStyle = "#13251C"; x.fillText(t, X + fs * .75, fs * 2.05); }
    lapp("Du", fs); lapp(c.name, (lod ? w / 2 : w + 8) + fs); x.font = "600 " + Math.round(fs * 1.1) + "px 'Young Serif', serif"; x.textAlign = "right"; x.fillStyle = "rgba(255,255,255,.92)"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 8; x.fillText("tufsa", o.width - fs, h - fs * 1.2);
    el.disabled = true; var bl = await new Promise(function (r) { o.toBlob(r, "image/jpeg", .9); }), namn = "tufsa-djurogon.jpg"; el.disabled = false; if (!bl) return;
    if (kanDela()) { try { await navigator.share({ files: [new File([bl], namn, { type: "image/jpeg" })], title: "Så ser " + c.name + " världen", text: "Till vänster ser du, till höger ser " + c.name + "." }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    T.om.save(bl, namn, "Bilden är sparad");
  };

  /* på produktsidan: hur leksakens färg syns för husdjuret, och bilden med dess ögon */
  T.synTips = function (p, ci, w) {
    if (p.cat !== "leksaker" || p.kind === "matta" || !p.col || !p.col[ci] || !p.col[ci].hex || p.col.some(function (k) { return k.okand; })) return "";
    var sp = w.species, m = sp === "katt" ? "golv" : "gras", v = niva(synlig(p.col[ci].hex, m, sp)), bi = bast(m, sp, p.col.map(function (k) { return [k.n, k.hex]; })), bv = niva(synlig(p.col[bi].hex, m, sp)), k = p.col[ci];
    return '<div class="do-tip n' + v + '"><span class="do-par" aria-hidden="true"><i style="--c:' + k.hex + '"></i><i style="--c:' + hex(k.hex, sp) + '"></i></span><div><b>' + esc(k.n) + " " + ORD[v] + " för " + esc(w.name) + " " + MARK[m][1] + ".</b>" + (bi !== ci && bv > v ? " " + esc(p.col[bi].n) + " " + ORD[bv] + "." : "") + '<div class="acts"><button type="button" class="linkbtn" data-act="pdOgon" data-sp="' + sp + '" aria-pressed="false">' + OGA + "Se bilden som " + esc(w.name) + '</button><a class="linkbtn" href="#djurogon">Mer i Djurögon</a></div></div></div>';
  };
  ACT.pdOgon = function (el) {
    var s = $("#pdMain") || $(".pdp-gal"), im = $(".pdp-stage img", $(".pdp-gal")), pa = el.getAttribute("aria-pressed") === "true", gm = $(".do-over"); if (gm) gm.remove(); if (!im) return;
    if (pa) { el.setAttribute("aria-pressed", "false"); return; }
    var u = im.currentSrc || im.src, x = new Image(); if (/^https?:/.test(u) && u.indexOf(location.origin) !== 0) x.crossOrigin = "anonymous";
    x.onerror = function () { T.toast("Bilden gick inte att räkna om"); };
    x.onload = function () { try { var k = Math.min(1, 1100 / x.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(x.naturalWidth * k); c.height = Math.round(x.naturalHeight * k); c.getContext("2d").drawImage(x, 0, 0, c.width, c.height); var o = bild(c, el.dataset.sp); o.className = "do-over"; o.setAttribute("role", "img"); o.setAttribute("aria-label", "Så ungefär ser husdjuret bilden"); var cs = getComputedStyle(im); o.style.objectFit = cs.objectFit; o.style.objectPosition = cs.objectPosition; o.style.left = im.offsetLeft + "px"; o.style.top = im.offsetTop + "px"; o.style.width = im.offsetWidth + "px"; o.style.height = im.offsetHeight + "px"; im.after(o); el.setAttribute("aria-pressed", "true"); var y = im.getBoundingClientRect(); if (y.bottom < 120 || y.top > innerHeight - 160) scrollTo({ top: scrollY + y.top - 90, behavior: lugn() ? "auto" : "smooth" }); } catch (e) { T.toast("Bilden gick inte att räkna om"); } }; x.src = u;
  };
  T.djurogon = { hex: hex, synlig: synlig, niva: niva, bild: bild, scen: scen, ORD: ORD, MARK: MARK };
  /* till Nosa */
  T.synSvar = function (sp, c) {
    var m = sp === "katt" ? "golv" : "gras", b = FARG.map(function (f) { return [f[0], synlig(f[1], m, sp)]; }).sort(function (a, b) { return b[1] - a[1]; });
    return (sp === "katt" ? "Katter ser blått och gult, men rött och grönt blir nästan samma gulbruna färg. Färgerna är svagare än för oss, och på nära håll ser de suddigt. I gengäld ser de ljus som är sex gånger svagare än vi kan se." : "Hundar är inte helt färgblinda. De ser blått och gult, men rött och grönt blir nästan samma gulbruna färg.") + " En leksak " + MARK[m][1] + " syns därför bäst om den är " + b[0][0] + ", och sämst om den är " + b[b.length - 1][0] + " eller " + b[b.length - 2][0] + ". I Djurögon kan du se er egen omgivning som " + (c && c.species === sp ? c.name : "en " + sp) + ". {{djurogon}}";
  };
})();

/* ---------- Verktygen på startsidan, och nästa steg längst ner i varje verktyg ---------- */
(function () {
  "use strict";
  var T = window.T, $ = T.$, esc = T.esc, ON = T.ON, ACT = T.ACT, gen = T.gen, vq = "";
  var PIL = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg></i>';
  /* [länk, bild, rubrik, text, färg] */
  function kort(k) {
    var c = T.cur(), n = c.name, katt = c.species === "katt", l;
    if (k === "lek") { l = T.lekDagens(c); return ["lek", "kort", "Vad hittar vi på i dag?", l.n + ", " + l.p.charAt(0).toLowerCase() + l.p.slice(1), "sol"]; }
    if (k === "promenad") return ["promenadkollen", "vader", (katt ? "Ska " + n + " ut i dag?" : "Behöver " + n + " täcke i dag?"), "Dagens väder vägt mot pälsen, storleken och åldern.", "himmel"];
    if (k === "resa") return ["resekollen", "resa", "Ska " + n + " med utomlands?", "Chip, vaccin och pass, med datum för varje sak.", "rosa"];
    if (k === "vakt") return ["omsorg", "idmark", "Vaktkort till " + (katt ? "kattvakten" : "hundvakten"), "Mat, rutiner och nödnummer i en länk.", "salvia"];
    if (k === "mangd") return ["omsorg/vikt", "foder", "Hur mycket mat behöver " + n + "?", "Räknat på vikt, ålder och hur mycket ni rör er.", "salvia"];
    if (k === "mat") return ["matkollen", "matkoll", "Får " + n + " äta det?", "Skriv vad det gäller, så får du svar direkt.", "rosa"];
    if (k === "innehall") return ["matkollen/innehall", "pase", "Passar maten " + n + "?", "Klistra in innehållet från foderpåsen.", "sol"];
    if (k === "ogon") return ["djurogon", "ogon", "Se världen som " + n, "Vilken färg syns bäst på bollen?", "himmel"];
    if (k === "dagbok") return ["omsorg/dagbok", "dagbok", "Skriv upp det i hälsodagboken", "Nästa gång veterinären frågar har du svaret.", "salvia"];
    if (k === "prova") return ["provrummet", "prova", "Prova på " + n, "Se plagget på ditt eget foto innan du köper.", "sol"];
    if (k === "pass") return ["djurpasset", "pass", T.isEx() ? "Skapa ett Djurpass" : "Öppna " + gen(n) + " Djurpass", "Måtten väljer storlek i hela butiken.", "salvia"];
  }
  function ruta(k) { var x = kort(k), b = x[1] && T.rita(x[1]); return '<a class="vd-t ' + x[4] + '" href="#' + x[0] + '">' + (b ? '<span class="vd-b" aria-hidden="true">' + b + "</span>" : "") + "<b>" + esc(x[2]) + "</b><span>" + esc(x[3]) + "</span>" + PIL + "</a>"; }

  function svar() { return vq.trim().length > 1 ? T.matkollSnabb(vq) : ""; }
  T.vardag = function () {
    var c = T.cur(), n = esc(c.name), katt = c.species === "katt", ex = T.isEx();
    /* Dagens lek och vädret ligger redan överst när kunden har ett eget husdjur */
    var sma = ex ? ["promenad", "lek", "resa", "vakt"] : ["mangd", "resa", "vakt", "innehall"];
    return '<section class="block vd" aria-labelledby="vdH"><div class="wrap"><div class="head rv"><div><h2 id="vdH">Mer än en butik.</h2><p class="lead">Gratis hjälp med det man undrar över mellan köpen. Du behöver inget konto.</p></div></div><div class="vd-g">' +
      '<div class="vd-c vd-mat rv"><h3>Får ' + n + ' äta det?</h3><label class="mk-q" for="vdQ"><span class="sr">Mat, växt eller annat</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="vdQ" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Skriv till exempel ' + (katt ? "tonfisk" : "banan") + '" data-on="vdQ" value="' + esc(vq) + '"></label><div class="chips">' + (katt ? ["Liljor", "Lax", "Mjölk", "Lök"] : ["Choklad", "Banan", "Vindruvor", "Ost"]).map(function (x) { return '<button type="button" class="chip" data-act="vdPop" data-v="' + x + '">' + x + "</button>"; }).join("") + '</div><div id="vdSvar" aria-live="polite">' + svar() + '</div><a class="linkbtn vd-l" href="#matkollen">Öppna Matkollen</a><span class="vd-mb" aria-hidden="true">' + T.rita("matkoll") + "</span></div>" +
      '<div class="vd-c vd-ogon rv"><div class="ai-stage ai-cmp do-st" id="vdOgon" style="--s:50%"><canvas class="ai-before" role="img" aria-label="En röd boll i gräset så som du ser den"></canvas><canvas class="ai-after" role="img" aria-label="Samma boll så som ' + n + ' ser den"></canvas><span class="ai-lab l">Du</span><span class="ai-lab r">' + n + '</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför vad du ser med vad ' + n + ' ser"></div><div class="vd-ot"><h3>Var tog bollen vägen?</h3><p>' + (katt ? "Katter" : "Hundar") + " ser inte rött som vi. Dra i bilden, så ser du gräset med " + esc(gen(c.name)) + ' ögon.</p><a class="btn sun sm" href="#djurogon">Öppna Djurögon</a></div></div>' +
      '<div class="vd-s4 rv">' + sma.map(ruta).join("") + "</div></div></div></section>";
  };
  function visa() { var b = $("#vdSvar"); if (b) b.innerHTML = svar(); }
  ON.vdQ = function (el) { vq = el.value; visa(); };
  ACT.vdPop = function (el) { vq = el.dataset.v; $("#vdQ").value = vq; visa(); };
  /* ängen ritas först när den närmar sig skärmen */
  function ang() {
    var s = $("#vdOgon"); if (!s || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (l) {
      if (!l[0].isIntersecting) return; io.disconnect(); if (!s.isConnected) return; var c = s.querySelectorAll("canvas"), w = 800, O = T.djurogon, a = O.scen(w, 528, "gras", { x: .5, y: .69, r: .062, f: "#C8372D" }, 71), b = O.bild(a, T.cur().species);
      [a, b].forEach(function (k, i) { c[i].width = k.width; c[i].height = k.height; c[i].getContext("2d").drawImage(k, 0, 0); }); s.classList.add("klar");
    }, { rootMargin: "500px 0px" }); io.observe(s);
  }
  var hem0 = T.AFTER.hem; T.AFTER.hem = function (a) { hem0(a); ang(); };

  /* nästa steg: tre verktyg som hör ihop med det man just gjorde */
  var EFTER = { matkollen: ["mangd", "ogon", "lek"], promenadkollen: ["lek", "ogon", "resa"], lek: ["ogon", "mat", "promenad"], resekollen: ["vakt", "promenad", "mat"], djurogon: ["lek", "promenad", "mat"], storleksguiden: ["prova", "pass", "promenad"], sasong: ["mat", "lek", "resa"] };
  T.vidare = function (namn) { var l = EFTER[namn]; return l ? '<section class="wrap vd-v" aria-labelledby="vdV"><h2 id="vdV">Fortsätt med ' + esc(T.cur().name) + '.</h2><div class="vd-s3">' + l.map(ruta).join("") + "</div></section>" : ""; };
})();
