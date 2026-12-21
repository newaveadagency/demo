/* Apartmani Plaža – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.PLAZA_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) document.documentElement.classList.add("no-anim");

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljine SVG linija za crtanje (sunce, ikone opreme) */
  $$(".sun-disc .ray, .am svg *").forEach(function (p) {
    try { if (p.getTotalLength) p.style.setProperty("--len", Math.ceil(p.getTotalLength() + 2)); } catch (e) {}
  });

  /* otkrivanje pri skrolanju (hero naslov ide CSS animacijom) */
  var items = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; });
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
    var to = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.5 });
    cs.forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, traka napretka, paralaksa */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), par2 = $("[data-par2]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) { var r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.1 - 30) + "px,0)"; }
      if (par2) { var r2 = par2.parentNode.getBoundingClientRect(); if (r2.bottom > 0 && r2.top < innerHeight) par2.style.transform = "translate3d(0," + ((innerHeight - r2.top) / (innerHeight + r2.height) * 80 - 40) + "px,0)"; }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn, .callout .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* obrazac za upit: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var t = new Date(), iso = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2);
    var from = $("input[name=from]", fm), to = $("input[name=to]", fm);
    if (from) from.min = iso;
    if (to) to.min = iso;
    if (from && to) from.addEventListener("change", function () { to.min = from.value || iso; if (to.value && to.value < from.value) to.value = ""; });
    /* apartman iz poveznice ?apartman=A2 */
    var m = /[?&]apartman=(A[1-4])/.exec(location.search), sel = $("select[name=unit]", fm);
    if (m && sel) { $$("option", sel).forEach(function (o) { if (o.textContent.indexOf(m[1] + " ") === 0) sel.value = o.value || o.textContent; }); }
    function d(v) { if (!v) return ""; var p = v.split("-"); return p[2] + "." + p[1] + "." + p[0] + "."; }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      body.push("Ime i prezime: " + f.get("name"));
      body.push("E-mail: " + f.get("email"));
      if (f.get("phone")) body.push("Telefon: " + f.get("phone"));
      body.push("Dolazak: " + d(f.get("from")));
      body.push("Odlazak: " + d(f.get("to")));
      body.push("Odrasli: " + f.get("adults") + ", djeca: " + (f.get("kids") || "0"));
      body.push("Apartman: " + (f.get("unit") || "svejedno"));
      if (f.get("pet")) body.push("Dolazim s kućnim ljubimcem");
      if (f.get("message")) body.push("\nPoruka: " + f.get("message"));
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit: " + d(f.get("from")) + " – " + d(f.get("to")) + ", " + f.get("adults") + " odr." + (f.get("kids") > 0 ? " + " + f.get("kids") + " dj." : "")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
