/* El Trovatore Motel – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks + hero photo parallax (rAF, passive scroll) */
  var plx = $(".plx"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 40);
      if (plx && !reduce) {
        var r = plx.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) plx.style.transform = "translate3d(0," + (-8 + (r.top / innerHeight) * 30).toFixed(1) + "%,0)";
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters – the final value is already in the HTML */
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end > 1000 ? end - 40 : 0, t0 = null, dur = 1500;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(start + (end - start) * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = start; requestAnimationFrame(step);
  }

  /* reveal on scroll with a small stagger */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    /* headline lines rise one after another */
    $$('[data-anim="line"]').forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 150 + i * 160); });
  }

  /* neon tower: letters light up one by one, then flicker now and then */
  $$(".tower").forEach(function (t) {
    if (reduce) return;
    var ls = $$("i", t); t.classList.add("off");
    ls.forEach(function (l, i) { setTimeout(function () { l.classList.add("lit"); if (i === ls.length - 1) t.classList.add("flick"); }, 600 + i * 140); });
  });

  /* magnetic buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* posted rates: [Sun–Thu, Fri–Sat] */
  var RATES = { "King": [89, 99], "Two Double Beds": [99, 109], "New Retro Super Deluxe King": [119, 129] };
  function estimate(fm) {
    var f = new FormData(fm), d = f.get("checkin"), n = +f.get("nights") || 1, r = RATES[f.get("room")];
    if (!d || !r) return null;
    var p = d.split("-"), day = new Date(+p[0], +p[1] - 1, +p[2]), sum = 0, wk = 0;
    for (var i = 0; i < n; i++) { var w = new Date(day.getTime() + i * 864e5).getDay(), we = w === 5 || w === 6; sum += r[we ? 1 : 0]; if (we) wk++; }
    return { sum: sum, n: n, wk: wk };
  }
  $$("form.lead-form").forEach(function (fm) {
    var out = $("[data-total]", fm), today = new Date(), iso = new Date(today.getTime() - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    var di = $('input[type="date"]', fm); if (di) di.min = iso;
    function upd() {
      var e = estimate(fm); if (!out || !e) return;
      out.innerHTML = "Estimate: <b>$" + e.sum + "</b> for " + e.n + " night" + (e.n > 1 ? "s" : "") + (e.wk ? " (incl. " + e.wk + " Fri/Sat)" : "") + " at the posted rates, before any taxes. The motel confirms the final price.";
    }
    fm.addEventListener("change", upd); fm.addEventListener("input", upd);
    fm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), e = estimate(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["checkin", "Check-in"], ["nights", "Nights"], ["room", "Room"], ["message", "Notes"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      if (e) body.push("Estimate at posted rates: $" + e.sum);
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Room request: " + f.get("checkin") + ", " + f.get("nights") + " night(s) – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the El Trovatore Motel website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
