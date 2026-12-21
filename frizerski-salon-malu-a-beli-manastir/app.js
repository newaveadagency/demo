/* Frizerski salon MaLu A – demo. Bez vanjskih skripti. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. zaglavlje se smanjuje */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("small", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljina luka za SVG crtanje */
  $$(".ring .arc").forEach(function (p) {
    try { p.closest("svg").style.setProperty("--len", Math.ceil(p.getTotalLength()) + 4); } catch (e) {}
  });

  /* 2. otkrivanje: maska naslova, fade-up, clip-path, scale, crtanje */
  function show(el) {
    var d = parseFloat(el.getAttribute("data-d") || 0);
    setTimeout(function () { el.classList.add("in"); }, reduce ? 0 : d * 120);
  }
  var items = $$("[data-anim]");
  if (!("IntersectionObserver" in window) || reduce) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) {
      if (el.closest(".hero") || el.closest(".page-hero")) { show(el); } else { io.observe(el); }
    });
  }

  /* 3. brojači */
  function fmt(v, dec) { return dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v)); }
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = "1";
    var to = parseFloat(el.getAttribute("data-count")), dec = parseInt(el.getAttribute("data-dec") || 0, 10);
    var from = to > 1000 ? to - 40 : 0;
    if (reduce) { el.textContent = fmt(to, dec); return; }
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * k, dec);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var co = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* 4. paralaksa fotografija */
  var px = $$("[data-parallax]");
  if (px.length && !reduce) {
    var ticking = false;
    var para = function () {
      var vh = window.innerHeight;
      px.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var f = parseFloat(img.getAttribute("data-parallax"));
        img.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -f).toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    para();
  }

  /* 5. magnetni gumbi i nagib kartica */
  if (fine && !reduce) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 5).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 6. radno vrijeme: danas + otvoreno/zatvoreno */
  var H = { 1: [8, 17], 2: [7, 14], 3: [7, 14], 4: [7, 14], 5: [8, 17], 6: [7, 13], 0: null };
  var now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  $$("[data-hours] tr").forEach(function (tr) { if (parseInt(tr.getAttribute("data-day"), 10) === day) tr.classList.add("today"); });
  var st = $("[data-open]");
  if (st) {
    var t = H[day], txt = $(".st-txt", st);
    if (t && h >= t[0] && h < t[1]) { st.classList.add("open"); if (txt) txt.textContent = "Sada otvoreno · do " + t[1] + ":00 · Trg slobode 33"; }
    else if (txt) {
      var nd = day, add = 0, nx;
      do { nd = (nd + 1) % 7; add++; nx = H[nd]; } while (!nx && add < 7);
      var opensToday = t && h < t[0];
      var names = ["nedjelju", "ponedjeljak", "utorak", "srijedu", "četvrtak", "petak", "subotu"];
      txt.textContent = "Zatvoreno · otvaramo " + (opensToday ? "danas u " + t[0] + ":00" : (add === 1 ? "sutra" : "u " + names[nd]) + " u " + nx[0] + ":00");
    }
  }

  /* galerija – lightbox */
  var lb = $(".lb"), links = $$(".gal a"), cur = 0;
  function openLb(i) { cur = (i + links.length) % links.length; var im = $("img", lb); im.src = links[cur].getAttribute("href"); im.alt = $("img", links[cur]).alt; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); }
  function closeLb() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); }
  if (lb && links.length) {
    links.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); openLb(i); }); });
    $(".x", lb).addEventListener("click", closeLb);
    $(".pv", lb).addEventListener("click", function () { openLb(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { openLb(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") openLb(cur - 1); if (e.key === "ArrowRight") openLb(cur + 1);
    });
  }

  /* obrazac – priprema e-poštu (mailto) */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Usluga"], ["date", "Željeni dan"], ["time", "Dio dana"], ["message", "Napomena"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin – " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
