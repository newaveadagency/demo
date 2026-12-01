/* Kamp Mira, Banjole – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { if (!menu) return; menu.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* zaglavlje se smanjuje + paralaksa (rAF, pasivni scroll) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) par.forEach(function (el) {
      var r = el.getBoundingClientRect(), k = parseFloat(el.getAttribute("data-parallax")) || 0.06;
      if (r.bottom > -200 && r.top < innerHeight + 200) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1) + "px,0)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* SVG crtanje: duljina svake putanje */
  $$('[data-anim="draw"] path, [data-anim="draw"] ellipse').forEach(function (p) {
    try { var L = p.getAttribute("pathLength") || Math.ceil(p.getTotalLength()); p.style.setProperty("--len", L); } catch (e) {}
  });

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), dur = 1400, t0 = null, from = to > 1900 && to < 2100 ? 1900 : 0;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  /* kašnjenja preko data-d */
  $$("[data-anim]").forEach(function (el) { var d = el.getAttribute("data-d"); if (d) el.style.transitionDelay = (d * 0.09) + "s"; });

  /* naslovi u heroju: otkrivaju se odmah pri učitavanju (bez IntersectionObservera – Safari) */
  var lines = $$('[data-anim="line"]');
  function showLines() { lines.forEach(function (el) { el.classList.add("in"); }); }
  if (reduce) showLines(); else requestAnimationFrame(function () { requestAnimationFrame(showLines); });

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; }), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
    /* sigurnosna mreža: ništa ne smije ostati skriveno */
    setTimeout(function () { targets.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); }); }, 2500);
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* FAQ: otvoren samo jedan odgovor */
  $$(".qa details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".qa details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var from = fm.querySelector('[name="from"]'), to = fm.querySelector('[name="to"]');
    if (from && to) {
      var today = new Date().toISOString().slice(0, 10);
      from.min = today; to.min = today;
      from.addEventListener("change", function () { to.min = from.value || today; if (to.value && to.value < from.value) to.value = ""; });
    }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["type", "Zanima me"], ["from", "Dolazak"], ["to", "Odlazak"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["adults", "Broj odraslih osoba"], ["kids", "Broj djece"], ["message", "Komentar"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit – " + (f.get("type") || "Kamp Mira") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Kampa Mira");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
