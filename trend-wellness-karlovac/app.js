/* Trend Wellness & Fitness – demo: animacije, izbornik, radno vrijeme, obrazac */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isDesk = function () { return window.innerWidth > 820; };

  /* zaglavlje se smanjuje */
  var nav = $(".nav");
  function onNav() { if (nav) nav.classList.toggle("shrink", window.scrollY > 40); }
  onNav();
  window.addEventListener("scroll", onNav, { passive: true });

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* otkrivanje pri skrolanju */
  /* redovi naslova (maska) kreću odmah */
  var lines = $$('[data-anim="line"]');
  setTimeout(function () { lines.forEach(function (el) { el.classList.add("in"); }); }, 60);
  var items = $$("[data-anim], [data-lanes]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* brojači */
  function count(el) {
    var end = parseFloat(el.getAttribute("data-count")), t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* paralaksa i vodoravna galerija */
  var par = $$("[data-parallax]"), parIn = $$("[data-parallax-in]");
  var gal = $("[data-hgal]"), strip = gal && $(".strip", gal), bar = gal && $(".prog i", gal);
  function sizeGal() {
    if (!gal || !strip) return;
    if (isDesk() && !reduce) {
      var extra = strip.scrollWidth - window.innerWidth;
      gal.style.height = (window.innerHeight + Math.max(extra, 0)) + "px";
    } else { gal.style.height = ""; strip.style.transform = ""; }
  }
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    par.forEach(function (el) { if (y < vh * 1.2) el.style.transform = "translate3d(0," + (y * 0.28).toFixed(1) + "px,0)"; });
    parIn.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) { var p = (r.top + r.height / 2 - vh / 2) / vh; el.style.transform = "translate3d(0," + (p * -40).toFixed(1) + "px,0)"; }
    });
    if (gal && strip && isDesk()) {
      var g = gal.getBoundingClientRect(), total = gal.offsetHeight - vh;
      var p2 = total > 0 ? Math.min(Math.max(-g.top / total, 0), 1) : 0;
      var extra = strip.scrollWidth - window.innerWidth;
      strip.style.transform = "translate3d(" + (-extra * p2).toFixed(1) + "px,0,0)";
      if (bar) bar.style.transform = "scaleX(" + p2.toFixed(3) + ")";
    }
  }
  if (!reduce) {
    sizeGal();
    window.addEventListener("resize", function () { sizeGal(); frame(); });
    window.addEventListener("load", sizeGal);
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  /* nagib kartica i magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* otvoreno / zatvoreno (wellness i fitness, Europe/Zagreb) */
  function zagreb() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
      return { d: d, m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var now = zagreb(), weekday = now.d >= 1 && now.d <= 5;
  var close = weekday ? 22 * 60 : 21 * 60, isOpen = now.m >= 8 * 60 && now.m < close;
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("is-open", isOpen);
    var s = el.querySelector("span");
    if (s) s.textContent = (isOpen ? "Sada otvoreno do " + (weekday ? "22" : "21") + " h" : "Trenutno zatvoreno · otvaramo u 8 h") + " · Vladka Mačeka 26a";
  });
  $$("[data-hours] tr[data-days]").forEach(function (tr) {
    var dd = tr.getAttribute("data-days");
    if ((dd === "1-5" && weekday) || (dd === "6-0" && !weekday)) tr.classList.add("today");
  });

  /* kartice u cjeniku prate skrol */
  var tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    var to = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) {
          tabs.forEach(function (a) {
            var on = a.getAttribute("href") === "#" + e.target.id;
            a.classList.toggle("on", on);
            if (on && a.scrollIntoView && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollLeft = a.offsetLeft - 16;
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".pgroup").forEach(function (s) { to.observe(s); });
  }

  /* obrazac otvara pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["usluga", "Zanima me"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "Trend") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Trend Wellness & Fitness");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
