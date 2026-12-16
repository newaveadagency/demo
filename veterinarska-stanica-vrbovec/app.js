/* Veterinarska stanica Vrbovec – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* zaglavlje se smanjuje + paralaksa hero fotografije (rAF, passive) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) var d = -(r.top + r.height / 2 - innerHeight / 2) * 0.07, m = r.height * 0.06; img.style.transform = "translate3d(0," + Math.max(-m, Math.min(m, d)) + "px,0)";
    });
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = +el.getAttribute("data-count"), t0, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    t0 = Date.now();
    el.textContent = "0";
    (function step() {
      var p = Math.min((Date.now() - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) setTimeout(step, 30);
    })();
  }

  /* hero: redovi naslova izlaze iz maske */
  setTimeout(function () { $$('[data-anim="line"]').forEach(function (l) { l.classList.add("in"); }); }, 120);

  /* otkrivanje pri skrolanju (fade-up, scale, clip-path, EKG crta) */
  var targets = $$("[data-anim], [data-count]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
  if ("IntersectionObserver" in window && !reduce) {
    /* ono što je već u prvom ekranu otkrij odmah */
    targets = targets.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.95 && r.bottom > 0) {
        el.classList.add("in");
        if (el.hasAttribute("data-count")) count(el);
        return false;
      }
      return true;
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add("in");
        if (el.hasAttribute("data-count")) count(el);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(function (el) { el.classList.add("in"); });

  /* nagib kartica + magnetni gumb */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 3.5) + "deg) rotateY(" + (x * 4.5) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.16) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.22) + "px");
      });
      b.addEventListener("mouseleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* harmonika: samo jedno pitanje otvoreno */
  $$(".acc").forEach(function (acc) {
    $$("details", acc).forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) $$("details", acc).forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });

  /* pretraga laboratorijskih pretraga */
  var q = $("#labq"), list = $("#lablist"), out = $("#labn");
  if (q && list) {
    var items = $$("li", list);
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    var form = function (n) { var m10 = n % 10, m100 = n % 100; return (m10 === 1 && m100 !== 11) ? "pretraga" : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? "pretrage" : "pretraga"; };
    q.addEventListener("input", function () {
      var v = norm(q.value.trim()), n = 0;
      items.forEach(function (li) { var hit = !v || norm(li.textContent).indexOf(v) > -1; li.hidden = !hit; if (hit) n++; });
      if (out) out.textContent = n + " " + form(n);
    });
  }

  /* obrazac → pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["loc", "Ambulanta / služba"], ["pet", "Životinja"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit s web stranice – " + (f.get("loc") || "") + " – " + f.get("name")) +
        "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice vsvrbovec.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
