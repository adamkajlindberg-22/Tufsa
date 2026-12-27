/* Tufsa hittar rätt: letar upp nos, nacke, skuldror och svansrot på ett foto.
   Körs i en egen tråd i webbläsaren. Fotot lämnar aldrig enheten; bara modellen hämtas, en gång. */
import * as ort from "./ort.js";
var LAGER = "tufsa-pose-1", FILER = { motor: ["motor.bin", 14848852], modell: ["modell.bin", 13758232] }, sess = null, start = null, fatt = {};

function stega(n, v) { fatt[n] = v; var s = 0, t = 0; Object.keys(FILER).forEach(function (k) { t += FILER[k][1]; s += Math.min(FILER[k][1], fatt[k] || 0); }); postMessage({ typ: "hamtar", del: s / t }); }
async function hamta(n) {
  var u = new URL(FILER[n][0], import.meta.url).href, c = null, r = null;
  try { c = await caches.open(LAGER); r = await c.match(u); } catch (e) { }
  if (!r) { r = await fetch(u); if (!r.ok) throw new Error("hämtning " + r.status); if (c) { try { await c.put(u, r.clone()); } catch (e) { } } }
  /* packa upp medan filen kommer in, så att mätaren visar hur långt den har kommit */
  var ut = new Uint8Array(FILER[n][1]), i = 0, l = r.body.pipeThrough(new DecompressionStream("gzip")).getReader(), d;
  for (;;) { d = await l.read(); if (d.done) break; if (i + d.value.length > ut.length) throw new Error("filen är för stor"); ut.set(d.value, i); i += d.value.length; stega(n, i); }
  if (i !== ut.length) { if (c) await c.delete(u); throw new Error("filen är inte hel"); }
  return ut;
}
function klar() {
  return start || (start = Promise.all([hamta("motor"), hamta("modell")]).then(function (b) {
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = b[0].buffer; ort.env.logLevel = "error";
    return ort.InferenceSession.create(b[1], { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  }).then(function (s) { sess = s; return s; }).catch(function (e) { start = null; throw e; }));
}
/* ett kvadratiskt utsnitt runt rutan, 256 punkter brett. Medelvärde över flera prov när bilden förminskas. */
function snitt(px, W, H, box) {
  var cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, S = Math.max(box[2] - box[0], box[3] - box[1]) * 1.25, q = S / 256, m = Math.min(4, Math.max(1, Math.round(q))), ut = new Float32Array(3 * 65536), M = [123.675, 116.28, 103.53], D = [58.395, 57.12, 57.375], x, y, i, j, c;
  for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
    var s0 = 0, s1 = 0, s2 = 0;
    for (j = 0; j < m; j++) for (i = 0; i < m; i++) {
      var fx = cx + (x - 128 + (i + .5) / m - .5) * q, fy = cy + (y - 128 + (j + .5) / m - .5) * q, x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0;
      for (c = 0; c < 4; c++) { var X = x0 + (c & 1), Y = y0 + (c >> 1), w = (c & 1 ? ax : 1 - ax) * (c >> 1 ? ay : 1 - ay); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; var p = (Y * W + X) * 4; s0 += w * px[p]; s1 += w * px[p + 1]; s2 += w * px[p + 2]; }
    }
    var n = m * m, k = y * 256 + x; ut[k] = (s0 / n - M[0]) / D[0]; ut[65536 + k] = (s1 / n - M[1]) / D[1]; ut[131072 + k] = (s2 / n - M[2]) / D[2];
  }
  return { t: ut, cx: cx, cy: cy, q: q };
}
function topp(d, i, n) { var b = -1e9, j = 0, k; for (k = 0; k < n; k++) if (d[i * n + k] > b) { b = d[i * n + k]; j = k; } return [j, b]; }
async function pass(px, W, H, box) {
  var s = snitt(px, W, H, box), f = {}; f[sess.inputNames[0]] = new ort.Tensor("float32", s.t, [1, 3, 256, 256]);
  var r = await sess.run(f), a = r[sess.outputNames[0]], b = r[sess.outputNames[1]], n = a.dims[2], ut = [], i;
  for (i = 0; i < 17; i++) { var x = topp(a.data, i, n), y = topp(b.data, i, n); ut.push([(x[0] / 2 - 128) * s.q + s.cx, (y[0] / 2 - 128) * s.q + s.cy, Math.min(x[1], y[1])]); }
  return ut;
}
async function leta(px, W, H) {
  var k = await pass(px, W, H, [0, 0, W, H]), v;
  for (v = 0; v < 2; v++) {
    var g = k.filter(function (p) { return p[2] > .25; }); if (g.length < 5) break;
    var xs = g.map(function (p) { return p[0]; }), ys = g.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), p = .12 * Math.max(x1 - x0, y1 - y0);
    k = await pass(px, W, H, [Math.max(0, x0 - p), Math.max(0, y0 - p), Math.min(W, x1 + p), Math.min(H, y1 + p)]);
  }
  return k;
}
onmessage = async function (e) {
  var m = e.data;
  try { await klar(); if (m.typ === "leta") { postMessage({ typ: "letar", id: m.id }); postMessage({ typ: "svar", id: m.id, k: await leta(m.px, m.w, m.h) }); } else postMessage({ typ: "klar" }); }
  catch (x) { postMessage({ typ: "fel", id: m.id, fel: String(x && x.message || x).slice(0, 160) }); }
};
