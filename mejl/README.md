# Tufsas mejl

Här finns alla Tufsas mejl, färdiga att klistra in i Shopify och Klaviyo. Förhandsvisa dem på
https://adamkajlindberg-22.github.io/Tufsa/mejl/

| Mapp | Innehåll |
|---|---|
| `shopify/` | Sju Liquid-mallar för Shopifys egna mejl, till exempel kvitto och leverans |
| `klaviyo/` | Tolv HTML-mallar för Klaviyo: välkomstserie, prisfall, påfyllning och nyhetsbrev |
| `forhandsvisning/` | Samma mejl med exempeldata, för att granska dem i webbläsaren |
| `img/` | Logotyper och bilder som mejlen hämtar. De ligger på hemsidan och måste vara nåbara |
| `mejl.json` | Ämnesrad, förhandstext och när varje mejl skickas |
| `bygg.py` | Bygger om allt. Kör `python3 bygg.py` efter en ändring |

## 1. Innan något skickas

1. **Egen avsändardomän.** Skicka från till exempel `hej@tufs.se`, inte från en gratisadress.
   Lägg in de DNS-poster som Shopify och Klaviyo visar: SPF, DKIM och en DMARC-post, till exempel
   `v=DMARC1; p=none; rua=mailto:dmarc@tufs.se`. Utan dem hamnar mejlen lätt i skräpposten, och
   Gmail och Yahoo kräver dem för utskick i större skala.
2. **Byt adresser i `bygg.py`.** `SITE` och `BILDER` pekar i dag på visningsversionen. Ändra dem
   till butikens domän, fyll i `FIRMA` med organisationsnummer och adress och kör `python3 bygg.py`.
   Ladda sedan upp `img/` till domänen eller till Shopify, under Innehåll > Filer.
3. **Svarsadress.** Ange `support@tufs.se` som svarsadress, så att svar på mejlen hamnar hos er.

## 2. Shopify: mejlen som gäller köpet

Shopify skickar de här mejlen automatiskt. Gå till **Inställningar > Aviseringar > Kundaviseringar**,
välj aviseringen, klicka på **Redigera kod** och ersätt hela innehållet med filen. Ämnesraden finns i
`mejl.json` under `amnesrad_i_mallen`.

| Fil | Avisering i Shopify |
|---|---|
| `orderbekraftelse.liquid` | Orderbekräftelse (kvittot) |
| `skickad.liquid` | Leveransbekräftelse |
| `levererad.liquid` | Levererat |
| `aterbetalning.liquid` | Återbetalning av order |
| `presentkort.liquid` | Presentkort skapat |
| `konto-aktivera.liquid` | Inbjudan till kundkonto |
| `konto-valkommen.liquid` | Välkomstmejl för kundkonto |

Skicka ett testmejl till dig själv efter varje byte, med knappen **Skicka test**. Lägg också en
testorder, eftersom vissa fält, som spårningslänken, bara fylls i vid en riktig leverans.
Mallarna följer Shopifys dokumenterade variabler, men de är inte provade i en riktig butik än.

Använder ni Klaviyos mejl för övergiven kassa, stäng av Shopifys egen variant, så att kunden inte
får två.

## 3. Klaviyo: välkomstserie, prisfall och nyhetsbrev

### Koppla hemsidan

1. Koppla Shopify i Klaviyo, under Integrationer, så att ordrar och katalog följer med.
2. Skapa listan **Tufsabrevet** och slå på **dubbel bekräftelse** på listan.
3. Fyll i `window.TUFSA_KLAVIYO` i `assets/config.js`:
   ```js
   window.TUFSA_KLAVIYO = { publicKey: "ABC123", listId: "XyZ789" };
   ```
   `publicKey` är den **publika** nyckeln (site ID, sex tecken) under Inställningar > API-nycklar.
   Den är gjord för att synas i webbläsaren. Lägg aldrig en privat nyckel (`pk_...`) i hemsidans filer.
   Så länge fälten är tomma sparas anmälan bara i webbläsaren och inget skickas.

### Mallar

Skapa en mall per fil under **Innehåll > Mallar > Skapa mall > HTML** och klistra in filen. Följande
mallar har platshållare som behöver bytas ut:

- `bekrafta-prenumeration.html`: knappen har länken `BEKRAFTA_LANK`. Byt den mot Klaviyos
  bekräftelselänk, som finns bland taggarna när du redigerar listans bekräftelsemejl.
- `overgiven-kassa.html`: använder fälten `event.extra.checkout_url` och `event.extra.line_items`
  från Klaviyos Shopify-koppling. Visar förhandsgranskningen tomma rader, ersätt produktlistan med
  Klaviyos block **Dynamisk tabell**, som läser samma händelse.

Varje reklammejl har redan länkarna för att avsluta (`{% unsubscribe_link %}`) och ändra inställningar.

### Flöden

| Flöde | Utlösare | Fördröjning | Mall |
|---|---|---|---|
| Välkomstserie | Lagt till i listan Tufsabrevet | Direkt, +2 dagar, +5 dagar | `valkommen-1`, `-2`, `-3` |
| Övergiven kassa | Startade kassan (Shopify), filter: inget köp sedan | 4 timmar | `overgiven-kassa` |
| Prisfall | Klaviyos prisfallsutlösare för katalogen, eller händelsen **Bevakar produkt** | När priset sänks | `prisfall` |
| Tillbaka i lager | Klaviyos lagerbevakning för katalogen | När storleken fylls på | `tillbaka-i-lager` |
| Påfyllning | Händelse från prenumerationsappen | 3 dagar före leverans | `pafyllning` |
| Ångerbekräftelse | Händelsen **Ångrade köp** | Direkt | `anger-bekraftelse` |
| Födelsedag | Datumfältet **Husdjur födelsedag** | På dagen, årligen | `fodelsedag` |
| Vi saknar dig | Placerade order, filter: ingen order på 90 dagar | 90 dagar | `vi-saknar-dig` |
| Kampanjer | Skickas manuellt till listan, segmentera på **Art** | 1–2 gånger i månaden | `nytt-for-ditt-husdjur` |

Mejlen om prisfall, tillbaka i lager och påfyllning behöver data som kommer från butiken: priser,
lager och leveransdatum. Det kan bara Shopify och Klaviyo räkna ut, inte hemsidan. Därför slås de på
när katalogen är kopplad. Händelsen **Bevakar produkt** visar vilka produkter kunden vill ha besked om.

### Det hemsidan skickar till Klaviyo

Händelser (Klaviyos client-API, med den publika nyckeln):

| Händelse | När | Egenskaper |
|---|---|---|
| `Bevakar produkt` | Kunden bevakar en produkt i önskelistan | `ProductID`, `ProductName`, `Price`, `Low30`, `ImageURL`, `URL`, `Size`, `Color` |
| `Älskar produkt` | Kunden älskar en produkt i Sniffa | Samma som ovan |
| `Uppdaterade Djurpasset` | Djurpasset ändras | Husdjurets uppgifter, se nedan |
| `Ångrade köp` | Kunden skickar ångerblanketten | `OrderNumber`, `Items` (`ProductName`, `Quantity`, `ImageURL`), `ReturnBy`, `ReturnAddress`, `Sent` (dag och klockslag), `OrderURL`. I den riktiga butiken också `Text` (allt kunden skrev), `Name`, `Address`, `Received` och `SentAt` |

Profilens egenskaper: `Husdjur namn`, `Art`, `Ras`, `Husdjur födelsedag`, `Bröstomfång`,
`Halsomfång` och `Tufsabrevet om` (hund, katt eller båda).

`ReturnAddress` hämtas från `retur` i `assets/config.js`, eller från `adress` om `retur` är tom. Kunden betalar
returfrakten själv vid ånger, så mejlet innehåller adressen och ingen returetikett.

**Ångermejlet är en lagstadgad bekräftelse.** Det ska innehålla det kunden skrev och när det skickades
(`Text` och `Sent`), och det måste gå ut direkt. Lägg också till en intern avisering i samma flöde i Klaviyo
(Send internal alert) till support@tufs.se, annars märker ni inte att någon har ångrat ett köp.

## 4. Samtycke

- Reklammejl skickas bara till den som själv har kryssat i rutan och sedan bekräftat via mejlet.
  Rutan är aldrig förkryssad.
- `Älskar produkt` och `Uppdaterade Djurpasset` skickas bara för den som prenumererar.
  `Bevakar produkt` och `Ångrade köp` gäller besked som kunden själv har bett om, och skickas därför
  även utan prenumeration.
- Kunden kan avsluta i varje reklammejl, i sidfoten och under Mitt konto.
- Behandlingen står i villkoren under Integritet. Låt en jurist läsa den innan lansering.

## Ändra mejlen

Texter, färger och bilder finns i `bygg.py`. Kör sedan `python3 bygg.py`, granska `forhandsvisning/`
eller sidan `/mejl/`, och klistra in de nya filerna i Shopify och Klaviyo.
