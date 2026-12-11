/* Air Systems Restoration – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var burger = $(".burger");
  if (burger) burger.addEventListener("click", function () { var m = $(".menu"); m.classList.toggle("open"); burger.setAttribute("aria-expanded", m.classList.contains("open")); });
  $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { var m = $(".menu"); if (m) m.classList.remove("open"); }); });

  /* shrinking header + scroll-driven effects */
  var nav = $(".nav"), fans = $$(".fanmark .blades, .logo .blades"), pars = $$(".par"), ticking = false, rot = 0, lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) {
      rot += Math.min(Math.abs(y - lastY), 80) * 0.6;
      fans.forEach(function (f) { f.style.transform = "rotate(" + rot + "deg)"; });
      pars.forEach(function (p) {
        var r = p.getBoundingClientRect(), c = r.top + r.height / 2 - window.innerHeight / 2;
        p.style.transform = "translateY(" + (c * (+p.dataset.speed || -0.06)).toFixed(1) + "px)";
      });
    }
    lastY = y; ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* idle fan spin */
  if (!reduce && fans.length) (function spin() { rot += 0.35; fans.forEach(function (f) { f.style.transform = "rotate(" + rot + "deg)"; }); requestAnimationFrame(spin); })();

  /* SVG line drawing */
  function prepDraw(g) {
    $$("path, line", g.tagName === "line" ? g.parentNode : g).forEach(function (p) {
      if (g.tagName === "line" && p !== g) return;
      if (p.tagName === "line") { p.style.transformOrigin = "50% 0"; p.style.transformBox = "fill-box"; p.style.transform = "scaleY(0)"; p.getBoundingClientRect(); p.style.transition = "transform 2.2s cubic-bezier(.5,0,.2,1)"; return; }
      var L = p.getTotalLength ? p.getTotalLength() : 1000;
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = "stroke-dashoffset " + (p.tagName === "line" ? 1.6 : 2.4) + "s cubic-bezier(.5,0,.2,1)";
    });
  }
  function runDraw(g) { $$("path, line", g.tagName === "line" ? g.parentNode : g).forEach(function (p, i) { if (g.tagName === "line" && p !== g) return; p.style.transitionDelay = (i * 0.08) + "s"; if (p.tagName === "line") p.style.transform = "scaleY(1)"; else p.style.strokeDashoffset = 0; }); }
  var draws = $$("[data-anim=draw]");
  if (!reduce) draws.forEach(prepDraw);

  /* hero word stagger */
  $$(".hero h1 .w > span[data-anim]").forEach(function (s, i) { s.style.transitionDelay = (0.15 + i * 0.09) + "s"; });

  /* reveal on scroll */
  function reveal(el) {
    el.classList.add("in");
    if (el.getAttribute("data-anim") === "draw" && !reduce) runDraw(el);
  }
  /* hero headline words reveal on load (they sit inside overflow masks) */
  var heroWords = $$(".hero h1 .w > span[data-anim]");
  setTimeout(function () { heroWords.forEach(function (w) { w.classList.add("in"); }); }, 60);
  var items = $$("[data-anim]").filter(function (el) { return heroWords.indexOf(el) < 0; });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el, i) {
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      if (!el.style.transitionDelay && !el.closest(".hero h1")) el.style.transitionDelay = Math.min(sib, 6) * 0.07 + "s";
      io.observe(el);
    });
  } else items.forEach(reveal);

  /* counters */
  $$("[data-count]").forEach(function (el) {
    var end = +el.dataset.count, fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(end); return; }
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now(), d = 1600;
      (function step(t) { var k = Math.min((t - t0) / d, 1); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    }, { threshold: 0.4 });
    el.textContent = "0"; o.observe(el);
  });

  /* before / after sliders */
  function bindBA(ba) {
    var r = $("input", ba); if (!r) return;
    var set = function () { ba.style.setProperty("--p", r.value + "%"); };
    r.addEventListener("input", set); set();
  }
  $$(".ba").forEach(bindBA);

  /* before / after tabs */
  var main = $("#ba-main");
  $$(".ba-tab").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".ba-tab").forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
      var b = $("#ba-b"), a = $("#ba-a"), alt = t.dataset.alt;
      b.src = t.dataset.b; a.src = t.dataset.a;
      b.alt = alt + " before cleaning"; a.alt = alt + " after cleaning";
      var r = $("input", main); r.value = 50; main.style.setProperty("--p", "50%");
      if (!reduce) { main.animate([{ opacity: .3, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out" }); }
    });
  });

  /* cursor spotlight + tilt on glass cards */
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  $$(".glass").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
      if (fine && !reduce && c.classList.contains("card")) c.style.transform = "perspective(900px) rotateX(" + ((y / r.height - .5) * -5).toFixed(2) + "deg) rotateY(" + ((x / r.width - .5) * 6).toFixed(2) + "deg)";
    });
    c.addEventListener("pointerleave", function () { c.style.transform = ""; });
  });

  /* magnetic buttons */
  if (fine && !reduce) $$(".mag").forEach(function (b) {
    b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + "px)"; });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });

  /* quote form -> prepared e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(fm);
      if (!f.get("name") || (!f.get("phone") && !f.get("email"))) { fm.reportValidity(); return; }
      var body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "E-mail"], ["city", "City"], ["service", "Service"], ["systems", "Systems / vents"], ["message", "Reason for cleaning"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Quote request – " + (f.get("service") || "cleaning") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
