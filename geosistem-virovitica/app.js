/* GeoSistem d.o.o. – skripta stranice (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var nav = $(".nav"), burger = $(".burger"), menu = $(".menu");
  function navH() { if (nav) document.documentElement.style.setProperty("--navh", nav.offsetHeight + "px"); }
  navH(); window.addEventListener("resize", navH);
  if (burger && menu) {
    burger.addEventListener("click", function () {
      navH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje + paralaksa hero fotografije */
  var px = $("[data-parallax]"), ticking = false;
  function frame() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle("small", y > 40);
    if (px && !reduce && y < 1400) px.style.transform = "translate3d(0," + (y * 0.08).toFixed(1) + "px,0)";
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  /* mreža se iscrtava pri učitavanju */
  var grid = $(".gridlines");
  if (grid) requestAnimationFrame(function () { grid.classList.add("in"); });

  /* ciljnik (križ niti) prati pokazivač preko hero fotografije */
  var fig = $(".hero-fig"), ret = $(".reticle");
  if (fig && ret && !reduce && window.matchMedia("(pointer:fine)").matches) {
    fig.addEventListener("mousemove", function (e) {
      var r = fig.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      ret.style.transform = "translate(" + x.toFixed(0) + "px," + y.toFixed(0) + "px)";
    });
    fig.addEventListener("mouseleave", function () { ret.style.transform = ""; });
  }

  /* duljine SVG linija za crtanje parcele */
  $$(".plot-svg .draw").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + "px"); } catch (e) { p.style.setProperty("--len", "1600px"); }
  });
  $$(".plot-svg .pt").forEach(function (g, i) { g.style.transitionDelay = (0.25 * i + 0.4) + "s"; });

  /* brojači */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10); if (isNaN(end)) return;
    if (reduce) { el.textContent = end; return; }
    var t0 = Date.now(), dur = 1300;
    el.textContent = "0";
    (function step() {
      var k = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e);
      if (k < 1) setTimeout(step, 30);
    })();
  }

  /* otkrivanje pri skrolanju; elementi s maskom promatraju se preko roditelja */
  var targets = $$("[data-anim], [data-count]");
  function reveal(el) {
    var d = parseInt(el.getAttribute("data-delay") || "0", 10);
    setTimeout(function () {
      el.classList.add("in");
      if (el.hasAttribute("data-count")) count(el);
    }, d);
  }
  if (!("IntersectionObserver" in window) || reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var map = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        (map.get(e.target) || []).forEach(reveal);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    targets.forEach(function (el) {
      var w = el.getAttribute("data-anim") === "rise" ? el.parentElement : el;
      if (!map.has(w)) { map.set(w, []); io.observe(w); }
      map.get(w).push(el);
    });
  }

  /* obrasci → pripremljena e-pošta */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["usluga", "Usluga"], ["cestica", "K.o. i čestica"], ["poruka", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Upit: " + (f.get("usluga") || "geodetske usluge") + " – " + (f.get("ime") || "");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice geosistem.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });

  /* godina u podnožju */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
