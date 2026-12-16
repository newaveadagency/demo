/* Dekarbonizacija – Mr.Mcoding, Knin · skripta stranice (prijedlog) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* zaglavlje se smanjuje + paralaksa + zupčanik u logotipu se okreće sa skrolom */
  var nav = $(".nav"), par = $$("[data-parallax]"), gears = $$(".nav .gear"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) {
      gears.forEach(function (g) { g.style.transform = "rotate(" + (y * 0.25).toFixed(1) + "deg)"; });
      par.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.06;
        if (r.bottom > 0 && r.top < innerHeight) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1) + "px,0) scale(1.12)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači (decimalni zarez: data-count="4.7" data-dec="1") */
  function fmt(v, dec) { return v.toFixed(dec).replace(".", ","); }
  function count(el) {
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), dur = 1700, t0 = null;
    if (reduce) { el.textContent = fmt(to, dec); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * e, dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = fmt(to, dec); }, dur + 400);
  }

  /* otkrivanje pri skrolanju, crta kroz korake, kazaljka, demo animacije */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.12) + "s"; });
  var targets = $$("[data-anim]"), counters = $$("[data-count]"), once = $$("[data-steps],[data-gauge]"), demos = $$("[data-demo]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = fmt(+el.dataset.count, +(el.dataset.dec || 0)); });
    once.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
    var oo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(e.target.hasAttribute("data-gauge") ? "go" : "in");
        oo.unobserve(e.target);
      });
    }, { threshold: 0.4 });
    once.forEach(function (el) { oo.observe(el); });
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("run", e.isIntersecting); });
    }, { threshold: 0.3 });
    demos.forEach(function (el) { dio.observe(el); });
  }
  /* hero: redovi naslova su skriveni ispod maske, pa ih ne čekamo na IntersectionObserver */
  var heroEls = $$(".hero [data-anim], .phero [data-anim]");
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }); });
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    $$(".hero .btn, .phero .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* radno vrijeme uživo: pon–sub 8–21 (Europe/Zagreb) */
  try {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var di = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(g("weekday")), h = +g("hour") + g("minute") / 60;
    var open = di > -1 && di < 6 && h >= 8 && h < 21;
    var txt = open ? "Sada radimo · do 21 h" : (di < 6 && h < 8 ? "Danas od 8 h" : (di === 5 || di === 6 ? "Ponovno u ponedjeljak od 8 h" : "Sutra od 8 h"));
    $$("[data-open]").forEach(function (el) { el.classList.toggle("open", open); el.textContent = txt; });
    $$("[data-day]").forEach(function (li) { if (+li.dataset.day === di) li.classList.add("today"); });
  } catch (e) {}

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime"], ["tel", "Telefon"], ["vozilo", "Vozilo"], ["usluga", "Usluga"], ["dan", "Željeni dan"], ["poruka", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Upit: " + (f.get("usluga") || "termin") + " – " + f.get("ime");
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent("Upit s web stranice\n\n" + body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
