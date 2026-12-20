/* Drniška pršutana – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { if (!menu) return; menu.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* duljine SVG linija za crtanje (vjetrovi) */
  $$(".draw path.d").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* vremenska crta: linija se crta prema skrolanju */
  var tls = $$(".tl").map(function (tl) {
    var bar = $(".tl-line i", tl);
    if (bar && !reduce) bar.style.setProperty("--p", "0");
    return { el: tl, bar: bar };
  });

  /* zaglavlje, paralaksa, vremenska crta, pečat */
  var nav = $(".nav"), par = $$("[data-parallax]"), seals = $$(".seal img"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) {
      par.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.08;
        if (r.bottom > 0 && r.top < vh) {
          var lim = r.height * 0.09, sh = Math.max(-lim, Math.min(lim, (r.top + r.height / 2 - vh / 2) * -k));
          el.style.transform = "translate3d(0," + (sh - lim).toFixed(1) + "px,0)";
        }
      });
      seals.forEach(function (s) { s.style.transform = "rotate(" + (y * 0.06).toFixed(1) + "deg)"; });
      tls.forEach(function (t) {
        if (!t.bar) return;
        var r = t.el.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
        t.bar.style.setProperty("--p", p.toFixed(3));
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1400, t0 = Date.now();
    if (reduce) { el.textContent = to; return; }
    el.textContent = "0";
    var timer = setInterval(function () {
      var p = Math.min((Date.now() - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p >= 1) { clearInterval(timer); el.textContent = to; }
    }, 33);
  }

  /* otkrivanje pri skrolanju */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var targets = $$("[data-anim]"), counters = $$("[data-count]");
  if (reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    /* provjera položaja (bez IntersectionObservera, pouzdano i kad preglednik kasni s okvirima) */
    var reveal = function () {
      var vh = window.innerHeight;
      targets = targets.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) { el.classList.add("in"); return false; }
        return true;
      });
      counters = counters.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.85 && r.bottom > 0) { count(el); return false; }
        return true;
      });
    };
    var rq = false;
    window.addEventListener("scroll", function () { if (!rq) { rq = true; requestAnimationFrame(function () { rq = false; reveal(); }); } }, { passive: true });
    window.addEventListener("resize", reveal);
    window.addEventListener("load", reveal);
    setTimeout(reveal, 60);
    setInterval(function () { if (targets.length || counters.length) reveal(); }, 700);
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* magnetni gumbi */
  if (fine && !reduce) {
    $$(".btn.mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px");
        b.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
      });
      b.addEventListener("mouseleave", function () { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
    /* nagib kartica pakiranja */
    $$(".pk figure").forEach(function (f) {
      f.addEventListener("mousemove", function (e) {
        var r = f.getBoundingClientRect();
        f.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + "deg");
        f.style.setProperty("--rx", (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(2) + "deg");
      });
      f.addEventListener("mouseleave", function () { f.style.setProperty("--rx", "0deg"); f.style.setProperty("--ry", "0deg"); });
    });
  }

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["company", "Tvrtka / objekt"], ["phone", "Telefon"], ["email", "E-mail"], ["product", "Proizvod"], ["qty", "Količina"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("product") || "proizvodi") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
