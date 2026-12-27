#!/usr/bin/env node
/* Skriver en egen HTML-fil för varje sida på Tufsa: startsidan, kategorierna, produkterna, guiderna och verktygen.
   Varje fil har rätt rubrik, beskrivning, delningsbild och uppgifter för sökmotorer redan innan JavaScript har laddat.

   Kör:  node verktyg/bygg-sidor.mjs

   Mall:          verktyg/mall.html (ändra sidhuvud och sidfot där, aldrig i de färdiga filerna)
   Inställningar: assets/config.js (TUFSA_SOK.adress, TUFSA_SOK.visa och TUFSA_SHOP)
   Produkter:     exempelsortimentet i assets/data.js, eller Shopify-butiken om en domän är ifylld

   Kör skriptet igen när adressen ändras, vid lanseringen och när produkter läggs till eller tas bort.
   En produkt som är nyare än senaste körningen fungerar ändå: 404.html visar den. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, rmdirSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const HEM = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const UT = resolve(process.env.TUFSA_UT || HEM);
const las = (f) => readFileSync(join(HEM, f), "utf8");
const LISTA = join(UT, "verktyg/sidor.json");

/* ---------- samma kod som i webbläsaren räknar ut rubriker och uppgifter ---------- */
const w = { console, setTimeout, clearTimeout, URL, URLSearchParams, fetch, location: { search: "", protocol: "https:" } };
w.window = w; vm.createContext(w);
for (const f of ["config", "data"]) vm.runInContext(las(`assets/${f}.js`), w, { filename: f });
if (process.env.TUFSA_BUTIK) w.TUFSA_SHOP = { domain: process.env.TUFSA_BUTIK }; /* för tester */
for (const f of ["shopify", "adress"]) vm.runInContext(las(`assets/${f}.js`), w, { filename: f });
const D = w.TD, A = w.TUFSA_ADR, SOK = w.TUFSA_SOK;
const ADRESS = process.env.TUFSA_ADRESS || SOK.adress;
if (!/^https?:\/\/.+\/$/.test(ADRESS)) throw new Error("TUFSA_SOK.adress i assets/config.js ska börja med https:// och sluta med snedstreck.");
const BAS = new URL(ADRESS).pathname, OPPEN = A.open();
if (w.TS.on && !(await w.TS.ready)) throw new Error("Butiken gick inte att läsa: " + w.TS.error + ". Inga sidor har ändrats.");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const full = (k) => new URL(A.pathOf(k), ADRESS).href;
const fil = (u) => (/^https?:/.test(u) ? u : new URL(u, ADRESS).href);
const kr = (n) => (w.TS.on && w.TS.currency !== "SEK" ? `${n} ${w.TS.currency}` : `${n} kr`);
const P = D.P.filter((p) => !p.gift), DELA = "assets/og/tufsa.jpg";

/* ---------- vilka sidor som finns ---------- */
const nycklar = ["hem", "butik", "butik/hund", "butik/katt"];
for (const c of D.CATS) {
  const i = P.filter((p) => p.cat === c.id); if (!i.length) continue;
  nycklar.push("butik/" + c.id);
  for (const a of ["hund", "katt"]) if (i.some((p) => p.a === a || p.a === "alla")) nycklar.push(`butik/${a}/${c.id}`);
}
for (const p of P) nycklar.push("p-" + p.id);
for (const j of D.JOURNAL) nycklar.push("journal/" + j.id);
for (const s of [...las("assets/regler.js").matchAll(/^ {6}(?:T\.has\("[a-z]+"\) && )?\["([a-z]+)", "/gm)].map((m) => m[1])) nycklar.push("villkor/" + s);
for (const n of Object.keys(A.PAGES)) if (!["hem", "butik", "saknas"].includes(n)) nycklar.push(n);

/* ---------- innehållet som syns innan JavaScript har laddat ---------- */
function innehall(o, l) {
  const lank = (k, t) => `<a href="${l(k)}">${esc(t)}</a>`, lista = (x) => `<ul>${x.map((y) => `<li>${y}</li>`).join("")}</ul>`;
  const varor = (x) => lista(x.slice(0, 60).map((p) => `${lank("p-" + p.id, p.n)}, ${esc(kr(p.pr))}`));
  const kat = () => lista(D.CATS.filter((c) => P.some((p) => p.cat === c.id)).map((c) => lank("butik/" + c.id, c.n)));
  let h = `<h1>${esc(o.k === "hem" ? "Se det på ditt eget husdjur innan du köper." : o.t)}</h1><p>${esc(o.p ? o.p.d : o.d)}</p>`;
  if (o.p) {
    const c = D.CATS.find((x) => x.id === o.p.cat);
    h += `<p><img src="${esc(/^https?:/.test(o.img) ? o.img : l.fil(`assets/img/p-${o.p.id}-480.webp`))}" alt="${esc(o.p.n)}" width="480"></p><p><b>${esc(kr(o.p.pr))}</b></p>` + (c ? `<p>${lank("butik/" + c.id, "Fler: " + c.n)}</p>` : "");
  } else if (o.j) h += o.j.b.map((p) => `<p>${esc(p)}</p>`).join("") + (o.j.s || []).map((x) => `<h2>${esc(x[0])}</h2><p>${esc(x[1])}</p>`).join("") + (o.j.c ? `<ul>${o.j.c.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "") + `<p>${lank("journal", "Alla guider")}</p>`;
  else if (o.shop) h += varor(P.filter((p) => (!o.shop.cat || p.cat === o.shop.cat) && (!o.shop.a || p.a === o.shop.a || p.a === "alla")));
  else if (o.k === "butik") h += kat() + varor(P);
  else if (o.k === "hem") h += kat();
  else if (o.k === "journal") h += lista(D.JOURNAL.map((j) => lank("journal/" + j.id, j.h)));
  return `<div class="wrap forst">${h}</div>`;
}

/* ---------- en sida ---------- */
const mall = las("verktyg/mall.html");
for (const m of ["<!--huvud-->", "<!--innehall-->", '<html lang="sv">']) if (mall.split(m).length !== 2) throw new Error(`Mallen ska innehålla ${m} en gång.`);
function sida(o, rot) {
  const l = (k) => rot + A.pathOf(k) || "./"; l.fil = (u) => rot + u;
  const bild = fil(o.img || DELA), ld = A.ld(o, D, full, fil), synlig = OPPEN && !o.hide;
  const huvud = [
    `<title>${esc(A.title(o))}</title>`,
    `<meta name="description" content="${esc(o.d)}">`,
    `<meta name="robots" content="${synlig ? "index,follow,max-image-preview:large" : "noindex,follow"}">`,
    `<link rel="canonical" href="${esc(full(o.canon || "hem"))}">`,
    `<meta property="og:site_name" content="Tufsa">`, `<meta property="og:locale" content="sv_SE">`,
    `<meta property="og:type" content="${o.type}">`, `<meta property="og:title" content="${esc(o.t)}">`,
    `<meta property="og:description" content="${esc(o.d)}">`, `<meta property="og:url" content="${esc(full(o.k === "saknas" ? "hem" : o.k))}">`,
    `<meta property="og:image" content="${esc(bild)}">`, `<meta property="og:image:alt" content="${esc(o.p ? o.p.n : "Tufsa, den personliga husdjursbutiken")}">`,
    ...(/\/assets\/og\//.test(bild) ? [`<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`] : []),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json" id="ld">${ld ? JSON.stringify(ld).replace(/</g, "\\u003c") : ""}</script>`
  ].join("\n");
  /* startbilden hämtas medan koden körs, inte först efteråt. Bara när startsidan visas: en länk som slutar på #p-... öppnar en annan sida.
     Samma bilder och storlekar som i app.js. */
  const hb = rot + "assets/img/hero-start", forst = o.k !== "hem" ? "" : `<script>if(!/^#./.test(location.hash)){var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/webp";if(matchMedia("(orientation: portrait)").matches)l.href="${hb}-m.webp";else{l.imageSrcset="${hb}.webp 1920w, ${hb}-1440.webp 2560w, ${hb}-4k.webp 3840w";l.imageSizes="100vw";l.href="${hb}.webp"}document.head.appendChild(l)}</script>\n`;
  return mall.replace('<html lang="sv">', () => `<html lang="sv" data-rot="${rot || "./"}">`)
    .replace(/(href|src)="((?:assets|icons)\/[^"]*|manifest\.webmanifest)"/g, (_, a, u) => `${a}="${rot}${u}"`)
    .replace(/href="#(?!main")([^"]+)"/g, (_, k) => `href="${l(k)}"`)
    .replace("<!--huvud-->", () => huvud).replace(/<script src="[^"]*assets\/art\.js"/, (m) => forst + m).replace("<!--innehall-->", () => (o.k === "saknas" ? "" : innehall(o, l)));
}

/* ---------- skriv ---------- */
const nya = {};
for (const k of new Set(nycklar)) {
  const o = A.meta(k, D); if (!o.canon) throw new Error("Okänd sida: " + k);
  const f = A.pathOf(k), djup = f.split("/").length - 1;
  nya[decodeURIComponent(f) + "index.html"] = sida(o, "../".repeat(djup));
}
/* gamla adresser (/studion/, /provahemma/ ...) får samma innehåll som den nya sidan och pekar dit med canonical. app.js byter adressen. */
for (const [gammal, ny] of Object.entries(A.ALIAS)) {
  if (gammal.startsWith("p-")) continue;
  const f = A.pathOf(gammal); nya[f + "index.html"] = sida(A.meta(ny, D), "../".repeat(f.split("/").length - 1));
}
/* 404.html kan visas på vilken adress som helst och måste därför ha hela sökvägen */
nya["404.html"] = sida(A.meta("saknas", D), BAS);
const i = [...new Set(nycklar)].map((k) => A.meta(k, D)).filter((o) => !o.hide && o.canon === o.k);
nya["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${i.map((o) => `  <url><loc>${esc(full(o.k))}</loc></url>`).join("\n")}\n</urlset>\n`;
nya["robots.txt"] = OPPEN ? `User-agent: *\nAllow: /\n\nSitemap: ${full("hem")}sitemap.xml\n` : "# Visningsversion: varje sida är märkt noindex. Sökmotorn måste få läsa sidan för att se märkningen.\nUser-agent: *\nAllow: /\n";

const gamla = existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, "utf8")) : [];
let bort = 0;
for (const f of gamla) if (!(f in nya)) { /* bara filer som skriptet självt har skrivit */
  const p = resolve(UT, f); if (!p.startsWith(UT + "/") || !existsSync(p)) continue;
  rmSync(p); bort++; for (let d = dirname(p); d !== UT && !readdirSync(d).length; d = dirname(d)) rmdirSync(d);
}
for (const [f, t] of Object.entries(nya)) { const p = join(UT, f); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, t); }
mkdirSync(dirname(LISTA), { recursive: true }); writeFileSync(LISTA, JSON.stringify(Object.keys(nya).sort(), null, 1) + "\n");
console.log(`${Object.keys(nya).length} filer skrivna, ${bort} gamla borttagna. ${P.length} produkter från ${w.TS.on ? w.TS.name || "Shopify" : "exempelsortimentet"}.`);
console.log(OPPEN ? "Sidan är synlig för sökmotorer." : SOK.visa ? "OBS: visa är true, men ingen riktig Shopify-butik är inkopplad. Sidan är därför dold för sökmotorer." : "Sidan är dold för sökmotorer (visningsversion).");
