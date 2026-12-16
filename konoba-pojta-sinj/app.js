/* Konoba Pojta – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.POJTA_OK = true;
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

  /* duljine SVG linija potkove za crtanje */
  $$(".shoe-big .draw").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* otkrivanje pri skrolanju (redovi naslova idu CSS animacijom) */
  var items = $$("[data-anim]").filter(function (el) { return el.getAttribute("data-anim") !== "line"; }).concat($$(".shoe-big"));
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

  /* zaglavlje se smanjuje + paralaksa fotografije u heroju */
  var hd = $(".hd"), par = $("[data-par]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hd) hd.classList.toggle("small", y > 40);
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.1) + "px,0)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* nagib kartica i magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 5) + "deg) rotateY(" + (x * 6) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".hero-cta .btn, .callout .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* jelovnik: aktivna kategorija u traci */
  var links = $$(".mnav a");
  if (links.length && "IntersectionObserver" in window) {
    var secs = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("on", on);
          if (on && a.parentNode.scrollTo) a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
        });
      });
    }, { rootMargin: "-160px 0px -65% 0px" });
    secs.forEach(function (s) { mio.observe(s); });
  }

  /* otvoreno / zatvoreno (Europe/Zagreb): uto, sri, pet, sub 15–24; ned 13–22; pon i čet zatvoreno */
  var H = { 0: [780, 1320], 2: [900, 1440], 3: [900, 1440], 5: [900, 1440], 6: [900, 1440] };
  var DAN = ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"];
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var z = zagreb(), t = H[z.d], isOpen = !!(t && z.m >= t[0] && z.m < t[1]), msg;
  if (isOpen) msg = "Sada otvoreno · do " + (t[1] / 60 % 24 || 24) + " h";
  else if (t && z.m < t[0]) msg = "Danas otvaramo u " + (t[0] / 60) + " h";
  else {
    var n = (z.d + 1) % 7; while (!H[n]) n = (n + 1) % 7;
    msg = "Zatvoreno · otvaramo " + (n === (z.d + 1) % 7 ? "sutra" : "u " + DAN[n].replace("srijeda", "srijedu").replace("subota", "subotu").replace("nedjelja", "nedjelju")) + " u " + (H[n][0] / 60) + " h";
  }
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", isOpen);
    var s = el.querySelector("span"); if (s) s.textContent = msg;
  });
  $$("[data-hours] [data-day]").forEach(function (el) { if (+el.getAttribute("data-day") === z.d) el.classList.add("today"); });

  /* obrazac: slaže e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = $("input[type=date]", fm);
    if (d) { var n = new Date(); d.min = n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["date", "Datum"], ["time", "Vrijeme"], ["guests", "Broj osoba"], ["occasion", "Prigoda"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za stol – " + f.get("date") + " u " + f.get("time") + ", " + f.get("guests") + " os.") + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Konobe Pojta");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
