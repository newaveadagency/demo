/* Diver Krk – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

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

  /* hero naslov: redovi izlaze iz maske odmah na učitavanje (bez IntersectionObservera – Safari) */
  var heroLines = $$('.hero h1 [data-anim="line"], .phero h1 [data-anim="line"]');
  heroLines.forEach(function (el, i) {
    if (reduce) { el.classList.add("in"); return; }
    el.style.transitionDelay = (0.15 + i * 0.12) + "s";
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("in"); }); });
  });
  setTimeout(function () { heroLines.forEach(function (el) { el.classList.add("in"); }); }, 1800);

  /* mjehurići u heroju */
  $$(".bubbles").forEach(function (b) {
    if (reduce) return;
    for (var i = 0; i < 18; i++) {
      var s = document.createElement("i");
      s.style.left = (Math.random() * 100).toFixed(1) + "%";
      s.style.setProperty("--s", (6 + Math.random() * 18).toFixed(0) + "px");
      s.style.setProperty("--t", (7 + Math.random() * 9).toFixed(1) + "s");
      s.style.setProperty("--d", (-Math.random() * 12).toFixed(1) + "s");
      b.appendChild(s);
    }
  });

  /* zaglavlje, paralaksa, dubinomjer, vodoravna galerija */
  var nav = $(".nav"), par = $$("[data-parallax]"), gauge = $(".gauge"), gval = gauge && $(".val", gauge);
  var hs = $(".hs"), track = hs && $(".hs-track", hs), bar = hs && $(".hs-bar", hs), hsOn = false, hsDist = 0;
  function setupHS() {
    if (!hs || !track) return;
    var want = !reduce && window.innerWidth > 960;
    hs.classList.toggle("pinned", want);
    hsOn = want;
    if (want) {
      hsDist = Math.max(0, track.scrollWidth - window.innerWidth + 48);
      hs.style.setProperty("--hs-h", (window.innerHeight + hsDist) + "px");
    } else {
      track.style.transform = "";
      hs.style.removeProperty("--hs-h");
    }
  }
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (el) {
      var r = el.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.1;
      if (r.bottom > 0 && r.top < vh) el.style.transform = "translate3d(0," + (y * k).toFixed(1) + "px,0)";
    });
    if (gauge) {
      var max = document.documentElement.scrollHeight - vh, p = max > 0 ? Math.min(1, y / max) : 0;
      gauge.classList.toggle("show", y > vh * 0.6);
      gauge.style.setProperty("--g", p.toFixed(3));
      if (gval) gval.textContent = Math.round(p * 40) + " m";
    }
    if (hsOn) {
      var r2 = hs.getBoundingClientRect(), total = hs.offsetHeight - vh;
      var q = total > 0 ? Math.min(1, Math.max(0, -r2.top / total)) : 0;
      track.style.transform = "translate3d(" + (-q * hsDist).toFixed(1) + "px,0,0)";
      if (bar) bar.style.setProperty("--p", q.toFixed(3));
    } else if (bar && track) {
      var m = track.scrollWidth - track.clientWidth;
      bar.style.setProperty("--p", m > 0 ? (track.scrollLeft / m).toFixed(3) : 0);
    }
    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () { setupHS(); req(); });
  if (track) track.addEventListener("scroll", req, { passive: true });
  window.addEventListener("load", function () { setupHS(); req(); });
  setupHS(); onScroll();

  /* brojači */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1600, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = to; }, dur + 400);
  }

  /* otkrivanje pri skrolanju (hero redovi su isključeni – oni idu na load) */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.08) + "s"; });
  var targets = $$("[data-anim]").filter(function (el) { return el.dataset.anim !== "line"; }), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = el.dataset.count; });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
    /* sigurnosna mreža: ako nešto ostane skriveno, pokaži nakon 4 s */
    setTimeout(function () { targets.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); }); }, 4000);
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* SVG crta vremenske crte se crta pri skrolanju */
  $$(".tl").forEach(function (tl) {
    var path = $("svg.line path", tl), svg = $("svg.line", tl);
    if (!path || !svg) return;
    function size() { var h = tl.offsetHeight - 12; svg.setAttribute("viewBox", "0 0 4 " + h); path.setAttribute("d", "M2 0V" + h); return h; }
    var len = size();
    if (reduce) return;
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    function draw() {
      var r = tl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      path.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
    }
    window.addEventListener("scroll", function () { requestAnimationFrame(draw); }, { passive: true });
    window.addEventListener("resize", function () { len = size(); path.style.strokeDasharray = len; draw(); });
    draw();
  });

  /* magnetni gumbi i nagib kartica (samo miš) */
  if (fine && !reduce) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* paketi ronjenja (cjenik) */
  $$(".pk").forEach(function (box) {
    var out = $(".pk-out", box.parentNode);
    $$("button", box).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        if (out) {
          var price = +b.dataset.price, dives = +b.dataset.dives;
          out.innerHTML = "Paket <b>" + b.dataset.days + " dana / " + dives + " urona</b> iznosi <b>" + price + " €</b>, što je oko <b>" + (price / dives).toFixed(2).replace(".", ",") + " €</b> po uronu.";
        }
      });
    });
  });

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["program", "Program"], ["datum", "Datum dolaska"], ["osobe", "Broj osoba"], ["iskustvo", "Ronilačko iskustvo"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("program") || "ronjenje") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s diver-krk.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
