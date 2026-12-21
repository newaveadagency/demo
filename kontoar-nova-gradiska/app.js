/* Kontoar d.o.o. – demo: animacije, izbornik, obrasci */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* mobilni izbornik */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* brojači */
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = "1";
    var to = parseInt(el.dataset.count, 10), from = parseInt(el.dataset.from || "0", 10), t0 = null, dur = 1600;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  function reveal(el) {
    var d = parseInt(el.dataset.d || "0", 10);
    setTimeout(function () { el.classList.add("in"); }, reduce ? 0 : d * 110);
    $$("[data-count]", el).forEach(count);
    if (el.matches("[data-count]")) count(el);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } });
    }, { threshold: 0.3 });
    $$("[data-steps]").forEach(function (el) { io2.observe(el); });
  } else {
    items.forEach(reveal);
    $$("[data-steps]").forEach(function (el) { el.classList.add("in"); });
  }
  /* sigurnosna mreža: ako nešto ostane skriveno, pokaži sve nakon 4 s */
  setTimeout(function () { items.forEach(function (el) { if (!el.classList.contains("in") && el.getBoundingClientRect().top < window.innerHeight) reveal(el); }); }, 4000);

  /* crta tinte ispod riječi u naslovu */
  $$(".ink-under").forEach(function (el) { setTimeout(function () { el.classList.add("drawn"); }, reduce ? 0 : 200); });

  /* paralaksa slike */
  var par = $$("[data-parallax]");
  if (par.length && !reduce) {
    var ticking = false;
    var upd = function () {
      par.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect(), k = parseFloat(img.dataset.parallax) || 0.05;
        var off = (r.top + r.height / 2 - window.innerHeight / 2) * -k;
        img.style.transform = "translate3d(0," + (off - r.height * 0.06).toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    $$(".acts .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* FAQ: otvoren samo jedan odgovor */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* obrasci otvaraju pripremljeni e-mail */
  var labels = [["name", "Ime i prezime"], ["surname", "Prezime"], ["company", "Tvrtka / obrt"], ["email", "E-mail"], ["phone", "Telefon"], ["topic", "Zanima me"], ["program", "Program"], ["message", "Poruka"]];
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      labels.forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = (fm.dataset.subject || "Upit") + " – " + (f.get("topic") || f.get("program") || "Kontoar") + " – " + f.get("name");
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice kontoar.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
