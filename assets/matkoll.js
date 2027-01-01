/* Tufsa – Matkollen, Promenadkollen och Resekollen (längst ner).
   Matkollen: får husdjuret äta det här?
   Fakta: SLU Universitetsdjursjukhuset, AniCura, Agria, ASPCA och AKC (länkar längst ner på sidan).
   [8] = v för växter, h för saker i hemmet, annars mat.
   Nivåer: a = ring veterinären, n = ge inte, l = lite går bra, j = går bra. Vid tvekan väljs alltid den strängare nivån. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, ON = T.ON, V = T.V, AFTER = T.AFTER;
  var KATTGRONT = "Inte giftigt, men katten är köttätare och behöver det inte.";
  /* [id, namn, sökord, hund, katt, text, text till katt, allergi] */
  var L = [
    ["choklad", "Choklad och kakao", "choklad kakao nougat nutella brownie chokladboll praliner geisha påskägg", "a", "a", "Innehåller teobromin, som påverkar hjärtat och nerverna. Mörk choklad och kakao är farligast."],
    ["druvor", "Vindruvor och russin", "vindruva vindruvor druva druvor russin korinter sultanrussin druvsaft vindruvsjuice vindruvssaft lussekatt lussebulle", "a", "a", "Kan ge livshotande njurskador. Det finns ingen säker gräns, även enstaka druvor och russin har gett förgiftning."],
    ["xylitol", "Xylitol (björksocker)", "xylitol björksocker tuggummi halstablett halstabletter sockerfri sockerfritt sockerfria tandkräm sötningsmedel", "a", "a", "Sänker blodsockret snabbt. Tre tuggummin kan räcka för att förgifta en hund på tio kilo. Ge en portion kolhydratrik mat, till exempel vitt bröd, och ring direkt."],
    ["lok", "Lök och vitlök", "lök vitlök purjolök gräslök rödlök schalottenlök schalotten salladslök löksås lökpulver ramslök pesto aioli tzatziki chimichurri bearnaise bearnaisesås", "a", "a", "Alla lökar skadar de röda blodkropparna, både råa, torkade och tillagade. Symtomen kan komma först efter flera dagar."],
    ["alkohol", "Alkohol", "alkohol öl lättöl folköl starköl vin rödvin vitvin rosévin sprit handsprit glögg cider rom vodka whisky whiskey gin likör snaps nubbe konjak tequila champagne prosecco cava mousserande punsch", "a", "a", "Tas upp snabbt i kroppen och kan ge andningssvårigheter och kramper."],
    ["koffein", "Kaffe, te och energidryck", "kaffe te koffein energidryck espresso kaffesump cola", "a", "a", "Koffein verkar på samma sätt som chokladens teobromin och kan ge hjärtrusning och kramper."],
    ["deg", "Jäsdeg", "deg jäsdeg bulldeg pizzadeg jäst bröddeg", "a", "a", "Fortsätter att jäsa i magen. Det ger gaser och bildar alkohol, och kan i värsta fall leda till magomvridning."],
    ["macadamia", "Macadamianötter och bittermandel", "macadamia macadamianöt macadamianötter bittermandel", "a", "a", "Små mängder räcker för en allvarlig förgiftning."],
    ["svamp", "Vild svamp", "svamp flugsvamp kantarell kantareller karljohan", "a", "a", "Svamp som är giftig för oss är också giftig för husdjur. Ta med en bit eller en bild av svampen."],
    ["medicin", "Medicin för människor", "medicin piller p-piller alvedon panodil ipren paracetamol ibuprofen naproxen pronaxen voltaren diklofenak treo magnecyl aspirin bamyl tablett tabletter värktablett värktabletter penicillin antibiotika sömntablett sömntabletter p-piller nässpray", "a", "a", "Vanliga värktabletter kan vara livsfarliga. Ge bara läkemedel som veterinären har ordinerat.", "", "", "h"],
    ["snus", "Snus och nikotin", "snus nikotin cigarett tobak fimp vape", "a", "a", "Nikotin är giftigt, och en del snus innehåller dessutom xylitol.", "", "", "h"],
    ["liljor", "Liljor", "lilja liljor bukett buketter snittblommor", "a", "a", "Flera liljor är giftiga. Ring veterinären om någon del av växten är uppäten.", "Äkta liljor kan ge akut njursvikt hos katter. Även pollen och vattnet i vasen är farligt. Ha dem inte hemma.", "", "v"],
    ["julvaxter", "Tulpaner, narcisser, snödroppar och julväxter", "tulpan tulpaner narciss narcisser påsklilja påskliljor pingstlilja hyacint hyacinter snödroppe snödroppar julstjärna julstjärnor amaryllis mistel julros", "a", "a", "Alla är giftiga, och hos lökväxter sitter mest gift i själva löken. Ta med namnet eller en bild på växten.", "", "", "v"],
    ["alger", "Vatten med blågröna alger", "alger algblomning blågröna sjövatten badvatten", "a", "a", "Kan vara mycket giftigt och verka inom minuter. Låt inte husdjuret bada eller dricka vid algblomning.", "", "", "h"],
    ["kastanj", "Ekollon och kastanjer", "ekollon kastanj kastanjer", "a", "a", "Kan fastna i tarmen och innehåller ämnen som är giftiga för husdjur.", "", "", "v"],
    ["ben", "Kokta ben och revben", "ben benen revben kycklingben kotlettben fläskben grillben skinkben kycklingvinge kycklingvingar kycklingklubba kycklingklubbor", "n", "n", "Benen splittras och kan skada tarmen eller orsaka stopp. Har det redan hänt: ring veterinären och fråga."],
    ["skinka", "Julskinka, bacon och annat fett", "skinka julskinka bacon fläsk fett svål hud skinn kycklinghud kycklingskinn laxskinn grillat prinskorv", "n", "n", "Mycket fett kan ge inflammation i bukspottkörteln, och skinka är dessutom salt."],
    ["kottbullar", "Köttbullar och färdigmat", "köttbullar köttbulle pannbiff hamburgare kebab pizza lasagne sås soppa gryta färdigmat falafel hummus taco tacos nudlar pytt", "n", "n", "Innehåller nästan alltid lök, salt och kryddor. Läs på förpackningen: är det lök i, ring veterinären.", null, "nöt"],
    ["avokado", "Avokado", "avokado guacamole", "n", "n", "Farligast för fåglar och hästar. Hos hund och katt kan fettet ge ont i magen och kärnan fastna i tarmen."],
    ["notter", "Nötter", "nötter nöt valnöt valnötter cashew hasselnöt pistage jordnöt jordnötter pekannöt paranöt mandel mandlar", "n", "n", "Mycket fett, och hårda skal kan fastna i tarmen. Macadamia och bittermandel är direkt giftiga."],
    ["chips", "Chips och salta snacks", "chips snacks salt ostbågar saltpinnar popcorn", "n", "n", "För mycket salt ger törst och kräkningar, och i stora mängder kramper. Smaksatta sorter innehåller ofta lök."],
    ["godis", "Godis, glass och kakor", "godis glass kaka kakor kex bulle kanelbulle tårta semla muffins våffla pannkaka marsipan pepparkaka pepparkakor socker sylt sirap marmelad lakrits hallonbåt hallonbåtar gelehallon lösgodis skumgodis kola karamell tablettask", "n", "n", "Socker och fett gör ingen nytta. Kontrollera alltid om det finns choklad, russin eller xylitol i. Godis gjort för husdjur går bra i lagom mängd."],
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
    ["applen", "Äpple och päron", "äpple äpplen äppel päron äppelmos", "j", "l", "Bra som knaprigt godis. Ta bort kärnhuset först.", KATTGRONT],
    ["bar", "Blåbär, jordgubbar och hallon", "blåbär jordgubbe jordgubbar hallon bär lingon björnbär hjortron vinbär krusbär smultron", "j", "l", "Några bär är ett bra och kalorisnålt godis.", KATTGRONT],
    ["melon", "Vattenmelon", "melon vattenmelon", "j", "l", "Svalkande på sommaren. Ta bort kärnor och skal.", KATTGRONT],
    ["morot", "Morot", "morot morötter", "j", "l", "Ett av de bästa grönsaksgodisen. Skär i bitar som inte kan fastna i halsen.", KATTGRONT],
    ["gurka", "Gurka", "gurka", "j", "l", "Nästan bara vatten, så den passar när hunden ska gå ner i vikt. Inte inlagd gurka.", KATTGRONT],
    ["bonor", "Haricots verts och ärtor", "bönor haricots ärtor ärter ärta sockerärtor", "j", "l", "Kokta och osaltade. Inte bönor i sås.", KATTGRONT],
    ["broccoli", "Broccoli", "broccoli blomkål", "l", "l", "Små mängder, helst kokt. Mycket broccoli kan ge ont i magen.", KATTGRONT],
    ["pumpa", "Pumpa och sötpotatis", "pumpa sötpotatis squash zucchini", "j", "l", "Kokt och utan kryddor.", KATTGRONT],
    ["kyckling", "Kokt kyckling", "kyckling höna kalkon kycklingfilé", "j", "j", "Kokt, utan ben, skinn och kryddor.", null, "kyckling"],
    ["kott", "Kokt nötkött", "nötkött oxfilé biff kött kalv kalvkött entrecote ryggbiff rostbiff högrev", "j", "j", "Genomstekt eller kokt, utan salt, kryddor och lök.", null, "nöt"],
    ["viltkott", "Kokt lamm, gris och vilt", "lamm lammkött gris griskött fläskfilé fläskkött vilt viltkött älg älgkött hjort hjortkött rådjur renkött kanin vildsvin", "j", "j", "Magert kött som är genomstekt eller kokt, utan salt, kryddor och ben. Gris och vildsvin får aldrig ges rått."],
    ["fisk", "Kokt fisk", "fisk lax torsk sej räkor räka strömming makrill kolja", "j", "j", "Kokt, utan ben och kryddor.", null, "fisk"],
    ["agg", "Kokt ägg", "ägg äggröra omelett", "j", "j", "Ett kokt ägg ibland är bra protein. Inte rått."],
    ["ris", "Kokt ris", "ris risgryn havregryn havregrynsgröt gröt", "j", "l", "Milt för magen. Koka utan salt.", "Inte farligt, men ger ingen näring en katt behöver.", "spannmål"],
    /* mer mat */
    ["paprika", "Paprika", "paprika", "j", "l", "Rå eller kokt, i små bitar utan kärnor och stjälk. Inte stark peppar.", KATTGRONT, "", ""],
    ["sallad", "Sallad", "sallad sallat isbergssallad romansallad ruccola", "j", "l", "Mest vatten. Bara bladen, utan dressing och lök.", KATTGRONT, "", ""],
    ["spenat", "Spenat och grönkål", "spenat grönkål mangold", "l", "l", "Små mängder går bra. Mycket oxalsyra i bladen gör att husdjur med njur- eller blåsbesvär ska avstå.", KATTGRONT, "", ""],
    ["kal", "Vitkål och brysselkål", "vitkål rödkål kål brysselkål savoykål surkål", "l", "l", "Lite och helst kokt. Mycket kål ger gaser.", KATTGRONT, "", ""],
    ["majs", "Majs", "majs majskorn", "l", "l", "Några osaltade korn går bra. Ge aldrig en majskolv: den fastnar lätt i tarmen.", "Några osaltade korn är inte farliga. Aldrig majskolv, den fastnar i tarmen.", "spannmål", ""],
    ["majskolv", "Majskolv", "majskolv majskolvar", "a", "a", "Kolven bryts inte ner i magen och fastnar lätt i tarmen. Har husdjuret svalt en bit ringer du veterinären, även om det verkar må bra.", "", "spannmål", ""],
    ["grontomat", "Gröna tomater", "gröntomat gröntomater", "n", "n", "Omogna tomater, blad och stjälkar innehåller ämnen som kan ge kräkningar och slöhet. Mogen tomat går bra i små bitar.", "", "", ""],
    ["baljvaxter", "Kikärter, linser och kidneybönor", "kikärter kikärtor linser lins kidneybönor sojabönor", "l", "l", "Bara kokta, sköljda och utan lök och kryddor. Råa bönor kan vara giftiga.", KATTGRONT, "", ""],
    ["rotsaker", "Rödbeta, palsternacka och kålrot", "rödbeta rödbetor palsternacka palsternackor kålrot rotselleri rädisa rädisor majrova", "l", "l", "Små bitar, gärna kokta, utan smör och kryddor. Rödbeta kan färga kisset rött.", KATTGRONT, "", ""],
    ["selleri", "Selleri", "selleri blekselleri stjälkselleri", "l", "l", "Skär i små bitar, för de långa trådarna är svåra att svälja.", KATTGRONT, "", ""],
    ["champinjoner", "Champinjoner från affären", "champinjon champinjoner", "l", "l", "Bara vanliga champinjoner från affären, sköljda och utan smör och lök. Svamp från naturen ska husdjur aldrig äta.", "", "", ""],
    ["oliver", "Oliver", "oliv oliver", "n", "n", "Ligger i saltlake och har hårda kärnor.", "", "", ""],
    ["kryddor", "Chili, ingefära och kryddor", "chili chilli ingefära peppar kryddor krydda curry kanel muskot muskotnöt", "n", "n", "Starka kryddor ger ont i magen, och muskot är giftigt i större mängd.", "", "", ""],
    ["applekarnor", "Äppelkärnor och kärnhus", "äppelkärna äppelkärnor kärnhus äppelskrutt päronkärnor", "n", "n", "Kärnorna innehåller lite av ett ämne som bildar cyanid när de tuggas sönder. Enstaka kärnor är inget att oroa sig för, men ta bort kärnhuset.", "", "", ""],
    ["mango", "Mango, ananas och kiwi", "mango ananas kiwi", "l", "l", "Några små bitar utan skal och kärna. Mycket socker, så bara ibland.", KATTGRONT, "", ""],
    ["dadlar", "Dadlar och fikon", "dadel dadlar fikon katrinplommon", "n", "n", "Mycket socker, och kärnan kan fastna i tarmen. Torkad frukt säljs ofta blandad med russin, som är giftigt.", "", "", ""],
    ["kokos", "Kokos", "kokos kokosnöt kokosflingor", "l", "n", "Lite naturellt fruktkött går bra. Fettet kan ge lös mage, och skalet är farligt att svälja.", "Fett som en katt inte behöver. Mycket kan ge lös mage.", "", ""],
    ["smor", "Smör, margarin och matolja", "smör margarin matolja olivolja rapsolja kokosolja ister", "n", "n", "Rent fett. För mycket kan ge ont i magen och inflammation i bukspottkörteln.", "", "", ""],
    ["fiskolja", "Fiskolja", "fiskolja laxolja torskleverolja krillolja omega", "l", "l", "Bara olja som är gjord för husdjur, i den mängd som står på flaskan. För mycket ger lös mage.", "", "fisk", ""],
    ["tillskott", "Tillskott och vitaminer", "tillskott kosttillskott vitaminer vitamin", "l", "l", "Bara tillskott som är gjorda för husdjur, i den mängd som står på förpackningen. I ett helfoder finns redan det som behövs.", "", "", ""],
    ["aggskal", "Äggskal", "äggskal", "n", "n", "Vassa bitar som kan skava, och ett helfoder innehåller redan kalk så det räcker.", "", "", ""],
    ["blodpudding", "Blodpudding", "blodpudding palt", "n", "n", "Innehåller mjöl, socker och salt, och ibland lök.", "", "", ""],
    ["rapotatis", "Rå potatis", "råpotatis potatisskal", "n", "n", "Rå och grön potatis innehåller solanin, som är giftigt. Koka den först.", "", "", ""],
    ["sill", "Inlagd sill och gravad lax", "sill matjessill inlagd gravad gravlax rökt böckling", "n", "n", "För salt, och i lagen finns ofta lök. Färsk sill och strömming går bra om den är tillagad utan kryddor.", "", "fisk", ""],
    ["kraftor", "Kräftor", "kräfta kräftor hummer krabba", "n", "n", "Kokas i stark saltlag, och skalen är vassa.", "", "fisk", ""],
    ["honung", "Honung", "honung", "l", "n", "En liten klick skadar inte en vuxen, frisk hund. Det är nästan bara socker, så det finns ingen anledning att ge det ofta. Aldrig till valpar.", "Nästan bara socker, som en katt inte behöver.", "", ""],
    ["fron", "Solrosfrön och linfrön", "solrosfrö solrosfrön linfrö linfrön pumpafrön chiafrön", "l", "l", "Några få, osaltade och utan skal.", "", "", ""],
    ["lask", "Läsk, saft och juice", "läsk saft juice lemonad", "n", "n", "Bara socker och kolsyra. Lightsorter kan innehålla sötningsmedel, och cola innehåller koffein.", "", "", ""],
    ["saser", "Soja, senap och buljong", "soja sojasås saltgurka ättiksgurka smörgåsgurka bostongurka pickles senap majonnäs majonäs dressing buljong buljongtärning", "n", "n", "Salt och starkt, och buljong innehåller ofta lök. Är det lök i ringer du veterinären.", "", "", ""],
    ["djurgodis", "Hundgodis och kattgodis", "hundgodis kattgodis tuggben laxgodis fiskgodis tonfiskgodis kycklinggodis köttgodis nötgodis lammgodis ankgodis träningsgodis belöningsgodis tandgodis mjukgodis", "j", "j", "Gjort för husdjur. Välj rätt sort, så stämmer storleken och innehållet. Räkna in godiset i dagsmängden.", "Gjort för husdjur. Välj kattgodis till katten och räkna in det i dagsmängden.", "", ""],
    /* v = växter. Nivån kommer från ASPCA:s listor för hund och katt. */
    ["vaxter", "Blommor och krukväxter", "blomma blommor växt växter krukväxt krukväxter krukblomma", "a", "a", "Många är giftiga och andra helt ofarliga. Sök på växtens namn. Vet du inte vad den heter, så ta en bild och ring veterinären om husdjuret har ätit av den.", "", "", "v"],
    ["monstera", "Monstera, gullranka och dieffenbachia", "monstera gullranka gullrankor filodendron philodendron epipremnum scindapsus dieffenbachia rosenkalla anthurium flamingoblomma rumskalla calla elefantöra alocasia caladium aglaonema zamioculcas garderobsblomma", "a", "a", "Innehåller kristaller som bränner i munnen. Husdjuret dreglar, kräks och får svårt att svälja.", "", "", "v"],
    ["fredskalla", "Fredskalla", "fredskalla fredskallor fredslilja spathiphyllum", "a", "a", "Bränner i munnen och ger dregling och kräkningar. Den är ingen äkta lilja, men giftig ändå.", "", "", "v"],
    ["svarmorstunga", "Svärmorstunga", "svärmorstunga svärmorstungor sansevieria", "a", "a", "Kan ge illamående, kräkningar och diarré.", "", "", "v"],
    ["draktrad", "Drakträd och yuccapalm", "drakträd dracaena yucca yuccapalm yuccapalmer palm palmer", "a", "a", "Kan ge kräkningar, ibland med blod, dregling och slöhet. Flera andra palmer är ofarliga.", "", "", "v"],
    ["kottepalm", "Kottepalm (sagopalm)", "kottepalm kottepalmer sagopalm cykas cycas", "a", "a", "Alla delar är mycket giftiga och kan skada levern så svårt att husdjuret dör. Åk in direkt.", "", "", "v"],
    ["fikus", "Fikus och gummiträd", "fikus ficus benjamina benjaminfikus gummiträd gummifikus fiolfikus", "a", "a", "Växtsaften irriterar mun, mage och hud och kan ge kräkningar.", "", "", "v"],
    ["aloe", "Aloe vera", "aloe aloevera", "a", "a", "Kan ge kräkningar, diarré och slöhet.", "", "", "v"],
    ["palettblad", "Palettblad", "palettblad coleus", "a", "a", "Kan ge kräkningar, diarré och slöhet.", "", "", "v"],
    ["paradistrad", "Paradisträd (penningträd)", "paradisträd penningträd pengaträd crassula", "a", "a", "Kan ge kräkningar, slöhet och vinglighet.", "", "", "v"],
    ["vareld", "Våreld", "våreld kalanchoe", "a", "a", "Kan ge kräkningar och diarré och i sällsynta fall påverka hjärtat.", "", "", "v"],
    ["begonia", "Begonia", "begonia begonior", "a", "a", "Rotknölarna är farligast. Kan ge dregling, kräkningar och svårt att svälja.", "", "", "v"],
    ["cyklamen", "Cyklamen", "cyklamen alpviol alpvioler", "a", "a", "Rotknölen är farligast. Kan ge dregling, kräkningar och diarré, och i stor mängd påverka hjärtat och ge kramper.", "", "", "v"],
    ["pelargon", "Pelargon", "pelargon pelargoner pelargonia geranium", "a", "a", "Kan ge kräkningar, sämre aptit och irriterad hud.", "", "", "v"],
    ["hortensia", "Hortensia", "hortensia hortensior", "a", "a", "Kan ge kräkningar, diarré och slöhet.", "", "", "v"],
    ["krysantemum", "Krysantemum, nejlika och dahlia", "krysantemum krysantemer nejlika nejlikor dahlia dahlior gladiol gladiolus", "a", "a", "Kan ge kräkningar och diarré och irritera huden.", "", "", "v"],
    ["liljekonvalj", "Liljekonvalj och fingerborgsblomma", "liljekonvalj liljekonvaljer fingerborgsblomma fingerborgsblommor digitalis", "a", "a", "Påverkar hjärtat och kan vara livsfarliga. Det gäller även vattnet i vasen.", "", "", "v"],
    ["oleander", "Oleander (nerium)", "oleander nerium", "a", "a", "Alla delar är mycket giftiga och påverkar hjärtat.", "", "", "v"],
    ["rhododendron", "Rhododendron och azalea", "rhododendron azalea azaleor", "a", "a", "Några få blad kan räcka för allvarliga symtom: kräkningar, svaghet och påverkat hjärta.", "", "", "v"],
    ["idegran", "Idegran", "idegran", "a", "a", "Barr och kärnor är mycket giftiga och påverkar hjärtat snabbt.", "", "", "v"],
    ["tidlosa", "Tidlösa och krokus", "tidlösa krokus krokusar höstkrokus", "a", "a", "Tidlösa liknar krokus men blommar på hösten, och den är mycket giftig. Vårens krokus kan ge kräkningar och diarré.", "", "", "v"],
    ["murgrona", "Murgröna", "murgröna hedera", "a", "a", "Kan ge kräkningar, ont i magen, dregling och diarré.", "", "", "v"],
    ["lavendel", "Lavendel", "lavendel", "a", "a", "Kan ge illamående, kräkningar och sämre aptit.", "", "", "v"],
    ["riddarsporre", "Riddarsporre", "riddarsporre", "a", "a", "Kan ge muskelsvaghet, kramper och i värsta fall hjärtstillestånd.", "", "", "v"],
    ["pion", "Pion, klematis, iris och primula", "pion pioner klematis clematis iris primula smörblomma smörblommor vitsippa vitsippor blåsippa blåsippor gulsippa funkia", "a", "a", "Kan ge dregling, kräkningar och diarré.", "", "", "v"],
    ["guldregn", "Guldregn", "guldregn", "a", "a", "Hela trädet är giftigt, och fröna i skidorna är värst. Ring veterinären direkt.", "", "", "v"],
    ["luktart", "Luktärt", "luktärt luktärter", "n", "n", "Uppgifterna går isär om hur giftig den är. Håll den undan, och låt inte husdjuret äta fröna.", "", "", "v"],
    ["buxbom", "Buxbom och liguster", "buxbom liguster", "a", "a", "Kan ge kräkningar och diarré.", "", "", "v"],
    ["tomatplanta", "Tomatplanta och potatisblast", "tomatplanta tomatplantor tomatblad potatisblast", "a", "a", "Blad och stjälkar innehåller solanin. Kan ge dregling, kräkningar, diarré och svaghet.", "", "", "v"],
    ["rabarber", "Rabarber", "rabarber rabarberblad", "a", "a", "Bladen är farligast. De kan skada njurarna och ge skakningar och dregling.", "", "", "v"],
    ["kaktus", "Kaktus", "kaktus kaktusar", "n", "n", "Taggarna kan skada mun, tassar och ögon. Vissa kaktusliknande växter har dessutom giftig mjölksaft.", "", "", "v"],
    ["julgran", "Julgran och granbarr", "julgran granbarr julgransvatten", "n", "n", "Barren sticks och kan irritera magen. Låt inte husdjuret dricka vattnet i julgransfoten.", "", "", "v"],
    ["ortkryddor", "Persilja, oregano och mynta", "persilja oregano mynta pepparmynta kamomill", "n", "n", "I större mängd kan de ge kräkningar och diarré, så ge dem inte med flit.", "", "", "v"],
    ["kattmynta", "Kattmynta", "kattmynta", "l", "l", "Inte farligt i liten mängd, men gjort för katter.", "Många katter blir lekfulla av lite kattmynta. För mycket kan ge kräkningar, så ta fram det då och då.", "", "v"],
    ["gras", "Gräs", "gräs grässtrån", "l", "l", "Vanligt och oftast ofarligt, så länge gräset inte är besprutat eller gödslat. Kräks husdjuret ofta frågar du veterinären.", "", "", "v"],
    ["kattgras", "Kattgräs", "kattgräs", "j", "j", "Vanligt gräs som odlas inne, ofta av havre eller vete.", "Ett bra alternativ till krukväxterna. Byt ut det när det har vissnat eller möglar.", "", "v"],
    ["ampellilja", "Ampellilja", "ampellilja ampelliljor chlorophytum", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt. Trots namnet är den ingen lilja. Den som äter många blad kan ändå kräkas.", "", "", "v"],
    ["orkide", "Orkidé", "orkidé orkidéer orkide phalaenopsis brudorkidé", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt. Gäller den vanliga brudorkidén. Växtnäringen i krukan ska husdjuret inte dricka.", "", "", "v"],
    ["hoya", "Porslinsblomma (hoya)", "porslinsblomma porslinsblommor hoya", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["calathea", "Calathea och maranta", "calathea calatheor maranta marantaväxt", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["kentia", "Kentiapalm, guldpalm och bergpalm", "kentia kentiapalm guldpalm arecapalm bergpalm palm palmer", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt. Blanda inte ihop dem med kottepalm och yuccapalm, som är giftiga.", "", "", "v"],
    ["flasklilja", "Flasklilja (elefantfot)", "flasklilja flaskliljor elefantfot", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt. Trots namnet är den ingen lilja.", "", "", "v"],
    ["spjutbraken", "Spjutbräken", "spjutbräken ormbunke ormbunkar nephrolepis älghornsbräken", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["saintpaulia", "Saintpaulia", "saintpaulia saintpaulior", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["peperomia", "Peperomia, pilea och mosaikblad", "peperomia pilea parasollpilea fittonia mosaikblad", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["novemberkaktus", "Novemberkaktus", "novemberkaktus julkaktus påskkaktus", "j", "j", "Står som ofarlig i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["echeveria", "Echeveria och haworthia", "echeveria haworthia", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["bromelia", "Bromelia och aspidistra", "bromelia bromelior aspidistra", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["rosor", "Rosor", "ros rosor rosenblad rosenbuske", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt. Taggarna kan sticka, och i en bukett kan det finnas liljor.", "", "", "v"],
    ["solrosor", "Solrosor och gerbera", "solros solrosor gerbera lejongap", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["sommarblommor", "Ringblomma, petunia och blomsterkrasse", "ringblomma ringblommor petunia petunior blomsterkrasse zinnia fuchsia hibiskus", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    ["inkalilja", "Inkalilja (alstroemeria)", "inkalilja inkaliljor alstroemeria alstromeria", "j", "j", "Ingen äkta lilja, och ASPCA räknar den som ofarlig. Den säljs ofta i samma bukett som äkta liljor, så kontrollera hela buketten.", "", "", "v"],
    ["orter", "Basilika, rosmarin och dill", "basilika rosmarin dill koriander citronmeliss", "j", "j", "Står som ofarliga i ASPCA:s listor för både hund och katt.", "", "", "v"],
    /* h = farligt i hemmet och ute */
    ["lim", "Lim", "lim trälim superlim byggfog fogskum", "a", "a", "En del trälim och monteringslim sväller i magen och blir till en hård klump. Få inte husdjuret att kräkas, och ge varken mat eller vatten innan du har pratat med veterinären.", "", "", "h"],
    ["glykol", "Glykol och kylarvätska", "glykol kylarvätska spolarvätska frostskyddsvätska", "a", "a", "Smakar sött och är livsfarligt även i liten mängd. Njurarna kan ta skada som inte går att bota innan symtomen syns, så ring direkt.", "", "", "h"],
    ["rattgift", "Råttgift och musgift", "råttgift musgift råttbete", "a", "a", "Råttgift kan ge inre blödningar först efter flera dagar. Musgift kan ge kramper inom minuter till timmar. Ta med förpackningen.", "", "", "h"],
    ["snigelgift", "Snigelgift", "snigelgift snigelmedel snigelkorn", "a", "a", "Kan ge skakningar och kramper. Ta med förpackningen, för medlen är olika giftiga.", "", "", "h"],
    ["rengoring", "Rengöringsmedel och tvättkapslar", "rengöringsmedel diskmedel diskmaskinstablett maskindiskmedel tvättmedel tvättkapsel tvättkapslar klorin propplösare tändvätska lampolja", "a", "a", "Kan fräta i mun och hals. Få inte husdjuret att kräkas, för då kan det skada en gång till.", "", "", "h"],
    ["godsel", "Gödsel, benmjöl och kompost", "gödsel benmjöl blodmjöl kompost växtnäring mögel möglig mögligt", "a", "a", "Gödsel kan ge kräkningar och stopp i magen. Mögel i komposten kan ge skakningar och kramper.", "", "", "h"],
    ["batteri", "Batterier och magneter", "batteri batterier knappcell magnet magneter", "a", "a", "Batterier kan fräta och magneter klämma ihop tarmen. Ring även om husdjuret verkar må bra.", "", "", "h"],
    ["foremal", "Snören, strumpor och plast", "snöre snören presentsnöre hårsnodd hårsnoddar garn tråd strumpa gummiband plastpåse", "a", "a", "Kan fastna i tarmen. Dra aldrig i ett snöre som sticker ut, varken fram eller bak.", "", "", "h"],
    ["eteriska", "Eteriska oljor", "eterisk eteriska teträolja doftolja eukalyptusolja", "a", "a", "Kan ge vinglighet, skakningar och slöhet, även om oljan bara hamnar på huden. Katter är extra känsliga.", "", "", "h"],
    ["cannabis", "Cannabis", "cannabis hasch marijuana", "a", "a", "Kan ge vinglighet, slöhet och medvetslöshet. Berätta för veterinären precis vad det var, så går vården fortare.", "", "", "h"],
    ["padda", "Paddor", "padda paddor", "a", "a", "Giftet i paddans hud får husdjuret att dregla kraftigt. Skölj munnen med vatten och ring veterinären.", "", "", "h"],
    ["permetrin", "Fästingmedel med permetrin", "permetrin fästingmedel fästingdroppar", "n", "a", "Ska ligga på huden och aldrig slickas i sig. Finns det en katt hemma håller du dem isär tills medlet har torkat.", "Fästingmedel för hund med permetrin kan döda en katt. Använd bara medel som är gjorda för katt, och håll katten borta från en nybehandlad hund.", "", "h"],
    ["vagsalt", "Vägsalt", "vägsalt tösalt", "n", "n", "Skölj tassarna efter promenaden, så slickas det inte i sig. Mycket salt kan ge kräkningar och kramper.", "", "", "h"],
    ["saltvatten", "Havsvatten", "saltvatten havsvatten", "n", "n", "Ha med eget vatten till stranden. Mycket saltvatten kan ge kräkningar, stelhet och kramper.", "", "", "h"],
    ["sno", "Snö", "snö", "l", "l", "Lite ren snö gör ingen skada. Snö nära vägar innehåller ofta salt, och mycket på en gång kan ge ont i magen.", "", "", "h"]
  ];
  var NIV = {
    a: ["Nej, det är farligt", "Farligt", '<path d="M12 8v5M12 16.6v.1M10.3 4.4 2.9 17.2A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.8L13.7 4.4a2 2 0 0 0-3.4 0z"/>'],
    n: ["Ge inte", "Ge inte", '<path d="M7 7l10 10M17 7 7 17"/>'],
    l: ["Lite går bra", "Lite går bra", '<path d="M6 12h12"/>'],
    j: ["Ja, det går bra", "Går bra", '<path d="m5 12.5 4.6 4.6L19 7.6"/>']
  }, ORD = { a: 0, n: 1, l: 2, j: 3 };
  var POP = ["Choklad", "Vindruvor", "Lök", "Banan", "Ägg", "Ost", "Räkor", "Jordnötssmör", "Monstera", "Orkidé"];
  /* en växt "går inte bra", den är ofarlig */
  var NV = { a: ["Giftigt", "Giftiga"], n: ["Håll undan", "Håll undan"], l: ["Lite går bra", "Lite går bra"], j: ["Ofarlig", "Ofarliga"] };
  function niv(x, n, i) { return x[8] === "h" && n === "a" ? "Farligt" : (x[8] ? NV : NIV)[n][i]; }
  var SORT = [["", "Mat"], ["v", "Växter"], ["h", "I hemmet"]];
  /* uttryck som betyder något annat än orden var för sig */
  var FRAS = [[/(äpple|äpplen|äpplet|päron)( \S+){0,1} (kärnor|kärnhus|kärna)/g, "äppelkärnor"], [/(rå|råa|grön|gröna) potatis(ar)?/g, "råpotatis"], [/(gröna?|omog(en|na|et)) tomat(er)?/g, "gröntomat"], [/majs kolv(ar)?/g, "majskolv"], [/rött vin/g, "rödvin"], [/vitt vin/g, "vitvin"], [/(ren|renens) kött/g, "renkött"], [/aloe vera/g, "aloevera"], [/flitig(a)? lisa/g, "petunia"], [/tea ?tree( olja)?/g, "teträolja"], [/fästing(medel|droppar) (för|till) hund(ar)?/g, "permetrin"]];
  var mk = { q: "", id: "", sp: "", so: "" };
  function ico(n) { return '<svg class="mk-i" viewBox="0 0 24 24" aria-hidden="true">' + NIV[n][2] + "</svg>"; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFC").replace(/[^a-zåäöéü\s-]/g, " ").replace(/\s+/g, " ").trim(); }
  function nara(a, b) { /* högst ett stavfel */
    if (Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0, f = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++f > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return f + (a.length - i) + (b.length - j) <= 1;
  }
  /* ord som inte är mat. Allt annat som inte finns i listan räknas som okänt, och då säger Matkollen aldrig ja. */
  var FYLL = new RegExp("^(" + ("får få fått kan kunna min mitt mina din ditt er vår vårt sin sitt hund hunden hundar hundens katt katten katter kattens valp valpen valpar kattunge kattungen kattungar husdjur husdjuret djur djuret äta äter ätit ät åt en ett och eller med på i av är det de dem den denna detta dessa där här farligt farlig farliga giftigt giftig giftiga ofarligt ofarlig skadligt skadlig nyttigt nyttig bra dåligt okej ok för till från om vid lite litet liten lilla små stor stort stora mycket mängd mängder många hur vad vilken vilka när ofta varje dag dagen dagligen kväll kvällen morgon morgonen frukost lunch middag ibland någon något några bit bitar biten skiva skivor klyfta klyftor bitvis tesked matsked gram kilo burk paket påse portion the har haft ha ge ger gett jag vi man ni du mig oss som så att men inte utan bara tål tåla dricka dricker druckit drack smaka smakar smakat testa prova provat slicka slickat slicka svälja svalt svalde tugga tuggat tuggar råkade råkat stoppade tog tagit kolla nyss precis nu idag igår sen sedan också även alltså kanske gärna vill vilja borde ska skulle bli blir vara var varit han hon hen hans hennes deras kokt kokta kokad kokade stekt stekta grillad grillade ugnsbakad bakad rostad rostade ångad ångkokt färsk färska färskt fryst frysta tinad torkad torkade torkat mogen mogna moget skalad skalade hackad hackade riven rivet mosad mosade finhackad naturell naturella naturligt osaltad osaltade osaltat okryddad okryddade okryddat saltad saltat salta kryddad kryddat varm varma varmt kall kalla kallt vanlig vanliga vanligt ekologisk ekologiska svensk svenska hel hela helt halv halva mager magert magra fet fett tillagad genomstekt kärnfri kärnfria benfri benfritt hans hemma hemgjord mat maten sort sorts typ blad blomma gammal gamla ny extra in upp ur ner under efter före innan godis").split(" ").filter(function (o, i, a) { return a.indexOf(o) === i && !/^(fett|salt|salta|blomma|godis)$/.test(o); }).join("|") + "|[a-zåäöéü]{4,}fri(tt|a)?)$");
  var BOJ = /^(e?n|e?t|e?r|ar|or|s|a|e|na|erna|arna|orna|ens|ets|ars|ers|ors|ns|ts)$/, BIT = /(bit|bitar|biten|skiva|skivor|klyfta|klyftor|filé|filéer|bröst|mos|puré)$/;
  function lika(o, k) { return o === k || (k.length > 1 && o.indexOf(k) === 0 && BOJ.test(o.slice(k.length))); }
  /* 5 samma ord, 4.5 böjt, 4 sista ledet i en sammansättning ("köttben" är ett ben, inte kött), 3 innehåller något farligt, 1.5 början på ett ord, 1 stavfel */
  function traff(x, ord, hela, sp) {
    var bra = 0, kort2 = ord.replace(BIT, ""), farlig = ORD[art(x, sp)] === 0;
    x[2].split(" ").forEach(function (k) {
      var i = ord.lastIndexOf(k);
      if (k === ord) bra = Math.max(bra, 5);
      else if (lika(ord, k) || (kort2.length > 2 && kort2 !== ord && lika(kort2, k))) bra = Math.max(bra, 4.5);
      else if (k.length > 2 && i > 2 && !/^(bär|ägg|vilt|ris|ost)$/.test(k) && (i + k.length === ord.length || BOJ.test(ord.slice(i + k.length)))) bra = Math.max(bra, 4);
      else if (farlig && i >= 0 && (k.length > 4 || k === "lök" || k === "kakao")) bra = Math.max(bra, 3);
      else if (!hela && ord.length > 1 && k.indexOf(ord) === 0) bra = Math.max(bra, 1.5);
      else if (ord.length > 4 && k.length > 4 && nara(ord, k)) bra = Math.max(bra, 1);
    });
    return bra;
  }
  /* Alla livsmedel som nämns i frågan, det farligaste först. ut.ok är orden som inte finns i listan, ut.gissa betyder att inget ord stämde helt. */
  function sok(q, sp, hela) {
    var ut = [], pg = {}, i = sp === "katt" ? 4 : 3, s = FRAS.reduce(function (s, f) { return s.replace(f[0], f[1]); }, norm(q)).replace(/(^| )utan [a-zåäöéü-]+( (och|eller) [a-zåäöéü-]+)*/g, " "), max = 0; ut.ok = [];
    s.split(/[\s-]+/).filter(function (o) { return o && (!FYLL.test(o) || /^sockerfri/.test(o)); }).forEach(function (o) {
      var l = L.map(function (x) { return [x, traff(x, o, hela, sp)]; }).filter(function (r) { return r[1]; }), topp = Math.max.apply(0, l.map(function (r) { return r[1]; }).concat(0));
      if (topp < 3) { if (o.length > 1) ut.ok.push(o); } if (topp > max) max = topp;
      l.forEach(function (r) { pg[r[0][0]] = Math.max(pg[r[0][0]] || 0, r[1]); if ((r[1] === topp || topp < 3 || (topp < 4.5 && ORD[r[0][i]] === 0 && r[1] >= 3)) && ut.indexOf(r[0]) < 0) ut.push(r[0]); });
    });
    if (max >= 3) for (var j = ut.length - 1; j >= 0; j--) if (pg[ut[j][0]] < 3) ut.splice(j, 1);
    ut.sort(function (a, b) { return ORD[a[i]] - ORD[b[i]] || pg[b[0]] - pg[a[0]]; }); ut.gissa = ut.length > 0 && max < 3; if (ut.gissa) ut.sort(function (a, b) { return pg[b[0]] - pg[a[0]]; });
    return ut;
  }
  /* svaret som Matkollen, startsidan och Nosa delar */
  function bedom(q, c, hela) {
    var l = sok(q, c.species, hela), x = l[0], n = x && art(x, c.species), al = x && allergi(x, c, q), okand = x && !l.gissa && l.ok.length && ORD[n] > 1;
    return { l: l, x: x, n: n, al: al && n !== "a" ? al : "", nn: al && ORD[n] > 1 ? "n" : n, ok: l.ok, okand: !!okand, gissa: l.gissa };
  }
  function art(x, sp) { return x[sp === "katt" ? 4 : 3]; }
  function txt(x, sp) { return sp === "katt" && x[6] ? x[6] : x[5]; }
  function djur() { var c = T.cur(); if (mk.act !== c.id) { mk.act = c.id; mk.sp = ""; } return mk.sp && mk.sp !== c.species ? T.petFor(mk.sp) : c; }
  /* antingen det raden säger, eller det som står i frågan ("kycklinglever") */
  function allergi(x, c, q) { var a = c.allergy || []; if (x[7] && a.indexOf(x[7]) >= 0) return x[7]; if (x[8] || !q) return ""; var t = rensa(norm(q)); return a.filter(function (y) { return TAL[y] && TAL[y][0].test(t); })[0] || ""; }
  function akut(c, x) {
    var k = c.care || {}, tel = !c.ex && k.vetTel ? String(k.vetTel).replace(/[^\d+]/g, "") : "";
    return '<div class="mk-akut"><b>Har ' + esc(c.name) + (x[8] === "v" ? " ätit av växten" : x[8] === "h" ? " fått i sig det" : " redan ätit det") + '? Gör så här nu</b><ol><li>Ring veterinären eller närmaste djursjukhus. Vänta inte på symtom.</li><li>Berätta vad ' + esc(c.name) + " har ätit, hur mycket och när." + (c.ex ? "" : " Säg att " + esc(c.name) + " väger <b>" + String(c.weight).replace(".", ",") + " kg</b>.") + '</li><li>Försök inte framkalla kräkning hemma. Det kan göra skadan värre.</li></ol><div class="acts">' +
      (tel ? '<a class="btn pri" href="tel:' + esc(tel) + '">Ring ' + esc(k.vet || "veterinären") + "</a>" : c.ex ? "" : '<a class="btn ghost" href="#omsorg">Spara veterinärens nummer</a>') + "</div></div>";
  }
  function kort(x, c, q) {
    var sp = c.species, n = art(x, sp), av = allergi(x, c, q), al = av && n !== "a", nn = al && ORD[n] > 1 ? "n" : n;
    return '<article class="mk-kort mk-' + nn + '"><header>' + ico(nn) + "<div><small>" + esc(x[1]) + "</small><h2>" + (al && nn !== n ? "Inte till " + esc(c.name) : niv(x, nn, 0)) + "</h2></div></header>" +
      (al ? '<p class="mk-al"><b>' + esc(c.name) + " tål inte " + esc(av) + "</b> enligt Djurpasset.</p>" : "") + "<p>" + esc(txt(x, sp)) + "</p>" + (nn === "a" ? akut(c, x) : !x[8] && (nn === "l" || nn === "j") ? '<p class="note">Allt extra ska rymmas i dagsmängden, högst en tiondel. <a href="#omsorg/vikt">Räkna ut dagsmängden</a></p>' : "") + "</article>";
  }
  function svar() {
    var c = djur(), sp = c.species, q = mk.q.trim(), l = mk.id ? L.filter(function (x) { return x[0] === mk.id; }) : q.length > 1 ? sok(q, sp) : [];
    if (l.gissa) return '<article class="mk-kort mk-0"><h2>Menar du något av de här?</h2><div class="mk-mer">' + l.slice(0, 7).map(function (x) { return rad(x, sp); }).join("") + "</div></article>";
    var ok = l.ok && l.ok.length ? "”" + l.ok.slice(0, 3).map(esc).join("”, ”") + "”" : "";
    /* finns något i rätten som vi inte känner till blir svaret aldrig ja */
    if (l.length && ok && ORD[art(l[0], sp)] > 1) return '<article class="mk-kort mk-0"><h2>' + ok + ' finns inte i listan.</h2><p>Resten går bra var för sig, men ge inte rätten förrän du vet vad som är i den. Lök, vitlök och russin göms ofta i sås och röror.</p><div class="mk-mer">' + l.slice(0, 7).map(function (x) { return rad(x, sp); }).join("") + '</div><div class="acts"><button class="btn pri" data-act="mkNosa">Fråga Nosa</button></div></article>';
    if (l.length) return kort(l[0], c, mk.id ? "" : q) + (ok ? '<p class="note mk-ok">' + ok + " finns inte i listan.</p>" : "") + (l.length > 1 ? '<div class="mk-mer"><span class="note">Fler träffar</span>' + l.slice(1, 7).map(function (x) { return rad(x, sp); }).join("") + "</div>" : "");
    if (q.length > 1) return '<article class="mk-kort mk-0"><h2>”' + esc(q) + '” finns inte i listan.</h2><p>Ge det inte förrän du vet. Har ' + esc(c.name) + ' redan ätit det och mår dåligt ringer du veterinären direkt.</p><div class="acts"><button class="btn pri" data-act="mkNosa">Fråga Nosa</button></div></article>';
    return "";
  }
  function rad(x, sp) { var n = art(x, sp); return '<button type="button" class="mk-r mk-' + n + '" data-act="mkVal" data-id="' + x[0] + '">' + ico(n) + "<span>" + esc(x[1]) + "</span></button>"; }
  function listor(sp) {
    return (mk.so === "v" ? ["a", "j", "n", "l"] : ["a", "n", "l", "j"]).map(function (n) {
      var l = L.filter(function (x) { return (x[8] || "") === mk.so && art(x, sp) === n && x[0] !== "vaxter"; }); if (!l.length) return "";
      return '<section class="mk-g mk-' + n + '"><h3>' + ico(n) + (mk.so === "v" ? NV : NIV)[n][1] + " <small>" + l.length + "</small></h3><div>" + l.map(function (x) { return '<button type="button" data-act="mkVal" data-id="' + x[0] + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></section>";
    }).join("");
  }
  var KALLOR = [["SLU Universitetsdjursjukhuset", "https://www.slu.se/universitetsdjursjukhuset/om-oss/faror-runt-jul-och-andra-hogtider/"], ["AniCura, hund", "https://www.anicura.se/for-djuragare/hund/fakta-och-rad/farligt-for-hunden-att-ata/"], ["AniCura, katt", "https://www.anicura.se/for-djuragare/katt/fakta-och-rad/farligt-for-katter-att-ata/"], ["Agria", "https://www.agria.se/fakta-och-rad/hund/sjukdomar-och-skador/abc-lista-pa-amnen-som-ar-giftiga-for-hund/"], ["ASPCA, mat", "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets"], ["ASPCA, växter", "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants"], ["PetMD", "https://www.petmd.com/dog/nutrition/what-vegetables-can-dogs-eat"], ["American Kennel Club", "https://www.akc.org/expert-advice/nutrition/fruits-vegetables-dogs-can-and-cant-eat/"]];
  V.matkollen = function (arg) {
    var c = djur(), sp = c.species, inn = arg === "innehall", seg = '<div class="seg mk-sp" role="group" aria-label="Djurslag">' + ["hund", "katt"].map(function (s) { return '<button type="button" data-act="mkSp" data-v="' + s + '" aria-pressed="' + (s === sp) + '">' + (s === "hund" ? "Hund" : "Katt") + "</button>"; }).join("") + "</div>",
      flik = '<nav class="mk-flik" aria-label="Matkollen">' + [["matkollen", "En sak"], ["matkollen/innehall", "Hela innehållet"]].map(function (x, i) { return '<a href="#' + x[0] + '"' + (!!i === inn ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join("") + "</nav>";
    if (inn) return '<div class="wrap mk"><header class="page-head"><span class="eyebrow">Matkollen</span><h1>Passar maten ' + esc(c.name) + '?</h1><p class="lead">Klistra in innehållet från påsen eller burken. Vi letar efter det som ' + esc(c.name) + " inte tål och efter det som är farligt.</p></header>" + T.petRad({ on: c.id, cls: "lk-pets" }) + '<div class="mk-rad">' + flik + seg + "</div>" + inVy(c) + '<p class="note mk-k">Innehållskollen läser bara det som står i listan. Den är en vägledning och ersätter inte veterinären.</p></div>';
    return '<div class="wrap mk"><header class="page-head"><span class="eyebrow">Matkollen</span><h1>Får ' + esc(c.name) + " äta det?</h1><p class=\"lead\">Sök på mat, en krukväxt eller något ur städskåpet, så får du svar direkt. Fungerar även utan internet i appen.</p></header>" + T.petRad({ on: c.id, cls: "lk-pets" }) +
      '<div class="mk-rad">' + flik + seg + '</div><div class="mk-s"><label class="mk-q" for="mkQ"><span class="sr">Mat, växt eller annat</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="mkQ" type="search" autocomplete="off" enterkeyhint="search" maxlength="60" placeholder="Till exempel banan eller orkidé" data-on="mkQ" value="' + esc(mk.q) + '"></label></div>' +
      '<div class="chips mk-pop">' + POP.map(function (p) { return '<button type="button" class="chip" data-act="mkPop" data-v="' + p + '">' + p + "</button>"; }).join("") + "</div>" +
      '<div id="mkSvar" aria-live="polite">' + svar() + '</div><div class="mk-hr"><h2>Hela listan</h2><div class="seg mk-so" role="group" aria-label="Visa">' + SORT.map(function (x) { return '<button type="button" data-act="mkSo" data-v="' + x[0] + '" aria-pressed="' + (x[0] === mk.so) + '">' + x[1] + "</button>"; }).join("") + '</div></div><div class="mk-lista" id="mkLista" data-so="' + mk.so + '">' + listor(sp) + "</div>" +
      '<p class="note mk-k">Matkollen är en vägledning och ersätter inte veterinären. Ditt husdjur kan vara känsligare än andra. Fakta från ' + KALLOR.map(function (k) { return '<a href="' + k[1] + '" target="_blank" rel="noopener">' + k[0] + "</a>"; }).join(", ") + ".</p></div>";
  };
  function rita(ner) { var b = $("#mkSvar"); if (!b) return; b.innerHTML = svar(); if (ner && b.firstChild) { var y = b.getBoundingClientRect().top; if (y < 90 || y > innerHeight * .55) scrollTo({ top: scrollY + y - 110, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }
  ON.mkQ = function (el) { mk.q = el.value; mk.id = ""; rita(); };
  ACT.mkPop = function (el) { mk.q = el.dataset.v; mk.id = ""; $("#mkQ").value = mk.q; rita(1); };
  ACT.mkVal = function (el) { var x = L.filter(function (y) { return y[0] === el.dataset.id; })[0]; if (!x) return; mk.id = x[0]; mk.q = x[1]; $("#mkQ").value = x[1]; rita(1); };
  ACT.mkSo = function (el) { mk.so = el.dataset.v; $$(".mk-so button").forEach(function (b) { b.setAttribute("aria-pressed", b === el ? "true" : "false"); }); var ml = $("#mkLista"); ml.dataset.so = mk.so; ml.innerHTML = listor(djur().species); };
  ACT.mkSp = function (el) { mk.sp = el.dataset.v; T.render(); };
  ACT.mkNosa = function () { var q = "Får " + (djur().species === "katt" ? "katter" : "hundar") + " äta " + mk.q.trim() + "?"; if (T.nosaAsk) T.nosaAsk(q); else T.go("nosa"); };

  /* Till Nosa: svaret på "får hunden äta X?" ur samma lista. */
  T.matkoll = function (q, sp) {
    var c = T.petFor(sp), b = bedom(q, c, true); if (!b.l.length) return null;
    var x = b.x, n = b.n, vem = sp === "katt" ? "katter" : "hundar", al = b.al, qn = " " + norm(q) + " ";
    /* "fisk med pesto": bara det som står som tillbehör räknas som okänt här, för en fråga i en chatt har många andra ord */
    var med = b.ok.filter(function (o) { return qn.indexOf(" med " + o + " ") >= 0 || new RegExp(" (med|och|,) [a-zåäöéü]+ och " + o + " $").test(qn); });
    if (med.length && ORD[n] > 1) return { a: false, t: "Jag känner inte till ”" + med.join("”, ”") + "”, så ge det inte förrän du vet vad som är i. " + x[1] + " för sig " + (n === "j" ? "går bra" : "går bra i liten mängd") + " till " + vem + "." + (al ? " Men " + c.name + " tål inte " + al + " enligt Djurpasset." : "") };
    if (b.gissa && ORD[n] > 0) return { a: false, t: "Menar du " + x[1].charAt(0).toLowerCase() + x[1].slice(1) + "? Då är svaret: " + { n: "ge inte det.", l: "lite går bra.", j: "ja, det går bra." }[n] + " " + txt(x, sp) };
    /* "laxgodis" till den som inte tål fisk: råvaran står i ordet */
    if (x[0] === "djurgodis" && (c.allergy || []).length) { var rv = qn.match(/(lax|tonfisk|fisk|kyckling|nöt|kött|lamm|ank)godis/), rt = rv && innehall(rv[1], c).tal[0]; if (rt) return { a: false, t: "Nej. " + rv[0].charAt(0).toUpperCase() + rv[0].slice(1) + " innehåller " + (rv[1] === "ank" ? "anka" : rv[1]) + ", och " + c.name + " tål inte " + rt.a + " enligt Djurpasset." }; }
    if (al && ORD[n] > 1) return { a: false, t: x[1] + " till " + c.name + ": Nej. " + c.name + " tål inte " + al + " enligt Djurpasset." };
    return { a: n === "a", t: (x[8] ? x[1] + ": " + { a: (x[8] === "v" ? "giftigt" : "farligt") + " för " + vem + ".", n: "håll det undan från " + vem + ".", l: "lite går bra för " + vem + ".", j: "ofarligt för " + vem + "." }[n] : x[1] + " till " + vem + ": " + { a: "Nej, det är farligt.", n: "Nej, ge inte det.", l: "Ja, lite går bra.", j: "Ja, det går bra." }[n]) + " " + txt(x, sp) + (al ? " " + c.name + " tål inte " + al + " enligt Djurpasset." : "") + (n === "a" ? " Har det redan hänt: ring veterinären eller djursjukhuset direkt, vänta inte på symtom." : "") };
  };
  T.matkollKort = function () { return '<a class="mk-kn" href="#matkollen"><span class="mk-kn-i" aria-hidden="true">' + ico("j") + ico("a") + "</span><span><b>Får " + esc(T.cur().name) + " äta det?</b><small>Sök bland " + L.length + ' livsmedel, växter och annat i hemmet.</small></span></a><a class="mk-kn mk-kn2" href="#matkollen/innehall"><span class="mk-kn-i" aria-hidden="true"><svg class="mk-i" viewBox="0 0 24 24"><path d="M7 4h10v16H7zM10 8.5h4M10 12h4M10 15.5h2.5"/></svg></span><span><b>Passar maten ' + esc(T.cur().name) + "?</b><small>Klistra in innehållet från foderpåsen, så markeras det som inte passar.</small></span></a>"; };
  /* kort svar på startsidan; samma fråga ligger kvar när kunden öppnar Matkollen */
  T.matkollSnabb = function (q) {
    var c = djur(), b = bedom(q, c), l = b.l; mk.q = q; mk.id = "";
    if (b.gissa) return '<div class="vd-s mk-0"><div><b>Menar du</b><div class="chips">' + l.slice(0, 4).map(function (x) { return '<button type="button" class="chip" data-act="vdPop" data-v="' + esc(x[2].split(" ")[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></div></div>";
    if (b.okand) return '<div class="vd-s mk-0"><div><b>”' + esc(b.ok[0]) + '” finns inte i listan.</b><p>Ge det inte förrän du vet vad som är i. <a href="#nosa" data-act="mkNosa">Fråga Nosa</a></p></div></div>';
    if (!l.length) return '<div class="vd-s mk-0"><div><b>”' + esc(q.trim()) + '” finns inte i listan.</b><p>Ge det inte förrän du vet. <a href="#nosa" data-act="mkNosa">Fråga Nosa</a></p></div></div>';
    var x = b.x, n = b.n, al = b.al, nn = b.nn;
    return '<div class="vd-s mk-' + nn + '">' + ico(nn) + "<div><b>" + esc(x[1]) + ": " + (nn === "a" ? (x[8] === "v" ? "giftigt" : "farligt") : al && nn !== n ? "inte till " + esc(c.name) : niv(x, nn, 0).charAt(0).toLowerCase() + niv(x, nn, 0).slice(1)) + "</b><p>" + esc(txt(x, c.species)) + (nn === "a" ? " Har det redan hänt ringer du veterinären direkt." : "") + "</p></div></div>";
  };
  T.matkollL = L;
  T.matkollVaxt = function (sp) { var f = function (n) { return L.filter(function (x) { return x[8] === "v" && x[0] !== "vaxter" && art(x, sp) === n; }).map(function (x) { return x[1].charAt(0).toLowerCase() + x[1].slice(1).replace(/ \(.*\)$/, ""); }); }; return { j: f("j"), a: f("a") }; };

  /* ---------- Innehållskollen: en hel innehållsförteckning mot Djurpasset ----------
     [id, sort, nivå, hund, katt, uttryck, text]. sort: fara = ge inte, tal = det husdjuret inte tål, dolt = kan innehålla det, obs = bra att veta.
     Uttrycken prövas på en ingrediens i taget, så att "jordnöt" inte blir nöt och "spannmålsfri" inte blir spannmål. */
  var FARA = [
    ["xylitol", /xylit|björksocker|birkesukker|birkenzucker|(?:^|[^a-z0-9])e[ -]?967(?![0-9])/, "sänker blodsockret snabbt och är livsfarligt för hundar även i små mängder."],
    ["lok", /lök(?!s?fri)|schalott|\bpurjo|løk|\bløg|hvidløg|onion|garlic|\bleeks?\b|chives|shallot|allium|zwiebel|knoblauch|sipuli|\bporree/, "skadar de röda blodkropparna. Pulver är starkare än färsk lök."],
    ["druvor", /russin|vindruv|druvextrakt|druvkärn|korint|raisin|\bgrapes?(?!fr)|(?:^|[^y])rosin|rosine|weintraube|sultan/, "kan ge njurskador, och ingen säker mängd är känd."],
    ["choklad", /choklad|kakao|cocoa|\bcacao|chocolate|s[jc]h?okolade|suklaa|teobromin|theobromin/, "innehåller teobromin, som påverkar hjärtat."],
    ["koffein", /koffein|kaffe|guarana|caffeine|coffee|\bmatcha|grönt te\b|green tea/, "verkar på hjärtat på samma sätt som choklad."],
    ["macadamia", /macadamia|bittermandel/, "är giftigt redan i små mängder."],
    ["alkohol", /\balkohol|\betanol|\bethanol|\bjäsdeg/, "ska inte finnas i mat till husdjur."]
  ];
  var KATTFARA = [["propylenglykol", /propylenglykol|propylene ?glycol|(?:^|[^a-z0-9])e[ -]?1520(?![0-9])/, "skadar kattens röda blodkroppar."]];
  var OBS = [
    [/\bsocker|\bsirap|karamell|glukos|\bsukker|\bsugar|syrup|sackaros|dextros/, "Socker gör ingen nytta och sliter på tänderna."],
    [/(?:hassel|val|pecan|cashew|pistage)nöt|\bnötter|peanut|jordnöt|mandel/, "Nötter är feta. Kontrollera att de är osaltade och aldrig macadamia."],
    [/avokado|avocado/, "Avokado är omdiskuterat. Fråga veterinären om husdjuret har känslig mage."]
  ];
  /* vad varje allergi heter på påsen, och samlingsnamn som kan dölja den */
  var VAGT = "animalisk|djurprotein|animal(?:iskt)? protein|\\bkött\\b|\\bköttfärs|köttmjöl|köttprotein|\\bbuljong|\\bmeat|hydrolyserat (?:animal|protein|lever)|\\blever\\b|\\binälvor";
  var TAL = {
    "kyckling": [/kyckling|\bhöns|\bhöna|\btupp|fjäderfä|fjærkre|kylling|chicken|poultry|broiler|geflügel|huhn|hähnchen/, new RegExp("kalkon|\\banka\\b|ankkött|\\bgås|fågel|turkey|\\bduck\\b|" + VAGT)],
    "nöt": [/\bnöt(?:kött|kreatur|talg|lever|lung|hjärt|fett|protein|buljong|mage|våm|skinn|hud|ben|färs|njur|köttmjöl|)(?![a-zåäö]*ter)|\box(?:e|en|kött|filé|hud|svans|lever|märg)?(?![a-zåäöé])|\bkalv|biff|entrecote|entrecôte|högrev|\btalg|\bbeef|bovin|\bveal|\bokse|storfe|\brind/, new RegExp("gelatin|mjölk|vassle|\\bost\\b|ostpulver|kasein|\\bgrädde|yoghurt|kvarg|laktos|\\bmilk|\\bwhey|cheese|casein|" + VAGT)],
    "fisk": [/fisk|\blax|torsk|\bsej\b|sill\b|\bsill|strömming|makrill|ansjovis|öring|sardin|vitling|\bkolja|gädda|\babborre|\bgös\b|\btunga\b|bergtunga|flundra|rödspätta|\bspätta|\bsik\b|\blodda|röding|regnbåge|tilapia|pangasius|\bhoki\b|kummel|\bål\b|\blubb|havskatt|menhaden|\btrout|haddock|pollock|mackerel|anchov|sardine|\bfish|salmon|\btuna|herring|\blaks|\bcod\b/, /animalisk|djurprotein|omega.?3|marin|\bkrill|räk|skaldjur|musslor|\balgolja|meat and animal/],
    "spannmål": [/spannmål|\bvete|vete(?:mjöl|kli|gluten|stärkelse|)\b|bulgur|couscous|semolina|mannagryn|\bpasta|makaron|nudlar|\bbröd|ströbröd|skorp|kamut|triticale|\bteff\b|havregryn|havremjöl|müsli|(?:jasmin|basmati|full|brun|vit)ris\b|risflingor|riskak|\bkorn(?!blom)|(?:hel|full)korn|\bråg|\bhavre|\bmajs|\bris(?:gryn|mjöl|protein|kli|stärkelse|)\b|(?:bryggeri?|bruten|bryggar)ris\b|\bspelt|\bdinkel|\bhirs|\bdurra|sorghum|\bmalt|\bwheat|\bbarley|\boats?\b|\brye\b|\bcorn\b|\bmaize|\brice\b|\bcereal|\bhvede|\bhvete|\bbyg\b|\bbygg/, /\bstärkelse|\bmjöl\b|vegetabilisk|\bbageri|\bgluten|växtprotein/]
  };
  function delar(s) { return String(s || "").replace(/(\d),(?=\d)/g, "$1\uE000").replace(/\s+/g, " ").split(/([,;•·\n()[\]]|\.(?=\s|$)|:\s)/).map(function (d) { return d && d.replace(/\uE000/g, ","); }); }
  /* bara det som står efter "utan" eller "fri från" tas bort, så att "kyckling utan tillsatser" fortfarande är kyckling */
  function rensa(t) { return t.replace(/bovete(?:mjöl|kli|gryn)?|grapefru[ki]t/g, " ").replace(/(?:^|[\s(])(?:utan|fri(?:tt|a)? från|helt utan|free (?:from|of)|without|no|inga?|inget)\s+(?:(?!\bmen\b|\binnehåller\b|\bmed\b).)*/g, " ").replace(/[a-zåäöéæø]+[ -]?(?:fri(?:tt|a)?|free)(?![a-zåäö])/g, " "); }
  function utan(d) { return /fri(?:tt|a)?\s*$|\bfri(?:tt)? från|\butan\b|\bno\b|\bfree\b|\binga?\b/.test(d); }
  function innehall(s, c) {
    var ut = { d: [], fara: [], tal: [], dolt: [], obs: [], n: 0, forst: "" }, al = (c.allergy || []).filter(function (a) { return TAL[a]; }), sett = {};
    function lagg(l, o) { var k = l + o.t + (o.a || o.id || ""); if (!sett[k]) { sett[k] = 1; ut[l].push(o); } }
    delar(s).forEach(function (d) {
      if (!d) return; var t = d.toLowerCase().normalize("NFC"), ren = d.trim().replace(/\s*\d+([.,]\d+)?\s*%/, "").replace(/^[-–*\s]+|[-–*\s]+$/g, ""), k = "";
      if (!/[a-zåäöéæø]{2}|e[ -]?\d{3}/.test(t)) { ut.d.push([d, ""]); return; }
      if (!/^(innehåll|ingredienser|ingredients|sammansättning|composition|innehållsförteckning)\s*$/.test(t.trim())) { ut.n++; if (!ut.forst && !utan(t) && !/^\s*e[ -]?\d{3}/.test(t)) ut.forst = ren; }
      t = rensa(t); if (/[a-zåäöéæø]{2}|e[ -]?\d{3}/.test(t)) {
        FARA.concat(c.species === "katt" ? KATTFARA : []).forEach(function (f) { if (f[1].test(t)) { k = "a"; lagg("fara", { t: ren, id: f[0], x: f[2] }); } });
        al.forEach(function (a) { if (TAL[a][0].test(t)) { k = k || "t"; lagg("tal", { t: ren, a: a }); } });
        if (!k) al.forEach(function (a) { if (TAL[a][1].test(t)) { k = "d"; lagg("dolt", { t: ren, a: a }); } });
        if (!k) OBS.forEach(function (o) { if (o[0].test(t)) { k = "o"; lagg("obs", { t: ren, x: o[1] }); } });
      }
      ut.d.push([d, k]);
    });
    ut.niva = ut.fara.length ? "a" : ut.tal.length ? "n" : ut.dolt.length ? "l" : ut.n > 1 ? "j" : ""; return ut;
  }
  T.innehall = innehall; T.utanOrd = rensa;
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
  /* står sidan öppen länge försvinner timmarna som har varit, så att "just nu" alltid är nu */
  function farsk() {
    if (!pk.d) return; var g = Date.now() - 36e5, n = pk.d.filter(function (x) { return x.ts > g; }), bort = pk.d.length - n.length; if (!bort) return;
    pk.d = n.length > 6 ? n : null; pk.h = Math.max(0, pk.h - bort);
  }
  function iOrt(n) { return /^där du är$/i.test(n) ? "där du är" : "i " + n; }
  function harData() { farsk(); return !pk.egen && S.ort && pk.d && pk.ort === S.ort.n + S.ort.la; }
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
    return '<article class="pk-kort n' + d.n + (d.typ === "varm" ? " varm" : "") + '"><div class="pk-txt"><p class="pk-vad"><span class="pk-ic">' + ico(w) + "</span><b>" + gr(w.t) + "</b><span>" + (hd ? esc(ORD[w.k] || "") + " " + esc(iOrt(o.n)) + ", " + (pk.h ? (dag(w.ts) === dag(Date.now()) ? "i dag kl. " : "i morgon kl. ") + kl(w.ts) : "just nu") : pk.rort || pk.egen ? "Inställt av dig" : "Vanligt i " + T.D.MONTHS[new Date().getMonth()].toLowerCase() + ". Välj ort för dagens väder.") + "</span></p><h2>" + esc(rubrik(c, d)) + "</h2><p>" + varfor(c, d) + "</p>" +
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
    return (laddar ? '<div class="pk-kort pk-lad" role="status"><p>Hämtar vädret ' + esc(iOrt(S.ort.n)) + "…</p></div>" : (pk.fel && !pk.egen ? '<p class="pk-fel" role="status">Prognosen gick inte att hämta just nu. Ställ in vädret själv, så får du samma råd. <button type="button" class="linkbtn" data-act="pkIgen">Försök igen</button></p>' : "") + (visaEget ? eget() : "") + '<div id="pkSvar" aria-live="polite">' + svar(c) + "</div>" + timmar(c));
  }
  V.promenadkollen = function () {
    var c = T.cur(), n = esc(c.name), katt = c.species === "katt", p0 = pals(c);
    if (S.ort && !pk.egen && !harData()) { var l = sparat(S.ort); if (l) { pk.d = l; pk.ort = S.ort.n + S.ort.la; } }
    return '<div class="wrap pk"><header class="page-head"><span class="eyebrow">Promenadkollen</span><h1>' + (katt ? "Ska " + n + " ut i dag?" : "Behöver " + n + " täcke i dag?") + '</h1><p class="lead">Dagens väder möter Djurpasset. Du ser vad ' + n + " behöver, vad ni ska tänka på och när det är skönast att gå ut.</p></header>" +
      T.petRad({ act: "pkPet", cls: "lk-pets" }) +
      '<div class="pk-topp">' + plats() + '</div><div id="pkKropp">' + kropp(c) + "</div>" +
      '<div class="pk-pals"><p id="pkPl"><b>Stämmer ' + esc(T.gen(c.name)) + ' päls?</b> Vi utgår från rasen. Är ' + n + ' nyklippt eller har extra underull ändrar du här.</p><div class="seg" role="group" aria-labelledby="pkPl">' + PALS.map(function (x) { return '<button type="button" data-act="pkPals" data-v="' + x[0] + '" aria-pressed="' + (x[0] === p0) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      '<p class="note mk-k">Råden är vägledande. Du känner ' + n + ' bäst, och är du osäker frågar du veterinären. Väder: <a href="https://www.smhi.se/data" target="_blank" rel="noopener">SMHI</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>. Råd om kyla och värme från ' + KALLA.map(function (k) { return '<a href="' + k[1] + '" target="_blank" rel="noopener">' + k[0] + "</a>"; }).join(", ") + ".</p></div>";
  };
  AFTER.promenadkollen = function () { if (S.ort && !pk.egen && !harData() && !pk.fel) hamta(function () { if (T.view().name === "promenadkollen") rita(); }); visaVald(); };
  document.addEventListener("visibilitychange", function () { if (!document.hidden && T.view().name === "promenadkollen" && S.ort && !pk.egen) { if (!harData() || sparat(S.ort) === null) hamta(function () { if (T.view().name === "promenadkollen") rita(); }); else rita(); } });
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
  function kortrad(c) { if (!harData()) return null; var w = pk.d[0], d = dom(c, w); var h = rubrik(c, d).replace(/\.$/, ""); return { h: c.name + " i dag: " + h.charAt(0).toLowerCase() + h.slice(1), p: gr(w.t) + " och " + (ORD[w.k] || "").toLowerCase() + " " + iOrt(S.ort.n) + ".", n: d.n, w: w }; }
  function radHtml(c) { var r = kortrad(c), n = esc(c.name); return '<span class="pk-ki" aria-hidden="true">' + ico(r ? r.w : { k: 3, n: "", m: 0 }) + "</span><span><b>" + (r ? esc(r.h) : c.species === "katt" ? "Ska " + n + " ut i dag?" : "Behöver " + n + " täcke i dag?") + "</b><small>" + (r ? esc(r.p) + " Se hela dygnet i Promenadkollen." : "Promenadkollen väger vädret mot " + esc(T.gen(c.name)) + " päls, storlek och ålder.") + "</small></span>"; }
  T.promenadKort = function () { var c = T.cur(); setTimeout(function () { if (S.ort && !harData() && !pk.fel) hamta(function () { var k = $(".pk-kn"); if (k) { k.innerHTML = radHtml(T.cur()); var r = kortrad(T.cur()); if (r) k.classList.add("n" + r.n); } }); }, 0); var r = kortrad(c); return '<a class="mk-kn pk-kn' + (r ? " n" + r.n : "") + '" href="#promenadkollen">' + radHtml(c) + "</a>"; };
  /* till Nosa: råd för en temperatur som nämns i frågan */
  T.promenadSvar = function (t, c) { var d = dom(c, { t: t, v: 1, n: "", a: 0, k: 3, m: 0 }); return c.name + " vid " + gr(t) + ": " + rubrik(c, d) + " " + varfor(c, d).replace(/^Det är [^.]*\. ?/, "").replace(/&amp;/g, "&"); };
  T.promenad = { dom: dom, pals: pals, solTxt: solTxt, tolka: tolka, bast: bast, st: pk };
})();
/* ---------- Resekollen: räknar baklänges från avresan ----------
   Reglerna kontrollerades 2026-12-28 hos Jordbruksverket (föra ut hundar och katter, nya krav från den 22 april 2026, reseguiden),
   Tullverket, Mattilsynet och Nordiskt samarbete (Norge), Livsmedelsverket i Finland och GOV.UK. Ändras en regel: ändra LAND eller plan(). */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, ON = T.ON, V = T.V, D = T.D, KOLL = "28 december 2026";
  var JV = "https://jordbruksverket.se/djur/hundar-katter-och-smadjur/";
  /* m: hundar avmaskas mot dvärgbandmask, r: vissa raser är förbjudna, ut: utanför EU */
  var LAND = {
    no: { n: "Norge", m: 1, r: 1, l: ["Mattilsynet", "https://www.mattilsynet.no/dyr/kjaeledyr/reise-med-kjaeledyr"] }, dk: { n: "Danmark", r: 1 }, fi: { n: "Finland", m: 1, l: ["Livsmedelsverket i Finland", "https://www.ruokavirasto.fi/sv/teman/import-och-export/eu-lander-norge-och-schweiz/djur/hundar-katter-och-illrar/inforsel-av-hundar-katter-och-illrar-fran-eu-lander-till-finland/"] },
    de: { n: "Tyskland" }, es: { n: "Spanien" }, gb: { n: "Storbritannien", m: 1, l: ["GOV.UK", "https://www.gov.uk/bring-pet-to-great-britain"] },
    be: { n: "Belgien" }, bg: { n: "Bulgarien" }, cy: { n: "Cypern" }, ee: { n: "Estland" }, fr: { n: "Frankrike" }, gr: { n: "Grekland" }, ie: { n: "Irland", m: 1 }, it: { n: "Italien" }, hr: { n: "Kroatien" }, lv: { n: "Lettland" }, lt: { n: "Litauen" }, lu: { n: "Luxemburg" }, mt: { n: "Malta", m: 1 }, nl: { n: "Nederländerna" }, pl: { n: "Polen" }, pt: { n: "Portugal" }, ro: { n: "Rumänien" }, sk: { n: "Slovakien" }, si: { n: "Slovenien" }, cz: { n: "Tjeckien" }, hu: { n: "Ungern" }, at: { n: "Österrike" },
    ni: { n: "Nordirland", m: 1, l: ["DAERA i Nordirland", "https://www.daera-ni.gov.uk/articles/travelling-pets"] }, ch: { n: "Schweiz", ku: 1, l: ["Schweiz veterinärmyndighet BLV", "https://www.blv.admin.ch/en/travelling-with-dogs-cats-and-ferrets"] },
    is: { n: "Island", ut: 1, is: 1, l: ["Islands livsmedels- och veterinärmyndighet Mast", "https://www.mast.is/en/import-export/import-of-live-animals/frequently-asked-questions"] },
    ut: { n: "ett land utanför EU", ut: 1 }
  }, SNABB = ["no", "dk", "fi", "de", "es", "gb"], EX = {};
  var MAN = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"], DAG = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
  function resa(p) { if (p.ex) return EX[p.id] || (EX[p.id] = { done: {} }); if (!p.resa || typeof p.resa !== "object") p.resa = { done: {} }; if (!p.resa.done) p.resa.done = {}; return p.resa; }
  function spara(p) { if (!p.ex) T.om.persist(); }
  function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dgr(a, b) { return Math.round((b - a) / 864e5); }
  function dat(d, ar) { return d.getDate() + " " + MAN[d.getMonth()] + (ar || d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""); }
  function kdat(d) { return d.getDate() + " " + MAN[d.getMonth()].slice(0, 3) + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""); }
  function dagn(d) { return DAG[d.getDay()] + "en den " + dat(d); }
  function chip(p, r) { return r.chip || (String((T.om.care(p) || {}).chip || "").trim() ? "ja" : ""); }

  /* hela uträkningen: status 0 ni hinner, 1 tajt, 2 för tidigt, -1 datum saknas */
  function plan(p, r) {
    var L = LAND[r.land]; if (!L) return null; var t = T.om.today(), ut = T.om.parse(r.ut), hem = T.om.parse(r.hem), hund = p.species === "hund", n = p.name, nord = r.land === "no", gb = r.land === "gb", s = [], st = ut ? 0 : -1, tid = null, varfor = "", vs = r.vac || "nej", g = T.om.parse(r.g), v1 = T.om.parse(r.v1), fodd = T.om.parse(p.born), v12 = fodd && plus(fodd, 84), slut = hem && ut && hem >= ut ? hem : ut;
    function sen(d, x) { if (!tid || d > tid) { tid = d; varfor = x; } st = 2; }
    if (ut && ut < t) return { L: L, st: 3, s: [], ut: ut, hem: hem };
    var vd = null; /* sista dagen för rabiessprutan */
    if (L.is) {
      s.push({ k: "land", nu: 1, h: "Sök tillstånd att ta in " + n + " på Island", p: "Island har egna krav: tillstånd i förväg, vaccinationer, prover och minst 14 dygns karantän på en godkänd station. Ett EU-pass räcker inte. Räkna med flera månader.", l: L.l });
      if (ut && dgr(t, ut) < 120 && !r.done.land) sen(plus(t, 120), "Tillstånd, vaccinationer och prover till Island tar flera månader.");
    } else if (L.ut) {
      s.push({ k: "land", nu: 1, h: "Fråga landets veterinärmyndighet", p: "Varje land bestämmer sina egna regler. Be om dem skriftligt och fråga om de godtar Jordbruksverkets hälsointyg.", l: ["Myndigheter i andra länder", JV + "hundar/resor-och-handel-med-hundar-mellan-lander/fora-ut-hundar-fran-sverige/veterinarmyndigheter"] });
      s.push({ k: "titer", nu: 1, h: "Kolla vad som krävs för att komma hem", p: "För vissa länder måste ett blodprov visa skydd mot rabies. Är det inte klart före resan kan " + n + " få vänta i upp till fyra månader innan ni får åka hem.", l: ["Jordbruksverkets reseguide", JV + "reseguide-for-hundar-och-katter"] });
      if (ut && dgr(t, ut) < 120) st = 1;
    }
    if (!nord) {
      if (vs === "ok" && g && g < t) vs = "ut";
      /* en spruta som gavs innan chippet satt räknas inte */
      var ch0 = chip(p, r) === "nej", chD = T.om.parse(r.chipD); if (ch0 && (vs === "ok" || (vs === "ny" && !(r.done.chip && (!v1 || !chD || v1 >= chD))))) vs = "utanchip";
      if (vs === "ny" && v1 && v12 && v1 < v12) { vs = "ung"; }
      if (vs === "ok" && g) {
        if (slut && g < slut) s.push({ k: "rabies", d: tidig(ut && ut <= g ? plus(ut, -1) : g, t), h: "Fyll på rabiesvaccinet", p: "Det gäller till den " + dat(g) + " och räcker inte hela resan. Fyll på senast den dagen, så slipper ni vänta 21 dagar på nytt." });
        else s.push({ k: "rabies", auto: 1, h: "Rabiesvaccinet gäller", p: "Till och med den " + dat(g) + ". Det räcker hela resan." });
      } else if (vs === "ny" && v1) {
        var fr = plus(v1, 21); if (ut && ut < fr) sen(fr, "Efter rabiessprutan väntar ni 21 dagar.");
        if (v1 > t) s.push({ k: "rabies", d: v1, h: "Ta rabiessprutan", p: "Vaccinet gäller 21 dagar senare, från den " + dat(fr) + ". Får " + n + " två sprutor räknar du från den andra." });
        else s.push({ k: "rabies", auto: 1, h: "Rabiesvaccinet gäller från den " + dat(fr), p: "21 dagar efter sprutan. Fick " + n + " två sprutor räknar du från den andra." });
      } else {
        var forst = v12 && v12 > t ? v12 : t; if (ut) { vd = plus(ut, -21); if (vd < forst) { sen(plus(forst, 21), v12 && v12 > t ? n + " måste vara tolv veckor för att få rabiesvaccin, och sedan väntar ni 21 dagar." : "Efter rabiessprutan väntar ni 21 dagar."); vd = forst; } else if (dgr(t, vd) <= 7 && st < 1) st = 1; }
        s.push({ k: "rabies", d: vd, rel: "Minst 21 dagar före", h: "Vaccinera mot rabies", p: (vs === "ut" ? "Det gamla vaccinet har gått ut, så det räknas som en ny grundvaccination. " : vs === "ung" ? "Sprutan gavs före tolv veckors ålder och räknas inte. " : vs === "utanchip" ? "Sprutan gavs innan chippet satt och räknas därför inte. " : "") + "Vänta 21 dagar innan ni reser. En del vaccin ges i två sprutor, och då räknas dagarna från den andra. Boka därför i god tid." });
      }
    }
    if (chip(p, r) === "nej") s.unshift({ k: "chip", d: vd || (ut ? tidig(plus(ut, -14), t) : null), rel: nord ? "Före passet" : "Före rabiessprutan", h: "ID-märk med ett godkänt chip", p: (nord ? "" : "Chippet måste sitta innan rabiessprutan ges, annars räknas inte vaccinet. ") + "Ett chip som sätts i dag ska vara godkänt av Jordbruksverket för att " + n + " ska få ett pass.", l: ["Listan med godkända chip", JV + "nya-forflyttningskrav-for-hundar-katter-och-illrar"] });
    s.push({ k: "pass", d: vd || (ut ? tidig(plus(ut, -14), t) : null), rel: nord ? "I god tid" : "Samma besök", h: "Skaffa EU-pass", p: "Bara en veterinär kan skriva passet. " + (nord ? "" : "Ta det vid samma besök som vaccinet. ") + "Ditt namn, din adress och din underskrift måste stå i det. Har " + n + " redan ett EU-pass gäller det fortfarande." });
    if (hund && L.ku) s.push({ k: "ras", nu: 1, h: "Kolla reglerna om öron och svans", p: "Schweiz har särskilda regler för hundar med kuperade öron eller kort svans.", l: L.l });
    if (hund && L.r) s.push({ k: "ras", nu: 1, h: "Kolla att rasen är tillåten i " + L.n, p: L.n + " förbjuder vissa hundraser och blandningar av dem.", l: nord ? ["Förbjudna raser i Norge", "https://www.mattilsynet.no/dyr/kjaeledyr/hund/forbudte-hunder-og-hunderaser"] : null });
    if (hund && L.m) {
      var kv = ut ? dgr(t, ut) : 9, md = r.done.mask && T.om.parse(r.maskD), gl = md && ut && dgr(md, ut) > 5; if (gl) delete r.done.mask; if (ut && kv < 1 && !r.done.mask) sen(plus(t, 2), "Avmaskningen ska göras minst ett dygn innan ni är framme.");
      s.push({ k: "mask", d: ut ? tidig(plus(ut, -2), t) : null, rel: "1–5 dygn före", h: "Avmaska mot rävens dvärgbandmask", p: "En veterinär ger medlet och skriver in det i passet, tidigast 120 och senast 24 timmar innan ni är framme. " + (gl ? "Den förra behandlingen är för gammal för den här resan. " : "") + (ut && kv >= 2 ? "Två dygn före avresan ger marginal åt båda håll." : "") });
    }
    if (L.ut) s.push({ k: "intyg", d: ut ? tidig(plus(ut, -10), t) : null, rel: "Strax före", h: "Skaffa djurhälsointyg", p: "De flesta länder utanför EU vill ha ett intyg från en officiell veterinär utöver passet. Landet bestämmer hur gammalt det får vara, så boka tid när du vet." });
    s.push({ k: "ut", d: ut, rel: "Avresan", h: "Ni åker", p: nord ? "Ta med passet i original. Reser ni direkt från Sverige väljer ni grön fil i tullen." : gb ? "Res med ett godkänt bolag på en godkänd rutt, ta med passet i original och fyll i försäkran om att " + n + " inte ska säljas." : L.ut ? "Ta med pass och intyg i original. Rabiesvaccinet ska gälla tills ni är hemma, för en veterinär utanför EU får inte skriva i EU-passet." : "Ta med passet i original. Åker ni genom fler länder gäller deras regler också.", l: gb ? ["Godkända rutter", "https://www.gov.uk/bring-pet-to-great-britain/approved-routes"] : null });
    s.push({ k: "hem", d: hem && ut && hem >= ut ? hem : null, rel: "Hemresan", h: "Hem till Sverige", p: nord ? "Ni behöver inte anmäla " + n + " i tullen när chip och pass är i ordning." : gb || L.ut ? "Flyger ni direkt hem anmäler du " + n + " på Arlanda eller Landvetter. Reser ni via ett annat EU-land anmäler du först där och sedan till Tullverket." : "Anmäl " + n + " till Tullverket på webben innan ni passerar gränsen. Då väljer ni grön fil. Annars väljer ni röd fil och anmäler på plats.", l: nord ? null : ["Anmäl hund eller katt", "https://www.tullverket.se/privat/paresan/tamedparesan/resameddjurellervaxter/resamedhundellerkatt.4.7df61c5915510cfe9e7107ce.html"] });
    s.forEach(function (x, i) { x.i = i; x.klar = !!(x.auto || r.done[x.k]); });
    s.sort(function (a, b) { function v(x) { return x.auto || x.nu ? 0 : x.k === "ut" ? 1e14 : x.k === "hem" ? 2e14 : x.d ? +x.d : 1e13; } return v(a) - v(b) || a.i - b.i; });
    return { L: L, st: st, s: s, ut: ut, hem: hem && ut && hem >= ut ? hem : null, fel: hem && ut && hem < ut, tid: tid, varfor: varfor, klara: s.filter(function (x) { return x.klar; }).length, nasta: s.filter(function (x) { return !x.klar; })[0] };
  }
  function tidig(d, t) { return d < t ? t : d; }

  /* ---------- vyn ---------- */
  var TASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="4.600" cy="10.600" rx="2.200" ry="3"/><ellipse cx="9.200" cy="6" rx="2.300" ry="3.200"/><ellipse cx="14.800" cy="6" rx="2.300" ry="3.200"/><ellipse cx="19.400" cy="10.600" rx="2.200" ry="3"/><path d="M12 11c3.300 0 6 3.200 6 5.900 0 2-1.600 3-3.300 3-1.100 0-1.800-.5-2.700-.5s-1.600.5-2.700.5c-1.700 0-3.300-1-3.300-3C6 14.200 8.700 11 12 11z"/></svg>';
  function svar(p, r, x) {
    var n = p.name;
    if (!x) return "<h2>Vart går resan?</h2><p>Välj land och datum, så räknar Tufsa ut vad " + esc(n) + " behöver och när.</p>";
    if (x.st === 3) return "<h2>Den dagen har redan varit.</h2><p>Välj en ny avresedag.</p>";
    if (x.st === 2) return "<h2>Den " + dat(x.ut) + " blir för tidigt.</h2><p>" + esc(x.varfor) + " Tidigast den " + dat(x.tid) + " kan " + esc(n) + " resa.</p>" + '<button type="button" class="btn sun" data-act="rkFlytta" data-d="' + T.om.iso(x.tid) + '">Flytta resan till den ' + dat(x.tid) + "</button>";
    var kv = x.s.filter(function (y) { return !y.klar && y.k !== "ut" && y.k !== "hem"; })[0];
    if (!kv && x.ut) return "<h2>" + esc(n) + " är redo att resa.</h2><p>Allt före avresan är klart. " + (x.L.ut ? "Trevlig resa!" : "Trevlig resa till " + x.L.n + "!") + "</p>";
    if (x.st === -1) return "<h2>" + (x.L.ut ? "Börja i god tid." : "Det här krävs i " + x.L.n + ".") + "</h2><p>Välj avresedag, så får du ett datum för varje sak.</p>";
    var sn = x.s.filter(function (y) { return !y.klar && y.d && y.k !== "ut" && y.k !== "hem"; })[0];
    return "<h2>" + (x.L.ut ? (x.st === 1 ? "Börja i dag." : "Ni har tid på er.") : x.st === 1 ? "Ni hinner, men det är tajt." : "Ni hinner.") + "</h2><p>" + (x.L.ut && x.st === 1 ? "Det är mindre än fyra månader kvar, och så lång tid kan det ta om landet kräver blodprov. " : "") + (sn ? sn.h + " senast " + dagn(sn.d) + "." : "Nästa steg: " + kv.h.charAt(0).toLowerCase() + kv.h.slice(1) + ".") + "</p>";
  }
  function kort(p, r, x) {
    var tot = x ? x.s.length : 0, till = x ? (x.L.ut && !x.L.is ? "Utanför EU" : x.L.n) : "?", redo = x && tot && !x.s.some(function (y) { return !y.klar && y.k !== "ut" && y.k !== "hem"; }) && x.st < 2 && x.ut;
    return '<div class="rk-kort s' + (x ? x.st < 0 ? "n" : x.st : "n") + (redo ? " redo" : "") + '"><div class="rk-topp"><span class="rk-foto"><img src="' + esc(T.om.face(p)) + '" alt=""></span><div class="rk-namn"><small>Resekort</small><b>' + esc(p.name) + '</b></div><div class="rk-vag"><b>Sverige</b><i aria-hidden="true">' + (x && tot ? x.s.map(function (y) { return '<span class="' + (y.klar ? "pa" : "") + '">' + TASS + "</span>"; }).join("") : "") + "</i><b>" + esc(till) + "</b></div>" +
      '<dl><div><dt>Avresa</dt><dd>' + (x && x.ut ? kdat(x.ut) : "Välj dag") + "</dd></div><div><dt>Hem</dt><dd>" + (x && x.hem ? kdat(x.hem) : "Valfritt") + "</dd></div><div><dt>Klart</dt><dd>" + (tot ? x.klara + " av " + tot : "–") + "</dd></div></dl>" + (redo ? '<span class="rk-stamp" aria-hidden="true">Redo</span>' : "") + '</div><div class="rk-svar" role="status">' + svar(p, r, x) + (x && x.fel ? '<p class="note">Hemresan ligger före avresan, så den räknas inte.</p>' : "") + "</div></div>";
  }
  function lista(p, r, x) {
    if (!x || !x.s.length) return "";
    return '<ol class="rk-l">' + x.s.map(function (y) {
      var d = y.auto ? '<span class="rk-d"><b>' + TASS + "</b></span>" : y.nu ? '<span class="rk-d ord"><b>Nu</b></span>' : y.d ? '<span class="rk-d"><b>' + y.d.getDate() + "</b><small>" + MAN[y.d.getMonth()].slice(0, 3) + "</small></span>" : '<span class="rk-d ord"><b>' + esc(y.rel || "") + "</b></span>";
      return '<li class="' + (y.klar ? "klar" : "") + '">' + d + "<div><h3>" + esc(y.h) + "</h3><p>" + esc(y.p) + "</p>" + (y.l ? '<a href="' + y.l[1] + '" target="_blank" rel="noopener">' + esc(y.l[0]) + "</a>" : "") + "</div>" + (y.auto ? '<span class="rk-k auto">Klart</span>' : '<button type="button" class="rk-k" data-act="rkKlar" data-k="' + y.k + '" aria-pressed="' + y.klar + '" aria-label="' + esc(y.h) + ': klart">' + (y.klar ? "Klart" : "Bocka av") + "</button>") + "</li>";
    }).join("") + "</ol>" + (x.ut && x.st < 2 ? '<div class="acts"><button type="button" class="btn pri" data-act="rkKal">Lägg i min kalender</button><button type="button" class="btn ghost" data-act="rkDela">Dela listan</button></div>' : "") +
      (p.species === "katt" && x.L.m && !x.L.ut ? '<p class="note">Katter behöver inte avmaskas för att komma in i ' + x.L.n + ".</p>" : "");
  }
  function intro(p) {
    return '<div class="rk-tre"><div><b>21 dagar</b><p>går det från rabiessprutan tills ' + esc(p.name) + ' får resa.</p></div><div><b>1–5 dygn</b><p>före framkomst ska hundar avmaskas på väg till Norge, Finland, Irland, Malta och Storbritannien.</p></div><div><b>Ett godkänt chip</b><p>krävs för pass om märkningen gjordes den 22 april 2026 eller senare.</p></div></div>';
  }
  function falt(p, r) {
    var c = chip(p, r), vs = r.vac || "", i0 = T.om.iso(T.om.today());
    function ch(k, l, v) { return '<div class="chips">' + l.map(function (o) { return '<button type="button" class="chip" data-act="rkVal" data-k="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</div>"; }
    return '<div class="rk-f"><div role="group" aria-labelledby="rkF1"><h2 id="rkF1">Vart ska ni?</h2>' + ch("land", SNABB.map(function (k) { return [k, LAND[k].n]; }), r.land) + '<label class="f" for="rkLand"><span class="sr">Fler länder</span><select class="field" id="rkLand" data-ch="rkLand"><option value="">Fler länder</option>' + Object.keys(LAND).filter(function (k) { return SNABB.indexOf(k) < 0; }).map(function (k) { return '<option value="' + k + '"' + (r.land === k ? " selected" : "") + ">" + (k === "ut" ? "Utanför EU" : LAND[k].n) + "</option>"; }).join("") + "</select></label></div>" +
      '<div role="group" aria-labelledby="rkF2"><h2 id="rkF2">När?</h2><div class="row"><label class="f" for="rkUt">Avresa<input class="field" type="date" id="rkUt" data-ch="rkDat" data-k="ut" min="' + i0 + '" value="' + esc(r.ut || "") + '"></label><label class="f" for="rkHem">Hemresa<input class="field" type="date" id="rkHem" data-ch="rkDat" data-k="hem" min="' + esc(r.ut || i0) + '" value="' + esc(r.hem || "") + '"></label></div></div>' +
      (r.land === "no" ? '<div class="rk-no"><p>Åker ni direkt mellan Sverige och Norge behövs inget rabiesvaccin. Reser ni genom ett annat land behövs det.</p></div>' : '<div role="group" aria-labelledby="rkF3"><h2 id="rkF3">Har ' + esc(p.name) + " rabiesvaccin?</h2>" + ch("vac", [["nej", "Inte än"], ["ny", "Ja, nyss"], ["ok", "Ja, sedan tidigare"]], vs) + (vs === "ny" ? '<label class="f" for="rkV1">Dagen för sprutan<input class="field" type="date" id="rkV1" data-ch="rkDat" data-k="v1" value="' + esc(r.v1 || "") + '"></label>' : vs === "ok" ? '<label class="f" for="rkG">Gäller till och med, enligt passet<input class="field" type="date" id="rkG" data-ch="rkDat" data-k="g" value="' + esc(r.g || "") + '"></label>' : "") + "</div>") +
      '<div role="group" aria-labelledby="rkF4"><h2 id="rkF4">Är ' + esc(p.name) + " chipmärkt?</h2>" + ch("chip", [["ja", "Ja"], ["nej", "Nej"]], c) + "</div></div>";
  }
  function packa(p) {
    var kv = p.species === "katt" ? ["selar", "bricka", "skalar", "godis"] : ["koppel", "bricka", "skalar", "godis"], l = [];
    kv.forEach(function (c) { var q = D.P.filter(function (x) { return (c === "bricka" ? x.kind === "bricka" : x.cat === c) && T.inShop(x.id) && !x.gift && (x.a === "alla" || x.a === p.species) && !T.fit(x, p).no && l.indexOf(x) < 0; })[0]; if (q) l.push(q); });
    return l.length < 2 ? "" : '<section class="block tight"><div class="head"><div><h2>Bra att ha med på resan</h2></div></div><div class="grid">' + l.map(function (q) { return T.card(q); }).join("") + "</div></section>";
  }
  V.resekollen = function () {
    var p = T.cur(), r = resa(p), x = plan(p, r);
    return '<div class="wrap rk"><header class="page-head"><span class="eyebrow">Resekollen</span><h1>Ska ' + esc(p.name) + ' med utomlands?</h1><p class="lead">Välj land och datum. Tufsa räknar baklänges och visar vad ni behöver göra och när.</p></header>' +
      T.petRad({ act: "petSel", k: "v", ex: 1, cls: "lk-pets" }) +
      '<div class="rk-g"><div id="rkFalt">' + falt(p, r) + '</div><div id="rkKropp">' + kropp(p, r, x) + "</div></div>" + packa(p) +
      '<p class="note mk-k">Reglerna gäller husdjur som reser med sin ägare och kontrollerades den ' + KOLL + '. Länderna kan ändra dem, så läs myndighetens egen sida innan ni bokar. Källor: <a href="' + (p.species === "katt" ? JV + "katter/resor-och-handel-med-katter-mellan-lander/fora-ut-katter-fran-sverige" : JV + "hundar/resor-och-handel-med-hundar-mellan-lander/fora-ut-hundar-fran-sverige") + '" target="_blank" rel="noopener">Jordbruksverket</a>, <a href="https://www.tullverket.se/privat/paresan/tamedparesan/resameddjurellervaxter/resamedhundellerkatt.4.7df61c5915510cfe9e7107ce.html" target="_blank" rel="noopener">Tullverket</a>, <a href="https://www.norden.org/sv/info-norden/resa-med-hund-eller-katt-till-norge" target="_blank" rel="noopener">Nordiskt samarbete</a>, <a href="https://www.ruokavirasto.fi/sv/teman/import-och-export/eu-lander-norge-och-schweiz/djur/hundar-katter-och-illrar/" target="_blank" rel="noopener">Livsmedelsverket i Finland</a>, <a href="https://www.gov.uk/bring-pet-to-great-britain" target="_blank" rel="noopener">GOV.UK</a>.</p></div>';
  };
  function kropp(p, r, x) { return kort(p, r, x) + (x ? lista(p, r, x) + (x.L.l ? '<p class="note">Läs mer hos <a href="' + x.L.l[1] + '" target="_blank" rel="noopener">' + esc(x.L.l[0]) + "</a>.</p>" : "") : intro(p)); }
  /* bara det som ändras ritas om, så att markören står kvar */
  function rita(helt) {
    var p = T.cur(), r = resa(p), b = $("#rkKropp"), f = $("#rkFalt"), a = document.activeElement, sel = a && a.id ? "#" + a.id : a && a.dataset && a.dataset.act ? '[data-act="' + a.dataset.act + '"]' + (a.dataset.k ? '[data-k="' + a.dataset.k + '"]' : "") + (a.dataset.v ? '[data-v="' + a.dataset.v + '"]' : "") : ""; if (!b) return;
    b.innerHTML = kropp(p, r, plan(p, r)); if (helt && f) f.innerHTML = falt(p, r); var e = sel && $(sel); if (e && e !== document.activeElement) e.focus({ preventScroll: true });
  }
  function byt(k, v) { var p = T.cur(), r = resa(p); if (r[k] === v) return; if (k === "land") { delete r.done.mask; delete r.done.ras; delete r.done.land; delete r.done.titer; delete r.done.intyg; delete r.done.ut; delete r.done.hem; } if (k === "vac" || k === "v1" || k === "g") delete r.done.rabies; if (k === "chip") delete r.done.chip; if (k === "ut") { delete r.done.ut; delete r.done.hem; delete r.done.mask; } r[k] = v; spara(p); }
  ACT.rkVal = function (el) { byt(el.dataset.k, el.dataset.v); rita(true); };
  ON.rkLand = function (el) { byt("land", el.value || ""); rita(true); };
  ON.rkDat = function (el) { if (el.value && !T.om.parse(el.value)) return; byt(el.dataset.k, el.value || ""); if (el.dataset.k === "ut") { var h = $("#rkHem"); if (h) h.min = el.value || h.min; } rita(); };
  ACT.rkFlytta = function (el) { var r = resa(T.cur()), a = T.om.parse(r.ut), b = T.om.parse(r.hem), n = T.om.parse(el.dataset.d); if (a && b && b >= a) byt("hem", T.om.iso(plus(n, dgr(a, b)))); byt("ut", el.dataset.d); rita(true); var h = $(".rk-svar h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } T.toast("Resan är flyttad till den " + dat(n)); };
  ACT.rkKlar = function (el) { var p = T.cur(), r = resa(p), k = el.dataset.k, pa = !r.done[k], idag = T.om.iso(T.om.today()); if (pa) r.done[k] = 1; else delete r.done[k];
    /* det som bockas av får dagens datum, så att uträkningen stämmer även när ni öppnar listan nästa vecka */
    if (k === "rabies" && pa) { r.vac = "ny"; r.v1 = idag; delete r.done.rabies; } if (k === "chip") { if (pa) r.chipD = idag; else delete r.chipD; } if (k === "mask") { if (pa) r.maskD = idag; else delete r.maskD; }
    if (k === "mask" && pa && T.om.parse(r.ut) && dgr(T.om.today(), T.om.parse(r.ut)) > 5) { delete r.done.mask; delete r.maskD; T.toast("Behandlingen får vara högst fem dygn gammal när ni är framme. Bocka av när den är gjord närmare resan."); }
    spara(p); rita(k === "rabies"); if (k === "rabies" && pa) T.toast("Sprutan är inskriven med dagens datum. Ändra dagen ovanför om den togs tidigare."); if (pa) { var li = $('.rk-k[data-k="' + k + '"]'); if (li) li.closest("li").classList.add("ny"); } };
  ACT.rkKal = function () {
    var p = T.cur(), x = plan(p, resa(p)); if (!x || !x.ut) return;
    var l = x.s.filter(function (y) { return y.d && !y.auto && !(y.klar && y.k !== "ut" && y.k !== "hem"); }).map(function (y) { return { uid: p.id + "-resa-" + y.k, h: (y.k === "ut" ? p.name + " och du åker till " + x.L.n : y.k === "hem" ? "Hem till Sverige med " + p.name : y.h + " · " + p.name), p: y.p + (y.l ? " " + y.l[1] : ""), day: T.om.iso(y.d) }; });
    T.kalenderFler("tufsa-resa-" + p.name, p.name + " · resan", l, "Kalenderfilen är sparad med " + l.length + (l.length === 1 ? " dag." : " dagar.") + " Öppna den för att lägga in dem.");
  };
  ACT.rkDela = async function () {
    var p = T.cur(), x = plan(p, resa(p)); if (!x) return;
    var t = T.gen(p.name) + " resa till " + x.L.n + (x.ut ? ", " + dat(x.ut) + (x.hem ? " till " + dat(x.hem) : "") : "") + "\n\n" + x.s.map(function (y) { return (y.klar ? "✓ " : "– ") + (y.d ? dat(y.d) + ": " : y.nu ? "Nu: " : y.rel && !y.auto ? y.rel + ": " : "") + y.h; }).join("\n");
    if (navigator.share && matchMedia("(pointer:coarse)").matches) try { await navigator.share({ title: T.gen(p.name) + " resa", text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(t); T.toast("Listan är kopierad. Klistra in den var du vill."); } catch (e) { T.modal('<h2>Kopiera listan</h2><textarea class="field" rows="9" readonly>' + esc(t) + "</textarea>"); }
  };

  /* ---------- ingångar på andra sidor ---------- */
  T.resaPlan = function (p) { var r = p.ex ? EX[p.id] : p.resa; return r && r.land && r.ut ? plan(p, resa(p)) : null; };
  T.resaKort = function (bara) {
    var p = T.cur(), x = T.resaPlan(p), pa = x && x.st < 3; if (bara && !pa) return ""; var y = pa && x.s.filter(function (z) { return !z.klar && z.d; })[0];
    return '<a class="mk-kn rk-kn" href="#resekollen"><span class="rk-ki" aria-hidden="true">' + TASS + TASS + TASS + "</span><span><b>" + (pa ? esc(T.gen(p.name)) + " resa till " + x.L.n : "Ska " + esc(p.name) + " med utomlands?") + "</b><small>" + (pa ? (x.st === 2 ? "Den " + dat(x.ut) + " blir för tidigt. Se när ni kan åka." : y ? "Nästa: " + (y.k === "ut" ? "avresa" : y.k === "hem" ? "hemresa" : y.h.charAt(0).toLowerCase() + y.h.slice(1)) + " den " + dat(y.d) + "." : "Allt är avbockat.") : "Resekollen visar vad ni behöver göra och när: chip, vaccin, pass och tull.") + "</small></span></a>";
  };
  /* till Nosa: vad som gäller för ett land som nämns i frågan */
  var ORTER = [[/england|skottland|wales|london|edinburgh/, "gb"], [/belfast/, "ni"], [/holland|amsterdam/, "nl"], [/åland|mariehamn|helsingfors/, "fi"], [/köpenhamn|bornholm|jylland/, "dk"], [/oslo|bergen|trondheim/, "no"], [/mallorca|kanarie|gran canaria|teneriffa|lanzarote|barcelona/, "es"], [/kreta|rhodos|korfu|aten(?![a-zåäö])/, "gr"], [/dublin/, "ie"], [/reykjavik/, "is"], [/paris|korsika/, "fr"], [/sicilien|sardinien/, "it"], [/usa|kanada|thailand|turkiet|serbien|bosnien|montenegro|albanien|ukraina|ryssland|marocko|dubai|egypten|australien/, "ut"]];
  T.resaSvar = function (q, p) {
    var k = Object.keys(LAND).filter(function (i) { return i !== "ut" && q.indexOf(LAND[i].n.toLowerCase()) >= 0; }).sort(function (a, b) { return LAND[b].n.length - LAND[a].n.length; })[0];
    ORTER.forEach(function (o) { if (!k && o[0].test(q)) k = o[1]; }); if (!k) return "";
    if (LAND[k].is) return "Till Island krävs tillstånd i förväg, vaccinationer, prover och minst 14 dygns karantän. Ett EU-pass räcker inte. Räkna med flera månader, och kontrollera reglerna hos Mast på mast.is innan ni bokar.";
    if (LAND[k].ut) return "Länder utanför EU bestämmer sina egna regler, och för att komma hem kan ett blodprov mot rabies krävas. Börja minst fyra månader före. Öppna Resekollen och välj Utanför EU, så ser du vad som ska göras i vilken ordning."; var L = LAND[k], hund = p.species !== "katt", a = ["ID-märkning", "EU-pass"];
    if (k !== "no") a.splice(1, 0, "vaccin mot rabies minst 21 dagar före resan"); if (hund && L.m) a.push("avmaskning mot rävens dvärgbandmask 1–5 dygn före framkomst");
    return "Till " + L.n + " behöver " + (p.ex ? (hund ? "hunden" : "katten") : p.name) + " " + a.slice(0, -1).join(", ") + " och " + a[a.length - 1] + "." + (k === "no" ? " Rabiesvaccin behövs inte om ni åker direkt mellan Sverige och Norge." : "") + (hund && L.r ? " Vissa hundraser är förbjudna där." : "") + " Skriv in datumen i Resekollen, så får du veta vad som ska göras när. Kontrollera alltid reglerna hos landets myndighet innan ni bokar.";
  };
  T.resekollen = { plan: plan, LAND: LAND };
})();
