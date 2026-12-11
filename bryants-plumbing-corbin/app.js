/* Bryant's Plumbing & HVAC – site script (no libraries) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  function setNavH() { var n = $(".nav-in"); if (n) document.documentElement.style.setProperty("--navh", n.getBoundingClientRect().height + "px"); }
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* rotating hero word (kinetic text) */
  var rot = $(".rot");
  if (rot) {
    var words = $$("b", rot), wi = 0;
    words[0].classList.add("cur");
    if (!reduce && words.length > 1) {
      setInterval(function () {
        var prev = words[wi]; wi = (wi + 1) % words.length;
        prev.classList.remove("cur"); prev.classList.add("out");
        setTimeout(function () { prev.classList.remove("out"); }, 650);
        words[wi].classList.add("cur");
      }, 2200);
    }
  }

  /* horizontal gallery: pinned + driven by vertical scroll on wide screens, swipe on small ones */
  var hg = $(".hgal"), track = hg && $(".hgal-track", hg), bar = hg && $(".hgal-bar i", hg), dist = 0;
  function setupGal() {
    if (!hg) return;
    var wide = innerWidth > 900 && !reduce;
    hg.classList.toggle("static", !wide);
    if (!wide) { hg.style.height = ""; track.style.transform = ""; return; }
    dist = Math.max(0, track.scrollWidth - innerWidth + 40);
    hg.style.height = (innerHeight + dist) + "px";
  }
  setupGal();
  addEventListener("resize", setupGal);
  addEventListener("load", setupGal);
  if (hg && hg.classList.contains("static") && bar) {
    track.addEventListener("scroll", function () { var m = track.scrollWidth - track.clientWidth; bar.style.transform = "scaleX(" + (m > 0 ? track.scrollLeft / m : 0) + ")"; }, { passive: true });
  }

  /* scroll loop: header shrink, hero parallax, kinetic lines, gallery */
  var plx = $(".plx"), kin = $$(".kin [data-speed]"), ticking = false;
  function frame() {
    var y = window.scrollY || 0, vh = innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) {
      if (plx) { var r = plx.parentNode.getBoundingClientRect(); if (r.bottom > 0) plx.style.transform = "translate3d(0," + (-r.top * 0.12 - 40).toFixed(1) + "px,0)"; }
      kin.forEach(function (el) {
        var r2 = el.parentNode.getBoundingClientRect();
        if (r2.bottom < 0 || r2.top > vh) return;
        var p = (vh - r2.top) / (vh + r2.height);
        el.style.transform = "translate3d(" + ((p - 0.5) * +el.dataset.speed * 100).toFixed(2) + "%,0,0)";
      });
      if (hg && !hg.classList.contains("static")) {
        var top = hg.getBoundingClientRect().top, pr = Math.min(1, Math.max(0, -top / (dist || 1)));
        track.style.transform = "translate3d(" + (-pr * dist).toFixed(1) + "px,0,0)";
        if (bar) bar.style.transform = "scaleX(" + pr.toFixed(3) + ")";
      }
    }
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  /* counters (final value already in the HTML) */
  function count(el) {
    var end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = "0"; requestAnimationFrame(step);
  }

  /* reveal on scroll, staggered between siblings */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$(":scope > [data-anim]", el.parentNode), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.07 + "s";
        el.classList.add("in"); io.unobserve(el);
        if (el.hasAttribute("data-count")) count(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$(".hero-h [data-anim], .page-hero h1 [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 100 + i * 140); });
  }

  /* magnetic buttons + tilting service cards */
  if (!reduce && fine) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* service request form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["service", "Service needed"], ["client", "New client?"], ["message", "Project details"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Service request: " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from bryantsplumbingandhvac.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
