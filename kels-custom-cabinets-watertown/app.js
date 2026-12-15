/* Kel's Custom Cabinets – site script */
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

  /* header shrink, parallax photo, timeline line drawn with scroll (one rAF loop, passive listener) */
  var plx = $(".plx"), tl = $(".timeline"), tlPath = $(".tl-line path"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0, vh = innerHeight;
      if (nav) nav.classList.toggle("small", y > 40);
      if (plx && !reduce) {
        var r = plx.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) plx.style.transform = "translate3d(0," + ((r.top - vh / 2) * -0.1 - 30).toFixed(1) + "px,0)";
      }
      if (tl && tlPath && !reduce) {
        var t = tl.getBoundingClientRect(), p = (vh * 0.7 - t.top) / t.height;
        p = Math.max(0, Math.min(1, p));
        tlPath.style.setProperty("--draw", (1000 * (1 - p)).toFixed(0));
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters (final value is already in the HTML) */
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end > 1900 && end < 2100 ? end - 40 : 0, t0 = null, dur = 1500;
    var fmt = function (n) { return end >= 5000 ? n.toLocaleString("en-US") : String(n); };
    function step(t) { if (!t0) t0 = t; var q = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - q, 3); el.textContent = fmt(Math.round(start + (end - start) * e)); if (q < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* reveal on scroll, small stagger between siblings */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.09 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
    /* hero: headline lines rise from a mask, then the two cabinet doors swing open */
    $$(".hero-h [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 150 + i * 160); });
    $$(".door[data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 450 + i * 180); });
  }

  /* magnetic buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.26).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* portfolio filter */
  var fbtn = $$(".filters button");
  function filter(cat) {
    fbtn.forEach(function (b) { b.classList.toggle("on", b.dataset.filter === cat); b.setAttribute("aria-selected", b.dataset.filter === cat); });
    $$(".gal-sec").forEach(function (s) {
      var show = cat === "all" || s.dataset.cat === cat;
      s.classList.toggle("hide", !show);
      if (show) $$("[data-anim]", s).forEach(function (x) { x.classList.add("in"); });
    });
  }
  fbtn.forEach(function (b) { b.addEventListener("click", function () { filter(b.dataset.filter); }); });
  if (fbtn.length && location.hash) { var h = location.hash.slice(1); if ($('.gal-sec[data-cat="' + h + '"]')) filter(h); }

  /* lightbox (built here so it never sits in the editable page) */
  var zooms = $$(".zoom");
  if (zooms.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<button class="lb-x" aria-label="Close">&times;</button><button class="lb-p" aria-label="Previous photo">&#8249;</button><img alt=""><button class="lb-n" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(lb);
    var big = $("img", lb), cur = 0, last = null;
    var vis = function () { return zooms.filter(function (z) { return !z.closest(".gal-sec").classList.contains("hide"); }); };
    function show(i) { var v = vis(); cur = (i + v.length) % v.length; var im = $("img", v[cur]); big.src = im.src; big.alt = im.alt; }
    function close() { lb.hidden = true; if (last) last.focus(); }
    zooms.forEach(function (z) { z.addEventListener("click", function () { last = z; show(vis().indexOf(z)); lb.hidden = false; $(".lb-x", lb).focus(); }); });
    $(".lb-x", lb).addEventListener("click", close);
    $(".lb-p", lb).addEventListener("click", function () { show(cur - 1); });
    $(".lb-n", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* project form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["room", "Room"], ["who", "I am a"], ["message", "Project details"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Cabinet project: " + (f.get("room") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from kelscustomcabinets.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
