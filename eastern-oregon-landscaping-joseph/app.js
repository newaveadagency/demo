/* Eastern Oregon Landscaping LLC – site script */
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

  /* header shrinks on scroll + hero parallax (rAF, passive listener) */
  var plx = $(".plx"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 40);
      if (plx && !reduce) {
        var r = plx.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) plx.style.transform = "translate3d(0," + ((r.top - innerHeight / 2) * -0.08).toFixed(1) + "px,0)";
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* reveal on scroll (fade, clip-path, line masks, rules, SVG wave drawing) */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.07 + "s";
        el.classList.add("in"); io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
    /* headline lines rise one after another */
    $$(".hero-h [data-anim], .page-hero h1 [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 100 + i * 140); });
  }

  /* service list: photo follows the cursor */
  var rows = $$(".svc[data-peek]");
  if (rows.length && !reduce && matchMedia("(hover: hover) and (min-width: 901px)").matches) {
    var peek = document.createElement("div"), pimg = document.createElement("img");
    peek.className = "svc-peek"; peek.setAttribute("aria-hidden", "true"); pimg.alt = ""; peek.appendChild(pimg); document.body.appendChild(peek);
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; peek.style.left = cx.toFixed(1) + "px"; peek.style.top = cy.toFixed(1) + "px"; if (run) requestAnimationFrame(loop); }
    rows.forEach(function (r) {
      r.addEventListener("mouseenter", function (e) { pimg.src = r.getAttribute("data-peek"); tx = cx = e.clientX + 150; ty = cy = e.clientY; peek.classList.add("show"); if (!run) { run = true; loop(); } });
      r.addEventListener("mousemove", function (e) { tx = e.clientX + 150; ty = e.clientY; });
      r.addEventListener("mouseleave", function () { peek.classList.remove("show"); run = false; });
    });
  }

  /* FAQ: only one open at a time */
  var qas = $$(".qa");
  qas.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) qas.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* quote form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["town", "Location"], ["service", "Project type"], ["message", "Details"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Quote request: " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from easternoregonlandscaping.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
