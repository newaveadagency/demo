/* Hotel Admiral Vinkovci – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { if (menu) menu.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* zaglavlje se smanjuje + paralaksa (rAF, pasivni scroll) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 30);
    if (!reduce) par.forEach(function (el) {
      var r = el.getBoundingClientRect(), k = parseFloat(el.getAttribute("data-parallax")) || 0.06;
      if (r.bottom > 0 && r.top < innerHeight) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1) + "px,0) scale(1.12)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* kašnjenje po data-d */
  $$("[data-anim]").forEach(function (el) { var d = el.getAttribute("data-d"); if (d) el.style.transitionDelay = (d * 0.09) + "s"; });

  /* hero: redovi naslova i uvod se otkrivaju odmah pri učitavanju (bez IntersectionObservera – Safari) */
  var heroEls = $$(".hero [data-anim]");
  function showHero() { heroEls.forEach(function (el) { el.classList.add("in"); }); }
  if (reduce) showHero(); else requestAnimationFrame(function () { requestAnimationFrame(showHero); });

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), from = parseFloat(el.getAttribute("data-from") || 0), dur = 1500, t0 = null;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju (ostali elementi; hero je već riješen) */
  var targets = $$("[data-anim]").filter(function (el) { return heroEls.indexOf(el) < 0; }), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* nagib kartica soba */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* cjenik: prebacivanje usluge */
  var tabs = $(".tabs"), table = $(".ptable");
  if (tabs && table) {
    $$("button", tabs).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.getAttribute("data-i");
        $$("button", tabs).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        table.classList.add("swap");
        setTimeout(function () {
          $$(".val[data-p]", table).forEach(function (td) { td.textContent = td.getAttribute("data-p").split(",")[i] + " €"; });
          table.classList.remove("swap");
        }, reduce ? 0 : 220);
      });
    });
  }

  /* jelovnik: filtri i pretraga */
  var fbar = $(".filters");
  if (fbar) {
    var groups = $$(".mgroup"), q = $("input", fbar), cat = "sve", empty = $(".empty");
    var norm = function (s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    var apply = function () {
      var term = norm(q ? q.value : ""), anyGroup = false;
      groups.forEach(function (g) {
        var catOk = cat === "sve" || g.getAttribute("data-cat") === cat, any = false;
        $$(".mitem", g).forEach(function (it) {
          var ok = catOk && (!term || norm(it.textContent).indexOf(term) > -1);
          it.hidden = !ok; if (ok) any = true;
        });
        g.hidden = !any; if (any) anyGroup = true;
      });
      if (empty) empty.style.display = anyGroup ? "none" : "block";
    };
    $$("button", fbar).forEach(function (b) {
      b.addEventListener("click", function () {
        cat = b.getAttribute("data-f");
        $$("button", fbar).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        apply();
      });
    });
    if (q) q.addEventListener("input", apply);
  }

  /* gumbi koji unaprijed odabiru vrstu upita */
  $$("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      var s = document.getElementById("upit-vrsta"), v = a.getAttribute("data-pick");
      if (s) $$("option", s).forEach(function (o) { if (o.textContent === v) s.value = v; });
    });
  });

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [], type = f.get("type") || "Upit";
      [["type", "Vrsta upita"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["date", "Datum"], ["nights", "Broj noćenja"], ["people", "Broj osoba"], ["board", "Usluga"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var to = fm.getAttribute("data-mail");
      if (fm.getAttribute("data-mail-events") && !/Smještaj|Restoran/.test(type)) to = fm.getAttribute("data-mail-events");
      location.href = "mailto:" + to + "?subject=" + encodeURIComponent(type + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s hotel-admiral.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
