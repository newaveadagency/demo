/* Optika Šarić – skripta stranice (demo) */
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

  /* zaglavlje se smanjuje + paralaksa + crta vremenske linije */
  var nav = $(".nav"), par = $$("[data-parallax]"), tl = $(".timeline"), tlLine = $(".tl-bar i"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (el) {
      var r = el.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.06;
      if (r.bottom > 0 && r.top < vh) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + "px,0) scale(1.12)";
    });
    if (tl && tlLine) {
      var r = tl.getBoundingClientRect();
      var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / r.height));
      tlLine.style.transform = "scaleY(" + p.toFixed(3) + ")";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseInt(el.dataset.count, 10), from = to > 1000 ? to - 60 : 0, dur = 1400, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var targets = $$("[data-anim]"), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
    /* sigurnosna mreža: sve što je već u vidnom polju odmah prikaži */
    setTimeout(function () {
      targets.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    }, 1200);
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* otvoreno / zatvoreno (Europe/Zagreb) */
  function nowZg() {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    return { d: g("weekday"), h: (+g("hour") % 24) + g("minute") / 60 };
  }
  $$("[data-open]").forEach(function (el) {
    try {
      var n = nowZg(), spec = el.dataset.open, open = false, until = "";
      var wk = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(n.d) > -1, sat = n.d === "Sat";
      if (spec === "retina") {
        var to = n.d === "Wed" ? 19 : 16;
        open = wk && n.h >= 8 && n.h < to; until = to;
      } else {
        var m = /wk:([\d.]+)-([\d.]+);sat:([\d.]+)-([\d.]+)/.exec(spec);
        if (m) {
          if (wk) { open = n.h >= +m[1] && n.h < +m[2]; until = m[2]; }
          if (sat) { open = n.h >= +m[3] && n.h < +m[4]; until = m[4]; }
        }
      }
      var fmt = function (h) { h = +h; return Math.floor(h) + (h % 1 ? ":30" : "") + " h"; };
      el.classList.toggle("open", open);
      el.textContent = open ? "Sada otvoreno · do " + fmt(until) : "Sada zatvoreno";
    } catch (e) {}
  });

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["shop", "Poslovnica"], ["topic", "Razlog dolaska"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("topic") || "Optika Šarić") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Optike Šarić");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
