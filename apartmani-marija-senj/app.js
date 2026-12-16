/* Apartmani Marija, Senj – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.MARIJA_OK = true;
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
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljina valovite linije 45. paralele za crtanje */
  $$("[data-line] path").forEach(function (p) { try { var l = Math.ceil(p.getTotalLength()); p.style.setProperty("--len", l); p.style.strokeDasharray = l; } catch (e) {} });

  /* otkrivanje pri skrolanju (fade-up, luk clip-path, zoom, redovi naslova) */
  var items = $$("[data-anim], [data-line]");
  function show(el) { el.classList.add("in"); }
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(el); });
    });
  }

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje + paralaksa hero fotografije */
  var hd = $(".hd"), par = $("[data-par]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle("small", y > 30);
    if (par && !reduce) { var r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.12 - 30) + "px,0)"; }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* nagib kartica i magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = "perspective(900px) rotateY(" + (x * 6) + "deg) rotateX(" + (-y * 6) + "deg) translateY(-4px)"; });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".hero-cta .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* podizbornik apartmana: označi trenutni */
  var sub = $$(".subnav a");
  if (sub.length && "IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) sub.forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$(".unit").forEach(function (u) { sio.observe(u); });
  }

  /* obrazac za upit: slaže e-mail */
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function hr(v) { if (!v) return ""; var p = v.split("-"); return p[2] + "." + p[1] + "." + p[0] + "."; }
  $$("form.lead-form").forEach(function (fm) {
    var from = $("input[name=from]", fm), to = $("input[name=to]", fm), today = iso(new Date());
    if (from) from.min = today;
    if (to) to.min = today;
    if (from && to) from.addEventListener("change", function () { to.min = from.value || today; if (to.value && to.value <= from.value) to.value = ""; });
    var sel = $("select[name=apt]", fm), m = location.search.match(/apartman=ap([1-5])/i);
    if (sel && m) sel.selectedIndex = parseInt(m[1], 10);
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      body.push("Ime i prezime: " + f.get("name"));
      body.push("E-mail: " + f.get("email"));
      if (f.get("phone")) body.push("Telefon: " + f.get("phone"));
      body.push("Apartman: " + f.get("apt"));
      body.push("Dolazak: " + hr(f.get("from")) + "  Odlazak: " + hr(f.get("to")));
      body.push("Odrasli: " + f.get("adults") + "  Djeca: " + f.get("kids"));
      body.push("Kućni ljubimac: " + (f.get("pet") ? "da" : "ne"));
      if (f.get("message")) body.push("\nPoruka: " + f.get("message"));
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za smještaj " + hr(f.get("from")) + " – " + hr(f.get("to"))) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
