/* OPG Cecelja Šimun · skripta stranice (prijedlog) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    var close = function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* zaglavlje se smanjuje + paralaksa slika (jedan rAF, pasivni scroll) */
  var nav = $(".nav"), ticking = false;
  var par = reduce ? [] : $$("[data-parallax]");
  function onScroll() {
    if (nav) nav.classList.toggle("small", window.pageYOffset > 30);
    par.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = "translateY(" + (p * -46 - 24).toFixed(1) + "px)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* današnji dan u tablici radnog vremena */
  var today = new Date().getDay();
  $$("[data-hours] tr").forEach(function (tr) { if (+tr.dataset.day === today) tr.classList.add("today"); });

  /* SVG crtež cvijeća (po uzoru na logotip): duljina svakog poteza za stroke-dashoffset */
  $$(".doodle .st").forEach(function (p) {
    if (p.getTotalLength) { try { p.style.setProperty("--l", Math.ceil(p.getTotalLength() + 2)); } catch (e) {} }
  });
  $$("[data-tl]").forEach(function (tl) {
    var p = $(".draw", tl);
    if (p && p.getTotalLength) tl.style.setProperty("--len", Math.ceil(p.getTotalLength() * 1.3));
  });

  /* brojači */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1500, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    el.textContent = 0;
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = to; }, dur + 400);
  }

  /* naslov heroja i crtež: odmah pri učitavanju */
  var heroNow = $$(".hero h1 [data-anim], .hero .arch, .hero .doodle");
  $$(".hero h1 [data-anim]").forEach(function (el) { el.style.transitionDelay = (0.1 + (el.dataset.d || 0) * 0.11) + "s"; });
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroNow.forEach(function (el) { el.classList.add("in"); }); }); });

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").filter(function (el) { return heroNow.indexOf(el) < 0; });
  targets.forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var counters = $$("[data-count]"), tls = $$("[data-tl]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.concat(tls).forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.concat(tls).forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* magnetni gumbi i nagib kartica (samo miš) */
  if (fine && !reduce) {
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* galerija – povećanje */
  var lb = $(".lb"), gal = $("[data-gal]");
  if (lb && gal) {
    var imgs = $$("img", gal), cur = 0, big = $("img", lb), last = null;
    var show = function (i) { cur = (i + imgs.length) % imgs.length; big.src = imgs[cur].src; big.alt = imgs[cur].alt; };
    var shut = function () { lb.classList.remove("open"); if (last) last.focus(); };
    $$("button", gal).forEach(function (b, i) { b.addEventListener("click", function () { last = b; show(i); lb.classList.add("open"); $(".x", lb).focus(); }); });
    $(".x", lb).addEventListener("click", shut);
    $(".pv", lb).addEventListener("click", function () { show(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) shut(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") shut(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["interest", "Zanima me"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("interest") || "rasadnik") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice OPG Cecelja Šimun");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
