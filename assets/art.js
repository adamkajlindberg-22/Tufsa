/* Tufsa – ritade djur och produkter. Allt är SVG som byggs av parametrar,
   så samma hund kan bära vilken produkt som helst i vilken färg som helst. */
window.TA = (function () {
  "use strict";
  var uid = 0;
  function sh(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var t = a < 0 ? 0 : 255, p = Math.abs(a);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* Typmått per ras: vikt kg, bröst, hals, rygg i cm. Ungefärliga riktvärden. */
  var BREEDS = {
    blandras: { n: "Blandras", L: 1, H: 68, B: 40, R: 34, S: 30, ear: "flop", tail: "long", pat: "solid", coat: "#C9955A", w: 18, ch: 66, nk: 40, bk: 50 },
    labrador: { n: "Labrador retriever", L: 1.05, H: 72, B: 44, R: 36, S: 32, ear: "flop", tail: "long", pat: "solid", coat: "#E3C27A", w: 30, ch: 80, nk: 48, bk: 60 },
    golden: { n: "Golden retriever", L: 1.05, H: 72, B: 44, R: 36, S: 32, ear: "flop", tail: "plume", pat: "solid", coat: "#D9A54E", w: 32, ch: 82, nk: 50, bk: 62 },
    schafer: { n: "Schäfer", L: 1.1, H: 76, B: 42, R: 35, S: 38, ear: "point", tail: "plume", pat: "saddle", coat: "#C58B4A", coat2: "#2B2622", w: 34, ch: 84, nk: 50, bk: 65 },
    border: { n: "Border collie", L: 1, H: 66, B: 38, R: 33, S: 32, ear: "fold", tail: "plume", pat: "bib", coat: "#2A2A2E", coat2: "#F4F1EA", w: 18, ch: 68, nk: 42, bk: 52 },
    cocker: { n: "Cocker spaniel", L: 0.95, H: 54, B: 38, R: 33, S: 28, ear: "flop", tail: "stub", pat: "solid", coat: "#B5713A", w: 13, ch: 56, nk: 36, bk: 40 },
    pudel: { n: "Pudel (mellan)", L: 0.9, H: 64, B: 34, R: 31, S: 30, ear: "flop", tail: "stub", pat: "curly", coat: "#EDE6DA", w: 10, ch: 55, nk: 34, bk: 42 },
    fransk: { n: "Fransk bulldogg", L: 0.8, H: 42, B: 40, R: 36, S: 10, ear: "bat", tail: "stub", pat: "solid", coat: "#D8C3A5", w: 11, ch: 58, nk: 38, bk: 34 },
    jack: { n: "Jack russell", L: 0.85, H: 46, B: 32, R: 29, S: 26, ear: "fold", tail: "stub", pat: "spot", coat: "#F4F1EA", coat2: "#B5713A", w: 7, ch: 46, nk: 30, bk: 32 },
    tax: { n: "Tax", L: 1.25, H: 30, B: 32, R: 30, S: 36, ear: "flop", tail: "long", pat: "solid", coat: "#8A4B2A", w: 9, ch: 45, nk: 32, bk: 38 },
    chihuahua: { n: "Chihuahua", L: 0.7, H: 36, B: 26, R: 27, S: 14, ear: "bat", tail: "curl", pat: "solid", coat: "#D7A86E", w: 2.5, ch: 34, nk: 24, bk: 24 }
  };
  var CATS = {
    huskatt: { n: "Huskatt", coat: "#C9814A", pat: "tabby", w: 4.5, ch: 36, nk: 22, bk: 40 },
    skogkatt: { n: "Norsk skogkatt", coat: "#9A8F84", pat: "tabby", fluff: 1, w: 6, ch: 42, nk: 25, bk: 46 },
    mainecoon: { n: "Maine coon", coat: "#7A5A42", pat: "tabby", fluff: 1, w: 7, ch: 44, nk: 26, bk: 50 },
    ragdoll: { n: "Ragdoll", coat: "#EFE7DA", pat: "points", fluff: 1, w: 5.5, ch: 40, nk: 24, bk: 44 },
    siames: { n: "Siames", coat: "#EADFCB", pat: "points", w: 4, ch: 33, nk: 20, bk: 38 },
    brittisk: { n: "Brittisk korthår", coat: "#8D949B", pat: "solid", w: 5.5, ch: 40, nk: 24, bk: 40 },
    svartvit: { n: "Huskatt, svartvit", coat: "#26262A", coat2: "#F4F1EA", pat: "tux", w: 4.5, ch: 36, nk: 22, bk: 40 }
  };
  var COATS = [["Gul", "#E3C27A"], ["Gyllene", "#D9A54E"], ["Röd", "#C9814A"], ["Brun", "#8A4B2A"], ["Svart", "#2A2A2E"], ["Grå", "#8D949B"], ["Vit", "#F4F1EA"], ["Creme", "#EADFCB"]];

  function wrap(inner, o) {
    o = o || {};
    if (o.inner) return inner;
    var bg = o.bg ? '<rect width="400" height="320" fill="' + o.bg + '"/>' : "";
    var sha = o.noShadow ? "" : '<ellipse cx="200" cy="284" rx="' + (o.shw || 130) + '" ry="9" fill="#000" opacity=".1"/>';
    return '<svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" ' + (o.label ? 'role="img" aria-label="' + esc(o.label) + '"' : 'aria-hidden="true"') + ' preserveAspectRatio="xMidYMid meet">' + bg + (o.under || "") + sha + inner + (o.over || "") + "</svg>";
  }

  /* ---------- HUND ---------- */
  function dog(p, o) {
    p = p || {}; o = o || {};
    var b = BREEDS[p.breed] || BREEDS.blandras;
    var coat = p.coat || b.coat, c2 = p.coat2 || b.coat2 || sh(coat, 0.55), dk = sh(coat, -0.16), lt = sh(coat, 0.14);
    var G = 280, rx = 85 * b.L, cx = 182 - (b.L - 1) * 34, B = b.B, H = b.H, bb = G - H + 8, cy = bb - B, top = cy - B;
    var fx = cx + rx - 30, hx = cx - rx + 28, R = b.R, S = b.S;
    var hcx = cx + rx + 16, hcy = top - 18 - (H > 60 ? 8 : 0);
    var nx0 = fx + 2, ny0 = cy - 6, nx1 = hcx - 10, ny1 = hcy + 12, nw = B * 0.84;
    var dx = nx1 - nx0, dy = ny1 - ny0, dl = Math.sqrt(dx * dx + dy * dy), ux = dx / dl, uy = dy / dl, px = -uy, py = ux;
    function neckPt(t, s) { return [nx0 + dx * t + px * s, ny0 + dy * t + py * s]; }
    var id = "d" + (++uid), s = "", w = p.wear, wc = (w && w.color) || "#1F5C4A", wc2 = (w && w.color2) || sh(wc, lum(wc) > 0.6 ? -0.28 : 0.4);
    var only = o.only === "wear";
    var body = "";
    function leg(x, col) { return '<rect x="' + x + '" y="' + cy + '" width="18" height="' + (G - cy) + '" rx="9" fill="' + col + '"/><ellipse cx="' + (x + 12) + '" cy="' + (G - 5) + '" rx="13" ry="7" fill="' + col + '"/>'; }
    var ox = cx - rx + 8, oy = cy - B * 0.45;
    var tail = { long: "M" + ox + " " + oy + " q-30 -6 -44 -40", plume: "M" + ox + " " + oy + " q-32 -4 -46 -42", curl: "M" + ox + " " + oy + " c-22 -8 -30 -40 -6 -42", stub: "M" + ox + " " + oy + " l-12 -12" }[b.tail];
    var tw = { long: 12, plume: 20, curl: 10, stub: 13 }[b.tail];
    var pat = p.coat ? "solid" : b.pat;
    if (p.coat && (b.pat === "curly")) pat = "curly";
    if (w && w.kind === "cape") body += '<path d="M' + (nx0 + 4) + " " + (ny0 - 14) + " Q" + cx + " " + (top - 34) + " " + (hx - 52) + " " + (cy - 4) + " L" + (hx - 18) + " " + (cy + B * 0.55) + " Q" + cx + " " + (cy - 4) + " " + (nx0 + 8) + " " + (ny0 + 10) + 'Z" fill="' + wc + '"/>';
    body += leg(fx + 6, dk) + leg(hx + 8, dk);
    body += '<path d="' + tail + '" fill="none" stroke="' + (pat === "bib" ? coat : coat) + '" stroke-width="' + tw + '" stroke-linecap="round"/>';
    if (pat === "bib" || pat === "curly") body += '<circle cx="' + (ox - (b.tail === "stub" ? 14 : 44)) + '" cy="' + (oy - (b.tail === "stub" ? 14 : 40)) + '" r="' + (pat === "curly" ? 11 : 8) + '" fill="' + (pat === "curly" ? lt : c2) + '"/>';
    body += '<clipPath id="' + id + '"><rect x="' + (cx - rx) + '" y="' + top + '" width="' + 2 * rx + '" height="' + 2 * B + '" rx="' + B + '"/></clipPath>';
    body += '<rect x="' + (cx - rx) + '" y="' + top + '" width="' + 2 * rx + '" height="' + 2 * B + '" rx="' + B + '" fill="' + coat + '"/>';
    body += '<g clip-path="url(#' + id + ')">';
    if (pat === "saddle") body += '<rect x="' + (cx - rx) + '" y="' + (top - 4) + '" width="' + rx * 1.7 + '" height="' + B * 1.15 + '" rx="' + B * 0.6 + '" fill="' + c2 + '"/>';
    if (pat === "spot") body += '<circle cx="' + (cx - rx * 0.35) + '" cy="' + (cy - B * 0.4) + '" r="' + B * 0.75 + '" fill="' + c2 + '"/>';
    if (pat === "bib") body += '<ellipse cx="' + (fx + 14) + '" cy="' + (cy + 6) + '" rx="24" ry="' + B * 0.95 + '" fill="' + c2 + '"/>';
    body += '<ellipse cx="' + cx + '" cy="' + (cy + B * 1.05) + '" rx="' + rx * 0.8 + '" ry="' + B * 0.4 + '" fill="#000" opacity=".06"/></g>';
    body += '<ellipse cx="' + (hx - 2) + '" cy="' + (cy + B * 0.3) + '" rx="22" ry="' + B * 0.78 + '" fill="' + coat + '"/>';
    body += leg(fx - 12, coat) + leg(hx - 14, coat);
    if (pat === "bib") body += '<rect x="' + (fx - 12) + '" y="' + (G - 26) + '" width="18" height="22" rx="8" fill="' + c2 + '"/><rect x="' + (hx - 14) + '" y="' + (G - 26) + '" width="18" height="22" rx="8" fill="' + c2 + '"/>';
    if (pat === "curly") body += '<circle cx="' + (fx - 3) + '" cy="' + (G - 16) + '" r="12" fill="' + lt + '"/><circle cx="' + (hx - 5) + '" cy="' + (G - 16) + '" r="12" fill="' + lt + '"/>';
    body += '<line x1="' + nx0 + '" y1="' + ny0 + '" x2="' + nx1 + '" y2="' + ny1 + '" stroke="' + coat + '" stroke-width="' + nw + '" stroke-linecap="round"/>';
    if (pat === "bib") body += '<line x1="' + (nx0 + 12) + '" y1="' + (ny0 + 10) + '" x2="' + (nx1 + 6) + '" y2="' + (ny1 + 10) + '" stroke="' + c2 + '" stroke-width="' + nw * 0.45 + '" stroke-linecap="round"/>';

    /* --- det djuret bär --- */
    var wear = "", after = "";
    function band(t, width, col, ext) {
      var h = nw / 2 + (ext || 1), a = neckPt(t, -h), c = neckPt(t, h);
      return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + c[0] + '" y2="' + c[1] + '" stroke="' + col + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    function coatShape(x0, x1, h, col, trim) {
      var q = '<rect x="' + (cx - 9) + '" y="' + (cy + B * 0.2) + '" width="18" height="' + B * 0.82 + '" rx="6" fill="' + trim + '"/>';
      q += '<rect x="' + x0 + '" y="' + (top - 3) + '" width="' + (x1 - x0) + '" height="' + h + '" rx="' + Math.min(h / 2, B * 0.7) + '" fill="' + col + '"/>';
      q += '<rect x="' + x0 + '" y="' + (top - 3) + '" width="' + (x1 - x0) + '" height="' + h + '" rx="' + Math.min(h / 2, B * 0.7) + '" fill="none" stroke="' + trim + '" stroke-width="3"/>';
      return q;
    }
    if (w) {
      var k = w.kind, a, c;
      if (k === "halsband" || k === "koppel" || k === "lampa" || k === "bricka") {
        var col = k === "lampa" ? "#2B2B2E" : k === "bricka" ? "#7A4B2A" : wc;
        wear += band(0.62, 9, col);
        c = neckPt(0.62, nw / 2 + 5);
        if (k === "halsband") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 4) + '" r="5" fill="#D9B44A"/>';
        if (k === "bricka") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 8) + '" r="10" fill="' + wc + '" stroke="' + sh(wc, -0.3) + '" stroke-width="1.5"/>';
        if (k === "lampa") wear += '<circle cx="' + c[0] + '" cy="' + (c[1] + 5) + '" r="20" fill="' + wc + '" opacity=".3"/><circle cx="' + c[0] + '" cy="' + (c[1] + 5) + '" r="7" fill="' + wc + '" stroke="#2B2B2E" stroke-width="1.5"/>';
        if (k === "koppel") { a = neckPt(0.62, -nw / 2 - 2); wear += '<path d="M' + a[0] + " " + a[1] + " C" + (a[0] - 50) + " " + (a[1] - 80) + ", 130 70, 26 14" + '" fill="none" stroke="' + wc + '" stroke-width="5.5" stroke-linecap="round"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="4.5" fill="none" stroke="#9AA1A6" stroke-width="2.5"/>'; }
      }
      if (k === "bandana") {
        c = neckPt(0.55, nw / 2); a = neckPt(0.55, -nw / 2);
        wear += band(0.55, 10, wc) + '<path d="M' + (c[0] - 16) + " " + (c[1] - 12) + " L" + (c[0] + 20) + " " + (c[1] - 6) + " L" + (c[0] + 8) + " " + (c[1] + 30) + 'Z" fill="' + wc + '"/><circle cx="' + (c[0] + 4) + '" cy="' + (c[1] + 4) + '" r="2.4" fill="' + wc2 + '"/><circle cx="' + (c[0] + 9) + '" cy="' + (c[1] + 15) + '" r="2.4" fill="' + wc2 + '"/><circle cx="' + (c[0] - 4) + '" cy="' + (c[1] - 3) + '" r="2.4" fill="' + wc2 + '"/>';
      }
      if (k === "sele") {
        var gx = fx - 34, t0 = neckPt(0.2, -nw / 2), t1 = neckPt(0.2, nw / 2);
        wear += '<rect x="' + gx + '" y="' + (top - 1) + '" width="13" height="' + (2 * B + 2) + '" rx="5" fill="' + wc + '"/>';
        wear += band(0.2, 12, wc);
        wear += '<path d="M' + t0[0] + " " + t0[1] + " L" + (gx + 6) + " " + (top + 5) + " M" + t1[0] + " " + t1[1] + " L" + (gx + 6) + " " + (bb - 4) + '" fill="none" stroke="' + wc + '" stroke-width="11" stroke-linecap="round"/>';
        wear += '<path d="M' + t0[0] + " " + t0[1] + " L" + (gx + 6) + " " + (top + 5) + '" fill="none" stroke="' + wc2 + '" stroke-width="1.6" stroke-dasharray="4 4"/>';
        wear += '<circle cx="' + (gx + 6) + '" cy="' + (top - 2) + '" r="5.5" fill="none" stroke="#9AA1A6" stroke-width="3"/>';
      }
      if (k === "tacke" || k === "kyl") {
        wear += coatShape(hx - 12, fx + 18, B * 1.5, wc, wc2) + band(0.16, 15, wc, 2);
        if (k === "kyl") wear += '<path d="M' + (hx + 6) + " " + cy + " q12 -10 24 0 t24 0 t24 0 t24 0" + '" fill="none" stroke="' + wc2 + '" stroke-width="2.5" opacity=".8"/>';
        else wear += '<line x1="' + (hx + 4) + '" y1="' + (top + B * 0.5) + '" x2="' + (fx + 6) + '" y2="' + (top + B * 0.5) + '" stroke="' + wc2 + '" stroke-width="2" stroke-dasharray="6 5"/>';
      }
      if (k === "regn") {
        wear += coatShape(hx - 14, fx + 20, B * 1.82, wc, wc2) + band(0.16, 16, wc, 2);
        c = neckPt(0.5, -nw / 2 - 2);
        wear += '<ellipse cx="' + (c[0] - 4) + '" cy="' + (c[1] + 6) + '" rx="13" ry="20" transform="rotate(-30 ' + c[0] + " " + c[1] + ')" fill="' + sh(wc, -0.12) + '"/>';
        wear += '<line x1="' + (hx + 2) + '" y1="' + (cy + B * 0.45) + '" x2="' + (fx + 8) + '" y2="' + (cy + B * 0.45) + '" stroke="#EEF2F4" stroke-width="4.5"/>';
      }
      if (k === "vast") {
        wear += coatShape(cx - 6, fx + 16, B * 1.58, wc, sh(wc, -0.2)) + band(0.16, 14, wc, 2);
        wear += '<rect x="' + (cx + 12) + '" y="' + (top - 2) + '" width="8" height="' + B * 1.55 + '" fill="#C9CED3"/><rect x="' + (fx - 12) + '" y="' + (top - 2) + '" width="8" height="' + B * 1.55 + '" fill="#C9CED3"/>';
      }
      if (k === "ruff") {
        for (var i = 0; i < 7; i++) { c = neckPt(0.6, -nw / 2 - 4 + i * (nw + 8) / 6); wear += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="10" fill="#F6F3EC" stroke="#CFC9BC" stroke-width="1.5"/>'; }
      }
    }
    /* --- huvud --- */
    var head = "", sx = hcx + R * 0.25, sy = hcy - R * 0.12, sw = S + R * 0.55, shh = R * 0.72;
    var earC = pat === "spot" ? c2 : dk;
    if (b.ear === "point") head += '<path d="M' + (hcx - R * 0.75) + " " + (hcy - R * 0.4) + " L" + (hcx - R * 0.5) + " " + (hcy - R * 1.6) + " L" + (hcx - R * 0.02) + " " + (hcy - R * 0.8) + 'Z" fill="' + earC + '"/>';
    if (b.ear === "bat") head += '<path d="M' + (hcx - R * 0.8) + " " + (hcy - R * 0.4) + " Q" + (hcx - R * 0.75) + " " + (hcy - R * 1.75) + " " + (hcx - R * 0.2) + " " + (hcy - R * 1.65) + " Q" + (hcx + R * 0.1) + " " + (hcy - R * 1.2) + " " + (hcx + R * 0.05) + " " + (hcy - R * 0.8) + 'Z" fill="' + earC + '"/>';
    head += '<circle cx="' + hcx + '" cy="' + hcy + '" r="' + R + '" fill="' + coat + '"/>';
    head += '<rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + shh + '" rx="' + R * 0.34 + '" fill="' + (pat === "bib" ? c2 : lt) + '"/>';
    if (pat === "saddle") head += '<rect x="' + (sx + sw * 0.45) + '" y="' + sy + '" width="' + sw * 0.55 + '" height="' + shh + '" rx="' + R * 0.34 + '" fill="' + sh(c2, 0.08) + '"/>';
    head += '<ellipse cx="' + (sx + sw - 4) + '" cy="' + (sy + R * 0.2) + '" rx="6.5" ry="5.5" fill="#2A2320"/>';
    head += '<path d="M' + (sx + sw - 8) + " " + (sy + shh * 0.62) + " q-10 6 -20 0" + '" fill="none" stroke="#2A2320" stroke-width="2" stroke-linecap="round" opacity=".7"/>';
    if (pat === "spot") head += '<circle cx="' + (hcx + R * 0.25) + '" cy="' + (hcy - R * 0.3) + '" r="' + R * 0.42 + '" fill="' + c2 + '"/>';
    head += '<circle cx="' + (hcx + R * 0.3) + '" cy="' + (hcy - R * 0.28) + '" r="4" fill="#2A2320"/><circle cx="' + (hcx + R * 0.3 + 1.3) + '" cy="' + (hcy - R * 0.28 - 1.3) + '" r="1.2" fill="#fff"/>';
    if (b.ear === "flop") head += '<ellipse cx="' + (hcx - R * 0.38) + '" cy="' + (hcy + R * 0.12) + '" rx="' + R * 0.36 + '" ry="' + R * 0.74 + '" transform="rotate(14 ' + (hcx - R * 0.38) + " " + (hcy - R * 0.5) + ')" fill="' + earC + '"/>';
    if (b.ear === "fold") head += '<path d="M' + (hcx - R * 0.7) + " " + (hcy - R * 0.55) + " L" + (hcx - R * 0.35) + " " + (hcy - R * 1.2) + " L" + (hcx + R * 0.18) + " " + (hcy - R * 0.78) + " L" + (hcx - R * 0.15) + " " + (hcy - R * 0.3) + 'Z" fill="' + earC + '"/>';
    if (pat === "curly") head += '<circle cx="' + (hcx - R * 0.12) + '" cy="' + (hcy - R * 0.85) + '" r="' + R * 0.55 + '" fill="' + lt + '"/><circle cx="' + (hcx - R * 0.42) + '" cy="' + (hcy + R * 0.62) + '" r="' + R * 0.42 + '" fill="' + lt + '"/>';
    if (w && w.kind === "cape") after += '<rect x="' + (hcx - R * 0.2) + '" y="' + (hcy - R * 0.5) + '" width="' + R * 1.05 + '" height="' + R * 0.44 + '" rx="' + R * 0.2 + '" fill="#1E2A44"/><circle cx="' + (hcx + R * 0.3) + '" cy="' + (hcy - R * 0.28) + '" r="3.5" fill="#fff"/>';
    if (p.hat || (w && w.kind === "hatt")) after += '<path d="M' + (hcx - R * 0.42) + " " + (hcy - R * 0.84) + " L" + (hcx + R * 0.38) + " " + (hcy - R * 0.74) + " L" + (hcx + R * 0.12) + " " + (hcy - R * 1.95) + 'Z" fill="#F4C542"/><path d="M' + (hcx - R * 0.2) + " " + (hcy - R * 1.2) + " L" + (hcx + R * 0.28) + " " + (hcy - R * 1.14) + '" stroke="#D9483B" stroke-width="5"/><circle cx="' + (hcx + R * 0.12) + '" cy="' + (hcy - R * 1.98) + '" r="6" fill="#D9483B"/>';
    s = only ? wear : body + wear + head + after;
    var sc = o.scale || 1;
    if (sc !== 1) s = '<g transform="translate(' + (200 - 200 * sc) + " " + (280 - 280 * sc) + ") scale(" + sc + ')">' + s + "</g>";
    return wrap(s, o);
  }

  /* ---------- KATT (sittande) ---------- */
  function cat(p, o) {
    p = p || {}; o = o || {};
    var b = CATS[p.breed] || CATS.huskatt, coat = p.coat || b.coat, pat = p.coat ? (b.pat === "points" ? "points" : b.pat === "tux" ? "solid" : b.pat) : b.pat;
    var dk = sh(coat, -0.28), c2 = b.coat2 || sh(coat, 0.5), pt = pat === "points" ? "#5A4636" : coat, w = p.wear, wc = (w && w.color) || "#C8432F";
    var s = "", fl = b.fluff, eye = pat === "points" ? "#7FB6D9" : "#D9DE7A";
    s += '<path d="M150 262 C88 272 78 208 118 198" fill="none" stroke="' + pt + '" stroke-width="' + (fl ? 26 : 16) + '" stroke-linecap="round"/>';
    if (pat === "tabby") s += '<path d="M112 236 l14 -8 M98 222 l16 -4 M104 206 l14 4" stroke="' + dk + '" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M150 280 C118 200 160 150 210 150 C252 150 264 200 258 280Z" fill="' + coat + '"/>';
    if (pat === "tabby") s += '<path d="M150 228 q16 -8 26 2 M148 252 q18 -8 30 2 M160 204 q14 -8 24 0" fill="none" stroke="' + dk + '" stroke-width="5" stroke-linecap="round"/>';
    if (pat === "tux") s += '<ellipse cx="230" cy="218" rx="22" ry="44" fill="' + c2 + '"/>';
    s += '<rect x="218" y="205" width="17" height="75" rx="8" fill="' + (pat === "tux" ? c2 : pt === coat ? sh(coat, 0.06) : pt) + '"/><rect x="240" y="205" width="17" height="75" rx="8" fill="' + (pat === "points" ? pt : sh(coat, -0.08)) + '"/>';
    s += '<ellipse cx="228" cy="277" rx="13" ry="6" fill="' + (pat === "tux" ? c2 : pt === coat ? sh(coat, 0.06) : pt) + '"/><ellipse cx="250" cy="277" rx="13" ry="6" fill="' + (pat === "points" ? pt : pat === "tux" ? c2 : sh(coat, -0.08)) + '"/>';
    if (fl) s += '<ellipse cx="222" cy="164" rx="44" ry="20" fill="' + sh(coat, 0.2) + '"/>';
    var wear = "";
    if (w) {
      if (w.kind === "sele") wear += '<path d="M166 196 Q214 222 260 200" fill="none" stroke="' + wc + '" stroke-width="11" stroke-linecap="round"/><path d="M214 160 L214 208" stroke="' + wc + '" stroke-width="9"/><circle cx="196" cy="198" r="5" fill="none" stroke="#9AA1A6" stroke-width="3"/>';
      if (w.kind === "halsband" || w.kind === "sele" || w.kind === "bandana" || w.kind === "bricka") wear += '<path d="M186 150 Q222 172 258 150" fill="none" stroke="' + (w.kind === "bricka" ? "#7A4B2A" : wc) + '" stroke-width="8" stroke-linecap="round"/>';
      if (w.kind === "halsband") wear += '<circle cx="222" cy="168" r="5.5" fill="#D9B44A"/>';
      if (w.kind === "bricka") wear += '<circle cx="222" cy="172" r="9" fill="' + wc + '" stroke="' + sh(wc, -0.3) + '" stroke-width="1.5"/>';
      if (w.kind === "bandana") wear += '<path d="M198 158 L246 158 L222 192Z" fill="' + wc + '"/><circle cx="222" cy="170" r="2.4" fill="' + sh(wc, 0.5) + '"/>';
      if (w.kind === "ruff") for (var i = 0; i < 7; i++) wear += '<circle cx="' + (186 + i * 12) + '" cy="' + (154 + Math.sin(i / 6 * Math.PI) * 14) + '" r="10" fill="#F6F3EC" stroke="#CFC9BC" stroke-width="1.5"/>';
      if (w.kind === "cape") s = '<path d="M196 150 Q120 170 108 262 L170 270 Q180 200 240 156Z" fill="' + wc + '"/>' + s;
    }
    var h = "";
    h += '<path d="M184 104 L188 56 L216 90Z M230 90 L258 56 L262 104Z" fill="' + (pat === "points" ? pt : coat) + '"/><path d="M191 94 L193 70 L207 88Z M239 88 L253 70 L255 94Z" fill="#E8A7A0" opacity=".8"/>';
    h += '<ellipse cx="222" cy="122" rx="44" ry="38" fill="' + coat + '"/>';
    if (pat === "points") h += '<ellipse cx="223" cy="128" rx="24" ry="20" fill="' + pt + '" opacity=".85"/>';
    if (pat === "tux") h += '<path d="M222 108 Q240 130 236 156 L208 156 Q204 130 222 108Z" fill="' + c2 + '"/>';
    if (pat === "tabby") h += '<path d="M222 86 v14 M210 88 l3 12 M234 88 l-3 12" stroke="' + dk + '" stroke-width="4" stroke-linecap="round"/>';
    h += '<ellipse cx="205" cy="120" rx="7" ry="8.5" fill="' + eye + '"/><ellipse cx="239" cy="120" rx="7" ry="8.5" fill="' + eye + '"/><ellipse cx="205" cy="120" rx="2.2" ry="6.5" fill="#1D1B1A"/><ellipse cx="239" cy="120" rx="2.2" ry="6.5" fill="#1D1B1A"/>';
    h += '<path d="M218 134 h8 l-4 5Z" fill="#D98C86"/><path d="M222 139 q-5 7 -11 3 M222 139 q5 7 11 3" fill="none" stroke="#2A2320" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';
    h += '<path d="M196 136 l-26 -4 M196 141 l-26 4 M248 136 l26 -4 M248 141 l26 4" stroke="' + (lum(coat) > 0.5 ? "#8A8279" : "#E9E4DA") + '" stroke-width="1.3" stroke-linecap="round"/>';
    if (w && w.kind === "cape") h += '<rect x="192" y="110" width="60" height="19" rx="9" fill="#1E2A44"/><ellipse cx="205" cy="120" rx="5" ry="5" fill="#fff"/><ellipse cx="239" cy="120" rx="5" ry="5" fill="#fff"/>';
    if (p.hat || (w && w.kind === "hatt")) h += '<path d="M202 88 L242 88 L222 40Z" fill="#F4C542"/><path d="M210 70 L234 70" stroke="#D9483B" stroke-width="5"/><circle cx="222" cy="40" r="6" fill="#D9483B"/>';
    var all = o.only === "wear" ? wear : s + wear + h, sc = o.scale || 1;
    if (sc !== 1) all = '<g transform="translate(' + (200 - 200 * sc) + " " + (280 - 280 * sc) + ") scale(" + sc + ')">' + all + "</g>";
    o.shw = o.shw || 95;
    return wrap(all, o);
  }
  function pet(p, o) { return (p && p.species === "katt") ? cat(p, o) : dog(p, o); }
  /* Tre fästpunkter i ritningens koordinater (400 x 320). Hund i profil: hals, manke, bröstets nederkant fram, svansrot.
     Katt framifrån: halsens mitt, vänster och höger axel i bilden. Kunden pekar ut samma tre punkter på sitt foto. */
  function anchors(p) {
    if (p && p.species === "katt") return [[222, 161], [166, 198], [262, 199]];
    var b = BREEDS[(p || {}).breed] || BREEDS.blandras;
    var G = 280, rx = 85 * b.L, cx = 182 - (b.L - 1) * 34, B = b.B, H = b.H, bb = G - H + 8, cy = bb - B, top = cy - B;
    var fx = cx + rx - 30, hcx = cx + rx + 16, hcy = top - 18 - (H > 60 ? 8 : 0);
    var nx0 = fx + 2, ny0 = cy - 6, nx1 = hcx - 10, ny1 = hcy + 12;
    return [[nx0 + (nx1 - nx0) * 0.62, ny0 + (ny1 - ny0) * 0.62], [fx + 8, top + 4], [fx + 8, bb - 4], [cx - rx + 8, cy - B * 0.45]];
  }

  /* ---------- PRODUKTER SOM INTE BÄRS ---------- */
  function txt(x, y, s, size, fill, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Bricolage Grotesque, system-ui, sans-serif" font-weight="700" font-size="' + size + '" fill="' + fill + '" ' + (extra || "") + ">" + esc(s) + "</text>"; }
  function sisal(x, y, h) {
    var q = '<rect x="' + x + '" y="' + y + '" width="22" height="' + h + '" fill="#D8C29A"/>';
    for (var i = y + 5; i < y + h; i += 8) q += '<line x1="' + x + '" y1="' + i + '" x2="' + (x + 22) + '" y2="' + (i + 3) + '" stroke="#B9A072" stroke-width="1.6"/>';
    return q;
  }
  function obj(kind, c, x) {
    c = c || "#A7A9A4"; x = x || {};
    var d = sh(c, -0.18), l = sh(c, 0.22), s = "", ink = lum(c) > 0.55 ? "#23302B" : "#FFFFFF";
    switch (kind) {
      case "klostrad":
        s += sisal(134, 118, 150) + sisal(252, 86, 116);
        s += '<rect x="104" y="268" width="196" height="12" rx="4" fill="' + d + '"/>';
        s += '<rect x="200" y="200" width="88" height="68" rx="8" fill="' + c + '"/><circle cx="244" cy="236" r="21" fill="' + sh(c, -0.5) + '"/>';
        s += '<rect x="108" y="176" width="112" height="12" rx="6" fill="' + c + '"/>';
        s += '<rect x="100" y="106" width="92" height="13" rx="6" fill="' + c + '"/>';
        s += '<path d="M208 86 q0 -22 14 -22 h78 q14 0 14 22Z" fill="' + d + '"/><rect x="204" y="78" width="114" height="14" rx="7" fill="' + c + '"/>';
        s += '<line x1="118" y1="188" x2="118" y2="222" stroke="#8A8279" stroke-width="1.5"/><circle cx="118" cy="228" r="7" fill="#D9483B"/>';
        break;
      case "klostrad-liten":
        s += sisal(189, 150, 120);
        s += '<rect x="128" y="268" width="144" height="12" rx="4" fill="' + d + '"/>';
        s += '<path d="M134 150 q0 -22 14 -22 h104 q14 0 14 22Z" fill="' + d + '"/><rect x="130" y="142" width="140" height="14" rx="7" fill="' + c + '"/>';
        s += '<line x1="256" y1="156" x2="256" y2="196" stroke="#8A8279" stroke-width="1.5"/><circle cx="256" cy="202" r="7" fill="#F4C542"/>';
        break;
      case "hylla":
        s += '<rect x="60" y="20" width="280" height="262" rx="10" fill="#000" opacity=".04"/>';
        [[84, 210, 120], [196, 150, 130], [98, 88, 110]].forEach(function (q) {
          s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="12" rx="6" fill="#C9A26B"/><rect x="' + (q[0] + 8) + '" y="' + (q[1] - 8) + '" width="' + (q[2] - 16) + '" height="9" rx="4.5" fill="' + c + '"/><path d="M' + (q[0] + 16) + " " + (q[1] + 12) + " l0 16 l16 -16Z M" + (q[0] + q[2] - 16) + " " + (q[1] + 12) + ' l0 16 l-16 -16Z" fill="#A8834F"/>';
        });
        s += '<path d="M204 216 Q160 180 204 162" fill="none" stroke="#C9A26B" stroke-width="8" stroke-linecap="round" opacity=".0"/>';
        break;
      case "badd":
        s += '<ellipse cx="200" cy="246" rx="126" ry="36" fill="' + d + '"/><ellipse cx="200" cy="232" rx="126" ry="40" fill="' + c + '"/><ellipse cx="200" cy="236" rx="88" ry="24" fill="' + l + '"/><path d="M130 232 q70 22 140 0" fill="none" stroke="' + d + '" stroke-width="2" opacity=".5"/>';
        break;
      case "skal":
        s += '<path d="M112 196 L288 196 L268 262 Q200 276 132 262Z" fill="' + c + '"/><ellipse cx="200" cy="196" rx="88" ry="13" fill="' + l + '"/><ellipse cx="200" cy="197" rx="74" ry="8.5" fill="' + sh(c, -0.4) + '"/>';
        if (x.text) s += txt(200, 246, x.text.slice(0, 12), x.text.length > 8 ? 22 : 28, ink, 'style="letter-spacing:.04em"');
        break;
      case "bricka":
        var sp = x.shape || "rund", m = c, e = sh(m, lum(m) > 0.4 ? -0.5 : 0.6);
        if (sp === "rund") s += '<circle cx="200" cy="176" r="82" fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"/>';
        if (sp === "ben") s += '<g fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"><rect x="112" y="132" width="176" height="88" rx="18"/><circle cx="110" cy="140" r="30"/><circle cx="110" cy="212" r="30"/><circle cx="290" cy="140" r="30"/><circle cx="290" cy="212" r="30"/></g><rect x="100" y="134" width="200" height="84" rx="18" fill="' + m + '"/>';
        if (sp === "hjarta") s += '<path d="M200 266 C110 206 96 150 128 118 C156 92 190 108 200 132 C210 108 244 92 272 118 C304 150 290 206 200 266Z" fill="' + m + '" stroke="' + sh(m, -0.2) + '" stroke-width="3"/>';
        s += '<circle cx="200" cy="' + (sp === "ben" ? 112 : sp === "hjarta" ? 120 : 108) + '" r="9" fill="none" stroke="' + sh(m, -0.3) + '" stroke-width="4"/>';
        s += txt(200, sp === "hjarta" ? 176 : 172, (x.text || "DORIS").slice(0, 12), (x.text || "DORIS").length > 8 ? 24 : 32, e, 'style="letter-spacing:.06em"');
        s += txt(200, sp === "hjarta" ? 204 : 204, (x.text2 || "070 000 00 00").slice(0, 16), 17, e, 'font-weight="500"');
        break;
      case "poster": case "canvas": case "mugg":
        var st = x.style || "renassans", bgc = { renassans: "#2E2A26", akvarell: "#EAF1EE", superhjalte: "#F4C542" }[st];
        var inner = x.petSvg || "";
        var deco = st === "akvarell" ? '<circle cx="160" cy="130" r="70" fill="#BFD8E6" opacity=".7"/><circle cx="250" cy="190" r="60" fill="#F3C9B5" opacity=".6"/><circle cx="210" cy="90" r="40" fill="#CFE3C4" opacity=".7"/>' : st === "superhjalte" ? '<path d="M200 160 L60 20 L120 20Z M200 160 L340 20 L280 20Z M200 160 L20 140 L20 200Z M200 160 L380 140 L380 200Z M200 160 L160 320 L240 320Z" fill="#fff" opacity=".35"/>' : '<ellipse cx="200" cy="170" rx="120" ry="140" fill="#5A4A3A" opacity=".55"/>';
        if (kind === "mugg") {
          s += '<path d="M262 140 h30 q26 0 26 34 t-26 34 h-30" fill="none" stroke="#E9E6DF" stroke-width="16"/><rect x="118" y="104" width="150" height="160" rx="16" fill="#F6F4EE" stroke="#D9D5CB" stroke-width="2"/>';
          s += '<svg x="128" y="124" width="130" height="104" viewBox="0 0 400 320"><rect width="400" height="320" rx="20" fill="' + bgc + '"/>' + deco + inner + "</svg>";
        } else {
          var fw = kind === "canvas" ? 0 : 9, fx0 = kind === "canvas" ? 92 : 112, fwid = kind === "canvas" ? 216 : 176;
          s += '<rect x="' + (fx0 + 6) + '" y="36" width="' + fwid + '" height="232" fill="#000" opacity=".12"/>';
          s += '<svg x="' + fx0 + '" y="28" width="' + fwid + '" height="232" viewBox="40 0 320 320" preserveAspectRatio="xMidYMid slice"><rect x="0" width="400" height="320" fill="' + bgc + '"/>' + deco + inner + "</svg>";
          if (fw) s += '<rect x="' + fx0 + '" y="28" width="' + fwid + '" height="232" fill="none" stroke="' + (st === "renassans" ? "#B8923F" : "#2B2B2E") + '" stroke-width="' + fw + '"/>';
        }
        break;
      case "pase":
        s += '<path d="M138 84 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 V258 q0 12 -12 12 H150 q-12 0 -12 -12Z" fill="' + c + '"/><rect x="138" y="96" width="124" height="6" fill="' + d + '"/><circle cx="200" cy="180" r="40" fill="' + l + '"/>';
        s += '<g fill="' + d + '"><ellipse cx="200" cy="190" rx="14" ry="11"/><circle cx="182" cy="176" r="6"/><circle cx="194" cy="166" r="6"/><circle cx="208" cy="166" r="6"/><circle cx="219" cy="176" r="6"/></g>';
        break;
      case "ben":
        s += '<g transform="rotate(-18 200 200)" fill="' + c + '"><rect x="120" y="182" width="160" height="34" rx="12"/><circle cx="118" cy="182" r="20"/><circle cx="118" cy="216" r="20"/><circle cx="282" cy="182" r="20"/><circle cx="282" cy="216" r="20"/></g><g transform="rotate(8 200 240)" fill="' + d + '"><rect x="150" y="238" width="130" height="26" rx="10"/><circle cx="148" cy="240" r="15"/><circle cx="148" cy="262" r="15"/><circle cx="282" cy="240" r="15"/><circle cx="282" cy="262" r="15"/></g>';
        break;
      case "rulle":
        [[130, 0], [184, 1], [238, 0]].forEach(function (q) { s += '<rect x="' + q[0] + '" y="' + (190 - q[1] * 14) + '" width="44" height="' + (88 + q[1] * 14) + '" fill="' + (q[1] ? c : d) + '"/><ellipse cx="' + (q[0] + 22) + '" cy="' + (190 - q[1] * 14) + '" rx="22" ry="7" fill="' + l + '"/><ellipse cx="' + (q[0] + 22) + '" cy="' + (190 - q[1] * 14) + '" rx="7" ry="2.4" fill="' + sh(c, -0.45) + '"/><ellipse cx="' + (q[0] + 22) + '" cy="278" rx="22" ry="6" fill="' + (q[1] ? c : d) + '"/>'; });
        break;
      case "sack":
        s += '<path d="M128 92 h144 l10 176 q0 10 -10 10 H128 q-10 0 -10 -10Z" fill="' + c + '"/><path d="M128 92 h144 l-6 -20 h-132Z" fill="' + d + '"/><rect x="146" y="140" width="108" height="84" rx="8" fill="' + l + '"/>' + txt(200, 176, "KLUMP", 22, sh(c, -0.5)) + txt(200, 204, "10 l", 18, sh(c, -0.5), 'font-weight="500"');
        break;
      case "burk":
        s += '<ellipse cx="200" cy="262" rx="74" ry="16" fill="' + d + '"/><rect x="126" y="214" width="148" height="48" fill="' + c + '"/><ellipse cx="200" cy="214" rx="74" ry="16" fill="' + l + '"/><ellipse cx="200" cy="214" rx="58" ry="11" fill="#F3E7C4"/>';
        break;
      case "boll":
        s += '<circle cx="200" cy="216" r="62" fill="' + c + '"/><path d="M140 204 q60 -34 120 0 M144 240 q56 28 112 0" fill="none" stroke="' + l + '" stroke-width="7"/><circle cx="200" cy="216" r="10" fill="' + sh(c, -0.45) + '"/><circle cx="168" cy="184" r="6" fill="' + sh(c, -0.45) + '"/><circle cx="234" cy="246" r="6" fill="' + sh(c, -0.45) + '"/>';
        break;
      case "rep":
        s += '<path d="M96 252 C150 150 250 290 304 176" fill="none" stroke="' + c + '" stroke-width="22" stroke-linecap="round"/><path d="M96 252 C150 150 250 290 304 176" fill="none" stroke="' + l + '" stroke-width="22" stroke-dasharray="10 14" stroke-linecap="butt"/><circle cx="100" cy="246" r="20" fill="' + d + '"/><circle cx="300" cy="182" r="20" fill="' + d + '"/>';
        break;
      case "vippa":
        s += '<line x1="104" y1="268" x2="262" y2="96" stroke="#8A6A45" stroke-width="6" stroke-linecap="round"/><path d="M262 96 q20 30 40 36" fill="none" stroke="#8A8279" stroke-width="1.6"/><ellipse cx="312" cy="150" rx="12" ry="30" transform="rotate(-20 312 150)" fill="' + c + '"/><ellipse cx="330" cy="142" rx="10" ry="26" transform="rotate(10 330 142)" fill="' + l + '"/><ellipse cx="296" cy="146" rx="9" ry="24" transform="rotate(-45 296 146)" fill="#F4C542"/>';
        break;
      case "matta":
        s += '<path d="M96 276 L134 196 H266 L304 276Z" fill="' + c + '"/>';
        for (var r = 0; r < 4; r++) for (var q = 0; q < 7; q++) s += '<circle cx="' + (126 + r * -6 + q * (20 + r * 2.2)) + '" cy="' + (210 + r * 17) + '" r="' + (3.2 + r * 0.5) + '" fill="' + d + '"/>';
        break;
      case "paket":
        s += '<rect x="122" y="150" width="156" height="120" rx="8" fill="' + c + '"/><rect x="114" y="128" width="172" height="34" rx="8" fill="' + l + '"/><rect x="190" y="128" width="20" height="142" fill="#F4C542"/><path d="M200 128 C170 86 140 110 200 128 C260 110 230 86 200 128Z" fill="#F4C542"/>';
        break;
    }
    return s;
  }
  function object(kind, c, x, o) { o = o || {}; o.shw = o.shw || 120; if (kind === "hylla" || kind === "poster" || kind === "canvas") o.noShadow = true; return wrap(obj(kind, c, x), o); }

  return { dog: dog, cat: cat, pet: pet, anchors: anchors, obj: obj, object: object, BREEDS: BREEDS, CATS: CATS, COATS: COATS, sh: sh, lum: lum, esc: esc };
})();
