/* Queen Pizza II – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");

  function setNavH() { if (nav) document.documentElement.style.setProperty("--navh", nav.getBoundingClientRect().height + "px"); }
  setNavH(); addEventListener("resize", setNavH);

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll + storefront parallax (rAF, passive) */
  var plx = $(".plx"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) { var was = nav.classList.contains("small"); nav.classList.toggle("small", y > 50); if (was !== (y > 50)) setTimeout(setNavH, 380); }
      if (plx && !reduce) {
        var r = plx.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) plx.style.transform = "translate3d(0," + ((r.top - innerHeight / 2) * 0.08 - 20).toFixed(1) + "px,0)";
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters (final value already in HTML) */
  function count(el) {
    var end = +el.getAttribute("data-count"), start = end > 1000 ? end - 40 : 0, t0 = null, dur = 1500;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(start + (end - start) * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = start; requestAnimationFrame(step);
  }

  /* letterboard price tiles flip one by one */
  function flipTiles(row) {
    $$(".tile", row).forEach(function (t, i) { t.style.transitionDelay = (0.15 + i * 0.09) + "s"; });
  }

  /* reveal on scroll */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        if (el.classList.contains("board-row")) flipTiles(el);
        el.classList.add("in"); io.unobserve(el);
        $$("[data-count]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    /* hero: stamp the headline lines in, then drop the awning and the postcard */
    var heroBits = $$(".hero [data-anim], .page-hero [data-anim]");
    heroBits.forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 120 + i * 140); });
  }

  /* neon sign: flicker on, then buzz now and then */
  var neon = $(".neon span");
  if (neon && !reduce) setTimeout(function () { neon.classList.add("buzz"); }, 3800);

  /* magnetic buttons */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.26).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    /* postcard tilt */
    var pc = $(".postcard");
    if (pc) {
      pc.addEventListener("mousemove", function (e) { var r = pc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; pc.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)"; });
      pc.addEventListener("mouseleave", function () { pc.style.transform = ""; });
    }
  }

  /* open now / closed (Mon–Fri 8:00–18:45, Sat 10:00–18:00, New York time) */
  try {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h = (+g("hour") % 24) + g("minute") / 60;
    var open = (day >= 1 && day <= 5 && h >= 8 && h < 18.75) || (day === 6 && h >= 10 && h < 18);
    var until = day === 6 ? "6:00 pm" : "6:45 pm";
    $$("[data-open]").forEach(function (el) { el.textContent = open ? "Open now · until " + until : "Closed now · Mon–Fri 8–6:45 · Sat 10–6"; });
    $$("[data-open-pill]").forEach(function (el) { el.textContent = open ? "Open now · until " + until : "Closed now"; el.classList.toggle("closed", !open); });
    var row = $('.hours tr[data-day="' + day + '"]'); if (row) row.classList.add("today");
  } catch (e) {}

  /* menu page: highlight current category */
  var cats = $$(".cats a");
  if (cats.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cats.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
        var on = $(".cats a.on"); if (on && on.scrollIntoView && !reduce) { var box = on.parentNode; box.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" }); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".mcat").forEach(function (s) { co.observe(s); });
  }

  /* catering form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["date", "Date"], ["people", "People"], ["how", "Pickup or delivery"], ["message", "Order"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Catering request – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the Queen Pizza II website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
