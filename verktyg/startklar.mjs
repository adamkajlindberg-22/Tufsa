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
const L = w.TUFSA_LEVERANS || {};
if (!(L.min >= 1 && L.max >= L.min) || !(L.frakt >= 0) || !(L.fri >= 0)) maste.push("Leverans: frakt eller leveranstid är fel ifylld (TUFSA_LEVERANS).");
if (tom(F.orgnr)) maste.push("Företaget: organisationsnummer saknas.");
if (F.exempel || /exempel/i.test(F.adress)) maste.push("Företaget: adressen är ett exempel.");
if (tom(F.telefon)) maste.push("Företaget: telefonnummer saknas (TUFSA_FIRMA.telefon). Distansavtalslagen kräver att det står bland företagsuppgifterna.");
if (!F.granskad) maste.push("Villkoren: inte granskade av jurist (TUFSA_FIRMA.granskad).");
if (/github\.io/.test(w.TUFSA_SOK.adress)) maste.push("Adressen: sidan ligger på GitHub Pages, som inte tillåter e-handel.");
if (!w.TUFSA_SOK.visa) bor.push("Sökmotorer: sidan är dold för Google (TUFSA_SOK.visa).");
if (tom(w.TUFSA_AI.url)) bor.push("Provrummet: ingen bildserver. Egna foton visas som ett montage.");
if (tom(w.TUFSA_KLAVIYO.publicKey)) maste.push("Ångra köp: utan Klaviyo öppnas ett mejl i kundens mejlprogram och inget mottagningsbevis skickas automatiskt. Distansavtalslagen 2 kap. 10 a § kräver det. Tufsabrevet och bevakningar är också dolda."); /* alternativ: en egen server som skickar beviset */
if (/^pk_/.test(w.TUFSA_KLAVIYO.publicKey || "")) maste.push("Mejl: Klaviyo-nyckeln är privat. Byt till den publika.");
if (tom(w.TUFSA_GOOGLE.clientId)) bor.push("Inloggning: Google är inte inkopplat, så knappen är dold.");

/* mängden i variantens eller varans namn: "12 kg", "24x85 g", "300 st" */
const mangd = (p) => [p.n, ...(p.sizes || [])].some((s) => /\d\s*(kg|hg|g|gram|liter|l|dl|cl|ml|st|styck|-?pack)\b/i.test(s));
if (w.TS.on) {
  await w.TS.ready;
  if (w.TS.error) maste.push("Shopify svarar inte: " + w.TS.error);
  else {
    const P = w.TD.P, namn = (l) => l.slice(0, 6).map((p) => p.n).join(", ") + (l.length > 6 ? ` och ${l.length - 6} till` : "");
    const koll = (lista, text, till) => { if (lista.length) till.push(`${text} (${lista.length} av ${P.length}): ${namn(lista)}`); };
    console.log(`${P.length} produkter från ${w.TS.name || S.domain}. ${w.TS.gift ? "Presentkort finns." : "Inget presentkort."}\n`);
    if (w.TS.currency !== "SEK") maste.push("Shopify: butikens valuta är " + w.TS.currency + ", inte SEK.");
    if (w.TS.utanBild.length) maste.push(`Bild saknas, så produkten visas inte alls (${w.TS.utanBild.length}): ${w.TS.utanBild.slice(0, 6).join(", ")}`);
    if (w.TS.fel.length) maste.push(`Går inte att läsa, så produkten visas inte (${w.TS.fel.length}): ${w.TS.fel.slice(0, 4).join("; ")}`);
    if (w.TS.truncated) maste.push("Butiken har fler produkter än sidan hämtar. Höj TUFSA_SHOP.maxProducts.");
    koll(P.filter((p) => !(p.pr > 0)), "Pris saknas", maste);
    koll(P.filter((p) => p.artOkand), "Djurart saknas, så sidan kan inte säga vem varan passar (tufsa.djur: hund, katt eller alla)", maste);
    koll(P.filter((p) => !p.maker), "Tillverkare saknas (tufsa.tillverkare)", maste);
    koll(P.filter((p) => p.wear && p.sizes && p.sizes.length > 1 && !p.sz), "Storlekstabell saknas, så storleken kan inte räknas ut", maste);
    const AT = ["foder", "tillskott", "pase", "ben"];
    koll(P.filter((p) => AT.includes(p.kind) && !p.sam), "Innehållsförteckning saknas på foder, godis eller tugg (tufsa.sammansattning)", maste);
    koll(P.filter((p) => ["foder", "pase"].includes(p.kind) && !p.analys), "Analytiska beståndsdelar saknas (tufsa.analys)", maste);
    koll(P.filter((p) => p.kind === "foder" && !p.kcal), "Kcal saknas, så dagsmängden kan inte räknas ut (tufsa.kcal)", bor);
    koll(P.filter((p) => ["foder", "tillskott", "pase", "ben", "sack"].includes(p.kind) && !p.variants.some((v) => v.jfr) && !mangd(p)), "Jämförpris saknas (enhetspris på varianten, eller mängden i namnet)", maste);
    koll(P.filter((p) => p.col.length > 1 && p.col.some((k) => k.okand)), "Färgprov saknas, så färgen visas som text (swatch på färgvalet)", bor);
    koll(P.filter((p) => !p.gc && p.variants.some((v) => !(v.pr > 0))), "Pris 0 kr på minst en variant", maste);
    koll(P.filter((p) => p.low30 && p.low30 > p.pr * 3), "Lägsta pris de senaste 30 dagarna ser fel ut (tufsa.lagsta_pris_30)", maste);
    /* sedan 2026 är allmänna miljöpåståenden och klimatkompensation otillåtna utan bevis (direktiv 2024/825), och en tillverkargaranti över två år ska visas med EU:s GARAN-märkning */
    const txt = (p) => [p.n, p.d, p.html, p.orig && p.orig.text].filter(Boolean).join(" ").replace(/<[^>]+>/g, " ");
    koll(P.filter((p) => /miljövänlig|miljösmart|klimatsmart|klimatneutral|klimatkompenser|koldioxidneutral|naturvänlig|hållbart val|(^|[^a-zåäö])(eko|grönt|grön) val|eco[- ]?friendly|sustainable|biologiskt nedbrytbar/i.test(txt(p))), "Miljöord i texten som kräver bevis eller certifiering. Skriv vad som gäller i stället, t.ex. andelen återvunnet material", maste);
    koll(P.filter((p) => /([3-9]|1\d|2\d|tre|fyra|fem|tio)\s*års?\s*garanti|livstids ?garanti|lifetime warranty/i.test(txt(p))), "Garanti över två år i texten. Ger tillverkaren den gratis för hela varan ska EU:s GARAN-märkning visas vid produkten", bor);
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
