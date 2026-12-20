/* Hotel & restoran Mirni Kutak – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.MK_OK = true;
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

  /* duljina rijeke za crtanje linije */
  $$(".river path").forEach(function (p) {
    try { p.parentNode.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {}
  });

  /* otkrivanje pri skrolanju (naslov u heroju ide CSS animacijom) */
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
    var to = parseFloat(el.getAttribute("data-count")), from = parseFloat(el.getAttribute("data-from") || "0"), t0 = null, dur = 1500;
    if (reduce) { el.textContent = String(to); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, traka napretka, paralaksa, pečat se okreće sa skrolom */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), rot = $(".badge .rot"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) {
        var r = par.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.1 - 30) + "px,0)";
      }
      if (rot) rot.setAttribute("transform", "rotate(" + (y * 0.2) + " 70 70)");
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn, .center .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* jelovnik: aktivna skupina u traci */
  var catLinks = $$(".cat-nav a");
  if (catLinks.length && "IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        catLinks.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("act", on);
          if (on && a.parentNode.scrollTo) a.parentNode.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".cat").forEach(function (c) { nio.observe(c); });
  }

  /* obrazac za upit: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["type", "Upit za"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["date", "Datum"], ["guests", "Broj osoba"], ["nights", "Broj noćenja"], ["message", "Poruka"]].forEach(function (k) {
        var v = f.get(k[0]);
        if (v && v !== "0") body.push(k[1] + ": " + v);
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + f.get("type") + " – " + f.get("date") + ", " + f.get("guests") + " os.") + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
