/* Diving Center Poreč – demo skripta */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* brojači */
  var fmt = function (n) { return n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") : String(n); };
  var count = function (el) {
    var end = +el.getAttribute("data-count"), from = end > 1900 && end < 2100 ? end - 40 : 0, t0 = null, dur = 1700;
    if (reduce) { el.textContent = fmt(end); return; }
    var step = function (t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(Math.round(from + (end - from) * e)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = fmt(end); }, dur + 300);
  };
  $$("[data-count]").forEach(function (el) { el.textContent = fmt(+el.getAttribute("data-count")); });

  /* otkrivanje pri skrolanju */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(count);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    $$("[data-anim]").forEach(function (el) { io.observe(el); });
  } else {
    $$("[data-anim]").forEach(function (el) { el.classList.add("in"); });
  }

  /* kinetička riječ */
  $$("[data-rotate]").forEach(function (el) {
    var words = el.getAttribute("data-rotate").split("|"), i = 0;
    if (reduce || words.length < 2) return;
    setInterval(function () {
      el.classList.add("out");
      setTimeout(function () {
        i = (i + 1) % words.length; el.textContent = words[i];
        el.classList.remove("out"); el.classList.add("pre");
        void el.offsetWidth; el.classList.remove("pre");
      }, 420);
    }, 2800);
  });

  /* vodoravna galerija */
  var hx = $(".hx"), track = hx && $(".hx-track", hx), bar = hx && $("[data-hx-bar]", hx), dist = 0;
  var wide = window.matchMedia("(min-width: 901px)");
  function setupHx() {
    if (!hx) return;
    var pin = wide.matches && !reduce;
    hx.classList.toggle("pin", pin);
    track.style.transform = "";
    if (pin) {
      dist = Math.max(0, track.scrollWidth - window.innerWidth);
      hx.style.setProperty("--hx-h", (window.innerHeight + dist) + "px");
    } else { hx.style.removeProperty("--hx-h"); dist = 0; }
  }
  if (track) {
    track.addEventListener("scroll", function () {
      if (hx.classList.contains("pin")) return;
      var m = track.scrollWidth - track.clientWidth; bar.style.setProperty("--p", m > 0 ? track.scrollLeft / m : 0);
    }, { passive: true });
  }

  /* crtanje linija (stroke-dashoffset) */
  var draws = $$("[data-draw]");
  draws.forEach(function (p) { p.style.strokeDasharray = "1"; p.style.strokeDashoffset = reduce ? "0" : "1"; });

  /* sve što ovisi o skrolu – jedan rAF */
  var nav = $(".nav"), par = $("[data-parallax]"), spin = $$("[data-spin]"), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (reduce) return;
    if (par && y < vh * 1.3) par.style.transform = "translate3d(0," + (y * 0.22) + "px,0)";
    spin.forEach(function (s) { s.style.transform = "rotate(" + (y * 0.08) + "deg)"; });
    if (hx && hx.classList.contains("pin") && dist) {
      var top = hx.getBoundingClientRect().top, q = Math.min(Math.max(-top / dist, 0), 1);
      track.style.transform = "translate3d(" + (-q * dist) + "px,0,0)";
      bar.style.setProperty("--p", q);
    }
    draws.forEach(function (p) {
      var box = (p.closest("[data-draw-box]") || p.parentNode.parentNode).getBoundingClientRect();
      var q = Math.min(Math.max((vh * 0.75 - box.top) / Math.max(box.height, 1), 0), 1);
      p.style.strokeDashoffset = String(1 - q);
    });
    var gauge = $("[data-gauge-val]");
    if (gauge) {
      var lad = $(".ladder").getBoundingClientRect(), g = Math.min(Math.max((vh * 0.5 - lad.top) / lad.height, 0), 1);
      gauge.textContent = Math.round(g * 30) + " m";
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setupHx(); onScroll(); });
  window.addEventListener("load", function () { setupHx(); onScroll(); });
  setupHx(); frame();

  /* mikrointerakcije: magnetni gumbi i nagib kartica */
  if (fine && !reduce) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 7) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["usluga", "Zanima me"], ["datum", "Datum"], ["osobe", "Broj osoba"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "ronjenje") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Diving Center Poreč");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
