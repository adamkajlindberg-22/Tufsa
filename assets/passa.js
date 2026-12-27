/* Tufsa – passformen i Provrummet: plagget som det ser ut när det sitter på, format efter husdjuret på kundens eget foto.
   Varje plagg ligger på arket plagg-pa.webp med sina veck, spännen och skuggor. Kunden drar några prickar till
   skuldror, bröst, mage och svansrot, och plagget böjs så att det följer dem. Prickarna sparas med fotot, så nästa
   plagg sitter rätt direkt. Allt räknas i webbläsaren: fotot skickas ingenstans.
   Ett nytt plagg läggs till med verktyg/plagg-pa.py och en rad i ARK. */
(function () {
  "use strict";
  var IMG = T.IMG, D = T.D, prod = T.prod;
  /* ARK: x, y, bredd, höjd på arket, sedan läge och storlek på mallfotot, sist plaggets grundfärg (linjär rgb) */
  var ARK = {
    "skur-regnjacka": [0, 0, 771, 525, 363, 207, 897, 610, 0.7029, 0.433, 0.0378],
    "mys-fleece": [775, 0, 712, 458, 454, 244, 828, 533, 0.4779, 0.3332, 0.2339],
    "rimfrost-tacke": [0, 529, 765, 419, 397, 231, 890, 487, 0.0443, 0.0605, 0.0373],
    "tur-kattsele": [769, 529, 343, 390, 386, 551, 399, 454, 0.1172, 0.0125, 0.0122],
    "sval-kylvast": [0, 952, 625, 344, 505, 306, 727, 400, 0.3936, 0.4773, 0.5501],
    "nord-sele": [629, 952, 319, 341, 855, 306, 371, 396, 0.0267, 0.0374, 0.0166],
    "stig-sele": [952, 952, 308, 332, 870, 312, 358, 386, 0.4293, 0.1907, 0.0261],
    "syns-vast": [0, 1300, 577, 330, 552, 304, 671, 384, 0.7416, 0.8107, 0.1106],
    "glad-bandana": [581, 1300, 243, 278, 988, 270, 282, 323, 0.1155, 0.0073, 0.0089],
    "fjall-halsband": [828, 1300, 187, 190, 1060, 256, 217, 221, 0.0192, 0.0358, 0.0148],
    "pling-halsband": [1019, 1300, 254, 156, 451, 527, 295, 181, 0.12, 0.0144, 0.0124],
    "bjork-halsband": [820, 1634, 224, 236, 1040, 225, 260, 275, 0.1985, 0.0657, 0.0243]
  };
  /* samma plagg framifrån, gjorda av produktbilderna och utlagda på mallen "fram" */
  var ARKF = {
    "stig-sele": [1116, 529, 428, 386, 232, 321, 535, 482],
    "bjork-halsband": [1277, 1300, 357, 159, 279, 322, 442, 197],
    "fjall-halsband": [1277, 1460, 356, 126, 280, 338, 441, 156, 0.0046, 0.0134, 0.005],
    "nord-sele": [0, 1634, 395, 443, 254, 371, 494, 554],
    "glad-bandana": [400, 1634, 420, 419, 242, 340, 525, 524]
  };
  /* småsaker som hänger i halsbandet ritas med produktbilden själv: vänster kant, överkant och bredd på mallen */
  var KLIPP = { lampa: { hund: [1190, 432, 88], fram: [452, 398, 96] }, bricka: { hund: [1207, 446, 66], fram: [456, 446, 88] } };
  /* varje färg så som den ser ut på produktbilden (linjär rgb) */
  var FARG = {
    "nord-sele": [[0.0122, 0.0249, 0.012], [0.2666, 0.0181, 0.0099], [0.0256, 0.0617, 0.0858], [0.4712, 0.2039, 0.0166]],
    "stig-sele": [[0.5375, 0.2483, 0.0271], [0.2344, 0.0948, 0.2291], [0.0141, 0.0169, 0.0203]],
    "bjork-halsband": [[0.1985, 0.0657, 0.0243], [0.3395, 0.1312, 0.0348], [0.014, 0.0159, 0.0197]],
    "fjall-halsband": [[0.0121, 0.0278, 0.0146], [0.2805, 0.0414, 0.024], [0.028, 0.1083, 0.1872], [0.331, 0.2359, 0.0289], [0.0099, 0.0114, 0.0138]],
    "rimfrost-tacke": [[0.0133, 0.0217, 0.013], [0.3022, 0.0646, 0.0175], [0.012, 0.0135, 0.0162]],
    "mys-fleece": [[0.401, 0.319, 0.2395], [0.1961, 0.0796, 0.1975], [0.0218, 0.1146, 0.2101]],
    "skur-regnjacka": [[0.6216, 0.3741, 0.0214], [0.0321, 0.1546, 0.274], [0.1596, 0.2038, 0.0493]],
    "sval-kylvast": [[0.2678, 0.3919, 0.5319]],
    "glad-bandana": [[0.1707, 0.0129, 0.0188], [0.5224, 0.302, 0.0217], [0.0244, 0.1224, 0.2196], [0.5653, 0.2788, 0.3074], [0.0122, 0.0884, 0.0568]],
    "syns-vast": [[0.5545, 0.6987, 0.0453], [0.7421, 0.2142, 0.0211]],
    "tur-kattsele": [[0.1264, 0.0126, 0.0169], [0.0296, 0.1239, 0.2212], [0.0118, 0.0135, 0.0165]],
    "pling-halsband": [[0.1175, 0.0119, 0.0169], [0.0163, 0.093, 0.0637], [0.4633, 0.3063, 0.0288], [0.4744, 0.2699, 0.2855]]
  };
  /* mallfotona som plaggen är hämtade från, och var prickarna sitter på dem */
  var MALL = {
    hund: { w: 1600, h: 1067, ram: [170, 135, 1480, 960], ljus: [0.549, 0.361, 0.223], pkt: { nackT: [1078, 272], nackB: [1250, 452], manke: [962, 328], svans: [405, 385], bringa: [1213, 488], mage: [945, 676] } },
    katt: { w: 1197, h: 1600, ram: [310, 240, 890, 1490], ljus: [0.5, 0.36, 0.23], pkt: { halsV: [442, 592], halsH: [752, 592], brost: [602, 966] } },
    /* hunden framifrån, och katten från sidan (bara halsband) */
    fram: { w: 1000, h: 1300, ram: [-60, -220, 1060, 1300], ljus: [0.4, 0.36, 0.31], pkt: { halsV: [300, 400], halsH: [700, 400], brost: [500, 900] } },
    kattsida: { w: 1197, h: 1600, ram: [310, 240, 890, 1490], ljus: [0.5, 0.36, 0.23], pkt: { halsV: [442, 592], halsH: [752, 592] } }
  };
  var NAMN = { nackT: "Nacke", nackB: "Strupe", manke: "Skuldror", svans: "Svansrot", bringa: "Bröst", mage: "Mage", halsV: "Hals", halsH: "Hals", brost: "Bröst" };
  var ORD = { nackT: "nacken", nackB: "strupen", manke: "skuldrorna", svans: "svansroten", bringa: "bröstet", mage: "magen bakom frambenet", halsV: "halsens ena sida", halsH: "halsens andra sida", brost: "bröstet" };
  var KIND = { halsband: ["nackT", "nackB"], bandana: ["nackT", "nackB"], lampa: ["nackT", "nackB"], bricka: ["nackT", "nackB"], sele: ["manke", "bringa", "mage"] }, KATT = { halsband: ["halsV", "halsH"], bandana: ["halsV", "halsH"], lampa: ["halsV", "halsH"], bricka: ["halsV", "halsH"], sele: ["halsV", "halsH", "brost"] };

  /* ---------- vilka plagg, vilka prickar ---------- */
  /* vyn är "hund" (från sidan), "fram" (hunden framifrån), "katt" (framifrån) eller "kattsida".
     p.pa: butikens egna varor, en genomskinlig bild per färg i mallfotots storlek (metafältet tufsa.sitter_pa) */
  function vy(art, v) { return art === "katt" ? v ? "kattsida" : "katt" : v ? "fram" : "hund"; }
  function kalla(p, sp) {
    if (!p) return null; var katt = /^katt/.test(sp), k = KLIPP[p.kind], egen = p.pa && p.pa.length;
    if (p.a !== "alla" && (p.a === "katt") !== katt) return null;
    if (sp === "kattsida") return p.a === "katt" && p.kind === "halsband" && (ARK[p.id] || egen) ? { typ: egen ? "egen" : "ark", mall: "katt" } : null;
    if (sp === "hund" || p.a === "katt") { if (egen) return { typ: "egen", mall: sp }; if (ARK[p.id]) return { typ: "ark", mall: sp }; }
    else if (ARKF[p.id]) return { typ: "fram", mall: "fram" };
    return k && T.cut(p, 0) ? { typ: "klipp", mall: sp === "hund" ? "hund" : "fram", r: k[sp === "hund" ? "hund" : "fram"] } : null;
  }
  function har(p, sp) { return !!kalla(p, sp); }
  function prickar(ids, sp) {
    var ut = []; ids.forEach(function (id) { var p = prod(id); (sp !== "hund" ? KATT[p.kind] || KATT.sele : KIND[p.kind] || (/tacke|regn/.test(p.kind) ? ["nackT", "manke", "svans", "bringa", "mage"] : ["manke", "svans", "bringa", "mage"])).forEach(function (k) { if (ut.indexOf(k) < 0) ut.push(k); }); });
    var o = Object.keys(MALL[sp].pkt); return ut.filter(function (k) { return MALL[sp].pkt[k]; }).sort(function (a, b) { return o.indexOf(a) - o.indexOf(b); });
  }

  /* ---------- böjningen: följ prickarna, håll formen däremellan (moving least squares, likformig) ---------- */
  function mls(fr, to, x, y) {
    var n = fr.length, i, w, W = 0, px = 0, py = 0, qx = 0, qy = 0, ws = [];
    if (n === 1) return [x + to[0][0] - fr[0][0], y + to[0][1] - fr[0][1]];
    for (i = 0; i < n; i++) { var dx = fr[i][0] - x, dy = fr[i][1] - y, d = dx * dx + dy * dy; if (d < 1e-9) return [to[i][0], to[i][1]]; w = 1 / Math.pow(d, 1.15); ws.push(w); W += w; px += w * fr[i][0]; py += w * fr[i][1]; qx += w * to[i][0]; qy += w * to[i][1]; }
    px /= W; py /= W; qx /= W; qy /= W;
    var a = 0, b = 0, m = 0;
    for (i = 0; i < n; i++) { var ax = fr[i][0] - px, ay = fr[i][1] - py, bx = to[i][0] - qx, by = to[i][1] - qy; w = ws[i]; m += w * (ax * ax + ay * ay); a += w * (ax * bx + ay * by); b += w * (ax * by - ay * bx); }
    a /= m; b /= m; var vx = x - px, vy = y - py;
    return [a * vx - b * vy + qx, b * vx + a * vy + qy];
  }
  /* mallens punkt i fotots bildpunkter, innan kunden rört något: husdjuret fyller det mesta av bilden */
  function grund(sp, W, H, f) {
    var M = MALL[sp], r = M.ram, k = Math.min(W * .86 / (r[2] - r[0]), H * .9 / (r[3] - r[1])), cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
    return function (q) { return [W / 2 + (f ? -1 : 1) * (q[0] - cx) * k, H * .52 + (q[1] - cy) * k]; };
  }
  /* alla prickar i fotot (0–1). De kunden inte har dragit i följer med de andra. */
  function lagen(sp, W, H, pk) {
    var M = MALL[sp], g = grund(sp, W, H, sp !== "fram" && pk && pk.f), ut = {}, rort = Object.keys(pk && pk.p || {}).filter(function (k) { return M.pkt[k]; });
    var fr = rort.map(function (k) { return g(M.pkt[k]); }), to = rort.map(function (k) { return [pk.p[k][0] * W, pk.p[k][1] * H]; });
    Object.keys(M.pkt).forEach(function (k) { var i = rort.indexOf(k), q = i >= 0 ? to[i] : rort.length ? mls(fr, to, g(M.pkt[k])[0], g(M.pkt[k])[1]) : g(M.pkt[k]); ut[k] = [q[0] / W, q[1] / H]; });
    return ut;
  }

  /* ---------- plaggets bild i rätt färg, med förmultiplicerad alfa ---------- */
  var ark = null, LAG = {}, LIN = new Float32Array(256), SR = new Uint8ClampedArray(4096);
  for (var i0 = 0; i0 < 256; i0++) { var v0 = i0 / 255; LIN[i0] = v0 <= .04045 ? v0 / 12.92 : Math.pow((v0 + .055) / 1.055, 2.4); }
  for (i0 = 0; i0 < 4096; i0++) { v0 = i0 / 4095; SR[i0] = 255 * (v0 <= .0031308 ? v0 * 12.92 : 1.055 * Math.pow(v0, 1 / 2.4) - .055); }
  function hexlin(h) { return [1, 3, 5].map(function (i) { return LIN[parseInt(h.slice(i, i + 2), 16)]; }); }
  function lum(c) { return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function ladda() {
    return ark || (ark = new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { ark = null; rej(new Error("arket")); }; im.src = IMG + "plagg-pa.webp" + (document.documentElement.hasAttribute("data-rot") ? "?v=73" : ""); /* nya mått i ARK och ARKF kräver nytt nummer, annars kan en gammal bild ligga kvar i appen */ }));
  }
  /* Färgbytet behåller tygets ljus och skugga och rör inte spännen, foder och reflexer, som har en annan kulör. */
  function farga(d, bas, t, allt, hi) {
    var lader = hi === 1; hi = .975;
    var bl = lum(bas), nb = Math.hypot(bas[0], bas[1], bas[2]), tl = Math.max(.006, lum(t)), g = tl > bl * 2.5 ? .72 : 1, i, n = d.length;
    for (i = 0; i < n; i += 4) {
      if (d[i + 3] < 6) continue;
      var r = LIN[d[i]], q = LIN[d[i + 1]], b = LIN[d[i + 2]], l = .2126 * r + .7152 * q + .0722 * b, m = Math.sqrt(r * r + q * q + b * b), w = 1;
      if (!allt) { var c = m ? (r * bas[0] + q * bas[1] + b * bas[2]) / (m * nb) : 1; w = c > hi ? 1 : c < hi - .045 ? 0 : (c - hi) / .045 + 1; if (l < bl * .12) w = 1; else if (l > bl * 4) w *= Math.max(0, 1 - (l / bl - 4) / 2.5); }
      if (lader) w = Math.max(0, Math.min(1, (.66 - q / (r + 1e-4)) / .16)); /* mässing och söm är gulare än lädret */
      if (allt === 2 && l > bl * 3) { var hg = Math.max(r, q, b), lg = Math.min(r, q, b); if (hg - lg < hg * .3) w = 0; }
      if (!w) continue;
      var s = Math.pow(l / bl, g), R = t[0] * s, G = t[1] * s, B = t[2] * s;
      d[i] = SR[Math.min(4095, (r + (R - r) * w) * 4095) | 0]; d[i + 1] = SR[Math.min(4095, (q + (G - q) * w) * 4095) | 0]; d[i + 2] = SR[Math.min(4095, (b + (B - b) * w) * 4095) | 0];
    }
  }
  function lager(pid, ci, sp) {
    var p = prod(pid), q = kalla(p, sp), key = pid + "|" + ci + "|" + (q && q.typ); if (!q) return Promise.reject(new Error("vyn")); if (LAG[key]) return Promise.resolve(LAG[key]);
    if (q.typ === "egen") return egenLager(key, p.pa[ci] || p.pa[0], q.mall);
    if (q.typ === "klipp") {
      if (p.kind !== "bricka" || !T.brickBild) return klippLager(key + "|" + q.mall, T.cut(p, ci) || T.cut(p, 0), q);
      var nm = T.brickNamn ? T.brickNamn() : ""; return T.brickBild(ci, nm).then(function (u) { return klippLager(key + "|" + q.mall + "|" + nm, u, q); });
    }
    return ladda().then(function (im) {
      if (LAG[key]) return LAG[key];
      var a = (q.typ === "fram" ? ARKF : ARK)[pid], c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); c.width = a[2]; c.height = a[3]; x.drawImage(im, -a[0], -a[1]);
      var d = x.getImageData(0, 0, a[2], a[3]); if (ci && p.col[ci]) { farga(d.data, a.length > 8 ? a.slice(8) : FARG[pid][0], (FARG[pid] || [])[ci] || hexlin(p.col[ci].hex), pid === "fjall-halsband" && q.typ === "fram" ? 2 : /^(mys-fleece|glad-bandana)$/.test(pid), pid === "bjork-halsband" ? 1 : 0); x.putImageData(d, 0, 0); }
      return (LAG[key] = steg(c, d, { mall: q.mall, x: a[4], y: a[5], w: a[6], h: a[7] }));
    });
  }
  /* produktbilden rakt av, med en mjuk skugga mot pälsen */
  function klippLager(key, src, q) {
    if (LAG[key]) return Promise.resolve(LAG[key]);
    return new Promise(function (res, rej) {
      var im = new Image(); if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) im.crossOrigin = "anonymous"; im.onerror = function () { rej(new Error("plagget")); };
      im.onload = function () {
        var W = Math.min(420, im.naturalWidth), H = Math.round(W * im.naturalHeight / im.naturalWidth), m = Math.round(W * .12), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), k = q.r[2] / W; c.width = W + 2 * m; c.height = H + 2 * m;
        x.shadowColor = "rgba(20,14,8,.5)"; x.shadowBlur = m * .7; x.shadowOffsetY = m * .3; x.drawImage(im, m, m, W, H);
        try { res(LAG[key] = steg(c, x.getImageData(0, 0, c.width, c.height), { mall: q.mall, x: q.r[0] - m * k, y: q.r[1] - m * k, w: c.width * k, h: c.height * k })); } catch (e) { rej(e); }
      };
      im.src = src;
    });
  }
  function steg(c, d, o1) {
      var niv = [platt(d)]; /* mindre kopior, så att plagget blir jämnt även i små bilder */
      for (var k = 2; k <= 8; k *= 2) { var o = document.createElement("canvas"), y = o.getContext("2d"); o.width = Math.max(1, Math.round(c.width / k)); o.height = Math.max(1, Math.round(c.height / k)); y.imageSmoothingQuality = "high"; y.drawImage(c, 0, 0, o.width, o.height); niv.push(platt(y.getImageData(0, 0, o.width, o.height))); }
      o1.niv = niv; return o1;
  }
  /* bilden beskärs till plagget, så att det går lika fort som med arket */
  function egenLager(key, src, sp) {
    return new Promise(function (res, rej) {
      var im = new Image(), M = MALL[sp]; if (/^https?:/.test(src) && src.indexOf(location.origin) !== 0) im.crossOrigin = "anonymous"; im.onerror = function () { rej(new Error("plagget")); };
      im.onload = function () {
        var W = Math.min(1400, im.naturalWidth), H = Math.round(W * im.naturalHeight / im.naturalWidth), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), i, j; c.width = W; c.height = H; x.drawImage(im, 0, 0, W, H);
        try { var d = x.getImageData(0, 0, W, H).data; } catch (e) { rej(e); return; }
        var x0 = W, y0 = H, x1 = 0, y1 = 0; for (j = 0; j < H; j += 2) for (i = 0; i < W; i += 2) if (d[(j * W + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
        if (x1 <= x0 || y1 <= y0) { rej(new Error("tom")); return; }
        x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(W, x1 + 4); y1 = Math.min(H, y1 + 4);
        var o = document.createElement("canvas"), y = o.getContext("2d", { willReadFrequently: true }), k = M.w / W; o.width = x1 - x0; o.height = y1 - y0; y.drawImage(c, -x0, -y0); res(LAG[key] = steg(o, y.getImageData(0, 0, o.width, o.height), { mall: sp, x: x0 * k, y: y0 * k, w: (x1 - x0) * k, h: (y1 - y0) * k }));
      };
      im.src = src;
    });
  }
  function platt(d) { var a = d.data, i; for (i = 0; i < a.length; i += 4) { var k = a[i + 3] / 255; a[i] *= k; a[i + 1] *= k; a[i + 2] *= k; } return { w: d.width, h: d.height, d: a }; }

  /* ---------- fotots ljus: samma ljushet och färgton på plagget ---------- */
  function ljus(foto, sp) {
    var q = document.createElement("canvas"), z = q.getContext("2d"), s = [0, 0, 0], m = MALL[sp].ljus, d, i; q.width = q.height = 24; z.drawImage(foto, 0, 0, 24, 24);
    try { d = z.getImageData(0, 0, 24, 24).data; } catch (e) { return [1, 1, 1]; }
    for (i = 0; i < d.length; i += 4) { s[0] += LIN[d[i]]; s[1] += LIN[d[i + 1]]; s[2] += LIN[d[i + 2]]; } s = s.map(function (v) { return v / 576; });
    var l = Math.min(1.25, Math.max(.5, Math.pow(lum(s) / lum(m), .4)));
    return s.map(function (v, j) { return l * Math.min(1.07, Math.max(.93, Math.pow(v / lum(s) / (m[j] / lum(m)), .14))); });
  }

  /* ---------- rita: plaggen i lager, som en genomskinlig bild i fotots storlek ---------- */
  function rita(ut, ls, sp, pk, gain) {
    var W = ut.width, H = ut.height, x = ut.getContext("2d"), L = lagen(sp, W, H, pk), f = sp !== "fram" && pk && pk.f; x.clearRect(0, 0, W, H);
    ls.forEach(function (l) {
      /* baklänges: för varje punkt i fotot, var på mallen sitter den? */
      var M = MALL[l.mall], nam = Object.keys(M.pkt).filter(function (k) { return L[k]; }), till = nam.map(function (k) { return f ? [M.w - M.pkt[k][0], M.pkt[k][1]] : M.pkt[k]; }), fran = nam.map(function (k) { return [L[k][0] * W, L[k][1] * H]; });
      /* rutan i fotot som plagget kan nå */
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i, j, bx = f ? M.w - l.x - l.w : l.x;
      for (i = 0; i <= 8; i++) for (j = 0; j <= 8; j++) { var q = mls(till, fran, bx + l.w * i / 8, l.y + l.h * j / 8); x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      var mx = (x1 - x0) * .06, my = (y1 - y0) * .06; x0 = Math.max(0, Math.floor(x0 - mx)); y0 = Math.max(0, Math.floor(y0 - my)); x1 = Math.min(W, Math.ceil(x1 + mx)); y1 = Math.min(H, Math.ceil(y1 + my)); var w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
      var k = l.w / Math.max(1, (x1 - x0)) * (l.niv[0].w / l.w), n = l.niv[k > 5.5 ? 3 : k > 2.8 ? 2 : k > 1.45 ? 1 : 0], S = n.d, sw = n.w, sh = n.h, sx = sw / l.w, sy = sh / l.h;
      var o = x.createImageData(w, h), O = o.data, st = 12, cw = Math.ceil(w / st) + 1, ch = Math.ceil(h / st) + 1, G = new Float32Array(cw * ch * 2);
      for (j = 0; j < ch; j++) for (i = 0; i < cw; i++) { var t = mls(fran, till, x0 + i * st + .5, y0 + j * st + .5), tx = f ? M.w - t[0] : t[0]; G[(j * cw + i) * 2] = (tx - l.x) * sx - .5; G[(j * cw + i) * 2 + 1] = (t[1] - l.y) * sy - .5; }
      for (j = 0; j < h; j++) {
        var gj = j / st | 0, v = j / st - gj;
        for (i = 0; i < w; i++) {
          var gi = i / st | 0, u = i / st - gi, a = (gj * cw + gi) * 2, b = a + 2, c = a + cw * 2, d = c + 2, e1 = (1 - u) * (1 - v), e2 = u * (1 - v), e3 = (1 - u) * v, e4 = u * v;
          var X = G[a] * e1 + G[b] * e2 + G[c] * e3 + G[d] * e4, Y = G[a + 1] * e1 + G[b + 1] * e2 + G[c + 1] * e3 + G[d + 1] * e4; if (X < 0 || Y < 0 || X >= sw - 1 || Y >= sh - 1) continue;
          var xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, s = (yi * sw + xi) * 4, s2 = s + sw * 4, w1 = (1 - fx) * (1 - fy), w2 = fx * (1 - fy), w3 = (1 - fx) * fy, w4 = fx * fy;
          var A = S[s + 3] * w1 + S[s + 7] * w2 + S[s2 + 3] * w3 + S[s2 + 7] * w4; if (A < 1) continue;
          var z = (j * w + i) * 4, inv = 255 / A;
          O[z] = (S[s] * w1 + S[s + 4] * w2 + S[s2] * w3 + S[s2 + 4] * w4) * inv * gain[0]; O[z + 1] = (S[s + 1] * w1 + S[s + 5] * w2 + S[s2 + 1] * w3 + S[s2 + 5] * w4) * inv * gain[1]; O[z + 2] = (S[s + 2] * w1 + S[s + 6] * w2 + S[s2 + 2] * w3 + S[s2 + 6] * w4) * inv * gain[2]; O[z + 3] = A;
        }
      }
      var tmp = rita.t || (rita.t = document.createElement("canvas")); tmp.width = w; tmp.height = h; tmp.getContext("2d").putImageData(o, 0, 0); x.drawImage(tmp, x0, y0);
    });
  }

  /* färdig bild: fotot med plaggen på */
  function bild(foto, its, sp, pk, max) {
    var W = foto.naturalWidth || foto.width, H = foto.naturalHeight || foto.height, k = Math.min(1, max / Math.max(W, H)), c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k);
    return Promise.all(its.map(function (it) { return lager(it.pid, it.ci, sp); })).then(function (ls) { var x = c.getContext("2d"), o = document.createElement("canvas"); o.width = c.width; o.height = c.height; x.imageSmoothingQuality = "high"; x.drawImage(foto, 0, 0, c.width, c.height); rita(o, ls, sp, pk, ljus(foto, sp)); x.drawImage(o, 0, 0); return c; });
  }

  /* ---------- Tufsa hittar rätt: prickarna sätts av sig själva ----------
     En liten modell (assets/pose) letar upp ansikte, nacke, skuldror och svansrot i webbläsaren. Mallfotots prickar
     följer med dit, och läggs sedan ut mot kroppens kant. Fotot skickas ingenstans; bara modellen hämtas, en gång. */
  var FASTE = { hund: { ansikte: [1405, 221], nacke: [1129, 389], svans: [456, 389], skuldra: [1022, 653] }, katt: { ansikte: [609, 438], nacke: [625, 658], skuldra: [598, 958] } };
  /* en punkt inne i kroppen för varje prick: kanten söks från den och utåt */
  var INNE = { hund: { nackT: [1130, 350], nackB: [1150, 400], manke: [980, 440], svans: [480, 470], bringa: [1090, 500], mage: [930, 540] }, katt: { halsV: [600, 592], halsH: [600, 592] } };
  var arb = null, vantar = {}, nr = 0, lage = null;
  function kan() { return document.documentElement.hasAttribute("data-rot") && !!(window.Worker && window.WebAssembly && window.DecompressionStream && window.TUFSA_ADR); }
  function hamtad() { try { return caches.open("tufsa-pose-1").then(function (c) { return c.keys(); }).then(function (l) { return l.length >= 2; }).catch(function () { return false; }); } catch (e) { return Promise.resolve(false); } }
  function arbetare() {
    if (arb) return arb;
    arb = new Worker(window.TUFSA_ADR.base + "assets/pose/jobb.js", { type: "module" });
    arb.onmessage = function (e) { var m = e.data, v = vantar[m.id]; if (m.typ === "hamtar" || m.typ === "letar") { if (lage) lage(m); return; } if (!v) return; delete vantar[m.id]; if (m.typ === "svar") v[0](m.k); else v[1](new Error(m.fel || "fel")); };
    arb.onerror = function () { Object.keys(vantar).forEach(function (i) { vantar[i][1](new Error("arbetaren")); }); vantar = {}; arb = null; };
    return arb;
  }
  function mitt(l) { var x = 0, y = 0, c = 9; l.forEach(function (p) { x += p[0] / l.length; y += p[1] / l.length; c = Math.min(c, p[2]); }); return [x, y, c]; }
  function avst(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  /* hur troligt varje punkt på en liten kopia av fotot hör till husdjuret, efter färgerna innanför och utanför kroppen */
  function kropp(px, W, H, ben, r) {
    var N = 12, inn = new Float32Array(N * N * N), ut = new Float32Array(N * N * N), i, x, y, d, hi = 1e-6, hu = 1e-6;
    function tillben(x, y) { var b = 1e9; ben.forEach(function (s) { var dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], t = Math.max(0, Math.min(1, ((x - s[0][0]) * dx + (y - s[0][1]) * dy) / (dx * dx + dy * dy + 1e-6))), q = Math.hypot(x - s[0][0] - t * dx, y - s[0][1] - t * dy) / s[2]; if (q < b) b = q; }); return b; }
    var kor = new Uint16Array(W * H), av = new Float32Array(W * H);
    for (y = 0, i = 0; y < H; y++) for (x = 0; x < W; x++, i++) { var p = i * 4; kor[i] = (px[p] * N >> 8) * N * N + (px[p + 1] * N >> 8) * N + (px[p + 2] * N >> 8); d = av[i] = tillben(x, y) / r; if (d < .16) { inn[kor[i]]++; hi++; } else if (d > 1.05) { ut[kor[i]]++; hu++; } }
    function mjuk(h) { var u = new Float32Array(h.length), a, b, c, da, db, dc; for (a = 0; a < N; a++) for (b = 0; b < N; b++) for (c = 0; c < N; c++) { var v = h[(a * N + b) * N + c]; if (!v) continue; for (da = -1; da < 2; da++) for (db = -1; db < 2; db++) for (dc = -1; dc < 2; dc++) { var A = a + da, B = b + db, C = c + dc; if (A < 0 || B < 0 || C < 0 || A >= N || B >= N || C >= N) continue; u[(A * N + B) * N + C] += v * [1, .45, .2, .1][Math.abs(da) + Math.abs(db) + Math.abs(dc)]; } } return u; }
    inn = mjuk(inn); ut = mjuk(ut); var s = new Float32Array(W * H), t = new Float32Array(W * H);
    for (i = 0; i < s.length; i++) { var f = inn[kor[i]] / hi, g = ut[kor[i]] / hu; s[i] = (f + 2e-4) / (f + g + 4e-4); }
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { i = y * W + x; t[i] = (s[i] * 2 + s[i - 1] + s[i + 1] + s[i - W] + s[i + W]) / 6; }
    return function (x, y) { x = Math.round(x); y = Math.round(y); return x < 1 || y < 1 || x >= W - 1 || y >= H - 1 ? 0 : t[y * W + x]; };
  }
  /* halsens båda sidor och bröstet, när husdjuret inte står som på mallfotot */
  function halsen(k, art, n, S, ax, W, H, px) {
    var C = [n.x * W, n.y * H], h = n.w * W / 2, r = n.r / 57.3, d = [S[0] - C[0], S[1] - C[1]], i;
    if (art === "katt") { /* från sidan: tvärs över halsen, från nacken till strupen */
      var u = [ax[0][0] - ax[1][0], ax[0][1] - ax[1][1]], q = Math.hypot(u[0], u[1]) || 1; u = [u[0] / q, u[1] / q]; r = Math.atan2(-u[0], u[1]); if (Math.abs(r) > 1.2) r = r < 0 ? -1.2 : 1.2; C = [ax[0][0] - u[0] * q * .12, ax[0][1] - u[1] * q * .12]; h = q * .42;
    }
    var ux = Math.cos(r), uy = Math.sin(r), ben = [[C, ax[1], .8], [C, S, 1]]; [[5, 6], [8, 9]].forEach(function (b) { if (k[b[0]][2] > .3) { ben.push([C, k[b[0]], .8]); if (k[b[1]][2] > .3) ben.push([k[b[0]], k[b[1]], .5]); } });
    var ar = kropp(px, W, H, ben, h * 1.5), kant = [-1, 1].map(function (s) {
      var l = [], m = 48, best = null, j; for (i = 0; i <= m; i++) { var t = .4 + i / m * 1.25; l.push([t, ar(C[0] + ux * s * t * h, C[1] + uy * s * t * h)]); }
      for (i = 4; i <= m - 4; i++) { var fo = 0, ef = 0; for (j = 1; j <= 4; j++) { fo += l[i - j][1] / 4; ef += l[i + j - 1][1] / 4; } if (fo > .55 && ef < .42) { var v = (fo - ef) - Math.abs(l[i][0] - 1) * .8; if (!best || v > best[1]) best = [l[i][0], v]; } }
      return best && best[1] > .05 ? best[0] : 1;
    });
    var V = [C[0] - ux * kant[0] * h, C[1] - uy * kant[0] * h], R = [C[0] + ux * kant[1] * h, C[1] + uy * kant[1] * h], w = avst(V, R), ut = {}, f = function (p) { return [Math.min(.995, Math.max(.005, +(p[0] / W).toFixed(4))), Math.min(.995, Math.max(.005, +(p[1] / H).toFixed(4)))]; };
    ut.halsV = f(V); ut.halsH = f(R); if (art === "katt") return ut;
    /* bröstet: rakt ned från halsen, en aning åt det håll kroppen lutar */
    var a = Math.atan2(-d[0], Math.max(d[1], h * .4)), b = r + Math.max(-.45, Math.min(.45, (a - r) * .6)), M = [(V[0] + R[0]) / 2, (V[1] + R[1]) / 2]; ut.brost = [+((M[0] - Math.sin(b) * w * 1.25) / W).toFixed(4), +((M[1] + Math.cos(b) * w * 1.25) / H).toFixed(4)];
    return ut;
  }
  function tolka(k, sp, W, H, px) {
    var ans = mitt([k[0], k[1], k[2]]), N = k[3], T4 = k[4], S = mitt([k[5], k[8]]), dj = avst(S, N), bredd = avst(k[5], k[8]), ogon = avst(k[0], k[1]), langd = avst(T4, N), kS = Math.min(N[2], Math.max(k[5][2], k[8][2]));
    var sett = k.filter(function (p) { return p[2] > .4; }).length;
    if (kS < .35 || sett < 7) return { ok: false };
    /* framifrån: skuldrorna syns bredvid varandra, eller så täcker huvudet kroppen */
    var fram = sp === "katt" ? bredd > dj * .3 : bredd > dj * 1.12 || langd < dj * 1.1 || T4[2] < .35 || dj < ogon * .8, f = sp === "katt" ? 0 : N[0] < T4[0] ? 1 : 0;
    var skal = Math.max(bredd * 1.05, ogon * 1.9, fram ? 0 : dj * .8), lut = Math.atan2(k[0][1] - k[1][1], Math.abs(k[0][0] - k[1][0]) + 1e-6) * (k[0][0] > k[1][0] ? 1 : -1);
    /* halsen sitter alltid under nosen när husdjuret tittar in i kameran */
    var hy = fram && ans[2] > .4 && Math.abs(lut) < .7 ? Math.max(N[1], k[2][1] + ogon * .55) : N[1];
    if (fram && sp !== "katt" && hy > H * .97) return { ok: false };
    var ut = { ok: true, fram: fram, f: f, n: { x: N[0] / W, y: hy / H, w: skal / W, r: Math.max(-25, Math.min(25, Math.round(lut * 57.3 * .5))) }, p: {} };
    if (sp === "katt" ? !fram : fram) { ut.v = 1; ut.p = halsen(k, sp, ut.n, S, [N, ans], W, H, px); return ut; }
    var M = MALL[sp], F = FASTE[sp], b = f ? -1 : 1, nm = Object.keys(F), till = { ansikte: ans, nacke: N, svans: T4, skuldra: S }, fr = nm.map(function (x) { return [F[x][0] * b, F[x][1]]; }), to = nm.map(function (x) { return till[x]; });
    var flytt = function (q) { return mls(fr, to, q[0] * b, q[1]); }, I = INNE[sp];
    var hoft = mitt([k[11], k[14]]), ben = [[N, S, 1], [[N[0] * .8 + S[0] * .2, N[1] * .8 + S[1] * .2], sp === "katt" ? S : [T4[0] * .78 + hoft[0] * .22, T4[1] * .78 + hoft[1] * .22], 1], [N, ans, .8]].concat([[S, k[6], .5], [S, k[9], .5], [hoft, T4, .8]]);
    var ar = kropp(px, W, H, ben, dj);
    Object.keys(M.pkt).forEach(function (q) {
      var P = flytt(M.pkt[q]), best = null;
      if (I[q]) {
        var O = flytt(I[q]), n = 60, l = [], i, j;
        for (i = 0; i <= n; i++) { var t = .35 + i / n * 1.35; l.push([t, ar(O[0] + (P[0] - O[0]) * t, O[1] + (P[1] - O[1]) * t)]); }
        for (i = 4; i <= n - 4; i++) { var fo = 0, ef = 0; for (j = 1; j <= 4; j++) { fo += l[i - j][1] / 4; ef += l[i + j - 1][1] / 4; } if (fo > .58 && ef < .42) { var v = (fo - ef) - Math.abs(l[i][0] - 1) * .9; if (!best || v > best[1]) best = [l[i][0], v]; } }
        if (best && best[1] > .05) P = [O[0] + (P[0] - O[0]) * best[0], O[1] + (P[1] - O[1]) * best[0]];
      }
      ut.p[q] = [Math.min(.995, Math.max(.005, +(P[0] / W).toFixed(4))), Math.min(.995, Math.max(.005, +(P[1] / H).toFixed(4)))];
    });
    /* bara ansiktet i bild: selen skulle hamna på nosen */
    if (sp === "katt" && Math.hypot((ut.p.halsV[0] - ut.p.halsH[0]) * W, (ut.p.halsV[1] - ut.p.halsH[1]) * H) < ogon * .9) return { ok: false };
    return ut;
  }
  function hitta(im, sp, f) {
    if (!kan()) return Promise.reject(new Error("stöds inte"));
    var w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, s = Math.min(1, 720 / Math.max(w0, h0)), W = Math.max(2, Math.round(w0 * s)), H = Math.max(2, Math.round(h0 * s)), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); c.width = W; c.height = H; x.drawImage(im, 0, 0, W, H);
    var d = x.getImageData(0, 0, W, H).data, id = ++nr; lage = f || null;
    return new Promise(function (res, rej) { vantar[id] = [res, rej]; arbetare().postMessage({ typ: "leta", id: id, px: d, w: W, h: H }); }).then(function (k) {
      var z = Math.min(1, 220 / Math.max(W, H)), w = Math.round(W * z), h = Math.round(H * z); c.width = w; c.height = h; x.drawImage(im, 0, 0, w, h);
      return tolka(k.map(function (p) { return [p[0] * z, p[1] * z, p[2]]; }), sp, w, h, x.getImageData(0, 0, w, h).data);
    });
  }

  T.passa = { vy: vy, hitta: hitta, kan: kan, hamtad: hamtad, har: har, prickar: prickar, lagen: lagen, lager: lager, rita: rita, ljus: ljus, bild: bild, NAMN: NAMN, ORD: ORD, MALL: MALL };
})();
