/* Tufsa – Omsorg: allt runt omkring djuret, utöver köpet.
   Vaktkortet (till den som passar djuret), påminnelser som går att lägga i kalendern,
   och en efterlysning som är klar på en minut om djuret försvinner. Allt sparas på djurets pass. */
(function () {
  "use strict";
  var S = T.S, $ = T.$, $$ = T.$$, esc = T.esc, ACT = T.ACT, ON = T.ON, toast = T.toast, render = T.render;
  var om = { tab: "vakt" }, TMP = {}, dl = null, saveT = 0;
  try { if (window.claude && claude.use) claude.use("downloads").then(function (d) { dl = d; }, function () { }); } catch (e) { }

  var TABS = [["vakt", "Vaktkortet"], ["vikt", "Vikt och mat"], ["dagbok", "Hälsodagbok"], ["pamin", "Påminnelser"], ["borta", "Om husdjuret försvinner"]];
  /* flikarna har egna adresser: omsorg, omsorg/vikt, omsorg/dagbok, omsorg/paminnelser, omsorg/borta */
  var ADRT = { vakt: "", vikt: "vikt", dagbok: "dagbok", pamin: "paminnelser", borta: "borta" };
  var GRUPP = [["vardag", "Mat och vardag", ["mat", "rutin", "med", "mer"]], ["tel", "Telefonnummer", ["vet", "vetTel", "nod", "nodTel"]], ["pap", "Försäkring och ID", ["fors", "chip"]]];
  function fyllt(c, l) { return l.filter(function (f) { return String(c[f[0]] || "").trim(); }).length; }
  function pgText(c) { var n = fyllt(c, FIELDS); return n === FIELDS.length ? "Kortet är komplett" : n + " av " + FIELDS.length + " ifyllt. Hoppa över det som inte behövs."; }
  var MON = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];

  /* Exempeldjuren har ifyllda uppgifter så att sidan går att förstå direkt. */
  var DEMO = {
    "ex-doris": { mat: "Morgon 7.00 och kväll 18.00, 2 dl torrfoder per gång. Inget från bordet.", rutin: "Tre promenader om dagen. Drar i kopplet när hon ser katter. Sover i hallen.", med: "Inga.", vet: "Exempelkliniken", vetTel: "08-000 00 00", nod: "Kim (granne)", nodTel: "070-000 00 00", fors: "Exempelförsäkring, nr 123456", chip: "752 000 000 000 000", mer: "Tål inte kyckling. Rädd för fyrverkerier.", kann: "Gul labrador, vit fläck på bröstet, röd sele.", tel: "070-000 00 00", plats: "", nar: "" },
    "ex-sixten": { mat: "Våtfoder morgon och kväll, torrfoder fritt. Vattenfontänen ska vara fylld.", rutin: "Innekatt. Gömmer sig under sängen när det kommer besök.", med: "Inga.", vet: "Exempelkliniken", vetTel: "08-000 00 00", nod: "Kim (granne)", nodTel: "070-000 00 00", fors: "Exempelförsäkring, nr 654321", chip: "752 000 000 000 001", mer: "Släpp inte ut honom.", kann: "Orange tabby, vit haka, gröna ögon.", tel: "070-000 00 00", plats: "", nar: "" }
  };
  var FIELDS = [
    ["mat", "Mat och vatten", "Vad, hur mycket och när", 1],
    ["rutin", "Rutiner", "Promenader, sömn, det som brukar hända", 1],
    ["med", "Mediciner och behandling", "Skriv det veterinären har ordinerat", 1],
    ["mer", "Bra att veta", "Rädslor, ovanor, sådant hen inte tål", 1],
    ["vet", "Veterinär", "Klinikens namn"], ["vetTel", "Veterinärens telefon", "", 0, "tel"],
    ["nod", "Nödkontakt", "Någon som kan rycka in"], ["nodTel", "Nödkontaktens telefon", "", 0, "tel"],
    ["fors", "Försäkring", "Bolag och försäkringsnummer"], ["chip", "ID-nummer", "Chip eller tatuering"]
  ];

  function care(pet) {
    if (pet.ex) { if (!TMP[pet.id]) TMP[pet.id] = JSON.parse(JSON.stringify(DEMO[pet.id] || {})); return TMP[pet.id]; }
    if (!pet.care) pet.care = {};
    return pet.care;
  }
  function rems(pet) {
    var k = pet.ex ? "rem-" + pet.id : null;
    if (k) { if (!TMP[k]) TMP[k] = {}; return TMP[k]; }
    if (!pet.rem) pet.rem = {};
    return pet.rem;
  }
  function persist() { clearTimeout(saveT); saveT = setTimeout(function () { saveT = 0; T.save(); }, 400); }
  addEventListener("pagehide", function () { if (saveT) { clearTimeout(saveT); saveT = 0; T.save(); } });
  function gen(n) { return T.gen(n); }
  /* utan foto ritas husdjuret, så att kortet aldrig har en tom ruta */
  function face(pet) { return photo(pet) || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(T.A.pet(pet, { noShadow: 1 }).replace("<svg ", '<svg width="400" height="320" ')); }
  /* i den lilla runda bilden ska ansiktet synas, inte hela kroppen */
  function nara(pet) { return pet.photo || pet.av || photo(pet); }
  function photo(pet) { var m = T.model(pet); return (m && m.img) || pet.photo || pet.av || ""; }

  /* ---------- Påminnelser ---------- */
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parse(s) { if (!s) return null; var p = s.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = new Date(d), dag = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(dag, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; }
  function puppy(pet) { if (!pet.born) return false; return T.manSedan(pet.born) < (pet.species === "hund" && +pet.weight > 25 ? 18 : 12); }
  function nice(d) { var t = today(), n = Math.round((d - t) / 864e5); return n < 0 ? "nu" : n === 0 ? "i dag" : n === 1 ? "i morgon" : n < 7 ? "om\u00a0" + n + "\u00a0dagar" : d.getDate() + "\u00a0" + MON[d.getMonth()] + (d.getFullYear() !== t.getFullYear() ? " " + d.getFullYear() : ""); }

  /* Typer: every = återkommer med fast intervall från startdatum; date = kunden anger datum, yearly upprepar. */
  function defs(pet) {
    var hund = pet.species === "hund", n = pet.name, l = [];
    l.push({ k: "klor", h: "Klipp klorna", p: "Hörs klorna mot golvet är de för långa.", every: [4, "w"], on: 1 });
    l.push({ k: "mat", h: "Mät om " + n, p: puppy(pet) ? (hund ? "Valpar" : "Kattungar") + " växer fort. Nya mått ger rätt storlek på sele och halsband." : "Vikt och mått ändras med åren. Butiken räknar storlek från de senaste måtten.", every: puppy(pet) ? [4, "w"] : [6, "m"], on: 1, link: ["#storleksguiden", "Öppna Storleksguiden"] });
    if (hund) l.push({ k: "sele", h: "Kolla att halsband och sele sitter", p: "Två fingrar ska få plats under bandet. Spännen och sömmar ska vara hela.", every: [1, "m"], on: 1 });
    l.push({ k: "tand", h: "Borsta tänderna", p: "Ett par gånger i veckan räcker långt för de flesta.", every: [1, "w"], on: 0 });
    l.push({ k: "fasting", h: "Fästingsäsongen börjar", p: "Fråga veterinären vilket skydd som passar " + n + ".", fixed: [2, 1], on: hund ? 1 : 0 });
    l.push({ k: "id", h: "Kontrollera ID-registret", p: "Står ditt nuvarande telefonnummer i registret där " + n + " är märkt? Det är så en upphittare når dig.", fixed: [0, 15], on: 1 });
    l.push({ k: "vaccin", h: "Vaccination", p: "Skriv datumet som står i vaccinationsintyget.", date: 1, yearly: 1 });
    l.push({ k: "halsa", h: "Hälsokontroll hos veterinären", p: "Ett årligt besök fångar mycket i tid.", date: 1, yearly: 1 });
    l.push({ k: "avmask", h: "Avmaskning eller provtagning", p: "Det veterinären har rekommenderat.", date: 1 });
    l.push({ k: "fors", h: "Försäkringen förnyas", p: "Ett bra tillfälle att se över om skyddet fortfarande passar.", date: 1, yearly: 1 });
    if (pet.born) l.push({ k: "fodd", h: n + " fyller år", p: "Vi påminner en vecka innan, så hinner paketet fram.", bday: 1, on: 1 });
    return l;
  }
  function state(pet, d) {
    var r = rems(pet), s = r[d.k];
    if (!s) s = { on: d.on ? 1 : 0 };
    /* intervallet räknas från dagen då påminnelsen först syntes, annars kommer den aldrig fram */
    if (d.every && s.on && !s.from) { s.from = iso(today()); r[d.k] = s; if (!pet.ex) persist(); }
    return s;
  }
  function next(pet, d) {
    var s = state(pet, d), t = today();
    if (d.every) {
      var base = parse(s.from) || t, step = d.every[1] === "w" ? function (x, i) { return addDays(x, 7 * d.every[0] * i); } : function (x, i) { return addMonths(x, d.every[0] * i); };
      return step(base, 1); /* har dagen passerat står den som "nu" tills den bockas av */
    }
    if (d.fixed) { var y = new Date(t.getFullYear(), d.fixed[0], d.fixed[1]); if (y < t) y = new Date(t.getFullYear() + 1, d.fixed[0], d.fixed[1]); return y; }
    if (d.bday) { var b = T.bday(pet); return b ? addDays(t, Math.max(0, b.days - 7)) : null; }
    if (d.date) { var x2 = parse(s.date); if (!x2) return null; if (d.yearly) while (x2 < t) x2 = new Date(x2.getFullYear() + 1, x2.getMonth(), x2.getDate()); return x2; }
    return null;
  }
  function active(pet) {
    return defs(pet).filter(function (d) { var s = state(pet, d); return d.date ? !!(s.on !== 0 && s.date) : !!s.on; })
      .map(function (d) { return { d: d, at: next(pet, d) }; }).filter(function (x) { return x.at; })
      .sort(function (a, b) { return a.at - b.at; });
  }
  function every(d) { if (!d.every) return d.fixed || d.yearly || d.bday ? "Varje år" : "En gång"; var n = d.every[0], u = d.every[1]; return u === "w" ? (n === 1 ? "Varje vecka" : "Var " + (n === 4 ? "fjärde" : n + ":e") + " vecka") : (n === 1 ? "Varje månad" : "Var " + (n === 6 ? "sjätte" : n + ":e") + " månad"); }

  /* födelsedagen visas som själva dagen, inte som dagen då påminnelsen går en vecka innan */
  function when(x, pet) { if (x.d.bday) { var b = T.bday(pet); if (b) return nice(addDays(today(), b.days)); } return nice(x.at); }
  function narText(d, at, on) { return every(d) + (at && on ? (at < today() ? " · dags nu" : " · nästa " + nice(at)) : ""); }
  function radKl(on, at) { return (on ? "on" : "") + (on && at && at <= today() ? " nu" : ""); }
  function nasta(pet) {
    var act = active(pet), up = act.slice(0, 3);
    return "<h3>Nästa på tur</h3>" + (up.length ? '<ol class="om-up">' + up.map(function (x) { return "<li><b>" + esc(x.d.h) + "</b><span>" + when(x, pet) + "</span></li>"; }).join("") + "</ol>" : '<p class="note">Slå på en påminnelse så hamnar den här.</p>') +
      '<div class="acts"><button class="btn pri" data-act="omIcs"' + (act.length ? "" : " disabled") + '>Lägg i min kalender</button></div><p class="note">Du får en kalenderfil med ' + act.length + " påminnelse" + (act.length === 1 ? "" : "r") + ". Den fungerar i telefonens kalender, Google Kalender och Outlook. Påminnelserna kommer klockan 9 på morgonen.</p>" + (pet.ex ? '<p class="note">' + esc(pet.name) + " är ett exempeldjur. Ändringar sparas bara tills sidan laddas om.</p>" : "");
  }
  function reminders(pet) {
    return '<div class="om-grid"><div class="stack"><div class="panel stack om-next" id="omNasta">' + nasta(pet) + "</div>" +
      '<div class="panel stack om-why"><h3>Varför påminnelser i en butik?</h3><p>Vi ser till att mått, halsband och ID-uppgifter hålls aktuella. Det är det som gör att storleken blir rätt och att en upphittare når dig. Vi skickar inga reklamutskick från kalendern.</p></div></div>' +
      '<ul class="om-list">' + defs(pet).map(function (d) {
        var s = state(pet, d), at = next(pet, d), on = d.date ? s.on !== 0 && !!s.date : !!s.on;
        return '<li data-rad="' + d.k + '" class="' + radKl(on, at) + '"><label class="om-sw"><input type="checkbox" data-ch="omRem" data-k="' + d.k + '"' + (on ? " checked" : "") + (d.date && !s.date ? " disabled" : "") + '><span aria-hidden="true"></span><span class="sr">Påminn om ' + esc(d.h) + "</span></label>" +
          "<div><b>" + esc(d.h) + "</b><p>" + esc(d.p) + "</p>" + (d.link || d.every ? '<div class="acts om-gor">' + (d.link ? '<a class="linkbtn" href="' + d.link[0] + '">' + d.link[1] + "</a>" : "") + (d.every ? '<button type="button" class="linkbtn" data-act="omKlar" data-k="' + d.k + '"' + (on ? "" : " hidden") + '>Klart i dag<span class="sr">: ' + esc(d.h) + "</span></button>" : "") + "</div>" : "") + "</div>" +
          '<div class="om-when">' + (d.date ? '<label class="f"><span class="sr">Datum för ' + esc(d.h) + '</span><input type="date" class="field" min="2000-01-01" max="2099-12-31" data-ch="omDate" data-k="' + d.k + '" value="' + esc(s.date || "") + '"></label>' : "") + "<small>" + narText(d, at, on) + "</small></div></li>";
      }).join("") + "</ul></div>";
  }
  /* bara raden och listan "Nästa på tur" skrivs om, så att fältet man skriver i aldrig byts ut */
  function rad(pet, k) {
    var li = $('.om-list [data-rad="' + k + '"]'), d = defs(pet).filter(function (x) { return x.k === k; })[0], n = $("#omNasta"); if (n) n.innerHTML = nasta(pet); if (!li || !d) return;
    var s = state(pet, d), at = next(pet, d), on = d.date ? s.on !== 0 && !!s.date : !!s.on, c = $("input[type=checkbox]", li), b = $("[data-act=omKlar]", li);
    li.className = radKl(on, at); c.checked = on; c.disabled = !!(d.date && !s.date); $(".om-when small", li).textContent = narText(d, at, on); if (b) b.hidden = !on;
  }
  ON.omRem = function (el) {
    var pet = T.cur(), r = rems(pet), d = defs(pet).filter(function (x) { return x.k === el.dataset.k; })[0], s = r[d.k] || {};
    s.on = el.checked ? 1 : 0; if (el.checked && d.every) s.from = iso(today()); r[d.k] = s; persist(); rad(pet, d.k);
  };
  ON.omDate = function (el) {
    /* medan årtalet skrivs är det 0002, 0020 och 0202: vänta tills det är ett riktigt år */
    var v = el.value || ""; if (v && (v < "2000" || v > "2100")) return; if (!v && el.validity && el.validity.badInput) return;
    var pet = T.cur(), r = rems(pet), s = r[el.dataset.k] || {};
    s.date = v; if (s.date && s.on === undefined) s.on = 1; if (!s.date) delete s.on; r[el.dataset.k] = s; persist(); rad(pet, el.dataset.k);
  };
  ACT.omKlar = function (el) {
    var pet = T.cur(), k = el.dataset.k, r = rems(pet), s = r[k] || { on: 1 }, f0 = s.from, d = defs(pet).filter(function (x) { return x.k === k; })[0];
    s.on = 1; s.from = iso(today()); r[k] = s; persist(); rad(pet, k);
    toast("Klart. Nästa gång är " + nice(next(pet, d)) + ".", function () { s.from = f0; persist(); rad(pet, k); });
  };
  function paint() { var b = $("#omBody"); if (b) { var y = window.scrollY, fok = T.fokTag(b); put(b); window.scrollTo(0, y); T.fokTill(b, fok, "h2,h3"); } }

  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function ics(pet) {
    var now = new Date(), stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tufsa//Omsorg//SV", "CALSCALE:GREGORIAN", "X-WR-CALNAME:" + icsEsc(pet.name + " · Tufsa")];
    active(pet).forEach(function (x) {
      var d = x.d, dag = x.at < today() ? today() : x.at, rr = null, larm = "PT9H";
      if (d.bday) { dag = addDays(today(), T.bday(pet).days); larm = "-P6DT15H"; } /* själva födelsedagen, med påminnelse en vecka innan klockan 9 */
      var day = iso(dag).replace(/-/g, ""), nr = dag.getDate();
      if (d.every) rr = d.every[1] === "w" ? "FREQ=WEEKLY;INTERVAL=" + d.every[0] : "FREQ=MONTHLY;INTERVAL=" + d.every[0] + (nr > 28 ? ";BYMONTHDAY=" + [28, 29, 30, 31].filter(function (q) { return q <= nr; }).join(",") + ";BYSETPOS=-1" : ""); /* den 31:a blir sista dagen i korta månader */
      else if (d.fixed || d.yearly || d.bday) rr = "FREQ=YEARLY" + (/-02-29$/.test(d.bday ? pet.born : "") ? ";BYMONTH=2;BYMONTHDAY=-1" : "");
      L.push("BEGIN:VEVENT", "UID:" + pet.id + "-" + d.k + "@tufsa", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + day, "DTEND;VALUE=DATE:" + iso(addDays(dag, 1)).replace(/-/g, ""),
        "SUMMARY:" + icsEsc(d.h + (d.h.indexOf(pet.name) < 0 ? " · " + pet.name : "")), "DESCRIPTION:" + icsEsc(d.p));
      if (rr) L.push("RRULE:" + rr);
      L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(d.h), "TRIGGER:" + larm, "END:VALARM", "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.map(vik).join("\r\n") + "\r\n";
  }
  /* rader längre än 75 byte viks enligt standarden */
  function vik(l) { var enc = new TextEncoder(), out = [], cur = ""; Array.from(l).forEach(function (ch) { if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ""; } cur += ch; }); out.push(cur); return out.join("\r\n "); }
  async function saveFile(blob, name, ok) {
    try {
      if (dl) { await dl.save({ filename: name, data: blob }); toast(ok); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); toast(ok);
    } catch (e) { var c = e && e.code; if (c === "declined" || (e && e.name === "AbortError")) return; toast("Filen gick inte att spara här. Öppna sidan i en webbläsare och försök igen."); }
  }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9åäö]+/g, "-").replace(/^-|-$/g, ""); }
  /* en återkommande påminnelse som egen kalenderfil (används av Påfyllning) */
  T.kalender = function (uid, h, p, day, rr) {
    var st = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), d = day.replace(/-/g, "");
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tufsa//Pafyllning//SV", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", "UID:" + uid + "@tufsa", "DTSTAMP:" + st, "DTSTART;VALUE=DATE:" + d, "SUMMARY:" + icsEsc(h), "DESCRIPTION:" + icsEsc(p), "RRULE:" + rr, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(h), "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
    saveFile(new Blob([L.map(vik).join("\r\n") + "\r\n"], { type: "text/calendar" }), uid + ".ics", "Kalenderfilen är sparad. Öppna den för att lägga in påminnelsen.");
  };
  /* flera dagar i samma kalenderfil (används av Resekollen) */
  T.kalenderFler = function (fil, namn, lista, ok) {
    var st = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tufsa//Resekollen//SV", "CALSCALE:GREGORIAN", "X-WR-CALNAME:" + icsEsc(namn)];
    lista.forEach(function (x) { L.push("BEGIN:VEVENT", "UID:" + x.uid + "@tufsa", "DTSTAMP:" + st, "DTSTART;VALUE=DATE:" + x.day.replace(/-/g, ""), "DTEND;VALUE=DATE:" + iso(addDays(parse(x.day), 1)).replace(/-/g, ""), "SUMMARY:" + icsEsc(x.h), "DESCRIPTION:" + icsEsc(x.p), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(x.h), "TRIGGER:-PT15H", "END:VALARM", "END:VEVENT"); }); /* påminnelsen kommer klockan 9 dagen före */
    L.push("END:VCALENDAR"); saveFile(new Blob([L.map(vik).join("\r\n") + "\r\n"], { type: "text/calendar" }), slug(fil) + ".ics", ok);
  };
  ACT.omIcs = function () { var pet = T.cur(); saveFile(new Blob([ics(pet)], { type: "text/calendar" }), "tufsa-" + slug(pet.name) + "-paminnelser.ics", "Kalenderfilen är sparad. Öppna den för att lägga in påminnelserna."); };

  /* ---------- Vaktkortet ---------- */
  function vaktCard(pet) {
    var c = care(pet), al = pet.allergy && pet.allergy.length ? "Tål inte " + pet.allergy.join(", ") + "." : "";
    function row(k, h) { var v = c[k]; return v ? '<div class="vk-row"><dt>' + h + "</dt><dd>" + esc(v) + "</dd></div>" : ""; }
    function tel(k, n) { var v = c[k]; return v ? '<a href="tel:' + esc(v.replace(/[^0-9+]/g, "")) + '">' + esc(v) + "</a>" : ""; }
    return '<article class="vk" id="vkCard" aria-label="Vaktkort för ' + esc(pet.name) + '"><header class="vk-h"><span class="vk-av">' + (photo(pet) ? '<img src="' + esc(nara(pet)) + '" alt="">' : T.avatar(pet)) + '</span><div><span class="vk-eb">Vaktkort</span><h3>' + esc(pet.name) + "</h3><p>" + [T.breedName(pet), T.age(pet)].filter(Boolean).map(esc).join(" · ") + " · " + String(pet.weight).replace(".", ",") + " kg</p></div></header>" +
      (al ? '<p class="vk-al">' + esc(al) + "</p>" : "") +
      '<dl class="vk-dl">' + row("mat", "Mat") + row("rutin", "Rutiner") + row("med", "Mediciner") + row("mer", "Bra att veta") + "</dl>" +
      (c.vet || c.vetTel || c.nod || c.nodTel ? '<div class="vk-call">' + (c.vet || c.vetTel ? "<div><small>Veterinär</small><b>" + esc(c.vet || "Kliniken") + "</b>" + tel("vetTel") + "</div>" : "") + (c.nod || c.nodTel ? '<div class="nk"><small>Nödkontakt</small><b>' + esc(c.nod || "Ring") + "</b>" + tel("nodTel") + "</div>" : "") + "</div>" : '<p class="vk-tom">' + (fyllt(c, FIELDS) ? "Lägg till ett telefonnummer, så kan vakten ringa om något händer." : "Fyll i mat, rutiner och telefonnummer, så växer kortet fram här.") + "</p>") +
      '<footer class="vk-f">' + (c.fors ? "<span>" + esc(c.fors) + "</span>" : "") + (c.chip ? "<span>ID " + esc(c.chip) + "</span>" : "") + '<span class="vk-brand">tufsa</span></footer></article>';
  }
  /* numren är oftast desamma för alla husdjur i familjen */
  function telFran(pet, c, fl) { return pet.ex || fyllt(c, fl) ? null : S.pets.filter(function (p) { return p.id !== pet.id && fyllt(p.care || {}, fl); })[0]; }
  function sammaTel(pet, c, fl) { var q = telFran(pet, c, fl); return q ? '<button type="button" class="btn ghost sm wide" data-act="omTel">Samma nummer som för ' + esc(q.name) + "</button>" : ""; }
  ACT.omTel = function () {
    var pet = T.cur(), c = care(pet), fl = FIELDS.filter(function (f) { return GRUPP[1][2].indexOf(f[0]) >= 0; }), q = telFran(pet, c, fl); if (!q) return;
    fl.forEach(function (f) { c[f[0]] = (q.care || {})[f[0]] || ""; }); persist(); paint(); var d = $("#vk-vet"); if (d) { var g = d.closest("details"); if (g) g.open = true; d.focus({ preventScroll: true }); }
    toast("Numren är ifyllda", function () { fl.forEach(function (f) { delete c[f[0]]; }); persist(); paint(); });
  };
  function vakt(pet) {
    var c = care(pet);
    return '<div class="om-grid vk-grid"><form class="panel stack om-form" onsubmit="return false" aria-label="Uppgifter till vaktkortet">' +
      '<p class="lead" style="font-size:17px">Allt den som passar ' + esc(pet.name) + " behöver veta, på ett kort. Ras, ålder, vikt och allergier hämtas från Djurpasset.</p>" +
      '<div class="vk-pg"><span id="vkPg">' + pgText(c) + '</span><i aria-hidden="true"><b id="vkPb" style="width:' + fyllt(c, FIELDS) * 10 + '%"></b></i></div>' +
      GRUPP.map(function (g, gi) {
        var fl = FIELDS.filter(function (f) { return g[2].indexOf(f[0]) >= 0; }), open = gi === 0 || (window.innerWidth > 900 && gi === 1);
        return '<details class="vk-gr wide"' + (open ? " open" : "") + "><summary><b>" + g[1] + '</b><small id="vkG-' + g[0] + '">' + fyllt(c, fl) + " av " + fl.length + '</small></summary><div class="vk-gf">' + (g[0] === "tel" ? sammaTel(pet, c, fl) : "") + fl.map(function (f) {
        var id = "vk-" + f[0];
        return '<label class="f' + (f[3] ? " wide" : "") + '" for="' + id + '">' + f[1] + (f[3] ? '<textarea class="field" id="' + id + '" rows="2" maxlength="240" data-on="omVk" data-k="' + f[0] + '" placeholder="' + esc(f[2]) + '">' + esc(c[f[0]] || "") + "</textarea>" : '<input class="field" id="' + id + '" maxlength="60"' + (f[4] ? ' type="tel" inputmode="tel"' : "") + ' data-on="omVk" data-k="' + f[0] + '" placeholder="' + esc(f[2]) + '" value="' + esc(c[f[0]] || "") + '">') + "</label>";
      }).join("") + "</div></details>"; }).join("") +
      '<p class="note">Uppgifterna sparas på ' + esc(gen(pet.name)) + " Djurpass" + (pet.ex ? ", men exempeldjurets bara tills sidan laddas om" : "") + ". Tufsa ger inga råd om mediciner; skriv det veterinären har sagt.</p></form>" +
      '<div class="stack vk-side"><div id="vkWrap">' + vaktCard(pet) + '</div><div class="acts"><button class="btn pri" data-act="vaktLank">Skicka till ' + (pet.species === "katt" ? "kattvakten" : "hundvakten") + '</button><button class="btn ghost" data-act="omVkImg">Spara som bild</button><button class="btn ghost" data-act="omPrint">Skriv ut</button><button class="linkbtn" data-act="omVkCopy">Kopiera som text</button></div><p class="note">Länken öppnar kortet i telefonen, med knappar för att ringa och en lista att bocka av. <button class="linkbtn" data-act="vaktSe">Se vad vakten ser</button></p><p class="note">Alla som har länken kan läsa kortet. Skicka den bara till den som passar ' + esc(pet.name) + ".</p></div></div>";
  }
  ON.omVk = function (el) { var pet = T.cur(); care(pet)[el.dataset.k] = el.value; persist(); var c = care(pet), w = $("#vkWrap"), p = $("#vkPg"); if (w) w.innerHTML = vaktCard(pet);
    if (p) { p.textContent = pgText(c); $("#vkPb").style.width = fyllt(c, FIELDS) * 10 + "%"; GRUPP.forEach(function (g) { var fl = FIELDS.filter(function (f) { return g[2].indexOf(f[0]) >= 0; }); $("#vkG-" + g[0]).textContent = fyllt(c, fl) + " av " + fl.length; }); } };
  function vaktText(pet) {
    var c = care(pet), L = ["Vaktkort för " + pet.name, [T.breedName(pet), T.age(pet)].filter(Boolean).join(", ") + ", " + String(pet.weight).replace(".", ",") + " kg"];
    if (pet.allergy && pet.allergy.length) L.push("Tål inte: " + pet.allergy.join(", "));
    [["mat", "Mat"], ["rutin", "Rutiner"], ["med", "Mediciner"], ["mer", "Bra att veta"]].forEach(function (k) { if (c[k[0]]) L.push(k[1] + ": " + c[k[0]]); });
    if (c.vet || c.vetTel) L.push("Veterinär: " + [c.vet, c.vetTel].filter(Boolean).join(", "));
    if (c.nod || c.nodTel) L.push("Nödkontakt: " + [c.nod, c.nodTel].filter(Boolean).join(", "));
    if (c.fors) L.push("Försäkring: " + c.fors); if (c.chip) L.push("ID-nummer: " + c.chip);
    return L.join("\n");
  }
  ACT.omVkCopy = async function () { try { await navigator.clipboard.writeText(vaktText(T.cur())); toast("Vaktkortet är kopierat som text"); } catch (e) { visaText("Vaktkortet som text", vaktText(T.cur())); } };
  /* går det inte att kopiera visas texten, så att den kan markeras */
  function visaText(h, t) { T.modal("<h2>" + esc(h) + '</h2><p>Markera texten och kopiera den.</p><textarea class="field" rows="10" readonly aria-label="' + esc(h) + '" onfocus="this.select()">' + esc(t) + "</textarea>"); }
  ACT.omPrint = function () {
    if (om.tab === "borta" && !lpKlar()) return;
    if (om.tab === "dagbok" && $("[data-act=dbAlla]")) ACT.dbAlla($("[data-act=dbAlla]"));
    var id = om.tab === "borta" ? "#lpCard" : om.tab === "dagbok" ? "#dbRap" : "#vkCard", n = $(id); if (!n) return;
    /* bara kortet ligger kvar i flödet, så att en lång dagbok kan gå över flera sidor */
    var vag = [], x = n.parentElement; while (x && x !== document.body) { vag.push(x); x = x.parentElement; }
    document.body.classList.add("om-printing"); n.classList.add("om-print"); vag.forEach(function (e) { e.classList.add("om-vag"); });
    var done = function () { document.body.classList.remove("om-printing"); n.classList.remove("om-print"); vag.forEach(function (e) { e.classList.remove("om-vag"); }); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(done, 60000);
    try { window.print(); } catch (e) { done(); toast("Utskrift fungerar inte här. Spara som bild i stället."); }
  };

  /* ---------- Rita kort som bild ---------- */
  function loadImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.crossOrigin = "anonymous"; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function wrap(g, text, x, y, w, lh, max) {
    var words = [], line = "", n = 0;
    String(text).trim().split(/\s+/).forEach(function (o) { while (g.measureText(o).width > w && o.length > 1) { var k = o.length; while (k > 1 && g.measureText(o.slice(0, k)).width > w) k--; words.push(o.slice(0, k)); o = o.slice(k); } words.push(o); });
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + " " + words[i] : words[i];
      if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; n++; line = words[i]; if (max && n >= max - 1) { var rest = words.slice(i).join(" "); while (g.measureText(rest + "…").width > w && rest.length) rest = rest.slice(0, -1); g.fillText(rest + (rest.length < words.slice(i).join(" ").length ? "…" : ""), x, y); return y + lh; } }
      else line = t;
    }
    if (line) { g.fillText(line, x, y); y += lh; }
    return y;
  }
  function cover(g, img, x, y, w, h, r) {
    g.save(); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.clip();
    if (img) { var s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
    else { g.fillStyle = "#E3D9C5"; g.fillRect(x, y, w, h); }
    g.restore();
  }
  /* största storleken som ryms på en rad */
  function rym(g, text, max, w, min, fam, vikt) { var s = max; do { g.font = (vikt || "") + s + "px " + fam; s -= 2; } while (g.measureText(text).width > w && s >= min); return s + 2; }
  var SERIF = '"Young Serif", Georgia, serif', SANS = '"Instrument Sans", system-ui, sans-serif';
  async function vaktPng(pet) {
    var c = care(pet), W = 1080, cv = document.createElement("canvas"); cv.width = W; cv.height = 4000; var g = cv.getContext("2d");
    try { await document.fonts.ready; } catch (e) { }
    g.fillStyle = "#FBF6EC"; g.fillRect(0, 0, W, 4000);
    g.fillStyle = "#1A4A36"; g.fillRect(0, 0, W, 300);
    var img = await loadImg(nara(pet) || face(pet));
    if (photo(pet)) cover(g, img, 64, 64, 172, 172, 86);
    else { g.save(); g.beginPath(); g.arc(150, 150, 86, 0, 7); g.fillStyle = "#F7BE38"; g.fill(); g.clip(); if (img) g.drawImage(img, 38, 62, 232, 186); g.restore(); }
    g.fillStyle = "#F7BE38"; g.font = "600 26px " + SANS; g.fillText("VAKTKORT", 270, 108);
    g.fillStyle = "#FBF6EC"; rym(g, pet.name, 72, W - 268 - 64, 36, SERIF); g.fillText(pet.name, 268, 180);
    var fakta = [T.breedName(pet), T.age(pet)].filter(Boolean).join(" · ") + " · " + String(pet.weight).replace(".", ",") + " kg"; g.fillStyle = "#B9C9BD"; rym(g, fakta, 28, W - 270 - 64, 18, SANS); g.fillText(fakta, 270, 228);
    var y = 360;
    if (pet.allergy && pet.allergy.length) { g.fillStyle = "#F7DCD1"; g.beginPath(); if (g.roundRect) g.roundRect(64, y - 44, W - 128, 70, 18); else g.rect(64, y - 44, W - 128, 70); g.fill(); g.fillStyle = "#B4372B"; g.font = "600 30px " + SANS; g.fillText("Tål inte " + pet.allergy.join(", "), 92, y); y += 80; }
    /* hela texten skrivs ut, framför allt medicinerna: kortet blir längre i stället för att något kapas */
    [["mat", "Mat"], ["rutin", "Rutiner"], ["med", "Mediciner"], ["mer", "Bra att veta"]].forEach(function (k) {
      if (!c[k[0]]) return; g.fillStyle = "#56605A"; g.font = "600 24px " + SANS; g.fillText(k[1].toUpperCase(), 64, y); y += 40;
      g.fillStyle = "#14241C"; g.font = "32px " + SANS; y = wrap(g, c[k[0]], 64, y, W - 128, 44) + 22;
    });
    var by = Math.max(y + 10, 1100), harTel = c.vet || c.vetTel || c.nod || c.nodTel;
    [["Veterinär", c.vet, c.vetTel], ["Nödkontakt", c.nod, c.nodTel]].forEach(function (b, i) {
      if (!b[1] && !b[2]) return;
      var x = 64 + i * ((W - 128) / 2 + 12), w = (W - 128) / 2 - 12, namn = b[1] || (i ? "Ring" : "Kliniken");
      g.fillStyle = i ? "#F7BE38" : "#DDE9D6"; g.beginPath(); if (g.roundRect) g.roundRect(x, by, w, 220, 26); else g.rect(x, by, w, 220); g.fill();
      g.fillStyle = "#14241C"; g.font = "600 24px " + SANS; g.fillText(b[0].toUpperCase(), x + 30, by + 50);
      if (rym(g, namn, 34, w - 60, 26, SERIF) >= 26 && g.measureText(namn).width <= w - 60) g.fillText(namn, x + 30, by + 104); else wrap(g, namn, x + 30, by + 92, w - 60, 32, 2);
      if (b[2]) { rym(g, b[2], 38, w - 60, 20, SANS, "600 "); g.fillText(b[2], x + 30, by + 186); }
    });
    var fy = harTel ? by + 280 : by + 20; g.fillStyle = "#56605A"; g.font = "26px " + SANS;
    if (c.fors) fy = wrap(g, "Försäkring: " + c.fors, 64, fy, W - 300, 36); if (c.chip) fy = wrap(g, "ID-nummer: " + c.chip, 64, fy, W - 300, 36);
    var H = Math.max(1520, fy + 60);
    g.fillStyle = "#1A4A36"; g.font = "40px " + SERIF; g.textAlign = "right"; g.fillText("tufsa", W - 64, H - 70); g.textAlign = "left";
    var ut = document.createElement("canvas"); ut.width = W; ut.height = H; ut.getContext("2d").drawImage(cv, 0, 0);
    return new Promise(function (ok) { ut.toBlob(ok, "image/jpeg", 0.9); });
  }
  ACT.omVkImg = async function (el) { var pet = T.cur(); el.disabled = true; var b = await vaktPng(pet); el.disabled = false; if (b) saveFile(b, "tufsa-vaktkort-" + slug(pet.name) + ".jpg", "Vaktkortet är sparat som bild"); };

  /* ---------- Om djuret försvinner ---------- */
  function poster(pet) {
    var c = care(pet), hund = pet.species === "hund";
    return '<article class="lp" id="lpCard" aria-label="Efterlysning för ' + esc(pet.name) + '"><header><span>Borta' + (c.plats ? " från " + esc(c.plats) : "") + '</span><h3>Har du sett ' + esc(pet.name) + "?</h3></header>" +
      '<div class="lp-img' + (photo(pet) ? "" : " rit") + '"><img src="' + esc(face(pet)) + '" alt=""></div>' +
      '<div class="lp-b">' + (c.kann ? '<p class="lp-k">' + esc(c.kann) + "</p>" : "") + "<p" + (c.kann ? "" : ' class="lp-k"') + ">" + esc([T.breedName(pet), T.age(pet), String(pet.weight).replace(".", ",") + " kg"].filter(Boolean).join(" · ")) + "</p>" + (c.nar ? "<p>Försvann " + esc(c.nar) + "</p>" : "") +
      "<p>" + (hund ? "Jaga inte. Ring mig och stanna i närheten om du kan." : "Försök inte fånga " + esc(pet.name) + ". Ring mig och berätta var du såg hen.") + '</p><p class="lp-tel">' + esc(c.tel || c.nodTel || "Ditt telefonnummer") + "</p>" + (c.chip ? '<p class="lp-id">ID-märkt ' + esc(c.chip) + "</p>" : "") + "</div></article>";
  }
  function borta(pet) {
    var c = care(pet), hund = pet.species === "hund", reg = hund ? "Jordbruksverkets hundregister" : "Jordbruksverkets kattregister";
    var steps = [
      ["Leta nära hemmet först", hund ? "Gå runt i området och ropa lugnt. Ta med något som luktar hemma." : "Katter gömmer sig ofta nära. Titta i förråd, garage, under altaner och i buskar, gärna när det är tyst på kvällen."],
      ["Kontrollera ID-registret", "Se till att ditt telefonnummer står i " + reg + ". Det är dit veterinärer och polis vänder sig när de hittar ett märkt husdjur."],
      ["Ring polisen på 114 14", "Anmäl att " + pet.name + " är borta."],
      ["Ring kliniker och djurhem", "Ring veterinärkliniker och djurhem i närheten. Fråga om någon har lämnat in " + (hund ? "en hund" : "en katt") + "."],
      ["Sätt upp affischen", "Spara affischen här intill, skriv ut den och dela den i lokala grupper och med grannarna."]
    ];
    return '<div class="om-grid lp-grid"><div class="stack">' +
      '<ol class="lp-steps">' + steps.map(function (s) { return "<li><b>" + esc(s[0]) + "</b><p>" + esc(s[1]) + "</p></li>"; }).join("") + "</ol>" +
      '<p class="note">Hundar ska vara registrerade i hundregistret. Katter ska sedan 2023 vara ID-märkta och registrerade. Läs mer hos <a href="https://jordbruksverket.se/djur/hundar-katter-och-smadjur" target="_blank" rel="noopener">Jordbruksverket</a>.</p>' +
      '<form class="panel stack om-form" onsubmit="return false" aria-label="Uppgifter till efterlysningen"><h3>Fyll i efterlysningen</h3>' +
      [["kann", "Kännetecken", "Färg, fläckar, halsband", 1], ["plats", "Var försvann " + pet.name + "?", "Till exempel Södermalm, Stockholm"], ["nar", "När", "Till exempel i går kväll"], ["tel", "Telefon på affischen", "Ditt nummer", 0, 1]].map(function (f) {
        var id = "lp-" + f[0];
        return '<label class="f' + (f[3] ? " wide" : "") + '" for="' + id + '">' + esc(f[1]) + (f[3] ? '<textarea class="field" id="' + id + '" rows="2" maxlength="140" data-on="omLp" data-k="' + f[0] + '" placeholder="' + esc(f[2]) + '">' + esc(c[f[0]] || "") + "</textarea>" : '<input class="field" id="' + id + '" maxlength="50"' + (f[4] ? ' type="tel" inputmode="tel"' : "") + ' data-on="omLp" data-k="' + f[0] + '" placeholder="' + esc(f[2]) + '" value="' + esc(c[f[0]] || "") + '">') + "</label>";
      }).join("") + "</form>" +
      '<div class="panel stack om-prep"><h3>Förbered i dag, det tar fem minuter</h3><ul class="ticks"><li>Ett tydligt foto från sidan. ' + (photo(pet) ? "Fotot från Djurpasset används redan på affischen." : '<a href="#djurpasset">Lägg in ett foto i Djurpasset</a>, så används det på affischen.') + '</li><li>En ID-bricka med ditt telefonnummer.' + (T.has("personligt") ? ' <a href="#personligt" data-act="studioThis" data-tab="bricka">Gravera en här</a>.' : "") + "</li>" + '<li>ID-numret på Vaktkortet, så finns det när du behöver det.</li></ul></div></div>' +
      '<div class="stack lp-side"><div id="lpWrap">' + poster(pet) + '</div><div class="acts"><button class="btn pri" data-act="omLpImg">Spara affischen</button>' + (shareFiles() ? '<button class="btn ghost" data-act="omLpImg" data-share="1">Dela affischen</button>' : "") + '<button class="btn ghost" data-act="omPrint">Skriv ut</button></div></div></div>';
  }
  ON.omLp = function (el) { var pet = T.cur(); care(pet)[el.dataset.k] = el.value; persist(); var w = $("#lpWrap"); if (w) w.innerHTML = poster(pet); };
  /* utan telefonnummer går affischen inte att använda */
  function lpKlar() { var pet = T.cur(), c = care(pet); if (String(c.tel || c.nodTel || "").replace(/\D/g, "").length >= 6) return true; T.felVid($("#lp-tel"), "Skriv ditt telefonnummer, så att den som hittar " + pet.name + " kan ringa dig."); return false; }
  function shareFiles() { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob(["x"])], "t.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } }
  async function posterPng(pet) {
    var c = care(pet), hund = pet.species === "hund", W = 1240, H = 1754, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
    try { await document.fonts.ready; } catch (e) { }
    g.fillStyle = "#FBF6EC"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#B4372B"; g.fillRect(0, 0, W, 300);
    g.fillStyle = "#FBF6EC"; var ovan = ("Borta" + (c.plats ? " från " + c.plats : "")).toUpperCase(); rym(g, ovan, 40, W - 160, 22, SANS, "600 "); g.fillText(ovan, 80, 110);
    var rubrik = "Har du sett " + pet.name + "?"; rym(g, rubrik, 104, W - 160, 48, SERIF); g.fillText(rubrik, 80, 226);
    var img = await loadImg(face(pet));
    if (photo(pet)) cover(g, img, 80, 360, W - 160, 760, 40);
    else { g.fillStyle = "#F0E7D3"; g.beginPath(); if (g.roundRect) g.roundRect(80, 360, W - 160, 760, 40); else g.rect(80, 360, W - 160, 760); g.fill(); if (img) g.drawImage(img, W / 2 - 440, 390, 880, 704); }
    var y = 1196, fakta = [T.breedName(pet), T.age(pet), String(pet.weight).replace(".", ",") + " kg"].filter(Boolean).join(" · ");
    if (c.kann) { g.fillStyle = "#14241C"; g.font = "600 40px " + SANS; y = wrap(g, c.kann, 80, y, W - 160, 50, 3) + 4; }
    g.fillStyle = c.kann ? "#56605A" : "#14241C"; rym(g, fakta, c.kann ? 34 : 44, W - 160, 24, SANS, c.kann ? "" : "600 "); g.fillText(fakta, 80, y); y += 48;
    if (c.nar) { g.fillStyle = "#B4372B"; rym(g, "Försvann " + c.nar, 34, W - 160, 22, SANS, "600 "); g.fillText("Försvann " + c.nar, 80, y); y += 50; }
    g.fillStyle = "#14241C"; g.font = "32px " + SANS; wrap(g, hund ? "Jaga inte. Ring mig och stanna i närheten om du kan." : "Försök inte fånga " + pet.name + ". Ring mig och berätta var du såg hen.", 80, y, W - 160, 42, 2);
    g.fillStyle = "#F7BE38"; g.beginPath(); if (g.roundRect) g.roundRect(80, H - 250, W - 160, 170, 34); else g.rect(80, H - 250, W - 160, 170); g.fill();
    g.fillStyle = "#14241C"; g.font = "600 30px " + SANS; g.fillText("RING", 130, H - 185); var tel = c.tel || c.nodTel || ""; rym(g, tel, 84, W - 260, 30, SERIF); g.fillText(tel, 130, H - 108);
    if (c.chip) { g.font = "26px " + SANS; g.textAlign = "right"; g.fillText("ID-märkt " + c.chip, W - 130, H - 185); g.textAlign = "left"; }
    return new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", 0.9); });
  }
  ACT.omLpImg = async function (el) {
    if (!lpKlar()) return;
    var pet = T.cur(), name = "efterlysning-" + slug(pet.name) + ".jpg"; el.disabled = true; var b = await posterPng(pet); el.disabled = false; if (!b) return;
    if (el.dataset.share) { try { await navigator.share({ files: [new File([b], name, { type: "image/jpeg" })], title: "Har du sett " + pet.name + "?" }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    saveFile(b, name, "Affischen är sparad");
  };

  /* ---------- Sidan ---------- */
  function body(pet) { return om.tab === "vikt" ? T.halsa(pet) : om.tab === "dagbok" ? T.dagbok(pet) : om.tab === "pamin" ? reminders(pet) : om.tab === "borta" ? borta(pet) : vakt(pet); }
  function put(b) { b.innerHTML = body(T.cur()); if (T.halsaMount) T.halsaMount(); }
  T.AFTER.omsorg = function () { if (T.halsaMount) T.halsaMount(); };
  T.V.omsorg = function (arg) {
    om.tab = Object.keys(ADRT).filter(function (k) { return ADRT[k] === (arg || ""); })[0] || "vakt";
    var pet = T.cur(), ex = T.isEx();
    return '<div class="wrap"><header class="page-head"><span class="eyebrow">Omsorg</span><h1>Allt runt omkring ' + esc(pet.name) + '.</h1><p class="lead">Ett kort till den som passar ' + esc(pet.name) + ", koll på vikt och mat, en hälsodagbok, påminnelser i din egen kalender och en efterlysning om det värsta händer.</p></header>" +
      T.petRad({ act: "petSel", k: "v", ex: 1, cls: "lk-pets" }) + (ex ? '<div class="tabs"><a class="chip" href="#djurpasset" data-act="petAdd">+ Lägg till husdjur</a></div>' : "") +
      '<div class="om-tabs" role="tablist" aria-label="Omsorg">' + TABS.map(function (t, i) { return '<button role="tab" id="omt-' + t[0] + '" class="om-tab t' + i + '" data-act="omTab" data-t="' + t[0] + '" aria-selected="' + (om.tab === t[0]) + '" aria-controls="omBody"><b>' + (t[0] === "borta" ? "Om " + esc(pet.name) + " försvinner" : t[1]) + "</b><small>" + ["Till den som passar " + esc(pet.name), "Kurva och dagsmängd", "Skriv upp, visa veterinären", "Klor, mått, vaccin och mer", "Efterlysning och vad du gör"][i] + "</small></button>"; }).join("") + "</div>" +
      '<div id="omBody" role="tabpanel" aria-labelledby="omt-' + om.tab + '">' + body(pet) + '</div>' + (T.resaKort ? T.resaKort() : "") + '<div class="block tight"></div></div>';
  };
  ACT.omTab = function (el) { om.tab = el.dataset.t; $$(".om-tab").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.t === om.tab); }); var b = $("#omBody"); if (b) { b.setAttribute("aria-labelledby", "omt-" + om.tab); put(b); } var k = nyck(om.tab); T.view().arg = ADRT[om.tab] || null; window.TUFSA_ADR.set(k, true); window.TUFSA_ADR.head(k, T.D); };
  function nyck(t) { return "omsorg" + (ADRT[t] ? "/" + ADRT[t] : ""); }
  ACT.omGo = function (el) { T.go(nyck(el.dataset.t || "vakt")); };

  /* används av halsa.js */
  T.om = { visaText: visaText, care: care, face: face, save: saveFile, persist: persist, paint: paint, today: today, iso: iso, parse: parse };

  /* Små ingångar på andra sidor */
  T.omsorgPanel = function (pet) {
    var a = active(pet), n = a[0];
    return '<div class="panel stack om-mini"><span class="eyebrow">Omsorg</span><h3>' + (n ? esc(n.d.h).replace(/-/g, "-\u2060") + " " + when(n, pet) : "Påminnelser för " + esc(pet.name)) + '</h3><p class="note">' + (n ? (a.length > 1 ? "Och " + (a.length - 1) + " påminnelse" + (a.length > 2 ? "r" : "") + " till. " : "") + "Lägg dem i din egen kalender med ett klick." : "Klor, mått, vaccin och ID-registret. Lägg dem i din egen kalender.") + '</p><div class="acts"><a class="btn sm ghost" href="#omsorg/vikt">Vikt och mat</a><a class="btn sm ghost" href="#omsorg/dagbok">Hälsodagbok</a><a class="btn sm ghost" href="#omsorg/paminnelser">Påminnelser</a><a class="btn sm ghost" href="#omsorg">Vaktkortet</a><a class="btn sm ghost" href="#omsorg/borta">Om ' + esc(pet.name) + " försvinner</a></div></div>";
  };
  T.omsorgNext = function (pet, noBday) { var n = active(pet).filter(function (x) { return !(noBday && x.d.bday); })[0]; return n ? { h: n.d.h, when: when(n, pet) } : null; };
})();
