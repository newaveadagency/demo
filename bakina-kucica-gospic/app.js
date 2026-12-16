/* Bakina kućica – skripta stranice (demo) */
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

  /* zaglavlje se smanjuje + paralaksa + crtanje puta */
  var nav = $(".nav"), par = $$("[data-parallax]"), route = $(".stops"), draw = route && $(".draw", route), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) {
      par.forEach(function (el) {
        var r = el.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.06;
        if (r.bottom > 0 && r.top < vh) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + "px,0) scale(1.12)";
      });
      if (draw) {
        var rr = route.getBoundingClientRect();
        var p = Math.min(Math.max((vh * 0.75 - rr.top) / rr.height, 0), 1);
        draw.style.transform = "scaleY(" + (1 - p).toFixed(3) + ")";
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseFloat(el.dataset.count), dur = 1200, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju (stagger preko data-d) */
  /* naslovi u maski: IntersectionObserver ih ne vidi (overflow:hidden), pa ih pokreni odmah */
  var masked = $$(".ln [data-anim]");
  setTimeout(function () { masked.forEach(function (el) { el.classList.add("in"); }); }, 120);
  var targets = $$("[data-anim]").filter(function (el) { return masked.indexOf(el) < 0; }), counters = $$("[data-count]");
  targets.concat(masked).forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.8 });
    counters.forEach(function (el) { co.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* ljeto / zima na fotografiji u heroju */
  var art = $(".hero-art");
  $$(".season-tg button").forEach(function (b) {
    b.addEventListener("click", function () {
      var w = b.dataset.season === "winter";
      if (art) art.classList.toggle("winter", w);
      $$(".season-tg button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    });
  });

  /* nagib kartica */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* cjenik: istakni današnje razdoblje (Europe/Zagreb) */
  $$("[data-season-table] tr[data-from]").forEach(function (tr) {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
      var md = g("month") + "-" + g("day");
      tr.classList.toggle("now", md >= tr.dataset.from && md <= tr.dataset.to);
    } catch (e) {}
  });

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var from = $("[name=from]", fm), to = $("[name=to]", fm);
    if (from && to) {
      var today = new Date().toISOString().slice(0, 10);
      from.min = today; to.min = today;
      from.addEventListener("change", function () { to.min = from.value || today; if (to.value && to.value <= from.value) to.value = ""; });
    }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["from", "Dolazak"], ["to", "Odlazak"], ["people", "Broj osoba"], ["lang", "Jezik dogovora"], ["message", "Napomena"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var nights = "";
      if (f.get("from") && f.get("to")) {
        var n = Math.round((new Date(f.get("to")) - new Date(f.get("from"))) / 864e5);
        if (n > 0) { nights = n; body.splice(4, 0, "Broj noćenja: " + n); }
      }
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za Bakinu kućicu – " + f.get("from") + (nights ? " (" + nights + " noć.)" : "") + " – " + f.get("name")) + "&body=" + encodeURIComponent("Poštovani,\n\nzanima me je li Bakina kućica slobodna u ovom terminu:\n\n" + body.join("\n") + "\n\nHvala!");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
