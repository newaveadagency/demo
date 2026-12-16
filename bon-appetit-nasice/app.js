/* Bon Appetit Našice – demo (bez vanjskih skripti) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje + paralaksa/rotacija pizze */
  var nav = $(".nav"), pizza = $(".pizza"), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle("small", y > 40);
    if (pizza && !reduce) pizza.style.transform = "rotate(" + (y * 0.12) + "deg) translateY(" + (y * 0.08) + "px)";
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* otkrivanje pri skrolanju */
  var els = $$("[data-anim]");
  els.forEach(function (el) { var d = el.getAttribute("data-d"); if (d) el.style.transitionDelay = (d * 0.08) + "s"; });
  if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* brojači */
  $$("[data-count]").forEach(function (el) {
    var end = parseFloat(el.getAttribute("data-count")), suf = el.getAttribute("data-suf") || "";
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = end + suf; return; }
    var o = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; o.disconnect();
      var t0 = null, dur = 1400;
      function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    o.observe(el);
  });

  /* nagib kartica */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".card,.plate").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* radno vrijeme: otvoreno / zatvoreno (Europe/Zagreb) */
  var H = { 1: [9, 22], 2: [9, 22], 3: [9, 22], 4: [9, 22], 5: [9, 23], 6: [9, 23], 0: [10, 22] };
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
      return { d: d, h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
    } catch (e) { var n = new Date(); return { d: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var z = zagreb(), t = H[z.d], isOpen = t && z.h >= t[0] && z.h < t[1];
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("open", !!isOpen);
    var later = t && z.h < t[0];
    var txt = isOpen ? "Otvoreno danas do " + t[1] + ":00" : "Trenutno zatvoreno · otvaramo " + (later ? "u " + t[0] : "sutra u " + H[(z.d + 1) % 7][0]) + ":00";
    el.innerHTML = '<i class="dot"></i>' + txt;
  });
  $$(".hours tr[data-day]").forEach(function (tr) { if (+tr.getAttribute("data-day") === z.d) tr.classList.add("today"); });

  /* jelovnik: filtri i pretraga */
  var fBtns = $$(".filters button"), q = $("#trazi"), cats = $$(".cat"), empty = $(".empty");
  function applyMenu() {
    var act = $(".filters button.on"), f = act ? act.getAttribute("data-f") : "sve", s = q ? q.value.trim().toLowerCase() : "", any = false;
    cats.forEach(function (c) {
      var showCat = f === "sve" || c.id === f, n = 0;
      $$(".it", c).forEach(function (it) {
        var ok = showCat && (!s || it.textContent.toLowerCase().indexOf(s) > -1);
        it.classList.toggle("hide", !ok); if (ok) n++;
      });
      c.style.display = n ? "" : "none"; if (n) any = true;
    });
    if (empty) empty.style.display = any ? "none" : "block";
  }
  fBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      fBtns.forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("on"); b.setAttribute("aria-pressed", "true"); applyMenu();
    });
  });
  if (q) q.addEventListener("input", applyMenu);
  if (location.hash && fBtns.length) {
    var hb = $('.filters button[data-f="' + location.hash.slice(1) + '"]');
    if (hb) { hb.click(); }
  }

  /* obrazac -> pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["occasion", "Prigoda"], ["what", "Zanima me"], ["date", "Datum"], ["people", "Broj osoba"], ["message", "Napomena"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za catering – " + (f.get("occasion") || "Bon Appetit") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
