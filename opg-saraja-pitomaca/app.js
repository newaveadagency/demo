/* OPG Matija Saraja – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.SARAJA_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 1) otkrivanje pri skrolanju (fade-up, clip-path, kinetičke riječi u naslovu) */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    });
  }

  /* 2) zaglavlje se smanjuje, traka napretka, 3) paralaksa slike, 4) vodoravna galerija vođena skrolom, 5) SVG loza se crta */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), hz = $("[data-hz]"), track = hz ? $(".hz-track", hz) : null;
  var draw = $("[data-draw]"), drawLen = 0, ticking = false;
  if (draw) { try { drawLen = draw.getTotalLength(); draw.style.strokeDasharray = drawLen; draw.style.strokeDashoffset = reduce ? 0 : drawLen; } catch (e) {} }

  function sizeHz() {
    if (!hz || !track) return;
    var stat = reduce || innerWidth <= 760 || innerHeight > 1100;
    hz.classList.toggle("hz-static", stat);
    if (stat) { hz.style.height = ""; track.style.transform = ""; return; }
    var extra = Math.max(0, track.scrollWidth - innerWidth + 48);
    hz.style.height = (innerHeight + extra) + "px";
  }

  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 30);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) { var r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.12 - 30) + "px,0)"; }
      if (hz && track && !hz.classList.contains("hz-static")) {
        var hr = hz.getBoundingClientRect(), span = hz.offsetHeight - innerHeight;
        var p = span > 0 ? Math.min(1, Math.max(0, -hr.top / span)) : 0;
        track.style.transform = "translate3d(" + (-p * Math.max(0, track.scrollWidth - innerWidth + 48)) + "px,0,0)";
      }
      if (draw && drawLen) {
        var box = draw.ownerSVGElement.getBoundingClientRect();
        var q = Math.min(1, Math.max(0, (innerHeight * 0.8 - box.top) / box.height));
        draw.style.strokeDashoffset = drawLen * (1 - q);
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", function () { sizeHz(); onScroll(); });
  window.addEventListener("load", function () { sizeHz(); onScroll(); });
  sizeHz(); onScroll();

  /* 6) magnetni gumbi i 7) nagib kartica (samo miš) */
  if (!reduce && hover) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, yy = (e.clientY - r.top) / r.height - 0.5; c.style.transform = "perspective(900px) rotateY(" + (x * 6) + "deg) rotateX(" + (-yy * 6) + "deg)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* povećanje fotografija u galeriji */
  var lb = $(".lb"), shots = $$("[data-lb]"), cur = 0;
  if (lb && shots.length) {
    var im = $("img", lb), cap = $("p", lb), last = null;
    var show = function (i) { cur = (i + shots.length) % shots.length; im.src = shots[cur].getAttribute("data-lb"); im.alt = $("img", shots[cur]).alt; cap.textContent = shots[cur].getAttribute("data-cap") || ""; };
    var close = function () { lb.classList.remove("open"); if (last) last.focus(); };
    shots.forEach(function (s, i) { s.addEventListener("click", function () { last = s; show(i); lb.classList.add("open"); $(".x", lb).focus(); }); });
    $(".x", lb).addEventListener("click", close);
    $(".pv", lb).addEventListener("click", function () { show(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* obrazac za upit: slaže pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Zanima me"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("service") || "vino") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
