/* Ordinacija Severinac – skripta stranice */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger");
  if (burger) burger.addEventListener("click", function () {
    var m = $(".menu"); m.classList.toggle("open");
    burger.setAttribute("aria-expanded", m.classList.contains("open"));
  });
  $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { var m = $(".menu"); if (m) m.classList.remove("open"); }); });

  /* zaglavlje se smanjuje */
  var top = $(".top");
  var onScroll = function () { if (top) top.classList.toggle("small", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* brojači */
  function count(el) {
    var to = +el.getAttribute("data-count"), from = +(el.getAttribute("data-from") || 0);
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  /* redovi naslova u heroju (roditelj ima overflow:hidden pa ih ne promatramo) */
  var lines = $$('[data-anim="line"]');
  setTimeout(function () { lines.forEach(function (el) { el.classList.add("in"); }); }, 80);
  var targets = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(count);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  /* današnji dan i status (Europe/Zagreb) */
  try {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
    var h = (+g("hour") % 24) + g("minute") / 60;
    $$(".hours li").forEach(function (li) { if (+li.getAttribute("data-day") === day) li.classList.add("today"); });
    var open = false;
    if (day === 1 || day === 3 || day === 5) open = h >= 7 && h < 14.5;
    if (day === 2 || day === 4) open = h >= 13 && h < 20.5;
    $$("[data-open]").forEach(function (el) {
      el.classList.toggle("open", open);
      var s = $("span", el);
      if (s) s.textContent = open ? "Prema radnom vremenu sada radimo" : "Sada zatvoreno · nazovite u radno vrijeme";
    });
  } catch (e) {}

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["service", "Razlog dolaska"], ["time", "Odgovara mi"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
