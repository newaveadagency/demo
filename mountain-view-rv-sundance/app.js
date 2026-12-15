/* Mountain View RV Park – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o ? "true" : "false"); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* one passive scroll loop: header shrink, panorama parallax, route line drawing */
  var plx = $(".plx"), route = $(".m-route"), map = $(".map"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0, vh = innerHeight;
      if (nav) nav.classList.toggle("small", y > 30);
      if (!reduce) {
        if (plx) {
          var r = plx.parentNode.parentNode.getBoundingClientRect();
          if (r.bottom > 0 && r.top < vh) plx.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1) + "px,0)";
        }
        if (route && map) {
          var m = map.getBoundingClientRect();
          var q = Math.min(1, Math.max(0, (vh * 0.9 - m.top) / (m.height + vh * 0.25)));
          route.style.setProperty("--draw", (1 - q).toFixed(3));
        }
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* counters – the final number is already written in the HTML */
  function count(el) {
    var end = parseFloat(el.getAttribute("data-count")), dec = +(el.getAttribute("data-dec") || 0), t0 = null, dur = 1400;
    if (reduce || isNaN(end)) return;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = end.toFixed(dec); }, dur + 300);
  }

  /* reveal on scroll, small stagger between siblings */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$(":scope > [data-anim]", el.parentNode), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    /* hero headline: line by line on load */
    $$(".hero-h [data-anim], .page-h [data-anim]").forEach(function (el, i) {
      io.unobserve(el);
      el.style.transitionDelay = "0s";
      setTimeout(function () { el.classList.add("in"); }, 200 + i * 170);
    });
    /* safety net: nothing stays hidden */
    setTimeout(function () { items.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }); }, 3000);
  }

  /* only one FAQ open at a time */
  var qs = $$(".qa details");
  qs.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) qs.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* gallery: drag to scroll with the mouse */
  var strip = $(".strip");
  if (strip && matchMedia("(hover: hover)").matches) {
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener("mousedown", function (e) { down = true; moved = false; sx = e.pageX; sl = strip.scrollLeft; strip.style.scrollSnapType = "none"; strip.style.cursor = "grabbing"; e.preventDefault(); });
    addEventListener("mouseup", function () { if (!down) return; down = false; strip.style.scrollSnapType = ""; strip.style.cursor = ""; });
    strip.addEventListener("mousemove", function (e) { if (!down) return; var dx = e.pageX - sx; if (Math.abs(dx) > 3) moved = true; strip.scrollLeft = sl - dx; });
    strip.style.cursor = "grab";
  }

  /* question form → prepared e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["arrive", "Arriving"], ["stay", "Staying in"], ["message", "Question"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Question about a stay (" + (f.get("stay") || "") + ") – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
