/* Taxes Plus – site script */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = $(".nav");
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  function setNavH() { if (nav) document.documentElement.style.setProperty("--navh", nav.getBoundingClientRect().height + "px"); }
  setNavH(); addEventListener("resize", setNavH);
  if (burger && menu) {
    burger.addEventListener("click", function () { setNavH(); var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "Close" : "Menu"; });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.textContent = "Menu"; }); });
  }

  /* header shrinks on scroll (rAF + passive listener) */
  var ticking = false;
  addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { if (nav) nav.classList.toggle("small", (window.scrollY || 0) > 60); ticking = false; setNavH(); });
  }, { passive: true });

  /* current year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* days until a deadline */
  function daysTo(iso) {
    var p = iso.split("-"), end = Date.UTC(+p[0], +p[1] - 1, +p[2]), n = new Date();
    var today = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.max(0, Math.round((end - today) / 864e5));
  }
  $$("[data-days]").forEach(function (el) { var d = daysTo(el.getAttribute("data-days")); el.setAttribute("data-final", d); el.textContent = d; });
  function count(el) {
    var end = +el.getAttribute("data-final"), t0 = null, dur = 1500, start = Math.round(end * 2.2) + 40;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(start + (end - start) * e); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* reveal on scroll with a stagger between siblings */
  var items = $$("[data-anim], [data-grid]");
  if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$("[data-anim]", el.parentNode).filter(function (x) { return x.parentNode === el.parentNode; }), i = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in"); io.unobserve(el);
        $$("[data-final]", el).forEach(count);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$(".hero-h [data-anim], .page-hero h1 [data-anim]").forEach(function (el, i) { io.unobserve(el); el.style.transitionDelay = "0s"; setTimeout(function () { el.classList.add("in"); }, 150 + i * 160); });
  }

  /* magnetic buttons (hover devices only) */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    $$(".hero-cta .btn, .dl-txt .btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)"; });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* checklist: ticks saved on this device, progress bar */
  var boxes = $$(".acc input[type=checkbox]");
  if (boxes.length) {
    var done = $("[data-done]"), bar = $(".prog .bar i");
    var upd = function () { var n = boxes.filter(function (b) { return b.checked; }).length; if (done) done.textContent = n; if (bar) bar.style.width = (n / boxes.length * 100) + "%"; };
    boxes.forEach(function (b) {
      b.checked = store.get("tp-" + b.getAttribute("data-k")) === "1";
      b.addEventListener("change", function () { store.set("tp-" + b.getAttribute("data-k"), b.checked ? "1" : "0"); upd(); });
    });
    upd();
    var pr = $("[data-print]"), rs = $("[data-reset]");
    if (pr) pr.addEventListener("click", function () { $$(".acc details").forEach(function (d) { d.open = true; }); window.print(); });
    if (rs) rs.addEventListener("click", function () { boxes.forEach(function (b) { b.checked = false; store.set("tp-" + b.getAttribute("data-k"), "0"); }); upd(); });
  }

  /* contact form → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["service", "I need help with"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent((f.get("service") || "Question") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the Taxes Plus website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
