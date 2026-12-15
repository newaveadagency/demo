/* Magic Mist Carwash – site script (no libraries) */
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
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 1. reveal on scroll (+ staggered hero words) */
  var anims = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    anims.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    anims.forEach(function (el) {
      if (el.closest(".hero, .phero")) { el.classList.add("in"); return; }
      io.observe(el);
    });
  }

  /* 2. counters */
  var counters = $$("[data-count]");
  function runCount(el) {
    var end = +el.getAttribute("data-count"), start = end > 1000 ? end - 60 : 0, t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (end - start) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* 3. header shrink, 4. hero parallax, 5. pinned horizontal gallery – one rAF loop */
  var nav = $(".nav"), par = $("[data-parallax]");
  var gal = $(".hgal"), track = gal && $(".hgal-track", gal), bar = gal && $(".hgal-bar", gal);
  var pinOn = false;
  function setupGal() {
    if (!gal || !track) return;
    pinOn = !reduce && window.innerWidth >= 900;
    gal.classList.toggle("pinned", pinOn);
    if (pinOn) {
      var dist = Math.max(0, track.scrollWidth - window.innerWidth + 40);
      gal.style.setProperty("--hgal-h", (window.innerHeight + dist) + "px");
      gal.dataset.dist = dist;
    } else {
      track.style.transform = "";
    }
  }
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (par && !reduce && y < window.innerHeight * 1.2) par.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0)";
    if (gal && track) {
      var r = gal.getBoundingClientRect(), p;
      if (pinOn) {
        var total = gal.offsetHeight - window.innerHeight;
        p = Math.min(1, Math.max(0, -r.top / (total || 1)));
        track.style.transform = "translate3d(" + (-p * (+gal.dataset.dist || 0)).toFixed(1) + "px,0,0)";
      } else {
        p = track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth);
      }
      if (bar) bar.style.setProperty("--p", p.toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setupGal(); onScroll(); });
  if (track) track.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", function () { setupGal(); onScroll(); });
  setupGal(); frame();

  /* 6. magnetic buttons, 7. card tilt (pointer devices only) */
  if (fine && !reduce) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 8).toFixed(2) + "deg) rotateY(" + (x * 10).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* contact forms → prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["topic", "Topic"], ["message", "Message"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent((f.get("topic") || "Question") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nSent from the Magic Mist Carwash website");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
