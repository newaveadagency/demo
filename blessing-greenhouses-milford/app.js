/* Blessing Greenhouses – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll + hero photo parallax */
  var nav = $(".nav"), par = $("[data-parallax]"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset;
      if (nav) nav.classList.toggle("small", y > 40);
      if (par && !reduce && y < 1200) par.style.transform = "scale(1.08) translateY(" + (y * 0.06).toFixed(1) + "px)";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* SVG line length for the vine draw */
  $$(".draw path").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* counters */
  function count(el) {
    var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", plus = el.getAttribute("data-plus") || "";
    if (reduce) { el.textContent = end.toLocaleString("en-US") + suf + plus; return; }
    var t0 = null, dur = 1600;
    function step(t) { if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString("en-US") + suf + (k === 1 ? plus : ""); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* reveal on scroll (staggered for siblings) */
  var items = $$("[data-anim]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function (c) { return c.hasAttribute("data-anim"); }) : [], i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i * 0.08, 0.6) + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(count);
  }

  /* season tabs */
  var tabs = $$(".tab");
  function pick(tab) {
    tabs.forEach(function (t) {
      var on = t === tab, panel = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      if (panel) { panel.hidden = !on; if (on) panel.classList.add("in"); }
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); }
    });
  });

  /* magnetic buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.15).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px"; });
      b.addEventListener("mouseleave", function () { b.style.translate = ""; });
    });
  }

  /* open / closed status (Eastern time) */
  $$("[data-status]").forEach(function (el) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "numeric", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var m = +g("month"), h = (+g("hour") % 24) + g("minute") / 60, wd = g("weekday"), span = $("span", el);
      var season = m >= 4 && m <= 10;
      if (season && h >= 9 && h < 18) { el.classList.add("open"); span.textContent = "Roadside stand is open now · until 6pm"; }
      else if (season) span.textContent = "Roadside stand opens daily at 9am";
      else if (wd !== "Sun" && h >= 7.5 && h < 17) { el.classList.add("open"); span.textContent = "Stand reopens April 1 · soil yard open now until 5pm"; }
      else span.textContent = "Stand reopens April 1 · soil yard Mon–Sat 7:30–5";
    } catch (e) {}
  });

  /* contact form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["service", "Topic"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent((f.get("service") || "Question") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
