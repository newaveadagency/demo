/* Young Auto Body – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  function setNavH() { if (nav) document.documentElement.style.setProperty("--navh", nav.getBoundingClientRect().height + "px"); }
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* shrinking header, parallax photos, seal spinning with scroll (one rAF, passive listener) */
  var plx = $$(".plx"), spins = $$(".seal-spin"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 60);
      if (!reduce) {
        plx.forEach(function (el) {
          var r = el.parentNode.getBoundingClientRect();
          if (r.bottom > 0 && r.top < innerHeight) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -0.08).toFixed(1) + "px,0)";
        });
        spins.forEach(function (g) { g.setAttribute("transform", "rotate(" + (y * 0.12).toFixed(1) + " 75 75)"); });
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters (final value is already in the HTML) */
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end > 1000 ? end - 40 : 0, t0 = null, dur = 1500;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(start + (end - start) * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = start; requestAnimationFrame(step);
  }

  /* dashed road line draws itself */
  $$("[data-draw]").forEach(function (p) {
    if (reduce || !p.getTotalLength) return;
    var L = p.getTotalLength(); p.style.strokeDasharray = "12 10"; p.style.clipPath = "inset(0 100% 0 0)";
    p.style.transition = "clip-path 2.2s cubic-bezier(.6,0,.2,1)";
    p.parentNode.setAttribute("data-road", L);
  });

  /* reveal on scroll with a small stagger between siblings */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
        if (el.classList.contains("step")) { var road = $("[data-draw]", el.parentNode); if (road) road.style.clipPath = "inset(0 0 0 0)"; }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$(".hero [data-anim], .page-hero [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 150 + i * 160); });
  }

  /* before / after flip cards; auto-flip once when first seen */
  $$(".ba").forEach(function (card) {
    var label = $(".ba-label", card), btns = $$(".ba-toggle button", card);
    function set(after) {
      card.classList.toggle("show-after", after);
      if (label) label.textContent = after ? "After" : "Before";
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-v") === "after") === after)); });
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-v") === "after"); }); });
    $(".ba-stage", card).addEventListener("click", function () { set(!card.classList.contains("show-after")); });
    if (!reduce && "IntersectionObserver" in window) {
      var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setTimeout(function () { set(true); }, 900); o.disconnect(); } }); }, { threshold: 0.6 });
      o.observe(card);
    }
  });

  /* magnetic buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.26).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* shop open / closed (Mon–Fri 8:00–18:00, Mountain time) */
  $$("[data-open]").forEach(function (el) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var d = g("weekday"), h = (+g("hour") % 24) + g("minute") / 60, open = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(d) > -1 && h >= 8 && h < 18;
      el.textContent = open ? "Open now · until 6 pm · drop-ins welcome" : "Closed now · open Mon–Fri 8 am – 6 pm";
      if (!open && el.parentNode) el.parentNode.classList.add("closed");
    } catch (e) {}
  });

  /* estimate form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["vehicle", "Vehicle"], ["claim", "Insurance claim #"], ["message", "What happened"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Estimate request – " + f.get("name") + (f.get("vehicle") ? " (" + f.get("vehicle") + ")" : "")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from youngautobody.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
