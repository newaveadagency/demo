/* HIDROBEST – demo. Bez vanjskih skripti. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Zaglavlje se smanjuje + traka napretka */
  var hd = $(".hd"), prog = $(".prog"), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    parallax();
    ticking = false;
  }
  /* 2. Paralaksa razglednica u heroju */
  var par = $$("[data-par]");
  function parallax() {
    if (reduce || innerWidth < 760) return;
    par.forEach(function (el) {
      var r = el.getBoundingClientRect(), k = parseFloat(el.getAttribute("data-par")) || 0;
      el.style.translate = "0 " + ((r.top + r.height / 2 - innerHeight / 2) * k).toFixed(1) + "px";
    });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 3. Otkrivanje pri skrolanju (fade, clip-path, crtanje SVG-a) */
  var els = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentNode ? $$(":scope > [data-anim]", el.parentNode) : [], i = sib.indexOf(el);
        el.style.transitionDelay = (i > 0 ? Math.min(i, 6) * 80 : 0) + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
    /* sigurnosna mreža: sve vidljivo nakon 4 s */
    setTimeout(function () { els.forEach(function (el) { el.classList.add("in"); }); }, 4000);
  }

  /* 4. Brojači */
  var cio = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, to = parseInt(el.getAttribute("data-count"), 10), from = to > 1000 ? to - 60 : 0, t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 1400, 1), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        el.textContent = v;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 }) : null;
  if (cio) $$("[data-count]").forEach(function (el) { cio.observe(el); });

  /* 5. Magnetni gumbi */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.15).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px";
      });
      b.addEventListener("mouseleave", function () { b.style.translate = ""; });
    });
  }

  /* 6. Filtar referenci */
  var tabs = $$(".tabs button");
  tabs.forEach(function (bt) {
    bt.addEventListener("click", function () {
      var f = bt.getAttribute("data-filter");
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === bt ? "true" : "false"); });
      $$(".rgroup").forEach(function (g) { g.hidden = !(f === "all" || g.getAttribute("data-group") === f); });
    });
  });

  /* 7. Obrazac -> pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["place", "Mjesto objekta"], ["service", "Vrsta radova"], ["message", "Opis"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("service") || "radovi") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
