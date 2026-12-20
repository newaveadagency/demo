/* Konoba sv. Roko – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.ROKO_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
      $(".hd").classList.toggle("solid", o);
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* hero naslov: riječi izlaze iz maske odmah (CSS prijelaz) */
  var chars = $$('[data-anim="char"]');
  requestAnimationFrame(function () { setTimeout(function () { chars.forEach(function (el) { el.classList.add("in"); }); }, 60); });

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "char"; });
  var draws = $$("[data-draw]");
  draws.forEach(function (svg) { $$("path", svg).forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} }); });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    draws.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    items.concat(draws).forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    });
  }

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), dec = parseInt(el.getAttribute("data-dec") || "0", 10), t0 = null, dur = 1500;
    function fmt(v) { return v.toFixed(dec).replace(".", ","); }
    if (reduce) { el.textContent = fmt(to); return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje, traka napretka, paralaksa, vodoravna galerija */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), par2 = $$("[data-par2]");
  var hg = $(".hgal"), track = hg && $(".hgal-track", hg), ticking = false;
  function desk() { return window.innerWidth > 900; }
  function sizeGal() {
    if (!hg || !track) return;
    if (!desk() || reduce) { hg.style.height = ""; track.style.transform = ""; return; }
    var extra = Math.max(0, track.scrollWidth - window.innerWidth + 56);
    hg.style.height = (window.innerHeight + extra) + "px";
  }
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par && y < innerHeight * 1.2) par.style.transform = "translate3d(0," + (y * 0.28) + "px,0) scale(1.04)";
      par2.forEach(function (im) { var r = im.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) im.style.transform = "translate3d(0," + (-(r.top + r.height / 2 - innerHeight / 2) * 0.08 - r.height * 0.07) + "px,0)"; });
      if (hg && track && desk()) {
        var r = hg.getBoundingClientRect(), total = hg.offsetHeight - innerHeight;
        var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        track.style.transform = "translate3d(" + (-p * Math.max(0, track.scrollWidth - innerWidth + 56)) + "px,0,0)";
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", function () { sizeGal(); onScroll(); });
  window.addEventListener("load", function () { sizeGal(); onScroll(); });
  sizeGal(); onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    /* nagib kartica jela */
    $$(".dish:not(.big), .act, .fact").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, yy = (e.clientY - r.top) / r.height - .5; c.style.transform = "perspective(700px) rotateY(" + (x * 7) + "deg) rotateX(" + (-yy * 7) + "deg) translateY(-4px)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* obrazac: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["type", "Upit za"], ["date", "Datum"], ["guests", "Broj osoba"], ["nights", "Broj noćenja"], ["message", "Poruka"]].forEach(function (k) { var v = f.get(k[0]); if (v && v !== "0") body.push(k[1] + ": " + v); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + f.get("type") + " – " + f.get("date") + ", " + f.get("guests") + " os.") + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Konobe sv. Roko");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
