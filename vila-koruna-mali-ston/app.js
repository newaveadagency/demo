/* Vila Koruna – demo: izbornik, otkrivanje, zaglavlje, jelovnik, obrazac */
(function () {
  "use strict";
  window.VK_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.focus(); }
    });
  }

  /* otkrivanje: hero odmah, ostalo pri skrolanju */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    items.forEach(function (el) {
      if (el.closest(".hero, .pg-hero")) setTimeout(function () { el.classList.add("in"); }, 60);
      else io.observe(el);
    });
  }

  /* zaglavlje se stanji pri skrolanju */
  var hd = $(".hd"), ticking = false;
  function onScroll() { if (hd) hd.classList.toggle("small", (window.pageYOffset || 0) > 24); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* jelovnik: aktivna stavka sadržaja */
  var toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        toc.forEach(function (t) {
          var on = t.getAttribute("href") === "#" + e.target.id;
          t.classList.toggle("on", on);
          if (on && t.parentNode.scrollWidth > t.parentNode.clientWidth) t.parentNode.scrollTo({ left: t.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
        });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    toc.forEach(function (t) { var s = $(t.getAttribute("href")); if (s) io2.observe(s); });
  }

  /* najraniji datum je danas */
  $$('input[type="date"]').forEach(function (i) {
    var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
    i.min = d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  });

  /* obrazac otvara pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["what", "Rezervacija"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["date", "Datum"], ["guests", "Broj osoba"], ["message", "Napomena"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Upit: " + (f.get("what") || "rezervacija") + " – " + (f.get("date") || "") + " – " + f.get("name");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Vile Korune");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
