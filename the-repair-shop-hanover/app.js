/* The Repair Shop Inc. – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* active menu item */
  var page = (location.pathname.split("/").pop() || "index.html");
  $$(".menu a").forEach(function (a) { if (a.getAttribute("href") === page) a.classList.add("on"); });

  /* year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* counters */
  function count(el) {
    var to = +el.getAttribute("data-count"), from = +(el.getAttribute("data-from") || 0);
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* reveal on scroll */
  var all = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    all.forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(count);
        if (e.target.hasAttribute("data-count")) count(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    all.forEach(function (el) { io.observe(el); });
  }

  /* header shrink, timeline progress, photo parallax */
  var nav = $(".nav"), tl = $(".tl"), prog = tl && $(".prog", tl), steps = tl ? $$(".step", tl) : [];
  var par = $$("[data-parallax]"), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (prog) {
      var r = tl.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / r.height));
      prog.setAttribute("stroke-dashoffset", String(100 - p * 100));
      steps.forEach(function (s) { var sr = s.getBoundingClientRect(); s.classList.toggle("lit", sr.top < vh * 0.6); });
    }
    if (!reduce) par.forEach(function (img) {
      var b = img.parentNode.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      var k = (b.top + b.height / 2 - vh / 2) / vh;
      img.style.transform = "scale(1.08) translateY(" + (k * -18).toFixed(1) + "px)";
    });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame);
  frame();

  /* card tilt (fine pointers only) */
  if (!reduce && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$(".card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 8).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* open / closed – office Mon–Thu 8:00–17:00, Eastern time */
  $$("[data-open]").forEach(function (el) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var d = g("weekday"), h = (+g("hour") % 24) + g("minute") / 60, wk = ["Mon", "Tue", "Wed", "Thu"].indexOf(d) > -1;
      var open = wk && h >= 8 && h < 17;
      el.textContent = open ? "Office open now · until 5:00 pm" : "Office closed · Mon–Thu 8:00 am–5:00 pm";
      el.classList.toggle("open", open);
    } catch (e) {}
  });

  /* FAQ – one open at a time */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* repair request forms → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["town", "Town"], ["service", "Appliance"], ["message", "Make, model & problem"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Repair request – " + (f.get("service") || "appliance") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from therepairshop.net");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
