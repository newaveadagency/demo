/* GRAS-Sisak – zajednička skripta (bez vanjskih biblioteka) */
(function () {
  "use strict";
  window.__gras = 1;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. zaglavlje se smanjuje pri skrolanju */
  var hd = $(".hd"), ticking = false;
  function onScroll() {
    ticking = false;
    if (hd) hd.classList.toggle("small", window.scrollY > 30);
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { closeMenu(); burger.focus(); } });
  }

  /* 2. brojači */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), from = end > 1000 ? end - 60 : 0, t0 = null, dur = end > 1000 ? 1800 : 1300;
    if (reduce || !end) { el.textContent = end; return; }
    el.textContent = from;
    requestAnimationFrame(function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(from + (end - from) * e);
      if (k < 1) requestAnimationFrame(step);
    });
  }

  /* 3. otkrivanje: naslov u heroju odmah pri učitavanju (bez IntersectionObservera – Safari),
        ostalo pri skrolanju; izrezani elementi promatraju se preko roditelja */
  var anims = $$("[data-anim]"), counters = $$("[data-count]");
  var heroBox = $(".hero") || $(".p-hero");
  function inHero(el) { return heroBox && heroBox.contains(el) && !el.closest(".stats") && !el.closest(".projects") && !el.closest(".cta-band"); }
  if (reduce || !("IntersectionObserver" in window)) {
    anims.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        (e.target.__els || [e.target]).forEach(function (el) { el.classList.add("in"); });
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    var heroEls = [];
    anims.forEach(function (el) {
      if (inHero(el)) { heroEls.push(el); return; }
      var t = el.getAttribute("data-anim") === "line" ? el.parentNode : el;
      if (t !== el) { (t.__els = t.__els || []).push(el); if (t.__els.length > 1) return; }
      io.observe(t);
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* duljina SVG linija za crtanje krova */
  $$("[data-anim='draw'] path").forEach(function (p) {
    try { var l = Math.ceil(p.getTotalLength()) + 2; p.style.setProperty("--len", l); } catch (e) {}
  });

  /* 4. reflektor koji prati kursor + svjetlo na staklenim karticama + paralaksa fotografija u heroju */
  var spot = $(".spot"), tilts = $$(".stack .tilt"), stack = $(".stack");
  if (fine && !reduce) {
    var mx = 0, my = 0, raf = 0;
    document.body.classList.add("has-spot");
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        if (spot) spot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
        if (stack && tilts.length) {
          var r = stack.getBoundingClientRect();
          if (r.bottom > 0 && r.top < innerHeight) {
            var dx = (mx - (r.left + r.width / 2)) / innerWidth, dy = (my - (r.top + r.height / 2)) / innerHeight;
            tilts.forEach(function (t) {
              var d = +t.getAttribute("data-depth") || 10;
              t.style.translate = (dx * d).toFixed(1) + "px " + (dy * d).toFixed(1) + "px";
            });
          }
        }
      });
    }, { passive: true });
    $$(".card,.proj").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px");
        c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    /* 5. magnetni gumb */
    $$(".btn.mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* 6. prije / poslije klizač */
  $$(".ba").forEach(function (ba) {
    var inp = $("input", ba);
    if (!inp) return;
    var set = function () { ba.style.setProperty("--p", inp.value + "%"); };
    inp.addEventListener("input", set);
    set();
  });

  /* 7. filtriranje referenci */
  var chips = $$(".chip"), projs = $$(".proj");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-f");
      chips.forEach(function (x) { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      projs.forEach(function (p) {
        var show = f === "*" || p.getAttribute("data-cat") === f;
        p.classList.toggle("hide", !show);
        if (show) p.classList.add("in");
      });
    });
  });

  /* 8. galerija (lightbox) */
  var lb = $(".lb"), shots = $$("[data-lb]"), cur = 0, last = null;
  if (lb && shots.length) {
    var big = $("img", lb), cap = $("figcaption", lb);
    var vis = function () { return shots.filter(function (s) { return !s.closest(".proj.hide"); }); };
    var show = function (i) {
      var v = vis(); cur = (i + v.length) % v.length;
      var im = $("img", v[cur]);
      big.src = v[cur].getAttribute("data-lb"); big.alt = im.alt;
      big.width = im.getAttribute("width"); big.height = im.getAttribute("height");
      cap.textContent = im.alt;
    };
    var close = function () { lb.classList.remove("open"); if (last) last.focus(); };
    shots.forEach(function (s) {
      s.addEventListener("click", function () { last = s; show(vis().indexOf(s)); lb.classList.add("open"); $(".x", lb).focus(); });
    });
    $(".x", lb).addEventListener("click", close);
    $(".pv", lb).addEventListener("click", function () { show(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* obrazac: pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["tvrtka", "Tvrtka"], ["telefon", "Telefon"], ["email", "E-mail"], ["adresa", "Adresa objekta"], ["usluga", "Zanima me"], ["poruka", "Opis radova"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "ponuda") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice GRAS-Sisak");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });

  onScroll();
})();
