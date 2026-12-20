/* Autoškola BEST Zabok – demo skripta */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });
  }

  /* zaglavlje se smanjuje + paralaksa hero fotografije */
  var nav = $("#nav"), par = $("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (par && !reduce && y < 1200) par.style.transform = "scale(1.12) translateY(" + (y * 0.08).toFixed(1) + "px)";
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), dec = +(el.getAttribute("data-dec") || 0);
    var from = to > 1000 ? to - 60 : 0, t0 = null, dur = 1400;
    function fmt(v) { return dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v)); }
    if (reduce) { el.textContent = fmt(to); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* SVG crta ceste */
  $$("[data-draw]").forEach(function (p) {
    try { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L; p.dataset.len = L; } catch (e) {}
  });
  function draw(p) {
    p.style.transition = "stroke-dashoffset 2.4s ease";
    p.style.strokeDashoffset = 0;
    setTimeout(function () { p.style.strokeDasharray = ""; p.style.transition = ""; }, 2500);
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
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(function (el) { if (!el.hasAttribute("data-count")) show(el); });

  /* otvoreno / zatvoreno (radnim danom 7–19, Europe/Zagreb) */
  $$("[data-open]").forEach(function (el) {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var d = g("weekday"), h = +g("hour") + g("minute") / 60;
      var wk = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(d) > -1;
      el.textContent = wk && h >= 7 && h < 19 ? "Sada je otvoreno" : "Sada je zatvoreno · javljamo se radnim danom";
    } catch (e) {}
  });

  /* filtar cjenika */
  var chips = $$(".chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-f");
      chips.forEach(function (x) { x.classList.toggle("on", x === c); });
      $$(".pc").forEach(function (pc) {
        var ok = f === "sve" || pc.getAttribute("data-cat") === f;
        pc.classList.toggle("hide", !ok);
        if (ok) pc.classList.add("in");
      });
    });
  });

  /* obrasci → pripremljeni e-mail */
  var labels = { kategorija: "Kategorija", ime: "Ime i prezime", rodjenje: "Datum rođenja", mobitel: "Mobitel", email: "E-mail", instruktor: "Željeni instruktor", poruka: "Poruka" };
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      Object.keys(labels).forEach(function (k) { if (f.get(k)) body.push(labels[k] + ": " + f.get(k)); });
      var subj = (fm.getAttribute("data-subject") || "Upit") + " – " + (f.get("kategorija") || "") + " – " + f.get("ime");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Autoškole BEST");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
