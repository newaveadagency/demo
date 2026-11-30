/* Cvijet by Kike, Dubrovnik – skripta stranice (demo redizajna) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer:fine)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* zaglavlje se smanjuje + paralaksa (rAF, passive scroll) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, vh = window.innerHeight;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = "translate3d(0," + (p * -6).toFixed(2) + "%,0)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* duljine SVG putanja za crtanje linije */
  $$("[data-anim='draw'] path, [data-anim='draw'] circle, [data-anim='draw'] rect").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch (e) {}
  });

  /* otkrivanje: hero odmah, ostalo pri skrolanju */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.11) + "s"; });
  var heroEls = $$(".hero [data-anim], .page-hero [data-anim]");
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }); });
  var targets = $$("[data-anim]").filter(function (el) { return heroEls.indexOf(el) < 0; });
  if (reduce || !("IntersectionObserver" in window)) {
    targets.concat(heroEls).forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
  }
  document.addEventListener("transitionend", function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains("in") && t.style.transitionDelay) t.style.transitionDelay = "";
  });

  /* nagib kartica i magnetni gumbi (samo miš) */
  if (!reduce && fine) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transition = "transform .12s";
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transition = ""; c.style.transform = ""; });
    });
    $$(".hero .btn, .band .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* radi li cvjećarnica u Lapadu: pon–pet 8–19, sub 8–14 (Europe/Zagreb) */
  try {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (parts.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h = +g("hour") % 24 + g("minute") / 60;
    var slot = day >= 1 && day <= 5 ? [8, 19] : day === 6 ? [8, 14] : null;
    var open = slot && h >= slot[0] && h < slot[1];
    $$("[data-open]").forEach(function (el) {
      el.classList.toggle("open", !!open);
      el.textContent = open ? "Sada radimo · do " + slot[1] + " h" : slot && h < slot[0] ? "Otvaramo danas u " + slot[0] + " h" : "Trenutno zatvoreno";
    });
    $$("[data-hours] tr").forEach(function (tr) {
      var d = +tr.dataset.day;
      tr.classList.toggle("today", d === day || (d === 1 && day >= 1 && day <= 5));
    });
  } catch (e) {}

  /* obrazac narudžbe: otvara pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["prigoda", "Prigoda"], ["datum", "Za kada"], ["nacin", "Preuzimanje"], ["adresa", "Adresa dostave"], ["boje", "Boje i želje"], ["kartica", "Poruka na kartici"], ["ime", "Ime"], ["telefon", "Telefon"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var text = "Dobar dan,\n\nželim naručiti buket.\n\n" + body.join("\n") + "\n\nHvala!";
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Narudžba buketa: " + f.get("prigoda")) + "&body=" + encodeURIComponent(text);
    });
  });
})();
