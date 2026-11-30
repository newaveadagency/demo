/* Odvjetnički ured Plazonić, Rijeka – skripta stranice (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik na mobitelu */
  var nav = $(".nav"), burger = $(".burger"), menu = $(".menu");
  function navH() { if (nav) document.documentElement.style.setProperty("--navh", nav.offsetHeight + "px"); }
  navH(); window.addEventListener("resize", navH);
  if (burger && menu) {
    burger.addEventListener("click", function () {
      navH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje, paralaksa pergamenta, crtanje vremenske crte */
  var papers = $$(".hero-paper"), tl = $(".timeline"), tlPath = $(".tl-line path"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY, vh = window.innerHeight;
      if (nav) nav.classList.toggle("small", y > 30);
      if (!reduce && y < 1400) papers.forEach(function (p) { p.style.transform = "translate3d(0," + (y * 0.28) + "px,0)"; });
      if (tl && tlPath) {
        var r = tl.getBoundingClientRect();
        var k = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.75 - r.top) / r.height));
        tlPath.style.setProperty("--draw", String(1 - k));
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* magnetni gumb + nagib kartica knjiga */
  if (fine && !reduce) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22) + "px," + ((e.clientY - r.top - r.height / 2) * 0.32) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    $$(".book").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (y * -5) + "deg) rotateY(" + (x * 6) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }

  /* brojači */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10); if (isNaN(end)) return;
    var from = parseInt(el.getAttribute("data-from") || "0", 10);
    if (reduce) { el.textContent = end; return; }
    var t0 = Date.now(), dur = 1700;
    el.textContent = from;
    (function step() {
      var k = Math.min(1, (Date.now() - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(from + (end - from) * e);
      if (k < 1) setTimeout(step, 30);
    })();
  }

  /* otkrivanje pri skrolanju; redovi s maskom promatraju se preko roditelja */
  var targets = $$("[data-anim], [data-count]");
  function reveal(el) {
    var d = parseInt(el.getAttribute("data-delay") || "0", 10);
    setTimeout(function () { el.classList.add("in"); if (el.hasAttribute("data-count")) count(el); }, d);
  }
  if (!("IntersectionObserver" in window) || reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var map = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        (map.get(e.target) || []).forEach(reveal);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    targets.forEach(function (el) {
      var w = el.getAttribute("data-anim") === "rise" ? el.parentElement : el;
      if (!map.has(w)) { map.set(w, []); io.observe(w); }
      map.get(w).push(el);
    });
  }

  /* sadržaj na stranici područja: otvori harmoniku i označi trenutnu stavku */
  var idx = $$(".acc-index a");
  idx.forEach(function (a) {
    a.addEventListener("click", function () {
      var d = document.getElementById(a.getAttribute("href").slice(1)); if (d) d.open = true;
    });
  });
  if (location.hash) { var h = document.getElementById(location.hash.slice(1)); if (h && h.tagName === "DETAILS") h.open = true; }
  if (idx.length && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        idx.forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$(".acc").forEach(function (d) { io2.observe(d); });
  }

  /* filtar radova */
  var chips = $$(".chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var f = c.getAttribute("data-filter");
      chips.forEach(function (x) { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      $$(".pub-group").forEach(function (g) {
        var cat = (g.querySelector(".pub-cat").firstChild.nodeValue || "").trim();
        var show = f === "*" || (f === "ostalo" ? cat !== "Radno pravo" : cat === f);
        g.hidden = !show;
        if (show) g.classList.add("in");
      });
    });
  });

  /* obrazac → pripremljena e-pošta */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-pošta"], ["podrucje", "Područje"], ["poruka", "Opis"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Upit: " + (f.get("podrucje") || "odvjetnički ured") + " – " + (f.get("ime") || "");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
