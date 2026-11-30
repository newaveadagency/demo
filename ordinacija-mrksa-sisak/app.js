/* Ordinacija dentalne medicine Vanda Mrkša – demo */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* Zaglavlje se smanjuje + traka napretka */
  var hd = $(".hd"), prog = $(".prog"), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || 0, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 30);
    if (prog) prog.style.setProperty("--p", h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* SVG zub: duljina crte za iscrtavanje */
  $$('.tooth [data-anim="draw"]').forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* Brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")) || 0, t0 = null, dur = 1400;
    if (reduce) { el.textContent = to; return; }
    el.textContent = "0";
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* Otkrivanje pri skrolanju */
  var anim = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    anim.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        (e.target._anim || [e.target]).forEach(function (t) { t.classList.add("in"); });
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    /* riječi naslova su ispod ruba roditelja s overflow:hidden; Safari ih tada ne vidi, pa promatramo roditelja */
    anim.forEach(function (el) {
      var o = el.dataset.anim === "word" && el.parentElement ? el.parentElement : el;
      (o._anim = o._anim || []).push(el); io.observe(o);
    });
  }
  var cio = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;
  $$("[data-count]").forEach(function (el) { if (cio && !reduce) cio.observe(el); });

  /* Nagib kartica usluga */
  if (!reduce && matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (ev) {
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    /* Magnetni gumb */
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (ev) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((ev.clientX - r.left - r.width / 2) * .18).toFixed(1) + "px," + ((ev.clientY - r.top - r.height / 2) * .3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* Radno vrijeme: danas */
  var H = { 1: [13, 19.5], 2: [7, 13.5], 3: [13, 19.5], 4: [7, 13.5], 5: [7, 13.5] };
  var DN = ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"];
  function fmt(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ":" + (m < 10 ? "0" : "") + m; }
  var now = new Date(), d = now.getDay(), hr = now.getHours() + now.getMinutes() / 60;
  $$(".row[data-day]").forEach(function (r) { if (+r.getAttribute("data-day") === d) r.classList.add("is-today"); });
  var card = $("[data-today]");
  if (card) {
    var th = $(".t-h", card), ts = $(".t-s", card), st = $(".st", card);
    var t = H[d];
    if (t && hr >= t[0] && hr < t[1]) {
      th.textContent = "Danas " + fmt(t[0]) + "–" + fmt(t[1]);
      ts.textContent = "Sada radimo"; st.classList.add("open");
    } else {
      var nd = d, nx = null, add = 0;
      if (t && hr < t[0]) nx = d; else { for (var i = 1; i <= 7; i++) { nd = (d + i) % 7; if (H[nd]) { nx = nd; add = i; break; } } }
      th.textContent = (nx === d ? "Danas" : add === 1 ? "Sutra" : DN[nx].charAt(0).toUpperCase() + DN[nx].slice(1)) + " od " + fmt(H[nx][0]);
      ts.textContent = "Sada zatvoreno";
    }
  }

  /* Sadržaj usluga prati skrolanje */
  var toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var map = {};
    toc.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var sio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) { toc.forEach(function (a) { a.classList.remove("cur"); }); map[e.target.id].classList.add("cur"); }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$(".area[id]").forEach(function (s) { sio.observe(s); });
  }

  /* Obrazac -> pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-pošta"], ["service", "Razlog dolaska"], ["time", "Odgovara mi"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za termin – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice ordinacije");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
