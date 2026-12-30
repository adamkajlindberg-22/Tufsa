/* Tufsa – Tufsabrevet och kopplingen till Klaviyo.
   Anmälan finns i sidfoten och under Mitt konto. Med window.TUFSA_KLAVIYO ifyllt i config.js skickas
   anmälan till Klaviyos lista (med listans dubbla bekräftelse) och händelser som styr de automatiska mejlen.
   Reklamhändelser skickas bara för den som har sagt ja till Tufsabrevet. Servicehändelser, som en ångerbekräftelse
   eller en prisbevakning kunden själv bett om, skickas för att kunden ska få sitt servicemejl. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, esc = T.esc, ACT = T.ACT, toast = T.toast, prod = T.prod;
  var BK = "tufsa-brev", REV = "2026-10-15", API = "https://a.klaviyo.com/client/";

  function cfg() { var k = window.TUFSA_KLAVIYO || {}; return k.publicKey ? k : null; }
  function brev() { try { return JSON.parse(localStorage.getItem(BK) || "null"); } catch (e) { return null; } }
  function keep(b) { try { if (b) localStorage.setItem(BK, JSON.stringify(b)); else localStorage.removeItem(BK); } catch (e) { } }
  function mail() { var b = brev(); return (S.acct && S.acct.mail) || (b && b.mail) || S.notifyMail || ""; }
  function samtycke() { var b = brev(); return !!((b && b.mail) || (S.acct && S.acct.news)); }
  T.brev = function () { return brev(); };

  /* ---------- profilen: det mejlen får veta om husdjuret ---------- */
  function petProps() {
    var c = T.cur ? T.cur() : null, o = {};
    if (c && !c.ex) {
      o["Husdjur namn"] = c.name; o["Art"] = c.species;
      if (c.breed) o["Ras"] = T.breedName ? T.breedName(c) : c.breed;
      if (c.born) o["Husdjur födelsedag"] = String(c.born).slice(0, 10);
      if (c.chest) o["Bröstomfång"] = c.chest; if (c.neck) o["Halsomfång"] = c.neck;
    }
    var b = brev(); if (b && b.sp && b.sp.length) o["Tufsabrevet om"] = b.sp.join(" och ");
    return o;
  }
  function profile(extra) {
    var a = { email: mail() }; if (S.acct && S.acct.name) a.first_name = S.acct.name;
    a.properties = Object.assign(petProps(), extra || {});
    return { data: { type: "profile", attributes: a } };
  }
  function post(path, body) {
    var k = cfg(); if (!k) return Promise.resolve(false);
    return fetch(API + path + "?company_id=" + encodeURIComponent(k.publicKey), { method: "POST", headers: { accept: "application/vnd.api+json", "content-type": "application/vnd.api+json", revision: REV }, body: JSON.stringify(body), keepalive: true })
      .then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  /* service: true skickas även utan samtycke till Tufsabrevet (till exempel en ångerbekräftelse) */
  T.track = function (metric, props, opt) {
    opt = opt || {}; var m = opt.mail || mail();
    if (!cfg() || !m || (!opt.service && !samtycke())) return Promise.resolve(false);
    var pr = opt.service ? { data: { type: "profile", attributes: { email: m } } } : profile(); pr.data.attributes.email = m;
    return post("events", { data: { type: "event", attributes: { properties: props || {}, metric: { data: { type: "metric", attributes: { name: metric } } }, profile: pr } } });
  };
  function subscribe(m, sp, source) {
    var k = cfg(); if (!k || !k.listId) return Promise.resolve(false);
    var pr = profile({ "Tufsabrevet om": sp.join(" och ") }); pr.data.attributes.email = m;
    return post("subscriptions", { data: { type: "subscription", attributes: { custom_source: source, profile: pr }, relationships: { list: { data: { type: "list", id: k.listId } } } } });
  }

  /* ---------- produktfält som mejlmallarna använder ---------- */
  function abs(u) { return new URL(u, location.href.split("#")[0]).href; }
  function pfields(id, ci) {
    var p = prod(id); if (!p) return null;
    var c = T.cur ? T.cur() : null, f = c && T.fit ? T.fit(p, c) : null;
    return { ProductID: id, ProductName: p.n, Price: p.pr, Low30: p.low30 || null, ImageURL: abs(T.psrc(p, ci || 0)), URL: window.TUFSA_ADR.abs("p-" + id), Size: f && f.size ? f.size : "", Color: p.col[ci || 0] ? p.col[ci || 0].n : "" };
  }

  /* ---------- händelser: jämför med förra sparningen ---------- */
  var last = { watch: (S.watch || []).slice(), sniff: (S.sniff || []).length, pets: sig() };
  function sig() { return JSON.stringify((S.pets || []).map(function (p) { return [p.id, p.name, p.breed, p.born, p.chest, p.neck]; })); }
  T.onSave(function () {
    var now = (S.watch || []).slice();
    now.forEach(function (id) { if (last.watch.indexOf(id) < 0) { var f = pfields(id); if (f) { if (S.watchSize && S.watchSize[id]) f.Size = S.watchSize[id]; T.track("Bevakar produkt", f, { service: true }); } } });
    var sn = S.sniff || [];
    if (sn.length > last.sniff) sn.slice(last.sniff).forEach(function (r) { if (r.v === 3) { var f = pfields(r.id, r.ci); if (f) T.track("Älskar produkt", f); } });
    var s = sig(); if (s !== last.pets) T.track("Uppdaterade Djurpasset", petProps());
    last = { watch: now, sniff: sn.length, pets: s };
  });

  /* ---------- anmälan till Tufsabrevet ---------- */
  var st = { sp: null, sent: false };
  function spDefault() { var c = T.cur ? T.cur() : null; return c && !c.ex ? [c.species] : []; }
  function box(where) {
    if (!T.mailOn()) return "";
    var b = brev(), id = "br" + where;
    if (b && b.mail) return '<div class="br br-on"><div><b class="br-h">Tufsabrevet</b><p>' + (!cfg() ? "Du är anmäld med " + esc(b.mail) + ". Visningsversion: inget mejl skickas ännu." : Date.now() - b.at < 36e5 ? "Tack! Bekräfta i mejlet vi har skickat till " + esc(b.mail) + ". Utan bekräftelse skickar vi ingenting." : "Du är anmäld till Tufsabrevet med " + esc(b.mail) + ".") + '</p></div><button type="button" class="linkbtn" data-act="brevOff">Avsluta prenumerationen</button></div>';
    var sp = st.sp || spDefault();
    return '<form class="br" data-act="brevSub" novalidate><div class="br-t"><b class="br-h">Tufsabrevet</b><p>Nyheter och tips som passar ditt husdjur. Ett eller två brev i månaden, aldrig mer.</p></div>' +
      '<div class="br-f"><label class="br-l" for="' + id + 'M">E-post</label><div class="br-row"><input class="field" id="' + id + 'M" type="email" autocomplete="email" required maxlength="120" placeholder="namn@exempel.se" value="' + esc(mail()) + '"><button class="btn sun">Prenumerera</button></div>' +
      '<div class="br-sp" role="group" aria-label="Brevet handlar om">' + [["hund", "Hund"], ["katt", "Katt"]].map(function (x) { return '<label class="br-c"><input type="checkbox" value="' + x[0] + '"' + (sp.indexOf(x[0]) >= 0 ? " checked" : "") + '><span>' + x[1] + "</span></label>"; }).join("") + "</div>" +
      '<label class="br-ok"><input type="checkbox" id="' + id + 'O"> <span>Ja, skicka Tufsabrevet till mig. Jag kan avsluta när jag vill. <a href="#villkor/integritet">Så hanterar vi uppgifterna</a></span></label></div></form>';
  }
  T.brevBox = box;
  function paintFoot() {
    var f = $(".foot"); if (!f) return; var el = $(".foot-brev", f);
    if (!el) { el = document.createElement("div"); el.className = "wrap foot-brev"; f.insertBefore(el, f.firstChild); }
    el.innerHTML = box("F");
  }
  ACT.brevSub = function (fm) {
    var m = $("input[type=email]", fm), ok = $(".br-ok input", fm), sp = [].map.call(fm.querySelectorAll(".br-sp input:checked"), function (x) { return x.value; });
    if (!m.value.trim() || !m.checkValidity()) { m.focus(); toast("Skriv en giltig e-postadress"); return; }
    if (!ok.checked) { ok.focus(); toast("Kryssa i att du vill ha Tufsabrevet"); return; }
    var addr = m.value.trim().toLowerCase();
    keep({ mail: addr, sp: sp.length ? sp : ["hund", "katt"], at: Date.now(), src: "sidfot" });
    subscribe(addr, sp.length ? sp : ["hund", "katt"], "Tufsa: sidfoten");
    paintFoot(); var k = $(".foot-brev .br-on"); if (k) { k.setAttribute("tabindex", "-1"); k.focus(); }
    toast(cfg() ? "Nästan klart. Bekräfta i mejlet vi skickade." : "Tack! Visningsversion: inget mejl skickas ännu.");
  };
  ACT.brevOff = function () { keep(null); if (S.acct) { S.acct.news = false; T.save(); } paintFoot(); toast("Du får inte längre Tufsabrevet"); };

  /* kontot: kryssar man i nyhetsbrevet där anmäls e-posten också */
  var save0 = ACT.acctSave;
  if (save0) ACT.acctSave = function (f) {
    var had = S.acct && S.acct.news, gml = brev(); save0(f);
    var bytt = S.acct && S.acct.news && gml && gml.mail !== S.acct.mail.toLowerCase();
    if (S.acct && S.acct.news && (!had || !gml || bytt)) { keep({ mail: S.acct.mail.toLowerCase(), sp: spDefault().length ? spDefault() : ["hund", "katt"], at: Date.now(), ok: false, src: "konto" }); subscribe(S.acct.mail, spDefault(), "Tufsa: Mitt konto"); paintFoot(); if (bytt) toast("Tufsabrevet går nu till " + S.acct.mail + ". Avsluta det till den gamla adressen med länken längst ner i brevet."); }
    if (S.acct && !S.acct.news && had) { var b = brev(); if (b && b.src === "konto") keep(null); paintFoot(); }
  };
  var create0 = ACT.acctCreate;
  if (create0) ACT.acctCreate = function (f) {
    var news = $("#akNy", f) && $("#akNy", f).checked, m = $("#akM", f) && $("#akM", f).value.trim();
    return Promise.resolve(create0(f)).then(function () {
    if (news && m && S.acct && S.acct.mail.toLowerCase() === m.toLowerCase()) { S.acct.news = true; T.save(); keep({ mail: m.toLowerCase(), sp: spDefault().length ? spDefault() : ["hund", "katt"], at: Date.now(), ok: false, src: "konto" }); subscribe(m, spDefault(), "Tufsa: nytt konto"); paintFoot(); }
    });
  };

  paintFoot();
})();
