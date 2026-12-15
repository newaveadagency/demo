/* Woodbury Insurance Agency – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll (rAF, passive) */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { if (nav) nav.classList.toggle("small", (window.scrollY || 0) > 40); ticking = false; });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters – final value is already in the HTML */
  function fmt(el, n) { return el.hasAttribute("data-comma") ? n.toLocaleString("en-US") : String(n); }
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end >= 1900 && end < 2100 ? end - 52 : 0, t0 = null, dur = 1600;
    if (reduce) { el.textContent = fmt(el, end); return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(el, Math.round(start + (end - start) * e)); if (p < 1) requestAnimationFrame(step); }
    el.textContent = fmt(el, start); requestAnimationFrame(step);
    setTimeout(function () { el.textContent = fmt(el, end); }, dur + 300);
  }

  /* visible grid draws in */
  var grid = $(".gridlines");
  if (grid) setTimeout(function () { grid.classList.add("in"); }, 60);

  /* reveals: fade-up, clip-path wipe, SVG line drawing, line-by-line hero */
  var items = $$("[data-anim]").filter(function (el) { return el !== grid; });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in");
        $$("[data-count]", el).concat(el.hasAttribute("data-count") ? [el] : []).forEach(count);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$("h1 .ln > [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 200 + i * 140); });
  }

  /* one note open at a time per group */
  $$(".acc").forEach(function (g) {
    var d = $$("details", g);
    d.forEach(function (x) { x.addEventListener("toggle", function () { if (x.open) d.forEach(function (o) { if (o !== x) o.open = false; }); }); });
  });

  /* magnetic primary buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".hero .btn, .band .btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* quote form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["first", "First name"], ["last", "Last name"], ["phone", "Phone"], ["email", "Email"], ["type", "Type of coverage"], ["time", "Best time to call"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var ok = $(".ok", fm), to = (fm.getAttribute("data-mail") || "").trim();
      if (to) location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Quote / service request: " + (f.get("type") || "") + " – " + f.get("first") + " " + (f.get("last") || "")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from woodburyinsuranceagency.com");
      if (ok) { ok.textContent = "Your email app should open with the request filled in. If it doesn't, call us at (615) 563-2123."; ok.style.display = "block"; }
    });
  });
})();
