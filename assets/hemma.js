/* Tufsa – Provrummet, "I rummet": fota rummet, visa ett känt mått och se produkten på plats i rätt storlek.
   Bilden stannar i webbläsaren tills kunden sparar den på kontot. Resultatet är ett montage i skala, inte en AI-genererad bild. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, prod = T.prod, render = T.render;
  var BYH = { klostrad: 1, "klostrad-liten": 1 }, HUNG = { hylla: 1 }, FREE = 3;
  var REFS = [
    ["a4", "A4-papper", 29.7, "Lägg ett A4-papper på golvet där produkten ska stå. Dra linjen längs papperets långsida."],
    ["dorr", "Innerdörr", 204, "Dra linjen från golvet till dörrbladets överkant. Ett dörrblad är oftast 204 cm högt."],
    ["eget", "Eget mått", 100, "Mät något i bilden med måttband, till exempel en list eller ett bord, och skriv in längden."]
  ];
  var hm = { src: null, ar: 1.6, ex: false, a: { x: 0.3, y: 0.82 }, b: { x: 0.6, y: 0.82 }, kind: "a4", cm: 29.7, label: "", set: false, pid: "moln-badd", ci: 0, sz: null, pos: { x: 0.5, y: 0.8 }, flip: false, dir: 1, tone: 1, auto: true, meas: null, blob: null, px: null, aiBusy: false, extra: [], pet: false, petPos: { x: 0.25, y: 0.86 }, res: null, busy: false, from: null };
  var MAXN = 4, PETAR = { hund: 680 / 488, katt: 680 / 437 }, dl = null, webb = !(window.claude && claude.use);
  /* nedladdning går via plattformen; finns den inte visas ingen knapp */
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dl = d; var b = $("#hmDl"); if (b) b.hidden = !dl; }, function () { }); } catch (e) { }
  function canShare() { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } }
  var sv = function (n) { return String(Math.round(n * 10) / 10).replace(".", ","); };
  var num = function (v) { return parseFloat(String(v).replace(",", ".")) || 0; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  function list() { return T.toolList().filter(function (p) { return p.room && p.dim && D.CUT[p.id]; }); }
  function can(id) { return list().some(function (p) { return p.id === id; }); }
  function P() { if (!can(hm.pid)) hm.pid = list()[0].id; return prod(hm.pid); }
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
  function kw() { return dist(hm.a, hm.b) / Math.max(1, hm.cm); } /* andel av bildens bredd per centimeter */
  function left() { return Math.max(0, FREE - S.tries); }

  /* ---------- läs in bilden ---------- */
  function setPhoto(im, isEx) {
    var m = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    hm.res = null; hm.src = isEx ? im.src : c.toDataURL("image/jpeg", 0.86); hm.ar = c.width / c.height; hm.ex = !!isEx; hm.blob = null; hm.meas = null; hm.set = false; hm.auto = true; hm.flip = false; hm.label = "";
    /* liten kopia för att läsa av ljuset i bilden */
    var s = document.createElement("canvas"); s.width = 48; s.height = Math.max(8, Math.round(48 / hm.ar));
    try { s.getContext("2d").drawImage(c, 0, 0, s.width, s.height); hm.px = s.getContext("2d").getImageData(0, 0, s.width, s.height); } catch (e) { hm.px = null; }
    if (!isEx && c.toBlob) c.toBlob(function (b) { hm.blob = b; }, "image/jpeg", 0.8);
    if (isEx) { hm.a = { x: 0.04, y: 0.82 }; hm.b = { x: 0.96, y: 0.82 }; hm.kind = "eget"; hm.cm = 290; hm.label = "Väggens bredd"; hm.pos = { x: 0.62, y: 0.88 }; hm.dir = 1; hm.set = true; }
    else { hm.a = { x: 0.32, y: 0.8 }; hm.b = { x: 0.62, y: 0.8 }; hm.kind = "a4"; hm.cm = 29.7; hm.pos = { x: 0.5, y: 0.8 }; hm.dir = 1; }
    render();
  }
  ON.hmFile = function (el) {
    var f = el.files && el.files[0]; el.value = "";
    if (!f || !/^image\//.test(f.type)) { toast("Välj en bildfil"); return; }
    if (!T.acct.isIn() && left() <= 0) { gate(); return; }
    var r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { if (!T.acct.isIn()) { S.tries++; T.save(); } setPhoto(im, false); }; im.onerror = function () { toast("Bilden gick inte att läsa. Prova en annan."); }; im.src = r.result; };
    r.readAsDataURL(f);
  };
  function gate() { T.acct.open(function () { render(); }, "Skapa ett konto för fler bilder."); }
  ACT.hmGate = gate;
  ACT.hmEx = function () { var im = new Image(); im.onload = function () { setPhoto(im, true); }; im.onerror = function () { toast("Exempelbilden gick inte att läsa"); }; im.src = T.IMG + "ai-rum-fore.webp"; };
  ACT.hmNew = function () { hm.src = null; hm.px = null; hm.blob = null; hm.extra = []; hm.pet = false; hm.res = null; render(); };
  ACT.homeThis = function (el) { hm.pid = el.dataset.id; hm.ci = +el.dataset.ci || 0; hm.sz = el.dataset.sz || null; hm.from = can(hm.pid) ? hm.pid : null; hm.res = null; T.go("provrummet/rummet"); };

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
    var space = dist(hm.meas.c, hm.meas.d) / kw(), need = g.d[0], p = g.p, out = "Ytan du mätte är " + sv(space) + " cm. ";
    if (space >= need) return out + p.n + (hm.sz !== "En storlek" && Object.keys(p.dim).length > 1 ? " " + hm.sz : "") + " är " + need + " cm bred och får plats med " + sv(space - need) + " cm till godo.";
    var alt = Object.keys(p.dim).filter(function (k) { return p.dim[k][0] <= space; }).pop();
    return out + "Den här storleken är " + need + " cm bred och får inte plats, det fattas " + sv(need - space) + " cm." + (alt ? " Storlek " + alt + " (" + p.dim[alt][0] + " cm) får plats." : "");
  }
  function readout(g) {
    var low = Math.max(hm.a.y, hm.b.y), off = hm.pos.y - low, t = "<b>" + esc(g.p.n) + (Object.keys(g.p.dim).length > 1 ? " " + esc(hm.sz) : "") + "</b> är " + g.d[0] + " cm bred, " + g.d[1] + " cm hög och " + g.d[2] + " cm djup.";
    var f = fitText(g); if (f) t += " " + esc(f);
    if (!hm.ex && Math.abs(off) > 0.14) t += ' <span class="hm-hint">Produkten står ' + (off > 0 ? "närmare kameran" : "längre bort") + " än där du mätte, så storleken är ungefärlig. Mät där den ska stå för ett exakt mått.</span>";
    return t;
  }
  function place() {
    var st = $("#hmStage"); if (!st) return; var g = geo(), k = kw(), t = tone();
    line("#hmRefL", hm.a, hm.b); at($("#hmA"), hm.a); at($("#hmB"), hm.b);
    var rt = $("#hmRefT"); if (rt) { rt.textContent = (hm.label ? hm.label + ", " : "") + sv(hm.cm) + " cm"; tag(rt, hm.set ? { x: Math.min(hm.a.x, hm.b.x), y: (hm.a.x < hm.b.x ? hm.a.y : hm.b.y) - 0.045 } : mid(hm.a, hm.b, 0.045)); }
    var pr = $("#hmProd"), sh = $("#hmSh"), dm = $("#hmDim");
    if (pr) {
      var w = g.w * k; pr.style.width = pct(w); at(pr, hm.pos);
      pr.style.transform = "translate(-50%,-100%)" + (hm.flip ? " scaleX(-1)" : "");
      pr.style.filter = "brightness(" + t.b + ") sepia(" + t.warm.toFixed(2) + ") saturate(" + (0.9 + 0.1 * t.b).toFixed(2) + ")" + (g.hung ? " drop-shadow(" + hm.dir * 6 + "px 10px 12px rgba(0,0,0," + t.sh.toFixed(2) + "))" : "");
      if (sh) { sh.hidden = g.hung; sh.style.width = pct(w * 1.06); at(sh, hm.pos); sh.style.opacity = t.sh.toFixed(2) * 2; sh.style.transform = "translate(calc(-50% + " + hm.dir * 9 + "%),-58%)"; }
      if (dm) { dm.textContent = (BYH[g.p.kind] ? g.d[1] + " cm hög" : g.d[0] + " cm bred"); tag(dm, { x: hm.pos.x, y: Math.min(0.93, hm.pos.y + 0.018) }); }
    }
    if (hm.meas) { line("#hmMeasL", hm.meas.c, hm.meas.d); at($("#hmC"), hm.meas.c); at($("#hmD"), hm.meas.d); var mt = $("#hmMeasT"); if (mt) { mt.textContent = sv(dist(hm.meas.c, hm.meas.d) / k) + " cm"; tag(mt, mid(hm.meas.c, hm.meas.d, -0.05)); } }
    hm.extra.forEach(function (it, i) {
      var e = $("#hmX" + i), s2 = $("#hmXs" + i); if (!e) return; var gx = geoOf(it), w2 = gx.w * k;
      e.style.width = pct(w2); at(e, it.pos); e.style.transform = "translate(-50%,-100%)" + (it.flip ? " scaleX(-1)" : "");
      e.style.filter = pr ? pr.style.filter.replace(/drop-shadow\([^)]*\)\)?/, "") + (gx.hung ? " drop-shadow(" + hm.dir * 6 + "px 10px 12px rgba(0,0,0," + t.sh.toFixed(2) + "))" : "") : "";
      if (s2) { s2.hidden = gx.hung; s2.style.width = pct(w2 * 1.06); at(s2, it.pos); s2.style.opacity = t.sh.toFixed(2) * 2; s2.style.transform = "translate(calc(-50% + " + hm.dir * 9 + "%),-58%)"; }
    });
    var pe = $("#hmPet"), pt2 = $("#hmPetT");
    if (pe) { var pg = petGeo(), hb = Math.min(0.5, pg.w * k / 2); hm.petPos.x = clamp(hm.petPos.x, hb, 1 - hb); /* hela husdjuret syns i bilden */ pe.style.width = pct(pg.w * k); at(pe, hm.petPos); if (pt2) { pt2.textContent = pg.c.name + ", ca " + Math.round(pg.h) + " cm"; tag(pt2, { x: hm.petPos.x, y: Math.min(0.93, hm.petPos.y + 0.018) }); } }
    var rd = $("#hmRead"); if (rd && hm.set) rd.innerHTML = readout(g);
    var tn = $("#hmTone"); if (tn && document.activeElement !== tn) tn.value = hm.tone;
  }
  function grab(el, pt, end) {
    if (!el) return; var on = false, sx, sy, ox, oy;
    el.addEventListener("pointerdown", function (e) { on = true; sx = e.clientX; sy = e.clientY; ox = pt.x; oy = pt.y; try { el.setPointerCapture(e.pointerId); } catch (x) { } el.classList.add("grab"); e.preventDefault(); });
    el.addEventListener("pointermove", function (e) { if (!on) return; var r = $("#hmStage").getBoundingClientRect(); pt.x = clamp(ox + (e.clientX - sx) / r.width, 0.01, 0.99); pt.y = clamp(oy + (e.clientY - sy) / r.height, 0.01, 0.99); place(); });
    var up = function () { if (!on) return; on = false; el.classList.remove("grab"); if (end) end(); place(); };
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
  ACT.hmRef = function (el) { var r = REFS.filter(function (x) { return x[0] === el.dataset.v; })[0]; hm.kind = r[0]; hm.cm = r[2]; hm.label = ""; render(); };
  ON.hmCm = function (el) { var v = num(el.value); if (v >= 1 && v <= 600) { hm.cm = v; hm.label = hm.kind === "ai" ? hm.label : ""; place(); } };
  ACT.hmOk = function () { if (dist(hm.a, hm.b) < 0.02) { toast("Dra isär linjens ändar över det du mäter"); return; } hm.set = true; hm.auto = true; render(); };
  ACT.hmRedo = function () { hm.res = null; hm.set = false; hm.meas = null; render(); };
  ACT.hmPick = function (el) { hm.res = null; hm.pid = el.dataset.id; hm.ci = 0; hm.sz = null; hm.auto = true; render(); };
  ACT.hmCol = function (el) { hm.res = null; hm.ci = +el.dataset.i; render(); };
  ACT.hmSize = function (el) { hm.sz = el.dataset.v; render(); };
  ACT.hmDir = function (el) { hm.dir = +el.dataset.v; place(); $$("[data-act=hmDir]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === hm.dir)); }); };
  ACT.hmFlip = function () { hm.flip = !hm.flip; place(); };
  ON.hmTone = function (el) { hm.auto = false; hm.tone = +el.value; place(); };
  ACT.hmMeas = function () { hm.meas = hm.meas ? null : { c: { x: clamp(hm.pos.x - 0.2, 0.05, 0.9), y: clamp(hm.pos.y + 0.05, 0.05, 0.95) }, d: { x: clamp(hm.pos.x + 0.2, 0.1, 0.95), y: clamp(hm.pos.y + 0.05, 0.05, 0.95) } }; render(); };
  function addOne(it, quiet) { var p = prod(it.pid); T.addCart(p.id, it.ci, p.sizes ? (p.sizes.indexOf(it.sz) >= 0 ? it.sz : T.fit(p, T.who(p)).size || p.sizes[0]) : null, null, quiet); }
  ACT.hmAdd = function () { var l = items(); l.forEach(function (it, i) { addOne(it, i < l.length - 1); }); };
  ACT.hmMore = function () {
    hm.res = null; if (items().length >= MAXN) { toast("Fyra produkter i samma bild räcker. Ta bort en först."); return; }
    hm.extra.push({ pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), pos: { x: hm.pos.x, y: hm.pos.y }, flip: hm.flip });
    var used = items().map(function (x) { return x.pid; }), nx = list().filter(function (q) { return used.indexOf(q.id) < 0; })[0] || list()[0];
    hm.pid = nx.id; hm.ci = 0; hm.sz = null; hm.flip = false; hm.pos = { x: clamp(hm.pos.x + (hm.pos.x > 0.62 ? -0.28 : 0.24), 0.1, 0.9), y: hm.pos.y };
    render(); toast(nx.n + " ligger i bilden. Dra den på plats eller byt produkt.");
  };
  ACT.hmSel = function (el) { var k = +el.dataset.k, x = hm.extra[k]; hm.extra[k] = { pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), pos: hm.pos, flip: hm.flip }; hm.pid = x.pid; hm.ci = x.ci; hm.sz = x.sz; hm.pos = x.pos; hm.flip = x.flip; render(); };
  ACT.hmDrop = function (el) { hm.extra.splice(+el.dataset.k, 1); render(); };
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
      try { src = await T.aiRoom(hm.src, items().map(function (it) { var g = geoOf(it); return { pid: it.pid, ci: it.ci, x: +it.pos.x.toFixed(3), y: +it.pos.y.toFixed(3), w: +(g.w * kw()).toFixed(3), size: { w: g.d[0], h: g.d[1], d: g.d[2] } }; }), { cm: hm.cm, a: hm.a, b: hm.b }); kind = "ai"; }
      catch (e) { hm.busy = false; render(); toast(e.message); return; }
      hm.busy = false;
    }
    hm.res = { src: src, kind: kind, label: (hm.ex ? "Exempelrummet" : "Ditt rum") + " med " + names().join(" och ") }; render();
  };
  ACT.hmPicOff = function () { hm.res = null; render(); };
  function picOf() { return { mode: "rum", ex: hm.ex, before: hm.src, after: hm.res.src, label: hm.res.label, kind: hm.res.kind, stamp: hm.res.kind === "ai" ? "AI-genererad förhandsvisning" : "AI-genererat exempel", w: Math.round(1000 * hm.ar), h: 1000, items: items().map(function (it) { return { id: it.pid, ci: it.ci, sz: it.sz }; }) }; }
  ACT.hmPicSave = function (el) { T.studioSave(picOf(), el); };
  ACT.hmPicDl = function (el) { T.studioDl(picOf(), el); };
  ACT.hmPicDela = function (el) { T.studioDela(picOf(), el); };

  /* ---------- spara: rita ihop montaget till en bild ---------- */
  function drawOne(x, el, g, pos, flip, W, H, t, sil) {
    var w = g.w * kw() * W, h = w * el.naturalHeight / el.naturalWidth, bx = pos.x * W, by = pos.y * H;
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
    var exs = hm.extra.map(function (it, i) { return [it, $("#hmX" + i)]; }).filter(function (z) { return z[1] && z[1].complete && z[1].naturalWidth; });
    var pe = hm.pet ? $("#hmPet") : null; if (pe && !(pe.complete && pe.naturalWidth)) pe = null;
    var g = geo(), t = tone(), W = Math.min(big ? 1600 : 1000, ph.naturalWidth), out = null;
    var names = items().map(function (it) { var gx = geoOf(it); return gx.p.n + (Object.keys(gx.p.dim).length > 1 ? " " + gx.sz : ""); });
    for (var tryN = 0; tryN < 4 && !out; tryN++) {
      var H = Math.round(W / hm.ar), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H;
      x.drawImage(ph, 0, 0, W, H);
      if (pe) { var pg = petGeo(); drawOne(x, pe, { w: pg.w, hung: false }, hm.petPos, false, W, H, t, pg.sil); }
      exs.forEach(function (z) { drawOne(x, z[1], geoOf(z[0]), z[0].pos, z[0].flip, W, H, t, false); });
      drawOne(x, pr, g, hm.pos, hm.flip, W, H, t, false);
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
    var u = compose(); if (!u) { toast("Bilden gick inte att spara. Prova igen."); return; }
    if (T.acct.saveShot({ img: u, pid: hm.pid, ci: hm.ci, sz: sizeKey(P()), cm: hm.cm, more: hm.extra.map(function (it) { return { pid: it.pid, ci: it.ci, sz: geoOf(it).sz }; }) }, hm.src, hm.ar)) toast("Bilden är sparad i Mina bilder", T.visaBilder, "Visa"); else toast("Bilden gick inte att spara. Prova igen.");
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
      : '<h2>Börja med en bild av platsen.</h2><p>Stå rakt framför, få med golvet och gärna en dörr eller ett A4-papper på golvet. Då vet vi hur stort allt är.</p><div class="acts"><label class="btn sun hm-file hm-cam">' + CAM + 'Ta en bild<input type="file" accept="image/*" capture="environment" data-ch="hmFile"></label><label class="btn pri hm-file">Välj en bild<input type="file" accept="image/*" data-ch="hmFile"></label><button class="btn ghost" data-act="hmEx">Prova med vårt exempelrum</button></div><p class="note">' + (T.acct.isIn() ? "Bilden stannar i din webbläsare tills du sparar den på kontot." : left() + " av " + FREE + " bilder kvar utan konto. Bilden stannar i din webbläsare.") + "</p>") +
      '</div>' + demo() + '</div><div class="steps hm-steps"><div><b>Ta eller välj en bild</b><span class="note">Av platsen där bädden, klösträdet eller skålen ska stå.</span></div><div><b>Visa ett mått</b><span class="note">Dra en linje över något du vet längden på. Ett A4-papper på golvet räcker.</span></div><div><b>Se den på plats</b><span class="note">Produkten läggs in i rätt storlek med skugga och ljus från din bild.</span></div></div></div>';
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
      '<svg class="hm-svg" aria-hidden="true"><line id="hmRefL" class="ref"/>' + (hm.meas ? '<line id="hmMeasL" class="meas"/>' : "") + "</svg>" +
      (hm.set && hm.pet ? (function () { var pg = petGeo(); return '<img class="hm-pet' + (pg.sil ? " sil" : "") + '" id="hmPet" src="' + pg.src + '" alt="' + esc(pg.c.name) + (pg.sil ? ", silhuett" : "") + " i skala, ungefär " + Math.round(pg.h) + ' cm hög. Flytta med piltangenterna." tabindex="0" draggable="false"><span class="hm-dim pet" id="hmPetT"></span>'; })() : "") +
      (hm.set ? hm.extra.map(function (it, i) { var q = prod(it.pid); return '<i class="hm-sh" id="hmXs' + i + '"></i><img class="hm-prod ex" id="hmX' + i + '"' + co(q) + ' src="' + T.cut(q, it.ci) + '" alt="' + esc(q.n + ", " + q.col[it.ci].n) + '. Flytta med piltangenterna." tabindex="0" draggable="false">'; }).join("") : "") +
      (hm.set ? '<i class="hm-sh" id="hmSh"></i><img class="hm-prod" id="hmProd"' + co(p) + ' src="' + T.cut(p, hm.ci) + '" alt="' + esc(p.n + ", " + p.col[hm.ci].n) + '. Flytta med piltangenterna." tabindex="0" draggable="false"><span class="hm-dim" id="hmDim"></span>' : "") +
      '<span class="hm-tag ref" id="hmRefT"></span>' + (hm.set ? "" : '<button class="hm-h" id="hmA" aria-label="Måttlinjens ena ände. Flytta med piltangenterna."></button><button class="hm-h" id="hmB" aria-label="Måttlinjens andra ände. Flytta med piltangenterna."></button>') +
      (hm.meas ? '<span class="hm-tag meas" id="hmMeasT"></span><button class="hm-h meas" id="hmC" aria-label="Mätlinjens ena ände"></button><button class="hm-h meas" id="hmD" aria-label="Mätlinjens andra ände"></button>' : "") +
      '<span class="ai-stamp">' + (hm.set ? "Montage i skala · dra produkten på plats" : "Dra linjens ändar över det du mäter") + "</span></div>";
    var s2 = hm.set
      ? '<div class="panel stack hm-done"><div class="hm-row"><span><b>Mått: ' + esc(hm.label ? hm.label + ", " : "") + sv(hm.cm) + ' cm</b><small class="note">Skalan gäller där du mätte.</small></span><button class="linkbtn" data-act="hmRedo">Ändra mått</button></div></div>'
      : '<div class="panel stack"><h3>Visa ett mått i bilden</h3>' + chips("hmRef", REFS.map(function (r) { return [r[0], r[1]]; }), hm.kind) + '<p class="note">' + esc(hm.kind === "ai" ? "AI:ns förslag: " + hm.label + ". Kontrollera att linjen ligger rätt och justera längden om det behövs." : ref ? ref[3] : "") + '</p><label class="f" for="hmCm">Linjens längd i centimeter<input class="field" id="hmCm" inputmode="decimal" value="' + sv(hm.cm) + '" data-on="hmCm"></label><div class="acts"><button class="btn pri" data-act="hmOk">Måttet stämmer</button>' + (window.claude && !hm.ex ? '<button class="btn ghost" id="hmAiBtn" data-act="hmAi">Låt AI hitta ett mått</button>' : "") + '</div>' + (window.claude && !hm.ex ? '<p class="note">Väljer du AI-hjälpen skickas bilden till Claude för analys. Den sparas inte.</p>' : "") + "</div>";
    var s3 = !hm.set ? "" : '<div class="panel stack"><div class="hm-row"><h3>' + esc(p.n) + '</h3><b class="price" style="font-size:22px">' + kr(p.pr) + '</b></div><p class="hm-read" id="hmRead"></p>' +
      (p.col.length > 1 ? "<div><b class=\"hm-l\">Färg: " + esc(p.col[hm.ci].n) + '</b><div class="dots">' + p.col.map(function (k, i) { return '<button type="button" class="dot" style="--c:' + k.hex + '" data-act="hmCol" data-i="' + i + '" aria-pressed="' + (i === hm.ci) + '" aria-label="' + esc(k.n) + '"></button>'; }).join("") + "</div></div>" : "") +
      (ks.length > 1 ? '<div><b class="hm-l">Storlek</b>' + chips("hmSize", ks.map(function (k) { return [k, k + " · " + p.dim[k][0] + " cm"]; }), hm.sz) + "</div>" : "") +
      '<div class="acts"><button class="btn pri" data-act="hmAdd">' + (hm.extra.length ? "Lägg allt i varukorgen · " + kr(items().reduce(function (a, it) { return a + prod(it.pid).pr; }, 0)) : "Lägg i varukorgen") + '</button>' + (hm.res ? "" : '<button class="btn sun" data-act="hmSave">Spara bilden</button>') + "</div>" +
      (hm.res ? "" : '<div class="hm-share"><span class="note">Visa familjen innan du köper:</span>' + (canShare() ? '<button class="btn ghost sm" data-act="hmShare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>Dela bilden</button>' : "") + '<button class="btn ghost sm" id="hmDl" data-act="hmDl"' + (dl || webb ? "" : " hidden") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>Ladda ner</button>' + (canShare() || dl || webb ? "" : '<span class="note">Spara bilden på kontot och visa den på mobilen.</span>') + "</div>") +
      '<details class="hm-more"><summary>Finjustera ljus och skugga</summary><div class="stack"><label class="f" for="hmTone">Ljus på produkten<input id="hmTone" type="range" min="0.6" max="1.15" step="0.01" value="' + hm.tone + '" data-on="hmTone"></label><div><b class="hm-l">Ljuset kommer från</b><div class="chips"><button type="button" class="chip" data-act="hmDir" data-v="1" aria-pressed="' + (hm.dir === 1) + '">Vänster</button><button type="button" class="chip" data-act="hmDir" data-v="-1" aria-pressed="' + (hm.dir === -1) + '">Höger</button><button type="button" class="chip" data-act="hmFlip">Spegelvänd produkten</button></div></div></div></details></div>' +
      '<div class="panel stack"><div class="hm-row"><span><b>Får den plats?</b><small class="note">Mät ytan i bilden, så räknar vi.</small></span><button class="btn ghost sm" data-act="hmMeas" aria-pressed="' + !!hm.meas + '">' + (hm.meas ? "Ta bort mätlinjen" : "Mät en yta") + "</button></div></div>" +
      '<div class="panel stack"><div class="hm-row"><span><b>I bilden</b><small class="note">' + items().length + " av " + MAXN + ' produkter. Välj en för att ändra den.</small></span>' + (items().length < MAXN ? '<button class="btn ghost sm" data-act="hmMore">+ Lägg till</button>' : "") + '</div><div class="hm-in">' + items().map(function (it, i) { var q = prod(it.pid), gx = geoOf(it); return '<div class="hm-it' + (it.on ? " on" : "") + '"><span class="th">' + T.thumb(q, 0, it.ci) + "</span><span><b>" + esc(q.n) + "</b><small>" + esc((Object.keys(q.dim).length > 1 ? gx.sz + " · " : "") + q.col[it.ci].n) + "</small></span>" + (it.on ? '<span class="pill ok">Vald</span>' : '<button class="btn ghost sm" data-act="hmSel" data-k="' + i + '">Välj</button><button class="ib sm" data-act="hmDrop" data-k="' + i + '" aria-label="Ta bort ' + esc(q.n) + ' ur bilden"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>') + "</div>"; }).join("") + '</div><label class="check"><input type="checkbox" data-ch="hmPetT"' + (hm.pet ? " checked" : "") + "> Visa " + esc(T.cur().name) + " bredvid, för skalans skull" + "</label></div>" +
      '<div class="panel stack"><h3>' + (hm.extra.length ? "Byt den valda produkten" : "Byt produkt") + '</h3><div class="plist hm-list">' + (function (ml) { return T.merLista("rum", ml.length + "", ml.length, { auto: 1e4, minst: ml.map(function (q) { return q.id; }).indexOf(p.id) + 1, html: function (a, z) { return ml.slice(a, z).map(function (q) { return '<button class="pick" data-act="hmPick" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '"><span class="th">' + T.thumb(q) + "</span><span><b>" + esc(q.n) + "</b><small>" + Object.keys(q.dim).map(function (k) { return q.dim[k][BYH[q.kind] ? 1 : 0]; }).join(" / ") + " cm " + (BYH[q.kind] ? "hög" : "bred") + "</small></span><b>" + kr(q.pr) + "</b></button>"; }).join(""); } }); })(list()) + "</div></div>";
    var sx = shotEx();
    if (hm.res) stage = '<div class="ai-stage ai-cmp" id="hmRes" style="aspect-ratio:' + hm.ar.toFixed(4) + ";--r:" + hm.ar.toFixed(4) + ';--s:50%"><img class="ai-before" src="' + hm.src + '" alt="Före"><img class="ai-after" src="' + hm.res.src + '" alt="Efter: ' + esc(hm.res.label) + '"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter">' + (hm.res.kind === "ai" ? '<span class="ai-stamp">AI-genererad förhandsvisning</span>' : "") + "</div>";
    if (hm.set) stage += hm.res ? '<div class="acts hm-pic"><button class="btn pri" data-act="hmPicOff">Flytta produkten</button><button class="btn sun" data-act="hmPicSave">Spara bilden</button>' + (canShare() ? '<button class="btn ghost" data-act="hmPicDela">Dela</button>' : "") + '<button class="btn ghost" data-act="hmPicDl">Ladda ner</button></div>'
      : sx || T.aiLive() ? '<div class="acts hm-pic"><button class="btn sun" data-act="hmPic"' + (hm.busy ? " disabled" : "") + ">" + (hm.busy ? "AI:n arbetar…" : sx ? "Visa som färdig bild" : "Gör bilden verklig med AI") + '</button><span class="note">' + (sx ? "Med ljus och skuggor från rummet. Dra för att jämföra." : "Fotot skickas till vår bildserver och sparas inte där.") + "</span></div>" : "";
    return '<div class="fitroom hm"><div class="stack hm-left">' + stage + '<div class="acts hm-under"><button class="linkbtn" data-act="hmNew">Byt bild</button><span class="note">' + (hm.ex ? "Exempelrummet. Byt till en egen bild för att se den hemma hos dig." : "Montage i skala, inte ett foto. Måttet stämmer där du mätte.") + '</span></div></div><div class="stack">' + s2 + s3 + '</div></div>';
  }
  ON.hmPetT = function () { ACT.hmPet(); };
  function after() {
    if (!hm.src || hm.res) return;
    hm.extra.forEach(function (it, i) { grab($("#hmX" + i), it.pos); });
    var pe = $("#hmPet"); if (pe) { grab(pe, hm.petPos); if (!pe.complete) pe.addEventListener("load", place); }
    grab($("#hmA"), hm.a); grab($("#hmB"), hm.b); grab($("#hmProd"), hm.pos, function () { hm.auto = hm.auto; });
    if (hm.meas) { grab($("#hmC"), hm.meas.c); grab($("#hmD"), hm.meas.d); }
    place(); addEventListener("resize", place); T.onLeave(function () { removeEventListener("resize", place); });
  }
  T.hemma = { can: can, matt: function (id, ci, sz) { return geoOf({ pid: id, ci: ci, sz: sz }); }, view: view, after: after };
})();
