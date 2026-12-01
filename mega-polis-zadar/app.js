/* Mega Polis – zajednička skripta (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* zaglavlje se smanjuje pri skrolanju + paralaksa */
  var hd = $(".hd"), ticking = false, sweep = null;
  var px = $$("[data-parallax]");
  function parallax() {
    if (reduce) return;
    px.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = "translate3d(0," + (-6 + p * -40).toFixed(1) + "px,0)";
    });
  }
  function onScroll() {
    ticking = false;
    if (hd) hd.classList.toggle("small", window.scrollY > 40);
    parallax();
  }
  window.addEventListener("scroll", function () { if (sweep) sweep(); if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    var close = function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { close(); burger.focus(); } });
  }

  /* SVG crte: duljina putanje */
  $$('[data-anim="draw"]').forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* otkrivanje pri skrolanju.
     Riječi naslova (data-anim="word") animira CSS odmah pri učitavanju – ne promatraju se.
     Izrezani elementi (clip) i SVG crte promatraju se preko roditelja (Safari). */
  var anims = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "word"; });
  if (reduce || !("IntersectionObserver" in window)) {
    anims.forEach(function (el) { el.classList.add("in"); });
  } else {
    var groups = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        groups.forEach(function (g) { if (g.t === e.target) g.els.forEach(function (el) { el.classList.add("in"); }); });
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    anims.forEach(function (el) {
      var type = el.getAttribute("data-anim");
      var t = type === "clip" ? el.parentNode : type === "draw" ? (el.ownerSVGElement || el.parentNode) : el, g = null;
      groups.forEach(function (x) { if (x.t === t) g = x; });
      if (g) g.els.push(el); else { groups.push({ t: t, els: [el] }); io.observe(t); }
    });
    /* sigurnosna mreža: pri skrolanju i nakon učitavanja otkrij sve što je već prošlo kroz ekran */
    sweep = function () {
      var h = window.innerHeight;
      groups = groups.filter(function (g) {
        if (g.t.getBoundingClientRect().top < h) { g.els.forEach(function (el) { el.classList.add("in"); }); io.unobserve(g.t); return false; }
        return true;
      });
    };
    setTimeout(sweep, 2500);
  }

  /* FAQ: samo jedno otvoreno pitanje */
  var dets = $$(".faq details");
  dets.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) dets.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* obrazac: pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["usluga", "Usluga"], ["lokacija", "Lokacija"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });

  onScroll();
})();
