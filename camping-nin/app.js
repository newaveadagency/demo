/* Camping Nin – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.NIN_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* duljine SVG linija šatora (crtanje stroke-dashoffset) */
  $$(".tent .draw").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* otkrivanje pri skrolanju (fade-up i lučno clip-path otkrivanje); naslov ide CSS animacijom */
  var items = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    });
  }

  /* brojači */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if (!reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    cs.forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje + paralaksa fotografije u luku */
  var hd = $(".hd"), par = $("[data-par]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle("small", y > 30);
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + Math.max(-40, Math.min(40, -r.top * 0.12)) + "px,0)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* harmonika: otvoren samo jedan odgovor */
  $$(".acc details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) $$(".acc details").forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* datum odlaska ne može biti prije dolaska */
  var dIn = $('input[name="dolazak"]'), dOut = $('input[name="odlazak"]');
  if (dIn && dOut) {
    var today = new Date().toISOString().slice(0, 10);
    dIn.min = today; dOut.min = today;
    dIn.addEventListener("change", function () { dOut.min = dIn.value || today; if (dOut.value && dOut.value <= dIn.value) dOut.value = ""; });
  }

  /* obrazac za upit otvara pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["smjestaj", "Smještaj"], ["dolazak", "Dolazak"], ["odlazak", "Odlazak"], ["odrasli", "Odrasli"], ["djeca", "Djeca"], ["ime", "Ime i prezime"], ["email", "E-mail"], ["telefon", "Telefon"], ["poruka", "Poruka"]].forEach(function (k) {
        var v = f.get(k[0]); if (v) body.push(k[1] + ": " + v);
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("smjestaj") || "boravak") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s campingnin.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
