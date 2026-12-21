/* Restoran Cantinetta – demo: animacije, izbornik, obrazac */
(function () {
  "use strict";
  window.CANT_OK = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* duljina SVG luka za crtanje */
  $$(".arch-line path").forEach(function (p) {
    try { var l = Math.ceil(p.getTotalLength()); if (l) p.parentNode.style.setProperty("--len", l); } catch (e) {}
  });

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    /* hero odmah */
    $$(".hero [data-anim], .pg-hero [data-anim]").forEach(function (el) { requestAnimationFrame(function () { el.classList.add("in"); }); });
  }

  /* brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-count")), t0 = null, dur = 1600;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = v;
      if (k < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if (cs.length && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.6 });
    cs.forEach(function (c) { io2.observe(c); });
  }

  /* zaglavlje se smanjuje + traka napretka + paralaksa */
  var hd = $(".hd"), prog = $(".prog"), heroImg = $(".hero-bg img"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset || 0, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (heroImg && !reduce && y < innerHeight * 1.2) heroImg.style.transform = "translate3d(0," + (y * 0.28).toFixed(1) + "px,0) scale(1.06)";
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* reflektor koji prati kursor */
  if (fine && !reduce) {
    $$(".spot").forEach(function (s) {
      s.addEventListener("pointermove", function (e) {
        var r = s.getBoundingClientRect();
        s.style.setProperty("--sx", (e.clientX - r.left) + "px");
        s.style.setProperty("--sy", (e.clientY - r.top) + "px");
      });
    });

    /* nagib staklenih kartica */
    $$(".tilt").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        c.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });

    /* magnetni gumbi */
    $$(".mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* harmonika: samo jedno pitanje otvoreno */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* aktivna kartica na jelovniku */
  var tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    var io3 = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) tabs.forEach(function (t) { t.classList.toggle("on", t.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    tabs.forEach(function (t) { var s = $(t.getAttribute("href")); if (s) io3.observe(s); });
  }

  /* najraniji datum rezervacije je danas */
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
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["email", "E-mail"], ["date", "Datum"], ["time", "Vrijeme"], ["guests", "Broj osoba"], ["place", "Mjesto"], ["message", "Napomena"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      var subj = "Rezervacija stola – " + (f.get("date") || "") + " " + (f.get("time") || "") + " – " + f.get("name");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Restorana Cantinetta");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
