/* Autoškola Milotić Pazin – demo skripta */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje + paralaksa šahovnice */
  var nav = $("#nav"), chk = $(".checker"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    if (chk && !reduce && y < 900) chk.style.transform = "translateY(" + (y * 0.12).toFixed(1) + "px) rotate(" + (y * 0.02).toFixed(2) + "deg)";
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10);
    var from = to > 1900 && to < 2100 ? to - 40 : 0, t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* SVG cesta se iscrtava */
  $$("[data-draw]").forEach(function (p) {
    try { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L; } catch (e) {}
  });
  function draw(p) {
    p.style.transition = "stroke-dashoffset 2.2s ease";
    p.style.strokeDashoffset = 0;
    setTimeout(function () { p.style.transition = ""; p.style.strokeDasharray = "10 12"; p.style.strokeDashoffset = 0; }, 2300);
  }

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").concat($$("[data-count]")).concat($$("[data-draw]"));
  function show(el) {
    if (el.hasAttribute("data-count")) count(el);
    else if (el.hasAttribute("data-draw")) draw(el);
    else el.classList.add("in");
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(function (el) { if (!el.hasAttribute("data-count")) show(el); });

  /* blagi nagib kartica voznog parka */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".stack figure, .board .card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(700px) rotateY(" + (x * 6).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* obrasci → pripremljeni e-mail */
  var labels = { ime: "Ime", prezime: "Prezime", kategorija: "Kategorija", mobitel: "Mobitel", email: "E-mail", poruka: "Komentar" };
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      Object.keys(labels).forEach(function (k) { if (f.get(k)) body.push(labels[k] + ": " + f.get(k)); });
      var who = [f.get("ime"), f.get("prezime")].filter(Boolean).join(" ");
      var subj = (fm.getAttribute("data-subject") || "Upit") + " – " + (f.get("kategorija") || "") + " – " + who;
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Autoškole Milotić");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
