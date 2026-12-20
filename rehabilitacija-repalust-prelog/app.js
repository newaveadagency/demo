/* Rehabilitacijski centar Repalust — app.js (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* zaglavlje se smanjuje + paralaksa hero fotografije */
  var nav = $(".nav"), par = $("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset || 0;
    if (nav) nav.classList.toggle("small", y > 40);
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) par.style.transform = "translate3d(0," + (-r.top * 0.12 - 30).toFixed(1) + "px,0)";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce) { el.textContent = to; return; }
    var from = to > 1000 ? to - 40 : 0, t0 = null, dur = 1400;
    el.textContent = from;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  function reveal(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
  }
  var targets = $$("[data-anim]");
  if (!("IntersectionObserver" in window) || reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        reveal(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) requestAnimationFrame(function () { reveal(el); });
      else io.observe(el);
    });
  }

  /* mikrointerakcije: magnetni gumb i nagib kartica */
  if (fine && !reduce) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "translateY(-6px) perspective(800px) rotateX(" + (-y * 4).toFixed(2) + "deg) rotateY(" + (x * 5).toFixed(2) + "deg)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }

  /* radno vrijeme (Europe/Zagreb): pon i sri 12–20, uto/čet/pet 8–16, sub 8–13 */
  var HOURS = { 0: null, 1: [720, 1200], 2: [480, 960], 3: [720, 1200], 4: [480, 960], 5: [480, 960], 6: [480, 780] };
  var DAYS = ["nedjelju", "ponedjeljak", "utorak", "srijedu", "četvrtak", "petak", "subotu"];
  function zagrebNow() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function hhmm(m) { return Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2); }
  var now = zagrebNow();
  var row = $('[data-hours] tr[data-day="' + now.d + '"]');
  if (row) row.classList.add("today");
  var st = $("[data-open]");
  if (st && $(".st", st)) {
    var h = HOURS[now.d], txt;
    if (h && now.m >= h[0] && now.m < h[1]) { st.classList.add("open"); txt = "Otvoreno · danas do " + hhmm(h[1]); }
    else {
      var nx = null, k = 0;
      if (h && now.m < h[0]) nx = { d: now.d, h: h, today: true };
      while (!nx && k < 7) { k++; var dd = (now.d + k) % 7; if (HOURS[dd]) nx = { d: dd, h: HOURS[dd], tomorrow: k === 1 }; }
      txt = "Zatvoreno · otvaramo " + (nx.today ? "danas" : nx.tomorrow ? "sutra" : "u " + DAYS[nx.d]) + " u " + hhmm(nx.h[0]);
    }
    $(".st", st).textContent = txt;
  }

  /* cjenik: filtri i pretraga */
  var tools = $(".ptools"), list = $("[data-plist]"), empty = $("[data-empty]");
  if (tools && list) {
    var cur = "sve", q = "", search = $("input", tools);
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    var apply = function () {
      var shown = 0;
      $$("tr", list).forEach(function (tr) {
        var ok = (cur === "sve" || tr.getAttribute("data-cat") === cur) && (!q || norm(tr.textContent).indexOf(q) > -1);
        tr.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.style.display = shown ? "none" : "block";
    };
    tools.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      cur = b.getAttribute("data-f");
      $$("button", tools).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      apply();
    });
    if (search) search.addEventListener("input", function () { q = norm(search.value.trim()); apply(); });
  }

  /* obrazac upita → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["usluga", "Usluga"], ["termin", "Željeni termin"], ["poruka", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin: " + (f.get("usluga") || "") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
