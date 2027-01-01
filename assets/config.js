/* Tufsa – inställningar för tjänsterna som sidan kopplas till. Tomma värden = tjänsten är inte påkopplad. */

/* Bildservern som skapar AI-bilderna i Provrummet. */
window.TUFSA_AI = { url: "", key: "" };

/* Shopify-butiken som produkterna, lagret och kassan hämtas från (Storefront API).
   domain: butikens myshopify-adress, t.ex. "tufsa.myshopify.com".
   token:  den publika Storefront-nyckeln. Den är gjord för att synas i webbläsaren och ger bara läsrätt
           till publicerade produkter och rätt att skapa varukorgar. Lägg aldrig en Admin-nyckel här.
   Tomt: exempelsortimentet visas. För att prova med Shopifys testbutik: lägg till ?butik=dog-adventure-gear.mock.shop i adressen. */
/* Inloggning med Google (Google Identity Services).
   clientId: OAuth-klient-id av typen "Webbapplikation" från Google Cloud Console, t.ex. "123-abc.apps.googleusercontent.com".
   Lägg hemsidans adress under "Auktoriserade JavaScript-ursprung". Klient-id:t är offentligt; ingen hemlig nyckel här.
   Tomt: knappen syns men berättar att Google-inloggningen kopplas på när butiken öppnar. */
window.TUFSA_GOOGLE = { clientId: "" };

/* Shopify (Storefront API). domain: butikens .myshopify.com-adress. token: den publika Storefront-token, aldrig en Admin-nyckel.
   maxProducts: hur många produkter som hämtas (standard 5000). cacheMinutes: hur länge katalogen sparas i webbläsaren (standard 10).
   Tomt: exempelsortimentet visas. */
window.TUFSA_SHOP = { domain: "", token: "", apiVersion: "2026-10", country: "SE", language: "SV" };

/* Adress och synlighet i sökmotorer. adress: hemsidans adress, med snedstreck sist.
   visa: false håller hela sidan utanför Google så länge produkterna är exempel. Sätt true vid lanseringen och kör
   "node verktyg/bygg-sidor.mjs". Så länge ingen riktig Shopify-butik är inkopplad förblir sidan dold även om visa är true. */
window.TUFSA_SOK = { adress: "https://adamkajlindberg-22.github.io/Tufsa/", visa: false };

/* Företagsuppgifterna som visas i sidfoten, villkoren och ångerblanketten. Krävs enligt e-handelslagen.
   retur: adressen dit returer skickas. Tom = samma som adress. Står i bekräftelsen när någon ångrar ett köp.
   exempel: true visar att adressen är ett exempel. Sätt false när de riktiga uppgifterna är ifyllda.
   kundsida: adressen till Shopifys kundkonton om den skiljer sig från <butik>.myshopify.com/account. Tomt = den.
   granskad: true när en jurist har läst villkoren. Då försvinner raden om utkast. */
/* telefon: lagen om distansavtal kräver att ett telefonnummer finns bland företagsuppgifterna. Det visas bara i sidfoten och under Villkor. */
window.TUFSA_FIRMA = { namn: "Tufsa AB", orgnr: "", adress: "Exempelgatan 1, 111 11 Stockholm", retur: "", epost: "support@tufs.se", telefon: "", exempel: true, granskad: false };

/* Statistik eller annonsmätning. Står on på false visas ingen samtyckesruta och inget mäts.
   Slås det på visas rutan, och mätskript får bara starta när T.consent() är sant (händelsen "tufsa-samtycke"). */
window.TUFSA_STATS = { on: false };

/* Tjänster som måste finnas i Shopify innan sidan lovar dem. Gäller bara när en riktig butik är inkopplad.
   pafyllning: true när en prenumerationsapp är installerad. Annars blir Påfyllning en påminnelse i kundens egen kalender.
   poang: true när ett poängprogram är inkopplat. Annars nämns inga poäng.
   Presentkort och Gör det personligt visas av sig själva när produkterna finns i Shopify. */
window.TUFSA_TJANSTER = { pafyllning: false, poang: false };

/* Frakt och leveranstid som visas på sidan. Ska stämma med fraktzonen i Shopify och med leverantörerna.
   frakt: kronor till ombud. fri: gränsen för fri frakt. min och max: leveranstid för lagervaror i vardagar.
   En vara med annan leveranstid får fältet tufsa.leveranstid i Shopify, t.ex. 5-10. fran: varifrån varorna skickas. */
window.TUFSA_LEVERANS = { frakt: 49, fri: 499, min: 2, max: 4, fran: "lager i EU" };

/* Klaviyo: Tufsabrevet och de automatiska mejlen (välkomstserie, prisfall, ångerbekräftelse med mera).
   publicKey: den publika nyckeln (site ID, sex tecken) från Klaviyo, Inställningar > API-nycklar. Den är gjord för att synas i webbläsaren.
   listId: id för listan Tufsabrevet. Slå på dubbel bekräftelse på listan. Lägg aldrig en privat nyckel (pk_...) här.
   Tomt: anmälan sparas bara i webbläsaren och inget skickas. */
window.TUFSA_KLAVIYO = { publicKey: "", listId: "" };
