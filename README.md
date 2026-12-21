# Tufsa

Visningsversion av Tufsa, den personliga djurbutiken. Produkter, priser och omdömen är exempel, bilderna är AI-genererade och inget köp genomförs.

Sidan publiceras med GitHub Pages och kan installeras som app.

## Shopify

Sidan kan hämta produkter, lager och priser från en Shopify-butik och skicka varukorgen till Shopifys kassa. Fälten, skriptet som skapar dem och hur butiken kopplas in står i [shopify/METAFALT.md](shopify/METAFALT.md). Prova med Shopifys testbutik genom att lägga till `?butik=dog-adventure-gear.mock.shop` efter adressen.

## Adresser och sökmotorer

Varje sida har en egen adress, till exempel `/p/nord-sele/`, `/butik/hund/selar/` och `/journal/valp/`. Gamla länkar med `#` leds om till rätt adress.

Sidorna skrivs av ett skript. Ändra sidhuvud och sidfot i `verktyg/mall.html`, aldrig i de färdiga filerna, och kör sedan:

```
node verktyg/bygg-sidor.mjs
```

Kör skriptet igen när adressen ändras, vid lanseringen och när produkter läggs till eller tas bort. En ny produkt går att öppna och köpa direkt, men syns i sökmotorer först när skriptet har körts.

**Vid lanseringen**, i `assets/config.js`:

1. Fyll i butikens domän i `TUFSA_SHOP`.
2. Byt `TUFSA_SOK.adress` till den nya adressen, till exempel `https://tufs.se/`.
3. Sätt `TUFSA_SOK.visa` till `true`.
4. Kör skriptet och lägg upp filerna.

Tills dess är alla sidor märkta `noindex`. Exempelprodukterna kan inte hamna i sökmotorer av misstag: `visa` har ingen effekt förrän en riktig Shopify-butik är inkopplad.
