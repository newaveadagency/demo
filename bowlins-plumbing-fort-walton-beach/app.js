/* Bowlin's Plumbing LLC – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  function setNavH() { if (nav) document.documentElement.style.setProperty("--navh", nav.getBoundingClientRect().height + "px"); }
  setNavH(); addEventListener("resize", setNavH);

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* horizontal gallery: pinned + scroll-driven on wide screens, swipe row otherwise */
  var hg = $(".hgal"), track = hg && $(".hgal-track", hg), hgOn = false;
  function sizeGallery() {
    if (!hg || !track) return;
    hgOn = !reduce && innerWidth > 960;
    hg.classList.toggle("pinned", hgOn);
    if (!hgOn) { hg.style.height = ""; track.style.transform = ""; return; }
    var dist = Math.max(0, track.scrollWidth - innerWidth + 48);
    hg.style.height = (innerHeight + dist) + "px";
    hg.dataset.dist = dist;
  }

  /* header shrink + gallery progress (rAF, passive scroll) */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 40);
      if (hgOn) {
        var r = hg.getBoundingClientRect(), dist = +hg.dataset.dist || 0, span = hg.offsetHeight - innerHeight;
        var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
        track.style.transform = "translate3d(" + (-p * dist).toFixed(1) + "px,0,0)";
      }
      ticking = false;
    });
  }
  if (hg) { sizeGallery(); addEventListener("resize", function () { sizeGallery(); onScroll(); }); addEventListener("load", sizeGallery); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters (final number already in the HTML) */
  function count(el) {
    var end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = "0"; requestAnimationFrame(step);
  }

  /* reveal on scroll with stagger; hero lines rise one after another */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        if (el.getAttribute("data-anim") !== "draw") el.style.transitionDelay = Math.min(i, 6) * 0.07 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$(".hero-h [data-anim], .page-hero h1 [data-anim]").forEach(function (el, i) {
      io.unobserve(el);
      setTimeout(function () { el.style.transition = "transform 1s cubic-bezier(.2,.8,.2,1)"; el.classList.add("in"); }, 150 + i * 170);
    });
  }

  /* rotating word in the hero */
  $$("[data-cycle]").forEach(function (el) {
    var words = el.getAttribute("data-cycle").split("|"), k = 0;
    if (reduce || words.length < 2) return;
    setInterval(function () {
      el.classList.add("out");
      setTimeout(function () { k = (k + 1) % words.length; el.textContent = words[k]; el.classList.remove("out"); }, 300);
    }, 2400);
  });

  /* magnetic buttons + card tilt with spotlight */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.26).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        c.style.transform = "perspective(700px) rotateX(" + ((0.5 - y) * 8).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 10).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* before / after slider */
  $$(".ba").forEach(function (b) {
    var r = $(".ba-range", b);
    if (r) r.addEventListener("input", function () { b.style.setProperty("--pos", r.value + "%"); });
  });

  /* service request form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["address", "Address"], ["service", "Service needed"], ["message", "Details"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Service request: " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\n(Photos of the problem can be attached to this email.)\nSent from bowlinsplumbing.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
