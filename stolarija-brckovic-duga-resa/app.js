/* Stolarija Brcković – animacije, galerija i obrazac (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onNav, { passive: true });
  onNav();

  /* 2. Brojač (npr. 50000 isporučenih proizvoda) */
  function count(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    var end = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 1600;
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
    if (reduce) { el.textContent = fmt(end); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 3. Otkrivanje pri skrolanju: fade-up, maska retka naslova, clip-path za slike; SVG linija procesa */
  var els = $$("[data-anim]");
  function show(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(show);
    $$(".steps").forEach(function (s) { s.classList.add("drawn"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sibs = el.parentNode ? $$(":scope > [data-anim]", el.parentNode) : [];
        var i = Math.max(0, sibs.indexOf(el));
        setTimeout(function () { show(el); }, Math.min(i, 6) * 90);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) {
      /* retci naslova su skriveni maskom (overflow), pa ih otkrivamo odmah nakon učitavanja */
      if (el.getAttribute("data-anim") === "line") { setTimeout(function () { show(el); }, 150); return; }
      io.observe(el);
    });
    var so = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("drawn"); so.unobserve(e.target); } });
    }, { threshold: 0.3 });
    $$(".steps").forEach(function (s) { so.observe(s); });
  }

  /* 4. Paralaksa fotografije u sekciji „Naša priča” */
  var par = $$(".par img");
  if (par.length && !reduce) {
    var ticking = false;
    var upd = function () {
      par.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = "translateY(" + (p * -40).toFixed(1) + "px) scale(1.12)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* 5. Magnetni gumbi i nagib kartica (samo miš) */
  var fine = window.matchMedia && window.matchMedia("(pointer:fine)").matches;
  if (fine && !reduce) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 6. Galerija: filtri i povećanje (←, →, Esc) */
  var items = $$(".gallery .g");
  if (items.length) {
    var btns = $$(".filters button");
    var setF = function (f) {
      btns.forEach(function (b) { b.classList.toggle("on", b.dataset.f === f); });
      items.forEach(function (it) { it.classList.toggle("off", f !== "sve" && it.dataset.cat !== f); });
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { setF(b.dataset.f); }); });
    var q = (location.search.match(/[?&]f=([a-z]+)/) || [])[1];
    if (q && btns.some(function (b) { return b.dataset.f === q; })) setF(q);

    var lb = $("#lb"), lbImg = $("img", lb), lbCap = $("figcaption", lb), cur = 0, last = null;
    var vis = function () { return items.filter(function (it) { return !it.classList.contains("off"); }); };
    var open = function (it) {
      var v = vis(); cur = v.indexOf(it);
      var img = $("img", it);
      lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = $("figcaption", it).textContent;
      lb.hidden = false; document.body.style.overflow = "hidden"; $(".lb-x", lb).focus();
    };
    var close = function () { lb.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); };
    var go = function (d) { var v = vis(); cur = (cur + d + v.length) % v.length; open(v[cur]); };
    items.forEach(function (it) { $(".g-btn", it).addEventListener("click", function (e) { last = e.currentTarget; open(it); }); });
    $(".lb-x", lb).addEventListener("click", close);
    $(".lb-p", lb).addEventListener("click", function () { go(-1); });
    $(".lb-n", lb).addEventListener("click", function () { go(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") go(-1); else if (e.key === "ArrowRight") go(1);
    });
  }

  /* 7. Obrazac za upit slaže pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["place", "Mjesto"], ["service", "Vrsta posla"], ["message", "Opis"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("service") || "stolarija") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Stolarije Brcković");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
