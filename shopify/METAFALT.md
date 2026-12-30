# Tufsa och Shopify: produktfält och koppling

Tufsas sida hämtar produkter, lager och priser från Shopify via Storefront API. Betalningen sker i Shopifys kassa. Det som är unikt för Tufsa, alltså storlek efter djurets mått, provning på djuret och i rummet samt allergivarningar, läggs in som produktfält (metafält) med namnrymden `tufsa`.

Alla fält är frivilliga. Saknas ett fält gissar sidan så gott den kan från produktens namn, typ, taggar och alternativ. Med fälten ifyllda blir storleksförslagen och provningen exakta.

## Det Shopify redan har

| I Shopify | Används till |
|---|---|
| Titel, beskrivning, taggar | Namn, text, sökning |
| Pris (lägsta variantpris) | Pris i butiken |
| Alternativet **Färg** (eller Colour/Color) | Färgväljaren. Färgprovet (swatch) ger färgen på pricken. |
| Variantbild per färg | Fotot som visas när kunden byter färg |
| Ett storleksalternativ, t.ex. **Storlek** eller **Bröstomfång** | Storleksväljaren |
| Lager per variant | "Slut just nu" på storleken, och spärr mot att lägga i varukorgen |

### Namnge alternativen så här

- **Färg:** alternativet ska heta `Färg`.
- **Storlek:** antingen
  - ett alternativ som säger vilket mått det gäller, med intervall som värden. Exempel: `Bröstomfång` med värdena `40–52 cm`, `52–66 cm`. Då räknas storleken fram utan några extra fält.
  - eller ett alternativ som heter `Storlek` med värdena `XS`, `S`, `M` …, plus fälten `tufsa.matt` och `tufsa.storlekstabell` nedan.
- **Två mått**, till exempel bröstomfång och rygglängd på ett täcke: båda kan vara alternativ. Det som anges i `tufsa.matt` visas som storlek. Det andra väljs automatiskt efter djurets mått i Djurpasset.

## Tufsas fält

Alla fält ägs av produkten (PRODUCT) och ska vara läsbara för Storefront API (`access.storefront = PUBLIC_READ`). Skriptet `skapa-metafalt.mjs` skapar dem.

| Fält | Typ | Innehåll | Exempel |
|---|---|---|---|
| `tufsa.djur` | Enradstext, val | `hund`, `katt` eller `alla` | `hund` |
| `tufsa.typ` | Enradstext, val | Produkttyp. Styr hur produkten provas: på djuret eller i rummet. | `sele` |
| `tufsa.kategori` | Enradstext, val | Kategori i butiken. Tom = räknas fram från typen. | `selar` |
| `tufsa.matt` | Enradstext, val | Måttet storleken gäller: `chest` (bröst), `neck` (hals), `back` (rygg), `weight` (vikt) | `chest` |
| `tufsa.storlekstabell` | JSON | Min och max per storlek i cm, eller kg för vikt. Nycklarna är storlekarnas namn i Shopify. | `{"S":[40,52],"M":[52,66],"L":[66,82]}` |
| `tufsa.verkliga_matt` | JSON | Bredd, höjd, djup i cm per storlek. `"*"` gäller alla storlekar. Krävs för att produkten ska kunna ställas in i ett rum. | `{"M":[85,22,65],"L":[110,24,80]}` |
| `tufsa.sitter_pa` | Lista med filer (bilder) | Bara plagget, med genomskinlig bakgrund, så som det sitter på mallhunden eller mallkatten. En bild per färg. Se "Plagg som formas efter husdjuret" nedan. | Tre bilder för tre färger |
| `tufsa.frilagda_bilder` | Lista med filer (bilder) | Produkten utan bakgrund, PNG eller WebP med genomskinlighet. En bild per färg, i samma ordning som färgerna. | Tre bilder för tre färger |
| `tufsa.allergener` | Lista med enradstext | Råvaror med små bokstäver. Jämförs med allergierna i Djurpasset. | `kyckling`, `vete` |
| `tufsa.material` | Enradstext | Material, kort | `Återvunnen polyester, aluminiumspännen` |
| `tufsa.ursprung` | JSON | Land, en mening om tillverkningen och hur produkten sorteras | `{"land":"Portugal","text":"Sys i ett familjeägt textilföretag.","sortering":"Tyget till textilinsamling, spännen till metall."}` |
| `tufsa.manader` | Lista med heltal | Månader då produkten lyfts fram (1–12) | `11, 12, 1, 2` |
| `tufsa.basta` | Sant/falskt | Visas först bland förslagen | `true` |
| `tufsa.prenumeration` | Sant/falskt | Kan läggas i Påfyllning | `true` |
| `tufsa.tillverkare` | Enradstext | Tillverkarens namn, postadress och e-post, och ansvarig aktör i EU om tillverkaren finns utanför EU. Krävs enligt EU:s produktsäkerhetsförordning. | `Nordic Pets AB, Storgatan 5, 211 34 Malmö, info@exempel.se` |
| `tufsa.varningar` | Enradstext | Varningar och säkerhetsinformation på svenska. Tom = en allmän text för kategorin. | `Använd under uppsikt.` |
| `tufsa.sammansattning` | Flerradstext | Foder, tugg och godis: hela ingrediensförteckningen från förpackningen. Sidan jämför varje ingrediens med allergierna i Djurpasset och varnar själv. | `Lamm 26 %, ris, potatis, lammfett …` |
| `tufsa.analys` | Flerradstext | Foder, tugg och godis: analytiska beståndsdelar och tillsatser, en grupp per rad. | `Protein 24 %, fett 14 %, växttråd 2,5 %` |
| `tufsa.utfodring` | Flerradstext | Foderråd från tillverkaren, och om det är helfoder eller kompletteringsfoder. | `Helfoder för vuxna hundar. 10 kg: 150 g per dag.` |
| `tufsa.kcal` | Decimaltal | Foder: kcal per 100 g. Produktsidan räknar då ut dagsmängden för kundens husdjur, hur länge förpackningen räcker och kostnaden per dag. | `365` |
| `tufsa.leveranstid` | Enradstext | Vardagar, om varan har en annan leveranstid än den vanliga i `TUFSA_LEVERANS` i `assets/config.js`. | `5-10` |
| `tufsa.lagsta_pris_30` | Decimaltal, eller JSON per storlek | Vid prissänkning: lägsta pris de 30 dagarna före sänkningen. Sidan visar det bredvid det nya priset. Shopifys jämförpris (compare-at) används inte, eftersom prisinformationslagen kräver just det lägsta priset de senaste 30 dagarna. Har storlekarna olika pris anges lägsta priset per storlek. Töm fältet när kampanjen är slut. | `449` eller `{"S": 449, "L": 749}` |

### Produkttyper

Typen avgör kategori, filtret "Sort" i butiken och hur varan provas. Lämnas fältet tomt gissar sidan ur namnet, produkttypen och taggarna. Gissningen klarar vanliga svenska produktnamn, men fältet är säkrast.

- **Provas på husdjuret:** `sele`, `halsband`, `bandana`, `koppel`, `tacke`, `regn`, `kyl`, `vast`, `lampa`
- **Provas i rummet:** `badd`, `klostrad`, `klostrad-liten`, `hylla`, `skal`

| Kategori | Typer |
|---|---|
| Selar (`selar`) | `sele` selar |
| Halsband (`halsband`) | `halsband` halsband, `bandana` bandana och halsdukar, `munkorg` grimmor och munkorgar, `gps` gps |
| Koppel (`koppel`) | `koppel` koppel |
| Täcken och jackor (`tacken`) | `tacke` täcken och tröjor, `regn` regnkläder, `kyl` kylande, `flyt` flytvästar, `skor` skor och strumpor, `op` efter operation |
| Reflex och lampor (`reflex`) | `vast` västar och ryggsäckar, `lampa` lampor |
| Kattmöbler (`kattmobler`) | `klostrad` klösträd och klösbrädor, `klostrad-liten` klösträd och klösbrädor, `hylla` hyllor och hängmattor |
| Bäddar (`baddar`) | `badd` bäddar, filtar och mattor |
| Skålar (`skalar`) | `skal` skålar, `automat` automater och fontäner, `forvaring` förvaring och underlägg |
| Leksaker (`leksaker`) | `boll` bollar, `rep` rep och dragkamp, `vippa` vippor, `matta` slick- och snusmattor, `leksak` övriga leksaker |
| Personligt (`personligt`) | `bricka` id-brickor |
| Godis och tugg (`godis`) | `pase` godis, `ben` tugg och ben |
| Skötsel (`skotsel`) | `burk` tassvård, `sack` kattsand, `lada` kattlådor, `rulle` bajspåsar, `underlag` underlägg och blöjor, `pals` pälsvård, `klo` klovård, `tand` tandvård, `tvatt` tvätt och rengöring, `oga` öron och ögon, `fasting` fästingar, `lugn` lugnande |
| Foder och tillskott (`foder`) | `foder` foder, `tillskott` tillskott |
| Resa och bil (`resa`) | `bur` burar och väskor, `bil` bil och cykel |
| Grindar, luckor och kojor (`hemma`) | `grind` grindar och hagar, `lucka` kattluckor, `nat` balkongnät, `koja` kojor, `trappa` trappor |
| Träning (`traning`) | `traning` träning |
| Övrigt (`ovrigt`) | `ovrigt` övrigt |

En kategori syns i menyer och filter först när den har minst en vara. Filtret "Märke" bygger på **Leverantör** (vendor) i Shopify och visas när det finns mer än ett märke.

### Fler val än färg och storlek

Har varan ett tredje alternativ, till exempel `Smak`, får kunden välja det på produktsidan. Är alternativet ett mått, till exempel `Rygglängd`, är det redan ifyllt efter husdjuret.

### Jämförpris

Fyll i **Enhetspris** på varianten i Shopify (Pris, Lägg till enhetspris), så visas pris per kilo, liter eller styck. Är det tomt räknar sidan ut det för foder, godis, tugg, kattsand, påsar och schampo när mängden står i variantens eller varans namn, till exempel `12 kg` eller `24x85 g`.

### Frilagda bilder

Provrummet lägger produkten i kundens eget foto, på husdjuret eller i rummet. Därför behöver varje färg en bild av produkten utan bakgrund, ungefär 1000–1600 pixlar på längsta sidan, rakt framifrån eller snett ovanifrån. Produkter utan frilagd bild visas i butiken men inte i verktygen. Har ingen produkt i butiken en frilagd bild visar verktygen exempelprodukterna.

### Plagg som formas efter husdjuret

På kundens eget foto kan ett plagg formas efter kroppen: kunden drar några prickar på plats och plagget följer med, med veck, spännen och skuggor. Det kräver en bild av plagget så som det sitter på mallen.

1. Utgå från mallfotot: `assets/img/ai-doris-fore.webp` för hund (1600 × 1067 pixlar) eller `assets/img/ai-sixten-fore.webp` för katt (1197 × 1600 pixlar).
2. Gör en bild där mallen bär plagget, i samma ställning och samma storlek. Det är samma sorts bild som exemplen `ai-doris-….webp`.
3. Klipp ut plagget så att allt annat är genomskinligt. `verktyg/plagg-pa.py` gör det genom att jämföra bilden med och utan plagg.
4. Ladda upp en WebP eller PNG per färg i `tufsa.sitter_pa`, i samma ordning som färgerna. Beskär inte bilden, för läget i mallfotot talar om var plagget ska sitta.

Plagg utan den bilden går fortfarande att prova på eget foto, men då läggs den frilagda produktbilden på och kunden flyttar den själv.

Bilden gäller foton från sidan. På foton framifrån läggs den frilagda bilden av selar, halsband och bandana vid halsen, och täcken och jackor ber om ett foto från sidan. Lampor och graverade brickor hängs i halsbandet av sig själva, från båda hållen.

Undantag: när bildservern för AI-bilder är påkopplad (`TUFSA_AI` i `assets/config.js`) går alla butikens produkter att prova i Provrummet även utan frilagd bild. Då används det vanliga produktfotot som förlaga och AI:n ritar in produkten i kundens bild. Frilagda bilder ger ändå bäst resultat, och utan bildservern behövs de alltid.

## Koppla in butiken

1. **Skapa fälten.** Skapa en egen app i Shopify (Inställningar, Appar, Utveckla appar) med Admin API-behörigheten `write_products`, och kör sedan:
   ```
   SHOPIFY_STORE=dinbutik.myshopify.com SHOPIFY_ADMIN_TOKEN=… node shopify/skapa-metafalt.mjs
   ```
   Admin-nyckeln får aldrig ligga i sidans filer.
2. **Hämta Storefront-nyckeln.** Installera Shopifys kanal **Headless** och skapa en Storefront. Den publika nyckeln (public access token) är gjord för att ligga i webbläsaren och ger bara läsrätt till publicerade produkter och rätt att skapa varukorgar.
3. **Fyll i `assets/config.js`:**
   ```js
   window.TUFSA_SHOP = { domain: "dinbutik.myshopify.com", token: "<publik Storefront-nyckel>", apiVersion: "2026-07", country: "SE", language: "SV" };
   ```
4. **Publicera produkterna** i Headless-kanalen. Bara publicerade produkter syns.

När `domain` är ifyllt hämtas sortimentet från butiken, och "Till kassan" skapar en varukorg i Shopify och skickar kunden till Shopifys kassa. När `domain` är tomt visas exempelsortimentet som förut.

## Prova utan egen butik

Lägg till `?butik=dog-adventure-gear.mock.shop` efter adressen till sidan. Då hämtas produkterna från Shopifys öppna testbutik med hundprodukter, i dollar och på engelska. Kassan där är på låtsas. `?butik=av` stänger av testläget.

## Vad som händer i sidan

- **Storlek:** storleken räknas fram från Djurpassets mått och storlekstabellen. Finns ingen tabell läses intervallen i storleksnamnen, till exempel `65–85 cm`.
- **Lager:** storlekar som är slut märks "slut just nu" och kan inte läggas i varukorgen.
- **Kassa:** varukorgen skickas med `cartCreate`. Kunden betalar, väljer frakt och får orderbekräftelse i Shopify. Under Inställningar, Frakt och leverans, ska bara Sverige finnas som fraktzon: Tufsa levererar inte till andra länder.
- **Varukorgen** sparas fortfarande i webbläsaren tills kunden går till kassan. Varor som inte längre finns i butiken tas bort när sidan laddas.
- **Exempelinnehåll** som bygger på exempelhunden Doris finns kvar: filmen och före- och efterbilderna på startsidan. Exempelprodukterna visas aldrig när en butik är inkopplad.

## Skarpt läge

När `TUFSA_SHOP.domain` är ifyllt går sidan över till skarpt läge (`assets/skarp.js`). Då försvinner exempelorder, exempelomdömen och alla rader om visningsversion, och sidan lovar bara det som fungerar:

| Del | Så fungerar den | Slås på fullt ut när |
|---|---|---|
| Ordrar | Länk till Shopifys kundkonto. Storleksbyte skickas som ett färdigt mejl. | `TUFSA_FIRMA.kundsida` kan peka på en annan adress |
| Ångra köp och kontaktformulär | Öppnas som färdiga mejl till er adress | – |
| Presentkort | Syns när en presentkortsprodukt är publicerad. Beloppen är dess varianter. | Av sig självt |
| Gör det personligt | Syns när en produkt har handtaget `id-bricka`, `namnskal`, `portratt-poster`, `portratt-canvas`, `portratt-mugg` eller `fodelsedagspaket` | Av sig självt |
| Påfyllning | Påminnelse i kundens kalender | `TUFSA_TJANSTER.pafyllning = true` med en prenumerationsapp |
| Tufspoäng | Nämns inte | `TUFSA_TJANSTER.poang = true` med ett poängprogram |
| Tufsabrevet och bevakningar | Döljs | När Klaviyo är ifyllt |
| Provrummet | Visar de produkter som har `tufsa.frilagda_bilder`. I rummet krävs även `tufsa.verkliga_matt`. | När fälten är ifyllda |
| Startpaket och säsongstips | Väljer motsvarande vara i lager ur ert sortiment, efter produkttyp | Av sig självt |
| Kategori | `tufsa.kategori`, annars gissad från namnet, sedan produkttypen och taggarna. Okända varor hamnar under Övrigt. | Av sig självt |
| Butiken svarar inte | Senast sparade katalog visas, annars ett besked med knappen Försök igen. Varukorgen ligger kvar. Exempelprodukter visas aldrig. | – |

Kostar storlekarna olika visar korten "från" och produktsidan priset på den valda storleken. Kör `node verktyg/startklar.mjs` före lanseringen: den listar vad som saknas i inställningarna och på produkterna.

## Omdömen

Tufsa visar betyg från en omdömesapp, till exempel Judge.me, Okendo eller Shopify Product Reviews. Apparna fyller i Shopifys
standardfält, och hemsidan läser dem utan inställningar:

| Fält | Typ | Visas som |
|---|---|---|
| `reviews.rating` | rating | Stjärnor och betyg under priset, till exempel 4,6 av 5 |
| `reviews.rating_count` | number_integer | Antal omdömen från verifierade köp |

Kontrollera att appen gör fälten synliga för Storefront API. Utan fälten visas inga omdömen alls. Exempelomdömena i
visningsversionen visas aldrig på produkter från Shopify, eftersom påhittade omdömen är förbjudna.
