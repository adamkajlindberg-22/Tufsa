/* Tufsa: ritat och färgat. Bilderna i Journalen, årshjulet i säsongskalendern, husdjurets egen färg
   och korten som bryter av i butikens rutnät. */
(function () {
  "use strict";
  var T = window.T, A = T.A, D = T.D, V = T.V, ACT = T.ACT, esc = T.esc, PINE = "var(--pine)", INK = "var(--ink)", SUN = "var(--sun)", VIT = "var(--panel)", ROD = "var(--berry)";

  /* ---------- bilderna i Journalen: 320 x 200, marken ligger på y = 178 ---------- */
  function djur(p, x, y, s, spegel) { return '<g transform="translate(' + x + " " + y + ") scale(" + (spegel ? -s : s) + " " + s + ')">' + A.pet(p, { inner: 1, noShadow: 1 }) + "</g>"; }
  function sak(k, c, x, y, s) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + A.obj(k, c, {}) + "</g>"; }
  function skugga(x, w) { return '<ellipse cx="' + x + '" cy="180" rx="' + w + '" ry="6" fill="' + INK + '" opacity=".13"/>'; }
  function flinga(x, y, r) { var s = ""; for (var i = 0; i < 3; i++) s += '<path d="M' + (x - r) + " " + y + "H" + (x + r) + '" transform="rotate(' + i * 60 + " " + x + " " + y + ')"/>'; return s; }
  function small(x, y, r, c) { var s = ""; for (var i = 0; i < 10; i++) { var a = Math.PI * i / 5; s += '<path d="M' + (x + Math.cos(a) * r * .38).toFixed(1) + " " + (y + Math.sin(a) * r * .38).toFixed(1) + "L" + (x + Math.cos(a) * r).toFixed(1) + " " + (y + Math.sin(a) * r).toFixed(1) + '"/>'; } return '<g stroke="' + c + '" stroke-width="3.2" stroke-linecap="round">' + s + "</g>"; }
  var SOL = '<circle cx="160" cy="104" r="84" fill="' + SUN + '"/>';
  var R = {
    mata: function () { return SOL + skugga(160, 92) + djur({ species: "hund", breed: "labrador" }, 52, 10, .6) + '<path d="M196 86c12 14 12 46-2 62" fill="none" stroke="' + VIT + '" stroke-width="11"/><path d="M196 86c12 14 12 46-2 62" fill="none" stroke="' + ROD + '" stroke-width="11" stroke-dasharray="2 7"/><g transform="translate(270 150)"><circle r="24" fill="' + ROD + '"/><circle r="9" fill="' + VIT + '"/><path d="M0 24H-54" stroke="' + VIT + '" stroke-width="12"/><path d="M-2 24H-54" stroke="' + INK + '" stroke-width="7" stroke-dasharray="1.6 6.4"/></g>'; },
    valp: function () { return SOL + skugga(150, 104) + '<path d="M54 146c0-22 20-30 96-30s96 8 96 30-18 34-96 34-96-12-96-34z" fill="' + VIT + '"/><ellipse cx="150" cy="138" rx="78" ry="17" fill="var(--soft)"/>' + djur({ species: "hund", breed: "golden" }, 82, 26, .4) + '<path d="M58 152c12 18 42 25 92 25s80-7 92-25c0 20-22 28-92 28s-92-8-92-28z" fill="' + VIT + '"/><circle cx="272" cy="165" r="15" fill="' + ROD + '"/><path d="M259 160q13 9 26 0" fill="none" stroke="' + VIT + '" stroke-width="3"/>'; },
    kattunge: function () { return SOL + skugga(160, 88) + djur({ species: "katt", breed: "huskatt" }, 54, 0, .5) + '<path d="M92 112h140v66H92z" fill="#C99A64"/><path d="M92 112l-24 20 12 8 12-9zM232 112l24 20-12 8-12-9z" fill="#B5854F"/><path d="M92 112h140v9H92z" fill="#B5854F"/><g transform="translate(144 128) scale(.72)" fill="' + PINE + '">' + T.PAW + "</g>"; },
    idmark: function () { return SOL + '<path d="M118 32c14 22 70 22 84 0" fill="none" stroke="#7A4B2A" stroke-width="13" stroke-linecap="round"/><circle cx="160" cy="58" r="10" fill="none" stroke="#9AA39D" stroke-width="5"/><circle cx="160" cy="118" r="52" fill="#E9ECE8"/><circle cx="160" cy="118" r="44" fill="none" stroke="#BFC7C1" stroke-width="3"/><g transform="translate(130 80) scale(1.26)" fill="' + PINE + '">' + T.PAW + '</g><text x="160" y="158" text-anchor="middle" font-size="13" font-weight="600" fill="' + INK + '" font-family="var(--body)">752 0987</text><g fill="none" stroke="' + PINE + '" stroke-width="6" stroke-linecap="round"><path d="M232 92q18 26 0 52M250 78q28 40 0 80M88 92q-18 26 0 52M70 78q-28 40 0 80"/></g>'; },
    foder: function () { var k = ""; [[118, 104], [136, 96], [154, 100], [172, 94], [190, 102], [204, 106], [128, 88], [148, 84], [166, 82], [184, 88], [156, 72]].forEach(function (q, i) { k += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="11" ry="8.5" fill="' + (i % 3 ? "#8A5A33" : "#A97342") + '"/>'; }); return SOL + skugga(160, 92) + '<rect x="70" y="150" width="180" height="28" rx="9" fill="' + PINE + '"/><rect x="126" y="156" width="68" height="16" rx="5" fill="' + VIT + '"/><text x="160" y="168.5" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + INK + '" font-family="var(--body)">210 g</text>' + k + '<path d="M94 106h132l-14 42H108z" fill="' + VIT + '"/><path d="M94 106h132l-3 9H97z" fill="var(--soft)"/>'; },
    klostrad: function () { return SOL + skugga(160, 100) + sak("klostrad", "#BFA98A", 32, 2, .63) + djur({ species: "katt", breed: "huskatt" }, 180, 58, .43); },
    klor: function () { var t = ""; [[92, 84, -24], [126, 58, -8], [168, 54, 8], [204, 76, 24]].forEach(function (q) { t += '<g transform="translate(' + q[0] + " " + q[1] + ") rotate(" + q[2] + ')"><path d="M-8-14Q-6-40 4-46 11-34 9-14z" fill="' + VIT + '" stroke="#CFC4AE" stroke-width="1.6"/><ellipse rx="18" ry="24" fill="#C98A55"/><ellipse cy="3" rx="9" ry="13" fill="#5B3A29"/></g>'; }); return SOL + skugga(146, 74) + '<path d="M148 92c30 0 52 26 58 50 5 22-12 36-32 34-12-1-16-5-26-5s-14 4-26 5c-20 2-37-12-32-34 6-24 28-50 58-50z" fill="#C98A55"/><path d="M148 114c18 0 30 14 33 27 3 13-7 20-18 18-6-1-9-3-15-3s-9 2-15 3c-11 2-21-5-18-18 3-13 15-27 33-27z" fill="#5B3A29"/>' + t + '<g transform="translate(252 96) rotate(24)"><path d="M0-40c16 2 24 16 18 32L5 2z" fill="#B9C2BC"/><path d="M0-40c-16 2-24 16-18 32L-5 2z" fill="#DDE3DE"/><path d="M-5 4l-13 58M5 4l13 58" stroke="' + ROD + '" stroke-width="13" stroke-linecap="round"/><circle r="6" fill="' + INK + '"/></g>'; },
    fasting: function () { return SOL + skugga(140, 92) + djur({ species: "hund", breed: "beagle" }, 62, 10, .6) + '<path d="M74 122l-32 38" stroke="' + PINE + '" stroke-width="14" stroke-linecap="round"/><circle cx="100" cy="94" r="38" fill="' + VIT + '" stroke="' + PINE + '" stroke-width="10"/><g transform="translate(100 96)"><g stroke="' + INK + '" stroke-width="3" stroke-linecap="round"><path d="M-9-5l-11-7M-10 3h-13M-8 10l-10 8M9-5l11-7M10 3h13M8 10l10 8"/></g><ellipse cy="4" rx="12" ry="15" fill="#6B3A2A"/><circle cy="-11" r="6" fill="' + INK + '"/></g>'; },
    varme: function () { var s = ""; for (var i = 0; i < 12; i++) s += '<path d="M236 12v-14" transform="rotate(' + i * 30 + ' 236 56)"/>'; return '<circle cx="236" cy="56" r="33" fill="' + SUN + '"/><g stroke="' + SUN + '" stroke-width="7" stroke-linecap="round">' + s + '</g><path d="M0 178h320v22H0z" fill="' + PINE + '" opacity=".1"/>' + skugga(128, 90) + djur({ species: "hund", breed: "mops" }, 22, 10, .6) + '<path d="M214 150h72l-8 28h-56z" fill="' + VIT + '"/><ellipse cx="250" cy="150" rx="36" ry="7" fill="#7FB6D9"/><path d="M250 112q12 17 0 24-12-7 0-24z" fill="#7FB6D9"/>'; },
    resa: function () { return SOL + skugga(160, 124) + '<rect x="96" y="92" width="46" height="50" rx="12" fill="' + PINE + '"/>' + djur({ species: "hund", breed: "labrador", wear: { kind: "bandana", color: "#1F5C4A" } }, 46, 6, .5) + '<path d="M204 116l22-44" stroke="' + PINE + '" stroke-width="7" stroke-linecap="round"/><path d="M36 150v-18q2-18 22-20l62-2h92l50 6q28 6 28 24v10q0 10-10 10H46q-10 0-10-10z" fill="' + ROD + '"/><path d="M128 112v46" stroke="' + INK + '" stroke-opacity=".22" stroke-width="2.5"/><path d="M138 126h16" stroke="' + VIT + '" stroke-width="5" stroke-linecap="round"/><circle cx="86" cy="160" r="22" fill="' + INK + '"/><circle cx="86" cy="160" r="9" fill="' + VIT + '"/><circle cx="238" cy="160" r="22" fill="' + INK + '"/><circle cx="238" cy="160" r="9" fill="' + VIT + '"/><circle cx="280" cy="132" r="7" fill="' + SUN + '"/>'; },
    vinter: function () { return SOL + '<path d="M0 172q60-14 120-4t120-2 80 2v32H0z" fill="' + VIT + '"/>' + djur({ species: "hund", breed: "tax", wear: { kind: "tacke", color: "#B4372B" } }, 40, 12, .6) + '<g stroke="' + VIT + '" stroke-width="3.4" stroke-linecap="round">' + flinga(52, 48, 13) + flinga(268, 40, 16) + flinga(286, 108, 9) + flinga(32, 108, 9) + flinga(214, 20, 9) + "</g>"; },
    /* korten i butiken */
    prova: function () { var h = { species: "hund", breed: "labrador" }, u = '<clipPath id="ritaV"><path d="M0-40h158v260H0z"/></clipPath><clipPath id="ritaH"><path d="M162-40h170v260H162z"/></clipPath>'; return "<defs>" + u + "</defs>" + '<circle cx="160" cy="104" r="84" fill="' + VIT + '" opacity=".6"/>' + skugga(160, 92) + '<g clip-path="url(#ritaV)">' + djur(h, 42, 2, .63) + '</g><g clip-path="url(#ritaH)">' + djur({ species: "hund", breed: "labrador", wear: { kind: "sele", color: "#B4372B" } }, 42, 2, .63) + '</g><path d="M160 8v176" stroke="' + VIT + '" stroke-width="4"/><circle cx="160" cy="96" r="17" fill="' + VIT + '"/><path d="M155 89l-7 7 7 7M165 89l7 7-7 7" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; },
    band: function () { return SOL + skugga(150, 84) + djur({ species: "katt", breed: "sibirisk" }, 28, 0, .63) + '<path d="M136 97q32 17 62 1" fill="none" stroke="' + VIT + '" stroke-width="12"/><path d="M136 97q32 17 62 1" fill="none" stroke="' + ROD + '" stroke-width="12" stroke-dasharray="2 7"/><g transform="translate(262 148)"><circle r="28" fill="' + ROD + '"/><circle r="11" fill="' + VIT + '"/><path d="M0 28H-62" stroke="' + VIT + '" stroke-width="12"/><path d="M-2 28H-62" stroke="' + INK + '" stroke-width="7" stroke-dasharray="1.6 6.4"/></g>'; },
    kort: function () { function k(x, v, f, i) { return '<g transform="translate(' + x + " 104) rotate(" + v + ')"><rect x="-37" y="-52" width="74" height="104" rx="13" fill="' + f + '"/><rect x="-31" y="-46" width="62" height="92" rx="9" fill="none" stroke="' + VIT + '" stroke-opacity=".5" stroke-width="1.6"/><g transform="translate(-24 -24)" fill="' + i + '">' + T.PAW + "</g></g>"; } return SOL + skugga(160, 96) + k(98, -17, ROD, VIT) + k(222, 17, "var(--pine-2)", SUN) + k(160, 0, PINE, SUN) + '<circle cx="276" cy="164" r="14" fill="' + ROD + '"/><path d="M264 160q12 8 24 0" fill="none" stroke="' + VIT + '" stroke-width="3"/>'; },
    nyar: function () { return '<rect x="86" y="14" width="188" height="122" rx="14" fill="' + PINE + '"/>' + small(142, 58, 27, SUN) + small(214, 48, 21, "#F59AA8") + small(196, 96, 15, "#8FC9E8") + '<path d="M180 14v122" stroke="' + VIT + '" stroke-width="7"/><rect x="86" y="14" width="188" height="122" rx="14" fill="none" stroke="' + VIT + '" stroke-width="9"/><path d="M60 8h38q6 70-14 138H58zM300 8h-38q-6 70 14 138h26z" fill="' + ROD + '"/>' + skugga(160, 112) + '<path d="M66 156c0-16 20-22 94-22s94 6 94 22-18 24-94 24-94-8-94-24z" fill="' + SUN + '"/>' + djur({ species: "katt", breed: "svart" }, 58, 32, .45) + '<path d="M68 160c12 13 44 18 92 18s80-5 92-18c0 15-22 20-92 20s-92-5-92-20z" fill="' + SUN + '"/>'; }
  };
  T.rita = function (id) { return R[id] ? '<svg viewBox="0 0 320 200" aria-hidden="true">' + R[id]() + "</svg>" : ""; };

  /* ---------- årshjulet: samma månader som knapparna, för den som pekar ---------- */
  var ARS = ["#CFE3EE", "#CFE3EE", "#DDE9D6", "#C6DDBB", "#C6DDBB", "#F9D47B", "#F7BE38", "#F7BE38", "#F0C9A8", "#E9B08E", "#D9C3B0", "#CFE3EE"], nu = 0;
  function tart(i, a, b) { var p = function (r, v) { v = (v - 90) * Math.PI / 180; return (160 + r * Math.cos(v)).toFixed(2) + " " + (160 + r * Math.sin(v)).toFixed(2); }, u = i * 30 - 14.2, w = i * 30 + 14.2; return "M" + p(b, u) + "A" + b + " " + b + " 0 0 1 " + p(b, w) + "L" + p(a, w) + "A" + a + " " + a + " 0 0 0 " + p(a, u) + "Z"; }
  T.arshjul = function (m) {
    var now = new Date().getMonth(), fr = nu; nu = -m * 30; while (nu - fr > 180) nu -= 360; while (nu - fr < -180) nu += 360;
    return '<div class="ars" aria-hidden="true"><svg viewBox="0 0 320 320"><g class="ars-g" style="--fr:' + fr + "deg;--to:" + nu + 'deg">' + D.MONTHS.map(function (n, i) {
      return '<g data-act="month" data-v="' + i + '" class="' + (i === m ? "on" : "") + '"><path d="' + tart(i, 92, i === m ? 158 : 148) + '" style="fill:' + ARS[i] + '"/><text x="160" y="42" transform="rotate(' + i * 30 + ' 160 160)">' + n.slice(0, 3) + "</text>" + (i === now ? '<circle cx="160" cy="58" r="4" transform="rotate(' + i * 30 + ' 160 160)"/>' : "") + "</g>";
    }).join("") + '</g></svg><b>' + D.MONTHS[m] + "</b></div>";
  };

  /* ---------- husdjurets egen färg ---------- */
  T.fargval = function (p) {
    var v = p.farg || "sol";
    return '<section class="panel fg" aria-labelledby="fgH"><div><h3 id="fgH">' + esc(T.gen(p.name)) + ' färg</h3><p class="note">Knappar, solar och konfetti följer med i hela butiken' + (p.ex ? ", tills sidan laddas om." : ".") + '</p></div><div class="fg-r" role="radiogroup" aria-label="Välj färg till ' + esc(p.name) + '">' + T.FARG.map(function (f) {
      return '<button type="button" role="radio" data-act="farg" data-v="' + f[0] + '" aria-checked="' + (v === f[0]) + '" tabindex="' + (v === f[0] ? 0 : -1) + '" style="--f:' + f[2] + '" aria-label="' + f[1] + '" title="' + f[1] + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + T.PAW + "</svg></button>";
    }).join("") + "</div></section>";
  };
  ACT.farg = function (el) {
    var p = T.cur(), v = el.dataset.v, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ((p.farg || "sol") === v) return;
    function byt() {
      p.farg = v; if (!p.ex) T.save(); T.chrome();
      T.$$(".fg [role=radio]").forEach(function (b) { var on = b.dataset.v === v; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
    }
    /* den nya färgen breder ut sig från tassen kunden tryckte på */
    if (calm || !document.startViewTransition) byt();
    else {
      root.style.setProperty("--fx", x + "px"); root.style.setProperty("--fy", y + "px"); root.classList.add("fargbyte");
      try { var t = document.startViewTransition(byt); t.ready.catch(function () { }); t.finished.catch(function () { }).then(function () { root.classList.remove("fargbyte"); }); } catch (e) { root.classList.remove("fargbyte"); byt(); }
    }
    if (T.burst) T.burst(x, y);
  };
  document.addEventListener("keydown", function (e) {
    var b = e.target, d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d || !b.matches || !b.matches(".fg [role=radio]")) return;
    e.preventDefault(); var l = [].slice.call(b.parentNode.children), n = l[(l.indexOf(b) + d + l.length) % l.length]; n.focus(); n.click();
  });

  /* ---------- kort som bryter av i butikens rutnät ---------- */
  T.butikKort = function (n) {
    var c = T.cur(), nm = esc(c.name), l = [
      ["provrummet", "t0", "Prova på " + (T.isEx() ? "ditt husdjur" : nm), "Se plagget på ett foto innan du köper.", "Öppna Provrummet", T.rita("prova")],
      ["storleksguiden", "t1", "Osäker på storleken?", "Tre mått, så är resten förvalt.", "Öppna Storleksguiden", T.rita("band")],
      ["lek", "t2", "Paus i handlandet?", "Dra ett kort och lek med " + nm + " en stund.", "Öppna Leklådan", T.rita("kort")]
    ][n];
    return l ? '<a class="bk ' + l[1] + '" href="#' + l[0] + '"><span class="bk-i">' + l[5] + '</span><span class="bk-t"><b>' + l[2] + "</b><span>" + l[3] + '</span><span class="go">' + l[4] + "</span></span></a>" : "";
  };
})();
