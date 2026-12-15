/* Tufsa – Min modell: djurets eget foto blir modell för hela butiken.
   Kunden laddar upp ett foto och pekar ut tre punkter en gång. Sedan läggs varje plagg på fotot,
   i Provrummet, i butiken och på produktsidorna. Det är ett montage i webbläsaren, inte en genererad bild. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, esc = T.esc, kr = T.kr, ACT = T.ACT, ON = T.ON, toast = T.toast, render = T.render;
  var cal = null, drag = -1, raf = 0;
  var STEPS = {
    hund: [["Halsen", "mitt på halsen, där halsbandet sitter"], ["Manken", "högst upp på ryggen, ovanför frambenen"], ["Bröstet", "längst ner, rakt under manken"], ["Svansroten", "där svansen börjar"]],
    katt: [["Halsen", "mitt under hakan"], ["Axeln till vänster", "i bilden"], ["Axeln till höger", "i bilden"]]
  };
  var TIPS = { hund: "Fota från sidan med hela hunden i bild, stående, gärna mot en lugn vägg.", katt: "Fota rakt framifrån när katten sitter, med bröst och hals synliga." };
  function need() { return cal && cal.pet && cal.pet.species !== "katt" ? 4 : 3; }
  function sp(pet) { return pet.species === "katt" ? "katt" : "hund"; }
  function gen(n) { return T.gen(n); }
  function aiOK() { return !!(window.claude && claude.use); }
  function clamp(v) { return Math.min(1, Math.max(0, +v || 0)); }
  function hex(v) { return ("0" + Math.round(v).toString(16)).slice(-2); }

  /* fotot krymps till högst 1200 px och sparas som jpeg; väggens färg tas från hörnen */
  function shrink(file, cb) {
    if (!file || !/^image\//.test(file.type)) { toast("Välj en bildfil"); return; }
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"); x.drawImage(im, 0, 0, w, h);
      var r = 0, g = 0, b = 0; [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]].forEach(function (q) { var d = x.getImageData(q[0], q[1], 1, 1).data; r += d[0]; g += d[1]; b += d[2]; });
      URL.revokeObjectURL(u);
      cb({ img: c.toDataURL("image/jpeg", 0.84), w: w, h: h, bg: "#" + hex(r / 4) + hex(g / 4) + hex(b / 4) });
    };
    im.onerror = function () { URL.revokeObjectURL(u); toast("Bilden gick inte att läsa. Prova en jpeg eller png."); };
    im.src = u;
  }

  function marks(pet) {
    var r = Math.max(cal.w, cal.h) * 0.022;
    return cal.pts.map(function (q, i) {
      return '<g class="mk' + (i === drag ? " on" : "") + '"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + r * 1.9 + '" class="mk-halo"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + r + '"/><text x="' + q[0] + '" y="' + (q[1] + r * 0.42) + '" font-size="' + r * 1.15 + '" text-anchor="middle">' + (i + 1) + "</text></g>";
    }).join("");
  }
  function calInner(pet, p, ci) {
    var m = { img: cal.img, w: cal.w, h: cal.h, pts: cal.pts, bg: cal.bg };
    if (cal.pts.length === need()) { var s = T.onModel(pet, p, ci, { m: m, extra: marks(pet), label: "Förhandsvisning medan du placerar punkterna" }); if (s) return s; }
    return '<svg class="mm-svg" viewBox="0 0 ' + cal.w + " " + cal.h + '" role="img" aria-label="Ditt foto med ' + cal.pts.length + " av " + need() + ' punkter"><image href="' + cal.img + '" width="' + cal.w + '" height="' + cal.h + '"/>' + marks(pet) + "</svg>";
  }
  function draw() { raf = 0; var el = $("#mmc"); if (el && cal) el.innerHTML = calInner(cal.pet, T.prod(cal.pid), cal.ci); }
  function calView(pet, p, ci) {
    cal.pet = pet; cal.pid = p.id; cal.ci = ci;
    var st = STEPS[sp(pet)], n = cal.pts.length, N = st.length;
    return '<div class="mmcal"><div class="mmc" id="mmc" style="aspect-ratio:' + cal.w + "/" + cal.h + '">' + calInner(pet, p, ci) + "</div>" +
      '<div class="panel stack mm-guide"><h3>' + (n < N ? "Peka på " + st[n][0].toLowerCase() : "Ser det rätt ut?") + "</h3>" +
      '<ol class="mm-steps">' + st.map(function (s, i) { return '<li class="' + (i < n ? "done" : i === n ? "now" : "") + '"><i>' + (i + 1) + "</i><span><b>" + s[0] + "</b><small>" + s[1] + "</small></span></li>"; }).join("") + "</ol>" +
      '<p class="note">' + (n < N ? "Tryck på fotot. Punkterna går att dra efteråt." : "Dra en punkt om plagget hamnar snett. Förhandsvisningen visar " + esc(p.n) + " på " + esc(pet.name) + ".") + "</p>" +
      '<div class="acts"><button class="btn pri" data-act="mmSave"' + (n < N ? " disabled" : "") + ">Spara " + esc(pet.name) + " som modell</button>" + (aiOK() ? '<button class="btn ghost" data-act="mmAI">Hitta punkterna med AI</button>' : "") + '<button class="btn ghost" data-act="mmReset"' + (n ? "" : " disabled") + '>Börja om</button><button class="linkbtn" data-act="mmCancel">Avbryt</button></div></div></div>';
  }
  function upload(pet) {
    var ex = !!T.EXM[pet.id] && !S.pets.some(function (q) { return q.id === pet.id; });
    return '<div class="panel stack mm-up"><span class="eyebrow">Min modell</span><h3>Gör ' + esc(pet.name) + " till modell.</h3>" +
      '<ol class="mm-how"><li><b>Ett foto</b><small>' + TIPS[sp(pet)] + "</small></li><li><b>" + (sp(pet) === "katt" ? "Tre" : "Fyra") + " punkter</b><small>" + STEPS[sp(pet)].map(function (s) { return s[0].toLowerCase(); }).join(", ") + ".</small></li><li><b>Hela butiken</b><small>Alla plagg visas på fotot, i rätt vinkel och i varje färg.</small></li></ol>" +
      (ex ? '<p class="note">' + esc(pet.name) + " är ett exempeldjur. Fotot du lägger in här gäller tills du laddar om sidan. Med ett eget Djurpass sparas det.</p>" : "") +
      '<label class="check"><input type="checkbox" id="mmOk"> Jag samtycker till att fotot används för förhandsvisningar. Det sparas i den här webbläsaren och raderas efter 30 dagar.</label>' +
      '<div class="acts"><label class="btn pri mm-file">Ta eller välj ett foto<input type="file" accept="image/*" data-ch="mmPhoto" aria-label="Ta eller välj ett foto"></label></div></div>';
  }

  /* bilden som fil: montaget ritas på en canvas med en rad text, för att spara eller skicka till familjen */
  var dl = null;
  try { if (aiOK()) claude.use("downloads").then(function (d) { dl = d; }, function () { }); } catch (e) { }
  function canShare(f) { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  async function dataUrl(u) { if (/^data:/.test(u)) return u; var b = await (await fetch(u)).blob(); return await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(b); }); }
  async function shot(pet, p, ci) {
    var m = T.model(pet), src = await dataUrl(m.img), svg = T.onModel(pet, p, ci, { src: src, size: 1 });
    var u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), im = new Image();
    await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = u; });
    var bar = Math.round(m.w * 0.075), c = document.createElement("canvas"); c.width = m.w; c.height = m.h + bar;
    var x = c.getContext("2d"); x.fillStyle = "#0E2A1E"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, m.w, m.h); URL.revokeObjectURL(u);
    x.fillStyle = "#FBF6EC"; x.font = "600 " + Math.round(bar * 0.34) + "px system-ui, sans-serif"; x.textBaseline = "middle";
    x.fillText(pet.name + " i " + p.n + ", " + p.col[ci].n.toLowerCase(), bar * 0.4, m.h + bar / 2);
    x.textAlign = "right"; x.fillStyle = "#F7BE38"; x.fillText("tufsa · montage", m.w - bar * 0.4, m.h + bar / 2);
    return await new Promise(function (ok) { c.toBlob(ok, "image/jpeg", 0.9); });
  }
  ACT.mmShot = async function (el) {
    var pet = T.cur(), p = T.prod(el.dataset.id), ci = +el.dataset.ci, name = "tufsa-" + pet.name.toLowerCase().replace(/[^a-z0-9åäö]+/g, "-") + "-" + p.id + ".jpg";
    el.disabled = true;
    try {
      var b = await shot(pet, p, ci), f = new File([b], name, { type: "image/jpeg" });
      if (el.dataset.share && canShare(f)) { await navigator.share({ files: [f], title: pet.name + " i " + p.n, text: "Vad tycker du? " + pet.name + " i " + p.n + ", " + p.col[ci].n.toLowerCase() + "." }); }
      else if (dl) { await dl.save({ filename: name, data: b }); toast("Bilden är sparad"); }
      else { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast("Bilden är sparad"); }
    } catch (e) { if (!e || e.name !== "AbortError") toast("Bilden gick inte att spara här"); }
    el.disabled = false;
  };
  T.MMS = {
    on: function (pet) { return !!(cal && cal.pet && cal.pet.id === pet.id); },
    stage: function (pet, p, ci, cmp) {
      if (cal && (!cal.pet || cal.pet.id === pet.id)) return calView(pet, p, ci);
      var m = T.model(pet);
      if (!m) return upload(pet);
      var share = (function () { try { return navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] }); } catch (e) { return false; } })();
      var tools = '<div class="acts mm-tools"><button class="linkbtn" data-act="mmShot" data-id="' + p.id + '" data-ci="' + ci + '">Spara bilden</button>' + (share ? '<button class="linkbtn" data-act="mmShot" data-share="1" data-id="' + p.id + '" data-ci="' + ci + '">Fråga familjen</button>' : "") + '<button class="linkbtn" data-act="mmAdjust">Justera punkterna</button><label class="linkbtn mm-file">Byt foto<input type="file" accept="image/*" data-ch="mmPhoto" data-ok="1" aria-label="Byt foto"></label>' + (m.ex ? "" : '<button class="linkbtn" data-act="mmDel">Ta bort fotot</button>') + "</div>";
      if (cmp) return '<div class="cmp mmcmp">' + p.col.map(function (k, i) { return '<div class="stage mmstage">' + T.onModel(pet, p, i, { label: pet.name + " i " + p.n + ", " + k.n }) + "<span>" + k.n + "</span></div>"; }).join("") + '</div><p class="note">' + T.mmStamp(pet) + ". Färger kan skilja något mot verkligheten.</p>" + tools;
      return '<div class="stage mmstage popin" style="--c:' + p.col[ci].hex + '">' + T.onModel(pet, p, ci) + '<span class="ai-stamp">' + T.mmStamp(pet) + '</span><span class="wm">tufsa.se</span></div>' + tools;
    },
    wardrobe: function (pet, list, pid, ci) {
      if (!T.model(pet) || (cal && cal.pet && cal.pet.id === pet.id)) return "";
      return '<section class="mm-ward"><div class="mmw-head"><h2>Hela garderoben på ' + esc(pet.name) + '.</h2><p class="lead">Allt ' + esc(pet.name) + " kan bära, på samma foto. Tryck på ett plagg för att prova det i stort.</p></div>" +
        '<div class="mmw-grid">' + list.map(function (q, i) {
          var c = q.id === pid ? ci : 0, f = T.fit(q, pet);
          return '<button class="mmw t' + (i % 5) + '" data-act="frPick" data-id="' + q.id + '" aria-pressed="' + (q.id === pid) + '"><span class="mmw-img">' + T.onModel(pet, q, c, { ar: 4 / 3, z: 0.86, label: pet.name + " i " + q.n }) + '</span><span class="mmw-b"><b>' + esc(q.n) + "</b><small>" + esc(f.msg) + "</small></span><b class=\"mmw-p\">" + kr(q.pr) + "</b></button>";
        }).join("") + "</div></section>";
    },
    after: function () {
      var el = $("#mmc"); if (!el || !cal) return;
      function at(e) { var r = el.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width) * cal.w, clamp((e.clientY - r.top) / r.height) * cal.h]; }
      el.addEventListener("pointerdown", function (e) {
        var q = at(e), best = -1, bd = Math.max(cal.w, cal.h) * 0.06;
        cal.pts.forEach(function (p, i) { var d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; best = i; } });
        if (best >= 0) { drag = best; el.setPointerCapture(e.pointerId); e.preventDefault(); draw(); return; }
        if (cal.pts.length < need()) { cal.pts.push(q); render(); }
      });
      el.addEventListener("pointermove", function (e) { if (drag < 0) return; cal.pts[drag] = at(e); if (!raf) raf = requestAnimationFrame(draw); });
      function up() { if (drag < 0) return; drag = -1; draw(); }
      el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    }
  };

  ON.mmPhoto = function (el) {
    var ok = el.dataset.ok || ($("#mmOk") && $("#mmOk").checked);
    if (!ok) { el.value = ""; toast("Kryssa i samtycket först"); return; }
    shrink(el.files[0], function (r) { cal = { img: r.img, w: r.w, h: r.h, bg: r.bg, pts: [], pet: T.cur() }; render(); toast("Peka ut punkterna på fotot"); });
  };
  ACT.mmAdjust = function () { var pet = T.cur(), m = T.model(pet); if (!m) return; cal = { img: m.img, w: m.w, h: m.h, bg: m.bg, pts: m.pts.map(function (q) { return q.slice(); }), pet: pet, ex: m.ex }; render(); };
  ACT.mmReset = function () { if (cal) { cal.pts = []; render(); } };
  ACT.mmCancel = function () { cal = null; render(); };
  ACT.mmDel = function () { var pet = T.cur(); T.setModel(pet, null); render(); toast("Fotot är borttaget"); };
  ACT.mmSave = function () {
    if (!cal || cal.pts.length < need()) return;
    var pet = cal.pet, m = { img: cal.img, w: cal.w, h: cal.h, bg: cal.bg, pts: cal.pts, at: Date.now() };
    if (cal.ex && /^assets\//.test(cal.img)) { m.ex = 1; delete m.at; }
    T.setModel(pet, m); cal = null; render();
    toast(pet.name + " är modell nu. Butiken visar plaggen på fotot.");
  };
  ACT.mmAI = async function (el) {
    if (!cal) return; el.disabled = true; el.textContent = "Letar …";
    try {
      var sample = await claude.use("sample"); if (!sample) throw 0;
      var lim = await sample.limits(); if (!lim || !lim.images) throw 0;
      var blob = await (await fetch(cal.img)).blob(), k = sp(cal.pet);
      var q = k === "katt"
        ? 'Du ser ett foto av en katt framifrån. Svara ENDAST med JSON {"a":[x,y],"b":[x,y],"c":[x,y]}. x och y är andelar mellan 0 och 1 av bildens bredd och höjd. a = halsens mitt precis under hakan. b = kattens axel till vänster i bilden. c = kattens axel till höger i bilden.'
        : 'Du ser ett foto av en hund från sidan. Svara ENDAST med JSON {"a":[x,y],"b":[x,y],"c":[x,y],"d":[x,y]}. x och y är andelar mellan 0 och 1 av bildens bredd och höjd. a = mitt på halsen, där ett halsband sitter. b = manken, högst upp på ryggen ovanför frambenen. c = bröstets nederkant rakt under manken. d = svansroten, där svansen börjar på ryggen.';
      var r = await sample(q, { images: [blob], cache: false }), j = JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1));
      cal.pts = (k === "katt" ? [j.a, j.b, j.c] : [j.a, j.b, j.c, j.d]).map(function (v) { return [clamp(v[0]) * cal.w, clamp(v[1]) * cal.h]; });
      render(); toast("Kontrollera punkterna och dra dem rätt om det behövs");
    } catch (e) { el.disabled = false; el.textContent = "Hitta punkterna med AI"; toast("AI kunde inte hitta punkterna här. Peka ut dem själv."); }
  };
})();
