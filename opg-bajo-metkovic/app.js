/* OPG Bajo – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.BAJO_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljina rijeke za SVG crtanje */
  $$(".river path").forEach(function (p) { try { p.parentNode.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* otkrivanje pri skrolanju (riječi u heroju, fade-up, clip-path, crtanje linije) */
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

  /* zaglavlje, traka napretka, paralaksa, sunce, vodoravna galerija */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), suns = $$("[data-sun]");
  var pin = $("[data-hgal]"), track = $("[data-track]"), ticking = false;
  var wide = function () { return window.innerWidth > 760; };
  function sizePin() {
    if (!pin || !track) return;
    if (!wide() || reduce) { pin.style.removeProperty("--hh"); track.style.transform = ""; return; }
    var extra = track.scrollWidth - window.innerWidth;
    pin.style.setProperty("--hh", (window.innerHeight + Math.max(0, extra)) + "px");
  }
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 30);
    /* rezerva uz IntersectionObserver: sve što je ušlo u ekran dobiva .in */
    for (var i = 0; i < items.length; i++) { var it = items[i]; if (!it.classList.contains("in") && it.getBoundingClientRect().top < innerHeight * 0.95) it.classList.add("in"); }
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) { var r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "scale(1.12) translate3d(0," + (r.top * 0.06) + "px,0)"; }
      suns.forEach(function (s) { s.style.transform = "translate3d(0," + (y * 0.12) + "px,0) rotate(" + (y * 0.02) + "deg)"; });
      if (pin && track && wide()) {
        var pr = pin.getBoundingClientRect(), dist = pin.offsetHeight - innerHeight;
        var p = dist > 0 ? Math.min(1, Math.max(0, -pr.top / dist)) : 0;
        track.style.transform = "translate3d(" + (-p * Math.max(0, track.scrollWidth - innerWidth)) + "px,0,0)";
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", function () { sizePin(); onScroll(); });
  window.addEventListener("load", function () { sizePin(); onScroll(); });
  sizePin(); onScroll();

  /* magnetni gumbi i nagib kartica (samo miš) */
  if (!reduce && fine) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.18) + "px"); b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.3) + "px"); });
      b.addEventListener("mouseleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, yy = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(800px) rotateX(" + (-yy * 7) + "deg) rotateY(" + (x * 9) + "deg) translateY(-4px)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* obrazac za upit: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["program", "Program"], ["date", "Željeni datum"], ["guests", "Broj osoba"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + f.get("program") + (f.get("date") ? ", " + f.get("date") : "") + ", " + (f.get("guests") || "?") + " os.") + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s opg-bajo.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
