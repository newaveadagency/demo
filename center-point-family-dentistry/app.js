/* Center Point Family Dentistry – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll */
  var nav = $(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("small", window.scrollY > 30); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* hero lines + mosaic: staggered delays */
  $$(".hero .ln > span[data-anim]").forEach(function (el, i) { el.style.transitionDelay = (0.1 + i * 0.14) + "s"; });
  $$(".mosaic").forEach(function (m) { $$("i[data-anim]", m).forEach(function (el, i) { el.style.transitionDelay = (0.25 + i * 0.08) + "s"; }); });
  $$(".cards, .tech, .gal, .items, .signs, .stats, .docs, .faq").forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (el, i) { if (el.hasAttribute("data-anim")) el.style.transitionDelay = (i % 6) * 0.07 + "s"; });
  });

  /* count-up numbers */
  var fmt = function (n, sep) { n = Math.round(n); return sep ? n.toLocaleString("en-US") : String(n); };
  var count = function (el) {
    var to = +el.getAttribute("data-count"), sep = el.hasAttribute("data-sep");
    if (reduce || !to) { el.textContent = fmt(to, sep); return; }
    var from = to >= 1900 && to < 2100 ? to - 40 : 0, t0 = null, dur = 1600;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e, sep);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* reveal on scroll */
  var reveal = function (el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
  };
  var targets = $$("[data-anim], .steps");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains("steps")) e.target.classList.add("drawn"); else reveal(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); el.classList.add("drawn"); });
  }

  /* open / closed + today's hours (Mon–Fri 8–5, Central time) */
  try {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h = (+g("hour") % 24) + g("minute") / 60;
    var open = day >= 1 && day <= 5 && h >= 8 && h < 17;
    $$("[data-open]").forEach(function (el) {
      el.classList.toggle("open", open);
      el.innerHTML = '<span class="dot"></span><span><b>' + (open ? "Open now · until 5:00 p.m." : "Closed now") + "</b>" + (open ? "Call (319) 849-1171" : "Mon – Fri, 8:00 a.m. – 5:00 p.m.") + "</span>";
    });
    $$("[data-hours] li").forEach(function (li) { if (+li.getAttribute("data-day") === day) li.classList.add("today"); });
  } catch (e) {}

  /* appointment form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["patient", "Patient"], ["service", "Reason for visit"], ["time", "Preferred time"], ["message", "Notes"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Appointment request – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the Center Point Family Dentistry website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
