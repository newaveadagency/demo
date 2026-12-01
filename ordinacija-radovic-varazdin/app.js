/* Ordinacija Ružica Radović – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  clearTimeout(window.__af);
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. otkrivanje pri skrolanju (fade-up i clip-path) */
  var els = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* 2. zaglavlje se smanjuje; 3. paralaksa; 4. SVG crta vremenske crte */
  var hd = $(".hd"), par = $("[data-par]"), tl = $(".tl-wrap"), line = tl && $(".tl-line line", tl), tick = false;
  function frame() {
    tick = false;
    var y = window.scrollY || 0, vh = window.innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) par.style.transform = "translate3d(0," + (-(r.top / vh) * 9 - 9) + "%,0)";
    }
    if (line) {
      var t = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.85 - t.top) / (t.height + vh * 0.25)));
      line.style.setProperty("--draw", reduce ? 0 : (1 - p).toFixed(3));
    }
  }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  frame();

  /* 5. brojači */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), start = end > 1000 ? end - 60 : 0, t0 = null, dur = 1600;
    if (reduce) { el.textContent = end; return; }
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(start + (end - start) * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = end; }, dur + 300);
  }
  var nums = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { count(x.target); cio.unobserve(x.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { cio.observe(n); });
  }

  /* 6. usporedba prije/poslije */
  $$(".ba").forEach(function (b) {
    var r = $("input", b);
    if (!r) return;
    var set = function () { b.style.setProperty("--p", r.value + "%"); };
    r.addEventListener("input", set); set();
  });

  /* 7. magnetni gumbi */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$(".magnet").forEach(function (m) {
      m.addEventListener("mousemove", function (e) {
        var r = m.getBoundingClientRect();
        m.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
      });
      m.addEventListener("mouseleave", function () { m.style.transform = ""; });
    });
  }

  /* današnji dan u radnom vremenu */
  var d = new Date().getDay(); if (d === 0) d = 6;
  $$(".hours [data-day]").forEach(function (li) { if (+li.getAttribute("data-day") === d) li.classList.add("today"); });

  /* izbornik na mobitelu */
  var bu = $(".burger"), menu = $("#menu");
  if (bu && menu) {
    bu.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      bu.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); bu.setAttribute("aria-expanded", "false"); }); });
  }

  /* sadržaj na stranici usluga prati skrolanje */
  var toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var tio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) toc.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    toc.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) tio.observe(t); });
  }

  /* obrazac -> pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["reason", "Razlog dolaska"], ["time", "Kada mi odgovara"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
