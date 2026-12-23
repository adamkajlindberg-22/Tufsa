/* Startkontroll: vad saknas innan butiken kan öppna?
   Kör: node verktyg/startklar.mjs
   Läser assets/config.js och hämtar produkterna från Shopify om en butik är ifylld. Ändrar ingenting.
   Avslutas med kod 1 om något måste rättas före lanseringen. */
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const las = (f) => fs.readFileSync(path.join(ROT, f), "utf8");
const w = { console, fetch, URL, URLSearchParams, setTimeout, Promise, location: { search: "", protocol: "https:", href: "https://exempel.se/" } }; w.window = w; vm.createContext(w);
for (const f of ["config", "data"]) vm.runInContext(las(`assets/${f}.js`), w, { filename: f });
if (process.env.TUFSA_BUTIK) w.TUFSA_SHOP = { domain: process.env.TUFSA_BUTIK }; /* för tester */
vm.runInContext(las("assets/shopify.js"), w, { filename: "shopify" });

const maste = [], bor = [], F = w.TUFSA_FIRMA, S = w.TUFSA_SHOP, tom = (v) => !String(v || "").trim();
if (tom(S.domain)) maste.push("Shopify: ingen butik är inkopplad (TUFSA_SHOP.domain).");
if (/^shp(at|ss)_/.test(S.token || "")) maste.push("Shopify: token ser ut som en hemlig Admin-nyckel. Byt till den publika Storefront-nyckeln och återkalla den hemliga.");
if (tom(F.orgnr)) maste.push("Företaget: organisationsnummer saknas.");
if (F.exempel || /exempel/i.test(F.adress)) maste.push("Företaget: adressen är ett exempel.");
if (!F.granskad) maste.push("Villkoren: inte granskade av jurist (TUFSA_FIRMA.granskad).");
if (/github\.io/.test(w.TUFSA_SOK.adress)) maste.push("Adressen: sidan ligger på GitHub Pages, som inte tillåter e-handel.");
if (!w.TUFSA_SOK.visa) bor.push("Sökmotorer: sidan är dold för Google (TUFSA_SOK.visa).");
if (tom(w.TUFSA_AI.url)) bor.push("Provrummet: ingen bildserver. Egna foton visas som ett montage.");
if (tom(w.TUFSA_KLAVIYO.publicKey)) bor.push("Mejl: Klaviyo saknas. Tufsabrevet och bevakningar är dolda.");
if (/^pk_/.test(w.TUFSA_KLAVIYO.publicKey || "")) maste.push("Mejl: Klaviyo-nyckeln är privat. Byt till den publika.");
if (tom(w.TUFSA_GOOGLE.clientId)) bor.push("Inloggning: Google är inte inkopplat, så knappen är dold.");

if (w.TS.on) {
  await w.TS.ready;
  if (w.TS.error) maste.push("Shopify svarar inte: " + w.TS.error);
  else {
    const P = w.TD.P, namn = (l) => l.slice(0, 6).map((p) => p.n).join(", ") + (l.length > 6 ? ` och ${l.length - 6} till` : "");
    const koll = (lista, text, till) => { if (lista.length) till.push(`${text} (${lista.length} av ${P.length}): ${namn(lista)}`); };
    console.log(`${P.length} produkter från ${w.TS.name || S.domain}. ${w.TS.gift ? "Presentkort finns." : "Inget presentkort."}\n`);
    if (w.TS.currency !== "SEK") maste.push("Shopify: butikens valuta är " + w.TS.currency + ", inte SEK.");
    if (w.TS.utanBild.length) maste.push(`Bild saknas, så produkten visas inte alls (${w.TS.utanBild.length}): ${w.TS.utanBild.slice(0, 6).join(", ")}`);
    koll(P.filter((p) => !(p.pr > 0)), "Pris saknas", maste);
    koll(P.filter((p) => !p.maker), "Tillverkare saknas (tufsa.tillverkare)", maste);
    koll(P.filter((p) => p.wear && p.sizes && p.sizes.length > 1 && !p.sz), "Storlekstabell saknas, så storleken kan inte räknas ut", maste);
    koll(P.filter((p) => p.cat === "godis" && !p.ing), "Allergener saknas på godis", maste);
    koll(P.filter((p) => p.m === "Se beskrivningen"), "Material saknas", bor);
    koll(P.filter((p) => !p.d), "Beskrivning saknas", bor);
    koll(P.filter((p) => p.wear && !p.cuts), "Frilagd bild saknas, så plagget inte kan provas på eget foto", bor);
    koll(P.filter((p) => /^(badd|klostrad|klostrad-liten|hylla|skal)$/.test(p.kind) && !p.dim), "Verkliga mått saknas, så produkten inte kan ställas i rummet", bor);
    koll(P.filter((p) => p.gallery.length < 2), "Bara en bild", bor);
    koll(P.filter((p) => p.kind === "ovrigt"), "Produkttypen gick inte att gissa (tufsa.typ)", bor);
    koll(P.filter((p) => p.variants.every((v) => !v.ok)), "Slut i lager", bor);
  }
}
console.log(maste.length ? "MÅSTE RÄTTAS FÖRE LANSERING\n" + maste.map((x) => "- " + x).join("\n") : "Inget måste rättas.");
if (bor.length) console.log("\nBRA ATT GÖRA\n" + bor.map((x) => "- " + x).join("\n"));
process.exitCode = maste.length ? 1 : 0;
