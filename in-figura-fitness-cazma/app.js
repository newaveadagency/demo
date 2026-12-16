/* IN FIGURA fitness – animacije i obrazac (bez vanjskih skripti) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScrollNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 2. ulazak hero naslova (maska) + 3. otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) {
      if (el.closest(".hero") || el.closest(".page-hero")) { requestAnimationFrame(function () { setTimeout(function () { el.classList.add("in"); }, 80); }); }
      else io.observe(el);
    });
  }

  /* 4. kinetički tekst: riječi se izmjenjuju */
  $$(".kin .rot").forEach(function (rot) {
    var w = $$("span", rot), i = 0;
    if (!w.length) return;
    w[0].classList.add("on");
    if (reduce) return;
    setInterval(function () {
      var cur = w[i]; i = (i + 1) % w.length; var nx = w[i];
      cur.classList.remove("on"); cur.classList.add("out");
      nx.classList.remove("out"); nx.classList.add("on");
      setTimeout(function () { cur.classList.remove("out"); }, 650);
    }, 2200);
  });

  /* 5. SVG crtanje stepenica */
  $$(".step-svg").forEach(function (svg) {
    $$("path", svg).forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {} });
    requestAnimationFrame(function () { setTimeout(function () { svg.classList.add("draw"); }, 60); });
  });

  /* 6. vodoravna galerija vođena skrolanjem (desktop) */
  var hz = $(".hz"), track = hz && $(".hz-track", hz);
  function setupHz() {
    if (!hz || !track) return;
    var wide = window.innerWidth > 900 && !reduce;
    hz.classList.toggle("pin", wide);
    if (!wide) { track.style.transform = ""; hz.style.removeProperty("--hz-h"); return; }
    var dist = Math.max(0, track.scrollWidth - window.innerWidth + 40);
    hz.style.setProperty("--hz-h", (window.innerHeight + dist) + "px");
    hz._dist = dist;
    moveHz();
  }
  function moveHz() {
    if (!hz || !hz.classList.contains("pin")) return;
    var r = hz.getBoundingClientRect(), total = hz.offsetHeight - window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / (total || 1)));
    track.style.transform = "translate3d(" + (-p * hz._dist).toFixed(1) + "px,0,0)";
  }

  /* 7. paralaksa slika */
  var par = reduce ? [] : $$("[data-par]");
  var ticking = false;
  function frame() {
    ticking = false;
    moveHz();
    var vh = window.innerHeight;
    par.forEach(function (img) {
      var r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var k = ((r.top + r.height / 2) - vh / 2) / vh;
      img.style.transform = "translate3d(0," + (k * -18).toFixed(1) + "px,0) scale(1.08)";
    });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", function () { setupHz(); frame(); });
  window.addEventListener("load", setupHz);
  setupHz(); frame();

  /* 8. magnetni gumbi + 9. nagib kartica */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-mag]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".card,.story").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 6).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* obrazac -> pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["usluga", "Zanima me"], ["poruka", "Cilj ili tegoba"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "trening") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice IN FIGURA fitness");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
