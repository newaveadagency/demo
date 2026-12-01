/* Vulkanizer Zadar · Kožino – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* duljina SVG linija za crtanje */
  $$("[data-anim='draw'] .draw").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength() + 4)); } catch (e) {}
  });

  /* zaglavlje se smanjuje, paralaksa fotografija, guma se okreće sa skrolanjem */
  var nav = $(".nav"), par = $$("[data-parallax]"), spins = $$("[data-spin]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) {
      par.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = "translate3d(0," + (p * -40 - 30).toFixed(1) + "px,0)";
      });
      spins.forEach(function (g) {
        g.style.transformOrigin = "150px 150px";
        g.style.transform = "rotate(" + (y * 0.25).toFixed(1) + "deg)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* brojač */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1400, t0 = null;
    if (reduce) { el.textContent = String(to); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step); else el.textContent = String(to);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }

  /* pilon: slova se pale jedno za drugim, kao natpis uz cestu */
  var pylon = $(".pylon");
  if (pylon) {
    var letters = $$(".letters span", pylon);
    if (reduce) { pylon.classList.add("lit"); }
    else {
      letters.forEach(function (s, i) {
        s.style.transition = "color .25s " + (0.6 + i * 0.11).toFixed(2) + "s, text-shadow .25s " + (0.6 + i * 0.11).toFixed(2) + "s";
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () { pylon.classList.add("lit"); }); });
    }
  }

  /* otkrivanje: hero odmah pri učitavanju (bez IntersectionObservera – Safari),
     ostalo pri skrolanju */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var heroEls = $$(".hero [data-anim], .page-hero [data-anim]");
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }); });
  var targets = $$("[data-anim]").filter(function (el) { return heroEls.indexOf(el) < 0; }), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = el.dataset.count; });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* magnetni gumb */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* obrazac – lokacija s karte i SMS poruka (sms:) */
  $$("form.lead-form").forEach(function (fm) {
    var geoBtn = $("[data-geo]", fm), out = $("[data-geo-out]", fm), loc = fm.elements.lokacija;
    if (geoBtn) {
      if (!("geolocation" in navigator)) geoBtn.hidden = true;
      geoBtn.addEventListener("click", function () {
        out.textContent = "Tražim lokaciju…";
        navigator.geolocation.getCurrentPosition(function (p) {
          var link = "https://maps.google.com/?q=" + p.coords.latitude.toFixed(5) + "," + p.coords.longitude.toFixed(5);
          loc.value = (loc.value ? loc.value + " – " : "") + link;
          out.textContent = "Lokacija je dodana u poruku.";
        }, function () { out.textContent = "Lokacija nije dostupna. Upišite gdje ste (cesta, smjer, mjesto)."; }, { enableHighAccuracy: true, timeout: 10000 });
      });
    }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), lines = [];
      [["usluga", ""], ["vozilo", "Vozilo"], ["lokacija", "Lokacija"], ["dimenzija", "Guma"], ["poruka", "Napomena"], ["ime", "Ime"]].forEach(function (k) {
        var v = f.get(k[0]); if (v) lines.push(k[1] ? k[1] + ": " + v : v);
      });
      location.href = "sms:" + fm.dataset.sms + "?&body=" + encodeURIComponent("Dobar dan, " + lines.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
