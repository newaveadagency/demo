/* OPG Marko Jurić · skripta stranice (prijedlog) */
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

  /* zaglavlje se smanjuje + paralaksa (jedan rAF, pasivni scroll) */
  var nav = $(".nav"), ticking = false;
  var par = reduce ? [] : $$("[data-parallax]"), fl = reduce ? [] : $$("[data-float]");
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    par.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = "translateY(" + (p * -40 - 20).toFixed(1) + "px)";
    });
    fl.forEach(function (s) {
      var k = parseFloat(s.dataset.float) || 1, base = s.dataset.base || (s.dataset.base = s.style.transform || "");
      s.style.transform = "translateY(" + (y * k * -0.12).toFixed(1) + "px) " + base;
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* radno vrijeme (Facebook stranica): pon–sub 7–19, ned 7–13 */
  var H = { 0: [7, 13], 1: [7, 19], 2: [7, 19], 3: [7, 19], 4: [7, 19], 5: [7, 19], 6: [7, 19] };
  var now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  $$("[data-hours] tr").forEach(function (tr) { if (+tr.dataset.day === d) tr.classList.add("today"); });
  $$("[data-open]").forEach(function (el) {
    var txt = $(".txt", el), t = H[d];
    if (t && h >= t[0] && h < t[1]) { txt.textContent = "Sada radimo · do " + t[1] + ":00"; return; }
    el.classList.add("closed");
    var nd = d, guard = 0;
    if (!t || h >= t[1]) { nd = (d + 1) % 7; while (!H[nd] && guard++ < 7) nd = (nd + 1) % 7; }
    var names = ["nedjelju", "ponedjeljak", "utorak", "srijedu", "četvrtak", "petak", "subotu"];
    txt.textContent = "Sada ne radimo · " + (nd === d ? "otvaramo u " + H[nd][0] + ":00" : (nd === (d + 1) % 7 ? "sutra od " : "u " + names[nd] + " od ") + H[nd][0] + ":00");
  });

  /* brojači */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1600, t0 = null, from = 0;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    el.textContent = from;
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = to; }, dur + 400);
  }

  /* naslov heroja: riječi izranjaju odmah pri učitavanju (bez IntersectionObservera – Safari) */
  var heroWords = $$(".hero h1 [data-anim]");
  heroWords.forEach(function (el) { el.style.transitionDelay = (0.15 + (el.dataset.d || 0) * 0.12) + "s"; });
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroWords.forEach(function (el) { el.classList.add("in"); }); }); });

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").filter(function (el) { return heroWords.indexOf(el) < 0; });
  targets.forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var counters = $$("[data-count]"), tls = $$("[data-tl]").concat($$("[data-sprout]"));
  $$("[data-sprout] .draw").forEach(function (p) { if (p.getTotalLength) p.style.setProperty("--len", Math.ceil(p.getTotalLength() + 2)); });
  tls.forEach(function (tl) {
    if (tl.hasAttribute("data-sprout")) return;
    var p = $(".draw", tl);
    if (p && p.getTotalLength) tl.style.setProperty("--len", Math.ceil(p.getTotalLength() * 1.2));
  });
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    tls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    tls.forEach(function (el) { io.observe(el); });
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
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 6).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg) translateY(-4px)";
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
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Zanima me"], ["qty", "Okvirna količina"], ["date", "Kada bih došao/la"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice OPG Marko Jurić");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
