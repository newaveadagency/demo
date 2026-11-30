/* Beauty centar Queen · demo · bez vanjskih skripti */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* 1. zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* izbornik na mobitelu */
  var burger = $(".burger");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var o = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 2. otkrivanje pri skrolanju (fade-up, maska redaka, clip-path, crtanje krune) */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? $$(":scope > [data-anim]", el.parentElement) : [el];
        var idx = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 0.08, 0.5) + "s";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
    // sigurnost: sve postaje vidljivo i ako se observer ne okine
    setTimeout(function () { items.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); }); }, 1600);
  }

  /* 3. paralaksa hero fotografije (rAF, passive) */
  var px = $("[data-parallax]");
  if (px && !reduce) {
    var ticking = false;
    var upd = function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) px.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0) scale(1.04)";
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* 4. reflektor koji prati kursor na staklenim karticama */
  if (fine && !reduce) {
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--x", (e.clientX - r.left) + "px");
        c.style.setProperty("--y", (e.clientY - r.top) + "px");
      });
    });
    /* 5. magnetni gumbi */
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* 6. otvoreno / zatvoreno prema radnom vremenu (Europe/Zagreb) */
  var H = { 1: [13, 20], 2: [9, 16], 3: [13, 20], 4: [9, 16], 5: [13, 20], 6: [9, 16] };
  try {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var g = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ""; };
    var day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g("weekday")];
    var now = parseInt(g("hour"), 10) % 24 + parseInt(g("minute"), 10) / 60;
    var h = H[day], open = !!h && now >= h[0] && now < h[1];
    $$("[data-open]").forEach(function (el) {
      el.classList.toggle("is-open", open);
      var t = $(".open-txt", el);
      if (t) t.textContent = open ? "Sada otvoreno · do " + h[1] + ":00" : "Trenutno zatvoreno";
    });
    $$("[data-hours] li").forEach(function (li) {
      if ((li.getAttribute("data-d") || "").split(",").indexOf(String(day)) > -1) li.classList.add("today");
    });
  } catch (e) { /* bez oznake */ }

  /* 7. trenutni tretman u traci s karticama */
  var tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        tabs.forEach(function (a) {
          var cur = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("cur", cur);
          if (cur && a.scrollIntoView && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollLeft = a.offsetLeft - 20;
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".tr[id]").forEach(function (s) { so.observe(s); });
  }

  /* 8. obrazac slaže e-poruku (mailto) */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-pošta"], ["service", "Tretman"], ["day", "Željeni dan"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za termin: " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice beautycentarqueen.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
