/* Ultimate Image Salon Studios – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  function setNavH() { if (nav) document.documentElement.style.setProperty("--navh", nav.getBoundingClientRect().height + "px"); }
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 1. header shrinks + 2. hero photo parallax (rAF, passive scroll) */
  var plx = $(".plx"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 40);
      if (plx && !reduce && y < innerHeight * 1.3) plx.style.transform = "translate3d(0," + (y * 0.18).toFixed(1) + "px,0) scale(1.04)";
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* 3. counters – final value already in the HTML */
  function count(el) {
    var end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    if (reduce || !end) return;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = "0"; requestAnimationFrame(step);
  }

  /* 4. reveal on scroll (fade-up, masked hero lines, clip-path photos, SVG badge drawing) */
  var items = $$("[data-anim]");
  function show(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
  }
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(show); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentNode ? $$(":scope > [data-anim]", el.parentNode) : [];
        var idx = Math.max(0, sib.indexOf(el));
        var delay = el.getAttribute("data-anim") === "line" ? idx * 130 : Math.min(idx, 6) * 80;
        setTimeout(function () { show(el); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }
  /* hero lines: stagger across the separate .ln wrappers */
  $$(".hero-h [data-anim='line']").forEach(function (el, i) { el.style.transitionDelay = (0.12 + i * 0.13) + "s"; });

  /* 5. cursor spotlight on glass cards + glow that follows the cursor in the hero */
  if (fine && !reduce) {
    $$(".spot").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px");
        c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    $$(".spot-zone").forEach(function (z) {
      var g = $(".glow", z); if (!g) return;
      z.addEventListener("pointermove", function (e) {
        var r = z.getBoundingClientRect();
        g.style.left = (e.clientX - r.left - g.offsetWidth / 2) + "px";
        g.style.top = (e.clientY - r.top - g.offsetHeight / 2) + "px";
        g.style.transition = "left 1.2s cubic-bezier(.2,.7,.2,1), top 1.2s cubic-bezier(.2,.7,.2,1)";
      });
    });

    /* 6. magnetic buttons */
    $$(".mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* lead form -> prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["service", "I am a"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Studio inquiry – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from ultimateimagesalonstudios.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
