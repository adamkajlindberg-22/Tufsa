/* Tufsa – inställningar för tjänsterna som sidan kopplas till. Tomma värden = tjänsten är inte påkopplad. */

/* Bildservern som skapar AI-bilderna i Studion. */
window.TUFSA_AI = { url: "", key: "" };

/* Shopify-butiken som produkterna, lagret och kassan hämtas från (Storefront API).
   domain: butikens myshopify-adress, t.ex. "tufsa.myshopify.com".
   token:  den publika Storefront-nyckeln. Den är gjord för att synas i webbläsaren och ger bara läsrätt
           till publicerade produkter och rätt att skapa varukorgar. Lägg aldrig en Admin-nyckel här.
   Tomt: exempelsortimentet visas. För att prova med Shopifys testbutik: lägg till ?butik=dog-adventure-gear.mock.shop i adressen. */
window.TUFSA_SHOP = { domain: "", token: "", apiVersion: "2026-07", country: "SE", language: "SV" };
