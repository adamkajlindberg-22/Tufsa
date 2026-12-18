/* Tufsa – inställningar för tjänsterna som sidan kopplas till. Tomma värden = tjänsten är inte påkopplad. */

/* Bildservern som skapar AI-bilderna i Studion. */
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

window.TUFSA_SHOP = { domain: "", token: "", apiVersion: "2026-07", country: "SE", language: "SV" };
