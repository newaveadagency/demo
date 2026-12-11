/* New Hites Tree Company – concept site interactions */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. reveal on scroll (fade-up, clip-path, arch, pop, hero lines) */
  var anim = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    anim.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var list = e.target._anim || [e.target];
        list.forEach(function (el, j) {
          var sib = $$(":scope > [data-anim]", el.parentElement), i = list.length > 1 ? j : Math.max(0, sib.indexOf(el));
          if (!el.style.transitionDelay) el.style.transitionDelay = Math.min(i * 90, 450) + "ms";
          el.classList.add("in");
        });
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    anim.forEach(function (el) {
      /* clipped/hidden states have no visible box, so watch the parent instead */
      var k = el.getAttribute("data-anim"), p = el.parentElement;
      if (k === "line" || k === "clip" || k === "arch") { (p._anim = p._anim || []).push(el); io.observe(p); }
      else io.observe(el);
    });
    /* hero lines one after another */
    $$(".hero h1 [data-anim='line'], .phero h1 [data-anim='line']").forEach(function (el, i) {
      el.style.transitionDelay = (150 + i * 140) + "ms";
    });
  }

  /* 2. header shrinks on scroll */
  var nav = $(".nav");
  function onNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onNav, { passive: true }); onNav();

  /* 3. counters */
  var counters = $$("[data-count]");
  function runCount(el) {
    var to = parseInt(el.getAttribute("data-count"), 10), from = to > 1000 ? to - 25 : 0, t0 = null, dur = 1600;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* 4. parallax hero photo + 5. timeline trunk/rope drawing tied to scroll */
  var par = $$("[data-parallax]");
  var tl = $("#tl"), paths = tl ? $$("path", tl) : [];
  paths.forEach(function (p) {
    var len = p.getTotalLength ? p.getTotalLength() : 700;
    p.style.strokeDasharray = p.classList.contains("rope") ? "" : len;
    p.dataset.len = len;
    if (!reduce && !p.classList.contains("rope")) p.style.strokeDashoffset = len;
  });
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    par.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var off = (r.top + r.height / 2 - vh / 2) * -0.08;
      img.style.transform = "translate3d(0," + (off - r.height * 0.08) + "px,0)";
    });
    if (tl && paths.length) {
      var r2 = tl.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (vh * 0.8 - r2.top) / (r2.height)));
      paths.forEach(function (p) {
        if (p.classList.contains("rope")) { p.style.opacity = prog; return; }
        p.style.strokeDashoffset = p.dataset.len * (1 - prog);
      });
    }
  }
  if (!reduce) {
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener("resize", frame);
    frame();
  }

  /* 6. magnetic buttons + 7. card tilt (fine pointers only) */
  var fine = window.matchMedia && window.matchMedia("(pointer:fine)").matches;
  if (fine && !reduce) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," + (e.clientY - r.top - r.height / 2) * 0.25 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* 8. FAQ: one open at a time */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* estimate form -> prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["address", "Property address"], ["service", "Service needed"], ["message", "Details"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Estimate request: " + (f.get("service") || "") + " – " + f.get("name")) +
        "&body=" + encodeURIComponent(body.join("\n") + "\n\n(I can send pictures of the trees in a reply.)");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
