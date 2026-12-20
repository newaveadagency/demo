/* Cvjećarnica Dalia – demo. Bez vanjskih skripti. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* zaglavlje se smanjuje */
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

  /* duljina stabljike za SVG crtanje */
  $$(".stem path").forEach(function (p) {
    try { var l = Math.ceil(p.getTotalLength()) + 10; p.parentNode.style.setProperty("--len", l); } catch (e) {}
  });

  /* otkrivanje pri skrolanju */
  function show(el) {
    var d = parseFloat(el.getAttribute("data-d") || 0);
    setTimeout(function () { el.classList.add("in"); if (el.hasAttribute("data-count")) count(el); }, reduce ? 0 : d * 110);
  }
  var items = $$("[data-anim], [data-anim-stem]");
  if (!("IntersectionObserver" in window) || reduce) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) {
      if (el.closest(".hero")) { show(el); } else { io.observe(el); }
    });
  }

  /* brojači */
  function fmt(v, dec) { return dec ? v.toFixed(dec).replace(".", ",") : Math.round(v).toLocaleString("hr-HR"); }
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = "1";
    var to = parseFloat(el.getAttribute("data-count")), dec = parseInt(el.getAttribute("data-dec") || 0, 10);
    if (reduce) { el.textContent = fmt(to, dec); return; }
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * k, dec);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (el) { co.observe(el); });
  }

  /* paralaksa */
  var px = $$("[data-parallax]");
  if (px.length && !reduce) {
    var ticking = false;
    function para() {
      var vh = window.innerHeight;
      px.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var f = parseFloat(img.getAttribute("data-parallax"));
        img.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -f).toFixed(1) + "px,0)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    para();
  }

  /* nagib kartica i magnetni gumbi */
  if (fine && !reduce) {
    $$("[data-anim='tilt']").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* otvoreno / zatvoreno (Europe/Zagreb) i današnji dan */
  var hours = { 1: [480, 1170], 2: [480, 1170], 3: [480, 1170], 4: [480, 1170], 5: [480, 1170], 6: [480, 840], 0: null };
  try {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var map = {}; parts.forEach(function (p) { map[p.type] = p.value; });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
    var min = parseInt(map.hour, 10) % 24 * 60 + parseInt(map.minute, 10);
    var h = hours[day], open = !!(h && min >= h[0] && min < h[1]);
    $$("[data-open]").forEach(function (s) {
      s.classList.toggle("open", open);
      var t = $(".st-txt", s);
      if (t) t.textContent = open ? "Sada otvoreno · Osječka 8A, Valpovo" : "Sada zatvoreno · Osječka 8A, Valpovo";
    });
    $$("[data-hours] tr").forEach(function (tr) { if (parseInt(tr.getAttribute("data-day"), 10) === day) tr.classList.add("today"); });
  } catch (e) {}

  /* galerija – lightbox */
  var lb = $(".lb"), shots = $$(".gal button"), cur = 0;
  function openLb(i) {
    if (!lb || !shots.length) return; cur = (i + shots.length) % shots.length;
    var im = $("img", shots[cur]), big = $("img", lb);
    big.src = shots[cur].getAttribute("data-full"); big.alt = im.alt;
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false"); $(".x", lb).focus();
  }
  function closeLb() { lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); if (shots[cur]) shots[cur].focus(); }
  shots.forEach(function (b, i) { b.setAttribute("aria-label", "Povećaj: " + $("img", b).alt); b.addEventListener("click", function () { openLb(i); }); });
  if (lb) {
    $(".x", lb).addEventListener("click", closeLb);
    $(".pv", lb).addEventListener("click", function () { openLb(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { openLb(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") openLb(cur - 1); else if (e.key === "ArrowRight") openLb(cur + 1);
    });
  }

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["occasion", "Prigoda"], ["date", "Datum"], ["message", "Želje"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za buket – " + (f.get("occasion") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
