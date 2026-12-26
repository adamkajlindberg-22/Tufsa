/* Tufsa – ritade djur och produkter. Allt är SVG som byggs av parametrar,
   så samma hund kan bära vilken produkt som helst i vilken färg som helst. */
window.TA = (function () {
  "use strict";
  var uid = 0;
  function sh(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var t = a < 0 ? 0 : 255, p = Math.abs(a);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* Typmått per ras: vikt kg, bröst, hals, rygg i cm. Ungefärliga riktvärden. */
  var BREEDS = {
    blandras: { n: "Blandras", L: 1, H: 68, B: 40, R: 34, S: 30, ear: "flop", tail: "long", pat: "solid", coat: "#C9955A", w: 18, ch: 66, nk: 40, bk: 50 },
    labrador: { n: "Labrador retriever", L: 1.05, H: 72, B: 44, R: 36, S: 32, ear: "flop", tail: "long", pat: "solid", coat: "#E3C27A", w: 30, ch: 80, nk: 48, bk: 60 },
    golden: { n: "Golden retriever", L: 1.05, H: 72, B: 44, R: 36, S: 32, ear: "flop", tail: "plume", pat: "solid", coat: "#D9A54E", w: 32, ch: 82, nk: 50, bk: 62 },
    schafer: { n: "Schäfer", L: 1.1, H: 76, B: 42, R: 35, S: 38, ear: "point", tail: "plume", pat: "saddle", coat: "#C58B4A", coat2: "#2B2622", w: 34, ch: 84, nk: 50, bk: 65 },
    border: { n: "Border collie", L: 1, H: 66, B: 38, R: 33, S: 32, ear: "fold", tail: "plume", pat: "bib", coat: "#2A2A2E", coat2: "#F4F1EA", w: 18, ch: 68, nk: 42, bk: 52 },
    cocker: { n: "Cocker spaniel", L: 0.95, H: 54, B: 38, R: 33, S: 28, ear: "flop", tail: "stub", pat: "solid", coat: "#B5713A", w: 13, ch: 56, nk: 36, bk: 40 },
    pudel: { n: "Pudel (mellan)", L: 0.9, H: 64, B: 34, R: 31, S: 30, ear: "flop", tail: "stub", pat: "curly", coat: "#EDE6DA", w: 10, ch: 55, nk: 34, bk: 42 },
    fransk: { n: "Fransk bulldogg", L: 0.8, H: 42, B: 40, R: 36, S: 10, ear: "bat", tail: "stub", pat: "solid", coat: "#D8C3A5", w: 11, ch: 58, nk: 38, bk: 34 },
    jack: { n: "Jack russell", L: 0.85, H: 46, B: 32, R: 29, S: 26, ear: "fold", tail: "stub", pat: "spot", coat: "#F4F1EA", coat2: "#B5713A", w: 7, ch: 46, nk: 30, bk: 32 },
    tax: { n: "Tax", L: 1.25, H: 30, B: 32, R: 30, S: 36, ear: "flop", tail: "long", pat: "solid", coat: "#8A4B2A", w: 9, ch: 45, nk: 32, bk: 38 },
    chihuahua: { n: "Chihuahua", L: 0.7, H: 36, B: 26, R: 27, S: 14, ear: "bat", tail: "curl", pat: "solid", coat: "#D7A86E", w: 2.5, ch: 34, nk: 24, bk: 24 }
  };
  var CATS = {
    huskatt: { n: "Huskatt", coat: "#C9814A", pat: "tabby", w: 4.5, ch: 36, nk: 22, bk: 40 },
    skogkatt: { n: "Norsk skogkatt", coat: "#9A8F84", pat: "tabby", fluff: 1, w: 6, ch: 42, nk: 25, bk: 46 },
    mainecoon: { n: "Maine coon", coat: "#7A5A42", pat: "tabby", fluff: 1, w: 7, ch: 44, nk: 26, bk: 50 },
    ragdoll: { n: "Ragdoll", coat: "#EFE7DA", pat: "points", fluff: 1, w: 5.5, ch: 40, nk: 24, bk: 44 },
    siames: { n: "Siames", coat: "#EADFCB", pat: "points", w: 4, ch: 33, nk: 20, bk: 38 },
    brittisk: { n: "Brittisk korthår", coat: "#8D949B", pat: "solid", w: 5.5, ch: 40, nk: 24, bk: 40 },
    svartvit: { n: "Huskatt, svartvit", coat: "#26262A", coat2: "#F4F1EA", pat: "tux", w: 4.5, ch: 36, nk: 22, bk: 40 }
  };
  var HUNDAR = [
    "blandliten|Blandras, liten|terS|||solid|#C9A27A||7|n|liten blandras",
    "blandstor|Blandras, stor|ret||plume|solid|#8E6B4A||32|n|stor blandras",
    "affen|Affenpinscher|toy|fold|stub|solid|#2E2B2A||4|n|",
    "airedale|Airedaleterrier|terL|fold|stub|saddle|#B98146|#2B2622|25|n|airedale",
    "malamute|Alaskan malamute|spz||curl|bib|#5F6266|#F4F1EA|38|n|malamute",
    "husky|Siberian husky|spz||curl|bib|#6E747B|#F4F1EA|23|n|husky",
    "amstaff|American staffordshire terrier|bulL|fold|long|solid|#8A7E76||28|m|amstaff",
    "bully|American bully|bulL|fold|long|solid|#9AA0A6||35|m|bully,xl bully",
    "basenji|Basenji|sigS|point|curl|bib|#B9682F|#F4F1EA|10|n|",
    "basset|Basset hound|low|flop|long|spot|#F4F1EA|#8A4B2A|28|k|basset",
    "beagle|Beagle|bea|flop|long|spot|#F4F1EA|#A9622F|13|n|",
    "bearded|Bearded collie|shp|flop|plume|bib|#7E8388|#F4F1EA|23|n|bearded",
    "beauceron|Beauceron|shp|fold|long|saddle|#A9622F|#1F1E1E|40|n|",
    "bedling|Bedlingtonterrier|terM|flop|long|curly|#D9DEE2||9|v|bedlington",
    "groen|Belgisk vallhund, groenendael|shp||plume|solid|#1F1E1E||28|n|groenendael",
    "malinois|Belgisk vallhund, malinois|shp||long|saddle|#B98146|#4A3626|28|n|malinois,malle",
    "tervueren|Belgisk vallhund, tervueren|shp||plume|saddle|#A9622F|#2B2622|28|n|tervueren",
    "berner|Berner sennenhund|gnt|flop|plume|bib|#1F1E1E|#F4F1EA|45|n|berner,bernern",
    "bichon|Bichon frisé|toyL|flop|curl|curly|#F8F5EE||6|n|bichon",
    "havanais|Bichon havanais|toyL|flop|plume|solid|#D9B98C||5|n|havanais,havanese",
    "blodhund|Blodhund|gnt|flop|long|saddle|#8A4B2A|#4A2C1C|45|n|",
    "bostont|Bostonterrier|bul|bat|stub|bib|#1F1E1E|#F4F1EA|9|m|boston terrier,boston",
    "boxer|Boxer|box|flop|stub|bib|#B9682F|#F4F1EA|30|n|",
    "briard|Briard|shp|flop|plume|solid|#B08A5C||32|n|",
    "bretagne|Breton|bea|flop|stub|spot|#F4F1EA|#B9682F|16|n|breton spaniel",
    "bullt|Bullterrier|bulL|point|long|solid|#F4F1EA||28|m|bull terrier",
    "bullmastiff|Bullmastiff|gnt|flop|long|solid|#B98146||55|m|",
    "cairn|Cairnterrier|terS|point|stub|solid|#B7935F||7|n|cairn terrier,cairn",
    "cane|Cane corso|gnt|fold|long|solid|#3A3B3E||45|m|corso",
    "cavalier|Cavalier king charles spaniel|cav|flop|plume|spot|#F4F1EA|#A9552B|7|n|cavalier,king charles",
    "collie|Collie, långhårig|shp|fold|plume|bib|#B9793F|#F4F1EA|24|n|lassie,rough collie",
    "kcollie|Collie, korthårig|shp|fold|long|bib|#8B9298|#F4F1EA|24|n|smooth collie",
    "corgi|Welsh corgi pembroke|low|point|stub|bib|#CC8A45|#F4F1EA|12|n|corgi,pembroke",
    "cardigan|Welsh corgi cardigan|low|point|plume|bib|#8B9298|#F4F1EA|15|n|cardigan",
    "cotonde|Coton de tuléar|toyL|flop|plume|solid|#F8F5EE||5|n|coton",
    "dalmatin|Dalmatiner|ret|flop|long|prick|#F6F3EC|#26262A|27|n|dalmatin",
    "dandie|Dandie dinmont terrier|low|flop|long|solid|#C9A27A||10|k|dandie",
    "drever|Drever|low|flop|long|bib|#A9622F|#F4F1EA|15|n|",
    "dvschnauzer|Dvärgschnauzer|terS|fold|stub|solid|#7E8388||7|n|miniature schnauzer",
    "schnauzer|Schnauzer, mellan|terM|fold|stub|solid|#6E747B||17|n|mellanschnauzer,schnauzer",
    "rschnauzer|Riesenschnauzer|terL|fold|stub|solid|#1F1E1E||40|n|riesen",
    "dvpinscher|Dvärgpinscher|toy|point|stub|solid|#8A4B2A||5|n|pinscher",
    "dvpudel|Pudel, dvärg|toyL|flop|stub|curly|#B5713A||6|n|dvärgpudel",
    "toypudel|Pudel, toy|toy|flop|stub|curly|#D9A56E||3|n|toypudel",
    "spudel|Pudel, stor|ret|flop|stub|curly|#2E2B2A||25|n|storpudel,kungspudel",
    "dvtax|Tax, dvärg|lowS|flop|long|solid|#8A4B2A||4.5|k|dvärgtax,kanintax",
    "dobermann|Dobermann|box|point|stub|saddle|#8A4B2A|#1F1E1E|38|n|doberman",
    "engbull|Engelsk bulldogg|bul|fold|stub|bib|#C99A62|#F4F1EA|24|m|english bulldog,bulldogg",
    "engcocker|Engelsk springer spaniel|cav2|flop|stub|spot|#F4F1EA|#6B3A22|21|n|springer,springer spaniel",
    "esetter|Engelsk setter|ret|flop|plume|spot|#F4F1EA|#5A5E63|28|n|setter",
    "eurasier|Eurasier|spz||curl|solid|#B9793F||25|n|",
    "fintax|Finsk spets|spzM||curl|solid|#C4702F||12|n|",
    "lapphund|Finsk lapphund|spz||curl|bib|#2B2622|#C9A27A|20|n|",
    "flat|Flatcoated retriever|ret|flop|plume|solid|#1F1E1E||32|n|flat,flattar,flatte",
    "fox|Foxterrier|terM|fold|stub|spot|#F4F1EA|#7A4A2C|8|n|",
    "galgo|Galgo español|sig|fold|long|solid|#B08A5C||26|v|galgo",
    "goldendoodle|Goldendoodle|ret|flop|plume|curly|#DDBB86||28|n|doodle",
    "labradoodle|Labradoodle|ret|flop|plume|curly|#B98A5A||27|n|",
    "cockapoo|Cockapoo|cav|flop|plume|curly|#C99A62||10|n|cocker pudel",
    "cavapoo|Cavapoo|toyL|flop|plume|curly|#C27B45||6.5|n|cavoodle",
    "maltipoo|Maltipoo|toy|flop|plume|curly|#F1E3CB||4|n|",
    "pomsky|Pomsky|spzM||curl|bib|#8B9298|#F4F1EA|10|n|",
    "gordon|Gordonsetter|ret|flop|plume|saddle|#A9552B|#1F1E1E|30|n|",
    "gdanois|Grand danois|gntH|flop|long|solid|#8D949B||62|n|great dane,danois",
    "greyhound|Greyhound|sig|fold|long|solid|#5F6266||31|v|",
    "hovawart|Hovawart|ret|flop|plume|saddle|#C9A27A|#1F1E1E|36|n|",
    "hamilton|Hamiltonstövare|ret|flop|long|saddle|#B9682F|#1F1E1E|25|n|stövare",
    "isetter|Irländsk röd setter|ret|flop|plume|solid|#8F3E1D||30|n|irländsk setter",
    "iwolf|Irländsk varghund|gntH|fold|long|solid|#8B8A84||60|v|varghund",
    "wheaten|Irish softcoated wheaten terrier|terL|fold|stub|curly|#D9B277||17|n|wheaten",
    "ital|Italiensk vinthund|sigS|fold|long|solid|#9AA0A6||4.5|v|italian greyhound,vinthund",
    "jspets|Jämthund|spz||curl|solid|#8B9298||30|n|",
    "kelpie|Australian kelpie|shpM||long|solid|#8F4A24||16|n|kelpie",
    "aussie|Australian shepherd|shpM|fold|stub|spot|#8B9298|#2B2622|24|n|aussie",
    "cattle|Australian cattledog|shpM||long|solid|#7C8894||19|n|cattledog",
    "kerry|Kerry blue terrier|terL|fold|stub|curly|#5F6A75||17|n|",
    "kleinert|Kleiner münsterländer|ret|flop|plume|spot|#F4F1EA|#5A3320|24|n|münsterländer",
    "lagotto|Lagotto romagnolo|cav2|flop|long|curly|#A9794A||14|n|lagotto",
    "lhasa|Lhasa apso|toyL|flop|curl|solid|#D9B98C||7|n|lhasa",
    "leonberger|Leonberger|gnt|flop|plume|solid|#B9793F||58|n|leonberg",
    "malteser|Malteser|toy|flop|plume|solid|#FBF8F2||3.5|n|maltese",
    "mops|Mops|bul|fold|curl|solid|#DCC29A||8|m|pug",
    "newf|Newfoundlandshund|gnt|flop|plume|solid|#1F1E1E||60|m|newfoundland,newfis",
    "nbuhund|Norsk buhund|spz||curl|solid|#DDBB86||15|n|buhund",
    "nlund|Norsk älghund, grå|spz||curl|solid|#8B9298||22|n|gråhund,älghund",
    "norfolk|Norfolkterrier|terS|fold|stub|solid|#B9682F||5.5|n|norfolk,norwich",
    "nova|Nova scotia duck tolling retriever|ret|flop|plume|bib|#B9552B|#F4F1EA|20|n|tollare,toller",
    "papillon|Papillon|toy|point|plume|spot|#F8F5EE|#8A4B2A|4|n|phalène",
    "parson|Parson russell terrier|terM|fold|stub|spot|#F4F1EA|#B5713A|7.5|n|parson",
    "peking|Pekingese|toyL|flop|curl|solid|#C99A62||5|m|pekingeser",
    "perro|Perro de agua español|cav2|flop|stub|curly|#2E2B2A||18|n|spansk vattenhund,perro",
    "pwd|Portugisisk vattenhund|ret|flop|curl|curly|#26262A||21|n|",
    "pointer|Pointer|ret|flop|long|spot|#F4F1EA|#8A4B2A|27|n|",
    "pom|Pomeranian|toy|point|curl|solid|#D98A45||2.5|n|pom",
    "rhode|Rhodesian ridgeback|ret|flop|long|solid|#B9793F||38|n|ridgeback",
    "rottis|Rottweiler|gnt|flop|stub|saddle|#8A4B2A|#1F1E1E|48|m|rottis",
    "saluki|Saluki|sig|flop|plume|solid|#E3CDA4||22|v|",
    "samojed|Samojed|spz||curl|solid|#F8F5EE||22|n|",
    "bernhard|Sankt bernhardshund|gnt|flop|plume|spot|#F6F3EC|#A9552B|70|m|sankt bernhard,bernhardiner",
    "schipperke|Schipperke|spzS||curl|solid|#1F1E1E||6|n|",
    "scott|Skotsk terrier|low|point|stub|solid|#26262A||9.5|n|skotte,scottish terrier",
    "sheltie|Shetland sheepdog|spzM|fold|plume|bib|#B9793F|#F4F1EA|9|n|sheltie",
    "shiba|Shiba|spzM||curl|bib|#CC8246|#F8F5EE|9.5|n|shiba inu",
    "akita|Akita|spz||curl|bib|#B9682F|#F8F5EE|38|n|akita inu",
    "shihtzu|Shih tzu|toyL|flop|curl|bib|#C9A27A|#F8F5EE|6|n|shih-tzu",
    "staffe|Staffordshire bullterrier|bulL|fold|long|solid|#3E4147||15|m|staffe,staffordshire",
    "strav|Strävhårig vorsteh|ret|flop|stub|solid|#6B5646||30|n|",
    "vorsteh|Vorsteh, korthårig|ret|flop|stub|solid|#5A3320||28|n|vorsteh",
    "svlapp|Svensk lapphund|spz||curl|solid|#26221F||19|n|lapphund",
    "gardshund|Dansk-svensk gårdshund|terS|fold|long|spot|#F6F3EC|#A9622F|8.5|n|gårdshund,råtthund",
    "vallhund|Västgötaspets|low|point|stub|solid|#8B8A78||13|n|västgöte",
    "vita|Vit herdehund|shp||plume|solid|#F8F5EE||33|n|vit schäfer",
    "vizsla|Ungersk vizsla|ret|flop|long|solid|#B9632F||25|n|vizsla,viszla",
    "weimar|Weimaraner|ret|flop|long|solid|#A39A92||33|n|",
    "west|West highland white terrier|terS|point|stub|solid|#FBF8F2||8|n|westie",
    "whippet|Whippet|sigM|fold|long|bib|#A6A29C|#F4F1EA|13|v|",
    "york|Yorkshireterrier|toy|point|stub|solid|#A9794A||3|n|yorkie,yorkshire terrier",
    "kines|Kinesisk nakenhund|toy|point|plume|solid|#B79A8A||5|v|nakenhund",
    "griffon|Griffon bruxellois|toy|fold|stub|solid|#A9552B||4.5|n|griffon",
    "tibets|Tibetansk spaniel|toyL|flop|plume|solid|#CC9A5C||5.5|n|tibbe",
    "tibett|Tibetansk terrier|cav2|flop|curl|solid|#E3D9C5||10.5|n|",
    "korthleon|Kooikerhondje|cav|flop|plume|spot|#F6F3EC|#C4702F|11|n|kooiker",
    "grandbas|Petit basset griffon vendéen|low|flop|long|spot|#F4F1EA|#C99A62|16|n|pbgv",
    "finstov|Finsk stövare|ret|flop|long|saddle|#B9682F|#1F1E1E|23|n|",
    "smalst|Smålandsstövare|bea|flop|stub|saddle|#A9622F|#1F1E1E|17|n|",
    "norrbotten|Norrbottenspets|spzM||curl|spot|#F6F3EC|#C4702F|12|n|",
    "karelsk|Karelsk björnhund|spz||curl|bib|#1F1E1E|#F4F1EA|23|n|björnhund"
  ];
  var KATTER = [
    "abess|Abessinier|#B9793F||solid|0|4|",
    "bengal|Bengal|#C99A5A||tabby|0|5|bengalkatt",
    "birma|Birma|#F1E8DA||points|1|5|helig birma",
    "burma|Burma|#7A5240||solid|0|4.5|",
    "rex|Cornish rex|#D9CFC3||solid|0|3.5|",
    "devon|Devon rex|#C9B8A8||solid|0|3.5|",
    "exotic|Exotic|#D9A56E||solid|0|4.8|exotisk korthår",
    "europe|Europé|#8B8A84||tabby|0|5|",
    "perser|Perser|#EFE7DA||solid|1|5|perserkatt",
    "sibirisk|Sibirisk katt|#8E7B66||tabby|1|6|neva masquerade,sibirier",
    "ryskbla|Russian blue|#7F8A94||solid|0|4.5|rysk blå",
    "sphynx|Sphynx|#E3BFA9||solid|0|4.5|nakenkatt,sfinx",
    "orient|Orientaliskt korthår|#3A3230||solid|0|4|oriental,orientaler",
    "ocicat|Ocicat|#B7935F||tabby|0|5|",
    "scottish|Scottish fold|#9AA0A6||solid|0|4.5|",
    "somali|Somali|#B9682F||solid|1|4|",
    "turkisk|Turkisk angora|#FBF8F2||solid|1|4|angora",
    "turkvan|Turkisk van|#F8F5EE||solid|1|5.5|",
    "balines|Balines|#EADFCB||points|1|4|",
    "langhar|Huskatt, långhårig|#A9764A||tabby|1|4.8|långhårig katt,bondkatt",
    "svart|Huskatt, svart|#26262A||solid|0|4.5|svart katt",
    "gra|Huskatt, grå|#8B8A84||tabby|0|4.5|grå katt",
    "kattblandstor|Skogkattsblandning|#7A6652||tabby|1|5.5|skogkattsmix"
  ];
  /* Fler raser, kompakt: nyckel|namn|kroppstyp|öron|svans|mönster|päls|päls 2|vikt|byggnad|andra namn.
     Vikten är ett ungefärligt riktvärde för en vuxen hund. Måtten räknas fram ur vikt och byggnad. */
  var KROPP = { ret: [1.05, 72, 42, 35, 34, "flop"], shp: [1.08, 72, 42, 34, 37, "point"], shpM: [1, 64, 38, 33, 33, "point"], spz: [0.95, 66, 42, 35, 30, "point"], spzM: [0.86, 52, 36, 32, 25, "point"], spzS: [0.8, 46, 33, 30, 22, "point"],
    sig: [1.04, 80, 33, 29, 40, "fold"], sigM: [0.96, 68, 30, 28, 36, "fold"], sigS: [0.84, 56, 27, 26, 30, "fold"], gnt: [1.12, 76, 50, 41, 30, "flop"], gntH: [1.1, 86, 45, 38, 36, "flop"], box: [1, 76, 42, 36, 24, "flop"], bul: [0.84, 42, 42, 37, 10, "bat"], bulL: [0.95, 56, 43, 38, 20, "fold"],
    terS: [0.82, 42, 32, 30, 24, "fold"], terM: [0.88, 56, 34, 31, 30, "fold"], terL: [0.98, 68, 39, 34, 32, "fold"], toy: [0.72, 36, 27, 28, 14, "bat"], toyL: [0.82, 38, 32, 31, 14, "flop"], cav: [0.88, 46, 34, 32, 20, "flop"], cav2: [0.95, 58, 38, 33, 28, "flop"], bea: [0.98, 56, 38, 33, 30, "flop"], low: [1.2, 32, 35, 32, 30, "flop"], lowS: [1.14, 26, 28, 28, 32, "flop"] };
  var BYGGE = { n: [25.5, 15.2, 19.3], v: [25, 13.4, 21], m: [26.8, 17.4, 17], k: [22.5, 15.2, 18.6], katt: [21.8, 13.4, 24.4] };
  function matt(b, t) { var r = Math.pow(b.w, 1 / 3), f = BYGGE[t] || BYGGE.n; b.ch = Math.round(r * f[0]); b.nk = Math.round(r * f[1]); b.bk = Math.round(r * f[2]); return b; }
  (function () {
    var H = HUNDAR, K = KATTER;
    H.forEach(function (l) { var x = l.split("|"), k = KROPP[x[2]], b = { n: x[1], L: k[0], H: k[1], B: k[2], R: k[3], S: k[4], ear: x[3] || k[5], tail: x[4] || "long", pat: x[5], coat: x[6], w: +x[8], a: x[10] ? x[10].split(",") : [] }; if (x[7]) b.coat2 = x[7]; BREEDS[x[0]] = matt(b, x[9]); });
    K.forEach(function (l) { var x = l.split("|"), b = { n: x[1], coat: x[2], pat: x[4], w: +x[6], a: x[7] ? x[7].split(",") : [] }; if (x[3]) b.coat2 = x[3]; if (+x[5]) b.fluff = 1; CATS[x[0]] = matt(b, "katt"); });
    var smek = { blandras: ["blandras", "blandning", "mix"], labrador: ["labrador", "labbe", "lab"], golden: ["golden"], schafer: ["schäferhund", "tysk schäfer"], border: ["border", "bordercollie"], cocker: ["cocker"], pudel: ["pudel", "mellanpudel"], fransk: ["fransk", "fralla", "french bulldog", "fransos"], jack: ["jack russell terrier", "russell"], tax: ["dachshund"], chihuahua: ["chihu"] };
    Object.keys(smek).forEach(function (k) { BREEDS[k].a = smek[k]; });
    var s2 = { huskatt: ["bondkatt", "vanlig katt", "blandras", "röd katt"], skogkatt: ["skogkatt", "norsk skogskatt", "skogskatt"], mainecoon: ["coon", "mainecoon"], siames: ["siameskatt"], brittisk: ["brittisk", "british shorthair"], ragdoll: [], svartvit: ["svartvit katt"] };
    Object.keys(s2).forEach(function (k) { CATS[k].a = s2[k]; });
  })();
  function lista(sp) { return sp === "katt" ? CATS : BREEDS; }
  /* rasen, eller en blandras om nyckeln är okänd */
  function ras(sp, k) { return lista(sp)[k] || (sp === "katt" ? CATS.huskatt : BREEDS.blandras); }
  function platt(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  var BLAND = { hund: ["blandras", "blandliten", "blandstor"], katt: ["huskatt", "svartvit", "svart", "gra", "langhar"] };
  /* sök i rasregistret: början av ett ord går före träffar mitt i. Utan sökord: blandningar först, sedan bokstavsordning. */
  function sokRas(sp, q) {
    var l = lista(sp), f = platt(q), b = BLAND[sp === "katt" ? "katt" : "hund"];
    var namn = function (x, y) { return l[x].n.localeCompare(l[y].n, "sv"); };
    if (!f) return b.concat(Object.keys(l).filter(function (k) { return b.indexOf(k) < 0; }).sort(namn));
    return Object.keys(l).map(function (k) {
      var n = platt(l[k].n), s = 0; [n].concat((l[k].a || []).map(platt)).forEach(function (t, i) { var v = t === f ? 5 : t.indexOf(f) === 0 ? 4 : (" " + t).indexOf(" " + f) >= 0 ? 3 : f.length > 2 && t.indexOf(f) >= 0 ? 1 : 0; if (v) s = Math.max(s, v - (i ? 0.5 : 0)); });
      return [k, s];
    }).filter(function (x) { return x[1]; }).sort(function (x, y) { return y[1] - x[1] || namn(x[0], y[0]); }).map(function (x) { return x[0]; });
  }
  /* hittar en ras i löpande text ("vilken sele till min whippet?"). Det längsta namnet vinner. */
  function rasIText(t) {
    var f = " " + platt(t) + " ", hit = null, len = 0, stop = { mix: 1, blandras: 1, blandning: 1, "vanlig katt": 1, lab: 0, border: 0, boston: 0 };
    [["hund", BREEDS], ["katt", CATS]].forEach(function (g) { Object.keys(g[1]).forEach(function (k) {
      if (BLAND[g[0]].indexOf(k) >= 0) return;
      [g[1][k].n].concat(g[1][k].a || []).forEach(function (w) { w = platt(w); if (stop[w] || w.length < 3 || w.length <= len) return; if (new RegExp(" " + w + "(en|n|s|ens|ar|er|arna|valp|valpen|hund|hunden|katt|katten|tik|hane)? ").test(f)) { hit = { sp: g[0], k: k, b: g[1][k] }; len = w.length; } });
    }); });
    return hit;
  }
  var COATS = [["Gul", "#E3C27A"], ["Gyllene", "#D9A54E"], ["Röd", "#C9814A"], ["Brun", "#8A4B2A"], ["Svart", "#2A2A2E"], ["Grå", "#8D949B"], ["Vit", "#F4F1EA"], ["Creme", "#EADFCB"]];

  function wrap(inner, o) {
    o = o || {};
    if (o.inner) return inner;
    var bg = o.bg ? '<rect width="400" height="320" fill="' + o.bg + '"/>' : "";
    var sha = o.noShadow ? "" : '<ellipse cx="200" cy="284" rx="' + (o.shw || 130) + '" ry="9" fill="#000" opacity=".1"/>';
    return '<svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" ' + (o.label ? 'role="img" aria-label="' + esc(o.label) + '"' : 'aria-hidden="true"') + ' preserveAspectRatio="xMidYMid meet">' + bg + (o.under || "") + sha + inner + (o.over || "") + "</svg>";
  }

  /* ---------- HUND ---------- */
  function dog(p, o) {
    p = p || {}; o = o || {};
    var b = BREEDS[p.breed] || BREEDS.blandras;
    var coat = p.coat || b.coat, c2 = p.coat2 || b.coat2 || sh(coat, 0.55), dk = sh(coat, -0.16), lt = sh(coat, 0.14);
    var G = 280, rx = 85 * b.L, cx = 182 - (b.L - 1) * 34, B = b.B, H = b.H, bb = G - H + 8, cy = bb - B, top = cy - B;
    var fx = cx + rx - 30, hx = cx - rx + 28, R = b.R, S = b.S;
    var hcx = cx + rx + 16, hcy = top - 18 - (H > 60 ? 8 : 0);
    var nx0 = fx + 2, ny0 = cy - 6, nx1 = hcx - 10, ny1 = hcy + 12, nw = B * 0.84;
    var dx = nx1 - nx0, dy = ny1 - ny0, dl = Math.sqrt(dx * dx + dy * dy), ux = dx / dl, uy = dy / dl, px = -uy, py = ux;
    function neckPt(t, s) { return [nx0 + dx * t + px * s, ny0 + dy * t + py * s]; }
    var id = "d" + (++uid), s = "", w = p.wear, wc = (w && w.color) || "#1F5C4A", wc2 = (w && w.color2) || sh(wc, lum(wc) > 0.6 ? -0.28 : 0.4);
    var only = o.only === "wear";
    var body = "";
    function leg(x, col) { return '<rect x="' + x + '" y="' + cy + '" width="18" height="' + (G - cy) + '" rx="9" fill="' + col + '"/><ellipse cx="' + (x + 12) + '" cy="' + (G - 5) + '" rx="13" ry="7" fill="' + col + '"/>'; }
    var ox = cx - rx + 8, oy = cy - B * 0.45;
    var tail = { long: "M" + ox + " " + oy + " q-30 -6 -44 -40", plume: "M" + ox + " " + oy + " q-32 -4 -46 -42", curl: "M" + ox + " " + oy + " c-22 -8 -30 -40 -6 -42", stub: "M" + ox + " " + oy + " l-12 -12" }[b.tail];
    var tw = { long: 12, plume: 20, curl: 10, stub: 13 }[b.tail];
    var pat = p.coat ? "solid" : b.pat;
    if (p.coat && (b.pat === "curly")) pat = "curly";
    if (w && w.kind === "cape") body += '<path d="M' + (nx0 + 4) + " " + (ny0 - 14) + " Q" + cx + " " + (top - 34) + " " + (hx - 52) + " " + (cy - 4) + " L" + (hx - 18) + " " + (cy + B * 0.55) + " Q" + cx + " " + (cy - 4) + " " + (nx0 + 8) + " " + (ny0 + 10) + 'Z" fill="' + wc + '"/>';
    body += leg(fx + 6, dk) + leg(hx + 8, dk);
    body += '<path d="' + tail + '" fill="none" stroke="' + (pat === "bib" ? coat : coat) + '" stroke-width="' + tw + '" stroke-linecap="round"/>';
    if ((pat === "bib" || pat === "curly") && b.tail !== "curl") body += '<circle cx="' + (ox - (b.tail === "stub" ? 14 : 44)) + '" cy="' + (oy - (b.tail === "stub" ? 14 : 40)) + '" r="' + (pat === "curly" ? 11 : 8) + '" fill="' + (pat === "curly" ? lt : c2) + '"/>';
    body += '<clipPath id="' + id + '"><rect x="' + (cx - rx) + '" y="' + top + '" width="' + 2 * rx + '" height="' + 2 * B + '" rx="' + B + '"/></clipPath>';
    body += '<rect x="' + (cx - rx) + '" y="' + top + '" width="' + 2 * rx + '" height="' + 2 * B + '" rx="' + B + '" fill="' + coat + '"/>';
    body += '<g clip-path="url(#' + id + ')">';
    if (pat === "saddle") body += '<rect x="' + (cx - rx) + '" y="' + (top - 4) + '" width="' + rx * 1.7 + '" height="' + B * 1.15 + '" rx="' + B * 0.6 + '" fill="' + c2 + '"/>';
    if (pat === "prick") body += [[-0.7, -0.3, 6], [-0.35, -0.55, 8], [-0.45, 0.25, 5], [-0.05, -0.1, 7], [0.2, -0.6, 6], [0.35, 0.2, 6], [0.62, -0.25, 7], [0.05, 0.5, 5]].map(function (q) { return '<circle cx="' + (cx + rx * q[0]) + '" cy="' + (cy + B * q[1]) + '" r="' + q[2] + '" fill="' + c2 + '"/>'; }).join("");
    if (pat === "spot") body += '<circle cx="' + (cx - rx * 0.35) + '" cy="' + (cy - B * 0.4) + '" r="' + B * 0.75 + '" fill="' + c2 + '"/>';
    if (pat === "bib") body += '<ellipse cx="' + (fx + 14) + '" cy="' + (cy + 6) + '" rx="24" ry="' + B * 0.95 + '" fill="' + c2 + '"/>';
    body += '<ellipse cx="' + cx + '" cy="' + (cy + B * 1.05) + '" rx="' + rx * 0.8 + '" ry="' + B * 0.4 + '" fill="#000" opacity=".06"/></g>';
    body += '<ellipse cx="' + (hx - 2) + '" cy="' + (cy + B * 0.3) + '" rx="22" ry="' + B * 0.78 + '" fill="' + coat + '"/>';
    body += leg(fx - 12, coat) + leg(hx - 14, coat);
    if (pat === "bib") body += '<rect x="' + (fx - 12) + '" y="' + (G - 26) + '" width="18" height="22" rx="8" fill="' + c2 + '"/><rect x="' + (hx - 14) + '" y="' + (G - 26) + '" width="18" height="22" rx="8" fill="' + c2 + '"/>';
    if (pat === "curly") body += '<circle cx="' + (fx - 3) + '" cy="' + (G - 16) + '" r="12" fill="' + lt + '"/><circle cx="' + (hx - 5) + '" cy="' + (G - 16) + '" r="12" fill="' + lt + '"/>';
    body += '<line x1="' + nx0 + '" y1="' + ny0 + '" x2="' + nx1 + '" y2="' + ny1 + '" stroke="' + coat + '" stroke-width="' + nw + '" stroke-linecap="round"/>';
    if (pat === "bib") body += '<line x1="' + (nx0 + 12) + '" y1="' + (ny0 + 10) + '" x2="' + (nx1 + 6) + '" y2="' + (ny1 + 10) + '" stroke="' + c2 + '" stroke-width="' + nw * 0.45 + '" stroke-linecap="round"/>';

    /* --- det djuret bär --- */
    var wear = "", after = "";
    function band(t, width, col, ext) {
      var h = nw / 2 + (ext || 1), a = neckPt(t, -h), c = neckPt(t, h);
      return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + c[0] + '" y2="' + c[1] + '" stroke="' + col + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    function coatShape(x0, x1, h, col, trim) {
      var q = '<rect x="' + (cx - 9) + '" y="' + (cy + B * 0.2) + '" width="18" height="' + B * 0.82 + '" rx="6" fill="' + trim + '"/>';
      q += '<rect x="' + x0 + '" y="' + (top - 3) + '" width="' + (x1 - x0) + '" height="' + h + '" rx="' + Math.min(h / 2, B * 0.7) + '" fill="' + col + '"/>';
      q += '<rect x="' + x0 + '" y="' + (top - 3) + '" width="' + (x1 - x0) + '" height="' + h + '" rx="' + Math.min(h / 2, B * 0.7) + '" fill="none" stroke="' + trim + '" stroke-width="3"/>';
      return q;
    }
    if (w) {
      var k = w.kind, a, c;
      if (k === "halsband" || k === "koppel" || k === "lampa" || k === "bricka") {
        var col = k === "lampa" ? "#2B2B2E" : k === "bricka" ? "#7A4B2A" : wc;
        wear += band(0.62, 9, col);
        c = neckPt(0.62, nw / 2 + 5);
        if (k === "halsband") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 4) + '" r="5" fill="#D9B44A"/>';
        if (k === "bricka") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 8) + '" r="10" fill="' + wc + '" stroke="' + sh(wc, -0.3) + '" stroke-width="1.5"/>';
        if (k === "lampa") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 5) + '" r="20" fill="' + wc + '" opacity=".3"/><circle cx="' + c[0] + '" cy="' + (c[1] + 5) + '" r="7" fill="' + wc + '" stroke="#2B2B2E" stroke-width="1.5"/>';
        if (k === "koppel") { a = neckPt(0.62, -nw / 2 - 2); wear += '<path d="M' + a[0] + " " + a[1] + " C" + (a[0] - 50) + " " + (a[1] - 80) + ", 130 70, 26 14" + '" fill="none" stroke="' + wc + '" stroke-width="5.5" stroke-linecap="round"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="4.5" fill="none" stroke="#9AA1A6" stroke-width="2.5"/>'; }
      }
      if (k === "bandana") {
        c = neckPt(0.55, nw / 2); a = neckPt(0.55, -nw / 2);
        wear += band(0.55, 10, wc) + '<path d="M' + (c[0] - 16) + " " + (c[1] - 12) + " L" + (c[0] + 20) + " " + (c[1] - 6) + " L" + (c[0] + 8) + " " + (c[1] + 30) + 'Z" fill="' + wc + '"/><circle cx="' + (c[0] + 4) + '" cy="' + (c[1] + 4) + '" r="2.4" fill="' + wc2 + '"/><circle cx="' + (c[0] + 9) + '" cy="' + (c[1] + 15) + '" r="2.4" fill="' + wc2 + '"/><circle cx="' + (c[0] - 4) + '" cy="' + (c[1] - 3) + '" r="2.4" fill="' + wc2 + '"/>';
      }
      if (k === "sele") {
        /* en vadderad väst med magrem och spänne */
        var gx = fx - 36, t0 = neckPt(0.24, -nw / 2 - 1), t1 = neckPt(0.24, nw / 2 + 1), sLow = cy + B * .3, sDk = sh(wc, -0.24);
        var sPan = "M" + gx + " " + (top - 2) + " Q" + (gx + 12) + " " + (top - 5) + " " + t0[0] + " " + t0[1] + " Q" + ((t0[0] + t1[0]) / 2 + 1) + " " + ((t0[1] + t1[1]) / 2 + 8) + " " + t1[0] + " " + t1[1] + " Q" + (t1[0] + 3) + " " + (t1[1] + B * .5) + " " + (gx + 24) + " " + sLow + " Q" + (gx + 14) + " " + (sLow + 5) + " " + gx + " " + (sLow + 1) + "Z";
        wear += '<rect x="' + gx + '" y="' + (top - 1) + '" width="10" height="' + (2 * B + 2) + '" rx="4" fill="' + sDk + '"/><path d="' + sPan + '" fill="' + wc + '" stroke="' + wc + '" stroke-width="5" stroke-linejoin="round"/>';
        wear += '<path d="' + sPan + '" fill="none" stroke="' + wc2 + '" stroke-width="1.5" stroke-dasharray="4 4" opacity=".75"/>';
        wear += '<rect x="' + (gx - 2) + '" y="' + (sLow + 7) + '" width="14" height="9" rx="2.5" fill="#C9CED3" stroke="#8F979C" stroke-width="1.2"/>';
        wear += '<circle cx="' + (gx + 7) + '" cy="' + (top - 5) + '" r="5" fill="none" stroke="#9AA1A6" stroke-width="3"/>';
      }
      if (k === "tacke" || k === "kyl") {
        wear += coatShape(hx - 12, fx + 18, B * 1.5, wc, wc2) + band(0.16, 15, wc, 2);
        if (k === "kyl") wear += '<path d="M' + (hx + 6) + " " + cy + " q12 -10 24 0 t24 0 t24 0 t24 0" + '" fill="none" stroke="' + wc2 + '" stroke-width="2.5" opacity=".8"/>';
        else wear += '<line x1="' + (hx + 4) + '" y1="' + (top + B * 0.5) + '" x2="' + (fx + 6) + '" y2="' + (top + B * 0.5) + '" stroke="' + wc2 + '" stroke-width="2" stroke-dasharray="6 5"/>';
      }
      if (k === "regn") {
        wear += coatShape(hx - 14, fx + 20, B * 1.82, wc, wc2) + band(0.16, 16, wc, 2);
        c = neckPt(0.5, -nw / 2 - 2);
        wear += '<ellipse cx="' + (c[0] - 4) + '" cy="' + (c[1] + 6) + '" rx="13" ry="20" transform="rotate(-30 ' + c[0] + " " + c[1] + ')" fill="' + sh(wc, -0.12) + '"/>';
        wear += '<line x1="' + (hx + 2) + '" y1="' + (cy + B * 0.45) + '" x2="' + (fx + 8) + '" y2="' + (cy + B * 0.45) + '" stroke="#EEF2F4" stroke-width="4.5"/>';
      }
      if (k === "vast") {
        wear += coatShape(cx - 6, fx + 16, B * 1.58, wc, sh(wc, -0.2)) + band(0.16, 14, wc, 2);
        wear += '<rect x="' + (cx + 12) + '" y="' + (top - 2) + '" width="8" height="' + B * 1.55 + '" fill="#C9CED3"/><rect x="' + (fx - 12) + '" y="' + (top - 2) + '" width="8" height="' + B * 1.55 + '" fill="#C9CED3"/>';
      }
      if (k === "ruff") {
        for (var i = 0; i < 7; i++) { c = neckPt(0.6, -nw / 2 - 4 + i * (nw + 8) / 6); wear += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="10" fill="#F6F3EC" stroke="#CFC9BC" stroke-width="1.5"/>'; }
      }
    }
    /* --- huvud --- */
    var head = "", sx = hcx + R * 0.25, sy = hcy - R * 0.12, sw = S + R * 0.55, shh = R * 0.72;
    var earC = pat === "spot" || pat === "prick" ? c2 : dk;
    if (b.ear === "point") head += '<path d="M' + (hcx - R * 0.75) + " " + (hcy - R * 0.4) + " L" + (hcx - R * 0.5) + " " + (hcy - R * 1.6) + " L" + (hcx - R * 0.02) + " " + (hcy - R * 0.8) + 'Z" fill="' + earC + '"/>';
    if (b.ear === "bat") head += '<path d="M' + (hcx - R * 0.8) + " " + (hcy - R * 0.4) + " Q" + (hcx - R * 0.75) + " " + (hcy - R * 1.75) + " " + (hcx - R * 0.2) + " " + (hcy - R * 1.65) + " Q" + (hcx + R * 0.1) + " " + (hcy - R * 1.2) + " " + (hcx + R * 0.05) + " " + (hcy - R * 0.8) + 'Z" fill="' + earC + '"/>';
    head += '<circle cx="' + hcx + '" cy="' + hcy + '" r="' + R + '" fill="' + coat + '"/>';
    head += '<rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + shh + '" rx="' + R * 0.34 + '" fill="' + (pat === "bib" ? c2 : lt) + '"/>';
    if (pat === "saddle") head += '<rect x="' + (sx + sw * 0.45) + '" y="' + sy + '" width="' + sw * 0.55 + '" height="' + shh + '" rx="' + R * 0.34 + '" fill="' + sh(c2, 0.08) + '"/>';
    head += '<ellipse cx="' + (sx + sw - 4) + '" cy="' + (sy + R * 0.2) + '" rx="6.5" ry="5.5" fill="#2A2320"/>';
    head += '<path d="M' + (sx + sw - 8) + " " + (sy + shh * 0.62) + " q-10 6 -20 0" + '" fill="none" stroke="#2A2320" stroke-width="2" stroke-linecap="round" opacity=".7"/>';
    if (pat === "spot") head += '<circle cx="' + (hcx + R * 0.25) + '" cy="' + (hcy - R * 0.3) + '" r="' + R * 0.42 + '" fill="' + c2 + '"/>';
    head += '<circle cx="' + (hcx + R * 0.3) + '" cy="' + (hcy - R * 0.28) + '" r="4" fill="#2A2320"/><circle cx="' + (hcx + R * 0.3 + 1.3) + '" cy="' + (hcy - R * 0.28 - 1.3) + '" r="1.2" fill="#fff"/>';
    if (b.ear === "flop") head += '<ellipse cx="' + (hcx - R * 0.38) + '" cy="' + (hcy + R * 0.12) + '" rx="' + R * 0.36 + '" ry="' + R * 0.74 + '" transform="rotate(14 ' + (hcx - R * 0.38) + " " + (hcy - R * 0.5) + ')" fill="' + earC + '"/>';
    if (b.ear === "fold") head += '<path d="M' + (hcx - R * 0.7) + " " + (hcy - R * 0.55) + " L" + (hcx - R * 0.35) + " " + (hcy - R * 1.2) + " L" + (hcx + R * 0.18) + " " + (hcy - R * 0.78) + " L" + (hcx - R * 0.15) + " " + (hcy - R * 0.3) + 'Z" fill="' + earC + '"/>';
    if (pat === "curly") head += '<circle cx="' + (hcx - R * 0.12) + '" cy="' + (hcy - R * 0.85) + '" r="' + R * 0.55 + '" fill="' + lt + '"/><circle cx="' + (hcx - R * 0.42) + '" cy="' + (hcy + R * 0.62) + '" r="' + R * 0.42 + '" fill="' + lt + '"/>';
    if (w && w.kind === "cape") after += '<rect x="' + (hcx - R * 0.2) + '" y="' + (hcy - R * 0.5) + '" width="' + R * 1.05 + '" height="' + R * 0.44 + '" rx="' + R * 0.2 + '" fill="#1E2A44"/><circle cx="' + (hcx + R * 0.3) + '" cy="' + (hcy - R * 0.28) + '" r="3.5" fill="#fff"/>';
    if (p.hat || (w && w.kind === "hatt")) after += '<path d="M' + (hcx - R * 0.42) + " " + (hcy - R * 0.84) + " L" + (hcx + R * 0.38) + " " + (hcy - R * 0.74) + " L" + (hcx + R * 0.12) + " " + (hcy - R * 1.95) + 'Z" fill="#F4C542"/><path d="M' + (hcx - R * 0.2) + " " + (hcy - R * 1.2) + " L" + (hcx + R * 0.28) + " " + (hcy - R * 1.14) + '" stroke="#D9483B" stroke-width="5"/><circle cx="' + (hcx + R * 0.12) + '" cy="' + (hcy - R * 1.98) + '" r="6" fill="#D9483B"/>';
    s = only ? wear : body + wear + head + after;
    var sc = o.scale || 1;
    if (sc !== 1) s = '<g transform="translate(' + (200 - 200 * sc) + " " + (280 - 280 * sc) + ") scale(" + sc + ')">' + s + "</g>";
    return wrap(s, o);
  }

  /* ---------- KATT (sittande) ---------- */
  function cat(p, o) {
    p = p || {}; o = o || {};
    var b = CATS[p.breed] || CATS.huskatt, coat = p.coat || b.coat, pat = p.coat ? (b.pat === "points" ? "points" : b.pat === "tux" ? "solid" : b.pat) : b.pat;
    var dk = sh(coat, -0.28), c2 = b.coat2 || sh(coat, 0.5), pt = pat === "points" ? "#5A4636" : coat, w = p.wear, wc = (w && w.color) || "#C8432F";
    var s = "", fl = b.fluff, eye = pat === "points" ? "#7FB6D9" : "#D9DE7A";
    s += '<path d="M150 262 C88 272 78 208 118 198" fill="none" stroke="' + pt + '" stroke-width="' + (fl ? 26 : 16) + '" stroke-linecap="round"/>';
    if (pat === "tabby") s += '<path d="M112 236 l14 -8 M98 222 l16 -4 M104 206 l14 4" stroke="' + dk + '" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M150 280 C118 200 160 150 210 150 C252 150 264 200 258 280Z" fill="' + coat + '"/>';
    if (pat === "tabby") s += '<path d="M150 228 q16 -8 26 2 M148 252 q18 -8 30 2 M160 204 q14 -8 24 0" fill="none" stroke="' + dk + '" stroke-width="5" stroke-linecap="round"/>';
    if (pat === "tux") s += '<ellipse cx="230" cy="218" rx="22" ry="44" fill="' + c2 + '"/>';
    s += '<rect x="218" y="205" width="17" height="75" rx="8" fill="' + (pat === "tux" ? c2 : pt === coat ? sh(coat, 0.06) : pt) + '"/><rect x="240" y="205" width="17" height="75" rx="8" fill="' + (pat === "points" ? pt : sh(coat, -0.08)) + '"/>';
    s += '<ellipse cx="228" cy="277" rx="13" ry="6" fill="' + (pat === "tux" ? c2 : pt === coat ? sh(coat, 0.06) : pt) + '"/><ellipse cx="250" cy="277" rx="13" ry="6" fill="' + (pat === "points" ? pt : pat === "tux" ? c2 : sh(coat, -0.08)) + '"/>';
    if (fl) s += '<ellipse cx="222" cy="164" rx="44" ry="20" fill="' + sh(coat, 0.2) + '"/>';
    var wear = "";
    if (w) {
      if (w.kind === "sele") wear += '<path d="M166 196 Q214 222 260 200" fill="none" stroke="' + wc + '" stroke-width="11" stroke-linecap="round"/><path d="M214 160 L214 208" stroke="' + wc + '" stroke-width="9"/><circle cx="196" cy="198" r="5" fill="none" stroke="#9AA1A6" stroke-width="3"/>';
      if (w.kind === "halsband" || w.kind === "sele" || w.kind === "bandana" || w.kind === "bricka") wear += '<path d="M186 150 Q222 172 258 150" fill="none" stroke="' + (w.kind === "bricka" ? "#7A4B2A" : wc) + '" stroke-width="8" stroke-linecap="round"/>';
      if (w.kind === "halsband") wear += '<circle cx="222" cy="168" r="5.5" fill="#D9B44A"/>';
      if (w.kind === "bricka") wear += '<circle cx="222" cy="172" r="9" fill="' + wc + '" stroke="' + sh(wc, -0.3) + '" stroke-width="1.5"/>';
      if (w.kind === "bandana") wear += '<path d="M198 158 L246 158 L222 192Z" fill="' + wc + '"/><circle cx="222" cy="170" r="2.4" fill="' + sh(wc, 0.5) + '"/>';
      if (w.kind === "ruff") for (var i = 0; i < 7; i++) wear += '<circle cx="' + (186 + i * 12) + '" cy="' + (154 + Math.sin(i / 6 * Math.PI) * 14) + '" r="10" fill="#F6F3EC" stroke="#CFC9BC" stroke-width="1.5"/>';
      if (w.kind === "cape") s = '<path d="M196 150 Q120 170 108 262 L170 270 Q180 200 240 156Z" fill="' + wc + '"/>' + s;
    }
    var h = "";
    h += '<path d="M184 104 L188 56 L216 90Z M230 90 L258 56 L262 104Z" fill="' + (pat === "points" ? pt : coat) + '"/><path d="M191 94 L193 70 L207 88Z M239 88 L253 70 L255 94Z" fill="#E8A7A0" opacity=".8"/>';
    h += '<ellipse cx="222" cy="122" rx="44" ry="38" fill="' + coat + '"/>';
    if (pat === "points") h += '<ellipse cx="223" cy="128" rx="24" ry="20" fill="' + pt + '" opacity=".85"/>';
    if (pat === "tux") h += '<path d="M222 108 Q240 130 236 156 L208 156 Q204 130 222 108Z" fill="' + c2 + '"/>';
    if (pat === "tabby") h += '<path d="M222 86 v14 M210 88 l3 12 M234 88 l-3 12" stroke="' + dk + '" stroke-width="4" stroke-linecap="round"/>';
    h += '<ellipse cx="205" cy="120" rx="7" ry="8.5" fill="' + eye + '"/><ellipse cx="239" cy="120" rx="7" ry="8.5" fill="' + eye + '"/><ellipse cx="205" cy="120" rx="2.2" ry="6.5" fill="#1D1B1A"/><ellipse cx="239" cy="120" rx="2.2" ry="6.5" fill="#1D1B1A"/>';
    h += '<path d="M218 134 h8 l-4 5Z" fill="#D98C86"/><path d="M222 139 q-5 7 -11 3 M222 139 q5 7 11 3" fill="none" stroke="#2A2320" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';
    h += '<path d="M196 136 l-26 -4 M196 141 l-26 4 M248 136 l26 -4 M248 141 l26 4" stroke="' + (lum(coat) > 0.5 ? "#8A8279" : "#E9E4DA") + '" stroke-width="1.3" stroke-linecap="round"/>';
    if (w && w.kind === "cape") h += '<rect x="192" y="110" width="60" height="19" rx="9" fill="#1E2A44"/><ellipse cx="205" cy="120" rx="5" ry="5" fill="#fff"/><ellipse cx="239" cy="120" rx="5" ry="5" fill="#fff"/>';
    if (p.hat || (w && w.kind === "hatt")) h += '<path d="M202 88 L242 88 L222 40Z" fill="#F4C542"/><path d="M210 70 L234 70" stroke="#D9483B" stroke-width="5"/><circle cx="222" cy="40" r="6" fill="#D9483B"/>';
    var all = o.only === "wear" ? wear : s + wear + h, sc = o.scale || 1;
    if (sc !== 1) all = '<g transform="translate(' + (200 - 200 * sc) + " " + (280 - 280 * sc) + ") scale(" + sc + ')">' + all + "</g>";
    o.shw = o.shw || 95;
    return wrap(all, o);
  }
  /* utsnittet runt huvudet, till profilbilden */
  function mitt(p) {
    if (p && p.species === "katt") return "146 50 152 152";
    var b = BREEDS[(p || {}).breed] || BREEDS.blandras, top = 280 - b.H + 8 - 2 * b.B, x = 182 - (b.L - 1) * 34 + 85 * b.L + 16, y = top - 18 - (b.H > 60 ? 8 : 0), upp = /point|bat/.test(b.ear) ? 1 : 0, d = (2 * b.R + b.S) * (upp ? 1.56 : 1.42);
    return [x + b.S * 0.34 - d / 2, y + b.R * (upp ? 0.06 : 0.34) - d / 2, d, d].map(Math.round).join(" ");
  }
  function pet(p, o) { return (p && p.species === "katt") ? cat(p, o) : dog(p, o); }
  /* Tre fästpunkter i ritningens koordinater (400 x 320). Hund i profil: hals, manke, bröstets nederkant fram, svansrot.
     Katt framifrån: halsens mitt, vänster och höger axel i bilden. Kunden pekar ut samma tre punkter på sitt foto. */
  function anchors(p) {
    if (p && p.species === "katt") return [[222, 161], [166, 198], [262, 199]];
    var b = BREEDS[(p || {}).breed] || BREEDS.blandras;
    var G = 280, rx = 85 * b.L, cx = 182 - (b.L - 1) * 34, B = b.B, H = b.H, bb = G - H + 8, cy = bb - B, top = cy - B;
    var fx = cx + rx - 30, hcx = cx + rx + 16, hcy = top - 18 - (H > 60 ? 8 : 0);
    var nx0 = fx + 2, ny0 = cy - 6, nx1 = hcx - 10, ny1 = hcy + 12;
    return [[nx0 + (nx1 - nx0) * 0.62, ny0 + (ny1 - ny0) * 0.62], [fx + 8, top + 4], [fx + 8, bb - 4], [cx - rx + 8, cy - B * 0.45]];
  }

  /* ---------- PRODUKTER SOM INTE BÄRS ---------- */
  function txt(x, y, s, size, fill, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Bricolage Grotesque, system-ui, sans-serif" font-weight="700" font-size="' + size + '" fill="' + fill + '" ' + (extra || "") + ">" + esc(s) + "</text>"; }
  function sisal(x, y, h) {
    var q = '<rect x="' + x + '" y="' + y + '" width="22" height="' + h + '" fill="#D8C29A"/>';
    for (var i = y + 5; i < y + h; i += 8) q += '<line x1="' + x + '" y1="' + i + '" x2="' + (x + 22) + '" y2="' + (i + 3) + '" stroke="#B9A072" stroke-width="1.6"/>';
    return q;
  }
  function obj(kind, c, x) {
    c = c || "#A7A9A4"; x = x || {};
    var d = sh(c, -0.18), l = sh(c, 0.22), s = "", ink = lum(c) > 0.55 ? "#23302B" : "#FFFFFF";
    switch (kind) {
      case "klostrad":
        s += sisal(134, 118, 150) + sisal(252, 86, 116);
        s += '<rect x="104" y="268" width="196" height="12" rx="4" fill="' + d + '"/>';
        s += '<rect x="200" y="200" width="88" height="68" rx="8" fill="' + c + '"/><circle cx="244" cy="236" r="21" fill="' + sh(c, -0.5) + '"/>';
        s += '<rect x="108" y="176" width="112" height="12" rx="6" fill="' + c + '"/>';
        s += '<rect x="100" y="106" width="92" height="13" rx="6" fill="' + c + '"/>';
        s += '<path d="M208 86 q0 -22 14 -22 h78 q14 0 14 22Z" fill="' + d + '"/><rect x="204" y="78" width="114" height="14" rx="7" fill="' + c + '"/>';
        s += '<line x1="118" y1="188" x2="118" y2="222" stroke="#8A8279" stroke-width="1.5"/><circle cx="118" cy="228" r="7" fill="#D9483B"/>';
        break;
      case "klostrad-liten":
        s += sisal(189, 150, 120);
        s += '<rect x="128" y="268" width="144" height="12" rx="4" fill="' + d + '"/>';
        s += '<path d="M134 150 q0 -22 14 -22 h104 q14 0 14 22Z" fill="' + d + '"/><rect x="130" y="142" width="140" height="14" rx="7" fill="' + c + '"/>';
        s += '<line x1="256" y1="156" x2="256" y2="196" stroke="#8A8279" stroke-width="1.5"/><circle cx="256" cy="202" r="7" fill="#F4C542"/>';
        break;
      case "hylla":
        s += '<rect x="60" y="20" width="280" height="262" rx="10" fill="#000" opacity=".04"/>';
        [[84, 210, 120], [196, 150, 130], [98, 88, 110]].forEach(function (q) {
          s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="12" rx="6" fill="#C9A26B"/><rect x="' + (q[0] + 8) + '" y="' + (q[1] - 8) + '" width="' + (q[2] - 16) + '" height="9" rx="4.5" fill="' + c + '"/><path d="M' + (q[0] + 16) + " " + (q[1] + 12) + " l0 16 l16 -16Z M" + (q[0] + q[2] - 16) + " " + (q[1] + 12) + ' l0 16 l-16 -16Z" fill="#A8834F"/>';
        });
        s += '<path d="M204 216 Q160 180 204 162" fill="none" stroke="#C9A26B" stroke-width="8" stroke-linecap="round" opacity=".0"/>';
        break;
      case "badd":
        s += '<ellipse cx="200" cy="246" rx="126" ry="36" fill="' + d + '"/><ellipse cx="200" cy="232" rx="126" ry="40" fill="' + c + '"/><ellipse cx="200" cy="236" rx="88" ry="24" fill="' + l + '"/><path d="M130 232 q70 22 140 0" fill="none" stroke="' + d + '" stroke-width="2" opacity=".5"/>';
        break;
      case "skal":
        s += '<path d="M112 196 L288 196 L268 262 Q200 276 132 262Z" fill="' + c + '"/><ellipse cx="200" cy="196" rx="88" ry="13" fill="' + l + '"/><ellipse cx="200" cy="197" rx="74" ry="8.5" fill="' + sh(c, -0.4) + '"/>';
        if (x.text) s += txt(200, 246, x.text.slice(0, 12), x.text.length > 8 ? 22 : 28, ink, 'style="letter-spacing:.04em"');
        break;
      case "bricka":
        var sp = x.shape || "rund", m = c, e = sh(m, lum(m) > 0.4 ? -0.5 : 0.6);
        if (sp === "rund") s += '<circle cx="200" cy="176" r="82" fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"/>';
        if (sp === "ben") s += '<g fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"><rect x="112" y="132" width="176" height="88" rx="18"/><circle cx="110" cy="140" r="30"/><circle cx="110" cy="212" r="30"/><circle cx="290" cy="140" r="30"/><circle cx="290" cy="212" r="30"/></g><rect x="100" y="134" width="200" height="84" rx="18" fill="' + m + '"/>';
        if (sp === "hjarta") s += '<path d="M200 266 C110 206 96 150 128 118 C156 92 190 108 200 132 C210 108 244 92 272 118 C304 150 290 206 200 266Z" fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"/>';
        s += '<circle cx="200" cy="' + (sp === "ben" ? 112 : sp === "hjarta" ? 120 : 108) + '" r="9" fill="none" stroke="' + sh(m, -0.3) + '" stroke-width="4"/>';
        s += txt(200, sp === "hjarta" ? 176 : 172, (x.text || "DORIS").slice(0, 12), (x.text || "DORIS").length > 8 ? 24 : 32, e, 'style="letter-spacing:.06em"');
        s += txt(200, sp === "hjarta" ? 204 : 204, (x.text2 || "070 000 00 00").slice(0, 16), 17, e, 'font-weight="500"');
        break;
      case "poster": case "canvas": case "mugg":
        var st = x.style || "renassans", bgc = { renassans: "#2E2A26", akvarell: "#EAF1EE", superhjalte: "#F4C542" }[st];
        var inner = x.petSvg || "";
        var deco = st === "akvarell" ? '<circle cx="160" cy="130" r="70" fill="#BFD8E6" opacity=".7"/><circle cx="250" cy="190" r="60" fill="#F3C9B5" opacity=".6"/><circle cx="210" cy="90" r="40" fill="#CFE3C4" opacity=".7"/>' : st === "superhjalte" ? '<path d="M200 160 L60 20 L120 20Z M200 160 L340 20 L280 20Z M200 160 L20 140 L20 200Z M200 160 L380 140 L380 200Z M200 160 L160 320 L240 320Z" fill="#fff" opacity=".35"/>' : '<ellipse cx="200" cy="170" rx="120" ry="140" fill="#5A4A3A" opacity=".55"/>';
        if (kind === "mugg") {
          s += '<path d="M262 140 h30 q26 0 26 34 t-26 34 h-30" fill="none" stroke="#E9E6DF" stroke-width="16"/><rect x="118" y="104" width="150" height="160" rx="16" fill="#F6F4EE" stroke="#D9D5CB" stroke-width="2"/>';
          s += '<svg x="128" y="124" width="130" height="104" viewBox="0 0 400 320"><rect width="400" height="320" rx="20" fill="' + bgc + '"/>' + deco + inner + "</svg>";
        } else {
          var fw = kind === "canvas" ? 0 : 9, fx0 = kind === "canvas" ? 92 : 112, fwid = kind === "canvas" ? 216 : 176;
          s += '<rect x="' + (fx0 + 6) + '" y="36" width="' + fwid + '" height="232" fill="#000" opacity=".12"/>';
          s += '<svg x="' + fx0 + '" y="28" width="' + fwid + '" height="232" viewBox="40 0 320 320" preserveAspectRatio="xMidYMid slice"><rect x="0" width="400" height="320" fill="' + bgc + '"/>' + deco + inner + "</svg>";
          if (fw) s += '<rect x="' + fx0 + '" y="28" width="' + fwid + '" height="232" fill="none" stroke="' + (st === "renassans" ? "#B8923F" : "#2B2B2E") + '" stroke-width="' + fw + '"/>';
        }
        break;
      case "pase":
        s += '<path d="M138 84 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 V258 q0 12 -12 12 H150 q-12 0 -12 -12Z" fill="' + c + '"/><rect x="138" y="96" width="124" height="6" fill="' + d + '"/><circle cx="200" cy="180" r="40" fill="' + l + '"/>';
        s += '<g fill="' + d + '"><ellipse cx="200" cy="190" rx="14" ry="11"/><circle cx="182" cy="176" r="6"/><circle cx="194" cy="166" r="6"/><circle cx="208" cy="166" r="6"/><circle cx="219" cy="176" r="6"/></g>';
        break;
      case "ben":
        s += '<g transform="rotate(-18 200 200)" fill="' + c + '"><rect x="120" y="182" width="160" height="34" rx="12"/><circle cx="118" cy="182" r="20"/><circle cx="118" cy="216" r="20"/><circle cx="282" cy="182" r="20"/><circle cx="282" cy="216" r="20"/></g><g transform="rotate(8 200 240)" fill="' + d + '"><rect x="150" y="238" width="130" height="26" rx="10"/><circle cx="148" cy="240" r="15"/><circle cx="148" cy="262" r="15"/><circle cx="282" cy="240" r="15"/><circle cx="282" cy="262" r="15"/></g>';
        break;
      case "rulle":
        [[130, 0], [184, 1], [238, 0]].forEach(function (q) { s += '<rect x="' + q[0] + '" y="' + (190 - q[1] * 14) + '" width="44" height="' + (88 + q[1] * 14) + '" fill="' + (q[1] ? c : d) + '"/><ellipse cx="' + (q[0] + 22) + '" cy="' + (190 - q[1] * 14) + '" rx="22" ry="7" fill="' + l + '"/><ellipse cx="' + (q[0] + 22) + '" cy="' + (190 - q[1] * 14) + '" rx="7" ry="2.4" fill="' + sh(c, -0.45) + '"/><ellipse cx="' + (q[0] + 22) + '" cy="278" rx="22" ry="6" fill="' + (q[1] ? c : d) + '"/>'; });
        break;
      case "sack":
        s += '<path d="M128 92 h144 l10 176 q0 10 -10 10 H128 q-10 0 -10 -10Z" fill="' + c + '"/><path d="M128 92 h144 l-6 -20 h-132Z" fill="' + d + '"/><rect x="146" y="140" width="108" height="84" rx="8" fill="' + l + '"/>' + txt(200, 176, "KLUMP", 22, sh(c, -0.5)) + txt(200, 204, "10 l", 18, sh(c, -0.5), 'font-weight="500"');
        break;
      case "burk":
        s += '<ellipse cx="200" cy="262" rx="74" ry="16" fill="' + d + '"/><rect x="126" y="214" width="148" height="48" fill="' + c + '"/><ellipse cx="200" cy="214" rx="74" ry="16" fill="' + l + '"/><ellipse cx="200" cy="214" rx="58" ry="11" fill="#F3E7C4"/>';
        break;
      case "boll":
        s += '<circle cx="200" cy="216" r="62" fill="' + c + '"/><path d="M140 204 q60 -34 120 0 M144 240 q56 28 112 0" fill="none" stroke="' + l + '" stroke-width="7"/><circle cx="200" cy="216" r="10" fill="' + sh(c, -0.45) + '"/><circle cx="168" cy="184" r="6" fill="' + sh(c, -0.45) + '"/><circle cx="234" cy="246" r="6" fill="' + sh(c, -0.45) + '"/>';
        break;
      case "rep":
        s += '<path d="M96 252 C150 150 250 290 304 176" fill="none" stroke="' + c + '" stroke-width="22" stroke-linecap="round"/><path d="M96 252 C150 150 250 290 304 176" fill="none" stroke="' + l + '" stroke-width="22" stroke-dasharray="10 14" stroke-linecap="butt"/><circle cx="100" cy="246" r="20" fill="' + d + '"/><circle cx="300" cy="182" r="20" fill="' + d + '"/>';
        break;
      case "vippa":
        s += '<line x1="104" y1="268" x2="262" y2="96" stroke="#8A6A45" stroke-width="6" stroke-linecap="round"/><path d="M262 96 q20 30 40 36" fill="none" stroke="#8A8279" stroke-width="1.6"/><ellipse cx="312" cy="150" rx="12" ry="30" transform="rotate(-20 312 150)" fill="' + c + '"/><ellipse cx="330" cy="142" rx="10" ry="26" transform="rotate(10 330 142)" fill="' + l + '"/><ellipse cx="296" cy="146" rx="9" ry="24" transform="rotate(-45 296 146)" fill="#F4C542"/>';
        break;
      case "matta":
        s += '<path d="M96 276 L134 196 H266 L304 276Z" fill="' + c + '"/>';
        for (var r = 0; r < 4; r++) for (var q = 0; q < 7; q++) s += '<circle cx="' + (126 + r * -6 + q * (20 + r * 2.2)) + '" cy="' + (210 + r * 17) + '" r="' + (3.2 + r * 0.5) + '" fill="' + d + '"/>';
        break;
      case "paket":
        s += '<rect x="122" y="150" width="156" height="120" rx="8" fill="' + c + '"/><rect x="114" y="128" width="172" height="34" rx="8" fill="' + l + '"/><rect x="190" y="128" width="20" height="142" fill="#F4C542"/><path d="M200 128 C170 86 140 110 200 128 C260 110 230 86 200 128Z" fill="#F4C542"/>';
        break;
    }
    return s;
  }
  function object(kind, c, x, o) { o = o || {}; o.shw = o.shw || 120; if (kind === "hylla" || kind === "poster" || kind === "canvas") o.noShadow = true; return wrap(obj(kind, c, x), o); }

  return { ras: ras, sokRas: sokRas, rasIText: rasIText, platt: platt, dog: dog, cat: cat, pet: pet, mitt: mitt, anchors: anchors, obj: obj, object: object, BREEDS: BREEDS, CATS: CATS, COATS: COATS, sh: sh, lum: lum, esc: esc };
})();
