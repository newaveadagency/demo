/* Valley City Veterinary Hospital – site script (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o);
      burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll */
  var hdr = $(".hdr");
  var onScroll = function () { if (hdr) hdr.classList.toggle("small", window.scrollY > 30); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* caduceus line drawing: measure each path */
  $$('[data-anim="draw"]').forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch (e) {} });

  /* count-up numbers (final value already in the HTML) */
  var count = function (el) {
    var end = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = end > 100 ? 1600 : 1100, start = end > 100 ? end - 40 : 0;
    if (reduce || isNaN(end)) return;
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(start + (end - start) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = String(start); requestAnimationFrame(step);
  };

  /* reveal on scroll; hero lines and the caduceus start right away */
  var show = function (el) { el.classList.add("in"); $$("[data-count]", el).forEach(count); };
  var anims = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) anims.forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    anims.forEach(function (el) {
      if (el.closest(".hero")) setTimeout(function () { show(el); }, 120);
      else io.observe(el);
    });
  }

  /* magnetic primary buttons (desktop only) */
  if (fine && !reduce) {
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* open / closed status + today's row (Central time): Mon–Fri 8–17, Sat 8–12 */
  try {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    var d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h = (+g("hour") % 24) + g("minute") / 60;
    var close = d >= 1 && d <= 5 ? 17 : d === 6 ? 12 : 0, open = close && h >= 8 && h < close;
    var txt = open ? "Open now · until " + (close === 17 ? "5:00 pm" : "noon") + " today" : "Closed now · after hours call 701-840-6178";
    $$("[data-open]").forEach(function (el) { el.textContent = txt; });
    $$(".dot").forEach(function (el) { el.classList.toggle("closed", !open); });
    $$(".hours tr[data-day]").forEach(function (tr) {
      var r = tr.getAttribute("data-day").split("-"), a = +r[0], b = +(r[1] || r[0]);
      if (d >= a && d <= b) tr.classList.add("today");
    });
  } catch (e) {}

  /* appointment form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["service", "Request"], ["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["pet", "Pet's name"], ["species", "Species / breed"], ["message", "Details"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent((f.get("service") || "Appointment") + " request – " + (f.get("pet") || f.get("name") || "")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the Valley City Veterinary Hospital website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
