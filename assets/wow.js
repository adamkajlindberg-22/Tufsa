/* Tufsa: lekfulla detaljer. Kategoriraden som glider med skrollningen, dra-för-att-bläddra,
   ljuskägla under pekaren, tassmoln när man sparar något och en studsande varukorg. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;
  var PAW = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="9" cy="17" rx="3.6" ry="4.8" transform="rotate(-24 9 17)"/><ellipse cx="16" cy="9" rx="3.8" ry="5.2" transform="rotate(-8 16 9)"/><ellipse cx="25" cy="9" rx="3.8" ry="5.2" transform="rotate(8 25 9)"/><ellipse cx="32" cy="17" rx="3.6" ry="4.8" transform="rotate(24 32 17)"/><path d="M20.5 18c-6 0-10.5 6.6-10.5 10.8 0 3.6 3.2 5.2 6.2 4.4 1.8-.5 2.9-1.2 4.3-1.2s2.5.7 4.3 1.2c3 .8 6.2-.8 6.2-4.4C31 24.6 26.5 18 20.5 18z"/></svg>';

  /* Kategoriraden: glider åt varsitt håll när man skrollar, och lite av sig själv. */
  var t0 = performance.now(), raf = 0;
  function kin() {
    raf = 0;
    var rows = document.querySelectorAll(".kin");
    if (!rows.length || reduce) return;
    var now = performance.now(), live = false;
    rows.forEach(function (row) {
      var r = row.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      live = true;
      var inner = row.firstElementChild, one = inner.scrollWidth / 3;
      if (!one) return;
      var dir = +row.dataset.dir || 1;
      var travel = (innerHeight - r.top) * 0.45 + (now - t0) * 0.018;
      var x = ((travel * dir) % one + one) % one;
      inner.style.transform = "translate3d(" + (-one + x).toFixed(1) + "px,0,0)";
    });
    if (live) raf = requestAnimationFrame(kin);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(kin); }
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
  addEventListener("hashchange", function () { setTimeout(wake, 200); });
  setTimeout(wake, 400);
  setInterval(wake, 1500);

  /* Dra för att bläddra i hyllan (mus). Ett riktigt drag stoppar klicket. */
  var drag = null;
  document.addEventListener("pointerdown", function (e) {
    var el = e.target.closest("[data-drag]");
    if (!el || e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return;
    drag = { el: el, x: e.clientX, left: el.scrollLeft, moved: false };
  });
  document.addEventListener("pointermove", function (e) {
    if (drag) {
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) { drag.moved = true; drag.el.classList.add("dragging"); }
      if (drag.moved) drag.el.scrollLeft = drag.left - dx;
    }
    if (!fine) return;
    var s = e.target.closest && e.target.closest(".tool,.pop");
    if (s) { var r = s.getBoundingClientRect(); s.style.setProperty("--mx", (e.clientX - r.left) + "px"); s.style.setProperty("--my", (e.clientY - r.top) + "px"); }
  });
  document.addEventListener("pointerup", function () {
    if (!drag) return;
    var d = drag; drag = null; d.el.classList.remove("dragging");
    if (d.moved) { var stop = function (ev) { ev.preventDefault(); ev.stopPropagation(); }; d.el.addEventListener("click", stop, { capture: true, once: true }); setTimeout(function () { d.el.removeEventListener("click", stop, true); }, 50); }
  });
  document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest("[data-drag]")) e.preventDefault(); });

  /* Tassmoln när något sparas i önskelistan. */
  function burst(x, y) {
    if (reduce) return;
    for (var i = 0; i < 7; i++) {
      var p = document.createElement("i");
      p.className = "pawpop"; p.innerHTML = PAW; p.style.color = ["#B4372B", "var(--sun)", "#1A4A36"][i % 3];
      var a = (-90 + (i - 3) * 26 + (Math.random() * 14 - 7)) * Math.PI / 180, d = 46 + Math.random() * 34;
      p.style.left = x + "px"; p.style.top = y + "px";
      p.style.setProperty("--dx", (Math.cos(a) * d).toFixed(1) + "px");
      p.style.setProperty("--dy", (Math.sin(a) * d).toFixed(1) + "px");
      p.style.setProperty("--r", (Math.random() * 70 - 35).toFixed(0) + "deg");
      p.style.setProperty("--s", (0.55 + Math.random() * 0.5).toFixed(2));
      p.style.animationDelay = (i * 18) + "ms";
      document.body.appendChild(p);
      setTimeout(function (n) { n.remove(); }.bind(null, p), 1100);
    }
  }
  if (window.T) T.burst = burst;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-act="fav"]');
    if (!b) return;
    setTimeout(function () {
      if (b.getAttribute("aria-pressed") !== "true") return;
      var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2);
      b.classList.remove("boing"); void b.offsetWidth; b.classList.add("boing");
    }, 0);
  });

  /* Varukorgen studsar när något läggs i. */
  function watchBadge() {
    var badge = document.getElementById("cartBadge"); if (!badge || badge._w) return; badge._w = 1;
    var last = badge.textContent;
    new MutationObserver(function () {
      var n = badge.textContent; if (n === last) return;
      var up = (+n || 0) > (+last || 0); last = n;
      if (!up || reduce) return;
      var btn = badge.parentElement; btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
    }).observe(badge, { childList: true, characterData: true, subtree: true, attributes: true });
  }
  watchBadge(); setTimeout(watchBadge, 1000);

  /* Den stora ordbilden i sidfoten reser sig när man når botten. */
  var mega = document.querySelector(".foot-mega");
  if (mega && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (en) { mega.classList.toggle("in", en.isIntersecting); }); }, { threshold: 0.25 }).observe(mega);
  } else if (mega) mega.classList.add("in");
})();
