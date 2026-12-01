/* Sumer d.o.o. – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik (mobitel) */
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

  /* brojači godina na vremenskoj crti */
  function count(el) {
    var to = parseInt(el.dataset.count, 10), from = to - 40, dur = 1400, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  /* hero: naslov se otkriva odmah pri učitavanju (bez IntersectionObservera – Safari) */
  function heroIn() {
    $$("[data-hero]").forEach(function (el) { el.classList.add("in"); });
    var m = $("[data-mount]"); if (m && !reduce) m.classList.add("rise");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", heroIn); else heroIn();
  setTimeout(heroIn, 60);

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").filter(function (el) { return !el.hasAttribute("data-hero"); });
  var counters = $$("[data-count]");
  function reveal(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
    if (el.hasAttribute("data-book")) {
      $$(".tick path", el).forEach(function (p, i) { p.style.transitionDelay = (0.7 + i * 0.22) + "s"; });
    }
  }
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        (byWatch.get(e.target) || [e.target]).forEach(reveal);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    /* elementi s clip-path maskom: promatra se roditelj (maskirani element nikad ne „siječe” vidno polje) */
    var byWatch = new Map();
    targets.forEach(function (el) {
      var w = el.getAttribute("data-anim") === "clip" ? el.parentNode : el;
      if (!byWatch.has(w)) { byWatch.set(w, []); io.observe(w); }
      byWatch.get(w).push(el);
    });
    /* sigurnosna mreža: sve što je već u vidnom polju nakon 1,5 s */
    setTimeout(function () {
      targets.forEach(function (el) {
        var r = (el.getAttribute("data-anim") === "clip" ? el.parentNode : el).getBoundingClientRect();
        if (!el.classList.contains("in") && r.top < innerHeight && r.bottom > 0) reveal(el);
      });
    }, 1500);
  }

  /* zaglavlje se smanjuje + paralaksa + vremenska crta se iscrtava prema skrolu */
  var nav = $(".nav"), par = $$("[data-parallax]"), tl = $("[data-tl]"), tlPath = tl && $(".tl-line path", tl), ticking = false;
  if (tlPath && !reduce) { tl.style.setProperty("--len", "100"); tlPath.setAttribute("pathLength", "100"); }
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) {
      par.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1) + "px,0)";
      });
      if (tlPath) {
        var b = tl.getBoundingClientRect(), p = (innerHeight * 0.75 - b.top) / b.height;
        p = Math.max(0, Math.min(1, p));
        tl.style.setProperty("--off", (100 - p * 100).toFixed(1));
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* nagib kartica i magnetni gumb (samo miš) */
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (fine && !reduce) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 8).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* usluge.html: označi trenutnu uslugu u bočnom izborniku */
  var toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        toc.forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    toc.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["type", "Oblik poslovanja"], ["topic", "Tema"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("topic") || "računovodstvene usluge") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano sa sumer.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
