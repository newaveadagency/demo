/* Stolarija Jurak – animacije, galerija i obrazac (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScrollNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* 2. Škure na prozoru u heroju se otvaraju */
  var win = $("#prozor");
  if (win) setTimeout(function () { win.classList.add("open"); }, reduce ? 0 : 250);

  /* 3. Otkrivanje pri skrolanju (fade-up, maska retka, clip-path, letvice drva) */
  var els = $$("[data-anim]");
  function show(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
    if (el.hasAttribute("data-count")) count(el);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var groups = new Map();
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        (groups.get(e.target) || []).forEach(show);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (el) {
      if (el.closest(".hero, .phero")) { setTimeout(function () { show(el); }, 120); return; }
      var k = el.getAttribute("data-anim");
      /* maskirani i odrezani elementi nemaju vidljivu površinu, pa pratimo roditelja */
      var trg = (k === "line" || k === "clip" || k === "draw") ? (el.closest("svg") || el).parentNode : el;
      if (!groups.has(trg)) { groups.set(trg, []); io.observe(trg); }
      groups.get(trg).push(el);
    });
  }

  /* 4. Vremenska crta: SVG linija se iscrtava (stroke-dashoffset u CSS-u, pathLength=1) */

  /* 5. Brojači (1994, 70 m², 300 m², 2017) */
  function count(el) {
    if (reduce || el.dataset.done) return;
    el.dataset.done = "1";
    var end = parseInt(el.getAttribute("data-count"), 10), start = end > 1000 ? end - 60 : 0, t0 = null, dur = 1600;
    var txtNode = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
    if (!txtNode) return;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      txtNode.nodeValue = String(Math.round(start + (end - start) * e));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(function () { txtNode.nodeValue = String(end); }, dur + 400);
  }

  /* 6. Paralaksa fotografija (Vuglec Breg) */
  var par = $$("[data-par]");
  if (par.length && !reduce) {
    var ticking = false;
    var upd = function () {
      var vh = window.innerHeight;
      par.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = "scale(1.12) translateY(" + (k * -18).toFixed(1) + "px)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* 7. Mikrointerakcije: nagib kartice i magnetni gumb */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 6).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".hero .btn, .ctaband .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* 8. Galerija: filtri i povećanje */
  var gal = $("#galerija");
  if (gal) {
    var figs = $$("figure", gal), btns = $$(".filters button");
    var setF = function (f) {
      btns.forEach(function (b) { var on = b.dataset.f === f; b.classList.toggle("act", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      figs.forEach(function (fg) { fg.classList.toggle("hide", f !== "sve" && fg.dataset.cat !== f); });
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { setF(b.dataset.f); }); });
    var q = (location.search.match(/[?&]f=([a-z]+)/) || [])[1];
    if (q && btns.some(function (b) { return b.dataset.f === q; })) setF(q);

    var lb = document.createElement("div"), cur = 0;
    lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Povećana fotografija");
    lb.innerHTML = '<button class="x" aria-label="Zatvori">×</button><button class="pv" aria-label="Prethodna">‹</button><img alt=""><button class="nx" aria-label="Sljedeća">›</button><p></p>';
    document.body.appendChild(lb);
    var vis = function () { return figs.filter(function (f) { return !f.classList.contains("hide"); }); };
    var open = function (i) {
      var v = vis(); cur = (i + v.length) % v.length;
      var im = $("img", v[cur]);
      $("img", lb).src = im.src; $("img", lb).alt = im.alt; $("p", lb).textContent = im.alt;
      lb.classList.add("on"); $(".x", lb).focus();
    };
    var close = function () { lb.classList.remove("on"); var v = vis(); if (v[cur]) v[cur].focus(); };
    figs.forEach(function (f) {
      f.addEventListener("click", function () { open(vis().indexOf(f)); });
      f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(vis().indexOf(f)); } });
    });
    $(".x", lb).addEventListener("click", close);
    $(".pv", lb).addEventListener("click", function () { open(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { open(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") open(cur - 1); else if (e.key === "ArrowRight") open(cur + 1);
    });
  }

  /* 9. Obrazac za upit otvara pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["mjesto", "Mjesto"], ["vrsta", "Što trebam"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("vrsta") || "izrada") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano sa stranice stolarijajurak.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
