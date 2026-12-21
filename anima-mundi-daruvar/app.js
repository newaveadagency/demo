/* Anima Mundi – holistički centar & ashram, Daruvar */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 1) otkrivanje pri skrolanju (fade-up, clip-path, scale) + kinetički naslov */
  var els = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) els.forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* 2) zaglavlje se smanjuje + 3) paralaksa hero fotografije + 4) vodoravna galerija vezana uz skrol */
  var nav = $(".nav"), par = $(".hero-pic .par"), rail = $("#rail"), hz = rail ? rail.closest(".hz") : null, ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (reduce) return;
    if (par) par.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
    if (rail && hz && window.innerWidth > 680) {
      var r = hz.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      var max = rail.scrollWidth - window.innerWidth + 40;
      rail.style.transform = "translate3d(" + (-p * max).toFixed(1) + "px,0,0)";
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame);
  frame();
  /* na mobitelu galerija se povlači prstom */
  if (rail && window.innerWidth <= 680) { var w = rail.parentNode; w.style.overflowX = "auto"; w.style.scrollSnapType = "x mandatory"; }

  /* 5) brojači */
  var counters = $$("[data-count]");
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end > 100 ? end - 40 : 0, t0 = null, d = 1400;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(start + (end - start) * e); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* 6) SVG crta vremenske crte se iscrtava */
  $$("[data-draw]").forEach(function (p) {
    if (reduce || !("IntersectionObserver" in window)) return;
    p.style.strokeDasharray = "1"; p.style.strokeDashoffset = "1";
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { p.style.transition = "stroke-dashoffset 2.4s cubic-bezier(.3,.7,.2,1)"; p.style.strokeDashoffset = "0"; o.disconnect(); } }); }, { threshold: 0.15 });
    o.observe(p.closest(".tl"));
  });

  if (!reduce && fine) {
    /* 7) magnetni gumbi */
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    /* 8) nagib kartica */
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    /* 9) sjaj koji prati kursor na tamnim dijelovima */
    $$(".glow").forEach(function (g) {
      var host = g.parentNode;
      host.addEventListener("mousemove", function (e) { var r = host.getBoundingClientRect(); g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
  }

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["service", "Zanima me"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("service") || "Anima Mundi") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano sa stranice Anima Mundi");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
