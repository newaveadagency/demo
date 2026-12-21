/* Restoran Feniks – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.FENIKS_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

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

  /* duljine poteza pera (feniksovo perje) za crtanje */
  $$(".feather path").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* otkrivanje pri skrolanju (redovi u heroju idu CSS animacijom) */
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
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, traka napretka, paralaksa */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), par2 = $("[data-par2]"), ticking = false;
  function shift(img, k, base) {
    var r = img.parentNode.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) img.style.transform = "translate3d(0," + (base - r.top * k) + "px,0) scale(1.08)";
  }
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) shift(par, 0.12, -30);
      if (par2) shift(par2, 0.06, -10);
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* magnetni gumbi i nagib kartica (samo miš) */
  if (!reduce && hover) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* otvoreno / zatvoreno (Europe/Zagreb): svaki dan 7–23 */
  function zagrebMin() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10);
    } catch (e) { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  }
  var m = zagrebMin(), open = m >= 420 && m < 1380;
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", open);
    var s = $("[data-st]", el);
    if (s) s.textContent = open ? "Sada otvoreno · do 23 h" : (m < 420 ? "Otvaramo u 7 h" : "Zatvoreno · otvaramo u 7 h");
  });

  /* jelovnik: označi skupinu koja je na ekranu */
  var cats = $$(".cats a"), groups = $$(".mgroup");
  if (cats.length && groups.length && "IntersectionObserver" in window) {
    var gio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cats.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("act", on);
          if (on && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    groups.forEach(function (g) { gio.observe(g); });
  }

  /* obrazac za upit: slaže e-poruku */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["type", "Upit za"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["date", "Datum"], ["guests", "Broj osoba"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit – " + f.get("type") + ", " + f.get("date") + ", " + f.get("guests") + " os.") + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
