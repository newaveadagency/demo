/* Baranjska kuća – interakcije i animacije (bez vanjskih skripti) */
(function () {
  "use strict";
  window.BK_OK = true;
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

  /* duljine SVG linija (sunce, vremenska crta) prije otkrivanja */
  $$("[data-anim='sun'] path, [data-anim='sun'] circle.r").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });
  $$(".tl").forEach(function (t) { var l = $("line", t); if (l) l.style.setProperty("--len", Math.ceil(t.offsetHeight + 20)); });

  /* otkrivanje pri skrolanju; naslov u heroju ide čistim CSS-om */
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
    var to = parseInt(el.getAttribute("data-count"), 10), from = to > 1000 ? to - 60 : 0, t0 = null, dur = 1500;
    if (reduce) { el.textContent = to; return; }
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var cs = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } }); }, { threshold: 0.4 });
    cs.forEach(function (c) { cio.observe(c); });
  }

  /* zaglavlje se smanjuje, traka napretka, paralaksa, sunce se okreće */
  var hd = $(".hd"), prog = $(".prog"), par = $("[data-par]"), par2 = $$("[data-par2]"), sun = $(".sun"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset, h = document.documentElement.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle("small", y > 40);
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (!reduce) {
      if (par) { var r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.15 - 30) + "px,0)"; }
      par2.forEach(function (im) { var b = im.parentNode.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) im.style.transform = "translate3d(0," + ((b.top + b.height / 2 - innerHeight / 2) * -0.12) + "px,0)"; });
      if (sun) sun.style.transform = "rotate(" + (y * 0.12) + "deg)";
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

  /* otvoreno / zatvoreno (Europe/Zagreb): čet 12–19, pet i sub 12–23:30, ned 11:30–17, pon–sri po dogovoru */
  function zagreb() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var H = { 4: [720, 1140, "19"], 5: [720, 1410, "23:30"], 6: [720, 1410, "23:30"], 0: [690, 1020, "17"] };
  var z = zagreb(), t = H[z.d], isOpen = !!t && z.m >= t[0] && z.m < t[1], msg;
  if (isOpen) msg = "Sada otvoreno · do " + t[2] + " h";
  else if (z.d >= 1 && z.d <= 3) msg = "Danas po dogovoru · nazovite";
  else if (t && z.m < t[0]) msg = "Danas otvaramo u " + (t[0] === 690 ? "11:30" : "12") + " h";
  else msg = "Sada zatvoreno";
  $$("[data-open]").forEach(function (el) {
    el.classList.toggle("yes", isOpen);
    var s = el.querySelector("span"); if (s) s.textContent = msg;
  });
  $$("[data-hours] [data-day]").forEach(function (el) {
    var d = parseInt(el.getAttribute("data-day"), 10), today = d === 1 ? (z.d >= 1 && z.d <= 3) : z.d === d;
    if (today) { el.classList.add("today"); if (el.nextElementSibling) el.nextElementSibling.classList.add("today"); }
  });

  /* obrasci: slažu pripremljen e-mail */
  var L = { name: "Ime i prezime", phone: "Telefon", date: "Datum", date2: "Odlazak", time: "Vrijeme", guests: "Broj osoba", rooms: "Broj soba", place: "Mjesto", message: "Napomena" };
  $$("form.lead-form").forEach(function (fm) {
    var tday = new Date(), min = tday.getFullYear() + "-" + ("0" + (tday.getMonth() + 1)).slice(-2) + "-" + ("0" + tday.getDate()).slice(-2);
    $$("input[type=date]", fm).forEach(function (d) { d.min = min; });
    var isStay = !!fm.querySelector("[name=date2]");
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      Object.keys(L).forEach(function (k) { if (f.get(k)) body.push((isStay && k === "date" ? "Dolazak" : L[k]) + ": " + f.get(k)); });
      var subj = (fm.getAttribute("data-subject") || "Upit") + " – " + f.get("date") + (isStay ? " do " + f.get("date2") : (f.get("time") ? " u " + f.get("time") : "")) + ", " + f.get("guests") + " os.";
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s baranjska-kuca.com");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
