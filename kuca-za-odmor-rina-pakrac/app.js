/* Kuća za odmor Rina: animacije, galerija, obrazac upita */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. otkrivanje pri skrolanju (riječi naslova jedna za drugom) */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    $$(".hero-title").forEach(function (h) {
      $$(".w", h).forEach(function (w, i) { w.style.transitionDelay = (0.08 + i * 0.09) + "s"; });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 2. brojači */
  function fmt(v, dec) { return dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v)); }
  var counters = $$("[data-count]");
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10), t0 = null;
        co.unobserve(el);
        (function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1400, 1), k = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(end * k, dec);
          if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(end, dec);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* 3. zaglavlje se smanjuje + 4. paralaksa */
  var nav = $(".nav"), par = $(".par"), ticking = false;
  function onScroll() {
    if (nav) nav.classList.toggle("small", window.scrollY > 40);
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; par.style.transform = "translate3d(0," + (k * -70) + "px,0)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 5. magnetni gumbi i nagib kartica */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.2 + "px," + (e.clientY - r.top - r.height / 2) * 0.3 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(700px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 6. galerija (povećanje fotografija) */
  var lb = $(".lb");
  if (lb) {
    var lbImg = $("img", lb), list = $$("[data-lb]"), cur = 0;
    function show(i) { cur = (i + list.length) % list.length; lbImg.src = list[cur].dataset.lb; lbImg.alt = $("img", list[cur]).alt; }
    list.forEach(function (b, i) { b.addEventListener("click", function () { show(i); lb.hidden = false; $(".lb-x", lb).focus(); }); });
    function close() { lb.hidden = true; if (list[cur]) list[cur].focus(); }
    $(".lb-x", lb).addEventListener("click", close);
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }

  /* 7. obrazac upita: slaže e-mail (mailto) */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      var lines = [];
      $$("input,select,textarea", fm).forEach(function (f) { if (f.name && f.value) lines.push(f.name + ": " + f.value); });
      var text = "Poštovani,\n\nzanima me boravak u Kući za odmor Rina.\n\n" + lines.join("\n") + "\n\nLijep pozdrav";
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za boravak – Kuća za odmor Rina") + "&body=" + encodeURIComponent(text);
    });
  });
})();
