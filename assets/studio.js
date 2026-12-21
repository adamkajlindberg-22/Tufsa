/* Tufsa – Studion: prova sortimentet på ett eget foto, på djuret eller i rummet.
   Kunden laddar upp bilder, väljer ur hela sortimentet, placerar och låter AI:n lägga in produkten
   med bildens ljus, skuggor och skala. Före- och efterbilderna sparas under Mitt konto.
   AI-bilderna skapas av Tufsas bildserver (window.TUFSA_AI). Utan den görs ett märkt montage i webbläsaren. */
(function () {
  "use strict";
  var D = T.D, S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, kr = T.kr, V = T.V, AFTER = T.AFTER, ACT = T.ACT, ON = T.ON, toast = T.toast, prod = T.prod, render = T.render, IMG = T.IMG;
  var CFG = window.TUFSA_AI || {};
  function live() { return !!(CFG.url && CFG.key) && !(window.claude && claude.use); }

  /* exempelbilderna och AI-bilder som redan är skapade för dem (riktiga AI-genereringar, märkta som exempel) */
  var EXP = [
    { id: "ex-doris", mode: "djur", name: "Doris, labrador", sp: "hund", src: IMG + "ai-doris-fore.webp", w: 1600, h: 1067, ex: 1 },
    { id: "ex-sixten", mode: "djur", name: "Sixten, katt", sp: "katt", src: IMG + "ai-sixten-fore.webp", w: 1197, h: 1600, ex: 1 },
    { id: "ex-rum", mode: "rum", name: "Exempelrummet", src: IMG + "ai-rum-fore.webp", w: 1600, h: 1067, ex: 1, meas: { a: { x: 0.04, y: 0.82 }, b: { x: 0.96, y: 0.82 }, cm: 290, ref: "vagg" } }
  ];
  var DONE = {};
  [["ex-doris", "doris", "nord-sele", [0, 1, 2, 3]], ["ex-doris", "doris", "rimfrost-tacke", [0, 1]], ["ex-doris", "doris", "skur-regnjacka", [0, 1]], ["ex-doris", "doris", "stig-sele", [0]], ["ex-doris", "doris", "fjall-halsband", [0]], ["ex-doris", "doris", "mys-fleece", [0]], ["ex-doris", "doris", "sval-kylvast", [0]], ["ex-doris", "doris", "syns-vast", [0]], ["ex-doris", "doris", "glad-bandana", [0]],
   ["ex-sixten", "sixten", "tur-kattsele", [0, 1]], ["ex-sixten", "sixten", "pling-halsband", [0]],
   ["ex-rum", "rum", "tall-klostrad", [0, 1]], ["ex-rum", "rum", "moln-badd", [0, 1]], ["ex-rum", "rum", "klatter-hylla", [0]], ["ex-rum", "rum", "stubbe-klostrad", [0]], ["ex-rum", "rum", "bulle-badd", [0]], ["ex-rum", "rum", "sten-skal", [0]]
  ].forEach(function (r) { r[3].forEach(function (ci) { DONE[r[0] + "|" + r[2] + "|" + ci] = "ai-" + r[1] + "-" + r[2] + (ci ? "-c" + ci : ""); }); });
  /* samma färdiga bilder används i Provrummet och på produktsidan */
  T.aiShot = function (sp, pid, ci) { var n = DONE[(sp === "rum" ? "ex-rum" : sp === "katt" ? "ex-sixten" : "ex-doris") + "|" + pid + "|" + (ci || 0)]; return n ? IMG + n + ".webp" : ""; };
  T.aiCols = function (sp, pid) { return exFor({ id: sp === "rum" ? "ex-rum" : sp === "katt" ? "ex-sixten" : "ex-doris" }, pid).sort(function (a, b) { return a - b; }); };
  function exFor(ph, pid) { return Object.keys(DONE).filter(function (k) { return k.indexOf(ph.id + "|" + pid + "|") === 0; }).map(function (k) { return +k.split("|")[2]; }); }
  /* var exempelprodukten står i exempelbilden, så att första placeringen hamnar rätt */
  var EXPOS = { "ex-doris": { x: 0.6, y: 0.62, s: 0.3 }, "ex-sixten": { x: 0.5, y: 0.62, s: 0.36 }, "ex-rum": { x: 0.62, y: 0.88 } };
  var REFS = [["a4", "A4-papper", 29.7], ["dorr", "Innerdörr", 204], ["eget", "Eget mått", 100]];
  var STEPS = ["Läser ljuset i bilden", "Hittar husdjuret och ytorna", "Anpassar storlek och passform", "Lägger skuggor och veck", "Putsar detaljerna"];
  var MAXP = 12, MAXI = 3;

  var ai = { mode: "djur", ph: "ex-doris", items: [], sel: 0, q: "", cat: "", sort: "bast", all: false, res: null, busy: false, step: 0, slide: 50, who: null, err: "" };
  var UP = [], SH = [], loaded = false, dl = null, timer = 0;
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dl = d; }, function () { }); } catch (e) { }

  /* ---------- lagring: IndexedDB i webbläsaren, annars bara i minnet ---------- */
  var dbp = null, mem = false;
  function idb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try {
        var r = indexedDB.open("tufsa-studio", 1);
        r.onupgradeneeded = function () { var d = r.result; d.createObjectStore("photos", { keyPath: "id" }); d.createObjectStore("shots", { keyPath: "id" }); };
        r.onsuccess = function () { res(r.result); }; r.onerror = function () { mem = true; res(null); };
      } catch (e) { mem = true; res(null); }
    });
    return dbp;
  }
  function tx(store, mode, fn) { return idb().then(function (d) { if (!d) return null; return new Promise(function (res) { try { var q = fn(d.transaction(store, mode).objectStore(store)); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }); }); }
  function load() {
    return Promise.all([tx("photos", "readonly", function (s) { return s.getAll(); }), tx("shots", "readonly", function (s) { return s.getAll(); })]).then(function (r) {
      var old = Date.now() - 30 * 864e5; (r[0] || []).forEach(function (p) { if (p.ts < old) delX("photos", p.id); });
      UP = (r[0] || []).filter(function (p) { return p.ts >= old; }).sort(function (a, b) { return a.ts - b.ts; }); SH = (r[1] || []).map(function (x) { x.before = window.TUFSA_ADR.asset(x.before); x.after = window.TUFSA_ADR.asset(x.after); return x; }).sort(function (a, b) { return b.ts - a.ts; }); loaded = true;
      var v = T.view().name; if (v === "studion" || v === "konto" || v === "hem") render();
    });
  }
  function putP(p) { return tx("photos", "readwrite", function (s) { return s.put(p); }); }
  function putS(x) { return tx("shots", "readwrite", function (s) { return s.put(x); }); }
  function delX(store, id) { return tx(store, "readwrite", function (s) { return s.delete(id); }); }
  load();
  T.studioWipe = function () { UP.forEach(function (p) { delX("photos", p.id); }); SH.forEach(function (x) { delX("shots", x.id); }); UP = []; SH = []; ai.ph = ""; ai.res = null; ai.items = []; };

  /* ---------- bilder och produkter ---------- */
  function photos() { return EXP.concat(UP).filter(function (p) { return p.mode === ai.mode; }); }
  function photo() { var l = photos(), p = l.filter(function (x) { return x.id === ai.ph; })[0]; if (!p) { p = l[l.length - 1]; ai.ph = p.id; } return p; }
  function spOf(ph) { if (ph.sp) return ph.sp; var pet = T.pets().filter(function (x) { return x.id === ph.pet; })[0]; return pet ? pet.species : "hund"; }
  function petOf(ph) { if (ph.id === "ex-doris" || ph.id === "ex-sixten") return T.pets().filter(function (x) { return x.id === ph.id; })[0] || T.petFor(ph.sp); return T.pets().filter(function (x) { return x.id === ph.pet; })[0] || T.cur(); }
  function demoEx(ph) { return !live() && ph.ex; }
  /* utan frilagd bild går en produkt från Shopify ändå att prova när AI:n är påkopplad: AI:n ritar in den från produktfotot */
  function cutOK(p) { return !!D.CUT[p.id] || (live() && !!p.ext && !!(p.imgs && p.imgs[0])); }
  /* med AI:n påkopplad och en Shopify-butik inkopplad provas butikens riktiga produkter, annars verktygens vanliga lista */
  function list() { return live() && T.shopOn() && D.PX ? D.P : T.toolList(); }
  function noCut(p) { return !T.cut(p, 0); }
  function pim(p, ci) { return T.cut(p, ci) || T.psrc(p, ci); }
  function refOf(p, ci) { if (!p.ext) return null; var u = T.cut(p, ci) || T.psrc(p, ci, true); return /^https:\/\//.test(u) ? u : null; }
  function fits(p, ph) {
    if (ai.mode === "rum") return !!(p.room && p.dim);
    var sp = spOf(ph); return T.wearable(p) && (p.a === "alla" || p.a === sp);
  }
  function catalogue() {
    var ph = photo(), q = T.norm ? T.norm(ai.q) : ai.q.toLowerCase();
    var l = list().filter(function (p) { return cutOK(p) && (ai.all || fits(p, ph)) && (!ai.cat || p.cat === ai.cat); });
    if (q) l = l.filter(function (p) { var h = (p.n + " " + (p.t || []).join(" ") + " " + p.cat).toLowerCase(); return q.split(/\s+/).every(function (w) { return h.indexOf(w) >= 0; }); });
    var key = { bast: function (p) { return (fits(p, ph) ? 0 : 1e6) + (exFor(ph, p.id).length ? 0 : 1000) + list().indexOf(p); }, billig: function (p) { return p.pr; }, dyr: function (p) { return -p.pr; }, namn: null }[ai.sort];
    return l.slice().sort(function (a, b) { return key ? key(a) - key(b) : a.n.localeCompare(b.n, "sv"); });
  }
  function cats() { var ph = photo(), seen = {}; list().forEach(function (p) { if (cutOK(p) && (ai.all || fits(p, ph))) seen[p.cat] = 1; }); return D.CATS.filter(function (c) { return seen[c.id]; }); }
  function cutAr(p, ci) { var d = T.cutDim(p, ci); return d ? d[1] / d[0] : 1; }
  function sizeKey(p, ph) { if (!p.dim) return null; var ks = Object.keys(p.dim), f = p.sizes ? T.fit(p, petOf(ph)).size : null; return ks.indexOf(f) >= 0 ? f : ks[ks.length > 1 ? 1 : 0]; }

  /* i rummet räknas bredden i bilden ut från måttlinjen; på djuret väljer kunden storleken med reglaget */
  function cmPerW(ph) { var m = ph.meas; if (!m || !m.cm) return 0; var dx = (m.b.x - m.a.x), dy = (m.b.y - m.a.y) * ph.h / ph.w, len = Math.sqrt(dx * dx + dy * dy); return len > 0.01 ? m.cm / len : 0; }
  function itemW(it, ph) {
    var p = prod(it.pid);
    if (ai.mode !== "rum" || !p.dim) return it.s || 0.3;
    var c = cmPerW(ph); if (!c) return 0.25;
    var d = p.dim[it.sz] || p.dim[Object.keys(p.dim)[0]], tall = /klostrad/.test(p.kind);
    return tall ? (d[1] / cutAr(p, it.ci)) / c : d[0] / c;
  }

  /* ---------- vyn ---------- */
  function exLabel(ph) { return ph.ex ? "Exempelbild" : "Din bild"; }
  function itemsHtml(ph) {
    return ai.items.map(function (it, i) {
      var p = prod(it.pid), w = itemW(it, ph) * 100;
      return '<button type="button" class="ai-it' + (i === ai.sel ? " on" : "") + (ai.mode === "rum" ? " floor" : "") + (noCut(p) ? " ph" : "") + '" data-drag="it" data-n="' + i + '" style="left:' + it.x * 100 + "%;top:" + it.y * 100 + "%;width:" + w + '%" aria-label="Flytta ' + esc(p.n) + '. Dra för att placera."><img src="' + pim(p, it.ci) + '" alt="" draggable="false"><i class="ai-num">' + (i + 1) + "</i></button>";
    }).join("");
  }
  function measHtml(ph) {
    if (ai.mode !== "rum" || !ph.meas) return "";
    var m = ph.meas;
    return '<svg class="ai-meas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="' + m.a.x * 100 + '" y1="' + m.a.y * 100 + '" x2="' + m.b.x * 100 + '" y2="' + m.b.y * 100 + '"/></svg>' +
      ["a", "b"].map(function (k) { return '<button type="button" class="ai-h" data-drag="' + k + '" style="left:' + m[k].x * 100 + "%;top:" + m[k].y * 100 + '%" aria-label="Flytta måttlinjens ' + (k === "a" ? "början" : "slut") + '"></button>'; }).join("") +
      '<span class="ai-cm" style="left:' + (m.a.x + m.b.x) * 50 + "%;top:" + (m.a.y + m.b.y) * 50 + '%">' + String(m.cm).replace(".", ",") + " cm</span>";
  }
  function stage(ph) {
    if (ai.res) {
      return '<div class="ai-stage ai-cmp" id="aiStage" style="aspect-ratio:' + ph.w + "/" + ph.h + ";--s:" + ai.slide + '%"><img class="ai-before" src="' + ph.src + '" alt="Före: ' + esc(ph.name) + '"><img class="ai-after" src="' + ai.res.src + '" alt="Efter: ' + esc(ai.res.label) + '"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i>' +
        '<input class="ai-range" type="range" min="0" max="100" value="' + ai.slide + '" data-on="aiSlide" aria-label="Jämför före och efter">' + (ai.res.kind === "exempel" ? "" : '<span class="ai-stamp">' + esc(ai.res.stamp) + "</span>") + "</div>";
    }
    return '<div class="ai-stage" id="aiStage" style="aspect-ratio:' + ph.w + "/" + ph.h + '"><img class="ai-photo" src="' + ph.src + '" alt="' + esc(ph.name) + '" draggable="false">' + measHtml(ph) + itemsHtml(ph) +
      (ai.items.length ? "" : '<div class="ai-hint"><b>' + (ai.mode === "rum" ? "Välj något till rummet ur sortimentet." : "Välj något " + esc(petOf(ph).name || "husdjuret") + " ska prova ur sortimentet.") + "</b><span>Det hamnar i bilden och går att dra dit du vill ha det.</span></div>") +
      (ai.busy ? '<div class="ai-busy" role="status"><i class="ai-scan" aria-hidden="true"></i><b>' + STEPS[ai.step % STEPS.length] + "…</b><span>Det tar oftast 10–30 sekunder.</span></div>" : "") + '<span class="ai-stamp">' + exLabel(ph) + "</span></div>";
  }
  function strip() {
    var l = photos();
    return '<div class="ai-strip" role="list" aria-label="Dina bilder">' + l.map(function (p) {
      return '<span class="ai-th-w" role="listitem"><button type="button" class="ai-th" data-act="aiPh" data-id="' + p.id + '" aria-pressed="' + (p.id === ai.ph) + '"><img src="' + p.src + '" alt="' + esc(p.name) + '"><small>' + esc(p.ex ? p.name : p.name) + "</small></button>" + (p.ex ? "" : '<button type="button" class="ai-x" data-act="aiPhDel" data-id="' + p.id + '" aria-label="Ta bort bilden ' + esc(p.name) + '">×</button>') + "</span>";
    }).join("") + '<span class="ai-th-w" role="listitem"><label class="ai-th ai-add"><input type="file" accept="image/*" multiple data-ch="aiUp" class="sr"><span aria-hidden="true">+</span><small>' + (ai.mode === "rum" ? "Fota rummet" : "Lägg till bild") + "</small></label></span></div>";
  }
  function selPanel(ph) {
    if (ai.res) return "";
    if (!ai.items.length) return "";
    return '<div class="ai-sel">' + ai.items.map(function (it, i) {
      var p = prod(it.pid), on = i === ai.sel;
      var size = ai.mode === "rum" && p.dim ? (Object.keys(p.dim).length > 1 ? '<div class="chips">' + Object.keys(p.dim).map(function (k) { return '<button type="button" class="chip" data-act="aiSz" data-n="' + i + '" data-v="' + k + '" aria-pressed="' + (k === it.sz) + '">' + k + "</button>"; }).join("") + "</div>" : '<small class="note">' + esc(Object.keys(p.dim)[0]) + ", " + p.dim[it.sz || Object.keys(p.dim)[0]].join(" × ") + " cm</small>")
        : ai.mode === "djur" || !p.dim ? '<label class="ai-scale">Storlek i bilden<input type="range" min="8" max="90" value="' + Math.round((it.s || 0.3) * 100) + '" data-on="aiScale" data-n="' + i + '"></label>' : "";
      return '<div class="ai-row' + (on ? " on" : "") + '"><button type="button" class="ai-row-h" data-act="aiSel" data-n="' + i + '" aria-pressed="' + on + '"><i class="ai-num">' + (i + 1) + '</i><img src="' + pim(p, it.ci) + '" alt=""><span><b>' + esc(p.n) + "</b><small>" + p.col[it.ci].n + " · " + kr(p.pr) + "</small></span></button>" +
        (on ? '<div class="ai-row-b"><div class="dots">' + p.col.map(function (k, j) { var off = demoEx(ph) && exFor(ph, p.id).length && !DONE[ph.id + "|" + p.id + "|" + j]; return '<button type="button" class="dot" style="--c:' + k.hex + '" data-act="aiCol" data-n="' + i + '" data-i="' + j + '" aria-pressed="' + (j === it.ci) + '" aria-label="' + esc(k.n) + (off ? ", ingen AI-bild i visningsversionen" : "") + '"' + (off ? " disabled" : "") + "></button>"; }).join("") + "</div>" + size + (noCut(p) ? '<small class="ai-exn">Bilden visar var produkten hamnar. AI:n ritar in den i din bild.</small>' : "") + (ph.ex && !live() ? '<small class="ai-exn">' + (DONE[ph.id + "|" + p.id + "|" + it.ci] ? "Färdig AI-bild för exempelbilden." + (exFor(ph, p.id).length < p.col.length ? " Exempelbilderna har AI-bilder i de färger som går att välja." : "") : "Ingen färdig AI-bild för den här produkten. Den blir ett montage i visningsversionen.") + "</small>" : "") + '<button type="button" class="linkbtn" data-act="aiRm" data-n="' + i + '">Ta bort</button></div>' : "") + "</div>";
    }).join("") + "</div>";
  }
  function measPanel(ph) {
    if (ai.mode !== "rum" || ai.res) return "";
    var m = ph.meas, ref = m ? m.ref : "a4";
    return '<div class="ai-measp"><b>Måttet i bilden</b><p class="note">' + (ph.ex ? "I exempelrummet är väggen ungefär 290 cm bred. Linjen är redan utlagd." : "Dra linjen längs något med känd längd, på golvet där produkten ska stå. Då blir storleken rätt.") + '</p><div class="chips">' + REFS.map(function (r) { return '<button type="button" class="chip" data-act="aiRef" data-v="' + r[0] + '" aria-pressed="' + (ref === r[0]) + '">' + r[1] + "</button>"; }).join("") + "</div>" +
      (ref === "eget" ? '<label class="f ai-cmf">Linjens längd i cm<input class="field" inputmode="decimal" data-on="aiCm" value="' + (m ? String(m.cm).replace(".", ",") : "100") + '"></label>' : "") + "</div>";
  }
  function resPanel() {
    var r = ai.res; if (!r) return "";
    var items = ai.items.map(function (it) { return prod(it.pid); }), sum = items.reduce(function (a, p) { return a + p.pr; }, 0);
    return '<div class="panel stack ai-resp"><span class="eyebrow">' + esc(r.kind === "montage" ? "Montage" : "AI-bild") + "</span><h3>" + esc(r.label) + ".</h3>" +
      (r.kind === "montage" ? '<p class="note">AI-tjänsten är inte påkopplad i visningsversionen, så det här är ett montage av produktbilden. I den riktiga butiken skapar AI:n bilden med ljus, skuggor och passform.</p>' : r.kind === "exempel" ? '<p class="note">En riktig AI-bild som vi har skapat i förväg för exempelbilden. Dra i reglaget för att jämföra.</p>' : '<p class="note">Skapad av AI från din bild. Passform och färg kan skilja något mot verkligheten. Storleken väljer du efter måtten.</p>') +
      '<div class="acts"><button class="btn pri" data-act="aiSave">Spara i Mina bilder</button><button class="btn ghost" data-act="aiDl">Ladda ner före och efter</button></div><div class="acts"><button class="btn ghost" data-act="aiCart">Lägg i varukorgen · ' + kr(sum) + '</button><button class="linkbtn" data-act="aiBack">Ändra placeringen</button></div></div>';
  }
  function grid() {
    var l = catalogue(), ph = photo();
    return '<div class="ai-cat panel stack"><div class="ai-cat-h"><h3>Sortimentet</h3><div class="chips"><button type="button" class="chip" data-act="aiAll" aria-pressed="' + !ai.all + '">Passar bilden</button><button type="button" class="chip" data-act="aiAll" data-v="1" aria-pressed="' + ai.all + '">Allt</button></div></div>' +
      '<div class="ai-cat-f"><input class="field" type="search" placeholder="Sök, till exempel bädd" value="' + esc(ai.q) + '" data-on="aiQ" aria-label="Sök i sortimentet"><select class="field" data-ch="aiSort" aria-label="Sortera"><option value="bast"' + (ai.sort === "bast" ? " selected" : "") + '>Passar bäst</option><option value="billig"' + (ai.sort === "billig" ? " selected" : "") + '>Lägsta pris</option><option value="dyr"' + (ai.sort === "dyr" ? " selected" : "") + '>Högsta pris</option><option value="namn"' + (ai.sort === "namn" ? " selected" : "") + ">Namn</option></select></div>" +
      '<div class="chips ai-cats"><button type="button" class="chip" data-act="aiCat" data-v="" aria-pressed="' + !ai.cat + '">Alla</button>' + cats().map(function (c) { return '<button type="button" class="chip" data-act="aiCat" data-v="' + c.id + '" aria-pressed="' + (ai.cat === c.id) + '">' + esc(c.n) + "</button>"; }).join("") + "</div>" +
      (l.length ? '<div class="ai-grid" id="aiGrid">' + l.map(function (p) {
        var inn = ai.items.some(function (it) { return it.pid === p.id; }), ex = exFor(ph, p.id).length;
        return '<button type="button" class="ai-pc' + (inn ? " in" : "") + '" data-act="aiPick" data-id="' + p.id + '" aria-pressed="' + inn + '"><span class="ai-pc-i"><img src="' + pim(p, 0) + '" alt="" loading="lazy"></span><b>' + esc(p.n) + "</b><small>" + kr(p.pr) + (ex ? " · AI-bild finns" + (ex < p.col.length ? " i " + (ex > 1 ? ex + " färger" : p.col[0].n.toLowerCase()) : "") : !fits(p, ph) ? " · placeras bredvid" : "") + "</small></button>";
      }).join("") + "</div>" : '<p class="note">Inget i sortimentet matchar sökningen.</p>') + "</div>";
  }
  function whoPanel() {
    if (!ai.who) return "";
    var pets = T.pets();
    return '<div class="ai-who panel stack" role="dialog" aria-label="Vem är på bilden?"><b>Vem är på bilden?</b><div class="chips">' + pets.map(function (p) { return '<button type="button" class="chip" data-act="aiWho" data-id="' + p.id + '">' + esc(p.name) + "</button>"; }).join("") + '<button type="button" class="chip" data-act="aiWho" data-id="">Någon annan</button></div><p class="note">Då vet vi om det är en hund eller katt, och storleken räknas från rätt Djurpass.</p></div>';
  }
  T.aiStudio = function () {
    var ph = photo();
    var how = live() ? "Bilden skickas till vår bildserver för att skapa förhandsvisningen och sparas inte där." : "Visningsversion: exempelbilderna har färdiga AI-bilder, en produkt i taget. På dina egna bilder görs ett märkt montage tills AI-tjänsten är påkopplad.";
    return '<div class="ai-studio">' +
      '<div class="ai-top"><div class="seg" role="tablist" aria-label="Vad vill du prova?"><button role="tab" type="button" data-act="aiMode" data-v="djur" aria-selected="' + (ai.mode === "djur") + '">På husdjuret</button><button role="tab" type="button" data-act="aiMode" data-v="rum" aria-selected="' + (ai.mode === "rum") + '">I rummet</button></div>' + strip() + "</div>" + whoPanel() +
      '<div class="ai-main"><div class="stack ai-left">' + stage(ph) + selPanel(ph) + measPanel(ph) +
      (ai.res ? resPanel() : '<div class="ai-go' + (ai.items.length ? "" : " idle") + '"><button class="btn pri big" data-act="aiMake"' + (ai.items.length && !ai.busy ? "" : " disabled") + '>' + (ai.busy ? "AI:n arbetar…" : "Skapa bilden med AI") + "</button><p class=\"note\">" + how + "</p></div>") +
      (ai.err ? '<p class="ai-err" role="alert">' + esc(ai.err) + "</p>" : "") + "</div>" + grid() + "</div>" +
      '<div class="panel stack tint-sage ai-how"><h3>Så fungerar Studion</h3><ol class="ai-steps"><li><b>Lägg in en bild.</b> Fota husdjuret från sidan i bra ljus, eller rummet från där du står.</li><li><b>Välj och placera.</b> Upp till tre produkter, i den färg du vill. I rummet ger måttlinjen rätt storlek.</li><li><b>Låt AI:n skapa bilden.</b> Produkten anpassas efter pälsen, kroppen, ljuset och skuggorna.</li><li><b>Spara före och efter.</b> Bilderna hamnar under Mitt konto, Mina bilder.</li></ol></div></div>';
  };

  /* ---------- händelser ---------- */
  function addItem(pid, ci) {
    var p = prod(pid), ph = photo(); if (!p) return;
    var have = ai.items.map(function (it) { return it.pid; }).indexOf(pid);
    if (have >= 0) { ai.sel = have; return; }
    /* i visningsversionen har exempelbilderna färdiga AI-bilder: en produkt i taget, i en färg som har en AI-bild */
    if (demoEx(ph)) { ai.items = []; var exs = exFor(ph, pid); if (exs.length && exs.indexOf(ci || 0) < 0) ci = exs[0]; }
    if (ai.items.length >= MAXI) { toast("Högst tre produkter i samma bild. Ta bort en först."); return; }
    var pos = EXPOS[ph.id] || { x: 0.5, y: ai.mode === "rum" ? 0.86 : 0.62, s: 0.3 }, n = ai.items.length;
    var it = { pid: pid, ci: ci || 0, x: Math.min(0.85, pos.x + (n ? (n % 2 ? -0.26 : 0.2) : 0)), y: pos.y, s: pos.s || 0.3, sz: sizeKey(p, ph) };
    if (ai.mode === "djur" && !fits(p, ph)) { it.s = 0.16; it.y = 0.92; it.x = n % 2 ? 0.22 : 0.8; }
    ai.items.push(it); ai.sel = ai.items.length - 1;
  }
  ACT.aiMode = function (el) { if (ai.mode === el.dataset.v) return; ai.mode = el.dataset.v; ai.items = []; ai.res = null; ai.cat = ""; ai.err = ""; ai.ph = ai.mode === "rum" ? "ex-rum" : "ex-doris"; render(); };
  ACT.aiPh = function (el) { if (ai.ph === el.dataset.id) return; ai.ph = el.dataset.id; ai.res = null; ai.err = ""; var ph = photo(); ai.items = ai.items.filter(function (it) { return ai.mode === "rum" || ai.all || fits(prod(it.pid), ph); }); ai.items.forEach(function (it) { it.sz = sizeKey(prod(it.pid), ph); }); render(); };
  ACT.aiPhDel = function (el) { var id = el.dataset.id; UP = UP.filter(function (p) { return p.id !== id; }); delX("photos", id); if (ai.ph === id) { ai.ph = ""; ai.res = null; } render(); toast("Bilden är borttagen"); };
  ACT.aiPick = function (el) {
    var id = el.dataset.id, i = ai.items.map(function (it) { return it.pid; }).indexOf(id);
    if (ai.res) { ai.res = null; }
    if (i >= 0 && i === ai.sel) { ai.items.splice(i, 1); ai.sel = Math.max(0, ai.items.length - 1); } else addItem(id, 0);
    render(); var s = $("#aiStage"); if (s && window.innerWidth < 900) s.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  ACT.aiSel = function (el) { ai.sel = +el.dataset.n; render(); };
  ACT.aiRm = function (el) { ai.items.splice(+el.dataset.n, 1); ai.sel = Math.max(0, ai.items.length - 1); render(); };
  ACT.aiCol = function (el) { ai.items[+el.dataset.n].ci = +el.dataset.i; render(); };
  ACT.aiSz = function (el) { ai.items[+el.dataset.n].sz = el.dataset.v; render(); };
  ACT.aiAll = function (el) { ai.all = !!el.dataset.v; ai.cat = ""; render(); };
  ACT.aiCat = function (el) { ai.cat = el.dataset.v; render(); };
  ON.aiSort = function (el) { ai.sort = el.value; render(); };
  ON.aiQ = function (el) { ai.q = el.value; var g = $(".ai-cat"); if (!g) return; var tmp = document.createElement("div"); tmp.innerHTML = grid(); var ng = tmp.querySelector(".ai-grid, .ai-cat > p.note"), old = g.querySelector(".ai-grid, .ai-cat > p.note"); if (old && ng) old.replaceWith(ng); };
  ON.aiScale = function (el) { var it = ai.items[+el.dataset.n]; it.s = +el.value / 100; var b = $('.ai-it[data-n="' + el.dataset.n + '"]'); if (b) b.style.width = it.s * 100 + "%"; };
  ON.aiSlide = function (el) { ai.slide = +el.value; var s = $("#aiStage"); if (s) s.style.setProperty("--s", ai.slide + "%"); };
  ACT.aiRef = function (el) {
    var ph = photo(), r = REFS.filter(function (x) { return x[0] === el.dataset.v; })[0];
    if (!ph.meas) ph.meas = { a: { x: 0.35, y: 0.85 }, b: { x: 0.55, y: 0.85 } };
    ph.meas.ref = r[0]; ph.meas.cm = r[0] === "eget" ? (ph.meas.cm || 100) : r[2];
    if (r[0] === "dorr" && Math.abs(ph.meas.a.y - ph.meas.b.y) < 0.2) { ph.meas.a = { x: 0.2, y: 0.9 }; ph.meas.b = { x: 0.2, y: 0.25 }; }
    if (!ph.ex) putP(ph); render();
  };
  ON.aiCm = function (el) { var v = parseFloat(String(el.value).replace(",", ".")); if (!(v > 0)) return; var ph = photo(); ph.meas.cm = v; if (!ph.ex) putP(ph); $$(".ai-it").forEach(function (b) { var it = ai.items[+b.dataset.n]; b.style.width = itemW(it, ph) * 100 + "%"; }); var c = $(".ai-cm"); if (c) c.textContent = String(v).replace(".", ",") + " cm"; };
  ACT.aiBack = function () { ai.res = null; render(); };
  ACT.aiWho = function (el) { var ph = UP.filter(function (p) { return p.id === ai.who; })[0]; ai.who = null; if (ph) { var pet = T.pets().filter(function (x) { return x.id === el.dataset.id; })[0]; ph.pet = pet ? pet.id : ""; ph.sp = pet ? pet.species : "hund"; ph.name = pet ? pet.name : "Ditt husdjur"; putP(ph); } render(); };

  /* uppladdning: krymps till högst 1600 px och sparas i webbläsaren */
  function shrink(file, max) {
    return new Promise(function (res) {
      if (!file || !/^image\//.test(file.type)) { res(null); return; }
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); res({ src: c.toDataURL("image/jpeg", 0.86), w: w, h: h }); };
      im.onerror = function () { URL.revokeObjectURL(u); res(null); };
      im.src = u;
    });
  }
  ON.aiUp = function (el) {
    var files = [].slice.call(el.files || []); el.value = "";
    if (!files.length) return;
    var room = MAXP - UP.length; if (room <= 0) { toast("Du har " + MAXP + " bilder. Ta bort någon först."); return; }
    Promise.all(files.slice(0, room).map(function (f) { return shrink(f, 1600); })).then(function (l) {
      var ok = l.filter(Boolean), last = null;
      if (!ok.length) { toast("Bilden gick inte att läsa. Prova en jpeg eller png."); return; }
      ok.forEach(function (x, i) {
        var c = T.cur(), p = { id: "u" + Date.now().toString(36) + i, ts: Date.now() + i, mode: ai.mode, src: x.src, w: x.w, h: x.h, name: ai.mode === "rum" ? "Mitt rum" : c.name, pet: ai.mode === "djur" ? c.id : "", sp: ai.mode === "djur" ? c.species : "" };
        if (ai.mode === "rum") p.meas = { a: { x: 0.45, y: 0.86 }, b: { x: 0.55, y: 0.86 }, cm: 29.7, ref: "a4" };
        UP.push(p); putP(p); last = p;
      });
      ai.ph = last.id; ai.res = null; ai.err = "";
      if (ai.mode === "djur" && T.pets().length > 1) ai.who = last.id;
      render(); toast(ok.length > 1 ? ok.length + " bilder är tillagda" : "Bilden är tillagd" + (mem ? ". Den sparas tills sidan laddas om." : ""));
    });
  };

  /* dra produkter och måttlinjens ändar */
  AFTER.studion = function () {
    if (ai.jump) { ai.jump = false; var top = $(".ai-top"); if (top) setTimeout(function () { top.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); }
    var s = $("#aiStage"); if (!s || ai.res) return;
    s.addEventListener("pointerdown", function (e) {
      var t = e.target.closest("[data-drag]"); if (!t) return;
      e.preventDefault(); t.setPointerCapture(e.pointerId);
      var kind = t.dataset.drag, n = +t.dataset.n, ph = photo(), r = s.getBoundingClientRect(), moved = false;
      if (kind === "it" && ai.sel !== n) { ai.sel = n; $$(".ai-it").forEach(function (b) { b.classList.toggle("on", +b.dataset.n === n); }); }
      function mv(ev) {
        moved = true;
        var x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
        if (kind === "it") { var it = ai.items[n]; it.x = x; it.y = y; t.style.left = x * 100 + "%"; t.style.top = y * 100 + "%"; }
        else { ph.meas[kind] = { x: x, y: y }; t.style.left = x * 100 + "%"; t.style.top = y * 100 + "%"; var ln = $(".ai-meas line"); if (ln) { ln.setAttribute(kind === "a" ? "x1" : "x2", x * 100); ln.setAttribute(kind === "a" ? "y1" : "y2", y * 100); } $$(".ai-it").forEach(function (b) { b.style.width = itemW(ai.items[+b.dataset.n], ph) * 100 + "%"; }); var c = $(".ai-cm"); if (c) { c.style.left = (ph.meas.a.x + ph.meas.b.x) * 50 + "%"; c.style.top = (ph.meas.a.y + ph.meas.b.y) * 50 + "%"; } }
      }
      function up() { t.removeEventListener("pointermove", mv); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); if (kind !== "it" && !ph.ex) putP(ph); if (kind === "it" && !moved) render(); }
      t.addEventListener("pointermove", mv); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up);
    });
    s.addEventListener("keydown", function (e) {
      var t = e.target.closest(".ai-it"); if (!t) return; var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); var it = ai.items[+t.dataset.n]; it.x = Math.min(1, Math.max(0, it.x + d[0] * 0.02)); it.y = Math.min(1, Math.max(0, it.y + d[1] * 0.02)); t.style.left = it.x * 100 + "%"; t.style.top = it.y * 100 + "%";
    });
  };

  /* ---------- skapa bilden ---------- */
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
  function label() { var ph = photo(), n = ai.items.map(function (it) { var p = prod(it.pid); return p.n + " i " + p.col[it.ci].n.toLowerCase(); }); return (ai.mode === "rum" ? (ph.ex ? "Exempelrummet" : "Ditt rum") + " med " : petOf(ph).name + " med ") + (n.length > 1 ? n.slice(0, -1).join(", ") + " och " + n[n.length - 1] : n[0]); }
  /* montage i webbläsaren: produktbilderna på fotot, med en mjuk skugga. Märks som montage. */
  async function montage(ph) {
    var c = document.createElement("canvas"), k = Math.min(1, 1600 / Math.max(ph.w, ph.h)); c.width = Math.round(ph.w * k); c.height = Math.round(ph.h * k);
    var x = c.getContext("2d"); x.drawImage(await loadImg(ph.src), 0, 0, c.width, c.height);
    /* produkten får bildens ljus: ljushet och värme tas från fotot runt platsen */
    function tone(cx, cy, r) { var sx = Math.max(0, Math.round(cx - r)), sy = Math.max(0, Math.round(cy - r)), sw = Math.max(1, Math.min(c.width - sx, Math.round(r * 2))), sh = Math.max(1, Math.min(c.height - sy, Math.round(r * 2))), d = x.getImageData(sx, sy, sw, sh).data, R = 0, G = 0, B = 0, n = 0; for (var k = 0; k < d.length; k += 16) { R += d[k]; G += d[k + 1]; B += d[k + 2]; n++; } R /= n; G /= n; B /= n; var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255; return { br: Math.min(1.06, Math.max(0.72, 0.55 + lum * 0.6)), warm: Math.min(0.22, Math.max(0, (R - B) / 255)) }; }
    for (var i = 0; i < ai.items.length; i++) {
      var it = ai.items[i], p = prod(it.pid), im = await loadImg(T.cut(p, it.ci)), w = itemW(it, ph) * c.width, h = w * im.naturalHeight / im.naturalWidth, l = it.x * c.width - w / 2, tp = it.y * c.height - h, tn = tone(it.x * c.width, it.y * c.height - h / 2, Math.max(w, h) * 0.6);
      x.save(); x.fillStyle = "rgba(40,30,20," + (ai.mode === "rum" ? 0.24 : 0.16) + ")"; x.filter = "blur(" + Math.max(2, Math.round(w * 0.035)) + "px)"; x.beginPath(); x.ellipse(it.x * c.width, it.y * c.height - (ai.mode === "rum" ? 0 : h * 0.02), w * 0.44, Math.max(4, w * 0.05), 0, 0, Math.PI * 2); x.fill(); x.restore();
      x.save(); x.filter = "brightness(" + tn.br.toFixed(2) + ") sepia(" + tn.warm.toFixed(2) + ") contrast(.96)"; x.drawImage(im, l, tp, w, h); x.restore();
    }
    return c.toDataURL("image/jpeg", 0.88);
  }
  async function toData(src, max) { var im = await loadImg(src), k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.86); }
  async function server(ph) {
    var body = {
      mode: ai.mode, ex: ph.ex ? ph.id : null, photo: ph.ex ? null : await toData(ph.src, 1600), device: dev(),
      animal: ai.mode === "djur" ? { species: spOf(ph), breed: T.breedName(petOf(ph)) || "", weight: petOf(ph).weight || null } : null,
      items: ai.items.map(function (it) { var p = prod(it.pid), d = p.dim && (p.dim[it.sz] || p.dim[Object.keys(p.dim)[0]]); return { id: p.id, ci: it.ci, colour: p.col[it.ci].n, name: p.n, kind: p.kind, x: +it.x.toFixed(3), y: +it.y.toFixed(3), w: +itemW(it, ph).toFixed(3), size: d ? { w: d[0], h: d[1], d: d[2] } : null, ref: refOf(p, it.ci), wear: fits(p, ph) && ai.mode === "djur" }; }),
      known: ai.mode === "rum" && ph.meas ? { cm: ph.meas.cm, a: ph.meas.a, b: ph.meas.b } : null
    };
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 150000);
    try {
      var r = await fetch(CFG.url, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", apikey: CFG.key, Authorization: "Bearer " + CFG.key }, body: JSON.stringify(body) }), j = await r.json().catch(function () { return {}; });
      if (!r.ok || !j.image) throw new Error(j.error || "server");
      return j.image;
    } finally { clearTimeout(to); }
  }
  function dev() { try { var k = localStorage.getItem("tufsa-dev"); if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("tufsa-dev", k); } return k; } catch (e) { return "x"; } }
  var ERR = { daily_cap: "Du har skapat dagens AI-bilder. Fler i morgon.", global_cap: "AI-bilderna är slut för i dag. Prova igen i morgon.", too_large: "Bilden är för stor. Prova en mindre bild.", bad_request: "Något i bilden eller placeringen gick inte att använda. Prova igen.", provider_failed: "AI:n kunde inte skapa bilden den här gången. Prova igen om en stund." };
  ACT.aiMake = async function () {
    if (!ai.items.length || ai.busy) return;
    var ph = photo(), key = ph.id + "|" + ai.items.map(function (it) { return it.pid + "|" + it.ci; }).join("|"), ex = ai.items.length === 1 && DONE[key];
    ai.busy = true; ai.err = ""; ai.step = 0; render();
    clearInterval(timer); timer = setInterval(function () { ai.step++; var b = $(".ai-busy b"); if (b) b.textContent = STEPS[ai.step % STEPS.length] + "…"; }, 1800);
    var res = null;
    try {
      if (ex) { await new Promise(function (r) { setTimeout(r, 3200); }); res = { src: IMG + ex + ".webp", kind: "exempel", stamp: "AI-genererat exempel" }; }
      else if (live()) { res = { src: await server(ph), kind: "ai", stamp: "AI-genererad förhandsvisning" }; }
      else { await new Promise(function (r) { setTimeout(r, 1200); }); res = { src: await montage(ph), kind: "montage", stamp: "Montage, inte AI-genererat" }; }
    } catch (e) { ai.err = ERR[e && e.message] || (e && e.name === "AbortError" ? "Det tog för lång tid. Prova igen." : "Bilden gick inte att skapa. Kontrollera nätet och prova igen."); }
    clearInterval(timer); ai.busy = false;
    if (res) { res.label = label(); ai.res = res; ai.slide = 50; }
    render();
    if (res) { var s = $("#aiStage"); if (s) { s.classList.add("ai-reveal"); if (window.innerWidth < 900) s.scrollIntoView({ behavior: "smooth", block: "center" }); } }
  };
  ACT.aiSave = async function (el) {
    var ph = photo(), r = ai.res; if (!r) return; el.disabled = true;
    var shot = { id: "s" + Date.now().toString(36), ts: Date.now(), mode: ai.mode, label: r.label, kind: r.kind, stamp: r.stamp, w: ph.w, h: ph.h, items: ai.items.map(function (it) { return { id: it.pid, ci: it.ci, sz: it.sz }; }), pet: ai.mode === "djur" ? petOf(ph).id : "" };
    try { shot.before = ph.ex ? ph.src : await toData(ph.src, 1200); shot.after = r.kind === "exempel" ? r.src : await toData(r.src, 1400); } catch (e) { el.disabled = false; toast("Bilden gick inte att spara"); return; }
    SH.unshift(shot); putS(shot); el.textContent = "Sparad i Mina bilder";
    toast(mem ? "Sparad i Mina bilder tills sidan laddas om" : "Sparad under Mitt konto, Mina bilder", function () { SH = SH.filter(function (x) { return x.id !== shot.id; }); delX("shots", shot.id); el.disabled = false; el.textContent = "Spara i Mina bilder"; });
  };
  ACT.aiCart = function () { var ph = photo(); ai.items.forEach(function (it) { var p = prod(it.pid), f = p.sizes ? T.fit(p, petOf(ph)).size : null; T.addCart(p.id, it.ci, ai.mode === "rum" && p.dim ? (p.sizes ? it.sz : null) : f || null); }); };

  /* före och efter sida vid sida som en jpeg */
  async function pair(before, after, title, stamp) {
    var a = await loadImg(before), b = await loadImg(after), H = 900, wa = Math.round(a.naturalWidth * H / a.naturalHeight), wb = Math.round(b.naturalWidth * H / b.naturalHeight), pad = 36, top = 96, bot = 70;
    var c = document.createElement("canvas"); c.width = wa + wb + pad * 3; c.height = H + top + bot; var x = c.getContext("2d");
    x.fillStyle = "#F6F1E7"; x.fillRect(0, 0, c.width, c.height); x.drawImage(a, pad, top, wa, H); x.drawImage(b, pad * 2 + wa, top, wb, H);
    x.fillStyle = "#1E3A2F"; x.font = "600 34px Georgia, serif"; x.fillText(title, pad, 60);
    x.font = "600 22px system-ui, sans-serif"; x.fillText("Före", pad, top + H + 44); x.fillText("Efter", pad * 2 + wa, top + H + 44);
    x.fillStyle = "#5B6B62"; x.font = "20px system-ui, sans-serif"; var t = stamp + " · tufsa"; x.fillText(t, c.width - pad - x.measureText(t).width, top + H + 44);
    return new Promise(function (r) { c.toBlob(r, "image/jpeg", 0.9); });
  }
  async function saveBlob(blob, name) {
    try {
      if (dl) { await dl.save({ filename: name, data: blob }); toast("Bilden är sparad"); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast("Bilden är sparad");
    } catch (e) { if (e && (e.code === "declined" || e.name === "AbortError")) return; toast("Bilden gick inte att spara här. Öppna sidan i en webbläsare och försök igen."); }
  }
  ACT.aiDl = async function (el) { var ph = photo(), r = ai.res; if (!r) return; el.disabled = true; try { await saveBlob(await pair(ph.src, r.src, r.label, r.stamp), "tufsa-studion-fore-efter.jpg"); } catch (e) { toast("Bilden gick inte att skapa"); } el.disabled = false; };

  /* ---------- in i Studion från andra sidor ---------- */
  T.aiTry = function (pid, ci) {
    var p = prod(pid); if (!p) return;
    ai.mode = p.room && p.dim ? "rum" : "djur"; ai.res = null; ai.err = ""; ai.items = []; ai.all = false; ai.cat = "";
    var mine = UP.filter(function (x) { return x.mode === ai.mode && (ai.mode === "rum" || p.a === "alla" || spOf(x) === p.a); });
    ai.ph = mine.length ? mine[mine.length - 1].id : ai.mode === "rum" ? "ex-rum" : p.a === "katt" ? "ex-sixten" : "ex-doris";
    if (ai.mode === "djur" && !fits(p, photo())) ai.all = true;
    addItem(pid, ci || 0); ai.jump = true;
  };
  ACT.aiTry = function (el) { T.aiTry(el.dataset.id, +(el.dataset.ci || 0)); T.studioTab("ai"); };
  ACT.aiOpen = function (el) { T.closeAll(); var m = el.dataset.v || ai.mode; if (m !== ai.mode) { ai.items = []; ai.cat = ""; ai.ph = m === "rum" ? "ex-rum" : "ex-doris"; } ai.mode = m; ai.res = null; ai.jump = true; if (ai.mode === "rum" && !/^ex-rum|^u/.test(ai.ph)) ai.ph = "ex-rum"; T.studioTab("ai"); };

  /* ---------- Mitt konto: före och efter ---------- */
  ACT.shotDel = function (el) { var id = el.dataset.id, i = SH.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return; var x = SH.splice(i, 1)[0]; delX("shots", id); render(); toast("Bilden är borttagen", function () { SH.splice(i, 0, x); putS(x); render(); }); };
  ACT.shotDl = async function (el) { var x = SH.filter(function (s) { return s.id === el.dataset.id; })[0]; if (!x) return; el.disabled = true; try { await saveBlob(await pair(x.before, x.after, x.label, x.stamp), "tufsa-fore-efter.jpg"); } catch (e) { toast("Bilden gick inte att skapa"); } el.disabled = false; };
  ON.shotSlide = function (el) { var b = el.closest(".ai-cmp"); if (b) b.style.setProperty("--s", el.value + "%"); };
  T.aiShots = function () {
    var head = '<div class="ai-shots-h"><h3>Före och efter från Studion</h3><button class="btn ghost sm" data-act="aiOpen">Öppna Studion</button></div>';
    if (!SH.length) return '<section class="panel stack ai-shots">' + head + '<p class="note">' + (loaded ? "Inga bilder än. Skapa en bild i Studion och tryck på Spara i Mina bilder." : "Hämtar bilderna…") + "</p></section>";
    return '<section class="stack ai-shots">' + head + '<div class="ai-shot-grid">' + SH.map(function (x) {
      return '<figure class="panel ai-shot"><div class="ai-stage ai-cmp sm" style="aspect-ratio:' + x.w + "/" + x.h + ';--s:50%"><img class="ai-before" src="' + x.before + '" alt="Före"><img class="ai-after" src="' + x.after + '" alt="Efter: ' + esc(x.label) + '"><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter: ' + esc(x.label) + '">' + (x.kind === "exempel" ? "" : '<span class="ai-stamp">' + esc(x.stamp) + "</span>") + "</div>" +
        "<figcaption><b>" + esc(x.label) + "</b><small>" + new Date(x.ts).toLocaleDateString("sv-SE", { day: "numeric", month: "long" }) + '</small><span class="acts"><button class="linkbtn" data-act="shotDl" data-id="' + x.id + '">Ladda ner</button><button class="linkbtn" data-act="shotDel" data-id="' + x.id + '">Ta bort</button></span></figcaption></figure>';
    }).join("") + "</div>" + (mem ? '<p class="note">Bilderna sparas bara tills sidan laddas om i den här vyn.</p>' : '<p class="note">Bilderna sparas på den här enheten.</p>') + "</section>";
  };

  /* ---------- startsidan: före och efter med riktiga AI-bilder ---------- */
  var HOME = [["doris", "nord-sele", "Nord Y-sele"], ["doris", "rimfrost-tacke", "Rimfrost vintertäcke"], ["doris", "skur-regnjacka", "Skur regnjacka"], ["rum", "tall-klostrad", "Tall klösträd"], ["rum", "moln-badd", "Moln hundbädd"]];
  var hk = 0;
  function homeFig() { var h = HOME[hk]; return '<div class="ai-stage ai-cmp" id="aihFig" style="aspect-ratio:1600/1067;--s:50%"><img class="ai-before" src="' + IMG + "ai-" + h[0] + '-fore.webp" alt="Före"><img class="ai-after" src="' + IMG + "ai-" + h[0] + "-" + h[1] + '.webp" alt="Efter: ' + esc(h[2]) + ' inlagd med AI"><span class="ai-lab l">Före</span><span class="ai-lab r">Efter</span><i class="ai-bar" aria-hidden="true"><b></b></i><input class="ai-range" type="range" min="0" max="100" value="50" data-on="shotSlide" aria-label="Jämför före och efter"></div>'; }
  ACT.aihPick = function (el) { hk = +el.dataset.n; var f = $("#aihFig"); if (f) { var t = document.createElement("div"); t.innerHTML = homeFig(); f.replaceWith(t.firstChild); } $$("[data-act=aihPick]").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.n === hk); }); };
  ACT.aihGo = function () { var h = HOME[hk]; T.aiTry(h[1], 0); T.studioTab("ai"); };
  T.aiHome = function () {
    return '<section class="block aih" aria-label="Studion"><div class="wrap"><div class="aih-in rv"><div class="aih-fig">' + homeFig() + '</div><div class="aih-txt stack"><span class="eyebrow">Studion</span><h2>Se det på ditt eget husdjur. Och i ditt eget rum.</h2><p class="lead">Lägg in ett foto, välj ur sortimentet och placera. AI:n lägger in produkten med rätt ljus, skuggor och storlek. Dra i bilden för att jämföra.</p>' +
      '<div class="chips">' + HOME.map(function (h, i) { return '<button type="button" class="chip" data-act="aihPick" data-n="' + i + '" aria-pressed="' + (i === hk) + '">' + esc(h[2]) + "</button>"; }).join("") + '</div><div class="acts"><button class="btn pri" data-act="aihGo">Prova i Studion</button><button class="btn ghost" data-act="aiOpen" data-v="rum">Fota ditt rum</button></div></div></div></div></section>';
  };
  T.aiCount = function () { return SH.length; };
  T.aiDone = function (pid) { return Object.keys(DONE).some(function (k) { return k.split("|")[1] === pid; }); };
})();
