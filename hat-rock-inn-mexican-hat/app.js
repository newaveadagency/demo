(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. header shrinks on scroll + mobile menu */
  var top = $(".top");
  function onScroll() { if (top) top.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var burger = $(".burger");
  if (burger && top) {
    burger.addEventListener("click", function () {
      var o = top.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$(".nav a", top).forEach(function (a) { a.addEventListener("click", function () { top.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 2. reveal on scroll (hero lines, arch clip-path, gallery clip, fade-up) */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentNode ? $$(":scope > [data-anim]", el.parentNode) : [el];
        var i = Math.max(0, sib.indexOf(el));
        if (el.closest(".h1")) i = $$(".h1 [data-anim]").indexOf(el) + 1;
        el.style.transitionDelay = Math.min(i, 6) * 0.09 + "s";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
    // safety: never leave content hidden
    setTimeout(function () { items.forEach(function (el) { el.classList.add("in"); }); }, 6000);
  }

  /* 3. counters */
  var counters = $$("[data-count]");
  function runCount(el) {
    var end = parseFloat(el.getAttribute("data-count")), t0 = null, d = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / d), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v; if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0"; requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* 4. parallax on hero image (rAF, passive scroll) */
  var px = $$("[data-parallax]"), ticking = false;
  function parallax() {
    px.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      var off = (r.top + r.height / 2 - window.innerHeight / 2) * -0.08;
      img.style.transform = "translate3d(0," + (off - 30).toFixed(1) + "px,0)";
    });
    ticking = false;
  }
  if (!reduce && px.length) {
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    parallax();
  }

  /* 5. card tilt micro-interaction */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 6. SVG route drawing (area page) */
  var paths = $$("[data-draw]");
  if (paths.length) {
    paths.forEach(function (p) {
      var L = p.getTotalLength ? p.getTotalLength() : 0;
      if (reduce || !L || !("IntersectionObserver" in window)) return;
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      var o = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { p.style.transition = "stroke-dashoffset 2.8s cubic-bezier(.6,0,.2,1)"; p.style.strokeDashoffset = 0; o.disconnect(); }
      }, { threshold: 0.3 });
      o.observe(p);
    });
  }

  /* 7. accordion: one open at a time */
  $$(".acc details").forEach(function (d, _, all) {
    d.addEventListener("toggle", function () { if (d.open) $$(".acc details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* 8. mailto lead form */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["arrival", "Arrival"], ["nights", "Nights"], ["rooms", "Rooms"], ["type", "Room type"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Stay inquiry – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from hatrockinn.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
