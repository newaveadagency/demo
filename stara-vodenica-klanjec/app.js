/* Stara Vodenica – interakcije i animacije (bez vanjskih skripti) */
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

  /* otkrivanje pri skrolanju (fade, maska, zoom) */
  var items = $$("[data-anim]");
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
    var to = parseFloat(el.getAttribute("data-count")), t0 = null, dur = 1600;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.4 });
    cs.forEach(function (c) { cio.observe(c); });
  }

  /* duljine SVG linija za crtanje (kotač vodenice) */
  $$(".draw path, .draw circle").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* zaglavlje se smanjuje, paralaksa, kotač se okreće sa skrolom */
  var hd = $(".hd"), pars = $$("[data-par]"), wheels = $$(".wheel-rot"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle("small", y > 40);
    if (!reduce) {
      pars.forEach(function (p) {
        var r = p.parentNode.getBoundingClientRect(), k = parseFloat(p.getAttribute("data-par")) || 0.1;
        if (r.bottom > 0 && r.top < innerHeight) p.style.transform = "translate3d(0," + (-r.top * k) + "px,0) scale(1.12)";
      });
      wheels.forEach(function (w) { w.style.transform = "rotate(" + (y * 0.2) + "deg)"; });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* nagib kartica soba (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 5) + "deg) rotateX(" + (-y * 5) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* jelovnik: filtriranje po skupinama */
  var tabs = $$(".tabs button");
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-k");
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$(".menu-grp").forEach(function (g) { g.hidden = !(k === "sve" || g.getAttribute("data-k") === k); });
    });
  });

  /* obrazac za upit: slaže e-mail */
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  $$("form.lead-form").forEach(function (fm) {
    var ds = $$("input[type=date]", fm), today = iso(new Date());
    ds.forEach(function (d) { d.min = today; });
    if (ds.length === 2) ds[0].addEventListener("change", function () { ds[1].min = ds[0].value || today; });
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["from", "Dolazak"], ["to", "Odlazak"], ["room", "Smještaj"], ["adults", "Odrasli"], ["kids", "Djeca"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = "Upit za smještaj" + (f.get("from") ? " – " + f.get("from") + (f.get("to") ? " do " + f.get("to") : "") : "");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano sa staravodenica.hr");
      var ok = $(".ok", fm); if (ok) ok.hidden = false;
    });
  });
})();
