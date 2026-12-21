/* Seoski turizam Viki – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.VIKI_OK = true;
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
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljine linija kotača (crtanje stroke-dashoffset) */
  $$(".wheel .sp").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* otkrivanje pri skrolanju */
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
    setTimeout(function () { el.textContent = to; }, dur + 400);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, paralaksa hero fotografije, kotač se okreće sa skrolom */
  var hd = $(".hd"), par = $("[data-par]"), rot = $(".wheel .rot"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle("small", y > 40);
    if (!reduce) {
      if (par && y < innerHeight * 1.2) par.style.transform = "translate3d(0," + (y * 0.28) + "px,0) scale(1.04)";
      if (rot) rot.style.transform = "rotate(" + (y * 0.2) + "deg)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* reflektor koji prati kursor + sjaj na staklenim karticama */
  if (!reduce && hover) {
    var root = document.documentElement, raf = 0, mx = 0, my = 0;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () { root.style.setProperty("--mx", mx + "px"); root.style.setProperty("--my", my + "px"); raf = 0; });
    }, { passive: true });
    $$(".glass").forEach(function (g) {
      g.addEventListener("pointermove", function (e) { var r = g.getBoundingClientRect(); g.style.setProperty("--x", (e.clientX - r.left) + "px"); g.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    });
    /* nagib kartica ponude */
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(900px) rotateY(" + (px * 6) + "deg) rotateX(" + (-py * 6) + "deg) translateY(-4px)"; });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
    /* magnetni gumbi */
    $$(".hero-cta .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* vodoravna galerija: povlačenje mišem i strelice */
  $$(".strip").forEach(function (s) {
    var down = false, sx = 0, sl = 0, moved = false;
    s.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = s.scrollLeft; s.classList.add("drag"); });
    window.addEventListener("pointerup", function () { down = false; s.classList.remove("drag"); });
    s.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = sl - dx; });
    s.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    s.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { s.scrollBy({ left: 300, behavior: reduce ? "auto" : "smooth" }); e.preventDefault(); } if (e.key === "ArrowLeft") { s.scrollBy({ left: -300, behavior: reduce ? "auto" : "smooth" }); e.preventDefault(); } });
    $$("img", s).forEach(function (i) { i.setAttribute("draggable", "false"); });
  });

  /* otvoreno / zatvoreno (Europe/Zagreb): uto–sub 11–19, ned 10–17, pon zatvoreno */
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var z = zagreb(), open = 0, close = 0;
  if (z.d >= 2 && z.d <= 6) { open = 660; close = 1140; } else if (z.d === 0) { open = 600; close = 1020; }
  var isOpen = close > 0 && z.m >= open && z.m < close;
  function hh(m) { return Math.floor(m / 60) + " h"; }
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", isOpen);
    var s = el.querySelector("span"), txt;
    if (isOpen) txt = "Sada otvoreno · do " + hh(close);
    else if (close > 0 && z.m < open) txt = "Danas otvaramo u " + hh(open);
    else if (z.d === 1 || z.d === 0) txt = "Zatvoreno · utorak od 11 h";
    else if (z.d === 6) txt = "Zatvoreno · nedjelja od 10 h";
    else txt = "Zatvoreno · sutra od 11 h";
    if (s) s.textContent = txt;
  });
  $$("[data-hours] [data-day]").forEach(function (el) {
    var d = el.getAttribute("data-day"), t = d === "2-6" ? (z.d >= 2 && z.d <= 6) : parseInt(d, 10) === z.d;
    if (t) el.classList.add("today");
  });

  /* obrazac za rezervaciju: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Mobitel"], ["date", "Datum"], ["time", "Vrijeme"], ["guests", "Broj osoba"], ["type", "Povod"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin – " + f.get("type") + ", " + f.get("date")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Seoskog turizma Viki");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
