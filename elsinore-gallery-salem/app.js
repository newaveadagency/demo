/* Elsinore Framing & Fine Art Gallery – site script (website concept) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var nav = $(".nav");

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () { var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* open now (Salem time): Tue–Fri 9–18, Sat 10–17 */
  var open = $("[data-open]");
  if (open) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var get = function (t) { for (var i = 0; i < p.length; i++) if (p[i].type === t) return p[i].value; return ""; };
      var d = get("weekday"), h = parseInt(get("hour"), 10) % 24 + parseInt(get("minute"), 10) / 60;
      var hrs = { Tue: [9, 18], Wed: [9, 18], Thu: [9, 18], Fri: [9, 18], Sat: [10, 17] }[d];
      var isOpen = hrs && h >= hrs[0] && h < hrs[1];
      if (isOpen) { open.classList.add("yes"); $("span", open).textContent = "Open now · until " + (hrs[1] - 12) + "pm today · 444 Ferry St SE"; }
    } catch (e) {}
  }

  /* header shrink, hero parallax, timeline line drawing (rAF, passive scroll) */
  var plx = $$(".plx"), tl = $("#tl"), line = tl ? $("line", tl) : null, ticking = false;
  function measure() { if (line) { var L = tl.offsetHeight; tl.querySelector("svg").style.height = (L - 12) + "px"; line.setAttribute("y2", L - 12); line.style.setProperty("--len", L); line.style.strokeDasharray = L; } }
  measure(); addEventListener("resize", measure);
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle("small", y > 30);
      if (!reduce) plx.forEach(function (im) {
        var r = im.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          var k = (r.top + r.height / 2) / (innerHeight + r.height);
          im.style.transform = "translate3d(0," + (-k * 14).toFixed(2) + "%,0)";
        }
      });
      if (line) {
        var L = tl.offsetHeight, r2 = tl.getBoundingClientRect();
        var prog = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.75 - r2.top) / r2.height));
        line.style.strokeDashoffset = (L * (1 - prog)).toFixed(1);
      }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* matboard border drawing around the hero picture */
  $$(".mat-draw rect").forEach(function (r) { try { r.parentNode.style.setProperty("--len", 400); r.style.setProperty("--len", 400); r.setAttribute("pathLength", 400); } catch (e) {} });

  /* counters */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), plain = el.hasAttribute("data-plain"), start = plain ? end - 40 : 0, t0 = null;
    var fmt = function (n) { return plain ? String(n) : n.toLocaleString("en-US"); };
    if (reduce) { el.textContent = fmt(end); return; }
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1600); k = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(start + (end - start) * k)); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* reveals */
  var items = $$("[data-anim]"), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    $$(".mat-draw").forEach(function (m) { m.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = $$(":scope > [data-anim]", el.parentNode), i = Math.max(0, sib.indexOf(el));
        if (el.getAttribute("data-anim") === "") el.style.transitionDelay = Math.min(i, 6) * 0.08 + "s";
        el.classList.add("in"); io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    $$(".hero-h [data-anim]").forEach(function (el, i) { io.unobserve(el); setTimeout(function () { el.classList.add("in"); }, 120 + i * 170); });
    setTimeout(function () { $$(".mat-draw").forEach(function (m) { m.classList.add("in"); }); }, 300);
    var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* moulding & mat picker */
  var tf = $("#tryFrame");
  if (tf) {
    $$(".sw").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".sw").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        tf.style.setProperty("--fc", b.getAttribute("data-c"));
        tf.style.setProperty("--fe", b.getAttribute("data-e"));
        tf.style.setProperty("--fw", b.getAttribute("data-w") + "px");
      });
    });
    $$(".mats button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".mats button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        var m = b.getAttribute("data-m");
        if (m === "none") { tf.style.padding = "0"; } else { tf.style.padding = ""; tf.style.background = m; }
      });
    });
  }

  /* card tilt + magnetic buttons (mouse only) */
  if (fine && !reduce) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .16).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* FAQ: one answer open at a time */
  $$(".q-list details").forEach(function (d, _, all) {
    d.addEventListener("toggle", function () { if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* framing request: opens a prepared e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["item", "What to frame"], ["size", "Approximate size"], ["message", "Notes"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      body.push("", "(I can attach a photo of the piece to this email.)");
      var ok = $(".ok", fm), mail = fm.getAttribute("data-mail"), tel = fm.getAttribute("data-phone") || "";
      location.href = "mailto:" + mail + "?subject=" + encodeURIComponent("Framing request: " + (f.get("item") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n"));
      if (ok) { ok.textContent = "Your email app should open with the request filled in. You can also call " + tel + "."; ok.style.display = "block"; }
    });
  });
})();
