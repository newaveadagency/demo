/* Frizerski studio Ogledalce – skripta stranice */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { menu.classList.toggle("open"); burger.setAttribute("aria-expanded", menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("small", window.scrollY > 30); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* otkrivanje pri skrolanju (hero animacije su čisti CSS, bez IO) */
  var skip = ["line", "fade", "pop", "ring"];
  var els = $$("[data-anim]").filter(function (el) { return skip.indexOf(el.getAttribute("data-anim")) < 0; });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });
  /* sigurnosna mreža: ništa ne smije ostati skriveno */
  setTimeout(function () { els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add("in"); }); }, 2500);

  /* brojači */
  var counters = $$("[data-count]");
  var runCount = function (el) {
    var end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    var step = function (t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = end; }, dur + 400);
  };
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* paralaksa slika */
  var par = $$("[data-parallax]");
  if (par.length && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      par.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var k = +img.getAttribute("data-parallax"), c = (r.top + r.height / 2 - innerHeight / 2);
        img.style.transform = "translate3d(0," + (-c * k).toFixed(1) + "px,0) scale(1.08)";
      });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* otvoreno/zatvoreno uživo (Europe/Zagreb) */
  var HRS = { 1: [8.5, 16], 2: [8.5, 19], 3: [8.5, 16], 4: [12, 19], 5: [8.5, 19], 6: [7, 15] };
  var now = null;
  try {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    now = { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h: (+g("hour") % 24) + g("minute") / 60 };
  } catch (e) {}
  var fmt = function (h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ":" + (m < 10 ? "0" : "") + m; };
  if (now) {
    $$("[data-open]").forEach(function (el) {
      var t = HRS[now.d];
      if (t && now.h >= t[0] && now.h < t[1]) { el.textContent = "Danas otvoreno do " + fmt(t[1]); el.classList.add("open"); }
      else if (t && now.h < t[0]) el.textContent = "Danas otvaramo u " + fmt(t[0]);
      else {
        for (var i = 1; i <= 7; i++) { var d = (now.d + i) % 7; if (HRS[d]) { el.textContent = "Zatvoreno · otvaramo " + (i === 1 ? "sutra" : ["u nedjelju", "u ponedjeljak", "u utorak", "u srijedu", "u četvrtak", "u petak", "u subotu"][d]) + " u " + fmt(HRS[d][0]); break; } }
      }
    });
    $$("[data-hours] tr").forEach(function (tr) { if (+tr.getAttribute("data-day") === now.d) tr.classList.add("today"); });
  }

  /* galerija: reflektor i povećanje */
  var lb = $("#lb");
  $$(".gal figure").forEach(function (f) {
    f.addEventListener("pointermove", function (e) { var r = f.getBoundingClientRect(); f.style.setProperty("--mx", (e.clientX - r.left) + "px"); f.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    f.setAttribute("tabindex", "0");
    var open = function () { if (!lb) return; var im = $("img", f), big = $("img", lb); big.src = im.src; big.alt = im.alt; big.removeAttribute("width"); big.removeAttribute("height"); lb.classList.add("open"); $("button", lb).focus(); };
    f.addEventListener("click", open);
    f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  if (lb) {
    var close = function () { lb.classList.remove("open"); };
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "BUTTON") close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* cjenik: odabir duljine kose */
  var lens = $(".lens");
  if (lens) {
    var pill = $(".pill", lens), btns = $$("button", lens);
    var pick = function (i) {
      btns.forEach(function (b) { b.setAttribute("aria-pressed", +b.getAttribute("data-len") === i ? "true" : "false"); });
      var b = btns[i]; if (pill && b) { pill.style.left = b.offsetLeft + "px"; pill.style.width = b.offsetWidth + "px"; }
      $$(".ptab [data-col]").forEach(function (c) { c.classList.toggle("sel", +c.getAttribute("data-col") === i); });
      try { localStorage.setItem("ogledalce-len", i); } catch (e) {}
    };
    var start = 1; try { var s = localStorage.getItem("ogledalce-len"); if (s !== null && btns[+s]) start = +s; } catch (e) {}
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(+b.getAttribute("data-len")); }); });
    pick(start);
    window.addEventListener("resize", function () { var a = lens.querySelector('[aria-pressed="true"]'); if (a) pick(+a.getAttribute("data-len")); });
  }

  /* upit za termin → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Usluga"], ["length", "Duljina kose"], ["date", "Željeni dan"], ["time", "Doba dana"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin: " + f.get("service") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice fsogledalce.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
