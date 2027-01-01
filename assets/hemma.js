/* Tufsa – golvet i bilden: hitta A4-pappret, räkna ut kameran och ta bort pappret ur bilden. Allt sker i webbläsaren. */
(function () {
  "use strict";
  /* ---------- kameran: höjd, lutning och golvets läge, passade mot kända mått ---------- */
  var F = 0.74; /* en telefons vanliga objektiv: brännvidd som andel av bildens långsida */
  function solve(A, b) {
    var n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var m = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j;
      var t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t; if (Math.abs(A[i][i]) < 1e-14) return null;
      for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; }
    }
    for (i = n - 1; i >= 0; i--) { for (j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j]; b[i] /= A[i][i]; }
    return b;
  }
  /* q = [lutning, sned, ln höjd, X, Y, vridning]. Golvet: X åt höger, Y inåt, Z uppåt. */
  function proj(q, P) {
    var c = Math.cos(q[5]), s = Math.sin(q[5]), X = q[3] + P[0] * c - P[1] * s, Y = q[4] + P[0] * s + P[1] * c, y = Math.exp(q[2]) - (P[2] || 0);
    var z = Y * Math.cos(q[0]) + y * Math.sin(q[0]), y2 = y * Math.cos(q[0]) - Y * Math.sin(q[0]), cr = Math.cos(q[1]), sr = Math.sin(q[1]);
    if (z < 5) z = 5; return [(X * cr - y2 * sr) / z, (X * sr + y2 * cr) / z];
  }
  function fit(obs, f, o) {
    o = o || {}; var sig = (o.sig || 1) / f, lh = Math.log(o.h || 138), best = null;
    function res(q) { var r = []; obs.forEach(function (b) { var p = proj(q, b[0]); r.push((p[0] - b[1][0]) / sig, (p[1] - b[1][1]) / sig); }); r.push((q[2] - lh) / (o.sh || .24), q[1] / .035, (q[0] - .45) / .4); return r; }
    function cost(r) { return r.reduce(function (a, x) { return a + x * x; }, 0); }
    var mx = 0, my = 0; obs.forEach(function (b) { mx += b[1][0] / obs.length; my += b[1][1] / obs.length; });
    [.15, .4, .7, 1.05].forEach(function (th) {
      var al = th + Math.atan(my); if (al < .06) return; var h = o.h || 138, Y = h / Math.tan(Math.min(1.5, al)), X = mx * Math.hypot(h, Y);
      (o.psi || [0, .8, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5]).forEach(function (ps) {
        var q = [th, 0, lh, X, Y, ps], r = res(q), c = cost(r), mu = 1e-2, it, i, j, k;
        for (it = 0; it < 40; it++) {
          var J = []; for (i = 0; i < 6; i++) { var d = i === 3 || i === 4 ? .01 : 1e-5, q2 = q.slice(); q2[i] += d; var r2 = res(q2); J.push(r2.map(function (x, n) { return (x - r[n]) / d; })); }
          var A = [], g = []; for (i = 0; i < 6; i++) { A.push([]); for (j = 0; j < 6; j++) { var s = 0; for (k = 0; k < r.length; k++) s += J[i][k] * J[j][k]; A[i].push(s); } s = 0; for (k = 0; k < r.length; k++) s -= J[i][k] * r[k]; g.push(s); }
          for (i = 0; i < 6; i++) A[i][i] *= 1 + mu, A[i][i] += 1e-9;
          var dq = solve(A, g); if (!dq) break; var qn = q.map(function (x, n) { return x + dq[n]; }); qn[0] = Math.max(-.1, Math.min(1.5, qn[0]));
          var rn = res(qn), cn = cost(rn); if (cn < c) { var stop = c - cn < 1e-7 * c; q = qn; r = rn; c = cn; mu = Math.max(1e-7, mu * .3); if (stop) break; } else { mu *= 6; if (mu > 1e8) break; }
        }
        if (!best || c < best.c) best = { q: q, c: c, px: Math.sqrt(cost(r.slice(0, obs.length * 2)) / obs.length / 2) * (o.sig || 1) };
      });
    });
    return best;
  }
  /* kamera(obs, ar): obs = [[X, Y, Z] i cm, {x, y} i andel av bilden]. ar = bredd / höjd. */
  function kamera(obs, ar, o) {
    var W = 1000, H = W / ar, f = F * Math.max(W, H);
    var b = fit(obs.map(function (a) { return [a[0], [(a[1].x * W - W / 2) / f, (a[1].y * H - H / 2) / f]]; }), f, o); if (!b) return null;
    var q = b.q, h = Math.exp(q[2]), ct = Math.cos(q[0]), st = Math.sin(q[0]), cr = Math.cos(q[1]), sr = Math.sin(q[1]);
    function ray(p) { return [(p.x * W - W / 2) / f, (p.y * H - H / 2) / f]; }
    function ner(p) { var r = ray(p); return (-sr * ct) * r[0] + cr * ct * r[1] + st; } /* > 0: under horisonten */
    var min = h / 900; /* nio meter bort räcker */
    return {
      h: h, lut: q[0], sned: q[1], c: b.c, px: b.px, q: q,
      /* andel av bildens bredd per centimeter, för något som står på golvet i punkten */
      k: function (p) { return f / W * Math.max(min, ner(p)) / h; },
      /* golvets punkt i centimeter */
      golv: function (p) { var r = ray(p), z = h / Math.max(min, ner(p)), x = r[0] * z, y = r[1] * z, x1 = x * cr + y * sr, y1 = -x * sr + y * cr; return [x1, z * ct - y1 * st]; },
      bild: function (g, Z) { var p = proj([q[0], q[1], q[2], 0, 0, 0], [g[0], g[1], Z || 0]); return { x: (p[0] * f + W / 2) / W, y: (p[1] * f + H / 2) / H }; },
      /* håll något på golvet: inte ovanför horisonten */
      ned: function (p) { for (var i = 0; i < 60 && ner(p) < min * 1.02 && p.y < .99; i++) p.y = Math.min(.99, p.y + .01); return p; }
    };
  }

  /* ---------- pappret: ljusa, släta fyrhörningar ---------- */
  function hull(pts) {
    pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function half(l) { var h = []; l.forEach(function (p) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }
    return half(pts).concat(half(pts.slice().reverse()));
  }
  function area(q) { var a = 0; for (var i = 0; i < q.length; i++) { var b = q[(i + 1) % q.length]; a += q[i][0] * b[1] - b[0] * q[i][1]; } return a / 2; }
  function cross(a, b, c, d) { /* linjen ab möter linjen cd */
    var x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = d[0] - c[0], y2 = d[1] - c[1], n = x1 * y2 - y1 * x2; if (Math.abs(n) < 1e-9) return null;
    var t = ((c[0] - a[0]) * y2 - (c[1] - a[1]) * x2) / n; return [a[0] + t * x1, a[1] + t * y1];
  }
  /* höljet blir en fyrhörning: ta bort den kant som lägger till minst yta */
  function fyr(h) {
    h = h.slice();
    while (h.length > 4) {
      var n = h.length, bi = -1, ba = 1e9, bp = null;
      for (var i = 0; i < n; i++) {
        var a = h[(i + n - 1) % n], b = h[i], c = h[(i + 1) % n], d = h[(i + 2) % n], p = cross(a, b, d, c); if (!p) continue;
        if ((b[0] - a[0]) * (p[0] - b[0]) + (b[1] - a[1]) * (p[1] - b[1]) < 0 || (c[0] - d[0]) * (p[0] - c[0]) + (c[1] - d[1]) * (p[1] - c[1]) < 0) continue;
        var ar = Math.abs(area([b, p, c])); if (ar < ba) { ba = ar; bi = i; bp = p; }
      }
      if (bi < 0) return null; var j = (bi + 1) % h.length; h[bi] = bp; h.splice(j, 1);
    }
    return h.length === 4 ? h : null;
  }
  /* två kartor: ljusheten, och vitheten (den svagaste färgen), som skiljer papper från ljust trä */
  function karta(d, w, h, vit) { var L = new Float32Array(w * h); for (var i = 0, n = w * h; i < n; i++) L[i] = vit ? Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return L; }
  function kandidater(L, w, h) {
    var N = w * h, B = new Float32Array(N), x, y, i, ut = [];
    /* lätt utjämning tar bort brus och träets ådring */
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var s = 0, c = 0; for (var yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (var xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) { s += L[yy * w + xx]; c++; } B[y * w + x] = s / c; }
    var mark = new Int32Array(N), st = new Int32Array(N), id = 0;
    for (var t = 250; t >= 70; t -= 5) {
      id++;
      for (i = 0; i < N; i++) {
        if (B[i] <= t || mark[i] === id) continue;
        var top = 0, n = 0, kant = false, x0 = w, x1 = 0, y0 = h, y1 = 0, first = i; st[top++] = i; mark[i] = id; var rad = {};
        while (top) {
          var p = st[--top]; x = p % w; y = (p - x) / w; n++;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) kant = true;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          var r = rad[y]; if (!r) rad[y] = [x, x]; else { if (x < r[0]) r[0] = x; if (x > r[1]) r[1] = x; }
          if (x > 0 && mark[p - 1] !== id && B[p - 1] > t) { mark[p - 1] = id; st[top++] = p - 1; }
          if (x < w - 1 && mark[p + 1] !== id && B[p + 1] > t) { mark[p + 1] = id; st[top++] = p + 1; }
          if (y > 0 && mark[p - w] !== id && B[p - w] > t) { mark[p - w] = id; st[top++] = p - w; }
          if (y < h - 1 && mark[p + w] !== id && B[p + w] > t) { mark[p + w] = id; st[top++] = p + w; }
        }
        if (kant || n < N * .0004 || n < 90 || n > N * .16 || x1 - x0 < 9 || y1 - y0 < 6 ) continue;
        var pts = []; Object.keys(rad).forEach(function (k) { k = +k; pts.push([rad[k][0], k], [rad[k][1] + 1, k], [rad[k][0], k + 1], [rad[k][1] + 1, k + 1]); });
        var hu = hull(pts), ah = Math.abs(area(hu)); if (n / ah < .9) continue;
        var q = fyr(hu); if (!q) continue; var aq = Math.abs(area(q)); if (ah / aq < .88) continue;
        var sid = q.map(function (a, k) { var b = q[(k + 1) % 4]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }); if (Math.min.apply(null, sid) < 5) continue;
        ut.push({ q: q, n: n, t: t, fyll: n / aq });
      }
    }
    return ut;
  }
  /* kanterna finjusteras: brantaste ljusskillnaden tvärs över varje sida, sedan en rät linje genom punkterna */
  function skarp(L, w, h, q, R) {
    function g(x, y) { x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); var a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * w + a; return L[i] * (1 - u) * (1 - v) + L[i + 1] * u * (1 - v) + L[i + w] * (1 - u) * v + L[i + w + 1] * u * v; }
    var cx = 0, cy = 0; q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
    var lin = [], styrka = [];
    for (var s = 0; s < 4; s++) {
      var a = q[s], b = q[(s + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l; if ((a[0] - cx) * nx + (a[1] - cy) * ny < 0) { nx = -nx; ny = -ny; }
      var P = [], n = Math.max(8, Math.min(40, Math.round(l / 2)));
      for (var i = 0; i < n; i++) {
        var u = .1 + .8 * i / (n - 1), px = a[0] + dx * u, py = a[1] + dy * u, bd = 0, bg = 0, v = [], k;
        for (k = -R; k <= R; k += .5) { var e = g(px + nx * (k - .75), py + ny * (k - .75)) - g(px + nx * (k + .75), py + ny * (k + .75)); v.push(e); if (e > bg) { bg = e; bd = v.length - 1; } }
        if (bg < 4) continue; var o = 0; if (bd > 0 && bd < v.length - 1) { var den = v[bd - 1] - 2 * v[bd] + v[bd + 1]; if (den < 0) o = .5 * (v[bd - 1] - v[bd + 1]) / den; }
        var off = -R + (bd + o) * .5; P.push([px + nx * off, py + ny * off, bg]);
      }
      if (P.length < n * .5) return null;
      var keep = P, m, dir;
      for (var it = 0; it < 4; it++) {
        var mx = 0, my = 0, sxx = 0, sxy = 0, syy = 0; keep.forEach(function (p) { mx += p[0] / keep.length; my += p[1] / keep.length; }); keep.forEach(function (p) { var X = p[0] - mx, Y = p[1] - my; sxx += X * X; sxy += X * Y; syy += Y * Y; });
        var an = .5 * Math.atan2(2 * sxy, sxx - syy); m = [mx, my]; dir = [Math.cos(an), Math.sin(an)];
        var ds = P.map(function (p) { return Math.abs((p[0] - mx) * dir[1] - (p[1] - my) * dir[0]); }), so = ds.slice().sort(function (x, y) { return x - y; }), lim = Math.max(.35, 2.2 * so[so.length >> 1]);
        var kp = P.filter(function (p, j) { return ds[j] <= lim; }); if (kp.length < n * .4) break; keep = kp;
      }
      lin.push([m, [m[0] + dir[0], m[1] + dir[1]]]); styrka.push(keep.reduce(function (x, p) { return x + p[2]; }, 0) / keep.length);
    }
    var ut = []; for (s = 0; s < 4; s++) { var pr = lin[(s + 3) % 4], c = cross(pr[0], pr[1], lin[s][0], lin[s][1]); if (!c || Math.hypot(c[0] - q[s][0], c[1] - q[s][1]) > R * 3 + 3) return null; ut.push(c); }
    return { q: ut, kant: Math.min.apply(null, styrka), rak: 1 };
  }
  var A4 = [[0, 0, 0], [29.7, 0, 0], [29.7, 21, 0], [0, 21, 0]];
  /* två sätt att lägga pappret i fyrhörningen: vilken sida är långsidan? */
  function papper(q, ar, vand, o) { /* q: hörnen medurs i andel av bilden */
    var f = [0, 1].map(function (r) { return kamera(A4.map(function (P, i) { return [[P[0], -P[1], 0], q[(i + r) % 4]]; }), ar, Object.assign({ sig: 1.1 }, o)); });
    var b = f[0].c <= f[1].c ? 0 : 1; if (vand) b = 1 - b; return { k: f[b], r: b, annan: f[1 - b] };
  }
  function medurs(q) { return area(q) > 0 ? q : q.slice().reverse(); }
  /* bild → { q: fyra hörn i andel av bilden, kam, lang: [i, j] } eller null */
  function hitta(src, W, H) {
    var m = Math.min(1, 720 / Math.max(W, H)), w = Math.round(W * m), h = Math.round(H * m), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    c.width = w; c.height = h; x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, w, h); var im = x.getImageData(0, 0, w, h).data, ar = W / H, K = [0, 1].map(function (v) { return karta(im, w, h, v); });
    /* samma papper hittas vid flera ljusnivåer: ju fler, desto säkrare */
    var gr = []; K.forEach(function (L, v) { kandidater(L, w, h).forEach(function (a) { var g = gr.filter(function (b) { return b.v === v && Math.abs(b.n - a.n) < b.n * .3 && a.q.every(function (p) { return b.q.some(function (r) { return Math.hypot(p[0] - r[0], p[1] - r[1]) < 4 + Math.sqrt(b.n) * .12; }); }); })[0]; if (g) { g.antal++; if (a.fyll > g.fyll) { g.q = a.q; g.fyll = a.fyll; g.n = a.n; } } else gr.push({ q: a.q, n: a.n, fyll: a.fyll, antal: 1, v: v }); }); });
    gr.sort(function (a, b) { return b.antal * b.fyll - a.antal * a.fyll; }); var bast = null;
    gr.slice(0, 24).forEach(function (g) {
      if (g.antal < 2) return; var s = skarp(K[g.v], w, h, medurs(g.q), Math.max(2.5, Math.min(6, Math.sqrt(g.n) * .08))); if (!s || s.kant < 7) return;
      /* vitt papper: låg färgmättnad jämfört med ljuset */
      var cx = 0, cy = 0; s.q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; }); var mt = 0, lj = 0, nn = 0;
      s.q.forEach(function (p) { [.3, .6].forEach(function (u) { var i = (Math.round(cy + (p[1] - cy) * u) * w + Math.round(cx + (p[0] - cx) * u)) * 4, hi = Math.max(im[i], im[i + 1], im[i + 2]); mt += hi ? (hi - Math.min(im[i], im[i + 1], im[i + 2])) / hi : 1; lj += hi; nn++; }); });
      mt /= nn; lj /= nn; if (mt > .42) return;
      var q = s.q.map(function (p) { return { x: p[0] / w, y: p[1] / h }; }), p = papper(q, ar); if (!p.k || p.k.px > 3.2 || p.k.c > 14) return;
      var bet = Math.min(8, g.antal) * .5 + s.kant * .05 + g.fyll * 3 - mt * 6 - p.k.c * .12 + lj / 80; if (!bast || bet > bast.bet) bast = { q: q, bet: bet, kant: s.kant, mt: mt, kam: p.k, r: p.r, antal: g.antal, v: g.v };
    });
    if (!bast) return null;
    /* en gång till i full upplösning */
    var M = Math.min(1, 1400 / Math.max(W, H)); if (M > m * 1.15) { var w2 = Math.round(W * M), h2 = Math.round(H * M); c.width = w2; c.height = h2; x.drawImage(src, 0, 0, w2, h2); var f = skarp(karta(x.getImageData(0, 0, w2, h2).data, w2, h2, bast.v), w2, h2, bast.q.map(function (p) { return [p.x * w2, p.y * h2]; }), 4); if (f) { var q2 = f.q.map(function (p) { return { x: p[0] / w2, y: p[1] / h2 }; }), p2 = papper(q2, ar); if (p2.k && p2.k.px < 3.2) { bast.q = q2; bast.kam = p2.k; bast.r = p2.r; } } }
    return bast;
  }

  /* ---------- pappret bort ur bilden: golvet bredvid kopieras in och tonas mot kanten ---------- */
  function sudda(cv, q) {
    var W = cv.width, H = cv.height, x = cv.getContext("2d", { willReadFrequently: true }), xs = q.map(function (p) { return p.x * W; }), ys = q.map(function (p) { return p.y * H; });
    var bw = Math.max.apply(null, xs) - Math.min.apply(null, xs), bh = Math.max.apply(null, ys) - Math.min.apply(null, ys), pad = Math.ceil(5 + Math.max(bw, bh) * .06);
    var x0 = Math.floor(Math.min.apply(null, xs)) - pad - 2, y0 = Math.floor(Math.min.apply(null, ys)) - pad - 2, w = Math.ceil(bw) + pad * 2 + 5, h = Math.ceil(bh) + pad * 2 + 5; if (x0 < 1 || y0 < 1 || x0 + w > W - 1 || y0 + h > H - 1) return false;
    var mc = document.createElement("canvas"), mx = mc.getContext("2d"); mc.width = w; mc.height = h; mx.lineJoin = "round"; mx.lineWidth = pad * 1.3; mx.beginPath(); xs.forEach(function (a, i) { mx[i ? "lineTo" : "moveTo"](a - x0, ys[i] - y0); }); mx.closePath(); mx.fill(); mx.stroke();
    var md = mx.getImageData(0, 0, w, h).data, N = w * h, M = new Uint8Array(N), i, a, b, c; for (i = 0; i < N; i++) M[i] = md[i * 4 + 3] > 100 ? 1 : 0;
    for (a = 0; a < w; a++) M[a] = M[N - 1 - a] = 0; for (b = 0; b < h; b++) M[b * w] = M[b * w + w - 1] = 0;
    var im = x.getImageData(x0, y0, w, h), d = im.data, kant = []; for (i = w; i < N - w; i++) if (!M[i] && (M[i - 1] || M[i + 1] || M[i - w] || M[i + w])) kant.push(i);
    var bs = null, bc = 1e18, alla = x.getImageData(0, 0, W, H).data;
    for (a = -3; a <= 3; a++) for (b = -2; b <= 2; b++) [0, .13, .27].forEach(function (e) {
      if (!a && !b) return; var sx = Math.round((a + (a ? Math.sign(a) * e : e)) * w * .55), sy = Math.round((b + (b ? Math.sign(b) * e : 0)) * h * .6); if (Math.abs(sx) < w * .9 && Math.abs(sy) < h * .9) return; var X = x0 + sx, Y = y0 + sy; if (X < 0 || Y < 0 || X + w >= W || Y + h >= H) return;
      var s = 0, m = [0, 0, 0], dif = []; kant.forEach(function (p) { var r = (((p / w) | 0) + Y) * W + p % w + X, z = []; for (c = 0; c < 3; c++) { z[c] = d[p * 4 + c] - alla[r * 4 + c]; m[c] += z[c] / kant.length; } dif.push(z); });
      dif.forEach(function (z) { for (c = 0; c < 3; c++) s += (z[c] - m[c]) * (z[c] - m[c]); }); s = s / kant.length + (m[0] * m[0] + m[1] * m[1] + m[2] * m[2]) * .12 + Math.hypot(sx, sy * 1.6) * .02; if (s < bc) { bc = s; bs = [X, Y]; }
    });
    if (!bs) return false;
    /* Poisson: skillnaden längs kanten sprids mjukt inåt */
    for (c = 0; c < 3; c++) {
      var u = new Float32Array(N), med = 0; kant.forEach(function (p) { u[p] = d[p * 4 + c] - alla[(((p / w) | 0) + bs[1]) * W * 4 + (p % w + bs[0]) * 4 + c]; med += u[p] / kant.length; });
      for (i = 0; i < N; i++) if (M[i]) u[i] = med;
      for (var it = 0; it < 260; it++) for (i = w; i < N - w; i++) if (M[i]) u[i] += 1.86 * ((u[i - 1] + u[i + 1] + u[i - w] + u[i + w]) / 4 - u[i]);
      for (i = 0; i < N; i++) if (M[i]) d[i * 4 + c] = Math.max(0, Math.min(255, alla[(((i / w) | 0) + bs[1]) * W * 4 + (i % w + bs[0]) * 4 + c] + u[i]));
    }
    x.putImageData(im, x0, y0); return true;
  }
  /* kanten där golvet möter väggen: den lägsta raka linjen bortom pappret som skiljer två ytor åt över hela bredden */
  function vagg(src, W, H, kam, topp) {
    var w = 200, h = Math.max(40, Math.round(w * H / W)), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), d; c.width = w; c.height = h; x.drawImage(src, 0, 0, w, h); d = x.getImageData(0, 0, w, h).data;
    var L = [], y, i, s, best = 0;
    for (y = 3; y < Math.min(h - 4, topp * h - 2); y++) {
      if (kam.k({ x: .5, y: y / h }) < .0009) continue; var top = 0, ts = 0;
      for (s = -7; s <= 7; s++) {
        var kv = [], a, rr = [0, 0, 0, 0, 0, 0], m = 0, lu = s / 7 * .07;
        for (i = 6; i < w - 6; i += 2) { a = Math.round(y + (i - w / 2) * lu); if (a < 2 || a > h - 4) continue; var o = (a - 2) * w + i << 2, n = (a + 2) * w + i << 2, q = i * 6 / w | 0, e = d[n] - d[o] + d[n + 1] - d[o + 1] + d[n + 2] - d[o + 2]; rr[q] += e; m++; }
        /* varje sjättedel av bredden får en röst, så att en möbel inte avgör */
        var l = rr.map(function (v) { return v / Math.max(1, m / 6) / 3; }).sort(function (a, b) { return a - b; }), me = Math.abs((l[1] + l[2] + l[3] + l[4]) / 4); if (me > top) { top = me; ts = lu; }
      }
      L.push([y, top, ts]); if (top > best) best = top;
    }
    if (best < 7) return null; var G = Math.max(6, best * .6), r = null;
    for (i = L.length - 1; i >= 0; i--) if (L[i][1] >= G && (i === 0 || L[i][1] >= L[i - 1][1]) && (i === L.length - 1 || L[i][1] >= L[i + 1][1])) { r = L[i]; break; }
    return r && { y: (r[0] + .5) / h, lut: r[2], s: r[1], b: best };
  }
  T.golv = { hitta: hitta, papper: papper, kamera: kamera, sudda: sudda, vagg: vagg };
})();
/* Tufsa – Provrummet, "I rummet": fota rummet, visa ett känt mått och se produkten på plats i rätt storlek.
   Bilden stannar i webbläsaren tills kunden sparar den på kontot. Resultatet är ett montage i skala, inte en AI-genererad bild. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, prod = T.prod, render = T.render;
  var BYH = { klostrad: 1, "klostrad-liten": 1 }, HUNG = { hylla: 1 }, FREE = 3;
  var REFS = [
    ["a4", "A4-papper", 29.7, "Dra linjen längs papprets långsida. Pappret ska ligga på golvet."],
    ["dorr", "Innerdörr", 204, "Dra linjen från golvet till dörrbladets överkant. Ett dörrblad är oftast 204 cm högt."],
    ["eget", "Eget mått", 100, "Mät något i bilden med måttband, till exempel en list eller ett bord, och skriv in längden."]
  ];
  var hm = { src: null, ar: 1.6, ex: false, a: { x: 0.3, y: 0.82 }, b: { x: 0.6, y: 0.82 }, kind: "a4", cm: 29.7, label: "", set: false, pid: "moln-badd", ci: 0, sz: null, pos: { x: 0.5, y: 0.8 }, flip: false, dir: 1, tone: 1, auto: true, meas: null, blob: null, px: null, aiBusy: false, cam: null, pap: null, letar: false, src0: null, vagg: null, pg: true, extra: [], pet: false, petPos: { x: 0.25, y: 0.86 }, res: null, busy: false, from: null };
  var MAXN = 4, PETAR = { hund: 680 / 488, katt: 680 / 437 }, dl = null, webb = !(window.claude && claude.use);
  /* nedladdning går via plattformen; finns den inte visas ingen knapp */
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dl = d; var b = $("#hmDl"); if (b) b.hidden = !dl; }, function () { }); } catch (e) { }
  function canShare() { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } }
  var sv = function (n) { return String(Math.round(n * 10) / 10).replace(".", ","); };
  var num = function (v) { return parseFloat(String(v).replace(",", ".")) || 0; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  function list() { return T.toolList().filter(function (p) { return p.room && p.dim && D.CUT[p.id]; }); }
  /* det kundens egna husdjur kan använda kommer först */
  function listFor() { var sp = {}; (S.pets.length ? S.pets : [T.cur()]).forEach(function (c) { sp[c.species] = 1; }); return list().map(function (p, i) { return [p.a === "alla" || sp[p.a] ? 0 : 1, i, p]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }); }
  function can(id) { return list().some(function (p) { return p.id === id; }); }
  function P() { if (!can(hm.pid)) hm.pid = listFor()[0].id; return prod(hm.pid); }
  function sizeKey(p) { var ks = Object.keys(p.dim); if (ks.indexOf(hm.sz) < 0) { var f = p.sizes ? T.fit(p, T.who(p)).size : null; hm.sz = ks.indexOf(f) >= 0 ? f : ks[ks.length > 1 ? 1 : 0]; } return hm.sz; }
  /* produktens bredd och höjd i bilden, i centimeter: den frilagda bildens proportioner med det verkliga måttet */
  function geo() {
    var p = P(), d = p.dim[sizeKey(p)], cd = T.cutDim(p, hm.ci), byH = BYH[p.kind];
    return { p: p, d: d, w: byH ? d[1] * cd[0] / cd[1] : d[0], h: byH ? d[1] : d[0] * cd[1] / cd[0], hung: !!HUNG[p.kind] };
  }
  function geoOf(it) {
    var p = prod(it.pid), ks = Object.keys(p.dim), sz = ks.indexOf(it.sz) >= 0 ? it.sz : ks[ks.length > 1 ? 1 : 0], d = p.dim[sz], cd = T.cutDim(p, it.ci), byH = BYH[p.kind];
    return { p: p, sz: sz, d: d, w: byH ? d[1] * cd[0] / cd[1] : d[0], h: byH ? d[1] : d[0] * cd[1] / cd[0], hung: !!HUNG[p.kind] };
  }
  function items() { return hm.extra.concat([{ pid: hm.pid, ci: hm.ci, sz: hm.sz, pos: hm.pos, flip: hm.flip, on: 1 }]); }
  /* djuret bredvid, för skalans skull: ungefärlig höjd från vikten */
  function petGeo() { var c = T.cur(), kg = +c.weight || (c.species === "katt" ? 4.5 : 20), h = (c.species === "katt" ? 18 : 23) * Math.cbrt(kg); if (T.djurBild) { var b = T.djurBild(c); return { c: c, h: b.h, w: b.w, src: b.src }; } return { c: c, h: h, w: h * PETAR[c.species], sil: !c.ex, src: T.IMG + "c-pet-" + c.species + ".webp" }; }
  function dist(a, b) { return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow((a.y - b.y) / hm.ar, 2)); }
  /* andel av bildens bredd per centimeter. Med känd kamera beror det på var i rummet saken står: längre in blir den mindre. */
  function kw(p) { return hm.cam ? hm.cam.k(p || mid(hm.a, hm.b)) : dist(hm.a, hm.b) / Math.max(1, hm.cm); }
  /* det som hänger räknas på väggens avstånd: där väggen möter golvet */
  function kFor(g, pos) { return !hm.cam ? kw() : g.hung ? kw({ x: pos.x, y: hm.vagg.y }) : kw(pos); }
  function hangd() { return items().some(function (it) { return HUNG[prod(it.pid).kind]; }); }
  function cmt(v) { return hm.cam ? String(Math.round(v)) : sv(v); }
  function matt(a, b) { if (!hm.cam) return dist(a, b) / kw(); var u = hm.cam.golv(a), v = hm.cam.golv(b); return Math.hypot(u[0] - v[0], u[1] - v[1]); }
  /* kameran ur måttet: en linje på golvet eller en dörr som står på golvet */
  function raknaKam() {
    hm.cam = null; var a = hm.a, b = hm.b, lod = hm.kind === "ai" && Math.abs(a.x - b.x) < Math.abs(a.y - b.y) / hm.ar * .25; if (hm.kind === "ai" && !lod && !/a4/i.test(hm.label) || (hm.kind === "eget" && !hm.pg)) return; var d = hm.kind === "dorr" || lod, o = hm.ex ? { h: 118, sh: .08, sig: 2 } : { sig: 2 };
    if (d) { if (a.y < b.y) { a = hm.b; b = hm.a; } o.psi = [0]; }
    var k = T.golv.kamera([[[0, 0, 0], a], [d ? [0, 0, hm.cm] : [hm.cm, 0, 0], b]], hm.ar, o); if (k && k.px < 6 && k.c < 40) satKam(k);
  }
  function satKam(k) {
    hm.cam = k; var m = mid(hm.a, hm.b), g = k.golv({ x: m.x, y: Math.max(hm.a.y, hm.b.y) }), v = k.bild([g[0], g[1] + 70]); hm.vagg = { x: .5, y: clamp(v.y, .04, .98) };
    /* en dörr och exempelrummets linje står vid väggen, annars letar vi upp kanten i bilden */
    if (hm.ex || hm.kind === "dorr") hm.vagg.y = Math.max(hm.a.y, hm.b.y);
    else if (hm.cv) try { var e = T.golv.vagg(hm.cv, hm.cv.width, hm.cv.height, k, Math.min(hm.a.y, hm.b.y) - (hm.pap ? .02 : 0)); if (e) hm.vagg.y = clamp(e.y, .04, .98); } catch (x) { }
    k.ned(hm.pos); hm.extra.forEach(function (it) { if (!HUNG[prod(it.pid).kind]) k.ned(it.pos); }); k.ned(hm.petPos);
  }
  function left() { return Math.max(0, FREE - S.tries); }

  /* ---------- läs in bilden ---------- */
  function setPhoto(im, isEx) {
    var c = im; if (isEx) { var m = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)); c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); }
    hm.res = null; hm.src = isEx ? im.src : c.toDataURL("image/jpeg", 0.86); hm.ar = c.width / c.height; hm.ex = !!isEx; hm.blob = null; hm.meas = null; hm.set = false; hm.auto = true; hm.flip = false; hm.label = ""; hm.cam = null; hm.pap = null; hm.letar = false; hm.src0 = hm.src; hm.pg = true; hm.nej = false; hm.cv = isEx ? null : c;
    /* liten kopia för att läsa av ljuset i bilden */
    var s = document.createElement("canvas"); s.width = 48; s.height = Math.max(8, Math.round(48 / hm.ar));
    try { s.getContext("2d").drawImage(c, 0, 0, s.width, s.height); hm.px = s.getContext("2d").getImageData(0, 0, s.width, s.height); } catch (e) { hm.px = null; }
    if (!isEx && c.toBlob) c.toBlob(function (b) { hm.blob = b; }, "image/jpeg", 0.8);
    if (isEx) { hm.a = { x: 0.04, y: 0.82 }; hm.b = { x: 0.96, y: 0.82 }; hm.kind = "eget"; hm.cm = 290; hm.label = "Väggens bredd"; hm.pos = { x: 0.62, y: 0.88 }; hm.dir = 1; raknaKam(); stall(false); hm.set = true; }
    else { hm.a = { x: 0.32, y: 0.8 }; hm.b = { x: 0.62, y: 0.8 }; hm.kind = "a4"; hm.cm = 29.7; hm.pos = { x: 0.5, y: 0.8 }; hm.dir = 1; hm.letar = true; }
    var har = function () { var v = T.view(); return v.name === "provrummet" && v.arg === "rummet"; }; if (har()) render(); else if (!isEx) toast("Rumsbilden är inlagd", function () { T.go("provrummet/rummet"); }, "Visa");
    if (!isEx) setTimeout(function () { var u = hm.src0; try { hm.pap = T.golv.hitta(c, c.width, c.height); } catch (e) { hm.pap = null; } if (hm.src0 !== u) return; hm.letar = false; if (hm.pap) langs(); if (har()) { keep(); var st = $(".hm-svar"); if (st && matchMedia("(max-width:940px)").matches) st.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }, 420);
    setTimeout(function () { if ($("#hmStage")) toStage(); }, 80);
  }
  function keep() { var y = scrollY; render(); scrollTo(0, y); }
  /* måttlinjen läggs på papprets närmaste långsida */
  function langs() { var q = hm.pap.q, r = hm.pap.r, l = [[q[r], q[(r + 1) % 4]], [q[(r + 2) % 4], q[(r + 3) % 4]]].sort(function (a, b) { return b[0].y + b[1].y - a[0].y - a[1].y; })[0]; hm.a = { x: l[0].x, y: l[0].y }; hm.b = { x: l[1].x, y: l[1].y }; hm.kind = "a4"; hm.cm = 29.7; hm.pap.kort = narbild(); }
  /* pappret i närbild med samma linjer, så att man ser rätt även på en liten skärm */
  function narbild() {
    try {
      var c = hm.cv, q = hm.pap.q.map(function (p) { return [p.x * c.width, p.y * c.height]; }), xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var w = Math.max((x1 - x0) * 1.9, (y1 - y0) * 1.7 * 2.2, 60), h = w / 2.2, X = clamp((x0 + x1) / 2 - w / 2, 0, Math.max(0, c.width - w)), Y = clamp((y0 + y1) / 2 - h / 2, 0, Math.max(0, c.height - h)), o = document.createElement("canvas"), x = o.getContext("2d"), k = 660 / w; o.width = 660; o.height = 300;
      x.imageSmoothingQuality = "high"; x.drawImage(c, X, Y, w, h, 0, 0, 660, 300); x.lineCap = "round"; x.lineJoin = "round"; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 6;
      function dra(l, f, b, s) { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); l.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"]((p[0] - X) * k, (p[1] - Y) * k); }); if (s) x.closePath(); x.stroke(); }
      dra(q, "#fff", 4, 1); dra([[hm.a.x * c.width, hm.a.y * c.height], [hm.b.x * c.width, hm.b.y * c.height]], "#F7BE38", 9); return o.toDataURL("image/jpeg", 0.85);
    } catch (e) { return ""; }
  }
  ACT.hmPapOk = function () {
    var im = new Image(); im.onload = function () {
      if (!hm.pap) return; var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0);
      try { if (T.golv.sudda(c, hm.pap.q)) hm.src = c.toDataURL("image/jpeg", 0.9); } catch (e) { }
      var m = hm.pap.q.reduce(function (a, p) { return { x: a.x + p.x / 4, y: a.y + p.y / 4 }; }, { x: 0, y: 0 }); hm.pos = m; hm.petPos = { x: m.x > .5 ? m.x - .3 : m.x + .3, y: m.y }; hm.res = null; satKam(hm.pap.kam); stall(false); hm.set = true; hm.auto = true; keep(); toStage();
      toast("Måttet är klart. Dra " + (P().n) + " dit du vill, så blir storleken rätt.");
    }; im.src = hm.src0;
  };
  ACT.hmPapNej = function () { tyst(); hm.nej = true; hm.pap = null; hm.a = { x: 0.32, y: 0.8 }; hm.b = { x: 0.62, y: 0.8 }; hm.kind = "a4"; hm.cm = 29.7; keep(); toSvar(); };
  ACT.hmPapVand = function () { var p = T.golv.papper(hm.pap.q, hm.ar, false), v = T.golv.papper(hm.pap.q, hm.ar, true), n = hm.pap.r === p.r ? v : p; if (!n.k) return; hm.pap.kam = n.k; hm.pap.r = n.r; langs(); keep(); };
  function tyst() { var t = $(".toast.on"); if (t && !$("button", t)) t.classList.remove("on"); }
  /* frågan om måttet ska synas från rubriken, även när bilden ligger kvar överst på mobilen */
  function toSvar() {
    toStage(); var s = $(".hm-svar"), l = $(".hm-left"); if (!s || !l) return; var fast = getComputedStyle(l).position === "sticky" && innerWidth <= 940, r = s.getBoundingClientRect(), h = l.getBoundingClientRect().height, topp = fast ? (parseFloat(getComputedStyle(l).top) || 0) + h : 84;
    if (r.top < topp || r.top > innerHeight - 200) scrollTo({ top: Math.max(0, scrollY + r.top - topp - 10), behavior: "smooth" });
  }
  function toStage() { var s = $("#hmStage"), r = s && s.getBoundingClientRect(); if (r && (r.top < 50 || r.top > innerHeight * .5 || innerWidth > 940 && r.bottom > innerHeight - 8 && r.top > 120)) scrollTo({ top: Math.max(0, scrollY + r.top - 84), behavior: "smooth" }); }
  ON.hmFile = function (el) {
    var f = el.files && el.files[0]; el.value = "";
    if (!f) return;
    if (!T.acct.isIn() && left() <= 0) { gate(); return; }
    var nu = ++rumVal; T.lasFoto(f, 1400).then(function (r) { if (nu !== rumVal) return; if (r.fel) { toast(r.fel); return; } if (!T.acct.isIn()) { S.tries++; T.save(); } setPhoto(r.c, false); });
  };
  var rumVal = 0; /* det senast valda rummet gäller, även om ett tidigare blir klart efteråt */
  function gate() { T.acct.open(function () { render(); }, "Skapa ett konto för fler bilder."); }
  ACT.hmGate = gate;
  ACT.hmEx = function () { var nu = ++rumVal, im = new Image(); im.onload = function () { if (nu === rumVal) setPhoto(im, true); }; im.onerror = function () { toast("Exempelbilden gick inte att läsa"); }; im.src = T.IMG + "ai-rum-fore.webp"; };
  function tomRum() { hm.src = null; hm.src0 = null; hm.cam = null; hm.pap = null; hm.letar = false; hm.px = null; hm.blob = null; hm.extra = []; hm.pet = false; hm.res = null; }
  ACT.hmNew = function () { tomRum(); render(); };
  /* "Radera mina foton" gäller också rumsbilden som ligger framme */
  document.addEventListener("tufsa-foton-bort", tomRum);
  ACT.homeThis = function (el) { var f = hm.src && HUNG[P().kind]; hm.pid = el.dataset.id; hm.ci = +el.dataset.ci || 0; hm.sz = el.dataset.sz || null; hm.from = can(hm.pid) ? hm.pid : null; hm.res = null; if (hm.src) stall(f); T.go("provrummet/rummet"); };

  /* ---------- ljuset i bilden ---------- */
  function lum(box) {
    var px = hm.px; if (!px) return null; var w = px.width, h = px.height, x0 = 0, x1 = w, y0 = 0, y1 = h, r = 0, g = 0, b = 0, n = 0;
    if (box) { x0 = clamp(Math.floor(box[0] * w), 0, w - 1); x1 = clamp(Math.ceil(box[2] * w), x0 + 1, w); y0 = clamp(Math.floor(box[1] * h), 0, h - 1); y1 = clamp(Math.ceil(box[3] * h), y0 + 1, h); }
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { var i = (y * w + x) * 4; r += px.data[i]; g += px.data[i + 1]; b += px.data[i + 2]; n++; }
    r /= n * 255; g /= n * 255; b /= n * 255; return { l: 0.2126 * r + 0.7152 * g + 0.0722 * b, warm: r - b };
  }
  function tone() {
    var g = lum(null), l = lum([hm.pos.x - 0.18, hm.pos.y - 0.28, hm.pos.x + 0.18, hm.pos.y + 0.06]);
    var warm = g ? clamp(g.warm * 1.3, 0, 0.3) : 0, auto = l ? clamp(0.6 + 0.62 * (0.6 * l.l + 0.4 * g.l), 0.66, 1.06) : 1;
    if (hm.auto) hm.tone = Math.round(auto * 100) / 100;
    return { b: hm.tone, warm: warm, sh: g ? clamp(0.22 + 0.4 * g.l, 0.2, 0.5) : 0.36 };
  }

  /* ---------- rita ut allt på bilden ---------- */
  function pct(v) { return v * 100 + "%"; }
  function line(id, a, b) { var l = $(id); if (l) { l.setAttribute("x1", pct(a.x)); l.setAttribute("y1", pct(a.y)); l.setAttribute("x2", pct(b.x)); l.setAttribute("y2", pct(b.y)); } }
  function at(el, pt) { if (el) { el.style.left = pct(pt.x); el.style.top = pct(pt.y); } }
  function tag(el, pt) { if (!el) return; at(el, pt); var w = $("#hmStage").clientWidth || 1, hw = el.offsetWidth / 2 / w + 0.012; el.style.left = pct(clamp(pt.x, hw, 1 - hw)); }
  function mid(a, b, up) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - (up || 0) }; }
  function fitText(g) {
    if (!hm.meas) return "";
    var space = matt(hm.meas.c, hm.meas.d), inat = false; if (hm.cam) { var u = hm.cam.golv(hm.meas.c), v = hm.cam.golv(hm.meas.d); inat = Math.abs(u[1] - v[1]) > 1.3 * Math.abs(u[0] - v[0]); }
    var di = inat ? 2 : 0, ord = inat ? " cm djup" : " cm bred", need = g.d[di], p = g.p, out = "Ytan du mätte är " + (hm.cam ? "ungefär " : "") + cmt(space) + " cm" + (inat ? " inåt rummet. " : ". ");
    if (space >= need) return out + p.n + (hm.sz !== "En storlek" && Object.keys(p.dim).length > 1 ? " " + hm.sz : "") + " är " + need + ord + " och får plats med " + cmt(space - need) + " cm till godo." + (hm.cam && space < need * 1.08 ? " Det är tajt, så mät gärna med måttband också." : "");
    var alt = Object.keys(p.dim).filter(function (k) { return p.dim[k][di] <= space; }).pop();
    return out + "Den här storleken är " + need + ord + " och får inte plats, det fattas " + cmt(need - space) + " cm." + (alt ? " Storlek " + alt + " (" + p.dim[alt][di] + " cm) får plats." : "");
  }
  function readout(g) {
    var low = Math.max(hm.a.y, hm.b.y), off = hm.pos.y - low, t = "<b>" + esc(g.p.n) + (Object.keys(g.p.dim).length > 1 ? " " + esc(hm.sz) : "") + "</b> är " + g.d[0] + " cm bred, " + g.d[1] + " cm hög och " + g.d[2] + " cm djup.";
    var f = fitText(g); if (f) t += " " + esc(f);
    if (!hm.ex && !hm.cam && Math.abs(off) > 0.14) t += ' <span class="hm-hint">Produkten står ' + (off > 0 ? "närmare kameran" : "längre bort") + " än där du mätte, så storleken är ungefärlig. Mät där den ska stå för ett exakt mått.</span>";
    return t;
  }
  function place() {
    var st = $("#hmStage"); if (!st) return; if (hm.cam) { if (!HUNG[P().kind]) hm.cam.ned(hm.pos); hm.extra.forEach(function (it) { if (!HUNG[prod(it.pid).kind]) hm.cam.ned(it.pos); }); hm.cam.ned(hm.petPos); if (hm.meas) { hm.cam.ned(hm.meas.c); hm.cam.ned(hm.meas.d); } } var g = geo(), k = kFor(g, hm.pos), t = tone();
    line("#hmRefL", hm.a, hm.b); at($("#hmA"), hm.a); at($("#hmB"), hm.b);
    var rt = $("#hmRefT"); if (rt) { rt.textContent = (hm.label ? hm.label + ", " : "") + sv(hm.cm) + " cm"; if (hm.pap && !hm.set) tag(rt, { x: (hm.a.x + hm.b.x) / 2, y: Math.max(.06, Math.min.apply(null, hm.pap.q.map(function (q) { return q.y; })) - .07) }); else tag(rt, hm.set ? { x: Math.min(hm.a.x, hm.b.x), y: (hm.a.x < hm.b.x ? hm.a.y : hm.b.y) - 0.045 } : mid(hm.a, hm.b, 0.045)); }
    var pr = $("#hmProd"), sh = $("#hmSh"), dm = $("#hmDim");
    if (pr) {
      var w = g.w * k; pr.style.width = pct(w); at(pr, hm.pos);
      pr.style.transform = "translate(-50%,-100%)" + (hm.flip ? " scaleX(-1)" : "");
      pr.style.filter = "brightness(" + t.b + ") sepia(" + t.warm.toFixed(2) + ") saturate(" + (0.9 + 0.1 * t.b).toFixed(2) + ")" + (g.hung ? " drop-shadow(" + hm.dir * 6 + "px 10px 12px rgba(0,0,0," + t.sh.toFixed(2) + "))" : "");
      if (sh) { sh.hidden = g.hung; sh.style.width = pct(w * 1.06); at(sh, hm.pos); sh.style.opacity = t.sh.toFixed(2) * 2; sh.style.transform = "translate(calc(-50% + " + hm.dir * 9 + "%),-58%)"; }
      if (dm) { dm.textContent = (BYH[g.p.kind] ? g.d[1] + " cm hög" : g.d[0] + " cm bred"); tag(dm, { x: hm.pos.x, y: Math.min(0.93, hm.pos.y + 0.018) }); }
    }
    if (hm.pap && !hm.set) hm.pap.q.forEach(function (q, i) { line("#hmP" + i, q, hm.pap.q[(i + 1) % 4]); });
    /* golvytan produkten tar, ritad i rummets perspektiv */
    var yt = $("#hmYta"); if (yt) { yt.style.display = g.hung ? "none" : ""; if (!g.hung) { var f0 = hm.cam.golv(hm.pos), hw = g.d[0] / 2, dj = Math.min(g.d[2], 200); yt.setAttribute("points", [[-hw, 0], [hw, 0], [hw, dj], [-hw, dj]].map(function (q) { var b = hm.cam.bild([f0[0] + q[0], f0[1] + q[1]]); return b.x * 1000 + "," + b.y * 1000; }).join(" ")); } }
    var vg = $("#hmVagg"); if (vg) { vg.style.top = pct(hm.vagg.y); line("#hmVaggL", { x: 0, y: hm.vagg.y }, { x: 1, y: hm.vagg.y }); }
    if (dm) dm.hidden = !!hm.meas;
    if (hm.meas) { line("#hmMeasL", hm.meas.c, hm.meas.d); at($("#hmC"), hm.meas.c); at($("#hmD"), hm.meas.d); var mt = $("#hmMeasT"); if (mt) { mt.textContent = cmt(matt(hm.meas.c, hm.meas.d)) + " cm"; tag(mt, mid(hm.meas.c, hm.meas.d, -0.05)); } }
    hm.extra.forEach(function (it, i) {
      var e = $("#hmX" + i), s2 = $("#hmXs" + i); if (!e) return; var gx = geoOf(it), w2 = gx.w * kFor(gx, it.pos);
      e.style.width = pct(w2); at(e, it.pos); e.style.transform = "translate(-50%,-100%)" + (it.flip ? " scaleX(-1)" : "");
      e.style.filter = pr ? pr.style.filter.replace(/drop-shadow\([^)]*\)\)?/, "") + (gx.hung ? " drop-shadow(" + hm.dir * 6 + "px 10px 12px rgba(0,0,0," + t.sh.toFixed(2) + "))" : "") : "";
      if (s2) { s2.hidden = gx.hung; s2.style.width = pct(w2 * 1.06); at(s2, it.pos); s2.style.opacity = t.sh.toFixed(2) * 2; s2.style.transform = "translate(calc(-50% + " + hm.dir * 9 + "%),-58%)"; }
    });
    var pe = $("#hmPet"), pt2 = $("#hmPetT");
    if (pe) { var pg = petGeo(), pk = kFor(pg, hm.petPos), hb = Math.min(0.5, pg.w * pk / 2); hm.petPos.x = clamp(hm.petPos.x, hb, 1 - hb); /* hela husdjuret syns i bilden */ pe.style.width = pct(pg.w * pk); at(pe, hm.petPos); if (pt2) { pt2.textContent = pg.c.name + ", ca " + Math.round(pg.h) + " cm"; tag(pt2, { x: hm.petPos.x, y: Math.min(0.93, hm.petPos.y + 0.018) }); } }
    djup().forEach(function (o, i) { if (o.el) o.el.style.zIndex = 3 + i; });
    var rd = $("#hmRead"); if (rd && hm.set) rd.innerHTML = readout(g);
    var tn = $("#hmTone"); if (tn && document.activeElement !== tn) tn.value = hm.tone;
  }
  /* det som hänger ligger längst bak, sedan ordnas allt efter hur långt fram på golvet det står */
  function djup() {
    var l = hm.extra.map(function (it, i) { return { it: it, g: geoOf(it), pos: it.pos, flip: it.flip, el: $("#hmX" + i) }; });
    l.push({ g: geo(), pos: hm.pos, flip: hm.flip, el: $("#hmProd") }); if (hm.pet) l.push({ pet: 1, g: petGeo(), pos: hm.petPos, el: $("#hmPet") });
    return l.map(function (o, i) { o.i = i; o.n = o.g.hung ? -1 : o.pos.y; return o; }).sort(function (a, b) { return a.n - b.n || a.i - b.i; });
  }
  /* bilden ligger kvar överst när man rullar. Den som går med tangentbordet ska aldrig få en knapp gömd bakom den. */
  document.addEventListener("focusin", function (e) {
    var s = $("#hmStage") || $("#aiStage"), t = e.target; if (!s || !t.matches || s.contains(t) || !t.matches(":focus-visible")) return;
    var b = s.getBoundingClientRect(), r = t.getBoundingClientRect(); if (r.width && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) window.scrollBy(0, r.top - b.bottom - 18);
  });
  function grab(el, pt, end) {
    if (!el) return; var on = false, sx, sy, ox, oy;
    el.addEventListener("pointerdown", function (e) { on = true; sx = e.clientX; sy = e.clientY; ox = pt.x; oy = pt.y; try { el.setPointerCapture(e.pointerId); } catch (x) { } el.classList.add("grab"); $("#hmStage").classList.add("drar"); e.preventDefault(); });
    el.addEventListener("pointermove", function (e) { if (!on) return; var r = $("#hmStage").getBoundingClientRect(); pt.x = clamp(ox + (e.clientX - sx) / r.width, 0.01, 0.99); pt.y = clamp(oy + (e.clientY - sy) / r.height, 0.01, 0.99); place(); });
    var up = function () { if (!on) return; on = false; el.classList.remove("grab"); var hs = $("#hmStage"); if (hs) hs.classList.remove("drar"); if (end) end(); place(); };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); var s = e.shiftKey ? 0.03 : 0.006; pt.x = clamp(pt.x + d[0] * s, 0.01, 0.99); pt.y = clamp(pt.y + d[1] * s, 0.01, 0.99); if (end) end(); place(); });
  }

  /* ---------- AI: hitta ett känt mått i bilden ---------- */
  ACT.hmAi = async function () {
    if (hm.aiBusy) return; hm.aiBusy = true; var b = $("#hmAiBtn"); if (b) { b.disabled = true; b.textContent = "Letar efter ett mått …"; }
    try {
      var sample = window.claude && await window.claude.use("sample"); if (!sample || !hm.blob) throw 0;
      var lim = await sample.limits(); if (!lim || !lim.images) throw 0;
      var r = await sample('Du ser ett foto av ett rum hemma hos någon. Hitta EN sak i bilden som har ett känt standardmått och syns tydligt, helst nära golvytan där en hundbädd eller ett klösträd kan stå. Bra exempel: dörrblad på innerdörr (204 cm högt), dörrhandtag (105 cm över golvet, mät från golvet upp till handtaget), köksbänk (90 cm hög), sitthöjd på matstol (45 cm över golvet), A4-papper (29,7 cm långsida), golvlist (höjd oftast 7 cm). Svara ENDAST med JSON: {"found":true eller false,"label":"kort svenskt namn på saken","cm":tal,"x1":tal,"y1":tal,"x2":tal,"y2":tal,"light":"left" eller "right","px":tal,"py":tal}. x och y är andelar mellan 0 och 1 av bildens bredd och höjd, med origo uppe till vänster. Linjen x1,y1 till x2,y2 ska ligga längs det kända måttet. light är den sida ljuset kommer från. px,py är en ledig punkt på golvet där en hundbädd kan stå. Hittar du inget säkert mått, svara {"found":false}.', { images: [hm.blob], cache: false });
      var m = (r && r.text || "").match(/\{[\s\S]*\}/), j = m ? JSON.parse(m[0]) : null, ok = function (v) { return typeof v === "number" && v >= 0 && v <= 1; };
      if (!j || !j.found || !(j.cm >= 3 && j.cm <= 400) || !ok(j.x1) || !ok(j.y1) || !ok(j.x2) || !ok(j.y2)) { toast("AI:n hittade inget säkert mått. Välj ett själv."); }
      else {
        hm.a = { x: clamp(j.x1, 0.01, 0.99), y: clamp(j.y1, 0.01, 0.99) }; hm.b = { x: clamp(j.x2, 0.01, 0.99), y: clamp(j.y2, 0.01, 0.99) }; hm.cm = Math.round(j.cm * 10) / 10; hm.kind = "ai"; hm.label = String(j.label || "AI:ns förslag").slice(0, 30);
        if (dist(hm.a, hm.b) < 0.02) throw 0;
        hm.dir = j.light === "right" ? -1 : 1; if (ok(j.px) && ok(j.py)) hm.pos = { x: clamp(j.px, 0.05, 0.95), y: clamp(j.py, 0.2, 0.97) };
        hm.aiBusy = false; render(); toast("AI:n föreslår " + hm.label + ", " + sv(hm.cm) + " cm. Kontrollera att linjen ligger rätt."); return;
      }
    } catch (e) { toast("AI-hjälpen fungerar inte här just nu. Välj ett mått själv."); }
    hm.aiBusy = false; if (b) { b.disabled = false; b.textContent = "Låt AI hitta ett mått"; }
  };

  /* ---------- val ---------- */
  ACT.hmRef = function (el) { var r = REFS.filter(function (x) { return x[0] === el.dataset.v; })[0]; var f = hm.kind; hm.kind = r[0]; hm.cm = r[2]; hm.label = "";
    /* en dörr mäts på höjden, allt annat längs golvet */
    if (f !== r[0] && (r[0] === "dorr" || f === "dorr")) { var d = r[0] === "dorr"; hm.a = d ? { x: .5, y: .72 } : { x: .32, y: .8 }; hm.b = d ? { x: .5, y: .3 } : { x: .62, y: .8 }; }
    render(); };
  ON.hmCm = function (el) { var v = num(el.value); if (v >= 1 && v <= 600) { hm.cm = v; hm.label = hm.kind === "ai" ? hm.label : ""; place(); } };
  ACT.hmOk = function () { var cm = $("#hmCm"), v = cm && num(cm.value); if (cm && !(v >= 5 && v <= 600)) { T.felVid(cm, "Skriv måttet i centimeter, mellan 5 och 600."); return; } if (cm && Math.abs(v - hm.cm) > .01) hm.cm = v; if (hm.kind === "a4" && Math.abs(hm.cm - 29.7) > .3) hm.kind = "eget"; /* då är det något annat än ett A4 som mäts */ if (dist(hm.a, hm.b) < 0.02) { toast("Dra isär linjens ändar över det du mäter"); return; } raknaKam(); if (hm.cam) hm.pos = { x: clamp((hm.a.x + hm.b.x) / 2, .1, .9), y: clamp(Math.max(hm.a.y, hm.b.y) + (hm.kind === "dorr" ? .04 : .01), .1, .97) }; stall(false); hm.set = true; hm.auto = true; keep(); toStage(); };
  ACT.hmRedo = function () { tyst(); hm.res = null; hm.set = false; hm.meas = null; hm.cam = null; if (hm.src0) hm.src = hm.src0; if (hm.ex) { hm.pap = null; } keep(); toSvar(); };
  ACT.hmPick = function (el) { tyst(); hm.res = null; var f = HUNG[P().kind]; hm.pid = el.dataset.id; hm.ci = 0; hm.sz = null; hm.auto = true; stall(f); keep(); toStage(); };
  /* det som hänger börjar en bit upp på väggen, det som står börjar på golvet */
  function stall(f) {
    var n = HUNG[P().kind]; if (!hm.cam || !!n === !!f) return;
    if (n) { var g = hm.cam.golv({ x: hm.pos.x, y: hm.vagg.y }); hm.pos.y = clamp(hm.cam.bild(g, 85).y, Math.min(.22, hm.vagg.y - .02), Math.max(.1, hm.vagg.y - .02)); } else hm.pos.y = clamp(hm.vagg.y + .1, .1, .95);
  }
  ACT.hmCol = function (el) { hm.res = null; hm.ci = +el.dataset.i; render(); };
  ACT.hmSize = function (el) { hm.sz = el.dataset.v; render(); };
  ACT.hmDir = function (el) { hm.dir = +el.dataset.v; place(); $$("[data-act=hmDir]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === hm.dir)); }); };
  ACT.hmFlip = function (el) { hm.flip = !hm.flip; place(); if (el && el.setAttribute) el.setAttribute("aria-pressed", String(hm.flip)); };
  ON.hmTone = function (el) { hm.auto = false; hm.tone = +el.value; place(); };
  ACT.hmMeas = function () { hm.meas = hm.meas ? null : { c: { x: clamp(hm.pos.x - 0.2, 0.05, 0.9), y: clamp(hm.pos.y + 0.05, 0.05, 0.95) }, d: { x: clamp(hm.pos.x + 0.2, 0.1, 0.95), y: clamp(hm.pos.y + 0.05, 0.05, 0.95) } }; keep(); toStage(); };
  function addOne(it, quiet) { var p = prod(it.pid); T.addCart(p.id, it.ci, p.sizes ? (p.sizes.indexOf(it.sz) >= 0 ? it.sz : T.fit(p, T.who(p)).size || p.sizes[0]) : null, null, quiet); }
  ACT.hmAdd = function () { var l = items(); l.forEach(function (it, i) { addOne(it, i < l.length - 1); }); };
  ACT.hmMore = function () {
    hm.res = null; if (items().length >= MAXN) { toast("Fyra produkter i samma bild räcker. Ta bort en först."); return; }
    hm.extra.push({ pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), pos: { x: hm.pos.x, y: hm.pos.y }, flip: hm.flip });
    var used = items().map(function (x) { return x.pid; }), nx = listFor().filter(function (q) { return used.indexOf(q.id) < 0; })[0] || list()[0];
    hm.pid = nx.id; hm.ci = 0; hm.sz = null; hm.flip = false; hm.pos = { x: clamp(hm.pos.x + (hm.pos.x > 0.62 ? -0.28 : 0.24), 0.1, 0.9), y: hm.pos.y }; stall(HUNG[prod(hm.extra[hm.extra.length - 1].pid).kind]);
    render(); toast(nx.n + " ligger i bilden. Dra den på plats eller byt produkt.");
  };
  ACT.hmSel = function (el) { var k = +el.dataset.k, x = hm.extra[k]; hm.extra[k] = { pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), pos: hm.pos, flip: hm.flip }; hm.pid = x.pid; hm.ci = x.ci; hm.sz = x.sz; hm.pos = x.pos; hm.flip = x.flip; render(); };
  ACT.hmDrop = function (el) { var k = +el.dataset.k, x = hm.extra.splice(k, 1)[0], n = x && prod(x.pid); render(); if (x) toast((n ? n.n : "Produkten") + " är borttagen ur bilden", function () { if (items().length >= MAXN) return; hm.extra.splice(Math.min(k, hm.extra.length), 0, x); render(); }); };
  /* djuret ställs där det är som mest plats, en bit från produkterna */
  ACT.hmPet = function () {
    hm.pet = !hm.pet;
    if (hm.pet) { var xs = items().map(function (it) { return it.pos.x; }), best = 0.2, bd = -1; [0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86].forEach(function (c) { var d = Math.min.apply(null, xs.map(function (x) { return Math.abs(x - c); })); if (d > bd) { bd = d; best = c; } }); hm.petPos = { x: best, y: hm.pos.y }; }
    render();
  };

  /* ---------- färdig bild: förgjord för exempelrummet, annars från bildservern när den är påkopplad ---------- */
  function shotEx() { return hm.ex && !hm.extra.length ? T.aiShot("rum", hm.pid, hm.ci) : ""; }
  function names() { return items().map(function (it) { var q = prod(it.pid); return q.n + " i " + q.col[it.ci].n.toLowerCase(); }); }
  ACT.hmPic = async function () {
    if (hm.busy) return; var src = shotEx(), kind = "exempel";
    if (!src) {
      if (!T.aiLive()) return; hm.busy = true; render();
      try { src = await T.aiRoom(hm.src, items().map(function (it) { var g = geoOf(it); return { pid: it.pid, ci: it.ci, x: +it.pos.x.toFixed(3), y: +it.pos.y.toFixed(3), w: +(g.w * kFor(g, it.pos)).toFixed(3), size: { w: g.d[0], h: g.d[1], d: g.d[2] } }; }), { cm: hm.cm, a: hm.a, b: hm.b }); kind = "ai"; }
      catch (e) { hm.busy = false; render(); toast(e.message); return; }
      hm.busy = false;
    }
    hm.res = { src: src, kind: kind, label: (hm.ex ? "Exempelrummet" : "Ditt rum") + " med " + names().join(" och ") }; render();
  };
  ACT.hmPicOff = function () { hm.res = null; render(); };
  function picOf() { return { mode: "rum", ex: hm.ex, before: hm.src, after: hm.res.src, label: hm.res.label, kind: hm.res.kind, stamp: hm.res.kind === "ai" ? "AI-genererad förhandsvisning" : "AI-genererat exempel", w: Math.round(1000 * hm.ar), h: 1000, items: items().map(function (it) { return { id: it.pid, ci: it.ci, sz: it.sz }; }) }; }
  ACT.hmPicSave = function (el) { T.studioSave(picOf(), el, hm.res); };
  ACT.hmPicDl = function (el) { T.studioDl(picOf(), el); };
  ACT.hmPicDela = function (el) { T.studioDela(picOf(), el); };

  /* ---------- spara: rita ihop montaget till en bild ---------- */
  function drawOne(x, el, g, pos, flip, W, H, t, sil) {
    var w = g.w * kFor(g, pos) * W, h = w * el.naturalHeight / el.naturalWidth, bx = pos.x * W, by = pos.y * H;
    if (!g.hung) { x.save(); x.translate(bx + hm.dir * w * 0.09, by - w * 0.01); x.scale(1, 0.17); var gr = x.createRadialGradient(0, 0, 0, 0, 0, w * 0.56); gr.addColorStop(0, "rgba(0,0,0," + Math.min(0.75, t.sh * 1.7) + ")"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, w * 0.56, 0, 6.3); x.fill(); x.restore(); }
    var o = document.createElement("canvas"), ox = o.getContext("2d"); o.width = Math.max(2, Math.round(w)); o.height = Math.max(2, Math.round(h));
    if (flip) { ox.translate(o.width, 0); ox.scale(-1, 1); } ox.drawImage(el, 0, 0, o.width, o.height); ox.setTransform(1, 0, 0, 1, 0, 0); ox.globalCompositeOperation = "source-atop";
    if (sil) { ox.fillStyle = "rgba(16,33,26,.62)"; ox.fillRect(0, 0, o.width, o.height); }
    else {
      if (t.b < 1) { ox.fillStyle = "rgba(0,0,0," + (1 - t.b).toFixed(3) + ")"; ox.fillRect(0, 0, o.width, o.height); } else if (t.b > 1) { ox.fillStyle = "rgba(255,255,255," + ((t.b - 1) * 0.8).toFixed(3) + ")"; ox.fillRect(0, 0, o.width, o.height); }
      if (t.warm > 0.02) { ox.fillStyle = "rgba(150,96,40," + (t.warm * 0.45).toFixed(3) + ")"; ox.fillRect(0, 0, o.width, o.height); }
    }
    if (g.hung) { x.save(); x.shadowColor = "rgba(0,0,0," + t.sh + ")"; x.shadowBlur = W * 0.012; x.shadowOffsetX = hm.dir * W * 0.006; x.shadowOffsetY = W * 0.01; x.drawImage(o, bx - w / 2, by - h); x.restore(); } else x.drawImage(o, bx - w / 2, by - h);
  }
  /* big: större bild för att dela eller ladda ner; annars liten nog för kontot */
  function compose(big) {
    var ph = $("#hmPhoto"), pr = $("#hmProd"); if (!ph || !pr || !ph.complete || !pr.complete || !pr.naturalWidth) return null;
    var g = geo(), t = tone(), W = Math.min(big ? 1600 : 1000, ph.naturalWidth), out = null;
    var names = items().map(function (it) { var gx = geoOf(it); return gx.p.n + (Object.keys(gx.p.dim).length > 1 ? " " + gx.sz : ""); });
    for (var tryN = 0; tryN < 4 && !out; tryN++) {
      var H = Math.round(W / hm.ar), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H;
      x.drawImage(ph, 0, 0, W, H);
      djup().forEach(function (o) { if (o.el && o.el.complete && o.el.naturalWidth) drawOne(x, o.el, o.pet ? { w: o.g.w, hung: false } : o.g, o.pos, o.flip, W, H, t, o.pet && o.g.sil); });
      var fs = Math.max(13, Math.round(W * 0.019)), txt = (names.length > 1 ? names.join(" + ") : names[0] + " · " + g.d[0] + " × " + g.d[1] + " × " + g.d[2] + " cm") + " · montage i skala · tufsa";
      x.font = "500 " + fs + "px sans-serif"; var tw = x.measureText(txt).width; x.fillStyle = "rgba(14,42,30,.78)"; x.fillRect(0, H - fs * 2.2, Math.min(W, tw + fs * 1.6), fs * 2.2); x.fillStyle = "#FBF6EC"; x.textBaseline = "middle"; x.fillText(txt, fs * 0.8, H - fs * 1.1, W - fs * 1.6);
      try { var u = c.toDataURL("image/jpeg", big ? 0.88 : 0.8 - tryN * 0.1); if (big || u.length < 225000) out = u; else W = Math.round(W * 0.8); } catch (e) { return null; }
    }
    return out;
  }
  function blobOf(u) { var b = atob(u.split(",")[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: "image/jpeg" }); }
  ACT.hmShare = async function () {
    var u = compose(true); if (!u) { toast("Bilden gick inte att skapa. Prova igen."); return; }
    try { await navigator.share({ files: [new File([blobOf(u)], "tufsa-i-rummet.jpg", { type: "image/jpeg" })], title: "Vad tycker du?", text: "Så här skulle den se ut hemma hos oss. Montage i skala från Tufsa." }); }
    catch (e) { if (e && e.name === "AbortError") return; if (dl || webb) ACT.hmDl(); else toast("Delningen fungerar inte här. Spara bilden på kontot i stället."); }
  };
  ACT.hmDl = async function () {
    if (!dl && !webb) { toast("Nedladdning fungerar inte i den här vyn."); return; }
    var u = compose(true); if (!u) { toast("Bilden gick inte att skapa. Prova igen."); return; }
    if (!dl) { var a = document.createElement("a"); a.href = URL.createObjectURL(blobOf(u)); a.download = "tufsa-i-rummet.jpg"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast("Bilden är nedladdad"); return; }
    try { await dl.save({ filename: "tufsa-i-rummet.jpg", data: blobOf(u) }); toast("Bilden är nedladdad"); }
    catch (e) { var c = e && e.code; if (c === "declined") return; if (c === "rate_limited") { toast("Vänta ett ögonblick och försök igen."); return; } if (c === "host_unavailable") { dl = null; var b = $("#hmDl"); if (b) b.hidden = true; toast("Appen kan inte spara filer. Öppna sidan i en webbläsare för att ladda ner."); return; } toast("Bilden gick inte att ladda ner."); }
  };
  ACT.hmSave = function () {
    if (!T.acct.isIn()) { T.acct.open(function () { render(); setTimeout(ACT.hmSave, 400); }, "Skapa ett konto för att spara bilden."); return; }
    var u = compose(); if (!u) { toast("Bilden gick inte att spara. Prova igen."); return; } if (u === hm.sparad && T.acct.harShot(u)) { toast("Den här bilden är redan sparad", T.visaBilder, "Visa"); return; }
    var ok = T.acct.saveShot({ img: u, pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), cm: hm.cm, more: hm.extra.map(function (it) { return { pid: it.pid, ci: it.ci, sz: geoOf(it).sz }; }) }, hm.src, hm.ar); if (ok) { hm.sparad = u; toast("Bilden är sparad i Mina bilder", T.visaBilder, "Visa"); } else if (ok === false) toast("Bilden gick inte att spara. Prova igen.");
  };

  /* ---------- vyn ---------- */
  var CAM = '<svg viewBox="0 0 24 24"><path d="M4 8h3l1.500-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.200" r="3.400"/></svg>';
  function chips(act, l, sel) { return '<div class="chips">' + l.map(function (o) { return '<button type="button" class="chip" data-act="' + act + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(sel) === String(o[0])) + '">' + esc(o[1]) + "</button>"; }).join("") + "</div>"; }
  /* kattägare börjar med klösträdet, inte hundbädden */
  function forval() { if (hm.fv) return; hm.fv = 1; if (!hm.from && hm.pid === "moln-badd" && S.pets.length && T.cur().species === "katt" && prod("tall-klostrad") && T.hemma.can("tall-klostrad")) { hm.pid = "tall-klostrad"; hm.ci = 0; hm.sz = null; } }
  function demo() { forval(); if (S.pets.length && T.cur().species === "katt") return '<figure class="hm-demo trad" aria-hidden="true"><img class="room" src="' + T.IMG + 'room-900.webp" alt=""><i class="a4"></i><span class="mline a4l"><b>A4 · 29,7 cm</b></span><img class="bed" src="' + T.IMG + 'c-tall-klostrad.webp" alt=""><span class="tag">' + (T.live() ? "Klösträd" : "Tall klösträd") + ', 148 cm</span><span class="ok">Får plats</span></figure>'; return '<figure class="hm-demo" aria-hidden="true"><img class="room" src="' + T.IMG + 'room-900.webp" alt=""><i class="a4"></i><span class="mline a4l"><b>A4 · 29,7 cm</b></span><img class="bed" src="' + T.IMG + 'c-moln-badd.webp" alt=""><span class="mline bedl"><b>110 cm</b></span><span class="tag">' + (T.live() ? "Hundbädd" : "Moln hundbädd") + ', storlek L</span><span class="ok">Får plats</span></figure>'; }
  function start() {
    var out = !T.acct.isIn() && left() <= 0;
    var pk = hm.from && prod(hm.from);
    return '<div class="hm-start">' + (pk ? '<p class="hm-pk"><span class="th">' + T.thumb(pk, 0, hm.ci) + "</span><span>Du provar <b>" + esc(pk.n) + "</b></span></p>" : "") + '<div class="hm-drop"><div class="hm-txt">' + (out ? '<h2>De fria bilderna är slut.</h2><p>Skapa ett konto, så kan du prova hur många bilder du vill och spara dem.</p><div class="acts"><button class="btn sun" data-act="hmGate">Skapa konto</button><button class="btn ghost" data-act="hmEx">Prova med vårt exempelrum</button></div>'
      : '<h2>Lägg ett <span style=\"white-space:nowrap\">A4-papper</span> på golvet och ta en bild.</h2><p>Tufsa räknar ut hur stort allt är och tar bort pappret ur bilden. Inget papper hemma? Då räcker en dörr.</p><div class="acts"><label class="btn sun hm-file hm-cam">' + CAM + 'Ta en bild<input type="file" accept="image/*" capture="environment" data-ch="hmFile"></label><label class="btn pri hm-file">Välj en bild<input type="file" accept="image/*" data-ch="hmFile"></label><button class="btn ghost" data-act="hmEx">Prova med vårt exempelrum</button></div><p class="note">' + (T.acct.isIn() ? "Bilden stannar i din webbläsare tills du sparar den på kontot." : left() + " av " + FREE + " bilder kvar utan konto. Bilden stannar i din webbläsare.") + "</p>") +
      '</div>' + demo() + '</div><div class="steps hm-steps"><div><b>Ta eller välj en bild</b><span class="note">Av platsen där bädden, klösträdet eller skålen ska stå.</span></div><div><b>Tufsa hittar måttet</b><span class="note">Lägg ett A4-papper på golvet, så sköter vi resten. Annars drar du en linje över något du vet längden på.</span></div><div><b>Se den på plats</b><span class="note">Dra den vart du vill. Den blir mindre längre in i rummet, precis som på riktigt.</span></div></div></div>';
  }
  /* bilder från Shopify måste hämtas med CORS, annars får montaget inte sparas */
  function co(p) { return p.ext ? ' crossorigin="anonymous"' : ""; }
  function view() {
    if (!list().length) return '<div class="panel stack"><h2>Snart kan du prova i rummet.</h2><p>Just nu finns inga bäddar, klösträd eller skålar som går att ställa i en bild. Hela sortimentet hittar du i butiken.</p><div class="acts"><a class="btn pri" href="#butik/baddar">Se bäddar</a><a class="btn ghost" href="#butik/kattmobler">Se kattmöbler</a></div></div>';
    hm.extra = hm.extra.filter(function (it) { return can(it.pid); });
    var p = P(), g = hm.src ? geo() : null, ks = Object.keys(p.dim);
    if (!hm.src) return start();
    var ref = REFS.filter(function (r) { return r[0] === hm.kind; })[0];
    var stage = '<div class="stage hm-stage' + (hm.set ? " set" : "") + '" id="hmStage" style="--ar:' + hm.ar.toFixed(4) + '"><img class="hm-photo" id="hmPhoto" src="' + hm.src + '" alt="' + (hm.ex ? "Exempelrum med ljus vägg och trägolv" : "Din bild av rummet") + '" draggable="false">' +
      '<svg class="hm-svg" aria-hidden="true"' + (hm.set && hm.cam ? '><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" width="100%" height="100%"><polygon id="hmYta" class="yta"/></svg>' : hm.pap && !hm.set ? ' data-pap="1"><line id="hmP0" class="pap"/><line id="hmP1" class="pap"/><line id="hmP2" class="pap"/><line id="hmP3" class="pap"/>' : ">") + (hm.set && hm.cam || hm.letar ? "" : '<line id="hmRefL" class="ref"/>') + (hm.set && hm.cam && hangd() ? '<line id="hmVaggL" class="vagg"/>' : "") + (hm.meas ? '<line id="hmMeasL" class="meas"/>' : "") + "</svg>" +
      (hm.set && hm.pet ? (function () { var pg = petGeo(); return '<img class="hm-pet' + (pg.sil ? " sil" : "") + '" id="hmPet" src="' + pg.src + '" alt="' + esc(pg.c.name) + (pg.sil ? ", silhuett" : "") + " i skala, ungefär " + Math.round(pg.h) + ' cm hög. Flytta med piltangenterna." tabindex="0" draggable="false"><span class="hm-dim pet" id="hmPetT"></span>'; })() : "") +
      (hm.set ? hm.extra.map(function (it, i) { var q = prod(it.pid); return '<i class="hm-sh" id="hmXs' + i + '"></i><img class="hm-prod ex" id="hmX' + i + '"' + co(q) + ' src="' + T.cut(q, it.ci) + '" alt="' + esc(q.n + ", " + q.col[it.ci].n) + '. Flytta med piltangenterna." tabindex="0" draggable="false">'; }).join("") : "") +
      (hm.set ? '<i class="hm-sh" id="hmSh"></i><img class="hm-prod" id="hmProd"' + co(p) + ' src="' + T.cut(p, hm.ci) + '" alt="' + esc(p.n + ", " + p.col[hm.ci].n) + '. Flytta med piltangenterna." tabindex="0" draggable="false"><span class="hm-dim" id="hmDim"></span>' : "") +
      (hm.letar ? '<span class="pa-letar hm-letar" role="status"><i></i>Letar efter ett A4-papper…</span>' : hm.set && hm.cam ? "" : '<span class="hm-tag ref" id="hmRefT"></span>') + (hm.set && hm.cam && hangd() ? '<button class="hm-vagg" id="hmVagg" aria-label="Golvlisten under det som hänger. Flytta med piltangenterna."><span>Dra till golvlisten</span></button>' : "") + (hm.set || hm.letar || hm.pap ? "" : '<button class="hm-h" id="hmA" aria-label="Måttlinjens ena ände. Flytta med piltangenterna."></button><button class="hm-h" id="hmB" aria-label="Måttlinjens andra ände. Flytta med piltangenterna."></button>') +
      (hm.meas ? '<span class="hm-tag meas" id="hmMeasT"></span><button class="hm-h meas" id="hmC" aria-label="Mätlinjens ena ände"></button><button class="hm-h meas" id="hmD" aria-label="Mätlinjens andra ände"></button>' : "") +
      '<span class="ai-stamp">' + (hm.set ? "Montage i skala" : hm.letar ? "" : hm.pap ? "Hittat i bilden" : "Dra linjens ändar") + '</span><button type="button" class="hm-byt" data-act="hmNew">Byt bild</button></div>';
    var s2 = hm.set
      ? '<div class="panel stack hm-done"><div class="hm-row"><span><b>Mått: ' + esc(hm.label ? hm.label + ", " : hm.kind === "a4" ? "A4-papper, " : hm.kind === "dorr" ? "dörr, " : "") + sv(hm.cm) + ' cm</b><small class="note">' + (hm.cam ? "Storleken räknas om när du flyttar produkten." : "Skalan gäller där du mätte.") + '</small></span><button class="linkbtn" data-act="hmRedo">Ändra mått</button></div></div>'
      : hm.letar ? '<div class="panel stack hm-svar"><h3>Tufsa tittar på bilden</h3><p class="note">Det tar någon sekund. Bilden stannar i din webbläsare.</p></div>'
      : hm.pap ? '<div class="panel stack hm-svar sol"><h3>Är det här ditt A4-papper?</h3>' + (hm.pap.kort ? '<img class="hm-kort" src="' + hm.pap.kort + '" alt="Närbild av pappret som hittades" width="660" height="300">' : "") + '<p>Den gula linjen ska ligga på en av långsidorna.</p><div class="acts"><button class="btn pri" data-act="hmPapOk">Ja, det stämmer</button><button class="btn ghost" data-act="hmPapNej">Nej, jag visar själv</button></div><button class="linkbtn" data-act="hmPapVand">Den gula linjen ligger på en kortsida</button></div>'
      : '<div class="panel stack hm-svar"><h3>Visa ett mått i bilden</h3>' + (hm.ex ? "" : '<p class="note">' + (hm.nej ? "Dra den gula linjen över något du vet längden på." : "Inget A4-papper hittades. Dra linjen över något du vet längden på.") + '</p>') + chips("hmRef", REFS.map(function (r) { return [r[0], r[1]]; }), hm.kind) + '<p class="note">' + esc(hm.kind === "ai" ? "AI:ns förslag: " + hm.label + ". Kontrollera att linjen ligger rätt och justera längden om det behövs." : ref ? ref[3] : "") + '</p><label class="f" for="hmCm">Linjens längd i centimeter<input class="field" id="hmCm" inputmode="decimal" value="' + sv(hm.cm) + '" data-on="hmCm"></label>' + (hm.kind === "eget" ? '<label class="check"><input type="checkbox" data-ch="hmPg"' + (hm.pg ? " checked" : "") + '> Linjen ligger på golvet</label>' : "") + '<div class="acts"><button class="btn pri" data-act="hmOk">Måttet stämmer</button>' + (window.claude && !hm.ex ? '<button class="btn ghost" id="hmAiBtn" data-act="hmAi">Låt AI hitta ett mått</button>' : "") + '</div>' + (window.claude && !hm.ex ? '<p class="note">Väljer du AI-hjälpen skickas bilden till Claude för analys. Den sparas inte.</p>' : "") + "</div>";
    var s3 = !hm.set ? "" : '<div class="panel stack"><div class="hm-row"><h3>' + esc(p.n) + '</h3><b class="price" style="font-size:22px">' + kr(p.pr) + '</b></div><p class="hm-read" id="hmRead"></p>' +
      (p.col.length > 1 ? "<div><b class=\"hm-l\">Färg: " + esc(p.col[hm.ci].n) + '</b><div class="dots">' + p.col.map(function (k, i) { return '<button type="button" class="dot' + (k.okand ? " txt" : "") + '" style="--c:' + k.hex + '" data-act="hmCol" data-i="' + i + '" aria-pressed="' + (i === hm.ci) + '" aria-label="' + esc(k.n) + '">' + (k.okand ? esc(k.n) : "") + "</button>"; }).join("") + "</div></div>" : "") +
      (ks.length > 1 ? '<div><b class="hm-l">Storlek</b>' + chips("hmSize", ks.map(function (k) { return [k, k + " · " + p.dim[k][0] + " cm"]; }), hm.sz) + "</div>" : "") +
      '<div class="acts"><button class="btn pri" data-act="hmAdd">' + (hm.extra.length ? "Lägg allt i varukorgen · " + kr(items().reduce(function (a, it) { return a + prod(it.pid).pr; }, 0)) : "Lägg i varukorgen") + '</button>' + (hm.res ? "" : '<button class="btn sun" data-act="hmSave">Spara bilden</button>') + "</div>" +
      (hm.res ? "" : '<div class="hm-share"><span class="note">Visa familjen innan du köper:</span>' + (canShare() ? '<button class="btn ghost sm" data-act="hmShare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>Dela bilden</button>' : "") + '<button class="btn ghost sm" id="hmDl" data-act="hmDl"' + (dl || webb ? "" : " hidden") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>Ladda ner</button>' + (canShare() || dl || webb ? "" : '<span class="note">Spara bilden på kontot och visa den på mobilen.</span>') + "</div>") +
      '<details class="hm-more"><summary>Finjustera ljus och skugga</summary><div class="stack"><label class="f" for="hmTone">Ljus på produkten<input id="hmTone" type="range" min="0.6" max="1.15" step="0.01" value="' + hm.tone + '" data-on="hmTone"></label><div><b class="hm-l">Ljuset kommer från</b><div class="chips"><button type="button" class="chip" data-act="hmDir" data-v="1" aria-pressed="' + (hm.dir === 1) + '">Vänster</button><button type="button" class="chip" data-act="hmDir" data-v="-1" aria-pressed="' + (hm.dir === -1) + '">Höger</button><button type="button" class="chip" data-act="hmFlip" aria-pressed="' + !!hm.flip + '">Spegelvänd produkten</button></div></div></div></details></div>' +
      '<div class="panel stack"><div class="hm-row"><span><b>Får den plats?</b><small class="note">' + (hm.cam ? "Mät mellan två punkter på golvet, åt sidan eller inåt." : "Mät ytan i bilden, så räknar vi.") + '</small></span><button class="btn ghost sm" data-act="hmMeas" aria-pressed="' + !!hm.meas + '">' + (hm.meas ? "Ta bort mätlinjen" : "Mät en yta") + "</button></div></div>" +
      '<div class="panel stack"><div class="hm-row"><span><b>I bilden</b><small class="note">' + items().length + " av " + MAXN + ' produkter. Välj en för att ändra den.</small></span>' + (items().length < MAXN ? '<button class="btn ghost sm" data-act="hmMore">+ Lägg till</button>' : "") + '</div><div class="hm-in">' + items().map(function (it, i) { var q = prod(it.pid), gx = geoOf(it); return '<div class="hm-it' + (it.on ? " on" : "") + '"><span class="th">' + T.thumb(q, 0, it.ci) + "</span><span><b>" + esc(q.n) + "</b><small>" + esc((Object.keys(q.dim).length > 1 ? gx.sz + " · " : "") + q.col[it.ci].n) + "</small></span>" + (it.on ? '<span class="pill ok">Vald</span>' : '<button class="btn ghost sm" data-act="hmSel" data-k="' + i + '">Välj</button><button class="ib sm" data-act="hmDrop" data-k="' + i + '" aria-label="Ta bort ' + esc(q.n) + ' ur bilden"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>') + "</div>"; }).join("") + '</div><label class="check"><input type="checkbox" data-ch="hmPetT"' + (hm.pet ? " checked" : "") + "> Visa " + esc(T.cur().name) + " bredvid, för skalans skull" + "</label></div>" +
      '<div class="panel stack"><h3>' + (hm.extra.length ? "Byt den valda produkten" : "Byt produkt") + '</h3><div class="plist hm-list">' + (function (ml) { return T.merLista("rum", ml.length + "", ml.length, { auto: 1e4, minst: ml.map(function (q) { return q.id; }).indexOf(p.id) + 1, html: function (a, z) { return ml.slice(a, z).map(function (q) { return '<button class="pick" data-act="hmPick" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '"><span class="th">' + T.thumb(q) + "</span><span><b>" + esc(q.n) + "</b><small>" + Object.keys(q.dim).map(function (k) { return q.dim[k][BYH[q.kind] ? 1 : 0]; }).join(" / ") + " cm " + (BYH[q.kind] ? "hög" : "bred") + "</small></span><b>" + kr(q.pr) + "</b></button>"; }).join(""); } }); })(list()) + "</div></div>";
    var sx = shotEx();
    if (hm.res) stage = '<div class="ai-stage ai-cmp" id="hmRes" style="aspect-ratio:' + hm.ar.toFixed(4) + ";--r:" + hm.ar.toFixed(4) + ';--s:50%"><img class="ai-before" src="' + hm.src + '" alt="Före"><img class="ai-after" src="' + hm.res.src + '" alt="Efter: ' + esc(hm.res.label) + '"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter">' + (hm.res.kind === "ai" ? '<span class="ai-stamp">AI-genererad förhandsvisning</span>' : "") + "</div>";
    if (hm.set) stage += hm.res ? '<div class="acts hm-pic"><button class="btn pri" data-act="hmPicOff">Flytta produkten</button><button class="btn sun" data-act="hmPicSave"' + (hm.res.sparad ? " disabled>Sparad" : ">Spara bilden") + "</button>" + (canShare() ? '<button class="btn ghost" data-act="hmPicDela">Dela</button>' : "") + '<button class="btn ghost" data-act="hmPicDl">Ladda ner</button></div>'
      : sx || T.aiLive() ? '<div class="acts hm-pic"><button class="btn sun" data-act="hmPic"' + (hm.busy ? " disabled" : "") + ">" + (hm.busy ? "AI:n arbetar…" : sx ? "Visa som färdig bild" : "Gör bilden verklig med AI") + '</button><span class="note">' + (sx ? "Med ljus och skuggor från rummet. Dra för att jämföra." : "Fotot skickas till vår bildserver och sparas inte där.") + "</span></div>" : "";
    return '<div class="fitroom hm"><div class="stack hm-left">' + stage + '<div class="acts hm-under"><span class="note">' + (hm.ex ? "Exempelrummet. Byt till en egen bild för att se den hemma hos dig." : (hm.cam ? "Montage i skala, inte ett foto. Räkna med några centimeters marginal." : "Montage i skala, inte ett foto. Måttet stämmer där du mätte.")) + '</span></div></div><div class="stack">' + s2 + s3 + '</div></div>';
  }
  ON.hmPg = function (el) { hm.pg = el.checked; };
  ON.hmPetT = function () { ACT.hmPet(); };
  function after() {
    if (!hm.src || hm.res) return;
    hm.extra.forEach(function (it, i) { grab($("#hmX" + i), it.pos); });
    var pe = $("#hmPet"); if (pe) { grab(pe, hm.petPos); if (!pe.complete) pe.addEventListener("load", place); }
    grab($("#hmA"), hm.a); grab($("#hmB"), hm.b); grab($("#hmProd"), hm.pos); grab($("#hmVagg"), hm.vagg);
    if (hm.meas) { grab($("#hmC"), hm.meas.c); grab($("#hmD"), hm.meas.d); }
    place(); addEventListener("resize", place); T.onLeave(function () { removeEventListener("resize", place); });
  }
  T.hemma = { can: can, matt: function (id, ci, sz) { return geoOf({ pid: id, ci: ci, sz: sz }); }, view: view, after: after };
})();
