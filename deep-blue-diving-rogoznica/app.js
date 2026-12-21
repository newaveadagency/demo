/* Deep Blue Diving – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* mjehurići u heroju (dekoracija) */
  $$(".bubbles").forEach(function (b) {
    if (reduce) return;
    for (var i = 0; i < 16; i++) {
      var el = document.createElement("i");
      el.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
      el.style.setProperty("--s", (6 + Math.random() * 18).toFixed(0) + "px");
      el.style.setProperty("--d", (7 + Math.random() * 9).toFixed(1) + "s");
      el.style.setProperty("--dl", (-Math.random() * 12).toFixed(1) + "s");
      b.appendChild(el);
    }
  });

  /* duljine SVG putanja za crtanje */
  $$(".draw").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    });
  }

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), t0 = null, dur = 1500;
    if (reduce) { el.firstChild.nodeValue = String(to); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.firstChild.nodeValue = String(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    cs.forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje + traka napretka + paralaksa */
  var hd = $(".hd"), prog = $(".prog"), pars = $$("[data-par]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      pars.forEach(function (p) {
        var r = p.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) p.style.transform = "translate3d(0," + (-r.top * 0.18) + "px,0)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn, .cta-band .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* radno vrijeme (Europe/Zagreb): pon–sub 9–17, ned po dogovoru */
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var z = zagreb(), isOpen = z.d !== 0 && z.m >= 540 && z.m < 1020;
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", isOpen);
    var s = el.querySelector("span");
    if (s) s.textContent = isOpen ? "Sada radimo · do 17 h" : (z.d === 0 ? "Nedjeljom po dogovoru" : (z.m < 540 ? "Otvaramo u 9 h" : "Zatvoreno · sutra od 9 h"));
  });
  $$("[data-hours] tr[data-day]").forEach(function (tr) {
    var d = tr.getAttribute("data-day");
    if ((d === "0" && z.d === 0) || (d === "1" && z.d !== 0)) tr.classList.add("today");
  });

  /* obrazac za upit: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["what", "Zanima me"], ["date", "Željeni datum"], ["people", "Broj osoba"], ["level", "Iskustvo"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Upit: " + (f.get("what") || "ronjenje") + (f.get("date") ? " – " + f.get("date") : "");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });

  /* godina u podnožju */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
