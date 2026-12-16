/* IVA-Z demo – animacije i sitnice. Bez vanjskih skripti. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var editing = document.documentElement.classList.contains("cms-edit") || /uredi\.html/.test(location.pathname);

  /* 1. Zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScrollNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollNav, { passive: true }); onScrollNav();

  /* Izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }); });
  }

  /* 2. Otkrivanje pri skrolanju (fade-up, maska retka, clip-path, scale) */
  var anims = $$("[data-anim]");
  function show(el) { var d = +(el.getAttribute("data-d") || 0); el.style.transitionDelay = (d * 0.09) + "s"; el.classList.add("in"); }
  if (reduce || !("IntersectionObserver" in window)) { anims.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    anims.forEach(function (el) { io.observe(el); });
  }

  /* 3. Brojači */
  var counters = $$("[data-count]");
  function count(el) {
    var end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    el.textContent = "0"; requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && !editing) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* 4. Paralaksa hero fotografije + 5. crtanje cijevi (stroke-dashoffset) + okretanje pečata */
  var par = $$("[data-parallax]"), pipes = $$("[data-pipe] path"), spins = $$("[data-spin]");
  pipes.forEach(function (p) { var L = p.getTotalLength ? p.getTotalLength() : 2000; p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L; p._L = L; });
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    par.forEach(function (img) { var r = img.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; img.style.transform = "translate3d(0," + (-(r.top) * 0.12 - 30) + "px,0)"; });
    pipes.forEach(function (p) { var r = p.ownerSVGElement.getBoundingClientRect(); var prog = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1); p.style.strokeDashoffset = p._L * (1 - prog); });
    spins.forEach(function (s) { s.style.transform = "rotate(" + (window.scrollY * 0.15) + "deg)"; });
  }
  if (!reduce) { window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true }); frame(); }

  /* 6. Nagib kartica (mikrointerakcija) */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(800px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg) translateY(-4px)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    /* magnetni gumbi */
    $$(".hero .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* 7. Otvoreno / zatvoreno (poslovnica Ivanić Grad, Europe/Zagreb) */
  var st = $("[data-open]");
  if (st && !editing) {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var m = (+o.hour) * 60 + (+o.minute), d = o.weekday, open = false;
      if (["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(d) > -1) open = m >= 450 && m < 1080;
      else if (d === "Sat") open = m >= 450 && m < 900;
      st.classList.add(open ? "open" : "closed");
      st.textContent = (open ? "Otvoreno sada" : "Trenutačno zatvoreno") + " · Ivanić Grad, Majdekova 7";
    } catch (e) {}
  }

  /* Obrasci: pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["branch", "Poslovnica"], ["topic", "Područje"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("topic") || "IVA-Z") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s iva-z.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
