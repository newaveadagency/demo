/* Loar Service Company – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });
  }

  /* 1. shrinking header */
  var nav = $(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("small", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* 2. reveal on scroll (headline words, fade-up, gallery clip-path) */
  var els = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) els.forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* 3. counters */
  var counters = $$("[data-count]");
  var run = function (el) {
    var to = +el.getAttribute("data-count"), from = to > 1000 ? to - 60 : 0, t0 = null, dur = 1600;
    var step = function (t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), v = from + (to - from) * (1 - Math.pow(1 - p, 3)); el.textContent = Math.round(v); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* 4. hero parallax */
  var par = $("[data-parallax]");
  if (par && !reduce) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { var y = window.scrollY; if (y < 1200) par.style.transform = "translate3d(0," + (y * 0.28) + "px,0)"; ticking = false; });
    }, { passive: true });
  }

  /* 5. cursor spotlight on glass cards + 6. tilt + 7. magnetic buttons */
  if (fine && !reduce) {
    $$(".glass").forEach(function (g) {
      g.addEventListener("pointermove", function (e) { var r = g.getBoundingClientRect(); g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)"; });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
    $$(".mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .18) + "px," + ((e.clientY - r.top - r.height / 2) * .3) + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* 8. thermometer line draw */
  $$("path.draw").forEach(function (p) {
    if (reduce || !p.getTotalLength) return;
    var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    var host = p.closest("[data-anim]") || p;
    var go = function () { p.style.transition = "stroke-dashoffset 2.2s cubic-bezier(.2,.8,.2,1) .3s"; p.style.strokeDashoffset = 0; };
    if ("IntersectionObserver" in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .3 }); o.observe(host); } else go();
  });

  /* open / closed (office Mon–Fri 7:30–4:00, Central time) */
  $$("[data-open]").forEach(function (el) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var d = g("weekday"), h = (+g("hour") % 24) + g("minute") / 60, open = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(d) > -1 && h >= 7.5 && h < 16;
      el.classList.toggle("closed", !open);
      el.innerHTML = '<span class="dot"></span>' + (open ? "Office open now · until 4:00 pm" : "Office closed · Mon–Fri 7:30 am – 4:00 pm");
    } catch (e) {}
  });

  /* estimate form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["service", "Service"], ["address", "Address"], ["message", "Message"]].forEach(function (k) { var v = f.get(k[0]); if (v) body.push(k[1] + ": " + v); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Estimate request – " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from loarservicecompany.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
