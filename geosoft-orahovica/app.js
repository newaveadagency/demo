/* Geosoft Orahovica – skripta stranice (demo) */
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

  /* duljina izohipsi za SVG crtanje */
  $$(".contours path").forEach(function (p, i) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {}
    p.style.animationDelay = (i * 0.12) + "s";
  });

  /* zaglavlje se smanjuje + vodoravna galerija vođena skrolom */
  var nav = $(".nav"), hz = $(".hz"), track = hz && $(".hz-track", hz), bar = hz && $(".hz-bar i", hz), ticking = false, hzOn = false;
  function setupHz() {
    if (!hz) return;
    var want = !reduce && window.innerWidth > 900;
    hz.classList.toggle("go", want);
    hzOn = want;
    if (want) {
      var extra = track.scrollWidth - window.innerWidth;
      hz.style.setProperty("--hz-h", (Math.min(window.innerHeight, 960) + Math.max(extra, 0)) + "px");
    } else {
      hz.style.removeProperty("--hz-h");
      track.style.transform = "";
    }
  }
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (hzOn) {
      var r = hz.getBoundingClientRect(), total = hz.offsetHeight - Math.min(window.innerHeight, 960);
      var p = Math.min(Math.max(-r.top / (total || 1), 0), 1);
      var extra = Math.max(track.scrollWidth - window.innerWidth, 0);
      track.style.transform = "translate3d(" + (-p * extra).toFixed(1) + "px,0,0)";
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
    } else if (track && bar) {
      var m = track.scrollWidth - track.clientWidth;
      bar.style.transform = "scaleX(" + (m > 0 ? track.scrollLeft / m : 1).toFixed(3) + ")";
    }
    ticking = false;
  }
  var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener("scroll", req, { passive: true });
  if (track) track.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () { setupHz(); req(); });
  window.addEventListener("load", function () { setupHz(); req(); });
  setupHz(); onScroll();

  /* brojač */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1400, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  /* naslov u heroju: redovi izranjaju odmah (IO ne vidi element skriven ispod maske) */
  var rises = $$('[data-anim="rise"]');
  setTimeout(function () { rises.forEach(function (el) { el.classList.add("in"); }); }, 60);
  var targets = $$("[data-anim]").filter(function (el) { return el.dataset.anim !== "rise"; }), counters = $$("[data-count]");
  var mark = function (el) {
    el.classList.add("in");
    if (el.dataset.anim === "steps") $$(".steps").forEach(function (s) { s.classList.add("in"); });
  };
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(mark);
    counters.forEach(function (el) { el.textContent = el.dataset.count; });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mark(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* kinetička riječ u naslovu */
  $$(".rot").forEach(function (rot) {
    var w = $$("span", rot), i = 0;
    if (reduce || w.length < 2) return;
    setInterval(function () {
      var cur = w[i]; i = (i + 1) % w.length; var nx = w[i];
      cur.classList.remove("show"); cur.classList.add("out");
      nx.classList.remove("out"); nx.classList.add("show");
      setTimeout(function () { cur.classList.remove("out"); }, 700);
    }, 2200);
  });

  /* končanica (reticle) prati kursor u heroju */
  var hero = $(".hero"), ret = $(".reticle");
  if (hero && ret && fine && !reduce) {
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    function loop() {
      cx += (tx - cx) * 0.15; cy += (ty - cy) * 0.15;
      ret.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) requestAnimationFrame(loop); else run = false;
    }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!run) { run = true; requestAnimationFrame(loop); }
    });
  }

  /* magnetni gumbi */
  if (fine && !reduce) $$("[data-magnet]").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px");
      b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
    });
    b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
  });

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Usluga"], ["place", "Mjesto / k.o."], ["parcel", "Čestica"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("service") || "geodetske usluge") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Geosoft Orahovica");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
