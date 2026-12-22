// Tufsa Provrummet: lägger in produkter från sortimentet i kundens foto av djuret eller rummet.
// POST { mode: "djur"|"rum", ex?: "ex-doris"|"ex-sixten"|"ex-rum", photo?: dataURL, device, animal?, items: [{ id, ci, name, colour, x, y, size?, ref? }], known? }
// -> { image: dataURL } | { error }
// Hemligheter (sätts i Supabase, aldrig i koden): FAL_KEY. Valfria: FAL_MODEL, SITE_URL, SITE_ORIGIN, REF_HOSTS.
// REF_HOSTS: värdar som produktbilder får hämtas från utöver sidans egen, kommaseparerat. Förvalt cdn.shopify.com.
// Kundens foto skickas till bildtjänsten för den här bilden och sparas inte här.
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) || "";
const SITE = (env("SITE_URL") || "https://adamkajlindberg-22.github.io/Tufsa").replace(/\/$/, "");
const CORS = {
  "Access-Control-Allow-Origin": env("SITE_ORIGIN") || "https://adamkajlindberg-22.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX_IMG = 4_000_000;
const ID = /^[a-z0-9-]{2,60}$/;
const REF_HOSTS = [new URL(SITE).host, ...(env("REF_HOSTS") || "cdn.shopify.com").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean)];
const FAL_URL = (env("FAL_URL") || "https://fal.run").replace(/\/$/, "");
const EX: Record<string, string> = { "ex-doris": "ai-doris-fore.webp", "ex-sixten": "ai-sixten-fore.webp", "ex-rum": "ai-rum-fore.webp" };
const clean = (s: unknown, n = 60) => String(s ?? "").replace(/[^\p{L}\p{N} ,.\-]/gu, "").slice(0, n);
const num = (v: unknown, lo: number, hi: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
const side = (x: number) => (x < 0.36 ? "in the left part" : x > 0.64 ? "in the right part" : "in the middle");
const height = (y: number) => (y < 0.4 ? "high up" : y > 0.72 ? "low down" : "at mid height");

/* produktbild som sidan skickar med (t.ex. från Shopify): bara https och bara från tillåtna värdar */
function okRef(u: unknown) {
  try { const x = new URL(String(u || "")); return x.protocol === "https:" && REF_HOSTS.includes(x.host.toLowerCase()) && x.href.length < 600 ? x.href : ""; } catch { return ""; }
}
/* produktbilden från butikens egen adress, i vald färg om den finns */
async function refUrl(id: string, ci: number, ref: string) {
  if (ref) return ref;
  if (ci > 0) { const u = `${SITE}/assets/img/c-${id}-c${ci}.webp`; try { const r = await fetch(u, { method: "HEAD" }); if (r.ok) return u; } catch { /* faller tillbaka */ } }
  return `${SITE}/assets/img/c-${id}.webp`;
}

function prompt(mode: string, items: any[], animal: any, known: any) {
  const list = items.map((it, i) => `${i + 1}) Image ${i + 2}: ${it.name}${it.colour ? `, colour ${it.colour}` : ""}${it.size ? `, real size ${[it.size.w, it.size.h, it.size.d].filter(Boolean).join(" x ")} cm` : ""}. The customer placed it ${side(it.x)} of the photo, ${height(it.y)}.`);
  if (mode === "djur") {
    const who = animal?.species === "katt" ? "cat" : "dog";
    const breed = animal?.breed ? ` (${clean(animal.breed, 40)}${animal.weight ? `, about ${num(animal.weight, 1, 90)} kg` : ""})` : "";
    return [
      `Edit the FIRST image, a photo of the customer's ${who}${breed}. Keep the animal itself exactly as it is: same face, eyes, fur colour and markings, body shape, pose and expression. Keep the background, framing and camera angle unchanged.`,
      "Add these products from the shop, copied faithfully from their reference images (same shape, colour, material, straps, buckles and proportions):",
      ...list,
      `Wearable products (harness, collar, coat, raincoat, vest, bandana, light) are put ON the ${who}: fitted to its real body, following the chest, neck and back, with straps going around the body, natural folds where fabric bends and fur slightly pressed under straps. Sized realistically for this ${who}. Other products are placed beside the ${who} on the floor at the point the customer chose.`,
      "Match the photo exactly: the same direction, colour and softness of light, the same white balance, contrast, sharpness, grain and depth of field. Add soft contact shadows. Nothing floats.",
      "Photorealistic. No text, no labels, no logos, no extra animals or people. Nothing else in the photo changes.",
    ].join("\n");
  }
  const scale = known?.cm ? `A line the customer measured in the photo is ${num(known.cm, 1, 2000)} cm long; use it for scale.` : "Use ordinary furniture sizes for scale (a door is about 200 cm high, a skirting board about 8 cm).";
  return [
    "Edit the FIRST image, a photo of the customer's room. Keep the room exactly as it is: same camera angle, framing, walls, windows, floor, furniture, decor and the same light.",
    "Put these products into the room, copied faithfully from their reference images (same shape, colour, material, texture and proportions), at the place the customer chose:",
    ...list,
    "Floor products stand or lie on the floor in the floor's perspective; wall shelves are mounted on the wall; nothing floats. Keep every product true to its real size against the room.",
    scale,
    "Match the room's light: direction, colour, softness, white balance, grain. Add realistic contact shadows. Photorealistic interior photograph, no text, no people, no animals unless already in the photo. Nothing else changes.",
  ].join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const FAL = env("FAL_KEY");
  if (!FAL) return json({ error: "not_configured" }, 503);
  let b: any; try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }

  const mode = b.mode === "rum" ? "rum" : "djur";
  const device = clean(b.device, 40) || "x";
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 3).filter((it: any) => ID.test(String(it?.id))).map((it: any) => ({
    id: String(it.id), ci: num(it.ci, 0, 9) ?? 0, name: clean(it.name) || String(it.id).replace(/-/g, " "), colour: clean(it.colour, 30),
    x: num(it.x, 0, 1) ?? 0.5, y: num(it.y, 0, 1) ?? 0.6,
    size: it.size && typeof it.size === "object" ? { w: num(it.size.w, 1, 500), h: num(it.size.h, 1, 500), d: num(it.size.d, 1, 500) } : null, ref: okRef(it.ref),
  }));
  if (!items.length) return json({ error: "bad_request" }, 400);

  let photo = "";
  if (b.ex && EX[b.ex]) photo = `${SITE}/assets/img/${EX[b.ex]}`;
  else { const m = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.exec(String(b.photo || "")); if (!m) return json({ error: "bad_request" }, 400); if (b.photo.length > MAX_IMG) return json({ error: "too_large" }, 413); photo = b.photo; }

  /* dagens kvot: per enhet, per IP och för hela butiken */
  const ipRaw = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "x";
  const ip = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("tufsa:" + ipRaw)))).slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data: take, error: tErr } = await db.rpc("tufsa_ai_take", { p_device: device, p_ip: ip });
  if (tErr) return json({ error: "server_error" }, 500);
  if (take !== "ok") return json({ error: take }, 429);

  try {
    const refs = await Promise.all(items.map((it: any) => refUrl(it.id, it.ci, it.ref)));
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 120_000);
    const r = await fetch(`${FAL_URL}/${env("FAL_MODEL") || "fal-ai/nano-banana-2/edit"}`, {
      method: "POST", signal: ctrl.signal,
      headers: { Authorization: `Key ${FAL}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt(mode, items, b.animal, b.known), image_urls: [photo, ...refs], num_images: 1, output_format: "jpeg" }),
    });
    clearTimeout(t);
    if (!r.ok) throw new Error(`provider ${r.status}`);
    const out = await r.json();
    const url = out?.images?.[0]?.url || out?.image?.url;
    if (!url) throw new Error("no image");
    const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
    let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return json({ image: "data:image/jpeg;base64," + btoa(s) });
  } catch (e) {
    console.error("tufsa-studio", String((e as Error)?.message || e));
    await db.rpc("tufsa_ai_give_back", { p_device: device, p_ip: ip });
    return json({ error: "provider_failed" }, 502);
  }
});
