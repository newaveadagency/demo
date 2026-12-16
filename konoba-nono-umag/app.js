/* Konoba Nono – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.NONO_OK = true;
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

  /* duljine SVG linija za crtanje (šešir) */
  $$("[data-anim=draw] path").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch (e) {} });

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    requestAnimationFrame(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); });
    });
  }

  /* brojači (2006 kreće od 1990, ostali od 0) */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10), from = to > 1000 ? to - 16 : 0, t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, traka napretka, paralaksa panoramskih fotografija */
  var hd = $(".hd"), prog = $(".prog"), pars = $$("[data-par]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      pars.forEach(function (img) {
        var box = img.parentNode, r = box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        if (box.getAttribute("data-anim") === "mask" && !box.classList.contains("in")) return;
        var c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = "translate3d(0," + (c * -6).toFixed(2) + "%,0) scale(1.18)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  setTimeout(onScroll, 1500);
  onScroll();

  /* magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* harmonika: otvoren samo jedan odgovor */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* otvoreno / zatvoreno (Europe/Zagreb): uto–ned 11–22, pon zatvoreno */
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var z = zagreb(), isOpen = z.d !== 1 && z.m >= 660 && z.m < 1320;
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", isOpen);
    var s = el.querySelector("span");
    if (s) s.textContent = isOpen ? "Sada otvoreno · do 22 h" : (z.d === 1 ? "Danas zatvoreno · uto od 11 h" : (z.m < 660 ? "Otvaramo u 11 h" : "Zatvoreno · otvaramo u 11 h"));
  });
  $$("[data-hours] [data-day]").forEach(function (el) {
    var today = el.getAttribute("data-day") === "1" ? z.d === 1 : z.d !== 1;
    if (today) el.parentNode.classList.add("today");
  });

  /* obrazac: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var t = new Date(); d.min = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["date", "Datum"], ["time", "Vrijeme"], ["guests", "Broj osoba"], ["type", "Povod"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit – " + f.get("type") + ", " + f.get("date") + " u " + f.get("time") + ", " + f.get("guests") + " os.") + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
