#!/usr/bin/env node
/* Skapar Tufsas produktfält (metafält) i en Shopify-butik och gör dem läsbara för Storefront API.
   Körs en gång per butik. Kräver en Admin API-nyckel med behörigheten write_products.
   Nyckeln läses från miljön och skrivs aldrig ut:
     SHOPIFY_STORE=tufsa.myshopify.com SHOPIFY_ADMIN_TOKEN=... node shopify/skapa-metafalt.mjs
   Fält som redan finns hoppas över. */
import { readFileSync } from "node:fs";

const store = process.env.SHOPIFY_STORE, token = process.env.SHOPIFY_ADMIN_TOKEN, version = process.env.SHOPIFY_API_VERSION || "2026-07";
if (!store || !token) { console.error("Ange SHOPIFY_STORE och SHOPIFY_ADMIN_TOKEN i miljön."); process.exit(1); }

const defs = JSON.parse(readFileSync(new URL("./metafalt.json", import.meta.url), "utf8"));
const MUTATION = `mutation SkapaFalt($definition: MetafieldDefinitionInput!) {
  metafieldDefinitionCreate(definition: $definition) {
    createdDefinition { id namespace key access { storefront } }
    userErrors { field message code }
  }
}`;

for (const d of defs) {
  const validations = [];
  if (d.choices) validations.push({ name: "choices", value: JSON.stringify(d.choices) });
  if (d.fileTypes) validations.push({ name: "file_type_options", value: JSON.stringify(d.fileTypes) });
  const definition = { namespace: "tufsa", key: d.key, name: d.name, description: d.description, type: d.type, ownerType: "PRODUCT", validations, access: { storefront: "PUBLIC_READ" } };
  const r = await fetch(`https://${store}/admin/api/${version}/graphql.json`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query: MUTATION, variables: { definition } })
  });
  const j = await r.json();
  const res = j.data && j.data.metafieldDefinitionCreate, err = (j.errors && j.errors[0]) || (res && res.userErrors[0]);
  if (!err) console.log("Skapat  tufsa." + d.key);
  else if (err.code === "TAKEN") console.log("Finns   tufsa." + d.key);
  else { console.log("Fel     tufsa." + d.key + ": " + err.message); process.exitCode = 1; }
}
