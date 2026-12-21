/* Stolarski obrt Woody – demo. Bez vanjskih skripti. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. zaglavlje se smanjuje */
  var hdr = $(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 2. ulazak heroja (redovi ispod maske) – odmah pri učitavanju */
  $$(".hero [data-anim], .hero-art [data-anim], .page-hero [data-anim]").forEach(function (el, i) {
    setTimeout(function () { el.classList.add("in"); }, reduce ? 0 : 120 + i * 120);
  });

  /* 3. otkrivanje pri skrolanju (fade-up, clip-path) */
  var rest = $$("[data-anim]").filter(function (el) { return !el.classList.contains("in"); });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentNode ? $$(":scope > [data-anim]", el.parentNode) : [];
        var d = Math.max(0, sib.indexOf(el)) % 6 * 90;
        setTimeout(function () { el.classList.add("in"); }, d);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rest.forEach(function (el) { io.observe(el); });
  } else { rest.forEach(function (el) { el.classList.add("in"); }); }

  /* 4. brojači */
  function count(el) {
    var to = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if (cs.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    cs.forEach(function (c) { co.observe(c); });
  }

  /* 5. SVG crtanje stepenica (stroke-dashoffset) */
  $$("path.draw").forEach(function (p) {
    if (reduce || !p.getTotalLength) return;
    var L = p.getTotalLength();
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    var sec = p.closest("section");
    function upd() {
      var r = sec.getBoundingClientRect(), vh = window.innerHeight;
      var k = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.6)));
      p.style.strokeDashoffset = L * (1 - k);
    }
    window.addEventListener("scroll", upd, { passive: true }); upd();
  });

  /* 6. paralaksa fotografije u heroju */
  var px = $("[data-parallax]");
  if (px && !reduce) {
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        px.style.transform = "translate3d(0," + (-y * 0.08) + "px,0)";
        tick = false;
      });
    }, { passive: true });
  }

  /* 7. magnetni gumbi i nagib kartica (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 6) + "deg) rotateX(" + (-y * 6) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 8. obrazac upita -> pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["vrsta", "Što trebam"], ["mjesto", "Mjesto"], ["opis", "Opis i mjere"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("vrsta") || "stolarija") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Stolarski obrt Woody");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });

  /* 9. galerija: filtri + povećanje */
  var gal = $(".gal");
  if (gal) {
    var figs = $$("figure", gal), btns = $$(".filters button");
    function filt(k) {
      btns.forEach(function (b) { b.classList.toggle("on", b.dataset.f === k); });
      figs.forEach(function (f) { f.classList.toggle("hide", k !== "sve" && f.dataset.cat !== k); });
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { filt(b.dataset.f); }); });
    var q = (location.search.match(/[?&]f=([a-z]+)/) || [])[1];
    if (q && btns.some(function (b) { return b.dataset.f === q; })) filt(q);

    var lb = $(".lb"), li = $("img", lb), lp = $("p", lb), cur = 0;
    function vis() { return figs.filter(function (f) { return !f.classList.contains("hide"); }); }
    function show(i) {
      var v = vis(); cur = (i + v.length) % v.length;
      var im = $("img", v[cur]); li.src = im.src; li.alt = im.alt; lp.textContent = im.alt;
    }
    figs.forEach(function (f) {
      f.tabIndex = 0;
      function open() { show(vis().indexOf(f)); lb.classList.add("open"); $(".x", lb).focus(); }
      f.addEventListener("click", open);
      f.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
    });
    function close() { lb.classList.remove("open"); }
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
})();
