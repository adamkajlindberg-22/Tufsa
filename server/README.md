# Tufsa bildserver för Provrummet

Provrummet skapar AI-bilder via en Supabase Edge Function som anropar bildtjänsten fal.ai.
Tills den är påkopplad gör sidan ett märkt montage på kundens egna bilder.

## Koppla på

1. Skapa ett Supabase-projekt för Tufsa.
2. Kör `supabase/migrations/20261215_tufsa_studio.sql` i projektet.
3. Lägg in hemligheten `FAL_KEY` i projektets Edge Function Secrets. Skriv den aldrig i koden.
4. Driftsätt `supabase/functions/tufsa-studio` med JWT-kontroll avstängd (funktionen begränsar själv antalet bilder).
5. Fyll i `assets/config.js` med funktionens adress och projektets publika nyckel:
   `window.TUFSA_AI = { url: "https://<projekt>.supabase.co/functions/v1/tufsa-studio", key: "<publishable key>" };`

## Produktbilder från Shopify

När en Shopify-butik är inkopplad skickar sidan med adressen till produktens bild. Servern tar bara emot
https-adresser från sidans egen adress och från `cdn.shopify.com`. Fler värdar läggs i hemligheten `REF_HOSTS`,
kommaseparerat. Sidans adress sätts med `SITE_URL` och `SITE_ORIGIN` om butiken flyttar till en egen domän.

## Provkörd

Funktionen och databasskriptet är provkörda lokalt mot en låtsad bildtjänst: bild från exempelfoto och eget foto,
produktbild från Shopify, fel från bildtjänsten (kvoten lämnas tillbaka) och dagskvoten. Den är inte körd mot
riktiga fal.ai eller i Supabase än.

## Gränser

Sex bilder per enhet och dag, tolv per IP-adress och sextio för hela butiken. Ändra i `tufsa_ai_take`.
Ungefärlig kostnad hos fal.ai: några kronor per bild beroende på modell.
