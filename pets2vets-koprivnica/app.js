/* Pets2Vets Koprivnica – skripta stranice */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje + paralaksa (rAF, passive) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) img.style.transform = "translate3d(0," + (-(r.top + r.height / 2 - innerHeight / 2) * 0.07) + "px,0)";
    });
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* radno vrijeme: danas otvoreno / zatvoreno */
  var H = { 0: [9, 11], 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 12] };
  var DAYS = ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"];
  var now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  $$("[data-hours] tr").forEach(function (tr) {
    if (("," + tr.getAttribute("data-days") + ",").indexOf("," + d + ",") > -1) tr.classList.add("now");
  });
  var today = $("[data-today]");
  if (today) {
    var t = H[d], open = h >= t[0] && h < t[1], b = $("b", today);
    today.classList.toggle("open", open);
    if (open) b.textContent = "Sada otvoreno · danas do " + t[1] + ":00";
    else if (h < t[0]) b.textContent = "Danas otvaramo u " + t[0] + ":00";
    else { var n = (d + 1) % 7; b.textContent = "Sada zatvoreno · " + DAYS[n] + " od " + H[n][0] + ":00"; }
  }

  /* brojači */
  function count(el) {
    var to = +el.getAttribute("data-count"), t0 = Date.now(), dur = 1300;
    if (reduce) { el.textContent = to; return; }
    (function step() { var p = Math.min((Date.now() - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) setTimeout(step, 30); })();
  }

  /* redovi naslova u heroju */
  var lines = $$('[data-anim="line"], .hero [data-anim], .phead [data-anim]');
  setTimeout(function () { lines.forEach(function (l) { l.classList.add("in"); }); }, 120);

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim], [data-count]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.hasAttribute("data-count")) count(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(function (el) { el.classList.add("in"); });

  /* nagib kartica + magnetni gumb */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 4) + "deg) rotateY(" + (x * 5) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.16) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.24) + "px");
      });
      b.addEventListener("mouseleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* harmonika: samo jedna otvorena */
  $$(".acc").forEach(function (acc) {
    $$("details", acc).forEach(function (dt) {
      dt.addEventListener("toggle", function () { if (dt.open) $$("details", acc).forEach(function (o) { if (o !== dt) o.open = false; }); });
    });
  });

  /* pretraga cjenika */
  var q = $("[data-price-search]");
  if (q) {
    var items = $$(".plist li"), groups = $$(".pgroup"), cnt = $("[data-price-count]");
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    q.addEventListener("input", function () {
      var v = norm(q.value.trim()), shown = 0;
      items.forEach(function (li) { var ok = !v || norm(li.textContent).indexOf(v) > -1; li.classList.toggle("hide", !ok); if (ok) shown++; });
      groups.forEach(function (g) { g.classList.toggle("empty", !$$(".plist li:not(.hide)", g).length); });
      if (cnt) cnt.textContent = v ? "Pronađeno: " + shown : "Ukupno " + items.length + " usluge";
    });
  }

  /* obrazac → pripremljena SMS poruka (ambulanta nema javnu e-adresu) */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = ["Upit s web stranice Pets2Vets"];
      [["name", "Ime"], ["phone", "Tel"], ["pet", "Ljubimac"], ["service", "Razlog"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var sep = /iP(hone|ad|od)/.test(navigator.userAgent) ? "&" : "?";
      location.href = "sms:" + fm.getAttribute("data-sms") + sep + "body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
